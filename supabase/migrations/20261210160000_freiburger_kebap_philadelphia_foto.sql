-- Freiburger Kebap: Philadelphia (Spezialitäten, im Sandwichbrot) zeigte ein Teller-Foto, das fast wie der
-- Mexicano Teller aussieht. Das Bild wird entfernt (Datei liegt jetzt in archive/menu/freiburger-kebap/fotos/),
-- bis ein passendes Sandwich-Foto da ist. Ändert nur diesen einen Bild-Link.

update public.menus
   set data = data #- '{categories,3,items,3,img}'
 where slug = 'freiburger-kebap'
   and data #>> '{categories,3,items,3,name}' = 'Philadelphia'
   and data #>> '{categories,3,items,3,img}' like '%/fotos/philadelphia.jpg%';
