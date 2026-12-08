// =====================================================================
// 27. Visite guidée (alpha 0.70) : une visite par espace (accueil, Élèves, Statistiques, Tableaux, Intendance,
// Vie scolaire, Secrétariat, Infirmerie, Administration). Chaque étape ouvre la bonne page, éclaire un élément
// réel de l'écran et l'explique dans une bulle. La visite est proposée la première fois qu'on entre dans un
// espace, et se relance depuis l'aide ou la carte « Visite guidée » du bas de l'espace (P130).
// Ce que chacun a vu est rangé dans la table des notes (ligne « _visites » par personne, comme « _abonnement ») ;
// sans cette table, le navigateur s'en souvient.
// =====================================================================
// Étape : p (page à ouvrir), svc (accueil d'un service), prep (état à poser avant d'ouvrir), sel (élément à éclairer ;
// absent = bulle au centre ; union : éclaire ensemble tous les éléments trouvés), secours (élément introuvable : bulle au centre plutôt que passer l'étape), t (titre), x (texte), si (condition),
// fin (nettoyage en quittant la visite à cette étape)
// Visite des tableaux : seul un tableau ouvert dans l'éditeur au lancement de la visite est mis de côté (S.brouillonAvantVisite) puis rendu tel quel
const brouillonVisite = () => { S.brouillon = { id: null, nom: '', classes: [], regimes: [], cible: 'classes', eleves: [], sources: ['nom', 'prenom', 'classe'], colonnes: [{ id: nouvelId(), nom: '', type: 'texte', choix: '' }],
  dossier: '', proprietaire: { email: S.moi || '', profil: S.profil || '' }, partage: { mode: 'tous', lecture: [], modification: [] }, couleur: '', visite: true }; };
// constat 119 (alpha 0.73.3) : la visite garde l'élève déjà ouvert ; le premier inscrit seulement à défaut (pas toujours la même fiche réelle)
const premierInscrit = () => (trierEleves(S.eleves.filter(estInscrit))[0] || S.eleves[0] || {}).id;
const VISITES = [
  { id: 'accueil', titre: 'Découverte de l’interface', dans: 'dans l’interface', etapes: [
    { p: 'menu', t: 'Bienvenue dans l’Interface Beau Regard', x: 'En deux minutes, voici comment te repérer. Les flèches du clavier passent d’une étape à l’autre ; Échap quitte la visite, que tu pourras relancer depuis l’aide.' },
    { p: 'menu', sel: '#barre-services', t: 'La barre', x: 'Un onglet par espace : Élèves, Statistiques, Tableaux de travail, puis les services. Tu ne vois que les espaces ouverts à ton profil.' },
    { p: 'menu', sel: '#barre-logo', t: 'Revenir à l’accueil', x: 'Le logo ramène toujours ici ; il prend la couleur de l’espace ouvert. « ← Retour » revient à la page précédente.' },
    { p: 'menu', sel: '.espaces-ibr', t: 'Les espaces', x: 'Chaque entrée ouvre un espace. Au survol, elle donne sa description et son chiffre clé.' },
    { p: 'menu', sel: '.recherche-accueil', t: 'Trouver un élève', x: 'Tape un nom, un prénom ou un numéro de dossier : Entrée ouvre la fiche du premier élève trouvé.' },
    { p: 'menu', sel: '.notes-accueil', t: 'Notes entre services', x: 'Laisse un message à un service (ou à tout le monde), avec l’élève concerné si besoin. Ceux qui le reçoivent voient un compteur rouge sur « ✉ Notes » tant qu’ils ne l’ont pas ouvert.' },
    { p: 'menu', sel: '#annuler-derniere', secours: true, t: 'Annuler', x: 'Une erreur ? Le bouton « Annuler » de la barre défait ta dernière modification ; il apparaît dès que tu as modifié quelque chose. Les lignes supprimées restent dans la corbeille jusqu’à sa purge par l’administration (proposée après 30 jours).' },
    { p: 'menu', sel: '#barre-aide', t: 'L’aide', x: 'Les réponses aux questions courantes, rangées par service, et toutes les visites guidées.' },
    { p: 'menu', t: 'À toi de jouer', x: 'Chaque espace a sa propre visite : elle te sera proposée la première fois que tu l’ouvriras.' },
  ] },
  { id: 'eleves', titre: 'Élèves', dans: 'dans l’espace Élèves', page: 'eleves', etapes: [
    { p: 'eleves', prep: () => { S.modeEleves = 'effectifs'; }, sel: '#vue table.eff', t: 'L’effectif', x: 'L’effectif de l’année par classe et par régime, à jour des dossiers d’inscription et des corrections. Un clic sur un nombre ouvre la liste des élèves.' },
    { p: 'eleves', sel: '.eff-mois', t: 'Mois par mois', x: 'L’effectif à la fin de chaque mois, avec les arrivées et les départs.' },
    { p: 'eleves', sel: '#vers-fiches', t: 'Les fiches', x: '« Fiches des élèves » ouvre l’annuaire ; « Listes par classe » prépare des listes à imprimer.' },
    { p: 'eleves', prep: () => { S.selection = S.eleves.some(x => x.id === S.selection) ? S.selection : premierInscrit(); S.edition = false; S.modeEleves = 'fiches'; S.q = ''; S.onglet = 'eleve'; }, sel: '#recherche', t: 'Chercher et filtrer', x: 'Cherche un élève par son nom, ou filtre par classe, régime et statut. Le compteur indique combien d’élèves correspondent.' },
    { p: 'eleves', sel: '#fiche [role=tablist]', t: 'La fiche de l’élève', x: 'Ses informations rangées en onglets : élève, familles, scolarité, vie scolaire, besoins particuliers, dossier scolaire. Tu ne vois que ce que ton profil permet.' },
    { p: 'eleves', sel: '#fi-modifier', t: 'Corriger une information', x: 'Les données viennent du dossier d’inscription. Une correction garde l’original, prend une date d’effet et entre dans le journal des modifications.' },
    { p: 'eleves', sel: '#fi-pdf', t: 'La fiche en PDF', x: 'Une fiche à imprimer ou à envoyer, sans les données que ton profil ne lit pas.' },
  ] },
  { id: 'stats', titre: 'Statistiques', dans: 'dans les statistiques', page: 'stats', etapes: [
    { p: 'stats', sel: '#vue [role=tablist]', t: 'Trois vues', x: 'La vue d’ensemble de l’année, l’effectif sur plusieurs années, et les effectifs d’octobre.' },
    { p: 'stats', sel: '#vue .chiffres', t: 'Les chiffres clés', x: 'Inscrits, démissions, arrivées : un clic sur un chiffre filtre la page.' },
    { p: 'stats', sel: '#vue .graphes', t: 'Les graphiques', x: 'Régimes, origines, âges, options… Clique sur une ligne pour voir les élèves concernés.' },
    { p: 'stats', sel: '#stat-classe', t: 'Une classe à la fois', x: 'Choisis une classe pour n’en voir que les chiffres.' },
    { p: 'stats', sel: '#stat-pdf', t: 'En PDF', x: 'Toute la page en PDF, mise en forme selon les modèles de documents.' },
  ] },
  { id: 'tableaux', titre: 'Tableaux de travail', dans: 'dans les tableaux de travail', page: 'tableaux', etapes: [
    { p: 'tableaux', t: 'Des listes à remplir', x: 'Un tableau de travail réunit des élèves, des informations en lecture seule et des colonnes que tu remplis : retour de documents, liste d’appel, groupes…' },
    { p: 'tableaux', sel: '#nouveau', t: 'Créer un tableau', x: 'Donne-lui un nom, choisis les élèves, les informations à afficher et les colonnes à remplir.' },
    { p: 'tableaux', sel: '#vue .grille-dossiers', t: 'Ranger', x: 'Range les tableaux dans des dossiers : glisse une carte sur un dossier pour l’y mettre.' },
    { p: 'tableaux', sel: '#tab-q', t: 'Retrouver un tableau', x: 'La recherche parcourt tous les dossiers.' },
    { p: 'editeur', si: () => peutModifier('Tableaux'), prep: () => { if (!(S.brouillon && S.brouillon.visite)) { S.brouillonAvantVisite = S.page === 'editeur' && S.brouillon ? S.brouillon : null; brouillonVisite(); } }, sel: '#vue .ed-eleves', t: 'Choisir les élèves', x: 'Par classe et régime, ou un par un : cherche chaque élève par son nom, dans n’importe quelle classe, ou ajoute toute une classe puis retire ceux qui ne sont pas concernés.', fin: () => { if (S.brouillon && S.brouillon.visite) { S.brouillon = S.brouillonAvantVisite || null; S.brouillonAvantVisite = null; } } },
    { p: 'editeur', si: () => peutModifier('Tableaux'), prep: () => { if (!S.brouillon) brouillonVisite(); }, sel: '#ed-colonnes', t: 'Les colonnes à remplir', x: 'Texte, nombre, date, case à cocher ou liste de choix. Une colonne peut ensuite servir dans un courrier (Publipostage › Tableaux de travail).', fin: () => { if (S.brouillon && S.brouillon.visite) { S.brouillon = S.brouillonAvantVisite || null; S.brouillonAvantVisite = null; } } },
    { p: 'editeur', si: () => peutModifier('Tableaux'), prep: () => { if (!S.brouillon) brouillonVisite(); }, sel: '#vue .ed-partage', t: 'Le partage', x: 'Le créateur choisit quels profils voient ou modifient le tableau.', fin: () => { if (S.brouillon && S.brouillon.visite) { S.brouillon = S.brouillonAvantVisite || null; S.brouillonAvantVisite = null; } } },
    { p: 'tableaux', prep: () => { if (S.brouillon && S.brouillon.visite) { S.brouillon = S.brouillonAvantVisite || null; S.brouillonAvantVisite = null; } }, t: 'Dans un tableau', x: 'Un onglet par classe, une recherche, et les exports PDF, Excel et CSV. Les élèves choisis s’ajoutent ou se retirent depuis le tableau lui-même (bouton « Élèves »).' },
  ] },
  { id: 'intendance', titre: 'Intendance', dans: 'à l’intendance', service: 'intendance', etapes: [
    { p: 'menu', svc: 'intendance', sel: '#vue .tuiles', t: 'L’intendance', x: 'Deux sous-espaces : les tarifs, réglés une fois par an, et les pensions, calculées pour chaque élève.' },
    { p: 'tarifs', prep: () => { S.ongletTarifs = 'remises'; }, sel: '#vue [role=tablist]', t: 'Les tarifs', x: 'Remises de stage, tarifs (régimes, trimestres, vacances, modules) et bilan par classe.' },
    { p: 'tarifs', prep: () => { S.ongletTarifs = 'tarifs'; }, sel: '#mod-ajouter', t: 'Modules de facturation', x: 'Des frais en plus de la pension (sortie, matériel…) ou une aide déduite (fonds social, collectivité…), pour des classes et des régimes ou pour des élèves choisis un par un.' },
    { p: 'tarifs', sel: '#tar-enregistrer', t: 'Enregistrer', x: 'Rien n’est pris en compte avant « Enregistrer » ; « Annuler les changements » revient aux tarifs enregistrés.' },
    { p: 'pension', sel: '#vue [role=tablist]', t: 'Les pensions', x: 'Facturation trimestre par trimestre, avoirs et régularisations, statistiques.' },
    { p: 'pension', sel: '#p-classe', t: 'Filtrer', x: 'Par classe, régime, mode de paiement, boursiers ou lot : les totaux suivent le filtre.' },
    { p: 'pension', sel: '#p-verrouiller', t: 'Verrouiller un lot', x: 'Une fois la facture partie, verrouille le lot : ses montants ne bougent plus, même si un dossier change ensuite (un avoir corrige l’écart).' },
    { p: 'pension', sel: '#p-pdf', t: 'Exporter', x: 'PDF ou CSV de la facturation affichée, pour l’agence comptable.' },
  ] },
  { id: 'viesco', titre: 'Vie scolaire', dans: 'à la vie scolaire', service: 'viesco', etapes: [
    { p: 'menu', svc: 'viesco', sel: '#vue .tuiles', t: 'La vie scolaire', x: 'Autorisations, cahiers, plans d’internat, maîtres au pair et options.' },
    { p: 'autorisations', sel: '#vue .lots', t: 'Les autorisations', x: 'Une tuile par autorisation des familles : un clic affiche les élèves concernés (par exemple ceux qui ne doivent pas sortir), à imprimer en PDF.' },
    { p: 'autorisations', sel: '#a-q', t: 'Le tableau complet', x: 'Toutes les autorisations, élève par élève, avec recherche et filtres ; « Droit à l’image » a son propre onglet.' },
    { p: 'cahiers', sel: '#vue h1', t: 'Les cahiers', x: 'Les cahiers de l’internat, de l’étude et des week-ends, prêts à imprimer.' },
    { p: 'plans', sel: '#np-creer', t: 'Les plans d’internat', x: 'Dessine les chambres une fois, place les élèves ; un plan temporaire sert aux invités et aux locations.' },
    { p: 'options', sel: '#vue [role=tablist]', t: 'Options et langues', x: 'Les options et les langues vivantes de chaque élève, par classe.' },
  ] },
  { id: 'secretariat', titre: 'Secrétariat', dans: 'au secrétariat', service: 'secretariat', etapes: [
    { p: 'menu', svc: 'secretariat', sel: '#vue .tuiles', t: 'Le secrétariat', x: 'Dossier scolaire, examens, FREGATA, modifications, conseil de discipline, publipostage et modèles de documents.' },
    { p: 'dossier', sel: '#dsc-q', t: 'Le dossier scolaire', x: 'Les pièces de chaque élève, classe par classe : une pastille par pièce, à cocher ou à relier à son scan. « Incomplets » ne garde que les dossiers à relancer.' },
    { p: 'examens', sel: '#vue [role=tablist]', t: 'Les examens', x: 'L’inscription des classes d’examen (pièces, langue, options, dispense d’EPS, fiche signée) et les aménagements d’épreuve.' },
    { p: 'fregata', sel: '#vue .f-importer', t: 'FREGATA', x: 'Importe le dernier export FREGATA : le widget le compare aux dossiers et signale les écarts.' },
    { p: 'modifs', sel: '#vue [role=tablist]', t: 'Les modifications', x: 'Les changements à reporter dans FREGATA ; coche-les et « Signaler la sélection » prépare le courriel.' },
    { p: 'publipostage', sel: '#pp-modeles', t: 'Le publipostage', x: 'Les courriers : certificats, attestations, courrier aux familles, et ceux que tu crées.' },
    { p: 'publipostage', sel: '#vue details.mod-bloc[data-bloc="texte"] > summary, #vue details.mod-bloc[data-bloc="mail"] > summary', union: true, t: 'Lettre et courriel', x: 'La lettre est le PDF imprimé ; le courriel est le message envoyé par « Courriels ». Les informations s’insèrent en clair : {Prénom de l’élève}, {Civilité du destinataire}…' },
    { p: 'publipostage', sel: '#pp-pdf', t: 'Produire', x: 'Un PDF d’une page par destinataire, ou les courriels ; l’aperçu à droite montre le vrai document.' },
    { p: 'modeles', sel: '#mod-nav', t: 'Les modèles de documents', x: 'La mise en page de chaque PDF du widget, avec un aperçu : orientation, colonnes, marges, textes.' },
  ] },
  { id: 'infirmerie', titre: 'Infirmerie', dans: 'à l’infirmerie', service: 'infirmerie', etapes: [
    { p: 'menu', svc: 'infirmerie', sel: '#vue .tuiles', t: 'L’infirmerie', x: 'Santé des élèves, listes par classe, statistiques de santé et carnet de bord. Ces données ne sont lues que par les profils autorisés.' },
    { p: 'infirmerie', prep: () => { S.infFiche = null; S.infOnglet = 'antecedents'; }, sel: '#vue [role=tablist]', t: 'Santé des élèves', x: 'Antécédents, allergies, traitements et suivi particulier : un clic sur un élève ouvre sa fiche santé (PAI, PPS, PAP, dispense d’EPS…).' },
    { p: 'infirmerie', sel: '#inf-classe', t: 'Filtrer', x: 'Par classe et par régime.' },
    { p: 'infirmerie', prep: () => { S.infFiche = null; S.infOnglet = 'listes'; }, sel: '#inf-pdf', t: 'Listes par classe', x: 'Les repères santé de chaque classe, à emporter en sortie ou en stage.' },
    { p: 'infirmerie', prep: () => { S.infFiche = null; S.infOnglet = 'carnet'; }, sel: '#vue h1', t: 'Carnet de bord', x: 'Les passages et les événements de l’infirmerie, au fil des jours.' },
  ] },
  { id: 'admin', titre: 'Administration', dans: 'dans l’administration', page: 'admin', etapes: [
    { p: 'admin', prep: () => { S.adminOnglet = 'demarrage'; }, sel: '#vue [role=tablist]', t: 'L’administration', x: 'Tous les réglages de l’établissement, onglet par onglet.' },
    { p: 'admin', sel: '#vue .premiers-pas', t: 'Liste de mise en place', x: 'Les étapes de la mise en place se cochent d’elles-mêmes ; le bouton de chaque étape ouvre le bon écran ou la marche à suivre.' },
    { p: 'admin', prep: () => { S.adminOnglet = 'utilisateurs'; }, sel: '#nv-lot', t: 'Les utilisateurs', x: 'Ajoute les personnes une par ligne : nom ; adresse ; profil. Leur adresse doit être celle de leur compte Grist.' },
    { p: 'admin', prep: () => { S.adminOnglet = 'profils'; }, sel: '#nv-prof', t: 'Profils et droits', x: 'Pour chaque profil, domaine par domaine : aucun accès, lecture ou modification.' },
    { p: 'admin', prep: () => { S.adminOnglet = 'regles'; }, sel: '#vue h2', t: 'Les règles Grist', x: 'Les conditions à recopier dans les permissions avancées de Grist, et leur vérification automatique.' },
    { p: 'admin', prep: () => { S.adminOnglet = 'formulaire'; }, sel: '#vue .fm-synthese', t: 'Le formulaire de la démarche', x: 'Trois étapes : les informations essentielles, les propositions à vérifier (« ✓ Valider » si c’est juste, ✕ pour retirer), puis « Enregistrer ». Les réponses d’un dossier s’affichent à côté, flèches ◀ ▶ pour en changer.' },
    { p: 'admin', prep: () => { S.adminOnglet = 'classes'; }, sel: '#cl-enregistrer', t: 'Classes et régimes', x: 'Nom court, examen, apprentissage et tarifs de chaque classe ; les nouvelles classes des dossiers sont signalées.' },
  ] },
];
const VISITE = Object.fromEntries(VISITES.map(v => [v.id, v]));
const couleurVisite = v => COULEURS_ESPACE[v.service || v.page || v.id] || COULEURS_ESPACE.accueil;
// Visites ouvertes au profil : l'espace doit être visible, et chaque étape aussi
const visiteOuverte = v => v.id === 'accueil' || (v.service ? servicesVisibles().some(s => s.id === v.service) : peutVoir(v.page));
const visitesPourMoi = () => VISITES.filter(visiteOuverte);
const etapesDe = v => v.etapes.filter(e => (!e.p || e.p === 'menu' || peutVoir(e.p === 'editeur' ? 'tableaux' : e.p)) && (!e.si || e.si()));

// ----- Ce que chacun a vu : ligne « _visites » de la table des notes, sinon le navigateur -----
const cleVisitesLS = () => `ibr-visites:${(S.moi || 'anonyme').toLowerCase()}`;
const prefsVisitesDefaut = () => ({ faites: [], vues: [], ignorer: false });
const prefsVisites = () => S.visitesPrefs || prefsVisitesDefaut();
// La ligne « _visites » peut être réécrite dans Grist : seules les trois préférences connues sont reprises, avec leur type (liste de noms de visites, oui / non)
const nomsVisites = v => textesDeListe(v) || [];   // P110 : liste de textes (textesDeListe, module 02) ; autre chose qu'une liste : aucune
function lirePrefsVisites(texte) { const o = lireJSON(texte, null); return o && typeof o === 'object' ? { faites: nomsVisites(o.faites), vues: nomsVisites(o.vues), ignorer: !!o.ignorer } : null; }
// Appelée par chargerNotes avec les lignes « _visites » (null : table absente ou illisible)
function majPrefsVisites(lignes) {
  const premiere = !S.visitesChargees;
  let P = null;
  // une ligne abîmée ne doit ni interrompre chargerNotes (qui appelle cette fonction avant de ranger les notes) ni empêcher les visites : le navigateur prend le relais
  try { if (lignes) { const r = lignes.find(x => String(x.Email || '').toLowerCase() === moiNotes().toLowerCase()); S.visitesLigne = r ? r.id : null; if (r) P = lirePrefsVisites(r.Texte); } } catch (e) { P = null; }
  if (!P) { try { P = lirePrefsVisites(localStorage.getItem(cleVisitesLS())); } catch (e) { P = null; } }
  if (!S.visitesEcriture) S.visitesPrefs = P || S.visitesPrefs || prefsVisitesDefaut();
  S.visitesChargees = true;
  if (premiere) proposerVisite();
}
async function enregistrerPrefsVisites(P) {
  S.visitesPrefs = P;
  try { localStorage.setItem(cleVisitesLS(), JSON.stringify(P)); } catch (e) { /* stockage du navigateur indisponible */ }
  if (!S.notesPretes || !moiNotes()) return;
  S.visitesEcriture = true;
  try {
    await ecrireNotes([S.visitesLigne ? ['UpdateRecord', T_NOTES, S.visitesLigne, { Texte: JSON.stringify(P) }]
      : ['AddRecord', T_NOTES, null, { Service: '_visites', Texte: JSON.stringify(P), Dossier: '', Lu_par: '', Supprime_le: '', Supprime_par: '' }]], 'visites guidées');
    if (!S.visitesLigne) { const L = enLignes(await grist.docApi.fetchTable(T_NOTES)); const r = L.find(x => x.Service === '_visites' && String(x.Email || '').toLowerCase() === moiNotes().toLowerCase()); S.visitesLigne = r ? r.id : null; }
  } catch (e) { /* droits insuffisants : le navigateur garde la trace */ } finally { S.visitesEcriture = false; }
}
const marquerVisite = (id, champ) => { const P = prefsVisites(); if (P[champ].includes(id)) return; enregistrerPrefsVisites({ ...P, [champ]: [...P[champ], id] }); };

// ----- Proposition au premier passage -----
// Visite proposée : sur l'accueil, celle du service affiché ; ailleurs, celle de la page (registre des pages, module 04)
function visiteDuContexte() { if (S.page === 'menu') return S.service || 'accueil'; return (pageDuWidget(S.page) || {}).visite || null; }
function proposerVisite() {
  if (!S.visitesChargees || S.visite || !S.pret || S.premiersPas || S.accOrganiser) return;   // P134 : rien pendant « Organiser l'accueil »
  const P = prefsVisites(), id = visiteDuContexte(), v = id && VISITE[id];
  if (P.ignorer || !v || !visiteOuverte(v) || P.vues.includes(id) || P.faites.includes(id) || (S.visitesPlusTard || []).includes(id)) return;
  const vue = $('#vue'); if (!vue || vue.querySelector('.visite-proposee')) return;
  if (S.page === 'eleves' && S.modeEleves !== 'effectifs') return;
  const n = etapesDe(v).length; if (!n) return;
  // sous la recherche de l'accueil, sous l'en-tête d'un espace, ou sous le titre de la page
  const [ancre, ou] = vue.querySelector('.corps-accueil .recherche-accueil') ? [vue.querySelector('.corps-accueil .recherche-accueil'), 'afterend'] : vue.querySelector('.corps-accueil') ? [vue.querySelector('.corps-accueil'), 'afterbegin'] : vue.querySelector('.tete-espace') ? [vue.querySelector('.tete-espace'), 'afterend']
    : vue.querySelector('h1') ? [vue.querySelector('h1'), 'afterend'] : [vue.firstElementChild, 'afterbegin'];
  if (!ancre) return;
  ancre.insertAdjacentHTML(ou, `<aside class="visite-proposee" style="--c:${couleurVisite(v)}" aria-label="Visite guidée">
    <span class="vp-ico" aria-hidden="true">➜</span>
    <div class="vp-texte"><strong>${id === 'accueil' ? 'Première visite ? Découvre l’interface en deux minutes.' : `Première fois ${esc(v.dans)} ? Une visite guidée te montre l’essentiel.`}</strong>
      <span>${n} étapes, environ ${Math.max(1, Math.round(n / 4))} min. Tu pourras la relancer depuis l’aide.</span></div>
    <button class="bouton petit" data-vp="suivre">Suivre la visite</button><button class="bouton second petit" data-vp="tard">Plus tard</button>
    <button class="lien-bouton" data-vp="jamais">Ne plus me proposer de visites</button></aside>`);
  const a = vue.querySelector('.visite-proposee');
  a.querySelector('[data-vp="suivre"]').addEventListener('click', () => { a.remove(); lancerVisite(id); });
  a.querySelector('[data-vp="tard"]').addEventListener('click', () => { S.visitesPlusTard = [...(S.visitesPlusTard || []), id]; a.remove(); });
  a.querySelector('[data-vp="jamais"]').addEventListener('click', () => { a.remove(); enregistrerPrefsVisites({ ...prefsVisites(), ignorer: true }); etat('Les visites ne te seront plus proposées ; elles restent dans l’aide.'); });
}

// ----- Déroulé -----
const pause = ms => new Promise(r => setTimeout(r, ms));
const elementVisible = el => { if (!el || !el.isConnected || el.closest('[hidden]')) return false;
  try { if (getComputedStyle(el).display === 'none' || getComputedStyle(el).visibility === 'hidden') return false; } catch (e) { /* style indisponible */ }
  return !document.body.getClientRects().length || el.getClientRects().length > 0; };   // sans moteur de mise en page (banc d'essai), on ne mesure pas
// P51 : un élément absent (droits du profil, document sans plan…) n'est plus attendu 4 secondes. On attend la fin de l'affichage de la page
// (chapitre en lecture, vue asynchrone, « Chargement… » à l'écran), puis un court délai ; 4 secondes restent le plafond, pour un poste lent.
const DELAI_ELEMENT_VISITE = 600, PLAFOND_ELEMENT_VISITE = 4000;
const pageEnAffichage = () => affichageEnCours() || [...document.querySelectorAll('#vue .vide')].some(x => /^(Chargement|Lecture|Vérification)/.test(x.textContent.trim()));
async function attendreElement(sel, ms = PLAFOND_ELEMENT_VISITE) {
  const t0 = Date.now(); let calme = null;
  for (;;) {
    const el = [...document.querySelectorAll(sel)].find(elementVisible); if (el) return el;
    if (Date.now() - t0 > ms || !S.visite) return null;
    if (pageEnAffichage()) calme = null; else { calme ??= Date.now(); if (Date.now() - calme >= DELAI_ELEMENT_VISITE) return null; }
    await pause(80);
  }
}
async function lancerVisite(id, depart = 0) {
  const v = VISITE[id]; if (!v || !visiteOuverte(v)) return;
  const etapes = etapesDe(v); if (!etapes.length) return;
  if (S.notesPanneau && typeof fermerNotes === 'function') fermerNotes();
  if (S.visite) fermerVisite(false);
  S.visite = { id, etapes, i: Math.min(depart, etapes.length - 1), focus: document.activeElement, sens: 1, jeton: 0 };
  marquerVisite(id, 'vues');
  document.querySelectorAll('.visite-proposee').forEach(x => x.remove());
  dessinerCadreVisite();
  await montrerEtape(S.visite.i);
}
async function montrerEtape(i) {
  const V = S.visite; if (!V) return;
  if (i < 0) i = 0;
  if (i >= V.etapes.length) return fermerVisite(true);
  const jeton = ++V.jeton; V.i = i;
  const e = V.etapes[i], prec = V.etapes[V.i - V.sens];
  if (prec && prec !== e && prec.fin && prec.p !== e.p) prec.fin();
  if (e.p) {
    const ctx = `${S.page}|${S.page === 'menu' ? S.service || '' : ''}`, voulu = `${e.p}|${e.p === 'menu' ? e.svc || '' : ''}`;
    if (e.prep || ctx !== voulu) { if (e.prep) e.prep(); if (e.p === 'menu') S.service = e.svc || null; if (e.p === 'eleves' && S.modeEleves === 'fiches' && !S.selection) S.selection = premierInscrit(); aller(e.p); }
  }
  const box = $('#visite'); if (!box) return;
  box.classList.add('visite-attente');
  const el = e.sel ? await attendreElement(e.sel) : null;
  if (!S.visite || V.jeton !== jeton) return;
  box.classList.remove('visite-attente');
  if (e.sel && !el && !e.secours) return montrerEtape(i + (V.sens || 1));   // élément absent (droits, données) : étape suivante
  V.cible = el; V.sel = el ? e.sel : null; V.union = !!(el && e.union);
  if (el && el.scrollIntoView) { try { el.scrollIntoView({ block: 'center', inline: 'nearest' }); } catch (x) { el.scrollIntoView(); } }
  const v = VISITE[V.id], n = V.etapes.length, der = i === n - 1;
  const b = box.querySelector('.visite-bulle');
  b.innerHTML = `<div class="visite-tete"><span class="visite-espace">${esc(v.titre)}</span><span class="visite-pas">${i + 1} / ${n}</span></div>
    <h2 id="visite-titre">${esc(e.t)}</h2><p id="visite-texte">${esc(e.x)}</p>
    <div class="visite-points" aria-hidden="true">${V.etapes.map((_, k) => `<i class="${k === i ? 'ici' : k < i ? 'vu' : ''}"></i>`).join('')}</div>
    <div class="visite-actions"><button type="button" class="lien-bouton" data-visite="quitter">${der ? 'Fermer' : 'Quitter la visite'}</button><span style="flex:1"></span>
      ${i ? '<button type="button" class="bouton second petit" data-visite="prec">Précédent</button>' : ''}
      <button type="button" class="bouton petit" data-visite="suiv">${der ? 'Terminer' : 'Suivant'}</button></div>`;
  b.querySelectorAll('[data-visite]').forEach(x => x.addEventListener('click', () => actionVisite(x.dataset.visite)));
  placerVisite();
  const s = b.querySelector('[data-visite="suiv"]'); if (s) s.focus();
  annoncer(`Étape ${i + 1} sur ${n} : ${e.t}. ${e.x}`);
}
function actionVisite(a) {
  const V = S.visite; if (!V) return;
  if (a === 'quitter') return fermerVisite(V.i === V.etapes.length - 1);
  V.sens = a === 'prec' ? -1 : 1;
  montrerEtape(V.i + V.sens);
}
function annoncer(t) { const z = $('#visite-annonce'); if (z) z.textContent = t; }
function dessinerCadreVisite() {
  let box = $('#visite'); if (box) box.remove();
  const v = VISITE[S.visite.id];
  document.body.insertAdjacentHTML('beforeend', `<div id="visite" class="visite visite-attente" role="dialog" aria-modal="true" aria-labelledby="visite-titre" aria-describedby="visite-texte" style="--c:${couleurVisite(v)}">
    <div class="visite-cible" hidden></div><div class="visite-bulle"></div><div id="visite-annonce" class="lecteur" aria-live="polite"></div></div>`);
  box = $('#visite');
  box.addEventListener('click', ev => { if (ev.target === box) { const s = box.querySelector('[data-visite="suiv"]'); if (s) s.focus(); } });
  if (!S._visiteEcoute) {
    S._visiteEcoute = true;
    document.addEventListener('keydown', ev => {
      if (!S.visite) return;
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); actionVisite('quitter'); }
      else if (ev.key === 'ArrowRight') { ev.preventDefault(); ev.stopImmediatePropagation(); actionVisite('suiv'); }
      else if (ev.key === 'ArrowLeft' && S.visite.i > 0) { ev.preventDefault(); ev.stopImmediatePropagation(); actionVisite('prec'); }
      else if (ev.key === 'Tab') { const L = [...document.querySelectorAll('#visite button')]; if (!L.length) return; const k = L.indexOf(document.activeElement);
        if (ev.shiftKey && k <= 0) { ev.preventDefault(); L[L.length - 1].focus(); } else if (!ev.shiftKey && k === L.length - 1) { ev.preventDefault(); L[0].focus(); } else if (k < 0) { ev.preventDefault(); L[0].focus(); } }
    }, true);
    const replacer = () => { if (S.visite && !S._visiteRaf) S._visiteRaf = requestAnimationFrame(() => { S._visiteRaf = null; placerVisite(); }); };
    window.addEventListener('resize', replacer); document.addEventListener('scroll', replacer, true);
  }
}
// Éclaire la cible et place la bulle dessous, sinon dessus, sinon au mieux ; sans cible, la bulle est au centre
function placerVisite() {
  const V = S.visite, box = $('#visite'); if (!V || !box) return;
  const b = box.querySelector('.visite-bulle'), spot = box.querySelector('.visite-cible');
  let el = V.cible; if ((!el || !el.isConnected) && V.sel) { el = [...document.querySelectorAll(V.sel)].find(elementVisible) || null; V.cible = el; }
  const rects = el ? (V.union ? [...document.querySelectorAll(V.sel)].filter(elementVisible) : [el]).map(x => x.getBoundingClientRect()) : [];
  const W = window.innerWidth || 1024, H = window.innerHeight || 768, m = 12, bw = b.offsetWidth || Math.min(360, W - 24), bh = b.offsetHeight || 190;
  if (!el) { spot.hidden = true; box.classList.add('visite-centre'); b.style.left = `${Math.max(m, (W - bw) / 2)}px`; b.style.top = `${Math.max(m, (H - bh) / 2)}px`; return; }
  box.classList.remove('visite-centre'); spot.hidden = false;
  const r = rects.reduce((a, x) => ({ left: Math.min(a.left, x.left), top: Math.min(a.top, x.top), right: Math.max(a.right, x.right), bottom: Math.max(a.bottom, x.bottom) })), p = 6;
  const top = Math.max(4, r.top - p), bas = Math.min(H - 4, r.bottom + p), gauche = Math.max(4, r.left - p), droite = Math.min(W - 4, r.right + p);
  Object.assign(spot.style, { left: `${gauche}px`, top: `${top}px`, width: `${Math.max(0, droite - gauche)}px`, height: `${Math.max(0, bas - top)}px` });
  let y; if (bas + m + bh <= H) y = bas + m; else if (top - m - bh >= 0) y = top - m - bh; else y = H - bh - m;
  const x = Math.min(Math.max(m, (gauche + droite) / 2 - bw / 2), W - bw - m);
  b.style.top = `${Math.max(m, y)}px`; b.style.left = `${Math.max(m, x)}px`;
}
function fermerVisite(terminee) {
  const V = S.visite; if (!V) return;
  const e = V.etapes[V.i]; S.visite = null;
  const box = $('#visite'); if (box) box.remove();
  if (terminee) marquerVisite(V.id, 'faites');
  if (S.brouillon && S.brouillon.visite) { S.brouillon = S.brouillonAvantVisite || null; S.brouillonAvantVisite = null; if (S.page === 'editeur') aller('tableaux'); }   // le tableau en cours de composition avant la visite est rendu tel quel
  else if (e && e.fin) e.fin();
  if (V.focus && V.focus.isConnected) { try { V.focus.focus(); } catch (x) { /* élément non focalisable */ } }
  if (terminee) etat(`Visite « ${VISITE[V.id].titre} » terminée. Tu la retrouves dans l’aide.`);
}

// ----- Accès : aide, cartes du bas de l'accueil et des espaces (module 05), raccourci -----
function visitesAideHTML() {
  const L = visitesPourMoi(), P = prefsVisites(), ici = visiteDuContexte() || (S.aideService && VISITE[S.aideService] ? S.aideService : null);
  if (!L.length) return '';
  return `<section class="visites-aide" aria-label="Visites guidées"><h2 class="section">Visites guidées</h2>
    <p class="note">Une visite pas à pas de chaque espace : elle ouvre les pages et montre où cliquer.${P.ignorer ? ' Les visites ne te sont plus proposées d’elles-mêmes : <button type="button" class="lien-bouton" data-visites-reproposer>les proposer à nouveau</button>.' : ''}</p>
    <div class="visites-liste">${L.map(v => { const n = etapesDe(v).length, fait = P.faites.includes(v.id);
      return `<button type="button" class="visite-carte${v.id === ici ? ' ici' : ''}" style="--c:${couleurVisite(v)}" data-visite-lancer="${v.id}"><strong>${esc(v.titre)}</strong><span>${n} étape${n > 1 ? 's' : ''}${fait ? ' · <b>✓ faite</b>' : ''}</span></button>`; }).join('')}</div></section>`;
}
// P130 (alpha 0.73.12) : le lien « Visite guidée » du pied de l'accueil et des espaces est devenu une carte (cartesOutils, module 05)
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-visite-lancer]');
  if (b) { ev.preventDefault(); lancerVisite(b.dataset.visiteLancer); return; }
  const r = ev.target.closest && ev.target.closest('[data-visites-reproposer]');
  if (r) { ev.preventDefault(); enregistrerPrefsVisites({ ...prefsVisites(), ignorer: false, vues: [...prefsVisites().faites] }); S.visitesPlusTard = []; if (S.page === 'aide') vueAide(); etat('Les visites te seront de nouveau proposées.'); }
});
