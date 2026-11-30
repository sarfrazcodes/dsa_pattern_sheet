# DSA Nexus — Visual QA Report (Milestone 1.5)

## 1. Baseline Inspection (Milestone 1)
Screenshots captured at `1440×900` and `390×844` before the redesign revealed:
1. **Homepage (`/`):** Plain text-only hero with the workspace sidebar visible, flat 2-column Mode A/B cards, and no visual representation of the Topic → Pattern → Question hierarchy.
2. **Dashboard (`/dashboard`):** Four identical metric cards at the top with no progress rings, no weekly cadence/today's objective, and no learning activity feed.
3. **Explore Topics (`/topics`):** Uniform 3-column card grid without search, category filter, or sorting controls.
4. **Pattern Detail (`/patterns/[topicSlug]/[patternSlug]`):** Static `<pre>` dry-run text without interactive step-by-step algorithm visualisation.
5. **Colour & Shell:** Needed the restrained editorial palette (`#141B27`, `#222D3B`, `#F2EFE7`, `#54718B`, `#B8795B`, `#A5B2A0`, `#DEDCD4`), collapsible sidebar, and quick search (`⌘K`).

---

## 2. Post-Redesign Inspection & Fixes
Screenshots were captured across **Desktop (`1440×900`)**, **Laptop (`1280×800`)**, and **Mobile (`390×844`)** for `/`, `/dashboard`, `/topics`, `/patterns/arrays/two-pointers`, `/pattern-recognition`, and `/questions`.

### Issues Caught & Resolved During Visual QA
1. **Mobile Homepage Horizontal Clipping (`390×844`):**
   - *Cause:* Grid children inside the hero `<section>` lacked `min-w-0`, causing the 1-column mobile layout to expand beyond `390px`.
   - *Fix:* Added `min-w-0` to both hero grid columns and adjusted mobile `<h1>` sizing (`text-3xl sm:text-5xl`).
2. **3D Learning Map Top Label Clipping (`1440×900`):**
   - *Cause:* The `Binary Search` node label at `y = 2.2` sat slightly close to the top edge of the canvas at `z = 7.8`.
   - *Fix:* Pulled default camera distance back to `z = 8.8` (`9.4` in compact mode) so all labels sit comfortably inside the frame.

### Verified Outcomes
- **Mobile (`390×844`):** Clean single-column hero, mobile-adapted Question Bank cards with zero horizontal overflow, accessible drawer navigation.
- **Desktop & Laptop (`1440×900`, `1280×800`):** Editorial typography (`Newsreader` + `Inter` + `JetBrains Mono`), interactive 3D Learning Map with WebGL + SVG fallback, Progress Rings on Dashboard, interactive step-by-step Pattern Visualiser, and focused Pattern Recognition assessment UI.
