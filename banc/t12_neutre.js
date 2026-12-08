// Banc du widget « neutre » : un autre établissement, une autre démarche (n°150389), d'autres classes et options.
// Aucun réglage de Beauregard ne doit apparaître ; les Premiers pas guident le paramétrage.
const fs = require('fs'), path = require('path'), { creer, sleep, rejets } = require('./banc.js');
const { js, html, resultats: RESULTATS } = require('./fichiers.js');
const OUT = path.join(RESULTATS, 'neutre'); fs.mkdirSync(OUT, { recursive: true });
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 300) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
const clic = async (E, sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
const { dbNeutre, NOUVELLES } = require('./neutre_db.js'); const db = dbNeutre();
const BEAUREGARD = ['SAPAT', 'SAPVER', 'LCQ', 'ABIL', '3ème Prépa', 'Musculation', 'Tir à l', 'Villefranche', 'Beauregard', 'BEAUREGARD'];
const traces = t => BEAUREGARD.filter(m => String(t).includes(m));
(async () => {
  titre('Ouverture dans le document d’un autre établissement');
  const A = creer({ js, html, db, source: 'Demarche_150389_champs', sortie: OUT }); await A.demarrer(); await sleep(500);
  verifier(A.S.eleves.length === 205 && A.S.classes.length === NOUVELLES.length && A.S.classes.every(c => NOUVELLES.includes(c.nom)), `classes tirées de la démarche seulement (${A.S.classes.map(c => c.nom).join(', ')})`);
  verifier(/GESTION DES ÉLÈVES/.test(A.T('.titre-etab')) && !traces(A.T('#vue')).length, 'accueil neutre : aucun nom, classe ou option de Beauregard', traces(A.T('#vue')).join(', '));
  verifier(!!A.d.querySelector('#ouvrir-premiers-pas'), 'bouton « Paramétrer le widget » sur l’accueil');
  const opts = A.w.__W.evalInterne('JSON.stringify(OPTIONS)');
  verifier(/Équitation/.test(opts) && /Rugby/.test(opts) && !/Musculation/.test(opts), 'options tirées des réponses de la démarche', opts);
  A.ouvrir('tarifs'); await sleep(400);
  const T = A.S.tarifs;
  verifier(T && !Object.keys(T.classes).length && Object.values(T.regimes).every(r => !r.annuel) && !T.vacances.length && T.trimestres.every(t => t.semaines > 0),
    'tarifs de départ neutres : montants à 0, aucune classe de Beauregard, calendrier type', T && JSON.stringify(T.trimestres.map(t => t.semaines)));
  verifier(!traces(A.T('#vue')).length && [...A.d.querySelectorAll('#vue tbody td.cl')].filter(td => /à compléter/.test(td.textContent)).length === NOUVELLES.length, 'Tarifs : les classes de la démarche, toutes « à compléter »', traces(A.T('#vue')).join(', '));
  A.ouvrir('plans'); await sleep(300);
  verifier(!Object.keys(A.S.plans || {}).length && !/pôle BTS|BTS CH/.test(A.T('#vue')), 'aucun plan d’internat de Beauregard');
  for (const p of ['eleves', 'stats', 'tableaux', 'fregata', 'modifs', 'pension', 'autorisations', 'cahiers', 'options', 'discipline', 'elections', 'infirmerie', 'map', 'modeles', 'publipostage']) {
    A.ouvrir(p); await sleep(300);
    const t = traces(A.T('#vue')).filter(m => !(p === 'modeles' && m === 'Beauregard'));
    if (t.length) verifier(false, `page ${p} sans trace de Beauregard`, t.join(', '));
  }
  A.S.ongletStats = 'effectifs'; A.ouvrir('stats'); await sleep(300);
  A.S.ongletStats = 'octobre'; A.ouvrir('stats'); await sleep(300);
  verifier(!/2nde GT A\*|BTS BQ 1/.test(A.T('#vue')), 'effectifs d’octobre : pas d’historique de Beauregard');
  verifier(!exceptions(A).length, 'toutes les pages s’ouvrent sans erreur', exceptions(A).map(x => x.msg).join(' | '));
  A.ouvrir('discipline'); await sleep(300); A.S.discOnglet = 'parametres'; A.ouvrir('discipline'); await sleep(300);
  verifier(!/Villefranche|HERCOUET|ASTRUC/.test(A.T('#vue')) && !/Villefranche|HERCOUET|ASTRUC/.test(A.d.querySelector('#vue').innerHTML), 'paramètres du conseil de discipline vides (pas de signataire ni d’adresse de Beauregard)');

  titre('Premiers pas');
  A.S.adminOnglet = 'demarrage'; A.ouvrir('admin'); await sleep(600);
  const etapes = () => [...A.d.querySelectorAll('ol.premiers-pas > li')].map(li => `${li.classList.contains('fait') ? '✓' : '○'} ${li.querySelector('strong').textContent}`);
  let e = etapes();
  // alpha 0.73.13 (décision P133 du 8 décembre 2026) : l'étape « Installer OTP » vient en tête de la liste : une étape de plus, les suivantes décalées d'un rang
  verifier(e.length === 11 && /^✓ Installer OTP/.test(e[0]) && e[1].startsWith('✓') && e[2].startsWith('○') && e[3].startsWith('○'), 'onze étapes (P21 : les réglages des services ne sont plus une étape ; P133 : « Installer OTP » en tête) : OTP et dossiers reçus ✓, installation et établissement à faire', e.join(' | '));
  await clic(A, '[data-pp-aller="admin|installation"]', 300);
  A.d.querySelector('#adm-email').value = 'direction@autre-lycee.fr'; await clic(A, '#adm-installer', 1600);
  A.S.adminOnglet = 'demarrage'; A.ouvrir('admin'); await sleep(600);
  A.d.querySelector('#pp-nom').value = 'Lycée agricole de Test'; A.d.querySelector('#pp-ville').value = 'Testville'; A.d.querySelector('#pp-adresse').value = '1 rue du Test\n99000 Testville';
  await clic(A, '#pp-etab', 1200);
  e = etapes();
  verifier(e[2].startsWith('✓') && e[3].startsWith('✓'), 'installation et établissement cochés', e.join(' | '));
  verifier(JSON.parse(A.db.Parametres_generaux.Valeur[A.db.Parametres_generaux.Cle.indexOf('etablissement')]).nom === 'Lycée agricole de Test', 'établissement enregistré dans Parametres_generaux');
  A.ouvrir('menu'); await sleep(300);
  verifier(/LYCÉE AGRICOLE DE TEST/.test(A.T('.titre-etab')), 'le nom de l’établissement remplace le titre');
  verifier(A.w.__W.evalInterne('communModeles().etablissement') === 'Lycée agricole de Test' && A.w.__W.evalInterne('paramDiscDefaut().pied.join("|")').includes('99000 Testville'), 'documents et courriers reprennent le nom et l’adresse');
  // classes validées, tarifs enregistrés
  A.S.adminOnglet = 'classes'; A.S.classesBrouillon = null; A.ouvrir('admin'); await sleep(400); await clic(A, '#cl-enregistrer', 1000);
  A.S.adminOnglet = 'regimes'; A.S.regimesBrouillon = null; A.ouvrir('admin'); await sleep(400); await clic(A, '#rg-enregistrer', 1000);
  A.S.tarifsModifies = true; A.ouvrir('tarifs'); await sleep(300); await clic(A, '#tar-enregistrer', 1000);
  A.S.adminOnglet = 'demarrage'; A.ouvrir('admin'); await sleep(600); e = etapes();
  verifier(e[5].startsWith('✓') && e[6].startsWith('✓') && e[7].startsWith('✓'), 'classes, régimes et tarifs cochés une fois enregistrés', e.join(' | '));
  titre('Classes encadrées toute la journée (ancienne règle « 3ème Prépa-métiers » écrite dans le code)');
  await A.w.__W.evalInterne('chargerPlans()'); A.ouvrir('cahiers'); await sleep(300); A.S.cahier = 'etude'; A.w.__W.evalInterne('vueCahiers()'); await sleep(300);
  verifier(A.w.__W.evalInterne('JSON.stringify(classesEncadrees())') === '[]' && /Classes encadrées toute la journée : aucune/.test(A.T('#vue')), 'aucune classe encadrée par défaut (pas de 3ème dans la démarche)');
  const cb = A.d.querySelector('[data-encadree="Seconde GT"]'); cb.checked = true; cb.dispatchEvent(new A.w.Event('change')); await sleep(1500);
  const vs = JSON.parse(A.db.Parametres_vie_scolaire.Valeur[A.db.Parametres_vie_scolaire.Cle.indexOf('vie_scolaire')] || '{}');
  verifier(JSON.stringify(vs.classesEncadrees) === '["Seconde GT"]' && /Classes encadrées : autorisations de présence \((\d+)\)/.test(A.T('#vue')) && Number(A.T('#vue').match(/autorisations de présence \((\d+)\)/)[1]) > 0,
    'classe cochée : enregistrée dans Parametres_vie_scolaire et ses élèves listés', JSON.stringify(vs));
  A.S.cahier = null;

  A.S.adminOnglet = 'demarrage'; A.ouvrir('admin'); await sleep(500);
  await clic(A, '#pp-terminer', 1000); A.ouvrir('menu'); await sleep(300);
  verifier(!A.d.querySelector('#ouvrir-premiers-pas'), '« J’ai terminé » masque le rappel sur l’accueil');

  titre('Aucun réglage de Beauregard à portée de main');
  A.S.adminOnglet = 'demarrage'; A.ouvrir('admin'); await sleep(500);
  verifier(!A.d.querySelector('#pp-modele') && A.w.__W.evalInterne('typeof estBeauregard') === 'undefined',
    'plus de choix « exemple de Beauregard » ni de module de reprise dans le code');
  verifier(!/Beauregard|SAPAT|Villefranche/.test(JSON.stringify(Object.fromEntries(['Parametres_generaux', 'Pension_parametres', 'Parametres_vie_scolaire', 'Parametres_secretariat'].map(t => [t, A.db[t]])))),
    'aucune valeur de Beauregard écrite dans les tables de ce document');
  verifier(!exceptions(A).length && !rejets.length, 'aucune erreur', exceptions(A).map(x => x.msg).join(' | '));

  titre('Widget branché sur une mauvaise table');
  const db2 = JSON.parse(JSON.stringify(db)); db2.Table1 = { id: [], manualSort: [], A: [], B: [], C: [] };
  const B = creer({ js, html, db: db2, source: 'Table1', sortie: OUT }); await B.demarrer(); await sleep(500);
  // alpha 0.72 : pas de message d'erreur, les premiers pas guidés s'ouvrent sur l'étape des dossiers avec la marche à suivre
  B.d.querySelector('#pp-suiv').click(); await sleep(400);
  verifier(B.S.page === 'premiers' && /aucun dossier/.test(B.T('.pp-corps')) && /Demarche_150389_champs/.test(B.T('.pp-corps')), 'premiers pas : étape des dossiers, avec le nom de la bonne table', B.T('.pp-corps').slice(0, 300));
  B.S.adminOnglet = 'demarrage'; B.ouvrir('admin'); await sleep(600);
  // alpha 0.73.13 (P133) : l'étape des dossiers est la deuxième, après « Installer OTP » (faite ici : la table des dossiers est remplie)
  const liOtp = B.d.querySelector('ol.premiers-pas > li'), li0 = B.d.querySelectorAll('ol.premiers-pas > li')[1];
  verifier(liOtp && liOtp.classList.contains('fait') && /Installer OTP/.test(liOtp.textContent), 'Premiers pas : « Installer OTP » faite (la table des dossiers est remplie)', liOtp && liOtp.textContent.slice(0, 200));
  verifier(li0 && !li0.classList.contains('fait') && /Données source/.test(li0.textContent) && /Demarche_150389_champs/.test(li0.textContent), 'Premiers pas : étape des dossiers à faire, avec la marche à suivre', li0 && li0.textContent.slice(0, 200));
  B.S.adminOnglet = 'synchro'; B.ouvrir('admin'); await sleep(500);
  verifier(/Aucun des dossiers retenus/.test(B.T('#vue')) && !/signe typique d’un dossier qui bloque/.test(B.T('#vue')), 'Synchronisation : plus de message trompeur sur un dossier bloquant');
  if (rejets.length) console.log('REJETS', rejets.map(r => r.slice(0, 300)).join('\n'));
  console.log(`\n=== ${ok} vérifications réussies, ${ko} en échec · rejets non rattrapés : ${rejets.length}`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.log('ÉCHEC', e.stack); process.exit(1); });
