-- Palace: Veggie Teller ohne Humus (Wunsch des Inhabers 14.12.2026) – Deutsch und alle Übersetzungen.
update public.menus set data = jsonb_set(data, '{categories}', (
  select jsonb_agg(case when c->>'title' = 'Vegetarische Teller'
    then c || jsonb_build_object('items', (
      select jsonb_agg(case when it->>'name' = 'Veggie Teller'
        then it || '{"desc":"Mit Falafel, Halloumi, Grillgemüse, Weichkäse, Bulgur, Salat und Sauce"}'::jsonb
        else it end order by i)
      from jsonb_array_elements(c->'items') with ordinality u(it, i)))
    else c end order by n)
  from jsonb_array_elements(data->'categories') with ordinality t(c, n)))
where slug = 'palace';

-- ganze Zeile ersetzen: Teile wie „mit Humus, Falafel" kommen in manchen Sprachen auch bei anderen Gerichten vor
with neu(k, alt, neu) as (values
  ('ar', 'طبق فيجي | | مع حمص وفلافل وحلومي وخضار مشوية وجبن طري وبرغل وسلطة وصلصة', 'طبق فيجي | | مع فلافل وحلومي وخضار مشوية وجبن طري وبرغل وسلطة وصلصة'),
  ('el', 'Πιάτο βέτζι | | Με χούμους, φαλάφελ, χαλούμι, λαχανικά σχάρας, μαλακό τυρί, πλιγούρι, σαλάτα και σάλτσα', 'Πιάτο βέτζι | | Με φαλάφελ, χαλούμι, λαχανικά σχάρας, μαλακό τυρί, πλιγούρι, σαλάτα και σάλτσα'),
  ('en', 'Veggie Plate | | With hummus, falafel, halloumi, grilled vegetables, soft cheese, bulgur, salad and sauce', 'Veggie Plate | | With falafel, halloumi, grilled vegetables, soft cheese, bulgur, salad and sauce'),
  ('es', 'Plato veggie | | Con hummus, falafel, halloumi, verduras a la parrilla, queso blando, bulgur, ensalada y salsa', 'Plato veggie | | Con falafel, halloumi, verduras a la parrilla, queso blando, bulgur, ensalada y salsa'),
  ('fa', 'بشقاب وجی | | با حمص، فلافل، حلومی، سبزیجات کبابی، پنیر نرم، بلغور، سالاد و سس', 'بشقاب وجی | | با فلافل، حلومی، سبزیجات کبابی، پنیر نرم، بلغور، سالاد و سس'),
  ('fr', 'Assiette veggie | | Avec houmous, falafels, halloumi, légumes grillés, fromage à pâte molle, boulgour, salade et sauce', 'Assiette veggie | | Avec falafels, halloumi, légumes grillés, fromage à pâte molle, boulgour, salade et sauce'),
  ('hi', 'वेजी प्लेट | | हम्मस, फलाफेल, हलूमी, ग्रिल्ड सब्ज़ियाँ, सॉफ्ट चीज़, बुलगुर, सलाद और सॉस के साथ', 'वेजी प्लेट | | फलाफेल, हलूमी, ग्रिल्ड सब्ज़ियाँ, सॉफ्ट चीज़, बुलगुर, सलाद और सॉस के साथ'),
  ('it', 'Piatto veggie | | Con hummus, falafel, halloumi, verdure grigliate, formaggio morbido, bulgur, insalata e salsa', 'Piatto veggie | | Con falafel, halloumi, verdure grigliate, formaggio morbido, bulgur, insalata e salsa'),
  ('ko', '베지 플레이트 | | 후무스, 팔라펠, 할루미, 구운 채소, 연성 치즈, 불구르, 샐러드, 소스', '베지 플레이트 | | 팔라펠, 할루미, 구운 채소, 연성 치즈, 불구르, 샐러드, 소스'),
  ('ku', 'Tebaqa Veggie | | Bi hummus, falafel, hellîm, sebzeyên biraştî, penîrê nerm, bulgur, selete û sos', 'Tebaqa Veggie | | Bi falafel, hellîm, sebzeyên biraştî, penîrê nerm, bulgur, selete û sos'),
  ('ru', 'Тарелка веджи | | С хумусом, фалафелем, халуми, овощами гриль, мягким сыром, булгуром, салатом и соусом', 'Тарелка веджи | | С фалафелем, халуми, овощами гриль, мягким сыром, булгуром, салатом и соусом'),
  ('tr', 'Veggie Tabağı | | Humus, falafel, hellim, ızgara sebze, beyaz peynir, bulgur, salata ve sos ile', 'Veggie Tabağı | | Falafel, hellim, ızgara sebze, beyaz peynir, bulgur, salata ve sos ile'),
  ('ur', 'ویجی پلیٹ | | حمص، فلافل، حلومی، گرلڈ سبزیاں، نرم پنیر، بلغر، سلاد اور ساس کے ساتھ', 'ویجی پلیٹ | | فلافل، حلومی، گرلڈ سبزیاں، نرم پنیر، بلغر، سلاد اور ساس کے ساتھ'),
  ('zh', '蔬食拼盘 | | 配鹰嘴豆泥、法拉费、哈罗米奶酪、烤蔬菜、软奶酪、碎麦、沙拉和酱汁', '蔬食拼盘 | | 配法拉费、哈罗米奶酪、烤蔬菜、软奶酪、碎麦、沙拉和酱汁'))
update public.menus m set data = jsonb_set(m.data, '{translations}', (
  select jsonb_object_agg(x.k, coalesce((select replace(x.v, E'\n' || neu.alt || E'\n', E'\n' || neu.neu || E'\n') from neu where neu.k = x.k), x.v))
  from jsonb_each_text(m.data->'translations') x(k, v)))
where m.slug = 'palace';
