// =====================================================================
// 1. Correspondance avec les colonnes Grist
// =====================================================================
const COL = {
  nom: 'nom_de_famille_de_l_eleve', prenom: 'prenom_de_l_eleve',
  prenomsCI: 'prenoms_de_l_eleve_tels_qu_indiques_sur_la_carte_d_identite',
  civilite: 'civilite_de_l_eleve', classe: 'quelle_est_la_classe_de_l_inscription',
  inscription: 'souhaitez_vous_une_inscription_ou_une_reinscription',
  regime: 'quel_est_le_regime_de_l_eleve', naissance: 'date_de_naissance_de_l_eleve',
  lieuNaissance: 'lieu_de_naissance_de_l_eleve_commune', nationalite: 'nationalite_de_l_eleve_nom',
  adresse: 'adresse_de_l_eleve', email: 'adresse_electronique_de_l_eleve', tel: 'numero_de_telephone_de_l_eleve',
  enFrance: 'l_etablissement_d_origine_de_l_eleve_est_t_il_en_france',
  etabOrigine: 'quel_est_l_etablissement_d_origine', etabOrigine2: 'quel_est_l_etablissement_d_origine_1',
  classeOrigine: 'quelle_classe_a_ete_frequentee', diplome: 'diplome_obtenu_precisez_l_annee_d_obtention',
  lv: 'quelle_langue_vivante_souhaitez_vous_choisir', options: 'quelles_options_souhaitez_vous_pour_l_eleve_2_options_max',
  vehicule: 'l_eleve_ou_l_etudiant_est_il_vehicule',
  modePaiement: 'mode_de_paiement',   // alpha 0.61 : question « mode de paiement » de la démarche (facultative)
  pap: 'votre_enfant_possede_t_il_un_plan_d_accompagnement_personnalise_pap', papDebut: 'le_pap_de_votre_enfant_a_debute_le',
  pai: 'votre_enfant_possede_t_il_un_plan_d_accompagnement_individualise_pai',
  pps: 'votre_enfant_possede_t_il_un_projet_personnalise_de_scolarisation_pps', ppsDebut: 'le_pps_a_debute_le',
  amenagement: 'votre_enfant_a_t_il_deja_beneficie_d_un_amenagement_d_epreuve',
  bourse: 'deposez_vous_un_dossier_de_demande_de_bourse_sur_criteres_sociaux_au_titre_de_l_annee_2026_2027_a_l_aide_d_un_dossier_papier',
  alesa: 'souhaitez_vous_adherer_a_l_alesa',
  labels: 'A_label_names', dossier: 'dossier_number',
};
const RESP = n => ({
  lien: `quel_est_le_lien_de_responsabilite_du_responsable_ou_referent_n_${n}`,
  civilite: `civilite_du_responsable_ou_referent_n_${n}`,
  nom: `nom_de_famille_du_responsable_ou_referent_n_${n}`,
  prenom: n === 3 ? 'prenom_du_responsable_legal_3' : `prenom_du_responsable_ou_referent_n_${n}`,
  situationFam: `quelle_est_la_situation_familiale_du_responsable_ou_referent_n_${n}`,
  adresse: `adresse_du_responsable_ou_referent_n_${n}`,
  email: `adresse_electronique_du_responsable_ou_referent_n_${n}`,
  tel: `numero_de_telephone_du_responsable_ou_referent_n_${n}`,
  telPro: `numero_de_telephone_professionnel_du_responsable_ou_referent_n_${n}`,
});
// Données de suivi propres au lycée (stockées comme des corrections, jamais dans les tables de Démarche Numérique)
const P = { statut: '_statut', sortie: '_date_sortie', motif: '_motif_sortie', arrivee: '_date_arrivee', boursier: '_boursier', paiement: '_paiement' };
const NON_VENU = 'Non venu', DEMISSION = 'Démissionnaire';
// P55 : ni date de rentrée ni numéro de démarche d'un établissement dans le code. Tant que le réglage « annee » n'est pas lu, la rentrée est le
// 1er septembre de l'année scolaire en cours (comptée d'août à juillet : en août, on prépare déjà la rentrée) : toujours une date valide, tout le widget en dépend (dmy(DATE_RENTREE)).
const rentreeParDefaut = (auj = new Date()) => `01/09/${auj.getMonth() >= 7 ? auj.getFullYear() : auj.getFullYear() - 1}`;
let DATE_RENTREE = rentreeParDefaut();   // réglable dans Administration › Année scolaire
// Année scolaire « 2026-2027 », tirée de la date de rentrée (P101 : l'outil « année scolaire » est rangé à côté de sa source ; il était dans le
// module 20). Sert au titre du PDF des tarifs, au champ {annee_scolaire} des modèles, à l'onglet Année scolaire, au dossier scolaire et à la sauvegarde,
// et depuis l'alpha 0.73.13 (P101, la date de rentrée fait foi partout) aux titres de l'intendance : pensions, bilan, lots, avoirs, tableau des tarifs.
// anneeRentree : la première des deux années (2026), pour les noms des fichiers des avoirs.
const anneeRentree = () => dmy(DATE_RENTREE).getUTCFullYear();
const anneeScolaire = () => { const a = anneeRentree(); return `${a}-${a + 1}`; };
let NUM_DEMARCHE = '';              // vide tant qu'il n'est ni réglé (Administration › Année scolaire, ou premiers pas), ni lu dans Sync_metadata, ni lu dans le nom de la table source
// Nom d'une table de la démarche ; numéro inconnu : « Demarche_<numéro>_champs », un nom à lire qui n'existe dans aucun document
const NUMERO_INCONNU = '<numéro>';
const tableDemarche = (suffixe = 'champs', num = NUM_DEMARCHE) => `Demarche_${/^\d+$/.test(String(num)) ? num : NUMERO_INCONNU}_${suffixe}`;
// « démarche n°123 » dans une phrase ; numéro inconnu : « démarche » tout court (jamais « n° » suivi de rien)
const libDemarche = (num = NUM_DEMARCHE) => (num ? `démarche n°${num}` : 'démarche');
// Nom du service en ligne des inscriptions (proposition P1) : un seul nom dans tous les libellés, sous sa forme longue et sa forme courte,
// et l'adresse de son site (lien vers un dossier, onglet Synchronisation). Le service s'appelait « Démarches Simplifiées » : les noms internes
// (Corrections_DM, Valeur_DM, modeDM, lienDS…) et les origines déjà écrites au journal gardent leur ancienne abréviation, sans effet à l'écran.
const SERVICE_INSCRIPTION = 'Démarche Numérique', SERVICE_COURT = 'DN';
const ADRESSE_SERVICE = 'https://www.demarches-simplifiees.fr';
// Établissement : nom, ville, adresse et titre de l'accueil, enregistrés dans Parametres_generaux (Administration › Liste de mise en place, ou écran des premiers pas).
// Aucun réglage d'un établissement particulier n'est écrit dans le code : tout ce qui se saisit est rangé dans les tables du document.
let ETAB = { nom: '', ville: '', adresse: '', titre: '', termine: false };
const nomEtab = () => ETAB.nom || '';
const titreEtab = () => (ETAB.titre || ETAB.nom || 'Gestion des élèves').toUpperCase();
// Nom de la mise à jour, affiché dans la barre et sur l'accueil (historique : document « Versions et tests »). Seule source du numéro (P95) :
// construire.js le recopie dans l'en-tête de dist/widget_eleves_JS.js et dans le commentaire de tête de index.html (marque {VERSION_WIDGET}
// de 00_en_tete.js et de src/widget.html), et s'arrête si README.md ou LISEZ-MOI.txt annoncent une autre série (alpha 0.73).
const VERSION_WIDGET = 'alpha 0.73.13';
// Identité « Interface Beau Regard » (alpha 0.65, espaces complétés en alpha 0.66) : une couleur de pastille par espace, le monogramme reste en bleu France
const COULEURS_ESPACE = { accueil: '#6A6AF4', eleves: '#CF96A5', stats: '#868696', tableaux: '#A3876A', intendance: '#B5830A', viesco: '#00877A', secretariat: '#6B3D96', infirmerie: '#A3305A', admin: '#6A6AF4' };
const SANS_OBJET = 'sans objet';
// Réponse d'une colonne protégée que le profil ne lit pas (règle de colonnes de Grist : la colonne est absente des données reçues) : jamais « Non » ni « aucun »
const NON_COMMUNIQUE = 'non communiqué';
const T_HORS = 'Eleves_hors_demarche';   // alpha 0.60 : élèves sans dossier Démarche Numérique (intégrés depuis FREGATA)
const T_AVO = 'Pension_avoirs', T_MOD = 'Modeles_documents';   // tables ajoutées en v50 (avoirs de pension, modèles de documents)
const T_NOTES = 'Notes_services';   // alpha 0.69 : notes entre services (panneau de l'accueil)
const T_DSC = 'Dossier_scolaire';   // alpha 0.63 : pièces du dossier scolaire (liens vers Fichiers), une ligne par élève et par pièce
const REGIME_MAP = 'Maître au pair';   // pas de pension, seulement les frais de photocopie ; nom de secours (regimeMAP) quand aucun régime de la catégorie « map » n'est enregistré
// Référentiel des régimes (alpha 0.60) : régimes de la démarche, chacun rangé dans une catégorie qui décide de ce que fait le widget
// (interne : nuits à l'internat ; interne-externé : repas sans nuit ; demi-pension ; externe ; maître au pair ; autre : facturé selon Tarifs)
let REF_REGIMES = [];
const CATEGORIES_REGIME = [['interne', 'Interne (nuits à l’internat)'], ['interne-externe', 'Interne-externé (repas, sans nuit)'], ['demi-pension', 'Demi-pension'],
  ['externe', 'Externe (pas de repas)'], ['map', 'Maître au pair (pas de pension)'], ['autre', 'Autre régime facturé']];
const categorieAuto = nom => { const k = String(nom || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
  return /INTERNEEXTERN|INTERNEEXTERNAT/.test(k) ? 'interne-externe' : /PAIR|^MAP$/.test(k) ? 'map' : /DEMI|^DP/.test(k) ? 'demi-pension' : /INTERN/.test(k) ? 'interne' : /EXTERN/.test(k) ? 'externe' : 'autre'; };
const courtRegimeAuto = (nom, cat) => ({ interne: 'INT', 'interne-externe': 'INT-E', 'demi-pension': 'DP', externe: 'E', map: 'MAP' })[cat]
  || String(nom || '?').split(/[\s'’-]+/).map(m => m[0] || '').join('').toUpperCase().slice(0, 4);
const categorieRegime = r => { const o = REF_REGIMES.find(x => x.nom === r); return o ? o.categorie : r ? categorieAuto(r) : ''; };
const estCategorie = (e, ...cats) => cats.includes(categorieRegime(e[COL.regime]));
const regimesDe = (...cats) => REF_REGIMES.filter(r => cats.includes(r.categorie)).map(r => r.nom);
const regimeFacture = cat => !['externe', 'map'].includes(cat);
const regimesTarif = () => REF_REGIMES.filter(r => regimeFacture(r.categorie)).map(r => r.nom);
const courtRegime = r => (REF_REGIMES.find(x => x.nom === r) || {}).court || (r ? courtRegimeAuto(r, categorieAuto(r)) : '?');
const regimeMAP = () => regimesDe('map')[0] || REGIME_MAP;
// Régimes de départ : valeur de secours, servie seulement tant qu'aucun régime n'est enregistré (référentiel REF_REGIMES vide) ; la légende des
// effectifs (module 06) les reconnaît aussi pour garder ses quatre couleurs d'origine. REGIME_MAP est de même le secours de regimeMAP.
const listeRegimes = () => (REF_REGIMES.length ? REF_REGIMES.map(r => r.nom) : REGIMES_CONNUS);
const REGIMES_CONNUS = ['Interne', 'Demi-pensionnaire', 'Externe', 'Interne-externé', REGIME_MAP];
const dmy = s => { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(s ?? '').trim()); return m ? new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])) : null; };
const aujourdhui = () => new Date().toLocaleDateString('fr-FR');
const statutEleve = e => e[P.statut] || 'Inscrit';
const estInscrit = e => !e[P.statut];
const cas = e => e._cas || [];
const sexe = e => e[COL.civilite] === 'Mme' ? 'F' : e[COL.civilite] === 'M' ? 'G' : '';
const boursier = e => e[P.boursier] === 'Oui';

// Autorisations de départ : [libellé, nom interne de la colonne, clé].
// P56 : la clé (3e élément) désigne l'autorisation partout ; plus aucun endroit ne doit compter sur son rang dans la liste (colAut, cleAut).
// P64 : libellés de départ sans horaire. Les horaires viennent du renommage (Administration › Formulaire) ou, à défaut, de la question
// reliée quand son nom les donne (libelleAutorisation) ; les noms internes, eux, ne sont que des repères et ne s'affichent jamais.
const AUTORISATIONS = [
  ['Présent le matin, même sans cours', 'votre_enfant_sera_t_il_present_tous_les_matins_a_partir_de_8h00_10h_le_lundi_meme_s_il_n_y_a_pas_de_cours', 'presentMatin'],
  ['Présent jusqu’au soir, même sans cours', 'votre_enfant_sera_t_il_present_tous_les_soirs_jusqu_a_17h00_16h_le_vendredi_meme_s_il_n_y_a_pas_de_cours', 'presentSoir'],
  ['Sortie autorisée quand il n’a pas cours', 'autorisez_vous_votre_enfant_a_sortir_de_l_etablissement_quand_il_n_a_pas_cours', 'sortieSansCours'],
  ['Repas du mercredi midi', 'votre_enfant_prendra_t_il_le_repas_de_midi_du_mercredi', 'repasMercredi'],
  ['Sortie le mercredi après-midi', 'autorisez_vous_votre_enfant_a_quitter_l_etablissement_le_mercredi_apres_midi_de_13h00_a_18h30', 'sortieMercredi'],
  ['Quitte l’établissement le mercredi, retour le jeudi matin', 'votre_enfant_quittera_t_il_l_etablissement_apres_le_repas_ou_sa_derniere_heure_de_cours_et_rentrera_t_il_le_jeudi_matin', 'departMercredi'],
  ['Élève majeur interlocuteur de l’administration', 'souhaitez_vous_que_votre_enfant_majeur_soit_l_interlocuteur_de_l_administration_et_signe_les_demandes_et_motifs_d_absence', 'majeurInterlocuteur'],
  ['Activités et sorties des associations du lycée', 'autorisez_vous_votre_enfant_a_participer_aux_activites_et_aux_sorties_organisees_dans_le_cadre_des_associations_du_lycee_beauregard', 'associations'],
  ['Photos scolaires', 'autorisez_vous_la_realisation_dans_l_etablissement_de_photographies_scolaires_individuelles_et_collectives_de_votre_enfant', 'photos'],
  ['Droit à l’image (documents promotionnels)', 'autorisez_vous_la_prise_de_vue_et_l_utilisation_d_images_representant_votre_enfant_dans_les_documents_promotionnels_du_lycee', 'image'],
  ['Captation et diffusion de la voix', 'autorisez_vous_la_captation_et_la_diffusion_de_la_voix_de_votre_enfant_pour_des_usages_de_communication_interne_ou_externe_a_vocation_educative_b39a47', 'voix'],
];
// Nom interne de la colonne d'une autorisation, par sa clé. Une clé inconnue lève une erreur tout de suite : jamais la mauvaise autorisation en silence.
const colAut = cle => { const a = AUTORISATIONS.find(x => x[2] === cle); if (!a) throw new Error(`Autorisation inconnue : ${cle}`); return a[1]; };
// Clé d'une autorisation de départ d'après son nom interne ('' pour une autorisation ajoutée, « véhiculé » ou une colonne inconnue)
const cleAut = col => (AUTORISATIONS.find(x => x[1] === col) || [])[2] || '';
// Correspondance gardée pour relire les documents existants : la correspondance du formulaire enregistrée (Parametres_generaux, « formulaire » :
// liens, noms, valeurs) et les tableaux de travail (« f_aut5 »…) désignent les autorisations de départ par « aut0 » … « aut10 ». Ces identifiants
// sont figés ici, autorisation par autorisation : ils ne suivent plus le rang, et une autorisation ajoutée un jour à la liste aura le sien.
const CLES_FORM_AUT = { presentMatin: 'aut0', presentSoir: 'aut1', sortieSansCours: 'aut2', repasMercredi: 'aut3', sortieMercredi: 'aut4', departMercredi: 'aut5',
  majeurInterlocuteur: 'aut6', associations: 'aut7', photos: 'aut8', image: 'aut9', voix: 'aut10' };
const cleFormAut = cle => { if (!Object.prototype.hasOwnProperty.call(CLES_FORM_AUT, cle)) throw new Error(`Autorisation inconnue : ${cle}`); return CLES_FORM_AUT[cle]; };
// ----- P64 : horaires des libellés -----
// Libellés de départ (sans horaire), gardés à part : AUTORISATIONS[i][0] porte le libellé du moment, mis à jour par majLibellesAutorisations (module 28)
const LIBELLES_AUT_NEUTRES = Object.fromEntries(AUTORISATIONS.map(a => [a[2], a[0]]));
const LIBELLES_AUT_HORAIRES = { presentMatin: h => `Présent dès ${h}, même sans cours`, presentSoir: h => `Présent jusqu’à ${h}, même sans cours`, sortieMercredi: h => `Sortie le mercredi après-midi (${h})` };
// Horaires donnés par le nom de la colonne d'une question (« …a_partir_de_8h00_10h_le_lundi… » → « 8h (10h le lundi) » ; plage : « …de_13h00_a_18h30 »
// → « 13h–18h30 »). Rien de reconnu : ''. Fonction pure.
function horairesQuestion(nomColonne, plage = false) {
  const t = typeof nomColonne === 'string' ? nomColonne : '', H = '(\\d{1,2})h(\\d{2})?';
  const heure = (h, m) => (Number(h) < 24 && Number(m || 0) < 60 ? `${Number(h)}h${m && m !== '00' ? m : ''}` : '');
  if (plage) { const m = new RegExp(`(?:^|_)${H}_a_${H}(?=_|$)`).exec(t), a = m && heure(m[1], m[2]), b = m && heure(m[3], m[4]); return a && b ? `${a}–${b}` : ''; }
  const m = new RegExp(`(?:^|_)${H}(?:_${H}_le_(lundi|mardi|mercredi|jeudi|vendredi|samedi))?(?=_|$)`).exec(t), a = m && heure(m[1], m[2]), b = m && m[3] && heure(m[3], m[4]);
  // une autre heure dans le nom (« …de_8h00_a_17h00 ») : on ne sait pas laquelle retenir, le libellé reste sans horaire (à renommer dans Administration › Formulaire)
  if (a && (t.match(new RegExp(`(?:^|_)${H}(?=_|$)`, 'g')) || []).length > (b ? 2 : 1)) return '';
  return a ? `${a}${b ? ` (${b} le ${m[5]})` : ''}` : '';
}
// Horaires d'une autorisation d'après la question réellement reliée (colonne « reel » de S.colonnesSource), et libellé qui en découle
const horairesAutorisation = (cle, reel) => (LIBELLES_AUT_HORAIRES[cle] ? horairesQuestion(reel, cle === 'sortieMercredi') : '');
const libelleAutorisation = (cle, reel) => { const h = horairesAutorisation(cle, reel); return h ? LIBELLES_AUT_HORAIRES[cle](h) : LIBELLES_AUT_NEUTRES[cle] || ''; };
// Horaires du moment, par clé d'autorisation (posés par majLibellesAutorisations) : '' quand la question reliée n'en donne pas
let HORAIRES_AUT = {};
// ----- P64 : « qui est concerné » par une autorisation -----
// Chaque règle a un nom ; les valeurs de départ sont celles de l'établissement pilote (présences du matin et du soir : classes encadrées ;
// sortie sans cours : pas les classes post-bac ; repas du mercredi : pas les externes ; élève majeur : majeurs dans l'année). Le réglage
// enregistré (Parametres_vie_scolaire, clé « vie_scolaire », champ « concerne » : { clé d'autorisation : règle }) ne retient que des règles connues.
const REGLES_CONCERNE = [['tous', 'Tous les élèves'], ['encadrees', 'Classes encadrées toute la journée'], ['hors-postbac', 'Toutes les classes sauf le post-bac'],
  ['hors-externes', 'Tous les élèves sauf les externes'], ['majeurs', 'Élèves majeurs dans l’année']];
const CONCERNE_DEFAUT = { presentMatin: 'encadrees', presentSoir: 'encadrees', sortieSansCours: 'hors-postbac', repasMercredi: 'hors-externes', majeurInterlocuteur: 'majeurs' };
const regleConcerne = (cle, reglage = S.reglesConcerne) => { const r = reglage && typeof reglage === 'object' && !Array.isArray(reglage) && Object.prototype.hasOwnProperty.call(reglage, cle) ? reglage[cle] : undefined;
  return typeof r === 'string' && REGLES_CONCERNE.some(x => x[0] === r) ? r : CONCERNE_DEFAUT[cle] || 'tous'; };
// Réglage relu ramené à ce qui s'enregistre : seulement les clés d'autorisations de départ et les règles connues, différentes de la valeur de départ
const reglesConcerneSures = j => { const o = {}; if (j && typeof j === 'object' && !Array.isArray(j)) AUTORISATIONS.forEach(a => { const r = regleConcerne(a[2], j); if (r !== (CONCERNE_DEFAUT[a[2]] || 'tous')) o[a[2]] = r; }); return o; };
// Colonnes Oui/Non de Démarche Numérique : corrigées sous forme « Oui » / « Non »
const BOOL_COLS = new Set([...AUTORISATIONS.map(a => a[1]), COL.vehicule]);
// Options, classes et libellés courts : vides au départ, remplis par le référentiel enregistré (appliquerClasses)
const OPTIONS = [];
const ORDRE_CLASSES = [];
// Vue « Effectifs » : [nom de la classe, libellé court], dans l'ordre du référentiel
const EFFECTIFS = [];
const PALETTE = ['#000091', '#e4794a', '#68a532', '#a558a0', '#417dc4', '#c8aa39', '#009099', '#ce614a'];
// Référentiel des classes (Administration › Classes) : appliquerClasses() le lit dans Parametres_generaux et le complète
// des classes nouvelles trouvées dans la démarche.
let REF_CLASSES = null;   // Map nom → { nom, court, couleur, postbac, eleves, nouvelle }
// La couleur est relue de Parametres_generaux et posée dans des attributs style : seule une couleur #hex est rendue (couleurSure, module 02)
const couleurClasse = c => couleurSure(((REF_CLASSES && REF_CLASSES.get(c)) || {}).couleur, '#5d6b64');
// Examen préparé par la classe (Administration › Classes, alpha 0.68) : vide = pas d'examen cette année
const examenDeClasse = c => String(((REF_CLASSES && REF_CLASSES.get(c)) || {}).examen || '').trim();
// Proposition d'après le nom de la classe (bouton « Proposer » d'Administration › Classes ; rien n'est enregistré sans validation)
const examenPropose = nom => { const n = String(nom || '');
  return /^term/i.test(n) ? 'Baccalauréat' : /^BTS\b.*\b2$/i.test(n) ? 'BTS' : /^CAPa?\b.*\b2$/i.test(n) ? 'CAP agricole' : /^3(e|è|ème)\b/i.test(n) ? 'Diplôme national du brevet' : ''; };
const estPostBac = c => { const r = REF_CLASSES && REF_CLASSES.get(c); return r ? !!r.postbac : /^BTS/i.test(String(c || '')); };
// Libellé court proposé pour une classe nouvelle (modifiable ensuite)
const courtAuto = nom => { const c = String(nom).replace(/^Seconde\b/i, '2nde').replace(/^Première\b/i, '1ère').replace(/^Terminale?\b/i, 'Term').replace(/\s+Pro\b/i, '')
  .replace(/^(1ère|1re)\s+année\s+(.+)$/i, '$2 1').replace(/^(2nde|2e|2ème)\s+année\s+(.+)$/i, '$2 2')
  .replace(/\s+(1ère|1re|première)\s+année$/i, ' 1').replace(/\s+(2nde|2e|2ème|deuxième|seconde)\s+année$/i, ' 2').replace(/\s+/g, ' ').trim();
  return c.length > 18 ? `${c.slice(0, 17)}…` : c; };
const rangClasse = c => { const i = ORDRE_CLASSES.indexOf(c); return i === -1 ? 999 : i; };
const triClasses = (a, b) => rangClasse(a) - rangClasse(b) || String(a).localeCompare(String(b));

// Tables créées par le widget pour les tableaux de travail
const T_TAB = 'Tableaux_travail', T_VAL = 'Tableaux_valeurs';

