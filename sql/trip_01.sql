-- b38.519 · رقم الرحلة ووقت الخروج والتسليم
-- عمودين وقت ورقم رحلة على orders، وtrigger بيملاهم لوحده لما الحالة تتغيّر. مفيش أوردر قديم بيتلمس.
begin;
create sequence if not exists public.bp_trip_seq;
alter table public.orders
  add column if not exists trip_no integer,
  add column if not exists out_at timestamptz,
  add column if not exists done_at timestamptz;

create or replace function public.bp_trip_stamp() returns trigger
language plpgsql security definer set search_path to 'public' as $$
declare v integer;
begin
  if new.status is distinct from old.status then
    if new.status = 'In consegna' then
      new.out_at := now(); new.done_at := null;
      if coalesce(new.route_driver, '') <> '' then
        perform pg_advisory_xact_lock(hashtext('bp_trip:' || lower(new.route_driver)));
        -- نفس السواق خرج من أقل من 10 دقايق ولسه معاه أوردر = نفس الرحلة
        select o.trip_no into v from orders o
         where lower(o.route_driver) = lower(new.route_driver) and o.status = 'In consegna'
           and o.id <> new.id and o.trip_no is not null and o.out_at > now() - interval '10 minutes'
         order by o.out_at desc limit 1;
        new.trip_no := coalesce(v, nextval('bp_trip_seq')::integer);
      else new.trip_no := null;
      end if;
    elsif old.status = 'In consegna' and new.status = 'Completato' then
      new.done_at := now();
    elsif old.status = 'In consegna' and new.status in ('Nuovo','In preparazione','Pronto') then
      new.trip_no := null; new.out_at := null; new.done_at := null;  -- رجّعناه، ما خرجش
    end if;
  end if;
  return new;
end $$;
revoke all on function public.bp_trip_stamp() from public, anon, authenticated;
drop trigger if exists trg_zz_bp_trip on public.orders;
create trigger trg_zz_bp_trip before update of status on public.orders
  for each row execute function public.bp_trip_stamp();
create index if not exists orders_trip_no_idx on public.orders (trip_no) where trip_no is not null;
commit;
