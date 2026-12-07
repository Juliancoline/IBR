// Banc alpha 0.73.12, groupe « Remarques du propriétaire » (propositions P130 à P141 de docs/PROPOSITIONS.md, parties 6 et 7).
// Étape « accueil » : P130 et P134, faites ensemble (même page).
// P130 · Bas de l'accueil et de chaque espace présenté comme le menu : un titre de section (« Outils et aide ») et des cartes (mêmes cartes que les
//   tuiles), écrites seulement si elles servent au profil : pour chacun des huit profils de départ, ni carte vide, ni trou ; une colonne sur
//   petit écran (feuille de style) ; les anciens identifiants (lien-acces, lien-corbeille, lien-filtres, data-visite-lancer) sont gardés.
// P134 · « Organiser l'accueil » : sans réglage, chaque espace garde exactement les tuiles de l'alpha 0.73.11 publiée (888a698), dans le même
//   ordre ; réglage d'un profil (Parametres_generaux, clé « accueil_profils », écrit par l'administration seule : règles simulées du banc) ;
//   préférence de la personne par-dessus (filtres mémorisés), et retour au réglage du profil ; tuile masquée : absente de l'accueil, trouvée par
//   la recherche, page toujours ouverte, aucun chiffre calculé ; tuile inconnue ou d'un autre espace ignorée ; tuile nouvelle à la fin de sa
//   section ; aucun droit ajouté ; boutons ↑ ↓ (clavier, tactile) et glisser-déposer limité à la section ; consultation seule ; visite guidée
//   (étape d'une grille masquée sautée) ; textes saisis (noms de profils) échappés.
// Étape « aide » : P132 et P133.
// P132 · Questions de l'aide réglées par l'administration (Parametres_generaux, clé « aide_questions », réservée à l'administration par la règle
//   existante) : sans réglage, chaque chapitre s'écrit exactement comme avant ; question modifiée, masquée, ajoutée, retour au texte d'origine ;
//   texte saisi échappé (« <img src=x onerror=…> ») ; une question non modifiée suit une correction du texte d'origine, une question modifiée
//   garde le texte de l'établissement et l'administration voit que le texte d'origine a changé ; chapitre « Notre établissement » (P74) repris ;
//   réglage relu nettoyé, taille bornée ; seule l'administration écrit (règles simulées du banc).
// P133 · Étape « Installer OTP » des premiers pas, avant les dossiers et la reconnaissance des élèves : validée seule quand la table des dossiers
//   existe et contient des dossiers, pas quand elle est vide ou absente ; adresses « à vérifier dans la documentation d'OTP », sans lien ; aucun
//   champ pour une clé ou un jeton ; la même procédure dans l'aide (chapitre « Mise en place »).
// Étape « tableaux » : P137.
// P137 · Tableaux de travail : ligne de total réglable par colonne (somme, moyenne, cases remplies, nombre de « oui »), sous-totaux par classe,
//   colonnes calculées (somme ou différence de deux colonnes « Nombre », choisies dans des listes). Sans réglage, tableau affiché et exports CSV,
//   Excel et PDF identiques à l'alpha 0.73.11 ; chaque sorte de total sur des valeurs connues ; totaux qui suivent le filtre et le disent ; mêmes
//   totaux dans les trois exports ; cellule de total CSV passée par celluleCSV ; information protégée sans total ; aucune formule.
// Étape « défauts » : P138 à P141 (défauts d'enregistrement), chaque cas du constat rejoué, à deux sessions quand il le faut ; les cas qui se
//   reproduisent à coup sûr (P138, P139, P140) le sont aussi sur l'alpha 0.73.11 publiée, pour montrer que le banc voit le défaut.
// P138 · Six recherches (autorisations, cahiers, options, publipostage, dossier scolaire, examens) : frappe puis accueil ouvert en moins de 140 ms,
//   l'accueil reste affiché ; la recherche marche toujours, y compris dans une page ouverte sur un onglet (examens).
// P139 · Dossier scolaire lu avant d'écrire au premier enregistrement de la session et pour un compte non reconnu : aucune ligne en double
//   (pièce, ligne des dates limites) ; la lecture sert d'état d'avant à « ↶ Annuler ».
// P140 · « ↶ Annuler » une création : ligne complétée depuis par une autre personne (contenu, ou Modifie_par seul) : refus avec le message, ligne
//   intacte ; ligne inchangée : supprimée comme avant ; dates limites d'examen : seule la date posée est retirée, refus si elle a changé.
// P141 · Saisies coup sur coup (réponses de Grist retardées) : chambre puis remarque, deux nuits de week-end, double clic sur une pièce et sur une
//   dispense d'EPS : une ligne, les deux saisies gardées ; une saisie refusée ne bloque pas la suivante.
// Étape « reprise » (après les deux relectures du groupe) : P141, file bornée (une demande sans réponse ne bloque plus la table) et page quittée
//   pendant l'attente non redessinée ; P137, tableau avec sous-totaux non triable, Excel sans filtre automatique sur la feuille à sous-totaux ;
//   P140, écriture sans annulation de la même personne (date de saisie d'un tableau) et colonne de formule de l'établissement qui ne bloquent plus
//   l'annulation ; textes (accords, bouton « Revenir au réglage du profil », recherche absente, numéros des questions, OTP, éditeur de totaux).
// Ce contrôle a besoin de l'historique git (git show 888a698) ; dans une copie sans historique, REF_07311 peut donner le chemin d'une copie de
// dist/widget_eleves_JS.js de l'alpha 0.73.11 ; sans référence lisible, la comparaison échoue (elle n'est jamais sautée).
'use strict';
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const { creer, sleep } = require('./banc.js');
const { js, html } = require('./fichiers.js');
const { dbFormulaireB, SOURCE_B } = require('./formulaire_b.js');
const RACINE = path.join(__dirname, '..');
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 600) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const PROFILS = ['Administrateur', 'Infirmier', 'CPE', 'Direction', 'Intendance', 'Vie scolaire', 'Secrétariat', 'Enseignant'];

async function widget(code) {
  const E = creer({ js: code, html }); await E.demarrer(); await sleep(700);
  const I = s => E.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`) ?? 'null');
  // profil posé en mémoire (droits de départ, ou droits donnés), comme après chargerProfil
  const profil = (nom, droits = null) => I(`(() => { S.profilsActifs = true; S.profil = ${JSON.stringify(nom)}; S.droits = ${droits ? JSON.stringify(droits) : `{ ...PROFILS_DEFAUT[${JSON.stringify(nom)}] }`};
    S.droitsProfils = Object.entries(PROFILS_DEFAUT).map(([Profil, d]) => ({ Profil, ...d })); if (typeof oublierChiffres === 'function') oublierChiffres(); })()`);
  const accueil = async (svc = null) => { I(`S.service = ${JSON.stringify(svc)}; if ('accOrganiser' in S) S.accOrganiser = null; S.gardeQuitter = null; aller('menu')`); await sleep(120); };
  // tuiles affichées : leur clé (TUILES), retrouvée par la page et l'onglet qu'elles ouvrent
  const tuiles = () => I(`JSON.stringify([...document.querySelectorAll('#vue .tuiles .tuile')].map(b => Object.keys(TUILES).find(k => pageTuile(k) === b.dataset.aller && (TUILES[k][4] || '') === (b.dataset.exaOnglet || b.dataset.infOnglet || ''))))`);
  const detail = () => I(`JSON.stringify([...document.querySelectorAll('#vue .tuiles .tuile')].map(b => [b.dataset.aller, b.dataset.exaOnglet || b.dataset.infOnglet || '', b.querySelector('strong').textContent, b.querySelector('span').textContent]))`);
  const clic = async (sel, t = 150) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
  return { E, I, J, profil, accueil, tuiles, detail, clic };
}
const valeurParam = (W, cle) => { const t = W.E.db.Parametres_generaux; const i = t ? t.Cle.indexOf(cle) : -1; return i < 0 ? null : t.Valeur[i]; };
const ligneOrg = (W, k) => W.E.d.querySelector(`#vue .org-tuile[data-org-k="${k}"]`);
const ordreOrg = (W, s) => [...W.E.d.querySelectorAll(`#vue .org-tuile[data-org-s="${s}"]`)].map(li => li.dataset.orgK);

(async () => {
  // ===================================================================
  titre('P134 · Sans réglage : les tuiles de chaque espace sont celles de l’alpha 0.73.11, dans le même ordre');
  let ancienJs = null;
  if (process.env.REF_07311) { try { ancienJs = fs.readFileSync(process.env.REF_07311, 'utf8'); } catch (e) { /* chemin illisible */ } }
  else { try { ancienJs = execFileSync('git', ['show', '888a698:dist/widget_eleves_JS.js'], { cwd: RACINE, maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }).toString('utf8'); } catch (e) { /* dépôt sans historique */ } }
  verifier(!!ancienJs && /alpha 0\.73\.11\b/.test(ancienJs), `référence lisible : dist/widget_eleves_JS.js de l’alpha 0.73.11 publiée (${process.env.REF_07311 ? `REF_07311 = ${process.env.REF_07311}` : 'git show 888a698'})`,
    'ce test a besoin de l’historique git du dépôt (commit 888a698) ; dans une copie sans historique, donner une copie de ce fichier par REF_07311=<chemin>');
  const W = await widget(js), V = ancienJs ? await widget(ancienJs) : null;
  const ecarts = [];
  for (const p of [null, ...PROFILS]) {
    for (const X of [W, V].filter(Boolean)) { if (p) X.profil(p); }
    const services = W.J('servicesVisibles().map(s => s.id)');
    for (const s of services) {
      await W.accueil(s); if (V) await V.accueil(s);
      const a = W.detail(), b = V ? V.detail() : null;
      if (a !== b) ecarts.push(`${p || 'propriétaire'} · ${s} : ${a} ≠ ${b}`);
    }
    await W.accueil(); if (V) await V.accueil();
    // description des entrées des services (celles des espaces généraux et de l'administration portent un chiffre qui dépend du préchargement)
    const puces = X => X.I(`JSON.stringify([...document.querySelectorAll('.espace-puce')].filter(b => SERVICES_DEF.some(s => s[0] === b.dataset.espace)).map(b => [b.dataset.espace, b.title]))`);
    if (V && puces(W) !== puces(V)) ecarts.push(`${p || 'propriétaire'} · puces : ${puces(W)} ≠ ${puces(V)}`);
  }
  verifier(V && !ecarts.length, 'propriétaire et huit profils de départ : chaque espace a les mêmes tuiles (page, onglet, titre, description), dans le même ordre, et les entrées de l’accueil la même description', ecarts.slice(0, 3).join(' | '));
  if (V) V.E.fermer();

  // ===================================================================
  titre('P130 · Bas de l’accueil et des espaces : un titre de section, des cartes, sans trou, pour chaque profil de départ');
  const trous = [];
  for (const p of [null, ...PROFILS]) {
    if (p) W.profil(p); else W.I('S.profilsActifs = false; S.profil = null; S.droits = null');
    for (const s of [null, ...W.J('servicesVisibles().map(s => s.id)')]) {
      await W.accueil(s);
      const r = W.J(`(() => { const sec = document.querySelector('#vue .pied-menu .outils-accueil'), g = sec && sec.querySelector('.cartes-outils');
        const cartes = g ? [...g.children] : [];
        return { h2: !!sec && !!sec.querySelector('h2.menu-section') && sec.querySelector('h2').textContent === 'Outils et aide', n: cartes.length,
          vides: cartes.filter(c => !c.matches('a.carte-outil[href="#"]') || !c.querySelector('strong') || !c.querySelector('strong').textContent.trim() || !c.querySelector('span').textContent.trim() || c.hidden).length,
          ids: ['#lien-aide', '#lien-acces', '#lien-corbeille', '#lien-filtres'].every(x => !!g.querySelector(x)),
          videsPied: [...document.querySelectorAll('#vue .pied-menu p, #vue .pied-menu section')].filter(x => !x.textContent.trim()).length,
          anciens: !!document.querySelector('#vue .liens-pied') || !document.querySelector('#vue .cartes-outils a#lien-acces'), grilleVide: [...document.querySelectorAll('#vue .tuiles')].filter(x => !x.children.length).length }; })()`);
      if (!r.h2 || r.n < 4 || r.vides || !r.ids || r.videsPied || r.anciens || r.grilleVide) trous.push(`${p || 'propriétaire'} · ${s || 'accueil'} : ${JSON.stringify(r)}`);
    }
  }
  verifier(!trous.length, 'chaque accueil et chaque espace, pour chaque profil : « Outils et aide », de 4 à 6 cartes (liens, comme avant) toutes remplies (Aide, Mon accès, Corbeille, Effacer mes filtres, plus Visite guidée et Organiser quand ils servent), aucun paragraphe vide', trous.slice(0, 3).join(' | '));
  W.profil('Enseignant'); await W.accueil();
  verifier(!W.E.d.querySelector('#lien-organiser') && W.E.d.querySelectorAll('.cartes-outils > *').length >= 4, 'enseignant (aucun service) : pas de carte « Organiser l’accueil », aucune place vide à sa place');
  const css = fs.readFileSync(path.join(RACINE, 'src', 'widget.html'), 'utf8');
  verifier(/\.cartes-outils \{ display: grid; grid-template-columns: repeat\(auto-fill, minmax\(\d+px, 1fr\)\)/.test(css) && /@media \(max-width: 560px\) \{ \.cartes-outils \{ grid-template-columns: 1fr; \}/.test(css),
    'grille de cartes qui se referme d’elle-même ; une seule colonne sur petit écran (560 px et moins)');
  W.profil('Administrateur'); await W.accueil('intendance');
  verifier(!!W.E.d.querySelector('.pied-espace [data-visite-lancer="intendance"]') && !!W.E.d.querySelector('.pied-espace #menu-annuler[hidden]'), 'espace : carte « Visite guidée » dans le pied (comme le lien d’avant) ; « ↶ Annuler la dernière action » toujours là, caché tant qu’il n’y a rien à annuler');
  await W.clic('#lien-aide', 250);
  verifier(W.E.S.page === 'aide' && W.J('S.aideService') === 'intendance', 'carte « Aide » d’un espace : ouvre l’aide sur la rubrique de l’espace (comme le bouton « ? » de la barre)');

  // ===================================================================
  titre('P134 · Réglage d’un profil, posé par l’administration');
  W.profil('Administrateur'); await W.accueil('secretariat');
  const origine = W.J('servicesVisibles().find(s => s.id === "secretariat").tuiles');
  await W.clic('#lien-organiser', 200);
  verifier(W.J('!!S.accOrganiser') && /Organiser l’espace Secrétariat/.test(W.E.T('#vue h1')) && JSON.stringify(ordreOrg(W, 'secretariat')) === JSON.stringify(origine) && !W.E.d.querySelector('.org-tuile[data-org-s="intendance"]'),
    'depuis l’espace Secrétariat, « Organiser cet espace » ouvre ses tuiles seules, dans l’ordre d’origine', ordreOrg(W, 'secretariat').join(','));
  const sel = W.E.d.querySelector('#org-niveau');
  verifier(!!sel && [...sel.options].map(o => o.value).join('|') === ['', ...PROFILS].join('|'), 'administration : choix « mon accueil » ou l’accueil de chaque profil', sel && [...sel.options].map(o => o.value).join('|'));
  sel.value = 'Secrétariat'; W.E.ev(sel, 'change'); await sleep(250);
  verifier(W.J('S.accOrganiser.profil') === 'Secrétariat' && /toutes les personnes du profil « Secrétariat »/.test(W.E.T('#vue')), 'profil « Secrétariat » choisi : le réglage vaut pour toutes les personnes du profil');
  // publipostage en premier (↑ jusqu'en haut), conseil de discipline masqué
  for (let i = 0; i < 10 && ordreOrg(W, 'secretariat')[0] !== 'publipostage'; i++) await W.clic(ligneOrg(W, 'publipostage').querySelector('[data-org-haut]'), 60);
  await W.clic(ligneOrg(W, 'discipline').querySelector('[data-org-masquer]'), 80);
  verifier(ordreOrg(W, 'secretariat')[0] === 'publipostage' && ligneOrg(W, 'discipline').classList.contains('masquee') && !W.E.d.querySelector('#org-enregistrer').disabled && ligneOrg(W, 'discipline').querySelector('[data-org-masquer]').textContent === 'Afficher',
    'brouillon : publipostage en premier, conseil de discipline masqué ; « Enregistrer » devient actif');
  await W.clic('#org-enregistrer', 500);
  const v1 = JSON.parse(valeurParam(W, 'accueil_profils') || 'null');
  verifier(v1 && Object.keys(v1).join() === 'Secrétariat' && v1['Secrétariat'].secretariat.ordre[0] === 'publipostage' && v1['Secrétariat'].secretariat.masquees.join() === 'discipline' && W.J('TABLE_PARAM.accueil_profils') === 'Parametres_generaux',
    'enregistré dans Parametres_generaux, clé « accueil_profils » (aucune table ni colonne ajoutée) : { Secrétariat : { secretariat : { ordre, masquees } } }', valeurParam(W, 'accueil_profils'));
  verifier(/Accueil du profil « Secrétariat » enregistré/.test(W.E.T('#etat')) && W.J('S.accOrganiser.modifie') === false, 'message clair ; le brouillon repart du réglage enregistré');
  await W.clic('#org-fermer', 150);
  verifier(!W.J('S.accOrganiser') && W.tuiles() === JSON.stringify(origine), 'l’administration (autre profil) garde l’ordre d’origine', W.tuiles());
  W.profil('Secrétariat'); await W.accueil('secretariat');
  const regleProfil = W.tuiles();
  verifier(JSON.parse(regleProfil)[0] === 'publipostage' && !JSON.parse(regleProfil).includes('discipline') && !W.E.d.querySelector('#vue .tuile[data-aller="discipline"]'),
    'une personne du profil Secrétariat : publipostage en premier, conseil de discipline absent de l’accueil', regleProfil);
  verifier(/1 tuile masquée sur ton accueil/.test(W.E.T('.tuiles-masquees')) && W.E.d.querySelector('.tuiles-masquees [data-org-ouvrir]'), 'l’espace signale la tuile masquée, avec « Organiser cet espace »');
  await W.accueil();
  verifier(/Publipostage, .*Modèles/.test(W.I('document.querySelector(\'.espace-puce[data-espace="secretariat"]\').title')) && !/Conseil de discipline/.test(W.I('document.querySelector(\'.espace-puce[data-espace="secretariat"]\').title')),
    'la description de l’espace (accueil) suit le même ordre, sans la tuile masquée');

  // ===================================================================
  titre('P134 · Tuile masquée : pas de chiffre, page ouverte, trouvée par la recherche');
  W.I('window.__nDisc = 0; window.__fDisc = TUILES.discipline[3]; TUILES.discipline[3] = () => { window.__nDisc++; return window.__fDisc(); }');
  await W.accueil('secretariat'); await W.accueil();
  verifier(W.J('window.__nDisc') === 0, 'accueil et espace Secrétariat affichés : le chiffre du conseil de discipline n’est pas calculé');
  W.I('TUILES.discipline[3] = window.__fDisc');
  const q = W.E.d.querySelector('#acc-q'); q.value = 'discipline'; W.E.ev(q, 'input'); await sleep(150);
  const trouvee = W.E.d.querySelector('#acc-res [data-acc-tuile="discipline"]');
  verifier(!!trouvee && /Conseil de discipline/.test(trouvee.textContent) && /Masquée sur ton accueil/.test(W.E.T('#acc-res')), 'la recherche de l’accueil trouve la page masquée (« discipline »)', W.E.T('#acc-res'));
  await W.clic(trouvee, 300);
  verifier(W.E.S.page === 'discipline', 'un clic sur le résultat ouvre la page du conseil de discipline');
  W.I("S.accQ = ''"); W.E.ouvrir('discipline'); await sleep(250);
  verifier(W.E.S.page === 'discipline' && W.J('peutVoir("discipline")'), 'la page reste ouverte par la navigation : masquer n’est pas interdire');
  await W.accueil(); const q2 = W.E.d.querySelector('#acc-q'); q2.value = 'publipostage'; W.E.ev(q2, 'input'); await sleep(120);
  verifier(!W.E.d.querySelector('#acc-res [data-acc-tuile]'), 'une tuile affichée n’est pas proposée par la recherche (rien de changé sans tuile masquée)');
  W.I("S.accQ = ''"); await W.accueil();
  // une tuile coûteuse (chiffre gardé, CHIFFRES_GARDES) masquée : rien n'est calculé ni gardé pour elle
  W.I('S.accueilPerso = { secretariat: { ordre: [], masquees: ["dossier"] } }; oublierChiffres(); window.__nDos = 0; window.__fDos = TUILES.dossier[3]; TUILES.dossier[3] = () => { window.__nDos++; return window.__fDos(); }');
  await W.accueil('secretariat');
  verifier(W.J('window.__nDos') === 0 && W.J('chiffresGardes().has("dossier")') === false && !W.E.d.querySelector('#vue .tuile[data-aller="dossier"]'), 'dossier scolaire masqué (chiffre gardé, CHIFFRES_GARDES) : ni calculé ni gardé');
  W.I('TUILES.dossier[3] = window.__fDos; S.accueilPerso = null; oublierChiffres()');

  // ===================================================================
  titre('P134 · Préférence de la personne, par-dessus le réglage du profil');
  await W.accueil('secretariat'); await W.clic('#lien-organiser', 200);
  verifier(!W.E.d.querySelector('#org-niveau') && /Seule l’administration peut régler l’accueil de tout un profil/.test(W.E.T('#vue')) && /Réglage de ton profil/.test(W.E.T('.org-section .note')),
    'secrétariat : seulement son propre accueil ; la section dit d’où vient l’ordre (réglage du profil)');
  verifier(ordreOrg(W, 'secretariat')[0] === 'publipostage' && ligneOrg(W, 'discipline').classList.contains('masquee'), 'le brouillon part du réglage du profil');
  await W.clic(ligneOrg(W, 'discipline').querySelector('[data-org-masquer]'), 60);
  await W.clic(ligneOrg(W, 'modifs').querySelector('[data-org-masquer]'), 60);
  await W.clic('#org-enregistrer', 200);
  const perso = W.J('S.accueilPerso'), memo = W.J('JSON.parse(localStorage.getItem(cleFiltres())).accueilPerso');
  verifier(perso && perso.secretariat && perso.secretariat.masquees.join() === 'modifs' && JSON.stringify(memo) === JSON.stringify(perso) && W.J('FILTRES_MEMO.includes("accueilPerso")') && /Ton accueil est enregistré sur ce navigateur/.test(W.E.T('#etat')),
    'préférence enregistrée avec les filtres mémorisés (par personne, sur ce navigateur) : discipline réaffichée, modifications masquées', JSON.stringify(memo));
  verifier(valeurParam(W, 'accueil_profils') === JSON.stringify(v1), 'le réglage du profil n’a pas changé');
  await W.clic('#org-fermer', 150);
  const avecPerso = JSON.parse(W.tuiles());
  verifier(avecPerso[0] === 'publipostage' && avecPerso.includes('discipline') && !avecPerso.includes('modifs'), 'l’accueil suit la préférence : ordre du profil, discipline visible, modifications masquées', avecPerso.join());
  W.I('S.accueilPerso = null; restaurerFiltres()');
  verifier(JSON.stringify(W.J('S.accueilPerso')) === JSON.stringify(perso), 'la préférence revient de la mémoire du navigateur (restaurerFiltres, au démarrage)');
  await W.clic('#lien-organiser', 200);
  verifier(!!W.E.d.querySelector('#org-profil') && /Ta préférence/.test(W.E.T('.org-section .note')), 'avec une préférence : « Revenir au réglage du profil » proposé');
  await W.clic('#org-profil', 80); await W.clic('#org-enregistrer', 200); await W.clic('#org-fermer', 150);
  verifier(W.J('S.accueilPerso') === null && W.tuiles() === regleProfil && JSON.parse(W.I('localStorage.getItem(cleFiltres())')).accueilPerso === null, 'retour au réglage du profil : la préférence est effacée (aussi dans la mémoire du navigateur), l’accueil suit de nouveau le profil', W.tuiles());
  await W.clic('#lien-organiser', 200); await W.clic('#org-origine', 80); await W.clic('#org-enregistrer', 200); await W.clic('#org-fermer', 150);
  verifier(W.tuiles() === JSON.stringify(W.J('servicesVisibles().find(s => s.id === "secretariat").tuiles')) && W.J('S.accueilPerso.secretariat.masquees.length') === 0,
    '« Revenir à l’ordre d’origine » pour soi : l’ordre d’origine, gardé comme préférence (il l’emporte sur le réglage du profil)');
  W.I('S.accueilPerso = null');

  // ===================================================================
  titre('P134 · Réglages relus : tuile inconnue ou d’un autre espace ignorée, tuile nouvelle à la fin, aucun droit ajouté');
  W.I(`S.accueilProfils = nettoyerAccueilProfils({ 'Secrétariat': { secretariat: { ordre: ['inconnue', 'tarifs', '<img src=x onerror=alert(1)>', 'modeles', 'dossier'], masquees: ['tarifs', 'inconnue', 'publipostage'] },
    viesco: { ordre: ['discipline', 'options'], masquees: [] }, pirate: { ordre: ['admin'] } }, __proto__: { secretariat: {} }, 'Vie scolaire': 'pas un objet' })`);
  verifier(W.J('Object.keys(S.accueilProfils).join()') === 'Secrétariat' && W.J('Object.keys(S.accueilProfils["Secrétariat"]).sort().join()') === 'secretariat,viesco' && W.J('S.accueilProfils["Secrétariat"].secretariat.ordre.join()') === 'tarifs,modeles,dossier',
    'nettoyage à la lecture : section inconnue, profil mal formé et nom de tuile inconnu écartés', W.I('JSON.stringify(S.accueilProfils)'));
  W.profil('Secrétariat'); await W.accueil('secretariat');
  const t1 = JSON.parse(W.tuiles()), attendu = ['modeles', 'dossier', ...origine.filter(k => !['modeles', 'dossier', 'publipostage'].includes(k))];
  verifier(JSON.stringify(t1) === JSON.stringify(attendu) && !t1.includes('tarifs'), 'secrétariat : une tuile d’un autre espace (tarifs) n’entre pas ; les tuiles absentes du réglage (ajoutées par une mise à jour) viennent à la fin, dans l’ordre d’origine, affichées', t1.join());
  await W.accueil('viesco');   // le secrétariat lit la vie scolaire
  const vs = W.J('servicesVisibles().find(s => s.id === "viesco").tuiles');
  verifier(!JSON.parse(W.tuiles()).includes('discipline') && W.tuiles() === JSON.stringify(['options', ...vs.filter(k => k !== 'options')]),
    'vie scolaire : la tuile d’un autre service citée dans le réglage n’est pas ajoutée ; options d’abord, le reste dans l’ordre d’origine', W.tuiles());
  W.I(`S.accueilPerso = { secretariat: { ordre: ['dossier', 'fregata'], masquees: [] }, infirmerie: { ordre: ['inf-carnet'], masquees: [] } }`);
  W.profil('Enseignant'); await W.accueil();
  verifier(W.J('servicesVisibles().length') === 0 && !W.E.d.querySelector('.espace-puce[data-espace="secretariat"]') && !W.E.d.querySelector('.espace-puce[data-espace="infirmerie"]'), 'enseignant avec une préférence qui cite le secrétariat et l’infirmerie : aucun espace ne s’ouvre pour autant');
  W.I("ouvrirEspace('secretariat')"); await sleep(150);
  verifier(W.E.S.page === 'menu' && !W.J('S.service') && !W.E.d.querySelector('#vue .tuile[data-aller="dossier"]'), 'ouvrirEspace("secretariat") : retour à l’accueil, aucune tuile du secrétariat');
  const q3 = W.E.d.querySelector('#acc-q'); q3.value = 'carnet'; W.E.ev(q3, 'input'); await sleep(120);
  verifier(!W.E.d.querySelector('#acc-res [data-acc-tuile]'), 'la recherche ne montre aucune page que le profil n’ouvre pas');
  W.I("S.accQ = ''; S.accueilPerso = null");
  W.I(`S.accueilProfils = { 'Secrétariat': { secretariat: { ordre: ['publipostage', 'dossier'], masquees: [] } } }`);
  W.profil('Secrétariat'); await W.accueil('secretariat');
  const t2 = JSON.parse(W.tuiles());
  verifier(t2[0] === 'publipostage' && t2[1] === 'dossier' && t2.length === origine.length && JSON.stringify(t2.slice(2)) === JSON.stringify(origine.filter(k => !['publipostage', 'dossier'].includes(k))),
    'réglage posé avant une mise à jour (deux tuiles citées) : les tuiles nouvelles viennent à la fin de leur section, affichées', t2.join());

  // ===================================================================
  titre('P134 · Boutons ↑ ↓ (clavier, tactile) et glisser-déposer, à l’intérieur d’une section');
  W.I('S.accueilProfils = null; S.accueilPerso = null'); W.profil('Administrateur'); await W.accueil();
  await W.clic('#lien-organiser', 200);
  const sections = [...W.E.d.querySelectorAll('#vue .org-section')].map(x => x.querySelector('.org-tuile').dataset.orgS);
  verifier(JSON.stringify(sections) === JSON.stringify(W.J('servicesVisibles().filter(s => s.tuiles.length).map(s => s.id)')), 'depuis l’accueil : une section par service ouvert au profil', sections.join());
  const boutons = [...W.E.d.querySelectorAll('#vue .org-tuile button')];
  verifier(boutons.length && boutons.every(b => b.tagName === 'BUTTON' && b.type === 'button' && b.getAttribute('aria-label') && !b.hasAttribute('tabindex')) && boutons.filter(b => b.matches('[data-org-masquer]')).every(b => /^(true|false)$/.test(b.getAttribute('aria-pressed'))),
    'chaque ↑, ↓, Masquer est un vrai bouton (Tab, Entrée, Espace, toucher), avec un libellé qui nomme la tuile (« Monter « Tarifs » »…)');
  const pv = ordreOrg(W, 'viesco');
  verifier(ligneOrg(W, pv[0]).querySelector('[data-org-haut]').disabled && ligneOrg(W, pv[pv.length - 1]).querySelector('[data-org-bas]').disabled, 'première tuile : ↑ désactivé ; dernière : ↓ désactivé');
  ligneOrg(W, pv[0]).querySelector('[data-org-bas]').focus(); await W.clic(ligneOrg(W, pv[0]).querySelector('[data-org-bas]'), 80);
  const actif = W.E.d.activeElement;
  verifier(ordreOrg(W, 'viesco')[1] === pv[0] && actif && actif.matches('[data-org-bas]') && actif.closest('.org-tuile').dataset.orgK === pv[0] && /en position 2 sur/.test(W.E.T('#etat')),
    '↓ : la tuile descend d’un rang ; le focus reste sur son bouton ↓ (on peut appuyer de nouveau) ; la nouvelle position est annoncée');
  // glisser-déposer simulé (dragstart, dragover, drop) : vie scolaire, la troisième tuile sur la première
  const glisser = (de, sur) => { const ev = t => { const e = new W.E.w.Event(t, { bubbles: true, cancelable: true }); return e; };
    de.dispatchEvent(ev('dragstart')); const o = ev('dragover'); sur.dispatchEvent(o); sur.dispatchEvent(ev('drop')); de.isConnected && de.dispatchEvent(ev('dragend')); return o.defaultPrevented; };
  const avantG = ordreOrg(W, 'viesco'), accepte = glisser(ligneOrg(W, avantG[2]), ligneOrg(W, avantG[0])); await sleep(80);
  verifier(accepte && ordreOrg(W, 'viesco')[0] === avantG[2] && ordreOrg(W, 'viesco').length === avantG.length, 'glisser-déposer dans la section : la tuile prend la place visée', ordreOrg(W, 'viesco').join());
  const avantX = [ordreOrg(W, 'viesco').join(), ordreOrg(W, 'secretariat').join()];
  const refuse = !glisser(W.E.d.querySelector('.org-tuile[data-org-s="secretariat"]'), W.E.d.querySelector('.org-tuile[data-org-s="viesco"]')); await sleep(80);
  verifier(refuse && ordreOrg(W, 'viesco').join() === avantX[0] && ordreOrg(W, 'secretariat').join() === avantX[1], 'glisser une tuile du secrétariat sur la vie scolaire : refusé, rien ne bouge (jamais d’une section à une autre)');
  verifier(W.J('deplacerTuileOrg("viesco", "dossier", 0)') === false && !ordreOrg(W, 'viesco').includes('dossier'), 'une tuile d’un autre espace ne peut pas être ajoutée à une section');
  // changer de niveau avec un brouillon : un premier choix avertit, le second laisse le brouillon de côté
  const sN = W.E.d.querySelector('#org-niveau'); sN.value = 'CPE'; W.E.ev(sN, 'change'); await sleep(250);
  verifier(W.J('S.accOrganiser.profil') === null && W.E.d.querySelector('#org-niveau').value === '' && /n’est pas enregistrée/.test(W.E.erreurAffichee()), 'brouillon non enregistré : changer de niveau demande un second choix');
  // quitter la page : la navigation est celle d'avant (aucune garde), le brouillon est laissé de côté, rien n'est enregistré
  W.E.ouvrir('stats'); await sleep(250);
  verifier(W.E.S.page === 'stats' && !W.J('S.accOrganiser') && W.J('S.accueilPerso') === null && W.J('S.gardeQuitter') === null, 'quitter la page avec un brouillon : la page s’ouvre aussitôt, le brouillon est laissé de côté, rien n’est enregistré');

  // ===================================================================
  titre('P134 · Qui écrit le réglage d’un profil ? (règles Grist existantes, simulées)');
  const r134 = W.I('JSON.stringify(REGLES.filter(b => b.tables.includes(T_PGEN)))');
  verifier(/rec\.Cle not in \[\\"effectifs_historiques\\", \\"effectifs_octobre_classes\\", \\"messagerie\\"\] and user\.Acces\.Administration != \\"Modification\\"/.test(r134), 'règles de Parametres_generaux inchangées : toute clé autre que « messagerie » et les effectifs (dont « accueil_profils ») avec l’administration');
  W.E.db.Utilisateurs = { id: [1, 2, 3], Email: ['secretariat@educagri.fr', 'admin@educagri.fr', 'lecteur@educagri.fr'], Administration: ['Aucun', 'Modification', 'Modification'] };
  const ecrire = async v => W.I(`paramEcrire('accueil_profils', ${JSON.stringify(v)}, null).then(() => 'écrit', e => 'refusé : ' + e.message)`);
  W.E.changerUtilisateur({ email: 'secretariat@educagri.fr', nom: 'secretariat', acces: 'editors' }); W.E.activerACL();
  const avantRefus = valeurParam(W, 'accueil_profils');
  const sRefus = await ecrire('{"Secrétariat":{"secretariat":{"ordre":["publipostage"],"masquees":["dossier"]}}}');
  verifier(/^refusé/.test(sRefus) && valeurParam(W, 'accueil_profils') === avantRefus, 'secrétariat (sans l’administration) : l’écriture directe est refusée par Grist, rien ne change', sRefus);
  // même en forçant le widget (profil Administrateur posé à tort en mémoire), Grist refuse
  W.profil('Administrateur'); await W.accueil('secretariat'); await W.clic('#lien-organiser', 200);
  const s2 = W.E.d.querySelector('#org-niveau'); s2.value = 'Secrétariat'; W.E.ev(s2, 'change'); await sleep(250);
  await W.clic(ligneOrg(W, 'dossier').querySelector('[data-org-masquer]'), 60); await W.clic('#org-enregistrer', 600);
  verifier(valeurParam(W, 'accueil_profils') === avantRefus && /Enregistrement impossible/.test(W.E.erreurAffichee()), 'widget forcé : le refus de Grist est affiché, rien n’est écrit', W.E.erreurAffichee());
  W.I('S.accOrganiser = null; S.gardeQuitter = null');
  W.E.changerUtilisateur({ email: 'admin@educagri.fr', nom: 'admin', acces: 'editors' });
  await W.accueil('secretariat'); await W.clic('#lien-organiser', 200);
  const s3 = W.E.d.querySelector('#org-niveau'); s3.value = 'Secrétariat'; W.E.ev(s3, 'change'); await sleep(250);
  await W.clic(ligneOrg(W, 'dossier').querySelector('[data-org-masquer]'), 60); await W.clic('#org-enregistrer', 600);
  const v2 = JSON.parse(valeurParam(W, 'accueil_profils') || 'null');
  verifier(v2 && v2['Secrétariat'].secretariat.masquees.includes('dossier') && v2['Secrétariat'].secretariat.masquees.includes('discipline') && v2['Secrétariat'].secretariat.ordre[0] === 'publipostage', 'administration en modification : écrit ; le réglage du profil, relu dans Grist au choix du profil, est gardé (publipostage en premier, discipline masquée)', valeurParam(W, 'accueil_profils'));
  W.I('S.accOrganiser = null');
  // consultation seule (lecteur Grist) : sa préférence se règle, le réglage d'un profil est refusé par Grist
  W.E.changerUtilisateur({ email: 'lecteur@educagri.fr', nom: 'lecteur', acces: 'viewers' });
  const avantLecteur = valeurParam(W, 'accueil_profils');
  await W.accueil('secretariat'); await W.clic('#lien-organiser', 200);
  await W.clic(ligneOrg(W, 'elections').querySelector('[data-org-masquer]'), 60); await W.clic('#org-enregistrer', 200);
  verifier(W.J('S.accueilPerso.secretariat.masquees').includes('elections') && valeurParam(W, 'accueil_profils') === avantLecteur, 'lecteur Grist : sa préférence s’enregistre (sur son navigateur), sans rien écrire dans Grist');
  const s4 = W.E.d.querySelector('#org-niveau'); s4.value = 'Secrétariat'; W.E.ev(s4, 'change'); await sleep(250);
  await W.clic(ligneOrg(W, 'fregata').querySelector('[data-org-masquer]'), 60); await W.clic('#org-enregistrer', 600);
  verifier(valeurParam(W, 'accueil_profils') === avantLecteur && /Enregistrement impossible/.test(W.E.erreurAffichee()), 'lecteur Grist : le réglage d’un profil est refusé par Grist, avec un message', W.E.erreurAffichee());
  W.E.desactiverACL(); W.E.changerUtilisateur({ email: 'proprietaire@educagri.fr', nom: 'proprietaire', acces: 'owners' }); delete W.E.db.Utilisateurs;
  W.I('S.accOrganiser = null; S.gardeQuitter = null; S.accueilPerso = null');
  // consultation seule dans le widget : Administration en lecture
  W.profil('Direction', W.J('({ ...PROFILS_DEFAUT.Direction, Administration: "Lecture" })'));
  await W.accueil('secretariat'); await W.clic('#lien-organiser', 200);
  verifier(!W.E.d.querySelector('#org-niveau') && /Seule l’administration/.test(W.E.T('#vue')) && W.J('peutReglerAccueilProfils()') === false, 'Administration en lecture (consultation seule) : pas de choix de profil, seulement son propre accueil');
  await W.clic(ligneOrg(W, 'modeles').querySelector('[data-org-masquer]'), 60); await W.clic('#org-enregistrer', 200);
  verifier(W.J('S.accueilPerso.secretariat.masquees').join() === 'modeles' && W.E.d.querySelector('#org-enregistrer').disabled, 'consultation seule : sa préférence s’enregistre');
  W.I('S.accueilProfils.Direction = { secretariat: { ordre: [], masquees: [] } }; S.accOrganiser.profil = "Direction"; S.accOrganiser.modifie = true; S.accOrganiser.touchees = ["secretariat"]');
  const avantForce = valeurParam(W, 'accueil_profils'); await W.I('enregistrerOrganiser()'); await sleep(200);
  verifier(valeurParam(W, 'accueil_profils') === avantForce && /Seule l’administration/.test(W.E.erreurAffichee()), 'consultation seule, mode forcé sur un profil : le widget refuse avant d’écrire');
  W.I('delete S.accueilProfils.Direction; S.accOrganiser = null; S.gardeQuitter = null; S.accueilPerso = null');

  // ===================================================================
  titre('P134 · Visite guidée, aide, textes saisis');
  W.profil('Secrétariat'); W.I(`S.accueilPerso = { secretariat: { ordre: [], masquees: servicesVisibles().find(s => s.id === 'secretariat').tuiles } }`);
  await W.accueil('secretariat');
  verifier(!W.E.d.querySelector('#vue .tuiles') && /Toutes les tuiles de cet espace sont masquées/.test(W.E.T('#vue')) && !!W.E.d.querySelector('#lien-organiser'), 'toutes les tuiles masquées : pas de grille vide, un message et « Organiser cet espace »');
  W.I("lancerVisite('secretariat')"); await sleep(1600);
  verifier(!!W.E.d.querySelector('#visite') && W.E.T('#visite-titre') !== 'Le secrétariat' && W.E.S.page !== 'menu', 'visite du secrétariat : l’étape qui montre la grille des tuiles (masquées) est sautée, comme un élément absent (P51)', `${W.E.T('#visite-titre')} · ${W.E.S.page}`);
  W.I("actionVisite('quitter')"); await sleep(150); W.I('S.accueilPerso = null');
  verifier(/Comment changer l’ordre des tuiles, ou en masquer \?/.test(W.I('JSON.stringify(FAQ.general[2])')) && /recherche de l’accueil la trouve toujours/.test(W.I('JSON.stringify(FAQ.general[2])')), 'aide : une question explique « Organiser l’accueil », et que masquer ne retire aucun droit');
  W.profil('Administrateur');
  W.I(`S.droitsProfils = [...Object.entries(PROFILS_DEFAUT).map(([Profil, d]) => ({ Profil, ...d })), { Profil: '<img src=x onerror=alert(1)>' }]`);
  await W.accueil(); await W.clic('#lien-organiser', 200);
  verifier(!W.E.d.querySelector('#vue img') && [...W.E.d.querySelector('#org-niveau').options].some(o => o.textContent.includes('<img src=x onerror=alert(1)>')), 'un nom de profil saisi est affiché échappé (jamais interprété comme HTML)');
  await W.clic('#org-fermer', 150);
  verifier(!W.J('S.accOrganiser') && !!W.E.d.querySelector('.corps-accueil'), '« Fermer » revient à l’accueil');

  // ===================================================================
  // Étape « aide » : P132 (questions de l'aide réglées par l'administration) et P133 (étape « Installer OTP » des premiers pas, et la même procédure dans l'aide)
  // ===================================================================
  titre('P132 · Sans réglage : chaque chapitre du widget s’écrit comme avant, aucune commande pour un profil sans l’administration');
  W.I('S.aideQuestions = null; S.aideQBrouillon = null; S.aideBrouillon = null');
  const aide = async (chap, q = '') => { W.I(`S.aideService = ${JSON.stringify(chap)}; S.aideRecherche = ${JSON.stringify(q)}; aller('aide')`); await sleep(150); };
  // le chapitre tel que l'écrivait l'aide avant P132 (même gabarit), relu par le navigateur comme la page
  const html0 = chap => W.I(`(() => { const [t, c, L] = faqAdaptee(aideEtab())[${JSON.stringify(chap)}]; const d = document.createElement('div'); d.innerHTML = '<h2 class="section texte-espace" style="--c:' + c + '">' + esc(t) + '</h2>' + L.map(([a, b], i) => '<details ' + (i === 0 ? 'open' : '') + '><summary>' + esc(a) + '</summary><p>' + esc(b) + '</p></details>').join(''); return [...d.children].map(x => x.outerHTML).join(''); })()`);
  const corpsAide = () => W.I(`(() => { const p = document.querySelector('#vue .faq'); const k = [...p.children]; const i = k.findIndex(x => x.classList.contains('faq-services')); return k.slice(i + 1).map(x => x.outerHTML).join(''); })()`);
  const chapitres = W.J('Object.keys(FAQ)'), diff0 = [];
  W.profil('Enseignant');
  for (const k of chapitres) { await aide(k); if (corpsAide() !== html0(k)) diff0.push(k); }
  verifier(chapitres.length === 8 && !diff0.length && !W.E.d.querySelector('#aide-q-modifier'), 'profil sans l’administration (enseignant), aucun réglage : les huit chapitres s’écrivent exactement comme avant P132, sans « Modifier ce chapitre »', diff0.join(','));
  verifier(W.J('Object.values(FAQ).every(([, , L]) => L.every(x => typeof x[2] === "string" && /^[a-z]{3}\\d{2}$/.test(x[2])))') && W.J('(() => { const L = Object.values(FAQ).flatMap(([, , L]) => L.map(x => x[2])); return new Set(L).size === L.length; })()'),
    'chaque question fournie a un identifiant stable et unique (« gen01 »…)');
  W.profil('Administrateur'); await aide('general');
  verifier(!!W.E.d.querySelector('#aide-q-modifier') && !W.E.d.querySelector('#aide-q-signal'), 'administration : « Modifier ce chapitre » sous les questions du chapitre');

  titre('P132 · Modifier, masquer, ajouter (texte saisi échappé)');
  const avantEtab = valeurParam(W, 'etablissement');
  await W.clic('#aide-q-modifier', 150);
  const nGen = W.J('FAQ.general[2].length');
  verifier(W.E.d.querySelectorAll('#vue [data-aide-fq]').length === nGen && W.E.d.querySelectorAll('#vue [data-aide-origine][disabled]').length === nGen && W.E.d.activeElement === W.E.d.querySelector('[data-aide-fq="0"]'),
    `édition du chapitre : ses ${nGen} questions fournies, chacune avec « Masquer » et « Revenir au texte d’origine » (inactif tant que rien n’est modifié) ; le focus va à la première question`);
  const rep1 = W.E.d.querySelector('[data-aide-fr="1"]'); rep1.value = 'Réponse de notre lycée.\nDeuxième ligne.'; W.E.ev(rep1, 'input');
  verifier(!W.E.d.querySelector('[data-aide-origine="1"]').disabled, 'une réponse modifiée : « Revenir au texte d’origine » devient utilisable');
  await W.clic('[data-aide-masquer="2"]', 100);
  verifier(W.E.d.querySelector('[data-aide-masquer="2"]').getAttribute('aria-pressed') === 'true' && W.E.T('[data-aide-masquer="2"]') === 'Afficher' && W.E.d.activeElement === W.E.d.querySelector('[data-aide-masquer="2"]'), '« Masquer » : bouton pressé, devenu « Afficher », le focus reste dessus');
  await W.clic('#aide-q-ajouter', 100);
  const aq = W.E.d.querySelector('[data-aide-aq="0"]'), ar = W.E.d.querySelector('[data-aide-ar="0"]');
  aq.value = '<img src=x onerror=alert(1)>'; W.E.ev(aq, 'input'); ar.value = 'Ligne 1\n<b>gras</b> =1+1'; W.E.ev(ar, 'input');
  await W.clic('#aide-q-enregistrer', 600);
  const vq = JSON.parse(valeurParam(W, 'aide_questions') || 'null');
  verifier(vq && W.J('TABLE_PARAM.aide_questions') === 'Parametres_generaux' && vq.modifiees.gen02 && vq.modifiees.gen02.r === 'Réponse de notre lycée.\nDeuxième ligne.' && /^[0-9a-f]{8}$/.test(vq.modifiees.gen02.origine)
    && vq.masquees.join() === 'gen03' && vq.ajoutees.general[0][0] === '<img src=x onerror=alert(1)>' && Object.keys(vq.modifiees).join() === 'gen02',
    'enregistré dans Parametres_generaux, clé « aide_questions » (aucune table ni colonne ajoutée) : réponse modifiée avec l’empreinte de son texte d’origine, question masquée, question ajoutée', valeurParam(W, 'aide_questions'));
  verifier(valeurParam(W, 'etablissement') === avantEtab && /Chapitre « Général » de l’aide enregistré/.test(W.E.T('#etat')) && !W.J('S.aideQBrouillon'), 'la fiche de l’établissement (et son chapitre « Notre établissement ») n’est pas touchée ; message clair ; retour au chapitre');
  const qMasq = W.J('FAQ.general[2][2][0]'), qMod = W.J('FAQ.general[2][1][0]');
  const vuAdmin = W.E.T('#vue .faq');
  verifier(vuAdmin.includes('Réponse de notre lycée.') && !vuAdmin.includes(qMasq) && vuAdmin.includes('<img src=x onerror=alert(1)>') && !W.E.d.querySelector('#vue img') && !W.E.d.querySelector('#vue b')
    && /1 question de ce chapitre est masquée pour tout l’établissement/.test(vuAdmin), 'chapitre : réponse modifiée, question masquée absente, question ajoutée affichée comme du texte (aucune balise interprétée) ; l’administration voit le nombre de questions masquées');
  const pAjout = [...W.E.d.querySelectorAll('#vue .faq details p')].find(p => /Ligne 1/.test(p.textContent));
  verifier(pAjout && pAjout.style.whiteSpace === 'pre-line' && pAjout.textContent === 'Ligne 1\n<b>gras</b> =1+1', 'texte saisi : retours à la ligne gardés, rien d’interprété (ni HTML ni formule)');
  W.profil('Enseignant'); await aide('general');
  const vuProf = W.E.T('#vue .faq');
  verifier(vuProf.includes('Réponse de notre lycée.') && vuProf.includes(qMod) && !vuProf.includes(qMasq) && vuProf.includes('<img src=x onerror=alert(1)>') && !W.E.d.querySelector('#aide-q-modifier') && !/masquée/.test(vuProf), 'un enseignant lit le chapitre tel que l’établissement l’a réglé, sans commande ni mention des questions masquées');
  await aide('general', qMasq.slice(0, 25));
  const nTrouve = W.E.d.querySelectorAll('#vue .faq details').length;
  await aide('general', 'notre lycée');
  verifier(!W.E.T('#vue .faq').includes(qMasq) && nTrouve === 0 && /Réponse de notre lycée/.test(W.E.T('#vue .faq')), 'recherche dans l’aide : la question masquée n’est plus trouvée, la réponse modifiée l’est', `${nTrouve}`);
  // seul un réglage lisible par tous : il est relu au démarrage avec les autres réglages (aucune lecture de plus)
  const W2 = await widget(js);
  W2.E.db.Parametres_generaux = JSON.parse(JSON.stringify(W.E.db.Parametres_generaux)); await W2.I('chargerAnnee()'); await sleep(100);
  verifier(W2.J('S.aideQuestions && S.aideQuestions.masquees.join()') === 'gen03' && W2.J('chapitresAide().general[2].some(x => x[2] === "gen02" && x[3] === "modifiee")'), 'au démarrage, le réglage est lu avec les autres réglages généraux (chargerAnnee)');
  W2.E.fermer();

  titre('P132 · Une mise à jour du widget corrige le texte d’origine');
  const origGen01 = W.J('FAQ.general[2][0][1]'), origGen02 = W.J('FAQ.general[2][1][1]');
  W.I('FAQ.general[2][0][1] = "Texte d’origine corrigé par une mise à jour."; FAQ.general[2][1][1] = FAQ.general[2][1][1] + " (corrigé)"');
  W.profil('Enseignant'); await aide('general');
  verifier(W.E.T('#vue .faq').includes('Texte d’origine corrigé par une mise à jour.') && W.E.T('#vue .faq').includes('Réponse de notre lycée.') && !W.E.d.querySelector('#aide-q-signal, .aide-origine-changee'),
    'question non modifiée : elle suit la correction ; question modifiée : le texte de l’établissement reste ; aucun signal pour un enseignant');
  W.profil('Administrateur'); await aide('general');
  verifier(/1 question modifiée par l’établissement : le texte d’origine a changé depuis/.test(W.E.T('#aide-q-signal')) && W.E.d.querySelectorAll('#vue .faq .aide-origine-changee').length === 1 && W.E.T('[data-faq="general"] .compteur-alerte') === '1',
    'administration : le chapitre et son onglet signalent que le texte d’origine d’une question modifiée a changé depuis', W.E.T('#vue .faq').slice(0, 200));
  await W.clic('#aide-q-modifier', 150);
  verifier(/\(corrigé\)/.test(W.E.T('.aide-origine-changee')) && !!W.E.d.querySelector('[data-aide-relue="1"]') && W.E.d.querySelector('[data-aide-fr="1"]').value === 'Réponse de notre lycée.\nDeuxième ligne.', 'édition : le nouveau texte d’origine est montré à côté du texte de l’établissement, avec « Garder mon texte »');
  await W.clic('[data-aide-relue="1"]', 100); await W.clic('#aide-q-enregistrer', 600);
  verifier(!W.E.d.querySelector('#aide-q-signal') && JSON.parse(valeurParam(W, 'aide_questions')).modifiees.gen02.origine === W.J('empreinteQuestion(questionFournie("gen02"))') && W.E.T('#vue .faq').includes('Réponse de notre lycée.'),
    '« Garder mon texte » puis Enregistrer : le texte reste, l’empreinte est renouvelée, le signal disparaît');

  titre('P132 · Revenir au texte d’origine, réafficher, retirer');
  await W.clic('#aide-q-modifier', 150);
  await W.clic('[data-aide-origine="1"]', 100);
  verifier(W.E.d.querySelector('[data-aide-fr="1"]').value === W.J('FAQ.general[2][1][1]') && W.E.d.querySelector('[data-aide-origine="1"]').disabled, '« Revenir au texte d’origine » remet le texte fourni avec le widget');
  await W.clic('[data-aide-masquer="2"]', 100); await W.clic('[data-aide-aretirer="0"]', 100);
  await W.clic('#aide-q-enregistrer', 600);
  const vq2 = JSON.parse(valeurParam(W, 'aide_questions') || 'null');
  verifier(vq2 && !Object.keys(vq2.modifiees).length && !vq2.masquees.length && !Object.keys(vq2.ajoutees).length && W.J('S.aideQuestions') === null && corpsAide().startsWith(html0('general')),
    'tout revenu à l’origine : le chapitre est de nouveau celui du widget, et suit ses mises à jour', valeurParam(W, 'aide_questions'));
  W.I(`FAQ.general[2][0][1] = ${JSON.stringify(origGen01)}; FAQ.general[2][1][1] = ${JSON.stringify(origGen02)}`);

  titre('P132 · Contrôles : chapitre « Notre établissement », réglage relu, taille, champs vides');
  W.I(`ETAB.aide = { contact: 'Le secrétariat, poste 12', lien: '', questions: [['Où sont les pièces numérisées ?', 'Dans le dossier partagé du secrétariat.']] }`);
  W.I(`S.aideQuestions = nettoyerAideQuestions({ masquees: ['gen01'], ajoutees: { secretariat: [['Question du secrétariat', 'Réponse']] } })`);
  await aide('etablissement');
  verifier(/Où sont les pièces numérisées/.test(W.E.T('#vue .faq')) && /Le secrétariat, poste 12/.test(W.E.T('#aide-etab-qui')) && !!W.E.d.querySelector('#aide-etab-modifier') && !W.E.d.querySelector('#aide-q-modifier'),
    'chapitre « Notre établissement » (P74) : ses données existantes sont reprises telles quelles, avec sa propre édition');
  await W.clic('#aide-etab-modifier', 150); await W.clic('#aide-etab-enregistrer', 500);
  verifier(JSON.parse(valeurParam(W, 'etablissement')).aide.questions[0][0] === 'Où sont les pièces numérisées ?' && W.J('S.aideQuestions.masquees.join()') === 'gen01', 'son enregistrement marche comme avant, sans toucher aux questions réglées des autres chapitres');
  const sale = W.J(`nettoyerAideQuestions({ modifiees: { gen01: { q: ' Q ', r: ' R ', origine: 'pas une empreinte' }, inconnue: { q: 'x', r: 'y' }, ['__proto__']: { q: 'x', r: 'y' }, gen02: { q: '', r: 'sans question' }, sec01: 'texte' },
    masquees: ['gen04', 'gen04', 'inconnue', 12], ajoutees: { etablissement: [['a', 'b']], ['__proto__']: [['a', 'b']], viesco: [['Q', 'R'], ['', 'R'], 'x', [1, 2]], general: 'x' } })`);
  verifier(sale && Object.keys(sale.modifiees).join() === 'gen01' && sale.modifiees.gen01.q === 'Q' && sale.modifiees.gen01.origine === '' && sale.masquees.join() === 'gen04' && Object.keys(sale.ajoutees).join() === 'viesco' && sale.ajoutees.viesco.length === 1
    && W.J('nettoyerAideQuestions("n’importe quoi")') === null && W.J('nettoyerAideQuestions({ masquees: ["inconnue"] })') === null, 'réglage relu : identifiants inconnus, chapitres hors du widget, textes vides ou mal formés écartés sans erreur', JSON.stringify(sale));
  W.I('S.aideQuestions = null'); await aide('viesco'); await W.clic('#aide-q-modifier', 150);
  const rv0 = W.E.d.querySelector('[data-aide-fr="0"]'); rv0.value = '   '; W.E.ev(rv0, 'input');
  const avantVide = valeurParam(W, 'aide_questions'); await W.clic('#aide-q-enregistrer', 300);
  verifier(valeurParam(W, 'aide_questions') === avantVide && /besoin de sa question et de sa réponse/.test(W.E.erreurAffichee()), 'réponse vidée : rien n’est enregistré, message clair');
  W.I(`S.aideQBrouillon.fournies[0].r = S.aideQBrouillon.fournies[0].or; S.aideQBrouillon.ajoutees = Array.from({ length: 30 }, (_, i) => ['Question ' + i, 'x'.repeat(${4000})])`);
  await W.I('enregistrerAideChapitre()'); await sleep(300);
  verifier(valeurParam(W, 'aide_questions') === avantVide && /dépassent/.test(W.E.erreurAffichee()) && W.J('AIDE_REGLAGE_MAX') === 100000, 'réglage trop long pour une cellule (plus de 100 000 caractères) : refusé avant d’écrire, avec un message');
  W.I('S.aideQBrouillon = null');

  titre('P132 · Seule l’administration écrit les questions de l’aide (règles Grist existantes, simulées)');
  const r132 = W.I('JSON.stringify(REGLES.filter(b => b.tables.includes(T_PGEN)))');
  verifier(r132 === r134, 'règles de Parametres_generaux inchangées : « aide_questions » relève, comme toute clé autre que « messagerie » et les effectifs, de l’administration');
  W.E.db.Utilisateurs = { id: [1, 2, 3], Email: ['secretariat@educagri.fr', 'admin@educagri.fr', 'lecteur@educagri.fr'], Administration: ['Aucun', 'Modification', 'Modification'] };
  W.E.changerUtilisateur({ email: 'secretariat@educagri.fr', nom: 'secretariat', acces: 'editors' }); W.E.activerACL();
  const avantSec = valeurParam(W, 'aide_questions');
  const sSec = await W.I(`paramEcrire('aide_questions', '{"masquees":["gen01"]}', null).then(() => 'écrit', e => 'refusé : ' + e.message)`);
  verifier(/^refusé/.test(sSec) && valeurParam(W, 'aide_questions') === avantSec, 'secrétariat (sans l’administration) : l’écriture directe est refusée par Grist', sSec);
  W.profil('Secrétariat'); await aide('secretariat');
  verifier(!W.E.d.querySelector('#aide-q-modifier'), 'profil Secrétariat : pas de « Modifier ce chapitre »');
  W.I('S.aideQBrouillon = brouillonAideChapitre("secretariat"); S.aideQBrouillon.fournies[0].masquee = true'); await W.I('enregistrerAideChapitre()'); await sleep(300);
  verifier(valeurParam(W, 'aide_questions') === avantSec && /droit Administration/.test(W.E.erreurAffichee()), 'profil Secrétariat, édition forcée : le widget refuse avant d’écrire');
  W.profil('Administrateur'); W.I('S.aideQBrouillon = null'); await aide('secretariat'); await W.clic('#aide-q-modifier', 150); await W.clic('[data-aide-masquer="0"]', 100); await W.clic('#aide-q-enregistrer', 600);
  verifier(valeurParam(W, 'aide_questions') === avantSec && /Enregistrement impossible/.test(W.E.erreurAffichee()), 'widget forcé (profil Administrateur posé à tort) : le refus de Grist est affiché, rien n’est écrit', W.E.erreurAffichee());
  W.E.changerUtilisateur({ email: 'lecteur@educagri.fr', nom: 'lecteur', acces: 'viewers' });
  await W.clic('#aide-q-enregistrer', 600);
  verifier(valeurParam(W, 'aide_questions') === avantSec && /Enregistrement impossible/.test(W.E.erreurAffichee()), 'lecteur Grist : refusé par Grist, avec un message');
  W.E.changerUtilisateur({ email: 'admin@educagri.fr', nom: 'admin', acces: 'editors' });
  await W.clic('#aide-q-enregistrer', 600);
  verifier(JSON.parse(valeurParam(W, 'aide_questions') || '{}').masquees.join() === 'sec01', 'administration en modification : écrit', valeurParam(W, 'aide_questions'));
  W.E.desactiverACL(); W.E.changerUtilisateur({ email: 'proprietaire@educagri.fr', nom: 'proprietaire', acces: 'owners' }); delete W.E.db.Utilisateurs;
  // « ↶ Annuler » : la valeur d'avant revient dans Grist, et l'aide la relit (chargerHistorique, chargeur de Parametres_generaux)
  verifier(W.J('S.aideQuestions && S.aideQuestions.masquees.join()') === 'sec01' && !W.E.d.querySelector('#annuler-derniere').hidden, 'réglage enregistré : « ↶ Annuler » le propose');
  await W.clic('#annuler-derniere', 1500);
  verifier(valeurParam(W, 'aide_questions') === avantSec && W.J('S.aideQuestions') === null, '« ↶ Annuler » : la valeur d’avant revient dans Grist et l’aide la relit', `${valeurParam(W, 'aide_questions')} · ${W.I('JSON.stringify(S.aideQuestions)')}`);
  W.I("S.aideQBrouillon = null; S.aideQuestions = null; erreur('')");

  // ===================================================================
  titre('P133 · Étape « Installer OTP » des premiers pas');
  const etapesPP = W.J('ETAPES_PP.map(e => e.cle)');
  verifier(etapesPP.indexOf('otp') === 1 && etapesPP.indexOf('otp') < etapesPP.indexOf('source') && etapesPP.indexOf('otp') < etapesPP.indexOf('formulaire') && W.J('ETAPES_PP[1].titre') === 'Installer OTP',
    'l’étape « Installer OTP » vient juste après la bienvenue, avant les dossiers et la reconnaissance des élèves', etapesPP.join(','));
  // table des dossiers vide
  const V0 = dbFormulaireB(), pleine = JSON.parse(JSON.stringify(V0[SOURCE_B])); Object.keys(V0[SOURCE_B]).forEach(c => { V0[SOURCE_B][c] = []; });
  const Z = creer({ js, html, db: V0, source: SOURCE_B }); await Z.demarrer(); await sleep(700);
  Z.d.querySelector('#pp-suiv').click(); await sleep(500);
  const liOtp = () => Z.d.querySelector('.pp-etapes [data-pp-etape="otp"]').closest('li');
  const sansChamp = E => [...E.d.querySelectorAll('.pp-corps input, .pp-corps textarea, .pp-corps select')].length === 0;
  verifier(Z.S.ppEtape === 'otp' && !liOtp().classList.contains('fait') && /ne contient encore aucun dossier/.test(Z.T('.pp-corps')) && new RegExp(SOURCE_B).test(Z.T('.pp-corps')) && Z.d.querySelector('#pp-suiv').disabled,
    'table des dossiers vide : l’étape n’est pas validée, le dit, et « Continuer » attend', Z.T('.pp-corps').slice(0, 300));
  const txtOtp = Z.T('.pp-corps');
  verifier(['Ajouter OTP au document Grist', 'Créer le jeton d’API de Démarche Numérique', 'Créer la clé d’API de Grist', 'Relier OTP et lancer la première synchronisation'].every(t => txtOtp.includes(t))
    && /accès complet/.test(txtOtp) && /de lire uniquement/.test(txtOtp) && /certaines de mes démarches/.test(txtOtp) && /moins d’un an/.test(txtOtp) && /Tester la connexion/.test(txtOtp) && /première synchronisation/.test(txtOtp),
    'procédure : document, vue personnalisée d’OTP, accès complet, jeton (lecture seule, une démarche, réseaux d’OTP, durée limitée), clé d’API de Grist, test de la connexion, première synchronisation');
  verifier(/l’adresse d’OTP, à vérifier dans la documentation d’OTP \(aujourd’hui https:\/\/grist-otp/.test(txtOtp) && /hébergement d’OTP, à vérifier dans la documentation d’OTP \(aujourd’hui 148\.253\.96\.190\/32/.test(txtOtp)
    && ![...Z.d.querySelectorAll('#vue a[href]')].some(a => /scalingo|148\.253|demarche\.numerique/.test(a.getAttribute('href'))), 'adresses d’OTP et réseaux à autoriser présentés « à vérifier dans la documentation d’OTP », en texte (aucun lien)');
  verifier(sansChamp(Z) && /se saisissent seulement dans OTP/.test(txtOtp), 'aucun champ de saisie dans l’étape : les clés se saisissent dans OTP seulement');
  // table absente
  const V1 = dbFormulaireB(); delete V1[SOURCE_B];
  const Y = creer({ js, html, db: V1, source: SOURCE_B }); await Y.demarrer(); await sleep(700);
  Y.w.__W.evalInterne("S.ppEtape = 'otp'; vuePremiersPas()"); await sleep(400);
  verifier(Y.S.ppEtape === 'otp' && /n’existe pas encore/.test(Y.T('.pp-corps')) && !Y.d.querySelector('.pp-etapes [data-pp-etape="otp"]').closest('li').classList.contains('fait'), 'table des dossiers absente : étape non validée, « la table n’existe pas encore »', Y.T('.pp-corps').slice(0, 200));
  Y.fermer();
  // la synchronisation remplit la table : « Vérifier de nouveau »
  Z.db[SOURCE_B] = pleine;
  Z.d.querySelector('#pp-otp-verifier').click(); await sleep(700);
  verifier(Z.S.ppEtape === 'otp' && liOtp().classList.contains('fait') && /✓ OTP est installé : \d+ dossiers dans la table/.test(Z.T('.pp-corps')) && !Z.d.querySelector('#pp-suiv').disabled && /dossiers dans la table/.test(Z.T('#etat')),
    'la table contient des dossiers : « Vérifier de nouveau » valide l’étape d’elle-même, sans rien saisir', `${Z.T('.pp-corps').slice(0, 200)} · ${Z.T('#etat')}`);
  verifier(sansChamp(Z) && /Revoir la procédure/.test(Z.T('.pp-corps')), 'étape faite : la procédure reste consultable, toujours sans champ');
  Z.fermer();
  // dossiers déjà reçus par le widget (jeu fictif) : validée sans autre lecture ; widget branché ailleurs mais table remplie : validée aussi
  W.I("S.ppEtape = 'otp'; aller('premiers')"); await sleep(500);
  verifier(W.E.S.page === 'premiers' && W.E.d.querySelector('.pp-etapes [data-pp-etape="otp"]').closest('li').classList.contains('fait') && /✓ OTP est installé/.test(W.E.T('.pp-corps')), 'dossiers reçus : l’étape « Installer OTP » est faite');
  W.I("S.ppEtape = null; S.premiersPas = false; aller('menu')"); await sleep(200);
  const V2 = dbFormulaireB(); V2.Table1 = { id: [], manualSort: [], A: [] };
  const X = creer({ js, html, db: V2, source: 'Table1' }); await X.demarrer(); await sleep(700);
  X.w.__W.evalInterne("S.ppEtape = 'otp'; vuePremiersPas()"); await sleep(400);
  verifier(X.d.querySelector('.pp-etapes [data-pp-etape="otp"]').closest('li').classList.contains('fait') && /✓ OTP est installé/.test(X.T('.pp-corps')), 'widget branché sur une autre table, mais table des dossiers remplie : l’étape OTP est faite (c’est l’étape des dossiers qui reste à faire)');
  X.fermer();

  titre('P133 · Même procédure dans l’aide ; aucun champ pour une clé ou un jeton dans tout le widget');
  W.profil('Enseignant'); await aide('miseenplace');
  const tMep = W.E.T('#vue .faq');
  verifier(['mep09', 'mep10', 'mep11', 'mep12', 'mep13'].every(id => W.J(`!!questionFournie(${JSON.stringify(id)})`)) && /Comment installer OTP/.test(tMep) && /jeton d’API de Démarche Numérique/.test(tMep) && /clé d’API de Grist/.test(tMep)
    && W.J('OTP_PROCEDURE.every(([, L]) => L.every(e => JSON.stringify(FAQ.miseenplace[2]).includes(JSON.stringify(e).slice(1, -1))))'), 'chapitre « Mise en place » : la même procédure (mêmes textes que l’étape des premiers pas), en cinq questions');
  verifier(/à vérifier dans la documentation d’OTP/.test(tMep) && !W.E.d.querySelector('#vue a[href*="scalingo"]') && /se saisissent seulement dans OTP/.test(tMep), 'aide : adresses « à vérifier dans la documentation d’OTP », sans lien ; clés à saisir dans OTP seulement');
  await aide('miseenplace', 'jeton');
  verifier(W.E.d.querySelectorAll('#vue .faq details').length >= 3, 'la recherche de l’aide trouve la procédure (« jeton »)');
  const motCle = /jeton|token|cl[ée]s? d.api|api key|apikey/i;
  const libellesDe = E => [...E.d.querySelectorAll('input, textarea, select')].filter(el => el.type !== 'hidden').map(el => [el.getAttribute('aria-label'), el.placeholder, el.id, el.name, el.closest('label') ? el.closest('label').textContent : '',
    el.id && E.d.querySelector(`label[for="${el.id}"]`) ? E.d.querySelector(`label[for="${el.id}"]`).textContent : ''].join(' '));
  const champsCle = [];
  for (const [p, o] of [['aide', null], ['admin', 'synchro'], ['admin', 'annee'], ['admin', 'demarrage'], ['admin', 'installation'], ['acces', null]]) {
    W.profil('Administrateur'); if (o) W.I(`S.adminOnglet = ${JSON.stringify(o)}`); W.I(`aller(${JSON.stringify(p)})`); await sleep(500);
    champsCle.push(...libellesDe(W.E).filter(l => motCle.test(l)).map(l => `${p}/${o} : ${l}`));
  }
  verifier(!champsCle.length && !/type="password"/.test(js) && !js.split('\n').some(l => /<input/.test(l) && motCle.test(l)), 'aucun champ dont le libellé parle de jeton, de token ou de clé d’API (pages visitées et code du widget)', champsCle.join(' | '));
  W.profil('Administrateur'); await W.accueil();

  const erreurs = W.E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
  verifier(!erreurs.length, 'aucune exception', erreurs.map(x => x.msg).join(' | '));

  // ===================================================================
  // Étape « tableaux » : P137 (totaux, sous-totaux par classe et colonnes calculées dans les tableaux de travail)
  // ===================================================================
  titre('P137 · Sans réglage : tableau affiché et exports (CSV, PDF, Excel) identiques à l’alpha 0.73.11');
  const lireBlob = (E, b) => new Promise((res, rej) => { const r = new E.w.FileReader(); r.onload = () => res(Buffer.from(r.result).toString('utf8')); r.onerror = rej; r.readAsArrayBuffer(b); });
  // tableau écrit dans Grist par le widget lui-même (tables créées au besoin), puis relu ; valeurs : [dossier, colonne, texte]
  const creerTableau = async (X, nom, conf, valeurs = []) => {
    X.I(`window.__tid = null; (async () => { await chargerTableaux(); await creerTablesSiBesoin();
      const r = await appliquerActions([['AddRecord', T_TAB, null, { Nom: ${JSON.stringify(nom)}, Config: ${JSON.stringify(JSON.stringify(conf))}, Modifie_le: '2026-01-01T00:00:00.000Z' }]], { sansAnnulation: true });
      const id = r.retValues[0], V = ${JSON.stringify(valeurs)};
      if (V.length) await appliquerActions([['BulkAddRecord', T_VAL, V.map(() => null), { Tableau: V.map(() => id), Dossier: V.map(v => String(v[0])), Colonne: V.map(v => v[1]), Valeur: V.map(v => v[2]) }]], { sansAnnulation: true });
      await chargerTableaux(); window.__tid = id; })()`);
    for (let i = 0; i < 40 && !X.J('window.__tid'); i++) await sleep(50);
    return X.J('window.__tid');
  };
  const ouvrirTableau = async (X, id, q = '', feuille = '') => { X.I(`S.tableauId = ${id}; S.qTab = ${JSON.stringify(q)}; S.tabFeuilleDe = ${id}; S.tabFeuille = ${JSON.stringify(feuille)}; aller('tableau')`); await sleep(250); };
  const pageTab = X => X.I(`document.querySelector('#vue .page-classeur').outerHTML`);
  const csvDe = async (X, id) => { const n = X.E.fichiers.length; X.I(`exporterCSV(S.tableaux.find(t => t.id === ${id}))`); await sleep(120); const f = X.E.fichiers.slice(n).find(x => x.type === 'csv'); return f ? lireBlob(X.E, f.blob) : null; };
  const excelDe = async (X, id) => {
    if (!X.J('!!(window.XLSX && window.XLSX.utils)')) { X.I("chargerLib('xlsx/0.18.5/xlsx.full.min.js')"); for (let i = 0; i < 60 && !X.J('!!(window.XLSX && window.XLSX.utils)'); i++) await sleep(100); }
    X.I('window.__wb = null; window.XLSX = { ...window.XLSX, writeFile: wb => { window.__wb = { SheetNames: wb.SheetNames, Sheets: wb.Sheets }; } }');
    X.I(`excelTableau(S.tableaux.find(t => t.id === ${id}))`); for (let i = 0; i < 40 && !X.J('!!window.__wb'); i++) await sleep(50);
    return X.J('window.__wb');
  };
  // PDF : ce que jspdf-autotable reçoit (en-têtes, corps, pied), tableau par tableau
  const pdfDe = async (X, id, parPage) => {
    if (!X.J('!!(window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API.autoTable)')) { X.I('chargerJsPDF()'); for (let i = 0; i < 80 && !X.J('!!(window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API.autoTable)'); i++) await sleep(100); }
    X.I(`(() => { const A = window.jspdf.jsPDF.API; if (!A.__p137) { const o = A.autoTable; A.autoTable = function (x) { window.__at.push({ head: x.head, body: x.body, foot: x.foot || null }); return o.apply(this, arguments); }; A.__p137 = true; } window.__at = []; })()`);
    const n = X.E.fichiers.length; X.I(`pdfTableau(S.tableaux.find(t => t.id === ${id}), ${parPage})`);
    for (let i = 0; i < 100 && !X.E.fichiers.slice(n).some(f => f.type === 'pdf'); i++) await sleep(100);
    return X.J('window.__at');
  };
  const T7 = await widget(js), V7 = ancienJs ? await widget(ancienJs) : null;
  const inscrits = T7.J("trierEleves(S.eleves.filter(estInscrit)).map(e => ({ d: String(e[COL.dossier]), n: e[COL.nom], p: e[COL.prenom], c: e[COL.classe] }))");
  const classesT = [...new Set(inscrits.map(x => x.c))], cA = classesT[0], cB = classesT[1];
  const parClasse = c => inscrits.filter(x => x.c === c);
  const confBase = { sources: ['nom', 'prenom', 'classe', 'age', 'majeur', 'pap'], colonnes: [{ id: 'cN1', nom: 'Montant', type: 'nombre', choix: '' }, { id: 'cC', nom: 'Rendu', type: 'case', choix: '' },
    { id: 'cT', nom: 'Remarque', type: 'texte', choix: '' }, { id: 'cX', nom: 'Suite', type: 'choix', choix: 'Oui, Non' }], classes: [cA, cB], regimes: [], cible: 'classes', eleves: [], dossier: '',
    proprietaire: null, partage: { mode: 'tous', lecture: [], modification: [] }, couleur: '' };
  const vals0 = [[parClasse(cA)[0].d, 'cN1', '12,5'], [parClasse(cA)[0].d, 'cC', 'Oui'], [parClasse(cA)[1].d, 'cT', '=1+1'], [parClasse(cB)[0].d, 'cX', 'Non'], [parClasse(cB)[1].d, 'cN1', '-3']];
  const id0 = await creerTableau(T7, 'Essai P137', confBase, vals0), idV = V7 ? await creerTableau(V7, 'Essai P137', confBase, vals0) : null;
  const ecartsT = [];
  for (const [q, f] of [['', ''], [parClasse(cA)[0].n, ''], ['', cB]]) {
    await ouvrirTableau(T7, id0, q, f); if (V7) await ouvrirTableau(V7, idV, q, f);
    if (!V7 || pageTab(T7) !== pageTab(V7)) ecartsT.push(`affichage (filtre « ${q} », onglet « ${f} »)`);
    const [c1, c2] = [await csvDe(T7, id0), V7 ? await csvDe(V7, idV) : null]; if (!c1 || c1 !== c2) ecartsT.push(`CSV (onglet « ${f} »)`);
    const [x1, x2] = [await excelDe(T7, id0), V7 ? await excelDe(V7, idV) : null]; if (!x1 || JSON.stringify(x1) !== JSON.stringify(x2)) ecartsT.push(`Excel (onglet « ${f} »)`);
    for (const pp of [true, false]) { const [p1, p2] = [await pdfDe(T7, id0, pp), V7 ? await pdfDe(V7, idV, pp) : null]; if (!p1 || !p1.length || JSON.stringify(p1) !== JSON.stringify(p2)) ecartsT.push(`PDF (onglet « ${f} », une classe par page : ${pp})`); }
  }
  verifier(V7 && !ecartsT.length && T7.J(`configTableau(S.tableaux.find(t => t.id === ${id0}))`) === V7.J(`configTableau(S.tableaux.find(t => t.id === ${idV}))`),
    'tableau sans total ni colonne calculée : page du tableau (toutes classes, filtre, onglet de classe), CSV, Excel et PDF (une classe par page ou non) identiques à l’alpha 0.73.11, et même Config écrite', ecartsT.join(' | '));
  verifier(!T7.E.d.querySelector('#tab-pied') && !T7.E.d.querySelector('.ligne-total') && !T7.E.d.querySelector('td.calc'), 'sans réglage : ni ligne de total, ni sous-total, ni colonne calculée');
  if (V7) V7.E.fermer();

  titre('P137 · Chaque sorte de total, sur des valeurs connues (virgule, cases vides, « oui »/« non », textes, valeur non numérique)');
  // quatre élèves choisis dans deux classes : A1, A2 (classe A), B1, B2 (classe B)
  const [A1, A2] = parClasse(cA), [B1, B2] = parClasse(cB), quatre = [A1, A2, B1, B2];
  const confTot = { ...confBase, cible: 'eleves', eleves: quatre.map(x => x.d), classes: [],
    colonnes: [{ id: 'cN1', nom: 'Montant', type: 'nombre', choix: '' }, { id: 'cN2', nom: 'Payé', type: 'nombre', choix: '' }, { id: 'cC', nom: 'Rendu', type: 'case', choix: '' },
      { id: 'cT', nom: 'Remarque', type: 'texte', choix: '' }, { id: 'cX', nom: 'Suite', type: 'choix', choix: 'Oui, Non' }],
    calculees: [{ id: 'kS', nom: 'Montant + payé', op: 'somme', a: 'cN1', b: 'cN2' }, { id: 'kD', nom: 'Reste <b>dû</b>', op: 'difference', a: 'cN1', b: 'cN2' }],
    totaux: { 's:classe': 'remplies', 's:age': 'moyenne', 's:majeur': 'oui', 's:pap': 'remplies', 'c:cN1': 'somme', 'c:cN2': 'moyenne', 'c:cC': 'oui', 'c:cT': 'remplies', 'c:cX': 'oui', 'k:kS': 'somme', 'k:kD': 'moyenne' } };
  // « abc » : valeur non numérique écrite dans Grist à la main (ignorée par les sommes, rend la colonne calculée vide)
  const valsTot = [[A1.d, 'cN1', '12,5'], [A1.d, 'cN2', '2'], [A1.d, 'cC', 'Oui'], [A1.d, 'cT', 'oui'], [A1.d, 'cX', 'Oui'],
    [A2.d, 'cN1', '3'], [A2.d, 'cT', 'Non'], [A2.d, 'cX', 'Non'],
    [B1.d, 'cN2', '1,25'], [B1.d, 'cC', 'Oui'], [B1.d, 'cX', 'oui'],
    [B2.d, 'cN1', 'abc'], [B2.d, 'cN2', '4'], [B2.d, 'cT', 'OUI ']];
  const idT = await creerTableau(T7, 'Totaux P137', confTot, valsTot);
  await ouvrirTableau(T7, idT);
  const pied = () => [...T7.E.d.querySelectorAll('#tab-pied tr.ligne-total > *')].map(c => c.textContent);
  const entetesT = [...T7.E.d.querySelectorAll('table.travail thead th')].map(h => h.textContent.replace(/\s*\(.*\)\s*$/, '').trim());
  const col = (L, nom) => L[entetesT.indexOf(nom)];
  const P0 = pied(), ages = quatre.map(x => T7.J(`age(S.eleves.find(e => String(e[COL.dossier]) === ${JSON.stringify(x.d)})[COL.naissance])`));
  const moyAge = T7.J(`nombreFr(${ages.reduce((a, b) => a + b, 0) / 4}, 2)`), nMaj = ages.filter(a => a >= 18).length;
  verifier(P0.length === entetesT.length && P0[0] === 'Total des 4 lignes affichées' && col(P0, 'Classe') === 'Remplies : 4' && col(P0, 'Âge') === `Moyenne : ${moyAge}` && col(P0, 'Majeur') === `Oui : ${nMaj}`,
    `informations élève : cases remplies (4), moyenne d’âge (${moyAge}), nombre de « oui » (${nMaj}) ; le libellé dit « Total des 4 lignes affichées »`, JSON.stringify(P0));
  verifier(col(P0, 'Montant') === 'Somme : 15,5' && col(P0, 'Payé') === 'Moyenne : 2,42' && col(P0, 'Rendu') === 'Oui : 2' && col(P0, 'Remarque') === 'Remplies : 3' && col(P0, 'Suite') === 'Oui : 2',
    'colonnes de travail : somme 12,5 + 3 = 15,5 (« abc » et case vide ignorés), moyenne (2 + 1,25 + 4) / 3 = 2,42, cases cochées 2, cases remplies 3 (« oui », « Non », « OUI »), « oui » 2 (Oui, oui ; pas Non)', JSON.stringify(P0));
  const calc = x => [...T7.E.d.querySelectorAll(`#tab-corps td.calc[data-dossier="${x.d}"]`)].map(td => td.textContent);
  verifier(JSON.stringify(quatre.map(calc)) === JSON.stringify([['14,5', '10,5'], ['3', '3'], ['1,25', '-1,25'], ['', '']]) && col(P0, 'Montant + payé') === 'Somme : 18,75' && col(P0, 'Reste <b>dû</b>') === 'Moyenne : 4,08',
    'colonnes calculées : somme et différence par élève (case vide = 0 ; « abc » : résultat vide) ; leurs totaux (somme 18,75, moyenne 4,08)', JSON.stringify(quatre.map(calc)));
  verifier(!T7.E.d.querySelector('table.travail thead b') && /Reste <b>dû<\/b>/.test(T7.E.T('table.travail thead')) && T7.E.d.querySelectorAll('#tab-corps td.calc input, #tab-corps td.calc select').length === 0,
    'nom de colonne calculée échappé (aucune balise interprétée) ; une colonne calculée ne se saisit pas');
  verifier(col(P0, 'PAP') === '' && T7.J('totauxPermis({ prot: true, nombre: true })').length === 0 && T7.J('texteTotal({ val: () => NON_COMMUNIQUE }, "remplies", [1, 2])') === 'non communiqué',
    'information protégée (PAP) : aucun total, même lue par le profil et même demandé dans la Config ; une valeur « non communiqué » (colonne refusée) donne « non communiqué », jamais un nombre');
  T7.I('window.__sv = { a: S.profilsActifs, p: S.profil, d: S.droits, dp: S.droitsProfils }'); T7.profil('Intendance'); await ouvrirTableau(T7, idT);
  verifier(!/PAP/.test(T7.E.T('table.travail thead')) && pied().length === entetesT.length - 1 && !pied().some(x => /non communiqué/.test(x)) && pied()[0] === 'Total des 4 lignes affichées',
    'profil qui ne lit pas les besoins particuliers (intendance) : ni colonne PAP, ni total pour elle ; les autres totaux restent', JSON.stringify(pied()));
  T7.I('S.profilsActifs = window.__sv.a; S.profil = window.__sv.p; S.droits = window.__sv.d; S.droitsProfils = window.__sv.dp');

  titre('P137 · Sous-totaux par classe, filtre et onglet de classe');
  T7.I(`S.tableaux.find(t => t.id === ${idT}).sousTotaux = true`); await ouvrirTableau(T7, idT);
  const sous = () => [...T7.E.d.querySelectorAll('#tab-corps tr.ligne-total')].map(r => [...r.children].map(c => c.textContent));
  const S0 = sous(), ordreLignes = [...T7.E.d.querySelectorAll('#tab-corps tr')].map(r => r.classList.contains('ligne-total') ? 'S' : 'E').join('');
  verifier(S0.length === 2 && ordreLignes === 'EESEES' && S0[0][0] === `Sous-total ${T7.J(`courtClasse(${JSON.stringify(cA)})`)} : 2 lignes` && col(S0[0], 'Montant') === 'Somme : 15,5' && col(S0[1], 'Montant') === 'Somme : 0'
    && col(S0[0], 'Payé') === 'Moyenne : 2' && col(S0[1], 'Payé') === 'Moyenne : 2,63' && col(S0[1], 'Suite') === 'Oui : 1' && pied()[0] === 'Total des 4 lignes affichées',
    'sous-totaux : une ligne après les élèves de chaque classe (classe A : somme 15,5, moyenne 2 ; classe B : somme 0, moyenne 2,63), puis le total', JSON.stringify(S0));
  // Entrée dans la dernière case de la classe A passe à la première case de la classe B (le sous-total est sauté)
  const dernierA = T7.E.d.querySelector(`#tab-corps td.t[data-dossier="${A2.d}"][data-col="cN1"] input`); dernierA.focus();
  dernierA.dispatchEvent(new T7.E.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  verifier(T7.E.d.activeElement === T7.E.d.querySelector(`#tab-corps td.t[data-dossier="${B1.d}"][data-col="cN1"] input`), 'Entrée : passe à la ligne suivante de la même colonne en sautant le sous-total');
  await ouvrirTableau(T7, idT, A1.n);
  const nA1 = T7.J(`S.tabAffiches.length`);
  verifier(pied()[0] === `${nA1 > 1 ? `Total des ${nA1} lignes affichées` : 'Total de 1 ligne affichée'} · filtre « ${A1.n} »` && (nA1 > 1 || col(pied(), 'Montant') === 'Somme : 12,5'),
    'filtre des lignes : le total ne porte que sur les lignes affichées et le dit (nombre de lignes, texte du filtre)', JSON.stringify(pied()));
  await ouvrirTableau(T7, idT, '', cB);
  verifier(sous().length === 0 && pied()[0] === `Total des 2 lignes affichées (${T7.J(`courtClasse(${JSON.stringify(cB)})`)})` && col(pied(), 'Payé') === 'Moyenne : 2,63',
    'onglet d’une classe : le total de cette classe seulement, sans sous-total, et le libellé nomme la classe', JSON.stringify(pied()));

  titre('P137 · Les totaux suivent la saisie');
  await ouvrirTableau(T7, idT);
  const cible = T7.E.d.querySelector(`#tab-corps td.t[data-dossier="${A2.d}"][data-col="cN2"] input`); cible.focus(); cible.value = '0,5';
  cible.dispatchEvent(new T7.E.w.Event('change', { bubbles: true })); await sleep(400);
  verifier(col(pied(), 'Payé') === 'Moyenne : 1,94' && JSON.stringify(calc(A2)) === JSON.stringify(['3,5', '2,5']) && col(sous()[0], 'Payé') === 'Moyenne : 1,25' && T7.E.d.activeElement === cible,
    'une case saisie (0,5) : moyenne, sous-total et colonnes calculées de la ligne mis à jour, le curseur reste dans la case', JSON.stringify([pied(), calc(A2)]));

  titre('P137 · Mêmes totaux dans le CSV, Excel et le PDF ; cellule de total CSV protégée ; aucune formule');
  const csvT = await csvDe(T7, idT), lignesCSV = csvT.replace(/^﻿/, '').split('\r\n').map(l => l.slice(1, -1).split('";"').map(x => x.replace(/""/g, '"')));
  const xlT = await excelDe(T7, idT), XLSXn = require('xlsx');
  const feuilleXl = n => XLSXn.utils.sheet_to_json(xlT.Sheets[n], { header: 1, defval: '', raw: false });
  const at = await pdfDe(T7, idT, true), pdfL = [at[0].head[0], ...at.flatMap(x => x.body.filter(l => l.some(v => v !== ''))), ...(at[at.length - 1].foot || [])];
  const libTot = 'Total des 4 lignes';
  verifier(lignesCSV.length === 8 && JSON.stringify(lignesCSV[0]) === JSON.stringify(entetesT) && lignesCSV[7][0] === libTot && col(lignesCSV[7], 'Montant') === 'Somme : 15,5' && col(lignesCSV[7], 'Payé') === 'Moyenne : 1,94'
    && /^Sous-total /.test(lignesCSV[3][0]) && /^Sous-total /.test(lignesCSV[6][0]) && col(lignesCSV[6], 'Payé') === 'Moyenne : 2,63',
    'CSV : élèves, un sous-total après chaque classe, puis « Total des 4 lignes » (lignes exportées), écrits comme des valeurs', JSON.stringify(lignesCSV.slice(3)));
  verifier(JSON.stringify(feuilleXl('Toutes les classes')) === JSON.stringify(lignesCSV) && JSON.stringify(pdfL.map(l => l.map(String))) === JSON.stringify(lignesCSV),
    'Excel (onglet « Toutes les classes ») et PDF (corps et pied) : exactement les mêmes lignes et les mêmes totaux que le CSV (P26)', JSON.stringify([feuilleXl('Toutes les classes').slice(-1), pdfL.slice(-1)]));
  const xlB = feuilleXl(xlT.SheetNames[2]);
  // reprise après relecture (alpha 0.73.12) : la feuille « Toutes les classes », qui a des sous-totaux, n'a plus de filtre automatique (un tri dans
  // Excel mêlerait les sous-totaux aux élèves) ; la ligne de total reste hors du filtre automatique, vérifié sur un onglet de classe
  verifier(xlT.SheetNames.length === 3 && xlB.length === 4 && xlB[3][0] === 'Total des 2 lignes' && col(xlB[3], 'Payé') === 'Moyenne : 2,63' && !xlT.Sheets['Toutes les classes']['!autofilter']
    && xlT.Sheets[xlT.SheetNames[2]]['!autofilter'].ref === `A1:${XLSXn.utils.encode_col(entetesT.length - 1)}3`,
    'Excel : chaque onglet de classe a le total de sa classe, hors du filtre automatique ; la feuille « Toutes les classes » (sous-totaux) n’a pas de filtre automatique', JSON.stringify([xlB[3], xlT.Sheets['Toutes les classes']['!autofilter'], xlT.Sheets[xlT.SheetNames[2]]['!autofilter']]));
  const cellules = Object.values(xlT.Sheets).flatMap(ws => Object.entries(ws).filter(([k]) => !k.startsWith('!')).map(([, c]) => c));
  const lignesTotXl = Object.values(xlT.Sheets).flatMap(ws => { const r = XLSXn.utils.decode_range(ws['!ref']); return Array.from({ length: r.e.c + 1 }, (_, c) => ws[XLSXn.utils.encode_cell({ r: r.e.r, c })]).filter(Boolean); });
  verifier(cellules.length > 0 && cellules.every(c => !c.f) && lignesTotXl.length && lignesTotXl.every(c => c.t === 's'), 'Excel : aucune formule dans aucune cellule ; les cellules de total sont des textes (type s), écrites comme des valeurs');
  const atS = await pdfDe(T7, idT, false);
  verifier(atS.length >= 1 && JSON.stringify([atS[0].head[0], ...atS.flatMap(x => x.body.filter(l => l.some(v => v !== ''))), ...(atS[atS.length - 1].foot || [])].map(l => l.map(String))) === JSON.stringify(lignesCSV) && atS.slice(0, -1).every(x => !x.foot),
    'PDF sans « une classe par page » : mêmes lignes, le total une seule fois en pied du dernier tableau');
  // P137 : sous-totaux en gras et pied unique même quand le modèle coupe le tableau à chaque classe
  const D = T7.J(`(() => { const s = sectionsTravail('T', ['a', 'b'], [['A', [['1', '2']]], ['B', [['3', '4']]]], false, { lignesVides: 1, colonnesVides: 1 }, {}, { sous: [['sA', 'x'], ['sB', 'y']], total: ['Tot', 'z'] });
    const g = decouperParGroupe(s[0]); return { lignes: s[0].lignes, gras: s[0].lignes.map((_, i) => s[0].gras(i)), pied: s[0].pied, g: g.map(x => ({ n: x.lignes.length, gras: x.lignes.map((_, i) => !!x.gras(i)), pied: x.pied })),
      sans: JSON.stringify(sectionsTravail('T', ['a'], [['A', [['1']]]], true, {}, {})) }; })()`);
  verifier(JSON.stringify(D.lignes) === JSON.stringify([['1', '2', ''], ['sA', 'x', ''], ['', '', ''], ['3', '4', ''], ['sB', 'y', ''], ['', '', '']]) && JSON.stringify(D.gras) === '[false,true,false,false,true,false]'
    && JSON.stringify(D.pied) === '["Tot","z",""]' && D.g.length === 2 && JSON.stringify(D.g[1].gras) === '[false,true,false]' && D.g[0].pied === null && JSON.stringify(D.g[1].pied) === '["Tot","z",""]' && !/gras|pied/.test(D.sans),
    'PDF (moteur) : sous-total avant les lignes vides, en gras, colonne vide complétée ; découpé par classe, le total n’est que sous le dernier groupe ; sans totaux, sections d’avant', JSON.stringify(D));
  // la cellule de total passe par celluleCSV comme les autres : un libellé qui commencerait par « = » serait neutralisé
  T7.I("window.__lib = TOTAUX_TAB.somme[1]; TOTAUX_TAB.somme[1] = '=1+1'");
  const csvF = await csvDe(T7, idT); T7.I('TOTAUX_TAB.somme[1] = window.__lib');
  verifier(/"'=1\+1 : 15,5"/.test(csvF) && !/";"=1\+1/.test(csvF), 'CSV : une cellule de total passe par celluleCSV (un « = » en tête reçoit l’apostrophe)', csvF.split('\r\n').slice(-1)[0]);
  const m08 = fs.readFileSync(path.join(RACINE, 'src/js/08_section_08_tableaux_de_travail_stockage.js'), 'utf8');
  verifier(!/\beval\s*\(|new Function|isFormula:\s*true|\.f\s*=/.test(m08) && !/"=|'=/.test(T7.J(`configTableau(S.tableaux.find(t => t.id === ${idT}))`)),
    'aucune formule : ni eval, ni new Function, ni colonne formule, ni formule Excel dans le module des tableaux ; la Config ne garde que des choix');
  const relu = T7.J(`normaliserConfigTableau({ totaux: { __proto__: 'somme', 's:nom': 'formule', 'c:cN1': 'somme', 'x:y': 'oui', 'c:cN2': '=SUM(A1)' }, sousTotaux: 'oui',
    calculees: [{ id: 'k1', nom: '<i>x</i>', op: '=A1*2', a: 'cN1', b: 'cN2' }, { id: 'k2', nom: 'y', op: 'difference', a: 'cN1', b: '=A1' }, 'k3'] })`);
  verifier(JSON.stringify(relu.totaux) === '{"c:cN1":"somme"}' && relu.sousTotaux === false && relu.calculees.length === 1 && relu.calculees[0].op === 'somme' && relu.calculees[0].nom === '<i>x</i>',
    'Config relue (modifiable à la main dans Grist) : sortes de total, opérations et identifiants inconnus écartés ; aucune formule gardée', JSON.stringify(relu));

  titre('P137 · Éditeur : des listes, aucun champ de formule ; enregistré avec la définition du tableau');
  T7.I(`(() => { const t = S.tableaux.find(x => x.id === ${idT}); S.tableauId = t.id; })()`); await ouvrirTableau(T7, idT);
  await T7.clic('#tab-modifier', 300);
  const zt = T7.E.d.querySelector('#ed-totaux');
  const champsTexte = [...zt.querySelectorAll('input:not([type=checkbox]), textarea')];
  verifier(!!zt && !zt.querySelector('textarea') && champsTexte.length === 2 && champsTexte.every(x => x.dataset.calcChamp === 'nom') && !zt.querySelector('[data-total="s:pap"]')
    && [...zt.querySelectorAll('select[data-total]')].every(s => s.getAttribute('aria-label')) && [...zt.querySelectorAll('.col-calcul[data-k="0"] select[data-calc-champ=a] option')].map(o => o.textContent).join('|') === 'Montant|Payé',
    'éditeur : totaux et colonnes calculées choisis dans des listes (seul champ texte : le nom de la colonne calculée) ; aucune liste de total pour PAP ; opérandes : les colonnes « Nombre »');
  const choisirTot = (k, v) => { const s = T7.E.d.querySelector(`[data-total="${k}"]`); s.value = v; s.dispatchEvent(new T7.E.w.Event('change', { bubbles: true })); };
  choisirTot('c:cT', ''); choisirTot('s:prenom', 'remplies');
  await T7.clic('#ed-calc-ajouter', 150);
  verifier(T7.E.d.activeElement && T7.E.d.activeElement.dataset.calcChamp === 'nom' && T7.J('S.brouillon.calculees.length') === 3, '« Ajouter une colonne calculée » : le curseur va dans son nom');
  await T7.clic('[data-calc-retirer="2"]', 150);
  // retirer la colonne « Payé » casse les deux colonnes calculées : l'enregistrement est refusé avec un message
  const iPaye = T7.J("S.brouillon.colonnes.findIndex(c => c.id === 'cN2')"); await T7.clic(`#ed-colonnes [data-retirer="${iPaye}"]`, 200);
  await T7.clic('#ed-enregistrer', 400);
  verifier(T7.E.S.page === 'editeur' && /Colonne calculée « Montant \+ payé »/.test(T7.E.T('#erreur')), 'une colonne calculée dont une colonne a été retirée : enregistrement refusé, avec un message', T7.E.T('#erreur'));
  T7.I(`S.brouillon = null; S.tableauId = ${idT}`); await ouvrirTableau(T7, idT); await T7.clic('#tab-modifier', 300);
  T7.E.d.querySelector('[data-total="c:cT"]').value = ''; T7.E.d.querySelector('[data-total="c:cT"]').dispatchEvent(new T7.E.w.Event('change', { bubbles: true })); choisirTot('s:prenom', 'remplies');
  await T7.clic('#ed-enregistrer', 800);
  const confE = JSON.parse(T7.E.db.Tableaux_travail.Config[T7.E.db.Tableaux_travail.id.indexOf(idT)]);
  verifier(T7.E.S.page === 'tableau' && confE.totaux['s:prenom'] === 'remplies' && !('c:cT' in confE.totaux) && !('s:pap' in confE.totaux) && confE.sousTotaux === true && confE.calculees.length === 2,
    'enregistré dans la Config du tableau (stockage existant) : totaux choisis, sous-totaux, colonnes calculées ; total d’une information protégée retiré', JSON.stringify(confE).slice(0, 400));
  await T7.clic('#tab-dupliquer', 300);
  const BD = T7.J('S.brouillon'), nN1 = BD.colonnes.find(c => c.nom === 'Montant').id, nN2 = BD.colonnes.find(c => c.nom === 'Payé').id;
  verifier(nN1 !== 'cN1' && BD.totaux[`c:${nN1}`] === 'somme' && !BD.totaux['c:cN1'] && BD.calculees.every(k => k.a === nN1 && k.b === nN2) && BD.sousTotaux === true,
    '« Dupliquer » : totaux et colonnes calculées suivent les nouvelles colonnes', JSON.stringify(BD.totaux));
  T7.I("S.brouillon = null; aller('tableaux')"); await sleep(200);
  verifier(T7.J('FAQ.eleves[2].some(x => x[2] === "elv13")') && /aucune formule à écrire/.test(T7.J('JSON.stringify(FAQ.eleves[2])')), 'aide : une question sur les totaux et les colonnes calculées (elv13)');
  const erreursT = T7.E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
  verifier(!erreursT.length, 'aucune exception (tableaux de travail)', erreursT.map(x => x.msg).join(' | '));
  T7.E.fermer();

  // ===================================================================
  // Étape « défauts » : P138 à P141. Chaque cas du constat est rejoué, à deux sessions sur le même document quand il le faut ; les cas qui se
  // reproduisent à coup sûr (P138, P139, P140) sont aussi rejoués sur l'alpha 0.73.11 publiée, pour montrer que le banc voit bien le défaut.
  titre('P138 · Recherche tapée puis autre page ouverte en moins de 140 ms : l’ancienne page n’est plus redessinée');
  const RECHERCHES = [['autorisations', '#a-q', ''], ['cahiers', '#c-q', 'cahier'], ['options', '#o-q', ''], ['publipostage', '#pp-q', ''], ['dossier', '#dsc-q', ''],
    ['examens', '#exa-q', "(() => { const c = S.classes.find(x => S.eleves.some(e => estInscrit(e) && e[COL.classe] === x.nom)); c.examen = 'Examen d’essai'; REF_CLASSES = new Map(S.classes.map(x => [x.nom, x])); S.exaOnglet = 'inscriptions'; S.exaClasse = classesExamen()[0]; })()"]];
  const rejouerRecherches = async code => {
    const R = await widget(code), res = {};
    for (const [p, sel, prep] of RECHERCHES) {
      R.I('S.service = null'); R.E.ouvrir('menu'); await sleep(100); R.E.ouvrir(p); await sleep(900);
      if (prep === 'cahier') { const b = R.E.d.querySelector('[data-cahier]'); if (b) { b.click(); await sleep(300); } } else if (prep) { R.I(prep); R.I('rendre()'); await sleep(300); }
      const i = R.E.d.querySelector(sel); if (!i) { res[p] = 'champ absent'; continue; }
      i.value = 'zz'; i.dispatchEvent(new R.E.w.Event('input', { bubbles: true })); await sleep(40); R.E.ouvrir('menu'); await sleep(400);
      res[p] = R.E.S.page === 'menu' && !R.E.d.querySelector(sel) && !!R.E.d.querySelector('#vue .tuiles') ? 'menu' : 'ancienne page redessinée';
    }
    return { R, res };
  };
  {
    const { R, res } = await rejouerRecherches(js);
    verifier(RECHERCHES.every(([p]) => res[p] === 'menu'), 'six recherches (autorisations, cahiers, options, publipostage, dossier scolaire, examens) : frappe puis accueil ouvert 40 ms après, l’accueil reste affiché', JSON.stringify(res));
    // la recherche marche toujours : page ouverte sur un onglet (examens, une classe), puis une page sans onglet
    R.E.ouvrir('examens'); await sleep(500); R.I(RECHERCHES[5][2]); R.I('rendre()'); await sleep(300);
    const nb = () => R.E.d.querySelectorAll('#vue .exa-table tbody tr').length;
    const avant = nb(), nom = R.J('candidatsExamen(S.exaClasse)[0][COL.nom]');
    let i = R.E.d.querySelector('#exa-q'); i.focus(); i.value = nom; i.dispatchEvent(new R.E.w.Event('input', { bubbles: true })); await sleep(400);
    const j = R.E.d.querySelector('#exa-q');
    verifier(R.E.S.page === 'examens' && R.J('S.exaQ') === nom && j && j.value === nom && R.E.d.activeElement === j && R.J('S.exaOnglet') === 'inscriptions' && nb() >= 1 && nb() <= avant,
      'examens, onglet « Inscription aux examens », une classe : la recherche filtre la liste après la frappe, le curseur reste dans le champ', `${avant} → ${nb()} lignes`);
    R.I("S.aQ = ''"); R.E.ouvrir('autorisations'); await sleep(600);
    const nA = R.E.d.querySelectorAll('#vue table tbody tr').length; i = R.E.d.querySelector('#a-q'); i.focus(); i.value = 'zzzz'; i.dispatchEvent(new R.E.w.Event('input', { bubbles: true })); await sleep(400);
    verifier(R.E.S.page === 'autorisations' && R.J('S.aQ') === 'zzzz' && R.E.d.activeElement === R.E.d.querySelector('#a-q') && R.E.d.querySelectorAll('#vue table tbody tr').length < nA,
      'autorisations : la recherche filtre toujours la page après la frappe', `${nA} → ${R.E.d.querySelectorAll('#vue table tbody tr').length}`);
    const errR = R.E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
    verifier(!errR.length, 'aucune exception (recherches)', errR.map(x => x.msg).join(' | ').slice(0, 400));
    R.E.fermer();
  }
  if (ancienJs) { const { R, res } = await rejouerRecherches(ancienJs);
    verifier(RECHERCHES.every(([p]) => res[p] === 'ancienne page redessinée'), 'alpha 0.73.11 : le même geste redessine l’ancienne page par-dessus l’accueil, pour les six (défaut reproduit par le banc)', JSON.stringify(res)); R.E.fermer(); }

  // ----- deux sessions sur un même document neuf : X (propriétaire) et Y (une autre personne) ; profils non installés : compte non reconnu -----
  const AUTRE = { email: 'autre.essai@educagri.fr', nom: 'Autre Essai', acces: 'owners' };
  const deuxSessions = async code => {
    const ouvrir = async opts => { const E = creer({ js: code, html, ...opts }); await E.demarrer(); await sleep(700);
      const I = s => E.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`) ?? 'null');
      const attendre = async (c, max = 15000) => { I(`window.__fini = false; window.__err = null; Promise.resolve().then(() => ${c}).then(() => { window.__fini = true; }, e => { window.__err = String(e && e.message || e); window.__fini = true; })`);
        for (let t = 0; t < max && !E.w.__fini; t += 20) await sleep(20); await sleep(40); return E.w.__err; };
      I('clearInterval(S._minuteurNotes)');
      return { E, I, J, attendre, lus: t => E.appels.parTable['lire:' + t] || 0 }; };
    const X = await ouvrir({});
    await X.attendre('Promise.all([assurerTableDossier(), assurerTableVieScolaire(), assurerTableWeekends(), assurerTablesV48()]).then(() => Promise.all([chargerDossierScolaire(), chargerVieScolaire(), chargerWeekends()]))');
    const Y = await ouvrir({ db: X.E.db, formules: X.E.formules, utilisateur: { ...AUTRE } });
    await Y.attendre('Promise.all([chargerDossierScolaire(), chargerVieScolaire(), chargerWeekends()])');
    return { X, Y, db: X.E.db, T: X.J('({ dsc: T_DSC, vsc: T_VSC, we: T_WE, corb: T_CORB })') };
  };
  const qj = JSON.stringify;
  const el = d => `S.eleves.find(e => String(e[COL.dossier]) === ${qj(d)})`;
  const enr = (d, p, champs) => `enregistrerPiece(${el(d)}, pieceDsc(${qj(p)}), ${qj(champs)})`;
  const lignesDsc = (db, T, d, p) => db[T.dsc].id.filter((_, i) => String(db[T.dsc].Dossier[i]) === d && db[T.dsc].Piece[i] === p)
    .map(id => { const i = db[T.dsc].id.indexOf(id); return { id, Statut: db[T.dsc].Statut[i], Lien: db[T.dsc].Lien[i], Validite: db[T.dsc].Validite[i], Note: db[T.dsc].Note[i], Donnees: db[T.dsc].Donnees[i], par: db[T.dsc].Modifie_par[i] }; });
  const lignesExa = (db, T) => db[T.dsc].Dossier.map((x, i) => (x === '_examens' ? { id: db[T.dsc].id[i], Donnees: db[T.dsc].Donnees[i] } : null)).filter(Boolean);
  // P139, puis P140 : mêmes gestes sur l'alpha 0.73.11 (défaut reproduit) et sur cette version
  const scenarioDsc = async code => {
    const { X, Y, db, T } = await deuxSessions(code), o = {};
    const ds = X.J('S.eleves.filter(estInscrit).slice(0, 8).map(e => String(e[COL.dossier]))'), ps = X.J('refDossier().pieces.slice(0, 3).map(p => p.id)');
    const cl = X.J('[...new Set(S.eleves.filter(estInscrit).map(e => e[COL.classe]).filter(Boolean))].slice(0, 4)');
    o.moi = [X.J('S.moiExact'), Y.J('S.moiExact')]; o.cl = cl;
    // P139, premier enregistrement de la session : Y crée la pièce ; X, qui l'avait lue avant, l'enregistre à son tour
    await Y.attendre(enr(ds[0], ps[0], { statut: 'verifier', note: 'saisie de Y (essai)' }));
    let n = X.lus(T.dsc); o.err1 = await X.attendre(enr(ds[0], ps[0], { statut: 'recu' })); o.lect1 = X.lus(T.dsc) - n;
    o.l1 = lignesDsc(db, T, ds[0], ps[0]);
    // « ↶ Annuler » de X rend la ligne telle que Grist l'avait avant son écriture (état d'avant : la table lue juste avant)
    n = X.lus(T.dsc); await X.attendre('annulerDerniere()'); o.lectAnn1 = X.lus(T.dsc) - n; o.l1ann = lignesDsc(db, T, ds[0], ps[0]); o.errAnn1 = X.E.erreurAffichee();
    // P139, compte non reconnu, après un premier enregistrement : Y crée une autre pièce, X l'enregistre
    await X.attendre(enr(ds[1], ps[0], { statut: 'recu' }));
    await Y.attendre(enr(ds[2], ps[1], { statut: 'verifier' }));
    o.err2 = await X.attendre(enr(ds[2], ps[1], { statut: 'recu' })); o.l2 = lignesDsc(db, T, ds[2], ps[1]);
    // P139, dates limites : Y crée la ligne des dates ; X, dont la copie ne la connaît pas, pose une autre date
    await Y.attendre(`enregistrerDateLimite(${qj(cl[0])}, '10/11/2026')`);
    o.errD = await X.attendre(`enregistrerDateLimite(${qj(cl[1])}, '12/11/2026')`); o.d = lignesExa(db, T).map(x => x.Donnees);
    const lexa0 = lignesExa(db, T);   // ligne(s) retirée(s) pour la suite (P140 part d'un document sans ligne de dates)
    await X.attendre(`appliquerActions([['BulkRemoveRecord', T_DSC, ${qj(lexa0.map(x => x.id))}]], { sansAnnulation: true, sansCorbeille: true }).then(() => chargerDossierScolaire())`);
    await Y.attendre('chargerDossierScolaire()');
    // P140 (a) : X crée une pièce, Y la complète (lien, date de validité, note), X annule
    X.I("erreur('')"); await X.attendre(enr(ds[3], ps[0], { statut: 'recu' }));
    const corb0 = (db[T.corb] || { id: [] }).id.length;
    await Y.attendre('chargerDossierScolaire()'); await Y.attendre(enr(ds[3], ps[0], { statut: 'recu', lien: 'https://exemple.fr/document-essai', validite: '31/12/2027', note: 'complétée par Y (essai)' }));
    n = X.lus(T.dsc); o.annAvantA = X.J('S.annulations.length'); await X.attendre('annulerDerniere()'); await sleep(100);
    o.la = lignesDsc(db, T, ds[3], ps[0]); o.msgA = X.E.erreurAffichee(); o.corbA = (db[T.corb] || { id: [] }).id.length - corb0; o.lectA = X.lus(T.dsc) - n;
    o.memA = X.J(`(r => r ? r.Note : null)(S.dsc.get(${qj(`${ds[3]}|${ps[0]}`)}))`); o.annuleA = X.J('S.annulations.length');
    // P140 (b) : X crée une pièce que personne ne touche, puis annule : la ligne est supprimée comme avant
    X.I("erreur('')"); await X.attendre(enr(ds[4], ps[0], { statut: 'recu', note: 'seule (essai)' }));
    n = X.lus(T.dsc); await X.attendre('annulerDerniere()'); await sleep(100);
    o.lb = lignesDsc(db, T, ds[4], ps[0]); o.msgB = X.E.erreurAffichee(); o.lectB = X.lus(T.dsc) - n; o.memB = X.J(`S.dsc.has(${qj(`${ds[4]}|${ps[0]}`)})`);
    // P140 (b bis) : même contenu réenregistré par Y (seul Modifie_par change) : X, reconnu, refuse aussi
    X.I('S.moiExact = "proprietaire@educagri.fr"; S.moi = S.moiExact; erreur("")');
    await X.attendre(enr(ds[5], ps[0], { statut: 'recu' }));
    const lig = lignesDsc(db, T, ds[5], ps[0])[0];
    if (lig) await Y.attendre(`appliquerActions([['UpdateRecord', T_DSC, ${lig.id}, { Statut: 'recu' }]], { sansAnnulation: true })`);
    await X.attendre('annulerDerniere()'); await sleep(100);
    o.lbb = lignesDsc(db, T, ds[5], ps[0]); o.msgBB = X.E.erreurAffichee(); o.parBB = lig ? lignesDsc(db, T, ds[5], ps[0]).map(x => x.par) : [];
    // P140 (b ter) : la relecture de contrôle échoue (demande perdue) : rien n'est annulé, l'action reste proposée ; le second essai passe
    X.I("erreur('')"); await X.attendre(enr(ds[6], ps[0], { statut: 'recu' }));
    const apiX = X.E.w.grist.docApi, fX = apiX.fetchTable; let perdre = 1;
    apiX.fetchTable = async (...x) => { if (perdre > 0 && x[0] === T.dsc) { perdre--; throw new Error('demande perdue (essai)'); } return fX(...x); };
    const nAnn = X.J('S.annulations.length'); await X.attendre('annulerDerniere()'); await sleep(100);
    o.perdue = { msg: X.E.erreurAffichee(), garde: X.J('S.annulations.length') === nAnn, lignes: lignesDsc(db, T, ds[6], ps[0]).length };
    apiX.fetchTable = fX; X.I("erreur('')"); await X.attendre('annulerDerniere()'); await sleep(100);
    o.perdue.apres = lignesDsc(db, T, ds[6], ps[0]).length;
    X.I('S.moiExact = null; S.moi = null');
    // P140 (c) dates limites : création seule puis annulation (ligne supprimée comme avant)
    X.I("erreur('')"); await X.attendre(`enregistrerDateLimite(${qj(cl[0])}, '15/11/2026')`); o.c0 = lignesExa(db, T).length;
    await X.attendre('annulerDerniere()'); await sleep(100); o.c0ann = lignesExa(db, T).length; o.msgC0 = X.E.erreurAffichee();
    // (c) X crée la ligne (date de la classe 1), Y la relit et y pose deux autres dates, X annule
    await X.attendre(`enregistrerDateLimite(${qj(cl[0])}, '15/11/2026')`); await Y.attendre('chargerDossierScolaire()');
    o.errY1 = await Y.attendre(`enregistrerDateLimite(${qj(cl[1])}, '20/11/2026')`); o.errY2 = await Y.attendre(`enregistrerDateLimite(${qj(cl[2])}, '22/11/2026')`);
    o.cAvant = lignesExa(db, T).map(x => x.Donnees);
    await X.attendre('annulerDerniere()'); await sleep(100);
    o.cApres = lignesExa(db, T).map(x => x.Donnees); o.msgC = X.E.erreurAffichee(); o.memC = X.J(`[dateLimiteExamen(${qj(cl[0])}), dateLimiteExamen(${qj(cl[1])}), dateLimiteExamen(${qj(cl[2])})]`);
    // (c bis) Y change ensuite la date de la même classe que X : seule cette date était à retirer, elle n'y est plus ; refusé
    const lexa = lignesExa(db, T);
    if (lexa.length) await X.attendre(`appliquerActions([['BulkRemoveRecord', T_DSC, ${qj(lexa.map(x => x.id))}]], { sansAnnulation: true, sansCorbeille: true }).then(() => chargerDossierScolaire())`);
    await Y.attendre('chargerDossierScolaire()'); X.I("erreur('')");
    await X.attendre(`enregistrerDateLimite(${qj(cl[3])}, '01/12/2026')`); await Y.attendre('chargerDossierScolaire()'); await Y.attendre(`enregistrerDateLimite(${qj(cl[3])}, '05/12/2026')`);
    await X.attendre('annulerDerniere()'); await sleep(100);
    o.cbis = lignesExa(db, T).map(x => x.Donnees); o.msgCbis = X.E.erreurAffichee();
    o.erreurs = [...X.E.erreurs, ...Y.E.erreurs].filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg)).map(x => x.msg);
    X.E.fermer(); Y.E.fermer();
    return o;
  };
  titre('P139 · Dossier scolaire lu avant d’écrire dans tous les cas : aucune ligne en double à deux');
  const NV = await scenarioDsc(js), AN = ancienJs ? await scenarioDsc(ancienJs) : null;
  verifier(NV.moi.join() === ',' , 'deux sessions (X propriétaire, Y une autre personne), profils non installés : compte non reconnu pour les deux', NV.moi.join());
  verifier(!NV.err1 && NV.l1.length === 1 && NV.l1[0].Statut === 'recu' && NV.lect1 === 2, `premier enregistrement de la session : la pièce créée par Y est modifiée, pas créée une seconde fois (1 ligne ; ${NV.lect1} lectures : avant et après l’écriture)`, JSON.stringify([NV.err1, NV.l1, NV.lect1]));
  verifier(NV.l1ann.length === 1 && NV.l1ann[0].Statut === 'verifier' && NV.l1ann[0].Note === 'saisie de Y (essai)' && !NV.errAnn1, '« ↶ Annuler » : la ligne revient telle que Grist l’avait avant l’écriture de X (état d’avant transmis par la lecture d’avant écriture)', JSON.stringify(NV.l1ann));
  verifier(!NV.err2 && NV.l2.length === 1 && NV.l2[0].Statut === 'recu', 'compte non reconnu, après un premier enregistrement : la pièce créée entre-temps par Y est modifiée (1 ligne)', JSON.stringify(NV.l2));
  verifier(!NV.errD && NV.d.length === 1 && /10\/11\/2026/.test(NV.d[0]) && /12\/11\/2026/.test(NV.d[0]), 'dates limites : X, dont la copie ne connaissait pas la ligne créée par Y, la complète (1 seule ligne de dates, les deux dates)', JSON.stringify(NV.d));
  if (AN) verifier(AN.l1.length === 2 && AN.l2.length === 2 && AN.d.length === 2, 'alpha 0.73.11 : les mêmes gestes créaient chaque fois une seconde ligne (défaut reproduit par le banc)', JSON.stringify([AN.l1.length, AN.l2.length, AN.d.length]));
  titre('P140 · « ↶ Annuler » une création : la ligne est relue avant d’être supprimée');
  const MSG = 'Une autre personne a complété cette ligne depuis : elle n’est pas supprimée. Corrige-la à la main si besoin.';
  verifier(NV.la.length === 1 && NV.la[0].Lien === 'https://exemple.fr/document-essai' && NV.la[0].Validite === '31/12/2027' && NV.la[0].Note === 'complétée par Y (essai)' && NV.msgA.includes(MSG) && NV.corbA === 0,
    'pièce créée par X, complétée par Y (lien, validité, note) : l’annulation de X est refusée avec le message, la ligne reste intacte dans Grist', JSON.stringify([NV.la, NV.msgA, NV.corbA]));
  verifier(NV.memA === 'complétée par Y (essai)' && NV.annuleA === NV.annAvantA - 1, 'après le refus : la copie de X montre la ligne complétée par Y ; l’action refusée n’est plus proposée à l’annulation', JSON.stringify([NV.memA, NV.annAvantA, NV.annuleA]));
  verifier(NV.lb.length === 0 && !NV.msgB && NV.memB === false && NV.lectB >= 1, `pièce créée que personne n’a touchée : « ↶ Annuler » la supprime comme avant (${NV.lectB} lectures, dont la relecture de contrôle)`, JSON.stringify([NV.lb, NV.msgB, NV.memB, NV.lectB]));
  verifier(NV.lbb.length === 1 && NV.msgBB.includes(MSG) && /autre\.essai@educagri\.fr/.test(NV.parBB[0] || ''), 'même contenu réenregistré par Y (seul Modifie_par change) : X, reconnu, refuse aussi l’annulation', JSON.stringify([NV.lbb, NV.msgBB]));
  verifier(/n’a pas pu être relue/.test(NV.perdue.msg) && NV.perdue.garde && NV.perdue.lignes === 1 && NV.perdue.apres === 0, 'relecture de contrôle perdue : rien n’est annulé et le message le dit, l’action reste proposée ; le second essai la supprime', JSON.stringify(NV.perdue));
  verifier(NV.c0 === 1 && NV.c0ann === 0 && !NV.msgC0, 'dates limites : la ligne créée par X, que personne n’a touchée, est supprimée par « ↶ Annuler » comme avant');
  const datesC = NV.cApres.length === 1 ? JSON.parse(NV.cApres[0]).classes : null;
  verifier(NV.cAvant.length === 1 && NV.cApres.length === 1 && !(datesC[NV.cl[0]] || {}).dateLimite && (datesC[NV.cl[1]] || {}).dateLimite === '20/11/2026' && (datesC[NV.cl[2]] || {}).dateLimite === '22/11/2026' && !NV.msgC && NV.memC.join() === ',20/11/2026,22/11/2026',
    'dates limites : X crée la ligne, Y y ajoute deux dates, X annule : seule la date de X est retirée, la ligne et les dates de Y restent', JSON.stringify([NV.cApres, NV.msgC, NV.memC]));
  verifier(NV.cbis.length === 1 && /05\/12\/2026/.test(NV.cbis[0]) && NV.msgCbis.includes(MSG), 'dates limites : Y a changé depuis la date de la même classe : l’annulation est refusée, la date de Y reste', JSON.stringify([NV.cbis, NV.msgCbis]));
  if (AN) verifier(AN.la.length === 0 && AN.cAvant.length === 1 && AN.cApres.length === 0, 'alpha 0.73.11 : la ligne complétée par Y était supprimée, et les dates de Y avec la ligne (défaut reproduit par le banc)', JSON.stringify([AN.la, AN.cApres]));
  verifier(/'Le bouton « ↶ Annuler »[^']*Si tu annules un ajout qu’une autre personne a complété depuis, l’annulation est refusée[^']*', 'gen04'\]/.test(js), 'aide (« J’ai fait une erreur : comment revenir en arrière ? ») : le refus est expliqué');
  verifier(!NV.erreurs.length, 'aucune exception (deux sessions, dossier scolaire)', NV.erreurs.join(' | ').slice(0, 400));

  titre('P141 · Saisies coup sur coup pour un même élève : mises en file, ni perdues ni doublées (réponses de Grist retardées)');
  {
    const { X, Y, db, T } = await deuxSessions(js); Y.E.fermer();
    const ds = X.J('S.eleves.filter(estInscrit).slice(10, 18).map(e => String(e[COL.dossier]))'), ps = X.J('refDossier().pieces.slice(0, 3).map(p => p.id)');
    // réponses de Grist retardées : « aller » ms avant que Grist traite la demande, « retour » ms avant que le widget ait la réponse (comme t36)
    const lat = { lire: [80, 80], ecrire: [80, 80] }, api = X.E.w.grist.docApi, f0 = api.fetchTable.bind(api), a0 = api.applyUserActions.bind(api);
    const retarder = (f, quoi) => async (...x) => { const [aller, retour] = lat[quoi]; if (aller) await sleep(aller); let r, e; try { r = await f(...x); } catch (err) { e = err; } if (retour) await sleep(retour); if (e) throw e; return r; };
    api.fetchTable = retarder(f0, 'lire'); api.applyUserActions = retarder(a0, 'ecrire');
    const lignesVsc = d => db[T.vsc].id.filter((_, i) => String(db[T.vsc].Dossier[i]) === d).map(id => { const i = db[T.vsc].id.indexOf(id); return `${db[T.vsc].Chambre[i] || ''} | ${db[T.vsc].Remarque[i] || ''}`; });
    const memVsc = d => X.J(`(r => [r.Chambre || '', r.Remarque || ''].join(' | '))(S.vsco.get(${qj(d)}) || {})`);
    const deux = async (a, b, ecart) => { X.I(`window.__p1 = ${a}`); await sleep(ecart); X.I(`window.__p2 = ${b}`); await X.attendre('Promise.allSettled([window.__p1, window.__p2])', 20000); await sleep(200); };
    // chambre puis remarque, élève sans ligne de vie scolaire, à 30 ms d'écart
    await deux(`majVieScolaire(${el(ds[0])}, { Chambre: 'CH 51' })`, `majVieScolaire(${el(ds[0])}, { Remarque: 'remarque (essai)' })`, 30);
    const v0 = lignesVsc(ds[0]);
    verifier(v0.length === 1 && v0[0] === 'CH 51 | remarque (essai)' && memVsc(ds[0]) === v0[0], 'chambre puis remarque à 30 ms d’écart, élève sans ligne : une seule ligne dans Grist, la chambre et la remarque gardées, la mémoire comme Grist', JSON.stringify([v0, memVsc(ds[0])]));
    // deux nuits de week-end cochées coup sur coup : élève sans ligne, puis le même élève à nouveau
    const V = X.J('vendredisAnnee().slice(3, 8)');
    const nuitsGrist = d => db[T.we].id.filter((_, i) => String(db[T.we].Dossier[i]) === d).map(id => JSON.parse(db[T.we].Nuits[db[T.we].id.indexOf(id)] || '[]').sort());
    const nuitsMem = d => X.J(`[...weDe(${el(d)}).nuits].sort()`);
    await deux(`majWeekend(${el(ds[1])}, c => { c.nuits.add(${qj(V[0])}); })`, `majWeekend(${el(ds[1])}, c => { c.nuits.add(${qj(V[1])}); })`, 30);
    const w1 = nuitsGrist(ds[1]);
    await deux(`majWeekend(${el(ds[1])}, c => { c.nuits.add(${qj(V[2])}); })`, `majWeekend(${el(ds[1])}, c => { c.nuits.add(${qj(V[3])}); })`, 30);
    const w2 = nuitsGrist(ds[1]);
    verifier(w1.length === 1 && w1[0].join() === [V[0], V[1]].sort().join() && w2.length === 1 && w2[0].join() === V.slice(0, 4).sort().join() && qj(nuitsMem(ds[1])) === qj(w2[0]),
      'deux nuits de week-end cochées à 30 ms d’écart (élève sans ligne, puis avec sa ligne) : les deux nuits gardées chaque fois, une seule ligne, la mémoire comme Grist', JSON.stringify([w1, w2, nuitsMem(ds[1])]));
    // double clic sur une pièce du dossier scolaire et sur une dispense d'EPS : une seule ligne
    await deux(enr(ds[2], ps[0], { statut: 'recu' }), enr(ds[2], ps[0], { statut: 'recu' }), 15);
    const lp = lignesDsc(db, T, ds[2], ps[0]);
    verifier(lp.length === 1 && lp[0].Statut === 'recu' && X.J(`S.dsc.get(${qj(`${ds[2]}|${ps[0]}`)}).id`) === lp[0].id && !X.J('[...S.dscDoublons].length'), 'pièce enregistrée deux fois à 15 ms d’écart (double clic) : une seule ligne', JSON.stringify(lp));
    await deux(`majDispense(${el(ds[3])}, { dispense: true })`, `majDispense(${el(ds[3])}, { dispense: true })`, 15);
    const le = lignesDsc(db, T, ds[3], 'examen:eps');
    verifier(le.length === 1 && /"dispense":true/.test(le[0].Donnees), 'dispense d’EPS cochée deux fois à 15 ms d’écart (double clic) : une seule ligne', JSON.stringify(le));
    // la file est par table : deux tables différentes ne s'attendent pas
    const t0 = Date.now(); await deux(`majVieScolaire(${el(ds[4])}, { Chambre: 'CH 52' })`, `majWeekend(${el(ds[4])}, c => { c.nuits.add(${qj(V[4])}); })`, 0);
    verifier(lignesVsc(ds[4]).join() === 'CH 52 | ' && nuitsGrist(ds[4]).length === 1, 'vie scolaire et week-ends en même temps : chacune dans sa file, les deux enregistrées', `${Date.now() - t0} ms`);
    // une saisie en échec ne bloque pas la suivante : la première écriture est refusée par Grist
    let refuser = 1; const a1 = api.applyUserActions;
    api.applyUserActions = async (...x) => { if (refuser > 0) { refuser--; await sleep(80); throw new Error('Blocked by table update access rules (essai)'); } return a1(...x); };
    X.I("erreur('')");
    X.I(`window.__r1 = ${enr(ds[5], ps[1], { statut: 'recu' })}.then(() => 'ok', e => 'refus : ' + e.message)`); await sleep(15);
    X.I(`window.__r2 = ${enr(ds[6], ps[1], { statut: 'recu' })}.then(() => 'ok', e => 'refus : ' + e.message)`);
    await X.attendre('Promise.all([window.__r1, window.__r2]).then(r => { window.__rr = r; })', 20000);
    const rr = X.J('window.__rr') || [];
    verifier(/^refus : Blocked/.test(rr[0] || '') && rr[1] === 'ok' && lignesDsc(db, T, ds[5], ps[1]).length === 0 && lignesDsc(db, T, ds[6], ps[1]).length === 1,
      'dossier scolaire : la première pièce est refusée par Grist (son erreur lui revient), la suivante, en attente derrière elle, est enregistrée', JSON.stringify(rr));
    refuser = 1; X.I("erreur('')");
    await deux(`majVieScolaire(${el(ds[7])}, { Chambre: 'CH 53' })`, `majVieScolaire(${el(ds[7])}, { Remarque: 'après un refus (essai)' })`, 15);
    verifier(lignesVsc(ds[7]).join() === ' | après un refus (essai)' && /Enregistrement impossible/.test(X.E.erreurAffichee()), 'vie scolaire : la chambre refusée par Grist est signalée, la remarque saisie juste après est enregistrée', JSON.stringify([lignesVsc(ds[7]), X.E.erreurAffichee()]));
    lat.lire = [0, 0]; lat.ecrire = [0, 0];
    const errF = X.E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
    verifier(!errF.length, 'aucune exception (saisies mises en file)', errF.map(x => x.msg).join(' | ').slice(0, 400));
    X.E.fermer();
  }

  // ===================================================================
  // Reprise après relecture (alpha 0.73.12) : défauts trouvés par les deux relectures du groupe, corrigés, chacun rejoué ici
  // ===================================================================
  titre('Reprise · P141 : une demande à Grist qui ne revient jamais ne bloque plus les enregistrements suivants de la table');
  {
    const { X, Y, db, T } = await deuxSessions(js); Y.E.fermer();
    const ds = X.J('S.eleves.filter(estInscrit).slice(20, 26).map(e => String(e[COL.dossier]))'), ps = X.J('refDossier().pieces.slice(0, 2).map(p => p.id)');
    X.I('delaiFile = 400');   // 20 s dans le widget ; raccourci pour le banc
    const api = X.E.w.grist.docApi, a0 = api.applyUserActions.bind(api); let pendre = 0, cible = '';
    api.applyUserActions = (...x) => { if (pendre > 0 && JSON.stringify(x).includes(cible)) { pendre--; return new Promise(() => {}); } return a0(...x); };
    const fini = async (c, max = 5000) => { const e = await X.attendre(c, max); return X.J('window.__fini') ? (e || 'ok') : 'pas fini'; };
    pendre = 1; cible = T.vsc; X.I("erreur('')");
    X.I(`window.__perdue = majVieScolaire(${el(ds[0])}, { Chambre: 'CH 61' })`); await sleep(60);
    const r1 = await fini(`majVieScolaire(${el(ds[1])}, { Chambre: 'CH 62' })`);
    const lv = d => db[T.vsc].id.filter((_, i) => String(db[T.vsc].Dossier[i]) === d).map(id => db[T.vsc].Chambre[db[T.vsc].id.indexOf(id)]);
    verifier(r1 === 'ok' && lv(ds[1]).join() === 'CH 62' && /ne répond pas/.test(X.E.erreurAffichee()),
      'vie scolaire : la première écriture ne reçoit jamais de réponse ; la saisie suivante (autre élève) part après le délai, est enregistrée, et le bandeau dit qu’un enregistrement précédent ne répond pas', JSON.stringify([r1, lv(ds[1]), X.E.erreurAffichee()]));
    pendre = 1; cible = T.dsc; X.I("erreur('')");
    X.I(`window.__perdue2 = ${enr(ds[2], ps[0], { statut: 'recu' })}`); await sleep(60);
    const r2 = await fini(enr(ds[3], ps[0], { statut: 'recu' }));
    verifier(r2 === 'ok' && lignesDsc(db, T, ds[3], ps[0]).length === 1 && /ne répond pas/.test(X.E.erreurAffichee()),
      'dossier scolaire : même cas pour une pièce ; la pièce suivante est enregistrée après le délai, avec le même message', JSON.stringify([r2, lignesDsc(db, T, ds[3], ps[0]).length, X.E.erreurAffichee()]));
    X.I("erreur('')");
    const r3 = await fini(`Promise.all([majVieScolaire(${el(ds[4])}, { Chambre: 'CH 64' }), majVieScolaire(${el(ds[4])}, { Remarque: 'suite (essai)' })])`);
    verifier(r3 === 'ok' && !X.E.erreurAffichee() && X.J(`(r => r.Chambre + ' | ' + r.Remarque)(S.vsco.get(${qj(ds[4])}))`) === 'CH 64 | suite (essai)',
      'réponses normales : la file enchaîne les deux saisies sans attendre le délai, sans message', X.E.erreurAffichee());
    X.E.fermer();
  }

  titre('Reprise · P141 : une page quittée pendant l’attente de la file n’est pas redessinée par-dessus la nouvelle');
  {
    const weekends = async quitter => {
      const R = await widget(js); R.I('clearInterval(S._minuteurNotes)');
      R.I('S.service = null'); R.E.ouvrir('cahiers'); await sleep(500);
      const b = R.E.d.querySelector('[data-cahier="weekends"]'); if (b) { b.click(); await sleep(500); }
      const cases = [...R.E.d.querySelectorAll('#vue [data-we-nuit]')].filter(c => !c.disabled).slice(0, 4);
      const api = R.E.w.grist.docApi, f0 = api.fetchTable.bind(api), a0 = api.applyUserActions.bind(api);
      api.fetchTable = async (...x) => { await sleep(150); return f0(...x); }; api.applyUserActions = async (...x) => { await sleep(150); return a0(...x); };
      cases.forEach(c => { c.checked = true; c.dispatchEvent(new R.E.w.Event('change', { bubbles: true })); });
      if (quitter) { await sleep(500); R.I('S.service = null'); R.E.ouvrir('menu'); }
      await sleep(3500);
      const o = { n: cases.length, page: R.E.S.page, weekends: !!R.E.d.querySelector('#vue [data-we-nuit]'), coches: R.E.d.querySelectorAll('#vue [data-we-nuit]:checked').length, accueil: !!R.E.d.querySelector('#vue .accueil-ibr') };
      R.E.fermer(); return o;
    };
    const q = await weekends(true), r = await weekends(false);
    verifier(q.n === 4 && q.page === 'menu' && !q.weekends && q.accueil, 'quatre nuits cochées coup sur coup (réponses retardées), accueil ouvert pendant l’attente : l’accueil reste affiché, les week-ends ne sont pas redessinés par-dessus', JSON.stringify(q));
    verifier(r.n === 4 && r.page === 'cahiers' && r.weekends && r.coches >= 4, 'sans changer de page : les week-ends sont redessinés comme avant, les quatre nuits cochées', JSON.stringify(r));
    verifier(/const ici = vueNotee\(\(\) => S\.planCourant\); await majVieScolaire/.test(js) && /ici = vueNotee\(\(\) => S\.cahier\); await majVieScolaire/.test(js) && /const ici = vueNotee\(\);\s*try \{ await enregistrerDateLimite/.test(js),
      'même garde après les saisies de chambre (plan d’internat, cahier trié par chambre) et des dates limites d’examen');
  }

  titre('Reprise · P137 : un tableau avec des sous-totaux ne se trie pas (les sous-totaux restent à la fin de leur classe)');
  {
    const X = await widget(js);
    const ins = X.J("trierEleves(S.eleves.filter(estInscrit)).map(e => ({ d: String(e[COL.dossier]), c: e[COL.classe] }))");
    const cls = [...new Set(ins.map(x => x.c))].slice(0, 2);
    const conf = { sources: ['nom', 'prenom', 'classe'], colonnes: [{ id: 'cN', nom: 'Montant', type: 'nombre', choix: '' }], classes: cls, regimes: [], cible: 'classes', eleves: [], dossier: '',
      proprietaire: null, partage: { mode: 'tous', lecture: [], modification: [] }, couleur: '', totaux: { 'c:cN': 'somme' }, sousTotaux: true };
    const id = await creerTableau(X, 'Tri P137', conf, [[ins[0].d, 'cN', '5']]);
    X.I("S.tris = { 'tableau:0': { col: 0, sens: -1, nb: 4 } }"); await ouvrirTableau(X, id);
    const lignes = () => [...X.E.d.querySelectorAll('#tab-corps tr')].map(r => (r.classList.contains('ligne-total') ? 'S' : r.cells[2].textContent.trim()));
    const enOrdre = L => { const k = L.indexOf('S'); return k > 0 && L.slice(0, k).every(c => c === L[0]) && L[L.length - 1] === 'S' && L.slice(k + 1, -1).every(c => c === L[k + 1] && c !== L[0]) && L.filter(c => c === 'S').length === 2; };
    const L0 = lignes(), tab = X.E.d.querySelector('table.travail');
    verifier(enOrdre(L0) && !tab.classList.contains('triable') && tab.classList.contains('sans-tri'), 'tri mémorisé (« tableau:0 », Nom décroissant) à l’ouverture : non appliqué ; chaque sous-total reste après les élèves de sa classe', L0.map(c => c === 'S' ? 'S' : c.slice(0, 4)).join(' '));
    const th = X.E.d.querySelectorAll('table.travail thead th')[0]; th.click(); await sleep(100);
    verifier(JSON.stringify(lignes()) === JSON.stringify(L0) && !th.classList.contains('cliquable-tri'), 'clic sur un en-tête : rien ne bouge (pas d’en-tête cliquable)');
    await ouvrirTableau(X, id, '', cls[0]);
    const t1 = X.E.d.querySelector('table.travail');
    verifier(t1.classList.contains('triable') && !X.E.d.querySelector('#tab-corps tr.ligne-total') && !!X.E.d.querySelector('#tab-pied tr.ligne-total'), 'onglet d’une classe (sans sous-total) : le tableau se trie comme avant ; la ligne de total reste en pied (tfoot), hors du tri');
    X.I(`S.tableaux.find(t => t.id === ${id}).sousTotaux = false`); await ouvrirTableau(X, id);
    verifier(X.E.d.querySelector('table.travail').classList.contains('triable'), 'totaux sans sous-totaux : le tableau se trie comme avant');
    X.E.fermer();
  }

  titre('Reprise · P140 : annulation d’une création après une écriture sans annulation de la même personne');
  {
    const R = await widget(js); R.I('clearInterval(S._minuteurNotes)');
    const att = async (c, max = 8000) => { R.I(`window.__fini = false; window.__err = null; Promise.resolve().then(() => ${c}).then(() => { window.__fini = true; }, e => { window.__err = String(e && e.message || e); window.__fini = true; })`);
      for (let t = 0; t < max && !R.E.w.__fini; t += 20) await sleep(20); await sleep(60); return R.E.w.__err || 'ok'; };
    await att('chargerTableaux().then(() => creerTablesSiBesoin())');
    R.I(`S.brouillon = { id: null, nom: 'Reprise P140', classes: [S.eleves.filter(estInscrit)[0][COL.classe]], regimes: [], cible: 'classes', eleves: [], sources: ['nom'], colonnes: [{ id: 'cA', nom: 'Note', type: 'texte', choix: '' }], dossier: '', proprietaire: null, partage: { mode: 'tous', lecture: [], modification: [] }, couleur: '' }; aller('editeur')`);
    await sleep(300);
    const c1 = await att('enregistrerTableau()');
    const TT = R.J('T_TAB'), db = R.E.db, tid = db[TT].id[db[TT].Nom.indexOf('Reprise P140')], d0 = R.J('String(S.eleves.filter(estInscrit)[0][COL.dossier])');
    const m0 = db[TT].Modifie_le[db[TT].id.indexOf(tid)];
    await att(`enregistrerValeur(${tid}, ${qj(d0)}, 'cA', 'essai')`); await sleep(200);
    const m1 = db[TT].Modifie_le[db[TT].id.indexOf(tid)];
    R.I("erreur('')"); await att('annulerDerniere()'); R.I("erreur('')"); await att('annulerDerniere()'); await sleep(100);
    verifier(c1 === 'ok' && m1 !== m0 && !db[TT].id.includes(tid) && !R.E.erreurAffichee(),
      'créer un tableau, saisir une valeur (la date de saisie du tableau est réécrite, sans annulation), annuler deux fois : le tableau est supprimé comme dans l’alpha 0.73.11, sans message « une autre personne »', JSON.stringify([c1, m0, m1, db[TT].id.includes(tid), R.E.erreurAffichee()]));
    // la même ligne réécrite par une autre personne (Modifie_le seul, comme sa propre saisie dans le tableau) : toujours refusée
    R.I(`S.brouillon = { id: null, nom: 'Reprise P140 b', classes: [S.eleves.filter(estInscrit)[0][COL.classe]], regimes: [], cible: 'classes', eleves: [], sources: ['nom'], colonnes: [{ id: 'cA', nom: 'Note', type: 'texte', choix: '' }], dossier: '', proprietaire: null, partage: { mode: 'tous', lecture: [], modification: [] }, couleur: '' }; aller('editeur')`);
    await sleep(300); await att('enregistrerTableau()');
    const tid2 = db[TT].id[db[TT].Nom.indexOf('Reprise P140 b')]; db[TT].Modifie_le[db[TT].id.indexOf(tid2)] = '2026-12-01T08:00:00.000Z';
    R.I("erreur('')"); await att('annulerDerniere()');
    verifier(db[TT].id.includes(tid2) && /Une autre personne a complété cette ligne/.test(R.E.erreurAffichee()), 'tableau dont la date a été réécrite hors de cette session (autre personne) : annulation refusée comme avant', R.E.erreurAffichee());
    R.E.fermer();
  }

  titre('Reprise · P140 : une colonne de formule ajoutée par l’établissement ne bloque plus l’annulation');
  {
    const formule = async (meta, autre) => {
      const R = await widget(js); R.I('clearInterval(S._minuteurNotes)');
      const att = async c => { R.I(`window.__fini = false; Promise.resolve().then(() => ${c}).then(() => { window.__fini = true; }, () => { window.__fini = true; })`); for (let t = 0; t < 8000 && !R.E.w.__fini; t += 20) await sleep(20); await sleep(60); };
      await att('assurerTableVieScolaire().then(() => chargerVieScolaire())');
      const T = R.J('T_VSC'), db = R.E.db;
      await att(`appliquerActions([['AddColumn', T_VSC, 'Etiquette', { type: 'Any', isFormula: true, formula: 'NOW()' }]])`);
      if (meta) { const cols = Object.keys(db[T]).filter(c => c !== 'id');
        db._grist_Tables = { id: [1], tableId: [T] };
        db._grist_Tables_column = { id: cols.map((_, i) => i + 1), parentId: cols.map(() => 1), colId: cols, isFormula: cols.map(c => c === 'Etiquette' || c === 'Eleve'), formula: cols.map(c => (c === 'Etiquette' ? 'NOW()' : c === 'Eleve' ? '$x' : '')) }; }
      const d = R.J('String(S.eleves.filter(estInscrit)[5][COL.dossier])');
      await att(`majVieScolaire(S.eleves.find(e => String(e[COL.dossier]) === ${qj(d)}), { Chambre: 'CH 9' })`);
      if (autre) { const i = db[T].Dossier.findIndex(x => String(x) === d); db[T].Remarque[i] = 'saisie d’une autre personne (essai)'; }
      const lus0 = R.E.appels.parTable['lire:_grist_Tables_column'] || 0;
      R.I("erreur('')"); await att('annulerDerniere()'); await sleep(100);
      const o = { lignes: db[T].Dossier.filter(x => String(x) === d).length, msg: R.E.erreurAffichee(), meta: (R.E.appels.parTable['lire:_grist_Tables_column'] || 0) - lus0 };
      R.E.fermer(); return o;
    };
    const a = await formule(true, false), b = await formule(false, false), c = await formule(true, true);
    verifier(a.lignes === 0 && !a.msg && a.meta === 1, 'Vie_scolaire avec une colonne de formule « Etiquette » (NOW()) ajoutée par l’établissement : la ligne créée est supprimée par « ↶ Annuler », sans message (description des tables lue une fois)', JSON.stringify(a));
    verifier(b.lignes === 1 && /Une autre personne a complété cette ligne/.test(b.msg), 'description des tables illisible : dans le doute, la colonne remplie compte comme une saisie (refus, rien n’est perdu)', JSON.stringify(b));
    verifier(c.lignes === 1 && /Une autre personne a complété cette ligne/.test(c.msg), 'colonne de formule, et une remarque saisie par une autre personne : refus comme avant', JSON.stringify(c));
  }

  titre('Reprise · Textes et petits écrans (relecture de conformité)');
  {
    const W = await widget(js);
    W.profil('Secrétariat'); W.I('S.accueilProfils = null; S.accueilPerso = { secretariat: { ordre: [], masquees: ["discipline"] } }'); await W.accueil('secretariat');
    const n1 = W.E.T('.tuiles-masquees');
    W.I('S.accueilPerso = { secretariat: { ordre: [], masquees: ["discipline", "publipostage"] } }'); await W.accueil('secretariat');
    const n2 = W.E.T('.tuiles-masquees');
    verifier(/1 tuile masquée sur ton accueil\.\s+Elle reste ouverte : la recherche de l’accueil la trouve\./.test(n1) && /2 tuiles masquées sur ton accueil\.\s+Elles restent ouvertes : la recherche de l’accueil les trouve\./.test(n2),
      'note des tuiles masquées accordée : « Elle reste ouverte… la trouve » pour une, « Elles restent ouvertes… les trouve » pour plusieurs', JSON.stringify([n1, n2]));
    await W.clic('[data-org-ouvrir]', 200);
    verifier(/Change l’ordre des tuiles de cet espace/.test(W.E.T('#vue .intro')) && !W.E.d.querySelector('#org-profil'),
      'mode ouvert depuis un espace : « de cet espace » ; profil sans réglage : pas de « Revenir au réglage du profil » (il ferait comme « ordre d’origine »)', W.E.T('#vue .org-boutons'));
    W.I('S.accOrganiser = null; S.accueilProfils = { "Secrétariat": { secretariat: { ordre: ["publipostage"], masquees: [] } } }'); await W.accueil('secretariat'); await W.clic('[data-org-ouvrir]', 200);
    verifier(!!W.E.d.querySelector('#org-profil'), 'profil avec un réglage pour cet espace, et une préférence : « Revenir au réglage du profil » proposé');
    W.I('S.accOrganiser = null; S.accueilProfils = null'); await W.accueil(); await W.clic('#lien-organiser', 200);
    verifier(/Change l’ordre des tuiles de chaque espace/.test(W.E.T('#vue .intro')), 'mode ouvert depuis l’accueil : « de chaque espace »');
    // profil créé par l'établissement, sans droit Élèves ni recherche des tiers : l'accueil n'a pas de recherche, les textes ne la citent pas
    W.I('S.accOrganiser = null'); W.profil('Sans recherche', { ...Object.fromEntries(Object.keys(W.J('PROFILS_DEFAUT.Secrétariat')).map(k => [k, 'Aucun'])), Discipline: 'Modification' });
    W.I('S.accueilPerso = { secretariat: { ordre: [], masquees: ["discipline"] } }'); await W.accueil('secretariat');
    const nS = W.E.T('.tuiles-masquees'), sansRecherche = !W.E.d.querySelector('#acc-q') && W.J('rechercheAccueil()') === false;
    await W.clic('[data-org-ouvrir]', 200);
    verifier(sansRecherche && /Elle reste ouverte\./.test(nS) && !/recherche/.test(nS) && /tu peux la réafficher ici/.test(W.E.T('#vue .intro')) && !/recherche/.test(W.E.T('#vue .intro')),
      'profil sans recherche à l’accueil : la note et l’intro ne citent pas la recherche (« tu peux la réafficher ici »)', JSON.stringify([nS, W.E.T('#vue .intro')]));
    W.I('S.accOrganiser = null; S.accueilPerso = null');
    const faq = W.J('Object.fromEntries(Object.values(FAQ).flatMap(c => c[2] || []).filter(x => Array.isArray(x) && x[2]).map(x => [x[2], x[0] + " " + x[1]]))');
    verifier(/^Comment changer l’ordre des tuiles/.test(faq.gen12) && /^Comment retrouver vite un élève/.test(faq.gen06) && /^Que signifie le nom affiché/.test(faq.gen11) && /recherche de l’accueil la trouve toujours \(tape le nom de la page\)/.test(faq.gen12),
      'aide : la question nouvelle de P134 prend le numéro suivant de son chapitre (gen12) ; les questions d’avant gardent gen06 à gen11 ; elle dit qu’on tape le nom de la page', JSON.stringify([faq.gen06, faq.gen12].map(x => x && x.slice(0, 50))));
    verifier(/\(OTP, dossiers, tables/.test(faq.adm01) && /OTP n’est pas installé ou n’a pas encore synchronisé/.test(faq.adm12), 'aide : « Par où commencer » cite OTP ; « Le widget n’affiche aucun élève » renvoie à l’installation d’OTP');
    verifier(/OTP et ce widget vont dans le même document Grist : celui-ci\. Pour un nouvel établissement, pars d’un document vide/.test(W.J('OTP_PROCEDURE[0][1][0]')), 'procédure OTP : la première étape dit que c’est ce document-ci (un document vide seulement pour un nouvel établissement)');
    // éditeur de tableau : libellé visible du total d'une colonne calculée, texte sur les exports
    W.profil('Administrateur');
    W.I(`S.brouillon = { id: null, nom: 'Libellés', classes: [], regimes: [], cible: 'classes', eleves: [], sources: ['nom'], colonnes: [{ id: 'cA', nom: 'A', type: 'nombre', choix: '' }, { id: 'cB', nom: 'B', type: 'nombre', choix: '' }], calculees: [{ id: 'kS', nom: 'A + B', op: 'somme', a: 'cA', b: 'cB' }], totaux: {}, dossier: '', proprietaire: null, partage: { mode: 'tous', lecture: [], modification: [] }, couleur: '' }; aller('editeur')`);
    await sleep(300);
    const lt = W.E.d.querySelector('.col-calcul label.col-calcul-total'), ai = W.E.T('#ed-totaux .aide');
    verifier(!!lt && /^Total :/.test(lt.textContent.trim()) && !!lt.querySelector('select[data-total="k:kS"]') && /Dans les exports PDF, Excel et CSV, il porte sur toutes les lignes exportées : le filtre n’y est pas suivi/.test(ai),
      'éditeur : la liste du total d’une colonne calculée a un libellé visible « Total : » ; l’aide dit que les exports ne suivent pas le filtre', ai.slice(0, 200));
    W.E.fermer();
    verifier(/@media \(max-width: 860px\) \{ \.pp-cadre \{ grid-template-columns: minmax\(0, 1fr\); \} \.pp-etapes \{ position: relative; top: 0;/.test(html),
      'premiers pas sur petit écran : la liste des étapes défile dans sa colonne au lieu d’élargir la page (vérifié dans Chromium à 400 px pendant la reprise)');
  }

  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
