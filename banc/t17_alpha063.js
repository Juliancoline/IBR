// Banc alpha 0.63 : apprentissage et vacances par classe, tableaux de travail en couleurs, dossier scolaire (gommettes, droits, raccourcis),
// modèles de documents refondus (mise en page réelle, aperçu), passe d'interface (graphiques, champs)
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const { creer, sleep, rejets } = require('./banc.js');
const { js, html, resultats: RESULTATS } = require('./fichiers.js');
const OUT = path.join(RESULTATS, 'a063'); fs.mkdirSync(OUT, { recursive: true });
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 400) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
const clic = async (E, sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
const ev = (E, el, type = 'change') => el.dispatchEvent(new E.w.Event(type, { bubbles: true }));
const saisir = (E, el, v) => { el.value = v; ev(E, el, 'input'); };
const texte = nom => { try { return execSync(`pdftotext -layout "${path.join(OUT, nom)}" -`, { encoding: 'utf8' }); } catch (e) { return ''; } };
const attendre = async (E, n, ms = 15000) => { for (let t = 0; t < ms && E.fichiers.length <= n; t += 100) await sleep(100); return E.fichiers.slice(n)[0]; };
const lignes = (db, t) => (db[t] ? db[t].id.map((_, i) => Object.fromEntries(Object.keys(db[t]).map(k => [k, db[t][k][i]]))) : []);

(async () => {
  const A = creer({ js, html, sortie: OUT }); await A.demarrer(); await sleep(500);
  const I = s => A.w.__W.evalInterne(s);
  A.S.adminOnglet = 'installation'; A.ouvrir('admin'); await sleep(150); A.d.querySelector('#adm-email').value = 'proprietaire@educagri.fr'; await clic(A, '#adm-installer', 2000);
  A.S.adminOnglet = 'utilisateurs'; A.ouvrir('admin'); await sleep(300);
  A.d.querySelector('#nv-lot').value = 'sec ; sec@educagri.fr ; Secrétariat\nint ; int@educagri.fr ; Intendance\ninf ; inf@educagri.fr ; Infirmier\nvs ; vs@educagri.fr ; Vie scolaire\nprof ; prof@educagri.fr ; Enseignant';
  await clic(A, '#nv-lot-ajouter', 600);
  verifier(!!A.db.Dossier_scolaire && ['Dossier', 'Piece', 'Service', 'Statut', 'Lien', 'Validite', 'Note', 'Donnees'].every(c => c in A.db.Dossier_scolaire), 'installation : table Dossier_scolaire créée avec ses colonnes');
  verifier('Dossier_scolaire' in A.db.Droits_profils && A.db.Droits_profils.Dossier_scolaire[A.db.Droits_profils.Profil.indexOf('Secrétariat')] === 'Modification' && A.db.Droits_profils.Dossier_scolaire[A.db.Droits_profils.Profil.indexOf('Enseignant')] === 'Aucun',
    'nouveau domaine de droits « Dossier scolaire » : Secrétariat en modification, Enseignant sans accès');

  titre('Apprentissage et vacances scolaires par classe');
  await I('chargerUneFois(chargerPension)'); await sleep(200);
  const T = A.S.tarifs, t0 = T.trimestres[0];
  const classes = A.S.classes.filter(c => c.eleves > 2);
  const iApp = A.S.classes.indexOf(classes[0]), iVac = A.S.classes.indexOf(classes[1]), cApp = classes[0].nom, cVac = classes[1].nom;
  const semNormal = I(`semainesCours(S.tarifs, S.tarifs.trimestres[0], ${JSON.stringify(cApp)}).length`);
  A.S.adminOnglet = 'classes'; A.S.classesBrouillon = null; A.ouvrir('admin'); await sleep(400);
  const enteteCl = A.T('.table-classes thead').replace(/\u00ad/g, ''); // césure conditionnelle « Appren-tissage »
  verifier(/Apprentissage/.test(enteteCl) && /Vacances scolaires/.test(enteteCl), 'Administration › Classes : colonnes « Apprentissage » et « Vacances scolaires »');
  const cb = A.d.querySelector(`[data-cl-app="${iApp}"]`); cb.checked = true; ev(A, cb); await sleep(400);
  const semaines = [...A.d.querySelectorAll('.ligne-alternance .sem.sem-lycee')];
  verifier(semaines.length > 20 && !!A.d.querySelector('.ligne-alternance .frise-legende'), `la case ouvre le calendrier d’alternance (${semaines.length} semaines au lycée)`);
  // deux semaines du premier trimestre passent en entreprise
  const deb0 = I('dmy(S.tarifs.trimestres[0].debut)'), fin0 = I('dmy(S.tarifs.trimestres[0].fin)');
  const dansT1 = semaines.filter(b => { const iso = b.dataset.alt.split('|')[1], d = new Date(`${iso}T00:00:00Z`); return d > new Date(deb0.getTime() + 7 * 864e5) && d < new Date(fin0.getTime() - 14 * 864e5); });
  await clic(A, dansT1[2], 300); await clic(A, A.d.querySelector(`[data-alt="${dansT1[3].dataset.alt}"]`), 300);
  const B = A.S.classesBrouillon[iApp];
  verifier(B.entreprise.length === 1 && A.d.querySelectorAll('.ligne-alternance .sem.sem-entreprise').length === 2, 'deux semaines voisines cliquées : une seule période en entreprise, du lundi au vendredi', JSON.stringify(B.entreprise));
  const vac = A.d.querySelector(`[data-cl-vac="${iVac}"]`); vac.checked = false; ev(A, vac); await sleep(300);
  await clic(A, '#cl-enregistrer', 1200);
  const refCl = JSON.parse(A.db.Parametres_generaux.Valeur[A.db.Parametres_generaux.Cle.indexOf('classes')]);
  const sa = refCl.find(c => c.nom === cApp), sv = refCl.find(c => c.nom === cVac);
  verifier(sa && sa.apprentissage === true && sa.entreprise.length === 1 && sv && sv.vacances === false, 'apprentissage, périodes en entreprise et vacances enregistrés dans Parametres_generaux', JSON.stringify(sa));
  const semApp = I(`semainesCours(S.tarifs, S.tarifs.trimestres[0], ${JSON.stringify(cApp)}).length`);
  verifier(semApp === semNormal - 2, `semaines au lycée du 1er trimestre : ${semNormal} → ${semApp} (deux semaines en entreprise retirées)`);
  const vacT1 = (T.vacances || []).some(v => I(`dmy(${JSON.stringify(v.du)})`) >= deb0 && I(`dmy(${JSON.stringify(v.du)})`) <= fin0);
  const semVac = I(`semainesCours(S.tarifs, S.tarifs.trimestres[0], ${JSON.stringify(cVac)}).length`), semRef = I('semainesCours(S.tarifs, S.tarifs.trimestres[0], "").length');
  verifier(!vacT1 || semVac > semRef, `classe « vacances non prises en compte » : ${semVac} semaines de calendrier au 1er trimestre contre ${semRef}`);
  const eApp = A.S.eleves.find(e => e[A.w.__W.COL.classe] === cApp && !e[A.w.__W.P.statut] && !e[A.w.__W.P.arrivee] && I(`regimeFacture(categorieRegime(${JSON.stringify(e[A.w.__W.COL.regime])}))`) && T.regimes[e[A.w.__W.COL.regime]]);
  if (eApp) {
    const c = I(`(() => { const e = S.eleves.find(x => x.id === ${eApp.id}); const c = calculPension(e); const l = c.lignes[0]; return { dues: l.dues, app: l.app, montant: l.montant, remise: l.remise, stage: l.stagePrevu, semaine: tarifSemaine(S.tarifs, e[COL.regime]), sem: l.t.semaines }; })()`);
    verifier(c.app && c.dues === semApp && c.remise === 0 && c.stage === 0, `pension d’un apprenti : ${c.dues} semaines dues (semaines au lycée), pas de remise de stage`, JSON.stringify(c));
    verifier(Math.abs(c.montant - (c.dues === c.sem ? I(`tarifTrimestre(S.tarifs, ${JSON.stringify(eApp[A.w.__W.COL.regime])}, 0)`) : Math.round(c.semaine * c.dues * 100) / 100)) < 0.02, `montant = tarif hebdomadaire × semaines au lycée (${c.montant} €)`);
  } else verifier(false, 'élève apprenti avec un régime facturé trouvé');
  A.S.ongletTarifs = 'remises'; A.S.brouillonTarifs = null; A.ouvrir('tarifs'); await sleep(500);
  verifier(!!A.d.querySelector('tr.ligne-apprentis .badge-apprentis') && /au lycée/.test(A.T('tr.ligne-apprentis')), 'Tarifs › Remises de stage : la classe en apprentissage affiche ses semaines au lycée, sans remise');

  titre('Tableaux de travail · dossiers en couleurs');
  A.S.tabDossier = ''; A.ouvrir('tableaux'); await sleep(500);
  const creer_ = A.d.querySelector('#nouveau'), gD = A.d.querySelector('.grille-dossiers'), gT = A.d.querySelector('.liste-tableaux');
  verifier(creer_ && gD && gT && (creer_.compareDocumentPosition(gD) & 4) && (gD.compareDocumentPosition(gT) & 4), 'ordre de la page : « Créer un tableau ici », puis les dossiers, puis les tableaux');
  A.d.querySelector('#dossier-nom').value = 'Sorties'; await clic(A, '#dossier-creer', 800);
  await clic(A, '.carte-dossier[data-dossier="Sorties"]', 500);
  await clic(A, '[data-dossier-couleur="#447049"]', 800);
  const confD = () => JSON.parse(lignes(A.db, 'Tableaux_travail').find(r => /"type":"dossiers"/.test(r.Config)).Config);
  verifier(confD().couleurs && confD().couleurs.Sorties === '#447049', 'couleur du dossier enregistrée avec la liste des dossiers', JSON.stringify(confD()));
  await clic(A, '#nouveau', 400);
  saisir(A, A.d.querySelector('#ed-nom'), 'Sortie ski');
  await clic(A, '[data-ed-couleur="#b34000"]', 100);
  saisir(A, A.d.querySelector('#ed-colonnes [data-champ=nom]'), 'Inscrit');
  await clic(A, '#ed-enregistrer', 1500);
  const tab = A.S.tableaux.find(x => x.nom === 'Sortie ski');
  verifier(tab && tab.couleur === '#b34000' && tab.dossier === 'Sorties', 'couleur du tableau enregistrée dans sa configuration');
  A.S.tabDossier = ''; A.ouvrir('tableaux'); await sleep(500);
  const carteD = A.d.querySelector('.carte-dossier[data-dossier="Sorties"]');
  verifier(carteD && /#447049/.test(carteD.getAttribute('style')) && /#b34000/.test(carteD.querySelector('.cd-points').innerHTML), 'carte du dossier à sa couleur, avec une pastille par tableau rangé');
  A.S.tabDossier = 'Sorties'; A.ouvrir('tableaux'); await sleep(400);
  A.d.querySelector('#dossier-nouveau-nom').value = 'Sorties et voyages'; await clic(A, '#dossier-renommer', 1200);
  verifier(confD().couleurs['Sorties et voyages'] === '#447049' && !confD().couleurs.Sorties && A.S.tableaux.find(x => x.nom === 'Sortie ski').dossier === 'Sorties et voyages', 'renommer un dossier : sa couleur et ses tableaux suivent');
  A.S.tabDossier = ''; A.S.tabQ = 'ski'; A.ouvrir('tableaux'); await sleep(400);
  verifier(A.d.querySelectorAll('.carte-tableau[data-id]').length === 1 && /Sorties et voyages/.test(A.T('.ct-dossier')) && !A.d.querySelector('.grille-dossiers'), 'recherche dans tous les dossiers : le tableau est trouvé avec son dossier');
  A.S.tabQ = ''; await I(`rangerTableau(${tab.id}, '')`);
  verifier(A.S.tableaux.find(x => x.id === tab.id).dossier === '', 'glisser-déposer : le tableau se range à la racine');

  titre('Dossier scolaire · page du secrétariat');
  A.S.service = 'secretariat'; A.ouvrir('menu'); await sleep(300);
  verifier(!!A.d.querySelector('.tuile[data-aller="dossier"]'), 'tuile « Dossier scolaire » dans le service Secrétariat');
  A.ouvrir('dossier'); await sleep(600);
  const R0 = I('refDossier()');
  verifier(A.S.page === 'dossier' && R0.type && R0.pieces.length === 14 && /Liste type de pièces/.test(A.T('#vue')), 'liste type proposée (14 pièces en 5 rubriques, attestation JDC depuis alpha 0.68), signalée tant qu’elle n’est pas enregistrée');
  const nbClasses = new Set(A.S.eleves.filter(e => !e[A.w.__W.P.statut]).map(e => e[A.w.__W.COL.classe]).filter(Boolean)).size;
  verifier(A.d.querySelectorAll('.intercalaire').length === nbClasses + 1 && A.d.querySelectorAll('.fiche-ligne').length > 0 && A.d.querySelectorAll('.feuille-tete .ft-rubrique').length === 5,
    `intercalaires par classe (${nbClasses} + toutes), lignes d’élèves, en-têtes de rubrique`);
  await clic(A, '[data-dsc-mode="completer"]', 400);
  const ordre = A.S.dscOrdre, e1 = ordre[0], e2 = ordre[1];
  verifier(A.d.querySelector(`.gommette[data-dsc-e="${e1}"][data-dsc-p="identite"]`).tagName === 'BUTTON', 'mode « Compléter le dossier » : les gommettes ouvrent la saisie');
  await clic(A, `.gommette[data-dsc-e="${e1}"][data-dsc-p="identite"]`, 300);
  const pop = A.d.querySelector('#dsc-pop');
  verifier(pop && !pop.hidden && /Pièce d’identité/.test(A.T('#dsc-pop')) && pop.querySelectorAll('[data-pop-etat]').length === 6, 'fenêtre de saisie : six états, lien, date de validité, note');
  saisir(A, pop.querySelector('#pop-lien'), 'https://fichiers.numerique.gouv.fr/partage/abc');
  verifier(pop.querySelector('[data-pop-etat="recu"]').getAttribute('aria-checked') === 'true', 'coller un lien passe la pièce en « reçue »');
  pop.querySelector('#pop-validite').value = '2020-01-31'; saisir(A, pop.querySelector('#pop-note'), 'Recto seulement');
  await clic(A, '#pop-ok', 900);
  const r1 = lignes(A.db, 'Dossier_scolaire').find(r => r.Piece === 'identite');
  verifier(r1 && r1.Statut === 'recu' && r1.Service === 'secretariat' && r1.Validite === '31/01/2020' && r1.Note === 'Recto seulement' && /fichiers/.test(r1.Lien), 'pièce enregistrée : état, lien, validité, note, service de la rubrique', JSON.stringify(r1));
  const g1 = A.d.querySelector(`.gommette[data-dsc-e="${e1}"][data-dsc-p="identite"]`);
  verifier(g1 && g1.classList.contains('g-probleme') && g1.classList.contains('g-expire') && g1.classList.contains('g-note') && /expire/.test(g1.parentElement.querySelector('.g-date').className), 'pièce expirée : gommette rouge cerclée, date en rouge, marque de note');
  await clic(A, `.gommette[data-dsc-e="${e1}"][data-dsc-p="rib"]`, 300);
  saisir(A, A.d.querySelector('#pop-lien'), 'https://fichiers.numerique.gouv.fr/partage/rib1');
  A.d.querySelector('#pop-lien').dispatchEvent(new A.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await sleep(1200);
  verifier(lignes(A.db, 'Dossier_scolaire').some(r => r.Piece === 'rib' && r.Service === 'intendance') && A.S.dscPop && A.S.dscPop.eid === e2 && A.S.dscPop.pid === 'rib', 'Entrée : enregistre et ouvre la même pièce pour l’élève suivant', JSON.stringify(A.S.dscPop));
  A.d.dispatchEvent(new A.w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(100);
  verifier(A.d.querySelector('#dsc-pop').hidden, 'Échap ferme la fenêtre');
  await clic(A, '[data-dsc-mode="ouvrir"]', 400);
  const g1b = A.d.querySelector(`.gommette[data-dsc-e="${e1}"][data-dsc-p="rib"]`);
  verifier(g1b.tagName === 'A' && g1b.target === '_blank' && /rib1/.test(g1b.href), 'mode « Ouvrir les documents » : la gommette est un lien vers le document');
  await clic(A, `[data-dsc-annexes="${e1}"]`, 300);
  A.d.querySelector('#ann-nom').value = 'Jugement de garde'; A.d.querySelector('#ann-lien').value = 'https://fichiers.numerique.gouv.fr/partage/jug'; await clic(A, '#ann-ajouter', 900);
  const an = lignes(A.db, 'Dossier_scolaire').find(r => /^annexe:/.test(r.Piece));
  verifier(an && an.Libelle === 'Jugement de garde' && /1/.test(A.T(`[data-dsc-annexes="${e1}"]`)), 'pièce annexe ajoutée (trombone de la ligne)');
  const tiroir = () => A.d.querySelector('#dsc-annexes');
  verifier(tiroir() && !tiroir().hidden && /Jugement de garde/.test(A.T('#dsc-annexes')) && A.d.querySelector('#ann-nom').value === '' && !!A.d.querySelector(`.fiche-ligne.annexes-ouvertes[data-dsc-ligne="${e1}"]`),
    'pièces annexes : le panneau reste ouvert après l’ajout, formulaire vidé, ligne de l’élève repérée');
  // alpha 0.73.3 (relecture du lot 4) : un jugement reste au secrétariat (et à la vie scolaire depuis la 0.73.4) ; un PAP au secrétariat ou à l'infirmerie (docs/DECISIONS.md, 3 décembre 2026)
  const optsAnn = () => Object.fromEntries([...A.d.querySelectorAll('#ann-service option')].map(o => [o.value, !o.disabled]));
  await saisir(A, A.d.querySelector('#ann-nom'), 'Jugement de garde'); const optJug = optsAnn(); await saisir(A, A.d.querySelector('#ann-nom'), 'PAP'); const optPap = optsAnn();
  const nAnn = lignes(A.db, 'Dossier_scolaire').length; A.d.querySelector('#ann-service').value = 'viesco'; await clic(A, '#ann-ajouter', 600);
  verifier(Object.entries(optJug).every(([k, v]) => v === (k === 'secretariat' || k === 'viesco')) && optPap.infirmerie && optPap.secretariat && !optPap.viesco && !optPap.intendance && !A.d.querySelector('#ann-erreur').hidden && lignes(A.db, 'Dossier_scolaire').length === nAnn,
    'pièces annexes : un jugement n’est proposé qu’au secrétariat et à la vie scolaire (alpha 0.73.4), un PAP au secrétariat et à l’infirmerie ; un PAP pour la vie scolaire est refusé', JSON.stringify([optJug, optPap]));
  await saisir(A, A.d.querySelector('#ann-nom'), '');
  saisir(A, A.d.querySelector('#ann-nom'), 'Notification MDPH'); A.d.querySelector('#ann-lien').value = 'https://fichiers.numerique.gouv.fr/partage/mdph'; saisir(A, A.d.querySelector('#ann-note'), 'valable 3 ans');
  A.d.querySelector('#ann-note').dispatchEvent(new A.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await sleep(900);
  const anx = () => lignes(A.db, 'Dossier_scolaire').filter(r => /^annexe:/.test(r.Piece));
  verifier(anx().length === 2 && anx().some(r => r.Libelle === 'Notification MDPH' && r.Note === 'valable 3 ans') && /2/.test(A.T(`[data-dsc-annexes="${e1}"]`)), 'pièces annexes : deuxième ajout à la suite (Entrée), avec sa note');
  saisir(A, A.d.querySelector('#ann-lien'), 'pas un lien'); await clic(A, '#ann-ajouter', 300);
  verifier(!A.d.querySelector('#ann-erreur').hidden && anx().length === 2, 'pièces annexes : un lien invalide est refusé avec un message');
  saisir(A, A.d.querySelector('#ann-lien'), ''); saisir(A, A.d.querySelector('#ann-nom'), 'brouillon');
  A.d.querySelector('.page-dossier h1').click(); await sleep(200);
  verifier(!tiroir().hidden, 'pièces annexes : un clic à côté ne ferme pas le panneau pendant une saisie');
  saisir(A, A.d.querySelector('#ann-nom'), '');
  const mdph = anx().find(r => r.Libelle === 'Notification MDPH');
  await clic(A, `[data-annexe-modifier="${mdph.id}"]`, 200);
  verifier(A.d.querySelector('#ann-nom').value === 'Notification MDPH' && /Modifier/.test(A.T('#ann-form h3')), 'pièces annexes : « Modifier » remplit le formulaire');
  saisir(A, A.d.querySelector('#ann-nom'), 'Notification MDPH 2026'); await clic(A, '#ann-ajouter', 900);
  verifier(anx().length === 2 && anx().some(r => r.id === mdph.id && r.Libelle === 'Notification MDPH 2026'), 'pièces annexes : modification enregistrée sur la même ligne');
  await clic(A, `[data-annexe-suppr="${mdph.id}"]`, 200);
  verifier(anx().length === 2 && !!A.d.querySelector('[data-annexe-oui]'), 'pièces annexes : « Retirer » demande confirmation');
  await clic(A, '[data-annexe-oui]', 900);
  verifier(anx().length === 1 && !tiroir().hidden && /1/.test(A.T(`[data-dsc-annexes="${e1}"]`)), 'pièces annexes : retrait confirmé, panneau toujours ouvert');
  A.d.dispatchEvent(new A.w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(100);
  verifier(tiroir().hidden && !A.d.querySelector('.fiche-ligne.annexes-ouvertes'), 'pièces annexes : Échap ferme le panneau');
  verifier(!/#fffdf7|#fbf7ec|kraft|--papier/.test(html), 'dossier scolaire : plus de thème papier, mêmes couleurs que le reste du widget');
  let n = A.fichiers.length; await clic(A, '#dsc-pdf', 1200); const fp = await attendre(A, n);
  verifier(fp && /pièces manquantes/i.test(texte(fp.nom)) && /Livret de famille/.test(texte(fp.nom)), 'PDF des pièces manquantes, classe par classe', fp && fp.nom);
  n = A.fichiers.length; await clic(A, '#dsc-csv', 300);
  verifier(A.fichiers.length > n && A.fichiers[A.fichiers.length - 1].type === 'csv', 'export CSV du dossier de la classe');

  titre('Dossier scolaire · pièces et rubriques');
  A.S.dscVue = 'reglages'; A.S.dscBrouillon = null; A.ouvrir('dossier'); await sleep(500);
  const iCot = A.S.dscBrouillon.pieces.findIndex(p => p.id === 'cotisation');
  saisir(A, A.d.querySelector(`[data-dscp="${iCot}|nom"]`), 'Cotisation ALESA');
  await clic(A, `[data-dscp-cond="${iCot}|vehicule"]`, 400);
  await clic(A, '[data-dscp-ajouter="sec"]', 400);
  const iNv = A.S.dscBrouillon.pieces.length - 1; saisir(A, A.d.querySelector(`[data-dscp="${iNv}|nom"]`), 'Contrat d’apprentissage'); await clic(A, `[data-dscp-cond="${iNv}|apprenti"]`, 400);
  await clic(A, '#dscr-enregistrer', 1200);
  const ref = lignes(A.db, 'Dossier_scolaire').find(r => r.Dossier === '_referentiel'), refJ = ref && JSON.parse(ref.Donnees);
  verifier(ref && ref.Service === '' && refJ.pieces.some(p => p.nom === 'Cotisation ALESA' && p.conditions.includes('vehicule')) && refJ.pieces.some(p => p.nom === 'Contrat d’apprentissage' && p.conditions.includes('apprenti')),
    'liste des pièces enregistrée dans la table (ligne « _referentiel », lisible par tous)');
  const nonVeh = A.S.eleves.find(e => !e[A.w.__W.P.statut] && A.w.__W.evalInterne(`bool(S.eleves.find(x => x.id === ${e.id})[COL.vehicule])`) !== true);
  const etNC = I(`(() => { const e = S.eleves.find(x => x.id === ${nonVeh.id}), p = refDossier().pieces.find(x => x.id === 'cotisation'); return etatPiece(e, p); })()`);
  verifier(etNC.statut === 'nc' && etNC.auto, 'élève non véhiculé : la cotisation devient « non concerné » par la règle de la pièce');
  const apprenti = A.S.eleves.find(e => e[A.w.__W.COL.classe] === cApp && !e[A.w.__W.P.statut]);
  verifier(I(`(() => { const R = refDossier(), p = R.pieces.find(x => x.nom === 'Contrat d’apprentissage'); return pieceConcerne(p, S.eleves.find(x => x.id === ${apprenti.id})) && !pieceConcerne(p, S.eleves.find(x => x.id === ${nonVeh.id} && x[COL.classe] !== ${JSON.stringify(cApp)}) || { [COL.classe]: 'autre' }); })()`),
    'condition « apprentis » : la pièce concerne les élèves des classes en apprentissage');

  titre('Dossier scolaire · pièces déjà saisies (pensions, infirmerie)');
  const e3 = A.S.eleves.find(x => x.id === ordre[3]), d3 = String(e3[A.w.__W.COL.dossier]);
  await I(`(async () => { await assurerTableIntendance(); await appliquerActions([['AddRecord', T_INT, null, { Dossier: '${d3}', Mandat: 'OK', Lien_mandat: 'https://fichiers.numerique.gouv.fr/ancien/mandat' }]]);
    await assurerTablesCandInf(); await appliquerActions([['AddRecord', T_SANTE, null, { Dossier: '${d3}', Donnees: JSON.stringify({ docs: { hopital: 'https://fichiers.numerique.gouv.fr/ancien/hopital' } }) }]]);
    await chargerIntendance(); await chargerCandidatures(); return 1; })()`);
  const anc = I(`(() => { const e = S.eleves.find(x => x.id === ${e3.id}), R = refDossier(); return ['mandat', 'hopital'].map(k => etatPiece(e, R.pieces.find(p => p.id === k))); })()`);
  verifier(anc.every(s => s.ancienne && /ancien/.test(s.lien) && s.statut === 'recu'), 'avant rangement : les anciennes saisies s’affichent déjà (lien et état)');
  A.S.dscVue = 'dossiers'; A.ouvrir('dossier'); await sleep(500);
  verifier(!!A.d.querySelector('#dsc-reprendre'), 'bandeau : pièces saisies avant l’alpha 0.63 à ranger dans le dossier');
  await clic(A, '#dsc-reprendre', 1500);
  const repr = lignes(A.db, 'Dossier_scolaire').filter(r => r.Dossier === d3 && ['mandat', 'hopital'].includes(r.Piece));
  verifier(repr.length === 2 && repr.every(r => /ancien/.test(r.Lien)) && repr.find(r => r.Piece === 'hopital').Service === 'infirmerie' && !A.d.querySelector('#dsc-reprendre'), 'rangement : les pièces passent dans Dossier_scolaire, avec le service de leur rubrique');

  titre('Raccourcis dans les services');
  A.S.pLot = 'tous'; A.S.pVue = 'fact'; A.ouvrir('pension'); await sleep(900);
  const bande = A.d.querySelector('td.tiers .bande-dossier');
  verifier(bande && bande.querySelectorAll('.gommette').length >= 2 && /Engagement|RIB/.test(bande.textContent), 'Pensions : gommettes des pièces de l’intendance sous le tiers payeur');
  A.S.pOuvert = null; const bd = A.d.querySelector('[data-detail]'); if (bd) { await clic(A, bd, 700); }
  verifier(/Pièces du dossier scolaire/.test(A.T('#vue')) && !!A.d.querySelector('.pieces-liste [data-dsc-modifier]'), 'Pensions › Détail : pièces de l’intendance avec « Modifier »');
  A.w.__W.evalInterne(`ouvrirFiche(${e1}, 'vie')`); await sleep(600);
  verifier(/Pièces du dossier scolaire/.test(A.T('#fiche')) && /Assurance scolaire/.test(A.T('#fiche')), 'Fiche élève › Vie scolaire : assurance scolaire, carte grise… en raccourci');
  A.w.__W.evalInterne(`ouvrirFiche(${e1}, 'dossier')`); await sleep(600);
  verifier(!!A.d.querySelector('[data-onglet="dossier"][aria-selected="true"]') && !!A.d.querySelector('#fiche .anneau-dsc') && /Jugement de garde/.test(A.T('#fiche')), 'Fiche élève › Dossier scolaire : toutes les pièces, avancement et pièces annexes');
  await clic(A, '#fiche [data-dsc-voir]', 700);
  verifier(A.S.page === 'dossier' && A.S.dscFocus === e1 && !!A.d.querySelector(`.fiche-ligne.focus[data-dsc-ligne="${e1}"]`), '« Voir avec sa classe » ouvre le dossier scolaire sur la ligne de l’élève');

  titre('Modèles de documents · mise en page réelle et aperçu');
  A.S.modOuvert = null; A.S.modOnglet = 'documents'; A.S.modBrouillon = null; A.ouvrir('modeles'); await sleep(600);
  verifier(A.S.modOuvert === 'statistiques' && A.d.querySelectorAll('.mod-liste .mod-item').length >= 36 && !!A.d.querySelector('#mod-pages') && !!A.d.querySelector('[data-seg="parPage"]') && !!A.d.querySelector('[data-seg="colonnes"]'),
    'page à deux volets : liste des documents, réglages (éléments par page, colonnes…) et aperçu');
  verifier(A.d.querySelector('#mod-enregistrer').disabled, 'rien à enregistrer tant qu’aucun réglage ne change');
  await clic(A, '[data-seg="parPage"] [data-v="2"]', 100); await clic(A, '[data-seg="colonnes"] [data-v="2"]', 100); await clic(A, '[data-seg="numerotation"] [data-v="total"]', 100);
  const nat = A.d.querySelector('[data-opt-liste="exclus"][value="Nationalité"]'); nat.checked = false; ev(A, nat); await sleep(100);
  verifier(!A.d.querySelector('#mod-enregistrer').disabled && /non enregistrées/.test(A.T('#mod-etat')), 'un réglage modifié active « Enregistrer le modèle »');
  await clic(A, '#mod-enregistrer', 900);
  const md = JSON.parse(lignes(A.db, 'Modeles_documents').find(r => r.Cle === 'statistiques').Donnees);
  verifier(md.parPage === '2' && md.colonnes === '2' && md.numerotation === 'total' && md.options.exclus.includes('Nationalité'), 'modèle enregistré : 2 éléments par page, deux colonnes, « Page 1 sur N », graphique décoché', JSON.stringify(md));
  const pages = async d => (await I(`pdfExemple('statistiques', ${JSON.stringify(d)})`)).pages;
  const p1 = await pages({}), p2 = await pages({ parPage: '2', colonnes: '2' }), p4 = await pages({ parPage: '4', colonnes: '2' }), pS = await pages({ parPage: 'suite' });
  verifier(p1 > p2 && p2 > p4 && pS <= p2, `éléments par page : 1 par page ${p1} pages, 2 par page ${p2}, 4 par page ${p4}, à la suite ${pS}`);
  A.S.ongletStats = 'ensemble'; A.S.statListe = null; A.ouvrir('stats'); await sleep(500); n = A.fichiers.length; await clic(A, '#stat-pdf', 1500); await attendre(A, n);
  const fs1 = A.fichiers.slice(n).find(f => f.type === 'pdf');
  const ts = fs1 ? texte(fs1.nom) : '';
  verifier(fs1 && /Page 1 sur \d+/.test(ts) && !/Nationalité/.test(ts) && /Régime/.test(ts) && fs1.pages < p1 + 6, `PDF réel des statistiques avec le modèle : « Page 1 sur ${fs1 && fs1.pages} », sans le graphique décoché`, fs1 && fs1.nom);
  const pl = await I("pdfExemple('stats-liste', {})"), pc = await I("pdfExemple('stats-liste', { coupure: 'groupe' })");
  const long = d => I(`exporterPDF({ nom: 'x', titre: 'Liste', apercu: true, paysage: false, modeleForce: ${JSON.stringify(d)}, sections: [{ entetes: ['Nom', 'Prénom'], lignes: Array.from({ length: 70 }, (_, i) => ['NOM ' + i, 'Prénom']) }] })`);
  const pN = (await long({})).pages, pE = (await long({ lignes: 'ecriture' })).pages, pG = (await long({ police: 'grande', marges: 'larges' })).pages;
  verifier(pc.pages === 3 && pl.pages < pc.pages && pE > pN && pG >= pN, `une nouvelle page à chaque classe (${pc.pages} pages) ; 70 lignes : ${pN} page(s), « pour écrire à la main » ${pE}, texte grand et marges larges ${pG}`);
  const st = I("sectionsTravail('T', ['Nom', 'Prénom'], [['C1', [['a', 'b']]], ['C2', [['c', 'd'], ['e', 'f']]]], true, { lignesVides: 2, colonnesVides: 1, titreColonnesVides: 'Signature' })");
  verifier(st.length === 2 && st[0].lignes.length === 3 && st[1].lignes.length === 4 && st[0].entetes.includes('Signature') && st[1].nouvellePage, 'tableau de travail : lignes vides par classe et colonne vide titrée « Signature »');
  const lettre = await I("lettreExemple('notification', {}, false)");
  verifier(lettre && lettre.pages === 2 && !A.S.eleves.some(e => e.id === -9999), 'aperçu d’une lettre (notification recto verso) avec un élève d’exemple, retiré ensuite');
  A.ouvrir('modeles'); await sleep(500); await clic(A, '[data-mod-ouvrir="avoir"]', 600);
  const av = await I("pdfExemple('avoir', {})");
  verifier(av && av.pages === 1 && !A.d.querySelector('[data-seg="parPage"]'), 'avoir : aperçu sur un avoir d’exemple, sans réglages de tableaux');
  await clic(A, '[data-mod-ouvrir="tableau-travail"]', 600);
  verifier(!!A.d.querySelector('[data-opt="lignesVides"]') && !!A.d.querySelector('[data-seg="opt:parClasse"]'), 'tableaux de travail : options de contenu (une classe par page, lignes et colonnes vides)');
  A.d.querySelector('#mod-q').value = 'cahier'; ev(A, A.d.querySelector('#mod-q'), 'input'); await sleep(200);
  const trouves = [...A.d.querySelectorAll('#mod-nav [data-mod-ouvrir]')].map(b => b.dataset.modOuvrir);
  verifier(trouves.length >= 6 && trouves.includes('cahier-filles') && !trouves.includes('effectifs') && !trouves.includes('statistiques'), 'recherche dans la liste des documents', trouves.join(', '));

  titre('Passe d’interface');
  const svg = I("barresGroupees([{ nom: 'BP CLPTSa ANABIOTEBIOQUAL', v: { n: 3 } }, { nom: 'BTSa ANABIOTEC 1', v: { n: 5 } }, { nom: 'CAPa OIA 2', v: { n: 1 } }], [{ cle: 'n', nom: 'Octobre', c: '#1d6fa3' }])");
  const largeurViewBox = Number(/viewBox="0 0 (\d+(?:\.\d+)?)/.exec(svg)[1]);
  verifier(/<tspan/.test(svg) && new RegExp(`max-width:${largeurViewBox}px`).test(svg) && (svg.match(/<tspan/g) || []).length >= 4, 'graphique en barres : noms de classe coupés en lignes, dessin à taille naturelle (texte non agrandi)');
  verifier(/fieldset \{ min-width: 0; \}/.test(html) && /\.grille > \* \{ min-width: 0; \}/.test(html), 'formulaires : un champ ne déborde plus de sa colonne ni de son cadre');
  const nbFaq = Number(I('Object.values(FAQ).reduce((n, [, , L]) => n + L.length, 0)'));
  verifier(nbFaq >= 55 && /Dossier scolaire/.test(I('JSON.stringify(FAQ)')) && /apprentissage/.test(I('JSON.stringify(FAQ)')) && /Éléments par page/.test(I('JSON.stringify(FAQ)')), `aide complétée (${nbFaq} questions : dossier scolaire, apprentissage, modèles)`);

  verifier(/\.statuts \{ flex-wrap: wrap;/.test(html) && /\.intercalaires \{ display: flex; flex-wrap: wrap;/.test(html), 'barres d’onglets et intercalaires du dossier : passent à la ligne au lieu de cacher les derniers onglets');
  A.S.adminOnglet = 'profils'; A.ouvrir('admin'); await sleep(500);
  const nbDom = Number(I('DOMAINES.length')), nbProf = Number(I('S.droitsProfils.length'));
  verifier(A.d.querySelectorAll('table.droits tbody tr').length === nbDom && A.d.querySelectorAll('table.droits thead th.prof-tete').length === nbProf && !!A.d.querySelector('table.droits td.dom small'),
    `Profils et droits : un domaine par ligne avec sa description (${nbDom}), un profil par colonne (${nbProf})`);
  const profDir = lignes(A.db, I('T_DRT')).find(p => p.Profil === 'Direction'), selDir = profDir && A.d.querySelector(`table.droits select[data-drt="${profDir.id}"][data-dom="Statistiques"]`);
  if (selDir) { selDir.value = 'Aucun'; ev(A, selDir); await sleep(500); }
  verifier(!!selDir && lignes(A.db, I('T_DRT')).find(p => p.Profil === 'Direction').Statistiques === 'Aucun', 'Profils et droits : le choix dans la matrice transposée est bien enregistré');
  if (selDir) { const s2 = A.d.querySelector(`table.droits select[data-drt="${profDir.id}"][data-dom="Statistiques"]`); s2.value = 'Lecture'; ev(A, s2); await sleep(400); }
  A.S.dscVue = 'dossiers'; A.S.dscClasse = ''; A.ouvrir('dossier'); await sleep(600);
  const colsDsc = (A.d.querySelector('.feuille-tete') || { style: { getPropertyValue: () => '' } }).style.getPropertyValue('--cols');
  verifier(/minmax\(80px, 80px\)/.test(colsDsc) && /minmax\(54px, 70px\)/.test(colsDsc), 'dossier scolaire : colonnes élargies selon le libellé (« Engagement » ne se coupe plus en deux)', colsDsc);

  titre('Identité Interface Beau Regard (alpha 0.65)');
  const pastilleIBR = () => A.d.documentElement.style.getPropertyValue('--pastille-ibr').trim().toUpperCase();
  A.S.service = null; A.ouvrir('menu'); await sleep(400);
  verifier(!!A.d.querySelector('#barre-logo .mono-ibr .pastille-ibr') && !!A.d.querySelector('#barre-logo .mots-ibr path') && !!A.d.querySelector('.marque-accueil .lockup-ibr') && /Facile d’utilisation · Rapide · Numérique/.test(A.T('.hero-ibr')),
    'logo vectorisé dans la barre et sur l’accueil, avec les mots de l’identité');
  verifier(pastilleIBR() === '#6A6AF4', 'accueil : pastille bleu clair', pastilleIBR());
  verifier(I('JSON.stringify(SERVICES_DEF.map(s => s[2]))') === JSON.stringify(['#B5830A', '#00877A', '#6B3D96', '#A3305A']), 'couleurs des services : ocre, turquoise, encre violette, bordeaux rosé');
  A.ouvrir('pension'); await sleep(500);
  verifier(pastilleIBR() === '#B5830A' && /#B5830A/i.test(A.d.querySelector('[data-barre-service="intendance"]').getAttribute('style')), 'intendance : pastille ocre dans le logo et dans la barre', pastilleIBR());
  A.ouvrir('dossier'); await sleep(500);
  verifier(pastilleIBR() === '#6B3D96', 'secrétariat : pastille encre violette', pastilleIBR());
  A.ouvrir('admin'); await sleep(400);
  verifier(pastilleIBR() === '#6A6AF4' && /#6A6AF4/i.test(A.d.querySelector('[data-barre-page="admin"]').getAttribute('style')), 'administration : pastille bleu clair', pastilleIBR());
  await clic(A, '#barre-logo', 400);
  verifier(A.S.page === 'menu' && !A.S.service, 'un clic sur le logo ramène à l’accueil');

  titre('Accueil de présentation, logos d’espace et de sous-espace (alpha 0.66)');
  const espacesAccueil = () => [...A.d.querySelectorAll('.espaces-ibr [data-espace]')].map(b => b.dataset.espace);
  verifier(!!A.d.querySelector('.hero-ibr .marque-accueil .lockup-ibr') && !A.d.querySelector('.bande-classes, .legende-classes') && !A.d.querySelector('#vue .tuile'),
    'accueil : logo de la charte et devise, sans le bandeau des classes ni les tuiles');
  verifier(JSON.stringify(espacesAccueil().filter(x => x !== 'infirmerie')) === JSON.stringify(['eleves', 'stats', 'tableaux', 'intendance', 'viesco', 'secretariat', 'admin']), 'accueil : une entrée par espace, avec sa pastille', espacesAccueil().join(', '));
  const nEv = Number(I('evenementsImportants().filter(v => v.le).slice(0, 3).length'));
  verifier(!!A.d.querySelector('.corps-accueil .recherche-accueil #acc-q') && !!A.d.querySelector('.recherche-modes [data-acc-mode]') && A.d.querySelectorAll('.corps-accueil .dernieres li').length === nEv && (!nEv || !!A.d.querySelector('.dernieres-tete .mono-ibr')),
    'accueil : recherche et trois dernières modifications reprises dans la charte', [!!A.d.querySelector('.corps-accueil .recherche-accueil #acc-q'), !!A.d.querySelector('.recherche-modes [data-acc-mode]'), A.d.querySelectorAll('.corps-accueil .dernieres li').length, !!A.d.querySelector('.dernieres-tete .mono-ibr')].join());
  verifier(/^GESTION DES ÉLÈVES|BEAUREGARD/.test(A.T('.hero-etab .titre-etab')) && /^Année scolaire \d{4}-\d{4}$/.test(A.T('.hero-etab .annee-scolaire')) && A.T('.pied-menu .version-accueil') === A.T('#barre-version'), 'accueil : établissement, année et version conservés');
  verifier(I('[COULEURS_ESPACE.eleves, COULEURS_ESPACE.stats, COULEURS_ESPACE.tableaux].join()') === '#CF96A5,#868696,#A3876A', 'nouvelles couleurs : vieux rose pâle (élèves), gris (statistiques), beige marron (tableaux)');
  await clic(A, '.espaces-ibr [data-espace="intendance"]', 500);
  verifier(A.S.page === 'menu' && A.S.service === 'intendance' && !!A.d.querySelector('.tete-espace .lockup-ibr') && /Intendance/.test(A.d.querySelector('.tete-espace .lockup-ibr').getAttribute('aria-label'))
    && A.d.querySelectorAll('#vue .tuile .mono-ibr').length === 2, 'accueil de l’espace Intendance : logo de l’espace et une tuile par sous-espace, avec son petit logo');
  verifier(A.d.querySelector('#barre-logo [data-espace-logo]') && A.d.querySelector('#barre-logo [data-espace-logo]').dataset.espaceLogo === 'intendance', 'barre : le logo de l’espace remplace le logo principal');
  await clic(A, '#vue .tuile[data-aller="pension"]', 700);
  const fil = () => A.d.querySelector('#vue .fil-espace');
  verifier(fil() && /intendance/.test(A.T('#vue .fil-espace .fil-nom')) && A.T('#vue .fil-espace .fil-sous') === 'pensions' && /#B5830A/i.test(fil().getAttribute('style')) && !!fil().querySelector('.mono-ibr'),
    'sous-espace Pensions : petit logo à la couleur de l’intendance', fil() ? A.T('#vue .fil-espace') : 'absent');
  await clic(A, '#vue .fil-espace [data-fil-espace]', 500);
  verifier(A.S.page === 'menu' && A.S.service === 'intendance', 'le petit logo ramène à l’accueil de l’espace');
  for (const [p, e] of [['eleves', 'eleves'], ['stats', 'stats'], ['tableaux', 'tableaux'], ['dossier', 'secretariat'], ['cahiers', 'viesco']]) {
    A.ouvrir(p); await sleep(500);
    verifier(A.d.querySelector('#barre-logo').dataset.espace === e && (p === 'eleves' && A.S.modeEleves === 'fiches' || (fil() && fil().querySelector(`[data-fil-espace="${e}"]`))), `${p} : logo de l’espace ${e} dans la barre et en tête de page`);
  }
  // L'infirmerie devient un espace comme les autres : accueil avec quatre sous-espaces, chacun sur son onglet
  I("S._droitsAvant = S.droits; S.droits = Object.assign({}, S.droits, { Infirmerie: 'Modification', Donnees_medicales: 'Modification' })"); A.S.service = null; A.ouvrir('menu'); await sleep(400);
  if (A.d.querySelector('.espaces-ibr [data-espace="infirmerie"]')) {
    await clic(A, '.espaces-ibr [data-espace="infirmerie"]', 500);
    verifier(A.S.page === 'menu' && A.S.service === 'infirmerie' && [...A.d.querySelectorAll('#vue .tuile')].map(t => t.dataset.infOnglet).join() === 'antecedents,listes,stats,carnet', 'infirmerie : accueil de l’espace avec ses sous-espaces (aménagement d’épreuve au secrétariat depuis alpha 0.68)');
    await clic(A, '#vue .tuile[data-inf-onglet="carnet"]', 600);
    verifier(A.S.page === 'infirmerie' && A.S.infOnglet === 'carnet' && A.T('#vue h1') === 'Carnet de bord' && A.T('#vue .fil-espace .fil-sous') === 'carnet de bord', 'infirmerie : la tuile « Carnet de bord » ouvre son onglet, avec son petit logo');
  } else verifier(false, 'infirmerie visible après ouverture des droits');
  I('S.droits = S._droitsAvant'); A.S.service = null; A.ouvrir('menu'); await sleep(300);
  verifier(/@font-face \{ font-family: "Albert Sans"; font-weight: 800/.test(html) && /#vue h1 \{ font-family: var\(--police-titre\)/.test(html), 'police Albert Sans chargée pour les titres');

  // (les sessions sous règles Grist viennent en dernier : le banc rattache les PDF à la dernière session créée)
  titre('Dossier scolaire · droits par service (règles Grist)');
  const W = A.w.__W, bloc = W.REGLES.find(b => b.tables.includes('Dossier_scolaire'));
  verifier(bloc && /rec\.Service/.test(bloc.regles[0][0]) && bloc.regles[1][1] === 'C U D', 'règles Grist du dossier scolaire : lecture par service (colonne Service), écriture des services concernés');
  const session = async email => { const E = creer({ js, html, db: A.db, formules: A.formules, sortie: OUT, utilisateur: { email, nom: email.split('@')[0], acces: 'editors' } }); E.activerACL(); await E.demarrer(); await sleep(600); return E; };
  const lus = async E => { const t = await E.w.grist.docApi.fetchTable('Dossier_scolaire'); return t.Service; };
  const Ei = await session('int@educagri.fr'), si = await lus(Ei);
  verifier(si.length >= 2 && si.every(s => ['intendance', ''].includes(s)), `Intendance : ne lit que les pièces de l’intendance et la liste des pièces (${si.length} lignes)`);
  Ei.ouvrir('dossier'); await sleep(300);
  verifier(Ei.S.page !== 'dossier', 'Intendance : la page Dossier scolaire n’est pas ouverte (droit « Dossier scolaire » à Aucun)');
  Ei.S.pLot = 'tous'; Ei.S.pVue = 'fact'; Ei.ouvrir('pension'); await sleep(900);
  verifier(!!Ei.d.querySelector('td.tiers .bande-dossier .gommette') && !exceptions(Ei).length, 'Intendance : raccourcis du dossier dans les pensions', JSON.stringify(exceptions(Ei).slice(0, 2)));
  const Ef = await session('inf@educagri.fr'), sf = await lus(Ef);
  verifier(sf.every(s => ['infirmerie', ''].includes(s)) && sf.includes('infirmerie'), `Infirmier : ne lit que les documents de santé (${sf.length} lignes)`);
  Ef.S.infOnglet = 'listes'; Ef.S.infFiche = null; Ef.ouvrir('infirmerie'); await sleep(800);
  verifier(!!Ef.d.querySelector('.liste-sante .bande-dossier .gommette') && /dossiers de santé incomplets/.test(Ef.T('#vue')) && !exceptions(Ef).length, 'Infirmerie › Listes : documents de santé du dossier scolaire, filtre des dossiers incomplets', JSON.stringify(exceptions(Ef).slice(0, 2)));
  const Es = await session('sec@educagri.fr'), ss = await lus(Es);
  verifier(ss.includes('infirmerie') && ss.includes('intendance') && ss.includes('secretariat'), 'Secrétariat : lit tout le dossier');
  const Ep = await session('prof@educagri.fr'), sp = await lus(Ep);
  verifier(sp.length === 1 && sp[0] === '', 'Enseignant : ne lit que la liste des pièces, aucune pièce d’élève');
  const Ev = await session('vs@educagri.fr');
  await Ev.w.__W.evalInterne(`(async () => { const e = S.eleves.find(x => x.id === ${e2}), p = refDossier().pieces.find(x => x.id === 'assurance'); await enregistrerPiece(e, p, { statut: 'recu', lien: 'https://fichiers.numerique.gouv.fr/partage/assu' }); return 1; })()`);
  await sleep(300);
  verifier(lignes(A.db, 'Dossier_scolaire').some(r => r.Piece === 'assurance' && r.Service === 'viesco') && !Ev.refus.filter(x => /Dossier_scolaire/.test(x)).length, 'Vie scolaire : complète l’assurance scolaire depuis la fiche (pièce de son service)');
  [Ei, Ef, Es, Ep, Ev].forEach(E => E.desactiverACL());

  titre('Bilan');
  const ex = exceptions(A);
  verifier(!ex.length, 'aucune exception pendant le parcours', JSON.stringify(ex.slice(0, 3)));
  await sleep(300);
  verifier(!rejets.length, 'aucune promesse rejetée sans traitement', rejets.slice(0, 2).join(' | '));
  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
