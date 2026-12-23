# Private admin for Siddharth's website

The website is hosted on GitHub Pages. Supabase provides real email/password authentication and a shared database. Public visitors can read the profile and published journal entries. Only the one administrator UID can change content. Database Row Level Security (RLS), not a hidden page or JavaScript password, enforces this.

## One-time setup

1. Create a free project at https://supabase.com/dashboard.
2. In **Authentication → Users**, create your own user with your email and a strong password. Keep public sign-ups disabled. Confirm the email if Supabase requires it.
3. Copy the user's **UID** from the Users table.
4. Open **SQL Editor**, paste the full contents of `supabase-setup.sql`, replace every occurrence of `REPLACE_WITH_ADMIN_AUTH_UID` with your exact UID, and run the script.
5. Open **Project Settings → API**. Copy the **Project URL** and the **publishable key** (or legacy **anon** key). Never use the service_role/secret key.
6. Edit `supabase-config.js` in this GitHub repository:
   - `supabaseUrl`: your Project URL
   - `supabaseAnonKey`: the publishable/anon key
   - `adminUserId`: the same Auth UID used in the SQL script
7. In Supabase **Authentication → URL Configuration**, set the Site URL to `https://cschaitonno.github.io/sid_26/`. Add `https://cschaitonno.github.io/sid_26/admin.html` to the allowed Redirect URLs if needed.
8. Wait for GitHub Pages to deploy, then open `https://cschaitonno.github.io/sid_26/admin.html` and sign in.

## Security notes

- The publishable/anon key and project URL are designed to be public. RLS is the security boundary.
- Never commit a service_role key, secret key, database password, or personal login password.
- Public sign-ups should remain disabled. Only the Auth user whose UID is hard-coded into the SQL policies can write.
- The admin page checks the UID for a clearer user experience, but the database policies independently enforce it.
- If the admin password is compromised, reset it in Supabase Auth.
- This is a static website, so there is no server-side password reset UI. Use Supabase's dashboard or its password recovery flow.

## What becomes shared

- Profile fields edited in Admin Studio are stored in `site_profile`.
- Journal entries are stored in `site_posts`; only entries with Published checked are visible publicly.
- Visitors have read-only access. They cannot insert, update, or delete content through the public site.
