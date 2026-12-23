-- Run once in Supabase Dashboard > SQL Editor.
-- Create your own Auth user first, then replace YOUR_ADMIN_USER_UUID below.
create table if not exists public.site_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 180),
  body text not null check (char_length(body) between 1 and 20000),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.site_posts enable row level security;
revoke all on table public.site_posts from anon, authenticated;
grant select on table public.site_posts to anon, authenticated;
grant insert, update, delete on table public.site_posts to authenticated;
drop policy if exists "Public can read published posts" on public.site_posts;
create policy "Public can read published posts" on public.site_posts for select to anon, authenticated using (published = true);
drop policy if exists "Admin can read all posts" on public.site_posts;
create policy "Admin can read all posts" on public.site_posts for select to authenticated using ((select auth.uid()) = 'YOUR_ADMIN_USER_UUID'::uuid);
drop policy if exists "Only admin can create posts" on public.site_posts;
create policy "Only admin can create posts" on public.site_posts for insert to authenticated with check ((select auth.uid()) = 'YOUR_ADMIN_USER_UUID'::uuid);
drop policy if exists "Only admin can update posts" on public.site_posts;
create policy "Only admin can update posts" on public.site_posts for update to authenticated using ((select auth.uid()) = 'YOUR_ADMIN_USER_UUID'::uuid) with check ((select auth.uid()) = 'YOUR_ADMIN_USER_UUID'::uuid);
drop policy if exists "Only admin can delete posts" on public.site_posts;
create policy "Only admin can delete posts" on public.site_posts for delete to authenticated using ((select auth.uid()) = 'YOUR_ADMIN_USER_UUID'::uuid);
create or replace function public.set_site_posts_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists site_posts_updated_at on public.site_posts;
create trigger site_posts_updated_at before update on public.site_posts for each row execute function public.set_site_posts_updated_at();