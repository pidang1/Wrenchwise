# Wrenchwise setup: shared database (build step 1)

The app is still deployed from GitHub to Vercel on every push to `main`. The new `api/data.js`
function needs a free Upstash Redis database connected to the Vercel project. You do this in
the dashboard; no CLI or API keys needed.

1. Open the Wrenchwise project on vercel.com, then the **Storage** tab.
2. Choose **Create Database** (or **Marketplace**), pick **Upstash for Redis**, accept the free
   plan, region closest to Boston (US East), and name it `wrenchwise`.
3. Connect it to the Wrenchwise project for all environments. Vercel adds the environment
   variables `KV_REST_API_URL` and `KV_REST_API_TOKEN` itself.
4. Redeploy (Deployments tab, latest, Redeploy), or push any commit.
5. Check it: open `https://wrenchwise-phi.vercel.app/api/data`. You should see
   `{"ok":true,"configured":true}`. `configured:false` means the variables are missing or the
   project was not redeployed after connecting.

Quick write/read test (PowerShell), after step 5:

```powershell
Invoke-RestMethod -Method Post -Uri https://wrenchwise-phi.vercel.app/api/data -ContentType application/json -Body '{"c":"invoices","item":{"test":true}}'
Invoke-RestMethod "https://wrenchwise-phi.vercel.app/api/data?c=invoices"
```

Delete the test record from the Upstash console (Data Browser, key `ww:invoices`) afterwards.
