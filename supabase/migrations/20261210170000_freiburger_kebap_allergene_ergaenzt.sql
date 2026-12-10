-- Freiburger Kebap: Lücken bei Allergenen und Zusatzstoffen geschlossen. Die gedruckte Karte nennt bei 60 von 156
-- Gerichten keine Allergene und widerspricht sich bei weiteren (Pizza mit Käse ohne Milch, Teller mit Sandwichbrot
-- ohne Gluten, Sojaschnitzel ohne Soja, Pizza Tonno ohne Fisch). Ergänzt wird aus den Bausteinen, die die Karte an
-- anderer Stelle selbst kennzeichnet:
--   Brot nach Wahl (Yufka, Fladen oder Sandwich) und Sandwichbrot: Gluten, Sesam (wie Spezialitäten)
--   Pide-, Börek- und Pizzateig: Gluten · Bulgur (Beilage oder Bowl): Gluten
--   Soße: Eier, Milch, Senf (wie Gemischter Salat) · Käse, Weichkäse, Halloumi, Cheddar: Milch
--   Hummus: Sesam · Humus mit Brot: Gluten, Milch · saure Gurken: Konservierungsstoff (Schawarma-Wrap)
--   Döner: Gluten, Soja, Milch, Senf; Phosphat, Geschmacksverstärker (Pide/Börek Döner)
--   Sucuk: Konservierungsstoff, Antioxidationsmittel, Geschmacksverstärker (Pide/Pizza Sucuk)
--   Crispy Chicken: Gluten (Crispy Box) · Schawarma: Gluten, Milch, Schalenfrüchte; Geschmacksverstärker
--   Sojaschnitzel, Soja-Nuggets, Crispy vegan: Soja · Thunfisch: Fisch · schwarze Oliven: geschwärzt
--   Geflügelsalami: Farbstoff, Konservierungsstoff, Antioxidationsmittel (Diavolo)
--   Peperoni: Sulfite; Konservierungsstoff, geschwefelt (Pizza Vegetarisch)
-- Bei Gerichten mit Wahl (Brot, Beilage, Topping) zählt alles, was gewählt werden kann. Es wird nur ergänzt, keine
-- Angabe der Karte gestrichen. Ohne Angabe (unbekannt) bleiben Pommes, Curly Fries, Süßkartoffel-Pommes, Grillgemüse
-- und Falafel als Beilage. Vom Wirt noch nicht bestätigt; der Filter bleibt aus (allergenFilter: false).
-- Der Satz zu den Allergenen im Hinweis am Ende (footnote und footnotes in allen Sprachen) sagt das jetzt.
-- Ändert nur allergens/additives der unten genannten Gerichte (Rubrik- und Gerichtsnummer ab 0, nur wenn der Name
-- passt) und diesen einen Satz. Alles andere bleibt.

with fix(ci, ii, name, a, z) as (values
  (0, 0, 'Yufka, Fladen oder Sandwich · Hähnchen', '["gluten","eier","soja","milch","senf","sesam"]'::jsonb, '["phosphat","geschmacksverstaerker"]'::jsonb),
  (0, 1, 'Yufka, Fladen oder Sandwich · Kalb', '["gluten","eier","soja","milch","senf","sesam"]'::jsonb, '["phosphat","geschmacksverstaerker"]'::jsonb),
  (0, 2, 'Yufka, Fladen oder Sandwich · Sucuk', '["gluten","eier","milch","senf","sesam"]'::jsonb, '["konservierungsstoff","antioxidationsmittel","geschmacksverstaerker"]'::jsonb),
  (0, 3, 'Spezial Yufka, Fladen oder Sandwich · Hähnchen', '["gluten","eier","soja","milch","senf","sesam"]'::jsonb, '["phosphat","geschmacksverstaerker"]'::jsonb),
  (0, 4, 'Spezial Yufka, Fladen oder Sandwich · Kalb', '["gluten","eier","soja","milch","senf","sesam"]'::jsonb, '["phosphat","geschmacksverstaerker"]'::jsonb),
  (0, 5, 'Spezial Yufka, Fladen oder Sandwich · Sucuk', '["gluten","eier","milch","senf","sesam"]'::jsonb, '["konservierungsstoff","antioxidationsmittel","geschmacksverstaerker"]'::jsonb),
  (0, 6, 'Pomm Yufka, Fladen oder Sandwich · Hähnchen', '["gluten","eier","soja","milch","senf","sesam"]'::jsonb, '["phosphat","geschmacksverstaerker"]'::jsonb),
  (0, 7, 'Pomm Yufka, Fladen oder Sandwich · Kalb', '["gluten","eier","soja","milch","senf","sesam"]'::jsonb, '["phosphat","geschmacksverstaerker"]'::jsonb),
  (0, 8, 'Pomm Yufka, Fladen oder Sandwich · Sucuk', '["gluten","eier","milch","senf","sesam"]'::jsonb, '["konservierungsstoff","antioxidationsmittel","geschmacksverstaerker"]'::jsonb),
  (1, 0, 'Hähnchen Teller', '["gluten","soja","milch","senf","sesam"]'::jsonb, '["konservierungsstoff","phosphat"]'::jsonb),
  (1, 1, 'Kalb Teller', '["gluten","soja","milch","senf","sesam"]'::jsonb, '["konservierungsstoff","phosphat"]'::jsonb),
  (1, 2, 'Crispy Chicken Teller', '["gluten","eier","milch","senf","sesam"]'::jsonb, null),
  (1, 3, 'Faijta Teller', '["gluten","eier","milch","senf","sesam"]'::jsonb, null),
  (1, 4, 'Mexicano Teller', '["gluten","eier","milch","senf","sesam"]'::jsonb, null),
  (2, 3, 'Crispy Box', '["gluten","eier","milch","senf"]'::jsonb, null),
  (2, 4, 'Falafel Box', '["gluten","eier","milch","senf"]'::jsonb, null),
  (2, 5, 'Halloumi Box', '["gluten","eier","milch","senf"]'::jsonb, null),
  (2, 6, 'Vegi Box', '["gluten","eier","milch","senf"]'::jsonb, null),
  (2, 7, 'Vegan Döner Box', '["gluten"]'::jsonb, null),
  (2, 8, 'Vegan Crispy Box', '["gluten","soja"]'::jsonb, null),
  (2, 9, 'Vegan Köfte Box', '["gluten"]'::jsonb, null),
  (2, 10, 'Falloumi Box', '["gluten","eier","milch","senf"]'::jsonb, null),
  (3, 5, 'Zinger', '["gluten","milch","sesam"]'::jsonb, null),
  (4, 1, 'Schawarma-Kalb-Wrap', '["gluten","eier","milch","schalenfruechte","senf","sesam"]'::jsonb, '["konservierungsstoff","geschmacksverstaerker"]'::jsonb),
  (4, 3, 'Schawarma-Kalb-Teller', '["gluten","eier","milch","schalenfruechte","senf","sesam"]'::jsonb, '["geschmacksverstaerker"]'::jsonb),
  (5, 3, 'Reis oder Bulgur', '["gluten"]'::jsonb, null),
  (5, 5, 'Humus mit Brot', '["gluten","milch","sesam"]'::jsonb, null),
  (5, 7, 'Halloumi', '["milch"]'::jsonb, null),
  (5, 8, 'Extra Fleisch', '["gluten","soja","milch","senf"]'::jsonb, '["phosphat","geschmacksverstaerker"]'::jsonb),
  (5, 9, 'Extra Crispy Chicken', '["gluten"]'::jsonb, null),
  (5, 10, 'Extra Soße', '["eier","milch","senf"]'::jsonb, null),
  (6, 2, 'Pide Oliven', '["gluten","milch"]'::jsonb, '["geschwaerzt"]'::jsonb),
  (6, 6, 'Pide Veganer Döner', '["gluten"]'::jsonb, null),
  (7, 2, 'Börek Oliven', '["gluten","milch"]'::jsonb, '["geschwaerzt"]'::jsonb),
  (10, 0, 'Margherita', '["gluten","milch"]'::jsonb, null),
  (10, 1, 'Paprika', '["gluten","milch"]'::jsonb, null),
  (10, 2, 'Spinat', '["gluten","milch"]'::jsonb, null),
  (10, 3, 'Champignons', '["gluten","milch"]'::jsonb, null),
  (10, 4, 'Oliven', '["gluten","milch"]'::jsonb, '["geschwaerzt"]'::jsonb),
  (10, 6, 'Peperoni', '["gluten","milch","sulfite"]'::jsonb, '["konservierungsstoff","geschwefelt"]'::jsonb),
  (10, 7, 'Brokkoli', '["gluten","milch"]'::jsonb, null),
  (10, 8, 'Pommes', '["gluten","milch"]'::jsonb, null),
  (10, 10, 'Artischocken', '["gluten","milch"]'::jsonb, null),
  (10, 11, 'Gorgonzola', '["gluten","milch"]'::jsonb, null),
  (10, 12, 'Schinken', '["gluten","milch"]'::jsonb, '["konservierungsstoff","phosphat","antioxidationsmittel"]'::jsonb),
  (10, 13, 'Salami', '["gluten","milch"]'::jsonb, '["farbstoff","konservierungsstoff","antioxidationsmittel"]'::jsonb),
  (10, 14, 'Hawaii', '["gluten","milch"]'::jsonb, '["konservierungsstoff","suessungsmittel","phosphat","antioxidationsmittel"]'::jsonb),
  (10, 15, 'Romana', '["gluten","milch"]'::jsonb, '["konservierungsstoff","phosphat","antioxidationsmittel"]'::jsonb),
  (10, 16, 'Tonno', '["gluten","fisch","milch"]'::jsonb, null),
  (10, 18, 'Bolognese', '["gluten","milch"]'::jsonb, null),
  (10, 19, 'Diavolo', '["gluten","milch"]'::jsonb, '["farbstoff","konservierungsstoff","antioxidationsmittel"]'::jsonb),
  (10, 20, 'Venezia', '["gluten","milch"]'::jsonb, '["farbstoff","konservierungsstoff","phosphat","antioxidationsmittel"]'::jsonb),
  (10, 21, 'Grillgemüse', '["gluten","milch"]'::jsonb, null),
  (10, 22, 'Sucuk', '["gluten","milch"]'::jsonb, '["konservierungsstoff","antioxidationsmittel","geschmacksverstaerker"]'::jsonb),
  (10, 26, 'Veganer Kebap', '["gluten"]'::jsonb, null),
  (10, 28, 'Vierjahreszeiten', '["gluten","milch"]'::jsonb, '["farbstoff","konservierungsstoff","phosphat","antioxidationsmittel"]'::jsonb),
  (10, 29, 'Vegetarisch', '["gluten","milch","sulfite"]'::jsonb, '["konservierungsstoff","geschwaerzt","geschwefelt"]'::jsonb),
  (10, 31, 'Dreisam', '["gluten","milch"]'::jsonb, '["geschwaerzt"]'::jsonb),
  (10, 32, 'Schwarzwald', '["gluten","milch","sulfite"]'::jsonb, '["konservierungsstoff","antioxidationsmittel","geschmacksverstaerker","geschwefelt"]'::jsonb),
  (10, 33, 'Faijta', '["gluten","eier","milch"]'::jsonb, null),
  (10, 34, 'Mexicano', '["gluten","milch"]'::jsonb, null),
  (10, 35, 'BBQ', '["gluten","eier","milch"]'::jsonb, '["suessungsmittel"]'::jsonb),
  (11, 1, 'Grillgemüse', '["gluten","eier","milch","senf","sesam"]'::jsonb, null),
  (11, 4, 'Falloumi', '["gluten","eier","milch","senf","sesam"]'::jsonb, null),
  (11, 5, 'Freiburger Vegi', '["gluten","eier","milch","senf","sesam"]'::jsonb, null),
  (12, 0, 'Falafel Teller', '["gluten","eier","milch","senf"]'::jsonb, null),
  (12, 1, 'Halloumi Teller', '["gluten","eier","milch","senf"]'::jsonb, null),
  (12, 2, 'Falloumi Teller', '["gluten","eier","milch","senf"]'::jsonb, null),
  (12, 3, 'Vegi Teller', '["gluten","eier","milch","senf","sesam"]'::jsonb, null),
  (13, 0, 'Freiburger Bowl · Halloumi', '["gluten","milch"]'::jsonb, null),
  (13, 1, 'Freiburger Bowl · Falafel', '["gluten"]'::jsonb, null),
  (13, 2, 'Freiburger Bowl · Crispy Vegan', '["gluten","soja"]'::jsonb, null),
  (13, 3, 'Freiburger Bowl · Veganer Döner', '["gluten"]'::jsonb, null),
  (13, 4, 'Freiburger Bowl · Vegane Köfte', '["gluten"]'::jsonb, null),
  (13, 5, 'Freiburger Bowl · Crispy Chicken', '["gluten"]'::jsonb, null),
  (13, 6, 'Freiburger Bowl · Schawarma', '["gluten","milch","schalenfruechte"]'::jsonb, '["geschmacksverstaerker"]'::jsonb),
  (13, 7, 'Freiburger Bowl · Kebap Hähnchen', '["gluten","soja","milch","senf"]'::jsonb, '["phosphat","geschmacksverstaerker"]'::jsonb),
  (13, 8, 'Freiburger Bowl · Kebap Kalb', '["gluten","soja","milch","senf"]'::jsonb, '["phosphat","geschmacksverstaerker"]'::jsonb),
  (14, 0, 'Humus Bowl · Halloumi', '["gluten","milch","sesam"]'::jsonb, '["konservierungsstoff"]'::jsonb),
  (14, 1, 'Humus Bowl · Falafel', '["gluten","milch","sesam"]'::jsonb, '["konservierungsstoff"]'::jsonb),
  (14, 2, 'Humus Bowl · Crispy Vegan', '["gluten","soja","milch","sesam"]'::jsonb, '["konservierungsstoff"]'::jsonb),
  (14, 3, 'Humus Bowl · Veganer Döner', '["gluten","milch","sesam"]'::jsonb, '["konservierungsstoff"]'::jsonb),
  (14, 4, 'Humus Bowl · Vegane Köfte', '["gluten","milch","sesam"]'::jsonb, '["konservierungsstoff"]'::jsonb),
  (14, 5, 'Humus Bowl · Crispy Chicken', '["gluten","milch","sesam"]'::jsonb, '["konservierungsstoff"]'::jsonb),
  (14, 6, 'Humus Bowl · Schawarma', '["gluten","milch","schalenfruechte","sesam"]'::jsonb, '["konservierungsstoff","geschmacksverstaerker"]'::jsonb),
  (14, 7, 'Humus Bowl · Kebap Hähnchen', '["gluten","soja","milch","senf","sesam"]'::jsonb, '["konservierungsstoff","phosphat","geschmacksverstaerker"]'::jsonb),
  (14, 8, 'Humus Bowl · Kebap Kalb', '["gluten","soja","milch","senf","sesam"]'::jsonb, '["konservierungsstoff","phosphat","geschmacksverstaerker"]'::jsonb),
  (15, 0, 'Faijta', '["gluten","soja","sesam"]'::jsonb, null),
  (15, 1, 'Mexicano', '["gluten","soja","sesam"]'::jsonb, null),
  (15, 2, 'Zinger', '["gluten","soja","sesam"]'::jsonb, null),
  (16, 0, 'Falafel Vegan', '["gluten","sesam"]'::jsonb, null),
  (16, 1, 'Grillgemüse', '["gluten","sesam"]'::jsonb, null),
  (16, 2, 'Veganer Döner', '["gluten","sesam"]'::jsonb, null),
  (16, 3, 'Schawarma vegan', '["gluten","soja","sesam"]'::jsonb, null),
  (16, 4, 'Crispy vegan', '["gluten","soja","sesam"]'::jsonb, null),
  (16, 5, 'Vegane Köfte', '["gluten","sesam"]'::jsonb, null),
  (18, 0, 'Falafel Vegan Teller', '["gluten"]'::jsonb, null),
  (18, 1, 'Veganer Kebap Teller', '["gluten"]'::jsonb, null),
  (18, 2, 'Schawarma Vegan Teller', '["gluten","soja"]'::jsonb, null),
  (18, 3, 'Crispy Vegan Teller', '["gluten","soja"]'::jsonb, null),
  (18, 4, 'Köfte Vegan Teller', '["gluten"]'::jsonb, null),
  (18, 5, 'Mix Vegan Teller', '["gluten","soja"]'::jsonb, null)
), fn(lang, alt, neu) as (values
  ($t$en$t$, $t$Allergens and additives as on the printed menu; if you have any questions, please ask our staff.$t$,
   $t$Allergens and additives from the printed menu, completed from the ingredients where it gives none; if you have any questions, please ask our staff.$t$),
  ($t$tr$t$, $t$Alerjenler ve katkı maddeleri basılı menüdeki gibidir; sorularınız için lütfen personelimize danışın.$t$,
   $t$Alerjenler ve katkı maddeleri basılı menüye göredir, menüde olmayanlar malzemelere göre tamamlanmıştır; sorularınız için lütfen personelimize danışın.$t$),
  ($t$ar$t$, $t$مسببات الحساسية والمواد المضافة كما في القائمة المطبوعة؛ لأي استفسار يُرجى سؤال الموظفين.$t$,
   $t$مسببات الحساسية والمواد المضافة وفق القائمة المطبوعة، وما لم يُذكر فيها أُكمل بحسب المكونات؛ لأي استفسار يُرجى سؤال الموظفين.$t$),
  ($t$ru$t$, $t$Аллергены и пищевые добавки — как в печатном меню; с вопросами, пожалуйста, обращайтесь к персоналу.$t$,
   $t$Аллергены и пищевые добавки — по печатному меню, недостающие указания дополнены по составу блюд; с вопросами, пожалуйста, обращайтесь к персоналу.$t$),
  ($t$fr$t$, $t$Allergènes et additifs : voir la carte imprimée ; pour toute question, adressez-vous à notre personnel.$t$,
   $t$Allergènes et additifs : d’après la carte imprimée, complétés selon les ingrédients lorsqu’elle ne les indique pas ; pour toute question, adressez-vous à notre personnel.$t$),
  ($t$es$t$, $t$Alérgenos y aditivos según la carta impresa; si tiene alguna pregunta, consulte a nuestro personal.$t$,
   $t$Alérgenos y aditivos según la carta impresa, completados según los ingredientes donde no figuran; si tiene alguna pregunta, consulte a nuestro personal.$t$),
  ($t$it$t$, $t$Allergeni e additivi come nel menù stampato; per qualsiasi domanda rivolgetevi al nostro personale.$t$,
   $t$Allergeni e additivi secondo il menù stampato, integrati in base agli ingredienti dove mancano; per qualsiasi domanda rivolgetevi al nostro personale.$t$),
  ($t$zh$t$, $t$过敏原和添加剂信息与纸质菜单一致；如有疑问，请咨询店员。$t$,
   $t$过敏原和添加剂信息依据纸质菜单，菜单未注明的已根据配料补充；如有疑问，请咨询店员。$t$),
  ($t$fa$t$, $t$آلرژن‌ها و افزودنی‌ها مطابق منوی چاپی است؛ در صورت داشتن سؤال لطفاً از کارکنان بپرسید.$t$,
   $t$آلرژن‌ها و افزودنی‌ها مطابق منوی چاپی است و موارد ذکرنشده در آن بر اساس مواد تشکیل‌دهنده تکمیل شده است؛ در صورت داشتن سؤال لطفاً از کارکنان بپرسید.$t$),
  ($t$el$t$, $t$Αλλεργιογόνα και πρόσθετα όπως στον έντυπο κατάλογο· για ερωτήσεις απευθυνθείτε στο προσωπικό.$t$,
   $t$Αλλεργιογόνα και πρόσθετα σύμφωνα με τον έντυπο κατάλογο, συμπληρωμένα βάσει των συστατικών όπου λείπουν· για ερωτήσεις απευθυνθείτε στο προσωπικό.$t$),
  ($t$hi$t$, $t$एलर्जेन और योजक पदार्थ छपे हुए मेन्यू के अनुसार हैं; कोई प्रश्न हो तो कृपया हमारे स्टाफ़ से पूछें।$t$,
   $t$एलर्जेन और योजक पदार्थ छपे हुए मेन्यू के अनुसार हैं, जहाँ उसमें जानकारी नहीं है वहाँ सामग्री के आधार पर पूरी की गई है; कोई प्रश्न हो तो कृपया हमारे स्टाफ़ से पूछें।$t$),
  ($t$ko$t$, $t$알레르기 유발 성분과 첨가물은 인쇄된 메뉴와 같습니다. 궁금한 점은 직원에게 문의해 주세요.$t$,
   $t$알레르기 유발 성분과 첨가물은 인쇄된 메뉴를 따르며, 메뉴에 없는 정보는 재료를 바탕으로 보완했습니다. 궁금한 점은 직원에게 문의해 주세요.$t$),
  ($t$ku$t$, $t$Alerjen û maddeyên lêzêdekirî wek li ser menuya çapkirî ne; ji bo pirsan ji kerema xwe ji karmendan bipirsin.$t$,
   $t$Alerjen û maddeyên lêzêdekirî li gorî menuya çapkirî ne, yên ku li wir tune ne li gorî malzemeyan hatine temamkirin; ji bo pirsan ji kerema xwe ji karmendan bipirsin.$t$),
  ($t$ur$t$, $t$الرجی پیدا کرنے والے اجزا اور اضافی مادے چھپے ہوئے مینو کے مطابق ہیں؛ سوالات کے لیے براہِ کرم عملے سے پوچھیں۔$t$,
   $t$الرجی پیدا کرنے والے اجزا اور اضافی مادے چھپے ہوئے مینو کے مطابق ہیں، جہاں اس میں معلومات نہیں وہاں اجزا کی بنیاد پر مکمل کی گئی ہیں؛ سوالات کے لیے براہِ کرم عملے سے پوچھیں۔$t$)
)
update public.menus m
   set data = m.data || jsonb_build_object(
     'footnote', replace(m.data ->> 'footnote',
       $t$Allergene und Zusatzstoffe wie auf der gedruckten Karte; bei Fragen bitte das Personal ansprechen.$t$,
       $t$Allergene und Zusatzstoffe nach der gedruckten Karte, wo sie dort fehlen, nach den Zutaten ergänzt; bei Fragen bitte das Personal ansprechen.$t$),
     'footnotes', (
       select jsonb_object_agg(e.key, coalesce(replace(e.value, fn.alt, fn.neu), e.value))
         from jsonb_each_text(m.data -> 'footnotes') as e
         left join fn on fn.lang = e.key),
     'categories', (
       select jsonb_agg((c - 'items') || jsonb_build_object('items', (
                select jsonb_agg(case when fix.ci is null then it
                                      else (it - 'allergens' - 'additives')
                                           || jsonb_build_object('allergens', fix.a)
                                           || case when fix.z is null then '{}'::jsonb
                                                   else jsonb_build_object('additives', fix.z) end
                                 end order by ino)
                  from jsonb_array_elements(c -> 'items') with ordinality as x(it, ino)
                  left join fix on fix.ci = cno - 1 and fix.ii = ino - 1 and fix.name = it ->> 'name'))
              order by cno)
         from jsonb_array_elements(m.data -> 'categories') with ordinality as y(c, cno)))
 where m.slug = 'freiburger-kebap'
   and m.data ? 'footnotes';
