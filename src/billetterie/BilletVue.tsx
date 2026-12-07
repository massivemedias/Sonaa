/* UN BILLET : #/billet/<code>. Le lien du courriel, et ce que lit le code
 * QR. Voir docs/adr/ADR-129-billetterie.md.
 *
 * Ouvert sur le telephone d'un portier dont la porte est gardee pour cette
 * soiree (l'appareil photo de l'iPhone ouvre le lien du code), la page
 * montre en plus un bouton « Valider l'entree » : c'est la porte des
 * telephones qui ne savent pas lire un code dans une page. */

import { useEffect, useState } from 'react';
import { t } from '../langue/langue.ts';
import { lienDuBillet, taxesIncluses } from '../lib/billetterie.ts';
import { billetPublic, porteGardee, scannerEnLigne, type BilletPublic } from '../lib/billets.ts';
import { CodeQR, argent, dateLongue, heure } from './commun.tsx';

export function BilletVue({ code }: { code: string }) {
  const [b, setB] = useState<BilletPublic | null | 'absent'>(null);
  const [porte, setPorte] = useState<string | null>(null);
  useEffect(() => {
    let vivant = true;
    billetPublic(code).then(
      (r) => {
        if (!vivant) return;
        setB(r.billet);
        document.title = `${r.billet.titre} · ${t.bil.titre} · SONAA`;
      },
      () => vivant && setB('absent')
    );
    return () => {
      vivant = false;
    };
  }, [code]);

  if (b === null) return <p className="bil-note">{t.chargement}</p>;
  if (b === 'absent') return <p className="bil-note">{t.bil.billetInconnu}</p>;

  const gardee = porteGardee();
  const peutValider = gardee && gardee.evenement === b.evenement && !b.scanne && b.statut === 'valide';
  const valider = async (): Promise<void> => {
    if (!gardee) return;
    try {
      const r = await scannerEnLigne({ evenement: gardee.evenement, cle: gardee.cle, code: b.code, portier: gardee.portier, quand: new Date().toISOString() });
      setPorte(r.resultat === 'deja' && r.scanne ? `${t.bil.porteResultats.deja}. ${t.bil.porteDeja(heure(r.scanne), r.par)}` : t.bil.porteResultats[r.resultat]);
      if (r.resultat === 'entre') setB({ ...b, scanne: r.scanne });
    } catch {
      setPorte(t.bil.porteCleRefusee);
    }
  };
  const taxes = b.tps || b.tvq ? taxesIncluses(b.prix) : null;

  return (
    <article className="bil-billet">
      <header className="bil-tete">
        <h1>{b.titre}</h1>
        <p className="bil-quand">{dateLongue(b.debut)}</p>
        <p className="bil-lieu">
          {b.lieu}
          {b.adresse ? `, ${b.adresse}` : ''}
        </p>
      </header>
      <div className={`bil-qr-cadre${b.scanne || b.statut === 'annule' ? ' bil-qr-utilise' : ''}`}>
        <CodeQR texte={lienDuBillet(b.code)} />
      </div>
      <p className="bil-type-billet">
        <strong>{b.type}</strong> · {b.nom} · {b.prix === 0 ? t.bil.gratuit : argent(b.prix)}
      </p>
      {taxes && b.prix > 0 && <p className="bil-note">{t.bil.billetTaxes(argent(taxes.tps), argent(taxes.tvq))}</p>}
      <p className="bil-etat" role="status">
        {b.statut === 'annule' ? t.bil.billetAnnule : b.scanne ? t.bil.billetEntre(heure(b.scanne)) : t.bil.billetPresenter}
      </p>
      <p className="bil-code">{b.code}</p>
      <p className="bil-note">{t.bil.vendusPar(b.organisateur)}</p>
      {peutValider && (
        <button type="button" className="bil-bouton" onClick={() => void valider()}>
          {t.bil.billetValider}
        </button>
      )}
      {porte && <p className="bil-alerte">{porte}</p>}
    </article>
  );
}
