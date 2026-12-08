// Banc du couloir A, groupe « rapidité » (docs/PROPOSITIONS.md) : P76 (aide, annuaire, filtre des lignes d'un tableau, Modifications), P77, P80, P81,
// P87, P88 (photoAu, effectifAu), P89 (suivi : chargerSuivi, executer, decider, annulerDecision, assurerTablesSuivi, annulerCorrection), P91.
// Modules 05 à 10. Rien ne doit changer à l'écran : chaque partie compare ce qui s'affiche à un calcul de référence refait sur place, et compte les
// calculs, les redessins et les lectures. Les mesures « avant » citées dans les libellés ont été relevées avec ce même fichier sur l'alpha 0.73.8
// publiée (commit ef2659a). Données : le jeu fictif du banc (banc/jeu_fictif.js), aucun élève réel.
const fs = require('fs'), { creer, sleep, rejets } = require('./banc.js');
const { js, html, fregata: FREGATA } = require('./fichiers.js');
const D = Number(process.env.DELAI) || 600;   // attente après une écriture
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail !== '' ? '→ ' + String(detail).slice(0, 600) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const mesure = (lib, v) => console.log(`    mesure · ${lib} : ${v}`);
const fichier = (buf, nom) => ({ name: nom, size: buf.length, type: '', arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), text: async () => buf.toString('utf8') });

(async () => {
  const A = creer({ js, html }); await A.demarrer(); await sleep(700);
  const I = s => A.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`));
  const clic = async (sel, t = 300) => { const b = typeof sel === 'string' ? A.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
  const taper = (el, v) => { el.value = v; A.ev(el, 'input'); };
  const deposer = (sel, f) => { const inp = A.d.querySelector(sel); Object.defineProperty(inp, 'files', { value: [f], configurable: true }); A.ev(inp, 'change'); };
  // compteur d'appels d'une fonction du widget (déclarée par « function »)
  const compteur = nom => { const k = JSON.stringify(nom); I(`window.__n = window.__n || {}; window.__n[${k}] = 0; ${nom} = (f => function () { window.__n[${k}]++; return f.apply(this, arguments); })(${nom})`);
    return { lu: () => J(`window.__n[${k}]`), zero: () => { I(`window.__n[${k}] = 0`); } }; };
  const lectures = t => A.appels.parTable['lire:' + t] || 0;
  const T_TAB = J('T_TAB'), T_VAL = J('T_VAL'), T_JOU = J('T_JOU'), T_COR = J('T_COR'), T_DEC = J('T_DEC'), T_HORS = J('T_HORS'), T_PGEN = J('T_PGEN');
  const SUIVI = [T_DEC, T_COR, T_JOU, T_HORS], lusSuivi = () => SUIVI.map(lectures), ecart = (a, b) => b.map((x, i) => x - a[i]).join(',');

  // tables du widget (installation complète, comme dans un document en service) ; la lecture des notes toutes les 90 secondes est arrêtée,
  // pour que les lectures comptées soient celles des gestes du test
  A.ouvrir('admin'); await sleep(200); await clic('#adm-installer', 1800); I('clearInterval(S._minuteurNotes)');
  const an0 = J('dmy(DATE_RENTREE).getUTCFullYear()'), C = A.w.__W.COL, ch = A.db[J('tableDS()')], dos = i => String(ch[C.dossier][i]);
  verifier(J('typeof versionDonnees') === 'function' && J('typeof dessinerTableaux') === 'function' && J('typeof rapprocherEtComparer') === 'function', 'widget construit avec les modifications du couloir A');

  // ===================================================================
  titre('P88 · effectif à une date : effectifs de fin de mois gardés, mêmes résultats que le calcul d’origine');
  // Référence : le calcul d'origine (alpha 0.73.8), avec sa recherche dans toute la liste des corrections
  I(`window.__corr = (e, c) => (S.corrections || []).find(x => String(x.Dossier) === String(e[COL.dossier]) && x.Colonne === c);
    window.__photoRef = D => { const rentree = dmy(DATE_RENTREE); return S.eleves.map(e => { const cR = window.__corr(e, COL.regime), cC = window.__corr(e, COL.classe), effR = cR && dmy(cR.Date_effet), effC = cC && dmy(cC.Date_effet);
      const regime = (effR && D < effR ? cR.Valeur_origine : e[COL.regime]) || '', classe = (effC && D < effC ? cC.Valeur_origine : e[COL.classe]) || '';
      const arr = dmy(e[P.arrivee]), so = dmy(e[P.sortie]), nonVenu = e[P.statut] === NON_VENU && D >= rentree, sorti = e[P.statut] === DEMISSION && !!so && so <= D;
      return [regime, classe, !(arr && arr > D) && !nonVenu && !sorti && !(e[P.statut] === DEMISSION && !so), nonVenu, sorti || (e[P.statut] === DEMISSION && !so), !!arr && arr <= D && e[P.statut] !== NON_VENU]; }); };
    window.__dates = () => { const an = dmy(DATE_RENTREE).getUTCFullYear(), L = [aujourdhuiUTC(), dmy(DATE_RENTREE)]; for (let i = 0; i < 12; i++) L.push(new Date(Date.UTC(i < 5 ? an : an + 1, (7 + i) % 12 + 1, 0)));
      ['30/09', '01/10', '05/10', '11/10', '12/10', '02/11', '03/11'].forEach(j => L.push(dmy(j + '/' + an))); return L; };
    window.__memes = () => window.__dates().filter(D => JSON.stringify(photoAu(D).map(x => [x.regime, x.classe, x.present, x.nonVenu, x.sorti, x.arrive])) !== JSON.stringify(window.__photoRef(D))
      || effectifAu(D) !== window.__photoRef(D).filter(x => x[2]).length).map(D => D.toISOString().slice(0, 10));`);
  const cor = (i, Colonne, Valeur, extra = {}) => ['AddRecord', T_COR, null, { Dossier: dos(i), Colonne, Champ: Colonne, Valeur, Valeur_origine: '', ...extra }];
  await A.w.grist.docApi.applyUserActions([
    cor(0, '_statut', 'Démissionnaire'), cor(0, '_date_sortie', `05/10/${an0}`), cor(1, '_statut', 'Démissionnaire'), cor(2, '_statut', 'Non venu'), cor(3, '_date_arrivee', `02/11/${an0}`),
    cor(4, C.regime, 'Interne-externé', { Valeur_origine: ch[C.regime][4], Date_effet: `01/10/${an0}` }), cor(5, C.regime, 'Maître au pair', { Valeur_origine: ch[C.regime][5], Date_effet: `12/10/${an0}` }),
    cor(6, C.classe, ch[C.classe].find(c => c && c !== ch[C.classe][6]), { Valeur_origine: ch[C.classe][6], Date_effet: `03/11/${an0}` }),
    cor(7, '_statut', 'Démissionnaire'), cor(7, '_date_sortie', `12/09/${an0}`),
    cor(8, C.regime, 'Externe', { Valeur_origine: 'Interne' }), cor(8, C.regime, 'Demi-pensionnaire', { Valeur_origine: 'Externe', Date_effet: `11/10/${an0}` }),   // deux corrections pour la même colonne : la première compte
  ]);
  await I('chargerSuivi().then(() => recalculer())'); await sleep(200);
  verifier(J('window.__memes()').length === 0, 'avec démissions, non venu, arrivée, changements de régime et de classe datés : même photo et même effectif que le calcul d’origine, à 21 dates', J('window.__memes()').join(' '));
  verifier(J(`(() => { const e = S.eleves.find(x => String(x[COL.dossier]) === ${JSON.stringify(dos(8))}); return correctionDe(e, COL.regime) === window.__corr(e, COL.regime) && correctionDe(e, 'colonne_absente') === undefined; })()`),
    'deux corrections pour le même dossier et la même colonne : c’est la première qui compte, comme dans la recherche d’origine');
  const cPhoto = compteur('photoAu');
  I('S.modeEleves = "effectifs"; S.classeListe = null; S.effDate = null'); A.aller('eleves'); await sleep(300);
  const nMois = A.d.querySelectorAll('#vue [data-mois]').length, premier = cPhoto.lu(), tuilesMois = () => [...A.d.querySelectorAll('#vue [data-mois]')].map(b => `${b.dataset.mois}=${b.querySelector('b').textContent}`).join(' ');
  const mois1 = tuilesMois(); cPhoto.zero(); I('vueEffectifs()'); await sleep(100);
  verifier(nMois >= 1 && cPhoto.lu() === 1 && tuilesMois() === mois1, `tableau des effectifs réaffiché : une seule photo (celle du tableau) au lieu de ${1 + nMois} ; les ${nMois} tuiles de mois sont reprises telles quelles`, `${cPhoto.lu()} photos, première fois ${premier}`);
  mesure('photos calculées pour un affichage du tableau des effectifs', `${premier} la première fois, puis ${cPhoto.lu()} (avant : ${1 + nMois} à chaque affichage)`);
  let incoherents = 0; const total = () => Number(A.T('.eff-total b'));
  for (const b0 of [...A.d.querySelectorAll('#vue [data-mois]')].filter(b => b.dataset.mois)) { const iso = b0.dataset.mois, v = Number(b0.querySelector('b').textContent);
    [...A.d.querySelectorAll('#vue [data-mois]')].find(x => x.dataset.mois === iso).click(); await sleep(60); if (total() !== v) incoherents++; }
  if (A.d.querySelector('#eff-aujourdhui')) await clic('#eff-aujourdhui', 100);
  verifier(incoherents === 0, 'chaque tuile de mois donne le total du tableau ouvert à cette date');
  cPhoto.zero(); const pluri = J('effectifsMensuelsEnCours()'), refPluri = J(`(() => { const an = dmy(DATE_RENTREE).getUTCFullYear(), m0 = new Date(), auj = new Date(Date.UTC(m0.getFullYear(), m0.getMonth(), m0.getDate())); return MOIS_SCOLAIRES.map((m, i) => { const annee = i < 5 ? an : an + 1, mo = (7 + i) % 12, debut = new Date(Date.UTC(annee, mo, 1)), fin = new Date(Date.UTC(annee, mo + 1, 0));
    return debut > auj ? null : window.__photoRef(fin > auj ? auj : fin).filter(x => x[2]).length; }); })()`);   // P100 (alpha 0.73.13) : « aujourd'hui » pris comme le tableau des effectifs (jour local à minuit UTC), et non plus l'instant présent
  verifier(JSON.stringify(pluri) === JSON.stringify(refPluri) && cPhoto.lu() === 0, 'onglet « Effectif pluriannuel » : les douze mois de l’année en cours viennent de la mémoire, égaux au calcul d’origine', `${cPhoto.lu()} photos · ${JSON.stringify(pluri)} / ${JSON.stringify(refPluri)}`);
  // Invalidation : correction enregistrée par le widget, « ↶ Annuler », liste de corrections remplacée, rentrée changée
  const auj0 = J('effectifAu(aujourdhuiUTC())'), e9 = J(`S.eleves.find(e => estInscrit(e) && String(e[COL.dossier]) === ${JSON.stringify(dos(9))}).id`);
  I(`(() => { const e = S.eleves.find(x => x.id === ${e9}); lancer(actionsModif(e, [{ col: P.statut, champ: 'Statut', valeur: DEMISSION }, { col: P.sortie, champ: 'Date de sortie', valeur: '20/09/${an0}' }], 'Banc : démission'), 'Élève sorti'); })()`); await sleep(D + 300);
  verifier(J('effectifAu(aujourdhuiUTC())') === auj0 - 1 && J('window.__memes()').length === 0 && total() === auj0 - 1, 'démission enregistrée depuis le widget : effectifs recomptés aussitôt (tableau, tuiles, calcul d’origine)', `${J('effectifAu(aujourdhuiUTC())')} / ${auj0}`);
  await I('annulerDerniere()'); await sleep(D + 300);
  verifier(J('effectifAu(aujourdhuiUTC())') === auj0 && J('window.__memes()').length === 0 && total() === auj0, '« ↶ Annuler » : effectifs revenus à leur valeur, égaux au calcul d’origine', J('effectifAu(aujourdhuiUTC())'));
  I(`window.__c0 = S.corrections; S.corrections = S.corrections.map(c => (String(c.Dossier) === ${JSON.stringify(dos(5))} && c.Colonne === COL.regime ? { ...c, Date_effet: '20/11/${an0}' } : c))`);
  verifier(J('window.__memes()').length === 0, 'liste des corrections remplacée (date d’effet changée) : effectifs refaits', J('window.__memes()').join(' '));
  I('S.corrections = window.__c0; window.__r0 = DATE_RENTREE; DATE_RENTREE = "15/10/" + dmy(DATE_RENTREE).getUTCFullYear()');
  verifier(J('window.__memes()').length === 0, 'date de rentrée changée : effectifs refaits (non venus comptés à partir de la rentrée)', J('window.__memes()').join(' '));
  I('DATE_RENTREE = window.__r0'); verifier(J('window.__memes()').length === 0, 'rentrée remise : effectifs de nouveau égaux au calcul d’origine');

  // ===================================================================
  titre('P76 · aide : la recherche attend la fin de la frappe');
  I('S.aideRecherche = ""; S.aideService = "general"'); A.aller('aide'); await sleep(200);
  const cAide = compteur('vueAide'); let ra = A.d.querySelector('#aide-recherche'); ra.focus();
  taper(ra, 'd'); taper(ra, 'do'); taper(ra, 'dos'); taper(ra, 'dossier');
  const immediat = cAide.lu(); await sleep(300); ra = A.d.querySelector('#aide-recherche');
  verifier(immediat === 0 && cAide.lu() === 1 && ra.value === 'dossier' && A.d.activeElement === ra && /\d+ réponses? pour « dossier »/.test(A.T('#vue h2.section')), 'quatre frappes : un seul affichage, une fois la frappe posée (avant : quatre) ; texte et curseur gardés',
    `${immediat} tout de suite, ${cAide.lu()} ensuite · ${A.T('#vue h2.section')}`);
  taper(ra, 'dossier scolaire'); A.aller('menu'); await sleep(300);
  verifier(cAide.lu() === 1 && J('S.page') === 'menu' && !A.d.querySelector('#aide-recherche'), 'page quittée pendant la frappe : l’aide ne se redessine pas par-dessus l’accueil');
  I('S.aideRecherche = ""');

  // ===================================================================
  titre('P76 · annuaire : recherche à la frappe, surlignage déplacé sans refaire la liste');
  I('S.modeEleves = "fiches"; S.q = ""; S.fClasse = ""; S.fRegime = ""; S.fStatutE = "inscrits"; S.selection = null'); A.aller('eleves'); await sleep(300);
  const cListe = compteur('afficherListe'), rq = A.d.querySelector('#recherche'), nomCherche = J('S.eleves.find(estInscrit)[COL.nom]').slice(0, 3);
  rq.focus(); taper(rq, nomCherche.slice(0, 1)); taper(rq, nomCherche.slice(0, 2)); taper(rq, nomCherche);
  const immListe = cListe.lu(); await sleep(300);
  verifier(immListe === 0 && cListe.lu() === 1 && A.d.querySelectorAll('#liste .eleve').length === J('elevesVisibles().length') && A.d.activeElement === rq && rq.value === nomCherche,
    'trois frappes : la liste est refaite une fois (avant : trois), le champ garde le curseur', `${immListe} puis ${cListe.lu()} · ${A.d.querySelectorAll('#liste .eleve').length} élèves`);
  taper(rq, ''); await sleep(300); cListe.zero();
  const lignes = [...A.d.querySelectorAll('#liste .eleve')], l1 = lignes[1], l2 = lignes[3];
  l1.click(); await sleep(150);
  const actifs = () => [...A.d.querySelectorAll('#liste .eleve.actif')];
  verifier(cListe.lu() === 0 && l1.isConnected && l2.isConnected && actifs().length === 1 && actifs()[0] === l1 && Number(l1.dataset.id) === J('S.selection') && A.T('#fiche h1').length > 2,
    'clic sur un élève : la liste n’est pas refaite (avant : refaite à chaque clic), sa ligne est surlignée, sa fiche s’affiche', `${cListe.lu()} liste · ${actifs().length} actif`);
  l2.click(); await sleep(150);
  verifier(cListe.lu() === 0 && actifs().length === 1 && actifs()[0] === l2 && Number(l2.dataset.id) === J('S.selection'), 'clic sur un autre élève : le surlignage se déplace, une seule ligne surlignée');
  I('afficherListe()'); verifier(actifs().length === 1 && Number(actifs()[0].dataset.id) === J('S.selection'), 'liste refaite ensuite (filtre) : même ligne surlignée');
  const nErr = A.erreurs.length; I('S.modeEleves = "effectifs"; vueEleves(); choisir(S.eleves[0].id, false)');
  verifier(A.erreurs.length === nErr && J('S.selection') === J('S.eleves[0].id'), 'élève choisi par Grist pendant que le tableau des effectifs est affiché : pas d’erreur');

  // ===================================================================
  titre('P91 · statistiques : ouvrir une liste ne refait ni les listes ni les graphiques');
  I(`window.__adr = 0; adr = (f => function () { window.__adr++; return f.apply(this, arguments); })(adr)`);
  const cBarres = compteur('barres'), cAnneau = compteur('anneau');
  I('S.ongletStats = "ensemble"; S.statListe = null; S.statClasse = ""; S.statTriCas = "saisie"'); A.aller('stats'); await sleep(400);
  const nGraphes = cBarres.lu() + cAnneau.lu(), nAdr = J('window.__adr'), nIns = J('S.eleves.filter(estInscrit).length');
  I('window.__adr = 0; S.eleves.filter(estInscrit).forEach(e => adresseEleve(e))'); const unParEleve = J('window.__adr');
  verifier(nGraphes >= 15 && nAdr === unParEleve && unParEleve >= nIns, `affichage complet : ${nGraphes} graphiques ; l’adresse de chaque inscrit est analysée une seule fois pour les trois graphiques d’origine (avant : trois fois)`, `${nAdr} analyses, ${unParEleve} pour une par inscrit (${nIns} inscrits)`);
  mesure('analyses d’adresse (adr) pour afficher la vue d’ensemble', `${nAdr} pour ${nIns} inscrits (avant : ${3 * unParEleve})`);
  const g0 = A.d.querySelector('.graphes .graphe'), complet = async () => { I('vueStats()'); await sleep(100); return A.d.querySelector('#vue').innerHTML; };
  cBarres.zero(); cAnneau.zero();
  await clic('[data-liste="internes"]', 150);
  const nInt = J('S.eleves.filter(e => estInscrit(e) && estCategorie(e, "interne")).length');
  verifier(cBarres.lu() + cAnneau.lu() === 0 && g0.isConnected && !!A.d.querySelector('#stat-liste') && A.T('#stat-liste h2') === `Internes (${nInt})` && A.d.querySelector('[data-liste="internes"]').getAttribute('aria-pressed') === 'true'
    && A.d.querySelectorAll('#stat-liste tbody tr').length === Math.max(1, nInt) && A.d.querySelector('.stats > .chiffres').nextElementSibling === A.d.querySelector('#stat-liste'),
  `clic sur la tuile « internes » : la liste s’ouvre sous les tuiles, aucun graphique refait (avant : les ${nGraphes})`, `${cBarres.lu() + cAnneau.lu()} graphiques · ${A.T('#stat-liste h2')}`);
  await sleep(100); const partiel1 = A.d.querySelector('#vue').innerHTML, entier1 = await complet();
  verifier(partiel1 === entier1, 'la page obtenue est la même, à la lettre, qu’un affichage complet');
  cBarres.zero(); cAnneau.zero();
  await clic('[data-liste="cas"]', 150);
  verifier(cBarres.lu() + cAnneau.lu() === 0 && /^Cas particuliers/.test(A.T('#stat-liste h2')) && A.d.querySelector('[data-liste="internes"]').getAttribute('aria-pressed') === 'false' && A.d.querySelectorAll('#stat-liste').length === 1
    && A.d.querySelector('[data-tri-cas="saisie"]').getAttribute('aria-pressed') === 'true', 'autre tuile : la liste est remplacée (une seule liste), la tuile précédente n’est plus marquée');
  await clic('[data-tri-cas="classe"]', 150);
  verifier(cBarres.lu() + cAnneau.lu() === 0 && A.d.querySelector('[data-tri-cas="classe"]').getAttribute('aria-pressed') === 'true' && /Régime/.test(A.T('#stat-liste thead')), 'ordre « Par classe » : seule la liste est refaite');
  await sleep(100); const partiel2 = A.d.querySelector('#vue').innerHTML, entier2 = await complet();
  verifier(partiel2 === entier2, 'liste triée par classe : même page qu’un affichage complet');
  cBarres.zero(); cAnneau.zero();
  await clic('#sl-fermer', 150);
  verifier(cBarres.lu() + cAnneau.lu() === 0 && !A.d.querySelector('#stat-liste') && J('S.statListe') === null && !A.d.querySelector('[data-liste][aria-pressed="true"]'), '« Fermer » : la liste disparaît, sans rien refaire d’autre');
  await sleep(100); const partiel3 = A.d.querySelector('#vue').innerHTML, entier3 = await complet();
  verifier(partiel3 === entier3, 'liste fermée : même page qu’un affichage complet');
  await clic('[data-liste="demissions"]', 150);
  const lien = A.d.querySelector('#stat-liste [data-eleve]'), idLien = lien && Number(lien.dataset.eleve); if (lien) lien.click(); await sleep(300);
  verifier(!!lien && J('S.page') === 'eleves' && J('S.selection') === idLien, 'un nom de la liste ouvre toujours la fiche de l’élève');
  A.aller('stats'); await sleep(400);
  const moisEcran = [...[...A.d.querySelectorAll('.graphes .graphe')].find(g => g.querySelector('h2').textContent === 'Démissions par mois').querySelectorAll('.lib')].map(x => x.textContent);
  const moisRef = J(`(() => { const dem = S.eleves.filter(e => e[P.statut] === DEMISSION), mois = s => { const d = dmy(s); return d ? d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : 'Date inconnue'; }, cleMois = s => { const d = dmy(s); return d ? d.getTime() : 9e15; };
    return [...compter(dem, e => mois(e[P.sortie]))].sort((a, b) => cleMois(dem.find(e => mois(e[P.sortie]) === a[0])?.[P.sortie]) - cleMois(dem.find(e => mois(e[P.sortie]) === b[0])?.[P.sortie])).map(x => x[0]); })()`);
  verifier(moisEcran.length >= 3 && moisEcran.join('|') === moisRef.join('|') && moisEcran[moisEcran.length - 1] === 'Date inconnue', '« Démissions par mois » : même ordre qu’avec le tri d’origine (mois dans l’ordre du calendrier, « Date inconnue » à la fin)', moisEcran.join(' | '));
  I('S.statListe = null');

  // ===================================================================
  titre('P81 · effectifs d’octobre : une seule écriture à l’enregistrement');
  const passee = `${an0 - 3}-${an0 - 2}`, courante = `${an0}-${an0 + 1}`, histo = JSON.stringify({ [passee]: [null, 190, 188, null, null, null, null, null, null, null, null, null], [courante]: [1, 2, 3, null, null, null, null, null, null, null, null, null] });
  await I(`(async () => { await paramEcrire('effectifs_historiques', ${JSON.stringify(histo)}, S.historiqueLigne); await chargerHistorique(); await chargerOctobreClasses(); })()`); await sleep(D);
  const valeurParam = cle => { const P = A.db[T_PGEN], i = P.Cle.indexOf(cle); return i < 0 ? null : P.Valeur[i]; };
  I('S.ongletStats = "octobre"; S.brouillonOct = null; S.octModifie = false'); A.aller('stats'); await sleep(400);
  const caseOct = A.d.querySelector(`[data-oct="${passee}"]`);
  verifier(!!caseOct && new RegExp(`${passee} : 188`).test(A.T('#oct-total')), 'année passée affichée, avec son total d’octobre repris de l’historique mensuel', A.T('#oct-total .note'));
  const octAvant = (JSON.parse(valeurParam('effectifs_octobre_classes') || '{}')[passee] || {})[caseOct.dataset.cl];
  taper(caseOct, '23'); await sleep(150);
  const av = { ecritures: A.appels.applyUserActions, actions: A.appels.parTable[T_PGEN] || 0, annulations: J('S.annulations.length'), lus: A.appels.fetchTable, histo: valeurParam('effectifs_historiques') };
  await clic('#oct-enregistrer', D + 600);
  const ap = { ecritures: A.appels.applyUserActions - av.ecritures, actions: (A.appels.parTable[T_PGEN] || 0) - av.actions, annulations: J('S.annulations.length') - av.annulations, lus: A.appels.fetchTable - av.lus };
  const octSauve = JSON.parse(valeurParam('effectifs_octobre_classes') || '{}');
  mesure('enregistrement des effectifs d’octobre', `${ap.ecritures} écriture(s), ${ap.lus} lectures de table, ${ap.annulations} entrée(s) « Annuler » (avant : 2 écritures, 4 lectures, 2 entrées)`);
  verifier(ap.ecritures === 1 && ap.actions === 1 && ap.annulations === 1, 'une seule écriture dans Grist et une seule entrée dans « ↶ Annuler » (avant : deux et deux)', JSON.stringify(ap));
  verifier((octSauve[passee] || {})[caseOct.dataset.cl] === 23 && /Effectifs d’octobre enregistrés/.test(A.T('#etat')), 'les effectifs d’octobre saisis sont bien enregistrés', JSON.stringify(octSauve[passee]));
  verifier(valeurParam('effectifs_historiques') === av.histo && new RegExp(`${passee} : 188`).test(A.T('#oct-total')) && J(`S.historique[${JSON.stringify(passee)}][2]`) === 188, 'l’historique mensuel n’est pas réécrit : sa ligne est intacte, le total affiché est le même');
  await I('annulerDerniere()'); await sleep(D + 300);
  verifier(octAvant !== 23 && (JSON.parse(valeurParam('effectifs_octobre_classes') || '{}')[passee] || {})[caseOct.dataset.cl] === octAvant && valeurParam('effectifs_historiques') === av.histo, 'un seul « ↶ Annuler » défait l’enregistrement (avant : le premier ne défaisait que la réécriture de l’historique)', `${JSON.stringify(JSON.parse(valeurParam('effectifs_octobre_classes') || '{}')[passee])} · avant ${octAvant}`);
  await I(`(async () => { await paramEcrire('effectifs_historiques', '{}', S.historiqueLigne); await chargerHistorique(); })()`); await sleep(D);
  I('S.ongletStats = "ensemble"; S.brouillonOct = null; S.octModifie = false');

  // ===================================================================
  titre('P80 · liste des tableaux : relue à l’entrée et après un enregistrement seulement');
  const confTab = (dossier, extra = {}) => JSON.stringify({ sources: ['nom', 'prenom', 'classe'], colonnes: [{ id: 'c1', nom: 'Rendu', type: 'case', choix: '' }, { id: 'c2', nom: 'Remarque', type: 'texte', choix: '' }], classes: [], regimes: [], cible: 'classes', eleves: [], dossier, ...extra });
  await I(`(async () => { await chargerTableaux(); await creerTablesSiBesoin();
    const r = await appliquerActions([['AddRecord', T_TAB, null, { Nom: 'Zèbre : sortie ski', Config: ${JSON.stringify(confTab('Sorties/Ski'))}, Modifie_le: '2026-01-03T10:00:00.000Z' }],
      ['AddRecord', T_TAB, null, { Nom: 'Appel du matin', Config: ${JSON.stringify(confTab(''))}, Modifie_le: '2026-01-02T10:00:00.000Z' }],
      ['AddRecord', T_TAB, null, { Nom: 'Musée', Config: ${JSON.stringify(confTab('Sorties'))}, Modifie_le: '2026-01-01T10:00:00.000Z' }],
      ['AddRecord', T_TAB, null, { Nom: 'Bilan de stage', Config: ${JSON.stringify(confTab(''))}, Modifie_le: '2026-01-04T10:00:00.000Z' }]]);
    window.__tabs = r.retValues; await chargerTableaux(); await ecrireDossiers(['Sorties', 'Sorties/Ski', 'Archives']); })()`); await sleep(D);
  I('S.tabDossier = ""; S.tabQ = ""; S.tabTri = "recent"'); A.aller('tableaux'); await sleep(500);
  const noms = () => [...A.d.querySelectorAll('.carte-tableau strong')].map(x => x.textContent).join('|'), cartesD = () => [...A.d.querySelectorAll('.grille-dossiers .carte-dossier[data-dossier]')].map(x => x.dataset.dossier).join('|');
  verifier(noms() === 'Bilan de stage|Appel du matin' && cartesD() === 'Archives|Sorties' && /2 tableaux, 1 sous-dossier/.test(A.T('.carte-dossier[data-dossier="Sorties"]')), 'page ouverte : tableaux de la racine (récents d’abord) et dossiers, avec leur contenu', `${noms()} · ${cartesD()}`);
  const visite0 = !!A.d.querySelector('.visite-proposee'), fil0 = !!A.d.querySelector('.fil-espace');
  const lt = () => lectures(T_TAB) + lectures(T_VAL); let l0 = lt(); const tq = A.d.querySelector('#tab-q'); tq.focus(); taper(tq, 'sk'); taper(tq, 'ski'); await sleep(350);
  verifier(lt() === l0 && noms() === 'Zèbre : sortie ski' && A.d.activeElement === A.d.querySelector('#tab-q') && /Résultats pour « ski »/.test(A.T('#vue')), 'recherche « ski » : résultat trouvé dans son sous-dossier, aucune lecture de Grist (avant : 2 par affichage)', `${lt() - l0} lectures · ${noms()}`);
  taper(A.d.querySelector('#tab-q'), ''); await sleep(350);
  l0 = lt(); await clic('[data-tab-tri="nom"]', 200);
  verifier(lt() === l0 && noms() === 'Appel du matin|Bilan de stage' && J('S.tabTri') === 'nom', 'tri « A → Z » : ordre changé, aucune lecture (avant : 2)', `${lt() - l0} lectures · ${noms()}`);
  await clic('.carte-dossier[data-dossier="Sorties"]', 200);
  verifier(lt() === l0 && noms() === 'Musée' && cartesD() === 'Sorties/Ski' && /Tous les tableaux › Sorties/.test(A.T('.ariane-dossiers')), 'ouverture du dossier « Sorties » : son tableau et son sous-dossier, aucune lecture (avant : 2)', `${lt() - l0} lectures · ${noms()} · ${cartesD()}`);
  verifier(!!A.d.querySelector('.visite-proposee') === visite0 && !!A.d.querySelector('.fil-espace') === fil0 && fil0, 'après ces redessins, la page garde son en-tête d’espace et la visite guidée proposée, comme après un affichage complet', `${visite0} ${fil0}`);
  await clic('#dossier-supprimer', 200);
  verifier(lt() === l0 && /Confirmer : supprimer le dossier/.test(A.T('#dossier-supprimer')) && A.db[T_TAB].id.length === 5, 'demande de confirmation avant de supprimer un dossier : page redessinée sans lecture, rien n’est écrit');
  await clic('.ariane-dossiers [data-dossier=""]', 200);
  I(`window.__nd = 0; (L => Object.defineProperty(S.dossiersTab, 'liste', { get() { window.__nd++; return L; }, set(v) { L = v; }, configurable: true }))(S.dossiersTab.liste)`);
  I('redessinerTableaux()');
  verifier(J('window.__nd') === 1 && cartesD() === 'Archives|Sorties', 'la liste des dossiers est calculée une fois par affichage (avant : deux fois, plus une par carte de dossier)', J('window.__nd'));
  await sleep(100); const memoire = A.d.querySelector('#vue').innerHTML; await I('vueTableaux()'); await sleep(200);
  const relue = A.d.querySelector('#vue').innerHTML, iDiff = [...memoire].findIndex((c, i) => c !== relue[i]);
  verifier(relue === memoire && lt() === l0 + 2, 'page redessinée depuis la mémoire : la même, à la lettre, qu’après une relecture (2 lectures)', `${lt() - l0} lectures · ${iDiff < 0 ? `fin : ${relue.slice(memoire.length, memoire.length + 300)}` : `${memoire.slice(Math.max(0, iDiff - 80), iDiff + 80)} ≠ ${relue.slice(Math.max(0, iDiff - 80), iDiff + 80)}`}`);
  // une autre personne crée un tableau : visible en revenant sur la page (risque accepté par la proposition), ou après un enregistrement
  await A.w.grist.docApi.applyUserActions([['AddRecord', T_TAB, null, { Nom: 'Créé par une collègue', Config: confTab(''), Modifie_le: '2026-01-05T10:00:00.000Z' }]]);
  await clic('[data-tab-tri="recent"]', 200);
  verifier(!/Créé par une collègue/.test(noms()), 'tableau créé entre-temps par une autre personne : pas encore affiché après un simple tri');
  l0 = lt(); A.d.querySelector('#dossier-nom').value = 'Nouveau rangement'; await clic('#dossier-creer', D + 300);
  verifier(lt() >= l0 + 2 && /Créé par une collègue/.test(noms()) && /Nouveau rangement/.test(cartesD()), 'après un enregistrement (dossier créé) : les deux tables sont relues, le tableau de la collègue apparaît', `${lt() - l0} lectures · ${noms()}`);
  await A.w.grist.docApi.applyUserActions([['AddRecord', T_TAB, null, { Nom: 'Créé ensuite', Config: confTab(''), Modifie_le: '2026-01-06T10:00:00.000Z' }]]);
  A.aller('menu'); await sleep(200); l0 = lt(); A.aller('tableaux'); await sleep(500);
  verifier(lt() === l0 + 2 && /Créé ensuite/.test(noms()), 'retour sur la page : relue (2 lectures), le nouveau tableau est là', `${lt() - l0} lectures`);

  // ===================================================================
  titre('P76 · tableau de travail : le filtre des lignes attend la fin de la frappe');
  I(`S.tableauId = window.__tabs[1]; S.qTab = ''`); A.aller('tableau'); await sleep(500);
  const cCorps = compteur('remplirCorps'), nLignes = A.d.querySelectorAll('#tab-corps tr').length, tr = A.d.querySelector('#tab-recherche'), prenomTab = A.d.querySelector('#tab-corps tr td.s').textContent.slice(0, 3);
  tr.focus(); taper(tr, prenomTab.slice(0, 1)); taper(tr, prenomTab.slice(0, 2)); taper(tr, prenomTab);
  const immCorps = cCorps.lu(); await sleep(300);
  const nFiltre = A.d.querySelectorAll('#tab-corps tr').length;
  verifier(immCorps === 0 && cCorps.lu() === 1 && nFiltre >= 1 && nFiltre < nLignes && A.T('#tab-compteur') === `${nFiltre} élève${nFiltre > 1 ? 's' : ''}` && A.d.activeElement === tr, 'trois frappes : les lignes sont refaites une fois (avant : trois)', `${immCorps} puis ${cCorps.lu()} · ${nFiltre} lignes sur ${nLignes}`);
  taper(tr, 'zzzz'); await sleep(300);
  verifier(/Aucun élève/.test(A.T('#tab-corps')) && A.T('#tab-compteur') === '0 élève', 'filtre sans résultat : « Aucun élève »');
  taper(tr, ''); await sleep(300);
  verifier(A.d.querySelectorAll('#tab-corps tr').length === nLignes, 'filtre vidé : toutes les lignes reviennent');
  const nErr2 = A.erreurs.length; taper(tr, 'x'); A.aller('menu'); await sleep(300);
  verifier(J('S.page') === 'menu' && A.erreurs.length === nErr2, 'page quittée pendant la frappe : rien n’est redessiné, pas d’erreur');
  I(`S.qTab = ''`);

  // ===================================================================
  titre('P77 · rapprochement FREGATA gardé en mémoire, refait dès qu’une donnée change');
  A.aller('fregata'); await sleep(300); deposer('#f-fichier', fichier(fs.readFileSync(FREGATA), 'Apprenants.csv')); await sleep(2500 + D);
  const cRapp = compteur('rapprocher');
  // ce qu'affiche le rapprochement gardé, comparé à un rapprochement refait entièrement
  const frais = () => J('JSON.stringify(calculerAnomalies().liste.map(a => [a.cle, statutDe(a), a.dm, a.fr])) === JSON.stringify(rapprocherEtComparer().liste.map(a => [a.cle, statutDe(a), a.dm, a.fr]))');
  const nbATraiter = () => Number(A.T('.chiffres .chiffre:nth-child(4) b'));
  I('S.fStatut = "a_traiter"; S.fClasseF = ""; S.fChamp = ""; vueFregata()'); await sleep(200);
  const n0 = nbATraiter(); cRapp.zero();
  I('vueFregata(); vueFregata()'); await clic('[data-statut="tout"]', 150); await clic('[data-statut="a_traiter"]', 150);
  verifier(J('S.fregata.length') > 20 && n0 > 5 && cRapp.lu() === 0 && nbATraiter() === n0, 'page FREGATA réaffichée quatre fois (onglets, filtres) : aucun nouveau rapprochement (avant : un par affichage)', `${cRapp.lu()} rapprochements · ${n0} anomalies`);
  I('S.service = "secretariat"'); A.aller('menu'); await sleep(300);
  const tuile = p => { const b = [...A.d.querySelectorAll('.tuile')].find(x => x.dataset.aller === p); return b && b.querySelector('em') ? b.querySelector('em').textContent : ''; };
  verifier(cRapp.lu() === 0 && new RegExp(`^${n0} anomalies? à traiter`).test(tuile('fregata')), 'tuile FREGATA de l’accueil du secrétariat : même nombre, sans nouveau rapprochement', `${cRapp.lu()} · ${tuile('fregata')}`);
  A.aller('modifs'); await sleep(300);
  verifier(cRapp.lu() === 0 && new RegExp(`${n0} anomalies? FREGATA encore à traiter`).test(A.T('.outils')), '« Modifications » : nombre d’anomalies restantes repris de la mémoire (avant : un rapprochement à chaque affichage, donc à chaque frappe)', A.T('.outils .note'));
  const t0 = Date.now(); for (let i = 0; i < 20; i++) I('rapprocherEtComparer()'); const tFrais = (Date.now() - t0) / 20, t1 = Date.now(); for (let i = 0; i < 20; i++) I('calculerAnomalies()'); const tGarde = (Date.now() - t1) / 20;
  mesure('un rapprochement complet', `${tFrais.toFixed(1)} ms ; repris de la mémoire : ${tGarde.toFixed(2)} ms`);
  // décision « Laisser tel quel »
  A.aller('fregata'); await sleep(300); cRapp.zero();
  const bLaisser = A.d.querySelector('[data-act="laisser"]'), cleL = bLaisser.dataset.cle; let s0 = lusSuivi();
  bLaisser.click(); await sleep(D + 300);
  verifier(cRapp.lu() === 1 && nbATraiter() === n0 - 1 && frais() && J(`statutDe(S.anomalies.find(a => a.cle === ${JSON.stringify(cleL)}))`) === 'ignoree', '« Laisser tel quel » : rapprochement refait une fois, l’anomalie quitte « À traiter »', `${cRapp.lu()} · ${nbATraiter()}`);
  verifier(ecart(s0, lusSuivi()) === '1,1,0,1', 'P89 · après une décision, le journal n’est pas relu ; décisions, corrections et élèves hors démarche le sont (avant : les quatre tables de suivi, journal compris)', `décisions, corrections, journal, hors démarche : ${ecart(s0, lusSuivi())}`);
  verifier(!!J(`(S.decisions.get(${JSON.stringify(cleL)}) || {}).Decide_le`), 'la décision relue porte la date posée par Grist');
  I('window.__d0 = S.decisions; S.decisions = new Map()'); const sansDec = J(`statutDe(calculerAnomalies().liste.find(a => a.cle === ${JSON.stringify(cleL)}))`);
  I('S.decisions = window.__d0'); const avecDec = J(`statutDe(calculerAnomalies().liste.find(a => a.cle === ${JSON.stringify(cleL)}))`);
  verifier(sansDec === 'a_traiter' && avecDec === 'ignoree' && frais(), 'décisions remplacées en mémoire, puis remises : le rapprochement gardé n’est jamais repris à tort', `${sansDec} / ${avecDec}`);
  I('S.service = "secretariat"'); A.aller('menu'); await sleep(300);
  verifier(new RegExp(`^${n0 - 1} anomalies? à traiter`).test(tuile('fregata')), 'tuile de l’accueil à jour après la décision', tuile('fregata'));
  // « Rouvrir »
  I('S.fStatut = "ignoree"'); A.aller('fregata'); await sleep(300); s0 = lusSuivi(); cRapp.zero();
  await clic(`[data-act="annuler"]`, D + 300);
  verifier(cRapp.lu() >= 1 && frais() && J(`statutDe(calculerAnomalies().liste.find(a => a.cle === ${JSON.stringify(cleL)}))`) === 'a_traiter' && !A.db[T_DEC].Cle.includes(cleL), '« Rouvrir » : décision supprimée, anomalie de nouveau à traiter');
  verifier(/^\d+,1,0,1$/.test(ecart(s0, lusSuivi())), 'P89 · « Rouvrir » : le journal n’est pas relu ; les corrections et les élèves hors démarche le sont (saisies d’une autre personne)', ecart(s0, lusSuivi()));
  // correction prise de FREGATA : le journal est touché, les quatre tables sont relues
  I('S.fStatut = "a_traiter"; vueFregata()'); await sleep(200);
  const bPrendre = A.d.querySelector('[data-act="prendre"]'), cleP = bPrendre.dataset.cle, aP = J(`(a => ({ dossier: a.dossier, col: a.correction.col, valeur: a.correction.valeur, champ: a.champ }))(S.anomalies.find(a => a.cle === ${JSON.stringify(cleP)}))`);
  s0 = lusSuivi(); cRapp.zero(); const nJou = A.db[T_JOU].id.length;
  bPrendre.click(); await sleep(D + 400);
  const ligneJ = J(`S.journal.find(j => String(j.Dossier) === ${JSON.stringify(aP.dossier)} && j.Colonne === ${JSON.stringify(aP.col)}) || null`);
  verifier(cRapp.lu() >= 1 && frais() && !J(`S.anomalies.some(a => a.cle === ${JSON.stringify(cleP)})`) && A.db[T_JOU].id.length === nJou + 1 && !!ligneJ && !!ligneJ.Date_heure
    && J(`S.corrections.some(c => String(c.Dossier) === ${JSON.stringify(aP.dossier)} && c.Colonne === ${JSON.stringify(aP.col)})`), `« Corriger avec FREGATA » (${aP.champ}) : l’écart disparaît, la correction et sa ligne de journal (datée par Grist) sont en mémoire`);
  verifier(/^1,[12],1,1$/.test(ecart(s0, lusSuivi())), 'P89 · le journal, touché, est relu avec les décisions, les corrections et les élèves hors démarche (les quatre tables, comme avant)', `décisions, corrections, journal, hors démarche : ${ecart(s0, lusSuivi())}`);
  await I('annulerDerniere()'); await sleep(D + 400);
  verifier(frais() && J(`calculerAnomalies().liste.some(a => a.cle === ${JSON.stringify(cleP)})`), '« ↶ Annuler » : l’écart revient (rapprochement refait)');
  // synchronisation reçue de Grist (onRecords), référentiel des classes refait, date de rentrée changée : jamais de rapprochement périmé
  const dosP = J('String(rapprocherEtComparer().rapp.paires[0].e[COL.dossier])'), iP = ch[C.dossier].map(String).indexOf(dosP), prenom0 = ch[C.prenom][iP];
  I('window.__a0 = calculerAnomalies()'); ch[C.prenom][iP] = 'Zzprénom'; await A.rafraichir(); await sleep(200);
  verifier(iP >= 0 && J('calculerAnomalies() !== window.__a0') && frais() && J(`calculerAnomalies().liste.some(a => a.dossier === ${JSON.stringify(dosP)} && a.champId === 'prenom' && a.dm === 'Zzprénom')`),
    'dossier modifié dans la démarche puis reçu de Grist : le rapprochement est refait, le nouvel écart y figure');
  ch[C.prenom][iP] = prenom0; await A.rafraichir(); await sleep(200);
  verifier(frais() && !J(`calculerAnomalies().liste.some(a => a.dossier === ${JSON.stringify(dosP)} && a.dm === 'Zzprénom')`), 'valeur d’origine reçue de nouveau : l’écart disparaît');
  I('window.__a0 = calculerAnomalies(); appliquerClasses()'); const apresClasses = J('calculerAnomalies() !== window.__a0');
  I('window.__a0 = calculerAnomalies(); window.__r0 = DATE_RENTREE; DATE_RENTREE = "15/10/" + dmy(DATE_RENTREE).getUTCFullYear()'); const apresRentree = J('calculerAnomalies() !== window.__a0') && frais();
  I('DATE_RENTREE = window.__r0');
  verifier(apresClasses && apresRentree && frais(), 'référentiel des classes refait, date de rentrée changée : le rapprochement gardé n’est pas repris', `${apresClasses} ${apresRentree}`);
  // nouvel import (une ligne de moins)
  const texte = fs.readFileSync(FREGATA).toString('utf16le').split(/\r?\n/).filter(l => l.trim()), nF = J('S.fregata.length');
  A.aller('fregata'); await sleep(300); cRapp.zero();
  deposer('#f-fichier', fichier(Buffer.from(texte.slice(0, -1).join('\r\n'), 'utf16le'), 'Apprenants_2.csv')); await sleep(2500 + D);
  verifier(J('S.fregata.length') === nF - 1 && cRapp.lu() === 1 && frais() && new RegExp(`${nF - 1} apprenants`).test(A.T('.import-zone')), 'nouvel import (un apprenant de moins) : un seul rapprochement, à jour (avant : deux)', `${J('S.fregata.length')} apprenants · ${cRapp.lu()} rapprochement(s)`);

  // ===================================================================
  titre('P76 · Modifications : cases cochées sans redessiner le tableau, recherche à la frappe');
  I(`(() => { const e = S.eleves.find(x => estInscrit(x) && String(x[COL.dossier]) === ${JSON.stringify(dos(11))}); lancer(actionsModif(e, [{ col: P.boursier, champ: 'Boursier', valeur: 'Oui' }], 'Banc : boursier'), 'Boursier enregistré'); })()`); await sleep(D + 300);
  I('S.ongletJournal = "courant"; S.qModif = ""; S.mSel = new Set(); S.mMail = null'); A.aller('modifs'); await sleep(300);
  const cModifs = compteur('vueModifs'), cases = () => [...A.d.querySelectorAll('[data-sel]')], bS = () => A.d.querySelector('#m-signaler-sel'), bA = () => A.d.querySelector('#m-archiver-sel');
  const ligne0 = cases()[0].closest('tr'), nJournal = cases().length;
  cRapp.zero(); cases()[0].checked = true; A.ev(cases()[0], 'change'); await sleep(100);
  verifier(nJournal >= 3 && cModifs.lu() === 0 && cRapp.lu() === 0 && ligne0.isConnected && !bS().disabled && A.T('#m-signaler-sel') === 'Signaler la sélection (1)' && !bA().disabled && A.T('#m-archiver-sel') === 'Archiver la sélection (1)' && J('[...S.mSel].length') === 1,
    'une case cochée : le tableau n’est pas redessiné (avant : redessiné, avec un rapprochement FREGATA), les boutons de la sélection affichent (1)', `${cModifs.lu()} affichage · ${A.T('#m-signaler-sel')}`);
  cases()[1].checked = true; A.ev(cases()[1], 'change'); await sleep(50);
  verifier(A.T('#m-signaler-sel') === 'Signaler la sélection (2)' && A.T('#m-archiver-sel') === 'Archiver la sélection (2)' && !A.d.querySelector('#m-tout').checked, 'deuxième case : (2) ; « Tout sélectionner » reste décochée');
  const tout = A.d.querySelector('#m-tout'); tout.checked = true; A.ev(tout, 'change'); await sleep(50);
  verifier(cModifs.lu() === 0 && cases().every(c => c.checked) && A.T('#m-signaler-sel') === `Signaler la sélection (${nJournal})` && J('[...S.mSel].length') === nJournal && tout.isConnected && tout.checked, '« Tout sélectionner » : toutes les cases cochées sur place, compteur à jour');
  cases()[0].checked = false; A.ev(cases()[0], 'change'); await sleep(50);
  verifier(!A.d.querySelector('#m-tout').checked && A.T('#m-signaler-sel') === `Signaler la sélection (${nJournal - 1})`, 'une case décochée : « Tout sélectionner » se décoche');
  tout.checked = true; A.ev(tout, 'change'); tout.checked = false; A.ev(tout, 'change'); await sleep(50);
  verifier(cModifs.lu() === 0 && cases().every(c => !c.checked) && bS().disabled && bA().disabled && A.T('#m-signaler-sel') === 'Signaler la sélection' && A.T('#m-archiver-sel') === 'Archiver la sélection' && J('[...S.mSel].length') === 0, 'tout décoché : boutons grisés, sans compteur');
  cases()[0].checked = true; A.ev(cases()[0], 'change'); await sleep(50);
  const boutons = `${bS().outerHTML}${bA().outerHTML}`; I('vueModifs()'); await sleep(100);
  verifier(`${bS().outerHTML}${bA().outerHTML}` === boutons && cases()[0].checked && !cases()[1].checked, 'après un affichage complet : mêmes boutons, mêmes cases cochées');
  // consultation seule : les boutons de la sélection restent grisés quand on coche
  I('window.__dr = S.droits; S.droits = { Journal: "Lecture" }; rendre()'); await sleep(200);
  const verrouAvant = bS().disabled && bA().disabled && !cases()[1].disabled;
  cases()[1].checked = true; A.ev(cases()[1], 'change');
  const toutDeSuite = bS().disabled && bA().disabled; await sleep(100);
  verifier(verrouAvant && toutDeSuite && bS().disabled && bA().disabled && /\(2\)/.test(A.T('#m-signaler-sel')), 'consultation seule : cocher une ligne ne dégrise ni « Signaler la sélection » ni « Archiver la sélection »', `${verrouAvant} ${toutDeSuite} ${bS().disabled}`);
  I('S.droits = window.__dr; S.mSel = new Set(); rendre()'); await sleep(200);
  cModifs.zero(); cRapp.zero(); const rm = A.d.querySelector('#m-recherche'), mot = J('S.journal[0].Eleve').slice(0, 4); rm.focus(); taper(rm, mot.slice(0, 2)); taper(rm, mot.slice(0, 3)); taper(rm, mot);
  const immModifs = cModifs.lu(); await sleep(300);
  const attendues = J(`S.journal.filter(r => !r.Archive_le && norm([r.Eleve, r.Classe, r.Champ, r.Ancienne_valeur, r.Nouvelle_valeur, r.Auteur, r.Origine].join(' ')).includes(norm(${JSON.stringify(mot)}).trim())).length`);
  verifier(immModifs === 0 && cModifs.lu() === 1 && cRapp.lu() === 0 && cases().length === attendues && A.d.activeElement === A.d.querySelector('#m-recherche') && A.d.querySelector('#m-recherche').value === mot,
    'trois frappes dans la recherche : un seul affichage (avant : trois, chacun avec un rapprochement FREGATA), lignes filtrées, curseur gardé', `${immModifs} puis ${cModifs.lu()} · ${cases().length} lignes / ${attendues}`);
  taper(A.d.querySelector('#m-recherche'), ''); await sleep(300);
  // P89 : archiver la sélection et annuler une correction touchent le journal : les quatre tables de suivi sont relues, comme avant
  const derniereCase = cases()[cases().length - 1]; derniereCase.checked = true; A.ev(derniereCase, 'change'); s0 = lusSuivi(); await clic('#m-archiver-sel', D + 300);
  verifier(/^1,1,\d+,1$/.test(ecart(s0, lusSuivi())) && cases().length === nJournal - 1 && /1 ligne archivée/.test(A.T('#etat')), 'P89 · « Archiver la sélection » : la ligne passe aux archives ; les quatre tables de suivi sont relues (le journal est touché)', ecart(s0, lusSuivi()));
  const bAnn = A.d.querySelector('[data-annuler]');
  if (bAnn) { s0 = lusSuivi(); const nCor = J('S.corrections.length'); bAnn.click(); await sleep(D + 400);
    verifier(/^1,\d+,\d+,1$/.test(ecart(s0, lusSuivi())) && J('S.corrections.length') === nCor - 1 && J('window.__memes()').length === 0, 'P89 · « Annuler » une correction du journal : les quatre tables de suivi sont relues (le journal est touché), élèves recalculés', ecart(s0, lusSuivi())); }
  else verifier(false, 'une correction annulable figure au journal');

  // ===================================================================
  titre('P87 · accueil : chiffres coûteux gardés, refaits dès que les données changent');
  verifier(J('versionDonnees() === versionDonnees()') && J('Object.keys(TUILES).length') >= 24, 'la liste des tuiles est écrite hors de vueMenu ; sans lecture ni écriture, la version des données ne bouge pas');
  const v = () => J('versionDonnees()'); let v0 = v();
  await I('grist.docApi.fetchTable(T_JOU)'); await sleep(20); const vLecture = v() > v0; v0 = v();
  await I(`grist.docApi.applyUserActions([['AddRecord', T_JOU, null, { Dossier: '', Eleve: 'ESSAI Banc', Classe: '', Champ: 'Essai', Colonne: '', Ancienne_valeur: 'a', Nouvelle_valeur: 'b', Origine: 'Banc', Date_effet: '', Saisi_le: new Date().toISOString() }]])`); await sleep(20); const vEcriture = v() > v0; v0 = v();
  I('recalculer()'); const vRecalcul = v() > v0; v0 = v();
  await I('grist.docApi.fetchTable("Table_absente").catch(() => 0)'); await sleep(20); const vEchec = v() > v0;
  verifier(vLecture && vEcriture && vRecalcul && vEchec, 'elle avance à chaque lecture (même refusée), à chaque écriture et à chaque recalcul des élèves', `${vLecture} ${vEcriture} ${vRecalcul} ${vEchec}`);
  // le suivi ne masque rien : un refus de Grist que personne ne rattrape reste signalé (filet de sécurité du module 30), un refus rattrapé ne l'est pas
  const nRejets = rejets.length; I('grist.docApi.fetchTable("Table_absente")'); await sleep(100); const nonRattrape = rejets.length - nRejets;
  I('grist.docApi.fetchTable("Table_absente").catch(() => 0)'); await sleep(100);
  const lu = await I('grist.docApi.fetchTable(T_JOU)'); await sleep(50);   // l'attente laisse passer la dernière avance de version de cette lecture
  verifier(nonRattrape === 1 && rejets.length === nRejets + 1 && Array.isArray(lu.id) && lu.id.length === A.db[T_JOU].id.length, 'lecture suivie : même résultat ; un refus non rattrapé est toujours signalé, une seule fois', `${nonRattrape} · ${rejets.length - nRejets}`);
  const cBilan = compteur('bilanEleve'), cEv = compteur('evenementsImportants'), nInscrits = J('S.eleves.filter(estInscrit).length');
  const menuSec = async () => { I('S.service = "secretariat"'); A.aller('menu'); await sleep(250); return tuile('dossier'); };
  const d1 = await menuSec(), b1 = cBilan.lu(); cBilan.zero();
  const d2 = await menuSec(), b2 = cBilan.lu();
  verifier(b1 >= nInscrits && b2 === 0 && d1 === d2 && /^\d+ dossiers? complets? sur \d+$/.test(d1) && d1 === J('TUILES.dossier[3]()'), `accueil du secrétariat réaffiché sans changement : le bilan des ${nInscrits} dossiers scolaires n’est pas refait (avant : refait à chaque affichage)`, `${b1} puis ${b2} · ${d1}`);
  mesure('bilans de dossier scolaire calculés pour afficher l’accueil du secrétariat', `${b1} la première fois, ${b2} ensuite (avant : ${b1} à chaque affichage)`);
  // une pièce enregistrée par le widget : dossier complété, chiffre refait
  cBilan.zero();
  const complete = await I(`(async () => { const R = refDossier(), P = R.pieces.filter(p => peutVoirServiceDsc(servicePiece(R, p))), e = S.eleves.filter(estInscrit).find(x => !bilanEleve(x, P).complet); if (!e || !P.length) return 0;
    for (const p of P) { if (etatPiece(e, p).statut !== 'nc' && !pieceRecue(etatPiece(e, p))) await enregistrerPiece(e, p, { statut: 'recu' }); } return bilanEleve(e, P).complet ? 1 : 0; })()`); await sleep(D);
  cBilan.zero(); const d3 = await menuSec(), nComplets = t => Number((/^(\d+)/.exec(t) || [])[1]);
  verifier(complete === 1 && cBilan.lu() >= nInscrits && nComplets(d3) === nComplets(d1) + 1 && d3 === J('TUILES.dossier[3]()'), 'toutes les pièces d’un élève enregistrées « reçues » : la tuile compte un dossier complet de plus', `${d1} → ${d3}`);
  // toute lecture, toute écriture, tout recalcul, un changement de profil ou de liste : chiffre refait
  const refait = async (quoi, faire) => { await menuSec(); cBilan.zero(); await faire(); await sleep(30); const t = await menuSec(); return cBilan.lu() >= nInscrits && t === J('TUILES.dossier[3]()') ? '' : `${quoi} (${cBilan.lu()})`; };
  const oublis = [await refait('lecture', () => I('grist.docApi.fetchTable(T_DSC)')), await refait('écriture', () => I(`grist.docApi.applyUserActions([['UpdateRecord', T_JOU, S.journal[0].id, { Origine: 'Banc' }]])`)),
    await refait('recalcul', async () => { I('recalculer()'); }), await refait('profil', async () => { I('S.profil = (S.profil || "") + " bis"'); }), await refait('droits', async () => { I('S.droits = { ...(S.droits || {}), Notes: "Lecture" }'); }),
    await refait('pièces remplacées', async () => { I('S.dsc = new Map(S.dsc)'); }), await refait('élèves remplacés', async () => { I('S.eleves = [...S.eleves]'); }),
    await refait('synchronisation reçue de Grist', () => A.rafraichir()), await refait('« ↶ Annuler »', async () => { await I(`appliquerActions([['UpdateRecord', T_JOU, S.journal[0].id, { Origine: 'Banc 2' }]])`); await I('annulerDerniere()'); })].filter(Boolean);
  I('S.droits = window.__dr; S.profil = (S.profil || "").replace(/( bis)+$/, "") || null');
  verifier(oublis.length === 0, 'chiffre refait après une lecture, une écriture, un recalcul des élèves, un changement de profil ou de droits, une liste remplacée, une synchronisation, un « ↶ Annuler »', oublis.join(', '));
  // les chiffres simples ne sont jamais gardés ; les dernières modifications le sont
  I('S.service = null'); A.aller('menu'); await sleep(250); cEv.zero();
  const dern1 = A.T('.dernieres ul'); A.aller('menu'); await sleep(250);
  verifier(dern1.length > 10 && cEv.lu() === 0 && A.T('.dernieres ul') === dern1, 'accueil réaffiché : les dernières modifications importantes ne sont pas recherchées de nouveau (avant : à chaque affichage)', `${cEv.lu()} recherche(s)`);
  const e10 = J(`(e => ({ id: e.id, nom: maj(e[COL.nom]) }))(S.eleves.find(e => estInscrit(e) && String(e[COL.dossier]) === ${JSON.stringify(dos(10))}))`);
  I(`(() => { const e = S.eleves.find(x => x.id === ${e10.id}); lancer(actionsModif(e, [{ col: P.arrivee, champ: 'Date d’arrivée', valeur: '09/11/${an0}' }], 'Banc : arrivée'), 'Arrivée enregistrée'); })()`); await sleep(D + 300);
  A.aller('menu'); await sleep(250);
  verifier(cEv.lu() >= 1 && A.T('.dernieres li').includes(e10.nom) && /Arrivée le 09\/11/.test(A.T('.dernieres li')), 'arrivée enregistrée : elle passe en tête des dernières modifications', A.T('.dernieres li'));
  const puce = () => ([...A.d.querySelectorAll('.espace-puce')].map(b => b.title).find(t => /internes, \d+ démissions/.test(t)) || '');
  const int0 = Number((/· (\d+) internes/.exec(puce()) || [])[1]);
  I(`window.__ext = S.eleves.filter(e => estInscrit(e) && estCategorie(e, 'externe')).slice(0, 2); window.__ext.forEach(e => { e.__r = e[COL.regime]; e[COL.regime] = 'Interne'; }); vueMenu()`);
  verifier(Number((/· (\d+) internes/.exec(puce()) || [])[1]) === int0 + 2, 'chiffre simple (internes de l’espace Statistiques) : refait à chaque affichage, même pour une donnée changée en mémoire', puce());
  I('window.__ext.forEach(e => { e[COL.regime] = e.__r; delete e.__r; }); vueMenu()');

  // ===================================================================
  titre('P89 · tables de suivi : colonnes vérifiées dans la description des tables, ajoutées en un seul appel');
  const db2 = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'donnees', 'db.json'), 'utf8'));
  const vide = cols => Object.fromEntries(['id', ...cols].map(c => [c, []]));
  db2[T_DEC] = vide(['Cle', 'Dossier', 'Eleve', 'Champ', 'Valeur_DM', 'Valeur_FREGATA', 'Decision', 'Decide_le', 'Decide_par']);
  db2[T_HORS] = vide(['Dossier', 'Nom', 'Prenom', 'Origine', 'Cle_FREGATA', 'Ajoute_le', 'Auteur']);
  db2[T_COR] = vide(['Dossier', 'Colonne', 'Champ', 'Valeur', 'Valeur_origine', 'Cree_le', 'Auteur']);   // tables d'une ancienne version : sans « Date_effet » ni les colonnes d'archivage et de signalement
  db2[T_JOU] = vide(['Date_heure', 'Auteur', 'Dossier', 'Eleve', 'Classe', 'Champ', 'Colonne', 'Ancienne_valeur', 'Nouvelle_valeur', 'Origine', 'Saisi_le']);
  const decrire = db => { const nomsT = Object.keys(db).filter(t => !t.startsWith('_')), cols = nomsT.flatMap((t, i) => Object.keys(db[t]).filter(c => c !== 'id').map(c => [i + 1, c]));
    db._grist_Tables = { id: nomsT.map((_, i) => i + 1), tableId: nomsT }; db._grist_Tables_column = { id: cols.map((_, i) => i + 1), parentId: cols.map(c => c[0]), colId: cols.map(c => c[1]) }; };
  decrire(db2);
  const B = creer({ js, html, db: db2 }); await B.demarrer(); await sleep(900);
  const IB = s => B.w.__W.evalInterne(s), lectB = t => B.appels.parTable['lire:' + t] || 0;
  let m0 = { cor: lectB(T_COR), jou: lectB(T_JOU), ecr: B.appels.applyUserActions, act: B.appels.actions };
  IB('S.suiviOk = false'); await IB('assurerTablesSuivi()'); await sleep(200);
  let m1 = { cor: lectB(T_COR) - m0.cor, jou: lectB(T_JOU) - m0.jou, ecr: B.appels.applyUserActions - m0.ecr, act: B.appels.actions - m0.act };
  const aCols = (t, L) => L.every(c => c in B.db[t]);
  mesure('vérification des tables de suivi (ancienne version, 5 colonnes à ajouter)', `${m1.cor + m1.jou} lecture(s) des corrections et du journal, ${m1.ecr} appel(s) d’écriture (avant : 2 lectures entières et 5 appels)`);
  verifier(m1.cor === 0 && m1.jou === 0 && m1.ecr === 1 && m1.act === 5 && aCols(T_COR, ['Date_effet']) && aCols(T_JOU, ['Date_effet', 'Archive_le', 'Signale_le', 'Signale_a']) && B.S.suiviOk === true,
    'les cinq colonnes manquantes sont ajoutées en un seul appel, sans lire ni les corrections ni le journal', JSON.stringify(m1));
  // description illisible, masquée en partie, ou qui ne connaît pas la table : lecture de la table, comme avant
  const essai = async (preparer) => { delete B.db[T_JOU].Signale_a; delete B.db[T_COR].Date_effet; decrire(B.db); preparer(); IB('S.suiviOk = false'); m0 = { cor: lectB(T_COR), jou: lectB(T_JOU), ecr: B.appels.applyUserActions, act: B.appels.actions };
    await IB('assurerTablesSuivi()'); await sleep(200); return { cor: lectB(T_COR) - m0.cor, jou: lectB(T_JOU) - m0.jou, ecr: B.appels.applyUserActions - m0.ecr, act: B.appels.actions - m0.act, ok: aCols(T_COR, ['Date_effet']) && aCols(T_JOU, ['Signale_a']) }; };
  const r1 = await essai(() => { delete B.db._grist_Tables; delete B.db._grist_Tables_column; });
  const r2 = await essai(() => { const Cm = B.db._grist_Tables_column; Cm.id.push(Cm.id.length + 1); Cm.parentId.push(0); Cm.colId.push(''); });
  const r3 = await essai(() => { const Tm = B.db._grist_Tables, i = Tm.tableId.indexOf(T_JOU); Tm.tableId[i] = 'Autre_table'; });
  const r4 = await essai(() => {});
  verifier([r1, r2, r3].every(r => r.ok && r.ecr === 1 && r.act === 2) && r1.cor === 1 && r1.jou === 1 && r2.cor === 1 && r2.jou === 1 && r3.cor === 0 && r3.jou === 1,
    'description des tables illisible, en partie masquée, ou sans la table : la table est lue comme avant, les colonnes sont ajoutées quand même', JSON.stringify([r1, r2, r3]));
  verifier(r4.ok && r4.cor === 0 && r4.jou === 0 && r4.ecr === 1 && r4.act === 2, 'description complète : deux colonnes manquantes ajoutées sans lecture des tables', JSON.stringify(r4));
  m0 = { ecr: B.appels.applyUserActions, lus: B.appels.fetchTable }; await IB('assurerTablesSuivi()');
  verifier(B.appels.applyUserActions === m0.ecr && B.appels.fetchTable === m0.lus, 'tables déjà vérifiées dans la session : plus aucune lecture ni écriture');
  // P89 : chargerSuivi sans liste (démarrage, autres pages) relit les quatre tables ; avec { touchees: [...] }, le journal n'est relu que s'il y figure, les trois autres tables toujours
  // (« Annuler » passe par rechargerTables, module 21 : liste des tables touchées, vérifié dans t35 et t36 ; tout autre argument, tableau compris : t36)
  const lusB = () => SUIVI.map(lectB); let sb = lusB();
  await IB('chargerSuivi()'); const tout4 = ecart(sb, lusB()); sb = lusB();
  await IB('appliquerActions([]).catch(() => 0).then(chargerSuivi)'); const apresThen = ecart(sb, lusB()); sb = lusB();
  await IB('chargerSuivi({ touchees: [T_JOU] })'); const jouSeul = ecart(sb, lusB()); sb = lusB();
  await IB('chargerSuivi({ touchees: [] })'); const aucune = ecart(sb, lusB());
  verifier(tout4 === '1,1,1,1' && apresThen === '1,1,1,1' && jouSeul === '1,1,1,1' && aucune === '1,1,0,1', 'chargerSuivi : les quatre tables sans liste (y compris appelée par « .then ») ou quand la liste des tables touchées cite le journal ; sinon le journal seul est épargné', `${tout4} · ${apresThen} · ${jouSeul} · ${aucune}`);

  // ===================================================================
  titre('P87 · si Grist ne laisse pas suivre ses lectures et écritures, rien n’est gardé');
  const cBilanB = (() => { IB(`window.__nb = 0; bilanEleve = (f => function () { window.__nb++; return f.apply(this, arguments); })(bilanEleve)`); return { lu: () => IB('window.__nb'), zero: () => { IB('window.__nb = 0'); } }; })();
  const menuB = async () => { IB('S.service = "secretariat"'); B.aller('menu'); await sleep(250); };
  await sleep(100); await menuB(); cBilanB.zero(); await menuB(); const gardeB = cBilanB.lu();   // l'attente laisse passer la dernière avance de version des lectures qui précèdent
  IB(`(api => { grist.docApi = Object.freeze({ listTables: () => api.listTables(), fetchTable: t => api.fetchTable(t), applyUserActions: a => api.applyUserActions(a) }); })(grist.docApi)`);
  const instable = IB('versionDonnees() !== versionDonnees()'); await menuB(); cBilanB.zero(); await menuB();
  verifier(gardeB === 0 && instable === true && cBilanB.lu() > 0 && IB('S.fregata.length === 0 && calculerAnomalies() !== calculerAnomalies()'), 'fonctions de Grist figées (suivi impossible) : la version change à chaque demande, les chiffres et le rapprochement sont refaits à chaque fois', `${gardeB} · ${instable} · ${cBilanB.lu()}`);

  // ===================================================================
  // Pensions, week-ends, maîtres au pair : ces enregistrements passent à chargerSuivi la liste des tables de suivi qu'ils ont touchées. Le journal
  // n'est relu que s'il y figure ; décisions, corrections et élèves hors démarche le sont toujours (saisies d'une autre personne, voir t36).
  titre('P89 · pensions, week-ends, maîtres au pair : du suivi, le journal n’est relu que s’il a été touché');
  try {
    const promesse = async code => { let err = ''; await I(`Promise.resolve().then(() => ${code})`).catch(e => { err = String(e && e.message || e); }); await sleep(60); return err; };
    await promesse('Promise.all([assurerTablesPension(), assurerTableIntendance(), assurerTableVerrous(), assurerTableWeekends(), assurerTablesCandInf(), assurerTablesSuivi()])');
    await promesse('Promise.all([chargerPension, chargerIntendance, chargerVerrous, chargerWeekends, chargerAvoirs, chargerFregata, chargerDossierScolaire, chargerCandidaturesSeules].map(f => chargerUneFois(f).catch(() => 0)))');
    Object.assign(A.S, { pPeriode: null, pLot: 'tous', pVue: 'fact', pClasse: '', pRegime: '', pDem: '', qPension: '', pCas: false, pLotT: '' }); A.ouvrir('pension'); await sleep(1500);
    const journalComplet = () => J('S.journal.length') === A.db[T_JOU].id.length, eleveDe = d => `S.eleves.find(e => String(e[COL.dossier]) === ${JSON.stringify(d)})`;
    let s1, nJ;
    const depart = () => { s1 = lusSuivi(); nJ = A.db[T_JOU].id.length; I('erreur("")'); }, lu = () => ecart(s1, lusSuivi());
    // date d'effet d'un changement de régime : journal touché, les quatre tables
    const cE = J(`(c => c ? { id: c.id, d: String(c.Dossier), effet: c.Date_effet || '' } : null)(S.corrections.find(c => c.Colonne === COL.regime && c.Date_effet && S.eleves.some(e => String(e[COL.dossier]) === String(c.Dossier))))`);
    if (cE) { depart(); await promesse(`enregistrerDateEffet(${eleveDe(cE.d)}, S.corrections.find(c => c.id === ${cE.id}), '09/10/${an0}')`);
      // (les corrections sont lues une fois de plus par executerSuivi : l'état d'avant de la ligne modifiée, pour « ↶ Annuler »)
      verifier(/^1,[12],1,1$/.test(lu()) && A.db[T_COR].Date_effet[A.db[T_COR].id.indexOf(cE.id)] === `09/10/${an0}` && J(`S.corrections.find(c => c.id === ${cE.id}).Date_effet`) === `09/10/${an0}` && A.db[T_JOU].id.length === nJ + 1 && journalComplet() && !A.erreurAffichee(),
        'date d’effet d’une correction : les quatre tables de suivi sont relues (le journal est touché), la date et sa ligne de journal sont en mémoire', `${lu()} · ${A.erreurAffichee()}`);
      await promesse(`enregistrerDateEffet(${eleveDe(cE.d)}, S.corrections.find(c => c.id === ${cE.id}), ${JSON.stringify(cE.effet)})`); }
    else verifier(false, 'une correction de régime datée pour l’essai');
    // mode de paiement (correction + intendance + journal) : journal touché, les quatre tables
    const idsF = J('trierEleves(S.eleves.filter(e => estInscrit(e) && !boursier(e))).slice(0, 3).map(e => e.id)');
    depart(); await promesse(`changerMode(S.eleves.find(e => e.id === ${idsF[0]}), 'F')`);
    verifier(lu() === '1,1,1,1' && J(`S.eleves.find(e => e.id === ${idsF[0]})[P.paiement]`) === 'Facturé' && journalComplet() && !A.erreurAffichee(), 'mode de paiement : les quatre tables de suivi sont relues (le journal est touché), l’élève est « Facturé »', `${lu()} · ${A.erreurAffichee()}`);
    for (const id of idsF.slice(1)) await promesse(`changerMode(S.eleves.find(e => e.id === ${id}), 'F')`);
    // bourse annuelle (estimation annuelle) : journal touché, les quatre tables
    // (le jeu d'essai n'a pas de boursier : un élève l'est le temps de l'essai, en mémoire seulement)
    I(`window.__eb = S.eleves.find(e => e.id === ${idsF[2]}); window.__eb0 = window.__eb[P.boursier]; window.__eb[P.boursier] = 'Oui'`);
    A.S.pPeriode = 'annuel'; A.S.pLot = 'tous'; I('vuePension()'); await sleep(400);
    const bB = A.d.querySelector(`#vue [data-bourse-an="${idsF[2]}"]`);
    if (bB) { const idB = bB.dataset.bourseAn, val0 = bB.defaultValue; depart(); bB.value = '123,45'; A.ev(bB, 'change'); await sleep(D + 600);
      verifier(lu() === '1,1,1,1' && /Bourse annuelle enregistrée/.test(A.T('#etat')) && A.db[T_JOU].id.length === nJ + 1 && journalComplet() && (A.d.querySelector(`#vue [data-bourse-an="${idB}"]`) || {}).value === '123,45',
        'bourse annuelle : les quatre tables de suivi sont relues (le journal est touché), le montant est affiché', `${lu()} · ${A.T('#etat')} · ${A.erreurAffichee()}`);
      const b2 = A.d.querySelector(`#vue [data-bourse-an="${idB}"]`); if (b2) { b2.value = val0; A.ev(b2, 'change'); await sleep(D + 600); } }
    else verifier(false, 'bourse annuelle : la case de l’élève boursier est affichée', A.T('#vue').slice(0, 200));
    I('window.__eb[P.boursier] = window.__eb0');
    // verrouillage puis déverrouillage d'un lot : journal touché, les quatre tables
    Object.assign(A.S, { pPeriode: null, pLot: 'nf' }); I('vuePension()'); await sleep(500);
    if (A.d.querySelector('#p-verrouiller')) { await clic('#p-verrouiller', 300); depart(); await clic('#p-verrouiller', D + 500);
      const verrouille = !!A.d.querySelector('#p-deverrouiller'), luV = lu(), jV = A.db[T_JOU].id.length === nJ + 1 && journalComplet();
      await clic('#p-deverrouiller', 300); depart(); await clic('#p-deverrouiller', D + 500);
      verifier(verrouille && luV === '1,1,1,1' && jV && lu() === '1,1,1,1' && !!A.d.querySelector('#p-verrouiller') && A.db[T_JOU].id.length === nJ + 1 && journalComplet() && J('S.verrous.length') === 0,
        'lot verrouillé puis déverrouillé : les quatre tables de suivi sont relues à chaque fois (le journal est touché), les deux lignes de journal sont en mémoire', `${luV} · ${lu()} · ${A.erreurAffichee()}`); }
    else verifier(false, 'un lot « non boursiers facturés » à verrouiller', A.T('#vue').slice(0, 200));
    // nuitées de week-end intégrées à la pension, puis intégration annulée : journal touché, les quatre tables
    const dW = J(`String(S.eleves.find(e => e.id === ${idsF[1]})[COL.dossier])`), trimW = J('S.tarifs.trimestres[0].nom'), nuitW = J('vendredisAnnee()[2]');
    await promesse(`majWeekend(${eleveDe(dW)}, c => { c.nuits.add(${JSON.stringify(nuitW)}); })`);
    depart(); await promesse(`integrerWeekends([${eleveDe(dW)}], ${JSON.stringify(trimW)}, true)`);
    const luI = lu(), integre = J(`[...weDe(${eleveDe(dW)}).integre]`).join() === nuitW && J(`((S.ajust.get(${JSON.stringify(dW)}) || { d: {} }).d[${JSON.stringify(trimW)}] || {}).weekendNuits || []`).join() === nuitW, jI = A.db[T_JOU].id.length === nJ + 1 && journalComplet();
    depart(); await promesse(`annulerIntegrationWE(${eleveDe(dW)}, ${JSON.stringify(trimW)})`);
    verifier(luI === '1,1,1,1' && integre && jI && lu() === '1,1,1,1' && J(`[...weDe(${eleveDe(dW)}).integre]`).length === 0 && A.db[T_JOU].id.length === nJ + 1 && journalComplet() && !A.erreurAffichee(),
      'nuitées intégrées à la pension, puis intégration annulée : les quatre tables de suivi sont relues à chaque fois (le journal est touché)', `${luI} · ${lu()} · ${integre} · ${A.erreurAffichee()}`);
    depart(); await promesse(`integrerWeekends([${eleveDe(dW)}], ${JSON.stringify(trimW)}, false).then(() => integrerWeekends([], ${JSON.stringify(trimW)}))`);
    await promesse(`majWeekend(${eleveDe(dW)}, c => { c.nuits.clear(); })`);
    // maîtres au pair : « Classé sans suite » n'écrit dans aucune table de suivi (journal épargné) ; « Recruté » corrige le régime (corrections et journal : les quatre tables)
    const sansCand = !J('S.eleves.some(e => e[P.statut] !== NON_VENU && bool(e[COL_MAP.candidat]) === true && !estCategorie(e, "map"))');
    if (sansCand) I('window.__cm = [S.eleves.find(e => estInscrit(e) && !estCategorie(e, "map")), null]; window.__cm[1] = window.__cm[0][COL_MAP.candidat]; window.__cm[0][COL_MAP.candidat] = "Oui"');
    A.ouvrir('map'); await sleep(1000); I('S.mapFiltre = "tous"; vueMap()'); await sleep(200);
    const bS = A.d.querySelector('[data-map-sans-suite]');
    if (bS) { const idM = bS.dataset.mapSansSuite; depart(); bS.click(); await sleep(D + 300); const luS = lu();
      depart(); await clic(`[data-map-rouvrir="${idM}"]`, D + 300); const luR = lu(), regime0 = J(`S.eleves.find(e => e.id === ${idM})[COL.regime]`), nCor = J('S.corrections.length');
      depart(); await clic(`[data-map-recruter="${idM}"]`, D + 400);
      verifier(luS === '1,1,0,1' && luR === '1,1,0,1' && lu() === '1,1,1,1' && J(`S.eleves.find(e => e.id === ${idM})[COL.regime]`) === J('regimeMAP()') && J('S.corrections.length') === nCor + 1 && journalComplet() && !A.erreurAffichee(),
        'maître au pair : « Classé sans suite » et « Rouvrir » ne relisent pas le journal (décisions, corrections et élèves hors démarche relus), « Recruté » relit les quatre tables (avant : les quatre à chaque fois) ; le régime corrigé est affiché', `${luS} · ${luR} · ${lu()} · ${regime0} → ${J(`S.eleves.find(e => e.id === ${idM})[COL.regime]`)} · ${A.erreurAffichee()}`);
      await promesse('annulerDerniere()'); await sleep(D); }
    else verifier(false, 'page des maîtres au pair : une candidature à classer', A.T('#vue').slice(0, 200));
    if (sansCand) I('window.__cm[0][COL_MAP.candidat] = window.__cm[1]');
    verifier(J('window.__memes()').length === 0, 'après ces enregistrements : même photo et même effectif que le calcul d’origine', J('window.__memes()').join(' '));
    mesure('tables de suivi relues après chacun de ces enregistrements', 'avant : les quatre ; maintenant : les quatre quand le journal est touché (bourse annuelle, verrouillage, déverrouillage, intégration des week-ends et son annulation, date d’effet, mode de paiement, recrutement), toutes sauf le journal sinon (candidature classée ou rouverte, décision FREGATA)');
  } catch (e) { verifier(false, 'P89 (pensions, week-ends, maîtres au pair) : le scénario va au bout', e && e.stack || e); }

  const erreurs = [...A.erreurs, ...B.erreurs].filter(x => !/Lecture incomplète|Journal des consultations|Table not found "Table_absente"/.test(x.msg));
  verifier(!erreurs.length, 'aucune exception', erreurs.map(x => x.msg).join(' | ').slice(0, 500));
  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
