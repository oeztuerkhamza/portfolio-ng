-- Freiburger Kebap: neues Foto für die Pide Hackfleisch. Das bisherige Symbolbild zeigte eine Pide mit
-- Pastırma und Spiegelei, dazu Tischset und Ayran-Becher anderer Marken. Ersetzt durch
-- „Turkish pide with ground beef.jpg“ von Wikimedia Commons (E4024, CC BY-SA 4.0; Nachweis:
-- /menu/freiburger-kebap/bildnachweis.html). Gleicher Dateiname, deshalb nur die Version im Bild-Link
-- erhöhen (?v=1 -> ?v=2).

update public.menus
set data = replace(data::text,
  '/menu/freiburger-kebap/gerichte/pide-hackfleisch.jpg?v=1',
  '/menu/freiburger-kebap/gerichte/pide-hackfleisch.jpg?v=2')::jsonb
where slug = 'freiburger-kebap';
