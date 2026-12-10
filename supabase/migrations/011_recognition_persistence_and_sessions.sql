-- ============================================================================
-- Migration 011: Persistent Pattern Recognition Progress, Attempt History & Sessions
-- Purely additive, safe, repeatable migration:
-- 1. Adds attempt_number, session_id, client_request_id to public.recognition_attempts
--    plus a unique idempotency index per (user_id, client_request_id).
-- 2. Adds public.user_recognition_progress for per-user latest result, counts,
--    and explicit Solved designation (orthogonal to attempt correctness).
-- 3. Adds public.recognition_sessions so filtered decks, seed/sequence, and
--    resume cursor survive browser refresh and sign-out/sign-in.
-- 4. Safely backfills challenge_id and user_recognition_progress from historical rows.
-- ============================================================================

-- 1. Enhance public.recognition_attempts non-destructively
ALTER TABLE public.recognition_attempts
  ADD COLUMN IF NOT EXISTS attempt_number INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS session_id UUID,
  ADD COLUMN IF NOT EXISTS client_request_id TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_ra_user_client_request
  ON public.recognition_attempts(user_id, client_request_id)
  WHERE client_request_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_ra_user_challenge_attempted
  ON public.recognition_attempts(user_id, challenge_id, attempted_at DESC);

CREATE INDEX IF NOT EXISTS idx_ra_user_question_attempted
  ON public.recognition_attempts(user_id, question_id, attempted_at DESC);

-- 2. Per-user recognition challenge summary & explicit Solved state
CREATE TABLE IF NOT EXISTS public.user_recognition_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  challenge_id UUID NOT NULL REFERENCES public.pattern_recognition_questions(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.questions(id) ON DELETE SET NULL,
  topic_id UUID NOT NULL REFERENCES public.topics(id) ON DELETE CASCADE,
  topic_pattern_id UUID NOT NULL REFERENCES public.topic_patterns(id) ON DELETE CASCADE,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  correct_count INTEGER NOT NULL DEFAULT 0,
  latest_guessed_pattern_id UUID REFERENCES public.patterns(id) ON DELETE SET NULL,
  latest_is_correct BOOLEAN,
  last_attempted_at TIMESTAMPTZ,
  is_solved BOOLEAN NOT NULL DEFAULT FALSE,
  solved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, challenge_id)
);

CREATE INDEX IF NOT EXISTS idx_urp_user_status
  ON public.user_recognition_progress(user_id, latest_is_correct, is_solved);

CREATE INDEX IF NOT EXISTS idx_urp_user_topic
  ON public.user_recognition_progress(user_id, topic_id, topic_pattern_id);

DROP TRIGGER IF EXISTS trg_urp_updated_at ON public.user_recognition_progress;
CREATE TRIGGER trg_urp_updated_at
  BEFORE UPDATE ON public.user_recognition_progress
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

ALTER TABLE public.user_recognition_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own recognition progress" ON public.user_recognition_progress;
CREATE POLICY "Users manage own recognition progress"
  ON public.user_recognition_progress FOR ALL
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

REVOKE ALL ON public.user_recognition_progress FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_recognition_progress TO authenticated;

-- 3. Persistent user recognition quiz session state (survives refresh & login)
CREATE TABLE IF NOT EXISTS public.recognition_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  scope_key TEXT NOT NULL DEFAULT 'main',
  selected_topic_slug TEXT NOT NULL DEFAULT 'all',
  selected_pattern_id TEXT NOT NULL DEFAULT 'all',
  status_filter TEXT NOT NULL DEFAULT 'unattempted',
  difficulty_filter TEXT NOT NULL DEFAULT 'all',
  shuffle_mode BOOLEAN NOT NULL DEFAULT TRUE,
  shuffle_seed INTEGER NOT NULL DEFAULT 2026,
  include_attempted BOOLEAN NOT NULL DEFAULT FALSE,
  question_sequence UUID[] NOT NULL DEFAULT '{}',
  current_challenge_id UUID REFERENCES public.pattern_recognition_questions(id) ON DELETE SET NULL,
  current_position INTEGER NOT NULL DEFAULT 0,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, scope_key)
);

CREATE INDEX IF NOT EXISTS idx_rs_user_updated
  ON public.recognition_sessions(user_id, updated_at DESC);

DROP TRIGGER IF EXISTS trg_rs_updated_at ON public.recognition_sessions;
CREATE TRIGGER trg_rs_updated_at
  BEFORE UPDATE ON public.recognition_sessions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

ALTER TABLE public.recognition_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own recognition sessions" ON public.recognition_sessions;
CREATE POLICY "Users manage own recognition sessions"
  ON public.recognition_sessions FOR ALL
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

REVOKE ALL ON public.recognition_sessions FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.recognition_sessions TO authenticated;

-- 4. Safe idempotent backfill of legacy recognition_attempts -> challenge_id & summary table
UPDATE public.recognition_attempts ra
SET challenge_id = prq.id
FROM public.pattern_recognition_questions prq
WHERE ra.challenge_id IS NULL
  AND ra.question_id IS NOT NULL
  AND prq.question_id = ra.question_id;

WITH numbered AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY user_id, COALESCE(challenge_id, question_id)
      ORDER BY attempted_at ASC, id ASC
    ) AS rn
  FROM public.recognition_attempts
)
UPDATE public.recognition_attempts ra
SET attempt_number = numbered.rn
FROM numbered
WHERE ra.id = numbered.id
  AND ra.attempt_number <> numbered.rn;

WITH per_challenge AS (
  SELECT
    ra.user_id,
    ra.challenge_id,
    MAX(ra.question_id::text)::uuid AS question_id,
    prq.topic_id,
    prq.topic_pattern_id,
    COUNT(*)::int AS attempt_count,
    SUM(CASE WHEN ra.is_correct THEN 1 ELSE 0 END)::int AS correct_count,
    MAX(ra.attempted_at) AS last_attempted_at
  FROM public.recognition_attempts ra
  JOIN public.pattern_recognition_questions prq ON prq.id = ra.challenge_id
  WHERE ra.challenge_id IS NOT NULL
  GROUP BY ra.user_id, ra.challenge_id, prq.topic_id, prq.topic_pattern_id
),
latest AS (
  SELECT DISTINCT ON (ra.user_id, ra.challenge_id)
    ra.user_id,
    ra.challenge_id,
    ra.guessed_pattern_id,
    ra.is_correct
  FROM public.recognition_attempts ra
  WHERE ra.challenge_id IS NOT NULL
  ORDER BY ra.user_id, ra.challenge_id, ra.attempted_at DESC, ra.id DESC
)
INSERT INTO public.user_recognition_progress (
  user_id,
  challenge_id,
  question_id,
  topic_id,
  topic_pattern_id,
  attempt_count,
  correct_count,
  latest_guessed_pattern_id,
  latest_is_correct,
  last_attempted_at,
  is_solved,
  solved_at
)
SELECT
  pc.user_id,
  pc.challenge_id,
  pc.question_id,
  pc.topic_id,
  pc.topic_pattern_id,
  pc.attempt_count,
  pc.correct_count,
  lt.guessed_pattern_id,
  lt.is_correct,
  pc.last_attempted_at,
  FALSE,
  NULL
FROM per_challenge pc
JOIN latest lt
  ON lt.user_id = pc.user_id
 AND lt.challenge_id = pc.challenge_id
ON CONFLICT (user_id, challenge_id) DO NOTHING;
