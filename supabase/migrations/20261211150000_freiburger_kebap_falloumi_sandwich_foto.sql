update public.menus m
   set data = jsonb_set(m.data, '{categories,11,items,4,img}',
         to_jsonb('https://breisgau-digital.de/menu/freiburger-kebap/fotos/tv-wrap-falloumi.jpg?v=1'::text))
 where m.slug = 'freiburger-kebap'
   and m.data -> 'categories' -> 11 -> 'items' -> 4 ->> 'name' = 'Falloumi';
