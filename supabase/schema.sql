-- ============================================================
-- Våre fordeler – databaseoppsett for Supabase
-- Kjøres én gang i Supabase: SQL Editor → New query → lim inn → Run
--
-- Modell: én husstand = én rad i households med hele appens data (jsonb).
-- Bare medlemmer av husstanden (household_members) kan lese og endre den.
-- Samboer blir med via en invitasjonskode.
-- ============================================================

create table if not exists public.households (
  id          uuid primary key default gen_random_uuid(),
  invite_code text not null unique default upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8)),
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now(),
  updated_by  uuid
);

create table if not exists public.household_members (
  household_id uuid not null references public.households(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (household_id, user_id)
);

alter table public.households enable row level security;
alter table public.household_members enable row level security;

-- Er innlogget bruker medlem av husstanden?
create or replace function public.is_member(h uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.household_members where household_id = h and user_id = auth.uid());
$$;

-- Tilgangsregler: bare medlemmer leser og endrer. Opprettelse og innmelding skjer via funksjonene under.
drop policy if exists "medlemmer leser husstand" on public.households;
create policy "medlemmer leser husstand" on public.households
  for select to authenticated using (public.is_member(id));

drop policy if exists "medlemmer endrer husstand" on public.households;
create policy "medlemmer endrer husstand" on public.households
  for update to authenticated using (public.is_member(id)) with check (public.is_member(id));

drop policy if exists "medlemmer ser medlemskap" on public.household_members;
create policy "medlemmer ser medlemskap" on public.household_members
  for select to authenticated using (user_id = auth.uid() or public.is_member(household_id));

-- Tidsstempel og hvem som endret, settes av databasen (brukes til å oppdage samtidige endringer)
create or replace function public.touch_household()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  new.invite_code := old.invite_code; -- koden kan ikke endres fra appen
  new.id := old.id;
  return new;
end;
$$;

drop trigger if exists households_touch on public.households;
create trigger households_touch before update on public.households
  for each row execute function public.touch_household();

-- Opprett en ny husstand med innlogget bruker som medlem
create or replace function public.create_household(initial jsonb default '{}'::jsonb)
returns public.households
language plpgsql security definer
set search_path = public
as $$
declare h public.households;
begin
  if auth.uid() is null then raise exception 'Ikke innlogget'; end if;
  insert into public.households (data, updated_by) values (coalesce(initial, '{}'::jsonb), auth.uid()) returning * into h;
  insert into public.household_members (household_id, user_id) values (h.id, auth.uid());
  return h;
end;
$$;

-- Bli med i en husstand med invitasjonskode (maks 4 medlemmer)
create or replace function public.join_household(code text)
returns public.households
language plpgsql security definer
set search_path = public
as $$
declare h public.households;
begin
  if auth.uid() is null then raise exception 'Ikke innlogget'; end if;
  select * into h from public.households where invite_code = upper(trim(code));
  if not found then raise exception 'Ugyldig kode'; end if;
  if (select count(*) from public.household_members where household_id = h.id) >= 4
     and not public.is_member(h.id) then
    raise exception 'Husstanden er full';
  end if;
  insert into public.household_members (household_id, user_id) values (h.id, auth.uid())
    on conflict do nothing;
  return h;
end;
$$;

-- Forlat husstanden (data blir værende hos de andre medlemmene)
create or replace function public.leave_household(h uuid)
returns void
language sql security definer
set search_path = public
as $$
  delete from public.household_members where household_id = h and user_id = auth.uid();
$$;

revoke all on function public.create_household(jsonb) from public, anon;
revoke all on function public.join_household(text) from public, anon;
revoke all on function public.leave_household(uuid) from public, anon;
revoke all on function public.is_member(uuid) from public, anon;
grant execute on function public.create_household(jsonb) to authenticated;
grant execute on function public.join_household(text) to authenticated;
grant execute on function public.leave_household(uuid) to authenticated;
grant execute on function public.is_member(uuid) to authenticated;

revoke all on public.households from anon;
revoke all on public.household_members from anon;
grant select, update on public.households to authenticated;
grant select on public.household_members to authenticated;
