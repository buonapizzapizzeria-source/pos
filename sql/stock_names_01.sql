-- b38.271 (eseguito su richiesta del titolare): impasti/senza glutine/lattosio, nomi bibite, bresaola a zero
update public.inventory_items set unit='Pz', stock=6, min_alert=3 where id=72 and name='Impasto Integrale';
update public.inventory_items set stock=6 where id=58 and name='Senza Glutine';
insert into public.inventory_items (name,unit,stock,min_alert) select 'Mozzarella senza lattosio','kg',1.5,0.5 where not exists (select 1 from public.inventory_items where name='Mozzarella senza lattosio');
update public.menu set name='Coca Grande 1.5L' where id=116 and name='coca grande';
update public.inventory_items set name='Coca Grande 1.5L' where id=102 and name='coca grande';
update public.menu set name='Coca Lattina 33cl' where id=111 and name='Coca';
update public.inventory_items set name='Coca Lattina 33cl' where id=101 and name='Coca';
update public.menu set name='Coca Zero Lattina 33cl' where id=121 and name='Coca Zero';
update public.inventory_items set name='Coca Zero Lattina 33cl' where id=103 and name='Coca Zero';
update public.menu set name='Fanta Lattina 33cl' where id=122 and name='Fanta';
update public.inventory_items set name='Fanta Lattina 33cl' where id=104 and name='Fanta';
update public.menu set name='Sprite Lattina 33cl' where id=123 and name='Sprite';
update public.inventory_items set name='Sprite Lattina 33cl' where id=107 and name='Sprite';
update public.inventory_items set stock=0 where id=8 and name='Bresaola';
