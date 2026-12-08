// =====================================================================
// 14 bis. Moteur de documents : tous les PDF du widget, leur mise en page, leur contenu et leurs textes (refonte alpha 0.63)
// P116 : sorti du module 22, qui garde la page « Modèles de documents ». Ici : catalogue et réglages des documents, lecture et écriture des
// modèles, champs à remplacer, en-tête et pied des courriers, lettres d'une page, parties partagées avec les statistiques et les tableaux
// de travail, données d'exemple et aperçu des PDF (repris par le publipostage).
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
// Réglages de mise en page communs à tous les documents en tableaux (moteur PDF, module 14)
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
  await creerTableSuivie(T_MOD, [colSaisie('Cle'), colSaisie('Nom'), colSaisie('Donnees'), colSaisie('Modifie_le', 'DateTime:Europe/Paris'), colSaisie('Modifie_par')], { declencheurs: DECL_MODIFIE });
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
  const auj = new Date(), C = communModeles();
  const moi = maLigneUtilisateur();   // P110 (alpha 0.73.13) : même ligne que celle qui donne les droits (module 17)
  return { date: auj.toLocaleDateString('fr-FR'), date_longue: auj.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
    date_heure: auj.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }), annee_scolaire: anneeScolaire(), etablissement: C.etablissement, ville: C.ville,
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
  if (logoEnteteLettre(doc, logo)) y = 34;
  else { doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(20); doc.text(pdfTexte(C.etablissement), 18, 16);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(90); String(C.adresse || '').split('\n').forEach((l, i) => doc.text(pdfTexte(l), 18, 21 + i * 3.8)); y = 36; }
  doc.setTextColor(20);
  return y;
}
function piedCourrier(doc, M) { const C = M.commun || communModeles(); piedLettre(doc, logosCourrier(C), piedLignes(C)); }
// ----- Lettres d'une page (P104) : logo d'en-tête, pied et taille du texte, les mêmes pour les convocations et les notifications du conseil
// de discipline (module 18), le publipostage (module 23) et les avoirs (module 21, en-tête et pied seulement) -----
// Logo d'en-tête, en haut à gauche : 22 mm de haut, 45 mm de large au plus ; rend vrai s'il y a un logo, même si l'image illisible n'a pas pu être dessinée
function logoEnteteLettre(doc, logo) {
  if (!(logo && logo.data)) return false;
  const h = 22, w = Math.min(45, h * (logo.w / logo.h || 1.5)); try { doc.addImage(logo.data, 18, 8, w, h); } catch (e) { /* image illisible */ }
  return true;
}
// Pied : logo à gauche et logo à droite (20 mm de haut), lignes centrées dessous (la première plus grande), adresses web en bleu
function piedLettre(doc, logos, lignes) {
  const W = 210, pg = logos.piedGauche, pdr = logos.piedDroit;
  if (pg && pg.data) { const h = 20, w = Math.min(40, h * (pg.w / pg.h || 1.8)); try { doc.addImage(pg.data, 14, 271, w, h); } catch (e) { /* ignoré */ } }
  if (pdr && pdr.data) { const h = 20, w = Math.min(28, h * (pdr.w / pdr.h || 1)); try { doc.addImage(pdr.data, W - 14 - w, 271, w, h); } catch (e) { /* ignoré */ } }
  doc.setFont('times', 'normal'); let yp = 276;
  lignes.forEach((l, i) => { doc.setFontSize(i === 0 ? 10.5 : 9); doc.setTextColor(...(/^https?:/.test(l) ? [40, 70, 160] : [20, 20, 20])); doc.text(pdfTexte(l), W / 2, yp, { align: 'center' }); yp += i === 0 ? 5 : 4.2; });
  doc.setTextColor(20);
}
// P93 : plus grande taille de texte qui tient sur une page. « tailles » va de la plus grande à la plus petite ; la dernière sert sans essai
// quand aucune autre ne tient (comme avant). La hauteur d'une lettre ne grandit jamais quand le texte rapetisse (mêmes mots, lignes plus
// longues, interligne plus petit) : la taille trouvée est donc la même qu'en essayant toutes les tailles dans l'ordre. On essaie la taille
// d'origine puis la suivante (les deux cas courants : autant d'essais qu'avant), puis le milieu de l'intervalle restant : 4 essais au plus
// pour six tailles, au lieu de 5.
function tailleQuiTient(tailles, tient) {
  const n = tailles.length - 1, direct = Math.min(2, n);
  for (let i = 0; i < direct; i++) if (tient(tailles[i])) return tailles[i];
  let a = direct, b = n;   // la réponse est entre tailles[a] et tailles[b] ; tailles[n], la dernière, n'est jamais essayée
  while (a < b) { const m = (a + b) >> 1; if (tient(tailles[m])) b = m; else a = m + 1; }
  return tailles[a];
}
// P93 : un seul document d'essai pour toute une édition (logos lus une fois) ; chaque essai se fait sur une page neuve, la précédente est retirée
function documentEssai() {
  const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }); let servi = false;
  return () => { if (servi) { doc.addPage(); doc.deletePage(1); } servi = true; return doc; };
}
// Une lettre d'une page dans doc, à la plus grande taille de « tailles » qui tient (fin du texte à 266 mm au plus), cherchée dans le document
// d'essai (essai, voir documentEssai). dessiner(document, taille) dessine la lettre et rend l'ordonnée de fin du texte (P104).
function lettreAjustee(doc, essai, tailles, dessiner) { return dessiner(doc, tailleQuiTient(tailles, t => dessiner(essai(), t) <= 266)); }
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
// P137 (alpha 0.73.12) : totaux facultatifs { sous: une ligne par classe ou null, total } (tableaux de travail, module 08). Le sous-total d'une classe
// suit ses élèves (avant les lignes vides), en gras ; le total est le pied du dernier tableau. Sans totaux, les sections sont celles d'avant.
function sectionsTravail(nomT, entetes, feuilles, parPage, O = {}, largeurs = {}, totaux = null) {
  const nv = Math.max(0, Math.min(4, Number(O.colonnesVides) || 0)), lv = Math.max(0, Math.min(15, Number(O.lignesVides) || 0));
  const ent = [...entetes, ...Array.from({ length: nv }, (_, i) => (O.titreColonnesVides ? `${O.titreColonnesVides}${nv > 1 ? ` ${i + 1}` : ''}` : ' '))];
  const comp = l => [...l, ...Array(nv).fill('')], vides = () => Array.from({ length: lv }, () => Array(ent.length).fill(''));
  const lg = { ...largeurs, ...Object.fromEntries(Array.from({ length: nv }, (_, i) => [entetes.length + i, 26])) };
  const st = i => (totaux && totaux.sous ? [comp(totaux.sous[i])] : []), pied = totaux ? { pied: comp(totaux.total), piedFinal: true } : {};
  if (parPage) return feuilles.map(([c, l], i) => ({ titre: `${i ? `${nomT} · ` : ''}${c} (${l.length} élève${l.length > 1 ? 's' : ''})`, nouvellePage: i > 0, entetes: ent, lignes: [...l.map(comp), ...st(i), ...vides()], largeurs: lg,
    ...(totaux && totaux.sous ? { gras: r => r === l.length } : {}), ...(i === feuilles.length - 1 ? pied : {}) }));
  const f = feuilles.flatMap(([c, l], i) => Array(l.length + st(i).length + lv).fill(c));
  const gras = new Set(); let r = 0; feuilles.forEach(([, l], i) => { r += l.length; if (st(i).length) gras.add(r++); r += lv; });
  return [{ entetes: ent, lignes: feuilles.flatMap(([, l], i) => [...l.map(comp), ...st(i), ...vides()]), largeurs: lg, separer: i => f[i] || '', ...(gras.size ? { gras: i => gras.has(i) } : {}), ...pied }];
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
  const faux = { id: -9999, [COL.dossier]: '-9999', [COL.nom]: 'EXEMPLE', [COL.prenom]: 'Camille', [COL.classe]: classesEx()[0], [COL.civilite]: 'Mme' };
  {
    const auj = new Date(), c = { dossier: '-9999', date: isoJ(new Date(auj.getTime() + 10 * 864e5)), heure: '09:00', dateLettre: isoJ(auj), numero: '000', classeLib: classesEx()[0],
      motifs: 'Exemple de motif : manquements répétés au règlement intérieur.', chapitres: ['Chapitre exemple : respect des personnes et des biens'], decision: { sanction: 'Exemple de sanction', date: isoJ(auj) } };
    const dest = { type: 'famille', nom: 'M. et Mme EXEMPLE', adresse: '1 rue de l’Exemple\n00000 VILLE', civ: 'M.' };
    // P120 : fabriqué par pdfAvecPolice (une seconde fois, avec la police complète, si un texte en a besoin). L'élève fictif et les réglages
    // affichés ne sont posés que pendant la fabrication, qui est synchrone (alpha 0.73.11) : jamais pendant le chargement de la police
    const doc = await pdfAvecPolice(() => {
      const garde = S.modeles.get(cle); S.modeles.set(cle, { ...(garde || {}), d });
      S.eleves.push(faux);
      try {
        const doc = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        if (cle === 'notification') { lettreNotification(doc, c, dest, 11); doc.addPage(); versoRecours(doc); } else lettreDiscipline(doc, c, dest, 10.5);
        return doc;
      } finally { S.eleves.splice(S.eleves.indexOf(faux), 1); if (garde) S.modeles.set(cle, garde); else S.modeles.delete(cle); }
    });
    if (telecharger) { doc.save(`Exemple_${cle}.pdf`); return null; }
    return { buffer: doc.output('arraybuffer'), pages: doc.internal.getNumberOfPages() };
  }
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
