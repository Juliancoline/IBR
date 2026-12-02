// Découpe le fichier JavaScript du widget en modules, un par section « // N. Titre » (l'ordre du fichier est conservé)
const fs = require('fs'), path = require('path');
const [src, dest] = process.argv.slice(2);
const texte = fs.readFileSync(src, 'utf8'), lignes = texte.split('\n');
const debuts = [];
for (let i = 0; i < lignes.length - 2; i++) if (/^\/\/ =+$/.test(lignes[i]) && /^\/\/ \d+\. /.test(lignes[i + 1]) && lignes.slice(i + 2, i + 5).some(l => /^\/\/ =+$/.test(l))) debuts.push(i);
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').split('_').slice(0, 4).join('_');
fs.mkdirSync(dest, { recursive: true });
const morceaux = [[0, debuts[0]], ...debuts.map((d, k) => [d, k + 1 < debuts.length ? debuts[k + 1] : lignes.length])];
morceaux.forEach(([a, b], k) => {
  const titre = k === 0 ? 'en_tete' : (() => { const m = /^\/\/ (\d+)\. (.*)$/.exec(lignes[a + 1]); return `section_${m[1].padStart(2, '0')}_${slug(m[2])}`; })();
  const nom = `${String(k).padStart(2, '0')}_${titre}.js`;
  const contenu = lignes.slice(a, b).join('\n') + (b < lignes.length ? '\n' : '');
  fs.writeFileSync(path.join(dest, nom), contenu);
  console.log(nom, b - a, 'lignes');
});
