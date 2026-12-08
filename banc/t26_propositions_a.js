// Banc des propositions du couloir A (docs/PROPOSITIONS.md) : P4, P8, P9, P11, P12, P14, P22, P26, P30, P31, P32, P33, P34 (statistiques),
// P35, P36, P44, P48, P50. Modules 05 à 10 : accueil, élèves, statistiques, tableaux de travail, FREGATA, journal des modifications.
const { creer, sleep } = require('./banc.js');
const { js, html } = require('./fichiers.js');
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 600) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const lireBlob = (E, b) => new Promise((res, rej) => { const r = new E.w.FileReader(); r.onload = () => res(Buffer.from(r.result).toString('utf8')); r.onerror = rej; r.readAsArrayBuffer(b); });

(async () => {
  const A = creer({ js, html }); await A.demarrer(); await sleep(700);
  const I = s => A.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`));
  const clic = async (sel, t = 300) => { const b = typeof sel === 'string' ? A.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
  const saisir = async (el, v, type = 'change', t = 300) => { el.value = v; A.ev(el, type); await sleep(t); };
  const table = t => A.db[t] || { id: [] };
  const ligneDe = (t, id) => { const T = table(t), i = T.id.indexOf(id); return i < 0 ? null : Object.fromEntries(Object.keys(T).map(k => [k, T[k][i]])); };
  const T_TAB = J('T_TAB'), T_VAL = J('T_VAL'), T_JOU = J('T_JOU'), T_COR = J('T_COR');

  // ===================================================================
  titre('P4 · numéro d’un élève sans dossier : jamais réutilisé');
  I('window.__sv = { hors: S.hors, journal: S.journal, corrections: S.corrections }');
  I('S.hors = []; S.corrections = []; S.journal = [{ Dossier: "-3" }, { Dossier: "12345" }, { Dossier: "" }, { Dossier: "-x" }]');
  verifier(J('prochainNumeroHors()') === 4, 'un numéro resté au journal (élève retiré) n’est pas redonné', J('prochainNumeroHors()'));
  I('S.hors = [{ Dossier: "-1" }]; S.corrections = [{ Dossier: "-5" }, { Dossier: "77" }]');
  verifier(J('prochainNumeroHors()') === 6, 'corrections, journal et élèves intégrés comptent tous', J('prochainNumeroHors()'));
  I('S.hors = []; S.corrections = []; S.journal = []');
  verifier(J('prochainNumeroHors()') === 1, 'aucun numéro négatif connu : le premier est −1');
  I('S.hors = window.__sv.hors; S.journal = window.__sv.journal; S.corrections = window.__sv.corrections');

  // ===================================================================
  titre('P14 · alertes bloquantes sous l’en-tête de l’accueil');
  I('S.correctionsIllisibles = true'); A.ouvrir('menu'); await sleep(400);
  const bloc = A.d.querySelector('.alertes-bloquantes'), rech = A.d.querySelector('.recherche-accueil'), pied = A.d.querySelector('.pied-menu');
  verifier(bloc && /Corrections_DM/.test(bloc.textContent), 'table Corrections_DM illisible : alerte dans le bloc du haut');
  verifier(bloc && pied && !!(bloc.compareDocumentPosition(rech || pied) & 4) && !!A.d.querySelector('.corps-accueil > .alertes-bloquantes:first-child'), 'le bloc est le premier de l’accueil, avant la recherche');
  verifier(bloc && !/Premiers pas|Mise en place|classes? nouvelles?/.test(bloc.textContent), 'les rappels (premiers pas, classes nouvelles) ne sont pas dans le bloc du haut');
  I('S.correctionsIllisibles = false; window.__profil = S.profil; S.profil = "compte non déclaré"'); A.ouvrir('menu'); await sleep(300);
  verifier(/n’est pas déclaré/.test(A.T('.alertes-bloquantes')), 'compte non déclaré : alerte en haut');
  I('S.profil = window.__profil'); A.ouvrir('menu'); await sleep(300);
  verifier(!A.d.querySelector('.alertes-bloquantes') || !/Corrections_DM|n’est pas déclaré/.test(A.T('.alertes-bloquantes')), 'sans alerte de ce type : rien de tel en haut');

  // ===================================================================
  titre('P43 · rappel des sorties et arrivées FREGATA sur la tuile');
  I('window.__ca = calculerAnomalies; window.__fr = S.fregata; calculerAnomalies = () => ({ liste: [{ special: {}, champId: "sortie" }, { special: {}, champId: "arrivee", decision: {} }, { champId: "nom" }], rapp: { paires: [], seulsF: [], seulsDM: [] } }); S.fregata = [{}]; S.service = "secretariat"');
  A.aller('menu'); await sleep(300);
  const tuileF = [...A.d.querySelectorAll('.tuile')].find(b => b.dataset.aller === 'fregata');
  verifier(tuileF && /2 anomalies à traiter, dont 1 sortie ou arrivée à reporter/.test(tuileF.textContent), 'tuile FREGATA : les mouvements en attente sont rappelés', tuileF && tuileF.querySelector('em') && tuileF.querySelector('em').textContent);
  I('calculerAnomalies = window.__ca; S.fregata = window.__fr; S.service = null; S._aTraiter = undefined'); A.ouvrir('menu'); await sleep(200);

  // ===================================================================
  titre('P9 · « Marquer non venu » : confirmation et journal');
  const idE = J('S.eleves.filter(estInscrit)[3].id');
  I(`ouvrirFiche(${idE})`); await sleep(500);
  verifier(A.T('#fi-supprimer') === 'Marquer non venu', 'bouton « Marquer non venu »', A.T('#fi-supprimer'));
  await clic('#fi-supprimer', 200);
  verifier(A.T('#fi-supprimer') === 'Confirmer : non venu', 'premier clic : « Confirmer : non venu »', A.T('#fi-supprimer'));
  const nJ = table(T_JOU).id.length; await clic('#fi-supprimer', 1200);
  const derJ = ligneDe(T_JOU, table(T_JOU).id[table(T_JOU).id.length - 1]) || {};
  verifier(table(T_JOU).id.length === nJ + 1 && derJ.Origine === 'Élève marqué non venu' && !/Suppression/.test(derJ.Origine), 'journal : origine « Élève marqué non venu », plus « Suppression »', derJ.Origine);

  // ===================================================================
  titre('P31 · journal : archiver la sélection, désarchiver');
  A.ouvrir('modifs'); await sleep(500);
  const idL = derJ.id || table(T_JOU).id[table(T_JOU).id.length - 1];
  verifier(A.d.querySelector('#m-archiver-sel') && A.d.querySelector('#m-archiver-sel').disabled && !A.d.querySelector('#m-desarchiver-sel'), '« Archiver la sélection » présent, grisé sans ligne cochée');
  const caseL = () => A.d.querySelector(`[data-sel="${idL}"]`);
  caseL().checked = true; A.ev(caseL(), 'change'); await sleep(200);
  verifier(/Archiver la sélection \(1\)/.test(A.T('#m-archiver-sel')), 'une ligne cochée : « Archiver la sélection (1) »', A.T('#m-archiver-sel'));
  const autres = table(T_JOU).id.filter(i => i !== idL && !ligneDe(T_JOU, i).Archive_le).length;
  await clic('#m-archiver-sel', 900);
  verifier(!!ligneDe(T_JOU, idL).Archive_le && table(T_JOU).id.filter(i => i !== idL && !ligneDe(T_JOU, i).Archive_le).length === autres, 'seule la ligne cochée est archivée');
  await clic('[data-journal="archives"]', 300);
  verifier(A.d.querySelector('#m-desarchiver-sel') && !A.d.querySelector('#m-archiver-sel') && !!caseL(), 'onglet Archives : bouton « Désarchiver la sélection », la ligne y figure');
  caseL().checked = true; A.ev(caseL(), 'change'); await sleep(200); await clic('#m-desarchiver-sel', 900);
  verifier(!ligneDe(T_JOU, idL).Archive_le && /désarchivée/.test(A.T('#etat')), 'la ligne désarchivée revient dans les modifications en cours', A.T('#etat'));
  await clic('[data-journal="courant"]', 300);

  // ===================================================================
  titre('P22 · signalement : la mémorisation refusée n’annonce plus un échec');
  await clic(`[data-signaler="${idL}"]`, 400);
  const champA = A.d.querySelector('[data-mail="a"]'); champA.value = 'agent@exemple.fr'; A.ev(champA, 'input');
  A.d.querySelector('#mail-defaut').checked = true;
  I('window.__em = enregistrerMessagerie; enregistrerMessagerie = async () => { throw new Error("refus simulé"); }');
  await clic('#mail-marquer', 1200);
  I('enregistrerMessagerie = window.__em');
  verifier(!A.d.querySelector('#modale-mail') && !!ligneDe(T_JOU, idL).Signale_le, 'lignes marquées et fenêtre fermée malgré le refus de la mémorisation');
  verifier(/1 ligne signalée/.test(A.T('#etat')) && /destinataires non mémorisés/.test(A.T('#etat')), 'message « 1 ligne signalée », avec « destinataires non mémorisés »', A.T('#etat'));
  verifier(/n’ont pas pu être mémorisés/.test(A.erreurAffichee()) && !/Signalement impossible/.test(A.erreurAffichee()), 'avertissement distinct, sans « Signalement impossible »', A.erreurAffichee());
  I('erreur("")');

  // ===================================================================
  titre('P44 · boursiers : un seul enregistrement pour la classe');
  const classeB = J('(() => { const L = S.eleves.filter(estInscrit), n = {}; L.forEach(e => { n[e[COL.classe]] = (n[e[COL.classe]] || 0) + 1; }); return Object.keys(n).find(c => n[c] >= 3); })()');
  I(`S.modeEleves = 'effectifs'; S.classeListe = ${JSON.stringify(classeB)}`); A.aller('eleves'); await sleep(500);
  const selsB = [...A.d.querySelectorAll('[data-boursier]')];
  verifier(selsB.length >= 3 && A.d.querySelector('#lc-boursiers') && A.d.querySelector('#lc-boursiers').disabled, 'bouton « Enregistrer les boursiers » grisé au départ');
  const nCor = table(T_COR).id.length, nApp = A.appels.applyUserActions;
  const autreValeur = s => (s.value === 'Oui' ? 'Non' : 'Oui');
  await saisir(selsB[0], autreValeur(selsB[0]), 'change', 150); await saisir(selsB[1], autreValeur(selsB[1]), 'change', 150);
  verifier(table(T_COR).id.length === nCor && A.appels.applyUserActions === nApp && A.d.contains(selsB[0]), 'deux choix : aucune écriture, la page n’est pas redessinée');
  verifier(!A.d.querySelector('#lc-boursiers').disabled && /2 choix « Boursier » non enregistrés/.test(A.T('#lc-boursiers-etat')), 'compteur « 2 choix non enregistrés », bouton actif', A.T('#lc-boursiers-etat'));
  await clic('#retour-eff', 200);
  verifier(!!A.d.querySelector('#lc-boursiers') && /non enregistrés/.test(A.erreurAffichee()), 'quitter la page avec des choix en attente : avertissement, on reste sur la page', A.erreurAffichee());
  await saisir(selsB[2], autreValeur(selsB[2]), 'change', 150);
  // la même garde vaut pour la barre du haut, « ← Retour » et le logo (peutQuitterPage, module 04)
  I("ouvrir('stats')"); await sleep(300);
  verifier(A.S.page === 'eleves' && A.d.contains(selsB[0]) && /non enregistrés/.test(A.erreurAffichee()) && J('S.classeListe') === classeB, 'barre du haut avec des choix en attente : avertissement, on reste sur la liste de la classe', `${A.S.page} · ${A.erreurAffichee()}`);
  const nJ2 = table(T_JOU).id.length, nApp2 = A.appels.applyUserActions; await clic('#lc-boursiers', 1500);
  const nouvelles = table(T_JOU).id.slice(nJ2).map(i => ligneDe(T_JOU, i));
  verifier(nouvelles.length === 3 && nouvelles.every(l => l.Origine === 'Saisie des boursiers' && l.Champ === 'Boursier') && A.appels.applyUserActions === nApp2 + 1, 'trois choix envoyés en une seule écriture, tracés au journal',
    `${nouvelles.length} lignes, ${A.appels.applyUserActions - nApp2} écriture(s)`);
  verifier(/Boursiers mis à jour : 3 élèves/.test(A.T('#etat')) && A.d.querySelector('#lc-boursiers').disabled, 'message « Boursiers mis à jour : 3 élèves », bouton de nouveau grisé', A.T('#etat'));
  I("ouvrir('stats')"); await sleep(400);
  verifier(A.S.page === 'stats' && J('S.gardeQuitter') === null, 'une fois les boursiers enregistrés, la barre du haut quitte la page sans avertissement', A.S.page);
  // relecture : un nouvel affichage de la liste (synchronisation, « ↶ Annuler ») garde les choix en attente
  I(`S.modeEleves = 'effectifs'; S.classeListe = ${JSON.stringify(classeB)}`); A.aller('eleves'); await sleep(500);
  const selsC = [...A.d.querySelectorAll('[data-boursier]')], idC = selsC[0].dataset.boursier, vC = autreValeur(selsC[0]), nApp3 = A.appels.applyUserActions;
  await saisir(selsC[0], vC, 'change', 150);
  await A.rafraichir(); await sleep(300);
  const selC2 = A.d.querySelector(`[data-boursier="${idC}"]`);
  verifier(!A.d.contains(selsC[0]) && selC2 && selC2.value === vC && !A.d.querySelector('#lc-boursiers').disabled && /1 choix « Boursier » non enregistré$/.test(A.T('#lc-boursiers-etat')) && A.appels.applyUserActions === nApp3,
    'page redessinée par une synchronisation : le choix en attente, le compteur et le bouton sont rétablis', `${selC2 && selC2.value} · ${A.T('#lc-boursiers-etat')}`);
  I('rendre()'); await sleep(200);
  verifier((A.d.querySelector(`[data-boursier="${idC}"]`) || {}).value === vC && J('S.boursiersAttente.classe') === classeB, 'même chose après un simple nouvel affichage (« ↶ Annuler »)');
  await clic('#retour-eff', 200); verifier(!!A.d.querySelector('#lc-boursiers') && /non enregistré/.test(A.erreurAffichee()), 'la garde de sortie tient toujours après le nouvel affichage', A.erreurAffichee());
  await clic('#retour-eff', 300);
  verifier(!A.d.querySelector('#lc-boursiers') && J('S.boursiersAttente') === null && A.appels.applyUserActions === nApp3, 'second clic : on quitte sans enregistrer, les choix en attente sont oubliés');
  I(`S.classeListe = ${JSON.stringify(classeB)}`); A.aller('eleves'); await sleep(400);
  verifier((A.d.querySelector(`[data-boursier="${idC}"]`) || {}).value !== vC && A.d.querySelector('#lc-boursiers').disabled, 'de retour sur la liste : plus aucun choix en attente');
  I('S.classeListe = null'); A.ouvrir('menu'); await sleep(200);
  // relecture (P1) : un filtre « Type d’écart » mémorisé sous l'ancien nom ne vide plus la liste des anomalies
  I("S.fChamp = 'Présence dans Démarches ' + 'Simplifiées'; S.fStatut = 'tout'"); A.ouvrir('fregata'); await sleep(500);
  verifier(A.S.page === 'fregata' && J('S.fChamp') === '' && (!A.d.querySelector('#f-champ') || A.d.querySelector('#f-champ').value === ''), 'FREGATA : un type d’écart mémorisé qui n’existe plus retombe sur « Tous les écarts »', J('S.fChamp'));
  A.ouvrir('menu'); await sleep(200);

  // ===================================================================
  titre('P33 · liste par classe : lettre F ou G, date du tableau des effectifs');
  I('S.modeEleves = "liste"; S.classeListe = null; S.effDate = null'); A.aller('eleves'); await sleep(500);
  const lettresS = [...A.d.querySelectorAll('.liste-generale .lettre-sexe')].map(x => x.textContent);
  verifier(lettresS.length > 10 && lettresS.every(x => x === 'F' || x === 'G') && lettresS.includes('F') && lettresS.includes('G'), 'chaque élève porte une lettre F ou G, en plus de la couleur', lettresS.length);
  verifier(/F, nom en rose : fille/.test(A.T('.legende-lg')) && !A.d.querySelector('#lg-aujourdhui'), 'légende mise à jour ; à la date du jour, pas de bandeau');
  const an0 = J('dmy(DATE_RENTREE).getUTCFullYear()');
  I(`S.effDate = "${an0}-10-31"`); A.aller('eleves'); await sleep(500);
  verifier(new RegExp(`au 31/10/${an0}`).test(A.T('.eff-total')) && new RegExp(`Liste au 31/10/${an0}`).test(A.T('#vue')) && !!A.d.querySelector('#lg-aujourdhui'), 'date choisie dans le tableau des effectifs reprise et rappelée', A.T('.eff-total'));
  verifier(J(`photoAu(new Date("${an0}-10-31T00:00:00Z")).filter(x => x.present).length`) === A.d.querySelectorAll('[data-fiche-lg]').length, 'la liste est celle de cette date (même calcul que le tableau des effectifs)');
  let nF = A.fichiers.length; await clic('#lg-pdf', 300); for (let t = 0; t < 15000 && A.fichiers.length <= nF; t += 100) await sleep(100);
  const pdfL = A.fichiers.slice(nF).find(f => f.type === 'pdf');
  verifier(pdfL && pdfL.nom === `Liste_eleves_par_classe_31-10-${an0}.pdf`, 'PDF : la date figure dans le nom du fichier', pdfL && pdfL.nom);
  await clic('#lg-aujourdhui', 300);
  verifier(J('S.effDate') === null && !A.d.querySelector('#lg-aujourdhui'), '« Revenir à aujourd’hui » remet la date du jour');

  // ===================================================================
  titre('P34 et P50 · statistiques : libellés, thèmes, sommaire, graphiques cliquables');
  I('S.ongletStats = "ensemble"; S.statListe = null; S.statClasse = ""'); A.ouvrir('stats'); await sleep(600);
  const st = A.T('.graphes');
  verifier(/Filles et garçons/.test(st) && /Lien du responsable n°1/.test(st) && !/Civilité/.test(st) && !/(^| )Responsable n°1/.test(st), 'graphiques renommés « Filles et garçons » et « Lien du responsable n°1 »');
  const themes = [...A.d.querySelectorAll('.graphes > h2.section')].map(h => h.textContent);
  verifier(themes.length >= 5 && themes[0] === 'Effectifs et régimes' && themes.includes('Origine géographique') && themes.includes('Scolarité') && themes.includes('Familles'), 'graphiques regroupés par thème, avec un titre', themes.join(' | '));
  const liens = [...A.d.querySelectorAll('.sommaire-stats [data-stat-theme]')];
  verifier(liens.length === themes.length && liens.every(a => !!A.d.querySelector(`#stat-theme-${a.dataset.statTheme}`)), 'sommaire en tête : un lien par thème, vers son titre');
  liens[1].click();
  const cliquables = [...A.d.querySelectorAll('.graphe')].filter(g => g.querySelector('.graphe-cliquable')).map(g => g.querySelector('h2').textContent);
  verifier(cliquables.join('|') === 'Effectif par classe|Régime' && [...A.d.querySelectorAll('.graphe')].every(g => !!g.querySelector('[data-action]') === !!g.querySelector('.graphe-cliquable')), 'seuls les deux graphiques cliquables portent la mention', cliquables.join('|'));
  // PDF de la page : même ordre que l'écran ; une exclusion enregistrée sous l'ancien titre vaut toujours
  I('window.__pdf = exporterPDF; window.__od = optionsDoc; window.__sections = null; exporterPDF = async o => { window.__sections = o.sections.map(x => x.titre); }');
  await clic('#stat-pdf', 600);
  const ordre = J('window.__sections') || [], ecran = [...A.d.querySelectorAll('.graphes .graphe > h2')].map(h => h.textContent);
  verifier(ordre[0] === 'Chiffres clés' && ordre.slice(1).join('|') === ecran.join('|') && ordre.indexOf('Âge') < ordre.indexOf('Démissions par mois'), 'PDF des statistiques : graphiques dans l’ordre de l’écran', ordre.join(' | '));
  I('optionsDoc = async () => ({ exclus: ["Civilité", "Responsable n°1", "Âge"] })'); await clic('#stat-pdf', 600);
  const ordre2 = J('window.__sections') || [];
  verifier(ordre2.length === ordre.length - 3 && !ordre2.includes('Filles et garçons') && !ordre2.includes('Lien du responsable n°1') && !ordre2.includes('Âge'), 'modèle qui décochait « Civilité » et « Responsable n°1 » : les graphiques renommés restent écartés', ordre2.join(' | '));
  I('exporterPDF = window.__pdf; optionsDoc = window.__od');

  // ===================================================================
  titre('P8 et P32 · effectifs d’octobre : saisie sur place, total repris de la somme des classes');
  I('S.ongletStats = "octobre"; S.brouillonOct = null; S.octModifie = false'); A.ouvrir('stats'); await sleep(500);
  const courante = `${an0}-${an0 + 1}`;
  verifier(new RegExp(`${courante} : \\d+`).test(A.T('#oct-total')), 'année en cours : un total d’octobre est affiché (même date que le détail)', A.T('#oct-total .note'));
  verifier(J(`effectifAu(new Date(Math.min(Date.UTC(${an0}, 9, 31), aujourdhuiUTC().getTime())))`) === Number((new RegExp(`${courante} : (\\d+)`).exec(A.T('#oct-total')) || [])[1]), 'ce total est l’effectif à la date du détail');
  A.d.querySelector('#oct-nouvelle-annee').value = '2001-2002'; await clic('#oct-ajouter-annee', 300);
  const casesO = [...A.d.querySelectorAll('[data-oct="2001-2002"]')];
  verifier(casesO.length >= 2 && !/2001-2002 :/.test(A.T('#oct-total')), 'année ajoutée, encore sans total');
  casesO[0].focus(); await saisir(casesO[0], '17', 'input', 100); casesO[1].focus(); await saisir(casesO[1], '2x5', 'input', 100);
  verifier(A.d.contains(casesO[0]) && A.d.contains(casesO[1]) && A.d.activeElement === casesO[1] && casesO[1].value === '25', 'la saisie ne redessine pas le tableau : les cases et le curseur restent en place, les lettres sont retirées');
  verifier(A.T('[data-oct-somme="2001-2002"]') === '42' && /Modifications non enregistrées/.test(A.T('#oct-etat')) && !A.d.querySelector('#oct-enregistrer').disabled && J('S.brouillonOct["2001-2002"]')[casesO[0].dataset.cl] === 17,
    'total des classes, brouillon et « Modifications non enregistrées » à jour', A.T('[data-oct-somme="2001-2002"]'));
  verifier(/2001-2002 : 42 \(somme des classes\)/.test(A.T('#oct-total')) && /Somme des classes/.test(A.T('#oct-total')) && !!A.d.querySelector('#oct-total svg rect'), 'total d’octobre manquant : somme des classes, signalée comme telle, avec sa barre', A.T('#oct-total .note'));
  await saisir(casesO[0], '20', 'change', 100);
  verifier(A.T('[data-oct-somme="2001-2002"]') === '45' && A.d.contains(casesO[0]), 'correction d’une case : total recalculé sur place');
  I('S.historique["2001-2002"] = Array(12).fill(null); S.historique["2001-2002"][I_OCT] = 50; vueOctobre()'); await sleep(200);
  verifier(/2001-2002 : 50/.test(A.T('#oct-total')) && !/2001-2002 : 50 \(somme/.test(A.T('#oct-total')) && /effectif total : 50/.test(A.T('[data-oct-somme="2001-2002"]')), 'total saisi dans « Effectif pluriannuel » : il prime, l’écart avec la somme est indiqué');
  I('delete S.historique["2001-2002"]'); await clic('#oct-annuler', 300);

  // ===================================================================
  titre('Tableaux de travail : préparation d’un tableau d’essai');
  const dossiers = J('(() => { const L = S.eleves.filter(estInscrit), c1 = L[0][COL.classe]; return [...L.filter(e => e[COL.classe] === c1).slice(0, 2), ...L.filter(e => e[COL.classe] !== c1).slice(0, 1)].map(e => String(e[COL.dossier])); })()');
  const conf = { sources: ['nom', 'prenom', 'classe'], colonnes: [{ id: 'c1', nom: 'Rendu', type: 'case', choix: '' }, { id: 'c2', nom: 'Montant', type: 'nombre', choix: '' }], classes: [], regimes: [], cible: 'eleves', eleves: dossiers };
  await I(`(async () => { await chargerTableaux(); await creerTablesSiBesoin(); const r = await appliquerActions([['AddRecord', T_TAB, null, { Nom: 'Essai couloir A', Config: ${JSON.stringify(JSON.stringify(conf))}, Modifie_le: '' }]]); window.__tid = r.retValues[0]; await chargerTableaux(); })()`);
  const tid = J('window.__tid');
  const ouvrirTab = async () => { I(`S.tableauId = ${tid}; S.qTab = ''`); A.aller('tableau'); await sleep(500); };
  await ouvrirTab();
  const cellule = (d, c) => A.d.querySelector(`#tab-corps td.t[data-dossier="${d}"][data-col="${c}"] input`);
  verifier(A.d.querySelectorAll('#tab-corps tr').length === 3 && !!cellule(dossiers[0], 'c1'), 'tableau d’essai ouvert : trois élèves, deux classes');

  titre('P36 · la première saisie met à jour la date du tableau');
  const c1 = cellule(dossiers[0], 'c1'); c1.checked = true; A.ev(c1, 'change'); await sleep(900);
  const date1 = ligneDe(T_TAB, tid).Modifie_le;
  verifier(!!date1 && !isNaN(Date.parse(date1)) && J(`S.tableaux.find(t => t.id === ${tid}).modifie`) === date1, 'date du tableau mise à jour à la première saisie (tri « Récents »)', date1);
  const c1b = cellule(dossiers[2], 'c1'); c1b.checked = true; A.ev(c1b, 'change'); await sleep(900);
  verifier(ligneDe(T_TAB, tid).Modifie_le === date1 && table(T_VAL).id.filter(i => ligneDe(T_VAL, i).Tableau === tid).length === 2, 'saisies suivantes de la session : la date n’est plus réécrite, les valeurs sont enregistrées');
  verifier(J('S.annulations.length ? S.annulations[S.annulations.length - 1].tables : []').join() === T_VAL, '« ↶ Annuler » ne porte que sur la valeur saisie, pas sur la date');

  titre('P12 · nombre refusé : message, puis effacement');
  const c2 = cellule(dossiers[0], 'c2'), nV = table(T_VAL).id.length;
  await saisir(c2, 'douze', 'change', 400);
  verifier(/Colonne « Montant » : écris un nombre \(la virgule est acceptée\)/.test(A.erreurAffichee()) && table(T_VAL).id.length === nV && c2.getAttribute('aria-invalid') === 'true', 'saisie « douze » : message explicite, rien n’est enregistré', A.erreurAffichee());
  await saisir(c2, '12,5', 'change', 900);
  verifier(!A.erreurAffichee() && table(T_VAL).id.length === nV + 1 && !c2.hasAttribute('aria-invalid'), 'saisie « 12,5 » : message effacé, valeur enregistrée', A.erreurAffichee());

  titre('P36 · les saisies des autres personnes arrivent sans « Actualiser »');
  const V = table(T_VAL), iV = V.id.findIndex(i => ligneDe(T_VAL, i).Tableau === tid && ligneDe(T_VAL, i).Colonne === 'c2'); V.Valeur[iV] = '99';
  V.id.push(Math.max(...V.id) + 1); Object.keys(V).forEach(k => { if (k !== 'id') V[k].push(k === 'Tableau' ? tid : k === 'Dossier' ? dossiers[1] : k === 'Colonne' ? 'c2' : k === 'Valeur' ? '7' : null); });
  const c2c = cellule(dossiers[2], 'c2'); c2c.focus(); c2c.value = 'en cours';
  const relu = await I('relireValeursTableau()'); await sleep(100);
  verifier(relu === true && cellule(dossiers[0], 'c2').value === '99' && cellule(dossiers[1], 'c2').value === '7' && A.d.contains(c2), 'valeurs d’une autre personne affichées sur place (tableau non redessiné)', `${cellule(dossiers[0], 'c2').value} / ${cellule(dossiers[1], 'c2').value}`);
  verifier(c2c.value === 'en cours' && A.d.activeElement === c2c, 'la case en cours de saisie n’est pas écrasée');
  c2c.value = ''; c2c.blur();
  I('S.tabEnCours = 1'); const relu2 = await I('relireValeursTableau()'); I('S.tabEnCours = 0');
  verifier(relu2 === false, 'pas de relecture pendant un enregistrement');
  // relecture : une case de date qui refuse une ancienne valeur en texte ne déclenche pas « case mise à jour » à chaque relecture
  const cD = cellule(dossiers[1], 'c2'), iD = V.id.findIndex(i => ligneDe(T_VAL, i).Tableau === tid && ligneDe(T_VAL, i).Dossier === dossiers[1] && ligneDe(T_VAL, i).Colonne === 'c2');
  cD.type = 'date'; cD.value = ''; V.Valeur[iD] = '12/03'; I('etat("")');
  await I('relireValeursTableau()'); await sleep(100);
  verifier(cD.value === '' && !/mise à jour/.test(A.T('#etat')), 'valeur que la case refuse d’afficher : pas de faux message « saisie d’une autre personne »', A.T('#etat'));
  cD.type = 'text'; V.Valeur[iD] = '7'; await I('relireValeursTableau()'); await sleep(100); I('etat("")');
  verifier(J('!!S._minuteurTableau'), 'relecture régulière en place tant que le tableau est ouvert');

  titre('P26 · PDF, Excel et CSV : même contenu, même règle');
  const csv = async () => { const n = A.fichiers.length; await clic('#tab-csv', 200); const f = A.fichiers.slice(n).find(x => x.type === 'csv'); return f ? { nom: f.nom, lignes: (await lireBlob(A, f.blob)).split('\r\n') } : { nom: '', lignes: [] }; };
  const tout = await csv();
  // alpha 0.73.13 (décision P98 du 8 décembre 2026) : le CSV porte le nom de l'export Excel (nomDeFichier) : « Essai_couloir_A.csv » (avant : « Essai couloir A.csv »)
  verifier(tout.lignes.length === 4 && tout.nom === 'Essai_couloir_A.csv' && tout.lignes.filter(l => /"X"/.test(l)).length === 2 && !tout.lignes.some(l => /"Oui"/.test(l)), 'CSV, onglet « Toutes » : tous les élèves ; une case cochée vaut « X » comme en PDF et Excel', tout.lignes.length);
  verifier(/les 2 classes du tableau/.test(A.d.querySelector('#tab-csv').title) && /filtre des lignes n’est pas suivi/.test(A.d.querySelector('#tab-xlsx').title) && /« X »/.test(A.d.querySelector('#tab-pdf').title), 'infobulles : ce qui sera exporté', A.d.querySelector('#tab-csv').title);
  const onglet = [...A.d.querySelectorAll('[data-feuille]')].find(b => b.dataset.feuille && A.d.querySelectorAll('#tab-corps tr').length); const feuilleA = J(`S.eleves.find(e => String(e[COL.dossier]) === ${JSON.stringify(dossiers[0])})[COL.classe]`);
  await clic([...A.d.querySelectorAll('[data-feuille]')].find(b => b.dataset.feuille === feuilleA) || onglet, 300);
  const une = await csv();
  // P98 (alpha 0.73.13) : nom « Essai_couloir_A_… », comme l'export Excel (avant : « Essai couloir A … »)
  verifier(une.lignes.length === 3 && une.nom !== tout.nom && /^Essai_couloir_A_/.test(une.nom), 'CSV, onglet d’une classe : seulement cette classe (comme le PDF), nom du fichier complété', `${une.lignes.length} lignes, ${une.nom}`);
  verifier(/la classe affichée/.test(A.d.querySelector('#tab-xlsx').title) && /onglet « Toutes »/.test(A.d.querySelector('#tab-csv').title), 'infobulles : la classe affichée, et comment tout exporter');
  A.d.querySelector('#tab-recherche').value = 'zzzz'; A.ev(A.d.querySelector('#tab-recherche'), 'input'); await sleep(200);
  verifier((await csv()).lignes.length === 3, 'le filtre des lignes n’est suivi par aucun export (annoncé dans l’infobulle)');
  A.d.querySelector('#tab-recherche').value = ''; A.ev(A.d.querySelector('#tab-recherche'), 'input'); await sleep(200);
  if (!J('!!(window.XLSX && window.XLSX.utils)')) { await clic('#tab-xlsx', 2500); }
  I('window.__wb = null; window.__wf = window.XLSX.writeFile; window.XLSX = { ...window.XLSX, writeFile: (wb, nom) => { window.__wb = { noms: wb.SheetNames, nom, a2: Object.values(wb.Sheets)[0], n: window.XLSX.utils.sheet_to_json(Object.values(wb.Sheets)[0], { header: 1 }).length }; } }');
  await clic('#tab-xlsx', 400);
  const wb1 = J('window.__wb ? { noms: window.__wb.noms, nom: window.__wb.nom, n: window.__wb.n } : null');
  verifier(wb1 && wb1.noms.length === 1 && wb1.n === 3 && wb1.nom === une.nom.replace(/\.csv$/, '.xlsx').replace(/[^\p{L}\d.]+/gu, '_'), 'Excel, onglet d’une classe : une seule feuille, les mêmes lignes que le CSV', JSON.stringify(wb1));
  await clic(A.d.querySelector('[data-feuille=""]'), 300); await clic('#tab-xlsx', 400);
  const wb2 = J('window.__wb ? { noms: window.__wb.noms, n: window.__wb.n } : null');
  verifier(wb2 && wb2.noms.length === 3 && wb2.noms[0] === 'Toutes les classes' && wb2.n === 4, 'Excel, onglet « Toutes » : « Toutes les classes » et une feuille par classe', JSON.stringify(wb2));
  I('window.__pdf = exporterPDF; window.__p = null; exporterPDF = async o => { window.__p = { nom: o.nom, n: o.sections.reduce((s, x) => s + x.lignes.length, 0), x: JSON.stringify(o.sections).split(\'"X"\').length - 1 }; }');
  await clic('#tab-pdf', 500);
  const p1 = J('window.__p'); I('exporterPDF = window.__pdf');
  verifier(p1 && p1.n === 3 && p1.x === 2, 'PDF, onglet « Toutes » : les mêmes lignes et les mêmes « X »', JSON.stringify(p1));

  titre('P48 · dupliquer un tableau');
  const bDup = A.d.querySelector('#tab-dupliquer'); verifier(!!bDup && bDup.textContent === 'Dupliquer', 'bouton « Dupliquer » dans le tableau ouvert');
  const nT = table(T_TAB).id.length, nV2 = table(T_VAL).id.length; await clic(bDup, 400);
  const B = J('S.brouillon');
  verifier(J('S.page') === 'editeur' && B && B.id === null && B.nom === 'Essai couloir A (copie)' && A.d.querySelector('#ed-nom').value === 'Essai couloir A (copie)', 'l’éditeur s’ouvre sur une copie, nom suivi de « (copie) »');
  verifier(B.colonnes.map(c => `${c.nom}:${c.type}`).join() === 'Rendu:case,Montant:nombre' && B.colonnes.every(c => !['c1', 'c2'].includes(c.id)) && new Set(B.colonnes.map(c => c.id)).size === 2
    && B.sources.join() === 'nom,prenom,classe' && B.eleves.join() === dossiers.join() && B.cible === 'eleves', 'mêmes élèves, informations et colonnes ; chaque colonne a un nouvel identifiant', JSON.stringify(B.colonnes));
  await clic('#ed-enregistrer', 1200);
  const tid2 = J('S.tableauId');
  verifier(table(T_TAB).id.length === nT + 1 && tid2 !== tid && table(T_VAL).id.length === nV2 && [...A.d.querySelectorAll('#tab-corps input')].every(x => (x.type === 'checkbox' ? !x.checked : !x.value)), 'copie enregistrée : un tableau de plus, aucune valeur copiée', A.erreurAffichee());
  verifier(J(`S.tableaux.find(t => t.id === ${tid}).colonnes.map(c => c.id)`).join() === 'c1,c2' && table(T_VAL).id.filter(i => ligneDe(T_VAL, i).Tableau === tid).length >= 3, 'le tableau d’origine garde ses colonnes et ses valeurs');

  titre('P35 et P30 · éditeur : curseur dans la colonne ajoutée, ordre des colonnes');
  await ouvrirTab(); await clic('#tab-modifier', 400);
  await clic('#ed-ajouter', 200);
  const noms = [...A.d.querySelectorAll('#ed-colonnes [data-champ=nom]')];
  verifier(noms.length === 3 && A.d.activeElement === noms[2], 'après « Ajouter une colonne », le curseur est dans le nom de la nouvelle colonne');
  await saisir(noms[2], 'Remarque', 'input', 100);
  verifier(A.d.querySelector('[data-monter="0"]').disabled && A.d.querySelector('[data-descendre="2"]').disabled && !A.d.querySelector('[data-descendre="0"]').disabled, 'flèches ↑ ↓ par colonne ; la première ne monte pas, la dernière ne descend pas');
  await clic('[data-descendre="0"]', 200);
  verifier(J('S.brouillon.colonnes.map(c => c.id)').slice(0, 2).join() === 'c2,c1' && [...A.d.querySelectorAll('#ed-colonnes [data-champ=nom]')].map(x => x.value).join() === 'Montant,Rendu,Remarque', '« descendre » échange la colonne avec la suivante', J('S.brouillon.colonnes.map(c => c.nom)').join());
  await clic('[data-monter="2"]', 200);
  verifier([...A.d.querySelectorAll('#ed-colonnes [data-champ=nom]')].map(x => x.value).join() === 'Montant,Remarque,Rendu', '« monter » échange la colonne avec la précédente');
  const nV3 = table(T_VAL).id.length; await clic('#ed-enregistrer', 1200);
  const confE = JSON.parse(ligneDe(T_TAB, tid).Config);
  verifier(!A.erreurAffichee() && confE.colonnes.map(c => c.nom).join() === 'Montant,Remarque,Rendu' && confE.colonnes[0].id === 'c2' && confE.colonnes[2].id === 'c1' && table(T_VAL).id.length === nV3, 'ordre enregistré ; aucune valeur supprimée', A.erreurAffichee());
  verifier([...A.d.querySelectorAll('table.travail thead th.t')].map(th => th.textContent).join() === 'Montant,Remarque,Rendu' && cellule(dossiers[0], 'c2').value === '99' && cellule(dossiers[0], 'c1').checked, 'les valeurs ont suivi leur colonne (identifiants inchangés)');

  titre('P36 · saisie d’un collègue pendant que l’éditeur est ouvert : pas de fausse alerte');
  await clic('#tab-modifier', 400);
  const Tt = table(T_TAB), iT = Tt.id.indexOf(tid); Tt.Modifie_le[iT] = new Date(Date.now() + 5000).toISOString();   // un collègue saisit une valeur : seule la date change
  await clic('#ed-enregistrer', 1200);
  verifier(J('S.page') === 'tableau' && !/autre personne/.test(A.erreurAffichee()), 'seule la date a changé : enregistrement sans alerte', A.erreurAffichee());
  await clic('#tab-modifier', 400);
  Tt.Modifie_le[iT] = new Date(Date.now() + 9000).toISOString(); Tt.Config[iT] = JSON.stringify({ ...JSON.parse(Tt.Config[iT]), colonnes: [...JSON.parse(Tt.Config[iT]).colonnes, { id: 'c9', nom: 'Ajout du collègue', type: 'texte', choix: '' }] });
  await clic('#ed-enregistrer', 1200);
  verifier(J('S.page') === 'editeur' && /modifié par une autre personne/.test(A.erreurAffichee()), 'composition changée par un collègue : l’alerte et la confirmation restent', A.erreurAffichee());
  await clic('#ed-annuler', 500);

  titre('P11 · suppression d’un tableau : récupérable, et le message le dit');
  I(`S.tableauId = ${tid2}; S.qTab = ''`); A.aller('tableau'); await sleep(500); await clic('#tab-modifier', 400);
  await clic('#ed-supprimer', 200);
  verifier(/^Confirmer la suppression \(récupérable dans la corbeille\)/.test(A.T('#ed-supprimer')) && !/définitive/.test(A.T('#ed-supprimer')), 'confirmation : « récupérable dans la corbeille », plus « définitive »', A.T('#ed-supprimer'));
  const nAnn = J('S.annulations.length'); await clic('#ed-supprimer', 1200);
  verifier(!table(T_TAB).id.includes(tid2) && J('S.page') === 'tableaux' && /supprimé/.test(A.T('#etat')) && /↶ Annuler/.test(A.T('#etat')) && /corbeille/.test(A.T('#etat')), 'tableau supprimé ; le message rappelle « ↶ Annuler » et la corbeille', A.T('#etat'));
  verifier(J('S.annulations.length') === nAnn + 1 && /suppression du tableau « Essai couloir A \(copie\) »/.test(J('S.annulations[S.annulations.length - 1].libelle')), 'la suppression est bien annulable (libellé dans « ↶ Annuler »)');

  const erreurs = A.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
  verifier(!erreurs.length, 'aucune exception', erreurs.map(x => x.msg).join(' | '));
  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
