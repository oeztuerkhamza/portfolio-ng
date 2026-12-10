-- Freiburger Kebap: neues Foto für die vegane Faijta. Das bisherige Symbolbild (Tempeh-Wrap) zeigte
-- verbrannte Tempeh-Streifen und ist durch „Vegan soy curl fajita (9920047165).jpg“ von Wikimedia Commons
-- ersetzt (Stephanie from Austin TX, CC BY 2.0; Nachweis: /menu/freiburger-kebap/bildnachweis.html).
-- Gleicher Dateiname, deshalb nur die Version im Bild-Link erhöhen (?v=2 -> ?v=3).

update public.menus
set data = replace(data::text,
  '/menu/freiburger-kebap/gerichte/vegan-faijta.jpg?v=2',
  '/menu/freiburger-kebap/gerichte/vegan-faijta.jpg?v=3')::jsonb
where slug = 'freiburger-kebap';
