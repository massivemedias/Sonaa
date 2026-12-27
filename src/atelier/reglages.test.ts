import { describe, expect, it } from 'vitest';
import { deplacer, feuille, nombre, prompt, regler, reglerLeSite, sansRestes, VIDE } from './reglages.ts';

const OU = { sel: 'span.ac-porte-nom', page: '#/', mots: 'Calendrier' };

describe('atelier de design', () => {
  it('garde la valeur de depart quand un curseur passe par dix valeurs', () => {
    let r = regler(VIDE, OU, 'color', '#080605', '#111111');
    r = regler(r, OU, 'color', '#111111', '#264653');
    expect(r.regles[0]).toMatchObject({ avant: { color: '#080605' }, apres: { color: '#264653' } });
    expect(prompt(r, '1440 x 900')).toContain('- color : #080605 devient #264653');
    expect(feuille(r)).toBe('html:root span.ac-porte-nom{color:#264653 !important;}');
  });
  it('remettre le dernier reglage efface la regle', () => {
    const r = regler(VIDE, OU, 'color', '#080605', '#264653');
    expect(nombre(regler(r, OU, 'color', '', null))).toBe(0);
  });
  it('l encre claire du site emmene toutes ses variantes', () => {
    const r = reglerLeSite(VIDE, '--encre-vive', '#f1faee', '#ffffff');
    expect(feuille(r)).toContain('--encre-5:#ffffff !important;');
  });
  it('passer a tous les pareils emmene les reglages', () => {
    const r = deplacer(regler(VIDE, OU, 'color', '#080605', '#264653'), OU.sel, '.x');
    expect(r.regles.map((x) => [x.sel, x.apres['color']])).toEqual([['.x', '#264653']]);
  });
  it('oublie la couleur illisible des plugins de Dynamique, et elle seule', () => {
    const plugins = { sel: 'li.stu-famille:nth-child(6)', page: '#/studio', mots: 'Comp' };
    let r = regler(VIDE, plugins, 'color', '#232729', '#BB8368');
    r = regler(r, plugins, 'font-size', '18px', '20px');
    r = regler(r, OU, 'color', '#080605', '#264653');
    expect(sansRestes(r).regles.map((x) => x.apres)).toEqual([{ 'font-size': '20px' }, { color: '#264653' }]);
  });
});
