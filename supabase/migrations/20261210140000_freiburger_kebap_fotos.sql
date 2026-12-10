-- Freiburger Kebap: neue Fotos. Die Karte bekommt 40 neue Fotos (public/menu/freiburger-kebap/fotos/,
-- jedes Foto nur einmal, beim passenden Gericht). Die bisherigen Symbolbilder (Ausschnitte der gedruckten Karte und
-- Wikimedia Commons) liegen nicht mehr unter public/, sondern im Archiv (archive/menu/freiburger-kebap/); damit
-- entfallen der Bildnachweis (creditsUrl) und dessen Erwähnung im Fußtext.
-- Ändert nur die Bild-Links der Gerichte (Rubrik- und Gerichtsnummer ab 0 in der Reihenfolge der Karte; alle
-- anderen Gerichte ohne Bild) und den Fußtext. Alles andere bleibt, auch die Übersetzungen.

with foto(ci, ii, f) as (values
  (0, 0, 'yufka-haehnchen'),
  (0, 1, 'yufka-kalb'),
  (0, 2, 'sandwich-sucuk'),
  (1, 0, 'haehnchen-teller'),
  (1, 2, 'crispy-chicken-teller'),
  (1, 4, 'mexicano-teller'),
  (2, 0, 'doener-box-haehnchen'),
  (2, 1, 'doener-box-kalb'),
  (2, 2, 'schawarma-box'),
  (2, 10, 'falloumi-box'),
  (3, 1, 'francisco'),
  (3, 3, 'philadelphia'),
  (3, 5, 'zinger'),
  (4, 1, 'schawarma-kalb-wrap'),
  (4, 2, 'schawarma-haehnchen-teller'),
  (5, 1, 'curly-fries'),
  (5, 2, 'suesskartoffel-pommes'),
  (5, 4, 'grillgemuese'),
  (5, 5, 'humus-mit-brot'),
  (6, 0, 'pide-kaese'),
  (6, 4, 'pide-hackfleisch'),
  (7, 1, 'boerek-spinat'),
  (7, 4, 'boerek-hackfleisch'),
  (8, 3, 'lahmacun-doener'),
  (9, 0, 'goezleme-kaese'),
  (9, 2, 'goezleme-hackfleisch'),
  (10, 0, 'pizza-margherita'),
  (10, 23, 'pizza-kebap'),
  (10, 30, 'pizza-freiburger'),
  (11, 4, 'wrap-falloumi'),
  (12, 0, 'falafel-teller'),
  (12, 1, 'halloumi-teller'),
  (13, 8, 'bowl-kebap-kalb'),
  (14, 0, 'humus-bowl-halloumi'),
  (14, 1, 'humus-bowl-falafel'),
  (16, 4, 'wrap-crispy-vegan'),
  (18, 4, 'koefte-vegan-teller'),
  (18, 5, 'mix-vegan-teller'),
  (19, 1, 'bauernsalat'),
  (19, 3, 'salat-tonno')
)
update public.menus m
   set data = (m.data - 'creditsUrl') || jsonb_build_object(
     'footnote', $fn$Öffnungszeiten: So–Do 11:00–24:00 Uhr · Fr–Sa 11:00–03:00 Uhr
Alle Preise in Euro inkl. gesetzlicher Mehrwertsteuer. Änderungen, Irrtümer und Druckfehler vorbehalten.
Allergene und Zusatzstoffe wie auf der gedruckten Karte; bei Fragen bitte das Personal ansprechen.
Die Fotos sind Symbolbilder. Das Gericht kann anders aussehen.$fn$,
     'categories', (
       select jsonb_agg((c - 'items') || jsonb_build_object('items', (
                select jsonb_agg(case when foto.f is null then it - 'img'
                                      else it || jsonb_build_object('img',
                                        'https://breisgau-digital.de/menu/freiburger-kebap/fotos/' || foto.f || '.jpg?v=1')
                                 end order by ino)
                  from jsonb_array_elements(c -> 'items') with ordinality as x(it, ino)
                  left join foto on foto.ci = cno - 1 and foto.ii = ino - 1))
              order by cno)
         from jsonb_array_elements(m.data -> 'categories') with ordinality as y(c, cno)))
 where m.slug = 'freiburger-kebap';
