-- ── Inhaber einer Speisekarte (/kunde) ───────────────────────
-- Wer sich im Kundenbereich anmelden und die Gerichte einer Speisekarte
-- (/m/<slug>) ändern darf: Namen, Preise, Beschreibungen, Reihenfolge,
-- neue und gelöschte Gerichte. Rubriken, Gestaltung und Übersetzungstexte
-- bleiben im Portal. Das Konto selbst liegt in Supabase Auth; hier steht
-- nur die Zuordnung (wie tv_owners für die TV-Anlagen).
create table if not exists public.menu_owners (
  menu_id     uuid not null references public.menus (id) on delete cascade,
  email       text not null check (email = lower(email) and length(email) <= 200),
  created_at  timestamptz not null default now(),
  primary key (menu_id, email)
);
create index if not exists menu_owners_email_idx on public.menu_owners (email);

-- ── Zugriff sperren: nur der Server der Website liest ────────
alter table public.menu_owners enable row level security;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on public.menu_owners from anon;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on public.menu_owners from authenticated;
  end if;
end $$;
