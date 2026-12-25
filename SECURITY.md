# Website security controls

This repository uses GitHub Pages for the static frontend and Supabase for data and authentication.

## Implemented controls

- Public guestbook and comment writes go through the Supabase Edge Function `public-submissions`.
- Direct `INSERT` grants and public insert RLS policies are removed from `site_guestbook` and `site_post_comments`.
- The Edge Function validates the allowed browser origin, HTTP method, JSON content type, request size, input types, string lengths, and published post ID.
- A server-side honeypot silently discards automated submissions.
- A database-backed atomic fixed-window limiter allows at most 4 guestbook submissions per IP per hour and 6 comments per IP per 10 minutes.
- IP identifiers are HMAC-SHA256 keyed with the server-only service-role key before storage. Raw IP addresses are not stored in the limiter table.
- The limiter table is in the non-exposed `private` schema. Its RPC is executable only by `service_role`.
- The Edge Function uses the service-role key only on the server. Never copy it into `site-config.js`, HTML, or browser JavaScript.
- Guestbook entries remain pending until approved. Comment and guestbook text is rendered with DOM `textContent`, not HTML injection.
- Existing admin operations remain guarded by Supabase Auth and row-level security. The admin email check in browser code is only a user-interface check; database RLS is the actual authorization boundary.
- Public reactions and view writes remain disabled until visitor identity can be verified server-side.

## Rate limits

| Endpoint | Limit |
| --- | --- |
| Guestbook | 4 submissions / IP / hour |
| Article comments | 6 submissions / IP / 10 minutes |

These limits are abuse friction, not a guarantee against distributed attacks. A botnet, proxy pool, or attacker able to rotate source IPs can evade per-IP limits.

## Remaining hardening tasks

1. Enable leaked-password protection in Supabase Auth if the project plan supports it.
2. Enable MFA for the site-owner account and use a unique password stored in a password manager.
3. Add Cloudflare Turnstile verification to the submission function. This requires a Turnstile site key in the frontend and a secret stored in Supabase Edge Function secrets. Do not put the secret in this repository.
4. Add a CDN/WAF in front of a custom domain if stronger network-level bot filtering and request throttling are required. GitHub Pages alone does not provide configurable response security headers or a WAF.
5. Run external HTTP tests after GitHub Pages finishes deploying. The database permissions and rate limiter were verified, but this change has not been subjected to a full distributed or load test.

## Verification performed

- Confirmed `anon` and `authenticated` cannot insert into either public submission table.
- Confirmed neither public role can execute the rate-limit RPC; `service_role` can.
- Confirmed RLS remains enabled on both submission tables.
- Exercised the limiter: first two attempts passed and the third was rejected at a test limit of two.
- Supabase security advisor currently reports leaked-password protection disabled as the remaining security finding.
