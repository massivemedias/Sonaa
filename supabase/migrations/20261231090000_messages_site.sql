-- LES MESSAGES ECRITS DEPUIS LE SITE (31 decembre 2026). Voir
-- docs/adr/ADR-153-ecrire-a-sonaa.md et src/lib/contact.ts.
--
-- Mika : « met en bas du site pour faire un commentaire ou n'importe quoi
-- d'important a signaler par un formulaire de contact on peut le faire la.
-- Pareillement va falloir faire ce genre de chose directement sur le sous site
-- de sonaa studio ».
--
-- SANS COMPTE : qui voit une erreur ne va pas s'inscrire pour la dire. Donc des
-- limites pour tout le site a la fois, et PERSONNE NE LIT NI N'ECRIT LA TABLE :
-- tout passe par les fonctions ci-dessous. Un message a plus d'un an s'efface.

--ms comment : Table: messages written from the site
create table if not exists public.messages_site (
  -- choisi par la page : un envoi repete apres une coupure ne fait qu'une ligne
  --ms comment : unique number of the row
  id uuid primary key,
  -- un compte efface emporte ses messages
  --ms comment : account concerned, null without an account
  user_id uuid references auth.users (id) on delete cascade,
  --ms comment : what it is about
  sujet text not null check (sujet in ('commentaire', 'panne', 'erreur', 'autre', 'studio-bogue', 'studio-idee', 'studio-question', 'studio-compte')),
  --ms comment : text
  texte text not null check (char_length(btrim(texte)) >= 3 and char_length(texte) <= 4000),
  --ms comment : email address to answer to, null when none was left
  courriel text check (char_length(courriel) <= 254 and courriel ~ '^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$'),
  --ms comment : page where the message was written
  page text not null default '' check (char_length(page) <= 300),
  --ms comment : browser
  navigateur text not null default '' check (char_length(navigateur) <= 400),
  --ms comment : language
  langue text not null default 'fr' check (langue in ('fr', 'en')),
  --ms comment : date received
  recu_le timestamptz not null default now(),
  --ms comment : date it was done
  regle_le timestamptz
);
--ms comment : Index: finds rows of messages_site quickly by recu_le desc
create index if not exists messages_site_date on public.messages_site (recu_le desc);
--ms comment : Index: finds rows of messages_site quickly by user_id
create index if not exists messages_site_compte on public.messages_site (user_id);
--ms comment : Locks messages_site: only the access rules below open it
alter table public.messages_site enable row level security;
--ms comment : Takes back every right from everybody, visitors and members: messages_site
revoke all on table public.messages_site from public, anon, authenticated;
--ms comment : Note kept in the database about the table messages_site
comment on table public.messages_site is
  'Messages ecrits depuis sonaa.ca. Aucun droit de table : ecrire_a_sonaa, admin_messages et admin_message_regler seulement.';

-- ═══ ECRIRE ═══ Dix messages par minute et deux cents par jour, pour tout le
-- site ; un robot qui insiste ne remplit ni la table ni la boite de Mika.
--ms comment : Function: saves a message written from the site; le_id = id of the row, le_sujet = what it is about, le_texte = text written by the person, le_courriel = address to answer to, la_page = page where it was written, le_navigateur = browser, la_langue = language
create or replace function public.ecrire_a_sonaa(le_id uuid, le_sujet text, le_texte text, le_courriel text, la_page text, le_navigateur text, la_langue text)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : address without spaces, null when empty
  adresse text := nullif(btrim(coalesce(le_courriel, '')), '');
begin
  -- un envoi a la fois : deux messages simultanes ne passent pas la limite ensemble
  perform pg_catalog.pg_advisory_xact_lock(20261231);
  if exists (select 1 from public.messages_site m where m.id = le_id) then
    return;
  end if;
  if (select count(*) from public.messages_site m where m.recu_le > now() - interval '1 minute') >= 10
     or (select count(*) from public.messages_site m where m.recu_le > now() - interval '1 day') >= 200 then
    raise exception 'trop de messages' using errcode = 'PT429';
  end if;
  delete from public.messages_site m where m.recu_le < now() - interval '1 year';
  insert into public.messages_site (id, user_id, sujet, texte, courriel, page, navigateur, langue)
  values (le_id, (select auth.uid()), le_sujet, btrim(le_texte), adresse, left(coalesce(la_page, ''), 300),
          left(coalesce(le_navigateur, ''), 400), case when la_langue = 'en' then 'en' else 'fr' end);
end; $$;
--ms comment : Takes back every right from everybody: ecrire_a_sonaa()
revoke all on function public.ecrire_a_sonaa(uuid, text, text, text, text, text, text) from public;
--ms comment : Gives the right to call to visitors and members: ecrire_a_sonaa()
grant execute on function public.ecrire_a_sonaa(uuid, text, text, text, text, text, text) to anon, authenticated;

-- ═══ UN COURRIEL A MIKA ═══ quarante par jour au plus, le reste attend dans
-- l'admin. Un courriel qui ne part pas ne bloque jamais le message.
--ms comment : Function: warns the owner of a new message from the site
create or replace function public.notifier_message()
returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.messages_site m where m.recu_le > now() - interval '1 day') > 40 then
    return new;
  end if;
  perform public.notifier_mika(
    case when new.sujet like 'studio-%' then 'Sonaa Studio : ' else 'SONAA : ' end || 'message du site, ' || replace(new.sujet, 'studio-', ''),
    left(new.texte, 4000) || E'\n\n'
      || 'Pour repondre : ' || coalesce(new.courriel, '(pas d''adresse laissee)') || E'\n'
      || 'Page : ' || new.page || E'\n'
      || 'Navigateur : ' || new.navigateur || E'\n\n'
      || 'Tous les messages : https://sonaa.ca/#/admin/retours'
  );
  return new;
end; $$;
--ms comment : Takes back every right from everybody, visitors and members: notifier_message()
revoke all on function public.notifier_message() from public, anon, authenticated;
--ms comment : Removes the old trigger notifier_message
drop trigger if exists notifier_message on public.messages_site;
--ms comment : Trigger: after each insert in messages_site, warns the owner of a new message
create trigger notifier_message
  after insert on public.messages_site
  for each row execute function public.notifier_message();

-- LES BOGUES ENVOYES DEPUIS LE LOGICIEL n'ecrivaient a personne : il fallait
-- aller voir l'admin. Ils font le meme courriel.
--ms comment : Function: warns the owner of a bug or a wish sent from the app
create or replace function public.notifier_retour_studio()
returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : email address
  adresse text;
begin
  if (select count(*) from public.studio_retours r where r.recu_le > now() - interval '1 day') > 40 then
    return new;
  end if;
  select u.email into adresse from auth.users u where u.id = new.user_id;
  perform public.notifier_mika(
    'Sonaa Studio : ' || case when new.genre = 'bogue' then 'un bogue' else 'une demande' end || ', version ' || new.version,
    left(new.texte, 4000) || E'\n\n'
      || 'Pour repondre : ' || coalesce(adresse, '?') || E'\n'
      || 'Ordinateur : ' || new.systeme || E'\n\n'
      || 'Tous les messages : https://sonaa.ca/#/admin/retours'
  );
  return new;
end; $$;
--ms comment : Takes back every right from everybody, visitors and members: notifier_retour_studio()
revoke all on function public.notifier_retour_studio() from public, anon, authenticated;
--ms comment : Removes the old trigger notifier_retour_studio
drop trigger if exists notifier_retour_studio on public.studio_retours;
--ms comment : Trigger: after each insert in studio_retours, warns the owner of a bug or a wish
create trigger notifier_retour_studio
  after insert on public.studio_retours
  for each row execute function public.notifier_retour_studio();

-- ═══ LA LISTE, POUR LA MODERATION ═══ zero ligne a tout autre appelant
--ms comment : Function: messages from the site, for the admin page
create or replace function public.admin_messages()
returns table (id uuid, sujet text, texte text, courriel text, page text, navigateur text, langue text, recu_le timestamptz, regle_le timestamptz)
language sql stable security definer set search_path = '' as $$
  select m.id, m.sujet, m.texte, m.courriel, m.page, m.navigateur, m.langue, m.recu_le, m.regle_le
    from public.messages_site m
   where public.is_moderator()
   order by (m.regle_le is not null), m.recu_le desc
   limit 1000;
$$;
--ms comment : Takes back every right from everybody, visitors: admin_messages()
revoke all on function public.admin_messages() from public, anon;
--ms comment : Gives the right to call to members: admin_messages()
grant execute on function public.admin_messages() to authenticated;

--ms comment : Function: marks a message as done, or opens it again; le_id = id of the row, regle = true when done
create or replace function public.admin_message_regler(le_id uuid, regle boolean)
returns void
language sql security definer set search_path = '' as $$
  update public.messages_site set regle_le = case when regle then now() end
   where id = le_id and public.is_moderator();
$$;
--ms comment : Takes back every right from everybody, visitors: admin_message_regler()
revoke all on function public.admin_message_regler(uuid, boolean) from public, anon;
--ms comment : Gives the right to call to members: admin_message_regler()
grant execute on function public.admin_message_regler(uuid, boolean) to authenticated;
