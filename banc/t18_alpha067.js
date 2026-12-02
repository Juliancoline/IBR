// Banc alpha 0.67 : vérification intégrale du code (harmonisation, optimisation), popinette devenue module facultatif,
// publipostage refait comme les modèles de documents, aménagements d'épreuve à l'infirmerie, vie scolaire et plans d'internat revus
const path = require('path'), { execSync } = require('child_process');
const { creer, sleep, rejets } = require('./banc.js');
const { js, html, resultats: RESULTATS } = require('./fichiers.js');
const OUT = path.join(RESULTATS, 'a067'); require('fs').mkdirSync(OUT, { recursive: true });
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail); } };
const titre = t => console.log(`\n■ ${t}`);
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
const clic = async (E, sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
const saisir = (E, el, v, type = 'input') => { el.value = v; el.dispatchEvent(new E.w.Event(type, { bubbles: true })); };
const texte = nom => { try { return execSync(`pdftotext -layout "${path.join(OUT, nom)}" -`, { encoding: 'utf8' }); } catch (e) { return ''; } };
const attendre = async (E, n, ms = 15000) => { for (let t = 0; t < ms && E.fichiers.length <= n; t += 100) await sleep(100); return E.fichiers.slice(n)[0]; };

(async () => {
  const A = creer({ js, html, sortie: OUT }); await A.demarrer(); await sleep(500);
  const I = s => A.w.__W.evalInterne(s);
  A.S.adminOnglet = 'installation'; A.ouvrir('admin'); await sleep(150); A.d.querySelector('#adm-email').value = 'proprietaire@educagri.fr'; await clic(A, '#adm-installer', 2000);
  await I('chargerUneFois(chargerPension)'); await sleep(300);

  titre('Popinette : un module de facturation facultatif');
  const mods = () => JSON.parse(I('JSON.stringify(S.tarifs.modules)'));
  const pop = mods().find(m => m.id === 'popinette');
  verifier(pop && pop.nom === 'Popinette' && pop.premier && pop.nouveaux && pop.classes.length > 0 && I('S.tarifs.popinette === undefined'), 'anciens réglages repris en module « Popinette » (une seule fois, nouveaux inscrits)', JSON.stringify(pop));
  const cible = I(`(() => { const e = S.eleves.find(e => estInscrit(e) && e[COL.inscription] === 'Inscription' && S.tarifs.modules.find(m => m.id === 'popinette').classes.includes(e[COL.classe])); return e ? e.id : null; })()`);
  const lignesCible = () => JSON.parse(I(`JSON.stringify(calculPension(S.eleves.find(e => e.id === ${cible})).lignes.map(l => [l.modules.popinette ?? null, l.total]))`));
  const avant = lignesCible();
  verifier(cible && avant.filter(l => l[0]).length === 1 && avant.findIndex(l => l[0]) === avant.findIndex((l, k) => I(`calculPension(S.eleves.find(e => e.id === ${cible})).lignes[${k}].dues`) > 0),
    'facturée une seule fois, au premier trimestre de présence', JSON.stringify(avant));
  const z = JSON.parse(I(`JSON.stringify(ligneVerrou({ dossier: '1', popinette: 8, modules: {}, modulesTotal: 0, total: 108 }))`));
  verifier(z.modules.popinette === 8 && z.modulesTotal === 8 && !z.popinette && z.total === 108, 'factures verrouillées avant la mise à jour : la popinette rejoint les autres frais, total inchangé');
  A.ouvrir('pension'); await sleep(600);
  const ths = [...A.d.querySelectorAll('#vue table.pension thead th')].map(t => t.textContent.trim());
  verifier(ths.length && !ths.some(t => /Popinette/.test(t)) && ths.some(t => /Autres frais/.test(t)), 'pensions : plus de colonne « Popinette », elle est dans « Autres frais »', ths.join(' | '));
  // Montant corrigé pour un élève (champ « m:popinette » du détail)
  I(`S.ajust.set(String(S.eleves.find(e => e.id === ${cible})[COL.dossier]), { id: 0, d: { [S.tarifs.trimestres[0].nom]: { 'm:popinette': 3.5 } } })`);
  verifier(lignesCible()[0][0] === 3.5, 'montant d’un module corrigé pour un élève', JSON.stringify(lignesCible()[0]));
  I(`S.ajust.set(String(S.eleves.find(e => e.id === ${cible})[COL.dossier]), { id: 0, d: { [S.tarifs.trimestres[0].nom]: { popinette: 4 } } })`);
  verifier(lignesCible()[0][0] === 4, 'ancienne saisie « popinette » reprise pour le module');
  I(`S.ajust.delete(String(S.eleves.find(e => e.id === ${cible})[COL.dossier]))`);
  // Supprimer le module dans Tarifs, enregistrer : plus de popinette
  A.ouvrir('tarifs'); await sleep(400);
  const ongletT = [...A.d.querySelectorAll('#vue [data-tar-onglet], #vue [role=tab]')].find(b => /Tarifs/.test(b.textContent)); if (ongletT) await clic(A, ongletT, 300);
  verifier(!A.d.querySelector('#vue [data-popinette]') && !/Popinette \(classes de laboratoire\)/.test(A.T('#vue')), 'Tarifs : plus de bloc « Popinette » en dur');
  const i = mods().findIndex(m => m.id === 'popinette'), bSup = A.d.querySelector(`[data-mod-suppr="${i}"]`);
  if (bSup) { await clic(A, bSup, 300); await clic(A, `[data-mod-suppr="${i}"]`, 300); await clic(A, '#tar-enregistrer', 1200); }
  verifier(bSup && !mods().some(m => m.id === 'popinette') && lignesCible().every(l => l[0] === null), 'le module se supprime : plus de popinette dans les pensions', JSON.stringify(lignesCible()));
  verifier(!/"popinette"/.test(A.db.Pension_parametres.Valeur.join('')), 'tarifs enregistrés sans l’ancien réglage');

  titre('Aménagement d’épreuve (créé à l’infirmerie en alpha 0.67, au secrétariat depuis l’alpha 0.68)');
  I("S._dr = S.droits; S.droits = Object.assign({}, S.droits, { Infirmerie: 'Modification', Donnees_medicales: 'Modification' })"); await I('chargerUneFois(chargerCandidatures)');
  A.S.service = 'secretariat'; A.ouvrir('menu'); await sleep(400);
  verifier(!!A.d.querySelector('#vue .tuile[data-exa-onglet="amenagements"]'), 'accueil du secrétariat : sous-espace « Aménagement d’épreuve »');
  await clic(A, '#vue .tuile[data-exa-onglet="amenagements"]', 500);
  verifier(A.S.exaOnglet === 'amenagements' && A.T('#vue h1') === 'Aménagement d’épreuve' && /aménagement d’épreuve/.test(A.T('#vue .fil-espace')), 'la tuile ouvre l’onglet, avec son petit logo');
  const aExaminer = Number((A.T('#vue .am-examiner summary').match(/^(\d+)/) || [])[1] || 0);
  verifier(aExaminer > 0, 'élèves avec PAP, PPS ou PAI sans aménagement signalés « à examiner »', aExaminer);
  await clic(A, '#am-nouveau', 300);
  const sel = A.d.querySelector('#am-eleve'), eid = sel.options[2].value; saisir(A, sel, eid, 'change'); await sleep(300);
  A.d.querySelectorAll('[data-am-mesure]')[0].checked = true; A.d.querySelectorAll('[data-am-mesure]')[3].checked = true;
  A.d.querySelector('#am-examen').value = 'Baccalauréat 2027'; A.d.querySelector('#am-autres').value = 'Éclairage adapté'; A.d.querySelector('#am-demande').value = '12/01/2027';
  await clic(A, '[data-am-seg="statut"] [data-v="demande"]', 50); await clic(A, '[data-am-seg="origine"] [data-v="PAP"]', 50);
  await clic(A, '#am-enregistrer', 900);
  const am = JSON.parse(I(`JSON.stringify(amenagementsDe(S.eleves.find(e => e.id === ${eid})))`));
  verifier(am.length === 1 && am[0].examen === 'Baccalauréat 2027' && am[0].mesures.length === 3 && am[0].mesures.includes('Éclairage adapté') && am[0].statut === 'demande' && am[0].origine === 'PAP',
    'aménagement enregistré (examen, mesures, dispositif, statut)', JSON.stringify(am));
  verifier(A.db.Dossier_scolaire && A.db.Dossier_scolaire.Piece.includes('examen:amenagements'), 'rangé dans le dossier scolaire (secrétariat et infirmerie)');
  verifier(A.d.querySelectorAll('#vue table.travail tbody tr').length === 1 && /Demandé/.test(A.T('#vue table.travail')) && /Éclairage adapté/.test(A.T('#vue table.travail')), 'liste : l’aménagement apparaît avec son statut et ses mesures');
  let n = A.fichiers.length; await clic(A, '#am-pdf', 100); const f = await attendre(A, n), t = f ? texte(f.nom) : '';
  verifier(f && /Baccalaur/.test(t) && /clairage adapt/.test(t), 'PDF des aménagements d’épreuve', f ? f.nom : 'aucun fichier');
  await clic(A, '[data-am-modifier]', 300); await clic(A, '[data-am-seg="statut"] [data-v="accorde"]', 50); A.d.querySelector('#am-decision').value = '02/03/2027'; await clic(A, '#am-enregistrer', 900);
  verifier(JSON.parse(I(`JSON.stringify(amenagementsDe(S.eleves.find(e => e.id === ${eid})))`))[0].statut === 'accorde', 'modification : statut « Accordé » et date de décision');
  A.S.infFiche = Number(eid); I("aller('infirmerie')"); await sleep(400);
  verifier(/Aménagements d’épreuve/.test(A.T('#vue')) && /Accordé/.test(A.T('#vue')) && /Baccalauréat 2027/.test(A.T('#vue')), 'fiche santé : rappel des aménagements');
  await clic(A, '#fs-amenagements', 400);
  verifier(A.S.page === 'examens' && A.S.exaOnglet === 'amenagements' && !A.S.infFiche && !!A.d.querySelector('#am-form'), 'depuis la fiche santé : « Ouvrir dans le secrétariat » ouvre le formulaire');
  await clic(A, '#am-annuler', 300); await clic(A, '[data-am-suppr]', 100); await clic(A, '[data-am-suppr]', 900);
  verifier(!JSON.parse(I(`JSON.stringify(amenagementsDe(S.eleves.find(e => e.id === ${eid})))`)).length, 'retrait confirmé de l’aménagement');
  I('S.droits = S._dr');

  titre('Publipostage refait comme les modèles de documents');
  A.S.service = null; A.ouvrir('publipostage'); await sleep(500);
  verifier(!!A.d.querySelector('#vue .mod-plan .mod-liste [data-pp-courrier]') && !!A.d.querySelector('#vue .mod-edition .mod-reglages details[data-bloc="dest"]') && !!A.d.querySelector('#pp-pages') && !!A.d.querySelector('#vue .mod-pied #pp-pdf'),
    'liste des courriers à gauche, réglages au centre, aperçu à droite, sorties en pied');
  const tableAvant = A.d.querySelector('#vue table.travail'), compteAvant = A.T('#pp-compte');
  A.d.querySelectorAll('[data-pp-el]')[0].click(); await sleep(250);
  verifier(A.d.querySelector('#vue table.travail') === tableAvant && A.T('#pp-compte') !== compteAvant && /PDF : \d+ courriers?/.test(A.T('#pp-pdf')), 'décocher un élève met à jour les compteurs sans redessiner la page');
  A.d.querySelectorAll('[data-pp-el]')[0].click(); await sleep(200);
  const corps = A.d.querySelector('[data-pp="corps"]'); saisir(A, corps, `${corps.value}\n\nTexte ajouté au banc.`); await sleep(100);
  verifier(!A.d.querySelector('#pp-enregistrer').disabled && /non enregistrées/.test(A.T('#pp-etat')), 'le texte modifié devient un brouillon à enregistrer');
  await clic(A, '#pp-annuler', 300);
  verifier(A.d.querySelector('#pp-enregistrer').disabled && !/Texte ajouté au banc/.test(A.d.querySelector('[data-pp="corps"]').value), '« Annuler les changements » revient au texte enregistré');
  await clic(A, '#pp-suiv', 200);
  verifier(A.S.ppApercu === 1 && /^2 \//.test(A.T('#pp-rang')), 'l’aperçu passe d’un destinataire à l’autre');
  await clic(A, '[data-pp-courrier="courrier:courrier-familles"]', 400);
  verifier(A.S.ppCourrier === 'courrier:courrier-familles' && /Courrier aux familles/.test(A.T('#vue .mod-tete h2')), 'un clic dans la liste ouvre un autre courrier');

  titre('Vie scolaire, plans d’internat et harmonisation');
  I('S._plans = S.plans; S.plans = {}'); A.S.planCourant = null; A.ouvrir('plans'); await sleep(300);
  verifier(!!A.d.querySelector('#vue .etat-vide') && !A.d.querySelector('#pt-creer') && /crée d’abord un plan/.test(A.T('#vue')), 'plans : message quand il n’y a aucun plan, plan temporaire seulement à partir d’un plan');
  I('S.plans = S._plans'); A.ouvrir('plans'); await sleep(300);
  verifier([...A.d.querySelectorAll('#vue .tuile[data-plan]')].every(t => /#00877A/i.test(t.getAttribute('style'))), 'tuiles des plans à la couleur de la vie scolaire');
  A.ouvrir('cahiers'); await sleep(300);
  verifier([...A.d.querySelectorAll('#vue .tuile[data-cahier]')].every(t => /#00877A/i.test(t.getAttribute('style'))), 'cahiers à la couleur de la vie scolaire');
  A.ouvrir('autorisations'); await sleep(300);
  verifier(/#00877A/i.test(A.d.querySelector('#vue > .page').style.getPropertyValue('--espace')), 'la page porte la couleur de son espace (accents des tuiles chiffrées)');
  await clic(A, '[data-aliste]', 300);
  verifier(!!A.d.querySelector('#vue .panneau-liste') && !/var\(--rouge\)/.test(A.d.querySelector('#vue .panneau-liste').getAttribute('style') || ''), 'liste des élèves concernés dans un panneau neutre (plus de cadre rouge)');
  const nb0 = A.d.querySelectorAll('#vue table.recap-aut tbody tr').length, q = A.d.querySelector('#a-q'); saisir(A, q, 'zzzz'); await sleep(40);
  const nb1 = A.d.querySelectorAll('#vue table.recap-aut tbody tr').length; await sleep(300);
  verifier(nb1 === nb0 && A.d.querySelectorAll('#vue table.recap-aut tbody tr').length === 1 && A.d.activeElement && A.d.activeElement.id === 'a-q', 'recherche : la page attend la fin de la frappe, puis garde le curseur');
  verifier(/\.lot \{ border-radius: 12px;/.test(html) && !/\.bande-classes \{/.test(html) && !/\.version-ligne/.test(html), 'feuille de style : tuiles chiffrées harmonisées, règles inutilisées retirées');
  verifier(I("typeof marque") === 'undefined' && I("typeof libelleLot") === 'function', 'code mort retiré, libellé des lots écrit une seule fois');

  titre('Bilan');
  const ex = exceptions(A); verifier(!ex.length, 'aucune exception pendant le parcours', JSON.stringify(ex.slice(0, 3)));
  await sleep(300); verifier(!rejets.length, 'aucune promesse rejetée sans traitement', rejets.slice(0, 2).join(' | '));
  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
