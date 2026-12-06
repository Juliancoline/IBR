// Vérifie les bibliothèques hébergées dans lib/ (alpha 0.73.5) : chaque fichier est identique, octet pour octet, à celui du paquet npm
// installé dans node_modules (même version que package.json), et les empreintes écrites dans dist/widget_eleves_JS.js sont bien celles
// des fichiers de lib/ (sinon : relancer node construire.js). Lancé par « npm run verifier ». Usage : node banc/verifier_lib.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const racine = path.join(__dirname, '..'), lib = path.join(racine, 'lib'), nm = path.join(racine, 'node_modules');
const ORIGINE = {   // fichier de lib/ → [paquet npm, fichier dans le paquet]
  'jspdf/4.2.1/jspdf.umd.min.js': ['jspdf', 'dist/jspdf.umd.min.js'],
  'jspdf-autotable/5.0.9/jspdf.plugin.autotable.min.js': ['jspdf-autotable', 'dist/jspdf.plugin.autotable.min.js'],
  'pdfjs/6.5.438/pdf.min.js': ['pdfjs-dist', 'legacy/build/pdf.min.mjs'],
  'pdfjs/6.5.438/pdf.worker.min.js': ['pdfjs-dist', 'legacy/build/pdf.worker.min.mjs'],
  'xlsx/0.18.5/xlsx.full.min.js': ['xlsx', 'dist/xlsx.full.min.js'],
};
const dev = JSON.parse(fs.readFileSync(path.join(racine, 'package.json'), 'utf8')).devDependencies || {};
let ko = 0; const pb = m => { ko++; console.log('  ✗', m); };
for (const [f, [paquet, dedans]] of Object.entries(ORIGINE)) {
  const a = path.join(lib, f), b = path.join(nm, paquet, dedans), pj = path.join(nm, paquet, 'package.json');
  if (!fs.existsSync(a)) { pb(`lib/${f} manque`); continue; }
  if (!fs.existsSync(b)) { pb(`${paquet} absent de node_modules (npm install) : lib/${f} non comparé`); continue; }
  const v = JSON.parse(fs.readFileSync(pj, 'utf8')).version;
  if (dev[paquet] !== v) pb(`${paquet} : package.json demande ${dev[paquet]}, node_modules a ${v} (npm install)`);
  if (!fs.readFileSync(a).equals(fs.readFileSync(b))) pb(`lib/${f} diffère de ${paquet}@${v}/${dedans}`);
  else console.log(`  ✓ lib/${f} = ${paquet}@${v}/${dedans}`);
}
const js = fs.readFileSync(path.join(racine, 'dist', 'widget_eleves_JS.js'), 'utf8');
for (const [, f, e] of js.matchAll(/^ {2}'([\w./-]+)': '(sha384-[A-Za-z0-9+/=]+)',$/gm)) {
  const reel = fs.existsSync(path.join(lib, f)) ? 'sha384-' + crypto.createHash('sha384').update(fs.readFileSync(path.join(lib, f))).digest('base64') : null;
  if (reel !== e) pb(`empreinte de ${f} dans dist/ périmée : relance node construire.js`); else console.log(`  ✓ empreinte de ${f} à jour dans dist/`);
}
if (/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.test(js + fs.readFileSync(path.join(racine, 'index.html'), 'utf8'))) pb('dist/ ou index.html cite encore cdnjs ou jsDelivr');
// Content-Security-Policy (alpha 0.73.5) : présente en tête des deux pages complètes, avant tout script, sans 'unsafe-inline' pour les scripts, avec 'unsafe-eval' (exigé par la vraie API de Grist, alpha 0.73.7)
const politiques = {};
for (const f of ['index.html', 'dist/index.html']) {
  const t = fs.readFileSync(path.join(racine, f), 'utf8'), m = /<meta http-equiv="Content-Security-Policy" content="([^"]+)">/.exec(t);
  if (!m) pb(`${f} sans Content-Security-Policy : relance node construire.js`);
  else if (t.indexOf(m[0]) > t.indexOf('<script') || /script-src[^;]*unsafe-inline|default-src (?!'none')/.test(m[1]) || !/script-src[^;]*'unsafe-eval'/.test(m[1])) pb(`${f} : Content-Security-Policy mal placée ou affaiblie`);
  else if (/script-src[^;]*\shttps?:\/\/[^\s/;]+\/?(?=[\s;]|$)/.test(m[1])) pb(`${f} : script-src autorise un site entier (adresse sans chemin) : n'autoriser que le fichier exact (…/grist-plugin-api.js)`);
  else { console.log(`  ✓ ${f} : Content-Security-Policy en tête, scripts limités au widget et au fichier de l'API de Grist`); politiques[f] = m[1]; }
}
// P125 (alpha 0.73.11) : la politique de index.html (publiée par GitHub Pages) n'autorise plus « 'self' » (tout le compte GitHub Pages et tout le dépôt) :
// scripts limités aux dossiers dist/ et lib/ du widget, réseau, polices, styles et images à lib/ (sources terminées par « / » : un dossier).
// L'adresse est celle de ADRESSE_PUBLIQUE_LIB (module 14). dist/index.html (essai sur le poste) garde 'self' : sa politique doit être la même que celle
// de index.html, 'self' à la place des dossiers du widget, et rien de plus.
{ const adresse = (/^const ADRESSE_PUBLIQUE_LIB = '(https:\/\/[a-z0-9.-]+\/(?:[\w.-]+\/)*)lib\/';$/m.exec(js) || [])[1];
  const directives = c => Object.fromEntries(c.split(/\s*;\s*/).filter(Boolean).map(d => { const [n, ...v] = d.split(/\s+/); return [n, v]; }));
  const memes = (a, b) => JSON.stringify([...new Set(a || [])].sort()) === JSON.stringify([...new Set(b)].sort());
  if (!adresse) pb('ADRESSE_PUBLIQUE_LIB introuvable dans dist/widget_eleves_JS.js : politique de index.html non contrôlée');
  else if (politiques['index.html']) {
    const d = directives(politiques['index.html']), code = adresse + 'dist/', lib = adresse + 'lib/', origine = new URL(adresse).origin;
    const avecSelf = Object.keys(d).filter(n => d[n].includes("'self'"));
    const horsDossiers = Object.entries(d).flatMap(([n, v]) => v.filter(s => s.startsWith(origine) && s !== code && s !== lib).map(s => `${n} ${s}`));
    if (avecSelf.length) pb(`index.html : « 'self' » encore autorisé (${avecSelf.join(', ')}) : il vaut tout ${origine}, pas seulement le widget`);
    else if (horsDossiers.length) pb(`index.html : source du site du widget hors des dossiers ${code} et ${lib} (${horsDossiers.join(', ')})`);
    else if (!memes(d['script-src'], [code, lib, "'unsafe-eval'", 'https://docs.getgrist.com/grist-plugin-api.js'])) pb(`index.html : script-src doit être exactement ${code} ${lib} 'unsafe-eval' https://docs.getgrist.com/grist-plugin-api.js (lu : ${(d['script-src'] || []).join(' ')})`);
    else if (!['connect-src', 'font-src'].every(n => memes(d[n], [lib]))) pb(`index.html : connect-src et font-src doivent être limités à ${lib}`);
    else console.log(`  ✓ index.html : plus de 'self' ; scripts limités à ${code} et ${lib}, réseau et polices à ${lib}`);
    // Relecture (alpha 0.73.11) : la politique compare les chemins à la lettre (majuscules comprises). index.html désigne le script du widget et les
    // polices par leur adresse complète dans ces dossiers : une page ouverte à une adresse d'une autre casse (…/ibr/) charge quand même tout de là.
    { const t = fs.readFileSync(path.join(racine, 'index.html'), 'utf8'), scripts = [...t.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]), polices = [...t.matchAll(/url\(\s*["']?([^"')\s]+)/g)].map(m => m[1]).filter(u => !/^data:/.test(u));
      const relatifs = [...scripts.filter(u => u !== 'https://docs.getgrist.com/grist-plugin-api.js' && !u.startsWith(code)), ...polices.filter(u => !u.startsWith(lib + 'polices/'))];
      if (!scripts.some(u => u.startsWith(code + 'widget_eleves_JS.js?v=')) || relatifs.length || !polices.length) pb(`index.html : le script du widget et les polices doivent être désignés par leur adresse complète dans ${code} et ${lib} (${relatifs.join(', ') || 'script du widget introuvable'})`);
      else console.log(`  ✓ index.html : script du widget et ${polices.length} polices désignés par leur adresse complète (page utilisable quelle que soit la casse de son adresse)`); }
    const local = politiques['dist/index.html'] && directives(politiques['dist/index.html']);
    const attendu = Object.fromEntries(Object.entries(d).map(([n, v]) => [n, [...new Set(v.map(s => s === code || s === lib ? "'self'" : s))]]));
    if (!local) pb('dist/index.html : politique illisible');
    else if (!memes(Object.keys(local), Object.keys(attendu)) || !Object.keys(attendu).every(n => memes(local[n], attendu[n]))) pb('dist/index.html : sa politique doit être celle de index.html, avec \'self\' à la place des dossiers du widget, et rien de plus');
    else console.log("  ✓ dist/index.html (essai sur le poste) : même politique que index.html, avec 'self' à la place des dossiers du widget");
  } }
// Fichiers déjà publiés (branche main) : jamais remplacés ni supprimés, car une page ou un code restés en cache les demandent
// avec leur ancienne empreinte. Les bibliothèques se mettent à jour en ajoutant un dossier de version (lib/<nom>/<version>/…).
{ const cp = require('child_process'), git = a => cp.execFileSync('git', a, { cwd: racine, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  let publies = null; try { publies = git(['ls-tree', '-r', '--name-only', 'origin/main', '--', 'lib']).split('\n').filter(f => /\.(js|woff2|ttf)$/.test(f)); } catch (e) { console.log('  ⚠ branche origin/main introuvable : fichiers publiés de lib/ non contrôlés'); }
  if (publies) { let n = 0;
    for (const f of publies) { const ici = path.join(racine, f);
      if (!fs.existsSync(ici)) pb(`${f} est publié sur main mais a disparu : ne jamais supprimer un fichier publié de lib/ (ajoute un dossier de version)`);
      else if (!fs.readFileSync(ici).equals(cp.execFileSync('git', ['show', `origin/main:${f}`], { cwd: racine, maxBuffer: 1e8 }))) pb(`${f} est publié sur main mais a été remplacé : ne jamais modifier un fichier publié de lib/ (ajoute un dossier de version)`);
      else n++; }
    console.log(`  ✓ fichiers de lib/ déjà publiés sur main : ${n}/${publies.length} présents et inchangés`); } }
// Police complète des PDF (alpha 0.73.11, P120) : fichiers sans paquet npm (sous-ensemble fait avec fontTools) ; chacun doit avoir l'empreinte
// sha256 notée dans lib/LISEZ-MOI.txt, avec sa provenance et la commande qui l'a fait, être rangé dans un dossier de version et avoir sa licence à côté
{ const lisez = fs.readFileSync(path.join(lib, 'LISEZ-MOI.txt'), 'utf8'), base = path.join(lib, 'polices', 'noto-sans');
  const ttf = fs.existsSync(base) ? fs.readdirSync(base).flatMap(v => fs.statSync(path.join(base, v)).isDirectory() ? fs.readdirSync(path.join(base, v)).filter(f => /\.ttf$/.test(f)).map(f => `polices/noto-sans/${v}/${f}`) : [`polices/noto-sans/${v}`]) : [];
  for (const f of ttf) {
    const h = crypto.createHash('sha256').update(fs.readFileSync(path.join(lib, f))).digest('hex');
    if (!/^polices\/noto-sans\/\d+\.\d+[\w.-]*\/[^/]+$/.test(f)) pb(`lib/${f} : la police doit être rangée dans un dossier qui porte sa version`);
    else if (!fs.readdirSync(path.join(lib, path.dirname(f))).some(x => /^LICEN[CS]E/i.test(x))) pb(`lib/${f} : pas de fichier de licence à côté`);
    else if (!new RegExp(`${path.basename(f).replace(/\./g, '\\.')}\\s+${h}\\b`).test(lisez)) pb(`lib/${f} : empreinte sha256 ${h} absente de lib/LISEZ-MOI.txt (fichier remplacé ?)`);
    else console.log(`  ✓ lib/${f} = sous-ensemble décrit dans lib/LISEZ-MOI.txt (sha256 ${h.slice(0, 12)}…)`);
  } }
for (const f of Object.keys(ORIGINE)) if (!/^[\w-]+\/\d+\.\d+[\w.-]*\/[^/]+$/.test(f)) pb(`lib/${f} : la bibliothèque doit être rangée dans un dossier qui porte sa version`);
console.log(ko ? `${ko} problème(s) dans lib/` : 'lib/ : bibliothèques identiques aux paquets npm, empreintes à jour');
process.exit(ko ? 1 : 0);
