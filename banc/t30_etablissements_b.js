// Banc « autres établissements », couloir B (docs/PROPOSITIONS.md) : tarifs et pensions (P53, P60, P61, P72), week-ends (P75), colonne « Élève » (P54),
// conseil de discipline (P58, P59, P62), élections (P68), modèles de documents (P73), publipostage (P59, P63).
// Chaque réglage a une valeur de départ qui reproduit le comportement d'avant : le document pilote ne voit aucune différence.
// Aucune donnée réelle : les noms d'essai sont inventés ici.
const { creer, sleep } = require('./banc.js');
const { js, html } = require('./fichiers.js');
const { dbNeutre, SOURCE_NEUTRE } = require('./neutre_db.js');
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 600) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const D = Number(process.env.DELAI) || 600;   // attente après une écriture
const outils = E => { const I = s => E.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`) ?? 'null');
  return { I, J, clic: async (sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); },
    saisir: (el, v, type = 'input') => { if (!el) throw new Error('champ introuvable'); el.value = v; el.dispatchEvent(new E.w.Event(type, { bubbles: true })); } }; };
const essai = async (nom, fn) => { try { await fn(); } catch (e) { verifier(false, `${nom} : le scénario va au bout`, e && e.stack || e); } };

(async () => {
  // A : le document pilote (ses réglages sont déjà dans les tables de paramètres) ; N : un autre établissement, sans aucun réglage
  const A = creer({ js, html }); await A.demarrer(); await sleep(700);
  const { I, J, clic, saisir } = outils(A);
  const N = creer({ js, html, db: dbNeutre(), source: SOURCE_NEUTRE }); await N.demarrer(); await sleep(700);
  const n = outils(N);

  // ===================================================================
  titre('P53 · Tarifs : une classe dont le nom contient un point');
  await essai('P53', async () => {
    A.ouvrir('tarifs'); await sleep(D);
    verifier(I('segK("1re S.T.A.V.")').indexOf('.') < 0 && I('deSegK(segK("1re S.T.A.V."))') === '1re S.T.A.V.', 'le point d’un nom de classe est protégé puis rétabli');
    I('window.__eff = EFFECTIFS.length; EFFECTIFS.push(["1re S.T.A.V.", "1re STAV", 0, 0]); S.ongletTarifs = "bilan"; S.brouillonTarifs = null; vueTarifs()'); await sleep(200);
    const ph = [...A.d.querySelectorAll('[data-k$=".photocopie"]')].find(x => I('deSegK')(x.dataset.k.split('.')[1]) === '1re S.T.A.V.');
    verifier(!!ph && ph.dataset.k.split('.').length === 3, 'case de photocopie : un chemin en trois parties', ph && ph.dataset.k);
    if (ph) saisir(ph, '12,5');
    I('S.ongletTarifs = "remises"; vueTarifs()'); await sleep(200);
    const st = [...A.d.querySelectorAll('[data-k*=".stage."]')].find(x => I('deSegK')(x.dataset.k.split('.')[1]) === '1re S.T.A.V.' && x.dataset.k.endsWith('.1'));
    if (st) saisir(st, '3');
    I('S.ongletTarifs = "tarifs"; vueTarifs()'); await sleep(200);
    const pr = [...A.d.querySelectorAll('[data-k$=".prolongation"]')].find(x => I('deSegK')(x.dataset.k.split('.')[1]) === '1re S.T.A.V.');
    if (pr) { pr.checked = true; pr.dispatchEvent(new A.w.Event('change', { bubbles: true })); }
    const c = J('S.brouillonTarifs.classes["1re S.T.A.V."] || null'), parasites = J('Object.keys(S.brouillonTarifs.classes).filter(k => /^1re S$|^1re S\\b(?!\\.T)/.test(k))');
    verifier(c && c.photocopie === 12.5 && c.stage[1] === 3 && c.prolongation === true && !parasites.length, 'photocopies, semaines de stage et prolongation rangées sous le nom complet de la classe', JSON.stringify({ c, parasites }));
    I('EFFECTIFS.length = window.__eff; S.brouillonTarifs = null; S.tarifsModifies = false; S.ongletTarifs = "remises"; erreur("")');
  });

  // ===================================================================
  titre('Valeurs de départ : le document pilote ne voit aucune différence');
  await essai('départ', async () => {
    const T = J('S.tarifs');
    verifier(T.seuilAvoir === 0.5 && JSON.stringify(T.joursPrelevement) === '[5,10]' && JSON.stringify(T.weekendNuits) === '[5,6]' && !T.weekendClasses.length && !T.weekendRegimes.length,
      'tarifs enregistrés sans ces réglages : seuil 0,50 €, prélèvements le 5 et le 10, nuits du vendredi et du samedi, public d’origine', JSON.stringify([T.seuilAvoir, T.joursPrelevement, T.weekendNuits]));
    verifier(JSON.stringify(J('modesPaiement()')) === JSON.stringify([['P 5', 'Prélevé le 5 du mois'], ['P 10', 'Prélevé le 10 du mois'], ['P ?', 'Prélevé (date à préciser)'], ['F', 'Facturé'], ['', 'À définir']]),
      'modes de paiement : les cinq d’origine, dans le même ordre');
    verifier(I('listeOu(joursPrelevement().map(j => "le " + j))') === 'le 5 ou le 10', 'message de suivi : « le 5 ou le 10 »');
    verifier(J('seuilAvoir()') === 0.5, 'seuil d’avoir lu : 0,50 €');
    verifier(I('tagWE()') === 'BTS' && I('publicWE()') === 'étudiants de BTS' && I('publicWE(S.tarifs, "des")') === 'des étudiants de BTS', 'libellés des week-ends : « étudiants de BTS » tant que les classes post-bac sont des BTS');
    const avant = J('trierEleves(S.eleves.filter(e => estInterne(e) && estBTS(e))).map(e => e.id)'), apres = J('etudiantsWE().map(e => e.id)');
    verifier(JSON.stringify(avant) === JSON.stringify(apres), `public des week-ends inchangé (${apres.length} internes post-bac)`);
    verifier(JSON.stringify(J('nuitsDuWE("2026-09-04")')) === '["2026-09-04","2026-09-05"]' && JSON.stringify(J('nomsNuitsWE()')) === '["vendredi","samedi"]', 'nuits d’un week-end : le vendredi et le samedi');
    verifier(J('S.tarifs.trimestres.map(t => t.nom)').join() === 'T1,T2,T3' && I('premierePeriode()') === 'T1' && /^T1 hors lots/.test(J('pxModeles()')[0][0]), 'trois trimestres T1, T2, T3 ; modèle de l’explorateur « T1 hors lots verrouillés »');
    verifier(JSON.stringify(J('tarifsNeutres().trimestres.map(t => t.nom)')) === '["T1","T2","T3"]', 'tarifs de départ d’un nouvel établissement : toujours trois trimestres');
  });

  // ===================================================================
  titre('P60 · Seuil d’avoir, mentions « BTS », répartition de la bourse');
  await essai('P60', async () => {
    const S_ = v => J(`seuilAvoirSur(${JSON.stringify(v)})`);
    verifier(S_('1,5') === 1.5 && S_(2) === 2 && S_('') === 0.5 && S_('abc') === 0.5 && S_(0) === 0.5 && S_(-3) === 0.5 && S_(null) === 0.5 && S_({ a: 1 }) === 0.5 && S_([2]) === 0.5,
      'seuil : un nombre positif est gardé ; vide, texte, 0, négatif, objet ou liste → 0,50 €');
    verifier(J('fusionTarifs({ seuilAvoir: 3, joursPrelevement: "x", weekendNuits: [9], weekendClasses: { a: 1 }, weekendRegimes: [1, {}, "Interne"] })').seuilAvoir === 3
      && JSON.stringify(J('fusionTarifs({ joursPrelevement: "x", weekendNuits: [9], weekendClasses: { a: 1 }, weekendRegimes: [1, {}, "Interne"] })').joursPrelevement) === '[5,10]'
      && JSON.stringify(J('fusionTarifs({ weekendNuits: [9], weekendClasses: { a: 1 }, weekendRegimes: [1, {}, "Interne"] })').weekendNuits) === '[5,6]'
      && JSON.stringify(J('fusionTarifs({ weekendClasses: { a: 1 }, weekendRegimes: [1, {}, "Interne"] })').weekendClasses) === '[]'
      && JSON.stringify(J('fusionTarifs({ weekendRegimes: [1, {}, "Interne"] })').weekendRegimes) === '["1","Interne"]', 'réglages mal formés relus de Grist : valeurs de départ, sans plantage');
    I('window.__s = S.tarifs.seuilAvoir; S.tarifs.seuilAvoir = 12'); verifier(J('seuilAvoir()') === 12, 'seuil réglé à 12 € : c’est lui qui sert aux propositions d’avoir'); I('S.tarifs.seuilAvoir = window.__s');
    // champ de la page Tarifs
    A.ouvrir('tarifs'); await sleep(D); I('S.ongletTarifs = "tarifs"; S.brouillonTarifs = null; vueTarifs()'); await sleep(200);
    const champ = A.d.querySelector('[data-k="seuilAvoir"]');
    verifier(!!champ && champ.value === '0,5', 'page Tarifs : champ « Écart à partir duquel un avoir est proposé », 0,5 au départ', champ && champ.value);
    if (champ) { saisir(champ, '2'); verifier(J('S.brouillonTarifs.seuilAvoir') === 2, 'saisie « 2 » retenue dans le brouillon'); }
    I('S.brouillonTarifs = null; S.tarifsModifies = false; vueTarifs()'); await sleep(100);
    // libellés : post-bac quand une classe post-bac n'est pas un BTS ; rien quand les classes sont choisies
    I('window.__eff = EFFECTIFS.length; window.__rc = REF_CLASSES.get("Licence pro essai"); REF_CLASSES.set("Licence pro essai", { nom: "Licence pro essai", court: "LP", postbac: true }); EFFECTIFS.push(["Licence pro essai", "LP", 0, 0])');
    verifier(I('tagWE()') === 'post-bac' && I('publicWE()') === 'étudiants post-bac', 'une classe post-bac qui n’est pas un BTS : « étudiants post-bac »');
    I('EFFECTIFS.length = window.__eff; REF_CLASSES.delete("Licence pro essai")');
    verifier(I('tagWE({ weekendClasses: ["x"] })') === '' && I('publicWE({ weekendClasses: ["x"] })') === 'élèves concernés', 'classes choisies dans Tarifs : « élèves concernés »');
    // (relecture) régimes seuls choisis, ou aucune classe post-bac : plus de « BTS » à tort
    verifier(I('tagWE({ weekendRegimes: ["Demi-pensionnaire"] })') === '' && I('publicWE({ weekendRegimes: ["Demi-pensionnaire"] })') === 'élèves concernés' && I('motEleveWE({ weekendRegimes: ["Demi-pensionnaire"] })') === 'élève',
      'régimes seuls choisis dans Tarifs : « élèves concernés », ni « BTS » ni « internes »');
    verifier(n.I('EFFECTIFS.map(c => c[0]).filter(estPostBac).length') === 0 ? n.I('tagWE()') === 'post-bac' && n.I('publicWE(S.tarifs, "des")') === 'des étudiants post-bac'
      : I('(() => { const g = EFFECTIFS.splice(0); try { return tagWE(); } finally { EFFECTIFS.push(...g); } })()') === 'post-bac', 'établissement sans classe post-bac : « étudiants post-bac », pas « BTS »');
    verifier(I('tagWE()') === 'BTS' && I('LIB_TABLE[T_WE]') === 'week-ends BTS', 'document pilote : toujours « BTS »');
    // bilan : la bourse est dite répartie en autant de parts que de périodes
    A.ouvrir('pension'); await sleep(D + 400); I('S.pVue = "stats"; S.psOnglet = "bilan"; vuePension()'); await sleep(D);
    verifier(/réparties par tiers \(indicatif : versement en 3 tiers\)/.test(A.T('#vue')) && /Nuitées de week-end intégrées \(BTS\)/.test(A.T('#vue')), 'bilan à trois trimestres : texte d’origine (« par tiers », « BTS »)', A.T('#vue').slice(0, 200));
    I('window.__t3 = S.tarifs.trimestres.pop(); vuePension()'); await sleep(D);
    verifier(/réparties en 2 parts égales \(indicatif : une part par période, 2 périodes\)/.test(A.T('#vue')), 'bilan à deux périodes : « réparties en 2 parts égales »', (A.T('#vue').match(/Bourses annuelles déclarées[^.]{0,120}/) || [''])[0]);
    I('S.tarifs.trimestres.push(window.__t3); S.pVue = null; vuePension()'); await sleep(200);
  });

  // ===================================================================
  titre('P61 · Jours de prélèvement réglables');
  await essai('P61', async () => {
    const C = (mode, ech) => I(`codeMode({ mode: ${JSON.stringify(mode)}, echeances: ${JSON.stringify(ech)} })`);
    verifier(C('Prélevé', 'P 5') === 'P 5' && C('Prélevé', 'P5') === 'P 5' && C('Prélevé', 'P 10') === 'P 10' && C('Prélevé', 'P10') === 'P 10' && C('Prélevé', 'P 7') === 'P ?' && C('Prélevé', '') === 'P ?'
      && C('Facturé', 'P 5') === 'F' && C('À définir', '') === '', 'codes déjà saisis « P 5 », « P5 », « P 10 », « P10 » reconnus ; autre jour : date à préciser');
    verifier(I('libMode("P 5")') === 'Prélevé le 5 du mois' && I('libMode("P 10")') === 'Prélevé le 10 du mois' && I('libMode("P ?")') === 'Prélevé (date à préciser)' && I('libMode("F")') === 'Facturé' && I('libMode("")') === 'À définir' && I('libMode("zz")') === 'À définir',
      'libellés des modes : ceux d’origine');
    const L = v => JSON.stringify(J(`joursPrelevementSurs(${JSON.stringify(v)})`));
    verifier(L([1, 15]) === '[1,15]' && L('20, 5 et 5') === '[5,20]' && L([0, 32, 'x', 2.5]) === '[5,10]' && L(null) === '[5,10]' && L({}) === '[5,10]' && L([]) === '[5,10]', 'liste relue : jours de 1 à 31, sans doublon, triés ; sinon le 5 et le 10');
    I('window.__j = S.tarifs.joursPrelevement; S.tarifs.joursPrelevement = [1, 15]');
    verifier(JSON.stringify(J('modesPaiement().map(m => m[0])')) === '["P 1","P 15","P ?","F",""]' && J('modesPaiement()')[1][1] === 'Prélevé le 15 du mois', 'jours réglés au 1 et au 15 : modes « Prélevé le 1 », « Prélevé le 15 »');
    verifier(C('Prélevé', 'P 15') === 'P 15' && C('Prélevé', 'P 5') === 'P ?' && I('libMode("P 5")') === 'Prélevé le 5 du mois', 'un « P 5 » déjà saisi : à préciser dans la liste, mais son libellé reste lisible (lots verrouillés, avoirs)');
    verifier(I('listeOu(joursPrelevement().map(j => "le " + j))') === 'le 1 ou le 15' && I('listeOu(["le 1", "le 10", "le 20"])') === 'le 1, le 10 ou le 20', 'message de suivi tiré de la liste');
    A.ouvrir('pension'); await sleep(D + 300);
    const sel = A.d.querySelector('select.select-mode'), filtre = A.d.querySelector('#p-modef');
    verifier((!sel || [...sel.options].some(o => o.value === 'P 15')) && filtre && [...filtre.options].some(o => o.value === 'P 15') && ![...filtre.options].some(o => o.value === 'P 5'), 'page Pensions : listes des modes tirées du réglage');
    I('S.tarifs.joursPrelevement = window.__j');
    A.ouvrir('tarifs'); await sleep(D); I('S.ongletTarifs = "tarifs"; S.brouillonTarifs = null; vueTarifs()'); await sleep(200);
    const champ = A.d.querySelector('#tar-jours');
    verifier(!!champ && champ.value === '5, 10', 'page Tarifs : champ « Jours de prélèvement », « 5, 10 » au départ', champ && champ.value);
    saisir(champ, '1, 15, 28'); verifier(JSON.stringify(J('S.brouillonTarifs.joursPrelevement')) === '[1,15,28]' && !champ.getAttribute('aria-invalid'), 'saisie « 1, 15, 28 » retenue');
    saisir(champ, '5, 45'); verifier(champ.getAttribute('aria-invalid') === 'true' && JSON.stringify(J('S.brouillonTarifs.joursPrelevement')) === '[1,15,28]' && /Jours de prélèvement/.test(A.erreurAffichee()), 'saisie « 5, 45 » refusée : case en rouge, rien n’est retenu');
    I('S.brouillonTarifs = null; S.tarifsModifies = false; erreur(""); vueTarifs()'); await sleep(100);
  });

  // ===================================================================
  titre('P72 · Périodes de facturation : renommer, ajouter, retirer');
  await essai('P72', async () => {
    // (relecture) la tuile Pensions de l'accueil cite les périodes de l'établissement
    const tuilePension = async () => { A.ouvrir('menu'); await sleep(300); const p = [...A.d.querySelectorAll('[data-espace]')].find(b => /Pensions/.test(b.title)); if (p) { p.click(); await sleep(300); }
      return ([...A.d.querySelectorAll('.tuile span')].map(s => s.textContent).find(t => /^Calcul /.test(t)) || ''); };
    const tu0 = await tuilePension();
    I('window.__tt = S.tarifs; S.tarifs = { ...S.tarifs, trimestres: [{ ...S.tarifs.trimestres[0], nom: "Semestre <1>" }, { ...S.tarifs.trimestres[1], nom: "Semestre 2" }] }'); const tu1 = await tuilePension();
    I('S.tarifs = { ...window.__tt, trimestres: [1, 2, 3, 4, 5, 6].map(k => ({ ...window.__tt.trimestres[0], nom: "P" + k })) }'); const tu2 = await tuilePension();
    I('S.tarifs = { ...window.__tt, trimestres: "faux" }'); const tu3 = await tuilePension();
    I('S.tarifs = window.__tt');
    verifier(/^Calcul T1, T2, T3 et estimation annuelle par élève/.test(tu0) && /^Calcul Semestre <1>, Semestre 2 et estimation/.test(tu1) && /^Calcul par période et estimation/.test(tu2) && /^Calcul par période et estimation/.test(tu3),
      'tuile Pensions : « T1, T2, T3 » au départ, les noms des périodes réglées ensuite, « par période » au-delà de quatre ou si le réglage est illisible', [tu0, tu1, tu2, tu3].map(t => t.slice(0, 40)).join(' | '));
    A.ouvrir('tarifs'); await sleep(D); I('S.ongletTarifs = "tarifs"; S.brouillonTarifs = null; S.tarifsModifies = false; vueTarifs()'); await sleep(300);
    const noms = () => [...A.d.querySelectorAll('[data-tri-nom]')];
    verifier(noms().length === 3 && noms().map(x => x.value).join() === 'T1,T2,T3' && !!A.d.querySelector('#tri-ajouter') && A.d.querySelectorAll('[data-tri-suppr]').length === 3, 'rubrique Trimestres : nom modifiable, « Ajouter une période », « Retirer »');
    // un module coché sur T1 et T3, des semaines de stage sur trois trimestres
    I('S.brouillonTarifs.modules.push({ id: "essai", nom: "Essai", montant: 10, trimestres: [0, 2], classes: [], regimes: [] }); S.brouillonTarifs.classes["Classe essai"] = { stage: [1, 2, 3], photocopie: 0 }');
    await clic('#tri-ajouter', 200);
    verifier(noms().length === 4 && noms()[3].value === 'T4' && J('S.brouillonTarifs.classes["Classe essai"].stage').length === 4, 'période ajoutée : « T4 », à la suite de la dernière ; les semaines de stage suivent');
    saisir(A.d.querySelector('[data-tri-nom="3"]'), 'Été');
    verifier(J('S.brouillonTarifs.trimestres[3].nom') === 'Été', 'période renommée « Été »');
    I('S.ongletTarifs = "remises"; vueTarifs()'); await sleep(200);
    verifier(A.d.querySelectorAll('[data-k^="classes."][data-k$=".stage.3"]').length > 0 && /Été/.test(A.T('#vue thead')), 'remises de stage : une colonne pour la quatrième période');
    I('S.ongletTarifs = "tarifs"; vueTarifs()'); await sleep(200);
    await clic('[data-tri-suppr="1"]', 200);
    verifier(noms().map(x => x.value).join() === 'T1,T3,Été' && JSON.stringify(J('S.brouillonTarifs.modules.find(m => m.id === "essai").trimestres')) === '[0,1]'
      && JSON.stringify(J('S.brouillonTarifs.classes["Classe essai"].stage')) === '[1,3,0]', 'période du milieu retirée : les modules et les semaines de stage suivent leur période', JSON.stringify(J('S.brouillonTarifs.modules.find(m => m.id === "essai").trimestres')));
    // noms vides ou en double refusés à l'enregistrement
    saisir(A.d.querySelector('[data-tri-nom="2"]'), 'T1'); await clic('#tar-enregistrer', D);
    verifier(/Deux périodes s’appellent « T1 »/.test(A.erreurAffichee()) && J('S.tarifs.trimestres.length') === 3, 'deux périodes du même nom : enregistrement refusé', A.erreurAffichee());
    saisir(A.d.querySelector('[data-tri-nom="2"]'), ''); await clic('#tar-enregistrer', D);
    verifier(/besoin d’un nom/.test(A.erreurAffichee()), 'période sans nom : enregistrement refusé', A.erreurAffichee());
    I('S.brouillonTarifs = null; S.tarifsModifies = false; erreur(""); vueTarifs()'); await sleep(200);
    // une période qui porte un lot verrouillé garde son nom
    I(`assurerTableVerrous().then(() => appliquerActions([['AddRecord', T_VER, null, { Cle: 'T1|np', Periode: 'T1', Lot: 'np', Donnees: '[]', Nb: '0', Total: '0' }]])).then(() => chargerVerrous()).then(() => vueTarifs())`); await sleep(D + 400);
    verifier(I('periodeUtilisee("T1")') === true && I('periodeUtilisee("T2")') === false && noms()[0].readOnly && A.d.querySelector('[data-tri-suppr="0"]').disabled && !noms()[1].readOnly && !A.d.querySelector('[data-tri-suppr="1"]').disabled,
      'T1 a un lot verrouillé : nom en lecture seule, retrait impossible ; T2 reste libre');
    I('S.brouillonTarifs.trimestres[0].nom = "Premier"; S.tarifsModifies = true; enregistrerTarifs()'); await sleep(D + 300);
    verifier(/« T1 » a déjà un lot verrouillé/.test(A.erreurAffichee()) && J('S.tarifs.trimestres[0].nom') === 'T1', 'renommage forcé de T1 : refusé à l’enregistrement, le lot verrouillé reste attaché à sa période', A.erreurAffichee());
    I('S.brouillonTarifs = null; S.tarifsModifies = false; erreur(""); vueTarifs()'); await sleep(200);
    // renommer et ajouter pour de bon, puis revenir
    saisir(A.d.querySelector('[data-tri-nom="2"]'), 'Printemps'); await clic('#tri-ajouter', 200);
    saisir(A.d.querySelector('[data-k="trimestres.3.debut"]'), '01/07/2027'); saisir(A.d.querySelector('[data-k="trimestres.3.fin"]'), '09/07/2027');
    await clic('#tar-enregistrer', D + 500);
    verifier(J('S.tarifs.trimestres.map(t => t.nom)').join() === 'T1,T2,Printemps,T4' && !A.erreurAffichee(), 'enregistré : T1, T2, Printemps, T4', A.erreurAffichee() || J('S.tarifs.trimestres.map(t => t.nom)').join());
    verifier(J('S.eleves.filter(estInscrit).slice(0, 30).map(e => calculPension(e).lignes.length)').every(x => x === 4) && I('listeOu(S.tarifs.trimestres.map(t => t.nom))') === 'T1, T2, Printemps ou T4', 'le calcul des pensions suit : quatre lignes par élève');
    I('S.ongletTarifs = "tarifs"; vueTarifs()'); await sleep(200);
    saisir(A.d.querySelector('[data-tri-nom="2"]'), 'T3'); await clic('[data-tri-suppr="3"]', 200); await clic('#tar-enregistrer', D + 500);
    verifier(J('S.tarifs.trimestres.map(t => t.nom)').join() === 'T1,T2,T3', 'retour à T1, T2, T3', A.erreurAffichee());
    I(`appliquerActions([['RemoveRecord', T_VER, S.verrous.find(v => v.Cle === 'T1|np').id]]).then(() => chargerVerrous())`); await sleep(D);
  });

  // ===================================================================
  titre('P75 · Week-ends : public et nuits facturées réglables');
  await essai('P75', async () => {
    A.ouvrir('cahiers'); await sleep(D + 300);
    verifier(/Présences du week-end \(étudiants de BTS\)/.test(A.T('#vue')) && /Cocher les nuits du vendredi et du samedi, puis/.test(A.T('#vue')), 'tuile des cahiers : texte d’origine');
    I('S.cahier = "weekends"; vueCahiers()'); await sleep(300);
    const th = () => [...A.d.querySelectorAll('table.cahier thead th')].map(x => x.textContent.trim());
    verifier(th().length === 8 && /^Vendredi/.test(th()[4]) && /^Samedi/.test(th()[5]) && /Seules les nuits du vendredi et du samedi sont facturées/.test(A.T('.intro')) && /^Étudiant$/.test(th()[0]),
      'page des week-ends : colonnes Vendredi et Samedi, phrase d’origine', th().join(' | '));
    const nb = J('etudiantsWE().length');
    // trois nuits, et un public choisi : une classe qui n'est pas post-bac, tous régimes facturés
    const autre = J('EFFECTIFS.map(c => c[0]).find(c => !estPostBac(c) && S.eleves.some(e => estInscrit(e) && e[COL.classe] === c))');
    I(`window.__we = [S.tarifs.weekendNuits, S.tarifs.weekendClasses, S.tarifs.weekendRegimes]; S.tarifs.weekendNuits = [5, 6, 0]; S.tarifs.weekendClasses = [${JSON.stringify(autre)}]; S.tarifs.weekendRegimes = regimesTarif(); vueCahiers()`); await sleep(300);
    const attendus = J(`S.eleves.filter(e => estInscrit(e) && e[COL.classe] === ${JSON.stringify(autre)} && regimesTarif().includes(e[COL.regime])).length`);
    verifier(th().length === 9 && /^Dimanche/.test(th()[6]) && /^Élève$/.test(th()[0]) && /du vendredi, du samedi et du dimanche/.test(A.T('.intro')) && /élèves concernés/.test(A.T('h1')),
      'vendredi, samedi et dimanche réglés : trois colonnes de nuits, libellés neutres', th().join(' | '));
    verifier(J('etudiantsWE().length') === attendus && attendus > 0 && J(`etudiantsWE().every(e => e[COL.classe] === ${JSON.stringify(autre)})`), `public réglé : les ${attendus} élèves de la classe choisie, dans les régimes choisis (au lieu de ${nb})`);
    verifier(JSON.stringify(J('nuitsDuWE("2026-09-04")')) === '["2026-09-04","2026-09-05","2026-09-06"]', 'nuits du week-end du 4 septembre 2026 : 4, 5 et 6');
    // « à l'année » : les trois nuits de chaque week-end, hors vacances ; une nuit cochée un autre jour reste comptée
    const ex = J('etudiantsWE()[0].id');
    I(`window.__w0 = S.we.get(String(S.eleves.find(e => e.id === ${ex})[COL.dossier])); S.we.set(String(S.eleves.find(e => e.id === ${ex})[COL.dossier]), { nuits: new Set(), annee: true, integre: new Set() })`);
    const n3 = J(`nuitsEleve(S.eleves.find(e => e.id === ${ex})).length`);
    I('S.tarifs.weekendNuits = [5, 6]'); const n2 = J(`nuitsEleve(S.eleves.find(e => e.id === ${ex})).length`);
    verifier(n2 > 0 && n3 > n2 && n3 <= Math.ceil(n2 * 1.5) + 2, `élève « à l’année » : ${n2} nuits avec deux nuits par week-end, ${n3} avec trois`);
    I(`S.we.set(String(S.eleves.find(e => e.id === ${ex})[COL.dossier]), { nuits: new Set(["2026-09-06"]), annee: false, integre: new Set() })`);
    verifier(JSON.stringify(J(`nuitsEleve(S.eleves.find(e => e.id === ${ex}))`)) === '["2026-09-06"]', 'une nuit déjà cochée un dimanche reste comptée quand le dimanche n’est plus facturé');
    I(`if (window.__w0) S.we.set(String(S.eleves.find(e => e.id === ${ex})[COL.dossier]), window.__w0); else S.we.delete(String(S.eleves.find(e => e.id === ${ex})[COL.dossier]))`);
    I('[S.tarifs.weekendNuits, S.tarifs.weekendClasses, S.tarifs.weekendRegimes] = window.__we; S.cahier = null');
    verifier(J('etudiantsWE().length') === nb, 'réglage retiré : retour au public d’origine');
    // page Tarifs : cases des nuits et du public
    A.ouvrir('tarifs'); await sleep(D); I('S.ongletTarifs = "tarifs"; S.brouillonTarifs = null; vueTarifs()'); await sleep(200);
    verifier(/Week-ends des étudiants de BTS/.test(A.T('#vue')) && /Prix d’une nuitée \(vendredi ou samedi soir\)/.test(A.T('#vue')) && /Week-end complet : 2 nuitées\./.test(A.T('#vue')), 'page Tarifs : rubrique des week-ends au texte d’origine');
    const dim = A.d.querySelector('[data-we-nuit-j="0"]'); dim.checked = true; dim.dispatchEvent(new A.w.Event('change', { bubbles: true }));
    const cl = A.d.querySelector('[data-we-liste="weekendClasses"]'); cl.checked = true; cl.dispatchEvent(new A.w.Event('change', { bubbles: true }));
    verifier(JSON.stringify(J('S.brouillonTarifs.weekendNuits')) === '[5,6,0]' && J('S.brouillonTarifs.weekendClasses').length === 1 && /3 nuitées/.test(A.T('#we-nuits-nb')) && A.T('#we-nuits-lib') === 'vendredi, samedi ou dimanche',
      'cocher « dimanche » et une classe : retenu dans le brouillon, texte mis à jour', A.T('#we-nuits-lib'));
    [...A.d.querySelectorAll('[data-we-nuit-j]')].forEach(x => { x.checked = false; }); dim.dispatchEvent(new A.w.Event('change', { bubbles: true }));
    verifier(JSON.stringify(J('S.brouillonTarifs.weekendNuits')) === '[5,6]', 'aucune nuit cochée : vendredi et samedi');
    I('S.brouillonTarifs = null; S.tarifsModifies = false; S.ongletTarifs = "remises"; vueTarifs()'); await sleep(100);
  });

  // ===================================================================
  titre('P54 · Colonne « Élève » calculée d’après la correspondance des colonnes');
  await essai('P54', async () => {
    verifier(I('formuleEleve()') === I('FORMULE_ELEVE') && /Demarche_143979_champs\.lookupOne\(dossier_number=\$Dossier\)/.test(I('formuleEleve()')) && /r\.nom_de_famille_de_l_eleve/.test(I('formuleEleve()')),
      'formulaire du document pilote : la formule d’origine, à l’identique');
    verifier(/Demarche_150389_champs\.lookupOne/.test(n.I('formuleEleve()')), 'autre démarche : la formule cite sa table');
    n.I(`window.__cs = S.colonnesSource; S.colonnesSource = S.colonnesSource.map(c => c.cle === 'nom' ? { ...c, reel: 'nom_usage' } : c.cle === 'prenom' ? { ...c, reel: 'prenom_usuel' } : c.cle === 'dossier' ? { ...c, reel: 'numero_dossier' } : c)`);
    const f = n.I('formuleEleve()');
    verifier(/lookupOne\(numero_dossier=\$Dossier\)/.test(f) && /r\.nom_usage or ""/.test(f) && /r\.prenom_usuel or ""/.test(f) && !/nom_de_famille_de_l_eleve|prenom_de_l_eleve|dossier_number/.test(f), 'nom, prénom et numéro de dossier reliés à d’autres colonnes : la formule les cite', f);
    // tables déjà créées : la formule se réécrit à la demande
    await n.I('assurerTablesPension()'); await sleep(D);
    n.I('window.__r = null; recalculerColonnesEleve().then(r => { window.__r = r; })'); await sleep(D + 300);
    const r = n.J('window.__r');
    verifier(r && r.faites.includes('Pension_ajustements') && !r.refus && /r\.nom_usage/.test(((N.formules.Pension_ajustements || {}).Eleve || {}).formula || ''), 'recalculerColonnesEleve : la colonne « Élève » des tables existantes reprend la nouvelle formule', JSON.stringify(r));
    n.I(`S.colonnesSource = S.colonnesSource.map(c => c.cle === 'nom' ? { ...c, reel: 'x") or __import__("os' } : c.cle === 'prenom' ? { ...c, reel: null } : c)`);
    verifier(/r\.nom_de_famille_de_l_eleve/.test(n.I('formuleEleve()')) && /r\.prenom_de_l_eleve/.test(n.I('formuleEleve()')) && !/import/.test(n.I('formuleEleve()')), 'nom de colonne qui n’est pas un identifiant Grist, ou absent : le nom d’origine reste');
    n.I('S.colonnesSource = window.__cs');
  });

  // ===================================================================
  titre('P58 · Voies de recours');
  await essai('P58', async () => {
    A.ouvrir('discipline'); await sleep(D + 300);
    verifier(J('S.disc.recoursAncien') === true && /Occitanie/.test(J('recoursEffectif()')[0]) && /31000 TOULOUSE/.test(J('recoursEffectif()')[1]) && I('recoursIncomplet()') === false,
      'document pilote (paramètres enregistrés avant ce réglage) : le texte d’origine, notification possible');
    N.ouvrir('discipline'); await sleep(D + 300);
    verifier(n.J('S.disc.recoursAncien') === false && !/Occitanie|TOULOUSE/.test(n.J('recoursEffectif()').join(' ')) && n.I('recoursIncomplet()') === true, 'autre établissement : texte neutre, autorité de recours à compléter');
    // notification bloquée tant que l'autorité n'est pas saisie
    const e0 = n.J('S.eleves.find(estInscrit)[COL.dossier]');
    n.I(`window.__c = { dossier: ${JSON.stringify(String(e0))}, date: '2026-12-10', decision: { sanction: 'Sanction d’essai' } }; pdfNotifications(window.__c, [{ type: 'famille', nom: 'M. ESSAI', adresse: '1 rue de l’Essai', civ: 'M.' }], 'Essai')`); await sleep(D + 800);
    verifier(/Complète d’abord les voies de recours/.test(N.erreurAffichee()) && !N.fichiers.some(f => f.type === 'pdf' && /Essai/.test(f.nom)), 'notification refusée, avec la marche à suivre', N.erreurAffichee());
    n.I('erreur(""); S.discOnglet = "parametres"; S.discConseil = null; vueDiscipline()'); await sleep(D);
    const zone = N.d.querySelector('[data-dp-liste="recours"]');
    verifier(!!zone && /à compléter\]/.test(zone.value) && !!N.d.querySelector('#dp-recours-incomplet'), 'page Paramètres : texte à compléter, avec un avertissement');
    n.saisir(zone, 'Recours d’essai auprès de la DRAAF de la région Essai, 1 rue de l’Essai, 00000 ESSAI, dans un délai de huit jours.'); await n.clic('#dp-enregistrer', D + 500);
    const sauve = JSON.parse(N.db.Parametres_secretariat.Valeur[N.db.Parametres_secretariat.Cle.indexOf('discipline')]);
    verifier(n.I('recoursIncomplet()') === false && sauve.recoursRegle === true && sauve.recours.length === 1 && /région Essai/.test(n.J('recoursEffectif()')[0]) && !N.d.querySelector('#dp-recours-incomplet'), 'texte saisi et enregistré : la notification redevient possible', JSON.stringify(sauve.recours));
    n.I(`pdfNotifications(window.__c, [{ type: 'famille', nom: 'M. ESSAI', adresse: '1 rue de l’Essai', civ: 'M.' }], 'Essai recours')`); await sleep(D + 2500);
    verifier(N.fichiers.some(f => f.type === 'pdf' && /Essai_recours/.test(f.nom) && f.pages === 2) && !N.erreurAffichee(), 'notification éditée : recto et verso', N.erreurAffichee() || N.fichiers.map(f => f.nom).join(', '));
    // document pilote : enregistrer les paramètres écrit le texte d'origine, sans rien changer à l'affichage
    I('S.discOnglet = "parametres"; S.discConseil = null; vueDiscipline()'); await sleep(D);
    verifier(/Occitanie/.test(A.d.querySelector('[data-dp-liste="recours"]').value) && !A.d.querySelector('#dp-recours-incomplet'), 'document pilote, page Paramètres : le texte d’origine, sans avertissement');
    await clic('#dp-enregistrer', D + 500);
    const sp = JSON.parse(A.db.Parametres_secretariat.Valeur[A.db.Parametres_secretariat.Cle.indexOf('discipline')]);
    verifier(sp.recoursRegle === true && /Occitanie/.test(sp.recours[0]) && I('recoursIncomplet()') === false && /Occitanie/.test(J('recoursEffectif()')[0]), 'après enregistrement : le même texte, désormais rangé dans les paramètres');
    // réglage mal formé
    I('window.__p = S.disc.param.recours; S.disc.param.recours = []; S.disc.recoursAncien = false'); verifier(I('recoursIncomplet()') === true, 'voies de recours vidées dans un document récent : à compléter, jamais un texte d’une autre région');
    I('S.disc.param.recours = window.__p');
  });

  // ===================================================================
  titre('P59 · Un seul signataire par défaut');
  await essai('P59', async () => {
    A.ouvrir('publipostage'); await sleep(D + 600); N.ouvrir('publipostage'); await sleep(D + 600);
    const C0 = E => E.J('courriersPublipostage().map(c => ({ cle: c.cle, f: c.d.signataireFonction, n: c.d.signataireNom, corps: String(c.d.corps || "").slice(0, 60) }))');
    verifier(n.J('signataireCommun()').fonction === '' && C0(n).filter(c => /certificat|attestation|familles/.test(c.cle)).every(c => c.f === 'Le Proviseur')
      && /^Le chef d’établissement soussigné certifie/.test(C0(n)[0].corps) && n.J('signataireParam()').fonction === 'Le chef d’établissement', 'sans signataire commun : « Le Proviseur », « Le chef d’établissement », comme avant', JSON.stringify(C0(n).slice(0, 2)));
    const pilote = J('S.disc.param.signataireFonction');
    verifier(J('S.disc.signatairePropre').fonction === !!String(pilote).trim() && J('signataireParam()').fonction === pilote, 'document pilote : le conseil de discipline garde le signataire qu’il a enregistré');
    // signataire saisi dans les Réglages communs
    N.ouvrir('modeles'); await sleep(D + 300); n.I('S.modOnglet = "commun"; vueModeles()'); await sleep(D + 300);
    const cf = N.d.querySelector('[data-modc="signataireFonction"]'), cn = N.d.querySelector('[data-modc="signataireNom"]');
    verifier(!!cf && !!cn && cf.value === '' && cn.value === '', 'Réglages communs : rubrique « Signataire des courriers », vide au départ');
    n.saisir(cf, 'La Directrice'); n.saisir(cn, 'Mme ESSAI Dominique'); await n.clic('#modc-enregistrer', D + 500);
    verifier(n.J('signataireCommun()').fonction === 'La Directrice' && n.J('modeleBrut("_commun")').signataireNom === 'Mme ESSAI Dominique', 'signataire enregistré dans les Réglages communs');
    const C1 = C0(n);
    verifier(C1.filter(c => /certificat|attestation|familles/.test(c.cle)).every(c => c.f === 'La Directrice' && c.n === 'Mme ESSAI Dominique') && /^La Directrice soussignée certifie/.test(C1[0].corps) && /^La Directrice soussignée atteste/.test(C1[1].corps),
      'publipostage : courriers d’origine signés par elle, certificat et attestation compris (fonction au féminin : « soussignée »)', JSON.stringify(C1.slice(0, 2)));
    // (relecture) accord de « soussigné » avec la fonction saisie
    { const acc = f => n.J(`(() => { const g = S.modeles.get('_commun'); try { S.modeles.set('_commun', { ...g, d: { ...g.d, signataireFonction: ${JSON.stringify(f)} } }); return courrierOrigine({ corps: 'Le chef d’établissement soussigné certifie' }).corps; } finally { S.modeles.set('_commun', g); } })()`);
      verifier(acc('Le Directeur') === 'Le Directeur soussigné certifie' && acc('La Proviseure') === 'La Proviseure soussignée certifie' && acc('Mme la Directrice') === 'Mme la Directrice soussignée certifie'
        && acc('Madame la Proviseure') === 'Madame la Proviseure soussignée certifie' && acc('Laurent, directeur') === 'Laurent, directeur soussigné certifie' && acc('') === 'Le chef d’établissement soussigné certifie',
        '« soussigné » au masculin, « soussignée » pour « La… », « Mme… », « Madame… » ; sans fonction : texte d’origine', [acc('Le Directeur'), acc('La Proviseure'), acc('Laurent, directeur')].join(' | ')); }
    verifier(n.J('signataireParam()').fonction === 'La Directrice' && n.J('signataireParam()').nom === 'Mme ESSAI Dominique' && n.J('signataire({})').fonction === 'La Directrice', 'conseil de discipline (sans signataire propre) : le même');
    N.ouvrir('discipline'); await sleep(D); n.I('S.discOnglet = "parametres"; S.discConseil = null; vueDiscipline()'); await sleep(D);
    verifier(N.d.querySelector('[data-dp="signataireFonction"]').value === 'La Directrice' && /repris des Réglages communs/.test(N.T('#vue')), 'paramètres du conseil : signataire affiché, « repris des Réglages communs »');
    await n.clic('#dp-enregistrer', D + 500);
    const sv = JSON.parse(N.db.Parametres_secretariat.Valeur[N.db.Parametres_secretariat.Cle.indexOf('discipline')]);
    verifier(!('signataireFonction' in sv) && !('signataireNom' in sv) && n.J('signataireParam()').fonction === 'La Directrice', 'enregistrer sans y toucher : pas de copie, le conseil continue de suivre les Réglages communs');
    n.I('vueDiscipline()'); await sleep(D); n.saisir(N.d.querySelector('[data-dp="signataireFonction"]'), 'Le Président'); await n.clic('#dp-enregistrer', D + 500);
    verifier(n.J('signataireParam()').fonction === 'Le Président' && n.J('signataireParam()').nom === 'Mme ESSAI Dominique' && n.J('S.disc.signatairePropre').fonction === true, 'fonction modifiée pour le conseil : elle lui devient propre, le nom suit encore les Réglages communs');
    // un courrier déjà réglé garde son signataire ; signataire vidé : retour aux valeurs de départ
    n.I(`window.__ok = null; enregistrerModele('courrier:certificat-scolarite', { signataireFonction: 'Le Proviseur adjoint', corps: 'Texte propre.' }, 'Certificat').then(() => { window.__ok = 1; })`); await sleep(D + 300);
    const cert = C0(n)[0];
    verifier(cert.f === 'Le Proviseur adjoint' && cert.corps === 'Texte propre.', 'courrier déjà réglé : son signataire et son texte restent');
    n.I(`supprimerModele('courrier:certificat-scolarite').then(() => enregistrerModele('_commun', {}, 'Réglages communs'))`); await sleep(D + 500);
    verifier(C0(n)[0].f === 'Le Proviseur' && /^Le chef d’établissement soussigné/.test(C0(n)[0].corps), 'signataire commun vidé : valeurs de départ');
    n.I(`enregistrerModele('_commun', { signataireFonction: { a: 1 }, signataireNom: 12 }, 'Réglages communs')`); await sleep(D + 300);
    verifier(n.J('signataireCommun()').fonction === '' && n.J('signataireCommun()').nom === '' && C0(n)[0].f === 'Le Proviseur', 'signataire mal formé dans la table : ignoré');
  });

  // ===================================================================
  titre('P62 · Mention d’effacement de la lettre à la famille');
  await essai('P62', async () => {
    const DEF = I('EFFACEMENT_DEFAUT');
    const attendu = DEF.replace(/votre dossier administratif/g, 'son dossier administratif').replace('versée à son dossier', 'versée au dossier administratif de votre enfant').replace('administratif de votre enfant administratif', 'administratif de votre enfant');
    verifier(I('mentionFamille({})') === attendu && I('mentionFamille(undefined)') === attendu && /versée au dossier administratif de votre enfant\./.test(attendu) && /effacée de son dossier administratif/.test(attendu), 'sans saisie : la mention de l’élève tournée d’office, comme avant', I('mentionFamille({})'));
    verifier(I('mentionFamille({ effacement: "Mention adaptée par le lycée." })') === 'Mention adaptée par le lycée.', 'mention de l’élève adaptée, sans mention propre à la famille : reprise telle quelle');
    verifier(I('mentionFamille({ effacement: "Texte élève.", effacementFamille: "  Texte propre à la famille.  " })') === 'Texte propre à la famille.' && I('mentionFamille({ effacementFamille: "   " })') === attendu, 'mention saisie pour la famille : c’est elle qui est imprimée ; vide : retour à la mention d’office');
    // fiche d'un conseil : le second champ
    const e0 = J('S.eleves.find(estInscrit)[COL.dossier]');
    A.ouvrir('discipline'); await sleep(D);
    I(`S.discOnglet = 'conseils'; S.discConseil = { date: '2026-12-10', heure: '09:00', salle: '', dossier: ${JSON.stringify(String(e0))}, motifs: '', motifsEleve: '', chapitres: [], dateLettre: '2026-12-01', numero: '', convoques: {}, adresses: {}, delegues: [], pp: {} }; vueDiscipline()`); await sleep(D);
    const el = A.d.querySelector('[data-dec="effacement"]'), fam = A.d.querySelector('[data-dec="effacementFamille"]');
    verifier(!!el && !!fam && fam.value === attendu, 'fiche du conseil : champ « Mention pour la lettre à la famille », prérempli');
    saisir(el, 'Cette sanction est versée à votre dossier administratif pour un an.');
    verifier(fam.value === 'Cette sanction est versée au dossier administratif de votre enfant pour un an.' && !('effacementFamille' in J('S.discConseil.decision')), 'mention de l’élève modifiée : celle de la famille suit, sans être enregistrée à part', fam.value);
    saisir(fam, 'Cette sanction figure au dossier de votre enfant pendant un an.');
    verifier(J('S.discConseil.decision').effacementFamille === 'Cette sanction figure au dossier de votre enfant pendant un an.', 'mention de la famille modifiée : gardée dans la décision');
    saisir(el, 'Autre mention pour l’élève.');
    verifier(fam.value === 'Cette sanction figure au dossier de votre enfant pendant un an.', 'elle ne suit plus la mention de l’élève une fois modifiée');
    I('S.discConseil = null; S.dcModifie = false; vueDiscipline()'); await sleep(100);
  });

  // ===================================================================
  titre('P63 · Publipostage : webmail, signature et taille des lots tirés du réglage « Messagerie »');
  await essai('P63', async () => {
    A.ouvrir('publipostage'); await sleep(D + 600);
    if (I('typeof tailleLotMails') !== 'function') { verifier(false, 'réglage « Messagerie » du module 10 présent (tailleLotMails, nomWebmail…)'); return; }
    I('window.__mg = S.messagerie; S.ppMail = { mode: "groupe" }; S.ppOutil = null; S.ppUrl = null');
    const dests = '[{ email: "a@exemple.fr", nom: "A", e: {} }, { email: "b@exemple.fr", nom: "B", e: {} }, { email: "c@exemple.fr", nom: "C", e: {} }]';
    const h0 = I(`modaleMailsPubli(courriersPublipostage()[2], ${dests})`);
    verifier(/lots de 40\)/.test(h0) && />Mél \(Bnum\)<\/option>/.test(h0) && /Adresse du Bnum <input/.test(h0) && (h0.match(/data-ppm-lot=/g) || []).length === 1, 'réglage de départ : « Mél (Bnum) », « Adresse du Bnum », lots de 40');
    I('S.messagerie = { ...S.messagerie, nom: "Webmail Essai", lot: 2, signature: "Le secrétariat d’essai" }');
    const h1 = I(`modaleMailsPubli(courriersPublipostage()[2], ${dests})`);
    verifier(/lots de 2\)/.test(h1) && />Webmail Essai<\/option>/.test(h1) && /Adresse de Webmail Essai <input/.test(h1) && (h1.match(/data-ppm-lot=/g) || []).length === 2 && I('lotMailsPubli(S.messagerie)') === 2, 'nom du webmail et 2 adresses par lot : la fenêtre des courriels les suit', (h1.match(/lots de \d+/) || [''])[0]);
    verifier(I('indexChamps().tous.find(ch => ch.k === "signature").v({ c: { d: { signataireFonction: "Le Proviseur" } } })') === 'Le secrétariat d’essai', 'champ {Signature des courriels} : la signature du réglage');
    I('S.messagerie = { ...S.messagerie, webmail: false }');
    const h2 = I(`modaleMailsPubli(courriersPublipostage()[2], ${dests})`);
    verifier(!/value="bnum"/.test(h2) && /value="mailto" selected/.test(h2), 'établissement sans webmail : seule « Ma messagerie » est proposée');
    I('S.messagerie = { ...window.__mg, lot: "beaucoup", nom: 12 }');
    const h3 = I(`modaleMailsPubli(courriersPublipostage()[2], ${dests})`);
    verifier(/lots de 40\)/.test(h3) && />Mél \(Bnum\)<\/option>/.test(h3), 'réglage mal formé : valeurs de départ');
    // (relecture) le texte du bloc « Courriel » suit le nom du webmail et la case « Pas de webmail »
    const phrase = () => { I('vuePublipostage()'); return (A.T('#vue').match(/quand tu passes par « Courriels » \(([^)]*)\)/) || [])[1]; };
    I('S.messagerie = window.__mg'); const p0 = phrase();
    I('S.messagerie = { ...window.__mg, nom: "Webmail <i>Essai</i>" }'); const p1 = phrase(), balise = !!A.d.querySelector('.pp-explique i');
    I('S.messagerie = { ...window.__mg, webmail: false }'); const p2 = phrase();
    if (p0 === undefined) verifier(/\$\{formesWebmail\(\)\.defaut \? 'Mél' : esc\(formesWebmail\(\)\.nom\)\} ou ta messagerie/.test(js), 'bloc « Courriel » du publipostage : le texte cite le webmail réglé (lu dans le code, bloc non affiché ici)');
    else verifier(p0 === 'Mél ou ta messagerie' && p1 === 'Webmail <i>Essai</i> ou ta messagerie' && !balise && p2 === 'ta messagerie', 'bloc « Courriel » : « Mél » au départ, le nom réglé (affiché comme du texte) ensuite, « ta messagerie » sans webmail', [p0, p1, p2].join(' | '));
    I('S.messagerie = window.__mg; S.ppMail = null; vuePublipostage()');
  });

  // ===================================================================
  titre('P68 · Élections : sièges, descriptions et mots reconnus');
  await essai('P68', async () => {
    const ORIGINE = ['2 représentants élus des parents. Délibère 3 fois par an sur les affaires de l’établissement (budget, sécurité, règlement intérieur, projet d’établissement, emplois…). Instance de décision.',
      '3 représentants élus des parents. Examine l’organisation pédagogique et éducative (règlement intérieur, sécurité, hygiène, discipline, projets, voyages, cadre de vie). Rôle consultatif, 2 réunions par an.',
      '2 représentants des parents par classe. Se réunit 2 à 3 fois par an ; examine la vie de la classe et la scolarité de chaque élève.'];
    const X = () => J('instancesElections().map(i => ({ k: i.k, sieges: i.sieges, description: i.description, mots: i.mots }))');
    verifier(X().map(i => i.sieges).join() === '2,3,2' && X().every((i, k) => i.description === ORIGINE[k]), 'valeurs de départ : 2, 3 et 2 sièges, descriptions d’origine');
    const R = (k, v) => J(`instancesElections().find(i => i.k === ${JSON.stringify(k)}).test(${JSON.stringify(v)})`);
    verifier(R('ca', 'Conseil d’Administration') && R('ci', 'Conseil intérieur') && R('ci', 'CONSEIL INTERIEUR') && R('cc', 'Conseil de classe') && !R('ca', 'Conseil de classe') && !R('ci', 'Conseil d’administration'), 'réponses reconnues par les motifs d’origine');
    A.ouvrir('elections'); await sleep(D + 500);
    const nbAvant = J('candidaturesParents().length'), texte0 = A.T('#vue');
    verifier(/2 sièges/.test(texte0) && /3 sièges/.test(texte0) && /2 sièges par classe/.test(texte0) && texte0.includes(ORIGINE[0]) && !!A.d.querySelector('#el-reglages'), 'page : sièges et description d’origine, rubrique « Régler les instances »');
    await clic('[data-elo="cc"]', 300);
    verifier(!A.d.querySelector('h2.section') || /pour 2 sièges\)/.test(A.T('h2.section')), 'conseil de classe : « pour 2 sièges »');
    // réglage par la page
    saisir(A.d.querySelector('[data-el-sieges="cc"]'), '1'); saisir(A.d.querySelector('[data-el-sieges="ca"]'), '4'); await clic('#el-enregistrer', D + 600);
    verifier(X().map(i => i.sieges).join() === '4,3,1' && /^4 représentants élus des parents\. Délibère/.test(X()[0].description) && /^1 représentant des parents par classe\./.test(X()[2].description)
      && JSON.stringify(J('modeleBrut("_elections")')) === '{"instances":{"ca":{"sieges":4},"cc":{"sieges":1}}}', 'sièges réglés à 4 et 1 : enregistrés (seulement ce qui change), descriptions accordées', JSON.stringify(J('modeleBrut("_elections")')));
    verifier(/1 siège par classe/.test(A.T('#vue')) && /4 sièges/.test(A.T('.lots')) && (!A.d.querySelector('h2.section') || /pour 1 siège\)/.test(A.T('h2.section'))), 'page : « 4 sièges », « 1 siège par classe », « pour 1 siège »', A.T('.lots'));
    const nf = A.fichiers.length; await clic('#el-pdf', D + 2500);
    verifier(A.fichiers.slice(nf).some(f => f.type === 'pdf'), 'PDF des candidatures édité avec le nombre réglé');
    saisir(A.d.querySelector('[data-el-sieges="ci"]'), 'beaucoup'); await clic('#el-enregistrer', D);
    verifier(/Conseil intérieur : le nombre de sièges/.test(A.erreurAffichee()) && X()[1].sieges === 3, 'nombre de sièges illisible : refusé', A.erreurAffichee());
    I('erreur("")');
    // mots reconnus et description
    I(`enregistrerModele('_elections', { instances: { ca: { mots: ['gestion', 'C.A.'], description: 'Texte propre.' }, ci: { sieges: 'x', mots: 5, description: {} }, cc: 'faux' } }, 'Instances')`); await sleep(D + 400);
    verifier(R('ca', 'Conseil de GESTION') && R('ca', 'candidat au c.a.') && !R('ca', 'Conseil d’administration') && X()[0].description === 'Texte propre.' && X()[0].sieges === 2, 'mots reconnus réglés (accents et majuscules sans effet), description propre');
    verifier(X()[1].sieges === 3 && X()[1].description === ORIGINE[1] && R('ci', 'conseil intérieur') && X()[2].sieges === 2 && X()[2].description === ORIGINE[2], 'réglage mal formé d’une instance : ses valeurs de départ');
    // (relecture) le réglage des instances relève du secrétariat ou de l'administration : la Discipline seule ne le voit pas
    I('window.__dr = S.droits; S.droits = { ...(S.droits || PROFILS_DEFAUT.Administrateur), Secretariat: "Lecture", Administration: "Aucun", Discipline: "Modification" }; vueElections()'); await sleep(300);
    verifier(J('peutModifierModeles()') === true && J('peutReglerInstances()') === false && !A.d.querySelector('#el-reglages'), 'Discipline seule en modification : pas de réglage des instances (les modèles de documents lui restent ouverts)');
    I('S.droits = { ...S.droits, Secretariat: "Modification" }; vueElections()'); await sleep(300);
    verifier(J('peutReglerInstances()') === true && !!A.d.querySelector('#el-reglages'), 'Secrétariat en modification : réglage proposé');
    I('S.droits = window.__dr; vueElections()'); await sleep(300);
    I(`enregistrerModele('_elections', 'n’importe quoi', 'Instances')`); await sleep(D + 300);
    verifier(X().map(i => i.sieges).join() === '2,3,2', 'réglage illisible : valeurs de départ, sans plantage');
    I('vueElections()'); await sleep(300);
    if (A.d.querySelector('#el-origine')) { await clic('#el-origine', 200); await clic('#el-origine', D + 500); }
    verifier(!J('S.modeles.has("_elections")') && J('candidaturesParents().length') === nbAvant && X().every((i, k) => i.description === ORIGINE[k]), '« Revenir aux valeurs d’origine » : le réglage est retiré, mêmes candidatures qu’au départ');
  });

  // ===================================================================
  titre('P73 · Catalogue des modèles : documents sans objet masqués');
  await essai('P73', async () => {
    A.ouvrir('modeles'); await sleep(D + 400); I('S.modOnglet = "documents"; S.modTous = false; vueModeles()'); await sleep(D + 300);
    const total = J('CATALOGUE_PDF.length');
    verifier(J('documentsVisibles().length') === total && !A.d.querySelector('[data-mod-tous]') && ['cahier-garcons', 'cahier-filles', 'cahier-bts', 'weekend'].every(c => A.d.querySelector(`[data-mod-ouvrir="${c}"]`)),
      `document pilote : les ${total} documents sont listés, cahiers d’internat et week-ends compris`);
    // un établissement sans internat ni classe post-bac
    I('window.__sv = [S.eleves, REF_REGIMES.map(r => r.categorie), EFFECTIFS.splice(0), S.tarifs, S.we]; S.eleves = []; REF_REGIMES.forEach(r => { r.categorie = "externe"; }); S.tarifs = null; S.we = null; vueModeles()'); await sleep(D + 300);
    verifier(['cahier-garcons', 'cahier-filles', 'cahier-bts', 'weekend'].every(c => !J(`documentUtile(${JSON.stringify(c)})`) && !A.d.querySelector(`[data-mod-ouvrir="${c}"]`)) && J('documentsVisibles().length') === total - 4 && !!A.d.querySelector('[data-mod-ouvrir="cahier-mercredi"]'),
      'sans internat ni classe post-bac : les trois cahiers d’internat et les week-ends ne sont plus listés');
    const lien = A.d.querySelector('[data-mod-tous]');
    verifier(!!lien && /Afficher tous les documents \(4 masqués/.test(lien.textContent) && new RegExp(`Documents \\(${total - 4 + J('courriersPublipostage().length')}\\)`).test(A.T('[data-mod-onglet="documents"]')), '« Afficher tous les documents (4 masqués…) » ; l’onglet compte les documents listés', lien && lien.textContent);
    await clic('[data-mod-tous]', D + 300);
    verifier(!!A.d.querySelector('[data-mod-ouvrir="weekend"]') && J('documentsVisibles().length') === total && /Masquer les 4 documents/.test(A.T('[data-mod-tous]')), 'clic : tout est listé, et peut être réglé');
    await clic('[data-mod-ouvrir="weekend"]', D + 300); await clic('[data-mod-tous]', D + 300);
    verifier(!!A.d.querySelector('[data-mod-ouvrir="weekend"]') && !A.d.querySelector('[data-mod-ouvrir="cahier-bts"]'), 'un document ouvert reste listé même s’il est sans objet');
    I('REF_REGIMES[0].categorie = "interne"');
    verifier(J('documentUtile("cahier-garcons")') && J('documentUtile("cahier-filles")') && !J('documentUtile("cahier-bts")') && !J('documentUtile("weekend")'), 'un régime d’internat, pas de classe post-bac : cahiers garçons et filles listés, pôle BTS et week-ends masqués');
    I('S.tarifs = { nuiteeWE: 12 }'); verifier(J('documentUtile("weekend")'), 'une nuitée de week-end tarifée : le document des week-ends est listé');
    I('const [el, cats, eff, t, we] = window.__sv; S.eleves = el; REF_REGIMES.forEach((r, i) => { r.categorie = cats[i]; }); EFFECTIFS.push(...eff); S.tarifs = t; S.we = we; S.modTous = false; S.modOuvert = "statistiques"; S.modBrouillon = null; vueModeles()'); await sleep(D + 300);
    verifier(J('documentsVisibles().length') === total, 'retour au document pilote : tout est listé');
  });

  // ===================================================================
  for (const [nom, E] of [['pilote', A], ['autre établissement', N]]) {
    const erreurs = E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
    verifier(!erreurs.length, `aucune exception (${nom})`, erreurs.map(x => x.msg).join(' | '));
  }
  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
