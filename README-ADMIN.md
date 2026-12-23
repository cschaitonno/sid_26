# Siddharth's personal website

The site is a static website hosted from this repository. Supabase provides shared content storage and email/password authentication. Public visitors can read the profile and published journal entries. Only the verified administrator email configured in the SQL policies can change content.

## Supabase project

- Project: `siddharth-personal-website`
- Region: Singapore (`ap-southeast-1`)
- Project URL: `https://mhnyhiojrbdsckzvbarz.supabase.co`
- Browser key: Supabase publishable key, stored in `supabase-config.js` (public by design)
- Admin email: `cschaitonno2006@gmail.com`

## Admin sign-in

1. Open Supabase Dashboard → Authentication → Users.
2. Create a user for the configured administrator email and set a strong password. Confirm the email if prompted.
3. Open `https://cschaitonno.github.io/sid_26/admin.html` and sign in with that email and password.

The administrator email is checked in the UI and independently enforced by database Row Level Security using the verified JWT email claim. A hidden admin page is not the security boundary. Do not put a service-role key, secret key, database password, or login password in this repository. Public sign-ups may remain available without granting write access to other accounts.

## Content

- Profile fields are stored in `site_profile`.
- Journal entries are stored in `site_posts`; only published entries are visible publicly.
- Visitors have read-only access. Only the configured administrator can insert, update, or delete content.

The full repeatable schema and policies are in `supabase-setup.sql`.
