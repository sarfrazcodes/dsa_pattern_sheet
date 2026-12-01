# DSA Nexus — Authentication & Session Architecture

## 1. Overview

Authentication is powered by **Supabase Auth** via `@supabase/supabase-js` and `@supabase/ssr` using secure HTTP-only cookies refreshed by Next.js `src/middleware.ts` (Next.js 15.5.29).

## 2. Routes

- **Public Curriculum (no login required):** `/`, `/topics`, `/topics/[slug]`, `/patterns/[topicSlug]/[patternSlug]`, `/questions`, `/pattern-recognition`, `/recognition`.
- **Auth Routes (`noindex`):**
  - `/login`: Email/password sign-in with redirect support.
  - `/register`: Registration with display name, password length validation (>= 8 chars), and email confirmation handling.
  - `/forgot-password`: Sends password reset link via `supabase.auth.resetPasswordForEmail`.
  - `/reset-password`: Sets new password via `supabase.auth.updateUser`.
  - `/auth/callback`: Server route exchanging PKCE auth code for a cookie session.
- **Protected Workspace (`noindex`, guarded by `middleware.ts` when Supabase is configured):**
  - `/dashboard`
  - `/revision`
  - `/connected-accounts`
  - `/settings`

## 3. Security Rules

- Browser code only uses `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- `SUPABASE_SERVICE_ROLE_KEY` is never imported or referenced in browser components.
- In Local Demo Mode (when Supabase env vars are empty), `middleware.ts` passes through so the demo workspace remains usable without fake auth.
