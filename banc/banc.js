// Banc d'essai du widget : jsdom + faux Grist (formules déclencheurs, formules de droits, permissions avancées simulées)
const fs = require('fs'), path = require('path'), { JSDOM, VirtualConsole } = require('jsdom');
const DB0 = fs.readFileSync(path.join(__dirname, 'donnees', 'db.json'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const crypto = require('crypto'), LIB = path.join(__dirname, '..', 'lib'), libLues = new Map();
const lireLib = chemin => { if (!libLues.has(chemin)) libLues.set(chemin, fs.readFileSync(path.join(LIB, chemin))); return libLues.get(chemin); };

function creer({ js, html, utilisateur = { email: 'proprietaire@educagri.fr', nom: 'proprietaire', acces: 'owners' }, acl = false, db: dbInit = null, formules: formulesInit = null, reglages = null, sortie = null, source = 'Demarche_143979_champs' } = {}) {
  const db = dbInit || JSON.parse(DB0);
  // réglages déjà transférés dans les tables du document de Beauregard (démarche 143979) : remis dans les tables de paramètres à leur création
  const FIX = require('path').join(__dirname, 'donnees', 'reglages_beauregard.json');
  const reglagesDoc = reglages !== null ? reglages : (String(((db.Sync_metadata || {}).demarche_number || [])[0] || '') === '143979' && fs.existsSync(FIX) ? JSON.parse(fs.readFileSync(FIX, 'utf8')) : null);
  if (reglagesDoc) Object.entries(reglagesDoc).forEach(([t, L]) => { if (db[t]) return;
    db[t] = { id: L.map((_, i) => i + 1), Cle: L.map(l => l.Cle), Valeur: L.map(l => l.Valeur), Modifie_le: L.map(() => null), Modifie_par: L.map(() => '') }; });
  const formules = formulesInit || {};                 // table → colonne → { formula, isFormula, recalcWhen }
  const appels = { listTables: 0, fetchTable: 0, applyUserActions: 0, actions: 0, parTable: {} };
  const erreurs = [];                  // exceptions non rattrapées, rejets, console.error
  const fichiers = [];                 // téléchargements (CSV, PDF, XLSX)
  let avert = [];                      // avertissements de jspdf-autotable (tableau plus large que la page, console de la page) : rattachés au PDF produit
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => erreurs.push({ type: 'jsdom', msg: String(e.detail && e.detail.stack || e.stack || e.message || e) }));
  vc.on('error', (...a) => { const m = a.map(String).join(' '); if (/could not fit page|autotable|jsPDF/i.test(m)) avert.push(m); else erreurs.push({ type: 'console.error', msg: m }); });
  vc.on('warn', (...a) => { const m = a.map(String).join(' '); if (/could not fit page|autotable|jsPDF/i.test(m)) avert.push(m); else erreurs.push({ type: 'console.warn', msg: m }); });
  vc.on('log', (...a) => { const m = a.map(String).join(' '); if (/could not fit page|will not be (able to print|drawn correctly)/i.test(m)) avert.push(m); });   // jspdf-autotable 5 avertit par console.log
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc, url: 'https://grist.numerique.gouv.fr/widget' });
  const w = dom.window, d = w.document;
  w.addEventListener('error', e => erreurs.push({ type: 'window.onerror', msg: String(e.error && e.error.stack || e.message) }));
  w.addEventListener('unhandledrejection', e => erreurs.push({ type: 'rejet', msg: String(e.reason && e.reason.stack || e.reason) }));

  // ---------- formules simulées ----------
  const valeurFormule = (f, t, i) => {
    if (f === 'NOW()') return Date.now() / 1000;
    if (f === 'user.Email') return utilisateur.email;
    if (/user\.Name/.test(f)) return `${utilisateur.nom || ''}${utilisateur.email ? ` (${utilisateur.email})` : ''}`;
    const m = /^Droits_profils\.lookupOne\(Profil=\$Profil\)\.(\w+) or "Aucun"$/.exec(f);
    if (m) { const P = db.Droits_profils; if (!P) return 'Aucun'; const k = P.Profil.indexOf(db[t].Profil[i]); return k < 0 ? 'Aucun' : (P[m[1]] ? P[m[1]][k] : '') || 'Aucun'; }
    return null;   // formule non simulée (ex. colonne Eleve)
  };
  const calculer = t => { const F = formules[t] || {}; for (const [c, f] of Object.entries(F)) if (f.isFormula) { if (!(c in db[t])) db[t][c] = []; db[t][c] = db[t].id.map((_, i) => valeurFormule(f.formula, t, i)); } };
  const declencher = (t, i, creation, champs) => { const F = formules[t] || {};
    for (const [c, f] of Object.entries(F)) { if (f.isFormula || !f.formula || c in champs) continue;
      if (creation || f.recalcWhen === 2) { if (!(c in db[t])) db[t][c] = db[t].id.map(() => null); db[t][c][i] = valeurFormule(f.formula, t, i); } } };

  // ---------- permissions avancées simulées (à partir des règles que le widget fait saisir) ----------
  let REGLES = null;
  const accesUtilisateur = () => {   // propriété d'utilisateur « Acces » : ligne de Utilisateurs dont Email == user.Email (comparaison exacte)
    const U = db.Utilisateurs; if (!U) return {}; calculer('Utilisateurs'); const i = U.Email.indexOf(utilisateur.email); if (i < 0) return {};
    return Object.fromEntries(Object.keys(U).map(k => [k, U[k][i]]));
  };
  const jsCondition = c => c.replace(/([\w.]+) not in (\[[^\]]*\])/g, '!$2.includes($1)').replace(/([\w.]+) in (\[[^\]]*\])/g, '$2.includes($1)').replace(/\bnot \(/g, '!(').replace(/ and /g, ' && ').replace(/ or /g, ' || ').replace(/ == /g, ' === ').replace(/ != /g, ' !== ');
  // newRec (comme dans Grist) : pour C, la ligne créée (= rec) ; pour U, la ligne après la modification ; pour D et R, la ligne telle qu'elle est (= rec)
  const evalCond = (c, rec, newRec = rec) => { const user = { Email: utilisateur.email, Name: utilisateur.nom, Access: utilisateur.acces, Acces: new Proxy(accesUtilisateur(), { get: (o, k) => o[k] ?? '' }) };
    return Function('user', 'rec', 'newRec', 'OWNER', 'EDITOR', 'VIEWER', `return (${jsCondition(c)});`)(user, rec || {}, newRec || rec || {}, 'owners', 'editors', 'viewers'); };
  // décision d'une règle de colonnes : true (vert), false (rouge), null (aucune ligne ne tranche : la règle de table décide)
  const droitColonne = (t, bit, rec, colonne, newRec = rec) => {
    if (!acl || !REGLES) return null;
    const blocsCol = REGLES.filter(b => !b.vide && b.tables.includes(t) && (b.colonnes || []).includes(colonne));
    if (blocsCol.length && utilisateur.acces === 'owners' && (bit === 'R' || bit === 'U')) return true;   // ligne du propriétaire « +RU » ajoutée par Grist en tête de la règle de colonnes
    for (const b of blocsCol) for (const [cond, perms, type] of b.regles) {
      if (!perms.split(' ').includes(bit)) continue; let ok; try { ok = evalCond(cond, rec, newRec); } catch (e) { ok = false; } if (ok) return type === 'autoriser'; }
    return null;
  };
  // droit (R, C, U, D) sur une table pour une ligne donnée ; colonnes = règle de colonnes éventuelle
  const droit = (t, bit, rec, colonne = null, newRec = rec) => {
    if (!acl || !REGLES) return true;
    if (colonne) { const c = droitColonne(t, bit, rec, colonne, newRec); return c === null ? true : c; }   // pas de règle de colonne : c'est la règle de table (ligne) qui décide
    const blocs = REGLES.filter(b => !b.vide && b.tables.includes(t) && !b.colonnes);
    if (blocs.length && utilisateur.acces === 'owners') return true;   // règle du propriétaire ajoutée par Grist (case « seed rules ») en tête de chaque table
    for (const b of blocs) for (const [cond, perms, type] of b.regles) { if (!perms.split(' ').includes(bit)) continue; let ok; try { ok = evalCond(cond, rec, newRec); } catch (e) { ok = false; } if (ok) return type === 'autoriser'; }
    return utilisateur.acces === 'owners' || utilisateur.acces === 'editors' || (utilisateur.acces === 'viewers' && bit === 'R');
  };
  // visibilité d'une table : refusée seulement si une règle sans « rec. » refuse R avant toute autre
  const visible = t => { if (!acl || !REGLES) return true; if (t.startsWith('_grist') || utilisateur.acces === 'owners') return t.startsWith('_grist') ? utilisateur.acces === 'owners' : true;
    for (const b of REGLES.filter(b => !b.vide && b.tables.includes(t) && !b.colonnes)) for (const [cond, perms, type] of b.regles) { if (!perms.split(' ').includes('R')) continue;
      if (/\brec\./.test(cond)) return true; let ok; try { ok = evalCond(cond, {}); } catch (e) { ok = false; } if (ok) return type === 'autoriser'; }
    return true; };
  const ligne = (t, i) => Object.fromEntries(Object.keys(db[t]).map(k => [k, db[t][k][i]]));
  const refus = [], ecrits = [];
  const refuser = (quoi, t) => { refus.push(`${quoi} ${t} [page ${w.__W.S.page}]`); const e = new Error(`Blocked by ${quoi} access rules`); e.table = t; throw e; };

  // ---------- actions ----------
  const nextId = t => Math.max(0, ...(db[t].id || [])) + 1;
  const ajouter = (t, f, idVoulu = null) => { if (!db[t]) throw new Error(`Invalid table id ${t}`);
    if (idVoulu && db[t].id.includes(idVoulu)) throw new Error(`Row id ${idVoulu} already exists in ${t}`);
    const id = idVoulu || nextId(t); for (const k of Object.keys(db[t])) db[t][k].push(k === 'id' ? id : null);
    const i = db[t].id.length - 1;
    for (const [k, v] of Object.entries(f)) { if (!(k in db[t])) throw new Error(`Invalid column id ${t}.${k}`); db[t][k][i] = v; }
    declencher(t, i, true, f); calculer(t);
    if (!droit(t, 'C', ligne(t, i))) { for (const k of Object.keys(db[t])) db[t][k].pop(); refuser('table create', t); }
    return id; };
  const act = a => {
    const [op, t, ...r] = a; appels.actions++; appels.parTable[t] = (appels.parTable[t] || 0) + 1; ecrits.push(`${op.replace(/^Bulk/, '').replace('Record', '')} ${t}`);
    const structure = ['AddTable', 'AddColumn', 'ModifyColumn', 'RemoveTable', 'RemoveColumn'].includes(op);
    if (structure && acl && utilisateur.acces !== 'owners') { refus.push(`STRUCTURE ${op} ${t}${typeof r[0] === 'string' ? '.' + r[0] : ''} [page ${w.__W.S.page}]`); throw new Error('Blocked by access rules: structure'); }
    if (op === 'AddTable') { if (db[t]) throw new Error(`Table ${t} already exists`); db[t] = { id: [] }; formules[t] = {}; r[0].forEach(c => { db[t][c.id] = []; if (c.formula) formules[t][c.id] = { formula: c.formula, isFormula: !!c.isFormula }; });
      // document de Beauregard : ses réglages sont déjà rangés dans les tables de paramètres (transférés en v50.9, module de reprise retiré en alpha 0.62)
      const R = reglagesDoc && reglagesDoc[t]; if (R && db[t].Cle && db[t].Valeur) R.forEach((l, i) => { db[t].id.push(i + 1); Object.keys(db[t]).filter(c => c !== 'id').forEach(c => db[t][c].push(c === 'Cle' ? l.Cle : c === 'Valeur' ? l.Valeur : null)); });
      return; }
    if (!db[t]) throw new Error(`Invalid table id ${t}`);
    if (op === 'AddColumn') { if (r[0] in db[t]) throw new Error(`Column ${r[0]} already exists`); db[t][r[0]] = db[t].id.map(() => null); if (r[1] && r[1].formula) (formules[t] ??= {})[r[0]] = { formula: r[1].formula, isFormula: !!r[1].isFormula }; calculer(t); return; }
    if (op === 'ModifyColumn') { if (!(r[0] in db[t])) throw new Error(`Invalid column ${t}.${r[0]}`); const f = ((formules[t] ??= {})[r[0]] ??= {}); Object.assign(f, r[1]); calculer(t); return; }
    if (op === 'AddRecord') return ajouter(t, r[1], r[0]);
    if (op === 'BulkAddRecord') return r[0].map((idv, i) => ajouter(t, Object.fromEntries(Object.entries(r[1]).map(([k, v]) => [k, v[i]])), idv));
    if (op === 'UpdateRecord') { const i = db[t].id.indexOf(r[0]); if (i < 0) throw new Error(`Invalid row id ${r[0]} in ${t}`);
      // comme Grist : pour chaque colonne modifiée, la règle de colonnes décide d'abord (vert ou rouge), sinon la règle de table ; rec = avant, newRec = après
      const avant = ligne(t, i), apres = { ...avant, ...r[1] }, cols = Object.keys(r[1]), parCol = Object.fromEntries(cols.map(k => [k, droitColonne(t, 'U', avant, k, apres)]));
      if (!cols.length || cols.some(k => parCol[k] !== true)) { if (!droit(t, 'U', avant, null, apres)) refuser('table update', t); }
      for (const [k, v] of Object.entries(r[1])) { if (!(k in db[t])) throw new Error(`Invalid column id ${t}.${k}`); if (parCol[k] === false) refuser('column update', t); db[t][k][i] = v; }
      declencher(t, i, false, r[1]); calculer(t); return; }
    if (op === 'BulkUpdateRecord') { r[0].forEach((id, j) => act(['UpdateRecord', t, id, Object.fromEntries(Object.entries(r[1]).map(([k, v]) => [k, v[j]]))])); return; }
    if (op === 'RemoveRecord' || op === 'BulkRemoveRecord') { const ids = op === 'RemoveRecord' ? [r[0]] : r[0];
      ids.forEach(id => { const i = db[t].id.indexOf(id); if (i >= 0 && !droit(t, 'D', ligne(t, i))) refuser('table delete', t); });
      const garder = db[t].id.map(id => !ids.includes(id)); for (const k of Object.keys(db[t])) db[t][k] = db[t][k].filter((_, i) => garder[i]); return; }
    throw new Error('action inconnue ' + op);
  };
  let rappel = null, rappelLigne = null;
  w.grist = { ready() {}, onRecord(f) { rappelLigne = f; }, onRecords(f) { rappel = f; }, setCursorPos() {},
    docApi: {
      listTables: async () => { appels.listTables++; return Object.keys(db).filter(t => !t.startsWith('_') && visible(t)); },
      fetchTable: async t => { appels.fetchTable++; appels.parTable['lire:' + t] = (appels.parTable['lire:' + t] || 0) + 1;
        if (!db[t] && t === '_grist_ACLResources') db[t] = { id: [1], tableId: ['*'], colIds: ['*'] };
        if (!db[t] && t === '_grist_ACLRules') db[t] = { id: [1, 2], resource: [1, 1], aclFormula: ['user.Access in [EDITOR, OWNER]', 'user.Access in [VIEWER]'], userAttributes: ['', ''] };
        if (!db[t]) throw new Error(`Table not found "${t}"`);
        calculer(t);
        if (!acl || !REGLES) return JSON.parse(JSON.stringify(db[t]));
        if (t.startsWith('_grist_ACL')) { const c = JSON.parse(JSON.stringify(db[t]));   // règles : contenu vidé pour qui n'est pas propriétaire
          if (utilisateur.acces !== 'owners') { for (const k of ['aclFormula', 'userAttributes', 'tableId', 'colIds', 'permissionsText']) if (c[k]) c[k] = c[k].map(() => ''); } return c; }
        if (!visible(t)) refuser('table read', t);
        const lisibles = db[t].id.map((_, i) => droit(t, 'R', ligne(t, i)));
        const cols = Object.keys(db[t]).filter(c => c === 'id' || droit(t, 'R', {}, c));
        return JSON.parse(JSON.stringify(Object.fromEntries(cols.map(c => [c, db[t][c].filter((_, i) => lisibles[i])])))); },
      applyUserActions: async l => { appels.applyUserActions++; const copie = JSON.stringify(db), copieF = JSON.stringify(formules), ne = ecrits.length;
        try { return { retValues: l.map(act) }; }
        catch (e) { ecrits.length = ne; const o = JSON.parse(copie); for (const k of Object.keys(db)) delete db[k]; Object.assign(db, o); const of = JSON.parse(copieF); for (const k of Object.keys(formules)) delete formules[k]; Object.assign(formules, of); throw e; } },   // transaction : tout ou rien
    } };
  // ---------- bibliothèques (alpha 0.73.5) : les fichiers de lib/, fournis quand le widget les demande ----------
  // Le widget ajoute une balise <script> (chargerLib, module 14). Comme le navigateur, le banc compare l'empreinte qu'elle porte (integrity)
  // à celle du fichier de lib/, puis exécute le fichier dans la page simulée et appelle onload ; adresse hors de lib/, empreinte fausse,
  // crossorigin absent ou module ES (pdf.js, aperçus non simulés) : onerror. Chaque demande est notée dans env.bibliotheques.
  const bibliotheques = [];
  const brancherLib = chemin => {
    const A = w.jspdf && w.jspdf.jsPDF && w.jspdf.jsPDF.API;
    if (/^jspdf\/[^/]+\/jspdf\.umd\.min\.js$/.test(chemin)) A.save = function (n) { const buf = Buffer.from(this.output('arraybuffer')); fichiers.push({ nom: n, type: 'pdf', pages: this.internal.getNumberOfPages(), taille: buf.length, avert, page: w.__W.S.page }); avert = []; if (sortie) fs.writeFileSync(path.join(sortie, n), buf); };
    if (/^jspdf-autotable\/[^/]+\/jspdf\.plugin\.autotable\.min\.js$/.test(chemin)) { const orig = A.autoTable;
      A.autoTable = function (o) { const n = avert.length, r = orig.apply(this, arguments);
        for (let i = n; i < avert.length; i++) avert[i] += ` [${this.internal.pageSize.getWidth() > 250 ? 'paysage' : 'portrait'} · ${(o.head && o.head[0] || []).length} col. : ${(o.head && o.head[0] || []).join(' / ').slice(0, 160)}]`; return r; }; }
    if (/^xlsx\/[^/]+\/xlsx\.full\.min\.js$/.test(chemin)) w.XLSX.writeFile = (wb, n) => { fichiers.push({ nom: n, type: 'xlsx', feuilles: wb.SheetNames.slice() }); };
  };
  const ajoutTete = d.head.appendChild;
  d.head.appendChild = function (el) {
    if (el && el.tagName === 'SCRIPT' && el.getAttribute('src')) setTimeout(() => {
      const src = el.src, chemin = (/\/lib\/([\w./-]+)$/.exec(new URL(src).pathname) || [])[1], integrite = el.getAttribute('integrity') || el.integrity || '';
      const note = { src, chemin, integrite, crossorigin: el.getAttribute('crossorigin') || el.crossOrigin || '', module: el.type === 'module', ok: false };
      bibliotheques.push(note);
      try {
        if (!chemin || chemin.includes('..')) throw new Error('adresse hors de lib/');
        if (note.module) throw new Error('module ES (pdf.js) non simulé par le banc');
        if (note.crossorigin !== 'anonymous') throw new Error('crossorigin absent');
        const contenu = lireLib(chemin);
        if (integrite !== 'sha384-' + crypto.createHash('sha384').update(contenu).digest('base64')) throw new Error('empreinte différente');
        w.eval(contenu.toString('utf8')); brancherLib(chemin); note.ok = true;
      } catch (e) { note.erreur = e.message; if (el.onerror) el.onerror(new w.Event('error')); return; }
      if (el.onload) el.onload(new w.Event('load'));
    }, 0);
    return ajoutTete.call(this, el);
  };
  // Fichiers de lib/ lus par fetch (police complète des PDF, P120, alpha 0.73.11 ; jsdom n'a pas de fetch) : comme le navigateur, le banc compare
  // l'empreinte demandée (integrity) à celle du fichier ; adresse hors de lib/ ou empreinte fausse : la requête échoue. Chaque demande est notée
  // dans env.bibliotheques (fetch: true).
  w.fetch = async (url, o = {}) => {
    const u = new URL(String(url), w.location.href), chemin = (/\/lib\/([\w./-]+)$/.exec(u.pathname) || [])[1];
    const note = { src: u.href, chemin, integrite: o.integrity || '', fetch: true, ok: false }; bibliotheques.push(note);
    await sleep(0);
    if (!chemin || chemin.includes('..')) { note.erreur = 'adresse hors de lib/'; throw new w.TypeError('Failed to fetch'); }
    let contenu; try { contenu = lireLib(chemin); } catch (e) { note.erreur = 'fichier absent'; return { ok: false, status: 404 }; }
    if (o.integrity && o.integrity !== 'sha384-' + crypto.createHash('sha384').update(contenu).digest('base64')) { note.erreur = 'empreinte différente'; throw new w.TypeError('Failed to fetch'); }
    note.ok = true; const octets = () => contenu.buffer.slice(contenu.byteOffset, contenu.byteOffset + contenu.byteLength);
    return { ok: true, status: 200, arrayBuffer: async () => octets(), blob: async () => ({ size: contenu.length, arrayBuffer: async () => octets() }) };
  };
  const blobs = new Map();
  w.URL.createObjectURL = b => { const u = 'blob:' + blobs.size; blobs.set(u, b); return u; }; w.URL.revokeObjectURL = () => {};
  const clicOrig = w.HTMLElement.prototype.click; w.HTMLAnchorElement.prototype.click = function () { if (!this.download && this.target !== '_blank') return clicOrig.call(this); if (this.download) { const b = blobs.get(this.href); fichiers.push({ nom: this.download, type: 'csv', blob: b }); } else if (this.target === '_blank') fichiers.push({ nom: this.href, type: 'lien' }); };
  // liens tel:, mailto:, http : notés sans navigation (jsdom ne sait pas naviguer)
  w.addEventListener('click', ev => { const a = ev.target && ev.target.closest && ev.target.closest('a[href]'); if (a && !a.download && /^(tel|mailto|https?):/i.test(a.getAttribute('href') || '')) { ev.preventDefault(); fichiers.push({ nom: a.getAttribute('href'), type: 'lien' }); } });
  w.open = u => { fichiers.push({ nom: String(u), type: 'fenetre' }); return null; };
  Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: async () => {} }, configurable: true });
  w.TextDecoder = TextDecoder; w.TextEncoder = TextEncoder; w.Uint8Array = w.Uint8Array || Uint8Array;
  w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {};
  w.eval(js + '\n;window.__W = { evalInterne: s => eval(s), S, aller, ouvrir, COL, P, RESP, PROFILS_DEFAUT, DOMAINE_PAGE, get ANNEE() { return typeof ANNEE === "undefined" ? null : ANNEE; }, get DATE_RENTREE() { return DATE_RENTREE; }, get REGLES() { return typeof REGLES === "undefined" ? null : REGLES; } };');
  const T = sel => (d.querySelector(sel) || {}).textContent?.replace(/\s+/g, ' ').trim() || '';
  const ev = (el, t) => el.dispatchEvent(new w.Event(t, { bubbles: true }));
  const env = { w, d, db, appels, erreurs, fichiers, formules, sleep, T, ev, utilisateur, refus, ecrits, bibliotheques,
    get S() { return w.__W.S; }, aller: p => w.__W.aller(p), ouvrir: p => w.__W.ouvrir(p), evalJS: s => w.eval(s),
    activerACL() { REGLES = JSON.parse(JSON.stringify(w.__W.REGLES)); acl = true;
      // P55 : avant la lecture du numéro de démarche, le widget nomme ses tables « Demarche_<numéro>_… » ; les règles « saisies dans Grist »
      // visent, elles, les vraies tables du document (numéro tiré du nom de la table source)
      const numSource = (/^Demarche_(\d+)_/.exec(source) || [])[1];
      if (numSource) REGLES.forEach(r => { r.tables = r.tables.map(t => t.replace(/^Demarche_<numéro>_/, `Demarche_${numSource}_`)); });
      // les règles « saisies dans Grist » : visibles du propriétaire dans les tables de métadonnées
      // ressource par défaut : la case « structure » décochée (ligne « user.Access != OWNER » / « -S », rangée là par Grist), puis les deux lignes d'origine
      const res = { id: [1], tableId: ['*'], colIds: ['*'] }, reg = { id: [1, 2, 3, 4], resource: [1, 1, 1, 1], aclFormula: ['user.Access != OWNER', 'user.Access in [EDITOR, OWNER]', 'user.Access in [VIEWER]', ''], userAttributes: ['', '', '', '{"name": "Acces", "tableId": "Utilisateurs", "charId": "Email", "lookupColId": "Email"}'], rulePos: [1, 10, 11, 12], permissionsText: ['-S', 'all', '+R', ''] };
      const ligneACL = (rid, c, p, pos) => { reg.id.push(reg.id.length + 1); reg.resource.push(rid); reg.aclFormula.push(c); reg.userAttributes.push(''); reg.rulePos.push(pos); reg.permissionsText.push(p); };
      // chaque bloc commence par la ligne du propriétaire que Grist ajoute (case « règles préconfigurées ») : « +CRUD » pour une table, « +RU » pour des colonnes
      REGLES.forEach(b => b.vide || b.tables.forEach(t => { const rid = res.id.length + 1; res.id.push(rid); res.tableId.push(t); res.colIds.push(b.colonnes ? b.colonnes.join(',') : '*'); ligneACL(rid, 'user.Access in [OWNER]', b.colonnes ? '+RU' : '+CRUD', 0); b.regles.forEach(([c, p, ty], j) => ligneACL(rid, c, (ty === 'autoriser' ? '+' : '-') + p.replace(/ /g, ''), j + 1)); }));
      db._grist_ACLResources = res; db._grist_ACLRules = reg; }, desactiverACL() { acl = false; },
    changerUtilisateur(u) { Object.assign(utilisateur, u); },
    async demarrer() { let recs = [];
      try { const t = await w.grist.docApi.fetchTable(source); recs = t.id.map((_, i) => Object.fromEntries(Object.keys(t).map(k => [k, t[k][i]]))); } catch (e) { recs = []; }
      await rappel(recs); await sleep(60); },
    async rafraichir() { const t = await w.grist.docApi.fetchTable(source); await rappel(t.id.map((_, i) => Object.fromEntries(Object.keys(t).map(k => [k, t[k][i]])))); await sleep(30); },
    erreurAffichee: () => { const e = d.querySelector('#erreur'); return e && e.style.display !== 'none' ? e.textContent.trim() : ''; },
    fermer() { w.close(); } };
  return env;
}
// rejets de promesses non rattrapés (dans le navigateur : « Uncaught (in promise) », l'utilisateur ne voit rien)
const rejets = [];
process.on('unhandledRejection', e => { rejets.push(String(e && e.stack || e)); });
module.exports = { creer, sleep, rejets };
