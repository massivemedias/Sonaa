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
create table if not exists public.mesure_encarts (
  jour date not null,
  encart text not null check (encart ~ '^[a-z0-9-]{1,40}$'),
  emplacement text not null check (emplacement in ('accueil', 'cours', 'marque', 'calendrier')),
  affichages integer not null default 0,
  clics integer not null default 0,
  primary key (jour, encart, emplacement)
);
alter table public.mesure_encarts enable row level security;

-- La passerelle seule ecrit, avec le meme secret que la mesure des pages.
create or replace function public.mesurer_encarts(secret text, evenements jsonb)
returns integer
language plpgsql security definer set search_path = '' as $$
declare
  e jsonb;
  n integer := 0;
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
revoke all on function public.mesurer_encarts(text, jsonb) from public;
grant execute on function public.mesurer_encarts(text, jsonb) to anon, authenticated;

-- Le rapport, pour la moderation.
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
revoke all on function public.stats_encarts(integer) from public;
grant execute on function public.stats_encarts(integer) to authenticated;

-- ═══ 2. LES CHIFFRES PUBLICS ═══
-- Quatre totaux sur trente jours, rien par page ni par personne.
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
revoke all on function public.stats_publiques_site() from public;
grant execute on function public.stats_publiques_site() to anon, authenticated;

-- ═══ 3. LES DEMANDES DES ANNONCEURS ═══
create table if not exists public.demandes_annonce (
  id bigserial primary key,
  cree timestamptz not null default now(),
  nom text not null check (char_length(nom) between 1 and 120),
  entreprise text check (entreprise is null or char_length(entreprise) <= 120),
  courriel text not null check (char_length(courriel) between 5 and 200 and courriel ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  message text not null check (char_length(message) between 1 and 2000)
);
alter table public.demandes_annonce enable row level security;

drop policy if exists demandes_annonce_depot on public.demandes_annonce;
create policy demandes_annonce_depot on public.demandes_annonce
  for insert to anon, authenticated with check (true);

drop policy if exists demandes_annonce_lecture on public.demandes_annonce;
create policy demandes_annonce_lecture on public.demandes_annonce
  for select to authenticated using (public.is_moderator());

grant insert on public.demandes_annonce to anon, authenticated;
grant select on public.demandes_annonce to authenticated;
grant usage, select on sequence public.demandes_annonce_id_seq to anon, authenticated;
