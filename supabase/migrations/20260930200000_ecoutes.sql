-- LES ECOUTES D'UN COMPTE : ce que le micro a reconnu, garde pour son seul
-- proprietaire.
--
-- Mika, le 30 septembre 2026 : « quand la personne est log je voudrais que
-- les recherches historique s'affichent ». L'historique vivait dans le
-- navigateur seulement (sonaa.reconnaissances.v1) : il ne suivait pas d'un
-- telephone a un ordinateur. Connecte, il vit ici ; sans compte, il reste
-- dans le navigateur, comme avant.
--
-- CE QUI EST GARDE, ET RIEN D'AUTRE : la date, les styles reconnus avec leur
-- confiance, et le morceau quand AudD l'a nomme. Jamais le son.
--
-- PERSONNE D'AUTRE NE LIT CES LIGNES, pas meme la moderation : une ecoute
-- dit ou l'on etait et ce qu'on entendait. Les scans publics sont une autre
-- table (scans), anonyme et moderee.

--ms comment : Table: listening history of each member
create table public.ecoutes (
  --ms comment : unique number of the row
  id uuid primary key default gen_random_uuid(),
  --ms comment : account concerned
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  --ms comment : date and time
  quand timestamptz not null default now(),
  --ms comment : styles, as text
  styles jsonb not null default '[]'::jsonb
    --ms comment : rule: this check must hold for the row to be saved
    check (jsonb_typeof(styles) = 'array' and jsonb_array_length(styles) <= 5),
  --ms comment : artist name
  artiste text check (char_length(artiste) <= 300),
  --ms comment : title
  titre text check (char_length(titre) <= 300),
  --ms comment : address of the cover
  pochette text check (pochette is null or (pochette like 'https://%' and char_length(pochette) <= 1000))
);

--ms comment : Note kept in the database about the table ecoutes
comment on table public.ecoutes is
  'Reconnaissances du micro, par compte. Lisibles, ecrites et effacees par leur seul proprietaire. Jamais le son : la date, les styles, le morceau.';

--ms comment : Index: finds rows of ecoutes quickly by user_id, quand desc
create index ecoutes_par_compte on public.ecoutes (user_id, quand desc);

--ms comment : Locks ecoutes: only the access rules below open it
alter table public.ecoutes enable row level security;

--ms comment : Access rule: who can read in ecoutes: the member, their own rows
create policy "ecoutes lues par leur proprietaire" on public.ecoutes
  for select to authenticated using ((select auth.uid()) = user_id);

--ms comment : Access rule: who can add in ecoutes: the member, their own rows
create policy "ecoutes ajoutees par leur proprietaire" on public.ecoutes
  for insert to authenticated with check ((select auth.uid()) = user_id);

--ms comment : Access rule: who can delete in ecoutes: the member, their own rows
create policy "ecoutes effacees par leur proprietaire" on public.ecoutes
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Aucune politique de mise a jour : une ecoute ne se reecrit pas.
-- Aucun droit pour anon : sans compte, l'historique reste dans le navigateur.
--ms comment : Takes back every right from visitors: ecoutes
revoke all on public.ecoutes from anon;

-- « SUPPRIMER MES DONNEES » LES EMPORTE AUSSI. La fonction efface ce que le
-- compte a ecrit ; une table qu'elle oublierait serait une promesse a moitie
-- tenue. Meme corps qu'avant, plus une ligne.
--ms comment : Function: deletes everything the signed-in member left on the site
create or replace function public.supprimer_mes_donnees()
 returns void
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  --ms comment : account of the signed-in member
  moi uuid := (select auth.uid());
begin
  if moi is null then
    raise exception 'Non connecte.';
  end if;
  delete from public.comment_votes where user_id = moi;
  delete from public.comment_reports where reporter_id = moi;
  delete from public.comments where author_id = moi;
  delete from public.track_votes where user_id = moi;
  delete from public.votes where voter_id = moi;
  delete from public.proposals where author_id = moi;
  delete from public.profiles where user_id = moi;
  delete from public.ecoutes where user_id = moi;
end;
$function$;
