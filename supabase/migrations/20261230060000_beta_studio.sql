-- LA BETA DE SONAA STUDIO, ET SON INTERRUPTEUR (30 decembre 2026). Voir
-- docs/adr/ADR-150-eteindre-la-beta.md et src/lib/beta-admin.ts.
--
-- Mika : « est ce que je vais pouvoir eteindre la beta ? genre killswitch »,
-- « le 2 janvier c'est le start de la beta, la fin le 29 janvier ».
--
-- Le logiciel demande etat_beta_studio au lancement puis toutes les heures.
-- PERSONNE NE LIT NI N'ECRIT LES TABLES : tout passe par les fonctions
-- ci-dessous. De chacun, la base garde son compte, sa version et le dernier
-- lancement, rien de plus : c'est ce qui permet d'eteindre une seule personne.

--ms comment : Table: the one row that rules the beta
create table if not exists public.studio_beta (
  --ms comment : always 1, so that there is only one row
  id smallint primary key default 1 check (id = 1),
  --ms comment : end of the beta, midnight in Montreal after January 29
  fin timestamptz not null default '2027-01-30T05:00:00Z',
  --ms comment : true when the beta is off for everybody
  eteinte boolean not null default false,
  --ms comment : oldest build number still allowed, 0 for all of them
  version_min integer not null default 0 check (version_min between 0 and 1000000),
  --ms comment : message shown when it is over, in French
  message_fr text not null default '' check (char_length(message_fr) <= 90),
  --ms comment : message shown when it is over, in English
  message_en text not null default '' check (char_length(message_en) <= 90),
  --ms comment : word on the button, in French
  bouton_fr text not null default '' check (char_length(bouton_fr) <= 30),
  --ms comment : word on the button, in English
  bouton_en text not null default '' check (char_length(bouton_en) <= 30),
  --ms comment : page the button opens
  lien text not null default '' check (lien = '' or (lien ~ '^https://[^[:space:]]+$' and char_length(lien) <= 300))
);
--ms comment : The one row, with the dates of the beta
insert into public.studio_beta (id) values (1) on conflict (id) do nothing;

--ms comment : Table: accounts that opened the beta
create table if not exists public.studio_beta_gens (
  --ms comment : account concerned
  user_id uuid primary key references auth.users (id) on delete cascade,
  --ms comment : last build number used
  version integer not null default 0,
  --ms comment : last time the app asked
  vu_le timestamptz not null default now(),
  --ms comment : date the beta was turned off for this person
  coupe_le timestamptz
);
--ms comment : Locks studio_beta: only the functions below open it
alter table public.studio_beta enable row level security;
--ms comment : Locks studio_beta_gens: only the functions below open it
alter table public.studio_beta_gens enable row level security;
--ms comment : Takes back every right from everybody, visitors and members: both tables
revoke all on table public.studio_beta, public.studio_beta_gens from public, anon, authenticated;

-- ═══ CE QUE LE LOGICIEL DEMANDE ═══ Avec un compte, on note son passage. Sans
-- compte, la reponse vaut pour tout le monde.
--ms comment : Function: tells the app whether the beta is open; la_version = build number, la_langue = language
create or replace function public.etat_beta_studio(la_version integer, la_langue text)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : account of the signed-in member, null for a visitor
  moi uuid := (select auth.uid());
  --ms comment : rules of the beta
  b public.studio_beta;
  --ms comment : true when this person was turned off
  coupe boolean := false;
begin
  select * into b from public.studio_beta where id = 1;
  if moi is not null then
    insert into public.studio_beta_gens as g (user_id, version)
    values (moi, greatest(0, least(coalesce(la_version, 0), 1000000)))
    on conflict (user_id) do update set version = excluded.version, vu_le = now()
    returning g.coupe_le is not null into coupe;
  end if;
  return jsonb_build_object(
    'fermee', b.eteinte or coupe or coalesce(la_version, 0) < b.version_min,
    'fin', (extract(epoch from b.fin) * 1000)::bigint,
    'vu', (extract(epoch from now()) * 1000)::bigint,
    'message', case when la_langue = 'fr' then b.message_fr else b.message_en end,
    'bouton', case when la_langue = 'fr' then b.bouton_fr else b.bouton_en end,
    'lien', b.lien);
end; $$;
--ms comment : Takes back every right from everybody: etat_beta_studio()
revoke all on function public.etat_beta_studio(integer, text) from public;
--ms comment : Gives the right to call to visitors and members: etat_beta_studio()
grant execute on function public.etat_beta_studio(integer, text) to anon, authenticated;

-- ═══ POUR LA MODERATION ═══ rien a tout autre appelant
--ms comment : Function: rules of the beta, for the admin page
create or replace function public.admin_beta_studio()
returns setof public.studio_beta
language sql stable security definer set search_path = '' as $$
  select * from public.studio_beta where public.is_moderator();
$$;
--ms comment : Function: people who opened the beta, for the admin page
create or replace function public.admin_beta_studio_gens()
returns table (user_id uuid, courriel text, version integer, vu_le timestamptz, coupe_le timestamptz, retours bigint)
language sql stable security definer set search_path = '' as $$
  select g.user_id, u.email::text, g.version, g.vu_le, g.coupe_le,
         (select count(*) from public.studio_retours r where r.user_id = g.user_id)
    from public.studio_beta_gens g
    join auth.users u on u.id = g.user_id
   where public.is_moderator()
   order by g.vu_le desc
   limit 2000;
$$;
--ms comment : Function: changes the rules of the beta; same names as the columns, with le_ or la_ in front
create or replace function public.admin_beta_studio_regler(la_fin timestamptz, est_eteinte boolean, la_version_min integer, le_message_fr text, le_message_en text, le_bouton_fr text, le_bouton_en text, le_lien text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(public.is_moderator(), false) then
    raise exception 'moderation' using errcode = '42501';
  end if;
  update public.studio_beta
     set fin = la_fin, eteinte = est_eteinte, version_min = la_version_min, message_fr = btrim(le_message_fr), message_en = btrim(le_message_en),
         bouton_fr = btrim(le_bouton_fr), bouton_en = btrim(le_bouton_en), lien = btrim(le_lien)
   where id = 1;
end; $$;
--ms comment : Function: turns the beta off or on for one person; la_personne = account, coupee = true to turn it off
create or replace function public.admin_beta_studio_couper(la_personne uuid, coupee boolean)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(public.is_moderator(), false) then
    raise exception 'moderation' using errcode = '42501';
  end if;
  update public.studio_beta_gens set coupe_le = case when coupee then now() end where user_id = la_personne;
end; $$;
--ms comment : Takes back every right from everybody, visitors: the four admin functions
revoke all on function public.admin_beta_studio(), public.admin_beta_studio_gens(),
  public.admin_beta_studio_regler(timestamptz, boolean, integer, text, text, text, text, text),
  public.admin_beta_studio_couper(uuid, boolean) from public, anon;
--ms comment : Gives the right to call to members, who get nothing unless they are moderators
grant execute on function public.admin_beta_studio(), public.admin_beta_studio_gens(),
  public.admin_beta_studio_regler(timestamptz, boolean, integer, text, text, text, text, text),
  public.admin_beta_studio_couper(uuid, boolean) to authenticated;

--ms comment : Note kept in the database about the table studio_beta
comment on table public.studio_beta is 'La beta de Sonaa Studio : sa fin, son interrupteur, son message. Aucun droit de table.';
--ms comment : Note kept in the database about the table studio_beta_gens
comment on table public.studio_beta_gens is 'Qui a ouvert la beta : compte, version, dernier lancement. Aucun droit de table.';
