# DSA Nexus — External Platform Integrations

## 1. Guiding Principles

- Never scrape external problem statements or user profiles.
- Never store or request user passwords, session cookies (`LEETCODE_SESSION`), or CSRF tokens for third-party platforms.
- Never claim full automatic synchronisation when a platform does not provide an official public submissions API.
- All integration calls must run through server-side routes or Edge Functions with explicit rate-limiting, caching, and error preservation.

---

## 2. Codeforces Integration (Official API)

Codeforces provides a documented public REST API: `https://codeforces.com/apiHelp`.

### Endpoints Used
1. `GET https://codeforces.com/api/user.info?handles={handle}`
   - Validates that the handle exists.
   - Fetches public profile metadata (rating, maxRating, rank, avatar).
2. `GET https://codeforces.com/api/user.status?handle={handle}&from=1&count=100`
   - Fetches recent submissions (paginated if needed).
   - Filters submissions where `verdict === "OK"`.

### Matching Logic
- Codeforces problems in DSA Nexus use `platform_problem_id` in the canonical format `{contestId}{index}` (e.g., `1A`, `1920C`, `455A`).
- When an accepted submission matches `question.platform_problem_id`, only the authenticated user's `user_question_progress` row is updated to `solved` (preserving existing notes and setting `solved_at` from `creationTimeSeconds` if not already set).

### Rate Limiting & Error Handling
- Official Codeforces API limit: **at most 1 request per 2 seconds**.
- Server-side adapter enforces a minimum 2000ms interval between requests and caches responses briefly to prevent burst calls.
- If the Codeforces API returns `status: "FAILED"` or times out, existing user progress is untouched and a clear error message is recorded in `external_submission_sync`.

---

## 3. LeetCode Integration (Public Profile Link + Manual Tracking)

### Restrictions & Policy
- LeetCode does **not** offer a documented, officially supported public API for fetching a user's full submission history or problem status.
- DSA Nexus will **never**:
  - Scrape `leetcode.com` HTML pages.
  - Call undocumented GraphQL endpoints with spoofed headers or session cookies.
  - Ask users for their LeetCode password, `LEETCODE_SESSION`, or `csrftoken`.
  - Route user credentials through third-party proxies.

### Supported Behaviour
- Users can save their public LeetCode username (e.g., `https://leetcode.com/u/{username}/`) in **Connected Accounts**.
- Manual completion tracking (`Not Started`, `Attempted`, `Solved`, `Needs Revision`) is the reliable default.
- The `PlatformIntegrationAdapter` interface (`src/lib/integrations/types.ts`) isolates platform sync capabilities (`supportsAutoSync: boolean`) so a future official API or user-initiated export/import can be added cleanly without changing UI or database schemas.

---

## 4. Future Platforms (Reserved)

- **CodeChef** (`codechef`) and **GeeksforGeeks** (`geeksforgeeks`) are included in the `Platform` type and PostgreSQL `platform_type` enum, but marked `enabled: false` in the provider registry until a later release.
