# KB — General IT Knowledge Base (draft)

General IT knowledge base that travels with Pierce between employers.
No employer-specific content. Draft on branch `kb-draft` — not production.

- **Hosting:** GitHub Pages (this repo, `kb/` folder)
- **Login:** Supabase Auth, invite-only
- **Audiences:** end-user guides (plain English) + tech runbooks (scripts,
  traffic-light safety ratings), separated by Row Level Security
- **Invites:** Pierce sends initial login details via Vaultwarden Send

## Structure

- `index.html`, `css/style.css`, `js/app.js` — the site (JS separate from HTML)
- `js/config.js` — Supabase URL + publishable/anon key (placeholder = demo mode)
- `data/articles.json` — demo-mode sample articles (remove/lock down in prod;
  real articles live in Supabase, not the public repo)
- `supabase/schema.sql` — profiles + articles tables, RLS policies, signup trigger
- `supabase/seed.sql` — the 14 starter articles

## Going live (exact steps)

1. Create a new Supabase project (e.g. `kb`).
2. SQL editor: run `supabase/schema.sql`, then `supabase/seed.sql`.
3. Authentication → Providers → Email: **disable "Allow new users to sign up"**
   (invite-only). Set Site URL to the KB's final URL; add it as a Redirect URL.
4. Settings → API: copy Project URL + publishable/anon key into `js/config.js`.
   Never put the service-role key in the repo.
5. Authentication → Users → Invite Pierce's own email; then in SQL:
   `update public.profiles set role='admin' where email='...';`
6. Invite others the same way; promote techs with `role='tech'`.
   Pierce sends initial login details via Vaultwarden Send.
7. Remove demo mode for prod: delete `data/articles.json` (or keep — content is
   general, but real articles must only come from Supabase).
8. Merge `kb-draft` to master only on Pierce's explicit approval.

## Security notes

- GitHub Pages shell is public by URL; articles are behind Supabase Auth + RLS.
  Anonymous users get nothing; `user` role gets user guides only;
  `tech`/`admin` also get runbooks.
- No credentials, hostnames, IPs, or employer content in articles — ever.
