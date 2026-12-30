-- LA VENTE DE SONAA STUDIO (30 decembre 2026). Voir
-- docs/adr/ADR-151-vendre-sonaa-studio.md et src/lib/licence-studio.ts.
--
-- Mika : « va falloir trouver un moyen pour que mon logiciel ne se fasse pas
-- pirater ou distribuer dans tous les sens », puis « code le tout ».
--
-- TOUT ARRIVE FERME. Aucun prix n'est ecrit ici : c'est a Mika de le mettre
-- dans l'admin, et la base refuse d'ouvrir la vente tant qu'il n'y en a pas.
-- PERSONNE NE LIT NI N'ECRIT LES TABLES, sauf la fonction studio-licence, qui
-- signe les licences avec une cle que personne n'a jamais vue.

--ms comment : Table: the one row that rules the sale
create table if not exists public.studio_vente (
  --ms comment : always 1, so that there is only one row
  id smallint primary key default 1 check (id = 1),
  --ms comment : true when people can buy
  ouverte boolean not null default false,
  --ms comment : normal price in cents, empty until Mika decides
  prix_cents integer check (prix_cents between 100 and 100000),
  --ms comment : currency of the price
  devise text not null default 'usd' check (devise in ('usd', 'cad')),
  --ms comment : length of the free trial, in days
  essai_jours integer not null default 14 check (essai_jours between 1 and 90),
  --ms comment : number of computers for one licence
  postes_max integer not null default 3 check (postes_max between 1 and 20),
  constraint studio_vente_prix check (not ouverte or prix_cents is not null)
);
--ms comment : The one row, closed and without a price
insert into public.studio_vente (id) values (1) on conflict (id) do nothing;

--ms comment : First day of each beta tester: only those who came before the end pay half the price
alter table public.studio_beta_gens add column if not exists depuis timestamptz not null default now();

--ms comment : Table: who owns the app
create table if not exists public.studio_licences (
  --ms comment : account concerned
  user_id uuid primary key references auth.users (id) on delete cascade,
  --ms comment : bought or given
  genre text not null check (genre in ('achat', 'cadeau')),
  --ms comment : date it was bought or given
  le timestamptz not null default now(),
  --ms comment : date it was taken back, after a refund for example
  retiree_le timestamptz
);
--ms comment : Table: payments started and finished
create table if not exists public.studio_achats (
  --ms comment : unique number
  id uuid primary key default gen_random_uuid(),
  --ms comment : account that buys; the payment stays if the account goes away
  user_id uuid references auth.users (id) on delete set null,
  --ms comment : price asked, in cents
  prix_cents integer not null,
  --ms comment : currency of the price
  devise text not null,
  --ms comment : Stripe payment page
  session text unique,
  --ms comment : date the payment was started
  cree_le timestamptz not null default now(),
  --ms comment : date it was paid
  payee_le timestamptz
);
--ms comment : Finds quickly the payments of one account
create index if not exists studio_achats_user on public.studio_achats (user_id);
--ms comment : Table: free trials
create table if not exists public.studio_essais (
  --ms comment : account concerned
  user_id uuid primary key references auth.users (id) on delete cascade,
  --ms comment : fingerprint of the computer where it started
  poste text not null,
  --ms comment : first day
  debut timestamptz not null default now()
);
--ms comment : Finds quickly the trials of one computer
create index if not exists studio_essais_poste on public.studio_essais (poste);
--ms comment : Table: computers of each owner
create table if not exists public.studio_postes (
  --ms comment : account concerned
  user_id uuid not null references auth.users (id) on delete cascade,
  --ms comment : fingerprint of the computer
  poste text not null,
  --ms comment : kind of computer, such as Mac or Windows
  nom text not null default '',
  --ms comment : last time the app asked from there
  vu_le timestamptz not null default now(),
  primary key (user_id, poste)
);
--ms comment : Table: the key that signs the licences, made by the function studio-licence itself
create table if not exists public.studio_cles (
  --ms comment : always 1, so that there is only one key
  id smallint primary key default 1 check (id = 1),
  --ms comment : both halves of the key
  cle jsonb not null
);

--ms comment : Locks studio_vente: only the functions below open it
alter table public.studio_vente enable row level security;
--ms comment : Locks studio_licences: only the functions below open it
alter table public.studio_licences enable row level security;
--ms comment : Locks studio_achats: only the functions below open it
alter table public.studio_achats enable row level security;
--ms comment : Locks studio_essais: only the functions below open it
alter table public.studio_essais enable row level security;
--ms comment : Locks studio_postes: only the functions below open it
alter table public.studio_postes enable row level security;
--ms comment : Locks studio_cles: only our own server reads it
alter table public.studio_cles enable row level security;
--ms comment : Takes back every right from everybody, visitors and members: the six tables
revoke all on table public.studio_vente, public.studio_licences, public.studio_achats, public.studio_essais, public.studio_postes, public.studio_cles from public, anon, authenticated;
--ms comment : Gives our own server the right to read and create the key
grant select, insert on table public.studio_cles to service_role;

-- ═══ LE LOGICIEL ═══ Il passe par la fonction studio-licence, qui a verifie
-- le compte. L'essai suit l'ordinateur autant que le compte : un deuxieme
-- compte sur le meme ordinateur reprend l'essai du premier.
--ms comment : Function: what an account may do on a computer; la_personne = account, le_poste = fingerprint of the computer, le_nom = kind of computer
create or replace function public.licence_studio(la_personne uuid, le_poste text, le_nom text)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : rules of the sale
  v public.studio_vente;
  --ms comment : licence of the account
  l public.studio_licences;
  --ms comment : first day of the trial
  depart timestamptz;
  --ms comment : end of the trial
  terme timestamptz;
begin
  if le_poste !~ '^[A-Za-z0-9_-]{20,64}$' then
    raise exception 'poste' using errcode = '22023';
  end if;
  /* deux ordinateurs qui demandent en meme temps passent l'un apres l'autre */
  perform pg_advisory_xact_lock(hashtextextended(la_personne::text, 151));
  select * into v from public.studio_vente where id = 1;
  select * into l from public.studio_licences where user_id = la_personne and retiree_le is null;
  if found then
    update public.studio_postes set vu_le = now(), nom = left(coalesce(le_nom, ''), 40) where user_id = la_personne and poste = le_poste;
    if not found then
      if (select count(*) from public.studio_postes p where p.user_id = la_personne) >= v.postes_max then
        return jsonb_build_object('etat', 'trop', 'postes', v.postes_max);
      end if;
      insert into public.studio_postes (user_id, poste, nom) values (la_personne, le_poste, left(coalesce(le_nom, ''), 40));
    end if;
    return jsonb_build_object('etat', l.genre);
  end if;
  select min(e.debut) into depart from public.studio_essais e where e.user_id = la_personne or e.poste = le_poste;
  depart := coalesce(depart, now());
  insert into public.studio_essais (user_id, poste, debut) values (la_personne, le_poste, depart) on conflict (user_id) do nothing;
  terme := depart + make_interval(days => v.essai_jours);
  return jsonb_build_object('etat', case when terme > now() then 'essai' else 'finie' end, 'terme', (extract(epoch from terme) * 1000)::bigint);
end; $$;
--ms comment : Takes back every right from everybody, visitors and members: licence_studio()
revoke all on function public.licence_studio(uuid, text, text) from public, anon, authenticated;
--ms comment : Gives the right to call to our own server: licence_studio()
grant execute on function public.licence_studio(uuid, text, text) to service_role;

-- ═══ LE MEMBRE ═══
--ms comment : Function: price for one account, half for those who opened the beta before its end; la_personne = account
create or replace function public.prix_studio(la_personne uuid)
returns integer
language sql stable security definer set search_path = '' as $$
  select case when exists (select 1 from public.studio_beta_gens g join public.studio_beta b on b.id = 1 where g.user_id = la_personne and g.coupe_le is null and g.depuis < b.fin)
              then (v.prix_cents + 1) / 2 else v.prix_cents end
    from public.studio_vente v where v.id = 1 and v.ouverte;
$$;
--ms comment : Takes back every right from everybody, visitors and members: prix_studio()
revoke all on function public.prix_studio(uuid) from public, anon, authenticated;

--ms comment : Function: what the page shows, sale, own price, licence, trial and computers
create or replace function public.ma_licence_studio()
returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'ouverte', v.ouverte,
    'prix', case when v.ouverte then v.prix_cents end,
    'mon_prix', case when auth.uid() is not null then public.prix_studio(auth.uid()) end,
    'devise', v.devise,
    'essai_jours', v.essai_jours,
    'postes_max', v.postes_max,
    'genre', (select l.genre from public.studio_licences l where l.user_id = auth.uid() and l.retiree_le is null),
    'essai_fin', (select e.debut + make_interval(days => v.essai_jours) from public.studio_essais e where e.user_id = auth.uid()),
    'postes', coalesce((select jsonb_agg(jsonb_build_object('poste', p.poste, 'nom', p.nom, 'vu_le', p.vu_le) order by p.vu_le desc) from public.studio_postes p where p.user_id = auth.uid()), '[]'::jsonb),
    'en_attente', coalesce((select jsonb_agg(a.session order by a.cree_le desc) from public.studio_achats a where a.user_id = auth.uid() and a.payee_le is null and a.session is not null and a.cree_le > now() - interval '7 days'), '[]'::jsonb))
    from public.studio_vente v where v.id = 1;
$$;
--ms comment : Function: frees a place among the computers of the caller; le_poste = fingerprint of the computer
create or replace function public.retirer_poste_studio(le_poste text)
returns void
language sql security definer set search_path = '' as $$
  delete from public.studio_postes p where p.user_id = auth.uid() and p.poste = le_poste;
$$;
--ms comment : Function: starts a purchase for the caller, at the price of the day
create or replace function public.preparer_achat_studio()
returns table (id uuid, prix_cents integer, devise text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  --ms comment : account of the caller
  moi uuid := (select auth.uid());
  --ms comment : price for this account
  prix integer;
begin
  if moi is null then
    raise exception 'connexion' using errcode = '42501';
  end if;
  prix := public.prix_studio(moi);
  if prix is null then
    raise exception 'vente fermee' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.studio_licences l where l.user_id = moi and l.retiree_le is null) then
    raise exception 'deja a toi' using errcode = 'P0001';
  end if;
  if (select count(*) from public.studio_achats a where a.user_id = moi and a.cree_le > now() - interval '1 hour') >= 10 then
    raise exception 'trop de demandes' using errcode = 'P0001';
  end if;
  return query
  insert into public.studio_achats (user_id, prix_cents, devise)
  select moi, prix, v.devise from public.studio_vente v where v.id = 1
  returning studio_achats.id, studio_achats.prix_cents, studio_achats.devise;
end; $$;
--ms comment : Takes back every right from everybody, visitors: retirer_poste_studio() and preparer_achat_studio()
revoke all on function public.retirer_poste_studio(text), public.preparer_achat_studio() from public, anon;
--ms comment : Gives the right to call to members: retirer_poste_studio() and preparer_achat_studio()
grant execute on function public.retirer_poste_studio(text), public.preparer_achat_studio() to authenticated;
--ms comment : Takes back every right from everybody: ma_licence_studio()
revoke all on function public.ma_licence_studio() from public;
--ms comment : Gives the right to call to visitors and members: ma_licence_studio()
grant execute on function public.ma_licence_studio() to anon, authenticated;

-- ═══ LA PASSERELLE ═══ Seule la passerelle a la cle Stripe : elle seule peut
-- dire qu'un paiement est regle.
--ms comment : Function: links the Stripe payment page to a purchase; secret = password of our own server, achat = purchase, la_session = Stripe payment page
create or replace function public.noter_session_studio(secret text, achat uuid, la_session text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.secret_de_la_passerelle(secret) then
    raise exception 'secret refuse' using errcode = 'insufficient_privilege';
  end if;
  update public.studio_achats a set session = la_session where a.id = achat and a.payee_le is null;
end; $$;
--ms comment : Function: records a payment and gives the licence, true the first time; secret = password of our own server, la_session = Stripe payment page, paye = amount really paid, in cents, la_devise = its currency
create or replace function public.payer_achat_studio(secret text, la_session text, paye integer, la_devise text)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : account that paid
  acheteur uuid;
begin
  if not public.secret_de_la_passerelle(secret) then
    raise exception 'secret refuse' using errcode = 'insufficient_privilege';
  end if;
  update public.studio_achats a set payee_le = now()
   where a.session = la_session and a.payee_le is null and paye >= a.prix_cents and la_devise = a.devise
  returning a.user_id into acheteur;
  if acheteur is null then
    return false;
  end if;
  insert into public.studio_licences (user_id, genre) values (acheteur, 'achat')
  on conflict (user_id) do update set genre = 'achat', le = now(), retiree_le = null;
  return true;
end; $$;
--ms comment : Takes back every right from everybody: noter_session_studio() and payer_achat_studio()
revoke all on function public.noter_session_studio(text, uuid, text), public.payer_achat_studio(text, text, integer, text) from public;
--ms comment : Gives the right to call to visitors and members, who are refused without the password of our own server
grant execute on function public.noter_session_studio(text, uuid, text), public.payer_achat_studio(text, text, integer, text) to anon, authenticated;

-- ═══ LA MODERATION ═══ rien a tout autre appelant
--ms comment : Function: rules of the sale, for the admin page
create or replace function public.admin_vente_studio()
returns setof public.studio_vente
language sql stable security definer set search_path = '' as $$
  select * from public.studio_vente where public.is_moderator();
$$;
--ms comment : Function: changes the rules of the sale; same names as the columns, with le_, la_ or les_ in front
create or replace function public.admin_vente_studio_regler(est_ouverte boolean, le_prix_cents integer, la_devise text, les_essai_jours integer, les_postes_max integer)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(public.is_moderator(), false) then
    raise exception 'moderation' using errcode = '42501';
  end if;
  update public.studio_vente set ouverte = est_ouverte, prix_cents = le_prix_cents, devise = la_devise, essai_jours = les_essai_jours, postes_max = les_postes_max where id = 1;
end; $$;
--ms comment : Function: everybody who owns the app, for the admin page
create or replace function public.admin_licences_studio()
returns table (user_id uuid, courriel text, genre text, le timestamptz, retiree_le timestamptz, postes bigint, paye integer, devise text)
language sql stable security definer set search_path = '' as $$
  select l.user_id, u.email::text, l.genre, l.le, l.retiree_le,
         (select count(*) from public.studio_postes p where p.user_id = l.user_id),
         a.prix_cents, a.devise
    from public.studio_licences l
    join auth.users u on u.id = l.user_id
    left join lateral (select x.prix_cents, x.devise from public.studio_achats x where x.user_id = l.user_id and x.payee_le is not null order by x.payee_le desc limit 1) a on true
   where public.is_moderator()
   order by l.le desc
   limit 5000;
$$;
--ms comment : Function: gives the app for life, or takes it back; la_personne = account, donnee = true to give it
create or replace function public.admin_licence_studio(la_personne uuid, donnee boolean)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not coalesce(public.is_moderator(), false) then
    raise exception 'moderation' using errcode = '42501';
  end if;
  if donnee then
    /* quelqu'un qui a paye garde son achat */
    insert into public.studio_licences (user_id, genre) values (la_personne, 'cadeau')
    on conflict (user_id) do update set retiree_le = null;
  else
    update public.studio_licences set retiree_le = now() where user_id = la_personne and retiree_le is null;
  end if;
end; $$;
--ms comment : Takes back every right from everybody, visitors: the four admin functions
revoke all on function public.admin_vente_studio(), public.admin_vente_studio_regler(boolean, integer, text, integer, integer),
  public.admin_licences_studio(), public.admin_licence_studio(uuid, boolean) from public, anon;
--ms comment : Gives the right to call to members, who get nothing unless they are moderators
grant execute on function public.admin_vente_studio(), public.admin_vente_studio_regler(boolean, integer, text, integer, integer),
  public.admin_licences_studio(), public.admin_licence_studio(uuid, boolean) to authenticated;

--ms comment : Note kept in the database about the table studio_vente
comment on table public.studio_vente is 'La vente de Sonaa Studio : ouverte ou non, prix, essai, ordinateurs. Aucun droit de table.';
--ms comment : Note kept in the database about the table studio_licences
comment on table public.studio_licences is 'Qui a Sonaa Studio pour toujours : achat ou cadeau. Aucun droit de table.';
--ms comment : Note kept in the database about the table studio_cles
comment on table public.studio_cles is 'La cle qui signe les licences, faite par la fonction studio-licence. Personne ne la lit.';
