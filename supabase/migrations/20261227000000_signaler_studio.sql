-- LES RETOURS DE SONAA STUDIO (26 decembre 2026). Voir
-- docs/adr/ADR-147-signaler-un-bogue.md et src/lib/retours-studio.ts.
--
-- Mika : « il y aura une fenetre pour envoyer les requetes de changements ou
-- de bogues mais ce n'est pas obligatoire ». Le logiciel l'ouvre par son menu
-- Aide, et envoie ici avec le compte deja relie (ADR-144).
--
-- PERSONNE NE LIT NI N'ECRIT LA TABLE : tout passe par les trois fonctions
-- ci-dessous. L'adresse de la personne n'est pas recopiee, elle se lit dans
-- son compte : un compte efface emporte ses messages.

--ms comment : Table: bugs and wishes sent from Sonaa Studio
create table if not exists public.studio_retours (
  -- choisi par le logiciel : un envoi repete apres une coupure ne fait qu'une ligne
  --ms comment : unique number of the row
  id uuid primary key,
  --ms comment : account concerned
  user_id uuid not null references auth.users (id) on delete cascade,
  --ms comment : kind
  genre text not null check (genre in ('bogue', 'changement')),
  --ms comment : text
  texte text not null check (char_length(btrim(texte)) >= 3 and char_length(texte) <= 4000),
  --ms comment : app version
  version text not null check (char_length(version) <= 40),
  --ms comment : operating system
  systeme text not null check (char_length(systeme) <= 400),
  --ms comment : language
  langue text not null default 'fr' check (langue in ('fr', 'en', 'es')),
  --ms comment : date received
  recu_le timestamptz not null default now(),
  --ms comment : date it was done
  regle_le timestamptz
);
--ms comment : Index: finds rows of studio_retours quickly by recu_le desc
create index if not exists studio_retours_date on public.studio_retours (recu_le desc);
--ms comment : Index: finds rows of studio_retours quickly by user_id, recu_le desc
create index if not exists studio_retours_compte on public.studio_retours (user_id, recu_le desc);
--ms comment : Locks studio_retours: only the access rules below open it
alter table public.studio_retours enable row level security;
--ms comment : Takes back every right from everybody, visitors and members: studio_retours
revoke all on table public.studio_retours from public, anon, authenticated;

--ms comment : Note kept in the database about the table studio_retours
comment on table public.studio_retours is
  'Bogues et demandes de changement envoyes depuis Sonaa Studio. Aucun droit de table : signaler_studio, admin_studio_retours et admin_studio_regler seulement.';

-- ═══ ENVOYER ═══ Un compte relie, et vingt messages par jour au plus.
--ms comment : Function: saves a bug or a wish sent from the app; le_id = id of the row, le_genre = bug or wish, le_texte = text written by the person, la_version = app version, le_systeme = operating system, la_langue = language
create or replace function public.signaler_studio(le_id uuid, le_genre text, le_texte text, la_version text, le_systeme text, la_langue text)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : account of the signed-in member
  moi uuid := (select auth.uid());
begin
  if moi is null then
    raise exception 'connexion' using errcode = '42501';
  end if;
  if exists (select 1 from public.studio_retours r where r.id = le_id and r.user_id = moi) then
    return;
  end if;
  if (select count(*) from public.studio_retours r where r.user_id = moi and r.recu_le > now() - interval '1 day') >= 20 then
    raise exception 'trop de messages' using errcode = 'PT429';
  end if;
  insert into public.studio_retours (id, user_id, genre, texte, version, systeme, langue)
  values (le_id, moi, le_genre, btrim(le_texte), coalesce(la_version, ''), left(coalesce(le_systeme, ''), 400),
          case when la_langue in ('en', 'es') then la_langue else 'fr' end);
end; $$;
--ms comment : Takes back every right from everybody, visitors: signaler_studio()
revoke all on function public.signaler_studio(uuid, text, text, text, text, text) from public, anon;
--ms comment : Gives the right to call to members: signaler_studio()
grant execute on function public.signaler_studio(uuid, text, text, text, text, text) to authenticated;

-- ═══ LA LISTE, POUR LA MODERATION ═══ zero ligne a tout autre appelant
--ms comment : Function: bugs and wishes, for the admin page
create or replace function public.admin_studio_retours()
returns table (id uuid, genre text, texte text, version text, systeme text, langue text, recu_le timestamptz, regle_le timestamptz, courriel text, nom text)
language sql stable security definer set search_path = '' as $$
  select r.id, r.genre, r.texte, r.version, r.systeme, r.langue, r.recu_le, r.regle_le, u.email::text,
         (select a.nom from public.artistes a where a.user_id = r.user_id)
    from public.studio_retours r
    join auth.users u on u.id = r.user_id
   where public.is_moderator()
   order by (r.regle_le is not null), r.recu_le desc
   limit 1000;
$$;
--ms comment : Takes back every right from everybody, visitors: admin_studio_retours()
revoke all on function public.admin_studio_retours() from public, anon;
--ms comment : Gives the right to call to members: admin_studio_retours()
grant execute on function public.admin_studio_retours() to authenticated;

-- ═══ REGLE, OU PAS ENCORE ═══
--ms comment : Function: marks a bug or a wish as done, or opens it again; le_id = id of the row, regle = true when done
create or replace function public.admin_studio_regler(le_id uuid, regle boolean)
returns void
language sql security definer set search_path = '' as $$
  update public.studio_retours set regle_le = case when regle then now() end
   where id = le_id and public.is_moderator();
$$;
--ms comment : Takes back every right from everybody, visitors: admin_studio_regler()
revoke all on function public.admin_studio_regler(uuid, boolean) from public, anon;
--ms comment : Gives the right to call to members: admin_studio_regler()
grant execute on function public.admin_studio_regler(uuid, boolean) to authenticated;
