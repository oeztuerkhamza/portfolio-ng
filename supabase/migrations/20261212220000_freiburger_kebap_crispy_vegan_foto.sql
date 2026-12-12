-- Freiburger Kebap: neues Foto für Vegane Wraps · Crispy vegan (Rubrik 15, Gericht 4), vom Wirt am 12.12.2026
-- geschickt (tv-wrap-crispy-vegan-sesam.jpg), auch in der QR-Karte. Symbolbild.
-- Ändert nur den Bild-Link, und nur wenn der Name passt (Nummern ab 0, Stand wie in 20261211120000).

with foto(ci, ii, f) as (values
  (15, 4, 'tv-wrap-crispy-vegan-sesam')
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
   and m.data #>> '{categories,15,items,4,name}' = 'Crispy vegan';
