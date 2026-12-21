-- b38.358 · get_online_menu espone i nomi appresi dallo staff (bp36_data 'menu_aliases': solo prodotti attivi e ingredienti, NIENTE testo libero) come 'al':[{k,n}]. Rollback: sql/online_alias_01_rollback.sql
-- NON ESEGUITO: in attesa di «نفّذ».
CREATE OR REPLACE FUNCTION public.get_online_menu()
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare cfg jsonb; ol jsonb; ex jsonb;
begin
select data->'cfg' into cfg from bp36_data where key = 'auto_settings';
select data into ex from extras_config where id = 2;
ol := coalesce(cfg->'online', '{}'::jsonb);
return json_build_object(
'enabled', coalesce((ol->>'on')::boolean, false),
'fee', 2,
'min', 0,
'free_from', 10,
'open',    coalesce(ol->>'open', '11:00'),
'close',   coalesce(ol->>'close', '23:00'),
'now',     to_char(now() at time zone 'Europe/Rome', 'HH24:MI'),
'extras',  ex,
'off', coalesce((select json_agg(e.value->>'n') from bp36_data b, jsonb_each(b.data->'off') e where b.key = 'ing_off' and e.key !~ '^p:'), '[]'::json),
'al', coalesce((select json_agg(json_build_object('k', a.k, 'n', coalesce(m.name, substr(a.v->>'p', 5))))
from bp36_data b
cross join lateral jsonb_each(coalesce(b.data->'map', '{}'::jsonb)) as a(k, v)
left join menu m on m.id::text = a.v->>'p' and coalesce(m.active, true)
where b.key = 'menu_aliases' and (m.id is not null or a.v->>'p' like 'ing:%')), '[]'::json),
'menu', coalesce((select json_agg(json_build_object(
'id', m.id, 'name', m.name, 'category', m.category,
'description', m.description, 'pn', m.price_normal, 'pm', m.price_maxi)
order by m.category, m.name)
from menu m where coalesce(m.active, true)), '[]'::json));
end $function$;
