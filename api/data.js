// Wrenchwise shared data endpoint (Vercel serverless function, no dependencies).
//
//   GET  /api/data                         -> { ok, configured }          (health check)
//   GET  /api/data?c=<collection>          -> { items: [...] }            (read all)
//   GET  /api/data?c=receipts&invoiceId=ID -> { photo }                   (reviewer only: header x-reviewer-passcode)
//   POST /api/data  {c, item}              -> { ok, count }               (append one item)
//
// Storage is one Redis list per collection in Upstash (REST API); receipt photos are one key each
// and expire after 90 days. Scoring stays in the browser; this function only stores and returns
// records. It never reads or changes verdicts, scores or shop rankings, so shop payments and posted
// promotions cannot influence them.
//
// Social data (users, friendships, ratings) is append-only events; the browser works out the current
// state (for example, the latest friendship event for a pair wins). There are no passwords: a profile is
// the random id kept on the person's phone. "Friends only" is enforced in the app, not here, so anyone
// who can call this endpoint can read these lists. Fine for a class demo, not for real privacy.
//
// Invoices are always stored as unverified. An invoice or rating counts only after the reviewer
// posts a verification with the passcode in the REVIEWER_PASSCODE environment variable.

const LIMITS = {
  invoices: { max: 5000, bytes: 20 * 1024 },
  shops: { max: 5000, bytes: 20 * 1024 },
  ratings: { max: 5000, bytes: 4 * 1024 },
  promotions: { max: 5000, bytes: 20 * 1024 },
  claims: { max: 5000, bytes: 20 * 1024 },
  users: { max: 2000, bytes: 1024 },
  friendships: { max: 10000, bytes: 512 },
  verifications: { max: 10000, bytes: 512 },
  receipts: { max: 0, bytes: 160 * 1024 }, // special: one key per invoice, not a list
};
const COLLECTIONS = new Set(Object.keys(LIMITS));
const RECEIPT_TTL = 60 * 60 * 24 * 90;

const HEX16 = /^[a-f0-9]{16}$/;
const ID = /^[A-Za-z0-9_-]{6,48}$/;
const CODE = /^[A-HJ-NP-Z2-9]{6}$/;
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = v => (typeof v === "number" && isFinite(v) ? v : null);
const shopId = v => (typeof v === "string" && v.length > 0 && v.length <= 40 ? v : "");

// Per-collection checks. Each returns the cleaned record to store, or null if the input is not valid.
const CLEAN = {
  users(i) {
    const name = str(i.name, 30);
    if (!HEX16.test(i.id) || !name || !CODE.test(i.code)) return null;
    return { id: i.id, name, code: i.code, color: Math.max(0, Math.min(7, Math.floor(num(i.color) || 0))) };
  },
  friendships(i) {
    if (!HEX16.test(i.a) || !HEX16.test(i.b) || i.a === i.b) return null;
    return { a: i.a, b: i.b, on: i.on !== false };
  },
  ratings(i) {
    const score = num(i.score);
    if (!ID.test(String(i.id)) || !ID.test(String(i.invoiceId)) || !HEX16.test(i.userId) || !shopId(i.shopId)) return null;
    if (!["loved", "fine", "notgreat"].includes(i.liked) || score === null || score < 0 || score > 10) return null;
    const o = { id: i.id, userId: i.userId, shopId: i.shopId, invoiceId: i.invoiceId, liked: i.liked, score: Math.round(score * 10) / 10, note: str(i.note, 140), date: str(i.date, 30) };
    if (shopId(i.compareShopId)) { o.compareShopId = i.compareShopId; o.better = i.better === true; }
    return o;
  },
  invoices(i) {
    const paid = num(i.paid);
    if (!ID.test(String(i.id)) || !HEX16.test(i.userId) || !shopId(i.shopId) || !(paid > 0 && paid <= 100000)) return null;
    // Always stored unverified, whatever the client sent: only a reviewer verification can make it count.
    const o = { id: i.id, userId: i.userId, shopId: i.shopId, paid, source: "receipt", verified: false, date: str(i.date, 30) };
    for (const k of ["job", "carType", "year", "make", "model", "zip"]) if (typeof i[k] === "string") o[k] = str(i[k], 30);
    for (const k of ["parts", "hours", "labor"]) { const v = num(i[k]); if (v !== null && v >= 0 && v <= 100000) o[k] = v; }
    return o;
  },
};

function safeEq(a, b) {
  a = String(a); b = String(b);
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}

function config() {
  // Vercel's Upstash integration injects KV_REST_API_*; a manual setup uses UPSTASH_REDIS_REST_*.
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

async function redis(cfg, command) {
  const r = await fetch(cfg.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error || `redis ${r.status}`);
  return j.result;
}

const key = c => `ww:${c}`;
const parseList = raw => {
  const items = [];
  for (const s of raw || []) {
    try { items.push(JSON.parse(s)); } catch (e) { /* skip a corrupt record */ }
  }
  return items;
};

async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const cfg = config();

  if (req.method === "GET" && !(req.query && req.query.c)) {
    return res.status(200).json({ ok: true, configured: !!cfg });
  }
  if (!cfg) return res.status(503).json({ error: "database not configured" });

  try {
    if (req.method === "GET") {
      const c = String(req.query.c);
      if (!COLLECTIONS.has(c)) return res.status(400).json({ error: "unknown collection" });
      if (c === "receipts") {
        // A receipt can show a name and plate, so only the reviewer (passcode in a header) can open one.
        const expected = process.env.REVIEWER_PASSCODE;
        if (!expected) return res.status(503).json({ error: "reviewer passcode not set up" });
        if (!safeEq((req.headers && req.headers["x-reviewer-passcode"]) || "", expected)) return res.status(401).json({ error: "wrong passcode" });
        const id = String(req.query.invoiceId || "");
        if (!ID.test(id)) return res.status(400).json({ error: "invoiceId required" });
        const photo = await redis(cfg, ["GET", `ww:receipt:${id}`]);
        return res.status(200).json({ photo: photo || null });
      }
      return res.status(200).json({ items: parseList(await redis(cfg, ["LRANGE", key(c), "0", "-1"])) });
    }

    if (req.method === "POST") {
      let body = req.body;
      if (typeof body === "string") {
        try { body = JSON.parse(body); } catch (e) { body = null; }
      }
      if (!body || typeof body !== "object") return res.status(400).json({ error: "invalid JSON" });
      const { c } = body;
      let item = body.item;
      if (!COLLECTIONS.has(c)) return res.status(400).json({ error: "unknown collection" });
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return res.status(400).json({ error: "item must be an object" });
      }

      if (c === "receipts") {
        const id = String(item.invoiceId || ""), photo = item.photo;
        if (!ID.test(id) || typeof photo !== "string" || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo)) {
          return res.status(400).json({ error: "invalid receipt" });
        }
        if (Buffer.byteLength(photo) > LIMITS.receipts.bytes) return res.status(413).json({ error: "photo too large" });
        const set = await redis(cfg, ["SET", `ww:receipt:${id}`, photo, "NX", "EX", String(RECEIPT_TTL)]);
        return res.status(200).json({ ok: true, stored: set === "OK" });
      }

      if (c === "verifications") {
        const expected = process.env.REVIEWER_PASSCODE;
        if (!expected) return res.status(503).json({ error: "reviewer passcode not set up" });
        if (!safeEq(item.passcode, expected)) return res.status(401).json({ error: "wrong passcode" });
        if (!ID.test(String(item.reviewId)) || typeof item.ok !== "boolean") return res.status(400).json({ error: "invalid verification" });
        item = { reviewId: item.reviewId, ok: item.ok }; // the passcode is never stored
      } else if (CLEAN[c]) {
        item = CLEAN[c](item);
        if (!item) return res.status(400).json({ error: "invalid " + c.replace(/s$/, "") });
      }

      if (c === "users") {
        const existing = parseList(await redis(cfg, ["LRANGE", key(c), "0", "-1"]));
        if (existing.some(u => u.id === item.id)) return res.status(200).json({ ok: true, count: existing.length });
        if (existing.some(u => u.code === item.code)) return res.status(409).json({ error: "code taken" });
      }

      const stored = JSON.stringify({ ...item, _at: new Date().toISOString() });
      if (Buffer.byteLength(stored) > LIMITS[c].bytes) return res.status(413).json({ error: "item too large" });
      const count = await redis(cfg, ["RPUSH", key(c), stored]);
      if (count > LIMITS[c].max) await redis(cfg, ["LTRIM", key(c), String(-LIMITS[c].max), "-1"]);
      return res.status(200).json({ ok: true, count: Math.min(count, LIMITS[c].max) });
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method not allowed" });
  } catch (e) {
    return res.status(502).json({ error: "database error" });
  }
}

module.exports = handler;
module.exports.COLLECTIONS = COLLECTIONS;
