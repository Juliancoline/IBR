// =====================================================================
// 29. Formulaire de la démarche : correspondance des colonnes (alpha 0.71)
// Chaque information que lit le widget (identité, scolarité, responsables, santé, intendance, autorisations…) se relie à une
// ou plusieurs questions du formulaire, au déposant du dossier ou à une valeur fixe, et ses réponses se traduisent au besoin
// (case cochée → Oui, « Masculin » → M, « Mère » → Mme…). Le reste du widget lit toujours les mêmes noms internes : la
// correspondance recopie chaque valeur sous ce nom à la lecture des dossiers (aliaser). Autorisations et informations
// supplémentaires se créent ici. Tout est enregistré dans Parametres_generaux (clé « formulaire »), exportable et importable.
// Alpha 0.72 : chaque information reliée sert quelque part (fiche de l'élève, tableaux de travail, courriers, statistiques, intendance,
// infirmerie) ; informations courantes ajoutées (INE, émancipation, résidence, profession et pays des responsables, destinataire des
// factures, médecin traitant…) ; tout se retire ou se renomme (information, question, autorisation de départ, traduction, protection).
// =====================================================================
const COL_F = k => `_f_${k}`;   // informations sans colonne d'origine : nom interne propre au widget
const GROUPES_FORM = [
  ['eleve', 'Élève', COULEURS_ESPACE.eleves], ['scolarite', 'Scolarité', COULEURS_ESPACE.secretariat],
  ['resp1', 'Responsable 1', COULEURS_ESPACE.accueil], ['resp2', 'Responsable 2', COULEURS_ESPACE.accueil], ['resp3', 'Responsable 3', COULEURS_ESPACE.accueil],
  ['sante', 'Besoins particuliers et santé', COULEURS_ESPACE.infirmerie], ['intendance', 'Intendance', COULEURS_ESPACE.intendance],
  ['viesco', 'Vie scolaire et autorisations', COULEURS_ESPACE.viesco], ['secretariat', 'Secrétariat', COULEURS_ESPACE.secretariat],
  ['libres', 'Autres informations à afficher', COULEURS_ESPACE.stats]];
const TYPES_FORM = { texte: 'texte', date: 'date', bool: 'oui / non', civilite: 'civilité', inscription: 'inscription ou réinscription', adresse: 'adresse', fichier: 'pièce jointe' };
const ESSENTIELLES = new Set(['nom', 'prenom', 'classe', 'dossier']);
// Recherche par les mots des questions : « a|b + c » = (a ou b) et c ; « - x|y » exclut ; b : bonus (mot:poids). Un mot finissant par « = » doit être entier.
// z : zone de la question (eleve, resp avec son numéro, any) ; mult : les variantes conditionnelles d'une même question (filières, langues…)
// se lisent ensemble (première réponse remplie) ; repli : question de secours ajoutée à la suite ; dep : champ du déposant en dernier recours.
const F = (cle, g, libelle, interne, type, m, o = {}) => ({ cle, groupe: g, libelle, interne, type, m, ...o });
const RESP_FORM = [['lien', 'Lien avec l’élève', 'texte', 'lien|qualite|vous etes', { b: 'parente:2 responsabilite:2' }],
  ['civilite', 'Civilité', 'civilite', 'civilite|sexe|genre', { dep: 'civilite', parLien: true }],
  ['nom', 'Nom', 'texte', 'nom= - prenom|structure|medecin|banque|domiciliation|pays|enfant|eleve|employeur|licence', { b: 'usage:2 famille:2 naissance:-1', repli: 'naissance', dep: 'nom' }],
  ['prenom', 'Prénom', 'texte', 'prenom - medecin|enfant|eleve', { dep: 'prenom' }],
  ['situationFam', 'Situation familiale', 'texte', 'situation familiale|situation de famille|marital', { prot: 'familiales' }],
  ['adresse', 'Adresse', 'adresse', 'adresse|domicile - electronique|mail|courriel|medecin|employeur|structure'],
  ['email', 'Courriel', 'texte', 'mail|courriel|adresse electronique', { dep: 'email' }],
  ['tel', 'Téléphone', 'texte', 'telephone|portable|tel=|mobile - professionnel|travail|bureau|medecin', { b: 'personnel:2 portable:1 mobile:1 domicile:1' }],
  ['telPro', 'Téléphone professionnel', 'texte', 'telephone|tel= + professionnel|travail|bureau'],
  ['csp', 'Profession ou catégorie socio-professionnelle', 'texte', 'socio professionnelle|csp=|pcs=|profession|metier - telephone|tel=|adresse|courriel|mail|employeur', { aff: 'resp', court: 'Profession', prot: 'familiales' }],
  ['pays', 'Pays (hors de France)', 'texte', 'pays - naissance|nationalite|code=', { b: 'nom=:2', repli: 'pays', aff: 'resp', court: 'Pays' }],
  ['autorite', 'Autorité parentale', 'bool', 'autorite parentale', { aff: 'resp', prot: 'familiales' }]];
const INFOS_BASE = [
  F('nom', 'eleve', 'Nom de l’élève', COL.nom, 'texte', 'nom= - prenom|structure|medecin|banque|domiciliation|pays|lieu|commune|date|etablissement|licence|galop|responsable|referent|parent|tuteur', { z: 'eleve', b: 'usage:2 famille:2 eleve:2 naissance:-1', repli: 'naissance' }),
  F('prenom', 'eleve', 'Prénom de l’élève', COL.prenom, 'texte', 'prenom - carte|identite|etat civil|tels qu|medecin|responsable|parent', { z: 'eleve', b: 'eleve:2' }),
  F('prenomsCI', 'eleve', 'Prénoms (état civil)', COL.prenomsCI, 'texte', 'prenom + carte|identite|etat civil|tels qu|tous les prenoms', { z: 'eleve' }),
  F('civilite', 'eleve', 'Civilité de l’élève', COL.civilite, 'civilite', 'civilite|sexe|genre', { z: 'eleve' }),
  F('naissance', 'eleve', 'Date de naissance', COL.naissance, 'date', 'date de naissance|ne le|nee le|date naiss', { z: 'eleve' }),
  F('lieuNaissance', 'eleve', 'Lieu de naissance', COL.lieuNaissance, 'texte', 'lieu de naissance|commune de naissance|ville de naissance|ne a|nee a - code|departement|insee|pays', { z: 'eleve', b: 'nom=:1 commune:1' }),
  F('nationalite', 'eleve', 'Nationalité', COL.nationalite, 'texte', 'nationalite - code', { z: 'eleve', b: 'nom=:1' }),
  F('adresse', 'eleve', 'Adresse de l’élève', COL.adresse, 'adresse', 'adresse|domicile|habite - electronique|mail|courriel|medecin|ase=|tuteur|structure|banc|employeur|etablissement', { z: 'eleve', b: 'eleve:2 habite:1' }),
  F('email', 'eleve', 'Courriel de l’élève', COL.email, 'texte', 'mail|courriel|adresse electronique|e mail - parent|responsable|medecin', { z: 'eleve', b: 'eleve:2' }),
  F('tel', 'eleve', 'Téléphone de l’élève', COL.tel, 'texte', 'telephone|portable|tel=|mobile - professionnel|medecin|travail', { z: 'eleve', b: 'eleve:2' }),
  F('vehicule', 'eleve', 'Élève véhiculé', COL.vehicule, 'bool', 'vehicule|permis de conduire|voiture'),
  F('ine', 'eleve', 'Identifiant national élève (INE)', COL_F('ine'), 'texte', 'ine=|identifiant national|numero national', { z: 'eleve', aff: 'eleve', court: 'INE' }),
  F('emancipe', 'eleve', 'Élève émancipé', COL_F('emancipe'), 'bool', 'emancip - jugement|copie|justificatif|piece', { z: 'eleve', aff: 'eleve', siOui: true, prot: 'familiales' }),
  F('residence', 'eleve', 'Réside principalement chez', COL_F('residence'), 'texte', 'reside|habite principalement|vit principalement|residence principale|domicile principal - adresse', { aff: 'familles', prot: 'familiales' }),
  // alpha 0.73.3 : pièces et suivis familiaux, reliés pour être protégés (aucun écran ne les affiche)
  F('jugement', 'eleve', 'Jugement (divorce, garde, émancipation…)', COL_F('jugement'), 'fichier', 'jugement', { mult: true, prot: 'familiales' }),
  F('livretFamille', 'eleve', 'Livret de famille', COL_F('livret_famille'), 'fichier', 'livret de famille|livret', { prot: 'familiales' }),
  F('pieceIdentite', 'eleve', 'Pièce d’identité', COL_F('piece_identite'), 'fichier', 'identite|cni=|passeport|titre de sejour - prenom|nom=', { prot: 'familiales' }),
  F('ase', 'eleve', 'Aide sociale à l’enfance (ASE)', COL_F('ase'), 'texte', 'aide sociale a l enfance|ase=', { mult: true, prot: 'familiales' }),
  F('classe', 'scolarite', 'Classe d’inscription', COL.classe, 'texte', 'classe - frequentee|origine|etait|precedente|derniere|actuelle|ancienne|encadree|europeenne|conseil', { b: 'inscri:2 souhait:2 rentree:2 entree:1', compl: 'filiere|formation' }),
  F('inscription', 'scolarite', 'Inscription ou réinscription', COL.inscription, 'inscription', 'reinscription|deja inscrit|etait il deja|nouvel eleve|premiere inscription|inscription ou - classe|section|licence|frais|droit|aviron'),
  F('regime', 'scolarite', 'Régime', COL.regime, 'texte', 'regime - alimentaire|repas|allerg', { mult: true }),
  F('enFrance', 'scolarite', 'Établissement d’origine en France ?', COL.enFrance, 'bool', 'en france + etablissement|origine|scolar', { aff: 'scolarite', court: 'Établissement d’origine en France' }),
  F('etabOrigine', 'scolarite', 'Établissement d’origine', COL.etabOrigine, 'texte', 'etablissement|college|ecole - medecin|banc|assurance|image|autoris|reglement|charte|sortie|exterieur|de l etablissement|par l etablissement|instance', { b: 'origine:3 precedent:2 scolarise:2 frequent:2 etait:2' }),
  F('etabOrigine2', 'scolarite', 'Établissement d’origine (autre champ)', COL.etabOrigine2, 'texte', ''),
  F('classeOrigine', 'scolarite', 'Classe fréquentée l’an dernier', COL.classeOrigine, 'texte', 'classe + frequentee|origine|etait|precedente|derniere|actuelle|annee derniere|scolarise', { mult: true, apres: 'etabOrigine' }),
  F('diplome', 'scolarite', 'Diplôme obtenu', COL.diplome, 'texte', 'diplome'),
  F('lv', 'scolarite', 'Langue vivante', COL.lv, 'texte', 'langue - maternelle|parlee|a la maison', { b: 'vivante:2', mult: true }),
  F('options', 'scolarite', 'Options', COL.options, 'texte', 'option - reglement|atteste|certificat|europeenne'),
  F('europeenne', 'scolarite', 'Section européenne', COL_F('europeenne'), 'bool', 'section europeenne|section euro=', { aff: 'scolarite', siOui: true }),
  F('bourse', 'scolarite', 'Demande de bourse', COL.bourse, 'bool', 'bourse', { b: 'demande:2 souhait:2 depos:2 faire:1 etait:-3', aff: 'scolarite' }),
  F('boursierAvant', 'scolarite', 'Boursier l’année précédente', COL_F('boursier_avant'), 'bool', 'boursier + etait|derniere|precedente|deja|actuellement', { aff: 'scolarite' }),
  F('alesa', 'scolarite', 'Adhésion à l’association des élèves', COL.alesa, 'bool', 'alesa|association des eleves|foyer socio|maison des lyceens', { aff: 'vie' }),
  F('labels', 'scolarite', 'Étiquettes du dossier', COL.labels, 'texte', 'a label names|etiquette'),
  F('dossier', 'scolarite', 'Numéro de dossier', COL.dossier, 'texte', 'dossier number|numero de dossier'),
  ...[1, 2, 3].flatMap(n => [...RESP_FORM.map(([k, l, t, m, o = {}]) => F(`r${n}_${k}`, `resp${n}`, `${l}`, RESP(n)[k] || COL_F(`r${n}_${k}`), t, m, { z: 'resp', n, ...o, dep: n === 1 ? o.dep : undefined })),
    F(`r${n}_instances`, `resp${n}`, 'Candidature aux instances', COL_INSTANCES(n), 'texte', 'instance|representant des parents', { z: 'resp', n, aff: 'resp' })]),
  // besoins particuliers (décision du 3 décembre 2026) : famille « besoins », règle de colonnes R_('Besoins_particuliers')
  F('pap', 'sante', 'PAP', COL.pap, 'bool', 'pap=|plan d accompagnement personnalise - debut|depuis|date', { val: 'PAP', prot: 'besoins' }),
  F('papDebut', 'sante', 'Début du PAP', COL.papDebut, 'date', 'pap=|plan d accompagnement personnalise + debut|depuis|date', { prot: 'besoins' }),
  F('papDoc', 'sante', 'Document du PAP', COL_F('pap_doc'), 'fichier', 'pap=|plan d accompagnement personnalise - debut|depuis|date', { prot: 'besoins' }),
  F('pai', 'sante', 'PAI', COL.pai, 'bool', 'pai=|projet d accueil individualise|plan d accueil', { val: 'PAI', prot: 'besoins' }),
  F('pps', 'sante', 'PPS', COL.pps, 'bool', 'pps=|projet personnalise de scolarisation - debut|depuis|date', { val: 'PPS', prot: 'besoins' }),
  F('ppsDebut', 'sante', 'Début du PPS', COL.ppsDebut, 'date', 'pps=|projet personnalise + debut|depuis|date', { prot: 'besoins' }),
  F('amenagement', 'sante', 'Aménagement d’épreuve déjà accordé', COL.amenagement, 'bool', 'amenagement + epreuve|examen', { prot: 'besoins' }),
  F('amenagementDoc', 'sante', 'Document de l’aménagement d’épreuve', COL_F('amenagement_doc'), 'fichier', 'amenagement + epreuve|examen', { prot: 'besoins' }),
  F('sante_antecedents', 'sante', 'Antécédents médicaux', COL_SANTE.antecedents, 'texte', 'antecedent', { prot: 'medicales' }),
  F('sante_allergies', 'sante', 'Allergies', COL_SANTE.allergies, 'texte', 'allergi', { prot: 'medicales' }),
  F('sante_traitementOui', 'sante', 'Traitement en cours', COL_SANTE.traitementOui, 'bool', 'traitement - indiquez|quel|lequel|precisez|detail|nom du|medecin', { b: 'prend:2 suit:1', prot: 'medicales' }),
  F('sante_traitement', 'sante', 'Traitement (détail)', COL_SANTE.traitement, 'texte', 'traitement + indiquez|quel|lequel|precisez|detail', { prot: 'medicales' }),
  F('sante_vaccins', 'sante', 'Carnet de vaccination', COL_SANTE.vaccins, 'fichier', 'vaccin', { prot: 'medicales' }),
  F('sante_ppsDoc', 'sante', 'Document du PPS', COLS_MEDICALES[5], 'fichier', 'pps=|projet personnalise de scolarisation - debut|depuis|date', { prot: 'medicales' }),
  F('medecin', 'sante', 'Médecin traitant', COL_F('medecin'), 'texte', 'medecin + traitant|nom|famille - adresse|telephone|tel=|regulateur|samu|certificat', { prot: 'medicales', aff: 'sante' }),
  F('medecinTel', 'sante', 'Téléphone du médecin', COL_F('medecin_tel'), 'texte', 'medecin + telephone|tel=|portable', { prot: 'medicales', aff: 'sante' }),
  F('medecinAdresse', 'sante', 'Adresse du médecin', COL_F('medecin_adresse'), 'adresse', 'medecin + adresse', { prot: 'medicales', aff: 'sante' }),
  F('inaptitudeEps', 'sante', 'Inaptitude à l’EPS', COL_F('inaptitude_eps'), 'bool', 'inaptitude|dispense + eps=|sport|education physique - certificat', { prot: 'medicales', aff: 'sante' }),
  F('urgence', 'sante', 'Fiche d’urgence', COL_F('fiche_urgence'), 'fichier', 'fiche d urgence|fiche urgence|fiche de liaison', { prot: 'medicales', aff: 'sante' }),
  F('modePaiement', 'intendance', 'Mode de paiement (prélèvement ou facture)', COL.modePaiement, 'texte', 'mode de paiement|mode de reglement|prelevement|paiement - engage|destinataire|regler les factures', { b: 'mode:2', fichier: { true: 'Prélevé', false: 'Facturé' } }),
  F('payeur', 'intendance', 'Destinataire des factures', COL_F('payeur'), 'texte', 'destinataire + facture|paiement|reglement|frais|pension', { aff: 'familles' }),
  F('rib_fichier', 'intendance', 'RIB ou mandat de prélèvement', COLS_BANCAIRES[4], 'fichier', 'rib=|releve d identite bancaire|mandat|autorisation de prelevement', { prot: 'bancaires' }),
  F('rib_titulaire', 'intendance', 'Titulaire du compte', COLS_BANCAIRES[0], 'texte', 'titulaire', { prot: 'bancaires' }),
  F('rib_iban', 'intendance', 'IBAN', COLS_BANCAIRES[1], 'texte', 'iban - 2eme|second|deuxieme|2 eme', { prot: 'bancaires' }),
  F('rib_bic', 'intendance', 'BIC', COLS_BANCAIRES[2], 'texte', 'bic=|swift - 2eme|second|deuxieme|2 eme', { prot: 'bancaires' }),
  F('rib_banque', 'intendance', 'Banque', COLS_BANCAIRES[3], 'texte', 'nom de la banque|domiciliation|etablissement bancaire|banque= - 2eme|second|deuxieme|2 eme', { prot: 'bancaires' }),
  // P56 : chaque autorisation de départ est citée par sa clé ; son identifiant dans la correspondance enregistrée (« aut0 » … « aut10 ») vient de cleFormAut
  ...[['presentMatin', 'present|presence + matin|8h|8 h'], ['presentSoir', 'present|presence + soir|17h|17 h'], ['sortieSansCours', 'sortir|sortie|quitter + pas cours|n a pas cours|sans cours|absence de cours|heures libres|permanence|pas de cours'],
    ['repasMercredi', 'repas|dejeuner|cantine + mercredi'], ['sortieMercredi', 'sortir|quitter|sortie + mercredi - jeudi|repas'], ['departMercredi', 'mercredi + jeudi'], ['majeurInterlocuteur', 'majeur'],
    ['associations', 'activite|sortie + association|exterieur|organisee|pedagogique - mercredi|pas cours'],
    ['photos', 'photo - identite|promotion|image', { b: 'scolaire:2' }], ['image', 'image|promotionnel', { b: 'utilisation:1 diffusion:1 droit:1' }], ['voix', 'voix|enregistrement sonore|audio']]
    .map(([cle, m, o = {}]) => F(cleFormAut(cle), 'viesco', LIBELLES_AUT_NEUTRES[cle], colAut(cle), 'bool', m, o)),
  F('reglement', 'viesco', 'Règlement intérieur accepté', COL_F('reglement'), 'bool', 'reglement interieur|charte informatique|charte de l etablissement', { aff: 'vie' }),
  F('assoSportive', 'viesco', 'Adhésion à l’association sportive', COL_F('asso_sportive'), 'bool', 'association sportive|unss=', { aff: 'vie' }),
  F('map_candidat', 'secretariat', 'Candidature au poste de maître au pair', COL_MAP.candidat, 'bool', 'maitre au pair - lettre|motivation', { b: 'candidature:2' }),
  F('map_lettre', 'secretariat', 'Lettre de motivation (maître au pair)', COL_MAP.lettre, 'fichier', 'lettre|motivation + maitre au pair|poste'),
  F('assurance', 'secretariat', 'Attestation d’assurance', COL_F('assurance'), 'fichier', 'assurance - maladie|sociale|vitale|mutuelle', { aff: 'scolarite' }),
];
const FACULTATIVES_FORM = new Set(['modePaiement']);
// Autorisations ajoutées (alpha 0.71) : nom interne _aut_<id> ; informations ajoutées : _info_<id>
const internAut = id => `_aut_${id}`, internInfo = id => `_info_${id}`;
// Autorisations de départ et « véhiculé » : leur nom se change ici (P.noms), il est écrit dans le document et non dans le code
const renommable = cle => /^aut\d+$/.test(cle) || cle === 'vehicule';
function infosFormulaire(P = S.formulaire) {
  const p = P || {}, noms = p.noms || {};
  return [...INFOS_BASE.map(i => (noms[i.cle] && renommable(i.cle) ? { ...i, libelle: noms[i.cle], renomme: true } : i)),
    ...(p.autres || []).map(a => ({ cle: `autre_${a.id}`, groupe: 'viesco', libelle: a.libelle || 'Autorisation', interne: internAut(a.id), type: 'bool', m: '', ajoutee: 'aut', id: a.id })),
    ...(p.libres || []).map(x => ({ cle: `libre_${x.id}`, groupe: 'libres', libelle: x.libelle || 'Information', interne: internInfo(x.id), type: x.type || 'texte', m: '', ajoutee: 'info', id: x.id, prot: protLibre(x, p) }))];
}
// Famille protégée d'une information ajoutée (alpha 0.73.3) : celle de sa question dans les colonnes protégées (S._famCols, posé par majProtectionsForm),
// à défaut « médicales » pour le groupe santé. Elle suit alors les mêmes filtres que les informations reliées : fiche, tableaux, courriers, trace
const protLibre = (x, P = S.formulaire) => ((((P || {}).liens || {})[`libre_${x.id}`] || {}).cols || []).map(c => (S._famCols || new Map()).get(c)).find(Boolean) || (x.groupe === 'sante' ? 'medicales' : undefined);
// Familles protégées qui peuvent devenir une colonne de tableau de travail ou un champ de courrier : les besoins particuliers et la situation familiale,
// proposés avec leur famille (prot) et donc seulement aux profils qui la lisent (décisions du 3 décembre 2026) ; la santé et la banque jamais
const PROT_PARTAGEABLES = new Set(['besoins', 'familiales']), partageable = i => !i.prot || PROT_PARTAGEABLES.has(i.prot);
// noms : autorisations renommées ; ignorees : questions écartées de la liste « non utilisées » ; sansProtection : colonnes qu'on ne veut plus protéger
const parFamille = () => Object.fromEntries(CLES_PROT.map(k => [k, []]));   // une liste de colonnes par famille protégée (medicales, bancaires, besoins, familiales)
const profilVide = () => ({ version: 1, liens: {}, valeurs: {}, autres: [], libres: [], protegees: parFamille(), noms: {}, ignorees: [], sansProtection: parFamille() });
// Une correspondance relue de Parametres_generaux (table modifiable hors du widget) ou d'un fichier importé (prévu pour circuler entre
// établissements) est ramenée à ce que cet écran enregistre lui-même : identifiants des autorisations et des informations ajoutées sans
// caractère spécial (ils deviennent des noms internes, des attributs HTML, des colonnes de tableaux de travail), liens limités aux
// informations connues, modes, champs et onglets pris dans leurs listes, noms de colonnes de Grist, textes forcés en chaînes.
// Fonction pure. Rend null si rien n'est enregistré (null, undefined) ou si ce n'est pas un objet : « aucune correspondance », comme avant.
const RE_ID_FORM = /^[A-Za-z0-9_-]{1,40}$/, RE_COL_FORM = /^[\p{L}\p{N}_]{1,1000}$/u, LONG_FORM = 2000;
const MODES_LIEN = new Set(['col', 'premiere', 'assembler', 'rempli', 'contient', 'deposant', 'fixe', 'aucune']), MODES_A_COLS = new Set(['col', 'premiere', 'assembler', 'rempli', 'contient']);
const CHAMPS_DEPOSANT = new Set(['civilite', 'nom', 'prenom', 'email']), ONGLETS_LIBRES = new Set(['eleve', 'familles', 'scolarite', 'vie', 'sante']);
function nettoyerCorrespondance(f) {
  const objet = v => !!v && typeof v === 'object' && !Array.isArray(v);
  if (!objet(f)) return null;
  const chaine = v => (typeof v === 'string' ? v : typeof v === 'number' && Number.isFinite(v) ? String(v) : '').slice(0, LONG_FORM);
  const colonnes = v => (Array.isArray(v) ? v.filter(c => typeof c === 'string' && RE_COL_FORM.test(c)) : []);
  // un identifiant non conforme (ou en double) écarte l'entrée : le widget ne fabrique que des identifiants de lettres et de chiffres
  const ajoutees = (L, forme) => { const vus = new Set(); return (Array.isArray(L) ? L : []).filter(a => objet(a) && typeof a.id === 'string' && RE_ID_FORM.test(a.id) && !vus.has(a.id) && vus.add(a.id)).map(forme); };
  const P = profilVide();
  if (Number.isFinite(f.version)) P.version = f.version;
  P.autres = ajoutees(f.autres, a => ({ id: a.id, libelle: chaine(a.libelle), risque: a.risque === 'Oui' ? 'Oui' : 'Non', categorie: a.categorie === 'image' ? 'image' : 'sorties',
    ...(typeof a.court === 'string' && a.court ? { court: chaine(a.court) } : {}), ...(a.propose === true ? { propose: true } : {}) }));
  P.libres = ajoutees(f.libres, x => ({ id: x.id, libelle: chaine(x.libelle), groupe: ONGLETS_LIBRES.has(x.groupe) ? x.groupe : 'eleve',
    ...(typeof x.type === 'string' && Object.prototype.hasOwnProperty.call(TYPES_FORM, x.type) ? { type: x.type } : {}) }));
  const cles = new Set([...INFOS_BASE.map(i => i.cle), ...P.autres.map(a => `autre_${a.id}`), ...P.libres.map(x => `libre_${x.id}`)]);
  const liens = objet(f.liens) ? f.liens : {}, valeurs = objet(f.valeurs) ? f.valeurs : {}, noms = objet(f.noms) ? f.noms : {};
  Object.keys(liens).forEach(cle => { const l = liens[cle];
    if (!cles.has(cle) || !objet(l) || !MODES_LIEN.has(l.mode)) return;   // lien d'une information inconnue ou mode inconnu : lecture automatique
    const L = { mode: l.mode };
    if (Array.isArray(l.cols) || MODES_A_COLS.has(l.mode)) L.cols = colonnes(l.cols);
    if (CHAMPS_DEPOSANT.has(l.champ)) L.champ = l.champ; else if (l.mode === 'deposant') return;
    if (typeof l.valeur === 'boolean') L.valeur = l.valeur; else if (typeof l.valeur === 'string' || typeof l.valeur === 'number') L.valeur = chaine(l.valeur);
    if (typeof l.sep === 'string') L.sep = l.sep.slice(0, 20);
    if (typeof l.texte === 'string') L.texte = chaine(l.texte);
    if (l.propose === true) L.propose = true;
    P.liens[cle] = L; });
  // traductions des réponses : la réponse lue (clé libre) → Oui / Non (booléen) ou un texte
  Object.keys(valeurs).forEach(cle => { if (!cles.has(cle) || !objet(valeurs[cle])) return;
    P.valeurs[cle] = Object.fromEntries(Object.entries(valeurs[cle]).filter(([, v]) => typeof v === 'boolean' || typeof v === 'string' || (typeof v === 'number' && Number.isFinite(v))).map(([k, v]) => [k, typeof v === 'boolean' ? v : chaine(v)])); });
  Object.keys(noms).forEach(k => { if (renommable(k) && typeof noms[k] === 'string') P.noms[k] = chaine(noms[k]); });
  ['protegees', 'sansProtection'].forEach(n => CLES_PROT.forEach(k => { P[n][k] = colonnes(objet(f[n]) ? f[n][k] : null); }));
  // liste calculée à l'enregistrement (gardée pour les comptes qui ne reçoivent pas ces colonnes) et « aucune question de ce type » confirmé ;
  // une correspondance enregistrée avant l'alpha 0.73.3 n'a pas de liste calculée pour les deux nouvelles familles : elle s'écrit au prochain enregistrement
  if (objet(f.protegeesCalc)) P.protegeesCalc = Object.fromEntries(CLES_PROT.filter(k => Array.isArray(f.protegeesCalc[k])).map(k => [k, colonnes(f.protegeesCalc[k])]));
  if (objet(f.sansQuestions)) { const q = CLES_PROT.filter(k => f.sansQuestions[k] === true); if (q.length) P.sansQuestions = Object.fromEntries(q.map(k => [k, true])); }
  P.ignorees = colonnes(f.ignorees);
  if (typeof f.modifie === 'string' && f.modifie.length <= 40 && !isNaN(new Date(f.modifie))) P.modifie = f.modifie;
  if ((typeof f.demarche === 'string' || typeof f.demarche === 'number') && /^\d{1,12}$/.test(String(f.demarche))) P.demarche = String(f.demarche);
  return P;
}

// ----- Questions du formulaire : libellé, type, ordre, zone (élève, responsable n) et nature des réponses -----
const normF = s => ` ${norm(s).replace(/[^a-z0-9]+/g, ' ').trim()} `;
const vraiFaux = v => v === true || v === false || v === 0 || v === 1;
const EXT_FICHIER = /\.(pdf|jpe?g|png|gif|heic|webp|docx?|odt|xlsx?|ods|txt|zip)\b/i;
function natureColonne(type, valeurs) {
  if (/^Bool/.test(type || '')) return 'bool';
  if (/^Date/.test(type || '')) return 'date';
  const L = valeurs.filter(v => !vide(v)); if (!L.length) return 'texte';
  if (L.every(v => vraiFaux(v) || /^(oui|non|true|false)$/i.test(String(v).trim()))) return 'bool';
  if (L.filter(v => typeof v === 'string' && EXT_FICHIER.test(v)).length >= L.length / 2) return 'fichier';
  if (L.filter(v => typeof v === 'string' && /^\{"address"/.test(v.trim())).length >= L.length / 2) return 'adresse';
  return 'texte';
}
const TECHNIQUES = new Set(['id', 'manualSort', 'champ_id', 'dossier_id']);
// Structure de la table source (_grist_Tables_column) : toutes ses colonnes, même celles que le widget ne reçoit pas (masquées dans sa vue, ajoutées
// par la synchronisation après l'installation : Grist ne les met que dans les vues de type tableau). Grist la donne à tout compte, mais vide (colId et
// parentId effacés) chaque colonne que le compte ne peut pas lire (grist-core 1.7.23 : ActiveDoc.fetchQuery, puis GranularAccess.ts, CensorshipInfo) :
// ces colonnes-là sont seulement comptées (« fermees »).
async function chargerStructureSource() {
  let st = null;
  try {
    const T = enLignes(await grist.docApi.fetchTable('_grist_Tables')), t = T.find(x => x.tableId === tableDS()), C = enLignes(await grist.docApi.fetchTable('_grist_Tables_column'));
    if (t) st = { table: tableDS(), cols: C.filter(c => c.parentId === t.id && c.colId && !TECHNIQUES.has(c.colId) && !String(c.colId).startsWith('gristHelper')),
      fermees: C.filter(c => !c.colId && !c.parentId).length };
  } catch (e) { st = null; }
  S.structureSource = st; return st;
}
const structureSource = () => (S.structureSource && S.structureSource.table === tableDS() ? S.structureSource : null);
// Colonnes connues de la table source : celles que reçoit le widget, plus celles de sa structure
const colonnesConnues = () => [...new Set([...Object.keys((S.source || [])[0] || {}), ...((structureSource() || {}).cols || []).map(c => c.colId)])];
async function chargerColonnesForm(forcer = false) {
  if (S.formCols && !forcer && S.formColsSource === S.source) return S.formCols;
  const dispo = Object.keys((S.source || [])[0] || {}).filter(c => !TECHNIQUES.has(c) && !c.startsWith('gristHelper'));
  const st = await chargerStructureSource(), meta = st ? st.cols : null;
  const M = new Map((meta || []).map(c => [c.colId, c]));
  const libelleDe = c => (M.get(c) && String(M.get(c).label || '').trim()) || c.replace(/_/g, ' ');
  const L = dispo.map((c, i) => { const m = M.get(c), vals = (S.source || []).slice(0, 400).map(r => r[c]);
    return { id: c, label: libelleDe(c), type: m ? m.type : '', pos: m && m.parentPos != null ? Number(m.parentPos) : i, nature: natureColonne(m ? m.type : '', vals),
      exemple: (() => { const v = vals.find(x => !vide(x) && x !== false); return v === undefined ? '' : v; })(), n: (S.source || []).filter(r => !vide(r[c]) && r[c] !== false).length }; })
    .sort((a, b) => a.pos - b.pos);
  L.forEach((c, i) => { c.rang = i + 1; c.norm = normF(c.label); });
  // un même libellé répété : son numéro d'ordre le distingue dans les listes
  const vus = new Map(); L.forEach(c => { const k = c.norm, n = (vus.get(k) || 0) + 1; vus.set(k, n); c.occ = n; }); L.forEach(c => { c.repete = vus.get(c.norm) > 1; });
  zonesForm(L);
  S.formCols = L; S.formColsSource = S.source; S.formMeta = !!meta;
  return L;
}
// Zones : les questions qui suivent « lien de parenté / de responsabilité » forment la partie d'un responsable ; un numéro écrit
// dans la question (« n°2 », « 2ème responsable ») l'emporte ; avant le premier responsable : la partie de l'élève.
const RE_ANCRE = / lien (de |avec )?(parente|responsabilite|filiation)| lien avec l eleve| qualite du responsable| vous etes (le |la )?(pere|mere|responsable)/;
const RE_NUM_RESP = /(responsable|representant|referent|parent|tuteur)[a-z ]{0,20}? (n )?(1|2|3) |(premier|1er|deuxieme|second|2eme|2e|troisieme|3eme) (responsable|representant|parent)/;
function numeroResp(n) { const m = RE_NUM_RESP.exec(n); if (!m) return 0; if (m[3]) return Number(m[3]); return /premier|1er/.test(m[4]) ? 1 : /troisi|3/.test(m[4]) ? 3 : 2; }
function zonesForm(L) {
  const ancres = L.filter(c => RE_ANCRE.test(c.norm)).map(c => c.pos);
  const debut = ancres.length ? ancres[0] : Infinity;
  const fin = k => (k + 1 < ancres.length ? ancres[k + 1] : ancres[k] + (ancres.length > 1 ? ancres[k] - ancres[k - 1] : 22));
  L.forEach(c => {
    const nx = numeroResp(c.norm);
    if (nx) { c.zone = 'resp'; c.n = nx; return; }
    const k = ancres.findIndex((a, j) => c.pos >= a && c.pos < fin(j));
    if (k >= 0 && k < 3) { c.zone = 'resp'; c.n = k + 1; return; }
    c.zone = c.pos < debut ? 'eleve' : 'autre'; c.n = 0;
  });
}
const zoneLib = c => (c.zone === 'resp' ? `Responsable ${c.n}` : c.zone === 'eleve' ? 'Élève' : 'Autres questions');

// ----- Propositions : la question qui ressemble le plus à l'information -----
function regleMots(m) {
  const [pos, neg] = String(m || '').split(' - ');
  return { groupes: (pos || '').split(' + ').map(g => g.split('|').map(x => x.trim()).filter(Boolean)).filter(g => g.length), exclus: (neg || '').split('|').map(x => x.trim()).filter(Boolean) };
}
const contientMot = (n, a) => (a.endsWith('=') ? n.includes(` ${a.slice(0, -1)} `) : n.includes(` ${a}`));
function scoreQuestion(info, c) {
  const R = info._regle || (info._regle = regleMots(info.m));
  if (!R.groupes.length) return 0;
  if (R.exclus.some(a => contientMot(c.norm, a))) return 0;
  if (!R.groupes.every(g => g.some(a => contientMot(c.norm, a)))) return 0;
  let s = 3 * R.groupes.length;
  String(info.b || '').split(' ').filter(Boolean).forEach(x => { const [mot, p] = x.split(':'); if (contientMot(c.norm, mot)) s += Number(p) || 0; });
  // nature des réponses : une information oui/non ne lit pas une adresse, un texte ne lit pas une case à cocher
  if (info.type === 'bool') { if (!['bool', 'fichier', 'texte'].includes(c.nature)) return 0; if (c.nature === 'bool') s += 1; }
  else if (info.type === 'fichier') { if (c.nature !== 'fichier' && !(c.nature === 'texte' && !c.n)) return 0; }   // question sans réponse : sa nature est inconnue
  else if (info.type === 'date') { if (c.nature === 'bool' || c.nature === 'fichier') return 0; if (c.nature === 'date') s += 1; }
  else if ((c.nature === 'bool' && info.type !== 'inscription') || (c.nature === 'fichier' && !info.fichier)) return 0;
  // zone
  if (info.z === 'resp') { if (c.zone !== 'resp' || c.n !== info.n) return 0; }
  else if (info.z === 'eleve') { if (c.zone === 'resp') s -= 8; else if (c.zone === 'eleve') s += 3; }
  else if (info.groupe !== 'intendance' && c.zone === 'resp' && !['viesco', 'sante'].includes(info.groupe)) s -= 4;
  if (c.n === 0 && c.repete && c.occ > 1 && info.z === 'eleve') s -= 1;   // libellé répété : la première occurrence est la plus probable
  return s - c.label.length / 400;
}
function proposerInfo(info, cols, pris) {
  if (!info.m) return null;
  const partage = info.type === 'fichier' || info.type === 'bool';   // une pièce jointe ou une case peut servir à plusieurs informations (mandat → mode de paiement et RIB)
  const cand = cols.map(c => ({ c, s: scoreQuestion(info, c) })).filter(x => x.s > 0 && (partage || !pris.has(x.c.id))).sort((a, b) => b.s - a.s || a.c.pos - b.c.pos);
  let lien = null;
  if (cand.length) {
    const best = cand[0].c;
    if (info.type !== 'fichier' && best.nature === 'fichier') lien = { mode: 'rempli', cols: [best.id] };
    else if (info.mult) lien = { mode: 'premiere', cols: cand.filter(x => x.s >= cand[0].s - 1 && x.c.zone === best.zone && x.c.nature === best.nature).map(x => x.c).sort((a, b) => a.pos - b.pos).map(c => c.id) };
    else lien = { mode: 'col', cols: [best.id] };
    if (info.repli) { const r = cand.find(x => x.c.id !== best.id && x.c.zone === best.zone && x.c.n === best.n && contientMot(x.c.norm, info.repli)); if (r && lien.mode === 'col') lien = { mode: 'premiere', cols: [best.id, r.c.id] }; }
    if (info.compl && lien.mode !== 'rempli') { const cc = cols.filter(c => c.nature === 'texte' && c.zone !== 'resp' && info.compl.split('|').some(a => contientMot(c.norm, a)) && !lien.cols.includes(c.id));
      if (cc.length) lien = { mode: 'premiere', cols: [...cc.map(c => c.id), ...lien.cols] }; }
    if (info.apres && pris.ref && pris.ref[info.apres]) { const ref = cols.find(c => c.id === pris.ref[info.apres]); const voisin = ref && cols.find(c => c.pos > ref.pos && c.pos <= ref.pos + 2 && / classe/.test(c.norm) && c.nature === 'texte');
      if (voisin && !lien.cols.includes(voisin.id)) lien = { mode: 'premiere', cols: [...lien.cols, voisin.id] }; }
    if (info.type !== 'bool' && lien.mode === 'rempli' && info.fichier) lien.valeurs = { ...info.fichier };
  }
  // oui / non lu dans une question à choix multiples (« Aménagements : PAP, PPS »)
  if (info.val && (!lien || lien.mode === 'rempli')) {
    const t = normF(info.val), c = cols.find(x => x.nature === 'texte' && (S.source || []).some(r => normF(texteForm(r[x.id])).includes(t)) && !normF(x.label).includes(t));
    if (c) lien = { mode: 'contient', cols: [c.id], texte: info.val };
  }
  // civilité d'un responsable sans question : déduite du lien (Mère → Mme, Père → M)
  if (!lien && info.parLien) { const l = cols.find(c => c.zone === 'resp' && c.n === info.n && RE_ANCRE.test(c.norm)); if (l) lien = { mode: 'col', cols: [l.id] }; }
  if (!lien && info.dep && S.deposantsDispo) lien = { mode: 'deposant', champ: info.dep };
  return lien;
}
// Réponses oui/non qui veulent dire « réinscription » : « déjà inscrit ? Oui » → Réinscription
function valeursProposees(info, lien, cols) {
  if (info.type !== 'inscription' || !lien || !lien.cols) return null;
  const c = cols.find(x => x.id === lien.cols[0]); if (!c || c.nature !== 'bool') return null;
  if (/ deja | etait | reinscri| ancien/.test(c.norm)) return { true: 'Réinscription', false: 'Inscription' };
  if (/ nouvel| premiere inscription/.test(c.norm)) return { true: 'Inscription', false: 'Réinscription' };
  return null;
}
const RE_AUTORISATION = / autoris| consent| j accepte que| droit a l image/;
const RE_MEDICALE = / medec| sante| allergi| traitement| vaccin| gevasco| mdph| handicap| urgence| inaptitude| antecedent| maladie| medical| infirm| samu /;
const RE_BANCAIRE = / iban| bic | rib | bancaire| banque| domiciliation| prelevement| mandat/;
// Alpha 0.73.3 : besoins particuliers, et situation familiale (jugements, aide sociale à l'enfance, tutelle, profession des responsables)
const RE_BESOINS = / pap | pai | pps | plan d accompagnement| projet d accueil| plan d accueil| projet personnalise de scolarisation| amenagement| tiers temps| aesh | besoins? (educatifs )?particuliers| ulis | dys/;
const RE_FAMILIALE = / situation familiale| situation de famille| jugement| divorce| emancip| livret de famille| autorite parentale| garde alternee| residence alternee| aide sociale a l enfance| ase | tutelle| tuteur| tutrice| famille d accueil| placement familial| nom de la structure| socio professionnelle| csp | pcs | profession | professions | reside | residence principale| habite principalement| vit principalement/;
// pièce jointe d'identité ou d'état civil : seule la colonne de pièces jointes est protégée (« prénoms tels qu'indiqués sur la carte d'identité » reste lisible)
const RE_PIECE_FAMILIALE = / identite| cni | passeport| titre de sejour| livret| etat civil| acte de naissance/;
const RE_PROT = { medicales: RE_MEDICALE, bancaires: RE_BANCAIRE, besoins: RE_BESOINS, familiales: RE_FAMILIALE };
// La question (libellé normalisé par normF, nature des réponses) ressemble-t-elle à une donnée de la famille k ?
const ressembleProt = (k, n, nature) => RE_PROT[k].test(n) || (k === 'familiales' && nature === 'fichier' && RE_PIECE_FAMILIALE.test(n));
// Propose une correspondance pour tout ce qui n'est pas encore relié ; rend le nombre de propositions
function proposerFormulaire(P, cols) {
  const R = resoudreFormulaire(P, cols.map(c => c.id)), pris = new Set(), ref = {};
  R.forEach(x => { if (x.lien && x.lien.cols) { x.lien.cols.forEach(c => pris.add(c)); ref[x.cle] = x.lien.cols[0]; } });
  pris.ref = ref; let n = 0;
  R.filter(x => !x.lien && x.etat !== 'absente-choisie').forEach(x => {
    const info = infosFormulaire(P).find(i => i.cle === x.cle), l = info && proposerInfo(info, cols, pris);
    if (!l) return;
    const { valeurs, ...lien } = l; P.liens[x.cle] = { ...lien, propose: true }; n++;
    (lien.cols || []).forEach(c => pris.add(c)); if (lien.cols) ref[x.cle] = lien.cols[0];
    const vp = valeurs || valeursProposees(info, lien, cols); if (vp) P.valeurs[x.cle] = { ...vp, ...(P.valeurs[x.cle] || {}) };
  });
  // autres autorisations : les questions oui/non qui demandent une autorisation et ne sont pas encore reliées
  cols.filter(c => !pris.has(c.id) && c.nature === 'bool' && RE_AUTORISATION.test(c.norm)).forEach(c => {
    const id = `a${Date.now().toString(36)}${n}`; P.autres.push({ id, libelle: libelleCourtAut(c.label), risque: 'Non', categorie: / image| photo| voix| video/.test(c.norm) ? 'image' : 'sorties', propose: true });
    P.liens[`autre_${id}`] = { mode: 'col', cols: [c.id], propose: true }; pris.add(c.id); n++; });
  return n + detecterProtegees(P, cols);
}
// Colonnes protégées : questions de santé, bancaires, de besoins particuliers ou de situation familiale reconnues à leur texte (ajoutées à la liste,
// sauf celles laissées lisibles à dessein) ; une colonne déjà protégée dans une famille n'est pas ajoutée à une autre (ordre PRIORITE_PROT)
function detecterProtegees(P, cols) {
  let n = 0; const ids = cols.map(c => c.id), toutes = colonnesProtegeesToutes(P, ids), deja = new Set(CLES_PROT.flatMap(k => toutes[k]));
  PRIORITE_PROT.forEach(k => { const sauf = new Set(((P.sansProtection || {})[k]) || []);
    cols.filter(c => ressembleProt(k, c.norm, c.nature) && !deja.has(c.id) && !sauf.has(c.id) && !(P.protegees[k] || []).includes(c.id)).forEach(c => { (P.protegees[k] ||= []).push(c.id); deja.add(c.id); n++; }); });
  return n;
}
// Questions de la table source (structure comprise) qui ressemblent à une donnée de la famille k et ne sont protégées nulle part ni laissées lisibles à dessein
function colonnesSensiblesOubliees(k, P = S.formulaire) {
  if (!RE_PROT[k]) return [];
  // nature des questions : celle de l'onglet Formulaire s'il a été ouvert, sinon d'après la structure (pièces jointes) et les réponses reçues
  const nat = new Map((S.formCols || []).map(c => [c.id, c.nature]));
  ((structureSource() || {}).cols || []).filter(c => !nat.has(c.colId)).forEach(c => nat.set(c.colId, /^Attachments/.test(c.type || '') ? 'fichier' : natureColonne(c.type || '', (S.source || []).slice(0, 400).map(r => r[c.colId]))));
  const st = structureSource(), L = st ? st.cols.map(c => ({ id: c.colId, label: String(c.label || '').trim() || c.colId.replace(/_/g, ' ') })) : (S.formCols || []).map(c => ({ id: c.id, label: c.label }));
  const toutes = colonnesProtegeesToutes(P), prot = new Set(CLES_PROT.flatMap(x => toutes[x])), sauf = new Set((((P || {}).sansProtection || {})[k]) || []);
  // une question qui ressemble aussi à une famille passée avant (ordre PRIORITE_PROT) n'est signalée que là
  const avant = PRIORITE_PROT.slice(0, PRIORITE_PROT.indexOf(k));
  return L.filter(c => ressembleProt(k, normF(c.label), nat.get(c.id)) && !avant.some(x => ressembleProt(x, normF(c.label), nat.get(c.id))) && !prot.has(c.id) && !sauf.has(c.id));
}
// « Autorisez-vous la diffusion de vos coordonnées… ? » → « La diffusion de vos coordonnées… » ; au-delà de 70 caractères, coupé à un mot
const libelleCourtAut = l => { let t = String(l).replace(/^\s*(.{0,30}?,\s*)?(autorisez[- ]vous|j[’']autorise|je l[’']autorise|j[’']accepte que|acceptez[- ]vous que)\s*/i, '').replace(/\s*\?\s*$/, '').trim();
  if (t.length > 70) t = `${t.slice(0, 70).replace(/\s+\S*$/, '')}…`; return t ? t.charAt(0).toUpperCase() + t.slice(1) : l; };

// ----- Lecture : le lien de chaque information, puis sa valeur pour un dossier -----
const texteForm = v => (Array.isArray(v) ? (v[0] === 'L' ? v.slice(1) : v).join(', ') : v === true ? 'Oui' : v === false ? '' : v == null ? '' : String(v));
const cleValeur = v => (v === true ? 'true' : v === false ? 'false' : v == null ? '' : Array.isArray(v) ? texteForm(v) : String(v).trim());
const formeHabituelle = R => { const b = R.filter(x => INFOS_BASE.some(i => i.cle === x.cle)); return b.filter(x => x.etat === 'trouvée').length >= b.length / 2; };
// P92 : pendant un affichage de l'écran Administration › Formulaire (formulaireHTML : synchrone, rien n'y modifie le réglage), la correspondance
// d'un même réglage avec la même liste de colonnes n'est calculée qu'une fois (elle l'était pour le tableau, pour les familles protégées de chaque
// question, pour la rubrique « Colonnes protégées » et pour le choix d'une question). Hors de cet affichage (_resolusAffichage nul), rien n'est
// gardé : chaque appel calcule, comme avant. Le résultat partagé n'est que lu.
let _resolusAffichage = null;
function resoudreFormulaire(P = S.formulaire, dispo = Object.keys((S.source || [])[0] || {})) {
  const M = _resolusAffichage && _resolusAffichage.P === P ? _resolusAffichage.par : null;
  if (!M) return calculerCorrespondance(P, dispo);
  const cle = dispo.join('\u0000'); let R = M.get(cle);
  if (!R) M.set(cle, R = calculerCorrespondance(P, dispo));
  return R;
}
function calculerCorrespondance(P, dispo) {
  const D = new Set(dispo), A = ANNEE.attendus || {}, C = ANNEE.colonnes || {}, p = P || {};
  // P92 : le motif d'une colonne est préparé une fois par recherche (il l'était pour chaque colonne comparée), et la recherche n'est faite qu'une fois
  const semblables = c => { const m = motifColonne(c); return dispo.filter(x => m.test(x)); };
  const nomCol = v => (typeof v === 'string' ? v : '');   // réglage « annee » relu de Parametres_generaux : un nom de colonne est un texte, sinon il est ignoré
  const R = infosFormulaire(p).map(info => {
    const L = (p.liens || {})[info.cle] || (nomCol(C[info.cle]) ? { mode: 'col', cols: [C[info.cle]] } : null);
    const attendu = nomCol(A[info.cle]) || info.interne;
    const base = { ...info, attendu, defaut: info.interne };
    if (L) {
      if (L.mode === 'aucune') return { ...base, lien: null, choix: L, etat: ESSENTIELLES.has(info.cle) ? 'manquante' : 'absente-choisie' };
      if (L.mode === 'fixe') return { ...base, lien: L, etat: L.propose ? 'proposée' : 'choisie', reel: null };
      if (L.mode === 'deposant') return { ...base, lien: L, etat: L.propose ? 'proposée' : 'choisie', reel: null };
      // toutes ses questions retirées : à relier (essentielle) ou pas dans ce formulaire
      if (!(L.cols || []).length) return { ...base, lien: null, choix: L, etat: ESSENTIELLES.has(info.cle) ? 'manquante' : 'absente-choisie' };
      const cols = (L.cols || []).map(c => { if (D.has(c)) return c; const t = semblables(c); return t.length === 1 ? t[0] : null; });
      if (cols.length && cols.every(Boolean)) return { ...base, lien: { ...L, cols }, etat: L.propose ? 'proposée' : 'choisie', reel: cols[0] };
      return { ...base, lien: null, choix: L, etat: 'introuvable', perdues: (L.cols || []).filter((c, i) => !cols[i]) };
    }
    if (D.has(attendu)) return { ...base, lien: { mode: 'col', cols: [attendu] }, etat: 'trouvée', reel: attendu };
    const c = semblables(attendu);
    if (c.length === 1) return { ...base, lien: { mode: 'col', cols: [c[0]] }, etat: 'détectée', reel: c[0] };
    return { ...base, lien: null, etat: c.length > 1 ? 'ambiguë' : 'manquante', candidats: c };
  });
  // une information facultative, ou absente d'un autre formulaire, n'est pas « manquante » : seules les essentielles le sont
  const habituel = formeHabituelle(R);
  const historique = k => k in COL_DEFAUT || /^aut\d+$/.test(k);   // informations reliées avant l'alpha 0.71 : leur disparition se signale dans le formulaire habituel
  R.forEach(x => { if (x.etat === 'manquante' && !ESSENTIELLES.has(x.cle) && !x.ajoutee && (FACULTATIVES_FORM.has(x.cle) || !habituel || !historique(x.cle))) x.etat = 'absente'; });
  return R;
}
function normaliserForm(type, v) {
  if (type === 'bool') {
    if (typeof v === 'boolean' || v === 0 || v === 1 || v == null) return v;
    const t = norm(texteForm(v)).trim(); if (!t) return null;
    if (/^(oui|yes|true|vrai|x|1)\b/.test(t)) return true; if (/^(non|no|false|faux|0)\b/.test(t)) return false;
    // réponses rédigées des démarches (alpha 0.72) : « Je ne souhaite pas adhérer… » → non, « J'adhère… », « Je souhaite… » → oui
    const u = t.replace(/[’']/g, ' ');
    if (/^(je |j )?(ne |n )(m )?oppose pas/.test(u)) return true;
    if (/^(je |j )?(ne |n )\S+.* pas\b|^(je )?refuse|^pas d|^aucun/.test(u)) return false;
    if (/^(je souhaite|j adhere|j accepte|j autorise|je m engage|je reconnais|j atteste|je certifie|je donne)/.test(u)) return true;
    return v;
  }
  if (type === 'civilite') {
    const t = norm(texteForm(v)).replace(/[^a-z ]/g, ' ').trim(); if (!t) return v;
    if (/^(mme|madame|mlle|mademoiselle|f|feminin|femme|fille|mere|maman|belle mere|grand mere|tante|marraine|tutrice|soeur)\b/.test(t)) return 'Mme';
    if (/^(m|mr|monsieur|masculin|homme|garcon|g|h|pere|papa|beau pere|grand pere|oncle|parrain|tuteur|frere)\b/.test(t)) return 'M';
    return v;
  }
  if (type === 'inscription') {
    if (typeof v !== 'string') return v; const t = norm(v);
    if (/r[ée]?-? ?inscri|deja inscrit|ancien/.test(t)) return 'Réinscription'; if (/inscri|nouvel|premiere/.test(t)) return 'Inscription'; return v;
  }
  return Array.isArray(v) ? texteForm(v) : v;
}
// Questions absentes du dossier reçu (colonnes fermées à ce profil par une règle de Grist) : réponse inconnue, jamais « Non »
const questionsAbsentes = (r, L) => !!L && MODES_A_COLS.has(L.mode) && (L.cols || []).length > 0 && !L.cols.some(c => c in r);
// Réponse brute d'un dossier pour un lien (avant la correspondance des réponses)
function brutForm(r, L) {
  if (questionsAbsentes(r, L)) return null;
  switch (L.mode) {
    case 'col': return r[L.cols[0]];
    case 'premiere': { for (const c of L.cols) { const v = r[c]; if (!vide(v) && v !== false && !(Array.isArray(v) && v.length < 2)) return v; } return L.cols.some(c => r[c] === false) ? false : null; }
    case 'assembler': return L.cols.map(c => texteForm(r[c])).filter(x => x && x.trim()).join(L.sep ?? ' ') || null;
    case 'rempli': return L.cols.some(c => !vide(r[c]) && r[c] !== false && !(Array.isArray(r[c]) && r[c].length < 2));
    case 'contient': { const t = normF(L.texte || ''); return !!t.trim() && L.cols.some(c => normF(texteForm(r[c])).includes(t)); }
    case 'deposant': { const d = (S.deposants || new Map()).get(String(r[S.colDossierReel || COL.dossier])); return d ? d[L.champ] : null; }
    case 'fixe': return L.valeur ?? null;
    default: return null;
  }
}
function valeurForm(r, x, P = S.formulaire) {
  // pas de traduction des réponses (« (vide) » → Non) pour une question refusée : elle reste inconnue (null)
  if (questionsAbsentes(r, x.lien)) return null;
  let v = brutForm(r, x.lien); const VM = ((P || {}).valeurs || {})[x.cle];
  if (VM) { const k = cleValeur(v); if (Object.prototype.hasOwnProperty.call(VM, k)) v = VM[k]; }
  return normaliserForm(x.type, v);
}
// Appliqué à chaque lecture des dossiers : chaque information est recopiée sous son nom interne
function appliquerFormulaire() {
  // quel que soit l'endroit qui a posé S.formulaire (lecture de Parametres_generaux, enregistrement), elle n'est appliquée que nettoyée ; une fois par objet
  if (S.formulaire !== S._formNettoye) S.formulaire = S._formNettoye = nettoyerCorrespondance(S.formulaire);
  const dispo = Object.keys((S.source || [])[0] || {});
  const R = dispo.length ? resoudreFormulaire(S.formulaire, dispo) : [];
  S.colonnesSource = R.map(x => ({ cle: x.cle, libelle: x.libelle, interne: x.interne, defaut: x.defaut, attendu: x.attendu, reel: x.reel || (x.lien && x.lien.cols ? x.lien.cols[0] : null),
    etat: x.etat === 'absente' ? (FACULTATIVES_FORM.has(x.cle) ? 'absente (facultative)' : 'absente') : x.etat === 'absente-choisie' ? 'absente' : x.etat, candidats: x.candidats, groupe: x.groupe }));
  const dos = R.find(x => x.cle === 'dossier'); S.colDossierReel = dos && dos.lien && dos.lien.mode === 'col' ? dos.lien.cols[0] : COL.dossier;
  const VM = (S.formulaire || {}).valeurs || {};
  // seules les informations dont la valeur diffère de la colonne d'origine sont recalculées (le formulaire habituel ne coûte rien)
  S.liensActifs = R.filter(x => x.lien && !(x.lien.mode === 'col' && x.lien.cols[0] === x.interne && !VM[x.cle])).map(x => [x.interne, r => valeurForm(r, x)]);
  S.liensVides = R.filter(x => x.etat === 'absente-choisie').map(x => x.interne);
  S.alias = S.liensActifs;   // compatibilité : « alias » non vide = une correspondance s'applique
  S._presentes = dispo.length ? new Set(S.colonnesSource.filter(c => !ETATS_ABSENTS.has(c.etat)).map(c => c.cle)) : null;
  majLibellesAutorisations();
  majAutorisationsForm(); majProtectionsForm(dispo); majSourcesForm();
}
// P64 : libellés de départ des autorisations. Sans renommage (Administration › Formulaire), les horaires viennent du nom de la question reliée
// quand il les donne (« …a_partir_de_8h00_10h_le_lundi… » → « Présent dès 8h (10h le lundi), même sans cours ») ; sinon le libellé reste sans horaire.
// Le libellé du moment est posé dans AUTORISATIONS, dans le catalogue du formulaire et dans S.colonnesSource (les noms saisis ne sont pas touchés).
function majLibellesAutorisations() {
  const H = {};
  AUTORISATIONS.forEach(a => { const cle = a[2], cf = cleFormAut(cle), c = (S.colonnesSource || []).find(x => x.cle === cf);
    const reel = c && !ETATS_ABSENTS.has(c.etat) && typeof c.reel === 'string' ? c.reel : '';
    H[cle] = horairesAutorisation(cle, reel);
    const lib = libelleAutorisation(cle, reel), avant = a[0];
    if (lib === avant) return;
    a[0] = lib; const info = INFOS_BASE.find(i => i.cle === cf); if (info) info.libelle = lib;
    if (c && c.libelle === avant) c.libelle = lib; });
  HORAIRES_AUT = H;
}
// Libellé court et phrase du récapitulatif des deux présences (P64) : avec l'heure de la question reliée, sinon sans heure
const heureSeule = h => String(h || '').split(' (')[0];
const COURTS_AUT_HORAIRES = { presentMatin: h => (h ? `Présent dès ${h}` : 'Présent le matin'), presentSoir: h => (h ? `Présent jusqu’à ${h}` : 'Présent le soir') };
const CIBLES_AUT_HORAIRES = { presentMatin: h => (h ? `doivent être présents dès ${h}` : 'doivent être présents le matin'), presentSoir: h => (h ? `doivent rester jusqu’à ${h}` : 'doivent rester jusqu’au soir') };
// Libellé court de départ : AUT_COURTS (module 16), par clé
const courtAutDepart = cle => (COURTS_AUT_HORAIRES[cle] ? COURTS_AUT_HORAIRES[cle](heureSeule(HORAIRES_AUT[cle])) : AUT_COURTS[cle]);
// (AUTS_ENTREES_SORTIES et AUTS_DROIT_IMAGE, rangement des autorisations de départ dans les onglets du récapitulatif : module 16)
// Autorisations : celles du formulaire seulement, plus celles ajoutées ; les autorisations de départ gardent leur nom sauf si on les renomme
let CIBLE_ORIGINE = null;
function majAutorisationsForm() {
  if (typeof AUTS === 'undefined') return;
  const posees = new Set((S.colonnesSource || []).filter(c => /^aut\d+$/.test(c.cle) && !/^absente/.test(c.etat) && c.etat !== 'manquante').map(c => c.interne));
  const tout = !(S.colonnesSource || []).length, noms = (S.formulaire || {}).noms || {};
  CIBLE_ORIGINE ||= { ...CIBLE_AUT };
  const base = AUTORISATIONS.map(([l, c, cle]) => { const nom = String(noms[cleFormAut(cle)] || '').trim(); return { c, long: nom || l, court: nom ? courtAut(nom) : courtAutDepart(cle), cle, renomme: !!nom }; }).filter(a => tout || posees.has(a.c));
  base.forEach(a => { const o0 = CIBLE_ORIGINE[a.c], o = o0 && CIBLES_AUT_HORAIRES[a.cle] ? [o0[0], CIBLES_AUT_HORAIRES[a.cle](heureSeule(HORAIRES_AUT[a.cle]))] : o0;
    if (o) CIBLE_AUT[a.c] = a.renomme ? [o[0], o[0] === 'Oui' ? `ont répondu oui : ${minuscule(a.long)}` : `ont refusé : ${minuscule(a.long)}`] : o; });
  const ajoutees = ((S.formulaire || {}).autres || []).filter(a => !a.propose || ((S.formulaire || {}).liens || {})[`autre_${a.id}`]).map(a => ({ c: internAut(a.id), long: a.libelle || 'Autorisation', court: a.court || courtAut(a.libelle), categorie: a.categorie || 'sorties', ajoutee: true }));
  ajoutees.forEach(a => { const d = ((S.formulaire || {}).autres || []).find(x => internAut(x.id) === a.c); CIBLE_AUT[a.c] = [d.risque || 'Non', d.risque === 'Oui' ? `ont répondu oui : ${minuscule(a.long)}` : `ont refusé : ${minuscule(a.long)}`]; BOOL_COLS.add(a.c); });
  const vehicule = tout || (S.colonnesSource || []).some(c => c.cle === 'vehicule' && !/^absente/.test(c.etat) && c.etat !== 'manquante');
  const nomV = String(noms.vehicule || '').trim();
  AUTS.splice(0, AUTS.length, ...base, ...ajoutees, ...(vehicule ? [{ c: COL.vehicule, long: nomV || 'Élève véhiculé', court: nomV ? courtAut(nomV) : 'Véhiculé' }] : []));
  AUTS_RECAP.splice(0, AUTS_RECAP.length, ...base.filter(a => AUTS_ENTREES_SORTIES.has(a.cle)), ...ajoutees.filter(a => a.categorie !== 'image'));
  AUTS_IMAGE.splice(0, AUTS_IMAGE.length, ...base.filter(a => AUTS_DROIT_IMAGE.has(a.cle)), ...ajoutees.filter(a => a.categorie === 'image'));
}
const courtAut = l => { const t = String(l || '').trim(); return t.length <= 32 ? t : `${t.slice(0, 32).replace(/\s+\S*$/, '')}…`; };
const minuscule = t => (t ? t.charAt(0).toLowerCase() + t.slice(1) : t);
// Colonnes à protéger par les règles de colonnes de Grist : celles des informations protégées (prot : medicales, bancaires, besoins, familiales), plus celles ajoutées.
// Elles se cherchent parmi les colonnes connues de la table (structure comprise), et non parmi celles que reçoit la personne connectée : une colonne masquée
// dans la vue du widget, ou fermée à ce compte, reste dans la liste. Quand la structure n'est pas entière pour ce compte (colonnes fermées, ou pas encore
// lue), la liste calculée à l'enregistrement (protegeesCalc) garde aussi les colonnes qu'il ne voit pas.
// Alpha 0.73.3 : quatre familles (CLES_PROT). Grist n'accepte une colonne que dans une seule règle de colonnes par table : une colonne qui revient dans
// plusieurs familles (information reliée, ajout à la main, liste gardée) ne reste que dans la première selon PRIORITE_PROT (bancaires, médicales, familiales, besoins).
function colonnesProtegeesToutes(P = S.formulaire, dispo = colonnesConnues()) {
  const D = new Set(dispo), R = dispo.length ? resoudreFormulaire(P, dispo) : [], st = structureSource(), entiere = !!st && !st.fermees, prises = new Set(), res = {};
  PRIORITE_PROT.forEach(k => {
    const L = new Set(), sauf = new Set((((P || {}).sansProtection || {})[k]) || []);
    if (!dispo.length) { res[k] = (COLS_DEFAUT_PROT[k] || []).filter(c => !prises.has(c)); res[k].forEach(c => prises.add(c)); return; }
    R.filter(x => x.prot === k && x.lien && x.lien.cols).forEach(x => x.lien.cols.forEach(c => L.add(c)));
    (((P || {}).protegees || {})[k] || []).forEach(c => L.add(c));
    // liste calculée à l'enregistrement (absente pour une famille ajoutée depuis : elle s'écrit au prochain enregistrement de la correspondance)
    const gardees = entiere ? [] : ((((P || {}).protegeesCalc || {})[k]) || []).filter(c => !D.has(c) && !L.has(c));
    res[k] = [...[...L].filter(c => D.has(c)), ...gardees].filter(c => !sauf.has(c) && !prises.has(c));
    res[k].forEach(c => prises.add(c));
  });
  return res;
}
const colonnesProtegees = (k, P = S.formulaire, dispo = colonnesConnues()) => colonnesProtegeesToutes(P, dispo)[k] || [];
function majProtectionsForm(dispo) {
  if (!dispo.length && !colonnesConnues().length) return;
  const D = colonnesConnues(), T = colonnesProtegeesToutes(S.formulaire, D);
  REGLES.forEach(b => { if (!b.protege) return; const L = T[b.protege] || colonnesProtegees(b.protege, S.formulaire, D); b.colonnes = L.length ? L : null; b.vide = !L.length; });
  S._famCols = new Map(); CLES_PROT.forEach(k => (T[k] || []).forEach(c => S._famCols.set(c, k)));
}
// Déposant du dossier (table « _demandeurs » de la synchronisation) : civilité, nom, prénom, courriel
async function chargerDeposants() {
  try { const t = enLignes(await grist.docApi.fetchTable(tableDS('demandeurs')));
    S.deposants = new Map(t.map(r => [String(r.dossier_number), { civilite: r.civilite, nom: r.nom, prenom: r.prenom, email: r.email || r.usager_email }])); S.deposantsDispo = true; }
  catch (e) { S.deposants = new Map(); S.deposantsDispo = false; }
}
const utiliseDeposant = P => Object.values((P || {}).liens || {}).some(l => l && l.mode === 'deposant');

// ----- Écran Administration › Formulaire (simplifié en alpha 0.72) -----
// Trois étapes en tête (les essentielles, les propositions à valider, enregistrer) ; chaque ligne : la question reliée, « ✓ Valider »
// pour une proposition, ✕ pour retirer ; les autres façons de lire une information restent à un clic (« autre façon… »).
const MODES_FORM = [['auto', 'Automatique (nom de la colonne)'], ['col', 'Une question'], ['premiere', 'La première réponse donnée parmi plusieurs questions'], ['assembler', 'Plusieurs questions mises bout à bout'],
  ['rempli', 'Oui si une de ces questions est remplie'], ['contient', 'Oui si la réponse contient un mot'], ['deposant', 'Le déposant du dossier'], ['fixe', 'La même valeur pour tous les dossiers'], ['aucune', 'Pas dans ce formulaire']];
const MODES_AVANCES = new Set(['premiere', 'assembler', 'rempli', 'contient', 'deposant', 'fixe', 'aucune']);
const ETATS_FORM = { trouvée: ['ok', 'reliée'], détectée: ['ok', 'reliée (renommée)'], choisie: ['ok', 'reliée'], proposée: ['propose', 'proposée : à valider'], introuvable: ['ko', 'question introuvable'],
  manquante: ['ko', 'à relier'], ambiguë: ['propose', 'plusieurs possibles'], absente: ['nr', 'pas dans ce formulaire'], 'absente-choisie': ['nr', 'pas dans ce formulaire'] };
const brouillonForm = () => S.formBrouillon || (S.formBrouillon = { ...profilVide(), ...cloner(S.formulaire || {}) });
function libelleColForm(id) { const c = (S.formCols || []).find(x => x.id === id); if (c) return `${c.label}${c.repete ? ` (n°${c.rang})` : ''}`;
  const m = ((structureSource() || {}).cols || []).find(x => x.colId === id); return m ? `${String(m.label || '').trim() || id} (non reçue par le widget)` : id; }
function apercuForm(v, type) {
  if (v == null || v === '') return '<span class="fm-vide">—</span>';
  if (type === 'bool') return v === true || v === 1 ? 'Oui' : v === false || v === 0 ? 'Non' : `<span class="fm-alerte" title="Réponse non comprise : précise-la dans « Réponses »">${esc(String(v).slice(0, 40))} ?</span>`;
  if (type === 'date') return esc(date(v));
  if (type === 'adresse') return esc((adr(v) || {}).label || String(v).slice(0, 60));
  if (type === 'fichier') return v === false ? '<span class="fm-vide">—</span>' : 'pièce déposée';
  const t = texteForm(v); return esc(t.length > 70 ? `${t.slice(0, 68)}…` : t);
}
const plF = (n, mot, motPl = `${mot}s`) => `${n} ${n > 1 ? motPl : mot}`;
// Écran Formulaire (constat 80) : famille protégée d'une information (la sienne, ou celle d'une de ses questions) et d'une question ;
// ses réponses ne s'affichent qu'à un profil qui lit cette famille, et leur affichage est noté dans le journal des consultations
const LIB_TRACE_PROT = { medicales: 'médicales', bancaires: 'bancaires', besoins: 'besoins particuliers', familiales: 'familiales' };
function famillesColForm(P, ids) { const T = colonnesProtegeesToutes(P, ids), M = new Map(); CLES_PROT.forEach(k => T[k].forEach(c => M.set(c, k))); return M; }
const familleInfoForm = (x, M) => x.prot || ((x.lien && x.lien.cols) || []).map(c => M.get(c)).find(Boolean) || null;
const NON_COMMUNIQUE_HTML = `<span class="fm-vide" title="Réponse protégée : ton profil n’ouvre pas ce groupe de données">${NON_COMMUNIQUE}</span>`;
async function ongletFormulaire() {
  if (!S.deposantsDispo && !S.deposantsEssai) { S.deposantsEssai = true; await chargerDeposants(); }
  await chargerColonnesForm();
  const P = brouillonForm();
  // premier passage sur un formulaire qui n'est pas relié : les propositions sont faites d'elles-mêmes, à vérifier (vue « À vérifier »)
  if (!S.formulaire && !S.formAuto && resoudreFormulaire(P).some(x => ESSENTIELLES.has(x.cle) && ['manquante', 'ambiguë'].includes(x.etat))) {
    S.formAuto = proposerFormulaire(P, S.formCols) || -1;
    if (S.formAuto > 0 && !S.formFiltre) S.formFiltre = 'pb';
  }
  return `<div id="form-zone">${formulaireHTML()}</div>`;
}
const pbForm = x => ['proposée', 'introuvable', 'manquante', 'ambiguë'].includes(x.etat);
const okForm = x => ['trouvée', 'détectée', 'choisie'].includes(x.etat);
// P92 : la correspondance est calculée une fois pour tout l'affichage (voir resoudreFormulaire) ; ce qui est gardé est oublié dès la fin, même en cas d'erreur
function formulaireHTML() {
  const avant = _resolusAffichage; _resolusAffichage = { P: brouillonForm(), par: new Map() };
  try { return formulaireCorpsHTML(); } finally { _resolusAffichage = avant; }
}
function formulaireCorpsHTML() {
  const P = brouillonForm(), cols = S.formCols || [], R = resoudreFormulaire(P, cols.map(c => c.id)), src = S.source || [];
  const i0 = Math.min(Math.max(0, S.formApercu || 0), Math.max(0, src.length - 1)), r0 = src[i0] || {};
  const filtre = S.formFiltre || 'tout', assistant = S.page === 'premiers';
  const ok = R.filter(okForm).length, nbPb = R.filter(pbForm).length, nbProp = R.filter(x => x.etat === 'proposée').length;
  const ess = R.filter(x => ESSENTIELLES.has(x.cle)), essOk = ess.every(x => okForm(x) || x.etat === 'proposée'), essValides = ess.every(okForm);
  const utilisees = new Set(R.flatMap(x => (x.lien && x.lien.cols) || [])), ign = new Set(P.ignorees || []);
  const libres = cols.filter(c => !utilisees.has(c.id) && c.id !== 'dossier_number'), nonVues = libres.filter(c => !ign.has(c.id)), ignorees = libres.filter(c => ign.has(c.id));
  const modif = JSON.stringify(P) !== JSON.stringify({ ...profilVide(), ...(S.formulaire || {}) });
  const famCol = famillesColForm(P, cols.map(c => c.id)), vues = new Set();
  const ligne = x => {
    const L = (P.liens || {})[x.cle], mode = L ? L.mode : 'auto', [cl, lib] = ETATS_FORM[x.etat] || ['nr', x.etat], lien = x.lien, essentielle = ESSENTIELLES.has(x.cle);
    const fam = familleInfoForm(x, famCol), cache = !!fam && !voitProtege(fam);
    const v = lien && !cache ? valeurForm(r0, x, P) : null;
    if (fam && !cache && !vide(v) && v !== false) vues.add(fam);
    const multi = ['premiere', 'assembler', 'rempli', 'contient'].includes(mode), colsL = L && L.cols ? L.cols : lien && lien.cols && mode === 'auto' ? lien.cols : [];
    const avance = MODES_AVANCES.has(mode) || !!(S.formAvance && S.formAvance.has(x.cle));
    const modes = MODES_FORM.filter(([k]) => (k !== 'deposant' || ['texte', 'civilite'].includes(x.type) && (S.deposantsDispo || mode === 'deposant')) && (k !== 'contient' || x.type !== 'date')
      && (k !== 'assembler' || ['texte', 'adresse'].includes(x.type)) && (k !== 'auto' || mode === 'auto' || (!x.ajoutee && !String(x.interne).startsWith('_'))) && (k !== 'aucune' || !essentielle));
    const VM = (P.valeurs || {})[x.cle] || {}, nTrad = Object.keys(VM).length;
    const repVisible = lien && !cache && (['bool', 'civilite', 'inscription'].includes(x.type) || ['rempli', 'contient'].includes(lien.mode) || nTrad);
    const renom = renommable(x.cle) && S.formRenomme === x.cle;
    return `<tr class="fm-ligne fm-${cl}" data-fm-ligne="${esc(x.cle)}">
      <td class="s fm-info">${renom ? `<input type="text" data-fm-nom="${esc(x.cle)}" value="${esc(x.libelle)}" aria-label="Nom affiché dans le widget" style="width:100%">` : `<strong>${esc(x.libelle)}</strong>`}${essentielle ? ' <span class="fm-ess">essentielle</span>' : ''}
        ${renommable(x.cle) && !renom ? `<button type="button" class="lien-bouton fm-renommer" data-fm-renommer="${esc(x.cle)}" title="Changer le nom affiché dans le widget (fiche, récapitulatif de la vie scolaire)">renommer</button>` : ''}
        <small class="fm-etat fm-${cl}">${esc(lib)}</small>${x.prot ? `<small>protégée : ${esc(minuscule(TITRE_PROT[x.prot] || x.prot))}</small>` : ''}</td>
      <td class="s fm-source">${['deposant', 'fixe', 'aucune'].includes(mode) ? '' : `<span class="fm-cols">${colsL.map(c => `<span class="fm-puce" title="${esc(c)}">${esc(libelleColForm(c))}<button type="button" class="retirer" data-fm-retirer="${esc(x.cle)}|${esc(c)}" aria-label="Retirer cette question">✕</button></span>`).join(multi && colsL.length > 1 && mode !== 'assembler' ? '<span class="fm-ou">ou</span>' : '')}
          ${mode === 'auto' && !colsL.length ? '<span class="note" style="margin:0">aucune question trouvée</span>' : ''}
          <button type="button" class="lien-bouton" data-fm-choisir="${esc(x.cle)}">${multi && colsL.length ? '+ ajouter une question' : colsL.length ? 'changer' : 'choisir la question'}</button></span>`}
        <div class="fm-mode-zone" ${avance ? '' : 'hidden'}><select data-fm-mode="${esc(x.cle)}" aria-label="Où trouver : ${esc(x.libelle)}">${modes.map(([k, l]) => `<option value="${k}" ${k === mode ? 'selected' : ''}>${l}</option>`).join('')}</select>
          ${mode === 'deposant' ? `<select data-fm-champ="${esc(x.cle)}" aria-label="Champ du déposant">${[['civilite', 'sa civilité'], ['nom', 'son nom'], ['prenom', 'son prénom'], ['email', 'son courriel']].map(([k, l]) => `<option value="${k}" ${L.champ === k ? 'selected' : ''}>${l}</option>`).join('')}</select>` : ''}
          ${mode === 'fixe' ? (x.type === 'bool' ? `<select data-fm-valeur="${esc(x.cle)}"><option value="true" ${L.valeur === true ? 'selected' : ''}>Oui</option><option value="false" ${L.valeur === false ? 'selected' : ''}>Non</option></select>` : `<input type="text" data-fm-valeur="${esc(x.cle)}" value="${esc(L.valeur ?? '')}" placeholder="valeur pour tous les dossiers">`) : ''}
          ${mode === 'assembler' ? `<label class="note fm-sep">séparées par <select data-fm-sep="${esc(x.cle)}">${[[' ', 'une espace'], [', ', 'une virgule'], [' - ', 'un tiret'], ['\n', 'un retour à la ligne']].map(([s, l]) => `<option value="${esc(s)}" ${(L.sep ?? ' ') === s ? 'selected' : ''}>${l}</option>`).join('')}</select></label>` : ''}
          ${mode === 'contient' ? `<label class="note fm-sep">le mot <input type="text" data-fm-texte="${esc(x.cle)}" value="${esc(L.texte || '')}" placeholder="ex. PAP" style="width:120px"></label>` : ''}</div>
        ${avance ? '' : `<button type="button" class="lien-bouton fm-autre" data-fm-avance="${esc(x.cle)}" title="Plusieurs questions, le déposant du dossier, une valeur fixe…">autre façon…</button>`}
        ${x.etat === 'introuvable' ? `<div class="fm-alerte">Question introuvable dans ce formulaire : ${esc((x.perdues || []).join(', '))}</div>` : ''}
        ${repVisible ? `<div class="fm-rep-lien"><button type="button" class="lien-bouton" data-fm-voir-rep="${esc(x.cle)}" aria-expanded="${S.formRep === x.cle}">Réponses${nTrad ? ` (${nTrad} traduite${nTrad > 1 ? 's' : ''})` : ''}</button></div>` : ''}
        ${S.formRep === x.cle && lien && !cache ? reponsesFormHTML(x, P) : ''}</td>
      <td class="s fm-val">${lien && cache ? NON_COMMUNIQUE_HTML : lien ? apercuForm(v, x.type) : '<span class="fm-vide">—</span>'}</td>
      <td class="fm-act">${x.etat === 'proposée' ? `<button type="button" class="bouton petit fm-valider" data-fm-valider="${esc(x.cle)}" title="La proposition est juste">✓ Valider</button>` : ''}${!essentielle && !['absente', 'absente-choisie'].includes(x.etat) || x.ajoutee
        ? `<button type="button" class="fm-enlever" data-fm-enlever="${esc(x.cle)}" title="${x.ajoutee ? 'Supprimer' : 'Ne pas lire cette information : pas dans ce formulaire'}" aria-label="${x.ajoutee ? 'Supprimer' : 'Retirer'} : ${esc(x.libelle)}">✕</button>` : ''}</td></tr>`;
  };
  const groupe = ([g, titre, c]) => {
    const L = R.filter(x => x.groupe === g), vis = L.filter(x => filtre === 'tout' || pbForm(x));
    const nOk = L.filter(x => !['manquante', 'introuvable', 'absente', 'absente-choisie', 'ambiguë'].includes(x.etat)).length, nPb = L.filter(pbForm).length;
    if (!vis.length && !(filtre === 'tout' && (g === 'viesco' || g === 'libres'))) return '';
    // les informations absentes de ce formulaire se résument en une ligne : un clic permet quand même de les relier
    const abs = vis.filter(x => ['absente', 'absente-choisie'].includes(x.etat) && !x.ajoutee && !(S.formMontrer && S.formMontrer.has(x.cle))), lignes = vis.filter(x => !abs.includes(x));
    const ouvert = S.formOuverts ? S.formOuverts.has(g) : filtre === 'pb' || nPb > 0 || g === 'eleve';
    return `<details class="fm-groupe" data-fm-groupe="${g}" style="--c:${c}" ${ouvert ? 'open' : ''}><summary><span class="fm-g-titre">${esc(titre)}</span><span class="fm-g-compte">${nOk} / ${L.length} reliée${nOk > 1 ? 's' : ''}</span>${nPb ? `<span class="fm-g-pb">${nPb} à vérifier</span>` : ''}</summary>
      ${lignes.length ? `<div class="conteneur-table plein"><table class="travail fm-table sans-tri"><thead><tr><th class="t">Information du widget</th><th class="t">Question du formulaire</th><th class="t">Réponse lue${src.length ? ` (dossier ${esc(String(r0[S.colDossierReel || COL.dossier] ?? i0 + 1))})` : ''}</th><th aria-label="Actions"></th></tr></thead><tbody>${lignes.map(ligne).join('')}</tbody></table></div>` : ''}
      ${abs.length ? `<p class="fm-absentes"><span class="note" style="margin:0">Pas dans ce formulaire (${abs.length}) :</span> ${abs.map(x => `<button type="button" class="fm-abs" data-fm-montrer="${esc(x.cle)}" title="Relier quand même : à une question, au déposant ou à une valeur fixe">${esc(x.libelle)}</button>`).join('')}</p>` : ''}
      ${g === 'viesco' && filtre === 'tout' ? autresAutHTML(P) : ''}${g === 'libres' && filtre === 'tout' ? libresHTML(P) : ''}</details>`;
  };
  const groupesHTML = GROUPES_FORM.map(groupe).join('');
  // réponses protégées affichées (dossier en cours, ou liste des réponses ouverte) : une ligne par famille dans le journal des consultations
  if (S.formRep) { const xr = R.find(x => x.cle === S.formRep), f = xr && familleInfoForm(xr, famCol); if (f && voitProtege(f)) vues.add(f); }
  // l'élève lu avec la correspondance affichée (enregistrée ou non) : la ligne brute d'un autre formulaire n'a ni COL.nom ni COL.prenom
  const lu = k => { const x = R.find(y => y.cle === k); return x && x.lien ? valeurForm(r0, x, P) : null; };
  const e0 = { [COL.dossier]: lu('dossier') ?? r0[S.colDossierReel || COL.dossier], [COL.nom]: texteForm(lu('nom')), [COL.prenom]: texteForm(lu('prenom')) };
  if (src.length) vues.forEach(k => tracerConsultation(e0, LIB_TRACE_PROT[k] || k, 'Administration › Formulaire : réponses'));
  const etape = (n, etat, titre, detail, extra = '') => `<li class="${etat}"><span class="fm-num" aria-hidden="true">${etat === 'fait' ? '✓' : n}</span><span class="fm-etape-txt"><strong>${titre}</strong><small>${detail}</small></span>${extra}</li>`;
  return `${assistant ? '' : `<p class="intro">Relie chaque information du widget à la question de ton formulaire (${esc(libDemarche())} : ${plF(cols.length, 'question')}, ${plF(src.length, 'dossier')}). La correspondance est enregistrée dans le document, pas dans le code.</p>`}
    ${S.formAuto > 0 ? `<p class="fm-bandeau">${S.formAuto} correspondance${S.formAuto > 1 ? 's ont été proposées' : ' a été proposée'} d’après le texte des questions : vérifie-les, puis enregistre.</p>` : ''}
    ${!S.formMeta ? '<p class="note">Les libellés des questions ne sont pas lisibles (accès au document) : les noms de colonnes sont affichés à leur place.</p>' : ''}
    <div class="fm-synthese"><ol class="fm-etapes">
      ${etape(1, essValides ? 'fait' : essOk ? 'encours' : 'ko', 'Les informations essentielles', essValides ? '✓ informations essentielles reliées : nom, prénom, classe, numéro de dossier' : essOk ? '✓ informations essentielles reliées, à valider' : `✗ à relier : ${esc(ess.filter(x => !x.lien).map(x => minuscule(x.libelle)).join(', '))}`)}
      ${etape(2, nbPb ? 'encours' : 'fait', nbPb ? `${plF(nbPb, 'correspondance')} à vérifier` : 'Correspondances vérifiées', nbPb ? 'en orange : « ✓ Valider » si c’est juste, sinon « changer » ou ✕' : `${plF(ok, 'information')} reliée${ok > 1 ? 's' : ''}`,
        nbProp ? `<button type="button" class="bouton second petit" id="fm-tout-valider" title="Valider toutes les propositions en une fois">Tout valider (${nbProp})</button>` : '')}
      ${etape(3, modif ? 'encours' : S.formulaire || essValides ? 'fait' : '', 'Enregistrer', modif ? 'modifications non enregistrées' : S.formulaire ? 'correspondance enregistrée' : essValides ? 'questions reconnues par leur nom de colonne : rien à enregistrer' : 'rien n’est encore enregistré')}</ol></div>
    <div class="actions fm-outils">
      <div class="seg" role="radiogroup" aria-label="Afficher">${[['pb', `À vérifier${nbPb ? ` (${nbPb})` : ''}`], ['tout', 'Toutes les informations']].map(([k, l]) => `<button type="button" role="radio" data-fm-filtre="${k}" aria-checked="${filtre === k}"><span>${l}</span></button>`).join('')}</div>
      <span style="flex:1"></span>
      ${src.length ? `<span class="fm-apercu-nav"><span class="note" style="margin:0">Réponses du</span><button type="button" class="bouton second petit" data-fm-apercu="-1" aria-label="Dossier précédent">◀</button><span class="note" style="margin:0">dossier ${i0 + 1} / ${src.length}</span><button type="button" class="bouton second petit" data-fm-apercu="1" aria-label="Dossier suivant">▶</button></span>` : ''}
      <button class="bouton second petit" id="fm-proposer" title="Relie ce qui ne l’est pas encore d’après le texte des questions ; rien n’est enregistré avant « Enregistrer »">Proposer automatiquement</button>
      <button class="bouton second petit" id="fm-recommencer" title="Efface toute la correspondance et refait les propositions">${S.formConfReset ? 'Confirmer : tout recommencer' : 'Tout recommencer'}</button></div>
    ${filtre === 'pb' && !nbPb ? '<p class="note fm-rien">Rien à vérifier. « Toutes les informations » montre tout ce que le widget lit, et ce qui n’est pas dans ce formulaire.</p>' : ''}
    ${groupesHTML}
    ${filtre === 'tout' ? `<details class="fm-groupe" data-fm-groupe="libres-cols" ${S.formOuverts && S.formOuverts.has('libres-cols') ? 'open' : ''}><summary><span class="fm-g-titre">Questions que le widget n’utilise pas</span><span class="fm-g-compte">${nonVues.length}</span></summary>
      <p class="note">Une question utile peut s’afficher sur la fiche de l’élève (et servir dans les tableaux de travail et les courriers), ou devenir une autorisation. « Ignorer » la retire de cette liste.</p>
      <ul class="fm-libres">${nonVues.map(c => `<li><span class="fm-q">${esc(c.label)}${c.repete ? ` <span class="note" style="margin:0">(n°${c.rang})</span>` : ''}</span><span class="note" style="margin:0">${esc(zoneLib(c))} · ${esc(TYPES_FORM[c.nature] || c.nature)}${c.n ? ` · ${plF(c.n, 'réponse')}` : ' · aucune réponse'}</span>
        <span class="fm-q-actions"><button type="button" class="lien-bouton" data-fm-info-sugg="${esc(c.id)}">+ sur la fiche de l’élève</button>${c.nature === 'bool' ? `<button type="button" class="lien-bouton" data-fm-aut-sugg="${esc(c.id)}">+ autorisation</button>` : ''}<button type="button" class="lien-bouton fm-ignorer" data-fm-ignorer="${esc(c.id)}">Ignorer</button></span></li>`).join('') || '<li class="note">Toutes les questions sont utilisées ou ignorées.</li>'}</ul>
      ${ignorees.length ? `<p><button type="button" class="lien-bouton" data-fm-voir-ignorees aria-expanded="${!!S.formVoirIgn}">${S.formVoirIgn ? 'Masquer' : 'Voir'} ${ignorees.length > 1 ? `les ${ignorees.length} questions ignorées` : 'la question ignorée'}</button></p>
        ${S.formVoirIgn ? `<ul class="fm-libres fm-ignorees">${ignorees.map(c => `<li><span class="fm-q">${esc(c.label)}${c.repete ? ` <span class="note" style="margin:0">(n°${c.rang})</span>` : ''}</span><button type="button" class="lien-bouton" data-fm-reprendre="${esc(c.id)}">Ne plus ignorer</button></li>`).join('')}</ul>` : ''}` : ''}</details>
    ${protegeesHTML(P, cols)}
    <details class="fm-groupe" data-fm-groupe="partage" ${S.formOuverts && S.formOuverts.has('partage') ? 'open' : ''}><summary><span class="fm-g-titre">Sauvegarder ou partager la correspondance</span></summary>
      <p class="note">« Exporter » télécharge un fichier qui ne contient que les réglages de cet écran : aucune réponse, aucune donnée d’élève. « Importer » reprend un tel fichier, par exemple dans un autre établissement qui utilise le même formulaire, ou dans le document de l’année suivante quand la démarche change de numéro (les questions sont retrouvées d’après leur texte). Rien n’est enregistré avant « Enregistrer ».</p>
      <div class="actions"><button class="bouton second" id="fm-exporter" title="Fichier à garder ou à transmettre à un établissement qui utilise le même formulaire">Exporter</button>
        <label class="bouton second f-importer" title="Reprendre la correspondance d’un autre document">Importer un fichier<input type="file" id="fm-importer" accept=".json,application/json" hidden></label></div></details>` : ''}
    ${S.formProtRetirees ? `<div class="import-zone" style="border-style:solid;background:#fdecea;display:block;margin-top:12px"><strong>Cet enregistrement retire ${S.formProtRetirees.length} colonne${S.formProtRetirees.length > 1 ? 's' : ''} de la liste des colonnes protégées :</strong>
      ${S.formProtRetirees.map(x => `${esc(libelleColForm(x.c))} (${esc(minuscule(TITRE_PROT[x.k] || x.k))})`).join(' · ')}.
      <br>Le widget ne change pas les règles de Grist : tant que la règle de colonnes les nomme, elles restent fermées ; si tu les retires aussi de la règle (Administration › Règles Grist), tous les profils les liront. Clique de nouveau sur le bouton pour confirmer.</div>` : ''}
    <div class="actions fm-pied"><button class="bouton" id="fm-enregistrer" ${modif ? '' : 'disabled'}>${S.formProtRetirees ? 'Confirmer l’enregistrement' : assistant ? 'Enregistrer et continuer' : 'Enregistrer la correspondance'}</button><button class="bouton second" id="fm-annuler" ${modif ? '' : 'disabled'}>Annuler les changements</button>
      <span class="note" style="margin:0">${modif ? 'Modifications non enregistrées.' : S.formulaire ? `Enregistrée${S.formulaire.modifie && !isNaN(new Date(S.formulaire.modifie)) ? ` le ${esc(dateSaisie(new Date(S.formulaire.modifie)))}` : ''}.` : 'Correspondance par défaut (aucun réglage enregistré).'}</span></div>
    ${S.formPicker ? pickerFormHTML() : ''}`;
}
// Correspondance des réponses : chaque réponse trouvée dans les dossiers, ce que le widget en comprend, et la traduction choisie
function reponsesFormHTML(x, P) {
  const comptes = new Map(); (S.source || []).forEach(r => { const k = cleValeur(brutForm(r, x.lien)); comptes.set(k, (comptes.get(k) || 0) + 1); });
  const VM = (P.valeurs || {})[x.cle] || {}, liste = [...comptes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14);
  const choix = x.type === 'bool' ? [['true', 'Oui'], ['false', 'Non']] : x.type === 'civilite' ? [['M', 'M'], ['Mme', 'Mme']] : x.type === 'inscription' ? [['Inscription', 'Inscription'], ['Réinscription', 'Réinscription']] : null;
  const vu = k => { const v = normaliserForm(x.type, k === 'true' ? true : k === 'false' ? false : k === '' ? null : k); return apercuForm(v, x.type); };
  return `<div class="fm-reponses"><table class="travail sans-tri"><thead><tr><th class="t">Réponse dans les dossiers</th><th>Dossiers</th><th class="t">Comprise comme</th><th class="t">Traduire en</th></tr></thead><tbody>
    ${liste.map(([k, n]) => `<tr><td class="s">${k === '' ? '<em>(vide)</em>' : esc(k === 'true' ? 'cochée / oui' : k === 'false' ? 'non cochée / non' : k.slice(0, 60))}</td><td style="text-align:right">${n}</td><td class="s">${vu(k)}</td>
      <td class="s">${choix ? `<select data-fm-rep="${esc(x.cle)}|${esc(k)}"><option value="">automatique</option>${choix.map(([v, l]) => `<option value="${esc(v)}" ${String(VM[k]) === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`
        : `<input type="text" data-fm-rep="${esc(x.cle)}|${esc(k)}" value="${esc(VM[k] ?? '')}" placeholder="garder la réponse" style="width:160px">`}</td></tr>`).join('')}</tbody></table>
    ${comptes.size > 14 ? `<p class="note">${comptes.size - 14} autres réponses, gardées telles quelles.</p>` : ''}
    ${Object.keys(VM).length ? `<p><button type="button" class="lien-bouton" data-fm-rep-effacer="${esc(x.cle)}">Effacer les traductions</button></p>` : ''}</div>`;
}
function autresAutHTML(P) {
  const L = P.autres || [];
  return `<div class="fm-ajoutees"><h4>Autres autorisations du formulaire</h4>
    <p class="note">Les autorisations que ce formulaire demande en plus : elles apparaissent sur la fiche de l’élève et dans le récapitulatif de la vie scolaire, avec la liste des élèves dont la réponse demande une action. Les autorisations de départ se renomment ou se retirent dans le tableau ci-dessus.</p>
    ${L.map(a => `<div class="fm-aut" data-fm-aut="${esc(a.id)}"><input type="text" data-fm-aut-libelle="${esc(a.id)}" value="${esc(a.libelle || '')}" aria-label="Nom de l’autorisation" placeholder="Nom de l’autorisation">
      <span class="note" style="margin:0">à signaler quand la réponse est</span><div class="seg" role="radiogroup" aria-label="Réponse à signaler">${['Non', 'Oui'].map(v => `<button type="button" role="radio" data-fm-aut-risque="${esc(a.id)}|${v}" aria-checked="${(a.risque || 'Non') === v}"><span>${v}</span></button>`).join('')}</div>
      <select data-fm-aut-cat="${esc(a.id)}" aria-label="Onglet du récapitulatif"><option value="sorties" ${a.categorie !== 'image' ? 'selected' : ''}>Entrées et sorties</option><option value="image" ${a.categorie === 'image' ? 'selected' : ''}>Droit à l’image</option></select>
      <button type="button" class="bouton danger petit" data-fm-aut-suppr="${esc(a.id)}">Supprimer</button></div>`).join('')}
    <button type="button" class="bouton second petit" id="fm-aut-ajouter">+ Ajouter une autorisation</button></div>`;
}
function libresHTML(P) {
  const L = P.libres || [];
  return `<div class="fm-ajoutees"><p class="note">Toute question du formulaire peut s’afficher sur la fiche de l’élève, dans l’onglet choisi, et servir dans les tableaux de travail et les courriers. Une information de santé n’est montrée qu’aux profils qui lisent les données médicales (fiche et infirmerie), et n’entre ni dans les tableaux ni dans les courriers.</p>
    ${L.map(x => `<div class="fm-aut" data-fm-info="${esc(x.id)}"><input type="text" data-fm-info-libelle="${esc(x.id)}" value="${esc(x.libelle || '')}" aria-label="Nom de l’information" placeholder="Nom de l’information">
      <select data-fm-info-groupe="${esc(x.id)}" aria-label="Onglet de la fiche">${[['eleve', 'Fiche › Élève'], ['familles', 'Fiche › Familles'], ['scolarite', 'Fiche › Scolarité'], ['vie', 'Fiche › Vie scolaire'], ['sante', 'Fiche › Besoins particuliers (santé)']].map(([k, l]) => `<option value="${k}" ${x.groupe === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <button type="button" class="bouton danger petit" data-fm-info-suppr="${esc(x.id)}">Supprimer</button></div>`).join('')}
    <button type="button" class="bouton second petit" id="fm-info-ajouter">+ Ajouter une information</button></div>`;
}
function protegeesHTML(P, cols) {
  // colonnes de la table que le widget ne reçoit pas (masquées dans sa vue, ou ajoutées depuis) : proposées aussi, d'après la structure
  const st = structureSource(), recues = new Set(cols.map(c => c.id)), horsVue = st ? st.cols.filter(c => !recues.has(c.colId)) : [];
  const dispo = [...recues, ...horsVue.map(c => c.colId)];
  const toutes = colonnesProtegeesToutes(P, dispo), dejaProt = new Set(CLES_PROT.flatMap(k => toutes[k]));
  const bloc = (k, titre, aide, aucune) => { const L = toutes[k], ajout = new Set(P.protegees[k] || []), sauf = ((P.sansProtection || {})[k] || []).filter(c => dispo.includes(c));
    return `<div class="fm-prot"><h4>${titre}</h4><p class="note">${aide}</p><div class="module-eleves">${L.map(c => `<span class="puce-eleve">${esc(libelleColForm(c))}${ajout.has(c) ? '' : ' <span class="note" style="margin:0">(information reliée)</span>'}<button type="button" class="retirer" data-fm-prot-retirer="${k}|${esc(c)}" aria-label="Ne plus protéger cette question">✕</button></span>`).join('') || '<span class="note" style="margin:0">aucune</span>'}</div>
      ${L.length ? '' : `<p class="note" style="color:var(--rouge)">Aucune colonne protégée : la vérification des règles le signale tant que tu n’as pas confirmé.
        <label style="display:block;margin-top:4px"><input type="checkbox" data-fm-prot-aucune="${k}" ${((P.sansQuestions || {})[k]) ? 'checked' : ''}> Ce formulaire ne contient aucune question ${aucune}</label></p>`}
      ${sauf.length ? `<p class="note">Lisibles par tous les profils, à ta demande : ${sauf.map(c => `${esc(libelleColForm(c))} <button type="button" class="lien-bouton" data-fm-prot-remettre="${k}|${esc(c)}">protéger de nouveau</button>`).join(' · ')}</p>` : ''}
      <select data-fm-prot-ajouter="${k}" aria-label="Protéger une autre question"><option value="">+ protéger une autre question…</option>${cols.filter(c => !dejaProt.has(c.id)).map(c => `<option value="${esc(c.id)}">${esc(c.label.slice(0, 90))}${c.repete ? ` (n°${c.rang})` : ''}</option>`).join('')}${horsVue.filter(c => !dejaProt.has(c.colId)).map(c => `<option value="${esc(c.colId)}">${esc(String(c.label || c.colId).slice(0, 80))} (non reçue par le widget)</option>`).join('')}</select></div>`; };
  return `<details class="fm-groupe" data-fm-groupe="protegees" ${S.formOuverts && S.formOuverts.has('protegees') ? 'open' : ''}><summary><span class="fm-g-titre">Colonnes protégées</span><span class="fm-g-compte">${dejaProt.size}</span></summary>
    <p class="note">Chaque groupe n’est lu que par les profils qui ont le droit du même nom (Administration › Profils et droits) : leur liste sert aux règles de colonnes de Grist (Administration › Règles Grist, à mettre à jour après un changement). Une colonne ne figure que dans un groupe ; ✕ la rend lisible par tous les profils qui lisent les élèves. Une pièce jointe d’identité, de livret de famille ou un jugement est protégé en entier : le widget n’affiche que « Pièce déposée ».</p>
    ${horsVue.length ? `<p class="note">${horsVue.length} colonne${horsVue.length > 1 ? 's' : ''} de la table ${horsVue.length > 1 ? 'ne sont' : 'n’est'} pas reçue${horsVue.length > 1 ? 's' : ''} par le widget (masquée${horsVue.length > 1 ? 's' : ''} dans sa vue, ou ajoutée${horsVue.length > 1 ? 's' : ''} depuis) : ${horsVue.length > 1 ? 'elles restent' : 'elle reste'} proposée${horsVue.length > 1 ? 's' : ''} ici à la protection.</p>` : ''}
    ${st && st.fermees ? `<p class="note">${st.fermees} colonne${st.fermees > 1 ? 's' : ''} du document ${st.fermees > 1 ? 'te sont fermées' : 't’est fermée'} : la liste garde les colonnes protégées enregistrées par un compte qui les voit.</p>` : ''}
    ${FAMILLES_PROT.map(([k, , titre, aucune, aide]) => bloc(k, titre, aide, aucune)).join('')}</details>`;
}
// Choix d'une question : recherche dans tous les libellés, les plus ressemblantes en tête
function pickerFormHTML() {
  const info = infosFormulaire(brouillonForm()).find(i => i.cle === S.formPicker.cle) || {};
  return `<div class="fm-picker" role="dialog" aria-label="Choisir une question pour ${esc(info.libelle || '')}"><div class="fm-picker-tete"><strong>${esc(info.libelle || '')}</strong><span class="note" style="margin:0">choisis la question du formulaire</span><button type="button" class="lien-bouton" data-fm-picker-fermer>Fermer</button></div>
    <input type="search" id="fm-picker-q" placeholder="Chercher dans les questions…" value="${esc(S.formPickerQ || '')}" autocomplete="off" aria-label="Chercher une question">
    <div class="fm-picker-liste">${pickerListeHTML()}</div></div>`;
}
// Liste seule : redessinée à chaque lettre tapée, sans toucher au champ de recherche
function pickerListeHTML() {
  const { cle } = S.formPicker, P = brouillonForm(), info = infosFormulaire(P).find(i => i.cle === cle) || {}, q = normF(S.formPickerQ || '').trim();
  const cols = S.formCols || [], scores = new Map(cols.map(c => [c.id, info.m ? scoreQuestion(info, c) : 0])), famCol = famillesColForm(P, cols.map(c => c.id));
  const cacheCol = c => { const k = famCol.get(c.id) || info.prot; return !!k && !voitProtege(k); };
  const L = cols.filter(c => !q || c.norm.includes(` ${q}`) || norm(c.id).includes(q.replace(/ /g, '_'))).sort((a, b) => (q ? 0 : (scores.get(b.id) > 0) - (scores.get(a.id) > 0)) || (q ? 0 : scores.get(b.id) - scores.get(a.id)) || a.pos - b.pos);
  return `${L.slice(0, 160).map(c => `<button type="button" data-fm-pick="${esc(c.id)}" class="${scores.get(c.id) > 0 && !q ? 'fm-sugg' : ''}"><span class="fm-q">${esc(c.label)}</span>
      <span class="note" style="margin:0">${esc(zoneLib(c))} · n°${c.rang} · ${esc(TYPES_FORM[c.nature] || c.nature)}${c.exemple !== '' ? (cacheCol(c) ? ' · réponses protégées' : ` · ex. « ${exempleForm(c)} »`) : ' · aucune réponse'}</span></button>`).join('') || '<p class="note">Aucune question ne correspond.</p>'}`;
}
function exempleForm(c) {
  const v = c.exemple, t = c.nature === 'date' ? date(v) : c.nature === 'adresse' ? ((adr(v) || {}).label || '') : c.nature === 'bool' ? (normaliserForm('bool', v) === true ? 'Oui' : 'Non') : texteForm(v);
  return esc(String(t).slice(0, 40));
}
function dessinerFormulaire(focus) {
  const z = $('#form-zone'); if (!z) return;
  const y = $('#vue').scrollTop; z.innerHTML = formulaireHTML(); $('#vue').scrollTop = y;
  if (S.formPicker) { const i = $('#fm-picker-q'); if (i) { i.focus(); const n = i.value.length; try { i.setSelectionRange(n, n); } catch (e) { /* */ } } }
  else if (focus) { const el = z.querySelector(focus); if (el) el.focus(); }
}
function brancherFormulaire() {
  const z = $('#form-zone'); if (!z || z.dataset.branche) return; z.dataset.branche = '1';
  const P = () => brouillonForm(), lien = cle => (P().liens[cle] ||= { mode: 'col', cols: [] });
  const fixer = (cle, l) => { if (l) P().liens[cle] = l; else delete P().liens[cle]; S.formAuto = 0; };
  const sansProp = cle => { const l = P().liens[cle]; if (l) delete l.propose; };
  const montrer = cle => (S.formMontrer ||= new Set()).add(cle);
  const valider = cle => { sansProp(cle); if (cle.startsWith('autre_')) { const a = P().autres.find(x => `autre_${x.id}` === cle); if (a) delete a.propose; } };
  z.addEventListener('change', ev => {
    const t = ev.target, d = t.dataset;
    S.formProtRetirees = null;   // tout changement relance la confirmation d'une liste de colonnes protégées réduite
    if (d.fmProtAucune && CLES_PROT.includes(d.fmProtAucune)) { const Q = { ...(P().sansQuestions || {}) };
      if (t.checked) Q[d.fmProtAucune] = true; else delete Q[d.fmProtAucune];
      if (Object.keys(Q).length) P().sansQuestions = Q; else delete P().sansQuestions; return dessinerFormulaire(); }
    if (d.fmMode) { const cle = d.fmMode, m = t.value, avant = resoudreFormulaire(P()).find(x => x.cle === cle), cols = (avant && avant.lien && avant.lien.cols) || (P().liens[cle] || {}).cols || [];
      const info = infosFormulaire(P()).find(i => i.cle === cle) || {};
      fixer(cle, m === 'auto' ? null : m === 'aucune' ? { mode: 'aucune' } : m === 'fixe' ? { mode: 'fixe', valeur: info.type === 'bool' ? true : '' } : m === 'deposant' ? { mode: 'deposant', champ: info.dep || ({ civilite: 'civilite' })[info.type] || 'nom' }
        : { mode: m, cols: m === 'col' ? cols.slice(0, 1) : cols, ...(m === 'assembler' ? { sep: ' ' } : {}), ...(m === 'contient' ? { texte: info.val || '' } : {}) });
      montrer(cle);
      if (['col', 'premiere', 'assembler', 'rempli', 'contient'].includes(m) && !cols.length) S.formPicker = { cle };
      return dessinerFormulaire(); }
    if (d.fmChamp) { lien(d.fmChamp).champ = t.value; sansProp(d.fmChamp); return dessinerFormulaire(); }
    if (d.fmValeur) { const l = lien(d.fmValeur); l.valeur = t.tagName === 'SELECT' ? t.value === 'true' : t.value; sansProp(d.fmValeur); return dessinerFormulaire(`[data-fm-valeur="${d.fmValeur}"]`); }
    if (d.fmSep) { lien(d.fmSep).sep = t.value; return dessinerFormulaire(); }
    if (d.fmTexte) { lien(d.fmTexte).texte = t.value; sansProp(d.fmTexte); return dessinerFormulaire(); }
    if (d.fmNom) { const v = t.value.trim(), base = (INFOS_BASE.find(i => i.cle === d.fmNom) || {}).libelle; P().noms ||= {};
      if (!v || v === base) delete P().noms[d.fmNom]; else P().noms[d.fmNom] = v; S.formRenomme = null; return dessinerFormulaire(); }
    if (d.fmRep) { const [cle, ...k] = d.fmRep.split('|'), raw = k.join('|'), VM = (P().valeurs[cle] ||= {});
      if (t.value === '') delete VM[raw]; else VM[raw] = t.tagName === 'SELECT' && t.value === 'true' ? true : t.tagName === 'SELECT' && t.value === 'false' ? false : t.value;
      if (!Object.keys(VM).length) delete P().valeurs[cle]; sansProp(cle); return dessinerFormulaire(); }
    if (d.fmAutCat) { const a = P().autres.find(x => x.id === d.fmAutCat); if (a) a.categorie = t.value; return dessinerFormulaire(); }
    if (d.fmInfoGroupe) { const a = P().libres.find(x => x.id === d.fmInfoGroupe); if (a) a.groupe = t.value; return dessinerFormulaire(); }
    if (d.fmProtAjouter && t.value && CLES_PROT.includes(d.fmProtAjouter)) { const k = d.fmProtAjouter, S0 = (P().sansProtection ||= parFamille());
      if ((S0[k] || []).includes(t.value)) S0[k] = S0[k].filter(c => c !== t.value); else (P().protegees[k] ||= []).push(t.value); return dessinerFormulaire(); }
    if (t.id === 'fm-importer' && t.files && t.files[0]) { const f = t.files[0]; t.value = ''; f.text().then(importerFormulaire).catch(e => erreur('Import impossible : ' + e.message)); }
  });
  z.addEventListener('input', ev => {
    const t = ev.target, d = t.dataset;
    if (t.id === 'fm-picker-q') { S.formPickerQ = t.value; const liste = z.querySelector('.fm-picker-liste'); if (liste) liste.innerHTML = pickerListeHTML(); return; }
    if (d.fmAutLibelle) { const a = P().autres.find(x => x.id === d.fmAutLibelle); if (a) { a.libelle = t.value; delete a.propose; } majPiedForm(); return; }
    if (d.fmInfoLibelle) { const a = P().libres.find(x => x.id === d.fmInfoLibelle); if (a) a.libelle = t.value; majPiedForm(); }
  });
  z.addEventListener('keydown', ev => {
    if (ev.target.id === 'fm-picker-q') { if (ev.key === 'Escape') { S.formPicker = null; S.formPickerQ = ''; dessinerFormulaire(); } if (ev.key === 'Enter') { ev.preventDefault(); const b = z.querySelector('[data-fm-pick]'); if (b) b.click(); } }
    if (ev.target.dataset && ev.target.dataset.fmNom) { if (ev.key === 'Enter') { ev.preventDefault(); ev.target.blur(); } if (ev.key === 'Escape') { S.formRenomme = null; dessinerFormulaire(); } }
  });
  z.addEventListener('toggle', ev => { const g = ev.target.dataset && ev.target.dataset.fmGroupe; if (!g) return; S.formOuverts = S.formOuverts || new Set([...z.querySelectorAll('details[data-fm-groupe][open]')].map(x => x.dataset.fmGroupe)); if (ev.target.open) S.formOuverts.add(g); else S.formOuverts.delete(g); }, true);
  z.addEventListener('click', async ev => {
    const b = ev.target.closest('button, [data-fm-choisir]'); if (!b) return; const d = b.dataset;
    if (b.id !== 'fm-recommencer' && S.formConfReset) S.formConfReset = false;
    if (b.id !== 'fm-enregistrer') S.formProtRetirees = null;
    if (d.fmChoisir) { S.formPicker = { cle: d.fmChoisir }; S.formPickerQ = ''; return dessinerFormulaire(); }
    if (d.fmPickerFermer !== undefined) { S.formPicker = null; S.formPickerQ = ''; return dessinerFormulaire(); }
    if (d.fmPick) { const cle = S.formPicker.cle, l = P().liens[cle];
      const multi = l && ['premiere', 'assembler', 'rempli', 'contient'].includes(l.mode);
      if (multi) { l.cols = [...(l.cols || []).filter(c => c !== d.fmPick), d.fmPick]; delete l.propose; }
      else fixer(cle, { mode: 'col', cols: [d.fmPick] });
      const info = infosFormulaire(P()).find(i => i.cle === cle); const vp = info && valeursProposees(info, P().liens[cle], S.formCols || []); if (vp && !P().valeurs[cle]) P().valeurs[cle] = vp;
      if (info && info.type === 'bool' && !multi) { const c = (S.formCols || []).find(x => x.id === d.fmPick); if (c && c.nature === 'fichier') P().liens[cle] = { mode: 'rempli', cols: [d.fmPick] }; }
      montrer(cle); valider(cle); S.formPicker = null; S.formPickerQ = ''; return dessinerFormulaire(); }
    // ✕ sur une question : elle est retirée ; la dernière retirée, l'information n'est plus lue (ou reste à relier si elle est essentielle)
    if (d.fmRetirer) { const [cle, c] = d.fmRetirer.split('|'), l = P().liens[cle], R = resoudreFormulaire(P()).find(x => x.cle === cle), cols = (l && l.cols) || (R && R.lien && R.lien.cols) || [];
      const reste = cols.filter(x => x !== c), ess = ESSENTIELLES.has(cle);
      P().liens[cle] = reste.length ? { ...(l && l.mode !== 'auto' ? l : { mode: 'col' }), cols: reste } : ess ? { mode: 'col', cols: [] } : { mode: 'aucune' };
      delete P().liens[cle].propose; if (!reste.length) delete P().valeurs[cle]; montrer(cle); S.formAuto = 0; return dessinerFormulaire(); }
    if (d.fmValider) { valider(d.fmValider); return dessinerFormulaire(); }
    if (b.id === 'fm-tout-valider') { Object.keys(P().liens).forEach(valider); (P().autres || []).forEach(a => delete a.propose); etat('Propositions validées : il reste à enregistrer.'); return dessinerFormulaire(); }
    // ✕ sur une ligne : l'information n'est pas dans ce formulaire ; une autorisation ou une information ajoutée est supprimée
    if (d.fmEnlever) { const cle = d.fmEnlever;
      if (cle.startsWith('autre_')) { const id = cle.slice(6); P().autres = P().autres.filter(x => x.id !== id); delete P().liens[cle]; delete P().valeurs[cle]; }
      else if (cle.startsWith('libre_')) { const id = cle.slice(6); P().libres = P().libres.filter(x => x.id !== id); delete P().liens[cle]; delete P().valeurs[cle]; }
      else { P().liens[cle] = { mode: 'aucune' }; delete P().valeurs[cle]; }
      if (S.formMontrer) S.formMontrer.delete(cle); if (S.formAvance) S.formAvance.delete(cle); S.formAuto = 0; return dessinerFormulaire(); }
    if (d.fmAvance) { (S.formAvance ||= new Set()).add(d.fmAvance); return dessinerFormulaire(`[data-fm-mode="${d.fmAvance}"]`); }
    if (d.fmRenommer) { S.formRenomme = d.fmRenommer; return dessinerFormulaire(`[data-fm-nom="${d.fmRenommer}"]`); }
    if (d.fmMontrer) { montrer(d.fmMontrer); return dessinerFormulaire(`[data-fm-choisir="${d.fmMontrer}"]`); }
    if (d.fmVoirRep) { S.formRep = S.formRep === d.fmVoirRep ? null : d.fmVoirRep; return dessinerFormulaire(); }
    if (d.fmRepEffacer) { delete P().valeurs[d.fmRepEffacer]; return dessinerFormulaire(); }
    if (d.fmFiltre) { S.formFiltre = d.fmFiltre; S.formOuverts = null; return dessinerFormulaire(); }
    if (d.fmApercu) { const n = (S.source || []).length; S.formApercu = ((S.formApercu || 0) + Number(d.fmApercu) + n) % Math.max(1, n); return dessinerFormulaire(); }
    if (b.id === 'fm-proposer') { const n = proposerFormulaire(P(), S.formCols || []); S.formAuto = n || 0; S.formFiltre = n ? 'pb' : S.formFiltre; S.formOuverts = null; etat(n ? `${n} proposition${n > 1 ? 's' : ''} à vérifier` : 'Rien de plus à proposer : tout ce qui ressemble à une information est déjà relié.'); return dessinerFormulaire(); }
    if (b.id === 'fm-recommencer') {
      if (!S.formConfReset) { S.formConfReset = true; etat('Clique de nouveau pour tout effacer et refaire les propositions (rien n’est enregistré avant « Enregistrer »).'); return dessinerFormulaire(); }
      S.formConfReset = false; S.formBrouillon = profilVide();
      const n = proposerFormulaire(S.formBrouillon, S.formCols || []); S.formAuto = n || -1; S.formFiltre = n ? 'pb' : 'tout'; S.formOuverts = null; S.formMontrer = null; S.formAvance = null;
      etat(`Correspondance effacée : ${n} proposition${n > 1 ? 's' : ''} à vérifier.`); return dessinerFormulaire(); }
    if (b.id === 'fm-annuler') { S.formBrouillon = null; S.formAuto = 0; S.formRenomme = null; return dessinerFormulaire(); }
    if (b.id === 'fm-enregistrer') return enregistrerFormulaire();
    if (b.id === 'fm-exporter') return exporterFormulaire();
    if (b.id === 'fm-aut-ajouter') { const id = `a${Date.now().toString(36)}`; P().autres.push({ id, libelle: '', risque: 'Non', categorie: 'sorties' }); S.formPicker = { cle: `autre_${id}` }; return dessinerFormulaire(); }
    if (d.fmAutSugg) { const c = (S.formCols || []).find(x => x.id === d.fmAutSugg), id = `a${Date.now().toString(36)}`; P().autres.push({ id, libelle: libelleCourtAut(c ? c.label : ''), risque: 'Non', categorie: c && / image| photo| voix/.test(c.norm) ? 'image' : 'sorties' }); P().liens[`autre_${id}`] = { mode: 'col', cols: [d.fmAutSugg] }; S.formOuverts = new Set(['viesco']); return dessinerFormulaire(); }
    if (d.fmAutRisque) { const [id, v] = d.fmAutRisque.split('|'), a = P().autres.find(x => x.id === id); if (a) { a.risque = v; delete a.propose; } return dessinerFormulaire(); }
    if (d.fmAutSuppr) { P().autres = P().autres.filter(x => x.id !== d.fmAutSuppr); delete P().liens[`autre_${d.fmAutSuppr}`]; delete P().valeurs[`autre_${d.fmAutSuppr}`]; return dessinerFormulaire(); }
    if (b.id === 'fm-info-ajouter') { const id = `i${Date.now().toString(36)}`; P().libres.push({ id, libelle: '', groupe: 'eleve' }); S.formPicker = { cle: `libre_${id}` }; return dessinerFormulaire(); }
    if (d.fmInfoSugg) { const c = (S.formCols || []).find(x => x.id === d.fmInfoSugg), id = `i${Date.now().toString(36)}`;
      P().libres.push({ id, libelle: c ? c.label.replace(/\s*\?\s*$/, '') : '', groupe: c && RE_MEDICALE.test(c.norm) ? 'sante' : c && c.zone === 'resp' ? 'familles' : 'eleve', type: c && c.nature === 'bool' ? 'bool' : c && c.nature === 'adresse' ? 'adresse' : c && c.nature === 'date' ? 'date' : c && c.nature === 'fichier' ? 'fichier' : 'texte' });
      P().liens[`libre_${id}`] = { mode: 'col', cols: [d.fmInfoSugg] }; S.formOuverts = new Set(['libres']); return dessinerFormulaire(); }
    if (d.fmInfoSuppr) { P().libres = P().libres.filter(x => x.id !== d.fmInfoSuppr); delete P().liens[`libre_${d.fmInfoSuppr}`]; return dessinerFormulaire(); }
    if (d.fmIgnorer) { P().ignorees = [...new Set([...(P().ignorees || []), d.fmIgnorer])]; return dessinerFormulaire(); }
    if (d.fmReprendre) { P().ignorees = (P().ignorees || []).filter(c => c !== d.fmReprendre); return dessinerFormulaire(); }
    if (d.fmVoirIgnorees !== undefined) { S.formVoirIgn = !S.formVoirIgn; return dessinerFormulaire(); }
    if (d.fmProtRetirer) { const [k, c] = d.fmProtRetirer.split('|');
      if ((P().protegees[k] || []).includes(c)) P().protegees[k] = P().protegees[k].filter(x => x !== c);
      else if (CLES_PROT.includes(k)) { const S0 = (P().sansProtection ||= parFamille()); S0[k] = [...new Set([...(S0[k] || []), c])]; }
      return dessinerFormulaire(); }
    if (d.fmProtRemettre) { const [k, c] = d.fmProtRemettre.split('|'), S0 = (P().sansProtection ||= parFamille()); if (CLES_PROT.includes(k)) S0[k] = (S0[k] || []).filter(x => x !== c); return dessinerFormulaire(); }
  });
}
function majPiedForm() { const b = $('#fm-enregistrer'), a = $('#fm-annuler'); if (b) b.disabled = false; if (a) a.disabled = false; }
async function enregistrerFormulaire() {
  const P = cloner(brouillonForm()); Object.values(P.liens).forEach(l => delete l.propose); P.autres.forEach(a => delete a.propose);
  P.autres = P.autres.filter(a => P.liens[`autre_${a.id}`]); P.libres = P.libres.filter(x => P.liens[`libre_${x.id}`]);
  P.autres.forEach(a => { if (!String(a.libelle || '').trim()) a.libelle = libelleCourtAut(libelleColForm(((P.liens[`autre_${a.id}`] || {}).cols || [])[0] || '')); });
  P.libres.forEach(x => { if (!String(x.libelle || '').trim()) x.libelle = libelleColForm(((P.liens[`libre_${x.id}`] || {}).cols || [])[0] || '').replace(/\s*\(n°\d+\)$/, ''); });
  Object.keys(P.noms || {}).forEach(k => { if (!String(P.noms[k] || '').trim()) delete P.noms[k]; });
  const ess = resoudreFormulaire(P).filter(x => ESSENTIELLES.has(x.cle) && !x.lien);
  if (ess.length) return erreur(`Relie d’abord ${ess.map(x => `« ${x.libelle} »`).join(', ')} : sans ${ess.length > 1 ? 'elles' : 'elle'}, le widget ne peut pas lire les dossiers.`);
  // Colonnes protégées : la liste calculée ici est gardée avec la correspondance, pour qu'un compte qui ne reçoit pas ces colonnes ne la voie pas se vider ;
  // une liste réduite par rapport à celle enregistrée demande une confirmation, dans la page
  const KP = CLES_PROT, avant = S.formulaire ? colonnesProtegeesToutes(S.formulaire) : null;
  P.protegeesCalc = colonnesProtegeesToutes(P);
  if (P.sansQuestions) { KP.forEach(k => { if (P.protegeesCalc[k].length) delete P.sansQuestions[k]; }); if (!Object.keys(P.sansQuestions).length) delete P.sansQuestions; }
  // une colonne passée d'un groupe à un autre reste protégée : seule celle qui ne figure plus dans aucun groupe demande confirmation
  const retirees = avant ? KP.flatMap(k => avant[k].filter(c => !KP.some(x => P.protegeesCalc[x].includes(c))).map(c => ({ k, c }))) : [];
  const changees = !!avant && (retirees.length > 0 || KP.some(k => P.protegeesCalc[k].some(c => !avant[k].includes(c))));
  if (retirees.length && JSON.stringify(S.formProtRetirees) !== JSON.stringify(retirees)) { S.formProtRetirees = retirees; S.formOuverts = new Set([...(S.formOuverts || []), 'protegees']); return dessinerFormulaire('#fm-enregistrer'); }
  S.formProtRetirees = null;
  P.modifie = new Date().toISOString(); P.demarche = NUM_DEMARCHE;
  try { erreur(''); await paramEcrire('formulaire', JSON.stringify(P), S.formLigne); S.formLigne = (await paramLire('formulaire')).ligne; }
  catch (e) { return erreur('Enregistrement impossible : ' + e.message); }
  S.formulaire = P; S.formBrouillon = null; S.formAuto = 0; S.formFiltre = null; S.formMontrer = null; S.formAvance = null; S.formRenomme = null;
  if (utiliseDeposant(P) && !S.deposantsDispo) await chargerDeposants();
  appliquerAnnee(); recalculer(); etat(changees ? 'Correspondance du formulaire enregistrée. La liste des colonnes protégées a changé : mets à jour la règle de colonnes dans Grist (Administration › Règles Grist).' : 'Correspondance du formulaire enregistrée');
  if (S.page === 'premiers' && typeof apresFormulairePremiersPas === 'function') return apresFormulairePremiersPas();
  dessinerFormulaire();
}
// Export : chaque question est décrite par son nom de colonne, son libellé et son rang parmi les libellés identiques,
// pour être retrouvée dans un autre document même si la synchronisation a nommé les colonnes autrement
function exporterFormulaire() {
  const P = cloner(brouillonForm()), cols = S.formCols || [], decrire = id => { const c = cols.find(x => x.id === id); return c ? { id, label: c.label, occ: c.occ } : { id }; };
  delete P.protegeesCalc;   // propre à ce document : recalculée à l'enregistrement
  Object.values(P.liens).forEach(l => { if (l.cols) l.questions = l.cols.map(decrire); });
  CLES_PROT.forEach(k => { P.protegees[k] = (P.protegees[k] || []).map(decrire); if (P.sansProtection) P.sansProtection[k] = (P.sansProtection[k] || []).map(decrire); });
  P.ignorees = (P.ignorees || []).map(decrire);
  telechargerTexte(`formulaire_demarche${NUM_DEMARCHE ? `_${NUM_DEMARCHE}` : ''}.json`, JSON.stringify({ format: 'ibr-formulaire', version: 1, demarche: NUM_DEMARCHE, exporte: new Date().toISOString(), widget: VERSION_WIDGET, ...P }, null, 2));
  etat('Correspondance exportée : le fichier ne contient que les réglages, aucune réponse des dossiers');
}
function importerFormulaire(texte) {
  let o; try { o = JSON.parse(texte); } catch (e) { return erreur('Ce fichier n’est pas une correspondance de formulaire (JSON illisible).'); }
  if (!o || o.format !== 'ibr-formulaire' || !o.liens || typeof o.liens !== 'object') return erreur('Ce fichier n’est pas une correspondance exportée par le widget.');
  const cols = S.formCols || [], ids = new Set(cols.map(c => c.id)), perdues = [], liste = v => (Array.isArray(v) ? v : []);
  const retrouver = (q, compter = true) => { if (!q) return null; const id = typeof q === 'string' ? q : q.id; if (ids.has(id)) return id;
    if (q.label) { const n = normF(q.label), m = cols.filter(c => c.norm === n); const c = m[(q.occ || 1) - 1] || m[0]; if (c) return c.id; }
    if (compter) perdues.push(typeof q === 'string' ? q : q.label || q.id); return null; };
  const P = { ...profilVide(), valeurs: o.valeurs || {}, autres: o.autres || [], libres: o.libres || [], noms: o.noms || {}, liens: {} };
  Object.entries(o.liens).forEach(([cle, l]) => { if (!l || typeof l !== 'object' || cle === '__proto__') return; const { questions, ...L } = l; if (L.cols) L.cols = (Array.isArray(questions) ? questions : liste(L.cols)).map(q => retrouver(q)).filter(Boolean); if (L.cols && !L.cols.length && L.mode !== 'fixe' && L.mode !== 'deposant' && L.mode !== 'aucune') return; P.liens[cle] = L; });
  // les colonnes laissées lisibles par l'autre document (sansProtection) ne sont pas reprises : la protection d'une colonne se décide ici
  const sansProt = CLES_PROT.reduce((n, k) => n + liste((o.sansProtection || {})[k]).length, 0);
  CLES_PROT.forEach(k => { P.protegees[k] = liste((o.protegees || {})[k]).map(q => retrouver(q)).filter(Boolean); });
  P.ignorees = liste(o.ignorees).map(q => retrouver(q, false)).filter(Boolean);
  // un fichier reçu d'ailleurs n'entre dans le brouillon (puis dans le document) qu'une fois nettoyé : identifiants, modes et listes conformes
  S.formBrouillon = nettoyerCorrespondance(P); S.formAuto = 0; S.formFiltre = 'tout';
  // questions sensibles (santé, banque, besoins particuliers, situation familiale) de ce document reconnues à leur texte, comme pour une proposition automatique ; la rubrique est ouverte pour les vérifier
  const nDet = S.formBrouillon ? detecterProtegees(S.formBrouillon, S.formCols || []) : 0;
  S.formOuverts = new Set([...(S.formOuverts || []), 'protegees']);
  const nProt = S.formBrouillon ? (T => CLES_PROT.reduce((n, k) => n + T[k].length, 0))(colonnesProtegeesToutes(S.formBrouillon, (S.formCols || []).map(c => c.id))) : 0;
  etat(`Correspondance importée${o.demarche && o.demarche !== NUM_DEMARCHE ? ` (démarche n°${o.demarche})` : ''} : vérifie-la puis enregistre. ${nProt} colonne${nProt > 1 ? 's' : ''} protégée${nProt > 1 ? 's' : ''}${nDet ? `, dont ${nDet} reconnue${nDet > 1 ? 's' : ''} à leur texte` : ''}${sansProt ? ` ; le fichier laissait ${sansProt} colonne${sansProt > 1 ? 's' : ''} lisible${sansProt > 1 ? 's' : ''} par tous : ce choix n’est pas repris, fais-le ici si besoin` : ''} (rubrique « Colonnes protégées »).`);
  if (perdues.length) erreur(`${perdues.length} question${perdues.length > 1 ? 's' : ''} du fichier introuvable${perdues.length > 1 ? 's' : ''} dans ce formulaire : ${perdues.slice(0, 5).join(' ; ')}${perdues.length > 5 ? '…' : ''}`);
  dessinerFormulaire();
}

// =====================================================================
// Alpha 0.72 : chaque information reliée sert dans le widget
// Fiche de l'élève (onglet indiqué par « aff »), tableaux de travail, courriers, infirmerie, statistiques, intendance.
// Une information n'est proposée que si le formulaire relié la contient.
// =====================================================================
const ETATS_ABSENTS = new Set(['absente', 'absente (facultative)', 'manquante', 'introuvable', 'ambiguë']);
function infoPresente(cle) {
  if (S._presentes) return S._presentes.has(cle);
  const i = INFOS_BASE.find(x => x.cle === cle); return !!i && !String(i.interne).startsWith('_f_');   // sans dossier lu : les informations habituelles
}
const libresForm = () => ((S.formulaire || {}).libres || []);
// Le profil connecté lit-il une famille de colonnes protégées ? (profils pas encore actifs : tout reste ouvert, comme le reste du widget)
const voitProtege = k => !DOMAINE_PROT[k] || !S.profilsActifs || niveau(DOMAINE_PROT[k]) !== 'Aucun';
const voitSante = () => voitProtege('medicales');
const voitBesoins = () => voitProtege('besoins'), voitFamille = () => voitProtege('familiales');   // alpha 0.73.3
// Profil autorisé, mais la réponse n'arrive pas (règle saisie avant « Compléter l'installation », droits décalés entre Grist et Droits_profils) :
// la question manque aux dossiers reçus. Réponse inconnue, jamais « Non » ni 0 : besoinLu(k) pour une information, besoinsLus() pour les comptes
const besoinLu = k => voitBesoins() && infoPresente(k), besoinsLus = () => ['pap', 'pai', 'pps'].some(besoinLu);
// « France » dans la question « Pays, si différent de la France » ne s'affiche pas
const sansFrance = v => { const t = texteForm(v).replace(/\s*\([A-Z]{2}\)\s*$/, '').trim(); return /^france$/i.test(t) ? '' : t; };
function texteInfo(i, v) {
  if (i.type === 'bool') return ouiNon(normaliserForm('bool', v));
  if (i.type === 'date') return date(v);
  if (i.type === 'adresse') return (adr(v) || {}).label || (typeof v === 'string' && !/^\s*\{/.test(v) ? v : '');
  if (i.type === 'fichier') return vide(v) || v === false ? '' : 'Pièce déposée';
  return /_pays$/.test(i.cle) ? sansFrance(v) : texteForm(v);
}
const libInfo = i => (i.z === 'resp' ? `Responsable ${i.n} : ${minuscule(i.court || i.libelle)}` : i.court || i.libelle);
// Informations à afficher dans un onglet de la fiche (aff), pour un responsable (n) ; une case « Non » ne s'affiche pas si siOui
function infosAffichees(e, aff, n) {
  return infosFormulaire().filter(i => i.aff === aff && (n === undefined || i.n === n) && infoPresente(i.cle) && (!i.prot || voitProtege(i.prot)))
    .map(i => [i, texteInfo(i, e[i.interne])]).filter(([i, t]) => t && !(i.siOui && t === 'Non'));
}
const champsInfosHTML = (e, aff, n) => infosAffichees(e, aff, n).map(([i, t]) => champ(i.court || i.libelle, t)).join('');
const infosRespHTML = (e, n) => champsInfosHTML(e, 'resp', n);
// Informations ajoutées affichées dans un onglet de la fiche : celles de sa rubrique (santé : onglet besoins), d'une famille protégée que le profil lit
const libresOnglet = (e, onglet) => libresForm().filter(x => (x.groupe || 'eleve') === onglet || (onglet === 'besoins' && x.groupe === 'sante')).map(x => ({ ...x, prot: protLibre(x) }))
  .filter(x => !x.prot || voitProtege(x.prot)).map(x => [x, e[internInfo(x.id)]]).filter(([, v]) => !vide(v) && v !== false);
// Familles protégées qu'un onglet de la fiche montre pour cet élève (informations reliées et ajoutées) : pour le journal des consultations
const famillesOnglet = (e, onglet) => new Set([...infosAffichees(e, onglet).map(([i]) => i.prot), ...libresOnglet(e, onglet).map(([x]) => x.prot)].filter(Boolean));
function autresReponsesHTML(e, onglet) {
  const base = onglet === 'familles' ? '' : champsInfosHTML(e, onglet), lignes = libresOnglet(e, onglet);
  if (!base && !lignes.length) return '';
  return `<h3 class="fm-fiche-titre">Autres réponses du formulaire</h3><div class="grille">${base}${lignes.map(([x, v]) => `<div class="champ"><div class="lbl">${esc(x.libelle)}</div><div class="val">${apercuForm(v, x.type)}</div></div>`).join('')}</div>`;
}
// Onglet Familles : où vit l'élève et qui reçoit les factures, avant les responsables
const enteteFamillesHTML = e => { const h = champsInfosHTML(e, 'familles'); return h ? `<div class="grille fm-familles-tete">${h}</div>` : ''; };
if (typeof PANNEAUX === 'object') ['eleve', 'familles', 'scolarite', 'vie', 'besoins'].forEach(k => { const f = PANNEAUX[k]; if (typeof f === 'function') PANNEAUX[k] = k === 'familles' ? e => enteteFamillesHTML(e) + f(e) + autresReponsesHTML(e, k) : e => f(e) + autresReponsesHTML(e, k); });
// Infirmerie : médecin traitant, inaptitude à l'EPS, fiche d'urgence… et les informations de santé ajoutées
function santeFormHTML(e) {
  if (!voitSante()) return '';
  const h = champsInfosHTML(e, 'sante') + libresForm().filter(x => x.groupe === 'sante' && voitProtege(protLibre(x))).map(x => [x, e[internInfo(x.id)]]).filter(([, v]) => !vide(v) && v !== false).map(([x, v]) => `<div class="champ"><div class="lbl">${esc(x.libelle)}</div><div class="val">${apercuForm(v, x.type)}</div></div>`).join('');
  return h ? `<section class="graphe"><h2>Autres informations du formulaire</h2><div class="grille">${h}</div></section>` : '';
}
// Tableaux de travail : toute information lue (sauf santé et banque) peut devenir une colonne ; celles déjà proposées par le widget ne sont pas doublées.
// Besoins particuliers et situation familiale : colonne marquée de sa famille (prot), proposée et affichée aux seuls profils qui la lisent (sourceVue)
const COUVERT_TAB = new Set(['nom', 'prenom', 'civilite', 'naissance', 'nationalite', 'dossier', 'classe', 'regime', 'inscription', 'lv', 'options', 'etabOrigine', 'etabOrigine2', 'classeOrigine', 'tel', 'email',
  'r1_nom', 'r1_prenom', 'r1_civilite', 'r1_lien', 'r1_tel', 'r1_email', 'r2_nom', 'r2_prenom', 'r2_civilite', 'r2_tel', 'r2_email', 'pap', 'pai', 'pps', 'amenagement', ...['sortieSansCours', 'sortieMercredi', 'photos', 'image'].map(cleFormAut), 'vehicule', 'alesa', 'bourse']);
const GROUPE_TAB = { eleve: 'Identité', scolarite: 'Scolarité', resp1: 'Responsable 1', resp2: 'Responsable 2', resp3: 'Responsable 3', sante: 'Besoins particuliers', intendance: 'Intendance', viesco: 'Vie scolaire', secretariat: 'Secrétariat' };
function majSourcesForm() {
  for (let i = SOURCES.length - 1; i >= 0; i--) if (SOURCES[i].libre || SOURCES[i].form) { delete SOURCE[SOURCES[i].id]; SOURCES.splice(i, 1); }
  // P64 : un champ propre à certains formulaires (adhésion à l'association des élèves, demande de bourse papier) n'est proposé que si son
  // information est reliée à une question ; retiré sinon, puis remis à sa place d'origine quand elle l'est de nouveau
  SOURCES_SI.forEach(s => { const i = SOURCES.indexOf(s), voulu = infoPresente(s.si);
    if (i >= 0 && !voulu) { SOURCES.splice(i, 1); delete SOURCE[s.id]; }
    else if (i < 0 && voulu) { let k = -1; SOURCES.forEach((x, j) => { const r = RANG_SOURCE.get(x.id); if (r !== undefined && r < RANG_SOURCE.get(s.id)) k = j; }); SOURCES.splice(k + 1, 0, s); SOURCE[s.id] = s; } });
  infosFormulaire().filter(i => !i.ajoutee && partageable(i) && !COUVERT_TAB.has(i.cle) && infoPresente(i.cle)).forEach(i => {
    const s = { groupe: GROUPE_TAB[i.groupe] || 'Formulaire', id: `f_${i.cle}`, label: libInfo(i), get: e => texteInfo(i, e[i.interne]), form: true, ...(i.prot ? { prot: i.prot } : {}) }; SOURCES.push(s); SOURCE[s.id] = s; });
  libresForm().map(x => ({ ...x, prot: protLibre(x) })).filter(partageable).forEach(x => { const s = { groupe: 'Formulaire', id: `libre_${x.id}`, label: x.libelle, get: e => texteInfo({ cle: '', type: x.type || 'texte' }, e[internInfo(x.id)]), libre: true, ...(x.prot ? { prot: x.prot } : {}) };
    SOURCES.push(s); SOURCE[s.id] = s; });
}
// Courriers : les mêmes informations, écrites en clair ({Responsable 1 : profession}…)
const COUVERT_COURRIER = new Set(['nom', 'prenom', 'civilite', 'naissance', 'lieuNaissance', 'nationalite', 'adresse', 'email', 'tel', 'dossier', 'classe', 'regime', 'inscription', 'etabOrigine', 'etabOrigine2', 'classeOrigine', 'lv', 'options',
  ...[1, 2].flatMap(n => ['nom', 'prenom', 'civilite', 'lien', 'adresse', 'email', 'tel'].map(k => `r${n}_${k}`)), 'modePaiement', cleFormAut('sortieSansCours'), cleFormAut('image')]);
const GROUPE_COURRIER = { eleve: 'eleve', scolarite: 'scolarite', resp1: 'famille', resp2: 'famille', resp3: 'famille', sante: 'eleve', intendance: 'intendance', viesco: 'viesco', secretariat: 'scolarite' };
function champsFormCourrier() {
  // besoins particuliers et situation familiale : champ marqué de sa famille (prot), vide pour un profil qui ne la lit pas (champLisible)
  // pour un profil qui ne lit pas la famille, la question est refusée (absente) : le champ reste connu, et vide, si le formulaire la contient
  // (lien enregistré, ou colonne habituelle), pour qu'un modèle écrit par le secrétariat n'affiche pas « {Réside principalement chez} » tel quel
  const connu = i => { const L = ((S.formulaire || {}).liens || {})[i.cle]; return infoPresente(i.cle) || (!!i.prot && !voitProtege(i.prot) && (L ? L.mode !== 'aucune' : (COLS_DEFAUT_PROT[i.prot] || []).includes(i.interne))); };
  return infosFormulaire().filter(i => !i.ajoutee && partageable(i) && i.type !== 'fichier' && !COUVERT_COURRIER.has(i.cle) && connu(i))
    .map(i => ({ g: GROUPE_COURRIER[i.groupe] || 'eleve', k: `form:${i.cle}`, l: libInfo(i), aide: 'réponse du formulaire de la démarche', ...(i.prot ? { prot: i.prot } : {}), v: x => { const t = texteInfo(i, x.e[i.interne]); return i.type === 'bool' ? t.toLowerCase() : t; } }));
}
const sigForm = () => `${[...(S._presentes || [])].join(',')}|${JSON.stringify((S.formulaire || {}).noms || {})}`;
// Adresse d'un responsable pour un courrier : le pays sur la dernière ligne quand il n'habite pas en France
function paysResp(e, n) { return sansFrance(e[COL_F(`r${n}_pays`)]); }
const adresseResp = (e, n) => { const a = adresseLignes(e[RESP(n).adresse]), p = paysResp(e, n); return a && p ? `${a}\n${p.toUpperCase()}` : a; };
// Destinataire des factures (« Responsable légal 1 », « La mère », « L'élève ») : tiers payeur par défaut, tant que l'intendance n'en a pas choisi un
function payeurForm(e) {
  const t = norm(texteForm(e[COL_F('payeur')])).trim(); if (!t) return null;
  if (/eleve|lui meme|elle meme/.test(t)) return 'eleve';
  const existe = n => !(vide(e[RESP(n).nom]) && vide(e[RESP(n).prenom]));
  const m = /\b([123])\b/.exec(t); if (m && existe(Number(m[1]))) return m[1];
  for (const n of [1, 2, 3]) { const l = norm(texteForm(e[RESP(n).lien])).trim(); if (l && existe(n) && new RegExp(`\\b${l.replace(/[^a-z ]/g, '')}\\b`).test(t)) return String(n); }
  return null;
}
// RIB déposé avec le formulaire : repris pour le tiers payeur tant que l'intendance n'a pas saisi le sien
const ribForm = (e, k) => texteForm(e[COLS_BANCAIRES[{ titulaire: 0, iban: 1, bic: 2, banque: 3 }[k]]]).trim();
// Statistiques : origine sociale d'après la profession du responsable 1 (regroupement de la DEPP), et professions des responsables
const PCS_GROUPES = ['Très favorisée', 'Favorisée', 'Moyenne', 'Défavorisée', 'Non renseignée'];
function groupePCS(v) {
  const t = norm(texteForm(v)).trim(); if (!t) return 'Non renseignée';
  const m = /^(\d{2})\b/.exec(t);
  if (m) { const c = Number(m[1]);
    if ([23, 31, 33, 34, 35, 37, 38, 42].includes(c)) return 'Très favorisée';
    if ([43, 44, 45, 46, 47, 48, 73].includes(c)) return 'Favorisée';
    if ([10, 11, 12, 13, 21, 22, 52, 53, 54, 55, 56, 71, 72].includes(c)) return 'Moyenne';
    if ((c >= 61 && c <= 69) || c === 76 || (c >= 81 && c <= 86)) return 'Défavorisée';
    return 'Non renseignée'; }
  if (/cadre|ingenieur|profession liberale|chef d entreprise|professeur|enseignant|instituteur/.test(t)) return 'Très favorisée';
  if (/technicien|infirmi|profession intermediaire|contremaitre|agent de maitrise|educateur/.test(t)) return 'Favorisée';
  if (/agricult|exploitant|artisan|commer|employe|policier|militaire|secretaire/.test(t)) return 'Moyenne';
  if (/ouvrier|chauffeur|chomeur|sans activite|sans emploi|au foyer|inactif/.test(t)) return 'Défavorisée';
  return 'Non renseignée';
}
// Alpha 0.73.3 (constat 79) : la profession est rangée dans la famille protégée « familiales » ; les deux graphiques ne s'affichent qu'à un profil
// qui la lit, pour tout l'établissement (jamais pour une classe choisie) et à partir de SEUIL_STATS_FORM élèves ; une profession citée moins de
// SEUIL_MODALITE fois rejoint « Autres professions » : aucun chiffre ne désigne une famille
const SEUIL_STATS_FORM = 10, SEUIL_MODALITE = 5;
function statsFormHTML(L, n) {
  const c1 = COL_F('r1_csp');
  if (!voitFamille() || S.statClasse || L.length < SEUIL_STATS_FORM || !infoPresente('r1_csp') || !L.some(e => !vide(e[c1]))) return '';
  const g = compter(L, e => groupePCS(e[c1])).sort((a, b) => PCS_GROUPES.indexOf(a[0]) - PCS_GROUPES.indexOf(b[0]));
  const brut = compter(L, e => [1, 2, 3].map(k => texteForm(e[COL_F(`r${k}_csp`)]).trim()).filter(Boolean)).filter(([k]) => k !== 'Non renseigné');
  const autres = brut.filter(([, v]) => v < SEUIL_MODALITE).reduce((t, [, v]) => t + v, 0);
  const prof = [...brut.filter(([, v]) => v >= SEUIL_MODALITE), ...(autres ? [['Autres professions', autres]] : [])];
  return barres('Origine sociale', g, { total: n, couleur: '#6b4c9a', note: 'D’après la profession du responsable 1, regroupée comme au ministère de l’Éducation nationale (DEPP) : très favorisée, favorisée, moyenne, défavorisée. Affiché pour tout l’établissement seulement.' })
    + barres('Professions des responsables', prof, { couleur: '#5d6b64', max: 10, note: `Chaque responsable compte une fois ; une profession citée moins de ${SEUIL_MODALITE} fois est comptée dans « Autres professions ».` });
}
