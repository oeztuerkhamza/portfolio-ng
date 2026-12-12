-- Freiburger Kebap: Tippfehler in der Beschreibung des ersten Lahmacun ("Mit nur mit Soße").

update public.menus m
   set data = jsonb_set(m.data, '{categories,8,items,0,desc}', '"Nur mit Soße"'::jsonb)
 where m.slug = 'freiburger-kebap'
   and m.data #>> '{categories,8,items,0,desc}' = 'Mit nur mit Soße';
