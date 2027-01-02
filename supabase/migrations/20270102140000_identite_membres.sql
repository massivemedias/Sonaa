-- PRENOM ET NOM DES MEMBRES (2 janvier 2027).
--
-- Mika veut voir le prenom et le nom de chaque utilisateur dans l'admin
-- (Membres, Beta et Suivi Studio). Les comptes crees par courriel ou via la
-- beta le renseignent a l'inscription ; les autres le renseignent au passage
-- juste apres la connexion. Les donnees vivent dans profiles (protege par RLS
-- proprietaire uniquement) et en miroir dans user_metadata.

--ms comment : Adds optional first and last name columns to profiles
alter table public.profiles add column if not exists prenom text check (prenom is null or char_length(btrim(prenom)) between 1 and 80);
--ms comment : Adds optional last name column to profiles
alter table public.profiles add column if not exists nom text check (nom is null or char_length(btrim(nom)) between 1 and 80);

--ms comment : Resolves the best full name from profile columns and auth metadata
create or replace function public.identite_compte(p_prenom text, p_nom text, meta jsonb)
returns text
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    nullif(btrim(concat_ws(' ',
      coalesce(nullif(btrim(p_prenom), ''), nullif(btrim(meta->>'first_name'), ''), nullif(btrim(meta->>'given_name'), '')),
      coalesce(nullif(btrim(p_nom), ''), nullif(btrim(meta->>'last_name'), ''), nullif(btrim(meta->>'family_name'), ''))
    )), ''),
    nullif(btrim(coalesce(meta->>'full_name', meta->>'name', '')), '')
  );
$$;
--ms comment : Locks identite_compte to internal definer functions
revoke all on function public.identite_compte(text, text, jsonb) from public, anon, authenticated;

-- ═══ ADMIN MEMBRES ═══
--ms comment : Removes the previous admin_membres signature before adding name columns
drop function if exists public.admin_membres();

--ms comment : Function: list of members for moderators, including first and last name
create function public.admin_membres()
returns table (
  --ms comment : account concerned
  user_id uuid,
  --ms comment : email address
  courriel text,
  --ms comment : date of sign-up
  inscrit_le timestamptz,
  --ms comment : last sign-in
  derniere_connexion timestamptz,
  --ms comment : how they sign in: Google, email
  fournisseurs text,
  --ms comment : artist name
  artiste_nom text,
  --ms comment : number of mixtapes
  n_sets bigint,
  --ms comment : number of published mixtapes
  n_sets_publies bigint,
  --ms comment : number of parties added
  n_soirees bigint,
  --ms comment : true for a moderator
  moderateur boolean,
  --ms comment : city
  ville text,
  --ms comment : country, in two letters
  pays text,
  --ms comment : first name
  prenom text,
  --ms comment : last name
  nom_famille text,
  --ms comment : resolved full name
  nom_complet text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    u.id,
    u.email::text,
    u.created_at,
    u.last_sign_in_at,
    (select string_agg(i.provider, ', ' order by i.provider) from auth.identities i where i.user_id = u.id),
    (select a.nom from public.artistes a where a.user_id = u.id),
    (select count(*) from public.dj_sets s where s.user_id = u.id),
    (select count(*) from public.dj_sets s where s.user_id = u.id and s.publie),
    (select count(*) from public.soirees_manuelles m where m.ajoutee_par = u.id),
    exists (select 1 from public.moderators m where m.user_id = u.id),
    v.name,
    v.country_code::text,
    coalesce(nullif(btrim(p.prenom), ''), nullif(btrim(u.raw_user_meta_data->>'first_name'), ''), nullif(btrim(u.raw_user_meta_data->>'given_name'), '')),
    coalesce(nullif(btrim(p.nom), ''), nullif(btrim(u.raw_user_meta_data->>'last_name'), ''), nullif(btrim(u.raw_user_meta_data->>'family_name'), '')),
    public.identite_compte(p.prenom, p.nom, u.raw_user_meta_data)
  from auth.users u
  left join public.profiles p on p.user_id = u.id
  left join public.villes v on v.id = p.home_city_id
  where public.is_moderator()
  order by u.created_at desc;
$$;
--ms comment : Takes back every right from everybody: admin_membres()
revoke all on function public.admin_membres() from public;
--ms comment : Gives the right to call to members: admin_membres()
grant execute on function public.admin_membres() to authenticated;

-- ═══ ADMIN BETA ═══
--ms comment : Removes the previous admin_beta_studio_gens signature before adding nom_complet
drop function if exists public.admin_beta_studio_gens();

--ms comment : Function: people who opened the beta, for moderators, with resolved full name
create function public.admin_beta_studio_gens()
returns table (
  user_id uuid,
  courriel text,
  version integer,
  vu_le timestamptz,
  coupe_le timestamptz,
  retours bigint,
  nom_complet text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    g.user_id,
    u.email::text,
    g.version,
    g.vu_le,
    g.coupe_le,
    (select count(*) from public.studio_retours r where r.user_id = g.user_id),
    public.identite_compte(p.prenom, p.nom, u.raw_user_meta_data)
  from public.studio_beta_gens g
  join auth.users u on u.id = g.user_id
  left join public.profiles p on p.user_id = g.user_id
  where public.is_moderator()
  order by g.vu_le desc
  limit 2000;
$$;
--ms comment : Takes back every right from everybody, visitors: admin_beta_studio_gens()
revoke all on function public.admin_beta_studio_gens() from public, anon;
--ms comment : Gives the right to call to members: admin_beta_studio_gens()
grant execute on function public.admin_beta_studio_gens() to authenticated;

-- ═══ ADMIN SUIVI STUDIO ═══
--ms comment : Removes the previous admin_studio_suivi signature before adding nom_complet
drop function if exists public.admin_studio_suivi();

--ms comment : Function: per-user support and usage summary for moderators, with resolved full name
create function public.admin_studio_suivi()
returns table (
  user_id uuid,
  courriel text,
  nom text,
  nb_appareils bigint,
  nb_sessions bigint,
  duree_totale_s bigint,
  duree_moyenne_s integer,
  nb_plantages bigint,
  total_xruns bigint,
  total_exports bigint,
  total_publications bigint,
  derniere_version text,
  dernier_os text,
  dernier_modele text,
  dernier_audio text,
  premiere_vue_le timestamptz,
  derniere_vue_le timestamptz,
  retours bigint,
  nom_complet text
)
language sql
stable
security definer
set search_path = ''
as $$
  with sessions_agg as (
    select
      s.user_id,
      count(*) as nb_sessions,
      coalesce(sum(s.duree_s), 0)::bigint as duree_totale_s,
      coalesce(round(avg(s.duree_s)), 0)::integer as duree_moyenne_s,
      count(*) filter (where s.plantage) as nb_plantages,
      coalesce(sum(s.xruns), 0)::bigint as total_xruns,
      coalesce(sum(s.exports), 0)::bigint as total_exports,
      coalesce(sum(s.publications), 0)::bigint as total_publications,
      min(s.debut_le) as premiere_session_le,
      max(s.fin_le) as derniere_session_le
    from public.studio_sessions s
    group by s.user_id
  ),
  appareils_agg as (
    select
      a.user_id,
      count(*) as nb_appareils,
      min(a.premiere_vue_le) as premiere_vue_le,
      max(a.derniere_vue_le) as derniere_vue_le
    from public.studio_appareils a
    group by a.user_id
  ),
  utilisateurs as (
    select user_id from sessions_agg
    union
    select user_id from appareils_agg
  )
  select
    ut.user_id,
    u.email::text as courriel,
    (select ar.nom from public.artistes ar where ar.user_id = ut.user_id) as nom,
    coalesce(aa.nb_appareils, 0) as nb_appareils,
    coalesce(sa.nb_sessions, 0) as nb_sessions,
    coalesce(sa.duree_totale_s, 0) as duree_totale_s,
    coalesce(sa.duree_moyenne_s, 0) as duree_moyenne_s,
    coalesce(sa.nb_plantages, 0) as nb_plantages,
    coalesce(sa.total_xruns, 0) as total_xruns,
    coalesce(sa.total_exports, 0) as total_exports,
    coalesce(sa.total_publications, 0) as total_publications,
    coalesce(dernier.version, '') as derniere_version,
    coalesce(dernier.os, '') as dernier_os,
    coalesce(dernier.modele, '') as dernier_modele,
    case
      when dernier.audio_pilote is null or dernier.audio_pilote = '' then ''
      else concat_ws(', ', dernier.audio_pilote,
        case when dernier.audio_hz > 0 then dernier.audio_hz::text || ' Hz' end,
        case when dernier.audio_tampon > 0 then dernier.audio_tampon::text end)
    end as dernier_audio,
    least(aa.premiere_vue_le, sa.premiere_session_le) as premiere_vue_le,
    greatest(aa.derniere_vue_le, sa.derniere_session_le) as derniere_vue_le,
    (select count(*) from public.studio_retours r where r.user_id = ut.user_id) as retours,
    public.identite_compte(p.prenom, p.nom, u.raw_user_meta_data) as nom_complet
  from utilisateurs ut
  join auth.users u on u.id = ut.user_id
  left join public.profiles p on p.user_id = ut.user_id
  left join sessions_agg sa on sa.user_id = ut.user_id
  left join appareils_agg aa on aa.user_id = ut.user_id
  left join lateral (
    select a.version, a.os, a.modele, a.audio_pilote, a.audio_hz, a.audio_tampon
    from public.studio_appareils a
    where a.user_id = ut.user_id
    order by a.derniere_vue_le desc
    limit 1
  ) dernier on true
  where public.is_moderator()
  order by greatest(aa.derniere_vue_le, sa.derniere_session_le) desc nulls last
  limit 2000;
$$;
--ms comment : Takes back every right from everybody, visitors: admin_studio_suivi()
revoke all on function public.admin_studio_suivi() from public, anon;
--ms comment : Gives the right to call to members: admin_studio_suivi()
grant execute on function public.admin_studio_suivi() to authenticated;

-- L'API relit ses fonctions tout de suite
notify pgrst, 'reload schema';
