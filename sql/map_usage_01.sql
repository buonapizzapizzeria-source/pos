-- b38.403: عدّاد استهلاك Mapbox (فتحات الخريطة + طلبات Directions) عشان تنبيه الحد المجاني
create table if not exists public.map_usage(
  day  date not null,
  kind text not null check (kind in ('load','dir')),
  n    integer not null default 0,
  primary key (day, kind)
);
alter table public.map_usage enable row level security;   -- من غير policies: الوصول بالدوال بس

create or replace function public.bump_map_usage(p_kind text)
returns void language sql security definer set search_path = public as $$
  insert into public.map_usage(day, kind, n)
  values (current_date, case when p_kind = 'dir' then 'dir' else 'load' end, 1)
  on conflict (day, kind) do update set n = public.map_usage.n + 1
$$;

create or replace function public.get_map_usage()
returns table(kind text, n bigint) language sql security definer set search_path = public as $$
  select kind, coalesce(sum(n),0)::bigint from public.map_usage
  where day >= date_trunc('month', current_date)::date group by kind
$$;

revoke all on function public.bump_map_usage(text) from public;
revoke all on function public.get_map_usage() from public;
grant execute on function public.bump_map_usage(text) to anon, authenticated;
grant execute on function public.get_map_usage() to authenticated;
