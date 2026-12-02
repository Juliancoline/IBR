// Fumée : démarrage, toutes les pages, tous les onglets ; erreurs, appels Grist, durées
const fs = require('fs'), { creer, sleep } = require('./banc.js');
const { js, html, fregata: FREGATA, intendance: INTENDANCE, resultats: RESULTATS } = require('./fichiers.js');
const PAGES = ['menu', 'eleves', 'stats', 'tableaux', 'fregata', 'modifs', 'tarifs', 'pension', 'autorisations', 'cahiers', 'options', 'plans', 'discipline', 'elections', 'infirmerie', 'map', 'admin', 'acces'];
(async () => {
  const E = creer({ js, html });
  const t0 = Date.now(); await E.demarrer(); await sleep(300);
  console.log(`démarrage ${Date.now() - t0} ms · listTables ${E.appels.listTables} · fetchTable ${E.appels.fetchTable} · applyUserActions ${E.appels.applyUserActions} · élèves ${E.S.eleves.length} · page ${E.S.page}`);
  console.log('lectures par table au démarrage :', Object.entries(E.appels.parTable).filter(([k, v]) => k.startsWith('lire:') && v > 1).map(([k, v]) => `${k.slice(5)}×${v}`).join(' ') || 'aucune en double');
  console.log('tables créées au démarrage :', Object.keys(E.db).filter(t => !/^Demarche|^Sync/.test(t)).join(', ') || 'aucune');
  let pb = 0;
  for (const p of PAGES) {
    const a0 = { ...E.appels }, n0 = E.erreurs.length, t1 = Date.now();
    E.ouvrir(p); await sleep(120);
    const dt = Date.now() - t1 - 120;
    const onglets = [...E.d.querySelectorAll('#vue [role=tab]')].length;
    const e = E.erreurAffichee(), nouv = E.erreurs.slice(n0);
    console.log(`${p.padEnd(14)} ${String(E.d.querySelector('#vue').innerHTML.length).padStart(8)} car. · ${onglets} onglets · listTables +${E.appels.listTables - a0.listTables} fetch +${E.appels.fetchTable - a0.fetchTable} actions +${E.appels.applyUserActions - a0.applyUserActions}${e ? ' · ERREUR AFFICHÉE: ' + e.slice(0, 140) : ''}${nouv.length ? ' · EXCEPTIONS: ' + nouv.map(x => x.msg.split('\n').slice(0, 3).join(' / ')).join(' || ').slice(0, 400) : ''}`);
    if (e || nouv.length) pb++;
    // chaque onglet de la page
    const cles = [...E.d.querySelectorAll('#vue [role=tab]')].map((b, i) => i);
    for (const i of cles) { const n1 = E.erreurs.length; const b = E.d.querySelectorAll('#vue [role=tab]')[i]; if (!b || b.disabled) continue; const lib = b.textContent.trim().slice(0, 30);
      b.click(); await sleep(60); const e2 = E.erreurAffichee(), nv = E.erreurs.slice(n1);
      if (e2 || nv.length) { pb++; console.log(`   onglet « ${lib} » : ${e2 ? 'ERREUR AFFICHÉE ' + e2.slice(0, 120) : ''} ${nv.map(x => x.msg.split('\n').slice(0, 3).join(' / ')).join(' || ').slice(0, 400)}`); } }
  }
  console.log(pb ? `\n${pb} problème(s)` : '\nAucune erreur sur le parcours');
  console.log('tables à la fin :', Object.keys(E.db).filter(t => !/^Demarche|^Sync/.test(t)).join(', '));
  process.exit(0);
})().catch(e => { console.log('ÉCHEC', e.stack); process.exit(1); });
