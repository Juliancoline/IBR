// =====================================================================
// 23. Modèles de documents : tous les PDF du widget, leur mise en page, leur contenu et leurs textes (refonte alpha 0.63)
// =====================================================================
// Chaque PDF a une clé (« modele ») : sa mise en page (orientation, marges, taille du texte, éléments par page, deux colonnes…),
// son contenu propre (graphiques à imprimer, lignes vides…) et ses textes se règlent ici, avec un aperçu en direct sur des données d'exemple.
// Les données elles-mêmes (listes, montants) restent calculées par le widget au moment de l'impression.
// [clé, service, nom, où le trouver, type] — type : tableau, special (mise en page propre : titre seul), lettre, avoir
const CATALOGUE_PDF = [
  ['effectifs', 'Élèves', 'Effectif de l’année', 'Élèves › Effectif › « PDF du tableau »', 'tableau'],
  ['liste-classes', 'Élèves', 'Élèves par classe (colonnes de couleur)', 'Élèves › Liste des élèves par classe › « PDF (une page) »', 'special'],
  ['fiche-eleve', 'Élèves', 'Fiche élève', 'Fiche d’un élève › PDF', 'tableau'],
  ['statistiques', 'Statistiques', 'Statistiques (page complète)', 'Statistiques › « PDF de la page »', 'tableau'],
  ['stats-liste', 'Statistiques', 'Listes des statistiques (internes, démissions, cas particuliers…)', 'Statistiques › clic sur un chiffre › PDF', 'tableau'],
  ['octobre-classes', 'Statistiques', 'Effectifs d’octobre par classe', 'Statistiques › Effectifs d’octobre', 'tableau'],
  ['octobre', 'Statistiques', 'Effectifs d’octobre, évolution pluriannuelle', 'Statistiques › Effectifs d’octobre', 'tableau'],
  ['pluriannuel', 'Statistiques', 'Effectif pluriannuel', 'Statistiques › Effectif pluriannuel', 'tableau'],
  ['tableau-travail', 'Tableaux', 'Tableaux de travail', 'Tableaux de travail › un tableau › PDF', 'tableau'],
  ['tarifs', 'Intendance', 'Tarifs des pensions', 'Tarifs › PDF', 'tableau'],
  ['lot-pensions', 'Intendance', 'Lot de facturation des pensions', 'Pensions › Facturation › PDF', 'tableau'],
  ['bilan-pensions', 'Intendance', 'Bilan des pensions', 'Pensions › Statistiques › Bilan', 'tableau'],
  ['analyse-pensions', 'Intendance', 'Pensions · analyse (explorateur)', 'Pensions › Statistiques › Explorateur', 'tableau'],
  ['avoir', 'Intendance', 'Avoir (une page par avoir)', 'Pensions › Avoirs › PDF', 'avoir'],
  ['avoirs-liste', 'Intendance', 'Liste des avoirs', 'Pensions › Avoirs › PDF de la liste', 'tableau'],
  ['autorisations', 'Vie scolaire', 'Récapitulatif des autorisations', 'Autorisations › PDF', 'tableau'],
  ['autorisations-liste', 'Vie scolaire', 'Liste d’élèves d’une autorisation', 'Autorisations › clic sur un chiffre › PDF', 'tableau'],
  ['cahier-garcons', 'Vie scolaire', 'Cahier internat garçons', 'Cahiers › Internat garçons', 'tableau'],
  ['cahier-filles', 'Vie scolaire', 'Cahier internat filles', 'Cahiers › Internat filles', 'tableau'],
  ['cahier-bts', 'Vie scolaire', 'Cahier internat pôle BTS', 'Cahiers › Pôle BTS', 'tableau'],
  ['cahier-mercredi', 'Vie scolaire', 'Cahier du mercredi midi', 'Cahiers › Mercredi midi', 'tableau'],
  ['cahier-etude-soir', 'Vie scolaire', 'Étude du soir', 'Cahiers › Étude du soir', 'tableau'],
  ['cahier-etude', 'Vie scolaire', 'Cahier d’étude', 'Cahiers › Étude', 'tableau'],
  ['weekend', 'Vie scolaire', 'Présences du week-end', 'Cahiers › Week-ends BTS', 'tableau'],
  ['plan-internat', 'Vie scolaire', 'Plan d’internat', 'Plans d’internat › PDF', 'special'],
  ['option', 'Vie scolaire', 'Liste d’une option', 'Options › une option › PDF', 'tableau'],
  ['options', 'Vie scolaire', 'Options et langues vivantes', 'Options › PDF', 'tableau'],
  ['candidatures-map', 'Vie scolaire', 'Candidatures maître au pair', 'Candidatures maître au pair › PDF', 'tableau'],
  ['dossier-manquants', 'Secrétariat', 'Pièces manquantes du dossier scolaire', 'Dossier scolaire › « PDF des pièces manquantes »', 'tableau'],
  ['convocation', 'Secrétariat', 'Convocation au conseil de discipline', 'Conseil de discipline › un conseil › Convocations', 'lettre'],
  ['notification', 'Secrétariat', 'Notification d’une sanction', 'Conseil de discipline › un conseil › Notification', 'lettre'],
  ['emargement', 'Secrétariat', 'Feuille d’émargement du conseil de discipline', 'Conseil de discipline › un conseil', 'tableau'],
  ['candidatures-parents', 'Secrétariat', 'Candidatures des parents', 'Candidatures des parents › PDF', 'tableau'],
  ['publipostage-liste', 'Secrétariat', 'Liste des destinataires d’un publipostage', 'Publipostage › Liste PDF', 'tableau'],
  ['infirmerie-liste', 'Infirmerie', 'Listes de l’infirmerie', 'Infirmerie › une liste › PDF', 'tableau'],
  ['fiche-sante', 'Infirmerie', 'Fiche santé', 'Infirmerie › fiche santé › PDF', 'tableau'],
  ['amenagements-epreuves', 'Secrétariat', 'Aménagements d’épreuve', 'Secrétariat › Aménagement d’épreuve › PDF', 'tableau'],
  ['examens-recapitulatif', 'Secrétariat', 'Inscription aux examens : récapitulatif', 'Secrétariat › Inscription aux examens › Récapitulatif › PDF', 'tableau'],
  ['examens-classe', 'Secrétariat', 'Inscription aux examens : liste d’une classe', 'Secrétariat › Inscription aux examens › une classe › PDF', 'tableau'],
];
const COULEUR_SERVICE_PDF = { 'Élèves': COULEURS_ESPACE.eleves, Statistiques: COULEURS_ESPACE.stats, Tableaux: COULEURS_ESPACE.tableaux, Intendance: COULEURS_ESPACE.intendance, 'Vie scolaire': COULEURS_ESPACE.viesco, 'Secrétariat': COULEURS_ESPACE.secretariat, Infirmerie: COULEURS_ESPACE.infirmerie };
// Graphiques de la page Statistiques (cases à cocher du modèle « statistiques »)
// Même ordre et mêmes titres que les graphiques de Statistiques › Vue d'ensemble (module 07, vueStats : P34, P50)
const GRAPHES_STATS = ['Effectif par classe', 'Régime', 'Inscription ou réinscription', 'Filles et garçons', 'Âge', 'Démissions par classe', 'Démissions par mois', 'Motifs de démission', 'Cas particuliers (pensions)',
  'Besoins éducatifs particuliers', 'Région de résidence', 'Département de résidence', 'Commune de résidence', 'Nationalité', 'Établissement d’origine', 'Langue vivante', 'Options demandées', 'Lien du responsable n°1'];
// Un modèle enregistré avant le renommage de deux graphiques garde leurs anciens titres : ils sont traduits pour cocher les bonnes cases
const titreGrapheActuel = t => (Object.prototype.hasOwnProperty.call(ANCIENS_TITRES_GRAPHES, t) ? ANCIENS_TITRES_GRAPHES[t] : t);
const OUI_NON = [['oui', 'Oui'], ['non', 'Non']];
const OPT_ANNOT = { k: 'annotations', l: 'Page d’annotations des surveillants', choix: OUI_NON, defaut: 'oui', aide: 'Une page en fin de cahier, une case par soir, pour les remarques des surveillants.' };
// Détails de chaque document : gabarit de l'exemple, réglages qui ont un sens pour lui (éléments par page, deux colonnes, une page par classe), options de contenu
const DETAILS_PDF = {
  effectifs: { ex: 'effectifs', multi: true }, 'fiche-eleve': { ex: 'fiche', multi: true, colonnes: true },
  statistiques: { ex: 'stats', multi: true, colonnes: true, parPageDefaut: '1', options: [
    { k: 'chiffres', l: 'Chiffres clés en tête du document', choix: OUI_NON, defaut: 'oui' },
    { k: 'rendu', l: 'Présentation de chaque graphique', choix: [['barres', 'Barres et nombres'], ['nombres', 'Nombres seulement']], defaut: 'barres' },
    { k: 'exclus', l: 'Graphiques à imprimer', type: 'liste', liste: GRAPHES_STATS, aide: 'Décoche les graphiques qui ne t’intéressent pas : ils restent affichés à l’écran, mais pas dans le PDF.' }] },
  'stats-liste': { ex: 'liste', groupes: true }, 'octobre-classes': { ex: 'barres', multi: true, parPageDefaut: '1' },
  octobre: { ex: 'courbe', multi: true, parPageDefaut: '1' }, pluriannuel: { ex: 'courbe', multi: true, parPageDefaut: '1' },
  'tableau-travail': { ex: 'travail', options: [
    { k: 'parClasse', l: 'Une classe par page', choix: OUI_NON, defaut: 'oui', aide: 'Réglage proposé par défaut : il reste modifiable au moment d’imprimer (case « une classe par page »).' },
    { k: 'lignesVides', l: 'Lignes vides à la fin de chaque classe', type: 'nombre', min: 0, max: 15, defaut: 0, aide: 'Pour ajouter à la main un élève arrivé après l’impression.' },
    { k: 'colonnesVides', l: 'Colonnes vides à droite', type: 'nombre', min: 0, max: 4, defaut: 0, aide: 'Pour noter à la main : émargement, rendu, remarque…' },
    { k: 'titreColonnesVides', l: 'Titre des colonnes vides', type: 'texte', defaut: '', ph: 'ex. Signature' }] },
  tarifs: { ex: 'montants', multi: true }, 'lot-pensions': { ex: 'montants' }, 'bilan-pensions': { ex: 'montants', multi: true }, 'analyse-pensions': { ex: 'montants', groupes: true },
  avoir: { ex: 'avoir' }, 'avoirs-liste': { ex: 'montants' },
  autorisations: { ex: 'liste', groupes: true }, 'autorisations-liste': { ex: 'liste', groupes: true },
  'cahier-garcons': { ex: 'cahier', groupes: true, options: [OPT_ANNOT] }, 'cahier-filles': { ex: 'cahier', groupes: true, options: [OPT_ANNOT] }, 'cahier-bts': { ex: 'cahier', groupes: true, options: [OPT_ANNOT] },
  'cahier-mercredi': { ex: 'cahier', groupes: true }, 'cahier-etude-soir': { ex: 'cahier', groupes: true, multi: true }, 'cahier-etude': { ex: 'cahier', groupes: true }, weekend: { ex: 'cahier', groupes: true },
  option: { ex: 'liste', groupes: true }, options: { ex: 'liste', groupes: true }, 'candidatures-map': { ex: 'liste' },
  'dossier-manquants': { ex: 'manquants', multi: true, options: [{ k: 'parClasse', l: 'Une classe par page', choix: OUI_NON, defaut: 'oui' },
    { k: 'aVerifier', l: 'Ajouter les pièces « à vérifier » et « non conformes »', choix: OUI_NON, defaut: 'oui' }] },
  emargement: { ex: 'emargement' }, 'candidatures-parents': { ex: 'liste', groupes: true }, 'publipostage-liste': { ex: 'liste' },
  'infirmerie-liste': { ex: 'liste', groupes: true }, 'amenagements-epreuves': { ex: 'liste', groupes: true }, 'examens-recapitulatif': { ex: 'liste', multi: true }, 'examens-classe': { ex: 'liste' }, 'fiche-sante': { ex: 'fiche', multi: true, colonnes: true },
};
// Réglages de mise en page communs à tous les documents en tableaux (moteur PDF, section 15)
const REGLAGES_MEP = [
  { k: 'orientation', l: 'Orientation', icone: 'orientation', choix: [['', 'Automatique'], ['portrait', 'Portrait'], ['paysage', 'Paysage']], aide: 'Automatique : portrait ou paysage selon la largeur du tableau.' },
  { k: 'parPage', l: 'Éléments par page', icone: 'parpage', si: D => D.multi, choix: [['suite', 'À la suite'], ['1', '1 par page'], ['2', '2 par page'], ['3', '3 par page'], ['4', '4 par page']],
    aide: 'Un élément = un tableau ou un graphique du document. « À la suite » remplit chaque page au maximum.' },
  { k: 'colonnes', l: 'Disposition', icone: 'colonnes', si: D => D.colonnes, choix: [['', 'Une colonne'], ['2', 'Deux colonnes']], aide: 'En deux colonnes, les éléments se placent côte à côte, par paires.' },
  { k: 'coupure', l: 'Une nouvelle page à chaque classe', si: D => D.groupes, choix: [['', 'Non'], ['groupe', 'Oui']], aide: 'Les élèves regroupés par classe (ou par chambre) commencent chacun une nouvelle page.' },
  { k: 'marges', l: 'Marges', choix: [['etroites', 'Étroites'], ['', 'Normales'], ['larges', 'Larges']] },
  { k: 'police', l: 'Taille du texte', choix: [['petite', 'Petite'], ['', 'Normale'], ['grande', 'Grande']] },
  { k: 'lignes', l: 'Hauteur des lignes', choix: [['', 'Comme prévu'], ['compactes', 'Compactes'], ['aerees', 'Aérées'], ['ecriture', 'Pour écrire à la main']] },
  { k: 'style', l: 'Style des tableaux', icone: 'style', choix: [['', 'Comme prévu'], ['zebre', 'Lignes alternées'], ['grille', 'Quadrillage'], ['lignes', 'Traits']] },
  { k: 'entete', l: 'En-tête de l’établissement (logo, adresse)', choix: [['', 'Comme les réglages communs'], ['oui', 'Oui'], ['non', 'Non']] },
  { k: 'numerotation', l: 'Numéros de page', choix: [['', 'Page 2'], ['total', 'Page 2 sur 5'], ['aucune', 'Aucun']] },
];
const COULEURS_MODELE = ['#000091', '#3558a2', '#006a6f', '#447049', '#716043', '#b34000', '#a94645', '#6e445a', '#3a3a3a'];
const COMMUN_DEFAUT = {
  etablissement: '', ville: '', adresse: '',
  piedTableaux: '{etablissement} · édité le {date_heure}', couleur: '#000091', enteteTableaux: false, logos: {}, pied: null,
};
// Textes des lettres du conseil de discipline (une ligne = un paragraphe ; « - » en début de ligne = puce ; **gras**)
const TEXTES_LETTRES = {
  convocation: [
    ['vu', 'Visas', 'Vu le code rural et de la pêche maritime ;\nVu le règlement intérieur de {etablissement} ;\nVu le dossier disciplinaire de {eleve_civilite}, {classe}.'],
    ['decision_eleve', 'Décision (lettre à l’élève)', 'Je vous informe que, conformément à l’article R. 811-83-9 du code rural et de la pêche maritime relatif au pouvoir disciplinaire qui m’est confié, j’ai décidé de vous faire comparaître devant le Conseil de discipline pour les motifs suivants :'],
    ['decision_famille', 'Décision (lettre à la famille)', 'Je vous informe que, conformément à l’article R. 811-83-9 du code rural et de la pêche maritime relatif au pouvoir disciplinaire qui m’est confié, j’ai décidé de faire comparaître **{eleve}, {classe}** devant le Conseil de discipline pour les motifs suivants :'],
    ['decision_autres', 'Décision (membres, professeur principal, délégués)', 'Je vous informe que, conformément à l’article R. 811-83-9 du code rural et de la pêche maritime relatif au pouvoir disciplinaire qui m’est confié, j’ai décidé de faire comparaître l’élève **{eleve}, {classe}** devant le Conseil de discipline pour les motifs suivants :'],
    ['reglement', 'Avant les chapitres du règlement', 'Ce comportement va à l’encontre du règlement intérieur de l’établissement :'],
    ['reunion_eleve', 'Invitation (élève)', 'Je vous demande de bien vouloir vous présenter devant cette instance qui se réunira le :'],
    ['reunion_famille', 'Invitation (famille)', 'En tant que représentant légal de votre enfant mineur, vous voudrez bien vous présenter devant cette instance qui se réunira le :'],
    ['reunion_membre', 'Invitation (membre du conseil)', 'Je vous demande de bien vouloir participer à la réunion de cette instance qui se tiendra le :'],
    ['reunion_pp', 'Invitation (professeur principal)', 'En qualité de **professeur principal** de la classe, afin d’être entendu par le conseil de discipline je vous demande de bien vouloir participer à la réunion de cette instance qui se tiendra le :'],
    ['reunion_delegue', 'Invitation (délégué)', 'En qualité de **délégué(e) de la classe**, afin d’être entendu(e) par le conseil de discipline je vous demande de bien vouloir participer à la réunion de cette instance qui se tiendra le :'],
    ['droits_eleve', 'Droits de l’élève', 'Je vous informe que vous avez la possibilité :\n- de prendre connaissance de votre dossier disciplinaire sur rendez-vous auprès de {cpe} ;\n- d’exposer, lors de la séance du conseil de discipline, votre défense oralement ou par écrit ;\n- d’être assisté(e) par une personne de votre choix. Dans ce cas, vous voudrez bien m’adresser dans les plus brefs délais, le nom et les coordonnées de la personne chargée de votre défense afin que je puisse la convoquer devant le conseil de discipline.\n- de garder le silence.\n\nJ’informe par courrier votre représentant légal de votre situation et le convoque à la réunion du conseil de discipline.'],
    ['droits_famille', 'Droits de la famille', 'Je vous informe que vous avez la possibilité :\n- de prendre connaissance du dossier disciplinaire sur rendez-vous auprès de {cpe} ;\n- d’être assisté(e) par une personne de votre choix. Dans ce cas, vous voudrez bien m’adresser dans les plus brefs délais, le nom et les coordonnées de la personne chargée de la défense de votre enfant afin que je puisse la convoquer devant le conseil de discipline.\n\nLors de la séance du conseil de discipline, votre enfant et vous-même pourrez présenter sa défense oralement ou par écrit.'],
    ['secret', 'Rappel du secret (membres, professeur, délégués)', 'Je vous rappelle que vous êtes tenu à l’obligation de secret en ce qui concerne tous les faits et documents dont vous aurez connaissance à l’occasion de cette affaire.'],
    ['politesse', 'Formule de politesse', 'Je vous prie d’agréer, **{salutation},** l’expression de mes salutations distinguées.'],
  ],
  notification: [
    ['vu', 'Visas', 'Vu le code rural et de la pêche maritime ;\nVu le règlement intérieur de {etablissement} ;\nVu le dossier disciplinaire de {eleve_civilite}, {classe}.\nAprès lecture du rapport motivant la proposition de sanction,\nAprès délibération du conseil de discipline réuni en date du {date_conseil}.'],
    ['prononce_eleve', 'Sanction prononcée (lettre à l’élève)', 'Je vous informe, qu’en application des articles R. 811-28 et R. 811-83-1 à R. 811-83-23 du code rural et de la pêche maritime, le **conseil de discipline réuni le {date_conseil}** a prononcé à votre encontre la sanction suivante, immédiatement exécutoire :'],
    ['prononce_famille', 'Sanction prononcée (lettre à la famille)', 'Je vous informe, qu’en application des articles R. 811-28 et R. 811-83-1 à R. 811-83-23 du code rural et de la pêche maritime, le **conseil de discipline réuni le {date_conseil}** a prononcé à l’encontre de votre enfant **{eleve}, {classe}** la sanction suivante, immédiatement exécutoire :'],
    ['motifs', 'Avant les motifs', 'Cette sanction est motivée par le(s) motif(s) suivant(s) :'],
    ['reglement', 'Avant les chapitres du règlement', 'Ce comportement va à l’encontre du règlement intérieur de l’établissement :'],
    ['info_eleve', 'Information de la famille (lettre à l’élève)', 'J’informe par courrier votre représentant légal de cette sanction.'],
    ['politesse', 'Formule de politesse', 'Je vous prie d’agréer, **{salutation},** l’expression de mes salutations distinguées.'],
  ],
};
const CHAMPS_LETTRES = [['eleve', 'NOM Prénom de l’élève'], ['eleve_civilite', 'M. / Mme NOM Prénom'], ['classe', 'classe'], ['salutation', 'Madame, Monsieur…'], ['date_conseil', 'date du conseil'],
  ['etablissement', 'établissement (paramètres du conseil)'], ['cpe', 'CPE (paramètres du conseil)']];
const CHAMPS_TABLEAUX = [['titre', 'titre calculé par le widget'], ['sous_titre', 'sous-titre calculé'], ['date', 'date du jour'], ['date_longue', 'date en toutes lettres'], ['date_heure', 'date et heure'],
  ['annee_scolaire', 'année scolaire'], ['etablissement', 'nom de l’établissement'], ['ville', 'ville de l’établissement'], ['utilisateur', 'ton nom']];
const CHAMPS_AVOIR = [['numero', 'numéro de l’avoir'], ['eleve', 'élève'], ['classe', 'classe'], ['trimestre', 'trimestre'], ['lot', 'facture d’origine'], ['tiers', 'tiers payeur'], ['montant', 'montant de l’avoir'],
  ['facture', 'montant facturé'], ['du', 'montant dû'], ['motif', 'motif'], ['bourse_facturee', 'bourse déduite sur la facture'], ['bourse_recalculee', 'bourse recalculée'], ['reliquat_bourse', 'reliquat de bourse à verser'],
  ['reversement_bourse', 'reversement de bourse dû'], ['complement_pension', 'complément à facturer'], ['date', 'date du jour'], ['etablissement', 'établissement']];

// ----- Lecture et écriture -----
async function assurerTableModeles() {
  if (!(await structureModifiable())) return;
  const tables = await listerTables(); if (tables.includes(T_MOD)) return;
  await appliquerActions([['AddTable', T_MOD, [col('Cle'), col('Nom'), col('Donnees'), col('Modifie_le', 'DateTime:Europe/Paris'), col('Modifie_par')]]]);
  for (const d of [['ModifyColumn', T_MOD, 'Modifie_le', { formula: 'NOW()', recalcWhen: 2 }], ['ModifyColumn', T_MOD, 'Modifie_par', { formula: FORMULE_AUTEUR, recalcWhen: 2 }]]) {
    try { await appliquerActions([d]); } catch (e) { /* ignoré */ }
  }
}
async function chargerModeles() {
  S.modeles = new Map();
  try {
    if (!(await listerTables()).includes(T_MOD)) return;
    enLignes(await grist.docApi.fetchTable(T_MOD)).forEach(r => { let d = {}; try { d = JSON.parse(r.Donnees || '{}'); } catch (e) { /* ignoré */ }
      let refuses = []; if (!estDicoJSON(d)) d = {}; if ('logos' in d) { refuses = logosRefuses(d.logos); d.logos = logosSurs(d.logos); }   // logos relus de Grist : images « data: » seulement (voir logosSurs)
      S.modeles.set(r.Cle, { id: r.id, d, le: r.Modifie_le, par: r.Modifie_par, logosRefuses: refuses }); });
  } catch (e) { /* modèles facultatifs : les PDF gardent leur présentation d'origine */ }
}
const modeleBrut = cle => ((S.modeles || new Map()).get(cle) || {}).d || {};
// Établissement, ville et adresse : ceux de la fiche établissement (Administration › Premiers pas)
const communDefaut = () => ({ ...COMMUN_DEFAUT, etablissement: ETAB.nom || '', ville: ETAB.ville || '', adresse: ETAB.adresse || '' });
const communModeles = () => ({ ...communDefaut(), ...modeleBrut('_commun') });
// Signataire des courriers (P59) : fonction et nom saisis une seule fois dans les Réglages communs. Ils servent de valeur par défaut au publipostage,
// aux certificats et au conseil de discipline ; vides (cas de départ), chaque courrier garde sa valeur d'origine. Un courrier déjà réglé garde le sien.
const signataireCommun = () => { const C = modeleBrut('_commun'), t = k => (typeof C[k] === 'string' ? C[k].trim() : ''); return { fonction: t('signataireFonction'), nom: t('signataireNom') }; };
// Modèle d'un PDF : réglages propres + réglages communs (chargés une seule fois)
async function modelePDF(cle) {
  try { await chargerUneFois(chargerModeles); } catch (e) { /* ignoré */ }
  return { ...modeleBrut(cle), commun: communModeles() };
}
// Options de contenu d'un document (graphiques à imprimer, lignes vides…) : valeurs enregistrées, sinon celles par défaut
const optionsDe = (cle, d) => ({ ...Object.fromEntries(((DETAILS_PDF[cle] || {}).options || []).map(o => [o.k, o.type === 'liste' ? [] : o.defaut])), ...((d || {}).options || {}) });
async function optionsDoc(cle) { try { await chargerUneFois(chargerModeles); } catch (e) { /* ignoré */ } return optionsDe(cle, modeleBrut(cle)); }
async function enregistrerModele(cle, d, nom = '') {
  await assurerTableModeles();
  const ex = (S.modeles || new Map()).get(cle), Donnees = JSON.stringify(d);
  await appliquerActions([ex ? ['UpdateRecord', T_MOD, ex.id, { Donnees }] : ['AddRecord', T_MOD, null, { Cle: cle, Nom: nom, Donnees }]], { libelle: `modèle « ${nom || cle} »` });
  await chargerModeles();
}
async function supprimerModele(cle) {
  const ex = (S.modeles || new Map()).get(cle); if (!ex) return;
  await appliquerActions([['RemoveRecord', T_MOD, ex.id]], { libelle: `modèle « ${cle} »` }); await chargerModeles();
}
const peutModifierModeles = () => peutModifier('Secretariat') || peutModifier('Administration') || peutModifier('Discipline');

// ----- Champs à remplacer, gras et puces -----
function varsModele(extra = {}) {
  const auj = new Date(), an = dmy(DATE_RENTREE).getUTCFullYear(), C = communModeles();
  const moi = (S.utilisateurs || []).find(u => String(u.Email || '').toLowerCase() === S.moi);
  return { date: auj.toLocaleDateString('fr-FR'), date_longue: auj.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
    date_heure: auj.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }), annee_scolaire: `${an}-${an + 1}`, etablissement: C.etablissement, ville: C.ville,
    utilisateur: (moi && moi.Nom) || S.moiExact || '', ...extra };
}
const remplirModele = (t, v) => String(t ?? '').replace(/\{([a-z_0-9]+)\}/gi, (m, k) => (k in v ? String(v[k] ?? '') : m));
function segmentsGras(t) {
  const segs = []; String(t).split(/(\*\*[^*]+\*\*)/).forEach(p => { if (!p) return; const m = /^\*\*([^*]+)\*\*$/.exec(p); segs.push(m ? { t: m[1], b: true } : { t: p }); });
  return segs.length ? segs : [{ t: '' }];
}
// Paragraphes d'un texte de modèle : une ligne = un paragraphe, ligne vide = espace, « - » = puce
function paragraphesPDF(doc, texte, x, y, w, o = {}) {
  const taille = o.taille || 10.5, police = o.police || 'helvetica';
  String(texte || '').split('\n').forEach(l => {
    if (!l.trim()) { y += taille * 0.3528 * 0.85; return; }
    const m = /^\s*[-•]\s+(.*)$/.exec(l);
    if (m) { doc.setFont(police, 'normal'); doc.setFontSize(taille); doc.text('•', x + 6, y); y = texteRiche(doc, segmentsGras(m[1]), x + 11, y, w - 11, { ...o, taille, police }); }
    else y = texteRiche(doc, segmentsGras(l), x, y, w, { ...o, taille, police });
  });
  return y;
}
// Texte d'une lettre : modèle enregistré, sinon texte d'origine
function texteLettre(modele, cle, vars) {
  const d = modeleBrut(modele), def = (TEXTES_LETTRES[modele] || []).find(t => t[0] === cle);
  return remplirModele((d.textes || {})[cle] ?? (def ? def[2] : ''), vars);
}
// Couleur des en-têtes : celle du document s'il en a une, sinon celle des réglages communs
const couleurModele = M => { const c = (M && M.couleur) || ((M && M.commun) || communModeles()).couleur || '#000091'; const m = /^#?([0-9a-f]{6})$/i.exec(String(c).trim()); const h = m ? m[1] : '000091'; return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
// Logos et pied des courriers : réglages communs, sinon ceux du conseil de discipline s'ils sont chargés
// Logos des courriers : ceux des réglages communs, sinon ceux du conseil de discipline ; toujours repassés par logosSurs (alpha 0.73.5),
// pour qu'aucune valeur autre qu'une image « data:image/… » n'atteigne jsPDF ou une balise <img>, d'où qu'elle vienne
const logosCourrier = C => logosSurs(Object.keys((C || {}).logos || {}).length ? C.logos : ((S.disc || {}).param || {}).logos);
const piedLignes = C => (C.pied && C.pied.length ? C.pied : ((S.disc || {}).param || {}).pied) || paramDiscDefaut().pied;
function enteteCourrier(doc, M) {
  const C = M.commun || communModeles(), logo = logosCourrier(C).entete;
  let y = 14;
  if (logo && logo.data) { const h = 22, w = Math.min(45, h * (logo.w / logo.h || 1.5)); try { doc.addImage(logo.data, 18, 8, w, h); } catch (e) { /* image illisible */ } y = 34; }
  else { doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(20); doc.text(pdfTexte(C.etablissement), 18, 16);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(90); String(C.adresse || '').split('\n').forEach((l, i) => doc.text(pdfTexte(l), 18, 21 + i * 3.8)); y = 36; }
  doc.setTextColor(20);
  return y;
}
function piedCourrier(doc, M) {
  const C = M.commun || communModeles(), L = logosCourrier(C), W = 210, pg = L.piedGauche, pdr = L.piedDroit;
  if (pg && pg.data) { const h = 20, w = Math.min(40, h * (pg.w / pg.h || 1.8)); try { doc.addImage(pg.data, 14, 271, w, h); } catch (e) { /* ignoré */ } }
  if (pdr && pdr.data) { const h = 20, w = Math.min(28, h * (pdr.w / pdr.h || 1)); try { doc.addImage(pdr.data, W - 14 - w, 271, w, h); } catch (e) { /* ignoré */ } }
  doc.setFont('times', 'normal'); let yp = 276;
  piedLignes(C).forEach((l, i) => { doc.setFontSize(i === 0 ? 10.5 : 9); doc.setTextColor(...(/^https?:/.test(l) ? [40, 70, 160] : [20, 20, 20])); doc.text(pdfTexte(l), W / 2, yp, { align: 'center' }); yp += i === 0 ? 5 : 4.2; });
  doc.setTextColor(20);
}
// Titre d'un PDF à mise en page propre (élèves par classe, plan d'internat)
async function titreModele(cle, defaut, extra = {}) { const M = await modelePDF(cle); return M.titre ? remplirModele(M.titre, varsModele({ titre: defaut, ...extra })) : defaut; }

// ----- Sections partagées entre l'impression réelle et l'aperçu -----
// Statistiques : chiffres clés, puis chaque graphique (barres et nombres, ou nombres seuls), sans les graphiques décochés dans le modèle
function sectionsStatistiques(chiffres, graphes, O = {}) {
  const exclus = new Set((O.exclus || []).map(titreGrapheActuel)), barresOk = O.rendu !== 'nombres';
  return [...(O.chiffres === 'non' ? [] : [{ titre: 'Chiffres clés', entetes: ['Indicateur', 'Valeur'], lignes: chiffres.map(c => [c[1], String(c[0])]), droite: [1], largeurs: { 0: 110, 1: 40 } }]),
    ...graphes.filter(g => !exclus.has(g.titre)).map(g => { const tot = g.total || g.d.reduce((s, x) => s + x[1], 0) || 1, plus = Math.max(1, ...g.d.map(x => x[1]));
      return barresOk ? { titre: g.titre, entetes: ['', 'Élèves', '%', ''], lignes: g.d.map(([l, n]) => [l, String(n), `${Math.round(n / tot * 100)} %`, '']),
        largeurs: { 0: 62, 1: 16, 2: 14, 3: 62 }, droite: [1, 2], barres: { col: 3, valeurs: g.d.map(x => x[1] / plus) }, note: g.note }
        : { titre: g.titre, entetes: ['', 'Élèves', '%'], lignes: g.d.map(([l, n]) => [l, String(n), `${Math.round(n / tot * 100)} %`]), largeurs: { 0: 90, 1: 20, 2: 18 }, droite: [1, 2], note: g.note }; })];
}
// Tableau de travail : une section par classe (ou une seule, séparée par classe), lignes et colonnes vides du modèle
function sectionsTravail(nomT, entetes, feuilles, parPage, O = {}, largeurs = {}) {
  const nv = Math.max(0, Math.min(4, Number(O.colonnesVides) || 0)), lv = Math.max(0, Math.min(15, Number(O.lignesVides) || 0));
  const ent = [...entetes, ...Array.from({ length: nv }, (_, i) => (O.titreColonnesVides ? `${O.titreColonnesVides}${nv > 1 ? ` ${i + 1}` : ''}` : ' '))];
  const comp = l => [...l, ...Array(nv).fill('')], vides = () => Array.from({ length: lv }, () => Array(ent.length).fill(''));
  const lg = { ...largeurs, ...Object.fromEntries(Array.from({ length: nv }, (_, i) => [entetes.length + i, 26])) };
  if (parPage) return feuilles.map(([c, l], i) => ({ titre: `${i ? `${nomT} · ` : ''}${c} (${l.length} élève${l.length > 1 ? 's' : ''})`, nouvellePage: i > 0, entetes: ent, lignes: [...l.map(comp), ...vides()], largeurs: lg }));
  const f = feuilles.flatMap(([c, l]) => Array(l.length + lv).fill(c));
  return [{ entetes: ent, lignes: feuilles.flatMap(([, l]) => [...l.map(comp), ...vides()]), largeurs: lg, separer: i => f[i] || '' }];
}

// ----- Aperçu en direct : le vrai PDF, avec des données d'exemple, affiché page par page (pdf.js) -----
const NOMS_EX = [['MARTIN', 'Léa'], ['BERNARD', 'Hugo'], ['DUBOIS', 'Chloé'], ['THOMAS', 'Lucas'], ['ROBERT', 'Manon'], ['RICHARD', 'Nathan'], ['PETIT', 'Camille'], ['DURAND', 'Louis'],
  ['LEROY', 'Inès'], ['MOREAU', 'Jules'], ['SIMON', 'Zoé'], ['LAURENT', 'Tom'], ['LEFEBVRE', 'Lina'], ['MICHEL', 'Enzo'], ['GARCIA', 'Jade'], ['DAVID', 'Noah'], ['BERTRAND', 'Rose'], ['ROUX', 'Adam'],
  ['VINCENT', 'Alice'], ['FOURNIER', 'Théo'], ['MOREL', 'Anna'], ['GIRARD', 'Paul'], ['ANDRE', 'Louise'], ['MERCIER', 'Gabin']];
const classesEx = () => { const l = (EFFECTIFS || []).map(c => c[1]).filter(Boolean).slice(0, 3); return l.length >= 2 ? l : ['2nde GT', '1ère STAV', 'BTS ACSE 1']; };
const elevesEx = (n = 24) => { const cl = classesEx(); return Array.from({ length: n }, (_, i) => ({ nom: NOMS_EX[i % NOMS_EX.length][0], prenom: NOMS_EX[i % NOMS_EX.length][1],
  classe: cl[Math.floor(i * cl.length / n)], regime: ['Interne', 'Demi-pensionnaire', 'Externe'][i % 3], chambre: `CH ${10 + Math.floor(i / 2)}` })); };
const SOUS_EX = 'Aperçu du modèle · données d’exemple';
const EXEMPLES_PDF = {
  liste: nom => { const L = elevesEx(24); return { titre: nom, sousTitre: SOUS_EX, paysage: false,
    sections: [{ entetes: ['Nom', 'Prénom', 'Classe', 'Régime', 'Remarque'], lignes: L.map(e => [e.nom, e.prenom, e.classe, e.regime, '']), separer: i => L[i].classe, largeurs: { 0: 40, 1: 32, 2: 30, 3: 36 } }] }; },
  effectifs: () => { const cl = classesEx(); const l = cl.map((c, i) => [c, 24 + i * 3, 10 + i, 9 + i, 5, i % 2, 1, 6 + i]);
    return { titre: 'EFFECTIF (exemple)', sousTitre: SOUS_EX, compact: true, sections: [{ entetes: ['Classes', 'Effectif', 'Demi-pens.', 'Internes', 'Externes', 'Démissions', 'Arrivés', 'Boursiers'], lignes: l.map(x => x.map(String)),
      pied: ['TOTAUX', ...[1, 2, 3, 4, 5, 6, 7].map(k => String(l.reduce((s, x) => s + x[k], 0)))], droite: [1, 2, 3, 4, 5, 6, 7] }, { titre: 'Synthèse', entetes: ['Filles', 'Garçons', 'Boursiers'], lignes: [['41', '42', '21']] }] }; },
  fiche: nom => ({ titre: `${nom} : EXEMPLE Camille`, sousTitre: SOUS_EX, paysage: false, compact: true, sections: [
    { titre: 'Élève', entetes: ['Information', 'Valeur'], lignes: [['Civilité', 'Mme'], ['Date de naissance', '12/03/2010'], ['Téléphone', '06 00 00 00 00'], ['Adresse', '1 rue de l’Exemple 00000 VILLE']], largeurs: { 0: 62 } },
    { titre: 'Familles', entetes: ['Information', 'Valeur'], lignes: [['Responsable 1', 'M. EXEMPLE Dominique'], ['Téléphone', '06 00 00 00 01'], ['Responsable 2', 'Mme EXEMPLE Claude']], largeurs: { 0: 62 } },
    { titre: 'Scolarité', entetes: ['Information', 'Valeur'], lignes: [['Classe', classesEx()[0]], ['Régime', 'Interne'], ['Établissement d’origine', 'Collège de l’Exemple']], largeurs: { 0: 62 } },
    { titre: 'Vie scolaire', entetes: ['Information', 'Valeur'], lignes: [['Sortie sans cours autorisée', 'Oui'], ['Droit à l’image', 'Non'], ['Chambre', 'CH 12']], largeurs: { 0: 62 } }] }),
  stats: (nom, O) => { const cl = classesEx();
    const g = [['Effectif par classe', cl.map((c, i) => [c, 18 + i * 5])], ['Régime', [['Interne', 46], ['Demi-pensionnaire', 38], ['Externe', 12]]], ['Démissions par classe', cl.map((c, i) => [c, i + 1])],
      ['Démissions par mois', [['septembre', 2], ['octobre', 1], ['novembre', 3]]], ['Motifs de démission', [['Réorientation', 3], ['Déménagement', 2], ['Motif non précisé', 1]]],
      ['Inscription ou réinscription', [['Réinscription', 52], ['Inscription', 44]]], ['Filles et garçons', [['Filles', 49], ['Garçons', 47]]], ['Département de résidence', [['Département A', 51], ['Département B', 30], ['Département C', 15]]],
      ['Âge', [['15 ans', 20], ['16 ans', 31], ['17 ans', 28], ['18 ans', 17]]], ['Langue vivante', [['Anglais', 70], ['Espagnol', 26]]], ['Nationalité', [['Française', 93], ['Autre', 3]]]]
      .map(([titre, d]) => ({ titre, d, total: d.reduce((s, x) => s + x[1], 0) }));
    return { titre: 'Statistiques', sousTitre: SOUS_EX, paysage: true, compact: true, pageParSection: true, sections: sectionsStatistiques([[96, 'élèves'], [46, 'internes'], [38, 'demi-pensionnaires'], [12, 'externes'], [6, 'démissions']], g, O) }; },
  barres: nom => { const cl = classesEx(), A = ['2024-2025', '2025-2026', '2026-2027'], C = ['#a3aea8', '#1d6fa3', '#b42318'];
    const groupes = cl.map((c, i) => ({ nom: c, v: Object.fromEntries(A.map((a, j) => [a, 20 + i * 3 + j * 2])) })), ser = A.map((a, j) => ({ cle: a, nom: a, c: C[j] }));
    return { titre: nom, sousTitre: SOUS_EX, paysage: true, compact: true, pageParSection: true, avantTableau: { hauteur: 120, dessin: (doc, x, y, w, h) => dessinerBarresPDF(doc, x, y, w, h, groupes, ser) },
      sections: [{ titre: 'Valeurs', entetes: ['Classe', ...A], lignes: groupes.map(g => [g.nom, ...A.map(a => String(g.v[a]))]), droite: [1, 2, 3] }] }; },
  courbe: nom => { const v = [312, 318, 321, 320, 318, 316, 315, 313, 312, 310, 309, 0];
    return { titre: nom, sousTitre: SOUS_EX, paysage: true, compact: true, pageParSection: true, avantTableau: { hauteur: 80, dessin: (doc, x, y, w, h) => dessinerCourbePDF(doc, x, y, w, h, [{ v: v.slice(0, 11), c: '#1d6fa3', fort: true }], MOIS_SCOLAIRES.slice(0, 11).map(m => m.slice(0, 4))) },
      sections: [{ titre: 'Effectifs de fin de mois', entetes: MOIS_SCOLAIRES.slice(0, 11).map(m => m.slice(0, 4)), lignes: [v.slice(0, 11).map(String)] }] }; },
  travail: (nom, O) => { const L = elevesEx(24), cl = classesEx(), parPage = O.parClasse !== 'non';
    const feuilles = cl.map(c => [c, L.filter(e => e.classe === c).map(e => [e.nom, e.prenom, e.classe, ['X', '', 'X'][e.nom.length % 3], ''])]).filter(f => f[1].length);
    return { titre: 'Retour des autorisations (exemple)', sousTitre: SOUS_EX, paysage: true, bordsNets: true, sections: sectionsTravail('Retour des autorisations', ['Nom', 'Prénom', 'Classe', 'Autorisation rendue', 'Remarque'], feuilles, parPage, O, { 3: 26 }) }; },
  cahier: nom => { const L = elevesEx(20);
    return { titre: nom, sousTitre: `${SOUS_EX} · semaine du ____ / ____ / ________`, paysage: true, bordsNets: true, annotations: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi'],
      sections: [{ entetes: ['Chambre', 'Élève', 'Classe', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi'], lignes: L.map(e => [e.chambre, `${e.nom} ${e.prenom}`, e.classe, '', '', '', '']), separer: i => L[i].chambre, fort: true, largeurs: { 0: 22, 1: 60, 2: 30 } }] }; },
  montants: nom => { const L = elevesEx(18), m = i => 400 + (i * 37) % 180;
    return { titre: nom, sousTitre: SOUS_EX, paysage: true, compact: true, sections: [{ entetes: ['Élève', 'Classe', 'Régime', 'T1', 'T2', 'T3', 'Total'],
      lignes: L.map((e, i) => [`${e.nom} ${e.prenom}`, e.classe, e.regime, eur(m(i)), eur(m(i) * 0.8), eur(m(i) * 0.6), eur(m(i) * 2.4)]), droite: [3, 4, 5, 6],
      pied: ['Total', '', '', eur(L.reduce((s, e, i) => s + m(i), 0)), '', '', eur(L.reduce((s, e, i) => s + m(i) * 2.4, 0))] }] }; },
  emargement: nom => ({ titre: nom, sousTitre: SOUS_EX, paysage: false, bordsNets: true, sections: [{ entetes: ['Nom et prénom', 'Convoqué(e) en qualité de', 'Signature'],
    lignes: [['Mme EXEMPLE Claude', 'Présidente'], ['M. MODÈLE Dominique', 'Membre de droit'], ['Mme TEST Camille', 'Représentante des parents'], ['', ''], ['', '']].map(l => [...l, '']), largeurs: { 0: 62, 1: 68, 2: 60 }, hauteur: 14 }] }),
  manquants: (nom, O) => { const L = elevesEx(18), cl = classesEx(), P = ['Pièce d’identité', 'RIB', 'Assurance scolaire', 'Carnet de vaccination'];
    const feuilles = cl.map(c => [c, L.filter(e => e.classe === c).map((e, i) => [`${e.nom} ${e.prenom}`, P.slice(0, 1 + i % 3).join(', '), O.aVerifier === 'non' ? '' : i % 2 ? 'RIB (à vérifier)' : ''])]);
    return { titre: nom, sousTitre: SOUS_EX, paysage: false, sections: feuilles.map(([c, l], i) => ({ titre: `${c} (${l.length} élève${l.length > 1 ? 's' : ''})`, nouvellePage: O.parClasse !== 'non' && i > 0,
      entetes: ['Élève', 'Pièces manquantes', 'À vérifier, non conformes'], lignes: l, largeurs: { 0: 50 } })) }; },
};
const AVOIR_EXEMPLE = { Numero: 'AV-2026-000', Eleve: 'EXEMPLE Camille', Classe: '2nde GT', Periode: 'T2', Lot: 'np', Tiers: 'M. EXEMPLE Dominique', Mode: 'P 5', Montant_facture: '612.40', Montant_du: '318.20', Montant: '294.20', Motif: 'Démission (exemple)' };
// Lettre du conseil de discipline avec un élève et un conseil d'exemple (ajoutés le temps du dessin, puis retirés)
async function lettreExemple(cle, d, telecharger) {
  await chargerJsPDF(); await chargerUneFois(chargerDiscipline).catch(() => {});
  if (!S.disc) throw new Error('paramètres du conseil de discipline non lisibles avec ton profil');
  const garde = S.modeles.get(cle); S.modeles.set(cle, { ...(garde || {}), d });
  const faux = { id: -9999, [COL.dossier]: '-9999', [COL.nom]: 'EXEMPLE', [COL.prenom]: 'Camille', [COL.classe]: classesEx()[0], [COL.civilite]: 'Mme' };
  S.eleves.push(faux);
  try {
    const auj = new Date(), c = { dossier: '-9999', date: isoJ(new Date(auj.getTime() + 10 * 864e5)), heure: '09:00', dateLettre: isoJ(auj), numero: '000', classeLib: classesEx()[0],
      motifs: 'Exemple de motif : manquements répétés au règlement intérieur.', chapitres: ['Chapitre exemple : respect des personnes et des biens'], decision: { sanction: 'Exemple de sanction', date: isoJ(auj) } };
    const dest = { type: 'famille', nom: 'M. et Mme EXEMPLE', adresse: '1 rue de l’Exemple\n00000 VILLE', civ: 'M.' };
    const doc = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    if (cle === 'notification') { lettreNotification(doc, c, dest, 11); doc.addPage(); versoRecours(doc); } else lettreDiscipline(doc, c, dest, 10.5);
    if (telecharger) { doc.save(`Exemple_${cle}.pdf`); return null; }
    return { buffer: doc.output('arraybuffer'), pages: doc.internal.getNumberOfPages() };
  } finally { S.eleves.splice(S.eleves.indexOf(faux), 1); if (garde) S.modeles.set(cle, garde); else S.modeles.delete(cle); }
}
// PDF d'exemple d'un document, avec les réglages affichés (même non enregistrés) : renvoie { buffer, pages }, ou le télécharge
async function pdfExemple(cle, d, telecharger = false) {
  const [, , nom, , type] = CATALOGUE_PDF.find(c => c[0] === cle) || [];
  if (type === 'avoir') return pdfAvoirs([AVOIR_EXEMPLE], { apercu: !telecharger, modeleForce: d });
  if (type === 'lettre') return lettreExemple(cle, d, telecharger);
  const D = DETAILS_PDF[cle] || {}, ex = (EXEMPLES_PDF[D.ex] || EXEMPLES_PDF.liste)(nom, optionsDe(cle, d), cle);
  return exporterPDF({ modele: cle, nom: `Exemple ${nom}`, apercu: !telecharger, modeleForce: d, ...ex });
}
const apercuPossible = () => !/jsdom/i.test((navigator || {}).userAgent || '') && !window.SANS_APERCU_PDF;
// pdf.js (alpha 0.73.5 : version 6, hébergée dans lib/) : module ES chargé avec son empreinte ; son worker est téléchargé avec vérification
// d'empreinte puis lancé depuis la mémoire (blob), une seule fois par session et partagé par tous les aperçus
let _workerPdfJs = null;
async function chargerPdfJs() {
  if (!window.pdfjsLib) await chargerLib('pdfjs/6.5.438/pdf.min.js', { module: true });
  if (!window.pdfjsLib) throw new Error('bibliothèque d’aperçu illisible');
  if (!_workerPdfJs) _workerPdfJs = (async () => {
    const u = URL.createObjectURL(new Blob([await fichierLibVerifie('pdfjs/6.5.438/pdf.worker.min.js')], { type: 'text/javascript' }));
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = u; return new window.pdfjsLib.PDFWorker({ name: 'apercus' });   // donné à getDocument : jamais détruit avec un document
  })();
  try { return await _workerPdfJs; } catch (e) { _workerPdfJs = null; throw e; }
}
// Dessine les premières pages d'un PDF (pdf.js) dans une zone ; s'arrête si un aperçu plus récent est demandé (alpha 0.67 : partagé avec le publipostage)
async function pagesPDFDans(zone, buffer, { max = 8, encore = () => true, legende = i => `Page ${i}` } = {}) {
  const worker = await chargerPdfJs();
  // PDF fabriqué sur place par jsPDF ; ni WebAssembly ni formulaires XFA (rien à télécharger en plus, surface réduite) ;
  // isEvalSupported : sans effet en version 6, protège (CVE-2024-4367) si l'on revenait à une version 3 ou 4
  const tache = window.pdfjsLib.getDocument({ data: new Uint8Array(buffer).slice(), worker, isEvalSupported: false, enableXfa: false, useWasm: false });   // copie : pdf.js cède les octets au worker
  try {
    const pdf = await tache.promise;
    const n = Math.min(pdf.numPages, max), r = window.devicePixelRatio || 1, figures = [];
    for (let i = 1; i <= n; i++) {
      const page = await pdf.getPage(i), v1 = page.getViewport({ scale: 1 }), largeur = Math.min(Math.max(zone.clientWidth - 24, 220), 520);
      const vp = page.getViewport({ scale: largeur / v1.width * r }), c = document.createElement('canvas');
      c.width = Math.round(vp.width); c.height = Math.round(vp.height); c.style.width = `${Math.round(vp.width / r)}px`;
      await page.render({ canvas: c, viewport: vp }).promise;
      if (!encore()) return null;
      const f = document.createElement('figure'); f.className = 'mod-page'; f.appendChild(c); const cap = document.createElement('figcaption'); cap.textContent = legende(i); f.appendChild(cap); figures.push(f);
    }
    zone.innerHTML = ''; figures.forEach(f => zone.appendChild(f));
    return { n, total: pdf.numPages };
  } finally { tache.destroy(); }   // libère le document dans le worker partagé, qui reste ouvert pour l'aperçu suivant
}
let _apercuJeton = 0, _apercuMinuterie = null;
function planifierApercu(delai = 450) { clearTimeout(_apercuMinuterie); _apercuMinuterie = setTimeout(rendreApercuModele, delai); }
async function rendreApercuModele() {
  const zone = $('#mod-pages'), info = $('#mod-nb-pages'); if (!zone || !S.modBrouillon) return;
  const jeton = ++_apercuJeton, cle = S.modBrouillon.cle;
  if (!apercuPossible()) { zone.innerHTML = '<p class="note">Aperçu en direct indisponible ici : « Télécharger l’exemple » donne le PDF.</p>'; return; }
  zone.classList.add('calcul');
  try {
    lireTextesModele();
    const res = await pdfExemple(cle, S.modBrouillon.d);
    if (jeton !== _apercuJeton) return;
    const r = await pagesPDFDans(zone, res.buffer, { encore: () => jeton === _apercuJeton });
    if (r && info) info.textContent = `${r.total} page${r.total > 1 ? 's' : ''}${r.total > r.n ? ` · les ${r.n} premières` : ''}`;
  } catch (e) { if (jeton === _apercuJeton) { zone.innerHTML = `<p class="note">Aperçu impossible : ${esc(e.message)}. « Télécharger l’exemple » donne le PDF.</p>`; if (info) info.textContent = ''; } }
  finally { if (jeton === _apercuJeton) zone.classList.remove('calcul'); }
}

// ----- Page « Modèles de documents » : liste à gauche, réglages au centre, aperçu à droite -----
// Petites pages dessinées (orientation, éléments par page, colonnes, style des tableaux)
function iconeMEP(type, v) {
  const page = (w, h, inner) => `<svg viewBox="0 0 34 34" width="30" height="30" aria-hidden="true"><rect x="${(34 - w) / 2}" y="${(34 - h) / 2}" width="${w}" height="${h}" rx="1.5" fill="#fff" stroke="currentColor" stroke-width="1.3"/>${inner((34 - w) / 2, (34 - h) / 2, w, h)}</svg>`;
  const bloc = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".8" fill="currentColor" opacity=".55"/>`;
  if (type === 'orientation') return v === 'paysage' ? page(30, 21, () => '') : v === 'portrait' ? page(21, 30, () => '') : page(21, 30, (x, y) => `<text x="${x + 10.5}" y="${y + 19}" font-size="11" text-anchor="middle" fill="currentColor" font-weight="700">A</text>`);
  if (type === 'parpage') { if (v === 'suite') return page(21, 30, (x, y) => [0, 1, 2, 3, 4, 5].map(i => bloc(x + 3, y + 3 + i * 4.2, 15, 2.6)).join(''));
    const n = Number(v) || 1, h = (24 - (n - 1) * 1.6) / n; return page(21, 30, (x, y) => Array.from({ length: n }, (_, i) => bloc(x + 3, y + 3 + i * (h + 1.6), 15, h)).join('')); }
  if (type === 'colonnes') return page(21, 30, (x, y) => v === '2' ? [0, 1].map(c => [0, 1, 2].map(i => bloc(x + 3 + c * 8, y + 3 + i * 8, 7, 6.5)).join('')).join('') : [0, 1, 2].map(i => bloc(x + 3, y + 3 + i * 8, 15, 6.5)).join(''));
  if (type === 'style') return page(26, 22, (x, y) => { const L = [0, 1, 2, 3].map(i => y + 4 + i * 4);
    if (v === 'grille') return [...L.map(yy => `<line x1="${x + 3}" x2="${x + 23}" y1="${yy}" y2="${yy}" stroke="currentColor" stroke-width=".7"/>`), ...[9.6, 16.3].map(xx => `<line x1="${x + xx}" x2="${x + xx}" y1="${y + 4}" y2="${y + 16}" stroke="currentColor" stroke-width=".7"/>`), `<rect x="${x + 3}" y="${y + 4}" width="20" height="12" fill="none" stroke="currentColor" stroke-width=".7"/>`].join('');
    if (v === 'lignes') return L.map(yy => `<line x1="${x + 3}" x2="${x + 23}" y1="${yy + 3}" y2="${yy + 3}" stroke="currentColor" stroke-width=".7"/>`).join('');
    return L.map((yy, i) => i % 2 ? `<rect x="${x + 3}" y="${yy}" width="20" height="3.6" fill="currentColor" opacity=".25"/>` : '').join('') + `<rect x="${x + 3}" y="${y + 3.6}" width="20" height="3.2" fill="currentColor" opacity=".7"/>`; });
  return '';
}
const choixSegmente = (k, choix, val, { icone = '', dis = '', defaut = '' } = {}) => `<div class="seg${icone ? ' seg-icones' : ''}" role="radiogroup" data-seg="${k}">${choix.map(([v, l]) =>
  `<button type="button" role="radio" aria-checked="${(val ?? '') === v}" data-v="${esc(v)}" ${dis}>${icone ? iconeMEP(icone, v) : ''}<span>${esc(l)}${v === defaut && defaut !== '' ? ' <em>par défaut</em>' : ''}</span></button>`).join('')}</div>`;
const iconeDoc = type => ({ lettre: '✉', avoir: '€', special: '▦', courrier: '✉' })[type] || '▤';
const persoModele = cle => (S.modeles || new Map()).has(cle) && Object.keys(modeleBrut(cle)).length > 0;
// P73 : un document sans objet dans l'établissement (cahiers d'internat sans internat, pôle BTS et week-ends sans classe post-bac) n'est plus listé.
// Il reste listé s'il a un modèle personnalisé ou s'il est ouvert, et « Afficher tous les documents » le montre : il peut toujours être réglé.
const aInternatDoc = () => REF_REGIMES.some(r => ['interne', 'interne-externe'].includes(r.categorie)) || (S.eleves || []).some(e => estCategorie(e, 'interne', 'interne-externe'));
const aPostBacDoc = () => (EFFECTIFS || []).some(c => estPostBac(c[0])) || (S.eleves || []).some(e => estPostBac(e[COL.classe]));
const CONDITIONS_PDF = {
  'cahier-garcons': aInternatDoc, 'cahier-filles': aInternatDoc, 'cahier-bts': () => aInternatDoc() && aPostBacDoc(),
  weekend: () => (S.we && S.we.size > 0) || Number((S.tarifs || {}).nuiteeWE) > 0 || reglagesWE().classes.length > 0 || (aInternatDoc() && aPostBacDoc()),
};
const documentUtile = cle => { const f = CONDITIONS_PDF[cle]; if (!f) return true; try { return !!f(); } catch (e) { return true; } };   // dans le doute, le document reste listé
const documentsVisibles = () => CATALOGUE_PDF.filter(c => S.modTous || documentUtile(c[0]) || persoModele(c[0]) || S.modOuvert === c[0]);
function listeModelesHTML(courriers) {
  const VIS = documentsVisibles(), masques = CATALOGUE_PDF.filter(c => !documentUtile(c[0]) && !persoModele(c[0]) && S.modOuvert !== c[0]).length;
  const q = sansAccents(S.modQ || ''), services = [...new Set(VIS.map(c => c[1]))];
  const ok = (nom, ou) => !q || sansAccents(`${nom} ${ou}`).includes(q);
  const bascule = masques ? `<p class="note" style="padding:0 12px"><button type="button" class="lien-bouton" data-mod-tous>${S.modTous ? `Masquer les ${masques} document${masques > 1 ? 's' : ''} sans objet ici` : `Afficher tous les documents (${masques} masqué${masques > 1 ? 's' : ''}, sans objet ici)`}</button></p>` : '';
  return (services.map(s => { const L = VIS.filter(c => c[1] === s && ok(c[2], c[3])), C = s === 'Secrétariat' ? courriers.filter(c => ok(c.nom, 'publipostage')) : [];
    if (!L.length && !C.length) return '';
    return `<h3 style="--c:${COULEUR_SERVICE_PDF[s] || '#3a3a3a'}">${esc(s)}</h3>${L.map(([cle, , nom, , type]) => `<button class="mod-item" data-mod-ouvrir="${cle}" aria-current="${S.modOuvert === cle}" title="${esc(nom)}">
        <span class="mod-ico" aria-hidden="true">${iconeDoc(type)}</span><span class="mod-nom">${esc(nom)}</span>${persoModele(cle) ? '<i class="mod-perso" title="Modèle personnalisé"></i>' : ''}</button>`).join('')}
      ${C.map(c => `<button class="mod-item" data-mod-courrier="${esc(c.cle)}" title="Courrier de publipostage : se modifie dans Publipostage"><span class="mod-ico" aria-hidden="true">✉</span><span class="mod-nom">${esc(c.nom)}</span>${c.perso ? '<i class="mod-perso" title="Courrier personnalisé"></i>' : ''}</button>`).join('')}`; }).join('')
    || '<p class="note" style="padding:0 12px">Aucun document ne correspond.</p>') + bascule;
}
const champsAide = (l, cible = '') => `<div class="mod-variables"><span class="note" style="margin:0">Insérer :</span>${l.map(([k, d]) => `<button type="button" class="puce-var" data-var="${esc(k)}" ${cible} title="${esc(d)}">{${esc(k)}}</button>`).join('')}</div>
  <p class="note" style="margin-top:4px">Clique sur un champ pour l’insérer à l’endroit du curseur. <code>**deux étoiles**</code> : gras ; une ligne qui commence par <code>- </code> : puce.</p>`;
function reglagesMiseEnPage(cle, d, peut) {
  const D = DETAILS_PDF[cle] || {}, dis = peut ? '' : 'disabled';
  const lignes = REGLAGES_MEP.filter(r => !r.si || r.si(D)).map(r => {
    const def = r.k === 'parPage' ? D.parPageDefaut || 'suite' : '', val = d[r.k] ?? def;
    return `<div class="mod-reglage"><div class="mod-reglage-lbl">${esc(r.l)}${r.aide ? `<span class="note">${esc(r.aide)}</span>` : ''}</div>${choixSegmente(r.k, r.choix, val, { icone: r.icone, dis, defaut: def })}</div>`; }).join('');
  const coul = d.couleur || '';
  return `${lignes}<div class="mod-reglage"><div class="mod-reglage-lbl">Couleur des en-têtes de tableau</div>
    <div class="palette" role="radiogroup" data-palette="couleur"><button type="button" role="radio" class="pal-commun" aria-checked="${!coul}" data-v="" ${dis} title="Couleur des réglages communs">commune</button>
      ${COULEURS_MODELE.map(c => `<button type="button" role="radio" style="--c:${c}" aria-checked="${coul === c}" data-v="${c}" ${dis} title="${c}"></button>`).join('')}</div></div>`;
}
function reglagesContenu(cle, d, peut) {
  const D = DETAILS_PDF[cle] || {}, O = optionsDe(cle, d), dis = peut ? '' : 'disabled';
  if (!(D.options || []).length) return '';
  return D.options.map(o => {
    let ctl = '';
    if (o.type === 'liste') ctl = `<div class="cases mod-liste-cases">${o.liste.map(x => `<label><input type="checkbox" data-opt-liste="${o.k}" value="${esc(x)}" ${(O[o.k] || []).map(titreGrapheActuel).includes(x) ? '' : 'checked'} ${dis}>${esc(x)}</label>`).join('')}</div>
      <div class="actions" style="margin-top:6px"><button type="button" class="lien-bouton" style="margin:0" data-opt-tout="${o.k}" ${dis}>Tout cocher</button><button type="button" class="lien-bouton" style="margin:0" data-opt-rien="${o.k}" ${dis}>Tout décocher</button></div>`;
    else if (o.type === 'nombre') ctl = `<div class="pas-a-pas"><button type="button" data-opt-moins="${o.k}" ${dis} aria-label="Moins">−</button><input type="text" inputmode="numeric" class="num" data-opt="${o.k}" value="${esc(String(O[o.k] ?? 0))}" ${dis} aria-label="${esc(o.l)}"><button type="button" data-opt-plus="${o.k}" ${dis} aria-label="Plus">+</button></div>`;
    else if (o.type === 'texte') ctl = `<input type="text" data-opt="${o.k}" value="${esc(O[o.k] || '')}" placeholder="${esc(o.ph || '')}" ${dis} style="width:100%;max-width:280px">`;
    else ctl = choixSegmente(`opt:${o.k}`, o.choix, O[o.k] ?? o.defaut, { dis, defaut: o.defaut });
    return `<div class="mod-reglage${o.type === 'liste' ? ' large' : ''}"><div class="mod-reglage-lbl">${esc(o.l)}${o.aide ? `<span class="note">${esc(o.aide)}</span>` : ''}</div>${ctl}</div>`; }).join('');
}
function reglagesTextes(cle, type, d, peut) {
  const dis = peut ? '' : 'disabled';
  const zone = (k, l, rows = 3, ph = '') => `<label class="champ mod-texte"><div class="lbl">${esc(l)}</div><textarea data-mod="${k}" rows="${rows}" ${dis} placeholder="${esc(ph)}">${esc(d[k] || '')}</textarea></label>`;
  const ligne = (k, l, ph = '') => `<label class="champ mod-texte"><div class="lbl">${esc(l)}</div><input type="text" data-mod="${k}" value="${esc(d[k] || '')}" ${dis} placeholder="${esc(ph)}"></label>`;
  if (type === 'lettre') return `<p class="note" style="margin-top:0">La ville, les références, le signataire, les logos, le pied de page, les chapitres du règlement${cle === 'notification' ? ', le texte d’effacement et les voies de recours (verso)' : ''} se règlent dans
      <a href="#" id="mod-vers-disc">Conseil de discipline › Paramètres des courriers</a>. La date, l’heure et la salle du conseil, les motifs et la sanction sont ceux du conseil.</p>
    ${TEXTES_LETTRES[cle].map(([k, l, def]) => `<label class="champ mod-texte"><div class="lbl">${esc(l)}${(d.textes || {})[k] !== undefined && (d.textes || {})[k] !== def ? ' <span class="mini">modifié</span>' : ''}</div>
      <textarea data-mod-texte="${k}" rows="${Math.min(9, Math.max(2, Math.ceil(def.length / 110) + (def.match(/\n/g) || []).length))}" ${dis}>${esc((d.textes || {})[k] ?? def)}</textarea></label>`).join('')}
    ${champsAide(CHAMPS_LETTRES)}`;
  if (type === 'special') return `<p class="note" style="margin-top:0">Ce document a une mise en page particulière (colonnes de couleur, plan) : seul son titre se modifie.</p>${ligne('titre', 'Titre', '{titre}')}${champsAide(CHAMPS_TABLEAUX)}`;
  if (type === 'avoir') return `${ligne('titre', 'Titre de la page', 'AVOIR N° {numero}')}
    ${zone('avant', 'Texte avant le montant', 3, 'ex. Nous vous informons qu’un avoir a été établi sur la facture de pension suivante :')}
    ${zone('apres', 'Texte après le montant (signature, mentions)', 4, 'ex. L’ordonnateur,\n**Le proviseur**')}${champsAide(CHAMPS_AVOIR)}`;
  return `${ligne('titre', 'Titre (vide : titre calculé par le widget)', '{titre}')}${ligne('sousTitre', 'Sous-titre (vide : sous-titre calculé)', '{sous_titre}')}
    ${zone('avant', 'Texte avant le premier tableau', 3, 'ex. Document à usage interne.')}${zone('apres', 'Texte à la fin (signature, mentions)', 3, 'ex. Fait à {ville}, le {date}\n**Le proviseur**')}
    ${champsAide(CHAMPS_TABLEAUX)}`;
}
// Textes saisis : relus dans la page (ils ne déclenchent pas de nouvel affichage pendant la frappe)
function lireTextesModele() {
  const B = S.modBrouillon; if (!B || !$('#vue')) return;
  const d = B.d;
  $('#vue').querySelectorAll('[data-mod]').forEach(el => { const v = el.value.replace(/\s+$/, ''); if (v.trim()) d[el.dataset.mod] = v; else delete d[el.dataset.mod]; });
  const tx = [...$('#vue').querySelectorAll('[data-mod-texte]')];
  if (tx.length) { const T = {}; tx.forEach(el => { const def = (TEXTES_LETTRES[B.cle].find(t => t[0] === el.dataset.modTexte) || [])[2]; if (el.value.trim() !== String(def).trim()) T[el.dataset.modTexte] = el.value.replace(/\s+$/, ''); });
    if (Object.keys(T).length) d.textes = T; else delete d.textes; }
  $('#vue').querySelectorAll('[data-opt]').forEach(el => { const o = ((DETAILS_PDF[B.cle] || {}).options || []).find(x => x.k === el.dataset.opt); if (!o) return;
    const v = o.type === 'nombre' ? Math.max(o.min ?? 0, Math.min(o.max ?? 99, Math.round(nombre(el.value)))) : el.value.trim(); majOption(o, v); });
}
// Une option égale à sa valeur par défaut n'est pas enregistrée (le modèle reste « d'origine » tant que rien ne change)
function majOption(o, v) {
  const d = S.modBrouillon.d, O = { ...(d.options || {}) };
  const egal = o.type === 'liste' ? !(v || []).length : String(v) === String(o.defaut);
  if (egal) delete O[o.k]; else O[o.k] = v;
  if (Object.keys(O).length) d.options = O; else delete d.options;
}
function marquerModifie() { S.modModifie = true; const e = $('#mod-etat'); if (e) e.textContent = 'Modifications non enregistrées'; ['#mod-enregistrer', '#mod-annuler'].forEach(id => { const b = $(id); if (b) b.disabled = false; }); planifierApercu(); }

async function vueModeles() {
  await chargerUneFois(chargerModeles);
  const peut = peutModifierModeles(), onglet = S.modOnglet || 'documents';
  const courriers = typeof courriersPublipostage === 'function' ? courriersPublipostage() : [];
  const onglets = `<div class="statuts" role="tablist">${[['documents', `Documents (${documentsVisibles().length + courriers.length})`], ['commun', 'Réglages communs (charte)']].map(([k, l]) =>
    `<button role="tab" data-mod-onglet="${k}" aria-selected="${onglet === k}">${l}</button>`).join('')}</div>`;
  if (onglet === 'commun') {
    $('#vue').innerHTML = `<div class="page" style="max-width:1200px"><h1>Modèles de documents</h1>${onglets}
      ${!peut ? '<p class="note">Consultation seule : seuls le secrétariat, la discipline et l’administration (en modification) peuvent changer les modèles.</p>' : ''}${formulaireCommun(peut)}</div>`;
    $('#vue').querySelectorAll('[data-mod-onglet]').forEach(b => b.addEventListener('click', () => { S.modOnglet = b.dataset.modOnglet; vueModeles(); }));
    brancherCommun(peut); return;
  }
  const cle = S.modOuvert && CATALOGUE_PDF.some(c => c[0] === S.modOuvert) ? S.modOuvert : (S.modOuvert = 'statistiques');
  if (!S.modBrouillon || S.modBrouillon.cle !== cle) { S.modBrouillon = { cle, d: cloner(modeleBrut(cle)) }; S.modModifie = false; }
  const [, service, nom, ou0, type] = CATALOGUE_PDF.find(c => c[0] === cle), d = S.modBrouillon.d, D = DETAILS_PDF[cle] || {};
  // P60/P75 : « Week-ends BTS » seulement quand le public des week-ends est bien celui des BTS (tagWE, module 16)
  const ou = cle === 'weekend' && tagWE() !== 'BTS' ? 'Cahiers › Présences du week-end' : ou0;
  const ex = S.modeles.get(cle), contenu = reglagesContenu(cle, d, peut);
  const bloc = (id, titre, sous, corps, ouvert = true) => `<details class="mod-bloc" data-bloc="${id}" ${(S.modBlocs || {})[id] === false ? '' : ouvert ? 'open' : ''}><summary><strong>${esc(titre)}</strong><span class="note">${esc(sous)}</span></summary><div class="mod-bloc-corps">${corps}</div></details>`;
  const avecMep = type === 'tableau';
  $('#vue').innerHTML = `<div class="page page-modeles" style="max-width:none">
    <div class="actions" style="margin-bottom:4px"><h1 style="margin:0">Modèles de documents</h1></div>
    <p class="intro" style="margin-top:4px">Choisis un document à gauche : règle sa mise en page (orientation, éléments par page, colonnes, taille du texte…), ce qu’il contient et ses textes. L’aperçu, à droite, se met à jour à chaque réglage avec des données d’exemple ; les vraies données sont celles du widget au moment d’imprimer.</p>
    ${onglets}
    ${!peut ? '<p class="note">Consultation seule : seuls le secrétariat, la discipline et l’administration (en modification) peuvent changer les modèles.</p>' : ''}
    <div class="mod-plan">
      <aside class="mod-liste"><input type="search" id="mod-q" placeholder="Chercher un document…" value="${esc(S.modQ || '')}" aria-label="Chercher un document"><nav id="mod-nav">${listeModelesHTML(courriers)}</nav></aside>
      <section class="mod-edition">
        <header class="mod-tete" style="--c:${COULEUR_SERVICE_PDF[service] || '#3a3a3a'}">
          <div><p class="mod-service">${esc(service)}</p><h2>${esc(nom)}</h2><p class="note" style="margin:2px 0 0">Où le trouver : ${esc(ou)} · ${persoModele(cle) ? `<span class="statut-pastille corrige">personnalisé</span>${ex && ex.le ? ` le ${esc(dateHeure(ex.le))}${ex.par ? ` par ${esc(String(ex.par).replace(/\s*\(.*$/, ''))}` : ''}` : ''}` : 'modèle d’origine'}</p></div>
          <div class="actions">${type !== 'special' ? '<button class="bouton second" id="mod-apercu">Télécharger l’exemple</button>' : ''}
            ${peut && persoModele(cle) ? `<button class="bouton second" id="mod-origine">${S.modConfOrigine ? 'Confirmer : revenir au modèle d’origine' : 'Rétablir le modèle d’origine'}</button>` : ''}</div></header>
        <div class="mod-corps">
          <div class="mod-reglages">
            ${avecMep ? bloc('mep', 'Mise en page', 'orientation, éléments par page, marges, texte, tableaux', reglagesMiseEnPage(cle, d, peut)) : ''}
            ${contenu ? bloc('contenu', 'Contenu', 'ce que le document imprime', contenu) : ''}
            ${bloc('textes', type === 'lettre' ? 'Textes de la lettre' : 'Titre et textes', type === 'lettre' ? 'paragraphe par paragraphe' : 'titre, sous-titre, texte avant et après', reglagesTextes(cle, type, d, peut), type === 'lettre' || type === 'special' || type === 'avoir' || !D.options)}
          </div>
          <div class="mod-apercu">${type === 'special' ? '<p class="note">Mise en page fixe : pas d’aperçu. Le titre choisi s’applique à l’impression.</p>' : `
            <div class="mod-apercu-tete"><strong>Aperçu</strong><span class="note" id="mod-nb-pages" style="margin:0"></span><span class="note" style="margin:0 0 0 auto">données d’exemple</span></div>
            <div id="mod-pages" class="mod-pages"><p class="note">Préparation de l’aperçu…</p></div>`}</div>
        </div>
        ${peut ? `<footer class="mod-pied"><button class="bouton" id="mod-enregistrer" ${S.modModifie ? '' : 'disabled'}>Enregistrer le modèle</button><button class="bouton second" id="mod-annuler" ${S.modModifie ? '' : 'disabled'}>Annuler les changements</button>
          <span id="mod-etat" class="note" style="margin:0;color:var(--ocre)">${S.modModifie ? 'Modifications non enregistrées' : ''}</span></footer>` : ''}
      </section>
    </div></div>`;
  brancherModeles(cle, nom, type, peut);
  if (type !== 'special') planifierApercu(60);
}
function brancherModeles(cle, nom, type, peut) {
  const v = $('#vue');
  v.querySelectorAll('[data-mod-onglet]').forEach(b => b.addEventListener('click', () => { S.modOnglet = b.dataset.modOnglet; vueModeles(); }));
  const ouvrirDoc = c => { if (S.modModifie && S.modQuitter !== c) { S.modQuitter = c; const e = $('#mod-etat'); if (e) e.textContent = 'Modifications non enregistrées : clique à nouveau sur le document pour les abandonner, ou enregistre.'; return; }
    S.modQuitter = null; S.modOuvert = c; S.modBrouillon = null; S.modConfOrigine = false; vueModeles(); };
  const nav = () => { v.querySelectorAll('[data-mod-tous]').forEach(b => b.addEventListener('click', () => { S.modTous = !S.modTous; vueModeles(); }));
    v.querySelectorAll('[data-mod-ouvrir]').forEach(b => b.addEventListener('click', () => ouvrirDoc(b.dataset.modOuvrir)));
    v.querySelectorAll('[data-mod-courrier]').forEach(b => b.addEventListener('click', () => { S.ppCourrier = b.dataset.modCourrier; S.ppBrouillon = null; (S.ppBlocs ??= {}).texte = true; aller('publipostage'); })); };
  nav();
  $('#mod-q').addEventListener('input', ev => { S.modQ = ev.target.value; $('#mod-nav').innerHTML = listeModelesHTML(typeof courriersPublipostage === 'function' ? courriersPublipostage() : []); nav(); });
  v.querySelectorAll('details.mod-bloc').forEach(dt => dt.addEventListener('toggle', () => { (S.modBlocs ??= {})[dt.dataset.bloc] = dt.open; }));
  const d = () => S.modBrouillon.d;
  // Réglages à choix (mise en page et options de contenu)
  v.querySelectorAll('.seg[data-seg] [data-v]').forEach(b => b.addEventListener('click', () => {
    if (!peut) return; const k = b.closest('[data-seg]').dataset.seg, val = b.dataset.v;
    b.closest('[data-seg]').querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-checked', x === b));
    if (k.startsWith('opt:')) { const o = ((DETAILS_PDF[cle] || {}).options || []).find(x => x.k === k.slice(4)); if (o) majOption(o, val); }
    else { const def = k === 'parPage' ? (DETAILS_PDF[cle] || {}).parPageDefaut || 'suite' : ''; if (val === def) delete d()[k]; else d()[k] = val; }
    marquerModifie();
  }));
  v.querySelectorAll('[data-palette] [data-v]').forEach(b => b.addEventListener('click', () => { if (!peut) return;
    b.parentElement.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-checked', x === b)); if (b.dataset.v) d().couleur = b.dataset.v; else delete d().couleur; marquerModifie(); }));
  // Options : graphiques à imprimer, nombres de lignes et de colonnes vides
  const optListe = k => { const o = DETAILS_PDF[cle].options.find(x => x.k === k); majOption(o, [...v.querySelectorAll(`[data-opt-liste="${k}"]`)].filter(c => !c.checked).map(c => c.value)); marquerModifie(); };
  v.querySelectorAll('[data-opt-liste]').forEach(c => c.addEventListener('change', () => optListe(c.dataset.optListe)));
  v.querySelectorAll('[data-opt-tout],[data-opt-rien]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.optTout || b.dataset.optRien;
    v.querySelectorAll(`[data-opt-liste="${k}"]`).forEach(c => { c.checked = !!b.dataset.optTout; }); optListe(k); }));
  v.querySelectorAll('[data-opt-moins],[data-opt-plus]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.optMoins || b.dataset.optPlus, i = v.querySelector(`[data-opt="${k}"]`), o = DETAILS_PDF[cle].options.find(x => x.k === k);
    i.value = String(Math.max(o.min ?? 0, Math.min(o.max ?? 99, Math.round(nombre(i.value)) + (b.dataset.optPlus ? 1 : -1)))); lireTextesModele(); marquerModifie(); }));
  v.querySelectorAll('[data-opt]').forEach(i => i.addEventListener('input', () => { lireTextesModele(); marquerModifie(); }));
  // Textes : l'aperçu suit la frappe ; les champs {…} s'insèrent à l'endroit du curseur
  v.querySelectorAll('[data-mod],[data-mod-texte]').forEach(el => { el.addEventListener('input', () => marquerModifie()); el.addEventListener('focus', () => { S._modChamp = el; }); });
  v.querySelectorAll('[data-var]').forEach(b => b.addEventListener('mousedown', ev => ev.preventDefault()));
  v.querySelectorAll('[data-var]').forEach(b => b.addEventListener('click', () => { if (!peut) return;
    const el = S._modChamp && document.body.contains(S._modChamp) ? S._modChamp : v.querySelector('[data-mod="apres"], [data-mod-texte]'); if (!el) return;
    const t = `{${b.dataset.var}}`, a = el.selectionStart ?? el.value.length, z = el.selectionEnd ?? a;
    el.value = el.value.slice(0, a) + t + el.value.slice(z); el.focus(); try { el.setSelectionRange(a + t.length, a + t.length); } catch (e) { /* ignoré */ } marquerModifie(); }));
  if ($('#mod-vers-disc')) $('#mod-vers-disc').addEventListener('click', ev => { ev.preventDefault(); S.discOnglet = 'parametres'; S.discConseil = null; aller('discipline'); });
  if ($('#mod-enregistrer')) $('#mod-enregistrer').addEventListener('click', async () => {
    try { lireTextesModele(); const x = d(); if (Object.keys(x).length) await enregistrerModele(cle, x, nom); else await supprimerModele(cle);
      S.modBrouillon = null; S.modModifie = false; S.modQuitter = null; etat(`Modèle « ${nom} » enregistré`); vueModeles(); }
    catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); }
  });
  if ($('#mod-annuler')) $('#mod-annuler').addEventListener('click', () => { S.modBrouillon = null; S.modModifie = false; S.modQuitter = null; vueModeles(); });
  if ($('#mod-origine')) $('#mod-origine').addEventListener('click', async () => {
    if (!S.modConfOrigine) { S.modConfOrigine = true; return vueModeles(); }
    S.modConfOrigine = false;
    try { await supprimerModele(cle); S.modBrouillon = null; S.modModifie = false; etat(`Modèle « ${nom} » rétabli`); vueModeles(); } catch (err) { erreur('Action impossible : ' + err.message); }
  });
  if ($('#mod-apercu')) $('#mod-apercu').addEventListener('click', async () => {
    try { lireTextesModele(); etat('Préparation de l’exemple…'); await pdfExemple(cle, S.modBrouillon.d, true); etat('Exemple téléchargé'); }
    catch (err) { etat(''); erreur(`Exemple impossible : ${err.message}`); }
  });
}
// Nom, ville et adresse (P24) : repris de la fiche établissement tant qu'ils ne sont pas modifiés ici ; ils ne sont enregistrés que s'ils en diffèrent
const CHAMPS_FICHE_ETAB = ['etablissement', 'ville', 'adresse'];
const memeTexteFiche = (a, b) => String(a ?? '').replace(/\r/g, '').trim() === String(b ?? '').replace(/\r/g, '').trim();
const TXT_REPRIS_FICHE = 'repris de la fiche établissement', TXT_PROPRE_FICHE = 'modifié ici : ne suivra plus la fiche établissement';
function formulaireCommun(peut) {
  const C = communModeles(), dis = peut ? '' : 'disabled', L = logosCourrier(C), propres = Object.keys(C.logos || {}).length;
  const brut = modeleBrut('_commun'), fiche = communDefaut();
  const origine = k => `<div class="note" style="margin:3px 0 0" data-modc-origine="${k}">${!(k in brut) || memeTexteFiche(brut[k], fiche[k]) ? TXT_REPRIS_FICHE
    : `propre aux documents (fiche établissement : « ${esc(String(fiche[k] || '').replace(/\n/g, ', ')) || 'vide'} »)${peut ? ` <button class="lien-bouton" data-modc-fiche="${k}">Reprendre la fiche</button>` : ''}`}</div>`;
  const logo = (k, l) => `<div class="champ"><div class="lbl">${esc(l)}</div>${L[k] ? `<img src="${esc(L[k].data)}" alt="" style="max-height:60px;max-width:160px;display:block;margin:4px 0">` : '<p class="note" style="margin:4px 0">aucune image</p>'}${(((S.modeles || new Map()).get('_commun') || {}).logosRefuses || []).includes(k) ? AVIS_LOGO_REFUSE : ''}
    ${peut ? `<input type="file" accept="image/png,image/jpeg" data-mod-logo="${k}">${(C.logos || {})[k] ? ` <button class="lien-bouton" data-mod-logo-suppr="${k}">retirer</button>` : ''}` : ''}</div>`;
  return `<p class="intro">La charte de tous les documents : nom et adresse de l’établissement, logos, pied de page, couleur des tableaux. Chaque document peut ensuite avoir sa propre mise en page (onglet Documents).</p>
    <fieldset><legend>Établissement</legend><div class="grille" style="grid-template-columns:1fr 1fr">
      <label class="champ"><div class="lbl">Nom affiché</div><input type="text" data-modc="etablissement" value="${esc(C.etablissement)}" ${dis} style="width:100%">${origine('etablissement')}</label>
      <label class="champ"><div class="lbl">Ville (pour « Fait à … »)</div><input type="text" data-modc="ville" value="${esc(C.ville)}" ${dis} style="width:100%">${origine('ville')}</label></div>
      <label class="champ" style="display:block;margin-top:10px"><div class="lbl">Adresse (en-tête des documents sans logo)</div><textarea data-modc="adresse" rows="3" ${dis} style="width:100%">${esc(C.adresse)}</textarea>${origine('adresse')}</label></fieldset>
    <fieldset><legend>Signataire des courriers</legend><div class="grille" style="grid-template-columns:1fr 1fr">
      <label class="champ"><div class="lbl">Fonction</div><input type="text" data-modc="signataireFonction" value="${esc(signataireCommun().fonction)}" placeholder="Ex. : Le Proviseur" ${dis} style="width:100%"></label>
      <label class="champ"><div class="lbl">Nom</div><input type="text" data-modc="signataireNom" value="${esc(signataireCommun().nom)}" ${dis} style="width:100%"></label></div>
      <p class="note" style="margin:6px 0 0">Signataire proposé par défaut dans le publipostage, les certificats et le conseil de discipline. Un courrier qui a déjà son signataire le garde. Laissé vide, chaque courrier garde sa valeur de départ.</p></fieldset>
    <fieldset><legend>Tableaux et listes</legend><div class="grille" style="grid-template-columns:2fr 1fr 1fr">
      <label class="champ"><div class="lbl">Pied de page</div><input type="text" data-modc="piedTableaux" value="${esc(C.piedTableaux)}" ${dis} style="width:100%"></label>
      <label class="champ"><div class="lbl">Couleur des en-têtes de tableau</div><input type="color" data-modc="couleur" value="${esc(C.couleur)}" ${dis}></label>
      <label class="champ"><div class="lbl">En-tête de l’établissement</div><select data-modc="enteteTableaux" ${dis}><option value="">Non, par défaut</option><option value="oui" ${C.enteteTableaux ? 'selected' : ''}>Oui, sur tous les tableaux</option></select></label></div>
      ${champsAide(CHAMPS_TABLEAUX.filter(c => !['titre', 'sous_titre'].includes(c[0])), 'data-cible="piedTableaux"')}</fieldset>
    <fieldset><legend>Courriers (publipostage, avoirs)</legend>
      <p class="note" style="margin-top:0">${propres ? 'Logos propres aux courriers.' : 'Sans logo choisi ici, les courriers reprennent ceux du conseil de discipline (s’ils sont visibles avec ton profil).'}</p>
      <div class="grille" style="grid-template-columns:1fr 1fr 1fr">${logo('entete', 'Logo de l’en-tête')}${logo('piedGauche', 'Logo du pied, à gauche')}${logo('piedDroit', 'Logo du pied, à droite')}</div>
      <label class="champ" style="display:block;margin-top:10px"><div class="lbl">Pied de page des courriers (une ligne par ligne)</div><textarea data-modc="pied" rows="4" ${dis} style="width:100%">${esc(piedLignes(C).join('\n'))}</textarea></label></fieldset>
    ${peut ? '<div class="actions" style="margin-top:12px"><button class="bouton" id="modc-enregistrer">Enregistrer</button></div>' : ''}`;
}
function brancherCommun(peut) {
  if (!peut) return;
  const lire = () => { const C = { ...modeleBrut('_commun') };
    $('#vue').querySelectorAll('[data-modc]').forEach(el => { const k = el.dataset.modc;
      C[k] = k === 'enteteTableaux' ? el.value === 'oui' : k === 'pied' ? el.value.split('\n').map(x => x.trim()).filter(Boolean) : el.value.trim(); });
    // P24 : nom, ville et adresse identiques à la fiche établissement ne sont pas copiés (une copie déjà enregistrée et identique est retirée) :
    // une correction de la fiche arrivera sur les courriers. Même règle pour le pied laissé tel qu'il était proposé.
    const fiche = communDefaut(); CHAMPS_FICHE_ETAB.forEach(k => { if (memeTexteFiche(C[k], fiche[k])) delete C[k]; });
    ['signataireFonction', 'signataireNom'].forEach(k => { if (!C[k]) delete C[k]; });   // P59 : un signataire vide n'est pas enregistré
    if (!(modeleBrut('_commun').pied || []).length && JSON.stringify(C.pied) === JSON.stringify(piedLignes({}))) delete C.pied;
    return C; };
  const sauver = async (C, msg) => { try { await enregistrerModele('_commun', C, 'Réglages communs'); etat(msg); vueModeles(); } catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); } };
  $('#modc-enregistrer').addEventListener('click', () => sauver(lire(), 'Réglages communs enregistrés'));
  // P24 : sous chaque champ repris de la fiche établissement, la mention suit la saisie ; « Reprendre la fiche » retire la copie enregistrée
  CHAMPS_FICHE_ETAB.forEach(k => { const el = $(`[data-modc="${k}"]`), note = $(`[data-modc-origine="${k}"]`); if (!el || !note) return;
    el.addEventListener('input', () => { if (!note.querySelector('button')) note.textContent = memeTexteFiche(el.value, communDefaut()[k]) ? TXT_REPRIS_FICHE : TXT_PROPRE_FICHE; }); });
  $('#vue').querySelectorAll('[data-modc-fiche]').forEach(b => b.addEventListener('click', ev => { ev.preventDefault(); const k = b.dataset.modcFiche, C = lire(); delete C[k]; sauver(C, 'Repris de la fiche établissement'); }));
  $('#vue').querySelectorAll('[data-var][data-cible]').forEach(b => b.addEventListener('click', () => { const el = $(`[data-modc="${b.dataset.cible}"]`); if (el) { el.value += ` {${b.dataset.var}}`; el.focus(); } }));
  $('#vue').querySelectorAll('[data-mod-logo]').forEach(inp => inp.addEventListener('change', () => {
    const f = inp.files[0]; if (!f) return;
    if (f.size > LOGO_ENVOI_MAX) return erreur(MSG_LOGO_LOURD);
    const r = new FileReader(); r.onload = () => { const data = logoChoisi(f, r.result); if (!data) return;
      const img = new Image(); img.onerror = () => erreur('Image illisible : choisis un autre fichier PNG ou JPEG.');
      img.onload = () => { const C = lire(); C.logos = { ...(C.logos || {}), [inp.dataset.modLogo]: { data, w: img.width, h: img.height } }; sauver(C, 'Logo enregistré'); }; img.src = data; };
    r.readAsDataURL(f);
  }));
  $('#vue').querySelectorAll('[data-mod-logo-suppr]').forEach(b => b.addEventListener('click', () => { const C = lire(); const l = { ...(C.logos || {}) }; delete l[b.dataset.modLogoSuppr]; C.logos = l; sauver(C, 'Logo retiré'); }));
}
