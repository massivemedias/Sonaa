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
create table if not exists public.offres_emploi (
  id uuid primary key default gen_random_uuid(),
  cree timestamptz not null default now(),
  modifie timestamptz not null default now(),
  auteur uuid not null default auth.uid() references auth.users (id) on delete cascade,
  organisation text not null check (char_length(organisation) between 1 and 120),
  type_org text not null check (type_org in ('club', 'salle', 'festival', 'bar', 'collectif', 'autre')),
  poste text not null check (char_length(poste) between 1 and 120),
  categorie text not null check (categorie in ('bar', 'dj', 'technique', 'service', 'securite', 'production', 'communication', 'autre')),
  remuneration text not null check (remuneration in ('paye', 'cachet', 'benevole')),
  ville text not null check (char_length(ville) between 1 and 80),
  description text not null check (char_length(description) between 1 and 4000),
  contact text not null check (char_length(contact) between 3 and 200),
  expire date not null default ((now() at time zone 'America/Toronto')::date + 30),
  masquee boolean not null default false
);
create index if not exists offres_emploi_expire on public.offres_emploi (expire desc) where not masquee;
create index if not exists offres_emploi_auteur on public.offres_emploi (auteur);
alter table public.offres_emploi enable row level security;

drop policy if exists offres_emploi_lecture_publique on public.offres_emploi;
create policy offres_emploi_lecture_publique on public.offres_emploi
  for select to anon
  using (not masquee and expire >= (now() at time zone 'America/Toronto')::date);

drop policy if exists offres_emploi_lecture_membre on public.offres_emploi;
create policy offres_emploi_lecture_membre on public.offres_emploi
  for select to authenticated
  using (
    (not masquee and expire >= (now() at time zone 'America/Toronto')::date)
    or auteur = (select auth.uid())
    or public.is_moderator()
  );

drop policy if exists offres_emploi_depot on public.offres_emploi;
create policy offres_emploi_depot on public.offres_emploi
  for insert to authenticated
  with check (auteur = (select auth.uid()));

drop policy if exists offres_emploi_modif on public.offres_emploi;
create policy offres_emploi_modif on public.offres_emploi
  for update to authenticated
  using (auteur = (select auth.uid()) or public.is_moderator())
  with check (auteur = (select auth.uid()) or public.is_moderator());

drop policy if exists offres_emploi_retrait on public.offres_emploi;
create policy offres_emploi_retrait on public.offres_emploi
  for delete to authenticated
  using (auteur = (select auth.uid()) or public.is_moderator());

grant select on public.offres_emploi to anon, authenticated;
grant insert, update, delete on public.offres_emploi to authenticated;

-- ═══ 2. LES PROFILS (CV) ═══
create table if not exists public.profils_emploi (
  compte uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  cree timestamptz not null default now(),
  modifie timestamptz not null default now(),
  nom text not null check (char_length(nom) between 1 and 80),
  accroche text check (accroche is null or char_length(accroche) <= 120),
  categories text[] not null check (
    cardinality(categories) between 1 and 8
    and categories <@ array['bar', 'dj', 'technique', 'service', 'securite', 'production', 'communication', 'autre']
  ),
  ville text not null check (char_length(ville) between 1 and 80),
  benevole boolean not null default false,
  disponibilites text check (disponibilites is null or char_length(disponibilites) <= 300),
  experience text check (experience is null or char_length(experience) <= 6000),
  liens text check (liens is null or char_length(liens) <= 500),
  contact text not null check (char_length(contact) between 3 and 200),
  visible boolean not null default true,
  masque boolean not null default false
);
create index if not exists profils_emploi_modifie on public.profils_emploi (modifie desc) where visible and not masque;
alter table public.profils_emploi enable row level security;

-- Aucune politique pour anon : un CV ne se lit jamais sans compte.
drop policy if exists profils_emploi_lecture on public.profils_emploi;
create policy profils_emploi_lecture on public.profils_emploi
  for select to authenticated
  using (
    (visible and not masque)
    or compte = (select auth.uid())
    or public.is_moderator()
  );

drop policy if exists profils_emploi_depot on public.profils_emploi;
create policy profils_emploi_depot on public.profils_emploi
  for insert to authenticated
  with check (compte = (select auth.uid()));

drop policy if exists profils_emploi_modif on public.profils_emploi;
create policy profils_emploi_modif on public.profils_emploi
  for update to authenticated
  using (compte = (select auth.uid()) or public.is_moderator())
  with check (compte = (select auth.uid()) or public.is_moderator());

drop policy if exists profils_emploi_retrait on public.profils_emploi;
create policy profils_emploi_retrait on public.profils_emploi
  for delete to authenticated
  using (compte = (select auth.uid()) or public.is_moderator());

revoke all on public.profils_emploi from anon;
grant select, insert, update, delete on public.profils_emploi to authenticated;

-- ═══ 3. LES GARDES ═══
-- Le masquage n'appartient qu'a la moderation ; la date de modification se
-- pose seule ; une offre vit 120 jours au plus ; vingt offres par compte et
-- par jour (une limite de degats, pas d'usage).
create or replace function public.garde_offres_emploi()
returns trigger
language plpgsql security definer set search_path = '' as $$
declare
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
revoke all on function public.garde_offres_emploi() from public;

drop trigger if exists offres_emploi_garde on public.offres_emploi;
create trigger offres_emploi_garde
  before insert or update on public.offres_emploi
  for each row execute function public.garde_offres_emploi();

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
revoke all on function public.garde_profils_emploi() from public;

drop trigger if exists profils_emploi_garde on public.profils_emploi;
create trigger profils_emploi_garde
  before insert or update on public.profils_emploi
  for each row execute function public.garde_profils_emploi();
