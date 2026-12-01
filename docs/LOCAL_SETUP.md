# DSA Nexus — Local & Cloud Supabase Setup Guide

## 1. Local Demo Mode (Zero Configuration)

With `.env.local` absent or `NEXT_PUBLIC_SUPABASE_URL` empty, DSA Nexus runs in **Local Demo Mode** using `LocalDemoRepository` (`localStorage`):

```bash
npm install
npm run dev
```

## 2. Connecting a Supabase Project

1. Create a project at [supabase.com](https://supabase.com) (or run local Supabase via Docker + `npx supabase start`).
2. Copy `.env.example` to `.env.local` (never commit `.env.local`):

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
```

3. Apply migrations in order (`001` through `005`) via Supabase CLI or SQL Editor:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_views_and_functions.sql`
   - `supabase/migrations/004_auth_triggers_and_grants.sql`
   - `supabase/migrations/005_seed_curriculum.sql`

   With Supabase CLI (dry-run first):
   ```bash
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push --dry-run
   npx supabase db push
   ```

4. In Supabase Dashboard → **Authentication → URL Configuration**:
   - Add `http://localhost:3000/auth/callback` to **Redirect URLs**.

5. Promote your owner account to `admin` in SQL Editor when ready to curate shared questions:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'your-email@example.com';
   ```
