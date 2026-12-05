// =====================================================================
// 25. Secrétariat : dossier scolaire (alpha 0.63)
// =====================================================================
// Le dossier d'inscription papier est numérisé et rangé sur Fichiers : le widget ne garde que le lien de partage de chaque pièce,
// son état (reçue, à vérifier, non conforme, manquante, non concernée), sa date de validité et une note.
// Table Dossier_scolaire : une ligne par élève et par pièce ; une ligne réservée (Dossier « _referentiel ») range la liste des pièces.
// Chaque rubrique est rattachée à un service : ses pièces s'affichent aussi, en raccourci, dans ce service (pensions, infirmerie,
// fiche élève › Vie scolaire). Les règles Grist lisent la colonne Service : chaque service ne voit que ses pièces.
const SERVICES_DOSSIER = [['secretariat', 'Secrétariat seulement'], ['intendance', 'Intendance'], ['infirmerie', 'Infirmerie'], ['viesco', 'Vie scolaire']];
const DOMAINE_SERVICE_DSC = { intendance: 'Intendance', infirmerie: 'Infirmerie', viesco: 'Vie_scolaire' };
const ETATS_PIECE = [['', 'À traiter', 'pas encore reçue ni vérifiée'], ['recu', 'Reçue', 'reçue et conforme'], ['verifier', 'À vérifier', 'reçue, à contrôler'],
  ['probleme', 'Non conforme', 'expirée, illisible, recto seulement…'], ['manquant', 'Manquante', 'à réclamer à la famille'], ['nc', 'Non concerné', 'sans objet pour cet élève']];
const SYMBOLE_ETAT = { '': '', recu: '✓', verifier: '?', probleme: '!', manquant: '✕', nc: '/' };
const libelleEtat = s => (ETATS_PIECE.find(x => x[0] === (s || '')) || ETATS_PIECE[0])[1];
// La colonne Statut peut être réécrite dans Grist : seul un état de la liste est repris (il devient une classe CSS des gommettes), sinon « à traiter »
const ETATS_CONNUS = new Set(ETATS_PIECE.map(x => x[0]));
const statutSur = s => (ETATS_CONNUS.has(s) ? s : '');
const libelleDe = (liste, k) => (liste.find(x => x[0] === k) || [k, k])[1];
const CONDITIONS_PIECE = [['vehicule', 'élèves véhiculés'], ['interne', 'internes'], ['demi', 'demi-pensionnaires'], ['prelevement', 'familles prélevées'], ['mineur', 'élèves mineurs'],
  ['majeur', 'élèves majeurs'], ['nouveau', 'nouveaux inscrits'], ['boursier', 'boursiers'], ['apprenti', 'apprentis']];
const COULEURS_RUBRIQUE = ['#6B3D96', '#B5830A', '#A3305A', '#00877A', '#716043', '#0e7490', '#6A6AF4', '#000091', '#4b5563'];
// Liste type : une proposition de départ, rangée dans la table dès qu'on l'enregistre (chaque établissement l'adapte)
const LISTE_TYPE_DOSSIER = () => ({
  rubriques: [{ id: 'sec', nom: 'Secrétariat pédagogique', couleur: '#6B3D96', service: 'secretariat' }, { id: 'int', nom: 'Intendance', couleur: '#B5830A', service: 'intendance' },
    { id: 'inf', nom: 'Infirmerie', couleur: '#A3305A', service: 'infirmerie' }, { id: 'vs', nom: 'Vie scolaire', couleur: '#00877A', service: 'viesco' },
    { id: 'asso', nom: 'Association des élèves', couleur: '#716043', service: 'secretariat' }],
  pieces: [{ id: 'recap', nom: 'Fiche récapitulative', court: 'Fiche récap.', rubrique: 'sec' }, { id: 'livret', nom: 'Livret de famille', court: 'Livret fam.', rubrique: 'sec' },
    { id: 'identite', nom: 'Pièce d’identité', court: 'Identité', rubrique: 'sec', validite: true },
    { id: 'jdc', nom: 'Attestation de la journée défense et citoyenneté (JDC)', court: 'JDC', rubrique: 'sec' },
    { id: 'engagement', nom: 'Fiche d’engagement financier', court: 'Engagement', rubrique: 'int' }, { id: 'mandat', nom: 'Mandat de prélèvement', court: 'Mandat', rubrique: 'int', conditions: ['prelevement'] },
    { id: 'rib', nom: 'RIB', court: 'RIB', rubrique: 'int' },
    { id: 'secu', nom: 'Attestation de sécurité sociale', court: 'Sécu', rubrique: 'inf' }, { id: 'vaccin', nom: 'Carnet de vaccination', court: 'Vaccins', rubrique: 'inf' },
    { id: 'hopital', nom: 'Autorisation d’hospitalisation', court: 'Hôpital', rubrique: 'inf' },
    { id: 'assurance', nom: 'Assurance scolaire', court: 'Assur. sco.', rubrique: 'vs', validite: true }, { id: 'cartegrise', nom: 'Carte grise', court: 'Carte grise', rubrique: 'vs', conditions: ['vehicule'] },
    { id: 'assurvehicule', nom: 'Assurance du véhicule', court: 'Assur. véh.', rubrique: 'vs', conditions: ['vehicule'], validite: true },
    { id: 'cotisation', nom: 'Cotisation (chèque)', court: 'Cotisation', rubrique: 'asso' }],
});
// Pièces saisies avant l'alpha 0.63 : intendance (statut + lien) et fiche santé (lien) ; lues en secours, puis reprises dans le dossier
const ANCIENNES_PIECES = { engagement: ['Garant', 'Lien_engagement'], mandat: ['Mandat', 'Lien_mandat'], rib: ['RIB', 'Lien_RIB'], hopital: ['docs', 'hopital'], vaccin: ['docs', 'vaccin'], secu: ['docs', 'secu'] };
const STATUT_ANCIEN = { 'OK': 'recu', 'Problème': 'probleme', 'À vérifier': 'verifier', 'Sans objet': 'nc' };
const COLS_DSC = ['Dossier', 'Piece', 'Libelle', 'Service', 'Statut', 'Lien', 'Validite', 'Note', 'Donnees'];
// Examens (alpha 0.68) : rangés dans la même table, sans nouvelle règle Grist. Lignes « examen:… » par élève (colonne Service lue par les règles) :
// « examen:fiche » (scan de la fiche d'inscription signée, secrétariat), « examen:eps » (dispense d'EPS et son certificat : infirmerie et secrétariat),
// « examen:amenagements » (aménagements d'épreuve : secrétariat et infirmerie). Une ligne « _examens » range les dates limites par classe (lisible par tous).
const PIECES_EXAMEN = [{ id: 'examen:fiche', nom: 'Fiche d’inscription à l’examen signée', court: 'Fiche signée', rubrique: '_exa' },
  { id: 'examen:eps', nom: 'Dispense d’EPS (certificat)', court: 'Dispense EPS', rubrique: '_exa_inf' }];
const RUBRIQUES_EXAMEN = { _exa: { id: '_exa', nom: 'Examens', couleur: '#6B3D96', service: 'secretariat' }, _exa_inf: { id: '_exa_inf', nom: 'Examens · infirmerie', couleur: '#A3305A', service: 'infirmerie' } };
const pieceDsc = pid => refDossier().pieces.find(x => x.id === pid) || PIECES_EXAMEN.find(x => x.id === pid) || null;

// ----- Lecture et écriture -----
let _dscEnLecture = 0;   // P86 : lectures de la table en cours
let _dscLectures = 0;    // P86 : avance au début et à la fin de chaque lecture (ecrireDsc : une lecture a-t-elle touché la copie pendant l'écriture ?)
let _dscMajLocale = false;   // P86 : la copie en mémoire a reçu une écriture sans être relue depuis (voir lireAvantDsc)
let _dscDouteuse = false;    // P86 : la dernière lecture posée a échoué : la copie est vide, Grist peut-être pas (lireAvantDsc relit avant d'écrire)
const _ordreDsc = ordreLectures();
// La copie d'UNE lecture, construite à part (L : lignes de la table ; aucune : copie vide). Chaque service peut créer des lignes à son propre
// service (règles Grist) : seules comptent la liste des pièces et les dates d'examen à Service vide (réservées au dossier scolaire et à
// l'administration), et pour une pièce, la ligne rangée au service attendu ; une autre ligne ne remplace rien.
function copieDsc(L = []) {
  const C = { dsc: new Map(), dscAnnexes: new Map(), dscRefLigne: null, dscRefSauve: null, exaRefLigne: null, exaRef: null,
    dscDoublons: new Set() };   // P86 : pièces qui ont plusieurs lignes (la dernière l'emporte) ; en retirer une demande une relecture
  L.forEach(r => {
    if (r.Dossier === '_referentiel' && !r.Service) { C.dscRefLigne = r; try { C.dscRefSauve = nettoyerRefDossier(JSON.parse(r.Donnees || 'null')); } catch (e) { C.dscRefSauve = null; } }
    if (r.Dossier === '_examens' && !r.Service) { C.exaRefLigne = r; try { C.exaRef = JSON.parse(r.Donnees || 'null'); } catch (e) { C.exaRef = null; } }
  });
  const R = refDossierDe(C.dscRefSauve), attendu = Object.fromEntries([...R.pieces.map(p => [p.id, servicePiece(R, p)]), ...Object.entries(SERVICE_EXAMEN)]);
  L.forEach(r => {
    if (r.Dossier === '_referentiel' || r.Dossier === '_examens') return;
    const k = String(r.Dossier);
    if (String(r.Piece || '').startsWith('annexe:')) { if (!C.dscAnnexes.has(k)) C.dscAnnexes.set(k, []); C.dscAnnexes.get(k).push(r); return; }
    if (attendu[r.Piece] && r.Service !== attendu[r.Piece]) return;
    if (C.dsc.has(`${k}|${r.Piece}`)) C.dscDoublons.add(`${k}|${r.Piece}`);
    C.dsc.set(`${k}|${r.Piece}`, r);
  });
  return C;
}
// P89 : rend la table telle que Grist vient de la donner (ou null) : majDonneesExamen (section Examens), qui la relit juste avant d'écrire, la
// transmet comme état d'avant (opts.avant, module 21) au lieu de la faire lire une seconde fois.
// P86 : chaque lecture est posée en une fois, à son arrivée (ordreLectures, module 02) : S.dsc, S.dscAnnexes, la liste des pièces et les dates
// d'examen sont remplacés ensemble, jamais remplis par deux lectures à la fois (une pièce annexe y était alors rangée deux fois). Jusque-là, la
// copie précédente reste en place (la toute première lecture pose une copie vide à son départ). Lecture échouée ou table absente : copie vide,
// sans date (S.dscLuLe = 0 : aucune mise à jour locale par-dessus, majLocaleDsc) ; échouée, elle est en plus tenue pour douteuse (lireAvantDsc).
async function chargerDossierScolaire() {
  const n = _ordreDsc.depart(), partie = Date.now();
  let lue = null, C = null, echec = false;
  if (!S.dsc) Object.assign(S, copieDsc());
  _dscEnLecture++; _dscLectures++;   // P86 : une copie qu'une lecture va remplacer ne reçoit pas de mise à jour locale (majLocaleDsc)
  try {
    const tables = await listerTables();
    if (tables.includes(T_DSC)) { lue = await grist.docApi.fetchTable(T_DSC); C = copieDsc(enLignes(lue)); }
  } catch (e) { lue = null; C = null; echec = true; /* table non lisible avec ce profil : les raccourcis restent vides */ }
  finally { _dscEnLecture--; _dscLectures++; }
  if (!_ordreDsc.arrivee(n)) return chargerDossierScolaire();   // une lecture partie après celle-ci est déjà posée : celle-ci est refaite
  Object.assign(S, C || copieDsc());
  S.dscLuLe = lue ? partie : 0;      // P86 : heure de départ de la lecture posée (voir FRAICHEUR_DSC) ; 0 : copie vide, non datée
  _dscDouteuse = echec; _dscMajLocale = false;
  return lue;
}
async function assurerTableDossier() {
  if (!(await structureModifiable())) return;
  const tables = await listerTables(); if (tables.includes(T_DSC)) return;
  await appliquerActions([['AddTable', T_DSC, [...COLS_DSC.map(c => col(c)), col('Modifie_le', 'DateTime:Europe/Paris'), col('Modifie_par'), col('Eleve')]]]);
  for (const d of [['ModifyColumn', T_DSC, 'Modifie_le', { formula: 'NOW()', recalcWhen: 2 }], ['ModifyColumn', T_DSC, 'Modifie_par', { formula: FORMULE_AUTEUR, recalcWhen: 2 }]]) {
    try { await appliquerActions([d]); } catch (e) { /* ignoré */ }
  }
  await colonneEleveCalculee(T_DSC);
}
// P86 : après l'écriture d'UNE ligne (pièce, annexe, données d'examen, dates limites), la copie en mémoire reçoit ce qui vient d'être envoyé et
// le numéro de ligne rendu par Grist, au lieu de relire toute la table après chaque écriture. La table est relue comme avant :
//  - à la première écriture de la session : elle donne le texte que Grist écrit dans Modifie_par pour la personne connectée (affiché dans la bulle
//    et la fenêtre d'une pièce), contrôlé (il finit par son adresse, écriture datée de l'instant) ; non reconnu, la table est relue à chaque fois ;
//  - quand le résultat ne se déduit pas de l'écriture : ligne introuvable en mémoire, pièce à plusieurs lignes retirée, liste des pièces, ligne qui
//    change de place ou de service au point de ne plus être lue par ce profil, numéro de ligne non rendu ;
//  - quand la dernière lecture de la table a plus de 30 secondes (FRAICHEUR_DSC) : la copie ne doit jamais vieillir beaucoup plus qu'avant,
//    quand chaque enregistrement la rafraîchissait (pièces annexes, modifiées ou retirées par leur numéro de ligne) ;
//  - quand une lecture de la table est en cours au retour de l'écriture, ou a commencé ou fini pendant l'écriture (page ouverte, « ↶ Annuler »,
//    autre saisie) : elle a pu rapporter l'état d'avant, ou déjà la ligne écrite, qui serait alors rangée deux fois (ecrireDsc, _dscLectures) ;
//  - quand la copie n'est pas datée (dernière lecture échouée, ou table absente : S.dscLuLe = 0), ou que la ligne y figure plus d'une fois
//    parmi les pièces annexes : une copie fausse ne se répare pas par une mise à jour locale ;
//  - après une écriture refusée (ecrireDsc) : la copie en mémoire était peut-être périmée.
// La relecture d'après écriture servait aussi de contrôle à l'enregistrement suivant : c'est d'après la copie en mémoire qu'une pièce ou les dates
// limites d'examen sont créées, modifiées ou retirées, et une ligne créée entre-temps par une autre personne ne doit pas être créée une seconde
// fois. Quand cette relecture n'a plus lieu, la table est donc lue AVANT d'écrire (lireAvantDsc) : même nombre de lectures qu'avant pour une
// création, une de moins pour une modification ou un retrait (la table lue sert aussi d'état d'avant pour « ↶ Annuler »), et les saisies d'une
// autre personne sur les pièces sont vues à chaque enregistrement, comme avant.
const FRAICHEUR_DSC = 30000;
// La date de modification écrite en mémoire est l'heure de Grist : l'écart entre son horloge et celle du poste est relevé en même temps que l'auteur.
let _auteurDsc = null;   // { moi, colonnes, par, decalage } : appris à la première écriture ; jamais repris pour un autre compte
const lignesDscEnMemoire = () => [...S.dsc.values(), ...[...S.dscAnnexes.values()].flat(), S.dscRefLigne, S.exaRefLigne].filter(Boolean);
function apprendreAuteurDsc(id) {
  const r = lignesDscEnMemoire().find(x => x.id === id); if (!r) return;
  const moi = S.moiExact || null;
  if (!('Modifie_par' in r) && !('Modifie_le' in r)) { _auteurDsc = { moi, colonnes: false }; return; }   // colonnes non lues : rien à afficher
  if (moi && typeof r.Modifie_par === 'string' && r.Modifie_par.endsWith(`(${moi})`) && typeof r.Modifie_le === 'number' && Math.abs(Date.now() / 1000 - r.Modifie_le) < 300)
    _auteurDsc = { moi, colonnes: true, par: r.Modifie_par, decalage: r.Modifie_le - Date.now() / 1000 };
}
function majLocaleDsc(action, retour) {
  const [op, t] = action, A = _auteurDsc;
  if (t !== T_DSC || !A || A.moi !== (S.moiExact || null)) return false;
  if (_dscEnLecture || !(Date.now() - S.dscLuLe < FRAICHEUR_DSC)) return false;
  const trace = A.colonnes ? { Modifie_le: Date.now() / 1000 + A.decalage, Modifie_par: A.par } : {};
  const R = refDossier(), attendu = Object.fromEntries([...R.pieces.map(p => [p.id, servicePiece(R, p)]), ...Object.entries(SERVICE_EXAMEN)]);
  const cleDe = r => `${r.Dossier}|${r.Piece}`, annexe = r => String(r.Piece || '').startsWith('annexe:'), reglage = r => r.Dossier === '_referentiel' || r.Dossier === '_examens';
  // la ligne serait-elle rangée au même endroit par chargerDossierScolaire, et lue par ce profil ?
  const lisible = r => peutVoirServiceDsc(r.Service) && (annexe(r) || !(attendu[r.Piece] && r.Service !== attendu[r.Piece]));
  if (op === 'AddRecord') {
    const id = retour, r = { id, ...action[3], ...trace };
    if (!(Number(id) > 0)) return false;
    if (r.Dossier === '_examens' && !r.Service && !S.exaRefLigne) { S.exaRefLigne = r; try { S.exaRef = JSON.parse(r.Donnees || 'null'); } catch (e) { S.exaRef = null; } return true; }
    if (reglage(r) || !lisible(r)) return false;
    const k = String(r.Dossier);
    if (annexe(r)) { if (!S.dscAnnexes.has(k)) S.dscAnnexes.set(k, []); S.dscAnnexes.get(k).push(r); return true; }
    if (S.dsc.has(cleDe(r))) S.dscDoublons.add(cleDe(r));
    S.dsc.set(cleDe(r), r); return true;
  }
  const id = action[2];
  // une ligne rangée plus d'une fois parmi les pièces annexes (copie déjà fausse) ne se corrige pas par une mise à jour locale : la table est relue
  if ([...S.dscAnnexes.values()].flat().filter(x => x.id === id).length > 1) return false;
  if (op === 'UpdateRecord') {
    const champs = action[3];
    if ('Dossier' in champs || 'Piece' in champs) return false;
    if (S.exaRefLigne && S.exaRefLigne.id === id) { if ('Service' in champs) return false;
      Object.assign(S.exaRefLigne, champs, trace); if ('Donnees' in champs) { try { S.exaRef = JSON.parse(S.exaRefLigne.Donnees || 'null'); } catch (e) { S.exaRef = null; } } return true; }
    const r = [...S.dsc.values(), ...[...S.dscAnnexes.values()].flat()].find(x => x.id === id);
    if (!r || reglage(r) || !lisible({ ...r, ...champs })) return false;
    Object.assign(r, champs, trace); return true;
  }
  if (op === 'RemoveRecord') {
    const r = [...S.dsc.values()].find(x => x.id === id);
    if (r) { if (S.dscDoublons.has(cleDe(r))) return false; S.dsc.delete(cleDe(r)); return true; }
    for (const [k, L] of S.dscAnnexes) { const i = L.findIndex(x => x.id === id); if (i >= 0) { L.splice(i, 1); if (!L.length) S.dscAnnexes.delete(k); return true; } }
  }
  return false;
}
// P86 : à appeler juste avant de choisir entre créer, modifier et retirer une ligne d'après la copie en mémoire (pièce, dates limites d'examen).
// La table est relue quand la copie ne le sera pas après l'écriture (mise à jour locale possible : auteur appris pour ce compte), ne l'a pas
// été depuis une écriture précédente, ou vient d'une lecture échouée (copie vide, douteuse). Sinon rien n'est lu ici : la table est relue après
// chaque écriture, comme avant. Rend la table telle que Grist vient de la donner (état d'avant à transmettre, opts.avant du module 21), ou null
// quand rien n'avait à être lu ou que la table est absente. Une lecture restée sans réponse alors que la table existe (demande perdue, table
// illisible) arrête l'enregistrement : écrire d'après une copie vide créerait une seconde ligne pour la même pièce, ou une seconde ligne de dates
// limites (lireDscPourEcrire ; arreterSansLecture, module 02).
const majLocalePossibleDsc = () => !!_auteurDsc && _auteurDsc.moi === (S.moiExact || null);
async function lireDscPourEcrire() {
  const lue = await chargerDossierScolaire();
  if (!lue) await arreterSansLecture(T_DSC, 'le dossier scolaire n’a pas pu être relu');
  return lue;
}
async function lireAvantDsc() { return majLocalePossibleDsc() || _dscMajLocale || _dscDouteuse ? lireDscPourEcrire() : null; }
// Écrit UNE ligne du dossier scolaire puis met la copie en mémoire à jour (apresEcritureDsc). Écriture refusée : la table est relue, puis l'erreur
// remonte à l'appelant comme avant.
async function ecrireDsc(action, opts = {}) {
  const n0 = _dscLectures;
  let reponse; try { reponse = await appliquerActions([action], opts); } catch (err) { await chargerDossierScolaire(); throw err; }
  await apresEcritureDsc(action, reponse, _dscLectures === n0);
}
// Après appliquerActions([action]) réussi, avec sa réponse. « seule » : aucune lecture de la table n'a commencé ni fini pendant l'écriture ;
// sinon la copie en mémoire a pu être remplacée entre-temps, et la table est relue (dans le doute, relire).
async function apresEcritureDsc(action, reponse, seule = true) {
  if (!action) return;
  let fait = false; try { fait = seule && majLocaleDsc(action, ((reponse && reponse.retValues) || [])[0]); } catch (e) { fait = false; }
  if (fait) { _dscMajLocale = true; return; }
  await chargerDossierScolaire();
  if (!_auteurDsc || _auteurDsc.moi !== (S.moiExact || null)) { _auteurDsc = null; const id = action[0] === 'AddRecord' ? ((reponse && reponse.retValues) || [])[0] : action[0] === 'UpdateRecord' ? action[2] : null; if (id) apprendreAuteurDsc(id); }
}
// La ligne « _referentiel » est lisible par tous et peut être réécrite dans Grist par tout service qui complète le dossier : la liste relue est
// reconstruite champ par champ, dans la forme qu'enregistrerRefDossier écrit (couleur #hex, service de la liste, textes et listes de textes).
// Fonction pure ; null : pas de liste enregistrée (la liste type sert alors).
const texteDsc = v => (typeof v === 'string' ? v : typeof v === 'number' && Number.isFinite(v) ? String(v) : '');
const listeDsc = v => (Array.isArray(v) ? v.map(texteDsc).filter(Boolean) : []);
function nettoyerRefDossier(R) {
  const objet = x => !!x && typeof x === 'object' && !Array.isArray(x);
  if (!objet(R) || !Array.isArray(R.pieces) || !Array.isArray(R.rubriques)) return null;
  return { rubriques: R.rubriques.filter(objet).map(r => ({ id: texteDsc(r.id), nom: texteDsc(r.nom), couleur: couleurSure(r.couleur, '#666'), service: SERVICES_DOSSIER.some(s => s[0] === r.service) ? r.service : 'secretariat' })),
    pieces: R.pieces.filter(objet).map(p => ({ id: texteDsc(p.id), nom: texteDsc(p.nom), court: texteDsc(p.court), rubrique: texteDsc(p.rubrique), validite: !!p.validite,
      conditions: listeDsc(p.conditions), classes: listeDsc(p.classes), regimes: listeDsc(p.regimes) })) };
}
function refDossierDe(sauve) {
  const R = sauve && Array.isArray(sauve.pieces) && Array.isArray(sauve.rubriques) ? sauve : null;
  return { ...(R || LISTE_TYPE_DOSSIER()), type: !R };
}
function refDossier() { return refDossierDe(S.dscRefSauve); }
const rubriqueDe = (R, p) => RUBRIQUES_EXAMEN[p.rubrique] || R.rubriques.find(r => r.id === p.rubrique) || { id: '', nom: 'Sans rubrique', couleur: '#666', service: 'secretariat' };
const servicePiece = (R, p) => rubriqueDe(R, p).service || 'secretariat';
const piecesService = svc => { const R = refDossier(); return R.pieces.filter(p => servicePiece(R, p) === svc); };
// Droits : le dossier complet (droit « Dossier scolaire »), ou les pièces de son service
const voitDossier = () => niveau('Dossier_scolaire') !== 'Aucun';
const peutVoirServiceDsc = s => voitDossier() || (!!DOMAINE_SERVICE_DSC[s] && niveau(DOMAINE_SERVICE_DSC[s]) !== 'Aucun');
const peutModifierServiceDsc = s => peutModifier('Dossier_scolaire') || (!!DOMAINE_SERVICE_DSC[s] && peutModifier(DOMAINE_SERVICE_DSC[s]));
const peutReglerDossier = () => peutModifier('Dossier_scolaire') || peutModifier('Administration');
const peutCompleterDossier = () => peutModifier('Dossier_scolaire') || Object.values(DOMAINE_SERVICE_DSC).some(peutModifier);

// Pièce demandée à cet élève ? (classes, régimes et conditions de la pièce ; aucune restriction = tous les élèves)
function modePreleve(e) { if (e[P.paiement]) return e[P.paiement] === 'Prélevé'; const v = String(e[COL.modePaiement] || '').trim(); return v ? /pr[ée]l[eè]v|banque|sepa|mandat/i.test(v) : null; }
function pieceConcerne(p, e) {
  if (p.id === 'examen:fiche') return !!examenDeClasse(e[COL.classe]);
  if (p.id === 'examen:eps') return !!dispenseEPS(e);
  if ((p.classes || []).length && !p.classes.includes(e[COL.classe])) return false;
  if ((p.regimes || []).length && !p.regimes.includes(e[COL.regime])) return false;
  const T = { vehicule: () => bool(e[COL.vehicule]) === true, interne: () => estCategorie(e, 'interne', 'interne-externe'), demi: () => estCategorie(e, 'demi-pension'),
    prelevement: () => modePreleve(e) !== false, mineur: () => (age(e[COL.naissance]) ?? 0) < 18, majeur: () => (age(e[COL.naissance]) ?? 0) >= 18,
    nouveau: () => e[COL.inscription] === 'Inscription', boursier: () => boursier(e), apprenti: () => estApprentissage(e[COL.classe]) };
  return (p.conditions || []).every(c => (T[c] || (() => true))());
}
function pieceAncienne(e, id) {
  const a = ANCIENNES_PIECES[id]; if (!a) return null; const d = String(e[COL.dossier]);
  if (a[0] === 'docs') { const u = lienSur((((S.santeMaj && S.santeMaj.get(d)) || {}).docs || {})[a[1]]); return u ? { statut: 'recu', lien: u, validite: '', note: '', ancienne: true } : null; }
  const I = S.intendance && S.intendance.get(d); if (!I) return null;
  const st = statutSur(STATUT_ANCIEN[I[a[0]]]), u = lienSur(I[a[1]]);
  return st || u ? { statut: st || 'recu', lien: u, validite: '', note: '', ancienne: true } : null;
}
// État d'une pièce pour un élève : saisie du dossier, sinon ancienne saisie, sinon « à traiter » (ou « non concerné » par la règle de la pièce)
function etatPiece(e, p) {
  const r = (S.dsc || new Map()).get(`${e[COL.dossier]}|${p.id}`);
  const base = r ? { statut: statutSur(r.Statut), lien: lienSur(r.Lien), validite: String(r.Validite || ''), note: String(r.Note || ''), par: r.Modifie_par, le: r.Modifie_le, ligne: r }
    : pieceAncienne(e, p.id) || { statut: '', lien: '', validite: '', note: '' };
  if (!r && !base.ancienne && !pieceConcerne(p, e)) return { ...base, statut: 'nc', auto: true };
  const v = dmy(base.validite), auj = aujourdhuiUTC(), expire = !!v && v < auj;
  return { ...base, expire, bientot: !!v && !expire && (v - auj) / 864e5 <= 30 };
}
const etatEffectif = s => (s.statut === 'recu' && s.expire ? 'probleme' : s.statut || '');
const pieceRecue = s => etatEffectif(s) === 'recu';
const pieceManquante = s => ['', 'manquant'].includes(etatEffectif(s));
const pieceAVerifier = s => ['verifier', 'probleme'].includes(etatEffectif(s));
// (P90 : etatDe permet à une page de fournir les états qu'elle a déjà calculés pour cet affichage ; sinon etatPiece)
function bilanEleve(e, pieces, etatDe = etatPiece) {
  const L = pieces.map(p => [p, etatDe(e, p)]).filter(([, s]) => s.statut !== 'nc');
  const ok = L.filter(([, s]) => pieceRecue(s)).length;
  return { total: L.length, ok, complet: L.length > 0 && ok === L.length, manque: L.filter(([, s]) => pieceManquante(s)).map(([p]) => p), verif: L.filter(([, s]) => pieceAVerifier(s)).map(([p]) => p) };
}
async function enregistrerPiece(e, p, champs) {
  await assurerTableDossier();
  const d = String(e[COL.dossier]), cle = `${d}|${p.id}`;
  const val = { Statut: champs.statut || '', Lien: String(champs.lien || '').trim(), Validite: champs.validite || '', Note: String(champs.note || '').trim() };
  const vide = !val.Statut && !val.Lien && !val.Validite && !val.Note;
  // P86 : plus de relecture de toute la table après chaque pièce (apresEcritureDsc met la copie en mémoire à jour) ; la table est alors lue juste
  // avant (lireAvantDsc) : la ligne de la pièce est cherchée dans ce que Grist vient de donner, pas dans une copie qui a pu vieillir (une pièce
  // créée entre-temps par une autre personne est modifiée, pas créée une seconde fois). Saisie vide sur une pièce sans ligne : rien à lire ni à écrire.
  const lue = S.dsc.has(cle) || !vide ? await lireAvantDsc() : null;
  const R = refDossier(), ex = S.dsc.get(cle);
  const rien = vide && !(ex && ex.Donnees);   // une ligne d'examen garde ses données (dispense, aménagements)
  const action = ex ? (rien ? ['RemoveRecord', T_DSC, ex.id] : ['UpdateRecord', T_DSC, ex.id, { ...val, Libelle: p.nom, Service: servicePiece(R, p) }])
    : rien ? null : ['AddRecord', T_DSC, null, { Dossier: d, Piece: p.id, Libelle: p.nom, Service: servicePiece(R, p), ...val, Donnees: '' }];
  if (!action) return;   // rien à écrire (pièce sans ligne, saisie vide) : la copie en mémoire n'a pas changé
  // P89 : la table lue à l'instant sert d'état d'avant pour « ↶ Annuler » et la corbeille (rien n'est attendu entre cette lecture et l'écriture)
  await ecrireDsc(action, ex ? { libelle: `pièce « ${p.nom} »`, ...(lue ? { avant: { [T_DSC]: lue } } : {}) } : {});
}
async function enregistrerRefDossier(R) {
  await assurerTableDossier();
  const propre = { rubriques: R.rubriques.map(({ id, nom, couleur, service }) => ({ id, nom: String(nom || '').trim(), couleur, service: service || 'secretariat' })),
    pieces: R.pieces.map(p => ({ id: p.id, nom: String(p.nom || '').trim(), court: String(p.court || '').trim(), rubrique: p.rubrique, validite: !!p.validite, conditions: p.conditions || [], classes: p.classes || [], regimes: p.regimes || [] })) };
  const actions = [S.dscRefLigne ? ['UpdateRecord', T_DSC, S.dscRefLigne.id, { Donnees: JSON.stringify(propre) }]
    : ['AddRecord', T_DSC, null, { Dossier: '_referentiel', Piece: '_referentiel', Libelle: 'Liste des pièces du dossier scolaire', Service: '', Statut: '', Lien: '', Validite: '', Note: '', Donnees: JSON.stringify(propre) }]];
  // Une rubrique change de service : les pièces déjà saisies suivent (les règles Grist lisent la colonne Service)
  const svc = Object.fromEntries(propre.pieces.map(p => [p.id, (propre.rubriques.find(r => r.id === p.rubrique) || {}).service || 'secretariat']));
  const maj = [...S.dsc.values()].filter(r => svc[r.Piece] && r.Service !== svc[r.Piece]);
  if (maj.length) actions.push(['BulkUpdateRecord', T_DSC, maj.map(r => r.id), { Service: maj.map(r => svc[r.Piece]) }]);
  await appliquerActions(actions, { libelle: 'liste des pièces du dossier scolaire' }); await chargerDossierScolaire();
}
const piecesAnciennesAReprendre = () => { const R = refDossier(), L = [];
  (S.eleves || []).forEach(e => R.pieces.filter(p => ANCIENNES_PIECES[p.id]).forEach(p => { if (S.dsc.has(`${e[COL.dossier]}|${p.id}`)) return; const a = pieceAncienne(e, p.id); if (a) L.push({ e, p, a }); }));
  return L; };
async function reprendreAnciennes() {
  const L = piecesAnciennesAReprendre(); if (!L.length) return 0;
  await assurerTableDossier(); const R = refDossier();
  for (let i = 0; i < L.length; i += 300) { const lot = L.slice(i, i + 300);
    await appliquerActions([['BulkAddRecord', T_DSC, lot.map(() => null), { Dossier: lot.map(x => String(x.e[COL.dossier])), Piece: lot.map(x => x.p.id), Libelle: lot.map(x => x.p.nom),
      Service: lot.map(x => servicePiece(R, x.p)), Statut: lot.map(x => x.a.statut), Lien: lot.map(x => x.a.lien), Validite: lot.map(() => ''), Note: lot.map(() => ''), Donnees: lot.map(() => '') }]], { libelle: 'reprise des pièces déjà saisies' }); }
  await chargerDossierScolaire(); return L.length;
}

// ----- Gommettes : une pastille ronde par pièce, cliquable -----
const isoDeFr = s => { const d = dmy(s); return d ? isoJ(d) : ''; };
const frDeIso = s => (/^\d{4}-\d{2}-\d{2}$/.test(s || '') ? s.split('-').reverse().join('/') : '');
function gommette(e, p, s, { edition = false, petite = false } = {}) {
  const eff = etatEffectif(s), cls = `gommette g-${eff || 'vide'}${s.expire ? ' g-expire' : s.bientot ? ' g-bientot' : ''}${s.lien ? ' g-lien' : ''}${s.note ? ' g-note' : ''}${s.auto ? ' g-auto' : ''}${petite ? ' petite' : ''}`;
  const attrs = `data-dsc-e="${idSur(e.id)}" data-dsc-p="${esc(p.id)}"`, sym = `<span class="g-sym" aria-hidden="true">${SYMBOLE_ETAT[eff] || ''}</span>`;
  const lab = esc(`${p.nom} : ${libelleEtat(eff)}${s.auto ? ' (règle de la pièce)' : ''}${s.lien ? ', document en ligne' : ''}`);
  const g = s.lien && !edition ? `<a class="${esc(cls)}" href="${esc(s.lien)}" target="_blank" rel="noopener" ${attrs} aria-label="${lab}, ouvrir le document">${sym}</a>` : `<button type="button" class="${esc(cls)}" ${attrs} aria-label="${lab}">${sym}</button>`;
  const date = p.validite && s.validite && !petite ? `<span class="g-date${s.expire ? ' expire' : s.bientot ? ' bientot' : ''}">${esc(s.validite.slice(0, 6) + s.validite.slice(8))}</span>` : '';
  return `<span class="g-boite">${g}${date}</span>`;
}
// Raccourci d'un service : ses pièces en petites gommettes, avec leur nom court
function bandeDossier(e, service) {
  if (!peutVoirServiceDsc(service)) return '';
  const P = piecesService(service); if (!P.length) return '';
  return `<div class="bande-dossier" aria-label="Dossier scolaire">${P.map(p => `<span class="bande-piece">${gommette(e, p, etatPiece(e, p), { petite: true })}<span class="bp-nom">${esc(p.court || p.nom)}</span></span>`).join('')}
    ${voitDossier() && peutVoir('dossier') ? `<button class="lien-bouton bd-lien" data-dsc-voir="${idSur(e.id)}" title="Ouvrir le dossier scolaire de l’élève">Dossier ›</button>` : ''}</div>`;
}
// Liste détaillée (fiche élève, détail de la pension, fiche santé) : gommette, nom, état, note, ouvrir et modifier
function piecesDetaillees(e, service = null, filtre = null) {
  const R = refDossier(), P = R.pieces.filter(p => (!service || servicePiece(R, p) === service) && peutVoirServiceDsc(servicePiece(R, p)) && (!filtre || filtre(p)));
  if (!P.length) return '<p class="note">Aucune pièce de dossier pour ce service (Secrétariat › Dossier scolaire › Pièces et rubriques).</p>';
  return `<ul class="pieces-liste">${P.map(p => { const s = etatPiece(e, p), eff = etatEffectif(s), svc = servicePiece(R, p);
    return `<li style="--c:${esc(rubriqueDe(R, p).couleur)}">${gommette(e, p, s)}<span class="pl-nom">${esc(p.nom)}${service || filtre ? '' : `<small>${esc(rubriqueDe(R, p).nom)}</small>`}</span>
      <span class="pl-etat e-${esc(eff || 'vide')}">${esc(libelleEtat(eff))}${s.auto ? ' <small>(règle de la pièce)</small>' : ''}${s.validite ? ` · valable jusqu’au ${esc(s.validite)}${s.expire ? ' <strong>(expirée)</strong>' : s.bientot ? ' (bientôt expirée)' : ''}` : ''}${s.ancienne ? ' <small>(saisie d’avant l’alpha 0.63)</small>' : ''}</span>
      ${s.note ? `<span class="pl-note">« ${esc(s.note)} »</span>` : ''}
      <span class="pl-actions">${s.lien ? `<a href="${esc(s.lien)}" target="_blank" rel="noopener">Ouvrir ↗</a>` : ''}${peutModifierServiceDsc(svc) ? `<button class="bouton second petit" data-dsc-modifier="${idSur(e.id)}|${esc(p.id)}">Modifier</button>` : ''}</span></li>`; }).join('')}</ul>`;
}

// ----- Bulle (survol) et fenêtre de saisie d'une pièce -----
const eleveDsc = id => (S.eleves || []).find(x => x.id === Number(id));
function bulleDossier(g) {
  const e = eleveDsc(g.dataset.dscE), R = refDossier(), p = pieceDsc(g.dataset.dscP); if (!e || !p) return;
  const s = etatPiece(e, p), eff = etatEffectif(s), rub = rubriqueDe(R, p), peut = peutModifierServiceDsc(servicePiece(R, p));
  let b = $('#dsc-bulle'); if (!b) { b = document.createElement('div'); b.id = 'dsc-bulle'; b.className = 'dsc-bulle'; b.setAttribute('role', 'tooltip'); document.body.appendChild(b); }
  b.innerHTML = `<div class="bulle-tete" style="--c:${esc(rub.couleur)}"><strong>${esc(p.nom)}</strong><span>${esc(maj(e[COL.nom]))} ${esc(e[COL.prenom] || '')}</span></div>
    <div class="bulle-etat"><span class="gommette petite g-${esc(eff || 'vide')}" aria-hidden="true"><span class="g-sym">${SYMBOLE_ETAT[eff] || ''}</span></span> ${esc(libelleEtat(eff))}${s.auto ? ' <em>(règle de la pièce)</em>' : ''}</div>
    ${s.validite ? `<div>Valable jusqu’au ${esc(s.validite)}${s.expire ? ' · <strong style="color:#b42318">expirée</strong>' : s.bientot ? ' · expire bientôt' : ''}</div>` : ''}
    ${s.note ? `<div class="bulle-note">« ${esc(s.note)} »</div>` : ''}
    ${s.ancienne ? '<div class="note" style="margin:0">Saisie d’avant l’alpha 0.63 (Pensions ou Infirmerie)</div>' : ''}
    ${s.par ? `<div class="note" style="margin:0">${esc(String(s.par).replace(/\s*\(.*$/, ''))}${s.le ? `, ${esc(dateHeure(s.le))}` : ''}</div>` : ''}
    <div class="bulle-aide">${g.tagName === 'A' ? `Clic : ouvrir le document ↗${peut ? ' · clic droit : modifier' : ''}` : peut ? 'Clic : compléter cette pièce' : 'Clic : voir le détail'}</div>`;
  b.hidden = false;
  const r = g.getBoundingClientRect(), w = b.offsetWidth || 260, h = b.offsetHeight || 120;
  let x = r.left + r.width / 2 - w / 2, y = r.top - h - 10; if (y < 6) y = r.bottom + 10;
  x = Math.max(6, Math.min(x, (window.innerWidth || 1200) - w - 6));
  b.style.left = `${Math.round(x)}px`; b.style.top = `${Math.round(y)}px`;
}
const cacherBulle = () => { const b = $('#dsc-bulle'); if (b) b.hidden = true; };
function placerPop(pop, ancre) {
  const r = ancre.getBoundingClientRect(), w = pop.offsetWidth || 380, h = pop.offsetHeight || 340, W = window.innerWidth || 1200, H = window.innerHeight || 800;
  let x = r.left + r.width / 2 - w / 2, y = r.bottom + 10; if (y + h > H - 8 && r.top - h - 10 > 8) y = r.top - h - 10;
  pop.style.left = `${Math.round(Math.max(8, Math.min(x, W - w - 8)))}px`; pop.style.top = `${Math.round(Math.max(8, Math.min(y, H - h - 8)))}px`;
}
function fermerPop() { const p = $('#dsc-pop'); if (p) p.hidden = true; S.dscPop = null; S.dscAncre = null; }
function ouvrirPop(eid, pid, ancre) {
  cacherBulle();
  const e = eleveDsc(eid), R = refDossier(), p = pieceDsc(pid); if (!e || !p) return;
  const svc = servicePiece(R, p), peut = peutModifierServiceDsc(svc), s = etatPiece(e, p), rub = rubriqueDe(R, p), dis = peut ? '' : 'disabled';
  let pop = $('#dsc-pop'); if (!pop) { pop = document.createElement('div'); pop.id = 'dsc-pop'; pop.className = 'dsc-pop'; pop.setAttribute('role', 'dialog'); document.body.appendChild(pop); }
  S.dscPop = { eid: e.id, pid: p.id, statut: s.auto ? '' : s.statut };
  pop.setAttribute('aria-label', `${p.nom}, ${e[COL.prenom] || ''} ${maj(e[COL.nom])}`);
  pop.innerHTML = `<div class="pop-tete" style="--c:${esc(rub.couleur)}"><span class="pop-rubrique">${esc(rub.nom)}</span><strong>${esc(p.nom)}</strong>
      <span class="pop-eleve">${esc(maj(e[COL.nom]))} ${esc(e[COL.prenom] || '')} · ${esc(courtClasse(e[COL.classe] || ''))}</span><button type="button" class="pop-fermer" id="pop-fermer" aria-label="Fermer">✕</button></div>
    <div class="pop-corps">
      ${s.auto && p.id === 'examen:eps' ? '<p class="note" style="margin:0 0 8px">Aucune dispense d’EPS n’est indiquée pour cet élève (fiche santé). Un état choisi ici la remplace.</p>' : s.auto && p.id === 'examen:fiche' ? '<p class="note" style="margin:0 0 8px">La classe de l’élève ne passe pas d’examen (Administration › Classes). Un état choisi ici la remplace.</p>' : ''}
      ${s.auto && !/^examen:/.test(p.id) ? `<p class="note" style="margin:0 0 8px">Non concernée par la règle de la pièce (${esc([...(p.conditions || []).map(c => libelleDe(CONDITIONS_PIECE, c)), (p.classes || []).length ? 'certaines classes' : '', (p.regimes || []).length ? 'certains régimes' : ''].filter(Boolean).join(', '))}). Un état choisi ici la remplace.</p>` : ''}
      <div class="pop-etats" role="radiogroup" aria-label="État de la pièce">${ETATS_PIECE.map(([v, l, a]) => `<button type="button" role="radio" data-pop-etat="${v}" aria-checked="${S.dscPop.statut === v}" title="${esc(a)}" ${dis}>
        <span class="gommette petite g-${v || 'vide'}" aria-hidden="true"><span class="g-sym">${SYMBOLE_ETAT[v]}</span></span>${esc(l)}</button>`).join('')}</div>
      <label class="champ"><div class="lbl">Lien de partage du document (Fichiers)</div><div class="pop-lien"><input type="url" id="pop-lien" value="${esc(s.ligne ? s.ligne.Lien || '' : s.lien || '')}" placeholder="Colle ici le lien de partage" ${dis}>
        <a class="bouton second petit" id="pop-ouvrir" target="_blank" rel="noopener" ${s.lien ? `href="${esc(s.lien)}"` : 'hidden'}>Ouvrir ↗</a></div></label>
      ${p.validite ? `<label class="champ"><div class="lbl">Valable jusqu’au</div><input type="date" id="pop-validite" value="${esc(isoDeFr(s.validite))}" ${dis}></label>` : ''}
      <label class="champ"><div class="lbl">Note</div><input type="text" id="pop-note" value="${esc(s.note || '')}" placeholder="ex. recto seulement, acte de naissance fourni…" ${dis}></label>
      <p class="pop-erreur" id="pop-erreur" hidden></p>
    </div>
    <div class="pop-pied"><span class="note" style="margin:0">${s.par ? `${esc(String(s.par).replace(/\s*\(.*$/, ''))}${s.le ? `, ${esc(dateHeure(s.le))}` : ''}` : s.ancienne ? 'Saisie d’avant l’alpha 0.63' : ''}</span><span style="flex:1"></span>
      ${peut ? `${s.ligne ? '<button type="button" class="lien-bouton" id="pop-effacer" style="margin:0 8px 0 0">Effacer</button>' : ''}<button type="button" class="bouton" id="pop-ok">Enregistrer</button>` : '<span class="note" style="margin:0">Consultation seule</span>'}</div>
    ${peut ? '<p class="pop-astuce">Entrée : enregistrer et passer à l’élève suivant · Échap : fermer</p>' : ''}`;
  pop.hidden = false; placerPop(pop, ancre); S.dscAncre = ancre;
  pop.querySelectorAll('[data-pop-etat]').forEach(b => b.addEventListener('click', () => { S.dscPop.statut = b.dataset.popEtat; pop.querySelectorAll('[data-pop-etat]').forEach(x => x.setAttribute('aria-checked', x === b)); }));
  const lien = pop.querySelector('#pop-lien'), ouvrirL = pop.querySelector('#pop-ouvrir');
  lien.addEventListener('input', () => { const u = lienSur(lien.value); if (u) { ouvrirL.href = u; ouvrirL.hidden = false; } else ouvrirL.hidden = true;
    if (u && !S.dscPop.statut) { S.dscPop.statut = 'recu'; pop.querySelectorAll('[data-pop-etat]').forEach(x => x.setAttribute('aria-checked', x.dataset.popEtat === 'recu')); } });
  pop.querySelectorAll('input').forEach(i => i.addEventListener('keydown', ev => { if (ev.key === 'Enter' && peut) { ev.preventDefault(); enregistrerPop(true); } }));
  pop.querySelector('#pop-fermer').addEventListener('click', fermerPop);
  if (pop.querySelector('#pop-ok')) pop.querySelector('#pop-ok').addEventListener('click', () => enregistrerPop(false));
  if (pop.querySelector('#pop-effacer')) pop.querySelector('#pop-effacer').addEventListener('click', () => enregistrerPop(false, true));
  setTimeout(() => { try { (peut ? (lien.value ? pop.querySelector('[data-pop-etat][aria-checked="true"]') || lien : lien) : pop.querySelector('#pop-fermer')).focus(); } catch (err) { /* ignoré */ } }, 0);
}
async function enregistrerPop(suivant, effacer = false) {
  const P0 = S.dscPop; if (!P0) return;
  const e = eleveDsc(P0.eid), p = pieceDsc(P0.pid), pop = $('#dsc-pop'); if (!e || !p || !pop) return;
  const brut = pop.querySelector('#pop-lien').value.trim();
  if (!effacer && brut && !lienSur(brut)) { const er = pop.querySelector('#pop-erreur'); er.textContent = 'Le lien doit commencer par https:// (copie le lien de partage depuis Fichiers).'; er.hidden = false; return; }
  const champs = effacer ? {} : { statut: P0.statut, lien: brut, validite: pop.querySelector('#pop-validite') ? frDeIso(pop.querySelector('#pop-validite').value) : '', note: pop.querySelector('#pop-note').value };
  try {
    pop.querySelectorAll('button,input').forEach(x => { x.disabled = true; });
    await enregistrerPiece(e, p, champs);
    fermerPop(); const v = $('#vue'), y = v ? v.scrollTop : 0; rendre(); if (v) v.scrollTop = y;
    etat(`${p.nom} : ${libelleEtat(effacer ? '' : champs.statut)} (${e[COL.prenom] || ''} ${maj(e[COL.nom])})`);
    if (suivant) { const o = S.dscOrdre || [], i = o.indexOf(e.id), nx = i >= 0 ? o[i + 1] : null;
      const g = nx && [...document.querySelectorAll(`.gommette[data-dsc-e="${idSur(nx)}"]`)].find(x => x.dataset.dscP === p.id);
      if (g) { try { g.scrollIntoView({ block: 'nearest' }); } catch (err) { /* ignoré */ } ouvrirPop(nx, p.id, g); } }
  } catch (err) { if (pop) pop.querySelectorAll('button,input').forEach(x => { x.disabled = false; }); erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); }
}
// ----- Pièces annexes d'un élève (documents hors liste : jugement, notification MDPH…) -----
// Panneau fixé à droite : il reste ouvert pendant qu'on ajoute, modifie ou retire plusieurs pièces de suite
const SUGGESTIONS_ANNEXES = ['Jugement de garde', 'Notification MDPH', 'PAP', 'PAI', 'PPS', 'Certificat médical', 'Attestation d’hébergement', 'Autorisation de sortie', 'Bulletins de l’année précédente', 'Exeat', 'Attestation de bourse', 'Convention de stage'];
const visibiliteAnnexe = s => s === 'secretariat' || !s ? 'Secrétariat' : `Secrétariat et ${libelleDe(SERVICES_DOSSIER, s)}`;
// Décisions du 3 décembre 2026 (docs/DECISIONS.md), reconnues au nom de la pièce : situation familiale et pièces d'identité (jugement, livret de famille,
// CNI…) au secrétariat ou à la vie scolaire (alpha 0.73.4) ; PAP, PAI, PPS, aménagement, notification MDPH au secrétariat ou à l'infirmerie. null : tous les services
const familialeAnnexe = nom => ressembleProt('familiales', normF(nom), 'fichier');
const servicesAnnexe = nom => { const n = normF(nom); return familialeAnnexe(nom) ? ['secretariat', 'viesco'] : RE_BESOINS.test(n) || / mdph /.test(n) ? ['secretariat', 'infirmerie'] : null; };
const annexePermise = (nom, svc) => { const L = servicesAnnexe(nom); return !L || L.includes(svc || 'secretariat'); };
const MSG_ANNEXE = nom => familialeAnnexe(nom) ? 'Pièce de la situation familiale ou d’identité : l’établissement la réserve au secrétariat et à la vie scolaire, jamais à l’infirmerie ni à l’intendance (docs/DECISIONS.md, 3 décembre 2026).'
  : 'PAP, PAI, PPS ou aménagement : l’établissement les réserve au secrétariat et à l’infirmerie, jamais à la vie scolaire ni à l’intendance (docs/DECISIONS.md, 3 décembre 2026).';
const annexesEleve = e => (S.dscAnnexes.get(String(e[COL.dossier])) || []).filter(r => peutVoirServiceDsc(r.Service));
function ouvrirAnnexes(eid) {
  cacherBulle(); fermerPop();
  const e = eleveDsc(eid); if (!e) return;
  S.dscAnn = { eid: e.id, edition: null, confirmer: null };
  dessinerAnnexes(true);
}
function fermerAnnexes() {
  const t = $('#dsc-annexes'); if (t) { t.classList.remove('ouvert'); t.hidden = true; }
  const ligne = document.querySelector('.fiche-ligne.annexes-ouvertes'); if (ligne) ligne.classList.remove('annexes-ouvertes');
  const a = S.dscAnn; S.dscAnn = null;
  if (a) { const b = document.querySelector(`[data-dsc-annexes="${idSur(a.eid)}"]`); if (b) try { b.focus(); } catch (err) { /* ignoré */ } }
}
// Le panneau se ferme d'un clic à côté, sauf si une saisie est en cours (rien n'est perdu par mégarde)
function annexesFermables() {
  const t = $('#dsc-annexes'); if (!t || t.hidden || !S.dscAnn) return false;
  if (S.dscAnn.edition || S.dscAnn.confirmer) return false;
  return !['#ann-nom', '#ann-lien', '#ann-note'].some(sel => { const i = t.querySelector(sel); return i && i.value.trim(); });
}
function dessinerAnnexes(premiere = false) {
  const A0 = S.dscAnn; if (!A0) return;
  const e = eleveDsc(A0.eid); if (!e) { fermerAnnexes(); return; }
  const L = annexesEleve(e), svcs = SERVICES_DOSSIER.filter(([k]) => peutModifierServiceDsc(k)), peut = peutCompleterDossier() && svcs.length;
  const ed = A0.edition ? L.find(r => r.id === A0.edition) : null;
  let t = $('#dsc-annexes');
  if (!t) { t = document.createElement('aside'); t.id = 'dsc-annexes'; t.className = 'dsc-tiroir'; t.setAttribute('role', 'dialog'); t.setAttribute('aria-labelledby', 'ann-titre'); document.body.appendChild(t); }
  const ligneAnnexe = r => {
    const u = lienSur(r.Lien), modif = peutModifierServiceDsc(r.Service);
    if (A0.confirmer === r.id) return `<li class="annexe confirmer" data-annexe="${r.id}"><span class="annexe-ico" aria-hidden="true"></span>
      <div class="annexe-infos"><strong>Retirer « ${esc(r.Libelle || 'Document')} » ?</strong><span class="annexe-meta">Le lien est retiré du dossier (le fichier reste sur Fichiers). La pièce reste dans la corbeille jusqu’à sa purge par l’administration.</span>
        <div class="annexe-actions"><button type="button" class="bouton danger petit" data-annexe-oui="${r.id}">Retirer</button><button type="button" class="bouton second petit" data-annexe-non>Garder</button></div></div></li>`;
    return `<li class="annexe${ed && ed.id === r.id ? ' en-edition' : ''}" data-annexe="${r.id}"><span class="annexe-ico" aria-hidden="true"></span>
      <div class="annexe-infos">${u ? `<a class="annexe-nom" href="${esc(u)}" target="_blank" rel="noopener" title="Ouvrir le document">${esc(r.Libelle || 'Document')}<span aria-hidden="true"> ↗</span></a>` : `<span class="annexe-nom">${esc(r.Libelle || 'Document')} <span class="badge-nouveau">sans lien</span></span>`}
        <span class="annexe-meta">Visible par : ${esc(visibiliteAnnexe(r.Service))}${annexePermise(r.Libelle, r.Service) ? '' : ' <strong style="color:var(--rouge)">(à restreindre : modifie « Qui peut la voir ? »)</strong>'}${r.Modifie_le ? ` · le ${esc(dateHeure(r.Modifie_le).split(' ')[0])}` : ''}${r.Modifie_par ? ` par ${esc(String(r.Modifie_par).replace(/\s*\(.*$/, ''))}` : ''}</span>
        ${r.Note ? `<span class="annexe-note">« ${esc(r.Note)} »</span>` : ''}</div>
      ${modif ? `<div class="annexe-boutons"><button type="button" class="lien-bouton" data-annexe-modifier="${r.id}" aria-label="Modifier ${esc(r.Libelle || 'Document')}">Modifier</button><button type="button" class="lien-bouton retirer-lien" data-annexe-suppr="${r.id}" aria-label="Retirer ${esc(r.Libelle || 'Document')}">Retirer</button></div>` : ''}</li>`;
  };
  const v = ed || {}, svcVal = ed ? ed.Service || 'secretariat' : (svcs[0] || [''])[0];
  t.innerHTML = `<div class="tiroir-tete"><div><span class="pop-rubrique">Pièces annexes</span><h2 id="ann-titre">${esc(maj(e[COL.nom]))} ${esc(e[COL.prenom] || '')}</h2>
      <span class="pop-eleve">${esc(courtClasse(e[COL.classe] || ''))} · documents hors de la liste des pièces</span></div>
      <button type="button" class="pop-fermer" id="ann-fermer" aria-label="Fermer le panneau">✕</button></div>
    <div class="tiroir-corps">
      ${L.length ? `<ul class="tiroir-annexes" aria-label="${L.length} pièce${L.length > 1 ? 's' : ''} annexe${L.length > 1 ? 's' : ''}">${L.map(ligneAnnexe).join('')}</ul>`
        : `<div class="annexes-vide"><span class="annexe-ico grande" aria-hidden="true"></span><p><strong>Aucune pièce annexe</strong>Les documents qui ne sont pas dans la liste des pièces (jugement de garde, notification MDPH, PAP…) se rangent ici, avec leur lien de partage Fichiers.</p></div>`}
      ${peut ? `<div class="annexe-form${ed ? ' edition' : ''}" id="ann-form">
        <h3>${ed ? `Modifier « ${esc(ed.Libelle || 'Document')} »` : 'Ajouter une pièce annexe'}</h3>
        <label class="champ"><div class="lbl">Nom du document</div><input type="text" id="ann-nom" list="ann-suggestions" value="${esc(v.Libelle || '')}" placeholder="ex. Jugement de garde" autocomplete="off"></label>
        <datalist id="ann-suggestions">${SUGGESTIONS_ANNEXES.map(x => `<option value="${esc(x)}"></option>`).join('')}</datalist>
        <label class="champ"><div class="lbl">Lien de partage <span class="indice">copié depuis Fichiers, commence par https://</span></div>
          <div class="pop-lien"><input type="url" id="ann-lien" value="${esc(v.Lien || '')}" placeholder="Colle ici le lien de partage"><a class="bouton second petit" id="ann-tester" target="_blank" rel="noopener" ${lienSur(v.Lien) ? `href="${esc(lienSur(v.Lien))}"` : 'hidden'}>Ouvrir ↗</a></div></label>
        <label class="champ"><div class="lbl">Qui peut la voir ?</div><select id="ann-service">${svcs.map(([k]) => `<option value="${k}" ${k === svcVal ? 'selected' : ''}>${esc(visibiliteAnnexe(k))}</option>`).join('')}</select>
          <span class="note" id="ann-reserve" hidden></span></label>
        <label class="champ"><div class="lbl">Note <span class="indice">facultative</span></div><input type="text" id="ann-note" value="${esc(v.Note || '')}" placeholder="ex. valable jusqu’en juin, copie certifiée…"></label>
        <p class="pop-erreur" id="ann-erreur" role="alert" hidden></p>
        <div class="actions"><button type="button" class="bouton" id="ann-ajouter">${ed ? 'Enregistrer les changements' : 'Ajouter la pièce'}</button>${ed ? '<button type="button" class="bouton second" id="ann-annuler">Annuler</button>' : ''}</div>
        <p class="pop-astuce">Entrée : ${ed ? 'enregistrer' : 'ajouter'} · Échap : fermer le panneau</p></div>`
        : '<p class="note">Consultation seule : ton profil ne permet pas d’ajouter de pièce annexe.</p>'}
    </div>`;
  t.hidden = false; requestAnimationFrame(() => t.classList.add('ouvert'));
  document.querySelectorAll('.fiche-ligne.annexes-ouvertes').forEach(x => x.classList.remove('annexes-ouvertes'));
  const ligne = document.querySelector(`.fiche-ligne[data-dsc-ligne="${idSur(e.id)}"]`); if (ligne) ligne.classList.add('annexes-ouvertes');
  t.querySelector('#ann-fermer').addEventListener('click', fermerAnnexes);
  t.querySelectorAll('[data-annexe-modifier]').forEach(b => b.addEventListener('click', () => { S.dscAnn.edition = Number(b.dataset.annexeModifier); S.dscAnn.confirmer = null; dessinerAnnexes(); focusAnnexe('#ann-nom'); }));
  t.querySelectorAll('[data-annexe-suppr]').forEach(b => b.addEventListener('click', () => { S.dscAnn.confirmer = Number(b.dataset.annexeSuppr); S.dscAnn.edition = null; dessinerAnnexes(); focusAnnexe('[data-annexe-non]'); }));
  t.querySelectorAll('[data-annexe-non]').forEach(b => b.addEventListener('click', () => { const id = S.dscAnn.confirmer; S.dscAnn.confirmer = null; dessinerAnnexes(); focusAnnexe(`[data-annexe-suppr="${id}"]`); }));
  t.querySelectorAll('[data-annexe-oui]').forEach(b => b.addEventListener('click', async () => {
    const r = L.find(x => x.id === Number(b.dataset.annexeOui)); b.disabled = true;
    try { await ecrireDsc(['RemoveRecord', T_DSC, r.id], { libelle: 'pièce annexe' }); S.dscAnn.confirmer = null; await apresAnnexe(`Pièce annexe retirée : ${r.Libelle || 'Document'}`, true); }
    catch (err) { b.disabled = false; erreur('Retrait impossible : ' + err.message); } }));
  if (!peut) { if (premiere) focusAnnexe('#ann-fermer'); return; }
  const lien = t.querySelector('#ann-lien'), tester = t.querySelector('#ann-tester'), er = t.querySelector('#ann-erreur');
  const verifierLien = () => { const u = lienSur(lien.value.trim()); if (u) { tester.href = u; tester.hidden = false; } else tester.hidden = true;
    lien.classList.toggle('invalide', !!lien.value.trim() && !u); if (u || !lien.value.trim()) er.hidden = true; };
  lien.addEventListener('input', verifierLien); lien.addEventListener('change', verifierLien);
  // un lien collé sans nom : le nom du fichier sert de proposition
  lien.addEventListener('paste', () => setTimeout(() => { const nom = t.querySelector('#ann-nom'); if (nom.value.trim()) return;
    try { const f = decodeURIComponent(new URL(lien.value.trim()).pathname.split('/').filter(Boolean).pop() || ''); if (/\.[a-z0-9]{2,4}$/i.test(f)) nom.value = f.replace(/\.[a-z0-9]{2,4}$/i, '').replace(/[_-]+/g, ' ').trim(); } catch (err) { /* lien incomplet */ } }, 0));
  // nom reconnu (jugement, livret, PAP…) : seuls les services permis restent proposés
  const nomA = t.querySelector('#ann-nom'), svcA = t.querySelector('#ann-service'), reserve = t.querySelector('#ann-reserve');
  const restreindre = () => { const L = servicesAnnexe(nomA.value);
    [...svcA.options].forEach(o => { o.disabled = !!L && !L.includes(o.value); });
    if (L && !L.includes(svcA.value)) { const o = [...svcA.options].find(x => !x.disabled); if (o) svcA.value = o.value; }
    reserve.hidden = !L; reserve.textContent = L ? MSG_ANNEXE(nomA.value) : ''; };
  nomA.addEventListener('input', restreindre); nomA.addEventListener('change', restreindre); restreindre();
  const valider = () => enregistrerAnnexe(e, ed);
  t.querySelector('#ann-ajouter').addEventListener('click', valider);
  t.querySelectorAll('#ann-form input').forEach(i => i.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); valider(); } }));
  if (t.querySelector('#ann-annuler')) t.querySelector('#ann-annuler').addEventListener('click', () => { S.dscAnn.edition = null; dessinerAnnexes(); });
  if (premiere) focusAnnexe(L.length ? '#ann-fermer' : '#ann-nom');
}
const focusAnnexe = sel => setTimeout(() => { const x = $('#dsc-annexes') && $('#dsc-annexes').querySelector(sel); if (x) try { x.focus(); } catch (err) { /* ignoré */ } }, 0);
async function enregistrerAnnexe(e, ed) {
  const t = $('#dsc-annexes'); if (!t) return;
  const nom = t.querySelector('#ann-nom').value.trim(), u = t.querySelector('#ann-lien').value.trim(), er = t.querySelector('#ann-erreur'), bouton = t.querySelector('#ann-ajouter');
  const echec = (msg, sel) => { er.textContent = msg; er.hidden = false; focusAnnexe(sel); };
  if (!nom) return echec('Donne un nom au document.', '#ann-nom');
  if (u && !lienSur(u)) return echec('Le lien doit commencer par https:// : copie le lien de partage depuis Fichiers.', '#ann-lien');
  const champs = { Libelle: nom, Lien: u, Service: t.querySelector('#ann-service').value, Note: t.querySelector('#ann-note').value.trim() };
  if (!annexePermise(nom, champs.Service)) return echec(`${MSG_ANNEXE(nom)} Choisis un autre « Qui peut la voir ? ».`, '#ann-service');
  bouton.disabled = true;
  try {
    await assurerTableDossier();
    const action = ed ? ['UpdateRecord', T_DSC, ed.id, champs] : ['AddRecord', T_DSC, null, { Dossier: String(e[COL.dossier]), Piece: `annexe:${Date.now().toString(36)}`, Statut: 'recu', Validite: '', Donnees: '', ...champs }];
    await ecrireDsc(action, ed ? { libelle: 'pièce annexe' } : {});
    S.dscAnn.edition = null;
    await apresAnnexe(ed ? `Pièce annexe modifiée : ${nom}` : `Pièce annexe ajoutée : ${nom}`, true);
    focusAnnexe('#ann-nom');
  } catch (err) { bouton.disabled = false; erreur((ed ? 'Modification' : 'Ajout') + ' impossible : ' + err.message); }
}
// Après chaque changement : redessiner la page en gardant sa position, puis le panneau. La table n'est relue ici que si la copie en mémoire
// n'a pas déjà été mise à jour par l'écriture (P86, ecrireDsc)
async function apresAnnexe(msg, aJour = false) {
  if (!aJour) await chargerDossierScolaire();
  const v = $('#vue'), y = v ? v.scrollTop : 0; rendre(); if (v) v.scrollTop = y;
  etat(msg); dessinerAnnexes();
}
function voirDossierEleve(id) {
  const e = eleveDsc(id); if (!e) return;
  S.dscClasse = e[COL.classe] || ''; S.dscFocus = e.id; S.dscVue = 'dossiers'; S.dscQ = ''; S.dscIncomplets = false; pousserIci(); aller('dossier');
}
// Écouteurs posés une seule fois (les pages sont redessinées, pas le document)
if (!window.__dscEcoute) {
  window.__dscEcoute = true;
  document.addEventListener('click', ev => {
    const t = ev.target; if (!t || !t.closest) return;
    const m = t.closest('[data-dsc-modifier]'); if (m) { ev.preventDefault(); const [a, b] = m.dataset.dscModifier.split('|'); ouvrirPop(a, b, m); return; }
    const v = t.closest('[data-dsc-voir]'); if (v) { ev.preventDefault(); voirDossierEleve(v.dataset.dscVoir); return; }
    const an = t.closest('[data-dsc-annexes]'); if (an) { ev.preventDefault(); ouvrirAnnexes(an.dataset.dscAnnexes); return; }
    const g = t.closest('.gommette[data-dsc-e]'); if (g) { if (g.tagName === 'A') { cacherBulle(); return; } ev.preventDefault(); ouvrirPop(g.dataset.dscE, g.dataset.dscP, g); return; }
    const pop = $('#dsc-pop'); if (pop && !pop.hidden && !pop.contains(t)) fermerPop();
    const ti = $('#dsc-annexes'); if (ti && !ti.hidden && !ti.contains(t) && document.body.contains(t) && annexesFermables()) fermerAnnexes();
  });
  document.addEventListener('contextmenu', ev => { const g = ev.target && ev.target.closest && ev.target.closest('.gommette[data-dsc-e]'); if (!g) return; ev.preventDefault(); ouvrirPop(g.dataset.dscE, g.dataset.dscP, g); });
  document.addEventListener('mouseover', ev => { const g = ev.target && ev.target.closest && ev.target.closest('.gommette[data-dsc-e]'); if (g && !($('#dsc-pop') && !$('#dsc-pop').hidden)) bulleDossier(g); });
  document.addEventListener('mouseout', ev => { const g = ev.target && ev.target.closest && ev.target.closest('.gommette[data-dsc-e]'); if (g && !(ev.relatedTarget && g.contains(ev.relatedTarget))) cacherBulle(); });
  document.addEventListener('focusin', ev => { const g = ev.target && ev.target.closest && ev.target.closest('.gommette[data-dsc-e]'); if (g) bulleDossier(g); else if (!(ev.target && ev.target.closest && ev.target.closest('#dsc-bulle'))) cacherBulle(); });
  document.addEventListener('keydown', ev => { if (ev.key !== 'Escape') return; const pop = $('#dsc-pop');
    if (pop && !pop.hidden) { fermerPop(); cacherBulle(); return; } cacherBulle(); if (S.dscAnn) { if (S.dscAnn.confirmer || S.dscAnn.edition) { S.dscAnn.confirmer = null; S.dscAnn.edition = null; dessinerAnnexes(); } else fermerAnnexes(); } });
  // la fenêtre suit sa gommette quand la page défile (et se ferme si la gommette a disparu)
  const vue = document.getElementById('vue'); if (vue) vue.addEventListener('scroll', () => { cacherBulle(); const p = $('#dsc-pop'); if (p && !p.hidden) { if (S.dscAncre && document.body.contains(S.dscAncre)) placerPop(p, S.dscAncre); else fermerPop(); } }, { passive: true });
}

// ----- Page « Dossier scolaire » -----
async function pdfManquants(eleves) {
  const O = await optionsDoc('dossier-manquants'), R = refDossier(), visibles = R.pieces.filter(p => peutVoirServiceDsc(servicePiece(R, p)));
  const parClasse = O.parClasse !== 'non', avecVerif = O.aVerifier !== 'non';
  const classes = [...new Set(eleves.map(e => e[COL.classe] || 'Sans classe'))].sort(triClasses);
  const groupes = classes.map(c => [c, eleves.filter(e => (e[COL.classe] || 'Sans classe') === c).map(e => [e, bilanEleve(e, visibles)])
    .filter(([, b]) => b.manque.length || (avecVerif && b.verif.length))]).filter(([, l]) => l.length);
  const n = groupes.reduce((s, [, l]) => s + l.length, 0);
  if (!n) return etat('Aucune pièce manquante pour les élèves affichés.');
  exporterPDF({ modele: 'dossier-manquants', nom: 'Pieces manquantes dossier scolaire', titre: 'Dossier scolaire · pièces manquantes', paysage: false,
    sousTitre: `${n} élève${n > 1 ? 's' : ''} concerné${n > 1 ? 's' : ''} · au ${new Date().toLocaleDateString('fr-FR')}`,
    sections: groupes.map(([c, l], i) => ({ titre: `${courtClasse(c)} (${l.length} élève${l.length > 1 ? 's' : ''})`, nouvellePage: parClasse && i > 0,
      entetes: ['Élève', 'Pièces manquantes', ...(avecVerif ? ['À vérifier, non conformes'] : [])],
      lignes: l.map(([e, b]) => [`${maj(e[COL.nom])} ${e[COL.prenom] || ''}`, b.manque.map(p => p.nom).join(', '), ...(avecVerif ? [b.verif.map(p => p.nom).join(', ')] : [])]), largeurs: { 0: 48 } })) });
}
function vueDossier() {
  const R = refDossier(), onglet = S.dscVue || 'dossiers';
  const tete = `<div class="dsc-tete"><div><h1>Dossier scolaire</h1>
      <p class="intro">Toutes les pièces du dossier d’inscription, numérisées sur Fichiers : une gommette par pièce et par élève. Clique sur une gommette pour ouvrir le document ;
        en mode « Compléter », colle le lien de partage et choisis l’état de la pièce. Chaque service retrouve ses pièces dans ses propres pages.</p></div></div>
    <div class="statuts" role="tablist">${[['dossiers', 'Dossiers des élèves'], ['reglages', `Pièces et rubriques${R.type ? ' <span class="badge-nouveau">liste type</span>' : ''}`]].map(([k, l]) =>
      `<button role="tab" data-dsc-vue="${k}" aria-selected="${onglet === k}">${l}</button>`).join('')}</div>`;
  const anciennes = piecesAnciennesAReprendre().length;
  const bandeaux = `${R.type && onglet === 'dossiers' ? `<div class="import-zone dsc-bandeau"><span><strong>Liste type de pièces :</strong> ${R.pieces.length} pièces en ${R.rubriques.length} rubriques, à adapter à l’établissement (onglet « Pièces et rubriques »). Elle sert telle quelle tant qu’elle n’est pas enregistrée.</span></div>` : ''}
    ${anciennes && peutCompleterDossier() ? `<div class="import-zone dsc-bandeau ancien"><span><strong>${anciennes} pièce${anciennes > 1 ? 's' : ''} saisie${anciennes > 1 ? 's' : ''} avant l’alpha 0.63</strong> (suivi comptable des pensions, documents de l’infirmerie) : elles s’affichent déjà, range-les dans le dossier scolaire pour que tous les services les voient au même endroit.${niveau('Donnees_bancaires') === 'Aucun' ? ' Le RIB et le mandat saisis avant ne sont pas comptés : ton profil ne lit pas les données bancaires, leur reprise se fait depuis un profil qui les lit (intendance, administration).' : ''}</span>
      <button class="bouton" id="dsc-reprendre">Ranger ces pièces dans le dossier</button></div>` : ''}`;
  if (onglet === 'reglages') { $('#vue').innerHTML = `<div class="page page-dossier" style="max-width:1250px">${tete}${bandeaux}${reglagesDossier()}</div>`; brancherDossierCommun(); brancherReglagesDossier(); return; }
  // Élèves visibles, classes en intercalaires
  const ins = trierEleves((S.eleves || []).filter(estInscrit)), classes = [...new Set(ins.map(e => e[COL.classe]).filter(Boolean))].sort(triClasses);
  if (S.dscClasse === undefined || (S.dscClasse && !classes.includes(S.dscClasse))) S.dscClasse = classes[0] || '';
  const pieces = R.pieces.filter(p => peutVoirServiceDsc(servicePiece(R, p))), filtreRub = S.dscRubriques || [];
  const affichees = pieces.filter(p => !filtreRub.length || filtreRub.includes(p.rubrique));
  const rubs = R.rubriques.filter(r => affichees.some(p => p.rubrique === r.id));
  const ordrees = rubs.flatMap(r => affichees.filter(p => p.rubrique === r.id));
  const q = norm(S.dscQ || '').trim();
  const deClasse = ins.filter(e => !S.dscClasse || e[COL.classe] === S.dscClasse);
  // P90 : l'état de chaque pièce pour chaque élève est calculé une fois pour cet affichage ; le bilan de la classe, les compteurs des
  // intercalaires, les en-têtes de colonnes et les cases le relisent (l'export CSV et le PDF, faits plus tard au clic, le recalculent)
  const etatsVus = new Map();
  const etatDe = (e, p) => { let m = etatsVus.get(e); if (!m) etatsVus.set(e, m = new Map()); let st = m.get(p); if (!st) m.set(p, st = etatPiece(e, p)); return st; };
  const bil = new Map(deClasse.map(e => [e.id, bilanEleve(e, ordrees, etatDe)]));
  const L = deClasse.filter(e => (!q || norm(`${e[COL.nom]} ${e[COL.prenom]}`).includes(q)) && (!S.dscIncomplets || !bil.get(e.id).complet));
  S.dscOrdre = L.map(e => e.id);
  const edition = S.dscMode === 'completer' && peutCompleterDossier();
  const complets = new Map(), estComplet = e => { let c = complets.get(e); if (c === undefined) complets.set(e, c = bilanEleve(e, pieces, etatDe).complet); return c; };
  const nbComplet = l => l.filter(estComplet).length;
  const intercalaires = `<div class="intercalaires" role="tablist" aria-label="Classes">${[['', 'Toutes les classes', '#000091', ins], ...classes.map(c => [c, courtClasse(c), couleurClasse(c), ins.filter(e => e[COL.classe] === c)])].map(([c, l, col, el]) =>
    `<button class="intercalaire" role="tab" style="--c:${esc(col)}" data-dsc-classe="${esc(c)}" aria-selected="${S.dscClasse === c}"><span>${esc(l)}</span><small>${nbComplet(el)}/${el.length}</small></button>`).join('')}</div>`;
  const recues = deClasse.reduce((s, e) => s + bil.get(e.id).ok, 0), attendues = deClasse.reduce((s, e) => s + bil.get(e.id).total, 0), pct = attendues ? Math.round(recues / attendues * 100) : 0;
  const nCompl = deClasse.filter(e => bil.get(e.id).complet).length, colC = S.dscClasse ? couleurClasse(S.dscClasse) : '#000091';
  // Largeur de colonne selon le mot le plus long du libellé court : « Engagement » ne se coupe plus en « Engagem-ent »
  const largeurPiece = p => Math.min(96, Math.max(54, Math.ceil(Math.max(...String(p.court || p.nom).split(/\s+/).map(m => m.length)) * 7) + 10));
  const cols = `minmax(180px, 250px) ${ordrees.map(p => { const w = largeurPiece(p); return `minmax(${w}px, ${Math.max(70, w)}px)`; }).join(' ')} 100px`;
  const entete = `<div class="feuille-tete" style="--cols:${cols}">
      <div class="ft-coin">Élève</div>${rubs.map(r => `<div class="ft-rubrique" style="--c:${esc(r.couleur)};grid-column:span ${affichees.filter(p => p.rubrique === r.id).length}" title="${esc(libelleDe(SERVICES_DOSSIER, r.service))}">${esc(r.nom)}</div>`).join('')}<div class="ft-coin">Dossier</div>
      ${ordrees.map(p => { const c = deClasse.filter(e => etatDe(e, p).statut !== 'nc'), ok = c.filter(e => pieceRecue(etatDe(e, p))).length;
        return `<div class="ft-piece" title="${esc(p.nom)}${(p.conditions || []).length ? ` (${esc(p.conditions.map(x => libelleDe(CONDITIONS_PIECE, x)).join(', '))})` : ''}"><span>${esc(p.court || p.nom)}</span><small>${ok}/${c.length}</small></div>`; }).join('')}</div>`;
  let precedente = null;
  const lignes = L.map(e => { const b = bil.get(e.id), annexes = (S.dscAnnexes.get(String(e[COL.dossier])) || []).filter(r => peutVoirServiceDsc(r.Service)).length;
    const sep = !S.dscClasse && e[COL.classe] !== precedente ? `<div class="feuille-classe" style="--c:${esc(couleurClasse(e[COL.classe]))}">${esc(courtClasse(e[COL.classe] || 'Sans classe'))}</div>` : ''; precedente = e[COL.classe];
    const angle = b.total ? Math.round(b.ok / b.total * 360) : 0;
    return `${sep}<div class="fiche-ligne${S.dscFocus === e.id ? ' focus' : ''}${b.complet ? ' complet' : ''}" style="--cols:${cols}" data-dsc-ligne="${idSur(e.id)}">
      <div class="fl-nom"><button class="lien-eleve" data-fiche-dsc="${idSur(e.id)}"><strong>${esc(maj(e[COL.nom]))}</strong> ${esc(e[COL.prenom] || '')}</button>
        <span class="note">${esc([e[COL.regime] ? courtRegime(e[COL.regime]) : '', e[COL.inscription] === 'Inscription' ? 'nouveau' : '', e[P.statut] === DEMISSION ? 'démissionnaire' : ''].filter(Boolean).join(' · '))}</span></div>
      ${ordrees.map(p => `<div class="fl-case">${gommette(e, p, etatDe(e, p), { edition })}</div>`).join('')}
      <div class="fl-fin"><span class="anneau-dsc${b.complet ? ' complet' : ''}" style="--a:${angle}deg" title="${b.ok} pièce${b.ok > 1 ? 's' : ''} reçue${b.ok > 1 ? 's' : ''} sur ${b.total}">${b.complet ? '✓' : `${b.ok}/${b.total}`}</span>
        <button type="button" class="trombone${annexes ? ' plein' : ''}" data-dsc-annexes="${idSur(e.id)}" title="${annexes ? `Pièces annexes (${annexes})` : 'Ajouter une pièce annexe (document hors liste)'}" aria-label="Pièces annexes : ${annexes}"><span class="trombone-ico" aria-hidden="true"></span>${annexes || ''}</button></div></div>`; }).join('');
  $('#vue').innerHTML = `<div class="page page-dossier" style="max-width:none">${tete}${bandeaux}
    ${intercalaires}
    <div class="chemise" style="--c:${esc(colC)}">
      <div class="chemise-tete">
        <div class="etiquette"><span class="etiquette-titre">${esc(S.dscClasse ? (REF_CLASSES && REF_CLASSES.get(S.dscClasse) || {}).nom || S.dscClasse : 'Toutes les classes')}</span><span>Année ${esc(anneeScolaire())} · ${deClasse.length} élève${deClasse.length > 1 ? 's' : ''}</span></div>
        <div class="jauge-dsc"><div class="jauge-texte"><strong>${nCompl}</strong> dossier${nCompl > 1 ? 's' : ''} complet${nCompl > 1 ? 's' : ''} sur ${deClasse.length} · <strong>${pct} %</strong> des pièces reçues</div><div class="jauge-barre"><span style="width:${pct}%"></span></div></div>
        <div class="actions"><button class="bouton second" id="dsc-pdf">PDF des pièces manquantes</button><button class="bouton second" id="dsc-csv">CSV</button></div>
      </div>
      <div class="dsc-outils">
        <input type="search" id="dsc-q" placeholder="Chercher un élève…" value="${esc(S.dscQ || '')}" aria-label="Chercher un élève">
        <div class="puces-rubriques" role="group" aria-label="Rubriques affichées">${R.rubriques.filter(r => pieces.some(p => p.rubrique === r.id)).map(r => `<button type="button" class="puce-rubrique" style="--c:${esc(r.couleur)}" data-dsc-rub="${esc(r.id)}" aria-pressed="${!filtreRub.length || filtreRub.includes(r.id)}">${esc(r.nom)}</button>`).join('')}</div>
        <label class="note" style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" id="dsc-incomplets" ${S.dscIncomplets ? 'checked' : ''}>Dossiers incomplets seulement</label>
        <span style="flex:1"></span>
        ${peutCompleterDossier() ? `<div class="bascule" role="group" aria-label="Que fait un clic sur une gommette ?"><button data-dsc-mode="ouvrir" aria-pressed="${!edition}">Ouvrir les documents</button><button data-dsc-mode="completer" aria-pressed="${edition}">Compléter le dossier</button></div>` : ''}
      </div>
      <div class="legende-dsc" aria-label="Légende">${ETATS_PIECE.map(([v, l]) => `<span><span class="gommette petite g-${v || 'vide'}" aria-hidden="true"><span class="g-sym">${SYMBOLE_ETAT[v]}</span></span>${esc(l)}</span>`).join('')}
        <span><span class="gommette petite g-recu g-lien" aria-hidden="true"><span class="g-sym">✓</span></span>document en ligne</span><span><span class="gommette petite g-recu g-expire" aria-hidden="true"><span class="g-sym">✓</span></span>expirée</span></div>
      ${ordrees.length ? `<div class="feuille${edition ? ' edition' : ''}">${entete}<div class="feuille-corps">${lignes || '<p class="vide">Aucun élève.</p>'}</div></div>` : '<p class="vide">Aucune pièce visible avec ton profil.</p>'}
    </div></div>`;
  brancherDossierCommun();
  const v = $('#vue');
  v.querySelectorAll('[data-dsc-classe]').forEach(b => b.addEventListener('click', () => { S.dscClasse = b.dataset.dscClasse; S.dscFocus = null; vueDossier(); }));
  v.querySelectorAll('[data-dsc-rub]').forEach(b => b.addEventListener('click', () => { const tous = R.rubriques.filter(r => pieces.some(p => p.rubrique === r.id)).map(r => r.id);
    let f = (S.dscRubriques || []).length ? [...S.dscRubriques] : [...tous]; f = f.includes(b.dataset.dscRub) ? f.filter(x => x !== b.dataset.dscRub) : [...f, b.dataset.dscRub];
    S.dscRubriques = !f.length || f.length === tous.length ? [] : f; vueDossier(); }));
  rechercheVive('#dsc-q', x => { S.dscQ = x; }, () => vueDossier());
  $('#dsc-incomplets').addEventListener('change', ev => { S.dscIncomplets = ev.target.checked; vueDossier(); });
  v.querySelectorAll('[data-dsc-mode]').forEach(b => b.addEventListener('click', () => { S.dscMode = b.dataset.dscMode; vueDossier(); }));
  v.querySelectorAll('[data-fiche-dsc]').forEach(b => b.addEventListener('click', () => ouvrirFiche(Number(b.dataset.ficheDsc), 'dossier')));
  $('#dsc-pdf').addEventListener('click', () => pdfManquants(L));
  $('#dsc-csv').addEventListener('click', () => telechargerCSV(`Dossier scolaire ${S.dscClasse ? courtClasse(S.dscClasse) : 'toutes classes'}`.replace(/[^\p{L}\d]+/gu, '_'),
    ['Classe', 'Nom', 'Prénom', ...ordrees.map(p => p.nom), 'Pièces reçues'], L.map(e => [courtClasse(e[COL.classe] || ''), maj(e[COL.nom]), e[COL.prenom] || '',
      ...ordrees.map(p => { const s = etatPiece(e, p); return `${libelleEtat(etatEffectif(s))}${s.validite ? ` (${s.validite})` : ''}`; }), `${bil.get(e.id).ok}/${bil.get(e.id).total}`])));
  if (S.dscFocus) { const l = v.querySelector(`[data-dsc-ligne="${idSur(S.dscFocus)}"]`); if (l) try { l.scrollIntoView({ block: 'center' }); } catch (e) { /* ignoré */ } }
}
function brancherDossierCommun() {
  $('#vue').querySelectorAll('[data-dsc-vue]').forEach(b => b.addEventListener('click', () => { S.dscVue = b.dataset.dscVue; S.dscBrouillon = null; vueDossier(); }));
  if ($('#dsc-reprendre')) $('#dsc-reprendre').addEventListener('click', async () => {
    try { etat('Rangement des pièces…'); const n = await reprendreAnciennes(); etat(`${n} pièce${n > 1 ? 's' : ''} rangée${n > 1 ? 's' : ''} dans le dossier scolaire`); vueDossier(); }
    catch (err) { etat(''); erreur('Rangement impossible (droits insuffisants ?) : ' + err.message); }
  });
}
// ----- Pièces et rubriques : la liste des pièces de l'établissement -----
function reglagesDossier() {
  const B = S.dscBrouillon || (S.dscBrouillon = cloner((({ rubriques, pieces }) => ({ rubriques, pieces }))(refDossier())));
  const peut = peutReglerDossier(), dis = peut ? '' : 'disabled', R0 = refDossier();
  const nbSaisies = id => [...(S.dsc || new Map()).values()].filter(r => r.Piece === id).length;
  const classes = (S.classes || []).map(c => c.nom), regimes = (S.regimes || []).map(r => r.nom);
  const restriction = (p, i, cle, liste, lib) => `<details class="restriction"><summary>${(p[cle] || []).length ? `${p[cle].length} ${lib}${p[cle].length > 1 ? 's' : ''}` : `toutes les ${lib}s`}</summary>
    <div class="cases">${liste.map(x => `<label><input type="checkbox" data-dscr-liste="${i}|${cle}" value="${esc(x)}" ${(p[cle] || []).includes(x) ? 'checked' : ''} ${dis}>${esc(cle === 'classes' ? courtClasse(x) : x)}</label>`).join('')}</div></details>`;
  const lignePiece = (p, i) => `<div class="piece-reglage" style="--c:${esc((B.rubriques.find(r => r.id === p.rubrique) || {}).couleur || '#666')}">
      <div class="pr-ordre"><button class="lien-bouton" data-dscp-monter="${i}" ${dis} title="Monter">↑</button><button class="lien-bouton" data-dscp-descendre="${i}" ${dis} title="Descendre">↓</button></div>
      <label class="champ"><div class="lbl">Nom de la pièce</div><input type="text" data-dscp="${i}|nom" value="${esc(p.nom)}" ${dis}></label>
      <label class="champ pr-court"><div class="lbl">Libellé court</div><input type="text" data-dscp="${i}|court" value="${esc(p.court || '')}" maxlength="14" ${dis}></label>
      <label class="champ"><div class="lbl">Rubrique</div><select data-dscp="${i}|rubrique" ${dis}>${B.rubriques.map(r => `<option value="${esc(r.id)}" ${r.id === p.rubrique ? 'selected' : ''}>${esc(r.nom)}</option>`).join('')}</select></label>
      <label class="pr-validite"><input type="checkbox" data-dscp-validite="${i}" ${p.validite ? 'checked' : ''} ${dis}>date de validité</label>
      <div class="pr-pour"><div class="lbl">Demandée aux</div><div class="puces-conditions">${CONDITIONS_PIECE.map(([k, l]) => `<button type="button" class="puce-cond" data-dscp-cond="${i}|${k}" aria-pressed="${(p.conditions || []).includes(k)}" ${dis}>${esc(l)}</button>`).join('')}</div>
        <div class="pr-restrictions">${restriction(p, i, 'classes', classes, 'classe')}${restriction(p, i, 'regimes', regimes, 'régime')}</div>
        <p class="note" style="margin:2px 0 0">${(p.conditions || []).length || (p.classes || []).length || (p.regimes || []).length ? 'Les autres élèves sont « non concernés ».' : 'Demandée à tous les élèves.'}${nbSaisies(p.id) ? ` · ${nbSaisies(p.id)} saisie${nbSaisies(p.id) > 1 ? 's' : ''}` : ''}</p></div>
      <button class="retirer" data-dscp-suppr="${i}" ${dis} title="Retirer la pièce">${S.dscConfSuppr === i ? 'Confirmer ?' : '✕'}</button></div>`;
  return `<div class="dsc-reglages">
    <p class="intro" style="margin-top:0">La liste des pièces du dossier d’inscription, rangées en rubriques. Chaque rubrique est rattachée à un service : ses pièces apparaissent aussi dans ce service
      (Intendance : pensions ; Infirmerie : listes et fiches santé ; Vie scolaire : fiche élève). Une pièce peut n’être demandée qu’à certains élèves (véhiculés, internes, familles prélevées…).</p>
    ${R0.type ? '<div class="import-zone dsc-bandeau"><span><strong>Liste type :</strong> proposée au départ, elle n’est pas encore enregistrée. Adapte-la puis enregistre-la.</span></div>' : ''}
    <section class="graphe"><h2>Rubriques</h2>
      <div class="rubriques-reglage">${B.rubriques.map((r, i) => `<div class="rubrique-reglage" style="--c:${esc(r.couleur)}">
        <div class="palette petite" role="radiogroup" aria-label="Couleur">${COULEURS_RUBRIQUE.map(c => `<button type="button" role="radio" style="--c:${c}" data-dscr-couleur="${i}|${c}" aria-checked="${r.couleur === c}" ${dis}></button>`).join('')}</div>
        <input type="text" data-dscr="${i}|nom" value="${esc(r.nom)}" aria-label="Nom de la rubrique" ${dis}>
        <select data-dscr="${i}|service" aria-label="Service" ${dis}>${SERVICES_DOSSIER.map(([k, l]) => `<option value="${k}" ${r.service === k ? 'selected' : ''}>${k === 'secretariat' ? 'Secrétariat seulement' : `Raccourci : ${esc(l)}`}</option>`).join('')}</select>
        <span class="note" style="margin:0">${B.pieces.filter(p => p.rubrique === r.id).length} pièce(s)</span>
        <span class="pr-ordre"><button class="lien-bouton" data-dscr-monter="${i}" ${i && peut ? '' : 'disabled'} title="Monter">↑</button><button class="lien-bouton" data-dscr-descendre="${i}" ${i < B.rubriques.length - 1 && peut ? '' : 'disabled'} title="Descendre">↓</button></span>
        ${B.pieces.some(p => p.rubrique === r.id) ? '' : `<button class="retirer" data-dscr-suppr="${i}" ${dis} title="Retirer la rubrique">✕</button>`}</div>`).join('')}</div>
      ${peut ? '<button class="bouton second" id="dscr-ajouter" style="margin-top:10px">Ajouter une rubrique</button>' : ''}</section>
    ${B.rubriques.map(r => `<section class="graphe rubrique-pieces" style="--c:${esc(r.couleur)}"><h2><span class="pastille" style="background:${esc(r.couleur)}"></span>${esc(r.nom)}</h2>
      ${B.pieces.map((p, i) => [p, i]).filter(([p]) => p.rubrique === r.id).map(([p, i]) => lignePiece(p, i)).join('') || '<p class="note">Aucune pièce dans cette rubrique.</p>'}
      ${peut ? `<button class="bouton second petit" data-dscp-ajouter="${esc(r.id)}">Ajouter une pièce</button>` : ''}</section>`).join('')}
    ${peut ? `<div class="actions mod-pied" style="position:sticky;bottom:0"><button class="bouton" id="dscr-enregistrer">Enregistrer la liste des pièces</button><button class="bouton second" id="dscr-annuler">Annuler les changements</button>
      <button class="bouton second" id="dscr-type" title="Remplace le brouillon par la liste type (rien n’est enregistré tant que tu ne cliques pas sur Enregistrer)">Repartir de la liste type</button></div>` : '<p class="note">Consultation seule : la liste des pièces se règle avec le droit « Dossier scolaire » en modification.</p>'}
  </div>`;
}
function brancherReglagesDossier() {
  const B = S.dscBrouillon; if (!B || !peutReglerDossier()) return;
  const v = $('#vue'), re = () => { const y = v.scrollTop; vueDossier(); v.scrollTop = y; };
  const nouvelIdDsc = (prefixe, L, nom) => { const base = `${prefixe}${norm(nom || '').replace(/[^a-z0-9]+/g, '').slice(0, 12)}` || prefixe; let id = base, k = 2; while (L.some(x => x.id === id)) id = `${base}${k++}`; return id; };
  v.querySelectorAll('[data-dscr]').forEach(el => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { const [i, k] = el.dataset.dscr.split('|'); B.rubriques[Number(i)][k] = el.value; if (k === 'service') re(); }));
  v.querySelectorAll('[data-dscr-couleur]').forEach(b => b.addEventListener('click', () => { const [i, c] = b.dataset.dscrCouleur.split('|'); B.rubriques[Number(i)].couleur = c; re(); }));
  v.querySelectorAll('[data-dscr-monter],[data-dscr-descendre]').forEach(b => b.addEventListener('click', () => { const i = Number(b.dataset.dscrMonter ?? b.dataset.dscrDescendre), j = b.dataset.dscrMonter !== undefined ? i - 1 : i + 1; [B.rubriques[i], B.rubriques[j]] = [B.rubriques[j], B.rubriques[i]]; re(); }));
  v.querySelectorAll('[data-dscr-suppr]').forEach(b => b.addEventListener('click', () => { B.rubriques.splice(Number(b.dataset.dscrSuppr), 1); re(); }));
  if ($('#dscr-ajouter')) $('#dscr-ajouter').addEventListener('click', () => { B.rubriques.push({ id: nouvelIdDsc('r', B.rubriques, `rubrique${B.rubriques.length + 1}`), nom: 'Nouvelle rubrique', couleur: COULEURS_RUBRIQUE[B.rubriques.length % COULEURS_RUBRIQUE.length], service: 'secretariat' }); re(); });
  v.querySelectorAll('[data-dscp]').forEach(el => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { const [i, k] = el.dataset.dscp.split('|'); B.pieces[Number(i)][k] = el.value; if (k === 'rubrique') re(); }));
  v.querySelectorAll('[data-dscp-validite]').forEach(c => c.addEventListener('change', () => { B.pieces[Number(c.dataset.dscpValidite)].validite = c.checked; }));
  v.querySelectorAll('[data-dscp-cond]').forEach(b => b.addEventListener('click', () => { const [i, k] = b.dataset.dscpCond.split('|'), p = B.pieces[Number(i)], L = p.conditions || [];
    p.conditions = L.includes(k) ? L.filter(x => x !== k) : [...L, k]; re(); }));
  v.querySelectorAll('[data-dscr-liste]').forEach(c => c.addEventListener('change', () => { const [i, k] = c.dataset.dscrListe.split('|'), p = B.pieces[Number(i)], L = p[k] || [];
    p[k] = c.checked ? [...new Set([...L, c.value])] : L.filter(x => x !== c.value); }));
  v.querySelectorAll('[data-dscp-monter],[data-dscp-descendre]').forEach(b => b.addEventListener('click', () => {
    const i = Number(b.dataset.dscpMonter ?? b.dataset.dscpDescendre), haut = b.dataset.dscpMonter !== undefined, p = B.pieces[i];
    const memes = B.pieces.map((x, k) => [x, k]).filter(([x]) => x.rubrique === p.rubrique).map(([, k]) => k), pos = memes.indexOf(i), j = memes[pos + (haut ? -1 : 1)];
    if (j === undefined) return; [B.pieces[i], B.pieces[j]] = [B.pieces[j], B.pieces[i]]; re(); }));
  v.querySelectorAll('[data-dscp-suppr]').forEach(b => b.addEventListener('click', () => { const i = Number(b.dataset.dscpSuppr);
    if (S.dscConfSuppr !== i) { S.dscConfSuppr = i; return re(); } S.dscConfSuppr = null; B.pieces.splice(i, 1); re(); }));
  v.querySelectorAll('[data-dscp-ajouter]').forEach(b => b.addEventListener('click', () => { B.pieces.push({ id: nouvelIdDsc('p', B.pieces, `piece${B.pieces.length + 1}`), nom: 'Nouvelle pièce', court: '', rubrique: b.dataset.dscpAjouter, validite: false, conditions: [], classes: [], regimes: [] }); re(); }));
  $('#dscr-annuler').addEventListener('click', () => { S.dscBrouillon = null; re(); });
  $('#dscr-type').addEventListener('click', () => { S.dscBrouillon = LISTE_TYPE_DOSSIER(); re(); etat('Liste type chargée dans le brouillon : enregistre pour l’adopter.'); });
  $('#dscr-enregistrer').addEventListener('click', async () => {
    if (B.rubriques.some(r => !String(r.nom || '').trim())) return erreur('Chaque rubrique a besoin d’un nom.');
    if (B.pieces.some(p => !String(p.nom || '').trim())) return erreur('Chaque pièce a besoin d’un nom.');
    if (B.pieces.some(p => !B.rubriques.some(r => r.id === p.rubrique))) return erreur('Chaque pièce doit être rangée dans une rubrique.');
    try { await enregistrerRefDossier(B); S.dscBrouillon = null; erreur(''); etat('Liste des pièces du dossier scolaire enregistrée'); re(); }
    catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); }
  });
}
vueDossier = avecProfil(vueDossier);
