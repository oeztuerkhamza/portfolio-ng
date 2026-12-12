-- Freiburger Kebap: Fotos für den veganen Bildschirm (Wunsch des Wirts vom 12.12.2026), auch in der QR-Karte.
-- Vegane Wraps · Falafel Vegan (Rubrik 15, Gericht 0) zeigt das Foto des Falafel-Wraps (tv-wrap-falafel),
-- Veganer Lahmacun · Lahmacun (Rubrik 17, Gericht 0) ein eigenes Lahmacun-Foto (tv-lahmacun-vegan); beides Symbolbilder.
-- Ändert nur die Bild-Links, und nur wenn die Namen passen (Nummern ab 0, Stand wie in 20261211120000).

with foto(ci, ii, f) as (values
  (15, 0, 'tv-wrap-falafel'),
  (17, 0, 'tv-lahmacun-vegan')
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
   and m.data #>> '{categories,15,items,0,name}' = 'Falafel Vegan'
   and m.data #>> '{categories,17,title}' = 'Veganer Lahmacun'
   and m.data #>> '{categories,17,items,0,name}' = 'Lahmacun';
