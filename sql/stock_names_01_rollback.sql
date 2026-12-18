-- rollback di stock_names_01.sql (le giacenze tornano ai valori precedenti)
update public.inventory_items set unit='Kg', stock=0, min_alert=0 where id=72;
update public.inventory_items set stock=5 where id=58;
delete from public.inventory_items where name='Mozzarella senza lattosio' and id=110;
update public.menu set name='coca grande' where id=116;
update public.inventory_items set name='coca grande' where id=102;
update public.menu set name='Coca' where id=111;
update public.inventory_items set name='Coca' where id=101;
update public.menu set name='Coca Zero' where id=121;
update public.inventory_items set name='Coca Zero' where id=103;
update public.menu set name='Fanta' where id=122;
update public.inventory_items set name='Fanta' where id=104;
update public.menu set name='Sprite' where id=123;
update public.inventory_items set name='Sprite' where id=107;
update public.inventory_items set stock=3 where id=8;
