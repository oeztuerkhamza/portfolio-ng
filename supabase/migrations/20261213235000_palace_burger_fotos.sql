-- Palace: Burger-Fotos des Kunden (13.12.2026), liegen unter /tv/palace/fotos/.
-- BBQ Burger und Vegan Burger haben noch kein eigenes Foto. Setzt nur fehlende Fotos.
update public.menus set data = jsonb_set(data, '{categories}', (
  select jsonb_agg(case when c->>'title' = 'Smash Burger' then c || jsonb_build_object('items', (
    select jsonb_agg(case
      when i ? 'img' or i->>'name' not in ('Burger', 'Cheeseburger', 'Palace Burger', 'Double Burger', 'Crispy Burger', 'Vegan Cheeseburger') then i
      else i || jsonb_build_object('img', 'https://breisgau-digital.de/tv/palace/fotos/palace-' || case i->>'name'
        when 'Burger' then 'burger' when 'Cheeseburger' then 'cheeseburger' when 'Palace Burger' then 'palace-burger'
        when 'Double Burger' then 'double-burger' when 'Crispy Burger' then 'crispy-burger'
        when 'Vegan Cheeseburger' then 'vegan-cheeseburger' end || '.jpg?v=1') end order by o)
    from jsonb_array_elements(c->'items') with ordinality u(i, o))) else c end order by n)
  from jsonb_array_elements(data->'categories') with ordinality t(c, n)))
where slug = 'palace';
