// =====================================================================
// 17. Profils, droits et administration
// =====================================================================
// Principe : la sécurité est assurée par les permissions avancées de Grist (côté serveur).
// Les règles lisent les droits dans la table « Utilisateurs » (propriété d'utilisateur « Acces »), elle-même alimentée
// par la table « Droits_profils ». Changer un profil ou un droit ici prend effet immédiatement, sans retoucher aux règles.
const T_USR = 'Utilisateurs', T_DRT = 'Droits_profils', T_CNX = 'Connexions', T_PGEN = 'Parametres_generaux', T_PVS = 'Parametres_vie_scolaire';
const T_CORB = 'Corbeille', T_JACC = 'Journal_acces';
const DOMAINES = [
  ['Eleves', 'Élèves', 'fiches, effectifs, modification des données d’inscription'],
  ['Donnees_bancaires', 'Données bancaires', 'IBAN, BIC, RIB des familles'],
  ['Donnees_medicales', 'Données médicales', 'antécédents, allergies, traitements'],
  // alpha 0.73.3 (décisions de l'établissement, docs/DECISIONS.md) : deux familles de colonnes protégées de plus dans la table des dossiers
  ['Besoins_particuliers', 'Besoins particuliers', 'PAI, PAP, PPS, aménagements d’épreuve'],
  ['Donnees_familiales', 'Situation familiale et pièces', 'situation familiale, jugements, aide sociale à l’enfance, pièces d’identité'],
  ['Fregata', 'FREGATA', 'import et anomalies'],
  ['Intendance', 'Intendance', 'tarifs et pensions'],
  ['Vie_scolaire', 'Vie scolaire', 'autorisations, cahiers, plans, week-ends, options'],
  ['Statistiques', 'Statistiques', 'y compris l’effectif pluriannuel'],
  ['Tableaux', 'Tableaux de travail', ''],
  ['Journal', 'Journal des modifications', 'consultation, signalement, archivage'],
  ['Discipline', 'Conseil de discipline', 'secrétariat : composition, séances, convocations'],
  ['Secretariat', 'Secrétariat', 'candidatures des parents, publipostage, modèles de documents'],
  ['Dossier_scolaire', 'Dossier scolaire', 'pièces numérisées du dossier d’inscription (liens vers Fichiers), inscription aux examens et aménagements d’épreuve ; chaque service voit aussi ses propres pièces'],
  ['Infirmerie', 'Infirmerie', 'fiches santé, statistiques, carnet de bord'],
  ['Administration', 'Administration', 'utilisateurs, profils et droits'],
];
const NIVEAUX = ['Aucun', 'Lecture', 'Modification'];
const tous = n => Object.fromEntries(DOMAINES.map(([d]) => [d, n]));
const PROFILS_DEFAUT = {
  // Besoins particuliers et situation familiale : des colonnes en lecture seule (règle de colonnes R), « Modification » n'y ajoute rien : Lecture pour tous
  'Administrateur': { ...tous('Modification'), Besoins_particuliers: 'Lecture', Donnees_familiales: 'Lecture', Infirmerie: 'Aucun' },   // l'infirmerie reste réservée au profil CPE
  'Infirmier': { ...tous('Aucun'), Eleves: 'Lecture', Donnees_medicales: 'Lecture', Besoins_particuliers: 'Lecture', Statistiques: 'Lecture', Infirmerie: 'Modification' },
  'CPE': { ...tous('Aucun'), Eleves: 'Lecture', Donnees_medicales: 'Lecture', Besoins_particuliers: 'Lecture', Donnees_familiales: 'Lecture', Vie_scolaire: 'Modification', Statistiques: 'Lecture', Tableaux: 'Modification', Infirmerie: 'Modification' },
  'Direction': { ...tous('Lecture'), Donnees_bancaires: 'Aucun', Donnees_medicales: 'Aucun', Tableaux: 'Modification', Discipline: 'Modification', Secretariat: 'Modification', Infirmerie: 'Aucun', Administration: 'Aucun' },
  'Intendance': { ...tous('Aucun'), Eleves: 'Lecture', Donnees_bancaires: 'Modification', Fregata: 'Lecture', Intendance: 'Modification', Statistiques: 'Lecture', Tableaux: 'Modification', Journal: 'Lecture' },
  // Données médicales fermées à la vie scolaire (décision de l'établissement) : seuls le CPE et l'infirmerie lisent antécédents, allergies et traitements.
  // Situation familiale et pièces ouvertes à la vie scolaire (décision du 3 décembre 2026, alpha 0.73.4)
  'Vie scolaire': { ...tous('Aucun'), Eleves: 'Lecture', Donnees_familiales: 'Lecture', Vie_scolaire: 'Modification', Statistiques: 'Lecture', Tableaux: 'Modification' },
  'Secrétariat': { ...tous('Aucun'), Eleves: 'Modification', Besoins_particuliers: 'Lecture', Donnees_familiales: 'Lecture', Fregata: 'Modification', Vie_scolaire: 'Lecture', Statistiques: 'Lecture', Tableaux: 'Modification', Journal: 'Lecture' , Discipline: 'Modification' , Secretariat: 'Modification', Dossier_scolaire: 'Modification' },
  'Enseignant': { ...tous('Aucun'), Eleves: 'Lecture', Statistiques: 'Lecture', Tableaux: 'Modification' },
};
// Page du widget → domaine de droits (registre des pages, module 04 ; une page sans domaine est ouverte à tous)
const DOMAINE_PAGE = Object.fromEntries(PAGES_DU_WIDGET.filter(x => x.domaine).map(x => [x.p, x.domaine]));
const niveau = d => (S.droits || {})[d] || 'Modification';
const peutVoir = page => !DOMAINE_PAGE[page] || niveau(DOMAINE_PAGE[page]) !== 'Aucun';
const peutModifier = d => niveau(d) === 'Modification';
function erreurSi(domaine, msg) { if (niveau(domaine) !== 'Aucun') erreur(msg); }

// ----- Paramètres : chaque service a sa table (TABLE_PARAM) ; « Compléter l'installation » y range les réglages d'un document antérieur à l'alpha 0.73 -----
// P126 (alpha 0.73.11) : « webmail_hotes » (hôtes de webmail autorisés, module 10) est une clé de plus de Parametres_generaux, à part de « messagerie » :
// la règle existante de cette table la réserve à l'administration (toute clé autre que « messagerie » et les effectifs), sans règle nouvelle.
// Depuis l'alpha 0.73.13 (décision du 8 décembre 2026), une ligne de plus de la règle (REGLES, bloc Parametres_generaux) la réserve au seul
// propriétaire du document ; le bloc « Réglages de la messagerie » (module 10) n'offre la modification de la liste qu'à lui.
// P134 (alpha 0.73.12) : « accueil_profils » (organisation de l'accueil de chaque profil, module 05), de même réservée à l'administration.
// P132 (alpha 0.73.12) : « aide_questions » (questions de l'aide modifiées, masquées ou ajoutées par l'établissement, module 05 bis), de même.
const TABLE_PARAM = { annee: T_PGEN, formulaire: T_PGEN, classes: T_PGEN, regimes: T_PGEN, etablissement: T_PGEN, options: T_PGEN, sauvegarde: T_PGEN, tarifs: 'Pension_parametres', effectifs_historiques: T_PGEN, messagerie: T_PGEN, webmail_hotes: T_PGEN, aide_questions: T_PGEN, plans_internat: T_PVS, plans_icones: T_PVS, effectifs_octobre_classes: T_PGEN, vie_scolaire: T_PVS, services_notes: T_PGEN, discipline: 'Parametres_secretariat', accueil_profils: T_PGEN };
// ----- P67 : service des notes de chaque profil (notes entre services, module 26) -----
// Dans l'ordre : le réglage « Service des notes » du profil (Administration › Profils et droits, enregistré dans Parametres_generaux, clé
// « services_notes » : { nom du profil : service }), puis le service des huit profils de départ (SERVICES_DU_PROFIL, inchangé), puis, pour un
// profil créé par l'établissement, le service déduit du domaine qu'il peut modifier. Réglage absent, mal formé ou service inconnu : la suite de l'ordre.
const DOMAINES_SERVICE_NOTES = [['Administration', 'administration'], ['Vie_scolaire', 'viesco'], ['Infirmerie', 'infirmerie'], ['Intendance', 'intendance'],
  ['Secretariat', 'secretariat'], ['Discipline', 'secretariat'], ['Dossier_scolaire', 'secretariat']];
const serviceNotesDeduit = droits => { const d = droits && typeof droits === 'object' ? droits : {}; return (DOMAINES_SERVICE_NOTES.find(([dom]) => d[dom] === 'Modification') || [])[1] || ''; };
const serviceNotesRegle = (profil, reglage = S.servicesProfils) => { const R = reglage, r = R && typeof R === 'object' && !Array.isArray(R) && typeof profil === 'string' && Object.prototype.hasOwnProperty.call(R, profil) ? R[profil] : null;
  return typeof r === 'string' && r !== 'tous' && SERVICES_NOTES.some(s => s[0] === r) ? r : ''; };
// Sans réglage : le service du profil de départ, sinon celui déduit des droits
function servicesNotesAuto(profil, droits) {
  if (typeof profil === 'string' && Object.prototype.hasOwnProperty.call(SERVICES_DU_PROFIL, profil)) return [...SERVICES_DU_PROFIL[profil]];
  const d = serviceNotesDeduit(droits); return d ? [d] : [];
}
function servicesNotesDuProfil(profil, droits) { const r = serviceNotesRegle(profil); return r ? [r] : servicesNotesAuto(profil, droits); }
// Un réglage n'est lu que dans sa table : depuis l'alpha 0.73, plus aucun secours dans Pension_parametres (cette table s'écrit avec le seul droit
// Intendance, elle ne doit pas pouvoir fournir l'année, la correspondance, les effectifs d'octobre ou les réglages du secrétariat). Un document
// plus ancien retrouve ses réglages après « Compléter l'installation », qui les déplace dans leur table (preparerDocument).
// echec (alpha 0.73.11) : true si la table existe mais n'a pas pu être lue (lignes est alors vide sans que la table le soit) ; les autres appelants
// l'ignorent, comme avant. chargerMessagerie (module 10) s'en sert : une liste de webmails autorisés non lue ne vaut pas une liste vide.
async function paramLire(cle) {
  const tables = await listerTables(), cible = TABLE_PARAM[cle];
  let lignes = [], echec = false;
  const chercher = async t => { if (!tables.includes(t)) return null; try { lignes = enLignes(await grist.docApi.fetchTable(t)); return lignes.find(r => r.Cle === cle) || null; } catch (e) { echec = true; return null; } };
  const l = await chercher(cible);
  if (l) return { ligne: l, valeur: l.Valeur, lignes, echec };
  return { ligne: null, valeur: null, lignes, echec };
}
async function assurerTableParam(t) {
  if (!(await structureModifiable())) return;
  const tables = await listerTables();
  if (tables.includes(t)) return;
  await creerTableSuivie(t, [colSaisie('Cle'), colSaisie('Valeur'), colSaisie('Modifie_le', 'DateTime:Europe/Paris'), colSaisie('Modifie_par')], { declencheurs: DECL_MODIFIE });
}
// P89 : quand la ligne du réglage est cherchée ici, la table qui vient d'être lue sert aussi d'état d'avant pour « ↶ Annuler » (opts.avant,
// module 20) : elle n'est pas lue une seconde fois juste après. Une ligne fournie par l'appelant vient de la mémoire : l'état d'avant est alors relu.
async function paramEcrire(cle, valeur, ligne) {
  const t = TABLE_PARAM[cle];
  await assurerTableParam(t);
  let lue = null;
  if (!ligne) { try { lue = await grist.docApi.fetchTable(t); ligne = enLignes(lue).find(r => r.Cle === cle) || null; } catch (e) { lue = null; ligne = null; } }
  await appliquerActions([ligne ? ['UpdateRecord', t, ligne.id, { Valeur: valeur }] : ['AddRecord', t, null, { Cle: cle, Valeur: valeur }]], lue ? { avant: { [t]: lue } } : {});
}

// ----- Qui est connecté ? Grist remplit l'adresse de l'auteur d'une ligne de « Connexions » (formule user.Email) -----
// Sans écriture quand c'est possible : un compte ordinaire ne voit que ses propres lignes de « Connexions » (règle « chacun sa ligne ») ;
// si ce sont celles de l'adresse mémorisée sur ce navigateur, il est reconnu sans rien écrire. Sinon (administrateurs, premier passage), une ligne est ajoutée.
async function identifier() {
  if (S.moiExact) return;   // déjà identifié pendant cette session : pas de nouvelle écriture dans « Connexions »
  S.moi = null;
  try {
    const tables = await listerTables();
    if (!tables.includes(T_CNX)) return;
    let memo = null; try { memo = localStorage.getItem('gestion-eleves:moi'); } catch (e) { /* stockage indisponible */ }
    if (memo) {
      const vues = enLignes(await grist.docApi.fetchTable(T_CNX)).filter(x => x.Email), emails = new Set(vues.map(x => String(x.Email).trim()));
      let usr = []; try { if (tables.includes(T_USR)) usr = enLignes(await grist.docApi.fetchTable(T_USR)); } catch (e) { /* */ }
      if (emails.size === 1 && emails.has(memo) && usr.length <= 1 && (!usr.length || String(usr[0].Email || '').trim().toLowerCase() === memo.toLowerCase())) {
        S.moiExact = memo; S.moi = memo.toLowerCase(); return;
      }
    }
    const r = await appliquerActions([['AddRecord', T_CNX, null, {}]]), id = r.retValues[0];
    const lignes = enLignes(await grist.docApi.fetchTable(T_CNX)), moi = lignes.find(x => x.id === id);
    S.moiExact = moi && moi.Email ? String(moi.Email).trim() : null;   // adresse exacte (majuscules comprises) : c'est elle que les règles comparent
    S.moi = S.moiExact ? S.moiExact.toLowerCase() : null;
    try { if (S.moiExact) localStorage.setItem('gestion-eleves:moi', S.moiExact); } catch (e) { /* stockage indisponible */ }
    const vieilles = lignes.filter(x => x.id !== id && String(x.Email || '').trim().toLowerCase() === S.moi).map(x => x.id);
    if (vieilles.length) await appliquerActions([['BulkRemoveRecord', T_CNX, vieilles]]);
  } catch (e) { /* lecteur seul, ou table absente */ }
}
// P110 (alpha 0.73.13) : une seule règle pour retrouver la ligne de la personne connectée dans « Utilisateurs », celle qui décide de ses droits à
// l'ouverture (chargerProfil) et que reprennent la page Administration (avertissement d'adresse, mention « toi », confirmation avant de retirer sa
// propre ligne), la page « Mon accès » et le champ {utilisateur} des modèles (module 14 bis) : adresses comparées sans les espaces autour ni les
// majuscules ; une adresse vide ne correspond à personne ; si l'adresse de la personne n'a pas pu être lue (rôle Lecteur) et qu'une seule ligne est
// visible, c'est la sienne (les règles Grist ne montrent à un compte sans droit d'administration que sa ligne). Une adresse connue ne prend jamais
// la seule ligne visible d'une autre adresse (ou d'une ligne sans adresse) : c'est ce que fait déjà, pour les droits, le contrôle du module 30
// (chargerProfilControle, inchangé : propriétaire, accès complet ; sinon aucun droit). Relecture de l'alpha 0.73.13 : sans cette condition, le
// propriétaire qui n'avait déclaré qu'une autre personne voyait le nom de celle-ci dans {utilisateur} et la mention « toi » sur sa ligne.
const adresseComparable = v => String(v ?? '').trim().toLowerCase();
function maLigneUtilisateur(utilisateurs = S.utilisateurs, moi = S.moi) {
  const lignes = utilisateurs || [], cle = adresseComparable(moi);
  return cle ? (lignes.find(u => adresseComparable(u.Email) === cle) || null) : (lignes.length === 1 ? lignes[0] : null);
}
async function chargerProfil() {
  S.droits = null; S.profil = null; S.profilsActifs = false; S.utilisateurs = []; S.droitsProfils = []; S.domainesAbsents = [];
  let tables = [];
  try { tables = await listerTables(); } catch (e) { return; }
  let drtLisible = false, colsDrt = null, colsUsr = null;
  try { if (tables.includes(T_DRT)) { const t = await grist.docApi.fetchTable(T_DRT); colsDrt = Object.keys(t); S.droitsProfils = enLignes(t); drtLisible = true; } } catch (e) { /* non autorisé */ }
  if (!tables.includes(T_USR)) { S.profil = 'profils non installés'; return; }
  await identifier();
  try { const t = await grist.docApi.fetchTable(T_USR); colsUsr = Object.keys(t); S.utilisateurs = enLignes(t); } catch (e) { S.utilisateurs = []; }
  // alpha 0.73.3 : domaine d'une version récente sans sa colonne (« Compléter l'installation » pas encore fait). Une règle qui lit user.Acces.<domaine>
  // le trouve vide et ferme ses colonnes à tous sauf au propriétaire, alors que le widget applique PROFILS_DEFAUT : l'administration le signale
  S.domainesAbsents = DOMAINES.map(([d]) => d).filter(d => (colsDrt && !colsDrt.includes(d)) || (colsUsr && !colsUsr.includes(d)));
  if (!S.utilisateurs.length) {
    // Aucune ligne visible. Si « Droits_profils » reste lisible, les règles ne sont pas posées et personne n'est déclaré : installation en cours, tout reste ouvert.
    // Sinon les règles sont actives et ce compte n'est pas déclaré : aucun chapitre (Grist ne lui montrerait de toute façon aucune donnée).
    if (drtLisible) { S.profil = S.moi ? 'aucun utilisateur déclaré' : 'profils non installés'; return; }
    S.profilsActifs = true; S.droits = tous('Aucun'); S.profil = 'compte non déclaré'; return;
  }
  S.profilsActifs = true;
  const moi = maLigneUtilisateur();
  if (!moi) {
    // Le propriétaire du document n'est jamais bloqué, même s'il a oublié de se déclarer (Grist lui laisse de toute façon tout lire)
    if ((await etatRegles()).complet) { S.proprio = true; S.droits = { ...PROFILS_DEFAUT['Administrateur'] }; S.profil = 'propriétaire (à déclarer dans Utilisateurs)'; return; }
    // Compte inconnu = aucun droit
    S.droits = tous('Aucun'); S.profil = 'compte non déclaré'; return;
  }
  const ref = S.droitsProfils.find(p => p.Profil === moi.Profil) || PROFILS_DEFAUT[moi.Profil] || {};
  S.profil = moi.Profil || 'aucun profil';
  // Un domaine ajouté après l'installation (colonne absente) prend la valeur par défaut du profil
  S.droits = Object.fromEntries(DOMAINES.map(([d]) => [d, NIVEAUX.includes(moi[d]) ? moi[d] : NIVEAUX.includes(ref[d]) ? ref[d] : ((PROFILS_DEFAUT[moi.Profil] || {})[d] || 'Aucun')]));
}

// ----- Installation : création des tables et migration des paramètres -----
// P15 : rien de ce que l'installation ajoute (profils de départ, réglages, ligne de l'administrateur) ne s'inscrit dans « ↶ Annuler » :
// annuler « ajout (utilisateur) » retirerait l'administrateur qui vient d'être inscrit. Les ajouts faits ici portent sansAnnulation et sansCorbeille ;
// ceux des fonctions « assurer… » des autres modules sont retirés de la liste à la fin. Les annulations d'avant l'installation restent.
async function preparerDocument(emailAdmin) {
  const avant = new Set(S.annulations);
  try { return await installerDocument(emailAdmin); }
  finally { S.annulations = S.annulations.filter(a => avant.has(a)); majBoutonAnnuler(); }
}
const SANS_SUIVI = { sansAnnulation: true, sansCorbeille: true };
async function installerDocument(emailAdmin) {
  const tables = await listerTables(), actions = [];
  if (!tables.includes(T_DRT)) {
    await appliquerActions([['AddTable', T_DRT, [colSaisie('Profil'), ...DOMAINES.map(([d]) => colSaisie(d))]]]);
    actions.push(['BulkAddRecord', T_DRT, Object.keys(PROFILS_DEFAUT).map(() => null), { Profil: Object.keys(PROFILS_DEFAUT), ...Object.fromEntries(DOMAINES.map(([d]) => [d, Object.values(PROFILS_DEFAUT).map(p => p[d])])) }]);
  }
  else {
    // Domaines ajoutés dans une version plus récente : colonne dans Droits_profils, valeurs par défaut des profils connus
    const drt = await grist.docApi.fetchTable(T_DRT), manquants = DOMAINES.map(d => d[0]).filter(d => !(d in drt));
    if (manquants.length) {
      await appliquerActions(manquants.map(d => ['AddColumn', T_DRT, d, { type: 'Text', isFormula: false }]));
      await appliquerActions([['BulkUpdateRecord', T_DRT, drt.id, Object.fromEntries(manquants.map(d => [d, drt.Profil.map(p => (PROFILS_DEFAUT[p] || {})[d] || 'Aucun')]))]], SANS_SUIVI);
    }
  }
  if (tables.includes(T_USR)) {
    const usr = await grist.docApi.fetchTable(T_USR), manquants = DOMAINES.map(d => d[0]).filter(d => !(d in usr));
    if (manquants.length) await appliquerActions(manquants.map(d => ['AddColumn', T_USR, d, { type: 'Text', isFormula: true, formula: `Droits_profils.lookupOne(Profil=$Profil).${d} or "Aucun"` }]));
  }
  if (!tables.includes(T_USR)) {
    await appliquerActions([['AddTable', T_USR, [colSaisie('Email'), colSaisie('Nom'), colSaisie('Profil')]]]);
    // Droits recopiés du profil par formule : la propriété d'utilisateur « Acces » les lit directement
    await appliquerActions(DOMAINES.map(([d]) => ['AddColumn', T_USR, d, { type: 'Text', isFormula: true, formula: `Droits_profils.lookupOne(Profil=$Profil).${d} or "Aucun"` }]));
  }
  if (!tables.includes(T_CNX)) {
    await creerTableSuivie(T_CNX, [colSaisie('Email'), colSaisie('Le', 'DateTime:Europe/Paris')], { declencheurs: [['Email', 'user.Email'], ['Le', 'NOW()']], quand: 0 });
  }
  if (actions.length) await appliquerActions(actions, SANS_SUIVI);
  await assurerTableParam(T_PGEN); await assurerTableParam(T_PVS);
  // Tables des autres fonctions (pour que les règles puissent être posées dès maintenant)
  await assurerTablesSuivi(); await assurerTablesPension(); await assurerTableIntendance(); await assurerTableVerrous();
  await assurerTableVieScolaire(); await assurerTableWeekends(); await creerTablesSiBesoin(); await assurerTablesDiscipline(); await assurerTablesCandInf(); await assurerTablesV48(); await assurerTableAvoirs(); await assurerTableModeles(); await assurerTableDossier(); await assurerTableNotes();
  const t2 = await listerTables();
  if (!t2.includes(T_PTMP)) await appliquerActions([['AddTable', T_PTMP, [colSaisie('Titre'), colSaisie('Date'), colSaisie('Base'), colSaisie('Donnees')]]]);
  // Export FREGATA : créé vide (colonnes fixes), pour que sa règle se pose avec les autres ; le premier import ajoute les autres colonnes
  if (!t2.includes(T_FREG)) await appliquerActions([['AddTable', T_FREG, [{ ...colSaisie(idCol(EF.nom)), label: EF.nom }, { ...colSaisie(idCol(EF.naissance)), label: EF.naissance }, colSaisie('Importe_le'), colSaisie('Fichier')]]]);
  // Migration des paramètres rangés jusqu'ici dans Pension_parametres, seulement vers une table que cette installation vient de créer :
  // Pension_parametres s'écrit avec le seul droit Intendance, une clé qui y serait posée ne doit pas compléter une table de réglages existante.
  // Les lignes non reprises restent où elles sont (plus aucun écran ne les lit).
  const anciens = enLignes(await grist.docApi.fetchTable('Pension_parametres')).filter(r => TABLE_PARAM[r.Cle] && TABLE_PARAM[r.Cle] !== 'Pension_parametres' && !tables.includes(TABLE_PARAM[r.Cle]));
  for (const r of anciens) {
    const cible = TABLE_PARAM[r.Cle], deja = enLignes(await grist.docApi.fetchTable(cible)).find(x => x.Cle === r.Cle);
    if (!deja) await appliquerActions([['AddRecord', cible, null, { Cle: r.Cle, Valeur: r.Valeur }]], SANS_SUIVI);
  }
  if (anciens.length) await appliquerActions([['BulkRemoveRecord', 'Pension_parametres', anciens.map(r => r.id)]], { sansAnnulation: true });   // les lignes déplacées restent dans la corbeille
  // L'installateur devient administrateur
  const saisi = String(emailAdmin || '').trim(), email = S.moiExact && (!saisi || saisi.toLowerCase() === S.moi) ? S.moiExact : saisi || S.moiExact || '';
  if (email) {
    const users = enLignes(await grist.docApi.fetchTable(T_USR));
    const ex = users.find(u => String(u.Email || '').toLowerCase() === email.toLowerCase());
    if (!ex) await appliquerActions([['AddRecord', T_USR, null, { Email: email, Nom: '', Profil: 'Administrateur' }]], SANS_SUIVI);
    else if (ex.Email !== email) await appliquerActions([['UpdateRecord', T_USR, ex.id, { Email: email }]], SANS_SUIVI);
  }
}

// ----- Règles de permissions avancées à saisir dans Grist (une seule fois) -----
const R_ = d => `user.Acces.${d} not in ["Lecture", "Modification"]`, M_ = d => `user.Acces.${d} != "Modification"`;
const COLS_BANCAIRES = ['piece_a_joindre_rib_du_garant_financier_titulaire', 'piece_a_joindre_rib_du_garant_financier_iban', 'piece_a_joindre_rib_du_garant_financier_bic',
  'piece_a_joindre_rib_du_garant_financier_nom_de_la_banque', 'piece_a_joindre_rib_du_garant_financier'];
const COLS_MEDICALES = ['antecedents_medicaux_ou_chirurgicaux_de_l_eleve', 'allergie_s_de_l_eleve', 'votre_enfant_prend_t_il_un_traitement', 'indiquez_le_traitement_de_votre_enfant',
  'copie_du_carnet_de_vaccinations_avec_le_nom_de_l_apprenant', 'projet_personnalise_de_scolarisation_pps_de_votre_enfant'];
// Alpha 0.73.3 : besoins particuliers (PAP, PAI, PPS, leurs dates, aménagement d'épreuve) et situation familiale des responsables, pour le formulaire pilote
const COLS_BESOINS = ['votre_enfant_possede_t_il_un_plan_d_accompagnement_personnalise_pap', 'le_pap_de_votre_enfant_a_debute_le', 'votre_enfant_possede_t_il_un_plan_d_accompagnement_individualise_pai',
  'votre_enfant_possede_t_il_un_projet_personnalise_de_scolarisation_pps', 'le_pps_a_debute_le', 'votre_enfant_a_t_il_deja_beneficie_d_un_amenagement_d_epreuve'];
const COLS_FAMILIALES = [1, 2, 3].map(n => `quelle_est_la_situation_familiale_du_responsable_ou_referent_n_${n}`);
// Familles de colonnes protégées : [clé (protege, prot), domaine, titre, « aucune question … », ce qu'elle couvre]. Une colonne ne peut figurer que dans une
// règle de colonnes par table (Grist refuse le doublon : ACLRuleCollection.ts) : une colonne reconnue dans plusieurs familles va dans la première de PRIORITE_PROT.
const FAMILLES_PROT = [
  ['medicales', 'Donnees_medicales', 'Données médicales', 'de santé', 'Santé, traitements, allergies, médecin, urgence, document du PPS…'],
  ['bancaires', 'Donnees_bancaires', 'Données bancaires', 'bancaire', 'IBAN, BIC, RIB, mandat de prélèvement…'],
  ['besoins', 'Besoins_particuliers', 'Besoins particuliers', 'sur les besoins particuliers', 'PAI, PAP, PPS, leurs dates, aménagement d’épreuve, document du PAP…'],
  ['familiales', 'Donnees_familiales', 'Situation familiale et pièces', 'sur la situation familiale', 'Situation familiale, jugements, aide sociale à l’enfance, autorité parentale, profession des responsables, pièces d’identité, livret de famille…']];
const CLES_PROT = FAMILLES_PROT.map(f => f[0]), PRIORITE_PROT = ['bancaires', 'medicales', 'familiales', 'besoins'];
const DOMAINE_PROT = Object.fromEntries(FAMILLES_PROT.map(f => [f[0], f[1]])), TITRE_PROT = Object.fromEntries(FAMILLES_PROT.map(f => [f[0], f[2]]));
const COLS_DEFAUT_PROT = { medicales: COLS_MEDICALES, bancaires: COLS_BANCAIRES, besoins: COLS_BESOINS, familiales: COLS_FAMILIALES };
// La règle du propriétaire (user.Access in [OWNER], tout en vert) n'est plus à saisir : Grist l'ajoute lui-même en tête de chaque table
// quand la case « règles par défaut pour le groupe OWNER » est cochée. La vérification automatique la tolère.
const FORMULE_PROPRIETAIRE = 'user.Access in [OWNER]';
const EDITE_ELEVES = 'user.Acces.Eleves != "Modification" and user.Acces.Vie_scolaire != "Modification" and user.Acces.Intendance != "Modification"';
// Rappels sur Grist (vérifiés dans son code, version 1.7.23) : chaque lettre se juge seule (U ne demande pas R : sans règle, on modifie une ligne
// qu'on ne lit pas) ; pour C, rec et newRec désignent tous deux la ligne créée ; pour U, rec est la ligne avant et newRec la ligne après ;
// pour D, rec est la ligne supprimée. Une règle de colonnes ne porte que sur R et U : la création se règle dans la règle de table.
// Les colonnes Auteur, Email, Le… remplies par formule à la création prennent la valeur envoyée si on en fournit une : seule une règle les protège.
const SERVICE_DSC = r => `${M_('Dossier_scolaire')} and not (${r}.Service == "" and user.Acces.Administration == "Modification") and not (${r}.Service == "intendance" and user.Acces.Intendance == "Modification") and not (${r}.Service == "infirmerie" and user.Acces.Infirmerie == "Modification") and not (${r}.Service == "viesco" and user.Acces.Vie_scolaire == "Modification")`;
const CLES_EFFECTIFS = '["effectifs_historiques", "effectifs_octobre_classes"]';
const REGLES = [
  { tables: [T_USR], regles: [[`${R_('Administration')} and rec.Email != user.Email`, 'R'], [M_('Administration'), 'C U D']], note: 'Chacun ne voit que sa propre ligne, sauf l’administration.' },
  { tables: [T_DRT], regles: [[R_('Administration'), 'R'], [M_('Administration'), 'C U D']] },
  { tables: [T_CNX], regles: [[`rec.Email != user.Email and ${R_('Administration')}`, 'R'], ['user.Access != OWNER', 'U'], [`rec.Email != user.Email and ${M_('Administration')}`, 'C D']],
    note: 'Sert à reconnaître la personne connectée : chacun ne crée que sa propre ligne (adresse remplie par Grist), personne ne la modifie ; l’administration voit les adresses exactes pour les déclarer sans erreur.' },
  // P55 : tables de la démarche nommées d'après le numéro connu (« Demarche_<numéro>_… » tant qu'il ne l'est pas ; appliquerAnnee les renomme dès qu'il est lu)
  // _demandeurs reste lu avec les élèves : une information peut être reliée au déposant du dossier (civilité, nom, prénom, courriel du responsable 1, alpha 0.71)
  { tables: [tableDemarche('champs'), tableDemarche('demandeurs'), 'Sync_metadata'],
    regles: [[R_('Eleves'), 'R'], ['user.Access != OWNER', 'C U D']], note: 'Seule la synchronisation ' + SERVICE_INSCRIPTION + ' (compte propriétaire) écrit dans ces tables.' },
  // alpha 0.73.3 : la liste des dossiers (tous états) ne sert qu'à Administration › Synchronisation ; celle des instructeurs à aucun écran
  { tables: [tableDemarche('dossiers'), tableDemarche('instructeurs')],
    regles: [[R_('Administration'), 'R'], ['user.Access != OWNER', 'C U D']], note: 'Liste des dossiers (avec ceux non retenus) et des agents instructeurs : lue seulement par l’administration.' },
  // colonnes protégées : celles du formulaire relié (Administration › Formulaire), recalculées à chaque lecture de la correspondance (alpha 0.71)
  { tables: [tableDemarche('champs')], colonnes: [...COLS_BANCAIRES], protege: 'bancaires', regles: [[R_('Donnees_bancaires'), 'R']], note: 'Règle de colonnes : ajoute ces colonnes une par une dans la règle.' },
  { tables: [tableDemarche('champs')], colonnes: [...COLS_MEDICALES], protege: 'medicales', regles: [[R_('Donnees_medicales'), 'R']], note: 'Règle de colonnes.' },
  { tables: [tableDemarche('champs')], colonnes: [...COLS_BESOINS], protege: 'besoins', regles: [[R_('Besoins_particuliers'), 'R']],
    note: 'Règle de colonnes : PAI, PAP, PPS, leurs dates, aménagement d’épreuve (fermés à l’enseignement, à la vie scolaire et à l’intendance).' },
  { tables: [tableDemarche('champs')], colonnes: [...COLS_FAMILIALES], protege: 'familiales', regles: [[R_('Donnees_familiales'), 'R']],
    note: 'Règle de colonnes : situation familiale, jugements, aide sociale à l’enfance, pièces d’identité (fermés à tous sauf administration, direction, secrétariat et CPE).' },
  { tables: [T_COR], regles: [[R_('Eleves'), 'R'], [EDITE_ELEVES, 'C U D'], [`${M_('Eleves')} and rec.Colonne in ["_statut", "_date_sortie", "_motif_sortie", "_date_arrivee"]`, 'C U D'],
    ['newRec.Colonne in ["id", "dossier_number"] or newRec.Colonne != rec.Colonne', 'C U']],
    note: 'Corrections des fiches, lues partout : le statut, la sortie et l’arrivée (effectifs, pensions) ne changent qu’avec le droit Élèves en modification ; une correction ne vise jamais l’identifiant ni le numéro de dossier et ne change pas de colonne.' },
  { tables: [T_HORS], regles: [[R_('Eleves'), 'R'], [M_('Eleves'), 'C U D']], note: 'Élèves intégrés sans dossier ' + SERVICE_INSCRIPTION + ' : lus partout, ajoutés et retirés avec le droit Élèves en modification.' },
  { tables: [T_JOU], regles: [[`${R_('Journal')} and ${R_('Administration')}`, 'R'], [EDITE_ELEVES, 'C'], ['user.Access != OWNER', 'U'], [M_('Administration'), 'D']],
    note: 'Journal des modifications : une fois écrite, une entrée ne change plus (seuls l’archivage et le signalement, règle de colonnes suivante).' },
  { tables: [T_JOU], colonnes: ['Archive_le', 'Signale_le', 'Signale_a'], regles: [['user.Acces.Journal == "Modification" or user.Acces.Administration == "Modification"', 'U', 'autoriser']],
    note: 'Règle de colonnes, la seule en vert : archiver et signaler restent permis à qui a le journal ou l’administration en modification.' },
  { tables: [T_DEC, T_FREG], regles: [[R_('Fregata'), 'R'], [M_('Fregata'), 'C U D']], note: 'Décisions et export FREGATA (créé vide à l’installation : pose sa règle tout de suite).' },
  { tables: ['Pension_parametres', T_AJU, T_VER, T_INT, T_AVO], regles: [[R_('Intendance'), 'R'], [M_('Intendance'), 'C U D']] },
  { tables: [T_INT], colonnes: ['IBAN', 'BIC', 'Banque', 'Bureau', 'RIB', 'Lien_RIB', 'Mandat', 'Lien_mandat'], regles: [[R_('Donnees_bancaires'), 'R']], note: 'Règle de colonnes : coordonnées bancaires, et RIB et mandat des anciennes saisies (état et lien du fichier).' },
  { tables: [T_VSC, T_PTMP, T_PVS], regles: [[R_('Vie_scolaire'), 'R'], [M_('Vie_scolaire'), 'C U D']] },
  { tables: [T_WE], colonnes: ['Integre', 'Dossier'], regles: [[M_('Intendance'), 'U']], note: 'Règle de colonnes : seule l’intendance marque les nuits comme intégrées aux pensions, et une ligne ne passe pas d’un élève à un autre.' },
  { tables: [T_WE], regles: [[`${R_('Vie_scolaire')} and ${R_('Intendance')}`, 'R'], [`${M_('Vie_scolaire')} and ${M_('Intendance')}`, 'C U D'], [`${M_('Intendance')} and rec.Integre and rec.Integre != "[]"`, 'C D']],
    note: 'La vie scolaire coche les nuits, l’intendance les intègre aux pensions ; une ligne déjà intégrée ne se supprime ni ne se crée qu’à l’intendance.' },
  { tables: [T_TAB, T_VAL], regles: [[R_('Tableaux'), 'R'], [M_('Tableaux'), 'C U D']] },
  { tables: ['Candidatures'], regles: [[`${R_('Vie_scolaire')} and ${R_('Secretariat')}`, 'R'], [`${M_('Vie_scolaire')} and ${M_('Secretariat')}`, 'C U D']], note: 'Candidatures maître au pair (vie scolaire) et instances (secrétariat).' },
  { tables: ['Infirmerie_carnet', 'Infirmerie_sante'], regles: [[R_('Infirmerie'), 'R'], [M_('Infirmerie'), 'C U D']], note: 'Carnet de bord de l’infirmerie : données de santé confidentielles.' },
  { tables: ['Discipline_membres', 'Discipline_conseils', 'Parametres_secretariat'], regles: [[R_('Discipline'), 'R'], [M_('Discipline'), 'C U D']], note: 'Secrétariat : conseil de discipline.' },
  { tables: [T_DSC], regles: [[`${R_('Dossier_scolaire')} and rec.Service != "" and not (rec.Service == "intendance" and user.Acces.Intendance in ["Lecture", "Modification"]) and not (rec.Service == "infirmerie" and user.Acces.Infirmerie in ["Lecture", "Modification"]) and not (rec.Service == "viesco" and user.Acces.Vie_scolaire in ["Lecture", "Modification"])`, 'R'],
    [SERVICE_DSC('rec'), 'C U D'], [SERVICE_DSC('newRec'), 'U']],
    note: 'Dossier scolaire : le droit « Dossier scolaire » voit et modifie tout le dossier ; chaque service voit et modifie seulement ses pièces (colonne Service), sans pouvoir en faire entrer ni sortir une ligne ; la liste des pièces et les dates d’examen (Service vide) sont lisibles par tous, modifiables avec Dossier scolaire ou Administration en modification.' },
  { tables: [T_MOD], regles: [[`${M_('Secretariat')} and ${M_('Administration')} and ${M_('Discipline')}`, 'C U D']], note: 'Modèles des documents PDF : lisibles par tous (chaque PDF en a besoin), modifiables par le secrétariat, la discipline et l’administration.' },
  { tables: [T_PGEN], regles: [[`rec.Cle in ${CLES_EFFECTIFS} and ${M_('Statistiques')}`, 'C U D'], [`rec.Cle == "messagerie" and ${M_('Journal')}`, 'C U D'],
    [`rec.Cle not in ["effectifs_historiques", "effectifs_octobre_classes", "messagerie"] and ${M_('Administration')}`, 'C U D'], ['newRec.Cle != rec.Cle', 'U'],
    // P126 (alpha 0.73.13, décision du 8 décembre 2026) : la liste des webmails autorisés au seul propriétaire du document. Toutes les lignes de ce
    // bloc ne font que refuser : leur ordre ne change rien ; celle-ci vient en dernier pour s'ajouter simplement au bas d'un bloc déjà saisi.
    ['rec.Cle == "webmail_hotes" and user.Access != OWNER', 'C U D']],
    note: 'Réglages généraux, lisibles par tous : effectifs des années passées pour les statistiques, messagerie pour le journal, la liste des webmails autorisés (webmail_hotes) pour le seul propriétaire du document, tout le reste (année, classes, formulaire…) pour l’administration ; une clé ne se renomme pas.' },
  { tables: [T_CORB], regles: [[`(${R_('Administration')} and rec.Email != user.Email) or (rec.Domaine == "Infirmerie" and ${R_('Infirmerie')}) or (rec.Domaine == "Donnees_bancaires" and ${R_('Donnees_bancaires')})`, 'R'],
    [`(rec.Email != user.Email or rec.Table in ["${T_USR}", "${T_DRT}"]) and ${M_('Administration')}`, 'C'], ['user.Access != OWNER', 'U'], [`${M_('Administration')} and rec.Email != user.Email`, 'D']],
    note: 'Chacun voit et restaure ses propres suppressions, déposées à son adresse ; l’administration voit tout, sauf les données de santé et bancaires si son profil ne les ouvre pas, et seule elle dépose des utilisateurs ou des profils.' },
  { tables: [T_NOTES], regles: [[`rec.Service == "infirmerie" and ${R_('Infirmerie')} and rec.Email != user.Email`, 'R U D'], [R_('Eleves'), 'C U D'], [`${M_('Administration')} and rec.Email != user.Email`, 'C D']],
    note: 'Notes entre services (alpha 0.69) : chacun écrit, à son adresse, et lit les notes ; celles adressées à l’infirmerie restent entre l’infirmerie et leur auteur (ni lues, ni modifiées, ni effacées par les autres) ; seule l’administration ou l’auteur efface une note pour de bon.' },
  { tables: [T_NOTES], colonnes: ['Le', 'Auteur', 'Email'], regles: [['user.Access != OWNER', 'U']], note: 'Règle de colonnes : l’auteur, son adresse et la date d’une note ne se modifient pas.' },
  { tables: [T_NOTES], colonnes: ['Service', 'Texte', 'Dossier'], regles: [['rec.Email != user.Email', 'U']], note: 'Règle de colonnes : seul l’auteur change le destinataire, le texte ou l’élève d’une note (les autres la marquent lue ou la mettent à la corbeille).' },
  { tables: [T_JACC], regles: [[`${R_('Administration')} and rec.Email != user.Email`, 'R'], [`rec.Email != user.Email and ${M_('Administration')}`, 'C'], ['user.Access != OWNER', 'U'], [M_('Administration'), 'D']],
    note: 'Journal des consultations de données sensibles : chacun y ajoute ses propres consultations, seule l’administration le lit en entier et le purge ; rien ne s’y modifie.' },
];
// Règles par défaut (« Toutes ») : une table sans règle propre est lisible et modifiable par tout Éditeur (et lisible par les Lecteurs).
// On n'y ajoute aucun refus : Grist s'y reporte pour toute lettre qu'une règle de table ne tranche pas, ce qui fermerait aussi les tables voulues lisibles par tous.
// P79 : les deux tables où Grist range ses règles, lues en même temps (elles l'étaient l'une après l'autre). La promesse rendue peut servir à
// etatRegles puis à verifierRegles pour un même affichage (paramètre « lu ») : les règles ne sont alors lues qu'une fois. Rien n'est gardé au-delà.
function lireTablesRegles() {
  return Promise.all([grist.docApi.fetchTable('_grist_ACLResources'), grist.docApi.fetchTable('_grist_ACLRules')]).then(([res, regles]) => ({ res: enLignes(res), regles: enLignes(regles) }));
}
async function etatRegles(lu) {
  try {
    const { res, regles } = await (lu && typeof lu.then === 'function' ? lu : lireTablesRegles());
    const avecAcces = new Set(regles.filter(r => /user\.Acces\./.test(r.aclFormula || '')).map(r => r.resource));
    const tables = new Set(res.filter(r => avecAcces.has(r.id)).map(r => r.tableId));
    const attribut = regles.some(r => /"name"\s*:\s*"Acces"/.test(r.userAttributes || ''));
    // « complet » : le contenu des règles est lisible, ce que Grist réserve au propriétaire (pour les autres comptes, les règles sont vidées)
    return { tables, attribut, lisible: true, complet: regles.some(r => r.aclFormula || r.userAttributes) };
  } catch (e) { return { tables: new Set(), attribut: false, lisible: false, complet: false }; }
}
// Peut-on créer des tables ou des colonnes ? Tant que les profils ne sont pas actifs, oui (comportement d'origine).
// Ensuite, seul le propriétaire le fait : pour les autres comptes, une table « absente » de la liste est en réalité MASQUÉE par les
// permissions avancées (toutes les tables sont créées par l'installation). Tenter de la recréer bloquait l'enregistrement.
async function structureModifiable() {
  if (!S.profilsActifs || S.installation) return true;
  if (S.proprio === undefined) S.proprio = (await etatRegles()).complet;
  return S.proprio;
}

// Données médicales : seuls le CPE, l'infirmerie et l'administration les lisent (décision de l'établissement) ; tout autre profil qui les ouvre est signalé
// Domaines absents (S.domainesAbsents) qu'un bloc de règles lit : bloc à saisir seulement après « Compléter l'installation »
const domainesAbsentsBloc = b => (S.domainesAbsents || []).filter(d => b.regles.some(([c]) => new RegExp(`user\\.Acces\\.${d}\\b`).test(c)));
const libellesDomaines = L => L.map(d => `« ${(DOMAINES.find(x => x[0] === d) || [d, d])[1]} »`).join(', ');
const MSG_COMPLETER = 'Clique sur « Compléter l’installation » (onglet Installation, compte propriétaire) avant de saisir les nouvelles règles : tant que ces colonnes manquent dans Droits_profils et Utilisateurs, une règle qui les lit ferme ses colonnes à tous les profils, autorisés compris (seul le propriétaire les voit encore).';
const PROFILS_MEDICAUX = ['CPE', 'Infirmier', 'Administrateur'];
// Décisions du 3 décembre 2026 (docs/DECISIONS.md) : qui lit les besoins particuliers, qui lit la situation familiale et les pièces
const PROFILS_BESOINS = ['Administrateur', 'Direction', 'Secrétariat', 'CPE', 'Infirmier'], PROFILS_FAMILIAUX = ['Administrateur', 'Direction', 'Secrétariat', 'CPE', 'Vie scolaire'];
const ouvre = (p, d) => (p[d] || 'Aucun') !== 'Aucun';
const alertesMedicales = p => [
  ...(ouvre(p, 'Donnees_medicales') && !PROFILS_MEDICAUX.includes(p.Profil) ? ['« Données médicales » est ouvert : ce profil lit les antécédents, allergies et traitements de tous les élèves. Seuls le CPE, l’infirmerie et l’administration devraient les lire ; mets « Données médicales » à Aucun si ce n’est pas voulu.'] : []),
  // réglage de départ conservé, mais signalé : l'administration technique n'a pas besoin des dossiers de santé (constat 47)
  ...(ouvre(p, 'Donnees_medicales') && p.Profil === 'Administrateur' ? ['« Données médicales » est ouvert (réglage de départ) : l’administrateur lit les antécédents, allergies et traitements de tous les élèves. Mets-le à Aucun si l’administration du widget n’en a pas besoin.'] : []),
  ...(ouvre(p, 'Besoins_particuliers') && !PROFILS_BESOINS.includes(p.Profil) ? ['« Besoins particuliers » est ouvert : ce profil lit les PAI, PAP, PPS et aménagements d’épreuve de tous les élèves. L’établissement les réserve à l’administration, la direction, le secrétariat, le CPE et l’infirmerie ; mets-le à Aucun si ce n’est pas voulu.'] : []),
  ...(ouvre(p, 'Donnees_familiales') && !PROFILS_FAMILIAUX.includes(p.Profil) ? ['« Situation familiale et pièces » est ouvert : ce profil lit la situation familiale, les jugements, le suivi par l’aide sociale à l’enfance et les pièces d’identité. L’établissement les réserve à l’administration, la direction, le secrétariat, le CPE et la vie scolaire ; mets-le à Aucun si ce n’est pas voulu.'] : [])];

// Adresse d'un utilisateur (P23) : même contrôle à l'ajout, à l'ajout d'une liste et à la modification dans le tableau.
// Rend le message du refus, ou '' ; saufId : la ligne en cours de modification, qui n'est pas son propre doublon.
const ADRESSE_UTILISATEUR = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
function refusAdresseUtilisateur(email, saufId = null) {
  if (!ADRESSE_UTILISATEUR.test(email)) return 'Adresse email invalide.';
  if (S.utilisateurs.some(u => u.id !== saufId && String(u.Email || '').trim().toLowerCase() === email.toLowerCase())) return 'Cette adresse est déjà déclarée.';
  return '';
}
async function vueAdmin() {
  const onglet = S.adminOnglet || (ETAB.termine ? (S.profilsActifs ? 'utilisateurs' : 'installation') : 'demarrage');
  const tables = await listerTables().catch(() => []);
  const installe = tables.includes(T_USR) && tables.includes(T_DRT) && tables.includes(T_CNX);
  // P79 : les règles de Grist ne sont lues que par les onglets qui s'en servent (Installation, Règles Grist), et une seule fois par affichage :
  // l'onglet « Règles Grist » passe la même lecture à verifierRegles. Les autres onglets (un clic sur ↑ ou ↓ dans les classes…) ne les lisent plus ;
  // la liste de mise en place les lit elle-même, une fois (etapesDemarrage).
  const ongletRegles = !['demarrage', 'installation', 'utilisateurs', 'profils', 'annee', 'formulaire', 'classes', 'regimes', 'synchro', 'donnees'].includes(onglet);
  const luRegles = onglet === 'installation' || ongletRegles ? lireTablesRegles() : null; if (luRegles) luRegles.catch(() => { /* refus de Grist : etatRegles et verifierRegles le rendent « non lisible » */ });
  const etatR = luRegles ? await etatRegles(luRegles) : null;
  const profils = S.droitsProfils.map(p => p.Profil).filter(Boolean);
  const nbUtil = p => S.utilisateurs.filter(u => u.Profil === p).length;
  const sel = (v, opts, attr) => `<select ${attr}>${opts.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  const couleurNiv = n => ({ Aucun: 'non', Lecture: 'lecture', Modification: 'oui' })[n] || 'non';
  const absents = S.domainesAbsents || [], alerteAbsents = absents.length && installe ? `<div class="import-zone" style="border-style:solid;background:#fdecea;display:block"><strong>Installation à compléter :</strong> ${pl(absents.length, 'droit nouveau', 'droits nouveaux')} sans colonne dans Droits_profils ou Utilisateurs (${esc(libellesDomaines(absents))}). ${esc(MSG_COMPLETER)}</div>` : '';
  let corps = '';
  if (onglet === 'installation') {
    const attendues = TABLES_INSTALLEES();   // registre des tables (module 20, 20.7 bis)
    corps = `<p class="intro">L’installation crée les tables des profils et toutes les tables du widget (pour pouvoir poser les règles dès maintenant), déplace les réglages de la vie scolaire et les réglages généraux hors de « Pension_parametres », et t’enregistre comme administrateur. Elle doit être faite par le <strong>propriétaire</strong> du document.</p>
      ${alerteAbsents}
      <div class="conteneur-table"><table class="travail"><thead><tr><th>Table</th><th>État</th></tr></thead><tbody>${attendues.map(t => `<tr><td class="s">${esc(t)}</td><td class="s">${tables.includes(t) ? ([T_DRT, T_USR].includes(t) && absents.length ? '<span style="color:var(--rouge)">présente, colonnes de droits à ajouter</span>' : '✓ présente') : !S.profilsActifs || etatR.complet ? '<span style="color:var(--rouge)">à créer</span>' : '<span class="note" style="margin:0">non visible avec ton profil</span>'}</td></tr>`).join('')}</tbody></table></div>
      <fieldset style="margin-top:14px"><legend>Installer</legend>
        <label class="champ"><div class="lbl">Ton adresse (compte Grist), qui sera administrateur</div><input type="text" id="adm-email" value="${esc(S.moi || '')}" placeholder="${esc(exempleAdresse())}" style="width:320px"></label>
        <div class="actions" style="margin-top:10px">${peutModifier('Administration') ? `<button class="bouton" id="adm-installer">${installe ? 'Compléter l’installation' : 'Installer les profils'}</button>`
          : '<span class="note" style="margin:0">Ton profil consulte l’administration sans la modifier : l’installation se lance avec un profil qui peut la modifier.</span>'}</div></fieldset>`;
  } else if (onglet === 'utilisateurs') {
    let connexions = [];
    try { if (tables.includes(T_CNX)) connexions = enLignes(await grist.docApi.fetchTable(T_CNX)).filter(c => c.Email).sort((a, b) => (b.Le || 0) - (a.Le || 0)); } catch (e) { /* non autorisé */ }
    const vus = new Set(); connexions = connexions.filter(c => { const k = String(c.Email).toLowerCase() + '|' + c.Email; if (vus.has(k)) return false; vus.add(k); return true; });
    corps = `<p class="intro">Déclare chaque personne avec l’adresse exacte de son compte Grist (celle des « Dernières connexions ») et choisis son profil. Les droits changent immédiatement.</p>
      <div class="conteneur-table plein"><table class="travail"><thead><tr><th class="t">Nom</th><th class="t">Adresse email</th><th class="t">Profil</th><th>Droits (résumé)</th><th></th></tr></thead>
      <tbody>${[...S.utilisateurs].sort((a, b) => String(a.Profil).localeCompare(String(b.Profil)) || String(a.Nom).localeCompare(String(b.Nom))).map(u => `<tr>
        <td class="t"><input type="text" data-usr="${u.id}" data-champ="Nom" value="${esc(u.Nom || '')}" style="width:100%"></td>
        <td class="t"><input type="text" data-usr="${u.id}" data-champ="Email" value="${esc(u.Email || '')}" style="width:100%;min-width:220px"></td>
        <td class="t">${sel(u.Profil, [...new Set([...profils, u.Profil].filter(Boolean))], `data-usr="${u.id}" data-champ="Profil"`)}</td>
        <td class="s" style="white-space:normal;font-size:12px">${DOMAINES.filter(([d]) => u[d] && u[d] !== 'Aucun').map(([d, l]) => `${esc(l)} : ${u[d] === 'Modification' ? 'modif.' : 'lecture'}`).join(' · ') || '<span class="note">aucun droit</span>'}${u === maLigneUtilisateur() ? ' <span class="mini">toi</span>' : ''}</td>
        <td><button class="retirer" data-usr-suppr="${u.id}" title="Retirer cet utilisateur">✕</button></td></tr>`).join('') || '<tr><td colspan="5" class="vide">Aucun utilisateur.</td></tr>'}</tbody></table></div>
      ${connexions.length ? `<section class="graphe" style="margin-top:14px"><h2>Dernières connexions (adresses exactes connues de Grist)</h2>
        <p class="note" style="margin-top:0">Grist retrouve le profil sans tenir compte des majuscules, mais la règle « chacun voit sa propre ligne » compare l’adresse <strong>exactement</strong> : déclare les personnes avec l’adresse telle qu’elle figure ici.</p>
        <table class="travail"><thead><tr><th>Adresse</th><th>Dernière visite</th><th>Situation</th><th></th></tr></thead><tbody>${connexions.map(c => { const u = S.utilisateurs.find(x => String(x.Email || '').toLowerCase() === String(c.Email || '').toLowerCase());
          const etatC = !u ? 'non déclarée' : u.Email !== c.Email ? `déclarée en « ${u.Email} » (majuscules différentes : Grist applique les droits du profil, mais la personne ne voit pas sa ligne et le widget ne lui ouvre aucun chapitre ; corrige l’adresse)` : `déclarée : ${u.Profil}`;
          return `<tr><td class="s"><code>${esc(c.Email)}</code></td><td class="s">${esc(dateHeure(c.Le))}</td><td class="s" style="white-space:normal;${!u || u.Email !== c.Email ? 'color:var(--rouge)' : ''}">${esc(etatC)}</td>
            <td>${!u ? `<button class="bouton second petit" data-cnx-ajouter="${esc(c.Email)}">Déclarer</button>` : u.Email !== c.Email ? `<button class="bouton petit" data-cnx-corriger="${u.id}" data-email="${esc(c.Email)}">Corriger l’adresse</button>` : ''}</td></tr>`; }).join('')}</tbody></table></section>` : ''}
      <fieldset style="margin-top:14px"><legend>Ajouter</legend><div class="actions">
        <input type="text" id="nv-nom" placeholder="Nom"><input type="text" id="nv-email" placeholder="${esc(exempleAdresse('adresse'))}" style="width:240px">${sel(profils[0], profils, 'id="nv-profil"')}
        <button class="bouton" id="nv-ajouter">Ajouter</button></div>
        <p class="note">Ajout en série : colle une personne par ligne sous la forme « Nom ; email ; profil ».</p>
        <textarea id="nv-lot" rows="4" style="width:100%;font:inherit;padding:6px;border:1px solid var(--trait);border-radius:6px" placeholder="Dupont Marie ; ${esc(exempleAdresse('marie.dupont'))} ; ${esc(profils.includes('Vie scolaire') ? 'Vie scolaire' : profils[0] || 'Vie scolaire')}"></textarea>
        <div class="actions" style="margin-top:6px"><button class="bouton second" id="nv-lot-ajouter">Ajouter la liste</button></div></fieldset>`;
  } else if (onglet === 'profils') {
    corps = `${alerteAbsents}<p class="intro">Une ligne par domaine (avec ce qu’il ouvre), une colonne par profil : choisis le niveau d’accès de chaque profil, <strong>Aucun</strong> (invisible), <strong>Lecture</strong> ou <strong>Modification</strong>. Le changement s’applique à tous les utilisateurs du profil.</p>
      <div class="conteneur-table plein"><table class="travail droits sans-tri"><thead><tr><th class="dom-tete">Domaine</th>${S.droitsProfils.map(p => { const n = nbUtil(p.Profil);
        return `<th class="prof-tete"><span class="prof-nom">${esc(p.Profil)}${n ? '' : ` <button class="retirer" data-drt-suppr="${p.id}" title="Supprimer ce profil (aucun utilisateur)">✕</button>`}</span><small>${n ? `${n} utilisateur${n > 1 ? 's' : ''}` : 'aucun utilisateur'}</small></th>`; }).join('')}</tr></thead>
      <tbody>${DOMAINES.map(([d, l, x]) => `<tr><td class="s dom"><strong>${esc(l)}</strong><small>${esc(x)}</small></td>${S.droitsProfils.map(p => absents.includes(d) ? `<td class="t niv-non"><select disabled title="Colonne absente : onglet Installation, « Compléter l’installation »" aria-label="${esc(p.Profil)} · ${esc(l)} : à installer"><option>à installer</option></select></td>`
        : `<td class="t niv-${couleurNiv(p[d])}">${sel(p[d] || 'Aucun', NIVEAUX, `data-drt="${p.id}" data-dom="${d}" aria-label="${esc(p.Profil)} · ${esc(l)}"`)}</td>`).join('')}</tr>`).join('')}</tbody>
        <tfoot><tr class="svc-notes"><td class="s dom"><strong>Service des notes</strong><small>notes entre services reçues par défaut ; chacun choisit ensuite ses services dans le panneau des notes</small></td>${S.droitsProfils.map(p => { const regle = serviceNotesRegle(p.Profil), auto = servicesNotesAuto(p.Profil, p).map(libServiceNote).join(', ');
          return `<td class="t"><select data-svc-notes="${esc(p.Profil)}" aria-label="${esc(p.Profil)} · Service des notes" ${peutModifier('Administration') ? '' : 'disabled'}><option value="">${esc(`Automatique (${auto || 'aucun service'})`)}</option>${SERVICES_NOTES.filter(([k]) => k !== 'tous').map(([k, l]) => `<option value="${esc(k)}" ${k === regle ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></td>`; }).join('')}</tr></tfoot></table></div>
      ${(() => { const pb = S.droitsProfils.map(p => [p.Profil, [...incoherences(p), ...alertesMedicales(p)]]).filter(([, l]) => l.length);
        return pb.length ? `<div class="import-zone" style="border-style:solid;background:#fdecea;margin-top:12px;display:block"><strong>Réglages incohérents :</strong><ul style="margin:6px 0 0 18px;padding:0">${pb.map(([n, l]) => l.map(x => `<li><strong>${esc(n)}</strong> : ${esc(x)}</li>`).join('')).join('')}</ul></div>` : ''; })()}
      <div class="actions" style="margin-top:12px"><input type="text" id="nv-prof" placeholder="Nom du nouveau profil (ex. Infirmerie)"><button class="bouton second" id="nv-prof-ajouter">Ajouter un profil</button></div>
      <p class="note">Rappel : « Données bancaires », « Données médicales », « Besoins particuliers » et « Situation familiale et pièces » protègent des colonnes dans les tables ; ils n’ouvrent pas de page (Lecture et Modification y reviennent au même).</p>`;
  } else if (onglet === 'demarrage') corps = await ongletDemarrage();
  else if (onglet === 'annee') corps = await ongletAnnee();
  else if (onglet === 'formulaire') corps = await ongletFormulaire();
  else if (onglet === 'classes') corps = await ongletClasses();
  else if (onglet === 'regimes') corps = await ongletRegimes();
  else if (onglet === 'synchro') corps = await ongletSynchro();
  else if (onglet === 'donnees') corps = await ongletDonnees();
  else {
    const verif = await verifierRegles(luRegles), etatBloc = (i, t) => verif.lisible ? (verif.blocs.find(x => x.bloc === i && x.table === t) || {}).etat : null;
    const ok = t => etatR.tables.has(t);
    corps = `${alerteAbsents}<p class="intro">Ces règles sont à saisir <strong>une seule fois</strong> dans Grist (menu Permissions avancées). Ensuite, tout se règle depuis les onglets Utilisateurs et Profils.</p>
      ${etatR.lisible ? `<p class="${etatR.attribut ? 'note' : 'motifs-cas'}">${etatR.attribut ? '✓ La propriété d’utilisateur « Acces » est installée.' : '✗ La propriété d’utilisateur « Acces » n’est pas encore créée (étape 4).'}</p>` : '<p class="note">État des règles non vérifiable depuis le widget.</p>'}
      <ol class="etapes">
        <li>Dans Permissions avancées, rubrique <strong>Règles spéciales</strong>, ouvre « Droits d’édition de la structure » et <strong>décoche la case qui autorise les Éditeurs à modifier la structure</strong>. Si elle est cochée, un Éditeur peut écrire des formules qui lisent toutes les tables, et modifier le widget et la structure du document : toutes les règles ci-dessous seraient contournables. Ensuite, seul un propriétaire crée des tables ou des colonnes (installation, premier import FREGATA).</li>
        <li>Dans <strong>Gérer les utilisateurs</strong> (menu de partage du document), mets « Hériter des droits d’accès » sur <strong>Aucun</strong> et contrôle la liste : les propriétaires et membres de l’espace d’équipe ont sinon accès au document sans y avoir été invités, et <strong>tout propriétaire du document voit toutes les données</strong>, quel que soit son profil dans le widget. Garde une ou deux personnes nommées comme propriétaires et n’active pas l’accès public.</li>
        <li><strong>Vérifie</strong> que ta propre adresse figure dans l’onglet Utilisateurs avec le profil Administrateur (sinon tu te bloquerais l’accès).</li>
        <li>Dans Permissions avancées, clique sur <strong>Ajouter des propriétés d’utilisateur</strong> : Nom <code>Acces</code>, Table <code>Utilisateurs</code>, Attribut <code>user.Email</code>, Colonne <code>Email</code>.</li>
        <li>Coche en haut de la page la case <strong>« Pour chaque ajout de règle pour une table, ajouter automatiquement une règle donnant tous les droits au groupe OWNER »</strong> : Grist place lui-même la ligne <code>user.Access in [OWNER]</code> en tête de chaque table. Tu n’as donc <strong>pas</strong> à la saisir : les blocs ci-dessous ne la montrent plus.</li>
        <li>Pour chaque bloc ci-dessous, dans l’ordre des lignes : <strong>Ajouter des règles pour la table</strong> (ou « Ajouter une règle de colonnes »), colle la condition avec le bouton « Copier », puis clique sur les lettres indiquées pour les passer en <strong>rouge</strong> (refusé), ou en vert quand le bloc l’indique. Les autres lettres restent neutres. Une même table peut avoir une règle de table et une ou deux règles de colonnes (une colonne ne figure que dans une seule).</li>
        <li>Clique sur <strong>Enregistrer</strong>, puis teste avec <strong>Voir en tant que</strong>.</li>
      </ol>
      ${rapportRegles(verif)}
      ${REGLES.map((b, i) => b.vide ? '' : domainesAbsentsBloc(b).length ? `<section class="graphe regle" style="border-color:var(--rouge)"><h2>${b.tables.map(esc).join(', ')}${b.colonnes ? ' · colonnes' : ''} : à saisir plus tard</h2>
        <p class="motifs-cas" style="margin-top:0">Cette règle lit ${esc(libellesDomaines(domainesAbsentsBloc(b)))}, qui n’existe pas encore dans Droits_profils ou Utilisateurs. ${esc(MSG_COMPLETER)}</p></section>` : `<section class="graphe regle"><h2>${b.tables.map(t => `${etatBloc(i, t) ? ({ conforme: '✓ ', absente: '○ ', différente: '✗ ' })[etatBloc(i, t)] : etatR.lisible ? (ok(t) ? '✓ ' : '○ ') : ''}${esc(t)}`).join(', ')}${b.colonnes ? ' · colonnes' : ''}</h2>
        ${b.colonnes ? `<p class="note" style="margin-top:0">Colonnes : ${b.colonnes.map(c => `<code>${esc(c)}</code>`).join(' ')}</p>` : ''}
        <table class="travail"><thead><tr><th>Condition</th><th>Lettres à cliquer</th><th></th></tr></thead><tbody>${b.regles.map(([c, p, t]) => `<tr><td class="s" style="white-space:normal"><code>${esc(c)}</code></td>
          <td class="s">${t === 'autoriser' ? `<strong style="color:var(--vert)">${esc(p)} en vert</strong>` : `<strong style="color:var(--rouge)">${esc(p)} en rouge</strong>`}</td><td><button class="bouton second petit" data-copier-regle="${esc(c)}">Copier</button></td></tr>`).join('')}</tbody></table>
        ${b.note ? `<p class="note">${esc(b.note)}</p>` : ''}</section>`).join('')}
      <section class="graphe regle"><h2>Règles par défaut (« Toutes »)</h2>
        <p class="note" style="margin-top:0">Garde seulement les deux lignes d’origine, <code>user.Access in [EDITOR, OWNER]</code> tout en vert et <code>user.Access in [VIEWER]</code> avec seulement R en vert (Grist y enregistre aussi la case de l’étape 1, mais l’affiche dans les Règles spéciales). Attention : une table <strong>sans règle propre</strong> est donc lisible et modifiable par <strong>tout Éditeur</strong>, et lisible par les Lecteurs ; c’est pourquoi chaque table du widget a son bloc ci-dessus. N’ajoute pas de refus ici : Grist s’y reporte aussi pour les lettres qu’une règle de table laisse neutres, ce qui fermerait les tables voulues lisibles par tous (corrections, modèles, réglages généraux…).</p></section>
      ${(() => { const connues = new Set(REGLES.flatMap(b => b.tables)), sans = tables.filter(t => !connues.has(t) && !/^_grist/.test(t));
        return sans.length ? `<section class="graphe regle" style="border-color:var(--ocre)"><h2>Tables sans règle propre (${sans.length})</h2>
          <p class="note" style="margin-top:0">Elles suivent les règles par défaut ci-dessus : ${sans.map(t => `<code>${esc(t)}</code>`).join(' ')}. Tout Éditeur peut les lire et les modifier. Si l’une d’elles contient des données personnelles, ajoute-lui une règle de table <code>user.Access != OWNER</code> avec R, C, U et D en rouge, puis rouvre-la ensuite aux profils qui en ont besoin.</p></section>` : ''; })()}
      <p class="note">R = lire, C = créer, U = modifier, D = supprimer. Dans une condition, <code>rec</code> désigne la ligne telle qu’elle est (pour une création : la ligne créée) et <code>newRec</code> la ligne telle qu’elle sera après une modification.</p>`;
  }
  $('#vue').innerHTML = `<div class="page" style="max-width:1300px">
    <h1>Administration</h1>
    ${(() => { const moi = S.moiExact && maLigneUtilisateur();   // P110 : correction proposée seulement pour la même adresse écrite autrement
      return moi && moi.Email !== S.moiExact && adresseComparable(moi.Email) === adresseComparable(S.moiExact) ? `<div class="import-zone" style="border-style:solid;background:#fdecea"><span><strong>Attention :</strong> ton adresse est enregistrée « ${esc(moi.Email)} » mais Grist te connaît sous « ${esc(S.moiExact)} ». Grist applique bien les droits de ton profil (il ignore les majuscules), mais la règle « chacun voit sa propre ligne » compare l’adresse exactement : corrige-la.</span>
        <button class="bouton" data-cnx-corriger="${moi.id}" data-email="${esc(S.moiExact)}">Corriger</button></div>` : ''; })()}
    <p class="note" style="margin:0 0 8px">Connecté : <strong>${esc(S.moiExact || S.moi || 'adresse non détectée')}</strong> · profil : <strong>${esc(S.profil || '–')}</strong>${!S.profilsActifs ? ' · <span style="color:var(--ocre)">profils pas encore actifs : tout le monde voit tout</span>' : ''}</p>
    <div class="statuts" role="tablist">${[['demarrage', 'Liste de mise en place'], ['installation', 'Installation'], ['utilisateurs', `Utilisateurs (${S.utilisateurs.length})`], ['profils', `Profils et droits (${S.droitsProfils.length})`], ['regles', 'Règles Grist'], ['annee', 'Année scolaire'], ['formulaire', `Formulaire${(S.colonnesSource || []).some(c => ['manquante', 'ambiguë'].includes(c.etat)) ? ' <span class="compteur-alerte">!</span>' : ''}`], ['classes', `Classes${(S.classes || []).some(c => c.nouvelle) ? ` <span class="compteur-alerte">${S.classes.filter(c => c.nouvelle).length}</span>` : ''}`], ['regimes', `Régimes${nouveauxRegimes().length ? ` <span class="compteur-alerte">${nouveauxRegimes().length}</span>` : ''}`], ['synchro', 'Synchronisation'], ['donnees', 'Données et RGPD']].map(([k, l]) =>
      `<button role="tab" data-adm="${k}" aria-selected="${onglet === k}" ${!['installation', 'demarrage'].includes(k) && !installe ? 'disabled' : ''}>${l}</button>`).join('')}</div>
    ${corps}</div>`;
  $('#vue').querySelectorAll('[data-adm]').forEach(b => b.addEventListener('click', () => { S.adminOnglet = b.dataset.adm; S.classesBrouillon = null; S.regimesBrouillon = null; vueAdmin(); }));
  if (onglet === 'demarrage') brancherDemarrage();
  if (onglet === 'annee') brancherAnnee();
  if (onglet === 'formulaire') brancherFormulaire();
  if (onglet === 'classes') brancherClasses();
  if (onglet === 'regimes') brancherRegimes();
  if (onglet === 'synchro') brancherSynchro();
  if (onglet === 'donnees') { brancherDonnees(); if (S._restauration) apercuRestauration(); }
  const recharger = async msg => { await chargerProfil(); etat(msg); vueAdmin(); };
  const agir = async (actions, msg) => { try { await appliquerActions(actions); await recharger(msg); } catch (err) { erreur('Action impossible (droits insuffisants ?) : ' + err.message); } };
  if ($('#adm-installer')) $('#adm-installer').addEventListener('click', async () => {
    try { etat('Installation…'); S.installation = true; await preparerDocument($('#adm-email').value); S.installation = false; S.proprio = undefined; S.proprioDocument = null; S.adminOnglet = 'utilisateurs'; await Promise.all([chargerPlans(), chargerHistorique(), chargerMessagerie()]); await recharger('Installation terminée'); }
    catch (err) { S.installation = false; etat(''); erreur('Installation impossible (il faut être propriétaire du document) : ' + err.message); }
  });
  $('#vue').querySelectorAll('[data-usr]').forEach(el => el.addEventListener('change', () => {
    const v = el.value.trim();
    if (el.dataset.champ === 'Email') {   // P23 : forme de l'adresse et doublon (sans tenir compte des majuscules) ; refusée, l'adresse enregistrée revient dans la case
      const id = Number(el.dataset.usr), u = S.utilisateurs.find(x => x.id === id), refus = refusAdresseUtilisateur(v, id);
      if (refus) { el.value = u ? u.Email || '' : ''; return erreur(`${refus} L’adresse n’a pas été modifiée.`); }
    }
    agir([['UpdateRecord', T_USR, Number(el.dataset.usr), { [el.dataset.champ]: v }]], 'Utilisateur mis à jour');
  }));
  $('#vue').querySelectorAll('[data-usr-suppr]').forEach(b => b.addEventListener('click', () => {
    const u = S.utilisateurs.find(x => x.id === Number(b.dataset.usrSuppr));
    if (u && u === maLigneUtilisateur() && !confirmerAuto(b)) return;
    agir([['RemoveRecord', T_USR, Number(b.dataset.usrSuppr)]], 'Utilisateur retiré');
  }));
  if ($('#nv-ajouter')) $('#nv-ajouter').addEventListener('click', () => {
    const email = $('#nv-email').value.trim(), refus = refusAdresseUtilisateur(email);
    if (refus) return erreur(refus);
    agir([['AddRecord', T_USR, null, { Nom: $('#nv-nom').value.trim(), Email: email, Profil: $('#nv-profil').value }]], 'Utilisateur ajouté');
  });
  $('#vue').querySelectorAll('[data-cnx-ajouter]').forEach(b => b.addEventListener('click', () => { $('#nv-email').value = b.dataset.cnxAjouter; $('#nv-nom').focus(); etat('Choisis le nom et le profil, puis clique sur Ajouter.'); }));
  $('#vue').querySelectorAll('[data-cnx-corriger]').forEach(b => b.addEventListener('click', () => agir([['UpdateRecord', T_USR, Number(b.dataset.cnxCorriger), { Email: b.dataset.email }]], 'Adresse corrigée')));
  if ($('#nv-lot-ajouter')) $('#nv-lot-ajouter').addEventListener('click', () => {
    const connus = new Set(S.utilisateurs.map(u => String(u.Email || '').toLowerCase())), refus = [], ajouts = [];
    $('#nv-lot').value.split('\n').map(l => l.trim()).filter(Boolean).forEach(l => {
      const [nom, email, profil] = l.split(/[;\t]/).map(x => (x || '').trim()), em = (email || '');
      const p = profils.find(x => norm(x) === norm(profil)) || null;
      if (!ADRESSE_UTILISATEUR.test(em) || connus.has(em.toLowerCase()) || !p) { refus.push(l); return; }
      connus.add(em.toLowerCase()); ajouts.push({ Nom: nom, Email: em, Profil: p });
    });
    if (refus.length) erreur(`Lignes ignorées (adresse invalide, déjà déclarée ou profil inconnu) : ${refus.join(' | ')}`);
    if (ajouts.length) agir([['BulkAddRecord', T_USR, ajouts.map(() => null), { Nom: ajouts.map(a => a.Nom), Email: ajouts.map(a => a.Email), Profil: ajouts.map(a => a.Profil) }]], `${ajouts.length} utilisateur(s) ajouté(s)`);
  });
  $('#vue').querySelectorAll('[data-drt]').forEach(el => el.addEventListener('change', () => {
    const p = S.droitsProfils.find(x => x.id === Number(el.dataset.drt));
    if (p && p.Profil === 'Administrateur' && el.dataset.dom === 'Administration' && el.value !== 'Modification') { el.value = 'Modification'; return erreur('Le profil Administrateur garde toujours l’administration, pour éviter de se bloquer.'); }
    agir([['UpdateRecord', T_DRT, Number(el.dataset.drt), { [el.dataset.dom]: el.value }]], 'Droits mis à jour');
  }));
  // P67 : service des notes d'un profil ; « Automatique » retire le réglage (service du profil de départ, ou déduit des droits)
  $('#vue').querySelectorAll('[data-svc-notes]').forEach(el => el.addEventListener('change', async () => {
    const R = {}, profil = el.dataset.svcNotes;
    S.droitsProfils.map(p => p.Profil).filter(p => p && p !== profil).forEach(p => { const r = serviceNotesRegle(p); if (r) R[p] = r; });   // seuls les profils existants sont gardés
    if (el.value && el.value !== 'tous' && SERVICES_NOTES.some(s => s[0] === el.value)) R[profil] = el.value;
    try { await paramEcrire('services_notes', JSON.stringify(R), S.servNotesLigne); S.servNotesLigne = (await paramLire('services_notes')).ligne; S.servicesProfils = R; etat('Service des notes enregistré'); }
    catch (err) { erreur('Enregistrement impossible : ' + err.message); }
    vueAdmin();
  }));
  $('#vue').querySelectorAll('[data-drt-suppr]').forEach(b => b.addEventListener('click', () => agir([['RemoveRecord', T_DRT, Number(b.dataset.drtSuppr)]], 'Profil supprimé')));
  if ($('#nv-prof-ajouter')) $('#nv-prof-ajouter').addEventListener('click', () => {
    const n = $('#nv-prof').value.trim(); if (!n) return;
    if (profils.some(p => norm(p) === norm(n))) return erreur('Ce profil existe déjà.');
    agir([['AddRecord', T_DRT, null, { Profil: n, ...tous('Aucun') }]], 'Profil ajouté');
  });
  $('#vue').querySelectorAll('[data-copier-regle]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copierRegle); b.textContent = '✓ Copié'; } catch (e) { etat('Copie impossible : sélectionne la condition à la main.'); }
  }));
}
// ----- « Mon accès » : diagnostic des droits de la personne connectée (ouvert à tous) -----
async function vueAcces() {
  $('#vue').innerHTML = '<div class="page"><h1>Mon accès</h1><p class="vide">Vérification en cours…</p></div>';
  await chargerProfil();
  let tables = []; try { tables = await listerTables(); } catch (e) { /* ignoré */ }
  // [table, domaine(s) qui ouvrent la lecture] ; « soi » = chacun lit au moins sa propre ligne ; '' = lisible par tous (registre des tables, module 20, 20.7 bis)
  const aTester = TABLES_A_TESTER();
  // Sous permissions avancées, Grist ne liste pas une table refusée : elle apparaît « masquée » (équivalent de « refusée »)
  const refus = r => r === 'refusée' || r === 'masquée';
  // P79 : les tables sont toutes demandées en même temps (elles l'étaient une à une), avec l'état des règles ; les résultats gardent l'ordre de la liste
  const tester = async ([t, d]) => {
    // « Fregata_import » est créée vide par l'installation : absente, elle est masquée ou attend « Compléter l'installation », comme les autres
    if (!tables.includes(t)) { const cachee = S.profilsActifs; return [t, d, cachee ? 'masquée' : 'absente', cachee ? 'non listée par Grist pour ce compte' : '']; }
    try { const x = await grist.docApi.fetchTable(t), n = (x.id || []).length; return [t, d, 'lisible', `${n} ligne(s)`, n]; }
    catch (e) { return [t, d, 'refusée', String(e.message || e).slice(0, 80)]; }
  };
  const [res, etatR] = await Promise.all([Promise.all(aTester.map(tester)), etatRegles()]);
  const attendu = d => !d || d === 'soi' ? 'lisible' : d.split('|').some(x => niveau(x) !== 'Aucun') ? 'lisible' : 'refusée';
  const libDom = d => !d ? 'tous les profils' : d === 'soi' ? 'sa propre ligne' : d.split('|').map(x => DOMAINES.find(z => z[0] === x)[1]).join(' ou ');
  const moiLigne = maLigneUtilisateur();   // P110 : même règle qu'à l'ouverture (une adresse vide ne correspond plus à une ligne sans adresse)
  // Écart : lecture différente de l'attendu, ou (pour « sa propre ligne ») plusieurs lignes visibles sans droit d'administration
  // Le propriétaire du document lit tout, quel que soit son profil : ce n'est pas un écart
  const proprio = etatR.complet;
  const ecarts = res.filter(([t, d, r, x, n]) => r !== 'absente' && !(proprio && r === 'lisible') && ((refus(r) ? 'refusée' : r) !== attendu(d) || (d === 'soi' && r === 'lisible' && n > 1 && niveau('Administration') === 'Aucun')));
  const explication = ([t, d, r]) => r === 'lisible' ? `${t} est lisible alors que le profil ne devrait pas la voir : ses règles ne sont pas encore posées (voir Administration, onglet Règles).`
    : r === 'masquée' ? `${t} est masquée alors que le profil devrait la lire : vérifie la ligne de cette table dans les permissions avancées (R ne doit être rouge que pour les profils sans droit). Si la table n’a jamais été créée, le propriétaire doit cliquer sur « Compléter l’installation ».`
    : `${t} est refusée alors que le profil devrait la lire : vérifie la ligne de cette table dans les permissions avancées (R ne doit être rouge que pour les profils sans droit).`;
  $('#vue').innerHTML = `<div class="page" style="max-width:1000px">
    <h1>Mon accès</h1>
    <p class="intro">Cette page vérifie ce que Grist t’autorise réellement. Si quelque chose ne va pas, envoie une capture de cette page à l’administrateur.</p>
    <div class="chiffres">
      <div class="chiffre"><b style="font-size:16px">${esc(S.moiExact || 'non détectée')}</b><span>adresse vue par Grist</span></div>
      <div class="chiffre"><b style="font-size:16px">${esc(S.profil || '–')}</b><span>profil</span></div>
      <div class="chiffre"><b style="font-size:16px">${moiLigne ? (moiLigne.Email === S.moiExact || !S.moiExact ? '✓ déclarée' : '✗ majuscules différentes') : '✗ non trouvée'}</b><span>ligne dans « Utilisateurs »</span></div>
    </div>
    ${!S.moiExact ? '<p class="motifs-cas">L’adresse n’a pas pu être détectée : le compte n’a peut-être que le rôle « Lecteur » sur le document, ou la table Connexions n’autorise pas la création de lignes.</p>' : ''}
    ${moiLigne && S.moiExact && moiLigne.Email !== S.moiExact ? `<p class="motifs-cas" style="color:var(--rouge)">La ligne est enregistrée « ${esc(moiLigne.Email)} » alors que Grist connaît « ${esc(S.moiExact)} » : Grist applique les droits du profil (il ignore les majuscules), mais la règle « chacun voit sa propre ligne » compare l’adresse exactement : sans le droit d’administration, la ligne resterait invisible et le widget n’ouvrirait aucun chapitre. Corrige l’adresse (onglet Utilisateurs, « Dernières connexions »).</p>` : ''}
    <h2 class="section">Droits de mon profil</h2>
    <div class="conteneur-table"><table class="travail"><thead><tr><th>Domaine</th><th>Niveau</th></tr></thead><tbody>${DOMAINES.map(([d, l]) => `<tr><td class="s">${esc(l)}</td><td class="s niv-${({ Aucun: 'non', Lecture: 'lecture', Modification: 'oui' })[niveau(d)]}">${esc(niveau(d))}</td></tr>`).join('')}</tbody></table></div>
    <h2 class="section">Ce que Grist me laisse lire</h2>
    <div class="conteneur-table"><table class="travail"><thead><tr><th>Table</th><th>Domaine</th><th>Résultat</th><th>Attendu</th><th>Détail</th></tr></thead><tbody>${res.map(([t, d, r, x]) => `<tr>
      <td class="s"><code>${esc(t)}</code></td><td class="s">${esc(libDom(d))}</td>
      <td class="s" style="color:${r === 'lisible' ? 'var(--vert)' : refus(r) ? (attendu(d) === 'lisible' ? 'var(--rouge)' : 'var(--gris)') : 'var(--gris)'}">${esc(r)}</td><td class="s">${r === 'absente' ? '' : esc(attendu(d) === 'refusée' && r === 'masquée' ? 'masquée' : attendu(d))}</td><td class="s" style="white-space:normal;font-size:12px">${esc(x)}</td></tr>`).join('')}</tbody></table></div>
    ${res.some(([t, d, r]) => t === T_COR && refus(r)) ? `<p class="motifs-cas" style="color:var(--rouge);margin-top:10px"><strong>Corrections_DM n’est pas lisible :</strong> les démissions, non venus et corrections n’apparaissent pas pour ce profil.
      Dans les permissions avancées, seule la première ligne de la table Corrections_DM refuse R, et seulement aux profils sans droit « Élèves » ; les autres lignes laissent R neutre (gris).</p>` : ''}
    ${ecarts.length ? `<div class="motifs-cas" style="color:var(--rouge);margin-top:10px"><strong>${ecarts.length} table(s) ne se comportent pas comme prévu :</strong><ul style="margin:4px 0 0 18px;padding:0">${ecarts.map(x => `<li>${esc(explication(x))}</li>`).join('')}</ul>
      ${res.filter(x => refus(x[2])).length >= res.filter(x => x[2] !== 'absente').length - 2 ? '<p style="margin:6px 0 0">Presque tout est refusé : la propriété d’utilisateur « Acces » ne trouve sans doute pas ta ligne (adresse ou réglage de la propriété).</p>' : ''}</div>`
      : `<p class="note" style="margin-top:10px">✓ Les droits constatés correspondent au profil.${proprio ? ' Tu es propriétaire du document : Grist te laisse lire toutes les tables, y compris celles que ton profil n’ouvre pas dans le widget.' : ''}</p>`}
  </div>`;
}

// ----- Outils de l'administration (P115 : venus du module 19) -----
// Droits qui n'ont pas d'effet sans un autre (ex. infirmerie sans accès aux élèves)
function incoherences(p) {
  const l = [], a = d => (p[d] || 'Aucun') !== 'Aucun';
  const dependants = ['Intendance', 'Vie_scolaire', 'Fregata', 'Statistiques', 'Tableaux', 'Discipline', 'Secretariat', 'Infirmerie'].filter(a);
  if (dependants.length && !a('Eleves')) l.push(`« Élèves » est à Aucun : aucune donnée élève ne sera lisible, donc ${dependants.map(d => DOMAINES.find(x => x[0] === d)[1]).join(', ')} s’afficheront vides. Mets « Élèves » au moins en Lecture.`);
  if (a('Infirmerie') && !a('Donnees_medicales')) l.push('« Infirmerie » est ouverte mais « Données médicales » est à Aucun : les antécédents, allergies et traitements seront masqués. Mets « Données médicales » en Lecture.');
  return l;
}
// Double clic de confirmation (évite de se retirer soi-même par erreur)
function confirmerAuto(b) { if (b.dataset.conf) return true; b.dataset.conf = '1'; b.textContent = 'Confirmer ?'; etat('Tu vas te retirer toi-même : clique à nouveau pour confirmer.'); return false; }

