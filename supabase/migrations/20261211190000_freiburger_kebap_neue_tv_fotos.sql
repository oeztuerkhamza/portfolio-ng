-- Freiburger Kebap: eigene Fotos für die Pizzen Spinat, Champignons, Oliven und Crème Fraîche (tv-pizza-*.jpg), die
-- Fleisch Teller Hähnchen und Steak (tv-teller-*.jpg) und die Boxen Döner Box Hähnchen, Döner Box Steak und Crispy Box (tv-box-*.jpg)
-- sowie für Döner Hähnchen (Fladen) und Döner Steak (Yufka) in der ersten Rubrik (tv-doener-*.jpg), alle unter
-- public/menu/freiburger-kebap/fotos/. Das bisherige Bild der Crispy Box zeigte einen Teller.
-- Ändert nur die Bild-Links (Rubrik und Gerichtsnummer ab 0, Stand wie in 20261211120000; Gericht 0 und 1 der ersten
-- Rubrik sind Hähnchen und Steak, die Nummern ändern sich nicht durch das Streichen von Sucuk).

with foto(ci, ii, f) as (values
  (0, 0, 'tv-doener-haehnchen-fladen'),
  (0, 1, 'tv-doener-steak-yufka'),
  (1, 0, 'tv-teller-haehnchen'),
  (1, 1, 'tv-teller-steak'),
  (2, 0, 'tv-box-haehnchen'),
  (2, 1, 'tv-box-steak'),
  (2, 3, 'tv-box-crispy'),
  (10, 2, 'tv-pizza-spinat'),
  (10, 3, 'tv-pizza-champignons'),
  (10, 4, 'tv-pizza-oliven'),
  (10, 5, 'tv-pizza-creme-fraiche')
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
 where m.slug = 'freiburger-kebap';
