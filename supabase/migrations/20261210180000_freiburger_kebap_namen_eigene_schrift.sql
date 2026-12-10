-- Freiburger Kebap: Gerichtnamen in Arabisch, Persisch, Russisch und Chinesisch ganz in der eigenen Schrift.
-- In diesen Übersetzungen standen viele Namen noch in lateinischer Schrift (Persisch „Yufka, نان تخت …",
-- „Pide", „Lahmacun", „Crispy Chicken", Pizzanamen; Chinesisch ebenso; Arabisch und Russisch „Sucuk", „BBQ",
-- „Special:", „Pomm:"). Sie werden umgeschrieben bzw. übersetzt, z. B. Yufka → یوفکا / 尤夫卡, Pide → پیده / 皮德饼,
-- Lahmacun → لاهماجون / 拉赫马俊薄饼, Sucuk → سجق / سوجوک / Суджук / 土耳其蒜肠. Den deutschen Namen sieht das
-- Personal ohnehin darunter (renderMenu, Zeile class="orig").
-- Ändert nur data.translations.ar/fa/ru/zh, und dort nur genau diese Stellen (der Reihe nach, längere zuerst);
-- wurde eine Stelle im Portal schon geändert, bleibt sie, wie sie ist. Preise und das deutsche Original bleiben.

do $mig$
declare
  d jsonb;
  t text;
  r record;
begin
  select data into d from public.menus where slug = 'freiburger-kebap' for update;
  if d is null then
    return;
  end if;
  for r in
    select * from (values
    (1, 'ar', 'Sucuk', 'سجق'),
    (2, 'fa', 'مخصوص Yufka, نان تخت یا ساندویچ', 'یوفکا ویژه، نان تخت یا ساندویچ'),
    (3, 'fa', 'سیب‌زمینی Yufka, نان تخت یا ساندویچ', 'یوفکا، نان تخت یا ساندویچ با سیب‌زمینی سرخ‌کرده'),
    (4, 'fa', 'Yufka, نان تخت یا ساندویچ', 'یوفکا، نان تخت یا ساندویچ'),
    (5, 'fa', 'Sucuk', 'سوجوک'),
    (6, 'fa', 'اضافه Crispy Chicken', 'کریسپی چیکن اضافه'),
    (7, 'fa', 'Crispy Chicken', 'کریسپی چیکن'),
    (8, 'fa', 'باکس وگان Crispy', 'باکس کریسپی وگان'),
    (9, 'fa', 'Crispy', 'کریسپی'),
    (10, 'fa', 'Mexicano', 'مکزیکانو'),
    (11, 'fa', 'Falloumi', 'فالومی'),
    (12, 'fa', 'Francisco', 'فرانسیسکو'),
    (13, 'fa', 'Philadelphia', 'فیلادلفیا'),
    (14, 'fa', 'Zinger', 'زینگر'),
    (15, 'fa', 'BBQ Chicken', 'مرغ باربیکیو'),
    (16, 'fa', 'BBQ', 'باربیکیو'),
    (17, 'fa', 'Curly Fries', 'سیب‌زمینی فنری'),
    (18, 'fa', 'سیب‌زمینی سرخ‌کرده سیب‌زمینی شیرین', 'سیب‌زمینی شیرین سرخ‌کرده'),
    (19, 'fa', 'Pide', 'پیده'),
    (20, 'fa', 'Börek', 'بورک'),
    (21, 'fa', 'Lahmacun', 'لاهماجون'),
    (22, 'fa', 'Gözleme', 'گوزلمه'),
    (23, 'fa', 'Pizza', 'پیتزا'),
    (24, 'fa', 'Margherita', 'مارگاریتا'),
    (25, 'fa', 'Crème Fraîche', 'کرم فرش'),
    (26, 'fa', 'Mozzarella', 'موتزارلا'),
    (27, 'fa', 'Gorgonzola', 'گورگونزولا'),
    (28, 'fa', 'Salami', 'سالامی'),
    (29, 'fa', 'Hawaii', 'هاوایی'),
    (30, 'fa', 'Romana', 'رومانا'),
    (31, 'fa', 'Love', 'لاو'),
    (32, 'fa', 'Bolognese', 'بولونز'),
    (33, 'fa', 'Diavolo', 'دیاولو'),
    (34, 'fa', 'Venezia', 'ونیز'),
    (35, 'fa', 'Formaggi', 'فورماجی'),
    (36, 'fa', 'Freiburger', 'فرایبورگر'),
    (37, 'fa', 'Dreisam', 'درایزام'),
    (38, 'fa', 'Schwarzwald', 'جنگل سیاه'),
    (39, 'fa', 'Mix', 'میکس'),
    (40, 'ru', 'Pomm: юфка, лепёшка или сэндвич (с картофелем)', 'Юфка, лепёшка или сэндвич с картофелем фри'),
    (41, 'ru', 'Special: юфка', 'Особая юфка'),
    (42, 'ru', '· Sucuk', '· Суджук'),
    (43, 'ru', 'Тарелка Crispy Chicken', 'Тарелка крипси чикен'),
    (44, 'ru', 'Дополнительный Crispy Chicken', 'Дополнительный крипси чикен'),
    (45, 'ru', 'BBQ Чикен', 'Барбекю чикен'),
    (46, 'ru', 'соус BBQ', 'соус барбекю'),
    (47, 'zh', '薯条 Yufka, 薄饼或三明治', '尤夫卡、薄饼或三明治（夹薯条）'),
    (48, 'zh', '特制 Yufka, ', '特制尤夫卡、'),
    (49, 'zh', 'Yufka, ', '尤夫卡、'),
    (50, 'zh', '蒜香香肠 (Sucuk)', '土耳其蒜肠'),
    (51, 'zh', 'Pide Sucuk', '土耳其蒜肠皮德饼'),
    (52, 'zh', 'Sucuk', '土耳其蒜肠'),
    (53, 'zh', 'Crispy Chicken 拼盘', '香脆鸡拼盘'),
    (54, 'zh', '加 Crispy Chicken', '加香脆鸡'),
    (55, 'zh', 'Crispy Chicken', '香脆鸡'),
    (56, 'zh', '纯素 Crispy 盒饭', '纯素香脆盒饭'),
    (57, 'zh', 'Crispy 盒饭', '香脆鸡盒饭'),
    (58, 'zh', 'Crispy 纯素拼盘', '纯素香脆拼盘'),
    (59, 'zh', 'Crispy 纯素', '纯素香脆'),
    (60, 'zh', 'Mexicano 拼盘', '墨西哥风味拼盘'),
    (61, 'zh', 'Mexicano', '墨西哥风味'),
    (62, 'zh', 'Falloumi 盒饭', '法拉费哈罗米盒饭'),
    (63, 'zh', 'Falloumi 拼盘', '法拉费哈罗米拼盘'),
    (64, 'zh', 'Falloumi', '法拉费哈罗米'),
    (65, 'zh', 'Francisco', '弗朗西斯科'),
    (66, 'zh', 'Philadelphia', '费城风味'),
    (67, 'zh', E'\nZinger | 11,00', E'\n劲脆鸡 | 11,00'),
    (68, 'zh', E'\nZinger | 10,90', E'\n纯素劲脆 | 10,90'),
    (69, 'zh', 'Zinger', '劲脆'),
    (70, 'zh', 'BBQ Chicken', '烧烤鸡'),
    (71, 'zh', E'\nBBQ |', E'\n烧烤风味 |'),
    (72, 'zh', 'Curly Fries', '卷曲薯条'),
    (73, 'zh', '# Pide', '# 皮德饼'),
    (74, 'zh', '每份 Pide 可加', '每份皮德饼可加'),
    (75, 'zh', 'Pide 奶酪', '奶酪皮德饼'),
    (76, 'zh', 'Pide 菠菜', '菠菜皮德饼'),
    (77, 'zh', 'Pide 橄榄', '橄榄皮德饼'),
    (78, 'zh', 'Pide 烤蔬菜', '烤蔬菜皮德饼'),
    (79, 'zh', 'Pide 肉末', '肉末皮德饼'),
    (80, 'zh', 'Pide 纯素旋转烤肉', '纯素旋转烤肉皮德饼'),
    (81, 'zh', 'Pide 旋转烤肉', '旋转烤肉皮德饼'),
    (82, 'zh', '# Börek', '# 博雷克酥饼'),
    (83, 'zh', '每份 Börek 可加', '每份博雷克酥饼可加'),
    (84, 'zh', 'Börek 奶酪', '奶酪博雷克酥饼'),
    (85, 'zh', 'Börek 菠菜', '菠菜博雷克酥饼'),
    (86, 'zh', 'Börek 橄榄', '橄榄博雷克酥饼'),
    (87, 'zh', 'Börek 烤蔬菜', '烤蔬菜博雷克酥饼'),
    (88, 'zh', 'Börek 肉末', '肉末博雷克酥饼'),
    (89, 'zh', 'Börek 旋转烤肉', '旋转烤肉博雷克酥饼'),
    (90, 'zh', '纯素 Lahmacun', '纯素拉赫马俊薄饼'),
    (91, 'zh', 'Lahmacun 拼盘', '拉赫马俊薄饼拼盘'),
    (92, 'zh', 'Lahmacun', '拉赫马俊薄饼'),
    (93, 'zh', 'Gözleme 奶酪', '奶酪土耳其煎饼'),
    (94, 'zh', 'Gözleme 菠菜', '菠菜土耳其煎饼'),
    (95, 'zh', 'Gözleme 肉末', '肉末土耳其煎饼'),
    (96, 'zh', 'Gözleme', '土耳其煎饼'),
    (97, 'zh', '# Pizza', '# 披萨'),
    (98, 'zh', 'Margherita', '玛格丽特'),
    (99, 'zh', 'Mozzarella', '马苏里拉'),
    (100, 'zh', 'Gorgonzola', '戈贡佐拉'),
    (101, 'zh', 'Salami', '萨拉米'),
    (102, 'zh', 'Hawaii', '夏威夷'),
    (103, 'zh', 'Romana', '罗马风味'),
    (104, 'zh', 'Love', '爱心'),
    (105, 'zh', 'Bolognese', '博洛尼亚肉酱'),
    (106, 'zh', 'Diavolo', '魔鬼辣味'),
    (107, 'zh', 'Venezia', '威尼斯'),
    (108, 'zh', 'Formaggi', '四重奶酪'),
    (109, 'zh', 'Freiburger 碗', '弗莱堡碗'),
    (110, 'zh', 'Freiburger 素食', '弗莱堡素食'),
    (111, 'zh', E'\nFreiburger |', E'\n弗莱堡风味 |'),
    (112, 'zh', 'Dreisam', '德赖萨姆'),
    (113, 'zh', 'Schwarzwald', '黑森林'),
    (114, 'zh', 'Mix 纯素拼盘', '什锦纯素拼盘')
    ) as v(n, lang, von, nach)
    order by n
  loop
    t := d #>> array['translations', r.lang];
    if t is not null then
      d := jsonb_set(d, array['translations', r.lang], to_jsonb(replace(t, r.von, r.nach)));
    end if;
  end loop;
  update public.menus set data = d where slug = 'freiburger-kebap';
end
$mig$;
