# GrabDSA — Page-by-Page SEO Audit

Every route in `src/app/` is classified below into:
1. **Public and indexable**
2. **Public but noindex**
3. **Authentication-protected**
4. **Administrative or API / Technical**

---

## 1. Public and Indexable Routes (Included in `/sitemap.xml`)

| Route | Rendering Strategy | Metadata & Canonical | Structured Data | Content Depth Assessment |
| :--- | :--- | :--- | :--- | :--- |
| `/` | ISR (`revalidate = 300`) | Unique title, description, OG + Twitter card, canonical `/` | `Organization`, `WebSite` | **Complete:** Hero, 3D curriculum map, methodology, 8 featured topic cards, visualizer preview, footer links. |
| `/topics` | ISR (`revalidate = 3600`) | Unique title, description, OG, canonical `/topics` | `BreadcrumbList` | **Complete:** SSR HTML outputs all 9 tracks and all 25 topic links via `initialCurriculum`. |
| `/topics/[slug]` (25 routes) | SSG + ISR (`revalidate = 3600`) | Dynamic title (`{Topic} DSA Guide: Patterns, C++ & Practice`), summary + counts, OG/Twitter, canonical `/topics/{slug}` | `BreadcrumbList`, `LearningResource` | **Complete:** SSR outputs H1, summary, interactive visualizer, pattern module cards (`<a href="/patterns/...">`), and fundamentals guides. |
| `/patterns/[topicSlug]/[patternSlug]` (58 routes) | SSG + ISR (`revalidate = 3600`) | Dynamic title (`{Pattern} in {Topic}: Pattern Guide & C++`), `tp.introduction`, OG/Twitter, canonical `/patterns/{topic}/{pattern}` | `Article` + `LearningResource`, `BreadcrumbList` | **Rich Original Content:** Intuition, When to Use, Recognition Clues, Step-by-Step Dry Run, Algorithm Steps, C++17 Template, Complexities, Mistakes, Interactive Visualizer, Related Patterns, Curated Practice. |
| `/questions` | SSR layout + Client filterable bank | Unique title, description, OG, canonical `/questions` | — | **Complete:** 754 curated LeetCode & Codeforces problems with pattern & difficulty tags. *(Note: individual problem pages are NOT generated to avoid thin/duplicate pages.)* |
| `/sitemap` | ISR (`revalidate = 3600`) | Unique title, description, canonical `/sitemap` | `BreadcrumbList` | **Complete:** Public HTML directory of all core pages, 9 tracks, 25 topics, and 58 pattern guides. |

---

## 2. Public but `noindex` Routes (Excluded from `/sitemap.xml`)

| Route | Directive | Reason |
| :--- | :--- | :--- |
| `/pattern-recognition` | `robots: { index: false, follow: true }`, canonical -> `/pattern-recognition`, `X-Robots-Tag: noindex, follow` | Interactive client-side `<Suspense>` quiz tool with personal accuracy stats rather than static SSR educational text; excluded from `/sitemap.xml` while keeping `follow: true`. |
| `/recognition` | `robots: { index: false, follow: true }`, canonical -> `/pattern-recognition`, `X-Robots-Tag: noindex, follow` | Alias route for `/pattern-recognition`; prevents duplicate content. |
| `/profile` | `robots: { index: false, follow: false }`, `X-Robots-Tag: noindex, nofollow` | Personal learning metrics view (empty for guests). |
| `/login` | `robots: { index: false, follow: false }`, `X-Robots-Tag: noindex, nofollow` | Authentication form; no search value. |
| `/register` | `robots: { index: false, follow: false }`, `X-Robots-Tag: noindex, nofollow` | Registration form; no search value. |
| `/forgot-password` | `robots: { index: false, follow: false }`, `X-Robots-Tag: noindex, nofollow` | Password recovery utility page. |
| `/reset-password` | `robots: { index: false, follow: false }`, `X-Robots-Tag: noindex, nofollow` | Password reset callback landing page. |

---

## 3. Authentication-Protected Routes (Redirect to `/login` in Middleware + `noindex` + Disallowed in `robots.txt`)

| Route | Middleware Protection | Robots & Meta |
| :--- | :--- | :--- |
| `/dashboard` | Redirects unauthenticated visitors to `/login?redirect=/dashboard` | `noindex, nofollow` + `Disallow: /dashboard` |
| `/revision` | Redirects unauthenticated visitors to `/login?redirect=/revision` | `noindex, nofollow` + `Disallow: /revision` |
| `/connected-accounts` | Redirects unauthenticated visitors to `/login?redirect=/connected-accounts` | `noindex, nofollow` + `Disallow: /connected-accounts` |
| `/settings` | Redirects unauthenticated visitors to `/login?redirect=/settings` | `noindex, nofollow` + `Disallow: /settings` |

---

## 4. Technical / Metadata / AI Discovery Endpoints

| Route | Purpose |
| :--- | :--- |
| `/robots.txt` | Crawler policy (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `GPTBot`), sitemap pointer |
| `/sitemap.xml` | Dynamic XML sitemap generated from live curriculum (`revalidate = 3600`) |
| `/llms.txt` | Optional structured text summary of public GrabDSA learning routes (`revalidate = 3600`) |
| `/icon` | Dynamic 32×32 PNG GrabDSA brand icon |
| `/opengraph-image` | Dynamic 1200×630 PNG social preview image |
| `/auth/callback` | OAuth/PKCE & password-reset callback handler (`Disallow: /auth/`) |
