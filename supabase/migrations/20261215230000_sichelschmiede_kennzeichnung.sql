-- Sichelschmiede: fehlende Zusatzstoff-/Allergenkürzel ergänzen (Herbst-, Wildkarte und einige Getränke).
-- Aus üblichen Rezepturen und Herstellerangaben abgeleitet, wie in der A4-Karte; von der Küche zu bestätigen.
-- Nur leere Kürzel werden gesetzt, außer 312 (Aperol Spritz: Sekt enthält Sulfit).
with k(num, marks) as (values
  ('400','L,V'),('401','9,A,H,L,M,V,W'),('402','9,A,E,H,L,V,W'),('403','9,A,E,H,L,V,W'),('404','9,A,E,H,L,V,W'),('405','9,A,E,H,L,V,W'),
  ('480','9,A,L,V,W'),('481','4,5,9,A,L,V,W'),('489','A,E,H,L,V,X'),('490','A,H,L,V,X'),
  ('28','L,V,W'),('62','H,K,L'),('110','L'),('111','1'),('113','X'),('119','X'),('166','X'),
  ('300','12'),('303','X'),('306','X'),('307','1,X'),('308','X'),('309','X'),('310','X'),('311','X'),('312','1,X'),
  ('313','1'),('314','1'),('316','X'),('317','X'),('318','X'),
  ('331','1'),('334','1'),('335','1'),('336','1'),('338','1'),('339','1'),('340','1')
)
update public.menus m
set data = jsonb_set(m.data, '{categories}', (
  select jsonb_agg(jsonb_set(c.cat, '{items}', coalesce((
    select jsonb_agg(
      case when k.marks is not null and (coalesce(i.it->>'marks','') = '' or i.it->>'num' = '312')
           then i.it || jsonb_build_object('marks', k.marks) else i.it end
      order by i.ord)
    from jsonb_array_elements(c.cat->'items') with ordinality i(it, ord)
    left join k on k.num = i.it->>'num'
  ), '[]'::jsonb)) order by c.ord)
  from jsonb_array_elements(m.data->'categories') with ordinality c(cat, ord)
))
where m.slug = 'sichelschmiede';
