// Imports réels : export FREGATA (.csv) et tableau d'intendance (.xlsx)
const fs = require('fs'), { creer, sleep, rejets } = require('./banc.js');
const { js, html, fregata: FREGATA, intendance: INTENDANCE, resultats: RESULTATS } = require('./fichiers.js');
const deposer = (E, sel, chemin, nom) => { const inp = E.d.querySelector(sel); const buf = fs.readFileSync(chemin), f = { name: nom, size: buf.length, type: '', arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), text: async () => buf.toString('utf8') }; Object.defineProperty(inp, 'files', { value: [f], configurable: true }); E.ev(inp, 'change'); };
(async () => {
  const E = creer({ js, html }); await E.demarrer(); await sleep(200);
  // ---------- FREGATA ----------
  E.ouvrir('fregata'); await sleep(100);
  deposer(E, '#f-fichier', FREGATA, 'Apprenants.csv'); await sleep(1500);
  console.log('FREGATA :', E.T('#etat'), '| erreur :', E.erreurAffichee() || 'aucune', '| lignes importées', (E.db.Fregata_import || { id: [] }).id.length, '| colonnes', Object.keys(E.db.Fregata_import || {}).length);
  console.log('  résumé :', [...E.d.querySelectorAll('#vue .chiffre, #vue .statuts button')].map(x => x.textContent.replace(/\s+/g, ' ').trim()).slice(0, 12).join(' | '));
  // alpha 0.73 (lot 3) : l'import n'applique plus les sorties et arrivées tout seul ; liste dans la page, puis « Appliquer » en deux clics
  { const cor = () => (E.db.Corrections_DM || { id: [] }).id.length, c0 = cor(), b = E.d.querySelector('#f-mouvements');
    console.log('  mouvements : liste affichée', /pas encore reportées/.test(E.T('#vue')) ? 'oui' : 'NON', '| corrections avant confirmation +', cor() - c0);
    if (b) { b.click(); await sleep(200); const t1 = E.d.querySelector('#f-mouvements'), n1 = cor() - c0; if (t1) { t1.click(); await sleep(800); }
      console.log(`  « Appliquer » : 1er clic → corrections +${n1} (${t1 ? t1.textContent.trim().slice(0, 40) : 'bouton disparu'}) · 2e clic → corrections +${cor() - c0} · état « ${E.T('#etat').slice(0, 70)} »`); } }
  const anomalies = E.d.querySelectorAll('#vue [data-act]').length; console.log('  boutons d’action sur anomalies :', anomalies, '| S.fregata', E.S.fregata.length);
  // une décision de chaque type sur les premières anomalies
  for (const act of [...new Set([...E.d.querySelectorAll('#vue [data-act]')].map(b => b.dataset.act))]) { const b = E.d.querySelector(`#vue [data-act="${act}"]`); if (!b) continue; const n = E.appels.applyUserActions; b.click(); await sleep(300);
    const sv = E.d.querySelector('#saisie-valeur'); if (sv) { sv.value = 'Valeur corrigée'; const ok = [...E.d.querySelectorAll('#vue button')].find(x => /Valider|Enregistrer|OK/i.test(x.textContent)); if (ok) { ok.click(); await sleep(300); } }
    console.log(`  action « ${act} » → écritures +${E.appels.applyUserActions - n} · état « ${E.T('#etat').slice(0, 70)} » · erreur : ${E.erreurAffichee().slice(0, 100) || 'aucune'}`); }
  console.log('  décisions', (E.db.Anomalies_decisions || { id: [] }).id.length, '| corrections', (E.db.Corrections_DM || { id: [] }).id.length, '| journal', (E.db.Journal_modifications || { id: [] }).id.length);
  for (const id of ['#f-csv', '#f-mouvements']) { const b = E.d.querySelector(id); if (b) { const n = E.fichiers.length; b.click(); await sleep(200); console.log(`  ${id} → ${E.fichiers.slice(n).map(f => f.nom).join(', ') || 'rien'}`); } }
  // réimport du même fichier : pas de doublons
  E.ouvrir('fregata'); await sleep(100); deposer(E, '#f-fichier', FREGATA, 'Apprenants.csv'); await sleep(1500);
  console.log('  réimport : lignes', E.db.Fregata_import.id.length, '| erreur :', E.erreurAffichee() || 'aucune');
  // ---------- Intendance ----------
  E.ouvrir('pension'); await sleep(200);
  if (E.d.querySelector('#p-import')) { deposer(E, '#p-import', INTENDANCE, 'Tableau_Pension.xlsx'); await sleep(2500);
    console.log('INTENDANCE :', E.T('#etat').slice(0, 100), '| erreur :', E.erreurAffichee().slice(0, 200) || 'aucune', '| aperçu :', E.S.importInt ? Object.keys(E.S.importInt).join(',') : 'aucun');
    console.log('  page :', E.T('#vue h1'), '|', [...E.d.querySelectorAll('#vue .chiffre')].map(x => x.textContent.replace(/\s+/g, ' ').trim()).slice(0, 10).join(' | '));
    const boutons = [...E.d.querySelectorAll('#vue button')].map(b => b.textContent.trim()).filter(t => /import|appliqu|valid|enregistr/i.test(t)); console.log('  boutons :', boutons.slice(0, 8).join(' | '));
    const b = [...E.d.querySelectorAll('#vue button')].find(x => /^(Importer|Appliquer|Valider|Enregistrer)/i.test(x.textContent.trim()) && !x.disabled);
    if (b) { const n = E.appels.applyUserActions; b.click(); await sleep(3000); console.log(`  « ${b.textContent.trim().slice(0, 40)} » → écritures +${E.appels.applyUserActions - n} · état « ${E.T('#etat').slice(0, 90)} » · erreur : ${E.erreurAffichee().slice(0, 160) || 'aucune'}`);
      console.log('  Intendance_eleves', (E.db.Intendance_eleves || { id: [] }).id.length, '| corrections', (E.db.Corrections_DM || { id: [] }).id.length, '| journal', (E.db.Journal_modifications || { id: [] }).id.length); }
  } else console.log('INTENDANCE : import du tableau annexe retiré en alpha 0.61 (bouton absent, attendu)');
  await sleep(100);
  console.log('exceptions :', E.erreurs.length, E.erreurs.slice(0, 5).map(x => x.msg.split('\n').slice(0, 3).join(' / ')).join(' || ').slice(0, 900), '| rejets :', rejets.length, rejets.slice(0, 3).join(' || ').slice(0, 600));
  process.exit(0);
})().catch(e => { console.log('ÉCHEC', e.stack); process.exit(1); });
