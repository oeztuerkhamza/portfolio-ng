-- Palace: Hinweis Spezialitäten (Sesam-Sandwichbrot, Pommes und Salat), Palace Bowl ohne Reis,
-- Crispy Burger 10,00 €. Nur wenn der alte Stand noch da ist.
update public.menus m
set data = jsonb_set(m.data, '{categories}', (
  select jsonb_agg(
    case
      when c->>'title' = 'Spezialitäten' and c->>'note' = 'Alle Gerichte werden im Sandwichbrot und mit Pommes zubereitet'
        then jsonb_set(c, '{note}', to_jsonb('Alle Gerichte werden im Sesam-Sandwichbrot mit Pommes und Salat zubereitet'::text))
      when c->>'title' = 'Palace Bowl' and c->>'note' like 'Mit Bulgur oder Reis,%'
        then jsonb_set(c, '{note}', to_jsonb(replace(c->>'note', 'Mit Bulgur oder Reis,', 'Mit Bulgur,')))
      when c->>'title' = 'Smash Burger'
        then jsonb_set(c, '{items}', (
          select jsonb_agg(case when x->>'name' = 'Crispy Burger' and x->>'price' = '10,40'
                                then jsonb_set(x, '{price}', '"10,00"') else x end order by j)
          from jsonb_array_elements(c->'items') with ordinality as b(x, j)))
      else c
    end order by i)
  from jsonb_array_elements(m.data->'categories') with ordinality as a(c, i)))
where m.slug = 'palace';
