// =====================================================================
// 20. Outils transverses : chargement par chapitre, année scolaire, classes et régimes (référentiels), état de la synchronisation,
//     consultation seule, tri et filtres mémorisés, registre des tables, annulation et corbeille, vérification des règles,
//     RGPD (journal des consultations, durées), sauvegarde
// P118 : les onglets de réglage de l'administration sont au module 17 bis, la recherche de l'accueil au module 05, le PDF de la fiche au module 06.
// =====================================================================

// ----- 20.1 Chargement par chapitre -----
// Au démarrage, seules les corrections sont lues (elles servent partout) ; chaque chapitre lit ses tables
// quand on l'ouvre, et les chapitres ouverts au profil sont préchargés en arrière-plan une fois l'accueil affiché.
// P78 : une page ne charge que ce qu'elle lit. « Autorisations » et « Options » ne lisent pas la table de la vie scolaire (chambres, remarques) ;
// les candidatures des parents viennent des dossiers eux-mêmes : ni candidatures, ni carnet, ni fiches santé. Les candidatures et l'infirmerie
// (carnet, fiches santé) ont chacune leur lecture (chargerCandidaturesSeules, module 19 ; chargerInfirmerie, module 19 bis) : les maîtres au pair ne lisent que
// les candidatures ; les pages qui lisaient les trois tables citent les deux lectures, pour que chaque table ne soit lue qu'une fois.
// P119 : les lectures de chaque page sont déclarées au registre des pages (module 04, « lit »). ORDRE_LECTURES ne décide que de l'ordre des
// pages, donc de l'ordre des lectures lancées au préchargement : une page du registre qui lit et n'y figure pas vient à la fin, dans l'ordre du
// registre, et n'est jamais oubliée. La recherche de l'accueil (tiers payeurs et responsables, module 05) n'est pas une page : ses lectures sont ici.
const ORDRE_LECTURES = ['eleves', 'stats', 'tableaux', 'editeur', 'tableau', 'fregata', 'modifs', 'tarifs', 'pension', 'modeles', 'publipostage', 'autorisations',
  'cahiers', 'plans', 'options', 'map', 'discipline', 'elections', 'infirmerie', 'dossier', 'examens'];
const PAGE_CHARGE = Object.fromEntries([...pagesSelon(ORDRE_LECTURES).filter(x => x.lit).map(x => [x.p, x.lit]), ['recherche', [chargerIntendance, chargerFregata]]]);
const _faits = new Set(), _enCours = new Map();
// P78 : chargerCandidatures (module 19) lit à la suite les candidatures puis l'infirmerie : une fois faite, les deux lectures séparées le sont aussi.
// Le widget ne l'appelle plus (chaque page cite les deux lectures) : elle et cette correspondance ne servent plus qu'aux essais du banc.
const LECTURES_COMPOSEES = new Map([[chargerCandidatures, [chargerCandidaturesSeules, chargerInfirmerie]]]);
const noterFait = f => { _faits.add(f); (LECTURES_COMPOSEES.get(f) || []).forEach(x => _faits.add(x)); };
function chargerUneFois(f) {
  if (_faits.has(f)) return Promise.resolve();
  if (!_enCours.has(f)) {
    const p = Promise.resolve().then(f).then(() => { noterFait(f); }, e => { noterFait(f); throw e; });
    _enCours.set(f, p); p.catch(() => {}).then(() => _enCours.delete(f));
  }
  return _enCours.get(f);
}
const chapitrePret = p => (PAGE_CHARGE[p] || []).every(f => _faits.has(f));
async function chargerChapitre(p) {
  const res = await Promise.allSettled((PAGE_CHARGE[p] || []).map(chargerUneFois));
  const ko = res.filter(r => r.status === 'rejected');
  if (ko.length) console.warn('Lecture incomplète', p, ko.map(r => r.reason));
  return ko;
}
async function prechargerChapitres() {
  if (window.SANS_PRECHARGEMENT) return;
  const fs = [...new Set(Object.keys(PAGE_CHARGE).filter(p => p === 'recherche' ? rechercheTiersPermise() : peutVoir(p)).flatMap(p => PAGE_CHARGE[p]))].filter(f => !_faits.has(f));
  // en même temps : contrôle de la protection des données (bandeau rouge de l'accueil tant qu'elle n'est pas en place)
  await Promise.allSettled([controlerProtection(), ...fs.map(chargerUneFois)]);
  if (!fs.length && !S.alerteProtection) return;
  // L'accueil affiche alors les chiffres de chaque tuile (sauf si une recherche est en cours de saisie)
  const actif = document.activeElement;
  if (S.page === 'menu' && !(actif && actif.id === 'acc-q')) rendre();
}

// ----- 20.2 Année scolaire et correspondance des colonnes -----
const COL_DEFAUT = { ...COL };
// P97 (alpha 0.73.13) : l'ancien réglage « colonnes » (correspondance d'avant le module Formulaire, alpha 0.71) n'est plus écrit d'office : un
// document neuf ne l'a plus. Un document qui l'a le garde tel quel (anneeSure le reprend, et il est réécrit avec le reste du réglage) ; il ne sert
// plus qu'en secours, pour une information du formulaire sans lien enregistré (calculerCorrespondance, module 28), comme avant.
let ANNEE = { rentree: DATE_RENTREE, demarche: '', alerteJours: 7 };
// La correspondance des colonnes (alpha 0.71) : module « Formulaire de la démarche » (infosFormulaire, resoudreFormulaire, appliquerFormulaire)
// Une colonne dont le nom contient l'année (« 2026_2027 ») ou un suffixe ajouté par Démarche Numérique est retrouvée d'une année sur l'autre
// P92 : chaque motif n'est préparé qu'une fois. Il ne dépend que du nom de colonne, et l'expression (sans marque g ni y) ne garde aucun état
// d'un test à l'autre : la même peut resservir. La réserve est vidée si elle grossit trop (noms de colonnes de plusieurs formulaires).
const _motifsColonne = new Map();
function motifColonne(c) {
  let m = _motifsColonne.get(c);
  if (!m) {
    const s = c.replace(/_[0-9a-f]{6}$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\d{4}_\d{4}/g, '\\d{4}_\\d{4}').replace(/(^|_)20\d\d(?=_|$)/g, '$120\\d\\d');
    m = new RegExp(`^${s}(_[0-9a-f]{6})?$`);
    if (_motifsColonne.size >= 4000) _motifsColonne.clear();
    _motifsColonne.set(c, m);
  }
  return m;
}
// Chaque information reliée à une autre question (ou calculée) est recopiée sous son nom interne : tout le reste du widget est inchangé
const aliaser = l => { const A = S.liensActifs || [], V = S.liensVides || []; if (!A.length && !V.length) return l;
  return l.map(r => { const o = { ...r }; A.forEach(([a, f]) => { o[a] = f(r); }); V.forEach(a => { o[a] = null; }); return o; }); };
// P55 : numéro de démarche inconnu (ni synchronisation lue, ni réglage) : « Demarche_<numéro>_champs », jamais la table d'un autre établissement
const tableDS = (suffixe = 'champs') => tableDemarche(suffixe);
// Parametres_generaux peut être modifiée hors du widget : un réglage relu qui n'a pas la forme enregistrée par le widget est écarté ou ramené à sa
// valeur par défaut, pour ne bloquer ni fausser aucune page (recalculer, appelée au démarrage, passe par appliquerClasses)
const texteRef = (v, defaut) => (typeof v === 'string' && v ? v : defaut);
// Établissement enregistré dans Parametres_generaux
function appliquerEtab() {
  ETAB = { nom: '', ville: '', adresse: '', titre: '', termine: false, ...(estDicoJSON(S.etabSauve) ? S.etabSauve : {}) };
  ['nom', 'ville', 'adresse', 'titre'].forEach(k => { if (typeof ETAB[k] !== 'string') ETAB[k] = ''; });
}
// Numéro de démarche lu dans le nom de la table source du widget, quand il a la forme « Demarche_<chiffres>_champs » (P55) : dernier recours quand
// ni le réglage « annee » ni Sync_metadata ne le donnent (table de synchronisation illisible ou sans numéro). Aucun numéro dans le code.
const numeroTableSource = (t = S.tableSource) => { const x = /^Demarche_(\d+)_champs$/.exec(typeof t === 'string' ? t : ''); return x ? x[1] : ''; };
function appliquerAnnee() {
  if (dmy(ANNEE.rentree)) DATE_RENTREE = ANNEE.rentree;
  const num = String(ANNEE.demarche || (S.syncMeta || {}).demarche_number || numeroTableSource() || NUM_DEMARCHE).trim();
  if (/^\d+$/.test(num) && num !== NUM_DEMARCHE) {
    NUM_DEMARCHE = num;
    // le numéro lu remplace l'ancien, ou le repère « <numéro> » des noms de départ (P55), dans les règles et dans la formule de la colonne « Élève » (P54)
    REGLES.forEach(b => { b.tables = b.tables.map(t => t.replace(/^Demarche_(?:\d+|<numéro>)_/, `Demarche_${num}_`)); });
    FORMULE_ELEVE = FORMULE_ELEVE.replace(/Demarche_(?:\d+|<numéro>)_champs/, tableDS());
  }
  appliquerFormulaire();
  S.brut = brutComplet();
  appliquerEtab();
}
// Champs du réglage « annee » ramenés à leur type (un objet à la place d'un texte ferait lever String() dans appliquerAnnee, au démarrage)
function anneeSure(A, d) {
  const j = typeof A.alerteJours === 'number' || typeof A.alerteJours === 'string' ? Number(A.alerteJours) : NaN;
  return { ...A, rentree: typeof A.rentree === 'string' ? A.rentree : d.rentree, demarche: typeof A.demarche === 'string' ? A.demarche : typeof A.demarche === 'number' && Number.isFinite(A.demarche) ? String(A.demarche) : '',
    alerteJours: Number.isFinite(j) && j > 0 ? j : 7, ...(A.colonnes === undefined ? {} : { colonnes: estDicoJSON(A.colonnes) ? A.colonnes : {} }),
    ...(A.attendus === undefined ? {} : { attendus: estDicoJSON(A.attendus) ? A.attendus : {} }) };
}
async function chargerAnnee() {
  try {
    const { ligne, valeur, lignes } = await paramLire('annee'); S.anneeLigne = ligne;
    if (valeur) { let a = null; try { a = JSON.parse(valeur); } catch (e) { a = null; } if (estDicoJSON(a)) ANNEE = anneeSure({ ...ANNEE, ...a }, ANNEE); }   // réglage illisible : ceux par défaut, et la suite est lue quand même
    // le référentiel des classes est rangé dans la même table : lu sans nouvelle lecture
    const lire = cle => { const l = (lignes || []).find(r => r.Cle === cle) || null; let v = null; try { v = l && l.Valeur ? JSON.parse(l.Valeur) : null; } catch (e) { v = null; } return [l, v]; };
    [S.etabLigne, S.etabSauve] = lire('etablissement'); [S.optionsLigne, S.optionsSauve] = lire('options'); [S.formLigne, S.formulaire] = lire('formulaire');
    // identifiants, modes et listes conformes avant appliquerFormulaire (module « Formulaire ») ; si le nettoyage échoue : pas de correspondance, lecture automatique
    try { S.formulaire = nettoyerCorrespondance(S.formulaire); } catch (e) { S.formulaire = null; }
    appliquerEtab();
    const c = (lignes || []).find(r => r.Cle === 'classes'); S.classesLigne = c || null;
    try { S.refClassesSauve = c && c.Valeur ? JSON.parse(c.Valeur) : null; } catch (e) { S.refClassesSauve = null; }
    [S.regimesLigne, S.refRegimesSauve] = lire('regimes');
    // P67 : service des notes de chaque profil ({ profil : service }) ; autre chose qu'un objet : aucun réglage
    [S.servNotesLigne, S.servicesProfils] = lire('services_notes'); if (!estDicoJSON(S.servicesProfils)) S.servicesProfils = null;
    lireAccueilProfils(lignes);   // P134 (alpha 0.73.12) : organisation de l'accueil de chaque profil (module 05)
    lireAideQuestions(lignes);   // P132 (alpha 0.73.12) : questions de l'aide réglées par l'établissement (module 05 bis)
    appliquerClasses();
  } catch (e) { /* réglages par défaut */ }
}

// ----- 20.2 bis Référentiel des classes -----
// Classes enregistrées (ou celles de départ), complétées des classes trouvées dans la démarche ; une classe nouvelle ne bloque rien :
// elle reçoit un libellé court, une couleur et un rang par défaut, et une alerte invite à vérifier ses réglages.
function appliquerClasses() {
  const ref = (S.refClassesSauve), sauve = (Array.isArray(ref) ? ref : []).filter(c => estDicoJSON(c) && typeof c.nom === 'string' && c.nom);
  // Options : liste enregistrée (paramètre « options », paires [réponse, libellé]), sinon les réponses trouvées dans la démarche
  const opts = (Array.isArray(S.optionsSauve) ? S.optionsSauve : []).filter(o => Array.isArray(o) && typeof o[0] === 'string' && o[0]);
  OPTIONS.splice(0, OPTIONS.length, ...(opts.length ? opts.map(o => [...o]) : optionsDetectees()));
  // la couleur part dans des attributs style sur presque toutes les pages : seule une couleur #hex est gardée (le sélecteur de couleur n'en produit pas d'autre)
  const base = sauve.map(c => ({ nom: c.nom, court: texteRef(c.court, courtAuto(c.nom)), couleur: couleurSure(c.couleur, '#5d6b64'), postbac: c.postbac !== undefined ? !!c.postbac : /^BTS/i.test(c.nom),
    divisions: textesRelus(c.divisions), apprentissage: !!c.apprentissage, vacances: c.vacances !== false,
    entreprise: Array.isArray(c.entreprise) ? c.entreprise.filter(estDicoJSON).map(p => ({ du: texteRef(p.du, ''), au: texteRef(p.au, '') })) : [], examen: texteRef(c.examen, '').trim() }));
  const presentes = new Map(); (S.eleves || []).forEach(e => { const c = e[COL.classe]; if (c) presentes.set(c, (presentes.get(c) || 0) + 1); });
  const connues = new Set(base.map(c => c.nom));
  [...presentes.keys()].filter(c => !connues.has(c)).sort((a, b) => a.localeCompare(b)).forEach(nom => base.push({ nom, court: courtAuto(nom),
    couleur: PALETTE[base.length % PALETTE.length], divisions: [], postbac: /^(BTS|Licence|Bachelor|CPGE|Classe prépa)/i.test(nom), apprentissage: false, vacances: true, entreprise: [], examen: '', nouvelle: true }));
  S.classes = base.map(c => ({ ...c, eleves: presentes.get(c.nom) || 0 }));
  REF_CLASSES = new Map(S.classes.map(c => [c.nom, c]));
  ORDRE_CLASSES.splice(0, ORDRE_CLASSES.length, ...S.classes.map(c => c.nom));
  EFFECTIFS.splice(0, EFFECTIFS.length, ...S.classes.map(c => [c.nom, c.court || c.nom]));
  appliquerRegimes();
}
// ----- 20.2 ter Référentiel des régimes (alpha 0.60), même principe que les classes -----
function appliquerRegimes() {
  const ref = (S.refRegimesSauve), sauve = Array.isArray(ref) ? ref : [];
  const base = sauve.filter(r => estDicoJSON(r) && typeof r.nom === 'string' && r.nom).map(r => { const categorie = texteRef(r.categorie, categorieAuto(r.nom)); return { nom: r.nom, court: texteRef(r.court, courtRegimeAuto(r.nom, categorie)), categorie }; });
  const presents = new Map(); (S.eleves || []).forEach(e => { const r = e[COL.regime]; if (r) presents.set(r, (presents.get(r) || 0) + 1); });
  const connus = new Set(base.map(r => r.nom));
  [...presents.keys()].filter(r => !connus.has(r)).sort((a, b) => a.localeCompare(b)).forEach(nom => { const categorie = categorieAuto(nom);
    base.push({ nom, court: courtRegimeAuto(nom, categorie), categorie, nouveau: true }); });
  S.regimes = base.map(r => ({ ...r, eleves: presents.get(r.nom) || 0 }));
  REF_REGIMES = S.regimes;
}
const nouveauxRegimes = () => (S.regimes || []).filter(r => r.nouveau);
const nouvellesClasses = () => (S.classes || []).filter(c => c.nouvelle);
// Réponses de la question « options » : une option par élément (séparés par une virgule suivie d'une majuscule, un point-virgule ou un retour à la ligne)
function optionsDetectees() {
  const n = new Map();
  (S.eleves || []).forEach(e => { const v = e[COL.options]; if (vide(v)) return;
    (Array.isArray(v) ? v.filter(x => x !== 'L') : String(v).split(/;|\n|,\s+(?=[A-ZÀ-Ý])/)).map(x => String(x).trim()).filter(Boolean).forEach(x => n.set(x, (n.get(x) || 0) + 1)); });
  return [...n.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => [k, k.length > 40 ? `${k.slice(0, 38)}…` : k]);
}

// ----- 20.3 Contrôle de la synchronisation avec Démarche Numérique (état, alerte de l'accueil ; l'onglet de l'administration est au module 17 bis) -----
function etatSynchro() {
  const m = S.syncMeta; if (!m) return null;
  const le = m.last_sync_at ? new Date(m.last_sync_at) : null, jours = le && !isNaN(le) ? (Date.now() - le) / 864e5 : null;
  const statut = String(m.last_sync_status || '').trim();
  let filtres = {}; try { filtres = JSON.parse(m.filters_hash || '{}') || {}; } catch (e) { /* format inconnu */ }
  return { le, jours, statut, echec: !!statut && !/^(success|succes|succès|ok|réussi)/i.test(statut), vieille: jours === null || jours > (Number(ANNEE.alerteJours) || 7), duree: m.last_sync_duration, filtres };
}
function alerteSynchro() {
  const sy = etatSynchro();
  if (!sy || niveau('Eleves') === 'Aucun' || (!sy.echec && !sy.vieille)) return '';
  const quand = sy.le ? sy.le.toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }) : 'date inconnue';
  const lien = peutVoir('admin') ? ' <a href="#" data-voir-synchro>Voir le détail</a>' : '';
  return sy.echec
    ? `<div class="import-zone" style="border-style:solid;background:#fdecea;margin-bottom:16px"><span><strong>La dernière synchronisation avec ${SERVICE_INSCRIPTION} a échoué</strong> (statut « ${esc(sy.statut)} », ${esc(quand)}). Les nouveaux dossiers et les corrections des familles n’apparaissent pas.${lien}</span></div>`
    : `<div class="import-zone" style="border-style:solid;background:#fff7e6;margin-bottom:16px"><span><strong>Pas de synchronisation depuis ${sy.jours === null ? 'une date inconnue' : `${Math.floor(sy.jours)} jours`}</strong> (dernière le ${esc(quand)}). Lance une synchronisation pour récupérer les nouveaux dossiers.${lien}</span></div>`;
}

// ----- 20.6 Consultation seule : les commandes d'écriture sont désactivées -----
const FILTRES_LECTURE = '[type=search], #exa-incomplets, #am-classe, #am-examens-seuls, #a-aut, #a-classe, #a-regime, #a-val, #c-classe, #c-tri, #f-champ, #f-classe, #filtre-classe, #filtre-regime, #filtre-statut, #inf-classe, #inf-regime, #o-classe, #o-regime, #oct-classe, #p-boursf, #p-classe, #p-dem, #p-lott, #p-modef, #p-regime, #stat-classe, #we-classe, #we-semaine, #we-trim, #inf-manquantes, #we-futur, #tab-parpage, #m-tout, [data-sel], [data-conv], [data-px], [data-px-lot], [data-px-mes], [data-px-per], [data-px-vides], #etude-date, #etude-creneaux, [data-acc-mode], #acc-q, #dsc-incomplets, #pp-statut, #pp-classe, #pp-regime, #pp-tout, [data-pp-el]';
const BOUTON_ECRITURE = /^\s*(✕|×|\+\s|Enregistrer|Ajouter|Supprimer|Retirer|Verrouiller|Déverrouiller|Importer|Valider|Recruter|Classer|Rouvrir|Archiver|Désarchiver|Intégrer|Placer|Placement|Créer|Nouveau|Nouvelle|Dupliquer|Modifier|Corriger|Marquer|Appliquer|Réintégrer|Restaurer|Purger|Remplacer|Vider|Effacer|Réinitialiser les|Confirmer|Ignorer|Laisser tel quel|À corriger|En faire|Mettre à jour|Déplacer|Retenir|Enlever|Libérer|Attribuer|Saisir la décision|Signaler)/i;
// Un bouton qui écrit est reconnu au premier mot de son texte (BOUTON_ECRITURE) ou, plus sûrement, à son attribut (BOUTONS_ECRITURE) :
// tout nouveau bouton qui enregistre peut porter data-ecriture, quel que soit son texte (P2). À l'inverse, BOUTONS_NAVIGATION ne sont jamais grisés,
// même si leur texte commence comme une écriture : la tuile d'un plan appelé « Nouveau plan » ouvre le plan, elle ne crée rien (P13).
const BOUTONS_NAVIGATION = '[role=tab], [data-aller], [data-service], .lien-eleve, [data-fiche-vie], [data-fiche-opt], [data-fiche-el], .gommette, .trombone, [data-dsc-voir], [data-dsc-rub], [data-dsc-mode], .puce-rubrique, [data-plan], [data-plan-temp], [data-lecture]';
const BOUTONS_ECRITURE = '[data-ecriture], [data-act], [data-tiers-set], [data-ignorer], [data-map-recruter], [data-map-sans-suite], [data-map-rouvrir], [data-annuler], [data-signaler], #f-mouvements, #dp-reinit, #p-unifier, [data-we-annuler]';
const TITRE_LECTURE = 'Consultation seule : ton profil ne permet pas de modifier ces données';
function verrouillerBouton(b) {
  if (b.matches(BOUTONS_NAVIGATION) || b.matches(FILTRES_LECTURE)) return;
  if (BOUTON_ECRITURE.test(b.textContent) || b.classList.contains('retirer') || b.matches(BOUTONS_ECRITURE)) { b.disabled = true; b.title = TITRE_LECTURE; }
}
function verrouillerChamp(x) {
  if (x.type === 'file') { x.disabled = true; return; }
  if (x.matches(FILTRES_LECTURE)) return;
  x.disabled = true; x.title = TITRE_LECTURE;
}
function verrouillerLecture(v) {
  v.querySelectorAll('button').forEach(verrouillerBouton);
  v.querySelectorAll('input, select, textarea').forEach(verrouillerChamp);
}
// P94 : la même consultation seule pour ce qui vient de changer dans la page, sans reparcourir toute la page. « n » est un élément ajouté (lui-même
// et tout ce qu'il contient), ou une commande dont le texte ou l'état vient de changer (un bouton devenu « Confirmer… », une commande que le code
// vient de réactiver) : elle est contrôlée de nouveau, avec le bouton qui la contient s'il y en a un.
const verrouillerCommande = n => { if (n.matches('button')) verrouillerBouton(n); else if (n.matches('input, select, textarea')) verrouillerChamp(n); };
function verrouillerElement(n) {
  if (!n || n.nodeType !== 1) return;
  const b = n.closest('button'); if (b) verrouillerBouton(b);
  if (n.matches('input, select, textarea')) verrouillerChamp(n);
  verrouillerLecture(n);
}

// ----- 20.7 Tri des colonnes et filtres mémorisés -----
const nombreTri = t => { const s = String(t).replace(/[\s  €%]/g, '').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : null; };
const dateTri = t => { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(t).trim()); return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : null; };
// Ligne d'en-tête qui porte une cellule par colonne (la dernière, quand l'en-tête est sur plusieurs lignes)
const enteteTri = tab => tab.tHead && tab.tHead.rows.length ? tab.tHead.rows[tab.tHead.rows.length - 1] : null;
function tableTriable(tab) {
  if (tab.closest('.sans-tri') || tab.classList.contains('sans-tri') || !enteteTri(tab) || !tab.tBodies.length) return false;
  const h = enteteTri(tab), lignes = [...tab.tBodies[0].rows]; if (lignes.length < 2 || [...tab.querySelectorAll('thead th')].some(c => c.hasAttribute('data-tri'))) return false;
  if ([...h.cells].some(c => c.colSpan > 1)) return false;
  const nb = lignes[0].cells.length;
  if (tab.tHead.rows.length === 1 ? h.cells.length !== nb : h.cells.length > nb) return false;
  return lignes.every(r => r.cells.length === nb && [...r.cells].every(c => c.colSpan === 1 && c.rowSpan === 1));
}
// Colonne réelle d'une cellule de la dernière ligne d'en-tête (les cellules fusionnées verticalement des lignes du dessus occupent les premières colonnes)
function colonneEntete(tab, th) {
  const h = enteteTri(tab), nb = tab.tBodies[0].rows[0].cells.length, i = [...h.cells].indexOf(th);
  return tab.tHead.rows.length === 1 ? i : nb - h.cells.length + i;
}
function trierTable(tab, col, sens) {
  const corps = tab.tBodies[0], lignes = [...corps.rows];
  const val = r => { const c = r.cells[col]; const s = c.querySelector('select'); const i = c.querySelector('input:not([type=checkbox])'); return (s ? s.value : i ? i.value : c.textContent).replace(/\s+/g, ' ').trim(); };
  const vals = lignes.map(val), num = vals.every(v => !v || nombreTri(v) !== null), dat = !num && vals.every(v => !v || dateTri(v) !== null);
  const cle = v => num ? (v ? nombreTri(v) : -Infinity) : dat ? (v ? dateTri(v) : -Infinity) : v;
  lignes.map((r, i) => [r, cle(vals[i]), i]).sort((a, b) => (typeof a[1] === 'number' ? a[1] - b[1] : String(a[1]).localeCompare(String(b[1]), 'fr', { numeric: true })) * sens || a[2] - b[2])
    .forEach(([r]) => corps.appendChild(r));
  tab.querySelectorAll('thead th').forEach(c => c.setAttribute('aria-sort', 'none'));
  [...enteteTri(tab).cells].forEach(th => { if (colonneEntete(tab, th) === col) th.setAttribute('aria-sort', sens > 0 ? 'ascending' : 'descending'); });
  if (tab.tHead.rows.length > 1) { let c = 0; [...tab.tHead.rows[0].cells].forEach(th => { if (c === col && th.rowSpan === tab.tHead.rows.length) th.setAttribute('aria-sort', sens > 0 ? 'ascending' : 'descending'); c += th.colSpan; }); }
}
// P94 : « seulement » (ensemble de tableaux) limite la préparation aux tableaux qui viennent d'être ajoutés ou modifiés ; le rang k de chaque
// tableau dans la page, qui sert à retrouver son tri mémorisé, reste compté sur tous les tableaux de la page.
function preparerTris(v, seulement = null) {
  const tables = [...v.querySelectorAll('table')];
  tables.forEach((tab, k) => {
    if ((seulement && !seulement.has(tab)) || tab.dataset.triPret || !tableTriable(tab)) return;
    tab.dataset.triPret = '1'; tab.classList.add('triable');
    const cle = `${S.page}:${k}`, t = (S.tris || {})[cle], nb = tab.tBodies[0].rows[0].cells.length;
    if (t && t.nb === nb) trierTable(tab, t.col, t.sens);
    // cellules d'en-tête cliquables : celles de la dernière ligne, plus celles des lignes du dessus qui couvrent une seule colonne sur toute la hauteur
    const cibles = [...enteteTri(tab).cells].map(th => [th, colonneEntete(tab, th)]);
    if (tab.tHead.rows.length > 1) { let c = 0; [...tab.tHead.rows[0].cells].forEach(th => { if (th.rowSpan === tab.tHead.rows.length && th.colSpan === 1) cibles.push([th, c]); c += th.colSpan; }); }
    cibles.forEach(([th, i]) => {
      if (th.querySelector('input, select, button')) return;
      th.title = th.title || 'Cliquer pour trier'; th.classList.add('cliquable-tri');
      th.addEventListener('click', () => {
        const prec = (S.tris || {})[cle], sens = prec && prec.col === i ? -prec.sens : 1;
        S.tris = { ...(S.tris || {}), [cle]: { col: i, sens, nb } }; trierTable(tab, i, sens); memoriserFiltres();
      });
    });
  });
}
// P134 (alpha 0.73.12) : « accueilPerso », organisation de l'accueil choisie par la personne (nettoyée à chaque lecture, module 05)
const FILTRES_MEMO = ['modeElevesMemo', 'fClasse', 'fRegime', 'fStatutE', 'statClasse', 'fStatut', 'fClasseF', 'fChamp', 'pClasse', 'pCas', 'pLot', 'pPeriode', 'pRegime', 'pDem', 'pBoursF', 'pLotT', 'pModeF', 'pVue',
  'ongletStats', 'vuePluri', 'ongletTarifs', 'aOnglet', 'aClasse', 'aRegime', 'aAut', 'aVal', 'aTri', 'cClasse', 'cTri', 'oOnglet', 'oClasse', 'oRegime', 'infOnglet', 'infClasse', 'infRegime',
  'mapFiltre', 'elOnglet', 'discOnglet', 'weClasse', 'tabParPage', 'ongletJournal', 'accMode', 'tris', 'dscClasse', 'dscMode', 'dscIncomplets', 'exaOnglet', 'exaClasse', 'exaIncomplets', 'amClasse', 'amExamens', 'ppGroupe',
  'accueilPerso'];
const cleFiltres = () => `gestion-eleves:filtres:${S.moi || 'anonyme'}`;
let _filtresMemo = '';
// Filtres en mémoire, sous la forme gardée dans le navigateur (P134, alpha 0.73.13 : aussi pour oublierFiltres)
const filtresEnJSON = () => JSON.stringify(Object.fromEntries(FILTRES_MEMO.filter(k => S[k] !== undefined).map(k => [k, S[k]])));
function memoriserFiltres() {
  try { const j = filtresEnJSON(); if (j !== _filtresMemo) { localStorage.setItem(cleFiltres(), j); _filtresMemo = j; } } catch (e) { /* stockage indisponible */ }
}
function restaurerFiltres() {
  try { const j = localStorage.getItem(cleFiltres()); if (!j) return; const o = JSON.parse(j); FILTRES_MEMO.forEach(k => { if (k in o && o[k] !== null && typeof o[k] === typeof (S[k] ?? o[k])) S[k] = o[k]; }); _filtresMemo = j; } catch (e) { /* stockage indisponible */ }
}
// P134 (alpha 0.73.13) : « Effacer mes filtres mémorisés ». Avant, seul le stockage était vidé : les filtres en mémoire (S) restaient, et l'affichage
// suivant (memoriserFiltres) les réécrivait tous. Désormais, chaque filtre, onglet et tri reprend sa valeur de départ (celle de S au chargement
// du widget, FILTRES_DEPART) tout de suite, sans recharger ; l'accueil organisé par la personne (accueilPerso) est gardé, seul dans le stockage.
// _filtresMemo prend la forme que memoriserFiltres donnerait maintenant : l'affichage suivant ne réécrit rien tant qu'aucun filtre ne change.
// Rend true si un accueil organisé a été gardé.
const copieFiltre = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const FILTRES_DEPART = Object.fromEntries(FILTRES_MEMO.map(k => [k, copieFiltre(S[k])]));
function oublierFiltres() {
  FILTRES_MEMO.forEach(k => { if (k !== 'accueilPerso') S[k] = copieFiltre(FILTRES_DEPART[k]); });
  const perso = S.accueilPerso !== null && S.accueilPerso !== undefined;
  try { localStorage.removeItem(cleFiltres()); if (perso) localStorage.setItem(cleFiltres(), JSON.stringify({ accueilPerso: S.accueilPerso })); } catch (e) { /* stockage indisponible */ }
  _filtresMemo = filtresEnJSON();
  return perso;
}

// ----- 20.7 bis Registre des tables du widget (P113) -----
// Chaque table du widget est décrite ici une seule fois ; l'installation (liste des tables attendues), « Mon accès », la sauvegarde et sa
// restauration, la corbeille, l'annulation, la purge des élèves partis et le rechargement après une annulation en tirent leurs listes.
// Les règles d'accès (REGLES, module 17) gardent leurs blocs, qui réunissent plusieurs tables par règle ; le banc (t37) vérifie que chaque
// table du registre y a au moins un bloc. L'ordre des lignes est celui de « Mon accès » (tables regroupées par droit de lecture).
//   lue : droit(s) qui ouvrent la lecture, « | » pour l'un ou l'autre (« soi » : chacun lit au moins sa propre ligne ; '' : lisible par tous)
//   lib : nom d'une ligne de la table dans la corbeille, l'annulation et la purge (texte, ou fonction quand il dépend des réglages)
//   charger : chargeur à relancer après une annulation ou une restauration qui touche la table
//   corbeille : 'restaurable' (ligne supprimée mise à la corbeille et restaurable), 'deposee' (mise à la corbeille, sans restauration),
//               'non' (jamais mise à la corbeille) ; domaine : droit qui ouvre en plus sa lecture dans la corbeille
//   annulable : false pour une table que « ↶ Annuler » ne suit pas ; dossier : rattachée à un dossier (purge des élèves partis)
// Toutes les tables du registre sont créées par l'installation et sauvegardées. Le registre est relu à chaque appel, comme l'étaient les
// anciennes listes qui citaient un chargeur : chargerProfil est remplacé au module 30, après le chargement de ce module, et le rechargement
// doit appeler le chargeur du moment.
const TABLES_DU_WIDGET = () => [
  { t: T_COR, lue: 'Eleves', lib: 'fiche élève', charger: chargerSuivi, corbeille: 'non', dossier: true },
  { t: T_HORS, lue: 'Eleves', lib: 'élève sans dossier', charger: chargerSuivi, corbeille: 'restaurable' },
  { t: T_JOU, lue: 'Journal|Administration', lib: 'journal', charger: chargerSuivi, corbeille: 'non' },
  { t: T_FREG, lue: 'Fregata', lib: 'export FREGATA', charger: chargerFregata, corbeille: 'restaurable' },
  { t: T_DEC, lue: 'Fregata', lib: 'décision FREGATA', charger: chargerSuivi, corbeille: 'restaurable', dossier: true },
  { t: T_PAR, lue: 'Intendance', lib: 'tarifs', charger: chargerPension, corbeille: 'restaurable' },
  { t: T_AJU, lue: 'Intendance', lib: 'pension', charger: chargerPension, corbeille: 'deposee', dossier: true },
  { t: T_INT, lue: 'Intendance', lib: 'intendance', charger: chargerIntendance, corbeille: 'deposee', domaine: 'Donnees_bancaires', dossier: true },
  { t: T_VER, lue: 'Intendance', lib: 'lot de facturation', charger: chargerVerrous, corbeille: 'restaurable' },
  { t: T_AVO, lue: 'Intendance', lib: 'avoir', charger: chargerAvoirs, corbeille: 'restaurable' },
  { t: T_VSC, lue: 'Vie_scolaire', lib: 'vie scolaire', charger: chargerVieScolaire, corbeille: 'deposee', dossier: true },
  { t: T_PVS, lue: 'Vie_scolaire', lib: 'réglages de la vie scolaire', charger: chargerPlans, corbeille: 'deposee' },
  { t: T_PTMP, lue: 'Vie_scolaire', lib: 'plan temporaire', charger: chargerPlansTemp, corbeille: 'restaurable' },
  // P60 : « BTS » seulement si le public des week-ends est celui des BTS
  { t: T_WE, lue: 'Vie_scolaire|Intendance', lib: () => (tagWE() === 'BTS' ? 'week-ends BTS' : 'week-ends'), charger: chargerWeekends, corbeille: 'deposee', dossier: true },
  { t: T_CAND, lue: 'Vie_scolaire|Secretariat', lib: 'candidature', charger: chargerCandidaturesSeules, corbeille: 'deposee', dossier: true },
  { t: T_TAB, lue: 'Tableaux', lib: 'tableau de travail', charger: chargerTableaux, corbeille: 'restaurable' },
  { t: T_VAL, lue: 'Tableaux', lib: 'tableau de travail', charger: chargerTableaux, corbeille: 'restaurable' },
  { t: T_DMEM, lue: 'Discipline', lib: 'membre du conseil de discipline', charger: chargerDiscipline, corbeille: 'restaurable' },
  { t: T_DCON, lue: 'Discipline', lib: 'conseil de discipline', charger: chargerDiscipline, corbeille: 'restaurable' },
  { t: T_PSEC, lue: 'Discipline', lib: 'réglages du secrétariat', charger: chargerDiscipline, corbeille: 'deposee' },
  { t: T_INF, lue: 'Infirmerie', lib: 'carnet de l’infirmerie', charger: chargerInfirmerie, corbeille: 'restaurable', domaine: 'Infirmerie', dossier: true },
  { t: T_SANTE, lue: 'Infirmerie', lib: 'fiche santé', charger: chargerInfirmerie, corbeille: 'deposee', domaine: 'Infirmerie', dossier: true },
  { t: T_PGEN, lue: '', lib: 'réglages généraux', charger: chargerHistorique, corbeille: 'deposee' },
  { t: T_MOD, lue: '', lib: 'modèle de document', charger: chargerModeles, corbeille: 'restaurable' },
  { t: T_DSC, lue: '', lib: 'dossier scolaire', charger: chargerDossierScolaire, corbeille: 'restaurable', dossier: true },
  { t: T_USR, lue: 'soi', lib: 'utilisateur', charger: chargerProfil, corbeille: 'restaurable' },
  { t: T_DRT, lue: 'Administration', lib: 'profil', charger: chargerProfil, corbeille: 'restaurable' },
  { t: T_CNX, lue: 'soi', corbeille: 'non', annulable: false },
  { t: T_CORB, lue: 'soi', corbeille: 'non', annulable: false },
  { t: T_JACC, lue: 'soi', corbeille: 'non', annulable: false },
  { t: T_NOTES, lue: '', lib: 'note', charger: chargerNotes, corbeille: 'restaurable' },
];
// Ordre des tables dans le fichier de sauvegarde et dans la liste de l'installation (Administration › Installation). Ces deux listes ne décident
// que de l'ordre : une table du registre qui n'y figure pas vient à la fin, dans l'ordre du registre, et n'est jamais oubliée (voir P5).
const ORDRE_SAUVEGARDE = [T_HORS, T_USR, T_DRT, T_CNX, T_PGEN, T_PVS, T_PSEC, T_PAR, T_AJU, T_VER, T_AVO, T_INT, T_COR, T_JOU, T_DEC, T_FREG, T_VSC, T_PTMP, T_WE, T_TAB, T_VAL,
  T_DMEM, T_DCON, T_CAND, T_INF, T_SANTE, T_JACC, T_CORB, T_MOD, T_DSC, T_NOTES];
const ORDRE_INSTALLATION = [T_USR, T_DRT, T_CNX, T_PGEN, T_PVS, T_CAND, T_INF, T_SANTE, T_DMEM, T_DCON, T_PSEC, T_COR, T_HORS, T_JOU, T_DEC, T_FREG, T_PAR, T_AJU, T_VER, T_AVO, T_INT,
  T_VSC, T_PTMP, T_WE, T_TAB, T_VAL, T_CORB, T_JACC, T_MOD, T_DSC, T_NOTES];
const tablesSelon = ordre => { const rang = t => (ordre.includes(t) ? ordre.indexOf(t) : ordre.length); return TABLES_DU_WIDGET().map(x => x.t).sort((a, b) => rang(a) - rang(b)); };
const tablesDuRegistre = f => TABLES_DU_WIDGET().filter(f).map(x => x.t);
// Tables attendues après l'installation (Administration › Installation), dans leur ordre d'affichage
const TABLES_INSTALLEES = () => tablesSelon(ORDRE_INSTALLATION);
// « Mon accès » : [table, droit(s) qui ouvrent la lecture] pour chaque table du widget, après les deux tables de la démarche (élèves et dossiers)
const TABLES_A_TESTER = () => [[tableDS(), 'Eleves'], [tableDS('dossiers'), 'Administration'], ...TABLES_DU_WIDGET().map(x => [x.t, x.lue])];

// ----- 20.8 Annulation de la dernière action et corbeille -----
// Tables que « ↶ Annuler » ne suit pas ; tables dont une ligne supprimée ne va jamais à la corbeille (registre, 20.7 bis)
const HORS_SUIVI = new Set(tablesDuRegistre(x => x.annulable === false)), HORS_CORBEILLE = new Set(tablesDuRegistre(x => x.corbeille === 'non'));
const OPS_LIGNES = new Set(['AddRecord', 'BulkAddRecord', 'UpdateRecord', 'BulkUpdateRecord', 'RemoveRecord', 'BulkRemoveRecord']);
// Colonnes calculées par formule, jamais réécrites par une annulation ou une restauration (Grist refuse une valeur dans une colonne de formule :
// « Can't save value to formula column », sandbox/grist/useractions.py, _ensure_column_accepts_data). « Eleve » est mise en formule par colonneEleveCalculee.
const FORMULES_CONNUES = () => ({ [T_USR]: DOMAINES.map(d => d[0]), ...Object.fromEntries([T_AJU, T_INT, T_VSC, T_WE, T_DCON, T_CAND, T_SANTE, T_INF, T_DSC].map(t => [t, ['Eleve']])) });
// Nom d'une ligne de chaque table (registre, 20.7 bis) ; le nom des week-ends est relu à chaque fois (P60). Une table sans nom n'y figure pas.
const LIB_TABLE = Object.defineProperties({}, Object.fromEntries(TABLES_DU_WIDGET().filter(x => x.lib).map(x => [x.t, { enumerable: true, get: typeof x.lib === 'function' ? x.lib : () => x.lib }])));
const DOMAINE_TABLE = new Map(TABLES_DU_WIDGET().filter(x => x.domaine).map(x => [x.t, x.domaine]));
const domaineTable = t => DOMAINE_TABLE.get(t) || '';
function libelleLigne(t, l) {
  const nom = l.Nom || l.Titre || l.Eleve || (l.Prenom ? `${l.Prenom} ${l.Nom || ''}` : '') || l.Email || l.Profil || l.Cle || (l.Dossier ? `dossier ${l.Dossier}` : '') || `ligne ${l.id}`;
  return `${LIB_TABLE[t] || t} : ${String(nom).slice(0, 80)}`;
}
function libelleActions(acts) {
  const j = acts.find(a => a[1] === T_JOU && a[0] === 'AddRecord'), nbJ = acts.filter(a => a[1] === T_JOU && /Add/.test(a[0])).length;
  if (j) return `${nbJ > 1 ? `${nbJ} changements` : String(j[3].Champ || 'changement').toLowerCase()} · ${j[3].Eleve || 'élève'}`;
  const t = [...new Set(acts.map(a => LIB_TABLE[a[1]] || a[1]))].filter(x => x !== 'journal');
  const verbe = acts.some(a => /Remove/.test(a[0])) ? 'suppression' : acts.some(a => /Update/.test(a[0])) ? 'modification' : 'ajout';
  return `${verbe} (${t.join(', ') || 'journal'})`;
}
const colonnesRestituables = (t, l) => { const f = new Set([...(FORMULES_CONNUES()[t] || []), 'id', 'manualSort']); return Object.fromEntries(Object.entries(l).filter(([k]) => !f.has(k) && !k.startsWith('gristHelper'))); };
function inverser(actions, retours, avant) {
  const inv = [];
  actions.forEach((a, i) => {
    const [op, t] = a; if (!OPS_LIGNES.has(op) || HORS_SUIVI.has(t)) return;
    if (t === T_JOU && /Add/.test(op)) {   // le journal n'est jamais effacé : l'annulation y ajoute une ligne inverse
      const lignes = op === 'AddRecord' ? [a[3]] : a[2].map((_, j) => Object.fromEntries(Object.entries(a[3]).map(([k, v]) => [k, v[j]])));
      lignes.forEach(l => inv.push(['AddRecord', T_JOU, null, { ...l, Ancienne_valeur: l.Nouvelle_valeur, Nouvelle_valeur: l.Ancienne_valeur, Origine: `Annulation : ${l.Origine || ''}`.trim(), Saisi_le: new Date().toISOString() }]));
      return;
    }
    if (op === 'AddRecord') { if (retours[i]) inv.push(['RemoveRecord', t, retours[i]]); }
    else if (op === 'BulkAddRecord') { if (Array.isArray(retours[i]) && retours[i].length) inv.push(['BulkRemoveRecord', t, retours[i]]); }
    else if (op === 'UpdateRecord' || op === 'BulkUpdateRecord') {
      const ids = op === 'UpdateRecord' ? [a[2]] : a[2], champs = Object.keys(op === 'UpdateRecord' ? a[3] : a[3]);
      const anciens = ids.map(id => avant(t, id)); if (anciens.some(x => !x)) return;
      inv.push(['BulkUpdateRecord', t, ids, Object.fromEntries(champs.map(k => [k, anciens.map(x => x[k] ?? null)]))]);
    } else {
      const ids = op === 'RemoveRecord' ? [a[2]] : a[2], anciens = ids.map(id => avant(t, id)).filter(Boolean); if (!anciens.length) return;
      const cols = [...new Set(anciens.flatMap(x => Object.keys(colonnesRestituables(t, x))))];
      inv.push(['BulkAddRecord', t, anciens.map(x => x.id), Object.fromEntries(cols.map(k => [k, anciens.map(x => x[k] ?? null)]))]);
    }
  });
  return inv.reverse();
}
// P89 : l'état d'avant (« ↶ Annuler », corbeille) est toujours celui de Grist, lu juste avant d'écrire : ce que le widget a en mémoire peut dater
// (saisie d'une autre personne) et fausserait une annulation ou une restauration. Trois lectures inutiles sont en revanche évitées :
// - une table n'est lue que si son état d'avant sert : lignes modifiées ou supprimées quand l'action est annulable, lignes supprimées quand elles
//   vont à la corbeille (sans annulation, une simple modification ne fait plus rien lire) ;
// - l'appelant qui vient lui-même de lire la table pour cet enregistrement (recherche de la ligne à modifier, contrôle d'un doublon…) la transmet
//   dans opts.avant ({ table : résultat de grist.docApi.fetchTable }) : elle n'est pas lue une seconde fois. Jamais une copie gardée en mémoire ;
// - chaque ligne est retrouvée par son numéro dans un index fait une fois par table (au lieu d'une recherche dans toute la table pour chaque ligne).
// Grist ne permet pas au widget de ne lire que quelques lignes d'une table (fetchTable rend la table entière) : sans lecture transmise, elle est lue.
const tableLue = T => !!T && typeof T === 'object' && Array.isArray(T.id);
async function executerSuivi(actions, opts) {
  const suivies = actions.filter(a => OPS_LIGNES.has(a[0]) && !HORS_SUIVI.has(a[1]));
  if (!suivies.length || (opts.sansAnnulation && opts.sansCorbeille)) return grist.docApi.applyUserActions(actions).then(r => { if (opts.sansAnnulation) noterSurCreations(suivies); return r; });
  const versCorbeille = a => /Remove/.test(a[0]) && !HORS_CORBEILLE.has(a[1]);
  const corbeille = !opts.sansCorbeille && suivies.some(versCorbeille) && (await listerTables().catch(() => [])).includes(T_CORB);
  // État d'avant pour les lignes modifiées ou supprimées (une lecture par table concernée)
  const aLire = [...new Set(suivies.filter(a => /Update|Remove/.test(a[0]) && (!opts.sansAnnulation || (corbeille && versCorbeille(a)))).map(a => a[1]))], avantT = {}, rangs = {};
  await Promise.all(aLire.map(async t => { if (tableLue((opts.avant || {})[t])) { avantT[t] = opts.avant[t]; return; } try { avantT[t] = await grist.docApi.fetchTable(t); } catch (e) { avantT[t] = null; } }));
  const avant = (t, id) => { const T = avantT[t]; if (!T) return null; const R = rangs[t] || (rangs[t] = new Map(T.id.map((x, i) => [x, i]).reverse())), i = R.get(id);
    return i === undefined ? null : Object.fromEntries(Object.keys(T).map(k => [k, T[k][i]])); };
  const corb = [];
  if (corbeille) {
    const lot = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    suivies.filter(versCorbeille).forEach(a => (a[0] === 'RemoveRecord' ? [a[2]] : a[2]).forEach(id => {
      const l = avant(a[1], id); if (l) corb.push({ Table: a[1], Domaine: domaineTable(a[1]), Libelle: libelleLigne(a[1], l), Lot: lot, Donnees: JSON.stringify(l) }); }));
  }
  const toutes = corb.length ? [...actions, ['BulkAddRecord', T_CORB, corb.map(() => null), Object.fromEntries(['Table', 'Domaine', 'Libelle', 'Lot', 'Donnees'].map(k => [k, corb.map(c => c[k])]))]] : actions;
  const r = await grist.docApi.applyUserActions(toutes);
  if (opts.sansAnnulation) noterSurCreations(suivies);
  if (!opts.sansAnnulation) {
    const inv = inverser(actions, r.retValues || [], avant);
    const idsCorb = corb.length ? (r.retValues || [])[actions.length] : null;
    if (inv.length && Array.isArray(idsCorb) && idsCorb.length) inv.push(['BulkRemoveRecord', T_CORB, idsCorb]);   // annuler une suppression la retire aussi de la corbeille
    // P140 (alpha 0.73.12) : les lignes créées sont notées avec ce qui y a été écrit, pour les relire avant d'annuler (annulerDerniere)
    const creations = lignesCreees(actions, r.retValues || [], opts.siLigneChangee);
    if (inv.length) { S.annulations.push({ libelle: opts.libelle || libelleActions(actions), le: new Date(), actions: inv, tables: [...new Set(suivies.map(a => a[1]))], ...(creations.length ? { creations } : {}) }); if (S.annulations.length > 20) S.annulations.shift(); majBoutonAnnuler(); }
  }
  return corb.length ? { ...r, retValues: (r.retValues || []).slice(0, actions.length) } : r;
}
// Chargeur à relancer après une annulation ou une restauration, selon la table touchée (registre, 20.7 bis)
const CHARGEUR_TABLE = () => Object.fromEntries(TABLES_DU_WIDGET().filter(x => x.charger).map(x => [x.t, x.charger]));
// P89 : seules les tables touchées sont relues. Candidatures et infirmerie ont chacune leur chargeur (P78) ; pour le suivi, chargerSuivi reçoit la
// liste des tables touchées parmi les quatre (décisions, corrections, journal, élèves hors démarche) : le journal n'est relu que s'il y figure.
async function rechargerTables(tables) {
  const C = CHARGEUR_TABLE(), fs = [...new Set(tables.map(t => C[t]).filter(Boolean))], suivi = [...new Set(tables.filter(t => C[t] === chargerSuivi))];
  await Promise.allSettled(fs.map(f => (f === chargerSuivi ? f({ touchees: suivi }) : f())));
  if (tables.includes(T_PGEN)) await Promise.allSettled([chargerMessagerie(), chargerOctobreClasses(), chargerAnnee()]);
  recalculer();
}
function majBoutonAnnuler() {
  const b = $('#annuler-derniere'); if (!b) return;
  const d = S.annulations[S.annulations.length - 1];
  b.hidden = !d; if (d) { b.textContent = '↶ Annuler'; b.title = `Annuler la dernière action : ${d.libelle} (${d.le.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })})`; }
  const m = $('#menu-annuler'); if (m) { m.hidden = !d; if (d) m.textContent = `↶ Annuler la dernière action (${d.libelle})`; }
  if (typeof ajusterBarre === 'function') ajusterBarre();
}
// ----- P140 (alpha 0.73.12) : annuler une création, c'est supprimer la ligne créée ; elle est d'abord relue -----
// Une autre personne a pu compléter la ligne entre-temps (pièce du dossier scolaire, ligne de vie scolaire…) : sa saisie disparaîtrait avec elle,
// sans corbeille. Chaque ligne créée par une action annulable est donc notée avec les valeurs envoyées (lignesCreees, appelée par executerSuivi),
// puis relue juste avant l'annulation (une lecture par table, seulement quand l'action à annuler a créé des lignes) :
//  - ligne telle qu'elle a été créée : elle est supprimée, comme avant ;
//  - ligne changée depuis : l'annulation est refusée en entier (rien n'est écrit) et le message le dit, sauf si l'appelant a donné une autre façon
//    d'annuler (opts.siLigneChangee(ligne relue) → une action à la place de la suppression, ou null pour refuser ; dates limites d'examen, module 25) ;
//  - ligne absente de la lecture (déjà supprimée, ou non lue par ce profil) : rien ne change par rapport à avant (la suppression est tentée).
// « Changée » : une colonne envoyée à la création n'a plus la même valeur ; une colonne non envoyée n'est plus vide (une autre personne y a
// écrit) ; ou Modifie_par désigne une autre adresse que celle de la personne connectée (quand elle est connue). Ne sont pas comparées : les
// colonnes de formule connues (FORMULES_CONNUES, comme pour la restauration), les colonnes de trace remplies par Grist (« …_le », « …_par »,
// Le, Auteur, Email, Date_heure, sauf si elles ont été envoyées), ni Modifie_le, dont la valeur à la création n'est pas connue sans une lecture
// de plus à chaque création (une modification par une autre personne change de toute façon le contenu ou Modifie_par). Une colonne refusée
// par les règles est absente de la lecture : elle n'est pas comparée.
// Reprise de l'alpha 0.73.12 après relecture : (1) une écriture sans annulation faite ensuite par la même personne sur la ligne créée (date de
// saisie d'un tableau de travail, renumérotation d'un avoir) met à jour les valeurs notées (noterSurCreations) : elle n'est plus prise pour la
// saisie d'une autre personne ; (2) une colonne non envoyée remplie n'est comptée comme saisie que si Grist ne la calcule pas : une colonne de
// formule ajoutée par l'établissement dans une table du widget ne bloque plus l'annulation (colonnesFormules, lue seulement dans ce cas).
const MSG_LIGNE_COMPLETEE = 'Une autre personne a complété cette ligne depuis : elle n’est pas supprimée. Corrige-la à la main si besoin.';
const colonneDeTrace = k => /_(le|par)$/i.test(k) || ['Le', 'Auteur', 'Email', 'Date_heure'].includes(k);
const valeurComparee = v => { const x = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); return /^(true|false)$/i.test(x) ? x.toLowerCase() : x; };
const VIDES = new Set(['', '0', 'false', '[]', '["L"]']);
const memeValeur = (a, b) => { const x = valeurComparee(a), y = valeurComparee(b); return x === y || (VIDES.has(x) && VIDES.has(y)); };
function lignesCreees(actions, retours, siLigneChangee) {
  const L = [];
  actions.forEach((a, i) => {
    const [op, t] = a; if (HORS_SUIVI.has(t) || t === T_JOU) return;
    if (op === 'AddRecord' && retours[i]) L.push({ t, id: retours[i], champs: a[3] || {}, siLigneChangee });
    else if (op === 'BulkAddRecord' && Array.isArray(retours[i])) retours[i].forEach((id, j) => { if (id) L.push({ t, id, champs: Object.fromEntries(Object.entries(a[3] || {}).map(([k, v]) => [k, (v || [])[j]])) }); });
  });
  return L;
}
// Rend true (ligne changée), ou la liste des colonnes non envoyées qui ne sont plus vides ([] : ligne telle qu'elle a été créée). Ces colonnes
// sont jugées par actionsAnnulation : une colonne de formule ajoutée par l'établissement (Grist la remplit lui-même) n'est pas une saisie.
function ligneChangee(t, r, champs) {
  const data = colonnesRestituables(t, r);
  if (Object.entries(champs).some(([k, v]) => k in data && !memeValeur(v, data[k]))) return true;
  const par = typeof r.Modifie_par === 'string' ? r.Modifie_par.trim().toLowerCase() : '';
  if (!('Modifie_par' in champs) && !!S.moi && !!par && !par.endsWith(`(${S.moi})`)) return true;
  return Object.entries(data).filter(([k, v]) => !(k in champs) && !colonneDeTrace(k) && !VIDES.has(valeurComparee(v))).map(([k]) => k);
}
// Colonnes de la table t calculées par Grist (formule, ou formule de déclenchement), d'après la description des tables (_grist_Tables,
// _grist_Tables_column) : lue seulement quand une colonne non envoyée est remplie, une fois par annulation. null : description non lisible, table
// inconnue ou colonnes masquées par Grist ; dans le doute, ces colonnes restent comptées comme saisies (l'annulation est refusée, rien n'est perdu).
async function colonnesFormules(t, memo) {
  if (!('meta' in memo)) { try { memo.meta = { t: enLignes(await grist.docApi.fetchTable('_grist_Tables')), c: enLignes(await grist.docApi.fetchTable('_grist_Tables_column')) }; } catch (e) { memo.meta = null; } }
  const M = memo.meta; if (!M || M.c.some(c => !c.colId || !c.parentId)) return null;
  const ref = (M.t.find(x => x.tableId === t) || {}).id; if (!ref) return null;
  return new Set(M.c.filter(c => c.parentId === ref && (c.isFormula || String(c.formula || '').trim())).map(c => String(c.colId)));
}
// Écriture sans annulation (date de saisie d'un tableau, renumérotation d'un avoir…) faite par la personne elle-même sur une ligne qu'elle a
// créée : ce qui a été écrit est ajouté à la ligne notée, pour que l'annulation de la création ne la prenne pas pour une saisie d'une autre personne.
function noterSurCreations(actions) {
  const C = S.annulations.flatMap(d => d.creations || []); if (!C.length) return;
  actions.forEach(a => {
    const [op, t] = a; if (op !== 'UpdateRecord' && op !== 'BulkUpdateRecord') return;
    const ids = op === 'UpdateRecord' ? [a[2]] : a[2];
    ids.forEach((id, j) => C.filter(c => c.t === t && c.id === id).forEach(c => {
      Object.entries(a[3] || {}).forEach(([k, v]) => { c.champs[k] = op === 'UpdateRecord' ? v : (v || [])[j]; }); }));
  });
}
// Actions à appliquer pour annuler d (null : annulation refusée, une ligne créée a été changée depuis). Lecture impossible : l'erreur remonte.
async function actionsAnnulation(d) {
  const C = d.creations || []; if (!C.length) return d.actions;
  const tables = [...new Set(C.map(c => c.t))], lues = {};
  await Promise.all(tables.map(async t => { lues[t] = await grist.docApi.fetchTable(t); }));
  let actions = d.actions; const memo = {};
  for (const c of C) {
    const T = lues[c.t], i = T && Array.isArray(T.id) ? T.id.indexOf(c.id) : -1; if (i < 0) continue;
    const r = Object.fromEntries(Object.keys(T).map(k => [k, T[k][i]]));
    const ecart = ligneChangee(c.t, r, c.champs);
    if (ecart !== true) { if (!ecart.length) continue; const F = await colonnesFormules(c.t, memo); if (F && ecart.every(k => F.has(k))) continue; }
    const autre = typeof c.siLigneChangee === 'function' ? c.siLigneChangee(r) : null;
    if (!autre || !actions.some(a => a[0] === 'RemoveRecord' && a[1] === c.t && a[2] === c.id)) return null;
    actions = actions.map(a => (a[0] === 'RemoveRecord' && a[1] === c.t && a[2] === c.id ? autre : a));
  }
  return actions;
}
async function annulerDerniere() {
  const d = S.annulations.pop(); majBoutonAnnuler(); if (!d) return;
  try {
    etat('Annulation…');
    let actions;
    try { actions = await actionsAnnulation(d); }
    catch (err) { S.annulations.push(d); majBoutonAnnuler(); etat(''); erreur(`Annulation impossible (${d.libelle}) : la ligne créée n’a pas pu être relue, rien n’a été annulé. Réessaie.`); return; }
    // refusée : rien n'est écrit ; les tables sont relues pour montrer la ligne telle que l'autre personne l'a laissée
    if (!actions) { await rechargerTables(d.tables); etat(''); rendre(); erreur(`Annulation refusée (${d.libelle}). ${MSG_LIGNE_COMPLETEE}`); return; }
    await appliquerActions(actions, { sansAnnulation: true, sansCorbeille: true });
    await rechargerTables(d.tables); etat(`Action annulée : ${d.libelle}`); rendre();
  } catch (err) { etat(''); erreur(`Annulation impossible (${d.libelle}) : ${err.message}. Les données ont pu être modifiées entre-temps.`); }
}

// Une ligne de Corbeille peut être écrite hors du widget, avec la table et le contenu de son choix, puis « restaurée » avec les droits de qui clique.
// La restauration ne vise donc que les tables que le widget met lui-même à la corbeille (liste fermée), jamais une table de Grist (_grist_…)
// ni de la synchronisation (Demarche_…). Utilisateurs et Droits_profils (droits d'accès) demandent une confirmation qui montre l'adresse et le profil.
const TABLES_CORBEILLE = () => new Set(tablesDuRegistre(x => x.corbeille === 'restaurable'));   // registre, 20.7 bis
const tableRestaurable = t => typeof t === 'string' && TABLES_CORBEILLE().has(t) && !/^(_grist|Demarche_)/i.test(t);
function examinerLot(o) {
  const groupes = new Map(), refus = new Set(), illisibles = [];
  if (new Set(o.lignes.map(l => String(l.Email || '').trim().toLowerCase())).size > 1) refus.add('il mêle les suppressions de plusieurs personnes, ce que le widget ne fait jamais');
  o.lignes.forEach(l => {
    if (!tableRestaurable(l.Table)) { refus.add(`il vise la table « ${String(l.Table || '?').slice(0, 60)} », où le widget ne restaure rien`); return; }
    let d = null; try { d = JSON.parse(l.Donnees || '{}'); } catch (e) { d = null; }
    if (!d || typeof d !== 'object' || Array.isArray(d)) { illisibles.push(l); return; }
    if (!groupes.has(l.Table)) groupes.set(l.Table, []); groupes.get(l.Table).push(d);
  });
  // Une note se recrée avec l'adresse et le nom qu'elle porte : seule une suppression faite par l'administration (qui efface les notes des autres)
  // peut en contenir une d'une autre personne. Sinon, le lot a été écrit hors du widget pour faire parler quelqu'un d'autre.
  const deposant = String(o.email || (o.lignes[0] || {}).Email || '').trim().toLowerCase();
  const adminDeposant = (S.utilisateurs || []).some(u => String(u.Email || '').trim().toLowerCase() === deposant && u.Administration === 'Modification');
  if (!adminDeposant && (groupes.get(T_NOTES) || []).some(n => String(n.Email || '').trim().toLowerCase() !== deposant)) refus.add('il recréerait une note sous l’adresse d’une autre personne que celle qui l’a supprimée');
  const usr = groupes.get(T_USR) || [], adresses = [...new Set(usr.map(x => String(x.Email || '').trim()))];
  if (adresses.length > 1) refus.add('il rétablirait plusieurs adresses dans Utilisateurs : déclare-les une par une (onglet Utilisateurs)');
  const deja = adresses.filter(a => (S.utilisateurs || []).some(u => String(u.Email || '').trim().toLowerCase() === a.toLowerCase()));
  if (deja.length) refus.add(`l’adresse ${deja[0]} est déjà déclarée dans Utilisateurs`);
  return { groupes, refus: [...refus], illisibles, sensible: groupes.has(T_USR) || groupes.has(T_DRT) };
}
// Ce que la restauration écrira : table, nombre de lignes, et pour les droits d'accès l'adresse et le profil rétablis
function resumeLot(x) {
  return [...x.groupes].map(([t, ls]) => `${esc(LIB_TABLE[t] || t)} (table <code>${esc(t)}</code>) : ${ls.length} ligne${ls.length > 1 ? 's' : ''}${t === T_USR ? ` · adresse <code>${esc(ls[0].Email || '?')}</code>, profil <strong>${esc(ls[0].Profil || '?')}</strong>`
    : t === T_DRT ? ` · profil${ls.length > 1 ? 's' : ''} <strong>${ls.map(p => esc(p.Profil || '?')).join(', ')}</strong> (administration : ${ls.map(p => esc(p.Administration || 'Aucun')).join(', ')})` : ''}`).join('<br>');
}
async function vueCorbeille() {
  $('#vue').innerHTML = '<div class="page"><h1>Corbeille</h1><p class="vide">Lecture…</p></div>';
  let lignes = []; const tables = await listerTables().catch(() => []);
  if (tables.includes(T_CORB)) { try { lignes = enLignes(await grist.docApi.fetchTable(T_CORB)).sort((a, b) => (b.Le || 0) - (a.Le || 0)); } catch (e) { /* non lisible */ } }
  const lots = []; lignes.forEach(l => { let x = lots.find(o => o.lot === l.Lot); if (!x) { x = { lot: l.Lot, le: l.Le, auteur: l.Auteur, email: l.Email, lignes: [] }; lots.push(x); } x.lignes.push(l); });
  lots.forEach(o => { o.examen = examinerLot(o); });
  const conf = lots.find(o => o.lot === S.corbConf && !o.examen.refus.length && o.examen.groupes.size) || null; if (!conf) S.corbConf = null;
  $('#vue').innerHTML = `<div class="page"><h1>Corbeille</h1>
    <p class="intro">Ce qui a été supprimé dans le widget (tableaux, conseils, membres, candidatures, ajustements…) est gardé ici jusqu’à la purge par l’administration, proposée après ${JOURS_CORBEILLE} jours. ${peutModifier('Administration') ? 'Tu vois les suppressions de tout le monde.' : 'Tu vois tes propres suppressions.'} Les corrections des fiches se rattrapent avec « Annuler » ou depuis la fiche.</p>
    ${!tables.includes(T_CORB) ? '<p class="motifs-cas">La corbeille n’est pas encore installée : le propriétaire doit cliquer sur « Compléter l’installation » (Administration).</p>'
      : !lots.length ? '<p class="vide">La corbeille est vide.</p>'
      : `<div class="conteneur-table plein"><table class="travail sans-tri"><thead><tr><th>Supprimé le</th><th class="t">Par</th><th class="t">Contenu</th><th class="t">Sera restauré dans</th><th></th></tr></thead><tbody>${lots.map(o => { const x = o.examen; return `<tr>
        <td class="s">${esc(dateHeure(o.le))}</td><td class="s">${esc(o.auteur || '')}${o.email && o.email !== o.auteur ? `<br><span class="note" style="margin:0">${esc(o.email)}</span>` : ''}</td>
        <td class="t" style="white-space:normal">${o.lignes.slice(0, 6).map(l => esc(l.Libelle)).join('<br>')}${o.lignes.length > 6 ? `<br><span class="note">… et ${o.lignes.length - 6} autre(s)</span>` : ''}</td>
        <td class="t" style="white-space:normal;font-size:12px">${x.refus.length ? `<span style="color:var(--rouge)">Restauration refusée : ${esc(x.refus.join(' ; '))}.</span>` : resumeLot(x) || '<span class="note" style="margin:0">contenu illisible</span>'}${x.illisibles.length && !x.refus.length ? `<br><span class="note" style="margin:0">${x.illisibles.length} ligne(s) illisible(s) ignorée(s)</span>` : ''}</td>
        <td class="s">${x.refus.length || !x.groupes.size ? '' : `<button class="bouton second petit" data-corb-restaurer="${esc(o.lot)}">Restaurer</button> `}<button class="retirer" data-corb-vider="${esc(o.lot)}" title="Supprimer définitivement">✕</button></td></tr>
        ${conf === o ? `<tr><td colspan="5"><div class="import-zone" style="border-style:solid;background:#fdecea;display:block"><strong>Restaurer des droits d’accès ?</strong> Cette restauration rétablit : ${resumeLot(x)}.
          <br>Supprimé par ${esc(o.email || o.auteur || 'auteur inconnu')} le ${esc(dateHeure(o.le))}. Vérifie que c’est bien la personne et le profil attendus : ils donnent accès aux données des élèves dès l’enregistrement.
          <div class="actions" style="margin-top:8px"><button class="bouton" data-corb-confirmer="${esc(o.lot)}">Confirmer la restauration</button><button class="bouton second" data-corb-renoncer>Annuler</button></div></div></td></tr>` : ''}`; }).join('')}</tbody></table></div>`}</div>`;
  const parLot = k => lots.find(o => o.lot === k);
  const restaurer = async o => {
    const { groupes, refus, sensible } = examinerLot(o); if (refus.length || !groupes.size) return erreur(`Restauration refusée : ${refus.join(' ; ') || 'contenu illisible'}.`);
    // droits d'accès : jamais l'identifiant de ligne fourni (une nouvelle ligne, toujours)
    const actions = (avecIds) => [...groupes].map(([t, ls]) => { const cols = [...new Set(ls.flatMap(x => Object.keys(colonnesRestituables(t, x))))];
      return ['BulkAddRecord', t, ls.map(x => avecIds && ![T_USR, T_DRT].includes(t) ? x.id : null), Object.fromEntries(cols.map(k => [k, ls.map(x => x[k] ?? null)]))]; });
    try {
      etat('Restauration…');
      try { await appliquerActions(actions(!sensible), { sansCorbeille: true, libelle: 'restauration depuis la corbeille' }); }
      catch (err) { if (sensible) throw err; await appliquerActions(actions(false), { sansCorbeille: true, libelle: 'restauration depuis la corbeille' }); }   // identifiant déjà repris : nouvelle ligne
      await appliquerActions([['BulkRemoveRecord', T_CORB, o.lignes.map(l => l.id)]], { sansCorbeille: true, sansAnnulation: true });
      S.corbConf = null; await rechargerTables([...groupes.keys()]); etat(`${o.lignes.length} élément(s) restauré(s)`); vueCorbeille();
    } catch (err) { etat(''); erreur('Restauration impossible (droits insuffisants ?) : ' + err.message); }
  };
  $('#vue').querySelectorAll('[data-corb-restaurer]').forEach(b => b.addEventListener('click', () => {
    const o = parLot(b.dataset.corbRestaurer); if (!o) return;
    if (o.examen.sensible) { S.corbConf = o.lot; return vueCorbeille(); }   // confirmation dans la page, avec l'adresse et le profil
    restaurer(o);
  }));
  $('#vue').querySelectorAll('[data-corb-confirmer]').forEach(b => b.addEventListener('click', () => { const o = parLot(b.dataset.corbConfirmer); if (o && S.corbConf === o.lot) restaurer(o); }));
  $('#vue').querySelectorAll('[data-corb-renoncer]').forEach(b => b.addEventListener('click', () => { S.corbConf = null; vueCorbeille(); }));
  $('#vue').querySelectorAll('[data-corb-vider]').forEach(b => b.addEventListener('click', async () => {
    if (!b.dataset.conf) { b.dataset.conf = '1'; b.textContent = 'Confirmer'; return; }
    const o = parLot(b.dataset.corbVider); if (!o) return;
    try { await appliquerActions([['BulkRemoveRecord', T_CORB, o.lignes.map(l => l.id)]], { sansCorbeille: true, sansAnnulation: true }); etat('Supprimé définitivement'); vueCorbeille(); }
    catch (err) { erreur('Suppression impossible : ' + err.message); }
  }));
}

// ----- 20.9 Vérification automatique des règles Grist -----
function droitsTexte(t) {
  const s = String(t || '').trim(), o = {};
  if (s === 'all') 'CRUDS'.split('').forEach(c => { o[c] = '+'; });
  else if (s === 'none') 'CRUDS'.split('').forEach(c => { o[c] = '-'; });
  else for (const [, sg, l] of s.matchAll(/([+-])([CRUDS]+)/g)) l.split('').forEach(c => { o[c] = sg; });
  return o;
}
const formuleNorm = f => String(f || '').replace(/'/g, '"').replace(/\s+/g, '').replace(/^user\.Accessin\[OWNER\]$/, 'user.Access==OWNER');
// Ligne du propriétaire ajoutée par Grist (case « règles pour le groupe OWNER ») : « +CRUD » en tête d'une table, réduite à « +RU » en tête d'une règle
// de colonnes (grist-core 1.7.23 : AccessRules.ts, _addColumnRuleSet puis trimPermissions ; ACLPermissions.ts, AVAILABLE_BITS_COLUMNS). Toute ligne du
// propriétaire qui ne fait qu'autoriser est tolérée.
const estRegleProprietaire = r => formuleNorm(r.aclFormula) === formuleNorm(FORMULE_PROPRIETAIRE) && /^(all|\+[CRUDS]+)$/.test(String(r.permissionsText || '').trim());
const droitsAttendus = ([, p, type]) => Object.fromEntries(p.split(' ').filter(Boolean).map(c => [c, type === 'autoriser' ? '+' : '-']));
const decrireDroits = o => ['R', 'C', 'U', 'D'].filter(c => o[c]).map(c => `${c}${o[c] === '+' ? ' vert' : ' rouge'}`).join(', ') || 'aucune lettre';
// Règles spéciales et règle par défaut, telles que Grist les range (grist-core 1.7.23 : ACLRuleCollection.ts, SPECIAL_RULE_SPECS ; AccessRules.ts, save) :
// - la case « les Éditeurs modifient la structure », décochée, est une ligne « user.Access != OWNER » / « -S » de la ressource PAR DÉFAUT (table « * »,
//   colonnes « * ») ; « *SPECIAL:SchemaEdit » n'existe que dans l'écran de Grist. Sans cette ligne, la règle intégrée donne S aux Éditeurs ;
// - « copier le document entier » (FullCopies) et « voir les règles » (AccessRules), cochées, sont des lignes « +R » des ressources « *SPECIAL » de ce nom ;
// - les deux lignes d'origine des règles par défaut sont intégrées à Grist (non enregistrées) ; une copie enregistrée à l'identique est tolérée.
const FORMULES_EDITEURS = new Set(['user.Access!=OWNER', 'user.Access==EDITOR', 'user.Accessin[EDITOR]', 'user.Accessnotin[OWNER]', '']);
const LIGNES_DEFAUT_GRIST = new Set(['user.Accessin[EDITOR,OWNER]|all', 'user.Accessin[VIEWER]|+R']);
// Contenu des règles : Grist ne l'envoie qu'au propriétaire (ou à tous si « voir les règles » est cochée) ; les autres comptes reçoivent ces deux tables
// vides (GranularAccess.ts, CensorshipInfo.filter). Un document neuf a toujours sa ligne historique n°1 (sandbox/grist/useractions.py, InitNewDoc) :
// le propriétaire d'un document encore sans règle est donc reconnu, et lit « aucune règle posée » au lieu de « vérification réservée au propriétaire ».
// P79 : les deux tables sont lues en même temps (lireTablesRegles, module 17) ; « lu » : la lecture déjà lancée pour le même affichage
// (onglet « Règles Grist » de l'administration), qui n'est alors pas refaite.
async function lireRegles(lu) {
  try {
    const { res, regles } = await (lu && typeof lu.then === 'function' ? lu : lireTablesRegles());
    return { lisible: regles.some(r => r.aclFormula || r.userAttributes || r.permissionsText || r.principals) || res.some(r => r.tableId || r.colIds), res, regles };
  } catch (e) { return { lisible: false, res: [], regles: [] }; }
}
async function verifierRegles(lu) {
  const { lisible, res, regles } = await lireRegles(lu);
  if (!lisible) return { lisible: false };
  // colonnes protégées d'après la structure de la table source, et non d'après ce que reçoit le widget (module « Formulaire »)
  if (typeof chargerStructureSource === 'function') { await chargerStructureSource(); majProtectionsForm(Object.keys((S.source || [])[0] || {})); }
  const cols = c => String(c || '*').split(',').map(x => x.trim()).filter(Boolean).sort().join(',');
  const tri = l => l.sort((a, b) => (a.rulePos || 0) - (b.rulePos || 0));
  const resDe = (t, c) => res.filter(r => r.tableId === t && cols(r.colIds) === c).map(r => r.id);
  const reglesDe = ids => tri(regles.filter(r => ids.includes(r.resource) && !r.userAttributes));
  const donnees = r => ['R', 'C', 'U', 'D'].some(c => droitsTexte(r.permissionsText)[c]);
  const accorde = r => ['R', 'C', 'U', 'D'].some(c => droitsTexte(r.permissionsText)[c] === '+');
  // lignes comparées aux blocs : ni celle du propriétaire (où qu'elle soit), ni celles qui ne portent que sur la structure (S, contrôlée à part)
  const lignesDe = (t, c) => reglesDe(resDe(t, c)).filter(r => String(r.aclFormula || '').trim() && !estRegleProprietaire(r) && donnees(r));
  const comparer = (attendues, trouvees) => {
    const ecarts = [];
    attendues.forEach((a, i) => {
      const f = trouvees[i];
      if (!f) { ecarts.push(`ligne ${i + 1} manquante : ${a[0]}`); return; }
      if (formuleNorm(f.aclFormula) !== formuleNorm(a[0])) ecarts.push(`ligne ${i + 1} : condition « ${f.aclFormula} » au lieu de « ${a[0]} »`);
      const att = droitsAttendus(a), tr = droitsTexte(f.permissionsText);
      if (['R', 'C', 'U', 'D'].some(c => (att[c] || '') !== (tr[c] || '') && !(a[2] === 'autoriser' && f.permissionsText === 'all'))) ecarts.push(`ligne ${i + 1} : lettres ${decrireDroits(tr)} au lieu de ${decrireDroits(att)}`);
    });
    trouvees.slice(attendues.length).forEach((f, j) => ecarts.push(`ligne ${attendues.length + j + 1} en trop : « ${f.aclFormula} » (${decrireDroits(droitsTexte(f.permissionsText))})`));
    return ecarts;
  };
  const blocs = [], retenues = new Set();   // ressources de colonnes rapprochées d'un bloc (exactes ou approchées)
  // Règle de colonnes dont la liste ne correspond pas exactement : on la retrouve par les colonnes qu'elle partage avec la liste attendue,
  // et on signale les colonnes oubliées (une colonne en plus n'est mentionnée que pour un bloc qui ne fait que refuser ; ailleurs, c'est un écart)
  const exactes = new Set(REGLES.filter(b => b.colonnes && !b.vide).flatMap(b => b.tables.map(t => `${t}|${[...b.colonnes].sort().join(',')}`)));
  const approchee = (t, attendues) => {
    let meilleure = null;
    res.filter(r => r.tableId === t && cols(r.colIds) !== '*' && !exactes.has(`${t}|${cols(r.colIds)}`)).forEach(r => {
      const l = cols(r.colIds).split(','), communes = l.filter(c => attendues.includes(c)).length;
      if (communes && (!meilleure || communes > meilleure.communes)) meilleure = { r, l, communes };
    });
    return meilleure;
  };
  const LIB_PROT = { medicales: 'médicale', bancaires: 'bancaire', besoins: 'sur les besoins particuliers', familiales: 'sur la situation familiale' }, tables = await listerTables().catch(() => null);
  REGLES.forEach((b, i) => b.tables.forEach(t => {
    // bloc de colonnes protégées vide : il reste dans la vérification, en écart, sauf si l'administration a confirmé que le formulaire n'a aucune question de ce type
    if (b.vide) { const conf = !!(((S.formulaire || {}).sansQuestions || {})[b.protege]), lib = LIB_PROT[b.protege] || `« ${b.protege} »`;
      blocs.push({ bloc: i, table: t, colonnes: true, etat: conf ? 'conforme' : 'différente', ecarts: conf ? [] : [`aucune colonne ${lib} n’est protégée : vérifie Administration › Formulaire, rubrique « Colonnes protégées »`],
        remarques: conf ? [`aucune colonne ${lib} : le formulaire n’a aucune question de ce type (confirmé dans Administration › Formulaire)`] : [] }); return; }
    const c = b.colonnes ? [...b.colonnes].sort().join(',') : '*'; let trouvees = lignesDe(t, c), ecartsCol = [], remarques = [];
    if (b.colonnes) resDe(t, c).forEach(id => retenues.add(id));
    if (!trouvees.length && b.colonnes) {
      const m = approchee(t, b.colonnes);
      if (m) { trouvees = lignesDe(t, cols(m.r.colIds)); retenues.add(m.r.id);
        // colonnes du bloc saisies dans une seconde règle de colonnes aux lignes identiques (au lieu de compléter la première) : elles comptent aussi
        const couvertes = [...m.l];
        res.filter(r => r.tableId === t && r.id !== m.r.id && cols(r.colIds) !== '*' && !exactes.has(`${t}|${cols(r.colIds)}`) && !retenues.has(r.id)
          && cols(r.colIds).split(',').some(x => b.colonnes.includes(x)) && !comparer(b.regles, lignesDe(t, cols(r.colIds))).length)
          .forEach(r => { retenues.add(r.id); couvertes.push(...cols(r.colIds).split(',')); });
        ecartsCol = b.colonnes.filter(x => !couvertes.includes(x)).map(x => `colonne à ajouter à la règle : ${x}`);
        // une colonne en plus est protégée en plus si le bloc ne fait que refuser, mais OUVERTE en trop si une de ses lignes autorise (vert)
        const enPlus = couvertes.filter(x => !b.colonnes.includes(x));
        if (b.regles.some(r => r[2] === 'autoriser')) ecartsCol.push(...enPlus.map(x => `colonne ouverte en trop (la règle en vert ne doit viser que les colonnes de la liste) : ${x}`));
        else remarques = enPlus.map(x => `colonne protégée en plus (accepté) : ${x}`); }
    }
    // questions qui ressemblent à des données de santé ou bancaires et ne sont pas dans la liste (simple remarque : les mots-clés se trompent parfois)
    if (b.protege && typeof colonnesSensiblesOubliees === 'function') colonnesSensiblesOubliees(b.protege).slice(0, 8).forEach(q => remarques.push(`question qui ressemble à une donnée ${LIB_PROT[b.protege] || b.protege}, non protégée : ${q.label || q.id}`));
    // table pas encore créée (Fregata_import avant le premier import, tables d'une démarche pas encore synchronisée) : Grist ne permet pas encore d'y poser
    // une règle ; elle n'est pas comptée en écart (le propriétaire voit toutes les tables)
    const nonCreee = !trouvees.length && !!tables && !tables.includes(t);
    if (nonCreee) remarques.push('table pas encore créée dans le document : ses règles se saisiront après sa création');
    blocs.push({ bloc: i, table: t, colonnes: !!b.colonnes, etat: !trouvees.length ? 'absente' : null, nonCreee, ecarts: trouvees.length ? [...ecartsCol, ...comparer(b.regles, trouvees)] : [], remarques });
  }));
  blocs.forEach(x => { if (!x.etat) x.etat = x.ecarts.length ? 'différente' : 'conforme'; });
  const enEcart = x => x.etat !== 'conforme' && !x.nonCreee;
  // Règles hors des blocs : structure, copies complètes, lecture des règles, lignes ajoutées aux règles par défaut, règles de colonnes non prévues
  const speciaux = [], ajout = (texte, ecart = true, bloquant = false) => speciaux.push({ texte, ecart, bloquant });
  const defaut = reglesDe(resDe('*', '*'));
  // structure : la première ligne qui règle S et vise les Éditeurs décide (une ligne réservée au propriétaire ne les concerne pas)
  const ligneS = defaut.find(r => droitsTexte(r.permissionsText).S && formuleNorm(r.aclFormula) !== 'user.Access==OWNER');
  const structureOuverte = !ligneS || droitsTexte(ligneS.permissionsText).S !== '-' || !FORMULES_EDITEURS.has(formuleNorm(ligneS.aclFormula));
  if (structureOuverte) ajout('Les Éditeurs peuvent modifier la structure du document : avec une simple formule, n’importe quel compte lit toutes les données (santé et IBAN compris) et peut modifier le widget. Dans Permissions avancées, rubrique « Règles spéciales », décoche « Droits d’édition de la structure » (Permission to edit document structure), puis enregistre.', true, true);
  const ouverte = nom => reglesDe(resDe('*SPECIAL', nom)).some(r => droitsTexte(r.permissionsText).R === '+' && formuleNorm(r.aclFormula) !== 'user.Access==OWNER');
  if (ouverte('FullCopies')) ajout('La case « Permission d’accéder à l’entièreté du document pour tous » (Règles spéciales) est cochée : tout compte peut copier ou télécharger le document complet, sans aucune règle de lecture. Décoche-la.', true, true);
  if (ouverte('AccessRules')) ajout('La case « Permission de voir les règles d’accès » (Règles spéciales) est cochée : tout compte lit les règles, et le widget le prend alors pour le propriétaire du document. Décoche-la.');
  if (!REGLES.some(b => b.tables.includes('*'))) defaut.filter(r => donnees(r) && !estRegleProprietaire(r) && !LIGNES_DEFAUT_GRIST.has(`${formuleNorm(r.aclFormula)}|${String(r.permissionsText || '').trim()}`))
    .forEach(r => ajout(`Règles par défaut (« Toutes ») : ligne ajoutée « ${r.aclFormula || 'tous les autres'} » (${decrireDroits(droitsTexte(r.permissionsText))}) ; garde seulement les lignes d’origine.`));
  const tablesRegles = new Set(REGLES.flatMap(b => b.tables));
  res.filter(r => tablesRegles.has(r.tableId) && cols(r.colIds) !== '*' && !retenues.has(r.id)).forEach(r => {
    const l = reglesDe([r.id]).filter(x => !estRegleProprietaire(x)), ouvre = l.some(accorde);
    ajout(`${r.tableId} : règle de colonnes non prévue (${cols(r.colIds)}), qui passe avant la règle de la table${ouvre ? ' et autorise des lettres en vert : retire-la ou rends-la conforme' : ' (elle ne fait que refuser : acceptée)'}.`, ouvre);
  });
  // alpha 0.73.3 : la propriété « Acces » lit les colonnes de Utilisateurs ; un droit sans colonne (installation pas complétée) ferme à tous ce que sa règle protège
  if ((S.domainesAbsents || []).length) ajout(`Droits_profils ou Utilisateurs : ${pl(S.domainesAbsents.length, 'colonne absente', 'colonnes absentes')} (${S.domainesAbsents.join(', ')}). Fais « Compléter l’installation » (onglet Installation) : sans elle, user.Acces.${S.domainesAbsents[0]} est vide et sa règle ferme ces colonnes à tous les profils, autorisés compris.`, true, true);
  const attr = regles.map(r => { try { return JSON.parse(r.userAttributes || 'null'); } catch (e) { return null; } }).find(a => a && a.name === 'Acces');
  const attributOk = !!attr && attr.tableId === T_USR && /Email/.test(attr.charId || '') && attr.lookupColId === 'Email';
  const v = { lisible: true, blocs, attribut: !!attr, attributOk, speciaux, structureFermee: !structureOuverte, fregataAbsente: !(tables || []).includes(T_FREG),
    aucune: !attr && !regles.some(r => String(r.aclFormula || '').trim() && donnees(r) && !estRegleProprietaire(r)),
    ecarts: blocs.filter(enEcart).length + (attributOk ? 0 : 1) + speciaux.filter(x => x.ecart).length };
  // alerte de l'accueil (propriétaire) : remise à jour à chaque vérification
  S.alerteProtection = v.ecarts ? { proprio: true, v } : null;
  return v;
}
function rapportRegles(v) {
  if (!v.lisible) return '<p class="note">La vérification automatique des règles est réservée au propriétaire du document (Grist ne montre le contenu des règles qu’à lui).</p>';
  const pb = v.blocs.filter(x => x.etat !== 'conforme' || (x.remarques || []).length), nbKo = v.blocs.filter(x => x.etat !== 'conforme' && !x.nonCreee).length, sp = v.speciaux || [];
  return `<section class="graphe regle" style="border-color:${v.ecarts ? 'var(--rouge)' : 'var(--vert)'}"><h2>Vérification automatique des règles installées</h2>
    ${v.ecarts ? `<p class="motifs-cas" style="margin-top:0">${v.ecarts} écart${v.ecarts > 1 ? 's' : ''} avec les règles attendues : corrige-les dans les permissions avancées, puis rouvre cet onglet.${v.aucune ? ' Aucune règle n’est encore posée : tout compte invité sur le document lit et modifie toutes les tables.' : ''} Ne partage pas le document tant que cette vérification n’est pas au vert.</p>` : '<p class="note" style="margin-top:0">✓ Toutes les règles installées correspondent aux règles attendues.</p>'}
    ${sp.filter(x => x.bloquant).map(x => `<p class="motifs-cas" style="color:var(--rouge);margin:6px 0 0"><strong>Bloquant :</strong> ${esc(x.texte)}</p>`).join('')}
    <ul style="margin:6px 0 0 18px;padding:0">
      <li>${v.structureFermee ? '✓ Structure réservée au propriétaire (case décochée)' : '✗ Les Éditeurs peuvent modifier la structure'}</li>
      <li>${v.attributOk ? '✓' : '✗'} Propriété d’utilisateur « Acces »${v.attribut && !v.attributOk ? ' : réglage différent de celui attendu (table Utilisateurs, attribut user.Email, colonne Email)' : !v.attribut ? ' absente' : ''}</li>
      <li>${v.blocs.length - nbKo} règle${v.blocs.length - nbKo > 1 ? 's' : ''} de table conforme${v.blocs.length - nbKo > 1 ? 's' : ''} sur ${v.blocs.length}${v.blocs.some(x => x.nonCreee) ? ' (tables pas encore créées comprises, sans écart)' : ''}</li>
      ${sp.filter(x => !x.bloquant).map(x => `<li${x.ecart ? ' style="color:var(--rouge)"' : ''}>${x.ecart ? '✗' : '·'} ${esc(x.texte)}</li>`).join('')}</ul>
    ${v.structureFermee ? `<p class="note">La structure étant fermée aux Éditeurs, seul le propriétaire peut créer une table ou une colonne : ${v.fregataAbsente ? 'le premier import FREGATA (il crée la table « Fregata_import »), ' : ''}un import FREGATA qui apporte une nouvelle colonne et « Unifier les données » (Pensions) sont à faire depuis son compte. Ne recoche jamais la case pour faire passer un import.</p>` : ''}
    ${pb.length ? `<table class="travail" style="margin-top:8px"><thead><tr><th>Table</th><th>État</th><th class="t">Écarts</th></tr></thead><tbody>${pb.map(x => `<tr><td class="s">${esc(x.table)}${x.colonnes ? ' (colonnes)' : ''}</td>
      <td class="s" style="color:${x.nonCreee ? 'var(--gris)' : x.etat === 'absente' ? 'var(--ocre)' : x.etat === 'conforme' ? 'var(--vert)' : 'var(--rouge)'}">${esc(x.nonCreee ? 'table à venir' : x.etat)}</td><td class="t" style="white-space:normal">${[...x.ecarts.map(esc), ...(x.remarques || []).map(r => `<span class="note" style="margin:0">${esc(r)}</span>`)].join('<br>') || 'aucune règle pour cette table'}</td></tr>`).join('')}</tbody></table>` : ''}</section>`;
}
// Refus de Grist sur la structure (création de table ou de colonne) : « Blocked by … structure access rules » (GranularAccess.ts, AccessCheck._throwError)
const RE_REFUS_STRUCTURE = /structure access rules|access rules: structure/i;
const EXPLICATION_STRUCTURE = 'Cette action crée une table ou une colonne : depuis que les Éditeurs n’ont plus le droit de modifier la structure (réglage voulu), seul le propriétaire du document peut la faire. Demande-lui de la lancer depuis son compte (premier import FREGATA, « Unifier les données »…) ; ne fais pas recocher la case pour autant.';

// ----- 20.9 bis Alerte de l'accueil : données pas encore protégées -----
// Propriétaire : la vérification ci-dessus, refaite à chaque ouverture (alerte posée par verifierRegles). Autres comptes, qui ne lisent pas les règles :
// une table témoin de l'infirmerie lisible alors que le profil n'ouvre pas l'infirmerie montre que les règles ne sont pas (ou plus) posées.
// Lancé avec le préchargement des chapitres, une fois l'accueil affiché.
const TEMOINS_PROTECTION = () => [[T_SANTE, 'Infirmerie', 'données de santé'], [T_INF, 'Infirmerie', 'carnet de l’infirmerie'], [T_DCON, 'Discipline', 'conseils de discipline']];
async function controlerProtection() {
  const v = await verifierRegles().catch(() => ({ lisible: false }));
  if (v.lisible) return S.alerteProtection;
  S.alerteProtection = null;
  if (!S.droits || S.proprio) return null;   // profils pas encore installés : l'accueil le dit déjà
  // Droits_profils est déjà lue au chargement du profil : tous les profils lisibles sans le droit Administration, c'est que sa règle manque
  if ((S.droitsProfils || []).length > 1 && niveau('Administration') === 'Aucun') return (S.alerteProtection = { table: T_DRT, domaine: 'Administration', quoi: 'droits de chaque profil' });
  const tables = await listerTables().catch(() => []);
  for (const [t, d, quoi] of TEMOINS_PROTECTION()) {
    if (niveau(d) !== 'Aucun' || !tables.includes(t)) continue;   // table masquée par Grist : protégée
    // seul le nombre de lignes sert : rien n'est gardé ni affiché
    try { const n = ((await grist.docApi.fetchTable(t)).id || []).length; if (n) { S.alerteProtection = { table: t, domaine: d, quoi }; break; } } catch (e) { /* refusée : protégée */ }
  }
  return S.alerteProtection;
}

// ----- 20.10 RGPD : journal des consultations et conservation -----
const _consultations = new Set(); let _fileConsult = [], _minuterie = null;
function tracerConsultation(e, donnees, contexte) {
  const cle = `${e ? e[COL.dossier] : 'liste'}|${donnees}|${contexte}`; if (_consultations.has(cle)) return; _consultations.add(cle);
  _fileConsult.push({ Dossier: e ? String(e[COL.dossier]) : '', Eleve: e ? nomPrenomEleve(e) : '(liste)', Donnees: donnees, Contexte: contexte });
  clearTimeout(_minuterie); _minuterie = setTimeout(envoyerConsultations, 1500);
}
async function envoyerConsultations() {
  const l = _fileConsult; _fileConsult = []; if (!l.length) return;
  try { if (!(await listerTables()).includes(T_JACC)) return;
    await appliquerActions([['BulkAddRecord', T_JACC, l.map(() => null), Object.fromEntries(['Dossier', 'Eleve', 'Donnees', 'Contexte'].map(k => [k, l.map(x => x[k])]))]], { sansAnnulation: true, sansCorbeille: true });
  } catch (e) { console.warn('Journal des consultations non écrit', e); }
}
// Alpha 0.73.3 : l'élève a-t-il une réponse dans une famille protégée que le profil lit (besoins particuliers, situation familiale) ?
const protegeRenseigne = (e, k) => voitProtege(k) && infosFormulaire().some(i => i.prot === k && !vide(e[i.interne]) && e[i.interne] !== false);
// Après chaque affichage : consultation de données de santé ou bancaires complètes, des besoins particuliers ou de la situation familiale
function tracerAffichage() {
  try {
    if (S.page === 'infirmerie' && S.infFiche) { const e = S.eleves.find(x => x.id === S.infFiche); if (e) tracerConsultation(e, 'médicales', 'Infirmerie : fiche santé'); }
    if (S.page === 'eleves' && S.modeEleves === 'fiches' && S.onglet === 'besoins') { const e = S.eleves.find(x => x.id === S.selection); if (e && COLS_MEDICALES.some(c => c in e && !vide(e[c]))) tracerConsultation(e, 'médicales', 'Fiche élève : besoins particuliers');
      if (e && protegeRenseigne(e, 'besoins')) tracerConsultation(e, 'besoins particuliers', 'Fiche élève : besoins particuliers'); }
    if (S.page === 'eleves' && S.modeEleves === 'fiches' && S.onglet === 'familles' && voitFamille()) { const e = S.eleves.find(x => x.id === S.selection); if (e && protegeRenseigne(e, 'familiales')) tracerConsultation(e, 'familiales', 'Fiche élève : familles'); }
    // informations reliées ou ajoutées d'une famille protégée, affichées dans l'onglet ouvert (émancipé dans Élève, information ajoutée « Adresse de l'ASE »…)
    if (S.page === 'eleves' && S.modeEleves === 'fiches' && S.onglet) { const e = S.eleves.find(x => x.id === S.selection);
      if (e) famillesOnglet(e, S.onglet).forEach(k => tracerConsultation(e, LIB_TRACE_PROT[k] || k, ({ besoins: 'Fiche élève : besoins particuliers', familles: 'Fiche élève : familles' })[S.onglet] || `Fiche élève : ${S.onglet}`)); }
    if (S.page === 'pension' && S.pOuvert) { const e = S.eleves.find(x => x.id === S.pOuvert), I = e && S.intendance.get(String(e[COL.dossier])); if (I && I.IBAN) tracerConsultation(e, 'bancaires', 'Pensions : détail du tiers payeur'); }
  } catch (e) { /* trace facultative */ }
}
const JOURS_CORBEILLE = 30;   // durée après laquelle la purge de la corbeille est proposée (Données et RGPD) ; rien n'est vidé automatiquement (P25)
const DUREES = { consultations: 365, connexions: 183, corbeille: JOURS_CORBEILLE, archives: 730 };
const TABLES_PAR_DOSSIER = tablesDuRegistre(x => x.dossier);   // registre, 20.7 bis : tables rattachées à un dossier, dans l'ordre du registre
const SEUIL_PURGE_PARTIS = 0.3, PLANCHER_PURGE_PARTIS = 10;   // au-delà de max(10 lignes, 30 % d'une table), la purge « élèves partis » demande de taper le nombre de lignes (source incomplète possible)
// ----- 20.11 Sauvegarde et restauration -----
// Tables sauvegardées (toutes celles du registre, 20.7 bis), dans l'ordre du fichier ; seules elles sont reprises d'un fichier de sauvegarde
const TABLES_WIDGET = () => tablesSelon(ORDRE_SAUVEGARDE);
async function sauvegarder(prefixe = 'Sauvegarde') {
  etat('Sauvegarde en cours…');
  const tables = await listerTables().catch(() => []), contenu = {}, illisibles = [];
  for (const t of TABLES_WIDGET().filter(x => tables.includes(x))) { try { contenu[t] = await grist.docApi.fetchTable(t); } catch (e) { illisibles.push(t); } }
  const j = { format: 'gestion-eleves-sauvegarde', version: VERSION_WIDGET, le: new Date().toISOString(), par: S.moiExact || S.moi || '', annee: anneeScolaire(), tables: contenu, illisibles };
  const horo = new Date().toISOString().slice(0, 16).replace('T', '_').replace(':', 'h');
  j.telecharge = telechargerTexte(`${prefixe} gestion des eleves ${horo}.json`, JSON.stringify(j));   // ajouté après coup : absent du fichier
  try { await paramEcrire('sauvegarde', JSON.stringify({ le: j.le, par: j.par, tables: Object.keys(contenu).length }), null); } catch (e) { /* trace facultative */ }
  etat(`Sauvegarde téléchargée : ${Object.keys(contenu).length} tables${illisibles.length ? `, ${illisibles.length} non lisibles avec ton profil` : ''}`);
  return j;
}
// Un fichier de sauvegarde peut venir d'ailleurs : avant tout affichage, seules les tables du widget en sont gardées, et chacune doit avoir la forme
// rendue par Grist (une liste d'identifiants entiers, des colonnes de même longueur), sinon le fichier est refusé. Fonction pure.
function verifierSauvegarde(j) {
  if (!estDicoJSON(j) || !estDicoJSON(j.tables)) throw new Error('ce fichier n’est pas une sauvegarde du widget');
  const connues = new Set(TABLES_WIDGET()), tables = {}, ignorees = [];
  Object.keys(j.tables).forEach(t => {
    if (!connues.has(t)) { ignorees.push(t); return; }
    const T = j.tables[t];
    if (!estDicoJSON(T) || !Array.isArray(T.id) || !T.id.every(Number.isInteger) || Object.keys(T).some(k => !Array.isArray(T[k]) || T[k].length !== T.id.length)) throw new Error(`la table « ${t} » de ce fichier est abîmée`);
    tables[t] = T;
  });
  return { ...j, tables, ignorees };
}
async function apercuRestauration() {
  const j = S._restauration, z = $('#sv-apercu'); if (!j || !z) return;
  const tables = await listerTables().catch(() => []);
  const actuel = {}, perte = t => { const n = Number(actuel[t]), m = (j.tables[t].id || []).length; return Number.isFinite(n) && n - m >= 5 && m < 0.7 * n ? n - m : 0; };   // volume anormal signalé (lot 3)
  // P79 : les tables sont comptées en même temps (elles étaient lues une à une)
  await Promise.all(Object.keys(j.tables).map(async t => { if (!tables.includes(t)) { actuel[t] = null; return; } try { actuel[t] = (await grist.docApi.fetchTable(t)).id.length; } catch (e) { actuel[t] = '?'; } }));
  z.innerHTML = `<div class="import-zone" style="display:block;border-style:solid;margin-top:10px"><strong>Sauvegarde du ${esc(new Date(j.le).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }))}</strong>${j.par ? ` par ${esc(j.par)}` : ''} · version ${esc(j.version || '?')} · année ${esc(j.annee || '?')}
    <p class="note">Coche les tables à remettre dans l’état de la sauvegarde. Leur contenu actuel sera <strong>remplacé</strong> ; une sauvegarde de l’état actuel est d’abord téléchargée automatiquement.</p>
    <table class="travail sans-tri"><thead><tr><th></th><th class="t">Table</th><th>Lignes sauvegardées</th><th>Lignes actuelles</th></tr></thead><tbody>${Object.keys(j.tables).map(t => `<tr>
      <td><input type="checkbox" data-sv-table="${esc(t)}" ${actuel[t] === null ? 'disabled' : ''}></td><td class="s">${esc(t)}</td><td class="s">${Number(Array.isArray(j.tables[t].id) ? j.tables[t].id.length : 0)}</td><td class="s">${actuel[t] === null ? 'table absente' : actuel[t]}${perte(t) ? ` <span style="color:var(--rouge)">(${perte(t)} ligne${perte(t) > 1 ? 's' : ''} de moins après restauration)</span>` : ''}</td></tr>`).join('')}</tbody></table>
    ${(j.ignorees || []).length ? `<p class="note">${j.ignorees.length} table(s) de ce fichier ne sont pas des tables du widget (${esc(j.ignorees.slice(0, 5).join(', '))}${j.ignorees.length > 5 ? '…' : ''}) : elles sont laissées de côté.</p>` : ''}
    <div class="actions" style="margin-top:8px"><button class="bouton danger" id="sv-restaurer">Restaurer les tables cochées</button><button class="bouton second" id="sv-abandon">Abandonner</button></div></div>`;
  $('#sv-abandon').addEventListener('click', () => { S._restauration = null; z.innerHTML = ''; });
  $('#sv-restaurer').addEventListener('click', async ev => {
    const b = ev.currentTarget, choix = [...z.querySelectorAll('[data-sv-table]:checked')].map(x => x.dataset.svTable);
    if (!choix.length) return erreur('Coche au moins une table.');
    const pertes = choix.filter(t => perte(t));
    if (!b.dataset.conf) { b.dataset.conf = '1'; b.textContent = `Confirmer le remplacement de ${choix.length} table(s)${pertes.length ? ` (${pertes.length} avec beaucoup moins de lignes)` : ''}`; return; }
    try {
      const sv = await sauvegarder('Avant restauration');
      if (!sv || !sv.telecharge || choix.some(t => (sv.illisibles || []).includes(t))) throw new Error('la sauvegarde de l’état actuel n’a pas pu être téléchargée en entier : rien n’a été remplacé');
      let meta = null; try { meta = { t: enLignes(await grist.docApi.fetchTable('_grist_Tables')), c: enLignes(await grist.docApi.fetchTable('_grist_Tables_column')) }; } catch (e) { /* métadonnées non lisibles */ }
      const formules = t => { if (!meta) return new Set(FORMULES_CONNUES()[t] || []); const ref = (meta.t.find(x => x.tableId === t) || {}).id; return new Set(meta.c.filter(c => c.parentId === ref && c.isFormula && c.formula).map(c => c.colId)); };
      // P126 (alpha 0.73.13) : la clé « webmail_hotes » de Parametres_generaux ne s'écrit que par le propriétaire du document (règle Grist). Pour un
      // autre compte (Administrateur compris), la restauration de cette table laisse ses lignes « webmail_hotes » en place et ne reprend pas celles
      // de la sauvegarde : sans cela, Grist refusait tout le lot et la restauration s'arrêtait en route. Une ligne de la sauvegarde dont l'identifiant
      // est celui d'une ligne gardée reçoit un identifiant nouveau. Pour le propriétaire, et pour toute autre table, rien ne change.
      const proprio = !choix.includes(T_PGEN) || await lireProprioDocument();
      let webmailGarde = false;
      for (const t of choix) {
        const src = j.tables[t], act = await grist.docApi.fetchTable(t), f = formules(t);
        const cols = Object.keys(src).filter(k => k !== 'id' && k !== 'manualSort' && !f.has(k) && k in act && !k.startsWith('gristHelper'));
        const webmail = (T, i) => t === T_PGEN && !proprio && String((T.Cle || [])[i] ?? '') === 'webmail_hotes';
        const garder = act.id.filter((id, i) => webmail(act, i)), lignes = (src.id || []).map((id, i) => i).filter(i => !webmail(src, i));
        if (garder.length || lignes.length < (src.id || []).length) webmailGarde = true;
        const retirer = act.id.filter(id => !garder.includes(id)), actions = [];
        if (retirer.length) actions.push(['BulkRemoveRecord', t, retirer]);
        if (lignes.length) actions.push(['BulkAddRecord', t, lignes.map(i => (garder.includes(src.id[i]) ? null : src.id[i])), Object.fromEntries(cols.map(k => [k, lignes.map(i => src[k][i])]))]);
        if (actions.length) await appliquerActions(actions, { sansCorbeille: true, sansAnnulation: true });
      }
      await rechargerTables(choix); S._restauration = null; etat(`${choix.length} table(s) restaurée(s)${webmailGarde ? ' · la liste des webmails autorisés est gardée telle quelle : seul le propriétaire du document la restaure' : ''}`); vueAdmin();
    } catch (err) { etat(''); erreur('Restauration interrompue : ' + err.message + ' — la sauvegarde « Avant restauration » permet de revenir en arrière.'); }
  });
}

// ----- 20.12 Tables de cette version -----
async function assurerTablesV48() {
  if (!(await structureModifiable())) return;
  const tables = await listerTables(), creer = [], decl = [];
  if (!tables.includes(T_CORB)) {
    creer.push(['AddTable', T_CORB, [colSaisie('Le', 'DateTime:Europe/Paris'), colSaisie('Auteur'), colSaisie('Email'), colSaisie('Table'), colSaisie('Domaine'), colSaisie('Libelle'), colSaisie('Lot'), colSaisie('Donnees')]]);
    decl.push(['ModifyColumn', T_CORB, 'Le', { formula: 'NOW()', recalcWhen: 0 }], ['ModifyColumn', T_CORB, 'Auteur', { formula: FORMULE_AUTEUR, recalcWhen: 0 }], ['ModifyColumn', T_CORB, 'Email', { formula: 'user.Email', recalcWhen: 0 }]);
  }
  if (!tables.includes(T_JACC)) {
    creer.push(['AddTable', T_JACC, [colSaisie('Le', 'DateTime:Europe/Paris'), colSaisie('Auteur'), colSaisie('Email'), colSaisie('Dossier'), colSaisie('Eleve'), colSaisie('Donnees'), colSaisie('Contexte')]]);
    decl.push(['ModifyColumn', T_JACC, 'Le', { formula: 'NOW()', recalcWhen: 0 }], ['ModifyColumn', T_JACC, 'Auteur', { formula: FORMULE_AUTEUR, recalcWhen: 0 }], ['ModifyColumn', T_JACC, 'Email', { formula: 'user.Email', recalcWhen: 0 }]);
  }
  if (creer.length) await appliquerActions(creer);
  for (const d of decl) { try { await appliquerActions([d]); } catch (e) { /* ignoré */ } }
}

