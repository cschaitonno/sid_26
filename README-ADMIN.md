# Private website admin setup

The public site remains on GitHub Pages. Supabase supplies authentication and the database. The browser uses only the publishable/anon key. Never put a service-role or secret key in this repository.

1. Create a free project at https://supabase.com/dashboard.
2. In Authentication > Users, create your own user with your email and a strong password. Keep public sign-ups disabled.
3. Copy that user's UUID.
4. Open SQL Editor, paste `supabase-setup.sql`, replace every `YOUR_ADMIN_USER_UUID` with your UUID, and run it.
5. In Project Settings > API, copy the Project URL and publishable key (or legacy anon key). Never copy service_role/secret.
6. Edit `supabase-config.js`: add the Project URL, publishable/anon key, and your admin user's UUID.
7. In Authentication > URL Configuration, set Site URL to `https://cschaitonno.github.io`. Add `https://cschaitonno.github.io/sid_26/admin.html` to Redirect URLs if prompted.
8. Visit https://cschaitonno.github.io/sid_26/admin.html and sign in. Create posts, edit them, publish/unpublish, or delete them.

## Security model

Postgres Row Level Security is enabled. Anonymous visitors can read published posts only. Authenticated users can write only when their verified Supabase Auth UUID matches the UUID configured in the database policies. The admin page also checks that UUID, but database policies are the actual security boundary.

Do not expose a service-role/secret key. Do not enable public sign-up. If the admin account is compromised, change its password in Supabase Auth immediately.
