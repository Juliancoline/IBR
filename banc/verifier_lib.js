// Vérifie les bibliothèques hébergées dans lib/ (alpha 0.73.5) : chaque fichier est identique, octet pour octet, à celui du paquet npm
// installé dans node_modules (même version que package.json), et les empreintes écrites dans dist/widget_eleves_JS.js sont bien celles
// des fichiers de lib/ (sinon : relancer node construire.js). Lancé par « npm run verifier ». Usage : node banc/verifier_lib.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const racine = path.join(__dirname, '..'), lib = path.join(racine, 'lib'), nm = path.join(racine, 'node_modules');
const ORIGINE = {   // fichier de lib/ → [paquet npm, fichier dans le paquet]
  'jspdf/jspdf.umd.min.js': ['jspdf', 'dist/jspdf.umd.min.js'],
  'jspdf-autotable/jspdf.plugin.autotable.min.js': ['jspdf-autotable', 'dist/jspdf.plugin.autotable.min.js'],
  'pdfjs/pdf.min.js': ['pdfjs-dist', 'legacy/build/pdf.min.mjs'],
  'pdfjs/pdf.worker.min.js': ['pdfjs-dist', 'legacy/build/pdf.worker.min.mjs'],
  'xlsx/xlsx.full.min.js': ['xlsx', 'dist/xlsx.full.min.js'],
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
console.log(ko ? `${ko} problème(s) dans lib/` : 'lib/ : bibliothèques identiques aux paquets npm, empreintes à jour');
process.exit(ko ? 1 : 0);
