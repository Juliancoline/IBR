// Construit les deux onglets du Custom Widget Builder à partir des sources :
//   src/js/*.js (concaténés dans l'ordre de leur numéro)  →  dist/widget_eleves_JS.js
//   src/widget.html                                       →  dist/widget_eleves_HTML.html
// puis vérifie la syntaxe. Usage : node construire.js
const fs = require('fs'), path = require('path');
const ici = __dirname, srcJs = path.join(ici, 'src', 'js'), dist = path.join(ici, 'dist');
const modules = fs.readdirSync(srcJs).filter(f => /^\d{2}_.*\.js$/.test(f)).sort();
const js = modules.map(f => fs.readFileSync(path.join(srcJs, f), 'utf8')).join('');
try { new Function(js); } catch (e) { console.error('Erreur de syntaxe dans les sources :', e.message); process.exit(1); }
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, 'widget_eleves_JS.js'), js);
fs.copyFileSync(path.join(ici, 'src', 'widget.html'), path.join(dist, 'widget_eleves_HTML.html'));
const version = (/Gestion des élèves (v\d+(?:\.\d+)?|alpha \d+\.\d+(?:\.\d+)?)/.exec(js) || [])[1] || '?';
console.log(`Widget ${version} construit : ${modules.length} modules, ${js.split('\n').length} lignes, ${Math.round(js.length / 1024)} Ko → dist/`);
