-- Freiburger Kebap: eigene Fotos für die Pizza Peperoni (Rubrik 10, Gericht 6) und die Pommes (Rubrik 5, Gericht 0),
-- public/menu/freiburger-kebap/fotos/tv-pizza-peperoni.jpg und tv-pommes.jpg. Nur mit passendem Namen.

update public.menus m
   set data = jsonb_set(m.data, '{categories,10,items,6,img}',
         to_jsonb('https://breisgau-digital.de/menu/freiburger-kebap/fotos/tv-pizza-peperoni.jpg?v=1'::text))
 where m.slug = 'freiburger-kebap'
   and m.data #>> '{categories,10,items,6,name}' = 'Peperoni';

update public.menus m
   set data = jsonb_set(m.data, '{categories,5,items,0,img}',
         to_jsonb('https://breisgau-digital.de/menu/freiburger-kebap/fotos/tv-pommes.jpg?v=1'::text))
 where m.slug = 'freiburger-kebap'
   and m.data #>> '{categories,5,items,0,name}' = 'Pommes';
