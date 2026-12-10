-- Freiburger Kebap: Karte wie auf den TV-Bildschirmen (Wunsch des Wirts vom 10.12.2026, „überall gleich").
--   1. Fleisch gibt es als Hähnchen oder Steak, nicht als Kalb: „Kalb" heißt in Namen und Beschreibungen „Steak"
--      (Schawarma-Kalb-Wrap → Schawarma Steak-Wrap, Kalbfleisch → Steakfleisch, Kalbdrehspießfleisch →
--      Steak-Drehspießfleisch), in den Übersetzungen in der eigenen Sprache und Schrift (Steak, bistec, bistecca,
--      στέικ, ستيك, استیک, اسٹیک, स्टेक, стейк, 스테이크, 牛排); nur in den Zeilen der betroffenen Gerichte.
--   2. Döner Sucuk (normal, Spezial, Pomm) und Köfte Vegan Teller gibt es nicht mehr: aus der Karte und aus jeder
--      Übersetzung entfernt (dieselbe Zeile, damit die Übersetzungen weiter zu den Gerichten passen).
--   3. Pizza Crème Fraîche, Mozzarella, Gorgonzola, Love und Formaggi ohne Zeichen „vegetarisch".
-- Gerichte werden über Rubrik, Nummer und Namen gefunden; passt etwas nicht (im Portal geändert, zweiter Lauf),
-- bleibt es, wie es ist. Nummern beziehen sich auf den Stand vor dieser Migration (nach 20261210200000).

do $mig$
declare
  d jsonb;
  r record;
  v_lang text;
  v_src text;
  v_lines text[];
  v_out text[];
  v_t text;
  v_ci int;
  v_ii int;
  v_k int;
  v_weg text[] := '{}';
begin
  select data into d from public.menus where slug = 'freiburger-kebap' for update;
  if d is null then
    return;
  end if;

  create temp table tausch (lang text, n int, von text, nach text) on commit drop;
  insert into tausch values
    ('en', 1, 'Veal', 'Steak'),
    ('en', 2, 'veal', 'steak'),
    ('tr', 1, 'Izgara dana eti', 'Izgara steak'),
    ('tr', 2, 'Dana döner eti', 'Steak döner eti'),
    ('tr', 3, 'Dana eti', 'Steak'),
    ('tr', 4, 'Şawarma dana dürüm', 'Şawarma steak dürüm'),
    ('tr', 5, 'Dana', 'Steak'),
    ('es', 1, 'carne de ternera döner', 'carne döner de bistec'),
    ('es', 2, 'ternera a la parrilla', 'bistec a la parrilla'),
    ('es', 3, 'Con ternera,', 'Con bistec,'),
    ('es', 4, 'shawarma de ternera', 'shawarma de bistec'),
    ('es', 5, 'Ternera', 'Bistec'),
    ('it', 1, 'carne di vitello döner', 'carne döner di bistecca'),
    ('it', 2, 'vitello alla griglia', 'bistecca alla griglia'),
    ('it', 3, 'Con vitello,', 'Con bistecca,'),
    ('it', 4, 'shawarma di vitello', 'shawarma di bistecca'),
    ('it', 5, 'Vitello', 'Bistecca'),
    ('fr', 1, 'viande de veau döner', 'steak döner'),
    ('fr', 2, 'Avec veau grillé', 'Avec steak grillé'),
    ('fr', 3, 'Avec veau,', 'Avec steak,'),
    ('fr', 4, 'chawarma au veau', 'chawarma au steak'),
    ('fr', 5, 'Veau', 'Steak'),
    ('ku', 1, 'şawirmayê ya golikê', 'şawirmayê Steak'),
    ('ku', 2, 'dönerê golikê', 'dönerê Steak'),
    ('ku', 3, 'goştê golikê', 'goştê Steak'),
    ('ku', 4, 'Teyfika golikê', 'Teyfika Steak'),
    ('ku', 5, 'Kebapa golikê', 'Kebapa Steak'),
    ('ku', 6, 'Golik', 'Steak'),
    ('el', 1, 'μοσχαριού', 'στέικ'),
    ('el', 2, 'Μοσχάρι', 'Στέικ'),
    ('el', 3, 'μοσχάρι', 'στέικ'),
    ('ar', 1, 'لحم عجل', 'ستيك'),
    ('ar', 2, 'عجل', 'ستيك'),
    ('fa', 1, 'گوشت گوساله', 'استیک'),
    ('fa', 2, 'گوساله', 'استیک'),
    ('ur', 1, 'بچھڑے کے گرلڈ گوشت', 'گرلڈ اسٹیک'),
    ('ur', 2, 'بچھڑے کے گوشت کی پلیٹ', 'اسٹیک پلیٹ'),
    ('ur', 3, 'بچھڑے کے ڈونر گوشت', 'اسٹیک ڈونر'),
    ('ur', 4, 'بچھڑے کا ڈونر باکس', 'اسٹیک ڈونر باکس'),
    ('ur', 5, 'شوارما بچھڑے کا رول', 'شوارما اسٹیک رول'),
    ('ur', 6, 'شوارما بچھڑے کی پلیٹ', 'شوارما اسٹیک پلیٹ'),
    ('ur', 7, 'شوارما بچھڑے کے رول', 'شوارما اسٹیک رول'),
    ('ur', 8, 'بچھڑے کا کباب', 'اسٹیک کباب'),
    ('ur', 9, 'بچھڑے کا گوشت', 'اسٹیک'),
    ('ur', 10, 'بچھڑے کے گوشت', 'اسٹیک'),
    ('hi', 1, 'वील', 'स्टेक'),
    ('ru', 1, 'Врап с телятиной-шаурмой', 'Врап-шаурма со стейком'),
    ('ru', 2, 'с телятиной', 'со стейком'),
    ('ru', 3, 'Телячий дёнер', 'Стейк-дёнер'),
    ('ru', 4, 'из телятины', 'из стейка'),
    ('ru', 5, 'Телятина гриль', 'Стейк гриль'),
    ('ru', 6, 'Телятина', 'Стейк'),
    ('ko', 1, '송아지고기', '스테이크'),
    ('zh', 1, '小牛肉', '牛排')
;
  -- Gerichte, deren Übersetzung ersetzt wird (Rubrik, Nummer)
  create temp table steak (ci int, ii int) on commit drop;
  insert into steak values (0, 1), (0, 4), (0, 7), (1, 1), (1, 4), (2, 1), (3, 2), (3, 3), (4, 1), (4, 3), (10, 34), (13, 8), (14, 8);
  -- Gerichte, die wegfallen (Rubrik, Nummer, Name, Preis)
  create temp table weg (ci int, ii int, name text, price text) on commit drop;
  insert into weg values
    (0, 2, 'Yufka, Fladen oder Sandwich · Sucuk', '9,50'),
    (0, 5, 'Spezial Yufka, Fladen oder Sandwich · Sucuk', '10,50'),
    (0, 8, 'Pomm Yufka, Fladen oder Sandwich · Sucuk', '10,50'),
    (18, 4, 'Köfte Vegan Teller', '14,50');

  -- 3. Pizza ohne Zeichen „vegetarisch"
  for r in select * from (values (5, 'Crème Fraîche'), (9, 'Mozzarella'), (11, 'Gorgonzola'), (17, 'Love'), (27, 'Formaggi')) as v(ii, name) loop
    if d #>> array['categories', '10', 'items', r.ii::text, 'name'] = r.name then
      d := d #- array['categories', '10', 'items', r.ii::text, 'diet'];
    end if;
  end loop;

  -- 1. Steak statt Kalb im Original (nur Name und Beschreibung, nicht die Bild-Links)
  for v_ci in 0 .. jsonb_array_length(d -> 'categories') - 1 loop
    for v_ii in 0 .. jsonb_array_length(d -> 'categories' -> v_ci -> 'items') - 1 loop
      for v_t in select unnest(array['name', 'desc']) loop
        v_src := d #>> array['categories', v_ci::text, 'items', v_ii::text, v_t];
        if v_src is not null and v_src like '%Kalb%' then
          v_src := replace(v_src, 'Schawarma-Kalb-', 'Schawarma Steak-');
          v_src := replace(v_src, 'Kalbdrehspießfleisch', 'Steak-Drehspießfleisch');
          v_src := replace(v_src, 'Kalbfleisch', 'Steakfleisch');
          v_src := regexp_replace(v_src, '\mKalb\M', 'Steak', 'g');
          d := jsonb_set(d, array['categories', v_ci::text, 'items', v_ii::text, v_t], to_jsonb(v_src));
        end if;
      end loop;
    end loop;
  end loop;

  -- 2. Gerichte entfernen, die noch so heißen (von hinten, damit die Nummern stimmen)
  for r in select * from weg order by ci desc, ii desc loop
    if d #>> array['categories', r.ci::text, 'items', r.ii::text, 'name'] = r.name then
      d := d #- array['categories', r.ci::text, 'items', r.ii::text];
      v_weg := v_weg || (r.ci || '/' || r.ii);
    end if;
  end loop;

  -- Übersetzungen: Zeilen gezählt wie parseMenuText; betroffene Gerichte ersetzen, entfernte Gerichte streichen
  -- (nur wenn das Original eben entfernt wurde und die Zeile denselben Preis trägt)
  for v_lang, v_src in select key, value from jsonb_each_text(d -> 'translations') loop
    v_lines := regexp_split_to_array(v_src, E'\n');
    v_out := '{}';
    v_ci := -1;
    v_ii := -1;
    for v_k in 1 .. coalesce(array_length(v_lines, 1), 0) loop
      v_t := btrim(v_lines[v_k], E' \t\r');
      if v_t = '' then
        v_out := v_out || v_lines[v_k];
        continue;
      end if;
      if left(v_t, 1) = '#' then
        if btrim(split_part(regexp_replace(v_t, '^#+\s*', ''), '|', 1)) <> '' then
          v_ci := v_ci + 1;
          v_ii := -1;
        end if;
        v_out := v_out || v_lines[v_k];
        continue;
      end if;
      if v_ci < 0 or btrim(split_part(v_t, '|', 1)) = '' then
        v_out := v_out || v_lines[v_k];
        continue;
      end if;
      v_ii := v_ii + 1;
      if (v_ci || '/' || v_ii) = any (v_weg)
         and btrim(split_part(v_t, '|', 2)) = (select price from weg w where w.ci = v_ci and w.ii = v_ii) then
        continue;
      end if;
      if exists (select 1 from steak s where s.ci = v_ci and s.ii = v_ii) then
        for r in select * from tausch t where t.lang = v_lang order by t.n loop
          v_lines[v_k] := replace(v_lines[v_k], r.von, r.nach);
        end loop;
      end if;
      v_out := v_out || v_lines[v_k];
    end loop;
    d := jsonb_set(d, array['translations', v_lang], to_jsonb(array_to_string(v_out, E'\n')));
  end loop;

  update public.menus set data = d where slug = 'freiburger-kebap';
end
$mig$;
