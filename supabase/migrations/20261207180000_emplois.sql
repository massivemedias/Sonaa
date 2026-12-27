-- LES EMPLOIS (7 decembre 2026). Voir docs/adr/ADR-130-emplois.md et
-- src/lib/emplois.ts.
--
-- Mika : « que les salles proposent des postes, barman, DJ, busboy, n'importe
-- quoi, et que les gens mettent leur CV pour que les salles et les festivals
-- puissent aller chercher. Les benevoles aussi. Tout pour faire travailler
-- les gens. »
--
-- Deux tables, independantes de tout le reste (aucune cle vers la
-- billetterie ni vers les lieux du corpus, qui sont statiques) :
--   1. offres_emploi : publiees par un membre connecte au nom d'une salle,
--      d'un festival ou d'un collectif ; lisibles par tout le monde tant
--      qu'elles ne sont pas expirees ni masquees ;
--   2. profils_emploi : un profil (CV) par compte, lisible par les membres
--      connectes seulement. Jamais par un visiteur anonyme ni par un robot.
--
-- La moderation masque, elle ne supprime pas. Un auteur ne peut pas
-- demasquer ce qu'un moderateur a masque : un declencheur remet la colonne.

-- ═══ 1. LES OFFRES ═══
--ms comment : Table: job offers
create table if not exists public.offres_emploi (
  --ms comment : unique number of the row
  id uuid primary key default gen_random_uuid(),
  --ms comment : date of creation
  cree timestamptz not null default now(),
  --ms comment : date of the last change
  modifie timestamptz not null default now(),
  --ms comment : account or tag of the author
  auteur uuid not null default auth.uid() references auth.users (id) on delete cascade,
  --ms comment : name of the organisation
  organisation text not null check (char_length(organisation) between 1 and 120),
  --ms comment : kind of organisation
  type_org text not null check (type_org in ('club', 'salle', 'festival', 'bar', 'collectif', 'autre')),
  --ms comment : job title
  poste text not null check (char_length(poste) between 1 and 120),
  --ms comment : kind of job
  categorie text not null check (categorie in ('bar', 'dj', 'technique', 'service', 'securite', 'production', 'communication', 'autre')),
  --ms comment : pay
  remuneration text not null check (remuneration in ('paye', 'cachet', 'benevole')),
  --ms comment : city
  ville text not null check (char_length(ville) between 1 and 80),
  --ms comment : description text
  description text not null check (char_length(description) between 1 and 4000),
  --ms comment : how to reach the person
  contact text not null check (char_length(contact) between 3 and 200),
  --ms comment : end of validity
  expire date not null default ((now() at time zone 'America/Toronto')::date + 30),
  --ms comment : true when hidden by a moderator
  masquee boolean not null default false
);
--ms comment : Index: finds rows of offres_emploi quickly by expire desc, only some rows
create index if not exists offres_emploi_expire on public.offres_emploi (expire desc) where not masquee;
--ms comment : Index: finds rows of offres_emploi quickly by auteur
create index if not exists offres_emploi_auteur on public.offres_emploi (auteur);
--ms comment : Locks offres_emploi: only the access rules below open it
alter table public.offres_emploi enable row level security;

--ms comment : Removes the old policy offres_emploi_lecture_publique
drop policy if exists offres_emploi_lecture_publique on public.offres_emploi;
--ms comment : Access rule: who can read in offres_emploi: only the rows allowed by the test below
create policy offres_emploi_lecture_publique on public.offres_emploi
  for select to anon
  using (not masquee and expire >= (now() at time zone 'America/Toronto')::date);

--ms comment : Removes the old policy offres_emploi_lecture_membre
drop policy if exists offres_emploi_lecture_membre on public.offres_emploi;
--ms comment : Access rule: who can read in offres_emploi: the member, their own rows
create policy offres_emploi_lecture_membre on public.offres_emploi
  for select to authenticated
  using (
    (not masquee and expire >= (now() at time zone 'America/Toronto')::date)
    or auteur = (select auth.uid())
    or public.is_moderator()
  );

--ms comment : Removes the old policy offres_emploi_depot
drop policy if exists offres_emploi_depot on public.offres_emploi;
--ms comment : Access rule: who can add in offres_emploi: only the rows allowed by the test below
create policy offres_emploi_depot on public.offres_emploi
  for insert to authenticated
  with check (auteur = (select auth.uid()));

--ms comment : Removes the old policy offres_emploi_modif
drop policy if exists offres_emploi_modif on public.offres_emploi;
--ms comment : Access rule: who can change in offres_emploi: only the rows allowed by the test below
create policy offres_emploi_modif on public.offres_emploi
  for update to authenticated
  using (auteur = (select auth.uid()) or public.is_moderator())
  with check (auteur = (select auth.uid()) or public.is_moderator());

--ms comment : Removes the old policy offres_emploi_retrait
drop policy if exists offres_emploi_retrait on public.offres_emploi;
--ms comment : Access rule: who can delete in offres_emploi: only the rows allowed by the test below
create policy offres_emploi_retrait on public.offres_emploi
  for delete to authenticated
  using (auteur = (select auth.uid()) or public.is_moderator());

--ms comment : Gives the right to select to visitors and members: offres_emploi
grant select on public.offres_emploi to anon, authenticated;
--ms comment : Gives the right to insert, update, delete to members: offres_emploi
grant insert, update, delete on public.offres_emploi to authenticated;

-- ═══ 2. LES PROFILS (CV) ═══
--ms comment : Table: profiles of people looking for work
create table if not exists public.profils_emploi (
  --ms comment : account of the person
  compte uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  --ms comment : date of creation
  cree timestamptz not null default now(),
  --ms comment : date of the last change
  modifie timestamptz not null default now(),
  --ms comment : name
  nom text not null check (char_length(nom) between 1 and 80),
  --ms comment : one-line introduction
  accroche text check (accroche is null or char_length(accroche) <= 120),
  --ms comment : kinds of jobs wanted
  categories text[] not null check (
    cardinality(categories) between 1 and 8
    and categories <@ array['bar', 'dj', 'technique', 'service', 'securite', 'production', 'communication', 'autre']
  ),
  --ms comment : city
  ville text not null check (char_length(ville) between 1 and 80),
  --ms comment : true when open to volunteering
  benevole boolean not null default false,
  --ms comment : when the person is free
  disponibilites text check (disponibilites is null or char_length(disponibilites) <= 300),
  --ms comment : experience
  experience text check (experience is null or char_length(experience) <= 6000),
  --ms comment : links
  liens text check (liens is null or char_length(liens) <= 500),
  --ms comment : how to reach the person
  contact text not null check (char_length(contact) between 3 and 200),
  --ms comment : true when shown
  visible boolean not null default true,
  --ms comment : true when hidden from the public
  masque boolean not null default false
);
--ms comment : Index: finds rows of profils_emploi quickly by modifie desc, only some rows
create index if not exists profils_emploi_modifie on public.profils_emploi (modifie desc) where visible and not masque;
--ms comment : Locks profils_emploi: only the access rules below open it
alter table public.profils_emploi enable row level security;

-- Aucune politique pour anon : un CV ne se lit jamais sans compte.
--ms comment : Removes the old policy profils_emploi_lecture
drop policy if exists profils_emploi_lecture on public.profils_emploi;
--ms comment : Access rule: who can read in profils_emploi: only the rows allowed by the test below
create policy profils_emploi_lecture on public.profils_emploi
  for select to authenticated
  using (
    (visible and not masque)
    or compte = (select auth.uid())
    or public.is_moderator()
  );

--ms comment : Removes the old policy profils_emploi_depot
drop policy if exists profils_emploi_depot on public.profils_emploi;
--ms comment : Access rule: who can add in profils_emploi: only the rows allowed by the test below
create policy profils_emploi_depot on public.profils_emploi
  for insert to authenticated
  with check (compte = (select auth.uid()));

--ms comment : Removes the old policy profils_emploi_modif
drop policy if exists profils_emploi_modif on public.profils_emploi;
--ms comment : Access rule: who can change in profils_emploi: only the rows allowed by the test below
create policy profils_emploi_modif on public.profils_emploi
  for update to authenticated
  using (compte = (select auth.uid()) or public.is_moderator())
  with check (compte = (select auth.uid()) or public.is_moderator());

--ms comment : Removes the old policy profils_emploi_retrait
drop policy if exists profils_emploi_retrait on public.profils_emploi;
--ms comment : Access rule: who can delete in profils_emploi: only the rows allowed by the test below
create policy profils_emploi_retrait on public.profils_emploi
  for delete to authenticated
  using (compte = (select auth.uid()) or public.is_moderator());

--ms comment : Takes back every right from visitors: profils_emploi
revoke all on public.profils_emploi from anon;
--ms comment : Gives the right to select, insert, update, delete to members: profils_emploi
grant select, insert, update, delete on public.profils_emploi to authenticated;

-- ═══ 3. LES GARDES ═══
-- Le masquage n'appartient qu'a la moderation ; la date de modification se
-- pose seule ; une offre vit 120 jours au plus ; vingt offres par compte et
-- par jour (une limite de degats, pas d'usage).
--ms comment : Function: checks a job offer before saving
create or replace function public.garde_offres_emploi()
returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : offers already posted today
  aujourdhui date := (now() at time zone 'America/Toronto')::date;
begin
  if tg_op = 'INSERT' then
    new.masquee := false;
    new.cree := now();
    if (select count(*) from public.offres_emploi o
         where o.auteur = new.auteur and o.cree > now() - interval '1 day') >= 20 then
      raise exception 'Trop d’offres publiées aujourd’hui. Réessayez demain.' using errcode = 'check_violation';
    end if;
  elsif not public.is_moderator() then
    new.masquee := old.masquee;
    new.auteur := old.auteur;
    new.cree := old.cree;
  end if;
  new.modifie := now();
  -- OLD n'existe pas a l'insertion : deux branches, jamais un OU.
  if tg_op = 'INSERT' then
    new.expire := least(greatest(new.expire, aujourdhui), aujourdhui + 120);
  elsif new.expire is distinct from old.expire then
    new.expire := least(greatest(new.expire, aujourdhui), aujourdhui + 120);
  end if;
  return new;
end; $$;
--ms comment : Takes back every right from everybody: garde_offres_emploi()
revoke all on function public.garde_offres_emploi() from public;

--ms comment : Removes the old trigger offres_emploi_garde
drop trigger if exists offres_emploi_garde on public.offres_emploi;
--ms comment : Trigger: before each insert or update in offres_emploi, checks a job offer before saving
create trigger offres_emploi_garde
  before insert or update on public.offres_emploi
  for each row execute function public.garde_offres_emploi();

--ms comment : Function: checks a job profile before saving
create or replace function public.garde_profils_emploi()
returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.masque := false;
    new.cree := now();
  elsif not public.is_moderator() then
    new.masque := old.masque;
    new.compte := old.compte;
    new.cree := old.cree;
  end if;
  new.modifie := now();
  return new;
end; $$;
--ms comment : Takes back every right from everybody: garde_profils_emploi()
revoke all on function public.garde_profils_emploi() from public;

--ms comment : Removes the old trigger profils_emploi_garde
drop trigger if exists profils_emploi_garde on public.profils_emploi;
--ms comment : Trigger: before each insert or update in profils_emploi, checks a job profile before saving
create trigger profils_emploi_garde
  before insert or update on public.profils_emploi
  for each row execute function public.garde_profils_emploi();
