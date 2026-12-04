// Construit le widget à partir des sources :
//   src/js/*.js (concaténés dans l'ordre de leur numéro)  →  dist/widget_eleves_JS.js
//   src/widget.html                                       →  dist/widget_eleves_HTML.html (onglet HTML du Custom Widget Builder, installation de secours)
//   les deux réunis en une page                           →  index.html à la racine du dépôt : c'est la page que GitHub Pages publie
//                                                            (https://juliancoline.github.io/IBR/), adresse à donner à Grist (« URL personnalisée »)
//                                                         →  dist/index.html : même page, pour un essai local
// puis vérifie la syntaxe. Usage : node construire.js
const fs = require('fs'), path = require('path');
const ici = __dirname, srcJs = path.join(ici, 'src', 'js'), dist = path.join(ici, 'dist');
const modules = fs.readdirSync(srcJs).filter(f => /^\d{2}_.*\.js$/.test(f)).sort();
const js = modules.map(f => fs.readFileSync(path.join(srcJs, f), 'utf8')).join('');
try { new Function(js); } catch (e) { console.error('Erreur de syntaxe dans les sources :', e.message); process.exit(1); }
const version = (/Gestion des élèves (v\d+(?:\.\d+)?|alpha \d+\.\d+(?:\.\d+)?)/.exec(js) || [])[1] || '?';
const html = fs.readFileSync(path.join(ici, 'src', 'widget.html'), 'utf8');
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, 'widget_eleves_JS.js'), js);
fs.writeFileSync(path.join(dist, 'widget_eleves_HTML.html'), html);
// Page complète pour installer le widget par une URL. Le numéro de version est ajouté à l'adresse du script (?v=…) :
// à chaque nouvelle version, le navigateur recharge le code au lieu de garder l'ancien en cache.
const page = scriptSrc => `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gestion des élèves (Interface Beau Regard) · ${version}</title>
<script src="https://docs.getgrist.com/grist-plugin-api.js"></script></head>
<body>
${html}
<script src="${scriptSrc}?v=${encodeURIComponent(version.replace(/\s+/g, '-'))}"></script>
</body></html>
`;
fs.writeFileSync(path.join(dist, 'index.html'), page('widget_eleves_JS.js'));
fs.writeFileSync(path.join(ici, 'index.html'), page('dist/widget_eleves_JS.js'));
console.log(`Widget ${version} construit : ${modules.length} modules, ${js.split('\n').length} lignes, ${Math.round(js.length / 1024)} Ko → dist/ et index.html`);
