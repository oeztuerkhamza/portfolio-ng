-- Palace Bowl (vegetarisch/vegan): Foto des Kunden mit veganem Döner statt Falloumi-Bowl.
update public.menus m
set data = jsonb_set(m.data, '{categories}', (
  select jsonb_agg(
    case when c->>'title' = 'Palace Bowl' then jsonb_set(c, '{items,0,img}',
      '"https://breisgau-digital.de/tv/palace/fotos/palace-bowl-vegan-doener.jpg?v=1"') else c end order by i)
  from jsonb_array_elements(m.data->'categories') with ordinality as a(c, i)))
where m.slug = 'palace';
