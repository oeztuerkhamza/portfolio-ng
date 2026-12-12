-- Freiburger Kebap: Fotos für Pizzen mit Fleisch und Fisch (Wunsch des Wirts vom 12.12.2026, bisher nur vegetarische
-- Pizzen mit Foto): Schinken, Salami, Tonno, Diavolo und Sucuk (tv-pizza-*.jpg unter public/menu/freiburger-kebap/fotos/).
-- Ändert nur die Bild-Links, und nur wenn die Namen passen (Rubrik 10 = Pizza, Nummern ab 0 wie in 20261211120000).

with foto(ci, ii, f) as (values
  (10, 12, 'tv-pizza-schinken'),
  (10, 13, 'tv-pizza-salami'),
  (10, 16, 'tv-pizza-tonno'),
  (10, 19, 'tv-pizza-diavolo'),
  (10, 22, 'tv-pizza-sucuk')
)
update public.menus m
   set data = jsonb_set(m.data, '{categories}', (
     select jsonb_agg((c - 'items') || jsonb_build_object('items', (
              select jsonb_agg(case when foto.f is null then it
                                    else it || jsonb_build_object('img',
                                      'https://breisgau-digital.de/menu/freiburger-kebap/fotos/' || foto.f || '.jpg?v=1')
                               end order by ino)
                from jsonb_array_elements(c -> 'items') with ordinality as x(it, ino)
                left join foto on foto.ci = cno - 1 and foto.ii = ino - 1))
            order by cno)
       from jsonb_array_elements(m.data -> 'categories') with ordinality as y(c, cno)))
 where m.slug = 'freiburger-kebap'
   and m.data #>> '{categories,10,title}' = 'Pizza'
   and m.data #>> '{categories,10,items,12,name}' = 'Schinken'
   and m.data #>> '{categories,10,items,13,name}' = 'Salami'
   and m.data #>> '{categories,10,items,16,name}' = 'Tonno'
   and m.data #>> '{categories,10,items,19,name}' = 'Diavolo'
   and m.data #>> '{categories,10,items,22,name}' = 'Sucuk';
