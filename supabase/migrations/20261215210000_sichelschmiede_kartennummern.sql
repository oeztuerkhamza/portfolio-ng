-- Sichelschmiede: Nummern der gedruckten Hauskarte (Stand 07/2026) und der Wild-/Herbstkarte an jedes Gericht und Getränk.
-- Zwei Sorten in einem Eintrag bekommen beide Nummern („129/130" Weißweinschorle süß/sauer).
-- Radler und Weizenradler sauer 0,3 l sind auf der Karte doppelt nummeriert (207, 211); hier die fortlaufende 208 und 212.
-- Läuft nur, wenn jede Rubrik nach Titel und Anzahl der Einträge passt (sonst 0 Zeilen).
with nums(title, n) as (
  values
    ('Wildgerichte', '["480", "481", "489", "490"]'::jsonb),
    ('Herbstkarte', '["400", "401", "402", "403", "404", "405"]'::jsonb),
    ('Suppen & Vorspeisen', '["1", "2", "3"]'::jsonb),
    ('Salate', '["10", "11", "13", "14", "15", "16"]'::jsonb),
    ('Hauptgerichte', '["20", "22", "23", "24", "25", "26"]'::jsonb),
    ('Vom Schwein', '["27", "28", "29", "30", "31", "32"]'::jsonb),
    ('Von der Pute', '["33"]'::jsonb),
    ('Vom Rind', '["34", "35", "36", "37"]'::jsonb),
    ('Beilagen', '["50", "51", "52", "53"]'::jsonb),
    ('Für unsere kleinen Gäste', '["70", "71", "72"]'::jsonb),
    ('Dessert', '["60", "61", "62", "63", "64"]'::jsonb),
    ('Vesper', '["40", "41", "42", "43", "44", "45", "46"]'::jsonb),
    ('Warme Getränke', '["100", "101", "102", "103", "104", "105", "106", "107", "108", "109", "110", "111", "113"]'::jsonb),
    ('Biere', '["200", "201", "202", "203", "204", "205", "206/208", "207/209", "210/212", "211/213", "214", "215", "216", "217", "218"]'::jsonb),
    ('Alkoholfreie Getränke', '["230/231", "232", "233", "234", "235", "236", "237", "238", "239", "240", "241", "242", "243", "244", "245", "246", "247", "248", "249", "250", "251", "252", "253", "254", "255", "256", "257", "258", "259", "260", "261", "262", "263", "264", "265", "266", "267"]'::jsonb),
    ('Weißweine', '["120", "121", "122", "123", "124", "125", "126", "127", "128", "119", "166", "129/130"]'::jsonb),
    ('Kabinettweine vom Kaiserstuhl', '["131", "132", "133", "134"]'::jsonb),
    ('Rotweine', '["135", "136", "137", "138", "139", "140", "141", "142", "143", "144/145", "146", "147", "148", "149"]'::jsonb),
    ('Roséweine', '["150", "151", "152", "153", "154", "155/156", "157"]'::jsonb),
    ('Aperitif', '["300", "302", "303", "304", "305", "306", "307", "308", "309", "310", "311", "312", "313", "314", "315", "316", "317", "318"]'::jsonb),
    ('Digestif', '["320", "321", "322", "323", "324", "325", "326", "327", "328", "329", "330", "331", "332", "333", "334", "335", "336", "337", "338", "339", "340", "341", "342", "343", "344"]'::jsonb)
),
cats as (
  select m.slug, c.ord, c.cat, n.n
  from menus m
  cross join lateral jsonb_array_elements(m.data->'categories') with ordinality c(cat, ord)
  left join nums n on n.title = c.cat->>'title'
  where m.slug = 'sichelschmiede'
),
ok as (
  select slug from cats group by slug
  having bool_and(n is not null and jsonb_array_length(n) = jsonb_array_length(cat->'items'))
)
update menus m set data = jsonb_set(m.data, '{categories}', (
  select jsonb_agg(jsonb_set(c.cat, '{items}', (
    select jsonb_agg(i.it || jsonb_build_object('num', c.n->>(i.ord::int - 1)) order by i.ord)
    from jsonb_array_elements(c.cat->'items') with ordinality i(it, ord)
  )) order by c.ord)
  from cats c where c.slug = m.slug
))
where m.slug in (select slug from ok);
