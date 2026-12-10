# GrabDSA — User Action Required

This checklist separates everything **already completed in code and database** from the actions **you personally need to supply or configure outside Antigravity**.

---

## A. Already Completed Automatically

1. **Company-Wise Practice (`/practice` & `/practice/[companySlug]`):**
   - Built public `/practice` hub with OR-logic multi-company filtering (`CompanyMultiSelect` + quick chips), Topic/Pattern/Difficulty/Platform/Progress/Evidence filters, compact mobile cards, and an interactive configurable **Start Practice** session runner.
   - Built SEO-friendly `/practice/[companySlug]` landing pages strictly for companies with real associated questions (`46` companies with `>= 5` questions indexed in `/sitemap.xml`).
2. **About GrabDSA & Founder Profile (`/about` & `src/config/founder.ts`):**
   - Built `/about` detailing What is GrabDSA, Why GrabDSA exists, Core Features, 7-step learning workflow, Vision/Mission, and **Meet the Founder (`Mohd Sarfraz Saifi`)**.
   - Created `FOUNDER_PROFILE_SETUP.md` and `public/images/founder/` directory with graceful `"MS"` initials placeholder until your photo is uploaded.
3. **Simplified Dashboard (`/dashboard`):**
   - Streamlined `/dashboard` around welcome & primary actions, 4 core metrics, dynamic Recommended Next Action, **Prepare for Your Target Company** shortcut, and Learning Journey, while allowing guest preview without exposing any private progress data.
4. **Technical SEO & Navigation:**
   - Added Practice & About links to sidebar navigation (`src/components/layout/AppShell.tsx`), homepage footer (`src/app/page.tsx`), `/sitemap.xml`, `/sitemap`, and `/llms.txt`, while preserving `OAI-SearchBot` access and `noindex` privacy protections.

---

## B. Owner Actions Required Outside Antigravity

### 1. Upload Your Real Founder Photograph
- **What:** Provide your actual portrait photo (do NOT leave the placeholder if you want your face displayed on `/about`).
- **Where to place it:** Save the image as `public/images/founder/mohd-sarfraz-saifi.jpg`.
- **Redeploy needed:** Yes (`git add public/images/founder && git commit && git push origin main`).
- **How to verify:** Visit `https://<your-domain>/about` on mobile & desktop and confirm your photo renders instead of `"MS"`.

### 2. Enter Your Actual Social Media URLs (`LinkedIn`, `Instagram`, `YouTube`)
- **What:** Social links were intentionally left `null` so no guessed or wrong accounts appear.
- **File to update:** Open [`src/config/founder.ts`](src/config/founder.ts) and replace the `null` values for:
  - `linkedinUrl`
  - `instagramUrl`
  - `youtubeUrl`
- **Redeploy needed:** Yes (`git push origin main`).
- **How to verify:** Reload `/about` and click each social icon button (`LinkedIn`, `Instagram`, `YouTube`) to confirm it opens your real profile safely in a new tab.

### 3. Review Company Associations & Unmapped Questions (Optional Data Expansion)
- **What:** Live Supabase currently holds verified company tags on `278` of `927` published questions (`1,837` links across `124` companies). The remaining **`649` questions** currently have `0` verified company associations (and companies such as `Netflix` are not present in `companies`, while `78` companies including `Apple` (`4`) have `< 5` questions).
- **Why not auto-filled:** GrabDSA never invents unverified company tags. If you want broader coverage for companies like `Apple`, `Netflix`, `Meta`, `Bloomberg`, or `Uber`, gather verified platform/source evidence and insert rows into `public.question_companies` via Supabase SQL Editor or CSV import (with accurate `evidence_source_url`, `evidence_type`, and `verification_status`).
- **Redeploy needed:** No — `/practice` reads live company associations directly from Supabase (`publicPractice.ts` caches landing pages cleanly up to `revalidate = 3600`).

### 4. Apply Pattern Recognition Persistence Migration (`011`) in Supabase SQL Editor
- **What:** Run [`supabase/migrations/011_recognition_persistence_and_sessions.sql`](supabase/migrations/011_recognition_persistence_and_sessions.sql) once in **Supabase Dashboard → SQL Editor**.
- **Why:** Adds `attempt_number`, `session_id`, and `client_request_id` uniqueness on `recognition_attempts`, creates `user_recognition_progress` (explicit Solved toggle + summary counts) and `recognition_sessions` (cross-device resume cursor), and backfills any historical `recognition_attempts` where `challenge_id` was `NULL`. *(Live DB already has `472` published MCQs; attempt history persistence already saves immediately, and running `011` enables full Postgres sync for Solved flags & session cursors across devices.)*

### 5. Deploy & Complete Search Engine Setup (Google Search Console, Bing, `OAI-SearchBot`)
- **Push to production:** Run `git push origin main` and confirm Vercel build finishes with status **Ready**.
- **Domain & `NEXT_PUBLIC_SITE_URL`:** Ensure `NEXT_PUBLIC_SITE_URL` in **Vercel → Project → Settings → Environment Variables** matches your production `https://` origin without trailing slash.
- **Google Search Console (`https://search.google.com/search-console`):** Verify property (DNS TXT or `GOOGLE_SITE_VERIFICATION` env var), submit `sitemap.xml`, and inspect key routes including `/`, `/topics`, `/practice`, `/about`, and `/practice/google`.
- **Bing Webmaster Tools (`https://www.bing.com/webmasters/`):** Verify site and submit `sitemap.xml`.
- **`OAI-SearchBot` check:** Run `curl -sI -A "OAI-SearchBot/1.0" https://<your-domain>/practice` and `curl -sI -A "OAI-SearchBot/1.0" https://<your-domain>/about` and verify `HTTP/2 200`.
