// Découpe le fichier JavaScript du widget en modules, un par section « // N. Titre » (l'ordre du fichier est conservé)
// Usage : node decouper.js dist/widget_eleves_JS.js <dossier> [<dossier des noms>]   (puis comparer <dossier> à src/js avant de remplacer quoi que ce soit)
// Une section commence à une ligne « // ===… » suivie de « // N. Titre » (le titre peut courir sur plusieurs lignes : visite guidée, formulaire…).
// Noms des fichiers : « NN_section_MM_titre.js », NN le rang du module, MM le numéro de la section, quatre premiers mots du titre ; quand le
// dossier des noms (src/js par défaut) a un fichier de même début « NN_section_MM_ », son nom est repris tel quel (titres raccourcis à la main).
// Une section « N bis » (« // 3 bis. Logos… », « // 5 bis. Aide… ») garde le rang de la section qui la précède et s'écrit « MMb » ; une section
// « N ter » (« // 5 ter. Corrections… », P114) s'écrit « MMc » : 03_section_03b_logos_interface_beau_regard.js se range ainsi entre le module 03
// et le module 04, 05_section_05c_corrections_et_suivi.js après 05_section_05b_aide.js, comme dans src/js (tri par nom, construire.js).
// Le numéro de version de l'en-tête redevient la marque {VERSION_WIDGET} : il ne s'écrit que dans VERSION_WIDGET (module 01), P95.
// Ce que construire.js a écrit dans les autres sections (empreintes de EMPREINTES_LIB) y reste : construire.js le reconnaît et le recalcule.
const fs = require('fs'), path = require('path');
const [src, dest, noms = path.join(__dirname, 'src', 'js')] = process.argv.slice(2);
if (!src || !dest) { console.error('Usage : node decouper.js <fichier.js> <dossier>'); process.exit(2); }
const texte = fs.readFileSync(src, 'utf8'), lignes = texte.split('\n');
const TETE = /^\/\/ (\d+)( bis| ter)?\. (.*)$/;
const debuts = [];
for (let i = 0; i < lignes.length - 1; i++) if (/^\/\/ =+$/.test(lignes[i]) && TETE.test(lignes[i + 1])) debuts.push(i);
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').split('_').slice(0, 4).join('_');
fs.mkdirSync(dest, { recursive: true });
const connus = fs.existsSync(noms) ? fs.readdirSync(noms).filter(f => /^\d{2}_.*\.js$/.test(f)) : [];
const morceaux = [[0, debuts[0]], ...debuts.map((d, k) => [d, k + 1 < debuts.length ? debuts[k + 1] : lignes.length])];
let rang = 0;
const faits = new Set();
morceaux.forEach(([a, b], k) => {
  let titre = 'en_tete';
  if (k) {
    const m = TETE.exec(lignes[a + 1]);
    if (!m[2]) rang++;   // une section « bis » ou « ter » garde le rang de la précédente
    titre = `section_${m[1].padStart(2, '0')}${({ ' bis': 'b', ' ter': 'c' })[m[2]] || ''}_${slug(m[3])}`;
  }
  const propose = `${String(rang).padStart(2, '0')}_${titre}.js`, debut = propose.replace(/^(\d{2}_(?:section_\d{2}[bc]?|en_tete)_?).*$/, '$1');
  const memes = connus.filter(f => f.startsWith(debut) && (debut.endsWith('_') || f === propose)), nom = memes.length === 1 ? memes[0] : propose;
  let contenu = lignes.slice(a, b).join('\n') + (b < lignes.length ? '\n' : '');
  if (!k) contenu = contenu.replace(/^(\/\/ [^\n]*Gestion des élèves )(?:v\d+(?:\.\d+)?|alpha \d+\.\d+(?:\.\d+)?)( \()/, '$1{VERSION_WIDGET}$2');
  if (faits.has(nom)) { console.error(`Deux sections donneraient le même fichier ${nom} : découpage arrêté`); process.exit(1); }
  faits.add(nom);
  fs.writeFileSync(path.join(dest, nom), contenu);
  console.log(nom, b - a, 'lignes');
});
