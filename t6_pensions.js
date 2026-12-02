// Pensions : invariants (aucun montant invalide, total = somme des lignes, T1+T2+T3 = annuel hors arrondis) avec le tableau d'intendance importé
const fs = require('fs'), { creer, sleep, rejets } = require('./banc.js');
const { js, html, fregata: FREGATA, intendance: INTENDANCE, resultats: RESULTATS } = require('./fichiers.js');
const num = t => { const s = String(t).replace(/[\s  €]/g, '').replace(',', '.'); const m = /-?\d+(\.\d+)?/.exec(s); return m ? Number(m[0]) : NaN; };
(async () => {
  const E = creer({ js, html }); await E.demarrer(); await sleep(200);
  E.S.pLot = 'tous'; E.ouvrir('pension'); await sleep(250);
  const periodes = [...E.d.querySelectorAll('#vue [data-periode]')].map(b => b.dataset.periode); console.log('périodes :', periodes.join(' '), '| lots :', [...E.d.querySelectorAll('#vue [data-lot]')].map(b => b.dataset.lot).join(' '));
  const parEleve = {}; let pb = 0;
  for (const p of periodes) {
    E.d.querySelector(`#vue [data-periode="${p}"]`).click(); await sleep(250); const bt = E.d.querySelector('#vue [data-lot=tous]'); if (bt) { bt.click(); await sleep(250); }
    const ent = [...E.d.querySelectorAll('table.pension thead th')].map(t => t.textContent.replace(/\s+/g, ' ').trim());
    const lignes = [...E.d.querySelectorAll('table.pension tbody tr')].filter(tr => tr.querySelector('td.montant'));
    const pied = [...E.d.querySelectorAll('table.pension tfoot td')].map(t => t.textContent.replace(/\s+/g, ' ').trim());
    const mauvais = lignes.flatMap(tr => [...tr.querySelectorAll('td')].map(td => td.textContent).filter(t => /NaN|undefined|null|Infinity|\[object/.test(t)));
    // dernière cellule « montant fort » = à payer
    const aPayer = lignes.map(tr => { const c = tr.querySelector('td.montant.fort') || [...tr.querySelectorAll('td.montant')].pop(); return num((c.firstChild && c.firstChild.textContent) || c.textContent); });
    const somme = Math.round(aPayer.reduce((s, x) => s + (x || 0), 0) * 100) / 100, nan = aPayer.filter(x => isNaN(x)).length;
    lignes.forEach((tr, i) => { const k = tr.dataset.id || tr.dataset.dossier || (tr.querySelector('[data-fiche], [data-eleve], .lien-eleve') || tr.cells[0]).textContent.trim().slice(0, 40); (parEleve[k] ??= {})[p] = aPayer[i]; });
    console.log(`${p} : ${lignes.length} lignes · somme des « à payer » ${somme} · cellules invalides ${mauvais.length} · montants illisibles ${nan}`);
    console.log('   en-têtes :', ent.join(' / ').slice(0, 230)); console.log('   pied :', pied.join(' / ').slice(0, 230));
    if (mauvais.length || nan) pb++;
    for (const b of [...E.d.querySelectorAll('#vue button')].filter(b => /^(PDF|CSV)/.test(b.textContent.trim()))) { const n = E.fichiers.length; b.click(); await sleep(350); const f = E.fichiers.slice(n)[0]; if (!f) console.log('   ⚠ export sans fichier :', b.textContent.trim()); else if ((f.avert || []).some(a => /content, -/.test(a))) console.log('   ⚠ PDF trop large', f.nom, f.avert[0]); }
  }
  // T1 + T2 + T3 = annuel (tolérance : arrondis au centime par trimestre)
  let ecarts = 0, compares = 0; const ex = [];
  for (const [k, v] of Object.entries(parEleve)) { if (['T1', 'T2', 'T3', 'annuel'].every(p => typeof v[p] === 'number' && !isNaN(v[p]))) { compares++; const d = Math.abs(v.T1 + v.T2 + v.T3 - v.annuel); if (d > 0.05) { ecarts++; if (ex.length < 5) ex.push(`${k}: ${v.T1}+${v.T2}+${v.T3}=${(v.T1 + v.T2 + v.T3).toFixed(2)} ≠ ${v.annuel}`); } } }
  console.log(`T1+T2+T3 = annuel : ${compares - ecarts}/${compares} élèves${ecarts ? ' · écarts : ' + ex.join(' | ') : ''}`);
  // onglets Statistiques et Explorateur
  for (const b of [...E.d.querySelectorAll('#vue [role=tab]')]) { const lib = b.textContent.trim(); }
  console.log('onglets pension :', [...E.d.querySelectorAll('#vue [role=tab], #vue .statuts button')].map(b => b.textContent.trim()).slice(0, 8).join(' | '));
  console.log('erreur :', E.erreurAffichee() || 'aucune', '| exceptions', E.erreurs.length, E.erreurs.slice(0, 2).map(x => x.msg.slice(0, 300)).join(' || '), '| rejets', rejets.length, '| fichiers', E.fichiers.length);
  process.exit(pb ? 2 : 0);
})().catch(e => { console.log('ÉCHEC', e.stack); process.exit(1); });
