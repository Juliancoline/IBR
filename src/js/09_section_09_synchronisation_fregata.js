// =====================================================================
// 9. Synchronisation FREGATA
// =====================================================================
const T_FREG = 'Fregata_import', T_DEC = 'Anomalies_decisions', T_COR = 'Corrections_DM', T_JOU = 'Journal_modifications';
const EXCLUS_FREG = /IBAN|BIC|Banque|Bureau/i;   // les coordonnées bancaires ne sont pas importées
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
// Code division FREGATA → classe de la démarche : codes saisis dans le référentiel des classes (Administration › Classes)
const divisionClasse = div => { const d = String(div || '').trim().toUpperCase(); if (!d) return undefined;
  return ((S.classes || []).find(c => (c.divisions || []).some(x => String(x).toUpperCase() === d)) || {}).nom; };
const divisionsSaisies = () => (S.classes || []).some(c => (c.divisions || []).length);
// Qui a fait la modification, et quand : calculé par Grist lui-même (formules d'initialisation), donc non falsifiable depuis le widget
const FORMULE_AUTEUR = '(user.Name or "") + (" (" + user.Email + ")" if user.Email else "")';

// ----- P70 : en-têtes de l'export « Apprenants » de FREGATA, réunis ici. Tout le widget lit une colonne de l'import par cette table -----
// (EF.nom, enteteResp(1, 'lien')…) : si le format de l'export change, c'est le seul endroit à corriger. « reglement » sert au calcul des pensions.
const ENTETES_FREGATA = { nom: 'Nom', nomNaissance: 'Nom naiss.', prenom: 'Prénom', civilite: 'Civilité', naissance: 'Date naiss.', communeNaissance: 'Commune naiss.',
  division: 'Code division', formation: 'Formation', regime: 'Régime courant', lv1: 'LV1', tel: 'Tél1', mail: 'Mail', cp: 'C.Postal',
  sortieFormation: 'Date sortie formation', sortieEtab: 'Date sortie étab.', motifSortie: 'Motif de sortie', entreeFormation: 'Date entrée formation',
  etat: 'Etat', statut: 'Statut', rnie: 'RNIE', ina: 'INA reçu', reglement: 'Règlement' };
const EF = ENTETES_FREGATA;
// Responsables légaux : « Resp.Lég1 : nom », « Resp.Lég2 : tél1 »…
const ENTETES_RESP_FREGATA = { lien: 'lien resp.', civilite: 'civilité', nom: 'nom', prenom: 'prénom', tel1: 'tél1', tel2: 'tél2', tel3: 'tél3', mail: 'mail', reglement: 'Règlement' };
const enteteResp = (k, champ) => `Resp.Lég${k} : ${ENTETES_RESP_FREGATA[champ]}`;
// Sans ces deux colonnes, aucun rapprochement n'est possible : le fichier est refusé. Les autres en-têtes absents sont nommés après l'import
// (les informations correspondantes restent vides) ; « Règlement » des responsables n'est attendu que pour le premier (tiers payeur).
// Valeur de la colonne « Règlement » qui désigne un prélèvement (« Banque-Euro ») ; toute autre valeur non vide : facturé (module 13, infosPaiement)
const REGLEMENT_PRELEVE_FREGATA = /banque/i;
const ENTETES_FREGATA_REQUIS = ['nom', 'naissance'];
function entetesFregataManquants(entetes) {
  const la = new Set((Array.isArray(entetes) ? entetes : []).map(h => String(h).trim()));
  const attendus = [...Object.values(ENTETES_FREGATA), ...[1, 2].flatMap(k => Object.keys(ENTETES_RESP_FREGATA).filter(c => c !== 'reglement' || k === 1).map(c => enteteResp(k, c)))];
  return attendus.filter(h => !la.has(h));
}
const idCol = h => { let s = String(h).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, ''); return /^[A-Za-z]/.test(s) ? s : 'C_' + s; };
const Fv = (r, h) => { const v = r[idCol(h)]; return v === null || v === undefined ? '' : String(v).replace(/\u00a0/g, ' ').trim(); };
const lettres = s => norm(s).toUpperCase().replace(/[^A-Z]/g, '');
const chiffres9 = s => String(s ?? '').replace(/\D/g, '').slice(-9);
const capitaliser = s => s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s\-'])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()) : s;
const dateDM = e => date(e[COL.naissance]);
const nomFreg = f => `${Fv(f, EF.nom)} ${capitaliser(Fv(f, EF.prenom))}`;
function similarite(a, b) {
  if (a === b) return 1; if (!a || !b) return 0;
  const m = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { let prec = m[0]; m[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = m[j]; m[j] = Math.min(m[j] + 1, m[j - 1] + 1, prec + (a[i - 1] === b[j - 1] ? 0 : 1)); prec = t; } }
  return 1 - m[b.length] / Math.max(a.length, b.length);
}
const col = (id, type = 'Text') => ({ id, type, isFormula: false });

// ----- Lecture du fichier CSV (FREGATA exporte en UTF-16 avec des points-virgules) -----
function decoder(buf) {
  const b = new Uint8Array(buf);
  if ((b[0] === 0xff && b[1] === 0xfe) || (b[1] === 0 && b[3] === 0)) return new TextDecoder('utf-16le').decode(b).replace(/^\ufeff/, '');
  if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b).replace(/^\ufeff/, '');
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b).replace(/^\ufeff/, ''); } catch (e) { return new TextDecoder('windows-1252').decode(b); }
}
function lireCSV(texte) {
  const premiere = texte.slice(0, texte.indexOf('\n') + 1 || texte.length);
  const sep = [';', '\t', ','].sort((x, y) => premiere.split(y).length - premiere.split(x).length)[0];
  const lignes = []; let ligne = [], champ = '', guill = false;
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (guill) { if (c === '"') { if (texte[i + 1] === '"') { champ += '"'; i++; } else guill = false; } else champ += c; }
    else if (c === '"') guill = true;
    else if (c === sep) { ligne.push(champ); champ = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && texte[i + 1] === '\n') i++; ligne.push(champ); champ = ''; if (ligne.some(x => x !== '')) lignes.push(ligne); ligne = []; }
    else champ += c;
  }
  ligne.push(champ); if (ligne.some(x => x !== '')) lignes.push(ligne);
  return lignes;
}

// alpha 0.73 (lot 3) : un fichier beaucoup plus court que l'import en place (moins de la moitié des apprenants) n'est pas importé d'emblée :
// la page le signale (S.fregAttente) et le remplacement demande une confirmation. Les sorties et arrivées ne sont plus appliquées d'office.
async function importerFregata(fichier, forcer = false) {
  erreur(''); etat('Lecture du fichier…'); S.fregAttente = null;
  try {
    const lignes = lireCSV(decoder(await fichier.arrayBuffer()));
    const entetes = lignes[0] || [];
    const requis = ENTETES_FREGATA_REQUIS.map(k => EF[k]);
    if (requis.some(h => !entetes.includes(h))) throw new Error(`ce fichier ne ressemble pas à un export « Apprenants » de FREGATA (colonnes ${requis.map(h => `« ${h} »`).join(' et ')} introuvables).`);
    // P70 : les autres en-têtes attendus et absents sont nommés sur la page (S.fregManquants), l'import se fait quand même
    const manquants = entetesFregataManquants(entetes);
    const garder = entetes.map((h, i) => [h, i]).filter(([h]) => h.trim() && !EXCLUS_FREG.test(h));
    const ids = []; const vus = new Set();
    garder.forEach(([h]) => { let id = idCol(h), k = 2; while (vus.has(id)) id = `${idCol(h)}_${k++}`; vus.add(id); ids.push(id); });
    const donnees = lignes.slice(1);
    const colonnes = Object.fromEntries(ids.map((id, j) => [id, donnees.map(l => (l[garder[j][1]] ?? '').trim())]));
    const importeLe = new Date().toISOString();   // une seule date pour tout l'import : elle le reconnaît ensuite (bandeau des colonnes absentes)
    colonnes.Importe_le = donnees.map(() => importeLe);
    colonnes.Fichier = donnees.map(() => fichier.name);
    etat('Enregistrement dans Grist…');
    const tables = await listerTables();
    const structure = [], actions = []; let lue = null;
    if (!tables.includes(T_FREG)) {
      structure.push(['AddTable', T_FREG, [...ids.map((id, j) => ({ ...col(id), label: garder[j][0].trim() })), col('Importe_le'), col('Fichier')]]);
    } else {
      const existant = await grist.docApi.fetchTable(T_FREG), nAvant = existant.id.length;
      if (!forcer && nAvant >= 20 && donnees.length < nAvant / 2) { S.fregAttente = { fichier, n: donnees.length, avant: nAvant }; etat(''); return vueFregata(); }
      ids.forEach((id, j) => { if (!(id in existant)) structure.push(['AddColumn', T_FREG, id, { type: 'Text', isFormula: false, label: garder[j][0].trim() }]); });
      if (nAvant) actions.push(['BulkRemoveRecord', T_FREG, existant.id]);
      lue = existant;
    }
    actions.push(['BulkAddRecord', T_FREG, donnees.map(() => null), colonnes]);
    // colonnes nouvelles d'abord, à part : un lot qui contient une action de colonne part sans corbeille ni « ↶ Annuler » (module 02) ;
    // ainsi l'ancien import est toujours copié dans la corbeille et le remplacement reste annulable
    if (structure.length) await appliquerActions(structure);
    // P82, P89 : l'ancien import vient d'être lu ci-dessus (« existant ») : il sert d'état d'avant pour la corbeille et « ↶ Annuler » (opts.avant,
    // module 21), au lieu d'être lu une seconde fois. Seulement quand rien n'a été écrit entre-temps : si des colonnes viennent d'être ajoutées,
    // la table est relue comme avant.
    await appliquerActions(actions, { libelle: `import FREGATA (${donnees.length} apprenants)`, ...(lue && !structure.length ? { avant: { [T_FREG]: lue } } : {}) });
    await chargerFregata(); S.fregManquants = { fichier: fichier.name, liste: manquants, importeLe };
    const mvt = S.eleves.length ? mouvementsEnAttente().length : 0;
    etat(`${donnees.length} apprenants importés${mvt ? ` · ${mvt} sortie(s) ou arrivée(s) à vérifier avant de les appliquer` : ''}`);
    vueFregata();
  } catch (e) { etat(''); erreur('Import impossible : ' + e.message); }
}

// Sorties (→ démissionnaire) et arrivées saisies dans FREGATA, sans décision enregistrée (« Laisser tel quel » les écarte)
const mouvementsEnAttente = () => calculerAnomalies().liste.filter(a => a.special && !a.decision && (a.champId === 'sortie' || a.champId === 'arrivee'));
// alpha 0.73 (lot 3) : plus d'application d'office après l'import. La page montre la liste nominative ; « Appliquer » demande un second clic.
// Restent à traiter un par un : une sortie dont la date n'est pas jj/mm/aaaa et un élève rapproché seulement par ressemblance du nom.
// Plus de sorties que SEUIL_SORTIES (effectif inscrit) : alerte en rouge (fichier d'une autre année, mauvais établissement…) ; l'application groupée
// reste possible par un bouton rouge « Appliquer quand même », lui aussi à second clic (vague de sorties réelle en fin d'année).
const SEUIL_SORTIES = effectif => Math.max(10, Math.ceil(effectif * 0.15));
const valeurMvt = (a, c) => String((a.special.changes.find(x => x.col === c) || {}).valeur || '');
const douteMvt = a => /ressemblance/.test(a.comment || '') ? 'rapproché seulement par ressemblance du nom'
  : a.champId === 'sortie' && !dmy(valeurMvt(a, P.sortie)) ? `date de sortie illisible (« ${valeurMvt(a, P.sortie)} »)` : '';
function trierMouvements(liste) {
  const surs = liste.filter(a => !douteMvt(a)), sorties = surs.filter(a => a.champId === 'sortie').length, effectif = S.eleves.filter(estInscrit).length;
  return { surs, doutes: liste.filter(douteMvt), anormal: sorties > SEUIL_SORTIES(effectif) ? { sorties, effectif } : null };
}
async function appliquerMouvementsFregata(forcer = false) {
  const { surs, anormal } = trierMouvements(mouvementsEnAttente());
  if (anormal && !forcer) return erreur(`${anormal.sorties} sorties pour ${anormal.effectif} élèves inscrits : c’est anormal, rien n’a été appliqué. Vérifie que le fichier est bien l’export de cette année ; tu peux traiter les élèves un par un.`);
  if (!surs.length) return;
  const actions = surs.flatMap(a => { const e = S.eleves.find(x => x.id === a.eleveId); return e ? actionsModif(e, a.special.changes, a.special.origine) : []; });
  try { await executer(actions, `${surs.length} sortie(s) ou arrivée(s) FREGATA appliquée(s) (« ↶ Annuler » pour revenir en arrière)`, { libelle: `${surs.length} mouvement(s) FREGATA` }); }
  catch (err) { erreur('Application des sorties et arrivées impossible : ' + err.message); }
}
// Bandeau de la page : liste nominative des mouvements en attente, avant toute application
function bandeauMouvements(liste) {
  const { surs, doutes, anormal } = trierMouvements(liste);
  const ligne = a => `<tr><td class="s"><strong>${esc(a.eleve)}</strong></td><td class="s">${esc(a.classe || '')}</td><td class="s">${a.champId === 'sortie' ? 'Sortie' : 'Arrivée'}</td>
    <td class="s" style="white-space:normal">${esc(a.fr)}</td><td class="s" style="white-space:normal">${douteMvt(a) ? `<span style="color:var(--rouge)">à traiter un par un : ${esc(douteMvt(a))}</span>` : `<span class="note" style="margin:0">rapproché sur ${esc(a.comment || '?')}</span>`}</td></tr>`;
  return `<div class="import-zone" style="border-style:solid;background:#fff3dc;display:block">
    <p style="margin:0 0 6px"><strong>${liste.length} sortie(s) ou arrivée(s) saisie(s) dans FREGATA ne sont pas encore reportées.</strong> Vérifie la liste avant de les appliquer : une sortie fait passer l’élève en « Démissionnaire ».</p>
    <div class="conteneur-table" style="max-height:260px;overflow:auto"><table class="travail sans-tri"><thead><tr><th>Élève</th><th>Classe</th><th>Mouvement</th><th>FREGATA</th><th>Remarque</th></tr></thead>
      <tbody>${[...surs, ...doutes].map(ligne).join('')}</tbody></table></div>
    ${anormal ? `<p class="erreur-champ" style="margin:6px 0 0">${anormal.sorties} sorties pour ${anormal.effectif} élèves inscrits : c’est inhabituel (plus de ${SEUIL_SORTIES(anormal.effectif)}). Vérifie que le fichier est bien l’export de cette année avant d’appliquer.</p>
      <div class="actions" style="margin-top:6px"><button class="bouton danger" id="f-mouvements" data-force="1">Appliquer quand même ces ${surs.length} mouvement(s)</button>
        <span class="note" style="margin:0">${doutes.length ? `${doutes.length} autre(s) à traiter un par un ci-dessous. ` : ''}« Laisser tel quel » sur une ligne l’écarte de la liste.</span></div>`
      : surs.length ? `<div class="actions" style="margin-top:6px"><button class="bouton" id="f-mouvements">Appliquer ces ${surs.length} mouvement(s)</button>
        <span class="note" style="margin:0">${doutes.length ? `${doutes.length} autre(s) à traiter un par un ci-dessous. ` : ''}« Laisser tel quel » sur une ligne l’écarte de la liste.</span></div>` : '<p class="note" style="margin:6px 0 0">Ces mouvements sont à traiter un par un ci-dessous.</p>'}
  </div>`;
}

async function chargerFregata() {
  try {
    const tables = await listerTables();
    S.fregata = tables.includes(T_FREG) ? enLignes(await grist.docApi.fetchTable(T_FREG)) : [];
  } catch (e) { S.fregata = []; }
  oublierAnomalies();
}

// ----- Tables de suivi : décisions, corrections, journal -----
// P89 : colonnes de chaque table d'après la description que Grist tient de ses tables (_grist_Tables, _grist_Tables_column), comme chargerStructureSource
// (module 29). Rend { table : ensemble de ses colonnes } ; une table est absente du résultat (à lire elle-même) quand la description n'est pas lisible,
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
    creer.push(['AddTable', T_DEC, [col('Cle'), col('Dossier'), col('Eleve'), col('Champ'), col('Valeur_DM'), col('Valeur_FREGATA'), col('Decision'), col('Decide_le', 'DateTime:Europe/Paris'), col('Decide_par')]]);
    declencheurs.push(['ModifyColumn', T_DEC, 'Decide_le', { formula: 'NOW()', recalcWhen: 2 }], ['ModifyColumn', T_DEC, 'Decide_par', { formula: FORMULE_AUTEUR, recalcWhen: 2 }]);
  }
  if (!tables.includes(T_COR)) {
    creer.push(['AddTable', T_COR, [col('Dossier'), col('Colonne'), col('Champ'), col('Valeur'), col('Valeur_origine'), col('Cree_le', 'DateTime:Europe/Paris'), col('Auteur')]]);
    declencheurs.push(['ModifyColumn', T_COR, 'Cree_le', { formula: 'NOW()', recalcWhen: 2 }], ['ModifyColumn', T_COR, 'Auteur', { formula: FORMULE_AUTEUR, recalcWhen: 2 }]);
  }
  if (!tables.includes(T_HORS)) {
    creer.push(['AddTable', T_HORS, [col('Dossier'), col('Nom'), col('Prenom'), col('Origine'), col('Cle_FREGATA'), col('Ajoute_le', 'DateTime:Europe/Paris'), col('Auteur')]]);
    declencheurs.push(['ModifyColumn', T_HORS, 'Ajoute_le', { formula: 'NOW()', recalcWhen: 2 }], ['ModifyColumn', T_HORS, 'Auteur', { formula: FORMULE_AUTEUR, recalcWhen: 2 }]);
  }
  if (!tables.includes(T_JOU)) {
    creer.push(['AddTable', T_JOU, [col('Date_heure', 'DateTime:Europe/Paris'), col('Auteur'), col('Dossier'), col('Eleve'), col('Classe'), col('Champ'), col('Colonne'),
      col('Ancienne_valeur'), col('Nouvelle_valeur'), col('Origine'), col('Saisi_le')]]);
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
// tables touchées (rechargerTables, module 21). Les lectures partent en même temps, dans le même ordre qu'avant.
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
const dateSaisie = d => d ? d.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : 'date de saisie inconnue';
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

// ----- Rapprochement Démarche Numérique ↔ FREGATA et détection des anomalies -----
const egalTexte = (a, b) => lettres(a) === lettres(b);
function egalCommune(a, b) {
  const x = lettres(a).replace(/ARRONDISSEMENT/g, ''), y = lettres(b).replace(/ARRONDISSEMENT/g, '');
  return x === y || (x.length >= 3 && y.length >= 3 && (x.includes(y) || y.includes(x)));
}
// Noms des responsables : « Martin épouse Durand » et « Martin » sont considérés comme identiques
const egalInclus = (a, b) => { const x = lettres(a), y = lettres(b); return x === y || (x.length >= 3 && y.length >= 3 && (x.includes(y) || y.includes(x))); };
const egalTel = (a, b) => chiffres9(a) === chiffres9(b);
const egalMail = (a, b) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();
const egalStrict = (a, b) => String(a ?? '').trim() === String(b ?? '').trim();

function rapprocher() {
  const dsParCle = (fn) => { const m = new Map(); S.eleves.forEach(e => { const k = fn(e); if (k) (m.get(k) || m.set(k, []).get(k)).push(e); }); return m; };
  const iNomDate = dsParCle(e => lettres(e[COL.nom]) + '|' + dateDM(e));
  const iPrenomDate = dsParCle(e => lettres(e[COL.prenom]) + '|' + dateDM(e));
  const iNomPrenom = dsParCle(e => lettres(e[COL.nom]) + '|' + lettres(e[COL.prenom]));
  const iDate = dsParCle(e => dateDM(e));
  const pris = new Set(), paires = [], seulsF = [];
  const unique = l => { const r = (l || []).filter(e => !pris.has(e.id)); return r.length === 1 ? r[0] : null; };
  S.fregata.forEach(f => {
    const d = Fv(f, EF.naissance);
    let e = null, comment = '';
    if ((e = unique(iNomDate.get(lettres(Fv(f, EF.nom)) + '|' + d)) || unique(iNomDate.get(lettres(Fv(f, EF.nomNaissance)) + '|' + d)))) comment = 'nom et date de naissance';
    else if ((e = unique(iPrenomDate.get(lettres(Fv(f, EF.prenom)) + '|' + d)))) comment = 'prénom et date de naissance';
    else if ((e = unique(iNomPrenom.get(lettres(Fv(f, EF.nom)) + '|' + lettres(Fv(f, EF.prenom)))))) comment = 'nom et prénom';
    else {
      const cible = lettres(Fv(f, EF.nom)) + lettres(Fv(f, EF.prenom));
      const c = (iDate.get(d) || []).filter(x => !pris.has(x.id)).map(x => [similarite(lettres(x[COL.nom]) + lettres(x[COL.prenom]), cible), x]).sort((a, b) => b[0] - a[0])[0];
      if (c && c[0] >= 0.6) { e = c[1]; comment = 'ressemblance du nom, même date de naissance'; }
    }
    if (e) { pris.add(e.id); paires.push({ f, e, comment }); } else seulsF.push(f);
  });
  return { paires, seulsF, seulsDM: S.eleves.filter(e => !pris.has(e.id)) };
}

const cleFreg = f => 'F:' + (Fv(f, EF.rnie) || Fv(f, EF.ina) || lettres(Fv(f, EF.nom)) + lettres(Fv(f, EF.prenom)) + Fv(f, EF.naissance));
const cleAnomalie = (qui, champ, dm, fr) => [qui, champ, norm(dm).trim(), norm(fr).trim()].join('|');

// P77 : le rapprochement (comparaison de tous les champs, responsables, noms proches) est gardé en mémoire et rendu tel quel tant que rien n'a
// changé : ni l'export (chargerFregata), ni les décisions, corrections et élèves hors démarche (chargerSuivi), ni les élèves (recalculer), qui
// l'oublient tous les trois. Par sûreté il porte aussi la version des données (toute lecture ou écriture dans Grist la change, module 05), les
// listes lues, le référentiel des classes (codes de division) et la date de rentrée : au moindre écart, il est refait.
// Ceux qui le reçoivent (page FREGATA, « Modifications », tuile de l'accueil) le lisent sans le modifier.
let _anomalies = null;
const oublierAnomalies = () => { _anomalies = null; };
function calculerAnomalies() {
  const cle = [versionDonnees(), S.fregata, S.fregata.length, S.eleves, S.eleves.length, S.decisions, S.decisions.size, S.classes, DATE_RENTREE];
  if (_anomalies && _anomalies.cle.every((x, i) => x === cle[i])) return _anomalies.resultat;
  const resultat = rapprocherEtComparer();
  _anomalies = { cle, resultat };
  return resultat;
}
function rapprocherEtComparer() {
  if (!S.fregata.length) return { liste: [], rapp: { paires: [], seulsF: [], seulsDM: [] } };
  const rapp = rapprocher(), liste = [];
  const ajouter = a => { a.cle = cleAnomalie(a.dossier || a.fcle, a.champId, a.dm, a.fr); a.decision = S.decisions.get(a.cle) || null; liste.push(a); };

  rapp.paires.forEach(({ f, e, comment }) => {
    const base = { dossier: String(e[COL.dossier]), eleveId: e.id, eleve: `${maj(e[COL.nom])} ${e[COL.prenom] || ''}`, classe: e[COL.classe], comment };
    const comparer = (champId, champ, dm, fr, egal, colDM, valCorr) => {
      if (vide(dm) && vide(fr)) return;
      if (!vide(dm) && !vide(fr) && egal(dm, fr)) return;
      ajouter({ ...base, type: 'champ', champId, champ, dm: dm ?? '', fr: fr ?? '', egal,
        correction: colDM && !vide(fr) ? { col: colDM, valeur: valCorr !== undefined ? valCorr : fr } : null, colDM });
    };
    comparer('nom', 'Nom', e[COL.nom], Fv(f, EF.nom), egalTexte, COL.nom);
    comparer('prenom', 'Prénom', e[COL.prenom], Fv(f, EF.prenom), egalTexte, COL.prenom, capitaliser(Fv(f, EF.prenom)));
    comparer('civilite', 'Civilité', e[COL.civilite], Fv(f, EF.civilite).replace(/\.$/, ''), egalStrict, COL.civilite);
    comparer('naissance', 'Date de naissance', dateDM(e), Fv(f, EF.naissance), egalStrict, COL.naissance);
    comparer('lieu', 'Commune de naissance', e[COL.lieuNaissance], Fv(f, EF.communeNaissance), egalCommune, COL.lieuNaissance, capitaliser(Fv(f, EF.communeNaissance)));
    const div = Fv(f, EF.division);
    if (divisionClasse(div) || divisionsSaisies()) comparer('classe', 'Classe', e[COL.classe], divisionClasse(div) || div, egalStrict, divisionClasse(div) ? COL.classe : null);
    comparer('regime', 'Régime', e[COL.regime], Fv(f, EF.regime), egalStrict, COL.regime);
    comparer('lv', 'Langue vivante', e[COL.lv], Fv(f, EF.lv1), egalTexte, COL.lv);
    comparer('tel', 'Téléphone élève', e[COL.tel], Fv(f, EF.tel), egalTel, COL.tel);
    comparer('mail', 'Email élève', e[COL.email], Fv(f, EF.mail), egalMail, COL.email);
    const a = adresseEleve(e);
    comparer('cp', 'Code postal (résidence)', a.cp, Fv(f, EF.cp), egalStrict, null);

    // Responsables légaux : on associe chaque responsable FREGATA à celui de Démarche Numérique (même nom, sinon même lien)
    const respDM = [1, 2, 3].map(n => ({ n, r: RESP(n) })).filter(({ r }) => !vide(e[r.nom]) || !vide(e[r.prenom]));
    const utilises = new Set();
    [1, 2].forEach(k => {
      const lien = Fv(f, enteteResp(k, 'lien')), nom = Fv(f, enteteResp(k, 'nom')), prenom = Fv(f, enteteResp(k, 'prenom'));
      if (!nom || /lui-m[eê]me/i.test(lien)) return;
      let m = respDM.find(({ n, r }) => !utilises.has(n) && egalInclus(e[r.nom], nom) && lettres(e[r.prenom]) === lettres(prenom))
        || respDM.find(({ n, r }) => !utilises.has(n) && lettres(e[r.lien]) === lettres(lien) && respDM.filter(x => lettres(e[x.r.lien]) === lettres(lien)).length === 1);
      const etiquette = `Responsable (${lien || 'lien inconnu'})`;
      if (!m) {
        const libre = [1, 2, 3].find(n => vide(e[RESP(n).nom]) && vide(e[RESP(n).prenom]));
        const R = libre ? RESP(libre) : null;
        ajouter({ ...base, type: 'resp', champId: `resp${k}`, champ: etiquette, dm: '', fr: `${capitaliser(prenom)} ${nom}`, correction: null,
          message: libre ? 'Responsable présent dans FREGATA mais absent de ' + SERVICE_INSCRIPTION : 'Responsable absent de ' + SERVICE_INSCRIPTION + ', et les 3 emplacements responsables sont déjà occupés',
          special: libre ? { label: `Ajouter dans ${SERVICE_COURT} (responsable ${libre})`, origine: 'FREGATA : responsable ajouté', changes: [
            { col: R.lien, champ: `Responsable ${libre} : lien`, valeur: lien },
            { col: R.civilite, champ: `Responsable ${libre} : civilité`, valeur: Fv(f, enteteResp(k, 'civilite')).replace(/\.$/, '') },
            { col: R.nom, champ: `Responsable ${libre} : nom`, valeur: nom },
            { col: R.prenom, champ: `Responsable ${libre} : prénom`, valeur: capitaliser(prenom) },
            { col: R.tel, champ: `Responsable ${libre} : téléphone`, valeur: Fv(f, enteteResp(k, 'tel1')) },
            { col: R.email, champ: `Responsable ${libre} : email`, valeur: Fv(f, enteteResp(k, 'mail')) }] } : null });
        return;
      }
      utilises.add(m.n);
      const r = m.r, tels = [Fv(f, enteteResp(k, 'tel1')), Fv(f, enteteResp(k, 'tel2')), Fv(f, enteteResp(k, 'tel3'))].filter(Boolean);
      comparer(`r${k}nom`, `${etiquette} : nom`, e[r.nom], nom, egalInclus, r.nom);
      comparer(`r${k}prenom`, `${etiquette} : prénom`, e[r.prenom], prenom, egalTexte, r.prenom, capitaliser(prenom));
      if (!tels.some(t => egalTel(t, e[r.tel]))) comparer(`r${k}tel`, `${etiquette} : téléphone`, e[r.tel], tels.join(' / '), () => false, r.tel, tels[0]);
      comparer(`r${k}mail`, `${etiquette} : email`, e[r.email], Fv(f, enteteResp(k, 'mail')), egalMail, r.email);
    });

    const sortie = Fv(f, EF.sortieFormation) || Fv(f, EF.sortieEtab), motif = Fv(f, EF.motifSortie);
    if (sortie && e[P.statut] !== DEMISSION) ajouter({ ...base, type: 'statut', champId: 'sortie', champ: 'Sortie de l’établissement', dm: statutEleve(e),
      fr: `Sorti le ${sortie}${motif ? ` (${motif})` : ''}`, correction: null, message: 'Sortie saisie dans FREGATA',
      special: { label: 'Marquer démissionnaire', confirmer: 'Confirmer : démissionnaire', origine: 'FREGATA : sortie saisie dans FREGATA', changes: [
        { col: P.statut, champ: 'Statut', valeur: DEMISSION }, { col: P.sortie, champ: 'Date de sortie', valeur: sortie }, { col: P.motif, champ: 'Motif de sortie', valeur: motif }] } });
    const entree = Fv(f, EF.entreeFormation);
    if (dmy(entree) && dmy(entree) > dmy(DATE_RENTREE) && e[P.arrivee] !== entree) ajouter({ ...base, type: 'statut', champId: 'arrivee', champ: 'Arrivée en cours d’année',
      dm: e[P.arrivee] || `Rentrée (${DATE_RENTREE})`, fr: `Entrée en formation le ${entree}`, correction: null,
      special: { label: 'Enregistrer l’arrivée', origine: 'FREGATA : entrée en formation après la rentrée', changes: [{ col: P.arrivee, champ: 'Date d’arrivée', valeur: entree }] } });
    if (e[P.statut] === NON_VENU) ajouter({ ...base, type: 'statut', champId: 'nonvenu', champ: 'Statut', dm: NON_VENU, fr: `Présent (${Fv(f, EF.etat) || 'inscrit'})`, correction: null,
      message: 'Élève marqué non venu mais présent dans FREGATA',
      special: { label: 'Réintégrer l’élève', origine: 'Réintégration (présent dans FREGATA)', changes: [{ col: P.statut, champ: 'Statut', valeur: '' }, { col: P.sortie, champ: 'Date de sortie', valeur: '' }, { col: P.motif, champ: 'Motif de sortie', valeur: '' }] } });
    const etatF = Fv(f, EF.etat);
    if (etatF && etatF !== 'Immatriculé') ajouter({ ...base, type: 'info', champId: 'etat', champ: 'Immatriculation FREGATA', dm: '', fr: etatF, correction: null });
  });

  rapp.seulsDM.filter(estInscrit).forEach(e => ajouter({ dossier: String(e[COL.dossier]), eleveId: e.id, eleve: `${maj(e[COL.nom])} ${e[COL.prenom] || ''}`, classe: e[COL.classe],
    type: 'absent', champId: 'absentF', champ: 'Présence dans FREGATA', dm: 'Dossier accepté', fr: '', correction: null,
    message: 'Élève inscrit sur ' + SERVICE_INSCRIPTION + ' mais introuvable dans FREGATA',
    special: { label: 'Marquer non venu', confirmer: 'Confirmer : non venu', origine: 'Élève marqué non venu (absent de FREGATA)', changes: [{ col: P.statut, champ: 'Statut', valeur: NON_VENU }] } }));
  rapp.seulsF.forEach(f => {
    const div = Fv(f, EF.division);
    ajouter({ fcle: cleFreg(f), eleve: nomFreg(f), classe: divisionClasse(div) || `${div} (${Fv(f, EF.formation)})`, type: 'absent', champId: 'absentDM',
      champ: 'Présence dans ' + SERVICE_INSCRIPTION, dm: '', fr: `${Fv(f, EF.statut) || 'Apprenant'}, né(e) le ${Fv(f, EF.naissance)}`, correction: null,
      message: 'Apprenant présent dans FREGATA mais sans dossier ' + SERVICE_INSCRIPTION, integrer: f });
  });
  return { liste, rapp };
}

// ----- Actions sur les anomalies -----
async function decider(a, decision) {
  try {
    await assurerTablesSuivi();
    const ex = S.decisions.get(a.cle);
    const donnees = { Cle: a.cle, Dossier: a.dossier || a.fcle, Eleve: a.eleve, Champ: a.champ, Valeur_DM: String(a.dm ?? ''), Valeur_FREGATA: String(a.fr ?? ''), Decision: decision };
    await appliquerActions([ex ? ['UpdateRecord', T_DEC, ex.id, donnees] : ['AddRecord', T_DEC, null, donnees]]);
    await chargerSuivi({ touchees: [T_DEC] }); vueFregata();   // P89 : le journal n'a pas changé, il n'est pas relu (la date et l'auteur de la décision sont posés par Grist)
  } catch (e) { erreur('Enregistrement de la décision impossible : ' + e.message); }
}
async function annulerDecision(a) {
  try { const ex = S.decisions.get(a.cle); if (ex) await appliquerActions([['RemoveRecord', T_DEC, ex.id]]); await chargerSuivi({ touchees: [T_DEC] }); vueFregata(); }
  catch (e) { erreur('Annulation impossible : ' + e.message); }
}

// Moteur de modification : chaque changement devient une correction + une ligne de journal
function actionsModif(e, changes, origine, dateEffet = '') {
  const brut = S.brut.find(x => x.id === e.id) || {};
  const dossier = String(e[COL.dossier]), eleve = `${maj(e[COL.nom])} ${e[COL.prenom] || ''}`.trim();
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
    actions.push(['AddRecord', T_JOU, null, { Dossier: dossier, Eleve: eleve, Classe: e[COL.classe] || '', Champ: champ, Colonne: c,
      Ancienne_valeur: lisible(ancienne), Nouvelle_valeur: lisible(valeur), Origine: origine, Date_effet: eff, Saisi_le: new Date().toISOString() }]);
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

async function corriger(a, colDM, valeur, origine) {
  valeur = String(valeur ?? '').trim();
  if (DATE_COLS.has(colDM) && !dmy(valeur)) return erreur('Saisis la date au format jj/mm/aaaa.');
  const e = S.eleves.find(x => String(x[COL.dossier]) === a.dossier);
  if (!e) return;
  const actions = actionsModif(e, [{ col: colDM, champ: a.champ, valeur, effet: '' }], origine);
  // Valeur différente de FREGATA : l'écart restant est marqué « corrigé » pour ne pas revenir dans « À traiter »
  if (a.egal && !vide(a.fr) && !a.egal(valeur, a.fr)) {
    const cle = cleAnomalie(a.dossier, a.champId, valeur, a.fr), exd = S.decisions.get(cle);
    const d = { Cle: cle, Dossier: a.dossier, Eleve: a.eleve, Champ: a.champ, Valeur_DM: valeur, Valeur_FREGATA: String(a.fr), Decision: 'corrige' };
    actions.push(exd ? ['UpdateRecord', T_DEC, exd.id, d] : ['AddRecord', T_DEC, null, d]);
  }
  S.saisie = null;
  try { await executer(actions, `${a.champ} corrigé pour ${a.eleve}`); }
  catch (err) { erreur('Correction impossible (droits insuffisants ?) : ' + err.message); }
}

// ----- Formulaire de modification d'un élève -----
function champsEdition(e) {
  const classes = [...new Set([...ORDRE_CLASSES, ...S.eleves.map(x => x[COL.classe]).filter(Boolean)])].sort(triClasses);
  const L = [
    ['Identité', COL.nom, 'Nom'], ['Identité', COL.prenom, 'Prénom'], ['Identité', COL.prenomsCI, 'Prénoms (état civil)'],
    ['Identité', COL.civilite, 'Civilité', ['M', 'Mme']], ['Identité', COL.naissance, 'Date de naissance', 'date'],
    ['Identité', COL.lieuNaissance, 'Commune de naissance'], ['Identité', COL.nationalite, 'Nationalité'],
    ['Scolarité', COL.classe, 'Classe', classes], ['Scolarité', COL.regime, 'Régime', listeRegimes()],
    
    ['Contact élève', COL.tel, 'Téléphone élève'], ['Contact élève', COL.email, 'Email élève'], ['Contact élève', COL.adresse, 'Adresse élève', 'adresse'],
  ];
  [1, 2, 3].forEach(n => { const r = RESP(n), g = `Responsable ${n}`;
    L.push([g, r.lien, `${g} : lien`], [g, r.civilite, `${g} : civilité`, ['M', 'Mme']], [g, r.nom, `${g} : nom`], [g, r.prenom, `${g} : prénom`],
      [g, r.tel, `${g} : téléphone`], [g, r.telPro, `${g} : téléphone pro`], [g, r.email, `${g} : email`], [g, r.adresse, `${g} : adresse`, 'adresse']); });
  return L.map(([groupe, c, label, type]) => ({ groupe, col: c, label, type, valeur: valeurAffichee(e, c) }));
}
// Valeur saisie dans le formulaire (une adresse est recomposée à partir de ses trois morceaux)
function lireSaisie(racine, c, e) {
  if (ADRESSE_COLS.has(c)) { const q = p => { const el = racine.querySelector(`[data-adr="${c}"][data-part="${p}"]`); return el ? el.value : ''; };
    return racine.querySelector(`[data-adr="${c}"]`) ? adrJSON(q('rue'), q('cp'), q('ville'), e[c]) : valeurAffichee(e, c); }
  const el = racine.querySelector(`[data-col="${c}"]`); return el ? el.value.trim() : '';
}

function formulaireEdition(e) {
  const champs = champsEdition(e), groupes = [...new Set(champs.map(c => c.groupe))];
  const saisie = c => {
    if (c.type === 'adresse') { const p = adrParts(e[c.col]);
      return `<div class="saisie-adresse"><input type="text" data-adr="${c.col}" data-part="rue" value="${esc(p.rue)}" placeholder="N° et rue, lieu-dit">
        <input type="text" data-adr="${c.col}" data-part="cp" value="${esc(p.cp)}" placeholder="Code postal" inputmode="numeric">
        <input type="text" data-adr="${c.col}" data-part="ville" value="${esc(p.ville)}" placeholder="Commune"></div>`; }
    if (Array.isArray(c.type)) { const opts = c.valeur && !c.type.includes(c.valeur) ? [c.valeur, ...c.type] : c.type;
      return `<select data-col="${c.col}"><option value=""></option>${opts.map(o => `<option ${o === c.valeur ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`; }
    return `<input type="text" data-col="${c.col}" value="${esc(c.valeur)}" ${c.type === 'date' ? 'placeholder="jj/mm/aaaa"' : ''}>`;
  };
  return `<p class="aide">Les données d’origine (${SERVICE_INSCRIPTION}) ne sont pas écrasées : chaque changement est enregistré comme une correction, visible et annulable dans « Modifications ».</p>
    ${groupes.map(g => `<fieldset><legend>${esc(g)}</legend>
      <div class="grille">${champs.filter(c => c.groupe === g).map(c => `<label class="champ${c.type === 'adresse' ? ' champ-large' : ''}"><div class="lbl">${esc(c.label.replace(/^Responsable \d : /, ''))}</div>${saisie(c)}</label>`).join('')}</div>
      ${g === 'Scolarité' ? `<label class="champ" style="display:block;margin-top:12px"><div class="lbl">Date d’effet d’un changement de classe ou de régime</div>
        <input type="text" id="ed-effet" value="${esc(aujourdhui())}" placeholder="jj/mm/aaaa" style="max-width:160px"></label>` : ''}</fieldset>`).join('')}
    <fieldset><legend>Statut dans l’établissement</legend><div class="grille">
      <label class="champ"><div class="lbl">Statut</div><select data-col="${P.statut}">
        ${[['', 'Inscrit'], [DEMISSION, 'Démissionnaire'], [NON_VENU, 'Non venu']].map(([v, l]) => `<option value="${v}" ${(e[P.statut] || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="champ"><div class="lbl">Date de sortie</div><input type="text" data-col="${P.sortie}" value="${esc(e[P.sortie] || '')}" placeholder="jj/mm/aaaa"></label>
      <label class="champ"><div class="lbl">Motif de sortie</div><input type="text" data-col="${P.motif}" value="${esc(e[P.motif] || '')}"></label>
      <label class="champ"><div class="lbl">Date d’arrivée (si après la rentrée)</div><input type="text" data-col="${P.arrivee}" value="${esc(e[P.arrivee] || '')}" placeholder="jj/mm/aaaa"></label>
      <label class="champ"><div class="lbl">Boursier${bool(e[COL.bourse]) ? ' (demande déposée)' : ''}</div><select data-col="${P.boursier}">
        ${['', 'Oui', 'Non'].map(v => `<option value="${v}" ${(e[P.boursier] || '') === v ? 'selected' : ''}>${v || 'Non renseigné'}</option>`).join('')}</select></label>
    </div></fieldset>
    <div class="actions"><button class="bouton" id="ed-valider">Enregistrer les modifications</button><button class="bouton second" id="ed-fermer">Annuler</button></div>`;
}

function brancherEdition(e) {
  $('#ed-fermer').addEventListener('click', () => { S.edition = false; afficherFiche(); });
  $('#ed-valider').addEventListener('click', () => {
    const lire = c => lireSaisie($('#fiche'), c, e);
    const effet = $('#ed-effet').value.trim();
    const sortie = lire(P.sortie), arrivee = lire(P.arrivee);
    // Saisir une date de sortie suffit : l'élève devient démissionnaire et sort de sa classe
    // (si l'élève était déjà sorti et qu'on repasse le statut à « Inscrit », c'est une réintégration : la date est alors ignorée)
    const statut = lire(P.statut) || (sortie && !e[P.statut] ? DEMISSION : '');
    const naissance = lire(COL.naissance);
    if (naissance && !dmy(naissance)) return erreur('Date de naissance : utilise le format jj/mm/aaaa.');
    if (statut === DEMISSION && !dmy(sortie)) return erreur('Pour un démissionnaire, indique la date de sortie (jj/mm/aaaa).');
    if (sortie && !dmy(sortie)) return erreur('Date de sortie : utilise le format jj/mm/aaaa.');
    if (arrivee && !dmy(arrivee)) return erreur('Date d’arrivée : utilise le format jj/mm/aaaa.');
    if (effet && !dmy(effet)) return erreur('Date d’effet : utilise le format jj/mm/aaaa.');
    erreur('');
    const changes = champsEdition(e).map(c => ({ col: c.col, champ: c.label, valeur: lire(c.col),
      effet: c.col === COL.classe || c.col === COL.regime ? effet : '' }));
    changes.push({ col: P.statut, champ: 'Statut', valeur: statut },
      { col: P.sortie, champ: 'Date de sortie', valeur: statut ? sortie : '' },
      { col: P.motif, champ: 'Motif de sortie', valeur: statut ? lire(P.motif) : '' },
      { col: P.arrivee, champ: 'Date d’arrivée', valeur: arrivee },
      { col: P.boursier, champ: 'Boursier', valeur: lire(P.boursier) });
    if (arrivee && sortie && dmy(sortie) < dmy(arrivee)) return erreur('La date de sortie est antérieure à la date d’arrivée.');
    if (!statut && !e[P.statut] && lire(P.motif)) return erreur('Un motif de sortie est saisi sans date de sortie : indique la date de sortie ou efface le motif.');
    const actions = actionsModif(e, changes, 'Modification manuelle (fiche élève)');
    lancer(actions, statut === DEMISSION && e[P.statut] !== DEMISSION ? 'Élève sorti de la classe (démissionnaire)' : statut === NON_VENU && e[P.statut] !== NON_VENU ? 'Élève marqué non venu' : actions.length ? 'Fiche mise à jour' : 'Aucun changement');
  });
}

// ----- Page FREGATA -----
const STATUTS = [['a_traiter', 'À traiter'], ['fregata', 'À corriger dans FREGATA'], ['ignoree', 'Laissées telles quelles'], ['corrige', 'Corrigées autrement'], ['tout', 'Tout']];
// Decision est relue d'Anomalies_decisions et sert de nom de classe : seules les trois décisions que le widget enregistre sont reconnues
const DECISIONS = new Set(['fregata', 'ignoree', 'corrige']);
const statutDe = a => a.decision && DECISIONS.has(a.decision.Decision) ? a.decision.Decision : 'a_traiter';

function vueFregata() {
  if (S.page !== 'fregata') return;
  const { liste, rapp } = calculerAnomalies();
  S.anomalies = liste;
  const mouvements = liste.filter(a => a.special && !a.decision && (a.champId === 'sortie' || a.champId === 'arrivee'));   // = mouvementsEnAttente(), sans refaire le rapprochement
  const derniere = S.fregata[0] ? Fv(S.fregata[0], 'Importe_le') : '';
  const nb = Object.fromEntries(STATUTS.map(([k]) => [k, k === 'tout' ? liste.length : liste.filter(a => statutDe(a) === k).length]));
  const classes = [...new Set(liste.map(a => a.classe).filter(Boolean))].sort(triClasses);
  const champs = [...new Set(liste.map(a => a.champ.replace(/ :.*$/, '').replace(/\s*\(.*\)$/, '')))].sort();
  if (S.fChamp && !champs.includes(S.fChamp)) S.fChamp = '';   // filtre mémorisé sur un type d'écart disparu ou renommé (P1) : « Tous les écarts »
  const vis = liste.filter(a => (S.fStatut === 'tout' || statutDe(a) === S.fStatut) && (!S.fClasseF || a.classe === S.fClasseF) &&
    (!S.fChamp || a.champ.replace(/ :.*$/, '').replace(/\s*\(.*\)$/, '') === S.fChamp));
  const groupes = new Map();
  vis.forEach(a => { const k = a.dossier || a.fcle; (groupes.get(k) || groupes.set(k, []).get(k)).push(a); });
  const ordre = [...groupes.values()].sort((x, y) => triClasses(x[0].classe, y[0].classe) || x[0].eleve.localeCompare(y[0].eleve, 'fr'));

  $('#vue').innerHTML = `<div class="page">
    <h1>Synchronisation FREGATA</h1>
    <p class="intro">Compare les dossiers ${SERVICE_INSCRIPTION} (${SERVICE_COURT}) avec l’export « Apprenants » de FREGATA. Les corrections ne modifient pas les tables synchronisées : elles sont appliquées par-dessus et tracées dans « Modifications ».</p>
    <div class="import-zone">
      <label class="bouton f-importer">Importer un export FREGATA (.csv)<input type="file" id="f-fichier" accept=".csv,.txt" hidden></label>
      <span class="note" style="margin:0">${S.fregata.length ? `Dernier import : ${esc(Fv(S.fregata[0], 'Fichier'))}, ${S.fregata.length} apprenants${derniere ? `, le ${new Date(derniere).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })}` : ''}. Les coordonnées bancaires ne sont pas importées.` : 'Aucun export importé pour l’instant.'}</span>
    </div>
    ${S.fregAttente ? `<div class="import-zone" style="border-style:solid;background:#fde8e6;display:block">
      <p style="margin:0 0 6px"><strong>« ${esc(S.fregAttente.fichier.name)} » ne contient que ${S.fregAttente.n} apprenant(s), contre ${S.fregAttente.avant} dans l’import en place.</strong>
        Est-ce bien l’export complet de cette année ? L’importer remplacera l’import en place (qui ira dans la corbeille).</p>
      <div class="actions"><button class="bouton danger" id="f-remplacer">Remplacer quand même l’import en place</button><button class="bouton second" id="f-abandonner">Abandonner cet import</button></div></div>` : ''}
    ${S.fregata.length && S.fregManquants && S.fregManquants.liste.length && S.fregata[0].Importe_le === S.fregManquants.importeLe ? `<div class="import-zone" id="f-manquants" style="border-style:solid;background:#fff3dc;display:block">
      <p style="margin:0"><strong>${S.fregManquants.liste.length} colonne${S.fregManquants.liste.length > 1 ? 's' : ''} attendue${S.fregManquants.liste.length > 1 ? 's' : ''} absente${S.fregManquants.liste.length > 1 ? 's' : ''} de « ${esc(S.fregManquants.fichier)} » :</strong> ${esc(S.fregManquants.liste.join(', '))}.
        Les informations correspondantes restent vides et ne sont pas comparées. Vérifie que c’est bien l’export « Apprenants » complet de FREGATA.</p></div>` : ''}
    ${S.fregata.length && mouvements.length ? bandeauMouvements(mouvements) : ''}
    ${S.fregata.length ? `
    <div class="chiffres">
      <div class="chiffre"><b>${rapp.paires.length}</b><span>élèves rapprochés</span></div>
      <div class="chiffre"><b>${rapp.seulsDM.length}</b><span>seulement dans ${SERVICE_COURT}</span></div>
      <div class="chiffre"><b>${rapp.seulsF.length}</b><span>seulement dans FREGATA</span></div>
      <div class="chiffre"><b>${nb.a_traiter}</b><span>anomalies à traiter</span></div>
    </div>
    <div class="statuts" role="tablist">${STATUTS.map(([k, l]) => `<button role="tab" data-statut="${k}" aria-selected="${S.fStatut === k}">${l}<span class="nb">${nb[k]}</span></button>`).join('')}</div>
    <div class="outils">
      <select id="f-classe" aria-label="Classe"><option value="">Toutes les classes</option>${classes.map(c => `<option ${c === S.fClasseF ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
      <select id="f-champ" aria-label="Type d’écart"><option value="">Tous les écarts</option>${champs.map(c => `<option ${c === S.fChamp ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
      <span class="note" style="margin:0">${vis.length} écart${vis.length > 1 ? 's' : ''} pour ${ordre.length} élève${ordre.length > 1 ? 's' : ''}</span>
      <span style="flex:1"></span>
      ${S.fStatut === 'fregata' ? '<button class="bouton second" id="f-csv">Télécharger la liste pour FREGATA (CSV)</button>' : ''}
    </div>
    ${ordre.map(carteAnomalies).join('') || `<p class="vide">${S.fStatut === 'a_traiter' ? 'Aucune anomalie à traiter. Tout est à jour.' : 'Aucun écart dans cette catégorie.'}</p>`}` : ''}
  </div>`;

  $('#f-fichier').addEventListener('change', ev => { const fi = ev.target.files[0]; if (fi) importerFregata(fi); });
  // alpha 0.73 (lot 3) : second clic pour appliquer la liste affichée ; remplacement d'un import en place par un fichier beaucoup plus court
  if ($('#f-mouvements')) $('#f-mouvements').addEventListener('click', ev => { const b = ev.currentTarget;
    if (!b.dataset.conf) { b.dataset.conf = '1'; b.textContent = `Confirmer : appliquer ${b.dataset.force ? 'quand même ' : ''}${trierMouvements(mouvements).surs.length} mouvement(s)`; b.classList.add('danger'); etat('Relis la liste, puis clique à nouveau pour appliquer.'); return; }
    b.disabled = true; appliquerMouvementsFregata(!!b.dataset.force); });
  if ($('#f-remplacer')) $('#f-remplacer').addEventListener('click', () => { const f = S.fregAttente && S.fregAttente.fichier; if (f) importerFregata(f, true); });
  if ($('#f-abandonner')) $('#f-abandonner').addEventListener('click', () => { S.fregAttente = null; etat('Import abandonné : l’import en place est conservé'); vueFregata(); });
  if (!S.fregata.length) return;
  $('#vue').querySelectorAll('[data-statut]').forEach(b => b.addEventListener('click', () => { S.fStatut = b.dataset.statut; S.saisie = null; vueFregata(); }));
  $('#f-classe').addEventListener('input', ev => { S.fClasseF = ev.target.value; vueFregata(); });
  $('#f-champ').addEventListener('input', ev => { S.fChamp = ev.target.value; vueFregata(); });
  if ($('#f-csv')) $('#f-csv').addEventListener('click', () => telechargerCSV('Corrections_a_faire_FREGATA',
    ['Élève', 'Classe', 'Champ', 'Valeur ' + SERVICE_INSCRIPTION, 'Valeur FREGATA', 'Signalé le', 'Par'],
    liste.filter(a => statutDe(a) === 'fregata').map(a => [a.eleve, a.classe, a.champ, a.dm, a.fr, dateHeure(a.decision.Decide_le), a.decision.Decide_par])));
  if (S.saisie) { const i = $('#saisie-valeur'); if (i) { i.focus(); i.select(); } }
}

function carteAnomalies(as) {
  const a0 = as[0];
  const ligne = a => {
    const st = statutDe(a), k = esc(a.cle);
    let actions;
    if (S.saisie === a.cle) {
      actions = `<input type="text" id="saisie-valeur" value="${esc(DATE_COLS.has(a.colDM) ? (a.fr || a.dm) : (a.correction ? a.correction.valeur : a.dm))}" aria-label="Nouvelle valeur">
        <button class="principal" data-act="appliquer" data-cle="${k}">Enregistrer dans ${SERVICE_COURT}</button><button data-act="fermer" data-cle="${k}">Annuler</button>`;
    } else if (st !== 'a_traiter') {
      const txt = { fregata: 'À corriger dans FREGATA', ignoree: 'Laissée telle quelle', corrige: 'Corrigée dans ' + SERVICE_COURT }[st];
      actions = `<span class="statut-pastille ${st}">${txt}</span><span class="note" style="margin:0">${esc(a.decision.Decide_par || '')}${a.decision.Decide_le ? `, ${esc(dateHeure(a.decision.Decide_le))}` : ''}</span>
        <button data-act="annuler" data-cle="${k}">Rouvrir</button>`;
    } else if (a.integrer && S.integrer === a.cle) {
      const f = a.integrer, cl = divisionClasse(Fv(f, EF.division)) || '', rg = regimeFregata(f), entree = Fv(f, EF.entreeFormation);
      const classes = [...new Set([...ORDRE_CLASSES, cl].filter(Boolean))], regimes = [...new Set([...listeRegimes(), rg].filter(Boolean))];
      actions = `<div class="form-integrer">
        <label>Classe <select id="int-classe"><option value="">— à choisir —</option>${classes.map(c => `<option ${c === cl ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
        <label>Régime <select id="int-regime"><option value="">— à choisir —</option>${regimes.map(r => `<option ${r === rg ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></label>
        <label>Arrivée <input type="text" id="int-arrivee" value="${esc(dmy(entree) && dmy(entree) > dmy(DATE_RENTREE) ? entree : '')}" placeholder="rentrée" style="max-width:110px"></label>
        <button class="principal" data-act="integrer-ok" data-cle="${k}">Intégrer</button><button data-act="fermer" data-cle="${k}">Annuler</button></div>`;
    } else if (a.integrer) {
      actions = [`<button class="principal" data-act="integrer" data-cle="${k}" title="Créer la fiche de l’élève à partir de FREGATA, sans dossier ${SERVICE_INSCRIPTION}">Intégrer l’élève</button>`,
        `<button data-act="laisser" data-cle="${k}">Laisser tel quel</button>`,
        `<button data-act="signaler" data-cle="${k}">À corriger dans FREGATA</button>`].join('');
    } else if (a.special) {
      actions = [`<button class="principal" data-act="special" data-cle="${k}">${esc(a.special.label)}</button>`,
        `<button data-act="laisser" data-cle="${k}">Laisser tel quel</button>`,
        `<button data-act="signaler" data-cle="${k}">À corriger dans FREGATA</button>`].join('');
    } else {
      actions = [
        a.correction ? `<button class="principal" data-act="prendre" data-cle="${k}" title="Remplacer la valeur ${SERVICE_INSCRIPTION} par celle de FREGATA">Corriger ${SERVICE_COURT} avec FREGATA</button>` : '',
        a.colDM ? `<button data-act="saisir" data-cle="${k}">Autre valeur…</button>` : '',
        `<button data-act="laisser" data-cle="${k}">Laisser tel quel</button>`,
        `<button data-act="signaler" data-cle="${k}">À corriger dans FREGATA</button>`,
      ].join('');
    }
    const v = x => vide(x) ? '<td class="v absent">absent</td>' : `<td class="v">${esc(x)}</td>`;
    return `<tr><td>${esc(a.champ)}${a.message ? `<div class="note" style="margin:2px 0 0">${esc(a.message)}</div>` : ''}</td>${v(a.dm)}${v(a.fr)}<td><div class="actions-anomalie">${actions}</div></td></tr>`;
  };
  return `<section class="carte-anomalies" style="--couleur:${couleurClasse(a0.classe)}">
    <header><strong>${esc(a0.eleve)}</strong><span>${esc(a0.classe || '')}</span>
      ${a0.comment ? `<span class="note">rapproché sur ${esc(a0.comment)}</span>` : ''}
      ${a0.eleveId ? `<button class="lien-bouton" data-act="fiche" data-id="${idSur(a0.eleveId)}">Voir la fiche</button>
        <button class="lien-bouton" style="margin-left:12px" data-act="modifier" data-id="${idSur(a0.eleveId)}">Modifier l’élève</button>` : ''}</header>
    <table class="anomalies"><thead><tr><th style="width:24%">Écart</th><th style="width:22%">${SERVICE_INSCRIPTION}</th><th style="width:22%">FREGATA</th><th>Décision</th></tr></thead>
    <tbody>${as.map(ligne).join('')}</tbody></table></section>`;
}

// ----- Intégration d'un apprenant présent dans FREGATA mais sans dossier Démarche Numérique -----
const regimeFregata = f => { const r = Fv(f, EF.regime) || ''; if (!r) return ''; const k = lettres(r);
  return listeRegimes().find(x => lettres(x) === k) || (/INTERNEEXTERN/.test(k) ? listeRegimes().find(x => /INTERNEEXTERN/.test(lettres(x))) : /INTERN/.test(k) ? listeRegimes().find(x => lettres(x) === 'INTERNE')
    : /DEMI/.test(k) ? listeRegimes().find(x => /DEMI/.test(lettres(x))) : /EXTERN/.test(k) ? listeRegimes().find(x => /^EXTERNE/.test(lettres(x))) : '') || r; };
const civiliteFregata = c => /^(MME|MADAME|MLLE)/.test(lettres(c)) ? 'Mme' : /^(M|MR|MONSIEUR)$/.test(lettres(c)) ? 'M' : String(c || '');
// P4 : numéro du prochain élève sans dossier. Il suit tous les numéros négatifs déjà connus : élèves intégrés encore présents, mais aussi
// corrections et journal des modifications, pour qu'un élève retiré ne « prête » pas ses lignes de journal au suivant
function prochainNumeroHors() {
  const neg = d => { const n = Number(d); return Number.isInteger(n) && n < 0 ? -n : 0; };
  return 1 + [...(S.hors || []).map(h => Math.abs(Number(h.Dossier) || 0)), ...(S.corrections || []).map(c => neg(c.Dossier)), ...(S.journal || []).map(j => neg(j.Dossier))].reduce((m, n) => Math.max(m, n), 0);
}
async function integrerEleve(f, classe, regime, arrivee) {
  if (!classe) return erreur('Choisis la classe de l’élève avant de l’intégrer.');
  if (arrivee && !dmy(arrivee)) return erreur('Date d’arrivée : utilise le format jj/mm/aaaa.');
  erreur('');
  // Le numéro se déduit des quatre tables de suivi : elles sont relues juste avant (un élève intégré, ou intégré puis retiré, entre-temps par une
  // autre personne a déjà pris le sien ; le journal, qui n'est plus relu après chaque enregistrement depuis P89, garde seul la trace d'un élève retiré)
  await chargerSuivi();
  const n = prochainNumeroHors(), dossier = String(-n);
  const e = { id: -n, [COL.dossier]: dossier, [COL.nom]: Fv(f, EF.nom), [COL.prenom]: Fv(f, EF.prenom) }, r1 = RESP(1);
  const champs = [[COL.nom, 'Nom', Fv(f, EF.nom)], [COL.prenom, 'Prénom', Fv(f, EF.prenom)], [COL.civilite, 'Civilité', civiliteFregata(Fv(f, EF.civilite))],
    [COL.naissance, 'Date de naissance', Fv(f, EF.naissance)], [COL.lieuNaissance, 'Commune de naissance', Fv(f, EF.communeNaissance)],
    [COL.classe, 'Classe', classe], [COL.regime, 'Régime', regime], [COL.tel, 'Téléphone élève', Fv(f, EF.tel)], [COL.email, 'Email élève', Fv(f, EF.mail)],
    [COL.lv, 'Langue vivante', Fv(f, EF.lv1)], [r1.nom, 'Responsable 1 : nom', Fv(f, enteteResp(1, 'nom'))], [r1.prenom, 'Responsable 1 : prénom', Fv(f, enteteResp(1, 'prenom'))],
    [r1.lien, 'Responsable 1 : lien', Fv(f, enteteResp(1, 'lien'))], [P.arrivee, 'Date d’arrivée', arrivee]].filter(([, , v]) => !vide(v));
  const actions = [['AddRecord', T_HORS, null, { Dossier: dossier, Nom: Fv(f, EF.nom), Prenom: Fv(f, EF.prenom), Origine: 'FREGATA', Cle_FREGATA: cleFreg(f) }],
    ...actionsModif({ id: -n, [COL.dossier]: dossier }, champs.map(([col, champ, valeur]) => ({ col, champ, valeur, effet: '' })), 'Intégration depuis FREGATA (sans dossier ' + SERVICE_INSCRIPTION + ')')
      .map(a => (a[0] === 'AddRecord' && a[1] === T_JOU ? ['AddRecord', T_JOU, null, { ...a[3], Eleve: `${maj(e[COL.nom])} ${e[COL.prenom] || ''}`.trim(), Classe: classe }] : a))];
  S.integrer = null;
  try { await executer(actions, `${maj(e[COL.nom])} ${e[COL.prenom] || ''} intégré(e) en ${classe}`); }
  catch (err) { erreur('Intégration impossible (droits insuffisants ?) : ' + err.message); }
}
// Retirer un élève intégré par erreur : sa ligne et ses corrections disparaissent (le journal garde la trace)
async function retirerHors(e) {
  const h = (S.hors || []).find(x => String(x.Dossier) === String(e[COL.dossier])); if (!h) return;
  const cs = (S.corrections || []).filter(c => String(c.Dossier) === String(e[COL.dossier]));
  const actions = [['RemoveRecord', T_HORS, h.id], ...(cs.length ? [['BulkRemoveRecord', T_COR, cs.map(c => c.id)]] : []),
    ['AddRecord', T_JOU, null, { Dossier: String(e[COL.dossier]), Eleve: `${maj(e[COL.nom])} ${e[COL.prenom] || ''}`.trim(), Classe: e[COL.classe] || '', Champ: 'Élève sans dossier', Colonne: '',
      Ancienne_valeur: 'Intégré', Nouvelle_valeur: 'Retiré', Origine: 'Retrait d’un élève intégré sans dossier ' + SERVICE_INSCRIPTION, Date_effet: '', Saisi_le: new Date().toISOString() }]];
  S.selection = null; await executer(actions, 'Élève retiré');
}

function actionAnomalie(ev) {
  const b = ev.target.closest('[data-act]'); if (!b || S.page !== 'fregata') return;
  if (b.dataset.act === 'fiche' || b.dataset.act === 'modifier') {
    ouvrirFiche(Number(b.dataset.id)); if (b.dataset.act === 'modifier') { S.edition = true; afficherFiche(); } return;
  }
  const a = (S.anomalies || []).find(x => x.cle === b.dataset.cle); if (!a) return;
  switch (b.dataset.act) {
    case 'prendre': return corriger(a, a.correction.col, a.correction.valeur, 'Anomalie FREGATA : valeur FREGATA reprise');
    case 'saisir': S.saisie = a.cle; return vueFregata();
    case 'fermer': S.saisie = null; S.integrer = null; return vueFregata();
    case 'integrer': S.integrer = a.cle; return vueFregata();
    case 'integrer-ok': return integrerEleve(a.integrer, $('#int-classe').value, $('#int-regime').value, $('#int-arrivee').value.trim());
    case 'appliquer': return corriger(a, a.colDM, $('#saisie-valeur').value, 'Anomalie FREGATA : valeur saisie');
    case 'laisser': return decider(a, 'ignoree');
    case 'signaler': return decider(a, 'fregata');
    case 'annuler': return annulerDecision(a);
    case 'special': { const e = S.eleves.find(x => x.id === a.eleveId); if (!e) return;
      // alpha 0.73 (lot 3) : changement de statut (démissionnaire, non venu) en deux clics, comme sur la fiche
      if (a.champId === 'sortie' && !dmy(valeurMvt(a, P.sortie))) return erreur(`Date de sortie FREGATA illisible (« ${valeurMvt(a, P.sortie)} ») : passe par « Modifier l’élève » pour saisir la date au format jj/mm/aaaa.`);
      if (a.special.confirmer && !b.dataset.conf) { b.dataset.conf = '1'; b.textContent = a.special.confirmer; b.classList.add('danger'); return; }
      return executer(actionsModif(e, a.special.changes, a.special.origine), `${a.special.label} : ${a.eleve}`).catch(err => erreur('Modification impossible : ' + err.message)); }
  }
}

