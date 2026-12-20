-- ── TV: Google-Bewertungen je Anlage ─────────────────────────
-- Die Tafel kann eine Folie mit den Google-Bewertungen des Ladens zeigen
-- (src/server/tv.ts, tv-api.ts). Die Place-ID steht in `config.google`; hier
-- liegt nur der Zwischenspeicher:
--   reviews        — Gesamtnote, Anzahl und die jüngsten Bewertungen (jsonb)
--   reviews_at     — wann zuletzt erfolgreich geholt; älter als 30 Tage wird nicht mehr gezeigt
--   reviews_try_at — wann zuletzt versucht (auch ein Fehlschlag), damit nicht jeder Fernseher holt
alter table public.tv_sites
  add column if not exists reviews        jsonb,
  add column if not exists reviews_at     timestamptz,
  add column if not exists reviews_try_at timestamptz;
