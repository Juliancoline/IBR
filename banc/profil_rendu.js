// Mesure du temps de rendu de chaque page (jsdom, données de banc) : repère les écrans lents à optimiser
const { creer, sleep } = require('./banc.js');
const { js, html } = require('./fichiers.js');
(async () => {
  const A = creer({ js, html }); await A.demarrer(); await sleep(500);
  const I = s => A.w.__W.evalInterne(s);
  for (const c of ['chargerPension', 'chargerVieScolaire', 'chargerCandidatures', 'chargerDiscipline', 'chargerModeles', 'chargerTableaux', 'chargerDossierScolaire'])
    { try { await I(`typeof ${c} === 'function' && chargerUneFois(${c})`); } catch (e) { /* absent */ } }
  await sleep(800);
  const pages = ['menu', 'eleves', 'stats', 'tableaux', 'tarifs', 'pension', 'autorisations', 'cahiers', 'plans', 'map', 'options', 'dossier', 'fregata', 'modifs', 'discipline', 'publipostage', 'modeles', 'elections', 'infirmerie', 'admin', 'aide', 'corbeille', 'acces'];
  const R = [];
  for (const p of pages) {
    const t = []; for (let i = 0; i < 3; i++) { const t0 = process.hrtime.bigint(); try { A.ouvrir(p); } catch (e) { t.push(NaN); continue; } t.push(Number(process.hrtime.bigint() - t0) / 1e6); await sleep(60); }
    R.push([p, Math.min(...t), A.d.querySelectorAll('#vue *').length]);
  }
  // Sous-vues lourdes connues
  const extra = [['stats (complètes)', "S.ongletStats='ensemble'; aller('stats')"], ['pension (tous trimestres)', "S.pensionVue='annuel'; aller('pension')"], ['cahiers (tous)', "aller('cahiers')"]];
  for (const [l, code] of extra) { const t0 = process.hrtime.bigint(); try { I(code); } catch (e) { /* */ } R.push([l, Number(process.hrtime.bigint() - t0) / 1e6, A.d.querySelectorAll('#vue *').length]); await sleep(60); }
  R.sort((a, b) => b[1] - a[1]).forEach(([p, ms, n]) => console.log(`${p.padEnd(26)} ${ms.toFixed(0).padStart(6)} ms  ${String(n).padStart(6)} éléments`));
  process.exit(0);
})();
