# DSA Nexus — Row Level Security (RLS) & Permissions Audit

## 1. Findings from Auditing `001`–`003`

1. **Missing Profile Auto-Creation:** `user_question_progress` and other user-scoped tables reference `profiles(id)`, so a newly registered `auth.users` account needed an `AFTER INSERT` trigger to create its `profiles` row automatically.
2. **Role Escalation Vector on `profiles`:** `002_rls_policies.sql` allowed users to `UPDATE` their own `profiles` row without restricting changes to the `role` column.
3. **Default Schema Grants:** Enabling RLS does not automatically revoke default PostgreSQL `GRANT`s on `public` tables or functions from `anon` / `authenticated`.

## 2. Remediations in `004_auth_triggers_and_grants.sql`

- Added `public.handle_new_user()` (`SECURITY DEFINER`, `SET search_path = public`) triggered `AFTER INSERT ON auth.users` to insert `profiles` with `role = 'user'`.
- Added `public.prevent_non_admin_role_change()` trigger `BEFORE UPDATE ON public.profiles` raising an exception if a non-admin attempts to alter `role`.
- Executed `REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;` and `REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM anon, authenticated;`.
- Granted `SELECT` to `anon, authenticated` **only** on shared curriculum tables (`topics`, `patterns`, `topic_patterns`, `questions`, `question_pattern_assignments`, `companies`, `question_companies`).
- Granted `INSERT, UPDATE, DELETE` on shared curriculum tables **only** to `authenticated` (further gated by `is_admin()` RLS policies).
- Granted `SELECT, INSERT, UPDATE, DELETE` on user-owned tables (`user_question_progress`, `external_platform_profiles`, `recognition_attempts`, `user_custom_questions`) and `SELECT, UPDATE` on `profiles` **only** to `authenticated` (never `anon`), strictly isolated by `auth.uid() = user_id`.

## 3. Verification Status

- Automated static & behavioral tests pass (`tests/supabase-rls-audit.test.ts` and `tests/supabase-repository.test.ts`).
- Live PostgreSQL execution against a running Supabase instance has not yet been run in this workspace because Docker and `.env.local` cloud credentials are not present here.
