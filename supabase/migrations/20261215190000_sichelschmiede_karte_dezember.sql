-- Sichelschmiede: Karte an die gedruckte Hauskarte (Stand 07/2026) und die Herbst-/Wildkarte angeglichen.
-- Wildgerichte und Herbstkarte kommen als erste Rubriken dazu; Glühwein, Weißburgunder und Chardonnay,
-- Neuer Süßer neu; Weizen Cola 0,5 l 5,60; Hugo alkoholfrei 0,25 l; Kir Cassis; Roter Bur: Glottertäler Winzer;
-- Kürzel für Beilagen und Kaffee nach Hauskarte. Übersetzungen sind positionsbasiert: die zwei neuen
-- Rubriken werden in jeder Sprache vorne angefügt. Läuft nur auf den bekannten Stand (sonst 0 Zeilen).
with base as (
  select slug, jsonb_insert(jsonb_insert(jsonb_insert((((jsonb_set(jsonb_set(jsonb_set(jsonb_set(jsonb_set(jsonb_set(jsonb_set(jsonb_set(jsonb_set(jsonb_set(jsonb_set(jsonb_set(jsonb_set(jsonb_set(data, '{categories,1,items,0,name}', '"Beilagensalat"'::jsonb), '{categories,1,items,2,desc}', '"mit Schafskäse, Oliven und Peperoni"'::jsonb), '{categories,6,items,2,marks}', '"A,E,H"'::jsonb), '{categories,6,items,3,marks}', '"A,E,H"'::jsonb), '{categories,10,items,4,marks}', '"L"'::jsonb), '{categories,10,items,5,marks}', '"L"'::jsonb), '{categories,10,items,6,marks}', '"L"'::jsonb), '{categories,10,items,9,marks}', '"2,L"'::jsonb), '{categories,10,items,11,name}', '"Glas Tee mit Rum (2 cl)"'::jsonb), '{categories,11,items,12,price}', '"5,60"'::jsonb), '{categories,15,items,12,desc}', '"Glottertäler Winzer"'::jsonb), '{categories,15,items,13,desc}', '"Glottertäler Winzer"'::jsonb), '{categories,17,items,9,name}', '"Kir Cassis mit Sekt (0,1 l)"'::jsonb), '{categories,17,items,17,name}', '"Hugo alkoholfrei (0,25 l)"'::jsonb) #- '{categories,2,items,0,desc}') #- '{categories,11,items,11,desc}') #- '{categories,11,items,12,desc}'), '{categories,10,items,12}', '{"name": "Glühwein (0,25 l)", "price": "3,90"}'::jsonb), '{categories,13,items,9}', '{"name": "Neuer Süßer", "price": "3,90", "desc": "saisonal"}'::jsonb), '{categories,13,items,9}', '{"name": "Weißburgunder und Chardonnay trocken", "price": "7,90"}'::jsonb) as d
  from public.menus
  where slug = 'sichelschmiede'
    and jsonb_array_length(data -> 'categories') = 19
    and data #>> '{categories,17,items,17,name}' = 'Hugo alkoholfrei (0,2 l)'
    and data #>> '{categories,13,items,9,name}' = 'Weißweinschorle'
    and data #>> '{categories,10,items,11,name}' = 'Glas Tee mit Rum'
    and data #>> '{categories,0,title}' = 'Suppen & Vorspeisen'
)
update public.menus m
set data = jsonb_set(
      jsonb_set(b.d, '{categories}', '[{"title": "Wildgerichte", "note": "saisonal", "items": [{"name": "Kleiner Feldsalat", "price": "8,90", "desc": "mit Croutons"}, {"name": "Frischer Feldsalat", "price": "16,90", "desc": "mit Speck und Croutons"}, {"name": "Hirschgulasch", "price": "31,90", "desc": "mit Spätzle und Birnen-Chutney"}, {"name": "Gänsekeule", "price": "31,90", "desc": "mit Orangenjus, Knödel und Rotkraut"}]}, {"title": "Herbstkarte", "note": "saisonal", "items": [{"name": "Kürbiscremesuppe", "price": "8,90", "desc": "hausgemacht, mit Kürbiskernöl"}, {"name": "Tagliatelle mit Kürbisragout", "price": "20,80", "desc": "mit karamellisierten Walnüssen, dazu gemischter Salat"}, {"name": "Steinpilze „à la crème“", "price": "23,90", "desc": "mit Knödel oder Spätzle, dazu gemischter Salat"}, {"name": "Steinpilze „à la crème“ mit Pute", "price": "26,90", "desc": "mit Knödel oder Spätzle, dazu gemischter Salat"}, {"name": "Steinpilze „à la crème“ mit Schweinemedaillons", "price": "31,90", "desc": "mit Knödel oder Spätzle, dazu gemischter Salat"}, {"name": "Steinpilze „à la crème“ mit argentinischem Rumpsteak", "price": "37,90", "desc": "mit Knödel oder Spätzle, dazu gemischter Salat"}]}]'::jsonb || (b.d -> 'categories')),
      '{translations}',
      (select jsonb_object_agg(t.k, to_jsonb(coalesce(x.pre, '') || t.v))
       from jsonb_each_text(b.d -> 'translations') t(k, v)
       left join (values ('en', '# Game dishes | seasonal
Small lamb’s lettuce salad | 8,90 | with croutons
Fresh lamb’s lettuce salad | 16,90 | with bacon and croutons
Venison goulash | 31,90 | with spaetzle and pear chutney
Goose leg | 31,90 | with orange jus, dumplings and red cabbage

# Autumn menu | seasonal
Cream of pumpkin soup | 8,90 | homemade, with pumpkin seed oil
Tagliatelle with pumpkin ragout | 20,80 | with caramelised walnuts and mixed salad
Porcini “à la crème” | 23,90 | with dumplings or spaetzle and mixed salad
Porcini “à la crème” with turkey | 26,90 | with dumplings or spaetzle and mixed salad
Porcini “à la crème” with pork medallions | 31,90 | with dumplings or spaetzle and mixed salad
Porcini “à la crème” with Argentinian rump steak | 37,90 | with dumplings or spaetzle and mixed salad

'), ('fr', '# Gibier | de saison
Petite salade de mâche | 8,90 | aux croûtons
Salade de mâche fraîche | 16,90 | aux lardons et croûtons
Goulasch de cerf | 31,90 | avec spaetzle et chutney de poires
Cuisse d’oie | 31,90 | jus à l’orange, knödel et chou rouge

# Carte d’automne | de saison
Velouté de potiron | 8,90 | maison, à l’huile de pépins de courge
Tagliatelle au ragoût de potiron | 20,80 | aux noix caramélisées, salade mixte
Cèpes « à la crème » | 23,90 | avec knödel ou spaetzle, salade mixte
Cèpes « à la crème » et dinde | 26,90 | avec knödel ou spaetzle, salade mixte
Cèpes « à la crème » et médaillons de porc | 31,90 | avec knödel ou spaetzle, salade mixte
Cèpes « à la crème » et rumsteck argentin | 37,90 | avec knödel ou spaetzle, salade mixte

'), ('it', '# Selvaggina | di stagione
Piccola insalata di songino | 8,90 | con crostini
Insalata di songino fresca | 16,90 | con speck e crostini
Gulasch di cervo | 31,90 | con spätzle e chutney di pere
Coscia d’oca | 31,90 | con fondo all’arancia, canederli e cavolo rosso

# Menù d’autunno | di stagione
Crema di zucca | 8,90 | fatta in casa, con olio di semi di zucca
Tagliatelle al ragù di zucca | 20,80 | con noci caramellate e insalata mista
Porcini “à la crème” | 23,90 | con canederli o spätzle e insalata mista
Porcini “à la crème” con tacchino | 26,90 | con canederli o spätzle e insalata mista
Porcini “à la crème” con medaglioni di maiale | 31,90 | con canederli o spätzle e insalata mista
Porcini “à la crème” con controfiletto argentino | 37,90 | con canederli o spätzle e insalata mista

'), ('es', '# Platos de caza | de temporada
Ensalada pequeña de canónigos | 8,90 | con picatostes
Ensalada fresca de canónigos | 16,90 | con beicon y picatostes
Gulasch de ciervo | 31,90 | con spätzle y chutney de pera
Muslo de oca | 31,90 | con jugo de naranja, knödel y lombarda

# Carta de otoño | de temporada
Crema de calabaza | 8,90 | casera, con aceite de pepitas de calabaza
Tagliatelle con ragú de calabaza | 20,80 | con nueces caramelizadas y ensalada mixta
Boletus «à la crème» | 23,90 | con knödel o spätzle y ensalada mixta
Boletus «à la crème» con pavo | 26,90 | con knödel o spätzle y ensalada mixta
Boletus «à la crème» con medallones de cerdo | 31,90 | con knödel o spätzle y ensalada mixta
Boletus «à la crème» con rumsteak argentino | 37,90 | con knödel o spätzle y ensalada mixta

'), ('el', '# Πιάτα με κυνήγι | εποχής
Μικρή σαλάτα με μαρούλι αγρού | 8,90 | με κρουτόν
Φρέσκια σαλάτα με μαρούλι αγρού | 16,90 | με μπέικον και κρουτόν
Γκούλας ελαφιού | 31,90 | με σπέτσλε και τσάτνεϊ αχλαδιού
Μπούτι χήνας | 31,90 | με σάλτσα πορτοκαλιού, κνέντελ και κόκκινο λάχανο

# Φθινοπωρινό μενού | εποχής
Κρεμώδης σούπα κολοκύθας | 8,90 | σπιτική, με λάδι κολοκυθόσπορου
Ταλιατέλες με ραγού κολοκύθας | 20,80 | με καραμελωμένα καρύδια και ανάμεικτη σαλάτα
Βασιλομανίταρα «à la crème» | 23,90 | με κνέντελ ή σπέτσλε και ανάμεικτη σαλάτα
Βασιλομανίταρα «à la crème» με γαλοπούλα | 26,90 | με κνέντελ ή σπέτσλε και ανάμεικτη σαλάτα
Βασιλομανίταρα «à la crème» με μενταγιόν χοιρινού | 31,90 | με κνέντελ ή σπέτσλε και ανάμεικτη σαλάτα
Βασιλομανίταρα «à la crème» με αργεντίνικο ραμστέικ | 37,90 | με κνέντελ ή σπέτσλε και ανάμεικτη σαλάτα

'), ('ru', '# Блюда из дичи | сезонное
Маленький салат из корна | 8,90 | с гренками
Свежий салат из корна | 16,90 | с беконом и гренками
Гуляш из оленины | 31,90 | со шпецле и грушевым чатни
Гусиная ножка | 31,90 | с апельсиновым соусом, кнедликами и красной капустой

# Осеннее меню | сезонное
Крем-суп из тыквы | 8,90 | домашний, с тыквенным маслом
Тальятелле с тыквенным рагу | 20,80 | с карамелизированными грецкими орехами и смешанным салатом
Белые грибы «à la crème» | 23,90 | с кнедликами или шпецле и смешанным салатом
Белые грибы «à la crème» с индейкой | 26,90 | с кнедликами или шпецле и смешанным салатом
Белые грибы «à la crème» со свиными медальонами | 31,90 | с кнедликами или шпецле и смешанным салатом
Белые грибы «à la crème» с аргентинским ромштексом | 37,90 | с кнедликами или шпецле и смешанным салатом

'), ('tr', '# Av etleri | mevsimlik
Küçük kuzu kulağı salatası | 8,90 | kruton ile
Taze kuzu kulağı salatası | 16,90 | pastırmalı (Speck) ve kruton ile
Geyik gulaşı | 31,90 | Spätzle ve armut çatnisi ile
Kaz budu | 31,90 | portakal sosu, Knödel ve kırmızı lahana ile

# Sonbahar menüsü | mevsimlik
Balkabağı çorbası | 8,90 | ev yapımı, kabak çekirdeği yağı ile
Balkabağı raguli tagliatelle | 20,80 | karamelize ceviz ve karışık salata ile
Kremalı porçini mantarı | 23,90 | Knödel veya Spätzle ve karışık salata ile
Kremalı porçini mantarı, hindi ile | 26,90 | Knödel veya Spätzle ve karışık salata ile
Kremalı porçini mantarı, domuz madalyon ile | 31,90 | Knödel veya Spätzle ve karışık salata ile
Kremalı porçini mantarı, Arjantin antrikot ile | 37,90 | Knödel veya Spätzle ve karışık salata ile

'), ('ku', '# Xwarinên nêçîrê | demsalî
Seleta biçûk a feldsalatê | 8,90 | bi kruton
Seleta teze ya feldsalatê | 16,90 | bi speck û kruton
Gulaşa goştê xezalê | 31,90 | bi Spätzle û çatniya hirmiyan
Ranê qazê | 31,90 | bi sosa porteqalan, Knödel û kelema sor

# Menuya payîzê | demsalî
Şorbeya kremî ya kundiran | 8,90 | malê, bi rûnê tovên kundiran
Tagliatelle bi raguya kundiran | 20,80 | bi gwîzên karamelîzekirî û seleta tevlihev
Kivarkên porçînî bi krem | 23,90 | bi Knödel an Spätzle û seleta tevlihev
Kivarkên porçînî bi krem û elok | 26,90 | bi Knödel an Spätzle û seleta tevlihev
Kivarkên porçînî bi krem û medalyonên goştê berazî | 31,90 | bi Knödel an Spätzle û seleta tevlihev
Kivarkên porçînî bi krem û rumpsteaka arjantînî | 37,90 | bi Knödel an Spätzle û seleta tevlihev

'), ('ar', '# أطباق لحوم الصيد | موسمي
سلطة خس الحمل صغيرة | 8,90 | مع الخبز المحمص
سلطة خس الحمل الطازجة | 16,90 | مع لحم مقدد وخبز محمص
غولاش لحم الغزال | 31,90 | مع شبيتسله وصلصة الكمثرى
فخذ الإوز | 31,90 | مع صلصة البرتقال وكنودل وملفوف أحمر

# قائمة الخريف | موسمي
شوربة اليقطين بالكريمة | 8,90 | محضّرة في المنزل، مع زيت بذور اليقطين
تالياتيلي مع راغو اليقطين | 20,80 | مع جوز مكرمل وسلطة مشكلة
فطر بورشيني بالكريمة | 23,90 | مع كنودل أو شبيتسله وسلطة مشكلة
فطر بورشيني بالكريمة مع الديك الرومي | 26,90 | مع كنودل أو شبيتسله وسلطة مشكلة
فطر بورشيني بالكريمة مع مداليون لحم الخنزير | 31,90 | مع كنودل أو شبيتسله وسلطة مشكلة
فطر بورشيني بالكريمة مع رامب ستيك أرجنتيني | 37,90 | مع كنودل أو شبيتسله وسلطة مشكلة

'), ('fa', '# غذاهای گوشت شکار | فصلی
سالاد کوچک کاهوی بره | 8,90 | با کروتون
سالاد تازه کاهوی بره | 16,90 | با بیکن و کروتون
گولاش گوشت گوزن | 31,90 | با اشپتسله و چاتنی گلابی
ران غاز | 31,90 | با سس پرتقال، کنودل و کلم قرمز

# منوی پاییزی | فصلی
سوپ خامه‌ای کدو حلوایی | 8,90 | خانگی، با روغن تخمه کدو
تالیاتله با راگوی کدو حلوایی | 20,80 | با گردوی کاراملی و سالاد مخلوط
قارچ پورچینی خامه‌ای | 23,90 | با کنودل یا اشپتسله و سالاد مخلوط
قارچ پورچینی خامه‌ای با بوقلمون | 26,90 | با کنودل یا اشپتسله و سالاد مخلوط
قارچ پورچینی خامه‌ای با مدالیون گوشت خوک | 31,90 | با کنودل یا اشپتسله و سالاد مخلوط
قارچ پورچینی خامه‌ای با استیک رامپ آرژانتینی | 37,90 | با کنودل یا اشپتسله و سالاد مخلوط

'), ('ur', '# شکار کے گوشت کے پکوان | موسمی
چھوٹا لیمبز لیٹس سلاد | 8,90 | کروٹونز کے ساتھ
تازہ لیمبز لیٹس سلاد | 16,90 | بیکن اور کروٹونز کے ساتھ
ہرن کا گولاش | 31,90 | شپیٹزلے اور ناشپاتی کی چٹنی کے ساتھ
بطخ (ہنس) کی ران | 31,90 | اورنج ساس، کنوڈل اور سرخ گوبھی کے ساتھ

# خزاں کا مینو | موسمی
کدو کا کریمی سوپ | 8,90 | گھر کا بنا، کدو کے بیجوں کے تیل کے ساتھ
کدو راگو کے ساتھ تالیاتیلے | 20,80 | کیریملائزڈ اخروٹ اور مکس سلاد کے ساتھ
کریمی پورچینی مشروم | 23,90 | کنوڈل یا شپیٹزلے اور مکس سلاد کے ساتھ
کریمی پورچینی مشروم، ٹرکی کے ساتھ | 26,90 | کنوڈل یا شپیٹزلے اور مکس سلاد کے ساتھ
کریمی پورچینی مشروم، پورک میڈیلینز کے ساتھ | 31,90 | کنوڈل یا شپیٹزلے اور مکس سلاد کے ساتھ
کریمی پورچینی مشروم، ارجنٹائنی رمپ اسٹیک کے ساتھ | 37,90 | کنوڈل یا شپیٹزلے اور مکس سلاد کے ساتھ

'), ('hi', '# शिकार के मांस के व्यंजन | मौसमी
छोटा लैम्ब्स लेट्यूस सलाद | 8,90 | क्रूटॉन के साथ
ताज़ा लैम्ब्स लेट्यूस सलाद | 16,90 | बेकन और क्रूटॉन के साथ
हिरन का गुलाश | 31,90 | श्पेट्ज़ले और नाशपाती की चटनी के साथ
हंस की टांग | 31,90 | संतरे की सॉस, क्नेडल और लाल पत्तागोभी के साथ

# पतझड़ मेन्यू | मौसमी
कद्दू का क्रीमी सूप | 8,90 | घर का बना, कद्दू के बीज के तेल के साथ
कद्दू रागू के साथ टैग्लियाटेल | 20,80 | कैरामेलाइज़्ड अखरोट और मिक्स सलाद के साथ
क्रीमी पोर्चिनी मशरूम | 23,90 | क्नेडल या श्पेट्ज़ले और मिक्स सलाद के साथ
क्रीमी पोर्चिनी मशरूम, टर्की के साथ | 26,90 | क्नेडल या श्पेट्ज़ले और मिक्स सलाद के साथ
क्रीमी पोर्चिनी मशरूम, पोर्क मेडेलियन के साथ | 31,90 | क्नेडल या श्पेट्ज़ले और मिक्स सलाद के साथ
क्रीमी पोर्चिनी मशरूम, अर्जेंटीनी रंप स्टेक के साथ | 37,90 | क्नेडल या श्पेट्ज़ले और मिक्स सलाद के साथ

'), ('zh', '# 野味菜品 | 季节限定
小份野苣沙拉 | 8,90 | 配面包丁
新鲜野苣沙拉 | 16,90 | 配培根和面包丁
炖鹿肉 | 31,90 | 配德式面疙瘩和梨酸辣酱
烤鹅腿 | 31,90 | 配橙汁酱、德式土豆丸子和红甘蓝

# 秋季菜单 | 季节限定
南瓜奶油汤 | 8,90 | 自制，淋南瓜籽油
南瓜酱宽面 | 20,80 | 配焦糖核桃和什锦沙拉
奶油牛肝菌 | 23,90 | 配德式丸子或面疙瘩和什锦沙拉
奶油牛肝菌配火鸡 | 26,90 | 配德式丸子或面疙瘩和什锦沙拉
奶油牛肝菌配猪里脊 | 31,90 | 配德式丸子或面疙瘩和什锦沙拉
奶油牛肝菌配阿根廷臀腰肉牛排 | 37,90 | 配德式丸子或面疙瘩和什锦沙拉

'), ('ko', '# 사냥고기 요리 | 시즌 한정
작은 콘샐러드 | 8,90 | 크루통 곁들임
신선한 콘샐러드 | 16,90 | 베이컨과 크루통 곁들임
사슴고기 굴라시 | 31,90 | 슈페츨레와 배 처트니 곁들임
거위 다리 | 31,90 | 오렌지 소스, 크뇌델, 적양배추 곁들임

# 가을 메뉴 | 시즌 한정
호박 크림수프 | 8,90 | 수제, 호박씨 오일 곁들임
호박 라구 탈리아텔레 | 20,80 | 캐러멜 호두와 믹스 샐러드 곁들임
크림 포르치니 버섯 | 23,90 | 크뇌델 또는 슈페츨레와 믹스 샐러드
크림 포르치니 버섯과 칠면조 | 26,90 | 크뇌델 또는 슈페츨레와 믹스 샐러드
크림 포르치니 버섯과 돼지고기 메달리온 | 31,90 | 크뇌델 또는 슈페츨레와 믹스 샐러드
크림 포르치니 버섯과 아르헨티나 럼프 스테이크 | 37,90 | 크뇌델 또는 슈페츨레와 믹스 샐러드

')) x(lang, pre) on x.lang = t.k)
    ),
    updated_at = now()
from base b
where m.slug = b.slug;
