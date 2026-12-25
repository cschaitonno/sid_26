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


-- Server-side public submission protection.
-- Public clients cannot insert comments or guestbook entries directly.
drop policy if exists "Visitors can submit pending guestbook entries" on public.site_guestbook;
drop policy if exists "Public can add post comments" on public.site_post_comments;
revoke insert on table public.site_guestbook from anon, authenticated;
revoke insert on table public.site_post_comments from anon, authenticated;

-- Private rate-limit state. Only the server-side Edge Function can reach it.
create table if not exists private.public_submission_limits (
  scope_key text not null,
  window_start timestamptz not null,
  hits integer not null default 0 check (hits >= 0),
  primary key (scope_key, window_start)
);
create index if not exists public_submission_limits_window_idx
  on private.public_submission_limits (window_start);

-- Atomic fixed-window limiter. Execution is restricted to service_role.
create or replace function public.consume_public_submission_limit(
  p_scope_key text, p_limit integer, p_window_seconds integer
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_window_start timestamptz;
  v_hits integer;
begin
  if p_scope_key is null or length(p_scope_key) < 16 or length(p_scope_key) > 160
     or p_limit < 1 or p_limit > 100
     or p_window_seconds < 30 or p_window_seconds > 86400 then
    return false;
  end if;
  v_window_start := pg_catalog.to_timestamp(
    pg_catalog.floor(extract(epoch from pg_catalog.now()) / p_window_seconds) * p_window_seconds
  );
  insert into private.public_submission_limits(scope_key, window_start, hits)
  values (p_scope_key, v_window_start, 1)
  on conflict (scope_key, window_start)
  do update set hits = private.public_submission_limits.hits + 1
  returning hits into v_hits;
  if pg_catalog.random() < 0.01 then
    delete from private.public_submission_limits
    where window_start < pg_catalog.now() - interval '2 days';
  end if;
  return v_hits <= p_limit;
end;
$$;
revoke all on function public.consume_public_submission_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_public_submission_limit(text, integer, integer) to service_role;
revoke all on table private.public_submission_limits from public, anon, authenticated;

-- Public submissions are processed by the public-submissions Edge Function.
-- It validates the exact site origin, payload type/size, content lengths, published
-- article IDs, and honeypot field, then applies per-IP HMAC-keyed limits before insert.
-- Keep SUPABASE_SERVICE_ROLE_KEY exclusively in Edge Function secrets.
