# Independent Offline / Website Unavailable Fallback

This folder is **100% self-contained** and intentionally separated from `docs/` (the primary GitHub Pages portfolio) so it can be hosted on an independent provider and remain online even if the main hosting server goes down.

## Included Files
- `index.html`: Self-contained responsive fallback page (no external JS/CSS dependencies from the main site). Automatically checks `https://by-sachin.github.io/SachinSharmaPortfolio/data/portfolio.json` and redirects visitors back when the primary site recovers.
- `offline-config.json`: Exported configuration snapshot matching **Admin Studio → Offline Page**.
- `cloudflare-worker.js`: Optional Cloudflare Worker origin-failover proxy that intercepts `5xx` / timeout errors from your primary server and serves this independent fallback page automatically.
- `netlify.toml`, `vercel.json`, `wrangler.toml`: Ready-to-deploy configs for Netlify, Vercel, or Cloudflare Pages.

## Deploy Independently (Choose Any Provider)
1. **Cloudflare Pages** (Free): Connect this repo and set **Build output directory** to `offline-fallback`.
2. **Netlify** (Free): Drag & drop `offline-fallback/` at `https://app.netlify.com/drop` or connect repo with base directory `offline-fallback`.
3. **Vercel** (Free): Import repo and set **Root Directory** to `offline-fallback`.

After deploying, paste the resulting URL (e.g. `https://sachin-offline.pages.dev`) into **Admin Studio → Offline Page → Independent Fallback Host URL** and save.

## Preview Without Waiting for Outage
Append `?preview=1` to the URL (e.g. `index.html?preview=1`) or use **Preview Full Page** in Admin Studio.
