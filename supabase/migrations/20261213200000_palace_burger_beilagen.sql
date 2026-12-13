-- Palace: Rubriken „Smash Burger" und „Beilagen" füllen (bisher leer, TV 3 zeigte nur Pizza).
-- Quelle: Burger-Tafel des Kunden (Foto vom 13.12.2026), Namen, Preise, Beschreibungen und
-- Kürzel wörtlich. „Vegan Burger" steht auf der Tafel als „9:50", gemeint 9,50. „Vegan
-- Cheeseburger" hat auf der Tafel kein Kürzel und nennt Cheddar-Käse; so übernommen.
-- Fotos nur für Pommes und Süßkartoffelpommes (vorhandene TV-Fotos ohne fremde Marke);
-- für Burger gibt es noch keine eigenen Fotos.
-- Schreibt nur, wenn beide Rubriken noch leer sind: Änderungen des Inhabers bleiben unberührt.
do $$
declare
  d jsonb;
  burger jsonb := '[
    {"name":"Burger","price":"8,50","marks":"A,K,L,W,U,V","desc":"Rindfleisch, Salat, Zwiebeln, Tomaten, Essiggurken, Haus-Sauce"},
    {"name":"Cheeseburger","price":"9,50","marks":"A,K,L,W,U,V","desc":"Rindfleisch, Salat, Zwiebeln, Tomaten, Essiggurken, Cheddar-Käse, Haus-Sauce"},
    {"name":"Palace Burger","price":"12,00","marks":"A,K,L,W,U,V","desc":"Rindfleisch, Salat, gegrillte Zwiebeln, Bacon, Tomaten, Essiggurken, Cheddar-Käse, Haus-Sauce"},
    {"name":"Double Burger","price":"13,00","marks":"A,K,L,W,U,V","desc":"Doppelte Portion Fleisch, Käse, Salat, Zwiebeln, Tomaten, Essiggurken, Haus-Sauce"},
    {"name":"BBQ Burger","price":"10,50","marks":"A,K,L,W,U,V","desc":"Fleisch, Käse, Salat, Zwiebeln, Tomaten, Essiggurken, BBQ-Sauce"},
    {"name":"Crispy Burger","price":"9,90","marks":"A,K,L,W,U,V","desc":"Knuspriges Hähnchenfilet, Salat, Zwiebeln, Tomaten, Essiggurken, Haus-Sauce"},
    {"name":"Vegan Burger","price":"9,50","marks":"A,K,L,W,U,V","diet":"vegan","desc":"Veganes Patty, Salat, Zwiebeln, Tomaten, Essiggurken, vegane Sauce"},
    {"name":"Vegan Cheeseburger","price":"10,50","diet":"vegan","desc":"Veganes Patty, Salat, Zwiebeln, Tomaten, Essiggurken, Cheddar-Käse, vegane Sauce"}
  ]';
  beilagen jsonb := '[
    {"name":"Pommes","price":"4,50","img":"https://breisgau-digital.de/menu/freiburger-kebap/fotos/tv-pommes.jpg"},
    {"name":"Süßkartoffelpommes","price":"5,50","img":"https://breisgau-digital.de/menu/freiburger-kebap/fotos/tv-suesskartoffel-pommes.jpg"},
    {"name":"Bulgur","price":"4,00"},
    {"name":"Kartoffelecken","price":"5,50"},
    {"name":"Grillgemüse","price":"5,00"},
    {"name":"Brot","price":"1,00"},
    {"name":"Crispy Chicken","price":"2,50"},
    {"name":"Halloumi","price":"1,00"},
    {"name":"Falafel","price":"1,00"},
    {"name":"Sauce","price":"1,00"}
  ]';
begin
  select data into d from public.menus where slug = 'palace';
  if d is null then raise exception 'Palace-Karte fehlt'; end if;
  if not exists (select 1 from jsonb_array_elements(d->'categories') c where c->>'title' = 'Smash Burger' and c->'items' = '[]'::jsonb)
     or not exists (select 1 from jsonb_array_elements(d->'categories') c where c->>'title' = 'Beilagen' and c->'items' = '[]'::jsonb) then
    raise notice 'Palace: Smash Burger oder Beilagen nicht leer, nichts geändert';
    return;
  end if;
  update public.menus set data = jsonb_set(d, '{categories}', (
    select jsonb_agg(case c->>'title'
      when 'Smash Burger' then c || jsonb_build_object('items', burger,
        'note', 'Alle Fleischpattys aus Rindfleisch · Menü mit Beilage & Getränk +4,50 € · Beilage nach Wahl: Pommes, Kartoffel-Wedges oder Süßkartoffelpommes, Getränk 0,33 l')
      when 'Beilagen' then c || jsonb_build_object('items', beilagen)
      else c end order by n)
    from jsonb_array_elements(d->'categories') with ordinality t(c, n)))
  where slug = 'palace';
end $$;
