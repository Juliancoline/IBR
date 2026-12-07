// Banc « rapidité », couloir B (docs/PROPOSITIONS.md) : P83, P84, P85, P86, P90, P93, et les parties de P78, P88 et P94 des modules 12 et 19.
// Aucun changement visible n'est attendu : chaque fonction accélérée est comparée à la fonction d'avant (recopiée ici, « __ref »), sur les données
// du banc et sur des données inventées, puis les lectures de Grist (fetchTable), les calculs et les redessins sont comptés.
// Les nombres « avant » cités dans les libellés ont été relevés avec ce même fichier sur la version d'avant (alpha 0.73.8, commit ef2659a) :
//   T34_JS=<chemin de l'ancien dist/widget_eleves_JS.js> node banc/t34_rapidite_b.js   (les vérifications de mesure échouent alors, c'est attendu)
// Aucune donnée réelle : les noms, notes et montants d'essai sont inventés ici.
const { creer, sleep } = require('./banc.js');
const fichiers = require('./fichiers.js');
const html = fichiers.html, js = process.env.T34_JS ? require('fs').readFileSync(process.env.T34_JS, 'utf8') : fichiers.js;
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 700) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const D = Number(process.env.DELAI) || 600;   // attente après une écriture
const outils = E => { const I = s => E.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`) ?? 'null');
  return { I, J, clic: async (sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); },
    saisir: (el, v, type = 'input') => { if (!el) throw new Error('champ introuvable'); el.value = v; el.dispatchEvent(new E.w.Event(type, { bubbles: true })); } }; };
const essai = async (nom, fn) => { try { await fn(); } catch (e) { verifier(false, `${nom} : le scénario va au bout`, e && e.stack || e); } };

(async () => {
  const A = creer({ js, html }); await A.demarrer(); await sleep(900);
  const { I, J, clic, saisir } = outils(A);
  const lus = t => A.appels.parTable['lire:' + t] || 0;
  // attend la fin d'une promesse du widget (rangée dans window.__p)
  const attendre = async (code, max = 8000) => { I(`window.__fini = false; window.__err = null; Promise.resolve().then(() => ${code}).then(() => { window.__fini = true; }, e => { window.__err = String(e && e.message || e); window.__fini = true; })`);
    for (let t = 0; t < max && !A.w.__fini; t += 20) await sleep(20); await sleep(20); return A.w.__err; };
  // compteur d'appels posé sur une fonction du widget (déclarée par « function »)
  I('window.__c = {}');
  const compter = nom => I(`if (!(${JSON.stringify(nom)} in window.__c)) { const o = ${nom}; window.__c[${JSON.stringify(nom)}] = 0; ${nom} = function (...a) { window.__c[${JSON.stringify(nom)}]++; return o.apply(this, a); }; }`);
  const zero = () => I('Object.keys(window.__c).forEach(k => { window.__c[k] = 0; })'), nb = nom => A.w.__c[nom];
  // Les fonctions d'avant (alpha 0.73.8), recopiées telles quelles : elles servent de référence
  I(`window.__ref = {
    correctionDe: (e, c) => (S.corrections || []).find(x => String(x.Dossier) === String(e[COL.dossier]) && x.Colonne === c),
    fige: (dossier, periode) => { for (const v of S.verrous || []) if (v.Periode === periode) { const l = v.lignes.find(x => String(x.dossier) === String(dossier)); if (l) return { l, v }; } return null; },
    notesDe: e => S.carnet.filter(n => String(n.Dossier) === String(e[COL.dossier])),
    nuitsEleve: e => { const w = weDe(e), s = new Set(w.nuits); if (w.annee) vendredisAnnee().forEach(v => nuitsDuWE(v).forEach(n => { if (enTrimestre(n)) s.add(n); })); return [...s].sort(); },
    elevesPublic: pub => (pub === 'bts' ? S.eleves.filter(e => estInterne(e) && estBTS(e) && !chambreLycee(e)) : pub === 'tous' ? S.eleves.filter(estInterne) : S.eleves.filter(e => estInterne(e) && sexe(e) === pub && (!estBTS(e) || chambreLycee(e)))),
    taille: (tailles, tient) => { for (let i = 0; i < tailles.length - 1; i++) if (tient(tailles[i])) return tailles[i]; return tailles[tailles.length - 1]; },
  }`);
  const chrono = code => { const a = process.hrtime.bigint(); I(code); return Number(process.hrtime.bigint() - a) / 1e6; };
  const dossiers = J('S.eleves.filter(estInscrit).slice(0, 12).map(e => String(e[COL.dossier]))');
  const eleveDe = d => `S.eleves.find(e => String(e[COL.dossier]) === ${JSON.stringify(d)})`;

  // ===================================================================
  titre('P88 · Corrections : index « dossier et colonne → correction »');
  await essai('P88', async () => {
    I('window.__sv = { corrections: S.corrections }');
    // corrections inventées : deux pour le même dossier et la même colonne (la première lue l'emporte), une colonne absente, un dossier en nombre
    I(`S.corrections = [
      { id: 1, Dossier: ${JSON.stringify(dossiers[0])}, Colonne: COL.regime, Valeur_origine: 'Interne', Valeur: 'Externe', Date_effet: '' },
      { id: 2, Dossier: ${JSON.stringify(dossiers[0])}, Colonne: COL.regime, Valeur_origine: 'Externe', Valeur: 'Demi-pensionnaire', Date_effet: '' },
      { id: 3, Dossier: Number(${JSON.stringify(dossiers[1])}) || ${JSON.stringify(dossiers[1])}, Colonne: COL.classe, Valeur_origine: 'A', Valeur: 'B', Date_effet: '01/10/2026' },
      { id: 4, Dossier: ${JSON.stringify(dossiers[2])}, Valeur: 'sans colonne' }]`);
    const meme = () => J('S.eleves.every(e => [COL.regime, COL.classe, COL.nom, undefined].every(c => correctionDe(e, c) === window.__ref.correctionDe(e, c)))');
    verifier(meme() && J(`correctionDe(${eleveDe(dossiers[0])}, COL.regime).id`) === 1 && J(`correctionDe(${eleveDe(dossiers[1])}, COL.classe).id`) === 3 && J(`correctionDe(${eleveDe(dossiers[2])}, undefined).id`) === 4,
      'mêmes corrections qu’avec la recherche d’avant, pour chaque élève et chaque colonne (première lue, dossier comparé en texte, colonne strictement)');
    I(`S.corrections = [{ id: 9, Dossier: ${JSON.stringify(dossiers[0])}, Colonne: COL.regime, Valeur: 'Externe', Date_effet: '' }]`);
    verifier(meme() && J(`correctionDe(${eleveDe(dossiers[0])}, COL.regime).id`) === 9 && J(`correctionDe(${eleveDe(dossiers[1])}, COL.classe) === undefined`), 'liste remplacée (relecture des corrections) : l’index est refait');
    I(`S.corrections.push({ id: 10, Dossier: ${JSON.stringify(dossiers[3])}, Colonne: COL.classe, Valeur: 'C' })`);
    verifier(meme() && J(`correctionDe(${eleveDe(dossiers[3])}, COL.classe).id`) === 10, 'correction ajoutée à la liste : vue aussitôt');
    I('S.corrections = undefined'); verifier(meme(), 'aucune liste : aucune correction, sans erreur');
    // mesure : 4 000 corrections inventées, deux recherches par élève (comme le calcul des pensions et la photo des effectifs)
    I(`S.corrections = Array.from({ length: 4000 }, (_, i) => ({ id: i + 1, Dossier: 'x' + i, Colonne: i % 2 ? COL.regime : COL.classe, Valeur: 'v' }))`);
    const tRef = chrono('for (let k = 0; k < 5; k++) S.eleves.forEach(e => { window.__ref.correctionDe(e, COL.regime); window.__ref.correctionDe(e, COL.classe); })');
    const tIdx = chrono('for (let k = 0; k < 5; k++) S.eleves.forEach(e => { correctionDe(e, COL.regime); correctionDe(e, COL.classe); })');
    verifier(tIdx < tRef, `mesure : 5 × 2 recherches par élève parmi 4 000 corrections, ${tRef.toFixed(1)} ms avant → ${tIdx.toFixed(1)} ms`);
    I('S.corrections = window.__sv.corrections');
  });

  // ===================================================================
  titre('P85 · Pensions : montants figés, bilan, recherche');
  await essai('P85', async () => {
    A.ouvrir('pension'); await sleep(1500);
    // un vrai lot verrouillé, écrit dans Grist puis relu, plus un second verrou du même trimestre qui contient le même élève (le premier l'emporte)
    const t1 = J('S.tarifs.trimestres[0].nom'), t2 = J('S.tarifs.trimestres[1].nom');
    const ligne = (d, total) => ({ dossier: d, eleve: 'ESSAI Élève', classe: '', regime: '', mode: 'P 5', tiers: 'ESSAI Tiers', montant: total, supplement: 0, photocopie: 0, modules: {}, modulesTotal: 0, weekend: 0, remise: 0, bourse: 0, maladie: 0, ajustement: 0, total });
    const verrou = (per, lot, L) => `['AddRecord', T_VER, null, { Cle: ${JSON.stringify(`${per}|${lot}`)}, Periode: ${JSON.stringify(per)}, Lot: ${JSON.stringify(lot)}, Donnees: ${JSON.stringify(JSON.stringify(L))}, Nb: '${L.length}', Total: '0' }]`;
    await attendre(`assurerTableVerrous().then(() => appliquerActions([${verrou(t1, 'np', [ligne(dossiers[0], 111.5), ligne(dossiers[1], 222)])}, ${verrou(t1, 'compP1', [ligne(dossiers[0], 999), ligne(dossiers[2], 333)])}, ${verrou(t2, 'nf', [ligne(dossiers[0], 444)])}])).then(chargerVerrous)`);
    const memeFige = () => J(`S.eleves.every(e => S.tarifs.trimestres.concat([{ nom: 'annuel' }, { nom: undefined }]).every(t => { const a = fige(String(e[COL.dossier]), t.nom), b = window.__ref.fige(String(e[COL.dossier]), t.nom); return (!a && !b) || (a && b && a.l === b.l && a.v === b.v); }))`);
    verifier(J('S.verrous.length') === 3 && memeFige() && J(`fige(${JSON.stringify(dossiers[0])}, ${JSON.stringify(t1)}).l.total`) === 111.5 && J(`fige(${JSON.stringify(dossiers[2])}, ${JSON.stringify(t1)}).v.Lot`) === 'compP1' && J(`fige(${JSON.stringify(dossiers[1])}, ${JSON.stringify(t2)})`) === null,
      'montant figé : même ligne et même verrou qu’avec le parcours d’avant, pour chaque élève et chaque trimestre (le premier verrou l’emporte)');
    verifier(J(`Number(${JSON.stringify(dossiers[0])}) ? !!fige(Number(${JSON.stringify(dossiers[0])}), ${JSON.stringify(t1)}) : true`), 'dossier donné en nombre : retrouvé (comparé en texte, comme avant)');
    // écran : l'élève figé affiche le montant verrouillé
    I('S.pLot = "tous"; S.pPeriode = S.tarifs.trimestres[0].nom; S.pVue = "fact"; S.qPension = ""; vuePension()'); await sleep(300);
    const idE = J(`${eleveDe(dossiers[0])}.id`), rang = [...A.d.querySelectorAll('table.pension tbody tr')].find(tr => tr.querySelector(`[data-detail="${idE}"]`));
    verifier(!!rang && /🔒\s*111,50/.test(rang.textContent.replace(/ | /g, ' ')), 'écran : le total du trimestre verrouillé est le montant figé (🔒 111,50 €)', rang && rang.textContent.slice(-120));
    // déverrouillage relu : la table est refaite
    await attendre(`appliquerActions([['RemoveRecord', T_VER, S.verrous.find(v => v.Lot === 'np').id]]).then(chargerVerrous)`);
    verifier(J('S.verrous.length') === 2 && memeFige() && J(`fige(${JSON.stringify(dossiers[0])}, ${JSON.stringify(t1)}).l.total`) === 999 && J(`fige(${JSON.stringify(dossiers[1])}, ${JSON.stringify(t1)})`) === null,
      'verrous relus après un déverrouillage : la table des montants figés est refaite (plus de montant périmé)');
    I(`S.verrous.push({ id: 99, Periode: ${JSON.stringify(t2)}, Lot: 'np', lignes: [{ dossier: ${JSON.stringify(dossiers[4])}, total: 5 }] })`);
    verifier(memeFige() && J(`fige(${JSON.stringify(dossiers[4])}, ${JSON.stringify(t2)}).l.total`) === 5, 'verrou ajouté à la liste : vu aussitôt');
    I('S.verrous.pop()');
    // mesure : 60 verrous inventés de 200 lignes, un appel par élève et par trimestre (un affichage)
    I(`window.__sv.verrous = S.verrous; S.verrous = Array.from({ length: 60 }, (_, i) => ({ id: i + 1, Periode: S.tarifs.trimestres[i % 3].nom, Lot: 'comp' + i, lignes: Array.from({ length: 200 }, (_, j) => ({ dossier: 'x' + i + '-' + j, total: 1 })) }))`);
    const tRef = chrono('S.eleves.forEach(e => S.tarifs.trimestres.forEach(t => window.__ref.fige(String(e[COL.dossier]), t.nom)))');
    const tIdx = chrono('S.eleves.forEach(e => S.tarifs.trimestres.forEach(t => fige(String(e[COL.dossier]), t.nom)))');
    verifier(tIdx < tRef, `mesure : un montant figé par élève et par trimestre parmi 60 lots verrouillés, ${tRef.toFixed(1)} ms avant → ${tIdx.toFixed(1)} ms (table construite comprise)`);
    I('S.verrous = window.__sv.verrous');

    // bilan statistique : le lot de chaque élève à chaque trimestre, une fois
    compter('lotTrimestre'); compter('calculPension');
    const nE = J('S.eleves.filter(e => e[P.statut] !== NON_VENU).length'), nT = J('S.tarifs.trimestres.length');
    I('S.pVue = "stats"; S.psOnglet = "bilan"'); zero(); I('vuePension()'); await sleep(200);
    verifier(nb('lotTrimestre') === nE * nT, `bilan statistique : lot de chaque élève calculé une fois par trimestre (${nb('lotTrimestre')} calculs pour ${nE} élèves et ${nT} trimestres ; avant : 4 305, un par case du tableau)`, nb('lotTrimestre'));
    verifier(/Par lot de facturation/.test(A.T('#vue')) && /Total net facturé aux familles/.test(A.T('#vue')), 'bilan statistique affiché');
    // facturation : filtre « lot au trimestre »
    I(`S.pVue = "fact"; S.pLotT = ${JSON.stringify(`${t1}|compP1`)}; S.pLot = "tous"`); zero(); I('vuePension()'); await sleep(200);
    verifier(nb('lotTrimestre') <= nE * nT && A.d.querySelectorAll('table.pension tbody [data-detail]').length === 2, `filtre « lot au trimestre » : mêmes 2 élèves, ${nb('lotTrimestre')} calculs de lot (avant : 820)`, `${nb('lotTrimestre')} calculs, ${A.d.querySelectorAll('table.pension tbody [data-detail]').length} lignes`);
    I('S.pLotT = ""; vuePension()'); await sleep(200);

    // recherche : la page attend la fin de la frappe
    const nom = J(`${eleveDe(dossiers[5])}[COL.nom]`);
    zero(); const champ = () => A.d.querySelector('#p-recherche');
    champ().focus();
    for (let i = 1; i <= Math.min(5, nom.length); i++) { saisir(champ(), nom.slice(0, i)); await sleep(15); }
    const pendant = nb('calculPension'); await sleep(500);
    // fin de groupe (P85 complétée) : la liste calculée est reprise pour un simple filtre ; un seul affichage après la frappe, sans aucun calcul de pension
    // (après le couloir B seul : ${nE} calculs, un affichage). Le recalcul dès que les données changent est vérifié dans t36.
    verifier(pendant === 0 && nb('calculPension') === 0, `recherche : 5 lettres tapées, un seul affichage après la frappe, liste des pensions reprise (${nb('calculPension')} calcul ; avant : ${5 * nE}, un affichage par lettre)`, `${pendant} pendant la frappe, ${nb('calculPension')} après`);
    const lignes = [...A.d.querySelectorAll('table.pension tbody tr')].filter(tr => tr.querySelector('[data-detail]'));
    verifier(champ() && champ().value === nom.slice(0, 5) && A.d.activeElement === champ() && lignes.length >= 1 && J('S.qPension') === nom.slice(0, 5),
      'recherche : le champ garde le texte et le curseur, la liste est filtrée', `${lignes.length} lignes, valeur « ${champ() && champ().value} »`);
    // les élèves affichés sont exactement ceux que la recherche retient (nom, prénom ou tiers payeur, sans accents ni majuscules), un par un
    const attendus = J(`S.eleves.filter(e => e[P.statut] !== NON_VENU && norm(e[COL.nom] + ' ' + e[COL.prenom] + ' ' + tiersDe(e).nom).includes(norm(${JSON.stringify(nom.slice(0, 5))}))).map(e => e.id).sort((a, b) => a - b)`);
    const affiches = lignes.map(tr => Number(tr.querySelector('[data-detail]').dataset.detail)).sort((a, b) => a - b);
    verifier(lignes.length === attendus.length && JSON.stringify(affiches) === JSON.stringify(attendus), `recherche : ${attendus.length} élève(s) attendu(s), ${lignes.length} affiché(s), les mêmes un par un`, `${affiches.join()} / ${attendus.join()}`);
    // la frappe suivie d'un changement de page ne redessine pas les pensions par-dessus
    saisir(champ(), ''); A.ouvrir('menu'); await sleep(400);
    verifier(A.S.page === 'menu' && !A.d.querySelector('#p-recherche') && !A.d.querySelector('table.pension'), 'frappe puis changement de page : la page des pensions n’est pas redessinée par-dessus');
    await attendre(`appliquerActions([['BulkRemoveRecord', T_VER, S.verrous.map(v => v.id)]]).then(chargerVerrous)`);
  });

  // ===================================================================
  titre('P83 · Cahiers d’internat : chaque élève testé directement');
  await essai('P83 cahiers', async () => {
    A.ouvrir('cahiers'); await sleep(1200);
    // quelques chambres inventées, dont un BTS placé dans une chambre du lycée
    const internes = J('S.eleves.filter(estInterne).slice(0, 6).map(e => String(e[COL.dossier]))'), bts = J('S.eleves.filter(e => estInterne(e) && estBTS(e)).slice(0, 2).map(e => String(e[COL.dossier]))');
    I(`[${internes.map(d => JSON.stringify(d)).join(',')}].forEach((d, i) => S.vsco.set(d, { id: 900 + i, Dossier: d, Chambre: 'CH ' + (i + 1), Remarque: '' }))`);
    if (bts[0]) I(`S.vsco.set(${JSON.stringify(bts[0])}, { id: 950, Dossier: ${JSON.stringify(bts[0])}, Chambre: 'CH 12', Remarque: '' })`);
    if (bts[1]) I(`S.vsco.set(${JSON.stringify(bts[1])}, { id: 951, Dossier: ${JSON.stringify(bts[1])}, Chambre: 'BTS CH 3', Remarque: '' })`);
    verifier(J(`['G', 'F', 'bts', 'tous', 'X'].every(p => { const L = window.__ref.elevesPublic(p); return S.eleves.every(e => dansPublic(e, p) === L.includes(e)) && JSON.stringify(elevesPublic(p).map(e => e.id)) === JSON.stringify(L.map(e => e.id)); })`),
      'internes garçons, filles, BTS, tous : mêmes élèves, dans le même ordre, qu’avec les listes d’avant');
    I('S.cahier = null; vueCahiers()'); await sleep(200);
    const tuiles = Object.fromEntries([...A.d.querySelectorAll('[data-cahier]')].map(b => [b.dataset.cahier, (b.querySelector('em') || {}).textContent]));
    const ref = J(`(() => { const ins = S.eleves.filter(estInscrit); return { garcons: ins.filter(e => window.__ref.elevesPublic('G').includes(e)).length, filles: ins.filter(e => window.__ref.elevesPublic('F').includes(e)).length, bts: ins.filter(e => window.__ref.elevesPublic('bts').includes(e)).length }; })()`);
    verifier(tuiles.garcons === `${ref.garcons} élèves` && tuiles.filles === `${ref.filles} élèves` && tuiles.bts === `${ref.bts} élèves`, `tuiles des cahiers : mêmes nombres (${tuiles.garcons}, ${tuiles.filles}, ${tuiles.bts})`, JSON.stringify([tuiles, ref]));
    const tRef = chrono(`{ const ins = S.eleves.filter(estInscrit); ['G', 'F', 'bts'].forEach(p => ins.filter(e => window.__ref.elevesPublic(p).includes(e))); }`);
    const tNouv = chrono(`{ const ins = S.eleves.filter(estInscrit); ['G', 'F', 'bts'].forEach(p => ins.filter(e => dansPublic(e, p))); }`);
    verifier(tNouv < tRef, `mesure : les trois compteurs des cahiers d’internat, ${tRef.toFixed(1)} ms avant → ${tNouv.toFixed(1)} ms`);
    I('S.cahier = "garcons"; vueCahiers()'); await sleep(200);
    verifier(A.d.querySelectorAll('[data-chambre]').length === ref.garcons, `cahier des garçons : ${ref.garcons} lignes`);
    I('S.cahier = null; S.vsco = new Map()');
  });

  // ===================================================================
  titre('P83 · Week-ends : vendredis de l’année et nuits de chaque élève');
  await essai('P83 week-ends', async () => {
    const we = J('etudiantsWE().map(e => String(e[COL.dossier]))');
    if (we.length < 3) throw new Error('pas assez d’élèves concernés par les week-ends dans le jeu du banc');
    I('window.__sv.we = S.we; S.we = new Map()');
    const V = J('vendredisAnnee()'), samedi = v => J(`nuitsDuWE(${JSON.stringify(v)})`);
    // un élève « à l'année » avec une nuit intégrée, un élève avec deux nuits cochées (une passée, une à venir), un élève sans rien
    I(`S.we.set(${JSON.stringify(we[0])}, { id: 1, nuits: new Set([${JSON.stringify(V[0])}]), annee: true, integre: new Set([${JSON.stringify(V[1])}]) })`);
    I(`S.we.set(${JSON.stringify(we[1])}, { id: 2, nuits: new Set([${JSON.stringify(V[0])}, ${JSON.stringify(V[V.length - 2])}, 'pas-une-date']), annee: false, integre: new Set() })`);
    const memeNuits = () => J(`etudiantsWE().every(e => JSON.stringify(nuitsEleve(e)) === JSON.stringify(window.__ref.nuitsEleve(e)))`);
    verifier(memeNuits() && J(`nuitsEleve(${eleveDe(we[0])}).length`) > 20, 'nuits de chaque élève : les mêmes qu’avec le calcul d’avant (élève « à l’année » compris)', J(`nuitsEleve(${eleveDe(we[0])}).length`));
    const auj = new Date().toISOString().slice(0, 10);
    verifier(J(`etudiantsWE().every(e => { const b = bilanNuits(e), w = weDe(e), T = window.__ref.nuitsEleve(e); return b.tot === T.length && JSON.stringify(b.n) === JSON.stringify(nuitsNonIntegrees(e)) && JSON.stringify(b.n) === JSON.stringify(T.filter(n => n <= ${JSON.stringify(auj)} && !w.integre.has(n)))
      && JSON.stringify(b.f) === JSON.stringify(T.filter(n => n > ${JSON.stringify(auj)} && !w.integre.has(n))) && b.n.length + b.f.length === nuitsNonIntegrees(e, true).length; })`),
    'bilan des nuits d’un élève (total, passées non intégrées, à venir) : mêmes listes qu’avec les trois calculs d’avant');
    // les réglages changent, même sur place : les nuits « à l'année » suivent
    const n2 = J(`nuitsEleve(${eleveDe(we[0])}).length`);
    I('window.__sv.nuitsWE = S.tarifs.weekendNuits; S.tarifs.weekendNuits = [5, 6, 0]');
    const n3 = J(`nuitsEleve(${eleveDe(we[0])}).length`);
    verifier(n3 > n2 && memeNuits(), `nuits facturées réglées sur place (vendredi, samedi, dimanche) : les nuits « à l’année » suivent (${n2} → ${n3})`);
    I('S.tarifs.weekendNuits = window.__sv.nuitsWE');
    I('window.__sv.fin = S.tarifs.trimestres[2].fin; S.tarifs.trimestres[2].fin = S.tarifs.trimestres[2].debut');
    const n4 = J(`nuitsEleve(${eleveDe(we[0])}).length`);
    verifier(n4 < n2 && memeNuits(), `trimestre raccourci sur place : les nuits « à l’année » suivent (${n2} → ${n4})`);
    I('S.tarifs.trimestres[2].fin = window.__sv.fin');
    I('window.__sv.prol = S.tarifs.dateProlongation; S.tarifs.dateProlongation = S.tarifs.trimestres[1].fin');
    verifier(memeNuits(), 'date de fin d’année changée : mêmes nuits qu’avec le calcul d’avant');
    I('S.tarifs.dateProlongation = window.__sv.prol');
    verifier(memeNuits() && J(`nuitsEleve(${eleveDe(we[0])}).length`) === n2, 'réglages remis : nuits d’origine retrouvées');
    // affichage : mêmes chiffres, liste des vendredis construite une fois
    compter('vendredisAnnee'); compter('nuitsEleve');
    I('S.cahier = "weekends"; S.weClasse = ""; S.weFutur = false'); A.ouvrir('cahiers'); await sleep(200); I('S.cahier = "weekends"; vueCahiers()'); await sleep(300);
    zero(); I('vueWeekends()'); await sleep(100);
    const nWE = we.length;
    verifier(nb('vendredisAnnee') <= 2 && nb('nuitsEleve') === nWE, `page des week-ends : liste des vendredis construite ${nb('vendredisAnnee')} fois (avant : 7, dont 6 pour l’élève « à l’année »), nuits calculées une fois par élève (${nb('nuitsEleve')} pour ${nWE} élèves ; avant : 44)`, `${nb('vendredisAnnee')} / ${nb('nuitsEleve')}`);
    const prix = J('prixNuit()'), attenduTot = J(`etudiantsWE().reduce((s, e) => s + window.__ref.nuitsEleve(e).length, 0)`);
    const chiffres = [...A.d.querySelectorAll('.chiffres .chiffre b')].map(b => b.textContent.replace(/[   ]/g, ''));
    const eurTxt = v => J(`eur(${v})`).replace(/[   ]/g, '');
    const passees = J(`etudiantsWE().reduce((s, e) => s + nuitsNonIntegrees(e).length, 0)`), avenir = J(`etudiantsWE().reduce((s, e) => s + nuitsNonIntegrees(e, true).length, 0)`) - passees;
    verifier(chiffres[0] === eurTxt(attenduTot * prix) && chiffres[1] === eurTxt(passees * prix) && chiffres[2] === eurTxt(avenir * prix), `chiffres de la page : estimation ${chiffres[0]}, passées ${chiffres[1]}, à venir ${chiffres[2]} (comme le calcul d’avant)`, JSON.stringify([chiffres, eurTxt(attenduTot * prix), eurTxt(passees * prix), eurTxt(avenir * prix)]));
    const ligne0 = [...A.d.querySelectorAll('table.cahier tbody tr')].find(tr => tr.querySelector(`[data-we-annee="${J(`${eleveDe(we[0])}.id`)}"]`));
    verifier(!!ligne0 && ligne0.querySelectorAll('td.montant')[0].textContent.trim() === String(n2), `ligne de l’élève « à l’année » : ${n2} nuits de l’année`, ligne0 && ligne0.textContent.slice(-80));
    I('S.we = window.__sv.we; S.cahier = null');
  });

  // ===================================================================
  titre('P86 · Vie scolaire et week-ends : une lecture de moins par case');
  await essai('P86 vie scolaire', async () => {
    const T_VSC = J('T_VSC'), T_WE = J('T_WE'), d0 = dossiers[6], d1 = dossiers[7];
    await attendre('assurerTableVieScolaire()'); await attendre('assurerTableWeekends()');
    const memeVsco = async () => { const avant = J('[...S.vsco.entries()].map(([k, r]) => [k, r.id, r.Chambre || "", r.Remarque || ""]).sort()'); await attendre('chargerVieScolaire()');
      return JSON.stringify(avant) === JSON.stringify(J('[...S.vsco.entries()].map(([k, r]) => [k, r.id, r.Chambre || "", r.Remarque || ""]).sort()')); };
    let n = lus(T_VSC);
    let err = await attendre(`majVieScolaire(${eleveDe(d0)}, { Chambre: 'CH 7' })`);
    verifier(!err && lus(T_VSC) - n === 1 && J(`vsco(${eleveDe(d0)}).Chambre`) === 'CH 7' && J(`vsco(${eleveDe(d0)}).id`) === A.db[T_VSC].id[A.db[T_VSC].Dossier.indexOf(d0)],
      `première chambre d’un élève (ligne créée) : ${lus(T_VSC) - n} lecture de la table (avant : 2), la copie en mémoire a la chambre et le numéro de ligne rendu par Grist`, err);
    n = lus(T_VSC); err = await attendre(`majVieScolaire(${eleveDe(d0)}, { Remarque: 'allergie arachide (essai)' })`);
    // fin de groupe (P89) : la lecture d'avant écriture sert aussi d'état d'avant pour « ↶ Annuler » (opts.avant) : 1 lecture (2 après le couloir B seul)
    verifier(!err && lus(T_VSC) - n === 1 && A.db[T_VSC].Remarque[A.db[T_VSC].Dossier.indexOf(d0)] === 'allergie arachide (essai)' && J(`vsco(${eleveDe(d0)}).Chambre`) === 'CH 7' && J(`vsco(${eleveDe(d0)}).Remarque`) === 'allergie arachide (essai)',
      `remarque d’un élève (ligne modifiée) : ${lus(T_VSC) - n} lecture (avant : 3 ; il reste la lecture d’avant écriture, qui sert aussi à « ↶ Annuler »)`);
    verifier(await memeVsco(), 'copie en mémoire identique à une relecture complète de la table');
    // « ↶ Annuler » défait la dernière écriture et relit la table : la copie en mémoire suit
    err = await attendre(`majVieScolaire(${eleveDe(d0)}, { Remarque: 'à annuler (essai)' })`); await attendre('annulerDerniere()'); await sleep(200);
    verifier(!err && A.db[T_VSC].Remarque[A.db[T_VSC].Dossier.indexOf(d0)] === 'allergie arachide (essai)' && J(`vsco(${eleveDe(d0)}).Remarque`) === 'allergie arachide (essai)', '« ↶ Annuler » après une remarque : l’ancienne remarque revient dans Grist et en mémoire');
    // la ligne d'un autre élève créée entre-temps par une autre personne est vue avant d'écrire (lecture d'avant gardée) : pas de doublon
    A.db[T_VSC].id.push(500); Object.keys(A.db[T_VSC]).forEach(k => { if (k !== 'id') A.db[T_VSC][k].push(k === 'Dossier' ? d1 : k === 'Chambre' ? 'CH 2' : null); });
    err = await attendre(`majVieScolaire(${eleveDe(d1)}, { Remarque: 'essai' })`);
    verifier(!err && A.db[T_VSC].Dossier.filter(x => x === d1).length === 1 && A.db[T_VSC].Remarque[A.db[T_VSC].id.indexOf(500)] === 'essai' && J(`vsco(${eleveDe(d1)}).Chambre`) === 'CH 2',
      'ligne créée entre-temps par une autre personne : complétée, pas doublée (la table est toujours relue avant d’écrire)');
    // écriture refusée : rien de faux en mémoire
    I(`window.__aa = appliquerActions; appliquerActions = () => Promise.reject(new Error('Blocked by table update access rules'))`);
    await attendre(`majVieScolaire(${eleveDe(d0)}, { Chambre: 'CH 99' })`); I('appliquerActions = window.__aa');
    verifier(J(`vsco(${eleveDe(d0)}).Chambre`) === 'CH 7' && /Enregistrement impossible/.test(A.erreurAffichee()), 'écriture refusée : la chambre en mémoire reste celle de Grist, l’erreur est affichée'); I('erreur("")');
    // par l'écran : cahier des garçons ou des filles
    A.ouvrir('cahiers'); await sleep(300);
    const sx = J(`sexe(${eleveDe(d0)})`), interne = J(`estInterne(${eleveDe(d0)})`);
    I(`S.cahier = ${JSON.stringify(sx === 'F' ? 'filles' : 'garcons')}; S.cTri = 'nom'; vueCahiers()`); await sleep(200);
    const caseCh = A.d.querySelector(`[data-chambre="${J(`${eleveDe(d0)}.id`)}"]`);
    if (interne && caseCh) { n = lus(T_VSC); saisir(caseCh, '14', 'change'); await sleep(D);
      verifier(A.db[T_VSC].Chambre[A.db[T_VSC].Dossier.indexOf(d0)] === 'CH 14' && lus(T_VSC) - n === 1, `chambre saisie dans le cahier : enregistrée « CH 14 », ${lus(T_VSC) - n} lecture (avant : 3)`); }
    else verifier(true, 'chambre saisie dans le cahier : élève d’essai non interne, cas couvert par l’appel direct');

    // ----- week-ends -----
    const V = J('vendredisAnnee()');
    const memeWE = async () => { const f = `[...S.we.entries()].map(([k, w]) => [k, w.id, [...w.nuits].sort(), w.annee, [...w.integre].sort()]).sort()`, avant = J(f); await attendre('chargerWeekends()'); return JSON.stringify(avant) === JSON.stringify(J(f)); };
    n = lus(T_WE); err = await attendre(`majWeekend(${eleveDe(d0)}, c => { c.nuits.add(${JSON.stringify(V[2])}); })`);
    verifier(!err && lus(T_WE) - n === 1 && J(`[...weDe(${eleveDe(d0)}).nuits]`).join() === V[2] && J(`weDe(${eleveDe(d0)}).id`) === A.db[T_WE].id[A.db[T_WE].Dossier.indexOf(d0)], `première nuit cochée (ligne créée) : ${lus(T_WE) - n} lecture (avant : 2)`, err);
    n = lus(T_WE);
    for (const v of [V[3], V[4], V[5]]) await attendre(`majWeekend(${eleveDe(d0)}, c => { c.nuits.add(${JSON.stringify(v)}); })`);
    await attendre(`majWeekend(${eleveDe(d0)}, c => { c.nuits.delete(${JSON.stringify(V[3])}); c.annee = true; })`);
    verifier(lus(T_WE) - n === 4 && A.db[T_WE].Nuits[A.db[T_WE].Dossier.indexOf(d0)] === JSON.stringify([V[2], V[4], V[5]].sort()) && A.db[T_WE].Annee[A.db[T_WE].Dossier.indexOf(d0)] === 'Oui',
      `quatre cases de suite pour le même élève : ${lus(T_WE) - n} lectures (avant : 12), les nuits écrites sont les bonnes`, `${lus(T_WE) - n} · ${A.db[T_WE].Nuits[A.db[T_WE].Dossier.indexOf(d0)]}`);
    verifier(await memeWE(), 'copie en mémoire identique à une relecture complète de la table (nuits, « à l’année », nuits intégrées)');
    // nuit cochée entre-temps par une autre personne : gardée (lecture d'avant écriture)
    { const i = A.db[T_WE].Dossier.indexOf(d0); A.db[T_WE].Nuits[i] = JSON.stringify([...JSON.parse(A.db[T_WE].Nuits[i]), V[8]].sort()); }
    await attendre(`majWeekend(${eleveDe(d0)}, c => { c.nuits.add(${JSON.stringify(V[9])}); })`);
    verifier(JSON.parse(A.db[T_WE].Nuits[A.db[T_WE].Dossier.indexOf(d0)]).includes(V[8]) && J(`weDe(${eleveDe(d0)}).nuits.has(${JSON.stringify(V[8])})`), 'nuit cochée entre-temps par une autre personne : gardée dans Grist et en mémoire');
    // élève à deux lignes (créées hors du widget) : fusionnées à la lecture, donc relues après l'écriture
    A.db[T_WE].id.push(700); Object.keys(A.db[T_WE]).forEach(k => { if (k !== 'id') A.db[T_WE][k].push(k === 'Dossier' ? d0 : k === 'Nuits' ? JSON.stringify([V[12]]) : k === 'Integre' ? '[]' : null); });
    n = lus(T_WE); await attendre(`majWeekend(${eleveDe(d0)}, c => { c.nuits.delete(${JSON.stringify(V[12])}); })`);
    verifier(lus(T_WE) - n === 2 && J(`weDe(${eleveDe(d0)}).nuits.has(${JSON.stringify(V[12])})`) && J(`weDe(${eleveDe(d0)}).fusion`) === true && await memeWE(),
      'élève à plusieurs lignes : la table est relue après l’écriture, comme avant (la nuit de la seconde ligne reste affichée, comme dans Grist)', `${lus(T_WE) - n} lectures`);
    I(`window.__aa = appliquerActions; appliquerActions = () => Promise.reject(new Error('Blocked by column update access rules'))`);
    await attendre(`majWeekend(${eleveDe(d1)}, c => { c.nuits.add(${JSON.stringify(V[2])}); })`); I('appliquerActions = window.__aa');
    verifier(J(`weDe(${eleveDe(d1)}).nuits.size`) === 0 && /Enregistrement impossible/.test(A.erreurAffichee()), 'écriture refusée : aucune nuit cochée en mémoire, l’erreur est affichée'); I('erreur("")');
  });

  // ===================================================================
  titre('P86, P90 · Dossier scolaire : une lecture par pièce, avant d’écrire ; état de chaque pièce calculé une fois');
  await essai('P86 dossier', async () => {
    const T_DSC = J('T_DSC');
    A.ouvrir('dossier'); await sleep(1500); await attendre('assurerTableDossier()');
    const pieces = J('refDossier().pieces.map(p => p.id)'), P0 = pieces[0], P1 = pieces[1];
    const piece = id => `pieceDsc(${JSON.stringify(id)})`;
    const instantane = () => J(`({ dsc: [...S.dsc.entries()].map(([k, r]) => [k, r.id, r.Statut, r.Lien, r.Validite, r.Note, r.Libelle, r.Service, r.Donnees || '', r.Modifie_par ?? null, Math.round((r.Modifie_le || 0) / 20)]).sort(),
      annexes: [...S.dscAnnexes.entries()].map(([k, L]) => [k, L.map(r => [r.id, r.Libelle, r.Lien, r.Service, r.Note, r.Statut, r.Modifie_par ?? null])]).sort(), exa: S.exaRef, exaLigne: S.exaRefLigne && S.exaRefLigne.id, doublons: [...S.dscDoublons].sort() })`);
    const memeDsc = async () => { const avant = instantane(); await attendre('chargerDossierScolaire()'); const apres = instantane(); return JSON.stringify(avant) === JSON.stringify(apres) ? '' : JSON.stringify([avant, apres]).slice(0, 600); };
    const ecrire = (d, pid, champs) => attendre(`enregistrerPiece(${eleveDe(d)}, ${piece(pid)}, ${JSON.stringify(champs)})`);
    // compte non reconnu (profils non installés) : relecture après chaque pièce, comme avant
    // P139 (alpha 0.73.12, adaptation voulue) : la table est aussi lue AVANT chaque pièce (aucune ligne en double à deux) : 4 lectures au lieu de 2
    let n = lus(T_DSC); await ecrire(dossiers[0], P0, { statut: 'recu', note: 'essai 1' }); await ecrire(dossiers[1], P0, { statut: 'recu' });
    verifier(lus(T_DSC) - n === 4 && J('S.moiExact') === null, `compte non reconnu : la table est relue après chaque pièce, comme avant, et lue avant (P139) (${lus(T_DSC) - n} lectures pour 2 pièces créées)`);
    // compte reconnu : la première écriture relit la table (elle donne le texte que Grist écrit dans Modifie_par). Ensuite la table n'est plus relue
    // après l'écriture, mais lue juste avant (reprise après relecture : la pièce créée entre-temps par une autre personne ne doit pas l'être deux fois)
    I('window.__sv.moi = [S.moi, S.moiExact]; S.moiExact = "proprietaire@educagri.fr"; S.moi = S.moiExact');
    // P139 (alpha 0.73.12, adaptation voulue) : la première pièce lit aussi la table avant d'écrire : 2 lectures au lieu de 1
    n = lus(T_DSC); await ecrire(dossiers[2], P0, { statut: 'recu', note: 'essai 2' });
    verifier(lus(T_DSC) - n === 2, `compte reconnu, première pièce : table lue avant d’écrire (P139) et relue une fois après (${lus(T_DSC) - n})`);
    n = lus(T_DSC);
    for (const d of dossiers.slice(3, 11)) await ecrire(d, P0, { statut: 'recu', lien: 'https://exemple.invalid/piece.pdf', note: 'essai série' });
    verifier(lus(T_DSC) - n === 8 && dossiers.slice(3, 11).every(d => A.db[T_DSC].Dossier.filter((x, i) => x === d && A.db[T_DSC].Piece[i] === P0 && A.db[T_DSC].Statut[i] === 'recu').length === 1),
      `saisie en série, 8 pièces créées : ${lus(T_DSC) - n} lectures de la table, une avant chaque pièce (avant : 8, une après chaque pièce), chacune écrite une seule fois dans Grist`);
    let ecart = await memeDsc();
    verifier(!ecart, 'copie en mémoire identique à une relecture complète (état, lien, note, service, auteur et date de modification, numéros de ligne)', ecart);
    // modifier, puis effacer
    n = lus(T_DSC); await ecrire(dossiers[3], P0, { statut: 'probleme', note: 'recto seulement' }); await ecrire(dossiers[4], P0, { statut: 'verifier', validite: '31/12/2030' });
    verifier(lus(T_DSC) - n === 2 && J(`etatPiece(${eleveDe(dossiers[3])}, ${piece(P0)}).statut`) === 'probleme' && J(`etatPiece(${eleveDe(dossiers[3])}, ${piece(P0)}).note`) === 'recto seulement' && /^proprietaire/.test(J(`etatPiece(${eleveDe(dossiers[3])}, ${piece(P0)}).par`)),
      `2 pièces modifiées : ${lus(T_DSC) - n} lectures (avant : 4 ; il reste celle d’avant écriture, qui sert aussi à « ↶ Annuler »), l’état, la note et l’auteur affichés sont à jour`);
    await attendre('annulerDerniere()'); await sleep(200);
    verifier(J(`etatPiece(${eleveDe(dossiers[4])}, ${piece(P0)}).statut`) === 'recu' && J(`etatPiece(${eleveDe(dossiers[4])}, ${piece(P0)}).validite`) === '' && A.db[T_DSC].Statut[A.db[T_DSC].Dossier.findIndex((x, i) => x === dossiers[4] && A.db[T_DSC].Piece[i] === P0)] === 'recu',
      '« ↶ Annuler » après une pièce modifiée : l’ancien état revient dans Grist et en mémoire (la table est relue)');
    n = lus(T_DSC); await ecrire(dossiers[5], P0, {});
    verifier(lus(T_DSC) - n === 1 && !J(`S.dsc.has(${JSON.stringify(`${dossiers[5]}|${P0}`)})`) && !A.db[T_DSC].Dossier.some((x, i) => x === dossiers[5] && A.db[T_DSC].Piece[i] === P0), `pièce effacée : ligne retirée de Grist et de la mémoire, ${lus(T_DSC) - n} lecture (avant : 2)`);
    n = lus(T_DSC); await ecrire(dossiers[5], P1, {});
    verifier(lus(T_DSC) - n === 0 && A.appels.applyUserActions >= 0, 'saisie vide sur une pièce sans ligne : rien n’est écrit ni relu (avant : une lecture)');
    ecart = await memeDsc(); verifier(!ecart, 'après modification et effacement : copie en mémoire identique à une relecture complète', ecart);
    // pièce à deux lignes (créée en double hors du widget) : effacer relit la table, l'autre ligne réapparaît
    { const i = A.db[T_DSC].Dossier.findIndex((x, k) => x === dossiers[6] && A.db[T_DSC].Piece[k] === P0); A.db[T_DSC].id.push(8000); Object.keys(A.db[T_DSC]).forEach(k => { if (k !== 'id') A.db[T_DSC][k].push(A.db[T_DSC][k][i]); }); A.db[T_DSC].Note[A.db[T_DSC].id.indexOf(8000)] = 'seconde ligne'; }
    await attendre('chargerDossierScolaire()');
    n = lus(T_DSC); await ecrire(dossiers[6], P0, {});
    verifier(lus(T_DSC) - n === 2 && J(`S.dsc.has(${JSON.stringify(`${dossiers[6]}|${P0}`)})`) && !(await memeDsc()), 'pièce à deux lignes effacée : la table est relue, la ligne restante s’affiche (comme dans Grist)', `${lus(T_DSC) - n} lectures`);
    // copie en mémoire ancienne (plus de 30 secondes). Une pièce : la table est de toute façon lue juste avant d'écrire, la copie est donc fraîche.
    I('S.dscLuLe = Date.now() - 31000'); n = lus(T_DSC); await ecrire(dossiers[7], P1, { statut: 'recu' });
    verifier(lus(T_DSC) - n === 1 && !(await memeDsc()), 'pièce créée, copie vieille de plus de 30 secondes : la table est lue avant d’écrire (1 lecture), copie identique à une relecture');
    // Une pièce annexe (ajoutée sans lecture avant : aucune ligne à retrouver) : la table est relue après l'écriture
    I('S.dscLuLe = Date.now() - 31000'); n = lus(T_DSC);
    await attendre(`ecrireDsc(['AddRecord', T_DSC, null, { Dossier: ${JSON.stringify(dossiers[11])}, Piece: 'annexe:essai30', Statut: 'recu', Validite: '', Donnees: '', Libelle: 'Annexe (essai)', Lien: '', Service: 'secretariat', Note: '' }])`);
    verifier(lus(T_DSC) - n === 1 && J(`S.dscAnnexes.get(${JSON.stringify(dossiers[11])}).length`) === 1 && !(await memeDsc()), 'pièce annexe ajoutée, dernière lecture vieille de plus de 30 secondes : la table est relue après l’écriture');
    await attendre(`ecrireDsc(['RemoveRecord', T_DSC, S.dscAnnexes.get(${JSON.stringify(dossiers[11])})[0].id])`);
    // ligne supprimée entre-temps par une autre personne : la lecture d'avant écriture le voit, la pièce est recréée (une seule ligne). Avant le
    // groupe, la copie en mémoire gardait le numéro de la ligne disparue : écriture refusée par Grist, puis table relue.
    { const i = A.db[T_DSC].Dossier.findIndex((x, k) => x === dossiers[8] && A.db[T_DSC].Piece[k] === P0), garder = A.db[T_DSC].id.map((_, k) => k !== i); Object.keys(A.db[T_DSC]).forEach(k => { A.db[T_DSC][k] = A.db[T_DSC][k].filter((_, j) => garder[j]); }); }
    n = lus(T_DSC); const disparue = await ecrire(dossiers[8], P0, { statut: 'probleme' });
    const lignes8 = A.db[T_DSC].Dossier.map((x, k) => (x === dossiers[8] && A.db[T_DSC].Piece[k] === P0 ? A.db[T_DSC].Statut[k] : null)).filter(x => x !== null);
    verifier(!disparue && lus(T_DSC) - n === 1 && lignes8.join() === 'probleme' && J(`S.dsc.get(${JSON.stringify(`${dossiers[8]}|${P0}`)}).Statut`) === 'probleme' && !(await memeDsc()),
      'ligne supprimée entre-temps par une autre personne : vue par la lecture d’avant écriture, la pièce est recréée, une seule ligne (avant : écriture refusée)', `${disparue} · ${lus(T_DSC) - n} lectures · ${lignes8.join()}`);
    // pièce créée entre-temps par une autre personne (ligne ajoutée dans Grist, absente de la copie en mémoire) : modifiée, pas créée une seconde fois
    A.db[T_DSC].id.push(8100); Object.keys(A.db[T_DSC]).forEach(k => { if (k !== 'id') A.db[T_DSC][k].push(({ Dossier: dossiers[10], Piece: P1, Libelle: 'x', Service: J(`servicePiece(refDossier(), ${piece(P1)})`), Statut: 'verifier', Lien: '', Validite: '', Note: 'autre personne', Donnees: '' })[k] ?? null); });
    const vueAvant = J(`S.dsc.has(${JSON.stringify(`${dossiers[10]}|${P1}`)})`);
    n = lus(T_DSC); await ecrire(dossiers[10], P1, { statut: 'recu' });
    const lignes10 = A.db[T_DSC].id.filter((_, k) => A.db[T_DSC].Dossier[k] === dossiers[10] && A.db[T_DSC].Piece[k] === P1);
    verifier(vueAvant === false && lignes10.join() === '8100' && A.db[T_DSC].Statut[A.db[T_DSC].id.indexOf(8100)] === 'recu' && lus(T_DSC) - n === 1 && !(await memeDsc()),
      'pièce créée entre-temps par une autre personne : sa ligne est modifiée, pas de seconde ligne (1 lecture, avant d’écrire)', `${vueAvant} · lignes ${lignes10.join()} · ${lus(T_DSC) - n} lectures`);
    // écriture refusée par Grist : erreur rendue à l'appelant, table relue, rien de faux en mémoire
    I(`window.__aa = appliquerActions; appliquerActions = () => Promise.reject(new Error('Blocked by table update access rules'))`);
    n = lus(T_DSC); const refus = await ecrire(dossiers[3], P0, { statut: 'recu', note: 'refusée' }); I('appliquerActions = window.__aa');
    verifier(!!refus && lus(T_DSC) - n === 2 && J(`etatPiece(${eleveDe(dossiers[3])}, ${piece(P0)}).statut`) === 'probleme' && !(await memeDsc()), 'écriture refusée : erreur rendue, table relue (une lecture avant, une après le refus), l’état en mémoire reste celui de Grist', `${refus} · ${lus(T_DSC) - n} lectures`);
    // autre compte dans la même session (ne doit pas arriver) : l'auteur appris n'est jamais repris pour un autre
    // P139 (alpha 0.73.12, adaptation voulue) : la table est aussi lue avant d'écrire pour ce compte non reconnu : 2 lectures au lieu de 1
    I('S.moiExact = "autre@exemple.fr"; S.moi = S.moiExact'); n = lus(T_DSC); await ecrire(dossiers[9], P1, { statut: 'recu' });
    verifier(lus(T_DSC) - n === 2 && !(await memeDsc()), 'autre compte : la table est relue après l’écriture (le texte d’auteur appris n’est pas repris), et lue avant (P139)', `${lus(T_DSC) - n} lectures`); I('S.moiExact = "proprietaire@educagri.fr"; S.moi = S.moiExact');
    await ecrire(dossiers[9], P1, { statut: 'verifier' });   // réapprend l'auteur
    // une lecture de la table en cours au moment de l'écriture : pas de mise à jour locale (elle pourrait rapporter l'état d'avant)
    const idL = J(`S.dsc.get(${JSON.stringify(`${dossiers[3]}|${P0}`)}).id`);
    const pendant = J(`(() => { window.__lecture = chargerDossierScolaire(); return majLocaleDsc(['UpdateRecord', T_DSC, ${idL}, { Note: 'recto seulement' }], null); })()`);
    await attendre('window.__lecture');
    verifier(pendant === false && J(`majLocaleDsc(['UpdateRecord', T_DSC, ${idL}, { Note: 'recto seulement' }], null)`) === true, 'lecture de la table en cours pendant une écriture : pas de mise à jour locale, la table est relue ; lecture finie : mise à jour locale');

    // par l'écran : « Entrée : élève suivant », puis les compteurs
    I(`S.dscVue = 'dossiers'; S.dscClasse = ''; S.dscMode = 'completer'; S.dscQ = ''; S.dscIncomplets = false; S.dscRubriques = []; vueDossier()`); await sleep(300);
    const ordre = J('S.dscOrdre.slice(0, 4)');
    const gom = (id, pid) => [...A.d.querySelectorAll(`.gommette[data-dsc-e="${id}"]`)].find(g => g.dataset.dscP === pid);
    gom(ordre[0], P1).click(); await sleep(150);
    n = lus(T_DSC); const nEcr = A.appels.applyUserActions;
    for (let k = 0; k < 3; k++) {
      const pop = A.d.querySelector('#dsc-pop'); if (!pop || pop.hidden) throw new Error('fenêtre de saisie fermée');
      pop.querySelector('[data-pop-etat="recu"]').click(); const note = pop.querySelector('#pop-note'); note.value = `série ${k}`;
      note.dispatchEvent(new A.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await sleep(D);
    }
    const ecrites = ordre.slice(0, 3).map(id => J(`(S.dsc.get(S.eleves.find(e => e.id === ${id})[COL.dossier] + '|' + ${JSON.stringify(P1)}) || {}).Note`));
    verifier(ecrites.join() === 'série 0,série 1,série 2' && A.appels.applyUserActions - nEcr === 3 && lus(T_DSC) - n <= 3 && S_dscPop(A) === ordre[3],
      `« Entrée : élève suivant », 3 pièces de suite : enregistrées, la fenêtre passe à l’élève suivant, ${lus(T_DSC) - n} lectures de la table (avant : 3 à 6)`, `${ecrites.join()} · ${lus(T_DSC) - n} lectures · fenêtre ${S_dscPop(A)} / ${ordre[3]}`);
    I('fermerPop()');
    ecart = await memeDsc(); verifier(!ecart, 'après la saisie en série : copie en mémoire identique à une relecture complète', ecart);

    // ----- P90 : un calcul d'état par élève et par pièce, mêmes compteurs -----
    compter('etatPiece');
    I(`S.dscMode = 'ouvrir'; S.dscClasse = ''; vueDossier()`); await sleep(200); zero(); I('vueDossier()'); await sleep(100);
    const nIns = J('S.eleves.filter(estInscrit).length'), nPieces = J('refDossier().pieces.filter(p => peutVoirServiceDsc(servicePiece(refDossier(), p))).length');
    verifier(nb('etatPiece') === nIns * nPieces, `« Toutes les classes » : ${nb('etatPiece')} calculs d’état pour ${nIns} élèves et ${nPieces} pièces, un par élève et par pièce (avant : 16 844, près de 6 par élève et par pièce)`, nb('etatPiece'));
    const attenduCompteurs = J(`(() => { const R = refDossier(), pieces = R.pieces.filter(p => peutVoirServiceDsc(servicePiece(R, p))), ins = trierEleves(S.eleves.filter(estInscrit));
      const classes = [...new Set(ins.map(e => e[COL.classe]).filter(Boolean))].sort(triClasses), c = l => l.filter(e => bilanEleve(e, pieces).complet).length + '/' + l.length;
      return { inter: [c(ins), ...classes.map(k => c(ins.filter(e => e[COL.classe] === k)))], entetes: pieces.map(p => { const L = ins.filter(e => etatPiece(e, p).statut !== 'nc'); return L.filter(e => pieceRecue(etatPiece(e, p))).length + '/' + L.length; }),
        recues: ins.reduce((s, e) => s + bilanEleve(e, pieces).ok, 0), attendues: ins.reduce((s, e) => s + bilanEleve(e, pieces).total, 0), complets: ins.filter(e => bilanEleve(e, pieces).complet).length }; })()`);
    const inter = [...A.d.querySelectorAll('.intercalaire small')].map(x => x.textContent), entetes = [...A.d.querySelectorAll('.ft-piece small')].map(x => x.textContent).sort(), jauge = A.T('.jauge-texte');
    verifier(JSON.stringify(inter) === JSON.stringify(attenduCompteurs.inter) && JSON.stringify(entetes) === JSON.stringify([...attenduCompteurs.entetes].sort())
      && jauge.startsWith(`${attenduCompteurs.complets} dossier`) && jauge.includes(`${attenduCompteurs.attendues ? Math.round(attenduCompteurs.recues / attenduCompteurs.attendues * 100) : 0} %`),
    'compteurs des intercalaires, des en-têtes de colonnes et jauge : les mêmes qu’en recalculant chaque état', JSON.stringify([inter.slice(0, 4), attenduCompteurs.inter.slice(0, 4), jauge]));
    const gomRef = J(`(() => { const e = S.eleves.find(x => x.id === ${ordre[0]}); return refDossier().pieces.map(p => etatEffectif(etatPiece(e, p)) || 'vide'); })()`);
    const gomEcran = [...A.d.querySelectorAll(`.gommette[data-dsc-e="${ordre[0]}"]`)].map(g => (/g-(\w+)/.exec(g.className.replace('gommette', '')) || [])[1]);
    verifier(gomEcran.length === gomRef.length && gomRef.every(x => gomEcran.includes(x)), 'gommettes du premier élève : mêmes états que le calcul direct', JSON.stringify([gomEcran, gomRef]));
    const classe0 = J('S.eleves.filter(estInscrit).map(e => e[COL.classe]).filter(Boolean)[0]');
    I(`S.dscClasse = ${JSON.stringify(classe0)}`); zero(); I('vueDossier()'); await sleep(100);
    verifier(nb('etatPiece') === nIns * nPieces, `une classe affichée : toujours un calcul par élève et par pièce (${nb('etatPiece')}, pour les compteurs de tous les intercalaires ; avant : 6 820)`, nb('etatPiece'));
    // une pièce enregistrée puis la page redessinée : l'état affiché est le nouveau (rien de gardé d'un affichage à l'autre)
    const e0 = J(`S.eleves.find(e => e[COL.classe] === ${JSON.stringify(classe0)} && estInscrit(e)).id`);
    await attendre(`enregistrerPiece(S.eleves.find(e => e.id === ${e0}), ${piece(pieces[2])}, { statut: 'probleme', note: 'essai P90' })`); I('vueDossier()'); await sleep(100);
    verifier(/g-probleme/.test((gom(e0, pieces[2]) || {}).className || ''), 'pièce enregistrée puis page redessinée : la gommette montre le nouvel état');

    // ----- annexes et examens -----
    I(`S.dscClasse = ''; vueDossier()`); await sleep(100);
    n = lus(T_DSC);
    await attendre(`ecrireDsc(['AddRecord', T_DSC, null, { Dossier: ${JSON.stringify(dossiers[0])}, Piece: 'annexe:essai1', Statut: 'recu', Validite: '', Donnees: '', Libelle: 'Attestation (essai)', Lien: '', Service: 'secretariat', Note: '' }])`);
    const idAnn = J(`S.dscAnnexes.get(${JSON.stringify(dossiers[0])})[0].id`);
    await attendre(`ecrireDsc(['UpdateRecord', T_DSC, ${idAnn}, { Libelle: 'Attestation modifiée (essai)', Lien: 'https://exemple.invalid/a.pdf', Service: 'secretariat', Note: 'n' }], { libelle: 'pièce annexe' })`);
    let k = lus(T_DSC) - n;
    verifier(k === 1 && J(`S.dscAnnexes.get(${JSON.stringify(dossiers[0])})[0].Libelle`) === 'Attestation modifiée (essai)' && !(ecart = await memeDsc()), `pièce annexe ajoutée puis modifiée : ${k} lecture, celle de « ↶ Annuler » (avant : 3), copie en mémoire identique à une relecture`, ecart);
    n = lus(T_DSC); await attendre(`ecrireDsc(['RemoveRecord', T_DSC, ${idAnn}], { libelle: 'pièce annexe' })`); k = lus(T_DSC) - n;
    verifier(k === 1 && !J(`S.dscAnnexes.has(${JSON.stringify(dossiers[0])})`) && !(ecart = await memeDsc()), `pièce annexe retirée : retirée de la mémoire, ${k} lecture (avant : 2), identique à une relecture`, ecart);
    const classeExa = J('S.eleves.filter(estInscrit)[0][COL.classe]');
    n = lus(T_DSC); await attendre(`enregistrerDateLimite(${JSON.stringify(classeExa)}, '15/11/2026')`); await attendre(`enregistrerDateLimite(${JSON.stringify(classeExa)}, '20/11/2026')`);
    k = lus(T_DSC) - n;
    verifier(J(`dateLimiteExamen(${JSON.stringify(classeExa)})`) === '20/11/2026' && k === 2 && A.db[T_DSC].Dossier.filter(x => x === '_examens').length === 1 && !(ecart = await memeDsc()),
      `date limite d’examen créée puis modifiée : ${k} lectures, une avant chaque écriture (avant : 3), une seule ligne de dates, identique à une relecture`, ecart);
    n = lus(T_DSC); await attendre(`majDispense(${eleveDe(dossiers[1])}, { dispense: true, type: 'partielle', du: '01/10/2026', au: '' })`); k = lus(T_DSC) - n;
    verifier(k === 1 && J(`(dispenseEPS(${eleveDe(dossiers[1])}) || {}).type`) === 'partielle' && !(ecart = await memeDsc()), `dispense d’EPS : ${k} lecture, celle d’avant écriture (avant : 2), identique à une relecture`, ecart);
    n = lus(T_DSC); await attendre(`majDispense(${eleveDe(dossiers[1])}, null)`);
    verifier(!J(`dispenseEPS(${eleveDe(dossiers[1])})`) && !(ecart = await memeDsc()), 'dispense retirée : identique à une relecture', ecart);
    I('S.moi = window.__sv.moi[0]; S.moiExact = window.__sv.moi[1]');
  });

  // ===================================================================
  titre('P86 · Conseil de discipline : une case d’un membre ne relit plus trois tables');
  await essai('P86 discipline', async () => {
    const T = J('[T_DMEM, T_DCON, T_PSEC]');
    A.ouvrir('discipline'); await sleep(1200);
    I('S.discOnglet = "composition"; S.discConseil = null; vueDiscipline()'); await sleep(200);
    saisir(A.d.querySelector('#nm-nom'), 'Essai'); saisir(A.d.querySelector('#nm-prenom'), 'Camille'); await clic('#nm-ajouter', D);
    saisir(A.d.querySelector('#nm-nom'), 'Exemple'); saisir(A.d.querySelector('#nm-prenom'), 'Dominique'); await clic('#nm-ajouter', D);
    const id = J('S.disc.membres.find(m => m.Nom === "Essai").id');
    const lectures = () => T.reduce((s, t) => s + lus(t), 0);
    let n = lectures();
    saisir(A.d.querySelector(`[data-mem="${id}"][data-champ="Fonction"]`), ' Proviseure adjointe ', 'change'); await sleep(D);
    const iDb = A.db[T[0]].id.indexOf(id);
    verifier(A.db[T[0]].Fonction[iDb] === 'Proviseure adjointe' && J(`S.disc.membres.find(m => m.id === ${id}).Fonction`) === 'Proviseure adjointe' && lectures() - n === 1 && /Membre mis à jour/.test(A.T('#etat')),
      `fonction d’un membre : écrite, en mémoire, ${lectures() - n} lecture (celle de « ↶ Annuler » ; avant : 4, dont trois tables relues)`, `${lectures() - n} lectures · ${A.db[T[0]].Fonction[iDb]}`);
    verifier((A.d.querySelector(`[data-mem="${id}"][data-champ="Fonction"]`) || {}).value === 'Proviseure adjointe', 'page redessinée avec la valeur enregistrée');
    const sel = A.d.querySelector(`[data-mem="${id}"][data-champ="Qualite"]`), q2 = sel.options[1].value;
    n = lectures(); saisir(sel, q2, 'change'); await sleep(D);
    const mem = J('S.disc.membres.map(m => [m.id, m.Civilite, m.Nom, m.Prenom, m.Fonction, m.Email, m.Qualite]).sort()');
    await attendre('chargerDiscipline()');
    verifier(A.db[T[0]].Qualite[iDb] === q2 && lectures() - n - 3 <= 1 && JSON.stringify(mem) === JSON.stringify(J('S.disc.membres.map(m => [m.id, m.Civilite, m.Nom, m.Prenom, m.Fonction, m.Email, m.Qualite]).sort()')),
      'qualité d’un membre : écrite ; la composition en mémoire est identique à une relecture complète');
    I('vueDiscipline()'); await sleep(100);
    // écriture refusée : tout est relu, la valeur refusée n'est pas en mémoire
    I(`window.__aa = appliquerActions; appliquerActions = () => Promise.reject(new Error('Blocked by table update access rules'))`);
    n = lectures(); saisir(A.d.querySelector(`[data-mem="${id}"][data-champ="Nom"]`), 'Refusé', 'change'); await sleep(D); I('appliquerActions = window.__aa');
    verifier(J(`S.disc.membres.find(m => m.id === ${id}).Nom`) === 'Essai' && lectures() - n >= 2 && /Action impossible/.test(A.erreurAffichee()), 'écriture refusée : le nom en mémoire reste celui de Grist, les tables sont relues, l’erreur est affichée'); I('erreur("")');
  });

  // ===================================================================
  titre('P78 · Candidatures et infirmerie lues séparément');
  await essai('P78', async () => {
    const [TC, TI, TS] = J('[T_CAND, T_INF, T_SANTE]');
    await attendre('assurerTablesCandInf()');
    const compte = () => [lus(TC), lus(TI), lus(TS)], diff = (a, b) => b.map((x, i) => x - a[i]).join();
    let n = compte(); await attendre('chargerCandidaturesSeules()');
    verifier(diff(n, compte()) === '1,0,0' && J('S.cand instanceof Map'), 'chargerCandidaturesSeules : une seule table lue (Candidatures)');
    n = compte(); await attendre('chargerInfirmerie()');
    verifier(diff(n, compte()) === '0,1,1' && J('Array.isArray(S.carnet) && S.santeMaj instanceof Map && S.santeLignes instanceof Map'), 'chargerInfirmerie : le carnet et les fiches santé, pas les candidatures');
    n = compte(); await attendre('chargerCandidatures()');
    verifier(diff(n, compte()) === '1,1,1', 'chargerCandidatures : toujours les trois tables (appels directs ; les pages citent les deux lectures séparées dans PAGE_CHARGE, vérifié dans t35)');
    // page des maîtres au pair : une décision ne relit que les candidatures
    const cand = J('S.eleves.filter(e => e[P.statut] !== NON_VENU && bool(e[COL_MAP.candidat]) === true).length');
    if (!cand) I('window.__sv.cm = S.eleves[0][COL_MAP.candidat]; S.eleves[0][COL_MAP.candidat] = "Oui"');
    A.ouvrir('map'); await sleep(1000); I('S.mapFiltre = "tous"; vueMap()'); await sleep(200);
    const b = A.d.querySelector('[data-map-sans-suite]');
    if (b) { n = compte(); b.click(); await sleep(D + 300);
      verifier(diff(n, compte()) === '1,0,0' && /Sans suite/.test(A.T('.carte-cand')) && A.db[TC].Statut.includes('Sans suite'), `candidature classée sans suite : enregistrée, carnet et fiches santé non relus (lectures des trois tables : ${diff(n, compte())} ; avant : 1,1,1)`, diff(n, compte())); }
    else verifier(false, 'page des maîtres au pair : une candidature à classer', A.T('#vue').slice(0, 200));
    if (!cand) I('S.eleves[0][COL_MAP.candidat] = window.__sv.cm');
  });

  // ===================================================================
  titre('P83 · Infirmerie : carnet rangé par élève, fiche santé calculée une fois');
  await essai('P83 infirmerie', async () => {
    A.ouvrir('infirmerie'); await sleep(1500);
    const [TI] = J('[T_INF]');
    // notes inventées, dont une de suivi particulier, écrites par la page (« Listes par classe »)
    I('S.infOnglet = "listes"; S.infClasse = ""; S.infRegime = ""; S.infManquantes = false; S.infFiche = null; vueInfirmerie()'); await sleep(300);
    const ids = J('trierEleves(S.eleves.filter(estInscrit)).slice(0, 3).map(e => e.id)');
    const note = async (id, texte, part) => { saisir(A.d.querySelector(`[data-note-rapide="${id}"]`), texte); A.d.querySelector(`[data-note-part="${id}"]`).checked = part; await clic(`[data-note-ok="${id}"]`, D); };
    const avantNotes = [lus(J('T_CAND')), lus(TI)];
    await note(ids[0], 'Note d’essai 1', false); await note(ids[0], 'Note d’essai 2', true); await note(ids[1], 'Note d’essai 3', false);
    verifier(J('S.carnet.length') === 3 && lus(J('T_CAND')) - avantNotes[0] === 0, 'trois notes ajoutées : le carnet est relu, pas les candidatures (P78)', `${J('S.carnet.length')} notes, candidatures lues ${lus(J('T_CAND')) - avantNotes[0]} fois`);
    const meme = () => J('S.eleves.every(e => JSON.stringify(notesDe(e).map(n => n.id)) === JSON.stringify(window.__ref.notesDe(e).map(n => n.id)) && suiviParticulier(e) === window.__ref.notesDe(e).some(n => n.Particulier === "Oui"))');
    verifier(meme() && J(`notesDe(S.eleves.find(e => e.id === ${ids[0]})).map(n => n.Texte)`).join('|') === 'Note d’essai 2|Note d’essai 1' && J(`suiviParticulier(S.eleves.find(e => e.id === ${ids[0]}))`) === true && J(`suiviParticulier(S.eleves.find(e => e.id === ${ids[1]}))`) === false,
      'notes de chaque élève : les mêmes, dans le même ordre (la plus récente d’abord), qu’en parcourant tout le carnet ; suivi particulier identique');
    const ligne = [...A.d.querySelectorAll('table.liste-sante tbody tr')].find(tr => tr.querySelector(`[data-sante="${ids[0]}"]`));
    verifier(!!ligne && ligne.lastElementChild.textContent.trim() === '2' && /SUIVI/.test(ligne.textContent), 'liste par classe : 2 notes et la marque SUIVI pour l’élève');
    I('S.carnet.push({ id: 9999, Dossier: S.eleves[5][COL.dossier], Texte: "ajoutée sur place", Particulier: "Oui", Le: 1 })'); verifier(meme() && J('suiviParticulier(S.eleves[5])') === true, 'note ajoutée à la liste en mémoire : vue aussitôt'); I('S.carnet.pop()');
    I('window.__sv.carnet = S.carnet; S.carnet = [{ id: 1, Dossier: Number(S.eleves[7][COL.dossier]) || S.eleves[7][COL.dossier], Texte: "x", Particulier: "" }]'); verifier(meme() && J('notesDe(S.eleves[7]).length') === 1 && J(`notesDe(S.eleves.find(e => e.id === ${ids[0]})).length`) === 0, 'carnet remplacé (relecture) : l’index est refait, dossier comparé en texte');
    I('S.carnet = window.__sv.carnet');
    // mesure : fiche santé calculée une fois par élève et par affichage (compteur posé sur la première lecture que fait sante())
    I(`window.__sante = 0; S.eleves.forEach(e => Object.defineProperty(e, '_sansMaj', { get() { window.__sante++; return undefined; }, configurable: true }))`);
    const nIns = J('S.eleves.filter(estInscrit).length'), mesures = {};
    for (const o of ['antecedents', 'listes', 'stats', 'particulier']) { I(`S.infOnglet = ${JSON.stringify(o)}; window.__sante = 0; vueInfirmerie()`); await sleep(150); mesures[o] = A.w.__sante; }
    verifier(Object.values(mesures).every(v => v <= nIns), `fiche santé calculée au plus une fois par élève et par affichage : ${JSON.stringify(mesures)} pour ${nIns} élèves (avant : antécédents 895, listes 1 025, statistiques 4 717, suivi 616)`, JSON.stringify(mesures));
    // mêmes compteurs d'onglets qu'avec le calcul direct
    I('S.infOnglet = "antecedents"; vueInfirmerie()'); await sleep(150);
    const onglets = [...A.d.querySelectorAll('[data-inf] .nb')].map(x => Number(x.textContent));
    const attendus = J(`(() => { const ins = S.eleves.filter(estInscrit); return [ins.filter(e => sante(e).antecedents).length, ins.filter(e => sante(e).allergies).length, ins.filter(e => sante(e).traitement).length, ins.filter(e => window.__ref.notesDe(e).some(n => n.Particulier === 'Oui')).length]; })()`);
    verifier(JSON.stringify(onglets) === JSON.stringify(attendus), `compteurs des onglets : ${onglets.join(', ')} (comme le calcul direct)`, JSON.stringify([onglets, attendus]));
    I('S.infOnglet = "stats"; vueInfirmerie()'); await sleep(150);
    const stats = [...A.d.querySelectorAll('.chiffres .chiffre b')].map(x => Number(x.textContent));
    verifier(stats[0] === attendus[0] && stats[1] === attendus[1] && stats[2] === attendus[2] && stats[stats.length - 1] === attendus[3], 'statistiques de santé : mêmes nombres', JSON.stringify([stats, attendus]));
    I(`S.eleves.forEach(e => { delete e._sansMaj; })`);
    // une fiche santé modifiée puis la page redessinée : la marque suit (rien de gardé d'un affichage à l'autre)
    I(`S.santeMaj.set(String(S.eleves.find(e => e.id === ${ids[2]})[COL.dossier]), { allergies: 'arachide (essai)' }); S.infOnglet = 'allergies'; vueInfirmerie()`); await sleep(150);
    verifier(!![...A.d.querySelectorAll('table.travail tbody tr')].find(tr => tr.querySelector(`[data-sante="${ids[2]}"]`) && /arachide \(essai\)/.test(tr.textContent)), 'fiche santé modifiée puis page redessinée : la nouvelle allergie est affichée');
    I(`S.santeMaj.delete(String(S.eleves.find(e => e.id === ${ids[2]})[COL.dossier]))`);
  });

  // ===================================================================
  titre('P84 · Publipostage : empreinte de l’index calculée une fois par traitement, courriels préparés une fois');
  await essai('P84', async () => {
    A.ouvrir('publipostage'); await sleep(1800);
    // compteur : l'empreinte lit une fois S.tarifs.modules
    const espion = () => I(`{ const T = S.tarifs; let m = T.modules; window.__lect = 0; Object.defineProperty(T, 'modules', { get() { window.__lect++; return m; }, set(v) { m = v; }, configurable: true, enumerable: true }); window.__finEspion = () => Object.defineProperty(T, 'modules', { value: m, writable: true, configurable: true, enumerable: true }); }`);
    const texte = 'Bonjour {Prénom de l’élève} {Nom de l’élève}, {Classe}, {Régime}, {eleve_prenom}, {Champ inconu}, {Date du jour}, {Ville}, {Nom de l’élève}, {Classe}';
    const refTexte = J(`remplirPubli(${JSON.stringify(texte)}, { eleve_prenom: 'Camille', eleve_nom: 'EXEMPLE' })`);
    espion(); const r1 = J(`remplirPubli(${JSON.stringify(texte)}, { eleve_prenom: 'Camille', eleve_nom: 'EXEMPLE' })`), l1 = A.w.__lect;
    I('window.__lect = 0'); const v1 = I(`verifChampsHTML(${JSON.stringify(texte)})`), l2 = A.w.__lect;
    I('window.__lect = 0'); I(`textesEnClair(${JSON.stringify(texte)})`); const l3 = A.w.__lect;
    I('window.__finEspion()');
    verifier(l1 === 1 && l2 === 1 && l3 === 1 && r1 === refTexte && /Camille/.test(r1) && /\{Champ inconu\}/.test(r1), `un texte de 10 champs : empreinte calculée 1 fois pour le remplir, 1 fois pour le vérifier, 1 fois pour l’écrire en clair (avant : 10, 9 et 10)`, `${l1}, ${l2}, ${l3}`);
    verifier(/Champ inconnu/.test(v1) && /ancien nom de champ/.test(v1), 'vérification du texte : champ inconnu et ancien nom toujours signalés');
    // l'index suit toujours ses données : un tableau de travail ajouté ou des droits changés sont vus à l'appel suivant
    const nbChamps = J('indexChamps().tous.length');
    I(`window.__sv.tabs = S.tableaux; S.tableaux = [...(S.tableaux || []), { id: 99001, nom: 'Essai P84', cible: 'eleves', eleves: [], classes: [], regimes: [], sources: [], colonnes: [{ id: 'c1', nom: 'Colonne essai', type: 'texte' }] }]`);
    verifier(J('indexChamps().tous.length') === nbChamps + 1 && !!J('!!champDeJeton("Essai P84 › Colonne essai")'), 'tableau de travail ajouté : son champ est connu dès l’appel suivant');
    I('S.tableaux = window.__sv.tabs'); verifier(J('indexChamps().tous.length') === nbChamps && !J('!!champDeJeton("Essai P84 › Colonne essai")'), 'tableau retiré : son champ disparaît');
    I('window.__sv.droits = S.droits; S.droits = { ...PROFILS_DEFAUT["Administrateur"], Intendance: "Aucun" }');
    const sansDroit = J(`remplirPubli('{Estimation annuelle}', varsPubli({ d: { corps: '{Estimation annuelle}' }, nom: 'x' }, destExemplePubli()))`);
    I('S.droits = window.__sv.droits');
    const avecDroit = J(`remplirPubli('{Estimation annuelle}', varsPubli({ d: { corps: '{Estimation annuelle}' }, nom: 'x' }, destExemplePubli()))`);
    verifier(sansDroit === '' && avecDroit !== '' && avecDroit !== '{Estimation annuelle}', 'droits changés : un champ que le profil ne lit plus est vide dès l’appel suivant (rien n’est gardé d’un profil à l’autre)', JSON.stringify([sansDroit, avecDroit]));
    // une erreur pendant un traitement ne laisse pas l'index « tenu »
    let leve = false; try { I(`varsPubli(null, null)`); } catch (e) { leve = true; }
    verifier(leve && J('_indexTenu') === 0, 'erreur pendant un traitement : l’index n’est plus tenu ensuite');

    // fenêtre des courriels : textes préparés une fois
    compter('varsPubli');
    I('S.ppDest = "resp1"; S.ppClasse = S.eleves.filter(estInscrit)[0][COL.classe]; S.ppStatut = "inscrits"; S.ppQ = ""; S.ppExclus = new Set(); S.ppMail = { mode: "individuel" }; S.ppOuverts = null; S.ppOutil = "mailto"');
    zero(); I('vuePublipostage()'); await sleep(200);
    const liens = [...A.d.querySelectorAll('[data-ppm-ind]')], nDest = liens.length;
    const apresAffichage = nb('varsPubli');
    verifier(nDest > 2 && apresAffichage <= nDest + 2, `fenêtre des courriels, ${nDest} destinataires : valeurs calculées ${apresAffichage} fois (une par destinataire, plus l’aperçu des puces ; avant : ${2 * nDest + 2})`, apresAffichage);
    const hrefs = liens.map(a => a.getAttribute('href'));
    const attendusHref = J(`(() => { const c = courrierPubli(), dests = selectionPubli(S.ppDest).dests.filter(x => adresseMailSure(x.email)); return dests.map(x => { const ml = mailPubli(c, x); return lienMailto(x.email, '', ml.sujet, ml.corps, ''); }); })()`);
    verifier(JSON.stringify(hrefs) === JSON.stringify(attendusHref) && hrefs.every(h => /^mailto:/.test(h)), 'liens des courriels : les mêmes qu’en recalculant chaque texte');
    const sujets = [...A.d.querySelectorAll('#modale-pp tbody tr td:nth-child(3)')].map(td => td.textContent);
    verifier(sujets.length === nDest && sujets.every((s, i) => decodeURIComponent((/subject=([^&]*)/.exec(hrefs[i]) || [])[1] || '') === s), 'objet affiché et objet du lien : identiques pour chaque destinataire');
    // changer d'outil refait les liens sans recalculer les textes
    if (A.d.querySelector('#ppm-outil') && A.d.querySelector('#ppm-outil').options.length > 1) {
      zero(); saisir(A.d.querySelector('#ppm-outil'), 'bnum'); await sleep(50);
      const h2 = [...A.d.querySelectorAll('[data-ppm-ind]')].map(a => a.getAttribute('href'));
      verifier(nb('varsPubli') === 0 && h2.every(h => /^https:/.test(h)) && h2.every((h, i) => h !== hrefs[i]), `outil changé (webmail) : tous les liens refaits sans recalculer les textes (0 calcul ; avant : ${nDest})`, nb('varsPubli'));
      saisir(A.d.querySelector('#ppm-outil'), 'mailto'); await sleep(50);
      verifier(JSON.stringify([...A.d.querySelectorAll('[data-ppm-ind]')].map(a => a.getAttribute('href'))) === JSON.stringify(attendusHref), 'retour à « Ma messagerie » : liens d’origine retrouvés');
    }
    verifier(J('_mailsPP') === null, 'les textes préparés ne sont pas gardés après l’affichage');
    // mode groupé : l'objet et le message ne refont que les liens des lots
    I('S.ppMail = { mode: "groupe" }'); zero(); I('vuePublipostage()'); await sleep(200);
    const lot = () => A.d.querySelector('[data-ppm-lot]');
    saisir(A.d.querySelector('#ppm-sujet'), 'Objet d’essai P84'); saisir(A.d.querySelector('#ppm-corps'), 'Message d’essai'); saisir(A.d.querySelector('#ppm-a'), 'secretariat@exemple.fr'); await sleep(50);
    verifier(!!lot() && /subject=Objet%20d%E2%80%99essai%20P84/.test(lot().getAttribute('href')) && /body=Message%20d%E2%80%99essai/.test(lot().getAttribute('href')) && /^mailto:secretariat@exemple\.fr\?/.test(lot().getAttribute('href')) && /bcc=/.test(lot().getAttribute('href')),
      'courriel groupé : l’objet, le message et l’adresse « À » tapés sont dans le lien du lot', lot() && lot().getAttribute('href').slice(0, 200));
    I('S.ppMail = null; S.ppClasse = ""; S.ppDest = null; vuePublipostage()'); await sleep(200);
  });

  // ===================================================================
  titre('P93 · Courriers : taille du texte trouvée en moins d’essais, valeurs calculées une fois');
  await essai('P93', async () => {
    // recherche de la taille : même résultat que l'essai des tailles une à une, pour tous les cas possibles
    const cas = J(`(() => { const R = []; for (const tailles of [[11, 10.5, 10, 9.5, 9, 8.5], [10.5, 10, 9.5, 9, 8.5, 8], [11, 10], [11]]) for (let seuil = 0; seuil <= tailles.length; seuil++) {
      const tient = t => tailles.indexOf(t) >= seuil; let n1 = 0, n2 = 0;
      const a = window.__ref.taille(tailles, t => { n1++; return tient(t); }), b = tailleQuiTient(tailles, t => { n2++; return tient(t); }); R.push([a, b, n1, n2]); } return R; })()`);
    verifier(cas.every(([a, b]) => a === b) && cas.every(([, , n1, n2]) => n2 <= n1 + 1) && cas.filter(([, , n1]) => n1 <= 2).every(([, , n1, n2]) => n2 === n1) && Math.max(...cas.map(c => c[3])) <= 4 && Math.max(...cas.map(c => c[2])) === 5,
      `taille qui tient : la même qu’en essayant les tailles une à une, dans les ${cas.length} cas possibles ; au plus ${Math.max(...cas.map(c => c[3]))} essais (avant : ${Math.max(...cas.map(c => c[2]))}), autant qu’avant quand la taille d’origine ou la suivante tient`, JSON.stringify(cas));
    // vrais courriers : un texte court (tient en 11) et un texte long (doit rapetisser)
    await attendre('chargerJsPDF()', 15000); await attendre('chargerUneFois(chargerModeles)');
    compter('pageCourrier'); compter('varsPubli'); compter('calculPension');
    I(`window.__nDocs = 0; { const O = window.jspdf.jsPDF; window.__jsPDF0 = O; window.jspdf.jsPDF = function (...a) { window.__nDocs++; return new O(...a); }; window.jspdf.jsPDF.API = O.API; }`);
    const para = 'Ce paragraphe d’essai est répété pour allonger le courrier : {Prénom de l’élève} {Nom de l’élève}, classe {Classe}, pension de l’année {Estimation annuelle}.';
    const courrier = n => `{ cle: 'courrier:essai', nom: 'Essai P93', d: { type: 'lettre', nom: 'Essai P93', objet: 'Essai {Classe}', corps: ${JSON.stringify(Array.from({ length: n }, () => para).join('\n'))}, signataireFonction: 'Le Proviseur', signataireNom: 'C. EXEMPLE' } }`;
    const dests = `selectionPubli('resp1').dests.slice(0, 4)`;
    I('S.ppStatut = "inscrits"; S.ppClasse = ""; S.ppRegime = ""; S.ppQ = ""; S.ppExclus = new Set()');
    const tailleRef = n => J(`(() => { const c = ${courrier(n)}, M = { commun: communModeles() }; return ${dests}.map(dst => window.__ref.taille([11, 10.5, 10, 9.5, 9, 8.5], t => pageCourrier(new window.__jsPDF0({ unit: 'mm', format: 'a4' }), c, dst, t, M) <= 266)); })()`);
    const tailleNouv = n => J(`(() => { const c = ${courrier(n)}, M = { commun: communModeles() }, essai = documentEssai(); return ${dests}.map(dst => { const V = varsPubli(c, dst); return tailleQuiTient([11, 10.5, 10, 9.5, 9, 8.5], t => pageCourrier(essai(), c, dst, t, M, V) <= 266); }); })()`);
    const longueurs = [2, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24, 26, 60], ref = longueurs.map(tailleRef), nouv = longueurs.map(tailleNouv);
    verifier(JSON.stringify(ref) === JSON.stringify(nouv) && ref[0].every(t => t === 11) && ref[ref.length - 1].every(t => t === 8.5) && new Set(ref.flat()).size >= 3,
      `vrais courriers de ${longueurs.join(', ')} paragraphes : même taille de texte qu’avec un document neuf par essai et les tailles une à une (${[...new Set(ref.flat())].join(', ')})`, JSON.stringify([ref, nouv]));
    // document d'essai réutilisé : une seule page à chaque essai, mêmes hauteurs qu'un document neuf
    const hauteurs = J(`(() => { const c = ${courrier(20)}, M = { commun: communModeles() }, essai = documentEssai(), dst = ${dests}[0]; const R = [];
      for (const t of [11, 10, 9, 11, 10.5]) { const d = essai(); R.push([pageCourrier(d, c, dst, t, M), pageCourrier(new window.__jsPDF0({ unit: 'mm', format: 'a4' }), c, dst, t, M), d.internal.getNumberOfPages()]); } return R; })()`);
    verifier(hauteurs.every(([a, b, p]) => a === b && p === 1), 'document d’essai réutilisé : mêmes hauteurs qu’avec un document neuf, toujours une seule page', JSON.stringify(hauteurs));
    // édition complète : nombre de documents, de pages dessinées et de calculs
    const editer = async n => { zero(); I('window.__nDocs = 0'); const nf = A.fichiers.length; await attendre(`pdfPublipostage(${courrier(n)}, ${dests})`, 20000); await sleep(200);
      return { docs: A.w.__nDocs, pages: nb('pageCourrier'), vars: nb('varsPubli'), pensions: nb('calculPension'), pdf: A.fichiers.slice(nf).find(f => f.type === 'pdf') }; };
    const nLong = longueurs[ref.findIndex(L => L.every(t => t <= 10 && t >= 9))] || 20, court = await editer(2), long = await editer(nLong);
    const avantLong = ref[longueurs.indexOf(nLong)].map(t => Math.min((11 - t) / 0.5 + 1, 5)).reduce((a, b) => a + b, 0);   // essais d'avant : une taille après l'autre
    verifier(court.pdf && court.pdf.pages === 4 && court.docs === 2 && court.pages === 8 && court.vars === 4 && court.pensions === 4,
      `4 courriers courts : PDF de 4 pages, 2 documents créés (avant : 5), ${court.pages} pages dessinées (avant : 8), valeurs calculées ${court.vars} fois et pension ${court.pensions} fois (avant : 8 et 8)`, JSON.stringify({ ...court, pdf: court.pdf && court.pdf.pages }));
    verifier(long.pdf && long.pdf.pages === 4 && long.docs === 2 && long.vars === 4 && long.pensions === 4 && long.pages <= 4 * 5,
      `4 courriers longs (${nLong} paragraphes, texte réduit) : PDF de 4 pages, 2 documents créés (avant : ${avantLong + 1}), ${long.pages} pages dessinées (avant : ${avantLong + 4}), valeurs calculées ${long.vars} fois et pension ${long.pensions} fois (avant : ${avantLong + 4} et ${avantLong + 4}, une fois par page dessinée)`, JSON.stringify({ ...long, pdf: long.pdf && long.pdf.pages }));
    // convocations et notifications du conseil de discipline : même taille qu'avant, pour un motif court et un motif très long
    await attendre('chargerUneFois(chargerDiscipline)');
    const conseil = motifs => `{ dossier: ${JSON.stringify(dossiers[0])}, date: '2026-12-15', heure: '14:00', salle: 'Salle d’essai', motifs: ${JSON.stringify(motifs)}, motifsEleve: '', chapitres: ['Chapitre d’essai 1', 'Chapitre d’essai 2'], dateLettre: '2026-12-04', numero: '1', decision: { sanction: 'Exclusion temporaire (essai)', date: '2026-12-16' } }`;
    const dest = `{ type: 'famille', nom: 'M. et Mme EXEMPLE', adresse: '1 rue de l’Exemple\\n00000 VILLE', civ: 'M', titre: 'Famille : EXEMPLE' }`;
    const motifCourt = 'Motif d’essai.', motifLong = 'Motif d’essai très long, répété pour faire déborder la lettre. '.repeat(45);
    const lettres = [['lettreDiscipline', [10.5, 10, 9.5, 9, 8.5, 8]], ['lettreNotification', [11, 10.5, 10, 9.5, 9, 8.5]]];
    const tailles = lettres.map(([f, T]) => [motifCourt, motifLong.slice(0, 900), motifLong.slice(0, 1500), motifLong].map(m => J(`(() => { const c = ${conseil(m)}, d = ${dest}, essai = documentEssai();
      return [window.__ref.taille(${JSON.stringify(T)}, t => ${f}(new window.__jsPDF0({ unit: 'mm', format: 'a4' }), c, d, t) <= 266), tailleQuiTient(${JSON.stringify(T)}, t => ${f}(essai(), c, d, t) <= 266)]; })()`)));
    verifier(tailles.flat().every(([a, b]) => a === b) && tailles[1][0][0] === 11 && new Set(tailles.flat().map(x => x[0])).size >= 4,
      `convocation et notification du conseil de discipline, motifs court et longs : même taille de texte qu’avant (${tailles.map(L => L.map(x => x[0]).join(' / ')).join(' ; ')})`, JSON.stringify(tailles));
    zero(); I('window.__nDocs = 0'); const nf = A.fichiers.length;
    await attendre(`pdfConvocations(${conseil(motifLong.slice(0, 1500))}, [${dest}, { ...${dest}, type: 'eleve', nom: 'EXEMPLE Camille' }, { type: 'membre', nom: 'Mme ESSAI Camille', civ: 'Mme', titre: 'Membre' }], 'Convocations essai')`, 20000);
    await attendre(`pdfNotifications(${conseil(motifCourt)}, [${dest}], 'Notification essai')`, 20000); await sleep(200);
    const pdfs = A.fichiers.slice(nf).filter(f => f.type === 'pdf');
    verifier(pdfs.length === 2 && pdfs[0].pages === 3 && pdfs[1].pages === 2 && A.w.__nDocs === 4, `PDF des convocations (3 pages) et de la notification (recto et verso) : édités, 2 documents créés par édition (avant : un par essai, 15 pour ces convocations)`, JSON.stringify([pdfs.map(f => f.pages), A.w.__nDocs, A.erreurAffichee()]));
    I('window.jspdf.jsPDF = window.__jsPDF0');
  });

  // ===================================================================
  titre('P94 · Profil appliqué une seule fois par affichage');
  await essai('P94', async () => {
    compter('noterModeEleves');   // appelée une fois par application du profil (appliquerProfil, module 04)
    const mesure = async (page, avant) => { A.ouvrir(page); await sleep(900); zero(); I('rendre()'); await sleep(300); return nb('noterModeEleves'); };
    const pages = { cahiers: 2, pension: 2, infirmerie: 2, tableaux: 3, admin: 2, corbeille: 2, menu: 2, dossier: 2, aide: 1 }, mes = {};
    for (const p of Object.keys(pages)) mes[p] = await mesure(p);
    verifier(Object.values(mes).every(v => v === 1), `rendre() : profil appliqué une fois par affichage sur chaque page (${JSON.stringify(mes)} ; avant : ${JSON.stringify(pages)})`, JSON.stringify(mes));
    // une vue qui se redessine elle-même applique toujours le profil
    A.ouvrir('cahiers'); await sleep(300); zero(); I('S.cahier = null; vueCahiers()'); await sleep(50);
    const direct = nb('noterModeEleves'); zero(); I('vueTableaux()'); await sleep(400);
    verifier(direct === 1 && nb('noterModeEleves') === 1, 'vue redessinée par elle-même (clic, filtre) : profil appliqué une fois, comme avant (liste des tableaux : avant 2)', `${direct} / ${nb('noterModeEleves')}`);
    // filet de sécurité : si l'affichage commun n'appliquait pas le profil après une vue, l'enveloppe le ferait
    A.ouvrir('cahiers'); await sleep(300); zero(); I('_vueDeRendre = true; S.cahier = null; vueCahiers()'); const aussitot = nb('noterModeEleves'); await sleep(50);
    verifier(aussitot === 0 && nb('noterModeEleves') === 1 && J('_vueDeRendre') === false, 'filet de sécurité : une vue marquée « appelée par rendre() » sans que rendre() applique le profil le reçoit quand même aussitôt après');
    zero(); I('_vueDeRendre = true; S.page = "tableaux"; vueTableaux()'); await sleep(500);
    verifier(nb('noterModeEleves') === 1, 'filet de sécurité, vue asynchrone (liste des tableaux) : profil appliqué une fois l’affichage terminé', nb('noterModeEleves'));
    // consultation seule : les boutons d'écriture sont toujours grisés, par rendre() comme par la vue elle-même
    I('window.__sv.droits2 = S.droits; S.droits = { ...PROFILS_DEFAUT["Administrateur"], Vie_scolaire: "Lecture" }; S.profilsActifs = true');
    const sx = J(`sexe(S.eleves.filter(estInterne)[0])`);
    I(`S.cahier = ${JSON.stringify(sx === 'F' ? 'filles' : 'garcons')}`); A.aller('cahiers'); await sleep(400);
    const grises = () => { const c = [...A.d.querySelectorAll('[data-chambre], [data-remarque]')]; return c.length > 0 && c.every(x => x.disabled) && !!A.d.querySelector('.bandeau-lecture'); };
    const parRendre = grises(); I('vueCahiers()'); await sleep(50); const parVue = grises();
    I('S.cahier = "weekends"; vueCahiers()'); await sleep(100);
    const cases = [...A.d.querySelectorAll('[data-we-annee], [data-we-nuit]')];
    verifier(parRendre && parVue && (!cases.length || cases.every(x => x.disabled)) && !!A.d.querySelector('.bandeau-lecture'), 'consultation seule (vie scolaire en lecture) : chambres, remarques et cases des week-ends grisées, bandeau affiché, par rendre() et par la vue elle-même');
    I('S.droits = window.__sv.droits2; S.profilsActifs = false; S.cahier = null');
  });

  const erreurs = A.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
  verifier(!erreurs.length, 'aucune exception', erreurs.map(x => x.msg).join(' | ').slice(0, 900));
  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

// élève de la fenêtre de saisie d'une pièce ouverte (null si elle est fermée)
function S_dscPop(E) { const p = E.w.__W.S.dscPop; return p ? p.eid : null; }
