-- Palace: Preis- und Namensänderungen des Inhabers vom 13.12.2026 (diktiert, mit dem Kunden geklärt).
--   Vegane Wraps +0,50 · Vegane Teller +1,00 (Mix nur +0,50) · Veganer Lahmacun nur „mit Salat
--   und veganer Sauce" +0,50 · Vegane Spezialitäten alle 11,00 · Vegetarische Wraps +0,50, Falloumi
--   9,50, Palace Vegi 10,00 · Vegetarische Teller 13,50/14,00/14,50, der zweite „Falloumi Teller"
--   heißt jetzt „Veggie Teller" (15,00) · Palace Bowl 14,00/15,00 · Humus Bowl +0,50 · Gemischter
--   Salat +0,50 · Pizza +1,00 · Beilagen: Süßkartoffelpommes/Kartoffelecken 6,00, Crispy Chicken
--   3,00 · Burger +0,50, Menü mit Getränk und Beilage nach Wahl +6,00 · Pide +1,00 · Box +0,50 und
--   neue Steak Box 10,00 · Lahmacun mit Salat 8,50, mit Käse 9,50 · Schawarma Gerichte, Fleisch
--   Teller, Spezialitäten laut Liste.
--   „Kalb" heißt nur bei den genannten Gerichten jetzt „Steak" (Bowls, Schawarma-Wrap/-Sandwich,
--   Schawarma-Teller); andere Beschreibungen mit Kalbfleisch bleiben (Wunsch des Kunden).
-- Läuft nur einmal: Wächter ist der alte Preis des Mix Vegan Teller (14,50).
do $$
declare
  d jsonb;
  cats jsonb := '[]';
  c jsonb;
  it jsonb;
  items jsonb;
  t text;
  nm text;
  p numeric;
  np numeric;
begin
  select data into d from public.menus where slug = 'palace';
  if d is null then raise exception 'Palace-Karte fehlt'; end if;
  if not exists (
    select 1 from jsonb_array_elements(d->'categories') k, jsonb_array_elements(k->'items') i
    where k->>'title' = 'Vegane Teller' and i->>'name' = 'Mix Vegan Teller' and i->>'price' = '14,50'
  ) then
    raise notice 'Palace: Preise schon geändert, nichts getan';
    return;
  end if;

  for c in select x from jsonb_array_elements(d->'categories') x loop
    t := c->>'title';
    items := '[]';
    for it in select y from jsonb_array_elements(c->'items') y loop
      nm := it->>'name';
      p := replace(it->>'price', ',', '.')::numeric;
      np := case t
        when 'Vegane Wraps' then p + 0.5
        when 'Vegane Teller' then case when nm = 'Mix Vegan Teller' then p + 0.5 else p + 1 end
        when 'Veganer Lahmacun' then case when it->>'desc' = 'Mit Salat und veganer Sauce' then p + 0.5 else p end
        when 'Vegane Spezialitäten' then 11
        when 'Vegetarische Wraps' then case nm when 'Falloumi' then 9.5 when 'Palace Vegi' then 10 else p + 0.5 end
        when 'Vegetarische Teller' then case
          when nm = 'Falafel Teller' then 13.5
          when nm = 'Halloumi Teller' then 14
          when nm = 'Falloumi Teller' and p = 14 then 14.5
          when nm = 'Falloumi Teller' and p = 14.5 then 15
          else p end
        when 'Palace Bowl' then case when nm like 'Halloumi%' then 14 else 15 end
        when 'Humus Bowl' then p + 0.5
        when 'Salate' then case when nm = 'Gemischter Salat' then p + 0.5 else p end
        when 'Pizza' then p + 1
        when 'Beilagen' then case nm when 'Süßkartoffelpommes' then 6 when 'Kartoffelecken' then 6 when 'Crispy Chicken' then 3 else p end
        when 'Smash Burger' then p + 0.5
        when 'Pide' then p + 1
        when 'Box' then p + 0.5
        when 'Lahmacun' then case it->>'desc' when 'Mit Salat und Soße' then 8.5 when 'Mit Käse, Salat und Soße' then 9.5 else p end
        when 'Schawarma Gerichte' then case nm
          when 'Schawarma-Hähnchen-Wrap' then 9 when 'Schawarma-Kalb-Wrap' then 11
          when 'Hähnchen-Sandwich' then 9.5 when 'Kalb-Sandwich' then 11 else p end
        when 'Fleisch Teller' then case nm
          when 'Schawarma-Hähnchen-Teller' then 14.5 when 'Schawarma-Kalb-Teller' then 16
          when 'Fajita-Teller' then 15 when 'Crispy-Chicken-Teller' then 15 else p end
        when 'Spezialitäten' then case
          when nm in ('Fajita', 'Crispy Chicken', 'Francisco') then 11
          when nm in ('Mexicano', 'Philadelphia', 'Zinger', 'BBQ Chicken') then 12
          else p end
        else p end;
      it := it || jsonb_build_object('price', replace(to_char(np, 'FM990.00'), '.', ','));

      -- Umbenennungen
      if t = 'Vegetarische Teller' and nm = 'Falloumi Teller' and p = 14.5 then
        it := it || '{"name":"Veggie Teller"}';
      elsif t in ('Palace Bowl', 'Humus Bowl') and nm = 'Crispy Chicken, Schawarma, Hähnchen oder Kalb' then
        it := it || '{"name":"Crispy Chicken, Schawarma, Hähnchen oder Steak"}';
      elsif nm = 'Schawarma-Kalb-Wrap' then
        it := it || '{"name":"Schawarma-Steak-Wrap","desc":"Mit Steak, Pommes, sauren Gurken, Zwiebeln, Roter Bete, Tomaten und Sesamsauce"}';
      elsif nm = 'Kalb-Sandwich' then
        it := it || '{"name":"Steak-Sandwich","desc":"Mit Schawarma-Steak, Salat und Sauce"}';
      elsif nm = 'Schawarma-Kalb-Teller' then
        it := it || '{"name":"Schawarma-Steak-Teller","desc":"Mit Schawarma-Steak, Kartoffel-Wedges, Salat und Sauce"}';
      end if;

      items := items || jsonb_build_array(it);
      if t = 'Box' and nm = 'Schawarma Box' then
        items := items || '[{"name":"Steak Box","price":"10,00"}]'::jsonb;
      end if;
    end loop;

    c := c || jsonb_build_object('items', items);
    if t = 'Smash Burger' then
      c := c || '{"note":"Alle Fleischpattys aus Rindfleisch · Menü mit Getränk (0,33 l) und Beilage nach Wahl: Pommes, Süßkartoffelpommes oder Kartoffelecken +6,00 €"}';
    end if;
    cats := cats || jsonb_build_array(c);
  end loop;

  update public.menus set data = jsonb_set(d, '{categories}', cats), updated_at = now() where slug = 'palace';
end $$;
