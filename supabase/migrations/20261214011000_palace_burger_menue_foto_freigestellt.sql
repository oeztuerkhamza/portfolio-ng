-- Palace: Burger-Menü-Foto freigestellt (ohne Hintergrund, WebP mit Transparenz) statt des Fotos mit grauem Hintergrund.
update public.menus set data = jsonb_set(data, '{categories}', (
  select jsonb_agg(case when c->>'title' = 'Smash Burger' and c->>'img' like '%/palace-burger-menue.jpg%'
    then c || '{"img":"https://breisgau-digital.de/tv/palace/fotos/palace-burger-menue-frei.webp?v=1"}'::jsonb
    else c end order by n)
  from jsonb_array_elements(data->'categories') with ordinality t(c, n)))
where slug = 'palace';
