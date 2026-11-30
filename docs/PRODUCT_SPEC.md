# DSA Nexus — Product Specification

## 1. Product Vision

**DSA Nexus** is a structured platform for learning Data Structures and Algorithms, understanding problem-solving patterns, practising coding questions, and tracking individual progress.

It is designed initially for a single owner preparing for technical interviews and coding placements, while being architected from day one for eventual public, multi-user usage.

### Core Objectives

1. Learn data structures and algorithmic concepts in a structured hierarchy.
2. Understand multiple patterns associated with each topic.
3. Recognise which pattern applies to an unfamiliar problem without spoilers.
4. Practise a specific pattern independently with curated progression.
5. Solve questions from **LeetCode** and **Codeforces** (with **CodeChef** and **GeeksforGeeks** accommodated in the schema/provider architecture for future releases).
6. Track solved, attempted, and revision-needed questions automatically from underlying records.
7. Connect external coding platform profiles where officially supported.
8. Prepare systematically for technical interviews and coding placements.

---

## 2. Two Independent Practice Modes

### Mode A: Pattern Recognition Practice
- Presents problems from across topics **without revealing** the topic or pattern initially.
- User guesses the **Data Structure / Domain** and the **Pattern**, then submits.
- Reveals the correct pattern, why it applies, recognition clues, and link to the original problem.
- Records recognition accuracy separately from whether the user solved the coding problem.
- Highlights weak patterns based on repeated misidentifications.

### Mode B: Pattern-Specific Practice
- Accessible directly from every `TopicPattern` detail page via **Practice This Pattern**.
- Shows only questions associated with that specific `TopicPattern` context.
- Supports filtering by platform, difficulty, and completion status.
- Displays derived totals: total, attempted, solved, and remaining questions.
- Orders questions in an appropriate progression from fundamental to advanced.

---

## 3. Main Topic Hierarchy

Topics are strictly **Data Structures** or **Algorithms and Problem-Solving Paradigms** (never individual techniques like Two Pointers or Sliding Window). Administrators can add, edit, reorder, and remove topics.

### A. Data Structures
1. Arrays
2. Strings
3. Linked Lists
4. Stacks
5. Queues
6. Hash Tables and Hashing
7. Trees
8. Binary Search Trees
9. Heaps and Priority Queues
10. Tries
11. Graphs
12. Disjoint Set Union
13. Segment Trees and Fenwick Trees

### B. Algorithms and Problem-Solving Paradigms
1. Searching and Binary Search
2. Sorting Algorithms
3. Recursion
4. Backtracking
5. Greedy Algorithms
6. Dynamic Programming
7. Bit Manipulation
8. Mathematical Algorithms
9. Number Theory
10. String Matching Algorithms
11. Computational Geometry
12. Advanced Range Query Algorithms

---

## 4. Pattern Library & Topic Relationships

Patterns live in a central reusable **Pattern Library** and connect to Topics via a many-to-many junction entity: **`TopicPattern`**.

Examples:
- **Two Pointers** → Arrays, Linked Lists, Strings
- **Sliding Window** → Arrays, Strings
- **Fast and Slow Pointers** → Linked Lists
- **Depth-First Search (DFS)** → Trees, Graphs
- **Breadth-First Search (BFS)** → Trees, Graphs

Each `TopicPattern` holds topic-specific learning content:
1. Pattern introduction
2. Detailed explanation
3. How it works
4. When to use it
5. Recognition clues
6. Keywords in problem statements
7. Visual examples / dry runs
8. Step-by-step algorithm
9. C++ implementation template
10. Time complexity
11. Space complexity
12. Common mistakes
13. Related patterns
14. Curated practice questions

All learning content is original and educational; copyrighted problem statements or solutions are never copied.

---

## 5. Question Bank & Curation Rules

### Supported Platforms
- **Active (Milestone 1+):** LeetCode, Codeforces
- **Reserved in Provider Architecture (Future):** CodeChef, GeeksforGeeks

### Target Quantities per TopicPattern
- **LeetCode:** 10–15 questions (default target: **12**)
- **Codeforces:** 5–10 questions (default target: **7**)
- Targets are configurable by administrators.

### Difficulty Scales
- **LeetCode:** Easy, Medium, Hard
- **Codeforces:** Beginner, Easy, Medium, Hard (always paired with the actual numerical Codeforces rating, e.g., `800`, `1200`, `1600`).

### Question Metadata
- Question title
- Platform & Platform problem ID (unique per platform to prevent duplicates)
- Canonical problem URL
- Difficulty & optional Codeforces rating
- Primary `TopicPattern` association & optional secondary pattern tags
- Short original learning objective explanation
- Estimated solving time (minutes)
- Submission format (`function_based` or `full_program_io`)
- Optional company tags with evidence source URL, evidence type, verification status (`verified`, `community_reported`, `unverified`), and date checked.

### User Progress & Question Management
- Statuses: `not_started`, `attempted`, `solved`, `needs_revision`
- Personal notes, mistake logs, attempt count, `solved_at`, `revision_due_at`
- **Owner/Admin:** Add/edit/remove questions in the shared library.
- **Regular Users:** Add private custom questions (`user_custom_questions`) without overwriting the global curated bank; future moderation workflow for contributions.

---

## 6. Automatic Progress Tracking

All counts and percentages are **derived** from distinct question records and actual relationships—never stored as manually editable counters.

- Marking a question `solved` updates user progress and dynamically recalculates pattern, topic, and overall solved counts.
- Secondary pattern tags allow discovery across patterns **without double-counting** a question in the same topic's total question count.

---

## 7. Multi-User Architecture & Authentication

- Shared educational content (`topics`, `patterns`, `topic_patterns`, `questions`, `companies`) is publicly readable without login.
- User-specific data (`user_question_progress`, `recognition_attempts`, `external_platform_profiles`, `external_submission_sync`, `user_custom_questions`) is strictly isolated per user via **Supabase Auth** and **PostgreSQL Row Level Security (RLS)**.

---

## 8. Design Language & SEO

- **Aesthetic:** Restrained, warm editorial developer-education interface (`#F6F5F0` background, `#292D29` charcoal text, `#526B55` forest green primary, `#B8795B` terracotta secondary, `#E4E1D9` borders). No neon, purple-blue gradients, or glowing cards.
- **SEO & AI Discoverability:** Next.js App Router with SSR/SSG for public `/topics`, `/topics/[slug]`, and `/patterns/[topicSlug]/[patternSlug]` routes; canonical URLs, XML sitemap, `robots.txt` (allowing `Googlebot` and `OAI-SearchBot`, with `GPTBot` as a documented policy decision), Open Graph tags, JSON-LD structured data (`Course`/`LearningResource`/`BreadcrumbList` where applicable), and `noindex` on private/auth routes.
