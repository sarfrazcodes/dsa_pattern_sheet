# GrabDSA — SEO Launch Checklist

Follow these steps strictly in order from code push to verified indexing:

## Phase 1: Code & Build Verification (Completed)
- [x] Configurable `getSiteUrl()` and `isPreviewDeployment()` (`src/lib/seo/config.ts`)
- [x] Production `robots.ts` (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User` allowed; `GPTBot` disallowed by default)
- [x] Dynamic `sitemap.xml` (`src/app/sitemap.ts`) reading all public topics and pattern guides
- [x] HTML sitemap (`/sitemap`) and optional `/llms.txt`
- [x] Unique page metadata, canonical URLs, `icon.tsx`, `opengraph-image.tsx`, and Schema.org JSON-LD
- [x] Preview `X-Robots-Tag: noindex, nofollow` and private-route `noindex` directives
- [x] ESLint configured cleanly (`eslint` + `eslint-config-next@15.5.29` + `.eslintrc.json`; `npm run lint` non-interactive)
- [x] Google verification meta tag configurable via `GOOGLE_SITE_VERIFICATION` env var
- [x] `/pattern-recognition` audited and marked `noindex, follow` (excluded from `/sitemap.xml`)
- [x] Automated tests (`npm run lint`, `npm run typecheck`, `npm test` — 16 files / 58 tests, `npm run build` — 61/61 pages)

## Phase 2: Push & Production Hosting (Owner)
- [ ] Push `main` to GitHub (`git push origin main`)
- [ ] Confirm production build succeeds in Vercel Dashboard (`https://vercel.com/dashboard`)
- [ ] Attach custom domain (if purchased) in **Vercel → Settings → Domains** and add DNS records at registrar
- [ ] Verify `NEXT_PUBLIC_SITE_URL` in **Vercel → Settings → Environment Variables** matches the exact `https://` canonical domain (no trailing slash) and redeploy if changed
- [ ] Verify `https://<your-domain>/robots.txt`, `/sitemap.xml`, `/sitemap`, `/llms.txt`, and `/opengraph-image` return HTTP `200 OK` with production `https://` URLs (no `localhost`)

## Phase 3: Crawler & Bot Verification (Owner)
- [ ] Test public pages as `OAI-SearchBot` (`curl -I -A "OAI-SearchBot/1.0" https://<your-domain>/topics/arrays`) -> expect `200 OK`
- [ ] Confirm `/dashboard`, `/settings`, `/revision`, `/connected-accounts` redirect/show `noindex` and expose zero private user data
- [ ] Run Google Rich Results Test (`https://search.google.com/test/rich-results`) on `/`, `/topics/arrays`, `/patterns/arrays/two-pointers`
- [ ] Run PageSpeed Insights (`https://pagespeed.web.dev/`) on `/`, `/topics/arrays`, `/patterns/arrays/two-pointers`

## Phase 4: Search Console & Webmaster Submission (Owner)
- [ ] Add property in Google Search Console (`https://search.google.com/search-console`) and verify via DNS TXT record
- [ ] Submit `sitemap.xml` in Google Search Console
- [ ] Request indexing via URL Inspection for `/`, `/topics`, `/questions`, and priority topic/pattern pages
- [ ] Add site and submit `https://<your-domain>/sitemap.xml` in Bing Webmaster Tools (`https://www.bing.com/webmasters/`)
- [ ] Monitor Search Console Coverage, Impressions/Clicks, and Core Web Vitals weekly after launch
