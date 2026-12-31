-- KOJOH: visitor counts for Admin > Traffic. Run once in the Supabase SQL editor. Safe to run again.
-- Only counts are kept: no names, no IP addresses, no history of what one person did.

create table if not exists public.traffic_hourly (
  hour timestamptz not null,          -- start of the hour, Indian time
  dim  text not null,                 -- visits, views, peak, source, page, landing, device, step
  key  text not null,
  n    int  not null default 0,
  primary key (hour, dim, key)
);
create index if not exists traffic_hourly_dim_idx on public.traffic_hourly (dim, hour);

-- Who is on the site right now: a random id for each visit and the last time it was seen. Cleared after two hours.
create table if not exists public.traffic_live (
  sid     text primary key,
  seen_at timestamptz not null default now()
);
create index if not exists traffic_live_seen_idx on public.traffic_live (seen_at);

alter table public.traffic_hourly enable row level security;
alter table public.traffic_live   enable row level security;
revoke all on public.traffic_hourly, public.traffic_live from anon, authenticated;

create or replace function public.track(p_sid text, p_kind text, p_path text default null, p_src text default null, p_dev text default null)
returns void language plpgsql security definer set search_path = public as $fn$
declare
  h timestamptz := date_trunc('hour', now(), 'Asia/Kolkata');
  v_last timestamptz; v_new boolean := false; v_online int; v_path text; v_src text; v_n int;
begin
  if p_sid is null or p_sid !~ '^[a-z0-9]{16,40}$' or p_kind not in ('view', 'ping', 'step') then return; end if;

  -- A flood of made-up visits stops counting instead of filling the table.
  select n into v_n from traffic_hourly where hour = h and dim = 'visits' and key = 'all';
  if coalesce(v_n, 0) > 20000 then return; end if;

  select seen_at into v_last from traffic_live where sid = p_sid;
  v_new := v_last is null or v_last < now() - interval '30 minutes';
  insert into traffic_live (sid, seen_at) values (p_sid, now()) on conflict (sid) do update set seen_at = now();

  if p_kind = 'view' then
    v_path := left(lower(coalesce(p_path, '/')), 90);
    if v_path !~ '^/[a-z0-9/_-]*$' then v_path := '/other'; end if;
    if not exists (select 1 from traffic_hourly where hour = h and dim = 'page' and key = v_path) then
      select count(*) into v_n from traffic_hourly where hour = h and dim = 'page';
      if v_n > 300 then v_path := '/other'; end if;
    end if;
    insert into traffic_hourly values (h, 'views', 'all', 1), (h, 'page', v_path, 1)
      on conflict (hour, dim, key) do update set n = traffic_hourly.n + 1;
    if v_new then
      v_src := left(coalesce(nullif(p_src, ''), 'Direct'), 40);
      if v_src !~ '^[A-Za-z0-9][A-Za-z0-9 ._-]*$' then v_src := 'Other'; end if;
      if not exists (select 1 from traffic_hourly where hour = h and dim = 'source' and key = v_src) then
        select count(*) into v_n from traffic_hourly where hour = h and dim = 'source';
        if v_n > 60 then v_src := 'Other'; end if;
      end if;
      insert into traffic_hourly values (h, 'visits', 'all', 1), (h, 'source', v_src, 1),
        (h, 'landing', v_src || ' > ' || v_path, 1),      -- the first page of the visit, by source
        (h, 'device', case when p_dev in ('Phone', 'Tablet', 'Computer') then p_dev else 'Computer' end, 1)
        on conflict (hour, dim, key) do update set n = traffic_hourly.n + 1;
      delete from traffic_live where seen_at < now() - interval '2 hours';
    end if;
  elsif p_kind = 'step' then
    if p_path not in ('project', 'unlock', 'pay_open', 'paid', 'free_unlock') then return; end if;
    insert into traffic_hourly values (h, 'step', p_path, 1)
      on conflict (hour, dim, key) do update set n = traffic_hourly.n + 1;
  end if;

  -- The most people online at once in this hour.
  select count(*) into v_online from traffic_live where seen_at > now() - interval '2 minutes';
  insert into traffic_hourly values (h, 'peak', 'all', v_online)
    on conflict (hour, dim, key) do update set n = excluded.n where excluded.n > traffic_hourly.n;
end;
$fn$;
revoke all on function public.track(text, text, text, text, text) from public;
grant execute on function public.track(text, text, text, text, text) to anon, authenticated;

create or replace function public.traffic_report(p_days int default 7)
returns jsonb language plpgsql stable security definer set search_path = public as $fn$
declare
  d int := least(greatest(coalesce(p_days, 7), 1), 365);
  f timestamptz := date_trunc('day', now(), 'Asia/Kolkata') - make_interval(days => d - 1);
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  return jsonb_build_object(
    'online',  (select count(*) from traffic_live where seen_at > now() - interval '2 minutes'),
    'from',    f,
    'started', (select min(hour) from traffic_hourly),
    'prev',    (select coalesce(sum(n), 0) from traffic_hourly where dim = 'visits' and hour >= f - make_interval(days => d) and hour < now() - make_interval(days => d)),
    'hours',   (select coalesce(jsonb_agg(jsonb_build_object('h', hour, 'v', v, 'p', p) order by hour), '[]'::jsonb) from (
                  select hour, coalesce(sum(n) filter (where dim = 'visits'), 0) v, coalesce(max(n) filter (where dim = 'peak'), 0) p
                  from traffic_hourly where hour >= f and dim in ('visits', 'peak') group by hour) x),
    'totals',  (select coalesce(jsonb_agg(jsonb_build_object('dim', dim, 'key', key, 'n', n) order by n desc), '[]'::jsonb) from (
                  select dim, key, sum(n) n, row_number() over (partition by dim order by sum(n) desc) r
                  from traffic_hourly where hour >= f and dim <> 'peak' group by dim, key) y where r <= 40)
  );
end;
$fn$;
revoke all on function public.traffic_report(int) from public, anon;
grant execute on function public.traffic_report(int) to authenticated;

select 'Traffic counting is ready' as result;
