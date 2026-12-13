-- Palace: Crispy Box zeigte das Freiburger Foto tv-crispy-box.jpg, das einen Teller zeigt. Das Box-Foto
-- tv-box-crispy.jpg trägt das Freiburger-Kebap-Logo, passt also nicht zu Palace. Crispy Box bleibt wie die
-- anderen Boxen ohne Foto, bis Palace ein eigenes schickt. Nur wenn noch das Teller-Foto gesetzt ist.
update public.menus set data = jsonb_set(data, '{categories}', (
  select jsonb_agg(case when c->>'title' = 'Box' then c || jsonb_build_object('items', (
    select jsonb_agg(case
      when i->>'name' = 'Crispy Box' and i->>'img' like '%/tv-crispy-box.jpg%' then i - 'img'
      else i end order by o)
    from jsonb_array_elements(c->'items') with ordinality u(i, o))) else c end order by n)
  from jsonb_array_elements(data->'categories') with ordinality t(c, n)))
where slug = 'palace';
