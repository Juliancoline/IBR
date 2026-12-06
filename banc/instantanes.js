// Photographie du comportement complet du widget, pour vérifier qu'une réorganisation du code ne change rien (groupe « Réorganisation du code »).
// Avec le jeu fictif du banc (banc/donnees/, aucune donnée réelle), date et heure figées, Math.random figé, minuteries simulées : deux photos
// du même code sont identiques à l'octet près. La photo couvre :
//   1. chaque profil (avant installation : propriétaire et éditeur ; après : propriétaire, les huit profils de départ, un lecteur Grist en
//      consultation seule, un compte non déclaré) et chaque page (toutes celles de rendre, module 04), chaque onglet (boutons role="tab", deux
//      niveaux), chaque espace de l'accueil (tuiles et chiffres) : HTML de #vue, contrôles (valeur, coché, disabled, readonly, hidden), barre,
//      bandeaux d'état et d'erreur, ce qui est posé hors de #vue (tiroirs, visite) ;
//   2. la fiche de trois élèves variés, tous ses onglets, pour chaque profil qui ouvre la page Élèves ;
//   3. les exports : chaque bouton CSV, PDF, Excel, JSON de chaque page et onglet (propriétaire), et ceux de la fiche ; contenu exact du CSV,
//      opérations de chaque page du PDF (jsPDF, sans la date de création), cellules de chaque feuille Excel ; nom de chaque fichier ;
//   4. les écritures : installation, utilisateurs, import FREGATA, puis un scénario fixe de gestes d'écriture (voir SCENARIO) : suite exacte des
//      appels listTables, fetchTable et applyUserActions (actions complètes, refus compris) ;
//   5. les messages affichés (#etat, #erreur, à chaque changement) et toute exception non rattrapée (première ligne du message).
// Les écritures (installation, utilisateurs, import FREGATA, gestes du scénario) donnent le document sur lequel tournent les profils installés.
// Chaque profil est un « lot » qui part d'un état connu, avec son horloge : les lots tournent dans des processus séparés, en parallèle, et la
// photo ne dépend ni de leur ordre ni de la vitesse de la machine (attentes en temps simulé, voir attendre).
// Usage : node banc/instantanes.js <sortie.json>                  écrit la photo (environ deux minutes sur quatre cœurs)
//         node banc/instantanes.js --comparer <a.json> <b.json>    affiche chaque écart (clé, avant, après), puis « aucun écart » ou « N écart(s) » ;
//                                                                  code de sortie 1 s'il y en a ; le numéro de version (« alpha N.N »,
//                                                                  « alpha N.N.N », « vN.N », « ?v=alpha-N.N.N ») est remplacé par
//                                                                  « <version> » des deux côtés avant de comparer (voir sansVersion)
// Variables : INSTANTANES_JS=<autre dist/widget_eleves_JS.js> (photo d'une autre construction, sans toucher à dist/) ;
//             INSTANTANES_PARALLELE=<n> (lots lancés à la fois, 4 au plus par défaut).
// La photo (JSON) : « couverture » (lots, profils, étapes, pages par profil, fiches, exports, gestes, appels à Grist, messages, exceptions),
// « etapes » (liste ordonnée [clé, ce qui est affiché et ce qui s'est passé depuis l'étape précédente]), « exports » ([clé › nom du fichier,
// contenu]), « contenus » (textes longs rangés une fois, désignés ailleurs par « #empreinte »).
'use strict';
process.env.TZ = 'Europe/Paris';
const fs = require('fs'), path = require('path'), crypto = require('crypto');

// =====================================================================
// Comparaison de deux photos
// =====================================================================
if (process.argv[2] === '--comparer') {
  const [fa, fb] = process.argv.slice(3);
  if (!fa || !fb) { console.error('Usage : node banc/instantanes.js --comparer <a.json> <b.json>'); process.exit(2); }
  const A = JSON.parse(fs.readFileSync(fa, 'utf8')), B = JSON.parse(fs.readFileSync(fb, 'utf8'));
  const ecarts = comparer(A, B);
  const court = (v, n = 400) => { const s = typeof v === 'string' ? v : JSON.stringify(v); return s === undefined ? '(absent)' : s.length > n ? s.slice(0, n) + ` … (${s.length} car.)` : s; };
  ecarts.forEach((e, i) => {
    console.log(`\n[${i + 1}] ${e.cle}`);
    if (e.lignes) { e.lignes.forEach(l => console.log('   ' + l)); return; }
    console.log(`   avant : ${court(e.avant)}`); console.log(`   après : ${court(e.apres)}`);
  });
  console.log(`\ncouverture : avant ${court(A.couverture, 2000)}\n             après ${court(B.couverture, 2000)}`);
  console.log(ecarts.length ? `\n${ecarts.length} écart(s)` : '\naucun écart');
  process.exit(ecarts.length ? 1 : 0);
}
// Numéro de version ramené à « <version> » (alpha 0.73.11) : chaque nouvelle version change la barre, l'aide, la sauvegarde… sur des centaines
// d'étapes, sans intérêt pour la comparaison. Fait ici, à la comparaison seulement : la photo garde le texte exact, et les anciennes photos restent
// comparables aux nouvelles. Limite : un fichier rangé par sa seule empreinte (PDF : « document complet #… ») ne peut pas être normalisé ; aucun PDF
// du widget ne porte le numéro de version aujourd'hui.
// (déclaration de fonction : le bloc --comparer ci-dessus s'exécute avant les déclarations const)
function sansVersion(s) { return s.replace(/\?v=alpha-\d+\.\d+(?:\.\d+)?\b/g, '?v=<version>').replace(/\balpha[ -]\d+\.\d+(?:\.\d+)?\b/g, '<version>').replace(/\bv\d+\.\d+(?:\.\d+)?\b/g, '<version>'); }
function comparer(A, B) {
  const ecarts = [], CA = A.contenus || {}, CB = B.contenus || {};
  const ref = v => typeof v === 'string' && /^#[0-9a-f]{16}$/.test(v);
  // contenus partagés normalisés à la demande (une fois chacun)
  const cache = new Map(), contenuNormalise = (C, h) => { const k = (C === CA ? 'a' : 'b') + h; if (!cache.has(k)) cache.set(k, sansVersion(String(C[h] ?? ''))); return cache.get(k); };
  // deux textes rangés ligne à ligne (HTML coupé aux balises) : les lignes qui diffèrent, avec un peu de contexte
  const diffLignes = (ta, tb) => {
    const a = ta.split('\n'), b = tb.split('\n'); let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
    let ja = a.length - 1, jb = b.length - 1; while (ja >= i && jb >= i && a[ja] === b[jb]) { ja--; jb--; }
    const L = [`lignes ${i + 1} à ${ja + 1} (avant) / ${i + 1} à ${jb + 1} (après), sur ${a.length} / ${b.length}`];
    if (i > 0) L.push(`  = ${a[i - 1].slice(0, 300)}`);
    a.slice(i, Math.min(ja + 1, i + 12)).forEach(l => L.push(`  - ${l.slice(0, 300)}`)); if (ja + 1 - i > 12) L.push(`  - … (${ja + 1 - i - 12} ligne(s) de plus)`);
    b.slice(i, Math.min(jb + 1, i + 12)).forEach(l => L.push(`  + ${l.slice(0, 300)}`)); if (jb + 1 - i > 12) L.push(`  + … (${jb + 1 - i - 12} ligne(s) de plus)`);
    return L;
  };
  const marcher = (a, b, cle) => {
    if (ref(a) && ref(b)) { if (a !== b) { const ta = contenuNormalise(CA, a), tb = contenuNormalise(CB, b); if (ta !== tb) ecarts.push({ cle, lignes: diffLignes(ta, tb) }); } return; }
    if (ref(a)) a = CA[a]; if (ref(b)) b = CB[b];
    if (typeof a === 'string') a = sansVersion(a); if (typeof b === 'string') b = sansVersion(b);
    if (a === b) return;
    if (a && b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b)) {
      if (Array.isArray(a)) {
        // listes d'étapes [clé, contenu] : rapprochées par leur clé ; ordre comparé à part
        const paires = l => l.length && l.every(x => Array.isArray(x) && x.length === 2 && typeof x[0] === 'string');
        if (paires(a) && paires(b) && new Set(a.map(x => sansVersion(x[0]))).size === a.length && new Set(b.map(x => sansVersion(x[0]))).size === b.length) {
          a = a.map(([k, v]) => [sansVersion(k), v]); b = b.map(([k, v]) => [sansVersion(k), v]);
          const MA = new Map(a), MB = new Map(b);
          for (const [k, v] of a) { if (!MB.has(k)) ecarts.push({ cle: `${cle} › ${k}`, avant: v, apres: undefined }); else marcher(v, MB.get(k), `${cle} › ${k}`); }
          for (const [k, v] of b) if (!MA.has(k)) ecarts.push({ cle: `${cle} › ${k}`, avant: undefined, apres: v });
          const oa = a.map(x => x[0]).filter(k => MB.has(k)), ob = b.map(x => x[0]).filter(k => MA.has(k));
          if (oa.join('\u0001') !== ob.join('\u0001')) { const i = oa.findIndex((k, j) => k !== ob[j]); ecarts.push({ cle: `${cle} (ordre des étapes)`, avant: oa.slice(i, i + 5), apres: ob.slice(i, i + 5) }); }
          return;
        }
        const n = Math.max(a.length, b.length); let k = 0;
        for (let i = 0; i < n; i++) { const avant = ecarts.length; marcher(a[i], b[i], `${cle}[${i}]`); if (ecarts.length > avant && ++k >= 5 && n - i > 1) { ecarts.push({ cle: `${cle}[…]`, avant: `${a.length} éléments`, apres: `${b.length} éléments (comparaison arrêtée après 5 écarts dans cette liste)` }); break; } }
        return;
      }
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { if (cle === '' && (k === 'contenus' || k === 'duree' || k === 'couverture')) continue; marcher(a[k], b[k], cle ? `${cle}.${k}` : k); }
      return;
    }
    if (typeof a === 'string' && typeof b === 'string' && (a.includes('\n') || b.includes('\n'))) { ecarts.push({ cle, lignes: diffLignes(a, b) }); return; }
    ecarts.push({ cle, avant: a, apres: b });
  };
  marcher(A, B, '');
  if (JSON.stringify(A.couverture) !== JSON.stringify(B.couverture) && !ecarts.length) ecarts.push({ cle: 'couverture', avant: A.couverture, apres: B.couverture });
  return ecarts;
}
if (require.main === module && !process.argv[2]) { console.error('Usage : node banc/instantanes.js <sortie.json>  |  --comparer <a.json> <b.json>'); process.exit(2); }

// =====================================================================
// Horloge, hasard et minuteries simulés (posés dans chaque fenêtre avant le code du widget)
// =====================================================================
const BASE = Date.UTC(2026, 10, 16, 9, 0, 0);        // lundi 16 novembre 2026, 10 h à Paris
const H = { maintenant: BASE, file: [], seq: 0, exceptions: [] };
const dateNode = Date.now; Date.now = () => H.maintenant;   // formule NOW() du faux Grist (banc.js)
const sleepReel = ms => new Promise(r => setTimeout(r, ms));
let numFenetre = 0;
function preparerFenetre(w) {
  const num = ++numFenetre;
  w.__horlogeBanc = () => H.maintenant;
  w.eval(`(() => { const D0 = Date; function Date_(...a) { if (!new.target) return new D0(window.__horlogeBanc()).toString(); return a.length ? new D0(...a) : new D0(window.__horlogeBanc()); }
    Object.setPrototypeOf(Date_, D0); Date_.prototype = D0.prototype; Date_.now = () => window.__horlogeBanc(); window.Date = Date_; })();`);
  let g = 4242 + num * 7919; w.Math.random = () => { g = (g + 0x6D2B79F5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const poser = (f, ms, args, repete) => { const id = ++H.seq; H.file.push({ id, w, t: H.maintenant + Math.max(0, Number(ms) || 0), f, args, repete: repete ? Math.max(1, Number(ms) || 0) : 0 }); return id; };
  const retirer = id => { const i = H.file.findIndex(x => x.id === id); if (i >= 0) H.file.splice(i, 1); };
  w.setTimeout = (f, ms, ...a) => poser(f, ms, a, false); w.clearTimeout = id => retirer(id);
  w.setInterval = (f, ms, ...a) => poser(f, ms, a, true); w.clearInterval = id => retirer(id);
  w.requestAnimationFrame = f => poser(() => f(H.maintenant), 16, [], false); w.cancelAnimationFrame = id => retirer(id);
  // appels à Grist : notés dans l'ordre (le widget enveloppe ensuite ces fonctions, module 05 : il voit les nôtres)
  let gristPose;
  Object.defineProperty(w, 'grist', { configurable: true, enumerable: true, get: () => gristPose, set: v => {
    const api = v && v.docApi;
    if (api) {
      const lt = api.listTables, ft = api.fetchTable, ua = api.applyUserActions;
      api.listTables = (...a) => { noterAppel(w, ['listTables']); return lt(...a); };
      api.fetchTable = (t, ...a) => { const n = noterAppel(w, ['fetchTable', t]); return ft(t, ...a).then(r => r, e => { n.push('refus : ' + premiereLigne(e)); throw e; }); };
      api.applyUserActions = (l, ...a) => { const n = noterAppel(w, ['applyUserActions', JSON.parse(JSON.stringify(l))]); return ua(l, ...a).then(r => { n.push({ retValues: r && r.retValues }); return r; }, e => { n.push('refus : ' + premiereLigne(e)); throw e; }); };
    }
    gristPose = v; } });
  // bibliothèques chargées par le banc (banc.js remplace ensuite save et writeFile) : on enveloppe leur remplaçant pour garder le contenu
  // (window.eval n'est pas touché : evalInterne du banc doit rester un eval direct). La bibliothèque pose window.jspdf ou window.XLSX pendant son
  // exécution ; banc.js remplace save ou writeFile juste après, dans la même tâche : la capture est posée à la microtâche suivante.
  for (const nom of ['jspdf', 'XLSX']) { let val;
    Object.defineProperty(w, nom, { configurable: true, enumerable: true, get: () => val, set: v => { val = v; queueMicrotask(() => brancherCaptures(w)); } }); }
  // messages : #etat et #erreur, à chaque changement
  const etatEl = w.document.getElementById('etat'), errEl = w.document.getElementById('erreur');
  if (etatEl && errEl) {
    let dernier = '';
    const noter = () => { const e = errEl.style.display !== 'none' && errEl.style.display !== '' ? (w.document.getElementById('erreur-texte') || errEl).textContent.trim() : '';
      const m = `état « ${etatEl.textContent} »${e ? ` · erreur « ${e} »` : ''}`; if (m !== dernier) { dernier = m; (w.__messagesBanc ||= []).push(m); } };
    const mo = new w.MutationObserver(noter); mo.observe(etatEl, { childList: true, characterData: true, subtree: true }); mo.observe(errEl, { childList: true, characterData: true, subtree: true, attributes: true });
  }
  w.__numBanc = num;
}
const premiereLigne = e => String(e && e.message || e).split('\n')[0].slice(0, 300);
let journalAppels = [];
function noterAppel(w, a) { const n = [`fenêtre ${w.__numBanc}`, ...a]; journalAppels.push(n); return n; }
function brancherCaptures(w) {
  const A = w.jspdf && w.jspdf.jsPDF && w.jspdf.jsPDF.API;
  if (A && A.save && !A.save.__banc) { const orig = A.save; A.save = function (n) { capturerPDF(w, this, n); return orig.apply(this, arguments); }; A.save.__banc = true; }
  if (w.XLSX && w.XLSX.writeFile && !w.XLSX.writeFile.__banc) { const orig = w.XLSX.writeFile; w.XLSX.writeFile = function (wb, n) { capturerXLSX(w, wb, n); return orig.apply(this, arguments); }; w.XLSX.writeFile.__banc = true; }
}
// Avance l'horloge de ms millisecondes en exécutant, dans l'ordre, les minuteries échues ; laisse au passage Node et les promesses avancer
async function attendre(ms = 1000) {
  const fin = H.maintenant + ms; let tours = 0;
  for (;;) {
    await respirer();
    const prets = H.file.filter(x => x.t <= fin && !x.w.closed); if (!prets.length) break;
    const x = prets.reduce((a, b) => (b.t < a.t || (b.t === a.t && b.id < a.id) ? b : a));
    if (++tours > 20000) { H.exceptions.push('minuteries : plus de 20000 rappels en une attente (boucle ?)'); break; }
    H.maintenant = Math.max(H.maintenant, x.t);
    if (x.repete) x.t = H.maintenant + x.repete; else H.file.splice(H.file.indexOf(x), 1);
    try { typeof x.f === 'function' ? x.f(...x.args) : x.w.eval(String(x.f)); } catch (e) { H.exceptions.push(premiereLigne(e && e.stack ? e : e)); }
  }
  H.maintenant = fin; await respirer();
}
// Laisse s'écouler les promesses et les minuteries réelles (chargement des bibliothèques par banc.js) jusqu'à ce que plus rien ne bouge
async function respirer() {
  let avant = -1;
  for (let i = 0; i < 50; i++) {
    await sleepReel(0); await new Promise(r => setImmediate(r));
    const sig = H.file.length * 1e6 + H.seq + journalAppels.length * 7 + fichiersEnAttente;
    if (sig === avant && i >= 2) break; avant = sig;
  }
}
let fichiersEnAttente = 0;

// =====================================================================
// Chargement du banc avec ces fenêtres préparées
// =====================================================================
const jsdom = require('jsdom'), JSDOMorig = jsdom.JSDOM;
jsdom.JSDOM = class extends JSDOMorig { constructor(...a) { super(...a); preparerFenetre(this.window); } };
const { creer, rejets } = require('./banc.js');
const fichiersBanc = require('./fichiers.js');
const { implForWrapper } = require('jsdom/lib/jsdom/living/generated/utils.js');
const JS = process.env.INSTANTANES_JS ? fs.readFileSync(process.env.INSTANTANES_JS, 'utf8') : fichiersBanc.js, HTML = fichiersBanc.html;

// =====================================================================
// Photo
// =====================================================================
const contenus = new Map();
const empreinte = s => '#' + crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);
const garder = s => { const h = empreinte(s); if (!contenus.has(h)) contenus.set(h, s); return h; };
// HTML rangé une balise par ligne (les écarts se lisent ligne à ligne), espaces resserrés
const normaliserHTML = s => String(s || '').replace(/\s+/g, ' ').replace(/> </g, '><').replace(/></g, '>\n<').trim();
const etapes = [], exportsListe = [], captures = new Map();   // fenêtre → fichiers capturés (contenu)
let etapeCourante = null;
function contenuControles(v) {
  return [...v.querySelectorAll('input, select, textarea, button, [contenteditable]')].map(c => {
    const attrs = [...c.attributes].filter(a => a.name === 'id' || a.name === 'name' || a.name.startsWith('data-')).map(a => `${a.name}=${a.value}`).join(' ');
    const p = [c.tagName.toLowerCase(), attrs];
    if (c.tagName === 'INPUT') p.push(`type=${c.type}`);
    if (c.tagName === 'BUTTON') p.push(`« ${c.textContent.replace(/\s+/g, ' ').trim().slice(0, 80)} »`);
    if ('value' in c && c.tagName !== 'BUTTON') p.push(`valeur=${JSON.stringify(c.value)}`);
    if (c.type === 'checkbox' || c.type === 'radio') p.push(c.checked ? 'coché' : 'non coché');
    if (c.tagName === 'SELECT') p.push(`choix=${c.selectedIndex}`);
    if (c.disabled) p.push('disabled'); if (c.readOnly) p.push('readonly'); if (c.hidden || c.closest('[hidden]')) p.push('hidden');
    return p.join(' ');
  }).join('\n');
}
function tuilesAccueil(v) { return [...v.querySelectorAll('.tuile')].map(t => `${t.dataset.aller || ''}${[...t.attributes].filter(a => /^data-.*onglet$/.test(a.name)).map(a => `/${a.value}`).join('')} | ${t.querySelector('strong') ? t.querySelector('strong').textContent.trim() : ''} | ${t.querySelector('em') ? t.querySelector('em').textContent.trim() : ''}`); }
const messagesDe = E => { const m = E.w.__messagesBanc || []; E.w.__messagesBanc = []; return m; };
function exceptionsDe(E) {
  const L = [...E.erreurs.splice(0).map(x => `${x.type} : ${premiereLigne(x.msg.replace(/^Error: Uncaught \[?/, ''))}`), ...H.exceptions.splice(0).map(x => `minuterie : ${x}`), ...rejets.splice(0).map(x => `rejet non rattrapé : ${premiereLigne(x)}`)];
  return L;
}
// Une étape : ce qui est affiché, et tout ce qui s'est passé depuis l'étape précédente (appels à Grist, messages, fichiers, exceptions)
async function photo(E, cle, extra = {}) {
  await attendre(0);
  const d = E.d, v = d.querySelector('#vue');
  const horsVue = [...d.body.children].filter(x => x.id !== 'racine' && !['SCRIPT', 'STYLE'].includes(x.tagName)).map(x => x.outerHTML).join('');
  const fichiers = (captures.get(E.w) || []).splice(0);
  fichiers.forEach(f => exportsListe.push([`${cle} › ${f.nom}`, f.ref]));
  const e = {
    page: E.S.page, service: E.S.service || null, profil: E.S.profil || null,
    barre: garder(normaliserHTML(d.querySelector('#barre') ? d.querySelector('#barre').innerHTML : '')),
    vue: garder(normaliserHTML(v.innerHTML)),
    controles: garder(contenuControles(v)),
    ...(horsVue ? { horsVue: garder(normaliserHTML(horsVue)) } : {}),
    erreur: E.erreurAffichee(), etat: E.T('#etat'),
    ...(E.S.page === 'menu' ? { tuiles: tuilesAccueil(v) } : {}),
    messages: messagesDe(E), appels: journalAppels.splice(0).map(a => garderAppel(a)),
    fichiers: fichiers.map(f => ({ nom: f.nom, type: f.type, contenu: f.ref })),
    exceptions: exceptionsDe(E), ...extra,
  };
  etapes.push([cle, e]); etapeCourante = cle;
  return e;
}
// les écritures volumineuses (installation, import) vont dans les contenus partagés
const garderAppel = a => { const s = JSON.stringify(a); return s.length > 600 ? garder(JSON.stringify(a, null, 0).replace(/\],\[/g, '],\n[').replace(/","/g, '",\n"')) : a; };

// ----- fichiers produits -----
function noterFichier(w, f) { if (!captures.has(w)) captures.set(w, []); captures.get(w).push(f); }
function capturerPDF(w, doc, nom) {
  try {
    const n = doc.internal.getNumberOfPages(), pages = [];
    for (let i = 1; i <= n; i++) pages.push(`--- page ${i} ---\n` + (doc.internal.pages[i] || []).join('\n'));
    const sortie = doc.output().replace(/\/CreationDate \([^)]*\)/g, '/CreationDate ()').replace(/\/ModDate \([^)]*\)/g, '/ModDate ()').replace(/\/ID \[[^\]]*\]/g, '/ID []');
    noterFichier(w, { nom, type: 'pdf', ref: garder(`${n} page(s) · document complet ${empreinte(sortie)}\n${pages.join('\n')}`) });
  } catch (e) { noterFichier(w, { nom, type: 'pdf', ref: garder('capture impossible : ' + premiereLigne(e)) }); }
}
function capturerXLSX(w, wb, nom) {
  try {
    const t = wb.SheetNames.map(sn => { const ws = wb.Sheets[sn];
      const cellules = Object.keys(ws).filter(k => !k.startsWith('!')).map(k => `${k}=${JSON.stringify({ t: ws[k].t, v: ws[k].v, ...(ws[k].f ? { f: ws[k].f } : {}), ...(ws[k].z ? { z: ws[k].z } : {}), ...(ws[k].l ? { l: ws[k].l } : {}) })}`);
      return `--- feuille ${sn} ---\n${['!ref', '!merges', '!cols', '!rows', '!autofilter', '!freeze'].filter(k => ws[k]).map(k => `${k}=${JSON.stringify(ws[k])}`).join('\n')}\n${cellules.join('\n')}`; });
    noterFichier(w, { nom, type: 'xlsx', ref: garder(t.join('\n')) });
  } catch (e) { noterFichier(w, { nom, type: 'xlsx', ref: garder('capture impossible : ' + premiereLigne(e)) }); }
}
// CSV et autres téléchargements par lien (banc.js les range dans E.fichiers) ; liens et fenêtres notés par leur adresse
function relever(E) {
  for (const f of E.fichiers.splice(0)) {
    if (f.type === 'pdf' || f.type === 'xlsx') continue;   // capturés ci-dessus, avec leur contenu
    if (f.type === 'csv') {
      let texte = '';
      try { const buf = implForWrapper(f.blob)._buffer; texte = buf[0] === 0xFF && buf[1] === 0xFE ? '[UTF-16LE] ' + buf.slice(2).toString('utf16le') : buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF ? '[BOM UTF-8] ' + buf.slice(3).toString('utf8') : buf.toString('utf8'); } catch (e) { texte = 'lecture impossible : ' + premiereLigne(e); }
      noterFichier(E.w, { nom: f.nom, type: /\.json$/i.test(f.nom) ? 'json' : /\.csv$/i.test(f.nom) ? 'csv' : 'fichier', ref: garder(texte.replace(/\r\n/g, '\n')) });
    } else noterFichier(E.w, { nom: f.nom, type: f.type, ref: garder(f.nom) });
  }
}

module.exports = { comparer };

// =====================================================================
// Parcours
// =====================================================================
const D = 1500;   // attente après un geste (temps simulé)
const PROPRIETAIRE = { email: 'proprietaire@educagri.fr', nom: 'proprietaire', acces: 'owners' };
// Toutes les pages de rendre (module 04)
const PAGES = ['menu', 'eleves', 'stats', 'tableaux', 'editeur', 'tableau', 'fregata', 'modifs', 'tarifs', 'pension', 'autorisations', 'cahiers', 'options', 'plans', 'map',
  'discipline', 'elections', 'publipostage', 'modeles', 'dossier', 'examens', 'infirmerie', 'admin', 'acces', 'aide', 'corbeille', 'premiers'];
// Sous-vues ouvertes par un choix (mode, liste, cahier, plan, fiche…) : chacune depuis la page rouverte ; « tous: » = chaque élément trouvé
const COMPLEMENTS = {
  eleves: ['#vers-liste', '[data-classe]', '#vers-fiches', '[data-mois="2026-09-30"]'],
  tableaux: ['#nouveau', '[data-tab-tri="nom"]', 'tous:[data-id]'], tableau: ['[data-feuille="Seconde Pro SAPAT"]'],
  cahiers: ['tous:[data-cahier]'], plans: ['tous:[data-plan]'], map: ['[data-fiche-map]', '[data-mapf="attente"]'], infirmerie: ['[data-sante]'],
  elections: ['tous:[data-elo]', '[data-fiche-el]'], modeles: ['tous:[data-mod-ouvrir]'], publipostage: ['tous:[data-pp-courrier]'],
  pension: ['tous:[data-periode]', '[data-cas="1"]', 'tous:[data-lot]'], discipline: ['#dc-nouveau'], dossier: ['[data-dsc-mode="completer"]', '[data-fiche-dsc]'],
};
// Boutons d'export : texte ou identifiant ; les bascules d'orientation (data-orient) n'en sont pas
const estExport = b => !b.disabled && !b.dataset.orient && (/\b(PDF|CSV|Excel)\b|Télécharger|Exporter|\.json/.test(b.textContent) || /-(csv|pdf|xlsx)\b/.test(b.id || ''));
const clone = o => JSON.parse(JSON.stringify(o));
const I = (E, s) => E.w.__W.evalInterne(s);
const J = (E, s) => JSON.parse(I(E, `JSON.stringify(${s})`) ?? 'null');
async function demarrer(E) { await E.demarrer(); await attendre(3000); relever(E); }
function fermer(E) { H.file = H.file.filter(x => x.w !== E.w); captures.delete(E.w); try { E.w.close(); } catch (e) { /* déjà fermée */ } }
async function clic(E, el, ms = D) { if (typeof el === 'string') el = trouver(E, el); if (!el) return false; el.click(); await attendre(ms); relever(E); return true; }
async function saisir(E, el, v, evs = ['input', 'change'], ms = D) { if (typeof el === 'string') el = trouver(E, el); if (!el) return false; el.value = v; evs.forEach(t => E.ev(el, t)); await attendre(ms); relever(E); return true; }
// Sélecteur stable d'un élément : son id, ou ses attributs data-*, sinon son rang
function selecteur(el, racine) {
  if (el.id) return `#${el.id}`;
  const a = [...el.attributes].filter(x => x.name.startsWith('data-')).map(x => `[${x.name}="${x.value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"]`).join('');
  if (a) return `${el.tagName.toLowerCase()}${el.getAttribute('role') ? `[role="${el.getAttribute('role')}"]` : ''}${a}`;
  return `${el.tagName.toLowerCase()}:rang(${[...racine.querySelectorAll(el.tagName)].indexOf(el)})`;
}
// Dans #vue d'abord, puis dans toute la page (fenêtres posées hors de #vue : pièce du dossier scolaire, notes)
function trouver(E, sel) { const m = /^(\w+):rang\((\d+)\)$/.exec(sel); if (m) return E.d.querySelector('#vue').querySelectorAll(m[1])[Number(m[2])] || null; try { return sel.startsWith('#') ? E.d.querySelector(sel) : E.d.querySelector(`#vue ${sel}`) || E.d.querySelector(sel); } catch (e) { return null; } }
const uniques = L => [...new Set(L)];
const ongletsDe = E => { const v = E.d.querySelector('#vue'); return uniques([...v.querySelectorAll('[role=tab]')].filter(b => !b.disabled).map(b => selecteur(b, v))); };
// Remet un endroit : la page (ou la fiche) rouverte, ses onglets de départ recliqués (le widget garde l'onglet choisi), puis les clics du chemin
async function remettre(E, lieu, chemin) {
  await lieu.ouvrir(); await attendre(D); relever(E);
  if (!lieu.initiaux) lieu.initiaux = E.S.page === lieu.page ? [...E.d.querySelectorAll('#vue [role=tab][aria-selected="true"]')].map(b => selecteur(b, E.d.querySelector('#vue'))) : [];
  else for (const s of lieu.initiaux) await clic(E, s);
  for (const s of chemin) await clic(E, s);
}
// Onglets qui ne changent que l'aide à la saisie ou la partie affichée d'une fiche : les exports n'y sont pas refaits
const ONGLETS_SANS_EXPORT = /data-(pp-groupe|faq|onglet)=/;
// Photo d'un endroit, puis de chaque export qu'il propose (si exports), puis de ses onglets (deux niveaux)
async function releverIci(E, lieu, chemin, cle, opts) {
  await photo(E, cle);
  if (opts.exports && !ONGLETS_SANS_EXPORT.test(cle.split(' › ').pop())) {
    const v = E.d.querySelector('#vue'), L = uniques([...v.querySelectorAll('button, a.bouton')].filter(estExport).map(b => selecteur(b, v)));
    for (const s of L) { const b = trouver(E, s); if (!b) { await remettre(E, lieu, chemin); } if (await clic(E, s, 3000)) await photo(E, `${cle} › export ${s}`); }
    if (L.length) await remettre(E, lieu, chemin);
  }
}
async function parcourirOnglets(E, lieu, chemin, cle, opts, profondeur = 0, deja = new Set()) {
  const L = ongletsDe(E).filter(s => !deja.has(s)).slice(0, 16), vus = new Set([...deja, ...L]);
  for (const s of L) {
    if (!trouver(E, s)) await remettre(E, lieu, chemin);
    const b = trouver(E, s); if (!b || b.disabled) continue;
    await clic(E, b); await releverIci(E, lieu, [...chemin, s], `${cle} › ${s}`, opts);
    if (profondeur < 1 && E.S.page === lieu.page) await parcourirOnglets(E, lieu, [...chemin, s], `${cle} › ${s}`, opts, profondeur + 1, vus);
  }
}
async function parcourirPages(E, profil, opts = {}) {
  for (const p of PAGES) {
    const cle = `${profil} › ${p}`, lieu = { page: p, ouvrir: () => E.ouvrir(p) };
    await remettre(E, lieu, []); await releverIci(E, lieu, [], cle, opts);
    if (E.S.page !== p) continue;
    if (p === 'menu') {
      for (const b of [...E.d.querySelectorAll('#barre [data-barre-service]')].map(x => x.dataset.barreService)) { await clic(E, `#barre [data-barre-service="${b}"]`); await photo(E, `${cle} › espace ${b}`); }
      continue;
    }
    lieu.onglets = ongletsDe(E);
    await parcourirOnglets(E, lieu, [], cle, opts);
    for (const c of COMPLEMENTS[p] || []) {
      await remettre(E, lieu, []);
      const sels = c.startsWith('tous:') ? uniques([...E.d.querySelectorAll(`#vue ${c.slice(5)}`)].map(x => selecteur(x, E.d.querySelector('#vue')))).slice(0, 50) : [c];
      for (const s0 of sels) {
        if (!trouver(E, s0)) await remettre(E, lieu, []);
        const el = trouver(E, s0); if (!el) continue; const s = c.startsWith('tous:') ? s0 : selecteur(el, E.d.querySelector('#vue'));
        await clic(E, el); await releverIci(E, lieu, [s], `${cle} › ${s}`, opts);
        await parcourirOnglets(E, lieu, [s], `${cle} › ${s}`, opts, 0, new Set(lieu.onglets));
      }
    }
  }
}
// La fiche d'un élève, chacun de ses onglets
async function parcourirFiche(E, profil, dossier, opts = {}) {
  const id = J(E, `(S.eleves.find(e => String(e[COL.dossier]) === ${JSON.stringify(String(dossier))}) || {}).id ?? null`);
  const cle = `${profil} › fiche ${dossier}`, lieu = { page: 'eleves', ouvrir: () => I(E, `ouvrirFiche(${JSON.stringify(id)})`) };
  if (id === null) { await photo(E, `${cle} (élève non lisible)`); return; }
  await remettre(E, lieu, []); await releverIci(E, lieu, [], cle, opts);
  if (E.S.page === 'eleves') await parcourirOnglets(E, lieu, [], cle, opts);
}

// =====================================================================
// Écritures : installation, utilisateurs, import FREGATA, puis un scénario fixe de gestes
// =====================================================================
const PROFILS = [['Administrateur', 'admin2'], ['Infirmier', 'infirmier'], ['CPE', 'cpe'], ['Direction', 'direction'], ['Intendance', 'intendance'], ['Vie scolaire', 'viesco'],
  ['Secrétariat', 'secretariat'], ['Enseignant', 'prof'], ['Direction', 'lecteur']];
const utilisateurDe = n => ({ email: `${n}@educagri.fr`, nom: n, acces: n === 'lecteur' ? 'viewers' : 'editors' });
const fichierDepose = (chemin, nom) => { const buf = fs.readFileSync(chemin); return { name: nom, size: buf.length, type: '', arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), text: async () => buf.toString('utf8') }; };
function deposer(E, sel, f) { const inp = trouver(E, sel); if (!inp) throw new Error(`introuvable : ${sel}`); Object.defineProperty(inp, 'files', { value: [f], configurable: true }); E.ev(inp, 'change'); }
// Trois élèves variés, choisis sur les réponses du formulaire (numéros de dossier) : interne mineur avec deux responsables ; étudiant de BTS
// externe ou maître au pair ; demi-pensionnaire avec un PAI ou un PAP
function elevesChoisis(db) {
  const c = db.Demarche_143979_champs, n = c.id.length, L = [...Array(n).keys()].sort((a, b) => c.dossier_number[a] - c.dossier_number[b]);
  const pr = (f, k = 0) => String(c.dossier_number[L.filter(f)[k] ?? L[k]]);
  return [pr(i => c.quel_est_le_regime_de_l_eleve[i] === 'Interne' && !/^BTS/.test(c.quelle_est_la_classe_de_l_inscription[i]) && !!c.nom_de_famille_du_responsable_ou_referent_n_2[i]),
    pr(i => /^BTS/.test(c.quelle_est_la_classe_de_l_inscription[i]) && /Externe|Maître au pair/.test(c.quel_est_le_regime_de_l_eleve[i])),
    pr(i => c.quel_est_le_regime_de_l_eleve[i] === 'Demi-pensionnaire' && (c.votre_enfant_possede_t_il_un_plan_d_accompagnement_individualise_pai[i] === 1 || c.votre_enfant_possede_t_il_un_plan_d_accompagnement_personnalise_pap[i] === 1))];
}
const exiger = (E, sel) => { const el = trouver(E, sel); if (!el) throw new Error(`introuvable : ${sel}`); return el; };
async function geste(E, cle, fn) {
  let issue = 'fait';
  try { await fn(); } catch (e) { issue = 'impossible : ' + premiereLigne(e); }
  await attendre(D); relever(E); await photo(E, `écritures › ${cle}`, { geste: issue });
}
const idDe = (E, dossier) => J(E, `(S.eleves.find(e => String(e[COL.dossier]) === ${JSON.stringify(String(dossier))}) || {}).id ?? null`);
async function scenarioEcritures(choisis) {
  const E = creer({ js: JS, html: HTML, utilisateur: { ...PROPRIETAIRE } }); await demarrer(E); await photo(E, 'écritures › démarrage');
  const [eA, eB, eC] = choisis;
  await geste(E, '01 installation des profils', async () => { E.ouvrir('admin'); await attendre(D); await saisir(E, exiger(E, '#adm-email'), PROPRIETAIRE.email); await clic(E, exiger(E, '#adm-installer'), 6000); });
  await geste(E, '02 utilisateurs', async () => {
    await saisir(E, exiger(E, '#nv-lot'), [...PROFILS.map(([p, n]) => `${n} ; ${n}@educagri.fr ; ${p}`), 'Inconnu ; x@y.fr ; Profil inexistant'].join('\n'));
    await clic(E, exiger(E, '#nv-lot-ajouter'), 3000); });
  await geste(E, '03 import FREGATA', async () => { E.ouvrir('fregata'); await attendre(D); deposer(E, '#f-fichier', fichierDepose(fichiersBanc.fregata, 'Apprenants.csv')); await attendre(6000); });
  await geste(E, '04 mouvements FREGATA (deux clics)', async () => { await clic(E, exiger(E, '#f-mouvements')); await clic(E, exiger(E, '#f-mouvements'), 3000); });
  await geste(E, '05 décision FREGATA (corriger avec FREGATA)', async () => { await clic(E, exiger(E, '[data-act="prendre"]'), 3000); });
  await geste(E, '06 décision FREGATA (laisser tel quel)', async () => { await clic(E, exiger(E, '[data-act="laisser"]'), 3000); });
  await geste(E, '07 correction de fiche (téléphone)', async () => {
    I(E, `ouvrirFiche(${JSON.stringify(idDe(E, eA))})`); await attendre(D); await clic(E, exiger(E, '#fi-modifier'));
    await saisir(E, exiger(E, 'input[data-col="numero_de_telephone_de_l_eleve"]'), '06 39 98 99 01'); await clic(E, exiger(E, '#ed-valider'), 3000); });
  await geste(E, '08 ↶ Annuler', async () => { await clic(E, exiger(E, '#annuler-derniere'), 3000); });
  await geste(E, '09 correction de fiche (adresse du responsable 1)', async () => {
    I(E, `ouvrirFiche(${JSON.stringify(idDe(E, eA))})`); await attendre(D); await clic(E, exiger(E, '#fi-modifier'));
    const q = p => exiger(E, `[data-adr="adresse_du_responsable_ou_referent_n_1"][data-part="${p}"]`);
    q('rue').value = '12 rue des Essais'; q('cp').value = '12990'; q('ville').value = 'Testville'; await clic(E, exiger(E, '#ed-valider'), 3000); });
  await geste(E, '10 pièce du dossier scolaire (reçue)', async () => {
    E.ouvrir('dossier'); await attendre(D); await clic(E, exiger(E, '[data-dsc-e][data-dsc-p="livret"]'));
    await clic(E, exiger(E, '[data-pop-etat="recu"]')); await clic(E, exiger(E, '#pop-ok'), 3000); });
  await geste(E, '11 chambre (plan d’internat)', async () => {
    E.ouvrir('plans'); await attendre(D); await clic(E, exiger(E, '[data-plan="filles"]'));
    const s = exiger(E, 'select[data-placer="CH 1"]'); await saisir(E, s, s.options[1].value, ['change'], 3000); });
  await geste(E, '12 tarif (repas au ticket)', async () => {
    E.ouvrir('tarifs'); await attendre(D); await clic(E, exiger(E, '[data-otar="tarifs"]'));
    await saisir(E, exiger(E, 'input[data-k="repasTicket"]'), '4,6'); await clic(E, exiger(E, '#tar-enregistrer'), 3000); });
  await geste(E, '13 tableau de travail (création)', async () => {
    E.ouvrir('tableaux'); await attendre(D); await clic(E, exiger(E, '#nouveau'));
    await saisir(E, exiger(E, '#ed-nom'), 'Sortie pédagogique'); await clic(E, exiger(E, '#ed-ajouter'));
    const cols = E.d.querySelectorAll('#ed-colonnes [data-champ="nom"]'); if (!cols.length) throw new Error('introuvable : colonne ajoutée');
    await saisir(E, cols[cols.length - 1], 'Autorisation signée'); await clic(E, exiger(E, '#ed-enregistrer'), 3000); });
  await geste(E, '14 tableau de travail (saisie d’une cellule)', async () => {
    const c = exiger(E, '#tab-corps td.t input, #tab-corps td.t select'); await saisir(E, c, 'oui', ['change'], 3000); });
  await geste(E, '15 modèle de document (titre)', async () => {
    E.ouvrir('modeles'); await attendre(D); await clic(E, exiger(E, '[data-mod-ouvrir="effectifs"]'));
    await saisir(E, exiger(E, 'input[data-mod="titre"]'), 'Effectif de l’année (essai du banc)'); await clic(E, exiger(E, '#mod-enregistrer'), 3000); });
  await geste(E, '16 publipostage (courrier dupliqué)', async () => { E.ouvrir('publipostage'); await attendre(D); await clic(E, exiger(E, '#pp-dupliquer'), 3000); });
  await geste(E, '17 publipostage (courriels)', async () => { await clic(E, exiger(E, '#pp-mails'), 3000); });
  await geste(E, '18 autorisation (fiche, vie scolaire)', async () => {
    I(E, `ouvrirFiche(${JSON.stringify(idDe(E, eB))})`); await attendre(D); await clic(E, exiger(E, '[data-onglet="vie"]'));
    const a = exiger(E, '[data-aut]'); if (a.tagName === 'SELECT') await saisir(E, a, [...a.options].find(o => o.value !== a.value).value, ['change']); else await clic(E, a);
    await clic(E, exiger(E, '#vie-enregistrer'), 3000); });
  await geste(E, '19 maître au pair (recruté)', async () => { E.ouvrir('map'); await attendre(D); await clic(E, exiger(E, '[data-map-recruter]'), 3000); });
  await geste(E, '20 ↶ Annuler', async () => { await clic(E, exiger(E, '#annuler-derniere'), 3000); });
  await geste(E, '21 pièce du dossier scolaire (non conforme, élève C)', async () => {
    I(E, `ouvrirFiche(${JSON.stringify(idDe(E, eC))})`); await attendre(D); await clic(E, exiger(E, '[data-onglet="dossier"]'));
    await clic(E, exiger(E, '[data-dsc-e][data-dsc-p]')); await clic(E, exiger(E, '[data-pop-etat="probleme"]')); await clic(E, exiger(E, '#pop-ok'), 3000); });
  // deux profils, règles d'accès en place : la vie scolaire (autorisation, chambre) et un enseignant (tableau de travail ; une page refusée)
  const base = { db: E.db, formules: E.formules };
  for (const [n, gestes] of [['viesco', async V => {
    await geste(V, '22 vie scolaire : autorisation (fiche)', async () => {
      I(V, `ouvrirFiche(${JSON.stringify(idDe(V, eA))})`); await attendre(D); await clic(V, exiger(V, '[data-onglet="vie"]'));
      const a = exiger(V, '[data-aut]'); if (a.tagName === 'SELECT') await saisir(V, a, [...a.options].find(o => o.value !== a.value).value, ['change']); else await clic(V, a);
      await clic(V, exiger(V, '#vie-enregistrer'), 3000); });
    await geste(V, '23 vie scolaire : chambre', async () => {
      V.ouvrir('plans'); await attendre(D); await clic(V, exiger(V, '[data-plan="garcons"]'));
      const s = exiger(V, 'select[data-placer="CH 2"]'); await saisir(V, s, s.options[1].value, ['change'], 3000); });
    await geste(V, '24 vie scolaire : ↶ Annuler', async () => { await clic(V, exiger(V, '#annuler-derniere'), 3000); });
  }], ['prof', async V => {
    await geste(V, '25 enseignant : tableau de travail', async () => {
      V.ouvrir('tableaux'); await attendre(D); await clic(V, exiger(V, '#nouveau'));
      await saisir(V, exiger(V, '#ed-nom'), 'Liste de classe (enseignant)'); await clic(V, exiger(V, '#ed-enregistrer'), 3000); });
    await geste(V, '26 enseignant : page des tarifs refusée', async () => { V.ouvrir('tarifs'); await attendre(D); });
  }]]) {
    const V = creer({ js: JS, html: HTML, db: base.db, formules: base.formules, utilisateur: utilisateurDe(n) }); V.activerACL(); await demarrer(V); await photo(V, `écritures › profil ${n}`);
    await gestes(V); V.desactiverACL(); fermer(V);
  }
  fermer(E);
  return { db: base.db, formules: base.formules };
}

// =====================================================================
// Lots : chacun part d'un état connu, avec son horloge ; ils peuvent tourner en parallèle (processus séparés), le résultat ne dépend pas de l'ordre
// =====================================================================
const LOTS = [
  { nom: 'avant installation · propriétaire', avant: true, utilisateur: PROPRIETAIRE },
  { nom: 'avant installation · éditeur', avant: true, utilisateur: { email: 'editeur@educagri.fr', nom: 'editeur', acces: 'editors' } },
  { nom: 'écritures', ecritures: true },
  { nom: '(propriétaire)', utilisateur: PROPRIETAIRE, exports: true },
  ...PROFILS.map(([p, n]) => ({ nom: n === 'lecteur' ? `${p} · lecteur Grist (consultation seule)` : p, utilisateur: utilisateurDe(n) })),
  { nom: 'compte non déclaré', utilisateur: { email: 'intrus@educagri.fr', nom: 'intrus', acces: 'editors' } },
];
async function executerLot(lot, base) {
  if (lot.ecritures) {
    const choisis = elevesChoisis(JSON.parse(fs.readFileSync(path.join(__dirname, 'donnees', 'db.json'), 'utf8')));
    const fin = await scenarioEcritures(choisis);
    return { base: { db: fin.db, formules: fin.formules, horloge: H.maintenant, choisis } };
  }
  const choisis = lot.avant ? elevesChoisis(JSON.parse(fs.readFileSync(path.join(__dirname, 'donnees', 'db.json'), 'utf8'))) : base.choisis;
  if (!lot.avant) H.maintenant = base.horloge;
  const E = lot.avant ? creer({ js: JS, html: HTML, utilisateur: { ...lot.utilisateur } }) : creer({ js: JS, html: HTML, db: clone(base.db), formules: clone(base.formules), utilisateur: { ...lot.utilisateur } });
  if (!lot.avant) E.activerACL();
  await demarrer(E); await photo(E, `${lot.nom} › démarrage`);
  await parcourirPages(E, lot.nom, { exports: !!lot.exports });
  for (const d of choisis) await parcourirFiche(E, lot.nom, d, { exports: !!lot.exports });
  fermer(E);
  return {};
}
const resultatLot = extra => ({ etapes, exports: exportsListe, contenus: Object.fromEntries(contenus), ...extra });

// Mode interne : un lot dans ce processus (node banc/instantanes.js --lot <numéro> <base.json|-> <sortie.json>)
async function lotSeul(num, fBase, sortie) {
  const base = fBase === '-' ? null : JSON.parse(fs.readFileSync(fBase, 'utf8'));
  const extra = await executerLot(LOTS[num], base);
  fs.writeFileSync(sortie, JSON.stringify(resultatLot(extra)));
}
// Lance des lots en parallèle (au plus PARALLELE à la fois), rend leurs résultats dans l'ordre demandé
const PARALLELE = Math.max(1, Number(process.env.INSTANTANES_PARALLELE) || Math.min(4, require('os').cpus().length));
async function lancerLots(nums, fBase, dossier) {
  const { spawn } = require('child_process'); const res = new Array(nums.length); let suivant = 0;
  const un = async () => {
    while (suivant < nums.length) {
      const k = suivant++, num = nums[k], sortie = path.join(dossier, `lot_${num}.json`), t = dateNode();
      const code = await new Promise(r => { const p = spawn(process.execPath, [__filename, '--lot', String(num), fBase, sortie], { stdio: ['ignore', 'inherit', 'inherit'], env: process.env }); p.on('exit', r); });
      if (code !== 0) throw new Error(`lot « ${LOTS[num].nom} » : échec (code ${code})`);
      res[k] = JSON.parse(fs.readFileSync(sortie, 'utf8')); fs.unlinkSync(sortie);
      console.log(`  lot « ${LOTS[num].nom} » : ${res[k].etapes.length} étapes, ${Math.round((dateNode() - t) / 1000)} s`);
    }
  };
  await Promise.all(Array.from({ length: PARALLELE }, un));
  return res;
}
async function principal(sortie) {
  const t0 = dateNode(), dossier = fs.mkdtempSync(path.join(path.dirname(sortie), '.instantanes-lots-'));   // résultats des lots, à côté de la photo, retirés à la fin
  try {
    const nEcr = LOTS.findIndex(l => l.ecritures), avant = LOTS.map((l, i) => i).filter(i => LOTS[i].avant || LOTS[i].ecritures), apres = LOTS.map((l, i) => i).filter(i => !avant.includes(i));
    const r1 = await lancerLots(avant, '-', dossier);
    const fBase = path.join(dossier, 'base.json'); fs.writeFileSync(fBase, JSON.stringify(r1[avant.indexOf(nEcr)].base));
    const r2 = await lancerLots(apres, fBase, dossier);
    const parLot = new Map([...avant.map((n, i) => [n, r1[i]]), ...apres.map((n, i) => [n, r2[i]])]);
    const tous = LOTS.map((l, i) => parLot.get(i));
    const C = {}; tous.forEach(r => Object.assign(C, r.contenus));
    const E = tous.flatMap(r => r.etapes), X = tous.flatMap(r => r.exports);
    const cles = new Map(); E.forEach(x => { const n = (cles.get(x[0]) || 0) + 1; cles.set(x[0], n); if (n > 1) x[0] += ` (${n})`; });
    const ecritures = E.reduce((s, [, e]) => s + e.appels.filter(a => (Array.isArray(a) ? a : [, a])[1] === 'applyUserActions' || (typeof a === 'string' && /applyUserActions/.test(C[a] || ''))).length, 0);
    const compter = re => E.reduce((s, [, e]) => s + e.appels.filter(a => { const t = Array.isArray(a) ? a[1] : (C[a] || '').slice(0, 80); return re.test(t); }).length, 0);
    const pagesDe = {}; E.forEach(([k, e]) => { (pagesDe[k.split(' › ')[0]] ??= new Set()).add(e.page); });
    const pagesProfils = Object.entries(pagesDe).filter(([l]) => l !== 'écritures').reduce((n, [, x]) => n + x.size, 0);
    const couverture = {
      lots: LOTS.length, profils: LOTS.filter(l => !l.ecritures).length, etapes: E.length,
      vues: E.filter(([k]) => !/› export /.test(k)).length, pagesAtteintesProfilsCumules: pagesProfils,
      pagesParProfil: Object.fromEntries(Object.entries(pagesDe).filter(([l]) => l !== 'écritures').map(([l, x]) => [l, x.size])),
      pages: new Set(E.map(([, e]) => e.page)).size, fiches: E.filter(([k]) => /› fiche \d+/.test(k)).length,
      exports: X.length, exportsDistincts: new Set(X.map(x => x[1])).size, gestesEcriture: E.filter(([k]) => /^écritures › \d\d /.test(k)).length,
      appelsApplyUserActions: compter(/applyUserActions/), appelsFetchTable: compter(/fetchTable/), appelsListTables: compter(/listTables/),
      messages: E.reduce((s, [, e]) => s + e.messages.length, 0), exceptions: E.reduce((s, [, e]) => s + e.exceptions.length, 0), contenus: Object.keys(C).length,
    };
    void ecritures;
    const photoJSON = { outil: 'banc/instantanes.js', horloge: new Date(BASE).toISOString(), duree: Math.round((dateNode() - t0) / 1000), couverture, etapes: E, exports: X, contenus: Object.fromEntries(Object.entries(C).sort()) };
    fs.writeFileSync(sortie, JSON.stringify(photoJSON, null, 1));
    console.log(`couverture : ${JSON.stringify(couverture)}`);
    console.log(`${(fs.statSync(sortie).size / 1e6).toFixed(1)} Mo · ${photoJSON.duree} s → ${sortie}`);
  } finally { fs.rmSync(dossier, { recursive: true, force: true }); }
}
if (require.main === module) {
  const run = process.argv[2] === '--lot' ? lotSeul(Number(process.argv[3]), process.argv[4], process.argv[5]) : principal(path.resolve(process.argv[2]));
  run.then(() => process.exit(0), e => { console.error('ÉCHEC', e && e.stack || e); process.exit(1); });
}
