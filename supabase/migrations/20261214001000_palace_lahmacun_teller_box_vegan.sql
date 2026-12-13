-- Palace: Lahmacun Teller (Fleisch) 14,50 €; Falafel Box und Vegi Box „auch vegan möglich".
update public.menus m
set data = jsonb_set(m.data, '{categories}', (
  select jsonb_agg(
    case
      when c->>'title' in ('Lahmacun', 'Box') then jsonb_set(c, '{items}', (
        select jsonb_agg(case
          when c->>'title' = 'Lahmacun' and x->>'name' = 'Lahmacun Teller' and x->>'price' = '13,00'
            then jsonb_set(x, '{price}', '"14,50"')
          when c->>'title' = 'Box' and x->>'name' = 'Falafel Box' and coalesce(x->>'desc', '') = ''
            then jsonb_set(x, '{desc}', '"Auch vegan möglich"')
          when c->>'title' = 'Box' and x->>'name' = 'Vegi Box' and x->>'desc' = 'Mit Grillgemüse'
            then jsonb_set(x, '{desc}', '"Mit Grillgemüse, auch vegan möglich"')
          else x end order by j)
        from jsonb_array_elements(c->'items') with ordinality as b(x, j)))
      else c
    end order by i)
  from jsonb_array_elements(m.data->'categories') with ordinality as a(c, i)))
where m.slug = 'palace';
