# Company-Wise Practice Implementation Report

## Overview

GrabDSA now includes a dedicated public Company-Wise Practice hub at `/practice` (`src/app/practice/page.tsx`) and dynamic company landing pages at `/practice/[companySlug]` (`src/app/practice/[companySlug]/page.tsx`), powered by shared filtering in `src/lib/curriculum/enrichQuestions.ts` and session helpers in `src/domain/practiceSession.ts`.

---

## Key Details

1. **Routes & Navigation:**
   - Primary hub: `/practice` (public, no login required, indexed in `/sitemap.xml` and `/llms.txt`).
   - Company landing pages: `/practice/[companySlug]` dynamically resolves live database companies (`generateStaticParams` pre-builds companies with `>= 5` distinct questions; routes with `0` questions return `404` via `notFound()`).
   - Sidebar & Header/Footer integration: Added **Practice** (`/practice`, `Building2` icon) in `src/components/layout/AppShell.tsx` and footer links on `/`.
2. **Company Filter Behavior (`src/components/practice/PracticeWorkspace.tsx`):**
   - **Default (0 companies selected):** `Practice DSA Questions` — shows all `927` published questions across the curriculum.
   - **1 company selected:** Heading dynamically updates to `<Company> Interview Practice` (e.g., `Google Interview Practice`), displaying evidence-honest copy (`Questions associated with ... across verified platform tags and community-reported interview experiences`).
   - **Multiple companies selected:** Uses OR matching across selected companies and counts only distinct question IDs.
   - Quick company chips are populated strictly from real live database companies ordered by actual distinct question count, alongside searchable `CompanyMultiSelect` and a collapsible mobile filter panel.
3. **Database Company Coverage Audit (Live Supabase Query):**
   - **Total normalized companies in DB:** `124` (all `124` currently have `>= 1` associated question).
   - **Substantial collections (`>= 5` questions, included in `/sitemap.xml`):** `46` companies (e.g., Amazon: `220`, Microsoft: `197`, Flipkart: `103`, Google: `98`, Adobe: `79`, Samsung: `72`, Goldman Sachs: `32`, Meta: `15`, Uber: `10`, Bloomberg: `7`).
   - **Smaller collections (`1–4` questions):** `78` companies (e.g., Apple: `4`), accessible interactively on `/practice` and directly via `/practice/[slug]`, excluded from `/sitemap.xml` to avoid thin SEO collections. Note: `Netflix` is not present in the `companies` table.
   - **Distinct questions with company associations:** `278` out of `927` published questions (`1,837` `question_companies` rows: `1,123` verified `Official platform company tag`, `713` verified `Company-tagged problem from a reliable interview-preparation source`, `1` `Community-reported association`). `649` questions currently have zero verified company associations and remain unassociated rather than fabricated.
4. **Practice Filters, Question Cards & Practice Session:**
   - Synchronized filters: Company OR-selection, Search query, Difficulty, Platform, Topic, Pattern (scoped to selected Topic), Progress Status (guests restricted strictly to non-private view), Company Evidence Level (`verified_official`, `verified_reliable`, `community`), and Sort (`number_asc`, `rank`, `difficulty_asc`, `platform_asc`, `title_asc`).
   - Compact mobile-safe cards display internal `GrabDSA #N`, title, platform + external ID, difficulty, topic/pattern pills, up to `3` companies (`+N more` expansion), clear `Verified` vs `Community-reported` indicator, Status dropdown, inline Notes editor, Detail modal, and external problem link (without auto-marking problems solved on link click).
   - **Start Practice Session:** Configures session length (`10`, `20`, `30`, or `All N` from actual matching questions only) and randomized order, then walks step-by-step with timer, status tracking, and personal notes.
5. **Security, RLS & Migrations:**
   - Reused existing `companies`, `questions`, `question_companies`, `topics`, `patterns`, `topic_patterns`, `question_pattern_assignments`, and `user_question_progress` tables with zero schema breaking changes or new migrations needed.
   - Public routes expose only curriculum & verified/reported company metadata; all progress mutations remain protected by auth and existing Supabase RLS (`auth.uid() = user_id`).
