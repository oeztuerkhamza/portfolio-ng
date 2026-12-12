-- Freiburger Kebap: Fehler in den Übersetzungen berichtigt und "Faijta" zu "Fajita" (deutsche Gerichtsnamen).

do $$
declare r record; d jsonb; t text;
begin
  select data into d from public.menus where slug = 'freiburger-kebap';
  for r in select * from (values
    (E'tr', E'Sadece sos ile ile', E'Sadece sos ile'),
    (E'tr', E'\nPatates |', E'\nPatates kızartması |'),
    (E'tr', E'bir toping', E'bir ek malzeme'),
    (E'es', E'Con solo con salsa', E'Solo con salsa'),
    (E'es', E'Patatas fritas Yufka, pan plano o Sandwich', E'Yufka, pan plano o sándwich con patatas fritas'),
    (E'es', E'Patatas fritas Boniato', E'Boniato frito'),
    (E'es', E'Patatas fritas Kebap', E'Kebap con patatas fritas'),
    (E'it', E'Con solo con salsa', E'Solo con salsa'),
    (E'it', E'Patatine Yufka, pane piatto o Sandwich', E'Yufka, pane piatto o sandwich con patatine'),
    (E'it', E'Patatine fritte Patata dolce', E'Patatine di patata dolce'),
    (E'it', E'Patatine Kebap', E'Kebap con patatine'),
    (E'fr', E'Frites Yufka, pain plat ou Sandwich', E'Yufka, pain plat ou sandwich avec frites'),
    (E'fr', E'Frites Patate douce', E'Frites de patate douce'),
    (E'fr', E'Frites Kebap', E'Kebap aux frites'),
    (E'en', E'Pepperoni peppers', E'Chili peppers'),
    (E'en', E'pepperoni peppers', E'chili peppers'),
    (E'ar', E'مع بالصلصة فقط', E'بالصلصة فقط'),
    (E'ar', E'حمص نباتي صرف', E'حمص نباتي'),
    (E'ar', E'تزاتزيكي نباتي صرف', E'تزاتزيكي نباتي'),
    (E'ar', E'صلصة كوكتيل نباتية صرفة', E'صلصة كوكتيل نباتية'),
    (E'ar', E'صلصة السمسم النباتية الصرفة', E'صلصة السمسم النباتية'),
    (E'fa', E'با فقط با سس', E'فقط با سس'),
    (E'fa', E'سیب‌زمینی کباب |', E'کباب با سیب‌زمینی |'),
    (E'el', E'Χούμους vegan', E'Βίγκαν χούμους'),
    (E'el', E'Τζατζίκι vegan', E'Βίγκαν τζατζίκι'),
    (E'el', E'Σάλτσα κοκτέιλ vegan', E'Βίγκαν σάλτσα κοκτέιλ'),
    (E'el', E'Σάλτσα σουσαμιού vegan', E'Βίγκαν σάλτσα σουσαμιού'),
    (E'zh', E'沙拉金枪鱼', E'金枪鱼沙拉'),
    (E'zh', E'烤肉串鸡肉', E'鸡肉烤肉串'),
    (E'zh', E'烤肉串牛排', E'牛排烤肉串'),
    (E'zh', E'配仅酱汁', E'仅配酱汁'),
    (E'zh', E'盒饭', E'餐盒'),
    (E'zh', E'炸豆丸子', E'法拉费')
  ) as x(lang, alt, neu) loop
    t := d #>> array['translations', r.lang];
    if position(r.alt in t) = 0 then raise exception 'nicht gefunden: % %', r.lang, r.alt; end if;
    d := jsonb_set(d, array['translations', r.lang], to_jsonb(replace(t, r.alt, r.neu)));
  end loop;
  d := jsonb_set(d, '{categories}', replace((d->'categories')::text, 'Faijta', 'Fajita')::jsonb);
  update public.menus set data = d where slug = 'freiburger-kebap';
end $$;
