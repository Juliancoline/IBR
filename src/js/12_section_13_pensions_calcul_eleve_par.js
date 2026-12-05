// =====================================================================
// 13. Pensions : calcul élève par élève
// =====================================================================
const JOUR = 86400000;
// P88 : index « dossier, puis colonne → correction », au lieu de parcourir toute la liste pour chaque élève. Il est refait dès que la liste des
// corrections est remplacée (chaque lecture par chargerSuivi en crée une nouvelle) ou change de longueur. Comme la recherche d'origine :
// la première correction lue l'emporte, le dossier se compare en texte et la colonne strictement. L'index est attaché à sa liste (WeakMap) :
// il disparaît avec elle, rien n'est gardé d'une lecture à l'autre ni d'un profil à l'autre.
const SANS_CORRECTION = [], _idxCorrections = new WeakMap();
function indexCorrections() {
  const L = S.corrections || SANS_CORRECTION; let I = _idxCorrections.get(L);
  if (!I || I.n !== L.length) {
    const par = new Map();
    L.forEach(x => { const d = String(x.Dossier); let m = par.get(d); if (!m) par.set(d, m = new Map()); if (!m.has(x.Colonne)) m.set(x.Colonne, x); });
    _idxCorrections.set(L, I = { n: L.length, par });
  }
  return I.par;
}
const correctionDe = (e, c) => { const m = indexCorrections().get(String(e[COL.dossier])); return m ? m.get(c) : undefined; };

function calculPension(e, T = S.tarifs) {
  const tri = T.trimestres, alertes = [];
  const aj = (S.ajust.get(String(e[COL.dossier])) || {}).d || {};
  const arrivee = dmy(e[P.arrivee]), sortie = e[P.statut] === DEMISSION ? dmy(e[P.sortie]) : null;
  const cR = correctionDe(e, COL.regime), cC = correctionDe(e, COL.classe);
  const effR = cR && dmy(cR.Date_effet), effC = cC && dmy(cC.Date_effet);
  if (cR && !effR && cR.Date_effet !== SANS_OBJET) alertes.push('Date du changement de régime manquante : nouveau régime facturé toute l’année');
  if (cC && !effC && cC.Date_effet !== SANS_OBJET) alertes.push('Date du changement de classe manquante');
  const regimeAu = d => (effR && d < effR ? cR.Valeur_origine : e[COL.regime]) || '';
  const classeAu = d => (effC && d < effC ? cC.Valeur_origine : e[COL.classe]) || '';
  if (!e[COL.regime]) alertes.push('Régime non renseigné');
  let photocopieFaite = false; const modulesFaits = new Set();   // modules « une seule fois » déjà facturés
  const lignes = tri.map((t, k) => {
    const deb = dmy(t.debut), fin = dmy(t.fin), o = ajTrimestre(aj[t.nom]);
    const debut = arrivee && arrivee > deb ? arrivee : deb;
    const finP = sortie && new Date(sortie.getTime() - JOUR) < fin ? new Date(sortie.getTime() - JOUR) : fin;
    // Semaines dues : semaines de cours (vacances retirées, voir Tarifs) où l'élève est présent ; toute semaine commencée est due.
    // Classe en apprentissage : seulement les semaines passées au lycée (périodes en entreprise retirées, Administration › Classes)
    const classeT = classeAu(debut), app = estApprentissage(classeT);
    const semainesSur = (a, b) => semainesDues(T, t, a, b, classeT);
    if (effC && effC > debut && effC <= finP && estApprentissage(cC.Valeur_origine) !== estApprentissage(e[COL.classe])) alertes.push(`${t.nom} : changement de classe entre apprentissage et voie scolaire en cours de trimestre, semaines à vérifier`);
    let dues = semainesSur(debut, finP);
    let parts = [{ regime: regimeAu(debut), semaines: dues }];
    if (effR && effR > debut && effR <= finP) {
      const avant = Math.min(dues, semainesSur(debut, new Date(effR.getTime() - JOUR)));
      parts = [{ regime: cR.Valeur_origine, semaines: avant }, { regime: e[COL.regime], semaines: dues - avant }];
    }
    const calculees = dues;
    if (o.semainesDues !== undefined && o.semainesDues !== '') { dues = Number(o.semainesDues); parts = [{ regime: regimeAu(finP >= debut ? finP : fin), semaines: dues }]; }
    const force = c => o[c] !== undefined && o[c] !== '' ? r2(nombre(o[c])) : null;   // valeur saisie à la main, sinon calcul automatique
    const montantAuto = r2(parts.reduce((m, p) => {
      if (!T.regimes[p.regime] || !p.semaines) return m;
      return m + (p.semaines === t.semaines ? tarifTrimestre(T, p.regime, k) : r2(tarifSemaine(T, p.regime) * p.semaines));
    }, 0));
    const montant = force('montant') ?? montantAuto;
    const regFin = regimeAu(finP >= debut ? finP : fin), classe = classeAu(debut), cfg = cfgClasse(T, classe);
    const supplementAuto = k === tri.length - 1 && cfg.prolongation && dues > 0 && !sortie && T.regimes[regFin] ? r2(tarifSemaine(T, regFin) * T.semainesProlongation) : 0;
    const supplement = force('supplement') ?? supplementAuto;
    const photocopieAuto = !photocopieFaite && dues > 0 ? (photocopieFaite = true, Number(cfg.photocopie) || 0) : 0;
    const photocopie = force('photocopie') ?? photocopieAuto;
    // Modules de facturation : une ligne par module, aux trimestres cochés (ou une seule fois, au premier trimestre de présence), pour les classes et régimes choisis ;
    // chaque montant se saisit à la main pour l'élève (champ « m:<module> », alpha 0.67)
    const modulesAuto = {};
    if (dues > 0) modulesActifs(T).forEach(m => { const id = m.id || m.nom;
      if (!m.trimestres.includes(k) || !moduleConcerne(m, classe, regFin, e[COL.inscription] === 'Inscription', e[COL.dossier]) || (m.premier && modulesFaits.has(id))) return;
      if (m.premier) modulesFaits.add(id); modulesAuto[id] = r2(Number(m.montant) || 0); });
    const modules = {};
    new Set([...Object.keys(modulesAuto), ...Object.keys(o).filter(c => /^m:/.test(c) && o[c] !== '').map(c => c.slice(2))]).forEach(id => { const v = force(`m:${id}`) ?? modulesAuto[id]; if (v !== undefined && v !== null) modules[id] = v; });
    const modulesTotal = r2(Object.values(modules).reduce((a, b) => a + b, 0));
    const maladie = force('maladie') ?? 0;   // remise maladie accordée sur justificatif
    const weekend = r2(nombre(o.weekend) || 0), weekendNuits = Array.isArray(o.weekendNuits) ? o.weekendNuits : [];   // nuitées de week-end intégrées
    // Présence partielle : la remise de stage n'est pas appliquée d'office (la date du stage n'est pas connue) ; apprentis : jamais de remise de stage
    const stagePrevu = !app && dues === t.semaines ? (cfg.stage[k] || 0) : 0;
    if (!app && dues > 0 && dues < t.semaines && (cfg.stage[k] || 0) && (o.semainesStage === undefined || o.semainesStage === ''))
      alertes.push(`${t.nom} : présence partielle, remise de stage (${cfg.stage[k]} sem. prévue${cfg.stage[k] > 1 ? 's' : ''}) à vérifier`);
    const semStage = o.semainesStage !== undefined && o.semainesStage !== '' ? Number(o.semainesStage) : stagePrevu;
    const remiseAuto = T.regimes[regFin] ? r2(semStage * T.regimes[regFin].remise) : 0;
    const remise = force('remise') ?? remiseAuto;
    const ajustement = nombre(o.ajustement);
    // Remise de bourse : à saisir quand les montants seront connus (vide pour l'instant)
    const bourse = boursier(e) && o.bourse !== undefined && o.bourse !== '' ? r2(nombre(o.bourse)) : 0;
    const totalT = r2(montant + supplement + photocopie + modulesTotal + weekend - remise - bourse - maladie + ajustement);
    return { t, k, dues, calculees, app, semLycee: app ? semainesCours(T, t, classeT).length : null, parts: parts.filter(p => p.semaines), montant, montantAuto, supplement, supplementAuto, photocopie, photocopieAuto, modules, modulesAuto, modulesTotal, weekend, weekendNuits,
      stagePrevu, semStage, remise, remiseAuto, bourse, maladie, ajustement, note: o.note || '', total: totalT,
      force: Object.keys(o).some(c => (['semainesDues', 'semainesStage', 'montant', 'supplement', 'photocopie', 'remise', 'maladie'].includes(c) || /^m:/.test(c)) && o[c] !== undefined && o[c] !== '') || !!ajustement };
  });
  if (e[COL.regime] && regimeFacture(categorieRegime(e[COL.regime])) && !T.regimes[e[COL.regime]]) alertes.push(`Régime « ${e[COL.regime]} » sans tarif dans Tarifs : pension comptée à 0.`);
  if (e[COL.classe] && !T.classes[e[COL.classe]]) alertes.push(`Classe « ${e[COL.classe]} » sans réglage dans Tarifs : stage et photocopies comptés à 0.`);
  if (S.we && concerneWE(e)) { const ni = nuitsNonIntegrees(e); if (ni.length) alertes.push(`${ni.length} nuitée${ni.length > 1 ? 's' : ''} de week-end non intégrée${ni.length > 1 ? 's' : ''} à la pension (${eur(ni.length * prixNuit())})`); }
  return { lignes, annuel: r2(lignes.reduce((s, l) => s + l.total, 0)), alertes, modifie: lignes.some(l => l.force) };
}

// Tiers payeur = responsable n°1 ; mode de paiement : saisi, sinon question de la démarche, sinon FREGATA (« Banque-Euro » = prélèvement)
function infosPaiement(e, fParDossier) {
  const f = fParDossier.get(String(e[COL.dossier])), I = S.intendance.get(String(e[COL.dossier]));
  const tiers = tiersDe(e);
  let modeF = '', alerte = '';
  if (f) {
    // P70 : colonnes lues par la table des en-têtes de l'export (module 09), contrôlées à l'import
    const lui = /lui-m[eê]me/i.test(Fv(f, enteteResp(1, 'lien')));
    const reg = lui ? Fv(f, EF.reglement) : Fv(f, enteteResp(1, 'reglement'));
    modeF = REGLEMENT_PRELEVE_FREGATA.test(reg) ? 'Prélevé' : reg ? 'Facturé' : '';
    const nomF = Fv(f, enteteResp(1, 'nom')), prenomF = Fv(f, enteteResp(1, 'prenom')), completF = `${capitaliser(prenomF)} ${nomF}`.trim();
    const kF = [1, 2, 3].find(n => !vide(e[RESP(n).nom]) && egalInclus(e[RESP(n).nom], nomF) && (vide(e[RESP(n).prenom]) || !prenomF || lettres(e[RESP(n).prenom]) === lettres(prenomF)));
    const ignoree = I && lettres(I.Alerte_ignoree) === lettres(completF);
    if (!lui && nomF && String(kF || '') !== tiersNumero(e) && !ignoree)
      alerte = { texte: kF ? `FREGATA désigne ${completF} (responsable ${kF} dans la base) comme responsable 1, différent du tiers payeur` : `Responsable 1 différent dans FREGATA : ${completF}`, kF, nom: completF };
  }
  // Pièces du dossier scolaire rangées à l'intendance (alpha 0.63) : à vérifier ou non conformes, mandat absent alors que la famille est prélevée
  const suivi = [];
  piecesService('intendance').forEach(p => { const st = etatPiece(e, p), ef = etatEffectif(st);
    if (['verifier', 'probleme'].includes(ef)) suivi.push(`${p.nom} : ${libelleEtat(ef).toLowerCase()}${st.expire ? ' (expirée)' : ''}`);
    if (p.id === 'mandat' && st.statut === 'nc' && !st.auto && (e[P.paiement] || modeF) === 'Prélevé') suivi.push('Prélevé sans mandat de prélèvement'); });
  if (I && /\?/.test(I.Echeances || '')) suivi.push(`Date de prélèvement (${listeOu(joursPrelevement().map(j => `le ${j}`))}) à préciser`);
  const vDM = String(e[COL.modePaiement] || '').trim(), modeDM = !vDM ? '' : /pr[ée]l[eè]v|banque|sepa|mandat/i.test(vDM) ? 'Prélevé' : /factur|ch[eè]que|virement|esp[eè]ce|carte/i.test(vDM) ? 'Facturé' : '';
  return { tiers, mode: e[P.paiement] || modeDM || modeF || 'À définir', source: e[P.paiement] ? 'saisi' : modeDM ? SERVICE_INSCRIPTION : modeF ? 'FREGATA' : '', alerte, suivi,
    echeances: I ? I.Echeances || '' : '', commentaire: I ? I.Commentaire || '' : '' };
}

// Lots de facturation (choisis dans le menu de la page Pensions)
const LOTS = [
  ['np', 'Non boursiers prélevés', x => !boursier(x.e) && x.pay.mode === 'Prélevé'],
  ['nf', 'Non boursiers facturés', x => !boursier(x.e) && x.pay.mode === 'Facturé'],
  ['bp', 'Boursiers prélevés', x => boursier(x.e) && x.pay.mode === 'Prélevé'],
  ['bf', 'Boursiers facturés', x => boursier(x.e) && x.pay.mode === 'Facturé'],
  ['ad', 'Mode de paiement à définir', x => x.pay.mode === 'À définir'],
  ['tous', 'Tous les élèves', () => true],
];
// Changements de régime ou de classe dont la date d'effet manque
const changementsSansDate = e => [COL.regime, COL.classe].map(c => correctionDe(e, c)).filter(c => c && !dmy(c.Date_effet) && c.Date_effet !== SANS_OBJET);

// ----- Verrouillage des lots (validation par l'agence comptable) -----
const T_VER = 'Pension_verrous';
const LOTS_FACTURATION = ['np', 'nf', 'bp', 'bf'];
async function assurerTableVerrous() {
  if (!(await structureModifiable())) return;
  const tables = await listerTables();
  if (tables.includes(T_VER)) return;
  await appliquerActions([['AddTable', T_VER, [col('Cle'), col('Periode'), col('Lot'), col('Donnees'), col('Nb'), col('Total'), col('Verrouille_le', 'DateTime:Europe/Paris'), col('Verrouille_par')]]]);
  for (const d of [['ModifyColumn', T_VER, 'Verrouille_le', { formula: 'NOW()', recalcWhen: 0 }], ['ModifyColumn', T_VER, 'Verrouille_par', { formula: FORMULE_AUTEUR, recalcWhen: 0 }]]) {
    try { await appliquerActions([d]); } catch (e) { console.warn(e); }
  }
}
async function chargerVerrous() {
  S.verrous = [];
  try {
    const tables = await listerTables();
    // Une cellule mal formée (Donnees qui n'est pas une liste, ligne vide, objet à la place d'un montant, Lot non textuel) ne doit pas faire disparaître
    // tous les verrous ni bloquer la page : lignes figées en objets de valeurs simples (plus la liste des modules), période et lot en texte
    if (tables.includes(T_VER)) S.verrous = enLignes(await grist.docApi.fetchTable(T_VER)).map(r => { let d = []; try { d = JSON.parse(r.Donnees || '[]'); } catch (e) { /* ignoré */ }
      return { ...r, Periode: String(r.Periode ?? ''), Lot: String(r.Lot ?? ''), lignes: (Array.isArray(d) ? d : []).filter(objetPension).map(ligneFigeeSure).map(ligneVerrou) }; });
  } catch (e) { erreurSi('Intendance', 'Lecture des verrous impossible : ' + e.message); }
}
const ligneFigeeSure = z => { sansObjets(z, ['modules']); if (z.modules !== undefined) z.modules = objetPension(z.modules) ? sansObjets(z.modules) : {}; return z; };
// alpha 0.67 : la popinette des factures verrouillées avant qu'elle devienne un module rejoint les modules (« Autres frais »)
function ligneVerrou(z) {
  if (!z || !Number(z.popinette)) return z;
  const modules = { ...(z.modules || {}) }; modules.popinette = r2((Number(modules.popinette) || 0) + Number(z.popinette));
  return { ...z, modules, modulesTotal: r2((Number(z.modulesTotal) || 0) + Number(z.popinette)), popinette: 0 };
}
// Saisies manuelles d'un trimestre : l'ancienne saisie « popinette » vaut pour le module de la popinette
const ajTrimestre = o => (o && o.popinette !== undefined && o.popinette !== '' && o['m:popinette'] === undefined ? { ...o, 'm:popinette': o.popinette } : o || {});
// Libellé d'un lot de facturation (un seul endroit, alpha 0.67)
const libelleLot = c => /^comp/.test(c) ? titreComp(c) : c === 'ad' ? 'Mode de paiement à définir' : (LOTS.find(l => l[0] === c) || [])[1] ?? c;
const verrouDe = (periode, lot) => (S.verrous || []).find(v => v.Periode === periode && v.Lot === lot);
// Montant figé d'un élève pour un trimestre (s'il appartient à un lot verrouillé)
// P85 : table « trimestre, puis élève → ligne figée et son verrou », construite une fois par lecture des verrous (chargerVerrous remplace
// S.verrous) au lieu de parcourir tous les lots pour chaque élève et chaque trimestre. Comme le parcours d'origine : le premier verrou du
// trimestre qui contient l'élève l'emporte, et sa première ligne. La table est attachée à la liste des verrous (WeakMap) : elle disparaît avec elle.
const SANS_VERROU = [], _idxFiges = new WeakMap();
function fige(dossier, periode) {
  const V = S.verrous || SANS_VERROU; let I = _idxFiges.get(V);
  if (!I || I.n !== V.length) {
    const par = new Map();
    V.forEach(v => { let m = par.get(v.Periode); if (!m) par.set(v.Periode, m = new Map());
      (v.lignes || []).forEach(l => { const d = String(l.dossier); if (!m.has(d)) m.set(d, { l, v }); }); });
    _idxFiges.set(V, I = { n: V.length, par });
  }
  const m = I.par.get(periode), r = m && m.get(String(dossier));
  return r ? { l: r.l, v: r.v } : null;
}
// Lot « naturel » d'un élève (selon boursier et mode de paiement)
const lotNaturel = x => (LOTS.slice(0, 4).find(l => l[2](x)) || [])[0] || null;
// Lots complémentaires d'un trimestre : élèves arrivés dans un lot après son verrouillage (bourse refusée, changement de mode…)
// Clés : « compP » / « compF » (en préparation), « compP1 », « compF2 »… (verrouillés)
const compVerrous = periode => (S.verrous || []).filter(v => v.Periode === periode && /^comp[PF]?\d+$/.test(v.Lot)).sort((a, b) => a.id - b.id);
const numComp = lot => Number(String(lot).replace(/^comp[PF]?/, '')) || 0;
const modeComp = lot => (String(lot).match(/^comp([PF])/) || [])[1] || '';
const titreComp = lot => { const m = modeComp(lot), lib = m === 'P' ? ' prélevés' : m === 'F' ? ' facturés' : '';
  return /\d$/.test(lot) ? `Lot complémentaire${lib} n°${numComp(lot)}` : `Lot complémentaire${lib}`; };
const estLotFact = lot => LOTS_FACTURATION.includes(lot) || /^comp/.test(lot);
// Bourse annuelle saisie pour l'estimation (déduction de la part non encore saisie par trimestre)
const bourseAnnuelle = e => { const a = ((S.ajust.get(String(e[COL.dossier])) || {}).d || {})._annuel; return a && a.bourse !== undefined && a.bourse !== '' ? r2(nombre(a.bourse)) : null; };
// Lot d'un élève pour un trimestre : lot verrouillé où il a été figé ; sinon, si son lot habituel est déjà verrouillé,
// le lot complémentaire en préparation (« compP » / « compF ») ; sinon son lot habituel
function lotTrimestre(x, i) {
  const t = S.tarifs.trimestres[i], f = x.figes[i]; if (f) return f.v.Lot;
  const n = lotNaturel(x); if (!n) return 'ad';
  return t && verrouDe(t.nom, n) ? (x.pay.mode === 'Facturé' ? 'compF' : 'compP') : n;
}
// Jours de prélèvement (P61) : réglés dans Tarifs, « le 5 » et « le 10 » sans réglage. Un code « P 15 » déjà écrit (lot verrouillé, avoir) garde son libellé
// même si le 15 n'est plus proposé.
const joursPrelevement = () => joursPrelevementSurs((S.tarifs || {}).joursPrelevement);
const jourDeCode = code => { const m = /^P\s*(\d{1,2})$/.exec(String(code ?? '')), j = m ? Number(m[1]) : 0; return j >= 1 && j <= 31 ? j : 0; };
const libMode = code => (jourDeCode(code) ? `Prélevé le ${jourDeCode(code)} du mois` : ({ 'P ?': 'Prélevé (date à préciser)', 'F': 'Facturé' })[code] || 'À définir');

// ----- Pensions : bilan statistique pour le secrétariat général (tous lots confondus) -----
function statsPension(base) {
  const tri = S.tarifs.trimestres, n = tri.length;
  const val = (x, k) => x.figes[k] ? x.figes[k].l : x.calc.lignes[k];
  const s = (l, f) => r2(l.reduce((a, x) => a + (Number(f(x)) || 0), 0));
  const parT = (l, champ) => tri.map((t, k) => s(l, x => val(x, k)[champ]));
  const avecAn = a => [...a, r2(a.reduce((x, y) => x + y, 0))];
  const M = { montant: parT(base, 'montant'), supplement: parT(base, 'supplement'), photocopie: parT(base, 'photocopie'), weekend: parT(base, 'weekend'),
    remise: parT(base, 'remise'), maladie: parT(base, 'maladie'), ajustement: parT(base, 'ajustement'), bourse: parT(base, 'bourse'), total: tri.map((t, k) => s(base, x => x.totalT(k))) };
  const MODS = [...new Map([...base.flatMap(x => tri.flatMap((t, k) => Object.keys((val(x, k) || {}).modules || {}).map(id => [id, nomModule(id)]))), ...modulesActifs(S.tarifs).map(m => [m.id || m.nom, m.nom])]).entries()]
    .filter((v, i, a) => a.findIndex(w => w[0] === v[0]) === i);
  const MOD = Object.fromEntries(MODS.map(([id]) => [id, tri.map((t, k) => s(base, x => ((val(x, k) || {}).modules || {})[id]))]));
  const modulesT = tri.map((t, k) => s(base, x => (val(x, k) || {}).modulesTotal));
  const brut = tri.map((t, k) => r2(M.montant[k] + M.supplement[k] + M.photocopie[k] + modulesT[k] + M.weekend[k]));
  const horsBourse = tri.map((t, k) => r2(M.total[k] + M.bourse[k]));
  const boursiers = base.filter(x => boursier(x.e));
  const bAnnuelles = s(boursiers, x => Math.max(x.bA ?? 0, x.bT || 0)), bSaisies = boursiers.filter(x => x.bA !== null).length;
  const bReste = s(base, x => x.bourseReste), weReste = s(base, x => x.weEstime), estimation = s(base, x => x.annuelAff);
  const tiers = r2(bAnnuelles / n);
  // Tableau principal
  const ligneM = (lib, a, { signe = '', fort = false, note = '' } = {}) => ({ lib, a: avecAn(a), signe, fort, note });
  const L1 = [
    ligneM('Pension / demi-pension', M.montant), ligneM('Prolongation', M.supplement), ligneM('Photocopies', M.photocopie),
    ...MODS.map(([id, nom]) => ligneM(nom, MOD[id])),
    ligneM(`Nuitées de week-end intégrées${tagWE() ? ` (${tagWE()})` : ''}`, M.weekend), ligneM('Total des frais', brut, { fort: true }),
    ligneM('Remises de stage', M.remise, { signe: '−' }), ligneM('Remises maladie', M.maladie, { signe: '−' }), ligneM('Ajustements manuels', M.ajustement, { signe: '±' }),
    ligneM('Total pension hors bourses', horsBourse, { fort: true }),
    ligneM('Remises de bourse saisies au trimestre', M.bourse, { signe: '−' }),
    ligneM('Total net facturé aux familles', M.total, { fort: true }),
  ];
  // Lots : appartenance au trimestre (lot verrouillé, sinon lot actuel)
  const libLot = libelleLot;
  // P85 : le lot de chaque élève à chaque trimestre est calculé une fois, puis relu pour chaque case du tableau
  const lotsDe = new Map(base.map(x => [x, tri.map((t, k) => lotTrimestre(x, k))]));
  const lotDeT = (x, k) => lotsDe.get(x)[k];
  const cles = [...new Set(tri.flatMap((t, k) => base.map(x => lotDeT(x, k))))].sort((a, b) => { const o = c => ['np', 'nf', 'bp', 'bf'].indexOf(c) >= 0 ? ['np', 'nf', 'bp', 'bf'].indexOf(c) : /^comp/.test(c) ? 5 : 9; return o(a) - o(b) || a.localeCompare(b); });
  const lots = cles.map(c => ({ c, lib: libLot(c), nb: tri.map((t, k) => base.filter(x => lotDeT(x, k) === c).length), m: tri.map((t, k) => s(base.filter(x => lotDeT(x, k) === c), x => x.totalT(k))),
    verrou: tri.map(t => !!verrouDe(t.nom, c)) }));
  const regimes = [...new Set(base.map(x => x.e[COL.regime] || 'Non renseigné'))].sort();
  const parRegime = regimes.map(r => { const l = base.filter(x => (x.e[COL.regime] || 'Non renseigné') === r); return { r, nb: l.length, horsB: tri.map((t, k) => s(l, x => x.totalT(k) + (val(x, k).bourse || 0))), net: tri.map((t, k) => s(l, x => x.totalT(k))) }; });
  const fige = tri.map((t, k) => s(base.filter(x => x.figes[k]), x => x.totalT(k))), prep = tri.map((t, k) => r2(M.total[k] - fige[k]));
  const emis = avoirsEmis();   // P85 : lus une fois pour tout le bilan
  const avT = tri.map(t => r2(emis.filter(a => a.Periode === t.nom).reduce((a, b) => a + nombre(b.Montant), 0)));   // avoirs par trimestre
  const nbF = k => base.filter(x => x.figes[k]).length;
  const compte = f => base.filter(f).length;
  const cellE = (v, signe) => `<td class="montant">${v ? `${signe && signe !== '±' ? `${signe} ` : ''}${eur(v)}` : '–'}</td>`;
  const entete = `<th></th>${tri.map(t => `<th class="montant">${esc(t.nom)}<div class="note" style="margin:0;font-weight:400">${esc(t.debut)} au ${esc(t.fin)}</div></th>`).join('')}<th class="montant">Année</th>`;
  const html = `
    <div class="chiffres">
      <div class="chiffre"><b>${base.length}</b><span>élèves facturés</span></div>
      <div class="chiffre"><b>${eur(r2(horsBourse.reduce((a, b) => a + b, 0)))}</b><span>pension hors bourses (année)</span></div>
      <div class="chiffre"><b>${eur(bAnnuelles)}</b><span>bourses annuelles (${bSaisies}/${boursiers.length} boursiers saisis)</span></div>
      <div class="chiffre"><b>${eur(r2(M.photocopie.reduce((a, b) => a + b, 0)))}</b><span>photocopies (année)</span></div>
      <div class="chiffre"><b>${eur(estimation)}</b><span>estimation annuelle nette</span></div>
    </div>
    <h2 class="section">Bilan financier, tous lots confondus</h2>
    <div class="conteneur-table"><table class="pension stats-p"><thead><tr>${entete}</tr></thead><tbody>
      ${L1.map(l => `<tr class="${l.fort ? 'total' : ''}"><td>${esc(l.lib)}</td>${l.a.map(v => cellE(v, l.signe)).join('')}</tr>`).join('')}
    </tbody></table></div>
    <h2 class="section">Bourses</h2>
    <div class="conteneur-table"><table class="pension stats-p"><thead><tr>${entete}</tr></thead><tbody>
      <tr><td>Boursiers</td>${tri.map(() => `<td class="montant">${boursiers.length}</td>`).join('')}<td class="montant">${boursiers.length}</td></tr>
      <tr><td>Remises de bourse saisies au trimestre</td>${avecAn(M.bourse).map(v => cellE(v)).join('')}</tr>
      <tr><td>Bourses annuelles déclarées, ${n === 3 ? 'réparties par tiers' : `réparties en ${n} part${n > 1 ? 's égales' : ''}`} <span class="note">(indicatif : ${n === 3 ? 'versement en 3 tiers' : `une part par période, ${n} période${n > 1 ? 's' : ''}`})</span></td>${tri.map(() => cellE(tiers)).join('')}${cellE(bAnnuelles)}</tr>
      <tr class="total"><td>Bourses annuelles restant à déduire</td>${tri.map(() => '<td class="montant">–</td>').join('')}${cellE(bReste)}</tr>
    </tbody></table></div>
    ${bSaisies < boursiers.length ? `<p class="note">${boursiers.length - bSaisies} boursier(s) sans montant annuel saisi : saisis-les dans l’estimation annuelle (lots boursiers) pour compléter ce total.</p>` : ''}
    <h2 class="section">Estimation annuelle</h2>
    <div class="conteneur-table"><table class="pension stats-p"><tbody>
      <tr><td>Total net des trimestres</td>${cellE(r2(M.total.reduce((a, b) => a + b, 0)))}</tr>
      <tr><td>Bourses annuelles restant à déduire</td>${cellE(bReste, '−')}</tr>
      <tr><td>Nuitées de week-end non encore intégrées (passées et prévues)</td>${cellE(weReste, '+')}</tr>
      <tr class="total"><td>Estimation annuelle nette</td>${cellE(estimation)}</tr>
    </tbody></table></div>
    <h2 class="section">Par lot de facturation (montants nets)</h2>
    <div class="conteneur-table"><table class="pension stats-p"><thead><tr>${entete}</tr></thead><tbody>
      ${lots.map(l => `<tr><td>${esc(l.lib)}</td>${l.m.map((v, k) => `<td class="montant">${l.verrou[k] ? '🔒 ' : ''}${l.nb[k] ? `${eur(v)}<div class="note" style="margin:0">${l.nb[k]} élève${l.nb[k] > 1 ? 's' : ''}</div>` : '–'}</td>`).join('')}${cellE(r2(l.m.reduce((a, b) => a + b, 0)))}</tr>`).join('')}
      <tr class="total"><td>Total</td>${avecAn(M.total).map(v => cellE(v)).join('')}</tr>
    </tbody></table></div>
    <h2 class="section">Par régime</h2>
    <div class="conteneur-table"><table class="pension stats-p"><thead><tr>${entete}</tr></thead><tbody>
      ${parRegime.map(r => `<tr><td>${esc(r.r)} <span class="note">(${r.nb})</span></td>${avecAn(r.net).map((v, k) => `<td class="montant">${v ? eur(v) : '–'}${r.horsB[k] !== undefined && r2(r.horsB[k]) !== r2(v) ? `<div class="note" style="margin:0">hors bourses ${eur(r.horsB[k])}</div>` : ''}</td>`).join('')}</tr>`).join('')}
    </tbody></table></div>
    <h2 class="section">Avancement de la facturation</h2>
    <div class="conteneur-table"><table class="pension stats-p"><thead><tr>${entete}</tr></thead><tbody>
      <tr><td>Verrouillé (validé par l’agence comptable)</td>${tri.map((t, k) => `<td class="montant">${fige[k] ? `🔒 ${eur(fige[k])}<div class="note" style="margin:0">${nbF(k)} élèves</div>` : '–'}</td>`).join('')}${cellE(r2(fige.reduce((a, b) => a + b, 0)))}</tr>
      <tr><td>En préparation</td>${avecAn(prep).map(v => cellE(v)).join('')}</tr>
      ${emis.length ? `<tr><td>Avoirs émis sur les lots verrouillés (à déduire)</td>${avecAn(avT).map(v => `<td class="montant">${v ? `− ${eur(v)}` : '–'}</td>`).join('')}</tr>` : ''}
    </tbody></table></div>
    <h2 class="section">Effectifs facturés</h2>
    <div class="chiffres">
      ${regimesTarif().map(r => `<div class="chiffre"><b>${compte(x => x.e[COL.regime] === r)}</b><span>${esc(r.toLowerCase())}</span></div>`).join('')}
      <div class="chiffre"><b>${compte(x => x.pay.mode === 'Prélevé')}</b><span>prélevés</span></div>
      <div class="chiffre"><b>${compte(x => x.pay.mode === 'Facturé')}</b><span>facturés</span></div>
      <div class="chiffre"><b>${compte(x => x.e[P.statut] === DEMISSION)}</b><span>démissionnaires (facturés au prorata)</span></div>
    </div>`;
  const pdf = () => {
    const ent = ['', ...tri.map(t => t.nom), 'Année'], colsD = ent.map((x, i) => i).slice(1), E = (v, sg) => v ? `${sg && sg !== '±' ? `${sg} ` : ''}${eur(v)}` : '-';
    exporterPDF({ modele: 'bilan-pensions', nom: 'Bilan des pensions', titre: `Bilan des pensions ${tri[0].debut.slice(-4)}-${Number(tri[0].debut.slice(-4)) + 1}`, compact: true, paysage: paysagePDF(), pageParSection: true,
      sousTitre: `Tous lots confondus · ${base.length} élèves facturés · ${boursiers.length} boursiers · arrêté au ${new Date().toLocaleDateString('fr-FR')}`,
      sections: [
        { titre: 'Bilan financier', entetes: ent, lignes: L1.map(l => [l.lib, ...l.a.map(v => E(v, l.signe))]), droite: colsD, largeurs: { 0: 95 } },
        { titre: 'Bourses', entetes: ent, droite: colsD, largeurs: { 0: 95 }, lignes: [['Boursiers', ...tri.map(() => String(boursiers.length)), String(boursiers.length)], ['Remises de bourse saisies au trimestre', ...avecAn(M.bourse).map(v => E(v))],
          [`Bourses annuelles (répartition indicative ${n === 3 ? 'par tiers' : `en ${n} part${n > 1 ? 's égales' : ''}`})`, ...tri.map(() => E(tiers)), E(bAnnuelles)], ['Bourses annuelles restant à déduire', ...tri.map(() => '-'), E(bReste)]] },
        { titre: 'Estimation annuelle', entetes: ['', 'Montant'], droite: [1], largeurs: { 0: 140 }, lignes: [['Total net des trimestres', E(r2(M.total.reduce((a, b) => a + b, 0)))], ['Bourses annuelles restant à déduire', E(bReste, '−')],
          ['Nuitées de week-end non encore intégrées', E(weReste, '+')], ['Estimation annuelle nette', E(estimation)]] },
        { titre: 'Par lot de facturation', entetes: ent, droite: colsD, largeurs: { 0: 95 }, lignes: [...lots.map(l => [l.lib, ...l.m.map((v, k) => l.nb[k] ? `${l.verrou[k] ? '[V] ' : ''}${eur(v)} (${l.nb[k]})` : '-'), E(r2(l.m.reduce((a, b) => a + b, 0)))]), ['Total', ...avecAn(M.total).map(v => E(v))]] },
        { titre: 'Par régime (net)', entetes: ent, droite: colsD, largeurs: { 0: 95 }, lignes: parRegime.map(r => [`${r.r} (${r.nb})`, ...avecAn(r.net).map(v => E(v))]) },
        { titre: 'Avancement', entetes: ent, droite: colsD, largeurs: { 0: 95 }, lignes: [['Verrouillé', ...avecAn(fige).map(v => E(v))], ['En préparation', ...avecAn(prep).map(v => E(v))], ...(emis.length ? [['Avoirs émis (à déduire)', ...avecAn(avT).map(v => E(v, '−'))]] : [])] },
      ] });
  };
  return { html, pdf };
}

// ----- Explorateur des pensions : tableau croisé libre (filtres, regroupements, postes au choix) -----
const PX_MESURES = [['nb', 'Élèves'], ['montant', 'Pension / DP'], ['supplement', 'Prolongation'], ['photocopie', 'Photocopies'], ['modulesTotal', 'Autres frais et aides (modules)'], ['weekend', 'Week-ends'],
  ['brut', 'Total des frais'], ['remise', 'Remises de stage'], ['maladie', 'Remises maladie'], ['ajustement', 'Ajustements'], ['horsBourse', 'Total hors bourses'], ['bourse', 'Remises de bourse'], ['total', 'Total net']];
const PX_DIMS = [['', 'Aucun'], ['lot', 'Lot de facturation'], ['trimestre', 'Trimestre'], ['verrou', 'Verrouillé / en préparation'], ['classe', 'Classe'], ['regime', 'Régime'], ['mode', 'Mode de paiement'],
  ['boursier', 'Boursier'], ['statut', 'Inscrit / démissionnaire'], ['tiers', 'Tiers payeur'], ['eleve', 'Élève (détail)']];
const PX_DEFAUT = { periodes: [], verrou: 'tous', lots: [], regime: '', classe: '', boursier: '', mode: '', grp1: 'lot', grp2: '', mesures: ['nb', 'montant', 'photocopie', 'remise', 'horsBourse', 'bourse', 'total'], vides: false };
// Le premier modèle porte sur la première période des tarifs (« T1 » sans autre réglage, P72)
const premierePeriode = () => (((S.tarifs || {}).trimestres || [])[0] || {}).nom || 'T1';
const pxModeles = () => [
  [`${premierePeriode()} hors lots verrouillés, par lot`, { periodes: [premierePeriode()], verrou: 'non', grp1: 'lot', grp2: '' }],
  ['Photocopies par classe (année)', { periodes: [], verrou: 'tous', grp1: 'classe', grp2: '', mesures: ['nb', 'photocopie'] }],
  ['Remises de stage par classe et trimestre', { periodes: [], verrou: 'tous', grp1: 'classe', grp2: 'trimestre', mesures: ['nb', 'remise'] }],
  ['Bourses par lot et trimestre', { periodes: [], verrou: 'tous', grp1: 'trimestre', grp2: 'lot', mesures: ['nb', 'horsBourse', 'bourse', 'total'] }],
  ['Pension par régime et trimestre', { periodes: [], verrou: 'tous', grp1: 'regime', grp2: 'trimestre', mesures: ['nb', 'montant', 'supplement', 'remise', 'total'] }],
  ['Verrouillé / en préparation par trimestre', { periodes: [], verrou: 'tous', grp1: 'trimestre', grp2: 'verrou', mesures: ['nb', 'horsBourse', 'bourse', 'total'] }],
];
function explorateurPension(base) {
  const tri = S.tarifs.trimestres, X = S.px = { ...PX_DEFAUT, ...(S.px || {}) };
  const libLot = libelleLot;
  const ordreLot = c => { const i = ['np', 'nf', 'bp', 'bf'].indexOf(c); return i >= 0 ? i : /^comp/.test(c) ? 5 : 9; };
  // Une ligne de faits par élève et par trimestre
  const faits = base.flatMap(x => tri.map((t, k) => {
    const f = x.figes[k], v = f ? f.l : x.calc.lignes[k];
    const m = { montant: v.montant || 0, supplement: v.supplement || 0, photocopie: v.photocopie || 0, modulesTotal: v.modulesTotal || 0, weekend: v.weekend || 0, remise: v.remise || 0,
      maladie: v.maladie || 0, ajustement: v.ajustement || 0, bourse: v.bourse || 0, total: x.totalT(k) || 0 };
    m.brut = r2(m.montant + m.supplement + m.photocopie + m.modulesTotal + m.weekend); m.horsBourse = r2(m.total + m.bourse);
    return { x, k, m, dim: { lot: lotTrimestre(x, k), trimestre: t.nom, verrou: f ? 'Verrouillé' : 'En préparation', classe: x.e[COL.classe] || 'Sans classe',
      regime: x.e[COL.regime] || 'Non renseigné', mode: x.pay.mode || 'À définir', boursier: boursier(x.e) ? 'Boursier' : 'Non boursier', statut: x.e[P.statut] === DEMISSION ? 'Démissionnaire' : 'Inscrit',
      tiers: x.pay.tiers.nom || '?', eleve: `${maj(x.e[COL.nom])} ${x.e[COL.prenom] || ''}`.trim() } };
  }));
  const tousLots = [...new Set(faits.map(f => f.dim.lot))].sort((a, b) => ordreLot(a) - ordreLot(b) || a.localeCompare(b));
  const F = faits.filter(f => (!X.periodes.length || X.periodes.includes(f.dim.trimestre)) && (X.verrou === 'tous' || (X.verrou === 'non') === (f.dim.verrou === 'En préparation'))
    && (!X.lots.length || X.lots.includes(f.dim.lot)) && (!X.regime || f.dim.regime === X.regime) && (!X.classe || f.dim.classe === X.classe)
    && (!X.boursier || f.dim.boursier === X.boursier) && (!X.mode || f.dim.mode === X.mode) && (X.vides || f.m.total || f.m.brut || f.m.bourse));
  const mesures = PX_MESURES.filter(([c]) => X.mesures.includes(c));
  const agreger = l => Object.fromEntries(mesures.map(([c]) => [c, c === 'nb' ? new Set(l.map(f => f.x.e.id)).size : r2(l.reduce((s, f) => s + f.m[c], 0))]));
  const libDim = (d, v) => d === 'lot' ? libLot(v) : d === 'classe' ? courtClasse(v) : v;
  const ordre = (d, a, b) => d === 'lot' ? ordreLot(a) - ordreLot(b) || a.localeCompare(b) : d === 'trimestre' ? tri.findIndex(t => t.nom === a) - tri.findIndex(t => t.nom === b)
    : d === 'classe' ? triClasses(a, b) : String(a).localeCompare(String(b), 'fr');
  const grouper = (l, d) => !d ? [['Ensemble', l]] : [...new Set(l.map(f => f.dim[d]))].sort((a, b) => ordre(d, a, b)).map(v => [v, l.filter(f => f.dim[d] === v)]);
  const lignes = [];
  grouper(F, X.grp1).forEach(([v1, l1]) => {
    if (X.grp2 && X.grp2 !== X.grp1) {
      grouper(l1, X.grp2).forEach(([v2, l2]) => lignes.push({ n1: libDim(X.grp1, v1), n2: libDim(X.grp2, v2), a: agreger(l2) }));
      lignes.push({ n1: libDim(X.grp1, v1), n2: 'Sous-total', a: agreger(l1), sous: true });
    } else lignes.push({ n1: X.grp1 ? libDim(X.grp1, v1) : 'Ensemble', a: agreger(l1) });
  });
  const total = agreger(F), deux = X.grp2 && X.grp2 !== X.grp1;
  const fmt = (c, v) => c === 'nb' ? String(v) : v ? eur(v) : '–';
  const opts = (l, v) => l.map(([c, t]) => `<option value="${esc(c)}" ${v === c ? 'selected' : ''}>${esc(t)}</option>`).join('');
  const classes = [...new Set(faits.map(f => f.dim.classe))].sort(triClasses), regimes = [...new Set(faits.map(f => f.dim.regime))].sort();
  const resume = [X.periodes.length ? X.periodes.join(', ') : 'Année', X.verrou === 'non' ? 'hors lots verrouillés' : X.verrou === 'oui' ? 'lots verrouillés seulement' : '',
    X.lots.length ? `lots : ${X.lots.map(libLot).join(', ')}` : '', X.classe && courtClasse(X.classe), X.regime, X.boursier, X.mode].filter(Boolean).join(' · ');
  const html = `<div class="px-modeles"><span class="note" style="margin:0">Modèles :</span>${pxModeles().map(([l], i) => `<button class="bouton second petit" data-px-modele="${i}">${esc(l)}</button>`).join('')}
      <button class="lien-bouton" data-px-modele="raz">Réinitialiser</button></div>
    <div class="px-panneau">
      <fieldset><legend>Période</legend><div class="cases">${tri.map(t => `<label><input type="checkbox" data-px-per="${esc(t.nom)}" ${X.periodes.includes(t.nom) ? 'checked' : ''}>${esc(t.nom)}</label>`).join('')}</div>
        <p class="note" style="margin:4px 0 0">Rien de coché = toute l’année.</p>
        <label class="champ" style="margin-top:8px"><div class="lbl">Lots verrouillés</div><select data-px="verrou">${opts([['tous', 'Tous les montants'], ['non', 'Hors lots verrouillés (pas encore comptabilisés)'], ['oui', 'Lots verrouillés seulement']], X.verrou)}</select></label></fieldset>
      <fieldset><legend>Lots</legend><div class="cases" style="grid-template-columns:1fr">${tousLots.map(c => `<label><input type="checkbox" data-px-lot="${esc(c)}" ${X.lots.includes(c) ? 'checked' : ''}>${esc(libLot(c))}</label>`).join('')}</div>
        <p class="note" style="margin:4px 0 0">Rien de coché = tous les lots.</p></fieldset>
      <fieldset><legend>Filtres</legend><div class="grille">
        <label class="champ"><div class="lbl">Classe</div><select data-px="classe"><option value="">Toutes</option>${opts(classes.map(c => [c, courtClasse(c)]), X.classe)}</select></label>
        <label class="champ"><div class="lbl">Régime</div><select data-px="regime"><option value="">Tous</option>${opts(regimes.map(r => [r, r]), X.regime)}</select></label>
        <label class="champ"><div class="lbl">Bourse</div><select data-px="boursier"><option value="">Tous</option>${opts([['Boursier', 'Boursiers'], ['Non boursier', 'Non boursiers']], X.boursier)}</select></label>
        <label class="champ"><div class="lbl">Mode de paiement</div><select data-px="mode"><option value="">Tous</option>${opts([['Prélevé', 'Prélevés'], ['Facturé', 'Facturés'], ['À définir', 'À définir']], X.mode)}</select></label></div>
        <label class="note" style="margin:8px 0 0;display:flex;gap:6px;align-items:center"><input type="checkbox" data-px-vides ${X.vides ? 'checked' : ''}>inclure les lignes à 0 €</label></fieldset>
      <fieldset><legend>Présentation</legend><div class="grille">
        <label class="champ"><div class="lbl">Regrouper par</div><select data-px="grp1">${opts(PX_DIMS, X.grp1)}</select></label>
        <label class="champ"><div class="lbl">Puis par</div><select data-px="grp2">${opts(PX_DIMS, X.grp2)}</select></label></div>
        <div class="lbl" style="margin-top:8px">Postes affichés</div>
        <div class="cases">${PX_MESURES.map(([c, l]) => `<label><input type="checkbox" data-px-mes="${c}" ${X.mesures.includes(c) ? 'checked' : ''}>${esc(l)}</label>`).join('')}</div></fieldset>
    </div>
    <div class="actions" style="margin:10px 0 6px"><strong>${esc(resume)}</strong><span class="note" style="margin:0">${F.length} ligne${F.length > 1 ? 's' : ''} élève × trimestre</span><span style="flex:1"></span>
      <button class="bouton second" id="px-csv">CSV</button><button class="bouton second" id="px-pdf">PDF</button></div>
    <div class="conteneur-table"><table class="pension stats-p"><thead><tr><th>${esc((PX_DIMS.find(d => d[0] === X.grp1) || [])[1] || '')}</th>${deux ? `<th>${esc(PX_DIMS.find(d => d[0] === X.grp2)[1])}</th>` : ''}
      ${mesures.map(([c, l]) => `<th class="montant">${esc(l)}</th>`).join('')}</tr></thead><tbody>
      ${lignes.map(l => `<tr class="${l.sous ? 'sous-total' : ''}"><td>${esc(l.n1)}</td>${deux ? `<td>${esc(l.n2)}</td>` : ''}${mesures.map(([c]) => `<td class="montant">${fmt(c, l.a[c])}</td>`).join('')}</tr>`).join('')
        || `<tr><td colspan="${mesures.length + 2}" class="vide">Aucune donnée pour ces critères.</td></tr>`}
      <tr class="total"><td>Total</td>${deux ? '<td></td>' : ''}${mesures.map(([c]) => `<td class="montant">${fmt(c, total[c])}</td>`).join('')}</tr></tbody></table></div>
    <p class="note">« Élèves » compte chaque élève une seule fois par ligne, même s’il apparaît sur plusieurs trimestres. Les trimestres verrouillés utilisent les montants figés.</p>`;
  const brancher = () => {
    const re = () => vuePension();
    $('#vue').querySelectorAll('[data-px]').forEach(sl => sl.addEventListener('change', () => { X[sl.dataset.px] = sl.value; re(); }));
    const bascule = (attr, cleX) => $('#vue').querySelectorAll(`[${attr}]`).forEach(cb => cb.addEventListener('change', () => {
      const v = cb.getAttribute(attr), s2 = new Set(X[cleX]); if (cb.checked) s2.add(v); else s2.delete(v); X[cleX] = [...s2]; re(); }));
    bascule('data-px-per', 'periodes'); bascule('data-px-lot', 'lots');
    $('#vue').querySelectorAll('[data-px-mes]').forEach(cb => cb.addEventListener('change', () => { const s2 = new Set(X.mesures); if (cb.checked) s2.add(cb.dataset.pxMes); else s2.delete(cb.dataset.pxMes);
      X.mesures = PX_MESURES.map(m => m[0]).filter(c => s2.has(c)); re(); }));
    $('#vue').querySelector('[data-px-vides]').addEventListener('change', ev => { X.vides = ev.target.checked; re(); });
    $('#vue').querySelectorAll('[data-px-modele]').forEach(b => b.addEventListener('click', () => {
      S.px = b.dataset.pxModele === 'raz' ? { ...PX_DEFAUT } : { ...PX_DEFAUT, ...pxModeles()[Number(b.dataset.pxModele)][1] }; re(); }));
    const entetes = [(PX_DIMS.find(d => d[0] === X.grp1) || [])[1] || '', ...(deux ? [PX_DIMS.find(d => d[0] === X.grp2)[1]] : []), ...mesures.map(m => m[1])];
    const lignesX = [...lignes.map(l => [l.n1, ...(deux ? [l.n2] : []), ...mesures.map(([c]) => fmt(c, l.a[c]))]), ['Total', ...(deux ? [''] : []), ...mesures.map(([c]) => fmt(c, total[c]))]];
    $('#px-csv').addEventListener('click', () => telechargerCSV(`Pensions ${resume}`, entetes, [...lignes.map(l => [l.n1, ...(deux ? [l.n2] : []), ...mesures.map(([c]) => String(l.a[c]).replace('.', ','))]),
      ['Total', ...(deux ? [''] : []), ...mesures.map(([c]) => String(total[c]).replace('.', ','))]]));
    $('#px-pdf').addEventListener('click', () => exporterPDF({ modele: 'analyse-pensions', nom: `Pensions ${resume}`, titre: 'Pensions · analyse', sousTitre: `${resume} · arrêté au ${new Date().toLocaleDateString('fr-FR')}`, paysage: paysagePDF(),
      sections: [{ entetes, lignes: lignesX, droite: [...Array(mesures.length).keys()].map(i => i + (deux ? 2 : 1)), separer: deux ? i => (lignes[i] || {}).n1 || '' : null }] }));
  };
  return { html, brancher };
}

// P85 : ce dont dépend la liste des pensions calculées par vuePension (« base »). La version des données (module 05) change à toute lecture et à
// toute écriture dans Grist, à tout recalcul des élèves, donc à tout chargement, enregistrement, « ↶ Annuler » ou envoi de Grist ; s'y ajoutent le
// jour (nuits de week-end passées ou à venir), les listes lues (une relecture en pose de nouvelles), le profil et les droits.
const clePension = () => [versionDonnees(), new Date().toDateString(), S.eleves, S.eleves.length, S.tarifs, S.ajust, (S.ajust || new Map()).size, S.verrous, (S.verrous || []).length,
  S.avoirs, (S.avoirs || []).length, S.we, S.corrections, (S.corrections || []).length, S.fregata, S.fregata.length, S.intendance, S.decisions, S.classes, S.droits, S.profil, S.profilsActifs, S.proprio, S.moi];
// « reprise » : seulement quand la page se redessine pour un filtre, la recherche, une période, un lot, un onglet, une demande de confirmation ou la
// fenêtre « Détail » (ouvrir, fermer, élève précédent ou suivant) : voir « filtrer » plus bas
function vuePension(reprise) {
  const q = norm(S.qPension).trim(), tri = S.tarifs.trimestres;
  const periode = S.pPeriode && (S.pPeriode === 'annuel' || tri.some(t => t.nom === S.pPeriode)) ? S.pPeriode : tri[0].nom;
  const k = tri.findIndex(t => t.nom === periode), annuel = periode === 'annuel';
  // P85 : les pensions de tous les élèves (et le rapprochement FREGATA qui donne les modes de paiement) ne sont pas recalculées quand la page se
  // redessine seulement pour un filtre, la recherche, une période, un lot ou un onglet : ces gestes ne changent aucune donnée. La liste déjà
  // calculée est passée par le geste lui-même (elle ne vit que le temps de l'affichage qui la porte, rien n'est gardé ailleurs) et n'est reprise
  // que si rien n'a changé depuis son calcul (clePension, comparée élément par élément) ; sinon, et pour tout autre affichage (navigation,
  // enregistrement, synchronisation, « ↶ Annuler », changement de profil), tout est recalculé.
  const cleBase = clePension(), repris = !!reprise && Array.isArray(reprise.base) && Array.isArray(reprise.cle) && reprise.cle.length === cleBase.length && cleBase.every((x, i) => x === reprise.cle[i]);
  const calculerBase = () => {
    const fParDossier = new Map();
    if (S.fregata.length) rapprocher().paires.forEach(({ f, e }) => fParDossier.set(String(e[COL.dossier]), f));
    return trierEleves(S.eleves.filter(e => e[P.statut] !== NON_VENU)).map(e => {
      const calc = calculPension(e), dossier = String(e[COL.dossier]);
      const figes = tri.map(t => fige(dossier, t.nom));
      const totalT = i => figes[i] ? figes[i].l.total : calc.lignes[i].total;
      const weEstime = concerneWE(e) && S.we ? r2(nuitsNonIntegrees(e, true).length * prixNuit()) : 0;   // week-ends non intégrés (passés et prévus)
      // Bourse annuelle : on déduit la part qui n'a pas encore été saisie trimestre par trimestre
      const bA = boursier(e) ? bourseAnnuelle(e) : null, bT = r2(tri.reduce((s, t, i) => s + ((figes[i] ? figes[i].l.bourse : calc.lignes[i].bourse) || 0), 0));
      const bourseReste = bA !== null ? Math.max(0, r2(bA - bT)) : 0;
      return { e, calc, pay: infosPaiement(e, fParDossier), figes, totalT, weEstime, bA, bT, bourseReste, annuelAff: r2(tri.reduce((s, t, i) => s + totalT(i), 0) + weEstime - bourseReste) };
    });
  };
  const base = repris ? reprise.base : calculerBase();
  const filtrer = () => vuePension({ base, cle: cleBase });   // P85 : même page, autre filtre : la liste calculée est reprise si rien n'a changé
  const montant = x => annuel ? x.annuelAff : x.totalT(k);
  const somme = (l, f) => r2(l.reduce((s, x) => s + f(x), 0));
  // Avoirs : propositions en attente (démissions dans un lot verrouillé) signalées sur l'onglet
  const avAttente = propositionsAvoirs(base).filter(p => !p.ignore && p.demission).length;
  const ongletsP = `<div class="statuts" role="tablist" style="margin-bottom:14px">${[['fact', 'Facturation'], ['avoirs', `Avoirs${avAttente ? ` <span class="compteur-alerte">${avAttente}</span>` : avoirsEmis().length ? ` (${avoirsEmis().length})` : ''}`], ['stats', 'Statistiques']].map(([c, l]) => `<button role="tab" data-pvue="${c}" aria-selected="${(S.pVue || 'fact') === c}">${l}</button>`).join('')}</div>`;
  if (S.pVue === 'avoirs') return vueAvoirs(base, ongletsP);
  if (S.pVue === 'stats') {
    const sous = S.psOnglet || 'bilan', st = sous === 'bilan' ? statsPension(base) : null, ex = sous === 'explorer' ? explorateurPension(base) : null;
    $('#vue').innerHTML = `<div class="page" style="max-width:1300px">
      <div class="actions" style="margin-bottom:12px"><h1 style="margin:0">Pensions ${esc(tri[0].debut.slice(-4))}-${Number(tri[0].debut.slice(-4)) + 1}</h1><span style="flex:1"></span>${choixOrientation()}${st ? '<button class="bouton second" id="ps-pdf">PDF du bilan</button>' : ''}</div>
      ${ongletsP}
      <div class="bascule" style="margin-bottom:14px">${[['bilan', 'Bilan général'], ['explorer', 'Explorateur (tableau à la carte)']].map(([c, l]) => `<button data-ps="${c}" aria-pressed="${sous === c}">${l}</button>`).join('')}</div>
      ${st ? st.html : ex.html}</div>`;
    $('#vue').querySelectorAll('[data-pvue]').forEach(b => b.addEventListener('click', () => { S.pVue = b.dataset.pvue; filtrer(); }));
    $('#vue').querySelectorAll('[data-ps]').forEach(b => b.addEventListener('click', () => { S.psOnglet = b.dataset.ps; filtrer(); }));
    brancherOrientation();
    if (st) $('#ps-pdf').addEventListener('click', st.pdf); else ex.brancher();
    return;
  }
  const B = base.filter(x => !S.pCas || cas(x.e).length || x.calc.modifie);
  const sansDate = base.filter(x => changementsSansDate(x.e).length);
  const aVerifier = x => x.calc.alertes.length || x.pay.alerte || x.pay.suivi.length;
  let lot = S.pLot || 'np';
  if (lot === 'comp') lot = S.pLot = 'compP';
  // Estimation annuelle : un lot complémentaire verrouillé est désigné par « compP1@T1 » (lot @ trimestre)
  const [lotA, perA] = String(lot).split('@');
  if (annuel ? (/^comp/.test(lot) && !(perA && verrouDe(perA, lotA))) : (/@/.test(lot) || (/^comp/.test(lot) && /\d$/.test(lot) && !verrouDe(periode, lot)))) lot = S.pLot = 'np';
  const enAttenteComp = x => { if (annuel || fige(String(x.e[COL.dossier]), periode)) return false; const n = lotNaturel(x); return !!n && !!verrouDe(periode, n); };
  const enAttenteMode = m => x => enAttenteComp(x) && x.pay.mode === (m === 'P' ? 'Prélevé' : 'Facturé');
  const filtreLot = lot === 'anomalies' ? aVerifier : /@/.test(lot) ? (x => { const f = fige(String(x.e[COL.dossier]), perA); return !!f && f.v.Lot === lotA; })
    : (lot === 'compP' || lot === 'compF') ? enAttenteMode(modeComp(lot)) : /^comp[PF]?\d/.test(lot) ? (x => { const f = fige(String(x.e[COL.dossier]), periode); return !!f && f.v.Lot === lot; })
    : (LOTS.find(l => l[0] === lot) || LOTS[0])[2];
  const titreLot = lot === 'anomalies' ? 'Anomalies à traiter' : /@/.test(lot) ? `${titreComp(lotA)} (${perA})` : /^comp/.test(lot) ? titreComp(lot) : (LOTS.find(l => l[0] === lot) || LOTS[0])[1];
  const membres = base.filter(filtreLot);
  const verrou = !annuel && estLotFact(lot) && /\d$/.test(lot) || (!annuel && LOTS_FACTURATION.includes(lot)) ? verrouDe(periode, lot) : null;
  // Lot d'un élève à un trimestre : lot verrouillé s'il a été figé, sinon lot actuel
  // P85 : calculé au plus une fois par élève et par trimestre pour cet affichage (liste des lots du filtre, puis filtre lui-même)
  const lotsVus = new Map();
  const lotAuT = (x, i) => { let l = lotsVus.get(x); if (!l) lotsVus.set(x, l = []); return l[i] ?? (l[i] = lotTrimestre(x, i)); };
  const libLotP = libelleLot;
  const [lotFT, lotFC] = String(S.pLotT || '').split('|'), iLotF = tri.findIndex(t => t.nom === lotFT);
  const optionsLotT = tri.flatMap((t, i) => [...new Set(base.map(x => lotAuT(x, i)))].sort((p, q) => { const o = c => { const j = ['np', 'nf', 'bp', 'bf'].indexOf(c); return j >= 0 ? j : /^comp/.test(c) ? 5 : 9; }; return o(p) - o(q) || p.localeCompare(q); }).map(c => [`${t.nom}|${c}`, `${t.nom} : ${libLotP(c)}${verrouDe(t.nom, c) ? ' 🔒' : c === 'compP' || c === 'compF' ? ' (en préparation)' : ''}`]));
  const L = B.filter(filtreLot).filter(x => (!S.pModeF || (S.pModeF === 'P*' ? /^P/.test(codeMode(x.pay)) : S.pModeF === 'AD' ? !codeMode(x.pay) : codeMode(x.pay) === S.pModeF)) && (!S.pBoursF || (S.pBoursF === 'oui') === boursier(x.e))
    && (iLotF < 0 || lotAuT(x, iLotF) === lotFC)).filter(x => (!S.pClasse || x.e[COL.classe] === S.pClasse) && (!S.pRegime || x.e[COL.regime] === S.pRegime) && (!S.pDem || (S.pDem === 'seuls') === (x.e[P.statut] === DEMISSION)) && (!q || norm(`${x.e[COL.nom]} ${x.e[COL.prenom]} ${x.pay.tiers.nom}`).includes(q)));
  S.pListe = L.map(x => x.e.id);
  const classes = [...new Set(base.map(x => x.e[COL.classe]).filter(Boolean))].sort(triClasses);
  const colBourse = ['bp', 'bf', 'tous', 'anomalies'].includes(lot) || /^comp/.test(lot);
  const colMode = lot === 'tous' || lot === 'anomalies';

  // Tuiles : période, puis lots
  const tuilePeriode = (cle, titre, sous, valeur, actif) => `<button class="lot periode" data-periode="${esc(cle)}" aria-pressed="${actif}"><strong>${esc(titre)}</strong><b>${valeur}</b><span>${esc(sous)}</span></button>`;
  const tuileLot = (cle, titre, l, extra) => {
    const v = !annuel && (LOTS_FACTURATION.includes(cle) || /^comp[PF]?\d/.test(cle)) ? verrouDe(periode, cle) : null;
    return `<button class="lot ${cle === 'anomalies' ? 'lot-anomalies' : ''} ${v ? 'lot-verrouille' : ''}" data-lot="${esc(cle)}" aria-pressed="${lot === cle}">
      <strong>${v ? '🔒 ' : ''}${esc(titre)}</strong><b>${l.length}</b><span>${extra ?? eur(somme(l, montant))}</span></button>`;
  };

  // Cellules élève et tiers payeur (communes aux vues)
  const celluleEleve = (e, calc) => `<td><button class="lien-eleve" data-fiche="${idSur(e.id)}"><strong>${esc(maj(e[COL.nom]))}</strong>&nbsp;${esc(e[COL.prenom] || '')}</button>
    <div class="note" style="margin:0">${esc(courtClasse(e[COL.classe] || ''))}${e[P.statut] === DEMISSION ? ' · démissionnaire' : ''}</div>
    ${cas(e).length ? `<div class="motifs-cas">Cas particulier : ${esc(cas(e).join(' ; '))}</div>` : ''}
    ${avoirsDe(e[COL.dossier]).length ? `<div class="motifs-cas">Régularisation : ${esc(avoirsDe(e[COL.dossier]).map(a => `${a.Numero} (${a.Periode}${nombre(a.Montant) ? `, avoir ${eur(nombre(a.Montant))}` : ''}${lignesRegul({ reliquat: nombre(a.Reliquat_bourse), reversement: nombre(a.Reversement_bourse), complement: nombre(a.Complement_pension) }).map(t => `, ${t.toLowerCase()}`).join('')})`).join(' ; '))}</div>` : ''}
    ${calc.alertes.map(a => `<div class="motifs-cas" style="color:var(--rouge)">${esc(a)}</div>`).join('')}</td>`;
  const celluleTiers = (e, pay) => `<td class="tiers"><strong>${esc(pay.tiers.nom)}</strong><div class="note" style="margin:0">${esc(pay.tiers.lien)}${pay.tiers.tel ? ` · ${esc(pay.tiers.tel)}` : ''}</div>
    ${pay.tiers.email ? `<div class="note" style="margin:0">${esc(pay.tiers.email)}</div>` : ''}
    ${pay.tiers.iban ? `<div class="note" style="margin:0">${esc(masquerIBAN(pay.tiers.iban))}${pay.tiers.banque ? ` · ${esc(pay.tiers.banque)}` : ''}</div>` : ''}
    ${pastillesPieces(e)}
    ${pay.alerte ? `<div class="motifs-cas" style="color:var(--rouge)">${esc(pay.alerte.texte)}
      <span class="mini-actions">${pay.alerte.kF ? `<button data-tiers-set="${idSur(e.id)}" data-k="${pay.alerte.kF}">En faire le tiers payeur</button>` : ''}
      <button data-ignorer="${idSur(e.id)}" data-nom="${esc(pay.alerte.nom)}">Ignorer</button></span></div>` : ''}
    ${pay.suivi.map(a => `<div class="motifs-cas" style="color:var(--rouge)">${esc(a)}</div>`).join('')}
    ${pay.commentaire ? `<div class="motifs-cas">« ${esc(pay.commentaire)} »</div>` : ''}</td>`;
  const celluleMode = (e, pay, fixe) => `<td>${fixe ? esc(libMode(codeMode(pay))) : `<select class="select-mode" data-mode="${idSur(e.id)}" aria-label="Mode de paiement">${modesPaiement().map(([c, l]) => `<option value="${c}" ${codeMode(pay) === c ? 'selected' : ''}>${l}</option>`).join('')}</select>`}
    ${pay.source === 'FREGATA' && !fixe ? '<div class="note" style="margin:0">repris de FREGATA</div>' : ''}${colMode && boursier(e) ? '<div class="note" style="margin:0">boursier</div>' : ''}</td>`;
  const eurOuTiret = n => n ? eur(n) : '–';

  // Vue trimestre : détail des postes du trimestre
  const enteteT = `<th>Élève</th><th>Régime</th><th class="tiers">Tiers payeur</th><th>Mode de paiement</th><th class="montant">Pension / DP</th><th class="montant">Prolongation</th>
    <th class="montant">Photocopie</th><th class="montant" title="Modules de facturation (Tarifs) : popinette, sorties, matériel… et aides déduites (montants négatifs)">Autres frais et aides</th><th class="montant">Week-ends</th><th class="montant">Remise de stage</th>${colBourse ? '<th class="montant">Remise de bourse</th>' : ''}<th class="montant">Remise maladie</th><th class="montant">Ajustement</th><th class="montant">Total ${esc(periode)}</th><th></th>`;
  const ligneT = x => {
    const { e, calc, pay } = x, l = calc.lignes[k], f = x.figes[k], v = f ? f.l : l;
    return `<tr class="${cas(e).length ? 'cas' : ''}">${celluleEleve(e, calc)}<td>${esc(e[COL.regime] || '?')}</td>${celluleTiers(e, pay)}${celluleMode(e, pay, false)}
      <td class="montant">${eur(v.montant)}</td><td class="montant">${eurOuTiret(v.supplement)}</td><td class="montant">${eurOuTiret(v.photocopie)}</td><td class="montant" title="${esc(Object.keys(v.modules || {}).map(nomModule).join(', '))}">${eurOuTiret(v.modulesTotal)}</td><td class="montant">${eurOuTiret(v.weekend)}</td>
      <td class="montant">${v.remise ? `− ${eur(v.remise)}` : '–'}</td>${colBourse ? `<td class="montant">${v.bourse ? `− ${eur(v.bourse)}` : '<span class="note">à venir</span>'}</td>` : ''}
      <td class="montant">${v.maladie ? `− ${eur(v.maladie)}` : '–'}</td><td class="montant">${v.ajustement ? eur(v.ajustement) : '–'}</td>
      <td class="montant fort ${!f && l.force ? 'force' : ''}">${f ? '🔒 ' : ''}${eur(v.total)}${f && r2(l.total) !== r2(f.l.total) ? `<div class="motifs-cas">calcul actuel : ${eur(l.total)}</div>` : ''}</td>
      <td><button class="bouton second petit" data-detail="${idSur(e.id)}">Détail</button></td></tr>`;
  };
  // Vue annuelle : T1, T2, T3 et estimation
  const enteteA = `<th>Élève</th><th>Régime</th><th class="tiers">Tiers payeur</th><th>Mode de paiement</th>${colBourse ? '<th class="montant">Bourse annuelle</th>' : ''}
    ${tri.map(t => `<th class="montant">${esc(t.nom)}</th>`).join('')}<th class="montant">Estimation annuelle</th><th></th>`;
  const ligneA = x => {
    const { e, calc, pay } = x;
    return `<tr class="${cas(e).length ? 'cas' : ''}">${celluleEleve(e, calc)}<td>${esc(e[COL.regime] || '?')}</td>${celluleTiers(e, pay)}${celluleMode(e, pay, false)}
      ${colBourse ? `<td class="montant">${boursier(e) ? `<input type="text" inputmode="decimal" class="num" data-bourse-an="${idSur(e.id)}" value="${x.bA !== null ? String(x.bA).replace('.', ',') : ''}" placeholder="montant annuel" style="width:95px" aria-label="Bourse annuelle"> €
        ${x.bT ? `<div class="note" style="margin:0">dont ${eur(x.bT)} déjà saisis aux trimestres</div>` : ''}` : '<span class="note">non boursier</span>'}</td>` : ''}
      ${tri.map((t, i) => `<td class="montant ${!x.figes[i] && calc.lignes[i].force ? 'force' : ''}" title="${x.figes[i] ? `Verrouillé (${esc(/^comp/.test(x.figes[i].v.Lot) ? titreComp(x.figes[i].v.Lot) : LOTS.find(z => z[0] === x.figes[i].v.Lot)?.[1] || '')})` : ''}">${x.figes[i] ? '🔒 ' : ''}${eur(x.totalT(i))}</td>`).join('')}
      <td class="montant fort">${eur(x.annuelAff)}${x.bourseReste ? `<div class="note" style="margin:0;font-weight:400">bourse déduite : − ${eur(x.bourseReste)}</div>` : ''}${x.weEstime ? `<div class="note" style="margin:0;font-weight:400">dont ${eur(x.weEstime)} de week-ends non intégrés</div>` : ''}</td><td><button class="bouton second petit" data-detail="${idSur(e.id)}">Détail</button></td></tr>`;
  };
  const nbCol = annuel ? 6 + tri.length + (colBourse ? 1 : 0) : 13 + (colBourse ? 1 : 0);
  const pied = l => annuel
    ? `<td colspan="${4 + (colBourse ? 1 : 0)}">Total (${l.length} élève${l.length > 1 ? 's' : ''})</td>${tri.map((t, i) => `<td class="montant">${eur(somme(l, x => x.totalT(i)))}</td>`).join('')}<td class="montant">${eur(somme(l, x => x.annuelAff))}</td><td></td>`
    : `<td colspan="${nbCol - 2}">Total ${esc(periode)} (${l.length} élève${l.length > 1 ? 's' : ''})</td><td class="montant">${eur(somme(l, x => x.totalT(k)))}</td><td></td>`;
  const tableau = l => `<div class="conteneur-table plein"><table class="pension"><thead><tr>${annuel ? enteteA : enteteT}</tr></thead>
    <tbody>${l.map(annuel ? ligneA : ligneT).join('') || `<tr><td colspan="${nbCol}" class="vide">Aucun élève.</td></tr>`}</tbody>
    <tfoot><tr>${pied(l)}</tr></tfoot></table></div>`;

  // Vue d'un lot verrouillé : montants figés au moment de la validation
  // Lignes d'un lot verrouillé retenues par les filtres (classe, régime, démissionnaires, recherche) : la même liste pour l'écran, le CSV et le PDF (P41)
  const actuels = new Map(base.map(x => [String(x.e[COL.dossier]), x]));
  const demZ = z => (actuels.get(String(z.dossier)) || { e: {} }).e[P.statut] === DEMISSION;
  const lignesVerrou = v => v.lignes.filter(z => (!S.pClasse || z.classe === S.pClasse) && (!S.pRegime || z.regime === S.pRegime) && (!S.pDem || (S.pDem === 'seuls') === demZ(z)) && (!q || norm(`${z.eleve} ${z.tiers}`).includes(q)));
  // Lignes exportées (P41), préparées une seule fois : lot verrouillé = lignes validées et filtrées ; sinon la liste affichée, avec pour chaque élève
  // le montant facturé s'il est figé dans un lot verrouillé, sinon le calcul (détail et total viennent de la même source : les colonnes s'additionnent)
  const ZV = verrou ? lignesVerrou(verrou) : [];
  const ligneExport = x => (x.figes[k] ? x.figes[k].l : x.calc.lignes[k]);
  const nbExport = verrou ? ZV.length : L.length, plurielExp = nbExport > 1 ? 's' : '';
  const quoiExport = verrou ? `${nbExport} élève${plurielExp} du lot verrouillé${ZV.length < verrou.lignes.length ? ` sur ${verrou.lignes.length} (filtres appliqués)` : ''}, avec les montants validés`
    : `${nbExport} élève${plurielExp} affiché${plurielExp} (filtres compris)${annuel ? '' : ' ; pour un élève déjà facturé dans un lot verrouillé, les montants facturés'}`;
  const tableauVerrouille = v => {
    const lignes = lignesVerrou(v);
    const dansLot = new Set(v.lignes.map(z => String(z.dossier)));   // P85 : une seule passe sur les lignes du lot
    const nouveaux = /^comp/.test(v.Lot) ? [] : membres.filter(x => !dansLot.has(String(x.e[COL.dossier])));
    const nomX = x => `${maj(x.e[COL.nom])} ${x.e[COL.prenom] || ''}`;
    const lotC = v.Lot === 'nf' || v.Lot === 'bf' ? 'compF' : 'compP';
    const attente = nouveaux.filter(x => !fige(String(x.e[COL.dossier]), periode)), factures = nouveaux.filter(x => fige(String(x.e[COL.dossier]), periode));
    return `${attente.length ? `<div class="motifs-cas" style="color:var(--rouge)">Entrés dans ce lot depuis le verrouillage, à facturer dans le lot complémentaire ${esc(periode)} : ${esc(attente.map(nomX).join(' ; '))}
        <button class="lien-bouton" data-lot="${lotC}">Ouvrir le lot complémentaire ${lotC === 'compF' ? 'facturés' : 'prélevés'}</button></div>` : ''}
    ${factures.length ? `<p class="note">Entrés depuis le verrouillage et déjà facturés dans un lot complémentaire : ${esc(factures.map(x => `${nomX(x)} (${titreComp(fige(String(x.e[COL.dossier]), periode).v.Lot).replace('Lot complémentaire ', '')})`).join(' ; '))}</p>` : ''}
    <div class="conteneur-table plein"><table class="pension"><thead><tr><th>Élève</th><th>Régime</th><th class="tiers">Tiers payeur</th><th>Mode de paiement</th><th class="montant">Pension / DP</th>
      <th class="montant">Prolongation</th><th class="montant">Photocopie</th><th class="montant">Autres frais</th><th class="montant">Week-ends</th><th class="montant">Remise de stage</th><th class="montant">Remise de bourse</th><th class="montant">Remise maladie</th><th class="montant">Ajustement</th><th class="montant">Total ${esc(periode)}</th><th></th></tr></thead>
    <tbody>${lignes.map(z => { const x = actuels.get(String(z.dossier)), autreLot = x && !filtreLot(x);
      return `<tr><td><strong>${esc(z.eleve)}</strong><div class="note" style="margin:0">${esc(courtClasse(z.classe || ''))}</div>
        ${autreLot ? '<div class="motifs-cas" style="color:var(--rouge)">a changé de lot depuis le verrouillage</div>' : ''}</td><td>${esc(z.regime || '')}</td>
        <td class="tiers"><strong>${esc(z.tiers || '')}</strong></td><td>${esc(libMode(z.mode))}</td>
        <td class="montant">${eur(z.montant)}</td><td class="montant">${eurOuTiret(z.supplement)}</td><td class="montant">${eurOuTiret(z.photocopie)}</td><td class="montant" title="${esc(Object.keys(z.modules || {}).map(nomModule).join(', '))}">${eurOuTiret(z.modulesTotal)}</td><td class="montant">${eurOuTiret(z.weekend)}</td>
        <td class="montant">${z.remise ? `− ${eur(z.remise)}` : '–'}</td><td class="montant">${z.bourse ? `− ${eur(z.bourse)}` : '–'}</td><td class="montant">${z.maladie ? `− ${eur(z.maladie)}` : '–'}</td><td class="montant">${z.ajustement ? eur(z.ajustement) : '–'}</td>
        <td class="montant fort">🔒 ${eur(z.total)}${x && r2(x.calc.lignes[k].total) !== r2(z.total) ? `<div class="motifs-cas">calcul actuel : ${eur(x.calc.lignes[k].total)}</div>` : ''}</td>
        <td>${x ? `<button class="bouton second petit" data-detail="${idSur(x.e.id)}">Détail</button>` : ''}</td></tr>`; }).join('')}</tbody>
    <tfoot><tr><td colspan="12">Total ${esc(periode)} validé (${lignes.length} élève${lignes.length > 1 ? 's' : ''})</td><td class="montant">${eur(lignes.reduce((s, z) => s + z.total, 0))}</td><td></td></tr></tfoot></table></div>`;
  };

  const anomaliesLot = membres.filter(aVerifier).length;
  const barreVerrou = annuel || !estLotFact(lot) ? (annuel && LOTS_FACTURATION.includes(lot) ? `<p class="note">Choisis ${esc(listeOu(S.tarifs.trimestres.map(t => t.nom)))} pour établir et verrouiller la facturation d’un trimestre.</p>` : '') : verrou
    ? `<div class="bandeau-verrou">🔒 <span><strong>Lot validé et verrouillé</strong>${verrou.Verrouille_le ? ` le ${esc(dateHeure(verrou.Verrouille_le))}` : ''}${verrou.Verrouille_par ? ` par ${esc(verrou.Verrouille_par)}` : ''} :
        ${esc(verrou.Nb)} élèves, ${eur(nombre(verrou.Total))}. Les montants ${esc(periode)} de ces élèves ne sont plus modifiables.</span><span style="flex:1"></span>
        <button class="bouton ${S.pConfDever ? 'danger' : 'second'}" id="p-deverrouiller">${S.pConfDever ? 'Confirmer le déverrouillage' : 'Déverrouiller'}</button></div>`
    : `<div class="bandeau-verrou ouvert"><span>${lot === 'compP' || lot === 'compF' ? `Élèves arrivés dans un lot ${esc(periode)} après son verrouillage (bourse refusée, changement de mode de paiement…). Ils ne sont facturés que dans ce lot pour le ${esc(periode)} ; aux trimestres suivants, ils retrouvent leur lot normal. ` : ''}Lot ${esc(periode)} en préparation : ${membres.length} élèves, ${eur(somme(membres, x => x.totalT(k)))}.
        ${anomaliesLot ? `<strong style="color:var(--rouge)">${anomaliesLot} élève${anomaliesLot > 1 ? 's' : ''} avec une anomalie à vérifier.</strong>` : ''}</span><span style="flex:1"></span>
        <button class="bouton ${S.pConfVerrou ? 'danger' : ''}" id="p-verrouiller">${S.pConfVerrou ? `Confirmer : verrouiller ${membres.length} élèves` : `Verrouiller le lot ${esc(periode)} (validé par l’agence comptable)`}</button></div>`;

  const blocDates = !sansDate.length ? '' : `<section class="graphe" style="margin-bottom:16px;border-color:var(--rouge)">
    <h2 style="color:var(--rouge)">Date de changement manquante (${sansDate.length})</h2>
    <p class="aide">Sans date, le nouveau régime est facturé toute l’année. Saisis la date à laquelle le changement a pris effet : le calcul se refait automatiquement selon les semaines passées dans chaque régime.
      S’il s’agissait seulement d’une erreur de saisie corrigée (pas d’un vrai changement), indique-le : l’élève ne sera plus compté comme cas particulier pour ce motif.</p>
    <div class="conteneur-table"><table class="pension"><thead><tr><th>Élève</th><th>Changement</th><th>Enregistré</th><th>Date d’effet</th><th></th></tr></thead><tbody>
    ${sansDate.flatMap(x => changementsSansDate(x.e).map(c => `<tr>
      <td><button class="lien-eleve" data-fiche="${idSur(x.e.id)}"><strong>${esc(maj(x.e[COL.nom]))}</strong>&nbsp;${esc(x.e[COL.prenom] || '')}</button><div class="note" style="margin:0">${esc(courtClasse(x.e[COL.classe] || ''))}</div></td>
      <td>${c.Colonne === COL.regime ? 'Régime' : 'Classe'} : ${esc(c.Valeur_origine || '?')} → <strong>${esc(c.Valeur)}</strong></td>
      <td class="note">${esc(c.Auteur || '')}${c.Cree_le ? `<br>${esc(dateHeure(c.Cree_le))}` : ''}</td>
      <td><input type="text" placeholder="jj/mm/aaaa" data-date-effet="${idSur(c.id)}" style="width:110px"></td>
      <td><div class="actions-anomalie"><button class="principal" data-valider-effet="${idSur(c.id)}">Enregistrer</button>
        <button data-sans-objet="${idSur(c.id)}">Erreur de saisie, pas un changement</button></div></td></tr>`)).join('')}
    </tbody></table></div></section>`;

  const ouvert = S.pOuvert ? base.find(x => x.e.id === S.pOuvert) : null;
  const pos = ouvert ? S.pListe.indexOf(ouvert.e.id) : -1;

  $('#vue').innerHTML = `<div class="page" style="max-width:1400px">
    <div class="actions" style="margin-bottom:12px"><h1 style="margin:0">Pensions ${esc(tri[0].debut.slice(-4))}-${Number(tri[0].debut.slice(-4)) + 1}</h1>
</div>
    ${ongletsP}
    ${avAttente ? `<div class="import-zone" style="border-style:solid;background:var(--avertissement-fond, #fff4e5);margin-bottom:12px"><span><strong>${avAttente} démission${avAttente > 1 ? 's' : ''} dans un lot verrouillé :</strong> un avoir est proposé pour rendre ce qui a été facturé en trop.</span>
      <button class="bouton second" data-pvue="avoirs">Voir les avoirs</button></div>` : ''}
    ${intendanceEnDouble() ? `<div class="import-zone" style="border-style:solid;background:#fff3dc">
      <span>Les coordonnées des tiers payeurs sont encore copiées dans la table d’intendance (ancienne version). Unifie-les pour qu’elles ne vivent plus que dans la base élèves.</span>
      ${peutModifier('Intendance') ? '<button class="bouton" id="p-unifier">Unifier les données</button>' : ''}</div>${S.pUnifier ? recapUnification(S.pUnifier) : ''}` : ''}
    <div class="lots-titre">Période</div>
    <div class="lots">
      ${tri.map((t, i) => tuilePeriode(t.nom, t.nom, `${t.debut} au ${t.fin}`, eur(somme(B, x => x.totalT(i))), periode === t.nom)).join('')}
      ${tuilePeriode('annuel', 'Estimation annuelle', `${semainesTotal(S.tarifs)} semaines`, eur(somme(B, x => x.annuelAff)), annuel)}
    </div>
    <div class="lots-titre">Élèves affichés</div>
    <div class="lots">
      <button class="lot periode" data-cas="0" aria-pressed="${!S.pCas}"><strong>Élèves</strong><b>${base.length}</b><span>tous les élèves facturés</span></button>
      <button class="lot periode" data-cas="1" aria-pressed="${!!S.pCas}"><strong>Cas particuliers</strong><b>${base.filter(x => cas(x.e).length).length}</b><span>et calculs modifiés : ${base.filter(x => cas(x.e).length || x.calc.modifie).length}</span></button>
    </div>
    <div class="lots-titre">Lot de facturation · ${annuel ? 'estimation annuelle' : esc(periode)}${S.pCas ? ' · cas particuliers seulement' : ''}</div>
    <div class="lots">
      ${LOTS.slice(0, 4).map(([c, t, f]) => tuileLot(c, t, B.filter(f))).join('')}
      ${annuel ? '' : ['P', 'F'].map(m => { const l = B.filter(enAttenteMode(m)); return l.length ? tuileLot(`comp${m}`, `Complémentaire ${m === 'P' ? 'prélevés' : 'facturés'} ${periode}`, l, `${eur(somme(l, montant))} · arrivés après verrouillage`) : ''; }).join('')}
      ${annuel ? '' : compVerrous(periode).map(v => tuileLot(v.Lot, titreComp(v.Lot), v.lignes, eur(nombre(v.Total)))).join('')}
      ${B.filter(LOTS[4][2]).length ? tuileLot('ad', LOTS[4][1], B.filter(LOTS[4][2])) : ''}
      ${tuileLot('anomalies', 'Anomalies à traiter', B.filter(aVerifier), sansDate.length ? `dont ${sansDate.length} date${sansDate.length > 1 ? 's' : ''} de changement manquante${sansDate.length > 1 ? 's' : ''}` : 'points à vérifier')}
      ${tuileLot('tous', 'Tous les élèves', B)}
    </div>
    <h2 class="section" style="font-size:18px;color:var(--encre)">${esc(titreLot)} · ${annuel ? 'estimation annuelle' : esc(periode)}</h2>
    ${barreVerrou}
    ${lot === 'anomalies' ? blocDates : ''}
    <div class="outils">
      <input type="search" id="p-recherche" placeholder="Élève ou tiers payeur…" value="${esc(S.qPension)}" aria-label="Rechercher">
      <select id="p-classe" aria-label="Classe"><option value="">Toutes les classes</option>${classes.map(c => `<option value="${esc(c)}" ${c === S.pClasse ? 'selected' : ''}>${esc(courtClasse(c))}</option>`).join('')}</select>
      <select id="p-dem" aria-label="Démissionnaires">${[['', 'Avec les démissionnaires'], ['sans', 'Sans les démissionnaires'], ['seuls', 'Démissionnaires uniquement']].map(([v, l]) => `<option value="${v}" ${(S.pDem || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <select id="p-regime" aria-label="Régime"><option value="">Tous les régimes</option>${[...new Set(base.map(x => x.e[COL.regime]).filter(Boolean))].sort().map(r => `<option ${r === S.pRegime ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select>
      <select id="p-modef" aria-label="Mode de paiement"><option value="">Tous les modes de paiement</option>${[['P*', 'Prélevés (toutes dates)'], ...modesPaiement().map(([c, l]) => [c || 'AD', l])].map(([c, l]) => `<option value="${c}" ${S.pModeF === c ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
      <select id="p-boursf" aria-label="Bourse">${[['', 'Boursiers et non boursiers'], ['oui', 'Boursiers'], ['non', 'Non boursiers']].map(([v, l]) => `<option value="${v}" ${(S.pBoursF || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <select id="p-lott" aria-label="Lot au trimestre"><option value="">Tous les lots (par trimestre)</option>${optionsLotT.map(([v, l]) => `<option value="${esc(v)}" ${S.pLotT === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
      ${S.pModeF || S.pBoursF || S.pLotT || S.pClasse || S.pRegime || S.pDem || S.qPension ? '<button class="lien-bouton" id="p-raz">Effacer les filtres</button>' : ''}
      <span style="flex:1"></span><button class="bouton second" id="p-csv" title="${esc(`CSV : ${quoiExport}`)}">Télécharger ce lot (CSV)</button><button class="bouton second" id="p-pdf" title="${esc(`PDF : ${quoiExport}`)}">Éditer la vue en PDF</button></div>
    ${verrou ? tableauVerrouille(verrou) : tableau(L)}
  </div>
  ${ouvert ? `<div class="modale-fond" id="modale"><div class="modale" role="dialog" aria-modal="true" aria-label="Détail de la pension">
    <div class="modale-tete">
      <div><h2 style="margin:0">${esc(maj(ouvert.e[COL.nom]))} <span style="font-weight:400">${esc(ouvert.e[COL.prenom] || '')}</span></h2>
        <div class="note" style="margin:2px 0 0">${esc(courtClasse(ouvert.e[COL.classe] || ''))} · ${esc(ouvert.e[COL.regime] || '?')} · ${esc(libMode(codeMode(ouvert.pay)))}${boursier(ouvert.e) ? ' · boursier' : ''}
          · tiers payeur : ${esc(ouvert.pay.tiers.nom)}${cas(ouvert.e).length ? ` · <span class="motifs-cas">${esc(cas(ouvert.e).join(' ; '))}</span>` : ''}</div></div>
      <span style="flex:1"></span>
      <button class="bouton second petit" id="m-prec" ${pos > 0 ? '' : 'disabled'}>← Élève précédent</button>
      <span class="note" style="margin:0">${pos >= 0 ? `${pos + 1} / ${S.pListe.length}` : ''}</span>
      <button class="bouton second petit" id="m-suiv" ${pos >= 0 && pos < S.pListe.length - 1 ? '' : 'disabled'}>Élève suivant →</button>
      <button class="bouton petit" id="m-fermer" aria-label="Fermer">Fermer ✕</button></div>
    <div class="modale-corps">${detailPension(ouvert)}</div></div></div>` : ''}`;

  // P85 : la recherche attend la fin de la frappe (outil commun, curseur gardé) au lieu de recalculer toutes les pensions à chaque lettre ;
  // si la page a changé entre-temps (champ disparu), rien n'est redessiné
  rechercheVive('#p-recherche', x => { S.qPension = x; }, () => { if ($('#p-recherche')) filtrer(); });
  $('#p-classe').addEventListener('input', ev => { S.pClasse = ev.target.value; filtrer(); });
  $('#p-regime').addEventListener('input', ev => { S.pRegime = ev.target.value; filtrer(); });
  $('#p-dem').addEventListener('input', ev => { S.pDem = ev.target.value; filtrer(); });
  // Unifier : premier clic = récapitulatif dans la page (rien n'est écrit), puis confirmation
  if ($('#p-unifier')) $('#p-unifier').addEventListener('click', async () => { S.pUnifier = { plan: planUnification(), proprio: await structureModifiable() }; vuePension(); });
  if ($('#p-unifier-ok')) $('#p-unifier-ok').addEventListener('click', ev => { ev.currentTarget.disabled = true; unifierIntendance(); });
  if ($('#p-unifier-csv')) $('#p-unifier-csv').addEventListener('click', () => csvIntendanceObsolete());
  if ($('#p-unifier-non')) $('#p-unifier-non').addEventListener('click', () => { S.pUnifier = null; filtrer(); });
  $('#vue').querySelectorAll('[data-pvue]').forEach(b => b.addEventListener('click', () => { S.pVue = b.dataset.pvue; S.pOuvert = null; filtrer(); }));
  [['#p-modef', 'pModeF'], ['#p-boursf', 'pBoursF'], ['#p-lott', 'pLotT']].forEach(([id, k]) => { if ($(id)) $(id).addEventListener('change', ev => { S[k] = ev.target.value; filtrer(); }); });
  if ($('#p-raz')) $('#p-raz').addEventListener('click', () => { Object.assign(S, { pModeF: '', pBoursF: '', pLotT: '', pClasse: '', pRegime: '', pDem: '', qPension: '' }); filtrer(); });
  $('#vue').querySelectorAll('[data-periode]').forEach(b => b.addEventListener('click', () => { S.pPeriode = b.dataset.periode; S.pConfVerrou = S.pConfDever = false; filtrer(); }));
  $('#vue').querySelectorAll('[data-cas]').forEach(b => b.addEventListener('click', () => { S.pCas = b.dataset.cas === '1'; filtrer(); }));
  $('#vue').querySelectorAll('[data-lot]').forEach(b => b.addEventListener('click', () => { S.pLot = b.dataset.lot; S.pOuvert = null; S.pConfVerrou = S.pConfDever = false; filtrer(); }));
  $('#vue').querySelectorAll('[data-detail]').forEach(b => b.addEventListener('click', () => { S.pOuvert = Number(b.dataset.detail); S.pConfReinit = null; filtrer(); }));   // P85 : ouvrir le « Détail » ne change aucune donnée
  const eleveId = id => S.eleves.find(x => x.id === Number(id));
  $('#vue').querySelectorAll('[data-mode]').forEach(sel => sel.addEventListener('change', () => changerMode(eleveId(sel.dataset.mode), sel.value)));
  $('#vue').querySelectorAll('[data-tiers-set]').forEach(b => b.addEventListener('click', async () => {
    const e = eleveId(b.dataset.tiersSet);
    try { await appliquerEtRecharger(await actionsIntendance(e, { Tiers_responsable: b.dataset.k }, { Tiers_responsable: 'Tiers payeur' }, 'Pension : tiers payeur aligné sur FREGATA'), 'Tiers payeur mis à jour'); }
    catch (err) { erreur('Modification impossible : ' + err.message); }
  }));
  $('#vue').querySelectorAll('[data-ignorer]').forEach(b => b.addEventListener('click', async () => {
    const e = eleveId(b.dataset.ignorer);
    try { await appliquerEtRecharger(await actionsIntendance(e, { Alerte_ignoree: b.dataset.nom }, { Alerte_ignoree: 'Alerte FREGATA ignorée (responsable 1)' }, 'Pension : alerte vérifiée'), 'Alerte ignorée'); }
    catch (err) { erreur('Modification impossible : ' + err.message); }
  }));
  $('#vue').querySelectorAll('[data-fiche]').forEach(b => b.addEventListener('click', () => ouvrirFiche(Number(b.dataset.fiche))));
  const trouverCorr = id => { const c = S.corrections.find(x => x.id === id); return c && { c, e: S.eleves.find(x => String(x[COL.dossier]) === String(c.Dossier)) }; };
  $('#vue').querySelectorAll('[data-valider-effet]').forEach(b => b.addEventListener('click', () => {
    const id = Number(b.dataset.validerEffet), v = $(`[data-date-effet="${id}"]`).value.trim();
    if (!dmy(v)) return erreur('Saisis la date du changement au format jj/mm/aaaa.');
    const t = trouverCorr(id); if (t) enregistrerDateEffet(t.e, t.c, v);
  }));
  $('#vue').querySelectorAll('[data-sans-objet]').forEach(b => b.addEventListener('click', () => { const t = trouverCorr(Number(b.dataset.sansObjet)); if (t) enregistrerDateEffet(t.e, t.c, SANS_OBJET); }));

  // Bourse annuelle (estimation) : enregistrée dès que l'on quitte la case
  $('#vue').querySelectorAll('[data-bourse-an]').forEach(i => i.addEventListener('change', async () => {
    const e = S.eleves.find(y => y.id === Number(i.dataset.bourseAn)), d = String(e[COL.dossier]), v = i.value.trim();
    const mB = montantSaisi(v);   // P6 : une saisie illisible n'est plus enregistrée comme 0 €
    if (!marquerMontant(i, !Number.isNaN(mB))) return erreur(`${MSG_MONTANT}.`);
    if ($('#erreur-texte') && $('#erreur-texte').textContent === `${MSG_MONTANT}.`) erreur('');   // saisie corrigée : le refus précédent s'efface
    try {
      await assurerTablesPension(); await assurerTablesSuivi();
      const ex = await relireAjust(d), data = ex ? cloner(ex.d) : {}, avant = bourseAnnuelle(e);   // relue juste avant : le reste de la ligne n'est pas écrasé (constat 84)
      if (mB === null) delete data._annuel; else data._annuel = { bourse: r2(mB) };
      await appliquerActions([ex ? ['UpdateRecord', T_AJU, ex.id, { Donnees: JSON.stringify(data) }] : ['AddRecord', T_AJU, null, { Dossier: d, Donnees: JSON.stringify(data) }],
        ['AddRecord', T_JOU, null, { Dossier: d, Eleve: `${maj(e[COL.nom])} ${e[COL.prenom] || ''}`.trim(), Classe: e[COL.classe] || '', Champ: 'Pension : bourse annuelle', Colonne: '_pension',
          Ancienne_valeur: avant !== null ? 'montant saisi' : '', Nouvelle_valeur: v === '' ? 'retirée' : JOURNAL_DISCRET, Origine: 'Pension : estimation annuelle', Date_effet: '', Saisi_le: new Date().toISOString() }]]);
      await Promise.all([chargerPension(), chargerSuivi()]); etat('Bourse annuelle enregistrée'); vuePension();   // le journal est touché : les quatre tables de suivi sont relues, comme avant P89
    } catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); }
  }));

  // Verrouillage / déverrouillage
  if ($('#p-verrouiller')) $('#p-verrouiller').addEventListener('click', async () => {
    if (!S.pConfVerrou) { S.pConfVerrou = true; return filtrer(); }
    S.pConfVerrou = false;
    try {
      await assurerTableVerrous(); await assurerTablesSuivi();
      const lignes = membres.map(x => { const l = x.calc.lignes[k];
        return { dossier: String(x.e[COL.dossier]), eleve: `${maj(x.e[COL.nom])} ${x.e[COL.prenom] || ''}`.trim(), classe: x.e[COL.classe] || '', regime: x.e[COL.regime] || '',
          mode: codeMode(x.pay), tiers: x.pay.tiers.nom, montant: l.montant, supplement: l.supplement, photocopie: l.photocopie, modules: l.modules || {}, modulesTotal: l.modulesTotal || 0, weekend: l.weekend, remise: l.remise, bourse: l.bourse, maladie: l.maladie, ajustement: l.ajustement, total: l.total }; });
      const total = r2(lignes.reduce((s, z) => s + z.total, 0));
      const pret = lot === 'compP' || lot === 'compF';
      const lotV = pret ? `${lot}${Math.max(0, ...compVerrous(periode).filter(v => modeComp(v.Lot) === modeComp(lot)).map(v => numComp(v.Lot))) + 1}` : lot;
      if (!lignes.length) throw new Error('aucun élève dans ce lot');
      await appliquerActions([['AddRecord', T_VER, null, { Cle: `${periode}|${lotV}`, Periode: periode, Lot: lotV, Donnees: JSON.stringify(lignes), Nb: String(lignes.length), Total: String(total) }],
        ['AddRecord', T_JOU, null, { Dossier: '', Eleve: `Lot « ${titreLot} »`, Classe: '', Champ: `Verrouillage ${periode}`, Colonne: '_verrou', Ancienne_valeur: 'En préparation',
          Nouvelle_valeur: `Verrouillé : ${lignes.length} élèves, ${eur(total)}`, Origine: 'Pension : validation par l’agence comptable', Date_effet: '', Saisi_le: new Date().toISOString() }]]);
      if (pret) S.pLot = lotV;
      await Promise.all([chargerVerrous(), chargerSuivi()]); etat(`${pret ? titreComp(lotV) : `Lot ${titreLot}`} ${periode} verrouillé`); vuePension();   // le journal est touché : les quatre tables de suivi sont relues, comme avant P89
    } catch (err) { erreur('Verrouillage impossible (droits insuffisants ?) : ' + err.message); }
  });
  if ($('#p-deverrouiller')) $('#p-deverrouiller').addEventListener('click', async () => {
    if (!S.pConfDever) { S.pConfDever = true; return filtrer(); }
    S.pConfDever = false;
    try {
      await assurerTablesSuivi();
      await appliquerActions([['RemoveRecord', T_VER, verrou.id],
        ['AddRecord', T_JOU, null, { Dossier: '', Eleve: `Lot « ${titreLot} »`, Classe: '', Champ: `Verrouillage ${periode}`, Colonne: '_verrou',
          Ancienne_valeur: `Verrouillé : ${verrou.Nb} élèves, ${eur(nombre(verrou.Total))}`, Nouvelle_valeur: 'Déverrouillé', Origine: 'Pension : déverrouillage du lot', Date_effet: '', Saisi_le: new Date().toISOString() }]]);
      await Promise.all([chargerVerrous(), chargerSuivi()]); etat(`Lot ${titreLot} ${periode} déverrouillé`); vuePension();   // le journal est touché : les quatre tables de suivi sont relues, comme avant P89
    } catch (err) { erreur('Déverrouillage impossible : ' + err.message); }
  });

  // Fenêtre de détail
  if (ouvert) {
    brancherDetail(ouvert);
    // P85 : fermer la fenêtre, passer à l'élève précédent ou suivant ne change aucune donnée (un enregistrement fait depuis la fenêtre avance la
    // version des données : la liste est alors recalculée)
    const fermer = () => { S.pOuvert = null; S.pConfReinit = null; document.removeEventListener('keydown', S.pEchap); filtrer(); };
    $('#m-fermer').addEventListener('click', fermer);
    $('#modale').addEventListener('click', ev => { if (ev.target.id === 'modale') fermer(); });
    if ($('#m-prec')) $('#m-prec').addEventListener('click', () => { S.pOuvert = S.pListe[pos - 1]; filtrer(); });
    if ($('#m-suiv')) $('#m-suiv').addEventListener('click', () => { S.pOuvert = S.pListe[pos + 1]; filtrer(); });
    document.removeEventListener('keydown', S.pEchap);
    S.pEchap = ev => { if (ev.key === 'Escape' && S.page === 'pension' && S.pOuvert) fermer(); };
    document.addEventListener('keydown', S.pEchap);
  }

  $('#p-pdf').addEventListener('click', () => {
    const lib = `${titreLot} · ${annuel ? 'estimation annuelle' : periode}`;
    // lot verrouillé : seuls la classe, le régime, les démissionnaires et la recherche s'appliquent (comme à l'écran) ; les autres filtres ne sont pas annoncés
    const filtres = [!verrou && S.pModeF && (S.pModeF === 'P*' ? 'Prélevés' : libMode(S.pModeF)), !verrou && S.pBoursF && (S.pBoursF === 'oui' ? 'Boursiers' : 'Non boursiers'),
      !verrou && S.pLotT && `Lot ${S.pLotT.split('|')[0]} : ${libLotP(S.pLotT.split('|')[1])}`, S.pClasse && `Classe : ${courtClasse(S.pClasse)}`, S.pRegime && `Régime : ${S.pRegime}`, S.pDem && (S.pDem === 'seuls' ? 'Démissionnaires uniquement' : 'Sans les démissionnaires'),
      !verrou && S.pCas && 'Cas particuliers et calculs modifiés seulement', q && `Recherche : ${S.qPension}`].filter(Boolean).join(' · ');
    const nomT = x => `${maj(x.e[COL.nom])} ${x.e[COL.prenom] || ''}\n${courtClasse(x.e[COL.classe] || '')}${cas(x.e).length ? ' · cas particulier' : ''}`;
    const tiersT = p => `${p.tiers.nom}\n${p.tiers.lien}${p.tiers.tel ? ` · ${p.tiers.tel}` : ''}`;
    const e2 = v => v ? eur(v) : '-', m2 = v => v ? `-${eur(v)}` : '-';
    let entetes, lignes, pied, droite;
    if (verrou) {
      entetes = ['Élève', 'Régime', 'Tiers payeur', 'Mode', 'Pension / DP', 'Prolong.', 'Photocopie', 'Autres frais', 'Week-ends', 'Remise stage', 'Remise bourse', 'Remise maladie', 'Ajust.', `Total ${periode}`];
      const Z = ZV;   // P41 : la liste filtrée de l'écran
      lignes = Z.map(z => [`${z.eleve}\n${courtClasse(z.classe || '')}`, z.regime, z.tiers, libMode(z.mode), eur(z.montant), e2(z.supplement), e2(z.photocopie), e2(z.modulesTotal), e2(z.weekend), m2(z.remise), m2(z.bourse), m2(z.maladie), e2(z.ajustement), eur(z.total)]);
      pied = [`Total validé (${Z.length} élèves)`, '', '', '', '', '', '', '', '', '', '', '', eur(Z.reduce((s, z) => s + z.total, 0))]; droite = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
    } else if (annuel) {
      entetes = ['Élève', 'Régime', 'Tiers payeur', 'Mode de paiement', ...tri.map(t => t.nom), 'Estimation annuelle'];
      lignes = L.map(x => [nomT(x), x.e[COL.regime] || '', tiersT(x.pay), libMode(codeMode(x.pay)), ...tri.map((t, i) => eur(x.totalT(i))), eur(x.annuelAff)]);
      pied = [`Total (${L.length} élèves)`, '', '', '', ...tri.map((t, i) => eur(somme(L, x => x.totalT(i)))), eur(somme(L, x => x.annuelAff))]; droite = [4, 5, 6, 7];
    } else {
      entetes = ['Élève', 'Régime', 'Tiers payeur', 'Mode', 'Pension / DP', 'Prolong.', 'Photocopie', 'Autres frais', 'Week-ends', 'Remise stage', 'Remise bourse', 'Remise maladie', 'Ajust.', `Total ${periode}`];
      lignes = L.map(x => { const l = ligneExport(x);
        return [nomT(x), x.e[COL.regime] || '', tiersT(x.pay), libMode(codeMode(x.pay)), eur(l.montant), e2(l.supplement), e2(l.photocopie), e2(l.modulesTotal), e2(l.weekend), m2(l.remise), m2(l.bourse), m2(l.maladie), e2(l.ajustement), eur(x.totalT(k))]; });
      pied = [`Total ${periode} (${L.length} élèves)`, '', '', '', '', '', '', '', '', '', '', '', eur(somme(L, x => x.totalT(k)))]; droite = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
    }
    exporterPDF({ modele: 'lot-pensions', nom: `Pensions_${lib}`, titre: `Pensions ${tri[0].debut.slice(-4)}-${Number(tri[0].debut.slice(-4)) + 1} · ${lib}`,
      sousTitre: [verrou ? `Lot validé et verrouillé${verrou.Verrouille_le ? ` le ${dateHeure(verrou.Verrouille_le)}` : ''}${verrou.Verrouille_par ? ` par ${verrou.Verrouille_par}` : ''}` : 'Lot en préparation (non verrouillé)', filtres].filter(Boolean).join(' · '),
      entetes, lignes, pied, droite, largeurs: { 0: 38, 2: 44 } });
  });
  $('#p-csv').addEventListener('click', () => {
    // P41 : mêmes lignes que l'écran et le PDF (lignesVerrou, ligneExport) ; un lot verrouillé exporté en partie le dit dans son nom
    const nomFichier = `Pensions_${titreLot}_${annuel ? 'annuel' : periode}${verrou ? `_verrouille${ZV.length < verrou.lignes.length ? '_filtre' : ''}` : ''}`.replace(/[^\p{L}\d]+/gu, '_');
    if (verrou) return telechargerCSV(nomFichier, ['Nom et prénom', 'Classe', 'Régime', 'Mode de paiement', 'Tiers payeur', 'Pension / DP', 'Prolongation', 'Photocopie', 'Autres frais', 'Week-ends', 'Remise de stage', 'Remise de bourse', 'Remise maladie', 'Ajustement', `Total ${periode}`],
      ZV.map(z => [z.eleve, z.classe, z.regime, libMode(z.mode), z.tiers, ...[z.montant, z.supplement, z.photocopie, z.modulesTotal || 0, z.weekend, z.remise, z.bourse, z.maladie, z.ajustement, z.total].map(n => String(n || 0).replace('.', ','))]));
    const n = v => String(v || 0).replace('.', ',');
    telechargerCSV(nomFichier, ['Nom', 'Prénom', 'Classe', 'Régime', 'Statut', 'Boursier', 'Mode de paiement', 'Tiers payeur', 'Lien', 'Adresse', 'Téléphone', 'Email', 'Banque',
      ...(annuel ? ['Remise de bourse', ...tri.map(t => t.nom), 'Estimation annuelle'] : ['Pension / DP', 'Prolongation', 'Photocopie', 'Autres frais', 'Week-ends', 'Remise de stage', 'Remise de bourse', 'Remise maladie', 'Ajustement', `Total ${periode}`]),
      'Cas particulier', 'Suivi comptable', 'Commentaire', 'Ajustements / remarques'],
      L.map(x => { const { e, calc, pay } = x, l = annuel ? null : ligneExport(x);
        return [maj(e[COL.nom]), e[COL.prenom], e[COL.classe], e[COL.regime], statutEleve(e), boursier(e) ? 'Oui' : 'Non', libMode(codeMode(pay)),
          pay.tiers.nom, pay.tiers.lien, pay.tiers.adresse || '', pay.tiers.tel, pay.tiers.email, pay.tiers.banque || '',
          ...(annuel ? [n(x.bT), ...tri.map((t, i) => n(x.totalT(i))), n(x.annuelAff)]
            : [n(l.montant), n(l.supplement), n(l.photocopie), n(l.modulesTotal), n(l.weekend), n(l.remise), n(l.bourse), n(l.maladie), n(l.ajustement), n(l.total)]),
          cas(e).join(' ; '), pay.suivi.join(' ; '), pay.commentaire, calc.lignes.filter(z => z.force || z.note).map(z => `${z.t.nom} : ${z.note || 'calcul modifié'}`).join(' ; ')]; }));
  });
}

// Enregistre la date d'effet d'un changement (ou « sans objet » pour une simple correction de saisie), avec trace au journal
function actionsDateEffet(e, c, valeur) {
  const quoi = c.Colonne === COL.regime ? 'régime' : 'classe';
  return [['UpdateRecord', T_COR, c.id, { Date_effet: valeur }],
    ['AddRecord', T_JOU, null, { Dossier: String(e[COL.dossier]), Eleve: `${maj(e[COL.nom])} ${e[COL.prenom] || ''}`.trim(), Classe: e[COL.classe] || '',
      Champ: `Date d’effet du changement de ${quoi}`, Colonne: c.Colonne, Ancienne_valeur: c.Date_effet || '', Nouvelle_valeur: valeur === SANS_OBJET ? 'Sans objet (erreur de saisie)' : valeur,
      Origine: `Pension : ${c.Valeur_origine || '?'} → ${c.Valeur}`, Date_effet: valeur === SANS_OBJET ? '' : valeur, Saisi_le: new Date().toISOString() }]];
}
async function enregistrerDateEffet(e, c, valeur) {
  try {
    await assurerTablesSuivi();
    const actions = actionsDateEffet(e, c, valeur);
    await appliquerActions(actions);
    await chargerSuivi(tablesSuiviDe(actions)); recalculer(); erreur('');   // P89 : le journal n'est relu que si ces actions l'ont touché
    etat(`Date d’effet enregistrée : ${e[COL.prenom] || ''} ${maj(e[COL.nom])}`); vuePension();
  } catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); }
}

// ----- Intendance : mise à jour d'une fiche (création si besoin) avec trace au journal -----
// Alpha 0.73.3 (constat 57) : le journal des modifications est lu par d'autres services que l'intendance ; bourse, remise maladie, notes et
// commentaires n'y sont plus recopiés (seulement le fait qu'ils ont changé) : le détail reste dans Pensions, réservé au droit Intendance
const JOURNAL_DISCRET = 'modifié (détail dans Pensions)', INT_DISCRETS = new Set(['Commentaire', 'Lien_commentaire']);
async function actionsIntendance(e, champs, libelles, origine) {
  await assurerTablesSuivi(); await assurerTableIntendance(); await chargerIntendance();
  const dossier = String(e[COL.dossier]), I = S.intendance.get(dossier) || {}, actions = [];
  const modifs = Object.entries(champs).filter(([k, v]) => String(I[k] ?? '') !== String(v ?? ''));
  if (!modifs.length) return actions;
  actions.push(I.id ? ['UpdateRecord', T_INT, I.id, Object.fromEntries(modifs)] : ['AddRecord', T_INT, null, { Dossier: dossier, ...Object.fromEntries(modifs) }]);
  // commentaire et lien de l'intendance : le journal (lu aussi par le secrétariat) note le changement, pas le texte (constat 57)
  const lu = (k, v) => (INT_DISCRETS.has(k) ? (vide(v) ? '' : JOURNAL_DISCRET) : String(v ?? ''));
  modifs.filter(([k]) => libelles[k]).forEach(([k, v]) => actions.push(['AddRecord', T_JOU, null, { Dossier: dossier, Eleve: `${maj(e[COL.nom])} ${e[COL.prenom] || ''}`.trim(),
    Classe: e[COL.classe] || '', Champ: libelles[k], Colonne: `_int_${k}`, Ancienne_valeur: lu(k, I[k]), Nouvelle_valeur: lu(k, v), Origine: origine, Date_effet: '', Saisi_le: new Date().toISOString() }]));
  return actions;
}
async function appliquerEtRecharger(actions, message) {
  if (!actions.length) { etat('Aucun changement'); return vuePension(); }
  await appliquerActions(actions);
  await Promise.all([chargerPension(), chargerSuivi(tablesSuiviDe(actions)), chargerIntendance()]); recalculer();   // P89 : du suivi, le journal n'est relu que si ces actions l'ont touché
  etat(message); vuePension();
}

// Mode de paiement + échéancier, modifiables directement dans le tableau
// Les codes « P 5 », « P 10 » (ou « P5 ») déjà saisis restent reconnus ; un jour qui n'est plus dans la liste redevient « date à préciser »
const modesPaiement = () => [...joursPrelevement().map(j => [`P ${j}`, `Prélevé le ${j} du mois`]), ['P ?', 'Prélevé (date à préciser)'], ['F', 'Facturé'], ['', 'À définir']];
const codeMode = pay => pay.mode === 'Facturé' ? 'F' : pay.mode === 'Prélevé' ? (joursPrelevement().includes(jourDeCode(pay.echeances)) ? `P ${jourDeCode(pay.echeances)}` : 'P ?') : '';
async function changerMode(e, code) {
  try {
    const mode = code === 'F' ? 'Facturé' : code.startsWith('P') ? 'Prélevé' : '';
    const actions = [...actionsModif(e, [{ col: P.paiement, champ: 'Mode de paiement', valeur: mode }], 'Pension : mode de paiement'),
      ...await actionsIntendance(e, { Echeances: code }, { Echeances: 'Date de prélèvement' }, 'Pension : mode de paiement')];
    await appliquerEtRecharger(actions, `Mode de paiement mis à jour : ${e[COL.prenom] || ''} ${maj(e[COL.nom])}`);
  } catch (err) { erreur('Modification impossible (droits insuffisants ?) : ' + err.message); }
}

// Pièces comptables (fiche d'engagement, mandat, RIB…) : raccourci vers le dossier scolaire (alpha 0.63), plus le document joint au commentaire
const lienSur = u => /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
function pastillesPieces(e) {
  const I = S.intendance.get(String(e[COL.dossier])) || {};
  return `${bandeDossier(e, 'intendance')}${lienSur(I.Lien_commentaire) ? `<a class="piece nr" href="${esc(lienSur(I.Lien_commentaire))}" target="_blank" rel="noopener" title="Document joint au commentaire">Annexe ↗</a>` : ''}`;
}

// Récapitulatif de « Unifier les données » (lot 3) : ce qui est repris dans la base élèves, ce qui part dans le commentaire de l'intendance
function recapUnification({ plan: P, proprio }) {
  const liste = (L, f) => L.slice(0, 30).map(x => `<li>${esc(x.nom)}${f(x) ? ` : ${esc(f(x))}` : ''}</li>`).join('') + (L.length > 30 ? `<li>… et ${L.length - 30} autre(s)</li>` : '');
  return `<div class="import-zone" style="border-style:solid;background:#fdecea;display:block;margin-top:-4px"><strong>Avant d’unifier : ${P.lignes.length} ligne${P.lignes.length > 1 ? 's' : ''} d’intendance concernée${P.lignes.length > 1 ? 's' : ''}</strong>
    <p class="note" style="margin:6px 0">Tiers payeur repris tel quel dans la base élèves : ${P.repris.length}. Les 11 anciennes colonnes (tiers payeur, cas particulier, dates d’entrée et de sortie, régime) sont ensuite retirées de la table <code>${esc(T_INT)}</code>.</p>
    ${P.nonRepris.length ? `<p class="note" style="margin:6px 0"><strong>Tiers payeur non repris (${P.nonRepris.length})</strong> : ses coordonnées sont recopiées dans le commentaire de l’intendance, à vérifier ensuite.</p><ul class="note" style="margin:0 0 6px 18px">${liste(P.nonRepris, x => x.motif)}</ul>` : ''}
    ${P.autres.length ? `<p class="note" style="margin:6px 0"><strong>Cas particulier, dates ou régime saisis par l’intendance (${P.autres.length})</strong> : recopiés dans le commentaire de l’intendance.</p><ul class="note" style="margin:0 0 6px 18px">${liste(P.autres, x => x.garder.filter(c => !/^Tiers_/.test(c)).map(c => LIB_INT_OBSOLETES[c]).join(', '))}</ul>` : ''}
    <p class="note" style="margin:6px 0">Un fichier CSV des anciennes colonnes est téléchargé juste avant leur retrait ; si le téléchargement échoue, rien n’est modifié. Ce retrait ne passe ni par la corbeille ni par « Annuler ».</p>
    ${proprio ? '' : `<p class="motifs-cas" style="margin:6px 0">${esc(EXPLICATION_STRUCTURE)}</p>`}
    <div class="actions">${proprio ? '<button class="bouton danger" id="p-unifier-ok">Confirmer : unifier les données</button>' : ''}<button class="bouton second" id="p-unifier-csv">Télécharger les anciennes colonnes (CSV)</button><button class="bouton second" id="p-unifier-non">Ne pas unifier</button></div></div>`;
}
const CHAMPS_AJ = { semainesDues: 'sem. dues', semainesStage: 'sem. stage', montant: 'pension', supplement: 'prolongation', photocopie: 'photocopie', maladie: 'remise maladie', remise: 'remise de stage', bourse: 'bourse', ajustement: 'ajustement' };
// Résumé lisible des saisies manuelles (journal, confirmation de « Revenir au calcul automatique ») ; les nuitées de week-end et la bourse annuelle n'en sont pas
// discret (journal) : bourse et remise maladie sans leur montant, note sans son texte
const resumeAjust = (d, discret) => Object.entries(d).filter(([t]) => t !== '_annuel').map(([t, o]) => [t, [...Object.entries(CHAMPS_AJ).filter(([k]) => o[k] !== undefined && o[k] !== '')
  .map(([k, l]) => /semaines/.test(k) ? `${o[k]} ${l}` : discret && (k === 'maladie' || k === 'bourse') ? `${l} saisie` : `${l} ${String(o[k]).replace('.', ',')} €`),
  ...Object.keys(o).filter(k => /^m:/.test(k) && o[k] !== '').map(k => `${nomModule(deSegK(k.slice(2)))} ${String(o[k]).replace('.', ',')} €`), o.note ? (discret ? 'note saisie' : `« ${o.note} »`) : ''].filter(Boolean).join(', ')])
  .filter(([, x]) => x).map(([t, x]) => `${t} : ${x}`).join(' ; ') || 'calcul automatique';
// Saisies manuelles seules (sans nuitées intégrées ni bourse annuelle) : sert à voir si un collègue a changé la pension depuis l'affichage
const saisiesManuelles = d => JSON.stringify(Object.entries(d || {}).filter(([t]) => t !== '_annuel').map(([t, o]) => [t, Object.entries(o || {}).filter(([k]) => k !== 'weekend' && k !== 'weekendNuits').sort()]).filter(([, l]) => l.length).sort());
// Relit la ligne Pension_ajustements d'un dossier juste avant d'écrire (une autre session a pu la changer : intégration des week-ends, autre saisie)
async function relireAjust(dossier) {
  const L = enLignes(await grist.docApi.fetchTable(T_AJU)).filter(r => String(r.Dossier) === String(dossier)), r = L[L.length - 1];
  if (!r) { S.ajust.delete(String(dossier)); return null; }
  let d = {}; try { d = JSON.parse(r.Donnees || '{}'); } catch (e) { /* ignoré */ }
  const x = { id: r.id, d: ajustementsSurs(d), par: r.Modifie_par, le: r.Modifie_le }; S.ajust.set(String(dossier), x); return x;
}
function detailPension({ e, calc, pay }) {
  const tri = S.tarifs.trimestres, A = (S.ajust.get(String(e[COL.dossier])) || { d: {} }).d, I = S.intendance.get(String(e[COL.dossier])) || {};
  const val = (t, c) => ajTrimestre(A[t])[c] ?? '';
  const figes = new Map(tri.map(t => [t.nom, fige(String(e[COL.dossier]), t.nom)]).filter(([, f]) => f));
  const saisie = (t, c, ph, largeur = 80) => `<input type="text" inputmode="decimal" class="num ${val(t, c) !== '' ? 'force' : ''}" data-aj="${esc(t)}.${esc(c)}" value="${esc(String(val(t, c)).replace('.', ','))}" placeholder="${esc(ph ?? '')}" style="width:${largeur}px" ${figes.has(t) ? 'disabled title="Trimestre verrouillé"' : ''}>`;
  const auto = n => n ? String(r2(n)).replace('.', ',') : '0';
  return `<div class="detail-pension">
    <div class="actions" style="margin-bottom:10px"><strong>Détail du calcul</strong>
      <label class="note" style="margin:0 0 0 16px;display:flex;gap:6px;align-items:center">Tiers payeur
        <select id="dp-tiers">${[1, 2, 3].filter(n => !vide(e[RESP(n).nom]) || !vide(e[RESP(n).prenom])).map(n => `<option value="${n}" ${tiersNumero(e) === String(n) ? 'selected' : ''}>Responsable ${n} : ${esc(`${e[RESP(n).prenom] || ''} ${maj(e[RESP(n).nom])}`.trim())}</option>`).join('')}
          <option value="eleve" ${tiersNumero(e) === 'eleve' ? 'selected' : ''}>L’élève lui-même</option></select></label></div>
    ${[COL.regime, COL.classe].map(cc => correctionDe(e, cc)).filter(Boolean).map(c => `<div class="actions" style="margin-bottom:10px;padding:8px 12px;border-radius:8px;background:${dmy(c.Date_effet) || c.Date_effet === SANS_OBJET ? '#fff' : '#fdecea'}">
      <span>Changement de ${c.Colonne === COL.regime ? 'régime' : 'classe'} : ${esc(c.Valeur_origine || '?')} → <strong>${esc(c.Valeur)}</strong></span>
      <label class="note" style="margin:0;display:flex;gap:6px;align-items:center">Date d’effet
        <input type="text" data-effet-detail="${idSur(c.id)}" value="${esc(c.Date_effet === SANS_OBJET ? '' : c.Date_effet || '')}" placeholder="${c.Date_effet === SANS_OBJET ? 'sans objet' : 'jj/mm/aaaa'}" style="width:110px"></label>
      ${dmy(c.Date_effet) || c.Date_effet === SANS_OBJET ? '' : '<span class="motifs-cas" style="color:var(--rouge);margin:0">date manquante</span>'}</div>`).join('')}
    <fieldset><legend>Suivi comptable</legend>
      <div class="actions" style="margin-bottom:4px"><strong style="font-size:13.5px">Pièces du dossier scolaire</strong><span class="note" style="margin:0">rangées avec le secrétariat : un clic sur une gommette ouvre le document, « Modifier » change son état ou son lien</span></div>
      ${piecesDetaillees(e, 'intendance')}
      <label class="champ" style="display:block;margin-top:10px"><div class="lbl">Commentaire (affiché sous le tiers payeur)</div>
        <textarea data-int="Commentaire" rows="2" style="width:100%;font:inherit;padding:6px 8px;border:1px solid var(--trait);border-radius:6px">${esc(I.Commentaire || '')}</textarea></label>
      <label class="champ" style="display:block;margin-top:6px"><div class="lbl">Document joint au commentaire (lien)</div>
        <input type="text" data-int="Lien_commentaire" value="${esc(I.Lien_commentaire || '')}" style="width:100%"></label>
    </fieldset>
    <table class="travail"><thead><tr><th></th>${tri.map(t => `<th class="montant">${figes.has(t.nom) ? '🔒 ' : ''}${esc(t.nom)} <span class="note" style="font-weight:400">(${esc(t.debut)} au ${esc(t.fin)})</span>
      ${figes.has(t.nom) ? `<div class="note" style="font-weight:400;margin:0">verrouillé${figes.get(t.nom).v.Verrouille_le ? ` le ${esc(dateHeure(figes.get(t.nom).v.Verrouille_le))}` : ''} : ${eur(figes.get(t.nom).l.total)}</div>` : ''}</th>`).join('')}</tr></thead>
    <tbody>
      <tr><td class="s">Semaines dues</td>${calc.lignes.map(l => `<td>${saisie(l.t.nom, 'semainesDues', l.calculees, 60)} <span class="note">${l.app ? `sur ${l.semLycee} au lycée (apprentissage)` : `sur ${esc(l.t.semaines)}`}</span></td>`).join('')}</tr>
      <tr><td class="s">Régime facturé</td>${calc.lignes.map(l => `<td class="montant">${esc(l.parts.map(p => `${p.regime || '?'} (${p.semaines} sem.)`).join(' + ') || '–')}</td>`).join('')}</tr>
      <tr><td class="s">Pension / demi-pension (€)</td>${calc.lignes.map(l => `<td>${saisie(l.t.nom, 'montant', auto(l.montantAuto))}</td>`).join('')}</tr>
      <tr><td class="s">Prolongation fin d’année (€)</td>${calc.lignes.map(l => `<td>${saisie(l.t.nom, 'supplement', auto(l.supplementAuto))}</td>`).join('')}</tr>
      <tr><td class="s">Photocopie (€)</td>${calc.lignes.map(l => `<td>${saisie(l.t.nom, 'photocopie', auto(l.photocopieAuto))}</td>`).join('')}</tr>
      ${[...new Set(calc.lignes.flatMap(l => [...Object.keys(l.modulesAuto || {}), ...Object.keys(l.modules || {})]))].map(id => `<tr><td class="s">${esc(nomModule(id))} (€) <span class="note">${((S.tarifs && S.tarifs.modules) || []).some(m => (m.id || m.nom) === id && estAide(m)) ? 'aide déduite' : 'module'}</span></td>${calc.lignes.map(l => `<td>${saisie(l.t.nom, `m:${segK(id)}`, auto((l.modulesAuto || {})[id]))}</td>`).join('')}</tr>`).join('')}
      ${concerneWE(e) || calc.lignes.some(l => l.weekend) ? `<tr><td class="s">Nuitées de week-end${tagWE() ? ` (${tagWE()})` : ''}</td>${calc.lignes.map(l => `<td class="montant">${l.weekend ? `${eur(l.weekend)}<div class="note" style="margin:2px 0;white-space:normal;text-align:left">${l.weekendNuits.length} nuit${l.weekendNuits.length > 1 ? 's' : ''} : ${esc(l.weekendNuits.map(jourFr).join(', '))}</div>
        ${figes.has(l.t.nom) || !peutModifier('Intendance') ? '' : `<button class="lien-bouton" style="font-size:12px" data-we-annuler="${esc(l.t.nom)}">Annuler l’intégration</button>`}` : '–'}</td>`).join('')}</tr>` : ''}
      <tr><td class="s">Semaines de stage</td>${calc.lignes.map(l => `<td>${saisie(l.t.nom, 'semainesStage', l.stagePrevu, 60)}</td>`).join('')}</tr>
      <tr><td class="s">Remise de stage (€, déduite)</td>${calc.lignes.map(l => `<td>${saisie(l.t.nom, 'remise', auto(l.remiseAuto))}</td>`).join('')}</tr>
      ${boursier(e) ? `<tr><td class="s">Remise de bourse (€, déduite)</td>${calc.lignes.map(l => `<td>${saisie(l.t.nom, 'bourse', 'à venir')}</td>`).join('')}</tr>` : ''}
      <tr><td class="s">Remise maladie (€, déduite, sur justificatif)</td>${calc.lignes.map(l => `<td>${saisie(l.t.nom, 'maladie', '0')}</td>`).join('')}</tr>
      <tr><td class="s">Ajustement (+/− €)</td>${calc.lignes.map(l => `<td>${saisie(l.t.nom, 'ajustement', '0')}</td>`).join('')}</tr>
      <tr><td class="s">Commentaire</td>${calc.lignes.map(l => `<td><input type="text" data-aj="${esc(l.t.nom)}.note" value="${esc(l.note)}" style="width:100%" ${figes.has(l.t.nom) ? 'disabled' : ''}></td>`).join('')}</tr>
      <tr class="total"><td class="s">Total</td>${calc.lignes.map(l => `<td class="montant fort">${eur(l.total)}</td>`).join('')}</tr>
    </tbody></table>
    <p class="note">Chaque ligne est modifiable. Un champ vide reprend le calcul automatique (valeur grisée) ; une valeur saisie le remplace et apparaît en orange.
      ${(S.ajust.get(String(e[COL.dossier])) || {}).par ? `Dernière modification : ${esc(S.ajust.get(String(e[COL.dossier])).par)}, ${esc(dateHeure(S.ajust.get(String(e[COL.dossier])).le))}.` : ''}</p>
    ${S.pConfReinit === String(e[COL.dossier]) ? (() => { const libres = Object.fromEntries(Object.entries(A).filter(([t]) => t !== '_annuel' && !figes.has(t))), r = resumeAjust(libres);
      return `<div class="import-zone" style="border-style:solid;background:#fdecea;display:block;margin-bottom:8px"><strong>Revenir au calcul automatique ?</strong>
        <p class="note" style="margin:6px 0">${r === 'calcul automatique' ? 'Aucune saisie manuelle à effacer sur les trimestres non verrouillés.' : `Saisies effacées : ${esc(r)}.`}
          ${figes.size ? `Trimestre${figes.size > 1 ? 's' : ''} verrouillé${figes.size > 1 ? 's' : ''} (${esc([...figes.keys()].join(', '))}) : rien n’y est touché.` : ''} Les nuitées de week-end intégrées et la bourse annuelle sont gardées. « ↶ Annuler » rétablit les saisies tant que la page n’est pas rechargée.</p>
        <div class="actions"><button class="bouton second" id="dp-reinit-non">Ne pas effacer</button></div></div>`; })() : ''}
    <div class="actions"><button class="bouton" id="dp-enregistrer">Enregistrer</button>${peutModifier('Intendance') ? `<button class="bouton ${S.pConfReinit === String(e[COL.dossier]) ? 'danger' : 'second'}" id="dp-reinit">${S.pConfReinit === String(e[COL.dossier]) ? 'Confirmer : revenir au calcul automatique' : 'Revenir au calcul automatique'}</button>` : ''}</div></div>`;
}

function brancherDetail(x) {
  if (!x) return;
  const { e } = x, dossier = String(e[COL.dossier]), eleve = `${maj(e[COL.nom])} ${e[COL.prenom] || ''}`.trim();
  const resume = resumeAjust, vu = saisiesManuelles((S.ajust.get(dossier) || {}).d);   // saisies telles qu'affichées
  const sauver = async (d, avecSuivi) => {
    try {
      await assurerTablesPension(); await assurerTablesSuivi();
      // ligne relue juste avant d'écrire : une saisie faite ailleurs depuis l'affichage n'est jamais écrasée en silence (constat 84)
      const ex = await relireAjust(dossier);
      // saisie croisée : la fenêtre est redessinée sur la version enregistrée, puis les cases que tu avais changées y sont reportées (second clic = remplacer)
      if (saisiesManuelles(ex ? ex.d : {}) !== vu) { S.pConfReinit = null;
        const SEL = '[data-aj], [data-int], [data-effet-detail], #dp-tiers', cle = el => el.id || `${el.dataset.aj ?? ''}|${el.dataset.int ?? ''}|${el.dataset.effetDetail ?? ''}`;
        const change = el => el.tagName === 'SELECT' ? [...el.options].some(o => o.selected !== o.defaultSelected) : el.value !== el.defaultValue;
        const tape = new Map([...$('#vue').querySelectorAll(SEL)].filter(el => !el.disabled && change(el)).map(el => [cle(el), el.value]));
        vuePension();
        $('#vue').querySelectorAll(SEL).forEach(el => { if (!el.disabled && tape.has(cle(el))) el.value = tape.get(cle(el)); });
        return erreur(`Cette pension a été modifiée par une autre personne depuis son affichage : la fenêtre montre maintenant sa version${tape.size ? `, avec tes ${tape.size} case(s) modifiée(s) reportée(s) par-dessus` : ''}. Vérifie-la, puis clique de nouveau sur « Enregistrer » pour remplacer sa version.`); }
      // conservés depuis la version relue : nuitées de week-end intégrées et bourse annuelle (pas des saisies de cette fenêtre), et les trimestres
      // verrouillés en entier (jamais modifiés ici, même par « Revenir au calcul automatique »)
      const fig = new Set(S.tarifs.trimestres.filter(t => fige(dossier, t.nom)).map(t => t.nom));
      fig.forEach(t => { delete d[t]; });
      if (ex) Object.entries(ex.d).forEach(([t, o]) => { if (t === '_annuel') { d._annuel = o; return; } if (fig.has(t)) { d[t] = cloner(o); return; }
        if (o.weekend) { d[t] ??= {}; d[t].weekend = o.weekend; d[t].weekendNuits = o.weekendNuits; } });
      const avant = resume(ex ? ex.d : {});
      const actions = [];
      if (avant !== resume(d)) actions.push(ex ? ['UpdateRecord', T_AJU, ex.id, { Donnees: JSON.stringify(d) }] : ['AddRecord', T_AJU, null, { Dossier: dossier, Donnees: JSON.stringify(d) }],
        ['AddRecord', T_JOU, null, { Dossier: dossier, Eleve: eleve, Classe: e[COL.classe] || '', Champ: 'Pension : détail du calcul', Colonne: '_pension',
          Ancienne_valeur: resumeAjust(ex ? ex.d : {}, true), Nouvelle_valeur: resumeAjust(d, true), Origine: 'Pension : modification manuelle', Date_effet: '', Saisi_le: new Date().toISOString() }]);
      for (const el of $('#vue').querySelectorAll('[data-effet-detail]')) {
        const c = S.corrections.find(y => y.id === Number(el.dataset.effetDetail)), v = el.value.trim();
        if (c && v && v !== c.Date_effet) { if (!dmy(v)) throw new Error('date d’effet invalide (format jj/mm/aaaa)'); actions.push(...actionsDateEffet(e, c, v)); }
      }
      const champsInt = {};
      if (avecSuivi) $('#vue').querySelectorAll('[data-int]').forEach(el => { champsInt[el.dataset.int] = el.value.trim(); });
      const nouveauTiers = $('#dp-tiers').value;
      if (nouveauTiers !== tiersNumero(e)) champsInt.Tiers_responsable = nouveauTiers;
      actions.push(...await actionsIntendance(e, champsInt, { Commentaire: 'Commentaire intendance', Tiers_responsable: 'Tiers payeur', Lien_commentaire: 'Lien annexe' }, 'Pension : suivi comptable'));
      S.pConfReinit = null; await appliquerEtRecharger(actions, `Pension enregistrée : ${eleve}`);
    } catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); }
  };
  $('#dp-enregistrer').addEventListener('click', () => {
    const d = {}, illisibles = [];
    $('#vue').querySelectorAll('[data-aj]').forEach(el => {
      const [t, c0] = el.dataset.aj.split('.'), champ = /^m:/.test(c0) ? `m:${deSegK(c0.slice(2))}` : c0, v = el.value.trim();
      if (champ === 'note') { if (v !== '') (d[t] ??= {}).note = v; return; }
      // P6 : une saisie illisible (« 1 2OO », « abc ») ne devient plus un 0 imposé : rien n'est enregistré tant qu'elle n'est pas corrigée
      const n = montantSaisi(v);
      if (!marquerMontant(el, !Number.isNaN(n))) { illisibles.push(el); return; }
      if (n === null) return;
      (d[t] ??= {})[champ] = /semaines/.test(champ) ? Math.max(0, Math.round(n)) : r2(n);
    });
    if (illisibles.length) { illisibles[0].focus(); return erreur(`${MSG_MONTANT} : ${illisibles.length > 1 ? `${illisibles.length} cases en rouge, rien n’a été enregistré` : 'case en rouge, rien n’a été enregistré'}.`); }
    sauver(d, true);
  });
  // « Revenir au calcul automatique » : premier clic = ce qui sera effacé, affiché dans la fenêtre ; second clic = effacement (trimestres verrouillés intacts)
  if ($('#dp-reinit')) $('#dp-reinit').addEventListener('click', () => { if (S.pConfReinit !== dossier) { S.pConfReinit = dossier; return vuePension(); } sauver({}, false); });
  if ($('#dp-reinit-non')) $('#dp-reinit-non').addEventListener('click', () => { S.pConfReinit = null; vuePension(); });
  $('#vue').querySelectorAll('[data-we-annuler]').forEach(b => b.addEventListener('click', () => annulerIntegrationWE(e, b.dataset.weAnnuler)));
}

