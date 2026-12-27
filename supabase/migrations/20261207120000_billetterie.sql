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
--
-- CE QUE FAIT LA BILLETTERIE, comme Ticket Tailor : types de billets avec
-- paliers (un palier ouvre quand le precedent est epuise), debut et fin de
-- vente, minimum et maximum par commande, billets caches ouverts par un code
-- d'acces, billets a plusieurs places, prix libre avec minimum, capacite de
-- la salle partagee entre les types, codes promo, liste d'invites, vente a
-- la porte, liste d'attente, transfert gratuit a un ami, remboursement
-- depuis le tableau de bord, message aux participants, rappel la veille,
-- rapport de ventes et d'entrees. Et depuis le 8 decembre : liens de suivi
-- (promoteurs) avec leurs ventes, questions a l'achat, nom sur chaque
-- billet, conditions de l'organisateur, consentement a son infolettre,
-- extras remis a la porte, dons, frais de SONAA ajoutes au prix ou
-- absorbes, paiement par carte a la porte sur le telephone de l'acheteur,
-- « me prevenir a l'ouverture », report a une autre date, places retenues,
-- publication programmee, series de dates, notes internes, commandes
-- ajoutees a la main et paniers abandonnes.

-- ═══ LE TARIF ═══ 2,5 % + 0,35 $ par billet payant, plafonne a 3 $, rien
-- sur un billet gratuit. Jamais plus de la moitie du prix d'un billet.
--ms comment : Table: commission of the ticketing
create table if not exists public.tarif_billetterie (
  --ms comment : unique number of the row
  id boolean primary key default true check (id),
  --ms comment : commission, in hundredths of a percent
  pourcentage_pb integer not null check (pourcentage_pb between 0 and 3000),
  --ms comment : fixed part of the commission, in cents
  fixe integer not null check (fixe between 0 and 1000),
  --ms comment : highest amount allowed
  plafond integer not null check (plafond between 0 and 10000)
);
--ms comment : Locks tarif_billetterie: only the access rules below open it
alter table public.tarif_billetterie enable row level security;
--ms comment : Takes back every right from visitors and members: tarif_billetterie
revoke all on public.tarif_billetterie from anon, authenticated;
--ms comment : First commission
insert into public.tarif_billetterie (pourcentage_pb, fixe, plafond)
values (250, 35, 300)
on conflict (id) do nothing;

-- ═══ L'ORGANISATEUR ═══ Un membre de SONAA, et son compte Stripe connecte.
-- `pret` recopie `charges_enabled` de Stripe : tant qu'il est faux, rien ne
-- se vend. `notifier` : un courriel a chaque vente.
--ms comment : Table: party organisers who sell tickets
create table if not exists public.organisateurs (
  --ms comment : account of the organiser
  membre uuid primary key references auth.users (id) on delete cascade,
  --ms comment : date of creation
  cree timestamptz not null default now(),
  --ms comment : name
  nom text not null check (char_length(nom) between 1 and 120),
  --ms comment : email address
  courriel text not null check (char_length(courriel) between 3 and 200),
  --ms comment : Stripe account that receives the money
  stripe_compte text unique check (stripe_compte is null or stripe_compte ~ '^acct_[A-Za-z0-9]{6,60}$'),
  --ms comment : true when Stripe lets them sell
  pret boolean not null default false,
  --ms comment : federal tax number
  tps text check (tps is null or char_length(tps) <= 40),
  --ms comment : Quebec tax number
  tvq text check (tvq is null or char_length(tvq) <= 40),
  --ms comment : true to get an email at each sale
  notifier boolean not null default false
);
--ms comment : Locks organisateurs: only the access rules below open it
alter table public.organisateurs enable row level security;
--ms comment : Takes back every right from visitors and members: organisateurs
revoke all on public.organisateurs from anon, authenticated;

-- ═══ L'EVENEMENT EN VENTE ═══ Rattache, quand on le connait, a la soiree du
-- calendrier (`soiree_id`, le meme identifiant que la mise en avant).
--ms comment : Table: events with tickets on sale
create table if not exists public.evenements_billetterie (
  --ms comment : unique number of the row
  id uuid primary key default gen_random_uuid(),
  --ms comment : date of creation
  cree timestamptz not null default now(),
  --ms comment : organiser concerned
  organisateur uuid not null references public.organisateurs (membre) on delete cascade,
  --ms comment : party of the calendar
  soiree_id text check (soiree_id is null or char_length(soiree_id) between 1 and 120),
  --ms comment : title
  titre text not null check (char_length(titre) between 1 and 200),
  --ms comment : city
  ville text not null check (ville ~ '^[a-z0-9-]{2,60}$'),
  --ms comment : venue
  lieu text not null check (char_length(lieu) between 1 and 200),
  --ms comment : street address
  adresse text check (adresse is null or char_length(adresse) <= 300),
  --ms comment : start date and time
  debut timestamptz not null,
  --ms comment : description text
  description text check (description is null or char_length(description) <= 4000),
  --ms comment : state
  statut text not null default 'brouillon' check (statut in ('brouillon', 'en_vente', 'termine', 'annule')),
  -- La capacite de la salle, tous types confondus, invites et porte compris.
  --ms comment : most people allowed inside
  capacite integer check (capacite is null or capacite between 1 and 100000),
  --ms comment : true when the waiting list is open
  liste_attente boolean not null default true,
  -- La porte peut vendre (comptant ou terminal de l'organisateur).
  --ms comment : true when tickets are sold at the door
  vente_porte boolean not null default false,
  --ms comment : true to send a reminder before the event
  rappel boolean not null default true,
  --ms comment : date the reminder was sent
  rappel_envoye timestamptz,
  -- La cle que l'organisateur donne a ses portiers : elle ouvre la liste et
  -- le scan de CETTE soiree, et rien d'autre. Changee d'un bouton.
  --ms comment : key of the door scanner
  cle_scan text not null default encode(extensions.gen_random_bytes(12), 'hex'),
  -- Les questions posees a l'achat : [{libelle, genre texte|choix|case,
  -- choix[], obligatoire}], huit au plus. Les reponses vont sur la commande.
  --ms comment : questions asked to buyers
  questions jsonb not null default '[]'::jsonb check (jsonb_typeof(questions) = 'array' and jsonb_array_length(questions) <= 8),
  -- Un nom sur chaque billet, plutot que celui de l'acheteur partout.
  --ms comment : true to ask a name for each ticket
  noms_par_billet boolean not null default false,
  -- Les conditions de l'organisateur, a accepter avant de payer.
  --ms comment : terms of the organiser
  conditions text check (conditions is null or char_length(conditions) <= 4000),
  -- Proposer a l'acheteur l'infolettre de l'organisateur (case a cocher).
  --ms comment : newsletter agreement
  infolettre boolean not null default false,
  -- Un mot de l'organisateur dans le courriel des billets.
  --ms comment : message shown after the purchase
  message_achat text check (message_achat is null or char_length(message_achat) <= 1000),
  -- Vrai : la commission de SONAA s'ajoute au prix fixe par l'organisateur,
  -- et le prix AFFICHE la comprend deja (toujours tout inclus). Faux : elle
  -- est prise sur son prix.
  --ms comment : true when the buyer pays the commission
  frais_acheteur boolean not null default false,
  -- Des places de la capacite mises de cote (artistes, partenaires) : elles
  -- ne se vendent pas, et la liste d'invites les prend en premier.
  --ms comment : seats kept aside
  retenues integer not null default 0 check (retenues between 0 and 100000),
  -- Un brouillon qui passe en vente tout seul a cette heure.
  --ms comment : date of automatic publication
  publier_le timestamptz,
  -- La date d'avant, quand la soiree a ete reportee.
  --ms comment : old date of a postponed event
  reporte_de timestamptz,
  -- La premiere soiree d'une serie de dates : les autres dates se montrent
  -- sur la page d'achat.
  --ms comment : links the dates of one series
  serie uuid references public.evenements_billetterie (id) on delete set null
);
--ms comment : Index: finds rows of evenements_billetterie quickly by organisateur, debut desc
create index if not exists evenements_billetterie_org_idx on public.evenements_billetterie (organisateur, debut desc);
--ms comment : Index: finds rows of evenements_billetterie quickly by publier_le, only some rows
create index if not exists evenements_billetterie_publier_idx on public.evenements_billetterie (publier_le) where statut = 'brouillon' and publier_le is not null;
--ms comment : Index: finds rows of evenements_billetterie quickly by serie, only some rows
create index if not exists evenements_billetterie_serie_idx on public.evenements_billetterie (serie) where serie is not null;
--ms comment : Index: finds rows of evenements_billetterie quickly by soiree_id, only some rows
create index if not exists evenements_billetterie_soiree_idx on public.evenements_billetterie (soiree_id) where soiree_id is not null;
--ms comment : Locks evenements_billetterie: only the access rules below open it
alter table public.evenements_billetterie enable row level security;
--ms comment : Takes back every right from visitors and members: evenements_billetterie
revoke all on public.evenements_billetterie from anon, authenticated;

-- ═══ LES TYPES DE BILLETS ═══ Prix TOUT INCLUS, en cents : c'est le prix
-- affiche et le prix paye (Loi sur la protection du consommateur, art. 224).
-- `quantite` et `vendus` comptent des unites vendues ; une unite fait
-- entrer `places` personnes (un billet duo, une table).
--ms comment : Table: kinds of tickets of an event, with price and stock
create table if not exists public.types_billets (
  --ms comment : unique number of the row
  id uuid primary key default gen_random_uuid(),
  --ms comment : event concerned
  evenement uuid not null references public.evenements_billetterie (id) on delete cascade,
  --ms comment : name
  nom text not null check (char_length(nom) between 1 and 80),
  --ms comment : description text
  description text check (description is null or char_length(description) <= 300),
  --ms comment : price, in cents
  prix integer not null check (prix between 0 and 500000),
  -- Prix libre : `prix` est le minimum, l'acheteur peut donner plus.
  --ms comment : true when the buyer chooses the price
  prix_libre boolean not null default false,
  --ms comment : number of tickets
  quantite integer not null check (quantite between 0 and 100000),
  --ms comment : tickets sold
  vendus integer not null default 0 check (vendus >= 0),
  --ms comment : people let in by one ticket
  places integer not null default 1 check (places between 1 and 10),
  --ms comment : start of the sale
  debut_vente timestamptz,
  --ms comment : end of the sale
  fin_vente timestamptz,
  --ms comment : fewest per order
  min_commande integer not null default 1 check (min_commande between 1 and 10),
  --ms comment : most per order
  max_commande integer not null default 10 check (max_commande between 1 and 10),
  -- Cache : invisible tant qu'un code d'acces ne l'ouvre pas.
  --ms comment : true when hidden without a code
  cache boolean not null default false,
  -- Le type de la liste d'invites : jamais en vente.
  --ms comment : true for the guest list type, never on sale
  invites boolean not null default false,
  -- Un palier : ce type n'ouvre que quand l'autre est epuise.
  --ms comment : type that must be sold out before this one opens
  ouvre_apres uuid references public.types_billets (id) on delete set null,
  --ms comment : place in the list
  ordre integer not null default 0,
  --ms comment : true when in use
  actif boolean not null default true,
  -- billet : fait entrer. extra : un objet ou un service remis a la porte
  -- (vestiaire, t-shirt), hors capacite de la salle. don : un montant libre,
  -- sans billet, sur lequel SONAA ne prend rien.
  --ms comment : kind
  genre text not null default 'billet' check (genre in ('billet', 'extra', 'don'))
);
--ms comment : Index: finds rows of types_billets quickly by evenement, ordre
create index if not exists types_billets_evenement_idx on public.types_billets (evenement, ordre);
--ms comment : Locks types_billets: only the access rules below open it
alter table public.types_billets enable row level security;
--ms comment : Takes back every right from visitors and members: types_billets
revoke all on public.types_billets from anon, authenticated;

-- ═══ LES CODES PROMO ═══ Un rabais en pourcentage ou en dollars, sur tous
-- les types ou certains, avec un nombre d'utilisations (en billets) et une
-- date de fin. `debloque` en fait aussi un code d'acces aux billets caches.
--ms comment : Table: discount codes of an event
create table if not exists public.codes_promo (
  --ms comment : unique number of the row
  id uuid primary key default gen_random_uuid(),
  --ms comment : event concerned
  evenement uuid not null references public.evenements_billetterie (id) on delete cascade,
  --ms comment : code
  code text not null check (code ~ '^[A-Z0-9_-]{3,30}$'),
  --ms comment : discount in percent
  rabais_pc integer not null default 0 check (rabais_pc between 0 and 100),
  --ms comment : discount in cents
  rabais_fixe integer not null default 0 check (rabais_fixe between 0 and 500000),
  --ms comment : most uses allowed
  max integer check (max is null or max >= 1),
  --ms comment : times used
  utilises integer not null default 0 check (utilises >= 0),
  --ms comment : end date
  fin timestamptz,
  --ms comment : ticket types concerned
  types uuid[],
  --ms comment : hidden types this code opens
  debloque boolean not null default false,
  --ms comment : true when in use
  actif boolean not null default true,
  --ms comment : rule: no two rows with the same values here
  unique (evenement, code)
);
--ms comment : Locks codes_promo: only the access rules below open it
alter table public.codes_promo enable row level security;
--ms comment : Takes back every right from visitors and members: codes_promo
revoke all on public.codes_promo from anon, authenticated;

-- ═══ LES LIENS DE SUIVI ═══ Un lien de vente par promoteur ou par canal
-- (?ref=code) : ses visites, et les commandes qu'il amene.
--ms comment : Table: tracked links of an event, to know where buyers come from
create table if not exists public.liens_suivi (
  --ms comment : event concerned
  evenement uuid not null references public.evenements_billetterie (id) on delete cascade,
  --ms comment : code
  code text not null check (code ~ '^[a-z0-9-]{2,30}$'),
  --ms comment : name
  nom text not null check (char_length(nom) between 1 and 80),
  --ms comment : visits through this link
  vues integer not null default 0 check (vues >= 0),
  --ms comment : true when in use
  actif boolean not null default true,
  --ms comment : what makes a row unique: evenement, code
  primary key (evenement, code)
);
--ms comment : Locks liens_suivi: only the access rules below open it
alter table public.liens_suivi enable row level security;
--ms comment : Takes back every right from visitors and members: liens_suivi
revoke all on public.liens_suivi from anon, authenticated;

-- ═══ LA COMMANDE ═══ Une commande = une soiree = un seul vendeur : c'est ce
-- qui permet la charge directe sur le compte de l'organisateur. `source` :
-- en ligne, liste d'invites, vendue a la porte (comptant, ou par carte sur
-- le telephone de l'acheteur : elle a alors une session Stripe), ou
-- ajoutee a la main par l'organisateur.
--ms comment : Table: ticket orders
create table if not exists public.commandes_billets (
  --ms comment : unique number of the row
  id uuid primary key default gen_random_uuid(),
  --ms comment : date of creation
  cree timestamptz not null default now(),
  --ms comment : event concerned
  evenement uuid not null references public.evenements_billetterie (id) on delete restrict,
  --ms comment : what was bought, line by line
  lignes jsonb not null,
  --ms comment : name
  nom text not null check (char_length(nom) between 1 and 120),
  --ms comment : email address
  courriel text check (courriel is null or char_length(courriel) between 3 and 200),
  --ms comment : language
  langue text not null default 'fr' check (langue in ('fr', 'en')),
  --ms comment : where it comes from
  source text not null default 'en_ligne' check (source in ('en_ligne', 'invite', 'porte', 'manuel')),
  --ms comment : amount, in cents
  montant integer not null check (montant >= 0),
  --ms comment : our commission, in cents
  commission integer not null check (commission >= 0),
  --ms comment : discount code used
  code_promo text,
  --ms comment : discount, in cents
  rabais integer not null default 0 check (rabais >= 0),
  --ms comment : state
  statut text not null default 'ouverte' check (statut in ('ouverte', 'payee', 'remboursee', 'expiree')),
  --ms comment : Stripe payment page of this purchase
  stripe_session text unique check (stripe_session is null or char_length(stripe_session) <= 200),
  --ms comment : date it was paid
  payee timestamptz,
  --ms comment : date of the refund
  rembourse timestamptz,
  --ms comment : amount refunded, in cents
  rembourse_montant integer not null default 0 check (rembourse_montant >= 0),
  --ms comment : commission given back, in cents
  commission_rendue integer not null default 0 check (commission_rendue >= 0),
  --ms comment : name of the person at the door
  portier text check (portier is null or char_length(portier) <= 60),
  -- Le lien de suivi qui a amene la commande.
  --ms comment : link
  lien text,
  -- Les reponses aux questions de l'organisateur : [{q, r}], le libelle
  -- recopie pour qu'une question changee plus tard ne brouille rien.
  --ms comment : answers to the questions
  reponses jsonb,
  -- L'acheteur accepte l'infolettre de l'organisateur.
  --ms comment : newsletter agreement
  infolettre boolean not null default false,
  -- Une note de l'organisateur, que l'acheteur ne voit jamais.
  --ms comment : free note
  note text check (note is null or char_length(note) <= 1000),
  -- La relance d'un panier abandonne, une seule fois.
  --ms comment : date of the reminder for a cart left unpaid
  relance timestamptz,
  --ms comment : rule: this check must hold for the row to be saved
  check (source <> 'en_ligne' or courriel is not null)
);
--ms comment : Index: finds rows of commandes_billets quickly by evenement, statut
create index if not exists commandes_billets_evenement_idx on public.commandes_billets (evenement, statut);
--ms comment : Index: finds rows of commandes_billets quickly by courriel
create index if not exists commandes_billets_courriel_idx on public.commandes_billets (courriel);
--ms comment : Locks commandes_billets: only the access rules below open it
alter table public.commandes_billets enable row level security;
--ms comment : Takes back every right from visitors and members: commandes_billets
revoke all on public.commandes_billets from anon, authenticated;

-- ═══ LE BILLET ═══ Son code est 96 bits au hasard : impossible a deviner, il
-- vaut a la fois de lien vers le billet et de contenu du code QR. Un billet
-- transfere garde sa ligne, statut `transfere`, et en fait naitre une autre
-- avec un nouveau code : l'ancien lien ne fait plus entrer personne.
--ms comment : Table: tickets, one row per person
create table if not exists public.billets (
  --ms comment : code
  code text primary key default encode(extensions.gen_random_bytes(12), 'hex'),
  --ms comment : date of creation
  cree timestamptz not null default now(),
  --ms comment : order concerned
  commande uuid not null references public.commandes_billets (id) on delete cascade,
  --ms comment : ticket type concerned
  type uuid not null references public.types_billets (id) on delete restrict,
  --ms comment : event concerned
  evenement uuid not null references public.evenements_billetterie (id) on delete cascade,
  -- Ce que ce billet a coute, en cents : la base d'un remboursement partiel.
  --ms comment : price, in cents
  prix integer not null default 0 check (prix >= 0),
  -- La part de SONAA dans ce prix, rendue si la soiree est annulee.
  --ms comment : our commission, in cents
  commission integer not null default 0 check (commission >= 0),
  --ms comment : name of the person who holds the ticket
  detenteur text check (detenteur is null or char_length(detenteur) <= 120),
  --ms comment : email of that person
  courriel_detenteur text check (courriel_detenteur is null or char_length(courriel_detenteur) between 3 and 200),
  --ms comment : state
  statut text not null default 'valide' check (statut in ('valide', 'annule', 'transfere')),
  --ms comment : who gave the ticket
  transfere_de text,
  --ms comment : times it was given
  transferts integer not null default 0 check (transferts between 0 and 3),
  --ms comment : date it was scanned
  scanne timestamptz,
  --ms comment : who scanned it
  scanne_par text check (scanne_par is null or char_length(scanne_par) <= 60),
  -- Pour la porte : elle ne relit que ce qui a change depuis sa derniere liste.
  --ms comment : date of the last change
  modifie timestamptz not null default now()
);
--ms comment : Index: finds rows of billets quickly by evenement, modifie
create index if not exists billets_evenement_idx on public.billets (evenement, modifie);
--ms comment : Index: finds rows of billets quickly by commande
create index if not exists billets_commande_idx on public.billets (commande);
--ms comment : Index: finds rows of billets quickly by courriel_detenteur, only some rows
create index if not exists billets_courriel_idx on public.billets (courriel_detenteur) where courriel_detenteur is not null;
--ms comment : Locks billets: only the access rules below open it
alter table public.billets enable row level security;
--ms comment : Takes back every right from visitors and members: billets
revoke all on public.billets from anon, authenticated;

--ms comment : Function: writes the date of the last change of a ticket
create or replace function public.bil_touche()
returns trigger
language plpgsql set search_path = '' as $$
begin
  new.modifie := now();
  return new;
end; $$;
--ms comment : Removes the old trigger billets_touche
drop trigger if exists billets_touche on public.billets;
--ms comment : Trigger: before each update in billets, writes the date of the last change of a ticket
create trigger billets_touche before update on public.billets for each row execute function public.bil_touche();

-- ═══ LA LISTE D'ATTENTE ═══ Quand c'est complet, ou pas encore en vente.
--ms comment : Table: people waiting for a sold-out event
create table if not exists public.liste_attente (
  --ms comment : unique number of the row
  id uuid primary key default gen_random_uuid(),
  --ms comment : event concerned
  evenement uuid not null references public.evenements_billetterie (id) on delete cascade,
  --ms comment : date of creation
  cree timestamptz not null default now(),
  --ms comment : name
  nom text not null check (char_length(nom) between 1 and 120),
  --ms comment : email address
  courriel text not null check (char_length(courriel) between 3 and 200),
  --ms comment : language
  langue text not null default 'fr' check (langue in ('fr', 'en')),
  --ms comment : date the person was told
  prevenu timestamptz,
  -- complet : prevenir quand des billets se liberent. ouverture : prevenir
  -- quand la vente ouvre.
  --ms comment : reason given
  motif text not null default 'complet' check (motif in ('complet', 'ouverture')),
  --ms comment : rule: no two rows with the same values here
  unique (evenement, courriel)
);
--ms comment : Locks liste_attente: only the access rules below open it
alter table public.liste_attente enable row level security;
--ms comment : Takes back every right from visitors and members: liste_attente
revoke all on public.liste_attente from anon, authenticated;

-- ═══ LE JOURNAL DE LA PORTE ═══ Chaque entree, chaque entree annulee,
-- chaque vente a la porte, avec l'heure du telephone et le portier.
--ms comment : Table: journal of what happens at the door
create table if not exists public.journal_porte (
  --ms comment : unique number of the row
  id bigint generated always as identity primary key,
  --ms comment : event concerned
  evenement uuid not null references public.evenements_billetterie (id) on delete cascade,
  --ms comment : code
  code text,
  --ms comment : what was done
  action text not null check (action in ('entre', 'annule', 'vente')),
  --ms comment : date and time
  quand timestamptz not null,
  --ms comment : name of the person at the door
  portier text,
  --ms comment : date the line was written
  ecrit timestamptz not null default now()
);
--ms comment : Index: finds rows of journal_porte quickly by evenement, quand
create index if not exists journal_porte_evenement_idx on public.journal_porte (evenement, quand);
--ms comment : Locks journal_porte: only the access rules below open it
alter table public.journal_porte enable row level security;
--ms comment : Takes back every right from visitors and members: journal_porte
revoke all on public.journal_porte from anon, authenticated;

-- ═══ LES LIMITES ═══ Un compteur par cle et par fenetre : messages aux
-- participants, « retrouver mes billets », liste d'attente.
--ms comment : Table: recent calls, to slow down abuse
create table if not exists public.bil_limites (
  --ms comment : key
  cle text not null,
  --ms comment : date and time
  quand timestamptz not null default now()
);
--ms comment : Index: finds rows of bil_limites quickly by cle, quand
create index if not exists bil_limites_idx on public.bil_limites (cle, quand);
--ms comment : Locks bil_limites: only the access rules below open it
alter table public.bil_limites enable row level security;
--ms comment : Takes back every right from visitors and members: bil_limites
revoke all on public.bil_limites from anon, authenticated;

-- ═══ OUTILS INTERNES ═══
--ms comment : Function: stops everything if the server password is wrong; secret = password of our own server
create or replace function public.bil_garde(secret text)
returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.secret_de_la_passerelle(secret) then
    raise exception 'secret refuse' using errcode = 'insufficient_privilege';
  end if;
end; $$;
--ms comment : Takes back every right from everybody, visitors and members: bil_garde()
revoke all on function public.bil_garde(text) from public, anon, authenticated;

-- Vrai si la cle a encore droit a un passage dans la fenetre ; le compte.
--ms comment : Function: counts recent calls and refuses past the limit; cle = key, max = most uses allowed, fenetre = length of the period
create or replace function public.bil_limite(cle text, max integer, fenetre interval)
returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.bil_limites l where l.quand < now() - interval '2 days';
  if (select count(*) from public.bil_limites l where l.cle = bil_limite.cle and l.quand > now() - fenetre) >= max then
    return false;
  end if;
  insert into public.bil_limites (cle) values (bil_limite.cle);
  return true;
end; $$;
--ms comment : Takes back every right from everybody, visitors and members: bil_limite()
revoke all on function public.bil_limite(text, integer, interval) from public, anon, authenticated;

--ms comment : Function: same limit, called by our server; secret = password of our own server, cle = key, max = most uses allowed, secondes = time in seconds
create or replace function public.bil_limiter(secret text, cle text, max integer, secondes integer)
returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  return public.bil_limite(left(cle, 200), max, make_interval(secs => secondes));
end; $$;
--ms comment : Takes back every right from everybody: bil_limiter()
revoke all on function public.bil_limiter(text, text, integer, integer) from public;
--ms comment : Gives the right to call to visitors and members: bil_limiter()
grant execute on function public.bil_limiter(text, text, integer, integer) to anon, authenticated;

-- La commission d'un billet, au tarif du jour.
--ms comment : Function: our commission on a ticket price; prix = price, in cents
create or replace function public.bil_commission(prix integer)
returns integer
language sql stable security definer set search_path = '' as $$
  select case when prix <= 0 then 0
         else least(t.plafond, prix / 2, round(prix * t.pourcentage_pb / 10000.0)::integer + t.fixe) end
    from public.tarif_billetterie t;
$$;
--ms comment : Takes back every right from everybody, visitors and members: bil_commission()
revoke all on function public.bil_commission(integer) from public, anon, authenticated;

-- Ce que paie l'acheteur pour une unite dont l'organisateur demande `net`,
-- et la part de SONAA. Frais ajoutes : la commission vient en plus du prix
-- de l'organisateur (pas sur un prix libre, ou l'acheteur choisit son
-- total). Un don ne paie jamais de commission.
--ms comment : Function: price paid, commission and share of the organiser for one ticket
create or replace function public.bil_tarif_unite(genre text, prix_libre boolean, net integer, frais_acheteur boolean, out paye integer, out com integer)
language sql stable security definer set search_path = '' as $$
  select case when genre <> 'don' and frais_acheteur and not prix_libre and net > 0 then net + public.bil_commission(net) else net end,
         case when genre = 'don' then 0 else public.bil_commission(net) end;
$$;
--ms comment : Takes back every right from everybody, visitors and members: bil_tarif_unite()
revoke all on function public.bil_tarif_unite(text, boolean, integer, boolean) from public, anon, authenticated;

-- Les brouillons dont l'heure de publication est passee passent en vente.
-- Appele a chaque lecture d'une page d'achat, a chaque commande et par la
-- tache des cinq minutes : la mise en vente tombe a l'heure dite.
--ms comment : Function: publishes the events whose publication date has come
create or replace function public.bil_publier_dus()
returns void
language sql security definer set search_path = '' as $$
  update public.evenements_billetterie e set statut = 'en_vente', publier_le = null
   where e.statut = 'brouillon' and e.publier_le is not null and e.publier_le <= now();
$$;
--ms comment : Takes back every right from everybody, visitors and members: bil_publier_dus()
revoke all on function public.bil_publier_dus() from public, anon, authenticated;

-- Ce que retiennent les commandes ouvertes depuis moins de 35 minutes (la
-- session Stripe expire a 30) : en unites pour un type, en personnes pour
-- toute la soiree (les billets seulement : un extra n'occupe pas de place).
--ms comment : Function: tickets held by carts that are being paid; ev = event being handled, t = ticket type being read
create or replace function public.bil_tenus(ev uuid, t uuid)
returns integer
language sql stable security definer set search_path = '' as $$
  select coalesce(sum(case when t is null then (l->>'quantite')::integer * coalesce((l->>'places')::integer, 1)
                           else (l->>'quantite')::integer end), 0)::integer
    from public.commandes_billets c, jsonb_array_elements(c.lignes) l
   where c.evenement = ev and c.statut = 'ouverte' and c.cree > now() - interval '35 minutes'
     and (t is not null or coalesce(l->>'genre', 'billet') = 'billet')
     and (t is null or (l->>'type')::uuid = t);
$$;
--ms comment : Takes back every right from everybody, visitors and members: bil_tenus()
revoke all on function public.bil_tenus(uuid, uuid) from public, anon, authenticated;

-- Les unites encore libres d'un type : sa quantite, et la capacite de la
-- salle s'il y en a une, moins les places retenues. Un extra et un don ne
-- comptent que leur propre quantite.
--ms comment : Function: tickets left of one type; t = ticket type being read
create or replace function public.bil_restant(t uuid)
returns integer
language sql stable security definer set search_path = '' as $$
  select greatest(0, least(
           tb.quantite - tb.vendus - public.bil_tenus(tb.evenement, tb.id),
           case when e.capacite is null or tb.invites or tb.genre <> 'billet' then 2147483647
                else (e.capacite - e.retenues
                      - (select count(*) from public.billets b join public.types_billets x on x.id = b.type
                          where b.evenement = e.id and b.statut = 'valide' and x.genre = 'billet')::integer
                      - public.bil_tenus(e.id, null)) / tb.places end
         ))::integer
    from public.types_billets tb join public.evenements_billetterie e on e.id = tb.evenement
   where tb.id = t;
$$;
--ms comment : Takes back every right from everybody, visitors and members: bil_restant()
revoke all on function public.bil_restant(uuid) from public, anon, authenticated;

-- Un type est en vente maintenant : actif, pas reserve aux invites, dans sa
-- fenetre de vente, et son palier precedent est epuise.
--ms comment : Function: says if a ticket type is on sale now; t = ticket type being read
create or replace function public.bil_ouvert(t uuid)
returns boolean
language sql stable security definer set search_path = '' as $$
  select tb.actif and not tb.invites
     and (tb.debut_vente is null or tb.debut_vente <= now())
     and (tb.fin_vente is null or tb.fin_vente > now())
     and (tb.ouvre_apres is null or public.bil_restant(tb.ouvre_apres) = 0)
    from public.types_billets tb where tb.id = t;
$$;
--ms comment : Takes back every right from everybody, visitors and members: bil_ouvert()
revoke all on function public.bil_ouvert(uuid) from public, anon, authenticated;

-- Le code promo valable pour une soiree, ou rien.
--ms comment : Function: finds a valid discount code; ev = event being handled, code = code
create or replace function public.bil_code(ev uuid, code text)
returns public.codes_promo
language sql stable security definer set search_path = '' as $$
  select p.* from public.codes_promo p
   where p.evenement = ev and p.code = upper(trim(coalesce(bil_code.code, ''))) and p.actif
     and (p.fin is null or p.fin > now()) and (p.max is null or p.utilises < p.max)
   limit 1;
$$;
--ms comment : Takes back every right from everybody, visitors and members: bil_code()
revoke all on function public.bil_code(uuid, text) from public, anon, authenticated;

-- Le rabais d'un code sur un prix, en cents.
--ms comment : Function: discount given by a code on a price; p = discount code found, t = ticket type being read, prix = price, in cents
create or replace function public.bil_rabais(p public.codes_promo, t uuid, prix integer)
returns integer
language sql stable security definer set search_path = '' as $$
  select case when p.id is null or prix <= 0 or not (p.types is null or t = any (p.types)) then 0
              when p.rabais_pc > 0 then least(prix, round(prix * p.rabais_pc / 100.0)::integer)
              else least(prix, p.rabais_fixe) end;
$$;
--ms comment : Takes back every right from everybody, visitors and members: bil_rabais()
revoke all on function public.bil_rabais(public.codes_promo, uuid, integer) from public, anon, authenticated;

-- ═══ L'ORGANISATEUR, par la passerelle ═══
--ms comment : Function: organiser file of a member; secret = password of our own server, membre = account of the organiser
create or replace function public.bil_organisateur(secret text, membre uuid)
returns setof public.organisateurs
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  return query select * from public.organisateurs o where o.membre = bil_organisateur.membre;
end; $$;
--ms comment : Takes back every right from everybody: bil_organisateur()
revoke all on function public.bil_organisateur(text, uuid) from public;
--ms comment : Gives the right to call to visitors and members: bil_organisateur()
grant execute on function public.bil_organisateur(text, uuid) to anon, authenticated;

--ms comment : Function: saves the organiser file; secret = password of our own server, membre = account of the organiser, nom = name, courriel = email address, stripe_compte = Stripe account that receives the money, pret = true when Stripe lets them sell, tps = federal tax number, tvq = Quebec tax number, notifier = true to get an email at each sale
create or replace function public.bil_noter_organisateur(
  --ms comment : password of our own server
  secret text, membre uuid, nom text, courriel text, stripe_compte text, pret boolean, tps text, tvq text, notifier boolean default false
)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  insert into public.organisateurs as o (membre, nom, courriel, stripe_compte, pret, tps, tvq, notifier)
  values (membre, left(trim(nom), 120), lower(trim(courriel)), stripe_compte, coalesce(pret, false),
          nullif(left(trim(coalesce(tps, '')), 40), ''), nullif(left(trim(coalesce(tvq, '')), 40), ''), coalesce(notifier, false))
  on conflict on constraint organisateurs_pkey do update
    set nom = excluded.nom,
        courriel = excluded.courriel,
        stripe_compte = coalesce(excluded.stripe_compte, o.stripe_compte),
        pret = excluded.pret,
        tps = excluded.tps,
        tvq = excluded.tvq,
        notifier = excluded.notifier;
end; $$;
--ms comment : Takes back every right from everybody: bil_noter_organisateur()
revoke all on function public.bil_noter_organisateur(text, uuid, text, text, text, boolean, text, text, boolean) from public;
--ms comment : Gives the right to call to visitors and members: bil_noter_organisateur()
grant execute on function public.bil_noter_organisateur(text, uuid, text, text, text, boolean, text, text, boolean) to anon, authenticated;

-- ═══ CREER OU MODIFIER UN EVENEMENT, SES TYPES ET SES CODES ═══ `e` porte
-- id (absent pour un nouvel evenement), soiree_id, titre, ville, lieu,
-- adresse, debut, description, statut, capacite, liste_attente,
-- vente_porte, rappel, questions, noms_par_billet, conditions, infolettre,
-- message_achat, frais_acheteur, retenues, publier_le, serie, types [{id?,
-- nom, description, genre, prix, prix_libre, quantite, places, debut_vente,
-- fin_vente, min, max, cache, apres}], codes [{code, rabais_pc,
-- rabais_fixe, max, fin, types, debloque}] et liens [{code, nom}].
-- `apres` et les `types` d'un code designent un type par son rang dans la
-- liste envoyee : un type neuf n'a pas encore d'identifiant.
-- Un type deja vendu ne disparait jamais : retire de la liste, il passe
-- inactif. Une quantite ne descend jamais sous ce qui est vendu. Le type de
-- la liste d'invites n'est pas dans le formulaire, et n'est pas touche.
--ms comment : Function: creates or changes an event with its tickets, codes and links; secret = password of our own server, membre = account of the organiser, e = event being read
create or replace function public.bil_enregistrer_evenement(secret text, membre uuid, e jsonb)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : event being handled
  ev uuid := nullif(e->>'id', '')::uuid;
  --ms comment : ticket type being read
  t jsonb;
  --ms comment : key being made or counter
  k jsonb;
  --ms comment : ids to keep
  ids uuid[] := '{}';
  --ms comment : id of the ticket type
  tid uuid;
  --ms comment : place in the list
  rang integer := 0;
  --ms comment : discount codes received
  codes text[] := '{}';
  --ms comment : links
  liens text[] := '{}';
  --ms comment : row or account concerned
  cible uuid[];
  --ms comment : code or guest being read
  g text;
begin
  perform public.bil_garde(secret);
  if not exists (select 1 from public.organisateurs o where o.membre = bil_enregistrer_evenement.membre) then
    raise exception 'organisateur inconnu' using errcode = 'check_violation';
  end if;
  if jsonb_typeof(e->'types') <> 'array' or jsonb_array_length(e->'types') > 12 then
    raise exception 'types invalides' using errcode = 'check_violation';
  end if;
  if e ? 'questions' and (jsonb_typeof(e->'questions') <> 'array' or jsonb_array_length(e->'questions') > 8) then
    raise exception 'questions invalides' using errcode = 'check_violation';
  end if;
  if ev is null then
    insert into public.evenements_billetterie (organisateur, titre, ville, lieu, debut)
    values (membre, left(trim(e->>'titre'), 200), e->>'ville', left(trim(e->>'lieu'), 200), (e->>'debut')::timestamptz)
    returning id into ev;
  elsif not exists (select 1 from public.evenements_billetterie x where x.id = ev and x.organisateur = bil_enregistrer_evenement.membre) then
    raise exception 'evenement inconnu' using errcode = 'check_violation';
  end if;
  update public.evenements_billetterie x
     set soiree_id = nullif(left(trim(coalesce(e->>'soiree_id', '')), 120), ''),
         titre = left(trim(e->>'titre'), 200), ville = e->>'ville', lieu = left(trim(e->>'lieu'), 200),
         adresse = nullif(left(trim(coalesce(e->>'adresse', '')), 300), ''), debut = (e->>'debut')::timestamptz,
         description = nullif(left(trim(coalesce(e->>'description', '')), 4000), ''),
         statut = coalesce(e->>'statut', x.statut),
         capacite = nullif(e->>'capacite', '')::integer,
         liste_attente = coalesce((e->>'liste_attente')::boolean, true),
         vente_porte = coalesce((e->>'vente_porte')::boolean, false),
         rappel = coalesce((e->>'rappel')::boolean, true),
         -- Une soiree deplacee merite un nouveau rappel.
         rappel_envoye = case when x.debut = (e->>'debut')::timestamptz then x.rappel_envoye end,
         questions = coalesce(e->'questions', '[]'::jsonb),
         noms_par_billet = coalesce((e->>'noms_par_billet')::boolean, false),
         conditions = nullif(left(trim(coalesce(e->>'conditions', '')), 4000), ''),
         infolettre = coalesce((e->>'infolettre')::boolean, false),
         message_achat = nullif(left(trim(coalesce(e->>'message_achat', '')), 1000), ''),
         frais_acheteur = coalesce((e->>'frais_acheteur')::boolean, false),
         retenues = greatest(0, least(100000, coalesce(nullif(e->>'retenues', '')::integer, 0))),
         publier_le = nullif(e->>'publier_le', '')::timestamptz,
         -- Une serie ne se rattache qu'a une autre soiree du meme
         -- organisateur.
         serie = coalesce((select y.id from public.evenements_billetterie y
                            where y.id = nullif(e->>'serie', '')::uuid and y.organisateur = bil_enregistrer_evenement.membre and y.id <> x.id), x.serie)
   where x.id = ev;

  for t in select * from jsonb_array_elements(e->'types') loop
    tid := nullif(t->>'id', '')::uuid;
    g := case when t->>'genre' in ('extra', 'don') then t->>'genre' else 'billet' end;
    if tid is not null and exists (select 1 from public.types_billets tb where tb.id = tid and tb.evenement = ev and not tb.invites) then
      update public.types_billets tb
         set nom = left(trim(t->>'nom'), 80), description = nullif(left(trim(coalesce(t->>'description', '')), 300), ''),
             prix = (t->>'prix')::integer, prix_libre = coalesce((t->>'prix_libre')::boolean, false) or tb.genre = 'don',
             quantite = greatest(tb.vendus, (t->>'quantite')::integer),
             places = case when tb.vendus > 0 then tb.places else coalesce((t->>'places')::integer, 1) end,
             -- Le genre ne change plus une fois vendu.
             genre = case when tb.vendus > 0 then tb.genre else g end,
             debut_vente = nullif(t->>'debut_vente', '')::timestamptz, fin_vente = nullif(t->>'fin_vente', '')::timestamptz,
             min_commande = coalesce((t->>'min')::integer, 1), max_commande = coalesce((t->>'max')::integer, 10),
             cache = coalesce((t->>'cache')::boolean, false), ordre = rang, actif = true
       where tb.id = tid;
      -- Un don : prix libre, une unite, une place.
      update public.types_billets tb set prix_libre = true, places = 1, min_commande = 1, max_commande = 1
       where tb.id = tid and tb.genre = 'don';
    else
      insert into public.types_billets (evenement, nom, description, genre, prix, prix_libre, quantite, places, debut_vente, fin_vente,
                                        min_commande, max_commande, cache, ordre)
      values (ev, left(trim(t->>'nom'), 80), nullif(left(trim(coalesce(t->>'description', '')), 300), ''), g,
              (t->>'prix')::integer, coalesce((t->>'prix_libre')::boolean, false) or g = 'don', (t->>'quantite')::integer,
              case when g = 'don' then 1 else coalesce((t->>'places')::integer, 1) end,
              nullif(t->>'debut_vente', '')::timestamptz, nullif(t->>'fin_vente', '')::timestamptz,
              case when g = 'don' then 1 else coalesce((t->>'min')::integer, 1) end,
              case when g = 'don' then 1 else coalesce((t->>'max')::integer, 10) end,
              coalesce((t->>'cache')::boolean, false), rang)
      returning id into tid;
    end if;
    ids := ids || tid;
    rang := rang + 1;
  end loop;
  -- Les paliers, une fois tous les identifiants connus. Un type ne suit
  -- jamais lui-meme.
  rang := 0;
  for t in select * from jsonb_array_elements(e->'types') loop
    rang := rang + 1;
    update public.types_billets tb
       set ouvre_apres = case when nullif(t->>'apres', '') is null then null
                              when (t->>'apres')::integer + 1 = rang then null
                              else ids[(t->>'apres')::integer + 1] end
     where tb.id = ids[rang];
  end loop;
  delete from public.types_billets tb where tb.evenement = ev and not tb.invites and not (tb.id = any (ids)) and tb.vendus = 0
     and not exists (select 1 from public.billets b where b.type = tb.id)
     and not exists (select 1 from public.types_billets x where x.ouvre_apres = tb.id);
  update public.types_billets tb set actif = false where tb.evenement = ev and not tb.invites and not (tb.id = any (ids));

  if jsonb_typeof(e->'codes') = 'array' then
    if jsonb_array_length(e->'codes') > 50 then
      raise exception 'codes invalides' using errcode = 'check_violation';
    end if;
    for k in select * from jsonb_array_elements(e->'codes') loop
      cible := case when jsonb_typeof(k->'types') = 'array' and jsonb_array_length(k->'types') > 0
                    then (select array_agg(ids[(x::text)::integer + 1]) from jsonb_array_elements(k->'types') x) end;
      insert into public.codes_promo as p (evenement, code, rabais_pc, rabais_fixe, max, fin, types, debloque, actif)
      values (ev, upper(trim(k->>'code')), coalesce((k->>'rabais_pc')::integer, 0), coalesce((k->>'rabais_fixe')::integer, 0),
              nullif(k->>'max', '')::integer, nullif(k->>'fin', '')::timestamptz, cible, coalesce((k->>'debloque')::boolean, false), true)
      on conflict (evenement, code) do update
        set rabais_pc = excluded.rabais_pc, rabais_fixe = excluded.rabais_fixe, max = excluded.max,
            fin = excluded.fin, types = excluded.types, debloque = excluded.debloque, actif = true;
      codes := codes || upper(trim(k->>'code'));
    end loop;
    update public.codes_promo p set actif = false where p.evenement = ev and not (p.code = any (codes));
  end if;

  if jsonb_typeof(e->'liens') = 'array' then
    if jsonb_array_length(e->'liens') > 50 then
      raise exception 'liens invalides' using errcode = 'check_violation';
    end if;
    for k in select * from jsonb_array_elements(e->'liens') loop
      insert into public.liens_suivi as l (evenement, code, nom, actif)
      values (ev, lower(trim(k->>'code')), left(trim(k->>'nom'), 80), true)
      on conflict (evenement, code) do update set nom = excluded.nom, actif = true;
      liens := liens || lower(trim(k->>'code'));
    end loop;
    -- Un lien retire garde ses chiffres : il passe inactif.
    update public.liens_suivi l set actif = false where l.evenement = ev and not (l.code = any (liens));
  end if;
  return ev;
end; $$;
--ms comment : Takes back every right from everybody: bil_enregistrer_evenement()
revoke all on function public.bil_enregistrer_evenement(text, uuid, jsonb) from public;
--ms comment : Gives the right to call to visitors and members: bil_enregistrer_evenement()
grant execute on function public.bil_enregistrer_evenement(text, uuid, jsonb) to anon, authenticated;

-- Le tableau de bord : chaque evenement, ses types, ses codes, ses liens de
-- suivi et ses chiffres. Les billets comptent les entrees ; les extras et
-- les dons ont leurs propres chiffres.
--ms comment : Function: events of an organiser with their sales; secret = password of our own server, membre = account of the organiser
create or replace function public.bil_mes_evenements(secret text, membre uuid)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', e.id, 'soiree_id', e.soiree_id, 'titre', e.titre, 'ville', e.ville, 'lieu', e.lieu,
      'adresse', e.adresse, 'debut', e.debut, 'description', e.description, 'statut', e.statut,
      'capacite', e.capacite, 'liste_attente', e.liste_attente, 'vente_porte', e.vente_porte, 'rappel', e.rappel,
      'cle_scan', e.cle_scan, 'questions', e.questions, 'noms_par_billet', e.noms_par_billet, 'conditions', e.conditions,
      'infolettre', e.infolettre, 'message_achat', e.message_achat, 'frais_acheteur', e.frais_acheteur,
      'retenues', e.retenues, 'publier_le', e.publier_le, 'reporte_de', e.reporte_de, 'serie', e.serie,
      'types', coalesce((select jsonb_agg(jsonb_build_object(
          'id', t.id, 'nom', t.nom, 'description', t.description, 'genre', t.genre, 'prix', t.prix, 'prix_libre', t.prix_libre,
          'quantite', t.quantite, 'vendus', t.vendus, 'places', t.places, 'debut_vente', t.debut_vente,
          'fin_vente', t.fin_vente, 'min', t.min_commande, 'max', t.max_commande, 'cache', t.cache,
          'apres', t.ouvre_apres, 'actif', t.actif) order by t.ordre)
        from public.types_billets t where t.evenement = e.id and not t.invites), '[]'::jsonb),
      'codes', coalesce((select jsonb_agg(jsonb_build_object(
          'code', p.code, 'rabais_pc', p.rabais_pc, 'rabais_fixe', p.rabais_fixe, 'max', p.max, 'utilises', p.utilises,
          'fin', p.fin, 'types', p.types, 'debloque', p.debloque) order by p.code)
        from public.codes_promo p where p.evenement = e.id and p.actif), '[]'::jsonb),
      'liens', coalesce((select jsonb_agg(jsonb_build_object('code', l.code, 'nom', l.nom, 'vues', l.vues) order by l.nom)
        from public.liens_suivi l where l.evenement = e.id and l.actif), '[]'::jsonb),
      'vendus', n.en_ligne, 'invites', n.invite, 'porte', n.porte, 'manuel', n.manuel, 'extras', n.extras,
      'entres', n.entres,
      -- Ce qui est passe par Stripe : en ligne, et par carte a la porte.
      'brut', coalesce((select sum(c.montant - c.rembourse_montant) from public.commandes_billets c
                         where c.evenement = e.id and c.statut in ('payee', 'remboursee') and c.stripe_session is not null), 0),
      -- Ce que la porte a encaisse elle-meme, comptant ou au terminal.
      'porte_montant', coalesce((select sum(c.montant - c.rembourse_montant) from public.commandes_billets c
                         where c.evenement = e.id and c.statut = 'payee' and c.source = 'porte' and c.stripe_session is null), 0),
      'manuel_montant', coalesce((select sum(c.montant - c.rembourse_montant) from public.commandes_billets c
                         where c.evenement = e.id and c.statut = 'payee' and c.source = 'manuel'), 0),
      'dons', coalesce((select sum((x->>'prix')::integer * (x->>'quantite')::integer)
                          from public.commandes_billets c, jsonb_array_elements(c.lignes) x
                         where c.evenement = e.id and c.statut = 'payee' and x->>'genre' = 'don'), 0),
      'commission', coalesce((select sum(c.commission - c.commission_rendue) from public.commandes_billets c
                         where c.evenement = e.id and c.statut in ('payee', 'remboursee')), 0),
      'attente', (select count(*) from public.liste_attente a where a.evenement = e.id),
      'attente_a_prevenir', (select count(*) from public.liste_attente a where a.evenement = e.id and a.prevenu is null and a.motif = 'complet'),
      'paniers', (select count(distinct c.courriel) from public.commandes_billets c
                   where c.evenement = e.id and c.source = 'en_ligne' and c.courriel is not null
                     and (c.statut = 'expiree' or (c.statut = 'ouverte' and c.cree < now() - interval '35 minutes'))
                     and not exists (select 1 from public.commandes_billets y
                                      where y.evenement = c.evenement and y.courriel = c.courriel and y.statut in ('payee', 'remboursee')))
    ) order by e.debut desc)
      from public.evenements_billetterie e
      cross join lateral (
        select count(*) filter (where x.genre = 'billet' and c.source = 'en_ligne') as en_ligne,
               count(*) filter (where x.genre = 'billet' and c.source = 'invite') as invite,
               count(*) filter (where x.genre = 'billet' and c.source = 'porte') as porte,
               count(*) filter (where x.genre = 'billet' and c.source = 'manuel') as manuel,
               count(*) filter (where x.genre = 'extra') as extras,
               count(*) filter (where x.genre = 'billet' and b.scanne is not null) as entres
          from public.billets b
          join public.types_billets x on x.id = b.type
          join public.commandes_billets c on c.id = b.commande
         where b.evenement = e.id and b.statut = 'valide'
      ) n
     where e.organisateur = bil_mes_evenements.membre
  ), '[]'::jsonb);
end; $$;
--ms comment : Takes back every right from everybody: bil_mes_evenements()
revoke all on function public.bil_mes_evenements(text, uuid) from public;
--ms comment : Gives the right to call to visitors and members: bil_mes_evenements()
grant execute on function public.bil_mes_evenements(text, uuid) to anon, authenticated;

-- Changer l'etat d'une soiree sans toucher au reste (annuler, terminer).
--ms comment : Function: publishes, closes or cancels an event; secret = password of our own server, membre = account of the organiser, evenement = event concerned, statut = state
create or replace function public.bil_changer_statut(secret text, membre uuid, evenement uuid, statut text)
returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  update public.evenements_billetterie e set statut = bil_changer_statut.statut
   where e.id = bil_changer_statut.evenement and e.organisateur = bil_changer_statut.membre;
  return found;
end; $$;
--ms comment : Takes back every right from everybody: bil_changer_statut()
revoke all on function public.bil_changer_statut(text, uuid, uuid, text) from public;
--ms comment : Gives the right to call to visitors and members: bil_changer_statut()
grant execute on function public.bil_changer_statut(text, uuid, uuid, text) to anon, authenticated;

-- Une nouvelle cle de scan, quand un portier ne doit plus entrer.
--ms comment : Function: makes a new key for the door scanner; the old one stops working; secret = password of our own server, membre = account of the organiser, evenement = event concerned
create or replace function public.bil_nouvelle_cle(secret text, membre uuid, evenement uuid)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : key
  cle text;
begin
  perform public.bil_garde(secret);
  update public.evenements_billetterie e set cle_scan = encode(extensions.gen_random_bytes(12), 'hex')
   where e.id = evenement and e.organisateur = membre
  returning e.cle_scan into cle;
  return cle;
end; $$;
--ms comment : Takes back every right from everybody: bil_nouvelle_cle()
revoke all on function public.bil_nouvelle_cle(text, uuid, uuid) from public;
--ms comment : Gives the right to call to visitors and members: bil_nouvelle_cle()
grant execute on function public.bil_nouvelle_cle(text, uuid, uuid) to anon, authenticated;

-- L'export : une ligne par billet, pour l'organisateur seul, avec les
-- reponses aux questions, le consentement a l'infolettre, le lien de suivi
-- et la note de la commande.
--ms comment : Function: every ticket of an event, for a spreadsheet; secret = password of our own server, membre = account of the organiser, evenement = event concerned
create or replace function public.bil_export(secret text, membre uuid, evenement uuid)
returns table (code text, type text, genre text, prix integer, nom text, detenteur text, courriel text, source text, code_promo text,
               --ms comment : link
               lien text, achete timestamptz, statut text, scanne timestamptz, scanne_par text, infolettre boolean, reponses text, note text)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  return query
  select b.code, t.nom, t.genre, b.prix, c.nom, coalesce(b.detenteur, c.nom), coalesce(b.courriel_detenteur, c.courriel),
         c.source, c.code_promo, c.lien, c.payee, b.statut, b.scanne, b.scanne_par, c.infolettre,
         (select string_agg((r->>'q') || ' : ' || (r->>'r'), ' | ') from jsonb_array_elements(coalesce(c.reponses, '[]'::jsonb)) r where r->>'r' <> ''),
         c.note
    from public.billets b
    join public.types_billets t on t.id = b.type
    join public.commandes_billets c on c.id = b.commande
    join public.evenements_billetterie e on e.id = b.evenement
   where b.evenement = bil_export.evenement and e.organisateur = membre
   order by c.payee, c.nom, b.cree;
end; $$;
--ms comment : Takes back every right from everybody: bil_export()
revoke all on function public.bil_export(text, uuid, uuid) from public;
--ms comment : Gives the right to call to visitors and members: bil_export()
grant execute on function public.bil_export(text, uuid, uuid) to anon, authenticated;

-- ═══ CE QUE L'ACHETEUR LIT ═══ Un evenement en vente, par son identifiant
-- ou par la soiree du calendrier. Ni courriel, ni compte Stripe, ni cle.
-- Avec un code : les billets caches qu'il ouvre, et le rabais par type.
-- Le prix de chaque type est celui que paie l'acheteur, tout inclus ;
-- `frais` dit la part de frais de service qu'il contient quand
-- l'organisateur les ajoute a son prix. Pas `stable` : la lecture met en
-- vente les brouillons dont l'heure est venue.
--ms comment : Function: what a buyer sees of an event; evenement = event concerned, soiree = party of the calendar, code = code
create or replace function public.bil_evenement_public(evenement uuid default null, soiree text default null, code text default null)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : event being read
  e record;
  --ms comment : discount code found
  p public.codes_promo;
begin
  perform public.bil_publier_dus();
  select x.*, o.nom as org, (o.tps is not null or o.tvq is not null) as taxes into e
    from public.evenements_billetterie x
    join public.organisateurs o on o.membre = x.organisateur
   where (x.id = bil_evenement_public.evenement or (bil_evenement_public.evenement is null and x.soiree_id = soiree))
     and x.statut = 'en_vente' and o.pret and x.debut > now() - interval '12 hours'
   order by x.cree desc
   limit 1;
  if not found then return null; end if;
  if nullif(trim(coalesce(code, '')), '') is not null then
    p := public.bil_code(e.id, code);
  end if;
  return jsonb_build_object(
    'id', e.id, 'soiree_id', e.soiree_id, 'titre', e.titre, 'ville', e.ville, 'lieu', e.lieu,
    'adresse', e.adresse, 'debut', e.debut, 'description', e.description, 'organisateur', e.org,
    'taxes', e.taxes, 'attente', e.liste_attente, 'reporte_de', e.reporte_de,
    'questions', e.questions, 'noms_par_billet', e.noms_par_billet, 'conditions', e.conditions, 'infolettre', e.infolettre,
    'code', case when nullif(trim(coalesce(code, '')), '') is null then null
                 else jsonb_build_object('code', upper(trim(code)), 'valide', p.id is not null) end,
    'types', coalesce((select jsonb_agg(jsonb_build_object(
        'id', t.id, 'nom', t.nom, 'description', t.description, 'genre', t.genre, 'prix', u.paye, 'frais', u.paye - t.prix,
        'prix_libre', t.prix_libre, 'places', t.places, 'min', t.min_commande, 'max', t.max_commande,
        'bientot', case when t.debut_vente > now() then t.debut_vente end,
        'rabais', u.paye - v.paye,
        'restant', case when (t.fin_vente is not null and t.fin_vente < now()) then 0 else public.bil_restant(t.id) end
      ) order by t.ordre)
      from public.types_billets t
      cross join lateral public.bil_tarif_unite(t.genre, t.prix_libre, t.prix, e.frais_acheteur) u
      cross join lateral public.bil_tarif_unite(t.genre, t.prix_libre,
        t.prix - case when t.prix_libre then 0 else public.bil_rabais(p, t.id, t.prix) end, e.frais_acheteur) v
     where t.evenement = e.id and t.actif and not t.invites
       and (not t.cache or (p.id is not null and p.debloque and (p.types is null or t.id = any (p.types))))
       and (t.ouvre_apres is null or public.bil_restant(t.ouvre_apres) = 0)), '[]'::jsonb),
    -- Les autres dates de la meme serie, encore a venir.
    'autres_dates', coalesce((select jsonb_agg(jsonb_build_object('id', y.id, 'debut', y.debut) order by y.debut)
      from public.evenements_billetterie y
     where y.id <> e.id and y.statut = 'en_vente' and y.debut > now()
       and coalesce(y.serie, y.id) = coalesce(e.serie, e.id)), '[]'::jsonb));
end; $$;
--ms comment : Takes back every right from everybody: bil_evenement_public()
revoke all on function public.bil_evenement_public(uuid, text, text) from public;
--ms comment : Gives the right to call to visitors and members: bil_evenement_public()
grant execute on function public.bil_evenement_public(uuid, text, text) to anon, authenticated;

-- Une visite par un lien de suivi.
--ms comment : Function: counts a visit through a tracked link; secret = password of our own server, evenement = event concerned, lien = link
create or replace function public.bil_vue_lien(secret text, evenement uuid, lien text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  update public.liens_suivi l set vues = l.vues + 1
   where l.evenement = bil_vue_lien.evenement and l.code = lower(trim(bil_vue_lien.lien)) and l.actif;
end; $$;
--ms comment : Takes back every right from everybody: bil_vue_lien()
revoke all on function public.bil_vue_lien(text, uuid, text) from public;
--ms comment : Gives the right to call to visitors and members: bil_vue_lien()
grant execute on function public.bil_vue_lien(text, uuid, text) to anon, authenticated;

-- ═══ OUVRIR UNE COMMANDE, par la passerelle ═══ `panier` = [{type,
-- quantite, prix?, noms?}] (prix : seulement pour un prix libre ou un don ;
-- noms : un par unite quand l'organisateur demande un nom par billet), dix
-- unites au plus hors dons. `reponses` : une reponse par question, dans
-- l'ordre. `lien` : le code du lien de suivi. `accepte` : l'acheteur a
-- coche les conditions de l'organisateur. Rend de quoi ouvrir la session
-- Stripe sur le compte de l'organisateur. Une commande gratuite est payee
-- sur-le-champ.
--ms comment : Function: opens an order: checks stock, prices and code, then holds the tickets; secret = password of our own server, evenement = event concerned, panier = cart received from the page, nom = name, courriel = email address, langue = language, code = code, lien = link, reponses = answers to the questions, infolettre = newsletter agreement, accepte = true when the terms were accepted
create or replace function public.bil_ouvrir_commande(
  --ms comment : password of our own server
  secret text, evenement uuid, panier jsonb, nom text, courriel text, langue text, code text default null,
  --ms comment : link
  lien text default null, reponses jsonb default null, infolettre boolean default false, accepte boolean default false
)
returns table (id uuid, montant integer, commission integer, stripe_compte text, titre text, lignes jsonb)
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : event being handled
  ev record;
  --ms comment : line being read
  l jsonb;
  --ms comment : ticket type of the line
  tb record;
  --ms comment : quantity asked
  q integer;
  --ms comment : price, in cents
  prix integer;
  --ms comment : result being built
  r integer;
  --ms comment : price of one ticket, worked out
  u record;
  --ms comment : total to pay, in cents
  total integer := 0;
  --ms comment : total commission, in cents
  com integer := 0;
  --ms comment : total discount, in cents
  rab integer := 0;
  --ms comment : counter
  n integer := 0;
  --ms comment : tickets that got the discount
  avec_rabais integer := 0;
  --ms comment : lines once checked
  propres jsonb := '[]'::jsonb;
  --ms comment : names of the holders
  noms jsonb;
  --ms comment : answers once checked
  rep jsonb := '[]'::jsonb;
  --ms comment : question being read
  qu jsonb;
  --ms comment : answer being read
  val text;
  --ms comment : counter
  i integer;
  --ms comment : discount code found
  p public.codes_promo;
  --ms comment : id of the new order
  cid uuid;
  --ms comment : tracked link found
  lien_lu text;
begin
  perform public.bil_garde(secret);
  perform public.bil_publier_dus();
  select e.id, e.titre, e.questions, e.noms_par_billet, e.conditions, e.infolettre, e.frais_acheteur, o.stripe_compte into ev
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
  if ev.conditions is not null and not coalesce(accepte, false) then
    raise exception 'conditions refusees' using errcode = 'check_violation';
  end if;
  -- Les reponses, question par question. Un choix doit etre l'un des choix
  -- offerts ; une case cochee vaut « oui ».
  for i in 0 .. jsonb_array_length(ev.questions) - 1 loop
    qu := ev.questions->i;
    val := left(trim(coalesce(case when jsonb_typeof(reponses) = 'array' then reponses->>i end, '')), 500);
    if qu->>'genre' = 'case' then
      val := case when val in ('oui', 'true', '1') then 'oui' else '' end;
    elsif qu->>'genre' = 'choix' and val <> '' and not coalesce(qu->'choix' ? val, false) then
      raise exception 'reponses manquantes' using errcode = 'check_violation';
    end if;
    if coalesce((qu->>'obligatoire')::boolean, false) and val = '' then
      raise exception 'reponses manquantes' using errcode = 'check_violation';
    end if;
    rep := rep || jsonb_build_object('q', left(coalesce(qu->>'libelle', ''), 200), 'r', val);
  end loop;
  -- Une seule commande a la fois pose ses verrous : les places et le code.
  -- Le code se lit APRES le verrou : lu avant, son compte d'usages pouvait
  -- dater d'avant la commande qui venait de le prendre.
  perform 1 from public.evenements_billetterie e where e.id = ev.id for update;
  if nullif(trim(coalesce(code, '')), '') is not null then
    p := public.bil_code(ev.id, code);
    if p.id is null then
      -- Un code qui existe mais dont tous les usages sont pris n'est pas
      -- un code invalide : l'acheteur doit savoir qu'il est arrive trop tard.
      if exists (select 1 from public.codes_promo x
                  where x.evenement = ev.id and x.code = upper(trim(bil_ouvrir_commande.code)) and x.actif
                    and (x.fin is null or x.fin > now()) and x.max is not null and x.utilises >= x.max) then
        raise exception 'code epuise' using errcode = 'check_violation';
      end if;
      raise exception 'code invalide' using errcode = 'check_violation';
    end if;
  end if;
  for l in select * from jsonb_array_elements(panier) loop
    q := (l->>'quantite')::integer;
    if q is null or q < 1 then continue; end if;
    select t.* into tb from public.types_billets t
     where t.id = (l->>'type')::uuid and t.evenement = ev.id;
    if not found or not public.bil_ouvert(tb.id)
       or (tb.cache and not (p.id is not null and p.debloque and (p.types is null or tb.id = any (p.types)))) then
      raise exception 'billet indisponible' using errcode = 'check_violation';
    end if;
    if q < tb.min_commande or q > tb.max_commande then
      raise exception 'quantite refusee' using errcode = 'check_violation';
    end if;
    if public.bil_restant(tb.id) < q then
      raise exception 'complet' using errcode = 'check_violation';
    end if;
    prix := tb.prix;
    if tb.prix_libre and (l->>'prix') is not null then
      prix := least(500000, greatest(tb.prix, (l->>'prix')::integer));
    end if;
    -- Pas de rabais sur un prix libre ni sur un don : l'acheteur choisit.
    r := case when tb.prix_libre then 0 else public.bil_rabais(p, tb.id, prix) end;
    select * into u from public.bil_tarif_unite(tb.genre, tb.prix_libre, prix - r, ev.frais_acheteur);
    -- Le nom de chaque billet, quand l'organisateur le demande.
    noms := null;
    if ev.noms_par_billet and tb.genre = 'billet' then
      if coalesce(jsonb_typeof(l->'noms'), '') <> 'array' or jsonb_array_length(l->'noms') < q then
        raise exception 'noms manquants' using errcode = 'check_violation';
      end if;
      select jsonb_agg(left(trim(coalesce(a.v #>> '{}', '')), 120) order by a.o) into noms
        from jsonb_array_elements(l->'noms') with ordinality a(v, o)
       where a.o <= q;
      if exists (select 1 from jsonb_array_elements_text(noms) x where trim(x) = '') then
        raise exception 'noms manquants' using errcode = 'check_violation';
      end if;
    end if;
    if r > 0 then avec_rabais := avec_rabais + q; end if;
    if tb.genre <> 'don' then n := n + q; end if;
    total := total + q * u.paye;
    rab := rab + q * r;
    com := com + q * u.com;
    propres := propres || jsonb_strip_nulls(jsonb_build_object('type', tb.id, 'nom', tb.nom, 'genre', tb.genre, 'prix', u.paye,
      'quantite', q, 'places', tb.places, 'rabais', r, 'commission', u.com, 'noms', noms));
  end loop;
  if n < 1 or n > 10 then
    raise exception 'quantite refusee' using errcode = 'check_violation';
  end if;
  -- Un code qui ne s'applique a rien de ce panier ne compte pas ; un code
  -- limite ne depasse jamais son nombre, commandes ouvertes comprises.
  if p.id is not null and p.max is not null and avec_rabais > 0 and p.utilises + avec_rabais + coalesce((
      select sum((x->>'quantite')::integer) from public.commandes_billets c, jsonb_array_elements(c.lignes) x
       where c.evenement = ev.id and c.statut = 'ouverte' and c.cree > now() - interval '35 minutes'
         and c.code_promo = p.code and (x->>'rabais')::integer > 0), 0) > p.max then
    raise exception 'code epuise' using errcode = 'check_violation';
  end if;
  select x.code into lien_lu from public.liens_suivi x
   where x.evenement = ev.id and x.code = lower(trim(coalesce(bil_ouvrir_commande.lien, ''))) and x.actif;
  insert into public.commandes_billets (evenement, lignes, nom, courriel, langue, montant, commission, code_promo, rabais,
                                        lien, reponses, infolettre)
  values (ev.id, propres, left(trim(bil_ouvrir_commande.nom), 120), lower(trim(bil_ouvrir_commande.courriel)),
          case when bil_ouvrir_commande.langue = 'en' then 'en' else 'fr' end, total, com,
          case when avec_rabais > 0 then p.code end, rab,
          lien_lu, case when jsonb_array_length(rep) > 0 then rep end, ev.infolettre and coalesce(bil_ouvrir_commande.infolettre, false))
  returning commandes_billets.id into cid;
  return query select cid, total, com, ev.stripe_compte, ev.titre, propres;
end; $$;
--ms comment : Takes back every right from everybody: bil_ouvrir_commande()
revoke all on function public.bil_ouvrir_commande(text, uuid, jsonb, text, text, text, text, text, jsonb, boolean, boolean) from public;
--ms comment : Gives the right to call to visitors and members: bil_ouvrir_commande()
grant execute on function public.bil_ouvrir_commande(text, uuid, jsonb, text, text, text, text, text, jsonb, boolean, boolean) to anon, authenticated;

--ms comment : Function: links the Stripe payment to the order; secret = password of our own server, commande = order concerned, session = Stripe payment page
create or replace function public.bil_noter_session(secret text, commande uuid, session text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  update public.commandes_billets c set stripe_session = session where c.id = commande and c.statut = 'ouverte';
end; $$;
--ms comment : Takes back every right from everybody: bil_noter_session()
revoke all on function public.bil_noter_session(text, uuid, text) from public;
--ms comment : Gives the right to call to visitors and members: bil_noter_session()
grant execute on function public.bil_noter_session(text, uuid, text) to anon, authenticated;

-- Cree les billets d'une commande qui vient d'etre payee : `places` billets
-- par unite, chacun au prix et a la commission de sa part, au nom donne
-- pour son unite s'il y en a un. Un don ne fait pas de billet.
--ms comment : Function: creates the tickets of a paid order; c = order being handled, scanne_par = who scanned it
create or replace function public.bil_emettre(c public.commandes_billets, scanne_par text default null)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : line being read
  l jsonb;
  --ms comment : price of one ticket, worked out
  u integer;
  --ms comment : key being made or counter
  k integer;
  --ms comment : people let in by one ticket
  places integer;
begin
  for l in select * from jsonb_array_elements(c.lignes) loop
    places := coalesce((l->>'places')::integer, 1);
    update public.types_billets t set vendus = t.vendus + (l->>'quantite')::integer where t.id = (l->>'type')::uuid;
    if coalesce(l->>'genre', 'billet') = 'don' then continue; end if;
    for u in 0 .. (l->>'quantite')::integer - 1 loop
      for k in 1 .. places loop
        insert into public.billets (commande, type, evenement, prix, commission, detenteur, scanne, scanne_par)
        values (c.id, (l->>'type')::uuid, c.evenement, (l->>'prix')::integer / places, coalesce((l->>'commission')::integer, 0) / places,
                coalesce(nullif(l->'noms'->>u, ''), c.nom),
                case when bil_emettre.scanne_par is not null then now() end, nullif(bil_emettre.scanne_par, ''));
      end loop;
    end loop;
  end loop;
end; $$;
--ms comment : Takes back every right from everybody, visitors and members: bil_emettre()
revoke all on function public.bil_emettre(public.commandes_billets, text) from public, anon, authenticated;

-- ═══ PAYER, constate chez Stripe par la passerelle ═══ Par la session
-- (paiement) ou par l'identifiant (commande gratuite, `session` nul et
-- montant nul). Ne rend la commande et ses billets que la PREMIERE fois :
-- le webhook et le retour du navigateur peuvent arriver tous les deux, le
-- courriel ne part qu'une fois. `courriel` : celui que Stripe a demande,
-- pour une vente a la porte payee par carte (la porte ne le connait pas) ;
-- ses billets naissent deja entres.
--ms comment : Function: marks an order as paid and creates its tickets; secret = password of our own server, session = Stripe payment page, paye = amount really paid, in cents, commande = order concerned, courriel_stripe = email typed on the Stripe page
create or replace function public.bil_payer_commande(secret text, session text, paye integer, commande uuid default null, courriel_stripe text default null)
returns table (id uuid, evenement uuid, titre text, lieu text, debut timestamptz, nom text, courriel text, langue text, montant integer,
               --ms comment : tickets created
               billets jsonb, org_courriel text, org_notifier boolean, message text)
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : order being handled
  c public.commandes_billets;
begin
  perform public.bil_garde(secret);
  update public.commandes_billets x set statut = 'payee', payee = now(),
         courriel = coalesce(x.courriel, case when courriel_stripe ~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
                                               and char_length(courriel_stripe) <= 200
                                              then lower(trim(courriel_stripe)) end)
   where x.statut = 'ouverte'
     and ((session is not null and x.stripe_session = session and paye >= x.montant)
       or (session is null and x.id = commande and x.montant = 0))
  returning * into c;
  if not found then return; end if;
  perform public.bil_emettre(c, case when c.source = 'porte' then coalesce(c.portier, 'porte') end);
  if c.code_promo is not null then
    update public.codes_promo p
       set utilises = p.utilises + (select coalesce(sum((x->>'quantite')::integer), 0) from jsonb_array_elements(c.lignes) x where (x->>'rabais')::integer > 0)
     where p.evenement = c.evenement and p.code = c.code_promo;
  end if;
  return query
  select c.id, e.id, e.titre, e.lieu, e.debut, c.nom, c.courriel, c.langue, c.montant,
         coalesce((select jsonb_agg(jsonb_build_object('code', b.code, 'type', t.nom) order by t.ordre, b.cree, b.code)
            from public.billets b join public.types_billets t on t.id = b.type where b.commande = c.id), '[]'::jsonb),
         o.courriel, o.notifier, e.message_achat
    from public.evenements_billetterie e join public.organisateurs o on o.membre = e.organisateur where e.id = c.evenement;
end; $$;
--ms comment : Takes back every right from everybody: bil_payer_commande()
revoke all on function public.bil_payer_commande(text, text, integer, uuid, text) from public;
--ms comment : Gives the right to call to visitors and members: bil_payer_commande()
grant execute on function public.bil_payer_commande(text, text, integer, uuid, text) to anon, authenticated;

-- ═══ UN BILLET, par son code ═══ Le code est le secret : qui l'a, a le
-- billet. Rend de quoi l'afficher, rien de plus.
--ms comment : Function: public view of one ticket; code = code
create or replace function public.bil_billet(code text)
returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'code', b.code, 'type', t.nom, 'genre', t.genre, 'prix', b.prix, 'nom', coalesce(b.detenteur, c.nom), 'statut', b.statut, 'scanne', b.scanne,
    'titre', e.titre, 'lieu', e.lieu, 'adresse', e.adresse, 'debut', e.debut, 'ville', e.ville, 'reporte_de', e.reporte_de,
    'statut_soiree', e.statut,
    'organisateur', o.nom, 'tps', o.tps, 'tvq', o.tvq, 'evenement', e.id,
    'transferable', b.statut = 'valide' and b.scanne is null and b.transferts < 3 and e.statut <> 'annule' and e.debut > now() - interval '2 hours')
    from public.billets b
    join public.types_billets t on t.id = b.type
    join public.commandes_billets c on c.id = b.commande
    join public.evenements_billetterie e on e.id = b.evenement
    join public.organisateurs o on o.membre = e.organisateur
   where b.code = bil_billet.code;
$$;
--ms comment : Takes back every right from everybody: bil_billet()
revoke all on function public.bil_billet(text) from public;
--ms comment : Gives the right to call to visitors and members: bil_billet()
grant execute on function public.bil_billet(text) to anon, authenticated;

-- ═══ TRANSFERER UN BILLET A UN AMI ═══ Gratuit, trois fois au plus, avant
-- l'entree. L'ancien code passe `transfere` et ne fait plus entrer
-- personne ; le nouveau part par courriel a l'ami.
--ms comment : Function: gives a ticket to somebody else; secret = password of our own server, code = code, nom = name, courriel = email address
create or replace function public.bil_transferer(secret text, code text, nom text, courriel text)
returns table (nouveau text, type text, titre text, lieu text, debut timestamptz, ancien_nom text, ancien_courriel text, langue text)
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : ticket being handled
  b record;
  --ms comment : new code of the ticket
  neuf text;
begin
  perform public.bil_garde(secret);
  select x.*, c.nom as cnom, c.courriel as ccourriel, c.langue as clangue, t.nom as tnom, e.titre as etitre, e.lieu as elieu, e.debut as edebut
    into b
    from public.billets x
    join public.commandes_billets c on c.id = x.commande
    join public.types_billets t on t.id = x.type
    join public.evenements_billetterie e on e.id = x.evenement
   where x.code = lower(trim(bil_transferer.code)) and x.statut = 'valide' and x.scanne is null and x.transferts < 3
     and e.statut <> 'annule' and e.debut > now() - interval '2 hours'
   for update of x;
  if not found then
    raise exception 'transfert refuse' using errcode = 'check_violation';
  end if;
  update public.billets x set statut = 'transfere' where x.code = b.code;
  insert into public.billets (commande, type, evenement, prix, commission, detenteur, courriel_detenteur, transfere_de, transferts)
  values (b.commande, b.type, b.evenement, b.prix, b.commission, left(trim(nom), 120), lower(trim(courriel)), b.code, b.transferts + 1)
  returning billets.code into neuf;
  return query select neuf, b.tnom, b.etitre, b.elieu, b.edebut, coalesce(b.detenteur, b.cnom), coalesce(b.courriel_detenteur, b.ccourriel), b.clangue;
end; $$;
--ms comment : Takes back every right from everybody: bil_transferer()
revoke all on function public.bil_transferer(text, text, text, text) from public;
--ms comment : Gives the right to call to visitors and members: bil_transferer()
grant execute on function public.bil_transferer(text, text, text, text) to anon, authenticated;

-- ═══ RETROUVER SES BILLETS ═══ Les billets valides d'un courriel, pour les
-- soirees a venir. La passerelle ne les envoie qu'a ce courriel.
--ms comment : Function: tickets bought with an email address; secret = password of our own server, courriel = email address
create or replace function public.bil_billets_du_courriel(secret text, courriel text)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  return coalesce((
    select jsonb_agg(jsonb_build_object('titre', s.titre, 'lieu', s.lieu, 'debut', s.debut, 'billets', s.billets) order by s.debut)
      from (
        select e.titre, e.lieu, e.debut,
               jsonb_agg(jsonb_build_object('code', b.code, 'type', t.nom) order by t.ordre, b.cree) as billets
          from public.billets b
          join public.commandes_billets c on c.id = b.commande
          join public.types_billets t on t.id = b.type
          join public.evenements_billetterie e on e.id = b.evenement
         where b.statut = 'valide' and c.statut = 'payee' and e.debut > now() - interval '12 hours'
           and coalesce(b.courriel_detenteur, c.courriel) = lower(trim(bil_billets_du_courriel.courriel))
         group by e.id, e.titre, e.lieu, e.debut
      ) s
  ), '[]'::jsonb);
end; $$;
--ms comment : Takes back every right from everybody: bil_billets_du_courriel()
revoke all on function public.bil_billets_du_courriel(text, text) from public;
--ms comment : Gives the right to call to visitors and members: bil_billets_du_courriel()
grant execute on function public.bil_billets_du_courriel(text, text) to anon, authenticated;

-- ═══ LA LISTE D'ATTENTE ═══ `motif` : complet (prevenir quand des billets
-- se liberent, si l'organisateur a ouvert la liste d'attente) ou ouverture
-- (prevenir quand la vente ouvre, toujours propose).
--ms comment : Function: puts somebody on the waiting list; secret = password of our own server, evenement = event concerned, nom = name, courriel = email address, langue = language, motif = reason given
create or replace function public.bil_attendre(secret text, evenement uuid, nom text, courriel text, langue text, motif text default 'complet')
returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : id of the row created
  m text := case when bil_attendre.motif = 'ouverture' then 'ouverture' else 'complet' end;
begin
  perform public.bil_garde(secret);
  if not exists (select 1 from public.evenements_billetterie e
                  where e.id = bil_attendre.evenement and e.statut = 'en_vente' and (e.liste_attente or m = 'ouverture') and e.debut > now()) then
    raise exception 'evenement ferme' using errcode = 'check_violation';
  end if;
  if not public.bil_limite('attente:' || lower(trim(courriel)), 10, interval '1 hour') then
    raise exception 'trop de demandes' using errcode = 'program_limit_exceeded';
  end if;
  insert into public.liste_attente (evenement, nom, courriel, langue, motif)
  values (bil_attendre.evenement, left(trim(bil_attendre.nom), 120), lower(trim(bil_attendre.courriel)),
          case when bil_attendre.langue = 'en' then 'en' else 'fr' end, m)
  on conflict on constraint liste_attente_evenement_courriel_key do update set prevenu = null, nom = excluded.nom, motif = excluded.motif;
  return true;
end; $$;
--ms comment : Takes back every right from everybody: bil_attendre()
revoke all on function public.bil_attendre(text, uuid, text, text, text, text) from public;
--ms comment : Gives the right to call to visitors and members: bil_attendre()
grant execute on function public.bil_attendre(text, uuid, text, text, text, text) to anon, authenticated;

--ms comment : Function: waiting list of an event; secret = password of our own server, membre = account of the organiser, evenement = event concerned
create or replace function public.bil_attente(secret text, membre uuid, evenement uuid)
returns table (nom text, courriel text, cree timestamptz, prevenu timestamptz, motif text)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  return query select a.nom, a.courriel, a.cree, a.prevenu, a.motif
    from public.liste_attente a join public.evenements_billetterie e on e.id = a.evenement
   where a.evenement = bil_attente.evenement and e.organisateur = membre
   order by a.cree;
end; $$;
--ms comment : Takes back every right from everybody: bil_attente()
revoke all on function public.bil_attente(text, uuid, uuid) from public;
--ms comment : Gives the right to call to visitors and members: bil_attente()
grant execute on function public.bil_attente(text, uuid, uuid) to anon, authenticated;

-- Marque et rend les personnes a prevenir, dans l'ordre d'arrivee. `membre`
-- nul : la passerelle elle-meme, apres un remboursement. Seulement celles
-- qui attendent une place : celles qui attendent l'ouverture sont prevenues
-- par la tache des cinq minutes, a l'ouverture.
--ms comment : Function: next people to tell that seats are free; secret = password of our own server, membre = account of the organiser, evenement = event concerned, combien = how many rows at most
create or replace function public.bil_prevenir_attente(secret text, membre uuid, evenement uuid, combien integer default null)
returns table (nom text, courriel text, langue text, titre text)
language plpgsql security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  return query
  with choisis as (
    select a.id from public.liste_attente a join public.evenements_billetterie e on e.id = a.evenement
     where a.evenement = bil_prevenir_attente.evenement and a.prevenu is null and a.motif = 'complet'
       and (membre is null or e.organisateur = membre) and e.statut = 'en_vente' and e.debut > now()
     order by a.cree
     limit least(coalesce(combien, 1000), 1000)
  )
  update public.liste_attente a set prevenu = now()
    from choisis, public.evenements_billetterie e
   where a.id = choisis.id and e.id = a.evenement
  returning a.nom, a.courriel, a.langue, e.titre;
end; $$;
--ms comment : Takes back every right from everybody: bil_prevenir_attente()
revoke all on function public.bil_prevenir_attente(text, uuid, uuid, integer) from public;
--ms comment : Gives the right to call to visitors and members: bil_prevenir_attente()
grant execute on function public.bil_prevenir_attente(text, uuid, uuid, integer) to anon, authenticated;

-- La vente vient d'ouvrir : les personnes qui l'attendaient, marquees et
-- rendues une fois. Pour la tache des cinq minutes de la passerelle.
--ms comment : Function: waiting lists to tell now that sales are open; secret = password of our own server
create or replace function public.bil_ouvertures(secret text)
returns table (nom text, courriel text, langue text, titre text, evenement uuid)
language plpgsql security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  perform public.bil_publier_dus();
  return query
  with choisis as (
    select a.id from public.liste_attente a join public.evenements_billetterie e on e.id = a.evenement
     where a.motif = 'ouverture' and a.prevenu is null and e.statut = 'en_vente' and e.debut > now()
       and exists (select 1 from public.types_billets t
                    where t.evenement = e.id and t.genre = 'billet' and not t.cache and public.bil_ouvert(t.id))
     order by a.cree
     limit 1000
  )
  update public.liste_attente a set prevenu = now()
    from choisis, public.evenements_billetterie e
   where a.id = choisis.id and e.id = a.evenement
  returning a.nom, a.courriel, a.langue, e.titre, e.id;
end; $$;
--ms comment : Takes back every right from everybody: bil_ouvertures()
revoke all on function public.bil_ouvertures(text) from public;
--ms comment : Gives the right to call to visitors and members: bil_ouvertures()
grant execute on function public.bil_ouvertures(text) to anon, authenticated;

-- ═══ LA LISTE D'INVITES ═══ `invites` = [{nom, courriel?, places}], trois
-- cents au plus par envoi. Chaque invite a sa commande gratuite et ses
-- billets, sur un type reserve, cache, jamais en vente. Les invites
-- prennent d'abord les places retenues.
--ms comment : Function: creates free tickets for guests; secret = password of our own server, membre = account of the organiser, evenement = event concerned, invites = guests to add, langue = language
create or replace function public.bil_inviter(secret text, membre uuid, evenement uuid, invites jsonb, langue text)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : event being handled
  ev record;
  --ms comment : id of the ticket type
  tid uuid;
  --ms comment : code or guest being read
  g jsonb;
  --ms comment : people let in by one ticket
  places integer;
  --ms comment : order being handled
  c public.commandes_billets;
  --ms comment : tickets given
  rendus jsonb := '[]'::jsonb;
  --ms comment : seats taken
  pris integer := 0;
begin
  perform public.bil_garde(secret);
  select e.id, e.titre, e.lieu, e.debut into ev from public.evenements_billetterie e
   where e.id = bil_inviter.evenement and e.organisateur = membre and e.statut <> 'annule'
   for update;
  if not found then
    raise exception 'evenement inconnu' using errcode = 'check_violation';
  end if;
  if jsonb_typeof(invites) <> 'array' or jsonb_array_length(invites) < 1 or jsonb_array_length(invites) > 300 then
    raise exception 'invites illisibles' using errcode = 'check_violation';
  end if;
  select t.id into tid from public.types_billets t where t.evenement = ev.id and t.invites limit 1;
  if tid is null then
    insert into public.types_billets (evenement, nom, prix, quantite, cache, invites, ordre, max_commande)
    values (ev.id, 'Invité · Guest', 0, 100000, true, true, 99, 10)
    returning id into tid;
  end if;
  for g in select * from jsonb_array_elements(invites) loop
    places := least(10, greatest(1, coalesce((g->>'places')::integer, 1)));
    if nullif(trim(coalesce(g->>'nom', '')), '') is null then continue; end if;
    insert into public.commandes_billets (evenement, lignes, nom, courriel, langue, source, montant, commission, statut, payee)
    values (ev.id, jsonb_build_array(jsonb_build_object('type', tid, 'nom', 'Invité · Guest', 'prix', 0, 'quantite', places, 'places', 1, 'rabais', 0)),
            left(trim(g->>'nom'), 120), nullif(lower(trim(coalesce(g->>'courriel', ''))), ''),
            case when bil_inviter.langue = 'en' then 'en' else 'fr' end, 'invite', 0, 0, 'payee', now())
    returning * into c;
    perform public.bil_emettre(c);
    pris := pris + places;
    rendus := rendus || jsonb_build_object('commande', c.id, 'nom', c.nom, 'courriel', c.courriel, 'langue', c.langue,
      'billets', (select jsonb_agg(jsonb_build_object('code', b.code, 'type', 'Invité · Guest') order by b.cree, b.code)
                    from public.billets b where b.commande = c.id));
  end loop;
  update public.evenements_billetterie e set retenues = greatest(0, e.retenues - pris) where e.id = ev.id;
  return jsonb_build_object('titre', ev.titre, 'lieu', ev.lieu, 'debut', ev.debut, 'invites', rendus);
end; $$;
--ms comment : Takes back every right from everybody: bil_inviter()
revoke all on function public.bil_inviter(text, uuid, uuid, jsonb, text) from public;
--ms comment : Gives the right to call to visitors and members: bil_inviter()
grant execute on function public.bil_inviter(text, uuid, uuid, jsonb, text) to anon, authenticated;

-- ═══ LES COMMANDES, pour l'organisateur ═══
--ms comment : Function: orders of an event; secret = password of our own server, membre = account of the organiser, evenement = event concerned
create or replace function public.bil_commandes(secret text, membre uuid, evenement uuid)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', c.id, 'cree', c.cree, 'payee', c.payee, 'nom', c.nom, 'courriel', c.courriel, 'source', c.source,
      'statut', c.statut, 'montant', c.montant, 'rabais', c.rabais, 'code_promo', c.code_promo,
      'commission', c.commission - c.commission_rendue, 'rembourse', c.rembourse_montant, 'portier', c.portier,
      -- Payee par Stripe : un remboursement passe par la carte.
      'carte', c.stripe_session is not null, 'lien', c.lien, 'reponses', c.reponses, 'infolettre', c.infolettre, 'note', c.note,
      'dons', coalesce((select sum((x->>'prix')::integer * (x->>'quantite')::integer) from jsonb_array_elements(c.lignes) x
                         where x->>'genre' = 'don'), 0),
      'billets', coalesce((select jsonb_agg(jsonb_build_object('code', b.code, 'type', t.nom, 'genre', t.genre, 'prix', b.prix, 'statut', b.statut,
                    'scanne', b.scanne, 'detenteur', coalesce(b.detenteur, c.nom)) order by t.ordre, b.cree)
                    from public.billets b join public.types_billets t on t.id = b.type where b.commande = c.id), '[]'::jsonb)
    ) order by c.payee desc nulls last)
      from public.commandes_billets c join public.evenements_billetterie e on e.id = c.evenement
     where c.evenement = bil_commandes.evenement and e.organisateur = membre and c.statut in ('payee', 'remboursee')
  ), '[]'::jsonb);
end; $$;
--ms comment : Takes back every right from everybody: bil_commandes()
revoke all on function public.bil_commandes(text, uuid, uuid) from public;
--ms comment : Gives the right to call to visitors and members: bil_commandes()
grant execute on function public.bil_commandes(text, uuid, uuid) to anon, authenticated;

-- Corriger le nom ou le courriel d'une commande (une faute de frappe), et
-- sa note interne.
--ms comment : Function: corrects the name, email or note of an order; secret = password of our own server, membre = account of the organiser, commande = order concerned, nom = name, courriel = email address, note = free note
create or replace function public.bil_modifier_commande(secret text, membre uuid, commande uuid, nom text, courriel text, note text default null)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : order before the change
  ancien text;
begin
  perform public.bil_garde(secret);
  select c.nom into ancien from public.commandes_billets c join public.evenements_billetterie e on e.id = c.evenement
   where c.id = commande and e.organisateur = membre for update of c;
  if not found then return false; end if;
  update public.commandes_billets c
     set nom = left(trim(bil_modifier_commande.nom), 120),
         courriel = case when c.source = 'en_ligne' or nullif(trim(coalesce(bil_modifier_commande.courriel, '')), '') is not null
                         then lower(trim(bil_modifier_commande.courriel)) end,
         note = nullif(left(trim(coalesce(bil_modifier_commande.note, '')), 1000), '')
   where c.id = commande;
  update public.billets b set detenteur = left(trim(bil_modifier_commande.nom), 120)
   where b.commande = bil_modifier_commande.commande and b.courriel_detenteur is null and b.detenteur = ancien;
  return true;
end; $$;
--ms comment : Takes back every right from everybody: bil_modifier_commande()
revoke all on function public.bil_modifier_commande(text, uuid, uuid, text, text, text) from public;
--ms comment : Gives the right to call to visitors and members: bil_modifier_commande()
grant execute on function public.bil_modifier_commande(text, uuid, uuid, text, text, text) to anon, authenticated;

-- Les billets d'une commande, pour les renvoyer. `membre` nul : la
-- passerelle elle-meme.
--ms comment : Function: tickets of one order; secret = password of our own server, membre = account of the organiser, commande = order concerned
create or replace function public.bil_commande_billets(secret text, membre uuid, commande uuid)
returns table (id uuid, evenement uuid, titre text, lieu text, debut timestamptz, nom text, courriel text, langue text, montant integer, billets jsonb)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  return query
  select c.id, e.id, e.titre, e.lieu, e.debut, c.nom, c.courriel, c.langue, c.montant,
         (select jsonb_agg(jsonb_build_object('code', b.code, 'type', t.nom) order by t.ordre, b.cree, b.code)
            from public.billets b join public.types_billets t on t.id = b.type
           where b.commande = c.id and b.statut = 'valide' and b.courriel_detenteur is null)
    from public.commandes_billets c join public.evenements_billetterie e on e.id = c.evenement
   where c.id = commande and c.statut = 'payee' and (membre is null or e.organisateur = membre);
end; $$;
--ms comment : Takes back every right from everybody: bil_commande_billets()
revoke all on function public.bil_commande_billets(text, uuid, uuid) from public;
--ms comment : Gives the right to call to visitors and members: bil_commande_billets()
grant execute on function public.bil_commande_billets(text, uuid, uuid) to anon, authenticated;

-- ═══ REMBOURSER ═══ En deux temps : la base dit quoi rembourser, la
-- passerelle rembourse chez Stripe, puis la base le note. Sans paiement
-- Stripe (invites, porte, gratuit), le deuxieme temps suffit : c'est une
-- annulation. `code` : un seul billet ; nul : toute la commande.
--ms comment : Function: works out what can be refunded; secret = password of our own server, membre = account of the organiser, commande = order concerned, code = code
create or replace function public.bil_a_rembourser(secret text, membre uuid, commande uuid, code text default null)
returns table (stripe_compte text, stripe_session text, source text, montant integer, commission integer)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  return query
  select o.stripe_compte, c.stripe_session, c.source,
         case when bil_a_rembourser.code is null then c.montant - c.rembourse_montant
              else (select b.prix from public.billets b where b.code = lower(bil_a_rembourser.code) and b.commande = c.id and b.statut = 'valide') end,
         case when bil_a_rembourser.code is null then c.commission - c.commission_rendue
              else least(c.commission - c.commission_rendue,
                         (select b.commission from public.billets b where b.code = lower(bil_a_rembourser.code) and b.commande = c.id)) end
    from public.commandes_billets c
    join public.evenements_billetterie e on e.id = c.evenement
    join public.organisateurs o on o.membre = e.organisateur
   where c.id = bil_a_rembourser.commande and c.statut = 'payee' and (bil_a_rembourser.membre is null or e.organisateur = bil_a_rembourser.membre)
     and (bil_a_rembourser.code is null or exists (select 1 from public.billets b where b.code = lower(bil_a_rembourser.code) and b.commande = c.id and b.statut = 'valide'));
end; $$;
--ms comment : Takes back every right from everybody: bil_a_rembourser()
revoke all on function public.bil_a_rembourser(text, uuid, uuid, text) from public;
--ms comment : Gives the right to call to visitors and members: bil_a_rembourser()
grant execute on function public.bil_a_rembourser(text, uuid, uuid, text) to anon, authenticated;

-- Rend le nombre de places liberees et la soiree, pour prevenir la liste
-- d'attente.
--ms comment : Function: saves a refund and cancels its tickets; secret = password of our own server, commande = order concerned, code = code, montant = amount, in cents, commission_rendue = commission given back, in cents
create or replace function public.bil_noter_remboursement(secret text, commande uuid, code text, montant integer, commission_rendue integer)
returns table (liberees integer, evenement uuid)
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : order being handled
  c public.commandes_billets;
  --ms comment : counter
  n integer := 0;
  --ms comment : line being read
  l jsonb;
  --ms comment : ticket type of the line
  tb record;
begin
  perform public.bil_garde(secret);
  select * into c from public.commandes_billets x where x.id = commande and x.statut = 'payee' for update;
  if not found then return; end if;
  if code is null then
    select count(*) into n from public.billets b join public.types_billets t on t.id = b.type
     where b.commande = c.id and b.statut = 'valide' and t.genre = 'billet';
    update public.billets b set statut = 'annule' where b.commande = c.id and b.statut in ('valide', 'transfere');
    for l in select * from jsonb_array_elements(c.lignes) loop
      update public.types_billets t set vendus = greatest(0, t.vendus - (l->>'quantite')::integer) where t.id = (l->>'type')::uuid;
    end loop;
  else
    select b.code, t.id as tid, t.places, t.genre into tb from public.billets b join public.types_billets t on t.id = b.type
     where b.code = lower(bil_noter_remboursement.code) and b.commande = c.id and b.statut = 'valide';
    if not found then return; end if;
    update public.billets b set statut = 'annule' where b.code = tb.code;
    n := case when tb.genre = 'billet' then 1 else 0 end;
    if tb.places = 1 then
      update public.types_billets t set vendus = greatest(0, t.vendus - 1) where t.id = tb.tid;
    end if;
  end if;
  update public.commandes_billets x
     set rembourse = now(),
         rembourse_montant = least(x.montant, x.rembourse_montant + greatest(0, coalesce(bil_noter_remboursement.montant, 0))),
         commission_rendue = least(x.commission, x.commission_rendue + greatest(0, coalesce(bil_noter_remboursement.commission_rendue, 0))),
         statut = case when not exists (select 1 from public.billets b where b.commande = x.id and b.statut = 'valide') then 'remboursee' else x.statut end
   where x.id = c.id;
  return query select n, c.evenement;
end; $$;
--ms comment : Takes back every right from everybody: bil_noter_remboursement()
revoke all on function public.bil_noter_remboursement(text, uuid, text, integer, integer) from public;
--ms comment : Gives the right to call to visitors and members: bil_noter_remboursement()
grant execute on function public.bil_noter_remboursement(text, uuid, text, integer, integer) to anon, authenticated;

-- ═══ LE MESSAGE AUX PARTICIPANTS ═══ Trois messages par soiree et par
-- jour. Un courriel par personne : l'acheteur, l'invite, l'ami a qui un
-- billet a ete transfere. `type` : seulement les detenteurs de ce type.
--ms comment : Function: addresses that get a message from the organiser; secret = password of our own server, membre = account of the organiser, evenement = event concerned, type = ticket type concerned
create or replace function public.bil_destinataires(secret text, membre uuid, evenement uuid, type uuid default null)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : event being handled
  ev record;
begin
  perform public.bil_garde(secret);
  select e.id, e.titre, o.nom as org, o.courriel as org_courriel into ev
    from public.evenements_billetterie e join public.organisateurs o on o.membre = e.organisateur
   where e.id = bil_destinataires.evenement and e.organisateur = bil_destinataires.membre;
  if not found then
    raise exception 'evenement inconnu' using errcode = 'check_violation';
  end if;
  if not public.bil_limite('message:' || ev.id, 3, interval '24 hours') then
    raise exception 'trop de messages' using errcode = 'program_limit_exceeded';
  end if;
  return jsonb_build_object('titre', ev.titre, 'organisateur', ev.org, 'repondre', ev.org_courriel,
    'destinataires', coalesce((
      select jsonb_agg(distinct jsonb_build_object('courriel', x.courriel, 'langue', x.langue))
        from (select coalesce(b.courriel_detenteur, c.courriel) as courriel, c.langue
                from public.billets b join public.commandes_billets c on c.id = b.commande
               where b.evenement = ev.id and b.statut = 'valide' and c.statut = 'payee'
                 and (bil_destinataires.type is null or b.type = bil_destinataires.type)) x
       where x.courriel is not null), '[]'::jsonb));
end; $$;
--ms comment : Takes back every right from everybody: bil_destinataires()
revoke all on function public.bil_destinataires(text, uuid, uuid, uuid) from public;
--ms comment : Gives the right to call to visitors and members: bil_destinataires()
grant execute on function public.bil_destinataires(text, uuid, uuid, uuid) to anon, authenticated;

-- ═══ LE RAPPEL DE LA VEILLE ═══ Appele par la tache planifiee de la
-- passerelle : les soirees qui commencent dans 18 a 30 heures et n'ont pas
-- eu leur rappel. Une ligne par personne et par soiree, avec ses billets.
-- Les commandes ouvertes oubliees passent expirees au meme passage.
--ms comment : Function: reminders to send before an event; secret = password of our own server
create or replace function public.bil_rappels(secret text)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : result being built
  r jsonb;
begin
  perform public.bil_garde(secret);
  perform public.bil_publier_dus();
  update public.commandes_billets c set statut = 'expiree' where c.statut = 'ouverte' and c.cree < now() - interval '2 hours';
  with soirees as (
    update public.evenements_billetterie e set rappel_envoye = now()
     where e.rappel and e.rappel_envoye is null and e.statut in ('en_vente', 'termine')
       and e.debut between now() + interval '18 hours' and now() + interval '30 hours'
    returning e.id, e.titre, e.lieu, e.adresse, e.debut
  )
  select coalesce(jsonb_agg(jsonb_build_object('titre', s.titre, 'lieu', s.lieu, 'adresse', s.adresse, 'debut', s.debut,
    'personnes', coalesce((
      select jsonb_agg(jsonb_build_object('courriel', p.courriel, 'nom', p.nom, 'langue', p.langue, 'billets', p.billets))
        from (select coalesce(b.courriel_detenteur, c.courriel) as courriel, min(coalesce(b.detenteur, c.nom)) as nom, min(c.langue) as langue,
                     jsonb_agg(jsonb_build_object('code', b.code, 'type', t.nom) order by b.cree) as billets
                from public.billets b join public.commandes_billets c on c.id = b.commande join public.types_billets t on t.id = b.type
               where b.evenement = s.id and b.statut = 'valide' and c.statut = 'payee'
                 and coalesce(b.courriel_detenteur, c.courriel) is not null
               group by coalesce(b.courriel_detenteur, c.courriel)) p), '[]'::jsonb))), '[]'::jsonb)
    into r
    from soirees s;
  return r;
end; $$;
--ms comment : Takes back every right from everybody: bil_rappels()
revoke all on function public.bil_rappels(text) from public;
--ms comment : Gives the right to call to visitors and members: bil_rappels()
grant execute on function public.bil_rappels(text) to anon, authenticated;

-- ═══ LE RAPPORT ═══ Par type, par jour de vente, par quart d'heure
-- d'entree, par source, par code promo et par lien de suivi.
--ms comment : Function: sales report of an event; secret = password of our own server, membre = account of the organiser, evenement = event concerned
create or replace function public.bil_rapport(secret text, membre uuid, evenement uuid)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  if not exists (select 1 from public.evenements_billetterie e where e.id = bil_rapport.evenement and e.organisateur = membre) then
    return null;
  end if;
  return jsonb_build_object(
    'types', coalesce((select jsonb_agg(jsonb_build_object('nom', t.nom, 'genre', t.genre, 'quantite', t.quantite, 'places', t.places, 'invites', t.invites,
        'billets', case when t.genre = 'don' then t.vendus
                        else (select count(*) from public.billets b where b.type = t.id and b.statut = 'valide') end,
        'entres', (select count(*) from public.billets b where b.type = t.id and b.statut = 'valide' and b.scanne is not null),
        'montant', case when t.genre = 'don'
                        then (select coalesce(sum((x->>'prix')::integer * (x->>'quantite')::integer), 0)
                                from public.commandes_billets c, jsonb_array_elements(c.lignes) x
                               where c.evenement = t.evenement and c.statut = 'payee' and x->>'type' = t.id::text)
                        else (select coalesce(sum(b.prix), 0) from public.billets b where b.type = t.id and b.statut = 'valide') end) order by t.ordre)
      from public.types_billets t where t.evenement = bil_rapport.evenement), '[]'::jsonb),
    'liens', coalesce((select jsonb_agg(jsonb_build_object('code', l.code, 'nom', l.nom, 'vues', l.vues, 'actif', l.actif,
        'commandes', (select count(*) from public.commandes_billets c where c.evenement = l.evenement and c.lien = l.code and c.statut = 'payee'),
        'billets', (select count(*) from public.billets b join public.commandes_billets c on c.id = b.commande
                     where c.evenement = l.evenement and c.lien = l.code and b.statut = 'valide'),
        'montant', (select coalesce(sum(c.montant - c.rembourse_montant), 0) from public.commandes_billets c
                     where c.evenement = l.evenement and c.lien = l.code and c.statut in ('payee', 'remboursee'))) order by l.nom)
      from public.liens_suivi l where l.evenement = bil_rapport.evenement), '[]'::jsonb),
    'jours', coalesce((select jsonb_agg(jsonb_build_object('jour', j.jour, 'billets', j.billets, 'montant', j.montant) order by j.jour)
      from (select (c.payee at time zone 'America/Toronto')::date as jour, count(b.code) as billets, coalesce(sum(b.prix), 0) as montant
              from public.commandes_billets c join public.billets b on b.commande = c.id
             where c.evenement = bil_rapport.evenement and c.source = 'en_ligne' and c.payee is not null and b.statut = 'valide'
             group by 1) j), '[]'::jsonb),
    'entrees', coalesce((select jsonb_agg(jsonb_build_object('quart', q.quart, 'entrees', q.n) order by q.quart)
      from (select to_timestamp(floor(extract(epoch from b.scanne) / 900) * 900) as quart, count(*) as n
              from public.billets b where b.evenement = bil_rapport.evenement and b.statut = 'valide' and b.scanne is not null
             group by 1) q), '[]'::jsonb),
    'sources', coalesce((select jsonb_agg(jsonb_build_object('source', s.source, 'billets', s.billets, 'montant', s.montant))
      from (select c.source, count(b.code) as billets, coalesce(sum(b.prix), 0) as montant
              from public.commandes_billets c join public.billets b on b.commande = c.id
             where c.evenement = bil_rapport.evenement and b.statut = 'valide' group by c.source) s), '[]'::jsonb),
    'codes', coalesce((select jsonb_agg(jsonb_build_object('code', p.code, 'utilises', p.utilises, 'max', p.max,
        'rabais', (select coalesce(sum(c.rabais), 0) from public.commandes_billets c
                    where c.evenement = p.evenement and c.code_promo = p.code and c.statut = 'payee')) order by p.code)
      from public.codes_promo p where p.evenement = bil_rapport.evenement), '[]'::jsonb),
    'remboursements', (select coalesce(sum(c.rembourse_montant), 0) from public.commandes_billets c where c.evenement = bil_rapport.evenement)
  );
end; $$;
--ms comment : Takes back every right from everybody: bil_rapport()
revoke all on function public.bil_rapport(text, uuid, uuid) from public;
--ms comment : Gives the right to call to visitors and members: bil_rapport()
grant execute on function public.bil_rapport(text, uuid, uuid) to anon, authenticated;

-- ═══ LA PORTE ═══ La liste, pour scanner sans reseau, et le scan lui-meme.
-- La cle de scan est la seule preuve demandee au portier. `depuis` : ne
-- rendre que ce qui a change, pour que les portes restent d'accord entre
-- elles sans tout recharger. Le portier voit des noms, jamais de courriel.
--ms comment : Function: list of tickets kept by the door phone; evenement = event concerned, cle = key, depuis = start of the period
create or replace function public.bil_liste_scan(evenement uuid, cle text, depuis timestamptz default null)
returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'titre', e.titre, 'lieu', e.lieu, 'debut', e.debut, 'maintenant', now(), 'complete', depuis is null,
    'vente_porte', e.vente_porte, 'capacite', e.capacite,
    -- La porte peut aussi faire payer par carte, sur le telephone de
    -- l'acheteur, quand le compte Stripe de l'organisateur est pret.
    'carte', e.vente_porte and o.pret and o.stripe_compte is not null,
    'types', case when e.vente_porte then coalesce((select jsonb_agg(jsonb_build_object(
        'id', t.id, 'nom', t.nom, 'genre', t.genre, 'prix', t.prix, 'carte', u.paye, 'places', t.places, 'restant', public.bil_restant(t.id)) order by t.ordre)
      from public.types_billets t cross join lateral public.bil_tarif_unite(t.genre, t.prix_libre, t.prix, e.frais_acheteur) u
     where t.evenement = e.id and t.actif and not t.invites and t.genre <> 'don'), '[]'::jsonb) else '[]'::jsonb end,
    'billets', coalesce((select jsonb_agg(jsonb_build_object(
        'code', b.code, 'type', t.nom, 'genre', t.genre, 'nom', coalesce(b.detenteur, c.nom), 'commande', b.commande, 'source', c.source,
        'statut', case when b.statut = 'valide' then 'valide' else 'annule' end, 'scanne', b.scanne, 'par', b.scanne_par))
      from public.billets b join public.types_billets t on t.id = b.type join public.commandes_billets c on c.id = b.commande
     where b.evenement = e.id and (depuis is null or b.modifie > depuis)), '[]'::jsonb))
    from public.evenements_billetterie e join public.organisateurs o on o.membre = e.organisateur
   where e.id = bil_liste_scan.evenement and e.cle_scan = cle;
$$;
--ms comment : Takes back every right from everybody: bil_liste_scan()
revoke all on function public.bil_liste_scan(uuid, text, timestamptz) from public;
--ms comment : Gives the right to call to visitors and members: bil_liste_scan()
grant execute on function public.bil_liste_scan(uuid, text, timestamptz) to anon, authenticated;

-- Rend « entre », « deja », « annule » ou « inconnu ». `quand` est l'heure
-- du scan sur le telephone : un scan fait hors reseau garde son heure vraie.
--ms comment : Function: checks a ticket at the door and marks it as used; evenement = event concerned, cle = key, code = code, portier = name of the person at the door, quand = date and time
create or replace function public.bil_scanner(evenement uuid, cle text, code text, portier text, quand timestamptz default null)
returns table (resultat text, type text, nom text, scanne timestamptz, par text, genre text)
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : ticket being handled
  b record;
  --ms comment : time used for the scan
  h timestamptz := least(now(), coalesce(quand, now()));
  --ms comment : person at the door
  qui text := nullif(left(trim(coalesce(portier, '')), 60), '');
begin
  if not exists (select 1 from public.evenements_billetterie e where e.id = bil_scanner.evenement and e.cle_scan = cle) then
    raise exception 'cle refusee' using errcode = 'insufficient_privilege';
  end if;
  select x.code, x.statut, x.scanne, x.scanne_par, t.nom as tnom, t.genre as tgenre, coalesce(x.detenteur, c.nom) as cnom into b
    from public.billets x join public.types_billets t on t.id = x.type join public.commandes_billets c on c.id = x.commande
   where x.code = lower(trim(bil_scanner.code)) and x.evenement = bil_scanner.evenement
   for update of x;
  if not found then
    return query select 'inconnu'::text, null::text, null::text, null::timestamptz, null::text, null::text;
    return;
  end if;
  if b.statut <> 'valide' then
    return query select 'annule'::text, b.tnom, b.cnom, b.scanne, b.scanne_par, b.tgenre;
    return;
  end if;
  if b.scanne is not null then
    return query select 'deja'::text, b.tnom, b.cnom, b.scanne, b.scanne_par, b.tgenre;
    return;
  end if;
  update public.billets x set scanne = h, scanne_par = qui where x.code = b.code;
  insert into public.journal_porte (evenement, code, action, quand, portier) values (bil_scanner.evenement, b.code, 'entre', h, qui);
  return query select 'entre'::text, b.tnom, b.cnom, h, qui, b.tgenre;
end; $$;
--ms comment : Takes back every right from everybody: bil_scanner()
revoke all on function public.bil_scanner(uuid, text, text, text, timestamptz) from public;
--ms comment : Gives the right to call to visitors and members: bil_scanner()
grant execute on function public.bil_scanner(uuid, text, text, text, timestamptz) to anon, authenticated;

-- Annuler une entree : un scan par erreur, une personne qui ressort et
-- dont le billet doit servir a quelqu'un d'autre. Note au journal.
-- `entree` : l'heure de l'entree que la porte annule. Donnee, seule cette
-- entree-la s'efface : une porte hors reseau qui annule son propre scan ne
-- doit pas effacer celui qu'une autre porte a fait entre-temps.
--ms comment : Function: takes back an entry scanned by mistake; evenement = event concerned, cle = key, code = code, portier = name of the person at the door, quand = date and time, entree = true for the first page of a visit
create or replace function public.bil_annuler_entree(evenement uuid, cle text, code text, portier text, quand timestamptz default null, entree timestamptz default null)
returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.evenements_billetterie e where e.id = bil_annuler_entree.evenement and e.cle_scan = cle) then
    raise exception 'cle refusee' using errcode = 'insufficient_privilege';
  end if;
  update public.billets x set scanne = null, scanne_par = null
   where x.code = lower(trim(bil_annuler_entree.code)) and x.evenement = bil_annuler_entree.evenement and x.scanne is not null
     and (bil_annuler_entree.entree is null or abs(extract(epoch from x.scanne - bil_annuler_entree.entree)) < 0.002);
  if not found then return false; end if;
  insert into public.journal_porte (evenement, code, action, quand, portier)
  values (bil_annuler_entree.evenement, lower(trim(bil_annuler_entree.code)), 'annule',
          least(now(), coalesce(bil_annuler_entree.quand, now())), nullif(left(trim(coalesce(bil_annuler_entree.portier, '')), 60), ''));
  return true;
end; $$;
--ms comment : Takes back every right from everybody: bil_annuler_entree()
revoke all on function public.bil_annuler_entree(uuid, text, text, text, timestamptz, timestamptz) from public;
--ms comment : Gives the right to call to visitors and members: bil_annuler_entree()
grant execute on function public.bil_annuler_entree(uuid, text, text, text, timestamptz, timestamptz) to anon, authenticated;

-- ═══ VENDRE A LA PORTE ═══ Comptant ou au terminal de l'organisateur :
-- l'argent ne passe pas par SONAA, aucune commission. Les billets naissent
-- deja entres. Seulement si l'organisateur a ouvert la vente a la porte.
--ms comment : Function: sells a ticket for cash at the door; evenement = event concerned, cle = key, type = ticket type concerned, quantite = number of tickets, nom = name, portier = name of the person at the door
create or replace function public.bil_vente_porte(evenement uuid, cle text, type uuid, quantite integer, nom text, portier text)
returns table (montant integer, billets integer)
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : event being handled
  ev record;
  --ms comment : ticket type of the line
  tb record;
  --ms comment : order being handled
  c public.commandes_billets;
  --ms comment : person at the door
  qui text := nullif(left(trim(coalesce(portier, '')), 60), '');
begin
  select e.id into ev from public.evenements_billetterie e
   where e.id = bil_vente_porte.evenement and e.cle_scan = cle and e.vente_porte and e.statut <> 'annule'
     and e.debut > now() - interval '18 hours'
   for update;
  if not found then
    raise exception 'vente refusee' using errcode = 'insufficient_privilege';
  end if;
  select t.* into tb from public.types_billets t
   where t.id = bil_vente_porte.type and t.evenement = ev.id and t.actif and not t.invites and t.genre <> 'don';
  if not found or quantite is null or quantite < 1 or quantite > 10 then
    raise exception 'billet indisponible' using errcode = 'check_violation';
  end if;
  if public.bil_restant(tb.id) < quantite then
    raise exception 'complet' using errcode = 'check_violation';
  end if;
  insert into public.commandes_billets (evenement, lignes, nom, courriel, source, montant, commission, statut, payee, portier)
  values (ev.id, jsonb_build_array(jsonb_build_object('type', tb.id, 'nom', tb.nom, 'genre', tb.genre, 'prix', tb.prix, 'quantite', quantite,
                                                       'places', tb.places, 'rabais', 0, 'commission', 0)),
          coalesce(nullif(left(trim(coalesce(nom, '')), 120), ''), 'Porte'), null, 'porte', tb.prix * quantite, 0, 'payee', now(), qui)
  returning * into c;
  perform public.bil_emettre(c, coalesce(qui, 'porte'));
  insert into public.journal_porte (evenement, code, action, quand, portier) values (ev.id, null, 'vente', now(), qui);
  return query select c.montant, quantite * tb.places;
end; $$;
--ms comment : Takes back every right from everybody: bil_vente_porte()
revoke all on function public.bil_vente_porte(uuid, text, uuid, integer, text, text) from public;
--ms comment : Gives the right to call to visitors and members: bil_vente_porte()
grant execute on function public.bil_vente_porte(uuid, text, uuid, integer, text, text) to anon, authenticated;

-- ═══ PAYER PAR CARTE A LA PORTE ═══ Sans terminal : la porte compose la
-- commande, l'acheteur scanne un code QR et paie sur son propre telephone,
-- chez Stripe, sur le compte de l'organisateur (commission habituelle).
-- Les places sont tenues trente-cinq minutes ; les billets naissent deja
-- entres au paiement.
--ms comment : Function: opens a card sale at the door; evenement = event concerned, cle = key, type = ticket type concerned, quantite = number of tickets, nom = name, portier = name of the person at the door
create or replace function public.bil_vente_porte_carte(evenement uuid, cle text, type uuid, quantite integer, nom text, portier text)
returns table (id uuid, montant integer, commission integer, stripe_compte text, titre text, lignes jsonb)
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : event being handled
  ev record;
  --ms comment : ticket type of the line
  tb record;
  --ms comment : price of one ticket, worked out
  u record;
  --ms comment : id of the new order
  cid uuid;
  --ms comment : person at the door
  qui text := nullif(left(trim(coalesce(portier, '')), 60), '');
begin
  select e.id, e.titre, e.frais_acheteur, o.stripe_compte into ev from public.evenements_billetterie e join public.organisateurs o on o.membre = e.organisateur
   where e.id = bil_vente_porte_carte.evenement and e.cle_scan = cle and e.vente_porte and e.statut <> 'annule'
     and e.debut > now() - interval '18 hours' and o.pret and o.stripe_compte is not null
   for update of e;
  if not found then
    raise exception 'vente refusee' using errcode = 'insufficient_privilege';
  end if;
  select t.* into tb from public.types_billets t
   where t.id = bil_vente_porte_carte.type and t.evenement = ev.id and t.actif and not t.invites and t.genre <> 'don';
  if not found or quantite is null or quantite < 1 or quantite > 10 then
    raise exception 'billet indisponible' using errcode = 'check_violation';
  end if;
  if public.bil_restant(tb.id) < quantite then
    raise exception 'complet' using errcode = 'check_violation';
  end if;
  select * into u from public.bil_tarif_unite(tb.genre, tb.prix_libre, tb.prix, ev.frais_acheteur);
  if u.paye <= 0 then
    raise exception 'gratuit' using errcode = 'check_violation';
  end if;
  insert into public.commandes_billets (evenement, lignes, nom, courriel, source, montant, commission, statut, portier)
  values (ev.id, jsonb_build_array(jsonb_build_object('type', tb.id, 'nom', tb.nom, 'genre', tb.genre, 'prix', u.paye, 'quantite', quantite,
                                                       'places', tb.places, 'rabais', 0, 'commission', u.com)),
          coalesce(nullif(left(trim(coalesce(nom, '')), 120), ''), 'Porte'), null, 'porte', u.paye * quantite, u.com * quantite, 'ouverte', qui)
  returning commandes_billets.id into cid;
  insert into public.journal_porte (evenement, code, action, quand, portier) values (ev.id, null, 'vente', now(), qui);
  return query select c.id, c.montant, c.commission, ev.stripe_compte, ev.titre, c.lignes from public.commandes_billets c where c.id = cid;
end; $$;
--ms comment : Takes back every right from everybody: bil_vente_porte_carte()
revoke all on function public.bil_vente_porte_carte(uuid, text, uuid, integer, text, text) from public;
--ms comment : Gives the right to call to visitors and members: bil_vente_porte_carte()
grant execute on function public.bil_vente_porte_carte(uuid, text, uuid, integer, text, text) to anon, authenticated;

-- Ou en est une vente par carte, pour la porte qui attend.
--ms comment : Function: says if a card sale at the door is paid; evenement = event concerned, cle = key, commande = order concerned
create or replace function public.bil_etat_vente_porte(evenement uuid, cle text, commande uuid)
returns table (statut text, montant integer, stripe_session text, stripe_compte text, billets integer)
language sql stable security definer set search_path = '' as $$
  select case when c.statut = 'ouverte' and c.cree < now() - interval '35 minutes' then 'expiree' else c.statut end,
         c.montant, c.stripe_session, o.stripe_compte,
         (select count(*) from public.billets b where b.commande = c.id)::integer
    from public.commandes_billets c
    join public.evenements_billetterie e on e.id = c.evenement
    join public.organisateurs o on o.membre = e.organisateur
   where c.id = bil_etat_vente_porte.commande and c.evenement = bil_etat_vente_porte.evenement and e.cle_scan = cle and c.source = 'porte';
$$;
--ms comment : Takes back every right from everybody: bil_etat_vente_porte()
revoke all on function public.bil_etat_vente_porte(uuid, text, uuid) from public;
--ms comment : Gives the right to call to visitors and members: bil_etat_vente_porte()
grant execute on function public.bil_etat_vente_porte(uuid, text, uuid) to anon, authenticated;

-- Ce qu'il faut pour ouvrir le paiement d'une vente a la porte, depuis le
-- telephone de l'acheteur. Le code de la commande est dans le code QR que
-- la porte montre : qui l'a ne peut que payer.
--ms comment : Function: order waiting for its payment; secret = password of our own server, commande = order concerned
create or replace function public.bil_commande_a_payer(secret text, commande uuid)
returns table (id uuid, evenement uuid, statut text, montant integer, commission integer, stripe_compte text, stripe_session text,
               --ms comment : title
               titre text, lignes jsonb)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  return query
  select c.id, c.evenement,
         case when c.statut = 'ouverte' and c.cree < now() - interval '30 minutes' then 'expiree' else c.statut end,
         c.montant, c.commission, o.stripe_compte, c.stripe_session, e.titre, c.lignes
    from public.commandes_billets c
    join public.evenements_billetterie e on e.id = c.evenement
    join public.organisateurs o on o.membre = e.organisateur
   where c.id = bil_commande_a_payer.commande and c.source = 'porte';
end; $$;
--ms comment : Takes back every right from everybody: bil_commande_a_payer()
revoke all on function public.bil_commande_a_payer(text, uuid) from public;
--ms comment : Gives the right to call to visitors and members: bil_commande_a_payer()
grant execute on function public.bil_commande_a_payer(text, uuid) to anon, authenticated;

-- ═══ UNE COMMANDE AJOUTEE A LA MAIN ═══ Des billets vendus ailleurs
-- (virement, comptant avant la soiree, un partenaire) : l'organisateur les
-- ajoute, avec le montant qu'il a recu ou rien. Ni Stripe ni commission ;
-- les places comptent comme les autres. Pas de don.
--ms comment : Function: adds an order by hand; secret = password of our own server, membre = account of the organiser, evenement = event concerned, type = ticket type concerned, quantite = number of tickets, nom = name, courriel = email address, montant = amount, in cents, langue = language
create or replace function public.bil_commande_manuelle(secret text, membre uuid, evenement uuid, type uuid, quantite integer, nom text,
                                                         --ms comment : email address
                                                         courriel text, montant integer, langue text)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : event being handled
  ev record;
  --ms comment : ticket type of the line
  tb record;
  --ms comment : order being handled
  c public.commandes_billets;
  --ms comment : id of the row created
  m integer := greatest(0, least(5000000, coalesce(bil_commande_manuelle.montant, 0)));
begin
  perform public.bil_garde(secret);
  select e.id, e.titre, e.lieu, e.debut into ev from public.evenements_billetterie e
   where e.id = bil_commande_manuelle.evenement and e.organisateur = membre and e.statut <> 'annule'
   for update;
  if not found then
    raise exception 'evenement inconnu' using errcode = 'check_violation';
  end if;
  select t.* into tb from public.types_billets t
   where t.id = bil_commande_manuelle.type and t.evenement = ev.id and not t.invites and t.genre <> 'don';
  if not found or bil_commande_manuelle.quantite is null or bil_commande_manuelle.quantite < 1 or bil_commande_manuelle.quantite > 10
     or nullif(trim(coalesce(bil_commande_manuelle.nom, '')), '') is null then
    raise exception 'billet indisponible' using errcode = 'check_violation';
  end if;
  if public.bil_restant(tb.id) < bil_commande_manuelle.quantite then
    raise exception 'complet' using errcode = 'check_violation';
  end if;
  insert into public.commandes_billets (evenement, lignes, nom, courriel, langue, source, montant, commission, statut, payee)
  values (ev.id, jsonb_build_array(jsonb_build_object('type', tb.id, 'nom', tb.nom, 'genre', tb.genre, 'prix', m / bil_commande_manuelle.quantite,
                                                       'quantite', bil_commande_manuelle.quantite, 'places', tb.places, 'rabais', 0, 'commission', 0)),
          left(trim(bil_commande_manuelle.nom), 120), nullif(lower(trim(coalesce(bil_commande_manuelle.courriel, ''))), ''),
          case when bil_commande_manuelle.langue = 'en' then 'en' else 'fr' end, 'manuel', m, 0, 'payee', now())
  returning * into c;
  perform public.bil_emettre(c);
  return jsonb_build_object('id', c.id, 'evenement', ev.id, 'titre', ev.titre, 'lieu', ev.lieu, 'debut', ev.debut, 'nom', c.nom,
    'courriel', c.courriel, 'langue', c.langue, 'montant', c.montant,
    'billets', coalesce((select jsonb_agg(jsonb_build_object('code', b.code, 'type', tb.nom) order by b.cree, b.code)
                           from public.billets b where b.commande = c.id), '[]'::jsonb));
end; $$;
--ms comment : Takes back every right from everybody: bil_commande_manuelle()
revoke all on function public.bil_commande_manuelle(text, uuid, uuid, uuid, integer, text, text, integer, text) from public;
--ms comment : Gives the right to call to visitors and members: bil_commande_manuelle()
grant execute on function public.bil_commande_manuelle(text, uuid, uuid, uuid, integer, text, text, integer, text) to anon, authenticated;

-- ═══ LES PANIERS ABANDONNES ═══ Une commande en ligne commencee puis
-- laissee (le paiement n'a pas abouti) par quelqu'un qui n'a rien achete
-- depuis pour cette soiree. La plus recente par courriel. L'organisateur
-- peut relancer chaque personne une fois.
--ms comment : Function: carts left without paying; secret = password of our own server, membre = account of the organiser, evenement = event concerned
create or replace function public.bil_paniers(secret text, membre uuid, evenement uuid)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', c.id, 'cree', c.cree, 'nom', c.nom, 'courriel', c.courriel, 'montant', c.montant,
      'relance', c.relance, 'lignes', (select jsonb_agg(jsonb_build_object('nom', x->>'nom', 'quantite', (x->>'quantite')::integer))
                                         from jsonb_array_elements(c.lignes) x)) order by c.cree desc)
      from public.commandes_billets c join public.evenements_billetterie e on e.id = c.evenement
     where c.evenement = bil_paniers.evenement and e.organisateur = membre and c.source = 'en_ligne' and c.courriel is not null
       and (c.statut = 'expiree' or (c.statut = 'ouverte' and c.cree < now() - interval '35 minutes'))
       and not exists (select 1 from public.commandes_billets y
                        where y.evenement = c.evenement and y.courriel = c.courriel and y.statut in ('payee', 'remboursee'))
       and not exists (select 1 from public.commandes_billets z
                        where z.evenement = c.evenement and z.courriel = c.courriel and z.cree > c.cree and z.statut in ('ouverte', 'expiree'))
  ), '[]'::jsonb);
end; $$;
--ms comment : Takes back every right from everybody: bil_paniers()
revoke all on function public.bil_paniers(text, uuid, uuid) from public;
--ms comment : Gives the right to call to visitors and members: bil_paniers()
grant execute on function public.bil_paniers(text, uuid, uuid) to anon, authenticated;

--ms comment : Function: cart to remind by email; secret = password of our own server, membre = account of the organiser, commande = order concerned
create or replace function public.bil_relancer(secret text, membre uuid, commande uuid)
returns table (courriel text, nom text, langue text, titre text, evenement uuid, organisateur text, repondre text)
language plpgsql security definer set search_path = '' as $$
begin
  perform public.bil_garde(secret);
  return query
  update public.commandes_billets c set relance = now()
    from public.evenements_billetterie e, public.organisateurs o
   where c.id = bil_relancer.commande and e.id = c.evenement and o.membre = e.organisateur and e.organisateur = bil_relancer.membre
     and c.relance is null and c.source = 'en_ligne' and c.courriel is not null
     and (c.statut = 'expiree' or (c.statut = 'ouverte' and c.cree < now() - interval '35 minutes'))
     and e.statut = 'en_vente' and e.debut > now()
     and not exists (select 1 from public.commandes_billets y
                      where y.evenement = c.evenement and y.courriel = c.courriel and y.statut in ('payee', 'remboursee'))
  returning c.courriel, c.nom, c.langue, e.titre, e.id, o.nom, o.courriel;
end; $$;
--ms comment : Takes back every right from everybody: bil_relancer()
revoke all on function public.bil_relancer(text, uuid, uuid) from public;
--ms comment : Gives the right to call to visitors and members: bil_relancer()
grant execute on function public.bil_relancer(text, uuid, uuid) to anon, authenticated;

-- ═══ REPORTER LA SOIREE ═══ Une nouvelle date : les billets restent
-- valides, le rappel de la veille repartira, et la passerelle ecrit a
-- chaque detenteur. Trois reports par jour au plus.
--ms comment : Function: moves an event to another date; secret = password of our own server, membre = account of the organiser, evenement = event concerned, debut = start date and time
create or replace function public.bil_reporter(secret text, membre uuid, evenement uuid, debut timestamptz)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  --ms comment : event being handled
  ev record;
begin
  perform public.bil_garde(secret);
  select e.id, e.titre, e.lieu, e.adresse, e.debut as avant, o.nom as org, o.courriel as org_courriel into ev
    from public.evenements_billetterie e join public.organisateurs o on o.membre = e.organisateur
   where e.id = bil_reporter.evenement and e.organisateur = bil_reporter.membre and e.statut <> 'annule'
   for update of e;
  if not found then
    raise exception 'evenement inconnu' using errcode = 'check_violation';
  end if;
  if bil_reporter.debut is null or bil_reporter.debut <= now() or bil_reporter.debut = ev.avant then
    raise exception 'date refusee' using errcode = 'check_violation';
  end if;
  if not public.bil_limite('reporter:' || ev.id, 3, interval '24 hours') then
    raise exception 'trop de messages' using errcode = 'program_limit_exceeded';
  end if;
  update public.evenements_billetterie e
     set debut = bil_reporter.debut, reporte_de = coalesce(e.reporte_de, ev.avant), rappel_envoye = null,
         statut = case when e.statut = 'termine' then 'en_vente' else e.statut end
   where e.id = ev.id;
  return jsonb_build_object('titre', ev.titre, 'lieu', ev.lieu, 'adresse', ev.adresse, 'avant', ev.avant, 'apres', bil_reporter.debut,
    'organisateur', ev.org, 'repondre', ev.org_courriel,
    'destinataires', coalesce((
      select jsonb_agg(jsonb_build_object('courriel', x.courriel, 'langue', x.langue, 'nom', x.nom))
        from (select coalesce(b.courriel_detenteur, c.courriel) as courriel, min(c.langue) as langue, min(coalesce(b.detenteur, c.nom)) as nom
                from public.billets b join public.commandes_billets c on c.id = b.commande
               where b.evenement = ev.id and b.statut = 'valide' and c.statut = 'payee'
                 and coalesce(b.courriel_detenteur, c.courriel) is not null
               group by 1) x), '[]'::jsonb));
end; $$;
--ms comment : Takes back every right from everybody: bil_reporter()
revoke all on function public.bil_reporter(text, uuid, uuid, timestamptz) from public;
--ms comment : Gives the right to call to visitors and members: bil_reporter()
grant execute on function public.bil_reporter(text, uuid, uuid, timestamptz) to anon, authenticated;
