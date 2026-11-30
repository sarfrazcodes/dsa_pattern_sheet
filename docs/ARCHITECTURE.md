# DSA Nexus — System Architecture

## 1. Architectural Principles

1. **Repository / Service Boundary:** All UI and application logic communicates with data through a typed `DsaRepository` interface (`src/lib/repositories/types.ts`).
   - **Milestone 1:** `LocalDemoRepository` backed by curated seed data and browser `localStorage` for demo persistence (explicitly labeled as local demo state, not cloud sync).
   - **Milestone 2+:** `SupabaseRepository` implementing the exact same `DsaRepository` interface using Supabase PostgreSQL, Auth, and RLS.
2. **Derived Statistics (Zero Manual Counters):** Topic totals, pattern totals, solved counts, completion percentages, and recognition accuracy are computed from distinct `Question` records, `QuestionPatternAssignment` relations, and `UserQuestionProgress` records.
3. **Many-to-Many Topic ↔ Pattern ↔ Question Graph:**
   - `Topic` (1) ──< `TopicPattern` >── (1) `Pattern`
   - `TopicPattern` (1) ──< `QuestionPatternAssignment` >── (1) `Question`
   - A question has exactly one `is_primary = true` assignment (or primary context) and zero or more `is_primary = false` secondary pattern tags.
   - Topic-level question totals use `COUNT(DISTINCT question_id)` across all `TopicPattern`s belonging to that `Topic`, guaranteeing secondary tags never inflate topic counts.
4. **Separation of Recognition vs. Completion:**
   - `recognition_attempts` records whether the user identified the right `topic_pattern_id` for a problem.
   - `user_question_progress` records whether the user solved or attempted the coding problem itself.
5. **Public SSR/SSG vs. Authenticated App:**
   - Public routes (`/`, `/topics`, `/topics/[slug]`, `/patterns/[topicSlug]/[patternSlug]`) render on the server with semantic HTML, metadata, and JSON-LD.
   - Private/interactive routes (`/dashboard`, `/revision`, `/connected-accounts`, `/settings`) are marked `noindex` and will be protected by Supabase Auth middleware in Milestone 2.

---

## 2. Logical Entity Relationship Diagram

```
profiles (id -> auth.users)
  ├──< user_question_progress >── questions
  ├──< recognition_attempts >── questions / topic_patterns
  ├──< external_platform_profiles
  ├──< external_submission_sync
  └──< user_custom_questions >── topic_patterns

topics (id, slug, category, display_order)
  └──< topic_patterns (id, topic_id, pattern_id, slug, learning_content...) >── patterns (id, slug, name)
         └──< question_pattern_assignments (topic_pattern_id, question_id, is_primary) >── questions
                                                                                              └──< question_companies >── companies
```

---

## 3. Directory Structure

```
dsa_pattern_sheet/
├── docs/                          # Product spec, architecture, plan, integrations
├── supabase/
│   └── migrations/                # PostgreSQL schema, RLS policies, views & functions
├── src/
│   ├── app/                       # Next.js App Router pages & metadata routes
│   │   ├── page.tsx               # Public landing page
│   │   ├── dashboard/             # Personal progress overview
│   │   ├── topics/                # Topic directory & /topics/[slug]
│   │   ├── patterns/[topicSlug]/[patternSlug]/ # TopicPattern guide + Mode B practice
│   │   ├── pattern-recognition/   # Mode A: Pattern Recognition Practice
│   │   ├── revision/              # Revision queue & mistake log
│   │   ├── questions/             # Question Bank + Add Question
│   │   ├── connected-accounts/    # Codeforces & LeetCode settings
│   │   ├── settings/              # Account & curation target settings
│   │   ├── sitemap.ts             # Dynamic XML sitemap
│   │   └── robots.ts              # Crawler policy
│   ├── components/
│   │   ├── layout/                # AppShell, Sidebar, MobileNav, Breadcrumbs
│   │   ├── ui/                    # Badges, StatusSelect, DifficultyTag, EmptyState
│   │   ├── practice/              # PatternRecognitionArena, PatternPracticeTable
│   │   ├── questions/             # QuestionTable, AddQuestionModal, QuestionDetailDrawer
│   │   └── seo/                   # JsonLd helper
│   ├── domain/                    # Pure TypeScript models, enums, progress calculators
│   ├── lib/
│   │   ├── repositories/          # DsaRepository interface & LocalDemoRepository
│   │   ├── integrations/          # Platform adapter interfaces (Codeforces, LeetCode)
│   │   └── seed/                  # Realistic curated topics, patterns, questions
│   └── context/                   # Client store wrapping DsaRepository for Milestone 1
└── tests/                         # Vitest unit & integration tests
```

---

## 4. Progress Calculation Rules

Given a user's `progressMap: Record<questionId, UserQuestionProgress>`:
- **TopicPattern totals:**
  - `total`: distinct questions assigned to `topicPatternId` (primary or secondary).
  - `solved`: distinct questions among those where `status === 'solved'`.
  - `attempted`: where `status === 'attempted'`.
  - `needsRevision`: where `status === 'needs_revision'`.
- **Topic totals:**
  - Collect all `topicPatternIds` where `tp.topicId === topic.id`.
  - Gather the **union (Set)** of `questionId`s assigned to any of those `topicPatternIds`.
  - Count `total`, `solved`, `attempted`, `needsRevision` over that **deduplicated Set**.
- **Global totals:**
  - Computed over the distinct set of all `questions` in the library.
