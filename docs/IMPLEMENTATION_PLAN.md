# DSA Nexus — Implementation Plan & Milestones

## Milestone 1: Project Foundation (Current)
**Goal:** Working local prototype with complete domain modeling, design system, navigation, public SSR topic/pattern pages, both practice modes, question management, and local derived progress tracking.

**Acceptance Criteria:**
- [x] `docs/` specification, architecture, implementation plan, and integration docs created.
- [x] `supabase/migrations/` SQL schema, RLS policies, and derived progress views created.
- [ ] Next.js App Router + TypeScript + Tailwind CSS configured with the warm editorial design system.
- [ ] Desktop sidebar & responsive mobile navigation implemented.
- [ ] Public landing page, `/topics`, `/topics/[slug]`, and `/patterns/[topicSlug]/[patternSlug]` server-rendered with SEO metadata, breadcrumbs, and JSON-LD.
- [ ] `/dashboard`, `/pattern-recognition` (Mode A), `/patterns/...` practice (Mode B), `/revision`, `/questions` (with Add Question & duplicate prevention), `/connected-accounts`, and `/settings` implemented.
- [ ] `DsaRepository` interface + `LocalDemoRepository` with realistic seed data across multiple Data Structures and Algorithms.
- [ ] Unit tests verifying derived progress calculations, secondary-tag deduplication, duplicate question prevention, and recognition vs. completion separation.
- [ ] TypeScript check (`tsc --noEmit`), production build (`npm run build`), and tests (`npm test`) pass.

---

## Milestone 2: Database and Authentication
**Goal:** Replace `LocalDemoRepository` with `SupabaseRepository` backed by PostgreSQL, Supabase Auth, and Row Level Security.

**Acceptance Criteria:**
- Supabase project provisioned; `001`, `002`, `003` migrations applied.
- Email/password registration, login, logout, password reset, and session persistence via `@supabase/ssr`.
- Google OAuth callback route prepared.
- Multi-user isolation verified: User A's progress, notes, and recognition history are invisible and immutable to User B.
- Admin role check enforced for shared content edits.

---

## Milestone 3: Question Management & Curation
**Goal:** Full CRUD for global questions (admin), private custom questions (regular users), company attribution verification metadata, and revision scheduling.

**Acceptance Criteria:**
- Admin UI for adding/editing/reordering topics, patterns, and `TopicPattern` guides.
- Company attribution modal with evidence URL, evidence type, and verification status.
- Personal notes, mistake logs, and `revision_due_at` persistence in Supabase.
- Target count monitoring (12 LeetCode / 7 Codeforces default, configurable).

---

## Milestone 4: Platform Integrations
**Goal:** Connect Codeforces via official API and LeetCode via safe public profile linking.

**Acceptance Criteria:**
- Server-side Codeforces API client respecting 1 req / 2 sec rate limit and caching `user.info` / `user.status`.
- Automatic matching of accepted Codeforces submissions by `(contestId, index)` to `questions.platform_problem_id`.
- LeetCode public username validation and manual completion tracking (zero scraping, zero session cookies).
- Sync history logged in `external_submission_sync` with graceful error handling.

---

## Milestone 5: SEO & Deployment
**Goal:** Production deployment on Vercel with verified crawlability and Core Web Vitals.

**Acceptance Criteria:**
- `sitemap.xml` and `robots.txt` verified in production.
- Structured data validated via Rich Results Test.
- `noindex` verified on `/dashboard`, `/settings`, `/connected-accounts`, `/revision`.
- Google Search Console and Bing Webmaster Tools submission guide completed.

---

## Milestone 6: Launch Readiness
**Goal:** Security, accessibility, performance, and multi-user QA sign-off.

**Acceptance Criteria:**
- RLS policy penetration tests pass.
- Lighthouse Accessibility & SEO scores >= 95 on public pages.
- Backup and recovery runbook documented.
