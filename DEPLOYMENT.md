# StreamZone — Deployment Guide

End-to-end deployment to Vercel's free tier for both the frontend SPA and the CORS proxy.

## Architecture

```
┌─────────────────────┐       ┌─────────────────────┐
│  Browser (user)     │──────▶│  Vercel CDN         │
│                     │       │  livetv.app         │
└─────────────────────┘       │  (Vite SPA)         │
        │                     └─────────────────────┘
        │ HLS stream
        ▼
┌─────────────────────┐       ┌─────────────────────┐
│  Vercel Function    │──────▶│  Origin stream      │
│  /api/proxy         │       │  (iptv-org, etc.)   │
│  (10s timeout)      │       └─────────────────────┘
└─────────────────────┘
```

---

## Step 1 — Push to GitHub

```powershell
cd G:\AI\LiveTV
git init
git add .
git commit -m "Initial commit: StreamZone"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/streamzone.git
git push -u origin main
```

Add `livetv/.env` to `.gitignore` (it should already be — Vite auto-ignores `.env` files in `dist`).

Create a root `.gitignore`:
```powershell
node_modules/
dist/
.env
.env.local
.vercel/
```

---

## Step 2 — Deploy the Proxy (Vercel)

The proxy lives in the `api/` folder and is a Vercel **serverless function**.

### 2.1. Create project
1. Go to [vercel.com/new](https://vercel.com/new)
2. **Import** the `streamzone` repo
3. **Project Name**: `streamzone-proxy`
4. **Framework Preset**: `Other`
5. **Root Directory**: leave blank (the repo root, where `api/` lives)
6. Click **Deploy**

### 2.2. Set environment variable
- **Settings** → **Environment Variables**
- Add:
  - `API_KEY` = a strong random value
    ```powershell
    [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }) -join ',')
    ```
- Scopes: **Production**, **Preview**, **Development**
- Click **Save**

### 2.3. Redeploy
- **Deployments** tab → click the three dots on the latest → **Redeploy**
- Required because env var changes don't auto-trigger builds

### 2.4. Test
```powershell
# Replace with your actual URL and key
$url = "https://streamzone-proxy.vercel.app"
$key = "YOUR_API_KEY"

curl "$url/health"
curl "$url/proxy?key=$key&url=https%3A%2F%2Ftest-streams.mux.dev%2Fx36xhzz%2Fx36xhzz.m3u8"
```

Expected:
- `/health` → `{"status":"ok","uptime":...,"region":"iad1"}`
- `/proxy?...` → 200 OK with `Content-Type: application/vnd.apple.mpegurl`

---

## Step 3 — Deploy the Frontend (Vercel)

The frontend is a Vite SPA in the `livetv/` folder.

### 3.1. Create project
1. Go to [vercel.com/new](https://vercel.com/new) → **Import** the same repo
2. **Project Name**: `streamzone`
3. **Framework Preset**: `Vite` (auto-detected)
4. **Root Directory**: click **Edit** → select `livetv`
5. **Build Command**: `npm run build` (default)
6. **Output Directory**: `dist` (default)
7. Click **Deploy**

### 3.2. Set environment variables
- **Settings** → **Environment Variables**
- Add (using values from Step 2):
  - `VITE_PROXY_URL` = `https://streamzone-proxy.vercel.app/proxy`
  - `VITE_PROXY_KEY` = same as `API_KEY` from proxy
- Scopes: **Production**, **Preview**, **Development**
- Click **Save**

### 3.3. Redeploy
- **Deployments** → three dots → **Redeploy**
- This rebuilds with the env vars baked in

### 3.4. Test
- Open the deployment URL (e.g. `https://streamzone.vercel.app`)
- Pick a channel → stream should load
- Hard refresh → favorites should persist

---

## Step 4 — Custom Domain (Optional)

### 4.1. Buy a domain
Any registrar works. Examples: Namecheap, Cloudflare, Google Domains.

### 4.2. Add to Vercel
- **Project Settings** → **Domains**
- Enter `streamzone.app` (or your domain)
- Vercel shows DNS records to add

### 4.3. Update DNS
At your registrar, add the records Vercel shows (usually a CNAME for `www` and an A record for the apex).

### 4.4. SSL
Vercel auto-provisions a Let's Encrypt certificate. Wait 1-2 minutes after DNS propagates.

---

## Step 5 — Spend Limits (Critical)

Vercel Hobby tier charges for overages since 2024. Set a hard cap:

1. Go to [vercel.com/account/billing](https://vercel.com/account/billing)
2. **Plan** → **Hobby** → **Set Spend Limit**
3. Recommended: **$5/month** cap
4. Save

If you exceed, the proxy returns HTTP 402 instead of running up a bill.

---

## Free Tier Limits

| Resource | Hobby Limit | Mitigations |
|---|---|---|
| Function execution time | 10s per request | HLS segments are 2-6s, fits comfortably |
| Bandwidth | 100 GB/month | 1 HD stream ≈ 3 GB/hr; ~30 hrs of viewing per month per user |
| Serverless invocations | 1M/month | Each /proxy call = 1 invocation; fine for thousands of users |
| Edge requests | 1M/month | Same as above |
| Concurrent builds | 1 | Rare to hit for personal projects |

If you start hitting limits, consider:
- **Cloudflare Workers** for the proxy (10M req/day free, no bandwidth cap)
- **BunnyCDN** in front of the static frontend
- Moving the playlist source closer to users (geo-routing)

---

## Local Development with Vercel

```powershell
cd G:\AI\LiveTV
npm i -g vercel
vercel login
vercel link              # link to the proxy project
vercel env pull          # pulls API_KEY into .env.local
cd livetv
vercel dev               # runs both proxy + frontend at localhost:3000
```

`vercel dev` emulates the serverless functions locally — same `api/proxy.js` runs as if deployed.

---

## Rollback

Vercel keeps every deployment. To roll back:
1. **Deployments** tab
2. Find a working older deployment
3. Three dots → **Promote to Production**

---

## Monitoring

### Free options
- **UptimeRobot** → ping `/health` every 5 min, email on failure
- **Vercel Analytics** → built-in, free for hobby (enable in project settings)
- **Sentry** → error tracking, free tier (install `@sentry/react`)

### Quick health check script
```powershell
# Save as health-check.ps1 and run via Task Scheduler every 5 min
$proxy = "https://streamzone-proxy.vercel.app/health"
try {
  $r = Invoke-RestMethod $proxy -TimeoutSec 10
  if ($r.status -eq "ok") { Write-Host "OK ($($r.region))" -ForegroundColor Green }
  else { throw "Bad response" }
} catch {
  Write-Host "FAIL: $_" -ForegroundColor Red
  # Send email / webhook notification here
}
```

---

## Troubleshooting

### "Failed to load playlist" in browser
- Check browser console for the exact error
- Verify `VITE_PROXY_URL` is set in Vercel (Settings → Env Vars)
- Verify the proxy returns 200 on `/health`
- Test the proxy URL directly: `curl "$VITE_PROXY_URL?key=$VITE_PROXY_KEY&url=<encoded>"`

### "401 Unauthorized" from proxy
- API key mismatch — check `API_KEY` (proxy) matches `VITE_PROXY_KEY` (frontend)

### "504 Gateway Timeout"
- Upstream stream took >10s — normal for slow/dead streams
- Player should auto-retry or skip to next channel

### Favorites reset after deploy
- localStorage is **per-origin** — they should persist
- If they don't, you're probably hitting a different domain (www vs. apex)

### Build fails: "Could not resolve `react-window`"
- Run `cd livetv && npm install react-window`
- Commit `package.json` and `package-lock.json`

---

## Done

Your app is live. Open `https://streamzone.vercel.app` and start watching.
