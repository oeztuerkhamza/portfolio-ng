-- Freiburger Kebap: Gerichtnamen auch in den übrigen Sprachen in der eigenen Sprache und Schrift (Fortsetzung von
-- 20261210180000 für ar/fa/ru/zh). Den deutschen Namen sieht das Personal darunter (renderMenu, class="orig").
--   el: viele Namen standen lateinisch (Crispy Chicken, Fajita, Mexicano, Freiburger Bowl, Pizzanamen, „vegan")
--       → griechisch, z. B. Κρίσπι κοτόπουλο, Φαχίτα, Μπολ Φράιμπουργκ, Μαργαρίτα, βίγκαν.
--   ko: BBQ → 바비큐.
--   en, tr, ku: „Pomm (…)" ist deutscher Imbiss-Slang → „… with fries" / „Patatesli …" / „… bi patates";
--       tr, ku: „Special yufka" → „Özel yufka" / „Yufkaya taybet"; ku, el: „(Schwarzwald)" hinter dem Namen entfällt.
--   fr, es, it: Pizza „Schwarzwald" → Forêt-Noire / Selva Negra / Foresta Nera.
-- Internationale Gerichtnamen in lateinischen Sprachen (Crispy Chicken, Box, Bowl, Wrap, Margherita …) bleiben.
-- el, ko und ku gibt es nur in der Datenbank (im Portal ergänzt), nicht in 20261209120000.
-- Ändert nur data.translations, und dort nur genau diese Stellen (der Reihe nach, längere zuerst); im Portal schon
-- geänderte Stellen bleiben, ein zweiter Lauf ändert nichts. Preise und das deutsche Original bleiben.

do $mig$
declare
  d jsonb;
  t text;
  r record;
begin
  select data into d from public.menus where slug = 'freiburger-kebap' for update;
  if d is null then
    return;
  end if;
  for r in
    select * from (values
    (1, 'el', 'Pomm (με πατάτες) γιούφκα, πίτα ή σάντουιτς', 'Γιούφκα, πίτα ή σάντουιτς με πατάτες'),
    (2, 'el', 'Πιάτο Crispy Chicken', 'Πιάτο κρίσπι κοτόπουλο'),
    (3, 'el', 'Επιπλέον Crispy Chicken', 'Επιπλέον κρίσπι κοτόπουλο'),
    (4, 'el', 'Crispy Chicken', 'Κρίσπι κοτόπουλο'),
    (5, 'el', 'Κουτί vegan Crispy', 'Κουτί βίγκαν κρίσπι'),
    (6, 'el', 'Κουτί Crispy', 'Κουτί κρίσπι'),
    (7, 'el', 'Vegan πιάτο Crispy', 'Βίγκαν πιάτο κρίσπι'),
    (8, 'el', 'Vegan Crispy', 'Βίγκαν κρίσπι'),
    (9, 'el', 'vegan crispy', 'βίγκαν κρίσπι'),
    (10, 'el', 'Vegan', 'Βίγκαν'),
    (11, 'el', 'vegan', 'βίγκαν'),
    (12, 'el', 'Πιάτο Fajita', 'Πιάτο φαχίτα'),
    (13, 'el', 'Fajita', 'Φαχίτα'),
    (14, 'el', 'Πιάτο Mexicano', 'Πιάτο μεξικάνο'),
    (15, 'el', 'Mexicano', 'Μεξικάνο'),
    (16, 'el', 'Κουτί Falloumi', 'Κουτί φαλούμι'),
    (17, 'el', 'Πιάτο Falloumi', 'Πιάτο φαλούμι'),
    (18, 'el', 'Falloumi', 'Φαλούμι'),
    (19, 'el', 'Francisco', 'Φρανσίσκο'),
    (20, 'el', 'Philadelphia', 'Φιλαδέλφεια'),
    (21, 'el', 'Zinger', 'Ζίνγκερ'),
    (22, 'el', 'Κοτόπουλο BBQ', 'Κοτόπουλο μπάρμπεκιου'),
    (23, 'el', 'σάλτσα BBQ', 'σάλτσα μπάρμπεκιου'),
    (24, 'el', 'BBQ', 'Μπάρμπεκιου'),
    (25, 'el', ' (Curly Fries)', ''),
    (26, 'el', 'Margherita', 'Μαργαρίτα'),
    (27, 'el', 'Mozzarella', 'Μοτσαρέλα'),
    (28, 'el', 'Gorgonzola', 'Γκοργκοντζόλα'),
    (29, 'el', 'Salami', 'Σαλάμι'),
    (30, 'el', 'Hawaii', 'Χαβάη'),
    (31, 'el', 'Romana', 'Ρομάνα'),
    (32, 'el', 'Love', 'Λαβ'),
    (33, 'el', 'Bolognese', 'Μπολονέζ'),
    (34, 'el', 'Diavolo', 'Ντιάβολο'),
    (35, 'el', 'Venezia', 'Βενετία'),
    (36, 'el', 'Formaggi', 'Φορμάτζι'),
    (37, 'el', 'Freiburger Bowl', 'Μπολ Φράιμπουργκ'),
    (38, 'el', 'Hummus Bowl', 'Μπολ χούμους'),
    (39, 'el', 'Πιάτο Veggie', 'Χορτοφαγικό πιάτο'),
    (40, 'el', 'Freiburger Veggie', 'Χορτοφαγικό Φράιμπουργκ'),
    (41, 'el', 'Veggie', 'Χορτοφαγικό'),
    (42, 'el', 'Freiburger', 'Φράιμπουργκ'),
    (43, 'el', 'Dreisam', 'Ντράιζαμ'),
    (44, 'el', 'Μέλας Δρυμός (Schwarzwald)', 'Μέλας Δρυμός'),
    (45, 'ko', 'BBQ', '바비큐'),
    (46, 'ku', 'Pomm (bi patates) yufka, nanê pîde an sandwîç', 'Yufka, nanê pîde an sandwîç bi patates'),
    (47, 'ku', 'Special yufka', 'Yufkaya taybet'),
    (48, 'ku', 'Daristana Reş (Schwarzwald)', 'Daristana Reş'),
    (49, 'en', 'Pomm (with fries) yufka, flatbread or sandwich', 'Yufka, flatbread or sandwich with fries'),
    (50, 'tr', 'Pomm (patatesli) yufka, pide ekmeği veya sandviç', 'Patatesli yufka, pide ekmeği veya sandviç'),
    (51, 'tr', 'Special yufka', 'Özel yufka'),
    (52, 'fr', E'\nSchwarzwald |', E'\nForêt-Noire |'),
    (53, 'es', E'\nSchwarzwald |', E'\nSelva Negra |'),
    (54, 'it', E'\nSchwarzwald |', E'\nForesta Nera |')
    ) as v(n, lang, von, nach)
    order by n
  loop
    t := d #>> array['translations', r.lang];
    if t is not null then
      d := jsonb_set(d, array['translations', r.lang], to_jsonb(replace(t, r.von, r.nach)));
    end if;
  end loop;
  update public.menus set data = d where slug = 'freiburger-kebap';
end
$mig$;
