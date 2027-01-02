-- SUIVI TECHNIQUE ET D'UTILISATION DE SONAA STUDIO (2 janvier 2027). Voir
-- docs/adr/ADR-167-suivi-diagnostic-studio.md et src/lib/suivi-studio-admin.ts.
--
-- Mika veut voir par utilisateur : l'appareil ou c'est installe, le nombre de
-- connexions, le temps d'utilisation, les coupures audio, les exports et les
-- plantages, avec mention dans l'installeur et reglage desactivable (Loi 25).
--
-- PERSONNE NE LIT NI N'ECRIT LES TABLES : tout passe par les trois fonctions
-- ci-dessous. Jamais de musique, ni de nom de session, ni de nom d'ordinateur.

--ms comment : Table: devices where a member opened Sonaa Studio
create table if not exists public.studio_appareils (
  --ms comment : account concerned
  user_id uuid not null references auth.users (id) on delete cascade,
  --ms comment : hashed device identifier
  poste text not null check (char_length(poste) between 8 and 80),
  --ms comment : operating system name and version
  os text not null default '' check (char_length(os) <= 120),
  --ms comment : CPU architecture such as arm64 or x86_64
  arch text not null default '' check (char_length(arch) <= 24),
  --ms comment : computer model description
  modele text not null default '' check (char_length(modele) <= 120),
  --ms comment : processor model and core count
  cpu text not null default '' check (char_length(cpu) <= 160),
  --ms comment : installed memory in gigabytes
  ram_go smallint not null default 0 check (ram_go between 0 and 4096),
  --ms comment : primary display size and scale
  ecran text not null default '' check (char_length(ecran) <= 40),
  --ms comment : audio driver type, never the personal device name
  audio_pilote text not null default '' check (char_length(audio_pilote) <= 60),
  --ms comment : audio sample rate in hertz
  audio_hz integer not null default 0 check (audio_hz between 0 and 768000),
  --ms comment : audio buffer size in samples
  audio_tampon integer not null default 0 check (audio_tampon between 0 and 65536),
  --ms comment : last app version seen on this device
  version text not null default '' check (char_length(version) <= 40),
  --ms comment : app language
  langue text not null default 'fr' check (langue in ('fr', 'en', 'es')),
  --ms comment : selected visual theme
  theme text not null default '' check (char_length(theme) <= 40),
  --ms comment : count of third-party plugins found
  plugins_tiers integer not null default 0 check (plugins_tiers between 0 and 20000),
  --ms comment : first time this device checked in
  premiere_vue_le timestamptz not null default now(),
  --ms comment : latest time this device checked in
  derniere_vue_le timestamptz not null default now(),
  primary key (user_id, poste)
);
--ms comment : Index: finds devices of a user quickly
create index if not exists studio_appareils_compte on public.studio_appareils (user_id, derniere_vue_le desc);
--ms comment : Locks studio_appareils: only the functions below open it
alter table public.studio_appareils enable row level security;
--ms comment : Takes back every right from everybody: studio_appareils
revoke all on table public.studio_appareils from public, anon, authenticated;

--ms comment : Table: individual launches and usage sessions of Sonaa Studio
create table if not exists public.studio_sessions (
  --ms comment : unique identifier chosen by the app per launch
  id uuid primary key,
  --ms comment : account concerned
  user_id uuid not null references auth.users (id) on delete cascade,
  --ms comment : hashed device identifier
  poste text not null check (char_length(poste) between 8 and 80),
  --ms comment : when the session started
  debut_le timestamptz not null default now(),
  --ms comment : latest heartbeat or closing time
  fin_le timestamptz not null default now(),
  --ms comment : elapsed duration in seconds
  duree_s integer not null default 0 check (duree_s between 0 and 604800),
  --ms comment : app version during this session
  version text not null default '' check (char_length(version) <= 40),
  --ms comment : operating system during this session
  os text not null default '' check (char_length(os) <= 120),
  --ms comment : audio driver type during this session
  audio_pilote text not null default '' check (char_length(audio_pilote) <= 60),
  --ms comment : audio sample rate in hertz
  audio_hz integer not null default 0 check (audio_hz between 0 and 768000),
  --ms comment : audio buffer size in samples
  audio_tampon integer not null default 0 check (audio_tampon between 0 and 65536),
  --ms comment : audio dropout count during this session
  xruns integer not null default 0 check (xruns between 0 and 1000000),
  --ms comment : completed exports during this session
  exports integer not null default 0 check (exports between 0 and 10000),
  --ms comment : completed publications to sonaa.ca during this session
  publications integer not null default 0 check (publications between 0 and 1000),
  --ms comment : true when the next launch noticed this session did not close cleanly
  plantage boolean not null default false,
  --ms comment : true once the app closed cleanly or was marked crashed
  fermee boolean not null default false
);
--ms comment : Index: finds sessions of a user quickly
create index if not exists studio_sessions_compte on public.studio_sessions (user_id, debut_le desc);
--ms comment : Index: finds recent sessions quickly
create index if not exists studio_sessions_date on public.studio_sessions (debut_le desc);
--ms comment : Locks studio_sessions: only the functions below open it
alter table public.studio_sessions enable row level security;
--ms comment : Takes back every right from everybody: studio_sessions
revoke all on table public.studio_sessions from public, anon, authenticated;

-- ═══ ENVOYER UN POINT DE SUIVI ═══ Compte relie requis, plafond de 200 nouvelles sessions par jour.
--ms comment : Function: saves or updates one device and session snapshot sent by Sonaa Studio
create or replace function public.suivi_studio(la_session uuid, le_poste text, le_detail jsonb)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : account of the signed-in member
  moi uuid := (select auth.uid());
  --ms comment : sanitized detail object
  d jsonb := case when jsonb_typeof(le_detail) = 'object' then le_detail else '{}'::jsonb end;
  --ms comment : cleaned device hash
  v_poste text := btrim(coalesce(le_poste, ''));
  --ms comment : existing owner of this session id, if any
  proprio uuid;
  --ms comment : cleaned text fields
  v_os text := left(coalesce(d->>'os', ''), 120);
  v_arch text := left(coalesce(d->>'arch', ''), 24);
  v_modele text := left(coalesce(d->>'modele', ''), 120);
  v_cpu text := left(coalesce(d->>'cpu', ''), 160);
  v_ecran text := left(coalesce(d->>'ecran', ''), 40);
  v_audio_pilote text := left(coalesce(d->>'audio_pilote', ''), 60);
  v_version text := left(coalesce(d->>'version', ''), 40);
  v_langue text := case when d->>'langue' in ('en', 'es') then d->>'langue' else 'fr' end;
  v_theme text := left(coalesce(d->>'theme', ''), 40);
  --ms comment : clamped numeric fields
  v_ram smallint := greatest(0, least(coalesce(nullif(d->>'ram_go', '')::integer, 0), 4096))::smallint;
  v_audio_hz integer := greatest(0, least(coalesce(nullif(d->>'audio_hz', '')::integer, 0), 768000));
  v_audio_tampon integer := greatest(0, least(coalesce(nullif(d->>'audio_tampon', '')::integer, 0), 65536));
  v_plugins integer := greatest(0, least(coalesce(nullif(d->>'plugins_tiers', '')::integer, 0), 20000));
  v_duree integer := greatest(0, least(coalesce(nullif(d->>'duree_s', '')::integer, 0), 604800));
  v_xruns integer := greatest(0, least(coalesce(nullif(d->>'xruns', '')::integer, 0), 1000000));
  v_exports integer := greatest(0, least(coalesce(nullif(d->>'exports', '')::integer, 0), 10000));
  v_publications integer := greatest(0, least(coalesce(nullif(d->>'publications', '')::integer, 0), 1000));
  v_fermee boolean := coalesce((d->>'fermee')::boolean, false);
  --ms comment : crashed previous session identifier and elapsed seconds
  v_crash_txt text := btrim(coalesce(d->>'session_plantee', ''));
  v_crash_id uuid;
  v_crash_duree integer := greatest(0, least(coalesce(nullif(d->>'session_plantee_duree_s', '')::integer, 0), 604800));
begin
  if moi is null then
    raise exception 'connexion' using errcode = '42501';
  end if;
  if la_session is null or char_length(v_poste) < 8 or char_length(v_poste) > 80 then
    raise exception 'parametre invalide' using errcode = '22023';
  end if;

  select s.user_id into proprio from public.studio_sessions s where s.id = la_session;
  if proprio is not null and proprio <> moi then
    raise exception 'interdit' using errcode = '42501';
  end if;
  if proprio is null then
    if (select count(*) from public.studio_sessions s where s.user_id = moi and s.debut_le > now() - interval '1 day') >= 200 then
      raise exception 'trop de sessions' using errcode = 'PT429';
    end if;
  end if;

  insert into public.studio_appareils (
    user_id, poste, os, arch, modele, cpu, ram_go, ecran,
    audio_pilote, audio_hz, audio_tampon, version, langue, theme, plugins_tiers,
    premiere_vue_le, derniere_vue_le
  ) values (
    moi, v_poste, v_os, v_arch, v_modele, v_cpu, v_ram, v_ecran,
    v_audio_pilote, v_audio_hz, v_audio_tampon, v_version, v_langue, v_theme, v_plugins,
    now(), now()
  )
  on conflict (user_id, poste) do update set
    os = excluded.os,
    arch = excluded.arch,
    modele = excluded.modele,
    cpu = excluded.cpu,
    ram_go = excluded.ram_go,
    ecran = excluded.ecran,
    audio_pilote = excluded.audio_pilote,
    audio_hz = excluded.audio_hz,
    audio_tampon = excluded.audio_tampon,
    version = excluded.version,
    langue = excluded.langue,
    theme = excluded.theme,
    plugins_tiers = excluded.plugins_tiers,
    derniere_vue_le = now();

  insert into public.studio_sessions (
    id, user_id, poste, debut_le, fin_le, duree_s, version, os,
    audio_pilote, audio_hz, audio_tampon, xruns, exports, publications, fermee
  ) values (
    la_session, moi, v_poste, now(), now(), v_duree, v_version, v_os,
    v_audio_pilote, v_audio_hz, v_audio_tampon, v_xruns, v_exports, v_publications, v_fermee
  )
  on conflict (id) do update set
    fin_le = now(),
    duree_s = greatest(public.studio_sessions.duree_s, excluded.duree_s),
    version = excluded.version,
    os = excluded.os,
    audio_pilote = excluded.audio_pilote,
    audio_hz = excluded.audio_hz,
    audio_tampon = excluded.audio_tampon,
    xruns = greatest(public.studio_sessions.xruns, excluded.xruns),
    exports = greatest(public.studio_sessions.exports, excluded.exports),
    publications = greatest(public.studio_sessions.publications, excluded.publications),
    fermee = public.studio_sessions.fermee or excluded.fermee;

  if v_crash_txt ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then
    v_crash_id := v_crash_txt::uuid;
    if v_crash_id <> la_session then
      insert into public.studio_sessions (
        id, user_id, poste, debut_le, fin_le, duree_s, version, os,
        audio_pilote, audio_hz, audio_tampon, plantage, fermee
      ) values (
        v_crash_id, moi, v_poste, now() - make_interval(secs => v_crash_duree), now(),
        v_crash_duree, v_version, v_os, v_audio_pilote, v_audio_hz, v_audio_tampon, true, true
      )
      on conflict (id) do update set
        plantage = true,
        fermee = true,
        duree_s = greatest(public.studio_sessions.duree_s, excluded.duree_s)
      where public.studio_sessions.user_id = moi;
    end if;
  end if;
end; $$;
--ms comment : Takes back every right from everybody, visitors: suivi_studio()
revoke all on function public.suivi_studio(uuid, text, jsonb) from public, anon;
--ms comment : Gives the right to call to members: suivi_studio()
grant execute on function public.suivi_studio(uuid, text, jsonb) to authenticated;

-- ═══ VUE ADMIN PAR UTILISATEUR ═══ zero ligne a tout autre appelant
--ms comment : Function: per-user support and usage summary for moderators
create or replace function public.admin_studio_suivi()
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
  retours bigint
)
language sql stable security definer set search_path = '' as $$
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
    (select count(*) from public.studio_retours r where r.user_id = ut.user_id) as retours
  from utilisateurs ut
  join auth.users u on u.id = ut.user_id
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

-- ═══ DETAIL D'UN UTILISATEUR ═══ null a tout autre appelant
--ms comment : Function: devices and 100 latest sessions for one user, for moderators
create or replace function public.admin_studio_suivi_utilisateur(la_personne uuid)
returns jsonb
language sql stable security definer set search_path = '' as $$
  select case
    when not coalesce(public.is_moderator(), false) or la_personne is null then null
    else jsonb_build_object(
      'appareils', coalesce((
        select jsonb_agg(jsonb_build_object(
          'poste', a.poste,
          'os', a.os,
          'arch', a.arch,
          'modele', a.modele,
          'cpu', a.cpu,
          'ram_go', a.ram_go,
          'ecran', a.ecran,
          'audio_pilote', a.audio_pilote,
          'audio_hz', a.audio_hz,
          'audio_tampon', a.audio_tampon,
          'version', a.version,
          'langue', a.langue,
          'theme', a.theme,
          'plugins_tiers', a.plugins_tiers,
          'premiere_vue_le', a.premiere_vue_le,
          'derniere_vue_le', a.derniere_vue_le
        ) order by a.derniere_vue_le desc)
        from public.studio_appareils a
        where a.user_id = la_personne
      ), '[]'::jsonb),
      'sessions', coalesce((
        select jsonb_agg(row_json order by debut_le desc)
        from (
          select
            s.debut_le,
            jsonb_build_object(
              'id', s.id,
              'poste', s.poste,
              'debut_le', s.debut_le,
              'fin_le', s.fin_le,
              'duree_s', s.duree_s,
              'version', s.version,
              'os', s.os,
              'audio_pilote', s.audio_pilote,
              'audio_hz', s.audio_hz,
              'audio_tampon', s.audio_tampon,
              'xruns', s.xruns,
              'exports', s.exports,
              'publications', s.publications,
              'plantage', s.plantage,
              'fermee', s.fermee
            ) as row_json
          from public.studio_sessions s
          where s.user_id = la_personne
          order by s.debut_le desc
          limit 100
        ) sub
      ), '[]'::jsonb)
    )
  end;
$$;
--ms comment : Takes back every right from everybody, visitors: admin_studio_suivi_utilisateur()
revoke all on function public.admin_studio_suivi_utilisateur(uuid) from public, anon;
--ms comment : Gives the right to call to members: admin_studio_suivi_utilisateur()
grant execute on function public.admin_studio_suivi_utilisateur(uuid) to authenticated;

--ms comment : Notes kept in the database about both telemetry tables
comment on table public.studio_appareils is
  'Appareils de support de Sonaa Studio (materiel, OS, audio, version). Aucun droit de table.';
comment on table public.studio_sessions is
  'Sessions d''utilisation de Sonaa Studio (duree, coupures audio, exports, plantages). Aucun droit de table.';

-- L'API relit ses fonctions tout de suite
notify pgrst, 'reload schema';
