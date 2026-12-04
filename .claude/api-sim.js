// Test helper (not deployed): runs the real api/data.js inside the page against an in-memory fake of
// Upstash Redis, and routes fetch("/api/data...") to it. Node is not installed here, so this is how the
// server code is exercised. Usage in the page console: await WWSim.install({ REVIEWER_PASSCODE: "x" })
(function () {
  const realFetch = window.__wwRealFetch || window.fetch.bind(window);
  window.__wwRealFetch = realFetch;
  const resp = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
  window.WWSim = {
    async install(env = {}) {
      const src = await (await realFetch("/api/data.js?" + Date.now())).text();
      const mod = { exports: {} };
      const proc = { env: { KV_REST_API_URL: "https://redis.test", KV_REST_API_TOKEN: "t", ...env } };
      const Buf = { byteLength: s => new TextEncoder().encode(s).length };
      new Function("module", "process", "Buffer", src)(mod, proc, Buf);
      const handler = mod.exports, store = { lists: {}, kv: {} };
      const cmd = ([op, k, ...a]) => {
        if (op === "RPUSH") { (store.lists[k] = store.lists[k] || []).push(a[0]); return store.lists[k].length; }
        if (op === "LRANGE") return (store.lists[k] || []).slice();
        if (op === "LTRIM") { const n = Math.abs(+a[0]); store.lists[k] = (store.lists[k] || []).slice(-n); return "OK"; }
        if (op === "SET") { if (a.includes("NX") && k in store.kv) return null; store.kv[k] = a[0]; return "OK"; }
        if (op === "GET") return k in store.kv ? store.kv[k] : null;
        throw new Error("unsupported " + op);
      };
      window.fetch = async (url, opts = {}) => {
        url = String(url);
        if (url.startsWith("https://redis.test")) {
          try { return resp(200, { result: cmd(JSON.parse(opts.body)) }); } catch (e) { return resp(500, { error: e.message }); }
        }
        if (url.startsWith("/api/data")) {
          const u = new URL(url, location.origin), req = { method: opts.method || "GET", query: Object.fromEntries(u.searchParams), body: opts.body, headers: Object.fromEntries(Object.entries(opts.headers || {}).map(([k, v]) => [k.toLowerCase(), v])) };
          let status = 200, out;
          const res = { setHeader() {}, status(s) { status = s; return res; }, json(o) { out = o; return res; } };
          await handler(req, res);
          return resp(status, out);
        }
        return realFetch(url, opts);
      };
      this.store = store; this.env = proc.env; this.handler = handler;
      return this;
    },
    uninstall() { window.fetch = realFetch; },
  };
})();
