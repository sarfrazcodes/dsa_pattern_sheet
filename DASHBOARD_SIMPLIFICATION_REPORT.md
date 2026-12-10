# Dashboard Simplification Report

## Audit of Previous Dashboard

Previously, [`src/app/dashboard/page.tsx`](src/app/dashboard/page.tsx) redirected all guests to `/login` via `src/middleware.ts` and displayed redundant visual widgets on one screen (dual small/large circular `ProgressRing` meters, a 7-day heatmap bar chart, split Recently Solved / Needs Revision lists duplicating `/my-learning/solved` and `/revision`, quick search duplicating `/questions`, and an embedded 3D learning map duplicating `/`).

---

## Changes Made ([`src/app/dashboard/page.tsx`](src/app/dashboard/page.tsx) & [`src/middleware.ts`](src/middleware.ts))

1. **Enabled Safe Guest Preview (`src/middleware.ts`):**
   - Removed `"/dashboard"` from `PROTECTED_PREFIXES` so first-time visitors can immediately see what GrabDSA is, test public curriculum links, and launch Company Practice, while `/my-learning`, `/revision`, `/connected-accounts`, and `/settings` remain strictly authentication-gated and `/dashboard` stays `noindex, nofollow`.
   - When `isGuest` is true, zero private user progress is loaded and all personal counters display `0` alongside a sign-in callout.

2. **Six-Block Clear Hierarchy on `/dashboard`:**
   1. **Welcome & Product Purpose:** Concise `"Welcome to GrabDSA"` intro (personalized with first name when signed in) + `"Learn DSA by patterns, practise coding questions, prepare for companies, and track your progress."`
   2. **Primary Actions:** Prominent buttons for **Explore Topics** (`/topics`), **Start Pattern Recognition** (`/pattern-recognition`), and **Practice Questions** (`/practice`).
   3. **Simple Progress Overview:** Four clean compact cards (`Questions Solved`, `Patterns Practised`, `Topics Explored`, `Recognition Accuracy`) driven by real Supabase data with slim linear bars—eliminating bulky duplicate SVG rings and chart clutter.
   4. **Recommended Next Action:** Dynamically recommends the highest-priority real step for signed-in users (due revision item → in-progress attempted question → next unattempted question) or exploring the curriculum for guests/new users.
   5. **Prepare for Your Target Company Shortcut:** Featured real company chips (`Amazon`, `Microsoft`, `Flipkart`, `Google`, `Adobe`, `Samsung`) plus a full live dropdown routing directly to `/practice/[companySlug]` or `/practice`.
   6. **Compact Learning Journey:** Shows core curriculum tracks with real `solved/total` counts and link to `/topics`.
