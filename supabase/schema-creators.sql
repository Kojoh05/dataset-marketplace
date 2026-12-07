-- KOJOH Creators: people suggest datasets, KOJOH builds and publishes them with credit.
-- Run once in the Supabase SQL editor. Safe to run again.

-- 1. Submissions from the /creators form
create table if not exists public.creator_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 80),
  email text,
  profile_url text check (profile_url is null or profile_url ~* '^https?://'),
  headline text check (headline is null or char_length(headline) <= 120),
  idea_title text not null check (char_length(btrim(idea_title)) between 4 and 120),
  domain text,
  tools text[] not null default '{}',
  description text not null check (char_length(btrim(description)) between 30 and 4000),
  data_kind text not null default 'idea_only' check (data_kind in ('idea_only', 'synthetic', 'public')),
  source_note text,
  file_path text,
  file_name text,
  rights_ok boolean not null check (rights_ok),
  card_color text not null default 'classic' check (card_color in ('classic', 'sand', 'mint', 'sky', 'rose', 'lilac', 'ink')),
  status text not null default 'submitted' check (status in ('submitted', 'selected', 'building', 'live', 'declined')),
  admin_note text,
  creator_id uuid,
  dataset_id uuid references public.datasets(id) on delete set null,
  kaggle_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists creator_submissions_status_idx on public.creator_submissions (status, created_at desc);

alter table public.creator_submissions enable row level security;
drop policy if exists "creator submit own" on public.creator_submissions;
create policy "creator submit own" on public.creator_submissions for insert to authenticated
  with check (auth.uid() = user_id and status = 'submitted' and dataset_id is null and creator_id is null and admin_note is null and kaggle_url is null);
drop policy if exists "creator read own" on public.creator_submissions;
create policy "creator read own" on public.creator_submissions for select to authenticated using (auth.uid() = user_id);
drop policy if exists "creator admin all" on public.creator_submissions;
create policy "creator admin all" on public.creator_submissions for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 2. Public creator profiles (one per person, shown on /creators and on project pages)
create table if not exists public.creators (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  slug text unique not null check (slug ~ '^[a-z0-9-]{2,60}$'),
  name text not null,
  headline text,
  profile_url text,
  avatar_url text,
  card_color text not null default 'classic' check (card_color in ('classic', 'sand', 'mint', 'sky', 'rose', 'lilac', 'ink')),
  is_featured boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.creators enable row level security;
drop policy if exists "creators public read" on public.creators;
create policy "creators public read" on public.creators for select using (true);
drop policy if exists "creators admin all" on public.creators;
create policy "creators admin all" on public.creators for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

do $$ begin
  alter table public.creator_submissions add constraint creator_submissions_creator_fk
    foreign key (creator_id) references public.creators(id) on delete set null;
exception when duplicate_object then null; end $$;

-- 3. A dataset can be credited to a creator
alter table public.datasets add column if not exists creator_id uuid references public.creators(id) on delete set null;

-- 4. Certificates get a colour theme (creator certificates use the creator's card colour)
alter table public.practice_certificates add column if not exists theme text;

-- 5. Learner counts, public but aggregated (purchases stay private)
create or replace function public.creator_stats()
returns table (creator_id uuid, datasets int, learners int)
language sql stable security definer set search_path = public as $$
  select c.id, count(distinct d.id)::int, count(p.id)::int
  from public.creators c
  left join public.datasets d on d.creator_id = c.id and d.is_published
  left join public.purchases p on p.dataset_id = d.id
  group by c.id;
$$;
create or replace function public.dataset_learners(p_slug text)
returns int language sql stable security definer set search_path = public as $$
  select count(p.id)::int from public.purchases p join public.datasets d on d.id = p.dataset_id where d.slug = p_slug;
$$;
grant execute on function public.creator_stats() to anon, authenticated;
grant execute on function public.dataset_learners(text) to anon, authenticated;

-- 6. Private bucket for sample files (10 MB each). Users write to their own folder; admins read.
insert into storage.buckets (id, name, public, file_size_limit)
values ('creator-uploads', 'creator-uploads', false, 10485760)
on conflict (id) do update set file_size_limit = 10485760;
drop policy if exists "creator upload own folder" on storage.objects;
create policy "creator upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'creator-uploads' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "creator read uploads" on storage.objects;
create policy "creator read uploads" on storage.objects for select to authenticated
  using (bucket_id = 'creator-uploads' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
