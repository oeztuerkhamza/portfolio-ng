-- Sichelschmiede: Doppelnummern (206/208 usw.) wieder in einzelne Zeilen teilen, wie auf der gedruckten Karte.
-- Getränke haben in den Übersetzungen nur Rubrikentitel, daher ändern sich nur die deutschen Positionen.
with split(old, items) as (values
  ('206/208', '[{"num":"206","name":"Radler süß (0,3 l)","marks":"1,C","price":"3,90"},{"num":"208","name":"Radler sauer (0,3 l)","marks":"1,C","price":"3,90"}]'::jsonb),
  ('207/209', '[{"num":"207","name":"Radler süß (0,5 l)","marks":"1,C","price":"5,60"},{"num":"209","name":"Radler sauer (0,5 l)","marks":"1,C","price":"5,60"}]'),
  ('210/212', '[{"num":"210","name":"Weizenradler süß (0,3 l)","marks":"1,C","price":"3,90"},{"num":"212","name":"Weizenradler sauer (0,3 l)","marks":"1,C","price":"3,90"}]'),
  ('211/213', '[{"num":"211","name":"Weizenradler süß (0,5 l)","marks":"1,C","price":"5,60"},{"num":"213","name":"Weizenradler sauer (0,5 l)","marks":"1,C","price":"5,60"}]'),
  ('230/231', '[{"num":"230","name":"Bad Dürrheimer Mineralwasser Classic (0,25 l)","price":"3,50"},{"num":"231","name":"Bad Dürrheimer Mineralwasser still (0,25 l)","price":"3,50"}]'),
  ('129/130', '[{"num":"129","name":"Weißweinschorle süß","marks":"X","price":"4,30"},{"num":"130","name":"Weißweinschorle sauer","marks":"X","price":"4,30"}]'),
  ('144/145', '[{"num":"144","name":"Rotweinschorle süß","marks":"X","price":"4,30"},{"num":"145","name":"Rotweinschorle sauer","marks":"X","price":"4,30"}]'),
  ('155/156', '[{"num":"155","name":"Weißherbstschorle süß","marks":"X","price":"4,60"},{"num":"156","name":"Weißherbstschorle sauer","marks":"X","price":"4,60"}]')
)
update public.menus m
set data = jsonb_set(m.data, '{categories}', (
  select jsonb_agg(
    jsonb_set(c.cat, '{items}', coalesce((
      select jsonb_agg(x.it order by i.ord, x.ord)
      from jsonb_array_elements(c.cat->'items') with ordinality i(it, ord)
      cross join lateral jsonb_array_elements(coalesce((select s.items from split s where s.old = i.it->>'num'), jsonb_build_array(i.it))) with ordinality x(it, ord)
    ), '[]'::jsonb))
    order by c.ord)
  from jsonb_array_elements(m.data->'categories') with ordinality c(cat, ord)
))
where m.slug = 'sichelschmiede'
  and (select count(*) from jsonb_array_elements(m.data->'categories') c, jsonb_array_elements(c->'items') i
       where i->>'num' in (select old from split)) = 8;

-- Biere nach Nummer sortieren (206, 207, 208 … statt 206, 208, 207 …).
update public.menus m
set data = jsonb_set(m.data, '{categories,13,items}', (
  select jsonb_agg(it order by (it->>'num')::int) from jsonb_array_elements(m.data->'categories'->13->'items') it))
where m.slug = 'sichelschmiede' and m.data->'categories'->13->>'title' = 'Biere';
