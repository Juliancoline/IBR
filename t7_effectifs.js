// Effectifs : tuile d'un mois = total du tableau à cette date ; total = somme des classes ; régimes cohérents
const fs = require('fs'), { creer, sleep } = require('./banc.js');
const { js, html, fregata: FREGATA, intendance: INTENDANCE, resultats: RESULTATS } = require('./fichiers.js');
(async () => {
  const E = creer({ js, html }); await E.demarrer(); await sleep(200);
  E.ouvrir('admin'); await sleep(150); E.d.querySelector('#adm-installer').click(); await sleep(1500);
  const ch = E.db.Demarche_143979_champs, C = E.w.__W.COL, dos = i => String(ch[C.dossier][i]);
  const cor = (i, Colonne, Valeur, extra = {}) => ['AddRecord', 'Corrections_DM', null, { Dossier: dos(i), Colonne, Champ: Colonne, Valeur, Valeur_origine: '', ...extra }];
  await E.w.grist.docApi.applyUserActions([
    cor(0, '_statut', 'Démissionnaire'), cor(0, '_date_sortie', '05/10/2026'),          // démission datée
    cor(1, '_statut', 'Démissionnaire'),                                                // démission SANS date
    cor(2, '_statut', 'Non venu'),
    cor(3, '_date_arrivee', '02/11/2026'),
    cor(4, C.regime, 'Interne-externé', { Valeur_origine: ch[C.regime][4], Date_effet: '01/10/2026' }),
    cor(5, C.regime, 'Maître au pair', { Valeur_origine: ch[C.regime][5], Date_effet: '12/10/2026' }),
    cor(6, C.classe, 'Seconde Pro SAPAT', { Valeur_origine: ch[C.classe][6], Date_effet: '03/11/2026' }),
  ]);
  await E.evalJS('chargerSuivi().then(() => recalculer())'); await sleep(200);
  E.ouvrir('eleves'); await sleep(150);
  const lire = () => { const lignes = [...E.d.querySelectorAll('table.eff tbody tr')].map(tr => [...tr.cells].map(c => c.textContent.trim())); const pied = [...E.d.querySelectorAll('table.eff tfoot td')].map(c => c.textContent.trim());
    return { total: Number(E.T('.eff-total b')), sommeClasses: lignes.reduce((s, l) => s + Number(l[1]), 0), pied, notes: [...E.d.querySelectorAll('#vue p.note')].map(p => p.textContent.replace(/\s+/g, ' ').trim()) }; };
  const auj = lire(); console.log(`aujourd’hui : total ${auj.total} · somme des classes ${auj.sommeClasses} · pied [eff ${auj.pied[1]} | DP ${auj.pied[4]} | INT ${auj.pied[7]} | EXT ${auj.pied[10]} | pas rentré ${auj.pied[11]} | cours d’année ${auj.pied[12]} | arrivés ${auj.pied[14]}]`);
  auj.notes.filter(n => /Dont|démissionnaire/.test(n)).forEach(n => console.log('   note :', n.slice(0, 230)));
  let ko = 0; const mois = [...E.d.querySelectorAll('#vue [data-mois]')].map(b => [b.dataset.mois, b.querySelector('span').textContent, Number(b.querySelector('b').textContent)]);
  for (const [iso, nom, tuile] of mois) { const b = [...E.d.querySelectorAll('#vue [data-mois]')].find(x => x.dataset.mois === iso); b.click(); await sleep(120); const t = lire();
    const ok = t.total === tuile && t.sommeClasses === t.total; if (!ok) ko++; console.log(`${nom.padEnd(10)} tuile ${tuile} · tableau ${t.total} · somme des classes ${t.sommeClasses} ${ok ? '✓' : '✗ INCOHÉRENT'}`); }
  console.log(ko ? `${ko} mois incohérent(s)` : 'Tous les mois sont cohérents', '· exceptions', E.erreurs.length);
  process.exit(0);
})().catch(e => { console.log('ÉCHEC', e.stack); process.exit(1); });
