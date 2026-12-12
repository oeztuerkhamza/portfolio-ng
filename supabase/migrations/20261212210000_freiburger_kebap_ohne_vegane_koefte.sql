-- Freiburger Kebap: Vegane Köfte gibt es nicht mehr (Wünsche des Wirts vom 12.12.2026).
--   Bowls: entfernt „Freiburger Bowl · Vegane Köfte" (Rubrik 13, Gericht 5) und „Humus Bowl · Vegane Köfte"
--   (Rubrik 14, Gericht 5) aus der deutschen Karte und die gleichen Zeilen aus allen Übersetzungen.
--   Mix Vegan Teller (Rubrik 16, Gericht 4): mit Falafel, Crispy vegan und veganem Döner – in der Beschreibung
--   ersetzt veganer Döner die Köfte, deutsch und in allen Übersetzungen.
-- Zeilen der Übersetzungen nach Nummer gezählt wie parseMenuText. Nummern ab 0, Stand nach 20261211130000.
-- Jeder Teil ändert nur, wenn der alte Stand genau passt; ein zweiter Lauf ändert nichts.
-- menu-screens/render.mjs entfernt die Bowl-Gerichte nach dieser Datei auch auf den Bildschirmen.

do $mig$
declare
  d jsonb;
  u record;
  v_lang text;
  v_src text;
  v_lines text[];
  v_t text;
  v_ci int;
  v_ii int;
  v_k int;
  v_bowls boolean;
  t int := 0;
  m int := 0;
begin
  select data into d from public.menus where slug = 'freiburger-kebap' for update;
  if d is null then
    return;
  end if;

  create temp table mix (lang text, alt text, neu text) on commit drop;
  insert into mix values
    ('ar', 'كفتة', 'دونر نباتي'),
    ('el', 'κεφτέδες', 'βίγκαν ντόνερ'),
    ('en', 'köfte', 'vegan döner'),
    ('es', 'köfte', 'döner vegano'),
    ('fa', 'کوفته', 'دونر وگان'),
    ('fr', 'köfte', 'döner végan'),
    ('hi', 'कोफ़्ते', 'वीगन डोनर'),
    ('it', 'köfte', 'döner vegano'),
    ('ko', '쾨프테', '비건 되네르'),
    ('ku', 'köfte', 'dönera vegan'),
    ('ru', 'кёфте', 'веганский дёнер'),
    ('tr', 'köfte', 'vegan döner'),
    ('ur', 'کوفتے', 'ویگن ڈونر'),
    ('zh', '库夫特肉丸', '纯素旋转烤肉');

  v_bowls := d #>> '{categories,13,items,5,name}' = 'Freiburger Bowl · Vegane Köfte'
         and d #>> '{categories,14,items,5,name}' = 'Humus Bowl · Vegane Köfte';

  -- Mix Vegan Teller im Original (vor dem Entfernen, die Nummern der Rubrik 16 ändern sich dabei nicht)
  if d #>> '{categories,16,items,4,name}' = 'Mix Vegan Teller'
     and d #>> '{categories,16,items,4,desc}' = 'Mit Bulgur, Salat, Köfte, Crispy vegan, Falafel und veganer Soße' then
    d := jsonb_set(d, '{categories,16,items,4,desc}', '"Mit Bulgur, Salat, veganem Döner, Crispy vegan, Falafel und veganer Soße"');
    m := m + 1;
  end if;

  if v_bowls then
    d := d #- '{categories,14,items,5}';
    d := d #- '{categories,13,items,5}';
  end if;

  for v_lang, v_src in select key, value from jsonb_each_text(d -> 'translations') loop
    select * into u from mix where lang = v_lang;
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
        continue;
      end if;
      continue when v_ci < 0 or btrim(split_part(v_t, '|', 1)) = '';
      v_ii := v_ii + 1;
      if v_bowls and v_ci in (13, 14) and v_ii = 5 then
        v_lines[v_k] := null; -- array_to_string lässt die Zeile weg
        t := t + 1;
      elsif v_ci = 16 and v_ii = 4 and u.lang is not null
            and array_length(regexp_split_to_array(v_lines[v_k], u.alt), 1) = 2 then
        v_lines[v_k] := replace(v_lines[v_k], u.alt, u.neu);
        m := m + 1;
      end if;
    end loop;
    d := jsonb_set(d, array['translations', v_lang], to_jsonb(array_to_string(v_lines, E'\n')));
  end loop;
  if v_bowls and t <> 2 * (select count(*) from jsonb_object_keys(d -> 'translations')) then
    raise exception 'Übersetzungen: % Bowl-Zeilen entfernt, erwartet 2 je Sprache', t;
  end if;
  raise notice 'Bowls: % Zeilen in Übersetzungen entfernt (Deutsch: %), Mix Vegan Teller: % Beschreibungen geändert (erwartet 15)',
    t, case when v_bowls then 2 else 0 end, m;

  update public.menus set data = d where slug = 'freiburger-kebap';
end
$mig$;
