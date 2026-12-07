// Banc alpha 0.72 : premiers pas guidés (menu caché tant que les élèves ne sont pas reconnus), onglet Formulaire simplifié
// (valider, retirer, ignorer, renommer, tout recommencer) et chaque information reliée utilisée dans le widget
// (fiche, tableaux de travail, courriers, statistiques, intendance, infirmerie). Second formulaire : banc/formulaire_b.js (réponses inventées).
const path = require('path');
const { creer, sleep } = require('./banc.js');
const { js, html, resultats: RESULTATS } = require('./fichiers.js');
const { dbFormulaireB, SOURCE_B, occB } = require('./formulaire_b.js');
const OUT = path.join(RESULTATS, 'a072'); require('fs').mkdirSync(OUT, { recursive: true });
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 600) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
const clic = async (E, sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
const changer = async (E, el, v, t = 300) => { if (typeof el === 'string') el = E.d.querySelector(el); if (!el) throw new Error('champ introuvable'); el.value = v; el.dispatchEvent(new E.w.Event('change', { bubbles: true })); await sleep(t); };
const visible = (E, sel) => { const el = E.d.querySelector(sel); if (!el) return false; for (let x = el; x && x !== E.d.body; x = x.parentElement) { if (x.hidden || E.w.getComputedStyle(x).display === 'none') return false; } return true; };
const lignes = (db, t) => (db[t] ? db[t].id.map((_, i) => Object.fromEntries(Object.keys(db[t]).map(k => [k, db[t][k][i]]))) : []);

// Second formulaire, avec quelques réponses variées pour les nouvelles informations
function dbB() {
  const db = dbFormulaireB(), T = db[SOURCE_B], set = (label, k, i, v) => { T[occB(label, k)][i] = v; };
  set("L'élève est-il émancipé ?", 0, 2, true);
  set('Pays, si différent de la France - nom', 0, 1, 'Belgique'); set('Pays, si différent de la France', 0, 1, 'Belgique (BE)');
  set('Qui sera destinataire des factures pour le paiement ?', 0, 0, 'Responsable légal 2'); set('Qui sera destinataire des factures pour le paiement ?', 0, 3, 'La mère');
  ['31 – profession libérale', '64 – chauffeur', '52 – employé civil et agent de service de la fonction publique', '48 – contremaître, agent de maîtrise', 'Agricultrice', ''].forEach((v, k) => {
    for (let i = k; i < T.id.length; i += 6) set('Catégorie socio-professionnelle', 0, i, v); });
  set('Nom du médecin traitant', 0, 0, 'Dr ESSAI'); set('Numéro de téléphone du médecin traitant', 0, 0, '04 00 00 00 99');
  set('Votre enfant suivra-t-il la section européenne ?', 0, 0, true); set('Votre enfant suivra-t-il la section européenne ?', 0, 1, false);
  set("Fiche d'urgence", 0, 0, 'fiche_urgence_0.pdf');
  return db;
}

(async () => {
  // ===================================================================
  titre('Document habituel : rien ne change à l’ouverture');
  const H = creer({ js, html, sortie: OUT }); await H.demarrer(); await sleep(700);
  const JH = s => JSON.parse(H.w.__W.evalInterne(`JSON.stringify(${s})`));
  verifier(H.S.page === 'menu' && !H.S.premiersPas && !H.d.body.classList.contains('premiers-pas-actifs') && /Élèves/.test(H.T('#barre-services')), 'élèves reconnus : accueil et menu comme avant');
  verifier(JH('SOURCES.filter(s => s.form).map(s => s.id)').every(id => !/^f_(ine|emancipe|residence|r\d_csp|r\d_pays|payeur|reglement|assoSportive)$/.test(id)) && JH('(SOURCES.find(s => s.id === "f_r1_situationFam") || {}).prot') === 'familiales' && JH('SOURCES.some(s => s.form && !s.prot)'),
    'tableaux de travail : les informations du formulaire habituel s’ajoutent, pas celles qu’il ne contient pas ; la situation familiale garde sa famille protégée (alpha 0.73.3)');
  verifier(!JH('champsFormCourrier().some(c => /: profession$|médecin/i.test(c.l))') && JH('champsFormCourrier().some(c => c.l === "Responsable 3 : nom")'), 'courriers : champs du formulaire habituel seulement (responsable 3…), aucune information de santé');
  H.w.__W.evalInterne('ouvrirFiche(S.eleves[0].id, "familles")'); await sleep(400);
  verifier(!/Profession|Réside principalement/.test(H.T('#fiche')), 'fiche : pas de rubrique pour une question absente du formulaire');
  H.S.adminOnglet = 'formulaire'; H.ouvrir('admin'); await sleep(1500);
  verifier(/✓/.test(H.T('.fm-etapes li:first-child .fm-num')) && !H.d.querySelector('.fm-bandeau') && H.S.formFiltre === undefined && H.d.querySelector('[data-fm-filtre="tout"]').getAttribute('aria-checked') === 'true',
    'onglet Formulaire : essentielles ✓, rien de proposé, tout affiché');
  verifier(H.d.querySelectorAll('[data-fm-renommer]').length === 12 && !visible(H, '[data-fm-mode="nom"]') && visible(H, '[data-fm-avance="nom"]'), 'autorisations de départ et « véhiculé » renommables ; « autre façon… » à la place de la liste des modes');
  await clic(H, '[data-fm-renommer="aut8"]', 300);
  verifier(H.d.activeElement === H.d.querySelector('[data-fm-nom="aut8"]'), 'renommer : le nom devient modifiable, curseur dedans');
  await changer(H, '[data-fm-nom="aut8"]', 'Photos de classe', 300);
  await clic(H, '[data-fm-enlever="aut10"]', 300);
  verifier(JH('S.formBrouillon.noms.aut8') === 'Photos de classe' && JH('S.formBrouillon.liens.aut10.mode') === 'aucune' && /Captation et diffusion de la voix/.test(H.T('[data-fm-groupe="viesco"] .fm-absentes')),
    'autorisation renommée ; ✕ retire une autorisation de départ (elle rejoint « pas dans ce formulaire »)');
  await clic(H, '#fm-enregistrer', 1500);
  const auts = JH('AUTS.map(a => [a.long, a.court])');
  verifier(auts.some(([l, c]) => l === 'Photos de classe' && c === 'Photos de classe') && !auts.some(([l]) => /voix/i.test(l)) && /photos de classe/i.test(JH('CIBLE_AUT[AUTORISATIONS[8][1]][1]')),
    'enregistré : nom repris partout (fiche, récapitulatif, cible), autorisation retirée absente', JSON.stringify(auts.slice(7, 11)));
  H.w.__W.evalInterne('ouvrirFiche(S.eleves[0].id, "vie")'); await sleep(400);
  verifier(/Photos de classe/.test(H.T('#fiche')) && !/Captation/.test(H.T('#fiche')), 'fiche › Vie scolaire : le nouveau nom, sans l’autorisation retirée');

  // ===================================================================
  titre('Aucun dossier reçu : premiers pas, sans menu');
  const V = dbFormulaireB(); Object.keys(V[SOURCE_B]).forEach(c => { V[SOURCE_B][c] = []; });
  const Z = creer({ js, html, db: V, source: SOURCE_B, sortie: OUT }); await Z.demarrer(); await sleep(700);
  verifier(Z.S.page === 'premiers' && Z.S.premiersPas && Z.d.body.classList.contains('premiers-pas-actifs') && !Z.erreurAffichee(), 'premiers pas à l’ouverture, sans message d’erreur');
  verifier(!visible(Z, '#barre-services') && !visible(Z, '#barre > [data-aller="menu"]') && !visible(Z, '#barre-notes') && visible(Z, '#barre-aide'), 'menu, accueil et notes cachés ; l’aide reste');
  // P133 (alpha 0.73.12) : une étape « Installer OTP » s'ajoute entre la bienvenue et les dossiers (huit étapes au lieu de sept)
  verifier(/Étape 1 sur 8/.test(Z.T('.pp-compteur')) && /Bienvenue/.test(Z.T('.pp-corps h2')) && Z.d.querySelectorAll('.pp-etapes li').length === 8, 'une étape à la fois : bienvenue, puis sept étapes');
  await clic(Z, '#pp-suiv', 500);
  verifier(Z.S.ppEtape === 'otp' && /aucun dossier/i.test(Z.T('.pp-corps')) && Z.d.querySelector('#pp-suiv').disabled, 'P133 : « Commencer » ouvre « Installer OTP » ; table des dossiers vide : impossible de continuer');
  await clic(Z, '[data-pp-etape="source"]', 500);
  verifier(Z.S.ppEtape === 'source' && /aucun dossier/i.test(Z.T('.pp-corps')) && /Accès complet au document/.test(Z.T('.pp-corps')) && Z.d.querySelector('#pp-suiv').disabled, 'dossiers : ce qu’il faut faire dans Grist ; impossible de continuer sans dossier');
  Z.aller('eleves'); await sleep(400);
  verifier(Z.S.page === 'premiers', 'une autre page demandée : on reste sur les premiers pas');
  await clic(Z, '[data-pp-etape="formulaire"]', 500);
  verifier(/demande d’abord/.test(Z.T('.pp-corps')) && Z.d.querySelectorAll('.pp-corps [data-pp-etape]').length === 2, 'étape du formulaire : demande d’abord les dossiers et les tables');
  await clic(Z, '#barre-aide', 500);
  verifier(Z.S.page === 'aide' && !!Z.d.querySelector('[data-pp-revenir]'), 'aide ouverte, avec « Revenir aux premiers pas »');
  await clic(Z, '[data-pp-revenir]', 500);
  verifier(Z.S.page === 'premiers', 'retour aux premiers pas');

  // ===================================================================
  titre('Un autre formulaire : la mise en place pas à pas');
  const A = creer({ js, html, db: dbB(), source: SOURCE_B, sortie: OUT }); await A.demarrer(); await sleep(700);
  const I = s => A.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`));
  verifier(A.S.page === 'premiers' && A.S.premiersPas && !A.erreurAffichee(), 'formulaire pas encore relié : premiers pas, sans message d’erreur');
  // P19 : les dossiers sont déjà reçus, l'écran s'ouvre donc sur la première étape non faite (les tables), sans repasser par « Bienvenue »
  verifier(!!A.d.querySelector('#pp-installer') && !!A.d.querySelector('.pp-etapes li.actif [data-pp-etape="tables"]'), 'dossiers reçus : « Bienvenue » sautée, ouverture sur les tables du widget');
  await clic(A, '.pp-etapes [data-pp-etape="source"]', 400);
  verifier(A.S.ppEtape === 'source' && /36 dossiers reçus/.test(A.T('.pp-corps')) && !A.d.querySelector('#pp-suiv').disabled, 'dossiers reçus : étape faite');
  await clic(A, '#pp-suiv', 400);
  verifier(A.S.ppEtape === 'tables' && !!A.d.querySelector('#pp-installer'), 'tables du widget : à créer');
  A.d.querySelector('#pp-email').value = 'pas-une-adresse'; await clic(A, '#pp-installer', 300);
  verifier(/adresse/.test(A.erreurAffichee()) && !A.db.Utilisateurs, 'adresse invalide : refusée, rien de créé');
  A.d.querySelector('#pp-email').value = A.utilisateur.email; await clic(A, '#pp-installer', 2600);
  verifier(A.S.ppEtape === 'etablissement' && !!A.db.Utilisateurs && !!A.db.Parametres_generaux, 'tables créées : étape suivante (établissement)');
  await clic(A, '#pp-etab-ok', 300);
  verifier(/nom de l’établissement/.test(A.erreurAffichee()), 'établissement sans nom : refusé');
  A.d.querySelector('#pp-nom').value = 'Lycée des Essais'; A.d.querySelector('#pp-ville').value = 'Testville'; await clic(A, '#pp-etab-ok', 900);
  const pg = () => lignes(A.db, 'Parametres_generaux');
  verifier(A.S.ppEtape === 'annee' && pg().some(r => r.Cle === 'etablissement' && /Lycée des Essais/.test(r.Valeur)), 'établissement enregistré dans Parametres_generaux ; étape suivante');
  A.d.querySelector('#pp-rentree').value = '2026-09-02'; await clic(A, '#pp-annee-ok', 1800);
  verifier(A.S.ppEtape === 'formulaire' && pg().some(r => r.Cle === 'annee' && /02\/09\/2026/.test(r.Valeur)), 'année enregistrée ; étape du formulaire');
  verifier(/correspondances ont été proposées/.test(A.T('.fm-bandeau')) && A.S.formFiltre === 'pb' && A.d.querySelector('[data-fm-filtre="pb"]').getAttribute('aria-checked') === 'true',
    'formulaire : propositions faites d’elles-mêmes, seules celles à vérifier sont affichées');
  verifier(/Enregistrer et continuer/.test(A.T('#fm-enregistrer')) && !A.d.querySelector('#pp-suiv').disabled === false, 'bouton « Enregistrer et continuer » ; « Continuer » attend les élèves reconnus');
  const L = k => J('S.formBrouillon.liens')[k] || {}, Q = (l, k = 0) => occB(l, k);
  const est = (k, cols, mode = 'col') => L(k).mode === mode && JSON.stringify(L(k).cols) === JSON.stringify(cols);
  verifier(est('emancipe', [Q("L'élève est-il émancipé ?")]) && est('residence', [Q("L'élève réside principalement chez :")]) && est('boursierAvant', [Q("L'élève était-il boursier pour l'année scolaire 2025-2026 ?")])
    && est('europeenne', [Q('Votre enfant suivra-t-il la section européenne ?')]), 'nouvelles informations proposées : émancipé, résidence, boursier l’an dernier, section européenne');
  verifier(est('r1_csp', [Q('Catégorie socio-professionnelle')]) && est('r2_csp', [Q('Catégorie socio-professionnelle', 1)]) && est('r1_pays', [Q('Pays, si différent de la France - nom'), Q('Pays, si différent de la France')], 'premiere'),
    'responsables : profession de chacun, pays (le nom, sinon la réponse complète)', JSON.stringify([L('r1_csp'), L('r1_pays')]));
  verifier(est('payeur', [Q('Qui sera destinataire des factures pour le paiement ?')]) && est('medecin', [Q('Nom du médecin traitant')]) && est('medecinTel', [Q('Numéro de téléphone du médecin traitant')])
    && est('medecinAdresse', [Q('Adresse du médecin traitant')]) && est('inaptitudeEps', [Q("Votre enfant présente-t-il une inaptitude à la pratique de l'EPS ?")]) && est('urgence', [Q("Fiche d'urgence")]),
    'destinataire des factures, médecin traitant (nom, téléphone, adresse), inaptitude à l’EPS, fiche d’urgence');
  verifier(est('reglement', [Q('Je reconnais avoir pris connaissance et accepte le règlement intérieur et la charte informatique du lycée.')]) && est('assoSportive', [Q("Souhaitez-vous adhérer à l'association sportive ?")]) && est('assurance', [Q('Attestation d’assurance')]),
    'règlement intérieur, association sportive, attestation d’assurance');
  const prot = J('S.formBrouillon.protegees');
  verifier(!prot.medicales.includes(Q('Nom du médecin traitant')) && J(`colonnesProtegees('medicales', S.formBrouillon, S.formCols.map(c => c.id))`).includes(Q('Nom du médecin traitant')), 'médecin traitant : protégé par son information reliée (plus besoin de l’ajouter à la main)');
  // valider une proposition, puis toutes
  const nAvant = A.d.querySelectorAll('[data-fm-valider]').length;
  await clic(A, '[data-fm-valider="nom"]', 300);
  verifier(!A.d.querySelector('[data-fm-ligne="nom"]') && A.d.querySelectorAll('[data-fm-valider]').length === nAvant - 1 && !J('!!S.formBrouillon.liens.nom.propose'), '« ✓ Valider » : la proposition est acceptée et quitte la liste « À vérifier »');
  await clic(A, '#fm-tout-valider', 400);
  verifier(!A.d.querySelector('[data-fm-valider]') && /Correspondances vérifiées/.test(A.T('.fm-etapes')), '« Tout valider » : plus rien à vérifier', A.T('.fm-etapes'));
  await clic(A, '#fm-enregistrer', 2500);
  verifier(A.S.ppEtape === 'fin' && /36 élèves reconnus, dans 6 classes/.test(A.T('.pp-corps')), 'enregistré : élèves reconnus, dernière étape', A.T('.pp-corps').slice(0, 200));
  await clic(A, '#pp-ouvrir', 700);
  verifier(A.S.page === 'menu' && !A.S.premiersPas && !A.d.body.classList.contains('premiers-pas-actifs') && visible(A, '#barre-services') && /Mise en place :/.test(A.T('#vue')), '« Ouvrir le widget » : menu et accueil, avec le rappel des premiers pas');

  titre('Chaque information reliée sert dans le widget');
  const id = k => J(`S.eleves.find(e => String(e[COL.dossier]) === "${900000 + k}").id`);
  I(`ouvrirFiche(${id(2)}, 'eleve')`); await sleep(400);
  verifier(/Émancipé/.test(A.T('.badges, #fiche')), 'fiche : badge « Émancipé » pour l’élève émancipé');
  I(`ouvrirFiche(${id(1)}, 'familles')`); await sleep(400);
  const fam = A.T('#fiche');
  verifier(/Réside principalement chez/.test(fam) && /Destinataire des factures/.test(fam) && /Profession64 – chauffeur/.test(fam) && /PaysBelgique/.test(fam), 'fiche › Familles : résidence, destinataire des factures, profession et pays des responsables', fam.slice(0, 600));
  I(`ouvrirFiche(${id(0)}, 'familles')`); await sleep(400);
  verifier(!/Pays/.test(A.T('#fiche')), 'pays : « France » ne s’affiche pas');
  I(`ouvrirFiche(${id(0)}, 'scolarite')`); await sleep(400);
  const sco0 = A.T('#fiche');
  I(`ouvrirFiche(${id(1)}, 'scolarite')`); await sleep(400);
  verifier(/Section européenneOui/.test(sco0) && /Attestation d’assurancePièce déposée/.test(sco0) && !/Section européenne/.test(A.T('#fiche')), 'fiche › Scolarité : section européenne (seulement si oui), assurance déposée');
  I(`ouvrirFiche(${id(0)}, 'vie')`); await sleep(400);
  const vie0 = A.T('#fiche');
  I(`ouvrirFiche(${id(1)}, 'vie')`); await sleep(400);
  verifier(/Règlement intérieur acceptéOui/.test(vie0) && /Adhésion à l’association sportiveNon/.test(vie0) && /Adhésion à l’association sportiveOui/.test(A.T('#fiche')),
    'fiche › Vie scolaire : règlement intérieur ; association sportive (« Je ne souhaite pas adhérer… » compris comme Non, « J’adhère… » comme Oui)', vie0.slice(-300));
  I("S.droits = { ...(S.droits || {}), Infirmerie: 'Modification', Donnees_medicales: 'Lecture' }"); A.S.infFiche = id(0); A.aller('infirmerie'); await sleep(600);
  verifier(/Autres informations du formulaire/.test(A.T('#vue')) && /Médecin traitantDr ESSAI/.test(A.T('#vue')) && /Fiche d’urgencePièce déposée/.test(A.T('#vue')), 'infirmerie : médecin traitant et fiche d’urgence', A.T('#vue').slice(0, 300));
  const src = J('SOURCES.map(s => s.id)');
  // alpha 0.73.3 (lot 4, relecture) : besoins particuliers et situation familiale deviennent colonnes et champs de courrier avec leur famille (prot),
  // proposés et remplis pour les seuls profils qui la lisent (décisions du 3 décembre 2026) ; la santé et la banque jamais
  const protSrc = J('Object.fromEntries(SOURCES.filter(s => s.form).map(s => [s.id, s.prot || ""]))');
  verifier(['f_payeur', 'f_reglement', 'f_r1_pays', 'f_r1_csp', 'f_r2_csp', 'f_residence', 'f_emancipe'].every(x => x in protSrc) && ['f_r1_csp', 'f_residence', 'f_emancipe'].every(x => protSrc[x] === 'familiales') && protSrc.f_payeur === ''
    && !Object.keys(protSrc).some(x => /^f_(medecin|urgence|inaptitudeEps|rib_)/.test(x)) && !('f_ine' in protSrc),
    'tableaux de travail : les nouvelles informations deviennent des colonnes, la profession, la résidence et l’émancipation marquées « situation familiale » (sauf santé, banque, et l’INE absent du formulaire)', JSON.stringify(protSrc));
  const ch = J('champsFormCourrier().map(c => [c.l, c.prot || ""])'), chP = Object.fromEntries(ch);
  verifier(chP['Responsable 1 : pays'] === '' && chP['Responsable 1 : profession'] === 'familiales' && chP['Réside principalement chez'] === 'familiales' && !ch.some(([l]) => /médecin|IBAN/i.test(l)),
    'courriers : {Responsable 1 : pays}, {Responsable 1 : profession} et {Réside principalement chez} (famille « situation familiale ») ; ni santé ni banque', JSON.stringify(ch));
  const sansFam = J(`(() => { const d = S.droits, a = S.profilsActifs; S.profilsActifs = true; S.droits = { ...(S.droits || {}), Donnees_familiales: 'Aucun' };
    const r = [sourceVue('f_residence'), sourceVue('f_r1_pays'), champLisible(champDeJeton('Réside principalement chez')), champLisible(champDeJeton('Responsable 1 : pays'))]; S.droits = d; S.profilsActifs = a; return r; })()`);
  verifier(JSON.stringify(sansFam) === '[false,true,false,true]', 'profil sans « Situation familiale et pièces » : ni la colonne ni le champ de courrier de la résidence ; le pays reste', JSON.stringify(sansFam));
  verifier(/BELGIQUE$/.test(J(`adresseResp(S.eleves.find(e => e.id === ${id(1)}), 1)`)) && !/FRANCE/.test(J(`adresseResp(S.eleves.find(e => e.id === ${id(0)}), 1)`)), 'adresse d’un courrier : le pays en dernière ligne quand il n’est pas la France');
  verifier(J(`tiersNumero(S.eleves.find(e => e.id === ${id(0)}))`) === '2' && J(`tiersNumero(S.eleves.find(e => e.id === ${id(3)}))`) === J(`[1, 2].find(n => /M[eè]re/i.test(S.eleves.find(e => e.id === ${id(3)})[RESP(n).lien])) + ''`)
    && J(`tiersNumero(S.eleves.find(e => e.id === ${id(5)}))`) === '1', 'tiers payeur par défaut : le destinataire des factures (responsable 2, « la mère »), sinon le responsable 1');
  verifier(J(`tiersDe(S.eleves.find(e => e.id === ${id(1)})).iban`) === 'FR7600000000000000000000000' && J(`tiersDe(S.eleves.find(e => e.id === ${id(1)})).banque`) === 'Banque des Essais', 'intendance : RIB déposé avec le formulaire repris pour le prélèvement');
  A.ouvrir('stats'); await sleep(700);
  const st = A.T('.graphes');
  verifier(/Origine sociale Très favorisée 6 \(17 %\) Favorisée 6 \(17 %\) Moyenne 12 \(33 %\) Défavorisée 6 \(17 %\) Non renseignée 6 \(17 %\)/.test(st), 'statistiques : origine sociale (regroupement DEPP, codes et mots)', (st.match(/Origine sociale.{0,200}/) || [''])[0]);

  titre('Formulaire : tout se retire, s’ignore ou se recommence');
  A.S.adminOnglet = 'formulaire'; A.ouvrir('admin'); await sleep(1500);
  verifier(A.d.querySelector('[data-fm-filtre="tout"]').getAttribute('aria-checked') === 'true' && /Enregistrée le \d{2}\/\d{2}\/\d{4}/.test(A.T('.fm-pied')), 'correspondance enregistrée : tout est affiché, avec la date d’enregistrement', A.T('.fm-pied'));
  await clic(A, '[data-fm-enlever="assoSportive"]', 300);
  verifier(J('S.formBrouillon.liens.assoSportive.mode') === 'aucune' && !A.d.querySelector('[data-fm-ligne="assoSportive"]') && /Adhésion à l’association sportive/.test(A.T('[data-fm-groupe="viesco"] .fm-absentes')), '✕ sur une ligne : information plus lue, rangée dans « pas dans ce formulaire »');
  await clic(A, `[data-fm-retirer="r1_pays|${Q('Pays, si différent de la France')}"]`, 300);
  verifier(J('S.formBrouillon.liens.r1_pays.cols').length === 1, '✕ sur une question : retirée de l’information');
  await clic(A, `[data-fm-retirer="nom|${J('S.formBrouillon.liens.nom.cols[0]')}"]`, 300); await clic(A, `[data-fm-retirer="nom|${J('S.formBrouillon.liens.nom.cols[0]')}"]`, 300);
  verifier(A.T('[data-fm-ligne="nom"] .fm-etat') === 'à relier' && /à relier : nom de l’élève/.test(A.T('.fm-etapes')), 'essentielle sans question : « à relier », signalée en tête', A.T('.fm-etapes'));
  await clic(A, '#fm-enregistrer', 600);
  verifier(/Relie d’abord « Nom de l’élève »/.test(A.erreurAffichee()), 'enregistrement refusé tant qu’une essentielle manque');
  await clic(A, '#fm-annuler', 400);
  const nLibres = A.d.querySelectorAll('.fm-libres li [data-fm-ignorer]').length, q0 = A.d.querySelector('[data-fm-ignorer]').dataset.fmIgnorer;
  await clic(A, `[data-fm-ignorer="${q0}"]`, 300);
  verifier(A.d.querySelectorAll('.fm-libres li [data-fm-ignorer]').length === nLibres - 1 && /Voir la question ignorée/.test(A.T('[data-fm-groupe="libres-cols"]')), '« Ignorer » : la question quitte la liste des non utilisées');
  await clic(A, '[data-fm-voir-ignorees]', 300); await clic(A, `[data-fm-reprendre="${q0}"]`, 300);
  verifier(A.d.querySelectorAll('.fm-libres li [data-fm-ignorer]').length === nLibres, '« Ne plus ignorer » : elle revient');
  await clic(A, `[data-fm-ignorer="${q0}"]`, 300);
  const cMed = Q('Nom du médecin traitant');
  await clic(A, `[data-fm-prot-retirer="medicales|${cMed}"]`, 300);
  verifier(J('S.formBrouillon.sansProtection.medicales').includes(cMed) && !J(`colonnesProtegees('medicales', S.formBrouillon, S.formCols.map(c => c.id))`).includes(cMed) && !!A.d.querySelector(`[data-fm-prot-remettre="medicales|${cMed}"]`),
    'colonne protégée par une information reliée : ✕ la rend lisible par tous, « protéger de nouveau » possible');
  await clic(A, `[data-fm-prot-remettre="medicales|${cMed}"]`, 300);
  verifier(J(`colonnesProtegees('medicales', S.formBrouillon, S.formCols.map(c => c.id))`).includes(cMed), 'protégée de nouveau');
  await clic(A, '[data-fm-voir-rep="inscription"]', 300);
  verifier(!!A.d.querySelector('[data-fm-rep-effacer="inscription"]'), 'réponses traduites : « Effacer les traductions »');
  await clic(A, '[data-fm-rep-effacer="inscription"]', 300);
  verifier(!J('!!S.formBrouillon.valeurs.inscription'), 'traductions effacées');
  verifier(!A.d.querySelector('[data-fm-avance="lv"]') && visible(A, '[data-fm-mode="lv"]'), 'une information lue sur plusieurs questions montre d’office sa façon de la lire');
  await clic(A, '[data-fm-avance="naissance"]', 300);
  verifier(visible(A, '[data-fm-mode="naissance"]') && A.d.activeElement === A.d.querySelector('[data-fm-mode="naissance"]'), '« autre façon… » montre les façons de lire l’information');
  // export : réglages seulement, questions décrites par leur texte ; import : retrouvées
  I('window.__exp = null; telechargerTexte = (n, t) => { window.__exp = [n, t]; }');
  await clic(A, '#fm-exporter', 400);
  const exp = JSON.parse(J('window.__exp')[1]);
  verifier(exp.ignorees && exp.ignorees[0] && exp.ignorees[0].label && !JSON.stringify(exp).includes('parent1.0@exemple.fr') && !JSON.stringify(exp).includes('FR7600000000000000000000000'), 'export : questions ignorées décrites par leur texte ; aucune réponse des dossiers dans le fichier');
  await clic(A, '#fm-recommencer', 300);
  verifier(/Confirmer : tout recommencer/.test(A.T('#fm-recommencer')) && J('S.formBrouillon.liens.r1_csp.mode') === 'col' && !J('!!S.formBrouillon.liens.r1_csp.propose'), '« Tout recommencer » demande confirmation, rien n’est effacé au premier clic');
  await clic(A, '#fm-recommencer', 600);
  verifier(J('S.formBrouillon.liens.assoSportive.mode') === 'col' && J('S.formBrouillon.liens.assoSportive.propose') === true && A.S.formFiltre === 'pb' && /proposées/.test(A.T('.fm-bandeau')), 'second clic : correspondance effacée et propositions refaites');
  A.w.__W.evalInterne(`importerFormulaire(${JSON.stringify(JSON.stringify(exp))})`); await sleep(400);
  verifier(J('S.formBrouillon.ignorees').includes(q0) && J('S.formBrouillon.liens.r1_csp.mode') === 'col' && !J('!!S.formBrouillon.liens.r1_csp.propose'), 'import : correspondance reprise, questions ignorées comprises');
  await clic(A, '#fm-annuler', 400);

  titre('Profil sans droit d’administration pendant les premiers pas');
  const B = creer({ js, html, db: dbB(), source: SOURCE_B, sortie: OUT }); await B.demarrer(); await sleep(600);
  B.w.__W.evalInterne('S.profilsActifs = true; S.droits = { Administration: "Aucun", Eleves: "Lecture" }; aller("premiers")'); await sleep(400);
  verifier(/pas encore prêt/.test(B.T('#vue h1')) && !B.d.querySelector('#pp-suiv') && !!B.d.querySelector('#pp-acces'), 'message simple : le widget n’est pas encore prêt ; « Vérifier mon accès »');

  verifier([H, Z, A, B].every(x => !exceptions(x).length), 'aucune exception', [H, Z, A, B].flatMap(exceptions).map(x => x.msg.slice(0, 300)).join(' | '));
  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
