// Banc alpha 0.71 : correspondance avec le formulaire de n'importe quelle démarche (Administration › Formulaire)
// Second formulaire, construit autrement que celui de Beauregard (banc/formulaire_b.js) : propositions automatiques, sources multiples,
// correspondance des réponses, autorisations et informations ajoutées, colonnes protégées, export et import ; le formulaire habituel ne change pas.
const path = require('path');
const { creer, sleep } = require('./banc.js');
const { js, html, resultats: RESULTATS } = require('./fichiers.js');
const { dbFormulaireB, SOURCE_B, occB } = require('./formulaire_b.js');
const OUT = path.join(RESULTATS, 'a071'); require('fs').mkdirSync(OUT, { recursive: true });
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 500) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
const clic = async (E, sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
const changer = async (E, el, v, t = 300) => { if (typeof el === 'string') el = E.d.querySelector(el); if (!el) throw new Error('champ introuvable'); el.value = v; el.dispatchEvent(new E.w.Event('change', { bubbles: true })); await sleep(t); };
const saisir = async (E, el, v, t = 200) => { if (typeof el === 'string') el = E.d.querySelector(el); el.value = v; el.dispatchEvent(new E.w.Event('input', { bubbles: true })); await sleep(t); };
const touche = (E, el, key) => el.dispatchEvent(new E.w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
const lignes = (db, t) => (db[t] ? db[t].id.map((_, i) => Object.fromEntries(Object.keys(db[t]).map(k => [k, db[t][k][i]]))) : []);
const installer = async E => { E.S.adminOnglet = 'installation'; E.ouvrir('admin'); await sleep(200); E.d.querySelector('#adm-email').value = 'proprietaire@educagri.fr'; await clic(E, '#adm-installer', 2200); };
const ouvrirFormulaire = async E => { E.S.adminOnglet = 'formulaire'; E.ouvrir('admin'); await sleep(1500); };

(async () => {
  // ===================================================================
  titre('Un autre formulaire : premier démarrage');
  const A = creer({ js, html, db: dbFormulaireB(), source: SOURCE_B, sortie: OUT }); await A.demarrer(); await sleep(700);
  const I = s => A.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`));
  // alpha 0.72 : formulaire pas encore relié → premiers pas guidés (sans menu), l'administration reste ouverte
  verifier(A.S.page === 'premiers' && A.S.premiersPas && !A.erreurAffichee(), 'formulaire pas encore relié : les premiers pas guident la mise en place', A.erreurAffichee());
  await installer(A); await ouvrirFormulaire(A);
  const cols = J('S.formCols.map(c => ({ id: c.id, label: c.label, zone: c.zone, n: c.n, nature: c.nature }))'), Q = new Map(cols.map(c => [c.id, c]));
  verifier(cols.length === 121 && Q.get(occB('Prénom', 0)).zone === 'resp' && Q.get(occB('Prénom', 0)).n === 1 && Q.get(occB('Prénom', 1)).n === 2 && Q.get(occB('Prénoms')).zone === 'eleve',
    'libellés lus dans Grist ; questions répétées rangées : élève, responsable 1, responsable 2', JSON.stringify([Q.get(occB('Prénom', 0)), Q.get(occB('Prénom', 1))]));
  verifier(Q.get(occB('Date de naissance')).nature === 'date' && Q.get(occB('PAP')).nature === 'fichier' && Q.get(occB('Adresse', 0)).nature === 'adresse' && Q.get(occB('Souhaitez vous mettre en place un PAI pour votre enfant ?')).nature === 'bool',
    'nature des réponses reconnue : date, pièce jointe, adresse, case à cocher');
  verifier(/correspondances ont été proposées/.test(A.T('.fm-bandeau')), 'premier passage : les correspondances sont proposées d’elles-mêmes, à vérifier', A.T('#form-zone').slice(0, 300));
  const P = () => J('S.formBrouillon'), L = k => P().liens[k] || {};
  const est = (k, mode, labels) => { const l = L(k); return l.mode === mode && JSON.stringify((l.cols || []).map(c => Q.get(c).label)) === JSON.stringify(labels); };
  verifier(est('nom', 'premiere', ["Nom d'usage", 'Nom de naissance']) && est('prenom', 'col', ['Prénoms']) && est('civilite', 'col', ['Sexe']) && est('naissance', 'col', ['Date de naissance']),
    'élève : nom d’usage sinon de naissance, prénoms, sexe, date de naissance', JSON.stringify([L('nom'), L('prenom'), L('civilite')]));
  verifier(est('classe', 'premiere', ['Filière', 'Filière', 'Filière', 'Filière', "Dans quelle classe souhaitez-vous inscrire l'élève ?"]), 'classe : la filière choisie (quatre questions conditionnelles), sinon le niveau', JSON.stringify(L('classe')));
  verifier(est('regime', 'premiere', ["Quel régime souhaitez-vous pour l'élève ?", "Quel régime souhaitez-vous pour l'élève ?"]) && L('lv').mode === 'premiere' && L('lv').cols.length === 7, 'régime et langue vivante : variantes conditionnelles lues ensemble');
  verifier(est('inscription', 'col', ["L'élève était-il déjà inscrit dans notre lycée pour l'année 2025-2026 ?"]) && P().valeurs.inscription.true === 'Réinscription' && P().valeurs.inscription.false === 'Inscription',
    'inscription : « déjà inscrit ? » coché = réinscription (réponses traduites)', JSON.stringify(P().valeurs.inscription));
  verifier(est('classeOrigine', 'premiere', ['Dans quelle classe était-il inscrit ?', 'Dans quelle classe ?']) && est('etabOrigine', 'col', ['Dans quel établissement était-il scolarisé ?']), 'établissement et classe d’origine, y compris la question voisine sans mot-clé');
  verifier(est('r1_nom', 'premiere', ["Nom d'usage", 'Nom de naissance']) && L('r1_nom').cols.every(c => Q.get(c).n === 1) && est('r2_email', 'col', ['Adresse électronique']) && Q.get(L('r2_email').cols[0]).n === 2,
    'responsables 1 et 2 : chacun ses questions, malgré des libellés identiques');
  verifier(est('r1_civilite', 'col', ["Quel est votre lien de parenté avec l'élève ?"]) && !L('r3_nom').mode, 'civilité des responsables déduite du lien de parenté ; pas de responsable 3 dans ce formulaire');
  verifier(L('pap').mode === 'contient' && L('pap').texte === 'PAP' && Q.get(L('pap').cols[0]).label === 'Aménagements' && L('pps').mode === 'contient' && est('amenagement', 'rempli', ["Aménagements d'épreuve"]),
    'PAP et PPS lus dans la question à choix multiples ; aménagement d’épreuve : pièce jointe déposée');
  verifier(est('modePaiement', 'rempli', ['Autorisation de prélèvement']) && L('modePaiement').mode === 'rempli' && P().valeurs.modePaiement.true === 'Prélevé' && est('rib_iban', 'col', ['IBAN']), 'mode de paiement : mandat déposé = prélevé ; IBAN du premier responsable');
  verifier(est('aut9', 'col', ["Autorisez-vous l'utilisation de l'image de l'élève par l'établissement ?"]) && L('aut7').mode === 'col' && !L('aut0').mode, 'autorisations reconnues (droit à l’image, activités), les autres absentes');
  const autres = P().autres; verifier(autres.length === 2 && autres.some(a => /^La diffusion de vos coordonnées/.test(a.libelle)) && autres.some(a => /SAMU/.test(a.libelle) && a.libelle.length <= 72), 'deux autres autorisations proposées, avec un nom court', JSON.stringify(autres.map(a => a.libelle)));
  const protM = J(`colonnesProtegees('medicales', S.formBrouillon, S.formCols.map(c => c.id))`), protB = J(`colonnesProtegees('bancaires', S.formBrouillon, S.formCols.map(c => c.id))`);
  verifier(protM.includes(occB('Nom du médecin traitant')) && protM.includes(occB('Fiche d\'urgence')) && protB.includes(occB('IBAN - 2ème responsable légal')) && !protM.includes(occB('PAP')),
    'colonnes protégées proposées : médecin, urgence, IBAN du 2e responsable (pas le PAP, lisible des enseignants comme à Beauregard)');
  verifier(A.d.querySelectorAll('.fm-ligne.fm-propose').length > 30 && /✓ informations essentielles reliées/.test(A.T('.fm-synthese')), 'propositions en orange ; informations essentielles reliées');
  const r0 = J('S.source[0]');
  verifier(A.T(`[data-fm-ligne="nom"] .fm-val`) === r0[occB("Nom d'usage", 0)] && A.T(`[data-fm-ligne="r1_civilite"] .fm-val`) === 'Mme', 'aperçu : la réponse lue pour un dossier', A.T(`[data-fm-ligne="r1_civilite"] .fm-val`));
  await clic(A, '[data-fm-apercu="1"]', 300);
  verifier(/dossier 2 \/ 36/.test(A.T('.fm-apercu-nav')) && A.T(`[data-fm-ligne="civilite"] .fm-val`) === 'M', 'aperçu : dossier suivant (sexe « Masculin » compris comme M)');

  titre('Réglages à la main');
  await clic(A, '[data-fm-filtre="tout"]', 300);   // alpha 0.72 : les propositions d'abord (« À vérifier ») ; « Toutes les informations » montre le reste
  // choix d'une question : recherche, Entrée, Échap
  await clic(A, '[data-fm-montrer="diplome"]', 300); await clic(A, '[data-fm-choisir="diplome"]', 300);
  verifier(!!A.d.querySelector('.fm-picker') && A.d.activeElement === A.d.querySelector('#fm-picker-q'), 'choisir la question : liste de toutes les questions, curseur dans la recherche');
  await saisir(A, '#fm-picker-q', 'remarques');
  verifier(A.d.querySelectorAll('[data-fm-pick]').length === 1, 'la recherche filtre par les mots de la question');
  touche(A, A.d.querySelector('#fm-picker-q'), 'Enter'); await sleep(300);
  verifier(!A.d.querySelector('.fm-picker') && est('diplome', 'col', ['Remarques ou suggestions']), 'Entrée choisit la question trouvée');
  await changer(A, '[data-fm-mode="diplome"]', 'aucune');
  verifier(L('diplome').mode === 'aucune' && A.T('[data-fm-ligne="diplome"] .fm-etat') === 'pas dans ce formulaire', '« Pas dans ce formulaire » choisi à la main');
  A.w.__W.evalInterne('S.formMontrer = null; dessinerFormulaire()'); await sleep(200);
  verifier(/Diplôme obtenu/.test(A.T('[data-fm-groupe="scolarite"] .fm-absentes')), 'à l’affichage suivant, elle rejoint la ligne des informations absentes');
  // assembler
  await changer(A, '[data-fm-mode="lieuNaissance"]', 'assembler');
  await clic(A, '[data-fm-choisir="lieuNaissance"]', 300); await saisir(A, '#fm-picker-q', 'code postal'); touche(A, A.d.querySelector('#fm-picker-q'), 'Enter'); await sleep(300);
  verifier(L('lieuNaissance').mode === 'assembler' && L('lieuNaissance').cols.length === 2 && A.T('[data-fm-ligne="lieuNaissance"] .fm-val') === 'Testville 34999', 'plusieurs questions mises bout à bout : « Testville 34999 »', A.T('[data-fm-ligne="lieuNaissance"] .fm-val'));
  // valeur fixe et déposant
  await clic(A, '[data-fm-montrer="vehicule"]', 300);
  verifier(A.d.activeElement === A.d.querySelector('[data-fm-choisir="vehicule"]'), 'une information absente se déplie d’un clic, le curseur sur « choisir la question »');
  await changer(A, '[data-fm-mode="vehicule"]', 'fixe'); await changer(A, '[data-fm-valeur="vehicule"]', 'false');
  verifier(L('vehicule').mode === 'fixe' && L('vehicule').valeur === false && A.T('[data-fm-ligne="vehicule"] .fm-val') === 'Non', 'valeur fixe : « Non » pour tous les dossiers');
  await changer(A, '[data-fm-mode="r1_email"]', 'deposant');
  verifier(L('r1_email').mode === 'deposant' && L('r1_email').champ === 'email' && A.T('[data-fm-ligne="r1_email"] .fm-val') === 'parent1.1@exemple.fr', 'courriel du responsable 1 lu chez le déposant du dossier', A.T('[data-fm-ligne="r1_email"] .fm-val'));
  // correspondance des réponses
  await clic(A, '[data-fm-voir-rep="inscription"]', 300);
  const repSel = A.d.querySelector('[data-fm-rep="inscription|true"]');
  verifier(!!repSel && repSel.value === 'Réinscription' && /cochée \/ oui/.test(A.T('.fm-reponses')), 'réponses : chaque réponse trouvée, comprise comme…, traduite en…');
  // information ajoutée depuis les questions non utilisées (alpha 0.72 : médecin traitant et association sportive sont des informations du widget ; ✕ les libère)
  await clic(A, '[data-fm-enlever="medecin"]', 300); await clic(A, '[data-fm-enlever="assoSportive"]', 300);
  await clic(A, `[data-fm-info-sugg="${occB('Nom du médecin traitant')}"]`, 300);
  await clic(A, `[data-fm-info-sugg="${occB("Souhaitez-vous adhérer à l'association sportive ?")}"]`, 300);
  const libres = P().libres;
  verifier(libres.length === 2 && libres[0].groupe === 'sante' && libres[1].groupe === 'eleve', 'questions non utilisées : deviennent des informations affichées (le médecin traitant va dans la santé)', JSON.stringify(libres));
  await clic(A, `[data-fm-aut-sugg="${occB("Je souhaite adhérer à l'APE")}"]`, 300);
  verifier(P().autres.length === 3, '« + autorisation » depuis une case à cocher non utilisée');
  await clic(A, `[data-fm-aut-suppr="${P().autres[2].id}"]`, 300);
  verifier(P().autres.length === 2, 'une autorisation ajoutée se retire');
  // essentielle obligatoire
  for (const c of [...L('nom').cols]) await clic(A, `[data-fm-retirer="nom|${c}"]`, 200);   // alpha 0.72 : une essentielle n'a pas « pas dans ce formulaire » ; ✕ retire ses questions
  await clic(A, '#fm-enregistrer', 500);
  verifier(/Relie d’abord « Nom de l’élève »/.test(A.erreurAffichee()) && !lignes(A.db, 'Parametres_generaux').some(r => r.Cle === 'formulaire'), 'une information essentielle sans question : enregistrement refusé');
  await changer(A, '[data-fm-mode="nom"]', 'premiere'); await clic(A, '[data-fm-choisir="nom"]', 200); await saisir(A, '#fm-picker-q', "nom d usage"); touche(A, A.d.querySelector('#fm-picker-q'), 'Enter'); await sleep(200);
  await clic(A, '[data-fm-choisir="nom"]', 200); await saisir(A, '#fm-picker-q', 'nom de naissance'); touche(A, A.d.querySelector('#fm-picker-q'), 'Enter'); await sleep(200);
  verifier(est('nom', 'premiere', ["Nom d'usage", 'Nom de naissance']), 'nom relié de nouveau (première réponse remplie parmi deux questions)', JSON.stringify(L('nom')));

  titre('Enregistrement : le widget lit ce formulaire');
  await clic(A, '#fm-enregistrer', 1200);
  const sauve = lignes(A.db, 'Parametres_generaux').find(r => r.Cle === 'formulaire');
  verifier(sauve && JSON.parse(sauve.Valeur).liens.classe.mode === 'premiere' && !/propose/.test(sauve.Valeur) && /enregistrée/.test(A.T('#etat')), 'correspondance enregistrée dans Parametres_generaux (clé « formulaire »)');
  const E = J('S.eleves.map(e => ({ d: String(e[COL.dossier]), nom: e[COL.nom], classe: e[COL.classe], civ: e[COL.civilite], ins: e[COL.inscription], reg: e[COL.regime], lv: e[COL.lv], pap: e[COL.pap], mode: e[COL.modePaiement], r1c: e[RESP(1).civilite], r1p: e[RESP(1).prenom], r2n: e[RESP(2).nom], veh: e[COL.vehicule], med: e._info_' + P().libres[0].id + ' }))');
  const D = i => E.find(e => e.d === String(900000 + i));
  verifier(D(1).nom === 'BLANC' && D(5).nom === 'FABRE' && D(0).civ === 'Mme' && D(1).civ === 'M', 'nom (d’usage, sinon de naissance) et civilité de chaque élève', JSON.stringify([D(1), D(5).nom]));
  verifier(D(1).classe === "1ère STAV - Sciences et Technologies de l'Agronomie et du Vivant" && D(4).classe === '4ème' && D(3).classe === 'BTSA ACSE 1ère année', 'classe : la filière, ou le niveau quand il n’y a pas de filière', JSON.stringify([D(1).classe, D(4).classe]));
  verifier(D(1).ins === 'Réinscription' && D(0).ins === 'Inscription' && D(3).reg === 'Interne' && D(1).reg === 'Demi-pensionnaire', 'inscription traduite ; régime lu dans la bonne variante (BTSA)', JSON.stringify([D(1).ins, D(0).ins, D(3).reg]));
  verifier(D(1).lv === 'Espagnol' && D(3).lv === 'Anglais' && D(1).pap === true && D(0).pap === false && D(0).mode === 'Prélevé' && D(3).mode === 'Facturé', 'langue vivante, PAP (choix multiple), mode de paiement (mandat déposé)', JSON.stringify([D(1).lv, D(3).lv, D(1).pap, D(0).mode, D(3).mode]));
  verifier(D(0).r1c === 'Mme' && D(3).r1c === 'M' && D(4).r2n == null && D(0).r2n === 'ARNAUD' && D(0).veh === false && D(0).med === 'Dr ESSAI', 'responsables (civilité par le lien, responsable 2 absent quand il n’y en a qu’un), valeur fixe, information ajoutée');
  const etats = J('S.colonnesSource.filter(c => ["nom","prenom","classe","dossier"].includes(c.cle)).map(c => c.etat)');
  verifier(etats.every(x => x === 'choisie' || x === 'trouvée'), 'les informations essentielles sont reliées', etats);
  // vie scolaire : seulement les autorisations de ce formulaire, plus celles ajoutées
  const auts = J('AUTS.map(a => a.long)');
  verifier(auts.length === 5 && auts.includes('Activités et sorties des associations du lycée') && auts.some(a => /^La diffusion de vos coordonnées/.test(a)) && auts.includes('Élève véhiculé'), 'autorisations : celles du formulaire (2), les ajoutées (2) et « véhiculé » (valeur fixe)', JSON.stringify(auts));
  A.ouvrir('autorisations'); await sleep(800);
  const tuiles = [...A.d.querySelectorAll('[data-aliste]')].map(b => b.textContent.replace(/\s+/g, ' ').trim());
  verifier(tuiles.some(t => /^La diffusion de vos coordonnées…\s*12\s*ont refusé/.test(t)), 'récapitulatif : une tuile par autorisation ajoutée, avec les refus comptés (12 sur 36)', JSON.stringify(tuiles));
  verifier(!tuiles.some(t => /Présent dès 8h|Repas mercredi/.test(t)), 'les autorisations absentes du formulaire ne font plus de tuiles vides');
  // fiche de l'élève
  I(`ouvrirFiche(S.eleves.find(e => String(e[COL.dossier]) === '900000').id, 'familles')`); await sleep(700);
  verifier(/parent1\.0@exemple\.fr/.test(A.T('#fiche')) && /Mère|Mme/.test(A.T('#fiche')), 'fiche › Familles : responsables lus dans ce formulaire', A.T('#fiche').slice(0, 300));
  I(`S.onglet = 'besoins'; afficherFiche()`); await sleep(300);
  verifier(/Autres réponses du formulaire/.test(A.T('#fiche')) && /Dr ESSAI/.test(A.T('#fiche')), 'fiche › Besoins particuliers : le médecin traitant (information ajoutée, santé)');
  // règles Grist : les colonnes protégées sont celles de ce formulaire
  const prots = J('REGLES.filter(b => b.protege).map(b => [b.protege, b.colonnes])'), m = prots.find(x => x[0] === 'medicales')[1], b = prots.find(x => x[0] === 'bancaires')[1];
  verifier(m.includes(occB('Nom du médecin traitant')) && b.includes(occB('IBAN')) && b.includes(occB('Autorisation de prélèvement')) && !b.includes('piece_a_joindre_rib_du_garant_financier_iban'), 'règles de colonnes de Grist : les colonnes médicales et bancaires de ce formulaire', JSON.stringify(b));
  A.S.adminOnglet = 'regles'; A.ouvrir('admin'); await sleep(800);
  verifier(A.T('#vue').includes(occB('Nom du médecin traitant')), 'onglet Règles Grist : liste à jour des colonnes à protéger');
  // tableaux de travail et publipostage : l'information ajoutée (hors santé)
  const sources = J('SOURCES.filter(s => s.libre).map(s => s.label)');
  verifier(sources.length === 1 && /association sportive/.test(sources[0]), 'tableaux de travail : l’information ajoutée (pas celle de santé)', JSON.stringify(sources));
  verifier(J('champsDynamiques().filter(c => c.k.startsWith("info:")).length') === 1, 'publipostage : l’information ajoutée, sans celle de santé');
  // statistiques
  A.ouvrir('stats'); await sleep(800);
  verifier(/Filles/.test(A.T('#vue')) && /Garçons/.test(A.T('#vue')), 'statistiques : filles et garçons d’après le sexe déclaré');

  titre('Export et import d’un document à l’autre');
  I('window.__exp = null; telechargerTexte = (n, t) => { window.__exp = [n, t]; }');
  await ouvrirFormulaire(A); await clic(A, '#fm-exporter', 300);
  const [nomExp, texteExp] = J('window.__exp'); const exp = JSON.parse(texteExp);
  verifier(nomExp === 'formulaire_demarche_163568.json' && exp.format === 'ibr-formulaire' && exp.liens.nom.questions[0].label === "Nom d'usage" && exp.liens.r2_prenom.questions[0].occ === 2, 'export : chaque question décrite par son libellé et son rang (libellés répétés)', JSON.stringify(exp.liens.r2_prenom));
  // autre document, même formulaire, colonnes nommées autrement par la synchronisation
  const db2 = dbFormulaireB(12), ch = db2[SOURCE_B], meta = db2._grist_Tables_column, ren = c => `x_${c}`, fixes = ['id', 'manualSort', 'dossier_number'];
  Object.keys(ch).filter(k => !fixes.includes(k)).forEach(k => { ch[ren(k)] = ch[k]; delete ch[k]; });
  meta.colId = meta.colId.map((c, i) => (meta.parentId[i] === 1 && !fixes.includes(c) ? ren(c) : c));
  const B = creer({ js, html, db: db2, source: SOURCE_B, sortie: OUT }); await B.demarrer(); await sleep(600); await installer(B); await ouvrirFormulaire(B);
  const IB = s => B.w.__W.evalInterne(s), JB = s => JSON.parse(IB(`JSON.stringify(${s})`));
  IB(`importerFormulaire(${JSON.stringify(texteExp)})`); await sleep(500);
  const PB = JB('S.formBrouillon'), QB = new Map(JB('S.formCols.map(c => [c.id, c.label])'));
  verifier(PB.liens.nom.cols.map(c => QB.get(c)).join('|') === "Nom d'usage|Nom de naissance" && PB.liens.r2_prenom.cols.length === 1 && JB(`S.formCols.find(c => c.id === ${JSON.stringify(PB.liens.r2_prenom.cols[0])}).n`) === 2,
    'import : questions retrouvées par leur libellé et leur rang malgré d’autres noms de colonnes', JSON.stringify(PB.liens.r2_prenom));
  verifier(PB.autres.length === 2 && PB.libres.length === 2 && /importée/.test(B.T('#etat')), 'autorisations et informations ajoutées reprises ; à vérifier puis enregistrer');
  await clic(B, '#fm-enregistrer', 1200);
  verifier(JB('S.eleves.filter(e => e[COL.classe]).length') === 12 && JB('S.eleves[1][COL.classe]') === "1ère STAV - Sciences et Technologies de l'Agronomie et du Vivant", 'le second document lit ses dossiers avec la correspondance importée');
  IB(`importerFormulaire('{"pas":"bon"}')`); await sleep(200);
  verifier(/n’est pas une correspondance/.test(B.erreurAffichee()), 'un fichier qui n’est pas une correspondance est refusé');

  titre('Ouverture suivante, profils');
  const C = creer({ js, html, db: A.db, formules: A.formules, source: SOURCE_B, sortie: OUT }); await C.demarrer(); await sleep(900);
  const JC = s => JSON.parse(C.w.__W.evalInterne(`JSON.stringify(${s})`));
  verifier(!C.erreurAffichee() && JC('S.eleves.find(e => String(e[COL.dossier]) === "900001")[COL.classe]') === "1ère STAV - Sciences et Technologies de l'Agronomie et du Vivant" && JC('S.deposantsDispo') === true,
    'nouvelle session : la correspondance tient, le déposant est lu au démarrage', C.erreurAffichee());
  A.S.adminOnglet = 'utilisateurs'; A.ouvrir('admin'); await sleep(300);
  A.d.querySelector('#nv-lot').value = 'prof ; prof@educagri.fr ; Enseignant\nsec ; sec@educagri.fr ; Secrétariat\ninf ; inf@educagri.fr ; Infirmier\nvs ; vs@educagri.fr ; Vie scolaire'; await clic(A, '#nv-lot-ajouter', 600);
  const PR = creer({ js, html, db: A.db, formules: A.formules, source: SOURCE_B, sortie: OUT, utilisateur: { email: 'prof@educagri.fr', nom: 'prof', acces: 'editors' } }); PR.activerACL(); await PR.demarrer(); await sleep(900);
  PR.w.__W.evalInterne(`ouvrirFiche(S.eleves.find(e => String(e[COL.dossier]) === '900000').id, 'besoins')`); await sleep(600);
  verifier(!/Dr ESSAI/.test(PR.T('#vue')), 'enseignant : l’information de santé ajoutée n’apparaît pas (règle de colonne et profil)');
  // alpha 0.73.3 : besoins particuliers et situation familiale, règles de colonnes simulées une fois les colonnes du formulaire relié connues
  const T4 = JSON.parse(A.w.__W.evalInterne('JSON.stringify(colonnesProtegeesToutes())')), recoit = async email => { const E = creer({ js, html, db: A.db, formules: A.formules, source: SOURCE_B, sortie: OUT, utilisateur: { email, nom: 'x', acces: 'editors' } });
    await E.demarrer(); await sleep(600); E.activerACL(); await E.rafraichir(); await sleep(400); const t = await E.w.grist.docApi.fetchTable(SOURCE_B), k = new Set(Object.keys(t));
    return { E, n: Object.fromEntries(Object.entries(T4).map(([f, L]) => [f, L.filter(c => k.has(c)).length])), dossiers: await E.w.grist.docApi.fetchTable(`Demarche_${JSON.parse(E.w.__W.evalInterne('JSON.stringify(NUM_DEMARCHE)'))}_dossiers`).then(() => true, () => false) }; };
  verifier(T4.besoins.length >= 4 && T4.familiales.length >= 10 && [occB('Livret de famille complet'), occB("Photocopie de la Carte Nationale d'Identité (CNI), recto/verso"), occB('Jugement de divorce'), occB("Adresse de l'ASE")].every(c => T4.familiales.includes(c)) && T4.besoins.includes(occB('PAP')),
    'colonnes protégées : besoins particuliers (PAP, aménagements…) et situation familiale (jugements, livret, pièce d’identité, ASE…)', JSON.stringify(T4));
  const rP = await recoit('prof@educagri.fr'), rS = await recoit('sec@educagri.fr'), rI = await recoit('inf@educagri.fr');
  verifier(!rP.n.besoins && !rP.n.familiales && !rP.dossiers && rS.n.besoins === T4.besoins.length && rS.n.familiales === T4.familiales.length && !rS.n.medicales && !rS.dossiers && rI.n.besoins === T4.besoins.length && !rI.n.familiales && rI.n.medicales === T4.medicales.length,
    'règles simulées : l’enseignant ne reçoit ni besoins particuliers ni situation familiale ; le secrétariat les deux ; l’infirmerie les besoins et la santé, pas la situation familiale ; la liste des dossiers reste à l’administration', JSON.stringify([rP.n, rS.n, rI.n]));
  // alpha 0.73.4 : la vie scolaire lit la situation familiale et les pièces (décision du 3 décembre 2026), pas les besoins particuliers ni la santé
  const rV = await recoit('vs@educagri.fr');
  verifier(rV.n.familiales === T4.familiales.length && !rV.n.besoins && !rV.n.medicales && !rV.dossiers && rV.E.w.__W.evalInterne('voitFamille()') === true && rV.E.w.__W.evalInterne('voitBesoins()') === false,
    'règles simulées : la vie scolaire reçoit la situation familiale et les pièces, ni les besoins particuliers, ni la santé, ni la liste des dossiers', JSON.stringify(rV.n));
  const papProf = JSON.parse(rP.E.w.__W.evalInterne('JSON.stringify(S.eleves.map(e => [e[COL.pap], e[COL.pps], SOURCE.pap.get(e)]))'));
  verifier(papProf.every(([a, b, c]) => a !== false && b !== false && c === 'non communiqué'), 'enseignant : PAP et PPS jamais lus comme « Non » ; colonne de tableau « non communiqué »', JSON.stringify(papProf.slice(0, 4)));
  // relecture du lot 4 : résidence et profession deviennent colonne et champ de courrier pour les profils qui lisent la situation familiale ; pour l'enseignant,
  // le champ reste connu (un modèle du secrétariat n'affiche pas le jeton tel quel) mais vide, et la colonne n'est pas proposée
  const courProf = JSON.parse(rP.E.w.__W.evalInterne('JSON.stringify([!!champDeJeton("Réside principalement chez"), champLisible(champDeJeton("Réside principalement chez") || {}), sourceVue("f_residence"), remplirPubli("[{Réside principalement chez}]", varsPubli({ d: { corps: "{Réside principalement chez}" } }, destinatairesPubli(S.eleves[0], "resp1")[0]))])'));
  const courSec = JSON.parse(rS.E.w.__W.evalInterne('JSON.stringify([champLisible(champDeJeton("Réside principalement chez")), sourceVue("f_residence"), sourceVue("f_r1_csp")])'));
  verifier(JSON.stringify(courProf) === '[true,false,false,"[]"]' && JSON.stringify(courSec) === '[true,true,true]', 'situation familiale : colonne et champ de courrier pour le secrétariat ; pour l’enseignant, champ connu mais vide, pas de colonne', JSON.stringify([courProf, courSec]));
  // relecture du lot 4 : secrétariat autorisé, mais « Compléter l'installation » pas fait (colonne Besoins_particuliers absente de Droits_profils et
  // Utilisateurs) : la règle de Grist ferme la colonne ; le widget ne lit jamais « Non » ni 0, et l'administration demande de compléter l'installation
  const sauveB = { u: A.db.Utilisateurs.Besoins_particuliers, f: A.formules.Utilisateurs.Besoins_particuliers, d: A.db.Droits_profils.Besoins_particuliers };
  delete A.db.Utilisateurs.Besoins_particuliers; delete A.formules.Utilisateurs.Besoins_particuliers; delete A.db.Droits_profils.Besoins_particuliers;
  const rS2 = await recoit('sec@educagri.fr'), JS2 = x => JSON.parse(rS2.E.w.__W.evalInterne(`JSON.stringify(${x})`));
  const sec2 = JS2(`({ voit: voitBesoins(), lus: besoinsLus(), absents: S.domainesAbsents, sante: S.eleves.map(e => sante(e)).map(s => [s.pai, s.pps, s.pap]), tab: S.eleves.map(e => SOURCE.pap.get(e)),
    form: S.eleves.map(e => [e[COL.pap], e[COL.pps]]) })`);
  rS2.E.ouvrir('stats'); await sleep(500); const stats2 = rS2.E.T('#vue');
  verifier(sec2.voit && !sec2.lus && !rS2.n.besoins && sec2.absents.includes('Besoins_particuliers') && sec2.sante.every(l => l.every(v => v === null)) && sec2.tab.every(v => v === 'non communiqué')
    && sec2.form.every(l => l.every(v => v !== false)) && !/avec PAP, PAI ou PPS|Besoins éducatifs particuliers/.test(stats2),
    'secrétariat autorisé mais colonne refusée (installation pas complétée) : PAI, PPS, PAP inconnus (null, « non communiqué »), ni « Non » ni compteur à 0', JSON.stringify({ ...sec2, sante: sec2.sante.slice(0, 2), tab: sec2.tab.slice(0, 2), form: sec2.form.slice(0, 2) }));
  await A.w.__W.evalInterne('chargerProfil()'); A.S.adminOnglet = 'regles'; A.ouvrir('admin'); await sleep(900);
  const regles2 = A.T('#vue'); A.S.adminOnglet = 'profils'; A.ouvrir('admin'); await sleep(400);
  verifier(/Installation à compléter/.test(regles2) && /à saisir plus tard/.test(regles2) && /Besoins_particuliers/.test(regles2) && A.d.querySelectorAll('select[disabled][aria-label$="à installer"]').length > 0 && !A.d.querySelector('[data-dom="Besoins_particuliers"]'),
    'administration : « Compléter l’installation » demandé, bloc des besoins particuliers « à saisir plus tard », grille des droits « à installer »', regles2.slice(0, 300));
  Object.assign(A.db.Utilisateurs, { Besoins_particuliers: sauveB.u }); A.formules.Utilisateurs.Besoins_particuliers = sauveB.f; A.db.Droits_profils.Besoins_particuliers = sauveB.d;
  await A.w.__W.evalInterne('chargerProfil()');
  verifier(J('S.domainesAbsents').length === 0, 'colonnes remises : plus rien à compléter');
  // information ajoutée : elle prend la famille de sa question ; une question refusée n'est jamais traduite (« (vide) » → Non) ; détections ; pièces annexes ; trace
  const div = J(`[protLibre({ id: 'x', groupe: 'familles' }, { liens: { libre_x: { mode: 'col', cols: [${JSON.stringify(occB("Adresse de l'ASE"))}] } } }), protLibre({ id: 'y', groupe: 'sante' }, { liens: {} }), protLibre({ id: 'z', groupe: 'eleve' }, { liens: {} }) || '',
    valeurForm({}, { cle: 'pap', type: 'bool', lien: { mode: 'col', cols: ['zz'] } }, { valeurs: { pap: { '': false } } }), valeurForm({ zz: null }, { cle: 'pap', type: 'bool', lien: { mode: 'col', cols: ['zz'] } }, { valeurs: { pap: { '': false } } }),
    ressembleProt('familiales', normF("L'élève réside principalement chez :")),
    (() => { const f = S.formCols; S.formCols = null; const r = colonnesSensiblesOubliees('familiales', { ...S.formulaire, protegees: {}, liens: {} }).map(c => c.id); S.formCols = f; return r; })().includes(${JSON.stringify(occB("Photocopie de la Carte Nationale d'Identité (CNI), recto/verso"))}),
    servicesAnnexe('Jugement de garde'), servicesAnnexe('PAP'), servicesAnnexe('Exeat'), annexePermise('Livret de famille', 'viesco'), annexePermise('PAI', 'infirmerie'), annexePermise('PPS', 'intendance')]`);
  verifier(JSON.stringify(div) === JSON.stringify(['familiales', 'medicales', '', null, false, true, true, ['secretariat', 'viesco'], ['secretariat', 'infirmerie'], null, true, true, false]),
    'information ajoutée reliée à « Adresse de l’ASE » : famille situation familiale ; réponse refusée jamais traduite en Non ; « réside principalement chez » reconnu ; CNI signalée sans l’onglet Formulaire ; pièces annexes réservées', JSON.stringify(div));
  await sleep(1700);
  const traceForm = lignes(A.db, 'Journal_acces').filter(r => /Formulaire : réponses/.test(r.Contexte || ''));
  verifier(traceForm.length > 0 && traceForm.every(r => r.Eleve && r.Eleve !== '(liste)' && /\S/.test(r.Eleve)), 'trace « Administration › Formulaire : réponses » : l’élève est nommé (autre formulaire)', JSON.stringify(traceForm.slice(0, 3).map(r => [r.Eleve, r.Donnees])));

  titre('Formulaire habituel (Beauregard) : rien ne change');
  const H = creer({ js, html, sortie: OUT }); await H.demarrer(); await sleep(700);
  const JH = s => JSON.parse(H.w.__W.evalInterne(`JSON.stringify(${s})`));
  verifier(JH('S.liensActifs.length') === 0 && JH('AUTS.length') === 12 && JH('S.colonnesSource.filter(c => c.etat === "manquante").length') === 0, 'aucune recopie : toutes les colonnes ont leur nom habituel ; 11 autorisations et « véhiculé »');
  verifier(JSON.stringify(JH('REGLES.find(b => b.protege === "bancaires").colonnes').slice().sort()) === JSON.stringify(JH('COLS_BANCAIRES').slice().sort()), 'règles de colonnes inchangées');
  H.S.adminOnglet = 'formulaire'; H.ouvrir('admin'); await sleep(1500);
  verifier(!H.d.querySelector('.fm-bandeau') && /✓ informations essentielles reliées/.test(H.T('.fm-synthese')) && !H.d.querySelector('#fm-enregistrer').disabled === false, 'onglet Formulaire : tout est relié, rien n’est proposé, rien à enregistrer');
  verifier(H.d.querySelectorAll('.fm-ligne.fm-ok').length >= 80, `${H.d.querySelectorAll('.fm-ligne.fm-ok').length} informations reliées par leur nom habituel`);

  verifier([A, B, C, PR, H].every(x => !exceptions(x).length), 'aucune exception', [A, B, C, PR, H].flatMap(exceptions).map(x => x.msg.slice(0, 200)).join(' | '));
  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
