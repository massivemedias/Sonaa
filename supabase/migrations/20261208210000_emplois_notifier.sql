-- UN COURRIEL A MIKA a chaque offre d'emploi publiee et a chaque CV depose.
--
-- Mika, le 8 decembre 2026 : « le tout bien notifier dans mon panneau
-- admin ». Le panneau (onglet Emplois de #/admin) montre les nouveautes
-- depuis la derniere visite ; ce fichier ajoute le courriel, par la meme
-- passerelle que les inscriptions (public.notifier_mika, migration
-- 20260914140000). Un courriel qui ne part pas ne bloque jamais le depot.
--
-- Seule l'insertion avertit : une offre modifiee ou un CV retouche ne
-- renvoie rien.

--ms comment : Function: warns the owner of a new job offer
create or replace function public.notifier_offre_emploi()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notifier_mika(
    'SONAA : offre d''emploi, ' || new.poste || ' chez ' || new.organisation,
    'Une offre vient d''etre publiee sur sonaa.ca.' || E'\n\n'
      || 'Poste : ' || new.poste || E'\n'
      || 'Organisation : ' || new.organisation || ' (' || new.type_org || ')' || E'\n'
      || 'Ville : ' || new.ville || E'\n'
      || 'Remuneration : ' || new.remuneration || E'\n'
      || 'Contact : ' || new.contact || E'\n'
      || 'Expire le : ' || new.expire::text || E'\n\n'
      || 'La masquer ou la garder : https://sonaa.ca/#/admin/emplois'
  );
  return new;
end;
$$;

--ms comment : Removes the old trigger notifier_offre_emploi
drop trigger if exists notifier_offre_emploi on public.offres_emploi;
--ms comment : Trigger: after each insert in offres_emploi, warns the owner of a new job offer
create trigger notifier_offre_emploi
  after insert on public.offres_emploi
  for each row execute function public.notifier_offre_emploi();

--ms comment : Function: warns the owner of a new job profile
create or replace function public.notifier_profil_emploi()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notifier_mika(
    'SONAA : nouveau CV, ' || new.nom,
    'Un CV vient d''etre depose sur sonaa.ca.' || E'\n\n'
      || 'Nom : ' || new.nom || E'\n'
      || 'Ville : ' || new.ville || E'\n'
      || 'Metiers : ' || array_to_string(new.categories, ', ') || E'\n'
      || 'Benevole : ' || case when new.benevole then 'oui' else 'non' end || E'\n\n'
      || 'Le voir : https://sonaa.ca/#/admin/emplois'
  );
  return new;
end;
$$;

--ms comment : Removes the old trigger notifier_profil_emploi
drop trigger if exists notifier_profil_emploi on public.profils_emploi;
--ms comment : Trigger: after each insert in profils_emploi, warns the owner of a new job profile
create trigger notifier_profil_emploi
  after insert on public.profils_emploi
  for each row execute function public.notifier_profil_emploi();

--ms comment : Takes back every right from everybody: notifier_offre_emploi()
revoke all on function public.notifier_offre_emploi() from public;
--ms comment : Takes back every right from everybody: notifier_profil_emploi()
revoke all on function public.notifier_profil_emploi() from public;
