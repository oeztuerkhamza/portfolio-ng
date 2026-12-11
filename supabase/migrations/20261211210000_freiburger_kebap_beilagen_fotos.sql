-- Freiburger Kebap: Curly Fries und Süßkartoffel Pommes zeigen wieder ihr Foto
-- (public/menu/freiburger-kebap/fotos/curly-fries.jpg und suesskartoffel-pommes.jpg; 20261211200000 hatte alle
-- Bilder außer den tv-*-Fotos entfernt). Rubrik 5 = Beilagen. Pommes (Gericht 0) hat kein eigenes Foto.

update public.menus m
   set data = jsonb_set(jsonb_set(m.data, '{categories,5,items,1,img}',
         to_jsonb('https://breisgau-digital.de/menu/freiburger-kebap/fotos/curly-fries.jpg?v=1'::text)),
         '{categories,5,items,2,img}',
         to_jsonb('https://breisgau-digital.de/menu/freiburger-kebap/fotos/suesskartoffel-pommes.jpg?v=1'::text))
 where m.slug = 'freiburger-kebap'
   and m.data #>> '{categories,5,items,1,name}' = 'Curly Fries'
   and m.data #>> '{categories,5,items,2,name}' = 'Süßkartoffel Pommes';
