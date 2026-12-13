-- LES METIERS DU PROFIL D'EMPLOI (13 decembre 2026).
-- Mika : le CV ne doit pas etre seulement pour les artistes, mais pour tous
-- les metiers de l'evenementiel. La liste des metiers vit dans
-- src/lib/emplois.ts (METIERS) ; la base ne garde que des identifiants
-- courts, au plus vingt. Les categories restent la colonne de recherche.
-- Le site enregistre sans cette colonne tant qu'elle n'existe pas.

alter table public.profils_emploi
  add column if not exists metiers text[] not null default '{}';

alter table public.profils_emploi
  drop constraint if exists profils_emploi_metiers_borne;
alter table public.profils_emploi
  add constraint profils_emploi_metiers_borne check (
    cardinality(metiers) <= 20
    and coalesce(array_position(metiers, null), 0) = 0
  );
