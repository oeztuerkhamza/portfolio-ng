-- Freiburger Kebap: neue Rubrik "Saucen" am Ende der Karte (8 Soßen, ohne Preise).
-- In den Übersetzungen nur die Überschrift; die Soßennamen bleiben wie im Original.

update public.menus m
   set data = jsonb_set(
         jsonb_set(m.data, '{categories}', (m.data->'categories') || jsonb_build_array(jsonb_build_object(
           'title', 'Saucen',
           'items', jsonb_build_array(
             jsonb_build_object('name', 'Tzatziki'),
             jsonb_build_object('name', 'Cocktail'),
             jsonb_build_object('name', 'Krem Thom'),
             jsonb_build_object('name', 'Scharfe Soße'),
             jsonb_build_object('name', 'Hummus Vegan', 'diet', 'vegan'),
             jsonb_build_object('name', 'Tzatziki Vegan', 'diet', 'vegan'),
             jsonb_build_object('name', 'Cocktail Vegan', 'diet', 'vegan'),
             jsonb_build_object('name', 'Sesam Vegan', 'diet', 'vegan'))))),
         '{translations}',
         (select jsonb_object_agg(t.k, t.v || E'\n\n# ' || h.title)
            from jsonb_each_text(m.data->'translations') as t(k, v)
            join (values ('ar','الصلصات'),('el','Σάλτσες'),('en','Sauces'),('es','Salsas'),('fa','سس‌ها'),('fr','Sauces'),('hi','सॉस'),
                         ('it','Salse'),('ko','소스'),('ku','Sos'),('ru','Соусы'),('tr','Soslar'),('ur','ساسز'),('zh','酱料')) as h(k, title) using (k)))
 where m.slug = 'freiburger-kebap'
   and jsonb_array_length(m.data->'categories') = 20;
