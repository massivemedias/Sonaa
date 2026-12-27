-- Journal des erreurs du jeu Isoku, envoye par la page (cle publique) pour diagnostiquer Safari mobile
--ms comment : Table: errors reported by the Isoku games
create table if not exists public.isoku_erreurs (
  --ms comment : unique number of the row
  id bigint generated always as identity primary key,
  --ms comment : date of creation
  cree_le timestamptz not null default now(),
  --ms comment : app version
  version text, mode text, vue text, ua text, message text, source text,
  --ms comment : line of the error
  ligne integer, colonne integer, pile text, contexte text,
  --ms comment : true when the error comes from outside our code
  etranger boolean not null default false
);
--ms comment : Locks isoku_erreurs: only the access rules below open it
alter table public.isoku_erreurs enable row level security;
--ms comment : Access rule: who can add in isoku_erreurs: everybody
create policy "isoku_erreurs_insert_anon" on public.isoku_erreurs
  for insert to anon, authenticated with check (length(coalesce(message,'')) < 2000 and length(coalesce(pile,'')) < 6000);
--ms comment : Takes back the right to select from visitors and members: isoku_erreurs
revoke select on public.isoku_erreurs from anon, authenticated;
--ms comment : Gives the right to insert to visitors and members: isoku_erreurs
grant insert on public.isoku_erreurs to anon, authenticated;
--ms comment : Index: finds rows of isoku_erreurs quickly by cree_le desc
create index if not exists isoku_erreurs_cree_le on public.isoku_erreurs (cree_le desc);
