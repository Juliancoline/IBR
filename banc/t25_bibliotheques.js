// Banc alpha 0.73.5 (lot 5, bibliothèques) : jsPDF, autoTable et SheetJS chargés depuis lib/ avec leur empreinte (plus de cdnjs ni de
// jsDelivr), fichier altéré refusé, empreintes de dist/ conformes aux fichiers de lib/, logos : seules les images « data:image/… » passent
// et aucune adresse web ne déclenche de requête (constats 67, 68, 102, 114, 115).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { creer, sleep } = require('./banc.js');
const { js, html, resultats: RESULTATS } = require('./fichiers.js');
const OUT = path.join(RESULTATS, 'a0735_lib'); fs.mkdirSync(OUT, { recursive: true });
const LIB = path.join(__dirname, '..', 'lib');
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 600) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';

(async () => {
  titre('Construction : empreintes et adresses');
  const emp = Object.fromEntries([...js.matchAll(/^ {2}'([\w./-]+)': '(sha384-[A-Za-z0-9+/=]+)',$/gm)].map(m => [m[1], m[2]]));
  const reel = f => 'sha384-' + crypto.createHash('sha384').update(fs.readFileSync(path.join(LIB, f))).digest('base64');
  // alpha 0.73.11 (P120) : aux 5 bibliothèques s'ajoutent les 4 fichiers de la police complète des PDF, eux aussi vérifiés par leur empreinte
  const POLICE_PDF = ['NotoSans-Bold.ttf', 'NotoSans-BoldItalic.ttf', 'NotoSans-Italic.ttf', 'NotoSans-Regular.ttf'].map(f => `polices/noto-sans/2.015/${f}`);
  verifier(Object.keys(emp).length === 9 && Object.keys(emp).filter(f => !/\.js$/.test(f)).sort().join() === POLICE_PDF.join() && Object.entries(emp).every(([f, e]) => fs.existsSync(path.join(LIB, f)) && reel(f) === e),
    `EMPREINTES_LIB : 5 bibliothèques et les 4 fichiers de la police complète des PDF, empreintes égales à celles des fichiers de lib/ (${Object.keys(emp).join(', ')})`);
  const index = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), indexDist = fs.readFileSync(path.join(__dirname, '..', 'dist', 'index.html'), 'utf8');
  verifier(!/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.test(js + html + index + indexDist), 'ni cdnjs ni jsDelivr dans dist/ et index.html');
  // alpha 0.73.11 (relecture de P125) : index.html désigne ses polices par l'adresse complète du dossier lib/ publié (…/IBR/lib/polices/…), pour
  // rester utilisable si la page est ouverte à une adresse d'une autre casse ; toute autre adresse http(s) reste refusée, dans les trois fichiers
  const LIB_PUBLIE = (/^const ADRESSE_PUBLIQUE_LIB = '(https:\/\/[^']+\/lib\/)';$/m.exec(js) || [])[1] || '§';
  const policesIndex = [...index.matchAll(/url\(\s*["']?(https?:[^"')\s]+)/gi)].map(m => m[1]);
  verifier(index.includes(`url(${LIB_PUBLIE}polices/Marianne-Regular.woff2)`) && /url\(\.\.\/lib\/polices\/Marianne-Regular\.woff2\)/.test(indexDist) && /url\(lib\/polices\/Marianne-Regular\.woff2\)/.test(html)
    && policesIndex.length === 8 && policesIndex.every(u => u.startsWith(`${LIB_PUBLIE}polices/`)) && !/url\(\s*["']?https?:/i.test(indexDist + html),
    'polices : lib/ publié (index.html, adresse complète), lib/ (src/widget.html), ../lib/ (dist/index.html), aucune adresse d’un autre site');
  verifier([...Object.keys(emp).map(f => path.dirname(f)), 'polices'].every(d => fs.readdirSync(path.join(LIB, d)).some(f => /^LICEN[CS]E/i.test(f))), 'une licence à côté de chaque bibliothèque et des polices');
  verifier(Object.keys(emp).every(f => (/\.js$/.test(f) ? /^[\w-]+\/\d+\.\d+[\w.-]*\/[^/]+$/ : /^polices\/[\w-]+\/\d+\.\d+[\w.-]*\/[^/]+$/).test(f)), 'chaque bibliothèque rangée dans un dossier qui porte sa version (lib/<nom>/<version>/…, police complète : lib/polices/<nom>/<version>/…)');

  const A = creer({ js, html, sortie: OUT }); await A.demarrer(); await sleep(500);
  const I = s => A.w.__W.evalInterne(s);
  titre('Chargement à la demande : premier PDF');
  verifier(!A.w.jspdf && !A.w.XLSX && A.bibliotheques.length === 0, 'aucune bibliothèque chargée à l’ouverture du widget');
  const n0 = A.fichiers.length;
  await I(`exporterPDF({ titre: 'Essai bibliothèques', nom: 'essai_lib', entetes: ['Nom', 'Classe'], lignes: [['Durand', '2nde'], ['Martin', '1re']] })`); await sleep(300);
  const pdf = A.fichiers.slice(n0).find(f => f.type === 'pdf');
  verifier(pdf && pdf.pages === 1, `PDF produit avec jsPDF ${A.w.jspdf && A.w.jspdf.jsPDF.version} et autoTable (${pdf ? pdf.pages + ' page' : 'aucun fichier'})`, JSON.stringify(A.erreurs.slice(-3)));
  verifier(/^4\./.test(String(A.w.jspdf && A.w.jspdf.jsPDF.version)), `jsPDF en version 4 (${A.w.jspdf && A.w.jspdf.jsPDF.version})`);
  const L = A.bibliotheques.map(b => `${b.chemin} ${b.ok ? 'ok' : b.erreur}`);
  verifier(A.bibliotheques.length === 2 && A.bibliotheques.every(b => b.ok && b.src.startsWith('https://juliancoline.github.io/IBR/lib/') && b.crossorigin === 'anonymous' && b.integrite === emp[b.chemin]),
    `jsPDF puis autoTable demandés à lib/ (adresse publique : le banc exécute le code sans balise <script>, donc sans adresse de base), avec empreinte et crossorigin (${L.join(' · ')})`);
  await I(`exporterPDF({ titre: 'Deuxième', nom: 'essai_lib2', entetes: ['A'], lignes: [['1']] })`); await sleep(200);
  verifier(A.bibliotheques.length === 2, 'deuxième PDF : rien de rechargé');

  titre('Logos : seules les images « data:image/… » passent, aucune requête');
  const requetes = []; const XO = A.w.XMLHttpRequest.prototype.open; A.w.XMLHttpRequest.prototype.open = function (m, u) { requetes.push(String(u)); return XO.apply(this, arguments); };
  const garde = I(`JSON.stringify(Object.keys(logosSurs({ entete: { data: ${JSON.stringify(PNG)}, w: 1, h: 1 }, piedGauche: { data: 'https://attaquant.example/logo.png', w: 1, h: 1 }, piedDroit: { data: 'data:image/svg+xml;base64,PHN2Zz4=', w: 1, h: 1 } })))`);
  verifier(garde === '["entete"]', `logosSurs garde le PNG, refuse l’adresse https et le SVG (${garde})`);
  verifier(I(`imageSure('data:image/jpeg;base64,/9j/4AAQ') && imageSure('data:image/webp;base64,UklGRg==') && !imageSure('data:text/html;base64,PGI+') && !imageSure('data:image/png;base64,AAA" onerror="x') && !imageSure('x'.repeat(10)) && imageSure('data:image/png;base64,' + 'A'.repeat(800000)) && !imageSure('data:image/png;base64,' + 'A'.repeat(1500000))`),
    'imageSure : JPEG et WebP acceptés, ancien logo de 800 000 caractères gardé ; HTML, guillemet, texte et image de plus de 1 500 000 caractères refusés');
  verifier(I(`JSON.stringify([logosSurs({ entete: { data: 'data:image/jpg;base64,/9j/', w: 2, h: 1 } }).entete.data, logosRefuses({ entete: { data: 'https://exemple.org/x.png' }, piedGauche: { data: 'data:image/png;base64,iVBO' }, piedDroit: { data: 'data:image/svg+xml;base64,PHN2Zz4=' } })])`) === JSON.stringify(['data:image/jpeg;base64,/9j/', ['entete', 'piedDroit']]),
    'image/jpg ramené à image/jpeg ; logos enregistrés mais écartés (adresse web, SVG) repérés pour être signalés');
  // logo hostile écrit directement dans les réglages communs : ni le PDF ni la page des modèles ne le demandent
  I(`S.modeles = S.modeles || new Map(); S.modeles.set('_commun', { id: 0, d: { enteteTableaux: true, logos: { entete: { data: 'https://attaquant.example/logo.png?doc=lycee', w: 10, h: 5 } } } })`);
  const n1 = A.fichiers.length;
  await I(`exporterPDF({ titre: 'Avec en-tête', nom: 'essai_logo', entetes: ['A'], lignes: [['1']] })`); await sleep(200);
  verifier(A.fichiers.length === n1 + 1 && !requetes.length, `PDF avec en-tête et logo en adresse web : produit, sans requête (${requetes.join(', ') || 'aucune'})`);
  const direct = I(`(() => { try { const d = new window.jspdf.jsPDF(); d.addImage('https://attaquant.example/direct.png', 10, 10, 10, 10); return 'accepté'; } catch (e) { return 'refusé'; } })()`);
  verifier(direct === 'refusé' && !requetes.length, `jsPDF.addImage d’une adresse web, même appelé directement : ${direct}, aucune requête (loadFile neutralisé)`);
  I(`S.modeles.set('_commun', { id: 0, d: { logos: { entete: { data: ${JSON.stringify(PNG)}, w: 10, h: 5 } } } })`);
  const lc = I(`JSON.stringify(Object.keys(logosCourrier(communModeles())))`);
  verifier(lc === '["entete"]', `logosCourrier rend le logo valide (${lc})`);
  A.w.XMLHttpRequest.prototype.open = XO;

  titre('Excel : SheetJS chargé depuis lib/ au premier export');
  const n2 = A.fichiers.length, nb = A.bibliotheques.length;
  await I(`excelTableau({ id: 0, nom: 'Essai Excel', sources: [], colonnes: [{ id: 'c1', nom: 'Remarque', type: 'texte' }], classes: [], regimes: [] })`); await sleep(300);
  const xl = A.fichiers.slice(n2).find(f => f.type === 'xlsx'), bx = A.bibliotheques.slice(nb);
  verifier(xl && bx.length === 1 && bx[0].chemin === 'xlsx/0.18.5/xlsx.full.min.js' && bx[0].ok && bx[0].integrite === emp['xlsx/0.18.5/xlsx.full.min.js'], `classeur produit, xlsx demandé à lib/ avec empreinte (${xl ? xl.feuilles.length + ' onglet(s)' : 'aucun fichier'} ; ${bx.map(b => b.chemin + ' ' + (b.ok ? 'ok' : b.erreur)).join(' · ')})`, A.T('#erreur'));
  verifier(/^0\.18\.5$/.test(String(A.w.XLSX && A.w.XLSX.version)) && !/XLSX\.(read|readFile)\(|\.sheet_to_json\(/.test(js), `SheetJS ${A.w.XLSX && A.w.XLSX.version} : le widget n’appelle aucune fonction de lecture de classeur`);
  A.fermer();

  titre('Fichier altéré : refusé');
  const B = creer({ js: js.replace(emp['jspdf/4.2.1/jspdf.umd.min.js'], 'sha384-' + 'A'.repeat(64)), html, sortie: OUT }); await B.demarrer(); await sleep(300);
  const m = await B.w.__W.evalInterne(`chargerJsPDF().then(() => 'chargé', e => e.message)`);
  verifier(/refusée|empreinte/.test(m) && !B.w.jspdf, `jsPDF dont l’empreinte ne correspond pas : refusé (« ${m} »)`);
  const m2 = await B.w.__W.evalInterne(`chargerLib('autre/inconnu.js').then(() => 'chargé', e => e.message)`);
  verifier(/empreinte de autre\/inconnu\.js absente/.test(m2), `fichier sans empreinte : refusé avant toute requête (« ${m2} »)`);
  B.fermer();

  console.log(`\n${ok} réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
