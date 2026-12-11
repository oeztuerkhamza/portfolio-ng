-- Freiburger Kebap: Börek Käse bekommt das Foto, das der Wirt per WhatsApp geschickt hat (Rubrik 7, Gericht 0).
-- Die Datei tv-boerek-kaese.jpg wurde ersetzt; ?v=2 umgeht den Browser-Cache. Ändert nur diesen Bild-Link.

update public.menus m
   set data = jsonb_set(m.data, '{categories,7,items,0,img}',
         to_jsonb('https://breisgau-digital.de/menu/freiburger-kebap/fotos/tv-boerek-kaese.jpg?v=2'::text))
 where m.slug = 'freiburger-kebap'
   and m.data -> 'categories' -> 7 -> 'items' -> 0 ->> 'name' = 'Börek Käse';
