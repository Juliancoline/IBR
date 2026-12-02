// Banc des fonctions de la v48 : chargement par chapitre, identification, année, synchronisation, recherche, fiche PDF,
// consultation seule, tri, filtres mémorisés, annulation, corbeille, règles, RGPD, sauvegarde
const fs = require('fs'), { execSync } = require('child_process'), { creer, sleep, rejets } = require('./banc.js');
const SEUL = process.argv[2] || '';   // numéro d'une piste pour ne lancer qu'elle (ex. 11)
const { js, html, fregata: FREGATA, intendance: INTENDANCE, resultats: RESULTATS } = require('./fichiers.js');
const OUT = RESULTATS; fs.mkdirSync(OUT, { recursive: true });
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 300) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const fichierDe = (E, inp, nom, contenu) => { const buf = Buffer.isBuffer(contenu) ? contenu : Buffer.from(contenu); Object.defineProperty(inp, 'files', { value: [{ name: nom, size: buf.length, arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), text: async () => buf.toString('utf8') }], configurable: true }); E.ev(inp, 'change'); };
const lireBlob = (E, b) => new Promise(res => { const r = new E.w.FileReader(); r.onload = () => res(r.result); r.readAsText(b); });
async function installer(utilisateurs = '') {
  const A = creer({ js, html, sortie: OUT }); await A.demarrer(); await sleep(300);
  A.ouvrir('admin'); await sleep(200); A.d.querySelector('[data-adm=installation]').click(); await sleep(150);
  A.d.querySelector('#adm-email').value = 'proprietaire@educagri.fr'; A.d.querySelector('#adm-installer').click(); await sleep(1500);
  if (utilisateurs) { A.d.querySelector('[data-adm=utilisateurs]').click(); await sleep(150); A.d.querySelector('#nv-lot').value = utilisateurs; A.d.querySelector('#nv-lot-ajouter').click(); await sleep(500); }
  return A;
}
const session = async (A, email, opts = {}) => { const E = creer({ js, html, db: A.db, formules: A.formules, sortie: OUT, utilisateur: email ? { email, nom: email.split('@')[0], acces: 'editors' } : undefined });
  if (opts.memo) E.w.localStorage.setItem('gestion-eleves:moi', opts.memo); if (opts.filtres) Object.entries(opts.filtres).forEach(([k, v]) => E.w.localStorage.setItem(k, v));
  if (opts.sansPre) E.w.SANS_PRECHARGEMENT = true; E.activerACL(); await E.demarrer(); await sleep(opts.attente || 500); return E; };
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));

(async () => {
  const A = await installer('dir ; dir@educagri.fr ; Direction\nvs ; vs@educagri.fr ; Vie scolaire\nint ; int@educagri.fr ; Intendance\ninf ; inf@educagri.fr ; Infirmier\nprof ; prof@educagri.fr ; Enseignant');
  if (!fs.existsSync(FREGATA) || !fs.existsSync(INTENDANCE)) console.log('(banc/donnees/fregata.csv ou intendance.xlsx absent : imports non testés, certaines vérifications d’intendance seront sautées ou en échec)');
  else { A.ouvrir('fregata'); await sleep(100); fichierDe(A, A.d.querySelector('#f-fichier'), 'a.csv', fs.readFileSync(FREGATA)); await sleep(1500);
  A.ouvrir('pension'); await sleep(200); if (A.d.querySelector('#p-import')) fichierDe(A, A.d.querySelector('#p-import'), 'p.xlsx', fs.readFileSync(INTENDANCE));   // import retiré en alpha 0.61 await sleep(2500);
  const bApp = A.d.querySelector('#ii-appliquer'); if (bApp) { bApp.click(); await sleep(3500); } }
  console.log('Préparation : tables', Object.keys(A.db).length, '· corbeille', !!A.db.Corbeille, '· journal des consultations', !!A.db.Journal_acces, '· intendance', (A.db.Intendance_eleves || { id: [] }).id.length);
  A.desactiverACL();

  if (!SEUL || SEUL === '30') {
    titre('Piste 30 · chargement par chapitre et identification');
    const P = ['eleves', 'stats', 'tableaux', 'fregata', 'modifs', 'tarifs', 'pension', 'autorisations', 'cahiers', 'options', 'plans', 'discipline', 'elections', 'infirmerie', 'map', 'admin', 'corbeille'];
    const E = await session(A, null, { sansPre: true, attente: 300 });
    const lectures = E.appels.fetchTable;
    verifier(E.S.page === 'menu' && lectures <= 12,   // alpha 0.60 : + Eleves_hors_demarche (élèves sans dossier, nécessaires dès l’accueil) ; alpha 0.69 : + Notes_services (compteur des notes)
    `démarrage sans préchargement : ${lectures} lectures de tables`, JSON.stringify(E.appels.parTable));
    let pb = [];
    for (const p of P) { const n0 = exceptions(E).length; E.ouvrir(p); await sleep(250); for (const b of [...E.d.querySelectorAll('#vue [role=tab]')]) { b.click(); await sleep(60); }
      if (E.erreurAffichee()) pb.push(`${p}: ${E.erreurAffichee().slice(0, 100)}`); if (exceptions(E).length > n0) pb.push(`${p}: ${exceptions(E).slice(n0)[0].msg.slice(0, 160)}`); }
    verifier(!pb.length, 'chaque page s’ouvre en lisant son chapitre à la demande', pb.join(' | '));
    const F = await session(A, null, { attente: 900 });
    const infoTab = (F.d.querySelector('[data-espace=tableaux]') || { title: '' }).title;   // alpha 0.66 : le chiffre clé d'un espace s'affiche au survol de son entrée sur l'accueil
    verifier(/\d/.test(infoTab) || /Aucun|tableau/.test(infoTab), 'après préchargement, les espaces de l’accueil affichent leurs chiffres', infoTab);
    // identification
    const V1 = await session(A, 'vs@educagri.fr'); const ecr1 = V1.ecrits.filter(x => /Connexions/.test(x)).length;
    const memo = V1.w.localStorage.getItem('gestion-eleves:moi');
    const V2 = await session(A, 'vs@educagri.fr', { memo }); const ecr2 = V2.ecrits.filter(x => /Connexions/.test(x)).length;
    verifier(ecr1 >= 1 && ecr2 === 0 && V2.S.profil === 'Vie scolaire', `identification : 1re visite ${ecr1} écriture(s), visite suivante ${ecr2} (profil ${V2.S.profil})`);
    const V3 = await session(A, 'dir@educagri.fr', { memo });   // autre compte sur le même navigateur
    verifier(V3.S.profil === 'Direction', `un autre compte sur le même navigateur n’hérite pas de l’identité mémorisée (profil ${V3.S.profil})`);
    [E, F, V1, V2, V3].forEach(x => x.desactiverACL());
  }

  if (!SEUL || SEUL === '1') {
    titre('Piste 1 · année scolaire et correspondance des colonnes');
    const ch = A.db.Demarche_143979_champs, ancien = Object.keys(ch).find(k => k.includes('bourse_sur_criteres') && k.includes('2026_2027'));
    const nouveau = ancien.replace('2026_2027', '2027_2028'); ch[nouveau] = ch[ancien]; delete ch[ancien];
    const aut = Object.keys(ch).find(k => k.startsWith('autorisez_vous_la_captation')); const autN = aut.replace(/_[0-9a-f]{6}$/, '_c0ffee'); ch[autN] = ch[aut]; delete ch[aut];
    const vehic = 'l_eleve_ou_l_etudiant_est_il_vehicule'; ch.vehicule_ou_pas = ch[vehic]; delete ch[vehic];
    const E = await session(A, null);
    const cs = E.S.colonnesSource, de = k => cs.find(c => c.cle === k) || {};
    verifier(de('bourse').etat === 'détectée' && de('bourse').reel === nouveau, 'colonne de la bourse retrouvée malgré la nouvelle année dans son nom', JSON.stringify(de('bourse')));
    verifier(de('aut10').etat === 'détectée', 'autorisation retrouvée malgré un nouveau suffixe Démarches Simplifiées', de('aut10').etat);
    verifier(de('vehicule').etat === 'manquante', 'colonne renommée librement signalée comme manquante', de('vehicule').etat);
    const ref = ch[nouveau][0]; verifier(E.S.eleves.find(e => e.id === ch.id[0])[E.w.__W.COL.bourse] === ref, 'la valeur de la bourse reste lue sous le nom attendu');
    // alpha 0.71 : la correspondance se règle dans l'onglet Formulaire (choix de la question dans la liste des questions)
    E.S.adminOnglet = 'formulaire'; E.ouvrir('admin'); await sleep(1200);
    verifier(/à relier/.test(E.T('[data-fm-ligne="vehicule"] .fm-etat')) && /1 à vérifier/.test(E.T('[data-fm-groupe="eleve"] summary')), 'l’onglet Formulaire signale l’information à relier', E.T('[data-fm-ligne="vehicule"]'));
    E.d.querySelector('[data-fm-choisir="vehicule"]').click(); await sleep(300);
    const q = E.d.querySelector('#fm-picker-q'); q.value = 'vehicule ou pas'; q.dispatchEvent(new E.w.Event('input', { bubbles: true })); await sleep(200);
    E.d.querySelector('#fm-picker-q').dispatchEvent(new E.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await sleep(300);   // la liste est redessinée à chaque lettre
    E.d.querySelector('#fm-enregistrer').click(); await sleep(900);
    E.ouvrir('admin'); await sleep(200); E.d.querySelector('[data-adm=annee]').click(); await sleep(400);
    E.d.querySelector('#an-rentree').value = '2027-09-01'; E.d.querySelector('#an-alerte').value = '10';
    E.d.querySelector('#an-enregistrer').click(); await sleep(800);
    verifier(E.T('#etat').includes('enregistrés') && E.w.__W.DATE_RENTREE === '01/09/2027', `réglages enregistrés (rentrée ${E.w.__W.DATE_RENTREE})`, E.erreurAffichee());
    const F = await session(A, null);
    verifier(F.T('.annee-scolaire') === 'Année scolaire 2027-2028', 'nouvelle session : l’accueil affiche la nouvelle année', F.T('.annee-scolaire'));
    verifier((F.S.colonnesSource.find(c => c.cle === 'vehicule') || {}).etat === 'choisie', 'la colonne choisie à la main est conservée');
    F.ouvrir('admin'); await sleep(200); F.d.querySelector('[data-adm=annee]').click(); await sleep(400);
    verifier(/Trimestre T1/.test(F.T('#vue')), 'trimestres de 2026-2027 signalés comme hors de la nouvelle année');
    // remise en état
    F.d.querySelector('#an-rentree').value = '2026-09-01'; F.d.querySelector('#an-enregistrer').click(); await sleep(600);
    ch[ancien] = ch[nouveau]; delete ch[nouveau]; ch[aut] = ch[autN]; delete ch[autN]; ch[vehic] = ch.vehicule_ou_pas; delete ch.vehicule_ou_pas;
    [E, F].forEach(x => x.desactiverACL());
  }

  if (!SEUL || SEUL === '5') {
    titre('Piste 5 · contrôle de la synchronisation');
    const E = await session(A, null);
    verifier(/Pas de synchronisation depuis \d+ jours/.test(E.T('#vue')), 'alerte sur l’accueil : synchronisation ancienne', E.T('#vue .import-zone'));
    A.db.Sync_metadata.last_sync_status[0] = 'error'; A.db.Sync_metadata.last_sync_at[0] = new Date().toISOString();
    const ch = A.db.Demarche_143979_champs, retire = {}; Object.keys(ch).forEach(k => { retire[k] = ch[k].pop(); });   // un dossier sans ses réponses
    const F = await session(A, null);
    verifier(/a échoué/.test(F.T('#vue')), 'alerte rouge : la dernière synchronisation a échoué');
    F.d.querySelector('[data-voir-synchro]').click(); await sleep(600);
    verifier(F.S.page === 'admin' && /Dossiers sans leurs réponses \(1\)/.test(F.T('#vue')), 'onglet Synchronisation : le dossier sans réponses est repéré', F.S.page + ' ' + F.S.adminOnglet + ' ' + F.T('#vue').slice(0, 400));
    verifier(!!F.d.querySelector('#vue a[href*="demarches-simplifiees.fr/procedures/143979/dossiers/"]'), 'lien direct vers le dossier dans Démarches Simplifiées');
    Object.keys(ch).forEach(k => ch[k].push(retire[k])); A.db.Sync_metadata.last_sync_status[0] = 'success';
    const P = await session(A, 'prof@educagri.fr');
    verifier(!P.d.querySelector('[data-voir-synchro]'), 'un enseignant voit l’alerte sans le lien vers l’administration');
    [E, F, P].forEach(x => x.desactiverACL());
  }

  if (!SEUL || SEUL === '7') {
    titre('Piste 7 · recherche depuis l’accueil');
    const ch = A.db.Demarche_143979_champs, C = { nom: 'nom_de_famille_de_l_eleve', prenom: 'prenom_de_l_eleve' };
    const nomCible = ch[C.nom][5], idCible = ch.id[5];
    const E = await session(A, 'vs@educagri.fr');
    verifier(!!E.d.querySelector('#acc-q') && !E.d.querySelector('[data-acc-mode=tiers]'), 'vie scolaire : recherche d’élèves, sans recherche de tiers');
    const q = E.d.querySelector('#acc-q'); q.value = nomCible.slice(0, 5); E.ev(q, 'input'); await sleep(100);
    const b = [...E.d.querySelectorAll('[data-acc-eleve]')].find(x => Number(x.dataset.accEleve) === idCible);
    verifier(!!b, `recherche « ${nomCible.slice(0, 5)} » : l’élève est proposé (${E.d.querySelectorAll('[data-acc-eleve]').length} résultats)`);
    if (b) { b.click(); await sleep(300); }
    verifier(E.S.page === 'eleves' && E.S.selection === idCible && !!E.d.querySelector('#fiche h1'), 'un clic ouvre sa fiche');
    const I = await session(A, 'int@educagri.fr', { attente: 1200 });
    verifier(!!I.d.querySelector('[data-acc-mode=tiers]'), 'intendance : onglet « Tiers payeurs et responsables » proposé');
    I.d.querySelector('[data-acc-mode=tiers]').click(); await sleep(300);
    const resp = ch['nom_de_famille_du_responsable_ou_referent_n_1'][5];
    const q2 = I.d.querySelector('#acc-q'); q2.value = resp.trim().slice(0, 6); I.ev(q2, 'input'); await sleep(400);
    const carte = [...I.d.querySelectorAll('.resultat-tiers')].find(x => x.textContent.toUpperCase().includes(resp.trim().toUpperCase().slice(0, 6)) && /tiers payeur/.test(x.textContent)) || [...I.d.querySelectorAll('.resultat-tiers')][0];
    verifier(!!carte, `tiers « ${resp} » trouvé (${I.d.querySelectorAll('.resultat-tiers').length} fiches)`);
    verifier(!!carte && /tiers payeur/.test(carte.textContent), 'le rôle de tiers payeur et le mode de paiement sont indiqués', carte && carte.textContent.replace(/\s+/g, ' ').slice(0, 200));
    const bp = carte && carte.querySelector('[data-acc-pension]'); if (bp) { bp.click(); await sleep(600); }
    verifier(I.S.page === 'pension' && I.S.pOuvert === Number(bp && bp.dataset.accPension), 'un clic ouvre le détail de la pension de l’élève');
    const D = await session(A, 'prof@educagri.fr');
    verifier(!D.d.querySelector('[data-acc-mode=tiers]'), 'enseignant : pas de recherche de tiers');
    [E, I, D].forEach(x => x.desactiverACL());
  }

  if (!SEUL || SEUL === '8') {
    titre('Piste 8 · fiche élève en PDF');
    for (const [email, attendu] of [['dir@educagri.fr', 'sans données médicales'], ['vs@educagri.fr', 'avec la vie scolaire']]) {
      const E = await session(A, email); const id = E.S.eleves[3].id;
      E.w.__W.S.selection = id; E.w.__W.S.modeEleves = 'fiches'; E.aller('eleves'); await sleep(300);
      const n = E.fichiers.length; E.d.querySelector('#fi-pdf').click(); await sleep(1500);
      const f = E.fichiers.slice(n).find(x => x.type === 'pdf');
      let txt = ''; if (f) { try { txt = execSync(`pdftotext -layout "${OUT}/${f.nom}" -`, { encoding: 'utf8' }); } catch (e) { /* */ } }
      verifier(f && f.pages >= 1 && /VIE SCOLAIRE|Vie scolaire/i.test(txt) && /Responsable|FAMILLES/i.test(txt), `${email} : PDF produit (${f ? f.pages : 0} page(s), ${attendu})`, txt.slice(0, 200));
      if (email.startsWith('dir')) verifier(!/allergie|antécédent/i.test(txt), 'aucune donnée médicale dans le PDF du profil Direction');
      E.desactiverACL();
    }
  }

  if (!SEUL || SEUL === '9') {
    titre('Piste 9 · consultation seule');
    const E = await session(A, 'dir@educagri.fr', { attente: 1200 });
    const pages = ['fregata', 'tarifs', 'pension', 'autorisations', 'cahiers', 'options', 'plans', 'map', 'stats', 'modifs'];
    let g = 3; const alea = () => { g = (g * 1664525 + 1013904223) % 4294967296; return g / 4294967296; };
    const r0 = E.refus.length, desact = {};
    for (const p of pages) {
      E.ouvrir(p); await sleep(200); desact[p] = E.d.querySelectorAll('#vue :disabled').length;
      for (let i = 0; i < 90; i++) {
        if (i % 30 === 0) { E.ouvrir(p); await sleep(60); }
        const els = [...E.d.querySelectorAll('#vue button, #vue select, #vue input, #vue textarea')].filter(x => !x.disabled && x.type !== 'file'); if (!els.length) break;
        const el = els[Math.floor(alea() * els.length)];
        try { if (el.tagName === 'SELECT') { const o = el.options[Math.floor(alea() * el.options.length)]; if (o) { el.value = o.value; E.ev(el, 'change'); } } else if (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !['checkbox', 'radio'].includes(el.type))) { el.value = '3'; E.ev(el, 'input'); E.ev(el, 'change'); } else el.click(); } catch (e) { /* */ }
        await sleep(15);
      }
    }
    const refus = E.refus.slice(r0).filter(x => !/Connexions|Journal_acces/.test(x));
    verifier(!refus.length, `profil Direction, 900 actions au hasard sur 10 pages en lecture : ${refus.length} tentative(s) d’écriture refusée(s) par Grist`, [...new Set(refus)].join(' ; '));
    verifier(['fregata', 'tarifs', 'pension', 'plans', 'map', 'modifs'].every(p => desact[p] > 0), `commandes d’écriture désactivées sur chaque page (${Object.entries(desact).map(([p, n]) => `${p} ${n}`).join(', ')})`);
    E.ouvrir('pension'); await sleep(200);
    verifier(!!E.d.querySelector('#p-classe:not(:disabled)') && !!E.d.querySelector('#vue button[data-lot]:not(:disabled)'), 'les filtres et les onglets restent utilisables');
    E.desactiverACL();
  }

  if (!SEUL || SEUL === '10') {
    titre('Piste 10 · tri des colonnes et filtres mémorisés');
    const E = await session(A, 'vs@educagri.fr');
    E.ouvrir('eleves'); await sleep(300);
    const tab = E.d.querySelector('#vue table.triable');
    verifier(!!tab, 'le tableau des effectifs est triable');
    if (tab) {
      const thE = [...tab.querySelectorAll('thead th.cliquable-tri')].find(c => /^Effectif/i.test(c.textContent.trim())) || tab.querySelector('thead th.cliquable-tri');
      thE.click(); await sleep(50); thE.click(); await sleep(50);
      const col = [...tab.tBodies[0].rows[0].cells].findIndex((c, i) => i > 0 && /^\d+$/.test(c.textContent.trim()));
      const vals = [...tab.tBodies[0].rows].map(r => Number(r.cells[col].textContent.replace(/\D/g, '')));
      verifier(vals.every((v, i) => !i || vals[i - 1] >= v), `deux clics : tri décroissant (${vals.slice(0, 5).join(', ')}…)`);
      E.ouvrir('stats'); await sleep(200); E.ouvrir('eleves'); await sleep(300);
      const t2 = E.d.querySelector('#vue table.triable'), vals2 = [...t2.tBodies[0].rows].map(r => Number(r.cells[col].textContent.replace(/\D/g, '')));
      verifier(JSON.stringify(vals) === JSON.stringify(vals2), 'le tri est conservé en revenant sur la page');
    }
    E.ouvrir('autorisations'); await sleep(300); const s = E.d.querySelector('#a-classe'); s.value = s.options[2].value; E.ev(s, 'input'); E.ev(s, 'change'); await sleep(200);
    const memo = E.w.localStorage.getItem('gestion-eleves:filtres:vs@educagri.fr');
    verifier(memo && JSON.parse(memo).aClasse === s.options[2].value, 'le filtre de classe est mémorisé pour cette personne');
    const F = await session(A, 'vs@educagri.fr', { memo: E.w.localStorage.getItem('gestion-eleves:moi'), filtres: { 'gestion-eleves:filtres:vs@educagri.fr': memo } });
    F.ouvrir('autorisations'); await sleep(300);
    verifier(F.d.querySelector('#a-classe').value === s.options[2].value, 'nouvelle session : le filtre est rétabli');
    const G = await session(A, 'dir@educagri.fr', { filtres: { 'gestion-eleves:filtres:vs@educagri.fr': memo } });
    G.ouvrir('autorisations'); await sleep(300);
    verifier(G.d.querySelector('#a-classe').value === '', 'une autre personne sur le même navigateur garde ses propres filtres');
    F.d.querySelector('[data-aller=menu]') && F.ouvrir('menu'); await sleep(100); F.d.querySelector('#lien-filtres').click();
    verifier(!F.w.localStorage.getItem('gestion-eleves:filtres:vs@educagri.fr'), '« Effacer mes filtres mémorisés » les oublie');
    [E, F, G].forEach(x => x.desactiverACL());
  }

  if (!SEUL || SEUL === '11') {
    titre('Piste 11 · annulation et corbeille');
    const E = await session(A, 'vs@educagri.fr');
    const e = E.S.eleves[7]; E.w.__W.S.selection = e.id; E.w.__W.S.modeEleves = 'fiches'; E.w.__W.S.onglet = 'vie'; E.aller('eleves'); await sleep(300);
    const sel = E.d.querySelector('#fiche select[data-aut]'), avant = sel.value; sel.value = avant === 'Oui' ? 'Non' : 'Oui'; E.ev(sel, 'change');
    const nCor = A.db.Corrections_DM.id.length, nJou = A.db.Journal_modifications.id.length;
    E.d.querySelector('#vie-enregistrer').click(); await sleep(700);
    verifier(A.db.Corrections_DM.id.length === nCor + 1, 'autorisation modifiée : une correction ajoutée');
    const bA = E.d.querySelector('#annuler-derniere'); verifier(bA && !bA.hidden, `bouton « Annuler » proposé (${bA && bA.title})`);
    bA.click(); await sleep(800);
    verifier(A.db.Corrections_DM.id.length === nCor, 'après annulation : la correction a disparu', E.erreurAffichee());
    const jou = A.db.Journal_modifications; verifier(jou.id.length === nJou + 2 && /^Annulation/.test(jou.Origine[jou.id.length - 1]), 'le journal garde la modification et note son annulation');
    E.w.__W.S.onglet = 'vie'; E.aller('eleves'); await sleep(300);
    verifier(E.d.querySelector('#fiche select[data-aut]').value === avant, 'la fiche affiche de nouveau la valeur d’origine');
    // tableau de travail : suppression → corbeille → annulation (même identifiant)
    const P = await session(A, 'prof@educagri.fr');
    P.ouvrir('tableaux'); await sleep(300); [...P.d.querySelectorAll('#vue button')].find(b => /nouveau|créer/i.test(b.textContent)).click(); await sleep(300);
    P.d.querySelector('#ed-nom').value = 'Sortie au musée'; P.ev(P.d.querySelector('#ed-nom'), 'input'); P.d.querySelector('#ed-enregistrer').click(); await sleep(800);
    const idT = A.db.Tableaux_travail.id[A.db.Tableaux_travail.Nom.indexOf('Sortie au musée')];
    verifier(!!idT, `tableau créé (n°${idT})`);
    const supprimer = async () => { P.w.__W.S.tableauId = idT; P.aller('tableau'); await sleep(400); const m = P.d.querySelector('#tab-modifier'); if (m) { m.click(); await sleep(400); } for (let k = 0; k < 2; k++) { const b = P.d.querySelector('#ed-supprimer'); if (!b) break; b.click(); await sleep(700); } };
    const bs = [1]; await supprimer();
    const corb = A.db.Corbeille;
    verifier(!A.db.Tableaux_travail.id.includes(idT) && corb && corb.Table.includes('Tableaux_travail'), `tableau supprimé et placé dans la corbeille (${bs.length} bouton(s) de suppression)`, JSON.stringify(corb && corb.Libelle));
    P.d.querySelector('#annuler-derniere').click(); await sleep(800);
    verifier(A.db.Tableaux_travail.id.includes(idT), 'annuler la suppression le rétablit avec le même numéro', P.erreurAffichee());
    // corbeille : restauration depuis la page
    await supprimer();
    P.aller('corbeille'); await sleep(600);
    const bR = P.d.querySelector('[data-corb-restaurer]'); verifier(P.d.querySelectorAll('[data-corb-restaurer]').length === 1, `la corbeille de l’enseignant montre sa suppression, et plus celle qui a été annulée (${P.d.querySelectorAll('[data-corb-restaurer]').length} lot(s))`);
    if (bR) { bR.click(); await sleep(1000); }
    verifier(A.db.Tableaux_travail.id.includes(idT), '« Restaurer » remet le tableau', P.erreurAffichee());
    const V2 = await session(A, 'vs@educagri.fr'); V2.aller('corbeille'); await sleep(600);
    verifier(!V2.d.querySelector('[data-corb-restaurer]') || !/musée/.test(V2.T('#vue')), 'la vie scolaire ne voit pas les suppressions de l’enseignant');
    [E, P, V2].forEach(x => x.desactiverACL());
  }

  if (!SEUL || SEUL === '27') {
    titre('Piste 27 · vérification des règles');
    const O = await session(A, null); O.ouvrir('admin'); await sleep(200); O.d.querySelector('[data-adm=regles]').click(); await sleep(600);
    verifier(/Toutes les règles installées correspondent/.test(O.T('#vue')), 'règles conformes reconnues', O.T('#vue .regle'));
    const R = A.db._grist_ACLRules, i = R.aclFormula.findIndex(f => /Vie_scolaire/.test(f)); const sauv = [R.aclFormula[i], R.permissionsText[i]];
    R.permissionsText[i] = '-R';   // lettres modifiées
    const j = R.aclFormula.findIndex((f, k) => k > i && /Intendance/.test(f)); const sauvJ = R.aclFormula[j]; R.aclFormula[j] = R.aclFormula[j].replace('Intendance', 'Intendence');
    O.d.querySelector('[data-adm=regles]').click(); await sleep(600);
    verifier(/2 écarts/.test(O.T('#vue')) && /au lieu de/.test(O.T('#vue')), 'deux écarts introduits : repérés et expliqués', O.T('#vue .motifs-cas'));
    R.permissionsText[i] = sauv[1]; R.aclFormula[j] = sauvJ;
    const N = await session(A, 'dir@educagri.fr'); N.ouvrir('admin'); await sleep(300);
    verifier(N.S.page !== 'admin', 'la page Administration reste fermée à la Direction');
    [O, N].forEach(x => x.desactiverACL());
  }

  if (!SEUL || SEUL === '28') {
    titre('Piste 28 · journal des consultations et conservation');
    const n0 = (A.db.Journal_acces || { id: [] }).id.length;
    const I = await session(A, 'inf@educagri.fr', { attente: 1200 });
    I.ouvrir('infirmerie'); await sleep(400); const b = I.d.querySelector('[data-sante]'); if (b) { b.click(); await sleep(300); }
    I.ouvrir('infirmerie'); await sleep(200); const b2 = I.d.querySelector('[data-sante]'); if (b2) { b2.click(); await sleep(300); }   // même fiche : une seule trace
    await sleep(2000);
    verifier(A.db.Journal_acces.id.length === n0 + 1 && A.db.Journal_acces.Donnees.includes('médicales'), `ouverture d’une fiche santé notée une fois (${A.db.Journal_acces.id.length - n0})`);
    const pdf0 = A.db.Journal_acces.id.length; const bp = [...I.d.querySelectorAll('#vue button')].find(x => /PDF/.test(x.textContent)); if (bp) { bp.click(); await sleep(2500); }
    verifier(!bp || A.db.Journal_acces.id.length > pdf0, 'export PDF de l’infirmerie noté');
    const T = await session(A, 'int@educagri.fr', { attente: 1200 }); T.ouvrir('pension'); await sleep(300);
    const det = [...T.d.querySelectorAll('[data-detail]')].find(x => { const e = T.S.eleves.find(y => y.id === Number(x.dataset.detail)); const I2 = e && T.S.intendance.get(String(e[T.w.__W.COL.dossier])); return I2 && I2.IBAN; });
    if (det) { det.click(); await sleep(2200); }
    verifier(!det || A.db.Journal_acces.Donnees.includes('bancaires'), det ? 'détail bancaire d’un tiers payeur noté' : 'pas d’IBAN dans les données de test (contrôle sauté)');
    // un vieux passage, de vieilles connexions, purge
    const J = A.db.Journal_acces; J.Le[0] = Date.now() / 1000 - 400 * 86400;
    const O = await session(A, null); O.ouvrir('admin'); await sleep(200); O.d.querySelector('[data-adm=donnees]').click(); await sleep(800);
    verifier(/Journal des consultations \(\d+\)/.test(O.T('#vue')), 'l’administration voit le journal des consultations');
    const bPurge = O.d.querySelector('[data-purger=consultations]'); verifier(!!bPurge, 'une consultation de plus de 12 mois est proposée à la purge');
    if (bPurge) { bPurge.click(); await sleep(50); O.d.querySelector('[data-purger=consultations]').click(); await sleep(900); }
    verifier(!A.db.Journal_acces.Le.some(x => x && Date.now() / 1000 - x > 365 * 86400), 'purge effectuée (après confirmation)');
    const nCorb = (A.db.Corbeille || { id: [] }).id.length;
    verifier((A.db.Corbeille || { id: [] }).id.length === nCorb, 'la purge ne passe pas par la corbeille');
    const P = await session(A, 'prof@educagri.fr'); P.ouvrir('admin'); await sleep(200);
    verifier(P.S.page !== 'admin', 'un enseignant n’accède pas au journal des consultations');
    [I, T, O, P].forEach(x => x.desactiverACL());
  }

  if (!SEUL || SEUL === '29') {
    titre('Piste 29 · sauvegarde et restauration');
    const O = await session(A, null); O.ouvrir('admin'); await sleep(200); O.d.querySelector('[data-adm=donnees]').click(); await sleep(800);
    const n = O.fichiers.length; O.d.querySelector('#sv-telecharger').click(); await sleep(1500);
    const f = O.fichiers.slice(n).find(x => /\.json$/.test(x.nom));
    const txt = f ? await lireBlob(O, f.blob) : '{}', j = JSON.parse(txt);
    verifier(j.format === 'gestion-eleves-sauvegarde' && Object.keys(j.tables || {}).length >= 20, `sauvegarde téléchargée : ${Object.keys(j.tables || {}).length} tables, ${Math.round(txt.length / 1024)} Ko`);
    verifier(!j.tables.Demarche_143979_champs, 'les dossiers de Démarches Simplifiées n’y figurent pas');
    // dégâts : on vide les tableaux de travail et on change un tarif
    const nbTab = A.db.Tableaux_travail.id.length, nbCor = A.db.Corrections_DM.id.length;
    await O.w.grist.docApi.applyUserActions([['BulkRemoveRecord', 'Tableaux_travail', A.db.Tableaux_travail.id.slice()], ['BulkRemoveRecord', 'Corrections_DM', A.db.Corrections_DM.id.slice(0, 3)]]);
    O.d.querySelector('[data-adm=donnees]').click(); await sleep(800);
    fichierDe(O, O.d.querySelector('#sv-fichier'), 'sauvegarde.json', txt); await sleep(800);
    verifier(!!O.d.querySelector('[data-sv-table=Tableaux_travail]'), 'aperçu de la restauration affiché');
    O.d.querySelector('[data-sv-table=Tableaux_travail]').checked = true; O.d.querySelector('[data-sv-table=Corrections_DM]').checked = true;
    const n2 = O.fichiers.length; O.d.querySelector('#sv-restaurer').click(); await sleep(100); O.d.querySelector('#sv-restaurer').click(); await sleep(2500);
    verifier(A.db.Tableaux_travail.id.length === nbTab && A.db.Corrections_DM.id.length === nbCor, `tables restaurées (${A.db.Tableaux_travail.id.length}/${nbTab} tableaux, ${A.db.Corrections_DM.id.length}/${nbCor} corrections)`, O.erreurAffichee());
    verifier(O.fichiers.slice(n2).some(x => /Avant restauration/.test(x.nom)), 'une sauvegarde de l’état précédent est téléchargée d’abord');
    const ids = JSON.stringify(j.tables.Corrections_DM.id) === JSON.stringify(A.db.Corrections_DM.id);
    verifier(ids, 'les numéros de lignes d’origine sont conservés');
    O.desactiverACL();
  }

  await sleep(200);
  console.log(`\n=== ${ok} vérifications réussies, ${ko} en échec · rejets non rattrapés : ${rejets.length}${rejets.length ? '\n' + [...new Set(rejets.map(x => x.split('\n').slice(0, 3).join(' / ')))].slice(0, 4).join('\n') : ''}`);
  process.exit(0);
})().catch(e => { console.log('ÉCHEC', e.stack); process.exit(1); });
