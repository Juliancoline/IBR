// Banc alpha 0.61 : import d'intendance retiré, mode de paiement lu dans la démarche, correspondance des colonnes (nom attendu modifiable, recherche)
const fs = require('fs'), path = require('path'), { creer, sleep, rejets } = require('./banc.js');
const { js, html } = require('./fichiers.js');
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 400) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
const clic = async (E, sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
const base = () => JSON.parse(fs.readFileSync(path.join(__dirname, 'donnees', 'db.json'), 'utf8'));
const COLC = 'quelle_est_la_classe_de_l_inscription';
(async () => {
  titre('Import du tableau d’intendance retiré, mode de paiement lu dans la démarche');
  const db = base(), ch = db.Demarche_143979_champs; ch.mode_de_paiement = ch.id.map((_, i) => (i % 2 ? 'Facture' : 'Prélèvement SEPA'));
  const A = creer({ js, html, db }); await A.demarrer(); await sleep(500);
  A.ouvrir('pension'); await sleep(800);
  verifier(!A.d.querySelector('#p-import') && !/Importer le tableau/.test(A.T('#vue')), 'Pensions : plus de bouton « Importer le tableau d’intendance »');
  verifier(A.w.__W.evalInterne('typeof importerIntendance') === 'undefined' && A.w.__W.evalInterne('typeof analyserIntendance') === 'undefined', 'code de l’import supprimé');
  const modes = JSON.parse(A.w.__W.evalInterne(`JSON.stringify(S.eleves.slice(0, 6).map(e => { const p = infosPaiement(e, new Map()); return [e.mode_de_paiement, p.mode, p.source]; }))`));
  verifier(modes.every(([v, m, s]) => (/Prél/.test(v) ? m === 'Prélevé' : m === 'Facturé') && s === 'Démarches Simplifiées'), 'mode de paiement repris de la question de la démarche (prélevé / facturé)', JSON.stringify(modes));
  const e0 = A.S.eleves[0];
  const saisi = A.w.__W.evalInterne(`(() => { const e = { ...S.eleves[0], _paiement: 'Facturé' }; return infosPaiement(e, new Map()).mode + '/' + infosPaiement(e, new Map()).source; })()`);
  verifier(saisi === 'Facturé/saisi', 'une saisie dans le widget reste prioritaire', saisi);
  // alpha 0.71 : la correspondance est dans l'onglet Formulaire
  A.S.adminOnglet = 'formulaire'; A.ouvrir('admin'); await sleep(1200);
  verifier(A.T('[data-fm-ligne="modePaiement"] .fm-etat') === 'reliée' && /Prélèvement SEPA|Facture/.test(A.T('[data-fm-ligne="modePaiement"] .fm-val')), 'correspondance : « Mode de paiement » trouvé', A.T('[data-fm-ligne="modePaiement"]'));
  const B = creer({ js, html }); await B.demarrer(); await sleep(400); B.S.adminOnglet = 'formulaire'; B.ouvrir('admin'); await sleep(1200);
  verifier(!B.d.querySelector('.fm-ligne.fm-ko') && /Mode de paiement/.test(B.T('[data-fm-groupe="intendance"] .fm-absentes')), 'sans cette question dans la démarche : information absente, rien ne bloque', B.T('[data-fm-groupe="intendance"]').slice(0, 300));

  titre('Correspondance des colonnes : colonne renommée, choix dans la liste des questions');
  const db2 = base(), c2 = db2.Demarche_143979_champs; c2.classe_d_inscription_2027 = c2[COLC]; delete c2[COLC];
  const C = creer({ js, html, db: db2 }); await C.demarrer(); await sleep(500);
  C.S.adminOnglet = 'formulaire'; C.ouvrir('admin'); await sleep(1200);
  verifier(C.S.eleves.every(e => !e[COLC]) && C.T('[data-fm-ligne="classe"] .fm-etat') === 'proposée : à valider', 'colonne de la classe renommée : une question est proposée, à vérifier', C.T('[data-fm-ligne="classe"] .fm-etat'));
  await clic(C, '[data-fm-choisir="classe"]', 300);
  const nbQ = C.d.querySelectorAll('[data-fm-pick]').length;
  verifier(nbQ > 50 && C.d.querySelector('[data-fm-pick].fm-sugg'), 'choix de la question : toutes les questions de la démarche, les plus ressemblantes en tête', nbQ);
  const q = C.d.querySelector('#fm-picker-q'); q.value = 'classe d inscription 2027'; q.dispatchEvent(new C.w.Event('input', { bubbles: true })); await sleep(200);
  C.d.querySelector('#fm-picker-q').dispatchEvent(new C.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await sleep(300);
  await clic(C, '#fm-enregistrer', 1500);
  const fo = JSON.parse(C.db.Parametres_generaux.Valeur[C.db.Parametres_generaux.Cle.indexOf('formulaire')]);
  verifier(fo.liens.classe.cols[0] === 'classe_d_inscription_2027' && C.S.eleves.filter(e => e[COLC]).length > 150, 'correspondance enregistrée : les classes sont relues', JSON.stringify(fo.liens.classe));
  const C2 = creer({ js, html, db: JSON.parse(JSON.stringify(C.db)) }); await C2.demarrer(); await sleep(600);
  verifier(C2.S.eleves.filter(e => e[COLC]).length > 150, 'ouverture suivante : la correspondance tient');
  // une réponse ancienne (« attendus », alpha 0.61) reste comprise
  const db3 = JSON.parse(JSON.stringify(db2)); db3.Parametres_generaux = { id: [1], Cle: ['annee'], Valeur: [JSON.stringify({ rentree: '01/09/2026', attendus: { classe: 'classe_d_inscription_2027' } })], Modifie_le: [null], Modifie_par: [''] };
  const C3 = creer({ js, html, db: db3 }); await C3.demarrer(); await sleep(600);
  verifier(C3.S.eleves.filter(e => e[COLC]).length > 150, 'un nom de colonne attendu réglé avant l’alpha 0.71 reste compris');
  verifier(![A, B, C, C2, C3].some(E => exceptions(E).length) && !rejets.length, 'aucune erreur', [A, B, C, C2, C3].flatMap(exceptions).map(x => x.msg).join(' | '));
  console.log(`\n=== ${ok} vérifications réussies, ${ko} en échec · rejets non rattrapés : ${rejets.length}`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.log('ÉCHEC', e.stack); process.exit(1); });
