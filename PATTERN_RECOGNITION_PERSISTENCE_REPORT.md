# Pattern Recognition Persistence, Attempt History & Filters Report

## 1. Root Cause of the Refresh / Reset Bug

Inspecting [`PatternRecognitionQuiz.tsx`](src/components/patterns/PatternRecognitionQuiz.tsx), [`supabaseRepository.ts`](src/lib/repositories/supabaseRepository.ts), and live Supabase `recognition_attempts` revealed multiple interacting root causes:

1. **Quiz deck & cursor ignored saved user attempts:** `PatternRecognitionQuiz` always initialized `currentIndex` to `0` and built its `deck` purely from `topicSlug` and `difficultyFilter`, never filtering out previously attempted MCQs or restoring the user's position after hydration.
2. **`challenge_id` was dropped during both writes and reads:**
   - When submitting an MCQ, `PatternRecognitionQuiz` passed `questionId: current.questionId ?? current.id` instead of explicitly passing `challengeId: current.id`. When a challenge had a non-null linked `questions.id`, `supabaseRepository.ts` searched `patternRecognitionQuestions` by `c.id === attempt.questionId`, failed to match, and inserted `challenge_id = NULL` into `recognition_attempts`.
   - When hydrating from Supabase (`SELECT * FROM recognition_attempts`), `supabaseRepository.ts` omitted `r.challenge_id` completely when mapping into `RecognitionAttempt`.
3. **Evaluation mismatch on shared/seed TopicPatterns:** `recordRecognitionAttempt` evaluated `isCorrect` against `expectedTopicPattern.patternId`, whereas `PatternRecognitionQuiz` displayed correctness against `challenge.correctPatternId`.
4. **Fire-and-forget persistence without retry or solved/session storage:** Attempts were dispatched asynchronously without an idempotency key, awaitable retry banner, explicit Solved progress table, or session cursor table.

---

## 2. Database Changes Made (`supabase/migrations/011_recognition_persistence_and_sessions.sql`)

Additive, repeatable SQL migration:

1. **`public.recognition_attempts` (non-destructive ALTER):**
   - Added `attempt_number INTEGER NOT NULL DEFAULT 1`, `session_id UUID`, and `client_request_id TEXT`.
   - Added unique idempotency index `idx_ra_user_client_request` on `(user_id, client_request_id) WHERE client_request_id IS NOT NULL`.
   - Added query indexes `idx_ra_user_challenge_attempted` and `idx_ra_user_question_attempted`.
2. **`public.user_recognition_progress` (new table):**
   - Stores per-user summary per `challenge_id`: `attempt_count`, `correct_count`, `latest_guessed_pattern_id`, `latest_is_correct`, `last_attempted_at`, and explicit orthogonal `is_solved` / `solved_at`.
3. **`public.recognition_sessions` (new table):**
   - Stores per-user session filter preferences (`selected_topic_slug`, `selected_pattern_id`, `status_filter`, `difficulty_filter`, `shuffle_mode`, `shuffle_seed`, `include_attempted`), `question_sequence`, `current_challenge_id`, `current_position`, and `is_completed` keyed by `(user_id, scope_key)`.
4. **Safe Historical Backfill:**
   - Idempotently maps legacy `recognition_attempts` rows with `challenge_id IS NULL` via `question_id`, assigns sequential `attempt_number`, and backfills `user_recognition_progress` using `ON CONFLICT DO NOTHING`.

*Graceful pre-migration fallback:* Verified live against Supabase that `pattern_recognition_questions` currently has `472` published rows and `recognition_attempts` already has `challenge_id`. Before migration `011` is executed in Supabase SQL Editor, `SupabaseRepository` already persists all new attempts with `challenge_id` to `recognition_attempts` and falls back to user-scoped `localStorage` (`grabdsa_rec_state_<userId>`) for `Solved` toggles & session cursor until `011` is applied.

---

## 3. Existing Records Preserved

- Zero rows were deleted or overwritten in `pattern_recognition_questions` (`472` rows), `recognition_attempts`, `questions`, or `user_question_progress`.
- Migration `011` uses strictly additive DDL (`IF NOT EXISTS`, `ON CONFLICT DO NOTHING`) and preserves every historical submission.

---

## 4. Attempt Persistence Implementation

- Clicking **Check Diagnosis** locks the submit button (`isSubmitting`), generates a unique `clientRequestId` (`crypto.randomUUID()`), and calls `recordRecognitionAttemptAsync` in [`DsaContext.tsx`](src/context/DsaContext.tsx) → [`supabaseRepository.ts`](src/lib/repositories/supabaseRepository.ts).
- Inserts immediately into `recognition_attempts` (`challenge_id`, `question_id`, `attempt_number`, `session_id`, `client_request_id`, `is_correct`) and upserts `user_recognition_progress` without overwriting existing `is_solved`.
- Failed DB writes surface an inline alert banner with a **Retry Save** action reusing the same `clientRequestId` to prevent duplicates.

---

## 5. Resume Behaviour

- [`PatternRecognitionQuiz.tsx`](src/components/patterns/PatternRecognitionQuiz.tsx) waits cleanly for `loadState === "success"` before restoring session state (`scopeKey`: `"main"` or `"topic:<slug>"`).
- Authenticated users default to **`Unattempted`** and resume via `pickResumeDeckIndex` at their saved `currentChallengeId` (or the next eligible unattempted MCQ if the previous one was already submitted right before refreshing).
- Newly answered questions remain pinned in view (`pinnedChallengeId`) so learners can read explanations, view multi-attempt history, and click **Mark as Solved** immediately without UI flicker; clicking **Next** or refreshing advances automatically to the next unattempted MCQ.
- Added an explicit **Continue Practising** button and completion summary (*"You have attempted all available recognition questions!"*) with quick actions for **Practise Incorrect Questions**, **Reattempt All**, **Review Solved Questions**, and **Explore Another Topic**.

---

## 6. Question Status Definitions

Implemented cleanly in [`src/domain/recognitionQuiz.ts`](src/domain/recognitionQuiz.ts) via `buildChallengeStatusMap` (`RecognitionStatusFilter`):

1. **All:** All published challenges under active Topic/Pattern/Difficulty filters (`all === unattempted + attempted`).
2. **Unattempted:** `attemptCount === 0`.
3. **Attempted:** `attemptCount > 0` (`attempted === correct + incorrect`).
4. **Correct:** Most recent attempt has `isCorrect === true`.
5. **Incorrect:** Most recent attempt has `isCorrect === false`.
6. **Solved:** Explicitly marked `isSolved === true` by the user (orthogonal to correctness—if reattempted incorrectly later, `isSolved` remains `true` while latest status becomes `Incorrect`).

---

## 7. Filter Implementation

- Compact horizontal scrollable status pill bar: `All (N)`, `Unattempted (N)`, `Attempted (N)`, `Correct (N)`, `Incorrect (N)`, `Solved (N)` with live user-derived counts.
- Added **Include Previously Attempted Questions** toggle, **Practise Incorrect (N)** shortcut, **Practise Attempted (N)** shortcut, **Shuffle**, and **Clear**.

---

## 8. Reattempt Functionality

- **Reattempt Question** button on `wrong_choice` and `revealed` panels and per-row **Attempt / Reattempt** buttons in [`RecognitionHistoryList.tsx`](src/components/patterns/RecognitionHistoryList.tsx).
- Reattempts always append a new `recognition_attempts` record (`attemptNumber` incremented cleanly) and preserve the full per-question Attempt History timeline (visible inline on cards and in expanded history rows).

---

## 9. Solved-State Implementation

- **Mark as Solved** / **Solved ✓ (Undo)** toggle shown after answering correctly or on previously Solved/Correct items in the Recognition Question Bank.
- Calls `toggleRecognitionSolved` (`user_recognition_progress.is_solved`, `solved_at`) without auto-marking everything solved.

---

## 10. Topic & Pattern Filters

- Supports all **Nine Main DSA Areas** (including `Algorithms & Advanced Data Structures` via `getMainGroupSlugForTopicSlug`) as well as individual subtopics (`Binary Search`, `Heaps`, `Tries`, `DSU`, etc.).
- Dynamic **Pattern** selector automatically scopes strictly to patterns belonging to the active Topic/Area and combines seamlessly with Difficulty and all 6 Status filters.

---

## 11. Dashboard Integration

- Updated [`src/app/dashboard/page.tsx`](src/app/dashboard/page.tsx) and [`src/domain/progress.ts`](src/domain/progress.ts) to compute persisted recognition stats via `calculateDetailedRecognitionBreakdown` and `calculateRecognitionStats`.
- Shows Recognition Attempt Accuracy (`correctAttempts / totalAttempts * 100`), unique attempted vs total (`uniqueAttempted / totalQuestions`), `solved` count, `retry` (`latestIncorrectCount`), and **Continue Recognition** CTA when user has recorded attempts.

---

## 12. RLS Verification

- Verified migration `011` enables `ROW LEVEL SECURITY` with `auth.uid() = user_id` policies and `REVOKE ALL ... FROM anon` on both `user_recognition_progress` and `recognition_sessions`.
- Verified live `recognition_attempts` RLS policy against active Supabase instance.

---

## 13. Multi-User Security & Persistence Checks

Executed directly against live Supabase (with temporary throwaway auth users deleted immediately in `finally`):

- User A inserted an attempt referencing a real `pattern_recognition_questions.id` (`challenge_id`), logged out, logged back in with a fresh client session, and read `1` persisted attempt (`CHALLENGE_ID_MATCH: true`).
- User B queried `recognition_attempts` filtering by `user_id = User A`: returned `0` rows (`USER_B_CAN_READ_USER_A: 0`).
- Anonymous unauthenticated client queried `recognition_attempts`: returned `0` rows (`ANON_CAN_READ_USER_A: 0`).
- Note from live DB check: `user_recognition_progress` and `recognition_sessions` reported `false` (not yet executed in live Supabase SQL Editor — see Action Required below).

---

## 14. Test & Responsive Verification Results

- `npm run typecheck` (`tsc --noEmit`): passed (`0` errors).
- `npm run lint` (`next lint`): passed (`0` errors; 2 pre-existing warnings in untouched `src/components/patterns/DpVisualizer.tsx`).
- `npm test` (`vitest run`): **`21` test files passed, `88 passed (88)`**, including [`tests/recognition-persistence.test.ts`](tests/recognition-persistence.test.ts).
- Chrome DevTools responsive verification (`320px`, `375px`, `768px`, `1440px`) across `/pattern-recognition`, `/recognition`, `/dashboard`, and `/topics/arrays`: **16/16 checks passed with `overflow=false`**.

---

## 15. Build Results

- `npm run build` (`next build`): succeeded (`105/105` static pages generated cleanly).

---

## 16. Outstanding Items

1. **Run Migration `011` in Supabase SQL Editor:** Execute [`supabase/migrations/011_recognition_persistence_and_sessions.sql`](supabase/migrations/011_recognition_persistence_and_sessions.sql) once in **Supabase Dashboard → SQL Editor** so `user_recognition_progress`, `recognition_sessions`, `client_request_id` uniqueness, and historical attempt backfills become active in PostgreSQL across all devices.
2. **Push `main` to GitHub (`git push origin main`)** to deploy the updated frontend and repository code to Vercel.
