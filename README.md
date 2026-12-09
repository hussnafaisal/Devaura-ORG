# DEVAURA CREATIVE - setup
1. Supabase: run supabase/migrations/001_init.sql in SQL Editor.
2. Supabase > Authentication > Providers > Email: turn OFF "Confirm email" (MVP).
3. Copy .env.example to .env.local and fill URL + anon key.
4. npm install && npm run dev
5. Sign up once, then in SQL Editor: update public.profiles set role='super_admin' where email='YOU@EMAIL';
6. Deploy (Netlify): push to GitHub > Netlify "Import from Git" (NOT drag and drop). Leave Publish directory EMPTY. Add the env vars from .env.example. Then Supabase > Auth > URL Configuration: set Site URL to your Netlify URL.
