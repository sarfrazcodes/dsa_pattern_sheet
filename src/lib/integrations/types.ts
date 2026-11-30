import type { Platform } from "@/domain/types";

export interface PlatformSyncResult {
  platform: Platform;
  success: boolean;
  matchedQuestionIds: string[];
  errorMessage?: string;
  syncedAt: string;
}

export interface PlatformProfileValidation {
  valid: boolean;
  handle: string;
  profileUrl: string;
  displayInfo?: string;
  errorMessage?: string;
}

export interface PlatformIntegrationAdapter {
  readonly platform: Platform;
  readonly displayName: string;
  readonly enabled: boolean;
  readonly supportsAutoSync: boolean;
  readonly authPolicyNote: string;
  buildProfileUrl(handle: string): string;
  validateHandleFormat(handle: string): boolean;
}

export const PLATFORM_ADAPTERS: Record<Platform, PlatformIntegrationAdapter> = {
  codeforces: {
    platform: "codeforces",
    displayName: "Codeforces",
    enabled: true,
    supportsAutoSync: true,
    authPolicyNote:
      "Uses the official public Codeforces REST API (user.info and user.status) with a 1 req / 2 sec rate limit in Milestone 4.",
    buildProfileUrl: (handle) => `https://codeforces.com/profile/${encodeURIComponent(handle.trim())}`,
    validateHandleFormat: (handle) => /^[a-zA-Z0-9_.-]{3,24}$/.test(handle.trim()),
  },
  leetcode: {
    platform: "leetcode",
    displayName: "LeetCode",
    enabled: true,
    supportsAutoSync: false,
    authPolicyNote:
      "Public profile link only. LeetCode has no official public submission API; DSA Nexus never scrapes or requests session cookies.",
    buildProfileUrl: (handle) => `https://leetcode.com/u/${encodeURIComponent(handle.trim())}/`,
    validateHandleFormat: (handle) => /^[a-zA-Z0-9_-]{2,30}$/.test(handle.trim()),
  },
  codechef: {
    platform: "codechef",
    displayName: "CodeChef",
    enabled: false,
    supportsAutoSync: false,
    authPolicyNote: "Reserved in provider architecture for a future release.",
    buildProfileUrl: (handle) => `https://www.codechef.com/users/${encodeURIComponent(handle.trim())}`,
    validateHandleFormat: (handle) => /^[a-zA-Z0-9_]{3,20}$/.test(handle.trim()),
  },
  geeksforgeeks: {
    platform: "geeksforgeeks",
    displayName: "GeeksforGeeks",
    enabled: false,
    supportsAutoSync: false,
    authPolicyNote: "Reserved in provider architecture for a future release.",
    buildProfileUrl: (handle) => `https://www.geeksforgeeks.org/user/${encodeURIComponent(handle.trim())}/`,
    validateHandleFormat: (handle) => /^[a-zA-Z0-9_-]{3,30}$/.test(handle.trim()),
  },
};
