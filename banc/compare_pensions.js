// Compare les pensions (total par élève et par trimestre, autres frais) entre deux versions du widget, sur les données de banc
const { creer, sleep } = require('./banc.js');
const fs = require('fs');
async function totaux(js, html) {
  const A = creer({ js, html }); await A.demarrer(); await sleep(500);
  const I = s => A.w.__W.evalInterne(s);
  await I('chargerUneFois(chargerPension)'); await sleep(300);
  return JSON.parse(I(`JSON.stringify(S.eleves.filter(estInscrit).map(e => { const c = calculPension(e); return [String(e[COL.dossier]), c.lignes.map(l => [l.total, r2(l.modulesTotal + (l.popinette || 0))])]; }))`));
}
(async () => {
  const [ancJs, ancHtml, nvJs, nvHtml] = process.argv.slice(2).map(f => fs.readFileSync(f, 'utf8'));
  const a = new Map(await totaux(ancJs, ancHtml)), b = new Map(await totaux(nvJs, nvHtml));
  let diff = 0, avecPop = 0;
  for (const [k, v] of a) { const w = b.get(k); if (JSON.stringify(v) !== JSON.stringify(w)) { diff++; if (diff < 6) console.log('écart', k, JSON.stringify(v), JSON.stringify(w)); } if (v.some(x => x[1])) avecPop++; }
  console.log(`${a.size} élèves comparés · ${avecPop} avec des autres frais · ${diff} écart(s)`);
  process.exit(0);
})();
