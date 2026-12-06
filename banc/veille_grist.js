// Veille sur la bibliothèque de Grist (alpha 0.73.11, proposition P123, piste 2)
// index.html charge https://docs.getgrist.com/grist-plugin-api.js à chaque ouverture, sans empreinte : ce fichier n'a pas de numéro de version et
// Grist le change à ses mises à jour. C'est le seul code d'un autre site que le widget exécute. Le widget garde ce chargement (une copie figée
// dans lib/ risquerait de ne plus s'entendre avec une nouvelle version de Grist) ; cet outil sert à SAVOIR quand Grist a changé le fichier, pour
// refaire alors la procédure de contrôle (docs/DOCUMENTATION_CODE.md, « Bibliothèque de Grist : veille et contrôle »).
// Il lit le fichier (téléchargé, ou enregistré à la main depuis un navigateur), calcule ses empreintes et les compare à la dernière empreinte
// notée dans banc/veille_grist.json. Il n'écrit dans ce registre qu'avec --noter, une fois la procédure de contrôle faite.
// Cet outil sert au banc seulement : le widget ne l'appelle jamais, et il ne contacte aucun autre site que celui que le widget contacte déjà.
// Usage :
//   node banc/veille_grist.js                        télécharge le fichier et le compare à la dernière empreinte notée
//   node banc/veille_grist.js --fichier <chemin>     même chose sur un fichier enregistré à la main (poste qui ne joint pas docs.getgrist.com)
//   node banc/veille_grist.js [--fichier <chemin>] --noter ["remarque"]
//                                                    note l'empreinte lue dans le registre (à faire APRÈS la procédure de contrôle)
//   --registre <chemin>                              autre registre que banc/veille_grist.json (essais du banc)
// Derrière un proxy : NODE_USE_ENV_PROXY=1 node banc/veille_grist.js (Node 22.21 ou plus récent).
// Codes de sortie : 0 même fichier que la dernière empreinte notée (ou empreinte notée par --noter) ;
//                   1 fichier changé, ou aucune empreinte encore notée : faire la procédure de contrôle ;
//                   2 fichier injoignable ou illisible, ou registre illisible : rien n'est comparé.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ADRESSE = 'https://docs.getgrist.com/grist-plugin-api.js';
const args = process.argv.slice(2), option = n => { const i = args.indexOf(n); return i < 0 ? null : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : ''); };
const REGISTRE = path.resolve(option('--registre') || path.join(__dirname, 'veille_grist.json'));
const FICHIER = option('--fichier'), NOTER = args.includes('--noter'), REMARQUE = option('--noter') || '';
const arret = (code, m) => { console.log(m); process.exit(code); };

const lireRegistre = () => {
  if (!fs.existsSync(REGISTRE)) return { adresse: ADRESSE, releves: [] };
  let r; try { r = JSON.parse(fs.readFileSync(REGISTRE, 'utf8')); } catch (e) { arret(2, `✗ registre ${REGISTRE} illisible (${e.message}) : rien n'est comparé`); }
  if (!r || r.adresse !== ADRESSE || !Array.isArray(r.releves)) arret(2, `✗ registre ${REGISTRE} inattendu (adresse ou liste des relevés) : rien n'est comparé`);
  return r;
};

async function lire() {
  if (FICHIER !== null) {
    if (!FICHIER) arret(2, '✗ --fichier demande un chemin');
    try { return { octets: fs.readFileSync(FICHIER), source: `fichier enregistré à la main (${path.basename(FICHIER)})` }; } catch (e) { arret(2, `✗ fichier ${FICHIER} illisible : ${e.message}`); }
  }
  try {
    const r = await fetch(ADRESSE, { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(30000) });
    if (!r.ok) arret(2, `✗ ${ADRESSE} injoignable (réponse ${r.status}) : rien n'est comparé. Enregistre le fichier depuis un navigateur, puis --fichier <chemin>.`);
    return { octets: Buffer.from(await r.arrayBuffer()), source: r.url && r.url !== ADRESSE ? `téléchargé (redirigé vers ${r.url})` : 'téléchargé', etag: r.headers.get('etag') || '', modifie: r.headers.get('last-modified') || '', type: r.headers.get('content-type') || '' };
  } catch (e) {
    const cause = e.cause ? (e.cause.code || e.cause.message) : e.message;
    arret(2, `✗ ${ADRESSE} injoignable depuis ce poste (${cause}) : rien n'est comparé.\n  Ouvre cette adresse dans un navigateur, enregistre la page (Ctrl+S), puis : node banc/veille_grist.js --fichier <chemin du fichier>`);
  }
}

(async () => {
  const registre = lireRegistre(), lu = await lire();
  if (!lu.octets.length || !/grist/i.test(lu.octets.toString('utf8'))) arret(2, `✗ le fichier lu (${lu.octets.length} octets) ne ressemble pas à la bibliothèque de Grist : rien n'est comparé`);
  const sha256 = crypto.createHash('sha256').update(lu.octets).digest('hex'), sha384 = 'sha384-' + crypto.createHash('sha384').update(lu.octets).digest('base64');
  console.log(`Bibliothèque de Grist : ${ADRESSE}`);
  console.log(`  lu : ${lu.source}, ${lu.octets.length} octets${lu.type ? `, ${lu.type}` : ''}${lu.etag ? `, ETag ${lu.etag}` : ''}${lu.modifie ? `, modifié le ${lu.modifie}` : ''}`);
  console.log(`  sha256 ${sha256}`);
  console.log(`  ${sha384}`);
  const dernier = registre.releves[registre.releves.length - 1];
  const meme = !!dernier && dernier.sha256 === sha256;
  if (dernier) console.log(`  dernière empreinte notée : ${dernier.date}, sha256 ${dernier.sha256}${dernier.remarque ? ` (${dernier.remarque})` : ''}`);
  if (NOTER) {
    if (meme) arret(0, '✓ même fichier que la dernière empreinte notée : rien à noter');
    const releve = { date: new Date().toISOString().slice(0, 10), sha256, sha384, octets: lu.octets.length, source: lu.source };
    if (lu.etag) releve.etag = lu.etag; if (lu.modifie) releve.modifie = lu.modifie; if (REMARQUE) releve.remarque = REMARQUE;
    registre.releves.push(releve);
    fs.writeFileSync(REGISTRE, JSON.stringify(registre, null, 2) + '\n');
    const affiche = path.relative(process.cwd(), REGISTRE);
    arret(0, `✓ empreinte notée dans ${affiche && !affiche.startsWith('..') ? affiche : REGISTRE} (${registre.releves.length} relevé${registre.releves.length > 1 ? 's' : ''}) : pense à l'enregistrer dans le dépôt`);
  }
  if (meme) arret(0, '✓ même fichier que la dernière empreinte notée : Grist ne l’a pas changé, rien à faire');
  const deja = registre.releves.find(r => r.sha256 === sha256);
  arret(1, `${dernier ? `⚠ FICHIER CHANGÉ depuis le relevé du ${dernier.date}${deja ? ` (c'est celui du relevé du ${deja.date})` : ''}` : '⚠ aucune empreinte encore notée'} : fais la procédure de contrôle
  (docs/DOCUMENTATION_CODE.md, « Bibliothèque de Grist : veille et contrôle »), puis note cette empreinte :
  node banc/veille_grist.js${FICHIER ? ` --fichier ${FICHIER}` : ''} --noter "contrôlé dans Grist <version>"`);
})();
