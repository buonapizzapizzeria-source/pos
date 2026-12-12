-- b38.174 · create_online_order تحسب إضافة «Menu» (+3€: Bibita + Patatine) على البيتزا Normale.
-- تعديل على الدالة الموجودة من غير إعادة كتابتها. يتنفّذ مرة واحدة (لو اتنفّذ تاني بيقف من غير تغيير).
do $m$
declare d text; a text[]; i int;
begin
  d := pg_get_functiondef('public.create_online_order(text,text,text,text,text,text,jsonb)'::regprocedure);
  if position('v_menu' in d) > 0 then raise notice 'already applied'; return; end if;
  a := array[
    'v_gift int := 0; loy jsonb;', 'v_gift int := 0; loy jsonb; v_menu numeric := 0;',
    'v_extra := 0;', 'v_extra := 0; v_menu := 0;',
    'v_nm := m.name || case when array_length(v_mods, 1)',
    'if coalesce(it->>''menu'', '''') = ''true'' then
       if v_size <> ''Normale'' or v_kind <> ''pizza'' then raise exception ''BAD_ITEM''; end if;
       v_menu := 3; v_mods := v_mods || ''+ Bibita''::text || ''+ Patatine''::text;
     end if;
     v_nm := m.name || case when array_length(v_mods, 1)',
    'v_total := v_total + (v_price + v_extra) * v_qty;', 'v_total := v_total + (v_price + v_extra + v_menu) * v_qty;',
    '''qty'', v_qty, ''price'', v_price + v_extra);', '''qty'', v_qty, ''price'', v_price + v_extra + v_menu);'
  ];
  for i in 1..array_length(a,1) by 2 loop
    if (length(d) - length(replace(d, a[i], ''))) / length(a[i]) <> 1 then raise exception 'anchor not unique: %', a[i]; end if;
    d := replace(d, a[i], a[i+1]);
  end loop;
  execute d;
end $m$;
