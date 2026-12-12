-- Sichelschmiede: alle bisherigen Fotos von der Karte nehmen, nur die 5 neuen Fotos zeigen.
-- Der KI-Hinweis in der Fussnote entfaellt.
update public.menus m
set data = m.data || jsonb_build_object(
  'footnote', split_part(m.data->>'footnote', E'\n', 1),
  'categories', (
    select jsonb_agg(c || jsonb_build_object('items', (
      select jsonb_agg(
        case
          when f.file is null then i - 'img'
          else i || jsonb_build_object('img', 'https://breisgau-digital.de/menu/sichelschmiede/' || f.file || '-haus.jpg')
        end order by io)
      from jsonb_array_elements(c->'items') with ordinality as x(i, io)
      left join (values
        ('Zwiebelrostbraten', 'zwiebelrostbraten'),
        ('Spanferkelrollbraten', 'spanferkelrollbraten'),
        ('Argentinisches Rumpsteak', 'rumpsteak'),
        (U&'Schw\00E4bische Maultaschen', 'maultaschen'),
        (U&'Freiburger K\00E4sesp\00E4tzle', 'freiburger-kaesespaetzle')
      ) as f(name, file) on f.name = i->>'name')) order by co)
    from jsonb_array_elements(m.data->'categories') with ordinality as y(c, co)))
where m.slug = 'sichelschmiede';
