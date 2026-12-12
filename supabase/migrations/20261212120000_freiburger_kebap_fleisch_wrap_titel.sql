-- Freiburger Kebap: die erste Rubrik heißt wie auf der Karte "Fleisch Wrap" (bisher "Fleisch").

update public.menus m
   set data = jsonb_set(m.data, '{categories,0,title}', '"Fleisch Wrap"'::jsonb)
 where m.slug = 'freiburger-kebap'
   and m.data #>> '{categories,0,title}' = 'Fleisch';
