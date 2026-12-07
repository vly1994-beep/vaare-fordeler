-- ============================================================
-- Fordelskatalogen – ligger i databasen, ikke i den offentlige koden.
-- Bare innloggede brukere som er medlem av en husstand kan lese den.
-- Innholdet legges inn med tools/make-catalog-sql.js (fra private/catalog.json).
-- ============================================================

create table if not exists public.catalog (
  id         int primary key default 1 check (id = 1),
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.catalog enable row level security;

drop policy if exists "husstandsmedlemmer leser katalog" on public.catalog;
create policy "husstandsmedlemmer leser katalog" on public.catalog
  for select to authenticated
  using (exists (select 1 from public.household_members where user_id = auth.uid()));

revoke all on public.catalog from anon;
revoke all on public.catalog from authenticated;
grant select on public.catalog to authenticated;
