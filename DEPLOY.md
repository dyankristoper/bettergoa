# Deploying BetterGoa

BetterGoa runs on Vercel at https://bettergoa.vercel.app. Vercel builds and
deploys every push through its Git integration. GitHub Actions only run checks.

| Environment | Branch    | URL                                       | Access  |
| ----------- | --------- | ----------------------------------------- | ------- |
| Production  | `main`    | https://bettergoa.vercel.app              | Public  |
| Staging     | `staging` | https://staging-bettergoa.vercel.app      | Public (noindex) |

## Vercel project settings

`vercel.json` already sets most of these. Check them when you create the project:

- Framework preset: Vite
- Root directory: `./`
- Install command: `npm install --legacy-peer-deps`
- Build command: `npm run build`
- Output directory: `dist`
- Node.js version: 22.x (also set by `engines` in `package.json`)

The build runs two Python scripts (`scripts/merge_citizens_charter.py` and
`scripts/merge_services.py`), so it needs `python3` in the build image.

## Environment variables

- `OPENWEATHERMAP_API_KEY`: the OpenWeatherMap key for `/api/weather`. Without
  it the endpoint returns a 503 and the site shows that weather is unavailable.

Set it for Production and Preview in Project Settings, then redeploy.

## Staging

The `staging` branch deploys to the Vercel domain
`staging-bettergoa.vercel.app`. It is public on purpose, so reviews can be
shared with volunteers and the LGU. A host-scoped header rule in `vercel.json`
sends `X-Robots-Tag: noindex, nofollow` on that domain only, so search engines
skip it while production stays indexable. Don't put unreviewed sensitive data on
staging. The `OPENWEATHERMAP_API_KEY` set for Preview covers it.

Recommended Vercel setting: Deployment Protection, Vercel Authentication ON,
scope Standard Protection. That keeps feature-branch preview URLs private, while
added domains (staging) and production stay public.

Promoting staging to production:

1. Merge the feature PRs into `staging` (squash).
2. Check staging in the browser.
3. Open a PR from `staging` to `main` titled `chore(release): promote staging to main`.
4. Merge it with a merge commit.
5. Vercel deploys production.
6. After the release-please release PR merges, or after a hotfix, merge the
   `chore(sync): merge main into staging` PR that `sync-staging.yml` opens (merge
   commit). Merge it before the next promotion.

## What gets deployed

- The static site from `dist/`. Deep links are rewritten to `index.html`.
- One function, `api/weather.ts`. The CDN caches its responses for 30 minutes.
- Procurement and infrastructure data come from the BetterGov Meilisearch, and
  forex rates from `api.bettergov.ph`. The browser calls both directly.

## Testing the weather function locally

`npm run dev` still proxies `/api` to Wrangler on port 8788, which runs the old
Cloudflare function in `functions/`, not `api/weather.ts`. To test the Vercel
function, run its unit tests (`npx vitest run api`), or use `vercel dev`, which
needs a Vercel login.

## What is not deployed

The Cloudflare backend in `functions/`, `wrangler.jsonc` and `db/` stays in the
repo so it matches the upstream template, but Vercel does not run it. You only
need it to turn on:

- OpenLGU (`features.openLGU`), which reads from the D1 database
- the admin area (`features.admin`), which uses GitHub sign-in and D1
- the news feed (`/api/lgu-news`). The News section hides itself without it.

Turning those flags on without deploying the backend leaves broken pages.

## Adding a custom domain later

1. Add the domain in Vercel under Project Settings, Domains.
2. In `config/lgu.config.json`, change `portal.domain` and `portal.baseUrl`.
3. Regenerate the SEO files and commit them:
   - `npm run generate:sitemap` (writes `public/sitemap.xml` and `public/robots.txt`)
   - `node scripts/generate-llms-txt.js` (writes `public/llms.txt`)
4. Redeploy. The weather endpoint's CORS allowlist reads `portal.baseUrl`.
