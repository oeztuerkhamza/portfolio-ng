-- Freiburger Kebap: Fotos der Soßen.

update public.menus m
   set data = jsonb_set(jsonb_set(jsonb_set(jsonb_set(jsonb_set(jsonb_set(jsonb_set(jsonb_set(m.data, '{categories,20,items,0,img}', '"https://breisgau-digital.de/menu/freiburger-kebap/fotos/sosse-tzatziki.png?v=1"'::jsonb)
, '{categories,20,items,1,img}', '"https://breisgau-digital.de/menu/freiburger-kebap/fotos/sosse-cocktail.png?v=1"'::jsonb)
, '{categories,20,items,2,img}', '"https://breisgau-digital.de/menu/freiburger-kebap/fotos/sosse-krem-thom.png?v=1"'::jsonb)
, '{categories,20,items,3,img}', '"https://breisgau-digital.de/menu/freiburger-kebap/fotos/sosse-scharfe-sosse.png?v=1"'::jsonb)
, '{categories,20,items,4,img}', '"https://breisgau-digital.de/menu/freiburger-kebap/fotos/sosse-hummus-vegan.png?v=1"'::jsonb)
, '{categories,20,items,5,img}', '"https://breisgau-digital.de/menu/freiburger-kebap/fotos/sosse-tzatziki-vegan.png?v=1"'::jsonb)
, '{categories,20,items,6,img}', '"https://breisgau-digital.de/menu/freiburger-kebap/fotos/sosse-cocktail-vegan.png?v=1"'::jsonb)
, '{categories,20,items,7,img}', '"https://breisgau-digital.de/menu/freiburger-kebap/fotos/sosse-sesam-vegan.png?v=1"'::jsonb)
 where m.slug = 'freiburger-kebap'
   and m.data #>> '{categories,20,title}' = 'Saucen';
