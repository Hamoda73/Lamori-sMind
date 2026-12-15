# Luma

Luma is a mobile-first personal space built with React, TypeScript, Vite, and
Supabase Auth.

## Run locally

The project already has its dependencies installed. Set the following values in
`.env.local` (the existing local project URL and publishable key can be used):

```dotenv
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

These are public client configuration values. Never put a Supabase
service-role or secret key in a `VITE_` variable.

1. In Supabase Auth, enable the Email provider.
2. Add the local app origin (for example `http://localhost:5173`) and
   `http://localhost:5173/reset-password` to the project's allowed redirect
   URLs. Add the deployed app origin and its `/reset-password` URL before
   production use.
3. Run `npm run dev`, then open the local URL printed by Vite.
4. Create an account or sign in with an existing user. If email confirmation is
   enabled, follow the link sent by Supabase before signing in.

The app includes email/password signup, login, logout, persistent sessions, and
password reset. Password reset links return to `/reset-password`. A missing
Supabase setting is shown in the auth screens instead of crashing the app.

Run `npm run build` for a TypeScript check and production build.

## Phase 1 data boundary

The Home task overview is an honest empty state; no tasks or journal entries are
loaded or stored. My Day, Journal, and the More subpages are navigable
placeholders. No application database table or RLS policy is assumed. Verify
the actual schema and policies before adding any persisted features.
