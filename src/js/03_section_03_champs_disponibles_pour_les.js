// =====================================================================
// 3. Champs disponibles pour les tableaux de travail (lecture seule)
// =====================================================================
// colonne refusée par Grist alors que le profil est autorisé (installation pas complétée) : « non communiqué » aussi, jamais vide ni « Non »
const besoinOuiNon = (e, k) => (besoinLu(k) ? ouiNon(e[COL[k]]) : NON_COMMUNIQUE);
// P56 : les autorisations sont désignées par leur clé (colAut, module 01), plus par leur rang dans la liste ; une clé inconnue arrête le
// chargement du module au lieu de montrer une autre autorisation. Les identifiants des champs (« sortie », « mercredi », « photo », « image »)
// ne changent pas : les tableaux de travail déjà enregistrés les relisent tels quels.
const AUT_TABLEAUX = { sortie: colAut('sortieSansCours'), mercredi: colAut('sortieMercredi'), photo: colAut('photos'), image: colAut('image') };
// Dernier élément facultatif (P64) : clé d'une information du formulaire (Administration › Formulaire) ; le champ n'est proposé que si elle est
// reliée à une question (majSourcesForm, module 29). Sans dossier lu, tout reste proposé, comme avant.
const SOURCES = [
  ['Identité', 'nom', 'Nom', e => maj(e[COL.nom])],
  ['Identité', 'prenom', 'Prénom', e => e[COL.prenom]],
  ['Identité', 'civilite', 'Civilité', e => e[COL.civilite]],
  ['Identité', 'naissance', 'Date de naissance', e => date(e[COL.naissance])],
  ['Identité', 'age', 'Âge', e => age(e[COL.naissance]) ?? ''],
  ['Identité', 'majeur', 'Majeur', e => { const a = age(e[COL.naissance]); return a === null ? '' : a >= 18 ? 'Oui' : 'Non'; }],
  ['Identité', 'nationalite', 'Nationalité', e => e[COL.nationalite]],
  ['Identité', 'dossier', 'N° de dossier', e => e[COL.dossier]],
  ['Scolarité', 'classe', 'Classe', e => e[COL.classe]],
  ['Scolarité', 'regime', 'Régime', e => e[COL.regime]],
  ['Scolarité', 'inscription', 'Inscription / réinscription', e => e[COL.inscription]],
  ['Scolarité', 'lv', 'Langue vivante', e => e[COL.lv]],
  ['Scolarité', 'options', 'Options', e => e[COL.options]],
  ['Scolarité', 'etab', 'Établissement d’origine', e => etab(e)],
  ['Scolarité', 'classeOrigine', 'Classe d’origine', e => e[COL.classeOrigine]],
  ['Contacts', 'telEleve', 'Téléphone élève', e => e[COL.tel]],
  ['Contacts', 'emailEleve', 'Email élève', e => e[COL.email]],
  ['Contacts', 'cp', 'Code postal', e => adresseEleve(e).cp || ''],   // P57 ; l'adresse complète, le responsable 3, le lien du responsable 2 et les téléphones professionnels viennent du formulaire (f_adresse, f_r3_nom…)
  ['Contacts', 'commune', 'Commune', e => adresseEleve(e).commune],
  ['Contacts', 'departement', 'Département', e => adresseEleve(e).dep],
  ['Contacts', 'resp1', 'Responsable 1', e => nomResp(e, 1)],
  ['Contacts', 'resp1lien', 'Lien responsable 1', e => e[RESP(1).lien]],
  ['Contacts', 'resp1tel', 'Téléphone responsable 1', e => e[RESP(1).tel]],
  ['Contacts', 'resp1email', 'Email responsable 1', e => e[RESP(1).email]],
  ['Contacts', 'resp2', 'Responsable 2', e => nomResp(e, 2)],
  ['Contacts', 'resp2tel', 'Téléphone responsable 2', e => e[RESP(2).tel]],
  ['Contacts', 'resp2email', 'Email responsable 2', e => e[RESP(2).email]],
  // famille protégée « besoins » (alpha 0.73.3) : « non communiqué » pour un profil sans « Besoins particuliers » (et '' si la colonne manque : jamais « Non »)
  ['Besoins particuliers', 'pap', 'PAP', e => besoinOuiNon(e, 'pap'), 'besoins'],
  ['Besoins particuliers', 'pai', 'PAI', e => besoinOuiNon(e, 'pai'), 'besoins'],
  ['Besoins particuliers', 'pps', 'PPS', e => besoinOuiNon(e, 'pps'), 'besoins'],
  ['Besoins particuliers', 'amenagement', 'Aménagement d’épreuve', e => besoinOuiNon(e, 'amenagement'), 'besoins'],
  ['Vie scolaire', 'sortie', 'Sortie sans cours autorisée', e => concerne(e, AUT_TABLEAUX.sortie) ? ouiNon(e[AUT_TABLEAUX.sortie]) : 'Non concerné'],
  ['Vie scolaire', 'mercredi', 'Sortie mercredi après-midi', e => ouiNon(e[AUT_TABLEAUX.mercredi])],
  ['Vie scolaire', 'photo', 'Photos scolaires', e => ouiNon(e[AUT_TABLEAUX.photo])],
  ['Vie scolaire', 'image', 'Droit à l’image', e => ouiNon(e[AUT_TABLEAUX.image])],
  ['Vie scolaire', 'vehicule', 'Véhiculé', e => ouiNon(e[COL.vehicule])],
  // P64 : propres à certains formulaires ; proposés seulement si l'information est reliée à une question
  ['Vie scolaire', 'alesa', 'Adhésion ALESA', e => ouiNon(e[COL.alesa]), '', 'alesa'],
  ['Vie scolaire', 'bourse', 'Demande de bourse papier', e => ouiNon(e[COL.bourse]), '', 'bourse'],
  ['Suivi et pensions', 'cas', 'Cas particulier', e => cas(e).length ? 'Oui' : ''],
  ['Suivi et pensions', 'casMotifs', 'Motif du cas particulier', e => cas(e).join(' ; ')],
  ['Suivi et pensions', 'arrivee', 'Date d’arrivée', e => e[P.arrivee] || ''],
  ['Suivi et pensions', 'statut', 'Statut', e => statutEleve(e)],
  ['Suivi et pensions', 'boursier', 'Boursier', e => e[P.boursier] || ''],
  ['Suivi et pensions', 'paiement', 'Mode de paiement (saisi)', e => e[P.paiement] || ''],
  ['Suivi et pensions', 'sexe', 'Fille / garçon', e => ({ F: 'Fille', G: 'Garçon' })[sexe(e)] || ''],
].map(([groupe, id, label, get, prot, si]) => ({ groupe, id, label, get, ...(prot ? { prot } : {}), ...(si ? { si } : {}) }));   // prot : famille protégée (voitProtege, module 29)
const SOURCE = Object.fromEntries(SOURCES.map(s => [s.id, s]));
// Champs soumis à une information du formulaire (si) et rang de chaque champ dans la liste d'origine, pour les retirer et les remettre à leur place
const RANG_SOURCE = new Map(SOURCES.map((s, i) => [s.id, i])), SOURCES_SI = SOURCES.filter(s => s.si);
const TYPES = { texte: 'Texte', case: 'Case à cocher', nombre: 'Nombre', choix: 'Liste de choix', date: 'Date' };

