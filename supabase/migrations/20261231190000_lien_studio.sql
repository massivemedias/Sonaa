-- LE LIEN PAR COURRIEL, APRES L'OUVERTURE (31 decembre 2026). Voir
-- docs/adr/ADR-160-le-lien-apres-l-ouverture.md et supabase/functions/studio-lien.
--
-- Le courriel de sortie ne part qu'une fois, au clic de Mika. Qui s'inscrit
-- ensuite depuis un telephone attendait un lien que rien n'envoyait.
--
-- UN SEUL PAR ADRESSE, et 80 par jour : le compte Resend en permet 100, et les
-- avis a Mika passent par le meme. Seule la fonction studio-lien appelle ici.

--ms comment : When the download links were emailed to this person, null when they were not
alter table public.studio_attente add column if not exists lien_le timestamptz;

--ms comment : Function: books the one email of links for an address; adresse = email. Gives back what to do, the two files and the secret to leave the list
create or replace function public.prendre_lien_studio(adresse text)
returns table (suite text, mac text, windows text, jeton uuid)
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : address once cleaned
  a text := lower(btrim(coalesce(adresse, '')));
  --ms comment : where the release stands
  s public.studio_sortie%rowtype;
  --ms comment : secret of this person, null when no email is due
  j uuid;
begin
  -- un appel a la fois, sinon deux passeraient ensemble la limite du jour
  perform pg_advisory_xact_lock(hashtext('prendre_lien_studio'));
  select * into s from public.studio_sortie where id = 1;
  if s.ouverte_le is null then
    return query select 'ferme'::text, null::text, null::text, null::uuid;
    return;
  end if;
  if (select count(*) from public.studio_attente x where x.lien_le > now() - interval '1 day') >= 80 then
    return query select 'plein'::text, null::text, null::text, null::uuid;
    return;
  end if;
  update public.studio_attente x set lien_le = now()
   where x.courriel = a and x.arrete_le is null and x.lien_le is null
  returning x.jeton into j;
  -- deja envoye, ou pas sur la liste : la meme reponse, qui n'apprend rien
  if j is null then
    return query select 'rien'::text, null::text, null::text, null::uuid;
    return;
  end if;
  return query select 'envoyer'::text, s.mac, s.windows, j;
end; $$;
--ms comment : Takes back every right from everybody, visitors and members: prendre_lien_studio()
revoke all on function public.prendre_lien_studio(text) from public, anon, authenticated;
--ms comment : Gives the right to call to the function studio-lien only
grant execute on function public.prendre_lien_studio(text) to service_role;

--ms comment : Function: gives the booking back when the email could not leave; le_jeton = secret of the person
create or replace function public.rendre_lien_studio(le_jeton uuid)
returns void
language sql security definer set search_path = '' as $$
  update public.studio_attente set lien_le = null where jeton = le_jeton;
$$;
--ms comment : Takes back every right from everybody, visitors and members: rendre_lien_studio()
revoke all on function public.rendre_lien_studio(uuid) from public, anon, authenticated;
--ms comment : Gives the right to call to the function studio-lien only
grant execute on function public.rendre_lien_studio(uuid) to service_role;
