-- DSA Nexus: 001_initial_schema.sql
-- Normalized PostgreSQL schema for Supabase with UUID PKs, foreign keys, and uniqueness constraints.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enums
CREATE TYPE topic_category AS ENUM ('data_structure', 'algorithm');
CREATE TYPE platform_type AS ENUM ('leetcode', 'codeforces', 'codechef', 'geeksforgeeks');
CREATE TYPE question_difficulty AS ENUM ('beginner', 'easy', 'medium', 'hard');
CREATE TYPE submission_format AS ENUM ('function_based', 'full_program_io');
CREATE TYPE progress_status AS ENUM ('not_started', 'attempted', 'solved', 'needs_revision');
CREATE TYPE verification_status AS ENUM ('verified', 'community_reported', 'unverified');
CREATE TYPE user_role AS ENUM ('user', 'admin');
CREATE TYPE sync_status AS ENUM ('success', 'failed', 'rate_limited');

-- Updated-at trigger helper
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Profiles (linked to auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'user',
  target_leetcode_per_pattern INTEGER NOT NULL DEFAULT 12 CHECK (target_leetcode_per_pattern BETWEEN 1 AND 50),
  target_codeforces_per_pattern INTEGER NOT NULL DEFAULT 7 CHECK (target_codeforces_per_pattern BETWEEN 1 AND 50),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 2. Topics (Data Structures & Algorithms)
CREATE TABLE topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  category topic_category NOT NULL,
  summary TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_topics_category_order ON topics(category, display_order);

CREATE TRIGGER trg_topics_updated_at
  BEFORE UPDATE ON topics
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 3. Central Reusable Pattern Library
CREATE TABLE patterns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  short_description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_patterns_updated_at
  BEFORE UPDATE ON patterns
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 4. TopicPatterns (Many-to-Many junction with topic-specific learning content)
CREATE TABLE topic_patterns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  pattern_id UUID NOT NULL REFERENCES patterns(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  introduction TEXT NOT NULL,
  detailed_explanation TEXT NOT NULL,
  how_it_works TEXT NOT NULL,
  when_to_use TEXT NOT NULL,
  recognition_clues TEXT[] NOT NULL DEFAULT '{}',
  problem_keywords TEXT[] NOT NULL DEFAULT '{}',
  visual_dry_run TEXT NOT NULL,
  step_by_step_algorithm TEXT[] NOT NULL DEFAULT '{}',
  cpp_template TEXT NOT NULL,
  time_complexity TEXT NOT NULL,
  space_complexity TEXT NOT NULL,
  common_mistakes TEXT[] NOT NULL DEFAULT '{}',
  related_pattern_ids UUID[] NOT NULL DEFAULT '{}',
  target_leetcode_count INTEGER NOT NULL DEFAULT 12,
  target_codeforces_count INTEGER NOT NULL DEFAULT 7,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (topic_id, pattern_id),
  UNIQUE (topic_id, slug)
);

CREATE INDEX idx_topic_patterns_topic ON topic_patterns(topic_id, display_order);
CREATE INDEX idx_topic_patterns_pattern ON topic_patterns(pattern_id);

CREATE TRIGGER trg_topic_patterns_updated_at
  BEFORE UPDATE ON topic_patterns
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 5. Questions (Shared Question Bank)
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  platform platform_type NOT NULL,
  platform_problem_id TEXT NOT NULL,
  canonical_url TEXT NOT NULL,
  difficulty question_difficulty NOT NULL,
  codeforces_rating INTEGER CHECK (codeforces_rating IS NULL OR (codeforces_rating >= 800 AND codeforces_rating <= 3500)),
  learning_objective TEXT NOT NULL,
  estimated_minutes INTEGER CHECK (estimated_minutes IS NULL OR estimated_minutes > 0),
  submission_format submission_format NOT NULL DEFAULT 'function_based',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (platform, platform_problem_id)
);

CREATE INDEX idx_questions_platform ON questions(platform, difficulty);

CREATE TRIGGER trg_questions_updated_at
  BEFORE UPDATE ON questions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 6. Question-to-TopicPattern Assignments (Primary + Secondary tags)
CREATE TABLE question_pattern_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  topic_pattern_id UUID NOT NULL REFERENCES topic_patterns(id) ON DELETE CASCADE,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  progression_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (question_id, topic_pattern_id)
);

-- Ensure at most one primary assignment per question
CREATE UNIQUE INDEX idx_qpa_one_primary_per_question
  ON question_pattern_assignments(question_id)
  WHERE is_primary = TRUE;

CREATE INDEX idx_qpa_topic_pattern ON question_pattern_assignments(topic_pattern_id, progression_order);

-- 7. User Question Progress (Strictly isolated per user)
CREATE TABLE user_question_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  status progress_status NOT NULL DEFAULT 'not_started',
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  personal_notes TEXT NOT NULL DEFAULT '',
  mistakes TEXT NOT NULL DEFAULT '',
  solved_at TIMESTAMPTZ,
  revision_due_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, question_id)
);

CREATE INDEX idx_uqp_user_status ON user_question_progress(user_id, status);
CREATE INDEX idx_uqp_revision ON user_question_progress(user_id, revision_due_at) WHERE revision_due_at IS NOT NULL;

CREATE TRIGGER trg_uqp_updated_at
  BEFORE UPDATE ON user_question_progress
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 8. External Platform Profiles
CREATE TABLE external_platform_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  platform platform_type NOT NULL,
  handle TEXT NOT NULL,
  profile_url TEXT NOT NULL,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, platform)
);

CREATE TRIGGER trg_epp_updated_at
  BEFORE UPDATE ON external_platform_profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 9. External Submission Sync Logs
CREATE TABLE external_submission_sync (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  platform platform_type NOT NULL,
  status sync_status NOT NULL,
  matched_count INTEGER NOT NULL DEFAULT 0,
  error_message TEXT,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ess_user_platform ON external_submission_sync(user_id, platform, synced_at DESC);

-- 10. Companies
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Question-Company Attribution with Verification Metadata
CREATE TABLE question_companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  evidence_source_url TEXT NOT NULL,
  evidence_type TEXT NOT NULL,
  verification_status verification_status NOT NULL DEFAULT 'unverified',
  date_checked DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (question_id, company_id)
);

-- 12. Recognition Practice Attempts (Separate from coding completion)
CREATE TABLE recognition_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  expected_topic_pattern_id UUID NOT NULL REFERENCES topic_patterns(id) ON DELETE CASCADE,
  guessed_topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  guessed_pattern_id UUID NOT NULL REFERENCES patterns(id) ON DELETE CASCADE,
  is_correct BOOLEAN NOT NULL,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ra_user_attempted ON recognition_attempts(user_id, attempted_at DESC);
CREATE INDEX idx_ra_expected_tp ON recognition_attempts(user_id, expected_topic_pattern_id, is_correct);

-- 13. User Custom Questions (Private to owner, never overwrites shared bank)
CREATE TABLE user_custom_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  topic_pattern_id UUID NOT NULL REFERENCES topic_patterns(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  platform platform_type NOT NULL,
  platform_problem_id TEXT NOT NULL,
  canonical_url TEXT NOT NULL,
  difficulty question_difficulty NOT NULL,
  codeforces_rating INTEGER,
  learning_objective TEXT NOT NULL DEFAULT '',
  status progress_status NOT NULL DEFAULT 'not_started',
  personal_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, platform, platform_problem_id)
);

CREATE TRIGGER trg_ucq_updated_at
  BEFORE UPDATE ON user_custom_questions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
