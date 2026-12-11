update public.menus m
   set data = jsonb_set(m.data, '{categories,12,items,3,img}',
         to_jsonb('https://breisgau-digital.de/menu/freiburger-kebap/fotos/tv-vegi-teller.jpg?v=2'::text))
 where m.slug = 'freiburger-kebap'
   and m.data -> 'categories' -> 12 -> 'items' -> 3 ->> 'name' ilike '%vegi%';
