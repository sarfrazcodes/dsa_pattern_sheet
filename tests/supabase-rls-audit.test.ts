import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";

const migrationsDir = path.resolve(__dirname, "../supabase/migrations");
const readMigration = (name: string) =>
  fs.readFileSync(path.join(migrationsDir, name), "utf-8");

describe("Supabase SQL Migrations & RLS Audit", () => {
  const m001 = readMigration("001_initial_schema.sql");
  const m002 = readMigration("002_rls_policies.sql");
  const m003 = readMigration("003_views_and_functions.sql");
  const m004 = readMigration("004_auth_triggers_and_grants.sql");

  it("enables Row Level Security on all 13 logical tables", () => {
    const requiredTables = [
      "profiles",
      "topics",
      "patterns",
      "topic_patterns",
      "questions",
      "question_pattern_assignments",
      "companies",
      "question_companies",
      "user_question_progress",
      "external_platform_profiles",
      "external_submission_sync",
      "recognition_attempts",
      "user_custom_questions",
    ];

    for (const table of requiredTables) {
      expect(m002).toContain(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY;`);
    }
  });

  it("enforces uniqueness on (platform, platform_problem_id) and one primary assignment per question", () => {
    expect(m001).toContain("UNIQUE (platform, platform_problem_id)");
    expect(m001).toContain("idx_qpa_one_primary_per_question");
    expect(m001).toContain("WHERE is_primary = TRUE");
  });

  it("uses COUNT(DISTINCT q.id) in derived progress SQL functions", () => {
    expect(m003).toContain("COUNT(DISTINCT q.id) AS total_questions");
    expect(m003).toContain("COUNT(DISTINCT q.id) FILTER (WHERE uqp.status = 'solved')");
  });

  it("includes automatic profile creation trigger and role-escalation guard", () => {
    expect(m004).toContain("CREATE TRIGGER on_auth_user_created");
    expect(m004).toContain("AFTER INSERT ON auth.users");
    expect(m004).toContain("CREATE TRIGGER trg_profiles_protect_role");
    expect(m004).toContain("Only administrators may modify user roles");
  });

  it("revokes default grants and restricts private tables to authenticated users only", () => {
    expect(m004).toContain("REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;");
    // Public curriculum granted to anon, authenticated
    expect(m004).toMatch(/GRANT SELECT ON[\s\S]*public\.topics[\s\S]*TO anon, authenticated;/);
    // Private tables granted ONLY to authenticated (never anon)
    expect(m004).toMatch(/GRANT SELECT, UPDATE ON public\.profiles TO authenticated;/);
    expect(m004).toMatch(
      /GRANT SELECT, INSERT, UPDATE, DELETE ON[\s\S]*public\.user_question_progress[\s\S]*TO authenticated;/
    );
  });
});
