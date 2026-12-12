-- Freiburger Kebap: Übersetzungen mit dem deutschen Text abgeglichen
-- (Rubrik "Fleisch Wrap", Peperoni, Rucola, Weichkäse, einheitliche Halloumi-Schreibweise, "Pomm"-Wraps).

do $$
declare r record; d jsonb; t text;
begin
  select data into d from public.menus where slug = 'freiburger-kebap';
  for r in select * from (values
    (E'ar', E'# اللحوم |', E'# لفّات اللحم |'),
    (E'el', E'# Κρέας |', E'# Τυλιχτά με κρέας |'),
    (E'en', E'# Meat |', E'# Meat Wrap |'),
    (E'es', E'# Carne |', E'# Wrap de carne |'),
    (E'fa', E'# گوشت |', E'# رپ گوشت |'),
    (E'fr', E'# Viande |', E'# Wrap viande |'),
    (E'hi', E'# मांस |', E'# मांस रैप |'),
    (E'it', E'# Carne |', E'# Wrap di carne |'),
    (E'ko', E'# 고기 |', E'# 고기 랩 |'),
    (E'ku', E'# Goşt |', E'# Dirûma goşt |'),
    (E'ru', E'# Мясо |', E'# Мясной врап |'),
    (E'tr', E'# Et |', E'# Et Dürüm |'),
    (E'ur', E'# گوشت |', E'# گوشت رول |'),
    (E'zh', E'# 肉类 |', E'# 肉类卷饼 |'),
    (E'fa', E'شاهی', E'روکولا'),
    (E'ru', E'\nПепперони |', E'\nОстрый перец |'),
    (E'ru', E'перец пепперони', E'острый перец'),
    (E'el', E'Πιπεριές πεπερόνι', E'Καυτερές πιπεριές'),
    (E'el', E'πιπεριές πεπερόνι', E'καυτερές πιπεριές'),
    (E'el', E'συν ένα topping της επιλογής σας (και vegan)', E'συν ένα υλικό της επιλογής σας (διατίθεται και βίγκαν)'),
    (E'ar', E'\nنباتية |', E'\nفيجيتاريان |'),
    (E'ar', E'بومّ يوفكا أو خبز فلاد أو ساندويتش (مع بطاطس)', E'يوفكا أو خبز فلاد أو ساندويتش مع بطاطس'),
    (E'ar', E'خبز فلاد', E'خبز مسطح'),
    (E'ur', E'پوم (فرائز کے ساتھ) یوفکا', E'فرائز کے ساتھ یوفکا'),
    (E'hi', E'पॉम (फ़्राइज़ के साथ) युफ़्का', E'फ़्राइज़ के साथ युफ़्का'),
    (E'ko', E'폼(감자튀김 포함) 유프카', E'감자튀김 유프카'),
    (E'zh', E'尤夫卡薄饼、薄饼', E'尤夫卡、薄饼'),
    (E'zh', E'尤夫卡薄饼或三明治', E'尤夫卡或三明治'),
    (E'fr', E'fromage frais', E'fromage à pâte molle'),
    (E'es', E'queso fresco', E'queso blando'),
    (E'it', E'formaggio fresco', E'formaggio morbido'),
    (E'ru', E'жареным халуми', E'жареным халлуми'),
    (E'hi', E'फलाफल, ग्रिल्ड हल्लूमी, सब्ज़ियाँ, सॉफ्ट चीज़', E'फ़लाफ़ल, ग्रिल्ड हलूमी, सब्ज़ियाँ, सॉफ़्ट चीज़'),
    (E'ur', E'گرلڈ ہلومی', E'گرلڈ حلومی'),
    (E'fa', E'هالومی کبابی', E'حلومی کبابی'),
    (E'ku', E'halloumiya biraştî', E'helîma biraştî'),
    (E'ar', E'وجبنة طرية', E'وجبنة بيضاء'),
    (E'ko', E'소스 포함', E'소스')
  ) as x(lang, alt, neu) loop
    t := d #>> array['translations', r.lang];
    if position(r.alt in t) = 0 then raise exception 'nicht gefunden: % %', r.lang, r.alt; end if;
    d := jsonb_set(d, array['translations', r.lang], to_jsonb(replace(t, r.alt, r.neu)));
  end loop;
  update public.menus set data = d where slug = 'freiburger-kebap';
end $$;
