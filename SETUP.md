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

6. Set the reviewer passcode (needed to verify receipts; without it, nothing ever counts):
   Project, **Settings**, **Environment Variables**, add `REVIEWER_PASSCODE` with a passcode only
   the team knows (all environments), then redeploy. In the app, open **Friends**, scroll to the
   bottom, tap **Reviewer mode**, and type the passcode there. It is only kept in memory.
   `GET /api/data?c=receipts...` and every verification return 503 until it is set, and 401 for a
   wrong passcode.

Quick check (PowerShell), after step 6. The health check should show `configured:true`, and a
verification with no passcode must be refused with 401 (that proves nobody can self-verify):

```powershell
Invoke-RestMethod https://wrenchwise-phi.vercel.app/api/data
Invoke-RestMethod -Method Post -Uri https://wrenchwise-phi.vercel.app/api/data -ContentType application/json -Body '{"c":"verifications","item":{"reviewId":"rev-test01","ok":true}}'
```

The second command should fail with 401 (or 503 if step 6 is not done yet). Do not post test
records to `ww:invoices` any more: the server now validates records and only stores real invoice
shapes. To wipe demo data, delete the `ww:users`, `ww:friendships`, `ww:ratings`, `ww:verifications`
and `ww:invoices` keys (and any `ww:receipt:*` keys) in the Upstash Data Browser.
