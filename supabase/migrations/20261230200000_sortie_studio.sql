-- LE BOUTON « ACTIVER LA BETA » (30 decembre 2026). Voir
-- docs/adr/ADR-152-activer-la-beta.md et supabase/functions/studio-sortie.
--
-- Mika : « me faut un bouton pour dire aussi d'activer la beta.. et quand je
-- clic [...] ya les infolettres qui partent et a ce moment la les liens pour
-- download et installer ».
--
-- Le site demande sortie_studio : rien avant l'ouverture, les deux paquets
-- apres. PERSONNE N'ECRIT ICI, pas meme la moderation : seule la fonction
-- studio-sortie, qui verifie les paquets d'abord.

--ms comment : Table: the one row that says whether the app can be downloaded, and where its release email stands
create table if not exists public.studio_sortie (
  --ms comment : always 1, so that there is only one row
  id smallint primary key default 1 check (id = 1),
  --ms comment : when the downloads opened, null while they are closed
  ouverte_le timestamptz,
  --ms comment : version offered
  version text not null default '',
  --ms comment : address of the Mac file
  mac text not null default '' check (mac = '' or mac ~ '^https://[^[:space:]]+$'),
  --ms comment : address of the Windows file
  windows text not null default '' check (windows = '' or windows ~ '^https://[^[:space:]]+$'),
  --ms comment : where the release email stands
  lettre text not null default 'prete' check (lettre in ('prete', 'en_cours', 'ratee', 'partie')),
  --ms comment : last time that state changed, so that a sending cut short can be taken up again
  lettre_le timestamptz,
  --ms comment : number of people it was sent to
  lettre_gens integer not null default 0,
  --ms comment : list of people at Resend, made once
  segment_id text,
  --ms comment : the email at Resend, made once: this is what prevents sending it twice
  envoi_id text
);
--ms comment : The one row, closed
insert into public.studio_sortie (id) values (1) on conflict (id) do nothing;
--ms comment : Locks studio_sortie: only the functions open it
alter table public.studio_sortie enable row level security;
--ms comment : Takes back every right from everybody, visitors and members: studio_sortie
revoke all on table public.studio_sortie from public, anon, authenticated;
--ms comment : Note kept in the database about the table studio_sortie
comment on table public.studio_sortie is 'La sortie de Sonaa Studio : liens ouverts ou non, courriel de sortie. Ecrite par la fonction studio-sortie seulement.';

--ms comment : Function: the files to download, null while the release is not open
create or replace function public.sortie_studio()
returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when s.ouverte_le is not null then jsonb_build_object('version', s.version, 'mac', s.mac, 'windows', s.windows) end
    from public.studio_sortie s where s.id = 1;
$$;
--ms comment : Takes back every right from everybody: sortie_studio()
revoke all on function public.sortie_studio() from public;
--ms comment : Gives the right to call to visitors and members: sortie_studio()
grant execute on function public.sortie_studio() to anon, authenticated;

--ms comment : Function: everybody the release email goes to, members and waiting list, without those who left the list
create or replace function public.gens_sortie_studio()
returns table (courriel text)
language sql stable security definer set search_path = '' as $$
  select distinct lower(btrim(x.courriel)) from (
    select u.email::text as courriel from auth.users u where u.email is not null and u.email_confirmed_at is not null and u.deleted_at is null
    union all
    select a.courriel from public.studio_attente a where a.arrete_le is null
  ) x
  where x.courriel like '%@%'
    and not exists (select 1 from public.studio_attente s where s.arrete_le is not null and s.courriel = lower(btrim(x.courriel)));
$$;
--ms comment : Takes back every right from everybody, visitors and members: the addresses are private
revoke all on function public.gens_sortie_studio() from public, anon, authenticated;
--ms comment : Gives the right to call to the function studio-sortie only
grant execute on function public.gens_sortie_studio() to service_role;
