// Banc du référentiel des classes (v50.6) : classes détectées dans la démarche sans rien bloquer, renommage, réglages
const fs = require('fs'), path = require('path'), { creer, sleep, rejets } = require('./banc.js');
const { js, html, resultats: RESULTATS } = require('./fichiers.js');
const OUT = path.join(RESULTATS, 'classes'); fs.mkdirSync(OUT, { recursive: true });
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 300) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
const clic = async (E, sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
const COLC = 'quelle_est_la_classe_de_l_inscription';
(async () => {
  const A = creer({ js, html, sortie: OUT }); await A.demarrer(); await sleep(300);
  A.ouvrir('admin'); await sleep(200); A.d.querySelector('[data-adm=installation]').click(); await sleep(150);
  A.d.querySelector('#adm-email').value = 'proprietaire@educagri.fr'; await clic(A, '#adm-installer', 1600);

  titre('Classes de départ');
  verifier(A.S.classes.length === 13 && !A.S.classes.some(c => c.nouvelle), `13 classes connues, aucune nouvelle (${A.S.classes.length})`);
  A.ouvrir('menu'); await sleep(200);
  verifier(!A.d.querySelector('#voir-classes'), 'pas d’alerte sur l’accueil');

  titre('Classes nouvelles dans la démarche : rien ne bloque');
  const ch = A.db.Demarche_143979_champs;
  let renommes = 0; ch[COLC] = ch[COLC].map(c => c === 'Terminal Pro SAPAT' ? (renommes++, 'Terminale Pro SAPAT') : c);
  let cuisine = 0; ch[COLC] = ch[COLC].map((c, i) => c === 'Seconde Pro ABIL' && cuisine < 3 ? (cuisine++, 'CAP Cuisine 1ère année') : c);
  const B = creer({ js, html, db: A.db, formules: A.formules, sortie: OUT }); await B.demarrer(); await sleep(500);
  const nv = B.S.classes.filter(c => c.nouvelle).map(c => `${c.nom}=${c.court}`);
  verifier(nv.length === 2 && nv.includes('Terminale Pro SAPAT=Term SAPAT') && nv.includes('CAP Cuisine 1ère année=CAP Cuisine 1'), 'deux classes nouvelles détectées, avec un libellé court proposé', nv.join(' | '));
  verifier(!!B.d.querySelector('#voir-classes'), 'alerte sur l’accueil pour l’administration', B.T('#vue').slice(0, 200));
  for (const p of ['eleves', 'stats', 'tableaux', 'tarifs', 'pension', 'cahiers', 'options', 'autorisations', 'plans']) { B.ouvrir(p); await sleep(350); }
  B.S.ongletStats = 'effectifs'; B.ouvrir('stats'); await sleep(300);
  verifier(!exceptions(B).length, `toutes les pages s’ouvrent sans erreur (${renommes} élèves dans la classe renommée, ${cuisine} dans la nouvelle)`, exceptions(B).map(x => x.msg).join(' | '));
  B.S.ongletTarifs = 'remises'; B.ouvrir('tarifs'); await sleep(300);
  verifier((B.T('#vue').match(/à compléter/g) || []).length === 2, 'Tarifs : les deux classes nouvelles apparaissent, marquées « à compléter »');
  const e = B.S.eleves.find(x => x[COLC] === 'CAP Cuisine 1ère année');
  verifier(B.evalJS(`calculPension(window.__W.S.eleves.find(x => x.${COLC} === 'CAP Cuisine 1ère année')).alertes.join(' ')`).includes('sans réglage dans Tarifs'), 'pension : alerte « classe sans réglage dans Tarifs »');

  titre('Onglet Administration › Classes');
  B.S.adminOnglet = 'classes'; B.ouvrir('admin'); await sleep(400);
  const lignes = [...B.d.querySelectorAll('#vue tbody tr')];
  verifier(lignes.length === 15 && B.d.querySelectorAll('[data-cl-reprise]').length === 2, `15 lignes, dont 2 nouvelles avec le choix « reprend … » (${lignes.length})`);
  const iTerm = B.S.classesBrouillon.findIndex(c => c.nom === 'Terminale Pro SAPAT'), iCap = B.S.classesBrouillon.findIndex(c => c.nom === 'CAP Cuisine 1ère année');
  const sel = B.d.querySelector(`[data-cl-reprise="${iTerm}"]`); sel.value = 'Terminal Pro SAPAT'; sel.dispatchEvent(new B.w.Event('change', { bubbles: true })); await sleep(300);
  verifier(B.S.classesBrouillon[iTerm].court === 'Term SAPAT' && B.S.classesBrouillon[iTerm].couleur === '#1f5a3d', 'renommage : libellé et couleur de l’ancienne classe repris');
  const ic = B.d.querySelector(`[data-cl-court="${iCap}"]`); ic.value = 'CAP Cuis 1'; ic.dispatchEvent(new B.w.Event('input', { bubbles: true }));
  const co = B.d.querySelector(`[data-cl-couleur="${iCap}"]`); co.value = '#aa3377'; co.dispatchEvent(new B.w.Event('input', { bubbles: true }));
  const pb = B.d.querySelector(`[data-cl-postbac="${iCap}"]`); pb.checked = true; pb.dispatchEvent(new B.w.Event('change', { bubbles: true }));
  await clic(B, `[data-cl-monter="${iCap}"]`, 300);
  await clic(B, '#cl-enregistrer', 1200);
  const sauve = JSON.parse(A.db.Parametres_generaux.Valeur[A.db.Parametres_generaux.Cle.indexOf('classes')] || '[]');
  verifier(sauve.length === 14 && !sauve.some(c => c.nom === 'Terminal Pro SAPAT') && sauve.some(c => c.nom === 'Terminale Pro SAPAT'), `référentiel enregistré : 14 classes, l’ancien nom remplacé (${sauve.length})`);
  const T = JSON.parse(A.db.Pension_parametres.Valeur[A.db.Pension_parametres.Cle.indexOf('tarifs')]);
  verifier(JSON.stringify(T.classes['Terminale Pro SAPAT']) === JSON.stringify(T.classes['Terminal Pro SAPAT']) && T.classes['Terminale Pro SAPAT'].photocopie === 41.5, 'tarifs de l’ancienne classe repris (stage, photocopies)', JSON.stringify(T.classes['Terminale Pro SAPAT']));
  verifier(!B.S.classes.some(c => c.nouvelle), 'plus aucune classe nouvelle après enregistrement');
  verifier(B.w.__W.evalInterne("couleurClasse('CAP Cuisine 1ère année')") === '#aa3377' && B.w.__W.evalInterne("courtClasse('CAP Cuisine 1ère année')") === 'CAP Cuis 1', 'couleur et libellé court personnalisés appliqués');
  verifier(B.w.__W.evalInterne(`estBTS(window.__W.S.eleves.find(x => x.${COLC} === 'CAP Cuisine 1ère année'))`) === true, 'type post-bac appliqué (internat pôle BTS)');
  verifier(B.w.__W.evalInterne("rangClasse('CAP Cuisine 1ère année')") === sauve.findIndex(c => c.nom === 'CAP Cuisine 1ère année') && sauve.findIndex(c => c.nom === 'CAP Cuisine 1ère année') < sauve.length - 1, 'ordre modifié appliqué aux listes');
  verifier(!B.calc && !B.refus.length && !exceptions(B).length, 'aucune erreur', exceptions(B).map(x => x.msg).join(' | '));
  const C = creer({ js, html, db: A.db, formules: A.formules, sortie: OUT }); await C.demarrer(); await sleep(400);
  verifier(C.w.__W.evalInterne("courtClasse('CAP Cuisine 1ère année')") === 'CAP Cuis 1' && !C.S.classes.some(c => c.nouvelle), 'réglages relus à l’ouverture suivante');
  console.log(`\n=== ${ok} vérifications réussies, ${ko} en échec · rejets non rattrapés : ${rejets.length}`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.log('ÉCHEC', e.stack); process.exit(1); });
