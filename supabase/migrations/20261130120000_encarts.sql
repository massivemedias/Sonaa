-- LES ENCARTS VENDUS EN DIRECT (30 novembre 2026). Voir
-- docs/adr/ADR-128-encarts-vendus-en-direct.md et src/lib/encarts.ts.
--
-- Trois choses :
--   1. les compteurs d'un encart, des totaux par jour, par encart et par
--      emplacement, sans rien du visiteur (ni empreinte, ni pays) ;
--   2. les chiffres publics de la page « Annoncez sur SONAA », agreges sur
--      trente jours ;
--   3. les demandes des annonceurs, deposees par le formulaire de cette page.

-- ═══ 1. LES COMPTEURS ═══
--ms comment : Table: daily views and clicks of the ads
create table if not exists public.mesure_encarts (
  --ms comment : day
  jour date not null,
  --ms comment : ad concerned
  encart text not null check (encart ~ '^[a-z0-9-]{1,40}$'),
  --ms comment : place of the ad on the site
  emplacement text not null check (emplacement in ('accueil', 'cours', 'marque', 'calendrier')),
  --ms comment : times shown
  affichages integer not null default 0,
  --ms comment : times clicked
  clics integer not null default 0,
  --ms comment : what makes a row unique: jour, encart, emplacement
  primary key (jour, encart, emplacement)
);
--ms comment : Locks mesure_encarts: only the access rules below open it
alter table public.mesure_encarts enable row level security;

-- La passerelle seule ecrit, avec le meme secret que la mesure des pages.
--ms comment : Function: adds the views and clicks of the ads; secret = password of our own server, evenements = events to save
create or replace function public.mesurer_encarts(secret text, evenements jsonb)
returns integer
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : event being read
  e jsonb;
  --ms comment : counter
  n integer := 0;
  --ms comment : day being counted
  j date := (now() at time zone 'America/Toronto')::date;
begin
  if not exists (
    select 1 from public.mesure_cle c
     where c.empreinte = encode(extensions.digest(coalesce(secret, ''), 'sha256'), 'hex')
  ) then
    raise exception 'secret refuse' using errcode = 'insufficient_privilege';
  end if;
  if jsonb_typeof(evenements) <> 'array' or jsonb_array_length(evenements) > 50 then
    raise exception 'lot invalide' using errcode = 'check_violation';
  end if;
  for e in select * from jsonb_array_elements(evenements) loop
    if (e->>'encart') ~ '^[a-z0-9-]{1,40}$'
       and e->>'emplacement' in ('accueil', 'cours', 'marque', 'calendrier')
       and e->>'action' in ('affichage', 'clic') then
      insert into public.mesure_encarts as m (jour, encart, emplacement, affichages, clics)
      values (j, e->>'encart', e->>'emplacement',
              case when e->>'action' = 'affichage' then 1 else 0 end,
              case when e->>'action' = 'clic' then 1 else 0 end)
      on conflict (jour, encart, emplacement) do update
        set affichages = m.affichages + excluded.affichages,
            clics = m.clics + excluded.clics;
      n := n + 1;
    end if;
  end loop;
  return n;
end; $$;
--ms comment : Takes back every right from everybody: mesurer_encarts()
revoke all on function public.mesurer_encarts(text, jsonb) from public;
--ms comment : Gives the right to call to visitors and members: mesurer_encarts()
grant execute on function public.mesurer_encarts(text, jsonb) to anon, authenticated;

-- Le rapport, pour la moderation.
--ms comment : Function: views and clicks of the ads for the admin page; jours = number of days
create or replace function public.stats_encarts(jours integer default 30)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_moderator() then
    raise exception 'reserve a la moderation' using errcode = 'insufficient_privilege';
  end if;
  return (
    select coalesce(jsonb_agg(p order by p.affichages desc), '[]'::jsonb) from (
      select encart, emplacement, sum(affichages)::int as affichages, sum(clics)::int as clics
        from public.mesure_encarts
       where jour > (now() at time zone 'America/Toronto')::date - greatest(1, least(jours, 400))
       group by encart, emplacement
    ) p
  );
end; $$;
--ms comment : Takes back every right from everybody: stats_encarts()
revoke all on function public.stats_encarts(integer) from public;
--ms comment : Gives the right to call to members: stats_encarts()
grant execute on function public.stats_encarts(integer) to authenticated;

-- ═══ 2. LES CHIFFRES PUBLICS ═══
-- Quatre totaux sur trente jours, rien par page ni par personne.
--ms comment : Function: public audience figures for advertisers
create or replace function public.stats_publiques_site()
returns jsonb
language sql stable security definer set search_path = '' as $$
  with v as (
    select visiteur, (quand at time zone 'America/Toronto')::date as jour, pays, appareil
      from public.mesure_visites
     where quand >= now() - interval '30 days'
  ),
  personnes as (
    select distinct on (visiteur, jour) visiteur, jour, pays, appareil from v
  )
  select jsonb_build_object(
    'visiteurs', (select count(*) from personnes),
    'vues', (select count(*) from v),
    'part_canada', (select round(100.0 * count(*) filter (where pays = 'CA') / nullif(count(*), 0)) from personnes),
    'part_mobile', (select round(100.0 * count(*) filter (where appareil = 'mobile') / nullif(count(*), 0)) from personnes)
  );
$$;
--ms comment : Takes back every right from everybody: stats_publiques_site()
revoke all on function public.stats_publiques_site() from public;
--ms comment : Gives the right to call to visitors and members: stats_publiques_site()
grant execute on function public.stats_publiques_site() to anon, authenticated;

-- ═══ 3. LES DEMANDES DES ANNONCEURS ═══
--ms comment : Table: messages of people who want to advertise
create table if not exists public.demandes_annonce (
  --ms comment : unique number of the row
  id bigserial primary key,
  --ms comment : date of creation
  cree timestamptz not null default now(),
  --ms comment : name
  nom text not null check (char_length(nom) between 1 and 120),
  --ms comment : company name
  entreprise text check (entreprise is null or char_length(entreprise) <= 120),
  --ms comment : email address
  courriel text not null check (char_length(courriel) between 5 and 200 and courriel ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  --ms comment : message
  message text not null check (char_length(message) between 1 and 2000)
);
--ms comment : Locks demandes_annonce: only the access rules below open it
alter table public.demandes_annonce enable row level security;

--ms comment : Removes the old policy demandes_annonce_depot
drop policy if exists demandes_annonce_depot on public.demandes_annonce;
--ms comment : Access rule: who can add in demandes_annonce: only the rows allowed by the test below
create policy demandes_annonce_depot on public.demandes_annonce
  for insert to anon, authenticated with check (true);

--ms comment : Removes the old policy demandes_annonce_lecture
drop policy if exists demandes_annonce_lecture on public.demandes_annonce;
--ms comment : Access rule: who can read in demandes_annonce: only the rows allowed by the test below
create policy demandes_annonce_lecture on public.demandes_annonce
  for select to authenticated using (public.is_moderator());

--ms comment : Gives the right to insert to visitors and members: demandes_annonce
grant insert on public.demandes_annonce to anon, authenticated;
--ms comment : Gives the right to select to members: demandes_annonce
grant select on public.demandes_annonce to authenticated;
--ms comment : Gives the right to usage, select to visitors and members: sequence demandes_annonce_id_seq
grant usage, select on sequence public.demandes_annonce_id_seq to anon, authenticated;
