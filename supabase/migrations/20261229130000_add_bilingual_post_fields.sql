alter table public.site_posts
  add column if not exists title_bn text,
  add column if not exists body_bn text;
