// Relevé des tests du banc : lance chaque test l'un après l'autre contre dist/ (sans reconstruire) et écrit un fichier JSON
// (commande, code de sortie, vérifications réussies et en échec, dernières lignes). Sert de référence avant une correction du widget,
// puis de comparaison après :
//   node banc/releve_tests.js avant.json                    tous les tests (t1 à t40, singe court, nav : essai dans Chromium)
//   node banc/releve_tests.js apres.json t9 t17              seulement ceux-là
//   node banc/releve_tests.js --comparer avant.json apres.json    vérifications qui ont changé de résultat
// Les sorties complètes sont gardées dans banc/resultats/releve/ (dossier ignoré par git).
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const RACINE = path.join(__dirname, '..'), TRACES = path.join(__dirname, 'resultats', 'releve');
const TESTS = [['t1', 'banc/t1_fumee.js'], ['t2', 'banc/t2_singe.js', '1', '300'], ['t3', 'banc/t3_profils.js'], ['t4', 'banc/t4_imports.js'], ['t5', 'banc/t5_ecritures_profils.js'], ['t6', 'banc/t6_pensions.js'],
  ['t7', 'banc/t7_effectifs.js'], ['t8', 'banc/t8_proprietaire.js'], ['t9', 'banc/t9_fonctions_v48.js'], ['t10', 'banc/t10_fonctions_v50.js'], ['t11', 'banc/t11_classes.js'], ['t12', 'banc/t12_neutre.js'],
  ['t14', 'banc/t14_alpha060.js'], ['t15', 'banc/t15_alpha061.js'], ['t16', 'banc/t16_alpha062.js'], ['t17', 'banc/t17_alpha063.js'], ['t18', 'banc/t18_alpha067.js'], ['t19', 'banc/t19_alpha068.js'],
  ['t20', 'banc/t20_alpha069.js'], ['t21', 'banc/t21_alpha070.js'], ['t22', 'banc/t22_alpha071.js'], ['t23', 'banc/t23_alpha072.js'], ['t24', 'banc/t24_alpha073.js'], ['t25', 'banc/t25_bibliotheques.js'],
  ['t26', 'banc/t26_propositions_a.js'], ['t27', 'banc/t27_propositions_b.js'], ['t28', 'banc/t28_propositions_c.js'],
  ['t29', 'banc/t29_etablissements_a.js'], ['t30', 'banc/t30_etablissements_b.js'], ['t31', 'banc/t31_etablissements_c.js'], ['t32', 'banc/t32_etablissements_fin.js'],
  ['t33', 'banc/t33_rapidite_a.js'], ['t34', 'banc/t34_rapidite_b.js'], ['t35', 'banc/t35_rapidite_c.js'], ['t36', 'banc/t36_rapidite_fin.js'], ['t37', 'banc/t37_reorganisation.js'], ['t38', 'banc/t38_suites_lot5.js'], ['t39', 'banc/t39_remarques.js'], ['t40', 'banc/t40_decisions.js'],
  ['nav', 'banc/navigateur_csp.js']];
const DELAI = Number(process.env.DELAI || 420) * 1000;   // par test, en secondes (DELAI=600 node banc/releve_tests.js …)

if (process.argv[2] === '--comparer') {
  const [a, b] = process.argv.slice(3).map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
  let ecarts = 0;
  for (const t of Object.keys(b.tests)) { const x = a.tests[t], y = b.tests[t]; if (!x) continue;
    // une vérification est reconnue par son libellé, nombres mis à part (« 3 page(s) » ou « 4 page(s) » : la même), et par son rang si le libellé revient
    const parLibelle = V => { const n = new Map(); return new Map(V.map(v => { const k = v.libelle.replace(/\d+([.,]\d+)?/g, '#'), i = (n.get(k) || 0) + 1; n.set(k, i); return [i > 1 ? `${k} (${i})` : k, v.ok]; })); };
    const avant = parLibelle(x.verifications), apres = parLibelle(y.verifications);
    // … sauf le nombre de pages d'un PDF (« 3 page(s) » → « 4 page(s) ») : une mise en page changée (jsPDF, autoTable) est signalée
    const pagesDe = V => { const n = new Map(), m = new Map(); V.forEach(v => { const k = v.libelle.replace(/\d+([.,]\d+)?/g, '#'), i = (n.get(k) || 0) + 1; n.set(k, i);
      const p = (v.libelle.match(/\d+\s*pages?\b/gi) || []).join(' '); if (p) m.set(i > 1 ? `${k} (${i})` : k, p); }); return m; };
    const pagesAvant = pagesDe(x.verifications), pagesApres = pagesDe(y.verifications);
    const pagesChangees = [...pagesAvant].filter(([l, p]) => pagesApres.has(l) && pagesApres.get(l) !== p).map(([l, p]) => `${l} : ${p} → ${pagesApres.get(l)}`);
    const perdues = [...avant].filter(([l, ok]) => ok && apres.get(l) === false).map(([l]) => l), gagnees = [...apres].filter(([l, ok]) => ok && avant.get(l) === false).map(([l]) => l);
    const disparues = [...avant.keys()].filter(l => !apres.has(l)), nouvelles = [...apres.keys()].filter(l => !avant.has(l));
    // tests sans compteur (fumée, singe, profils, imports…) : lignes de sortie qui ont changé, durées mises à part
    const net = l => l.replace(/\d+ ms/g, '… ms').replace(/\s+/g, ' ').trim(), sx = (x.sortie || []).map(net), sy = (y.sortie || []).map(net);
    const lignesAvant = sx.filter(l => !sy.includes(l)), lignesApres = sy.filter(l => !sx.includes(l));
    if (x.code !== y.code || pagesChangees.length || perdues.length || gagnees.length || disparues.length || nouvelles.length || x.problemes !== y.problemes || lignesAvant.length || lignesApres.length) { ecarts++;
      console.log(`\n■ ${t} : code ${x.code} → ${y.code} · réussies ${x.reussies ?? '–'} → ${y.reussies ?? '–'} · en échec ${x.echecs ?? '–'} → ${y.echecs ?? '–'}${x.problemes !== y.problemes ? ` · problèmes signalés ${x.problemes} → ${y.problemes}` : ''}`);
      pagesChangees.forEach(l => console.log('   ≠ nombre de pages changé :', l));
      perdues.forEach(l => console.log('   ✗ RÉGRESSION :', l)); gagnees.forEach(l => console.log('   ✓ réparée :', l));
      disparues.forEach(l => console.log('   – plus exécutée (ou libellé changé) :', l)); nouvelles.forEach(l => console.log('   + nouvelle (ou libellé changé) :', l));
      lignesAvant.slice(0, 12).forEach(l => console.log('   avant :', l.slice(0, 300))); lignesApres.slice(0, 12).forEach(l => console.log('   après :', l.slice(0, 300)));
      if (lignesAvant.length + lignesApres.length) console.log('   (test sans compteur : lis ces lignes ; les actions au hasard de t2 et t3 dépendent aussi de la vitesse de la machine)'); } }
  console.log(ecarts ? `\n${ecarts} test(s) avec un écart` : 'Aucun écart entre les deux relevés');
  process.exit(0);
}

const sortie = process.argv[2]; if (!sortie) { console.error('Usage : node banc/releve_tests.js <fichier.json> [t1 t9 …]   ou   --comparer avant.json apres.json'); process.exit(1); }
const choisis = process.argv.slice(3), liste = TESTS.filter(t => !choisis.length || choisis.includes(t[0]));
fs.mkdirSync(TRACES, { recursive: true });
const releve = { date: new Date().toISOString(), node: process.version, widget: (/(alpha \d+\.\d+)/.exec(fs.readFileSync(path.join(RACINE, 'dist', 'widget_eleves_JS.js'), 'utf8').slice(0, 400)) || [])[1] || '', delaiSecondes: DELAI / 1000, tests: {} };
if (fs.existsSync(sortie) && choisis.length) { try { Object.assign(releve.tests, JSON.parse(fs.readFileSync(sortie, 'utf8')).tests); } catch (e) { /* relevé illisible : on repart de zéro */ } }
for (const [nom, script, ...args] of liste) {
  const commande = ['node', script, ...args].join(' '), t0 = Date.now();
  const r = spawnSync(process.execPath, [script, ...args], { cwd: RACINE, encoding: 'utf8', timeout: DELAI, maxBuffer: 64 * 1024 * 1024, killSignal: 'SIGKILL' });
  const texte = `${r.stdout || ''}${r.stderr ? `\n--- sortie d'erreur ---\n${r.stderr}` : ''}`, lignes = texte.split('\n').map(l => l.replace(/\s+$/, ''));
  fs.writeFileSync(path.join(TRACES, `${nom}.txt`), texte);
  const verifications = lignes.map(l => /^\s*([✓✗])\s+(.*)$/.exec(l)).filter(Boolean).map(m => ({ ok: m[1] === '✓', libelle: m[1] === '✓' ? m[2] : m[2].split(' → ')[0] }));
  const bilan = /(\d+) vérifications réussies, (\d+) en échec/.exec(texte);
  const horsDelai = !!(r.error && r.error.code === 'ETIMEDOUT') || r.signal === 'SIGKILL';
  // tests sans compteur (fumée, singe, profils…) : lignes qui signalent un problème
  const problemes = lignes.filter(l => /^###|ÉCHEC|ERREUR AFFICHÉE|EXCEPTIONS:|INCOHÉRENT|REJET|⚠|problème\(s\)|incohérent\(s\)|exceptions:? [1-9]|rejets:? [1-9]/.test(l) && !/^\s*note :/.test(l)).length;
  releve.tests[nom] = { commande, code: horsDelai ? null : r.status, horsDelai, dureeSecondes: Math.round((Date.now() - t0) / 1000),
    reussies: bilan ? Number(bilan[1]) : verifications.length ? verifications.filter(v => v.ok).length : null, echecs: bilan ? Number(bilan[2]) : verifications.length ? verifications.filter(v => !v.ok).length : null,
    bilanAffiche: !!bilan, problemes, verifications, dernieresLignes: lignes.filter(l => l.trim()).slice(-15).map(l => l.slice(0, 600)),
    ...(verifications.length ? {} : { sortie: lignes.filter(l => l.trim()).slice(0, 250).map(l => l.slice(0, 600)) }) };
  const x = releve.tests[nom];
  console.log(`${nom.padEnd(4)} code ${String(x.code).padEnd(4)} ${String(x.dureeSecondes).padStart(4)} s · ${x.reussies === null ? 'sans compteur' : `${x.reussies} réussies, ${x.echecs} en échec`}${x.problemes ? ` · ${x.problemes} ligne(s) de problème` : ''}${horsDelai ? ' · HORS DÉLAI' : ''}`);
  fs.writeFileSync(sortie, JSON.stringify(releve, null, 1));
}
console.log(`→ ${sortie} · sorties complètes : banc/resultats/releve/`);
