// Banc des propositions du couloir C (docs/PROPOSITIONS.md) : consultation seule (P2, P13), sauvegarde et « Mon accès » (P5), installation hors
// « ↶ Annuler » (P15), messages d'état et d'erreur (P18), premiers pas (P19, P20, P21), adresse d'un utilisateur (P23), corbeille (P25),
// mode de l'espace Élèves mémorisé (P27), « ← Retour » (P47), visite guidée (P51).
// Aucune donnée réelle : les comptes et les noms d'essai sont inventés ici.
const { creer, sleep } = require('./banc.js');
const { js, html } = require('./fichiers.js');
const { dbFormulaireB, SOURCE_B } = require('./formulaire_b.js');
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 600) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const D = Number(process.env.DELAI) || 600;   // attente après une écriture
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
const outils = E => { const I = s => E.w.__W.evalInterne(s);
  return { I, J: s => JSON.parse(I(`JSON.stringify(${s})`)),
    clic: async (sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); },
    changer: async (el, v, t = D) => { if (typeof el === 'string') el = E.d.querySelector(el); if (!el) throw new Error('champ introuvable'); el.value = v; el.dispatchEvent(new E.w.Event('change', { bubbles: true })); await sleep(t); } }; };
const essai = async (nom, fn) => { try { await fn(); } catch (e) { verifier(false, `${nom} : le scénario va au bout`, e && e.stack || e); } };
const lignes = (db, t) => (db[t] ? db[t].id.map((_, i) => Object.fromEntries(Object.keys(db[t]).map(k => [k, db[t][k][i]]))) : []);

(async () => {
  const A = creer({ js, html }); await A.demarrer(); await sleep(700);
  const { I, J, clic, changer } = outils(A);

  // ===================================================================
  titre('P18 · Messages d’état et d’erreur : durée, fermeture, lecteurs d’écran');
  await essai('P18', async () => {
    const et = A.d.querySelector('#etat'), er = A.d.querySelector('#erreur');
    verifier(et.getAttribute('aria-live') === 'polite' && et.getAttribute('role') === 'status' && er.getAttribute('role') === 'alert', 'zones déclarées : état en aria-live="polite", erreur en role="alert"');
    I('erreur("Essai du bandeau")');
    verifier(A.erreurAffichee() === 'Essai du bandeau' && er.textContent === 'Essai du bandeau' && !!A.d.querySelector('#erreur-fermer') && /Fermer/.test(A.d.querySelector('#erreur-fermer').getAttribute('aria-label')),
      'bandeau d’erreur : le texte reste le message seul, un bouton « Fermer ce message » l’accompagne', er.textContent);
    await clic('#erreur-fermer', 50);
    verifier(!A.erreurAffichee() && er.style.display === 'none', 'le ✕ ferme le bandeau d’erreur');
    verifier(J('dureeEtat("Établissement enregistré")') === 8000 && J('dureeEtat("x".repeat(200))') === 18000 && J('dureeEtat("x".repeat(900))') === 30000,
      'durée d’un message d’état : 8 s au moins, plus pour un message long, 30 s au plus');
    verifier(J('dureeEtat("Installation…")') === 0 && J('dureeEtat("Annulation...")') === 0 && J('dureeEtat("")') === 0, 'un message de travail en cours (« … ») reste jusqu’au message suivant');
    // l'effacement, sans attendre 8 secondes : les longues minuteries sont raccourcies le temps de l'essai
    const st = A.w.setTimeout; A.w.setTimeout = (f, d, ...a) => st(f, d >= 8000 ? 40 : d, ...a);
    I('etat("Message d’essai")'); const affiche = A.T('#etat'); await sleep(150);
    verifier(affiche === 'Message d’essai' && A.T('#etat') === '' && et.title === '', 'le message d’état s’efface de lui-même');
    I('etat("Travail en cours…")'); await sleep(150);
    verifier(A.T('#etat') === 'Travail en cours…', '« Travail en cours… » n’est pas effacé');
    I('etat("Premier")'); I('etat("Second message")'); await sleep(20); const second = A.T('#etat'); await sleep(130);
    verifier(second === 'Second message' && A.T('#etat') === '', 'un nouveau message repart pour sa propre durée');
    A.w.setTimeout = st; I('etat("")');
  });

  // ===================================================================
  titre('P27 · L’espace Élèves rouvre sur le dernier mode choisi');
  const idEleve = J('trierEleves(S.eleves.filter(estInscrit))[0].id'), idAutre = J('trierEleves(S.eleves.filter(estInscrit))[1].id');
  await essai('P27', async () => {
    A.ouvrir('eleves'); await sleep(300);
    verifier(A.S.modeEleves === 'effectifs', 'première ouverture : les effectifs, comme avant');
    await clic('#vers-fiches', 300); A.ouvrir('menu'); await sleep(200); A.ouvrir('eleves'); await sleep(300);
    verifier(A.S.modeEleves === 'fiches' && !!A.d.querySelector('#annuaire'), '« Fiches élèves » choisi, puis retour dans l’espace : les fiches', A.S.modeEleves);
    verifier(J('JSON.parse(localStorage.getItem(cleFiltres())).modeElevesMemo') === 'fiches' && J('FILTRES_MEMO.includes("modeElevesMemo")'), 'le choix est rangé avec les filtres mémorisés, par personne');
    await clic('#vers-effectifs', 300); A.ouvrir('menu'); await sleep(200);
    I(`ouvrirFiche(${idEleve})`); await sleep(300);
    verifier(A.S.page === 'eleves' && A.S.modeEleves === 'fiches' && A.S.selection === idEleve && A.S.modeElevesMemo === 'effectifs', 'une fiche ouverte depuis l’accueil ne change pas le mode mémorisé', A.S.modeElevesMemo);
    A.ouvrir('menu'); await sleep(200); A.ouvrir('eleves'); await sleep(300);
    verifier(A.S.modeEleves === 'effectifs' && !A.S.classeListe, '… l’espace rouvre donc sur les effectifs');
    A.S.modeElevesMemo = 'nimporte'; A.ouvrir('menu'); A.S.modeEleves = 'fiches'; A.S.ficheDirecte = true; A.ouvrir('eleves'); await sleep(300);
    verifier(A.S.modeEleves === 'effectifs', 'une valeur mémorisée inconnue retombe sur les effectifs');
  });

  // ===================================================================
  titre('P47 · « ← Retour » ramène à l’endroit quitté');
  await essai('P47', async () => {
    const retour = async () => clic('#barre-retour', 400);
    const classe = J('S.eleves.find(e => e.id === ' + idEleve + ')[COL.classe]');
    A.ouvrir('menu'); await sleep(200); I('S.pilePages = []'); A.ouvrir('eleves'); await sleep(300);
    I(`S.classeListe = ${JSON.stringify(classe)}; vueEleves()`); await sleep(300);
    verifier(!A.d.querySelector('#barre-retour').disabled && J('S.pilePages.length') === 2, 'la liste d’une classe ouverte depuis les effectifs : l’endroit quitté est mémorisé', J('S.pilePages.map(p => p.page)'));
    I(`ouvrirFiche(${idEleve}, 'familles')`); await sleep(300);
    I(`choisir(${idAutre})`); await sleep(200);
    A.ouvrir('stats'); await sleep(500);
    await retour();
    verifier(A.S.page === 'eleves' && A.S.modeEleves === 'fiches' && A.S.selection === idAutre && A.S.onglet === 'familles' && !!A.d.querySelector('#fiche'), 'depuis les statistiques : retour sur la fiche de l’élève quitté, même onglet', `${A.S.page} ${A.S.modeEleves} ${A.S.selection} ${A.S.onglet}`);
    await retour();
    verifier(A.S.page === 'eleves' && A.S.modeEleves === 'effectifs' && A.S.classeListe === classe, 'retour encore : la liste de la classe (elle n’est plus sautée)', `${A.S.modeEleves} ${A.S.classeListe}`);
    await retour();
    verifier(A.S.page === 'eleves' && A.S.modeEleves === 'effectifs' && !A.S.classeListe, 'puis le tableau des effectifs');
    await retour();
    verifier(A.S.page === 'menu' && J('S.pilePages.length') === 0 && A.d.querySelector('#barre-retour').disabled, 'puis l’accueil ; la pile est vide, le bouton se grise');
    // éléments disparus entre-temps
    I(`S.pilePages.push({ page: 'eleves', service: null, ctx: { modeEleves: 'fiches', classeListe: null, selection: 987654321, onglet: 'eleve', fStatutE: 'tous', q: '', fClasse: '', fRegime: '' } }); rendreBarre()`);
    await retour();
    verifier(A.S.page === 'eleves' && A.S.modeEleves === 'fiches' && A.S.selection === null && !!A.d.querySelector('#annuaire') && !A.erreurAffichee(), 'élève disparu : retour sur les fiches, sans élève choisi ni erreur', `${A.S.page} ${A.S.selection}`);
    A.ouvrir('menu'); await sleep(200); I(`S.pilePages.push({ page: 'tableau', service: null, ctx: { tableauId: 987654321 } }); rendreBarre()`);
    await retour(); await sleep(400);
    verifier(A.S.page === 'tableaux' && !A.erreurAffichee(), 'tableau supprimé : retour sur la liste des tableaux', A.S.page);
    A.ouvrir('menu'); await sleep(200); I(`S.pilePages.push({ page: 'plans', service: 'viesco', ctx: { planCourant: 'plan-disparu', planTemp: { id: 987654321, titre: 'x' } } }); rendreBarre()`);
    await retour(); await sleep(700);
    verifier(A.S.page === 'plans' && !A.S.planTemp && !A.S.planCourant && !A.erreurAffichee(), 'plan disparu : retour sur le choix des plans', `${A.S.page} ${A.S.planCourant}`);
    A.ouvrir('menu'); await sleep(200); I('S.pilePages = []; S.lieuAffiche = null');
  });

  // ===================================================================
  titre('P51 · Visite guidée : un élément absent n’est plus attendu 4 secondes');
  await essai('P51', async () => {
    A.ouvrir('menu'); await sleep(300);
    verifier(J('pageEnAffichage()') === false && J('DELAI_ELEMENT_VISITE') <= 1000 && J('PLAFOND_ELEMENT_VISITE') === 4000, 'page au repos : rien en cours d’affichage ; délai court, plafond de 4 s gardé');
    I(`VISITE.essai = { id: 'essai', titre: 'Essai', dans: 'ici', etapes: [{ p: 'menu', t: 'Départ', x: 'a' }, { p: 'menu', sel: '#element-qui-n-existe-pas', t: 'Absent', x: 'b' }, { p: 'menu', t: 'Présent', x: 'c' }] }`);
    I('lancerVisite("essai")'); await sleep(300);
    const t0 = Date.now(); I('actionVisite("suiv")');
    let h = ''; while (Date.now() - t0 < 5000) { h = A.T('#visite h2'); if (h === 'Présent') break; await sleep(40); }
    const dt = Date.now() - t0;
    verifier(h === 'Présent' && dt >= 500 && dt < 2000, `étape dont l’élément manque : passée en ${dt} ms (4 secondes avant)`, `${h} ${dt}`);
    I('fermerVisite(false)');
    // tant que la page se charge, on attend (jusqu'au plafond) : un élément qui arrive tard n'est pas sauté
    I(`VISITE.essai.etapes[1].sel = '#element-tardif'`);
    I('lancerVisite("essai")'); await sleep(300);
    I(`$('#vue').insertAdjacentHTML('afterbegin', '<p class="vide" id="attente-essai">Chargement…</p>')`);
    verifier(J('pageEnAffichage()') === true, '« Chargement… » à l’écran : la page est en cours d’affichage');
    I('actionVisite("suiv")'); await sleep(1300);
    const pendant = A.d.querySelector('#visite').classList.contains('visite-attente');
    I(`$('#attente-essai').outerHTML = '<p id="element-tardif">Arrivé</p>'`); await sleep(300);
    verifier(pendant && A.T('#visite h2') === 'Absent', 'page encore en chargement après 1,3 s : la visite attend, puis montre l’élément arrivé', `${pendant} ${A.T('#visite h2')}`);
    I('fermerVisite(false); delete VISITE.essai'); A.ouvrir('menu'); await sleep(200);
  });

  // ===================================================================
  titre('P15 · L’installation ne remplit pas « ↶ Annuler »');
  await essai('P15', async () => {
    I(`S.annulations.push({ libelle: 'essai du banc', le: new Date(), actions: [], tables: [] })`);
    A.S.adminOnglet = 'installation'; A.ouvrir('admin'); await sleep(300);
    A.d.querySelector('#adm-email').value = A.utilisateur.email; await clic('#adm-installer', 2600);
    const U = lignes(A.db, 'Utilisateurs');
    verifier(/Installation terminée/.test(A.T('#etat')) && U.length === 1 && U[0].Profil === 'Administrateur' && lignes(A.db, 'Droits_profils').length >= 5, 'installation faite comme avant : profils de départ, administrateur inscrit', A.T('#etat') + ' ' + A.erreurAffichee());
    verifier(J('S.annulations.map(a => a.libelle)').join('|') === 'essai du banc', '« ↶ Annuler » ne propose aucun ajout de l’installation ; l’annulation d’avant reste', J('S.annulations.map(a => a.libelle)').join(' | '));
    I('S.annulations.pop(); majBoutonAnnuler()');
    verifier(A.d.querySelector('#annuler-derniere').hidden, 'le bouton « ↶ Annuler » reste caché après l’installation');
    verifier(!lignes(A.db, 'Corbeille').length, 'rien dans la corbeille');
    await clic('[data-adm="installation"]', 500); await clic('#adm-installer', 2600);
    verifier(J('S.annulations.length') === 0 && lignes(A.db, 'Utilisateurs').length === 1, '« Compléter l’installation » : toujours rien à annuler, pas de doublon');
  });

  // ===================================================================
  titre('P23 · Adresse modifiée dans la liste des utilisateurs');
  await essai('P23', async () => {
    A.S.adminOnglet = 'utilisateurs'; A.ouvrir('admin'); await sleep(400);
    A.d.querySelector('#nv-nom').value = 'Agent Essai'; A.d.querySelector('#nv-email').value = 'agent.essai@exemple.fr'; await clic('#nv-ajouter', D);
    const U = () => lignes(A.db, 'Utilisateurs'), id = (U().find(u => u.Email === 'agent.essai@exemple.fr') || {}).id;
    const champ = () => A.d.querySelector(`[data-usr="${id}"][data-champ="Email"]`);
    verifier(!!id && !!champ(), 'utilisateur d’essai ajouté');
    await changer(champ(), 'agent.essai-exemple.fr');
    verifier(/invalide/.test(A.erreurAffichee()) && U().find(u => u.id === id).Email === 'agent.essai@exemple.fr' && champ().value === 'agent.essai@exemple.fr', 'adresse mal formée : refusée, rien d’enregistré, l’adresse d’origine revient dans la case', A.erreurAffichee());
    await changer(champ(), A.utilisateur.email.toUpperCase());
    verifier(/déjà déclarée/.test(A.erreurAffichee()) && U().find(u => u.id === id).Email === 'agent.essai@exemple.fr', 'doublon (majuscules différentes) : refusé', A.erreurAffichee());
    I('erreur("")'); await changer(champ(), 'Agent.Essai@exemple.fr');
    verifier(!A.erreurAffichee() && U().find(u => u.id === id).Email === 'Agent.Essai@exemple.fr', 'changer la casse de sa propre adresse : accepté (pas un doublon de soi-même)', A.erreurAffichee());
    await changer(champ(), 'agent.nouveau@exemple.fr');
    verifier(!A.erreurAffichee() && U().find(u => u.id === id).Email === 'agent.nouveau@exemple.fr', 'adresse correcte : enregistrée');
    await changer(A.d.querySelector(`[data-usr="${id}"][data-champ="Nom"]`), 'Agent Renommé');
    verifier(U().find(u => u.id === id).Nom === 'Agent Renommé', 'le nom se modifie toujours librement');
    A.d.querySelector('#nv-email').value = 'AGENT.NOUVEAU@exemple.fr'; await clic('#nv-ajouter', D);
    verifier(/déjà déclarée/.test(A.erreurAffichee()) && U().length === 2, '« Ajouter » : mêmes contrôles qu’avant (doublon refusé)');
    A.d.querySelector('#nv-email').value = 'sans-arobase'; await clic('#nv-ajouter', D);
    verifier(/invalide/.test(A.erreurAffichee()) && U().length === 2, '« Ajouter » : adresse mal formée refusée');
    I('erreur("")');
  });

  // ===================================================================
  titre('P5 · Élèves sans dossier : sauvegarde et « Mon accès »');
  await essai('P5', async () => {
    const hors = J('T_HORS');
    verifier(J('TABLES_WIDGET().includes(T_HORS)'), `la table ${hors} figure dans la liste des tables sauvegardées`);
    A.ouvrir('acces'); await sleep(900);
    const l = [...A.d.querySelectorAll('#vue table.travail tr')].find(tr => tr.textContent.includes(hors));
    verifier(!!l && /lisible/.test(l.textContent) && /Élèves/.test(l.textContent), `« Mon accès » teste aussi ${hors} (domaine Élèves)`, l && l.textContent);
    // une sauvegarde plus ancienne, sans cette table, la laisse telle quelle à la restauration
    const v = J(`(() => { const r = verifierSauvegarde({ format: 'gestion-eleves-sauvegarde', tables: { Utilisateurs: { id: [1], Email: ['x@exemple.fr'], Nom: ['x'], Profil: ['Administrateur'] } } }); return Object.keys(r.tables || {}); })()`);
    verifier(Array.isArray(v) && !v.includes(hors), 'restauration d’une sauvegarde sans cette table : elle n’est pas touchée', JSON.stringify(v));
  });

  // ===================================================================
  titre('P25 · Corbeille : plus de promesse de vidage automatique');
  await essai('P25', async () => {
    A.ouvrir('corbeille'); await sleep(600);
    const t = A.T('#vue .intro');
    verifier(/gardé ici jusqu’à la purge par l’administration, proposée après 30 jours/.test(t) && !/gardé ici 30 jours/.test(t), 'texte de la page Corbeille corrigé', t.slice(0, 200));
    verifier(!/restent 30 jours dans la corbeille/.test(js) && /jusqu’à sa purge par l’administration \(proposée après 30 jours\)/.test(js), 'texte de la visite guidée corrigé de même');
  });

  // ===================================================================
  titre('P21 · « Premiers pas » ne désigne plus que la mise en place');
  await essai('P21', async () => {
    verifier(J('VISITE.accueil.titre') === 'Découverte de l’interface' && J('VISITES[0].id') === 'accueil', 'la visite de l’interface s’appelle « Découverte de l’interface » ; son identifiant (préférences enregistrées) ne change pas');
    A.S.adminOnglet = 'demarrage'; A.ouvrir('admin'); await sleep(900);
    verifier(A.T('[data-adm="demarrage"]') === 'Liste de mise en place' && ![...A.d.querySelectorAll('[data-adm]')].some(b => /Premiers pas/.test(b.textContent)), 'onglet de l’administration : « Liste de mise en place »', A.T('[data-adm="demarrage"]'));
    const etapes = [...A.d.querySelectorAll('ol.premiers-pas > li')].map(li => li.querySelector('strong').textContent);
    // alpha 0.73.13 (décision P133 du 8 décembre 2026) : onze étapes, « Installer OTP » ajoutée en tête (les dix d'avant sont gardées)
    verifier(etapes.length === 11 && etapes[0] === 'Installer OTP' && !etapes.some(x => /services utilisés/.test(x)) && A.d.querySelectorAll('#vue [data-pp-page]').length === 4 && !!A.d.querySelector('#vue [data-pp-page="aide"]') && !A.d.querySelector('ol.premiers-pas [data-pp-page]'),
      '« Régler les services utilisés » n’est plus une étape à cocher : quatre liens sous la liste (le quatrième, P74 : l’aide « Notre établissement »)', etapes.join(' | '));
    await clic('#vue [data-pp-page="plans"]', 700);
    verifier(A.S.page === 'plans', 'un lien de réglage ouvre toujours sa page'); A.S.adminOnglet = 'demarrage'; A.ouvrir('admin'); await sleep(900);
    // formulaire de l'établissement : une seule fabrique, une seule lecture, un seul enregistrement pour les deux écrans
    verifier(!!A.d.querySelector('.pp-form #pp-nom') && !!A.d.querySelector('.pp-form input#pp-titre') && /id="pp-nom"/.test(J('formulaireEtabHTML()')) && !/id="pp-titre"/.test(J('formulaireEtabHTML()'))
      && (js.match(/id="pp-nom"/g) || []).length === 1 && (js.match(/paramEcrire\('etablissement'/g) || []).length === 1, 'un seul formulaire de l’établissement dans le code, partagé par les deux écrans (le titre de l’accueil en plus dans l’administration)');
    A.d.querySelector('#pp-nom').value = ''; await clic('#pp-etab', 300);
    verifier(/nom de l’établissement/.test(A.erreurAffichee()), 'liste de mise en place : établissement sans nom refusé'); I('erreur("")');
    A.d.querySelector('#pp-nom').value = 'Lycée des Essais'; A.d.querySelector('#pp-ville').value = 'Testville'; A.d.querySelector('#pp-titre').value = 'Cité des Essais'; await clic('#pp-etab', 1200);
    const e = JSON.parse(lignes(A.db, 'Parametres_generaux').find(r => r.Cle === 'etablissement').Valeur);
    verifier(e.nom === 'Lycée des Essais' && e.ville === 'Testville' && e.titre === 'Cité des Essais' && /Établissement enregistré/.test(A.T('#etat')), 'liste de mise en place : établissement enregistré, titre de l’accueil compris', JSON.stringify(e));
  });

  // ===================================================================
  titre('P1 · Un seul nom pour le service des inscriptions');
  await essai('P1', async () => {
    const o1 = outils(A);
    verifier(o1.J('[SERVICE_INSCRIPTION, SERVICE_COURT]').join('|') === 'Démarche Numérique|DN' && /^https:\/\//.test(o1.J('ADRESSE_SERVICE')), 'constantes : nom long, nom court, adresse du site');
    const sansConstante = js.replace(/const SERVICE_INSCRIPTION = [^\n]*\n/, '').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
    verifier(!/Démarches Simplifiées/.test(sansConstante) && (js.match(/demarches-simplifiees\.fr/g) || []).length === 1, 'l’ancien nom n’est plus écrit dans aucun libellé ; l’adresse du site n’est écrite qu’une fois');
    verifier(!/dans DM\b|dans DS\b|sur DS\b|Corriger DM|absent de DS/.test(sansConstante), 'plus de « DS » ni de « DM » dans les libellés');
  });

  // ===================================================================
  titre('P2 et P13 · Consultation seule');
  await essai('P2', async () => {
    // côté administrateur : les boutons restent
    verifier(!!(A.d.querySelector('#pp-terminer') || A.d.querySelector('#pp-rappel')), 'administrateur : « J’ai terminé… » (ou « Afficher de nouveau le rappel ») présent');
    await clic('[data-adm="installation"]', 500);
    verifier(!!A.d.querySelector('#adm-installer') && /Compléter l’installation/.test(A.T('#adm-installer')), 'administrateur : « Compléter l’installation » présent');
    // un profil qui consulte tout sans rien modifier
    const DOM = J('DOMAINES.map(d => d[0])');
    await A.w.grist.docApi.applyUserActions([['AddRecord', 'Droits_profils', null, { Profil: 'Consultation', ...Object.fromEntries(DOM.map(d => [d, 'Lecture'])) }],
      ['AddRecord', 'Utilisateurs', null, { Email: 'consultation@exemple.fr', Nom: 'Compte de consultation', Profil: 'Consultation' }]]);
    const E = creer({ js, html, db: A.db, formules: A.formules, utilisateur: { email: 'consultation@exemple.fr', nom: 'consultation', acces: 'editors' } }); await E.demarrer(); await sleep(700);
    const o = outils(E);
    verifier(E.S.profil === 'Consultation' && o.J('niveau("Administration")') === 'Lecture', 'compte de consultation reconnu', E.S.profil);
    E.S.adminOnglet = 'installation'; E.ouvrir('admin'); await sleep(700);
    verifier(!E.d.querySelector('#adm-installer') && /consulte l’administration sans la modifier/.test(E.T('#vue')) && !!E.d.querySelector('.bandeau-lecture'), 'consultation : pas de bouton « Compléter l’installation », une phrase dit pourquoi');
    await o.clic('[data-adm="demarrage"]', 900);
    verifier(!E.d.querySelector('#pp-terminer') && !E.d.querySelector('#pp-rappel') && !!E.d.querySelector('ol.premiers-pas'), 'consultation : ni « J’ai terminé… » ni « Afficher de nouveau le rappel »');
    // boutons reconnus par leur attribut, tuiles et filtres jamais grisés
    const r = o.J(`(() => { const d = document.createElement('div');
      d.innerHTML = '<button data-map-sans-suite="1">Classé sans suite</button><button id="p-unifier">Unifier les données</button><button id="dp-reinit">Revenir au calcul automatique</button>'
        + '<button class="lien-bouton" data-we-annuler="T1">Annuler l’intégration</button><button data-ecriture>Tout autre libellé</button><button id="f-mouvements">Les appliquer maintenant</button>'
        + '<button class="tuile" data-plan="k"><strong>Nouveau plan</strong></button><button class="carte-tableau" data-plan-temp="3"><strong>Nouvelle répartition</strong></button><button data-lecture>Nouveau filtre</button><button>Voir le détail</button>'
        + '<button>Nouveau plan</button>'
        + '<select id="pp-statut"></select><select id="pp-classe"></select><select id="pp-regime"></select><input type="checkbox" id="pp-tout"><input type="checkbox" data-pp-el="1"><input type="text" id="pp-objet">';
      verrouillerLecture(d); return [...d.children].map(x => x.disabled); })()`);
    verifier(r.slice(0, 6).every(x => x === true), 'grisés : « Classé sans suite », « Unifier les données », « Revenir au calcul automatique », « Annuler l’intégration », un bouton marqué data-ecriture, les mouvements FREGATA', JSON.stringify(r.slice(0, 6)));
    verifier(r.slice(6, 10).every(x => x === false) && r[10] === true, 'P13 : la tuile d’un plan appelé « Nouveau plan » et celle d’un plan temporaire s’ouvrent ; un vrai bouton « Nouveau plan » reste grisé', JSON.stringify(r.slice(6, 11)));
    verifier(r.slice(11, 16).every(x => x === false) && r[16] === true, 'P13 : filtres du publipostage, « tout cocher » et cases des élèves laissés actifs ; les champs de saisie restent grisés', JSON.stringify(r.slice(11)));
    verifier(!/data-map-classer/.test(js), 'le nom « data-map-classer », que ne porte aucun bouton, n’est plus cité');
    // bandeau gardé quand une page se redessine d'elle-même
    E.ouvrir('stats'); await sleep(700);
    const avant = !!E.d.querySelector('#vue .bandeau-lecture');
    o.I(`$('#vue').innerHTML = '<div class="page"><h1>Page redessinée</h1><button id="essai-ecrit">Enregistrer</button></div>'`); await sleep(80);
    verifier(avant && E.d.querySelectorAll('#vue .bandeau-lecture').length === 1 && E.d.querySelector('#essai-ecrit').disabled
      && E.d.querySelectorAll('#vue .fil-espace').length === 1 && !E.d.querySelector('#vue .bandeau-lecture .fil-espace') && !!E.d.querySelector('#vue .page > .fil-espace'), 'P13 : une page qui se redessine d’elle-même retrouve le bandeau « Consultation seule » (une seule fois) ; le fil de l’espace reste dans la page, pas dans le bandeau',
      E.d.querySelector('#vue').innerHTML.slice(0, 300));
    E.ouvrir('menu'); await sleep(300);
    o.I(`$('#vue').insertAdjacentHTML('beforeend', '<p>ajout</p>')`); await sleep(80);
    verifier(!E.d.querySelector('#vue .bandeau-lecture'), 'aucun bandeau sur l’accueil');
    E.ouvrir('publipostage'); await sleep(900);
    if (E.d.querySelector('#pp-statut')) verifier(!E.d.querySelector('#pp-statut').disabled && !E.d.querySelector('#pp-classe').disabled && !E.d.querySelector('#pp-tout').disabled && [...E.d.querySelectorAll('[data-pp-el]')].every(x => !x.disabled),
      'publipostage en consultation : filtres et cases des élèves utilisables');
    else console.log('  · publipostage : pas de liste d’élèves affichée pour ce compte, filtres vérifiés sur le fragment ci-dessus');
    // (pensions : les trois boutons masqués sont vérifiés dans t27, où un détail de pension est ouvert)
    verifier(/Ton profil consulte les tableaux sans les modifier\./.test(js) && /Ce tableau t’est partagé en lecture seule\./.test(js), 'tableaux : deux messages distincts (niveau du profil, ou partage du tableau)');
    verifier(!exceptions(E).length, 'compte de consultation : aucune exception', exceptions(E).map(x => x.msg).join(' | '));
    E.fermer();
  });

  // ===================================================================
  titre('P47 (suite) · cahiers : retour sur le cahier ouvert');
  await essai('P47 cahiers', async () => {
    A.ouvrir('menu'); await sleep(200); I('S.pilePages = []'); A.ouvrir('cahiers'); await sleep(900);
    const b = A.d.querySelector('#vue [data-cahier]');
    if (!b) { console.log('  · aucun cahier proposé dans ce jeu d’essai'); return; }
    const k = b.dataset.cahier; await clic(b, 700);
    A.ouvrir('stats'); await sleep(500);
    await clic('#barre-retour', 700);
    verifier(A.S.page === 'cahiers' && A.S.cahier === k, 'depuis une autre page : retour dans le cahier quitté', `${A.S.page} ${A.S.cahier}`);
    await clic('#barre-retour', 700);
    verifier(A.S.page === 'cahiers' && !A.S.cahier, 'retour encore : le choix des cahiers', `${A.S.page} ${A.S.cahier}`);
    await clic('#barre-retour', 400);
    verifier(A.S.page === 'menu', 'puis l’accueil');
  });
  verifier(!exceptions(A).length, 'document installé : aucune exception', exceptions(A).map(x => x.msg).join(' | '));
  A.fermer();

  // ===================================================================
  titre('P19 et P20 · Premiers pas : reprise et « Vérifier de nouveau »');
  await essai('P20', async () => {
    const V = dbFormulaireB(), pleine = JSON.parse(JSON.stringify(V[SOURCE_B])); Object.keys(V[SOURCE_B]).forEach(c => { V[SOURCE_B][c] = []; });
    const Z = creer({ js, html, db: V, source: SOURCE_B }); await Z.demarrer(); await sleep(700);
    const o = outils(Z);
    verifier(Z.S.page === 'premiers' && /Bienvenue/.test(Z.T('.pp-corps h2')), 'rien de fait (aucun dossier, aucune table) : l’écran s’ouvre sur « Bienvenue »', Z.T('.pp-corps h2'));
    await o.clic('#pp-suiv', 500);
    // P133 (alpha 0.73.12) : « Commencer » ouvre d'abord « Installer OTP » (table des dossiers vide : étape à faire) ; l'étape des dossiers suit
    verifier(Z.S.ppEtape === 'otp' && !!Z.d.querySelector('#pp-otp-verifier'), 'P133 : étape « Installer OTP », avec son propre « Vérifier de nouveau »');
    await o.clic('[data-pp-etape="source"]', 500);
    verifier(Z.S.ppEtape === 'source' && !!Z.d.querySelector('#pp-verifier'), 'étape des dossiers, avec « Vérifier de nouveau »');
    let reponse = [], demandes = []; Z.w.grist.fetchSelectedTable = async opt => { demandes.push(opt); return reponse; };
    await o.clic('#pp-verifier', 500);
    verifier(Z.T('#etat') === 'Toujours aucun dossier reçu' && Z.S.ppEtape === 'source' && (demandes[0] || {}).format === 'rows', 'rien de nouveau : « Toujours aucun dossier reçu »', Z.T('#etat'));
    // la synchronisation a rempli la table entre-temps
    const rangs = pleine.id.map((_, i) => Object.fromEntries(Object.keys(pleine).map(c => [c, pleine[c][i]])));
    reponse = rangs; await o.clic('#pp-verifier', 700);
    verifier(Z.S.source.length === rangs.length && Z.T('#etat') === `${rangs.length} dossiers reçus` && /dossiers reçus/.test(Z.T('.pp-corps')) && !Z.d.querySelector('#pp-verifier') && !Z.d.querySelector('#pp-suiv').disabled,
      'dossiers arrivés : la réponse de Grist devient la liste des dossiers, l’étape est faite et le dit', `${Z.S.source.length} · ${Z.T('#etat')}`);
    verifier(o.J('S.brut.length') === rangs.length, 'même traitement qu’au chargement habituel (dossiers recalculés)');
    verifier(o.J(`lignesRecues({ id: [4, 7], a: ['x', 'y'] })`).length === 2 && o.J(`lignesRecues({ id: [4, 7], a: ['x', 'y'] })[1].a`) === 'y' && o.J('lignesRecues(null)') === null && o.J('lignesRecues("texte")') === null,
      'réponse en colonnes (API plus ancienne) convertie en lignes ; réponse inattendue ignorée');
    Z.w.grist.fetchSelectedTable = async () => { throw new Error('table source non choisie'); };
    Z.S.ppEtape = 'source'; o.I('S.source = []; recalculer(); vuePremiersPas()'); await sleep(400); await o.clic('#pp-verifier', 500);
    verifier(Z.T('#etat') === 'Toujours aucun dossier reçu' && !exceptions(Z).length, 'Grist ne répond pas : message, sans exception', Z.T('#etat'));
    Z.fermer();
  });
  await essai('P19', async () => {
    const B = creer({ js, html, db: dbFormulaireB(), source: SOURCE_B }); await B.demarrer(); await sleep(700);
    const o = outils(B);
    // P133 (alpha 0.73.12) : « Installer OTP » (faite, dossiers reçus) passe avant les tables : étape 4 sur 8 au lieu de 3 sur 7
    verifier(B.S.page === 'premiers' && B.S.ppEtape === 'tables' && /Étape 4 sur 8/.test(B.T('.pp-compteur')) && !B.S.ppCommence, 'dossiers déjà reçus : « Bienvenue » est passée, l’écran s’ouvre sur la première étape non faite (les tables)', `${B.S.ppEtape} ${B.T('.pp-compteur')}`);
    verifier(B.d.querySelector('.pp-etapes li').classList.contains('fait'), '« Bienvenue » est cochée dans la liste des étapes ; un clic la rouvre');
    await o.clic('[data-pp-etape="bienvenue"]', 400);
    verifier(B.S.ppEtape === 'bienvenue' && !!B.d.querySelector('#pp-suiv'), '« Bienvenue » reste consultable');
    await o.clic('[data-pp-etape="tables"]', 400);
    B.d.querySelector('#pp-email').value = B.utilisateur.email; await o.clic('#pp-installer', 2800);
    verifier(B.S.ppEtape === 'etablissement' && !!B.db.Utilisateurs, 'tables créées depuis les premiers pas, comme avant');
    verifier(o.J('S.annulations.length') === 0 && B.d.querySelector('#annuler-derniere').hidden, 'P15 : « ↶ Annuler » ne propose rien après « Créer les tables »', o.J('S.annulations.map(a => a.libelle)').join(' | '));
    verifier(!!B.d.querySelector('#pp-nom') && !!B.d.querySelector('#pp-ville') && !!B.d.querySelector('#pp-adresse') && !B.d.querySelector('input#pp-titre'), 'P21 : étape de l’établissement, même formulaire que la liste de mise en place (sans le titre de l’accueil)');
    await o.clic('#pp-etab-ok', 300);
    verifier(/nom de l’établissement/.test(B.erreurAffichee()), 'établissement sans nom : refusé');
    B.d.querySelector('#pp-nom').value = 'Lycée des Essais'; await o.clic('#pp-etab-ok', 900);
    verifier(B.S.ppEtape === 'annee' && lignes(B.db, 'Parametres_generaux').some(r => r.Cle === 'etablissement' && /Lycée des Essais/.test(r.Valeur)), 'établissement enregistré, étape suivante');
    // rechargement du widget en cours de mise en place : on reprend où on s'était arrêté
    const C = creer({ js, html, db: B.db, formules: B.formules, source: SOURCE_B }); await C.demarrer(); await sleep(900);
    verifier(C.S.page === 'premiers' && C.S.ppEtape === 'annee', 'après un rechargement : reprise à l’étape de l’année scolaire, sans « Commencer → »', C.S.ppEtape);
    verifier(!exceptions(B).length && !exceptions(C).length, 'aucune exception', [...exceptions(B), ...exceptions(C)].map(x => x.msg).join(' | '));
    B.fermer(); C.fermer();
  });

  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
