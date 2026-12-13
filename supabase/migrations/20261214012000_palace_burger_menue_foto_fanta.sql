-- Palace: im freigestellten Burger-Menü-Foto steht statt Cola eine Orangenlimonade (Wunsch des Kunden).
update public.menus set data = jsonb_set(data, '{categories}', (
  select jsonb_agg(case when c->>'title' = 'Smash Burger' and c->>'img' like '%/palace-burger-menue%'
    then c || '{"img":"https://breisgau-digital.de/tv/palace/fotos/palace-burger-menue-fanta.webp?v=1"}'::jsonb
    else c end order by n)
  from jsonb_array_elements(data->'categories') with ordinality t(c, n)))
where slug = 'palace';
