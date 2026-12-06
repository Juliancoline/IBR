// Fichiers lus par le banc : le code construit (dist/widget_eleves_JS.js), le corps de la page (src/widget.html, repris tel quel par index.html,
// sauf la marque {VERSION_WIDGET} de son commentaire de tête, que construire.js remplace par le numéro de version : P95)
// et les données de test (banc/donnees/)
const fs = require('fs'), path = require('path');
const dist = path.join(__dirname, '..', 'dist'), donnees = path.join(__dirname, 'donnees');
const exiger = f => { if (!fs.existsSync(f)) { console.error(`Fichier manquant : ${f}\nVoir le README (construire le widget, puis préparer banc/donnees).`); process.exit(2); } return f; };
module.exports = {
  js: fs.readFileSync(exiger(path.join(dist, 'widget_eleves_JS.js')), 'utf8'),
  html: fs.readFileSync(exiger(path.join(__dirname, '..', 'src', 'widget.html')), 'utf8'),
  fregata: path.join(donnees, 'fregata.csv'), intendance: path.join(donnees, 'intendance.xlsx'),
  resultats: path.join(__dirname, 'resultats'),
};
