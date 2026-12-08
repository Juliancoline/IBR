// Banc « rapidité », couloir C (docs/PROPOSITIONS.md) : P78, P79, P92, P94, et les parties de P76 (recherche des tiers), P82 et P89 (état d'avant
// d'un enregistrement, tables relues après « ↶ Annuler ») des modules 02, 04, 17, 20, 28 et 30.
// Aucun changement visible n'est attendu : chaque écran accéléré est comparé à ce que donnait le calcul d'avant (recopié ici, « __ref », ou refait
// sans rien garder en mémoire), puis les lectures de Grist (fetchTable), les calculs et les passages de la surveillance de la page sont comptés.
// Les nombres « avant » cités dans les libellés ont été relevés avec ce même fichier sur la version d'avant (alpha 0.73.8, commit ef2659a) :
//   T35_JS=<chemin de l'ancien dist/widget_eleves_JS.js> node banc/t35_rapidite_c.js   (les vérifications de mesure échouent alors, c'est attendu)
// Aucune donnée réelle : les notes, adresses et libellés d'essai sont inventés ici ; les dossiers sont pris au hasard dans les données du banc.
const { creer, sleep } = require('./banc.js');
const fichiers = require('./fichiers.js');
const html = fichiers.html, js = process.env.T35_JS ? require('fs').readFileSync(process.env.T35_JS, 'utf8') : fichiers.js;
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 700) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const D = Number(process.env.DELAI) || 600;   // attente après l'ouverture d'une page qui lit ses tables
const essai = async (nom, fn) => { try { await fn(); } catch (e) { verifier(false, `${nom} : le scénario va au bout`, e && e.stack || e); } };
// Outils d'un environnement : I (code exécuté dans le widget), J (sa valeur), lectures par table, promesse attendue, compteurs, lectures « en même temps »
const outils = E => {
  const I = s => E.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`) ?? 'null');
  const lus = t => E.appels.parTable['lire:' + t] || 0;
  const photo = () => ({ ...E.appels.parTable }), depuis = p => Object.fromEntries(Object.keys(E.appels.parTable).filter(k => k.startsWith('lire:') && E.appels.parTable[k] !== (p[k] || 0)).map(k => [k.slice(5), E.appels.parTable[k] - (p[k] || 0)]));
  const attendre = async (code, max = 8000) => { I(`window.__fini = false; window.__err = null; Promise.resolve().then(() => ${code}).then(() => { window.__fini = true; }, e => { window.__err = String(e && e.message || e); window.__fini = true; })`);
    for (let t = 0; t < max && !E.w.__fini; t += 20) await sleep(20); await sleep(20); return E.w.__err; };
  I('window.__c = {}');
  // compteur d'appels posé sur une fonction du widget (déclarée par « function ») ; sans effet si elle n'existe pas dans cette version
  const compter = nom => I(`if (typeof ${nom} === 'function' && !(${JSON.stringify(nom)} in window.__c)) { const o = ${nom}; window.__c[${JSON.stringify(nom)}] = 0; ${nom} = function (...a) { window.__c[${JSON.stringify(nom)}]++; return o.apply(this, a); }; }`);
  const zero = () => I('Object.keys(window.__c).forEach(k => { window.__c[k] = 0; })'), nb = nom => E.w.__c[nom];
  // lectures en cours au même instant : 1 quand les tables sont lues l'une après l'autre
  const vol = { n: 0, max: 0 }, lire0 = E.w.grist.docApi.fetchTable;
  E.w.grist.docApi.fetchTable = function (t) { vol.n++; vol.max = Math.max(vol.max, vol.n); const fin = () => { vol.n--; }; return lire0.call(this, t).then(r => { fin(); return r; }, e => { fin(); throw e; }); };
  const clic = async (sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
  const saisir = (el, v, type = 'input') => { if (!el) throw new Error('champ introuvable'); el.value = v; el.dispatchEvent(new E.w.Event(type, { bubbles: true })); };
  return { I, J, lus, photo, depuis, attendre, compter, zero, nb, vol, clic, saisir };
};

(async () => {
  // ----- Document installé (tables du widget créées), puis quelques lignes inventées dans les tables que les pages allégées ne lisent plus -----
  const A0 = creer({ js, html }); await A0.demarrer(); await sleep(700);
  A0.ouvrir('admin'); await sleep(200); A0.d.querySelector('#adm-installer').click(); await sleep(1800);
  { const { I, J, attendre } = outils(A0);
    I('clearInterval(S._minuteurNotes)');
    const ds = J('S.eleves.filter(estInscrit).slice(0, 6).map(e => String(e[COL.dossier]))');
    const err = await attendre(`(async () => { await assurerTableVieScolaire(); await assurerTablesCandInf(); await assurerTablesV48();
      await appliquerActions([['AddRecord', T_VSC, null, { Dossier: ${JSON.stringify(ds[0])}, Chambre: 'CH 901', Remarque: 'remarque inventée' }],
        ['AddRecord', T_CAND, null, { Type: 'MAP', Dossier: ${JSON.stringify(ds[1])}, Statut: 'Recruté' }],   // P97 (alpha 0.73.13) : plus de colonne « Resp » dans un document neuf (elle restait vide)
        ['AddRecord', T_INF, null, { Dossier: ${JSON.stringify(ds[2])}, Texte: 'note inventée', Particulier: 'Oui' }],
        ['AddRecord', T_SANTE, null, { Dossier: ${JSON.stringify(ds[3])}, Donnees: JSON.stringify({ allergies: 'allergie inventée' }) }]], { sansAnnulation: true, sansCorbeille: true });
      // journal des consultations : 205 lignes inventées, une par seconde ; les plus récentes sont 4 « bancaires » puis 3 « familiales »
      const n = 205, don = i => (i >= n - 4 ? 'bancaires' : i >= n - 7 ? 'familiales' : 'médicales'), t0 = Math.floor(Date.now() / 1000) - 1000;
      await appliquerActions([['BulkAddRecord', T_JACC, Array.from({ length: n }, () => null), { Le: Array.from({ length: n }, (_, i) => t0 + i), Dossier: Array.from({ length: n }, (_, i) => 'essai-' + i), Eleve: Array.from({ length: n }, (_, i) => 'ESSAI Élève ' + i),
        Donnees: Array.from({ length: n }, (_, i) => don(i)), Contexte: Array.from({ length: n }, () => 'banc t35') }]], { sansAnnulation: true, sansCorbeille: true }); })()`);
    verifier(!err, 'préparation : tables installées, lignes d’essai écrites', err); }

  // ===================================================================
  titre('P78 · Pages qui ne chargent plus ce qu’elles ne lisent pas');
  await essai('P78', async () => {
    const E = creer({ js, html, db: A0.db, formules: A0.formules }); E.w.SANS_PRECHARGEMENT = true; await E.demarrer(); await sleep(900);
    const { I, J, lus, photo, depuis, attendre } = outils(E); I('clearInterval(S._minuteurNotes)');
    const T = J('({ vsc: T_VSC, cand: T_CAND, inf: T_INF, sante: T_SANTE })');
    // chaque page est ouverte comme pour la première fois (rien de chargé), puis comparée à elle-même une fois tout chargé comme avant
    const ouvrirSeule = async p => { I('_faits.clear(); S.vsco = new Map(); S.cand = new Map(); S.carnet = []; S.santeMaj = new Map(); S.santeLignes = new Map(); S.service = null'); E.ouvrir('menu'); await sleep(150);
      const p0 = photo(); E.ouvrir(p); await sleep(D); const lues = depuis(p0), vue = E.d.querySelector('#vue').innerHTML;
      await attendre('Promise.all([chargerVieScolaire(), chargerCandidatures()])'); I('rendre()'); await sleep(200);
      return { lues, meme: E.d.querySelector('#vue').innerHTML === vue, h1: E.T('h1'), tout: J('[S.vsco.size, S.cand.size, S.carnet.length, S.santeMaj.size]') }; };
    const aut = await ouvrirSeule('autorisations'), opt = await ouvrirSeule('options'), map = await ouvrirSeule('map'), ele = await ouvrirSeule('elections');
    verifier(aut.tout.join() === '1,1,1,1', 'les quatre tables d’essai contiennent une ligne chacune (vie scolaire, candidatures, carnet, fiches santé)', aut.tout.join());
    verifier(!aut.lues[T.vsc] && /autorisations/i.test(aut.h1) && aut.meme, '« Autorisations » : la table de la vie scolaire n’est plus lue à l’ouverture (avant : 1 lecture) ; même page une fois la table chargée', JSON.stringify(aut.lues));
    verifier(!Object.keys(opt.lues).length && opt.h1 === 'Options' && opt.meme, '« Options » : aucune table lue à l’ouverture (avant : la vie scolaire) ; même page une fois la table chargée', JSON.stringify(opt.lues));
    verifier(map.lues[T.cand] === 1 && !map.lues[T.inf] && !map.lues[T.sante] && map.meme, 'maîtres au pair : seule la table des candidatures est lue (avant : candidatures, carnet de l’infirmerie et fiches santé) ; même page', JSON.stringify(map.lues));
    verifier(!ele.lues[T.cand] && !ele.lues[T.inf] && !ele.lues[T.sante] && /Candidatures des parents/.test(ele.h1) && ele.meme, 'candidatures des parents : ni candidatures, ni carnet, ni fiches santé (avant : les trois) ; même page', JSON.stringify(ele.lues));
    // la page suivante charge bien ce qui lui manque : l'infirmerie après les maîtres au pair
    I('_faits.clear(); S.carnet = []; S.santeMaj = new Map(); S.service = null'); E.ouvrir('map'); await sleep(400);
    const avantInf = J('[S.carnet.length, S.santeMaj.size]').join(), c0 = lus(T.cand); E.ouvrir('infirmerie'); await sleep(D);
    verifier(avantInf === '0,0' && J('[S.carnet.length, S.santeMaj.size]').join() === '1,1' && J('S.cand.size') === 1 && lus(T.cand) === c0, 'l’infirmerie, ouverte après les maîtres au pair, lit son carnet et ses fiches santé, sans relire les candidatures', `${avantInf} puis ${J('[S.carnet.length, S.santeMaj.size]').join()} · candidatures relues ${lus(T.cand) - c0} fois`);
    // tous les chapitres chargés ensemble (préchargement) : chaque table une seule fois, comme avant
    I('_faits.clear()'); let p1 = photo(); await attendre('Promise.all(Object.keys(PAGE_CHARGE).map(chargerChapitre))'); const tout = depuis(p1);
    verifier(tout[T.cand] === 1 && tout[T.inf] === 1 && tout[T.sante] === 1 && tout[T.vsc] === 1, 'tous les chapitres chargés ensemble : candidatures, carnet, fiches santé et vie scolaire lus une seule fois chacun, comme avant', JSON.stringify([tout[T.cand], tout[T.inf], tout[T.sante], tout[T.vsc]]));
    // la lecture des trois tables à la suite (chargerCandidatures), faite une fois, vaut pour les pages qui citent les deux lectures séparées
    I('_faits.clear()'); await attendre('Promise.all([chargerCandidatures, chargerVieScolaire, chargerDossierScolaire].map(chargerUneFois))'); p1 = photo();
    const prets = J('[chapitrePret("infirmerie"), chapitrePret("map"), chapitrePret("examens"), chapitrePret("eleves")]').join(); E.ouvrir('infirmerie'); await sleep(200);
    verifier(prets === 'true,true,true,false' && !Object.keys(depuis(p1)).length && /Infirmerie|Santé/i.test(E.T('#vue')), 'candidatures et infirmerie déjà lues à la suite : les pages qui en dépendent s’ouvrent sans rien relire', `${prets} · ${JSON.stringify(depuis(p1))}`);
    // la fiche d'un élève, ouverte depuis « Autorisations », lit la vie scolaire (chambre affichée)
    I('_faits.clear(); S.vsco = new Map()'); E.ouvrir('autorisations'); await sleep(400);
    const idCh = J(`(S.eleves.find(e => String(e[COL.dossier]) === ${JSON.stringify(String(A0.db[T.vsc].Dossier[0]))}) || {}).id`), vide0 = J('S.vsco.size');
    I(`ouvrirFiche(${idCh}, 'vie')`); await sleep(D + 100);
    verifier(vide0 === 0 && J('S.vsco.size') === 1 && /CH 901/.test(E.T('#vue')), 'la fiche d’un élève ouverte depuis « Autorisations » charge la vie scolaire : sa chambre s’affiche', `${vide0} puis ${J('S.vsco.size')}`);
    const erreurs = E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
    verifier(!erreurs.length, 'aucune exception (P78)', erreurs.map(x => x.msg).join(' | ').slice(0, 600));
    E.fermer();
  });

  // ----- Environnement principal -----
  const A = creer({ js, html, db: A0.db, formules: A0.formules }); await A.demarrer(); await sleep(1500);
  const { I, J, lus, photo, depuis, attendre, compter, zero, nb, vol, clic, saisir } = outils(A);
  I('clearInterval(S._minuteurNotes)');
  const TN = J('({ res: "_grist_ACLResources", reg: "_grist_ACLRules", jacc: T_JACC, pgen: T_PGEN, inf: T_INF, sante: T_SANTE, cand: T_CAND, dec: T_DEC, cor: T_COR, jou: T_JOU, hors: T_HORS, corb: T_CORB, int: T_INT })');
  const regles = p => (depuis(p)[TN.res] || 0) + (depuis(p)[TN.reg] || 0);

  // ===================================================================
  titre('P79 · Administration : règles de Grist lues une fois, et seulement dans les onglets qui s’en servent');
  await essai('P79 règles', async () => {
    A.ouvrir('admin'); await sleep(700);
    const mes = {};
    for (const o of ['classes', 'utilisateurs', 'profils', 'annee', 'regimes', 'synchro', 'donnees', 'installation', 'regles', 'demarrage']) { const p0 = photo(); I(`S.adminOnglet = ${JSON.stringify(o)}; vueAdmin()`); await sleep(900); mes[o] = regles(p0); }
    verifier(['classes', 'utilisateurs', 'profils', 'annee', 'regimes', 'synchro', 'donnees'].every(o => mes[o] === 0), 'onglets Classes, Utilisateurs, Profils, Année, Régimes, Synchronisation, Données : aucune lecture des règles (avant : 2 par affichage)', JSON.stringify(mes));
    verifier(mes.installation === 2 && mes.regles === 2 && mes.demarrage === 2, 'onglets Installation, Règles Grist et Liste de mise en place : chaque table des règles lue une fois (avant : 2, 4 et 4 lectures)', JSON.stringify(mes));
    // un clic sur ↓ dans la liste des classes
    I('S.adminOnglet = "classes"; vueAdmin()'); await sleep(700);
    const bas = A.d.querySelector('[data-cl-descendre]'), ordre = () => J('(S.classesBrouillon || []).slice(0, 2).map(c => c.nom)').join(' | ');
    if (bas) { const o0 = ordre(), p0 = photo(); bas.click(); await sleep(600);
      verifier(regles(p0) === 0 && ordre() !== o0 && !!A.d.querySelector('[data-cl-descendre]'), 'clic sur ↓ dans les classes : l’ordre change, aucune lecture des règles (avant : 2)', `${regles(p0)} · ${o0} → ${ordre()}`); I('S.classesBrouillon = null'); }
    else verifier(false, 'la liste des classes a un bouton ↓');
    // même état des règles et même vérification avec la lecture partagée qu'avec chacune la sienne
    const err = await attendre(`(async () => { const propre = [await etatRegles(), await verifierRegles()], lu = lireTablesRegles(), partage = [await etatRegles(lu), await verifierRegles(lu)];
      const refus = Promise.reject(new Error('Blocked by table read access rules')); refus.catch(() => {});
      const f = x => JSON.stringify(x, (k, v) => (v instanceof Set ? [...v].sort() : v));
      window.__r = { memes: f(propre) === f(partage), lisible: propre[1].lisible, blocs: (propre[1].blocs || []).length, refuse: [(await etatRegles(refus)).lisible, (await verifierRegles(refus)).lisible, (await lireRegles(refus)).lisible],
        autre: [(await etatRegles('texte')).lisible, (await lireRegles(42)).lisible] }; })()`);
    const r = A.w.__r || {};
    verifier(!err && r.memes && r.lisible && r.blocs > 10, 'état des règles et vérification identiques, que la lecture soit partagée ou propre à chacune', err || JSON.stringify(r));
    verifier(!err && (r.refuse || []).join() === 'false,false,false' && (r.autre || []).join() === 'true,true', 'lecture refusée par Grist : « non lisible », sans erreur ; un paramètre qui n’est pas une lecture est ignoré (les tables sont lues)', err || JSON.stringify(r));
    // onglet « Règles Grist » : même contenu que la vérification seule
    I('S.adminOnglet = "regles"; vueAdmin()'); await sleep(900);
    verifier(A.d.querySelectorAll('section.regle').length > 10 && /propriété d’utilisateur « Acces »/.test(A.T('#vue')), 'onglet « Règles Grist » : état de la propriété « Acces » et blocs de règles affichés');
  });

  titre('P79 · « Mon accès » : tables lues en même temps');
  await essai('P79 accès', async () => {
    I('S.adminOnglet = null'); vol.max = 0; const p0 = photo(); A.ouvrir('acces'); await sleep(1200);
    const lignes = [...A.d.querySelectorAll('#vue table')].pop().tBodies[0].rows, noms = [...lignes].map(r => r.cells[0].textContent.trim());
    const attendus = J(`[tableDS(), tableDS('dossiers'), T_COR, T_HORS, T_JOU, 'Fregata_import', T_DEC, 'Pension_parametres', T_AJU, T_INT, T_VER, T_AVO, T_VSC, T_PVS, T_PTMP, T_WE, T_CAND, T_TAB, T_VAL, T_DMEM, T_DCON, T_PSEC, T_INF, T_SANTE, T_PGEN, T_MOD, T_DSC, T_USR, T_DRT, T_CNX, T_CORB, T_JACC, T_NOTES]`);
    const comptes = [...lignes].every(r => { const t = r.cells[0].textContent.trim(), n = A.db[t] ? A.db[t].id.length : null; return n === null ? /absente|masquée/.test(r.cells[2].textContent) : r.cells[2].textContent.trim() === 'lisible' && r.cells[4].textContent.trim() === `${n} ligne(s)`; });
    verifier(noms.join() === attendus.join() && comptes, 'même tableau qu’avant : les 33 tables dans le même ordre, chacune avec son résultat et son nombre de lignes', noms.join().slice(0, 300));
    verifier(vol.max >= 20, `les tables sont demandées en même temps : jusqu’à ${vol.max} lectures en cours au même instant (avant : 1, une table après l’autre)`, vol.max);
    verifier(attendus.every(t => !A.db[t] || (depuis(p0)[t] || 0) >= 1) && /Les droits constatés correspondent au profil|ne se comportent pas comme prévu/.test(A.T('#vue')), 'chaque table présente est bien lue, la conclusion est affichée');
  });

  titre('P79 · Données et RGPD : lectures en même temps, filtre du journal sans relecture');
  await essai('P79 données', async () => {
    I('S.consultFiltre = ""; S.adminOnglet = "donnees"'); vol.max = 0; let p0 = photo(); A.ouvrir('admin'); await sleep(1200);
    const lues = depuis(p0), lignesJ = () => [...A.d.querySelectorAll('#jc-liste tbody tr')], nbPurges = () => [...A.d.querySelectorAll('#vue table.sans-tri tbody tr')].map(r => r.cells[1].textContent.trim()).join();
    const purges0 = nbPurges();
    verifier(Object.values(lues).every(n => n === 1) && lues[TN.jacc] === 1 && !lues[TN.res] && Object.keys(lues).length >= 14, 'affichage de l’onglet : chaque table lue une seule fois, sans les règles de Grist', JSON.stringify(lues));
    verifier(vol.max >= 10, `lectures de l’onglet en même temps : jusqu’à ${vol.max} en cours au même instant (avant : 1)`, vol.max);
    verifier(lignesJ().length === 200 && lignesJ()[0].cells[2].textContent === 'ESSAI Élève 204' && lignesJ()[199].cells[2].textContent === 'ESSAI Élève 5' && /200 dernières lignes affichées sur 205/.test(A.T('#jc-reste')) && /Journal des consultations \(205\)/.test(A.T('#vue')), 'journal des consultations : 205 lignes d’essai, les 200 dernières affichées, la plus récente en tête');
    // une purge en attente de confirmation, puis le filtre
    const bPurge = A.d.querySelector('[data-purger]'); if (bPurge) { bPurge.click(); await sleep(100); }
    const f = A.d.querySelector('#jc-filtre'); p0 = photo(); const n0 = A.appels.fetchTable;
    saisir(f, 'bancaires', 'change'); await sleep(500);
    const banc = lignesJ();
    verifier(A.appels.fetchTable === n0 && banc.length === 4 && banc.every(r => r.cells[3].textContent === 'bancaires') && !A.d.querySelector('#jc-reste') && J('S.consultFiltre') === 'bancaires',
      'filtre « bancaires » : 4 lignes, aucune table relue (avant : 19 lectures, tout l’onglet refait)', `${A.appels.fetchTable - n0} lectures · ${banc.length} lignes · ${JSON.stringify(depuis(p0))}`);
    verifier(A.d.querySelector('#jc-filtre') === f && f.value === 'bancaires' && nbPurges() === purges0 && /Journal des consultations \(205\)/.test(A.T('#vue')), 'le reste de l’onglet n’a pas bougé : même liste déroulante, mêmes nombres à purger, même total');
    verifier(!bPurge || (!A.d.querySelector('.purge-conf') && bPurge.textContent === 'Purger'), 'une confirmation de purge en attente est refermée par le changement de filtre, comme avant');
    await sleep(50);
    verifier(!!A.d.querySelector('#jc-liste table.triable'), 'le tableau refait se trie encore d’un clic sur ses colonnes');
    saisir(f, 'familiales', 'change'); await sleep(300); const fam = lignesJ().length;
    saisir(f, '', 'change'); await sleep(400);
    verifier(fam === 3 && lignesJ().length === 200 && /sur 205/.test(A.T('#jc-reste')) && A.appels.fetchTable === n0 && A.d.querySelectorAll('#jc-liste').length === 1 && A.d.querySelectorAll('#jc-reste').length === 1, '« familiales » : 3 lignes ; retour à « Toutes les données » : 200 lignes et la mention des 205, toujours sans relecture', `${fam} · ${lignesJ().length}`);
    // tri mémorisé : il est reposé sur le tableau refait
    const th = A.d.querySelector('#jc-liste thead th:nth-child(4)'); th.click(); await sleep(100);
    const premier = () => lignesJ()[0].cells[3].textContent; const triAvant = premier();
    saisir(f, '', 'change'); await sleep(300);
    verifier(triAvant === 'bancaires' && premier() === 'bancaires' && A.d.querySelector('#jc-liste thead th:nth-child(4)').getAttribute('aria-sort') === 'ascending', 'tri sur « Données » gardé après un changement de filtre', `${triAvant} / ${premier()}`);
    I('S.tris = {}');
    // l'onglet affiché de nouveau relit tout (rien n'est gardé d'un affichage à l'autre)
    p0 = photo(); I('vueAdmin()'); await sleep(1000);
    verifier(depuis(p0)[TN.jacc] === 1 && J('typeof _journalConsult === "undefined" || _journalConsult === null'), 'onglet affiché de nouveau : le journal est relu ; rien n’est gardé en dehors de l’affichage en cours', JSON.stringify(depuis(p0)[TN.jacc]));
    // profil qui ne lit pas le journal : pas de tableau, pas de lignes gardées
    I('window.__lire = grist.docApi.fetchTable; grist.docApi.fetchTable = function (t) { return t === T_JACC ? Promise.reject(new Error("Blocked by table read access rules")) : window.__lire.call(this, t); }');
    I('vueAdmin()'); await sleep(1000);
    verifier(!A.d.querySelector('#jc-liste') && !A.d.querySelector('#jc-filtre') && /Journal non installé ou non lisible/.test(A.T('#vue')) && J('typeof _journalConsult === "undefined" || _journalConsult === null'), 'journal refusé par Grist : « non lisible », aucune ligne affichée ni gardée');
    I('grist.docApi.fetchTable = window.__lire');
    // aperçu d'une restauration : tables comptées en même temps
    I(`vueAdmin()`); await sleep(900);
    I(`S._restauration = verifierSauvegarde({ format: 'gestion-eleves-sauvegarde', le: new Date().toISOString(), tables: { [T_JACC]: { id: [1, 2] }, [T_INF]: { id: [] }, [T_SANTE]: { id: [1] }, [T_CAND]: { id: [1] }, [T_VSC]: { id: [1] }, Table_inconnue: { id: [1] } } })`);
    vol.max = 0; p0 = photo(); const errA = await attendre('apercuRestauration()');
    const ap = [...A.d.querySelectorAll('#sv-apercu tbody tr')].map(r => `${r.cells[1].textContent}:${r.cells[2].textContent}:${r.cells[3].textContent.replace(/\s+/g, ' ').trim()}`);
    verifier(!errA && ap.length === 5 && ap[0] === `${TN.jacc}:2:205 (203 lignes de moins après restauration)` && ap[1] === `${TN.inf}:0:1` && ap[2] === `${TN.sante}:1:1`, 'aperçu d’une restauration : mêmes tables, mêmes nombres, même alerte de volume', errA || ap.join(' | '));
    verifier(vol.max >= 4 && Object.values(depuis(p0)).every(n => n === 1), `aperçu : les tables sont comptées en même temps (jusqu’à ${vol.max} lectures en cours ; avant : 1)`, vol.max);
    I('S._restauration = null'); const ab = A.d.querySelector('#sv-abandon'); if (ab) ab.click();
  });

  // ===================================================================
  titre('P89 · État d’avant d’un enregistrement : lu dans Grist, mais pas pour rien ni deux fois');
  await essai('P89', async () => {
    A.ouvrir('menu'); await sleep(300);
    const t = TN.pgen, ligneDe = cle => { const i = A.db[t].Cle.indexOf(cle); return i < 0 ? null : { id: A.db[t].id[i], Valeur: A.db[t].Valeur[i] }; };
    await attendre(`appliquerActions([['AddRecord', T_PGEN, null, { Cle: 'essai_t35', Valeur: 'un' }]], { sansAnnulation: true, sansCorbeille: true })`);
    const id = ligneDe('essai_t35').id;
    // 1. modification sans annulation : rien à lire
    let n = lus(t); await attendre(`appliquerActions([['UpdateRecord', T_PGEN, ${id}, { Valeur: 'deux' }]], { sansAnnulation: true })`);
    verifier(lus(t) - n === 0 && ligneDe('essai_t35').Valeur === 'deux', 'modification sans « Annuler » (notes entre services…) : la table n’est plus lue avant (avant : 1 lecture entière)', lus(t) - n);
    // 2. modification annulable : état d'avant lu dans Grist, annulation juste
    n = lus(t); const nAnn = J('S.annulations.length'); await attendre(`appliquerActions([['UpdateRecord', T_PGEN, ${id}, { Valeur: 'trois' }]])`);
    const luAnnulable = lus(t) - n; await attendre('annulerDerniere()'); await sleep(200);
    verifier(luAnnulable === 1 && ligneDe('essai_t35').Valeur === 'deux' && J('S.annulations.length') === nAnn, 'modification annulable : état d’avant lu une fois dans Grist, « ↶ Annuler » remet la valeur d’avant', `${luAnnulable} · ${ligneDe('essai_t35').Valeur}`);
    // 3. lecture transmise par l'appelant : pas de seconde lecture, même annulation
    n = lus(t); await attendre(`(async () => { const lue = await grist.docApi.fetchTable(T_PGEN); await appliquerActions([['UpdateRecord', T_PGEN, ${id}, { Valeur: 'quatre' }]], { avant: { [T_PGEN]: lue } }); })()`);
    const luTransmis = lus(t) - n; await attendre('annulerDerniere()'); await sleep(200);
    verifier(luTransmis === 1 && ligneDe('essai_t35').Valeur === 'deux', 'table lue à l’instant par l’appelant et transmise : pas de seconde lecture (1 au lieu de 2), « ↶ Annuler » remet la valeur d’avant', `${luTransmis} · ${ligneDe('essai_t35').Valeur}`);
    // 4. ce qui est transmis n'a pas la forme d'une table lue : ignoré, la table est lue
    n = lus(t); await attendre(`appliquerActions([['UpdateRecord', T_PGEN, ${id}, { Valeur: 'cinq' }]], { avant: { [T_PGEN]: [{ id: ${id}, Valeur: 'faux' }], autre: 3 } })`);
    const luForme = lus(t) - n; await attendre('annulerDerniere()'); await sleep(200);
    verifier(luForme === 1 && ligneDe('essai_t35').Valeur === 'deux', 'état d’avant transmis sous une autre forme (liste de lignes) : ignoré, la table est lue dans Grist', `${luForme} · ${ligneDe('essai_t35').Valeur}`);
    // 5. paramEcrire sans ligne connue : une lecture au lieu de deux, annulation juste
    n = lus(t); await attendre(`paramEcrire('sauvegarde', 'essai A', null)`); const luCreation = lus(t) - n;
    n = lus(t); await attendre(`paramEcrire('sauvegarde', 'essai B', null)`); const luModif = lus(t) - n;
    await attendre('annulerDerniere()'); await sleep(200);
    verifier(luCreation === 1 && luModif === 1 && ligneDe('sauvegarde').Valeur === 'essai A', 'réglage enregistré sans ligne connue : la table est lue une fois (avant : 2), « ↶ Annuler » remet l’ancien réglage', `${luCreation}, ${luModif} · ${(ligneDe('sauvegarde') || {}).Valeur}`);
    // réglage enregistré avec une ligne venue de la mémoire : l'état d'avant est relu dans Grist (une valeur changée entre-temps par quelqu'un d'autre est celle qu'on remet)
    const lS = ligneDe('sauvegarde'); A.db[t].Valeur[A.db[t].id.indexOf(lS.id)] = 'changé par une autre personne';
    n = lus(t); await attendre(`paramEcrire('sauvegarde', 'essai C', { id: ${lS.id}, Cle: 'sauvegarde', Valeur: 'essai A' })`); const luMem = lus(t) - n;
    await attendre('annulerDerniere()'); await sleep(200);
    verifier(luMem === 1 && ligneDe('sauvegarde').Valeur === 'changé par une autre personne', 'ligne venue de la mémoire : l’état d’avant est relu dans Grist ; « ↶ Annuler » remet la valeur réelle (celle d’une autre personne), pas celle de la mémoire', `${luMem} · ${ligneDe('sauvegarde').Valeur}`);
    // 6. suppression en nombre : corbeille complète, restauration par « Annuler »
    const N = 40;
    await attendre(`appliquerActions([['BulkAddRecord', T_INF, Array.from({ length: ${N} }, () => null), { Dossier: Array.from({ length: ${N} }, (_, i) => 'essai-' + i), Texte: Array.from({ length: ${N} }, (_, i) => 'note inventée ' + i), Particulier: Array.from({ length: ${N} }, () => '') }]], { sansAnnulation: true, sansCorbeille: true })`);
    const idsInf = A.db[TN.inf].id.filter((x, i) => /^essai-/.test(A.db[TN.inf].Dossier[i])), nCorb = A.db[TN.corb].id.length, nInf = A.db[TN.inf].id.length;
    n = lus(TN.inf); await attendre(`appliquerActions([['BulkRemoveRecord', T_INF, ${JSON.stringify(idsInf)}]])`);
    const corb = A.db[TN.corb].Donnees.slice(nCorb).map(x => JSON.parse(x)), luSuppr = lus(TN.inf) - n;
    verifier(luSuppr === 1 && idsInf.length === N && corb.length === N && corb.every((l, i) => l.id === idsInf[i] && l.Texte === `note inventée ${i}` && l.Dossier === `essai-${i}`) && A.db[TN.inf].id.length === nInf - N,
      `${N} lignes supprimées : une lecture, ${N} lignes à la corbeille, chacune avec son contenu`, `${luSuppr} · ${corb.length}`);
    const p0 = photo(); await attendre('annulerDerniere()'); await sleep(300); const relues = depuis(p0);
    const revenues = idsInf.every(x => { const i = A.db[TN.inf].id.indexOf(x); return i >= 0 && /^note inventée \d+$/.test(A.db[TN.inf].Texte[i]); });
    verifier(revenues && A.db[TN.inf].id.length === nInf && A.db[TN.corb].id.length === nCorb, '« ↶ Annuler » : les lignes reviennent avec leur numéro et leur texte, la corbeille est vidée de ce lot');
    verifier(relues[TN.inf] === 1 && relues[TN.sante] === 1 && !relues[TN.cand] && J('S.carnet.length') === A.db[TN.inf].id.length, 'après cette annulation : le carnet et les fiches santé sont relus, pas les candidatures (avant : les trois tables)', JSON.stringify(relues));
    // suppression sans « Annuler » mais avec corbeille : l'état d'avant est lu
    n = lus(TN.inf); const nC2 = A.db[TN.corb].id.length; await attendre(`appliquerActions([['RemoveRecord', T_INF, ${idsInf[0]}]], { sansAnnulation: true })`);
    verifier(lus(TN.inf) - n === 1 && A.db[TN.corb].id.length === nC2 + 1 && JSON.parse(A.db[TN.corb].Donnees[nC2]).Texte === 'note inventée 0', 'suppression sans « Annuler » : la ligne est lue pour aller à la corbeille, comme avant');
    await attendre(`appliquerActions([['BulkRemoveRecord', T_INF, ${JSON.stringify(idsInf.slice(1))}]], { sansAnnulation: true, sansCorbeille: true })`);
    // 7. « Annuler » une décision : le journal n'est pas relu ; les décisions, les corrections et les élèves hors démarche le sont (saisies d'une autre personne, t36)
    await attendre('assurerTablesSuivi()');
    await attendre(`appliquerActions([['AddRecord', T_DEC, null, { Cle: 'essai|t35', Dossier: 'essai-1', Eleve: 'ESSAI Élève', Champ: 'essai', Decision: 'ignorer' }]])`);
    // P140 (alpha 0.73.12, adaptation voulue) : annuler une création relit d'abord la table de la ligne créée (ligne complétée depuis ?) : la
    // table des décisions est lue deux fois (contrôle, puis rechargement) au lieu d'une ; le journal n'est toujours pas relu
    const s0 = photo(); await attendre('annulerDerniere()'); await sleep(300); const s1 = depuis(s0);
    verifier(s1[TN.dec] === 2 && s1[TN.cor] === 1 && !s1[TN.jou] && s1[TN.hors] === 1 && !A.db[TN.dec].Cle.includes('essai|t35') && J('![...S.decisions.keys()].includes("essai|t35")'), '« ↶ Annuler » une décision : le journal n’est pas relu (avant : décisions, corrections, journal et élèves hors démarche)', JSON.stringify(s1));
    // rechargerTables : chaque table mène à son chargeur, les quatre tables de suivi à leur liste (le journal n'est relu que s'il y figure, les trois autres toujours)
    const s2 = photo(); await attendre('rechargerTables([T_COR, T_CAND])'); const s3 = depuis(s2);
    const s4 = photo(); await attendre('rechargerTables([T_COR, T_JOU, T_CAND])'); const s5 = depuis(s4);
    verifier(s3[TN.cor] === 1 && !s3[TN.jou] && s3[TN.dec] === 1 && s3[TN.hors] === 1 && s3[TN.cand] === 1 && !s3[TN.inf] && !s3[TN.sante] && s5[TN.jou] === 1 && s5[TN.cor] === 1 && s5[TN.cand] === 1 && !s5[TN.inf] && !s5[TN.sante],
      'tables relues après une annulation ou une restauration : celles qui ont été touchées ; du suivi, le journal seulement s’il l’a été (décisions, corrections et élèves hors démarche toujours)', `${JSON.stringify(s3)} · ${JSON.stringify(s5)}`);
    await attendre(`appliquerActions([['RemoveRecord', T_PGEN, ${id}]], { sansAnnulation: true, sansCorbeille: true })`);
  });

  // ===================================================================
  titre('P76 · Recherche de l’accueil, tiers payeurs : la liste est gardée jusqu’au prochain changement');
  await essai('P76', async () => {
    await attendre('chargerChapitre("recherche")'); await attendre('chargerUneFois(chargerIntendance)'); await sleep(100);
    compter('infosPaiement');
    // la liste calculée sans rien garder, pour comparer (même fonction qu'avant, sous son nouveau nom quand il existe)
    const frais = 'JSON.stringify((typeof calculerTiers === "function" ? calculerTiers : indexTiers)().map(t => [t.nom, t.tel, t.email, t.eleves.map(x => [x.e.id, x.role, x.payeur, x.mode, x.iban])]))';
    const garde = 'JSON.stringify(indexTiers().map(t => [t.nom, t.tel, t.email, t.eleves.map(x => [x.e.id, x.role, x.payeur, x.mode, x.iban])]))';
    const memes = () => I(frais) === I(garde);
    I('S.accMode = "tiers"; S.service = null'); A.ouvrir('menu'); await sleep(400);
    const q = A.d.querySelector('#acc-q'), nomR = J('(e => maj(e[RESP(1).nom]))(S.eleves.find(e => !vide(e[RESP(1).nom])))'), parListe = (() => { zero(); I('(typeof calculerTiers === "function" ? calculerTiers : indexTiers)()'); return nb('infosPaiement'); })();
    await sleep(60); I('indexTiers()'); zero();
    for (const debut of [2, 3, 4, 5, 6]) { saisir(q, nomR.slice(0, debut)); await sleep(30); }
    const apres5 = nb('infosPaiement'), res = A.d.querySelectorAll('#acc-res .resultat-tiers').length;
    verifier(parListe > 100 && apres5 === 0 && res > 0, `cinq lettres tapées : la liste des tiers n’est pas refaite (avant : refaite à chaque lettre, ${5 * parListe} lectures des informations de paiement)`, `${apres5} · ${parListe} par liste · ${res} résultats`);
    verifier(memes() && J('indexTiers() === indexTiers()'), 'liste gardée identique à la liste refaite ; deux demandes de suite rendent la même liste');
    // tout ce qui peut la changer la fait refaire
    const refaite = async (lib, code, attente = 60) => { I('window.__l0 = indexTiers()'); const e = await attendre(code); await sleep(attente); const r = J('indexTiers() !== window.__l0') && memes(); verifier(!e && r, `liste refaite après ${lib}`, e || ''); };
    await refaite('une relecture de l’intendance', 'chargerIntendance()');
    await refaite('une relecture de l’export FREGATA', 'chargerFregata()');
    await refaite('des dossiers reçus de Grist ou une correction (recalculer)', 'recalculer()');
    await refaite('un enregistrement (n’importe quelle écriture du widget)', `appliquerActions([['AddRecord', T_PGEN, null, { Cle: 'essai_t35_tiers', Valeur: '1' }]], { sansAnnulation: true, sansCorbeille: true })`);
    await refaite('« ↶ Annuler »', `appliquerActions([['UpdateRecord', T_PGEN, ${A.db[TN.pgen].id[A.db[TN.pgen].Cle.indexOf('essai_t35_tiers')] || 0}, { Valeur: '2' }]]).then(annulerDerniere)`, 250);
    await refaite('un changement de droits', 'S.droits = { ...(S.droits || PROFILS_DEFAUT["Administrateur"]) }');
    await refaite('un changement de profil', 'S.profil = "essai"'); I('S.profil = null');
    // le tiers payeur d'un élève change : la recherche le montre aussitôt
    const eleve = J('(e => ({ id: e.id, d: String(e[COL.dossier]), nom: maj(e[COL.nom]) }))(S.eleves.find(e => estInscrit(e) && !vide(e[RESP(1).nom]) && !vide(e[RESP(2).nom]) && tiersNumero(e) === "1"))');
    const payeurs = () => J(`indexTiers().filter(t => t.eleves.some(x => x.e.id === ${eleve.id} && x.payeur)).map(t => t.eleves.find(x => x.e.id === ${eleve.id}).role)`).join();
    const p1 = payeurs(); await attendre(`(async () => { await assurerTableIntendance(); const I0 = S.intendance.get(${JSON.stringify(eleve.d)});
      await appliquerActions([I0 ? ['UpdateRecord', T_INT, I0.id, { Tiers_responsable: '2' }] : ['AddRecord', T_INT, null, { Dossier: ${JSON.stringify(eleve.d)}, Tiers_responsable: '2' }]], { sansAnnulation: true, sansCorbeille: true }); await chargerIntendance(); })()`);
    await sleep(60); const p2 = payeurs();
    verifier(/n°1/.test(p1) && /n°2/.test(p2) && memes(), 'tiers payeur changé pour un élève (responsable 2) : la recherche suivante le montre', `${p1} → ${p2}`);
    // chargerProfil oublie la liste aussitôt
    I('indexTiers()'); const avantProfil = J('typeof _tiersMemo !== "undefined" && _tiersMemo !== null'); I('window.__pp = chargerProfil()'); const oubliee = J('typeof _tiersMemo !== "undefined" && _tiersMemo === null'); await attendre('window.__pp'); await sleep(100);
    verifier(avantProfil && oubliee, 'chargement du profil : la liste gardée (coordonnées, IBAN) est oubliée aussitôt, avant même la relecture des droits');
    // Grist qui ne se laisse pas suivre : rien n'est gardé
    I(`window.__api = grist.docApi; grist.docApi = Object.freeze({ listTables: () => window.__api.listTables(), fetchTable: t => window.__api.fetchTable(t), applyUserActions: a => window.__api.applyUserActions(a) })`);
    const sansSuivi = J('indexTiers() !== indexTiers()') && memes(); I('grist.docApi = window.__api'); await sleep(60);
    verifier(sansSuivi, 'si Grist ne laisse pas suivre ses lectures et écritures : la liste est refaite à chaque demande, rien n’est gardé');
    await attendre(`appliquerActions([['BulkRemoveRecord', T_PGEN, ${JSON.stringify(A.db[TN.pgen].id.filter((x, i) => A.db[TN.pgen].Cle[i] === 'essai_t35_tiers'))}]], { sansAnnulation: true, sansCorbeille: true })`);
    I('S.accMode = "eleves"; S.accQ = ""');
  });

  // ===================================================================
  titre('P92 · Formulaire : correspondance calculée une fois par affichage, motifs préparés une fois');
  await essai('P92', async () => {
    // la fonction d'avant (alpha 0.73.8), recopiée telle quelle : elle sert de référence
    I(`window.__ref = {
      motif: c => { const s = c.replace(/_[0-9a-f]{6}$/, '').replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&').replace(/\\d{4}_\\d{4}/g, '\\\\d{4}_\\\\d{4}').replace(/(^|_)20\\d\\d(?=_|$)/g, '$120\\\\d\\\\d'); return new RegExp('^' + s + '(_[0-9a-f]{6})?$'); },
      resoudre: (P, dispo) => {
        const motifColonne = window.__ref.motif;
        const D = new Set(dispo), A = ANNEE.attendus || {}, C = ANNEE.colonnes || {}, p = P || {};
        const nomCol = v => (typeof v === 'string' ? v : '');
        const R = infosFormulaire(p).map(info => {
          const L = (p.liens || {})[info.cle] || (nomCol(C[info.cle]) ? { mode: 'col', cols: [C[info.cle]] } : null);
          const attendu = nomCol(A[info.cle]) || info.interne;
          const base = { ...info, attendu, defaut: info.interne };
          if (L) {
            if (L.mode === 'aucune') return { ...base, lien: null, choix: L, etat: ESSENTIELLES.has(info.cle) ? 'manquante' : 'absente-choisie' };
            if (L.mode === 'fixe') return { ...base, lien: L, etat: L.propose ? 'proposée' : 'choisie', reel: null };
            if (L.mode === 'deposant') return { ...base, lien: L, etat: L.propose ? 'proposée' : 'choisie', reel: null };
            if (!(L.cols || []).length) return { ...base, lien: null, choix: L, etat: ESSENTIELLES.has(info.cle) ? 'manquante' : 'absente-choisie' };
            const cols = (L.cols || []).map(c => (D.has(c) ? c : (dispo.filter(x => motifColonne(c).test(x)).length === 1 ? dispo.find(x => motifColonne(c).test(x)) : null)));
            if (cols.length && cols.every(Boolean)) return { ...base, lien: { ...L, cols }, etat: L.propose ? 'proposée' : 'choisie', reel: cols[0] };
            return { ...base, lien: null, choix: L, etat: 'introuvable', perdues: (L.cols || []).filter((c, i) => !cols[i]) };
          }
          if (D.has(attendu)) return { ...base, lien: { mode: 'col', cols: [attendu] }, etat: 'trouvée', reel: attendu };
          const c = dispo.filter(x => motifColonne(attendu).test(x));
          if (c.length === 1) return { ...base, lien: { mode: 'col', cols: [c[0]] }, etat: 'détectée', reel: c[0] };
          return { ...base, lien: null, etat: c.length > 1 ? 'ambiguë' : 'manquante', candidats: c };
        });
        const habituel = formeHabituelle(R);
        const historique = k => k in COL_DEFAUT || /^aut\\d+$/.test(k);
        R.forEach(x => { if (x.etat === 'manquante' && !ESSENTIELLES.has(x.cle) && !x.ajoutee && (FACULTATIVES_FORM.has(x.cle) || !habituel || !historique(x.cle))) x.etat = 'absente'; });
        return R;
      } }`);
    // motifs : mêmes expressions qu'avant, et la même réutilisée
    const noms = ['nom', 'date_de_naissance_a1b2c3', 'classe_2026_2027', 'classe_2026_2027_0f0f0f', 'regime_2026', 'annee_2025_suite', 'tel (portable)', 'a.b*c+d?', 'prix_$_€', '[liste]', 'x|y', 'fin\\', ''];
    const cibles = ['nom', 'nom_abcdef', 'date_de_naissance', 'date_de_naissance_ffffff', 'classe_2027_2028', 'classe_2027_2028_123abc', 'regime_2031', 'annee_2026_suite', 'tel (portable)', 'a.b*c+d?', 'axbxcxd', 'prix_$_€', '[liste]', 'x|y', 'x', 'fin\\', '', '_abcdef'];
    verifier(J(`${JSON.stringify(noms)}.every(c => motifColonne(c).source === window.__ref.motif(c).source && motifColonne(c).flags === '' && ${JSON.stringify(cibles)}.every(x => motifColonne(c).test(x) === window.__ref.motif(c).test(x)))`),
      'motifs de colonnes : mêmes expressions et mêmes réponses qu’avant, sur des noms inventés (année, suffixe, caractères spéciaux)');
    verifier(J(`motifColonne('classe_2026_2027') === motifColonne('classe_2026_2027')`), 'un motif déjà préparé est réutilisé (avant : refait à chaque comparaison)');
    verifier(J(`(() => { for (let i = 0; i < 4100; i++) motifColonne('colonne_inventee_' + i); return _motifsColonne.size <= 4000 && motifColonne('nom').test('nom_abcdef'); })()`), 'la réserve de motifs ne grossit pas sans fin (vidée au-delà de 4 000 noms)');
    // correspondance : même résultat que la fonction d'avant, réglage vide, réglage proposé, colonnes inventées
    const f = 'x => JSON.stringify(x)';
    I('S.adminOnglet = "formulaire"'); A.ouvrir('admin'); await sleep(900);
    I('S.formFiltre = "tout"; S.formOuverts = new Set(GROUPES_FORM.map(g => g[0]).concat(["protegees", "libres-cols", "partage"])); dessinerFormulaire()');
    const ids = '(S.formCols || []).map(c => c.id)';
    const memeR = (P, dispo) => J(`(${f})(resoudreFormulaire(${P}, ${dispo})) === (${f})(window.__ref.resoudre(${P}, ${dispo}))`);
    I(`window.__P2 = { ...profilVide() }; proposerFormulaire(window.__P2, S.formCols || []);
      window.__P3 = { ...profilVide(), liens: { nom: { mode: 'col', cols: ['nom_de_famille_2025_2026'] }, prenom: { mode: 'col', cols: ['colonne_perdue'] }, classe: { mode: 'aucune' }, regime: { mode: 'fixe', valeur: 'Interne' }, naissance: { mode: 'premiere', cols: ['date_a', 'date_b_0a0a0a'] }, tel: { mode: 'col', cols: [] } } };
      window.__D3 = ['nom_de_famille_2026_2027', 'nom_de_famille_2026_2027_abcdef', 'date_a_123456', 'date_b', 'dossier_number', 'prenom', 'prenom_aaaaaa', 'prenom_bbbbbb'];`);
    verifier(memeR('brouillonForm()', ids) && memeR('S.formulaire', 'Object.keys((S.source || [])[0] || {})') && memeR('window.__P2', ids) && memeR('window.__P3', 'window.__D3') && memeR('window.__P3', ids) && memeR('null', '[]'),
      'correspondance : même résultat que la fonction d’avant (réglage en cours, enregistré, proposé, colonnes inventées : renommées, ambiguës, perdues)');
    verifier(J(`resoudreFormulaire(window.__P3, window.__D3).filter(x => ['nom', 'prenom', 'naissance'].includes(x.cle)).map(x => x.cle + ':' + x.etat).sort().join()`) === 'naissance:choisie,nom:introuvable,prenom:introuvable',
      'cas inventés : question renommée deux fois (ambiguë, donc introuvable), question perdue, deux questions retrouvées malgré leur suffixe', J(`resoudreFormulaire(window.__P3, window.__D3).filter(x => ['nom', 'prenom', 'naissance'].includes(x.cle)).map(x => x.cle + ':' + x.etat).sort().join()`));
    // un affichage : une correspondance calculée, aucun motif refait
    const calc = J('typeof calculerCorrespondance === "function"') ? 'calculerCorrespondance' : 'resoudreFormulaire'; compter(calc);
    I(`window.__re = 0; window.__RE = window.RegExp; window.RegExp = function (...a) { window.__re++; return new window.__RE(...a); }; window.RegExp.prototype = window.__RE.prototype;`);
    I('dessinerFormulaire()'); zero(); I('window.__re = 0; dessinerFormulaire()'); const nCalc = nb(calc), nRe = A.w.__re;
    I('window.RegExp = window.__RE');
    verifier(nCalc <= 2 && nRe === 0, `un affichage de l’écran : la correspondance est calculée ${nCalc} fois (avant : 3) et aucun motif n’est refait (avant : 7 650 expressions préparées)`, `${nCalc} calcul(s), ${nRe} expression(s)`);
    // même écran que sans rien garder ; rien n'est gardé après l'affichage, même en cas d'erreur
    verifier(J('typeof formulaireCorpsHTML === "function" && formulaireHTML() === formulaireCorpsHTML() && _resolusAffichage === null'), 'même écran, au caractère près, avec et sans la correspondance gardée ; rien n’est gardé une fois l’affichage fini');
    I('window.__cols = S.formCols; S.formCols = { map() { throw new Error("essai t35"); } }'); const erreurVue = J('(() => { try { formulaireHTML(); return "aucune"; } catch (e) { return e.message; } })()'); I('S.formCols = window.__cols');
    verifier(erreurVue === 'essai t35' && J('typeof _resolusAffichage !== "undefined" && _resolusAffichage === null'), 'affichage interrompu par une erreur : rien n’est gardé non plus', erreurVue);
    // une modification du réglage se voit à l'affichage suivant
    const etatClasse = () => (A.d.querySelector('[data-fm-ligne="regime"] .fm-etat') || {}).textContent;
    const e0 = etatClasse(); I('brouillonForm().liens.regime = { mode: "aucune" }; S.formMontrer = new Set(["regime"]); dessinerFormulaire()'); const e1 = etatClasse();
    verifier(!!e0 && e1 === 'pas dans ce formulaire' && e0 !== e1 && !A.d.querySelector('#fm-enregistrer').disabled && /Modifications non enregistrées/.test(A.T('.fm-pied')), 'réglage modifié puis écran redessiné : la ligne change d’état, « Enregistrer » s’active (indicateur « modifié » inchangé : comparaison exacte)', `${e0} → ${e1}`);
    I('delete brouillonForm().liens.regime; S.formMontrer = null; dessinerFormulaire()');
    verifier(etatClasse() === e0 && A.d.querySelector('#fm-enregistrer').disabled, 'modification défaite à la main : l’écran redit « rien à enregistrer », comme avant', etatClasse());
    // le choix d'une question (liste refaite à chaque lettre, hors affichage) : même liste qu'avec un calcul neuf
    I('S.formPicker = { cle: "nom" }; S.formPickerQ = ""; dessinerFormulaire()');
    verifier(!!A.d.querySelector('.fm-picker-liste [data-fm-pick]') && J('pickerListeHTML() === (() => { const s = _resolusAffichage; try { return pickerListeHTML(); } finally { _resolusAffichage = s; } })()'), 'choix d’une question : la liste s’affiche (correspondance partagée avec l’écran)');
    I('S.formPicker = null; S.formBrouillon = null; S.formOuverts = null; S.formFiltre = null; S.adminOnglet = null');
  });

  // ===================================================================
  titre('P94 · Surveillance de la page : une seule, limitée à ce qui change, profil appliqué une fois');
  await essai('P94', async () => {
    verifier((js.match(/new MutationObserver\(/g) || []).length === 1, 'une seule surveillance de la page dans le code (avant : deux)', (js.match(/new MutationObserver\(/g) || []).length);
    I(`window.__k = { b: 0, t: 0, v: 0, p: 0 };
      BOUTON_ECRITURE.test = function (s) { window.__k.b++; return RegExp.prototype.test.call(this, s); };
      tableTriable = (f => function () { window.__k.t++; return f.apply(this, arguments); })(tableTriable);
      verrouillerLecture = (f => function () { window.__k.v++; return f.apply(this, arguments); })(verrouillerLecture);
      preparerTris = (f => function () { window.__k.p++; return f.apply(this, arguments); })(preparerTris);`);
    const kz = () => I('Object.keys(window.__k).forEach(k => { window.__k[k] = 0; })'), k = () => ({ ...A.w.__k });
    I('window.__droits = S.droits; window.__actifs = S.profilsActifs; S.droits = { ...PROFILS_DEFAUT["Administrateur"], Vie_scolaire: "Lecture", Intendance: "Lecture" }; S.profilsActifs = true');
    // état de la consultation seule : chaque commande, grisée ou non ; comparé à un passage complet sur toute la page (l'ancien traitement)
    const etatCommandes = () => [...A.d.querySelectorAll('#vue button, #vue input, #vue select, #vue textarea')].map(x => (x.disabled ? '1' : '0')).join('');
    const completIdentique = () => { const e = etatCommandes(); I('verrouillerLecture(document.getElementById("vue"))'); return etatCommandes() === e; };
    // 1. un affichage : la page entière est traitée une fois
    const pages = { autorisations: null, options: null, pension: null, cahiers: null }, complets = [];
    for (const p of Object.keys(pages)) { A.ouvrir(p); await sleep(900); kz(); I('rendre()'); await sleep(60); pages[p] = k(); complets.push(completIdentique() && !!A.d.querySelector('.bandeau-lecture') && A.d.querySelectorAll('.fil-espace').length === 1); }
    verifier(Object.values(pages).every(x => x.v === 1 && x.p === 1), `un affichage : boutons et tableaux parcourus une seule fois (avant : 3 fois) ; ${JSON.stringify(pages)}`, JSON.stringify(pages));
    verifier(complets.every(Boolean), 'consultation seule : après l’affichage, un passage complet sur la page ne grise rien de plus ; bandeau et fil d’Ariane posés une fois', complets.join());
    // 2. page refaite par elle-même, sans passer par le profil : la surveillance grise tout, comme le passage complet
    I(`S.cahier = sexe(S.eleves.filter(estInterne)[0]) === 'F' ? 'filles' : 'garcons'`); A.aller('cahiers'); await sleep(700); const e0 = etatCommandes(), nGris = (e0.match(/1/g) || []).length;
    I(`(p => { p.innerHTML = p.innerHTML.replace(/ disabled=""/g, ''); })(document.querySelector('#vue .page'))`); const aussitot = etatCommandes(); await sleep(30);
    verifier(nGris > 0 && aussitot !== e0 && etatCommandes() === e0 && completIdentique(), `contenu de la page remplacé d’un coup (sans passer par l’affichage commun) : les ${nGris} mêmes commandes (chambres, remarques) sont grisées aussitôt après`, `${nGris} grisées`);
    I('S.cahier = null'); A.ouvrir('autorisations'); await sleep(700);
    // 3. un petit ajout : seul l'ajout est contrôlé
    kz(); I(`document.querySelector('#vue .page').insertAdjacentHTML('beforeend', '<p id="t35-a"><button id="t35-b">Enregistrer l’essai</button> <button id="t35-n" data-lecture="1">Enregistrer (navigation)</button> <input id="t35-i" type="text"> <input id="t35-f" type="search"></p>')`); await sleep(30);
    const kA = k();
    verifier(J('[document.getElementById("t35-b").disabled, document.getElementById("t35-n").disabled, document.getElementById("t35-i").disabled, document.getElementById("t35-f").disabled]').join() === 'true,false,true,false' && completIdentique(),
      'élément ajouté dans la page : son bouton d’écriture et son champ sont grisés ; son bouton de navigation et son filtre restent actifs');
    verifier(kA.b <= 2 && kA.t === 0, `petit ajout : ${kA.b} bouton(s) contrôlé(s), aucun tableau réexaminé (avant : 14 boutons et les tableaux de la page)`, JSON.stringify(kA));
    // 4. texte d'un bouton qui devient une écriture
    I(`document.getElementById('t35-a').insertAdjacentHTML('beforeend', '<button id="t35-c">Voir</button><button id="t35-d"><span>Voir</span></button>')`); await sleep(30);
    const avantTexte = J('[document.getElementById("t35-c").disabled, document.getElementById("t35-d").disabled]').join();
    I(`document.getElementById('t35-c').textContent = 'Confirmer : supprimer'; document.querySelector('#t35-d span').textContent = 'Supprimer'`); await sleep(30);
    verifier(avantTexte === 'false,false' && J('[document.getElementById("t35-c").disabled, document.getElementById("t35-d").disabled]').join() === 'true,true', 'bouton dont le texte devient « Confirmer… » ou « Supprimer » (même dans un élément intérieur) : grisé aussitôt');
    // 5. commande réactivée par le code
    I(`document.getElementById('t35-b').disabled = false; document.getElementById('t35-i').disabled = false; document.getElementById('t35-c').removeAttribute('disabled'); document.getElementById('t35-n').disabled = true; document.getElementById('t35-n').disabled = false`); await sleep(30);
    verifier(J('[document.getElementById("t35-b").disabled, document.getElementById("t35-i").disabled, document.getElementById("t35-c").disabled, document.getElementById("t35-n").disabled]').join() === 'true,true,true,false',
      'commande d’écriture réactivée par le code : grisée de nouveau aussitôt (avant : seulement à la modification suivante de la page) ; un bouton de navigation réactivé reste actif');
    // 6. tableau ajouté : triable ; tableau complété ensuite : triable aussi
    kz(); I(`document.getElementById('t35-a').insertAdjacentHTML('afterend', '<table class="travail" id="t35-t"><thead><tr><th>Lettre</th><th>Nombre</th></tr></thead><tbody><tr><td>b</td><td>2</td></tr></tbody></table>')`); await sleep(30);
    const triable1 = J('document.getElementById("t35-t").classList.contains("triable")');
    I(`document.querySelector('#t35-t tbody').insertAdjacentHTML('beforeend', '<tr><td>a</td><td>10</td></tr><tr><td>c</td><td>1</td></tr>')`); await sleep(30);
    const triable2 = J('document.getElementById("t35-t").classList.contains("triable")'), kT = k();
    A.d.querySelector('#t35-t thead th:nth-child(2)').click(); await sleep(30);
    verifier(!triable1 && triable2 && [...A.d.querySelectorAll('#t35-t tbody tr')].map(r => r.cells[1].textContent).join() === '1,2,10' && kT.t <= 2, 'tableau ajouté avec une seule ligne : pas de tri ; lignes ajoutées ensuite : il devient triable (tri des nombres juste), sans réexaminer les autres tableaux', `${triable1} ${triable2} ${JSON.stringify(kT)}`);
    I(`['t35-a', 't35-t'].forEach(x => document.getElementById(x).remove())`); await sleep(30);
    // 7. une vue qui se redessine elle-même en consultation seule (cahier des week-ends, onglet des autorisations)
    I('S.aOnglet = "image"; vueAutorisations()'); await sleep(60); const img = completIdentique() && A.d.querySelectorAll('.fil-espace').length === 1 && !!A.d.querySelector('.bandeau-lecture');
    I('S.aOnglet = "es"; S.cahier = "weekends"'); A.aller('cahiers'); await sleep(500); I('vueCahiers()'); await sleep(100);
    verifier(img && completIdentique() && A.d.querySelectorAll('.fil-espace').length === 1 && !!A.d.querySelector('.bandeau-lecture'), 'vues redessinées par elles-mêmes (onglet des autorisations, cahier des week-ends) : consultation seule, bandeau et fil d’Ariane comme avant');
    I('S.cahier = null');
    // 8. hors consultation seule : rien n'est grisé ; fiche élève : traitée à part, comme avant
    I('S.droits = { ...PROFILS_DEFAUT["Administrateur"] }'); A.ouvrir('options'); await sleep(500);
    I(`document.querySelector('#vue .page').insertAdjacentHTML('beforeend', '<p id="t35-a"><button id="t35-b">Enregistrer l’essai</button></p>')`); await sleep(30);
    const libre = J('document.getElementById("t35-b").disabled === false') && !A.d.querySelector('.bandeau-lecture'); I('document.getElementById("t35-a").remove()');
    I('S.droits = { ...PROFILS_DEFAUT["Administrateur"], Eleves: "Lecture" }'); A.ouvrir('eleves'); await sleep(700);
    I(`document.querySelector('#vue > :not(.bandeau-lecture)').insertAdjacentHTML('beforeend', '<p id="t35-a"><button id="t35-b">Enregistrer l’essai</button></p>')`); await sleep(30);
    verifier(libre && J('document.getElementById("t35-b").disabled === false'), 'profil qui modifie : un bouton ajouté reste actif, pas de bandeau ; page Élèves en lecture : laissée à son traitement propre, comme avant');
    I('document.getElementById("t35-a").remove()');
    // 9. accueil : une lettre dans la recherche ne fait plus rien parcourir
    I('S.droits = { ...PROFILS_DEFAUT["Administrateur"] }; S.service = null'); A.ouvrir('menu'); await sleep(500); kz();
    saisir(A.d.querySelector('#acc-q'), 'ma'); await sleep(60); const kR = k();
    verifier(kR.v === 0 && kR.t === 0 && kR.b === 0 && A.d.querySelectorAll('#acc-res li, #acc-res .vide').length > 0, 'accueil : une frappe dans la recherche met à jour les résultats sans reparcourir les boutons ni les tableaux de la page', JSON.stringify(kR));
    saisir(A.d.querySelector('#acc-q'), ''); I('S.accQ = ""; S.droits = window.__droits; S.profilsActifs = window.__actifs');
  });

  // ===================================================================
  titre('P82 · Import FREGATA : un seul comportement, inchangé');
  await essai('P82', async () => {
    // Le remplacement de l'ancien import reste copié dans la corbeille et annulable, qu'une colonne nouvelle arrive ou non (c'est le cas depuis que
    // les colonnes nouvelles sont ajoutées à part) ; la table transmise par l'appelant évite la seconde lecture de l'ancien import.
    const errP = await attendre(`(async () => { if (!(await listerTables()).includes(T_FREG)) await appliquerActions([['AddTable', T_FREG, [colSaisie('Importe_le'), colSaisie('Fichier')]]]);
      if (!('Essai_a' in (await grist.docApi.fetchTable(T_FREG)))) await appliquerActions([['AddColumn', T_FREG, 'Essai_a', { type: 'Text', isFormula: false }]]);
      await appliquerActions([['BulkAddRecord', T_FREG, [null, null, null], { Essai_a: ['un', 'deux', 'trois'] }]], { sansAnnulation: true, sansCorbeille: true }); })()`);
    if (errP) throw new Error(errP);
    const F = J('T_FREG'), nCorb = A.db[TN.corb].id.length; let n = lus(F);
    const err = await attendre(`(async () => { const existant = await grist.docApi.fetchTable(T_FREG);
      await appliquerActions([['AddColumn', T_FREG, 'Essai_b', { type: 'Text', isFormula: false }]]);
      await appliquerActions([['BulkRemoveRecord', T_FREG, existant.id], ['BulkAddRecord', T_FREG, [null, null], { Essai_a: ['quatre', 'cinq'], Essai_b: ['x', 'y'] }]], { libelle: 'import d’essai', avant: { [T_FREG]: existant } }); })()`);
    const corb = A.db[TN.corb].Donnees.slice(nCorb).map(x => JSON.parse(x).Essai_a).join();
    verifier(!err && lus(F) - n === 1 && corb === 'un,deux,trois' && A.db[F].Essai_a.join() === 'quatre,cinq', 'remplacement avec une colonne nouvelle : ancien import copié dans la corbeille, table lue une seule fois (celle de l’appelant)', err || `${lus(F) - n} · ${corb}`);
    await attendre('annulerDerniere()'); await sleep(300);
    verifier(A.db[F].Essai_a.join() === 'un,deux,trois' && A.db[TN.corb].id.length === nCorb, '« ↶ Annuler » remet l’ancien import et vide la corbeille de ce lot', A.db[F].Essai_a.join());
    await attendre(`appliquerActions([['BulkRemoveRecord', T_FREG, ${JSON.stringify(A.db[F].id)}]], { sansAnnulation: true, sansCorbeille: true }).then(chargerFregata)`);
  });

  const erreurs = A.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
  verifier(!erreurs.length, 'aucune exception', erreurs.map(x => x.msg).join(' | ').slice(0, 900));
  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
