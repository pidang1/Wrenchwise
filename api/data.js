// Wrenchwise shared data endpoint (Vercel serverless function, no dependencies).
//
//   GET  /api/data                  -> { ok, configured }          (health check)
//   GET  /api/data?c=<collection>   -> { items: [...] }            (read all)
//   POST /api/data  {c, item}       -> { ok, count }               (append one item)
//
// Storage is one Redis list per collection in Upstash (REST API). Scoring stays in the browser;
// this function only stores and returns records. It never reads or changes verdicts, scores or
// shop rankings, so shop payments and posted promotions cannot influence them.

const COLLECTIONS = new Set(["invoices", "shops", "ratings", "promotions", "claims"]);
const MAX_ITEM_BYTES = 20 * 1024; // photos are not stored here, only small JSON records
const MAX_ITEMS = 5000; // per collection; oldest are dropped past this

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

function key(c) {
  return `ww:${c}`;
}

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
      const raw = await redis(cfg, ["LRANGE", key(c), "0", "-1"]);
      const items = [];
      for (const s of raw || []) {
        try { items.push(JSON.parse(s)); } catch (e) { /* skip a corrupt record */ }
      }
      return res.status(200).json({ items });
    }

    if (req.method === "POST") {
      let body = req.body;
      if (typeof body === "string") {
        try { body = JSON.parse(body); } catch (e) { body = null; }
      }
      if (!body || typeof body !== "object") return res.status(400).json({ error: "invalid JSON" });
      const { c, item } = body;
      if (!COLLECTIONS.has(c)) return res.status(400).json({ error: "unknown collection" });
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return res.status(400).json({ error: "item must be an object" });
      }
      const stored = JSON.stringify({ ...item, _at: new Date().toISOString() });
      if (Buffer.byteLength(stored) > MAX_ITEM_BYTES) return res.status(413).json({ error: "item too large" });
      const count = await redis(cfg, ["RPUSH", key(c), stored]);
      if (count > MAX_ITEMS) await redis(cfg, ["LTRIM", key(c), String(-MAX_ITEMS), "-1"]);
      return res.status(200).json({ ok: true, count: Math.min(count, MAX_ITEMS) });
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method not allowed" });
  } catch (e) {
    return res.status(502).json({ error: "database error" });
  }
}

module.exports = handler;
module.exports.COLLECTIONS = COLLECTIONS;
