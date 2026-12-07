-- LA BILLETTERIE (7 decembre 2026). Voir docs/adr/ADR-129-billetterie.md et
-- src/lib/billetterie.ts.
--
-- Un organisateur branche son propre compte Stripe (Stripe Connect, charges
-- directes) et vend ses billets sur SONAA. L'argent va sur SON compte ; SONAA
-- ne preleve que sa commission, au passage, par `application_fee_amount`.
-- SONAA n'encaisse donc jamais l'argent d'un tiers.
--
-- PERSONNE N'ECRIT ICI PAR L'API PUBLIQUE. Tout passe par la passerelle
-- (worker/src/billetterie.ts), qui presente le secret de la mesure, comme
-- pour la mise en avant (migration 20261027200000). Le visiteur ne lit que
-- ce qu'il faut pour acheter ; le portier ne lit que la liste de SA soiree,
-- avec la cle de scan que l'organisateur lui a donnee.
--
-- LA COMMISSION EST EN BASE, PAS DANS LE CODE : une ligne de tarif, en
-- points de base et en cents canadiens. Elle est calculee au moment de la
-- commande et ecrite sur la commande : un tarif change ne touche jamais une
-- vente passee.

-- ═══ LE TARIF ═══ 2,5 % + 0,35 $ par billet payant, plafonne a 3 $, rien
-- sur un billet gratuit. Jamais plus de la moitie du prix d'un billet.
create table if not exists public.tarif_billetterie (
  id boolean primary key default true check (id),
  pourcentage_pb integer not null check (pourcentage_pb between 0 and 3000),
  fixe integer not null check (fixe between 0 and 1000),
  plafond integer not null check (plafond between 0 and 10000)
);
alter table public.tarif_billetterie enable row level security;
revoke all on public.tarif_billetterie from anon, authenticated;
insert into public.tarif_billetterie (pourcentage_pb, fixe, plafond)
values (250, 35, 300)
on conflict (id) do nothing;

-- ═══ L'ORGANISATEUR ═══ Un membre de SONAA, et son compte Stripe connecte.
-- `pret` recopie `charges_enabled` de Stripe : tant qu'il est faux, rien ne
-- se vend.
create table if not exists public.organisateurs (
  membre uuid primary key references auth.users (id) on delete cascade,
  cree timestamptz not null default now(),
  nom text not null check (char_length(nom) between 1 and 120),
  courriel text not null check (char_length(courriel) between 3 and 200),
  stripe_compte text unique check (stripe_compte is null or stripe_compte ~ '^acct_[A-Za-z0-9]{6,60}$'),
  pret boolean not null default false,
  tps text check (tps is null or char_length(tps) <= 40),
  tvq text check (tvq is null or char_length(tvq) <= 40)
);
alter table public.organisateurs enable row level security;
revoke all on public.organisateurs from anon, authenticated;

-- ═══ L'EVENEMENT EN VENTE ═══ Rattache, quand on le connait, a la soiree du
-- calendrier (`soiree_id`, le meme identifiant que la mise en avant).
create table if not exists public.evenements_billetterie (
  id uuid primary key default gen_random_uuid(),
  cree timestamptz not null default now(),
  organisateur uuid not null references public.organisateurs (membre) on delete cascade,
  soiree_id text check (soiree_id is null or char_length(soiree_id) between 1 and 120),
  titre text not null check (char_length(titre) between 1 and 200),
  ville text not null check (ville ~ '^[a-z0-9-]{2,60}$'),
  lieu text not null check (char_length(lieu) between 1 and 200),
  adresse text check (adresse is null or char_length(adresse) <= 300),
  debut timestamptz not null,
  description text check (description is null or char_length(description) <= 4000),
  statut text not null default 'brouillon' check (statut in ('brouillon', 'en_vente', 'termine', 'annule')),
  -- La cle que l'organisateur donne a ses portiers : elle ouvre la liste et
  -- le scan de CETTE soiree, et rien d'autre. Changee d'un bouton.
  cle_scan text not null default encode(extensions.gen_random_bytes(12), 'hex')
);
create index if not exists evenements_billetterie_org_idx on public.evenements_billetterie (organisateur, debut desc);
create index if not exists evenements_billetterie_soiree_idx on public.evenements_billetterie (soiree_id) where soiree_id is not null;
alter table public.evenements_billetterie enable row level security;
revoke all on public.evenements_billetterie from anon, authenticated;

-- ═══ LES TYPES DE BILLETS ═══ Prix TOUT INCLUS, en cents : c'est le prix
-- affiche et le prix paye (Loi sur la protection du consommateur, art. 224).
create table if not exists public.types_billets (
  id uuid primary key default gen_random_uuid(),
  evenement uuid not null references public.evenements_billetterie (id) on delete cascade,
  nom text not null check (char_length(nom) between 1 and 80),
  prix integer not null check (prix between 0 and 500000),
  quantite integer not null check (quantite between 0 and 100000),
  vendus integer not null default 0 check (vendus >= 0),
  fin_vente timestamptz,
  ordre integer not null default 0,
  actif boolean not null default true
);
create index if not exists types_billets_evenement_idx on public.types_billets (evenement, ordre);
alter table public.types_billets enable row level security;
revoke all on public.types_billets from anon, authenticated;

-- ═══ LA COMMANDE ═══ Une commande = une soiree = un seul vendeur : c'est ce
-- qui permet la charge directe sur le compte de l'organisateur.
create table if not exists public.commandes_billets (
  id uuid primary key default gen_random_uuid(),
  cree timestamptz not null default now(),
  evenement uuid not null references public.evenements_billetterie (id) on delete restrict,
  lignes jsonb not null,
  nom text not null check (char_length(nom) between 1 and 120),
  courriel text not null check (char_length(courriel) between 3 and 200),
  langue text not null default 'fr' check (langue in ('fr', 'en')),
  montant integer not null check (montant >= 0),
  commission integer not null check (commission >= 0),
  statut text not null default 'ouverte' check (statut in ('ouverte', 'payee', 'remboursee', 'expiree')),
  stripe_session text unique check (stripe_session is null or char_length(stripe_session) <= 200),
  payee timestamptz
);
create index if not exists commandes_billets_evenement_idx on public.commandes_billets (evenement, statut);
alter table public.commandes_billets enable row level security;
revoke all on public.commandes_billets from anon, authenticated;

-- ═══ LE BILLET ═══ Son code est 96 bits au hasard : impossible a deviner, il
-- vaut a la fois de lien vers le billet et de contenu du code QR.
create table if not exists public.billets (
  code text primary key default encode(extensions.gen_random_bytes(12), 'hex'),
  commande uuid not null references public.commandes_billets (id) on delete cascade,
  type uuid not null references public.types_billets (id) on delete restrict,
  evenement uuid not null references public.evenements_billetterie (id) on delete cascade,
  statut text not null default 'valide' check (statut in ('valide', 'annule')),
  scanne timestamptz,
  scanne_par text check (scanne_par is null or char_length(scanne_par) <= 60)
);
create index if not exists billets_evenement_idx on public.billets (evenement);
alter table public.billets enable row level security;
revoke all on public.billets from anon, authenticated;

-- ═══ OUTILS INTERNES ═══
create or replace function public.bil_garde(secret text)
returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.secret_de_la_passerelle(secret) then
    raise exception 'secret refuse' using errcode = 'insufficient_privilege';
  end if;
end; $$;
revoke all on function public.bil_garde(text) from public, anon, authenticated;

-- La commission d'un billet, au tarif du jour.
create or replace function public.bil_commission(prix integer)
returns integer
language sql stable security definer set search_path = '' as $$
  select case when prix <= 0 then 0
         else least(t.plafond, prix / 2, round(prix * t.pourcentage_pb / 10000.0)::integer + t.fixe) end
    from public.tarif_billetterie t;
$$;
revoke all on function public.bil_commission(integer) from public, anon, authenticated;

-- Les places encore libres d'un type : la quantite, moins les vendus, moins
-- ce que retiennent les commandes ouvertes depuis moins de 35 minutes (la
-- session Stripe expire a 30).
create or replace function public.bil_restant(t uuid)
returns integer
language sql stable security definer set search_path = '' as $$
  select greatest(0, tb.quantite - tb.vendus - coalesce((
    select sum((l->>'quantite')::integer)
      from public.commandes_billets c, jsonb_array_elements(c.lignes) l
     where c.evenement = tb.evenement and c.statut = 'ouverte'
       and c.cree > now() - interval '35 minutes' and (l->>'type')::uuid = tb.id
  ), 0))::integer
    from public.types_billets tb where tb.id = t;
$$;
revoke all on function public.bil_restant(uuid) from public, anon, authenticated;

-- ═══ L'ORGANISATEUR, par la passerelle ═══
create or replace function public.bil_organisateur(secret text, membre uuid)
returns setof public.organisateurs
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  return query select * from public.organisateurs o where o.membre = bil_organisateur.membre;
end; $$;
revoke all on function public.bil_organisateur(text, uuid) from public;
grant execute on function public.bil_organisateur(text, uuid) to anon, authenticated;

create or replace function public.bil_noter_organisateur(
  secret text, membre uuid, nom text, courriel text, stripe_compte text, pret boolean, tps text, tvq text
)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  insert into public.organisateurs as o (membre, nom, courriel, stripe_compte, pret, tps, tvq)
  values (membre, left(trim(nom), 120), lower(trim(courriel)), stripe_compte, coalesce(pret, false),
          nullif(left(trim(coalesce(tps, '')), 40), ''), nullif(left(trim(coalesce(tvq, '')), 40), ''))
  on conflict on constraint organisateurs_pkey do update
    set nom = excluded.nom,
        courriel = excluded.courriel,
        stripe_compte = coalesce(excluded.stripe_compte, o.stripe_compte),
        pret = excluded.pret,
        tps = excluded.tps,
        tvq = excluded.tvq;
end; $$;
revoke all on function public.bil_noter_organisateur(text, uuid, text, text, text, boolean, text, text) from public;
grant execute on function public.bil_noter_organisateur(text, uuid, text, text, text, boolean, text, text) to anon, authenticated;

-- ═══ CREER OU MODIFIER UN EVENEMENT ET SES TYPES ═══ `e` porte id (absent
-- pour un nouvel evenement), soiree_id, titre, ville, lieu, adresse, debut,
-- description, statut et types [{id?, nom, prix, quantite, fin_vente}].
-- Un type deja vendu ne disparait jamais : retire de la liste, il passe
-- inactif. Une quantite ne descend jamais sous ce qui est vendu.
create or replace function public.bil_enregistrer_evenement(secret text, membre uuid, e jsonb)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  ev uuid := nullif(e->>'id', '')::uuid;
  t jsonb;
  gardes uuid[] := '{}';
  tid uuid;
  rang integer := 0;
begin
  perform public.bil_garde(secret);
  if not exists (select 1 from public.organisateurs o where o.membre = bil_enregistrer_evenement.membre) then
    raise exception 'organisateur inconnu' using errcode = 'check_violation';
  end if;
  if jsonb_typeof(e->'types') <> 'array' or jsonb_array_length(e->'types') > 12 then
    raise exception 'types invalides' using errcode = 'check_violation';
  end if;
  if ev is null then
    insert into public.evenements_billetterie (organisateur, soiree_id, titre, ville, lieu, adresse, debut, description, statut)
    values (membre, nullif(left(trim(coalesce(e->>'soiree_id', '')), 120), ''), left(trim(e->>'titre'), 200), e->>'ville',
            left(trim(e->>'lieu'), 200), nullif(left(trim(coalesce(e->>'adresse', '')), 300), ''), (e->>'debut')::timestamptz,
            nullif(left(trim(coalesce(e->>'description', '')), 4000), ''), coalesce(e->>'statut', 'brouillon'))
    returning id into ev;
  else
    update public.evenements_billetterie x
       set soiree_id = nullif(left(trim(coalesce(e->>'soiree_id', '')), 120), ''),
           titre = left(trim(e->>'titre'), 200), ville = e->>'ville', lieu = left(trim(e->>'lieu'), 200),
           adresse = nullif(left(trim(coalesce(e->>'adresse', '')), 300), ''), debut = (e->>'debut')::timestamptz,
           description = nullif(left(trim(coalesce(e->>'description', '')), 4000), ''),
           statut = coalesce(e->>'statut', x.statut)
     where x.id = ev and x.organisateur = bil_enregistrer_evenement.membre;
    if not found then
      raise exception 'evenement inconnu' using errcode = 'check_violation';
    end if;
  end if;
  for t in select * from jsonb_array_elements(e->'types') loop
    tid := nullif(t->>'id', '')::uuid;
    if tid is not null and exists (select 1 from public.types_billets tb where tb.id = tid and tb.evenement = ev) then
      update public.types_billets tb
         set nom = left(trim(t->>'nom'), 80), prix = (t->>'prix')::integer,
             quantite = greatest(tb.vendus, (t->>'quantite')::integer),
             fin_vente = nullif(t->>'fin_vente', '')::timestamptz, ordre = rang, actif = true
       where tb.id = tid;
    else
      insert into public.types_billets (evenement, nom, prix, quantite, fin_vente, ordre)
      values (ev, left(trim(t->>'nom'), 80), (t->>'prix')::integer, (t->>'quantite')::integer,
              nullif(t->>'fin_vente', '')::timestamptz, rang)
      returning id into tid;
    end if;
    gardes := gardes || tid;
    rang := rang + 1;
  end loop;
  delete from public.types_billets tb where tb.evenement = ev and not (tb.id = any (gardes)) and tb.vendus = 0
     and not exists (select 1 from public.billets b where b.type = tb.id);
  update public.types_billets tb set actif = false where tb.evenement = ev and not (tb.id = any (gardes));
  return ev;
end; $$;
revoke all on function public.bil_enregistrer_evenement(text, uuid, jsonb) from public;
grant execute on function public.bil_enregistrer_evenement(text, uuid, jsonb) to anon, authenticated;

-- Le tableau de bord : chaque evenement, ses types, et ses chiffres.
create or replace function public.bil_mes_evenements(secret text, membre uuid)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', e.id, 'soiree_id', e.soiree_id, 'titre', e.titre, 'ville', e.ville, 'lieu', e.lieu,
      'adresse', e.adresse, 'debut', e.debut, 'description', e.description, 'statut', e.statut,
      'cle_scan', e.cle_scan,
      'types', coalesce((select jsonb_agg(jsonb_build_object(
          'id', t.id, 'nom', t.nom, 'prix', t.prix, 'quantite', t.quantite, 'vendus', t.vendus,
          'fin_vente', t.fin_vente, 'actif', t.actif) order by t.ordre)
        from public.types_billets t where t.evenement = e.id), '[]'::jsonb),
      'vendus', (select count(*) from public.billets b where b.evenement = e.id and b.statut = 'valide'),
      'entres', (select count(*) from public.billets b where b.evenement = e.id and b.statut = 'valide' and b.scanne is not null),
      'brut', coalesce((select sum(c.montant) from public.commandes_billets c where c.evenement = e.id and c.statut = 'payee'), 0),
      'commission', coalesce((select sum(c.commission) from public.commandes_billets c where c.evenement = e.id and c.statut = 'payee'), 0)
    ) order by e.debut desc)
      from public.evenements_billetterie e where e.organisateur = bil_mes_evenements.membre
  ), '[]'::jsonb);
end; $$;
revoke all on function public.bil_mes_evenements(text, uuid) from public;
grant execute on function public.bil_mes_evenements(text, uuid) to anon, authenticated;

-- Une nouvelle cle de scan, quand un portier ne doit plus entrer.
create or replace function public.bil_nouvelle_cle(secret text, membre uuid, evenement uuid)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  cle text;
begin
  perform public.bil_garde(secret);
  update public.evenements_billetterie e set cle_scan = encode(extensions.gen_random_bytes(12), 'hex')
   where e.id = evenement and e.organisateur = membre
  returning e.cle_scan into cle;
  return cle;
end; $$;
revoke all on function public.bil_nouvelle_cle(text, uuid, uuid) from public;
grant execute on function public.bil_nouvelle_cle(text, uuid, uuid) to anon, authenticated;

-- L'export : une ligne par billet, pour l'organisateur seul.
create or replace function public.bil_export(secret text, membre uuid, evenement uuid)
returns table (code text, type text, prix integer, nom text, courriel text, achete timestamptz, statut text, scanne timestamptz, scanne_par text)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  return query
  select b.code, t.nom, t.prix, c.nom, c.courriel, c.payee, b.statut, b.scanne, b.scanne_par
    from public.billets b
    join public.types_billets t on t.id = b.type
    join public.commandes_billets c on c.id = b.commande
    join public.evenements_billetterie e on e.id = b.evenement
   where b.evenement = bil_export.evenement and e.organisateur = membre
   order by c.payee, c.nom;
end; $$;
revoke all on function public.bil_export(text, uuid, uuid) from public;
grant execute on function public.bil_export(text, uuid, uuid) to anon, authenticated;

-- ═══ CE QUE L'ACHETEUR LIT ═══ Un evenement en vente, par son identifiant
-- ou par la soiree du calendrier. Ni courriel, ni compte Stripe, ni cle.
create or replace function public.bil_evenement_public(evenement uuid default null, soiree text default null)
returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', e.id, 'soiree_id', e.soiree_id, 'titre', e.titre, 'ville', e.ville, 'lieu', e.lieu,
    'adresse', e.adresse, 'debut', e.debut, 'description', e.description, 'organisateur', o.nom,
    'taxes', (o.tps is not null or o.tvq is not null),
    'types', coalesce((select jsonb_agg(jsonb_build_object(
        'id', t.id, 'nom', t.nom, 'prix', t.prix,
        'restant', case when t.fin_vente is not null and t.fin_vente < now() then 0 else public.bil_restant(t.id) end
      ) order by t.ordre)
      from public.types_billets t where t.evenement = e.id and t.actif), '[]'::jsonb))
    from public.evenements_billetterie e
    join public.organisateurs o on o.membre = e.organisateur
   where (e.id = bil_evenement_public.evenement or (bil_evenement_public.evenement is null and e.soiree_id = soiree))
     and e.statut = 'en_vente' and o.pret and e.debut > now() - interval '12 hours'
   order by e.cree desc
   limit 1;
$$;
revoke all on function public.bil_evenement_public(uuid, text) from public;
grant execute on function public.bil_evenement_public(uuid, text) to anon, authenticated;

-- ═══ OUVRIR UNE COMMANDE, par la passerelle ═══ `panier` = [{type,
-- quantite}], dix billets au plus. Rend de quoi ouvrir la session Stripe sur
-- le compte de l'organisateur. Une commande gratuite est payee sur-le-champ.
create or replace function public.bil_ouvrir_commande(secret text, evenement uuid, panier jsonb, nom text, courriel text, langue text)
returns table (id uuid, montant integer, commission integer, stripe_compte text, titre text, lignes jsonb)
language plpgsql security definer set search_path = '' as $$
declare
  ev record;
  l jsonb;
  tb record;
  q integer;
  total integer := 0;
  com integer := 0;
  n integer := 0;
  propres jsonb := '[]'::jsonb;
  cid uuid;
begin
  perform public.bil_garde(secret);
  select e.id, e.titre, o.stripe_compte into ev
    from public.evenements_billetterie e join public.organisateurs o on o.membre = e.organisateur
   where e.id = bil_ouvrir_commande.evenement and e.statut = 'en_vente' and o.pret and e.debut > now() - interval '12 hours';
  if not found then
    raise exception 'evenement ferme' using errcode = 'check_violation';
  end if;
  if (select count(*) from public.commandes_billets c where c.cree > now() - interval '1 minute' and c.courriel = lower(trim(bil_ouvrir_commande.courriel))) >= 5 then
    raise exception 'trop de demandes' using errcode = 'program_limit_exceeded';
  end if;
  if jsonb_typeof(panier) <> 'array' then
    raise exception 'commande illisible' using errcode = 'check_violation';
  end if;
  for l in select * from jsonb_array_elements(panier) loop
    q := (l->>'quantite')::integer;
    if q is null or q < 1 then continue; end if;
    select t.id, t.nom, t.prix, t.fin_vente into tb from public.types_billets t
     where t.id = (l->>'type')::uuid and t.evenement = ev.id and t.actif for update;
    if not found or (tb.fin_vente is not null and tb.fin_vente < now()) then
      raise exception 'billet indisponible' using errcode = 'check_violation';
    end if;
    if public.bil_restant(tb.id) < q then
      raise exception 'complet' using errcode = 'check_violation';
    end if;
    n := n + q;
    total := total + q * tb.prix;
    com := com + q * public.bil_commission(tb.prix);
    propres := propres || jsonb_build_object('type', tb.id, 'nom', tb.nom, 'prix', tb.prix, 'quantite', q);
  end loop;
  if n < 1 or n > 10 then
    raise exception 'quantite refusee' using errcode = 'check_violation';
  end if;
  insert into public.commandes_billets (evenement, lignes, nom, courriel, langue, montant, commission)
  values (ev.id, propres, left(trim(bil_ouvrir_commande.nom), 120), lower(trim(bil_ouvrir_commande.courriel)),
          case when bil_ouvrir_commande.langue = 'en' then 'en' else 'fr' end, total, com)
  returning commandes_billets.id into cid;
  return query select cid, total, com, ev.stripe_compte, ev.titre, propres;
end; $$;
revoke all on function public.bil_ouvrir_commande(text, uuid, jsonb, text, text, text) from public;
grant execute on function public.bil_ouvrir_commande(text, uuid, jsonb, text, text, text) to anon, authenticated;

create or replace function public.bil_noter_session(secret text, commande uuid, session text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  update public.commandes_billets c set stripe_session = session where c.id = commande and c.statut = 'ouverte';
end; $$;
revoke all on function public.bil_noter_session(text, uuid, text) from public;
grant execute on function public.bil_noter_session(text, uuid, text) to anon, authenticated;

-- ═══ PAYER, constate chez Stripe par la passerelle ═══ Par la session
-- (paiement) ou par l'identifiant (commande gratuite, `session` nul et
-- montant nul). Ne rend la commande et ses billets que la PREMIERE fois :
-- le webhook et le retour du navigateur peuvent arriver tous les deux, le
-- courriel ne part qu'une fois.
create or replace function public.bil_payer_commande(secret text, session text, paye integer, commande uuid default null)
returns table (id uuid, evenement uuid, titre text, lieu text, debut timestamptz, nom text, courriel text, langue text, montant integer, billets jsonb)
language plpgsql security definer set search_path = '' as $$
declare
  c record;
  l jsonb;
  i integer;
begin
  perform public.bil_garde(secret);
  update public.commandes_billets x set statut = 'payee', payee = now()
   where x.statut = 'ouverte'
     and ((session is not null and x.stripe_session = session and paye >= x.montant)
       or (session is null and x.id = commande and x.montant = 0))
  returning * into c;
  if not found then return; end if;
  for l in select * from jsonb_array_elements(c.lignes) loop
    update public.types_billets t set vendus = t.vendus + (l->>'quantite')::integer where t.id = (l->>'type')::uuid;
    for i in 1 .. (l->>'quantite')::integer loop
      insert into public.billets (commande, type, evenement) values (c.id, (l->>'type')::uuid, c.evenement);
    end loop;
  end loop;
  return query
  select c.id, e.id, e.titre, e.lieu, e.debut, c.nom, c.courriel, c.langue, c.montant,
         (select jsonb_agg(jsonb_build_object('code', b.code, 'type', t.nom) order by t.ordre, b.code)
            from public.billets b join public.types_billets t on t.id = b.type where b.commande = c.id)
    from public.evenements_billetterie e where e.id = c.evenement;
end; $$;
revoke all on function public.bil_payer_commande(text, text, integer, uuid) from public;
grant execute on function public.bil_payer_commande(text, text, integer, uuid) to anon, authenticated;

-- ═══ UN BILLET, par son code ═══ Le code est le secret : qui l'a, a le
-- billet. Rend de quoi l'afficher, rien de plus.
create or replace function public.bil_billet(code text)
returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'code', b.code, 'type', t.nom, 'prix', t.prix, 'nom', c.nom, 'statut', b.statut, 'scanne', b.scanne,
    'titre', e.titre, 'lieu', e.lieu, 'adresse', e.adresse, 'debut', e.debut, 'ville', e.ville,
    'organisateur', o.nom, 'tps', o.tps, 'tvq', o.tvq, 'evenement', e.id)
    from public.billets b
    join public.types_billets t on t.id = b.type
    join public.commandes_billets c on c.id = b.commande
    join public.evenements_billetterie e on e.id = b.evenement
    join public.organisateurs o on o.membre = e.organisateur
   where b.code = bil_billet.code;
$$;
revoke all on function public.bil_billet(text) from public;
grant execute on function public.bil_billet(text) to anon, authenticated;

-- ═══ LA PORTE ═══ La liste, pour scanner sans reseau, et le scan lui-meme.
-- La cle de scan est la seule preuve demandee au portier.
create or replace function public.bil_liste_scan(evenement uuid, cle text)
returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'titre', e.titre, 'lieu', e.lieu, 'debut', e.debut,
    'billets', coalesce((select jsonb_agg(jsonb_build_object(
        'code', b.code, 'type', t.nom, 'nom', c.nom, 'statut', b.statut, 'scanne', b.scanne, 'par', b.scanne_par))
      from public.billets b join public.types_billets t on t.id = b.type join public.commandes_billets c on c.id = b.commande
     where b.evenement = e.id), '[]'::jsonb))
    from public.evenements_billetterie e
   where e.id = bil_liste_scan.evenement and e.cle_scan = cle;
$$;
revoke all on function public.bil_liste_scan(uuid, text) from public;
grant execute on function public.bil_liste_scan(uuid, text) to anon, authenticated;

-- Rend « entre », « deja », « annule » ou « inconnu ». `quand` est l'heure
-- du scan sur le telephone : un scan fait hors reseau garde son heure vraie.
create or replace function public.bil_scanner(evenement uuid, cle text, code text, portier text, quand timestamptz default null)
returns table (resultat text, type text, nom text, scanne timestamptz, par text)
language plpgsql security definer set search_path = '' as $$
declare
  b record;
begin
  if not exists (select 1 from public.evenements_billetterie e where e.id = bil_scanner.evenement and e.cle_scan = cle) then
    raise exception 'cle refusee' using errcode = 'insufficient_privilege';
  end if;
  select x.code, x.statut, x.scanne, x.scanne_par, t.nom as tnom, c.nom as cnom into b
    from public.billets x join public.types_billets t on t.id = x.type join public.commandes_billets c on c.id = x.commande
   where x.code = lower(trim(bil_scanner.code)) and x.evenement = bil_scanner.evenement
   for update of x;
  if not found then
    return query select 'inconnu'::text, null::text, null::text, null::timestamptz, null::text;
    return;
  end if;
  if b.statut = 'annule' then
    return query select 'annule'::text, b.tnom, b.cnom, b.scanne, b.scanne_par;
    return;
  end if;
  if b.scanne is not null then
    return query select 'deja'::text, b.tnom, b.cnom, b.scanne, b.scanne_par;
    return;
  end if;
  update public.billets x
     set scanne = least(now(), coalesce(quand, now())), scanne_par = nullif(left(trim(coalesce(portier, '')), 60), '')
   where x.code = b.code;
  return query select 'entre'::text, b.tnom, b.cnom, least(now(), coalesce(quand, now())), nullif(left(trim(coalesce(portier, '')), 60), '');
end; $$;
revoke all on function public.bil_scanner(uuid, text, text, text, timestamptz) from public;
grant execute on function public.bil_scanner(uuid, text, text, text, timestamptz) to anon, authenticated;
