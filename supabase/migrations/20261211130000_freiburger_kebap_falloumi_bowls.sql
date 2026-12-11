-- Freiburger Kebap: zwei neue Gerichte laut TV-Bildschirm, mit Foto: „Freiburger Bowl · Falloumi" (14,00 €, wie die anderen
-- vegetarischen Freiburger Bowls) und „Humus Bowl · Falloumi" (12,50 €, wie die anderen vegetarischen Humus Bowls).
-- Beide stehen an dritter Stelle (nach Halloumi und Falafel), in der Karte und in allen 14 Übersetzungen
-- (der Name aus „Rubrikname · Falloumi" der jeweiligen Sprache).

do $m$
declare
  d jsonb; cats jsonb; lang text; blob text; blocks text[]; wrapname text; i int; ci int; lines text[]; prefix text; newline text;
  items jsonb := jsonb_build_array(
    jsonb_build_object('name', 'Freiburger Bowl · Falloumi', 'price', '14,00', 'diet', 'vegetarian', 'allergens', jsonb_build_array('gluten', 'milch'),
      'img', 'https://breisgau-digital.de/menu/freiburger-kebap/fotos/tv-bowl-falloumi.jpg?v=1'),
    jsonb_build_object('name', 'Humus Bowl · Falloumi', 'price', '12,50', 'diet', 'vegetarian', 'additives', jsonb_build_array('konservierungsstoff'),
      'allergens', jsonb_build_array('gluten', 'milch', 'sesam'), 'img', 'https://breisgau-digital.de/menu/freiburger-kebap/fotos/tv-humus-bowl-falloumi.jpg?v=1'));
begin
  select data into d from public.menus where slug = 'freiburger-kebap' for update;
  if d is null then raise exception 'Karte freiburger-kebap fehlt'; end if;
  cats := d -> 'categories';
  if jsonb_array_length(cats) <> 20 or cats -> 13 ->> 'title' <> 'Freiburger Bowl' or cats -> 14 ->> 'title' <> 'Humus Bowl'
     or jsonb_array_length(cats -> 13 -> 'items') <> 9 or jsonb_array_length(cats -> 14 -> 'items') <> 9
     or cats -> 11 -> 'items' -> 4 ->> 'name' <> 'Falloumi' then
    raise exception 'Karte hat nicht den erwarteten Stand';
  end if;
  cats := jsonb_insert(cats, '{13,items,2}', items -> 0);
  cats := jsonb_insert(cats, '{14,items,2}', items -> 1);
  d := jsonb_set(d, '{categories}', cats);

  for lang in select jsonb_object_keys(d -> 'translations') loop
    blob := d #>> array['translations', lang];
    blocks := string_to_array(blob, E'\n\n');
    if array_length(blocks, 1) <> 20 then raise exception '% hat % Rubriken', lang, array_length(blocks, 1); end if;
    wrapname := split_part((string_to_array(blocks[12], E'\n'))[6], ' | ', 1);
    foreach ci in array array[14, 15] loop
      lines := string_to_array(blocks[ci], E'\n');
      if array_length(lines, 1) <> 10 then raise exception '% Rubrik % hat % Zeilen', lang, ci, array_length(lines, 1); end if;
      prefix := split_part(split_part(lines[2], ' | ', 1), ' · ', 1);
      newline := prefix || ' · ' || wrapname || ' | ' || case when ci = 14 then '14,00' else '12,50' end;
      blocks[ci] := array_to_string(lines[1:3] || newline || lines[4:10], E'\n');
    end loop;
    d := jsonb_set(d, array['translations', lang], to_jsonb(array_to_string(blocks, E'\n\n')));
  end loop;

  update public.menus set data = d where slug = 'freiburger-kebap';
end $m$;
