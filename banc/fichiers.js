// Fichiers lus par le banc : le widget construit (dist/) et les données de test (banc/donnees/)
const fs = require('fs'), path = require('path');
const dist = path.join(__dirname, '..', 'dist'), donnees = path.join(__dirname, 'donnees');
const exiger = f => { if (!fs.existsSync(f)) { console.error(`Fichier manquant : ${f}\nVoir le README (construire le widget, puis préparer banc/donnees).`); process.exit(2); } return f; };
module.exports = {
  js: fs.readFileSync(exiger(path.join(dist, 'widget_eleves_JS.js')), 'utf8'),
  html: fs.readFileSync(exiger(path.join(dist, 'widget_eleves_HTML.html')), 'utf8'),
  fregata: path.join(donnees, 'fregata.csv'), intendance: path.join(donnees, 'intendance.xlsx'),
  resultats: path.join(__dirname, 'resultats'),
};
