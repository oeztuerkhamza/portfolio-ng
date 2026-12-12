-- Freiburger Kebap: Namen der Soßen in allen Übersetzungen (bisher nur die Überschrift).

update public.menus m
   set data = jsonb_set(m.data, '{translations}', (
         select jsonb_object_agg(t.k, case when t.v like '%# ' || s.title then t.v || s.items else t.v end)
           from jsonb_each_text(m.data->'translations') as t(k, v)
           join (values
  ('ar', 'الصلصات', E'\nتزاتزيكي\nصلصة كوكتيل\nكريمة الثوم (توم)\nصلصة حارة\nحمص نباتي صرف\nتزاتزيكي نباتي صرف\nصلصة كوكتيل نباتية صرفة\nصلصة السمسم النباتية الصرفة'),
  ('el', 'Σάλτσες', E'\nΤζατζίκι\nΣάλτσα κοκτέιλ\nΚρέμα σκόρδου (τουμ)\nΚαυτερή σάλτσα\nΧούμους vegan\nΤζατζίκι vegan\nΣάλτσα κοκτέιλ vegan\nΣάλτσα σουσαμιού vegan'),
  ('en', 'Sauces', E'\nTzatziki\nCocktail sauce\nGarlic cream (toum)\nHot sauce\nVegan hummus\nVegan tzatziki\nVegan cocktail sauce\nVegan sesame sauce'),
  ('es', 'Salsas', E'\nTzatziki\nSalsa cóctel\nCrema de ajo (toum)\nSalsa picante\nHummus vegano\nTzatziki vegano\nSalsa cóctel vegana\nSalsa de sésamo vegana'),
  ('fa', 'سس‌ها', E'\nتزاتزیکی\nسس کوکتل\nکرم سیر (توم)\nسس تند\nحمص وگان\nتزاتزیکی وگان\nسس کوکتل وگان\nسس کنجد وگان'),
  ('fr', 'Sauces', E'\nTzatziki\nSauce cocktail\nCrème d’ail (toum)\nSauce piquante\nHoumous végan\nTzatziki végan\nSauce cocktail végane\nSauce au sésame végane'),
  ('hi', 'सॉस', E'\nज़ाज़िकी\nकॉकटेल सॉस\nलहसुन क्रीम (तूम)\nतीखी सॉस\nवीगन हुम्मस\nवीगन ज़ाज़िकी\nवीगन कॉकटेल सॉस\nवीगन तिल सॉस'),
  ('it', 'Salse', E'\nTzatziki\nSalsa cocktail\nCrema all’aglio (toum)\nSalsa piccante\nHummus vegano\nTzatziki vegano\nSalsa cocktail vegana\nSalsa al sesamo vegana'),
  ('ko', '소스', E'\n차지키\n칵테일 소스\n마늘 크림 (툼)\n매운 소스\n비건 후무스\n비건 차지키\n비건 칵테일 소스\n비건 참깨 소스'),
  ('ku', 'Sos', E'\nTzatziki\nSosa kokteyl\nKremê sîr (toum)\nSosa tûj\nHumusa vegan\nTzatzikiya vegan\nSosa kokteyl a vegan\nSosa kuncî ya vegan'),
  ('ru', 'Соусы', E'\nДзадзики\nСоус «Коктейль»\nЧесночный крем (тум)\nОстрый соус\nВеганский хумус\nВеганский дзадзики\nВеганский соус «Коктейль»\nВеганский кунжутный соус'),
  ('tr', 'Soslar', E'\nCacık\nKokteyl sos\nSarımsak kreması (tum)\nAcı sos\nVegan humus\nVegan cacık\nVegan kokteyl sos\nVegan susam sosu'),
  ('ur', 'ساسز', E'\nزازیکی\nکاک ٹیل ساس\nلہسن کریم (توم)\nتیز ساس\nویگن حمص\nویگن زازیکی\nویگن کاک ٹیل ساس\nویگن تل ساس'),
  ('zh', '酱料', E'\n希腊黄瓜酸奶酱\n鸡尾酒酱\n蒜蓉酱（toum）\n辣酱\n纯素鹰嘴豆泥\n纯素希腊黄瓜酱\n纯素鸡尾酒酱\n纯素芝麻酱')) as s(k, title, items) using (k)))
 where m.slug = 'freiburger-kebap';
