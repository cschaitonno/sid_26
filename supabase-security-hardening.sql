-- Security hardening for public engagement endpoints.
-- Applied to Supabase project mhnyhiojrbdsckzvbarz.

-- Reactions are read-only until the app uses a server-verifiable visitor identity.
drop policy if exists "Visitors can remove own reaction" on public.site_post_reactions;
drop policy if exists "Visitors can add own reaction" on public.site_post_reactions;
revoke all on table public.site_post_reactions from anon, authenticated, public;
grant select on table public.site_post_reactions to anon, authenticated;

-- Views are read-only; the SECURITY DEFINER RPC accepted caller-forged visitor IDs.
revoke all on table public.site_post_views from anon, authenticated, public;
grant select on table public.site_post_views to anon, authenticated;
revoke all on function public.record_site_post_view(uuid, text) from public, anon, authenticated;
drop function if exists public.record_site_post_view(uuid, text);

-- Comments remain public-submittable, but not public-editable or deletable.
revoke all on table public.site_post_comments from anon, authenticated, public;
grant select, insert on table public.site_post_comments to anon, authenticated;

-- Guestbook visitors can submit pending entries; existing RLS controls status and owner moderation.
revoke all on table public.site_guestbook from anon, authenticated, public;
grant select, insert on table public.site_guestbook to anon, authenticated;
grant update, delete on table public.site_guestbook to authenticated;

-- Replies are publicly readable only when published; mutation remains admin-only via RLS.
revoke all on table public.site_guestbook_replies from anon, authenticated, public;
grant select on table public.site_guestbook_replies to anon, authenticated;
grant insert, update, delete on table public.site_guestbook_replies to authenticated;

-- Notifications: admin may read and update only read_at.
revoke all on table public.site_notifications from anon, authenticated, public;
grant select on table public.site_notifications to authenticated;
grant update (read_at) on table public.site_notifications to authenticated;

revoke create on schema public from anon, authenticated;
