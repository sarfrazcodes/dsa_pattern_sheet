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
