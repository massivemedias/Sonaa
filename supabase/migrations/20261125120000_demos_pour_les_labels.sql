-- LES DEMOS, POUR QUE LES LABELS VIENNENT LES CHERCHER. Mika, le 25 novembre
-- 2026, sur la page des labels : « je veux que ce soit la meme chose que pour
-- LabelRadar, que les gens puissent poster leurs tracks et qu'elles soient
-- disponibles pour que les labels aillent la chercher selon le style ».
--
-- APPLIQUÉE le 12 decembre 2026, sur feu vert de Mika.
--
-- CE QUE FAIT LABELRADAR, LU SUR SA PAGE D'ACCUEIL LE 25 NOVEMBRE 2026 :
--   - l'artiste depose sa demo et choisit un extrait de 20 secondes, celui
--     qui la represente le mieux ;
--   - il l'envoie dans le « Public Pool », que tous les labels ecoutent, ou
--     en prive a un seul label de son choix ;
--   - le label ecoute l'extrait, « debloque » la demo entiere en la
--     retenant, puis contacte l'artiste ;
--   - l'artiste sait quand un label a ecoute, et quand il s'y interesse ;
--   - les labels sont admis sur invitation, pas en s'inscrivant seuls.
--
-- CE QUE SONAA EN FAIT :
--   - le Radar public s'appelle le radar, l'envoi prive vise un label de
--     l'annuaire (src/data/labels-index.json) qui recoit ses demos ici ;
--   - un compte label se DEMANDE (label_comptes, statut « demande ») et Mika
--     le VERIFIE dans l'administration : une demo pas encore sortie ne
--     s'ecoute que par des labels reconnus ;
--   - le style est celui de l'atlas (un a trois identifiants de genre), le
--     tempo et la tonalite sont facultatifs, la tonalite en notation
--     Camelot (8A, 11B), celle des DJ et de Beatport ;
--   - le contact de l'artiste ne sort qu'une fois la demo retenue.
--
-- QUI LIT QUOI, ET C'EST TOUT L'ENJEU :
--   - une demo n'est lisible en table QUE par son auteur et la moderation ;
--   - un label ne la lit qu'au travers de radar_demos(), qui verifie qu'il
--     est verifie et que la demo est au radar ou lui est envoyee ;
--   - le fichier audio vit sur R2 derriere la passerelle, sous le dossier de
--     l'artiste : son chemin n'est rendu qu'a ces memes personnes. C'est la
--     regle des brouillons de mixtapes (worker/src/index.ts) : ce qui protege
--     le fichier n'est pas le secret de l'adresse mais le fait que la base ne
--     la donne a personne d'autre.
--   - l'extrait de 20 secondes est une regle d'ECOUTE, pas un verrou : un
--     label verifie qui a le chemin pourrait lire le fichier entier. On ne
--     pretend pas le contraire, et c'est acceptable parce que seuls des
--     labels verifies par Mika recoivent ce chemin.

-- ═════════════════════════════════════════════════════════════════════════
-- 1. LES COMPTES LABEL
-- ═════════════════════════════════════════════════════════════════════════

create table if not exists public.labels_comptes (
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Le slug de l'annuaire (#/labels/<slug>), ou celui que le site fabrique
  -- depuis le nom pour un label qui n'y est pas encore.
  label_slug text not null check (label_slug ~ '^[a-z0-9][a-z0-9-]{0,99}$'),
  label_nom text not null check (char_length(btrim(label_nom)) between 1 and 120),
  -- Fondateur, A&R, directeur artistique : ce que la personne y fait.
  role text check (role is null or char_length(role) <= 80),
  -- Ce qui permet a Mika de verifier : un courriel au domaine du label, un
  -- lien vers une page ou la personne apparait, une explication.
  preuve text not null check (char_length(btrim(preuve)) between 3 and 600),
  -- Les styles que le label ecoute, pour filtrer son radar d'emblee.
  styles text[] not null default '{}' check (cardinality(styles) <= 12),
  statut text not null default 'demande' check (statut in ('demande', 'verifie', 'refuse')),
  created_at timestamptz not null default now(),
  verifie_le timestamptz,
  primary key (user_id, label_slug)
);

comment on table public.labels_comptes is
  'Qui represente quel label pour recevoir des demos. Une demande se fait par la personne (statut demande) ; seule la moderation la passe a verifie ou refuse. Lisible par son auteur et la moderation ; la liste publique des labels ouverts passe par labels_ouverts().';

alter table public.labels_comptes enable row level security;
revoke all on table public.labels_comptes from anon;

create index if not exists labels_comptes_slug_idx on public.labels_comptes (label_slug) where statut = 'verifie';

create policy "label : je lis mes demandes"
  on public.labels_comptes for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "label : je demande"
  on public.labels_comptes for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "label : je modifie ma demande"
  on public.labels_comptes for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "label : je retire ma demande"
  on public.labels_comptes for delete
  to authenticated
  using (user_id = (select auth.uid()));

create policy "label : la moderation lit tout"
  on public.labels_comptes for select
  to authenticated
  using (public.is_moderator());

create policy "label : la moderation statue"
  on public.labels_comptes for update
  to authenticated
  using (public.is_moderator())
  with check (public.is_moderator());

create policy "label : la moderation supprime"
  on public.labels_comptes for delete
  to authenticated
  using (public.is_moderator());

-- LE STATUT NE SE DONNE PAS SOI-MEME. Les politiques laissent la personne
-- ecrire sa ligne ; ce declencheur garde le statut hors de sa portee. Une
-- demande nait « demande », et seule la moderation la fait changer.
-- PAS EN SECURITY DEFINER, et c'est voulu : current_user doit rester le role
-- de l'appelant. Par l'API c'est « authenticated » ; depuis la console SQL
-- de Supabase c'est « postgres », qui doit pouvoir statuer sans jeton.
create or replace function public.labels_comptes_garder_statut()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user not in ('authenticated', 'anon') or public.is_moderator() then
    if new.statut = 'verifie' and (tg_op = 'INSERT' or old.statut is distinct from 'verifie') then
      new.verifie_le := now();
    end if;
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.statut := 'demande';
    new.verifie_le := null;
  else
    new.statut := old.statut;
    new.verifie_le := old.verifie_le;
    -- Changer de label, c'est une nouvelle demande, pas une retouche.
    new.label_slug := old.label_slug;
    new.user_id := old.user_id;
  end if;
  return new;
end;
$$;

revoke all on function public.labels_comptes_garder_statut() from public;

drop trigger if exists labels_comptes_garder_statut on public.labels_comptes;
create trigger labels_comptes_garder_statut
  before insert or update on public.labels_comptes
  for each row execute function public.labels_comptes_garder_statut();

-- Les labels pour lesquels je suis verifie.
create or replace function public.mes_labels()
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  select c.label_slug from public.labels_comptes c
  where c.user_id = (select auth.uid()) and c.statut = 'verifie';
$$;

revoke all on function public.mes_labels() from public;
grant execute on function public.mes_labels() to authenticated;

-- LES LABELS QUI RECOIVENT LEURS DEMOS ICI. Public : c'est ce qui permet a
-- un artiste de viser un label, et a la fiche d'un label de dire qu'il
-- ecoute. Ni le nom de la personne ni son courriel n'en sortent.
create or replace function public.labels_ouverts()
returns table (label_slug text, label_nom text, styles text[])
language sql
stable
security definer
set search_path = ''
as $$
  select distinct on (c.label_slug) c.label_slug, c.label_nom, c.styles
  from public.labels_comptes c
  where c.statut = 'verifie'
  order by c.label_slug, c.verifie_le;
$$;

revoke all on function public.labels_ouverts() from public;
grant execute on function public.labels_ouverts() to anon, authenticated;

-- ═════════════════════════════════════════════════════════════════════════
-- 2. LES DEMOS
-- ═════════════════════════════════════════════════════════════════════════

create table if not exists public.demos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  titre text not null check (char_length(btrim(titre)) between 1 and 120),
  -- Le nom d'artiste sous lequel la demo est envoyee. Recopie a l'envoi :
  -- un label doit lire le nom tel qu'il a ete propose, meme si le profil
  -- change ensuite.
  artiste text not null check (char_length(btrim(artiste)) between 1 and 80),
  -- Un a trois styles de l'atlas, par identifiant de genre.
  styles text[] not null check (cardinality(styles) between 1 and 3),
  bpm smallint check (bpm is null or bpm between 40 and 300),
  -- Notation Camelot : 1A a 12A (mineures), 1B a 12B (majeures).
  tonalite text check (tonalite is null or tonalite ~ '^(1[0-2]|[1-9])[AB]$'),
  description text check (description is null or char_length(description) <= 1500),
  -- Courriel, lien SoundCloud, Instagram : rendu au label seulement quand il
  -- retient la demo.
  contact text check (contact is null or char_length(contact) <= 300),
  -- Chemin sur R2, dans le dossier du deposant.
  audio_path text not null check (char_length(audio_path) <= 300),
  duree_s integer check (duree_s is null or duree_s between 5 and 1800),
  taille_o bigint check (taille_o is null or taille_o between 1 and 209715200),
  onde text check (onde is null or char_length(onde) <= 4000),
  -- Le debut de l'extrait de 20 secondes, choisi par l'artiste.
  extrait_s integer not null default 0 check (extrait_s >= 0 and extrait_s <= 1800),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.demos is
  'Une demo deposee pour les labels. Lisible en table par son auteur et la moderation seulement ; les labels verifies la lisent par radar_demos(). Le fichier vit sur R2 dans le dossier de l''auteur.';

alter table public.demos enable row level security;
revoke all on table public.demos from anon;

create index if not exists demos_par_auteur_idx on public.demos (user_id, created_at desc);
create index if not exists demos_recentes_idx on public.demos (created_at desc);

create policy "demo : je lis les miennes"
  on public.demos for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "demo : je depose la mienne"
  on public.demos for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and audio_path like (select auth.uid())::text || '/%'
  );

create policy "demo : je modifie la mienne"
  on public.demos for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and audio_path like (select auth.uid())::text || '/%'
  );

create policy "demo : je supprime la mienne"
  on public.demos for delete
  to authenticated
  using (user_id = (select auth.uid()));

create policy "demo : la moderation lit tout"
  on public.demos for select
  to authenticated
  using (public.is_moderator());

create policy "demo : la moderation supprime"
  on public.demos for delete
  to authenticated
  using (public.is_moderator());

create or replace function public.demos_toucher()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists demos_toucher on public.demos;
create trigger demos_toucher
  before update on public.demos
  for each row execute function public.demos_toucher();

-- LES LIMITES, CONTRE LE DEPOT EN RAFALE. Le stockage est paye par Mika et
-- un label lasse par cinquante demos du meme compte cesse d'ouvrir le
-- radar. Dix demos en ligne par compte, cinq nouvelles par semaine. La
-- moderation n'y est pas soumise.
create or replace function public.demos_limiter()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  n_total integer;
  n_semaine integer;
begin
  if public.is_moderator() then
    return new;
  end if;
  select count(*) into n_total from public.demos d where d.user_id = new.user_id;
  if n_total >= 10 then
    raise exception 'demos_plafond' using errcode = 'P0001', hint = 'Dix demos en ligne par compte. Retirez-en une pour en deposer une autre.';
  end if;
  select count(*) into n_semaine from public.demos d
    where d.user_id = new.user_id and d.created_at > now() - interval '7 days';
  if n_semaine >= 5 then
    raise exception 'demos_semaine' using errcode = 'P0001', hint = 'Cinq demos par semaine au plus.';
  end if;
  return new;
end;
$$;

revoke all on function public.demos_limiter() from public;

drop trigger if exists demos_limiter on public.demos;
create trigger demos_limiter
  before insert on public.demos
  for each row execute function public.demos_limiter();

-- Est-ce ma demo ? Sans passer par les politiques de `demos`, pour que la
-- politique de `demo_envois` ne reboucle pas sur elle.
create or replace function public.demo_est_a_moi(p_demo uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.demos d where d.id = p_demo and d.user_id = (select auth.uid()));
$$;

revoke all on function public.demo_est_a_moi(uuid) from public;
grant execute on function public.demo_est_a_moi(uuid) to authenticated;

-- ═════════════════════════════════════════════════════════════════════════
-- 3. LES ENVOIS : AU RADAR, OU A UN LABEL
-- ═════════════════════════════════════════════════════════════════════════

create table if not exists public.demo_envois (
  id uuid primary key default gen_random_uuid(),
  demo_id uuid not null references public.demos (id) on delete cascade,
  -- NULL : le radar, que tous les labels verifies ecoutent. Sinon, le slug
  -- d'un label ouvert : lui seul la recoit.
  label_slug text check (label_slug is null or label_slug ~ '^[a-z0-9][a-z0-9-]{0,99}$'),
  -- Un mot pour ce label-la.
  message text check (message is null or char_length(message) <= 600),
  created_at timestamptz not null default now(),
  unique nulls not distinct (demo_id, label_slug)
);

comment on table public.demo_envois is
  'A qui une demo est envoyee : au radar (label_slug NULL) ou a un label ouvert. Une ligne par destination.';

alter table public.demo_envois enable row level security;
revoke all on table public.demo_envois from anon;

create index if not exists demo_envois_label_idx on public.demo_envois (label_slug, created_at desc);

create policy "envoi : je lis les miens"
  on public.demo_envois for select
  to authenticated
  using (public.demo_est_a_moi(demo_id));

create policy "envoi : j'envoie la mienne"
  on public.demo_envois for insert
  to authenticated
  with check (public.demo_est_a_moi(demo_id));

create policy "envoi : je retire le mien"
  on public.demo_envois for delete
  to authenticated
  using (public.demo_est_a_moi(demo_id));

create policy "envoi : la moderation lit tout"
  on public.demo_envois for select
  to authenticated
  using (public.is_moderator());

-- UN ENVOI PRIVE NE VISE QU'UN LABEL QUI ECOUTE. Envoyer a un label qui n'a
-- personne ici, c'est envoyer dans le vide en croyant avoir ete entendu.
-- Vingt envois prives par mois et par compte.
create or replace function public.demo_envois_verifier()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  n_mois integer;
begin
  if new.label_slug is null then
    return new;
  end if;
  if not exists (select 1 from public.labels_comptes c where c.label_slug = new.label_slug and c.statut = 'verifie') then
    raise exception 'label_ferme' using errcode = 'P0001', hint = 'Ce label ne recoit pas encore ses demos sur SONAA.';
  end if;
  if not public.is_moderator() then
    select count(*) into n_mois
      from public.demo_envois e join public.demos d on d.id = e.demo_id
      where d.user_id = (select auth.uid()) and e.label_slug is not null and e.created_at > now() - interval '30 days';
    if n_mois >= 20 then
      raise exception 'envois_mois' using errcode = 'P0001', hint = 'Vingt envois a des labels par mois au plus.';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.demo_envois_verifier() from public;

drop trigger if exists demo_envois_verifier on public.demo_envois;
create trigger demo_envois_verifier
  before insert on public.demo_envois
  for each row execute function public.demo_envois_verifier();

-- ═════════════════════════════════════════════════════════════════════════
-- 4. CE QUE LE LABEL EN FAIT
-- ═════════════════════════════════════════════════════════════════════════

-- Une decision par demo et par label, quel que soit le chemin par lequel la
-- demo lui est arrivee (radar ou envoi prive).
--   ecoute : l'extrait a ete joue ; l'artiste le voit.
--   retenu : le label s'y interesse ; il recoit le morceau entier et le
--            contact de l'artiste.
--   passe  : le label ne la prend pas.
--   signe  : le label la signe.
create table if not exists public.demo_decisions (
  demo_id uuid not null references public.demos (id) on delete cascade,
  label_slug text not null check (label_slug ~ '^[a-z0-9][a-z0-9-]{0,99}$'),
  decision text not null check (decision in ('ecoute', 'retenu', 'passe', 'signe')),
  message text check (message is null or char_length(message) <= 1000),
  par uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (demo_id, label_slug)
);

comment on table public.demo_decisions is
  'Ce qu''un label a fait d''une demo. Aucune ecriture directe : decider_demo() verifie le label. L''artiste lit celles de ses demos par suivi_de_mes_demos().';

alter table public.demo_decisions enable row level security;
revoke all on table public.demo_decisions from anon;

create policy "decision : la moderation lit tout"
  on public.demo_decisions for select
  to authenticated
  using (public.is_moderator());

-- LE RADAR D'UN LABEL. Les demos au radar et celles qui lui sont envoyees,
-- avec sa propre decision. Le contact ne sort que pour une demo retenue ou
-- signee. Rend zero ligne a qui n'est pas verifie pour ce label.
create or replace function public.radar_demos(p_label text)
returns table (
  id uuid,
  titre text,
  artiste text,
  styles text[],
  bpm smallint,
  tonalite text,
  description text,
  audio_path text,
  duree_s integer,
  onde text,
  extrait_s integer,
  created_at timestamptz,
  prive boolean,
  message_artiste text,
  decision text,
  decision_message text,
  contact text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    d.id, d.titre, d.artiste, d.styles, d.bpm, d.tonalite, d.description,
    d.audio_path, d.duree_s, d.onde, d.extrait_s, d.created_at,
    p.id is not null,
    p.message,
    x.decision,
    x.message,
    case when x.decision in ('retenu', 'signe') then d.contact end
  from public.demos d
  left join public.demo_envois p on p.demo_id = d.id and p.label_slug = p_label
  left join public.demo_decisions x on x.demo_id = d.id and x.label_slug = p_label
  where exists (
      select 1 from public.labels_comptes c
      where c.user_id = (select auth.uid()) and c.label_slug = p_label and c.statut = 'verifie'
    )
    and exists (
      select 1 from public.demo_envois e
      where e.demo_id = d.id and (e.label_slug is null or e.label_slug = p_label)
    )
  order by d.created_at desc
  limit 500;
$$;

revoke all on function public.radar_demos(text) from public;
grant execute on function public.radar_demos(text) to authenticated;

-- DECIDER. Rend le contact de l'artiste quand la demo est retenue ou
-- signee, sinon NULL. « ecoute » n'efface jamais une decision prise.
create or replace function public.decider_demo(p_demo uuid, p_label text, p_decision text, p_message text default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_contact text;
begin
  if not exists (
    select 1 from public.labels_comptes c
    where c.user_id = (select auth.uid()) and c.label_slug = p_label and c.statut = 'verifie'
  ) then
    raise exception 'label_non_verifie' using errcode = '42501';
  end if;
  if p_decision is null or p_decision not in ('ecoute', 'retenu', 'passe', 'signe') then
    raise exception 'decision_inconnue' using errcode = '22023';
  end if;
  if p_message is not null and char_length(p_message) > 1000 then
    raise exception 'message_trop_long' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.demo_envois e
    where e.demo_id = p_demo and (e.label_slug is null or e.label_slug = p_label)
  ) then
    raise exception 'demo_introuvable' using errcode = 'P0002';
  end if;

  if p_decision = 'ecoute' then
    insert into public.demo_decisions (demo_id, label_slug, decision, par)
    values (p_demo, p_label, 'ecoute', (select auth.uid()))
    on conflict (demo_id, label_slug) do nothing;
  else
    insert into public.demo_decisions (demo_id, label_slug, decision, message, par)
    values (p_demo, p_label, p_decision, nullif(btrim(coalesce(p_message, '')), ''), (select auth.uid()))
    on conflict (demo_id, label_slug) do update
      set decision = excluded.decision,
          message = excluded.message,
          par = excluded.par,
          updated_at = now();
  end if;

  if p_decision in ('retenu', 'signe') then
    select d.contact into v_contact from public.demos d where d.id = p_demo;
  end if;
  return v_contact;
end;
$$;

revoke all on function public.decider_demo(uuid, text, text, text) from public;
grant execute on function public.decider_demo(uuid, text, text, text) to authenticated;

-- LE SUIVI DE L'ARTISTE : quel label a ecoute, retenu, passe ou signe
-- chacune de ses demos, avec son mot. Le nom du label, pas celui de la
-- personne qui l'a ecoutee.
create or replace function public.suivi_de_mes_demos()
returns table (demo_id uuid, label_slug text, label_nom text, decision text, message text, updated_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select
    x.demo_id,
    x.label_slug,
    coalesce(
      (select c.label_nom from public.labels_comptes c where c.label_slug = x.label_slug and c.statut = 'verifie' order by c.verifie_le limit 1),
      x.label_slug
    ),
    x.decision,
    x.message,
    x.updated_at
  from public.demo_decisions x
  join public.demos d on d.id = x.demo_id
  where d.user_id = (select auth.uid())
  order by x.updated_at desc;
$$;

revoke all on function public.suivi_de_mes_demos() from public;
grant execute on function public.suivi_de_mes_demos() to authenticated;

-- ═════════════════════════════════════════════════════════════════════════
-- 5. L'ADMINISTRATION
-- ═════════════════════════════════════════════════════════════════════════

create or replace function public.admin_labels_comptes()
returns table (
  user_id uuid,
  courriel text,
  label_slug text,
  label_nom text,
  role text,
  preuve text,
  styles text[],
  statut text,
  created_at timestamptz,
  verifie_le timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select c.user_id, u.email::text, c.label_slug, c.label_nom, c.role, c.preuve, c.styles, c.statut, c.created_at, c.verifie_le
  from public.labels_comptes c
  join auth.users u on u.id = c.user_id
  where public.is_moderator()
  order by (c.statut = 'demande') desc, c.created_at desc;
$$;

comment on function public.admin_labels_comptes() is
  'Les demandes de compte label avec le courriel du demandeur, moderateurs seulement. Rend zero ligne a tout autre appelant.';

revoke all on function public.admin_labels_comptes() from public;
grant execute on function public.admin_labels_comptes() to authenticated;

create or replace function public.admin_demos()
returns table (
  id uuid,
  titre text,
  artiste text,
  styles text[],
  audio_path text,
  created_at timestamptz,
  courriel text,
  n_envois bigint,
  au_radar boolean,
  n_retenues bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    d.id, d.titre, d.artiste, d.styles, d.audio_path, d.created_at,
    (select u.email::text from auth.users u where u.id = d.user_id),
    (select count(*) from public.demo_envois e where e.demo_id = d.id and e.label_slug is not null),
    exists (select 1 from public.demo_envois e where e.demo_id = d.id and e.label_slug is null),
    (select count(*) from public.demo_decisions x where x.demo_id = d.id and x.decision in ('retenu', 'signe'))
  from public.demos d
  where public.is_moderator()
  order by d.created_at desc;
$$;

comment on function public.admin_demos() is
  'Toutes les demos avec leur auteur, moderateurs seulement. Rend zero ligne a tout autre appelant.';

revoke all on function public.admin_demos() from public;
grant execute on function public.admin_demos() to authenticated;

-- ═════════════════════════════════════════════════════════════════════════
-- 6. LE COURRIEL A MIKA
-- ═════════════════════════════════════════════════════════════════════════

-- Une demande de compte label attend sa verification : Mika doit le savoir
-- sans ouvrir l'administration chaque jour.
create or replace function public.notifier_demande_label()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  courriel text;
begin
  select u.email into courriel from auth.users u where u.id = new.user_id;
  perform public.notifier_mika(
    'SONAA : demande de compte label ' || coalesce(new.label_nom, '?'),
    'Quelqu''un demande a recevoir les demos d''un label sur sonaa.ca.' || E'\n\n'
      || 'Label : ' || coalesce(new.label_nom, '?') || ' (' || coalesce(new.label_slug, '?') || ')' || E'\n'
      || 'Compte : ' || coalesce(courriel, '?') || E'\n'
      || 'Role : ' || coalesce(new.role, '(non precise)') || E'\n'
      || 'Preuve : ' || coalesce(new.preuve, '?') || E'\n'
      || 'Quand : ' || to_char(now() at time zone 'America/Montreal', 'YYYY-MM-DD HH24:MI') || ' (Montreal)' || E'\n\n'
      || 'Verifier : https://sonaa.ca/#/admin/labels'
  );
  return new;
end;
$$;

revoke all on function public.notifier_demande_label() from public;

drop trigger if exists notifier_demande_label on public.labels_comptes;
create trigger notifier_demande_label
  after insert on public.labels_comptes
  for each row execute function public.notifier_demande_label();

create or replace function public.notifier_demo()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  courriel text;
begin
  select u.email into courriel from auth.users u where u.id = new.user_id;
  perform public.notifier_mika(
    'SONAA : nouvelle demo « ' || coalesce(new.titre, '?') || ' » par ' || coalesce(new.artiste, '?'),
    'Une demo vient d''etre deposee pour les labels sur sonaa.ca.' || E'\n\n'
      || 'Titre : ' || coalesce(new.titre, '?') || E'\n'
      || 'Artiste : ' || coalesce(new.artiste, '?') || E'\n'
      || 'Compte : ' || coalesce(courriel, '?') || E'\n'
      || 'Styles : ' || coalesce(array_to_string(new.styles, ', '), '?') || E'\n'
      || 'Quand : ' || to_char(now() at time zone 'America/Montreal', 'YYYY-MM-DD HH24:MI') || ' (Montreal)' || E'\n\n'
      || 'Toutes les demos : https://sonaa.ca/#/admin/demos'
  );
  return new;
end;
$$;

revoke all on function public.notifier_demo() from public;

drop trigger if exists notifier_demo on public.demos;
create trigger notifier_demo
  after insert on public.demos
  for each row execute function public.notifier_demo();
