// Banc alpha 0.60 : élève intégré depuis FREGATA, adresse des responsables, référentiel des régimes, effectifs d'octobre, navigation, aide
const fs = require('fs'), path = require('path'), { creer, sleep, rejets } = require('./banc.js');
const { js, html, fregata: FREGATA } = require('./fichiers.js');
const { dbNeutre, SOURCE_NEUTRE } = require('./neutre_db.js');
const deposer = (E, sel, chemin, nom) => { const inp = E.d.querySelector(sel); const buf = fs.readFileSync(chemin), f = { name: nom, size: buf.length, type: '', arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), text: async () => buf.toString('utf8') }; Object.defineProperty(inp, 'files', { value: [f], configurable: true }); E.ev(inp, 'change'); };
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 400) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
const clic = async (E, sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
const ev = (E, el, type = 'change') => el.dispatchEvent(new E.w.Event(type, { bubbles: true }));
let A; const I = s => A.w.__W.evalInterne(s);
(async () => {
  A = creer({ js, html }); await A.demarrer(); await sleep(500);

  titre('Point 1 · élève présent dans FREGATA sans dossier Démarches Simplifiées');
  A.ouvrir('fregata'); await sleep(200); deposer(A, '#f-fichier', FREGATA, 'Apprenants.csv'); await sleep(2500);
  A.S.fStatut = 'tout'; A.ouvrir('fregata'); await sleep(400);
  const bouton = A.d.querySelector('[data-act="integrer"]');
  verifier(!!bouton, 'bouton « Intégrer l’élève » sur l’écart « Présence dans Démarches Simplifiées »');
  const avant = A.S.eleves.length, cle = bouton && bouton.dataset.cle, anomalie = A.S.anomalies.find(a => a.cle === cle), nom = anomalie && anomalie.eleve;
  await clic(A, bouton, 300);
  verifier(!!A.d.querySelector('#int-classe') && !!A.d.querySelector('#int-regime'), 'formulaire : classe et régime à confirmer');
  await clic(A, '[data-act="integrer-ok"]', 300);
  verifier(/Choisis la classe/.test(A.erreurAffichee()) || A.d.querySelector('#int-classe').value !== '', 'classe obligatoire (préremplie quand la division est connue)', A.erreurAffichee());
  if (!A.d.querySelector('#int-classe').value) A.d.querySelector('#int-classe').value = A.S.classes[0].nom;
  await clic(A, '[data-act="integrer-ok"]', 2500);
  const h = A.S.eleves.find(e => Number(e.dossier_number) < 0);
  verifier(A.S.eleves.length === avant + 1 && h && A.db.Eleves_hors_demarche && A.db.Eleves_hors_demarche.id.length === 1, `élève ajouté à la liste (${nom})`, `${avant} → ${A.S.eleves.length}`);
  verifier(h && h.nom_de_famille_de_l_eleve && h.date_de_naissance_de_l_eleve && h.quelle_est_la_classe_de_l_inscription, 'nom, date de naissance et classe repris de FREGATA (en corrections)', h && JSON.stringify({ n: h.nom_de_famille_de_l_eleve, c: h.quelle_est_la_classe_de_l_inscription }));
  A.ouvrir('fregata'); await sleep(400);
  verifier(!A.S.anomalies.some(a => a.cle === cle && a.champId === 'absentDM'), 'l’écart disparaît : l’élève est rapproché de sa ligne FREGATA');
  I(`ouvrirFiche(${h.id})`); await sleep(400);
  verifier(/Sans dossier Démarches Simplifiées/.test(A.T('#fiche')) && !/dossier n°-/.test(A.T('#fiche')), 'fiche : mention « Sans dossier Démarches Simplifiées »');
  // relecture : l'élève revient au démarrage suivant
  const B = creer({ js, html, db: JSON.parse(JSON.stringify(A.db)) }); await B.demarrer(); await sleep(600);
  verifier(B.S.eleves.some(e => e.dossier_number === h.dossier_number && e.nom_de_famille_de_l_eleve === h.nom_de_famille_de_l_eleve), 'l’élève intégré est relu à l’ouverture suivante');
  await clic(A, '#fi-retirer-hors', 200); await clic(A, '#fi-retirer-hors', 2000);
  verifier(A.S.eleves.length === avant && !A.db.Eleves_hors_demarche.id.length && !A.S.corrections.some(c => String(c.Dossier) === h.dossier_number), 'retrait d’un élève intégré par erreur : ligne et corrections supprimées');

  titre('Point 3 · adresse des responsables modifiable');
  const e1 = A.S.eleves.find(e => e.adresse_du_responsable_ou_referent_n_1 && Number(e.dossier_number) > 0);
  I(`ouvrirFiche(${e1.id})`); await sleep(300); await clic(A, '#fi-modifier', 300);
  const q = p => A.d.querySelector(`[data-adr="adresse_du_responsable_ou_referent_n_1"][data-part="${p}"]`);
  verifier(q('rue') && q('cp') && q('ville') && q('cp').value.length === 5, 'trois champs d’adresse préremplis pour le responsable 1', q('cp') && q('cp').value);
  const nbCor = A.S.corrections.length; await clic(A, '#ed-valider', 1500);
  verifier(A.S.corrections.length === nbCor, 'enregistrer sans rien changer ne crée aucune correction', `${nbCor} → ${A.S.corrections.length}`);
  await clic(A, '#fi-modifier', 300);
  q('rue').value = '12 rue des Essais'; q('cp').value = '12200'; q('ville').value = 'Villeneuve'; await clic(A, '#ed-valider', 1500);
  const e1b = A.S.eleves.find(e => e.id === e1.id), a1 = I(`JSON.stringify(adr(S.eleves.find(e => e.id === ${e1.id}).adresse_du_responsable_ou_referent_n_1))`);
  verifier(/12 rue des Essais 12200 Villeneuve/.test(a1) && JSON.parse(a1).cp === '12200' && JSON.parse(a1).depCode === '12', 'nouvelle adresse lue partout (libellé, code postal, département)', a1);
  const j = A.db.Journal_modifications, k = j.Champ.lastIndexOf('Responsable 1 : adresse');
  verifier(k >= 0 && /12 rue des Essais/.test(j.Nouvelle_valeur[k]) && !/^\{/.test(j.Nouvelle_valeur[k]), 'journal lisible (adresse en clair, pas de JSON)', k >= 0 && j.Nouvelle_valeur[k]);
  verifier(I(`adresseLignes(S.eleves.find(e => e.id === ${e1.id}).adresse_du_responsable_ou_referent_n_1)`) === '12 RUE DES ESSAIS\n12200 VILLENEUVE', 'courriers : adresse sur deux lignes');
  verifier(!!e1b, 'fiche relue');

  titre('Point 4 · référentiel des régimes');
  verifier(JSON.stringify(A.S.regimes.map(r => [r.nom, r.categorie])) === JSON.stringify([['Interne', 'interne'], ['Demi-pensionnaire', 'demi-pension'], ['Externe', 'externe'], ['Interne-externé', 'interne-externe'], ['Maître au pair', 'map']]),
    'Beauregard : les cinq régimes d’origine repris avec leur catégorie', JSON.stringify(A.S.regimes.map(r => [r.nom, r.categorie])));
  const N = dbNeutre(); const CR = 'quel_est_le_regime_de_l_eleve';
  N.Demarche_150389_champs[CR] = N.Demarche_150389_champs[CR].map((r, i) => (i % 5 === 0 ? 'Demi-pensionnaire 4 jours' : i % 5 === 1 ? 'Interne 4 nuits' : r));
  const X = creer({ js, html, db: N, source: SOURCE_NEUTRE }); await X.demarrer(); await sleep(600);
  const rx = X.S.regimes.map(r => `${r.nom}:${r.categorie}:${r.court}${r.nouveau ? '*' : ''}`);
  verifier(rx.includes('Demi-pensionnaire 4 jours:demi-pension:DP*') && rx.includes('Interne 4 nuits:interne:INT*') && X.S.regimes.every(r => r.nouveau), 'autre établissement : régimes détectés dans la démarche, catégorie devinée, marqués nouveaux', rx.join(' | '));
  X.S.adminOnglet = 'regimes'; X.ouvrir('admin'); await sleep(500);
  verifier(X.d.querySelectorAll('[data-rg-cat]').length === X.S.regimes.length && /régimes? nouveaux?/.test(X.T('#vue')), 'Administration › Régimes : un réglage par régime, alerte des nouveaux');
  const iDP = X.S.regimes.findIndex(r => r.nom === 'Demi-pensionnaire 4 jours'); const ct = X.d.querySelector(`[data-rg-court="${iDP}"]`); ct.value = 'DP4'; ev(X, ct, 'input');
  await clic(X, '#rg-enregistrer', 1500);
  verifier(!X.S.regimes.some(r => r.nouveau) && X.S.regimes.find(r => r.nom === 'Demi-pensionnaire 4 jours').court === 'DP4' && /DP4/.test(X.db.Parametres_generaux.Valeur[X.db.Parametres_generaux.Cle.indexOf('regimes')]),
    'référentiel enregistré dans Parametres_generaux (libellé court modifié)');
  X.S.ongletTarifs = 'tarifs'; X.ouvrir('tarifs'); await sleep(400);
  const facture = X.S.regimes.filter(r => !['externe', 'map'].includes(r.categorie)).map(r => r.nom);
  const lignesTar = [...X.d.querySelectorAll('#vue tbody tr td.cl')].map(td => td.textContent.trim());
  verifier(facture.every(r => lignesTar.some(l => l.startsWith(r))) && lignesTar.filter(l => /à compléter/.test(l)).length >= facture.length, `Tarifs : une ligne par régime facturé, « à compléter » (${facture.join(', ')})`, lignesTar.join(' | '));
  const champ = X.d.querySelector('[data-k="regimes.Demi-pensionnaire 4 jours.annuel"]'); champ.value = '480'; ev(X, champ, 'input');
  X.S.ongletTarifs = 'remises'; X.w.__W.evalInterne('vueTarifs()'); await sleep(300);
  const rem = X.d.querySelector('[data-k="regimes.Demi-pensionnaire 4 jours.remise"]'); rem.value = '9'; ev(X, rem, 'input');
  const st = X.d.querySelector('#vue [data-k$=".stage.0"]'); st.value = '2'; ev(X, st, 'input'); await sleep(100);
  verifier([...X.d.querySelectorAll('#vue thead th')].some(th => th.textContent.trim() === 'Remise DP4') && X.T('#vue').includes('18,00 €'), 'Remises de stage : une colonne par régime, remise calculée (2 semaines × 9 €)');
  await clic(X, '#tar-enregistrer', 1500);
  const T = JSON.parse(X.db.Pension_parametres.Valeur[X.db.Pension_parametres.Cle.indexOf('tarifs')]);
  verifier(T.regimes['Demi-pensionnaire 4 jours'].annuel === 480 && T.regimes['Demi-pensionnaire 4 jours'].remise === 9, 'tarif et remise du nouveau régime enregistrés');
  X.ouvrir('pension'); await sleep(800);
  verifier(!exceptions(X).length && /demi-pensionnaire 4 jours/i.test(X.T('#vue')), 'Pensions : effectif facturé par régime du référentiel', exceptions(X).map(x => x.msg).join(' | '));
  verifier(X.w.__W.evalInterne(`estInterne(S.eleves.find(e => e.${CR} === 'Interne 4 nuits'))`) === true, 'un régime de catégorie « interne » compte à l’internat (cahiers, plans, étude)');

  titre('Point 5 · effectifs d’octobre : années et classes ajoutées ou retirées');
  A.S.ongletStats = 'octobre'; A.ouvrir('stats'); await sleep(500);
  const anneesAvant = [...A.d.querySelectorAll('[data-oct-retirer-annee]')].map(b => b.dataset.octRetirerAnnee);
  A.d.querySelector('#oct-nouvelle-annee').value = '2015-2016'; await clic(A, '#oct-ajouter-annee', 300);
  verifier([...A.d.querySelectorAll('#vue thead th')].some(th => /^2015-2016/.test(th.textContent.trim())), 'année 2015-2016 ajoutée au tableau');
  A.d.querySelector('#oct-nouvelle-annee').value = '2015-2017'; await clic(A, '#oct-ajouter-annee', 200);
  verifier(/2019-2020/.test(A.erreurAffichee()), 'année mal écrite refusée');
  A.d.querySelector('#oct-nouvelle-classe').value = 'BTS ANCIEN 1'; await clic(A, '#oct-ajouter-classe', 300);
  const inp = A.d.querySelector('[data-oct="2015-2016"][data-cl="BTS ANCIEN 1"]'); verifier(!!inp, 'classe disparue ajoutée : une case par année passée');
  inp.value = '17'; ev(A, inp); await sleep(200);
  const aRetirer = anneesAvant[0]; await clic(A, `[data-oct-retirer-annee="${aRetirer}"]`, 200);
  if (A.d.querySelector(`[data-oct-retirer-annee="${aRetirer}"]`)) await clic(A, `[data-oct-retirer-annee="${aRetirer}"]`, 200);
  verifier(![...A.d.querySelectorAll('#vue thead th')].some(th => th.textContent.trim().startsWith(aRetirer)), `année ${aRetirer} retirée (après confirmation)`);
  await clic(A, '#oct-enregistrer', 1500);
  const O = JSON.parse(A.db.Parametres_generaux.Valeur[A.db.Parametres_generaux.Cle.indexOf('effectifs_octobre_classes')]);
  verifier(O['2015-2016'] && O['2015-2016']['BTS ANCIEN 1'] === 17 && O._masquees.includes(aRetirer) && !O[aRetirer], 'enregistré : nouvelle année, ancienne classe, année retirée', JSON.stringify({ a: O['2015-2016'], m: O._masquees }));
  const C = creer({ js, html, db: JSON.parse(JSON.stringify(A.db)) }); await C.demarrer(); await sleep(2500);
  C.S.ongletStats = 'octobre'; C.ouvrir('stats'); await sleep(500);
  verifier(!/^${aRetirer}/.test('') && ![...C.d.querySelectorAll('#vue thead th')].some(th => th.textContent.trim().startsWith(aRetirer)) && C.d.querySelector('[data-oct="2015-2016"][data-cl="BTS ANCIEN 1"]'),
    'ouverture suivante : l’année retirée ne revient pas (même avec la reprise de Beauregard), la classe ajoutée reste');
  await clic(C, '[data-oct-retirer-classe="BTS ANCIEN 1"]', 200); await clic(C, '[data-oct-retirer-classe="BTS ANCIEN 1"]', 200);
  verifier(!C.d.querySelector('[data-oct-retirer-classe="BTS ANCIEN 1"]'), 'ancienne classe retirée (après confirmation)');

  titre('Points 2 et 6 · navigation, nom de la mise à jour, aide');
  A.ouvrir('menu'); await sleep(200);
  verifier(A.d.querySelector('#barre').classList.contains('visible') && /^alpha 0\.\d+(\.\d+)?$/.test(A.T('#barre-version')) && A.T('.version-accueil') === A.T('#barre-version'), 'barre visible dès l’accueil, nom de la mise à jour dans la barre et sur l’accueil');
  const onglets = [...A.d.querySelectorAll('#barre-services button')].map(b => b.textContent.trim());
  // alpha 0.66 : la barre donne tous les espaces (Élèves, Statistiques, Tableaux de travail, puis les services), et l'Administration
  verifier(JSON.stringify(onglets) === JSON.stringify(['Élèves', 'Statistiques', 'Tableaux', 'Intendance', 'Vie scolaire', 'Secrétariat', 'Infirmerie', 'Admin']) && !A.d.querySelector('#barre [data-aller="tarifs"]'), 'barre : Accueil, un onglet par espace, Admin', onglets.join(', '));
  await clic(A, '[data-barre-service="intendance"]', 300);
  verifier(A.S.page === 'menu' && A.S.service === 'intendance' && /Tarifs/.test(A.T('#vue')), 'un onglet de service ouvre ses espaces');
  A.ouvrir('tarifs'); await sleep(300); A.ouvrir('pension'); await sleep(600);
  verifier(A.d.querySelector('[data-barre-service="intendance"]').classList.contains('actif'), 'le service de la page affichée est souligné');
  await clic(A, '#barre-retour', 400); verifier(A.S.page === 'tarifs', '« ← Retour » : page précédente (Tarifs)', A.S.page);
  await clic(A, '#barre-retour', 400); verifier(A.S.page === 'menu' && A.S.service === 'intendance', '« ← Retour » encore : accueil du service Intendance', `${A.S.page} ${A.S.service}`);
  // alpha 0.66 : l'infirmerie a son accueil comme les autres services ; les espaces généraux s'ouvrent directement
  await clic(A, '[data-barre-service="stats"]', 400); verifier(A.S.page === 'stats', 'un espace général s’ouvre directement (Statistiques)', A.S.page);
  await clic(A, '[data-barre-service="infirmerie"]', 400); verifier(A.S.page === 'menu' && A.S.service === 'infirmerie' && A.d.querySelectorAll('#vue .tuile[data-inf-onglet]').length === 4, 'l’infirmerie ouvre son accueil, avec ses quatre sous-espaces (aménagement d’épreuve au secrétariat depuis alpha 0.68)', `${A.S.page} ${A.S.service}`);
  await clic(A, '#barre-aide', 300);
  verifier(A.S.page === 'aide' && /Infirmerie/.test(A.T('#vue h2.texte-espace')) && A.d.querySelectorAll('.faq details').length >= 2, 'Aide : s’ouvre sur la FAQ du service affiché');
  await clic(A, '[data-faq="intendance"]', 200); verifier(/Où régler les tarifs/.test(A.T('#vue')), 'Aide : FAQ par service');
  verifier(!exceptions(A).length && !exceptions(X).length && !exceptions(C).length && !rejets.length, 'aucune erreur', [...exceptions(A), ...exceptions(X), ...exceptions(C)].map(x => x.msg).join(' | '));
  console.log(`\n=== ${ok} vérifications réussies, ${ko} en échec · rejets non rattrapés : ${rejets.length}`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.log('ÉCHEC', e.stack); process.exit(1); });
