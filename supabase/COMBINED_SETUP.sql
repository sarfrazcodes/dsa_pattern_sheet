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

-- === 002_rls_policies.sql ===

-- DSA Nexus: 002_rls_policies.sql
-- Row Level Security ensuring public read for shared curriculum and strict per-user isolation for private data.

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE patterns ENABLE ROW LEVEL SECURITY;
ALTER TABLE topic_patterns ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_pattern_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_question_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE external_platform_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE external_submission_sync ENABLE ROW LEVEL SECURITY;
ALTER TABLE recognition_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_custom_questions ENABLE ROW LEVEL SECURITY;

-- Helper function to check admin role
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Profiles: users read/update own profile; admins can read all
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id OR is_admin());

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Shared Educational Content: Publicly readable, Admin-only writable
CREATE POLICY "Public read topics" ON topics FOR SELECT USING (true);
CREATE POLICY "Admin write topics" ON topics FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Public read patterns" ON patterns FOR SELECT USING (true);
CREATE POLICY "Admin write patterns" ON patterns FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Public read topic_patterns" ON topic_patterns FOR SELECT USING (true);
CREATE POLICY "Admin write topic_patterns" ON topic_patterns FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Public read published questions" ON questions FOR SELECT USING (is_published = true OR is_admin());
CREATE POLICY "Admin write questions" ON questions FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Public read question_pattern_assignments" ON question_pattern_assignments FOR SELECT USING (true);
CREATE POLICY "Admin write question_pattern_assignments" ON question_pattern_assignments FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Public read companies" ON companies FOR SELECT USING (true);
CREATE POLICY "Admin write companies" ON companies FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Public read question_companies" ON question_companies FOR SELECT USING (true);
CREATE POLICY "Admin write question_companies" ON question_companies FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- User-specific tables: Strict owner isolation
CREATE POLICY "Users manage own question progress"
  ON user_question_progress FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own external profiles"
  ON external_platform_profiles FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users read own sync logs"
  ON external_submission_sync FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own sync logs"
  ON external_submission_sync FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own recognition attempts"
  ON recognition_attempts FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own custom questions"
  ON user_custom_questions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- === 003_views_and_functions.sql ===

-- DSA Nexus: 003_views_and_functions.sql
-- Derived progress calculation functions using DISTINCT question records so secondary tags never inflate topic counts.

CREATE OR REPLACE FUNCTION get_user_topic_progress(p_user_id UUID)
RETURNS TABLE (
  topic_id UUID,
  total_questions BIGINT,
  solved_questions BIGINT,
  attempted_questions BIGINT,
  needs_revision_questions BIGINT
) AS $$
  SELECT
    tp.topic_id,
    COUNT(DISTINCT q.id) AS total_questions,
    COUNT(DISTINCT q.id) FILTER (WHERE uqp.status = 'solved') AS solved_questions,
    COUNT(DISTINCT q.id) FILTER (WHERE uqp.status = 'attempted') AS attempted_questions,
    COUNT(DISTINCT q.id) FILTER (WHERE uqp.status = 'needs_revision') AS needs_revision_questions
  FROM topic_patterns tp
  LEFT JOIN question_pattern_assignments qpa ON qpa.topic_pattern_id = tp.id
  LEFT JOIN questions q ON q.id = qpa.question_id AND q.is_published = TRUE
  LEFT JOIN user_question_progress uqp ON uqp.question_id = q.id AND uqp.user_id = p_user_id
  GROUP BY tp.topic_id;
$$ LANGUAGE sql STABLE SECURITY INVOKER;

CREATE OR REPLACE FUNCTION get_user_topic_pattern_progress(p_user_id UUID)
RETURNS TABLE (
  topic_pattern_id UUID,
  total_questions BIGINT,
  solved_questions BIGINT,
  attempted_questions BIGINT,
  needs_revision_questions BIGINT
) AS $$
  SELECT
    tp.id AS topic_pattern_id,
    COUNT(DISTINCT q.id) AS total_questions,
    COUNT(DISTINCT q.id) FILTER (WHERE uqp.status = 'solved') AS solved_questions,
    COUNT(DISTINCT q.id) FILTER (WHERE uqp.status = 'attempted') AS attempted_questions,
    COUNT(DISTINCT q.id) FILTER (WHERE uqp.status = 'needs_revision') AS needs_revision_questions
  FROM topic_patterns tp
  LEFT JOIN question_pattern_assignments qpa ON qpa.topic_pattern_id = tp.id
  LEFT JOIN questions q ON q.id = qpa.question_id AND q.is_published = TRUE
  LEFT JOIN user_question_progress uqp ON uqp.question_id = q.id AND uqp.user_id = p_user_id
  GROUP BY tp.id;
$$ LANGUAGE sql STABLE SECURITY INVOKER;

-- === 004_auth_triggers_and_grants.sql ===

-- DSA Nexus: 004_auth_triggers_and_grants.sql
-- Incremental migration:
-- 1. Automatic profile creation upon auth.users signup
-- 2. Role escalation protection on profiles UPDATE
-- 3. Explicit least-privilege database GRANTs for anon & authenticated roles
-- 4. Minor column addition for external_platform_profiles.last_sync_message

-- 1. Auto-create profile row on user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_display_name TEXT;
BEGIN
  v_display_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'display_name'), ''),
    NULLIF(SPLIT_PART(COALESCE(NEW.email, ''), '@', 1), ''),
    'Learner'
  );

  INSERT INTO public.profiles (id, email, display_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    v_display_name,
    'user'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 2. Prevent non-admins from escalating their own role via UPDATE profiles
CREATE OR REPLACE FUNCTION public.prevent_non_admin_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only administrators may modify user roles.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_protect_role ON public.profiles;
CREATE TRIGGER trg_profiles_protect_role
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_non_admin_role_change();

-- 3. Optional sync status message column
ALTER TABLE public.external_platform_profiles
  ADD COLUMN IF NOT EXISTS last_sync_message TEXT;

-- 4. Explicit least-privilege GRANTs (RLS alone does not revoke default schema grants)
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM anon, authenticated;

-- Publicly readable curriculum tables
GRANT SELECT ON
  public.topics,
  public.patterns,
  public.topic_patterns,
  public.questions,
  public.question_pattern_assignments,
  public.companies,
  public.question_companies
TO anon, authenticated;

-- Admin-only mutations on shared curriculum (enforced by RLS is_admin() policies)
GRANT INSERT, UPDATE, DELETE ON
  public.topics,
  public.patterns,
  public.topic_patterns,
  public.questions,
  public.question_pattern_assignments,
  public.companies,
  public.question_companies
TO authenticated;

-- Private user-owned tables: authenticated only, strictly isolated by RLS auth.uid() = user_id
GRANT SELECT, UPDATE ON public.profiles TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.user_question_progress,
  public.external_platform_profiles,
  public.recognition_attempts,
  public.user_custom_questions
TO authenticated;

GRANT SELECT, INSERT ON public.external_submission_sync TO authenticated;

-- Derived progress functions: authenticated only (invoker respects RLS)
GRANT EXECUTE ON FUNCTION public.get_user_topic_progress(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_topic_pattern_progress(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- === 005_seed_curriculum.sql ===

-- DSA Nexus: 005_seed_curriculum.sql
-- Idempotent curriculum seed matching src/lib/seed/curriculum.ts and src/lib/seed/questions.ts.
-- Safe to re-run; uses ON CONFLICT DO NOTHING on unique slugs and (platform, platform_problem_id).

INSERT INTO public.topics (slug, name, category, summary, display_order) VALUES
  ('arrays', 'Arrays', 'data_structure', 'Contiguous linear sequences, index arithmetic, in-place partitioning, and range invariants.', 1),
  ('strings', 'Strings', 'data_structure', 'Character sequences, frequency maps, palindromic structure, and substring invariants.', 2),
  ('linked-lists', 'Linked Lists', 'data_structure', 'Pointer-linked nodes, in-place rewiring, cycle invariants, and dummy-head techniques.', 3),
  ('stacks', 'Stacks', 'data_structure', 'LIFO state management, expression evaluation, and monotonic boundary tracking.', 4),
  ('queues', 'Queues', 'data_structure', 'FIFO scheduling, level-order buffering, and sliding-window monotonic deques.', 5),
  ('hash-tables-and-hashing', 'Hash Tables and Hashing', 'data_structure', 'Constant-time lookup, complement indexing, frequency counting, and rolling hashes.', 6),
  ('trees', 'Trees', 'data_structure', 'Hierarchical acyclic graphs, subtree aggregation, LCA, and recursive state passing.', 7),
  ('binary-search-trees', 'Binary Search Trees', 'data_structure', 'Ordered tree invariants, inorder successor/predecessor, and range pruning.', 8),
  ('heaps-and-priority-queues', 'Heaps and Priority Queues', 'data_structure', 'Dynamic extremum queries, top-K selection, and K-way merging.', 9),
  ('tries', 'Tries', 'data_structure', 'Prefix trees for dictionary matching, autocomplete, and bitwise XOR maximization.', 10),
  ('graphs', 'Graphs', 'data_structure', 'Vertices and edges, connectivity, shortest paths, topological order, and cycles.', 11),
  ('disjoint-set-union', 'Disjoint Set Union', 'data_structure', 'Near-constant dynamic connectivity with path compression and union by rank.', 12),
  ('segment-trees-and-fenwick-trees', 'Segment Trees and Fenwick Trees', 'data_structure', 'Logarithmic point updates and range aggregate queries over mutable arrays.', 13),
  ('searching-and-binary-search', 'Searching and Binary Search', 'algorithm', 'Monotonic predicate bisection over indices, rotated spaces, and answer domains.', 14),
  ('sorting-algorithms', 'Sorting Algorithms', 'algorithm', 'Comparison and linear-time ordering, custom comparators, and inversion counting.', 15),
  ('recursion', 'Recursion', 'algorithm', 'Self-similar problem decomposition, base cases, and call-stack state.', 16),
  ('backtracking', 'Backtracking', 'algorithm', 'Constraint-pruned search over permutations, combinations, and decision trees.', 17),
  ('greedy-algorithms', 'Greedy Algorithms', 'algorithm', 'Exchange-argument optimal local choices, interval scheduling, and matroid structure.', 18),
  ('dynamic-programming', 'Dynamic Programming', 'algorithm', 'Overlapping subproblems, state transitions, memoization, and space-optimized tabulation.', 19),
  ('bit-manipulation', 'Bit Manipulation', 'algorithm', 'Bitwise masks, parity invariants, subset enumeration, and XOR algebra.', 20),
  ('mathematical-algorithms', 'Mathematical Algorithms', 'algorithm', 'Combinatorics, modular arithmetic, pigeonhole reasoning, and invariants.', 21),
  ('number-theory', 'Number Theory', 'algorithm', 'GCD/Euclidean algorithm, prime sieves, factorization, and modular inverses.', 22),
  ('string-matching-algorithms', 'String Matching Algorithms', 'algorithm', 'Linear-time pattern search using KMP prefix functions and Z-arrays.', 23),
  ('computational-geometry', 'Computational Geometry', 'algorithm', 'Cross products, orientation tests, convex hulls, and sweep-line intersections.', 24),
  ('advanced-range-query-algorithms', 'Advanced Range Query Algorithms', 'algorithm', 'Sparse tables, Mo''s algorithm, lazy propagation, and offline query batching.', 25)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.patterns (slug, name, short_description) VALUES
  ('two-pointers', 'Two Pointers', 'Coordinated dual-index or dual-reference traversal eliminating redundant nested scans.'),
  ('sliding-window', 'Sliding Window', 'Dynamic contiguous range maintaining an invariant as right expands and left contracts.'),
  ('fast-and-slow-pointers', 'Fast and Slow Pointers', 'Two-speed traversal for cycle detection, midpoint discovery, and loop entry.'),
  ('monotonic-stack', 'Monotonic Stack', 'Stack maintaining strictly increasing or decreasing order to resolve next/previous greater or smaller elements in O(N).'),
  ('binary-search-on-answer', 'Binary Search on Answer', 'Bisecting a monotonic feasibility predicate over the answer space rather than an array.'),
  ('depth-first-search', 'Depth-First Search (DFS)', 'Recursive or stack-driven deep exploration for components, paths, cycles, and subtree DP.'),
  ('breadth-first-search', 'Breadth-First Search (BFS)', 'Level-by-level queue traversal for unweighted shortest paths and multi-source propagation.'),
  ('1d-dynamic-programming', '1D Dynamic Programming', 'Linear state recurrence where dp[i] depends on a bounded set of prior states.')
ON CONFLICT (slug) DO NOTHING;

-- Seed core TopicPatterns via slug lookups
INSERT INTO public.topic_patterns (
  topic_id, pattern_id, slug, introduction, detailed_explanation, how_it_works, when_to_use,
  visual_dry_run, cpp_template, time_complexity, space_complexity, display_order
)
SELECT t.id, p.id, 'two-pointers',
  'In arrays, Two Pointers replaces an O(N^2) nested loop with two coordinated indices.',
  'Sorted or monotonic array invariants allow discarding pairs in O(1) per pointer step.',
  'Initialize left = 0 and right = n - 1, then advance inward based on the current sum or metric.',
  'Use when the array is sorted or in-place O(1) space partitioning is required.',
  'L=0, R=3 -> 2+15=17 > 9 -> R--; L=0, R=1 -> 2+7=9',
  'while (left < right) { /* advance left or right */ }',
  'O(N)', 'O(1)', 1
FROM public.topics t, public.patterns p
WHERE t.slug = 'arrays' AND p.slug = 'two-pointers'
ON CONFLICT (topic_id, pattern_id) DO NOTHING;

INSERT INTO public.topic_patterns (
  topic_id, pattern_id, slug, introduction, detailed_explanation, how_it_works, when_to_use,
  visual_dry_run, cpp_template, time_complexity, space_complexity, display_order
)
SELECT t.id, p.id, 'sliding-window',
  'Sliding Window maintains a dynamic contiguous subarray [left, right] in O(N) time.',
  'Each element enters on the right and leaves on the left at most once.',
  'Expand right and contract left while the window invariant is violated or satisfied.',
  'Use for contiguous subarray problems with monotonic constraints.',
  '[2,3,1,2] sum=8 >= 7 -> shrink -> [4,3] len=2',
  'for (int r = 0; r < n; ++r) { while (valid) { ++l; } }',
  'O(N)', 'O(1)', 2
FROM public.topics t, public.patterns p
WHERE t.slug = 'arrays' AND p.slug = 'sliding-window'
ON CONFLICT (topic_id, pattern_id) DO NOTHING;

INSERT INTO public.topic_patterns (
  topic_id, pattern_id, slug, introduction, detailed_explanation, how_it_works, when_to_use,
  visual_dry_run, cpp_template, time_complexity, space_complexity, display_order
)
SELECT t.id, p.id, 'fast-and-slow-pointers',
  'Fast and Slow Pointers detects cycles and midpoints in O(1) space.',
  'A 2x pointer gains 1 node per step on a 1x pointer inside any cycle.',
  'Advance slow by 1 and fast by 2 while fast && fast->next.',
  'Use for cycle detection, cycle entry, and linked list midpoints.',
  'S=1,F=1 -> S=2,F=3 -> S=3,F=5 -> S=4,F=4',
  'while (fast && fast->next) { slow = slow->next; fast = fast->next->next; }',
  'O(N)', 'O(1)', 2
FROM public.topics t, public.patterns p
WHERE t.slug = 'linked-lists' AND p.slug = 'fast-and-slow-pointers'
ON CONFLICT (topic_id, pattern_id) DO NOTHING;
