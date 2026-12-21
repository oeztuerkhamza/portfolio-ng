-- Neue Geschäftsadresse ab 21.12.2026: René-Schickele-Str. 34, 79117 Freiburg.
-- Nur ersetzen, wo noch die alte Adresse steht — eine im Admin-Portal schon
-- geänderte Angabe bleibt, wie sie ist.
update public.settings
set value = value || '{"street": "René-Schickele-Str. 34", "city": "79117 Freiburg im Breisgau"}'::jsonb,
    updated_at = now()
where key = 'invoice_profile'
  and value->>'street' = 'Bissierstr. 16';
