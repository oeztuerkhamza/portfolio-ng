-- Neues Theme „schmiede" (altes Handwerkerhaus: Eiche, Pergament, Messing) fuer die Sichelschmiede.
alter table public.menus drop constraint if exists menus_theme_check;
alter table public.menus add constraint menus_theme_check
  check (theme in ('brand', 'dark', 'warm', 'orient', 'kebap', 'schmiede'));
update public.menus set theme = 'schmiede' where slug = 'sichelschmiede';
