-- sala_01: أرقام النداء لوضع «الصالة / المناسبة» (b38.93). إضافة فقط: لا يمسح ولا يعدّل أي بيانات.
-- الرجوع: sql/sala_01_rollback.sql
begin;

alter table public.orders add column if not exists call_no integer;
alter table public.orders add column if not exists called_at timestamptz;
alter table public.orders add column if not exists call_count integer not null default 0;
alter table public.orders add column if not exists sala_group text;

create table if not exists public.bp_sala_counter(
  id integer primary key check (id = 1),
  last_no integer not null default 0,
  max_no integer not null default 100
);
insert into public.bp_sala_counter(id) values (1) on conflict (id) do nothing;
alter table public.bp_sala_counter enable row level security;  -- من غير سياسات: الدوال بس

-- الرقم بيتحدد جوه الإدراج نفسه، فمستحيل جهازين ياخدوا نفس الرقم.
create or replace function public.bp_sala_assign() returns trigger
language plpgsql security definer set search_path = public as $$
declare c record; n integer; i integer;
begin
  if new.call_no is not null or coalesce(new.notes,'') !~ '\[SALA( [^\]]*)?\]' then return new; end if;
  -- طلب اتحفظ أوفلاين واترفع بعدين: الزبون معاه الكود المحلي، ما ندّيهوش رقم تاني
  if new.created_at is not null and new.created_at < now() - interval '3 minutes' then return new; end if;
  begin
    select * into c from bp_sala_counter where id = 1 for update;
    n := c.last_no;
    for i in 1..c.max_no loop
      n := case when n >= c.max_no then 1 else n + 1 end;
      exit when not exists (
        select 1 from orders o where o.call_no = n
          and coalesce(o.status,'') not in ('Completato','Annullato')
          and o.created_at > now() - interval '18 hours');
    end loop;
    update bp_sala_counter set last_no = n where id = 1;
    new.call_no := n;
  exception when others then
    raise warning 'bp_sala_assign: %', sqlerrm;  -- عمره ما يوقف حفظ الطلب
  end;
  return new;
end $$;

drop trigger if exists trg_bp_sala_assign on public.orders;
create trigger trg_bp_sala_assign before insert on public.orders
  for each row execute function public.bp_sala_assign();

-- وقت النداء بيتسجّل من أي مكان اتغيرت منه الحالة (لوحة الصالة أو المطبخ).
create or replace function public.bp_sala_called() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.status = 'Pronto' and old.status is distinct from 'Pronto' then
    new.called_at := now(); new.call_count := coalesce(old.call_count,0) + 1;
  elsif new.status is distinct from 'Pronto' and new.status is distinct from 'Completato' then
    new.called_at := null;
  end if;
  return new;
end $$;

drop trigger if exists trg_bp_sala_called on public.orders;
create trigger trg_bp_sala_called before update of status on public.orders
  for each row execute function public.bp_sala_called();

-- شاشة التلفزيون (من غير دخول): أرقام وحالات وأصناف بس. لا أسماء ولا تليفونات ولا ملاحظات.
create or replace function public.bp_sala_board() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(x order by x.id), '[]'::json) from (
    select o.id,
      coalesce(o.call_no::text, substring(o.notes from '\[SALA ([A-Z][0-9]+)\]')) as n,
      o.status as st, o.call_count as calls,
      case when o.called_at is null then null else floor(extract(epoch from now() - o.called_at))::int end as ago,
      o.sala_group as grp,
      (select coalesce(json_agg(json_build_object('q', i.quantity, 'n', i.product_name, 's', i.size) order by i.id), '[]'::json)
         from order_items i where i.order_id = o.id and coalesce(i.size,'') <> 'Servizio') as items
    from orders o
    where (o.call_no is not null or o.notes ~ '\[SALA [A-Z][0-9]+\]')
      and o.created_at > now() - interval '18 hours'
      and coalesce(o.status,'') not in ('Completato','Annullato')
  ) x
$$;

-- صفحة التتبع: رقم النداء لصاحب التوكن بس.
create or replace function public.bp_sala_track(p_token text) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('n', coalesce(o.call_no::text, substring(o.notes from '\[SALA ([A-Z][0-9]+)\]')),
                           'paid', coalesce(o.notes,'') like '%PAGATO]%')
  from orders o
  where o.track_token = p_token and length(p_token) >= 12
    and (o.call_no is not null or o.notes ~ '\[SALA [A-Z][0-9]+\]')
  limit 1
$$;

-- أقصى رقم (للموظفين بس).
create or replace function public.bp_sala_set_max(p_max integer) returns integer
language plpgsql security definer set search_path = public as $$
declare m integer;
begin
  if not coalesce(public.bp_is_staff(), false) then raise exception 'solo staff'; end if;
  update bp_sala_counter set max_no = least(999, greatest(20, coalesce(p_max,100))) where id = 1 returning max_no into m;
  return m;
end $$;

revoke all on function public.bp_sala_assign() from public, anon, authenticated;
revoke all on function public.bp_sala_set_max(integer) from public, anon;
grant execute on function public.bp_sala_set_max(integer) to authenticated;
grant execute on function public.bp_sala_board() to anon, authenticated;
grant execute on function public.bp_sala_track(text) to anon, authenticated;

commit;
