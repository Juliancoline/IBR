// Banc alpha 0.62 : module de reprise retiré, aide définitive, tableaux de travail (partage par profil, pastille, dossiers), modules de facturation
const { creer, sleep, rejets } = require('./banc.js');
const { js, html } = require('./fichiers.js');
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 400) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
const clic = async (E, sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
const ev = (E, el, type = 'change') => el.dispatchEvent(new E.w.Event(type, { bubbles: true }));
(async () => {
  const A = creer({ js, html }); await A.demarrer(); await sleep(500);
  const I = s => A.w.__W.evalInterne(s);
  A.S.adminOnglet = 'installation'; A.ouvrir('admin'); await sleep(150); A.d.querySelector('#adm-email').value = 'proprietaire@educagri.fr'; await clic(A, '#adm-installer', 2000);

  titre('Piste 43 · module de reprise retiré'); A.ouvrir('menu'); await sleep(300);
  verifier(I('typeof avecReprise') === 'undefined' && I('typeof R_CLASSES') === 'undefined' && !/SAPAT|Villefranche|HERCOUET/.test(js), 'plus aucune valeur de Beauregard dans le code');
  verifier(A.S.classes.length >= 12 && A.S.classes.some(c => c.couleur) && A.S.regimes.length === 5 && /EPLEFPA BEAUREGARD|BEAUREGARD/i.test(A.T('.titre-etab')), 'document de Beauregard : classes, régimes et établissement lus dans ses tables', `${A.S.classes.length} ${A.S.regimes.length} ${A.T('.titre-etab')}`);

  titre('Piste 44 · aide définitive');
  A.ouvrir('aide'); await sleep(200);
  const nbQ = Number(I('Object.values(FAQ).reduce((n, [, , L]) => n + L.length, 0)'));
  verifier(nbQ >= 45 && !!A.d.querySelector('[data-faq="miseenplace"]'), `FAQ complétée (${nbQ} questions) avec une rubrique « Mise en place »`);
  const r = A.d.querySelector('#aide-recherche'); r.value = 'module'; ev(A, r, 'input'); await sleep(150);
  verifier(/réponses? pour « module »/.test(A.T('#vue')) && /frais particuliers/.test(A.T('#vue')), 'recherche dans toute l’aide (sans tenir compte des accents)');

  titre('Tableaux de travail · dossiers');
  A.ouvrir('tableaux'); await sleep(400);
  A.d.querySelector('#dossier-nom').value = 'Vie scolaire'; await clic(A, '#dossier-creer', 800);
  verifier(A.d.querySelector('.carte-dossier[data-dossier="Vie scolaire"]'), 'dossier créé');
  await clic(A, '.carte-dossier[data-dossier="Vie scolaire"]', 500);
  A.d.querySelector('#dossier-nom').value = 'Sorties'; await clic(A, '#dossier-creer', 800);
  verifier(A.d.querySelector('.carte-dossier[data-dossier="Vie scolaire/Sorties"]') && /Tous les tableaux › Vie scolaire/.test(A.T('.ariane-dossiers')), 'sous-dossier créé, fil d’Ariane');
  await clic(A, '.carte-dossier[data-dossier="Vie scolaire/Sorties"]', 500);
  await clic(A, '#nouveau', 400);
  A.d.querySelector('#ed-nom').value = 'Sortie ski'; ev(A, A.d.querySelector('#ed-nom'), 'input');
  verifier(A.d.querySelector('#ed-dossier').value === 'Vie scolaire/Sorties', 'nouveau tableau rangé dans le dossier ouvert');
  A.d.querySelector('[name=ed-partage][value=profils]').checked = true; ev(A, A.d.querySelector('[name=ed-partage][value=profils]'));
  const cocher = (q) => { const c = A.d.querySelector(q); c.checked = true; ev(A, c); };
  cocher('[data-partage="lecture"][value="Enseignant"]'); cocher('[data-partage="modification"][value="Vie scolaire"]');
  const nomCol = A.d.querySelector('#ed-colonnes [data-champ=nom]'); nomCol.value = 'Inscrit'; ev(A, nomCol, 'input');
  await clic(A, '#ed-enregistrer', 1500);
  const t = A.S.tableaux.find(x => x.nom === 'Sortie ski');
  verifier(t && t.dossier === 'Vie scolaire/Sorties' && t.partage.mode === 'profils' && JSON.stringify(t.partage.modification) === '["Vie scolaire"]' && t.partage.lecture.includes('Enseignant') && t.partage.lecture.includes('Vie scolaire'),
    'partage enregistré : Enseignant en lecture, Vie scolaire en modification (modifier inclut voir)', t && JSON.stringify(t.partage));
  verifier(t && t.proprietaire && t.proprietaire.email === 'proprietaire@educagri.fr' && !!A.d.querySelector('h1 .pastille-profil'), 'créateur et profil enregistrés, pastille affichée', t && JSON.stringify(t.proprietaire));
  A.S.tabDossier = 'Vie scolaire'; A.ouvrir('tableaux'); await sleep(400);
  A.d.querySelector('#dossier-nouveau-nom').value = 'Vie sco'; await clic(A, '#dossier-renommer', 1200);
  verifier(A.S.tableaux.find(x => x.nom === 'Sortie ski').dossier === 'Vie sco/Sorties' && A.S.tabDossier === 'Vie sco', 'renommer un dossier : les tableaux et sous-dossiers suivent');
  A.S.tabDossier = 'Vie sco/Sorties'; A.ouvrir('tableaux'); await sleep(400);
  verifier(A.d.querySelector('.carte-tableau[data-id] .pastille-profil') && /Partage restreint/.test(A.T('.liste-tableaux')), 'carte : pastille du profil créateur et mention du partage');
  await clic(A, '#dossier-supprimer', 300); await clic(A, '#dossier-supprimer', 1200);
  verifier(A.S.tableaux.find(x => x.nom === 'Sortie ski').dossier === 'Vie sco' && !I('tousDossiers()').includes('Vie sco/Sorties'), 'supprimer un dossier : le tableau remonte d’un niveau, aucun tableau supprimé');

  titre('Tableaux de travail · partage vu par les autres profils');
  const tid = A.S.tableaux.find(x => x.nom === 'Sortie ski').id;
  const sous = (profil, email) => I(`(() => { S.proprio = false; S.profilsActifs = true; S.profil = '${profil}'; S.moi = '${email}'; S.droits = { ...S.droits, Administration: 'Aucun', Tableaux: 'Modification' }; return 1; })()`);
  sous('Infirmier', 'inf@x.fr'); A.S.tabDossier = ''; A.ouvrir('tableaux'); await sleep(400);
  verifier(!I(`peutVoirTab(S.tableaux.find(t => t.id === ${tid}))`) && !/1 tableau/.test(A.T('.carte-dossier[data-dossier="Vie sco"]')), 'profil non coché (Infirmier) : tableau invisible, y compris dans le compte du dossier');
  sous('Enseignant', 'prof@x.fr'); A.S.tableauId = tid; A.ouvrir('tableau'); await sleep(500);
  verifier(A.S.page === 'tableau' && !A.d.querySelector('#tab-modifier') && A.d.querySelector('#tab-corps input, #tab-corps select').disabled && /lecture seule/.test(A.T('#vue')), 'Enseignant : lecture seule (cellules grisées, pas de modification)');
  sous('Vie scolaire', 'vs@x.fr'); A.ouvrir('tableau'); await sleep(500);
  verifier(!!A.d.querySelector('#tab-modifier') && !A.d.querySelector('#tab-corps input, #tab-corps select').disabled, 'Vie scolaire : modification');
  await clic(A, '#tab-modifier', 400);
  verifier(A.d.querySelector('[name=ed-partage]').disabled, 'Vie scolaire ne règle pas le partage (réservé au créateur et à l’administration)');

  titre('Tarifs · modules de facturation');
  const B = creer({ js, html }); await B.demarrer(); await sleep(400);
  const J = s => B.w.__W.evalInterne(s);
  B.S.adminOnglet = 'installation'; B.ouvrir('admin'); await sleep(150); B.d.querySelector('#adm-email').value = 'proprietaire@educagri.fr'; await clic(B, '#adm-installer', 2000);
  B.S.ongletTarifs = 'tarifs'; B.ouvrir('tarifs'); await sleep(500);
  if (!B.d.querySelector('#mod-ajouter')) { B.S.ongletTarifs = 'bilan'; B.ouvrir('tarifs'); await sleep(400); }
  const k0 = Number(J('S.tarifs.modules.length')); // la popinette reprise en module (alpha 0.67) peut déjà être là
  await clic(B, '#mod-ajouter', 400);
  const cl = B.S.classes.find(c => c.eleves > 3).nom;
  const nm = B.d.querySelector(`[data-k="modules.${k0}.nom"]`); nm.value = 'Sortie ski'; ev(B, nm, 'input');
  const mt = B.d.querySelector(`[data-k="modules.${k0}.montant"]`); mt.value = '45'; ev(B, mt, 'input');
  const t1 = B.d.querySelector(`[data-mod="${k0}|trimestres|0"]`); t1.checked = false; ev(B, t1);
  const t2 = B.d.querySelector(`[data-mod="${k0}|trimestres|1"]`); t2.checked = true; ev(B, t2);
  const cc = B.d.querySelector(`[data-mod="${k0}|classes|${cl}"]`); cc.checked = true; ev(B, cc);
  verifier(/45,00 € × 1 trimestre \(T2\) · 1 classe · tous les régimes/.test([...B.d.querySelectorAll('.module-tarif .module-resume')].pop().textContent), 'résumé du module (montant, trimestre, classes, régimes)', [...B.d.querySelectorAll('.module-tarif .module-resume')].pop().textContent);
  verifier([...B.d.querySelectorAll('.module-tarif')].every(r => r.querySelector('[data-mod$="|nouveaux"]') && r.querySelector('[data-mod$="|premier"]')), 'le résumé se met à jour sans effacer les cases « nouveaux inscrits » et « une seule fois »');
  await clic(B, '#tar-enregistrer', 1500);
  const T = JSON.parse(B.db.Pension_parametres.Valeur[B.db.Pension_parametres.Cle.indexOf('tarifs')]);
  const M = T.modules[k0];
  verifier(T.modules.length === k0 + 1 && M.nom === 'Sortie ski' && M.montant === 45 && JSON.stringify(M.trimestres) === '[1]', 'module enregistré dans Pension_parametres');
  const calc = id => JSON.parse(J(`JSON.stringify(calculPension(S.eleves.find(e => e.id === ${id})).lignes.map(l => [l.modules[${JSON.stringify(M.id)}] || 0, l.total]))`));
  const e1 = B.S.eleves.find(e => e.quelle_est_la_classe_de_l_inscription === cl && e.quel_est_le_regime_de_l_eleve), e2 = B.S.eleves.find(e => e.quelle_est_la_classe_de_l_inscription !== cl);
  const c1 = calc(e1.id), c2 = calc(e2.id);
  verifier(c1[0][0] === 0 && c1[1][0] === 45 && c1[2][0] === 0 && c2.every(([m]) => m === 0), 'pension : 45 € au T2 pour la classe choisie seulement', JSON.stringify([c1, c2]));
  B.ouvrir('pension'); await sleep(900);
  verifier(/Autres frais/.test(B.T('#vue thead')), 'Pensions : colonne « Autres frais »');
  B.S.ongletTarifs = T.modules ? B.S.ongletTarifs : 'tarifs'; B.ouvrir('tarifs'); await sleep(400);
  const nm2 = B.d.querySelector(`[data-k="modules.${k0}.nom"]`); nm2.value = 'Séjour neige'; ev(B, nm2, 'input'); await clic(B, '#tar-enregistrer', 1500);
  verifier(J(`nomModule(S.tarifs.modules[${k0}].id)`) === 'Séjour neige', 'module renommé : la pension affiche le nouveau nom');
  B.ouvrir('tarifs'); await sleep(400); await clic(B, `[data-mod-suppr="${k0}"]`, 300); await clic(B, `[data-mod-suppr="${k0}"]`, 300); await clic(B, '#tar-enregistrer', 1500);
  verifier(Number(J('S.tarifs.modules.length')) === k0 && calc(e1.id).every(([m]) => m === 0), 'module supprimé (après confirmation) : plus rien dans la pension');
  verifier(![A, B].some(E => exceptions(E).length) && !rejets.length, 'aucune erreur', [A, B].flatMap(exceptions).map(x => x.msg).join(' | '));
  console.log(`\n=== ${ok} vérifications réussies, ${ko} en échec · rejets non rattrapés : ${rejets.length}`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.log('ÉCHEC', e.stack); process.exit(1); });
