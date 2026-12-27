-- LA LISTE D'ATTENTE DE SONAA STUDIO (26 decembre 2026). Voir
-- docs/adr/ADR-141-affiches-et-liste-d-attente.md et src/lib/prevenir.ts.
--
-- Mika, devant le bouton « Me prevenir a la sortie » qui ouvrait un courriel :
-- « ca ouvre une petite fenetre a l'interieur et les gens peuvent mettre leur
-- adresse courriel ».
--
-- CE QUE LA LOI DEMANDE, au Canada (LCAP) comme au Quebec (loi 25) : un accord
-- expres, savoir a quoi, quand et avec quels mots la personne a dit oui, et
-- pouvoir s'en aller d'un clic dans chaque envoi. D'ou `accord`, `inscrit_le`,
-- et `jeton`, qui fait le lien de desabonnement :
--   https://sonaa.ca/#/studio/stop/<jeton>
--
-- PERSONNE NE LIT LA TABLE, pas meme une session de moderateur : tout passe
-- par les trois fonctions ci-dessous. Aucune ne dit si une adresse est deja
-- dans la liste, sinon le formulaire servirait a verifier des adresses.

--ms comment : Table: people to tell when Sonaa Studio is out
create table if not exists public.studio_attente (
  --ms comment : email address
  courriel text primary key check (courriel = lower(btrim(courriel)) and char_length(courriel) between 6 and 254 and courriel ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:].]{2,}$'),
  --ms comment : language
  langue text not null default 'fr' check (langue in ('fr', 'en')),
  -- la version de la phrase affichee pres du bouton (src/langue/studio-page.ts)
  --ms comment : agreement text accepted
  accord text not null check (char_length(accord) between 1 and 40),
  --ms comment : secret of the link to leave the list
  jeton uuid not null unique default gen_random_uuid(),
  --ms comment : date of sign-up
  inscrit_le timestamptz not null default now(),
  --ms comment : date the person left the list
  arrete_le timestamptz
);
--ms comment : Index: finds rows of studio_attente quickly by inscrit_le
create index if not exists studio_attente_date on public.studio_attente (inscrit_le);
--ms comment : Locks studio_attente: only the access rules below open it
alter table public.studio_attente enable row level security;
--ms comment : Takes back every right from everybody, visitors and members: studio_attente
revoke all on table public.studio_attente from public, anon, authenticated;

--ms comment : Note kept in the database about the table studio_attente
comment on table public.studio_attente is
  'Qui veut etre prevenu de Sonaa Studio. Accord expres : sa version et sa date. Aucun droit de table : prevenir_studio, arreter_studio et admin_studio_attente seulement.';

-- ═══ S'INSCRIRE ═══ Deux garde-fous contre un robot : au plus 40 adresses
-- neuves par minute, et rien au-dela de 200 000 lignes.
--ms comment : Function: puts an email on the Studio release list; adresse = street address, la_langue = language, l_accord = agreement text accepted
create or replace function public.prevenir_studio(adresse text, la_langue text, l_accord text)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : address once cleaned
  a text := lower(btrim(coalesce(adresse, '')));
begin
  if (select count(*) from public.studio_attente where inscrit_le > now() - interval '1 minute') >= 40
     or (select count(*) from public.studio_attente) >= 200000 then
    raise exception 'trop de demandes' using errcode = 'P0001';
  end if;
  insert into public.studio_attente as s (courriel, langue, accord)
  values (a, case when la_langue = 'en' then 'en' else 'fr' end, l_accord)
  on conflict (courriel) do update
    -- qui s'etait retire et revient donne un nouvel accord
    set langue = excluded.langue, accord = excluded.accord, inscrit_le = now(), arrete_le = null
    where s.arrete_le is not null;
end; $$;
--ms comment : Takes back every right from everybody: prevenir_studio()
revoke all on function public.prevenir_studio(text, text, text) from public;
--ms comment : Gives the right to call to visitors and members: prevenir_studio()
grant execute on function public.prevenir_studio(text, text, text) to anon, authenticated;

-- ═══ S'EN ALLER ═══ Le jeton suffit : il n'est que dans les envois.
--ms comment : Function: removes an email from that list, by its link; le_jeton = secret of the link
create or replace function public.arreter_studio(le_jeton uuid)
returns void
language sql security definer set search_path = '' as $$
  update public.studio_attente set arrete_le = now() where jeton = le_jeton and arrete_le is null;
$$;
--ms comment : Takes back every right from everybody: arreter_studio()
revoke all on function public.arreter_studio(uuid) from public;
--ms comment : Gives the right to call to visitors and members: arreter_studio()
grant execute on function public.arreter_studio(uuid) to anon, authenticated;

-- ═══ LA LISTE, POUR LA MODERATION ═══ zero ligne a tout autre appelant
--ms comment : Function: Studio release list, for the admin page
create or replace function public.admin_studio_attente()
returns table (courriel text, langue text, inscrit_le timestamptz, jeton uuid)
language sql stable security definer set search_path = '' as $$
  select s.courriel, s.langue, s.inscrit_le, s.jeton
    from public.studio_attente s
   where public.is_moderator() and s.arrete_le is null
   order by s.inscrit_le desc;
$$;
--ms comment : Takes back every right from everybody, visitors: admin_studio_attente()
revoke all on function public.admin_studio_attente() from public, anon;
--ms comment : Gives the right to call to members: admin_studio_attente()
grant execute on function public.admin_studio_attente() to authenticated;
