-- Freiburger Kebap: Preise wie auf den TV-Bildschirmen (Wunsch des Wirts vom 10.12.2026, „überall gleich").
--   Jedes Gericht 0,50 € mehr; Pizza Margherita 0,50 €, Paprika bis BBQ 1,00 € mehr.
--   Feste Preise vom Zettel des Wirts: Döner Hähnchen/Kalb 9,00/12,00, Spezial und Pomm 10,00/13,00;
--   Teller Hähnchen 14,50, Kalb 16,00, Crispy Chicken 15,00, Faijta 15,00, Mexicano 16,50;
--   Schawarma Hähnchen-Wrap 9,00, Hähnchen-Teller 14,50, Kalb-Teller 16,00; Pide Spinat und Oliven 10,00, Grillgemüse 12,00.
--   Zuschläge in den Hinweisen (Deutsch und alle Übersetzungen): Extra Fleisch und Extra Schawarma-Fleisch +2,50 €,
--   Pizza: weitere Zutat Fleisch und Fisch 2,50 €, Gemüse 1,50 € (vorher 2,00 € / 1,00 €).
-- Döner Sucuk (3 Gerichte) und Köfte Vegan Teller stehen nicht auf den Bildschirmen: ihre Preise bleiben.
-- Ein Preis ändert sich nur, wenn Rubrik, Nummer, Name und alter Preis passen; im Portal geänderte Preise bleiben,
-- ein zweiter Lauf ändert nichts. In den Übersetzungen wird der Preis der Gerichtzeile mitgezogen (angezeigt wird
-- ohnehin der Preis des Originals, siehe localize), damit im Portal überall derselbe Preis steht.
-- menu-screens/render.mjs liest die Preise für die Bildschirme aus dieser Datei.

do $mig$
declare
  d jsonb;
  r record;
  v_lang text;
  v_src text;
  v_lines text[];
  v_t text;
  v_parts text[];
  v_ci int;
  v_ii int;
  v_k int;
  n int := 0;
begin
  select data into d from public.menus where slug = 'freiburger-kebap' for update;
  if d is null then
    return;
  end if;

  create temp table preise (ci int, ii int, name text, alt text, neu text) on commit drop;
  insert into preise values
    (0, 0, 'Yufka, Fladen oder Sandwich · Hähnchen', '8,50', '9,00'),
    (0, 1, 'Yufka, Fladen oder Sandwich · Kalb', '10,50', '12,00'),
    (0, 3, 'Spezial Yufka, Fladen oder Sandwich · Hähnchen', '9,50', '10,00'),
    (0, 4, 'Spezial Yufka, Fladen oder Sandwich · Kalb', '11,50', '13,00'),
    (0, 6, 'Pomm Yufka, Fladen oder Sandwich · Hähnchen', '9,50', '10,00'),
    (0, 7, 'Pomm Yufka, Fladen oder Sandwich · Kalb', '11,50', '13,00'),
    (1, 0, 'Hähnchen Teller', '13,50', '14,50'),
    (1, 1, 'Kalb Teller', '14,90', '16,00'),
    (1, 2, 'Crispy Chicken Teller', '14,50', '15,00'),
    (1, 3, 'Faijta Teller', '14,50', '15,00'),
    (1, 4, 'Mexicano Teller', '14,90', '16,50'),
    (2, 0, 'Döner Box Hähnchen', '8,00', '8,50'),
    (2, 1, 'Döner Box Kalb', '9,50', '10,00'),
    (2, 2, 'Schawarma Box', '8,50', '9,00'),
    (2, 3, 'Crispy Box', '9,50', '10,00'),
    (2, 4, 'Falafel Box', '7,50', '8,00'),
    (2, 5, 'Halloumi Box', '8,00', '8,50'),
    (2, 6, 'Vegi Box', '7,50', '8,00'),
    (2, 7, 'Vegan Döner Box', '8,00', '8,50'),
    (2, 8, 'Vegan Crispy Box', '8,50', '9,00'),
    (2, 9, 'Vegan Köfte Box', '8,50', '9,00'),
    (2, 10, 'Falloumi Box', '8,50', '9,00'),
    (3, 0, 'Faijta', '10,50', '11,00'),
    (3, 1, 'Francisco', '10,50', '11,00'),
    (3, 2, 'Mexicano', '11,50', '12,00'),
    (3, 3, 'Philadelphia', '11,50', '12,00'),
    (3, 4, 'Crispy Chicken', '10,50', '11,00'),
    (3, 5, 'Zinger', '11,00', '11,50'),
    (3, 6, 'BBQ Chicken', '11,50', '12,00'),
    (4, 0, 'Schawarma Hähnchen-Wrap', '8,50', '9,00'),
    (4, 1, 'Schawarma-Kalb-Wrap', '10,00', '10,50'),
    (4, 2, 'Schawarma Hähnchen-Teller', '13,50', '14,50'),
    (4, 3, 'Schawarma-Kalb-Teller', '14,50', '16,00'),
    (5, 0, 'Pommes', '4,50', '5,00'),
    (5, 1, 'Curly Fries', '5,50', '6,00'),
    (5, 2, 'Süßkartoffel Pommes', '5,50', '6,00'),
    (5, 3, 'Reis oder Bulgur', '4,50', '5,00'),
    (5, 4, 'Grillgemüse', '5,50', '6,00'),
    (5, 5, 'Humus mit Brot', '5,00', '5,50'),
    (5, 6, 'Falafel', '1,00', '1,50'),
    (5, 7, 'Halloumi', '1,00', '1,50'),
    (5, 8, 'Extra Fleisch', '2,00', '2,50'),
    (5, 9, 'Extra Crispy Chicken', '2,50', '3,00'),
    (5, 10, 'Extra Soße', '1,00', '1,50'),
    (6, 0, 'Pide Käse', '8,50', '9,00'),
    (6, 3, 'Pide Grillgemüse', '11,00', '12,00'),
    (6, 4, 'Pide Hackfleisch', '11,50', '12,00'),
    (6, 5, 'Pide Döner', '11,50', '12,00'),
    (6, 6, 'Pide Veganer Döner', '11,50', '12,00'),
    (6, 7, 'Pide Sucuk', '11,50', '12,00'),
    (7, 0, 'Börek Käse', '8,50', '9,00'),
    (7, 1, 'Börek Spinat', '10,00', '10,50'),
    (7, 2, 'Börek Oliven', '10,00', '10,50'),
    (7, 3, 'Börek Grillgemüse', '11,50', '12,00'),
    (7, 4, 'Börek Hackfleisch', '11,50', '12,00'),
    (7, 5, 'Börek Döner', '11,50', '12,00'),
    (8, 0, 'Lahmacun', '6,00', '6,50'),
    (8, 1, 'Lahmacun', '8,00', '8,50'),
    (8, 2, 'Lahmacun', '9,00', '9,50'),
    (8, 3, 'Lahmacun', '9,50', '10,00'),
    (8, 4, 'Lahmacun Teller', '13,50', '14,00'),
    (9, 0, 'Gözleme Käse', '7,50', '8,00'),
    (9, 1, 'Gözleme Spinat', '8,50', '9,00'),
    (9, 2, 'Gözleme Hackfleisch', '9,00', '9,50'),
    (10, 0, 'Margherita', '8,00', '8,50'),
    (10, 1, 'Paprika', '9,00', '10,00'),
    (10, 2, 'Spinat', '9,00', '10,00'),
    (10, 3, 'Champignons', '9,00', '10,00'),
    (10, 4, 'Oliven', '9,00', '10,00'),
    (10, 5, 'Crème Fraîche', '9,00', '10,00'),
    (10, 6, 'Peperoni', '9,00', '10,00'),
    (10, 7, 'Brokkoli', '9,00', '10,00'),
    (10, 8, 'Pommes', '9,00', '10,00'),
    (10, 9, 'Mozzarella', '9,50', '10,50'),
    (10, 10, 'Artischocken', '9,50', '10,50'),
    (10, 11, 'Gorgonzola', '9,50', '10,50'),
    (10, 12, 'Schinken', '10,50', '11,50'),
    (10, 13, 'Salami', '10,50', '11,50'),
    (10, 14, 'Hawaii', '11,00', '12,00'),
    (10, 15, 'Romana', '11,00', '12,00'),
    (10, 16, 'Tonno', '11,00', '12,00'),
    (10, 17, 'Love', '11,00', '12,00'),
    (10, 18, 'Bolognese', '11,50', '12,50'),
    (10, 19, 'Diavolo', '12,00', '13,00'),
    (10, 20, 'Venezia', '11,50', '12,50'),
    (10, 21, 'Grillgemüse', '11,50', '12,50'),
    (10, 22, 'Sucuk', '11,50', '12,50'),
    (10, 23, 'Kebap', '11,50', '12,50'),
    (10, 24, 'Schawarma', '11,50', '12,50'),
    (10, 25, 'Pomm Kebap', '12,50', '13,50'),
    (10, 26, 'Veganer Kebap', '11,50', '12,50'),
    (10, 27, 'Formaggi', '12,00', '13,00'),
    (10, 28, 'Vierjahreszeiten', '13,00', '14,00'),
    (10, 29, 'Vegetarisch', '13,00', '14,00'),
    (10, 30, 'Freiburger', '12,50', '13,50'),
    (10, 31, 'Dreisam', '13,00', '14,00'),
    (10, 32, 'Schwarzwald', '13,00', '14,00'),
    (10, 33, 'Faijta', '13,00', '14,00'),
    (10, 34, 'Mexicano', '13,50', '14,50'),
    (10, 35, 'BBQ', '13,50', '14,50'),
    (11, 0, 'Vegi', '8,00', '8,50'),
    (11, 1, 'Grillgemüse', '8,00', '8,50'),
    (11, 2, 'Falafel', '8,00', '8,50'),
    (11, 3, 'Halloumi', '8,50', '9,00'),
    (11, 4, 'Falloumi', '9,90', '10,40'),
    (11, 5, 'Freiburger Vegi', '9,90', '10,40'),
    (12, 0, 'Falafel Teller', '12,50', '13,00'),
    (12, 1, 'Halloumi Teller', '13,00', '13,50'),
    (12, 2, 'Falloumi Teller', '13,50', '14,00'),
    (12, 3, 'Vegi Teller', '14,00', '14,50'),
    (13, 0, 'Freiburger Bowl · Halloumi', '12,50', '13,00'),
    (13, 1, 'Freiburger Bowl · Falafel', '12,50', '13,00'),
    (13, 2, 'Freiburger Bowl · Crispy Vegan', '12,50', '13,00'),
    (13, 3, 'Freiburger Bowl · Veganer Döner', '12,50', '13,00'),
    (13, 4, 'Freiburger Bowl · Vegane Köfte', '12,50', '13,00'),
    (13, 5, 'Freiburger Bowl · Crispy Chicken', '13,50', '14,00'),
    (13, 6, 'Freiburger Bowl · Schawarma', '13,50', '14,00'),
    (13, 7, 'Freiburger Bowl · Kebap Hähnchen', '13,50', '14,00'),
    (13, 8, 'Freiburger Bowl · Kebap Kalb', '13,50', '14,00'),
    (14, 0, 'Humus Bowl · Halloumi', '11,50', '12,00'),
    (14, 1, 'Humus Bowl · Falafel', '11,50', '12,00'),
    (14, 2, 'Humus Bowl · Crispy Vegan', '11,50', '12,00'),
    (14, 3, 'Humus Bowl · Veganer Döner', '11,50', '12,00'),
    (14, 4, 'Humus Bowl · Vegane Köfte', '11,50', '12,00'),
    (14, 5, 'Humus Bowl · Crispy Chicken', '12,50', '13,00'),
    (14, 6, 'Humus Bowl · Schawarma', '12,50', '13,00'),
    (14, 7, 'Humus Bowl · Kebap Hähnchen', '12,50', '13,00'),
    (14, 8, 'Humus Bowl · Kebap Kalb', '12,50', '13,00'),
    (15, 0, 'Faijta', '9,90', '10,40'),
    (15, 1, 'Mexicano', '9,90', '10,40'),
    (15, 2, 'Zinger', '10,90', '11,40'),
    (16, 0, 'Falafel Vegan', '8,00', '8,50'),
    (16, 1, 'Grillgemüse', '8,00', '8,50'),
    (16, 2, 'Veganer Döner', '8,50', '9,00'),
    (16, 3, 'Schawarma vegan', '8,50', '9,00'),
    (16, 4, 'Crispy vegan', '9,00', '9,50'),
    (16, 5, 'Vegane Köfte', '9,50', '10,00'),
    (17, 0, 'Lahmacun', '6,00', '6,50'),
    (17, 1, 'Lahmacun', '8,00', '8,50'),
    (17, 2, 'Lahmacun', '9,50', '10,00'),
    (17, 3, 'Lahmacun Teller', '13,00', '13,50'),
    (18, 0, 'Falafel Vegan Teller', '12,50', '13,00'),
    (18, 1, 'Veganer Kebap Teller', '13,50', '14,00'),
    (18, 2, 'Schawarma Vegan Teller', '13,50', '14,00'),
    (18, 3, 'Crispy Vegan Teller', '14,00', '14,50'),
    (18, 5, 'Mix Vegan Teller', '14,50', '15,00'),
    (19, 0, 'Gemischter Salat', '7,50', '8,00'),
    (19, 1, 'Bauernsalat', '8,00', '8,50'),
    (19, 2, 'Halloumi Salat', '8,00', '8,50'),
    (19, 3, 'Salat Tonno', '8,50', '9,00')
;

  -- Preise im Original
  for r in select * from preise loop
    if d #>> array['categories', r.ci::text, 'items', r.ii::text, 'name'] = r.name
       and d #>> array['categories', r.ci::text, 'items', r.ii::text, 'price'] = r.alt then
      d := jsonb_set(d, array['categories', r.ci::text, 'items', r.ii::text, 'price'], to_jsonb(r.neu));
      n := n + 1;
    end if;
  end loop;
  raise notice 'Preise geändert: %', n;

  -- Zuschläge in den Hinweisen des Originals: 2,00 € → 2,50 €, 1,00 € → 1,50 € (nicht 12,00 €, +4,00 € bleibt)
  for v_ci in 0 .. jsonb_array_length(d -> 'categories') - 1 loop
    v_t := d #>> array['categories', v_ci::text, 'note'];
    if v_t is not null then
      v_t := regexp_replace(regexp_replace(v_t, '(?<![0-9,])2,00 €', '2,50 €', 'g'), '(?<![0-9,])1,00 €', '1,50 €', 'g');
      d := jsonb_set(d, array['categories', v_ci::text, 'note'], to_jsonb(v_t));
    end if;
  end loop;

  -- Übersetzungen: Rubrikzeilen („# Titel | Hinweis") wie oben, Gerichtzeilen („Name | Preis | …") nach Nummer
  -- gezählt wie parseMenuText (leere Zeilen zählen nicht, Rubrik ohne Titel und Gericht ohne Name auch nicht)
  for v_lang, v_src in select key, value from jsonb_each_text(d -> 'translations') loop
    v_lines := regexp_split_to_array(v_src, E'\n');
    v_ci := -1;
    v_ii := -1;
    for v_k in 1 .. coalesce(array_length(v_lines, 1), 0) loop
      v_t := btrim(v_lines[v_k], E' \t\r');
      continue when v_t = '';
      if left(v_t, 1) = '#' then
        if btrim(split_part(regexp_replace(v_t, '^#+\s*', ''), '|', 1)) <> '' then
          v_ci := v_ci + 1;
          v_ii := -1;
        end if;
        v_lines[v_k] := regexp_replace(regexp_replace(v_lines[v_k], '(?<![0-9,])2,00 €', '2,50 €', 'g'), '(?<![0-9,])1,00 €', '1,50 €', 'g');
        continue;
      end if;
      continue when v_ci < 0 or btrim(split_part(v_t, '|', 1)) = '';
      v_ii := v_ii + 1;
      select * into r from preise p where p.ci = v_ci and p.ii = v_ii;
      if found then
        v_parts := string_to_array(v_lines[v_k], '|');
        if array_length(v_parts, 1) >= 2 and btrim(v_parts[2]) = r.alt then
          v_parts[2] := replace(v_parts[2], r.alt, r.neu);
          v_lines[v_k] := array_to_string(v_parts, '|');
        end if;
      end if;
    end loop;
    d := jsonb_set(d, array['translations', v_lang], to_jsonb(array_to_string(v_lines, E'\n')));
  end loop;

  update public.menus set data = d where slug = 'freiburger-kebap';
end
$mig$;
