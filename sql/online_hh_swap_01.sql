-- b38.368: create_online_order accetta part->'sw' [{o,i}] per ogni parte di una pizza a gusti (1:1, validato dal server). Il resto e' identico.
CREATE OR REPLACE FUNCTION public.create_online_order(p_name text, p_phone text, p_type text, p_address text, p_time text, p_notes text, p_items jsonb)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
cfg jsonb; gcfg jsonb; ol jsonb; ex jsonb; v_open text; v_close text; v_now text;
v_fee numeric := 0; v_min numeric; v_total numeric := 0; v_free_from numeric := 10; v_dfee numeric := 2;
v_name text; v_phone text; v_time text; v_notes text; v_addr text;
it jsonb; part jsonb; m record; v_qty int; v_size text; v_baby boolean := false; v_price numeric;
v_lines jsonb := '[]'::jsonb; ln jsonb; v_oid bigint; v_tok text;
v_rem text[]; v_add text[]; v_mods text[]; v_extra numeric; v_nm text; a text;
v_kind text; v_p numeric;
v_cnt int; v_mode text; v_fr text; v_mt text; v_rule text; v_fx numeric; v_sup numeric;
v_sum numeric; v_max numeric; v_base numeric; v_parts text[];
v_gift int := 0; loy jsonb; v_menu numeric := 0; v_note_it text;
v_pl jsonb := '[]'::jsonb; v_pg jsonb := '[]'::jsonb; v_pr jsonb; v_disc numeric := 0; gl jsonb;
v_free text[] := '{}'; v_swj jsonb; v_so text; v_si text; v_off jsonb;
begin
select data->'cfg' into cfg from bp36_data where key = 'auto_settings';
select data into gcfg from bp36_data where key = 'cfg';
select data into ex from extras_config where id = 2;
select data->'off' into v_off from bp36_data where key = 'ing_off';
ol := coalesce(cfg->'online', '{}'::jsonb);
if not coalesce((ol->>'on')::boolean, false) then raise exception 'ONLINE_OFF'; end if;
v_open := coalesce(ol->>'open','11:00'); v_close := coalesce(ol->>'close','23:00');
v_now := to_char(now() at time zone 'Europe/Rome','HH24:MI');
if (v_close > v_open and (v_now < v_open or v_now >= v_close)) or (v_close <= v_open and v_now < v_open and v_now >= v_close) then raise exception 'CLOSED'; end if;
v_name := left(trim(coalesce(p_name,'')), 60);
v_phone := regexp_replace(coalesce(p_phone,''), '[^0-9+]', '', 'g');
if length(v_name) < 2 then raise exception 'BAD_NAME'; end if;
if p_type not in ('Consegna','Asporto') then raise exception 'BAD_TYPE'; end if;
if length(v_phone) < 8 or length(v_phone) > 16 then raise exception 'BAD_PHONE'; end if;
if p_type = 'Consegna' and v_phone = '' then raise exception 'BAD_PHONE'; end if;
v_addr := left(trim(coalesce(p_address,'')), 200);
if p_type = 'Consegna' and length(v_addr) < 5 then raise exception 'BAD_ADDRESS'; end if;
if p_type = 'Asporto' then v_addr := null; end if;
v_time := case when p_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then p_time else 'Prima possibile' end;
v_notes := left(replace(replace(trim(coalesce(p_notes,'')), '[', '('), ']', ')'), 300);
if p_items is null or jsonb_typeof(p_items) <> 'array'
or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 30 then
raise exception 'BAD_ITEMS';
end if;
if (v_phone <> '' and (select count(*) from orders where source = 'online' and phone = v_phone
and created_at > now() - interval '15 minutes') >= 3)
or (select count(*) from orders where source = 'online' and online_pending
and created_at > now() - interval '10 minutes') >= 40 then
raise exception 'RATE';
end if;
for it in select * from jsonb_array_elements(p_items) loop
-- ===== regalo fedeltà: prezzo 0, validato dal server =====
if coalesce(it->>'gift', '') = 'true' then
if p_type <> 'Asporto' or v_phone = '' then raise exception 'GIFT_NOT_ALLOWED'; end if;
if loy is null then
perform pg_advisory_xact_lock(hashtext('loyalty:' || public.bp_phone_key(v_phone)));
loy := public.bp_loyalty_calc(v_phone);
end if;
select * into m from menu where id::text = (it->>'id') and coalesce(active, true) limit 1;
if not found then raise exception 'BAD_ITEM'; end if;
if not exists (select 1 from jsonb_array_elements(coalesce(loy->'gifts', '[]'::jsonb)) g
where g->>'id' = m.id::text) then
raise exception 'BAD_ITEM';
end if;
v_gift := v_gift + 1; -- un regalo per riga, quantità sempre 1
v_lines := v_lines || jsonb_build_object('name', m.name || ' (Regalo fedeltà)', 'size', 'Normale', 'qty', 1, 'price', 0);
continue;
end if;
-- ===== regalo promo «sopra una soglia»: lo validiamo dopo il calcolo dei totali =====
if coalesce(it->>'pgift', '') <> '' then
v_pg := v_pg || jsonb_build_object('promo', it->>'pgift', 'id', it->>'id');
continue;
end if;
v_qty := coalesce((it->>'qty')::int, 0);
v_size := case when it->>'size' = 'Maxi' then 'Maxi' else 'Normale' end;
-- b38.352: Baby = stesso prezzo e ingredienti del Normale, riga separata (size 'Baby')
v_baby := coalesce(it->>'size', '') = 'Baby';
if v_qty < 1 or v_qty > 20 then raise exception 'BAD_ITEMS'; end if;
v_extra := 0; v_menu := 0;
if jsonb_typeof(it->'hh') = 'array' then
-- ===== pizza a gusti: it->'hh' = [{id, rem[], add[]}, ...] =====
v_cnt := jsonb_array_length(it->'hh');
if v_cnt < 2 or v_cnt > 4 then raise exception 'BAD_ITEMS'; end if;
v_mode := case v_cnt when 2 then 'mm' when 3 then 'g3' else 'g4' end;
v_fr := case v_cnt when 2 then '½' when 3 then '⅓' else '¼' end;
v_mt := case v_cnt when 2 then 'metà metà' when 3 then '3 gusti' else '4 gusti' end;
v_rule := coalesce(gcfg->'gusti'->'rule'->>v_mode, 'avg');
v_fx := coalesce((gcfg->'gusti'->'fixed'->v_mode->>v_size)::numeric, 0);
v_sup := coalesce((gcfg->'gusti'->'sup'->v_mode->>v_size)::numeric, 1);
v_sum := 0; v_max := 0; v_parts := '{}';
for part in select * from jsonb_array_elements(it->'hh') loop
select * into m from menu where id::text = (part->>'id') and coalesce(active, true) limit 1;
if not found then raise exception 'BAD_ITEM'; end if;
v_price := case when v_size = 'Maxi' then m.price_maxi else m.price_normal end;
if v_price is null or v_price <= 0 then raise exception 'BAD_ITEM'; end if;
v_kind := public.bp_item_kind(m.category, m.name);
if v_kind <> 'pizza' then raise exception 'BAD_ITEM'; end if;
v_rem := public.bp_clean_list(part->'rem');
v_add := public.bp_clean_list(part->'add');
-- b38.368: sostituzione GRATIS 1:1 di un ingrediente esaurito anche in ogni parte della pizza a gusti (stesse regole della pizza normale)
v_free := '{}';
if jsonb_typeof(part->'sw') = 'array' then
for v_swj in select * from jsonb_array_elements(part->'sw') loop
v_so := lower(regexp_replace(coalesce(v_swj->>'o',''), '[^a-zA-Z0-9]', '', 'g'));
v_si := lower(regexp_replace(coalesce(v_swj->>'i',''), '[^a-zA-Z0-9]', '', 'g'));
if v_so = '' or v_si = '' or v_so = v_si then continue; end if;
if exists (select 1 from jsonb_each(coalesce(v_off, '{}'::jsonb)) e where e.key !~ '^p:' and lower(regexp_replace(e.key, '[^a-zA-Z0-9]', '', 'g')) = v_so)
and not exists (select 1 from jsonb_each(coalesce(v_off, '{}'::jsonb)) e where e.key !~ '^p:' and lower(regexp_replace(e.key, '[^a-zA-Z0-9]', '', 'g')) = v_si)
and exists (select 1 from unnest(v_rem) x where lower(regexp_replace(x, '[^a-zA-Z0-9]', '', 'g')) = v_so)
and exists (select 1 from unnest(v_add) x where lower(regexp_replace(x, '[^a-zA-Z0-9]', '', 'g')) = v_si)
and not (v_si = any(v_free))
and exists (select 1 from unnest(regexp_split_to_array(coalesce(m.description, ''), '[,;·•+]+')) x where lower(regexp_replace(x, '[^a-zA-Z0-9]', '', 'g')) = v_so)
then v_free := v_free || v_si; end if;
end loop;
end if;
v_mods := '{}';
foreach a in array v_rem loop v_mods := v_mods || ('senza ' || a); end loop;
foreach a in array v_add loop
v_mods := v_mods || ('+' || a);
v_extra := v_extra + case when lower(regexp_replace(a, '[^a-zA-Z0-9]', '', 'g')) = any(v_free) then 0 else public.bp_extra_price(ex, v_kind, a) end;
end loop;
v_sum := v_sum + v_price; v_max := greatest(v_max, v_price);
v_parts := v_parts || (v_fr || ' ' || m.name ||
case when array_length(v_mods, 1) is not null then ' [' || array_to_string(v_mods, ', ') || ']' else '' end);
end loop;
v_base := case when v_rule = 'fixed' and v_fx > 0 then v_fx
when v_rule = 'avg' then v_sum / v_cnt
else v_max end;
v_price := round(v_base + v_sup, 2);
v_nm := 'Pizza ' || v_mt || ': ' || array_to_string(v_parts, ' / ');
else
-- ===== prodotto normale (come prima) =====
select * into m from menu where id::text = (it->>'id') and coalesce(active, true) limit 1;
if not found then raise exception 'BAD_ITEM'; end if;
v_price := case when v_size = 'Maxi' then m.price_maxi else m.price_normal end;
if v_price is null or v_price <= 0 then raise exception 'BAD_ITEM'; end if;
v_kind := public.bp_item_kind(m.category, m.name);
if v_baby and v_kind <> 'pizza' then raise exception 'BAD_ITEM'; end if;
v_rem := public.bp_clean_list(it->'rem');
v_add := public.bp_clean_list(it->'add');
-- b38.355: sostituzione GRATIS di un ingrediente base esaurito (validata dal server)
v_free := '{}';
if jsonb_typeof(it->'sw') = 'array' and v_kind = 'pizza' then
for v_swj in select * from jsonb_array_elements(it->'sw') loop
v_so := lower(regexp_replace(coalesce(v_swj->>'o',''), '[^a-zA-Z0-9]', '', 'g'));
v_si := lower(regexp_replace(coalesce(v_swj->>'i',''), '[^a-zA-Z0-9]', '', 'g'));
if v_so = '' or v_si = '' or v_so = v_si then continue; end if;
if exists (select 1 from jsonb_each(coalesce(v_off, '{}'::jsonb)) e where e.key !~ '^p:' and lower(regexp_replace(e.key, '[^a-zA-Z0-9]', '', 'g')) = v_so)
and not exists (select 1 from jsonb_each(coalesce(v_off, '{}'::jsonb)) e where e.key !~ '^p:' and lower(regexp_replace(e.key, '[^a-zA-Z0-9]', '', 'g')) = v_si)
and exists (select 1 from unnest(v_rem) x where lower(regexp_replace(x, '[^a-zA-Z0-9]', '', 'g')) = v_so)
and exists (select 1 from unnest(v_add) x where lower(regexp_replace(x, '[^a-zA-Z0-9]', '', 'g')) = v_si)
and exists (select 1 from unnest(regexp_split_to_array(coalesce(m.description, ''), '[,;·•+]+')) x where lower(regexp_replace(x, '[^a-zA-Z0-9]', '', 'g')) = v_so)
then v_free := v_free || v_si; end if;
end loop;
end if;
v_mods := '{}';
foreach a in array v_rem loop v_mods := v_mods || ('Senza ' || a); end loop;
foreach a in array v_add loop
v_mods := v_mods || ('+ ' || a);
v_extra := v_extra + case when lower(regexp_replace(a, '[^a-zA-Z0-9]', '', 'g')) = any(v_free) then 0 else public.bp_extra_price(ex, v_kind, a) end;
end loop;
if coalesce(it->>'menu', '') = 'true' then
if v_size <> 'Normale' or v_baby or v_kind <> 'pizza' then raise exception 'BAD_ITEM'; end if;
v_menu := 3; v_mods := v_mods || '+ Bibita'::text || '+ Patatine'::text;
end if;
v_nm := m.name || case when array_length(v_mods, 1) is not null then ' (' || array_to_string(v_mods, ', ') || ')' else '' end;
end if;
v_note_it := left(btrim(regexp_replace(coalesce(it->>'note', ''), '[\[\]()/,|]', ' ', 'g')), 200);
if v_note_it <> '' then
if jsonb_typeof(it->'hh') is distinct from 'array' and array_length(v_mods, 1) is not null then
v_nm := left(v_nm, length(v_nm) - 1) || ', Nota: ' || v_note_it || ')';
else
v_nm := v_nm || ' (Nota: ' || v_note_it || ')';
end if;
end if;
-- riga per il calcolo promo (pizza a gusti: nessun id menu, categoria «Pizze»)
v_pl := v_pl || jsonb_build_object(
'id', case when jsonb_typeof(it->'hh') = 'array' then '' else m.id::text end,
'qty', v_qty, 'size', v_size, 'unit', v_price + v_extra,
'cat', case when jsonb_typeof(it->'hh') = 'array' then 'Pizze' else null end,
'name', v_nm);
v_total := v_total + (v_price + v_extra + v_menu) * v_qty;
v_lines := v_lines || jsonb_build_object('name', v_nm, 'size', case when v_baby then 'Baby' else v_size end, 'qty', v_qty, 'price', v_price + v_extra + v_menu);
end loop;
-- controllo finale premi fedeltà: promo attiva e premi disponibili sufficienti
if v_gift > 0 and (not coalesce((loy->>'active')::boolean, false)
or v_gift > coalesce((loy->>'avail')::int, 0)) then
raise exception 'NO_GIFT';
end if;
-- ===== promo (sconto, prezzo speciale, 2x1, regalo soglia): calcolate dal server =====
v_pr := public.bp_promo_apply(v_pl, p_type, 'online');
v_disc := coalesce((v_pr->>'discount')::numeric, 0);
if v_disc > 0 then
v_total := v_total - v_disc;
for ln in select * from jsonb_array_elements(v_pr->'discount_lines') loop
v_lines := v_lines || jsonb_build_object('name', ln->>'name', 'size', 'Promo', 'qty', 1, 'price', (ln->>'price')::numeric);
end loop;
end if;
for it in select * from jsonb_array_elements(v_pg) loop
gl := null;
select g into gl from jsonb_array_elements(coalesce(v_pr->'gifts', '[]'::jsonb)) g
where g->>'promo_id' = it->>'promo' limit 1;
if gl is null then raise exception 'NO_GIFT'; end if;
if (select count(*) from jsonb_array_elements(v_pg) x where x->>'promo' = it->>'promo') > (gl->>'qty')::int then
raise exception 'NO_GIFT';
end if;
select * into m from menu where id::text = (it->>'id') and coalesce(active, true) limit 1;
if not found then raise exception 'BAD_ITEM'; end if;
if not exists (select 1 from jsonb_array_elements(gl->'options') o where o->>'id' = m.id::text) then
raise exception 'BAD_ITEM';
end if;
v_lines := v_lines || jsonb_build_object('name', m.name || ' (Regalo promo)', 'size', 'Normale', 'qty', 1, 'price', 0);
end loop;
if p_type = 'Consegna' and v_total < v_free_from then v_fee := v_dfee; end if;
insert into orders (customer_name, phone, order_type, address, payment_method,
status, notes, total, source, online_pending, promo_applied)
values (v_name, nullif(v_phone, ''), p_type, v_addr, 'Contanti', 'Nuovo',
'[⏰ ' || v_time || '] 🌐 ONLINE' || case when v_notes <> '' then ' ' || v_notes else '' end,
round(v_total + v_fee, 2), 'online', true,
nullif(jsonb_build_object('applied', coalesce(v_pr->'applied', '[]'::jsonb), 'gifts', v_pg),
'{"applied":[],"gifts":[]}'::jsonb))
returning id, track_token into v_oid, v_tok;
for ln in select * from jsonb_array_elements(v_lines) loop
insert into order_items (order_id, product_name, size, quantity, unit_price, line_total)
values (v_oid, ln->>'name', ln->>'size', (ln->>'qty')::int, (ln->>'price')::numeric,
round((ln->>'price')::numeric * (ln->>'qty')::int, 2));
end loop;
if v_fee > 0 then
insert into order_items (order_id, product_name, size, quantity, unit_price, line_total)
values (v_oid, 'Supplemento Consegna', 'Servizio', 1, v_fee, v_fee);
end if;
return json_build_object('id', v_oid, 'token', v_tok);
end $function$
;
