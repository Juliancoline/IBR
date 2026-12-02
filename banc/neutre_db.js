// Document d'un autre établissement pour le banc : démarche n°150389, autres classes et options, aucune mention de Beauregard dans les réponses
const fs = require('fs'), path = require('path');
const COLC = 'quelle_est_la_classe_de_l_inscription', COLO = 'quelles_options_souhaitez_vous_pour_l_eleve_2_options_max';
const NOUVELLES = ['Seconde GT', 'Première STAV', 'Terminale STAV', 'BTSA ACSE 1ère année', 'BTSA ACSE 2nde année', 'CAPa JP 1ère année'];
const MASQUE = [[/Beauregard|BEAUREGARD/g, 'Autre Lycée'], [/Villefranche/g, 'Testville'], [/SAPAT|SAPVER|LCQ|ABIL/g, 'XYZ']];
function dbNeutre() {
  const src = JSON.parse(fs.readFileSync(path.join(__dirname, 'donnees', 'db.json'), 'utf8')), db = {};
  Object.entries(src).forEach(([t, v]) => { db[t.replace('Demarche_143979_', 'Demarche_150389_')] = v; });
  db.Sync_metadata.demarche_number = ['150389'];
  Object.values(db).forEach(tab => Object.keys(tab).forEach(c => { if (Array.isArray(tab[c])) tab[c] = tab[c].map(v => (typeof v === 'string' ? MASQUE.reduce((x, [r, n]) => x.replace(r, n), v) : v)); }));
  const ch = db.Demarche_150389_champs; ch[COLC] = ch[COLC].map((c, i) => NOUVELLES[i % NOUVELLES.length]);
  ch[COLO] = ch[COLO].map((o, i) => (i % 3 === 0 ? 'Équitation, Rugby' : i % 3 === 1 ? 'Rugby' : null));
  return db;
}
module.exports = { dbNeutre, NOUVELLES, SOURCE_NEUTRE: 'Demarche_150389_champs' };
