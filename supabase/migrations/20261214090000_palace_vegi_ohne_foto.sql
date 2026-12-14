-- Palace: „Palace Vegi" zeigte fast dasselbe Foto wie „Falloumi" (tv-freiburger-vegi.jpg ≈ tv-wrap-falloumi.jpg).
-- Auf Wunsch des Kunden vorerst ohne Foto, bis ein eigenes kommt. Gilt für TV und QR-Karte (gleiche Karte).
update public.menus
set data = data #- '{categories,4,items,5,img}'
where slug = 'palace'
  and data #>> '{categories,4,items,5,name}' = 'Palace Vegi'
  and data #>> '{categories,4,items,5,img}' like '%tv-freiburger-vegi%';
