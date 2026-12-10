import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PLATFORM_ADAPTERS } from "@/lib/integrations/types";

describe("Sidebar Cleanup & Settings Integrations Reorganisation", () => {
  it("removes Connected Accounts from primary sidebar and organises Workspace, Curriculum, More, and Account", () => {
    const appShell = fs.readFileSync(
      path.resolve(__dirname, "../src/components/layout/AppShell.tsx"),
      "utf8"
    );
    const navBlockMatch = appShell.match(/const NAV_SECTIONS = \[([\s\S]*?)\n\];/);
    expect(navBlockMatch).not.toBeNull();
    const navBlock = navBlockMatch?.[1] ?? "";

    expect(navBlock).not.toContain("/connected-accounts");
    expect(navBlock).not.toContain("Connected Accounts");
    expect(navBlock).toContain('title: "Workspace"');
    expect(navBlock).toContain('title: "Curriculum"');
    expect(navBlock).toContain('title: "More"');
    expect(navBlock).toContain('title: "Account"');
    expect(navBlock).toContain("/dashboard");
    expect(navBlock).toContain("/practice");
    expect(navBlock).toContain("/pattern-recognition");
    expect(navBlock).toContain("/my-learning/solved");
    expect(navBlock).toContain("/revision");
    expect(navBlock).toContain("/topics");
    expect(navBlock).toContain("/questions");
    expect(navBlock).toContain("/about");
    expect(navBlock).toContain("/profile");
    expect(navBlock).toContain("/settings");
  });

  it("places Coding Platform Integrations inside Settings and redirects /connected-accounts", () => {
    const settingsPage = fs.readFileSync(
      path.resolve(__dirname, "../src/app/settings/page.tsx"),
      "utf8"
    );
    expect(settingsPage).toContain("/settings/integrations");
    expect(settingsPage).toContain("SettingsNav");

    const integrationsMgr = fs.readFileSync(
      path.resolve(__dirname, "../src/components/settings/IntegrationsManager.tsx"),
      "utf8"
    );
    expect(integrationsMgr).toContain("Coding Platform Integrations");
    expect(integrationsMgr).toContain(
      "GrabDSA never asks for passwords, session cookies, or CSRF tokens."
    );
    expect(integrationsMgr).toContain("saveExternalProfile");

    const redirectPage = fs.readFileSync(
      path.resolve(__dirname, "../src/app/connected-accounts/page.tsx"),
      "utf8"
    );
    expect(redirectPage).toContain('redirect("/settings/integrations")');
  });

  it("preserves Codeforces and LeetCode adapter validation and URL builders", () => {
    expect(PLATFORM_ADAPTERS.codeforces.validateHandleFormat("tourist")).toBe(true);
    expect(PLATFORM_ADAPTERS.codeforces.validateHandleFormat("ab")).toBe(false);
    expect(PLATFORM_ADAPTERS.codeforces.buildProfileUrl("tourist")).toBe(
      "https://codeforces.com/profile/tourist"
    );

    expect(PLATFORM_ADAPTERS.leetcode.validateHandleFormat("sarfrazcodes")).toBe(true);
    expect(PLATFORM_ADAPTERS.leetcode.validateHandleFormat("a")).toBe(false);
    expect(PLATFORM_ADAPTERS.leetcode.buildProfileUrl("sarfrazcodes")).toBe(
      "https://leetcode.com/u/sarfrazcodes/"
    );
  });
});
