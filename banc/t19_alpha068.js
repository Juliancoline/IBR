// Banc alpha 0.68 : inscription aux examens (classes d'examen, date limite par classe, pièces, dispense d'EPS, fiche signée, récapitulatif),
// aménagements d'épreuve passés au secrétariat (reprise de ceux saisis à l'infirmerie), dispense d'EPS dans la fiche santé,
// champs du publipostage rangés par service (estimation annuelle, formule d'appel, champs inconnus, droits)
const path = require('path'), { execSync } = require('child_process');
const { creer, sleep, rejets } = require('./banc.js');
const { js, html, resultats: RESULTATS } = require('./fichiers.js');
const OUT = path.join(RESULTATS, 'a068'); require('fs').mkdirSync(OUT, { recursive: true });
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail); } };
const titre = t => console.log(`\n■ ${t}`);
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
const clic = async (E, sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
const saisir = (E, el, v, type = 'input') => { el.value = v; el.dispatchEvent(new E.w.Event(type, { bubbles: true })); };
const texte = nom => { try { return execSync(`pdftotext -layout "${path.join(OUT, nom)}" -`, { encoding: 'utf8' }); } catch (e) { return ''; } };
const attendre = async (E, n, ms = 15000) => { for (let t = 0; t < ms && E.fichiers.length <= n; t += 100) await sleep(100); return E.fichiers.slice(n)[0]; };
const isoDans = j => { const d = new Date(); d.setDate(d.getDate() + j); return d.toISOString().slice(0, 10); };

(async () => {
  const A = creer({ js, html, sortie: OUT }); await A.demarrer(); await sleep(500);
  const I = s => A.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`));
  A.S.adminOnglet = 'installation'; A.ouvrir('admin'); await sleep(150); A.d.querySelector('#adm-email').value = 'proprietaire@educagri.fr'; await clic(A, '#adm-installer', 2000);
  await I('Promise.all([chargerUneFois(chargerPension), chargerUneFois(chargerDossierScolaire), chargerUneFois(chargerCandidatures), chargerUneFois(chargerVieScolaire)])'); await sleep(300);
  const dsc = () => { const T = A.db.Dossier_scolaire || {}; return (T.id || []).map((id, i) => Object.fromEntries(Object.keys(T).map(k => [k, T[k][i]]))); };

  titre('Classes d’examen : le réglage d’Administration › Classes');
  A.S.adminOnglet = 'classes'; A.ouvrir('admin'); await sleep(500);
  verifier([...A.d.querySelectorAll('#vue table.table-classes thead th')].some(t => t.textContent.trim() === 'Examen') && A.d.querySelectorAll('[data-cl-examen]').length === J('S.classes.length'), 'colonne « Examen » pour chaque classe');
  await clic(A, '#cl-proposer-examens', 400);
  const proposes = [...A.d.querySelectorAll('[data-cl-examen]')].map(i => i.value).filter(Boolean);
  verifier(proposes.length >= 3 && proposes.includes('Baccalauréat'), '« Proposer » remplit les classes de terminale, de 2e année de BTS ou de CAPa', proposes.join(', '));
  const iSec = [...A.d.querySelectorAll('[data-cl-examen]')].find(i => !i.value); saisir(A, iSec, ''); // laissé vide : pas d'examen
  await clic(A, '#cl-enregistrer', 1500);
  const CL = J('classesExamen()');
  verifier(CL.length >= 3 && /"examen":"Baccalauréat"/.test((A.db.Parametres_generaux.Valeur || []).join('')), 'examens enregistrés avec le référentiel des classes', CL.join(', '));
  verifier(!CL.some(c => /^2nde/.test(c)), 'les classes sans examen n’apparaissent pas');

  titre('Espaces : l’aménagement d’épreuve passe au secrétariat');
  A.S.service = 'secretariat'; A.ouvrir('menu'); await sleep(400);
  const tuilesSec = [...A.d.querySelectorAll('#vue .tuile')].map(t => t.dataset.exaOnglet || t.dataset.aller);
  verifier(tuilesSec.includes('inscriptions') && tuilesSec.includes('amenagements'), 'secrétariat : sous-espaces « Inscription aux examens » et « Aménagement d’épreuve »', tuilesSec.join(','));
  verifier(/complets? sur \d+/.test(A.T('#vue .tuile[data-exa-onglet="inscriptions"] em')), 'la tuile donne le nombre de dossiers d’examen complets', A.T('#vue .tuile[data-exa-onglet="inscriptions"] em'));
  I("S._dr = S.droits; S.droits = Object.assign({}, S.droits, { Infirmerie: 'Modification', Donnees_medicales: 'Modification' })"); A.S.service = 'infirmerie'; A.ouvrir('menu'); await sleep(300);
  verifier([...A.d.querySelectorAll('#vue .tuile')].map(t => t.dataset.infOnglet).join() === 'antecedents,listes,stats,carnet', 'infirmerie : de nouveau quatre sous-espaces', [...A.d.querySelectorAll('#vue .tuile')].map(t => t.dataset.infOnglet).join());
  I('S.droits = S._dr');
  A.S.service = 'secretariat'; A.ouvrir('menu'); await sleep(300);
  await clic(A, '#vue .tuile[data-exa-onglet="inscriptions"]', 600);
  verifier(A.S.page === 'examens' && A.T('#vue h1') === 'Inscription aux examens' && A.T('#vue .fil-espace .fil-sous') === 'inscription aux examens', 'la tuile ouvre l’inscription aux examens, avec son petit logo');

  titre('Récapitulatif et date limite par classe');
  const lignesRecap = [...A.d.querySelectorAll('#vue table.exa-recap tbody tr')];
  verifier(lignesRecap.length === CL.length && /JDC/.test(A.T('#vue table.exa-recap thead')), 'une ligne par classe d’examen (pièce d’identité, JDC, fiche signée, dispenses, aménagements)');
  const c0 = CL[0], inLim = A.d.querySelector(`[data-exa-limite="${c0}"]`); saisir(A, inLim, isoDans(12), 'change'); await sleep(900);
  const ref = dsc().find(r => r.Dossier === '_examens');
  verifier(ref && ref.Service === '' && JSON.parse(ref.Donnees).classes[c0].dateLimite && /dans 12 j/.test(A.T('#vue table.exa-recap')), 'date limite enregistrée par classe (ligne « _examens » du dossier scolaire), compte à rebours affiché', ref && ref.Donnees);
  let n = A.fichiers.length; await clic(A, '#exa-pdf', 100); let f = await attendre(A, n), t = f ? texte(f.nom) : '';
  verifier(f && /capitulatif/.test(t) && t.includes(I(`courtClasse(${JSON.stringify(c0)})`)), 'PDF du récapitulatif, avec le détail de chaque classe', f ? f.nom : 'aucun');

  titre('Liste d’une classe : pièces, langue vivante, options, dispense, aménagements, fiche signée');
  await clic(A, `[role=tab][data-exa-classe="${c0}"]`, 500);
  const ths = [...A.d.querySelectorAll('#vue table.exa-table thead th')].map(x => x.textContent.trim());
  verifier(ths.join('|') === 'Élève|Pièce d’identité|JDC|Langue vivante|Options|Dispense d’EPS|Aménagements|Fiche d’inscription signée|État', 'colonnes demandées, la fiche signée en dernier', ths.join('|'));
  const cand = J(`candidatsExamen(${JSON.stringify(c0)}).map(e => e.id)`);
  verifier(A.d.querySelectorAll('#vue table.exa-table tbody tr').length === cand.length && A.d.querySelectorAll('#vue table.exa-table .gommette[data-dsc-p="jdc"]').length === cand.length, 'une ligne par élève de la classe, pastille JDC reprise du dossier scolaire');
  const e0 = cand[0];
  await clic(A, `.gommette[data-dsc-e="${e0}"][data-dsc-p="examen:fiche"]`, 300);
  verifier(!A.d.querySelector('#dsc-pop').hidden && /Fiche d’inscription à l’examen signée/.test(A.T('#dsc-pop')), 'la pastille de la fiche signée ouvre la saisie du scan');
  saisir(A, A.d.querySelector('#pop-lien'), 'https://fichiers.example/fiche-signee.pdf'); await clic(A, '#pop-ok', 900);
  const rf = dsc().find(r => r.Piece === 'examen:fiche' && r.Dossier === I(`String(S.eleves.find(e => e.id === ${e0})[COL.dossier])`));
  verifier(rf && rf.Statut === 'recu' && rf.Service === 'secretariat' && /fiche-signee/.test(rf.Lien), 'scan de la fiche enregistré (reçue, service secrétariat)', JSON.stringify(rf));
  await I(`(async () => { const e = S.eleves.find(x => x.id === ${e0}), PX = piecesExamen(); await enregistrerPiece(e, PX.identite, { statut: 'recu', lien: 'https://fichiers.example/cni.pdf' }); await enregistrerPiece(e, PX.jdc, { statut: 'recu' }); })()`); await sleep(400);
  I('vueExamens()'); await sleep(300);
  const ligne0 = () => A.d.querySelector(`#vue table.exa-table tbody tr .lien-eleve[data-fiche-el="${e0}"]`).closest('tr');
  verifier(/complet/.test(ligne0().textContent) && !/manque/.test(ligne0().textContent), 'identité, JDC et fiche reçues : dossier complet');
  await clic(A, ligne0().querySelector('[data-exa-dispense]'), 900);
  const re = dsc().find(r => r.Piece === 'examen:eps' && r.Dossier === I(`String(S.eleves.find(e => e.id === ${e0})[COL.dossier])`));
  verifier(re && re.Service === 'infirmerie' && JSON.parse(re.Donnees).dispense === true, 'dispense d’EPS cochée : rangée avec le service infirmerie (visible des deux services)', JSON.stringify(re));
  verifier(/totale/.test(ligne0().textContent) && /certificat EPS/.test(ligne0().textContent) && !!ligne0().querySelector('.gommette[data-dsc-p="examen:eps"]'), 'dispensé : la pastille du certificat apparaît et le dossier attend son scan');
  await clic(A, '#exa-incomplets', 300);
  verifier([...A.d.querySelectorAll('#vue table.exa-table tbody tr')].every(r => /manque|Tous les dossiers/.test(r.textContent)), 'filtre « seulement les dossiers incomplets »');
  n = A.fichiers.length; await clic(A, '#exa-pdf', 100); f = await attendre(A, n); t = f ? texte(f.nom) : '';
  verifier(f && /Inscription aux examens/.test(t) && /totale/.test(t), 'PDF de la classe', f ? f.nom : 'aucun');
  await clic(A, '#exa-incomplets', 200);

  titre('Fiche santé : dispense d’EPS et rappel des aménagements');
  I("S._dr = S.droits; S.droits = Object.assign({}, S.droits, { Infirmerie: 'Modification', Donnees_medicales: 'Modification' })");
  A.S.infFiche = e0; I("aller('infirmerie')"); await sleep(500);
  verifier(!!A.d.querySelector('#fs-eps #fs-dispense:checked') && !!A.d.querySelector('#fs-eps .gommette[data-dsc-p="examen:eps"]'), 'fiche santé : case « Dispensé d’EPS » cochée et pastille du certificat');
  await clic(A, '[data-fs-eps-type] [data-v="partielle"]', 50); saisir(A, A.d.querySelector('#fs-eps-du'), '01/12/2026'); saisir(A, A.d.querySelector('#fs-eps-au'), '31/01/2027'); await clic(A, '#fs-eps-ok', 900);
  verifier(J(`dispenseEPS(S.eleves.find(e => e.id === ${e0}))`).type === 'partielle' && /partielle \(du 01\/12\/2026 au 31\/01\/2027\)/.test(A.T('#fs-eps') + I(`libDispense(dispenseEPS(S.eleves.find(e => e.id === ${e0})))`)), 'dispense partielle avec sa période');

  titre('Aménagements d’épreuve au secrétariat');
  I('S.droits = S._dr'); A.S.exaOnglet = 'amenagements'; A.ouvrir('examens'); await sleep(500);
  verifier(A.T('#vue h1') === 'Aménagement d’épreuve' && A.T('#vue .fil-espace .fil-sous') === 'aménagement d’épreuve' && /secrétariat/.test(A.T('#vue .fil-espace')), 'aménagement d’épreuve : sous-espace du secrétariat');
  await clic(A, '#am-nouveau', 300); saisir(A, A.d.querySelector('#am-eleve'), String(e0), 'change'); await sleep(300);
  verifier(A.d.querySelector('#am-examen').value.startsWith(I(`examenDeClasse(${JSON.stringify(c0)})`)), 'l’examen de la classe est proposé');
  A.d.querySelectorAll('[data-am-mesure]')[0].checked = true; await clic(A, '[data-am-seg="statut"] [data-v="accorde"]', 50); await clic(A, '#am-enregistrer', 900);
  const ra = dsc().find(r => r.Piece === 'examen:amenagements');
  verifier(ra && ra.Service === 'infirmerie' && JSON.parse(ra.Donnees).liste[0].statut === 'accorde' && !(A.db.Infirmerie_sante.Donnees || []).some(d => /amenagements/.test(d)), 'rangé dans le dossier scolaire (plus dans la fiche santé)', JSON.stringify(ra));
  A.S.exaOnglet = 'inscriptions'; A.S.exaClasse = c0; A.ouvrir('examens'); await sleep(400);
  verifier(/Accordé/.test(ligne0().textContent), 'l’aménagement apparaît dans la liste d’inscription de la classe');
  I("S.droits = Object.assign({}, S.droits, { Infirmerie: 'Modification', Donnees_medicales: 'Modification' })"); A.S.infFiche = e0; I("aller('infirmerie')"); await sleep(400);
  verifier(/Accordé/.test(A.T('#vue')) && !!A.d.querySelector('#fs-amenagements'), 'fiche santé : rappel de l’aménagement, ouvert dans le secrétariat d’un clic');
  // Reprise des aménagements saisis à l'infirmerie en alpha 0.67
  const e1 = cand[1];
  await I(`majSante(S.eleves.find(e => e.id === ${e1}), d => { d.amenagements = [{ examen: 'BTS 2027', mesures: ['Ordinateur'], statut: 'demande', origine: 'PAP' }]; })`); await sleep(400);
  A.S.infFiche = null; A.S.infOnglet = 'antecedents'; A.ouvrir('infirmerie'); await sleep(400);
  verifier(!!A.d.querySelector('#inf-transferer-am') && /ancienne version du widget/.test(A.T('#vue')) && !/alpha 0\.67/.test(A.T('#vue')), 'infirmerie : les aménagements saisis dans une ancienne version sont signalés, sans numéro de version (P34)');
  await clic(A, '#inf-transferer-am', 1500);
  verifier(J(`amenagementsDe(S.eleves.find(e => e.id === ${e1}))`).length === 1 && !J(`amenagementsSante(S.eleves.find(e => e.id === ${e1}))`).length && !A.d.querySelector('#inf-transferer-am'), 'transférés au secrétariat d’un clic, retirés de la fiche santé');
  I('S.droits = S._dr');

  titre('Publipostage : les informations par service');
  A.S.service = null; A.S.ppCourrier = 'courrier:courrier-familles'; A.ouvrir('publipostage'); await sleep(700);
  const corps = () => A.d.querySelector('[data-pp="corps"]');
  verifier(/^\{Civilité du destinataire\},/.test(corps().value) && /\{Formule de politesse\}$/.test(corps().value), 'courrier aux familles : civilité du destinataire en tête, formule de politesse complète à la fin (noms en clair depuis alpha 0.69)');
  const groupes = [...A.d.querySelectorAll('.pp-champs[data-pp-champs="corps"] [data-pp-groupe]')].map(b => b.textContent.trim());
  verifier(groupes.join('|') === 'Élève|Famille et destinataire|Scolarité|Intendance|Vie scolaire|Dossier scolaire et examens|Tableaux de travail|Établissement et document', 'informations rangées par service (tableaux de travail depuis alpha 0.69)', groupes.join('|'));
  verifier(!/\{eleve_prenom\}/.test(A.T('.pp-champs[data-pp-champs="corps"] .pp-puces')) && /Prénom/.test(A.T('.pp-champs[data-pp-champs="corps"] .pp-puces')), 'puces au libellé clair (plus de nom technique affiché)');
  await clic(A, '.pp-champs[data-pp-champs="corps"] [data-pp-groupe="intendance"]', 200);
  const pi = [...A.d.querySelectorAll('.pp-champs[data-pp-champs="corps"] .pp-puces [data-var]')].map(b => b.dataset.var);
  verifier(['Estimation annuelle', 'Montant du trimestre 1', 'Montant du trimestre 2', 'Montant du trimestre 3', 'Mode de paiement', 'Tiers payeur'].every(k => pi.includes(k)), 'intendance : estimation annuelle, trimestres, mode de paiement, tiers payeur', pi.join(','));
  const ta = corps(); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
  A.d.querySelector('.pp-champs[data-pp-champs="corps"] [data-var="Estimation annuelle"]').click(); await sleep(200);
  verifier(corps().value.endsWith('{Estimation annuelle}') && !A.d.querySelector('#pp-enregistrer').disabled, 'un clic insère {Estimation annuelle} à l’endroit du curseur');
  const dests = J("selectionPubli('resps').dests.slice(0, 1).map(x => ({ id: x.e.id, nom: x.nom }))");
  const V = J(`varsPubli(courrierPubli(), selectionPubli('resps').dests[0])`), calc = I(`eur(calculPension(S.eleves.find(e => e.id === ${dests[0].id})).annuel)`);
  verifier(V.pension_annuelle === calc && /^(Madame|Monsieur)$/.test(V.appel) && V.politesse.startsWith(`Je vous prie d’agréer, ${V.appel}, l’expression`), 'valeurs : estimation annuelle de l’élève, formule d’appel et de politesse du destinataire', JSON.stringify([V.pension_annuelle, calc, V.appel]));
  const title = A.d.querySelector('.pp-champs[data-pp-champs="corps"] [data-var="Estimation annuelle"]').getAttribute('title');
  verifier(/€/.test(title), 'au survol, la valeur pour le destinataire de l’aperçu', title);
  // Recherche dans tous les services
  const q = A.d.querySelector('.pp-champs[data-pp-champs="corps"] .pp-champ-q'); saisir(A, q, 'responsable 2'); await sleep(150);
  // alpha 0.72 : les autres réponses du formulaire sur le responsable 2 (situation familiale, téléphone professionnel…) s'y ajoutent
  const vars2 = [...A.d.querySelectorAll('.pp-champs[data-pp-champs="corps"] .pp-puces [data-var]')].map(b => b.dataset.var);
  verifier(vars2.every(v => /^Responsable 2/.test(v)) && ['Responsable 2 : nom', 'Responsable 2 : lien', 'Responsable 2 : adresse', 'Responsable 2 : mail', 'Responsable 2 : téléphone'].every(v => vars2.includes(v)), 'recherche : « responsable 2 » trouve ses informations', vars2.join(' | '));
  saisir(A, q, ''); await sleep(100);
  // Faute de frappe et ancien nom
  saisir(A, corps(), `{salutation},\n\nNous vous informons que {eleve_civilitem} {eleve_nom}…`); await sleep(150);
  const verif = () => A.T('[data-pp-verif="corps"]');
  verifier(/Champ inconnu/.test(verif()) && /\{Civilité de l’élève\}/.test(verif()) && /ancien/.test(verif()) && /\{salutation\}/.test(verif()), 'champ mal écrit signalé avec une proposition ; ancien {salutation} signalé', verif());
  for (let k = 0; k < 5 && A.d.querySelector('[data-pp-verif="corps"] [data-pp-remplacer]'); k++) { A.d.querySelector('[data-pp-verif="corps"] [data-pp-remplacer]').click(); await sleep(100); }
  await clic(A, '[data-pp-verif="corps"] [data-pp-clair]', 120);
  verifier(corps().value.startsWith('{Civilité du destinataire},') && corps().value.includes('{Civilité de l’élève} {NOM de l’élève}') && !verif(), '« Corriger » et « Les écrire en clair » réparent le texte', corps().value);
  // Droits : un profil sans l'intendance ne lit pas ces informations
  I("S._dr = S.droits; S.droits = Object.assign({}, S.droits, { Intendance: 'Aucun' })"); saisir(A, corps(), 'Montant : {pension_annuelle}'); await sleep(100);
  verifier(/ton profil n’ouvre pas/.test(verif()) && J("varsPubli(courrierPubli(), selectionPubli('resps').dests[0])").pension_annuelle === '', 'sans droit « Intendance » : champ signalé et laissé vide');
  I('S.droits = S._dr'); await clic(A, '#pp-annuler', 300);
  verifier(I("remplirPubli('{salutation}', varsPubli(courrierPubli(), destExemplePubli(), [champDeJeton('salutation')]))") === 'Madame', 'les anciens courriers avec {salutation} fonctionnent toujours');

  titre('Sans classe d’examen');
  I("S._ex = S.classes.map(c => c.examen); S.classes.forEach(c => { c.examen = ''; })"); A.S.exaOnglet = 'inscriptions'; A.ouvrir('examens'); await sleep(300);
  verifier(!!A.d.querySelector('#vue .etat-vide') && /Administration › Classes/.test(A.T('#vue .etat-vide')), 'message qui explique où régler les classes d’examen');
  I('S.classes.forEach((c, i) => { c.examen = S._ex[i]; })');

  titre('Bilan');
  const ex = exceptions(A); verifier(!ex.length, 'aucune exception pendant le parcours', JSON.stringify(ex.slice(0, 3)));
  await sleep(300); verifier(!rejets.length, 'aucune promesse rejetée sans traitement', rejets.slice(0, 2).join(' | '));
  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
