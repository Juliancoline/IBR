// Banc alpha 0.73.13, groupe « Décisions du 8 décembre 2026 » (docs/DECISIONS.md). Chaque décision est vérifiée sur l'alpha 0.73.12 publiée
// (le cas d'avant) et sur cette version (le cas d'après), avec les mêmes gestes et le même document d'essai (jeu fictif, aucun élève réel).
// Étape « réglages » : P133, P134, P126, P66 et P82.
// P133 · Étape « Installer OTP » ajoutée à la liste de mise en place de l'administration (etapesDemarrage) : cochée seule quand la table des
//   dossiers existe et contient des dossiers (même contrôle que l'étape des premiers pas, sans lecture de plus quand les dossiers sont reçus),
//   pas cochée si elle est vide ou absente ; elle mène à la marche à suivre (aide, chapitre « Mise en place ») ; le décompte de la liste et le
//   rappel de l'accueil suivent ; l'onglet Synchronisation a un rappel vers la marche à suivre, en texte simple, sans champ de clé ni de jeton.
// P134 · « Effacer mes filtres mémorisés » : filtres, onglets et tris remis à leur valeur de départ tout de suite, sans recharger, et encore après
//   un nouvel affichage (le défaut ancien : l'affichage suivant réécrivait tout) ; l'accueil organisé par la personne (accueilPerso) est gardé.
// P126 · Clé « webmail_hotes » de Parametres_generaux réservée au seul propriétaire du document : ligne ajoutée au bloc de règles (REGLES), règles
//   simulées du banc : propriétaire accepté, Administrateur non propriétaire refusé, Secrétariat refusé ; « messagerie » écrite comme avant ;
//   bloc « Réglages de la messagerie » en lecture pour un non-propriétaire, modifiable pour le propriétaire.
// P66 · Nombre maximal d'options : document sans réglage, aucune limite (valeur de départ 0) ; réglage de 2 enregistré : respecté.
// P82 · Import FREGATA : l'ancien import n'est plus copié dans la corbeille, aucune annulation n'est proposée, la page le dit avant l'import ;
//   colonnes nouvelles toujours ajoutées d'abord ; contenu importé, contrôles du fichier et message de fin identiques à l'alpha 0.73.12.
// Étape « cohérence » : P110, P101, P100, P98, P97 (quatre restes) et P103.
// P110 · Ligne de la personne connectée : un seul outil (maLigneUtilisateur), même règle que celle des droits à l'ouverture (huit cas : espaces et
//   majuscules, adresse vide, une seule ligne visible, plusieurs lignes) ; les trois endroits reconnaissent la même ligne ; mêmes droits qu'avant
//   pour chaque profil du banc (règles simulées).
// P101 · Titres de l'intendance tirés de la date de rentrée : identiques quand le calendrier des tarifs est de la même année ; sinon, titres de la
//   rentrée, numéros d'avoir déjà donnés inchangés et numéro suivant unique, dans la même série (même quand la rentrée change en cours d'année).
// P100 · Effectif pluriannuel et tableau des effectifs : même mois au même instant (horloge simulée autour de minuit, quatre fuseaux).
// P98 · CSV d'un tableau de travail : même nom que l'export Excel.
// P97 · Réglage « colonnes » de l'année plus écrit ; Candidatures sans « Resp » ni « Commentaire » dans un document neuf, documents existants
//   intacts ; retour du plan temporaire vers la liste des plans ; trimestres de secours des week-ends ; délégués toujours cochés d'office.
// P103 · Un seul tracé du mot « interface » ; logos affichés dans Chromium (si Playwright est installé ; CAPTURES_T40=<dossier> garde la capture).
// Reprise après relecture (alpha 0.73.13) : P110, une adresse connue ne prend jamais la seule ligne visible d'une autre adresse (propriétaire qui
//   n'a déclaré qu'une autre personne : {utilisateur} garde son adresse, pas de « toi ») ; P126, propriétaire reconnu comme au module 30 (document
//   sans règle compris, échec de lecture non gardé) et restauration de Parametres_generaux par un Administrateur non propriétaire (liste des
//   webmails gardée, plus d'arrêt en route ; propriétaire : toute la table) ; P82, avertissement sur sa propre ligne dès le premier import et
//   rappel « ↶ Annuler » dans le message de fin d'import.
// T40_ETAPE=reglages ou T40_ETAPE=coherence ne lance qu'une étape.
// Ce contrôle a besoin de l'historique git (git show 62bb5ea) ; dans une copie sans historique, REF_07312 peut donner le chemin d'une copie de
// dist/widget_eleves_JS.js de l'alpha 0.73.12 ; sans référence lisible, la comparaison échoue (elle n'est jamais sautée).
'use strict';
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const { creer, sleep } = require('./banc.js');
const { js, html, fregata: FREGATA } = require('./fichiers.js');
const { dbFormulaireB, SOURCE_B } = require('./formulaire_b.js');
const RACINE = path.join(__dirname, '..');
const D = Number(process.env.DELAI) || 600;   // attente après une écriture
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail !== '' ? '→ ' + String(detail).slice(0, 600) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const fichier = (buf, nom) => ({ name: nom, size: buf.length, type: '', arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), text: async () => buf.toString('utf8') });

// Une session du widget (code donné), éventuellement installée (tables du widget créées, comme un document en service)
async function session(code, { installer = false, db = null, source } = {}) {
  const E = creer({ js: code, html, ...(db ? { db } : {}), ...(source ? { source } : {}) }); await E.demarrer(); await sleep(700);
  const I = s => E.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`) ?? 'null');
  const clic = async (sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
  const deposer = (sel, f) => { const inp = E.d.querySelector(sel); Object.defineProperty(inp, 'files', { value: [f], configurable: true }); E.ev(inp, 'change'); };
  if (installer) { I("S.adminOnglet = 'installation'"); E.ouvrir('admin'); await sleep(200); await clic('#adm-installer', 1800); I('clearInterval(S._minuteurNotes)'); }
  return { E, I, J, clic, deposer };
}
const valeurParam = (E, cle) => { const t = E.db.Parametres_generaux; const i = t ? t.Cle.indexOf(cle) : -1; return i < 0 ? null : t.Valeur[i]; };

// ===================================================================
// Étape « cohérence » : P110, P101, P100, P98, P97 (quatre restes) et P103
async function coherence(ancienJs) {
  const { dbNeutre, SOURCE_NEUTRE } = require('./neutre_db.js');
  const PROFILS = { Administrateur: 'admin2', Infirmier: 'infirmier', CPE: 'cpe', Direction: 'direction', Intendance: 'intendance', 'Vie scolaire': 'viesco', 'Secrétariat': 'secretariat', Enseignant: 'prof' };
  const copie = o => JSON.parse(JSON.stringify(o));

  // ===================================================================
  titre('P110 · Ligne de la personne connectée dans « Utilisateurs » : une seule règle, partout');
  const Un = await session(js, { installer: true }), Ua = await session(ancienJs, { installer: true });
  // l'outil commun, comparé à la règle qui décidait déjà des droits à l'ouverture dans l'alpha 0.73.12, recopiée ici : celle de chargerProfil
  // (module 17), puis le contrôle du module 30 (chargerProfilControle) : une adresse connue ne prend pas la seule ligne visible d'une autre adresse
  // (relecture de l'alpha 0.73.13 : l'outil ne reprenait d'abord que la première, et {utilisateur} prenait alors le nom d'une autre personne)
  const regleOuverture = (L, moi) => { const r = (moi && L.find(u => String(u.Email || '').trim().toLowerCase() === moi)) || (L.length === 1 ? L[0] : null);
    return r && moi && L.length === 1 && String(r.Email || '').trim().toLowerCase() !== moi ? null : r; };
  const CAS = [
    ['espaces et majuscules autour de l’adresse', [{ id: 1, Email: ' Agent.Essai@Exemple.fr ', Profil: 'CPE' }, { id: 2, Email: 'autre@exemple.fr', Profil: 'Intendance' }], 'agent.essai@exemple.fr', 1],
    ['personne connectée sans adresse, une ligne sans adresse', [{ id: 1, Email: '', Profil: 'CPE' }, { id: 2, Email: 'autre@exemple.fr', Profil: 'Intendance' }], null, null],
    ['adresse vide (texte vide)', [{ id: 1, Email: '', Profil: 'CPE' }, { id: 2, Email: 'autre@exemple.fr', Profil: 'Intendance' }], '', null],
    ['ligne sans adresse (vide), personne connectée connue', [{ id: 1, Email: null, Profil: 'CPE' }, { id: 2, Email: 'autre@exemple.fr', Profil: 'Intendance' }], 'agent.essai@exemple.fr', null],
    ['une seule ligne visible, autre adresse', [{ id: 7, Email: 'autre@exemple.fr', Profil: 'Enseignant' }], 'agent.essai@exemple.fr', null],
    ['une seule ligne visible, adresse inconnue', [{ id: 7, Email: 'autre@exemple.fr', Profil: 'Enseignant' }], null, 7],
    ['plusieurs lignes, la sienne au milieu', [{ id: 1, Email: 'a@exemple.fr', Profil: 'CPE' }, { id: 2, Email: 'AGENT.ESSAI@exemple.fr', Profil: 'Enseignant' }, { id: 3, Email: 'b@exemple.fr', Profil: 'Intendance' }], 'agent.essai@exemple.fr', 2],
    ['plusieurs lignes, aucune à soi', [{ id: 1, Email: 'a@exemple.fr', Profil: 'CPE' }, { id: 2, Email: 'b@exemple.fr', Profil: 'Intendance' }], 'agent.essai@exemple.fr', null],
  ];
  const outil = CAS.map(([lib, L, moi]) => [lib, (Un.J(`(maLigneUtilisateur(${JSON.stringify(L)}, ${JSON.stringify(moi)}) || {}).id`) ?? null)]);
  verifier(CAS.every(([, , , id], i) => outil[i][1] === id), 'outil commun maLigneUtilisateur : espaces et majuscules ignorés, adresse vide → personne, une seule ligne visible → la sienne si l’adresse n’est pas connue (jamais celle d’une autre adresse), plusieurs lignes → la bonne ou aucune',
    JSON.stringify(outil));
  verifier(CAS.every(([, L, moi], i) => outil[i][1] === ((regleOuverture(L, moi) || {}).id ?? null)), 'même résultat que la règle qui décidait déjà des droits à l’ouverture (chargerProfil et son contrôle du module 30, alpha 0.73.12), dans les huit cas');
  // les trois endroits (droits à l'ouverture, page Administration, page « Mon accès ») sur les mêmes lignes : même personne reconnue
  const troisEndroits = async (W, L, moi) => {
    const U = W.E.db.Utilisateurs, cles = Object.keys(U);
    cles.forEach(k => { U[k] = L.map(u => (k === 'id' ? u.id : k in u ? u[k] : null)); });
    // personne connectée sans adresse : la table Connexions est mise de côté, pour que l'identification (identifier) ne la retrouve pas
    const cnx = W.E.db.Connexions; if (!moi) delete W.E.db.Connexions;
    W.I(`S.moi = ${JSON.stringify(moi || null)}; S.moiExact = ${JSON.stringify(moi || null)}`);
    await W.I('vueAcces()'); await sleep(400);   // relit Utilisateurs et refait les droits (chargerProfil), puis la page « Mon accès »
    if (cnx) W.E.db.Connexions = cnx;
    const profil = W.J('S.profil'), acces = W.E.T('#vue .chiffre:nth-child(3) b');
    W.I("S.droits = { ...PROFILS_DEFAUT.Administrateur }; S.adminOnglet = 'utilisateurs'; S.page = 'admin'"); await W.I('vueAdmin()'); await sleep(300);
    const toi = [...W.E.d.querySelectorAll('#vue tbody tr')].filter(tr => /\btoi\b/.test(tr.textContent)).map(tr => Number((tr.querySelector('[data-usr]') || {}).dataset?.usr));
    const corriger = W.E.d.querySelector('#vue > .page > .import-zone [data-cnx-corriger]');
    return { profil, acces, toi, corriger: corriger ? Number(corriger.dataset.cnxCorriger) : null };
  };
  const res = { n: [], a: [] };
  for (const [lib, L, moi, id] of CAS) {
    const rn = await troisEndroits(Un, L, moi), ra = await troisEndroits(Ua, L, moi);
    res.n.push([lib, id, rn]); res.a.push([lib, id, ra]);
  }
  const profilDe = (L, id) => (L.find(u => u.id === id) || {}).Profil;
  // ouverture : le profil appliqué est celui de la ligne trouvée (ou aucun) ; Administration : la mention « toi » sur cette ligne seule ; « Mon accès » : trouvée ou non
  const coherent = ([lib, id, r], i) => { const L = CAS[i][1];
    return (id ? r.profil === profilDe(L, id) : !Object.values(PROFILS).includes(r.profil) && !L.some(u => u.Profil === r.profil))
      && JSON.stringify(r.toi) === JSON.stringify(id ? [id] : []) && (id ? !/non trouvée/.test(r.acces) : /non trouvée/.test(r.acces)); };
  verifier(res.n.every(coherent), 'après : droits à l’ouverture, page Administration (« toi ») et page « Mon accès » reconnaissent la même ligne, dans les huit cas',
    JSON.stringify(res.n.filter((x, i) => !coherent(x, i))));
  const incoherents = res.a.filter((x, i) => !coherent(x, i)).map(x => x[0]);
  verifier(incoherents.length >= 3 && incoherents.some(l => /espaces/.test(l)) && incoherents.some(l => /sans adresse/.test(l)) && incoherents.some(l => /une seule ligne/.test(l)),
    `avant : les trois endroits ne s’accordaient pas dans ${incoherents.length} cas (${incoherents.join(' ; ')})`, JSON.stringify(res.a));
  const esp = res.n[0][2];
  verifier(esp.corriger === 1 && /majuscules différentes/.test(esp.acces) && res.a[0][2].corriger === null,
    'adresse enregistrée avec espaces et majuscules : la page Administration propose maintenant de la corriger (avant : ligne non retrouvée, rien proposé)', JSON.stringify([esp, res.a[0][2]]));
  verifier(res.n[4][2].corriger === null && res.n[4][2].profil !== 'Enseignant' && !res.n[4][2].toi.length && /non trouvée/.test(res.n[4][2].acces),
    'une seule ligne visible d’une autre adresse, adresse connue : elle n’est pas la sienne (ni son profil, ni « toi », ni « correction » de l’adresse)', JSON.stringify(res.n[4][2]));
  verifier(res.n[5][2].profil === 'Enseignant' && JSON.stringify(res.n[5][2].toi) === '[7]', 'une seule ligne visible, adresse non lue (Lecteur) : elle reste la sienne, comme avant', JSON.stringify(res.n[5][2]));
  const fonction = nom => { const i = js.indexOf(`\nasync function ${nom}(`); return i < 0 ? '' : js.slice(i, js.indexOf('\n}\n', i)); };
  verifier(/maLigneUtilisateur\(\)/.test(fonction('chargerProfil')) && /maLigneUtilisateur\(\)/.test(fonction('vueAcces')) && (fonction('vueAdmin').match(/maLigneUtilisateur\(\)/g) || []).length === 3
    && !/String\(u\.Email \|\| ''\)(\.trim\(\))?\.toLowerCase\(\) === (S\.moi|\(S\.moi)/.test(js),
    'les trois endroits passent par l’outil commun (ouverture ; Administration : avertissement, « toi », retrait de sa propre ligne ; « Mon accès ») ; plus aucune autre comparaison à S.moi dans la liste des utilisateurs (champ {utilisateur} des modèles compris)');
  Un.E.fermer(); Ua.E.fermer();
  // mêmes droits qu'avant pour chaque profil du banc (règles simulées, comme t3_profils)
  const B = await session(js, { installer: true });
  B.E.d.querySelector('#nv-lot').value = Object.entries(PROFILS).map(([p, n]) => `${n} ; ${n}@educagri.fr ; ${p}`).join('\n'); await B.clic('#nv-lot-ajouter', 500);
  const dbP = copie(B.E.db), fP = copie(B.E.formules); B.E.fermer();
  const droitsDe = async (code, u) => { const E = creer({ js: code, html, db: copie(dbP), formules: copie(fP), utilisateur: u }); E.activerACL(); await E.demarrer(); await sleep(500);
    const r = JSON.parse(E.w.__W.evalInterne('JSON.stringify({ profil: S.profil, actifs: S.profilsActifs, droits: S.droits, proprio: !!S.proprio })')); E.fermer(); return r; };
  const comptes = [['propriétaire', { email: 'proprietaire@educagri.fr', nom: 'proprietaire', acces: 'owners' }], ...Object.entries(PROFILS).map(([p, n]) => [p, { email: `${n}@educagri.fr`, nom: n, acces: 'editors' }]),
    ['compte non déclaré', { email: 'intrus@educagri.fr', nom: 'intrus', acces: 'editors' }]];
  const ecartsDroits = [];
  for (const [lib, u] of comptes) { const dn = await droitsDe(js, u), da = await droitsDe(ancienJs, u); if (JSON.stringify(dn) !== JSON.stringify(da)) ecartsDroits.push(`${lib} : ${JSON.stringify(da)} → ${JSON.stringify(dn)}`);
    if (Object.keys(PROFILS).includes(lib) && dn.profil !== lib) ecartsDroits.push(`${lib} reconnu « ${dn.profil} »`); }
  verifier(!ecartsDroits.length, `mêmes droits qu’avant pour chaque profil du banc (${comptes.length} comptes : propriétaire, ${Object.keys(PROFILS).length} profils, compte non déclaré ; règles Grist simulées)`, ecartsDroits.join(' | '));
  // relecture de l'alpha 0.73.13 : le propriétaire n'a déclaré qu'une autre personne (une seule ligne, ou une seule ligne sans adresse). Sa ligne
  // n'est pas celle-là : {utilisateur} des modèles garde son adresse (comme dans l'alpha 0.73.12) et la page Administration ne met pas « toi ».
  const seuleAutre = async (code, email) => {
    const W = await session(code, { installer: true }), U = W.E.db.Utilisateurs;
    Object.keys(U).forEach(k => { U[k] = [k === 'id' ? 1 : null]; }); U.Email[0] = email; U.Nom[0] = 'Camille Essai'; U.Profil[0] = 'Secrétariat';
    W.E.activerACL(); W.E.changerUtilisateur({ email: 'proprietaire@educagri.fr', nom: 'proprietaire', acces: 'owners' });
    W.I('S.moiExact = null; S.proprio = undefined'); await W.I('identifier().then(() => chargerProfil())'); await sleep(300);
    const r = W.J('({ profil: S.profil, utilisateur: varsModele().utilisateur })');
    W.I("S.adminOnglet = 'utilisateurs'"); W.E.ouvrir('admin'); await sleep(600);
    r.toi = [...W.E.d.querySelectorAll('#vue tbody tr')].some(tr => /\btoi\b/.test(tr.textContent));
    W.E.fermer(); return r;
  };
  for (const [lib, email] of [['une autre adresse', 'secretaire@educagri.fr'], ['une ligne sans adresse', '']]) {
    const rn = await seuleAutre(js, email), ra = await seuleAutre(ancienJs, email);
    verifier(rn.utilisateur === 'proprietaire@educagri.fr' && !rn.toi && rn.utilisateur === ra.utilisateur && rn.profil === ra.profil && /propriétaire/.test(rn.profil),
      `propriétaire, une seule ligne déclarée (${lib}) : {utilisateur} = son adresse, pas de « toi », même profil qu’avant (« ${rn.profil} »)`, `${JSON.stringify(ra)} → ${JSON.stringify(rn)}`);
  }

  // ===================================================================
  titre('P101 · Année des titres de l’intendance : la date de rentrée fait foi ; numéros d’avoir inchangés');
  const Rn = await session(js, { installer: true }), Ra = await session(ancienJs, { installer: true });
  const titres = async W => {
    W.I('window.__titres = []; exporterPDF = async o => { window.__titres.push(o.titre); }');
    const t = {};
    W.I("S.pVue = 'fact'"); W.E.ouvrir('pension'); await sleep(900); t.pensions = W.E.T('#vue h1');
    if (W.E.d.querySelector('#p-pdf')) { W.E.d.querySelector('#p-pdf').click(); await sleep(200); }
    W.I("S.pVue = 'stats'; vuePension()"); await sleep(500); t.bilan = W.E.T('#vue h1'); if (W.E.d.querySelector('#ps-pdf')) { W.E.d.querySelector('#ps-pdf').click(); await sleep(200); }
    W.I("S.pVue = 'avoirs'; vuePension()"); await sleep(500); t.avoirs = W.E.T('#vue h1'); if (W.E.d.querySelector('#av-pdf-liste')) { W.E.d.querySelector('#av-pdf-liste').click(); await sleep(200); }
    const n0 = W.E.fichiers.length; if (W.E.d.querySelector('#av-csv')) { W.E.d.querySelector('#av-csv').click(); await sleep(200); } t.csvAvoirs = (W.E.fichiers.slice(n0).find(f => f.type === 'csv') || {}).nom || null;
    W.I("S.pVue = 'fact'"); W.E.ouvrir('tarifs'); await sleep(600); if (W.E.d.querySelector('[data-otar="tarifs"]')) { W.E.d.querySelector('[data-otar="tarifs"]').click(); await sleep(300); } t.tarifs = ([...W.E.d.querySelectorAll('#vue th.cl')].find(th => /^Tarif/.test(th.textContent)) || {}).textContent || null;
    t.pdf = W.J('window.__titres'); t.accueil = W.J('anneeScolaire()');
    return t;
  };
  const tN = await titres(Rn), tA = await titres(Ra);
  verifier(JSON.stringify(tN) === JSON.stringify(tA) && /2026-2027/.test(tN.pensions) && tN.pdf.length >= 3 && tN.pdf.every(x => /2026-2027/.test(x)),
    `calendrier des tarifs et rentrée de la même année (cas du lycée et du banc) : titres identiques à l’alpha 0.73.12 (« ${tN.pensions} », tarifs, bilan, lots, avoirs, PDF)`, `${JSON.stringify(tA)} / ${JSON.stringify(tN)}`);
  // calendrier des tarifs d'une autre année (2025) : les titres suivent la date de rentrée (2026-2027), la numérotation garde la série en cours
  const decaler = W => W.I('S.brouillonTarifs = null; S.tarifs.trimestres.forEach(t => { ["debut", "fin"].forEach(k => { t[k] = String(t[k]).replace(/(\\d{4})$/, a => String(Number(a) - 1)); }); })');
  decaler(Rn); decaler(Ra);
  const tN2 = await titres(Rn), tA2 = await titres(Ra);
  verifier(/2025-2026/.test(tA2.pensions) && /2025-2026/.test(tA2.tarifs) && ['pensions', 'bilan', 'avoirs', 'tarifs'].every(k => /2026-2027/.test(tN2[k]) && !/2025/.test(tN2[k])) && tN2.pdf.every(x => /2026-2027/.test(x)) && tN2.accueil === '2026-2027' && /_2026\.csv$/.test(tN2.csvAvoirs || ''),
    `calendrier des tarifs de 2025, rentrée 2026 : titres pris de la date de rentrée (« ${tN2.pensions} », tarifs « ${tN2.tarifs} », PDF, fichier « ${tN2.csvAvoirs} ») ; avant : « ${tA2.pensions} »`, `${JSON.stringify(tA2)} / ${JSON.stringify(tN2)}`);
  const creerAv = async (W, m) => W.I(`creerAvoirNumerote({ Numero: prochainNumeroAvoir('AV'), Dossier: 'ESSAI-1', Eleve: 'ESSAI Élève', Classe: '', Periode: 'T1', Lot: 'np', Tiers: '', Mode: '', Montant_facture: '100', Montant_du: '90', Montant: '${m}', Motif: 'Banc', Statut: 'À transmettre' }, 'essai').then(async n => { await chargerAvoirs(); return n; })`);
  const numeros = async W => {
    const a1 = await creerAv(W, 10), a2 = await creerAv(W, 11); await sleep(100);
    const avant = copie(W.E.db.Pension_avoirs.Numero);
    W.I('window.__r0 = DATE_RENTREE; DATE_RENTREE = "01/09/2027"');   // rentrée changée en cours d'année : les titres suivent, pas les numéros
    const titre27 = W.J('anneeScolaire()'), propose = W.J('prochainNumeroAvoir("AV")'), a3 = await creerAv(W, 12); await sleep(100);
    W.I('DATE_RENTREE = window.__r0');
    return { a1, a2, a3, propose, titre27, avant, apres: copie(W.E.db.Pension_avoirs.Numero) };
  };
  const nN = await numeros(Rn), nA = await numeros(Ra);
  verifier(nN.a1 === 'AV-2025-001' && nN.a2 === 'AV-2025-002' && nN.a1 === nA.a1 && nN.a2 === nA.a2, `numérotation des avoirs inchangée : « ${nN.a1} », « ${nN.a2} » (série de l’année du calendrier des tarifs), comme dans l’alpha 0.73.12`, `${JSON.stringify(nA)} / ${JSON.stringify(nN)}`);
  verifier(nN.titre27 === '2027-2028' && nN.a3 === 'AV-2025-003' && nN.propose === nN.a3 && nA.a3 === nN.a3 && nN.apres.slice(0, nN.avant.length).join() === nN.avant.join() && new Set(nN.apres).size === nN.apres.length,
    `rentrée changée en cours d’année (titres « ${nN.titre27} ») : numéros déjà donnés inchangés, numéro suivant « ${nN.a3} », unique, dans la même série`, JSON.stringify(nN));
  Rn.E.fermer(); Ra.E.fermer();

  // ===================================================================
  titre('P100 · Effectif pluriannuel : « aujourd’hui » pris comme le tableau des effectifs');
  const Fn = await session(js), Fa = await session(ancienJs), TZ0 = process.env.TZ;
  const horloge = (W, ms) => W.I(`(() => { const V = window.__DateV || (window.__DateV = Date); window.__now = ${ms}; window.Date = class extends V { constructor(...a) { if (a.length) super(...a); else super(window.__now); } static now() { return window.__now; } }; })()`);
  const rendreHeure = W => W.I('if (window.__DateV) window.Date = window.__DateV');
  // tableau des effectifs : effectifsDesMois(aujourdhuiUTC()), comme vueEffectifs ; effectif pluriannuel : effectifsMensuelsEnCours (vuePluriannuel)
  const lire = W => W.J('[effectifsDesMois(aujourdhuiUTC()).map(x => (x.date ? x.effectif : null)), effectifsMensuelsEnCours()]');
  const bilanTZ = {};
  for (const tz of ['Europe/Paris', 'America/Guadeloupe', 'Indian/Reunion', 'Pacific/Noumea']) {
    process.env.TZ = tz; let ecN = 0, ecA = 0, essais = 0, bascules = 0;
    // autour de minuit local, au passage de trois mois (31 octobre → 1er novembre, 30 novembre → 1er décembre, 31 janvier → 1er février)
    for (const [a, m, j] of [[2026, 9, 31], [2026, 10, 30], [2027, 0, 31]]) {
      let tableauAvant = null;
      for (let q = -8; q <= 8; q++) {   // de 22 h à 2 h, toutes les quinze minutes
        const ms = new Date(a, m, j, 24, q * 15).getTime(); horloge(Fn, ms); horloge(Fa, ms);
        const [tn, pn] = lire(Fn), [ta, pa] = lire(Fa); essais++;
        if (JSON.stringify(tn) !== JSON.stringify(pn)) ecN++;
        if (JSON.stringify(ta) !== JSON.stringify(pa)) ecA++;
        if (tableauAvant && JSON.stringify(tableauAvant) !== JSON.stringify(tn)) bascules++;
        tableauAvant = tn;
      }
    }
    bilanTZ[tz] = { essais, ecN, ecA, bascules };
  }
  rendreHeure(Fn); rendreHeure(Fa); if (TZ0 === undefined) delete process.env.TZ; else process.env.TZ = TZ0;
  verifier(Object.values(bilanTZ).every(b => b.ecN === 0 && b.bascules >= 3), `après : les deux pages changent de mois au même instant (minuit local), à Paris, en Guadeloupe, à La Réunion et à Nouméa (${Object.values(bilanTZ).reduce((s, b) => s + b.essais, 0)} instants)`, JSON.stringify(bilanTZ));
  verifier(Object.values(bilanTZ).every(b => b.ecA > 0), `avant : écarts autour de minuit (${Object.entries(bilanTZ).map(([t, b]) => `${t.split('/')[1]} ${b.ecA}`).join(', ')} instants sur ${Object.values(bilanTZ)[0].essais})`, JSON.stringify(bilanTZ));
  verifier(JSON.stringify(lire(Fn)[1]) === JSON.stringify(lire(Fa)[0]), 'à l’heure réelle : l’effectif pluriannuel donne les mêmes mois que le tableau des effectifs de l’alpha 0.73.12');
  Fn.E.fermer(); Fa.E.fermer();

  // ===================================================================
  titre('P98 · CSV d’un tableau de travail : même nom que son export Excel');
  const Xn = await session(js), Xa = await session(ancienJs);
  const noms = async (W, nom) => {
    const dossier = W.J('S.eleves.find(e => estInscrit(e))[COL.dossier]');
    W.I(`window.__T = { id: 99998, nom: ${JSON.stringify(nom)}, cible: 'eleves', eleves: [${JSON.stringify(dossier)}], classes: [], regimes: [], sources: [], colonnes: [{ id: 'c1', nom: 'Remarque', type: 'texte' }] }`);
    if (!W.J('!!(window.XLSX && window.XLSX.utils && !window.__xlsxPose)')) { W.I('excelTableau(window.__T)'); await sleep(2500); }
    W.I('window.__xlsxPose = true; window.__xlsx = null; window.XLSX = { ...window.XLSX, writeFile: (wb, n) => { window.__xlsx = n; } }');
    const n0 = W.E.fichiers.length; W.I('exporterCSV(window.__T)'); await sleep(150); await W.I('excelTableau(window.__T)'); await sleep(300);
    return { csv: (W.E.fichiers.slice(n0).find(f => f.type === 'csv') || {}).nom || null, xlsx: W.J('window.__xlsx') };
  };
  const TITRES = ['Essai: tableau', 'Liste  des élèves : internat (2026/2027)', 'Élèves « Équitation » – BTSA', 'Tableau*sans?nom'];
  const pN = [], pA = [];
  for (const t of TITRES) { pN.push(await noms(Xn, t)); pA.push(await noms(Xa, t)); }
  const base = f => String(f || '').replace(/\.(csv|xlsx)$/, '');
  verifier(pN.every(x => x.csv && x.xlsx && base(x.csv) === base(x.xlsx)) && pN.every((x, i) => x.xlsx === pA[i].xlsx),
    `après : le CSV porte le nom de l’export Excel (${pN.map(x => `« ${x.csv} »`).join(', ')}) ; l’Excel ne change pas`, JSON.stringify(pN));
  verifier(pA.some(x => base(x.csv) !== base(x.xlsx)) && pA[0].csv === 'Essai_ tableau.csv' && pN[0].csv === 'Essai_tableau.csv', `avant : noms différents (« ${pA[0].csv} » / « ${pA[0].xlsx} »)`, JSON.stringify(pA));
  Xn.E.fermer(); Xa.E.fermer();

  // ===================================================================
  titre('P97 · Quatre restes de l’administration et de la vie scolaire');
  // (1) ancien réglage « colonnes » de l'année : plus écrit dans un document qui ne l'a pas ; gardé tel quel dans un document qui l'a
  const enregistrerAnnee = async W => { W.I("S.adminOnglet = 'annee'; S.page = 'admin'"); await W.I('vueAdmin()'); await sleep(300); await W.clic('#an-enregistrer', D); return JSON.parse(valeurParam(W.E, 'annee') || 'null'); };
  const Nn = await session(js, { installer: true, db: dbNeutre(), source: SOURCE_NEUTRE }), Na = await session(ancienJs, { installer: true, db: dbNeutre(), source: SOURCE_NEUTRE });
  const aN = await enregistrerAnnee(Nn), aA = await enregistrerAnnee(Na);
  verifier(aN && aA && !('colonnes' in aN) && 'colonnes' in aA && aN.rentree === aA.rentree && aN.alerteJours === aA.alerteJours,
    'document neuf, réglages de l’année enregistrés : « colonnes » n’est plus écrit (avant : « colonnes »: {}) ; le reste est identique', `${JSON.stringify(aA)} / ${JSON.stringify(aN)}`);
  // document qui a l'ancien réglage, rempli : il le garde tel quel, sans changement de correspondance
  const dbC = JSON.parse(fs.readFileSync(path.join(__dirname, 'donnees', 'db.json'), 'utf8')), regl = JSON.parse(fs.readFileSync(path.join(__dirname, 'donnees', 'reglages_beauregard.json'), 'utf8'));
  dbC.Parametres_generaux = { id: regl.Parametres_generaux.map((_, i) => i + 1), Cle: regl.Parametres_generaux.map(l => l.Cle),
    Valeur: regl.Parametres_generaux.map(l => (l.Cle === 'annee' ? JSON.stringify({ ...JSON.parse(l.Valeur), colonnes: { essai: 'colonne_essai' } }) : l.Valeur)), Modifie_le: regl.Parametres_generaux.map(() => null), Modifie_par: regl.Parametres_generaux.map(() => '') };
  const Cn = await session(js, { db: copie(dbC) }), Ca = await session(ancienJs, { db: copie(dbC) });
  const corr = W => W.J('resoudreFormulaire().map(r => [r.cle, r.etat, r.reel || null])');
  const aCn = await enregistrerAnnee(Cn);
  verifier(aCn && JSON.stringify(aCn.colonnes) === '{"essai":"colonne_essai"}' && JSON.stringify(corr(Cn)) === JSON.stringify(corr(Ca)),
    'document qui a l’ancien réglage : il le garde tel quel à l’enregistrement ; correspondance du formulaire identique à l’alpha 0.73.12', JSON.stringify(aCn));
  Cn.E.fermer(); Ca.E.fermer();
  // (2) colonnes « Resp » et « Commentaire » de Candidatures : plus créées dans un document neuf ; un document existant les garde
  const colsCand = W => Object.keys(W.E.db.Candidatures || {}).filter(k => k !== 'manualSort').sort().join();
  verifier(!/\bResp\b|Commentaire/.test(colsCand(Nn)) && /Resp/.test(colsCand(Na)) && /Commentaire/.test(colsCand(Na)) && colsCand(Nn) === colsCand(Na).split(',').filter(k => !['Resp', 'Commentaire'].includes(k)).join(),
    `document neuf : Candidatures sans « Resp » ni « Commentaire » (${colsCand(Nn)}) ; avant : ${colsCand(Na)}`);
  const recruter = async W => { const e = W.J('S.eleves.find(e => estInscrit(e)).id');
    await W.I(`majCandidature('MAP', eleveParId(${e}), '', { Statut: 'Recruté' }).then(a => appliquerActions(a)).then(() => chargerCandidaturesSeules())`); await sleep(200);
    return { statut: W.J(`(S.cand.get('MAP|' + eleveParId(${e})[COL.dossier] + '|') || {}).Statut || null`), erreur: W.E.erreurAffichee() }; };
  const rN = await recruter(Nn);
  verifier(rN.statut === 'Recruté' && !rN.erreur, 'document neuf : une candidature maître au pair s’enregistre et se relit (sans « Resp »)', JSON.stringify(rN));
  // document existant (installé par l'alpha 0.73.12), ouvert par cette version, installation complétée : colonnes intactes, candidature enregistrée
  const dbEx = copie(Na.E.db), colsAvant = colsCand(Na);
  const Ex = await session(js, { db: dbEx, source: SOURCE_NEUTRE }); Ex.I("S.adminOnglet = 'installation'"); Ex.E.ouvrir('admin'); await sleep(300); await Ex.clic('#adm-installer', 1800); Ex.I('clearInterval(S._minuteurNotes)');
  const rEx = await recruter(Ex), C = Ex.E.db.Candidatures, iEx = C.Statut.lastIndexOf('Recruté');
  verifier(colsCand(Ex) === colsAvant && rEx.statut === 'Recruté' && !rEx.erreur && [null, ''].includes(C.Resp[iEx] ?? null),
    `document existant : après « Compléter l’installation », colonnes de Candidatures intactes (${colsAvant}) ; la candidature s’enregistre, « Resp » reste vide`, JSON.stringify(rEx));
  const src19 = fs.readFileSync(path.join(RACINE, 'src', 'js', '19_section_19_candidatures_maitre_au_pair.js'), 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
  const lus = (src19.match(/\bResp\b[^\n]{0,12}/g) || []);
  verifier(!/Commentaire/.test(src19) && lus.length === 2 && lus.some(x => /^Resp \|\| ''/.test(x)) && lus.some(x => /^Resp: String\(res/.test(x)) && /\(resp \? \{ Resp/.test(src19),
    'aucun code ne lit ni n’attend « Commentaire » ; « Resp » n’est lu qu’avec une valeur vide par défaut (clé de S.cand) et n’est écrit que s’il est rempli');
  Ex.E.fermer(); Nn.E.fermer(); Na.E.fermer();
  // (3) plan d'internat temporaire sans plan ouvert : retour vers la liste des plans
  const Pn = await session(js), Pa = await session(ancienJs);
  const retour = async W => { W.E.ouvrir('plans'); await sleep(500); W.I('S.planTemp = null; S.planCourant = null; vuePlanTemp()'); await sleep(200); return { h1: W.E.T('#vue h1'), page: W.J('S.page') }; };
  const vN = await retour(Pn), vA = await retour(Pa);
  verifier(/Plans d’internat/.test(vN.h1) && !/Plans d’internat/.test(vA.h1), `plan temporaire, aucun plan ouvert : retour vers « ${vN.h1} » (avant : « ${vA.h1} »)`);
  // (4) page des week-ends sans trimestres dans les tarifs : valeur de secours (trimestres de départ de tarifsNeutres)
  const weekends = async (W, prep) => { W.E.ouvrir('cahiers'); await sleep(700); const n0 = W.E.erreurs.length; W.I(`window.__t0 = S.tarifs; ${prep}; S.cahier = 'weekends'; S.weFutur = true`);
    let exc = null; try { W.I('vueWeekends()'); } catch (e) { exc = String(e.message || e); } await sleep(200);
    let trim = null; try { trim = W.J('[trimestreDe("2026-10-05"), trimestreDe("2027-02-05"), trimestreDe("2027-05-07"), nuitsAnneeWE().length]'); } catch (e) { trim = String(e.message || e); }
    const r = { exc, erreurs: W.E.erreurs.slice(n0).map(x => x.msg.slice(0, 120)), trim, page: W.E.d.querySelector('#vue').innerHTML.length, h1: W.E.T('#vue h1') };
    W.I('S.tarifs = window.__t0; S.cahier = null'); return r; };
  const wN = await weekends(Pn, 'S.tarifs = { ...S.tarifs }; delete S.tarifs.trimestres'), wA = await weekends(Pa, 'S.tarifs = { ...S.tarifs }; delete S.tarifs.trimestres');
  const wN0 = await weekends(Pn, 'S.tarifs = { ...S.tarifs, trimestres: [] }'), wNn = await weekends(Pn, 'S.tarifs = null'), wNr = await weekends(Pn, ''), wAr = await weekends(Pa, '');
  const secours = r => !r.exc && !r.erreurs.length && Array.isArray(r.trim) && r.trim.slice(0, 3).join() === 'T1,T2,T3' && r.trim[3] > 0 && /week-end/.test(r.h1);
  verifier(!!wA.exc && secours(wN) && secours(wN0) && secours(wNn),
    `trimestres absents des tarifs : avant, la page ne s’ouvrait pas (${wA.exc}) ; après, trimestres de départ T1, T2, T3 (aussi pour une liste vide et sans tarifs)`, JSON.stringify({ wN, wN0, wNn }));
  verifier(!wNr.exc && JSON.stringify(wNr) === JSON.stringify(wAr) && Array.isArray(wNr.trim) && wNr.trim[3] > 0, 'trimestres présents (cas courant) : page des week-ends identique à l’alpha 0.73.12', JSON.stringify([wAr, wNr]));
  // délégués du conseil de discipline : toujours cochés d'office (décision : rien ne change), code mort retiré
  const conv = W => W.J(`(() => { const e = S.eleves.find(x => estInscrit(x)); S.disc = S.disc || { membres: [] }; S.disc.membres = S.disc.membres || [];
    return [destinataires({ dossier: e[COL.dossier], delegues: [S.eleves.filter(x => estInscrit(x))[1][COL.dossier]] }), destinataires({ dossier: e[COL.dossier], delegues: [S.eleves.filter(x => estInscrit(x))[1][COL.dossier]], convoques: { [cleDelegue(S.eleves.filter(x => estInscrit(x))[1][COL.dossier])]: false } })]
      .map(L => L.map(d => [d.type, d.coche])); })()`);
  const cN = conv(Pn), cA = conv(Pa);
  verifier(JSON.stringify(cN) === JSON.stringify(cA) && cN[0].some(([t, c]) => t === 'delegue' && c === true) && cN[1].some(([t, c]) => t === 'delegue' && c === false) && !/d\.type !== 'delegue' \|\| true/.test(js),
    'conseil de discipline : délégués toujours cochés d’office (décochés seulement à la main), comme avant ; la condition toujours vraie est retirée', JSON.stringify(cN));
  Pn.E.fermer(); Pa.E.fermer();

  // ===================================================================
  titre('P103 · Un seul dessin du mot « interface » pour les deux logos');
  const Ln = await session(js), La = await session(ancienJs);
  const TI = Ln.J('TRACE_INTERFACE'), premier = TI.split(' M')[0];
  const ancienI = 'M1.9 -11H4V0H1.9Z';   // « i » du logo d'espace, arrondi au dixième jusqu'à l'alpha 0.73.12
  verifier(Ln.J('TRACES_ESPACE.interfaceBR.d').startsWith(TI + ' ') && js.split(premier).length === 2 && !js.includes(ancienI) && ancienJs.includes(ancienI) && ancienJs.split(premier).length === 2,
    'un seul tracé du mot « interface » dans le widget (TRACE_INTERFACE, au centième) ; le logo d’espace le reprend (avant : une seconde copie arrondie au dixième)');
  const logos = W => W.J(`({ accueil: logoIBR(30, true, 'accueil'), espace: logoIBR(30, true, 'eleves'), lockAcc: lockupIBR('accueil', 110), lockEsp: lockupIBR('eleves', 110) })`);
  const gN = logos(Ln), gA = logos(La);
  verifier(gN.accueil === gA.accueil && gN.lockAcc === gA.lockAcc && gN.espace.includes(TI) && gN.lockEsp.includes(TI) && gN.espace !== gA.espace
    && gN.espace.replace(/d="[^"]*"/g, '') === gA.espace.replace(/d="[^"]*"/g, '') && gN.lockEsp.replace(/d="[^"]*"/g, '') === gA.lockEsp.replace(/d="[^"]*"/g, ''),
    'logos de l’accueil inchangés ; logos d’espace : même cadre et mêmes dimensions, seul le tracé de « interface » change (celui de l’accueil)');
  // les deux logos s'affichent dans Chromium : rendu comparé à l'alpha 0.73.12 (pixels qui diffèrent), si Playwright est installé
  let chromium = null; try { ({ chromium } = require('playwright')); } catch (e) { chromium = null; }
  if (!chromium) console.log('  ⚠ Playwright n’est pas installé : rendu des logos dans Chromium non vérifié (npm install --no-save playwright, puis npx playwright install chromium)');
  else {
    const nav = await chromium.launch(); const page = await nav.newPage({ viewport: { width: 900, height: 700 } });
    const avecNs = s => s.replace(/<svg /g, '<svg xmlns="http://www.w3.org/2000/svg" ');
    // chaque logo est fait d'un ou deux dessins (monogramme, mots) : chacun est peint à part
    const dessins = L => L.flatMap(s => (s.match(/<svg[\s\S]*?<\/svg>/g) || []).map(avecNs));
    const svgs = { nouveau: dessins([gN.accueil, gN.espace, gN.lockAcc, gN.lockEsp]), ancien: dessins([gA.accueil, gA.espace, gA.lockAcc, gA.lockEsp]) };
    await page.setContent(`<!doctype html><meta charset="utf-8"><body style="margin:16px;background:#fff;font-family:sans-serif">
      ${['nouveau', 'ancien'].map(k => `<h3 style="margin:8px 0 4px">${k === 'nouveau' ? 'alpha 0.73.13' : 'alpha 0.73.12'}</h3><div>${[gN, gA][k === 'nouveau' ? 0 : 1].accueil} ${[gN, gA][k === 'nouveau' ? 0 : 1].espace}</div><div>${[gN, gA][k === 'nouveau' ? 0 : 1].lockAcc}</div><div>${[gN, gA][k === 'nouveau' ? 0 : 1].lockEsp}</div>`).join('')}</body>`);
    const mesure = await page.evaluate(async ({ nouveau, ancien }) => {
      const peindre = s => new Promise((ok, ko) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = Math.max(1, im.width * 3); c.height = Math.max(1, im.height * 3);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); ok(x.getImageData(0, 0, c.width, c.height)); }; im.onerror = ko; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); });
      const r = [];
      for (let i = 0; i < nouveau.length; i++) { const a = await peindre(nouveau[i]), b = await peindre(ancien[i]); let encre = 0, diff = 0, fort = 0;
        for (let k = 0; k < a.data.length; k += 4) { const da = Math.abs(a.data[k] - b.data[k]) + Math.abs(a.data[k + 1] - b.data[k + 1]) + Math.abs(a.data[k + 2] - b.data[k + 2]); if (a.data[k] < 200) encre++; if (da) diff++; if (da > 96) fort++; }
        r.push({ l: a.width, h: a.height, encre, diff, fort, total: a.data.length / 4 }); }
      const tailles = [...document.querySelectorAll('body > div svg')].map(s => { const b = s.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; });
      return { r, tailles };
    }, svgs);
    if (process.env.CAPTURES_T40) { const f = path.join(process.env.CAPTURES_T40, 'p103_logos_chromium.png'); await page.screenshot({ path: f, fullPage: true }); console.log('    capture :', f); }
    await nav.close();
    const [monoAcc, acc, monoEsp, esp, lAcc, lEsp] = mesure.r;   // petit logo : monogramme puis mots ; logo complet : un seul dessin
    verifier(mesure.r.every(x => x.encre > 200) && mesure.tailles.length === 12 && mesure.tailles.every(([l, h]) => l > 20 && h > 20), `Chromium : les deux logos (accueil et espace, petit et complet) s’affichent (${mesure.r.map(x => `${x.encre} px d’encre`).join(', ')})`, JSON.stringify(mesure));
    verifier(monoAcc.diff === 0 && monoEsp.diff === 0 && acc.diff === 0 && lAcc.diff === 0 && esp.fort / esp.encre < 0.01 && lEsp.fort / lEsp.encre < 0.01,
      `Chromium : logo de l’accueil identique au pixel près ; logo d’espace presque identique (pixels nettement différents : ${esp.fort} sur ${esp.encre} px d’encre, ${lEsp.fort} sur ${lEsp.encre} pour le logo complet ; changement léger accepté)`, JSON.stringify(mesure.r));
  }
  Ln.E.fermer(); La.E.fermer();
}

(async () => {
  let ancienJs = null;
  if (process.env.REF_07312) { try { ancienJs = fs.readFileSync(process.env.REF_07312, 'utf8'); } catch (e) { /* chemin illisible */ } }
  else { try { ancienJs = execFileSync('git', ['show', '62bb5ea:dist/widget_eleves_JS.js'], { cwd: RACINE, maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }).toString('utf8'); } catch (e) { /* dépôt sans historique */ } }
  verifier(!!ancienJs && /alpha 0\.73\.12\b/.test(ancienJs), `référence lisible : dist/widget_eleves_JS.js de l’alpha 0.73.12 publiée (${process.env.REF_07312 ? `REF_07312 = ${process.env.REF_07312}` : 'git show 62bb5ea'})`,
    'ce test a besoin de l’historique git du dépôt (commit 62bb5ea) ; dans une copie sans historique, donner une copie de ce fichier par REF_07312=<chemin>');
  if (!ancienJs) { console.log(`\n=== ${ok} vérifications réussies, ${ko} en échec`); process.exit(1); }

  // T40_ETAPE=reglages ou T40_ETAPE=coherence : ne lance qu'une étape (mise au point) ; par défaut, toutes
  const etape = e => !process.env.T40_ETAPE || process.env.T40_ETAPE === e;
  if (etape('reglages')) {
  // ===================================================================
  titre('P133 · Liste de mise en place : étape « Installer OTP »');
  const N = await session(js), A = await session(ancienJs);
  const etapes = async W => W.I('etapesDemarrage().then(E => JSON.stringify(E.map(e => ({ cle: e.cle, titre: e.titre, ok: e.ok, facultatif: !!e.facultatif, detail: e.detail, aller: e.aller || null }))))').then(JSON.parse);
  const lect = W => W.E.appels.fetchTable;
  let l0 = lect(A); const eA = await etapes(A); const lA = lect(A) - l0;
  l0 = lect(N); const eN = await etapes(N); const lN = lect(N) - l0;
  const otpN = eN.find(e => e.cle === 'otp'), oblig = L => L.filter(e => !e.facultatif);
  verifier(!eA.some(e => e.cle === 'otp') && otpN && eN[0].cle === 'otp' && otpN.titre === 'Installer OTP' && eN.slice(1).map(e => e.cle).join() === eA.map(e => e.cle).join(),
    'avant : pas d’étape OTP ; après : « Installer OTP » en tête, les autres étapes inchangées et dans le même ordre', `${eA.map(e => e.cle).join()} → ${eN.map(e => e.cle).join()}`);
  verifier(otpN && otpN.ok && /dossiers dans la table Demarche_\d+_champs/.test(otpN.detail) && oblig(eN).length === oblig(eA).length + 1 && oblig(eN).filter(e => e.ok).length === oblig(eA).filter(e => e.ok).length + 1,
    `dossiers reçus (jeu fictif) : l’étape est cochée seule ; décompte ${oblig(eA).filter(e => e.ok).length} sur ${oblig(eA).length} → ${oblig(eN).filter(e => e.ok).length} sur ${oblig(eN).length}`, otpN && otpN.detail);
  verifier(lN === lA, `dossiers déjà reçus : aucune lecture de plus (${lA} lecture(s) avant, ${lN} après)`, `${lA} / ${lN}`);
  verifier(otpN && JSON.stringify(otpN.aller) === '["aide","miseenplace"]', 'l’étape mène à la marche à suivre (aide, chapitre « Mise en place »)', JSON.stringify(otpN && otpN.aller));
  // affichage de la liste : décompte et bouton
  const listeAffichee = async W => { W.I("S.adminOnglet = 'demarrage'; aller('admin')"); await sleep(900); return W.E.T('#vue .progression + p'); };
  const dA = await listeAffichee(A), dN = await listeAffichee(N);
  verifier(/sur (\d+)/.exec(dA) && Number(/sur (\d+)/.exec(dN)[1]) === Number(/sur (\d+)/.exec(dA)[1]) + 1, `décompte affiché : « ${dA} » → « ${dN} »`);
  const bOtp = N.E.d.querySelector('[data-pp-aller="aide|miseenplace"]');
  verifier(!!bOtp && /Voir la marche à suivre/.test(bOtp.textContent), 'bouton « Voir la marche à suivre » sur l’étape', bOtp && bOtp.textContent);
  if (bOtp) { bOtp.click(); await sleep(400); }
  verifier(N.J('S.page') === 'aide' && N.J('S.aideService') === 'miseenplace' && /Comment installer OTP/.test(N.E.T('#vue')), 'le bouton ouvre l’aide sur le chapitre « Mise en place » (installer OTP)', N.J('S.page'));
  // rappel de l'accueil (mise en place pas encore déclarée terminée)
  const rappel = async W => { W.I('ETAB.termine = false; S.service = null; oublierChiffres && oublierChiffres(); aller("menu")'); await sleep(300); return W.E.T('.premiers-pas-cta'); };
  const rA = await rappel(A), rN = await rappel(N);
  verifier(!/OTP/.test(rA) && /\(OTP, dossiers, classes, tarifs, utilisateurs, règles\)/.test(rN), 'rappel de l’accueil : il cite OTP en tête de la mise en place', `${rA} → ${rN}`);
  // table des dossiers vide, puis absente (document qui n'a pas encore synchronisé)
  const V0 = dbFormulaireB(); Object.keys(V0[SOURCE_B]).forEach(c => { V0[SOURCE_B][c] = []; });
  const Z = await session(js, { db: V0, source: SOURCE_B }); const eZ = (await etapes(Z)).find(e => e.cle === 'otp'); Z.E.fermer();
  verifier(eZ && !eZ.ok && /ne contient encore aucun dossier/.test(eZ.detail), 'table des dossiers vide : étape non cochée, « elle ne contient encore aucun dossier »', eZ && eZ.detail);
  const V1 = dbFormulaireB(); delete V1[SOURCE_B];
  const Y = await session(js, { db: V1, source: SOURCE_B }); const eY = (await etapes(Y)).find(e => e.cle === 'otp'); Y.E.fermer();
  verifier(eY && !eY.ok && /n’existe pas encore/.test(eY.detail), 'table des dossiers absente : étape non cochée, « la table n’existe pas encore »', eY && eY.detail);
  // onglet Synchronisation
  const synchro = async W => { W.I("S.adminOnglet = 'synchro'; aller('admin')"); await sleep(900); return W.E.d.querySelector('#synchro-otp'); };
  const sA = await synchro(A), sN = await synchro(N);
  const motCle = /jeton|token|cl[ée]s? d.api|api key|apikey/i;
  const champsCle = [...N.E.d.querySelectorAll('#vue input, #vue textarea, #vue select')].filter(el => motCle.test([el.id, el.name, el.placeholder, el.getAttribute('aria-label'), el.closest('label') ? el.closest('label').textContent : ''].join(' ')));
  verifier(!sA && !!sN && /OTP copie les dossiers/.test(sN.textContent) && /à vérifier dans la documentation d’OTP/.test(sN.textContent) && /se saisissent seulement dans OTP/.test(sN.textContent),
    'onglet Synchronisation : avant, rien ; après, un rappel d’OTP (adresses « à vérifier dans la documentation d’OTP », clés à saisir dans OTP seulement)', sN && sN.textContent);
  verifier(!champsCle.length && !N.E.d.querySelector('#vue a[href*="scalingo"]') && !N.E.d.querySelector('#vue input[type="password"]'), 'onglet Synchronisation : aucun champ de clé ou de jeton, aucun lien vers OTP');
  const bS = N.E.d.querySelector('[data-aide-chapitre="miseenplace"]'); if (bS) { bS.click(); await sleep(400); }
  verifier(!!bS && N.J('S.page') === 'aide' && N.J('S.aideService') === 'miseenplace', '« Voir la marche à suivre pour OTP » ouvre l’aide, chapitre « Mise en place »');

  // ===================================================================
  titre('P134 · « Effacer mes filtres mémorisés » : filtres effacés sans recharger, accueil organisé gardé');
  const effacer = async W => {
    W.I('S.service = null; aller("menu")'); await sleep(300);
    W.I(`S.fClasse = ${JSON.stringify(W.J('S.eleves.map(e => e[COL.classe]).find(Boolean)'))}; S.ongletStats = 'effectifs'; S.fStatut = 'tout'; S.tris = { 'eleves:0': { col: 1, sens: -1, nb: 5 } };
      S.accueilPerso = { secretariat: { ordre: [], masquees: ['dossier'] } }; memoriserFiltres()`);
    const avant = W.J('JSON.parse(localStorage.getItem(cleFiltres()))');
    W.E.d.querySelector('#lien-filtres').click(); await sleep(300);
    const juste = { S: W.J('({ fClasse: S.fClasse, ongletStats: S.ongletStats, fStatut: S.fStatut, tris: S.tris, accueilPerso: S.accueilPerso })'), memo: W.J('JSON.parse(localStorage.getItem(cleFiltres()) || "null")') };
    W.I('aller("eleves")'); await sleep(500); W.I('aller("stats")'); await sleep(500); W.I('S.service = null; aller("menu")'); await sleep(300);
    const apres = { S: W.J('({ fClasse: S.fClasse, ongletStats: S.ongletStats, fStatut: S.fStatut, tris: S.tris, accueilPerso: S.accueilPerso })'), memo: W.J('JSON.parse(localStorage.getItem(cleFiltres()) || "null")'), etat: W.E.T('#etat') };
    return { avant, juste, apres };
  };
  const fA = await effacer(A), fN = await effacer(N), depart = N.J('({ fClasse: FILTRES_DEPART.fClasse, ongletStats: FILTRES_DEPART.ongletStats, fStatut: FILTRES_DEPART.fStatut, tris: FILTRES_DEPART.tris })');
  // valeur égale à celle de départ (ou absente) pour les quatre réglages touchés ; un tri vide vaut « aucun tri »
  const deDepart = o => ['fClasse', 'ongletStats', 'fStatut'].every(k => o[k] === undefined || o[k] === depart[k]) && (o.tris === undefined || JSON.stringify(o.tris) === JSON.stringify(depart.tris) || JSON.stringify(o.tris) === '{}');
  verifier(fA.avant.fClasse && fA.juste.S.fClasse === fA.avant.fClasse && fA.apres.memo && fA.apres.memo.fClasse === fA.avant.fClasse,
    'avant (défaut ancien) : le filtre de classe reste en mémoire, et l’affichage suivant le réécrit dans le navigateur', JSON.stringify(fA.apres.memo && fA.apres.memo.fClasse));
  verifier(deDepart(fN.juste.S) && fN.juste.S.fClasse !== fN.avant.fClasse && fA.juste.S.fClasse === fA.avant.fClasse,
    'après : filtres, onglets et tris remis à leur valeur de départ tout de suite, sans recharger', JSON.stringify(fN.juste.S));
  verifier(JSON.stringify(fN.juste.memo) === JSON.stringify({ accueilPerso: { secretariat: { ordre: [], masquees: ['dossier'] } } }) && JSON.stringify(fN.juste.S.accueilPerso) === JSON.stringify(fN.juste.memo.accueilPerso),
    'après : l’accueil organisé est gardé, en mémoire et seul dans le navigateur', JSON.stringify(fN.juste.memo));
  verifier(deDepart(fN.apres.S) && fN.apres.memo && deDepart(fN.apres.memo) && JSON.stringify(fN.apres.memo.accueilPerso) === JSON.stringify(fN.juste.memo.accueilPerso),
    'après d’autres affichages (Élèves, Statistiques, accueil) : les filtres restent effacés, aussi dans le navigateur ; l’accueil organisé reste', JSON.stringify(fN.apres.memo));
  // nouvelle session sur le même navigateur : filtres de départ, accueil organisé repris
  N.I('S.fClasse = "zz"; S.accueilPerso = null; restaurerFiltres()');
  verifier(N.J('S.fClasse') === depart.fClasse && JSON.stringify(N.J('S.accueilPerso')) === JSON.stringify(fN.juste.memo.accueilPerso), 'relecture du navigateur (comme à la prochaine ouverture) : filtres de départ, accueil organisé repris');
  N.I('oublierFiltres()');
  verifier(/Ton accueil organisé est gardé/.test(fN.juste.memo ? N.J('FAQ.general[2].find(q => q[2] === "gen05")[1]') : '') && /reste|gardé/.test(fN.apres.etat + N.J('FAQ.general[2].find(q => q[2] === "gen05")[1]')),
    'aide (gen05) : l’accueil organisé est gardé, et comment le défaire', N.J('FAQ.general[2].find(q => q[2] === "gen05")[1]'));
  // sans accueil organisé : le navigateur n'a plus rien (comme avant)
  N.I('S.accueilPerso = null; S.fClasse = "x"; memoriserFiltres()'); N.E.d.querySelector('#lien-filtres').click(); await sleep(200);
  verifier(N.J('localStorage.getItem(cleFiltres())') === null && N.J('S.fClasse') === '', 'sans accueil organisé : plus rien dans le navigateur après le clic (comme avant), filtre remis à zéro');
  N.E.fermer(); A.E.fermer();

  // ===================================================================
  titre('P126 · Liste des webmails autorisés : au seul propriétaire du document');
  const Pn = await session(js, { installer: true }), Pa = await session(ancienJs, { installer: true });
  const blocPgen = W => W.J('REGLES.filter(b => b.tables.includes(T_PGEN)).map(b => b.regles)');
  const gN = blocPgen(Pn)[0], gA = blocPgen(Pa)[0];
  verifier(gN.length === gA.length + 1 && JSON.stringify(gN.slice(0, gA.length)) === JSON.stringify(gA) && JSON.stringify(gN[gN.length - 1]) === JSON.stringify(['rec.Cle == "webmail_hotes" and user.Access != OWNER', 'C U D']),
    'règle : les lignes d’avant du bloc Parametres_generaux inchangées, une ligne ajoutée « rec.Cle == "webmail_hotes" and user.Access != OWNER » (C U D en rouge)', JSON.stringify(gN[gN.length - 1]));
  verifier(/propriétaire du document/.test(Pn.J('REGLES.find(b => b.tables.includes(T_PGEN)).note')), 'la note du bloc dit que la liste est au propriétaire du document');
  // écritures, règles simulées du banc
  const ecritures = async W => {
    // deux comptes déclarés avec leur profil de départ : les droits (colonnes de formule de Utilisateurs) viennent de Droits_profils
    const U = W.E.db.Utilisateurs, nU = U.id.length; U.id.push(nU + 101, nU + 102); Object.keys(U).filter(k => k !== 'id').forEach(k => U[k].push(null, null));
    U.Email[nU] = 'admin@educagri.fr'; U.Email[nU + 1] = 'secretariat@educagri.fr'; U.Profil[nU] = 'Administrateur'; U.Profil[nU + 1] = 'Secrétariat';
    const ecrire = async (cle, v) => W.I(`paramEcrire(${JSON.stringify(cle)}, ${JSON.stringify(v)}, null).then(() => 'écrit', e => 'refusé : ' + e.message)`);
    const msg = valeurParam(W.E, 'messagerie') || '{}', r = {};
    W.E.activerACL();
    W.E.changerUtilisateur({ email: 'admin@educagri.fr', nom: 'admin', acces: 'editors' });
    r.adminHotes = await ecrire('webmail_hotes', '["webmail.admin.exemple.fr"]'); r.adminMsg = await ecrire('messagerie', msg);
    W.E.changerUtilisateur({ email: 'secretariat@educagri.fr', nom: 'secretariat', acces: 'editors' });
    r.secHotes = await ecrire('webmail_hotes', '["webmail.secretariat.exemple.fr"]'); r.secMsg = await ecrire('messagerie', msg);
    W.E.changerUtilisateur({ email: 'proprietaire@educagri.fr', nom: 'proprietaire', acces: 'owners' });
    r.proprioHotes = await ecrire('webmail_hotes', '["webmail.exemple.fr"]'); r.proprioMsg = await ecrire('messagerie', msg);
    r.valeur = valeurParam(W.E, 'webmail_hotes');
    W.E.desactiverACL(); r.droits = W.E.db.Utilisateurs.Email.map((e, i) => `${e} : journal ${W.E.db.Utilisateurs.Journal[i]}, administration ${W.E.db.Utilisateurs.Administration[i]}`).join(' ; ');
    return r;
  };
  const wA = await ecritures(Pa), wN = await ecritures(Pn);
  verifier(wA.adminHotes === 'écrit' && /^refusé/.test(wN.adminHotes), 'Administrateur non propriétaire (administration et journal en modification) : avant, il écrivait la liste ; après, refusé par Grist', `${wA.adminHotes} → ${wN.adminHotes}`);
  verifier(/^refusé/.test(wA.secHotes) && /^refusé/.test(wN.secHotes), 'Secrétariat (profil de départ) : refusé, avant comme après', `${wN.secHotes} · ${wN.droits}`);
  verifier(wA.proprioHotes === 'écrit' && wN.proprioHotes === 'écrit' && wN.valeur === '["webmail.exemple.fr"]', 'propriétaire du document : la liste est écrite, avant comme après', wN.proprioHotes);
  verifier(['adminMsg', 'secMsg', 'proprioMsg'].every(k => wA[k] === wN[k]) && wN.adminMsg === 'écrit' && wN.proprioMsg === 'écrit' && /^refusé/.test(wN.secMsg),
    'réglage « messagerie » inchangé : écrit par l’Administrateur et le propriétaire, refusé au Secrétariat (journal en lecture), comme avant', ['adminMsg', 'secMsg', 'proprioMsg'].map(k => `${wA[k]}/${wN[k]}`).join(' · '));
  // bloc « Réglages de la messagerie »
  const bloc = async (W, proprietaire) => {
    W.E.activerACL();   // règles simulées : le contenu des règles n'est lu que par le propriétaire
    W.E.changerUtilisateur(proprietaire ? { email: 'proprietaire@educagri.fr', nom: 'proprietaire', acces: 'owners' } : { email: 'admin@educagri.fr', nom: 'admin', acces: 'editors' });
    await W.I('chargerMessagerie()');
    W.I(`S.droits = { ...PROFILS_DEFAUT.Administrateur }; S.profil = 'Administrateur'; S.profilsActifs = true; if ('proprioDocument' in S) S.proprioDocument = null; S.mReglages = true; aller('modifs')`); await sleep(700);
    const t = W.E.d.querySelector('#mail-hotes');
    return { lecture: !!t && t.readOnly, bouton: !!W.E.d.querySelector('#mail-hotes-enregistrer'), texte: W.E.T('#mail-reglages'), autres: !!W.E.d.querySelector('#mail-reglages-enregistrer'), liste: t ? t.value : null };
  };
  const bA = await bloc(Pa, false), bN = await bloc(Pn, false), bP = await bloc(Pn, true);
  verifier(!bA.lecture && bA.bouton, 'avant : un Administrateur non propriétaire pouvait modifier la liste dans le widget', JSON.stringify(bA).slice(0, 200));
  verifier(bN.lecture && !bN.bouton && /Seul le propriétaire du document peut changer cette liste/.test(bN.texte) && bN.autres && bN.liste === 'webmail.exemple.fr',
    'après : Administrateur non propriétaire, liste affichée en lecture, sans bouton, avec la phrase ; les autres réglages de la messagerie restent modifiables', bN.texte.slice(-300));
  verifier(!bP.lecture && bP.bouton && !/Seul le propriétaire/.test(bP.texte), 'après : le propriétaire du document peut modifier la liste', bP.texte.slice(-200));
  // relecture de l'alpha 0.73.13 : propriétaire reconnu comme au module 30 (règles lisibles), y compris dans un document encore sans règle
  // (seule la ligne historique de Grist, sans formule) ; une lecture des règles qui échoue n'est pas gardée pour la session
  const sansRegle = async W => {
    W.E.activerACL(); W.E.changerUtilisateur({ email: 'proprietaire@educagri.fr', nom: 'proprietaire', acces: 'owners' });
    const res = W.E.db._grist_ACLResources, reg = W.E.db._grist_ACLRules;   // règles posées par activerACL, remplacées le temps de l'essai
    W.E.db._grist_ACLResources = { id: [1], tableId: [''], colIds: [''] };
    W.E.db._grist_ACLRules = { id: [1], resource: [1], aclFormula: [''], userAttributes: [''], permissionsText: [''], principals: ['[1]'] };
    W.I(`S.droits = { ...PROFILS_DEFAUT.Administrateur }; S.profil = 'Administrateur'; S.profilsActifs = true; S.proprioDocument = null; S.mReglages = true; aller('modifs')`); await sleep(700);
    const t = W.E.d.querySelector('#mail-hotes'), r = { lecture: !!t && t.readOnly, bouton: !!W.E.d.querySelector('#mail-hotes-enregistrer'), texte: W.E.T('#mail-reglages') };
    r.complet = await W.I('etatRegles().then(e => e.complet)');
    W.E.db._grist_ACLResources = res; W.E.db._grist_ACLRules = reg; return r;
  };
  const sR = await sansRegle(Pn);
  verifier(!sR.lecture && sR.bouton && !/Seul le propriétaire/.test(sR.texte) && sR.complet === false,
    'document encore sans règle (ligne historique seule) : le propriétaire est reconnu et peut modifier la liste (la première reconnaissance, par etatRegles().complet, l’aurait mis en lecture)', `${sR.complet} · ${sR.texte.slice(-200)}`);
  const echec = await Pn.I(`(async () => { S.proprioDocument = null; const f = grist.docApi.fetchTable; grist.docApi.fetchTable = async t => { if (/^_grist_ACL/.test(t)) throw new Error('lecture impossible'); return f(t); };
    const p1 = await lireProprioDocument(), garde = S.proprioDocument; grist.docApi.fetchTable = f; const p2 = await lireProprioDocument(); return JSON.stringify([p1, garde, p2]); })()`);
  verifier(echec === '[false,null,true]', 'lecture des règles en échec : liste en lecture cette fois, rien de gardé, la lecture suivante reconnaît le propriétaire', echec);
  // relecture de l'alpha 0.73.13 : restauration de Parametres_generaux depuis une sauvegarde (Administration › Données et RGPD)
  const restaurer = async (W, compte, table) => {
    W.E.activerACL(); W.E.changerUtilisateur(compte);
    const j = { format: 'gestion-eleves-sauvegarde', version: 'essai', le: '2026-12-08T10:00:00.000Z', tables: { Parametres_generaux: table } };
    W.I(`S.droits = { ...PROFILS_DEFAUT.Administrateur }; S.profil = 'Administrateur'; S.profilsActifs = true; if ('proprioDocument' in S) S.proprioDocument = null;
      S._restauration = verifierSauvegarde(${JSON.stringify(j)}); S.adminOnglet = 'donnees'; aller('admin')`); await sleep(900);
    const c = W.E.d.querySelector('[data-sv-table=Parametres_generaux]'), r = {};
    if (c) { c.checked = true; W.E.d.querySelector('#sv-restaurer').click(); await sleep(150); W.E.d.querySelector('#sv-restaurer').click(); await sleep(2500 + D); }
    r.apercu = !!c; r.etat = W.E.T('#etat'); r.erreur = W.E.erreurAffichee(); W.E.desactiverACL();
    const t = W.E.db.Parametres_generaux; r.lignes = t.id.map((id, i) => [id, t.Cle[i], t.Valeur[i]]);
    r.webmail = r.lignes.filter(l => l[1] === 'webmail_hotes'); return r;
  };
  const ADMIN = { email: 'admin@educagri.fr', nom: 'admin', acces: 'editors' }, PROPRIO = { email: 'proprietaire@educagri.fr', nom: 'proprietaire', acces: 'owners' };
  const sauvegardePG = (W, f) => { const t = JSON.parse(JSON.stringify(W.E.db.Parametres_generaux)); f(t); return t; };
  const avecAncienneListe = W => sauvegardePG(W, t => { t.Valeur[t.Cle.indexOf('webmail_hotes')] = '["webmail.ancien.exemple.fr"]'; });
  const memes = (r, t, sauf) => JSON.stringify(r.lignes.filter(l => l[1] !== sauf).map(l => [l[1], l[2]]).sort()) === JSON.stringify(t.id.map((id, i) => [t.Cle[i], t.Valeur[i]]).filter(l => l[0] !== sauf).sort());
  const ajouterCle = W => { const t = W.E.db.Parametres_generaux; t.id.push(Math.max(...t.id) + 1); Object.keys(t).filter(k => k !== 'id').forEach(k => t[k].push(k === 'Cle' ? 'essai_restauration' : k === 'Valeur' ? 'x' : null)); };
  // avant : l'Administrateur non propriétaire restaurait toute la table, liste comprise (aucune règle sur la liste)
  const svA = avecAncienneListe(Pa); ajouterCle(Pa); const rsA = await restaurer(Pa, ADMIN, svA);
  verifier(rsA.apercu && !rsA.erreur && memes(rsA, svA) && rsA.webmail[0][2] === '["webmail.ancien.exemple.fr"]', 'avant : l’Administrateur non propriétaire restaurait Parametres_generaux, liste des webmails comprise', JSON.stringify(rsA).slice(0, 300));
  // après : il la restaure toujours (plus d'arrêt en route), la liste des webmails reste celle du propriétaire, et le message le dit
  const svN = avecAncienneListe(Pn); ajouterCle(Pn); const rsN = await restaurer(Pn, ADMIN, svN);
  verifier(rsN.apercu && !rsN.erreur && memes(rsN, svN, 'webmail_hotes') && !rsN.lignes.some(l => l[1] === 'essai_restauration') && rsN.webmail.length === 1 && rsN.webmail[0][2] === '["webmail.exemple.fr"]'
    && /liste des webmails autorisés est gardée telle quelle : seul le propriétaire du document la restaure/.test(rsN.etat),
    'après : l’Administrateur non propriétaire restaure Parametres_generaux sans erreur ; seule la liste des webmails est gardée (celle du propriétaire), et le message le dit', `${rsN.erreur} · ${rsN.etat} · ${JSON.stringify(rsN.webmail)}`);
  // sauvegarde sans la liste, dont une ligne porte l'identifiant de la ligne gardée : elle est restaurée sous un identifiant nouveau
  const idWeb = rsN.webmail[0][0];
  const svC = sauvegardePG(Pn, t => { const i = t.Cle.indexOf('webmail_hotes'); t.Cle[i] = 'essai_collision'; t.Valeur[i] = 'y'; });
  const rsC = await restaurer(Pn, ADMIN, svC);
  verifier(!rsC.erreur && rsC.webmail.length === 1 && rsC.webmail[0][0] === idWeb && rsC.webmail[0][2] === '["webmail.exemple.fr"]' && rsC.lignes.some(l => l[1] === 'essai_collision' && l[0] !== idWeb) && memes(rsC, svC, 'webmail_hotes'),
    'sauvegarde sans la liste, ligne au même identifiant : liste gardée à sa place, l’autre ligne restaurée sous un identifiant nouveau', `${rsC.erreur} · ${JSON.stringify(rsC.lignes).slice(0, 300)}`);
  // propriétaire : toute la table, liste comprise, comme avant
  const svP = avecAncienneListe(Pn); ajouterCle(Pn); const rsP = await restaurer(Pn, PROPRIO, svP);
  verifier(!rsP.erreur && memes(rsP, svP) && rsP.webmail[0][2] === '["webmail.ancien.exemple.fr"]' && !/gardée telle quelle/.test(rsP.etat) && JSON.stringify(rsP.lignes.map(l => l[0]).sort((a, b) => a - b)) === JSON.stringify([...svP.id].sort((a, b) => a - b)),
    'propriétaire du document : toute la table est restaurée, liste des webmails comprise, avec ses identifiants, comme avant', `${rsP.erreur} · ${rsP.etat}`);
  Pn.E.desactiverACL(); Pa.E.desactiverACL();
  Pn.E.changerUtilisateur({ email: 'proprietaire@educagri.fr', nom: 'proprietaire', acces: 'owners' }); Pa.E.changerUtilisateur({ email: 'proprietaire@educagri.fr', nom: 'proprietaire', acces: 'owners' });

  // ===================================================================
  titre('P66 · Nombre maximal d’options : pas de limite au départ, réglage enregistré respecté');
  const options = async W => {
    const r = { max: W.J('optionsMax()'), note: W.J('noteOptionsMax()') };
    const id = W.J('S.eleves.find(e => estInscrit(e) && !OPTIONS.some(([k]) => String(e[COL.options] || "").includes(k))).id');
    W.E.ouvrir('eleves'); await sleep(200); W.I(`ouvrirFiche(${id}); S.onglet = 'vie'; S.edition = false; afficherFiche()`); await sleep(300);
    [...W.E.d.querySelectorAll('[data-opt-fiche]')].slice(0, 3).forEach(c => { c.checked = true; c.dispatchEvent(new W.E.w.Event('change', { bubbles: true })); });
    r.noteTrois = W.E.T('#vie-options-note'); const e0 = W.E.appels.applyUserActions; W.I('erreur("")');
    await W.clic('#vie-enregistrer', D); r.ecrit = W.E.appels.applyUserActions > e0; r.erreur = W.E.erreurAffichee();
    return r;
  };
  const oA = await options(Pa), oN = await options(Pn);
  verifier(oA.max === 2 && /deux au maximum/.test(oA.noteTrois) && !oA.ecrit, 'avant, document sans réglage : deux options au maximum, la troisième bloque l’enregistrement', JSON.stringify(oA));
  verifier(oN.max === 0 && oN.note === '' && !/maximum/.test(oN.noteTrois) && oN.ecrit && !oN.erreur, 'après, document sans réglage : aucune limite (0), trois options s’enregistrent', JSON.stringify(oN));
  // réglage de 2 enregistré par l'établissement (Parametres_generaux, fiche « etablissement »), relu par une nouvelle session
  await Pn.I('ecrireEtab({ optionsMax: 2 })'); await sleep(D);
  const et = JSON.parse(valeurParam(Pn.E, 'etablissement') || '{}');
  const R = await session(js, { db: JSON.parse(JSON.stringify(Pn.E.db)) });
  const oR = await options(R); R.E.fermer();
  verifier(et.optionsMax === 2 && oR.max === 2 && oR.note === 'Deux options au maximum.' && /3 options cochées : deux au maximum/.test(oR.noteTrois) && !oR.ecrit,
    'réglage de 2 enregistré : respecté (mention, alerte, enregistrement bloqué), comme avant', JSON.stringify(oR));

  // ===================================================================
  titre('P82 · Import FREGATA : plus de copie dans la corbeille, plus d’annulation');
  const importer = async (W, buf, nom) => {
    W.E.ouvrir('fregata'); await sleep(300);
    const r = { noteAvant: W.E.T('.import-zone'), definitif: W.E.T('#f-definitif'), note: W.E.T('.import-zone > span.note'), corb0: (W.E.db.Corbeille || { id: [] }).id.length, ann0: W.J('S.annulations.length'), ecrits0: W.E.ecrits.length };
    W.deposer('#f-fichier', fichier(buf, nom)); await sleep(2500 + D);
    const F = W.E.db.Fregata_import || { id: [] };
    r.corb = (W.E.db.Corbeille || { id: [] }).id.length - r.corb0; r.ann = W.J('S.annulations.length') - r.ann0; r.annLib = W.J('S.annulations.map(a => a.libelle)');
    r.ecrits = W.E.ecrits.slice(r.ecrits0); r.etat = W.E.T('#etat'); r.n = F.id.length; r.erreur = W.E.erreurAffichee();
    r.contenu = JSON.stringify(Object.keys(F).filter(k => !['id', 'Importe_le', 'manualSort'].includes(k)).sort().map(k => [k, F[k]]));
    r.colonnes = Object.keys(F).sort().join(); r.bouton = W.E.T('#menu-annuler, #barre-annuler');
    return r;
  };
  const brut = fs.readFileSync(FREGATA), lignes = brut.toString('utf16le').split(/\r?\n/).filter(l => l.trim());
  const sansUne = Buffer.from(lignes.slice(0, -1).join('\r\n'), 'utf16le');
  const avecColonne = Buffer.from(lignes.map((l, i) => `${l};${i ? 'valeur essai' : 'Colonne essai'}`).join('\r\n'), 'utf16le');
  const i1A = await importer(Pa, brut, 'Apprenants.csv'), i1N = await importer(Pn, brut, 'Apprenants.csv');
  // relecture de l'alpha 0.73.13 : le message de fin d'import rappelle que « ↶ Annuler » ne le défait pas (le reste du message est celui d'avant)
  const RAPPEL_ANNULER = ' · « ↶ Annuler » ne défait pas un import', sansRappel = e => (e.endsWith(RAPPEL_ANNULER) ? e.slice(0, -RAPPEL_ANNULER.length) : null);
  verifier(i1A.contenu === i1N.contenu && i1A.n === i1N.n && i1N.n > 20 && i1A.etat === sansRappel(i1N.etat) && i1A.corb === 0 && i1N.corb === 0,
    `premier import (table créée) : même contenu, même message, suivi du rappel « ↶ Annuler » ne défait pas un import (« ${i1N.etat} »)`, `${i1A.etat} / ${i1N.etat}`);
  verifier(i1A.definitif === '' && i1N.definitif === 'Avant d’importer : Cet import ne pourra pas être annulé : en cas d’erreur, réimporte le bon fichier.',
    'avant le premier import, la page dit déjà, sur sa propre ligne, que l’import ne pourra pas être annulé', i1N.definitif);
  const i2A = await importer(Pa, sansUne, 'Apprenants_2.csv'), i2N = await importer(Pn, sansUne, 'Apprenants_2.csv');
  verifier(!/annulé/.test(i2A.noteAvant) && i2N.definitif === 'Avant d’importer : L’ancien import sera remplacé et cet import ne pourra pas être annulé : en cas d’erreur, réimporte le bon fichier.'
    && /^Dernier import/.test(i2N.note) && !/annulé/.test(i2N.note),
    'avant l’import, la page le dit sur sa propre ligne, à part de la note du dernier import : « L’ancien import sera remplacé et cet import ne pourra pas être annulé : en cas d’erreur, réimporte le bon fichier. »', i2N.noteAvant);
  verifier(i2A.corb === i1A.n && i2N.corb === 0, `second import : avant, ${i2A.corb} lignes copiées dans la corbeille ; après, aucune`, `${i2A.corb} / ${i2N.corb}`);
  verifier(i2A.ann === 1 && /import FREGATA/.test(i2A.annLib.slice(-1)[0] || '') && i2N.ann === 0 && !i2N.annLib.some(l => /FREGATA/.test(l)), 'avant, « ↶ Annuler » proposait l’import ; après, aucune annulation proposée pour un import', `${i2A.annLib.slice(-1)} / ${JSON.stringify(i2N.annLib)}`);
  verifier(i2A.contenu === i2N.contenu && i2A.n === i2N.n && i2A.etat === sansRappel(i2N.etat) && !i2N.erreur, `second import : même contenu, même message suivi du même rappel (« ${i2N.etat} »)`);
  verifier(JSON.stringify(i2A.ecrits.filter(e => !/Corbeille/.test(e))) === JSON.stringify(i2N.ecrits) && i2N.ecrits.join() === 'Remove Fregata_import,Add Fregata_import',
    'écritures : les mêmes, sans la copie dans la corbeille', `${i2A.ecrits.join()} / ${i2N.ecrits.join()}`);
  const i3A = await importer(Pa, avecColonne, 'Apprenants_3.csv'), i3N = await importer(Pn, avecColonne, 'Apprenants_3.csv');
  verifier(i3N.ecrits[0] === 'AddColumn Fregata_import' && i3A.colonnes === i3N.colonnes && /Colonne_essai|colonne_essai/i.test(i3N.colonnes) && i3A.contenu === i3N.contenu && i3N.corb === 0 && i3N.ann === 0,
    'colonne nouvelle : toujours ajoutée d’abord, à part ; même contenu qu’avant ; ni corbeille ni annulation', `${i3N.ecrits.join()} · ${i3N.colonnes.slice(0, 200)}`);
  // contrôles du fichier inchangés : fichier trop court (confirmation), fichier qui n'est pas un export FREGATA
  const court = Buffer.from(lignes.slice(0, 5).join('\r\n'), 'utf16le');
  const controle = async W => { const r = await importer(W, court, 'Court.csv'); const zone = [...W.E.d.querySelectorAll('.import-zone')].map(z => z.textContent).find(t => /ne contient que/.test(t)) || '';
    W.I('S.fregAttente = null'); const r2 = await importer(W, Buffer.from('a;b\r\n1;2', 'utf16le'), 'Autre.csv'); return { n: r.n, zone, ecrits: r.ecrits.length, erreur: r2.erreur, ecrits2: r2.ecrits.length }; };
  const cA = await controle(Pa), cN = await controle(Pn);
  verifier(cA.ecrits === 0 && cN.ecrits === 0 && cA.n === cN.n && /qui ira dans la corbeille/.test(cA.zone) && !/corbeille/.test(cN.zone) && /ne pourra pas être annulé/.test(cN.zone),
    'fichier trop court : même confirmation demandée, rien n’est écrit ; elle dit maintenant que l’import ne pourra pas être annulé (plus de « corbeille »)', cN.zone.slice(0, 300));
  verifier(cA.erreur === cN.erreur && /ne ressemble pas à un export/.test(cN.erreur) && cN.ecrits2 === 0, 'fichier qui n’est pas un export FREGATA : même refus, rien n’est écrit', cN.erreur);
  verifier(/réimporte le bon fichier/.test(Pn.J('FAQ.secretariat[2].find(q => q[2] === "sec01")[1]')), 'aide (sec01) : l’import ne s’annule pas, on réimporte le bon fichier');
  Pn.E.fermer(); Pa.E.fermer();
  }

  if (etape('coherence')) await coherence(ancienJs);

  console.log(`\n=== ${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
