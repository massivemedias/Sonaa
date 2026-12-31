-- LES AVIS A MIKA PARTENT PAR RESEND (31 decembre 2026). Voir
-- docs/adr/ADR-154-ecrire-a-sonaa.md et supabase/functions/prevenir-mika.
--
-- Mika, a « brancher les avis sur Resend » : « Oui ». L'envoi de Cloudflare
-- repond 502 depuis toujours pour sonaa.ca : ni inscription, ni set, ni message
-- ne l'a jamais prevenu. Meme secret du coffre (« sonaa_notifier ») qu'avant.

--ms comment : Table: how many notices left each day
create table if not exists public.avis_du_jour (
  --ms comment : day, in universal time like the quota of Resend
  jour date primary key,
  --ms comment : number of notices sent that day
  combien integer not null default 0
);
--ms comment : Locks avis_du_jour: only the functions below use it
alter table public.avis_du_jour enable row level security;
--ms comment : Takes back every right from everybody, visitors and members: avis_du_jour
revoke all on table public.avis_du_jour from public, anon, authenticated;
--ms comment : Note kept in the database about the table avis_du_jour
comment on table public.avis_du_jour is 'Combien d''avis sont partis a Mika chaque jour. Aucun droit de table.';

--ms comment : Function: true when the caller of prevenir-mika knows our password; le_secret = password received
create or replace function public.secret_des_avis(le_secret text)
returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select s.decrypted_secret = le_secret from vault.decrypted_secrets s where s.name = 'sonaa_notifier' limit 1), false);
$$;
--ms comment : Takes back every right from everybody, visitors and members: secret_des_avis()
revoke all on function public.secret_des_avis(text) from public, anon, authenticated;
--ms comment : Gives the right to call to our own functions only: secret_des_avis()
grant execute on function public.secret_des_avis(text) to service_role;

-- Resend donne cent courriels par jour : les avis s'arretent a soixante, pour ne
-- jamais prendre la place d'un courriel destine a quelqu'un d'autre.
--ms comment : Function: sends an email to the site owner, and answering it writes to someone; sujet = subject, texte = text, reponse = address to answer to, null for none
create or replace function public.notifier_mika_de(sujet text, texte text, reponse text)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : password of our own server
  secret text;
  --ms comment : number of notices of the day, this one included
  rang integer;
begin
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'sonaa_notifier' limit 1;
  if secret is null then return; end if;
  insert into public.avis_du_jour as a (jour, combien) values ((now() at time zone 'utc')::date, 1)
  on conflict (jour) do update set combien = a.combien + 1
  returning a.combien into rang;
  if rang > 60 then return; end if;
  perform net.http_post(
    url := 'https://pqgapyfqkjzvwkulxnhv.supabase.co/functions/v1/prevenir-mika',
    headers := jsonb_build_object('content-type', 'application/json', 'x-sonaa-secret', secret),
    body := jsonb_build_object(
      'sujet', sujet,
      'texte', texte || case when rang = 60 then E'\n\n' || 'C''est le soixantieme avis du jour : les suivants attendent dans l''admin.' else '' end,
      'reponse', reponse),
    timeout_milliseconds := 15000
  );
exception when others then
  -- un courriel qui ne part pas ne doit jamais empecher une inscription ni un message
  null;
end; $$;
--ms comment : Takes back every right from everybody, visitors and members: notifier_mika_de()
revoke all on function public.notifier_mika_de(text, text, text) from public, anon, authenticated;

--ms comment : Function: sends an email to the site owner; sujet = subject of the email, texte = text
create or replace function public.notifier_mika(sujet text, texte text)
returns void
language sql security definer set search_path = '' as $$
  select public.notifier_mika_de(sujet, texte, null);
$$;
--ms comment : Takes back every right from everybody, visitors and members: notifier_mika()
revoke all on function public.notifier_mika(text, text) from public, anon, authenticated;

-- REPONDRE AU COURRIEL REPOND A LA PERSONNE, pour les deux avis qu'on lui doit.
--ms comment : Function: warns the owner of a new message from the site
create or replace function public.notifier_message()
returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.notifier_mika_de(
    case when new.sujet like 'studio-%' then 'Sonaa Studio : ' else 'SONAA : ' end || 'message du site, ' || replace(new.sujet, 'studio-', ''),
    left(new.texte, 4000) || E'\n\n'
      || 'Pour repondre : ' || coalesce(new.courriel, '(pas d''adresse laissee)') || E'\n'
      || 'Page : ' || new.page || E'\n'
      || 'Navigateur : ' || new.navigateur || E'\n\n'
      || 'Tous les messages : https://sonaa.ca/#/admin/retours',
    new.courriel
  );
  return new;
end; $$;
--ms comment : Takes back every right from everybody, visitors and members: notifier_message()
revoke all on function public.notifier_message() from public, anon, authenticated;

--ms comment : Function: warns the owner of a bug or a wish sent from the app
create or replace function public.notifier_retour_studio()
returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : email address
  adresse text;
begin
  select u.email into adresse from auth.users u where u.id = new.user_id;
  perform public.notifier_mika_de(
    'Sonaa Studio : ' || case when new.genre = 'bogue' then 'un bogue' else 'une demande' end || ', version ' || new.version,
    left(new.texte, 4000) || E'\n\n'
      || 'Pour repondre : ' || coalesce(adresse, '?') || E'\n'
      || 'Ordinateur : ' || new.systeme || E'\n\n'
      || 'Tous les messages : https://sonaa.ca/#/admin/retours',
    adresse
  );
  return new;
end; $$;
--ms comment : Takes back every right from everybody, visitors and members: notifier_retour_studio()
revoke all on function public.notifier_retour_studio() from public, anon, authenticated;
