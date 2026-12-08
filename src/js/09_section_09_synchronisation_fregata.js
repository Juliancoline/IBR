// =====================================================================
// 9. Synchronisation FREGATA
// P114 : le moteur des corrections et les tables de suivi (décisions, corrections, journal, élèves hors démarche) sont au module 5 ter ;
// le formulaire « Modifier les données » de la fiche élève est au module 06. Ici : import FREGATA, rapprochement, anomalies et page FREGATA.
// =====================================================================
const T_FREG = 'Fregata_import';
const EXCLUS_FREG = /IBAN|BIC|Banque|Bureau/i;   // les coordonnées bancaires ne sont pas importées
// Code division FREGATA → classe de la démarche : codes saisis dans le référentiel des classes (Administration › Classes)
const divisionClasse = div => { const d = String(div || '').trim().toUpperCase(); if (!d) return undefined;
  return ((S.classes || []).find(c => (c.divisions || []).some(x => String(x).toUpperCase() === d)) || {}).nom; };
const divisionsSaisies = () => (S.classes || []).some(c => (c.divisions || []).length);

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
// Valeur de la colonne « Règlement » qui désigne un prélèvement (« Banque-Euro ») ; toute autre valeur non vide : facturé (module 12, infosPaiement)
const REGLEMENT_PRELEVE_FREGATA = /banque/i;
const ENTETES_FREGATA_REQUIS = ['nom', 'naissance'];
function entetesFregataManquants(entetes) {
  const la = new Set((Array.isArray(entetes) ? entetes : []).map(h => String(h).trim()));
  const attendus = [...Object.values(ENTETES_FREGATA), ...[1, 2].flatMap(k => Object.keys(ENTETES_RESP_FREGATA).filter(c => c !== 'reglement' || k === 1).map(c => enteteResp(k, c)))];
  return attendus.filter(h => !la.has(h));
}
const idCol = h => { let s = String(h).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, ''); return /^[A-Za-z]/.test(s) ? s : 'C_' + s; };
const Fv = (r, h) => { const v = r[idCol(h)]; return v === null || v === undefined ? '' : String(v).replace(/\u00a0/g, ' ').trim(); };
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
// P82 (alpha 0.73.13) : dit avant l'import (sur sa propre ligne sous le bouton, dès le premier import, et dans la confirmation d'un fichier trop
// court) que l'import en place sera remplacé sans retour possible ; le message de fin d'import rappelle que « ↶ Annuler » ne le défait pas
const MSG_IMPORT_DEFINITIF = 'L’ancien import sera remplacé et cet import ne pourra pas être annulé : en cas d’erreur, réimporte le bon fichier.';
const MSG_PREMIER_IMPORT_DEFINITIF = 'Cet import ne pourra pas être annulé : en cas d’erreur, réimporte le bon fichier.';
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
    const structure = [], actions = [];
    if (!tables.includes(T_FREG)) {
      structure.push(['AddTable', T_FREG, [...ids.map((id, j) => ({ ...colSaisie(id), label: garder[j][0].trim() })), colSaisie('Importe_le'), colSaisie('Fichier')]]);
    } else {
      const existant = await grist.docApi.fetchTable(T_FREG), nAvant = existant.id.length;
      if (!forcer && nAvant >= 20 && donnees.length < nAvant / 2) { S.fregAttente = { fichier, n: donnees.length, avant: nAvant }; etat(''); return vueFregata(); }
      ids.forEach((id, j) => { if (!(id in existant)) structure.push(['AddColumn', T_FREG, id, { type: 'Text', isFormula: false, label: garder[j][0].trim() }]); });
      if (nAvant) actions.push(['BulkRemoveRecord', T_FREG, existant.id]);
    }
    actions.push(['BulkAddRecord', T_FREG, donnees.map(() => null), colonnes]);
    // colonnes nouvelles d'abord, à part (une action de colonne part toujours hors corbeille et hors « ↶ Annuler », module 02)
    if (structure.length) await appliquerActions(structure);
    // P82 (alpha 0.73.13, décision du 8 décembre 2026) : l'ancien import n'est plus copié dans la corbeille, et l'import ne s'inscrit plus dans
    // « ↶ Annuler » ; la page le dit avant l'import (MSG_IMPORT_DEFINITIF). En cas d'erreur, on réimporte le bon fichier. La table n'est donc
    // plus relue pour l'état d'avant (« existant », lu ci-dessus, ne sert qu'au contrôle d'un fichier trop court et aux colonnes nouvelles).
    await appliquerActions(actions, { sansCorbeille: true, sansAnnulation: true });
    await chargerFregata(); S.fregManquants = { fichier: fichier.name, liste: manquants, importeLe };
    const mvt = S.eleves.length ? mouvementsEnAttente().length : 0;
    etat(`${donnees.length} apprenants importés${mvt ? ` · ${mvt} sortie(s) ou arrivée(s) à vérifier avant de les appliquer` : ''} · « ↶ Annuler » ne défait pas un import`);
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
      <p class="note" id="f-definitif" style="margin:0;flex-basis:100%"><strong>Avant d’importer :</strong> ${S.fregata.length ? MSG_IMPORT_DEFINITIF : MSG_PREMIER_IMPORT_DEFINITIF}</p>
    </div>
    ${S.fregAttente ? `<div class="import-zone" style="border-style:solid;background:#fde8e6;display:block">
      <p style="margin:0 0 6px"><strong>« ${esc(S.fregAttente.fichier.name)} » ne contient que ${S.fregAttente.n} apprenant(s), contre ${S.fregAttente.avant} dans l’import en place.</strong>
        Est-ce bien l’export complet de cette année ? ${MSG_IMPORT_DEFINITIF}</p>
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
      .map(a => (a[0] === 'AddRecord' && a[1] === T_JOU ? ['AddRecord', T_JOU, null, { ...a[3], Eleve: nomPrenomEleve(e), Classe: classe }] : a))];
  S.integrer = null;
  try { await executer(actions, `${maj(e[COL.nom])} ${e[COL.prenom] || ''} intégré(e) en ${classe}`); }
  catch (err) { erreur('Intégration impossible (droits insuffisants ?) : ' + err.message); }
}
// Retirer un élève intégré par erreur : sa ligne et ses corrections disparaissent (le journal garde la trace)
async function retirerHors(e) {
  const h = (S.hors || []).find(x => String(x.Dossier) === String(e[COL.dossier])); if (!h) return;
  const cs = (S.corrections || []).filter(c => String(c.Dossier) === String(e[COL.dossier]));
  const actions = [['RemoveRecord', T_HORS, h.id], ...(cs.length ? [['BulkRemoveRecord', T_COR, cs.map(c => c.id)]] : []),
    ligneJournalEleve(e, { champ: 'Élève sans dossier', colonne: '', avant: 'Intégré', apres: 'Retiré', origine: 'Retrait d’un élève intégré sans dossier ' + SERVICE_INSCRIPTION })];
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

