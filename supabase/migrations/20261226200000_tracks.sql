-- TRACKS : la section des mixtapes accueille aussi les morceaux, dont ceux
-- que Sonaa Studio publie lui-meme (Mika, 26 decembre 2026, ADR-144).
--
-- RIEN NE SE RETIRE : deux colonnes de plus, les anciennes lignes sont des
-- mixtapes deposees sur le site. Un son prive est une ligne dont publie est
-- faux, comme avant : seul son auteur la lit.

--ms comment : New column of dj_sets: mixtape or single track
alter table public.dj_sets
  add column if not exists nature text not null default 'mixtape',
  add column if not exists origine text not null default 'site',
  add column if not exists droits_le timestamptz;
--ms comment : Removes the constraint dj_sets_nature_check of dj_sets
alter table public.dj_sets drop constraint if exists dj_sets_nature_check;
--ms comment : Rule of dj_sets: mixtape or single track
alter table public.dj_sets add constraint dj_sets_nature_check check (nature in ('mixtape', 'morceau'));
--ms comment : Removes the constraint dj_sets_origine_check of dj_sets
alter table public.dj_sets drop constraint if exists dj_sets_origine_check;
--ms comment : Rule of dj_sets: sent from the site or from Sonaa Studio
alter table public.dj_sets add constraint dj_sets_origine_check check (origine in ('site', 'studio'));
--ms comment : Note kept in the database about the column dj_sets.droits_le
comment on column public.dj_sets.droits_le is 'Quand la personne a confirme avoir les droits sur ce son.';

--ms comment : View: published mixtapes with their artist
create or replace view public.sets_publics as
  select s.id, s.titre, s.description, s.audio_path, s.cover_path, s.duree_s,
         s.onde, s.ecoutes, s.created_at, s.user_id, s.genre_ids,
         a.nom as artiste_nom, a.avatar_path as artiste_avatar,
         s.audio_aac_path, s.tracklist, s.nature, s.origine
    from public.dj_sets s
    left join public.artistes a on a.user_id = s.user_id
   where s.publie;

-- Les visites d'un morceau (#/tracks/<id>) comptent dans les chiffres de son
-- auteur, comme celles d'une mixtape. Le reste de la fonction ne change pas.
--ms comment : Block run once
do $$
declare d text := pg_get_functiondef('public.stats_mes_mixtapes(integer)'::regprocedure);
begin
  if position('#/tracks/' in d) = 0 then
    d := replace(d, 'v.chemin = ''#/mixtapes/'' || m.id::text', 'v.chemin in (''#/mixtapes/'' || m.id::text, ''#/tracks/'' || m.id::text)');
    if position('#/tracks/' in d) = 0 then raise exception 'stats_mes_mixtapes a change'; end if;
    execute d;
  end if;
end $$;

-- RELIER SONAA STUDIO A UN COMPTE : un code d'une seule fois, deux minutes de
-- vie, garde en empreinte. Seule la fonction studio-connexion y touche.
--ms comment : Table: one-time codes that link the Studio app to an account
create table if not exists public.studio_codes (
  --ms comment : fingerprint of the one-time code
  code_hash text primary key,
  --ms comment : account concerned
  user_id uuid not null references auth.users (id) on delete cascade,
  --ms comment : proof the app must match
  defi text not null check (defi ~ '^[A-Za-z0-9_-]{43}$'),
  --ms comment : end of validity
  expire timestamptz not null default now() + interval '2 minutes'
);
--ms comment : Locks studio_codes: only the access rules below open it
alter table public.studio_codes enable row level security;
--ms comment : Takes back every right from visitors and members: studio_codes
revoke all on public.studio_codes from anon, authenticated;
