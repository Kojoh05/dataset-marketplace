-- KOJOH: free participation certificates from the skill check (/skills).
-- Anyone signed in who finishes a skill check can claim one certificate per skill.
-- Taken between 30 Dec 2026 and 15 Jan 2027 it also names the KOJOH New Year Data Challenge 2027.
-- Run once in the Supabase SQL editor. Safe to run again.

create or replace function public.claim_skill_certificate(p_skill text, p_right int, p_level text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  sk text;
  names constant jsonb := '{"sql":"SQL","excel":"Excel","python":"Python","powerbi":"Power BI","stats":"Statistics"}';
  nm text;
  pr record;
  title text;
  c text;
begin
  if uid is null then raise exception 'Please sign in first.'; end if;
  sk := lower(regexp_replace(coalesce(p_skill, ''), '[^a-z]', '', 'gi'));
  if not (names ? sk) then raise exception 'Unknown skill.'; end if;
  if p_right is null or p_right < 0 or p_right > 10 then raise exception 'Bad score.'; end if;

  title := (names ->> sk) || ' Skill Check';
  if now() between '2026-12-30 00:00+05:30' and '2027-01-15 23:59:59+05:30' then
    title := title || ': KOJOH New Year Data Challenge 2027';
  end if;

  select first_name, last_name, username into pr from public.profiles where id = uid;
  nm := nullif(trim(coalesce(pr.first_name, '') || ' ' || coalesce(pr.last_name, '')), '');

  -- One certificate per skill. Taking the check again keeps the best score.
  select code into c from public.practice_certificates where user_id = uid and role = 'skill-' || sk and level = 'participation';
  if c is not null then
    update public.practice_certificates
       set score = greatest(coalesce(score, 0), p_right * 10)
     where code = c;
    return c;
  end if;

  c := 'KJ-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  insert into public.practice_certificates (code, user_id, name, role, role_title, level, status, skipped, score, issued_at)
  values (c, uid, coalesce(nm, pr.username, 'KOJOH learner'), 'skill-' || sk, title, 'participation', 'issued', false, p_right * 10, now());
  return c;
end;
$$;

revoke all on function public.claim_skill_certificate(text, int, text) from public, anon;
grant execute on function public.claim_skill_certificate(text, int, text) to authenticated;
