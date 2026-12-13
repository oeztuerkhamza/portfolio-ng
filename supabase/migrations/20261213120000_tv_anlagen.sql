-- ── TV-Menütafeln für Kunden ─────────────────────────────────
-- Eine Anlage je Betrieb unter /tv/<slug>/<n> (n = Bildschirm ab 1), gezeigt
-- von der Android-TV-App des Betriebs (android/tv-player). Preise und
-- Gerichte kommen aus der Speisekarte der Anlage (`menus`), Seiten und
-- Wiedergabelisten aus `config` (Form und Prüfung: src/server/tv.ts).
create table if not exists public.tv_sites (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  slug        text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$'),
  label       text check (length(label) <= 200),
  menu_id     uuid references public.menus (id) on delete set null,
  config      jsonb not null default '{}'
);

-- Wer sich im Kundenbereich (/kunde) für eine Anlage anmelden darf. Das
-- Konto selbst liegt in Supabase Auth; hier steht nur die Zuordnung.
create table if not exists public.tv_owners (
  site_id     uuid not null references public.tv_sites (id) on delete cascade,
  email       text not null check (email = lower(email) and length(email) <= 200),
  created_at  timestamptz not null default now(),
  primary key (site_id, email)
);
create index if not exists tv_owners_email_idx on public.tv_owners (email);

-- Hochgeladene Videos (Supabase-Speicher, Eimer „tv").
create table if not exists public.tv_videos (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  site_id     uuid not null references public.tv_sites (id) on delete cascade,
  name        text not null check (length(name) between 1 and 120),
  path        text not null,
  url         text not null,
  bytes       bigint
);
create index if not exists tv_videos_site_idx on public.tv_videos (site_id, created_at);

drop trigger if exists touch_tv_sites on public.tv_sites;
create trigger touch_tv_sites before update on public.tv_sites
  for each row execute function public.touch_updated_at();

-- ── Zugriff sperren: nur der Server der Website liest ────────
alter table public.tv_sites enable row level security;
alter table public.tv_owners enable row level security;
alter table public.tv_videos enable row level security;
do $$
declare t text;
begin
  foreach t in array array['tv_sites', 'tv_owners', 'tv_videos'] loop
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on public.%I from anon', t);
    end if;
    if exists (select 1 from pg_roles where rolname = 'authenticated') then
      execute format('revoke all on public.%I from authenticated', t);
    end if;
  end loop;
end $$;

-- ── Erster Kunde: Palace ─────────────────────────────────────
-- Die Speisekarte als Entwurf (active = false: kein öffentliches /m/palace).
-- Erst nur die Rubriken; Gerichte und Preise folgen aus den Unterlagen des
-- Kunden. Fünf Fernseher hochkant über der Theke, jeder mit einer Seite
-- (Wunsch vom 13.12.2026): 1 vegan, 2 vegetarische Bowls und Salate (beide
-- grün-weiß), 3 Smash Burger, Beilagen, Pizza, 4 Pide, Box, Lahmacun,
-- 5 Schawarma, Fleischteller, Spezialitäten (anthrazit).
insert into public.menus (slug, label, lang, theme, data, active)
values ('palace', 'Palace', 'de', 'kebap', '{"name":"Palace","tagline":"Speisekarte","categories":[
  {"title":"Vegane Wraps","items":[]},
  {"title":"Vegane Lahmacun","items":[]},
  {"title":"Vegane Teller","items":[]},
  {"title":"Vegane Spezialitäten","items":[]},
  {"title":"Vegetarische Bowls","items":[]},
  {"title":"Salate","items":[]},
  {"title":"Smash Burger","items":[]},
  {"title":"Beilagen","items":[]},
  {"title":"Pizza","items":[]},
  {"title":"Pide","items":[]},
  {"title":"Box","items":[]},
  {"title":"Lahmacun","items":[]},
  {"title":"Schawarma Gericht","items":[]},
  {"title":"Fleisch Teller","items":[]},
  {"title":"Spezialitäten","items":[]}]}'::jsonb, false)
on conflict (slug) do nothing;

insert into public.tv_sites (slug, label, menu_id, config)
select 'palace', 'Palace', m.id,
  '{"pages":[
     {"id":"vegan","title":"Vegan","look":"green","cols":[[0,1],[2,3]]},
     {"id":"vegetarisch","title":"Vegetarische Bowls & Salate","look":"green","cols":[[4],[5]]},
     {"id":"burger-pizza","title":"Smash Burger, Beilagen, Pizza","look":"dark","cols":[[6,7],[8]]},
     {"id":"pide","title":"Pide, Box, Lahmacun","look":"dark","cols":[[9,10,11]]},
     {"id":"schawarma","title":"Schawarma, Fleischteller, Spezialitäten","look":"dark","cols":[[12,13,14]]}],
   "screens":[
     {"name":"1 · Vegan","rotate":90,"items":[{"page":"vegan","seconds":20}]},
     {"name":"2 · Vegetarisch","rotate":90,"items":[{"page":"vegetarisch","seconds":20}]},
     {"name":"3 · Burger & Pizza","rotate":90,"items":[{"page":"burger-pizza","seconds":20}]},
     {"name":"4 · Pide & Lahmacun","rotate":90,"items":[{"page":"pide","seconds":20}]},
     {"name":"5 · Schawarma & Teller","rotate":90,"items":[{"page":"schawarma","seconds":20}]}]}'::jsonb
from public.menus m where m.slug = 'palace'
on conflict (slug) do nothing;
