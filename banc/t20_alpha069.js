// Banc alpha 0.69 : modules de facturation négatifs (aides) et réservés à des élèves choisis, publipostage (champs écrits en clair,
// colonnes des tableaux de travail, modules, lettre et courriel), notes entre services (panneau, notifications, corbeille, droits)
const path = require('path');
const { creer, sleep, rejets } = require('./banc.js');
const { js, html, resultats: RESULTATS } = require('./fichiers.js');
const OUT = path.join(RESULTATS, 'a069'); require('fs').mkdirSync(OUT, { recursive: true });
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 400) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
const clic = async (E, sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
const saisir = (E, el, v, type = 'input') => { el.value = v; el.dispatchEvent(new E.w.Event(type, { bubbles: true })); };
const touche = (E, el, key, o = {}) => el.dispatchEvent(new E.w.KeyboardEvent('keydown', { key, bubbles: true, ...o }));
const lignes = (db, t) => (db[t] ? db[t].id.map((_, i) => Object.fromEntries(Object.keys(db[t]).map(k => [k, db[t][k][i]]))) : []);

(async () => {
  const A = creer({ js, html, sortie: OUT }); await A.demarrer(); await sleep(500);
  const I = s => A.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`));
  A.S.adminOnglet = 'installation'; A.ouvrir('admin'); await sleep(150); A.d.querySelector('#adm-email').value = 'proprietaire@educagri.fr'; await clic(A, '#adm-installer', 2000);
  A.S.adminOnglet = 'utilisateurs'; A.ouvrir('admin'); await sleep(300);
  A.d.querySelector('#nv-lot').value = 'int ; int@educagri.fr ; Intendance\ninf ; inf@educagri.fr ; Infirmier\nprof ; prof@educagri.fr ; Enseignant';
  await clic(A, '#nv-lot-ajouter', 600);
  verifier(!!A.db.Notes_services && ['Le', 'Auteur', 'Email', 'Service', 'Texte', 'Dossier', 'Lu_par', 'Supprime_le', 'Supprime_par'].every(c => c in A.db.Notes_services), 'installation : table Notes_services créée avec ses colonnes');
  await I('chargerUneFois(chargerPension)'); await sleep(200);

  titre('Modules de facturation : une aide, pour des élèves choisis');
  A.S.ongletTarifs = 'tarifs'; A.ouvrir('tarifs'); await sleep(400);
  const ongletT = [...A.d.querySelectorAll('#vue [role=tab]')].find(b => /^Tarifs/.test(b.textContent.trim())); if (ongletT) await clic(A, ongletT, 300);
  const k0 = Number(I('S.brouillonTarifs ? S.brouillonTarifs.modules.length : S.tarifs.modules.length'));
  await clic(A, '#mod-ajouter', 400);
  saisir(A, A.d.querySelector(`[data-k="modules.${k0}.nom"]`), 'Aide du fonds social');
  await clic(A, `[data-mod-type="${k0}|aide"]`, 300);
  saisir(A, A.d.querySelector(`[data-k="modules.${k0}.montant"]`), '40');
  const B = () => J(`S.brouillonTarifs.modules[${k0}]`);
  verifier(B().aide === true && B().montant === -40 && /Aide de 40,00\s€ déduite/.test([...A.d.querySelectorAll('.module-resume')].pop().textContent), 'type « Aide déduite » : le montant saisi devient une déduction', JSON.stringify(B()));
  await clic(A, `[data-mod-cible="${k0}|eleves"]`, 300);
  verifier(!!A.d.querySelector(`[data-mod-cherche="${k0}"]`) && !A.d.querySelector(`[data-mod="${k0}|classes|${A.S.classes[0].nom}"]`), '« Des élèves choisis » remplace les cases de classes par la recherche d’élèves');
  const ins = J("trierEleves(S.eleves.filter(estInscrit)).map(e => ({ id: e.id, d: String(e[COL.dossier]), n: e[COL.nom], c: e[COL.classe] }))");
  const e1 = ins[0], e2 = ins.find(x => x.c !== e1.c);
  let q = A.d.querySelector(`[data-mod-cherche="${k0}"]`); saisir(A, q, e1.n.slice(0, 5)); await sleep(100);
  const res = A.d.querySelector(`[data-mod-resultats="${k0}"]`);
  verifier(!res.hidden && res.querySelectorAll('[data-mod-ajout]').length >= 1, 'la recherche propose les élèves inscrits', res.textContent);
  await clic(A, res.querySelector(`[data-mod-ajout="${k0}|${e1.d}"]`) || res.querySelector('[data-mod-ajout]'), 300);
  q = A.d.querySelector(`[data-mod-cherche="${k0}"]`); saisir(A, q, e2.n); await sleep(100); touche(A, q, 'Enter'); await sleep(300);
  verifier(B().eleves.includes(e1.d) && B().eleves.length === 2 && A.d.querySelectorAll(`.module-eleves .puce-eleve`).length >= 2, 'deux élèves de classes différentes ajoutés (clic et Entrée)', JSON.stringify(B().eleves));
  const e2d = B().eleves.find(d => d !== e1.d);
  const sel = A.d.querySelector(`[data-mod-classe-entiere="${k0}"]`); const cEntiere = [...sel.options].map(o => o.value).filter(Boolean).find(c => c !== e1.c && c !== e2.c);
  saisir(A, sel, cEntiere, 'change'); await sleep(300);
  const nCl = Number(I(`S.eleves.filter(e => estInscrit(e) && e[COL.classe] === ${JSON.stringify(cEntiere)}).length`));
  verifier(B().eleves.length === 2 + nCl, '« + toute une classe » ajoute tous ses élèves', `${B().eleves.length} / ${2 + nCl}`);
  for (const d of B().eleves.filter(d => d !== e1.d && d !== e2d)) await clic(A, `[data-mod-retirer="${k0}|${d}"]`, 120);
  verifier(B().eleves.length === 2, 'retrait des élèves un par un');
  await clic(A, '#tar-enregistrer', 1200);
  const M = J(`S.tarifs.modules.find(m => m.nom === 'Aide du fonds social')`);
  verifier(M && M.aide && M.montant === -40 && M.cible === 'eleves' && M.eleves.length === 2 && /Aide du fonds social/.test(A.db.Pension_parametres.Valeur.join('')), 'module enregistré dans Pension_parametres (aide, élèves choisis)');
  const ligneP = d => J(`calculPension(S.eleves.find(e => String(e[COL.dossier]) === ${JSON.stringify(d)})).lignes.map(l => [l.modules[${JSON.stringify(M.id)}] ?? null, l.total, l.dues])`);
  const L1 = ligneP(e1.d), autre = ins.find(x => x.c === e1.c && x.d !== e1.d);
  verifier(L1.some(l => l[0] === -40) && ligneP(autre.d).every(l => l[0] === null), 'l’aide est déduite pour l’élève choisi, pas pour un camarade de classe', JSON.stringify([L1, autre && ligneP(autre.d)]));
  A.ouvrir('pension'); await sleep(500);
  verifier([...A.d.querySelectorAll('#vue table.pension thead th')].some(t => t.textContent.trim() === 'Autres frais et aides'), 'pensions : colonne « Autres frais et aides »');
  // un module « élèves choisis » sans élève ne s'enregistre pas
  A.ouvrir('tarifs'); await sleep(300); if (ongletT) { const o = [...A.d.querySelectorAll('#vue [role=tab]')].find(b => /^Tarifs/.test(b.textContent.trim())); if (o) await clic(A, o, 200); }
  await clic(A, '#mod-ajouter', 300); const k1 = k0 + 1; saisir(A, A.d.querySelector(`[data-k="modules.${k1}.nom"]`), 'Vide'); await clic(A, `[data-mod-cible="${k1}|eleves"]`, 300);
  await clic(A, '#tar-enregistrer', 500);
  verifier(/ajoute au moins un élève/.test(A.T('#erreur')) && !J('S.tarifs.modules').some(m => m.nom === 'Vide'), 'un module « élèves choisis » sans élève est refusé avec une explication', A.T('#erreur'));
  await clic(A, '#tar-annuler', 300); A.d.querySelector('#erreur').innerHTML = '';

  titre('Publipostage : des champs écrits en clair');
  A.S.ppCourrier = 'courrier:courrier-familles'; A.S.ppBlocs = { texte: true, mail: true }; A.ouvrir('publipostage'); await sleep(900);
  const corps = () => A.d.querySelector('[data-pp="corps"]');
  verifier(corps().value.startsWith('{Civilité du destinataire},') && corps().value.endsWith('{Formule de politesse}'), 'le courrier aux familles commence par {Civilité du destinataire} et finit par {Formule de politesse}');
  verifier([...A.d.querySelectorAll('.mod-bloc > summary > strong')].map(x => x.textContent).join('|') === 'Destinataires|Lettre (PDF)|Courriel', 'blocs « Lettre (PDF) » et « Courriel »');
  const ta = corps(); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
  await clic(A, '.pp-champs[data-pp-champs="corps"] [data-pp-groupe="eleve"]', 150);
  A.d.querySelector('.pp-champs[data-pp-champs="corps"] [data-var="Prénom de l’élève"]').click(); await sleep(150);
  verifier(corps().value.endsWith('{Prénom de l’élève}'), 'une puce écrit le champ en clair : {Prénom de l’élève}');
  const dst = 'selectionPubli(\'resps\').dests[0]';
  verifier(I(`remplirPubli('{Prénom de l’élève}|{prenom de l\\'eleve}|{eleve_prenom}|{appel}|{salutation}|{Civilité du destinataire}', varsPubli(courrierPubli(), ${dst}))`).split('|').every((v, i, T) => v && !/[{}]/.test(v) && (i < 3 ? v === T[0] : v === T[3])),
    'l’ancien nom, le nom en clair (avec ou sans accents ni majuscules) donnent la même valeur');
  saisir(A, corps(), '{appel},\n\nNous informons que {eleve_prenom} {Prenom de l eleve} …'); await sleep(150);
  const verif = () => A.T('[data-pp-verif="corps"]');
  verifier(/anciens noms de champs/.test(verif()) && /Champ inconnu/.test(verif()) && /\{Prénom de l’élève\}/.test(verif()), 'anciens noms signalés (ils fonctionnent), faute de frappe signalée avec une proposition', verif());
  await clic(A, '[data-pp-verif="corps"] [data-pp-clair]', 150);
  await clic(A, '[data-pp-verif="corps"] [data-pp-remplacer]', 150);
  verifier(corps().value === '{Civilité du destinataire},\n\nNous informons que {Prénom de l’élève} {Prénom de l’élève} …' && !verif(), '« Les écrire en clair » et « Corriger » réparent le texte', JSON.stringify(corps().value));
  // Courriel : reprend la lettre par défaut, ou son propre message
  verifier(A.d.querySelector('#pp-mail-lettre').checked && !A.d.querySelector('[data-pp="corpsMail"]'), 'courriel : « reprend le texte de la lettre » coché, pas de second texte à écrire');
  const ml = J(`mailPubli(courrierPubli(), ${dst})`);
  verifier(/^(Madame|Monsieur)/.test(ml.corps) && !/\*\*|\{/.test(ml.corps) && /Information aux familles/.test(ml.sujet), 'le message du courriel est le texte de la lettre, rempli, sans mise en forme', JSON.stringify(ml).slice(0, 200));
  await clic(A, '#pp-mail-lettre', 400);
  verifier(!!A.d.querySelector('[data-pp="corpsMail"]') && !!A.d.querySelector('.pp-champs[data-pp-champs="corpsMail"]'), 'décochée : un message propre au courriel, avec ses champs');
  await clic(A, '#pp-annuler', 300);
  // un courrier d'origine personnalisé avant l'alpha 0.69 garde son propre courriel ; sans courriel propre, il reprend la lettre
  const perso = d => I(`(() => { const sav = S.modeles; S.modeles = new Map([['courrier:courrier-familles', { d: ${JSON.stringify(d)} }]]); const c = courriersPublipostage().find(x => x.cle === 'courrier:courrier-familles'); S.modeles = sav; return JSON.stringify([c.d.mailLettre, corpsMailDe(c.d)]); })()`);
  verifier(perso({ corps: 'Lettre', corpsMail: 'Mon courriel' }) === JSON.stringify([false, 'Mon courriel']) && JSON.parse(perso({ corps: 'Lettre', corpsMail: '' }))[0] === true,
    'courrier personnalisé avant l’alpha 0.69 : son courriel propre est conservé, sinon le courriel reprend la lettre');

  titre('Publipostage : colonnes des tableaux de travail et modules');
  await I(`(async () => { await appliquerActions([['AddRecord', T_TAB, null, { Nom: 'Sortie ski', Config: JSON.stringify({ sources: [], colonnes: [{ id: 'c1', nom: 'Acompte versé', type: 'texte' }, { id: 'c2', nom: 'Autorisation', type: 'case' }], classes: [], regimes: [] }), Modifie_le: '' }]]);
    await chargerTableaux(); const t = S.tableaux.find(x => x.nom === 'Sortie ski'), e = S.eleves.find(x => String(x[COL.dossier]) === ${JSON.stringify(e1.d)});
    await appliquerActions([['AddRecord', T_VAL, null, { Tableau: t.id, Dossier: String(e[COL.dossier]), Colonne: 'c1', Valeur: '45 €' }], ['AddRecord', T_VAL, null, { Tableau: t.id, Dossier: String(e[COL.dossier]), Colonne: 'c2', Valeur: 'true' }]]);
    await chargerTableaux(); })()`); await sleep(300);
  A.ouvrir('publipostage'); await sleep(600);
  await clic(A, '.pp-champs[data-pp-champs="corps"] [data-pp-groupe="tableaux"]', 200);
  const pt = A.T('.pp-champs[data-pp-champs="corps"] .pp-puces');
  verifier(/Sortie ski/.test(pt) && /Acompte versé/.test(pt) && !!A.d.querySelector('.pp-champs[data-pp-champs="corps"] [data-var="Sortie ski › Acompte versé"]'), 'groupe « Tableaux de travail » : une puce par colonne, rangée sous le nom du tableau', pt);
  const Ve = J(`varsPubli(courrierPubli(), destinatairesPubli(S.eleves.find(x => String(x[COL.dossier]) === ${JSON.stringify(e1.d)}), 'resps')[0], ['Sortie ski › Acompte versé', 'Sortie ski › Autorisation', 'Module : Aide du fonds social'].map(champDeJeton))`);
  verifier(Ve['tab:' + I("S.tableaux.find(x => x.nom === 'Sortie ski').id") + ':c1'] === '45 €' && Object.values(Ve).includes('oui') && Object.values(Ve).includes('40,00 €'),
    'valeurs de l’élève : cellule du tableau, case cochée en « oui », module d’aide de l’année', JSON.stringify(Ve).slice(0, 300));

  titre('Notes entre services');
  A.S.service = null; A.ouvrir('menu'); await sleep(400);
  verifier(!!A.d.querySelector('#vue .notes-accueil #acc-notes') && !!A.d.querySelector('#barre-notes'), 'accueil : carte « Notes entre services » ; barre : bouton « Notes »');
  await clic(A, '#acc-notes-ecrire', 300);
  const t = () => A.d.querySelector('#notes-tiroir');
  verifier(t() && t().classList.contains('dsc-tiroir') && A.d.activeElement && A.d.activeElement.id === 'note-texte', 'le panneau s’ouvre à droite, le curseur dans le message');
  saisir(A, A.d.querySelector('#note-service'), 'intendance', 'change'); saisir(A, A.d.querySelector('#note-texte'), 'La famille a appelé pour le transport, merci de la rappeler.');
  const nomE1 = I(`(e => \`\${maj(e[COL.nom])} \${e[COL.prenom] || ''} · \${courtClasse(e[COL.classe] || '')}\`)(S.eleves.find(x => String(x[COL.dossier]) === ${JSON.stringify(e1.d)}))`);
  saisir(A, A.d.querySelector('#note-eleve'), nomE1); await clic(A, '#note-envoyer', 800);
  let N = lignes(A.db, 'Notes_services').filter(r => r.Service !== '_abonnement');
  verifier(N.length === 1 && N[0].Service === 'intendance' && N[0].Dossier === e1.d && N[0].Email === 'proprietaire@educagri.fr' && N[0].Lu_par === '[]', 'note enregistrée : service, élève concerné, auteur posé par Grist', JSON.stringify(N[0]));
  saisir(A, A.d.querySelector('#note-service'), 'infirmerie', 'change'); saisir(A, A.d.querySelector('#note-texte'), 'Note confidentielle pour l’infirmerie.'); await clic(A, '#note-envoyer', 800);
  saisir(A, A.d.querySelector('#note-service'), 'tous', 'change'); saisir(A, A.d.querySelector('#note-texte'), 'Réunion de rentrée jeudi.'); await clic(A, '#note-envoyer', 800);
  verifier(/Envoyées/.test(A.T('#notes-tiroir [aria-selected="true"]')) && t().querySelectorAll('.note-item').length === 3, 'après l’envoi : l’onglet « Envoyées » montre les notes');
  await clic(A, '#notes-fermer', 300);

  // Une personne de l'intendance, une de l'infirmerie, un enseignant (règles Grist appliquées)
  const session = async email => { const E = creer({ js, html, db: A.db, formules: A.formules, sortie: OUT, utilisateur: { email, nom: email.split('@')[0], acces: 'editors' } }); E.activerACL(); await E.demarrer(); await sleep(700); return E; };
  const INT = await session('int@educagri.fr');
  verifier(INT.d.querySelector('#barre-notes .badge-notes').textContent === '2' && !INT.d.querySelector('#barre-notes .badge-notes').hidden, 'intendance : le compteur annonce 2 notes à lire (la sienne et « tout le monde »)', INT.T('#barre-notes'));
  verifier(/2 non lues/.test(INT.T('#vue .notes-accueil')) && /transport/.test(INT.T('#vue .notes-accueil')), 'accueil de l’intendance : la carte montre les notes à lire');
  verifier(!INT.w.__W.evalInterne('JSON.stringify(S.notes)').includes('confidentielle'), 'la note adressée à l’infirmerie n’est pas lue par l’intendance (règle Grist)');
  await clic(INT, '#barre-notes', 300);
  const ti = () => INT.d.querySelector('#notes-tiroir');
  verifier(!ti().querySelector('details.notes-ecrire').open, 'des notes à lire : le formulaire « Écrire une note » reste replié au-dessus de la liste');
  verifier(ti().querySelectorAll('.note-item.non-lue').length === 2 && /2 notes à lire/.test(INT.T('#notes-titre')), 'panneau : « Pour moi », 2 notes non lues');
  const idT = lignes(A.db, 'Notes_services').find(r => /transport/.test(r.Texte)).id;
  await clic(INT, `[data-note-ouvrir="${idT}"]`, 700);
  verifier(JSON.parse(lignes(A.db, 'Notes_services').find(r => r.id === idT).Lu_par).includes('int@educagri.fr') && INT.T('#barre-notes .badge-notes') === '1', 'ouvrir la note la marque comme lue : le compteur baisse');
  verifier(!!ti().querySelector(`.note-item.ouverte[data-note="${idT}"]`) && /concerne/.test(INT.T(`[data-note="${idT}"]`)), 'la note ouverte montre tout le texte et l’élève concerné');
  if (ti().querySelector('[data-note-lue]')) await clic(INT, ti().querySelector('[data-note-lue]'), 600);
  verifier(INT.d.querySelector('#barre-notes .badge-notes').hidden && !ti().querySelector('.note-item.non-lue'), '« Marquer comme lue » : plus rien à lire, le compteur disparaît');
  // corbeille : supprimer, restaurer
  await clic(INT, `[data-note-suppr="${idT}"]`, 200); await clic(INT, `[data-note-oui="${idT}"]`, 700);
  verifier(!!lignes(A.db, 'Notes_services').find(r => r.id === idT).Supprime_le && !ti().querySelector(`[data-note="${idT}"]`), 'supprimer : la note quitte la liste (confirmation demandée)');
  await clic(INT, '[data-note-filtre="corbeille"]', 300);
  verifier(!!ti().querySelector(`[data-note="${idT}"] [data-note-restaurer]`) && !ti().querySelector(`[data-note="${idT}"] [data-note-suppr]`), 'corbeille : la note s’y trouve, restaurable ; seul l’auteur ou l’administration l’efface pour de bon');
  await clic(INT, `[data-note-restaurer="${idT}"]`, 700);
  verifier(!lignes(A.db, 'Notes_services').find(r => r.id === idT).Supprime_le, 'restaurer : la note revient');
  // Mes services : un enseignant ne reçoit pas la note de l'intendance… sauf s'il suit ce service
  const PROF = await session('prof@educagri.fr');
  verifier(PROF.T('#barre-notes .badge-notes') === '1', 'enseignant : seule la note « tout le monde » est à lire', PROF.T('#barre-notes'));
  await clic(PROF, '#barre-notes', 300); await clic(PROF, '#notes-mes-services', 200);
  PROF.d.querySelector('[data-note-abo="intendance"]').checked = true; await clic(PROF, '#notes-abo-ok', 800);
  verifier(PROF.T('#barre-notes .badge-notes') === '2' && lignes(A.db, 'Notes_services').some(r => r.Service === '_abonnement' && r.Email === 'prof@educagri.fr' && /intendance/.test(r.Texte)), '« Mes services » : en suivant l’intendance, il reçoit aussi ses notes');
  await clic(PROF, '#notes-tout-lu', 800);
  verifier(PROF.d.querySelector('#barre-notes .badge-notes').hidden, '« Tout marquer comme lu »');
  const INF = await session('inf@educagri.fr');
  verifier(INF.T('#barre-notes .badge-notes') === '2' && INF.w.__W.evalInterne('JSON.stringify(S.notes)').includes('confidentielle'), 'infirmerie : elle lit sa note confidentielle');
  // l'auteur voit qui a lu
  await A.w.__W.evalInterne('chargerNotes()'); await sleep(200); await clic(A, '#barre-notes', 300); await clic(A, '[data-note-filtre="envoyees"]', 200);
  verifier(/lue par 2 personnes/.test(A.T(`[data-note="${idT}"]`)), 'l’auteur voit combien de personnes ont lu sa note', A.T(`[data-note="${idT}"]`));
  // effacer définitivement (auteur)
  await clic(A, `[data-note-suppr="${idT}"]`, 200); await clic(A, `[data-note-oui="${idT}"]`, 600); await clic(A, '[data-note-filtre="corbeille"]', 200);
  await clic(A, `[data-note-suppr="${idT}"]`, 200); await clic(A, `[data-note-oui="${idT}"]`, 700);
  verifier(!lignes(A.db, 'Notes_services').some(r => r.id === idT), 'l’auteur efface définitivement une note de la corbeille');
  verifier(J('REGLES.find(b => b.tables.includes(T_NOTES)).regles.length') === 3, 'règle Grist de la table des notes fournie (onglet Règles Grist)');

  titre('Bilan');
  const ex = [A, INT, PROF, INF].flatMap(exceptions); verifier(!ex.length, 'aucune exception pendant le parcours', JSON.stringify(ex.slice(0, 3)));
  await sleep(300); verifier(!rejets.length, 'aucune promesse rejetée sans traitement', rejets.slice(0, 2).join(' | '));
  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
