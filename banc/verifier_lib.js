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
for (const f of ['index.html', 'dist/index.html']) {
  const t = fs.readFileSync(path.join(racine, f), 'utf8'), m = /<meta http-equiv="Content-Security-Policy" content="([^"]+)">/.exec(t);
  if (!m) pb(`${f} sans Content-Security-Policy : relance node construire.js`);
  else if (t.indexOf(m[0]) > t.indexOf('<script') || /script-src[^;]*unsafe-inline|default-src (?!'none')/.test(m[1]) || !/script-src[^;]*'unsafe-eval'/.test(m[1])) pb(`${f} : Content-Security-Policy mal placée ou affaiblie`);
  else if (/script-src[^;]*\shttps?:\/\/[^\s/;]+\/?(?=[\s;]|$)/.test(m[1])) pb(`${f} : script-src autorise un site entier (adresse sans chemin) : n'autoriser que le fichier exact (…/grist-plugin-api.js)`);
  else console.log(`  ✓ ${f} : Content-Security-Policy en tête, scripts limités au site du widget et au fichier de l'API de Grist`);
}
// Fichiers déjà publiés (branche main) : jamais remplacés ni supprimés, car une page ou un code restés en cache les demandent
// avec leur ancienne empreinte. Les bibliothèques se mettent à jour en ajoutant un dossier de version (lib/<nom>/<version>/…).
{ const cp = require('child_process'), git = a => cp.execFileSync('git', a, { cwd: racine, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  let publies = null; try { publies = git(['ls-tree', '-r', '--name-only', 'origin/main', '--', 'lib']).split('\n').filter(f => /\.(js|woff2)$/.test(f)); } catch (e) { console.log('  ⚠ branche origin/main introuvable : fichiers publiés de lib/ non contrôlés'); }
  if (publies) { let n = 0;
    for (const f of publies) { const ici = path.join(racine, f);
      if (!fs.existsSync(ici)) pb(`${f} est publié sur main mais a disparu : ne jamais supprimer un fichier publié de lib/ (ajoute un dossier de version)`);
      else if (!fs.readFileSync(ici).equals(cp.execFileSync('git', ['show', `origin/main:${f}`], { cwd: racine, maxBuffer: 1e8 }))) pb(`${f} est publié sur main mais a été remplacé : ne jamais modifier un fichier publié de lib/ (ajoute un dossier de version)`);
      else n++; }
    console.log(`  ✓ fichiers de lib/ déjà publiés sur main : ${n}/${publies.length} présents et inchangés`); } }
for (const f of Object.keys(ORIGINE)) if (!/^[\w-]+\/\d+\.\d+[\w.-]*\/[^/]+$/.test(f)) pb(`lib/${f} : la bibliothèque doit être rangée dans un dossier qui porte sa version`);
console.log(ko ? `${ko} problème(s) dans lib/` : 'lib/ : bibliothèques identiques aux paquets npm, empreintes à jour');
process.exit(ko ? 1 : 0);
