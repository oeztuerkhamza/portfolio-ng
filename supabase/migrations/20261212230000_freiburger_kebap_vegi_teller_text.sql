-- Freiburger Kebap: Vegi Teller (Rubrik 12, Gericht 3) in der QR-Karte wie auf dem Bildschirm (Wunsch vom
-- 12.12.2026): „Halloumi, Grillgemüse" statt „gegrilltem Halloumi, Gemüse", deutsch und in allen Übersetzungen.
-- Die Begriffe für Grillgemüse sind die der Karte (Vegetarische Wraps · Grillgemüse).
-- Ändert nur, wenn der alte Stand genau passt; ein zweiter Lauf ändert nichts.

do $mig$
declare
  d jsonb;
  u record;
  v_src text;
  m int := 0;
begin
  select data into d from public.menus where slug = 'freiburger-kebap' for update;
  if d is null
     or d #>> '{categories,12,items,3,name}' is distinct from 'Vegi Teller'
     or d #>> '{categories,12,items,3,desc}' is distinct from 'Mit Falafel, gegrilltem Halloumi, Gemüse, Weichkäse, Salat und Soße' then
    return;
  end if;
  d := jsonb_set(d, '{categories,12,items,3,desc}', '"Mit Falafel, Halloumi, Grillgemüse, Weichkäse, Salat und Soße"');

  for u in select * from (values
    ('ar', 'حلومي مشوي وخضار', 'حلومي وخضار مشوية'),
    ('el', 'ψητό χαλούμι, λαχανικά', 'χαλούμι, ψητά λαχανικά'),
    ('en', 'grilled halloumi, vegetables', 'halloumi, grilled vegetables'),
    ('es', 'halloumi a la parrilla, verduras', 'halloumi, verduras a la parrilla'),
    ('fa', 'حلومی کبابی، سبزیجات', 'حلومی، سبزیجات کبابی'),
    ('fr', 'halloumi grillé, légumes', 'halloumi, légumes grillés'),
    ('hi', 'ग्रिल्ड हलूमी, सब्ज़ियाँ', 'हलूमी, ग्रिल्ड सब्ज़ियाँ'),
    ('it', 'halloumi grigliato, verdure', 'halloumi, verdure grigliate'),
    ('ko', '구운 할루미, 채소', '할루미, 구운 채소'),
    ('ku', 'helîma biraştî, sebze', 'helîm, sebzeyên biraştî'),
    ('ru', 'жареным халлуми, овощами', 'халлуми, овощами гриль'),
    ('tr', 'ızgara hellim, sebze', 'hellim, ızgara sebze'),
    ('ur', 'گرلڈ حلومی، سبزیوں', 'حلومی، گرلڈ سبزیوں'),
    ('zh', '烤哈罗米奶酪、蔬菜', '哈罗米奶酪、烤蔬菜')
  ) as t(lang, alt, neu) loop
    v_src := d #>> array['translations', u.lang];
    if array_length(string_to_array(v_src, u.alt), 1) = 2 then
      d := jsonb_set(d, array['translations', u.lang], to_jsonb(replace(v_src, u.alt, u.neu)));
      m := m + 1;
    end if;
  end loop;
  if m <> (select count(*) from jsonb_object_keys(d -> 'translations')) then
    raise exception 'Vegi Teller: nur % Übersetzungen passen', m;
  end if;

  update public.menus set data = d where slug = 'freiburger-kebap';
end
$mig$;
