// =====================================================================
// 13. Données d'intendance par élève (tiers payeur, échéances, mandat, RIB) — l'import du tableau annexe est retiré en alpha 0.61 :
//     le mode de paiement vient désormais de la démarche (question « mode de paiement »), de FREGATA ou d'une saisie
// =====================================================================
const T_INT = 'Intendance_eleves';
// Une seule copie des données : l'identité et les coordonnées des élèves et des responsables vivent uniquement dans la base élèves
// (Démarche Numérique + corrections). Cette table ne garde que ce qui est propre à l'intendance, et le numéro du responsable tiers payeur.
const COLS_INT = ['Dossier', 'Tiers_responsable', 'Echeances', 'Garant', 'Lien_engagement', 'Mandat', 'Lien_mandat', 'RIB', 'Lien_RIB', 'Commentaire', 'Lien_commentaire',
  'Alerte_ignoree', 'IBAN', 'BIC', 'Banque', 'Bureau', 'Reglement', 'Importe_le'];
// Colonne « Eleve » calculée par Grist à partir de la base élèves (lisibilité des tables, sans copie)
// (P55 : la table porte le repère « <numéro> » tant que le numéro de démarche n'est pas lu ; appliquerAnnee, module 20, y met le vrai nom)
let FORMULE_ELEVE = 'r = Demarche_<numéro>_champs.lookupOne(dossier_number=$Dossier)\nreturn ((r.nom_de_famille_de_l_eleve or "").upper() + " " + (r.prenom_de_l_eleve or "")).strip()';
// P54 : la formule cite les colonnes réellement reliées au nom, au prénom et au numéro de dossier (Administration › Formulaire) au moment où
// la colonne est créée. Seul un identifiant de colonne Grist (lettres, chiffres, « _ ») entre dans la formule ; sinon le nom d'origine reste.
const IDENT_GRIST = /^[A-Za-z_][A-Za-z0-9_]*$/;
function formuleEleve() {
  const reel = (cle, defaut) => { const c = (S.colonnesSource || []).find(x => x.cle === cle), r = c && c.reel; return typeof r === 'string' && IDENT_GRIST.test(r) ? r : defaut; };
  return FORMULE_ELEVE.replace('dossier_number=', `${reel('dossier', 'dossier_number')}=`).replace('r.nom_de_famille_de_l_eleve', `r.${reel('nom', 'nom_de_famille_de_l_eleve')}`)
    .replace('r.prenom_de_l_eleve', `r.${reel('prenom', 'prenom_de_l_eleve')}`);
}
// Nom ou prénom relié autrement que par une question (texte fixe, information du déposant) : aucune colonne à citer, la formule ne peut pas être écrite
// (elle retomberait sur les colonnes d'origine, absentes d'une autre démarche : la colonne resterait en erreur)
const formuleElevePossible = () => !['nom', 'prenom'].some(cle => { const L = ((S.formulaire || {}).liens || {})[cle]; return !!L && (L.mode === 'fixe' || L.mode === 'deposant'); });
const masquerIBAN = v => { const s = String(v || '').replace(/\s/g, ''); return s.length > 8 ? `${s.slice(0, 4)} •••• •••• ${s.slice(-4)}` : s; };

async function chargerIntendance() {
  S.intendance = new Map();
  try {
    const tables = await listerTables();
    if (tables.includes(T_INT)) enLignes(await grist.docApi.fetchTable(T_INT)).forEach(r => S.intendance.set(String(r.Dossier), r));
  } catch (e) { erreurSi('Intendance', 'Lecture des données d’intendance impossible : ' + e.message); }
}

async function assurerTableIntendance() {
  if (!(await structureModifiable())) return;
  const tables = await listerTables();
  if (!tables.includes(T_INT)) {
    await appliquerActions([['AddTable', T_INT, [...COLS_INT.map(c => colSaisie(c)), colSaisie('Eleve')]]]);
  } else {
    const cols = await grist.docApi.fetchTable(T_INT);
    const manquantes = COLS_INT.filter(c => !(c in cols));
    // une colonne protégée (IBAN, BIC…) peut exister sans être visible : on l'ajoute une par une et on ignore « already exists »
    for (const c of manquantes) { try { await appliquerActions([['AddColumn', T_INT, c, { type: 'Text', isFormula: false }]]); } catch (e) { if (!/already exists/i.test(e.message)) throw e; } }
    if (!('Eleve' in cols)) await appliquerActions([['AddColumn', T_INT, 'Eleve', { type: 'Text', isFormula: false }]]);
  }
  await colonneEleveCalculee(T_INT);
}
// P105 : création d'une table du widget, toujours dans le même ordre : la table et ses colonnes, puis ses formules de déclenchement, posées une à
// une (une erreur est ignorée, ou notée dans la console avec signaler), puis la colonne « Eleve » mise en formule si demandé. declencheurs :
// [[colonne, formule]] ; quand : recalcWhen de Grist (2 : à chaque modification de la ligne, 0 : à sa création seulement) ; opts : options
// d'appliquerActions, passées à chaque appel (notes entre services : ni annulation ni corbeille). L'appelant vérifie avant que la table manque.
const DECL_MODIFIE = [['Modifie_le', 'NOW()'], ['Modifie_par', FORMULE_AUTEUR]], DECL_CREE_LE_AUTEUR = [['Le', 'NOW()'], ['Auteur', FORMULE_AUTEUR]];
async function creerTableSuivie(table, colonnes, { declencheurs = [], quand = 2, eleve = false, opts, signaler = false } = {}) {
  const options = opts ? [opts] : [];
  await appliquerActions([['AddTable', table, colonnes]], ...options);
  for (const [colonne, formula] of declencheurs) {
    try { await appliquerActions([['ModifyColumn', table, colonne, { formula, recalcWhen: quand }]], ...options); } catch (e) { if (signaler) console.warn(e); }   // sinon ignorée
  }
  if (eleve) await colonneEleveCalculee(table);
}
async function colonneEleveCalculee(table, forcer = false) {
  // numéro de démarche inconnu : la formule citerait une table qui n'existe pas, rien n'est lu ni écrit (P55)
  if (!NUM_DEMARCHE || !formuleElevePossible()) return false;
  try {
    // Déjà calculée ? (des lignes existent et la colonne est remplie) : rien à faire, on évite une écriture à chaque session
    const t = await grist.docApi.fetchTable(table);
    if (!forcer && (t.id || []).length && (t.Eleve || []).some(v => v)) return false;
    await appliquerActions([['ModifyColumn', table, 'Eleve', { isFormula: true, formula: formuleEleve(), type: 'Text' }]]);
    return true;
  } catch (e) { console.warn('Colonne Eleve non convertie en formule', table, e); return false; }
}
// Tables déjà créées : leur colonne « Élève » garde la formule du jour de leur création. Ceci la réécrit dans chacune d'après la correspondance
// actuelle des colonnes (P54) ; à lancer depuis l'administration après avoir relié le nom, le prénom ou le numéro de dossier à d'autres colonnes.
async function recalculerColonnesEleve() {
  if (!(await structureModifiable())) return { faites: [], echecs: [], refus: true };
  const tables = await listerTables(), cibles = Object.entries(FORMULES_CONNUES()).filter(([t, c]) => c.includes('Eleve') && tables.includes(t)).map(([t]) => t), faites = [], echecs = [];
  for (const t of cibles) { if (await colonneEleveCalculee(t, true)) faites.push(t); else echecs.push(t); }
  return { faites, echecs, refus: false };
}

// ----- Tiers payeur : référence vers un responsable de la base élèves -----
function tiersNumero(e) {
  const I = S.intendance.get(String(e[COL.dossier]));
  const k = I && String(I.Tiers_responsable || '');
  if (['1', '2', '3', 'eleve'].includes(k)) return k;
  const f = payeurForm(e); if (f) return f;   // destinataire des factures indiqué dans le formulaire (alpha 0.72)
  return vide(e[RESP(1).nom]) && vide(e[RESP(1).prenom]) ? 'eleve' : '1';
}
function tiersDe(e) {
  const k = tiersNumero(e), I = S.intendance.get(String(e[COL.dossier])) || {};
  const banc = { iban: I.IBAN || ribForm(e, 'iban'), banque: I.Banque || ribForm(e, 'banque'), numero: k };   // RIB déposé avec le formulaire, tant que l'intendance n'en a pas saisi
  if (k === 'eleve') return { nom: `${e[COL.prenom] || ''} ${maj(e[COL.nom])} (élève)`, lien: 'Élève lui-même', tel: e[COL.tel], email: e[COL.email], adresse: adr(e[COL.adresse]).label || '', ...banc };
  const r = RESP(Number(k));
  return { nom: `${e[r.civilite] ? e[r.civilite] + ' ' : ''}${e[r.prenom] || ''} ${maj(e[r.nom])}`.trim() || `Responsable ${k} (vide)`,
    lien: `${e[r.lien] || 'Responsable'} · responsable n°${k}`, tel: e[r.tel], email: e[r.email], adresse: adr(e[r.adresse]).label || '', ...banc };
}

// ----- Réponses du formulaire pour l'intendance (alpha 0.72 ; P117 : venues du module 28) -----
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

// =====================================================================
// Migration « Unifier les données » (regroupée ici en alpha 0.73.10, P107 ; en deux temps depuis l'alpha 0.73, lot 3) : documents issus
// d'une ancienne version du widget, qui recopiait dans la table d'intendance les coordonnées du tiers payeur et d'autres données (les onze
// colonnes de COLS_INT_OBSOLETES). Pensions › « Unifier les données » les rattache à la base élèves, puis retire ces colonnes.
// Ce bloc ne sert qu'à cette migration : à retirer, avec le bandeau et les boutons « Unifier les données » de vuePension (module 12,
// S.pUnifier, #p-unifier…), quand plus aucun document n'aura ces colonnes.
// =====================================================================
const COLS_INT_OBSOLETES = ['Tiers_lien', 'Tiers_nom', 'Tiers_prenom', 'Tiers_adresse', 'Tiers_cp_ville', 'Tiers_tel', 'Tiers_mail', 'Cas_particulier', 'Date_entree', 'Date_sortie', 'Regime_intendance'];
// Données en double d'une version précédente (coordonnées du tiers copiées dans la table d'intendance)
const intendanceEnDouble = () => [...S.intendance.values()].some(r => COLS_INT_OBSOLETES.some(c => !vide(r[c])));
// Rattache un tiers payeur venu d'un tableau à un responsable existant, sinon l'ajoute dans un emplacement libre.
// Les coordonnées manquantes dans la base sont complétées ; les coordonnées différentes sont signalées (remplacées seulement sur demande).
// Deux adresses sont jugées identiques si elles ont les mêmes numéros (voie, code postal), malgré les abréviations (« CHE », « Chemin »…)
function egalAdresse(a, b) {
  const x = adr(a).label || '', nums = s => (String(s).match(/\d+/g) || []).join(' ');
  return nums(x) && nums(x) === nums(b) ? true : egalInclus(x, b);
}
function rattacherTiers(e, t, remplacer = false) {
  const changes = [], ecarts = [];
  if (!/lui-m[eê]me/i.test(t.lien || '') && !t.nom && !t.prenom) return { k: '', changes, ecarts, ajout: false };
  if (/lui-m[eê]me/i.test(t.lien || '')) {
    [[COL.tel, 'Téléphone élève', t.tel], [COL.email, 'Email élève', t.mail]].forEach(([c, l, v]) => {
      if (!v) return; if (vide(e[c])) changes.push({ col: c, champ: l, valeur: v }); else if (!(c === COL.tel ? egalTel : egalMail)(e[c], v)) (remplacer ? changes.push({ col: c, champ: l, valeur: v }) : ecarts.push(`${l} : ${e[c]} / ${v}`));
    });
    return { k: 'eleve', changes, ecarts, ajout: false };
  }
  const nums = [1, 2, 3];
  let k = nums.find(n => !vide(e[RESP(n).nom]) && egalInclus(e[RESP(n).nom], t.nom) && (!t.prenom || vide(e[RESP(n).prenom]) || lettres(e[RESP(n).prenom]) === lettres(t.prenom)))
    || nums.find(n => !vide(e[RESP(n).nom]) && egalInclus(e[RESP(n).nom], t.nom) && nums.filter(m => egalInclus(e[RESP(m).nom], t.nom)).length === 1);
  let ajout = false;
  if (!k) {
    k = nums.find(n => vide(e[RESP(n).nom]) && vide(e[RESP(n).prenom]));
    if (!k) return { k: '', changes, ecarts: ['Tiers payeur introuvable parmi les responsables et aucun emplacement libre'], ajout: false };
    ajout = true;
    const r = RESP(k);
    changes.push({ col: r.lien, champ: `Responsable ${k} : lien`, valeur: t.lien }, { col: r.nom, champ: `Responsable ${k} : nom`, valeur: t.nom },
      { col: r.prenom, champ: `Responsable ${k} : prénom`, valeur: capitaliser(t.prenom || '') });
  }
  const r = RESP(k);
  [[r.tel, 'téléphone', t.tel, egalTel], [r.email, 'email', t.mail, egalMail], [r.adresse, 'adresse', t.adresse, egalAdresse]].forEach(([c, l, v, eg]) => {
    if (!v) return;
    const actuel = c === r.adresse ? adr(e[c]).label : e[c];
    if (vide(actuel)) changes.push({ col: c, champ: `Responsable ${k} : ${l}`, valeur: v });
    else if (!eg(e[c], v)) (remplacer ? changes.push({ col: c, champ: `Responsable ${k} : ${l}`, valeur: v }) : ecarts.push(`Responsable ${k}, ${l} : ${actuel} / ${v}`));
  });
  return { k: String(k), changes, ecarts, ajout };
}
// Le retrait des colonnes efface leur contenu hors corbeille : appliquerActions l'exige sauvegardé (colonnesSauvegardees, module 02)
async function supprimerColonnesObsoletes() {
  const cols = await grist.docApi.fetchTable(T_INT);
  const a = COLS_INT_OBSOLETES.filter(c => c in cols).map(c => ['RemoveColumn', T_INT, c]);
  if (a.length) await appliquerActions(a, { colonnesSauvegardees: true });
}
// « Unifier les données » en deux temps (lot 3) : planUnification montre dans la page ce qui sera repris ou non, puis unifierIntendance relit, télécharge
// un CSV des 11 anciennes colonnes, recopie dans le commentaire de l'intendance tout ce qui n'entre pas dans la base élèves (coordonnées différentes,
// élève introuvable, aucun emplacement de responsable libre, cas particulier, dates d'entrée et de sortie, régime) et seulement alors retire les colonnes.
const LIB_INT_OBSOLETES = { Tiers_lien: 'lien du tiers payeur', Tiers_nom: 'nom du tiers payeur', Tiers_prenom: 'prénom du tiers payeur', Tiers_adresse: 'adresse du tiers payeur',
  Tiers_cp_ville: 'code postal et ville du tiers payeur', Tiers_tel: 'téléphone du tiers payeur', Tiers_mail: 'email du tiers payeur', Cas_particulier: 'cas particulier',
  Date_entree: 'date d’entrée', Date_sortie: 'date de sortie', Regime_intendance: 'régime (intendance)' };
const valeurObsolete = v => typeof v === 'number' && v > 1e8 ? new Date(v * 1000).toLocaleDateString('fr-FR') : String(v ?? '').trim();   // colonne Date : secondes
function planUnification() {
  const jour = new Date().toLocaleDateString('fr-FR');
  const lignes = [...S.intendance.values()].filter(I => COLS_INT_OBSOLETES.some(c => !vide(I[c]))).map(I => {
    const e = eleveDossier(I.Dossier), aTiers = COLS_INT_OBSOLETES.some(c => /^Tiers_/.test(c) && !vide(I[c]));
    const rat = e ? rattacherTiers(e, { lien: I.Tiers_lien, nom: I.Tiers_nom, prenom: I.Tiers_prenom, adresse: [I.Tiers_adresse, I.Tiers_cp_ville].filter(Boolean).join(' '), tel: I.Tiers_tel, mail: I.Tiers_mail }) : null;
    const tiersRepris = !aTiers || !!(rat && rat.k && !rat.ecarts.length);
    const garder = COLS_INT_OBSOLETES.filter(c => !vide(I[c]) && (!/^Tiers_/.test(c) || !tiersRepris));
    const motif = !aTiers ? '' : !e ? 'élève introuvable dans la base' : !rat.k ? (rat.ecarts[0] || 'tiers payeur sans nom') : rat.ecarts.length ? `coordonnées différentes de la base (${rat.ecarts.join(' ; ')})` : '';
    return { I, e, rat, aTiers, tiersRepris, garder, motif, nom: e ? nomPrenomEleve(e) : String(I.Eleve || `dossier ${I.Dossier}`),
      note: garder.length ? `Repris de l’ancienne intendance (unification du ${jour}) : ${garder.map(c => `${LIB_INT_OBSOLETES[c]} : ${valeurObsolete(I[c])}`).join(' ; ')}` : '' };
  });
  return { lignes, repris: lignes.filter(x => x.aTiers && x.tiersRepris), nonRepris: lignes.filter(x => x.motif), autres: lignes.filter(x => x.garder.some(c => !/^Tiers_/.test(c))) };
}
// CSV des anciennes colonnes, lignes remplies seulement ; rend faux si le navigateur bloque le téléchargement
// (cellules neutralisées par celluleCSV : une valeur commençant par = + - @ y reçoit une apostrophe ; sans gêne, ce fichier n'est jamais réimporté)
function csvIntendanceObsolete() {
  const L = [...S.intendance.values()].filter(I => COLS_INT_OBSOLETES.some(c => !vide(I[c])));
  const texte = texteCSV(['Dossier', 'Élève', ...COLS_INT_OBSOLETES], L.map(I => [I.Dossier, I.Eleve, ...COLS_INT_OBSOLETES.map(c => valeurObsolete(I[c]))]));   // cellules neutralisées (alpha 0.73.5)
  return telechargerTexte(`Intendance anciennes colonnes ${new Date().toISOString().slice(0, 10)}.csv`, texte, 'text/csv;charset=utf-8');
}
async function unifierIntendance() {
  try {
    if (!(await structureModifiable())) throw new Error(EXPLICATION_STRUCTURE);
    etat('Unification des données…');
    await assurerTablesSuivi(); await assurerTableIntendance(); await chargerIntendance();   // plan recalculé sur la table relue au moment du clic
    const P = planUnification();
    if (P.lignes.length && !csvIntendanceObsolete()) throw new Error('le fichier des anciennes colonnes n’a pas pu être téléchargé : rien n’a été modifié');
    const actions = [];
    P.lignes.forEach(x => {
      const champs = {}; if (x.note) champs.Commentaire = [x.I.Commentaire, x.note].filter(c => !vide(c)).join('\n');
      // tiers non repris (coordonnées différentes…) : rien n'est écrit dans la base élèves, il reste seulement dans le commentaire
      if (x.e && x.tiersRepris) { actions.push(...actionsModif(x.e, x.rat.changes, 'Unification : tiers payeur rattaché à la base élèves')); champs.Tiers_responsable = x.rat.k || tiersNumero(x.e); }
      if (Object.keys(champs).length) actions.push(['UpdateRecord', T_INT, x.I.id, champs]);
    });
    for (let i = 0; i < actions.length; i += 400) await appliquerActions(actions.slice(i, i + 400));
    await supprimerColonnesObsoletes();
    S.pUnifier = null; await Promise.all([chargerSuivi(tablesSuiviDe(actions)), chargerIntendance()]); recalculer();   // P89 : du suivi, le journal n'est relu que si ces actions l'ont touché
    etat(`Données unifiées : les tiers payeurs pointent désormais vers les responsables de la base élèves${P.nonRepris.length + P.autres.length ? ' ; le reste est recopié dans le commentaire de l’intendance' : ''}`); vuePension();
  } catch (err) { etat(''); erreur('Unification impossible : ' + err.message); }
}
// ===== Fin du bloc de migration « Unifier les données » (P107) =====
