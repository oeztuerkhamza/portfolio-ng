update public.menus m
   set data = jsonb_set(m.data, '{categories,4,items,0,img}',
         to_jsonb('https://breisgau-digital.de/menu/freiburger-kebap/fotos/tv-schawarma-wrap.jpg?v=1'::text))
 where m.slug = 'freiburger-kebap'
   and m.data -> 'categories' -> 4 -> 'items' -> 0 ->> 'name' ilike 'Schawarma%Wrap%';
