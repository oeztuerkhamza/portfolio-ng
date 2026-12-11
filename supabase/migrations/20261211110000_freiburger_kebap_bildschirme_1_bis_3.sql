-- Freiburger Kebap: Änderungen vom 11.12.2026 für Bildschirm 1 (Fleisch), 2 (Pide/Börek/Boxen/Beilagen/Bowls) und 3 (vegan).
-- Preise, Hinweise, entfernte Gerichte und die neue Reihenfolge der veganen Rubriken – in der deutschen Karte und
-- in allen 14 Übersetzungen (diese sind Textblöcke, die nach Rubrik- und Gerichtsnummer zur Karte passen).
-- Rubrik- und Gerichtsnummern ab 0, Stand vor dieser Migration.

create or replace function pg_temp.fk_note(cats jsonb, ci int) returns text language plpgsql as $f$
declare h text := cats -> ci ->> 'head'; p int := position(' | ' in h);
begin return case when p > 0 then substr(h, p + 3) end; end $f$;

create or replace function pg_temp.fk_set_note(cats jsonb, ci int, note text) returns jsonb language plpgsql as $f$
declare h text := cats -> ci ->> 'head'; p int := position(' | ' in h);
begin
  return jsonb_set(cats, array[ci::text, 'head'], to_jsonb((case when p > 0 then left(h, p - 1) else h end) || ' | ' || note));
end $f$;

create or replace function pg_temp.fk_tr(blob text, t jsonb) returns text language plpgsql as $f$
declare
  cats jsonb := '[]'; line text; n int; a text; parts text[]; res text := '';
  counts int[] := array[6,5,11,7,4,11,8,6,5,3,36,6,4,9,9,3,6,4,5,4];
  neworder int[] := array[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,16,18,17,15,19];
  out_cats jsonb := '[]'; i int;
begin
  foreach line in array string_to_array(blob, E'\n') loop
    if btrim(line) = '' then continue; end if;
    if line like '#%' then
      cats := cats || jsonb_build_array(jsonb_build_object('head', line, 'items', '[]'::jsonb));
    else
      n := jsonb_array_length(cats) - 1;
      cats := jsonb_set(cats, array[n::text, 'items'], (cats -> n -> 'items') || to_jsonb(line));
    end if;
  end loop;
  if jsonb_array_length(cats) <> 20 then raise exception 'Übersetzung hat % Rubriken', jsonb_array_length(cats); end if;
  for i in 0..19 loop
    if jsonb_array_length(cats -> i -> 'items') <> counts[i + 1] then raise exception 'Rubrik % hat % Gerichte', i, jsonb_array_length(cats -> i -> 'items'); end if;
  end loop;

  a := replace(pg_temp.fk_note(cats, 0), '+2,50', '2,50');
  if a = pg_temp.fk_note(cats, 0) then raise exception 'Extra-Fleisch-Hinweis nicht gefunden'; end if;
  cats := pg_temp.fk_set_note(cats, 1, (t ->> 'B') || '. ' || a);
  cats := pg_temp.fk_set_note(cats, 3, pg_temp.fk_note(cats, 12));
  cats := pg_temp.fk_set_note(cats, 0, a);
  cats := pg_temp.fk_set_note(cats, 4, replace(pg_temp.fk_note(cats, 4), '+2,50', '2,50'));
  cats := pg_temp.fk_set_note(cats, 6, pg_temp.fk_note(cats, 6) || '. ' || (t ->> 'egg'));
  cats := pg_temp.fk_set_note(cats, 7, pg_temp.fk_note(cats, 7) || '. ' || (t ->> 'egg'));
  cats := pg_temp.fk_set_note(cats, 13, t ->> 'F');

  parts := string_to_array(cats -> 5 -> 'items' ->> 3, ' | ');
  parts[1] := t ->> 'bulgur';
  cats := jsonb_set(cats, '{5,items,3}', to_jsonb(array_to_string(parts, ' | ')));
  parts := string_to_array(cats -> 12 -> 'items' ->> 3, ' | ');
  parts[3] := t ->> 'G';
  cats := jsonb_set(cats, '{12,items,3}', to_jsonb(array_to_string(parts, ' | ')));

  cats := cats #- '{2,items,9}';
  cats := cats #- '{16,items,5}';
  foreach i in array neworder loop out_cats := out_cats || jsonb_build_array(cats -> i); end loop;
  for i in 0..jsonb_array_length(out_cats) - 1 loop
    res := res || case when i > 0 then E'\n\n' else '' end || (out_cats -> i ->> 'head')
        || (select coalesce(string_agg(E'\n' || x, '' order by o), '') from jsonb_array_elements_text(out_cats -> i -> 'items') with ordinality as e(x, o));
  end loop;
  return res;
end $f$;

do $m$
declare
  d jsonb; cats jsonb; t jsonb := $j${"ar": {"egg": "بيضة إضافية 1,00 €", "bulgur": "برغل", "B": "مع طبق جانبي حسب الاختيار: بطاطس أو برغل", "F": "مع برغل وخضار مشوية وسلطة، مع إضافة حسب الاختيار (يمكن تحضيرها نباتية).", "G": "مع فلافل وحلومي مشوي وخضار وجبنة طرية وسلطة وصلصة"}, "el": {"egg": "Έξτρα αυγό 1,00 €", "bulgur": "Πλιγούρι", "B": "Με συνοδευτικό της επιλογής σας: πατάτες ή πλιγούρι", "F": "Με πλιγούρι, ψητά λαχανικά και σαλάτα – συν ένα topping της επιλογής σας (και vegan).", "G": "Με φαλάφελ, ψητό χαλούμι, λαχανικά, μαλακό τυρί, σαλάτα και σάλτσα"}, "en": {"egg": "Extra egg 1,00 €", "bulgur": "Bulgur", "B": "With a side of your choice: fries or bulgur", "F": "With bulgur, grilled vegetables and salad – plus a topping of your choice (vegan option available).", "G": "With falafel, grilled halloumi, vegetables, soft cheese, salad and sauce"}, "es": {"egg": "Huevo extra 1,00 €", "bulgur": "Bulgur", "B": "Con guarnición a elegir: patatas fritas o bulgur", "F": "Con bulgur, verduras a la parrilla y ensalada – más un topping a elegir (también vegano).", "G": "Con falafel, halloumi a la parrilla, verduras, queso fresco, ensalada y salsa"}, "fa": {"egg": "تخم‌مرغ اضافه 1,00 €", "bulgur": "بلغور", "B": "با یک مخلفات به انتخاب شما: سیب‌زمینی سرخ‌کرده یا بلغور", "F": "با بلغور، سبزیجات کبابی و سالاد – به‌علاوه یک تاپینگ به انتخاب شما (امکان وگان).", "G": "با فلافل، هالومی کبابی، سبزیجات، پنیر نرم، سالاد و سس"}, "fr": {"egg": "Œuf supplémentaire 1,00 €", "bulgur": "Boulgour", "B": "Avec un accompagnement au choix : frites ou boulgour", "F": "Avec du boulgour, des légumes grillés et de la salade – plus un topping au choix (aussi en version vegan).", "G": "Avec falafel, halloumi grillé, légumes, fromage frais, salade et sauce"}, "hi": {"egg": "अतिरिक्त अंडा 1,00 €", "bulgur": "बुलगुर", "B": "अपनी पसंद की एक साइड के साथ: फ्राइज़ या बुलगुर", "F": "बुलगुर, ग्रिल्ड सब्ज़ियों और सलाद के साथ – साथ में अपनी पसंद की टॉपिंग (वीगन भी संभव)।", "G": "फलाफल, ग्रिल्ड हल्लूमी, सब्ज़ियाँ, सॉफ्ट चीज़, सलाद और सॉस के साथ"}, "it": {"egg": "Uovo extra 1,00 €", "bulgur": "Bulgur", "B": "Con un contorno a scelta: patatine fritte o bulgur", "F": "Con bulgur, verdure grigliate e insalata – più un topping a scelta (anche vegano).", "G": "Con falafel, halloumi grigliato, verdure, formaggio fresco, insalata e salsa"}, "ko": {"egg": "계란 추가 1,00 €", "bulgur": "불구르", "B": "선택 사이드 1가지: 감자튀김 또는 불구르", "F": "불구르, 구운 채소, 샐러드와 함께 – 선택 토핑 1가지 (비건 가능).", "G": "팔라펠, 구운 할루미, 채소, 소프트 치즈, 샐러드, 소스 포함"}, "ku": {"egg": "Hêkê zêde 1,00 €", "bulgur": "Savar", "B": "Bi garnîtureke bi bijartina we: patatesên sorkirî an savar", "F": "Bi savar, sebzeyên biraştî û selete, û malzemeyeke bi bijartina we (vegan jî dibe).", "G": "Bi falafel, halloumiya biraştî, sebze, penîrê nerm, selete û sos"}, "ru": {"egg": "Яйцо дополнительно 1,00 €", "bulgur": "Булгур", "B": "С гарниром на выбор: картофель фри или булгур", "F": "С булгуром, овощами гриль и салатом – плюс топпинг на выбор (можно веганский).", "G": "С фалафелем, жареным халуми, овощами, мягким сыром, салатом и соусом"}, "tr": {"egg": "Ekstra yumurta 1,00 €", "bulgur": "Bulgur", "B": "Tercihinize göre garnitür ile: patates kızartması veya bulgur", "F": "Bulgur, ızgara sebze ve salata ile; yanında tercihinize göre bir toping (vegan yapılabilir).", "G": "Falafel, ızgara hellim, sebze, beyaz peynir, salata ve sos ile"}, "ur": {"egg": "اضافی انڈا 1,00 €", "bulgur": "بلغور", "B": "اپنی پسند کی ایک سائیڈ کے ساتھ: فرائز یا بلغور", "F": "بلغور، گرلڈ سبزیوں اور سلاد کے ساتھ – ساتھ اپنی پسند کی ٹاپنگ (ویگن بھی ممکن)۔", "G": "فلافل، گرلڈ ہلومی، سبزیوں، نرم پنیر، سلاد اور ساس کے ساتھ"}, "zh": {"egg": "加蛋 1,00 €", "bulgur": "布格麦", "B": "配一份可选配菜：薯条或布格麦", "F": "配布格麦、烤蔬菜和沙拉——另可选一种配料（可做纯素）。", "G": "配炸豆丸子、烤哈罗米奶酪、蔬菜、软奶酪、沙拉和酱汁"}}$j$::jsonb; lang text; i int;
begin
  select data into d from public.menus where slug = 'freiburger-kebap' for update;
  if d is null then raise exception 'Karte freiburger-kebap fehlt'; end if;
  cats := d -> 'categories';
  if jsonb_array_length(cats) <> 20 or cats -> 2 -> 'items' -> 9 ->> 'name' <> 'Vegan Köfte Box'
     or cats -> 16 -> 'items' -> 5 ->> 'name' <> 'Vegane Köfte' or cats -> 5 -> 'items' -> 3 ->> 'name' <> 'Reis oder Bulgur' then
    raise exception 'Karte hat nicht den erwarteten Stand';
  end if;

  -- Hinweise
  cats := jsonb_set(cats, '{0,note}', '"Extra Fleisch 2,50 €"');
  cats := jsonb_set(cats, '{1,note}', '"Mit einer Beilage nach Wahl: Pommes oder Bulgur. Extra Fleisch 2,50 €"');
  cats := jsonb_set(cats, '{3,note}', '"Mit einer Beilage nach Wahl: Pommes, Bulgur oder Reis"');
  cats := jsonb_set(cats, '{4,note}', '"Extra Fleisch 2,50 €"');
  cats := jsonb_set(cats, '{6,note}', '"Jede Pide mit Beilagensalat +4,00 €. Extra Ei 1,00 €"');
  cats := jsonb_set(cats, '{7,note}', '"Jeder Börek mit Beilagensalat +4,00 €. Extra Ei 1,00 €"');
  cats := jsonb_set(cats, '{13,note}', '"Mit Bulgur, Grillgemüse und Salat – dazu ein Topping nach Wahl (auch vegan möglich)."');
  cats := jsonb_set(cats, '{12,items,3,desc}', '"Mit Falafel, gegrilltem Halloumi, Gemüse, Weichkäse, Salat und Soße"');

  -- Preise
  cats := jsonb_set(cats, '{4,items,1,price}', '"10,00"');
  cats := jsonb_set(cats, '{5,items,0,price}', '"4,50"');
  cats := jsonb_set(cats, '{5,items,3,price}', '"5,00"');
  cats := jsonb_set(cats, '{5,items,3,name}', '"Bulgur"');
  cats := jsonb_set(cats, '{5,items,5,price}', '"5,00"');
  cats := jsonb_set(cats, '{5,items,6,price}', '"1,00"');
  cats := jsonb_set(cats, '{5,items,7,price}', '"1,00"');
  cats := jsonb_set(cats, '{5,items,10,price}', '"1,00"');
  cats := jsonb_set(cats, '{7,items,1,price}', '"10,00"');
  cats := jsonb_set(cats, '{7,items,2,price}', '"10,00"');
  for i in 0..8 loop
    cats := jsonb_set(cats, array['13','items',i::text,'price'], to_jsonb(case when i <= 4 then '14,00' else '15,00' end));
    cats := jsonb_set(cats, array['14','items',i::text,'price'], to_jsonb(case when i <= 4 then '12,50' else '13,50' end));
  end loop;
  for i in 0..2 loop cats := jsonb_set(cats, array['15','items',i::text,'price'], '"11,00"'); end loop;
  cats := jsonb_set(cats, '{17,items,3,price}', '"14,00"');

  -- Gerichte entfernen, vegane Rubriken umsortieren
  cats := cats #- '{2,items,9}';
  cats := cats #- '{16,items,5}';
  cats := jsonb_build_array(cats->0,cats->1,cats->2,cats->3,cats->4,cats->5,cats->6,cats->7,cats->8,cats->9,cats->10,cats->11,cats->12,cats->13,cats->14,cats->16,cats->18,cats->17,cats->15,cats->19);
  d := jsonb_set(d, '{categories}', cats);

  for lang in select jsonb_object_keys(t) loop
    if d #>> array['translations', lang] is null then raise exception 'Übersetzung % fehlt', lang; end if;
    d := jsonb_set(d, array['translations', lang], to_jsonb(pg_temp.fk_tr(d #>> array['translations', lang], t -> lang)));
  end loop;
  if (select count(*) from jsonb_object_keys(d -> 'translations')) <> 14 then raise exception 'Es müssen genau 14 Übersetzungen sein'; end if;

  update public.menus set data = d where slug = 'freiburger-kebap';
end $m$;
