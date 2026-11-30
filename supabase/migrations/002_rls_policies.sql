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
