# GrabDSA — Owner Data Quality & Curriculum Audit Report

**Audit Date:** 2026-12-09
**Database State:** Live Supabase PostgreSQL verified after enrichment seeding (`927` distinct published questions).

---

## 1. Curriculum & GeeksforGeeks Coverage

- **Main curriculum groups audited:** 9 / 9
- **Curriculum topics (including Algorithms & Advanced DS subtopics):** 25 / 25
- **Central patterns audited:** 48 / 48
- **Topic-pattern modules audited:** 58 / 58 (all 58 modules have `>= 2` distinct verified GeeksforGeeks questions)
- **Existing LeetCode & Codeforces questions preserved:** `754` (`501` LeetCode + `253` Codeforces) — zero deleted, zero overwritten
- **Verified GeeksforGeeks questions integrated:** `173` distinct GFG problems (`1,108` multi-pattern assignments, zero duplicate questions)
- **Total distinct published questions:** `927` (`501` LeetCode, `253` Codeforces, `173` GeeksforGeeks)
- **Difficulty breakdown across 927 questions:** `2` Beginner, `139` Easy, `472` Medium, `314` Hard

| # | Main Learning Area | Topics / Subtopics | Patterns | Distinct Questions | LeetCode | Codeforces | GeeksforGeeks | Questions w/ Company Tags |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | Arrays | 1 | 7 | 130 | 70 | 35 | 25 | 51 |
| 2 | Stacks | 1 | 3 | 54 | 30 | 14 | 10 | 17 |
| 3 | Queues | 1 | 3 | 54 | 29 | 15 | 10 | 18 |
| 4 | Linked Lists | 1 | 4 | 61 | 40 | 6 | 15 | 27 |
| 5 | Strings | 1 | 4 | 73 | 40 | 20 | 13 | 19 |
| 6 | Trees | 1 | 5 | 93 | 50 | 25 | 18 | 39 |
| 7 | Graphs | 1 | 6 | 106 | 58 | 30 | 18 | 29 |
| 8 | Dynamic Programming | 1 | 9 | 159 | 90 | 42 | 27 | 42 |
| 9 | Algorithms & Advanced DS | 17 | 17 | 313 | 166 | 85 | 62 | 87 |

> Note: Sums across rows reflect legitimate multi-pattern sharing via `question_pattern_assignments`; total distinct questions across the database is `927`.

---

## 2. Company Attribution & Verification Integrity

All company tags strictly follow evidence-first verification. No company tag was fabricated or guessed from topic or difficulty.

- **Normalized companies in directory:** `124` (with search aliases such as `Meta` / `Facebook` / `FB`, `LinkedIn` / `Linkedin`, `NVIDIA` / `Nvidia`, `ServiceNow` / `Service Now`, `D-E-Shaw` / `DE Shaw`, `VMware` / `VMWare`, `Paytm` / `One97`, `PayU` / `Payu`)
- **Total question-company associations:** `1,837`
- **Verified associations:** `1,836` (`Official platform company tag` from verified GFG problem pages + `Company-tagged problem from a reliable interview-preparation source` for verified exact LeetCode-to-GFG equivalents citing canonical GFG URLs)
- **Community-reported associations:** `1` (`Community-reported association` on LC #167 for Amazon)
- **Distinct questions with >= 1 company association:** `278 / 927` (`165` GeeksforGeeks + `113` LeetCode)
- **Distinct questions still without company tags (honestly left unassociated):** `649 / 927` (`253` Codeforces competitive programming problems + `388` LeetCode problems without verified public GFG company counterparts + `8` GFG problems whose public catalog page currently lists 0 company tags)

### Top 20 Companies by Question Coverage

| Company | Linked Questions | Company | Linked Questions |
|---|---:|---|---:|
| Amazon | 220 | Morgan Stanley | 46 |
| Microsoft | 197 | OYO Rooms | 43 |
| Flipkart | 103 | Walmart | 40 |
| Google | 98 | D-E-Shaw | 37 |
| Adobe | 79 | Paytm | 37 |
| Samsung | 72 | Zoho | 33 |
| NPCI | 71 | Goldman Sachs | 32 |
| Accolite | 62 | Qualcomm | 31 |
| MakeMyTrip | 61 | FactSet | 27 |
| Snapdeal | 53 | Ola Cabs | 27 |

---

## 3. Data Integrity & Items Flagged for Owner Review

Automated live-database integrity checks returned:
- Duplicate canonical URLs: `0`
- Duplicate `(platform, platform_problem_id)` pairs: `0`
- Invalid or non-HTTPS URLs: `0`
- Missing external problem IDs: `0`
- Unassigned questions (0 pattern links): `0`
- Broken `question_companies` foreign references: `0`

### Flagged External Discrepancies (Not Silently Mutated)

1. **LeetCode Difficulty Mismatches (2 items):**
   - **LC #3007 (`Maximum Number That Sum of the Prices Is Less Than or Equal to K`)**: stored in DB as `'hard'`; public LeetCode GraphQL metadata reports `'Medium'`.
   - **LC #836 (`Rectangle Overlap`)**: stored in DB as `'medium'`; public LeetCode GraphQL metadata reports `'Easy'`.
   - *Action:* Left intact to avoid mutating existing records unexpectedly; review whether you wish to align their difficulty labels.
2. **LeetCode Premium / Paywalled Problems (7 items — Free GFG Alternatives Linked):**
   - `LC #708` (*Insert into a Sorted Circular Linked List*) → Free GFG exact equivalent: `sorted-insert-for-circular-linked-list`
   - `LC #1740` (*Find Distance in a Binary Tree*) → Free GFG exact equivalent: `min-distance-between-two-given-nodes-of-a-binary-tree`
   - `LC #1644` (*Lowest Common Ancestor of a Binary Tree II*) → Free GFG related variation: `lowest-common-ancestor-in-a-binary-tree`
   - `LC #1650` (*Lowest Common Ancestor of a Binary Tree III*) → Free GFG related variation: `lowest-common-ancestor-in-a-binary-tree`
   - `LC #1676` (*Lowest Common Ancestor of a Binary Tree IV*) → Free GFG related variation: `lowest-common-ancestor-in-a-binary-tree`
   - `LC #1746` (*Maximum Subarray Sum After One Operation*) → Related variation: `LC #53` / GFG `kadanes-algorithm-1587115620`
   - `LC #2152` (*Minimum Number of Lines to Cover Points*) → Conceptual geometry prerequisite: GFG `check-if-two-line-segments-intersect0017`
3. **Codeforces Non-Standard Problemset Contests (3 items):**
   - `gym-102916M`, `group-493739-E`, `gym-102394L` are Codeforces Gym / Group contest URLs (valid Codeforces problems, not present in `problemset.problems` API because they originate from Gym/Group archives). Retain as-is or replace only if public problemset URLs are preferred.

---

## 4. Remaining Manual Supabase SQL Editor Step (Recommended for Full 009 Features)

Because the Supabase CLI DB password is not stored locally, all additive data (`questions`, `question_pattern_assignments`, `companies`, `question_companies`) has already been pushed directly to your live Supabase instance, and `/api/questions/search` works immediately with a graceful server query fallback.

To also activate native PostgreSQL `pg_trgm` trigram indexes, `tsvector` full-text search, persistent `question_number` column, `related_questions` table, and the `search_questions` RPC in Supabase:

1. Open your Supabase Dashboard → **SQL Editor**.
2. Run [009_question_enrichment_search_and_relations.sql](file:///home/aegis/Desktop/dsa_pattern_sheet/supabase/migrations/009_question_enrichment_search_and_relations.sql).
3. Run [002_gfg_and_company_enrichment.sql](file:///home/aegis/Desktop/dsa_pattern_sheet/supabase/seed/002_gfg_and_company_enrichment.sql) (fully idempotent: backfills `tags`, `is_premium`, `aliases`, `source_platform`, and `related_questions`).
