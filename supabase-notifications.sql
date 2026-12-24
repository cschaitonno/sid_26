-- Private owner notifications for Siddharth's personal website.
-- Applied to Supabase project mhnyhiojrbdsckzvbarz.
-- Notifications are created automatically for new comments, reactions and guestbook messages.
-- Only the verified site-owner account can read or mark notifications as read.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists public.site_notifications (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('comment','reaction','guestbook')),
  title text not null,
  message text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

alter table public.site_notifications enable row level security;
revoke all on public.site_notifications from anon, authenticated;
grant select, update on public.site_notifications to authenticated;

drop policy if exists "Only site owner can read notifications" on public.site_notifications;
create policy "Only site owner can read notifications"
on public.site_notifications for select to authenticated
using ((select lower(auth.jwt()->>'email')) = 'cschaitonno2006@gmail.com');

drop policy if exists "Only site owner can mark notifications read" on public.site_notifications;
create policy "Only site owner can mark notifications read"
on public.site_notifications for update to authenticated
using ((select lower(auth.jwt()->>'email')) = 'cschaitonno2006@gmail.com')
with check ((select lower(auth.jwt()->>'email')) = 'cschaitonno2006@gmail.com');

create or replace function private.capture_site_engagement()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_data jsonb := pg_catalog.to_jsonb(new);
  v_post_id uuid;
  v_post_title text;
  v_name text;
  v_message text;
  v_type text;
  v_title text;
begin
  if tg_table_name = 'site_post_comments' then
    v_type := 'comment';
    v_post_id := (v_data->>'post_id')::uuid;
    v_name := coalesce(nullif(v_data->>'display_name',''),'Guest');
    v_message := coalesce(v_data->>'body','');
    select p.title into v_post_title from public.site_posts p where p.id = v_post_id;
    v_title := 'New comment on ' || coalesce(v_post_title,'your journal');
  elsif tg_table_name = 'site_post_reactions' then
    v_type := 'reaction';
    v_post_id := (v_data->>'post_id')::uuid;
    v_name := 'A visitor';
    v_message := 'Someone reacted to your article.';
    select p.title into v_post_title from public.site_posts p where p.id = v_post_id;
    v_title := 'New reaction on ' || coalesce(v_post_title,'your journal');
  elsif tg_table_name = 'site_guestbook' then
    v_type := 'guestbook';
    v_name := coalesce(nullif(v_data->>'display_name',''),'A visitor');
    v_message := coalesce(v_data->>'message','');
    v_title := 'New guestbook message';
  else
    return new;
  end if;

  insert into public.site_notifications (event_type,title,message,metadata)
  values (
    v_type,
    v_title,
    case when v_type = 'reaction' then v_message else v_name || ': ' || v_message end,
    pg_catalog.jsonb_build_object(
      'post_id', v_post_id,
      'post_title', v_post_title,
      'source_table', tg_table_name,
      'source_id', v_data->>'id'
    )
  );
  return new;
end;
$$;

revoke all on function private.capture_site_engagement() from public, anon, authenticated;

drop trigger if exists notify_site_comment on public.site_post_comments;
create trigger notify_site_comment
after insert on public.site_post_comments
for each row execute function private.capture_site_engagement();

drop trigger if exists notify_site_reaction on public.site_post_reactions;
create trigger notify_site_reaction
after insert on public.site_post_reactions
for each row execute function private.capture_site_engagement();

drop trigger if exists notify_site_guestbook on public.site_guestbook;
create trigger notify_site_guestbook
after insert on public.site_guestbook
for each row execute function private.capture_site_engagement();

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'site_notifications'
  ) then
    alter publication supabase_realtime add table public.site_notifications;
  end if;
end $$;
