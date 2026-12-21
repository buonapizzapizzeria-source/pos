-- Nasconde Prosciutto crudo e Pancetta da tutte le liste extra (id=2). Rollback: extras_hide_01_rollback.sql
update extras_config set data = (
 select jsonb_object_agg(k, (
  select jsonb_agg(jsonb_set(g, '{i}', coalesce((select jsonb_agg(x) from jsonb_array_elements(g->'i') x where lower(x->>0) not in ('pancetta','prosciutto crudo')), '[]'::jsonb)))
  from jsonb_array_elements(v) g))
 from jsonb_each(data) e(k, v)
) where id = 2;
