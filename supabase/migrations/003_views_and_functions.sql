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
