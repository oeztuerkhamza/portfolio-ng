-- Palace: Fotos des Kunden für Zinger (Vegane Spezialitäten) und Hähnchen-Sandwich (Schawarma Gerichte).
update public.menus m
set data = jsonb_set(m.data, '{categories}', (
  select jsonb_agg(
    case when c->>'title' in ('Vegane Spezialitäten', 'Schawarma Gerichte') then jsonb_set(c, '{items}', (
      select jsonb_agg(case
        when c->>'title' = 'Vegane Spezialitäten' and x->>'name' = 'Zinger'
          then jsonb_set(x, '{img}', '"https://breisgau-digital.de/tv/palace/fotos/palace-zinger-vegan.jpg?v=1"')
        when c->>'title' = 'Schawarma Gerichte' and x->>'name' = 'Hähnchen-Sandwich'
          then jsonb_set(x, '{img}', '"https://breisgau-digital.de/tv/palace/fotos/palace-schawarma-sandwich.jpg?v=1"')
        else x end order by j)
      from jsonb_array_elements(c->'items') with ordinality as b(x, j)))
    else c end order by i)
  from jsonb_array_elements(m.data->'categories') with ordinality as a(c, i)))
where m.slug = 'palace';
