-- Palace: vegane Saucen als eigene Rubrik „Vegane Saucen" (ans Ende der Karte), damit
-- Bildschirm 1 (Vegan) nur die veganen unter „Veganer Lahmacun" zeigen kann (Wunsch vom
-- 13.12.2026). „Saucen" behält die übrigen; Bildschirm 3 und 5 zeigen beide Rubriken
-- nacheinander, die Karte bleibt ohne doppelte Einträge.
do $$
declare d jsonb; n int; si int;
begin
  select data into d from public.menus where slug = 'palace';
  if d is null then raise exception 'Palace-Karte fehlt'; end if;
  if exists (select 1 from jsonb_array_elements(d->'categories') c where c->>'title' = 'Vegane Saucen') then
    raise notice 'Palace: Vegane Saucen schon da, nichts geändert';
    return;
  end if;
  n := jsonb_array_length(d->'categories');
  si := n - 1;
  if n <> 19 or d#>>array['categories', si::text, 'title'] <> 'Saucen' or d#>>'{categories,1,title}' <> 'Veganer Lahmacun' then
    raise exception 'Palace-Karte hat nicht den erwarteten Aufbau';
  end if;
  d := jsonb_set(d, '{categories}', (d->'categories') || jsonb_build_array(jsonb_build_object(
    'title', 'Vegane Saucen',
    'note', d#>>array['categories', si::text, 'note'],
    'items', (select jsonb_agg(i order by o) from jsonb_array_elements(d#>array['categories', si::text, 'items']) with ordinality t(i, o) where i->>'diet' = 'vegan'))));
  d := jsonb_set(d, array['categories', si::text, 'items'], (
    select coalesce(jsonb_agg(i order by o), '[]') from jsonb_array_elements(d#>array['categories', si::text, 'items']) with ordinality t(i, o) where coalesce(i->>'diet', '') <> 'vegan'));
  update public.menus set data = d where slug = 'palace';

  update public.tv_sites set config = jsonb_set(config, '{pages}', (
    select jsonb_agg(case p->>'id'
      when 'vegan' then p || '{"cols":[[0,1,19],[2,3]]}'::jsonb
      when 'burger' then p || '{"cols":[[9],[10,18,19]]}'::jsonb
      when 'schawarma' then p || '{"cols":[[15,17],[16,18,19]]}'::jsonb
      else p end order by o)
    from jsonb_array_elements(config->'pages') with ordinality t(p, o)))
  where slug = 'palace';
end $$;
