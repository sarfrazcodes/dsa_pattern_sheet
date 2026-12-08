# GrabDSA — User Action Required (Google Search & ChatGPT Search Launch Guide)

This guide explains what is already complete in code and every step **you personally need to perform** outside the codebase to verify ownership, submit sitemaps, and monitor indexing on Google, ChatGPT Search, and Bing.

---

## A. Already Completed Automatically by Antigravity

- Configured centralized production URL & preview-noindex handling (`src/lib/seo/config.ts`, `.env.example`, `src/middleware.ts`).
- Configured `src/app/robots.ts` allowing `Googlebot`, `Bingbot`, `OAI-SearchBot`, and `ChatGPT-User` on public curriculum routes while disallowing private workspace routes (`/dashboard`, `/revision`, `/connected-accounts`, `/settings`, `/api/`, `/auth/`) and defaulting `GPTBot` to `Disallow: /`.
- Upgraded `src/app/sitemap.ts` (`/sitemap.xml`) to dynamically fetch all live public curriculum topics and pattern guides from Supabase (`revalidate = 3600`), excluding all private, `noindex`, interactive-quiz (`/pattern-recognition`), and duplicate routes.
- Configured ESLint cleanly (`eslint` + `eslint-config-next@15.5.29` + `.eslintrc.json`) so `npm run lint` passes non-interactively.
- Added `GOOGLE_SITE_VERIFICATION` / `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` support in `src/app/layout.tsx` (`metadata.verification.google`) and `.env.example`.
- Audited `/pattern-recognition` and set it to `robots: { index: false, follow: true }` (`X-Robots-Tag: noindex, follow`) because it renders as a client-side `<Suspense>` quiz tool rather than static educational text.
- Created a separate crawlable HTML sitemap page at `/sitemap` (`src/app/sitemap/page.tsx`) and optional AI discovery index at `/llms.txt` (`src/app/llms.txt/route.ts`).
- Added unique dynamic metadata, canonical URLs, Open Graph tags, Twitter cards, branded `icon.tsx` and `opengraph-image.tsx`, and Schema.org JSON-LD (`Organization`, `WebSite`, `BreadcrumbList`, `Article`, `LearningResource`).
- Added server-side initial curriculum rendering (`initialCurriculum`) on `/topics` and `/topics/[slug]` so Googlebot and `OAI-SearchBot` receive full HTML links and pattern guides without waiting for client-side JavaScript.
- Locked down `noindex, nofollow` layouts and `X-Robots-Tag` headers on private/auth/profile routes (`/dashboard`, `/revision`, `/connected-accounts`, `/settings`, `/profile`, `/login`, `/register`, `/forgot-password`, `/reset-password`), and `noindex, follow` on `/pattern-recognition` and `/recognition`.
- Added automated tests in `tests/seo.test.ts` and verified `npm run lint`, `npm run typecheck`, `npm test` (16 files, 58 tests), and `npm run build` (61/61 pages).

---

## B. Actions You Must Perform

### 1. Push Latest Code & Ensure Production Deployment on Vercel
- **Why:** Search engines and AI bots cannot index `localhost`. They need your latest SEO routes (`/sitemap.xml`, `/robots.txt`, `/sitemap`, `/llms.txt`, `/opengraph-image`, updated SSR HTML) live on Vercel.
- **Where:** Your terminal + Vercel Dashboard (`https://vercel.com/dashboard`).
- **Action:**
  1. Run `git push origin main` in your project terminal.
  2. Open your GrabDSA project in **Vercel Dashboard → Deployments** and confirm the latest `main` commit finished with status **Ready**.
- **Expected Result:** Your live site responds cleanly on `https://<your-domain>` (e.g. `https://<your-app>.vercel.app` or custom domain).

### 2. Choose / Attach a Custom Domain (Recommended for Brand Authority & Domain Properties)
- **Why:** A Google Search Console **Domain property** (DNS verification) works best on a custom root domain you control (e.g., `grabdsa.com`), whereas `.vercel.app` subdomains only support URL-prefix verification.
- **Where:** Domain registrar of your choice (e.g., Cloudflare Registrar, Namecheap, Porkbun, GoDaddy) + **Vercel Dashboard → Project → Settings → Domains** (`https://vercel.com/dashboard`).
- **Action:**
  1. If using a custom domain, click **Add Domain** in **Vercel → Settings → Domains**, enter your domain (e.g. `grabdsa.com` and `www.grabdsa.com`), and choose whether `grabdsa.com` or `www.grabdsa.com` is the primary domain (Vercel redirects the other automatically).
  2. Copy the DNS records (`A` record / `CNAME` record) shown by Vercel into your domain registrar's DNS panel.
- **How you know it worked:** Vercel shows **Valid Configuration** with an active SSL certificate (HTTPS).

### 3. Confirm `NEXT_PUBLIC_SITE_URL` in Vercel Environment Variables
- **Why:** All canonical `<link rel="canonical">` tags, `/sitemap.xml` URLs, `/robots.txt` sitemap URL, and JSON-LD URLs use `NEXT_PUBLIC_SITE_URL`.
- **Where:** **Vercel Dashboard → Project → Settings → Environment Variables**.
- **Action:**
  1. Ensure `NEXT_PUBLIC_SITE_URL` is set for **Production** to your exact canonical HTTPS origin (no trailing slash), e.g. `https://grabdsa.com` or `https://<your-app>.vercel.app`.
  2. Trigger a **Redeploy** if you changed this variable so static/ISR metadata embeds the updated hostname.
- **How you know it worked:** Visit `https://<your-domain>/robots.txt` and `https://<your-domain>/sitemap.xml` — every URL inside must begin with your exact `https://` production domain (never `http://localhost:3000`).

### 4. Verify & Submit Sitemap in Google Search Console
- **Why:** Notifies Google of all GrabDSA public topics and pattern guides and unlocks indexing diagnostics and Core Web Vitals tracking.
- **Where:** Google Search Console (`https://search.google.com/search-console`).
- **Action:**
  1. Sign in and click **Add Property**.
  2. **Option A — Custom Domain (Recommended):** Select **Domain**, enter `yourdomain.com`, copy the **TXT verification record** Google provides, add it as a `TXT` record (`@` or root host) at your domain registrar's DNS settings, wait a few minutes, and click **Verify**.
     **Option B — `.vercel.app` or HTML Meta Tag:** Select **URL prefix**, enter `https://<your-app>.vercel.app`, choose **HTML tag** verification, copy ONLY the `content="..."` token, set `GOOGLE_SITE_VERIFICATION=<token>` in **Vercel → Settings → Environment Variables**, redeploy, and click **Verify**.
  3. Open **Sitemaps** in the left sidebar, enter `sitemap.xml`, and click **Submit**.
  4. Use the top **URL Inspection** bar on key indexable pages (`/`, `/topics`, `/topics/arrays`, `/patterns/arrays/two-pointers`, `/topics/dynamic-programming`, `/questions`) and click **Request Indexing**.
- **Expected Result:** Sitemap status shows **Success** with discovered URLs listed; over days/weeks, **Pages** and **Performance** tabs populate with impressions and clicks.

### 5. Verify & Submit Sitemap in Bing Webmaster Tools
- **Why:** Improves discovery on Bing Search (and search systems fed by Bing's index).
- **Where:** Bing Webmaster Tools (`https://www.bing.com/webmasters/`).
- **Action:**
  1. Add your site (if your Google Search Console property is already verified, you can import directly from GSC in one click; otherwise verify via DNS CNAME/TXT or XML/meta tag).
  2. Open **Sitemaps → Submit sitemap** and submit `https://<your-domain>/sitemap.xml`.
  3. Use **URL Inspection** on `/` and `/topics` to verify Bingbot sees status `200 OK` and canonical tags.

### 6. Verify Production Access for `OAI-SearchBot` (ChatGPT Search)
- **Why:** ChatGPT Search relies on `OAI-SearchBot` being able to fetch `/robots.txt`, `/sitemap.xml`, and public curriculum HTML with `200 OK` without hitting firewall blocks or auth redirects.
- **Where:** Your terminal + **Vercel Dashboard → Firewall / Security** (if enabled).
- **Action:**
  1. Run these verification commands against your live HTTPS domain:
     ```bash
     curl -sI -A "OAI-SearchBot/1.0" https://<your-domain>/robots.txt
     curl -sI -A "OAI-SearchBot/1.0" https://<your-domain>/topics/arrays
     curl -sI -A "OAI-SearchBot/1.0" https://<your-domain>/patterns/arrays/two-pointers
     curl -s https://<your-domain>/sitemap.xml | head -n 30
     ```
  2. Confirm every response returns `HTTP/2 200` (never `403`, `429`, or `307 /login`).
  3. If you later put Cloudflare or Vercel Firewall rules in front of your domain, consult OpenAI's official live IP JSON (`https://openai.com/searchbot.json`) rather than hardcoding static IPs.

### 7. Optional Performance & Rich Results Checks
- Open PageSpeed Insights (`https://pagespeed.web.dev/`) and test your live `/`, `/topics/arrays`, and `/patterns/arrays/two-pointers` URLs to observe actual LCP, INP, and CLS.
- Open Google Rich Results Test (`https://search.google.com/test/rich-results`) on `/topics/arrays` and `/patterns/arrays/two-pointers` to verify `BreadcrumbList`, `LearningResource`, and `Article` JSON-LD parse cleanly with zero errors.

---

## C. Things Antigravity Can Do If Account Access Is Available
*(Only with your explicit approval and existing authenticated tool/CLI access — never paste passwords, API tokens, or secrets into chat.)*
- Inspect or update project configuration if a sanctioned Vercel or GitHub plugin/CLI session is authorized by you.
- Add a Google/Bing verification meta tag in `src/app/layout.tsx` if you choose HTML meta-tag verification instead of DNS TXT.

---

## D. Things That Cannot Be Completed Until Public Production Deployment
- **Google Search Console & Bing Webmaster Tools verification and sitemap submission** require a live public URL (search engines cannot reach or index `http://localhost:3000` because it only exists inside your local machine).
- **Live crawler HTTP verification (`Googlebot`, `OAI-SearchBot`)**, **PageSpeed Insights / CrUX real-user Core Web Vitals**, and **actual search indexing / ChatGPT citations** can only be observed after deploying to your public HTTPS domain. (Note: allowing `OAI-SearchBot` makes content eligible for ChatGPT Search crawling, not guaranteed to appear in citations.)

---

## E. Final Launch Checklist (Summary)
See [SEO_LAUNCH_CHECKLIST.md](SEO_LAUNCH_CHECKLIST.md) for the step-by-step ordered checklist.
