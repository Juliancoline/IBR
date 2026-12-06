// =====================================================================
// 11. Tarifs (remises de stage, tarifs, bilan par classe)
// =====================================================================
const T_PAR = 'Pension_parametres', T_AJU = 'Pension_ajustements';
// Régimes facturés : ceux du référentiel des régimes, hors externes et maîtres au pair (alpha 0.60)
const segK = s => String(s).replace(/\./g, '\u2024'), deSegK = s => String(s).replace(/\u2024/g, '.');   // un point dans un nom ne casse pas le chemin de saisie
const regT = (T, r) => (T.regimes && T.regimes[r]) || { libelle: r, annuel: 0, remise: 0 };
// Année scolaire des titres de l'intendance (P101) : « 2026 » et « 2026-2027 », tirés de l'année du début de la première période des tarifs
// (tri : périodes des tarifs enregistrés, ou celles du brouillon de la page Tarifs). Servent aux titres des pensions, du bilan, des PDF de lots,
// des avoirs et du tableau des tarifs, et à la numérotation des avoirs (module 21 : le numéro « AV-2026-001 » garde l'année de début). Le titre
// du PDF des tarifs et le champ {annee_scolaire} des modèles se fondent, eux, sur la date de rentrée (anneeScolaire, module 01) : les deux ne
// diffèrent que si le calendrier des tarifs commence une autre année que la rentrée (une seule source reste à choisir, voir P101).
const anneeDebutTarifs = (tri = S.tarifs.trimestres) => String(tri[0].debut).slice(-4);
const anneeTarifs = (tri = S.tarifs.trimestres) => `${anneeDebutTarifs(tri)}-${Number(anneeDebutTarifs(tri)) + 1}`;
// Modules de facturation (alpha 0.62) : un montant par trimestre coché, pour les classes et régimes choisis (aucun coché = tous).
// alpha 0.67 : « une seule fois » (premier) facture le module au premier trimestre de présence parmi ceux cochés ; la popinette est devenue un module comme les autres.
// alpha 0.69 : un module peut être une aide (montant négatif, déduit de la pension) et viser des élèves choisis un par un (cible « eleves », numéros de dossier)
const moduleConcerne = (m, classe, regime, nouveau, dossier) => (m.cible === 'eleves' ? (m.eleves || []).includes(String(dossier))
  : (!(m.classes || []).length || m.classes.includes(classe)) && (!(m.regimes || []).length || m.regimes.includes(regime)) && (!m.nouveaux || nouveau));
const estAide = m => !!m.aide || Number(m.montant) < 0;
const moduleResume = (T, m) => `${estAide(m) ? 'Aide de ' : ''}${eur(Math.abs(Number(m.montant) || 0))}${estAide(m) ? ' déduite' : ''}${m.premier ? ' une seule fois, au premier trimestre de présence parmi' : ` × ${(m.trimestres || []).length} trimestre${(m.trimestres || []).length > 1 ? 's' : ''}`} (${(m.trimestres || []).map(k => (T.trimestres[k] || {}).nom).filter(Boolean).join(', ') || 'aucun'}) · ${m.cible === 'eleves' ? `${(m.eleves || []).length} élève${(m.eleves || []).length > 1 ? 's' : ''} choisi${(m.eleves || []).length > 1 ? 's' : ''}` : `${(m.classes || []).length ? `${m.classes.length} classe${m.classes.length > 1 ? 's' : ''}` : 'toutes les classes'} · ${(m.regimes || []).length ? m.regimes.join(', ') : 'tous les régimes'}${m.nouveaux ? ' · nouveaux inscrits' : ''}`}`;
const nomModule = id => ((S.tarifs && (S.tarifs.modules || []).find(m => (m.id || m.nom) === id)) || {}).nom || id;
const modulesActifs = T => (T.modules || []).filter(m => (m.nom || '').trim() && (m.trimestres || []).length);
// Choix des élèves d'un module (alpha 0.69) : composant commun choixElevesHTML (module 02)
const choixElevesModule = (m, i) => choixElevesHTML('mod', i, m.eleves, { quoi: 'au module' });
function completerRegimesT(T) { T.regimes = T.regimes || {}; regimesTarif().forEach(r => { if (!T.regimes[r]) T.regimes[r] = { libelle: r, annuel: 0, remise: 0 }; }); return T; }
// Montant tapé dans une case (P6) : null = case vide, NaN = saisie illisible (« 1 2OO », « abc »), sinon le nombre. Espaces, « € » et virgule acceptés.
// nombre() reste réservé aux valeurs déjà enregistrées : pour une saisie, il changerait une faute de frappe en 0.
const MSG_MONTANT = 'Écris un montant (la virgule est acceptée)';
const montantSaisi = v => { const t = String(v ?? '').replace(/[\s\u00a0\u202f€]/g, '').replace(/^\u2212/, '-');
  return t === '' ? null : /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/.test(t) ? parseFloat(t.replace(',', '.')) : NaN; };
// Case refusée : bord rouge, message ; case acceptée : retour à la normale
const marquerMontant = (el, bon) => { el.style.borderColor = bon ? '' : 'var(--rouge)'; if (bon) { el.removeAttribute('aria-invalid'); el.removeAttribute('title'); } else { el.setAttribute('aria-invalid', 'true'); el.title = MSG_MONTANT; } return bon; };
const semainesTotal = T => T.trimestres.reduce((s, t) => s + (Number(t.semaines) || 0), 0) || 1;
const tarifSemaine = (T, r) => T.regimes[r] ? T.regimes[r].annuel / semainesTotal(T) : 0;
const tarifTrimestre = (T, r, k) => T.regimes[r] ? r2(T.regimes[r].annuel * T.trimestres[k].semaines / semainesTotal(T)) : 0;
// Apprentissage (alpha 0.63) : réglé par classe dans Administration › Classes. Une classe en apprentissage a des périodes en entreprise,
// retirées de sa présence au lycée ; « vacances scolaires prises en compte » décochée : les vacances ne sont pas retirées (calendrier d'alternance propre).
const cfgCl = c => (c && REF_CLASSES && REF_CLASSES.get(c)) || null;
const estApprentissage = c => !!(cfgCl(c) || {}).apprentissage;
const periodesEntreprise = c => { const x = cfgCl(c); return x && x.apprentissage ? (x.entreprise || []).map(p => [dmy(p.du), dmy(p.au)]).filter(([a, b]) => a && b && b >= a) : []; };
const vacancesDe = (T, c) => { const x = cfgCl(c); return x && x.vacances === false ? [] : (T.vacances || []).map(v => [dmy(v.du), dmy(v.au)]).filter(([a, b]) => a && b); };
// Semaines de cours d'un trimestre : semaines (lundi à vendredi) qui comptent au moins un jour au lycée (vacances et, pour les apprentis, périodes en entreprise retirées)
const CACHE_SEMAINES = new Map();
function semainesCours(T, t, classe = '') {
  const vac = vacancesDe(T, classe), ent = periodesEntreprise(classe);
  const cle = `${t.debut}|${t.fin}|${vac.map(([a, b]) => `${+a}-${+b}`).join(',')}|${ent.map(([a, b]) => `${+a}-${+b}`).join(',')}`;
  if (CACHE_SEMAINES.has(cle)) return CACHE_SEMAINES.get(cle);
  const deb = dmy(t.debut), fin = dmy(t.fin), hors = [...vac, ...ent];
  const semaines = new Map();
  if (deb && fin) for (let d = new Date(deb); d <= fin; d = new Date(d.getTime() + 864e5)) {
    const j = d.getUTCDay(); if (j === 0 || j === 6 || hors.some(([a, b]) => d >= a && d <= b)) continue;
    const lundi = new Date(d.getTime() - ((j + 6) % 7) * 864e5).getTime(), w = semaines.get(lundi);
    if (w) w.dernier = d; else semaines.set(lundi, { premier: d, dernier: d });
  }
  const l = [...semaines.values()]; if (CACHE_SEMAINES.size > 200) CACHE_SEMAINES.clear(); CACHE_SEMAINES.set(cle, l);
  return l;
}
// Semaines dues pour une présence du jour a au jour b : toute semaine de cours commencée est due.
// Si le calendrier ne donne pas exactement le nombre de semaines facturées, on reste au prorata de ces semaines.
// Apprentis : les semaines réellement passées au lycée, sans prorata (tarif hebdomadaire × semaines au lycée).
function semainesDues(T, t, a, b, classe = '') {
  if (!a || !b || b < a) return 0;
  const l = semainesCours(T, t, classe), n = l.filter(w => w.dernier >= a && w.premier <= b).length;
  if (estApprentissage(classe)) return n;
  const N = l.length;
  if (!N) return 0;
  return N === Number(t.semaines) ? n : Math.min(Number(t.semaines) || 0, Math.ceil((Number(t.semaines) || 0) * n / N - 1e-9));
}
const semainesLycee = (T, c) => T.trimestres.map(t => semainesCours(T, t, c).length);
const cfgClasse = (T, c) => T.classes[c] || { stage: [0, 0, 0], photocopie: 0 };
// Réglages rangés avec les tarifs (autres établissements) : seuil d'avoir (P60), jours de prélèvement (P61), public et nuits des week-ends (P75).
// Leur valeur de départ est celle qui était écrite dans le code ; un réglage absent, vide ou mal formé y revient.
const SEUIL_AVOIR_DEFAUT = 0.5, JOURS_PRELEVEMENT_DEFAUT = [5, 10], NUITS_WE_POSSIBLES = [[5, 'vendredi'], [6, 'samedi'], [0, 'dimanche']], NUITS_WE_DEFAUT = [5, 6];
const seuilAvoirSur = v => { const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v.trim().replace(',', '.')) : NaN; return Number.isFinite(n) && n > 0 ? r2(n) : SEUIL_AVOIR_DEFAUT; };
// Jours du mois où l'établissement prélève : entiers de 1 à 31, sans doublon, dans l'ordre (une liste ou un texte « 5, 10 »)
const joursPrelevementLus = v => [...new Set((Array.isArray(v) ? v : typeof v === 'string' ? v.split(/[^\d]+/) : []).filter(x => typeof x === 'number' || (typeof x === 'string' && /^\d{1,2}$/.test(x.trim()))).map(Number)
  .filter(n => Number.isInteger(n) && n >= 1 && n <= 31))].sort((a, b) => a - b);
const joursPrelevementSurs = v => { const l = joursPrelevementLus(v); return l.length ? l : [...JOURS_PRELEVEMENT_DEFAUT]; };
// Nuits facturées d'un week-end : vendredi (5), samedi (6), dimanche (0), dans cet ordre
const nuitsWESures = v => { const l = NUITS_WE_POSSIBLES.map(x => x[0]).filter(j => Array.isArray(v) && v.includes(j)); return l.length ? l : [...NUITS_WE_DEFAUT]; };
// Périodes de facturation (P72) : le nom d'une période est la clé de ses lots verrouillés, de ses avoirs et des saisies manuelles.
// Une période qui en porte ne peut donc ni changer de nom ni être retirée.
const periodeUtilisee = nom => !!nom && ((S.verrous || []).some(v => v.Periode === nom) || (S.avoirs || []).some(a => a.Periode === nom)
  || [...(S.ajust || new Map()).values()].some(a => { const o = (a.d || {})[nom]; return estDicoJSON(o) && Object.keys(o).length > 0; }));
// Classes affichées dans Tarifs : celles du référentiel de l'établissement (les réglages d'une classe retirée restent enregistrés)
const classesTarif = () => EFFECTIFS.map(c => c[0]);

// Tarifs de départ : un calendrier type et des montants à 0, à saisir puis enregistrer
function tarifsNeutres() {
  const y = dmy(DATE_RENTREE).getUTCFullYear(), T = { trimestres: [
    { nom: 'T1', debut: DATE_RENTREE, fin: `18/12/${y}`, semaines: 0 }, { nom: 'T2', debut: `04/01/${y + 1}`, fin: `31/03/${y + 1}`, semaines: 0 },
    { nom: 'T3', debut: `01/04/${y + 1}`, fin: `30/06/${y + 1}`, semaines: 0 }], vacances: [],
    regimes: {},
    semainesProlongation: 0, dateProlongation: `30/06/${y + 1}`, repasTicket: 0, nuiteeWE: 0, modules: [], classes: {},
    seuilAvoir: SEUIL_AVOIR_DEFAUT, joursPrelevement: [...JOURS_PRELEVEMENT_DEFAUT], weekendClasses: [], weekendRegimes: [], weekendNuits: [...NUITS_WE_DEFAUT] };
  T.trimestres.forEach(t => { t.semaines = semainesCours(T, t).length; });
  return T;
}
// Pension_parametres et Pension_ajustements peuvent être modifiées hors du widget : ce qui en est relu reprend la forme que le widget
// enregistre lui-même (noms et dates en texte, semaines en nombre, listes en tableaux) ; les noms restent libres, ils sont échappés à l'affichage
const simplePension = v => v === null || typeof v !== 'object';   // texte, nombre, booléen
const textesPension = x => Array.isArray(x) ? x.filter(v => v !== null && typeof v !== 'object').map(String) : [];
// Un objet glissé à la place d'un texte ou d'un nombre ferait échouer le calcul ou l'affichage : il est retiré (hors listes attendues)
const sansObjets = (o, listes = []) => { Object.keys(o).forEach(k => { if (!simplePension(o[k]) && !listes.includes(k)) delete o[k]; }); return o; };
const entreesPension = o => Object.entries(estDicoJSON(o) ? o : {}).filter(([k, v]) => k !== '__proto__' && estDicoJSON(v));
function fusionTarifs(sauve) {
  const T = tarifsNeutres();
  if (!estDicoJSON(sauve)) return T;
  if (Array.isArray(sauve.trimestres)) {   // sans trimestre exploitable, le calendrier type reste en place
    const L = sauve.trimestres.filter(estDicoJSON).map(t => ({ ...sansObjets(t), nom: String(t.nom ?? ''), debut: String(t.debut ?? ''), fin: String(t.fin ?? ''), semaines: Number(t.semaines) || 0 }));
    if (L.length) T.trimestres = L;
  }
  if (Array.isArray(sauve.vacances)) T.vacances = sauve.vacances.filter(estDicoJSON).map(v => sansObjets(v));
  entreesPension(sauve.regimes).forEach(([r, v]) => { T.regimes[r] = sansObjets(v); });
  entreesPension(sauve.classes).forEach(([c, v]) => { T.classes[c] = { ...sansObjets(v, ['stage']), stage: Array.isArray(v.stage) ? v.stage.map(n => simplePension(n) ? Number(n) || 0 : 0) : [0, 0, 0] }; });
  ['semainesProlongation', 'dateProlongation', 'repasTicket', 'nuiteeWE'].forEach(k => { if (sauve[k] !== undefined && simplePension(sauve[k])) T[k] = sauve[k]; });
  T.seuilAvoir = seuilAvoirSur(sauve.seuilAvoir); T.joursPrelevement = joursPrelevementSurs(sauve.joursPrelevement);
  T.weekendClasses = textesPension(sauve.weekendClasses); T.weekendRegimes = textesPension(sauve.weekendRegimes); T.weekendNuits = nuitsWESures(sauve.weekendNuits);
  T.modules = (Array.isArray(sauve.modules) ? sauve.modules : []).filter(estDicoJSON);
  T.modules.forEach(m => { sansObjets(m, ['trimestres', 'classes', 'regimes', 'eleves']);
    if (Number(m.montant) < 0) m.aide = true; if (m.cible === 'eleves' || m.eleves !== undefined) m.eleves = textesPension(m.eleves);
    m.nom = String(m.nom ?? ''); if (m.id) m.id = String(m.id);
    if (m.trimestres !== undefined) m.trimestres = Array.isArray(m.trimestres) ? m.trimestres.filter(k => Number.isInteger(k) && k >= 0) : [];
    ['classes', 'regimes'].forEach(c => { if (m[c] !== undefined) m[c] = textesPension(m[c]); }); });
  // alpha 0.67 : l'ancienne popinette (montant et classes en dur) devient un module facultatif, que l'on peut modifier ou supprimer
  const pop = estDicoJSON(sauve.popinette) ? sansObjets(sauve.popinette, ['classes']) : null;
  if (pop && (Number(pop.montant) || textesPension(pop.classes).length) && !T.modules.some(m => m.id === 'popinette'))
    T.modules.push({ id: 'popinette', nom: 'Popinette', montant: Number(pop.montant) || 0, trimestres: T.trimestres.map((t, k) => k), classes: textesPension(pop.classes), regimes: [], nouveaux: true, premier: true });
  return T;
}
// Saisies manuelles relues de Pension_ajustements : un objet par trimestre (et « _annuel »), des valeurs simples, les nuitées de week-end en liste de dates
function ajustementsSurs(d) {
  if (!estDicoJSON(d)) return {};
  Object.keys(d).forEach(t => { const o = d[t];
    if (!estDicoJSON(o)) { delete d[t]; return; }
    sansObjets(o, ['weekendNuits']);
    if (o.weekendNuits !== undefined) { if (Array.isArray(o.weekendNuits)) o.weekendNuits = o.weekendNuits.filter(n => typeof n === 'string'); else delete o.weekendNuits; } });
  return d;
}

async function assurerTablesPension() {
  if (!(await structureModifiable())) return;
  const tables = await listerTables();
  const creer = [], decl = [];
  if (!tables.includes(T_PAR)) {
    creer.push(['AddTable', T_PAR, [colSaisie('Cle'), colSaisie('Valeur'), colSaisie('Modifie_le', 'DateTime:Europe/Paris'), colSaisie('Modifie_par')]]);
    decl.push(['ModifyColumn', T_PAR, 'Modifie_le', { formula: 'NOW()', recalcWhen: 2 }], ['ModifyColumn', T_PAR, 'Modifie_par', { formula: FORMULE_AUTEUR, recalcWhen: 2 }]);
  }
  if (!tables.includes(T_AJU)) {
    creer.push(['AddTable', T_AJU, [colSaisie('Dossier'), colSaisie('Eleve'), colSaisie('Donnees'), colSaisie('Modifie_le', 'DateTime:Europe/Paris'), colSaisie('Modifie_par')]]);
    decl.push(['ModifyColumn', T_AJU, 'Modifie_le', { formula: 'NOW()', recalcWhen: 2 }], ['ModifyColumn', T_AJU, 'Modifie_par', { formula: FORMULE_AUTEUR, recalcWhen: 2 }]);
  }
  if (creer.length) await appliquerActions(creer);
  for (const d of decl) { try { await appliquerActions([d]); } catch (e) { console.warn(e); } }
  if (!S.ajuFormule) { await colonneEleveCalculee(T_AJU); S.ajuFormule = true; }
}

async function chargerPension() {
  S.tarifs = fusionTarifs(null); S.tarifsLigne = null; S.ajust = new Map(); S.compteurAvoirs = {};
  try {
    const tables = await listerTables();
    if (tables.includes(T_PAR)) {
      const reglages = enLignes(await grist.docApi.fetchTable(T_PAR)), l = reglages.find(r => r.Cle === 'tarifs');
      S.compteurAvoirs = compteurAvoirsSur((reglages.find(r => r.Cle === CLE_COMPTEUR_AVOIRS) || {}).Valeur || {});   // plus grand numéro d'avoir attribué (P40)
      if (l) { S.tarifsLigne = l; try { S.tarifs = fusionTarifs((JSON.parse(l.Valeur))); } catch (e) { erreur('Paramètres de tarifs illisibles, valeurs par défaut utilisées.'); } }
      else S.tarifs = fusionTarifs((null));
    } else S.tarifs = fusionTarifs((null));
    if (tables.includes(T_AJU)) enLignes(await grist.docApi.fetchTable(T_AJU)).forEach(r => {
      let d = {}; try { d = JSON.parse(r.Donnees || '{}'); } catch (e) { /* ignoré */ }
      S.ajust.set(String(r.Dossier), { id: r.id, d: ajustementsSurs(d), par: r.Modifie_par, le: r.Modifie_le });
    });
  } catch (e) { erreurSi('Intendance', 'Lecture des paramètres de pension impossible : ' + e.message); }
}

// Valeurs calculées affichées dans la page Tarifs (mises à jour pendant la saisie)
function calculsTarifs(T) {
  const v = {}, tri = T.trimestres;
  tri.forEach((t, k) => { v[`sem-${k}`] = `${t.semaines} semaines`; const n = semainesCours(T, t).length;
    v[`cours-${k}`] = n === Number(t.semaines) ? `${n} ✓` : `${n} ≠ ${t.semaines} facturées`; });
  v.total = `${semainesTotal(T)} semaines`;
  const RG = regimesTarif();
  RG.forEach(r => {
    tri.forEach((t, k) => { v[`tar-${r}-${k}`] = eur(tarifTrimestre(T, r, k)); });
    v[`tar-${r}-sem`] = eur(tarifSemaine(T, r));
    v[`tar-${r}-prol`] = eur(tarifSemaine(T, r) * T.semainesProlongation);
    v[`tar-${r}-pct`] = tarifSemaine(T, r) ? `${Math.round(regT(T, r).remise / tarifSemaine(T, r) * 1000) / 10} % du tarif hebdomadaire` : '';
  });
  classesTarif(T).forEach(c => {
    const cfg = cfgClasse(T, c), ph = Number(cfg.photocopie) || 0, app = estApprentissage(c), sl = app ? semainesLycee(T, c) : null; let s = 0;
    tri.forEach((t, k) => { const n = app ? 0 : cfg.stage[k] || 0; s += n; RG.forEach(r => { v[`rem-${c}-${k}-${r}`] = eur(n * (Number(regT(T, r).remise) || 0)); }); });
    v[`rem-${c}-sem`] = app ? `${sl.reduce((a, b) => a + b, 0)} au lycée` : String(s);
    const prol = [];
    RG.forEach(r => {
      // apprentis : pas de remise de stage, le tarif hebdomadaire s'applique aux semaines passées au lycée
      const an = app ? r2(tarifSemaine(T, r) * sl.reduce((a, b) => a + b, 0)) : Number(regT(T, r).annuel) || 0, rem = r2(s * (Number(regT(T, r).remise) || 0)), pr = cfg.prolongation ? r2(tarifSemaine(T, r) * T.semainesProlongation) : 0;
      prol.push(eur(pr));
      Object.assign(v, { [`rem-${c}-${r}`]: eur(rem), [`bil-${c}-tot-${r}`]: eur(an + ph), [`bil-${c}-rem-${r}`]: eur(rem), [`bil-${c}-net-${r}`]: eur(an + ph - rem + pr) });
    });
    v[`bil-${c}-prol`] = cfg.prolongation ? prol.join(' / ') : '–';
  });
  return v;
}

// ----- PDF des tarifs : tarifs par trimestre, remises de stage, bilan par classe, autres montants -----
function pdfTarifs(T) {
  const v = calculsTarifs(T), tri = T.trimestres, classes = classesTarif(T);
  const sections = [
    { titre: 'Calendrier', entetes: ['Trimestre', 'Du', 'Au', 'Semaines'], lignes: [...tri.map((t, k) => [t.nom, t.debut, t.fin, String(t.semaines)]), ['Total', '', '', v.total.replace(' semaines', '')]], droite: [3] },
    ...((T.vacances || []).length ? [{ titre: 'Vacances scolaires (retirées du décompte des semaines)', entetes: ['Vacances', 'Du', 'Au'], lignes: T.vacances.map(x => [x.nom || '', x.du || '', x.au || '']) }] : []),
    { titre: 'Tarifs par régime', entetes: ['Régime', 'Annuel', 'Par semaine', ...tri.map(t => t.nom), `Prolongation (${T.semainesProlongation} sem.)`, 'Remise de stage / semaine'],
      lignes: regimesTarif().map(r => [regT(T, r).libelle || r, eur(regT(T, r).annuel), v[`tar-${r}-sem`], ...tri.map((t, k) => v[`tar-${r}-${k}`]), v[`tar-${r}-prol`], eur(regT(T, r).remise)]),
      droite: [...Array(5 + tri.length).keys()].slice(1) },
    { titre: 'Remises de stage par classe', entetes: ['Classe', ...tri.map(t => `Sem. ${t.nom}`), 'Total sem.', ...regimesTarif().map(r => `Remise ${courtRegime(r)}`)],
      lignes: classes.map(c => estApprentissage(c) ? [`${courtClasse(c)} (apprentissage)`, ...tri.map((t, k) => `${semainesCours(T, t, c).length} au lycée`), v[`rem-${c}-sem`], ...regimesTarif().map(() => '-')]
        : [courtClasse(c), ...tri.map((t, k) => String(cfgClasse(T, c).stage[k] || 0)), v[`rem-${c}-sem`], ...regimesTarif().map(r => v[`rem-${c}-${r}`])]),
      droite: [...Array(2 + tri.length + regimesTarif().length).keys()].slice(1) },
    { titre: 'Bilan annuel par classe', entetes: ['Classe', 'Photocopies', ...regimesTarif().flatMap(r => [`${courtRegime(r)} annuel`, `Remise ${courtRegime(r)}`, `Net ${courtRegime(r)}`]), `Prolongation ${regimesTarif().map(courtRegime).join(' / ')}`],
      lignes: classes.map(c => [courtClasse(c), eur(Number(cfgClasse(T, c).photocopie) || 0), ...regimesTarif().flatMap(r => [v[`bil-${c}-tot-${r}`], v[`bil-${c}-rem-${r}`], v[`bil-${c}-net-${r}`]]), v[`bil-${c}-prol`]]),
      droite: [...Array(2 + 3 * regimesTarif().length).keys()].slice(1) },
    { titre: 'Autres montants', entetes: ['Élément', 'Montant'], lignes: [...modulesActifs(T).map(m => [`${m.nom} (${moduleResume(T, m)})`, eur(Number(m.montant) || 0)]), ['Repas au ticket', eur(T.repasTicket)],
      [`Nuitée de week-end (${[tagWE(T), listeOu(nomsNuitsWE(T))].filter(Boolean).join(', ')})`, eur(T.nuiteeWE)], ['Week-end complet', eur(nuitsWESures(T.weekendNuits).length * (Number(T.nuiteeWE) || 0))]], droite: [1], largeurs: { 0: 110 } },
  ];
  exporterPDF({ modele: 'tarifs', nom: 'Tarifs des pensions', titre: `Tarifs des pensions ${anneeScolaire()}`, compact: true,
    sousTitre: `${S.tarifsModifies ? 'Valeurs affichées, non encore enregistrées' : 'Valeurs enregistrées'} · ${S.tarifsLigne && S.tarifsLigne.Modifie_le ? `modifiées le ${dateHeure(S.tarifsLigne.Modifie_le)}` : 'valeurs par défaut'}`, sections });
}

function vueTarifs() {
  if (!S.brouillonTarifs) S.brouillonTarifs = cloner(S.tarifs);
  completerRegimesT(S.brouillonTarifs);
  const RG = regimesTarif(), aCompleter = r => !(S.tarifs && S.tarifs.regimes && S.tarifs.regimes[r]);
  const libR = r => `${esc(regT(T, r).libelle || r)}${aCompleter(r) ? ' <span class="badge-nouveau" title="Régime sans tarif enregistré">à compléter</span>' : ''}`;
  const T = S.brouillonTarifs, tri = T.trimestres, v = calculsTarifs(T), onglet = S.ongletTarifs || 'remises';
  const calc = k => `<span data-calc="${esc(k)}">${esc(v[k] ?? '')}</span>`;
  const champNum = (k, val, largeur = 90) => `<input type="text" inputmode="decimal" class="num" data-k="${esc(k)}" value="${esc(String(val ?? '').replace('.', ','))}" style="width:${largeur}px">`;
  const enTeteT = tri.map(t => `<th colspan="${1 + RG.length}">${esc(t.nom)} (${esc(t.debut)} au ${esc(t.fin)})<br>${calc(`sem-${tri.indexOf(t)}`)}</th>`).join('');
  const classes = classesTarif(T);
  // P72 : les lots verrouillés et les avoirs disent quelles périodes ne peuvent plus changer de nom ; ils sont lus ici s'ils ne le sont pas encore
  if (!S._periodesLues) { S._periodesLues = true; Promise.all([chargerUneFois(chargerVerrous), chargerUneFois(chargerAvoirs)]).catch(() => {})
    .then(() => { if (S.page === 'tarifs' && (S.ongletTarifs || 'remises') === 'tarifs' && !S.tarifsModifies && ((S.verrous || []).length || (S.avoirs || []).length)) vueTarifs(); }); }
  const NW = nuitsWESures(T.weekendNuits), nomsNW = nomsNuitsWE(T);
  const modif = S.tarifsLigne ? `Dernière modification : ${esc(S.tarifsLigne.Modifie_par || '')}${S.tarifsLigne.Modifie_le ? `, ${esc(dateHeure(S.tarifsLigne.Modifie_le))}` : ''}` : 'Valeurs par défaut (jamais enregistrées)';

  const panneaux = {
    remises: `
      <fieldset><legend>Remise de stage par semaine</legend><div class="grille">
        ${RG.map(r => `<label class="champ"><div class="lbl">${libR(r)}</div>${champNum(`regimes.${segK(r)}.remise`, regT(T, r).remise)} €
          <div class="note" style="margin:2px 0 0">${calc(`tar-${r}-pct`)}</div></label>`).join('')}</div></fieldset>
      <p class="aide">Saisis le nombre de semaines de stage par classe et par trimestre : les remises se calculent automatiquement.</p>
      <div class="conteneur-table"><table class="eff"><thead>
        <tr><th rowspan="2" class="cl">Classe</th>${enTeteT}<th colspan="${1 + RG.length}">Total annuel (${calc('total')})</th></tr>
        <tr>${tri.map(() => `<th>Semaines de stage</th>${RG.map(r => `<th>Remise ${esc(courtRegime(r))}</th>`).join('')}`).join('')}<th>Semaines</th>${RG.map(r => `<th>Remise ${esc(courtRegime(r))}</th>`).join('')}</tr></thead>
      <tbody>${classes.map(c => estApprentissage(c) ? `<tr class="ligne-apprentis"><td class="cl">${esc(courtClasse(c))} <span class="badge-apprentis" title="Classe en apprentissage : réglée dans Administration › Classes">apprentissage</span></td>
        ${tri.map((t, k) => `<td colspan="${1 + RG.length}" class="note" style="text-align:center">${semainesCours(T, t, c).length} sem. au lycée</td>`).join('')}
        <td class="fort" colspan="${1 + RG.length}">${calc(`rem-${c}-sem`)} · pas de remise de stage</td></tr>`
        : `<tr><td class="cl">${esc(courtClasse(c))}${!T.classes[c] ? ' <span class="badge-nouveau" title="Classe sans réglage enregistré : vérifie ses semaines de stage et ses photocopies">à compléter</span>' : ''}${cfgCl(c) && cfgCl(c).vacances === false ? ' <span class="badge-apprentis" title="Vacances scolaires non retirées pour cette classe (Administration › Classes)">sans vacances</span>' : ''}</td>
        ${tri.map((t, k) => `<td>${champNum(`classes.${segK(c)}.stage.${k}`, cfgClasse(T, c).stage[k] || 0, 50)}</td>${RG.map(r => `<td>${calc(`rem-${c}-${k}-${r}`)}</td>`).join('')}`).join('')}
        <td class="fort">${calc(`rem-${c}-sem`)}</td>${RG.map(r => `<td class="fort">${calc(`rem-${c}-${r}`)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      ${classes.some(estApprentissage) ? '<p class="note">Classes en apprentissage : la pension est calculée sur les semaines passées au lycée (tarif hebdomadaire × semaines), les périodes en entreprise se règlent dans Administration › Classes.</p>' : ''}
      ${RG.length ? '' : '<p class="note">Aucun régime facturé dans le référentiel (Administration › Régimes).</p>'}`,
    tarifs: `
      <fieldset><legend>Trimestres</legend><div class="conteneur-table"><table class="eff"><thead><tr><th class="cl">Trimestre</th><th>Début</th><th>Fin</th><th>Semaines facturées</th><th>Semaines de cours (calendrier)</th><th></th></tr></thead>
        <tbody>${tri.map((t, k) => { const pris = periodeUtilisee((S.tarifs.trimestres.find(x => x.nom === t.nom) || {}).nom);
          return `<tr><td class="cl"><input type="text" data-k="trimestres.${k}.nom" data-tri-nom="${k}" value="${esc(t.nom)}" aria-label="Nom de la période" maxlength="20" style="width:90px" ${pris ? 'readonly title="Cette période a déjà un lot verrouillé, un avoir ou des saisies : son nom ne change plus."' : ''}></td>
          <td><input type="text" data-k="trimestres.${k}.debut" value="${esc(t.debut)}" style="width:110px"></td>
          <td><input type="text" data-k="trimestres.${k}.fin" value="${esc(t.fin)}" style="width:110px"></td><td>${champNum(`trimestres.${k}.semaines`, t.semaines, 60)}</td><td>${calc(`cours-${k}`)}</td>
          <td><button class="retirer" data-tri-suppr="${k}" title="${pris ? 'Cette période a déjà un lot verrouillé, un avoir ou des saisies : elle ne se retire plus.' : 'Retirer cette période'}" aria-label="Retirer la période ${esc(t.nom)}" ${pris || tri.length < 2 ? 'disabled' : ''}>✕</button></td></tr>`; }).join('')}</tbody></table></div>
        <div class="actions" style="margin-top:8px"><button class="bouton second" id="tri-ajouter">Ajouter une période</button></div>
        <p class="note">Trimestres, semestres ou autres périodes : le nom se modifie (T1, S1, Période 1…), une période s’ajoute ou se retire. Une période qui a déjà un lot verrouillé, un avoir ou des saisies garde son nom et ne se retire plus. Les remises de stage et les modules suivent le nombre de périodes.</p>
        <p class="note">Arrivées, démissions et changements de régime : on compte les semaines de cours (du lundi au vendredi, vacances retirées) où l’élève a été présent au moins un jour ; toute semaine commencée est due.
          Si le calendrier ne donne pas le nombre de semaines facturées, le calcul se fait au prorata de ces semaines de cours.</p></fieldset>
      <fieldset><legend>Vacances scolaires</legend>
        <div class="conteneur-table"><table class="eff"><thead><tr><th class="cl">Vacances</th><th>Premier jour sans cours</th><th>Dernier jour sans cours</th><th></th></tr></thead>
        <tbody>${(T.vacances || []).map((x, i) => `<tr><td class="cl"><input type="text" data-k="vacances.${i}.nom" value="${esc(x.nom || '')}" style="width:150px"></td>
          <td><input type="text" data-k="vacances.${i}.du" value="${esc(x.du || '')}" placeholder="jj/mm/aaaa" style="width:110px"></td>
          <td><input type="text" data-k="vacances.${i}.au" value="${esc(x.au || '')}" placeholder="jj/mm/aaaa" style="width:110px"></td>
          <td><button class="retirer" data-vac-suppr="${i}" title="Retirer ces vacances">✕</button></td></tr>`).join('') || '<tr><td colspan="4" class="vide">Aucune période de vacances : toutes les semaines du trimestre comptent.</td></tr>'}</tbody></table></div>
        <div class="actions" style="margin-top:8px"><button class="bouton second" id="vac-ajouter">Ajouter des vacances</button></div>
        <p class="note">Saisis les jours sans cours, par exemple du lundi 19/10/2026 au vendredi 30/10/2026 pour la Toussaint. Les jours fériés isolés n’ont pas à être saisis.</p></fieldset>
      <p class="aide">Modifie le montant annuel : les montants trimestriels, hebdomadaires et la prolongation se recalculent (montant annuel ÷ ${calc('total')} × semaines du trimestre).</p>
      <div class="conteneur-table"><table class="eff"><thead><tr><th class="cl">Tarif ${esc(anneeTarifs(tri))}</th><th>Année scolaire</th>
        ${tri.map((t, k) => `<th>${esc(t.nom)} (${calc(`sem-${k}`)})</th>`).join('')}<th>Semaine</th><th>Remise de stage / semaine</th><th class="arr">Prolongation jusqu’au ${esc(T.dateProlongation)} (+${esc(T.semainesProlongation)} sem.)</th></tr></thead>
      <tbody>${RG.map(r => `<tr><td class="cl">${libR(r)}</td><td>${champNum(`regimes.${segK(r)}.annuel`, regT(T, r).annuel)} €</td>
        ${tri.map((t, k) => `<td>${calc(`tar-${r}-${k}`)}</td>`).join('')}<td>${calc(`tar-${r}-sem`)}</td><td>${eur(regT(T, r).remise)}</td><td class="arr">${calc(`tar-${r}-prol`)}</td></tr>`).join('')}
        ${REF_REGIMES.filter(r => !regimeFacture(r.categorie)).map(r => `<tr><td class="cl">${esc(r.nom)}</td><td colspan="${tri.length + 4}" class="note" style="text-align:left">Pas de pension : seuls les frais de photocopie sont facturés.</td></tr>`).join('')}
        <tr><td class="cl">Repas au ticket</td><td>${champNum('repasTicket', T.repasTicket)} €</td><td colspan="${tri.length + 3}"></td></tr></tbody></table></div>
      <fieldset style="margin-top:16px"><legend>Prolongation de fin d’année</legend><div class="grille">
        <label class="champ"><div class="lbl">Date de fin</div><input type="text" data-k="dateProlongation" value="${esc(T.dateProlongation)}" style="width:110px"></label>
        <label class="champ"><div class="lbl">Semaines supplémentaires</div>${champNum('semainesProlongation', T.semainesProlongation, 60)}</label></div>
        <p class="aide" style="margin-top:12px">Classes concernées (supplément ajouté au dernier trimestre) :</p>
        <div class="cases">${classes.map(c => `<label><input type="checkbox" data-k="classes.${esc(segK(c))}.prolongation" ${cfgClasse(T, c).prolongation ? 'checked' : ''}>${esc(courtClasse(c))}</label>`).join('')}</div></fieldset>
      <fieldset><legend>Week-ends ${esc(publicWE(T, 'des'))}</legend>
        <label class="champ"><div class="lbl">Prix d’une nuitée (<span id="we-nuits-lib">${esc(listeOu(nomsNW))}</span> soir)</div>${champNum('nuiteeWE', T.nuiteeWE, 70)} €</label>
        <p class="note">Week-end complet : <span id="we-nuits-nb">${NW.length} nuitée${NW.length > 1 ? 's' : ''}</span>. Les présences se cochent dans Vie scolaire, « Présences du week-end », puis s’intègrent à la pension d’un trimestre.</p>
        <details ${(T.weekendClasses || []).length || (T.weekendRegimes || []).length || JSON.stringify(NW) !== JSON.stringify(NUITS_WE_DEFAUT) ? 'open' : ''}><summary>Nuits facturées et élèves concernés</summary>
          <div class="cases"><h4>Nuits facturées</h4>${NUITS_WE_POSSIBLES.map(([j, l]) => `<label><input type="checkbox" data-we-nuit-j="${j}" ${NW.includes(j) ? 'checked' : ''}>${l}</label>`).join('')}
            <h4>Classes concernées</h4>${classes.map(c => `<label><input type="checkbox" data-we-liste="weekendClasses" value="${esc(c)}" ${(T.weekendClasses || []).includes(c) ? 'checked' : ''}>${esc(courtClasse(c))}</label>`).join('')}
            <h4>Régimes concernés</h4>${REF_REGIMES.map(r => `<label><input type="checkbox" data-we-liste="weekendRegimes" value="${esc(r.nom)}" ${(T.weekendRegimes || []).includes(r.nom) ? 'checked' : ''}>${esc(r.nom)}</label>`).join('')}</div>
          <p class="note">Aucune classe cochée : les classes post-bac (Administration › Classes). Aucun régime coché : les régimes d’internat (Administration › Régimes). Aucune nuit cochée : vendredi et samedi. Une nuit déjà cochée dans les présences reste comptée, même si son jour n’est plus facturé.</p></details></fieldset>
      <fieldset><legend>Paiement et avoirs</legend><div class="grille">
        <label class="champ"><div class="lbl">Jours de prélèvement dans le mois</div><input type="text" id="tar-jours" inputmode="numeric" value="${esc(joursPrelevementSurs(T.joursPrelevement).join(', '))}" placeholder="5, 10" style="width:140px">
          <div class="note" style="margin:2px 0 0">Séparés par une virgule. Ils donnent les modes de paiement de la page Pensions (« Prélevé le … du mois »).</div></label>
        <label class="champ"><div class="lbl">Écart à partir duquel un avoir est proposé</div>${champNum('seuilAvoir', seuilAvoirSur(T.seuilAvoir), 70)} €
          <div class="note" style="margin:2px 0 0">${esc(eur(SEUIL_AVOIR_DEFAUT))} si la case est vide.</div></label></div></fieldset>
      <fieldset><legend>Modules de facturation</legend>
        <p class="aide">Frais facultatifs facturés en plus de la pension (popinette, sortie, matériel, adhésion…), ou aides déduites de la pension (aide du fonds social, d’une collectivité, d’une association… en dehors de la bourse) : chaque module devient une ligne de la pension des élèves concernés, aux trimestres cochés, et se supprime quand il n’a plus lieu d’être. Il concerne des classes et des régimes (ne rien cocher revient à les prendre tous) ou des élèves choisis un par un, dans n’importe quelle classe. « Une seule fois » le compte au premier trimestre de présence de l’élève (arrivée en cours d’année comprise).</p>
        ${(T.modules || []).map((m, i) => `<div class="module-tarif${estAide(m) ? ' module-aide' : ''}">
          <div class="module-tete"><label class="champ"><div class="lbl">Nom du module</div><input type="text" data-k="modules.${i}.nom" value="${esc(m.nom || '')}" placeholder="${estAide(m) ? 'Ex. : Aide du fonds social' : 'Ex. : Sortie pédagogique'}" style="width:240px"></label>
            <div class="champ"><div class="lbl">Type</div><div class="seg" role="radiogroup" aria-label="Type de module">${[['frais', 'Frais à payer'], ['aide', 'Aide déduite']].map(([v, l]) => `<button type="button" role="radio" data-mod-type="${i}|${v}" aria-checked="${(v === 'aide') === estAide(m)}"><span>${l}</span></button>`).join('')}</div></div>
            <label class="champ"><div class="lbl">${estAide(m) ? (m.premier ? 'Aide (déduite une fois)' : 'Aide par trimestre coché') : m.premier ? 'Montant (facturé une fois)' : 'Montant par trimestre coché'}</div>${champNum(`modules.${i}.montant`, Math.abs(Number(m.montant) || 0), 70)} €</label>
            <label class="note" style="margin:0;align-self:flex-end"><input type="checkbox" data-mod="${i}|premier" ${m.premier ? 'checked' : ''}> une seule fois</label>
            <button class="bouton danger" data-mod-suppr="${i}" style="margin-left:auto;align-self:flex-end">${S.confModule === i ? 'Confirmer la suppression' : 'Supprimer le module'}</button></div>
          <div class="cases"><h4>${m.premier ? 'Trimestres possibles' : estAide(m) ? 'Trimestres concernés' : 'Trimestres facturés'}</h4>${T.trimestres.map((t, k) => `<label><input type="checkbox" data-mod="${i}|trimestres|${k}" ${(m.trimestres || []).includes(k) ? 'checked' : ''}>${esc(t.nom)}</label>`).join('')}
            <h4>Concerne</h4><div class="seg" role="radiogroup" aria-label="Élèves concernés">${[['classes', 'Des classes et des régimes'], ['eleves', 'Des élèves choisis']].map(([v, l]) => `<button type="button" role="radio" data-mod-cible="${i}|${v}" aria-checked="${(m.cible === 'eleves') === (v === 'eleves')}"><span>${l}</span></button>`).join('')}</div>
            ${m.cible === 'eleves' ? choixElevesModule(m, i) : `<h4>Classes</h4>${classes.map(c => `<label><input type="checkbox" data-mod="${i}|classes|${esc(c)}" ${(m.classes || []).includes(c) ? 'checked' : ''}>${esc(courtClasse(c))}</label>`).join('')}
            <h4>Régimes</h4>${REF_REGIMES.map(r => `<label><input type="checkbox" data-mod="${i}|regimes|${esc(r.nom)}" ${(m.regimes || []).includes(r.nom) ? 'checked' : ''}>${esc(r.nom)}</label>`).join('')}
            <label class="note" style="margin:6px 0 0;display:block"><input type="checkbox" data-mod="${i}|nouveaux" ${m.nouveaux ? 'checked' : ''}> nouveaux inscrits seulement</label>`}</div>
          <p class="note module-resume" style="margin:4px 0 0">${esc(moduleResume(T, m))}</p></div>`).join('')}
        <button class="bouton second" id="mod-ajouter">Ajouter un module</button></fieldset>`,
    bilan: `
      <p class="aide">Bilan annuel par classe. Seuls les frais de photocopie se saisissent ici (facturés au premier trimestre de présence) ; le reste provient des onglets Tarifs et Remises de stage.</p>
      <div class="conteneur-table"><table class="eff"><thead><tr><th class="cl">Classe</th><th>Photocopie</th>${RG.map(r => `<th>Total ${esc(courtRegime(r))}</th>`).join('')}
        ${RG.map(r => `<th class="dem">Remise de stage ${esc(courtRegime(r))}</th>`).join('')}<th class="arr">Prolongation ${esc(RG.map(courtRegime).join(' / '))}</th>${RG.map(r => `<th>Net ${esc(courtRegime(r))}</th>`).join('')}</tr></thead>
      <tbody>${classes.map(c => `<tr><td class="cl">${esc(courtClasse(c))}</td><td>${champNum(`classes.${segK(c)}.photocopie`, cfgClasse(T, c).photocopie || 0, 70)} €</td>
        ${RG.map(r => `<td>${calc(`bil-${c}-tot-${r}`)}</td>`).join('')}${RG.map(r => `<td class="dem">${calc(`bil-${c}-rem-${r}`)}</td>`).join('')}<td class="arr">${calc(`bil-${c}-prol`)}</td>
        ${RG.map(r => `<td class="fort">${calc(`bil-${c}-net-${r}`)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="note">Total = tarif annuel du régime + photocopies ; net = total − remise de stage + prolongation.${classes.some(estApprentissage) ? ' Classes en apprentissage : total = tarif hebdomadaire × semaines au lycée + photocopies.' : ''}</p>
      ${modulesActifs(T).length ? `<p class="note">Modules de facturation (onglet Tarifs) non inclus dans ces totaux : ${esc(modulesActifs(T).map(m => `${m.nom} (${moduleResume(T, m)})`).join(' ; '))}.</p>` : ''}`,
  };

  $('#vue').innerHTML = `<div class="page" style="max-width:1300px">
    <h1>Tarifs</h1>
    <div class="actions" style="margin:6px 0 4px"><span class="note" style="margin:0">${modif}</span><span style="flex:1"></span>
      <span id="tar-etat" class="note" style="margin:0;color:var(--ocre)">${S.tarifsModifies ? 'Modifications non enregistrées' : ''}</span>
      <button class="bouton second" id="tar-pdf">PDF des tarifs</button>
      <button class="bouton second" id="tar-annuler" ${S.tarifsModifies ? '' : 'disabled'}>Annuler les changements</button>
      <button class="bouton" id="tar-enregistrer" ${S.tarifsModifies ? '' : 'disabled'}>Enregistrer les tarifs</button></div>
    <div class="statuts" role="tablist">${[['remises', 'Remises de stage'], ['tarifs', 'Tarifs'], ['bilan', 'Bilan par classe']].map(([k, l]) =>
      `<button role="tab" data-otar="${k}" aria-selected="${onglet === k}">${l}</button>`).join('')}</div>
    ${panneaux[onglet]}</div>`;

  $('#vue').querySelectorAll('[data-otar]').forEach(b => b.addEventListener('click', () => { S.ongletTarifs = b.dataset.otar; vueTarifs(); }));
  const maj = () => {
    const w = calculsTarifs(T);
    $('#vue').querySelectorAll('[data-calc]').forEach(el => { el.textContent = w[el.dataset.calc] ?? ''; });
    S.tarifsModifies = true;
    $('#tar-etat').textContent = 'Modifications non enregistrées';
    $('#tar-annuler').disabled = false; $('#tar-enregistrer').disabled = false;
  };
  $('#vue').querySelectorAll('[data-k]').forEach(el => el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => {
    const chemin = el.dataset.k.split('.').map(deSegK);
    // un point dans un nom de classe, de régime ou de module est protégé par segK et rétabli ici (P53) : le chemin reste fiable
    let o = T; for (let i = 0; i < chemin.length - 1; i++) { const k = chemin[i]; if (o[k] === undefined) o[k] = chemin[0] === 'classes' && i === 1 ? { stage: [0, 0, 0], photocopie: 0 } : chemin[0] === 'regimes' && i === 1 ? { libelle: k, annuel: 0, remise: 0 } : {}; o = o[k]; }
    const der = chemin[chemin.length - 1], texte = el.type === 'checkbox' || /^(debut|fin|dateProlongation|du|au|nom)$/.test(der);
    // montant illisible (P6) : rien n'est retenu, la case passe en rouge ; une case vide vaut toujours 0
    const n = texte ? null : montantSaisi(el.value);
    if (!texte && !marquerMontant(el, !Number.isNaN(n))) return erreur(`${MSG_MONTANT}.`);
    if (!texte && !$('#vue').querySelector('[data-k][aria-invalid="true"]')) erreur('');
    o[der] = el.type === 'checkbox' ? el.checked : texte ? el.value.trim() : n ?? 0;
    if (chemin[0] === 'trimestres' && der === 'nom') $('#vue').querySelectorAll('.module-resume').forEach((p, i) => { if (T.modules[i]) p.textContent = moduleResume(T, T.modules[i]); });
    if (chemin[0] === 'modules' && der === 'montant') o.montant = (o.aide ? -1 : 1) * Math.abs(o.montant);   // une aide garde un montant négatif
    maj();
    if (chemin[0] === 'modules') { const r = el.closest('.module-tarif'), m = T.modules[Number(chemin[1])]; if (r && m) r.querySelector('.module-resume').textContent = moduleResume(T, m); }
  }));
  $('#vue').querySelectorAll('[data-mod]').forEach(cb => cb.addEventListener('change', () => {
    const [i, champ, val] = cb.dataset.mod.split('|'), m = T.modules[Number(i)]; if (!m) return;
    if (champ === 'nouveaux' || champ === 'premier') { m[champ] = cb.checked; if (champ === 'premier') return vueTarifs(); }
    else { const v = champ === 'trimestres' ? Number(val) : val, L = (m[champ] ||= []); m[champ] = cb.checked ? [...new Set([...L, v])] : L.filter(x => x !== v); }
    maj(); const p = cb.closest('.module-tarif'); if (p) p.querySelector('.module-resume').textContent = moduleResume(T, m);
  }));
  $('#vue').querySelectorAll('[data-mod-suppr]').forEach(b => b.addEventListener('click', () => { const i = Number(b.dataset.modSuppr);
    if (S.confModule !== i) { S.confModule = i; return vueTarifs(); } S.confModule = null; T.modules.splice(i, 1); maj(); vueTarifs(); }));
  // Type (frais ou aide), cible (classes ou élèves choisis), choix des élèves
  const vt = $('#vue'), modN = s => { const [i, x] = s.split('|'); return [T.modules[Number(i)], Number(i), x]; };
  vt.querySelectorAll('[data-mod-type]').forEach(b => b.addEventListener('click', () => { const [m, , t] = modN(b.dataset.modType); if (!m) return; m.aide = t === 'aide'; m.montant = (m.aide ? -1 : 1) * Math.abs(Number(m.montant) || 0); maj(); vueTarifs(); }));
  vt.querySelectorAll('[data-mod-cible]').forEach(b => b.addEventListener('click', () => { const [m, , t] = modN(b.dataset.modCible); if (!m) return; m.cible = t; m.eleves = m.eleves || []; maj(); vueTarifs(); }));
  brancherChoixEleves(vt, 'mod', i => T.modules[Number(i)].eleves || [], (i, L) => { T.modules[Number(i)].eleves = L; maj(); vueTarifs(); });
  if ($('#mod-ajouter')) $('#mod-ajouter').addEventListener('click', () => { (T.modules ||= []).push({ id: 'm' + Date.now().toString(36), nom: '', montant: 0, trimestres: [0], classes: [], regimes: [], nouveaux: false, cible: 'classes', eleves: [] }); S.confModule = null; maj(); vueTarifs(); });
  // P72 : ajouter ou retirer une période ; les semaines de stage des classes et les périodes cochées des modules suivent
  if ($('#tri-ajouter')) $('#tri-ajouter').addEventListener('click', () => {
    const der = tri[tri.length - 1], d = dmy(der.fin), lendemain = d ? new Date(d.getTime() + 864e5).toLocaleDateString('fr-FR', { timeZone: 'UTC' }) : '';
    let n = tri.length + 1, nom = `T${n}`; while (tri.some(t => t.nom === nom)) nom = `T${++n}`;
    tri.push({ nom, debut: lendemain, fin: lendemain, semaines: 0 });
    Object.values(T.classes).forEach(c => { if (Array.isArray(c.stage)) while (c.stage.length < tri.length) c.stage.push(0); });
    maj(); vueTarifs(); });
  $('#vue').querySelectorAll('[data-tri-suppr]').forEach(b => b.addEventListener('click', () => { const k = Number(b.dataset.triSuppr);
    if (tri.length < 2 || !tri[k] || periodeUtilisee((S.tarifs.trimestres.find(x => x.nom === tri[k].nom) || {}).nom)) return;
    tri.splice(k, 1);
    Object.values(T.classes).forEach(c => { if (Array.isArray(c.stage) && c.stage.length > k) c.stage.splice(k, 1); });
    (T.modules || []).forEach(m => { m.trimestres = (m.trimestres || []).filter(i => i !== k).map(i => (i > k ? i - 1 : i)); });
    maj(); vueTarifs(); }));
  // P61, P75 : jours de prélèvement, nuits et public des week-ends
  if ($('#tar-jours')) $('#tar-jours').addEventListener('input', ev => { const l = joursPrelevementLus(ev.target.value), reste = ev.target.value.replace(/[\d\s,;.et]/g, ''), nb = (ev.target.value.match(/\d+/g) || []).length;
    if (!marquerMontant(ev.target, !reste && nb === l.length)) { ev.target.title = 'Écris des jours du mois (1 à 31) séparés par une virgule'; return erreur('Jours de prélèvement : écris des jours du mois (1 à 31) séparés par une virgule, par exemple « 5, 10 ».'); }
    if (!$('#vue').querySelector('[aria-invalid="true"]')) erreur('');
    T.joursPrelevement = l.length ? l : [...JOURS_PRELEVEMENT_DEFAUT]; maj(); });
  $('#vue').querySelectorAll('[data-we-nuit-j]').forEach(cb => cb.addEventListener('change', () => {
    T.weekendNuits = nuitsWESures([...$('#vue').querySelectorAll('[data-we-nuit-j]')].filter(x => x.checked).map(x => Number(x.dataset.weNuitJ)));
    const n = T.weekendNuits.length; $('#we-nuits-lib').textContent = listeOu(nomsNuitsWE(T)); $('#we-nuits-nb').textContent = `${n} nuitée${n > 1 ? 's' : ''}`; maj(); }));
  $('#vue').querySelectorAll('[data-we-liste]').forEach(cb => cb.addEventListener('change', () => { const k = cb.dataset.weListe;
    T[k] = [...$('#vue').querySelectorAll(`[data-we-liste="${k}"]`)].filter(x => x.checked).map(x => x.value); maj(); }));
  $('#vue').querySelectorAll('[data-vac-suppr]').forEach(b => b.addEventListener('click', () => { T.vacances.splice(Number(b.dataset.vacSuppr), 1); maj(); vueTarifs(); }));
  if ($('#vac-ajouter')) $('#vac-ajouter').addEventListener('click', () => { (T.vacances = T.vacances || []).push({ nom: '', du: '', au: '' }); maj(); vueTarifs(); });
  $('#tar-annuler').addEventListener('click', () => { S.brouillonTarifs = null; S.tarifsModifies = false; vueTarifs(); });
  $('#tar-enregistrer').addEventListener('click', enregistrerTarifs);
  $('#tar-pdf').addEventListener('click', () => pdfTarifs(S.brouillonTarifs || S.tarifs));
}

async function enregistrerTarifs() {
  const T = S.brouillonTarifs;
  const illisible = $('#vue').querySelector('[data-k][aria-invalid="true"], #tar-jours[aria-invalid="true"]');   // P6 : une case en rouge n'a pas été retenue
  if (illisible) { illisible.focus(); return erreur(illisible.id === 'tar-jours' ? 'Jours de prélèvement : écris des jours du mois (1 à 31) séparés par une virgule.' : `${MSG_MONTANT} : une case en rouge n’a pas été prise en compte.`); }
  // P72 : chaque période a un nom, unique ; une période utilisée (lot verrouillé, avoir, saisies) garde son nom et sa place dans la liste
  T.trimestres.forEach(t => { t.nom = String(t.nom ?? '').trim(); });
  if (T.trimestres.some(t => !t.nom)) return erreur('Chaque période a besoin d’un nom (T1, S1…).');
  const doublon = T.trimestres.map(t => t.nom).find((n, i, a) => a.indexOf(n) !== i); if (doublon) return erreur(`Deux périodes s’appellent « ${doublon} » : donne-leur des noms différents.`);
  try { await Promise.all([chargerVerrous(), chargerAvoirs()]); } catch (e) { /* lecture facultative : sans elle, seules les saisies comptent */ }
  const perdue = (S.tarifs.trimestres || []).map(t => t.nom).find(n => periodeUtilisee(n) && !T.trimestres.some(t => t.nom === n));
  if (perdue) return erreur(`La période « ${perdue} » a déjà un lot verrouillé, un avoir ou des saisies : elle ne peut être ni renommée ni retirée. Remets son nom, ou annule les changements.`);
  T.seuilAvoir = seuilAvoirSur(T.seuilAvoir); T.joursPrelevement = joursPrelevementSurs(T.joursPrelevement); T.weekendNuits = nuitsWESures(T.weekendNuits);
  T.weekendClasses = textesPension(T.weekendClasses); T.weekendRegimes = textesPension(T.weekendRegimes);
  const mauvaises = T.trimestres.filter(t => !dmy(t.debut) || !dmy(t.fin)).map(t => t.nom);
  if (mauvaises.length) return erreur(`Dates de trimestre invalides (${mauvaises.join(', ')}) : utilise le format jj/mm/aaaa.`);
  if (!dmy(T.dateProlongation)) return erreur('Date de prolongation invalide : utilise le format jj/mm/aaaa.');
  if ((T.modules || []).some(m => !(m.nom || '').trim())) return erreur('Chaque module de facturation a besoin d’un nom (ou supprime le module vide).');
  if ((T.modules || []).some(m => !(m.trimestres || []).length)) return erreur('Coche au moins un trimestre pour chaque module de facturation.');
  const sansEleve = (T.modules || []).find(m => m.cible === 'eleves' && !(m.eleves || []).length); if (sansEleve) return erreur(`Le module « ${sansEleve.nom} » vise des élèves choisis : ajoute au moins un élève (ou choisis « Des classes et des régimes »).`);
  T.vacances = (T.vacances || []).filter(x => x.nom || x.du || x.au);
  const vacKo = T.vacances.filter(x => !dmy(x.du) || !dmy(x.au) || dmy(x.au) < dmy(x.du)).map(x => x.nom || 'sans nom');
  if (vacKo.length) return erreur(`Vacances aux dates invalides (${vacKo.join(', ')}) : format jj/mm/aaaa, et le dernier jour après le premier.`);
  try {
    await assurerTablesPension();
    const valeur = JSON.stringify(T);
    await appliquerActions([S.tarifsLigne ? ['UpdateRecord', T_PAR, S.tarifsLigne.id, { Valeur: valeur }] : ['AddRecord', T_PAR, null, { Cle: 'tarifs', Valeur: valeur }]]);
    await chargerPension();
    S.brouillonTarifs = null; S.tarifsModifies = false; erreur('');
    etat('Tarifs enregistrés'); vueTarifs();
  } catch (e) { erreur('Enregistrement des tarifs impossible (droits insuffisants ?) : ' + e.message); }
}

