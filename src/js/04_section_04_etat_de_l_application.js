// =====================================================================
// 4. État de l'application
// =====================================================================
// P108 : toutes les informations d'état sont déclarées ici, regroupées par chapitre (le module qui les tient). Une information sans valeur
// de départ est déclarée « undefined » : elle reste « pas encore définie » jusqu'à ce qu'une page la pose, comme avant P108, car des pages
// testent cette absence (S.proprio === undefined, S.px || {}, S.pdfOrient || 'paysage', S[k] ?? …) ; ne pas lui donner d'autre valeur de
// départ sans revoir ces pages. Une information nouvelle se déclare ici : le banc (t37) refuse une information de S non déclarée.
const S = {
  // Navigation et démarrage (modules 04, 29, 30) : page et espace ouverts, retour, lieu à rouvrir, garde avant de quitter, widget prêt, premiers pas
  page: 'menu', service: null, pret: undefined, navRetour: undefined, retourEnCours: undefined, pilePages: null, gardeQuitter: null,
  lieuAffiche: null, ficheDirecte: false, modeElevesMemo: null, premiersPas: undefined, ppEtape: undefined, ppCommence: undefined,
  // Accueil et aide (modules 05, 05 bis) : recherche de l'accueil, rubrique et recherche de l'aide, chiffres et alertes de l'accueil
  accQ: '', accMode: 'eleves', aideService: undefined, aideRecherche: undefined, aideBrouillon: undefined, _aTraiter: undefined, _mvtFregata: 0,
  alerteProtection: undefined,
  // P134 (alpha 0.73.12) : organisation de l'accueil (module 05) : réglage de chaque profil (Parametres_generaux, clé « accueil_profils ») et sa
  // ligne, préférence de la personne (filtres mémorisés, FILTRES_MEMO, module 20), mode « Organiser l'accueil » en cours ; null : aucun
  accueilProfils: null, accueilProfilsLigne: null, accueilPerso: null, accOrganiser: null,
  // P132 (alpha 0.73.12) : questions de l'aide modifiées, masquées ou ajoutées par l'établissement (Parametres_generaux, clé « aide_questions »,
  // module 05 bis) et sa ligne ; brouillon de l'édition d'un chapitre ; null : aucun
  aideQuestions: null, aideQuestionsLigne: null, aideQBrouillon: null,
  // Connexion, profils et droits (modules 17, 30) : personne connectée, profils, utilisateurs, onglet de l'administration, installation ;
  // nomMoi n'est jamais rempli (lu seulement par la corbeille des notes, module 26, qui se rabat sur moi)
  moi: null, moiExact: null, nomMoi: undefined, droits: null, profil: null, profilsActifs: false, utilisateurs: [], droitsProfils: [],
  adminOnglet: null, proprio: undefined, domainesAbsents: undefined, servicesProfils: undefined, servNotesLigne: undefined, installation: undefined,
  // Élèves et source (modules 06, 20, 30) : élèves lus, synchronisation, table source, correspondance des colonnes, élèves sans dossier
  eleves: [], sync: null, source: [], colonnesSource: [], syncMeta: null, tableSource: '', colDossierReel: undefined,
  structureSource: undefined, _sigCols: undefined, hors: undefined,
  // Réglages du document (modules 20, 17 bis) : établissement, classes, régimes, options, année, correspondance du formulaire, avec leur ligne et leur brouillon
  etabLigne: undefined, etabSauve: undefined, classes: undefined, classesLigne: undefined, refClassesSauve: undefined, classesBrouillon: undefined,
  regimes: undefined, regimesLigne: undefined, refRegimesSauve: undefined, regimesBrouillon: undefined, optionsLigne: undefined,
  optionsSauve: undefined, anneeLigne: undefined, formLigne: undefined, formulaire: undefined, liensActifs: undefined, liensVides: undefined,
  altOuvert: undefined,
  // Page Élèves et fiche (module 06) : recherche, filtres, mode, classe affichée, fiche ouverte et ses onglets, confirmations
  selection: null, onglet: 'eleve', q: '', fClasse: '', fRegime: '', fStatutE: 'inscrits', modeEleves: 'effectifs', classeListe: null,
  edition: false, confSuppr: false, confRetrait: undefined, boursiersAttente: null, effDate: null,
  // Statistiques (module 07) : onglet, classe, listes, effectifs historiques, effectifs d'octobre, vue pluriannuelle, orientation du PDF
  statClasse: '', statListe: null, statTriCas: undefined, ongletStats: 'ensemble', historique: {}, historiqueLigne: null, brouillonHisto: null,
  histoModifie: false, vuePluri: 'annees', pluriAjoutees: undefined, pluriConfirme: undefined, octVue: undefined, octClasse: undefined,
  octClasses: undefined, octLigne: undefined, octModifie: undefined, octConfirme: undefined, octFusion: undefined, brouillonOct: undefined,
  pdfOrient: undefined,
  // Tableaux de travail (module 08) : tableaux, valeurs, tableau ouvert, brouillon, file d'écriture, saisies en cours, dossiers, tri et recherche
  tablesPretes: false, tableaux: [], valeurs: new Map(), tableauId: null, brouillon: null, qTab: '', confirmer: false, file: new Map(),
  tabFeuille: '', tabFeuilleDe: null, tabParPage: null, tabSaisies: 0, tabEnCours: 0, tabDates: null, valeursLuesLe: 0, tabMsgNombre: null,
  tabAffiches: null,   // P137 (alpha 0.73.12) : élèves des lignes affichées du tableau ouvert (totaux et colonnes calculées mis à jour après une saisie)
  _minuteurTableau: null, tabDossier: undefined, tabQ: undefined, tabTri: undefined, dossiersTab: undefined, confDossier: undefined,
  tabEditable: undefined, tabElevesOuvert: undefined,
  // FREGATA et suivi des modifications (modules 05 ter, 09, 10) : export lu, décisions, corrections, journal, filtres, intégration, messagerie
  brut: [], fregata: [], decisions: new Map(), corrections: [], journal: [], anomalies: [], correctionsIllisibles: false, fStatut: 'a_traiter',
  fClasseF: '', fChamp: '', saisie: null, qModif: '', suiviOk: false, fregAttente: undefined, fregManquants: undefined, integrer: undefined,
  ongletJournal: 'courant', confArchive: false, mSel: new Set(), mMail: null, mBrouillon: null, mReglages: undefined, messagerie: null,
  messagerieLigne: null, webmailHotes: [],   // P126 (alpha 0.73.11) : hôtes de webmail autorisés (clé « webmail_hotes », module 10) ; vide : tout hôte https
  // P126 (alpha 0.73.13) : la personne est-elle propriétaire du document (règles lisibles, etatRegles) ? Lu une fois, à la première ouverture du bloc
  // « Réglages de la messagerie » (module 10) ; undefined : pas encore lu. À part de « proprio » (module 17), qui garde son usage.
  proprioDocument: undefined,
  // Tarifs (module 11) : tarifs et leur ligne, ajustements, brouillon, onglet, confirmations
  tarifs: null, tarifsLigne: null, ajust: new Map(), brouillonTarifs: null, tarifsModifies: false, ongletTarifs: 'remises', confModule: undefined,
  ajuFormule: undefined, _periodesLues: undefined,
  // Pensions et avoirs (modules 12, 13, 21) : filtres, élève ouvert, lot, période, verrous, intendance, unification, avoirs
  qPension: '', pClasse: '', pCas: false, pOuvert: null, pLot: 'np', pPeriode: null, pRegime: '', pDem: '', pBoursF: undefined, pLotT: undefined,
  pModeF: undefined, pVue: undefined, psOnglet: undefined, px: undefined, intendance: new Map(), verrous: [], pListe: [], pConfVerrou: false,
  pConfDever: false, pConfReinit: undefined, pEchap: null, pUnifier: undefined, avoirs: undefined, avoirsCols: undefined, avFiltre: undefined,
  compteurAvoirs: {}, avoirNonVerifie: false,
  // Vie scolaire (module 15) : plans d'internat, plans temporaires, salle d'étude, week-ends, récapitulatif des autorisations, cahiers
  plans: null, plansLigne: null, planCourant: null, planEdition: null, brouillonPlan: null, plansIcones: {}, iconesLigne: null, peConfSuppr: false,
  peConfEcrase: undefined, planAttendu: undefined, plansTemp: [], planTemp: null, ptConfSuppr: false, etudeDate: '', etudeCreneaux: null,
  etudeSoir: null, esOnglet: 0, esConfSuppr: null, we: new Map(), weSemaine: null, weClasse: '', weTrim: null, weFutur: false, vsParamLigne: null,
  vsco: new Map(), aOnglet: 'es', aListe: 2, aQ: '', aClasse: '', aRegime: '', aAut: '', aVal: 'Oui', aTri: null, reglesConcerne: undefined,
  classesEncadrees: undefined, aConcerneOuvert: undefined, cahier: null, cQ: '', cClasse: '', cTri: null,
  // Options (module 16) : onglet, liste, filtres
  oOnglet: 'options', oListe: null, oClasse: '', oRegime: '', oQ: '',
  // Conseil de discipline (module 18) : paramètres, onglet, conseil ouvert, confirmations
  disc: null, discOnglet: 'conseils', discConseil: null, dcConf: false, dcOuverts: new Set(), dcBrut: undefined, dcModifie: undefined,
  dcConfEcrase: undefined,
  // Candidatures, maîtres au pair et infirmerie (modules 19, 19 bis) : candidatures, carnet, fiches santé, filtres et onglets
  cand: new Map(), carnet: [], mapFiltre: 'attente', mapEffet: null, elOnglet: 'ca', elReglages: undefined, _elModelesDemandes: undefined,
  infOnglet: 'antecedents', infClasse: '', infRegime: '', infFiche: null, santeMaj: new Map(), santeLignes: new Map(), santeEdition: false,
  infManquantes: false,
  // Outils transverses et onglets de l'administration (modules 20, 17 bis) : tris, annulations, corbeille, purges, consultations, sauvegarde à restaurer
  tris: {}, annulations: [], corbConf: undefined, _purges: undefined, consultFiltre: '', _restauration: undefined,
  // Modèles de documents (modules 14 bis, 22) : modèles, modèle ouvert, brouillon, onglet, confirmations
  modeles: undefined, modOuvert: undefined, modTous: undefined, modQ: undefined, modBlocs: undefined, modBrouillon: undefined, modModifie: undefined,
  modQuitter: undefined, modConfOrigine: undefined, modOnglet: undefined, _modChamp: undefined,
  // Publipostage (module 23) : courrier en brouillon, destinataires, filtres, aperçu, envoi par courriel
  ppNouveau: null, ppBrouillon: undefined, ppCourrier: undefined, ppBlocs: undefined, ppModifie: undefined, ppQuitter: undefined, ppConf: undefined,
  ppDest: undefined, ppApercu: undefined, ppQ: undefined, ppListeQ: undefined, ppStatut: undefined, ppClasse: undefined, ppRegime: undefined,
  ppExclus: undefined, ppGroupe: undefined, ppChampQ: undefined, _ppChamp: undefined, ppMail: undefined, ppOutil: undefined, ppOuverts: undefined,
  ppUrl: undefined,
  // Dossier scolaire (module 24) : pièces lues, référentiel, filtres, vue, brouillon, confirmations
  dsc: undefined, dscAnnexes: undefined, dscRefLigne: undefined, dscRefSauve: undefined, dscDoublons: undefined, dscLuLe: undefined,
  dscClasse: undefined, dscMode: undefined, dscIncomplets: undefined, dscOrdre: undefined, dscQ: undefined, dscVue: undefined, dscFocus: undefined,
  dscRubriques: undefined, dscAncre: undefined, dscPop: undefined, dscAnn: undefined, dscBrouillon: undefined, dscConfSuppr: undefined,
  // Examens et aménagements d'épreuve (module 25) : onglet, classe, référentiel des examens, filtres
  exaOnglet: 'inscriptions', exaClasse: null, exaRef: undefined, exaRefLigne: undefined, exaQ: undefined, exaIncomplets: undefined,
  amClasse: undefined, amExamens: undefined, amStatut: undefined, amEdit: undefined, amExaminer: undefined,
  // Notes entre services (module 26) : notes lues, abonnements, panneau, brouillon
  notes: undefined, notesPretes: undefined, notesAbos: undefined, notesAnnoncees: undefined, notesInit: undefined, notesPanneau: undefined,
  noteBrouillon: undefined, noteEleve: undefined, noteService: undefined, _minuteurNotes: undefined,
  // Visite guidée (module 27) : visite en cours, préférences, brouillon mis de côté
  visite: undefined, visitesChargees: undefined, visitesLigne: undefined, visitesPrefs: undefined, visitesEcriture: undefined,
  visitesPlusTard: undefined, brouillonAvantVisite: undefined, _visiteRaf: undefined, _visiteEcoute: undefined,
  // Formulaire de la démarche (module 28) : colonnes, brouillon de la correspondance, déposants, filtres, choix d'une question
  formCols: undefined, formColsSource: undefined, formMeta: undefined, formBrouillon: undefined, formAuto: undefined, formApercu: undefined,
  formAvance: undefined, formFiltre: undefined, formMontrer: undefined, formOuverts: undefined, formRenomme: undefined, formRep: undefined,
  formVoirIgn: undefined, formPicker: undefined, formPickerQ: undefined, formProtRetirees: undefined, formConfReset: undefined, deposants: undefined,
  deposantsDispo: undefined, deposantsEssai: undefined, _famCols: undefined, _presentes: undefined, _formNettoye: undefined,
};
const trierEleves = l => [...l].sort((a, b) => triClasses(a[COL.classe], b[COL.classe]) ||
  String(a[COL.nom]).localeCompare(String(b[COL.nom]), 'fr') || String(a[COL.prenom]).localeCompare(String(b[COL.prenom]), 'fr'));

// ----- Registre des pages du widget (P119) -----
// Chaque page est déclarée ici une seule fois ; l'affichage (rendre), les espaces et services de l'accueil et de la barre, le fil de l'espace,
// les droits (DOMAINE_PAGE, module 17), les lectures avant affichage (PAGE_CHARGE, module 20), la rubrique de l'aide (module 05 bis), la visite
// guidée proposée (module 27), les pages des premiers pas (module 29) et l'application du profil (module 29 bis) en tirent leurs listes.
// Une page nouvelle s'ajoute ici ; le banc (t37) vérifie que chaque tuile a son texte (TUILES, module 05) et chaque visite citée sa visite.
// L'ordre des lignes est celui des tuiles de chaque espace ; l'ordre des lectures au préchargement est ORDRE_LECTURES (module 20).
//   p : nom de la page (S.page, data-aller) ; vue : la fonction qui la dessine, relue à chaque affichage (elle est remplacée par son enveloppe
//       au module 29 bis) ; poser : remplace cette fonction par son enveloppe (application du profil) ; sans poser, la vue n'est pas enveloppée
//   domaine : droit qui ouvre la page ; sans domaine, la page est ouverte à tous
//   lit : chargeurs lus avant le premier affichage ; sans lit, la page ne lit rien d'elle-même
//   espace : espace général ou service de la page ; sans espace, la page relève de l'accueil
//   tuiles : tuiles de l'espace qui ouvrent la page ; par défaut, une tuile à son nom ([] : aucune tuile)
//   sous : nom du sous-espace, en tête de la page (fil de l'espace) ; visite : visite guidée proposée sur la page ;
//   premiersPas : la page s'ouvre pendant les premiers pas (alpha 0.72)
const PAGES_DU_WIDGET = [
  { p: 'menu', vue: () => vueMenu, poser: f => { vueMenu = f; } },
  { p: 'eleves', vue: () => vueEleves, poser: f => { vueEleves = f; }, domaine: 'Eleves', espace: 'eleves', visite: 'eleves',
    lit: [chargerVieScolaire, chargerCandidaturesSeules, chargerInfirmerie, chargerIntendance, chargerPlans, chargerDossierScolaire] },
  { p: 'stats', vue: () => vueStats, poser: f => { vueStats = f; }, domaine: 'Statistiques', espace: 'stats', visite: 'stats',
    lit: [chargerHistorique, chargerOctobreClasses, chargerCandidaturesSeules, chargerInfirmerie] },
  // chargerPlans, ici et pour le publipostage : règles « qui est concerné » (P64), lues avant d'afficher le champ « Sortie sans cours »
  { p: 'tableaux', vue: () => vueTableaux, poser: f => { vueTableaux = f; }, domaine: 'Tableaux', espace: 'tableaux', visite: 'tableaux',
    lit: [chargerTableaux, chargerVieScolaire, chargerIntendance, chargerPlans] },
  { p: 'editeur', vue: () => vueEditeur, domaine: 'Tableaux', espace: 'tableaux', tuiles: [], sous: 'composition d’un tableau',
    lit: [chargerTableaux, chargerVieScolaire, chargerIntendance, chargerPlans] },
  { p: 'tableau', vue: () => vueTableau, poser: f => { vueTableau = f; }, domaine: 'Tableaux', espace: 'tableaux', tuiles: [], sous: 'tableau',
    lit: [chargerTableaux, chargerVieScolaire, chargerIntendance, chargerPlans] },
  // Intendance
  { p: 'tarifs', vue: () => vueTarifs, poser: f => { vueTarifs = f; }, domaine: 'Intendance', espace: 'intendance', sous: 'tarifs', lit: [chargerPension] },
  { p: 'pension', vue: () => vuePension, poser: f => { vuePension = f; }, domaine: 'Intendance', espace: 'intendance', sous: 'pensions',
    lit: [chargerPension, chargerIntendance, chargerVerrous, chargerWeekends, chargerFregata, chargerAvoirs, chargerDossierScolaire] },
  // Vie scolaire ; chargerPlans des autorisations : classes encadrées et règles « qui est concerné » (réglages de la vie scolaire)
  { p: 'autorisations', vue: () => vueAutorisations, poser: f => { vueAutorisations = f; }, domaine: 'Vie_scolaire', espace: 'viesco', sous: 'récapitulatif des autorisations', lit: [chargerPlans] },
  { p: 'cahiers', vue: () => vueCahiers, poser: f => { vueCahiers = f; }, domaine: 'Vie_scolaire', espace: 'viesco', sous: 'cahiers de vie scolaire',
    lit: [chargerVieScolaire, chargerPlans, chargerWeekends, chargerPlansTemp, chargerPension] },
  { p: 'plans', vue: () => vuePlans, poser: f => { vuePlans = f; }, domaine: 'Vie_scolaire', espace: 'viesco', sous: 'plans d’internat', lit: [chargerPlans, chargerVieScolaire, chargerPlansTemp] },
  { p: 'map', vue: () => vueMap, poser: f => { vueMap = f; }, domaine: 'Vie_scolaire', espace: 'viesco', sous: 'maîtres au pair', lit: [chargerCandidaturesSeules] },
  { p: 'options', vue: () => vueOptions, poser: f => { vueOptions = f; }, domaine: 'Vie_scolaire', espace: 'viesco', sous: 'options', lit: [] },
  // Secrétariat ; la page des examens a deux tuiles, une par onglet (alpha 0.68)
  { p: 'dossier', vue: () => vueDossier, poser: f => { vueDossier = f; }, domaine: 'Dossier_scolaire', espace: 'secretariat', sous: 'dossier scolaire',
    lit: [chargerDossierScolaire, chargerIntendance, chargerCandidaturesSeules, chargerInfirmerie] },
  { p: 'examens', vue: () => vueExamens, poser: f => { vueExamens = f; }, domaine: 'Dossier_scolaire', espace: 'secretariat', tuiles: ['exa-inscriptions', 'exa-amenagements'],
    sous: 'inscription aux examens', lit: [chargerDossierScolaire, chargerCandidaturesSeules, chargerInfirmerie] },
  { p: 'fregata', vue: () => vueFregata, poser: f => { vueFregata = f; }, domaine: 'Fregata', espace: 'secretariat', sous: 'synchronisation FREGATA', lit: [chargerFregata, chargerIntendance] },
  { p: 'modifs', vue: () => vueModifs, poser: f => { vueModifs = f; }, domaine: 'Journal', espace: 'secretariat', sous: 'modifications', lit: [chargerMessagerie] },
  { p: 'discipline', vue: () => vueDiscipline, poser: f => { vueDiscipline = f; }, domaine: 'Discipline', espace: 'secretariat', sous: 'conseil de discipline', lit: [chargerDiscipline] },
  { p: 'publipostage', vue: () => vuePublipostage, poser: f => { vuePublipostage = f; }, domaine: 'Secretariat', espace: 'secretariat', sous: 'publipostage',
    lit: [chargerModeles, chargerDiscipline, chargerMessagerie, chargerDossierScolaire, chargerVieScolaire, chargerPension, chargerIntendance, chargerTableaux, chargerPlans] },
  { p: 'modeles', vue: () => vueModeles, poser: f => { vueModeles = f; }, domaine: 'Secretariat', espace: 'secretariat', sous: 'modèles de documents', lit: [chargerModeles, chargerDiscipline] },
  // chargerModeles des candidatures des parents : réglage des instances (P68, modèle « _elections »)
  { p: 'elections', vue: () => vueElections, poser: f => { vueElections = f; }, domaine: 'Secretariat', espace: 'secretariat', sous: 'candidatures des parents', lit: [chargerModeles] },
  // Infirmerie : quatre tuiles, une par onglet (alpha 0.66) ; le nom du sous-espace suit l'onglet (filEspace)
  { p: 'infirmerie', vue: () => vueInfirmerie, poser: f => { vueInfirmerie = f; }, domaine: 'Infirmerie', espace: 'infirmerie', tuiles: ['inf-sante', 'inf-listes', 'inf-stats', 'inf-carnet'],
    lit: [chargerCandidaturesSeules, chargerInfirmerie, chargerVieScolaire, chargerDossierScolaire] },
  // Administration, puis les pages de l'accueil (aide, « Mon accès », corbeille, premiers pas)
  { p: 'admin', vue: () => vueAdmin, poser: f => { vueAdmin = f; }, domaine: 'Administration', espace: 'admin', visite: 'admin', premiersPas: true },
  { p: 'aide', vue: () => vueAide, sous: 'aide', premiersPas: true },
  { p: 'acces', vue: () => vueAcces, sous: 'mon accès', premiersPas: true },
  { p: 'corbeille', vue: () => vueCorbeille, poser: f => { vueCorbeille = f; }, sous: 'corbeille' },
  { p: 'premiers', vue: () => vuePremiersPas, premiersPas: true },
];
const PAGES_PAR_NOM = new Map(PAGES_DU_WIDGET.map(x => [x.p, x]));
const pageDuWidget = p => PAGES_PAR_NOM.get(p);
const tuilesDePage = x => x.tuiles || [x.p];
// Pages de l'ordre donné d'abord, dans cet ordre ; une page du registre qui n'y figure pas vient à la fin, dans l'ordre du registre
const pagesSelon = ordre => { const rang = x => (ordre.includes(x.p) ? ordre.indexOf(x.p) : ordre.length); return [...PAGES_DU_WIDGET].sort((a, b) => rang(a) - rang(b)); };
// Pages et tuiles d'un espace, dans l'ordre du registre (une page sans tuile, comme l'éditeur d'un tableau, n'y figure pas)
const pagesDEspace = id => PAGES_DU_WIDGET.filter(x => x.espace === id && tuilesDePage(x).length);
const tuilesDEspace = id => pagesDEspace(id).flatMap(tuilesDePage);

// Services de l'établissement : utilisés par l'accueil et par la barre de navigation (alpha 0.60)
// [id, titre, couleur, description, pages, tuiles de l'espace (alpha 0.66)] ; pages et tuiles viennent du registre des pages
const SERVICES_DEF = [
  ['intendance', 'Intendance', COULEURS_ESPACE.intendance, 'Tarifs et pensions'],
  ['viesco', 'Vie scolaire', COULEURS_ESPACE.viesco, 'Autorisations, cahiers, plans d’internat, maîtres au pair, options'],
  ['secretariat', 'Secrétariat', COULEURS_ESPACE.secretariat, 'Dossier scolaire, inscription aux examens, aménagements d’épreuve, FREGATA, modifications, conseil de discipline, publipostage, modèles de documents'],
  ['infirmerie', 'Infirmerie', COULEURS_ESPACE.infirmerie, 'Santé des élèves, listes par classe, statistiques de santé et carnet de bord'],
].map(([id, titre, c, desc]) => [id, titre, c, desc, pagesDEspace(id).map(x => x.p), tuilesDEspace(id)]);
// Espaces généraux (alpha 0.66) : les outils communs à tous les services, ouverts directement depuis l'accueil et la barre
// [id, titre, couleur, description, pages (registre des pages)]
const ESPACES_GENERAUX = [
  ['eleves', 'Élèves', COULEURS_ESPACE.eleves, 'Rechercher un élève, fiches, effectifs et listes par classe'],
  ['stats', 'Statistiques', COULEURS_ESPACE.stats, 'Effectifs, régimes, origines et besoins particuliers'],
  ['tableaux', 'Tableaux de travail', COULEURS_ESPACE.tableaux, 'Listes d’élèves composées, colonnes à remplir et partage'],
].map(([id, titre, c, desc]) => [id, titre, c, desc, pagesDEspace(id).map(x => x.p)]);
// Page ouverte par une tuile (registre des pages : les tuiles de l'infirmerie et des examens ouvrent leur page sur un onglet)
const TUILE_PAGE = new Map(PAGES_DU_WIDGET.flatMap(x => tuilesDePage(x).map(k => [k, x.p])));
const pageTuile = k => TUILE_PAGE.get(k) || k;
const servicesVisibles = () => SERVICES_DEF.map(([id, titre, c, desc, pages, tuiles]) => ({ id, titre, c, desc, pages: pages.filter(peutVoir), tuiles: (tuiles || pages).filter(k => peutVoir(pageTuile(k)) && (k !== 'exa-amenagements' || voitBesoins())) })).filter(s => s.pages.length);
const espacesVisibles = () => [...ESPACES_GENERAUX.map(([id, titre, c, desc, pages]) => ({ id, titre, c, desc, pages: pages.filter(peutVoir), tuiles: pages.filter(peutVoir), general: true })).filter(s => s.pages.length), ...servicesVisibles()];
const SERVICES_IDS = new Set(SERVICES_DEF.map(s => s[0]));
const serviceDePage = p => { const e = (pageDuWidget(p) || {}).espace; return SERVICES_IDS.has(e) ? e : null; };
// Espace d'une page (alpha 0.66) : espace général, service ou administration ; l'aide, « Mon accès » et la corbeille relèvent de l'accueil
const espaceDePage = p => (pageDuWidget(p) || {}).espace || 'accueil';
const NOMS_ESPACE = { accueil: 'Accueil', eleves: 'Élèves', stats: 'Statistiques', tableaux: 'Tableaux de travail', intendance: 'Intendance', viesco: 'Vie scolaire', secretariat: 'Secrétariat', infirmerie: 'Infirmerie', admin: 'Administration' };
// Petit logo de sous-espace (alpha 0.66) : monogramme à la couleur de l'espace, nom de l'espace, nom du sous-espace ; posé en tête de chaque page
const SOUS_ESPACE = Object.fromEntries(PAGES_DU_WIDGET.filter(x => x.sous).map(x => [x.p, x.sous]));   // registre des pages
const SOUS_INFIRMERIE = { antecedents: 'santé des élèves', allergies: 'santé des élèves', traitement: 'santé des élèves', particulier: 'santé des élèves', listes: 'listes par classe', stats: 'statistiques de santé', carnet: 'carnet de bord' };
function filEspace() {
  const e = espaceDePage(S.page), c = COULEURS_ESPACE[e] || COULEURS_ESPACE.accueil;
  const sous = S.page === 'infirmerie' ? (S.infFiche ? 'fiche santé' : SOUS_INFIRMERIE[S.infOnglet] || 'santé des élèves')
    : S.page === 'examens' ? (S.exaOnglet === 'amenagements' ? 'aménagement d’épreuve' : 'inscription aux examens')
    : S.page === 'eleves' ? (S.modeEleves === 'liste' ? 'liste des élèves' : S.classeListe ? `classe ${courtClasse(S.classeListe)}` : 'effectifs') : SOUS_ESPACE[S.page] || '';
  return `<div class="fil-espace" style="--c:${c}"><button type="button" class="fil-logo" data-fil-espace="${e}" title="${e === 'accueil' ? 'Retour à l’accueil' : `Ouvrir l’espace ${esc(NOMS_ESPACE[e])}`}">${monoIBR(22, c)}<span class="fil-nom">${esc(e === 'accueil' ? 'interface beau regard' : NOMS_ESPACE[e].toLowerCase())}</span></button>${sous ? `<span class="fil-sous">${esc(sous)}</span>` : ''}</div>`;
}
function poserFil() {
  // le bandeau « Consultation seule » et le retour aux premiers pas sont posés avant la page : le fil va dans la page, pas dans le bandeau (P13)
  const p = $('#vue') && [...$('#vue').children].find(x => !x.matches('.bandeau-lecture, .pp-retour'));
  if (!p || S.page === 'menu' || S.page === 'premiers' || p.classList.contains('eleves') || p.classList.contains('vide') || (p.firstElementChild && p.firstElementChild.classList.contains('fil-espace'))) return;
  p.insertAdjacentHTML('afterbegin', filEspace());
  p.style.setProperty('--espace', COULEURS_ESPACE[espaceDePage(S.page)] || COULEURS_ESPACE.accueil);   // couleur de l'espace pour les accents de la page (alpha 0.67)
  const b = p.firstElementChild.querySelector('[data-fil-espace]'); if (b) b.addEventListener('click', () => ouvrirEspace(b.dataset.filEspace));
}
// P94 : une seule surveillance de la page (il y en avait deux : une ici pour le fil, une dans le module 30 pour la consultation seule et les tris).
// Toute partie redessinée sans passer par la navigation (sous-onglet, filtre, résultats d'une recherche, bulle, ligne ajoutée) reçoit le fil
// d'Ariane, le bandeau et la consultation seule, et ses tableaux deviennent triables. Seul ce qui vient d'être ajouté ou modifié est traité
// (avant : tous les boutons et tous les tableaux de la page, à chaque modification). Le passage a toujours lieu dès la fin du code qui a modifié
// la page, avant tout clic : il n'attend pas l'image suivante, ce qui laisserait un instant des boutons d'écriture actifs en consultation seule.
// Une commande que le code réactive (« disabled » retiré) est contrôlée de nouveau aussitôt (avant : à la modification suivante de la page).
// Après un affichage, appliquerProfil traite la page entière et vide lui-même la liste d'attente : la surveillance ne repasse pas derrière lui.
function surveillerVue(lots) {
  const v = $('#vue'); if (!v) return;
  if (lots.some(m => m.type === 'childList' && m.target === v)) poserFil();
  if (!S.pret) return;
  const d = DOMAINE_PAGE[S.page], lecture = !!d && niveau(d) === 'Lecture' && S.page !== 'eleves';
  bandeauLecture(v);   // P13 : week-ends, plan de classe, plan temporaire se redessinent sans passer par appliquerProfil
  const faits = new Set(), tableaux = new Set();
  const dejaFait = n => { for (let x = n; x && x !== v; x = x.parentElement) if (faits.has(x)) return true; return false; };   // dans un élément ajouté déjà traité
  for (const m of lots) {
    const cible = m.target; if (!v.contains(cible)) continue;   // retiré de la page depuis
    if (m.type === 'attributes') { if (lecture && cible.disabled === false && !dejaFait(cible)) verrouillerCommande(cible); continue; }
    const t = cible.closest('table'); if (t) tableaux.add(t);
    if (lecture && !dejaFait(cible)) { const b = cible.closest('button'); if (b) verrouillerBouton(b); }   // texte d'un bouton changé (« Confirmer… »)
    m.addedNodes.forEach(n => {
      if (n.nodeType !== 1 || !v.contains(n) || dejaFait(n)) return;
      faits.add(n);
      if (n.matches('table')) tableaux.add(n);
      n.querySelectorAll('table').forEach(x => tableaux.add(x));
      if (lecture) verrouillerElement(n);
    });
  }
  if (tableaux.size) preparerTris(v, tableaux);
}
const _surveillanceVue = $('#vue') && typeof MutationObserver === 'function' ? new MutationObserver(surveillerVue) : null;
if (_surveillanceVue) _surveillanceVue.observe($('#vue'), { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
// Ouvre un espace : page unique (élèves, statistiques, tableaux, administration) ou accueil de l'espace avec ses tuiles
function ouvrirEspace(id) {
  if (id === 'accueil') { S.service = null; return ouvrir('menu'); }
  if (id === 'admin') return ouvrir('admin');
  const s = espacesVisibles().find(x => x.id === id); if (!s) { S.service = null; return ouvrir('menu'); }
  pousserIci();
  if (s.general || s.tuiles.length === 1) { if (!s.general) S.service = s.id; return ouvrir(s.pages[0]); }
  S.service = s.id; aller('menu');
}
const espaceActif = () => S.page === 'menu' ? (COULEURS_ESPACE[S.service] ? S.service : 'accueil') : espaceDePage(S.page);
// Barre : Retour, Accueil, un onglet par espace, Administration ; à droite : annuler, état, nom de la mise à jour, aide
function rendreBarre() {
  const zone = $('#barre-services'); if (!zone) return;
  const actif = espaceActif();
  document.body.classList.toggle('premiers-pas-actifs', !!S.premiersPas);   // menu caché pendant les premiers pas (alpha 0.72)
  zone.innerHTML = espacesVisibles().map(s => `<button class="service-nav${actif === s.id ? ' actif' : ''}" style="--c:${s.c}" data-barre-service="${s.id}" title="${esc(s.desc)}">${esc(s.id === 'tableaux' ? 'Tableaux' : s.titre)}</button>`).join('')
    + (peutVoir('admin') ? `<button class="service-nav${S.page === 'admin' ? ' actif' : ''}" style="--c:${COULEURS_ESPACE.admin}" data-barre-page="admin" title="Administration">Admin</button>` : '');
  document.documentElement.style.setProperty('--pastille-ibr', COULEURS_ESPACE[actif] || COULEURS_ESPACE.accueil);
  const logo = $('#barre-logo');
  if (logo && logo.dataset.espace !== actif) { logo.dataset.espace = actif; logo.innerHTML = logoIBR(30, true, actif);
    logo.setAttribute('aria-label', `Interface Beau Regard${actif === 'accueil' ? '' : `, espace ${NOMS_ESPACE[actif]}`} : retour à l’accueil`); }
  zone.querySelectorAll('[data-barre-service]').forEach(b => b.addEventListener('click', () => ouvrirEspace(b.dataset.barreService)));
  zone.querySelectorAll('[data-barre-page]').forEach(b => b.addEventListener('click', () => ouvrir(b.dataset.barrePage)));
  document.querySelectorAll('#barre > [data-aller="menu"]').forEach(b => b.classList.toggle('actif', S.page === 'menu' && !S.service));
  if ($('#barre-aide')) $('#barre-aide').classList.toggle('actif', S.page === 'aide');
  if ($('#barre-version')) $('#barre-version').textContent = VERSION_WIDGET;
  if ($('#barre-retour')) $('#barre-retour').disabled = !(S.pilePages || []).length;
  ajusterBarre();
}
// Barre étroite (alpha 0.66) : si les espaces ne tiennent pas, on gagne de la place pas à pas, le nom de l'espace dans le logo en dernier
function ajusterBarre() {
  const b = $('#barre'); if (!b || !b.classList.contains('visible')) return;
  b.classList.remove('etroite-1', 'etroite-2', 'etroite');
  for (const c of ['etroite-1', 'etroite-2', 'etroite']) { if (b.scrollWidth <= b.clientWidth + 1) break; b.classList.add(c); }
}
let attenteBarre = null;
window.addEventListener('resize', () => { if (attenteBarre) return; attenteBarre = setTimeout(() => { attenteBarre = null; ajusterBarre(); }, 120); });
// Retour : la page précédente (et le service affiché sur l'accueil), dans l'ordre inverse des visites
// P47 : chaque page est mémorisée avec ce qui y était ouvert (mode et élève choisi, fiche santé, cahier, plan, tableau, onglet), remis au retour.
// CONTEXTE_PAGE : les réglages gardés avec la page ; REPERE_PAGE : ceux qui distinguent deux endroits d'une même page (effectifs, liste d'une classe,
// fiches ; liste ou fiche santé ; choix ou cahier ; choix ou plan) : passer de l'un à l'autre est mémorisé comme un changement de page.
const CONTEXTE_PAGE = { eleves: ['modeEleves', 'classeListe', 'selection', 'onglet', 'fStatutE', 'q', 'fClasse', 'fRegime'], infirmerie: ['infFiche', 'infOnglet'], cahiers: ['cahier'],
  plans: ['planCourant', 'planTemp'], tableau: ['tableauId'], admin: ['adminOnglet'] };
const REPERE_PAGE = { eleves: ['modeEleves', 'classeListe'], infirmerie: ['infFiche'], cahiers: ['cahier'], plans: ['planCourant', 'planTemp'] };
const lieuIci = () => ({ page: S.page, service: S.page === 'menu' ? S.service : null, ctx: Object.fromEntries((CONTEXTE_PAGE[S.page] || []).map(k => [k, S[k]])) });
const repereLieu = l => JSON.stringify((REPERE_PAGE[l.page] || []).map(k => { const v = (l.ctx || {})[k]; return v && typeof v === 'object' ? v.id ?? null : v ?? null; }));
const memeLieu = (a, b) => !!a && !!b && a.page === b.page && a.service === b.service && repereLieu(a) === repereLieu(b);
// L'endroit quitté, tel qu'il était à son dernier affichage : ouvrir et ouvrirFiche changent déjà les réglages avant de naviguer
const lieuQuitte = () => (S.lieuAffiche && S.lieuAffiche.page === S.page ? S.lieuAffiche : lieuIci());
const empilerLieu = l => { const P = (S.pilePages ??= []); if (!memeLieu(P[P.length - 1], l)) P.push(l); if (P.length > 40) P.shift(); };
function memoriserPage(page) {
  if (S.navRetour || S.page === page) return;
  empilerLieu(lieuQuitte());
}
const pousserIci = () => empilerLieu(lieuQuitte());
// Après chaque affichage : l'endroit affiché est noté ; s'il a changé sans changer de page (une fiche ouverte depuis une liste, un plan, un cahier),
// l'endroit précédent rejoint la pile, pour que « ← Retour » y ramène. Rien pendant une visite guidée, ni pour l'affichage qui suit un retour.
function suivreLieu() {
  const ici = lieuIci(), avant = S.lieuAffiche; S.lieuAffiche = ici;
  if (S.retourEnCours) { S.retourEnCours = false; return; }
  if (!avant || S.navRetour || S.visite || avant.page !== ici.page || avant.service !== ici.service || memeLieu(avant, ici)) return;
  empilerLieu(avant);
  if ($('#barre-retour')) $('#barre-retour').disabled = false;
}
// Remet ce qui était ouvert sur la page retrouvée et rend la page à afficher. Un élément disparu entre-temps fait retomber sur la liste :
// élève (fiches sans élève choisi), tableau (liste des tableaux), plan temporaire (choix des plans) ; les vues écartent d'elles-mêmes
// une fiche santé ou un plan qui n'existe plus.
function remettreLieu(d) {
  const c = { ...(d.ctx || {}) }; let page = d.page;
  if (page === 'eleves') { S.edition = false; S.confSuppr = false; if (!vide(c.selection) && !S.eleves.some(e => e.id === c.selection)) c.selection = null; }
  if (page === 'infirmerie') S.santeEdition = false;
  if (page === 'plans') { S.planEdition = null; if (c.planTemp) c.planTemp = (S.plansTemp || []).find(x => x.id === c.planTemp.id) || null; }
  if (page === 'tableau' && !(S.tableaux || []).some(t => t.id === c.tableauId)) { page = 'tableaux'; delete c.tableauId; }
  Object.assign(S, c);
  return page;
}
// Saisie en attente (P44) : une page qui garde des choix non enregistrés pose S.gardeQuitter, une fonction qui répond « vrai » si l'on peut partir
// (elle affiche elle-même l'avertissement et accepte le second clic). Consultée avant tout changement de page : barre du haut, « ← Retour », logo, liens.
function peutQuitterPage() {
  const g = S.gardeQuitter; if (typeof g !== 'function') return true;
  let ok = true; try { ok = g() !== false; } catch { ok = true; }
  if (ok) S.gardeQuitter = null;
  return ok;
}
function retourArriere() {
  if (!(S.pilePages || []).length || !peutQuitterPage()) return;
  const P = S.pilePages || []; const d = P.pop(); if (!d) return;
  S.navRetour = true; S.retourEnCours = true; S.service = d.service;
  try { aller(remettreLieu(d)); } finally { S.navRetour = false; }
}
// P51 : nombre d'affichages en cours (chapitre en lecture, vue asynchrone). La visite guidée attend qu'il n'y en ait plus avant de conclure
// qu'un élément manque (attendreElement, module 27).
let _affichages = 0;
const affichageEnCours = () => _affichages > 0;
const finAffichage = () => { _affichages = Math.max(0, _affichages - 1); };
function aller(page) {
  if (!peutQuitterPage()) return;   // P44 : saisie en attente sur la page quittée
  // premiers pas (alpha 0.72) : tant que les élèves ne sont pas reconnus, seules la mise en place, l'aide et l'administration s'ouvrent
  // une fois les élèves reconnus (formulaire relié depuis l'administration), la navigation redevient libre
  if (S.premiersPas && S.pret) { if (page !== 'premiers' && elevesReconnus()) S.premiersPas = false; else if (!PAGES_PREMIERS_PAS.has(page)) page = 'premiers'; }
  memoriserPage(page);
  if (!peutVoir(page)) { etat('Ce chapitre n’est pas ouvert à ton profil.'); page = 'menu'; }
  // P134 : le mode « Organiser l'accueil » se ferme quand on quitte l'accueil ou l'espace où il a été ouvert
  if (S.accOrganiser && (page !== 'menu' || S.service !== S.accOrganiser.service)) S.accOrganiser = null;
  const nouvelle = S.page !== page;   // une autre page s'ouvre en haut, pas à la hauteur de la précédente (alpha 0.67)
  S.page = page; S.confirmer = false; S.esConfSuppr = null; if (page !== 'menu' && serviceDePage(page)) S.service = serviceDePage(page); else if (page !== 'menu') S.service = null;
  $('#barre').classList.add('visible'); rendreBarre();
  erreur('');
  // Chapitre pas encore lu : on le lit avant de l'afficher (au démarrage, seules les corrections sont lues)
  if (S.pret && !chapitrePret(page)) {
    $('#vue').innerHTML = '<div class="page"><p class="vide">Chargement…</p></div>'; if (nouvelle) $('#vue').scrollTop = 0;
    _affichages++;
    chargerChapitre(page).then(ko => { if (S.page !== page) return; rendre(); if (ko.length) erreur(`Certaines données de ce chapitre n’ont pas pu être lues : ${String((ko[0].reason || {}).message || ko[0].reason).slice(0, 120)}`); }).finally(finAffichage);
    return;
  }
  rendre(); if (nouvelle) $('#vue').scrollTop = 0;
}
// Après chaque affichage : masque ce que le profil ne permet pas, et signale la consultation seule
// Bandeau « Consultation seule » : posé en tête de la vue s'il n'y est pas. Appelé après chaque affichage, et par la surveillance de la page (surveillerVue)
// pour les pages qui se redessinent d'elles-mêmes (week-ends, plan de classe, plan temporaire : P13)
function bandeauLecture(v) {
  const d = DOMAINE_PAGE[S.page];
  if (d && niveau(d) === 'Lecture' && v && !v.querySelector('.bandeau-lecture')) v.insertAdjacentHTML('afterbegin', '<div class="bandeau-lecture">Consultation seule : ton profil permet de consulter ces données, pas de les modifier.</div>');
}
// P27 : le dernier mode choisi dans l'espace Élèves (effectifs, fiches ou liste générale) est gardé par personne, avec les filtres (FILTRES_MEMO, module 20).
// Une fiche ouverte directement (recherche de l'accueil, lien d'une autre page) ne compte pas comme un choix.
const MODES_ELEVES = ['effectifs', 'fiches', 'liste'];
function noterModeEleves() {
  if (S.page !== 'eleves') return;
  if (S.modeEleves !== 'fiches') S.ficheDirecte = false;
  if (!S.ficheDirecte && !S.classeListe && MODES_ELEVES.includes(S.modeEleves)) S.modeElevesMemo = S.modeEleves;
}
function appliquerProfil() {
  const v = $('#vue');
  v.querySelectorAll('[data-aller]').forEach(b => { if (!peutVoir(b.dataset.aller)) b.remove(); });
  v.querySelectorAll('.tuiles').forEach(t => { if (!t.children.length) { const h = t.previousElementSibling; if (h && h.classList.contains('menu-section')) h.remove(); t.remove(); } });
  const d = DOMAINE_PAGE[S.page];
  poserFil();   // P94 : posé ici, avant la consultation seule (il l'était juste après par la surveillance de la page)
  bandeauLecture(v);
  if (d && niveau(d) === 'Lecture' && S.page !== 'eleves') verrouillerLecture(v);   // la fiche élève mêle plusieurs domaines : traitée ci-dessous
  noterModeEleves(); suivreLieu();
  preparerTris(v);
  // P94 : la page entière vient d'être traitée (fil, bandeau, consultation seule, tris) : les modifications que la surveillance avait en attente
  // n'ont pas à l'être une seconde fois. Ce qui est ajouté ensuite (ci-dessous, puis par la page elle-même) repasse par la surveillance.
  if (_surveillanceVue) _surveillanceVue.takeRecords();
  memoriserFiltres(); tracerAffichage(); majBoutonAnnuler(); proposerVisite(); bandeauPremiersPas();
  if (S.page === 'eleves' && !peutModifier('Eleves')) {
    ['#fi-modifier', '#fi-supprimer', '#fi-reintegrer', '#fi-retirer-hors'].forEach(id => { const b = v.querySelector(id); if (b) b.remove(); });
    if (!peutModifier('Vie_scolaire')) { v.querySelectorAll('[data-aut], [data-lv-fiche], [data-opt-fiche]').forEach(x => { x.disabled = true; }); const b = v.querySelector('#vie-enregistrer'); if (b) b.remove(); }
    if (!peutModifier('Intendance')) v.querySelectorAll('[data-boursier]').forEach(x => { x.disabled = true; x.title = 'Ton profil ne permet pas de modifier cette information'; });
  }
}
function ouvrir(page) { if (!peutQuitterPage()) return; S.accOrganiser = null; if (page === 'infirmerie') S.infFiche = null; if (page === 'eleves') { S.modeEleves = MODES_ELEVES.includes(S.modeElevesMemo) ? S.modeElevesMemo : 'effectifs'; S.classeListe = null; S.ficheDirecte = false; } if (page === 'cahiers') S.cahier = null; if (page === 'plans') { S.planCourant = null; S.planTemp = null; S.planEdition = null; } aller(page); }
// Ouvre la fiche d'un élève sur l'onglet voulu (sans effet si le profil n'ouvre pas la page Élèves)
function ouvrirFiche(id, onglet = 'eleve') { if (!peutQuitterPage()) return; S.ficheDirecte = true; S.selection = id; S.edition = false; S.confSuppr = false; S.modeEleves = 'fiches'; S.fStatutE = 'tous'; S.q = ''; S.fClasse = ''; S.fRegime = ''; S.onglet = onglet; aller('eleves'); }
document.querySelectorAll('#barre [data-aller]').forEach(b => b.addEventListener('click', () => { if (b.dataset.aller === 'menu') S.service = null; ouvrir(b.dataset.aller); }));
if ($('#barre-retour')) $('#barre-retour').addEventListener('click', retourArriere);
if ($('#barre-logo')) $('#barre-logo').addEventListener('click', () => { S.service = null; ouvrir(S.premiersPas ? 'premiers' : 'menu'); });
if ($('#barre-aide')) $('#barre-aide').addEventListener('click', () => { S.aideRecherche = ''; S.aideService = S.page === 'aide' ? S.aideService : rubriqueAide(S.page, S.service); ouvrir('aide'); });

// La vue de la page vient du registre des pages ; elle est relue à chaque affichage (l'enveloppe du module 29 bis, quand la page en a une)
function rendre() {
  const r = pageDuWidget(S.page).vue()();
  if (r && r.then) { _affichages++; r.then(appliquerProfil).finally(finAffichage); } else appliquerProfil();
}

