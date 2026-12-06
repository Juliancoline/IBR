// =====================================================================
// 5 ter. Corrections et suivi des modifications : moteur commun à toutes les pages
// P114 : sorti du module 09 (FREGATA). Chaque modification faite dans le widget (fiche, vie scolaire, anomalies FREGATA, pensions, intégration
// d'un élève…) devient une correction (Corrections_DM) et une ligne du journal ; les corrections sont appliquées par-dessus les dossiers de la
// démarche (appliquerCorrections, recalculer), sans jamais modifier les tables synchronisées. Tables de suivi : décisions FREGATA, corrections,
// journal des modifications, élèves hors démarche (créées par assurerTablesSuivi, relues par chargerSuivi).
// =====================================================================
const T_DEC = 'Anomalies_decisions', T_COR = 'Corrections_DM', T_JOU = 'Journal_modifications';
const DATE_COLS = new Set([COL.naissance, COL.papDebut, COL.ppsDebut]);
// Colonnes qu'une correction peut porter : uniquement celles que le widget écrit lui-même (formulaire de la fiche, onglet Vie scolaire,
// anomalies FREGATA, intégration d'un élève, tiers payeur, suivi du lycée). Corrections_DM peut être modifiée hors du widget : toute autre
// colonne (« id », numéro de dossier, clé interne comme « _corriges », colonne de santé ou bancaire…) est ignorée à la lecture.
// À compléter si champsEdition ou un autre appel d'actionsModif reçoit une nouvelle colonne.
const COLS_CORRIGIBLES = new Set([COL.nom, COL.prenom, COL.prenomsCI, COL.civilite, COL.naissance, COL.lieuNaissance, COL.nationalite, COL.classe, COL.regime,
  COL.tel, COL.email, COL.adresse, COL.lv, COL.options, COL.vehicule, ...AUTORISATIONS.map(a => a[1]),
  ...[1, 2, 3].flatMap(n => { const r = RESP(n); return [r.lien, r.civilite, r.nom, r.prenom, r.tel, r.telPro, r.email, r.adresse]; }), ...Object.values(P)]);
// Les autorisations ajoutées dans « Formulaire de la démarche » portent un nom interne « _aut_<identifiant> » (rangées dans BOOL_COLS quand elles sont actives)
const corrigible = c => typeof c === 'string' && c !== 'id' && c !== COL.dossier && (COLS_CORRIGIBLES.has(c) || BOOL_COLS.has(c) || /^_aut_[\w-]+$/.test(c));
// Qui a fait la modification, et quand : calculé par Grist lui-même (formules d'initialisation), donc non falsifiable depuis le widget
const FORMULE_AUTEUR = '(user.Name or "") + (" (" + user.Email + ")" if user.Email else "")';
// Colonne de données (pas une formule) d'une table créée par le widget, de type texte sauf autre type donné. P102 : s'appelait « col », nom repris
// par des variables locales de plusieurs modules (colonne d'un tableau, d'une boucle), qui le masquaient.
const colSaisie = (id, type = 'Text') => ({ id, type, isFormula: false });

// ----- Tables de suivi : décisions, corrections, journal -----
// P89 : colonnes de chaque table d'après la description que Grist tient de ses tables (_grist_Tables, _grist_Tables_column), comme chargerStructureSource
// (module 28). Rend { table : ensemble de ses colonnes } ; une table est absente du résultat (à lire elle-même) quand la description n'est pas lisible,
// ne la connaît pas, ne lui donne aucune colonne, ou quand Grist y a masqué des colonnes (colId et parentId effacés : on ne sait pas lesquelles).
async function colonnesDecrites(tables) {
  try {
    const T = enLignes(await grist.docApi.fetchTable('_grist_Tables')), C = enLignes(await grist.docApi.fetchTable('_grist_Tables_column'));
    if (C.some(c => !c.colId || !c.parentId)) return {};
    return Object.fromEntries(tables.map(nom => { const t = T.find(x => x.tableId === nom), cols = t ? C.filter(c => c.parentId === t.id).map(c => String(c.colId)) : []; return [nom, cols.length ? new Set(cols) : null]; }));
  } catch (e) { return {}; }
}
async function assurerTablesSuivi() {
  if (S.suiviOk) return;
  if (!(await structureModifiable())) { S.suiviOk = true; return; }
  const tables = await listerTables();
  const creer = [], declencheurs = [];
  if (!tables.includes(T_DEC)) {
    creer.push(['AddTable', T_DEC, [colSaisie('Cle'), colSaisie('Dossier'), colSaisie('Eleve'), colSaisie('Champ'), colSaisie('Valeur_DM'), colSaisie('Valeur_FREGATA'), colSaisie('Decision'), colSaisie('Decide_le', 'DateTime:Europe/Paris'), colSaisie('Decide_par')]]);
    declencheurs.push(['ModifyColumn', T_DEC, 'Decide_le', { formula: 'NOW()', recalcWhen: 2 }], ['ModifyColumn', T_DEC, 'Decide_par', { formula: FORMULE_AUTEUR, recalcWhen: 2 }]);
  }
  if (!tables.includes(T_COR)) {
    creer.push(['AddTable', T_COR, [colSaisie('Dossier'), colSaisie('Colonne'), colSaisie('Champ'), colSaisie('Valeur'), colSaisie('Valeur_origine'), colSaisie('Cree_le', 'DateTime:Europe/Paris'), colSaisie('Auteur')]]);
    declencheurs.push(['ModifyColumn', T_COR, 'Cree_le', { formula: 'NOW()', recalcWhen: 2 }], ['ModifyColumn', T_COR, 'Auteur', { formula: FORMULE_AUTEUR, recalcWhen: 2 }]);
  }
  if (!tables.includes(T_HORS)) {
    creer.push(['AddTable', T_HORS, [colSaisie('Dossier'), colSaisie('Nom'), colSaisie('Prenom'), colSaisie('Origine'), colSaisie('Cle_FREGATA'), colSaisie('Ajoute_le', 'DateTime:Europe/Paris'), colSaisie('Auteur')]]);
    declencheurs.push(['ModifyColumn', T_HORS, 'Ajoute_le', { formula: 'NOW()', recalcWhen: 2 }], ['ModifyColumn', T_HORS, 'Auteur', { formula: FORMULE_AUTEUR, recalcWhen: 2 }]);
  }
  if (!tables.includes(T_JOU)) {
    creer.push(['AddTable', T_JOU, [colSaisie('Date_heure', 'DateTime:Europe/Paris'), colSaisie('Auteur'), colSaisie('Dossier'), colSaisie('Eleve'), colSaisie('Classe'), colSaisie('Champ'), colSaisie('Colonne'),
      colSaisie('Ancienne_valeur'), colSaisie('Nouvelle_valeur'), colSaisie('Origine'), colSaisie('Saisi_le')]]);
    declencheurs.push(['ModifyColumn', T_JOU, 'Date_heure', { formula: 'NOW()', recalcWhen: 0 }], ['ModifyColumn', T_JOU, 'Auteur', { formula: FORMULE_AUTEUR, recalcWhen: 0 }]);
  }
  if (creer.length) await appliquerActions(creer);
  // Colonne « Date_effet » ajoutée en v4 (dates des changements de classe ou de régime) ; « Archive_le », « Signale_le », « Signale_a » ensuite, au journal.
  // P89 : leur présence se lit dans la description des tables, sans télécharger les corrections ni tout le journal ; les colonnes manquantes
  // sont ajoutées en un seul appel. Description illisible ou incomplète : lecture de la table, comme avant.
  const decrites = await colonnesDecrites([T_COR, T_JOU]), ajouts = [];
  for (const t of [T_COR, T_JOU]) {
    const cols = decrites[t] || new Set(Object.keys(await grist.docApi.fetchTable(t)));
    (t === T_JOU ? ['Date_effet', 'Archive_le', 'Signale_le', 'Signale_a'] : ['Date_effet']).forEach(c => { if (!cols.has(c)) ajouts.push(['AddColumn', t, c, { type: 'Text', isFormula: false }]); });
  }
  if (ajouts.length) await appliquerActions(ajouts);
  S.suiviOk = true;
  for (const d of declencheurs) { try { await appliquerActions([d]); } catch (e) { console.warn('Formule d’initialisation non appliquée', d, e); } }
}

// P89 : après un enregistrement, le journal des modifications (la seule table lourde du suivi) n'est relu que si l'enregistrement l'a touché :
// l'appelant passe { touchees: [...] }, la liste, parmi les quatre tables de suivi, de celles qu'il a touchées (tablesSuiviDe la tire des
// actions) ; sans cet objet (démarrage, autres pages, enregistrements qui écrivent toujours au journal), les quatre tables sont relues. Les
// décisions, les corrections et les élèves hors démarche sont relus à chaque fois, liste ou non, comme avant P89 : c'est d'après ces trois copies
// que le widget choisit entre créer et modifier une ligne (decider, actionsModif) et numérote le prochain élève sans dossier
// (prochainNumeroHors) ; non relues, ce qu'une autre personne a saisi entre-temps serait créé une seconde fois (deux corrections pour la même
// colonne, deux décisions pour le même écart, deux élèves sous le même numéro). « ↶ Annuler », la restauration et la purge passent la liste des
// tables touchées (rechargerTables, module 20). Les lectures partent en même temps, dans le même ordre qu'avant.
// Seul un objet { touchees } fait de noms de tables de suivi compte : tout autre argument (résultat d'une promesse précédente, tableau même
// vide, objet sans cette liste) fait relire les quatre tables.
const TABLES_SUIVI = [T_DEC, T_COR, T_JOU, T_HORS];
const tablesSuiviDe = actions => ({ touchees: TABLES_SUIVI.filter(t => actions.some(a => a[1] === t)) });
async function chargerSuivi(opts) {
  const touchees = opts && Array.isArray(opts.touchees) && opts.touchees.every(t => TABLES_SUIVI.includes(t)) ? opts.touchees : null;
  const voulue = t => t !== T_JOU || !touchees || touchees.includes(T_JOU);
  try {
    const tables = await listerTables();
    // Lectures indépendantes : un profil peut voir les corrections sans avoir accès au journal ou aux décisions FREGATA
    const lire = async t => { if (!tables.includes(t)) return []; try { return enLignes(await grist.docApi.fetchTable(t)); } catch (e) { return []; } };
    // Les corrections (démissions, non venus, modifications de fiche…) doivent être lisibles par TOUS les profils
    const lireCorrections = async () => {
      if (!tables.includes(T_COR)) return { lignes: [], illisibles: S.profilsActifs && niveau('Eleves') !== 'Aucun' };   // table masquée par les règles
      try { return { lignes: enLignes(await grist.docApi.fetchTable(T_COR)), illisibles: false }; } catch (e) { return { lignes: [], illisibles: true }; }
    };
    const [dec, cor, jou, hors] = await Promise.all([voulue(T_DEC) ? lire(T_DEC) : null, voulue(T_COR) ? lireCorrections() : null, voulue(T_JOU) ? lire(T_JOU) : null, voulue(T_HORS) ? lire(T_HORS) : null]);
    if (dec) S.decisions = new Map(dec.map(r => [r.Cle, r]));
    if (cor) { S.corrections = cor.lignes; S.correctionsIllisibles = cor.illisibles; }
    if (jou) S.journal = jou;
    if (hors) S.hors = hors;
  } catch (e) { erreurSi('Eleves', 'Lecture du suivi impossible : ' + e.message); }
  oublierAnomalies();
}

// Les corrections sont appliquées par-dessus les données de Démarche Numérique, sans jamais modifier les tables synchronisées
function casParticulier(e, cs) {
  if (e[P.statut] === NON_VENU) return [];
  const r = [];
  if (e[P.statut] === DEMISSION) r.push(`Démission${e[P.sortie] ? ` le ${e[P.sortie]}` : ''}`);
  if (e[P.arrivee]) r.push(`Arrivée le ${e[P.arrivee]}`);
  cs.forEach(c => {
    const quoi = c.Colonne === COL.classe ? 'Changement de classe' : c.Colonne === COL.regime ? 'Changement de régime' : null;
    if (quoi && c.Date_effet !== SANS_OBJET) r.push(`${quoi} : ${c.Valeur_origine || '?'} → ${c.Valeur}${c.Date_effet ? ` (effet le ${c.Date_effet})` : ' (date d’effet manquante)'}`);
  });
  return r;
}
// Changements importants datés (date de SAISIE de la modification, pas sa date d'effet) : démission, arrivée, classe, régime.
// La date vient du journal des modifications (horodaté à la création), sinon de la correction elle-même.
function evenementsImportants() {
  const jou = new Map();
  (S.journal || []).forEach(j => { const d = enDate(j.Date_heure); if (!d) return; const k = `${j.Dossier}|${j.Colonne}`; const x = jou.get(k);
    if (!x || d > x.d) jou.set(k, { d, auteur: j.Auteur || '' }); });
  const corr = new Map(); (S.corrections || []).forEach(c => corr.set(`${c.Dossier}|${c.Colonne}`, c));
  // le journal fait foi (horodaté une fois pour toutes) ; la correction ne sert que si le journal n'a rien (archivé, purgé)
  const quand = (dossier, colonnes) => { let best = null;
    colonnes.forEach(col => { const j = jou.get(`${dossier}|${col}`); if (j && (!best || j.d > best.d)) best = { ...j }; });
    if (!best) colonnes.forEach(col => { const c = corr.get(`${dossier}|${col}`), d = c ? enDate(c.Cree_le) : null; if (d && (!best || d > best.d)) best = { d, auteur: c.Auteur || '' }; });
    return best; };
  const L = [];
  S.eleves.forEach(e => {
    if (!cas(e).length) return; const dos = String(e[COL.dossier]);
    cas(e).forEach(t => {
      const cols = /^Démission/.test(t) ? [P.statut, P.sortie] : /^Arrivée/.test(t) ? [P.arrivee] : /^Changement de classe/.test(t) ? [COL.classe] : /^Changement de régime/.test(t) ? [COL.regime] : [];
      const q = quand(dos, cols);
      L.push({ e, texte: t, type: t.replace(/\s*(:|le |\().*$/, '').trim(), le: q ? q.d : null, auteur: q ? q.auteur : '' });
    });
  });
  return L.sort((a, b) => (b.le ? b.le.getTime() : -1) - (a.le ? a.le.getTime() : -1));
}
function appliquerCorrections(brut) {
  const parDossier = new Map();
  (S.corrections || []).forEach(c => { (parDossier.get(String(c.Dossier)) || parDossier.set(String(c.Dossier), []).get(String(c.Dossier))).push(c); });
  return brut.map(r => {
    const cs = parDossier.get(String(r[COL.dossier]));
    if (!cs) return r;
    const e = { ...r, _corriges: [] };
    cs.forEach(c => {
      if (!corrigible(c.Colonne)) return;   // colonne non prévue ou non textuelle : la ligne est ignorée (elle ne peut ni remplacer l'identifiant ni bloquer le chargement)
      let v = c.Valeur; if (v !== null && v !== undefined && typeof v !== 'string') v = String(v);   // cellule saisie hors du widget (nombre, case, liste)
      if (DATE_COLS.has(c.Colonne)) { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(v).trim()); if (m) v = new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])); }
      if (BOOL_COLS.has(c.Colonne)) v = v === 'Oui' ? true : v === 'Non' ? false : null;
      e[c.Colonne] = v; if (!c.Colonne.startsWith('_')) e._corriges.push(c.Colonne);
    });
    e._cas = casParticulier(e, cs);
    return e;
  });
}
// Élèves sans dossier Démarche Numérique : une ligne dans Eleves_hors_demarche (numéro négatif), toutes leurs données sont des corrections
const lignesHors = () => (S.hors || []).filter(h => /^-\d+$/.test(String(h.Dossier || ''))).map(h => ({ id: Number(h.Dossier), [COL.dossier]: String(h.Dossier), _hors: h.Origine || 'FREGATA', _horsId: h.id }));
const estHors = e => !!(e && (e._hors || Number(e[COL.dossier]) < 0));
function brutComplet() { const b = aliaser(S.source || []); const vus = new Set(b.map(r => String(r[COL.dossier]))); return b.concat(lignesHors().filter(h => !vus.has(h[COL.dossier]))); }
// P77, P87 : chaque recalcul avance la version des données (module 05) et fait oublier le rapprochement FREGATA gardé en mémoire
function recalculer() { suivreDonnees(); S.brut = brutComplet(); S.eleves = appliquerCorrections(S.brut); appliquerClasses(); donneesChangees(); oublierAnomalies(); }
const valeurAffichee = (e, c) => DATE_COLS.has(c) ? date(e[c]) : BOOL_COLS.has(c) ? ouiNon(e[c]) : String(e[c] ?? '');

// Moteur de modification : chaque changement devient une correction + une ligne de journal
function actionsModif(e, changes, origine, dateEffet = '') {
  const brut = S.brut.find(x => x.id === e.id) || {};
  const dossier = String(e[COL.dossier]), eleve = nomPrenomEleve(e);
  const actions = [];
  changes.forEach(({ col: c, champ, valeur, effet }) => {
    valeur = String(valeur ?? '').trim();
    const ancienne = valeurAffichee(e, c).trim(), origineDS = valeurAffichee(brut, c).trim(), eff = effet ?? dateEffet;   // les espaces parasites de Démarche Numérique ne comptent pas comme un changement
    if (valeur === ancienne) return;
    const ex = (S.corrections || []).find(x => String(x.Dossier) === dossier && x.Colonne === c);
    if (valeur === origineDS) { if (ex) actions.push(['RemoveRecord', T_COR, ex.id]); }
    else if (ex) actions.push(['UpdateRecord', T_COR, ex.id, { Valeur: valeur, Date_effet: eff }]);
    else actions.push(['AddRecord', T_COR, null, { Dossier: dossier, Colonne: c, Champ: champ, Valeur: valeur, Valeur_origine: origineDS, Date_effet: eff }]);
    const lisible = v => c === P.statut && !v ? 'Inscrit' : ADRESSE_COLS.has(c) ? adr(v).label || v : v;
    actions.push(ligneJournal({ dossier, eleve, classe: e[COL.classe] || '' }, { champ, colonne: c, avant: lisible(ancienne), apres: lisible(valeur), origine, effet: eff }));
  });
  return actions;
}
async function executer(actions, message, opts) {
  if (!actions.length) { etat('Aucun changement'); return rendre(); }
  await assurerTablesSuivi();
  await appliquerActions(actions, opts);
  await chargerSuivi(tablesSuiviDe(actions)); recalculer();   // P89 : le journal n'est relu que si ces actions l'ont touché
  etat(message); rendre();
}
function lancer(actions, message) {
  S.edition = false;
  return executer(actions, message).catch(err => erreur('Modification impossible (droits insuffisants ?) : ' + err.message));
}
