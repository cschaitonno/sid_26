-- Siddharth personal website: secure shared content
-- Admin authorization uses the verified Supabase Auth email claim.
-- Only cschaitonno2006@gmail.com can write. Public visitors are read-only.

create table if not exists public.site_profile (
  id integer primary key check (id = 1),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table if not exists public.site_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 140),
  body text not null check (char_length(body) between 1 and 12000),
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
insert into public.site_profile (id, content)
values (1, '{
  "intro":"I''m Siddharth. I''m learning to think clearly, build useful skills, and turn curiosity into work that matters. This is my corner of the internet: a record of questions, experiments, ideas, and progress.",
  "motto":"“Hope for the best. Prepare for the worst.”",
  "about1":"I don''t want to accept an idea simply because it is popular, old, or confidently presented. I care about evidence, clear reasoning, and the freedom to revise my views when better arguments appear.",
  "about2":"My interests move between business, technology, philosophy, and human behaviour. They may look like separate subjects, but I see a common thread: understanding how the world works, then using that understanding to make better decisions.",
  "quote":"“Independence is the ultimate purpose of a being.”",
  "about3":"I am still learning, still changing my mind, and still building the foundations. This site is meant to show the process honestly, not pretend the destination has already been reached.",
  "contact":"Public contact and social links will be added here when I have chosen the profiles I want to share. This website is intentionally a public introduction, not a dump of private conversations or personal details."
}'::jsonb)
on conflict (id) do nothing;

alter table public.site_profile enable row level security;
alter table public.site_posts enable row level security;
revoke all on public.site_profile from anon, authenticated;
revoke all on public.site_posts from anon, authenticated;
grant select on public.site_profile to anon, authenticated;
grant update on public.site_profile to authenticated;
grant select on public.site_posts to anon, authenticated;
grant insert, update, delete on public.site_posts to authenticated;

drop policy if exists "Public can read profile" on public.site_profile;
create policy "Public can read profile" on public.site_profile for select to anon, authenticated using (true);
drop policy if exists "Only site owner can update profile" on public.site_profile;
create policy "Only site owner can update profile" on public.site_profile for update to authenticated
using ((select lower(auth.jwt()->>'email')) = 'cschaitonno2006@gmail.com')
with check ((select lower(auth.jwt()->>'email')) = 'cschaitonno2006@gmail.com');

drop policy if exists "Public can read published posts" on public.site_posts;
drop policy if exists "Admin can read all posts" on public.site_posts;
drop policy if exists "Public and admin can read posts" on public.site_posts;
create policy "Public and admin can read posts" on public.site_posts for select to anon, authenticated
using (published = true or (select lower(auth.jwt()->>'email')) = 'cschaitonno2006@gmail.com');
drop policy if exists "Only admin can create posts" on public.site_posts;
create policy "Only admin can create posts" on public.site_posts for insert to authenticated
with check ((select lower(auth.jwt()->>'email')) = 'cschaitonno2006@gmail.com');
drop policy if exists "Only admin can update posts" on public.site_posts;
create policy "Only admin can update posts" on public.site_posts for update to authenticated
using ((select lower(auth.jwt()->>'email')) = 'cschaitonno2006@gmail.com')
with check ((select lower(auth.jwt()->>'email')) = 'cschaitonno2006@gmail.com');
drop policy if exists "Only admin can delete posts" on public.site_posts;
create policy "Only admin can delete posts" on public.site_posts for delete to authenticated
using ((select lower(auth.jwt()->>'email')) = 'cschaitonno2006@gmail.com');

create or replace function public.set_site_updated_at()
returns trigger language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;
drop trigger if exists site_profile_updated_at on public.site_profile;
create trigger site_profile_updated_at before update on public.site_profile for each row execute function public.set_site_updated_at();
drop trigger if exists site_posts_updated_at on public.site_posts;
create trigger site_posts_updated_at before update on public.site_posts for each row execute function public.set_site_updated_at();
