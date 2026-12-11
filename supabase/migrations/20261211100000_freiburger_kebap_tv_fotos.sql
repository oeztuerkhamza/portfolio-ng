-- Freiburger Kebap: Die Fotos der TV-Bildschirme stehen jetzt auch auf der QR-Karte (public/menu/freiburger-kebap/fotos/tv-*.jpg).
-- Sieben Gerichte bekommen das TV-Foto statt des bisherigen (altes Bild liegt im Archiv), zwölf Gerichte bekommen
-- erstmals ein Foto. Ändert nur die Bild-Links (Rubrik- und Gerichtsnummer ab 0, wie in 20261210140000).

with foto(ci, ii, f) as (values
  (1, 0, 'tv-haehnchen-teller'),
  (1, 2, 'tv-crispy-chicken-teller'),
  (3, 4, 'tv-crispy-chicken-sandwich'),
  (6, 1, 'tv-pide-spinat'),
  (7, 0, 'tv-boerek-kaese'),
  (8, 0, 'tv-lahmacun'),
  (8, 4, 'tv-lahmacun-teller'),
  (10, 0, 'tv-pizza-margherita'),
  (10, 1, 'tv-pizza-paprika'),
  (11, 2, 'tv-wrap-falafel'),
  (11, 3, 'tv-wrap-halloumi'),
  (12, 0, 'tv-falafel-teller'),
  (12, 1, 'tv-halloumi-teller'),
  (12, 2, 'tv-falloumi-teller'),
  (12, 3, 'tv-vegi-teller'),
  (18, 0, 'tv-falafel-vegan-teller'),
  (18, 1, 'tv-veganer-kebap-teller'),
  (18, 3, 'tv-crispy-vegan-teller'),
  (18, 4, 'tv-mix-vegan-teller')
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
