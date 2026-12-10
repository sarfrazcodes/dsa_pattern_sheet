import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createInitialSeedSnapshot } from "@/lib/repositories/localDemoRepository";
import { filterAndRankQuestions } from "@/lib/curriculum/enrichQuestions";
import {
  buildCompanyDirectoryFromQuestions,
  buildPracticeSessionQueue,
  computePracticeSummaryStats,
} from "@/domain/practiceSession";
import { FOUNDER_PROFILE } from "@/config/founder";

describe("Company-Wise Practice & Founder Profile", () => {
  it("shows all published questions by default and filters single & OR multi-company collections cleanly", () => {
    const snap = createInitialSeedSnapshot();
    const published = snap.questions.filter((q) => q.isPublished);
    const dir = buildCompanyDirectoryFromQuestions(snap.companies ?? [], published);

    expect(dir.length).toBeGreaterThan(0);

    // No company selected -> returns all available published questions
    const allRes = filterAndRankQuestions({
      questions: published,
      topics: snap.topics,
      patterns: snap.patterns,
      topicPatterns: snap.topicPatterns,
      assignments: snap.assignments,
      companies: snap.companies,
      filters: { page: 1, pageSize: 500 },
    });
    expect(allRes.totalCount).toBe(published.length);

    // Pick first two companies with questions
    const c1 = dir[0];
    const c2 = dir[1] ?? dir[0];

    const c1Res = filterAndRankQuestions({
      questions: published,
      topics: snap.topics,
      patterns: snap.patterns,
      topicPatterns: snap.topicPatterns,
      assignments: snap.assignments,
      companies: snap.companies,
      filters: { companyIds: [c1.company.id], page: 1, pageSize: 500 },
    });
    expect(c1Res.totalCount).toBe(c1.questionCount);
    expect(c1Res.items.every((q) => q.companies.some((c) => c.companyId === c1.company.id))).toBe(true);

    // Multiple companies use OR logic with distinct deduplication
    const orRes = filterAndRankQuestions({
      questions: published,
      topics: snap.topics,
      patterns: snap.patterns,
      topicPatterns: snap.topicPatterns,
      assignments: snap.assignments,
      companies: snap.companies,
      filters: { companyIds: [c1.company.id, c2.company.id], page: 1, pageSize: 500 },
    });
    expect(orRes.totalCount).toBeGreaterThanOrEqual(c1Res.totalCount);
    expect(new Set(orRes.items.map((q) => q.id)).size).toBe(orRes.items.length);
  });

  it("combines company, difficulty, evidence tier, and builds practice session queues without fabricating items", () => {
    const snap = createInitialSeedSnapshot();
    const published = snap.questions.filter((q) => q.isPublished);

    const verifiedOnly = filterAndRankQuestions({
      questions: published,
      topics: snap.topics,
      patterns: snap.patterns,
      topicPatterns: snap.topicPatterns,
      assignments: snap.assignments,
      companies: snap.companies,
      filters: {
        difficulty: "medium",
        evidenceFilter: "verified_official",
        sort: "platform_asc",
        page: 1,
        pageSize: 100,
      },
    });

    for (const q of verifiedOnly.items) {
      expect(q.difficulty).toBe("medium");
      expect(
        q.companies.some(
          (c) => c.verificationStatus === "verified" && /official/i.test(c.evidenceType)
        )
      ).toBe(true);
    }

    const summary = computePracticeSummaryStats({
      questions: verifiedOnly.items,
      topics: snap.topics,
      patterns: snap.patterns,
      topicPatterns: snap.topicPatterns,
      assignments: snap.assignments,
    });
    expect(summary.totalQuestions).toBe(verifiedOnly.items.length);

    const capped = buildPracticeSessionQueue(verifiedOnly.items, {
      limit: 10,
      shuffle: true,
      seed: 42,
    });
    expect(capped.length).toBeLessThanOrEqual(10);
    expect(capped.length).toBe(Math.min(10, verifiedOnly.items.length));
  });

  it("keeps founder details accurate with user-provided verified profile URLs", () => {
    expect(FOUNDER_PROFILE.name).toBe("Mohd Sarfraz Saifi");
    expect(FOUNDER_PROFILE.role).toContain("Computer Science Engineering Student");
    expect(FOUNDER_PROFILE.photo).toBe("/images/founder/mohd-sarfraz-saifi.jpg");
    expect(FOUNDER_PROFILE.portfolioUrl).toBe("https://sarfrazcodes.vercel.app");
    expect(FOUNDER_PROFILE.linkedinUrl).toBe("https://www.linkedin.com/in/sarfrazcodes");
    expect(FOUNDER_PROFILE.instagramUrl).toBe("https://www.instagram.com/sarfrazcodes");
    expect(FOUNDER_PROFILE.youtubeUrl).toBe("https://www.youtube.com/@sarfrazcodes");
  });

  it("exposes /practice and /about publicly while keeping /dashboard public-previewable yet noindexed", () => {
    const seoConfig = fs.readFileSync(path.resolve(__dirname, "../src/lib/seo/config.ts"), "utf-8");
    const mw = fs.readFileSync(path.resolve(__dirname, "../src/middleware.ts"), "utf-8");
    const appShell = fs.readFileSync(
      path.resolve(__dirname, "../src/components/layout/AppShell.tsx"),
      "utf-8"
    );

    const protectedBlock = mw.match(/const PROTECTED_PREFIXES = \[([\s\S]*?)\];/)?.[1] ?? "";
    expect(seoConfig).toContain('"/practice"');
    expect(seoConfig).toContain('"/about"');
    expect(seoConfig).toContain('"/dashboard"'); // still in NOINDEX_ROUTE_PREFIXES
    expect(protectedBlock).not.toContain('"/dashboard"'); // guest dashboard preview allowed
    expect(protectedBlock).toContain('"/my-learning"');
    expect(appShell).toContain('href: "/practice"');
    expect(appShell).toContain('href: "/about"');
  });
});
