import fs from "fs";
import path from "path";
import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import {
  getGoogleSiteVerification,
  getSiteUrl,
  isGptBotAllowed,
  isPreviewDeployment,
  toAbsoluteUrl,
} from "@/lib/seo/config";

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
  vi.restoreAllMocks();
});

describe("SEO Config, Robots & Sitemap", () => {
  it("normalizes NEXT_PUBLIC_SITE_URL without trailing slash and forces https for non-localhost", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "http://grabdsa.example.com/";
    expect(getSiteUrl()).toBe("https://grabdsa.example.com");
    expect(toAbsoluteUrl("/topics/arrays")).toBe("https://grabdsa.example.com/topics/arrays");

    process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000/";
    expect(getSiteUrl()).toBe("http://localhost:3000");
  });

  it("allows Googlebot, Bingbot, and OAI-SearchBot while disallowing GPTBot by default", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://grabdsa.example.com";
    delete process.env.VERCEL_ENV;
    delete process.env.ALLOW_GPTBOT;

    expect(isGptBotAllowed()).toBe(false);
    const cfg = robots();
    expect(cfg.sitemap).toBe("https://grabdsa.example.com/sitemap.xml");
    const rules = Array.isArray(cfg.rules) ? cfg.rules : [cfg.rules];

    const google = rules.find((r) => r.userAgent === "Googlebot");
    const oaiSearch = rules.find((r) => r.userAgent === "OAI-SearchBot");
    const bing = rules.find((r) => r.userAgent === "Bingbot");
    const gptBot = rules.find((r) => r.userAgent === "GPTBot");

    expect(google?.allow).toContain("/topics");
    expect(google?.disallow).toContain("/dashboard");
    expect(oaiSearch?.allow).toContain("/patterns");
    expect(oaiSearch?.disallow).toContain("/settings");
    expect(bing?.allow).toContain("/questions");
    expect(gptBot?.disallow).toEqual(["/"]);

    // Independently configurable GPTBot
    process.env.ALLOW_GPTBOT = "true";
    const gptAllowedRules = robots().rules;
    const gptRule = (Array.isArray(gptAllowedRules) ? gptAllowedRules : [gptAllowedRules]).find(
      (r) => r.userAgent === "GPTBot"
    );
    expect(gptRule?.allow).toContain("/topics");
  });

  it("supports Google verification token via environment variables", () => {
    delete process.env.GOOGLE_SITE_VERIFICATION;
    delete process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
    expect(getGoogleSiteVerification()).toBeUndefined();

    process.env.GOOGLE_SITE_VERIFICATION = "verify-token-123";
    expect(getGoogleSiteVerification()).toBe("verify-token-123");
  });

  it("blocks crawling and returns empty sitemap on preview deployments even if VERCEL_URL is set", async () => {
    process.env.VERCEL_ENV = "preview";
    process.env.VERCEL_URL = "grabdsa-git-feature-preview.vercel.app";
    expect(isPreviewDeployment()).toBe(true);

    const previewRobots = robots();
    const rules = Array.isArray(previewRobots.rules)
      ? previewRobots.rules
      : [previewRobots.rules];
    expect(rules).toEqual([{ userAgent: "*", disallow: ["/"] }]);

    const previewSitemap = await sitemap();
    expect(previewSitemap).toEqual([]);
  });

  it("generates dynamic XML sitemap with unique production URLs and no private/noindex routes", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://grabdsa.example.com";
    delete process.env.VERCEL_ENV;
    // Force fallback to seed when testing offline determinism
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    const entries = await sitemap();
    const urls = entries.map((e) => e.url);

    expect(urls.length).toBeGreaterThan(25);
    expect(new Set(urls).size).toBe(urls.length);
    for (const u of urls) {
      expect(u.startsWith("https://grabdsa.example.com")).toBe(true);
      expect(u).not.toContain("localhost");
      expect(u).not.toMatch(/\/(dashboard|revision|connected-accounts|settings|profile|login|register|recognition)$/);
    }

    expect(urls).toContain("https://grabdsa.example.com/");
    expect(urls).toContain("https://grabdsa.example.com/topics");
    expect(urls).not.toContain("https://grabdsa.example.com/pattern-recognition");
    expect(urls).toContain("https://grabdsa.example.com/questions");
    expect(urls).toContain("https://grabdsa.example.com/sitemap");
    expect(urls).toContain("https://grabdsa.example.com/topics/arrays");
    expect(urls).toContain("https://grabdsa.example.com/patterns/arrays/two-pointers");
  });

  it("keeps noindex on private/auth/interactive-tool routes and avoids exposing service-role credentials", () => {
    const noindexLayouts = [
      "src/app/dashboard/layout.tsx",
      "src/app/revision/layout.tsx",
      "src/app/connected-accounts/layout.tsx",
      "src/app/settings/layout.tsx",
      "src/app/settings/integrations/layout.tsx",
      "src/app/profile/layout.tsx",
      "src/app/login/layout.tsx",
      "src/app/register/layout.tsx",
      "src/app/forgot-password/layout.tsx",
      "src/app/reset-password/layout.tsx",
      "src/app/recognition/layout.tsx",
      "src/app/pattern-recognition/layout.tsx",
    ];
    for (const rel of noindexLayouts) {
      const content = fs.readFileSync(path.resolve(__dirname, "..", rel), "utf8");
      expect(content).toContain("index: false");
    }

    const indexableLayouts = ["src/app/questions/layout.tsx"];
    for (const rel of indexableLayouts) {
      const content = fs.readFileSync(path.resolve(__dirname, "..", rel), "utf8");
      expect(content).toContain("canonical:");
    }

    // Verify zero references to SUPABASE_SERVICE_ROLE_KEY in app/components
    const scanDirs = ["src/app", "src/components"];
    for (const dir of scanDirs) {
      const walk = (p: string): string[] =>
        fs.readdirSync(p, { withFileTypes: true }).flatMap((d) => {
          const full = path.join(p, d.name);
          return d.isDirectory() ? walk(full) : [full];
        });
      for (const file of walk(path.resolve(__dirname, "..", dir))) {
        const text = fs.readFileSync(file, "utf8");
        expect(text).not.toContain("SUPABASE_SERVICE_ROLE_KEY");
      }
    }
  });

  it("configures GrabDSA site name, WebSite/Organization @id schemas, and manifest branding", () => {
    const layout = fs.readFileSync(path.resolve(__dirname, "../src/app/layout.tsx"), "utf8");
    const home = fs.readFileSync(path.resolve(__dirname, "../src/app/page.tsx"), "utf8");
    const manifest = fs.readFileSync(path.resolve(__dirname, "../src/app/manifest.ts"), "utf8");

    expect(layout).toContain('applicationName: "GrabDSA"');
    expect(layout).toContain('siteName: "GrabDSA"');
    expect(layout).toContain('template: "%s | GrabDSA"');
    expect(layout).toContain('manifest: "/manifest.webmanifest"');

    expect(home).toContain('"@type": "WebSite"');
    expect(home).toContain('"@id": `${homeRoot}#website`');
    expect(home).toContain('alternateName: "Grab DSA"');
    expect(home).toContain('"@type": "Organization"');
    expect(home).toContain('"@id": `${homeRoot}#organization`');

    expect(manifest).toContain('name: "GrabDSA"');
    expect(manifest).toContain('short_name: "GrabDSA"');
  });
});
