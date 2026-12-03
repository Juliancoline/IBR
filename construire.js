// Construit le widget à partir des sources :
//   src/js/*.js (concaténés dans l'ordre de leur numéro)  →  dist/widget_eleves_JS.js
//   src/widget.html                                       →  dist/widget_eleves_HTML.html (onglet HTML du Custom Widget Builder, installation de secours)
//   les deux réunis en une page                           →  index.html à la racine du dépôt : c'est la page que GitHub Pages publie
//                                                            (https://juliancoline.github.io/IBR/), adresse à donner à Grist (« URL personnalisée »)
//                                                         →  dist/index.html : même page, pour un essai local
// puis vérifie la syntaxe. Usage : node construire.js
//
// Bibliothèques (alpha 0.73.5) : le widget charge jsPDF, autoTable, pdf.js et SheetJS depuis le dossier lib/ du dépôt (publié avec lui),
// chacune vérifiée par son empreinte sha384. Les fichiers demandés sont ceux que le code nomme dans chargerLib('…') et
// fichierLibVerifie('…') ; leurs empreintes sont calculées ici, sur les fichiers de lib/, et écrites dans la constante EMPREINTES_LIB.
// Il ne faut donc jamais les taper à la main : après avoir remplacé un fichier de lib/, relancer cette construction.
// Chaque bibliothèque est rangée dans un dossier qui porte sa version (lib/<nom>/<version>/<fichier>) : une mise à jour ajoute un dossier,
// elle ne remplace ni ne supprime jamais un fichier déjà publié (code collé dans le Builder, caches) ; refusé ici sinon.
// Polices : src/widget.html les cite en « url(lib/polices/…) » (page index.html à la racine) ; dist/index.html les prend en ../lib/,
// et l'onglet HTML de secours (sans adresse de base) à l'adresse publique du dossier lib/ (ADRESSE_PUBLIQUE_LIB du module 14).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ici = __dirname, srcJs = path.join(ici, 'src', 'js'), dist = path.join(ici, 'dist'), lib = path.join(ici, 'lib');
const echec = m => { console.error(`Construction impossible : ${m}`); process.exit(1); };
const modules = fs.readdirSync(srcJs).filter(f => /^\d{2}_.*\.js$/.test(f)).sort();
let js = modules.map(f => fs.readFileSync(path.join(srcJs, f), 'utf8')).join('');
try { new Function(js); } catch (e) { console.error('Erreur de syntaxe dans les sources :', e.message); process.exit(1); }
const version = (/Gestion des élèves (v\d+(?:\.\d+)?|alpha \d+\.\d+(?:\.\d+)?)/.exec(js) || [])[1] || '?';
let html = fs.readFileSync(path.join(ici, 'src', 'widget.html'), 'utf8');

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
const adressePublique = (/const ADRESSE_PUBLIQUE_LIB = '(https:\/\/[^']+\/lib\/)'/.exec(js) || [])[1];
if (!adressePublique) echec('constante ADRESSE_PUBLIQUE_LIB introuvable dans les sources (module 14)');
// Polices citées par la feuille de style
const polices = [...new Set([...html.matchAll(/url\(\s*["']?lib\/([^"')\s]+)/g)].map(m => m[1]))];
polices.forEach(c => verifierFichierLib(c, 'cité par src/widget.html'));
// Plus aucun chargement chez cdnjs ou jsDelivr (constats 67, 102, 115)
for (const [nom, t] of [['src/js', js], ['src/widget.html', html]]) { const m = /cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.exec(t); if (m) echec(`${nom} cite encore ${m[0]} : les bibliothèques et polices doivent venir de lib/`); }
try { new Function(js); } catch (e) { echec(`erreur de syntaxe après l'écriture des empreintes : ${e.message}`); }

// ----- Content-Security-Policy (alpha 0.73.5, constat 116) : écrite dans index.html et dist/index.html -----
// Le navigateur n'exécute que les scripts du site du widget et le seul fichier de l'API de Grist (grist-plugin-api.js), ne contacte que le site du widget (fetch du worker de pdf.js),
// ne charge polices et images que du site du widget (images aussi en data: et blob:), lance le worker de pdf.js depuis une adresse blob:.
// Pas de 'unsafe-inline' ni de 'unsafe-eval' pour les scripts : aucun gestionnaire écrit dans le HTML (onclick="…"), aucun eval ni new Function.
// 'unsafe-inline' pour les styles : le widget écrit beaucoup d'attributs style="…" (et l'API de Grist pose une balise <style> pour le thème).
// frame-ancestors, report-uri et sandbox sont ignorés dans une balise meta : ils demanderaient un en-tête HTTP, que GitHub Pages ne permet pas de poser.
// Le mode secours (Custom Widget Builder) ne reçoit pas cette balise : sa page est fabriquée par Grist.
// Vérifiée dans Chromium par banc/navigateur_csp.js (zéro violation, requêtes limitées au site du widget et à l'API de Grist).
const CSP = [
  "default-src 'none'",
  "script-src 'self' https://docs.getgrist.com/grist-plugin-api.js",   // ce seul fichier de Grist, pas tout le site (fichiers déposés…)
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "worker-src blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');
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
fs.writeFileSync(path.join(dist, 'widget_eleves_HTML.html'), policesVers(adressePublique));
// Page complète pour installer le widget par une URL. Le numéro de version est ajouté à l'adresse du script (?v=…) :
// à chaque nouvelle version, le navigateur recharge le code au lieu de garder l'ancien en cache.
const page = (scriptSrc, h) => `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gestion des élèves (Interface Beau Regard) · ${version}</title>
<script src="https://docs.getgrist.com/grist-plugin-api.js"></script></head>
<body>
${h}
<script src="${scriptSrc}?v=${encodeURIComponent(version.replace(/\s+/g, '-'))}"></script>
</body></html>
`;
fs.writeFileSync(path.join(dist, 'index.html'), page('widget_eleves_JS.js', policesVers('../lib/')));
fs.writeFileSync(path.join(ici, 'index.html'), page('dist/widget_eleves_JS.js', html));
console.log(`Widget ${version} construit : ${modules.length} modules, ${js.split('\n').length} lignes, ${Math.round(js.length / 1024)} Ko → dist/ et index.html`);
console.log(`Content-Security-Policy : ${CSP}`);
console.log(`Bibliothèques de lib/ : ${demandes.length} fichiers avec empreinte (${demandes.join(', ')}), ${polices.length} polices`);
