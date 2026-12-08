// Banc « autres établissements », couloir A (docs/PROPOSITIONS.md) : P52 (chiffre « internes » de l'accueil), P63 (réglage Messagerie, module 10),
// P65 (couleurs et légende des régimes), P66 (langues, options, limite), P69 (fusion d'une classe renommée), P70 (en-têtes FREGATA),
// P71 (effectif pluriannuel, tranches d'âge), P74 (chapitre d'aide « Notre établissement »).
// Aucune donnée réelle : les noms, classes et adresses d'essai sont inventés ici.
const { creer, sleep } = require('./banc.js');
const { js, html, fregata: FREGATA } = require('./fichiers.js');
const fs = require('fs');
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 600) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const D = Number(process.env.DELAI) || 600;   // attente après une écriture
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
const lignes = (db, t) => (db[t] ? db[t].id.map((_, i) => Object.fromEntries(Object.keys(db[t]).map(k => [k, db[t][k][i]]))) : []);
const reglage = (db, cle) => { const l = lignes(db, 'Parametres_generaux').find(r => r.Cle === cle); try { return l ? JSON.parse(l.Valeur) : null; } catch (e) { return null; } };

(async () => {
  const A = creer({ js, html }); await A.demarrer(); await sleep(700);
  const I = s => A.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`));
  const clic = async (sel, t = 300) => { const b = typeof sel === 'string' ? A.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
  const saisir = (sel, v, type = 'input') => { const el = typeof sel === 'string' ? A.d.querySelector(sel) : sel; if (!el) throw new Error(`champ introuvable : ${sel}`); el.value = v; el.dispatchEvent(new A.w.Event(type, { bubbles: true })); };
  const essai = async (nom, fn) => { try { await fn(); } catch (e) { verifier(false, `${nom} : le scénario va au bout`, e && e.stack || e); } };
  const deposer = (sel, buf, nom) => { const inp = A.d.querySelector(sel), f = { name: nom, size: buf.length, type: '', arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), text: async () => buf.toString('utf8') };
    Object.defineProperty(inp, 'files', { value: [f], configurable: true }); inp.dispatchEvent(new A.w.Event('change', { bubbles: true })); };

  // ===================================================================
  titre('P52 · Accueil : le chiffre « internes » suit la catégorie du régime');
  await essai('P52', async () => {
    A.ouvrir('menu'); await sleep(300);
    const chiffre = () => ([...A.d.querySelectorAll('.espace-puce')].map(b => b.title).find(t => /internes, \d+ démissions/.test(t)) || '');   // chiffre clé de l'espace Statistiques (infobulle)
    // catégorie « interne » du régime (l'interne-externé a sa propre catégorie : il n'était pas compté avant, il ne l'est pas davantage)
    const n0 = J('S.eleves.filter(e => estInscrit(e) && estCategorie(e, "interne")).length'), nAvant = J('S.eleves.filter(e => estInscrit(e) && e[COL.regime] === "Interne").length');
    verifier(n0 === nAvant && new RegExp(`· ${n0} internes, \\d+ démissions`).test(chiffre()), 'régimes de départ : le chiffre est celui d’avant (régime « Interne »)', `${n0} / ${nAvant} / ${chiffre()}`);
    // un établissement dont le régime s'appelle « Pensionnaire » (catégorie interne)
    I(`window.__reg0 = REF_REGIMES; REF_REGIMES = [...REF_REGIMES, { nom: 'Pensionnaire', court: 'PENS', categorie: 'interne' }];
      window.__ext = S.eleves.filter(e => estInscrit(e) && estCategorie(e, 'externe')).slice(0, 2); window.__ext.forEach(e => { e.__r = e[COL.regime]; e[COL.regime] = 'Pensionnaire'; });`);
    const nb = J('window.__ext.length');
    I('vueMenu()'); await sleep(200);
    verifier(nb > 0 && new RegExp(`· ${n0 + nb} internes, `).test(chiffre()), `« Pensionnaire » compté parmi les internes (${n0} + ${nb})`, chiffre());
    verifier(!/COL\.regime\] === 'Interne'/.test(js), 'plus de comparaison au nom exact « Interne » dans le code');
  });

  // ===================================================================
  titre('P65 · Liste par classe : couleur d’après la catégorie, légende d’après les régimes réglés');
  await essai('P65', async () => {
    verifier(J('classeRegime("Pensionnaire")') === 'INT' && J('couleurRegimePDF("Pensionnaire")').join() === '107,76,154', 'un régime de catégorie interne prend la couleur des internes, quel que soit son libellé court');
    verifier(J('classeRegime("Interne")') === 'INT' && J('classeRegime("Demi-pensionnaire")') === 'DP' && J('classeRegime("Externe")') === 'E' && J('classeRegime("Maître au pair")') === 'MAP', 'régimes de départ : mêmes styles qu’avant (INT, DP, E, MAP)');
    verifier(J('classeRegime("Régime inconnu")') === 'X' && J('couleurRegimePDF("")').join() === '60,60,60' && J('classeRegime("Interne-externé")') === 'X', 'régime sans catégorie colorée : pas de couleur, comme avant');
    A.ouvrir('eleves'); await sleep(200); I('S.effDate = null; vueListeGenerale()'); await sleep(300);
    const leg = A.T('.legende-lg');
    verifier(/PENS\s+pensionnaire/.test(leg) && !!A.d.querySelector('.legende-lg .rg.rg-INT') && [...A.d.querySelectorAll('.liste-generale .rg')].some(x => x.textContent === 'PENS' && x.classList.contains('rg-INT')),
      'liste et légende : « PENS » affiché avec la couleur des internes', leg);
    const n = A.fichiers.length; await clic('#lg-pdf', 1500);
    verifier(A.fichiers.slice(n).some(f => f.type === 'pdf'), 'PDF de la liste produit avec la légende calculée');
    // sans référentiel : les régimes connus donnent la légende d'origine, mot pour mot
    I('window.__ext.forEach(e => { e[COL.regime] = e.__r; }); REF_REGIMES = [];');
    verifier(J('legendeRegimes([]).map(r => r.code + " " + r.libelle).join(", ")') === 'INT interne, DP demi-pensionnaire, E externe, MAP maître au pair', 'régimes de départ : légende identique à l’ancienne', J('legendeRegimes([])'));
    // (relecture) tant que l'établissement n'a que les régimes de départ, la légende reste celle d'origine, même avec un interne-externé dans la liste
    verifier(J('legendeRegimes(["Interne-externé"]).map(r => r.code + " " + r.libelle).join(", ")') === 'INT interne, DP demi-pensionnaire, E externe, MAP maître au pair', 'régimes de départ, un interne-externé dans la liste : légende d’origine, mot pour mot', J('legendeRegimes(["Interne-externé"])'));
    I('REF_REGIMES = window.__reg0'); verifier(J('legendeRegimes(S.eleves.map(e => e[COL.regime])).map(r => r.code + " " + r.libelle).join(", ")') === 'INT interne, DP demi-pensionnaire, E externe, MAP maître au pair', 'document pilote, tous ses élèves : légende d’origine');
    I('REF_REGIMES = [{ nom: "Internat", court: "I", categorie: "interne" }, { nom: "Repas seuls", court: "RS", categorie: "interne-externe" }]');
    verifier(J('legendeRegimes([]).map(r => r.code)').join() === 'I' && J('legendeRegimes(["Repas seuls"]).map(r => r.code)').join() === 'I,RS', 'autres régimes : un régime sans couleur n’entre dans la légende que s’il est porté par un élève de la liste');
    I('REF_REGIMES = [{ nom: "Internat", court: "I", categorie: "interne" }, { nom: "Internat week-end", court: "I", categorie: "interne" }, { nom: "Externat", court: "X", categorie: "externe" }]');
    verifier(J('legendeRegimes([]).map(r => r.code + " " + r.libelle).join(", ")') === 'I internat ou internat week-end, X externat', 'autres libellés courts : légende construite d’après les régimes réglés', J('legendeRegimes([])'));
    I('REF_REGIMES = window.__reg0; vueListeGenerale()'); await sleep(200);
    verifier(!/PENS/.test(A.T('.legende-lg')) && !/replace\(\/\[\^A-Z\]\/g, ''\)\]/.test(js.slice(js.indexOf('function pdfListeGenerale'), js.indexOf('function pdfListeGenerale') + 6000)), 'référentiel remis : plus de « PENS » ; plus de table de codes dans le PDF');
  });

  // ===================================================================
  titre('P66 · Fiche, onglet Vie scolaire : langues, texte des options et limite réglables');
  await essai('P66', async () => {
    // alpha 0.73.13 (décision P66 du 8 décembre 2026) : valeur de départ 0, pas de limite (elle était de 2) ; la limite reste vérifiée ci-dessous
    // avec un réglage de 2 enregistré par l'établissement, qui est respecté
    verifier(J('languesProposees()').join() === 'Anglais,Espagnol' && J('optionsMax()') === 0 && J('noteOptionsMax()') === '', 'sans réglage : Anglais, Espagnol, pas de limite d’options (décision P66, alpha 0.73.13)');
    I('ETAB.langues = "Allemand"; ETAB.optionsMax = "3"');
    verifier(J('languesProposees()').join() === 'Anglais,Espagnol' && J('optionsMax()') === 0, 'réglage mal formé : valeurs de départ');
    I('ETAB.langues = []; ETAB.optionsMax = -1');
    verifier(J('languesProposees()').join() === 'Anglais,Espagnol' && J('optionsMax()') === 0, 'réglage vide ou hors bornes : valeurs de départ');
    I('ETAB.optionsMax = 2'); verifier(J('optionsMax()') === 2 && J('noteOptionsMax()') === 'Deux options au maximum.', '2 enregistré par l’établissement : respecté, « Deux options au maximum. »');
    I('ETAB.optionsMax = 0'); verifier(J('optionsMax()') === 0 && J('noteOptionsMax()') === '', '0 : pas de limite, pas de mention');
    I('ETAB.optionsMax = 1'); verifier(J('noteOptionsMax()') === 'Une option au maximum.', '1 : « Une option au maximum. »');
    I('delete ETAB.langues; delete ETAB.optionsMax');
    verifier(J('texteOption("Tir à l")') === 'Tir à l’arc' && J('texteOption("Section Européenne")') === 'Section Européenne', 'textes de départ des options conservés');
    I('window.__o0 = OPTIONS.map(o => [...o]); OPTIONS.push(["Voile", "Voile", "Voile habitable (mercredi)"], ["Zzz jamais vue", "Zzz"])');
    verifier(J('texteOption("Voile")') === 'Voile habitable (mercredi)' && J('texteOption("Zzz jamais vue")') === 'Zzz jamais vue', 'texte pris dans le référentiel des options quand il en porte un, sinon la clé');
    I('S.eleves.filter(estInscrit).slice(0, 3).forEach((e, i) => { e.__o = e[COL.options]; e[COL.options] = i < 2 ? "Zorb du mercredi, Autre chose" : "Zorb"; })');
    verifier(J('texteOption("Zorb")') === 'Zorb du mercredi', 'option sans texte réglé : la réponse la plus fréquente des dossiers qui contient la clé', J('texteOption("Zorb")'));
    I('S.eleves.forEach(e => { if ("__o" in e) { e[COL.options] = e.__o; delete e.__o; } }); OPTIONS.splice(0, OPTIONS.length, ...window.__o0)');
    const nbOpt = J('OPTIONS.length');
    if (nbOpt < 3) { verifier(false, 'le jeu d’essai a au moins trois options', nbOpt); return; }
    // un élève sans option : trois cases cochées ne s'enregistrent pas
    const id = J('S.eleves.find(e => estInscrit(e) && !OPTIONS.some(([k]) => String(e[COL.options] || "").includes(k))).id');
    I('ETAB.optionsMax = 2');   // alpha 0.73.13 : la limite de 2 est désormais un réglage de l'établissement (plus la valeur de départ)
    A.ouvrir('eleves'); await sleep(200); I(`ouvrirFiche(${id}); S.onglet = 'vie'; S.edition = false; afficherFiche()`); await sleep(300);
    verifier(A.T('#vie-options-note') === 'Deux options au maximum.' && !!A.d.querySelector('#reg-options'), 'fiche : mention de la limite, réglage replié pour l’administration');
    const cases = [...A.d.querySelectorAll('[data-opt-fiche]')];
    cases.slice(0, 3).forEach(c => { c.checked = true; c.dispatchEvent(new A.w.Event('change', { bubbles: true })); });
    verifier(/3 options cochées : deux au maximum\. Décoche une option pour enregistrer\./.test(A.T('#vie-options-note')), 'trois cases cochées : la mention passe en alerte', A.T('#vie-options-note'));
    const ecr = A.appels.applyUserActions; await clic('#vie-enregistrer', D);
    verifier(/3 options cochées : deux au maximum/.test(A.erreurAffichee()) && A.appels.applyUserActions === ecr, 'enregistrement bloqué, rien n’est écrit', A.erreurAffichee());
    I('erreur("")');
    // un élève qui avait déjà trois options (saisie ancienne) : il peut les garder, en retirer, mais pas en ajouter
    I(`window.__e3 = S.eleves.find(e => e.id === ${id}); window.__e3.__o = window.__e3[COL.options]; window.__e3[COL.options] = OPTIONS.slice(0, 3).map(o => o[0]).join(', '); afficherFiche()`); await sleep(300);
    const c3 = [...A.d.querySelectorAll('[data-opt-fiche]')];
    verifier(c3.filter(c => c.checked).length === 3, 'élève déjà inscrit à trois options : les trois cases sont cochées');
    c3[0].checked = false; c3[0].dispatchEvent(new A.w.Event('change', { bubbles: true }));
    c3[0].checked = true; c3[0].dispatchEvent(new A.w.Event('change', { bubbles: true }));
    verifier(/3 options cochées : deux au maximum\.$/.test(A.T('#vie-options-note')), '… ses trois options d’origine ne sont pas bloquées', A.T('#vie-options-note'));
    if (c3[3]) { c3[3].checked = true; c3[3].dispatchEvent(new A.w.Event('change', { bubbles: true }));
      verifier(/4 options cochées.*Décoche une option/.test(A.T('#vie-options-note')), '… mais une quatrième l’est', A.T('#vie-options-note')); }
    I('window.__e3[COL.options] = window.__e3.__o; delete window.__e3.__o; afficherFiche()'); await sleep(200);
    // (relecture) une saisie de vie scolaire en attente n'est pas perdue : le réglage, qui redessine la fiche, attend qu'elle soit enregistrée
    { const sl = A.d.querySelector('[data-lv-fiche]'), autre = [...sl.options].map(o => o.value).find(v => v !== sl.value); sl.value = autre; sl.dispatchEvent(new A.w.Event('change', { bubbles: true }));
      const ecr2 = A.appels.applyUserActions; saisir('#reg-options-max', '4'); await clic('#reg-options-enregistrer', 300);
      verifier(/Enregistre d’abord la vie scolaire/.test(A.erreurAffichee()) && A.appels.applyUserActions === ecr2 && A.d.querySelector('[data-lv-fiche]').value === autre && !A.d.querySelector('#vie-enregistrer').disabled,
        'réglages des options refusés tant qu’une saisie de vie scolaire attend : rien n’est écrit, la saisie reste à l’écran', A.erreurAffichee());
      I('erreur(""); afficherFiche()'); await sleep(200); }
    // réglage par l'administration, depuis la fiche
    saisir('#reg-options-max', 'beaucoup'); await clic('#reg-options-enregistrer', 200);
    verifier(/entier de 0 à 20/.test(A.erreurAffichee()), 'nombre maximal mal saisi : refusé avec un message', A.erreurAffichee());
    saisir('#reg-langues', 'Allemand\nItalien\n\nAllemand'); saisir('#reg-options-max', '3'); await clic('#reg-options-enregistrer', D);
    const et = reglage(A.db, 'etablissement') || {};
    verifier(et.optionsMax === 3 && (et.langues || []).join() === 'Allemand,Italien' && J('optionsMax()') === 3, 'réglage enregistré avec la fiche de l’établissement (Parametres_generaux)', JSON.stringify(et).slice(0, 300));
    const lv = [...A.d.querySelectorAll('[data-lv-fiche] option')].map(o => o.value);
    verifier(lv.includes('Allemand') && lv.includes('Italien') && A.T('#vie-options-note') === 'Trois options au maximum.', 'fiche redessinée : langues réglées proposées (avec celles des dossiers), limite de trois', lv.join('|'));
    I('S.ongletStats = "ensemble"; S.statListe = null; S.statClasse = ""'); A.ouvrir('stats'); await sleep(500);
    verifier(/Un élève peut en choisir trois\./.test(A.T('#vue')), 'statistiques : la note de « Options demandées » suit le réglage');
    I('ETAB.optionsMax = 0; vueStats()'); await sleep(300);
    verifier(!/Un élève peut en choisir/.test(A.T('#vue')), '… et disparaît sans limite');
    I('ETAB.optionsMax = 2; vueStats()'); await sleep(300);
    verifier(/Un élève peut en choisir deux\./.test(A.T('#vue')), '… réglage de 2 : « deux », comme avant');
    I('delete ETAB.optionsMax; delete ETAB.langues; vueStats()'); await sleep(300);
    verifier(!/Un élève peut en choisir/.test(A.T('#vue')), '… valeur de départ (alpha 0.73.13, décision P66) : pas de limite, pas de note');
  });

  // ===================================================================
  titre('P71 · Tranches d’âge d’après les âges présents');
  await essai('P71 âges', async () => {
    const T = ages => J(`(() => { const t = tranchesAge(${JSON.stringify(ages)}); return [t.bas, t.haut, ...${JSON.stringify(ages)}.map(t.tranche)]; })()`);
    const lycee = [14, 15, 15, 15, 16, 16, 16, 16, 17, 17, 17, 17, 18, 18, 18, 19, 19, 20, 21, 22];
    const r = T(lycee);
    verifier(r[0] === 14 && r[1] === 21 && r[2] === '14 ans et moins' && r[3] === '15 ans' && r[r.length - 1] === '21 ans et plus' && r[r.length - 2] === '21 ans et plus', 'lycée avec post-bac : tranches d’origine (14 ans et moins … 21 ans et plus)', r.join('|'));
    const c = T([11, 11, 12, 12, 13, 13, 14, 14, 15, 15]);
    verifier(c[0] === 11 && c[2] === '11 ans et moins' && c[4] === '12 ans' && c[8] === '14 ans' && c[10] === '15 ans', 'collège : les âges de 11 à 15 ans sont détaillés', c.join('|'));
    const a = T([18, 19, 22, 23, 24, 25, 26, 27, 28, 30, 35, 40]);
    verifier(a[1] > 21 && a[1] - a[0] <= 11 && /ans et plus$/.test(a[a.length - 1]), 'adultes : la borne haute recule, une dizaine d’âges détaillés au plus', a.join('|'));
    const v = T([]);
    verifier(v[0] === 14 && v[1] === 21 && J('tranchesAge(null).tranche(null)') === 'Non renseigné' && J('tranchesAge([16]).tranche(undefined)') === 'Non renseigné', 'aucun âge, valeur absente : bornes de départ, « Non renseigné »');
    verifier(J('(() => { const t = tranchesAge([15, 16]); return ["Non renseigné", "21 ans et plus", "16 ans", "14 ans et moins"].sort((x, y) => t.rang(x) - t.rang(y)); })()').join('|') === '14 ans et moins|16 ans|21 ans et plus|Non renseigné', 'ordre des tranches : du plus jeune au plus âgé, « Non renseigné » à la fin');
    I('S.ongletStats = "ensemble"; S.statListe = null; S.statClasse = ""'); A.ouvrir('stats'); await sleep(400);
    verifier(/Âge/.test(A.T('#vue')) && /\d+ ans/.test(A.T('#vue')), 'vue d’ensemble : le graphique « Âge » s’affiche');
  });

  // ===================================================================
  titre('P71 · Effectif pluriannuel : seulement les années qui ont des valeurs, ajout et retrait');
  await essai('P71 pluriannuel', async () => {
    const an = J('dmy(DATE_RENTREE).getUTCFullYear()'), a1 = `${an - 1}-${an}`, a2 = `${an - 2}-${an - 1}`, a9 = `${an - 9}-${an - 8}`;
    I(`window.__h0 = S.historique; S.historique = { ${JSON.stringify(a1)}: [100, 101, 102, null, null, null, null, null, null, null, null, null], ${JSON.stringify(a2)}: Array(12).fill(null) };
      S.brouillonHisto = null; S.histoModifie = false; S.pluriAjoutees = []; S.pluriConfirme = null; S.ongletStats = 'pluri'`);
    A.ouvrir('stats'); await sleep(400);
    const anneesVues = () => [...new Set([...A.d.querySelectorAll('[data-histo]')].map(x => x.dataset.histo))];
    verifier(anneesVues().join() === a1, 'une année sans aucune valeur n’est plus affichée ; plus de cinq années imposées', anneesVues().join());
    verifier(A.d.querySelector('#pluri-nouvelle-annee').placeholder === a2, 'année proposée à l’ajout : celle qui précède la plus ancienne', A.d.querySelector('#pluri-nouvelle-annee').placeholder);
    await clic('#pluri-ajouter', 200);
    verifier(anneesVues().join() === [a2, a1].join() && /non enregistrées/.test(A.T('#pluri-etat')), '« Ajouter une année » sans rien écrire : l’année proposée s’ajoute');
    saisir('#pluri-nouvelle-annee', 'deux mille'); await clic('#pluri-ajouter', 200);
    verifier(/2019-2020/.test(A.erreurAffichee()), 'année mal écrite : refusée avec un message', A.erreurAffichee());
    saisir('#pluri-nouvelle-annee', a9.replace('-', '/')); await clic('#pluri-ajouter', 200);
    verifier(anneesVues().join() === [a9, a2, a1].join() && !A.erreurAffichee(), 'une année plus ancienne s’ajoute en l’écrivant');
    saisir(`[data-histo="${a9}"][data-mois="2"]`, '88');
    await clic(`[data-pluri-retirer="${a2}"]`, 200);
    verifier(anneesVues().join() === [a9, a1].join(), '✕ retire tout de suite une année vide');
    await clic(`[data-pluri-retirer="${a1}"]`, 200);
    verifier(anneesVues().includes(a1) && A.T(`[data-pluri-retirer="${a1}"]`) === 'Confirmer ?', '✕ sur une année qui a des valeurs : confirmation demandée');
    await clic(`[data-pluri-retirer="${a1}"]`, 200);
    verifier(anneesVues().join() === a9, 'second clic : l’année est retirée');
    await clic('#pluri-enregistrer', D + 300);
    const h = reglage(A.db, 'effectifs_historiques') || {};
    verifier(Object.keys(h).join() === a9 && h[a9][2] === 88, 'enregistré : seule l’année qui a des valeurs', JSON.stringify(h).slice(0, 300));
    // aucune année passée : la page s'affiche quand même
    I('S.historique = {}; S.brouillonHisto = null; S.histoModifie = false; S.pluriAjoutees = []; vuePluriannuel()'); await sleep(300);
    verifier(anneesVues().length === 0 && /Aucune année passée/.test(A.T('#vue')) && A.d.querySelector('#pluri-nouvelle-annee').placeholder === a1, 'aucune année passée : tableau réduit à l’année en cours, année précédente proposée');
    I(`S.historique = window.__h0 || {}; S.brouillonHisto = null; S.histoModifie = false; S.pluriAjoutees = []`);
  });

  // ===================================================================
  titre('P69 · Effectifs d’octobre : réunir une classe renommée avec la classe actuelle');
  await essai('P69', async () => {
    const R = (O, de, vers) => J(`(() => { const O = ${JSON.stringify(O)}; const c = fusionnerClassesOctobre(O, ${JSON.stringify(de)}, ${JSON.stringify(vers)}); return { c, O }; })()`);
    let r = R({ '2020-2021': { ANC: 12, B: 5 }, '2021-2022': { ANC: 14 }, _classes: ['ANC'] }, 'ANC', 'NOUV');
    verifier(r.c.length === 0 && r.O['2020-2021'].NOUV === 12 && r.O['2021-2022'].NOUV === 14 && !('ANC' in r.O['2020-2021']) && r.O['2020-2021'].B === 5 && r.O._classes.length === 0, 'fusion : les effectifs passent sous le nouveau nom, les autres classes ne bougent pas');
    r = R({ '2020-2021': { ANC: 12, NOUV: 9 }, '2021-2022': { ANC: 14 } }, 'ANC', 'NOUV');
    verifier(r.c.join() === '2020-2021' && r.O['2020-2021'].ANC === 12 && r.O['2020-2021'].NOUV === 9 && r.O['2021-2022'].ANC === 14, 'les deux classes ont un effectif la même année : fusion refusée, rien n’est changé');
    r = R({ '2020-2021': { ANC: 12, NOUV: null } }, 'ANC', 'ANC');
    verifier(r.c.length === 0 && r.O['2020-2021'].ANC === 12, 'même classe des deux côtés : rien');
    // dans l'onglet
    const an = J('dmy(DATE_RENTREE).getUTCFullYear()'), a1 = `${an - 1}-${an}`, a2 = `${an - 2}-${an - 1}`, cible = J('EFFECTIFS[0][1]'), autre = J('EFFECTIFS[1][1]');
    I(`S.brouillonOct = cloner(S.octClasses || {}); (S.brouillonOct[${JSON.stringify(a1)}] ??= {})['ANCIENNE Z'] = 21; (S.brouillonOct[${JSON.stringify(a2)}] ??= {})['ANCIENNE Z'] = 19;
      delete S.brouillonOct[${JSON.stringify(a1)}][${JSON.stringify(cible)}]; delete S.brouillonOct[${JSON.stringify(a2)}][${JSON.stringify(cible)}]; S.brouillonOct[${JSON.stringify(a1)}][${JSON.stringify(autre)}] = 7;
      S.brouillonOct._masquees = []; S.octModifie = false; S.octConfirme = null; S.octFusion = null; S.ongletStats = 'octobre'`);
    A.ouvrir('stats'); await sleep(400);
    verifier(!!A.d.querySelector('#oct-fusionner') && [...A.d.querySelectorAll('#oct-fusion-de option')].some(o => o.value === 'ANCIENNE Z'), 'une ancienne classe : « Fusionner avec une classe actuelle » est proposé');
    saisir('#oct-fusion-de', 'ANCIENNE Z', 'change'); await clic('#oct-fusionner', 200);
    verifier(/Choisis l’ancienne classe et la classe actuelle/.test(A.erreurAffichee()), 'sans classe actuelle choisie : message', A.erreurAffichee());
    saisir('#oct-fusion-vers', autre, 'change'); await clic('#oct-fusionner', 200);
    verifier(/Fusion impossible/.test(A.erreurAffichee()) && A.erreurAffichee().includes(a1) && J(`S.brouillonOct[${JSON.stringify(a1)}]['ANCIENNE Z']`) === 21, 'classe actuelle qui a déjà un effectif cette année-là : fusion refusée, années nommées', A.erreurAffichee());
    saisir('#oct-fusion-vers', cible, 'change'); await clic('#oct-fusionner', 200);
    verifier(/^Confirmer : ANCIENNE Z devient /.test(A.T('#oct-fusionner')) && J(`S.brouillonOct[${JSON.stringify(a1)}]['ANCIENNE Z']`) === 21 && !A.erreurAffichee(), 'premier clic : confirmation demandée, rien n’est encore changé', A.T('#oct-fusionner'));
    await clic('#oct-fusionner', 300);
    verifier(J(`S.brouillonOct[${JSON.stringify(a1)}][${JSON.stringify(cible)}]`) === 21 && J(`S.brouillonOct[${JSON.stringify(a2)}][${JSON.stringify(cible)}]`) === 19 && J(`'ANCIENNE Z' in S.brouillonOct[${JSON.stringify(a1)}]`) === false
      && !/ANCIENNE Z/.test(A.T('table.eff')) && /non enregistrées/.test(A.T('#oct-etat')), 'second clic : la série passe sous la classe actuelle, l’ancienne ligne disparaît, à enregistrer');
    await clic('#oct-annuler', 300);
    verifier(!/ANCIENNE Z/.test(A.T('#vue')), '« Annuler » revient aux effectifs enregistrés');
  });

  // ===================================================================
  titre('P70 · En-têtes de l’export FREGATA dans une seule table, contrôle à l’import');
  await essai('P70', async () => {
    verifier(J('EF.nom') === 'Nom' && J('EF.naissance') === 'Date naiss.' && J('EF.division') === 'Code division' && J('EF.reglement') === 'Règlement' && J('enteteResp(1, "tel1")') === 'Resp.Lég1 : tél1' && J('enteteResp(2, "lien")') === 'Resp.Lég2 : lien resp.',
      'table des en-têtes : mêmes intitulés qu’avant');
    const m9 = js.slice(js.indexOf('// 9. Synchronisation FREGATA'), js.indexOf('// 10. Journal des modifications'));
    verifier(m9.length > 1000 && !/Fv\(f, (p \+ )?'/.test(m9), 'module 9 : plus aucun en-tête FREGATA écrit en toutes lettres dans un appel');
    const tous = J('[...Object.values(ENTETES_FREGATA), ...[1, 2].flatMap(k => Object.keys(ENTETES_RESP_FREGATA).map(c => enteteResp(k, c)))]');
    verifier(J(`entetesFregataManquants(${JSON.stringify(tous)})`).length === 0 && J('entetesFregataManquants(null)').length > 30, 'tous les en-têtes présents : rien ne manque ; liste illisible : tout manque, sans erreur');
    const sans = tous.filter(h => !['LV1', 'Resp.Lég2 : mail', 'Resp.Lég2 : Règlement'].includes(h));
    verifier(J(`entetesFregataManquants(${JSON.stringify(sans)})`).join('|') === 'LV1|Resp.Lég2 : mail', 'en-têtes absents nommés (« Règlement » n’est attendu que pour le premier responsable)', J(`entetesFregataManquants(${JSON.stringify(sans)})`).join('|'));
    // import de l'export fictif du banc : rien ne doit changer
    A.ouvrir('fregata'); await sleep(200); deposer('#f-fichier', fs.readFileSync(FREGATA), 'Apprenants.csv'); await sleep(2500);
    const manq = J('S.fregManquants');
    verifier(J('S.fregata.length') > 0 && manq && manq.fichier === 'Apprenants.csv', 'export du banc importé, en-têtes contrôlés', JSON.stringify(manq));
    verifier(!!A.d.querySelector('#f-manquants') === (manq.liste.length > 0), `bandeau des colonnes absentes ${manq.liste.length ? `affiché (${manq.liste.join(', ')})` : 'absent : l’export est complet'}`);
    const nAno = J('calculerAnomalies().liste.length'), nPaires = J('calculerAnomalies().rapp.paires.length');
    verifier(nPaires > 0, `rapprochement inchangé : ${nPaires} élèves rapprochés, ${nAno} écarts`);
    // un export d'un autre format : colonnes minimales seulement
    const csv = Buffer.from('Nom;Prénom;Date naiss.;Code division\nESSAI;Camille;01/02/2009;ZZ1\n', 'utf8');
    I('S.fregAttente = null'); deposer('#f-fichier', csv, 'Autre format.csv'); await sleep(1500);
    if (A.d.querySelector('#f-remplacer')) await clic('#f-remplacer', 2000);
    const m2 = J('S.fregManquants');
    verifier(m2 && m2.fichier === 'Autre format.csv' && m2.liste.includes('Régime courant') && m2.liste.includes('Resp.Lég1 : nom') && !m2.liste.includes('Nom') && !m2.liste.includes('Code division'), 'export incomplet : importé, les colonnes absentes sont relevées');
    const b = A.T('#f-manquants');
    verifier(/colonnes attendues absentes de « Autre format\.csv »/.test(b) && /Régime courant/.test(b) && /Resp\.Lég1 : lien resp\./.test(b), 'la page nomme les colonnes qui manquent', b.slice(0, 200));
    // (relecture) le bandeau ne vaut que pour l'import en place : après « Annuler », l'ancien import revient avec sa date, le bandeau disparaît
    verifier(typeof m2.importeLe === 'string' && J('S.fregata.every(r => r.Importe_le === S.fregManquants.importeLe)'), 'l’import porte une seule date, gardée avec la liste des colonnes absentes');
    I('window.__fg = S.fregata; S.fregata = S.fregata.map(r => ({ ...r, Importe_le: "2020-01-01T00:00:00.000Z" })); vueFregata()'); await sleep(200);
    verifier(!A.d.querySelector('#f-manquants'), 'un autre import en place (ancien import revenu) : plus de bandeau des colonnes absentes');
    I('S.fregata = window.__fg; vueFregata()'); await sleep(200);
    verifier(!!A.d.querySelector('#f-manquants'), 'l’import incomplet en place : le bandeau est là');
    verifier(/colSaisie\(idCol\(EF\.nom\)\), label: EF\.nom/.test(js) && /colSaisie\(idCol\(EF\.naissance\)\), label: EF\.naissance/.test(js) && J('idCol(EF.nom)') === 'Nom' && J('idCol(EF.naissance)') === 'Date_naiss',
      'installation : la table d’import vide est créée avec les en-têtes de la table (mêmes colonnes « Nom » et « Date_naiss » qu’avant)');
    const n = J('S.fregata.length'); deposer('#f-fichier', Buffer.from('Nom;Prénom\nESSAI;Camille\n', 'utf8'), 'Sans date.csv'); await sleep(800);
    verifier(/colonnes « Nom » et « Date naiss\. » introuvables/.test(A.erreurAffichee()) && J('S.fregata.length') === n, 'sans « Nom » ou « Date naiss. » : fichier refusé, même message qu’avant', A.erreurAffichee());
    I('erreur("")');
    // on remet l'export du banc pour la suite
    deposer('#f-fichier', fs.readFileSync(FREGATA), 'Apprenants.csv'); await sleep(2500);
    verifier(J('calculerAnomalies().rapp.paires.length') === nPaires, 'export du banc remis en place');
  });

  // ===================================================================
  titre('P63 · Réglage « Messagerie » : nom du webmail, signature, taille des courriels groupés');
  await essai('P63', async () => {
    verifier(J('nomWebmail()') === 'Mél (Bnum)' && J('tailleLotMails()') === 40 && J('signatureMessagerie()') === '' && J('webmailActif()') === true && J('formesWebmail().le') === 'le Bnum' && J('formesWebmail().du') === 'du Bnum',
      'sans réglage : Mél (Bnum), 40 adresses, pas de signature (comme avant)');
    verifier(J('tailleLotMails({ lot: "25" })') === 40 && J('tailleLotMails({ lot: 0 })') === 40 && J('tailleLotMails({ lot: 12.5 })') === 40 && J('tailleLotMails({ lot: 25 })') === 25 && J('tailleLotMails(null)') === 40, 'taille de lot mal formée : 40 ; entier de 1 à 500 : gardé');
    verifier(J('nomWebmail({ nom: 12 })') === 'Mél (Bnum)' && J('nomWebmail({ nom: "  " })') === 'Mél (Bnum)' && J('formesWebmail({ nom: "Zimbra" }).du') === 'de Zimbra' && J('signatureMessagerie({ signature: ["x"] })') === '', 'nom ou signature mal formés : valeurs de départ');
    I('window.__moi = S.moi; S.moi = "personne@lycee-essai.example"');
    verifier(J('exempleAdresse("agent.comptable")') === 'agent.comptable@lycee-essai.example', 'exemple d’adresse : domaine de la personne connectée');
    I('S.moi = null'); verifier(J('exempleAdresse()') === 'prenom.nom@exemple.fr', '… sinon un domaine neutre');
    I('S.moi = window.__moi');
    A.ouvrir('modifs'); await sleep(300);
    // (relecture) les réglages sont sur la page, pas dans la fenêtre « Signaler le changement » : un journal vide ne les cache pas
    I('window.__jr = S.journal; S.journal = []; S.mMail = null; S.mBrouillon = null; S.mSel = new Set(); S.mReglages = false; vueModifs()'); await sleep(200);
    verifier(!A.d.querySelector('#modale-mail') && !!A.d.querySelector('#mail-reglages') && !A.d.querySelector('#mail-reglages').open && !!A.d.querySelector('#mail-nom') && !!A.d.querySelector('#mail-reglages-url') && !!A.d.querySelector('#mail-sans-webmail')
      && /Aucune modification en cours/.test(A.T('#vue')), 'journal vide, aucune fenêtre ouverte : le bloc replié « Réglages de la messagerie » est sur la page');
    saisir('#mail-reglages-url', 'http://webmail.exemple.fr/'); await clic('#mail-reglages-enregistrer', 200);
    verifier(/commence par https:\/\//.test(A.erreurAffichee()) && !(reglage(A.db, 'messagerie') || {}).lot, 'adresse du webmail sans https : refusée, rien n’est écrit', A.erreurAffichee());
    saisir('#mail-reglages-url', 'https://webmail.lycee-essai.example/'); saisir('#mail-lot', '30'); saisir('#mail-nom', 'Zimbra'); await clic('#mail-reglages-enregistrer', D + 300);
    { const m0 = reglage(A.db, 'messagerie') || {};
      verifier(m0.url === 'https://webmail.lycee-essai.example/' && m0.lot === 30 && m0.nom === 'Zimbra' && J('tailleLotMails()') === 30 && A.d.querySelector('#mail-reglages').open && A.d.querySelector('#mail-reglages-url').value === m0.url,
        'journal vide : nom, adresse du webmail et taille des lots enregistrés depuis la page (clé « messagerie »)', JSON.stringify(m0).slice(0, 300)); }
    I('S.droits_ = S.droits; S.droits = { ...(S.droits || PROFILS_DEFAUT.Administrateur), Journal: "Lecture" }; vueModifs()'); await sleep(200);
    verifier(!A.d.querySelector('#mail-reglages'), 'Journal en lecture seule : pas de réglages de la messagerie');
    I('S.droits = S.droits_; delete S.droits_');
    I(`(async () => { await enregistrerMessagerie({ ...MESSAGERIE_DEFAUT }); S.journal = window.__jr; S.mReglages = false; vueModifs(); })()`); await sleep(D + 300);
    if (!J('(S.journal || []).length')) {   // une ligne de journal pour ouvrir la fenêtre
      const id = J('S.eleves.find(estInscrit).id'); I(`(async () => { const e = S.eleves.find(x => x.id === ${id}); await executer(actionsModif(e, [{ col: COL.lv, champ: 'Langue vivante', valeur: 'Italien' }], 'Essai du banc'), 'ok'); })()`); await sleep(D + 600); A.ouvrir('modifs'); await sleep(300);
    }
    I('S.mMail = [S.journal[0].id]; S.mBrouillon = null; S.mReglages = false; vueModifs()'); await sleep(300);
    verifier(A.T('#mail-bnum') === 'Ouvrir dans Mél (Bnum)' && A.T('#mail-bnum-accueil') === 'Ouvrir le Bnum' && /Adresse du Bnum/.test(A.T('#vue')) && /Dans le Bnum, clique sur « Créer » puis « Courriel »/.test(A.T('#vue')) && !A.d.querySelector('#mail-bnum').hidden,
      'fenêtre « Signaler le changement » : mêmes libellés qu’avant sans réglage');
    verifier(!/educagri/.test(A.d.querySelector('[data-mail="a"]').placeholder.replace(J('domaineExemple()'), '')) && A.d.querySelector('[data-mail="a"]').placeholder === J('exempleAdresse("agent.comptable")'), 'champ « À » : exemple au domaine de la personne connectée', A.d.querySelector('[data-mail="a"]').placeholder);
    verifier(!!A.d.querySelector('#mail-reglages') && !!A.d.querySelector('#mail-signature') && A.d.querySelector('#mail-lot').value === '40', 'réglages de la messagerie : nom, signature et taille de lot ont un champ de saisie');
    verifier(!A.d.querySelector('#modale-mail #mail-reglages') && /bloc « Réglages de la messagerie », en haut de la page/.test(A.T('#modale-mail')), 'fenêtre « Signaler le changement » : elle renvoie au bloc de la page, sans le reprendre');
    saisir('#mail-lot', '0'); await clic('#mail-reglages-enregistrer', 200);
    verifier(/entier de 1 à 500/.test(A.erreurAffichee()), 'taille de lot refusée hors bornes', A.erreurAffichee());
    saisir('#mail-lot', '25'); saisir('#mail-nom', 'Webmail <b>essai</b>'); saisir('#mail-signature', 'Le secrétariat\nPoste 12'); await clic('#mail-reglages-enregistrer', D + 300);
    const mg = reglage(A.db, 'messagerie') || {};
    verifier(mg.lot === 25 && mg.nom === 'Webmail <b>essai</b>' && mg.signature === 'Le secrétariat\nPoste 12' && J('tailleLotMails()') === 25 && !('webmail' in mg), 'réglage enregistré dans Parametres_generaux (clé « messagerie »)', JSON.stringify(mg).slice(0, 300));
    verifier(A.T('#mail-bnum') === 'Ouvrir dans Webmail <b>essai</b>' && !A.d.querySelector('#mail-bnum b') && /Adresse de Webmail/.test(A.T('#vue')), 'bouton renommé, nom affiché comme du texte', A.T('#mail-bnum'));
    verifier(/Cordialement,\nLe secrétariat\nPoste 12$/.test(A.d.querySelector('[data-mail="corps"]').value), 'la signature saisie termine le message en cours', A.d.querySelector('[data-mail="corps"]').value.slice(-60));
    A.d.querySelector('#mail-sans-webmail').checked = true; await clic('#mail-reglages-enregistrer', D + 300);
    verifier(J('webmailActif()') === false && A.d.querySelector('#mail-bnum').hidden && A.d.querySelector('#mail-bnum-accueil').hidden && !A.d.querySelector('#mail-mailto').hidden && /Crée un nouveau message dans ta messagerie/.test(A.T('#vue')),
      '« Pas de webmail » : seul « Ouvrir avec ma messagerie » reste proposé');
    // un ancien réglage (sans les nouveaux champs) continue d'être lu
    I(`(async () => { await enregistrerMessagerie({ url: 'https://webmail.exemple.fr/', a: 'ancien@exemple.fr', cc: '', signature: 'Ancienne signature', mode: '' }); })()`); await sleep(D + 300);
    verifier(J('S.messagerie.url') === 'https://webmail.exemple.fr/' && J('signatureMessagerie()') === 'Ancienne signature' && J('tailleLotMails()') === 40 && J('nomWebmail()') === 'Mél (Bnum)' && J('webmailActif()') === true, 'réglage déjà enregistré (ancien format) : toujours lu, le reste aux valeurs de départ');
    I(`(async () => { await enregistrerMessagerie({ ...MESSAGERIE_DEFAUT }); })()`); await sleep(D + 300);
    I('S.mMail = null; S.mBrouillon = null');
  });

  // ===================================================================
  titre('P74 · Aide : chapitre facultatif « Notre établissement »');
  await essai('P74', async () => {
    I('delete ETAB.aide');
    verifier(J('aideEtabVide(aideEtab())') === true, 'sans réglage : chapitre vide');
    I('ETAB.aide = "n’importe quoi"'); const mal1 = J('aideEtab()');
    I('ETAB.aide = { contact: 12, lien: "javascript:alert(1)", questions: [["Q", ""], "x", ["Bonne question", "Bonne réponse"], [3, 4]] }'); const mal2 = J('aideEtab()');
    verifier(mal1.questions.length === 0 && mal2.contact === '' && mal2.lien === '' && mal2.questions.length === 1 && mal2.questions[0][0] === 'Bonne question', 'réglage mal formé : ignoré morceau par morceau, sans erreur', JSON.stringify(mal2));
    verifier(J('lienAideSur("https://docs.exemple.fr/guide?page=2")') === 'https://docs.exemple.fr/guide?page=2' && J('lienAideSur("http://intranet.exemple.fr/")') === 'http://intranet.exemple.fr/' && J('lienAideSur("javascript:alert(1)")') === ''
      && J('lienAideSur("data:text/html,x")') === '' && J('lienAideSur("https://u:p@exemple.fr/")') === '' && J('lienAideSur("//exemple.fr")') === '', 'lien : seulement http ou https, sans identifiants');
    I('delete ETAB.aide');
    // profil sans le droit Administration : le chapitre vide n'apparaît pas
    I('window.__d0 = S.droits; S.droits = { ...(S.droits || {}), Administration: "Lecture" }'); A.ouvrir('aide'); await sleep(300);
    const nbAvant = A.d.querySelectorAll('[data-faq]').length;
    verifier(!A.d.querySelector('[data-faq="etablissement"]'), 'chapitre vide : invisible sans le droit Administration');
    I('S.droits = window.__d0; vueAide()'); await sleep(200);
    verifier(!!A.d.querySelector('[data-faq="etablissement"]') && A.d.querySelectorAll('[data-faq]').length === nbAvant + 1 && A.d.querySelector('.faq-services').lastElementChild.dataset.faq === 'etablissement', 'administration : onglet « Notre établissement » ajouté après les chapitres du widget');
    await clic('[data-faq="etablissement"]', 200);
    verifier(/Ce chapitre est vide/.test(A.T('#vue')) && !!A.d.querySelector('#aide-etab-modifier'), 'chapitre vide : invitation à le remplir');
    await clic('#aide-etab-modifier', 200); await clic('#aide-etab-ajouter', 200); await clic('#aide-etab-ajouter', 200);
    saisir('#aide-etab-contact', 'Le secrétariat <script>window.__xss = 1</script>'); saisir('#aide-etab-lien', 'javascript:alert(1)');
    saisir('[data-aide-q="0"]', 'Où sont rangées les pièces numérisées ?'); saisir('[data-aide-r="0"]', 'Sur le serveur, dossier « Scolarité ».\nDemande au secrétariat. <img src=x onerror="window.__xss = 2">');
    saisir('[data-aide-q="1"]', 'Question sans réponse');
    await clic('#aide-etab-enregistrer', 300);
    verifier(/http:\/\/ ou https:\/\//.test(A.erreurAffichee()) && !(reglage(A.db, 'etablissement') || {}).aide, 'lien « javascript: » refusé, rien n’est enregistré', A.erreurAffichee());
    saisir('#aide-etab-lien', 'https://docs.exemple.fr/widget'); await clic('#aide-etab-enregistrer', 300);
    verifier(/Chaque question a besoin de sa réponse/.test(A.erreurAffichee()), 'question sans réponse : signalée', A.erreurAffichee());
    await clic('[data-aide-retirer="1"]', 200);
    verifier(A.d.querySelector('#aide-etab-contact').value.startsWith('Le secrétariat') && A.d.querySelectorAll('[data-aide-q]').length === 1, '✕ retire la question ; la saisie en cours est gardée');
    await clic('#aide-etab-enregistrer', D + 300);
    const et = reglage(A.db, 'etablissement') || {};
    verifier(et.aide && et.aide.questions.length === 1 && et.aide.lien === 'https://docs.exemple.fr/widget' && typeof et.nom === 'string', 'enregistré avec la fiche de l’établissement, qui garde ses autres champs', JSON.stringify(et).slice(0, 300));
    const v = A.d.querySelector('#vue');
    verifier(/Où sont rangées les pièces numérisées/.test(A.T('#vue')) && /Qui contacter : Le secrétariat <script>/.test(A.T('#vue')) && !v.querySelector('.faq img') && !v.querySelector('.faq script') && A.w.__xss === undefined,
      'chapitre affiché ; le texte saisi reste du texte simple (ni image ni script)');
    const lien = A.d.querySelector('#aide-etab-doc');
    verifier(lien && lien.getAttribute('href') === 'https://docs.exemple.fr/widget' && lien.target === '_blank' && /noopener/.test(lien.rel), 'lien vers la documentation : http(s), ouvert à part');
    saisir('#aide-recherche', 'numerisees'); await sleep(200);
    verifier(/1 réponse/.test(A.T('#vue')) && /Notre établissement/.test(A.T('#vue')), 'la recherche de l’aide trouve aussi les questions de l’établissement', A.T('#vue h2.section'));
    saisir('#aide-recherche', ''); await sleep(200);
    // un autre profil lit le chapitre sans pouvoir le modifier
    I('S.droits = { ...(S.droits || {}), Administration: "Lecture" }; S.aideService = "etablissement"; vueAide()'); await sleep(200);
    verifier(/Où sont rangées les pièces numérisées/.test(A.T('#vue')) && !A.d.querySelector('#aide-etab-modifier'), 'profil sans le droit Administration : il lit le chapitre, sans bouton « Modifier »');
    I('S.droits = window.__d0; S.aideService = "general"; vueAide()'); await sleep(200);
    verifier(/Questions fréquentes/.test(A.T('#vue')) && A.d.querySelectorAll('.faq details').length > 3, 'les chapitres du widget s’affichent comme avant');
  });

  // ===================================================================
  titre('Ensemble');
  const ex = exceptions(A);
  verifier(ex.length === 0, 'aucune exception pendant le banc', ex.map(x => x.msg).join(' | '));
  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
