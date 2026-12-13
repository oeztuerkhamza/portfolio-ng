-- Palace: Rubrik „Saucen" (Auswahl wie bei Freiburger Kebap, je 1,00 € wie „Sauce" auf der
-- Burger-Tafel) ans Ende der Karte; „Sauce" fällt dafür aus den Beilagen. TV 3 zeigt die Saucen
-- unter den Beilagen. Zusatzstoffe und Allergene nur noch unten auf Bildschirm 1 (Wunsch vom
-- 13.12.2026). Bildschirm 5: Spezialitäten links, Fleisch Teller rechts, damit die Spalten gleich lang sind.
do $$
declare d jsonb; n int;
begin
  select data into d from public.menus where slug = 'palace';
  if d is null then raise exception 'Palace-Karte fehlt'; end if;
  if exists (select 1 from jsonb_array_elements(d->'categories') c where c->>'title' = 'Saucen') then
    raise notice 'Palace: Saucen schon da, nichts geändert';
    return;
  end if;
  n := jsonb_array_length(d->'categories');
  if n <> 18 or d#>>'{categories,9,title}' <> 'Smash Burger' or d#>>'{categories,10,title}' <> 'Beilagen'
     or d#>>'{categories,15,title}' <> 'Schawarma Gerichte' or d#>>'{categories,17,title}' <> 'Spezialitäten' then
    raise exception 'Palace-Karte hat nicht den erwarteten Aufbau';
  end if;
  d := jsonb_set(d, '{categories,10,items}', coalesce((
    select jsonb_agg(i order by o) from jsonb_array_elements(d#>'{categories,10,items}') with ordinality t(i, o) where i->>'name' <> 'Sauce'), '[]'::jsonb));
  d := jsonb_set(d, '{categories}', (d->'categories') || jsonb_build_array(jsonb_build_object(
    'title', 'Saucen',
    'note', 'Je Sauce 1,00 €',
    'items', '[{"name":"Tzatziki"},{"name":"Cocktail"},{"name":"Krem Thom"},{"name":"Scharfe Soße"},
               {"name":"Hummus Vegan","diet":"vegan"},{"name":"Tzatziki Vegan","diet":"vegan"},
               {"name":"Cocktail Vegan","diet":"vegan"},{"name":"Sesam Vegan","diet":"vegan"}]'::jsonb)));
  update public.menus set data = d where slug = 'palace';

  update public.tv_sites set config = jsonb_set(config, '{pages}', (
    select jsonb_agg(case p->>'id'
      when 'burger' then p || '{"cols":[[9],[10,18]]}'::jsonb
      when 'vegan' then p || '{"legend":true}'::jsonb
      when 'schawarma' then (p - 'legend') || '{"cols":[[15,17],[16]]}'::jsonb
      else p - 'legend' end order by o)
    from jsonb_array_elements(config->'pages') with ordinality t(p, o)))
  where slug = 'palace';
end $$;
