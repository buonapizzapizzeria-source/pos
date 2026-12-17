-- Registro: il solo timbro di sincronizzazione `_u` non crea più una riga. Rollback: vault_04_rollback.sql
create or replace function bp_private.log_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare o jsonb; n jsonb; f jsonb; k text; bo jsonb := '{}'; an jsonb := '{}'; a jsonb; b jsonb; s text;
  skip text[] := array['updated_at','updated_by','updated_by_email','pz_done','k_done','route_pos','track_token','orders_count','last_order_id','last_seen'];
begin
  begin
    if tg_op <> 'INSERT' then o := to_jsonb(old); end if;
    if tg_op <> 'DELETE' then n := to_jsonb(new); end if;
    f := coalesce(n, o);
    if tg_table_name = 'bp36_data' and f->>'key' not in ('cfg','auto_settings','shop_cfg','quick_extras','giri_cfg','menu_order') then return null; end if;
    if tg_op = 'UPDATE' then
      for k in select jsonb_object_keys(n) loop
        if k = any(skip) or (o->k) is not distinct from (n->k) then continue; end if;
        a := o->k; b := n->k;
        if jsonb_typeof(a) = 'object' and jsonb_typeof(b) = 'object' then
          for s in select jsonb_object_keys(a || b) loop
            if s <> '_u' and (a->s) is distinct from (b->s) then bo := bo || jsonb_build_object(k||'.'||s, a->s); an := an || jsonb_build_object(k||'.'||s, b->s); end if;
          end loop;
        else
          bo := bo || jsonb_build_object(k, a); an := an || jsonb_build_object(k, b);
        end if;
      end loop;
      if an = '{}'::jsonb then return null; end if;
    elsif tg_op = 'INSERT' then an := jsonb_strip_nulls(n);
    else bo := jsonb_strip_nulls(o);
    end if;
    insert into bp_private.audit(email, session_id, tbl, op, row_key, label, before, after)
    values (lower(auth.jwt()->>'email'), auth.jwt()->>'session_id', tg_table_name, tg_op,
      coalesce(f->>'id', f->>'email', f->>'phone_key', f->>'name', f->>'key', f->>'day'),
      left(case tg_table_name
        when 'orders' then concat_ws(' ', '#' || coalesce(f->>'order_number', f->>'id'), f->>'customer_name')
        when 'staff_ledger' then concat_ws(' · ', f->>'worker', f->>'day')
        when 'customers' then coalesce(f->>'name', f->>'phone')
        else coalesce(f->>'name', f->>'item_name', f->>'code', f->>'email', f->>'day', f->>'key', f->>'id') end, 80),
      bp_private.short(bo), bp_private.short(an));
  exception when others then null; -- il registro non deve mai fermare il lavoro
  end;
  return null;
end $$;
