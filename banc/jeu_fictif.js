// Jeu de données ENTIÈREMENT FICTIF pour le banc d'essai : aucun élève, aucun responsable, aucune coordonnée réels.
// Écrit dans banc/donnees/ (dossier ignoré par git) ce que le banc attend d'habitude d'un vrai document Grist :
//   db.json                     mêmes tables et même format que extraire_donnees.py (colonne → liste de valeurs, booléens en 0/1,
//                               dates en secondes depuis 1970) : Demarche_143979_champs, _dossiers, _demandeurs, Sync_metadata
//   reglages_beauregard.json    réglages rangés dans les tables du widget (établissement, classes, régimes, options, tarifs,
//                               effectifs passés, plans d'internat, discipline) : valeurs inventées, signataires inventés
//   fregata.csv                 export « Apprenants » inventé (UTF-16, points-virgules), avec quelques écarts voulus
//   intendance.xlsx             fichier témoin (l'import est retiré depuis l'alpha 0.61 ; t9 et t10 vérifient seulement sa présence)
// Usage : node banc/jeu_fictif.js [nombre d'élèves]     (205 par défaut : le nombre que compare t12_neutre.js)
// Le générateur est déterministe (graine fixe) : deux lancements donnent les mêmes fichiers.
// Repères volontairement faux : adresses « rue des Essais » dans des communes inventées, courriels @exemple.fr, téléphones
// des tranches réservées à la fiction (06 39 98…, 05 36 49…), IBAN FR76 0000…, BIC TESTFRPP, établissements « (0000000X) ».
const fs = require('fs'), path = require('path');
const DONNEES = path.join(__dirname, 'donnees');
const NB = Math.max(40, Number(process.argv[2]) || 205);
const NUM = '143979', CHAMPS = `Demarche_${NUM}_champs`;

// ---------- hasard à graine fixe ----------
let graine = 20260901;
const alea = () => { graine = (graine + 0x6D2B79F5) | 0; let t = Math.imul(graine ^ (graine >>> 15), 1 | graine); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const choix = l => l[Math.floor(alea() * l.length)];
const chance = p => alea() < p;
const melanger = l => { const r = l.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const p2 = n => String(n).padStart(2, '0');

// ---------- noms inventés, banals ----------
const PRENOMS_F = ['Camille', 'Léa', 'Chloé', 'Manon', 'Inès', 'Jade', 'Lina', 'Zoé', 'Clara', 'Emma', 'Sarah', 'Lucie', 'Anaïs', 'Julie', 'Marie', 'Pauline', 'Élise', 'Margot', 'Noémie', 'Océane',
  'Romane', 'Juliette', 'Alice', 'Louise', 'Ambre', 'Eva', 'Lola', 'Nina', 'Agathe', 'Capucine', 'Maëlle', 'Salomé', 'Justine', 'Mathilde', 'Laura', 'Elsa'];
const PRENOMS_G = ['Lucas', 'Hugo', 'Nathan', 'Léo', 'Tom', 'Enzo', 'Noah', 'Théo', 'Louis', 'Jules', 'Arthur', 'Paul', 'Maxime', 'Antoine', 'Baptiste', 'Clément', 'Quentin', 'Romain', 'Valentin', 'Mathis',
  'Gabriel', 'Raphaël', 'Adam', 'Ethan', 'Sacha', 'Mathéo', 'Axel', 'Robin', 'Simon', 'Victor', 'Bastien', 'Corentin', 'Dylan', 'Florian', 'Kévin', 'Yanis'];
const NOMS = ['ARNAUD', 'BLANC', 'CARON', 'DUPRÉ', 'ÉTIENNE', 'FABRE', 'GAUTIER', 'HUET', 'JOLY', 'LEROUX', 'MARCHAND', 'NOËL', 'OLIVIER', 'PERRIN', 'ROUSSEL', 'SCHMITT', 'TESSIER', 'VIDAL', 'BRUNET', 'COLIN',
  'DUMAS', 'FONTAINE', 'GIRAUD', 'HAMON', 'JACOB', 'LACROIX', 'MEUNIER', 'PICARD', 'RENAUD', 'BOUCHER', 'CHEVALIER', 'DESCHAMPS', 'FLEURY', 'GRONDIN', 'HERVÉ', 'LEMOINE', 'MAILLARD', 'PRÉVOST', 'ROYER', 'BARBIER',
  'CORDIER', 'DELMAS', 'FAVRE', 'GUILLOT', 'LAMBERT', 'MONNIER', 'PASQUIER', 'RIVIÈRE', 'SAUVAGE', 'TISSOT', 'VASSEUR', 'BESSON', 'COLLET', 'DUVAL', 'FOUCHER', 'GERMAIN', 'LEBON', 'MOULIN', 'POIRIER', 'ROCHE'];
const COMMUNES = [['Testville', '12990', '12', 'Aveyron'], ['Essai-sur-Banc', '12991', '12', 'Aveyron'], ['Saint-Exemple', '12992', '12', 'Aveyron'], ['Villeneuve-des-Essais', '12993', '12', 'Aveyron'],
  ['Montfictif', '12994', '12', 'Aveyron'], ['La Bastide-du-Banc', '46990', '46', 'Lot'], ['Fictif-le-Haut', '46991', '46', 'Lot'], ['Sainte-Démo', '81990', '81', 'Tarn'], ['Exemple-les-Bains', '81991', '81', 'Tarn'],
  ['Castelnau-des-Tests', '82990', '82', 'Tarn-et-Garonne']];
const RUES = ['rue des Essais', 'chemin du Banc', 'avenue des Exemples', 'impasse des Tests', 'route de la Démonstration', 'place du Jeu-Fictif', 'lieu-dit Les Fictifs'];
const adresse = (n, rue, [ville, cp, dep, depNom]) => JSON.stringify({ address: { label: `${n} ${rue} ${cp} ${ville}`, type: 'housenumber', streetAddress: `${n} ${rue}`, streetNumber: String(n), streetName: rue,
  postalCode: cp, cityName: ville, cityCode: cp, departmentName: depNom, departmentCode: dep, regionName: 'Occitanie', regionCode: '76' }, commune: { name: ville, code: cp, postalCode: cp }, departement: { name: depNom, code: dep } });
const sansAccent = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
const courriel = (prenom, nom, k) => `${sansAccent(prenom).toLowerCase().replace(/[^a-z]/g, '')}.${sansAccent(nom).toLowerCase().replace(/[^a-z]/g, '')}${k}@exemple.fr`;
let nTel = 0; const mobile = () => { const n = nTel++; return `06 39 98 ${p2(Math.floor(n / 100) % 100)} ${p2(n % 100)}`; };
let nFixe = 0; const fixe = () => { const n = nFixe++; return `05 36 49 ${p2(Math.floor(n / 100) % 100)} ${p2(n % 100)}`; };
const secondes = (a, m, j) => Date.UTC(a, m - 1, j) / 1000;
const jjmmaaaa = s => { const d = new Date(s * 1000); return `${p2(d.getUTCDate())}/${p2(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`; };

// ---------- référentiels (réglages de l'établissement du banc) ----------
// [nom dans la démarche, libellé court, couleur, part des élèves, code division FREGATA, année de naissance type, photocopies, semaines de stage par trimestre]
const CLASSES = [
  ['3ème Prépa-métiers', '3e PM', '#8a5a00', 12, '3PM', 2012, 28, [0, 1, 0]],
  ['Seconde Générale et Technologique', '2nde GT', '#000091', 24, '2GT', 2011, 35, [0, 0, 0]],
  ['Seconde Pro SAPAT', '2nde SAPAT', '#2f7d57', 20, '2SAPAT', 2011, 38, [0, 2, 3]],
  ['Seconde Pro ABIL', '2nde ABIL', '#a558a0', 14, '2ABIL', 2011, 40, [0, 2, 3]],
  ['CAPa SAPVER 1', 'CAPa SAPVER 1', '#c8aa39', 10, 'CAP1', 2011, 30, [2, 2, 3]],
  ['Première Pro SAPAT', '1ère SAPAT', '#3d8f66', 18, '1SAPAT', 2010, 41.5, [3, 3, 2]],
  ['Première Pro ABIL', '1ère ABIL', '#8e4a8a', 12, '1ABIL', 2010, 42, [3, 3, 2]],
  ['Première STAV', '1ère STAV', '#417dc4', 20, '1STAV', 2010, 36, [0, 2, 3]],
  ['Terminal Pro SAPAT', 'Term SAPAT', '#1f5a3d', 17, 'TSAPAT', 2009, 41.5, [4, 2, 0]],
  ['Terminale Pro ABIL', 'Term ABIL', '#6e3a6b', 11, 'TABIL', 2009, 42, [4, 2, 0]],
  ['Terminale STAV', 'Term STAV', '#2a5f9e', 18, 'TSTAV', 2009, 36, [2, 0, 0]],
  ['BTS ANABIOTEC 1', 'BTS ANABIOTEC 1', '#ce614a', 16, 'BTS1', 2008, 45, [0, 4, 6]],
  ['BTS ANABIOTEC 2', 'BTS ANABIOTEC 2', '#a84a36', 13, 'BTS2', 2007, 45, [6, 2, 0]],
];
const POSTBAC = n => /^BTS/.test(n);
const REGIMES = [['Interne', 'INT', 'interne'], ['Demi-pensionnaire', 'DP', 'demi-pension'], ['Externe', 'E', 'externe'], ['Interne-externé', 'INT-E', 'interne-externe'], ['Maître au pair', 'MAP', 'map']];
const OPTIONS = ['Musculation', 'Tir à l’arc', 'Hippologie et équitation', 'Section sportive rugby', 'Pratiques sociales et culturelles'];
const AUTORISATIONS = ['votre_enfant_sera_t_il_present_tous_les_matins_a_partir_de_8h00_10h_le_lundi_meme_s_il_n_y_a_pas_de_cours', 'votre_enfant_sera_t_il_present_tous_les_soirs_jusqu_a_17h00_16h_le_vendredi_meme_s_il_n_y_a_pas_de_cours',
  'autorisez_vous_votre_enfant_a_sortir_de_l_etablissement_quand_il_n_a_pas_cours', 'votre_enfant_prendra_t_il_le_repas_de_midi_du_mercredi', 'autorisez_vous_votre_enfant_a_quitter_l_etablissement_le_mercredi_apres_midi_de_13h00_a_18h30',
  'votre_enfant_quittera_t_il_l_etablissement_apres_le_repas_ou_sa_derniere_heure_de_cours_et_rentrera_t_il_le_jeudi_matin', 'souhaitez_vous_que_votre_enfant_majeur_soit_l_interlocuteur_de_l_administration_et_signe_les_demandes_et_motifs_d_absence',
  'autorisez_vous_votre_enfant_a_participer_aux_activites_et_aux_sorties_organisees_dans_le_cadre_des_associations_du_lycee_beauregard', 'autorisez_vous_la_realisation_dans_l_etablissement_de_photographies_scolaires_individuelles_et_collectives_de_votre_enfant',
  'autorisez_vous_la_prise_de_vue_et_l_utilisation_d_images_representant_votre_enfant_dans_les_documents_promotionnels_du_lycee', 'autorisez_vous_la_captation_et_la_diffusion_de_la_voix_de_votre_enfant_pour_des_usages_de_communication_interne_ou_externe_a_vocation_educative_b39a47'];
const RESP = n => ({ lien: `quel_est_le_lien_de_responsabilite_du_responsable_ou_referent_n_${n}`, civilite: `civilite_du_responsable_ou_referent_n_${n}`, nom: `nom_de_famille_du_responsable_ou_referent_n_${n}`,
  prenom: n === 3 ? 'prenom_du_responsable_legal_3' : `prenom_du_responsable_ou_referent_n_${n}`, situationFam: `quelle_est_la_situation_familiale_du_responsable_ou_referent_n_${n}`, adresse: `adresse_du_responsable_ou_referent_n_${n}`,
  email: `adresse_electronique_du_responsable_ou_referent_n_${n}`, tel: `numero_de_telephone_du_responsable_ou_referent_n_${n}`, telPro: `numero_de_telephone_professionnel_du_responsable_ou_referent_n_${n}`,
  instances: n === 1 ? 'souhaitez_vous_portez_une_candidature_aux_differentes_instances_de_l_etablissement' : `souhaitez_vous_portez_une_candidature_aux_differentes_instances_de_l_etablissement_${n - 1}` });
// Colonnes de la table des réponses, dans l'ordre du formulaire (pas de question « mode de paiement » : t10 et t15 l'ajoutent eux-mêmes)
const COLONNES = ['souhaitez_vous_une_inscription_ou_une_reinscription', 'quelle_est_la_classe_de_l_inscription', 'quel_est_le_regime_de_l_eleve',
  'civilite_de_l_eleve', 'nom_de_famille_de_l_eleve', 'prenom_de_l_eleve', 'prenoms_de_l_eleve_tels_qu_indiques_sur_la_carte_d_identite', 'date_de_naissance_de_l_eleve', 'lieu_de_naissance_de_l_eleve_commune',
  'nationalite_de_l_eleve_nom', 'adresse_de_l_eleve', 'adresse_electronique_de_l_eleve', 'numero_de_telephone_de_l_eleve', 'l_eleve_ou_l_etudiant_est_il_vehicule',
  'l_etablissement_d_origine_de_l_eleve_est_t_il_en_france', 'quel_est_l_etablissement_d_origine', 'quel_est_l_etablissement_d_origine_1', 'quelle_classe_a_ete_frequentee', 'diplome_obtenu_precisez_l_annee_d_obtention',
  'quelle_langue_vivante_souhaitez_vous_choisir', 'quelles_options_souhaitez_vous_pour_l_eleve_2_options_max',
  ...[1, 2, 3].flatMap(n => Object.values(RESP(n))),
  'votre_enfant_possede_t_il_un_plan_d_accompagnement_personnalise_pap', 'le_pap_de_votre_enfant_a_debute_le', 'votre_enfant_possede_t_il_un_plan_d_accompagnement_individualise_pai',
  'votre_enfant_possede_t_il_un_projet_personnalise_de_scolarisation_pps', 'le_pps_a_debute_le', 'projet_personnalise_de_scolarisation_pps_de_votre_enfant', 'votre_enfant_a_t_il_deja_beneficie_d_un_amenagement_d_epreuve',
  'antecedents_medicaux_ou_chirurgicaux_de_l_eleve', 'allergie_s_de_l_eleve', 'votre_enfant_prend_t_il_un_traitement', 'indiquez_le_traitement_de_votre_enfant', 'copie_du_carnet_de_vaccinations_avec_le_nom_de_l_apprenant',
  'deposez_vous_un_dossier_de_demande_de_bourse_sur_criteres_sociaux_au_titre_de_l_annee_2026_2027_a_l_aide_d_un_dossier_papier',
  'piece_a_joindre_rib_du_garant_financier', 'piece_a_joindre_rib_du_garant_financier_titulaire', 'piece_a_joindre_rib_du_garant_financier_iban', 'piece_a_joindre_rib_du_garant_financier_bic', 'piece_a_joindre_rib_du_garant_financier_nom_de_la_banque',
  ...AUTORISATIONS, 'souhaitez_vous_adherer_a_l_alesa',
  'souhaitez_vous_deposer_une_candidature_pour_le_poste_de_maitre_au_pair', 'lettre_de_motivation_pour_le_poste_de_maitre_au_pair'];
const BOOLEENS = new Set(['l_eleve_ou_l_etudiant_est_il_vehicule', 'l_etablissement_d_origine_de_l_eleve_est_t_il_en_france', 'votre_enfant_possede_t_il_un_plan_d_accompagnement_personnalise_pap',
  'votre_enfant_possede_t_il_un_plan_d_accompagnement_individualise_pai', 'votre_enfant_possede_t_il_un_projet_personnalise_de_scolarisation_pps', 'votre_enfant_a_t_il_deja_beneficie_d_un_amenagement_d_epreuve',
  'votre_enfant_prend_t_il_un_traitement', 'deposez_vous_un_dossier_de_demande_de_bourse_sur_criteres_sociaux_au_titre_de_l_annee_2026_2027_a_l_aide_d_un_dossier_papier', ...AUTORISATIONS, 'souhaitez_vous_adherer_a_l_alesa',
  'souhaitez_vous_deposer_une_candidature_pour_le_poste_de_maitre_au_pair']);

// ---------- les élèves ----------
function classesDesEleves(n) {
  const total = CLASSES.reduce((s, c) => s + c[3], 0); const parts = CLASSES.map(c => Math.max(4, Math.round(c[3] * n / total)));
  for (let k = 0; parts.reduce((s, x) => s + x, 0) !== n; k++) parts[k % parts.length] += parts.reduce((s, x) => s + x, 0) < n ? 1 : -1;
  return melanger(CLASSES.flatMap((c, i) => Array(parts[i]).fill(c[0])));
}
function eleves(n) {
  const classes = classesDesEleves(n), vus = new Set(), L = [];
  // les premiers dossiers servent d'exemples à t7 (changement de régime ou de classe) : on évite qu'ils aient déjà la valeur d'arrivée
  const echanger = (i, bon) => { if (bon(classes[i])) return; const j = classes.findIndex((c, k) => k > 12 && bon(c)); if (j > 0) [classes[i], classes[j]] = [classes[j], classes[i]]; };
  echanger(6, c => c !== 'Seconde Pro SAPAT');
  for (let i = 0; i < n; i++) {
    const classe = classes[i], cfg = CLASSES.find(c => c[0] === classe), fille = chance(.52), bts = POSTBAC(classe);
    let nom, prenom; do { nom = choix(NOMS); prenom = choix(fille ? PRENOMS_F : PRENOMS_G); } while (vus.has(`${nom}|${prenom}`)); vus.add(`${nom}|${prenom}`);
    const naissance = secondes(cfg[5] - (chance(.12) ? 1 : 0), 1 + Math.floor(alea() * 12), 1 + Math.floor(alea() * 28));
    const lieu = choix(COMMUNES), domicile = choix(COMMUNES), rue = choix(RUES), numero = 1 + Math.floor(alea() * 60);
    const tirage = alea();
    let regime = bts ? (tirage < .45 ? 'Externe' : tirage < .85 ? 'Interne' : tirage < .93 ? 'Demi-pensionnaire' : 'Maître au pair') : (tirage < .5 ? 'Interne' : tirage < .85 ? 'Demi-pensionnaire' : tirage < .95 ? 'Externe' : 'Interne-externé');
    if (i === 4 && regime === 'Interne-externé') regime = 'Interne'; if (i === 5 && regime === 'Maître au pair') regime = 'Externe';
    // première classe du référentiel : pas d'externe (t10 suppose une pension à rembourser pour les trois premiers élèves du premier lot verrouillé)
    if (classe === CLASSES[0][0] && !/^(Interne|Demi-pensionnaire)$/.test(regime)) regime = tirage < .9 ? 'Demi-pensionnaire' : 'Interne';
    const reinscription = !/^(3ème|Seconde|CAPa|BTS ANABIOTEC 1)/.test(classe) && chance(.8);
    const majeur = cfg[5] <= 2008;
    // responsables : un ou deux parents, parfois un troisième référent
    const seul = chance(.22), mereDabord = chance(.6), autreNom = chance(.2) ? choix(NOMS) : nom;
    const parent = (lien, n2, memeToit) => { const f = /Mère|Grand-mère|Tutrice/.test(lien), pr = choix(f ? PRENOMS_F : PRENOMS_G), ou = memeToit ? domicile : choix(COMMUNES);
      return { lien, civilite: f ? 'Mme' : 'M', nom: n2, prenom: pr, adresse: adresse(memeToit ? numero : 1 + Math.floor(alea() * 60), memeToit ? rue : choix(RUES), ou), email: courriel(pr, n2, i), tel: mobile(), telPro: chance(.3) ? fixe() : null }; };
    const situation = seul ? choix(['Célibataire', 'Divorcé(e)', 'Séparé(e)', 'Veuf(ve)']) : choix(['Marié(e)', 'Marié(e)', 'Pacsé(e)', 'Vie maritale', 'Divorcé(e)', 'Séparé(e)']);
    const ensemble = /Marié|Pacsé|maritale/.test(situation);
    const r = [parent(mereDabord ? 'Mère' : 'Père', mereDabord ? autreNom : nom, true)];
    if (!seul) r.push(parent(mereDabord ? 'Père' : 'Mère', mereDabord ? nom : autreNom, ensemble));
    if (chance(.04)) r.push(parent(choix(['Grand-mère', 'Tuteur légal', 'Grand-père']), choix(NOMS), false));
    r.forEach(x => { x.situationFam = situation; x.instances = chance(.06) ? choix(['Conseil de classe', 'Conseil intérieur', 'Conseil de classe, Conseil d’administration']) : null; });
    const pap = chance(.09), pps = !pap && chance(.04), pai = chance(.05), traitement = pai || chance(.05), prelevement = chance(.68);
    const options = chance(.45) ? (chance(.25) ? melanger(OPTIONS).slice(0, 2).join(', ') : choix(OPTIONS)) : null;
    const interne = /^Interne/.test(regime), oui = p => (chance(p) ? 1 : 0);
    const e = { dossier_number: 99000101 + i * 3, A_label_names: chance(.08) ? 'Dossier à compléter' : '',
      souhaitez_vous_une_inscription_ou_une_reinscription: reinscription ? 'Réinscription' : 'Inscription', quelle_est_la_classe_de_l_inscription: classe, quel_est_le_regime_de_l_eleve: regime,
      civilite_de_l_eleve: fille ? 'Mme' : 'M', nom_de_famille_de_l_eleve: nom, prenom_de_l_eleve: prenom, prenoms_de_l_eleve_tels_qu_indiques_sur_la_carte_d_identite: `${prenom}, ${choix(fille ? PRENOMS_F : PRENOMS_G)}`,
      date_de_naissance_de_l_eleve: naissance, lieu_de_naissance_de_l_eleve_commune: lieu[0], nationalite_de_l_eleve_nom: 'France',
      adresse_de_l_eleve: majeur && chance(.3) ? adresse(1 + Math.floor(alea() * 60), choix(RUES), choix(COMMUNES)) : null,
      adresse_electronique_de_l_eleve: chance(.9) ? courriel(prenom, nom, i) : null, numero_de_telephone_de_l_eleve: chance(.88) ? mobile() : null,
      l_eleve_ou_l_etudiant_est_il_vehicule: majeur ? oui(.5) : 0, l_etablissement_d_origine_de_l_eleve_est_t_il_en_france: 1,
      quel_est_l_etablissement_d_origine: reinscription ? 'Lycée du Banc d’essai (0000000X)' : `${choix(['Collège des Essais', 'Collège du Banc', 'Lycée des Exemples', 'Collège de la Démonstration'])} (000000${1 + i % 9}X)`,
      quel_est_l_etablissement_d_origine_1: null, quelle_classe_a_ete_frequentee: bts ? 'Terminale' : /^Term/.test(classe) ? 'Première' : /^Première/.test(classe) ? 'Seconde' : /^3ème/.test(classe) ? '4ème' : '3ème',
      diplome_obtenu_precisez_l_annee_d_obtention: bts ? `Baccalauréat (${cfg[5] + 18})` : /^(Seconde|CAPa)/.test(classe) && chance(.8) ? 'Diplôme national du brevet (2026)' : null,
      quelle_langue_vivante_souhaitez_vous_choisir: chance(.72) ? 'Anglais' : 'Espagnol', quelles_options_souhaitez_vous_pour_l_eleve_2_options_max: options,
      votre_enfant_possede_t_il_un_plan_d_accompagnement_personnalise_pap: pap ? 1 : 0, le_pap_de_votre_enfant_a_debute_le: pap ? secondes(2021 + i % 4, 9, 1 + i % 20) : null,
      votre_enfant_possede_t_il_un_plan_d_accompagnement_individualise_pai: pai ? 1 : 0, votre_enfant_possede_t_il_un_projet_personnalise_de_scolarisation_pps: pps ? 1 : 0,
      le_pps_a_debute_le: pps ? secondes(2020 + i % 4, 10, 1 + i % 20) : null, projet_personnalise_de_scolarisation_pps_de_votre_enfant: pps ? `pps_fictif_${i}.pdf` : null,
      votre_enfant_a_t_il_deja_beneficie_d_un_amenagement_d_epreuve: (pap || pps) && chance(.6) ? 1 : 0,
      antecedents_medicaux_ou_chirurgicaux_de_l_eleve: chance(.1) ? choix(['Antécédent fictif n°1 (exemple du banc)', 'Antécédent fictif n°2 (exemple du banc)', 'Fracture fictive en 2020 (exemple du banc)']) : null,
      allergie_s_de_l_eleve: chance(.12) ? choix(['Allergie fictive A (exemple du banc)', 'Allergie fictive B (exemple du banc)', 'Allergie fictive aux pollens (exemple du banc)']) : null,
      votre_enfant_prend_t_il_un_traitement: traitement ? 1 : 0, indiquez_le_traitement_de_votre_enfant: traitement ? choix(['Traitement fictif X (exemple du banc)', 'Traitement fictif Y, matin et soir (exemple du banc)']) : null,
      copie_du_carnet_de_vaccinations_avec_le_nom_de_l_apprenant: chance(.85) ? `vaccinations_fictif_${i}.pdf` : null,
      deposez_vous_un_dossier_de_demande_de_bourse_sur_criteres_sociaux_au_titre_de_l_annee_2026_2027_a_l_aide_d_un_dossier_papier: oui(.3),
      piece_a_joindre_rib_du_garant_financier: prelevement ? `rib_fictif_${i}.pdf` : null, piece_a_joindre_rib_du_garant_financier_titulaire: prelevement ? `${r[0].prenom} ${r[0].nom}` : null,
      piece_a_joindre_rib_du_garant_financier_iban: prelevement ? `FR76 0000 0000 0000 0000 0${String(i).padStart(3, '0')} 000` : null, piece_a_joindre_rib_du_garant_financier_bic: prelevement ? 'TESTFRPPXXX' : null,
      piece_a_joindre_rib_du_garant_financier_nom_de_la_banque: prelevement ? 'Banque des Essais (fictive)' : null,
      souhaitez_vous_adherer_a_l_alesa: oui(.6),
      souhaitez_vous_deposer_une_candidature_pour_le_poste_de_maitre_au_pair: bts && (regime === 'Maître au pair' || chance(.15)) ? 1 : 0 };
    e.lettre_de_motivation_pour_le_poste_de_maitre_au_pair = e.souhaitez_vous_deposer_une_candidature_pour_le_poste_de_maitre_au_pair ? `lettre_fictive_${i}.pdf` : null;
    // autorisations : présence du matin et du soir, sortie sans cours, mercredi (internes), majeur, associations, photos, image, voix
    const A = [oui(.4), oui(.4), oui(.7), interne ? 1 : oui(.5), oui(.75), interne ? oui(.3) : 0, majeur ? oui(.6) : 0, oui(.9), oui(.92), oui(.8), oui(.75)];
    AUTORISATIONS.forEach((c, k) => { e[c] = A[k]; });
    [1, 2, 3].forEach(k => { const R = RESP(k), x = r[k - 1]; Object.entries(R).forEach(([cle, col]) => { e[col] = x ? x[cle] : null; }); });
    L.push({ e, r, fille, classe, cfg, regime, lieu, domicile });
  }
  return L;
}

// ---------- db.json ----------
function baseGrist(L) {
  const champs = { id: [], manualSort: [], dossier_number: [], A_label_names: [] }; COLONNES.forEach(c => { champs[c] = []; });
  const dossiers = { id: [], manualSort: [], dossier_id: [], dossier_number: [], state: [], date_depot: [], date_derniere_modification: [], date_derniere_modification_champs: [], date_traitement: [], groupe_instructeur_label: [] };
  const demandeurs = { id: [], manualSort: [], dossier_number: [], type: [], civilite: [], nom: [], prenom: [], email: [], usager_email: [] };
  const iso = (j, h) => new Date(Date.UTC(2026, 5, 1 + j, 8 + h, (j * 7) % 60)).toISOString();
  const dossier = (num, etat, j) => { const k = dossiers.id.length + 1; dossiers.id.push(k); dossiers.manualSort.push(k); dossiers.dossier_id.push(Buffer.from(`Dossier-${num}`).toString('base64').replace(/=+$/, ''));
    dossiers.dossier_number.push(num); dossiers.state.push(etat); dossiers.date_depot.push(iso(j, 0)); dossiers.date_derniere_modification.push(iso(j + 3, 2)); dossiers.date_derniere_modification_champs.push(iso(j + 2, 1));
    dossiers.date_traitement.push(etat === 'accepte' ? iso(j + 9, 3) : null); dossiers.groupe_instructeur_label.push('défaut'); };
  L.forEach(({ e, r }, i) => {
    champs.id.push(i + 1); champs.manualSort.push(i + 1); champs.dossier_number.push(e.dossier_number); champs.A_label_names.push(e.A_label_names);
    COLONNES.forEach(c => { if (!(c in e)) throw new Error(`colonne sans valeur : ${c}`); champs[c].push(e[c] === null && BOOLEENS.has(c) ? 0 : e[c]); });
    dossier(e.dossier_number, 'accepte', i % 40);
    demandeurs.id.push(i + 1); demandeurs.manualSort.push(i + 1); demandeurs.dossier_number.push(e.dossier_number); demandeurs.type.push('PersonnePhysique'); demandeurs.civilite.push(r[0].civilite === 'Mme' ? 'Mme' : 'M.');
    demandeurs.nom.push(r[0].nom); demandeurs.prenom.push(r[0].prenom); demandeurs.email.push(r[0].email); demandeurs.usager_email.push(r[0].email);
  });
  // quelques dossiers qui ne sont pas retenus par la synchronisation (pas de réponses dans la table des champs)
  [['en_construction', 3], ['en_instruction', 2], ['refuse', 1], ['sans_suite', 1]].forEach(([etat, nb], k) => { for (let j = 0; j < nb; j++) dossier(99900001 + k * 10 + j, etat, 41 + k); });
  return { [CHAMPS]: champs, [`Demarche_${NUM}_dossiers`]: dossiers, [`Demarche_${NUM}_demandeurs`]: demandeurs,
    Sync_metadata: { id: [1], manualSort: [1], demarche_number: [NUM], last_sync_at: ['2026-09-14T06:30:00+00:00'], last_sync_status: ['success'], last_sync_duration: [42.7], filters_hash: ['{"statuts": ["accepte"]}'], force_full_sync: [0] } };
}

// ---------- réglages rangés dans les tables du widget ----------
function reglages(L) {
  const dmy = s => { const [j, m, a] = s.split('/').map(Number); return new Date(Date.UTC(a, m - 1, j)); };
  const vacances = [{ nom: 'Toussaint', du: '17/10/2026', au: '01/11/2026' }, { nom: 'Noël', du: '19/12/2026', au: '03/01/2027' }, { nom: 'Hiver', du: '13/02/2027', au: '28/02/2027' }, { nom: 'Printemps', du: '10/04/2027', au: '25/04/2027' }];
  // même décompte que le widget : une semaine compte dès qu'elle a un jour de cours (lundi à vendredi, hors vacances)
  const semaines = (debut, fin) => { const S = new Set(), V = vacances.map(v => [dmy(v.du), dmy(v.au)]);
    for (let d = dmy(debut); d <= dmy(fin); d = new Date(d.getTime() + 864e5)) { const j = d.getUTCDay(); if (j === 0 || j === 6 || V.some(([a, b]) => d >= a && d <= b)) continue; S.add(d.getTime() - ((j + 6) % 7) * 864e5); } return S.size; };
  const trimestres = [['T1', '01/09/2026', '18/12/2026'], ['T2', '04/01/2027', '26/03/2027'], ['T3', '29/03/2027', '02/07/2027']].map(([nom, debut, fin]) => ({ nom, debut, fin, semaines: semaines(debut, fin) }));
  const tarifs = { trimestres, vacances,
    regimes: { Interne: { libelle: 'Interne', annuel: 1650, remise: 45 }, 'Demi-pensionnaire': { libelle: 'Demi-pensionnaire', annuel: 620, remise: 17 }, 'Interne-externé': { libelle: 'Interne-externé', annuel: 1100, remise: 30 } },
    semainesProlongation: 2, dateProlongation: '02/07/2027', repasTicket: 4.5, nuiteeWE: 12, modules: [],
    classes: Object.fromEntries(CLASSES.map(c => [c[0], { stage: c[7], photocopie: c[6] }])),
    popinette: { montant: 8, classes: CLASSES.filter(c => /STAV|ANABIOTEC|Générale/.test(c[0])).map(c => c[0]) } };
  const classes = CLASSES.map(([nom, court, couleur, , division]) => ({ nom, court, couleur, postbac: POSTBAC(nom), divisions: [division], apprentissage: false, vacances: true, entreprise: [], examen: '' }));
  const regimes = REGIMES.map(([nom, court, categorie]) => ({ nom, court, categorie }));
  const mensuel = base => [base, base - 2, base - 3, base - 3, base - 4, base - 5, base - 5, base - 6, base - 6, base - 7, null, null];
  const octobre = { '2023-2024': { '3e PM': 11, '2nde GT A*': 21, '2nde SAPAT': 18, '2nde ABIL': 12, '1ère SAPAT': 16, '1ère STAV': 19, 'Term SAPAT': 15, 'Term STAV': 17, 'BTS BQ 1': 12, 'BTS BQ 2': 10 },
    '2024-2025': { '3e PM': 12, '2nde GT A*': 22, '2nde SAPAT': 19, '2nde ABIL': 13, '1ère SAPAT': 17, '1ère ABIL': 10, '1ère STAV': 18, 'Term SAPAT': 16, 'Term STAV': 18, 'BTS BQ 1': 14, 'BTS BQ 2': 11 },
    '2025-2026': { '3e PM': 12, '2nde GT': 23, '2nde SAPAT': 20, '2nde ABIL': 13, 'CAPa SAPVER 1': 9, '1ère SAPAT': 18, '1ère ABIL': 12, '1ère STAV': 19, 'Term SAPAT': 16, 'Term ABIL': 9, 'Term STAV': 17, 'BTS ANABIOTEC 1': 15, 'BTS ANABIOTEC 2': 12 } };
  const chambre = (nom, lits) => ({ t: 'chambre', nom, lits }), aile = (prefixe, n, lits) => [...Array(n)].map((_, k) => chambre(`${prefixe}${k + 1}`, lits));
  const plan = (titre, pub, prefixe, n, lits) => ({ titre, public: pub, rangees: [[...aile(prefixe, n, lits), { t: 'escalier' }], [{ t: 'aed' }, { t: 'couloir' }, { t: 'lavabos' }, { t: 'douches' }, { t: 'toilettes' }],
    [...[...Array(n)].map((_, k) => chambre(`${prefixe}${n + k + 1}`, lits)), { t: 'lecture' }]] });
  const etab = { nom: 'EPLEFPA Beauregard', ville: 'Villefranche de Rouergue', adresse: '1 avenue du Banc d’essai (adresse fictive)\n12200 Villefranche de Rouergue', titre: '', termine: true };
  const ligne = (Cle, v) => ({ Cle, Valeur: JSON.stringify(v) });
  return {
    Parametres_generaux: [ligne('annee', { rentree: '01/09/2026', demarche: '', colonnes: {}, alerteJours: 7 }), ligne('etablissement', etab), ligne('classes', classes), ligne('regimes', regimes),
      ligne('options', OPTIONS.map(o => [o, o])), ligne('effectifs_historiques', { '2023-2024': mensuel(151), '2024-2025': mensuel(170), '2025-2026': mensuel(195) }), ligne('effectifs_octobre_classes', octobre)],
    Pension_parametres: [ligne('tarifs', tarifs)],
    Parametres_vie_scolaire: [ligne('plans_internat', { filles: plan('Internat filles', 'F', 'CH ', 8, 4), garcons: plan('Internat garçons', 'G', 'CH ', 7, 4), bts: plan('Internat pôle BTS', 'bts', 'BTS CH ', 5, 2) })],
    Parametres_secretariat: [ligne('discipline', { ville: etab.ville, references: 'Réf. : exemple du banc d’essai', etablissement: 'l’EPLEFPA Beauregard', signataireFonction: 'La directrice', signataireNom: 'Dominique EXEMPLE (signataire fictive)',
      cpe: 'Claude MODÈLE (CPE fictif)', salles: ['Salle du conseil', 'Salle des Essais'], chapitres: [], pied: [etab.nom, ...etab.adresse.split('\n')], logos: {}, suiviPar: 'Secrétariat (banc d’essai)' })],
  };
}

// ---------- export « Apprenants » de FREGATA, avec des écarts voulus ----------
function fregata(L) {
  const E = ['Nom', 'Nom naiss.', 'Prénom', 'Civilité', 'Date naiss.', 'Commune naiss.', 'C.Postal', 'Commune', 'Formation', 'Code division', 'Statut', 'Etat', 'Régime courant', 'LV1', 'Tél1', 'Mail', 'RNIE', 'INA reçu',
    'Date entrée formation', 'Date sortie formation', 'Date sortie étab.', 'Motif de sortie', 'Règlement', 'IBAN', 'BIC', 'Banque',
    ...[1, 2].flatMap(k => ['lien resp.', 'civilité', 'nom', 'prénom', 'tél1', 'tél2', 'tél3', 'mail', 'Règlement'].map(c => `Resp.Lég${k} : ${c}`))];
  const lignes = [];
  const ligne = (x, i, ecart = {}) => { const { e, r, cfg, regime, domicile } = x, o = {};
    o.Nom = e.nom_de_famille_de_l_eleve; o['Nom naiss.'] = o.Nom; o['Prénom'] = e.prenom_de_l_eleve.toUpperCase(); o['Civilité'] = e.civilite_de_l_eleve === 'Mme' ? 'Mme' : 'M.';
    o['Date naiss.'] = jjmmaaaa(e.date_de_naissance_de_l_eleve); o['Commune naiss.'] = e.lieu_de_naissance_de_l_eleve_commune.toUpperCase(); o['C.Postal'] = domicile[1]; o.Commune = domicile[0].toUpperCase();
    o.Formation = cfg[0]; o['Code division'] = cfg[4]; o.Statut = POSTBAC(cfg[0]) ? 'Étudiant' : 'Élève'; o.Etat = 'Immatriculé'; o['Régime courant'] = regime; o.LV1 = e.quelle_langue_vivante_souhaitez_vous_choisir.toUpperCase();
    o['Tél1'] = (e.numero_de_telephone_de_l_eleve || '').replace(/ /g, ''); o.Mail = e.adresse_electronique_de_l_eleve || ''; o.RNIE = `0000${String(100000 + i).slice(1)}ZZ`; o['INA reçu'] = `F${String(1000000 + i).slice(1)}`;
    o['Date entrée formation'] = '01/09/2026'; o['Règlement'] = '';
    o.IBAN = e.piece_a_joindre_rib_du_garant_financier_iban || ''; o.BIC = e.piece_a_joindre_rib_du_garant_financier_bic || ''; o.Banque = e.piece_a_joindre_rib_du_garant_financier_nom_de_la_banque || '';
    r.slice(0, 2).forEach((p, k) => { const P = `Resp.Lég${k + 1} : `; o[P + 'lien resp.'] = p.lien; o[P + 'civilité'] = p.civilite === 'Mme' ? 'Mme' : 'M.'; o[P + 'nom'] = p.nom; o[P + 'prénom'] = p.prenom.toUpperCase();
      o[P + 'tél1'] = p.tel.replace(/ /g, ''); o[P + 'tél2'] = (p.telPro || '').replace(/ /g, ''); o[P + 'mail'] = p.email; o[P + 'Règlement'] = k === 0 ? (e.piece_a_joindre_rib_du_garant_financier_iban ? 'Banque-Euro' : 'Chèque') : ''; });
    Object.assign(o, ecart); lignes.push(E.map(c => o[c] ?? '')); };
  const mono = L.findIndex((x, i) => i > 30 && x.r.length === 1);   // un élève à un seul responsable dans la démarche : FREGATA en connaît un second
  L.forEach((x, i) => {
    if (i === 20 || i === 21) return;                                                         // deux élèves de la démarche absents de FREGATA
    const ecart = i === 10 ? { 'Prénom': x.e.prenom_de_l_eleve.toUpperCase() + 'E' } : i === 11 ? { 'Tél1': '0639980000' } : i === 12 ? { 'Régime courant': x.regime === 'Externe' ? 'Demi-pensionnaire' : 'Externe' }
      : i === 13 ? { Mail: `autre.adresse${i}@exemple.fr` } : i === 14 ? { 'Date sortie formation': '16/10/2026', 'Motif de sortie': 'Démission' } : i === 15 ? { 'Date entrée formation': '02/11/2026' }
        : i === 16 ? { Etat: 'Pré-inscrit' } : i === 17 ? { 'Commune naiss.': 'AUTREVILLE-FICTIVE' } : i === 18 ? { 'Resp.Lég1 : tél1': '0639989999' }
          : i === mono ? { 'Resp.Lég2 : lien resp.': 'Père', 'Resp.Lég2 : civilité': 'M.', 'Resp.Lég2 : nom': 'INVENTÉ', 'Resp.Lég2 : prénom': 'ROMAIN', 'Resp.Lég2 : tél1': '0639989998', 'Resp.Lég2 : mail': 'romain.invente@exemple.fr' } : {};
    ligne(x, i, ecart);
  });
  // deux apprenants de FREGATA sans dossier dans la démarche ; leur code division n'est pas dans le référentiel des classes
  // (t14 suppose que la classe reste à choisir au moment d'intégrer l'élève)
  [['QUESNEL', 'Maëlys', 'Mme', '14/03/2011', 2], ['TRUCHET', 'Gaspard', 'M.', '07/11/2010', 7]].forEach(([nom, prenom, civ, naissance, k], j) => { const c = CLASSES[k], d = COMMUNES[j + 3], o = { Nom: nom, 'Nom naiss.': nom, 'Prénom': prenom.toUpperCase(),
    'Civilité': civ, 'Date naiss.': naissance, 'Commune naiss.': d[0].toUpperCase(), 'C.Postal': d[1], Commune: d[0].toUpperCase(), Formation: c[0], 'Code division': `DIV-INCONNUE-${j + 1}`, Statut: 'Élève', Etat: 'Immatriculé', 'Régime courant': 'Demi-pensionnaire',
    LV1: 'ANGLAIS', 'Tél1': `063998990${j}`, Mail: courriel(prenom, nom, 900 + j), RNIE: `00009990${j}ZZ`, 'INA reçu': `F99990${j}`, 'Date entrée formation': '01/09/2026', 'Resp.Lég1 : lien resp.': 'Mère', 'Resp.Lég1 : civilité': 'Mme',
    'Resp.Lég1 : nom': nom, 'Resp.Lég1 : prénom': 'CLAIRE', 'Resp.Lég1 : tél1': `063998980${j}`, 'Resp.Lég1 : mail': courriel('claire', nom, 900 + j), 'Resp.Lég1 : Règlement': 'Chèque' }; lignes.push(E.map(x => o[x] ?? '')); });
  const cellule = v => (/[";\r\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  return Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from([E, ...lignes].map(l => l.map(cellule).join(';')).join('\r\n') + '\r\n', 'utf16le')]);
}

// ---------- écriture ----------
const L = eleves(NB), db = baseGrist(L);
fs.mkdirSync(DONNEES, { recursive: true });
const ecrire = (nom, contenu) => { fs.writeFileSync(path.join(DONNEES, nom), contenu); console.log(`→ banc/donnees/${nom} (${Math.round(fs.statSync(path.join(DONNEES, nom)).size / 1024)} Ko)`); };
ecrire('db.json', JSON.stringify(db));
ecrire('reglages_beauregard.json', JSON.stringify(reglages(L), null, 1));
ecrire('fregata.csv', fregata(L));
try {   // fichier témoin : son contenu n'est plus lu depuis l'alpha 0.61, seul son nom est attendu par t9 et t10
  const XLSX = require('xlsx'), wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Fichier témoin du jeu fictif : aucun contenu réel'], ['Nom', 'Prénom', 'Classe'], ...L.slice(0, 5).map(x => [x.e.nom_de_famille_de_l_eleve, x.e.prenom_de_l_eleve, x.classe])]), 'Fictif');
  ecrire('intendance.xlsx', XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
} catch (e) { console.log('(intendance.xlsx non écrit : module xlsx absent, lance « npm install »)'); }
const parClasse = {}; L.forEach(x => { parClasse[x.classe] = (parClasse[x.classe] || 0) + 1; });
console.log(`${L.length} élèves fictifs, ${Object.keys(parClasse).length} classes, ${COLONNES.length + 4} colonnes · ${Object.entries(parClasse).map(([c, n]) => `${c} ${n}`).join(' · ')}`);
console.log('Jeu ENTIÈREMENT FICTIF : les tests qui comparent des valeurs du vrai document (effectifs, montants, noms) peuvent échouer.');
