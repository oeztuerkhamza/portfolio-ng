-- Freiburger Kebap: Wünsche des Wirts vom 12.12.2026 für die TV-Bildschirme, auch in der QR-Karte („überall gleich").
--   Preise: Zinger 12,00 €, Wrap Falloumi 9,50 €, Freiburger Vegi 10,00 €, Vegi Teller 14,90 €.
--   Hinweise: Spezialitäten „Alle Gerichte werden mit Sesam-Sandwich zubereitet." statt der Beilage nach Wahl;
--   Vegetarische und Vegane Teller ohne Reis (Reis gibt es nicht mehr, Beilage „Bulgur" seit 20261211110000).
-- Deutsch und alle Übersetzungen. Ein Preis oder Hinweis ändert sich nur, wenn der alte Text genau passt: im Portal
-- geänderte Werte bleiben, ein zweiter Lauf ändert nichts. Nummern ab 0, Stand wie in der Karte (nach 20261211130000).
-- menu-screens/render.mjs liest Preise und deutsche Hinweise für die Bildschirme aus dieser Datei.

do $mig$
declare
  d jsonb;
  r record;
  u record;
  v_lang text;
  v_src text;
  v_lines text[];
  v_t text;
  v_parts text[];
  v_ci int;
  v_ii int;
  v_k int;
  n int := 0;
  h int := 0;
  t int := 0;
begin
  select data into d from public.menus where slug = 'freiburger-kebap' for update;
  if d is null then
    return;
  end if;

  create temp table preise (ci int, ii int, name text, alt text, neu text) on commit drop;
  insert into preise values
    (3, 5, 'Zinger', '11,50', '12,00'),
    (11, 4, 'Falloumi', '10,40', '9,50'),
    (11, 5, 'Freiburger Vegi', '10,40', '10,00'),
    (12, 3, 'Vegi Teller', '14,50', '14,90');

  create temp table hinweise (ci int, alt text, neu text) on commit drop;
  insert into hinweise values
    (3, 'Mit einer Beilage nach Wahl: Pommes, Bulgur oder Reis', 'Alle Gerichte werden mit Sesam-Sandwich zubereitet.'),
    (12, 'Mit einer Beilage nach Wahl (Pommes, Bulgur oder Reis).', 'Mit einer Beilage nach Wahl (Pommes oder Bulgur).'),
    (16, 'Mit einer Beilage nach Wahl (Pommes, Bulgur oder Reis).', 'Mit einer Beilage nach Wahl (Pommes oder Bulgur).');

  -- Übersetzungen der Hinweise: spez = ganzer Hinweis der Spezialitäten (Rubrik 3),
  -- reis = Teil des Hinweises der Vegetarischen und Veganen Teller (Rubrik 12 und 16)
  create temp table uebersetzung (lang text, spez_alt text, spez_neu text, reis_alt text, reis_neu text) on commit drop;
  insert into uebersetzung values
    ('ar', 'مع طبق جانبي حسب الاختيار (بطاطس أو برغل أو أرز).', 'جميع الأطباق تُحضَّر مع خبز الساندويتش بالسمسم.',
           '(بطاطس أو برغل أو أرز)', '(بطاطس أو برغل)'),
    ('el', 'Με συνοδευτικό της επιλογής σας (πατάτες τηγανητές, πλιγούρι ή ρύζι).', 'Όλα τα πιάτα ετοιμάζονται με ψωμί σάντουιτς με σουσάμι.',
           '(πατάτες τηγανητές, πλιγούρι ή ρύζι)', '(πατάτες τηγανητές ή πλιγούρι)'),
    ('en', 'With a side of your choice (fries, bulgur or rice).', 'All dishes are prepared with sesame sandwich bread.',
           '(fries, bulgur or rice)', '(fries or bulgur)'),
    ('es', 'Con una guarnición a elegir (patatas fritas, bulgur o arroz).', 'Todos los platos se preparan con pan de sándwich con sésamo.',
           '(patatas fritas, bulgur o arroz)', '(patatas fritas o bulgur)'),
    ('fa', 'همراه با یک مخلفات به انتخاب شما (سیب‌زمینی سرخ‌کرده، بلغور یا برنج).', 'همه غذاها با نان ساندویچ کنجدی آماده می‌شوند.',
           '(سیب‌زمینی سرخ‌کرده، بلغور یا برنج)', '(سیب‌زمینی سرخ‌کرده یا بلغور)'),
    ('fr', 'Avec un accompagnement au choix (frites, boulgour ou riz).', 'Tous les plats sont préparés avec du pain sandwich au sésame.',
           '(frites, boulgour ou riz)', '(frites ou boulgour)'),
    ('hi', 'आपकी पसंद की साइड डिश (फ़्रेंच फ़्राइज़, बुलगुर या चावल) के साथ।', 'सभी व्यंजन तिल वाली सैंडविच ब्रेड के साथ बनाए जाते हैं।',
           '(फ़्रेंच फ़्राइज़, बुलगुर या चावल)', '(फ़्रेंच फ़्राइज़ या बुलगुर)'),
    ('it', 'Con un contorno a scelta (patatine, bulgur o riso).', 'Tutti i piatti sono preparati con pane per sandwich al sesamo.',
           '(patatine, bulgur o riso)', '(patatine o bulgur)'),
    ('ko', '사이드는 감자튀김, 불구르, 밥 중에서 고르실 수 있습니다.', '모든 요리는 참깨 샌드위치 빵과 함께 준비됩니다.',
           '감자튀김, 불구르, 밥 중에서', '감자튀김 또는 불구르 중에서'),
    ('ku', 'Bi garnîtureke bi bijartina we (patatesên sorkirî, savar an birinc).', 'Hemû xwarin bi nanê sandwîçê yê bi kuncî têne amadekirin.',
           '(patatesên sorkirî, savar an birinc)', '(patatesên sorkirî an savar)'),
    ('ru', 'С гарниром на выбор (картофель фри, булгур или рис).', 'Все блюда готовятся с хлебом для сэндвича с кунжутом.',
           '(картофель фри, булгур или рис)', '(картофель фри или булгур)'),
    ('tr', 'Tercihinize göre garnitür ile (patates kızartması, bulgur veya pilav).', 'Tüm yemekler susamlı sandviç ekmeğiyle hazırlanır.',
           '(patates kızartması, bulgur veya pilav)', '(patates kızartması veya bulgur)'),
    ('ur', 'آپ کی پسند کی سائیڈ ڈش (فرنچ فرائز، بلغور یا چاول) کے ساتھ۔', 'تمام کھانے تل والی سینڈوچ بریڈ کے ساتھ تیار کیے جاتے ہیں۔',
           '(فرنچ فرائز، بلغور یا چاول)', '(فرنچ فرائز یا بلغور)'),
    ('zh', '可选一份配菜（薯条、布格麦或米饭）。', '所有菜品均配芝麻三明治面包。',
           '（薯条、布格麦或米饭）', '（薯条或布格麦）');

  -- Preise im Original
  for r in select * from preise loop
    if d #>> array['categories', r.ci::text, 'items', r.ii::text, 'name'] = r.name
       and d #>> array['categories', r.ci::text, 'items', r.ii::text, 'price'] = r.alt then
      d := jsonb_set(d, array['categories', r.ci::text, 'items', r.ii::text, 'price'], to_jsonb(r.neu));
      n := n + 1;
    end if;
  end loop;

  -- Hinweise im Original
  for r in select * from hinweise loop
    if d #>> array['categories', r.ci::text, 'note'] = r.alt then
      d := jsonb_set(d, array['categories', r.ci::text, 'note'], to_jsonb(r.neu));
      h := h + 1;
    end if;
  end loop;
  raise notice 'Preise geändert: %, Hinweise geändert: %', n, h;

  -- Übersetzungen: Rubrikzeilen („# Titel | Hinweis") und Gerichtzeilen („Name | Preis | …") nach Nummer gezählt
  -- wie parseMenuText (leere Zeilen zählen nicht, Rubrik ohne Titel und Gericht ohne Name auch nicht)
  for v_lang, v_src in select key, value from jsonb_each_text(d -> 'translations') loop
    select * into u from uebersetzung where lang = v_lang;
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
        if u.lang is not null then
          v_parts := string_to_array(v_lines[v_k], '|');
          if v_ci = 3 and array_length(v_parts, 1) = 2 and btrim(v_parts[2]) = u.spez_alt then
            v_parts[2] := ' ' || u.spez_neu;
            t := t + 1;
          elsif v_ci in (12, 16) and array_length(v_parts, 1) = 2 and strpos(v_parts[2], u.reis_alt) > 0 then
            v_parts[2] := replace(v_parts[2], u.reis_alt, u.reis_neu);
            t := t + 1;
          end if;
          v_lines[v_k] := array_to_string(v_parts, '|');
        end if;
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
  raise notice 'Hinweise in Übersetzungen geändert: % (erwartet 42)', t;

  update public.menus set data = d where slug = 'freiburger-kebap';
end
$mig$;
