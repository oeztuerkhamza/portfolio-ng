-- Freiburger Kebap: Curly Fries und Süßkartoffel Pommes (Rubrik 5 = Beilagen, Gericht 1 und 2) bekommen Fotos im Stil
-- der TV-Bildschirme (tv-curly-fries.jpg, tv-suesskartoffel-pommes.jpg, Wunsch des Wirts vom 12.12.2026) statt der
-- bisherigen curly-fries.jpg und suesskartoffel-pommes.jpg (20261211210000). Ändert nur die Bild-Links, nur wenn die Namen passen.

with foto(ci, ii, f) as (values
  (5, 1, 'tv-curly-fries'),
  (5, 2, 'tv-suesskartoffel-pommes')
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
   and m.data #>> '{categories,5,title}' = 'Beilagen'
   and m.data #>> '{categories,5,items,1,name}' = 'Curly Fries'
   and m.data #>> '{categories,5,items,2,name}' = 'Süßkartoffel Pommes';
