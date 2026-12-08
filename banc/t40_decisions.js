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
  if (installer) { E.ouvrir('admin'); await sleep(200); await clic('#adm-installer', 1800); I('clearInterval(S._minuteurNotes)'); }
  return { E, I, J, clic, deposer };
}
const valeurParam = (E, cle) => { const t = E.db.Parametres_generaux; const i = t ? t.Cle.indexOf(cle) : -1; return i < 0 ? null : t.Valeur[i]; };

(async () => {
  let ancienJs = null;
  if (process.env.REF_07312) { try { ancienJs = fs.readFileSync(process.env.REF_07312, 'utf8'); } catch (e) { /* chemin illisible */ } }
  else { try { ancienJs = execFileSync('git', ['show', '62bb5ea:dist/widget_eleves_JS.js'], { cwd: RACINE, maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }).toString('utf8'); } catch (e) { /* dépôt sans historique */ } }
  verifier(!!ancienJs && /alpha 0\.73\.12\b/.test(ancienJs), `référence lisible : dist/widget_eleves_JS.js de l’alpha 0.73.12 publiée (${process.env.REF_07312 ? `REF_07312 = ${process.env.REF_07312}` : 'git show 62bb5ea'})`,
    'ce test a besoin de l’historique git du dépôt (commit 62bb5ea) ; dans une copie sans historique, donner une copie de ce fichier par REF_07312=<chemin>');
  if (!ancienJs) { console.log(`\n=== ${ok} vérifications réussies, ${ko} en échec`); process.exit(1); }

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
    W.I(`S.droits = { ...PROFILS_DEFAUT.Administrateur }; S.profil = 'Administrateur'; S.profilsActifs = true; if ('proprioDocument' in S) S.proprioDocument = undefined; S.mReglages = true; aller('modifs')`); await sleep(700);
    const t = W.E.d.querySelector('#mail-hotes');
    return { lecture: !!t && t.readOnly, bouton: !!W.E.d.querySelector('#mail-hotes-enregistrer'), texte: W.E.T('#mail-reglages'), autres: !!W.E.d.querySelector('#mail-reglages-enregistrer'), liste: t ? t.value : null };
  };
  const bA = await bloc(Pa, false), bN = await bloc(Pn, false), bP = await bloc(Pn, true);
  verifier(!bA.lecture && bA.bouton, 'avant : un Administrateur non propriétaire pouvait modifier la liste dans le widget', JSON.stringify(bA).slice(0, 200));
  verifier(bN.lecture && !bN.bouton && /Seul le propriétaire du document peut changer cette liste/.test(bN.texte) && bN.autres && bN.liste === 'webmail.exemple.fr',
    'après : Administrateur non propriétaire, liste affichée en lecture, sans bouton, avec la phrase ; les autres réglages de la messagerie restent modifiables', bN.texte.slice(-300));
  verifier(!bP.lecture && bP.bouton && !/Seul le propriétaire/.test(bP.texte), 'après : le propriétaire du document peut modifier la liste', bP.texte.slice(-200));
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
    const r = { noteAvant: W.E.T('.import-zone .note'), corb0: (W.E.db.Corbeille || { id: [] }).id.length, ann0: W.J('S.annulations.length'), ecrits0: W.E.ecrits.length };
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
  verifier(i1A.contenu === i1N.contenu && i1A.n === i1N.n && i1N.n > 20 && i1A.etat === i1N.etat && i1A.corb === 0 && i1N.corb === 0, `premier import (table créée) : même contenu, même message (« ${i1N.etat} »)`, `${i1A.etat} / ${i1N.etat}`);
  const i2A = await importer(Pa, sansUne, 'Apprenants_2.csv'), i2N = await importer(Pn, sansUne, 'Apprenants_2.csv');
  verifier(!/annulé/.test(i2A.noteAvant) && /L’ancien import sera remplacé et cet import ne pourra pas être annulé : en cas d’erreur, réimporte le bon fichier\./.test(i2N.noteAvant),
    'avant l’import, la page le dit : « L’ancien import sera remplacé et cet import ne pourra pas être annulé : en cas d’erreur, réimporte le bon fichier. »', i2N.noteAvant);
  verifier(i2A.corb === i1A.n && i2N.corb === 0, `second import : avant, ${i2A.corb} lignes copiées dans la corbeille ; après, aucune`, `${i2A.corb} / ${i2N.corb}`);
  verifier(i2A.ann === 1 && /import FREGATA/.test(i2A.annLib.slice(-1)[0] || '') && i2N.ann === 0 && !i2N.annLib.some(l => /FREGATA/.test(l)), 'avant, « ↶ Annuler » proposait l’import ; après, aucune annulation proposée pour un import', `${i2A.annLib.slice(-1)} / ${JSON.stringify(i2N.annLib)}`);
  verifier(i2A.contenu === i2N.contenu && i2A.n === i2N.n && i2A.etat === i2N.etat && !i2N.erreur, `second import : même contenu, même message (« ${i2N.etat} »)`);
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

  console.log(`\n=== ${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
