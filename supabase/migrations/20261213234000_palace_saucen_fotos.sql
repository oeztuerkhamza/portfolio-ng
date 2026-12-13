-- Palace: kleine Fotos für die Saucen (Wunsch vom 13.12.2026). Dieselben freigestellten
-- Saucen-Schalen wie bei Freiburger Kebap, ohne Marke. Die TV-Tafeln zeigen eine Rubrik ohne
-- Einzelpreise, deren Gerichte alle ein Foto haben, als kleine Fotos nebeneinander.
-- Setzt nur fehlende Fotos, ein vom Inhaber gesetztes bleibt.
update public.menus set data = jsonb_set(data, '{categories}', (
  select jsonb_agg(case when c->>'title' in ('Saucen', 'Vegane Saucen') then c || jsonb_build_object('items', (
    select jsonb_agg(case when i ? 'img' then i else i || jsonb_build_object('img',
      'https://breisgau-digital.de/menu/freiburger-kebap/fotos/sosse-' || case i->>'name'
        when 'Tzatziki' then 'tzatziki' when 'Cocktail' then 'cocktail' when 'Krem Thom' then 'krem-thom'
        when 'Scharfe Soße' then 'scharfe-sosse' when 'Hummus Vegan' then 'hummus-vegan'
        when 'Tzatziki Vegan' then 'tzatziki-vegan' when 'Cocktail Vegan' then 'cocktail-vegan'
        when 'Sesam Vegan' then 'sesam-vegan' end || '.png?v=1') end order by o)
    from jsonb_array_elements(c->'items') with ordinality u(i, o))) else c end order by n)
  from jsonb_array_elements(data->'categories') with ordinality t(c, n)))
where slug = 'palace';
