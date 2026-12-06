// Construit le widget à partir des sources :
//   src/js/*.js (concaténés dans l'ordre de leur numéro)  →  dist/widget_eleves_JS.js
//   ce fichier et src/widget.html réunis en une page      →  index.html à la racine du dépôt : c'est la page que GitHub Pages publie
//                                                            (https://juliancoline.github.io/IBR/), adresse à donner à Grist (« URL personnalisée »)
//                                                         →  dist/index.html : même page, pour un essai local (Content-Security-Policy avec 'self'
//                                                            au lieu des dossiers publiés du widget : P125, alpha 0.73.11)
// puis vérifie la syntaxe. Usage : node construire.js
//
// Bibliothèques (alpha 0.73.5) : le widget charge jsPDF, autoTable, pdf.js et SheetJS depuis le dossier lib/ du dépôt (publié avec lui),
// chacune vérifiée par son empreinte sha384. Les fichiers demandés sont ceux que le code nomme dans chargerLib('…') et
// fichierLibVerifie('…') ; leurs empreintes sont calculées ici, sur les fichiers de lib/, et écrites dans la constante EMPREINTES_LIB.
// Il ne faut donc jamais les taper à la main : après avoir remplacé un fichier de lib/, relancer cette construction.
// Chaque bibliothèque est rangée dans un dossier qui porte sa version (lib/<nom>/<version>/<fichier>) : une mise à jour ajoute un dossier,
// elle ne remplace ni ne supprime jamais un fichier déjà publié (page ou code restés en cache) ; refusé ici sinon.
// Polices : src/widget.html les cite en « url(lib/polices/…) » (page index.html à la racine) ; dist/index.html les prend en ../lib/.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ici = __dirname, srcJs = path.join(ici, 'src', 'js'), dist = path.join(ici, 'dist'), lib = path.join(ici, 'lib');
const echec = m => { console.error(`Construction impossible : ${m}`); process.exit(1); };
const modules = fs.readdirSync(srcJs).filter(f => /^\d{2}_.*\.js$/.test(f)).sort();
let js = modules.map(f => fs.readFileSync(path.join(srcJs, f), 'utf8')).join('');
try { new Function(js); } catch (e) { console.error('Erreur de syntaxe dans les sources :', e.message); process.exit(1); }
let html = fs.readFileSync(path.join(ici, 'src', 'widget.html'), 'utf8');

// ----- Numéro de version (P95) : une seule source, la constante VERSION_WIDGET du module 01 -----
// La première ligne de 00_en_tete.js et celle de src/widget.html portent la marque {VERSION_WIDGET}, remplacée ici par le numéro dans dist/ et
// index.html. La construction s'arrête si une autre mention « Gestion des élèves <version> » des sources ne concorde pas, ou si README.md ou
// LISEZ-MOI.txt annoncent une autre série (« alpha 0.73 » pour « alpha 0.73.9 »).
const MARQUE_VERSION = '{VERSION_WIDGET}', FORME_VERSION = 'v\\d+(?:\\.\\d+)?|alpha \\d+\\.\\d+(?:\\.\\d+)?';
const declarees = [...js.matchAll(/^const VERSION_WIDGET = '([^'\n]*)';/gm)].map(m => m[1]);
if (declarees.length !== 1) echec('la constante VERSION_WIDGET doit être déclarée une fois et une seule, en début de ligne (module 01)');
const version = declarees[0];
if (!new RegExp(`^(?:${FORME_VERSION})$`).test(version)) echec(`VERSION_WIDGET vaut « ${version} » : forme attendue « alpha 0.73.9 » (ou « v50.8 »)`);
const avecVersion = (t, nom) => {
  const l = t.split('\n');
  if (!l[0].includes(`Gestion des élèves ${MARQUE_VERSION} (`)) echec(`la première ligne de ${nom} doit porter « Gestion des élèves ${MARQUE_VERSION} (… » : le numéro ne s'écrit que dans VERSION_WIDGET (module 01)`);
  l[0] = l[0].replace(MARQUE_VERSION, version); return l.join('\n');
};
js = avecVersion(js, 'src/js/00_en_tete.js'); html = avecVersion(html, 'src/widget.html');
for (const [nom, t] of [['src/js', js], ['src/widget.html', html]]) {
  const autre = [...t.matchAll(new RegExp(`Gestion des élèves (${FORME_VERSION})`, 'g'))].find(m => m[1] !== version);
  if (autre) echec(`${nom} cite « ${autre[0]} » alors que VERSION_WIDGET vaut « ${version} » : les sources ne concordent pas`);
}
const serie = v => v.replace(/^(alpha \d+\.\d+)\.\d+$/, '$1').replace(/^(v\d+)\.\d+$/, '$1');
for (const f of ['README.md', 'LISEZ-MOI.txt']) {
  const premiere = fs.readFileSync(path.join(ici, f), 'utf8').split('\n')[0], m = new RegExp(`\\b(${FORME_VERSION})\\b`).exec(premiere);
  if (!m || serie(m[1]) !== serie(version)) echec(`la première ligne de ${f} annonce « ${m ? m[1] : 'aucune version'} » au lieu de la série « ${serie(version)} » (VERSION_WIDGET « ${version} ») : mets-la à jour`);
}

// ----- Bibliothèques de lib/ : présence, licence, empreinte -----
const licence = dossier => fs.existsSync(dossier) && fs.readdirSync(dossier).some(f => /^LICEN[CS]E/i.test(f));
const verifierFichierLib = (chemin, qui) => {
  if (!/^[\w.-]+(\/[\w.-]+)*$/.test(chemin) || chemin.split('/').includes('..')) echec(`chemin de bibliothèque invalide « ${chemin} » (${qui})`);
  if (/\.js$/.test(chemin) && !/^[\w-]+\/\d+\.\d+[\w.-]*\/[^/]+$/.test(chemin)) echec(`la bibliothèque « ${chemin} » doit être rangée dans un dossier qui porte sa version : lib/<nom>/<version>/<fichier> (${qui})`);
  const f = path.join(lib, chemin);
  if (!fs.existsSync(f)) echec(`le fichier lib/${chemin} manque (${qui}). Recopie-le depuis le paquet npm (voir lib/LISEZ-MOI.txt).`);
  if (!licence(path.dirname(f))) echec(`pas de fichier de licence (LICENSE ou LICENCE…) à côté de lib/${chemin}`);
  return f;
};
const demandes = [...new Set([...js.matchAll(/\b(?:chargerLib|fichierLibVerifie)\(\s*'([^']+)'/g)].map(m => m[1]))].sort();
if (!demandes.length) echec('aucune bibliothèque demandée par chargerLib / fichierLibVerifie : code inattendu');
const empreintes = Object.fromEntries(demandes.map(c => [c, 'sha384-' + crypto.createHash('sha384').update(fs.readFileSync(verifierFichierLib(c, 'demandé par le widget'))).digest('base64')]));
// marque des sources « {/* EMPREINTES_LIB : rempli par construire.js */} », ou objet déjà rempli (sources redécoupées par decouper.js depuis dist/)
const MARQUE = /const EMPREINTES_LIB = (?:\{\/\* EMPREINTES_LIB : rempli par construire\.js \*\/\}|\{ \/\/ empreintes calculées par construire\.js[^]*?\n\})/g;
if ((js.match(MARQUE) || []).length !== 1) echec('la constante EMPREINTES_LIB = {/* EMPREINTES_LIB : rempli par construire.js */} doit figurer une fois et une seule dans les sources (module 14)');
js = js.replace(MARQUE, () => `const EMPREINTES_LIB = { // empreintes calculées par construire.js sur les fichiers de lib/\n${Object.entries(empreintes).map(([c, e]) => `  '${c}': '${e}',`).join('\n')}\n}`);
// Polices citées par la feuille de style
const polices = [...new Set([...html.matchAll(/url\(\s*["']?lib\/([^"')\s]+)/g)].map(m => m[1]))];
polices.forEach(c => verifierFichierLib(c, 'cité par src/widget.html'));
// Plus aucun chargement chez cdnjs ou jsDelivr (constats 67, 102, 115)
for (const [nom, t] of [['src/js', js], ['src/widget.html', html]]) { const m = /cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.exec(t); if (m) echec(`${nom} cite encore ${m[0]} : les bibliothèques et polices doivent venir de lib/`); }
try { new Function(js); } catch (e) { echec(`erreur de syntaxe après l'écriture des empreintes : ${e.message}`); }

// ----- Content-Security-Policy (alpha 0.73.5, constat 116) : écrite dans index.html et dist/index.html -----
// Le navigateur n'exécute que les scripts du widget et le seul fichier de l'API de Grist (grist-plugin-api.js), ne contacte que le dossier lib/ du widget
// (fetch du worker de pdf.js et de la police complète des PDF), ne charge polices et images que de lib/ (images aussi en data: et blob:), lance le worker
// de pdf.js depuis une adresse blob:.
// Pas de 'unsafe-inline' pour les scripts : aucun gestionnaire écrit dans le HTML (onclick="…").
// 'unsafe-eval' est OBLIGATOIRE (alpha 0.73.7) : la vraie bibliothèque grist-plugin-api.js est un paquet webpack dont chaque module passe par eval() ;
// sans lui elle ne s'exécute pas, window.grist reste absent et le widget reste sur « Chargement des données… » (panne des 0.73.5 et 0.73.6).
// Le widget lui-même n'utilise ni eval ni new Function ; les scripts venus d'ailleurs et les envois de données restent interdits.
// 'unsafe-inline' pour les styles : le widget écrit beaucoup d'attributs style="…" (et l'API de Grist pose une balise <style> pour le thème).
// frame-ancestors, report-uri et sandbox sont ignorés dans une balise meta : ils demanderaient un en-tête HTTP, que GitHub Pages ne permet pas de poser.
// Vérifiée dans Chromium par banc/navigateur_csp.js (zéro violation, requêtes limitées aux dossiers du widget et à l'API de Grist).
// P125 (alpha 0.73.11) : dans index.html (page publiée par GitHub Pages), « 'self' » est remplacé par les dossiers du widget. 'self' valait
// https://juliancoline.github.io, c'est-à-dire tous les sites GitHub Pages du compte et tous les fichiers du dépôt (banc/…). Les scripts sont limités
// à …/IBR/dist/ (le widget) et …/IBR/lib/ (bibliothèques) ; réseau, polices, styles et images à …/IBR/lib/. Chaque source se termine par « / » :
// elle vaut alors pour tout le dossier (sans « / », seulement pour le fichier de ce nom). Après une redirection, le navigateur ne regarde plus que le
// site, pas le chemin : les bibliothèques gardent donc leur empreinte (integrity), qui reste la vraie protection de leur contenu.
// L'adresse vient de ADRESSE_PUBLIQUE_LIB (module 14), seule source : un établissement qui publie le widget à une autre adresse la change là.
// dist/index.html sert aux essais sur le poste (autre adresse, port variable) : il garde « 'self' » (CSP_LOCALE), le reste de la politique est le même.
// Relecture (alpha 0.73.11) : la norme CSP compare les chemins à la lettre, majuscules comprises. Une page ouverte à …/ibr/ (adresse saisie dans
// Grist avec une autre casse, que GitHub Pages sert peut-être quand même) demanderait ses fichiers en …/ibr/dist/ et …/ibr/lib/, refusés : le widget
// ne démarrerait pas. index.html désigne donc le script du widget et les polices de l'écran par leur adresse complète (…/IBR/dist/…, …/IBR/lib/…) :
// quelle que soit l'adresse d'ouverture de la page, tout vient des dossiers exacts que la politique autorise (ADRESSE_LIB, module 14, suit le script).
const adressePubliee = /^const ADRESSE_PUBLIQUE_LIB = '(https:\/\/[a-z0-9.-]+\/(?:[\w.-]+\/)*)lib\/';$/m.exec(js);
if (!adressePubliee) echec("la constante ADRESSE_PUBLIQUE_LIB (module 14) doit valoir l'adresse https publiée du dossier lib/ du widget, terminée par « /lib/ » : la Content-Security-Policy de index.html en est tirée");
const ADRESSE_PUBLIEE = adressePubliee[1], DOSSIER_CODE = ADRESSE_PUBLIEE + 'dist/', DOSSIER_LIB = ADRESSE_PUBLIEE + 'lib/';
const politique = ({ scripts, lib }) => [
  "default-src 'none'",
  `script-src ${scripts} 'unsafe-eval' https://docs.getgrist.com/grist-plugin-api.js`,   // ce seul fichier de Grist, pas tout le site (fichiers déposés…)
  `style-src ${lib} 'unsafe-inline'`,
  `font-src ${lib}`,
  `img-src ${lib} data: blob:`,
  `connect-src ${lib}`,
  "worker-src blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');
const CSP = politique({ scripts: `${DOSSIER_CODE} ${DOSSIER_LIB}`, lib: DOSSIER_LIB });   // index.html (GitHub Pages)
const CSP_LOCALE = politique({ scripts: "'self'", lib: "'self'" });                     // dist/index.html (essai sur le poste)
// Ce que la politique interdirait et qui casserait le widget : refusé dès la construction
const GESTIONNAIRE_EN_LIGNE = /<[a-z][^<>]*?\son(?:click|dblclick|submit|change|input|load|error|key(?:down|up|press)|mouse\w+|pointer\w+|focus\w*|blur|contextmenu|drag\w*|drop|paste|copy|cut|wheel|scroll|toggle|reset|select)\s*=/i;
for (const [nom, t] of [['src/js', js], ['src/widget.html', html]]) {
  const g = GESTIONNAIRE_EN_LIGNE.exec(t); if (g) echec(`${nom} contient un gestionnaire d'événement écrit dans le HTML (« ${g[0].slice(-40)} ») : la Content-Security-Policy le bloquerait. Utilise addEventListener.`);
  const e = /\beval\s*\(|\bnew Function\s*\(|\b(?:setTimeout|setInterval)\s*\(\s*['"`]|javascript:\s*[^\s'"`»]/.exec(t.replace(/^\s*\/\/.*$/gm, ''));
  if (e) echec(`${nom} contient « ${e[0]} » : du code fabriqué à partir de texte, que la Content-Security-Policy bloquerait.`);
  if (/<script\b(?![^>]*\bsrc=)/i.test(nom === 'src/js' ? '' : t)) echec(`${nom} contient un <script> en ligne : la Content-Security-Policy le bloquerait.`);
}

const policesVers = base => html.replace(/url\(\s*(["']?)lib\//g, (_, q) => `url(${q}${base}`);
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, 'widget_eleves_JS.js'), js);
// Page complète pour installer le widget par une URL. Le numéro de version est ajouté à l'adresse du script (?v=…) :
// à chaque nouvelle version, le navigateur recharge le code au lieu de garder l'ancien en cache.
const page = (scriptSrc, h, csp) => `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gestion des élèves (Interface Beau Regard) · ${version}</title>
<script src="https://docs.getgrist.com/grist-plugin-api.js"></script></head>
<body>
${h}
<script src="${scriptSrc}?v=${encodeURIComponent(version.replace(/\s+/g, '-'))}"></script>
</body></html>
`;
fs.writeFileSync(path.join(dist, 'index.html'), page('widget_eleves_JS.js', policesVers('../lib/'), CSP_LOCALE));
fs.writeFileSync(path.join(ici, 'index.html'), page(DOSSIER_CODE + 'widget_eleves_JS.js', policesVers(DOSSIER_LIB), CSP));   // adresses complètes (voir P125)
console.log(`Widget ${version} construit : ${modules.length} modules, ${js.split('\n').length} lignes, ${Math.round(js.length / 1024)} Ko → dist/ et index.html`);
console.log(`Content-Security-Policy de index.html : ${CSP}`);
console.log(`Content-Security-Policy de dist/index.html (essai local) : ${CSP_LOCALE}`);
console.log(`Bibliothèques de lib/ : ${demandes.length} fichiers avec empreinte (${demandes.join(', ')}), ${polices.length} polices`);
