-- Freiburger Kebap: 33 neue Fotos. Die 32 Ausschnitte aus der gedruckten Karte waren zu unscharf und sind durch
-- frei lizenzierte Bilder von Wikimedia Commons ersetzt, dazu Pommes (vorher Cajun Fries mit Aufdruck einer Kette).
-- Nachweis: /menu/freiburger-kebap/bildnachweis.html. Gleiche Dateinamen, deshalb nur die Version im Bild-Link
-- erhöhen (?v=1 -> ?v=2), damit Browser und CDN neu laden.

update public.menus
set data = regexp_replace(data::text,
  '/menu/freiburger-kebap/gerichte/(boerek-kaese|bowl-crispy-chicken|bowl-falafel|bowl-halloumi|bowl-kebap|crispy-chicken-sandwich|crispy-chicken-teller|doener-box|doener-yufka|duerum|faijta-sandwich|falafel-sandwich|falafel-teller|falloumi|goezleme|haehnchen-teller|humus-bowl|humus-bowl-chicken|lahmacun|pide-veganer-doener|pizza-freiburger|pommes|schawarma-haehnchen-teller|schawarma-kalb-teller|vegan-crispy-teller|vegan-doener|vegan-faijta|vegan-falafel-teller|vegan-kebap-teller|vegan-lahmacun|vegan-schawarma|vegi-teller|wrap-vegi)\.jpg\?v=1',
  '/menu/freiburger-kebap/gerichte/\1.jpg?v=2', 'g')::jsonb
where slug = 'freiburger-kebap';
