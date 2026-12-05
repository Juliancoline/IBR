// =====================================================================
// 21. Outils transverses : chargement par chapitre, année scolaire, synchronisation, recherche,
//     fiche en PDF, consultation seule, tri et filtres mémorisés, annulation et corbeille,
//     vérification des règles, RGPD, sauvegarde
// =====================================================================

// ----- 21.1 Chargement par chapitre -----
// Au démarrage, seules les corrections sont lues (elles servent partout) ; chaque chapitre lit ses tables
// quand on l'ouvre, et les chapitres ouverts au profil sont préchargés en arrière-plan une fois l'accueil affiché.
// P78 : une page ne charge que ce qu'elle lit. « Autorisations » et « Options » ne lisent pas la table de la vie scolaire (chambres, remarques) ;
// les candidatures des parents viennent des dossiers eux-mêmes : ni candidatures, ni carnet, ni fiches santé. Les candidatures et l'infirmerie
// (carnet, fiches santé) ont chacune leur lecture (chargerCandidaturesSeules, chargerInfirmerie, module 20) : les maîtres au pair ne lisent que
// les candidatures ; les pages qui lisaient les trois tables citent les deux lectures, pour que chaque table ne soit lue qu'une fois.
const PAGE_CHARGE = {
  eleves: [chargerVieScolaire, chargerCandidaturesSeules, chargerInfirmerie, chargerIntendance, chargerPlans, chargerDossierScolaire],
  stats: [chargerHistorique, chargerOctobreClasses, chargerCandidaturesSeules, chargerInfirmerie],
  // chargerPlans, ici et pour le publipostage : règles « qui est concerné » (P64), lues avant d'afficher le champ « Sortie sans cours »
  tableaux: [chargerTableaux, chargerVieScolaire, chargerIntendance, chargerPlans],
  editeur: [chargerTableaux, chargerVieScolaire, chargerIntendance, chargerPlans],
  tableau: [chargerTableaux, chargerVieScolaire, chargerIntendance, chargerPlans],
  fregata: [chargerFregata, chargerIntendance],
  modifs: [chargerMessagerie],
  tarifs: [chargerPension],
  pension: [chargerPension, chargerIntendance, chargerVerrous, chargerWeekends, chargerFregata, chargerAvoirs, chargerDossierScolaire],
  modeles: [chargerModeles, chargerDiscipline],
  publipostage: [chargerModeles, chargerDiscipline, chargerMessagerie, chargerDossierScolaire, chargerVieScolaire, chargerPension, chargerIntendance, chargerTableaux, chargerPlans],
  autorisations: [chargerPlans],   // chargerPlans : classes encadrées et règles « qui est concerné » (réglages de la vie scolaire)
  cahiers: [chargerVieScolaire, chargerPlans, chargerWeekends, chargerPlansTemp, chargerPension],
  plans: [chargerPlans, chargerVieScolaire, chargerPlansTemp],
  options: [],
  map: [chargerCandidaturesSeules],
  discipline: [chargerDiscipline],
  elections: [chargerModeles],   // chargerModeles : réglage des instances (P68, modèle « _elections »)
  infirmerie: [chargerCandidaturesSeules, chargerInfirmerie, chargerVieScolaire, chargerDossierScolaire],
  dossier: [chargerDossierScolaire, chargerIntendance, chargerCandidaturesSeules, chargerInfirmerie],
  examens: [chargerDossierScolaire, chargerCandidaturesSeules, chargerInfirmerie],
  recherche: [chargerIntendance, chargerFregata],
};
const _faits = new Set(), _enCours = new Map();
// P78 : chargerCandidatures (module 20) lit à la suite les candidatures puis l'infirmerie : une fois faite, les deux lectures séparées le sont aussi.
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

// ----- 21.2 Année scolaire et correspondance des colonnes -----
const COL_DEFAUT = { ...COL };
let ANNEE = { rentree: DATE_RENTREE, demarche: '', colonnes: {}, alerteJours: 7 };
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
const objetRef = x => !!x && typeof x === 'object' && !Array.isArray(x);
const texteRef = (v, defaut) => (typeof v === 'string' && v ? v : defaut);
const listeRef = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string' || (typeof x === 'number' && Number.isFinite(x))).map(String) : []);
// Établissement enregistré dans Parametres_generaux
function appliquerEtab() {
  ETAB = { nom: '', ville: '', adresse: '', titre: '', termine: false, ...(objetRef(S.etabSauve) ? S.etabSauve : {}) };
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
    alerteJours: Number.isFinite(j) && j > 0 ? j : 7, colonnes: objetRef(A.colonnes) ? A.colonnes : {}, ...(A.attendus === undefined ? {} : { attendus: objetRef(A.attendus) ? A.attendus : {} }) };
}
async function chargerAnnee() {
  try {
    const { ligne, valeur, lignes } = await paramLire('annee'); S.anneeLigne = ligne;
    if (valeur) { let a = null; try { a = JSON.parse(valeur); } catch (e) { a = null; } if (objetRef(a)) ANNEE = anneeSure({ ...ANNEE, ...a }, ANNEE); }   // réglage illisible : ceux par défaut, et la suite est lue quand même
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
    [S.servNotesLigne, S.servicesProfils] = lire('services_notes'); if (!objetRef(S.servicesProfils)) S.servicesProfils = null;
    appliquerClasses();
  } catch (e) { /* réglages par défaut */ }
}

// ----- 21.2 bis Référentiel des classes -----
// Classes enregistrées (ou celles de départ), complétées des classes trouvées dans la démarche ; une classe nouvelle ne bloque rien :
// elle reçoit un libellé court, une couleur et un rang par défaut, et une alerte invite à vérifier ses réglages.
function appliquerClasses() {
  const ref = (S.refClassesSauve), sauve = (Array.isArray(ref) ? ref : []).filter(c => objetRef(c) && typeof c.nom === 'string' && c.nom);
  // Options : liste enregistrée (paramètre « options », paires [réponse, libellé]), sinon les réponses trouvées dans la démarche
  const opts = (Array.isArray(S.optionsSauve) ? S.optionsSauve : []).filter(o => Array.isArray(o) && typeof o[0] === 'string' && o[0]);
  OPTIONS.splice(0, OPTIONS.length, ...(opts.length ? opts.map(o => [...o]) : optionsDetectees()));
  // la couleur part dans des attributs style sur presque toutes les pages : seule une couleur #hex est gardée (le sélecteur de couleur n'en produit pas d'autre)
  const base = sauve.map(c => ({ nom: c.nom, court: texteRef(c.court, courtAuto(c.nom)), couleur: couleurSure(c.couleur, '#5d6b64'), postbac: c.postbac !== undefined ? !!c.postbac : /^BTS/i.test(c.nom),
    divisions: listeRef(c.divisions), apprentissage: !!c.apprentissage, vacances: c.vacances !== false,
    entreprise: Array.isArray(c.entreprise) ? c.entreprise.filter(objetRef).map(p => ({ du: texteRef(p.du, ''), au: texteRef(p.au, '') })) : [], examen: texteRef(c.examen, '').trim() }));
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
// ----- 21.2 ter Référentiel des régimes (alpha 0.60), même principe que les classes -----
function appliquerRegimes() {
  const ref = (S.refRegimesSauve), sauve = Array.isArray(ref) ? ref : [];
  const base = sauve.filter(r => objetRef(r) && typeof r.nom === 'string' && r.nom).map(r => { const categorie = texteRef(r.categorie, categorieAuto(r.nom)); return { nom: r.nom, court: texteRef(r.court, courtRegimeAuto(r.nom, categorie)), categorie }; });
  const presents = new Map(); (S.eleves || []).forEach(e => { const r = e[COL.regime]; if (r) presents.set(r, (presents.get(r) || 0) + 1); });
  const connus = new Set(base.map(r => r.nom));
  [...presents.keys()].filter(r => !connus.has(r)).sort((a, b) => a.localeCompare(b)).forEach(nom => { const categorie = categorieAuto(nom);
    base.push({ nom, court: courtRegimeAuto(nom, categorie), categorie, nouveau: true }); });
  S.regimes = base.map(r => ({ ...r, eleves: presents.get(r.nom) || 0 }));
  REF_REGIMES = S.regimes;
}
const nouveauxRegimes = () => (S.regimes || []).filter(r => r.nouveau);
async function ongletRegimes() {
  await chargerUneFois(chargerPension).catch(() => {});
  const T = S.tarifs || { regimes: {} }, B = S.regimesBrouillon || (S.regimesBrouillon = (S.regimes || []).map(r => ({ ...r })));
  const ligne = (r, i) => `<tr class="${r.nouveau ? 'ligne-nouvelle' : ''}">
    <td style="white-space:nowrap"><button class="lien-bouton" data-rg-monter="${i}" ${i ? '' : 'disabled'} title="Monter">↑</button><button class="lien-bouton" data-rg-descendre="${i}" ${i < B.length - 1 ? '' : 'disabled'} title="Descendre">↓</button></td>
    <td class="s"><strong>${esc(r.nom)}</strong>${r.nouveau ? ' <span class="badge-nouveau">nouveau</span>' : ''}</td>
    <td><input type="text" data-rg-court="${i}" value="${esc(r.court || '')}" style="width:80px"></td>
    <td><select data-rg-cat="${i}">${CATEGORIES_REGIME.map(([k, l]) => `<option value="${k}" ${r.categorie === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></td>
    <td class="s" style="text-align:right">${r.eleves || '–'}</td>
    <td class="s">${!regimeFacture(r.categorie) ? '<span class="note">pas de pension</span>' : T.regimes[r.nom] ? '✓' : '<span style="color:var(--rouge)">à compléter</span>'}</td>
    <td class="s">${!r.eleves ? `<button class="retirer" data-rg-retirer="${i}" title="Retirer ce régime du référentiel">✕</button>` : ''}</td></tr>`;
  return `<p class="intro">Les régimes viennent de la démarche synchronisée. Un régime que le widget ne connaît pas est ajouté de lui-même et ne bloque rien ;
      choisis sa catégorie (elle décide de l’internat, des repas et de la facturation), puis son tarif et sa remise de stage dans Tarifs.</p>
    ${nouveauxRegimes().length ? `<div class="import-zone" style="border-style:solid;background:#fff7e6;display:block;margin-bottom:12px"><strong>${nouveauxRegimes().length} régime${nouveauxRegimes().length > 1 ? 's' : ''} nouveau${nouveauxRegimes().length > 1 ? 'x' : ''}</strong> dans la démarche : vérifie la catégorie devinée puis enregistre.</div>` : ''}
    <div class="conteneur-table plein"><table class="travail sans-tri"><thead><tr><th>Ordre</th><th>Régime (démarche)</th><th>Libellé court</th><th>Catégorie</th><th>Élèves</th><th>Tarifs</th><th></th></tr></thead>
    <tbody>${B.map(ligne).join('')}</tbody></table></div>
    <p class="note">Catégories : <strong>interne</strong> (chambre, plans d’internat, étude du soir, week-ends), <strong>interne-externé</strong> (repas sans nuit, compté avec les internes dans les cahiers),
      <strong>demi-pension</strong>, <strong>externe</strong> et <strong>maître au pair</strong> (pas de pension : seulement les photocopies), <strong>autre</strong> (facturé selon son tarif).
      Plusieurs régimes peuvent partager une catégorie (par exemple « Demi-pensionnaire 4 jours » et « Demi-pensionnaire 5 jours ») : chacun a son tarif.</p>
    <div class="actions" style="margin-top:12px">${peutModifier('Administration') ? '<button class="bouton" id="rg-enregistrer">Enregistrer les régimes</button><button class="bouton second" id="rg-annuler">Annuler les changements</button>' : ''}
      ${peutVoir('tarifs') ? '<a href="#" id="rg-tarifs">Régler les tarifs par régime</a>' : ''}</div>`;
}
function brancherRegimes() {
  const B = S.regimesBrouillon; if (!B) return;
  const re = () => vueAdmin();
  $('#vue').querySelectorAll('[data-rg-monter],[data-rg-descendre]').forEach(b => b.addEventListener('click', () => {
    const i = Number(b.dataset.rgMonter ?? b.dataset.rgDescendre), j = b.dataset.rgMonter !== undefined ? i - 1 : i + 1; [B[i], B[j]] = [B[j], B[i]]; re(); }));
  $('#vue').querySelectorAll('[data-rg-court]').forEach(el => el.addEventListener('input', () => { B[Number(el.dataset.rgCourt)].court = el.value.trim(); }));
  $('#vue').querySelectorAll('[data-rg-cat]').forEach(el => el.addEventListener('change', () => { B[Number(el.dataset.rgCat)].categorie = el.value; }));
  $('#vue').querySelectorAll('[data-rg-retirer]').forEach(b => b.addEventListener('click', () => { B.splice(Number(b.dataset.rgRetirer), 1); re(); }));
  if ($('#rg-annuler')) $('#rg-annuler').addEventListener('click', () => { S.regimesBrouillon = null; re(); });
  if ($('#rg-tarifs')) $('#rg-tarifs').addEventListener('click', ev => { ev.preventDefault(); S.ongletTarifs = 'tarifs'; aller('tarifs'); });
  if ($('#rg-enregistrer')) $('#rg-enregistrer').addEventListener('click', async () => {
    if (B.some(r => !r.court)) return erreur('Chaque régime a besoin d’un libellé court.');
    try {
      await paramEcrire('regimes', JSON.stringify(B.map(({ nom, court, categorie }) => ({ nom, court, categorie }))), S.regimesLigne);
      S.regimesBrouillon = null; await chargerAnnee(); recalculer(); etat('Référentiel des régimes enregistré'); re();
    } catch (err) { erreur('Enregistrement impossible : ' + err.message); }
  });
}
const nouvellesClasses = () => (S.classes || []).filter(c => c.nouvelle);
// Réponses de la question « options » : une option par élément (séparés par une virgule suivie d'une majuscule, un point-virgule ou un retour à la ligne)
function optionsDetectees() {
  const n = new Map();
  (S.eleves || []).forEach(e => { const v = e[COL.options]; if (v === null || v === undefined || v === '') return;
    (Array.isArray(v) ? v.filter(x => x !== 'L') : String(v).split(/;|\n|,\s+(?=[A-ZÀ-Ý])/)).map(x => String(x).trim()).filter(Boolean).forEach(x => n.set(x, (n.get(x) || 0) + 1)); });
  return [...n.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => [k, k.length > 40 ? `${k.slice(0, 38)}…` : k]);
}
// ----- Apprentissage (alpha 0.63) : calendrier d'alternance d'une classe, semaine par semaine -----
const frJ = d => `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`;
function joursEntreprise(c) {
  const J = new Set();
  (c.entreprise || []).forEach(p => { const a = dmy(p.du), b = dmy(p.au); if (!a || !b || b < a) return;
    for (let d = new Date(a); d <= b; d = new Date(d.getTime() + 864e5)) { const j = d.getUTCDay(); if (j && j < 6) J.add(isoJ(d)); } });
  return J;
}
// Jours ouvrés regroupés en périodes (un week-end ne coupe pas une période)
function periodesDeJours(J) {
  const out = []; let cur = null;
  [...J].sort().forEach(iso => { const d = new Date(`${iso}T00:00:00Z`);
    if (cur) { let n = new Date(cur.fin.getTime() + 864e5); while (n.getUTCDay() === 0 || n.getUTCDay() === 6) n = new Date(n.getTime() + 864e5); if (isoJ(n) === iso) { cur.fin = d; return; } }
    cur = { debut: d, fin: d }; out.push(cur); });
  return out.map(p => ({ du: frJ(p.debut), au: frJ(p.fin) }));
}
// Semaines de l'année (du premier au dernier trimestre) : au lycée, en entreprise, en vacances, en partie en entreprise, hors trimestre
function semainesAlternance(c, T) {
  const tri = (T && T.trimestres || []).map(t => [dmy(t.debut), dmy(t.fin)]).filter(([a, b]) => a && b), dans = d => tri.some(([a, b]) => d >= a && d <= b);
  if (!tri.length) return [];
  const vac = c.vacances === false ? [] : (T.vacances || []).map(v => [dmy(v.du), dmy(v.au)]).filter(([a, b]) => a && b), J = joursEntreprise(c);
  const debut = tri[0][0], fin = tri[tri.length - 1][1], L = [];
  for (let l = new Date(debut.getTime() - ((debut.getUTCDay() + 6) % 7) * 864e5); l <= fin; l = new Date(l.getTime() + 7 * 864e5)) {
    const jours = [0, 1, 2, 3, 4].map(k => new Date(l.getTime() + k * 864e5)).filter(dans);
    const et = jours.map(d => J.has(isoJ(d)) ? 'E' : vac.some(([a, b]) => d >= a && d <= b) ? 'V' : 'L');
    const etat = !jours.length ? 'hors' : et.every(x => x === 'E') ? 'entreprise' : et.every(x => x === 'V') ? 'vacances' : et.includes('E') ? 'mixte' : et.includes('L') ? 'lycee' : 'vacances';
    L.push({ lundi: l, jours, etat });
  }
  return L;
}
function editeurAlternance(c, i, T) {
  const W = semainesAlternance(c, T), tri = (T && T.trimestres) || [];
  if (!W.length) return '<p class="note">Saisis d’abord le calendrier des trimestres dans Intendance › Tarifs : la frise de l’alternance s’appuie dessus.</p>';
  const LIB = { lycee: 'au lycée', entreprise: 'en entreprise', vacances: 'vacances scolaires', mixte: 'en partie en entreprise', hors: 'hors trimestre' };
  const mois = []; W.forEach((w, k) => { const m = w.lundi.toLocaleDateString('fr-FR', { month: 'short', timeZone: 'UTC' }); if (!mois.length || mois[mois.length - 1][0] !== m) mois.push([m, 1]); else mois[mois.length - 1][1]++; });
  const parTri = tri.map(t => { const a = dmy(t.debut), b = dmy(t.fin), sem = W.filter(w => w.jours.some(d => d >= a && d <= b));
    return `${esc(t.nom)} : <strong>${sem.filter(w => ['lycee', 'mixte'].includes(w.etat)).length}</strong> sem. au lycée, ${sem.filter(w => w.etat === 'entreprise').length} en entreprise`; }).join(' · ');
  return `<div class="alternance" style="--c:${esc(c.couleur || '#5d6b64')}">
    <div class="alternance-tete"><strong>Calendrier d’alternance · ${esc(c.court || c.nom)}</strong><span class="note" style="margin:0">${parTri}</span></div>
    <p class="note" style="margin:4px 0 8px">Clique sur une semaine pour la passer en entreprise (ou la rendre au lycée). La pension de la classe se calcule sur les semaines au lycée.</p>
    <div class="frise" role="group" aria-label="Semaines de l’année">
      <div class="frise-mois" style="grid-template-columns:${mois.map(([, n]) => `${n}fr`).join(' ')}">${mois.map(([m]) => `<span>${esc(m)}</span>`).join('')}</div>
      <div class="frise-semaines" style="grid-template-columns:repeat(${W.length}, 1fr)">${W.map(w => `<button type="button" class="sem sem-${w.etat}" data-alt="${i}|${isoJ(w.lundi)}" ${w.etat === 'hors' ? 'disabled' : ''}
        title="Semaine du ${frJ(w.lundi)} : ${LIB[w.etat]}" aria-label="Semaine du ${frJ(w.lundi)} : ${LIB[w.etat]}">${w.lundi.getUTCDate()}</button>`).join('')}</div>
      <div class="frise-legende">${[['lycee', 'Au lycée'], ['entreprise', 'En entreprise'], ['mixte', 'En partie en entreprise'], ['vacances', c.vacances === false ? 'Vacances (non retirées)' : 'Vacances scolaires']].map(([k, l]) => `<span><i class="sem-${k}"></i>${esc(l)}</span>`).join('')}</div></div>
    <details class="alternance-periodes" ${S.altOuvert === i ? 'open' : ''} data-alt-details="${i}"><summary>Périodes en entreprise (${(c.entreprise || []).length}) : saisie au jour près</summary>
      <table class="travail sans-tri"><thead><tr><th>Du</th><th>Au</th><th></th></tr></thead><tbody>${(c.entreprise || []).map((p, k) => `<tr>
        <td><input type="text" data-ent="${i}|${k}|du" value="${esc(p.du || '')}" placeholder="jj/mm/aaaa" style="width:120px"></td><td><input type="text" data-ent="${i}|${k}|au" value="${esc(p.au || '')}" placeholder="jj/mm/aaaa" style="width:120px"></td>
        <td><button class="retirer" data-ent-suppr="${i}|${k}" title="Retirer cette période">✕</button></td></tr>`).join('') || '<tr><td colspan="3" class="vide">Aucune période en entreprise.</td></tr>'}</tbody></table>
      <button class="bouton second petit" data-ent-ajouter="${i}" style="margin-top:6px">Ajouter une période</button></details></div>`;
}
async function ongletClasses() {
  await chargerUneFois(chargerPension).catch(() => {});
  const L = S.classes || [], absentes = L.filter(c => !c.eleves && !c.nouvelle), T = S.tarifs || { classes: {} };
  const brouillon = S.classesBrouillon || (S.classesBrouillon = L.map(c => ({ ...c, entreprise: (c.entreprise || []).map(p => ({ ...p })) })));
  const ligne = (c, i) => `<tr class="${c.nouvelle ? 'ligne-nouvelle' : ''}${c.apprentissage ? ' ligne-app' : ''}">
    <td style="white-space:nowrap"><button class="lien-bouton" data-cl-monter="${i}" ${i ? '' : 'disabled'} title="Monter">↑</button><button class="lien-bouton" data-cl-descendre="${i}" ${i < brouillon.length - 1 ? '' : 'disabled'} title="Descendre">↓</button></td>
    <td class="s cl-nom"><strong>${esc(c.nom)}</strong>${c.nouvelle ? ' <span class="badge-nouveau">nouvelle</span>' : ''}</td>
    <td><input type="text" data-cl-court="${i}" value="${esc(c.court || '')}" style="width:132px"></td>
    <td><span class="couleur-classe"><input type="color" data-cl-couleur="${i}" value="${esc(c.couleur || '#5d6b64')}" aria-label="Couleur"><span class="classe-pastille" style="--c:${esc(c.couleur || '#5d6b64')}">${esc(c.court || c.nom)}</span></span></td>
    <td style="text-align:center"><input type="checkbox" data-cl-postbac="${i}" ${c.postbac ? 'checked' : ''} aria-label="Post-bac"></td>
    <td style="text-align:center"><input type="checkbox" data-cl-app="${i}" ${c.apprentissage ? 'checked' : ''} aria-label="Classe en apprentissage"></td>
    <td><input type="text" data-cl-examen="${i}" value="${esc(c.examen || '')}" list="cl-examens" placeholder="aucun" style="width:150px" aria-label="Examen préparé par la classe" title="Examen préparé cette année (vide : pas d’examen). Les classes d’examen apparaissent dans Secrétariat › Inscription aux examens."></td>
    <td style="text-align:center"><input type="checkbox" data-cl-vac="${i}" ${c.vacances !== false ? 'checked' : ''} aria-label="Vacances scolaires prises en compte"></td>
    <td><input type="text" data-cl-divisions="${i}" value="${esc((c.divisions || []).join(', '))}" placeholder="ex. 2NDE A" style="width:104px" title="Codes « division » de l’export FREGATA pour cette classe, séparés par des virgules"></td>
    <td class="s" style="text-align:right">${c.eleves || '–'}</td>
    <td class="s">${T.classes[c.nom] ? '✓' : '<span style="color:var(--rouge)">à compléter</span>'}</td>
    <td class="s">${c.nouvelle && absentes.length ? `<select data-cl-reprise="${i}"><option value="">Classe nouvelle</option>${absentes.map(a => `<option value="${esc(a.nom)}" ${c.reprise === a.nom ? 'selected' : ''}>reprend « ${esc(a.court || a.nom)} »</option>`).join('')}</select>`
      : !c.eleves ? `<button class="retirer" data-cl-retirer="${i}" title="Retirer cette classe du référentiel">✕</button>` : ''}</td></tr>
    ${c.apprentissage ? `<tr class="ligne-alternance"><td colspan="12">${editeurAlternance(c, i, T)}</td></tr>` : ''}`;
  return `<p class="intro">Les classes viennent de la démarche synchronisée. Une classe que le widget ne connaît pas est ajoutée d’elle-même et ne bloque rien ;
      vérifie son libellé court, sa couleur et son type, puis ses réglages de pension dans Tarifs. L’ordre ci-dessous est celui des listes et du tableau des effectifs.</p>
    ${nouvellesClasses().length ? `<div class="import-zone" style="border-style:solid;background:#fff7e6;display:block;margin-bottom:12px"><strong>${nouvellesClasses().length} classe${nouvellesClasses().length > 1 ? 's' : ''} nouvelle${nouvellesClasses().length > 1 ? 's' : ''} dans la démarche :</strong> ${nouvellesClasses().map(c => esc(c.nom)).join(', ')}.
      ${absentes.length ? 'Si une classe a seulement été renommée, choisis « reprend … » : ses réglages (libellé, couleur, tarifs) seront repris.' : ''} Enregistre pour les ajouter au référentiel.</div>` : ''}
    <div class="conteneur-table plein"><table class="travail sans-tri table-classes"><thead><tr><th>Ordre</th><th class="cl-nom">Classe (démarche)</th><th>Libellé court</th><th>Couleur</th><th class="case">Post-bac</th>
      <th class="case" title="Classe en apprentissage : ses périodes en entreprise se saisissent dessous et la pension suit sa présence au lycée">Appren&shy;tissage</th><th title="Examen préparé par la classe cette année">Examen</th><th class="case" title="Décoché : les vacances scolaires ne sont pas retirées du calendrier de la classe (alternance propre)">Vacances scolaires</th>
      <th class="case">Division FREGATA</th><th class="case">Élèves</th><th>Tarifs</th><th></th></tr></thead>
    <tbody>${brouillon.map(ligne).join('')}</tbody></table></div>
    <datalist id="cl-examens">${[...new Set(['Baccalauréat', 'Baccalauréat professionnel', 'Baccalauréat technologique', 'BTS', 'BTSA', 'CAP agricole', 'BEPA', 'Diplôme national du brevet', ...brouillon.map(c => c.examen).filter(Boolean)])].map(x => `<option value="${esc(x)}">`).join('')}</datalist>
    <p class="note"><strong>Examen</strong> : l’examen que la classe passe cette année (vide : aucun). Les classes d’examen apparaissent dans Secrétariat › Inscription aux examens, avec leur date limite.
      ${peutModifier('Administration') && brouillon.some(c => !c.examen && examenPropose(c.nom)) ? '<button class="lien-bouton" id="cl-proposer-examens">Proposer les examens d’après le nom des classes</button>' : ''}</p>
    <p class="note">Post-bac : étudiants rangés au pôle BTS de l’internat, sans autorisation de sortie sans cours ni bourse du second degré. Le libellé court sert aux tableaux, PDF et pastilles :
      le changer pour une classe déjà connue sépare ses effectifs d’octobre des années précédentes. Division FREGATA : le ou les codes « division » de l’export FREGATA
      qui correspondent à la classe (séparés par des virgules) ; sans code, la classe n’est pas comparée lors du contrôle FREGATA.</p>
    <p class="note"><strong>Apprentissage</strong> : coche la case pour saisir les semaines où la classe est en entreprise ; la pension de ses élèves se calcule alors sur leurs semaines au lycée (tarif hebdomadaire × semaines), sans remise de stage.
      <strong>Vacances scolaires</strong> : décoche-la si la classe suit son propre calendrier (cours pendant les vacances) ; les vacances saisies dans Tarifs ne sont alors pas retirées de sa présence.</p>
    <div class="actions" style="margin-top:12px">${peutModifier('Administration') ? '<button class="bouton" id="cl-enregistrer">Enregistrer les classes</button><button class="bouton second" id="cl-annuler">Annuler les changements</button>' : ''}
      ${peutVoir('tarifs') ? '<a href="#" id="cl-tarifs">Régler les tarifs par classe</a>' : ''}</div>`;
}
function brancherClasses() {
  const B = S.classesBrouillon; if (!B) return;
  const re = () => vueAdmin();
  $('#vue').querySelectorAll('[data-cl-monter],[data-cl-descendre]').forEach(b => b.addEventListener('click', () => {
    const i = Number(b.dataset.clMonter ?? b.dataset.clDescendre), j = b.dataset.clMonter !== undefined ? i - 1 : i + 1; [B[i], B[j]] = [B[j], B[i]]; re(); }));
  $('#vue').querySelectorAll('[data-cl-court]').forEach(el => el.addEventListener('input', () => { B[Number(el.dataset.clCourt)].court = el.value.trim(); }));
  $('#vue').querySelectorAll('[data-cl-couleur]').forEach(el => el.addEventListener('input', () => { B[Number(el.dataset.clCouleur)].couleur = el.value; const p = el.parentElement.querySelector('.classe-pastille'); if (p) p.style.setProperty('--c', el.value); }));
  $('#vue').querySelectorAll('[data-cl-postbac]').forEach(el => el.addEventListener('change', () => { B[Number(el.dataset.clPostbac)].postbac = el.checked; }));
  $('#vue').querySelectorAll('[data-cl-examen]').forEach(el => el.addEventListener('input', () => { B[Number(el.dataset.clExamen)].examen = el.value.trim(); }));
  if ($('#cl-proposer-examens')) $('#cl-proposer-examens').addEventListener('click', () => { let n = 0; B.forEach(c => { if (!c.examen && examenPropose(c.nom)) { c.examen = examenPropose(c.nom); n++; } }); etat(`${n} examen${n > 1 ? 's' : ''} proposé${n > 1 ? 's' : ''} : vérifie, puis enregistre`); re(); });
  // Apprentissage : la case ouvre le calendrier d'alternance ; vacances scolaires prises en compte ou non
  const reV = () => { const y = $('#vue').scrollTop; re(); $('#vue').scrollTop = y; };
  $('#vue').querySelectorAll('[data-cl-app]').forEach(el => el.addEventListener('change', () => { B[Number(el.dataset.clApp)].apprentissage = el.checked; reV(); }));
  $('#vue').querySelectorAll('[data-cl-vac]').forEach(el => el.addEventListener('change', () => { B[Number(el.dataset.clVac)].vacances = el.checked; reV(); }));
  $('#vue').querySelectorAll('[data-alt]').forEach(b => b.addEventListener('click', () => {
    const [i, iso] = b.dataset.alt.split('|'), c = B[Number(i)], w = semainesAlternance(c, S.tarifs || {}).find(x => isoJ(x.lundi) === iso); if (!w) return;
    const J = joursEntreprise(c), tous = w.jours.length && w.jours.every(d => J.has(isoJ(d)));
    w.jours.forEach(d => { if (tous) J.delete(isoJ(d)); else J.add(isoJ(d)); });
    c.entreprise = periodesDeJours(J); reV(); }));
  $('#vue').querySelectorAll('[data-alt-details]').forEach(dt => dt.addEventListener('toggle', () => { if (dt.open) S.altOuvert = Number(dt.dataset.altDetails); else if (S.altOuvert === Number(dt.dataset.altDetails)) S.altOuvert = null; }));
  $('#vue').querySelectorAll('[data-ent]').forEach(el => el.addEventListener('change', () => { const [i, k, champ] = el.dataset.ent.split('|'); B[Number(i)].entreprise[Number(k)][champ] = el.value.trim(); reV(); }));
  $('#vue').querySelectorAll('[data-ent-suppr]').forEach(b => b.addEventListener('click', () => { const [i, k] = b.dataset.entSuppr.split('|'); B[Number(i)].entreprise.splice(Number(k), 1); reV(); }));
  $('#vue').querySelectorAll('[data-ent-ajouter]').forEach(b => b.addEventListener('click', () => { const c = B[Number(b.dataset.entAjouter)]; (c.entreprise ||= []).push({ du: '', au: '' }); S.altOuvert = Number(b.dataset.entAjouter); reV(); }));
  $('#vue').querySelectorAll('[data-cl-divisions]').forEach(el => el.addEventListener('input', () => { B[Number(el.dataset.clDivisions)].divisions = el.value.split(/[,;]/).map(x => x.trim().toUpperCase()).filter(Boolean); }));
  $('#vue').querySelectorAll('[data-cl-reprise]').forEach(el => el.addEventListener('change', () => {
    const c = B[Number(el.dataset.clReprise)], a = B.find(x => x.nom === el.value); c.reprise = el.value || null;
    if (a) { c.court = a.court; c.couleur = a.couleur; c.postbac = a.postbac; c.examen = a.examen || ''; c.divisions = [...(a.divisions || [])]; c.apprentissage = a.apprentissage; c.vacances = a.vacances; c.entreprise = (a.entreprise || []).map(p => ({ ...p })); } re(); }));
  $('#vue').querySelectorAll('[data-cl-retirer]').forEach(b => b.addEventListener('click', () => { B.splice(Number(b.dataset.clRetirer), 1); re(); }));
  if ($('#cl-annuler')) $('#cl-annuler').addEventListener('click', () => { S.classesBrouillon = null; re(); });
  if ($('#cl-tarifs')) $('#cl-tarifs').addEventListener('click', ev => { ev.preventDefault(); S.ongletTarifs = 'remises'; aller('tarifs'); });
  if ($('#cl-enregistrer')) $('#cl-enregistrer').addEventListener('click', async () => {
    if (B.some(c => !c.court)) return erreur('Chaque classe a besoin d’un libellé court.');
    const malDatees = B.filter(c => c.apprentissage && (c.entreprise || []).some(p => !dmy(p.du) || !dmy(p.au) || dmy(p.au) < dmy(p.du))).map(c => c.court || c.nom);
    if (malDatees.length) return erreur(`Périodes en entreprise aux dates invalides (${malDatees.join(', ')}) : format jj/mm/aaaa, et la fin après le début.`);
    const reprises = B.filter(c => c.reprise);
    const liste = B.filter(c => !reprises.some(r => r.reprise === c.nom)).map(({ nom, court, couleur, postbac, divisions, apprentissage, vacances, entreprise, examen }) => ({ nom, court, couleur, postbac, divisions: divisions || [],
      apprentissage: !!apprentissage, vacances: vacances !== false, entreprise: (entreprise || []).filter(p => p.du || p.au), examen: String(examen || '').trim() }));
    // P69 : libellés courts changés (ancien → nouveau), relevés avant l'écriture ; un ancien libellé encore porté par une classe n'est pas déplacé
    const courtAvant = c => { const src = B.find(x => x.nom === c.nom) || c, r = REF_CLASSES && REF_CLASSES.get(src.reprise || c.nom); return r && !r.nouvelle ? String(r.court || '') : ''; };
    const renoms = liste.map(c => [courtAvant(c), c.court]).filter(([avant, apres]) => avant && avant !== apres && !liste.some(c => c.court === avant));
    try {
      await paramEcrire('classes', JSON.stringify(liste), S.classesLigne);
      const noteOct = await renommerOctobre(renoms);
      // Classe renommée : ses réglages de pension (stage, photocopies, prolongation) et ses modules de facturation suivent son nouveau nom
      if (reprises.length && S.tarifs && peutModifier('Intendance')) {
        const T = JSON.parse(JSON.stringify(S.tarifs));
        reprises.forEach(c => { if (T.classes[c.reprise] && !T.classes[c.nom]) T.classes[c.nom] = T.classes[c.reprise];
          (T.modules || []).forEach(m => { if ((m.classes || []).includes(c.reprise)) m.classes = [...new Set([...m.classes, c.nom])]; }); });
        await assurerTablesPension(); const valeur = JSON.stringify(T);
        await appliquerActions([S.tarifsLigne ? ['UpdateRecord', T_PAR, S.tarifsLigne.id, { Valeur: valeur }] : ['AddRecord', T_PAR, null, { Cle: 'tarifs', Valeur: valeur }]]);
        S.brouillonTarifs = null; await chargerPension();
      }
      S.classesBrouillon = null; await chargerAnnee(); recalculer();
      etat(`Référentiel des classes enregistré${reprises.length && !peutModifier('Intendance') ? ' (tarifs à reprendre par l’intendance)' : ''}${noteOct}`); re();
    } catch (err) { erreur('Enregistrement impossible : ' + err.message); }
  });
}
// P69 : une classe dont le libellé court change emporte ses effectifs d'octobre des années passées (rangés par libellé court). Rien n'est mélangé :
// si l'ancien et le nouveau libellé ont chacun un effectif la même année, rien n'est déplacé. La clé « effectifs_octobre_classes » s'écrit avec le
// droit Statistiques en modification : sans lui, ou en cas de doute, le message renvoie au bouton « Fusionner avec une classe actuelle » de l'onglet.
// Rend la fin du message d'enregistrement ('' quand aucun effectif d'octobre n'est rangé sous un ancien libellé).
async function renommerOctobre(renoms) {
  if (!renoms.length) return '';
  const manuel = ' (effectifs d’octobre à réunir : Statistiques › Effectifs d’octobre, « Fusionner avec une classe actuelle »)';
  try {
    const { ligne, valeur } = await paramLire('effectifs_octobre_classes'); if (!valeur) return '';
    const O = nettoyerOctobre(JSON.parse(valeur)), plein = (a, c) => { const v = (O[a] || {})[c]; return v !== undefined && v !== null && v !== ''; };
    const utiles = renoms.filter(([avant]) => anneesDe(O).some(a => plein(a, avant)));
    if (!utiles.length) return '';
    if (!peutModifier('Statistiques')) return manuel;
    const faits = utiles.filter(([avant, apres]) => !fusionnerClassesOctobre(O, avant, apres).length);
    if (faits.length) { await paramEcrire('effectifs_octobre_classes', JSON.stringify(O), ligne); S.brouillonOct = null; await chargerOctobreClasses(); }
    return faits.length === utiles.length ? ' (effectifs d’octobre des années passées rangés sous le nouveau libellé)' : manuel;
  } catch (e) { return manuel; }
}
// P72 : les périodes de pension ont un nom libre ; « Trimestre » reste dit pour T1, T2, T3…
const motPeriode = t => (/^T\d+$/i.test(String((t || {}).nom || '')) ? 'Trimestre' : 'Période');
const anneeScolaire = () => { const a = dmy(DATE_RENTREE).getUTCFullYear(); return `${a}-${a + 1}`; };

async function ongletAnnee() {
  await chargerUneFois(chargerPension).catch(() => {});
  const cols = S.colonnesSource || [], pb = cols.filter(c => ['manquante', 'ambiguë'].includes(c.etat)), auto = cols.filter(c => c.etat === 'détectée');
  const rentree = dmy(DATE_RENTREE), finAn = new Date(Date.UTC(rentree.getUTCFullYear() + 1, 7, 31));
  const verifs = [];
  ((S.tarifs || {}).trimestres || []).forEach(t => { const d = dmy(t.debut), f = dmy(t.fin);
    if (!d || !f || d < new Date(rentree - 864e5 * 31) || f > finAn) verifs.push(`${motPeriode(t)} ${t.nom} (${t.debut} – ${t.fin}) hors de l’année ${anneeScolaire()} : à mettre à jour dans Tarifs.`); });
  ((S.tarifs || {}).vacances || []).forEach(v => { const d = dmy(v.du), f = dmy(v.au);
    if (!d || !f || d < rentree || f > finAn) verifs.push(`Vacances ${v.nom || ''} (${v.du} – ${v.au}) hors de l’année ${anneeScolaire()} : à mettre à jour dans Tarifs, sinon les semaines dues des arrivées et démissions seront fausses.`); });
  ((S.tarifs || {}).trimestres || []).forEach(t => { const n = semainesCours(S.tarifs, t).length;
    if (n && n !== Number(t.semaines)) verifs.push(`${motPeriode(t)} ${t.nom} : le calendrier donne ${n} semaines de cours, ${t.semaines} sont facturées (Tarifs › Vacances scolaires).`); });
  if (nouvellesClasses().length) verifs.push(`${nouvellesClasses().length} classe(s) nouvelle(s) dans la démarche (${nouvellesClasses().map(c => c.nom).join(', ')}) : vérifie-les dans l’onglet Classes.`);
  const sy = etatSynchro();
  if (sy && sy.filtres.date_fin && new Date(sy.filtres.date_fin) < rentree) verifs.push(`La synchronisation ne retient que les dossiers déposés jusqu’au ${new Date(sy.filtres.date_fin).toLocaleDateString('fr-FR')} : à élargir dans l’outil de synchronisation.`);
  if (sy && !/^\d+$/.test(String((S.syncMeta || {}).demarche_number || ''))) verifs.push('Numéro de démarche introuvable dans « Sync_metadata » : saisis-le ci-dessous.');
  else if (sy && String(S.syncMeta.demarche_number) !== NUM_DEMARCHE) verifs.push(`La synchronisation porte sur la démarche n°${S.syncMeta.demarche_number}, le widget sur la n°${NUM_DEMARCHE}.`);
  // une démarche nouvelle a des tables nouvelles, que les règles Grist posées ne couvrent pas (alerte vue par le propriétaire, seul à lire les règles)
  const vr = S.alerteProtection && S.alerteProtection.v;
  if (vr && vr.blocs.some(x => /^Demarche_/.test(x.table) && x.etat === 'absente' && !x.nonCreee)) verifs.push(`Les tables de la ${libDemarche()} (${tableDS()}…) n’ont pas encore de règles Grist : leurs réponses, santé et IBAN compris, sont lisibles et modifiables par tous les Éditeurs. Saisis-les (onglet Règles Grist).`);
  return `<p class="intro">Ces réglages permettent de passer d’une année scolaire à la suivante sans modifier le code : date de rentrée et démarche suivie (la correspondance des colonnes est dans l’onglet Formulaire).</p>
    <fieldset><legend>Année scolaire ${esc(anneeScolaire())}</legend><div class="actions" style="flex-wrap:wrap;gap:14px">
      <label class="champ"><div class="lbl">Date de rentrée</div><input type="date" id="an-rentree" value="${rentree.toISOString().slice(0, 10)}"></label>
      <label class="champ"><div class="lbl">Numéro de la démarche</div><input type="text" id="an-demarche" value="${esc(ANNEE.demarche || '')}" placeholder="${esc(NUM_DEMARCHE ? `${NUM_DEMARCHE} (détecté)` : 'ex. 123456')}" style="width:140px"></label>
      <label class="champ"><div class="lbl">Alerte si pas de synchronisation depuis (jours)</div><input type="number" min="1" max="90" id="an-alerte" value="${esc(ANNEE.alerteJours || 7)}" style="width:80px"></label></div>
      <p class="note">Le numéro de démarche est lu automatiquement dans « Sync_metadata » ; ne le saisis que pour le forcer. Une nouvelle démarche arrive dans de nouvelles tables (<code>Demarche_&lt;numéro&gt;_…</code>) : elles ne sont protégées qu’une fois leurs règles saisies dans Grist (onglet Règles Grist).</p></fieldset>
    ${verifs.length ? `<div class="import-zone" style="border-style:solid;background:#fff7e6;display:block;margin-top:12px"><strong>À vérifier :</strong><ul style="margin:6px 0 0 18px;padding:0">${verifs.map(v => `<li>${esc(v)}</li>`).join('')}</ul></div>` : '<p class="note" style="margin-top:12px">✓ Trimestres et filtres de synchronisation cohérents avec l’année.</p>'}
    <h2 class="section">Formulaire de la démarche</h2>
    ${!cols.length ? '<p class="vide">Aucun dossier dans la source : rien à vérifier.</p>' : pb.length ? `<p class="motifs-cas">${pb.length} information${pb.length > 1 ? 's' : ''} sans colonne : ${esc(pb.map(c => c.libelle).join(', '))}.</p>`
      : `<p class="note">✓ Les informations essentielles sont reliées${auto.length ? ` ; retrouvées sous un nouveau nom : ${auto.map(c => `${esc(c.libelle)} (<code>${esc(c.reel)}</code>)`).join(', ')}` : ''}.</p>`}
    <p class="note">La correspondance entre les informations du widget et les questions du formulaire se règle dans l’onglet <button class="lien-bouton" data-adm-aller="formulaire">Formulaire</button>.</p>
    ${typeof recalculerColonnesEleve === 'function' && peutModifier('Administration') ? `<p class="note">La colonne « Élève » des tables du widget (suivi, intendance, vie scolaire…) est calculée par Grist avec les colonnes du nom, du prénom et du numéro de dossier reliées le jour de leur création. Si tu as relié ces informations à d’autres questions depuis : <button class="lien-bouton" id="an-recalc-eleve">recalculer la colonne « Élève »</button> (compte propriétaire du document).</p>` : ''}
    <div class="actions" style="margin-top:14px"><button class="bouton" id="an-enregistrer">Enregistrer les réglages de l’année</button></div>
    <h2 class="section">Passer à l’année suivante</h2>
    <ol class="etapes"><li>Fais une sauvegarde (onglet Données et RGPD).</li><li>Mets à jour la date de rentrée ci-dessus, puis vérifie la correspondance des colonnes (onglet Formulaire).</li>
      <li>Mets à jour les trimestres et les tarifs (page Tarifs).</li><li>Reporte l’effectif d’octobre de l’année écoulée (Statistiques, onglet Effectifs d’octobre).</li>
      <li>Archive le journal des modifications (page Modifications), puis purge les données des élèves partis (onglet Données et RGPD).</li></ol>`;
}
function brancherAnnee() {
  const b = $('#an-enregistrer'); if (!b) return;
  $('#vue').querySelectorAll('[data-adm-aller]').forEach(x => x.addEventListener('click', () => { S.adminOnglet = x.dataset.admAller; vueAdmin(); }));
  // P54 : les tables déjà créées gardent la formule du jour de leur création ; elle est réécrite ici, à la demande, d'après la correspondance actuelle
  if ($('#an-recalc-eleve')) $('#an-recalc-eleve').addEventListener('click', async ev => {
    if (!NUM_DEMARCHE) return erreur('Numéro de démarche inconnu : saisis-le ci-dessus avant de recalculer la colonne « Élève ».');
    if (!formuleElevePossible()) return erreur('Colonne « Élève » non recalculée : le nom ou le prénom de l’élève n’est pas relié à une question du formulaire (onglet Formulaire). Grist n’a aucune colonne où les lire.');
    const bt = ev.currentTarget; bt.disabled = true; etat('Recalcul de la colonne « Élève »…');
    let res = null; try { res = await recalculerColonnesEleve(); } catch (err) { res = null; }
    bt.disabled = false;
    if (!res || res.refus) { etat(''); return erreur('Recalcul impossible : il faut être propriétaire du document Grist.'); }
    if (res.echecs.length) erreur(`Colonne « Élève » non recalculée dans : ${res.echecs.join(', ')}.`);
    etat(res.faites.length ? `Colonne « Élève » recalculée dans ${plF(res.faites.length, 'table')}` : 'Aucune table à recalculer');
  });
  b.addEventListener('click', async () => {
    const r = $('#an-rentree').value, n = $('#an-demarche').value.trim(), j = Math.round(nombre($('#an-alerte').value)) || 7;
    if (!r) return erreur('Indique la date de rentrée.');
    if (n && !/^\d+$/.test(n)) return erreur('Le numéro de démarche ne contient que des chiffres.');
    const [a, m, d] = r.split('-'), avant = NUM_DEMARCHE;
    ANNEE = { ...ANNEE, rentree: `${d}/${m}/${a}`, demarche: n, alerteJours: Math.min(90, Math.max(1, j)) };
    try { await paramEcrire('annee', JSON.stringify(ANNEE), S.anneeLigne); S.anneeLigne = (await paramLire('annee')).ligne; }
    catch (err) { return erreur('Enregistrement impossible : ' + err.message); }
    appliquerAnnee(); recalculer(); etat('Réglages de l’année enregistrés');
    // nouvelle démarche : ses tables n'ont aucune règle Grist tant qu'on ne les a pas saisies ; on ouvre l'onglet qui les donne
    if (avant && NUM_DEMARCHE !== avant) { S.adminOnglet = 'regles'; await vueAdmin(); return erreur(`Démarche changée (n°${avant} → n°${NUM_DEMARCHE}) : les règles Grist posées visent encore les tables « Demarche_${avant}_… ». Tant que les règles de « ${tableDS()} » et des autres tables de la démarche ne sont pas saisies (blocs ci-dessous), leurs réponses, santé et IBAN compris, sont lisibles et modifiables par tous les Éditeurs.${S.alerteProtection && S.alerteProtection.proprio ? '' : ' Seul le propriétaire du document peut les saisir : préviens-le.'}`); }
    vueAdmin();
  });
}

// ----- 21.2 ter Liste de mise en place (onglet de l'administration, appelé « Premiers pas » avant P21) : paramétrer le widget pour un établissement -----
// Liste des étapes, chacune avec son état constaté (fait / à faire) et le lien vers l'endroit où la régler.
async function etapesDemarrage() {
  const tables = await listerTables().catch(() => []);
  await chargerUneFois(chargerPension).catch(() => {});
  const v = await verifierRegles().catch(() => ({ lisible: false }));
  const cols = S.colonnesSource || [], manquantes = cols.filter(c => ['manquante', 'ambiguë'].includes(c.etat));
  const recu = (S.source || []).length, bonnesCols = recu && sourceDemarche();
  return [
    { cle: 'source', titre: 'Brancher le widget sur les dossiers', ok: !!bonnesCols,
      detail: bonnesCols ? `${recu} dossiers reçus de la table ${tableDS()}.` : recu ? `Le widget reçoit ${recu} lignes qui ne ressemblent pas aux réponses d’une démarche : sa table source n’est pas la bonne.`
        : 'Le widget ne reçoit aucun dossier.',
      aide: `Clique sur le widget, ouvre le panneau de droite, onglet « Données source » (ou « Données de la vue ») : choisis la table <strong>${esc(tableDS())}</strong>. Règle aussi « Niveau d’accès » sur « Accès complet au document ».` },
    { cle: 'installation', titre: 'Créer les tables du widget', ok: tables.includes(T_USR) && tables.includes(T_DRT) && tables.includes(T_CNX) && !(S.domainesAbsents || []).length,
      detail: (S.domainesAbsents || []).length ? `Droits nouveaux sans colonne (${libellesDomaines(S.domainesAbsents)}) : « Compléter l’installation » avant de saisir les règles.` : 'Tables des utilisateurs, profils, paramètres, corrections… (compte propriétaire du document).', aller: ['admin', 'installation'] },
    { cle: 'etablissement', titre: 'Renseigner l’établissement', ok: !!ETAB.nom,
      detail: ETAB.nom ? `${ETAB.nom}${ETAB.ville ? `, ${ETAB.ville}` : ''}.` : 'Nom, ville et adresse : ils figurent sur l’accueil, les PDF et les courriers.', formulaire: true },
    { cle: 'annee', titre: 'Régler l’année scolaire et relier le formulaire de la démarche', ok: !!S.anneeLigne && !manquantes.length,
      detail: manquantes.length ? `${manquantes.length} information${manquantes.length > 1 ? 's' : ''} du widget sans question du formulaire (${manquantes.slice(0, 4).map(c => c.libelle).join(', ')}${manquantes.length > 4 ? '…' : ''}) : onglet Formulaire, « Proposer automatiquement ».` : `Rentrée le ${DATE_RENTREE}, démarche n°${NUM_DEMARCHE}, formulaire relié.`, aller: ['admin', manquantes.length ? 'formulaire' : 'annee'] },
    { cle: 'classes', titre: 'Valider les classes', ok: !!S.classesLigne && !nouvellesClasses().length,
      detail: `${(S.classes || []).length} classe${(S.classes || []).length > 1 ? 's' : ''} trouvée${(S.classes || []).length > 1 ? 's' : ''}${nouvellesClasses().length ? `, ${nouvellesClasses().length} à valider` : ''} : libellé court, couleur, post-bac, ordre.`, aller: ['admin', 'classes'] },
    { cle: 'regimes', titre: 'Valider les régimes', ok: !!S.regimesLigne && !nouveauxRegimes().length,
      detail: `${(S.regimes || []).length} régime${(S.regimes || []).length > 1 ? 's' : ''} trouvé${(S.regimes || []).length > 1 ? 's' : ''}${nouveauxRegimes().length ? `, ${nouveauxRegimes().length} à valider` : ''} : libellé court et catégorie (internat, repas, facturation).`, aller: ['admin', 'regimes'] },
    { cle: 'tarifs', titre: 'Saisir le calendrier et les tarifs', ok: !!S.tarifsLigne,
      detail: 'Trimestres, vacances scolaires, tarifs par régime, semaines de stage et photocopies par classe (à faire même sans pension, pour le calendrier).', aller: ['tarifs'] },
    { cle: 'utilisateurs', titre: 'Déclarer les utilisateurs et leurs profils', ok: (S.utilisateurs || []).length > 1,
      detail: `${(S.utilisateurs || []).length} utilisateur${(S.utilisateurs || []).length > 1 ? 's' : ''} déclaré${(S.utilisateurs || []).length > 1 ? 's' : ''}. Chacun voit les chapitres de son profil. N’invite tes collègues sur le document qu’une fois l’étape suivante au vert : avant, Grist leur ouvre toutes les données.`, aller: ['admin', 'utilisateurs'] },
    { cle: 'regles', titre: 'Protéger les données dans les règles Grist', ok: !!(v.lisible && v.ecarts === 0),
      detail: v.lisible ? (v.ecarts ? `${v.ecarts} écart${v.ecarts > 1 ? 's' : ''} avec les règles attendues${v.aucune ? ' : aucune règle n’est encore posée' : ''}${(v.speciaux || []).some(x => x.bloquant) ? ', dont un bloquant (règles avancées)' : ''}.` : 'Toutes les règles installées correspondent.') : 'Vérification réservée au propriétaire du document.', aller: ['admin', 'regles'] },
    { cle: 'modeles', titre: 'Personnaliser les documents (logos, pied de page)', ok: !!(S.modeles && S.modeles.has('_commun')), facultatif: true,
      detail: 'Logos et pied de page des PDF et des courriers ; textes des lettres du conseil de discipline.', aller: ['modeles'] },
  ];
}
// Réglages propres à chaque service : rien ne permet de constater qu'ils sont faits, ce ne sont donc pas des étapes à cocher (P21)
// (P63 : la messagerie se règle en haut de la page Modifications, même avec un journal vide ; P74 : le chapitre d'aide de l'établissement, dans la page d'aide)
const REGLAGES_SERVICES = [['discipline', 'Conseil de discipline'], ['plans', 'Plans d’internat'], ['modifs', 'Messagerie (page Modifications › « Réglages de la messagerie »)'], ['aide', 'Aide « Notre établissement »']];
// Formulaire de l'établissement, partagé par la liste de mise en place (Administration) et par l'écran des premiers pas (P21) :
// mêmes champs, même lecture, même enregistrement. « titre » : avec le titre de l'accueil (liste de mise en place seulement).
function formulaireEtabHTML({ titre = false } = {}) {
  return `<div class="grille" style="grid-template-columns:2fr 1fr">
      <label class="champ"><div class="lbl">Nom de l’établissement</div><input type="text" id="pp-nom" value="${esc(ETAB.nom || '')}" placeholder="ex. Lycée agricole de …" style="width:100%"></label>
      <label class="champ"><div class="lbl">Ville</div><input type="text" id="pp-ville" value="${esc(ETAB.ville || '')}" style="width:100%"></label></div>
    <label class="champ" style="display:block;margin-top:8px"><div class="lbl">Adresse (une ligne par ligne)</div><textarea id="pp-adresse" rows="3" style="width:100%">${esc(ETAB.adresse || '')}</textarea></label>
    ${titre ? `<label class="champ" style="display:block;margin-top:8px"><div class="lbl">Titre de l’accueil (facultatif, sinon le nom)</div><input type="text" id="pp-titre" value="${esc(ETAB.titre || '')}" placeholder="ex. EPLEFPA de …" style="width:100%"></label>` : ''}`;
}
// Rend ce qui est saisi, ou null (avec le message) si le nom manque
function lireFormulaireEtab() {
  const nom = $('#pp-nom').value.trim(); if (!nom) { erreur('Indique le nom de l’établissement.'); return null; }
  const maj = { nom, ville: $('#pp-ville').value.trim(), adresse: $('#pp-adresse').value.trim() };
  const t = $('input#pp-titre'); if (t) maj.titre = t.value.trim();   // l'écran des premiers pas a un titre de section du même nom : seul le champ compte
  return maj;
}
// Enregistre la fiche établissement ; rend false (avec le message) si Grist refuse
async function ecrireEtab(maj) {
  ETAB = { ...ETAB, ...maj }; delete ETAB.modele;   // « modele » : réglage de la v50.8, abandonné
  try { await paramEcrire('etablissement', JSON.stringify(ETAB), S.etabLigne); const l = await paramLire('etablissement'); S.etabLigne = l.ligne; S.etabSauve = { ...ETAB }; }
  catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); return false; }
  return true;
}
async function ongletDemarrage() {
  await chargerUneFois(chargerModeles).catch(() => {});
  const E = S.etapesDemarrage = await etapesDemarrage(), obligatoires = E.filter(e => !e.facultatif), faits = obligatoires.filter(e => e.ok).length;
  return `<p class="intro">Ces étapes rendent le widget utilisable par n’importe quel établissement qui synchronise une démarche d’inscription. Chaque étape se coche d’elle-même une fois réglée.</p>
    <div class="progression" aria-label="Avancement"><div style="width:${Math.round(100 * faits / obligatoires.length)}%"></div></div>
    <p class="note" style="margin-top:4px"><strong>${faits} étape${faits > 1 ? 's' : ''} sur ${obligatoires.length}</strong>${faits === obligatoires.length ? ' : le widget est prêt.' : '.'}</p>
    <ol class="premiers-pas">${E.map((e, i) => `<li class="${e.ok ? 'fait' : ''}"><div class="pp-tete"><span class="pp-etat" aria-label="${e.ok ? 'fait' : 'à faire'}">${e.ok ? '✓' : i + 1}</span>
        <strong>${esc(e.titre)}</strong>${e.facultatif ? ' <span class="mini">facultatif</span>' : ''}<span style="flex:1"></span>
        ${e.aller ? `<button class="bouton ${e.ok ? 'second' : ''} petit" data-pp-aller="${esc(e.aller.join('|'))}">${e.ok ? 'Revoir' : 'Régler'}</button>` : ''}</div>
      <p class="note" style="margin:4px 0 0 38px">${esc(e.detail)}</p>
      ${e.aide && !e.ok ? `<p class="motifs-cas" style="margin:6px 0 0 38px">${e.aide}</p>` : ''}
      ${e.liens ? `<p style="margin:6px 0 0 38px">${e.liens.filter(([p]) => peutVoir(p)).map(([p, l]) => `<a href="#" data-pp-page="${p}">${esc(l)}</a>`).join(' · ')}</p>` : ''}
      ${e.formulaire ? `<div class="pp-form">${formulaireEtabHTML({ titre: true })}
        <div class="actions" style="margin-top:8px"><button class="bouton" id="pp-etab">Enregistrer l’établissement</button></div></div>` : ''}</li>`).join('')}</ol>
    ${(() => { const L = REGLAGES_SERVICES.filter(([pg]) => peutVoir(pg));
      return L.length ? `<p class="note" style="margin-top:12px">Ensuite, selon tes besoins, les réglages propres à chaque service (courriers du conseil de discipline, plans d’internat, messagerie pour les courriels, consignes propres à l’établissement dans l’aide) : ${L.map(([pg, l]) => `<a href="#" data-pp-page="${pg}">${esc(l)}</a>`).join(' · ')}.</p>` : ''; })()}
    <div class="actions" style="margin-top:14px">${ETAB.termine ? '<span class="note" style="margin:0">Le rappel de mise en place est masqué sur l’accueil.</span>' : ''}
      ${!peutModifier('Administration') ? '' : ETAB.termine ? '<button class="bouton second" id="pp-rappel">Afficher de nouveau le rappel</button>'
      : '<button class="bouton second" id="pp-terminer">J’ai terminé : masquer le rappel sur l’accueil</button>'}</div>`;   // P2 : ces deux boutons enregistrent, ils ne s'affichent que pour qui peut modifier l'administration
}
async function enregistrerEtab(maj, msg) {
  if (!(await ecrireEtab(maj))) return;
  recalculer(); await chargerPension().catch(() => {}); etat(msg); vueAdmin();
}
function brancherDemarrage() {
  $('#vue').querySelectorAll('[data-pp-aller]').forEach(b => b.addEventListener('click', () => {
    const [page, onglet] = b.dataset.ppAller.split('|'); if (page === 'admin') { S.adminOnglet = onglet; S.classesBrouillon = null; vueAdmin(); } else aller(page); }));
  $('#vue').querySelectorAll('[data-pp-page]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); if (a.dataset.ppPage === 'aide') { S.aideService = 'etablissement'; S.aideRecherche = ''; } aller(a.dataset.ppPage); }));
  if ($('#pp-etab')) $('#pp-etab').addEventListener('click', () => { const maj = lireFormulaireEtab(); if (maj) enregistrerEtab(maj, 'Établissement enregistré'); });
  if ($('#pp-terminer')) $('#pp-terminer').addEventListener('click', () => enregistrerEtab({ termine: true }, 'Rappel masqué : la liste de mise en place reste dans Administration'));
  if ($('#pp-rappel')) $('#pp-rappel').addEventListener('click', () => enregistrerEtab({ termine: false }, 'Rappel affiché sur l’accueil'));
}

// ----- 21.3 Contrôle de la synchronisation avec Démarche Numérique -----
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
async function ongletSynchro() {
  const sy = etatSynchro(), m = S.syncMeta || {};
  let dossiers = null; try { dossiers = enLignes(await grist.docApi.fetchTable(tableDS('dossiers'))); } catch (e) { /* table absente ou non lisible */ }
  const dansChamps = new Set((S.source || []).map(r => String(r[COL_DEFAUT.dossier] ?? r[COL.dossier])));
  // P55 : quand les filtres de la synchronisation ne donnent pas les statuts retenus, ils sont dits « inconnus » (plus de « accepté » supposé) :
  // tous les dossiers de la liste sont alors comparés aux réponses reçues, et le texte prévient que certains sont peut-être écartés exprès
  const statutsConnus = !!(sy && Array.isArray(sy.filtres.statuts) && sy.filtres.statuts.length), statuts = statutsConnus ? sy.filtres.statuts.map(String) : [];
  const retenus = (dossiers || []).filter(d => !statutsConnus || statuts.includes(d.state));
  const nonImportes = retenus.filter(d => !dansChamps.has(String(d.dossier_number)));
  const modifies = sy && sy.le ? retenus.filter(d => { const x = new Date(d.date_derniere_modification_champs || d.date_derniere_modification || 0); return !isNaN(x) && x > sy.le; }) : [];
  const autres = compter((dossiers || []).filter(d => statutsConnus && !statuts.includes(d.state)), d => d.state || 'sans état');
  const lienDS = n => Number(n) < 0 ? '<span class="note">sans dossier</span>' : !NUM_DEMARCHE ? `n°${esc(n)}` : `<a href="${esc(ADRESSE_SERVICE)}/procedures/${esc(NUM_DEMARCHE)}/dossiers/${esc(n)}" target="_blank" rel="noopener">n°${esc(n)}</a>`;
  const dt = v => { const x = new Date(v); return v && !isNaN(x) ? x.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : ''; };
  return `<p class="intro">État de la dernière synchronisation des dossiers de la ${esc(libDemarche())} et dossiers qui méritent un coup d’œil.</p>
    ${!sy ? '<p class="motifs-cas">La table « Sync_metadata » n’est pas lisible : état inconnu.</p>' : `<div class="conteneur-table"><table class="travail"><tbody>
      <tr><td class="s">Dernière synchronisation</td><td class="s"><strong>${esc(sy.le ? sy.le.toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }) : 'inconnue')}</strong>${sy.jours !== null ? ` (il y a ${sy.jours < 1 ? 'moins d’un jour' : `${Math.floor(sy.jours)} jour${sy.jours >= 2 ? 's' : ''}`})` : ''}</td></tr>
      <tr><td class="s">Statut</td><td class="s" style="color:${sy.echec ? 'var(--rouge)' : 'var(--vert)'}"><strong>${esc(sy.statut || 'non renseigné')}</strong>${sy.duree ? ` · durée ${esc(Math.round(Number(sy.duree)))} s` : ''}</td></tr>
      <tr><td class="s">Dossiers retenus</td><td class="s">${statutsConnus ? `statut${statuts.length > 1 ? 's' : ''} ${esc(statuts.join(', '))}` : 'statuts inconnus (les filtres de la synchronisation ne les donnent pas)'}${sy.filtres.date_debut ? `, déposés du ${esc(new Date(sy.filtres.date_debut).toLocaleDateString('fr-FR'))}` : ''}${sy.filtres.date_fin ? ` au ${esc(new Date(sy.filtres.date_fin).toLocaleDateString('fr-FR'))}` : ''}</td></tr>
      <tr><td class="s">Synchronisation complète forcée</td><td class="s">${bool(m.force_full_sync) ? 'oui' : 'non'}</td></tr>
      <tr><td class="s">Dossiers lus par le widget</td><td class="s">${(S.source || []).length}${dossiers ? (statutsConnus ? ` sur ${retenus.length} dossiers retenus` : ` sur ${retenus.length} dossiers dans la liste (tous statuts)`) : ''}</td></tr></tbody></table></div>`}
    ${dossiers === null ? `<p class="note">La liste des dossiers (« ${esc(tableDS('dossiers'))} ») n’est pas lisible avec ton profil : contrôle détaillé impossible.</p>` : `
      <h2 class="section">Dossiers sans leurs réponses (${nonImportes.length})</h2>
      ${sy && !statutsConnus && nonImportes.length ? '<p class="note">Les statuts retenus par la synchronisation ne sont pas connus : cette liste peut contenir des dossiers qu’elle écarte exprès (en construction, refusés…). Regarde leur état avant de t’inquiéter.</p>' : ''}
      ${nonImportes.length && nonImportes.length === retenus.length && retenus.length > 1 ? `<p class="motifs-cas"><strong>Aucun des dossiers retenus n’arrive dans le widget : ce n’est pas un dossier qui bloque.</strong>
        ${!(S.source || []).length ? `Le widget ne reçoit aucune ligne. Vérifie que sa table source (panneau de droite du widget, « Données de la vue ») est <strong>${esc(tableDS())}</strong>, que son accès est « Accès complet au document », et que cette table est remplie dans Grist.`
          : `Le widget reçoit ${(S.source || []).length} lignes, mais aucune ne porte le numéro de ces dossiers : sa table source n’est sans doute pas ${esc(tableDS())} (autre démarche ou autre table).`}</p>` : ''}
      ${nonImportes.length ? `${nonImportes.length === retenus.length && retenus.length > 1 ? '' : `<p class="motifs-cas">Ces dossiers figurent dans la liste mais leurs réponses n’ont pas été importées. C’est le signe typique d’un dossier qui bloque la synchronisation (champ vide inattendu, adresse saisie à la main…). Ouvre-le dans ${SERVICE_INSCRIPTION} et fais corriger la famille si besoin.</p>`}
        <table class="travail"><thead><tr><th>Dossier</th><th>État</th><th>Déposé le</th><th>Modifié le</th></tr></thead><tbody>${nonImportes.map(d => `<tr><td class="s">${lienDS(d.dossier_number)}</td><td class="s">${esc(d.state)}</td><td class="s">${esc(dt(d.date_depot))}</td><td class="s">${esc(dt(d.date_derniere_modification))}</td></tr>`).join('')}</tbody></table>` : '<p class="note">✓ Tous les dossiers retenus ont leurs réponses.</p>'}
      <h2 class="section">Modifiés depuis la dernière synchronisation (${modifies.length})</h2>
      ${modifies.length ? `<p class="note">Ces dossiers ont changé dans ${SERVICE_INSCRIPTION} : les changements arriveront à la prochaine synchronisation.</p>
        <table class="travail"><thead><tr><th>Dossier</th><th>Modifié le</th></tr></thead><tbody>${modifies.slice(0, 50).map(d => `<tr><td class="s">${lienDS(d.dossier_number)}</td><td class="s">${esc(dt(d.date_derniere_modification_champs || d.date_derniere_modification))}</td></tr>`).join('')}</tbody></table>` : '<p class="note">✓ Aucun.</p>'}
      ${autres.length ? `<h2 class="section">Dossiers non retenus</h2><p class="note">${autres.map(([s, n]) => `${n} « ${esc(s)} »`).join(', ')} : ils seront synchronisés une fois acceptés.</p>` : ''}`}
    <h2 class="section">En cas d’échec</h2>
    <p class="note">Un message du type <code>AttributeError: 'NoneType' object has no attribute 'get'</code> signale presque toujours un dossier dont un champ structuré est vide (adresse ou commune saisie à la main, responsable incomplet, nouveau type de champ). Repère le dossier le plus récent ou listé ci-dessus, fais corriger la saisie, puis relance la synchronisation. Si l’erreur persiste, transmets le message aux personnes qui maintiennent l’outil de synchronisation.</p>`;
}

// ----- 21.4 Recherche depuis l'accueil (élèves ; tiers payeurs et responsables pour l'intendance) -----
const rechercheTiersPermise = () => niveau('Intendance') !== 'Aucun' && peutVoir('pension');
function fregataParDossier() { const m = new Map(); (S.fregata || []).forEach(f => { const n = String(f.Dossier || f.dossier || ''); if (n) m.set(n, f); }); return m; }
// P76 : la liste des tiers n'est refaite que si quelque chose a pu changer. Elle est gardée tant que rien n'a été lu ni écrit dans Grist et que rien
// n'a été recalculé (versionDonnees, module 05 : lectures, enregistrements, « ↶ Annuler », dossiers reçus de Grist, réglages), et tant que les
// élèves, l'export FREGATA, l'intendance, les droits et le profil sont les mêmes objets. chargerProfil l'oublie aussi (module 18) : rien ne survit
// à un changement de profil. Sans versionDonnees, ou si Grist ne se laisse pas suivre, rien n'est gardé : la liste est refaite à chaque lettre.
let _tiersMemo = null;
const oublierTiers = () => { _tiersMemo = null; };
function indexTiers() {
  const v = typeof versionDonnees === 'function' ? versionDonnees() : NaN, M = _tiersMemo;
  if (M && M.v === v && M.eleves === S.eleves && M.fregata === S.fregata && M.intendance === S.intendance && M.droits === S.droits && M.profil === S.profil) return M.liste;
  const liste = calculerTiers();
  _tiersMemo = { v, eleves: S.eleves, fregata: S.fregata, intendance: S.intendance, droits: S.droits, profil: S.profil, liste };
  return liste;
}
function calculerTiers() {
  const fP = fregataParDossier(), tiers = new Map();
  S.eleves.forEach(e => {
    const payeur = tiersNumero(e);
    [1, 2, 3].forEach(n => {
      const r = RESP(n); if (vide(e[r.nom]) && vide(e[r.prenom])) return;
      const nom = `${e[r.prenom] || ''} ${maj(e[r.nom])}`.trim(), cle = `${norm(nom)}|${norm(e[r.email] || '')}`;
      if (!tiers.has(cle)) tiers.set(cle, { nom, civilite: e[r.civilite] || '', tel: e[r.tel] || '', email: e[r.email] || '', adresse: adr(e[r.adresse]).label || '', eleves: [] });
      const t = tiers.get(cle); if (!t.tel && e[r.tel]) t.tel = e[r.tel];
      let pay = null; try { pay = infosPaiement(e, fP); } catch (err) { /* intendance non lue */ }
      t.eleves.push({ e, role: `${e[r.lien] || 'Responsable'} · responsable n°${n}`, payeur: payeur === String(n), mode: pay ? pay.mode : '', iban: payeur === String(n) && pay ? pay.tiers.iban : '' });
    });
    if (payeur === 'eleve') {
      const nom = `${e[COL.prenom] || ''} ${maj(e[COL.nom])}`.trim(), cle = `eleve|${e.id}`;
      let pay = null; try { pay = infosPaiement(e, fP); } catch (err) { /* */ }
      tiers.set(cle, { nom, civilite: '', tel: e[COL.tel] || '', email: e[COL.email] || '', adresse: adr(e[COL.adresse]).label || '', eleves: [{ e, role: 'élève payeur de sa pension', payeur: true, mode: pay ? pay.mode : '', iban: pay ? pay.tiers.iban : '' }] });
    }
  });
  return [...tiers.values()];
}
function resultatsRecherche(q, mode) {
  const n = norm(q).trim(), chiffres = q.replace(/\D/g, '');
  if (n.length < 2) return '';
  if (mode === 'tiers') {
    const res = indexTiers().filter(t => norm(`${t.nom} ${t.email}`).includes(n) || (chiffres.length >= 4 && String(t.tel).replace(/\D/g, '').includes(chiffres)) || t.eleves.some(x => norm(`${x.e[COL.nom]} ${x.e[COL.prenom]}`).includes(n)))
      .sort((a, b) => b.eleves.some(x => x.payeur) - a.eleves.some(x => x.payeur) || a.nom.localeCompare(b.nom, 'fr')).slice(0, 15);
    if (!res.length) return '<p class="vide">Aucun tiers ne correspond.</p>';
    return res.map(t => `<div class="resultat-tiers"><strong>${esc(`${t.civilite} ${t.nom}`.trim())}</strong>
      <div class="note" style="margin:2px 0">${[t.tel && lienTel(t.tel), t.email && lienMail(t.email), t.adresse && esc(t.adresse)].filter(Boolean).join(' · ')}</div>
      <ul class="liste-simple">${t.eleves.map(x => `<li><button class="lien-eleve" data-acc-pension="${idSur(x.e.id)}">${esc(maj(x.e[COL.nom]))} ${esc(x.e[COL.prenom] || '')}</button>
        <span class="note">${esc(courtClasse(x.e[COL.classe] || ''))} · ${esc(x.role)}${x.payeur ? ` · <strong>tiers payeur</strong>${x.mode ? `, ${esc(x.mode.toLowerCase())}` : ''}${x.iban ? `, ${esc(masquerIBAN(x.iban))}` : ''}` : ''}${x.e[P.statut] ? ` · ${esc(x.e[P.statut].toLowerCase())}` : ''}</span></li>`).join('')}</ul></div>`).join('');
  }
  const res = S.eleves.filter(e => norm(`${e[COL.nom]} ${e[COL.prenom]} ${e[COL.prenom]} ${e[COL.nom]}`).includes(n) || (chiffres.length >= 4 && String(e[COL.dossier]).includes(chiffres)))
    .sort((a, b) => estInscrit(b) - estInscrit(a) || String(a[COL.nom]).localeCompare(String(b[COL.nom]), 'fr')).slice(0, 15);
  if (!res.length) return '<p class="vide">Aucun élève ne correspond.</p>';
  return `<ul class="liste-simple" style="columns:1">${res.map(e => `<li><button class="lien-eleve" data-acc-eleve="${idSur(e.id)}"><strong>${esc(maj(e[COL.nom]))}</strong>&nbsp;${esc(e[COL.prenom] || '')}</button>
    <span class="note">${esc(e[COL.classe] || '')} · ${esc(e[COL.regime] || '')}${e[P.statut] ? ` · <span style="color:var(--rouge)">${esc(e[P.statut].toLowerCase())}</span>` : ''} · dossier n°${esc(e[COL.dossier])}</span></li>`).join('')}</ul>`;
}
function zoneRecherche() {
  const eleves = peutVoir('eleves'), tiers = rechercheTiersPermise();
  if (!eleves && !tiers) return '';
  const mode = S.accMode === 'tiers' && tiers ? 'tiers' : eleves ? 'eleves' : 'tiers';
  return `<div class="recherche-accueil">
    ${eleves && tiers ? `<div class="recherche-modes" role="tablist" aria-label="Que chercher ?"><button role="tab" style="--c:${COULEURS_ESPACE.eleves}" data-acc-mode="eleves" aria-selected="${mode === 'eleves'}">Élèves</button><button role="tab" style="--c:${COULEURS_ESPACE.intendance}" data-acc-mode="tiers" aria-selected="${mode === 'tiers'}">Tiers payeurs et responsables</button></div>` : ''}
    <input type="search" id="acc-q" autocomplete="off" value="${esc(S.accQ || '')}" placeholder="${mode === 'tiers' ? 'Nom d’un parent ou d’un tiers payeur, courriel, téléphone, nom de l’élève…' : 'Rechercher un élève : nom, prénom ou numéro de dossier…'}">
    <div id="acc-res" aria-live="polite">${resultatsRecherche(S.accQ || '', mode)}</div></div>`;
}
function brancherRecherche() {
  const q = $('#acc-q'); if (!q) return;
  const mode = () => S.accMode === 'tiers' && rechercheTiersPermise() ? 'tiers' : peutVoir('eleves') ? 'eleves' : 'tiers';
  const brancherRes = () => {
    $('#acc-res').querySelectorAll('[data-acc-eleve]').forEach(b => b.addEventListener('click', () => ouvrirFiche(Number(b.dataset.accEleve))));
    $('#acc-res').querySelectorAll('[data-acc-pension]').forEach(b => b.addEventListener('click', () => {
      const e = S.eleves.find(x => x.id === Number(b.dataset.accPension)); if (!e) return;
      Object.assign(S, { qPension: `${e[COL.nom] || ''}`.trim(), pClasse: '', pRegime: '', pDem: '', pCas: false, pLot: 'tous', pOuvert: e.id }); aller('pension');
    }));
  };
  const maj_ = async () => {
    S.accQ = q.value;
    if (mode() === 'tiers' && !chapitrePret('recherche')) { $('#acc-res').innerHTML = '<p class="vide">Chargement des données de l’intendance…</p>'; await chargerChapitre('recherche'); }
    if ($('#acc-res')) { $('#acc-res').innerHTML = resultatsRecherche(q.value, mode()); brancherRes(); }
  };
  q.addEventListener('input', maj_);
  q.addEventListener('keydown', ev => { if (ev.key === 'Enter') { const b = $('#acc-res [data-acc-eleve], #acc-res [data-acc-pension]'); if (b) b.click(); } });
  document.querySelectorAll('[data-acc-mode]').forEach(b => b.addEventListener('click', () => { S.accMode = b.dataset.accMode; rendre(); const z = $('#acc-q'); if (z) { z.focus(); maj_(); } }));
  brancherRes();
}

// ----- 21.5 Fiche élève en PDF (limitée à ce que le profil peut voir) -----
function pdfFiche(e) {
  const tmp = document.createElement('div'), sections = [];
  const texte = n => (n ? n.textContent : '').replace(/\s+/g, ' ').trim();
  const valeurDe = n => { const s = n.querySelector('select'); if (s) return texte(s.options[s.selectedIndex]) || '—'; const i = n.querySelector('input[type=text], input:not([type]), textarea'); if (i) return i.value; return texte(n.querySelector('.val')) || texte(n); };
  [['eleve', 'Élève'], ['familles', 'Familles'], ['scolarite', 'Scolarité'], ['vie', 'Vie scolaire'], ['besoins', 'Besoins particuliers'], ...(voitDossier() ? [['dossier', 'Dossier scolaire']] : [])].forEach(([k, titre]) => {
    let html = ''; try { html = PANNEAUX[k](e); } catch (err) { return; }
    tmp.innerHTML = html; const lignes = [];
    tmp.querySelectorAll('h2, h3, .champ, ul.autorisations li, ul.pieces-liste li, .cases, p.note').forEach(n => {
      if (n.closest('.champ') && n !== n.closest('.champ')) return;
      if (/^H[23]$/.test(n.tagName)) { const t = texte(n); if (t) lignes.push([t.toUpperCase(), '']); }
      else if (n.classList.contains('champ')) lignes.push([texte(n.querySelector('.lbl')), valeurDe(n)]);
      else if (n.tagName === 'LI' && n.closest('.pieces-liste')) lignes.push([texte(n.querySelector('.pl-nom')), texte(n.querySelector('.pl-etat'))]);
      else if (n.tagName === 'LI') lignes.push([texte(n.querySelector('span:last-child')).replace(/\s*\(non concerné.*$/, ''), n.classList.contains('non-concerne') ? 'non concerné' : valeurDe(n)]);
      else if (n.classList.contains('cases')) lignes.push(['Options', [...n.querySelectorAll('input:checked')].map(i => texte(i.parentElement)).join(', ') || 'aucune']);
      else if (/^(Chambre|Cas particulier)/.test(texte(n)) && /:/.test(texte(n))) { const t = texte(n), i = t.indexOf(':'); lignes.push([t.slice(0, i).trim(), t.slice(i + 1).trim()]); }
    });
    if (lignes.length) sections.push({ titre, entetes: ['Information', 'Valeur'], lignes, largeurs: { 0: 62 } });
  });
  if (COLS_MEDICALES.some(c => c in e)) tracerConsultation(e, 'médicales', 'Fiche élève en PDF');
  ['besoins', 'familiales'].forEach(k => { if (protegeRenseigne(e, k)) tracerConsultation(e, LIB_TRACE_PROT[k], 'Fiche élève en PDF'); });
  exporterPDF({ modele: 'fiche-eleve', nom: `Fiche ${maj(e[COL.nom])} ${e[COL.prenom] || ''}`.trim(), titre: `${maj(e[COL.nom])} ${e[COL.prenom] || ''}`.trim(), paysage: false, compact: true,
    sousTitre: `${e[COL.classe] || 'Classe non renseignée'} · ${e[COL.regime] || ''} · dossier n°${e[COL.dossier]} · ${statutEleve(e)} · informations visibles avec le profil « ${S.profil || 'tous droits'} »`, sections });
}

// ----- 21.6 Consultation seule : les commandes d'écriture sont désactivées -----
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

// ----- 21.7 Tri des colonnes et filtres mémorisés -----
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
const FILTRES_MEMO = ['modeElevesMemo', 'fClasse', 'fRegime', 'fStatutE', 'statClasse', 'fStatut', 'fClasseF', 'fChamp', 'pClasse', 'pCas', 'pLot', 'pPeriode', 'pRegime', 'pDem', 'pBoursF', 'pLotT', 'pModeF', 'pVue',
  'ongletStats', 'vuePluri', 'ongletTarifs', 'aOnglet', 'aClasse', 'aRegime', 'aAut', 'aVal', 'aTri', 'cClasse', 'cTri', 'oOnglet', 'oClasse', 'oRegime', 'infOnglet', 'infClasse', 'infRegime',
  'mapFiltre', 'elOnglet', 'discOnglet', 'weClasse', 'tabParPage', 'ongletJournal', 'accMode', 'tris', 'dscClasse', 'dscMode', 'dscIncomplets', 'exaOnglet', 'exaClasse', 'exaIncomplets', 'amClasse', 'amExamens', 'ppGroupe'];
const cleFiltres = () => `gestion-eleves:filtres:${S.moi || 'anonyme'}`;
let _filtresMemo = '';
function memoriserFiltres() {
  try { const j = JSON.stringify(Object.fromEntries(FILTRES_MEMO.filter(k => S[k] !== undefined).map(k => [k, S[k]]))); if (j !== _filtresMemo) { localStorage.setItem(cleFiltres(), j); _filtresMemo = j; } } catch (e) { /* stockage indisponible */ }
}
function restaurerFiltres() {
  try { const j = localStorage.getItem(cleFiltres()); if (!j) return; const o = JSON.parse(j); FILTRES_MEMO.forEach(k => { if (k in o && o[k] !== null && typeof o[k] === typeof (S[k] ?? o[k])) S[k] = o[k]; }); _filtresMemo = j; } catch (e) { /* stockage indisponible */ }
}
function oublierFiltres() { try { localStorage.removeItem(cleFiltres()); } catch (e) { /* */ } _filtresMemo = ''; }

// ----- 21.8 Annulation de la dernière action et corbeille -----
const HORS_SUIVI = new Set([T_CNX, T_JACC, T_CORB]), HORS_CORBEILLE = new Set([T_COR, T_JOU, T_CNX, T_JACC, T_CORB]);
const OPS_LIGNES = new Set(['AddRecord', 'BulkAddRecord', 'UpdateRecord', 'BulkUpdateRecord', 'RemoveRecord', 'BulkRemoveRecord']);
// Colonnes calculées par formule, jamais réécrites par une annulation ou une restauration (Grist refuse une valeur dans une colonne de formule :
// « Can't save value to formula column », sandbox/grist/useractions.py, _ensure_column_accepts_data). « Eleve » est mise en formule par colonneEleveCalculee.
const FORMULES_CONNUES = () => ({ [T_USR]: DOMAINES.map(d => d[0]), ...Object.fromEntries([T_AJU, T_INT, T_VSC, T_WE, T_DCON, T_CAND, T_SANTE, T_INF, T_DSC].map(t => [t, ['Eleve']])) });
const LIB_TABLE = { [T_HORS]: 'élève sans dossier', [T_COR]: 'fiche élève', [T_JOU]: 'journal', [T_TAB]: 'tableau de travail', [T_VAL]: 'tableau de travail', [T_AJU]: 'pension', [T_VER]: 'lot de facturation', [T_AVO]: 'avoir', [T_MOD]: 'modèle de document', [T_INT]: 'intendance',
  [T_VSC]: 'vie scolaire', get [T_WE]() { return tagWE() === 'BTS' ? 'week-ends BTS' : 'week-ends'; },   // P60 : « BTS » seulement si le public des week-ends est celui des BTS
  [T_PTMP]: 'plan temporaire', [T_PVS]: 'réglages de la vie scolaire', [T_PGEN]: 'réglages généraux', [T_PSEC]: 'réglages du secrétariat',
  [T_DMEM]: 'membre du conseil de discipline', [T_DCON]: 'conseil de discipline', [T_CAND]: 'candidature', [T_INF]: 'carnet de l’infirmerie', [T_SANTE]: 'fiche santé',
  [T_USR]: 'utilisateur', [T_DRT]: 'profil', [T_DEC]: 'décision FREGATA', Pension_parametres: 'tarifs', Fregata_import: 'export FREGATA', [T_DSC]: 'dossier scolaire', [T_NOTES]: 'note' };
const domaineTable = t => [T_INF, T_SANTE].includes(t) ? 'Infirmerie' : t === T_INT ? 'Donnees_bancaires' : '';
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
  if (!suivies.length || (opts.sansAnnulation && opts.sansCorbeille)) return grist.docApi.applyUserActions(actions);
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
  if (!opts.sansAnnulation) {
    const inv = inverser(actions, r.retValues || [], avant);
    const idsCorb = corb.length ? (r.retValues || [])[actions.length] : null;
    if (inv.length && Array.isArray(idsCorb) && idsCorb.length) inv.push(['BulkRemoveRecord', T_CORB, idsCorb]);   // annuler une suppression la retire aussi de la corbeille
    if (inv.length) { S.annulations.push({ libelle: opts.libelle || libelleActions(actions), le: new Date(), actions: inv, tables: [...new Set(suivies.map(a => a[1]))] }); if (S.annulations.length > 20) S.annulations.shift(); majBoutonAnnuler(); }
  }
  return corb.length ? { ...r, retValues: (r.retValues || []).slice(0, actions.length) } : r;
}
// Chargeur à relancer après une annulation ou une restauration, selon la table touchée
const CHARGEUR_TABLE = () => ({ [T_HORS]: chargerSuivi, [T_COR]: chargerSuivi, [T_JOU]: chargerSuivi, [T_DEC]: chargerSuivi, [T_TAB]: chargerTableaux, [T_VAL]: chargerTableaux, [T_AJU]: chargerPension, Pension_parametres: chargerPension,
  [T_VER]: chargerVerrous, [T_AVO]: chargerAvoirs, [T_MOD]: chargerModeles, [T_INT]: chargerIntendance, [T_VSC]: chargerVieScolaire, [T_WE]: chargerWeekends, [T_PTMP]: chargerPlansTemp, [T_PVS]: chargerPlans, [T_PGEN]: chargerHistorique,
  [T_PSEC]: chargerDiscipline, [T_DMEM]: chargerDiscipline, [T_DCON]: chargerDiscipline, [T_CAND]: chargerCandidaturesSeules, [T_INF]: chargerInfirmerie, [T_SANTE]: chargerInfirmerie,
  [T_USR]: chargerProfil, [T_DRT]: chargerProfil, Fregata_import: chargerFregata, [T_NOTES]: chargerNotes, [T_DSC]: chargerDossierScolaire });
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
async function annulerDerniere() {
  const d = S.annulations.pop(); majBoutonAnnuler(); if (!d) return;
  try {
    etat('Annulation…');
    await appliquerActions(d.actions, { sansAnnulation: true, sansCorbeille: true });
    await rechargerTables(d.tables); etat(`Action annulée : ${d.libelle}`); rendre();
  } catch (err) { etat(''); erreur(`Annulation impossible (${d.libelle}) : ${err.message}. Les données ont pu être modifiées entre-temps.`); }
}

// Une ligne de Corbeille peut être écrite hors du widget, avec la table et le contenu de son choix, puis « restaurée » avec les droits de qui clique.
// La restauration ne vise donc que les tables que le widget met lui-même à la corbeille (liste fermée), jamais une table de Grist (_grist_…)
// ni de la synchronisation (Demarche_…). Utilisateurs et Droits_profils (droits d'accès) demandent une confirmation qui montre l'adresse et le profil.
const TABLES_CORBEILLE = () => new Set([T_HORS, T_DEC, T_FREG, 'Pension_parametres', T_VER, T_AVO, T_TAB, T_VAL, T_DSC, T_DCON, T_DMEM, T_INF, T_MOD, T_PTMP, T_NOTES, T_USR, T_DRT]);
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

// ----- 21.9 Vérification automatique des règles Grist -----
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
// P79 : les deux tables sont lues en même temps (lireTablesRegles, module 18) ; « lu » : la lecture déjà lancée pour le même affichage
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
  if ((S.domainesAbsents || []).length) ajout(`Droits_profils ou Utilisateurs : ${plF(S.domainesAbsents.length, 'colonne absente', 'colonnes absentes')} (${S.domainesAbsents.join(', ')}). Fais « Compléter l’installation » (onglet Installation) : sans elle, user.Acces.${S.domainesAbsents[0]} est vide et sa règle ferme ces colonnes à tous les profils, autorisés compris.`, true, true);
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

// ----- 21.9 bis Alerte de l'accueil : données pas encore protégées -----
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

// ----- 21.10 RGPD : journal des consultations et conservation -----
const _consultations = new Set(); let _fileConsult = [], _minuterie = null;
function tracerConsultation(e, donnees, contexte) {
  const cle = `${e ? e[COL.dossier] : 'liste'}|${donnees}|${contexte}`; if (_consultations.has(cle)) return; _consultations.add(cle);
  _fileConsult.push({ Dossier: e ? String(e[COL.dossier]) : '', Eleve: e ? `${maj(e[COL.nom])} ${e[COL.prenom] || ''}`.trim() : '(liste)', Donnees: donnees, Contexte: contexte });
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
const TABLES_PAR_DOSSIER = [T_COR, T_DEC, T_AJU, T_INT, T_VSC, T_WE, T_CAND, T_INF, T_SANTE, T_DSC];
const SEUIL_PURGE_PARTIS = 0.3, PLANCHER_PURGE_PARTIS = 10;   // au-delà de max(10 lignes, 30 % d'une table), la purge « élèves partis » demande de taper le nombre de lignes (source incomplète possible)
// Dossiers encore vivants (lot 3) : la table source ENTIÈRE (la vue reçue par onRecords peut être filtrée ou liée à une sélection), la vue reçue,
// et les élèves sans dossier (Eleves_hors_demarche). « lue » : la table source complète a bien été lue et n'est pas vide.
async function dossiersVivants(tables) {
  const vus = new Set(), cols = [...new Set([S.colDossierReel, COL.dossier, COL_DEFAUT.dossier].filter(Boolean))];
  const prendre = L => (L || []).forEach(r => cols.forEach(c => { const v = String(r[c] ?? '').trim(); if (v) vus.add(v); }));
  prendre(S.source);
  const sources = new Set([tableDS()]); let lue = false;
  try { if (typeof grist.getSelectedTableId === 'function') { const t = await grist.getSelectedTableId(); if (t) sources.add(t); } } catch (e) { /* API absente */ }
  for (const t of sources) { if (!tables.includes(t)) continue; try { const L = enLignes(await grist.docApi.fetchTable(t)); if (L.length) lue = true; prendre(L); } catch (e) { /* illisible */ } }
  let hors = S.hors || []; if (tables.includes(T_HORS)) { try { hors = enLignes(await grist.docApi.fetchTable(T_HORS)); } catch (e) { /* on garde S.hors */ } }
  hors.forEach(h => { const v = String(h.Dossier ?? '').trim(); if (v) vus.add(v); });
  return { vus, lue };
}
// Tout ce que l'onglet Données propose de purger, relu à chaque appel (affichage, puis de nouveau au clic de confirmation).
// Une ligne « partie » a un numéro de dossier Démarche Numérique (chiffres seuls : jamais « _referentiel », « _examens » ni un élève sans dossier « -n »)
// absent de tous les dossiers vivants. Refus (sans bouton) si la source complète n'est pas lue ; volume anormal : alerte en rouge et confirmation renforcée.
async function calculerPurges() {
  const tables = await listerTables().catch(() => []);
  const lire = async t => { if (!tables.includes(t)) return null; try { return enLignes(await grist.docApi.fetchTable(t)); } catch (e) { return null; } };
  const vieux = (l, champ, jours) => (l || []).filter(r => { const d = enDate(r[champ]); return d && (Date.now() - d) / 864e5 > jours; });
  // P79 : toutes les lectures partent en même temps (elles se suivaient une à une) ; chacune garde son propre résultat, lisible ou non
  const [consult, cnx, corb, jou, { vus, lue }, ...parDossier] = await Promise.all([lire(T_JACC), lire(T_CNX), lire(T_CORB), lire(T_JOU), dossiersVivants(tables), ...TABLES_PAR_DOSSIER.map(lire)]);
  const lus = Object.fromEntries(TABLES_PAR_DOSSIER.map((t, i) => [t, parDossier[i]]));
  // nom affiché de chaque dossier parti : colonne Eleve, corrections du nom et du prénom, puis journal
  const noms = new Map(), np = new Map(), cNom = [COL.nom, COL_DEFAUT.nom], cPre = [COL.prenom, COL_DEFAUT.prenom];
  (lus[T_COR] || []).forEach(r => { const d = String(r.Dossier || ''), o = np.get(d) || {}; if (cNom.includes(r.Colonne) && r.Valeur) o.n = maj(r.Valeur); if (cPre.includes(r.Colonne) && r.Valeur) o.p = r.Valeur; np.set(d, o); });
  np.forEach((o, d) => { const x = [o.n, o.p].filter(Boolean).join(' '); if (x) noms.set(d, x); });
  TABLES_PAR_DOSSIER.forEach(t => (lus[t] || []).forEach(r => { const d = String(r.Dossier || ''); if (r.Eleve && !noms.has(d)) noms.set(d, String(r.Eleve)); }));
  (jou || []).forEach(r => { const d = String(r.Dossier || ''); if (r.Eleve && !noms.has(d)) noms.set(d, String(r.Eleve)); });
  const partis = TABLES_PAR_DOSSIER.map(t => { const l = lus[t]; if (l === null) return { t, l: null };
    const p = l.filter(r => /^\d+$/.test(String(r.Dossier ?? '').trim()) && !vus.has(String(r.Dossier).trim()));
    const refus = !p.length ? '' : !lue ? `la table source des dossiers (${tableDS()}) n’a pas pu être lue en entier ou est vide : sans elle, tous les élèves paraîtraient partis` : '';
    const alerte = refus || p.length <= Math.max(PLANCHER_PURGE_PARTIS, SEUIL_PURGE_PARTIS * l.length) ? ''
      : `${p.length} lignes sur ${l.length} (plus de ${Math.round(SEUIL_PURGE_PARTIS * 100)} %) : volume inhabituel, vérifie la synchronisation avant de purger`;
    const dossiers = [...new Set(p.map(r => String(r.Dossier).trim()))];
    return { t, l: p, refus, alerte, eleves: dossiers.map(d => `${noms.get(d) || 'nom inconnu'} (dossier ${d})`) }; });
  return {
    consultations: { t: T_JACC, ids: vieux(consult, 'Le', DUREES.consultations).map(r => r.id), lib: 'Consultations de données sensibles de plus de 12 mois', lisible: consult !== null },
    connexions: { t: T_CNX, ids: vieux(cnx, 'Le', DUREES.connexions).map(r => r.id), lib: 'Connexions de plus de 6 mois', lisible: cnx !== null },
    corbeille: { t: T_CORB, ids: vieux(corb, 'Le', DUREES.corbeille).map(r => r.id), lib: `Corbeille : éléments de plus de ${DUREES.corbeille} jours`, lisible: corb !== null },
    archives: { t: T_JOU, ids: (jou || []).filter(r => r.Archive_le && (Date.now() - (enDate(r.Archive_le) || Date.now())) / 864e5 > DUREES.archives).map(r => r.id), lib: 'Journal des modifications : archives de plus de 2 ans', lisible: jou !== null },
    ...Object.fromEntries(partis.map(({ t, l, refus, alerte, eleves }) => [`partis-${t}`, { t, ids: (l || []).map(r => r.id), lib: `Élèves qui ne sont plus dans ${SERVICE_INSCRIPTION} : ${LIB_TABLE[t] || t}`, lisible: l !== null, partis: true, refus, alerte, eleves: eleves || [] }])),
    _consult: consult,
  };
}
// Encadré de confirmation d'une purge, dans la page : ce qui part, combien, et ce que Grist en garde
function confirmationPurge(p) {
  const L = p.eleves || [];
  return `<div class="import-zone" style="border-style:solid;background:#fdecea;display:block"><strong>Purger ${p.ids.length} ligne${p.ids.length > 1 ? 's' : ''} : ${esc(p.lib)}</strong>
    ${p.partis ? `<p class="note" style="margin:6px 0">${L.length} élève${L.length > 1 ? 's' : ''} concerné${L.length > 1 ? 's' : ''} : ${L.slice(0, 40).map(esc).join(' · ')}${L.length > 40 ? ` … et ${L.length - 40} autre(s)` : ''}.
      Vérifie qu’aucun n’est encore inscrit. Une sauvegarde de toutes les tables du widget est téléchargée juste avant la purge ; si elle échoue, rien n’est supprimé.</p>` : ''}
    ${p.alerte ? `<p class="note" style="margin:6px 0;color:var(--rouge)"><strong>Attention : ${esc(p.alerte)}.</strong> Pour purger quand même, tape le nombre de lignes (${p.ids.length}) :
      <input type="text" inputmode="numeric" data-purge-nombre style="width:70px" aria-label="Nombre de lignes à purger"></p>` : ''}
    <p class="note" style="margin:6px 0">Les lignes sont retirées des tables : ni corbeille du widget, ni « Annuler ». Grist en garde une trace dans l’historique du document et ses versions enregistrées, que le propriétaire peut encore consulter.</p>
    <div class="actions"><button class="bouton second petit" data-purge-renoncer>Ne pas purger</button></div></div>`;
}
// P79 : tableau du journal des consultations. Quand le filtre change, lui seul est refait, à partir des lignes lues à l'affichage de l'onglet
// (brancherDonnees) : les quatorze tables de l'onglet ne sont plus relues pour cela.
function journalConsultHTML(recents, fC) {
  const vus = recents.filter(r => !fC || r.Donnees === fC);
  return `<div class="conteneur-table plein" id="jc-liste"><table class="travail"><thead><tr><th>Date</th><th class="t">Par</th><th class="t">Élève</th><th>Données</th><th class="t">Contexte</th></tr></thead><tbody>${vus.slice(0, 200).map(r => `<tr><td class="s">${esc(dateHeure(r.Le))}</td><td class="s">${esc(r.Auteur || '')}</td><td class="s">${esc(r.Eleve || '')}</td><td class="s">${esc(r.Donnees || '')}</td><td class="s">${esc(r.Contexte || '')}</td></tr>`).join('') || '<tr><td colspan="5" class="vide">Aucune consultation notée.</td></tr>'}</tbody></table></div>
      ${vus.length > 200 ? `<p class="note" id="jc-reste">200 dernières lignes affichées sur ${vus.length} ; le CSV contient tout.</p>` : ''}`;
}
// Lignes du journal lues pour l'affichage en cours de l'onglet : brancherDonnees les prend aussitôt (elles ne vivent ensuite que le temps de cet
// affichage, avec le filtre qui s'en sert) ; rien n'est gardé ici d'un affichage à l'autre, ni après un changement de profil.
let _journalConsult = null;
async function ongletDonnees() {
  // P79 : la date de la dernière sauvegarde est lue en même temps que le reste
  const [purges, sauvLue] = await Promise.all([calculerPurges(), paramLire('sauvegarde').catch(() => null)]);
  S._purges = purges; const consult = S._purges._consult; delete S._purges._consult;
  const recents = (consult || []).sort((a, b) => (b.Le || 0) - (a.Le || 0));
  const fC = S.consultFiltre || '';
  _journalConsult = consult === null ? null : recents;
  let sauv = null; try { sauv = JSON.parse((sauvLue || {}).valeur || 'null'); } catch (e) { /* */ }
  return `<p class="intro">Sauvegarde des données du widget, traçabilité des consultations de données sensibles et durées de conservation (RGPD). Les durées proposées sont indicatives : à valider avec le délégué à la protection des données.</p>
    <h2 class="section">Sauvegarde</h2>
    <p class="note">${sauv && sauv.le ? `Dernière sauvegarde le ${esc(new Date(sauv.le).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }))}${sauv.par ? ` par ${esc(sauv.par)}` : ''}.` : 'Aucune sauvegarde enregistrée.'} La sauvegarde contient toutes les tables du widget (pas les dossiers de ${SERVICE_INSCRIPTION}, que la synchronisation sait retrouver) ; seules les tables lisibles avec ton profil y figurent.</p>
    <div class="actions"><button class="bouton" id="sv-telecharger">Télécharger une sauvegarde (.json)</button>
      <label class="bouton second" style="cursor:pointer">Restaurer depuis un fichier…<input type="file" id="sv-fichier" accept=".json,application/json" hidden></label></div>
    <div id="sv-apercu"></div>
    <h2 class="section">Conservation et purge</h2>
    <div class="conteneur-table"><table class="travail sans-tri"><thead><tr><th class="t">Données</th><th>À purger</th><th></th></tr></thead><tbody>${Object.entries(S._purges).filter(([k, p]) => p.lisible || !k.startsWith('partis')).map(([k, p]) => `<tr>
      <td class="t" style="white-space:normal">${esc(p.lib)}${p.refus ? `<br><span class="note" style="margin:0;color:var(--rouge)">Purge refusée : ${esc(p.refus)}.</span>` : p.alerte && p.ids.length ? `<br><span class="note" style="margin:0;color:var(--rouge)">Attention : ${esc(p.alerte)}.</span>` : ''}</td><td class="s">${p.lisible ? p.ids.length : '<span class="note">non lisible avec ton profil</span>'}</td>
      <td class="s">${p.lisible && p.ids.length && !p.refus && peutModifier('Administration') ? `<button class="bouton danger petit" data-purger="${esc(k)}">Purger</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
    <p class="note">Une purge retire les lignes des tables du widget, sans corbeille ni « Annuler ». Elle n’efface pas tout : Grist garde une trace des données supprimées dans l’historique du document et dans ses versions enregistrées (instantanés), que le propriétaire peut encore consulter. Pour un effacement complet (données de santé notamment), le propriétaire supprime aussi les anciennes versions du document dans Grist ; les durées sont à valider avec le délégué à la protection des données. Pour les élèves qui ne sont plus dans ${SERVICE_INSCRIPTION}, la liste des élèves s’affiche avant la confirmation et une sauvegarde est téléchargée juste avant la purge.</p>
    <h2 class="section">Sites contactés par le widget</h2>
    <p class="note">Depuis le poste de chaque utilisateur, le widget ne contacte que deux sites : celui qui le publie, juliancoline.github.io (son code, les outils de PDF, d’aperçu et d’Excel, les polices ; chaque outil est vérifié par son empreinte avant usage), et docs.getgrist.com (bibliothèque de liaison avec Grist, chargée à chaque ouverture du widget). Aucune donnée d’élève ne leur est envoyée ; ils voient l’adresse IP du poste et l’heure. Ne sont pas comptés les liens que tu ouvres toi-même (pièces, webmail, messagerie). La page du widget interdit en plus au navigateur de charger un script ou d’envoyer des données ailleurs (règle de sécurité « Content-Security-Policy »).</p>
    <p class="note">Fichiers CSV : une valeur qui commence par = + - ou @ reçoit une apostrophe devant (par exemple « '+33 6… »), pour qu’un tableur ne la prenne pas pour une formule. C’est voulu : retire l’apostrophe si tu recopies la valeur ailleurs. L’export Excel n’en a pas besoin et n’en met pas.</p>
    <h2 class="section">Journal des consultations (${(consult || []).length})</h2>
    ${consult === null ? '<p class="note">Journal non installé ou non lisible : le propriétaire doit cliquer sur « Compléter l’installation ».</p>' : `
      <p class="note">Chaque ouverture d’une fiche santé, d’une fiche avec antécédents médicaux, besoins particuliers ou situation familiale, du détail bancaire d’un tiers payeur, d’un export de l’infirmerie ou des réponses protégées dans Administration › Formulaire est notée une fois par session.</p>
      <div class="actions"><select id="jc-filtre"><option value="">Toutes les données</option>${['médicales', 'bancaires', 'besoins particuliers', 'familiales'].map(x => `<option ${fC === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
        <button class="bouton second petit" id="jc-csv">CSV</button></div>
      ${journalConsultHTML(recents, fC)}`}`;
}
function brancherDonnees() {
  const v = $('#vue'), recents = _journalConsult; _journalConsult = null;
  const fermerConfirmations = () => { v.querySelectorAll('.purge-conf').forEach(x => x.remove()); v.querySelectorAll('[data-purger][data-conf]').forEach(x => { delete x.dataset.conf; x.textContent = 'Purger'; }); };
  v.querySelectorAll('[data-purger]').forEach(b => b.addEventListener('click', async () => {
    const k = b.dataset.purger, p = (S._purges || {})[k]; if (!p || p.refus) return;
    // premier clic : ce qui va partir s'affiche sous la ligne (élèves concernés pour les « partis »), le bouton devient « Confirmer (n) »
    if (!b.dataset.conf) { fermerConfirmations();
      b.dataset.conf = '1'; b.textContent = `Confirmer (${p.ids.length})`; const tr = b.closest('tr');
      if (tr) { tr.insertAdjacentHTML('afterend', `<tr class="purge-conf"><td colspan="3">${confirmationPurge(p)}</td></tr>`);
        tr.nextElementSibling.querySelector('[data-purge-renoncer]').addEventListener('click', () => { tr.nextElementSibling.remove(); delete b.dataset.conf; b.textContent = 'Purger'; b.focus(); }); }
      return; }
    // volume inhabituel : le nombre de lignes doit avoir été tapé dans l'encadré
    if (p.alerte) { const n = b.closest('tr')?.nextElementSibling?.querySelector('[data-purge-nombre]');
      if (!n || n.value.trim() !== String(p.ids.length)) { if (n) n.focus(); return erreur(`Tape ${p.ids.length} dans l’encadré pour confirmer cette purge inhabituelle.`); } }
    b.disabled = true;
    try {
      // identifiants recalculés au moment du clic : seules les lignes encore « à purger » et déjà montrées partent
      const frais = (await calculerPurges())[k]; if (!frais) throw new Error('données introuvables');
      if (frais.refus) throw new Error(frais.refus); if (frais.alerte && !p.alerte) throw new Error(`${frais.alerte} ; recharge l’onglet pour confirmer`);
      const encore = new Set(frais.ids), ids = p.ids.filter(id => encore.has(id));
      if (!ids.length) { etat('Plus rien à purger'); return vueAdmin(); }
      if (p.partis) { const sv = await sauvegarder('Avant purge');
        if (!sv || !sv.telecharge || (sv.illisibles || []).includes(p.t)) throw new Error('la sauvegarde d’avant purge n’a pas pu être téléchargée en entier : rien n’a été supprimé'); }
      await appliquerActions([['BulkRemoveRecord', p.t, ids]], { sansCorbeille: true, sansAnnulation: true }); await rechargerTables([p.t]); etat(`${ids.length} ligne(s) purgée(s)`); vueAdmin();
    } catch (err) { b.disabled = false; erreur('Purge impossible : ' + err.message); }
  }));
  // P79 : changer le filtre du journal ne refait que son tableau (les tris de colonnes sont reposés par la surveillance de la page). Comme l'affichage
  // complet d'avant, une confirmation de purge en attente est refermée et l'aperçu d'une restauration en cours est refait. Sans lignes en mémoire
  // ou sans le tableau à l'écran : affichage complet, comme avant.
  if ($('#jc-filtre')) $('#jc-filtre').addEventListener('change', () => { S.consultFiltre = $('#jc-filtre').value;
    const liste = $('#jc-liste'); if (!recents || !liste || S.page !== 'admin') return vueAdmin();
    fermerConfirmations(); const reste = $('#jc-reste'); if (reste) reste.remove();
    liste.outerHTML = journalConsultHTML(recents, S.consultFiltre || '');
    if (S._restauration) apercuRestauration();
  });
  if ($('#jc-csv')) $('#jc-csv').addEventListener('click', async () => {
    const l = enLignes(await grist.docApi.fetchTable(T_JACC)).filter(r => !S.consultFiltre || r.Donnees === S.consultFiltre).sort((a, b) => (b.Le || 0) - (a.Le || 0));
    telechargerCSV('Journal des consultations', ['Date', 'Par', 'Dossier', 'Élève', 'Données', 'Contexte'], l.map(r => [dateHeure(r.Le), r.Auteur, r.Dossier, r.Eleve, r.Donnees, r.Contexte]));
  });
  if ($('#sv-telecharger')) $('#sv-telecharger').addEventListener('click', () => sauvegarder());
  if ($('#sv-fichier')) $('#sv-fichier').addEventListener('change', async ev => {
    const f = ev.target.files && ev.target.files[0]; if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!j || j.format !== 'gestion-eleves-sauvegarde' || !j.tables) throw new Error('ce fichier n’est pas une sauvegarde du widget'); S._restauration = verifierSauvegarde(j); apercuRestauration(); }
    catch (err) { erreur('Fichier illisible : ' + err.message); }
  });
}

// ----- 21.11 Sauvegarde et restauration -----
const TABLES_WIDGET = () => [T_HORS, T_USR, T_DRT, T_CNX, T_PGEN, T_PVS, T_PSEC, 'Pension_parametres', T_AJU, T_VER, T_AVO, T_INT, T_COR, T_JOU, T_DEC, T_FREG, T_VSC, T_PTMP, T_WE, T_TAB, T_VAL,
  T_DMEM, T_DCON, T_CAND, T_INF, T_SANTE, T_JACC, T_CORB, T_MOD, T_DSC, T_NOTES];
function telechargerTexte(nom, texte, type = 'application/json') {
  try {
    const url = URL.createObjectURL(new Blob([texte], { type })); const a = document.createElement('a'); a.href = url; a.download = nom;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000); return true;
  } catch (e) { erreur('Le téléchargement est bloqué par le navigateur dans ce widget. ' + e.message); return false; }
}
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
  if (!objetRef(j) || !objetRef(j.tables)) throw new Error('ce fichier n’est pas une sauvegarde du widget');
  const connues = new Set(TABLES_WIDGET()), tables = {}, ignorees = [];
  Object.keys(j.tables).forEach(t => {
    if (!connues.has(t)) { ignorees.push(t); return; }
    const T = j.tables[t];
    if (!objetRef(T) || !Array.isArray(T.id) || !T.id.every(Number.isInteger) || Object.keys(T).some(k => !Array.isArray(T[k]) || T[k].length !== T.id.length)) throw new Error(`la table « ${t} » de ce fichier est abîmée`);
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
      for (const t of choix) {
        const src = j.tables[t], act = await grist.docApi.fetchTable(t), f = formules(t);
        const cols = Object.keys(src).filter(k => k !== 'id' && k !== 'manualSort' && !f.has(k) && k in act && !k.startsWith('gristHelper'));
        const actions = [];
        if (act.id.length) actions.push(['BulkRemoveRecord', t, act.id]);
        if ((src.id || []).length) actions.push(['BulkAddRecord', t, src.id, Object.fromEntries(cols.map(k => [k, src[k]]))]);
        if (actions.length) await appliquerActions(actions, { sansCorbeille: true, sansAnnulation: true });
      }
      await rechargerTables(choix); S._restauration = null; etat(`${choix.length} table(s) restaurée(s)`); vueAdmin();
    } catch (err) { etat(''); erreur('Restauration interrompue : ' + err.message + ' — la sauvegarde « Avant restauration » permet de revenir en arrière.'); }
  });
}

// ----- 21.12 Tables de cette version -----
async function assurerTablesV48() {
  if (!(await structureModifiable())) return;
  const tables = await listerTables(), creer = [], decl = [];
  if (!tables.includes(T_CORB)) {
    creer.push(['AddTable', T_CORB, [col('Le', 'DateTime:Europe/Paris'), col('Auteur'), col('Email'), col('Table'), col('Domaine'), col('Libelle'), col('Lot'), col('Donnees')]]);
    decl.push(['ModifyColumn', T_CORB, 'Le', { formula: 'NOW()', recalcWhen: 0 }], ['ModifyColumn', T_CORB, 'Auteur', { formula: FORMULE_AUTEUR, recalcWhen: 0 }], ['ModifyColumn', T_CORB, 'Email', { formula: 'user.Email', recalcWhen: 0 }]);
  }
  if (!tables.includes(T_JACC)) {
    creer.push(['AddTable', T_JACC, [col('Le', 'DateTime:Europe/Paris'), col('Auteur'), col('Email'), col('Dossier'), col('Eleve'), col('Donnees'), col('Contexte')]]);
    decl.push(['ModifyColumn', T_JACC, 'Le', { formula: 'NOW()', recalcWhen: 0 }], ['ModifyColumn', T_JACC, 'Auteur', { formula: FORMULE_AUTEUR, recalcWhen: 0 }], ['ModifyColumn', T_JACC, 'Email', { formula: 'user.Email', recalcWhen: 0 }]);
  }
  if (creer.length) await appliquerActions(creer);
  for (const d of decl) { try { await appliquerActions([d]); } catch (e) { /* ignoré */ } }
}

