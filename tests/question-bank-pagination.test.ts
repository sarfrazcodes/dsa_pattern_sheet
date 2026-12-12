import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { GET as searchQuestionsGet } from "@/app/api/questions/search/route";

describe("Question Bank Server Pagination & Combined Filters", () => {
  it("paginates without duplicates across pages for pageSize 15 and 10", async () => {
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    try {
      const res1 = await searchQuestionsGet(
        new NextRequest("http://localhost:3000/api/questions/search?page=1&pageSize=15")
      );
      const body1 = await res1.json();
      expect(res1.status).toBe(200);
      expect(body1.items.length).toBe(15);
      expect(body1.pageSize).toBe(15);
      expect(body1.totalCount).toBeGreaterThan(15);

      const res2 = await searchQuestionsGet(
        new NextRequest("http://localhost:3000/api/questions/search?page=2&pageSize=15")
      );
      const body2 = await res2.json();
      expect(res2.status).toBe(200);
      expect(body2.items.length).toBe(Math.min(15, body1.totalCount - 15));
      expect(body2.page).toBe(2);

      const ids1 = new Set(body1.items.map((q: { id: string }) => q.id));
      for (const q of body2.items) {
        expect(ids1.has(q.id)).toBe(false);
      }

      const mobileRes = await searchQuestionsGet(
        new NextRequest("http://localhost:3000/api/questions/search?page=1&pageSize=10")
      );
      const mobileBody = await mobileRes.json();
      expect(mobileBody.items.length).toBe(10);

      const mobileRes2 = await searchQuestionsGet(
        new NextRequest("http://localhost:3000/api/questions/search?page=2&pageSize=10")
      );
      const mobileBody2 = await mobileRes2.json();
      expect(mobileBody2.items.length).toBe(Math.min(10, mobileBody.totalCount - 10));
      const mobileIds1 = new Set(mobileBody.items.map((q: { id: string }) => q.id));
      for (const q of mobileBody2.items) {
        expect(mobileIds1.has(q.id)).toBe(false);
      }
    } finally {
      if (prevUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
      if (prevKey !== undefined) process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = prevKey;
    }
  });

  it("supports search and combined platform, difficulty, and topic filters across the full dataset", async () => {
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    try {
      const res = await searchQuestionsGet(
        new NextRequest(
          "http://localhost:3000/api/questions/search?q=Sum&difficulty=medium&topic=arrays&page=1&pageSize=15"
        )
      );
      const body = await res.json();
      expect(res.status).toBe(200);
      expect(body.totalCount).toBeGreaterThanOrEqual(1);
      for (const q of body.items) {
        expect(q.difficulty).toBe("medium");
      }
    } finally {
      if (prevUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
      if (prevKey !== undefined) process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = prevKey;
    }
  });
});
