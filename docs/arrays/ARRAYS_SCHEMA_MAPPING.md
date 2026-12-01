# Batch 01: Arrays — Database Schema Audit & Mapping

## 1. Live Database Introspection Summary

Introspected via PostgREST OpenAPI (`/rest/v1/`) and read-only `GET` queries against the connected Supabase project, cross-checked with `supabase/migrations/001`–`004`.

### Exposed Tables (13)
1. `companies`
2. `external_platform_profiles`
3. `external_submission_sync`
4. `patterns`
5. `profiles`
6. `question_companies`
7. `question_pattern_assignments`
8. `questions`
9. `recognition_attempts`
10. `topic_patterns`
11. `topics`
12. `user_custom_questions`
13. `user_question_progress`

### Existing Row Counts (Pre-Seed)
- `topics`: **25** (`Arrays` exists with `id = '7f4714a8-4a70-4564-9700-16a4c5998c55'`, `slug = 'arrays'`)
- `patterns`: **8** (`two-pointers` = `98141656-4a56-4dd7-acac-8e9ea2e77952`, `sliding-window` = `4c6e505a-098e-415d-99f2-55ea3d214d24`)
- `topic_patterns`: **3** (`b56d77ee-be08-4d11-9445-f5cf68caca72` for Arrays+Two Pointers; `0b431049-4333-4553-b641-2ea831d5bd22` for Arrays+Sliding Window)
- `questions`: **0**
- `question_pattern_assignments`: **0**

---

## 2. Authoritative Schema Reference (Key Curriculum Tables)

### Enums (`001_initial_schema.sql`)
- `topic_category`: `'data_structure' | 'algorithm'`
- `platform_type`: `'leetcode' | 'codeforces' | 'codechef' | 'geeksforgeeks'`
- `question_difficulty`: `'beginner' | 'easy' | 'medium' | 'hard'`
- `submission_format`: `'function_based' | 'full_program_io'`
- `progress_status`: `'not_started' | 'attempted' | 'solved' | 'needs_revision'`
- `verification_status`: `'verified' | 'community_reported' | 'unverified'`

### Table Columns & Constraints
| Table | Primary Key | Unique Constraints | Key Foreign Keys | RLS Policies |
|---|---|---|---|---|
| `topics` | `id (UUID)` | `slug`, `name` | — | Public `SELECT`; Admin `ALL` |
| `patterns` | `id (UUID)` | `slug`, `name` | — | Public `SELECT`; Admin `ALL` |
| `topic_patterns` | `id (UUID)` | `(topic_id, pattern_id)`, `(topic_id, slug)` | `topic_id -> topics(id)`, `pattern_id -> patterns(id)` | Public `SELECT`; Admin `ALL` |
| `questions` | `id (UUID)` | `(platform, platform_problem_id)` | `created_by -> profiles(id)` | Public `SELECT (is_published=true)`; Admin `ALL` |
| `question_pattern_assignments` | `id (UUID)` | `(question_id, topic_pattern_id)`, partial unique `(question_id) WHERE is_primary = TRUE` | `question_id -> questions(id)`, `topic_pattern_id -> topic_patterns(id)` | Public `SELECT`; Admin `ALL` |
| `question_companies` | `id (UUID)` | `(question_id, company_id)` | `question_id -> questions(id)`, `company_id -> companies(id)` | Public `SELECT`; Admin `ALL` |

---

## 3. Schema Adaptation Notes

The real database schema differs from generic single-table schemas in three key ways:
1. **`questions` has no `slug`, `primary_pattern_id`, `secondary_patterns`, or `asked_by_companies` columns.**
   - Pattern associations are normalized in `question_pattern_assignments` (`is_primary = TRUE` for primary pattern, `is_primary = FALSE` for secondary pattern tags).
   - Company attributions are normalized in `companies` + `question_companies` (left empty per Part 4 since no verified company evidence URLs are supplied).
2. **`topic_patterns` stores `when_to_use`, `recognition_clues[]`, `problem_keywords[]`, `visual_dry_run`, `step_by_step_algorithm[]`, `cpp_template`, `time_complexity`, `space_complexity`, and `common_mistakes[]`.**
   - "When not to use it" and "Difficulty progression" are cleanly documented in `detailed_explanation` / `common_mistakes` and `progression_order` on `question_pattern_assignments`.
3. **Counts:**
   - **Reused records:** `1` topic (`Arrays`), `2` patterns (`two-pointers`, `sliding-window`), `2` `topic_patterns` (`Arrays + two-pointers`, `Arrays + sliding-window`).
   - **New records:** `5` patterns, `5` `topic_patterns`, `105` questions (`70` LeetCode + `35` Codeforces), `105` primary `question_pattern_assignments` + secondary `question_pattern_assignments` where applicable.
   - **Untouched tables:** `user_question_progress`, `recognition_attempts`, `profiles`, `external_platform_profiles`, `external_submission_sync`, `user_custom_questions`.
