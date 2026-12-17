-- Gastro-Pakete (/gastronomie): Startwerte für die Preise. Gepflegt werden sie
-- im Portal unter „Fiyatlar"; scripts/fetch-catalog.mjs holt sie vor dem Build.
insert into public.prices (key, grp, label, value, unit, sort, shop) values
  ('gastro.karte.setup',      'Gastronomie', 'QR-Karte – einmalig',            490,  '€', 500, false),
  ('gastro.karte.monthly',    'Gastronomie', 'QR-Karte – pro Monat',           19,   '€', 501, false),
  ('gastro.theke.setup',      'Gastronomie', 'Theke – einmalig',               990,  '€', 510, false),
  ('gastro.theke.monthly',    'Gastronomie', 'Theke – pro Monat',              39,   '€', 511, false),
  ('gastro.komplett.setup',   'Gastronomie', 'Komplett – einmalig',            2490, '€', 520, false),
  ('gastro.komplett.monthly', 'Gastronomie', 'Komplett – pro Monat',           59,   '€', 521, false),
  ('gastro.screen.setup',     'Gastronomie', 'Weiterer Bildschirm – einmalig', 149,  '€', 530, false),
  ('gastro.screen.monthly',   'Gastronomie', 'Weiterer Bildschirm – pro Monat', 9,   '€', 531, false),
  ('gastro.druck',            'Gastronomie', 'Gedruckte Speisekarte',          190,  '€', 540, false),
  ('gastro.google',           'Gastronomie', 'Google-Unternehmensprofil',      149,  '€', 550, false)
on conflict (key) do nothing;
