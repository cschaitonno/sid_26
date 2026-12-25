
-- Security hardening for public engagement endpoints.
-- Public visitors may read and submit comments/reactions, but cannot edit or delete other visitors' records.

drop policy if exists "Visitors can remove own reaction" on public.site_post_reactions;
revoke all on table public.site_post_reactions from anon, authenticated, public;
grant select, insert on table public.site_post_reactions to anon, authenticated;

revoke all on table public.site_post_views from anon, authenticated, public;
grant select on table public.site_post_views to anon, authenticated;

revoke all on function public.record_site_post_view(uuid, text) from public, anon, authenticated;
drop function if exists public.record_site_post_view(uuid, text);

revoke all on table public.site_post_comments from anon, authenticated, public;
grant select, insert on table public.site_post_comments to anon, authenticated;

revoke all on table public.site_guestbook from anon, authenticated, public;
grant select, insert on table public.site_guestbook to anon, authenticated;
grant update, delete on table public.site_guestbook to authenticated;

revoke all on table public.site_guestbook_replies from anon, authenticated, public;
grant select on table public.site_guestbook_replies to anon, authenticated;
grant insert, update, delete on table public.site_guestbook_replies to authenticated;

revoke all on table public.site_notifications from anon, authenticated, public;
grant select on table public.site_notifications to authenticated;
grant update (read_at) on table public.site_notifications to authenticated;

revoke create on schema public from anon, authenticated;
