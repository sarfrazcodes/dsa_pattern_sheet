# DSA Nexus — Database Integration (Milestone 2)

## 1. Repository Abstraction

All UI and context layers interact exclusively with the `DsaRepository` interface (`src/lib/repositories/types.ts`):
- **`LocalDemoRepository`:** Active automatically when `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are unset, or for guest local demo sessions.
- **`SupabaseRepository`:** Active when Supabase is configured (`src/lib/repositories/supabaseRepository.ts`). Hydrates shared curriculum from PostgreSQL and scopes all progress, notes, custom questions, recognition history, and connected accounts to the authenticated `user.id`.

## 2. Migrations (`supabase/migrations/`)

1. `001_initial_schema.sql`: Defines all 13 tables (`profiles`, `topics`, `patterns`, `topic_patterns`, `questions`, `question_pattern_assignments`, `user_question_progress`, `external_platform_profiles`, `external_submission_sync`, `companies`, `question_companies`, `recognition_attempts`, `user_custom_questions`), UUID PKs, foreign keys, `updated_at` triggers, and `(platform, platform_problem_id)` uniqueness.
2. `002_rls_policies.sql`: Enables RLS on all 13 tables and defines public-read / admin-write policies on shared curriculum and `auth.uid() = user_id` owner policies on private tables.
3. `003_views_and_functions.sql`: Derived progress RPCs (`get_user_topic_progress`, `get_user_topic_pattern_progress`) using `COUNT(DISTINCT q.id)` so secondary pattern tags never inflate topic totals.
4. `004_auth_triggers_and_grants.sql`:
   - `on_auth_user_created` trigger automatically creates a `profiles` row (`role = 'user'`) on signup.
   - `trg_profiles_protect_role` trigger blocks non-admins from escalating `profiles.role`.
   - Explicit `REVOKE ALL` + least-privilege `GRANT` statements for `anon` and `authenticated`.
5. `005_seed_curriculum.sql`: Idempotent seed for all 25 topics, 8 patterns, and starter `topic_patterns`.

## 3. Local Demo Progress Import

When a user signs into Supabase and has meaningful progress in browser `localStorage` (`dsa_nexus_local_demo_v1`), `prepareDemoImportCandidates()` matches local questions against cloud questions by `id` or `(platform, platform_problem_id)`, skips any question that already has cloud progress, and presents `ImportDemoProgressModal` for explicit confirmation before upserting into `user_question_progress`.
