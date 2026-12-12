-- b38.175 · أوردر الأونلاين: ملاحظة لكل صنف، تليفون إجباري، منع الأوردر المكرر، والحجز مع الأوردر في نفس العملية.
-- يتنفّذ مرة واحدة بعد online_price_guard_01.sql وonline_menu_addon_01.sql.

do $m$
declare d text; a text[]; i int;
begin
  d := pg_get_functiondef('public.create_online_order(text,text,text,text,text,text,jsonb)'::regprocedure);
  if position('v_note_it' in d) > 0 then raise notice 'already applied'; return; end if;
  a := array[
    'v_menu numeric := 0;', 'v_menu numeric := 0; v_note_it text;',
    'if v_phone <> '''' and (length(v_phone) < 8 or length(v_phone) > 16) then', 'if length(v_phone) < 8 or length(v_phone) > 16 then',
    '-- riga per il calcolo promo',
    'v_note_it := left(btrim(regexp_replace(coalesce(it->>''note'', ''''), ''[\[\]()/,|]'', '' '', ''g'')), 200);
     if v_note_it <> '''' then
       if jsonb_typeof(it->''hh'') is distinct from ''array'' and array_length(v_mods, 1) is not null then
         v_nm := left(v_nm, length(v_nm) - 1) || '', Nota: '' || v_note_it || '')'';
       else
         v_nm := v_nm || '' (Nota: '' || v_note_it || '')'';
       end if;
     end if;
     -- riga per il calcolo promo'
  ];
  for i in 1..array_length(a,1) by 2 loop
    if (length(d) - length(replace(d, a[i], ''))) / length(a[i]) <> 1 then raise exception 'anchor not unique: %', a[i]; end if;
    d := replace(d, a[i], a[i+1]);
  end loop;
  execute d;
end $m$;

create table if not exists public.online_order_requests (
  rid text primary key, result json not null, created_at timestamptz not null default now());
alter table public.online_order_requests enable row level security;
revoke all on public.online_order_requests from anon, authenticated;

drop function if exists public.create_online_order_checked(text,text,text,text,text,text,jsonb,numeric);
create or replace function public.create_online_order_checked(
  p_name text, p_phone text, p_type text, p_address text, p_time text, p_notes text, p_items jsonb, p_total numeric,
  p_rid text default null, p_table int default null, p_table_at timestamptz default null)
returns json language plpgsql security definer set search_path to 'public' as $$
declare r json; t numeric;
begin
  if coalesce(p_rid, '') <> '' then
    perform pg_advisory_xact_lock(hashtext('online_rid:' || p_rid));
    select result into r from online_order_requests where rid = p_rid and created_at > now() - interval '2 hours';
    if found then return r; end if;
  end if;
  -- الحجز جوه نفس العملية: لو الأوردر فشل الحجز بيترجع
  if p_table is not null then
    perform public.create_online_reservation(p_table, p_table_at, p_name, p_phone, 2, 'Ordine online: arriva e trova tutto pronto');
  end if;
  r := public.create_online_order(p_name, p_phone, p_type, p_address, p_time, p_notes, p_items);
  select total into t from orders where id = (r->>'id')::bigint;
  if p_total is null or t > p_total + 0.01 then
    raise exception 'PRICE_CHANGED';
  end if;
  if coalesce(p_rid, '') <> '' then
    delete from online_order_requests where rid = p_rid or created_at < now() - interval '2 days';
    insert into online_order_requests (rid, result) values (p_rid, r);
  end if;
  return r;
end $$;
revoke all on function public.create_online_order_checked(text,text,text,text,text,text,jsonb,numeric,text,int,timestamptz) from public;
grant execute on function public.create_online_order_checked(text,text,text,text,text,text,jsonb,numeric,text,int,timestamptz) to anon, authenticated, service_role;
