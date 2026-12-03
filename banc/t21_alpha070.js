// Banc alpha 0.70 : élèves choisis un par un dans les tableaux de travail, visite guidée de chaque espace
const path = require('path');
const { creer, sleep } = require('./banc.js');
const { js, html, resultats: RESULTATS } = require('./fichiers.js');
const OUT = path.join(RESULTATS, 'a070'); require('fs').mkdirSync(OUT, { recursive: true });
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 400) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
const clic = async (E, sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
const saisir = (E, el, v, type = 'input') => { el.value = v; el.dispatchEvent(new E.w.Event(type, { bubbles: true })); };
const touche = (E, el, key, o = {}) => el.dispatchEvent(new E.w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...o }));
const lignes = (db, t) => (db[t] ? db[t].id.map((_, i) => Object.fromEntries(Object.keys(db[t]).map(k => [k, db[t][k][i]]))) : []);

(async () => {
  const A = creer({ js, html, sortie: OUT }); await A.demarrer(); await sleep(500);
  const I = s => A.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`));
  A.S.adminOnglet = 'installation'; A.ouvrir('admin'); await sleep(150); A.d.querySelector('#adm-email').value = 'proprietaire@educagri.fr'; await clic(A, '#adm-installer', 2000);
  A.S.adminOnglet = 'utilisateurs'; A.ouvrir('admin'); await sleep(300);
  A.d.querySelector('#nv-lot').value = 'int ; int@educagri.fr ; Intendance\ninf ; inf@educagri.fr ; Infirmier\nprof ; prof@educagri.fr ; Enseignant';
  await clic(A, '#nv-lot-ajouter', 600);

  // ===================================================================
  titre('Tableaux de travail : élèves choisis un par un');
  const ins = J("trierEleves(S.eleves.filter(estInscrit)).map(e => ({ id: e.id, d: String(e[COL.dossier]), n: e[COL.nom], p: e[COL.prenom], c: e[COL.classe] }))");
  const classes = [...new Set(ins.map(x => x.c))];
  const c1 = classes[0], c2 = classes[1], c3 = classes[2];
  A.ouvrir('tableaux'); await sleep(500);
  await clic(A, '#nouveau', 400);
  saisir(A, A.d.querySelector('#ed-nom'), 'Sortie ski');
  verifier(!!A.d.querySelector('[data-ed-cible="classes"][aria-checked="true"]') && !!A.d.querySelector('[data-liste="classes"]'), 'nouveau tableau : « Par classe et régime » par défaut, avec les cases des classes');
  const cb = [...A.d.querySelectorAll('[data-liste="classes"]')].find(x => x.value === c1); cb.checked = true; cb.dispatchEvent(new A.w.Event('change', { bubbles: true }));
  await clic(A, '[data-ed-cible="eleves"]', 300);
  const nC1 = ins.filter(x => x.c === c1).length;
  verifier(J('S.brouillon.cible') === 'eleves' && J('S.brouillon.eleves').length === nC1 && !A.d.querySelector('[data-liste="classes"]') && !!A.d.querySelector('[data-ed-cherche]'),
    `passer aux élèves choisis reprend les ${nC1} élèves de la classe cochée, et remplace les cases par la recherche`, J('S.brouillon.eleves').length);
  await clic(A, '[data-ed-vider]', 300);
  verifier(J('S.brouillon.eleves').length === 0 && /Aucun élève pour l’instant/.test(A.d.querySelector('.ed-eleves').textContent), '« Tout retirer » vide la liste');
  const e2 = ins.find(x => x.c === c2);
  let q = A.d.querySelector('[data-ed-cherche]'); saisir(A, q, e2.n.slice(0, 5)); await sleep(100);
  const res = A.d.querySelector('[data-ed-resultats]');
  verifier(!res.hidden && [...res.querySelectorAll('[data-ed-ajout]')].some(b => b.getAttribute('data-ed-ajout').endsWith(`|${e2.d}`)), 'la recherche propose l’élève d’une autre classe');
  const premier = res.querySelector('[data-ed-ajout]').getAttribute('data-ed-ajout').split('|')[1];
  touche(A, q, 'Enter'); await sleep(300);
  verifier(J('S.brouillon.eleves').includes(premier) && A.d.activeElement === A.d.querySelector('[data-ed-cherche]'), 'Entrée ajoute le premier élève trouvé ; le champ garde le focus pour le suivant');
  const sel = A.d.querySelector('[data-ed-classe-entiere]'); sel.value = c3; sel.dispatchEvent(new A.w.Event('change', { bubbles: true })); await sleep(300);
  const nC3 = ins.filter(x => x.c === c3).length;
  verifier(J('S.brouillon.eleves').length === 1 + nC3, `« + toute une classe » ajoute les ${nC3} élèves d’une troisième classe`);
  const retire = ins.find(x => x.c === c3);
  await clic(A, `[data-ed-retirer="ed|${retire.d}"]`, 300);
  verifier(!J('S.brouillon.eleves').includes(retire.d) && J('S.brouillon.eleves').length === nC3, '✕ retire un élève de la liste');
  const choisis = J('S.brouillon.eleves');
  const colNom = A.d.querySelector('#ed-colonnes [data-champ="nom"]'); saisir(A, colNom, 'Acompte versé');
  await clic(A, '#ed-enregistrer', 800);
  const tabRow = lignes(A.db, 'Tableaux_travail').find(r => r.Nom === 'Sortie ski');
  const conf = JSON.parse(tabRow.Config);
  verifier(conf.cible === 'eleves' && conf.eleves.length === choisis.length && conf.eleves.every((d, k) => d === choisis[k]), 'enregistré dans Tableaux_travail : cible « eleves » et numéros de dossier', JSON.stringify(conf).slice(0, 200));
  verifier(A.S.page === 'tableau' && A.d.querySelectorAll('#tab-corps tr').length === choisis.length, `le tableau montre les ${choisis.length} élèves choisis, de plusieurs classes`, A.d.querySelectorAll('#tab-corps tr').length);
  verifier(A.d.querySelectorAll('.onglets-feuilles [data-feuille]').length === 3 && /élèves choisis dans 2 classes/.test(A.d.querySelector('#vue .page-classeur > .note').textContent), 'un onglet par classe (Toutes + 2 classes) et le résumé « … élèves choisis dans 2 classes »');
  // valeur saisie, retrait puis retour de l'élève : la valeur est gardée
  const d0 = choisis[0];
  const cell = A.d.querySelector(`#tab-corps td.t[data-dossier="${d0}"] input`); saisir(A, cell, '50 €', 'change'); await sleep(400);
  await clic(A, '#tab-eleves', 300);
  verifier(!!A.d.querySelector('.tab-eleves-panneau [data-tv-cherche]') && A.d.activeElement === A.d.querySelector('[data-tv-cherche]'), '« Élèves » ouvre l’ajout et le retrait depuis le tableau, le curseur dans la recherche');
  await clic(A, `[data-tv-retirer="tv|${d0}"]`, 600);
  let conf2 = JSON.parse(lignes(A.db, 'Tableaux_travail').find(r => r.id === tabRow.id).Config);
  verifier(!conf2.eleves.includes(d0) && A.d.querySelectorAll('#tab-corps tr').length === choisis.length - 1, 'retrait depuis le tableau : enregistré aussitôt, une ligne de moins');
  const e0 = ins.find(x => x.d === d0);
  q = A.d.querySelector('[data-tv-cherche]'); saisir(A, q, `${e0.p} ${e0.n}`.slice(0, 40)); await sleep(100); touche(A, q, 'Enter'); await sleep(700);
  conf2 = JSON.parse(lignes(A.db, 'Tableaux_travail').find(r => r.id === tabRow.id).Config);
  verifier(conf2.eleves.includes(d0) && A.d.querySelector(`#tab-corps td.t[data-dossier="${d0}"] input`).value === '50 €', 'l’élève revient avec la valeur déjà saisie');
  A.ouvrir('tableaux'); await sleep(400);
  const carte = [...A.d.querySelectorAll('.carte-tableau')].find(c => /Sortie ski/.test(c.textContent));
  verifier(carte && /élèves choisis dans 2 classes/.test(carte.textContent), 'la carte du tableau résume « … élèves choisis dans 2 classes »');
  // enregistrement refusé sans élève
  await clic(A, carte, 500); await clic(A, '#tab-modifier', 400);
  await clic(A, '[data-ed-vider]', 300); await clic(A, '#ed-enregistrer', 400);
  verifier(A.S.page === 'editeur' && /ajoute au moins un élève/.test(A.d.querySelector('#erreur').textContent), 'sans élève, l’enregistrement est refusé avec une explication');
  await clic(A, '[data-ed-cible="classes"]', 300);
  verifier(!!A.d.querySelector('[data-liste="classes"]'), 'retour à « Par classe et régime » : les cases reviennent');
  await clic(A, '#ed-annuler', 400);
  verifier(J(`S.tableaux.find(t => t.id === ${tabRow.id}).cible`) === 'eleves', '« Annuler » laisse le tableau tel qu’il était');
  // ancien tableau (sans « cible ») : par classe, comme avant
  verifier(J("lignesTableau({ classes: [], regimes: [], eleves: ['x'] }).length") === ins.length, 'un tableau d’avant l’alpha 0.70 garde ses élèves par classe');

  // ===================================================================
  titre('Visite guidée : proposée au premier passage');
  await I('chargerNotes()'); await sleep(300);
  verifier(J('S.visitesChargees') === true, 'préférences des visites lues avec la table des notes');
  A.S.service = null; A.ouvrir('menu'); await sleep(400);
  let prop = A.d.querySelector('.visite-proposee');
  verifier(prop && /Première visite/.test(prop.textContent) && prop.previousElementSibling && prop.previousElementSibling.classList.contains('recherche-accueil'), 'accueil : « Première visite ? » proposée sous la recherche');
  await clic(A, prop.querySelector('[data-vp="suivre"]'), 600);
  let box = A.d.querySelector('#visite');
  verifier(box && box.getAttribute('role') === 'dialog' && /Bienvenue/.test(box.querySelector('h2').textContent) && /^1 \/ \d+$/.test(box.querySelector('.visite-pas').textContent.trim()), 'la visite s’ouvre : boîte de dialogue, « Bienvenue… », étape 1');
  verifier(!A.d.querySelector('.visite-proposee'), 'la proposition disparaît');
  const n0 = Number(box.querySelector('.visite-pas').textContent.split('/')[1]);
  await clic(A, '#visite [data-visite="suiv"]', 500);
  verifier(I("S.visite && S.visite.cible && S.visite.cible.id") === 'barre-services' && !A.d.querySelector('.visite-cible').hidden, 'étape 2 : la barre est éclairée');
  verifier(A.d.activeElement === A.d.querySelector('#visite [data-visite="suiv"]'), 'le bouton « Suivant » a le focus');
  touche(A, A.d.activeElement, 'ArrowRight'); await sleep(500);
  verifier(/^3 \//.test(A.d.querySelector('.visite-pas').textContent.trim()), 'flèche droite : étape suivante');
  touche(A, A.d.activeElement, 'ArrowLeft'); await sleep(500);
  verifier(/^2 \//.test(A.d.querySelector('.visite-pas').textContent.trim()), 'flèche gauche : étape précédente');
  const vus = new Set([`1 / ${n0}`]);   // étape 1 vue à l'ouverture
  for (let k = 0; k < 30 && A.d.querySelector('#visite'); k++) { vus.add(A.d.querySelector('.visite-pas').textContent.trim()); await clic(A, '#visite [data-visite="suiv"]', 400); }
  verifier(!A.d.querySelector('#visite') && J('S.visitesPrefs.faites').includes('accueil'), `« Terminer » ferme la visite et la note comme faite (${vus.size} étapes vues sur ${n0})`);
  verifier(vus.size === n0, 'accueil : aucune étape sautée (« Annuler » expliqué au centre quand le bouton est caché)', [...vus].join(' ; '));
  const rv = lignes(A.db, 'Notes_services').filter(r => r.Service === '_visites');
  verifier(rv.length === 1 && JSON.parse(rv[0].Texte).faites.includes('accueil') && !J('S.notes').some(n => n.service === '_visites'), 'trace rangée dans Notes_services (ligne « _visites »), absente de la liste des notes');
  A.ouvrir('menu'); await sleep(300);
  verifier(!A.d.querySelector('.visite-proposee'), 'une visite faite n’est plus proposée');

  titre('Visite guidée : chaque espace, toutes les étapes trouvées');
  const parcours = async (E, id) => {
    const IE = s => E.w.__W.evalInterne(s);
    const pret = async avant => { for (let t = 0; t < 80; t++) { const x = E.d.querySelector('#visite'); if (!x) return; const p = x.querySelector('.visite-pas');
      if (!x.classList.contains('visite-attente') && p && p.textContent.trim() !== avant) return; await sleep(100); } };
    IE(`lancerVisite('${id}')`); await pret('');
    const n = Number(IE(`S.visite ? S.visite.etapes.length : 0`)); const pas = []; let sansCible = 0;
    for (let k = 0; k < 40 && E.d.querySelector('#visite'); k++) {
      const lib = E.d.querySelector('#visite .visite-pas').textContent.trim(); pas.push(lib);
      if (IE(`(() => { const V = S.visite, e = V && V.etapes[V.i]; return e && e.sel && !e.secours && !V.cible ? 'x' : ''; })()`) === 'x') sansCible++;
      E.d.querySelector('#visite [data-visite="suiv"]').click(); await pret(lib);
    }
    return { n, pas, sansCible, fini: !E.d.querySelector('#visite') };
  };
  const ouvertes = J('visitesPourMoi().map(v => v.id)');
  verifier(['accueil', 'eleves', 'stats', 'tableaux', 'intendance', 'viesco', 'secretariat', 'admin'].every(id => ouvertes.includes(id)) && !ouvertes.includes('infirmerie'), 'administration : huit visites ouvertes, pas celle de l’infirmerie (espace réservé)', ouvertes.join(','));
  for (const id of ['eleves', 'stats', 'tableaux', 'intendance', 'viesco', 'secretariat', 'admin']) {
    const r = await parcours(A, id);
    const suite = r.pas.every((p, k) => p === `${k + 1} / ${r.n}`);
    verifier(r.fini && r.pas.length === r.n && suite && !r.sansCible, `visite « ${id} » : ${r.n} étapes, chacune trouve son élément`, r.pas.join(' ; '));
  }
  verifier(A.S.page !== 'editeur' && !J('!!(S.brouillon && S.brouillon.visite)') && J('S.brouillonAvantVisite') === null, 'après la visite des tableaux, aucun brouillon de démonstration ne reste ouvert (un tableau en cours de composition est rendu tel quel, alpha 0.73.2)');
  verifier(J('S.visitesPrefs.faites').length === 8, 'les huit visites sont notées comme faites');
  verifier(exceptions(A).length === 0, 'aucune exception pendant les visites', exceptions(A).map(x => x.msg).join(' | '));

  titre('Visite guidée : quitter, Échap, aide et pied de page');
  I("lancerVisite('intendance')"); await sleep(900); await clic(A, '#visite [data-visite="suiv"]', 700);
  touche(A, A.d.activeElement || A.d.body, 'Escape'); await sleep(300);
  verifier(!A.d.querySelector('#visite') && A.S.page === 'tarifs', 'Échap quitte la visite et laisse sur la page ouverte');
  A.S.service = 'intendance'; A.ouvrir('menu'); await sleep(400);
  const lien = A.d.querySelector('.pied-espace [data-visite-lancer="intendance"]');
  verifier(!!lien, 'accueil de l’intendance : lien « Visite guidée » en pied de page');
  await clic(A, lien, 800);
  verifier(!!A.d.querySelector('#visite') && /Intendance/i.test(A.d.querySelector('.visite-espace').textContent), 'le lien relance la visite de l’intendance');
  await clic(A, '#visite [data-visite="quitter"]', 300);
  A.ouvrir('aide'); await sleep(400);
  const cartes = [...A.d.querySelectorAll('.visites-aide [data-visite-lancer]')];
  verifier(cartes.length === 8 && cartes.filter(c => /✓ faite/.test(c.textContent)).length === 8, 'aide : les huit visites, chacune marquée « ✓ faite »');
  await clic(A, cartes.find(c => c.dataset.visiteLancer === 'stats'), 900);
  verifier(A.S.page === 'stats' && !!A.d.querySelector('#visite'), 'depuis l’aide, une carte lance la visite et ouvre la page');
  await clic(A, '#visite [data-visite="quitter"]', 300);
  // tableaux : quitter pendant l'éditeur ne laisse pas de brouillon
  I("lancerVisite('tableaux', 4)"); await sleep(1000);
  verifier(A.S.page === 'editeur' && J('S.brouillon.visite') === true, 'étape de l’éditeur : un brouillon de démonstration est ouvert');
  await clic(A, '#visite [data-visite="quitter"]', 500);
  verifier(A.S.page === 'tableaux' && !J('S.brouillon'), 'quitter la visite dans l’éditeur revient à la liste sans rien créer');
  verifier(!lignes(A.db, 'Tableaux_travail').some(r => r.Nom === ''), 'aucun tableau vide créé par la visite');

  titre('Visite guidée : autres profils');
  const session = async email => { const E = creer({ js, html, db: A.db, formules: A.formules, sortie: OUT, utilisateur: { email, nom: email.split('@')[0], acces: 'editors' } }); E.activerACL(); await E.demarrer(); await sleep(900); return E; };
  const PROF = await session('prof@educagri.fr');
  const JP = s => JSON.parse(PROF.w.__W.evalInterne(`JSON.stringify(${s})`));
  const ouvP = JP('visitesPourMoi().map(v => v.id)');
  verifier(ouvP.includes('accueil') && !ouvP.includes('intendance') && !ouvP.includes('admin') && !ouvP.includes('infirmerie'), `enseignant : seulement les visites de ses espaces (${ouvP.join(', ')})`);
  PROF.S.service = null; PROF.ouvrir('menu'); await sleep(500);
  prop = PROF.d.querySelector('.visite-proposee');
  verifier(!!prop, 'enseignant : la visite d’accueil lui est proposée (sa propre trace)');
  await clic(PROF, prop.querySelector('[data-vp="tard"]'), 200);
  PROF.ouvrir('menu'); await sleep(300);
  verifier(!PROF.d.querySelector('.visite-proposee'), '« Plus tard » : plus proposée pendant la session');
  const autre = ouvP.find(id => id !== 'accueil' && id !== 'tableaux') || 'eleves';
  PROF.ouvrir(autre === 'eleves' ? 'eleves' : autre); await sleep(500);
  prop = PROF.d.querySelector('.visite-proposee');
  if (prop) { await clic(PROF, prop.querySelector('[data-vp="jamais"]'), 600); }
  verifier(JP('S.visitesPrefs.ignorer') === true, '« Ne plus me proposer de visites » est retenu', JP('S.visitesPrefs'));
  PROF.ouvrir('aide'); await sleep(400);
  verifier(!!PROF.d.querySelector('[data-visites-reproposer]'), 'l’aide permet de les proposer à nouveau');
  await clic(PROF, '[data-visites-reproposer]', 600);
  verifier(JP('S.visitesPrefs.ignorer') === false, 'les visites sont de nouveau proposées');
  const rvP = lignes(A.db, 'Notes_services').filter(r => r.Service === '_visites');
  verifier(rvP.length === 2 && rvP.some(r => r.Email === 'prof@educagri.fr'), 'chacun sa ligne « _visites » (adresse posée par Grist)');
  const INF = await session('inf@educagri.fr');
  const IIn = s => INF.w.__W.evalInterne(s);
  verifier(JSON.parse(IIn('JSON.stringify(visitesPourMoi().map(v => v.id))')).includes('infirmerie'), 'infirmier : la visite de l’infirmerie lui est ouverte');
  const r = await parcours(INF, 'infirmerie');
  verifier(r.fini && r.pas.length === r.n && !r.sansCible, `visite « infirmerie » : ${r.n} étapes, chacune trouve son élément`, r.pas.join(' ; '));
  verifier(exceptions(PROF).length === 0 && exceptions(INF).length === 0, 'aucune exception côté enseignant et infirmier', [...exceptions(PROF), ...exceptions(INF)].map(x => x.msg).join(' | '));

  titre('Visite guidée : sans la table des notes');
  const B = creer({ js, html, sortie: OUT }); await B.demarrer(); await sleep(900);
  const IB = s => B.w.__W.evalInterne(s);
  verifier(JSON.parse(IB('JSON.stringify([S.notesPretes, S.visitesChargees])')).join() === 'false,true', 'document sans table des notes : les visites restent disponibles');
  IB("lancerVisite('accueil')"); await sleep(600);
  for (let k = 0; k < 15 && B.d.querySelector('#visite'); k++) await clic(B, '#visite [data-visite="suiv"]', 300);
  verifier(JSON.parse(IB('JSON.stringify(S.visitesPrefs.faites)')).includes('accueil') && !B.db.Notes_services, 'la trace est gardée par le navigateur, sans créer de table');
  verifier(exceptions(A).length === 0 && exceptions(B).length === 0, 'aucune exception', [...exceptions(A), ...exceptions(B)].map(x => x.msg).join(' | '));

  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
