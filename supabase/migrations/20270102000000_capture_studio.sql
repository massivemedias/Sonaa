-- LA CAPTURE JOINTE A UN MESSAGE DE SONAA STUDIO (2 janvier 2027). Voir
-- docs/adr/ADR-147-signaler-un-bogue.md.
--
-- Mika : « il suffit d'ecrire le message et d'envoyer, on peut envoyer une
-- capture d'ecran aussi ». Rien de ce qui existe ne change : une table a part,
-- donc la liste des messages reste legere, et l'app d'avant marche pareil.
--
-- PERSONNE NE LIT NI N'ECRIT LA TABLE : les trois fonctions seulement.

--ms comment : Table: picture sent with a message from Sonaa Studio, one at most
create table if not exists public.studio_captures (
  --ms comment : message it goes with; erased with it
  retour_id uuid primary key references public.studio_retours (id) on delete cascade,
  --ms comment : the JPEG itself
  image bytea not null check (octet_length(image) between 100 and 1500000)
);
--ms comment : Locks studio_captures: only the functions below open it
alter table public.studio_captures enable row level security;
--ms comment : Takes back every right from everybody, visitors and members: studio_captures
revoke all on table public.studio_captures from public, anon, authenticated;
--ms comment : Note kept in the database about the table studio_captures
comment on table public.studio_captures is
  'Captures jointes aux messages de Sonaa Studio. Aucun droit de table : joindre_capture_studio, admin_studio_captures et admin_studio_capture seulement.';

-- ═══ JOINDRE ═══ Son propre message, une fois, une image JPEG.
--ms comment : Function: attaches a picture to a message of the caller; le_id = id of the message, l_image = JPEG in base64
create or replace function public.joindre_capture_studio(le_id uuid, l_image text)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : account of the signed-in member
  moi uuid := (select auth.uid());
  --ms comment : the picture once decoded
  octets bytea;
begin
  if moi is null then
    raise exception 'connexion' using errcode = '42501';
  end if;
  if not exists (select 1 from public.studio_retours r where r.id = le_id and r.user_id = moi) then
    raise exception 'message inconnu' using errcode = '22023';
  end if;
  if l_image is null or length(l_image) > 2100000 then
    raise exception 'image trop lourde' using errcode = '22023';
  end if;
  octets := decode(l_image, 'base64');
  if substring(octets from 1 for 3) <> '\xffd8ff'::bytea then
    raise exception 'pas une image JPEG' using errcode = '22023';
  end if;
  insert into public.studio_captures (retour_id, image) values (le_id, octets)
  on conflict (retour_id) do nothing;
end; $$;
--ms comment : Takes back every right from everybody, visitors: joindre_capture_studio()
revoke all on function public.joindre_capture_studio(uuid, text) from public, anon;
--ms comment : Gives the right to call to members: joindre_capture_studio()
grant execute on function public.joindre_capture_studio(uuid, text) to authenticated;

-- ═══ POUR LA MODERATION ═══ rien a tout autre appelant
--ms comment : Function: ids of the messages that have a picture
create or replace function public.admin_studio_captures()
returns setof uuid
language sql stable security definer set search_path = '' as $$
  select c.retour_id from public.studio_captures c where public.is_moderator();
$$;
--ms comment : Takes back every right from everybody, visitors: admin_studio_captures()
revoke all on function public.admin_studio_captures() from public, anon;
--ms comment : Gives the right to call to members: admin_studio_captures()
grant execute on function public.admin_studio_captures() to authenticated;

--ms comment : Function: the picture of a message, in base64; le_id = id of the message
create or replace function public.admin_studio_capture(le_id uuid)
returns text
language sql stable security definer set search_path = '' as $$
  select translate(encode(c.image, 'base64'), E'\n', '')
    from public.studio_captures c where c.retour_id = le_id and public.is_moderator();
$$;
--ms comment : Takes back every right from everybody, visitors: admin_studio_capture()
revoke all on function public.admin_studio_capture(uuid) from public, anon;
--ms comment : Gives the right to call to members: admin_studio_capture()
grant execute on function public.admin_studio_capture(uuid) to authenticated;

-- L'API relit ses fonctions tout de suite
notify pgrst, 'reload schema';
