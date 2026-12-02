// Singe : actions aléatoires (graine fixe) sur tous les contrôles visibles de toutes les pages
const fs = require('fs'), { creer, sleep, rejets } = require('./banc.js');
const GRAINE = Number(process.argv[2] || 1), PAS = Number(process.argv[3] || 1500), SEULE = process.argv[4] || '';   // graine, nombre d'actions, page seule
const { js, html, fregata: FREGATA, intendance: INTENDANCE, resultats: RESULTATS } = require('./fichiers.js');
const PAGES = ['menu', 'eleves', 'stats', 'tableaux', 'fregata', 'modifs', 'tarifs', 'pension', 'autorisations', 'cahiers', 'options', 'plans', 'discipline', 'elections', 'infirmerie', 'map', 'admin', 'acces'];
let g = GRAINE * 2654435761 % 4294967296; const alea = () => { g = (g * 1664525 + 1013904223) % 4294967296; return g / 4294967296; }; const choix = l => l[Math.floor(alea() * l.length)];
const TEXTES = ['', 'Test', 'Dupont', '12', '12,5', '0', '-3', '1e9', 'abc', '<b>x</b>', 'O’Neil "x"', 'é à ç œ', '01/09/2026', '2026-10-15', '31/02/2026', 'a;b;c', '   ', 'x'.repeat(300), 'prenom.nom@educagri.fr', '3ème EA', '99999999'];
(async () => {
  // NEUTRE=1 : document d’un autre établissement ; FORMB=1 : formulaire construit autrement (alpha 0.71), relié par les propositions automatiques ;
  // FORMB=1 PP=1 : le même formulaire pas encore relié, donc les premiers pas guidés (alpha 0.72)
  const N = process.env.FORMB ? (B => ({ dbNeutre: () => B.dbFormulaireB(), SOURCE_NEUTRE: B.SOURCE_B }))(require('./formulaire_b.js')) : process.env.NEUTRE ? require('./neutre_db.js') : null;
  const E = creer(N ? { js, html, db: N.dbNeutre(), source: N.SOURCE_NEUTRE } : { js, html }); await E.demarrer(); await sleep(200);
  if (process.env.INSTALL) { E.S.adminOnglet = 'installation'; E.ouvrir('admin'); await sleep(150); E.d.querySelector('#adm-email').value = 'proprietaire@educagri.fr'; E.d.querySelector('#adm-installer').click(); await sleep(1500); console.log('installation :', E.T('#etat'), '· tables', Object.keys(E.db).length, '· erreur', E.erreurAffichee() || 'aucune', '· profil', E.S.profil); }
  if (process.env.FORMB && !process.env.PP) { await E.w.__W.evalInterne("(async () => { await chargerColonnesForm(true); await chargerDeposants(); const P = profilVide(); proposerFormulaire(P, S.formCols); Object.values(P.liens).forEach(l => delete l.propose); P.autres.forEach(a => delete a.propose); await paramEcrire('formulaire', JSON.stringify(P)); S.formulaire = P; appliquerAnnee(); recalculer(); S.premiersPas = !elevesReconnus(); })()"); await sleep(800); console.log('formulaire relié :', E.S.eleves.filter(e => e[E.w.__W.COL.classe]).length, 'élèves avec une classe'); }
  if (process.env.PREP) {   // état riche : export FREGATA importé, tableau d'intendance chargé
    const deposer = (sel, chemin, nom) => { const inp = E.d.querySelector(sel); if (!inp) return false; const buf = fs.readFileSync(chemin), f = { name: nom, size: buf.length, type: '', arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), text: async () => buf.toString('utf8') }; Object.defineProperty(inp, 'files', { value: [f], configurable: true }); E.ev(inp, 'change'); return true; };
    E.ouvrir('fregata'); await sleep(100); deposer('#f-fichier', FREGATA, 'Apprenants.csv'); await sleep(1500);
    E.ouvrir('pension'); await sleep(200); if (E.d.querySelector('#p-import') && deposer('#p-import', INTENDANCE, 'Tableau_Pension.xlsx')) await sleep(2500);
    console.log('préparation : FREGATA', (E.db.Fregata_import || { id: [] }).id.length, 'lignes · aperçu intendance', !!E.S.importInt, '· erreur', E.erreurAffichee() || 'aucune');
  }
  const trace = [], vus = new Map(); let nbErr = 0;
  const decrire = el => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${[...el.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}=${String(a.value).slice(0, 25)}]`).join('')}${el.tagName === 'BUTTON' ? ' «' + el.textContent.trim().slice(0, 25) + '»' : ''}`;
  const debut = Date.now(), BUDGET = Number(process.env.BUDGET || 200) * 1000; let faits = 0, nf = 0;
  for (let i = 0; i < PAS && Date.now() - debut < BUDGET; i++) { faits = i + 1;
    if (i % (SEULE ? 120 : 40) === 0 || !E.d.querySelector('#vue').children.length || (SEULE && E.S.page !== SEULE && !(SEULE === 'tableaux' && /editeur|tableau/.test(E.S.page)))) { const p = SEULE || choix(PAGES); trace.push(`→ ${p}`); try { (SEULE ? i % 360 === 0 : alea() < .5) ? E.ouvrir(p) : E.aller(p); } catch (e) { E.erreurs.push({ type: 'aller', msg: e.stack }); } await sleep(40); }
    const els = [...E.d.querySelectorAll('#vue button, #vue [role=tab], #vue select, #vue input, #vue textarea, #vue a, #vue tr[data-id], #vue [data-fiche], #vue [data-page], #vue [data-aller], #vue [data-classe], #vue [data-mois], #vue td[data-c], #vue [data-cible], #vue .tuile, #vue .chiffre' + (SEULE ? '' : ', #barre button'))].filter(e => !e.disabled && e.type !== 'file');
    if (!els.length) continue;
    const el = choix(els), n0 = E.erreurs.length, lib = decrire(el); let fait = '';
    try {
      if (el.tagName === 'SELECT') { const o = choix([...el.options]); if (o) { el.value = o.value; fait = `=${o.value.slice(0, 20)}`; E.ev(el, 'input'); E.ev(el, 'change'); } }
      else if (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !['checkbox', 'radio', 'button', 'submit', 'color', 'range'].includes(el.type))) {
        const v = el.type === 'date' ? choix(['', '2026-09-01', '2026-11-16', '2027-02-30', '2027-07-04', '2025-01-01']) : el.type === 'number' ? choix(['', '0', '3', '-1', '12.5', '999999']) : el.type === 'time' ? choix(['', '08:00', '17:30']) : choix(TEXTES);
        el.value = v; fait = `=${v.slice(0, 20)}`; E.ev(el, 'input'); E.ev(el, 'change'); if (alea() < .3) el.dispatchEvent(new E.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); if (alea() < .3) E.ev(el, 'blur'); }
      else { el.click(); fait = 'clic'; }
    } catch (e) { E.erreurs.push({ type: 'synchrone', msg: e.stack }); }
    trace.push(`${E.S.page}: ${lib} ${fait}`);
    await sleep(8);
    for (; nf < E.fichiers.length; nf++) { const f = E.fichiers[nf]; const neg = (f.avert || []).filter(a => /content, -/.test(a)); if (neg.length) { const k = `PDF trop large : ${f.nom} (${neg[0]})`; if (!vus.has(k)) vus.set(k, `${E.S.page}: ${lib} ${fait}  [avant: ${trace.slice(-4, -1).join(' | ')}]`); } }
    const aff = E.erreurAffichee(); if (aff) { const k = aff.replace(/\d+/g, 'N').slice(0, 110); if (!vus.has(k)) vus.set(k, `${E.S.page}: ${lib} ${fait}`); }
    if (E.erreurs.length > n0) { nbErr++; if (nbErr <= 14) { console.log(`\n### pas ${i} · page ${E.S.page} · ${lib} ${fait}`); console.log('   avant :', trace.slice(-5, -1).join('  |  ')); E.erreurs.slice(n0).forEach(x => console.log('   ' + x.type + ' : ' + x.msg.split('\n').slice(0, 4).join('\n      '))); } }
  }
  console.log(`\n=== graine ${GRAINE} · ${faits} pas · ${nbErr} pas avec exception · actions Grist ${E.appels.applyUserActions} · fichiers ${E.fichiers.length} (${[...new Set(E.fichiers.map(f => f.type))].join(',')})`);
  await sleep(60); if (rejets.length) console.log(`REJETS NON RATTRAPÉS (${rejets.length}) :\n` + [...new Set(rejets.map(x => x.split('\n').slice(0, 5).map(y => y.replace(/\(eval at creer.*<anonymous>/, '(widget')).join(' / ')))].slice(0, 6).join('\n'));
  console.log('messages d’erreur affichés (distincts) :'); for (const [k, v] of vus) console.log('  •', k, '   ←', v.slice(0, 260));
  console.log('tables :', Object.keys(E.db).filter(t => !/^Demarche|^Sync|^Table1/.test(t)).map(t => `${t}(${E.db[t].id.length})`).join(' '));
  process.exit(0);
})().catch(e => { console.log('ÉCHEC', e.stack); process.exit(1); });
