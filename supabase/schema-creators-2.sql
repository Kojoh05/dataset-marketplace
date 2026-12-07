-- KOJOH Creators, part 2: any card and text colour, and team feedback the creator can read.
-- Run once after schema-creators.sql. Safe to run again.

alter table public.creator_submissions drop constraint if exists creator_submissions_card_color_check;
alter table public.creators drop constraint if exists creators_card_color_check;

alter table public.creator_submissions add column if not exists card_bg text;
alter table public.creator_submissions add column if not exists card_fg text;
alter table public.creator_submissions add column if not exists feedback text;
alter table public.creators add column if not exists card_bg text;
alter table public.creators add column if not exists card_fg text;

do $$ begin
  alter table public.creator_submissions add constraint creator_submissions_colours_hex
    check ((card_bg is null or card_bg ~ '^#[0-9A-Fa-f]{6}$') and (card_fg is null or card_fg ~ '^#[0-9A-Fa-f]{6}$'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.creators add constraint creators_colours_hex
    check ((card_bg is null or card_bg ~ '^#[0-9A-Fa-f]{6}$') and (card_fg is null or card_fg ~ '^#[0-9A-Fa-f]{6}$'));
exception when duplicate_object then null; end $$;

-- creators cannot write their own feedback
drop policy if exists "creator submit own" on public.creator_submissions;
create policy "creator submit own" on public.creator_submissions for insert to authenticated
  with check (auth.uid() = user_id and status = 'submitted' and dataset_id is null and creator_id is null
              and admin_note is null and kaggle_url is null and feedback is null);
