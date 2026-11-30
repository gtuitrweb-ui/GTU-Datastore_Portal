# Connect to your Supabase project

1. Supabase Dashboard -> SQL Editor -> paste and run `database/supabase-setup.sql` (creates tables, RLS, functions, storage bucket `publication-proofs`).
2. Open `.env` and set `SUPABASE_SERVICE_ROLE_KEY` (Project Settings -> API Keys -> service_role). Keep it secret.
3. Authentication -> URL Configuration: set Site URL and redirect URLs (e.g. http://localhost:5173).
4. `bun install` (or `npm i`), then `npm run dev`.
