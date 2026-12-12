-- Sichelschmiede: Karte abgeglichen mit sichelschmiede.de/speisekarte (Stand 06/2021), dazu die Getränke.
-- Vesper: Preise Wurstsalat und Elsässer Wurstsalat wie auf der Website, Mengen bei Münsterkäse und Bauernwürsten.
update public.menus
set data = jsonb_set(jsonb_set(jsonb_set(jsonb_set(data,
  '{categories,9,items,2,price}', '"13,90"'),
  '{categories,9,items,3,price}', '"14,90"'),
  '{categories,9,items,4,desc}', '"(200 g) mit Brot"'),
  '{categories,9,items,5,desc}', '"(2 Stück) mit Brot"')
where slug = 'sichelschmiede'
  and data #>> '{categories,9,items,2,name}' = 'Wurstsalat'
  and data #>> '{categories,9,items,3,name}' = U&'Els\00E4sser Wurstsalat'
  and data #>> '{categories,9,items,5,name}' = U&'Bauernw\00FCrste';

-- Getränke als neue Rubriken am Ende; in den Übersetzungen die Überschriften, die Getränke selbst bleiben deutsch.
update public.menus m
set data = m.data
  || jsonb_build_object('categories', (m.data->'categories') || $j$[
 {
  "title": "Warme Getränke",
  "items": [
   {
    "name": "Tasse Kaffee",
    "price": "3,60"
   },
   {
    "name": "Kännchen Kaffee",
    "price": "6,20"
   },
   {
    "name": "Espresso",
    "price": "3,10"
   },
   {
    "name": "Doppelter Espresso",
    "price": "5,10"
   },
   {
    "name": "Cappuccino",
    "price": "4,60"
   },
   {
    "name": "Milchkaffee",
    "price": "4,60"
   },
   {
    "name": "Latte Macchiato",
    "price": "4,60"
   },
   {
    "name": "Glas Tee",
    "price": "3,60",
    "desc": "Pfefferminze, Rooibos, Schwarzer, Grüner, Kamille, Kräuter"
   },
   {
    "name": "Kännchen Tee",
    "price": "5,90",
    "desc": "Pfefferminze, Rooibos, Schwarzer, Grüner, Kamille, Kräuter"
   },
   {
    "name": "Heiße Schokolade",
    "price": "4,90",
    "desc": "mit Sahne"
   },
   {
    "name": "Heiße Schokolade",
    "price": "4,60"
   },
   {
    "name": "Glas Tee mit Rum",
    "price": "5,70"
   }
  ]
 },
 {
  "title": "Biere",
  "items": [
   {
    "name": "Ganter Pils (0,3 l)",
    "price": "3,90",
    "desc": "vom Fass"
   },
   {
    "name": "Ganter Pils (0,5 l)",
    "price": "5,60",
    "desc": "vom Fass"
   },
   {
    "name": "Ganter Naturtrüb (0,3 l)",
    "price": "3,90",
    "desc": "vom Fass"
   },
   {
    "name": "Ganter Naturtrüb (0,5 l)",
    "price": "5,60",
    "desc": "vom Fass"
   },
   {
    "name": "Ganter Hefeweizen (0,3 l)",
    "price": "3,90",
    "desc": "vom Fass"
   },
   {
    "name": "Ganter Hefeweizen (0,5 l)",
    "price": "5,60",
    "desc": "vom Fass"
   },
   {
    "name": "Radler süß/sauer (0,3 l)",
    "price": "3,90"
   },
   {
    "name": "Radler süß/sauer (0,5 l)",
    "price": "5,60"
   },
   {
    "name": "Weizenradler süß/sauer (0,3 l)",
    "price": "3,90"
   },
   {
    "name": "Weizenradler süß/sauer (0,5 l)",
    "price": "5,60"
   },
   {
    "name": "Ganter Kristallweizen (0,5 l)",
    "price": "5,60",
    "desc": "aus der Flasche"
   },
   {
    "name": "Weizen Cola (0,3 l)",
    "price": "3,90",
    "desc": "aus der Flasche"
   },
   {
    "name": "Weizen Cola (0,5 l)",
    "price": "5,70",
    "desc": "aus der Flasche"
   },
   {
    "name": "Freiburger Pilsner (0,33 l)",
    "price": "3,90",
    "desc": "alkoholfrei, aus der Flasche"
   },
   {
    "name": "Ganter Weizen (0,5 l)",
    "price": "5,60",
    "desc": "alkoholfrei, aus der Flasche"
   }
  ]
 },
 {
  "title": "Alkoholfreie Getränke",
  "items": [
   {
    "name": "Bad Dürrheimer (0,25 l)",
    "price": "3,50",
    "desc": "Mineralwasser classic oder still"
   },
   {
    "name": "Bonaqua Tafelwasser (0,3 l)",
    "price": "2,80",
    "desc": "mit Kohlensäure"
   },
   {
    "name": "Bonaqua Tafelwasser (0,5 l)",
    "price": "4,80",
    "desc": "mit Kohlensäure"
   },
   {
    "name": "Bad Dürrheimer Mineralwasser (0,5 l)",
    "price": "5,50",
    "desc": "still"
   },
   {
    "name": "AFRI-Cola (0,3 l)",
    "price": "3,80"
   },
   {
    "name": "AFRI-Cola (0,4 l)",
    "price": "4,40"
   },
   {
    "name": "AFRI-Cola light (0,3 l)",
    "price": "3,80"
   },
   {
    "name": "AFRI-Cola light (0,4 l)",
    "price": "4,40"
   },
   {
    "name": "Spezi (0,3 l)",
    "price": "3,80"
   },
   {
    "name": "Spezi (0,4 l)",
    "price": "4,40"
   },
   {
    "name": "Bluna Orangenlimo (0,3 l)",
    "price": "3,80"
   },
   {
    "name": "Bluna Orangenlimo (0,4 l)",
    "price": "4,40"
   },
   {
    "name": "Bluna Zitronenlimo (0,3 l)",
    "price": "3,80"
   },
   {
    "name": "Bluna Zitronenlimo (0,4 l)",
    "price": "4,40"
   },
   {
    "name": "Apfelsaftschorle (0,3 l)",
    "price": "3,80"
   },
   {
    "name": "Apfelsaftschorle (0,4 l)",
    "price": "4,40"
   },
   {
    "name": "Johannisbeerschorle (0,3 l)",
    "price": "3,80"
   },
   {
    "name": "Johannisbeerschorle (0,4 l)",
    "price": "4,40"
   },
   {
    "name": "Traubenschorle (0,3 l)",
    "price": "3,80"
   },
   {
    "name": "Traubenschorle (0,4 l)",
    "price": "4,40"
   },
   {
    "name": "Orangenschorle (0,3 l)",
    "price": "3,80"
   },
   {
    "name": "Orangenschorle (0,4 l)",
    "price": "4,40"
   },
   {
    "name": "Rhabarberschorle (0,3 l)",
    "price": "3,80"
   },
   {
    "name": "Rhabarberschorle (0,4 l)",
    "price": "4,40"
   },
   {
    "name": "Apfelsaft (0,3 l)",
    "price": "3,80"
   },
   {
    "name": "Apfelsaft (0,4 l)",
    "price": "4,90"
   },
   {
    "name": "Orangensaft (0,3 l)",
    "price": "3,80"
   },
   {
    "name": "Orangensaft (0,4 l)",
    "price": "4,90"
   },
   {
    "name": "Johannisbeernektar (0,3 l)",
    "price": "3,80"
   },
   {
    "name": "Johannisbeernektar (0,4 l)",
    "price": "4,90"
   },
   {
    "name": "Traubensaft rot (0,3 l)",
    "price": "3,80"
   },
   {
    "name": "Traubensaft rot (0,4 l)",
    "price": "4,90"
   },
   {
    "name": "Rhabarbersaft (0,3 l)",
    "price": "3,80"
   },
   {
    "name": "Rhabarbersaft (0,4 l)",
    "price": "4,90"
   },
   {
    "name": "Schweppes Bitter Lemon (0,2 l)",
    "price": "4,90"
   },
   {
    "name": "Schweppes Ginger Ale (0,2 l)",
    "price": "4,90"
   },
   {
    "name": "Schweppes Tonic Water (0,2 l)",
    "price": "4,90"
   }
  ]
 },
 {
  "title": "Weißweine",
  "items": [
   {
    "name": "Müller-Thurgau",
    "price": "5,90",
    "desc": "Privatweingut Hiss, Eichstetten"
   },
   {
    "name": "Müller-Thurgau trocken",
    "price": "5,90",
    "desc": "Privatweingut Hiss, Eichstetten"
   },
   {
    "name": "Gutedel",
    "price": "5,90",
    "desc": "Winzergenossenschaft Wolfenweiler"
   },
   {
    "name": "Gutedel trocken",
    "price": "5,90",
    "desc": "ökologischer Anbau, Weingut Kaufmann, Efringen-Kirchen"
   },
   {
    "name": "Riesling trocken",
    "price": "6,50",
    "desc": "Privatweingut Hiss, Eichstetten"
   },
   {
    "name": "Weißer Burgunder trocken",
    "price": "6,50",
    "desc": "Privatweingut Hiss, Eichstetten"
   },
   {
    "name": "Grauer Burgunder trocken",
    "price": "6,50",
    "desc": "Privatweingut Hiss, Eichstetten"
   },
   {
    "name": "Silvaner halbtrocken",
    "price": "6,50",
    "desc": "Winzergenossenschaft Ihringen am Kaiserstuhl"
   },
   {
    "name": "Ruländer lieblich",
    "price": "6,50",
    "desc": "Winzergenossenschaft Ihringen am Kaiserstuhl"
   },
   {
    "name": "Weißweinschorle",
    "price": "4,30",
    "desc": "süß oder sauer"
   }
  ],
  "note": "offen, QbA, 0,25 l"
 },
 {
  "title": "Kabinettweine vom Kaiserstuhl",
  "items": [
   {
    "name": "Weißer Burgunder trocken",
    "price": "6,90",
    "desc": "Winzergenossenschaft Oberbergen"
   },
   {
    "name": "Grauer Burgunder trocken",
    "price": "6,90",
    "desc": "Winzergenossenschaft Oberbergen"
   },
   {
    "name": "Gewürztraminer lieblich",
    "price": "6,90",
    "desc": "Winzergenossenschaft Ihringen am Kaiserstuhl"
   },
   {
    "name": "Scheurebe lieblich",
    "price": "6,90",
    "desc": "Weingut Hiss, Eichstetten"
   }
  ],
  "note": "0,25 l"
 },
 {
  "title": "Rotweine",
  "items": [
   {
    "name": "Eichstetter Herrenbuck",
    "price": "6,90",
    "desc": "Spätburgunder QbA, Privatweingut Hiss, Eichstetten"
   },
   {
    "name": "Merdinger Attilafelsen",
    "price": "6,90",
    "desc": "Spätburgunder QbA, halbtrocken, Badischer Winzerkeller, Breisach"
   },
   {
    "name": "Wolfenweiler Spätburgunder QbA",
    "price": "6,90",
    "desc": "trocken, Winzergenossenschaft Wolfenweiler, Markgräflerland"
   },
   {
    "name": "Oberbergener Bassgeige",
    "price": "6,90",
    "desc": "Spätburgunder QbA, trocken, Winzergenossenschaft Oberbergen"
   },
   {
    "name": "Efringer Ölberg",
    "price": "6,90",
    "desc": "Spätburgunder, trocken, ökologischer Anbau, Weingut Kaufmann, Efringen-Kirchen"
   },
   {
    "name": "Französischer Landwein",
    "price": "5,60",
    "desc": "Weingut Emile Durand, Frankreich"
   },
   {
    "name": "Merlot Pays D.O.C.",
    "price": "6,90",
    "desc": "Petersbach, Frankreich"
   },
   {
    "name": "Bordeaux A.C. Bollewin",
    "price": "6,90",
    "desc": "St. Hilaire, Gironde, Frankreich"
   },
   {
    "name": "Hex vom Dasenstein",
    "price": "6,90",
    "desc": "Spätburgunder, Winzergenossenschaft Kappelrodeck, Baden"
   },
   {
    "name": "Rotweinschorle",
    "price": "4,30",
    "desc": "süß oder sauer"
   },
   {
    "name": "Waldulmer Spätburgunder",
    "price": "6,90",
    "desc": "Winzergenossenschaft Waldulm, Baden"
   },
   {
    "name": "Affentaler Spätburgunder",
    "price": "6,90",
    "desc": "Winzergenossenschaft Bühl, Baden"
   },
   {
    "name": "Roter Bur trocken",
    "price": "6,90",
    "desc": "Winzergenossenschaft Bühl, Baden"
   },
   {
    "name": "Roter Bur halbtrocken",
    "price": "6,90",
    "desc": "Winzergenossenschaft Bühl, Baden"
   }
  ],
  "note": "offen, 0,25 l"
 },
 {
  "title": "Roséweine",
  "items": [
   {
    "name": "Weißherbst",
    "price": "6,90",
    "desc": "Privatweingut Hiss, Eichstetten"
   },
   {
    "name": "Roter Bur Weißherbst",
    "price": "6,90",
    "desc": "trocken"
   },
   {
    "name": "Roter Bur Weißherbst",
    "price": "6,90",
    "desc": "halbtrocken"
   },
   {
    "name": "Französischer Landwein Rosé",
    "price": "5,60",
    "desc": "Weingut Emile Durand, Frankreich"
   },
   {
    "name": "Merlot Pays Rosé",
    "price": "6,90"
   },
   {
    "name": "Weißherbstschorle",
    "price": "4,60",
    "desc": "süß oder sauer"
   },
   {
    "name": "Weißherbst trocken",
    "price": "6,90",
    "desc": "ökologischer Anbau, Weingut Kaufmann, Efringen-Kirchen"
   }
  ],
  "note": "offen, 0,25 l"
 },
 {
  "title": "Aperitif",
  "items": [
   {
    "name": "Gin Tonic (4 cl)",
    "price": "7,50"
   },
   {
    "name": "Jack Daniel’s Cola (4 cl)",
    "price": "7,50"
   },
   {
    "name": "Hugo (0,25 l)",
    "price": "7,50"
   },
   {
    "name": "Campari Soda (4 cl)",
    "price": "5,30"
   },
   {
    "name": "Campari Orange (4 cl)",
    "price": "5,70"
   },
   {
    "name": "Sherry medium dry (5 cl)",
    "price": "4,50"
   },
   {
    "name": "Martini rot (4 cl)",
    "price": "5,30"
   },
   {
    "name": "Martini weiß (4 cl)",
    "price": "5,30"
   },
   {
    "name": "Glas Sekt (0,1 l)",
    "price": "4,20"
   },
   {
    "name": "Kir Classic mit Sekt (0,1 l)",
    "price": "5,90"
   },
   {
    "name": "Kir Pêche mit Sekt (0,1 l)",
    "price": "5,90"
   },
   {
    "name": "Aperol Spritz (0,25 l)",
    "price": "7,50"
   },
   {
    "name": "Pernod (4 cl)",
    "price": "5,30"
   },
   {
    "name": "Ricard (4 cl)",
    "price": "5,30"
   },
   {
    "name": "Ramazzotti (4 cl)",
    "price": "4,90"
   },
   {
    "name": "Lillet Wild Berry (0,25 l)",
    "price": "7,50"
   },
   {
    "name": "Sekt alkoholfrei (0,1 l)",
    "price": "4,20"
   },
   {
    "name": "Hugo alkoholfrei (0,2 l)",
    "price": "7,50"
   }
  ]
 },
 {
  "title": "Digestif",
  "items": [
   {
    "name": "Badischer Obstler (2 cl)",
    "price": "4,20"
   },
   {
    "name": "Hefeschnaps (2 cl)",
    "price": "4,20"
   },
   {
    "name": "Topinambur (2 cl)",
    "price": "4,20"
   },
   {
    "name": "Kirschwasser (2 cl)",
    "price": "4,20"
   },
   {
    "name": "Williams (2 cl)",
    "price": "4,20"
   },
   {
    "name": "Himbeergeist (2 cl)",
    "price": "4,20"
   },
   {
    "name": "Sauerkirsch (2 cl)",
    "price": "4,60"
   },
   {
    "name": "Zibärtle Wildpflaume (2 cl)",
    "price": "4,90"
   },
   {
    "name": "Mirabelle (2 cl)",
    "price": "4,20"
   },
   {
    "name": "Grappa Julia (2 cl)",
    "price": "4,20"
   },
   {
    "name": "Grappa Barolo (2 cl)",
    "price": "5,20"
   },
   {
    "name": "Fernet-Branca (2 cl)",
    "price": "4,40"
   },
   {
    "name": "Jubiläums Aquavit (2 cl)",
    "price": "4,20"
   },
   {
    "name": "Jim Beam (4 cl)",
    "price": "5,90"
   },
   {
    "name": "Johnnie Walker (4 cl)",
    "price": "5,80"
   },
   {
    "name": "Ballantine’s Whisky (4 cl)",
    "price": "5,70"
   },
   {
    "name": "Jägermeister (2 cl)",
    "price": "3,60"
   },
   {
    "name": "Baileys (4 cl)",
    "price": "5,30"
   },
   {
    "name": "Rum (2 cl)",
    "price": "3,40"
   },
   {
    "name": "Rémy Martin (2 cl)",
    "price": "5,60"
   },
   {
    "name": "Asbach Uralt (2 cl)",
    "price": "4,60"
   },
   {
    "name": "Wodka (2 cl)",
    "price": "3,90"
   },
   {
    "name": "Wodka (4 cl)",
    "price": "5,90"
   },
   {
    "name": "Gin (2 cl)",
    "price": "3,90"
   },
   {
    "name": "Gin (4 cl)",
    "price": "5,90"
   }
  ]
 }
]$j$::jsonb)
  || jsonb_build_object('translations', (
       select jsonb_object_agg(k, case when a.add is null then v else to_jsonb((v #>> '{}') || a.add) end)
       from jsonb_each(m.data->'translations') t(k, v)
       left join jsonb_each_text($j${
 "en": "\n\n# Hot drinks\n\n# Beers\n\n# Soft drinks\n\n# White wines | by the glass, QbA, 0.25 l\n\n# Kabinett wines from the Kaiserstuhl | 0.25 l\n\n# Red wines | by the glass, 0.25 l\n\n# Rosé wines | by the glass, 0.25 l\n\n# Aperitifs\n\n# Digestifs",
 "tr": "\n\n# Sıcak içecekler\n\n# Biralar\n\n# Alkolsüz içecekler\n\n# Beyaz şaraplar | açık, QbA, 0,25 l\n\n# Kaiserstuhl Kabinett şarapları | 0,25 l\n\n# Kırmızı şaraplar | açık, 0,25 l\n\n# Roze şaraplar | açık, 0,25 l\n\n# Aperatifler\n\n# Sindirim içkileri",
 "fr": "\n\n# Boissons chaudes\n\n# Bières\n\n# Boissons sans alcool\n\n# Vins blancs | au verre, QbA, 0,25 l\n\n# Vins Kabinett du Kaiserstuhl | 0,25 l\n\n# Vins rouges | au verre, 0,25 l\n\n# Vins rosés | au verre, 0,25 l\n\n# Apéritifs\n\n# Digestifs",
 "es": "\n\n# Bebidas calientes\n\n# Cervezas\n\n# Refrescos\n\n# Vinos blancos | por copa, QbA, 0,25 l\n\n# Vinos Kabinett del Kaiserstuhl | 0,25 l\n\n# Vinos tintos | por copa, 0,25 l\n\n# Vinos rosados | por copa, 0,25 l\n\n# Aperitivos\n\n# Digestivos",
 "it": "\n\n# Bevande calde\n\n# Birre\n\n# Bevande analcoliche\n\n# Vini bianchi | sfusi, QbA, 0,25 l\n\n# Vini Kabinett del Kaiserstuhl | 0,25 l\n\n# Vini rossi | sfusi, 0,25 l\n\n# Vini rosati | sfusi, 0,25 l\n\n# Aperitivi\n\n# Digestivi",
 "el": "\n\n# Ζεστά ροφήματα\n\n# Μπίρες\n\n# Αναψυκτικά\n\n# Λευκά κρασιά | χύμα, QbA, 0,25 l\n\n# Κρασιά Kabinett από το Kaiserstuhl | 0,25 l\n\n# Κόκκινα κρασιά | χύμα, 0,25 l\n\n# Ροζέ κρασιά | χύμα, 0,25 l\n\n# Απεριτίφ\n\n# Χωνευτικά",
 "ru": "\n\n# Горячие напитки\n\n# Пиво\n\n# Безалкогольные напитки\n\n# Белые вина | на розлив, QbA, 0,25 л\n\n# Вина Kabinett из Кайзерштуля | 0,25 л\n\n# Красные вина | на розлив, 0,25 л\n\n# Розовые вина | на розлив, 0,25 л\n\n# Аперитивы\n\n# Дижестивы",
 "ku": "\n\n# Vexwarinên germ\n\n# Bîra\n\n# Vexwarinên bê alkol\n\n# Şeraba spî | vekirî, QbA, 0,25 l\n\n# Şerabên Kabinett ji Kaiserstuhl | 0,25 l\n\n# Şeraba sor | vekirî, 0,25 l\n\n# Şeraba rozê | vekirî, 0,25 l\n\n# Aperitîf\n\n# Dîjestîf",
 "ar": "\n\n# مشروبات ساخنة\n\n# بيرة\n\n# مشروبات غير كحولية\n\n# نبيذ أبيض | بالكأس، QbA، 0,25 لتر\n\n# نبيذ Kabinett من كايزرشتول | 0,25 لتر\n\n# نبيذ أحمر | بالكأس، 0,25 لتر\n\n# نبيذ وردي | بالكأس، 0,25 لتر\n\n# مشروبات فاتحة للشهية\n\n# مشروبات هاضمة",
 "fa": "\n\n# نوشیدنی‌های گرم\n\n# آبجو\n\n# نوشیدنی‌های بدون الکل\n\n# شراب سفید | لیوانی، QbA، 0,25 لیتر\n\n# شراب‌های Kabinett از کایزرشتول | 0,25 لیتر\n\n# شراب قرمز | لیوانی، 0,25 لیتر\n\n# شراب رُزه | لیوانی، 0,25 لیتر\n\n# پیش‌نوشیدنی\n\n# پس‌نوشیدنی",
 "ur": "\n\n# گرم مشروبات\n\n# بیئر\n\n# غیر الکحلی مشروبات\n\n# سفید وائن | گلاس میں، QbA، 0,25 لیٹر\n\n# کائزرشٹول کی Kabinett وائن | 0,25 لیٹر\n\n# سرخ وائن | گلاس میں، 0,25 لیٹر\n\n# روزے وائن | گلاس میں، 0,25 لیٹر\n\n# ایپریٹف\n\n# ڈائجسٹف",
 "hi": "\n\n# गर्म पेय\n\n# बियर\n\n# शीतल पेय\n\n# व्हाइट वाइन | गिलास में, QbA, 0,25 l\n\n# कैज़रश्टूल की Kabinett वाइन | 0,25 l\n\n# रेड वाइन | गिलास में, 0,25 l\n\n# रोज़े वाइन | गिलास में, 0,25 l\n\n# एपेरिटिफ़\n\n# डाइजेस्टिफ़",
 "zh": "\n\n# 热饮\n\n# 啤酒\n\n# 无酒精饮料\n\n# 白葡萄酒 | 杯装，QbA，0,25 升\n\n# 凯撒施图尔 Kabinett 葡萄酒 | 0,25 升\n\n# 红葡萄酒 | 杯装，0,25 升\n\n# 桃红葡萄酒 | 杯装，0,25 升\n\n# 开胃酒\n\n# 餐后酒",
 "ko": "\n\n# 따뜻한 음료\n\n# 맥주\n\n# 무알코올 음료\n\n# 화이트 와인 | 잔, QbA, 0,25 l\n\n# 카이저슈툴 Kabinett 와인 | 0,25 l\n\n# 레드 와인 | 잔, 0,25 l\n\n# 로제 와인 | 잔, 0,25 l\n\n# 아페리티프\n\n# 디제스티프"
}$j$::jsonb) a(lang, add) on a.lang = t.k))
where m.slug = 'sichelschmiede' and jsonb_array_length(m.data->'categories') = 10;
