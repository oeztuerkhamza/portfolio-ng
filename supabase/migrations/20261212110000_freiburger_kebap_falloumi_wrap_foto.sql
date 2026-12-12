-- Freiburger Kebap: das Sandwich mit Falafel und Halloumi gehört zum Wrap "Falloumi" (Rubrik 11, Gericht 4),
-- nicht zu "Freiburger Vegi" (Gericht 5); dort bleibt vorerst kein Foto. Nur mit passenden Namen.

update public.menus m
   set data = jsonb_set(m.data #- '{categories,11,items,5,img}', '{categories,11,items,4,img}',
         to_jsonb('https://breisgau-digital.de/menu/freiburger-kebap/fotos/tv-wrap-falloumi.jpg?v=1'::text))
 where m.slug = 'freiburger-kebap'
   and m.data #>> '{categories,11,items,4,name}' = 'Falloumi'
   and m.data #>> '{categories,11,items,5,name}' = 'Freiburger Vegi';
