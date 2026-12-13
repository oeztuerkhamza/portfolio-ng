-- Divan grillt nicht über Holzkohle: Begrüßung und Grill-Rubrik in den
-- Übersetzungen nennen keine Holzkohle, keine Glut und kein offenes Feuer mehr.

update public.menus set data = jsonb_set(data, '{welcome}', $j${
  "de": "Willkommen bei Divan.\nAm Grill – dem Ocak – entsteht, wofür Anatolien berühmt ist: frisch Gegrilltes, reiche Gewürze und Gastfreundschaft von Herzen.",
  "en": "Welcome to Divan.\nAt the grill – the ocak – we cook what Anatolia is famous for: freshly grilled food, rich spices and heartfelt hospitality.",
  "tr": "Divan’a hoş geldiniz.\nOcakbaşında Anadolu’yu ünlü yapan her şey var: taze ızgaralar, zengin baharatlar ve gönülden misafirperverlik.",
  "ar": "أهلًا بكم في Divan.\nعلى الشواية – الأوجاق – يولد ما اشتهرت به الأناضول: مشاوي طازجة، وتوابل غنية، وكرم ضيافة من القلب.",
  "el": "Καλώς ήρθατε στο Divan.\nΣτη ψησταριά – το οτζάκ – γεννιέται ό,τι έκανε την Ανατολία διάσημη: φρεσκοψημένα φαγητά, πλούσια μπαχαρικά και φιλοξενία από καρδιάς.",
  "es": "Bienvenidos a Divan.\nEn la parrilla – el ocak – nace lo que hace famosa a Anatolia: carnes recién asadas, especias intensas y hospitalidad de corazón.",
  "fa": "به Divan خوش آمدید.\nروی کباب‌پز – اوجاق – همان چیزی پخته می‌شود که آناتولی به آن مشهور است: کباب تازه، ادویه‌های غنی و مهمان‌نوازی از ته دل.",
  "fr": "Bienvenue chez Divan.\nAu gril – l’ocak – naît ce qui fait la renommée de l’Anatolie : des grillades minute, des épices généreuses et une hospitalité sincère.",
  "hi": "Divan में आपका स्वागत है।\nग्रिल – ओजाक – पर वही बनता है जिसके लिए अनातोलिया मशहूर है: ताज़ा ग्रिल किए व्यंजन, भरपूर मसाले और दिल से मेहमाननवाज़ी।",
  "it": "Benvenuti da Divan.\nAlla griglia – l’ocak – nasce ciò per cui l’Anatolia è famosa: grigliate fresche, spezie ricche e un’ospitalità che viene dal cuore.",
  "ko": "Divan에 오신 것을 환영합니다.\n그릴, 오작(Ocak)에서 아나톨리아가 자랑하는 맛이 탄생합니다. 갓 구운 요리, 풍부한 향신료, 그리고 진심 어린 환대.",
  "ku": "Bi xêr hatin Divanê.\nLi ser mangalê – ocak – tiştê ku Anatolya pê navdar e çêdibe: goştê teze yê biraştî, biharatên dewlemend û mêvanperweriya ji dil.",
  "ru": "Добро пожаловать в Divan.\nНа гриле – оджаке – рождается то, чем славится Анатолия: свежие блюда с гриля, щедрые специи и сердечное гостеприимство.",
  "ur": "Divan میں خوش آمدید۔\nگرل – اوجاق – پر وہی تیار ہوتا ہے جس کی وجہ سے اناطولیہ مشہور ہے: تازہ گرل کیے پکوان، بھرپور مسالے اور دل سے مہمان نوازی۔",
  "zh": "欢迎光临 Divan。\n在烤炉（Ocak）上，诞生安纳托利亚闻名的味道：现烤美食、浓郁的香料与发自内心的热情款待。"
}$j$::jsonb)
where slug = 'divan';

update public.menus set data = jsonb_set(data, '{translations}', (
  select jsonb_object_agg(k, case k
    when 'en' then replace(v, E'# From the charcoal grill\n', E'# Grill specialities\n')
    when 'fr' then replace(v, E'# Grillades au charbon de bois\n', E'# Grillades\n')
    when 'ar' then replace(v, E'# مشاوي على الفحم\n', E'# مشاوي\n')
    when 'fa' then replace(v, '# کباب‌های ذغالی |', '# کباب‌ها |')
    when 'hi' then replace(v, '# चारकोल ग्रिल |', '# ग्रिल विशेष व्यंजन |')
    when 'ko' then replace(v, '# 숯불 그릴 |', '# 그릴 특선 |')
    when 'ur' then replace(v, E'# کوئلے کی گرل سے\n', E'# گرل سے\n')
    when 'zh' then replace(v, '# 炭火烧烤 |', '# 烧烤特色 |')
    when 'ru' then replace(replace(v, E'# С мангала\n', E'# Блюда на гриле\n'), 'Ассорти с мангала', 'Ассорти с гриля')
    else v end)
  from jsonb_each_text(data->'translations') t(k, v)))
where slug = 'divan';
