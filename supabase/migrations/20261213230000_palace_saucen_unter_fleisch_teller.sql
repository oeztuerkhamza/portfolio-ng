-- Palace Bildschirm 5: Saucen auch unter „Fleisch Teller" (rechte Spalte), Wunsch vom 13.12.2026.
-- Auf Bildschirm 3 (unter den Beilagen) bleiben sie.
update public.tv_sites set config = jsonb_set(config, '{pages}', (
  select jsonb_agg(case when p->>'id' = 'schawarma' and p->'cols' = '[[15,17],[16]]'::jsonb
    then p || '{"cols":[[15,17],[16,18]]}'::jsonb else p end order by o)
  from jsonb_array_elements(config->'pages') with ordinality t(p, o)))
where slug = 'palace';
