-- Palace: Foto „Burger-Menü" (Burger, Getränk, Pommes) vom Kunden am 13.12.2026, unter den Smash Burgern,
-- die Menü-Pille (0,33 l) darunter. Setzt das Bild nur, wenn die Rubrik noch keins hat.
update public.menus set data = jsonb_set(data, '{categories}', (
  select jsonb_agg(case when c->>'title' = 'Smash Burger' and not c ? 'img'
    then c || '{"img":"https://breisgau-digital.de/tv/palace/fotos/palace-burger-menue.jpg?v=1"}'::jsonb
    else c end order by n)
  from jsonb_array_elements(data->'categories') with ordinality t(c, n)))
where slug = 'palace';
