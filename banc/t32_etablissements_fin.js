// Banc « autres établissements », fin du groupe P52 à P75 (docs/PROPOSITIONS.md) : ce qui traversait plusieurs modules.
// Règles « qui est concerné » par une autorisation et en-têtes des cahiers (P64, module 16), plus aucun rang d'autorisation (P56, modules 06, 16, 24),
// service des notes d'un profil créé par l'établissement (P67, module 27), effectifs d'octobre d'une classe renommée (P69, module 21),
// colonnes FREGATA du calcul des pensions (P70, module 13), formule de la colonne « Élève » sans numéro de démarche (P54, P55, module 14),
// libellés des week-ends et des périodes (P60, P72, P75), aide (P74).
// Aucune donnée réelle : les classes, profils et effectifs d'essai sont inventés ici.
const fs = require('fs'), path = require('path');
const { creer, sleep } = require('./banc.js');
const { js, html, resultats: RESULTATS } = require('./fichiers.js');
const { dbNeutre } = require('./neutre_db.js');
const OUT = path.join(RESULTATS, 'etab_fin'); fs.mkdirSync(OUT, { recursive: true });
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 600) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const essai = async (nom, f) => { try { await f(); } catch (e) { verifier(false, `${nom} : l’essai va au bout`, e && e.stack || e); } };
const SRC = path.join(__dirname, '..', 'src', 'js'), module_ = n => fs.readdirSync(SRC).filter(f => f.startsWith(`${n}_`)).sort().map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('');
// P114 à P118 : un module et ses modules « bis » ou « ter » (17 et 17 bis, 19 et 19 bis…) sont lus ensemble ; les listes de modules ci-dessous
// citent aussi ceux qui ont reçu du code des modules contrôlés (01, 02, 05, 06, 07, 08, 13, 19 bis, 23), pour que chaque contrôle porte au moins sur le même code qu'avant.
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
const clic = async (E, sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
const param = (E, table, cle) => { const T = E.db[table]; if (!T) return undefined; const i = T.Cle.indexOf(cle); return i < 0 ? undefined : T.Valeur[i]; };
const D = Number(process.env.DELAI) || 600;   // attente après une écriture

(async () => {
  // ----- le document de Beauregard, tel que le banc le reproduit, tables du widget installées -----
  const A = creer({ js, html, sortie: OUT }); await A.demarrer(); await sleep(700);
  const I = s => A.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`));
  A.S.adminOnglet = 'installation'; A.ouvrir('admin'); await sleep(400);
  A.d.querySelector('#adm-email').value = 'proprietaire@educagri.fr'; await clic(A, '#adm-installer', 1800);
  // ----- un autre établissement, dont la synchronisation ne donne pas le numéro de la démarche -----
  const dbN = dbNeutre(); dbN.Sync_metadata.demarche_number = [''];
  const N = creer({ js, html, db: dbN, source: 'Demarche_150389_champs', utilisateur: { email: 'direction@autre-lycee.fr', nom: 'direction', acces: 'owners' }, sortie: OUT }); await N.demarrer(); await sleep(700);
  const IN = s => N.w.__W.evalInterne(s), JN = s => JSON.parse(IN(`JSON.stringify(${s})`));

  // ===================================================================
  titre('P56 · Plus aucune autorisation désignée par son rang');
  await essai('P56', async () => {
    const rangs = ['03', '06', '15', '23', '28', '02', '07', '08', '13', '19'].filter(n => /AUTORISATIONS\[\d+\]|AUTS\[\d+\]|AUTS\.slice\(/.test(module_(n)));
    verifier(!rangs.length, 'modules 03, 06, 16, 24 et 29 (et 02, 07, 08, 13, 19 bis, qui ont reçu du code des modules 06, 15 et 28) : ni « AUTORISATIONS[n] », ni « AUTS[n] », ni « AUTS.slice »', rangs.join(', '));
    verifier(J('!Array.isArray(AUT_COURTS) && Object.keys(AUT_COURTS).sort().join()') === J('AUTORISATIONS.map(a => a[2]).sort().join()'), 'libellés courts de départ rangés par clé d’autorisation');
    verifier(J('raisonNonConcerne(colAut("majeurInterlocuteur"))') === ' : mineur toute l’année' && J('raisonNonConcerne(colAut("repasMercredi"))') === ' : externe' && J('raisonNonConcerne(colAut("photos"))') === ''
      && J('raisonNonConcerne(COL.vehicule)') === '', 'fiche : « mineur toute l’année » et « externe » suivent la règle de l’autorisation, plus son rang');
  });

  // ===================================================================
  titre('P64 · « Qui est concerné » : réglage de la vie scolaire, valeurs de départ de l’établissement pilote');
  await essai('P64', async () => {
    // les règles de départ donnent, élève par élève, le résultat des règles écrites dans le code avant la proposition
    const ecarts = J(`(() => { const avant = (e, c) => (c === colAut('presentMatin') || c === colAut('presentSoir')) ? estEncadre(e) : c === colAut('sortieSansCours') ? !estPostBac(e[COL.classe])
      : c === colAut('repasMercredi') ? (!!e[COL.regime] && !estCategorie(e, 'externe')) : c === colAut('majeurInterlocuteur') ? majeurDansAnnee(e) : true;
      let n = 0, vus = 0; S.eleves.forEach(e => AUTS.forEach(a => { vus++; if (concerne(e, a.c) !== avant(e, a.c)) n++; })); return [n, vus]; })()`);
    verifier(ecarts[0] === 0 && ecarts[1] > 100, `sans réglage : mêmes élèves concernés qu’avant (${ecarts[1]} cas comparés)`, String(ecarts[0]));
    verifier(JSON.stringify(J('S.reglesConcerne || {}')) === '{}', 'aucun réglage enregistré au départ');
    A.ouvrir('autorisations'); await sleep(700);
    const sels = () => [...A.d.querySelectorAll('#a-concerne select[data-concerne]')], selDe = k => sels().find(s => s.dataset.concerne === k);
    verifier(!!A.d.querySelector('#a-concerne') && !A.d.querySelector('#a-concerne').open && sels().length === J('AUTS.filter(a => cleAut(a.c)).length') && sels().length >= 10,
      'page Autorisations : bloc replié « Qui est concerné par chaque autorisation », une liste par autorisation de départ', String(sels().length));
    verifier(selDe('presentMatin').value === 'encadrees' && selDe('sortieSansCours').value === 'hors-postbac' && selDe('repasMercredi').value === 'hors-externes' && selDe('majeurInterlocuteur').value === 'majeurs'
      && selDe('photos').value === 'tous' && /réglage de départ/.test(selDe('sortieSansCours').selectedOptions[0].textContent), 'les listes montrent les règles de départ');
    const pb = J('(S.eleves.find(e => estInscrit(e) && estPostBac(e[COL.classe])) || {}).id');
    verifier(!!pb && J(`concerne(S.eleves.find(e => e.id === ${pb}), colAut('sortieSansCours'))`) === false, 'au départ, un élève de classe post-bac n’est pas concerné par la sortie sans cours');
    const s1 = selDe('sortieSansCours'); s1.value = 'tous'; A.ev(s1, 'change'); await sleep(D + 400);
    const enr = JSON.parse(param(A, 'Parametres_vie_scolaire', 'vie_scolaire') || 'null');
    verifier(enr && JSON.stringify(enr.concerne) === '{"sortieSansCours":"tous"}' && J(`concerne(S.eleves.find(e => e.id === ${pb}), colAut('sortieSansCours'))`) === true,
      'règle changée : enregistrée dans Parametres_vie_scolaire (clé « vie_scolaire », champ « concerne ») et appliquée', JSON.stringify(enr));
    verifier(A.d.querySelector('#a-concerne').open && /1 règle modifiée/.test(A.T('#a-concerne summary')) && selDe('sortieSansCours').value === 'tous', 'le bloc reste ouvert et annonce « 1 règle modifiée »');
    // relu au chargement, avec les autres réglages de la vie scolaire
    I('S.reglesConcerne = null'); await I('chargerPlans()'); await sleep(300);
    verifier(J('S.reglesConcerne.sortieSansCours') === 'tous', 'réglage relu avec les réglages de la vie scolaire (chargerPlans)');
    // (relecture) écriture refusée : la règle d'avant reste appliquée, et le message parle de la règle, pas des créneaux
    I('vueAutorisations()'); await sleep(300);
    I('window.__pe = paramEcrire; paramEcrire = async () => { throw new Error("refus d’essai"); }');
    const s9 = selDe('repasMercredi'); s9.value = 'tous'; A.ev(s9, 'change'); await sleep(D + 400);
    I('paramEcrire = window.__pe');
    const enr9 = JSON.parse(param(A, 'Parametres_vie_scolaire', 'vie_scolaire') || 'null');
    verifier(/Enregistrement de la règle impossible : refus d’essai/.test(A.erreurAffichee()) && !/créneaux/.test(A.erreurAffichee()), 'écriture refusée : « Enregistrement de la règle impossible »', A.erreurAffichee());
    verifier(JSON.stringify(J('S.reglesConcerne')) === '{"sortieSansCours":"tous"}' && JSON.stringify(enr9.concerne) === '{"sortieSansCours":"tous"}' && selDe('repasMercredi').value === 'hors-externes' && J('regleConcerne("repasMercredi")') === 'hors-externes',
      '… la règle refusée n’est appliquée ni en mémoire ni à l’écran', JSON.stringify(J('S.reglesConcerne')));
    I('erreur("")');
    // les autres réglages de la même clé ne sont pas perdus, et un réglage mal formé est ignoré
    await I(`enregistrerParamVS(() => { S.classesEncadrees = [ORDRE_CLASSES[0]]; })`); await sleep(D);
    const enr2 = JSON.parse(param(A, 'Parametres_vie_scolaire', 'vie_scolaire'));
    verifier(JSON.stringify(enr2.concerne) === '{"sortieSansCours":"tous"}' && Array.isArray(enr2.classesEncadrees), 'un autre réglage de la vie scolaire enregistré ensuite garde les règles');
    I('lireParamVS({ concerne: { sortieSansCours: "n’importe quoi", photos: ["tous"], inconnue: "tous" } })');
    verifier(JSON.stringify(J('S.reglesConcerne')) === '{}' && J(`concerne(S.eleves.find(e => e.id === ${pb}), colAut('sortieSansCours'))`) === false, 'réglage mal formé : règles de départ, sans erreur');
    I('lireParamVS({ concerne: "texte" })'); verifier(JSON.stringify(J('S.reglesConcerne')) === '{}', 'réglage qui n’est pas un objet : règles de départ');
    await I('chargerPlans()'); await sleep(200); A.ouvrir('autorisations'); await sleep(500);
    const s2 = selDe('sortieSansCours'); s2.value = 'hors-postbac'; A.ev(s2, 'change'); await sleep(D + 400);
    const enr3 = JSON.parse(param(A, 'Parametres_vie_scolaire', 'vie_scolaire'));
    verifier(!('concerne' in enr3) && JSON.stringify(J('S.reglesConcerne')) === '{}', 'retour à la règle de départ : le champ « concerne » n’est plus écrit', JSON.stringify(enr3));
    await I(`enregistrerParamVS(() => { S.classesEncadrees = null; })`); await sleep(D);
    // réservé à qui modifie la vie scolaire
    I('window.__d = S.droits; S.droits = { ...(S.droits || PROFILS_DEFAUT.Administrateur), Vie_scolaire: "Lecture" }; vueAutorisations()');
    verifier(!A.d.querySelector('#a-concerne'), 'profil en lecture sur la vie scolaire : pas de réglage proposé');
    I('S.droits = window.__d; vueAutorisations()');
    verifier(J('TABLE_PARAM.vie_scolaire') === 'Parametres_vie_scolaire', 'aucune table ni colonne ajoutée : champ de la clé « vie_scolaire » existante');
  });

  await essai('P64 · en-têtes', async () => {
    verifier(J('entetePresence("presentMatin", "long")') === 'Présent dès 8h (10h lundi)' && J('entetePresence("presentSoir", "long")') === 'Présent jusqu’à 17h (16h vendredi)'
      && J('entetePresence("presentMatin", "court")') === 'Présent 8h' && J('entetePresence("presentSoir", "court")') === 'Présent 17h'
      && J('entetePresence("presentMatin")') === 'Présent dès 8h' && J('entetePresence("presentSoir")') === 'Présent jusqu’à 17h',
      'Beauregard : en-têtes du cahier d’étude identiques (écran, PDF, CSV), tirés de la question reliée', J('entetePresence("presentMatin", "long")'));
    A.ouvrir('cahiers'); await sleep(700); await clic(A, '[data-cahier="etude"]', 500);
    const th = [...A.d.querySelectorAll('#vue table.cahier thead th')].map(x => x.textContent.trim());
    verifier(th.includes('Présent dès 8h (10h lundi)') && th.includes('Présent jusqu’à 17h (16h vendredi)') && /« présent dès 8h » et « présent jusqu’à 17h »/.test(A.T('#vue')),
      'Beauregard · cahier d’étude : colonnes et note inchangées', th.join(' | ') + ' // ' + A.T('#vue').slice(0, 300));
    A.S.cahier = null;
    A.ouvrir('autorisations'); await sleep(400);
    verifier(/par exemple ceux qui doivent être présents dès 8h, ou qui ne doivent pas sortir/.test(A.T('#vue')), 'Beauregard · page Autorisations : phrase d’introduction inchangée');
    I('window.__h = HORAIRES_AUT; HORAIRES_AUT = {}');
    verifier(J('entetePresence("presentMatin", "court")') === 'Présent matin' && J('entetePresence("presentSoir", "court")') === 'Présent soir', 'question sans horaire : en-têtes sans heure (« Présent matin », « Présent soir »)');
    I('HORAIRES_AUT = window.__h');
    verifier(!/8h|17h/.test(JN('entetePresence("presentMatin", "long") + entetePresence("presentSoir", "court") + AUTS.map(a => a.court).join()')) || /\d+h/.test(JN('JSON.stringify(HORAIRES_AUT)')),
      'autre établissement : pas d’heure de Beauregard dans les en-têtes', JN('entetePresence("presentMatin", "long")'));
    verifier(J('chapitresAide().viesco[2].some(q => /présent dès 8h \\/ jusqu’à 17h/.test(q[0]))') && J('faqAdaptee(aideEtab()) === FAQ'), 'Beauregard : l’aide du widget est inchangée');
    I('window.__e = ETAB; ETAB = { ...ETAB, aide: { lien: "https://docs.exemple.fr/widget" } }');
    verifier(J('Object.values(chapitresAide()).some(c => c[2].some(q => /documentation complète/.test(q[0]) && /https:\\/\\/docs\\.exemple\\.fr\\/widget/.test(q[1])))'), 'P74 : « Où se trouve la documentation complète ? » cite le lien saisi par l’établissement');
    I('ETAB = window.__e');
    verifier(J('REGLAGES_SERVICES.some(r => r[0] === "aide")'), 'P74 : la liste de mise en place renvoie vers l’aide « Notre établissement »');
  });

  // ===================================================================
  titre('P67 · Notes entre services : le service du profil décide des notes reçues');
  await essai('P67', async () => {
    I('window.__s = { profil: S.profil, droits: S.droits, proprio: S.proprio, actifs: S.profilsActifs, abos: S.notesAbos, sp: S.servicesProfils }; S.notesAbos = new Map(); S.proprio = false; S.profilsActifs = true; S.servicesProfils = null;');
    const pour = (p, d) => { I(`S.profil = ${JSON.stringify(p)}; S.droits = ${JSON.stringify(d)};`); return J('mesServicesNotes()').join(); };
    verifier(pour('Surveillant', { Vie_scolaire: 'Modification', Eleves: 'Lecture' }) === 'viesco' && J('pourMoi({ service: "viesco" })') === true && J('pourMoi({ service: "intendance" })') === false,
      'profil « Surveillant » créé par l’établissement (vie scolaire en modification) : il reçoit les notes de la vie scolaire');
    verifier(pour('Gestionnaire', { Intendance: 'Modification' }) === 'intendance' && pour('Lecteur', { Eleves: 'Lecture' }) === '', 'profil « Gestionnaire » : intendance ; profil sans domaine en modification : « Tout le monde » seulement');
    const memes = J('Object.keys(PROFILS_DEFAUT).filter(p => { S.profil = p; S.droits = PROFILS_DEFAUT[p]; return mesServicesNotes().join() !== SERVICES_DU_PROFIL[p].join(); })');
    verifier(!memes.length, 'les huit profils de départ gardent leur service', memes.join(', '));
    I('S.servicesProfils = { Surveillant: "infirmerie" }');
    verifier(pour('Surveillant', { Vie_scolaire: 'Modification' }) === 'infirmerie', 'le réglage « Service des notes » du profil passe avant');
    I('S.notesAbos = new Map([[moiNotes(), { services: ["direction"] }]])');
    verifier(J('mesServicesNotes()').join() === 'direction', 'le choix personnel (« Mes services ») reste prioritaire');
    I('S.notesAbos = new Map(); S.servicesProfils = null; S.profil = "compte non déclaré"; S.droits = tous("Aucun");');
    verifier(J('mesServicesNotes()').length === 0, 'compte non déclaré : aucun service');
    I('S.proprio = true'); verifier(J('mesServicesNotes()').join() === 'administration', 'propriétaire : administration, comme avant');
    I('const s = window.__s; S.profil = s.profil; S.droits = s.droits; S.proprio = s.proprio; S.profilsActifs = s.actifs; S.notesAbos = s.abos; S.servicesProfils = s.sp;');
    verifier(['26', '02'].every(n => !/SERVICES_DU_PROFIL\[S\.profil\]/.test(module_(n))), 'module 27 : plus de lecture directe du service par le nom du profil (ni dans le module 02, qui a reçu du code du module 26)');
  });

  // ===================================================================
  titre('P69 · Classe renommée dans l’administration : ses effectifs d’octobre suivent');
  await essai('P69', async () => {
    const ecrireOct = async o => { await I(`(async () => paramEcrire('effectifs_octobre_classes', ${JSON.stringify(JSON.stringify(o))}, (await paramLire('effectifs_octobre_classes')).ligne))()`); await sleep(D); };
    await ecrireOct({ '2024-2025': { 'ANC A': 21, AUTRE: 9, 'NOUV C': 4, 'ANC C': 5 }, '2023-2024': { 'ANC A': 19, 'ANC C': 6 }, _classes: ['ANC A'] });
    const lire = () => JSON.parse(param(A, 'Parametres_generaux', 'effectifs_octobre_classes'));
    const m1 = await I(`renommerOctobre([['ANC A', 'NOUV A'], ['SANS EFFECTIF', 'X']])`); await sleep(D);
    verifier(/rangés sous le nouveau libellé/.test(m1) && lire()['2024-2025']['NOUV A'] === 21 && lire()['2023-2024']['NOUV A'] === 19 && !('ANC A' in lire()['2024-2025']) && lire()['2024-2025'].AUTRE === 9 && !(lire()._classes || []).includes('ANC A'),
      'libellé court changé : les effectifs des années passées passent sous le nouveau libellé, les autres classes ne bougent pas', m1 + ' ' + JSON.stringify(lire()));
    const avant = JSON.stringify(lire()), m2 = await I(`renommerOctobre([['ANC C', 'NOUV C']])`); await sleep(D);
    verifier(/Fusionner avec une classe actuelle/.test(m2) && JSON.stringify(lire()) === avant, 'les deux libellés ont un effectif la même année : rien n’est mélangé, le message renvoie au bouton de fusion', m2);
    verifier(await I(`renommerOctobre([])`) === '' && await I(`renommerOctobre([['JAMAIS VUE', 'Y']])`) === '' && JSON.stringify(lire()) === avant, 'aucun effectif sous l’ancien libellé : rien n’est écrit, pas de message');
    I('window.__d = S.droits; S.droits = { ...(S.droits || PROFILS_DEFAUT.Administrateur), Statistiques: "Lecture" }');
    const m3 = await I(`renommerOctobre([['ANC C', 'TOUT NEUF']])`); await sleep(200);
    verifier(/Fusionner avec une classe actuelle/.test(m3) && JSON.stringify(lire()) === avant, 'sans le droit Statistiques en modification : rien n’est écrit, renvoi au bouton de fusion');
    I('S.droits = window.__d');
    // par l'écran : Administration › Classes, libellé court changé puis « Enregistrer »
    const [nom, court] = J('[S.classes[0].nom, S.classes[0].court]');
    await ecrireOct({ '2024-2025': { [court]: 17 } });
    A.S.adminOnglet = 'classes'; A.S.classesBrouillon = null; A.ouvrir('admin'); await sleep(600);
    const champ = A.d.querySelector('[data-cl-court="0"]'); champ.value = 'RENOM 1'; A.ev(champ, 'input');
    await clic(A, '#cl-enregistrer', D + 900);
    verifier(lire()['2024-2025']['RENOM 1'] === 17 && !(court in lire()['2024-2025']) && J('S.classes[0].court') === 'RENOM 1', `Administration › Classes : « ${court} » renommée, son effectif d’octobre est rangé sous le nouveau libellé`, JSON.stringify(lire()));
    const c2 = A.d.querySelector('[data-cl-court="0"]'); c2.value = court; A.ev(c2, 'input'); await clic(A, '#cl-enregistrer', D + 900);
    verifier(lire()['2024-2025'][court] === 17 && J('S.classes[0].nom') === nom, 'libellé remis : l’effectif revient sous son libellé d’origine');
    await ecrireOct({});
  });

  // ===================================================================
  titre('P70 · Pensions : colonnes FREGATA lues par la table des en-têtes');
  await essai('P70', async () => {
    verifier(['12', '02'].every(n => !/Fv\([a-z]+, '/.test(module_(n)) && !/\/banque\/i\.test\(reg\)/.test(module_(n))), 'module 13 : plus d’en-tête FREGATA en toutes lettres, ni de mot « banque » dans infosPaiement (ni dans le module 02, qui a reçu du code du module 12)');
    const mode = f => J(`(() => { const e = S.eleves.find(x => estInscrit(x) && !x[P.paiement] && !x[COL.modePaiement]) || S.eleves.find(estInscrit), sauve = [e[P.paiement], e[COL.modePaiement]]; e[P.paiement] = ''; e[COL.modePaiement] = '';
      const r = infosPaiement(e, new Map([[String(e[COL.dossier]), ${JSON.stringify(f)}]])); e[P.paiement] = sauve[0]; e[COL.modePaiement] = sauve[1]; return [r.mode, r.source]; })()`);
    const col = h => J(`idCol(${JSON.stringify(h)})`);
    verifier(mode({ [col('Resp.Lég1 : lien resp.')]: 'Père', [col('Resp.Lég1 : Règlement')]: 'Banque-Euro', [col('Règlement')]: 'Chèque' }).join() === 'Prélevé,FREGATA', 'responsable 1 réglé par « Banque-Euro » : prélevé (colonne du responsable)');
    verifier(mode({ [col('Resp.Lég1 : lien resp.')]: 'Lui-même', [col('Resp.Lég1 : Règlement')]: 'Banque-Euro', [col('Règlement')]: 'Chèque' }).join() === 'Facturé,FREGATA', 'élève « lui-même » : c’est sa colonne « Règlement » qui est lue');
    verifier(mode({ [col('Resp.Lég1 : lien resp.')]: 'Mère' }).join() === 'À définir,', 'colonne « Règlement » absente de l’export : mode à définir, sans erreur');
    verifier(J('enteteResp(1, "reglement")') === 'Resp.Lég1 : Règlement' && J('EF.reglement') === 'Règlement' && J('REGLEMENT_PRELEVE_FREGATA.test("Banque-Euro")'), 'ces en-têtes sont ceux de la table du module 09, contrôlés à l’import');
  });

  // ===================================================================
  titre('P54, P55 · Formule de la colonne « Élève » : aucune table d’un autre établissement');
  await essai('P55', async () => {
    const reste = fs.readdirSync(SRC).filter(f => /143979/.test(fs.readFileSync(path.join(SRC, f), 'utf8')));
    verifier(!reste.length, 'plus aucun « 143979 » dans les modules du widget', reste.join(', '));
    verifier(/Demarche_143979_champs\.lookupOne/.test(J('FORMULE_ELEVE')) && J('formuleEleve() === FORMULE_ELEVE'), 'Beauregard : formule identique, avec la table de la démarche lue dans la synchronisation');
    verifier(JN('NUM_DEMARCHE') === '' && /Demarche_<numéro>_champs/.test(JN('FORMULE_ELEVE')), 'numéro de démarche inconnu : la formule porte le repère « <numéro> »');
    const av = N.appels.actions, r = await IN('colonneEleveCalculee(T_INT, true)');
    verifier(r === false && N.appels.actions === av, 'numéro inconnu : aucune formule n’est écrite dans Grist (elle citerait une table qui n’existe pas)');
  });

  // ===================================================================
  titre('P60, P72, P75 · Libellés qui suivent les réglages');
  await essai('P60', async () => {
    verifier(J('LIB_TABLE[T_WE]') === 'week-ends BTS' && J('motPeriode({ nom: "T2" })') === 'Trimestre' && J('motPeriode({ nom: "Semestre 1" })') === 'Période' && J('motPeriode(null)') === 'Période',
      'Beauregard : « week-ends BTS » et « Trimestre T2 » comme avant ; une période au nom libre est dite « Période »');
    I('window.__t = S.tarifs; S.tarifs = { ...(S.tarifs || {}), weekendClasses: [ORDRE_CLASSES[0]] }');
    verifier(J('LIB_TABLE[T_WE]') === 'week-ends', 'public des week-ends choisi dans Tarifs : « week-ends » tout court dans le journal des annulations');
    I('S.tarifs = window.__t');
  });

  // ===================================================================
  titre('Ensemble');
  verifier(!exceptions(A).length && !exceptions(N).length, 'aucune erreur sur les deux documents', [...exceptions(A), ...exceptions(N)].map(x => x.msg).join(' | '));

  console.log(`\n=== ${ok} vérifications réussies, ${ko} en échec ===`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
