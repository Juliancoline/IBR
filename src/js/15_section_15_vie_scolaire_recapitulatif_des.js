// =====================================================================
// 15. Vie scolaire : récapitulatif des autorisations et cahiers
// =====================================================================
const T_VSC = 'Vie_scolaire_eleves';
// Libellés courts des autorisations (mêmes données que l'onglet Vie scolaire de la fiche)
// P56 : par clé d'autorisation, jamais par rang. P64 : les deux présences sont sans heure ici ; dès que les dossiers sont lus, leur libellé court
// et leur phrase prennent l'heure de la question reliée (majAutorisationsForm, module 28 : « Présent dès 8h » à l'établissement pilote).
const AUT_COURTS = { presentMatin: 'Présent le matin', presentSoir: 'Présent le soir', sortieSansCours: 'Sortie sans cours', repasMercredi: 'Repas mercredi midi', sortieMercredi: 'Sortie mercredi AM',
  departMercredi: 'Part mercredi, retour jeudi', majeurInterlocuteur: 'Majeur interlocuteur', associations: 'Activités associations', photos: 'Photos scolaires', image: 'Droit à l’image', voix: 'Voix' };
const AUTS = [...AUTORISATIONS.map(([l, c, cle]) => ({ c, long: l, court: AUT_COURTS[cle], cle })), { c: COL.vehicule, long: 'Élève véhiculé', court: 'Véhiculé' }];
// Rangement des autorisations de départ dans les onglets du récapitulatif, par clé (P56) : entrées et sorties, droit à l'image ; le reste va dans « Autres »
const AUTS_ENTREES_SORTIES = new Set(['presentMatin', 'presentSoir', 'sortieSansCours', 'repasMercredi', 'sortieMercredi', 'departMercredi', 'majeurInterlocuteur']);
const AUTS_DROIT_IMAGE = new Set(['photos', 'image', 'voix']);
// Récapitulatif : uniquement ce qui concerne l'entrée et la sortie des élèves
const AUTS_RECAP = AUTS.filter(a => AUTS_ENTREES_SORTIES.has(a.cle));
const AUTS_IMAGE = AUTS.filter(a => AUTS_DROIT_IMAGE.has(a.cle));
// P28 : ce qui n'est rangé ni dans « Entrées et sorties » ni dans « Droit à l’image » (activités des associations, élève véhiculé) a son onglet
// « Autres autorisations ». Calculé à l'affichage, par colonne : il suit de lui-même le découpage refait par le formulaire (majAutorisationsForm).
const autsAutres = () => AUTS.filter(a => ![...AUTS_RECAP, ...AUTS_IMAGE].some(x => x.c === a.c));
// Ce que montre chaque tuile du récapitulatif : la réponse qui demande une action de la vie scolaire
const CIBLE_AUT = {
  [colAut('presentMatin')]: ['Oui', 'doivent être présents le matin'], [colAut('presentSoir')]: ['Oui', 'doivent rester jusqu’au soir'],
  [colAut('sortieSansCours')]: ['Non', 'ne doivent pas sortir quand ils n’ont pas cours'], [colAut('repasMercredi')]: ['Oui', 'mangent le mercredi midi'],
  [colAut('sortieMercredi')]: ['Non', 'ne doivent pas sortir le mercredi après-midi'], [colAut('departMercredi')]: ['Oui', 'partent le mercredi, retour le jeudi matin'],
  [colAut('majeurInterlocuteur')]: ['Oui', 'majeurs interlocuteurs de l’administration'], [colAut('photos')]: ['Non', 'refusent les photos scolaires'],
  [colAut('image')]: ['Non', 'refusent le droit à l’image'], [colAut('voix')]: ['Non', 'refusent la captation de la voix'],
  [colAut('associations')]: ['Non', 'ne participent pas aux activités des associations'], [COL.vehicule]: ['Oui', 'viennent avec leur véhicule'] };
const cibleAut = a => CIBLE_AUT[a.c] || ['Non', 'réponse « Non »'];
// Chaque question du dossier ne concerne que certains élèves (comme dans Démarche Numérique)
function finAnneeScolaire() { return dmy((S.tarifs || {}).dateProlongation) || new Date(Date.UTC(dmy(DATE_RENTREE).getUTCFullYear() + 1, 6, 31)); }
function majeurDansAnnee(e) {
  const n = enDate(e[COL.naissance]); if (!n) return true;
  return new Date(Date.UTC(n.getUTCFullYear() + 18, n.getUTCMonth(), n.getUTCDate())) <= finAnneeScolaire();
}
// Classes encadrées toute la journée (autorisations de présence du matin et du soir, cahier d’étude) : réglage enregistré,
// sinon les classes de 3ème trouvées dans la démarche
const classesEncadrees = () => (Array.isArray(S.classesEncadrees) ? S.classesEncadrees : ORDRE_CLASSES.filter(c => /^3\s*(e|è|ème|eme)\b/i.test(c)));
const estEncadre = e => classesEncadrees().includes(e[COL.classe]);
function concerne(e, c) {
  if (!e || !c) return true;
  // P64 : la règle de chaque autorisation de départ est un réglage de la vie scolaire (regleConcerne, module 01). Sans réglage, celles de
  // l'établissement pilote : présences du matin et du soir pour les classes encadrées, sortie sans cours hors post-bac, repas du mercredi hors
  // externes, élève majeur (ou le devenant dans l'année). Autorisation ajoutée ou « véhiculé » : tous les élèves.
  switch (regleConcerne(cleAut(c))) {
    case 'encadrees': return estEncadre(e);
    case 'hors-postbac': return !estPostBac(e[COL.classe]);
    case 'hors-externes': return !!e[COL.regime] && !estCategorie(e, 'externe');
    case 'majeurs': return majeurDansAnnee(e);
    default: return true;
  }
}
// En-têtes et libellés des deux présences (P64) : l'heure vient de la question reliée (HORAIRES_AUT), le nom saisi dans Administration › Formulaire passe avant
const autDe = cle => AUTS.find(a => a.c === colAut(cle));
const courtPresence = cle => (autDe(cle) || {}).court || AUT_COURTS[cle];
function entetePresence(cle, forme) {   // forme : 'long' (écran du cahier d'étude), 'court' (PDF), sinon le libellé court
  const a = autDe(cle), h = HORAIRES_AUT[cle] || '', matin = cle === 'presentMatin';
  if (a && a.renomme) return a.court;
  if (forme === 'court') return h ? `Présent ${h.split(' (')[0]}` : matin ? 'Présent matin' : 'Présent soir';
  if (forme === 'long' && h) return `${matin ? 'Présent dès' : 'Présent jusqu’à'} ${h.replace(' le ', ' ')}`;
  return courtPresence(cle);
}
// Pourquoi un élève n'est pas concerné, dit sur sa fiche quand la règle le permet (P56 : d'après la règle, plus d'après le rang de l'autorisation)
const raisonNonConcerne = c => ({ majeurs: ' : mineur toute l’année', 'hors-externes': ' : externe' })[regleConcerne(cleAut(c))] || '';
// Petit écran « Qui est concerné » de la page Autorisations (P64) : une règle par autorisation de départ, enregistrée avec les réglages de la vie scolaire
function reglagesConcerneHTML() {
  if (!peutModifier('Vie_scolaire')) return '';
  const L = AUTS.filter(a => cleAut(a.c));
  if (!L.length) return '';
  const change = Object.keys(S.reglesConcerne || {}).length;
  return `<details class="pp-form" id="a-concerne"${S.aConcerneOuvert ? ' open' : ''}><summary>Qui est concerné par chaque autorisation${change ? ` (${change} règle${change > 1 ? 's' : ''} modifiée${change > 1 ? 's' : ''})` : ''}</summary>
    <p class="note">Un élève non concerné est noté « n/c » et n’est pas compté. Le choix est enregistré tout de suite, pour tous les profils qui lisent la vie scolaire ; les autres profils (publipostage, tableaux de travail) gardent les règles de départ. Les classes encadrées se choisissent dans Cahiers › Cahier d’étude.</p>
    <div class="grille">${L.map(a => { const cle = cleAut(a.c), r = regleConcerne(cle);
      return `<label class="champ"><div class="lbl">${esc(a.long)}</div><select data-concerne="${esc(cle)}">${REGLES_CONCERNE.map(([v, l]) => `<option value="${esc(v)}" ${v === r ? 'selected' : ''}>${esc(l)}${v === (CONCERNE_DEFAUT[cle] || 'tous') ? ' (réglage de départ)' : ''}</option>`).join('')}</select></label>`; }).join('')}</div></details>`;
}
function brancherReglagesConcerne() {
  const d = $('#a-concerne'); if (!d) return;
  d.addEventListener('toggle', () => { S.aConcerneOuvert = d.open; });
  d.querySelectorAll('[data-concerne]').forEach(sel => sel.addEventListener('change', async () => {
    const cle = sel.dataset.concerne, v = sel.value, avant = S.reglesConcerne; S.aConcerneOuvert = true;
    const ok = await enregistrerParamVS(() => { S.reglesConcerne = reglesConcerneSures({ ...(S.reglesConcerne || {}), [cle]: v }); }, 'de la règle');
    if (ok) etat('Règle enregistrée');
    else S.reglesConcerne = avant;   // écriture refusée : la règle d'avant reste appliquée, la liste la remontre
    S.aListe = null; vueAutorisations();
  }));
}
const repAut = (v, e, c) => { if (e && c && !concerne(e, c)) return 'n/c'; const b = bool(v); return b === true ? 'Oui' : b === false ? 'Non' : ''; };
const celluleAut = (v, e, c) => { const r = repAut(v, e, c); if (r === 'n/c') return '<td class="aut nc" title="Non concerné">n/c</td>'; return r === 'Oui' ? '<td class="aut oui">✓</td>' : r === 'Non' ? '<td class="aut non">✗</td>' : '<td class="aut nr">–</td>'; };

let _vscoEnLecture = 0;   // P86 : lectures de la table en cours (une copie en cours de remplissage ne reçoit pas de mise à jour locale)
let _vscoLectures = 0;    // P86 : avance au début et à la fin de chaque lecture (majVieScolaire : une lecture a-t-elle touché la copie pendant l'écriture ?)
const _ordreVsco = ordreLectures();
// P89 : rend la table telle que Grist vient de la donner (ou null) : majVieScolaire, qui la relit juste avant d'écrire, la transmet comme état
// d'avant (opts.avant, module 20) au lieu de la faire lire une seconde fois.
// P86 : chaque lecture construit sa copie à part et la pose en une fois, à son arrivée (ordreLectures, module 02) ; jusque-là la copie précédente
// reste en place. Deux lectures qui se chevauchent ne remplissent plus la même copie, et une lecture partie plus tôt ne remplace pas la copie
// d'une lecture partie plus tard. Lecture échouée ou table absente : copie vide, comme avant.
async function chargerVieScolaire() {
  const n = _ordreVsco.depart(), copie = new Map(); _vscoEnLecture++; _vscoLectures++; let lue = null;
  try {
    const tables = await listerTables();
    if (tables.includes(T_VSC)) { lue = await grist.docApi.fetchTable(T_VSC); enLignes(lue).forEach(r => copie.set(String(r.Dossier), r)); }
  } catch (e) { lue = null; copie.clear(); /* facultatif */ }
  finally { _vscoEnLecture--; _vscoLectures++; }
  if (!_ordreVsco.arrivee(n)) return chargerVieScolaire();   // une lecture partie après celle-ci est déjà posée : celle-ci est refaite
  S.vsco = copie;
  return lue;
}
async function assurerTableVieScolaire() {
  if (!(await structureModifiable())) return;
  const tables = await listerTables();
  if (!tables.includes(T_VSC)) await creerTableSuivie(T_VSC, [colSaisie('Dossier'), colSaisie('Chambre'), colSaisie('Remarque'), colSaisie('Eleve')], { eleve: true });
}
// P86 : la table est relue juste avant d'écrire (la ligne de l'élève peut avoir été créée entre-temps par une autre personne), mais plus après :
// la copie en mémoire reçoit les valeurs envoyées et le numéro de ligne rendu par Grist. Seulement quand l'écriture a été seule à toucher la
// table entre sa lecture et son retour. La table est relue comme avant dans tous les autres cas : une lecture en cours au départ, commencée ou
// finie pendant l'écriture (deux saisies rapprochées, page ouverte, « ↶ Annuler » : elle peut rapporter l'état d'avant et remplace les lignes de
// la copie), ligne de l'élève remplacée ou ajoutée entre-temps, table non lue, numéro de ligne non rendu. Dans le doute, relire.
// Une écriture refusée laisse la copie telle qu'elle vient d'être relue. Lecture d'avant écriture restée sans réponse alors que la table existe
// (demande perdue) : rien n'est écrit, d'après une copie vide la ligne de l'élève serait créée une seconde fois (arreterSansLecture, module 02).
// P141 (alpha 0.73.12) : les enregistrements de la table sont mis en file (enFile, module 02) : la lecture d'avant écriture d'une saisie part
// après le retour de l'écriture précédente (chambre puis remarque coup sur coup pour un élève sans ligne : une seule ligne, les deux saisies gardées).
const majVieScolaire = (e, champs) => enFile(T_VSC, () => majVieScolaireSeule(e, champs));
async function majVieScolaireSeule(e, champs) {
  try {
    await assurerTableVieScolaire(); const lue = await chargerVieScolaire();
    if (!lue) await arreterSansLecture(T_VSC, 'la table de la vie scolaire n’a pas pu être relue');
    const d = String(e[COL.dossier]), ex = S.vsco.get(d), vsco0 = S.vsco, seule = !!lue && !_vscoEnLecture, n0 = _vscoLectures;
    // P89 : la table lue à l'instant sert d'état d'avant pour « ↶ Annuler » (rien n'est attendu entre cette lecture et l'écriture)
    const r = await appliquerActions([ex ? ['UpdateRecord', T_VSC, ex.id, champs] : ['AddRecord', T_VSC, null, { Dossier: d, ...champs }]], lue ? { avant: { [T_VSC]: lue } } : {});
    const id = ex ? ex.id : ((r && r.retValues) || [])[0];
    const intacte = seule && _vscoLectures === n0 && S.vsco === vsco0 && S.vsco.get(d) === ex;   // aucune lecture ni autre saisie n'a touché la copie
    if (!intacte || !(Number(id) > 0)) await chargerVieScolaire();
    else if (ex) Object.assign(ex, champs);
    else S.vsco.set(d, { id, Dossier: d, Chambre: '', Remarque: '', ...champs });
    etat(`Enregistré : ${e[COL.prenom] || ''} ${maj(e[COL.nom])}`);
  } catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); }
}
const vsco = e => S.vsco.get(String(e[COL.dossier])) || {};
const telResp1 = e => e[RESP(1).tel] || e[COL.tel] || '';
// tri « naturel » (chambre 2 avant 10), les élèves sans chambre en dernier
const triNaturel = (a, b) => (!a) - (!b) || String(a || '').localeCompare(String(b || ''), 'fr', { numeric: true, sensitivity: 'base' });

// ----- Récapitulatif des autorisations -----
function vueAutorisations() {
  const AUTRES = autsAutres(), onglet = S.aOnglet === 'image' || (S.aOnglet === 'autres' && AUTRES.length) ? S.aOnglet : 'es';
  const SET = onglet === 'image' ? AUTS_IMAGE : onglet === 'autres' ? AUTRES : AUTS_RECAP;
  const q = norm(S.aQ).trim(), ins = trierEleves(S.eleves.filter(estInscrit));
  const classes = classesPresentes(ins);
  const regimes = regimesPresents(ins);
  const aAut = S.aAut === '' || S.aAut === undefined || !SET[S.aAut] ? '' : S.aAut;
  const base = ins.filter(e => (!S.aClasse || e[COL.classe] === S.aClasse) && (!S.aRegime || e[COL.regime] === S.aRegime));
  let L = base.filter(e => (aAut === '' || (S.aVal === 'nr' ? repAut(e[SET[aAut].c], e, SET[aAut].c) === '' : repAut(e[SET[aAut].c], e, SET[aAut].c) === (S.aVal || 'Oui')))
    && (!q || norm(`${e[COL.nom]} ${e[COL.prenom]}`).includes(q)));
  const tri = S.aTri || { col: 'classe', sens: 1 };
  const cle = e => tri.col === 'nom' ? `${norm(e[COL.nom])} ${norm(e[COL.prenom])}` : tri.col === 'classe' ? `${String(rangClasse(e[COL.classe])).padStart(3, '0')} ${norm(e[COL.nom])}`
    : tri.col === 'regime' ? `${e[COL.regime] || '~'} ${norm(e[COL.nom])}` : SET[tri.col] ? `${({ Oui: 0, Non: 1, '': 2, 'n/c': 3 })[repAut(e[SET[tri.col].c], e, SET[tri.col].c)]} ${String(rangClasse(e[COL.classe])).padStart(3, '0')} ${norm(e[COL.nom])}` : norm(e[COL.nom]);
  L = [...L].sort((a, b) => cle(a).localeCompare(cle(b)) * tri.sens);
  const fleche = c => tri.col === c ? (tri.sens > 0 ? ' ▲' : ' ▼') : '';
  const rep = (e, a) => repAut(e[a.c], e, a.c);
  const compte = (i, r) => L.filter(e => rep(e, SET[i]) === r).length;
  // Tuiles cliquables : nombre d'élèves NON autorisés (parmi les élèves concernés), comme dans les statistiques
  const tuiles = SET.map((a, i) => { const [r, phrase] = cibleAut(a), conc = base.filter(e => concerne(e, a.c)), non = conc.filter(e => rep(e, a) === r), nr = conc.filter(e => rep(e, a) === '');
    return { i, a, conc, non, nr, phrase }; });
  const liste = S.aListe !== null && S.aListe !== undefined && tuiles[S.aListe] ? tuiles[S.aListe] : null;
  const panneauListe = !liste ? '' : `<section class="graphe panneau-liste">
    <div class="actions" style="margin-bottom:8px"><h2 style="margin:0">${liste.non.length} élève${liste.non.length > 1 ? 's' : ''} ${esc(liste.phrase)}</h2><span style="flex:1"></span>
      <button class="bouton second" id="al-csv">CSV</button><button class="bouton second" id="al-pdf">PDF</button><button class="bouton second" id="al-fermer">Fermer</button></div>
    ${liste.nr.length ? `<p class="note">Et ${liste.nr.length} élève${liste.nr.length > 1 ? 's' : ''} sans réponse : ${esc(liste.nr.map(e => `${maj(e[COL.nom])} ${e[COL.prenom] || ''}`).join(', '))}</p>` : ''}
    <div class="conteneur-table" style="max-height:420px"><table class="travail"><thead><tr><th>Élève</th><th>Classe</th><th>Régime</th><th>Tél. responsable 1</th></tr></thead>
    <tbody>${trierEleves(liste.non).map(e => `<tr><td class="s"><button class="lien-eleve" data-fiche-vie="${idSur(e.id)}"><strong>${esc(maj(e[COL.nom]))}</strong>&nbsp;${esc(e[COL.prenom] || '')}</button></td>
      <td class="s">${esc(courtClasse(e[COL.classe] || ''))}</td><td class="s">${esc(e[COL.regime] || '')}</td><td class="s">${esc(telResp1(e))}</td></tr>`).join('') || '<tr><td colspan="4" class="vide">Aucun élève.</td></tr>'}</tbody></table></div></section>`;

  $('#vue').innerHTML = `<div class="page" style="max-width:none">
    <h1>Récapitulatif des autorisations</h1>
    <div class="statuts" role="tablist">${[['es', 'Entrées et sorties'], ['image', 'Droit à l’image'], ...(AUTRES.length ? [['autres', 'Autres autorisations']] : [])].map(([k, l]) => `<button role="tab" data-aonglet="${k}" aria-selected="${onglet === k}">${l}</button>`).join('')}</div>
    <p class="intro">Clique sur une tuile pour afficher la liste des élèves concernés (par exemple ceux qui ${esc((CIBLE_AUT[colAut('presentMatin')] || [])[1] || 'doivent être présents le matin')}, ou qui ne doivent pas sortir). Seuls les élèves concernés sont comptés (« n/c » = non concerné). Les autorisations se modifient dans la fiche élève, onglet Vie scolaire.</p>
    ${reglagesConcerneHTML()}
    <div class="outils">
      <select id="a-classe"><option value="">Toutes les classes</option>${classes.map(c => `<option value="${esc(c)}" ${c === S.aClasse ? 'selected' : ''}>${esc(courtClasse(c))}</option>`).join('')}</select>
      <select id="a-regime"><option value="">Tous les régimes</option>${regimes.map(r => `<option ${r === S.aRegime ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></div>
    <div class="lots">${tuiles.map(t => `<button class="lot periode ${t.a.c === colAut('sortieSansCours') ? 'lot-anomalies' : ''}" data-aliste="${t.i}" aria-pressed="${liste === t}">
      <strong>${esc(t.a.court)}</strong><b>${t.non.length}</b><span>${esc(t.phrase)} (sur ${t.conc.length} concerné${t.conc.length > 1 ? 's' : ''}${t.nr.length ? `, ${t.nr.length} sans réponse` : ''})</span></button>`).join('')}</div>
    ${panneauListe}
    <h2 class="section">Tableau complet</h2>
    <div class="outils">
      <input type="search" id="a-q" placeholder="Rechercher un élève…" value="${esc(S.aQ)}" aria-label="Rechercher">
      <select id="a-aut"><option value="">Toutes les autorisations</option>${SET.map((a, i) => `<option value="${i}" ${String(aAut) === String(i) ? 'selected' : ''}>${esc(a.long)}</option>`).join('')}</select>
      ${aAut !== '' ? `<select id="a-val">${[['Oui', 'Oui'], ['Non', 'Non'], ['nr', 'Sans réponse']].map(([v, l]) => `<option value="${v}" ${(S.aVal || 'Oui') === v ? 'selected' : ''}>${l}</option>`).join('')}</select>` : ''}
      <span class="note" style="margin:0">${L.length} élève${L.length > 1 ? 's' : ''}</span><span style="flex:1"></span>
      <button class="bouton second" id="a-csv">CSV</button><button class="bouton second" id="a-pdf">PDF</button></div>
    <div class="conteneur-table plein"><table class="travail recap-aut"><thead><tr>
      <th data-tri="nom">Élève${fleche('nom')}</th><th data-tri="classe">Classe${fleche('classe')}</th><th data-tri="regime">Régime${fleche('regime')}</th>
      ${SET.map((a, i) => `<th data-tri="${i}" class="aut-tete" title="${esc(a.long)}">${esc(a.court)}${fleche(i)}<div class="compte-aut"><span class="oui">${compte(i, 'Oui')}</span> / <span class="non">${compte(i, 'Non')}</span></div></th>`).join('')}</tr></thead>
    <tbody>${L.map(e => `<tr><td class="s"><button class="lien-eleve" data-fiche-vie="${idSur(e.id)}"><strong>${esc(maj(e[COL.nom]))}</strong>&nbsp;${esc(e[COL.prenom] || '')}</button></td>
      <td class="s">${esc(courtClasse(e[COL.classe] || ''))}</td><td class="s">${esc(e[COL.regime] || '')}</td>${SET.map(a => celluleAut(e[a.c], e, a.c)).join('')}</tr>`).join('')
      || `<tr><td colspan="${SET.length + 3}" class="vide">Aucun élève.</td></tr>`}</tbody></table></div></div>`;
  const re = fn => ev => { fn(ev.target.value); vueAutorisations(); };
  brancherReglagesConcerne();
  $('#vue').querySelectorAll('[data-aonglet]').forEach(b => b.addEventListener('click', () => { S.aOnglet = b.dataset.aonglet; S.aAut = ''; S.aListe = null; S.aTri = null; vueAutorisations(); }));
  $('#vue').querySelectorAll('[data-aliste]').forEach(b => b.addEventListener('click', () => { const i = Number(b.dataset.aliste); S.aListe = S.aListe === i ? null : i; vueAutorisations(); }));
  rechercheVive('#a-q', x => { S.aQ = x; }, () => vueAutorisations());
  $('#a-classe').addEventListener('input', re(v => { S.aClasse = v; }));
  $('#a-regime').addEventListener('input', re(v => { S.aRegime = v; }));
  $('#a-aut').addEventListener('input', re(v => { S.aAut = v === '' ? '' : Number(v); }));
  if ($('#a-val')) $('#a-val').addEventListener('input', re(v => { S.aVal = v; }));
  $('#vue').querySelectorAll('[data-tri]').forEach(th => th.addEventListener('click', () => {
    const c = /^\d+$/.test(th.dataset.tri) ? Number(th.dataset.tri) : th.dataset.tri;
    S.aTri = { col: c, sens: tri.col === c ? -tri.sens : 1 }; vueAutorisations();
  }));
  $('#vue').querySelectorAll('[data-fiche-vie]').forEach(b => b.addEventListener('click', () => { ouvrirFiche(Number(b.dataset.ficheVie), 'vie'); }));
  const filtres = [S.aClasse && `Classe : ${courtClasse(S.aClasse)}`, S.aRegime && `Régime : ${S.aRegime}`].filter(Boolean).join(' · ');
  if (liste) {
    const lignesL = trierEleves(liste.non).map(e => [`${maj(e[COL.nom])} ${e[COL.prenom] || ''}`, courtClasse(e[COL.classe] || ''), e[COL.regime] || '', telResp1(e)]);
    const titreL = `Élèves qui ${liste.phrase}`, triL = trierEleves(liste.non);
    $('#al-fermer').addEventListener('click', () => { S.aListe = null; vueAutorisations(); });
    $('#al-csv').addEventListener('click', () => telechargerCSV(titreL, ['Élève', 'Classe', 'Régime', 'Tél. responsable 1'], lignesL));
    $('#al-pdf').addEventListener('click', () => exporterPDF({ modele: 'autorisations-liste', nom: titreL, titre: titreL, sousTitre: `${liste.non.length} élèves sur ${liste.conc.length} concernés${filtres ? ` · ${filtres}` : ''}`, paysage: false,
      sections: [{ entetes: ['Élève', 'Classe', 'Régime', 'Tél. responsable 1'], lignes: lignesL, largeurs: { 0: 70, 1: 30, 2: 40, 3: 40 }, separer: i => (triL[i] || {})[COL.classe] || '' }] }));
  }
  const titre = `Récapitulatif des autorisations · ${onglet === 'image' ? 'droit à l’image' : onglet === 'autres' ? 'autres autorisations' : 'entrées et sorties'}`;
  const filtresT = [filtres, aAut !== '' && `${SET[aAut].long} : ${({ Oui: 'Oui', Non: 'Non', nr: 'sans réponse' })[S.aVal || 'Oui']}`, q && `Recherche : ${S.aQ}`].filter(Boolean).join(' · ');
  const lignes = L.map(e => [`${maj(e[COL.nom])} ${e[COL.prenom] || ''}`, courtClasse(e[COL.classe] || ''), e[COL.regime] || '', ...SET.map(a => rep(e, a) || '-')]);
  $('#a-csv').addEventListener('click', () => telechargerCSV(titre, ['Élève', 'Classe', 'Régime', ...SET.map(a => a.long)], lignes));
  $('#a-pdf').addEventListener('click', () => exporterPDF({ modele: 'autorisations', nom: titre, titre, sousTitre: `${L.length} élèves${filtresT ? ` · ${filtresT}` : ''} · n/c = non concerné`,
    sections: [{ entetes: ['Élève', 'Classe', 'Régime', ...SET.map(a => a.court)], lignes, separer: tri.col === 'classe' ? i => (L[i] || {})[COL.classe] || '' : null }] }));
}

// ----- Cahiers de vie scolaire -----
// Les étudiants de BTS relèvent de l'internat pôle BTS (plan à venir) : ils sont exclus des cahiers et plans de l'internat lycée
const estBTS = e => estPostBac(e[COL.classe]);
// Week-ends (P75) : le public et les nuits facturées se règlent dans Tarifs. Sans réglage : internes des classes post-bac, nuits du vendredi et du samedi.
const reglagesWE = (T = S.tarifs) => { const t = T || {}; return { classes: textesPension(t.weekendClasses), regimes: textesPension(t.weekendRegimes), nuits: nuitsWESures(t.weekendNuits) }; };
const classeWE = (c, T) => { const R = reglagesWE(T); return R.classes.length ? R.classes.includes(c) : estPostBac(c); };
const concerneWE = e => classeWE(e[COL.classe]);   // sa classe relève des week-ends (pensions : nuitées à intégrer, estimation)
const regimeWE = e => { const R = reglagesWE(); return R.regimes.length ? estInscrit(e) && R.regimes.includes(e[COL.regime]) : estInterne(e); };
// Libellés (P60) : « BTS » tant que l'établissement a des classes post-bac et qu'elles sont toutes des BTS, « post-bac » sinon (aucune classe post-bac comprise) ;
// rien de tel quand les classes ou les régimes sont choisis dans Tarifs (le public n'est alors plus « les internes des classes post-bac »)
const tagWE = T => { const R = reglagesWE(T); if (R.classes.length || R.regimes.length) return ''; const pb = (EFFECTIFS || []).map(c => c[0]).filter(estPostBac); return pb.length && pb.every(c => /^BTS/i.test(c)) ? 'BTS' : 'post-bac'; };
const publicWE = (T, forme = '') => { const t = tagWE(T), nom = t === 'BTS' ? 'étudiants de BTS' : t ? 'étudiants post-bac' : 'élèves concernés'; return forme === 'des' ? `des ${nom}` : nom; };
const motEleveWE = T => (tagWE(T) ? 'étudiant' : 'élève');
const nomsNuitsWE = T => reglagesWE(T).nuits.map(j => (NUITS_WE_POSSIBLES.find(x => x[0] === j) || [])[1]);
const listeOu = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} ou ${l[l.length - 1]}` : l[0] || '');
const listeEt = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l[l.length - 1]}` : l[0] || '');
// « Pas du tout autorisé à sortir » : ni sortie sans cours, ni sortie le mercredi après-midi
// Élèves qui ne doivent pas sortir de l'établissement quand ils n'ont pas cours (même règle que le récapitulatif des autorisations)
const sortieInterdite = e => concerne(e, colAut('sortieSansCours')) && bool(e[colAut('sortieSansCours')]) === false;
const CRENEAUX_DEFAUT = ['8h', '9h', '10h', '11h', '13h', '14h', '15h', '16h'];
const creneauxEtude = () => (S.etudeCreneaux && S.etudeCreneaux.length ? S.etudeCreneaux : CRENEAUX_DEFAUT);
// Salles d'étude du soir : [libellé, classes], modifiables depuis le cahier
const groupesEtudeSoir = () => (S.etudeSoir && S.etudeSoir.length ? S.etudeSoir : [ORDRE_CLASSES.slice()]).map(l => [l.map(courtClasse).join(', ') || 'aucune classe', l]);
const CAHIERS = [
  // P83 : chaque élève est testé directement (dansPublic), au lieu de refaire la liste du public pour chaque élève testé
  ['garcons', 'Cahier internat garçons', 'Internes garçons de l’internat lycée, avec leur chambre', e => dansPublic(e, 'G')],
  ['filles', 'Cahier internat filles', 'Internes filles de l’internat lycée, avec leur chambre', e => dansPublic(e, 'F')],
  ['bts', 'Cahier internat pôle BTS', 'Étudiants de BTS internes au pôle BTS, avec leur chambre', e => dansPublic(e, 'bts')],
  ['mercredi', 'Cahier du mercredi midi', 'Élèves qui prennent le repas du mercredi midi', e => concerne(e, colAut('repasMercredi')) && bool(e[colAut('repasMercredi')]) === true],
  ['etude-soir', 'Étude du soir', 'Internes en étude du soir, par groupe de classes', e => estCategorie(e, 'interne') && groupesEtudeSoir().some(g => g[1].includes(e[COL.classe]))],
  ['etude', 'Cahier d’étude', 'Élèves des classes encadrées (3ème) et élèves qui ne doivent pas sortir quand ils n’ont pas cours', e => estEncadre(e) || sortieInterdite(e)],
];
// ----- Plans d'internat (créateur de plans générique) -----
// Un plan = un titre, un public (filles, garçons, BTS ou tous les internes) et des rangées de cases.
// Les chambres sont celles des cahiers : une seule donnée, la chambre de l'élève.
const ch = (nom, lits) => ({ t: 'chambre', nom, lits });
const TYPES_CASE = [['chambre', 'Chambre', '🛏'], ['lavabos', 'Lavabos', '🚰'], ['toilettes', 'Toilettes', '🚻'], ['douches', 'Douches', '🚿'], ['lecture', 'Salle de lecture', '📖'],
  ['escalier', 'Escalier', '🪜'], ['aed', 'Assistant(e) d’éducation', '👁'], ['couloir', 'Couloir', '↔'], ['perso', 'Salle personnalisée', '🚪']];
const LIB_CASE = Object.fromEntries(TYPES_CASE.map(([t, l]) => [t, l]));
const ICONES_DEFAUT = Object.fromEntries(TYPES_CASE.map(([t, , i]) => [t, i]));
const iconeCase = c => c.icone || (S.plansIcones || {})[c.t] || ICONES_DEFAUT[c.t] || '';
const libCase = c => c.t === 'perso' || c.t === 'couloir' ? (c.nom || LIB_CASE[c.t]) : LIB_CASE[c.t] || '';
const PUBLICS = [['F', 'Internes filles (lycée)'], ['G', 'Internes garçons (lycée)'], ['bts', 'Étudiants de BTS'], ['tous', 'Tous les internes']];
// Anciens plans (deux rangées « haut » et « bas ») convertis au format générique.
// Le JSON d'un plan peut être modifié hors du widget : rangées et cases sont ramenées à la forme attendue (type de case connu, nombre de lits)
const litsSurs = v => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0; };
function normaliserPlan(p, cle) {
  if (!estDicoJSON(p)) return p;
  if (!p.rangees) p.rangees = [p.haut || [], p.bas || []];
  delete p.haut; delete p.bas;
  p.rangees = (Array.isArray(p.rangees) ? p.rangees : []).map(rg => (Array.isArray(rg) ? rg : []).filter(estDicoJSON));
  p.rangees.flat().forEach(c => { if (!TYPES_CASE.some(x => x[0] === c.t)) c.t = 'perso'; if (c.t === 'chambre') c.lits = litsSurs(c.lits); });
  p.public ??= { filles: 'F', garcons: 'G', bts: 'bts' }[cle] || 'tous';
  return p;
}
const casesPlan = p => (p.rangees || []).flat();
const chambresPlan = p => casesPlan(p).filter(c => c.t === 'chambre');
const litsPlan = p => chambresPlan(p).reduce((s, c) => s + (Number(c.lits) || 0), 0);
// « 5 », « ch5 », « CH 5 » désignent la même chambre ; « BTS CH 5 » est une chambre du pôle BTS
const cleChambre = v => { const t = String(v || ''), m = t.match(/\d+/); return m ? `${/bts/i.test(t) ? 'bts-' : ''}${Number(m[0])}` : norm(v).trim(); };
const cleCh = e => vsco(e).Chambre ? cleChambre(vsco(e).Chambre) : '';
const estInterne = e => estInscrit(e) && estCategorie(e, 'interne', 'interne-externe');
const mineur = e => { const a = age(e[COL.naissance]); return a !== null && a < 18; };
const chambreLycee = e => !!cleCh(e) && !cleCh(e).startsWith('bts-');
// Élèves d'un public : lycée = internes hors BTS + BTS placés dans une chambre du lycée ; BTS = les autres BTS internes
const dansPublic = (e, pub) => (pub === 'bts' ? estInterne(e) && estBTS(e) && !chambreLycee(e) : pub === 'tous' ? estInterne(e)
  : estInterne(e) && sexe(e) === pub && (!estBTS(e) || chambreLycee(e)));
function elevesPublic(pub) { return S.eleves.filter(e => dansPublic(e, pub)); }
const elevesPlan = cle => elevesPublic((S.plans[cle] || {}).public || ({ filles: 'F', garcons: 'G', bts: 'bts' })[cle] || 'tous');
const btsMineurs = sx => S.eleves.filter(e => estInterne(e) && estBTS(e) && sexe(e) === sx && mineur(e));
const CAHIER_PUBLIC = { F: 'filles', G: 'garcons', bts: 'bts' };
const planDuPublic = pub => Object.keys(S.plans).find(k => S.plans[k].public === pub);

// alpha 0.73 (lot 3) : les réglages partagés (créneaux d'étude, salles, classes encadrées ; plans d'internat ; icônes) sont relus juste avant
// d'écrire et seul ce qui a été changé remplace la valeur relue : le réglage qu'une autre personne vient d'enregistrer n'est plus écrasé
// par la copie chargée en début de session. Relecture impossible alors qu'un réglage existait : rien n'est écrit.
async function relireReglageVS(cle, ligneConnue) {
  const v = await paramLire(cle); let j = null;
  if (!v.ligne && ligneConnue) throw new Error('le réglage enregistré n’a pas pu être relu : recharge la page avant de recommencer');
  if (v.valeur) { try { j = JSON.parse(v.valeur); } catch (e) { /* illisible : repart de zéro */ } }
  return { ligne: v.ligne, j: estDicoJSON(j) ? j : {} };
}
// (P64 : « concerne » = règles « qui est concerné » par autorisation ; seules les règles connues et différentes de celles de départ sont retenues)
const lireParamVS = j => { S.etudeCreneaux = j.creneaux || null; S.etudeSoir = j.etudeSoir || null; S.classesEncadrees = Array.isArray(j.classesEncadrees) ? j.classesEncadrees : null;
  S.reglesConcerne = reglesConcerneSures(j.concerne); };
// maj() change en mémoire le seul réglage voulu (S.etudeCreneaux, S.etudeSoir ou S.classesEncadrees), une fois les autres remis à jour depuis Grist
// « quoi » : ce que le message d'échec nomme (« des créneaux » par défaut, « de la règle » pour « qui est concerné »)
async function enregistrerParamVS(maj = () => {}, quoi = 'des créneaux') {
  try {
    const { ligne, j } = await relireReglageVS('vie_scolaire', S.vsParamLigne);
    lireParamVS(j); maj();
    const reste = { ...j }; delete reste.concerne;   // « concerne » n'est écrit que s'il diffère des règles de départ
    const valeur = JSON.stringify({ ...reste, creneaux: S.etudeCreneaux, etudeSoir: S.etudeSoir, ...(Array.isArray(S.classesEncadrees) ? { classesEncadrees: S.classesEncadrees } : {}),
      ...(Object.keys(S.reglesConcerne || {}).length ? { concerne: S.reglesConcerne } : {}) });
    await paramEcrire('vie_scolaire', valeur, ligne);
    S.vsParamLigne = (await paramLire('vie_scolaire')).ligne;
  } catch (e) { erreur(`Enregistrement ${quoi} impossible : ${e.message}`); return false; }
  return true;
}
async function chargerPlans() {
  S.plans = {}; S.plansLigne = null; S.plansIcones = {}; S.iconesLigne = null;
  try {
    const pl = await paramLire('plans_internat');
    S.plansLigne = pl.ligne;
    let sauve = null; if (pl.valeur) { try { sauve = JSON.parse(pl.valeur || '{}'); } catch (e) { /* ignoré */ } }
    S.plans = estDicoJSON(sauve) ? Object.fromEntries(Object.entries(sauve).filter(([, p]) => estDicoJSON(p))) : {};
    Object.entries(S.plans).forEach(([k, p]) => normaliserPlan(p, k));
    const ic = await paramLire('plans_icones');
    S.iconesLigne = ic.ligne; if (ic.valeur) { try { const j = JSON.parse(ic.valeur || '{}'); if (estDicoJSON(j)) S.plansIcones = j; } catch (e) { /* ignoré */ } }
    const v = await paramLire('vie_scolaire');
    let j = null; S.vsParamLigne = v.ligne; if (v.valeur) { try { j = JSON.parse(v.valeur || '{}'); } catch (e) { /* ignoré */ } }
    lireParamVS(estDicoJSON(j) ? j : {});
  } catch (e) { /* facultatif */ }
}
// Plans d'internat : fusion par plan. nouveau = le plan à écrire sous la clé cle (null : le retirer). attendu = le plan tel qu'il était au début de la
// modification : si Grist en a une autre version (modifiée ou retirée par une autre personne), refus (erreur.conflit) sauf forcer.
// S.plans reprend dans tous les cas les plans relus (ceux des autres compris).
const plansLus = j => { const P = Object.fromEntries(Object.entries(j).filter(([, p]) => estDicoJSON(p))); Object.entries(P).forEach(([k, p]) => normaliserPlan(p, k)); return P; };
async function enregistrerPlans(cle, nouveau, { attendu, forcer } = {}) {
  const { ligne, j } = await relireReglageVS('plans_internat', S.plansLigne), frais = plansLus(j);
  if (attendu !== undefined && !forcer && JSON.stringify(frais[cle] ?? null) !== JSON.stringify(normaliserPlan(cloner(attendu), cle) ?? null)) {
    S.plans = frais; S.plansLigne = ligne;
    throw Object.assign(new Error(frais[cle] ? 'ce plan a été modifié par une autre personne depuis que tu as commencé' : 'ce plan a été supprimé par une autre personne entre-temps'), { conflit: true });
  }
  if (nouveau) frais[cle] = nouveau; else delete frais[cle];
  await paramEcrire('plans_internat', JSON.stringify(frais), ligne);
  S.plans = frais; S.plansLigne = (await paramLire('plans_internat')).ligne;
}

// ----- Page « Plans d'internat » : liste des plans, création, icônes, plans temporaires -----
function vuePlans() {
  if (S.planTemp) return vuePlanTemp();
  if (S.planCourant && S.plans[S.planCourant]) return vuePlan(S.planCourant);
  S.planCourant = null;
  const libPublic = p => (PUBLICS.find(x => x[0] === p) || [])[1] ?? p, aDesPlans = Object.keys(S.plans).length > 0;
  $('#vue').innerHTML = `<div class="page" style="max-width:1200px">
    <h1>Plans d’internat</h1>
    <p class="intro">Ouvre un plan pour placer les élèves dans les chambres, ou crée le plan d’un nouveau bâtiment. Chaque plan peut être modifié librement : chambres, sanitaires, salles, couloirs, escaliers.</p>
    ${aDesPlans ? '' : '<p class="etat-vide">Aucun plan d’internat pour l’instant : crée le premier ci-dessous, à partir d’une rangée de chambres que tu modifies ensuite librement.</p>'}
    <div class="tuiles">${Object.entries(S.plans).map(([k, p]) => { const sans = elevesPlan(k).filter(e => !vsco(e).Chambre).length;
      return `<button class="tuile" style="--c:${COULEURS_ESPACE.viesco}" data-plan="${esc(k)}"><strong>${esc(p.titre)}</strong>
        <span>${esc(libPublic(p.public))} · ${chambresPlan(p).length} chambres</span><em>${litsPlan(p)} lits${sans ? `, ${sans} interne${sans > 1 ? 's' : ''} sans chambre` : ''}</em></button>`; }).join('')}</div>
    <fieldset style="margin-top:18px"><legend>Créer un plan</legend><div class="actions">
      <input type="text" id="np-titre" placeholder="Titre (ex. Internat filles, 2e étage)" style="width:280px">
      <select id="np-public">${PUBLICS.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('')}</select>
      <select id="np-modele"><option value="">Plan vide (une rangée de 6 chambres)</option>${Object.entries(S.plans).map(([k, p]) => `<option value="${esc(k)}">Copie de « ${esc(p.titre)} »</option>`).join('')}</select>
      <button class="bouton" id="np-creer">Créer et modifier</button></div>
      <p class="note">Le public détermine les élèves proposés dans les chambres. Si deux plans ont le même public, donne des noms de chambre différents (ex. « A1 », « B1 »).</p></fieldset>
    <fieldset><legend>Icônes des salles</legend>
      <p class="aide" style="margin-top:0">Remplace une icône par l’emoji de ton choix (copier-coller). Elle s’applique à toutes les cases de ce type, sauf si une case a sa propre icône.</p>
      <div class="cases">${TYPES_CASE.map(([t, l]) => `<label style="align-items:center"><input type="text" data-icone="${t}" value="${esc(iconeCase({ t }))}" style="width:46px;text-align:center;font-size:18px">${esc(l)}</label>`).join('')}</div>
      <div class="actions" style="margin-top:8px"><button class="bouton second" id="ic-enregistrer">Enregistrer les icônes</button><button class="bouton second" id="ic-defaut">Icônes par défaut</button></div></fieldset>
    <h2 class="menu-section">Plans temporaires (locations, invités)</h2>
    <fieldset><legend>Créer un plan temporaire</legend>${aDesPlans ? `<div class="actions">
      <select id="pt-base">${Object.entries(S.plans).map(([k, p]) => `<option value="${esc(k)}">${esc(p.titre)}</option>`).join('')}</select>
      <label class="note" style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" id="pt-eleves" checked>copier les élèves actuellement placés</label>
      <button class="bouton" id="pt-creer">Créer la copie</button></div>` : '<p class="note" style="margin-top:0">Un plan temporaire se crée à partir d’un plan existant : crée d’abord un plan ci-dessus.</p>'}
      <p class="note">La copie est indépendante : on y ajoute des invités, on déplace qui l’on veut, sans toucher au plan original ni aux cahiers.</p></fieldset>
    ${(S.plansTemp || []).length ? `<div class="liste-tableaux">${S.plansTemp.map(pt => `<button class="carte-tableau" data-plan-temp="${idSur(pt.id)}"><strong>${esc(pt.titre)}</strong>
      <span>${pt.dateIso ? esc(new Date(pt.dateIso + 'T12:00:00').toLocaleDateString('fr-FR', { dateStyle: 'long' })) : 'sans date'} · ${esc(S.plans[pt.base]?.titre || pt.base)}</span><br>
      <span>${Number(pt.invites) || 0} invité${Number(pt.invites) > 1 ? 's' : ''}${pt.organisme ? ` · ${esc(pt.organisme)}` : ''}</span></button>`).join('')}</div>` : '<p class="note">Aucun plan temporaire.</p>'}
  </div>`;
  $('#vue').querySelectorAll('[data-plan]').forEach(b => b.addEventListener('click', () => { S.planCourant = b.dataset.plan; S.planEdition = null; vuePlans(); }));
  $('#np-creer').addEventListener('click', async () => {
    const modele = $('#np-modele').value, cle = 'p' + Date.now().toString(36);
    const plan = modele ? cloner(S.plans[modele]) : { rangees: [[ch('CH 1', 4), ch('CH 2', 4), ch('CH 3', 4), { t: 'couloir' }, ch('CH 4', 4), ch('CH 5', 4), ch('CH 6', 4)]] };
    plan.titre = $('#np-titre').value.trim() || (modele ? `${S.plans[modele].titre} (copie)` : 'Plan sans titre'); plan.public = $('#np-public').value;
    try { await enregistrerPlans(cle, plan); S.planCourant = cle; S.planEdition = cle; S.brouillonPlan = cloner(plan); S.planAttendu = cloner(plan); S.peConfEcrase = false; etat('Plan créé'); vuePlans(); }
    catch (err) { erreur('Création impossible (droits insuffisants ?) : ' + err.message); }
  });
  // icônes : seules celles que tu as changées (par rapport à l'affichage, montrees) remplacent les icônes relues dans Grist
  const montrees = Object.fromEntries(TYPES_CASE.map(([t]) => [t, iconeCase({ t })]));
  $('#ic-enregistrer').addEventListener('click', async () => {
    try {
      const { ligne, j } = await relireReglageVS('plans_icones', S.iconesLigne), ic = Object.fromEntries(Object.entries(j).filter(([, v]) => typeof v === 'string'));
      $('#vue').querySelectorAll('[data-icone]').forEach(i => { const t = i.dataset.icone, v = i.value.trim(); if (v === montrees[t]) return; if (v && v !== ICONES_DEFAUT[t]) ic[t] = v; else delete ic[t]; });
      await paramEcrire('plans_icones', JSON.stringify(ic), ligne); S.plansIcones = ic; S.iconesLigne = (await paramLire('plans_icones')).ligne; etat('Icônes enregistrées'); vuePlans();
    } catch (err) { erreur('Enregistrement impossible : ' + err.message); }
  });
  $('#ic-defaut').addEventListener('click', () => { $('#vue').querySelectorAll('[data-icone]').forEach(i => { i.value = ICONES_DEFAUT[i.dataset.icone]; }); });
  $('#vue').querySelectorAll('[data-plan-temp]').forEach(b => b.addEventListener('click', () => { S.planTemp = S.plansTemp.find(x => x.id === Number(b.dataset.planTemp)); S.ptConfSuppr = false; vuePlans(); }));
  if ($('#pt-creer')) $('#pt-creer').addEventListener('click', async () => {
    try { const p = nouveauPlanTemp($('#pt-base').value, $('#pt-eleves').checked); const id = await enregistrerPlanTemp(p);
      S.planTemp = S.plansTemp.find(x => x.id === id); etat('Plan temporaire créé'); vuePlans(); }
    catch (err) { erreur('Création impossible (droits insuffisants ?) : ' + err.message); }
  });
}

// ----- Un plan : placement des élèves, ou mode édition (créateur) -----
function vuePlan(qui) {
  const edition = S.planEdition === qui;
  const plan = edition ? S.brouillonPlan : S.plans[qui], pub = plan.public, sx = pub === 'F' || pub === 'G' ? pub : null;
  const eleves = elevesPlan(qui), chambres = chambresPlan(plan);
  // Chambres de tous les plans du même public : un élève placé dans un autre bâtiment n'est pas « hors plan »
  const autresCles = new Set(Object.entries(S.plans).filter(([k, p]) => k !== qui && p.public === pub).flatMap(([, p]) => chambresPlan(p).map(c => cleChambre(c.nom))));
  const occupants = new Map(chambres.map(c => [cleChambre(c.nom), []]));
  const sansChambre = [], inconnues = [];
  eleves.forEach(e => { const k = cleCh(e); if (!k) sansChambre.push(e); else if (occupants.has(k)) occupants.get(k).push(e); else if (!autresCles.has(k)) inconnues.push(e); });
  occupants.forEach(l => l.sort((a, b) => String(a[COL.nom]).localeCompare(String(b[COL.nom]), 'fr')));
  const mineursBTS = sx ? btsMineurs(sx) : [];
  const mineursLibres = mineursBTS.filter(e => !cleCh(e));
  const lits = litsPlan(plan), places = [...occupants.values()].reduce((n, l) => n + l.length, 0);
  const choix = [...sansChambre, ...inconnues, ...mineursLibres.filter(e => !sansChambre.includes(e))]
    .sort((a, b) => triClasses(a[COL.classe], b[COL.classe]) || String(a[COL.nom]).localeCompare(String(b[COL.nom]), 'fr'));
  const etiquette = e => `${maj(e[COL.nom])} ${e[COL.prenom] || ''} (${courtClasse(e[COL.classe] || '')}${!sx ? `, ${sexe(e) === 'F' ? 'fille' : 'garçon'}${mineur(e) ? ', mineur' : ''}` : estBTS(e) ? ', BTS mineur' : ''})`;
  const caseFixe = c => `<div class="case-plan ${esc(c.t)}"><span class="icone">${esc(iconeCase(c))}</span><span>${esc(libCase(c))}</span></div>`;
  const cellule = c => {
    if (c.t !== 'chambre') return caseFixe(c);
    const occ = occupants.get(cleChambre(c.nom)) || [], plein = occ.length >= c.lits, trop = occ.length > c.lits;
    return `<div class="case-plan chambre ${trop ? 'trop' : plein ? 'pleine' : ''}"><div class="tete-ch"><strong>${esc(c.nom)}</strong><span>${occ.length}/${litsSurs(c.lits)} lits</span></div>
      <ul>${occ.map(e => `<li><button class="lien-eleve" data-fiche-vie="${idSur(e.id)}">${esc(maj(e[COL.nom]))} ${esc(e[COL.prenom] || '')}</button><span class="cl">${esc(courtClasse(e[COL.classe] || ''))}${!sx ? ` · ${sexe(e) === 'F' ? 'F' : 'G'}` : estBTS(e) ? ' · BTS' : ''}</span>
        <button class="retirer" data-retirer="${idSur(e.id)}" title="Retirer de la chambre" aria-label="Retirer">✕</button></li>`).join('')}</ul>
      ${!plein && choix.length ? `<select data-placer="${esc(c.nom)}" aria-label="Ajouter un élève dans ${esc(c.nom)}"><option value="">+ Ajouter…</option>${choix.map(e => `<option value="${idSur(e.id)}">${esc(etiquette(e))}</option>`).join('')}</select>` : ''}
      ${trop ? '<div class="motifs-cas" style="color:var(--rouge)">Plus d’élèves que de lits</div>' : ''}</div>`;
  };
  // Case en mode édition
  const celluleEdition = (c, r, i, n) => `<div class="case-plan edition ${esc(c.t)}">
    <select data-pe-type="${r}.${i}" aria-label="Type de case">${TYPES_CASE.map(([t, l]) => `<option value="${t}" ${c.t === t ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
    ${c.t === 'chambre' ? `<input type="text" data-pe="${r}.${i}.nom" value="${esc(c.nom || '')}" placeholder="Nom (ex. CH 12)" style="font-weight:700">
      <label class="note" style="margin:0;display:flex;gap:4px;align-items:center"><input type="number" min="0" data-pe="${r}.${i}.lits" value="${Number(c.lits) || 0}" style="width:52px"> lits</label>`
      : `${c.t === 'perso' || c.t === 'couloir' ? `<input type="text" data-pe="${r}.${i}.nom" value="${esc(c.nom || '')}" placeholder="${esc(LIB_CASE[c.t])}">` : `<span class="note" style="margin:0">${esc(LIB_CASE[c.t])}</span>`}
      <label class="note" style="margin:0;display:flex;gap:4px;align-items:center">Icône <input type="text" data-pe="${r}.${i}.icone" value="${esc(c.icone || '')}" placeholder="${esc(iconeCase({ t: c.t }))}" style="width:44px;text-align:center"></label>`}
    <div class="outils-case"><button data-pe-op="gauche" data-pos="${r}.${i}" ${i === 0 ? 'disabled' : ''} title="Déplacer à gauche">◀</button><button data-pe-op="droite" data-pos="${r}.${i}" ${i === n - 1 ? 'disabled' : ''} title="Déplacer à droite">▶</button>
      <button data-pe-op="dupliquer" data-pos="${r}.${i}" title="Dupliquer">⧉</button><button data-pe-op="supprimer" data-pos="${r}.${i}" title="Supprimer la case" class="danger">✕</button></div></div>`;
  const doublons = edition ? (() => { const vus = {}, d = new Set(); chambres.forEach(c => { const k = cleChambre(c.nom); if (vus[k]) d.add(c.nom); vus[k] = 1; }); chambres.forEach(c => { if (autresCles.has(cleChambre(c.nom))) d.add(c.nom); }); return [...d]; })() : [];
  const liste = l => `<ul class="liste-simple">${l.map(e => `<li><button class="lien-eleve" data-fiche-vie="${idSur(e.id)}">${esc(maj(e[COL.nom]))} ${esc(e[COL.prenom] || '')}</button> <span class="note">${esc(courtClasse(e[COL.classe] || ''))}${!sx ? ` · ${sexe(e) === 'F' ? 'fille' : 'garçon'}${mineur(e) ? ' · mineur' : ''}` : ''}</span></li>`).join('')}</ul>`;
  const lieu = e => { const k = cleCh(e); if (!k) return '<strong style="color:var(--rouge)">sans chambre</strong>'; return k.startsWith('bts-') ? `pôle BTS, ${esc(vsco(e).Chambre)}` : `internat lycée, ${esc(vsco(e).Chambre)}`; };
  $('#vue').innerHTML = `<div class="page" style="max-width:none">
    <button class="lien-bouton" id="pl-retour" style="margin:0 0 10px">← Plans d’internat</button>
    <div class="actions" style="margin-bottom:6px"><h1 style="margin:0">${edition ? 'Modifier le plan' : `Plan : ${esc(plan.titre)}`}</h1><span class="note" style="margin:0">${lits} lits${edition ? '' : ` · ${places} élèves placés · ${lits - places} lits libres`}</span>
      <span style="flex:1"></span>
      ${edition ? `<button class="bouton danger" id="pe-supprimer-plan">${S.peConfSuppr ? 'Confirmer la suppression du plan' : 'Supprimer ce plan'}</button><button class="bouton second" id="plan-annuler">Annuler</button><button class="bouton" id="plan-valider">Enregistrer le plan</button>`
        : `<button class="bouton second" id="plan-editer">Modifier le plan</button><button class="bouton second" id="plan-pdf">PDF du plan</button>${CAHIER_PUBLIC[pub] ? '<button class="bouton second" id="plan-cahier">Voir le cahier</button>' : ''}`}</div>
    ${edition ? `<fieldset><legend>Plan</legend><div class="grille">
        <label class="champ"><div class="lbl">Titre</div><input type="text" data-pe-plan="titre" value="${esc(plan.titre || '')}" style="width:100%"></label>
        <label class="champ"><div class="lbl">Élèves concernés</div><select data-pe-plan="public">${PUBLICS.map(([v, l]) => `<option value="${v}" ${pub === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label></div>
        <p class="note">Chaque rangée correspond à un côté du couloir ou à une aile. Ajoute, déplace ou supprime les cases ; change le type d’une case avec son menu.</p></fieldset>
      ${doublons.length ? `<p class="motifs-cas" style="color:var(--rouge)">Noms de chambre en double (dans ce plan ou un autre plan du même public) : ${esc(doublons.join(', '))}. Les élèves ne pourraient pas être distingués.</p>` : ''}
      ${plan.rangees.map((rg, r) => `<div class="tete-rangee"><strong>Rangée ${r + 1}</strong> <span class="note">${rg.filter(c => c.t === 'chambre').length} chambres</span><span style="flex:1"></span>
        <button class="bouton second petit" data-pe-rang="ajouter" data-r="${r}">+ Ajouter une case</button>
        <button class="bouton second petit" data-pe-rang="haut" data-r="${r}" ${r === 0 ? 'disabled' : ''}>↑</button><button class="bouton second petit" data-pe-rang="bas" data-r="${r}" ${r === plan.rangees.length - 1 ? 'disabled' : ''}>↓</button>
        <button class="bouton danger petit" data-pe-rang="supprimer" data-r="${r}">Supprimer la rangée</button></div>
        <div class="plan edition" style="--n:${Math.max(1, rg.length)}">${rg.map((c, i) => celluleEdition(c, r, i, rg.length)).join('') || '<div class="case-plan vide-case">Rangée vide</div>'}</div>`).join('')}
      <div class="actions" style="margin-top:10px"><button class="bouton second" id="pe-ajouter-rangee">+ Ajouter une rangée</button></div>`
    : `<p class="aide">Choisis un élève dans « + Ajouter… » pour le placer dans une chambre, ✕ pour l’en retirer. Le cahier d’internat est mis à jour en même temps.${!sx ? ' Ce plan est mixte : le sexe est indiqué à côté de chaque nom.' : ''}</p>
      ${plan.rangees.map(rg => `<div class="plan" style="--n:${Math.max(1, rg.length)}">${rg.map(cellule).join('')}</div>`).join('')}
      <div class="graphes" style="margin-top:16px">
        <section class="graphe"><h2>Sans chambre (${sansChambre.length})</h2>${sansChambre.length ? liste(sansChambre) : '<p class="note">Tous les internes concernés ont une chambre.</p>'}</section>
        ${sx ? `<section class="graphe"><h2>Étudiants de BTS mineurs (${mineursBTS.length})</h2>
          <p class="note" style="margin-top:0">À placer de préférence à l’internat lycée : ils apparaissent dans « + Ajouter… ». Ils peuvent aussi être placés sur le plan du pôle BTS pour un cas particulier.</p>
          ${mineursBTS.length ? `<ul class="liste-simple" style="columns:1">${mineursBTS.map(e => `<li><button class="lien-eleve" data-fiche-vie="${idSur(e.id)}">${esc(maj(e[COL.nom]))} ${esc(e[COL.prenom] || '')}</button>
            <span class="note">${esc(courtClasse(e[COL.classe] || ''))}, ${age(e[COL.naissance]) ?? '?'} ans : ${lieu(e)}</span></li>`).join('')}</ul>` : '<p class="note">Aucun étudiant de BTS mineur interne.</p>'}</section>` : ''}
        ${inconnues.length ? `<section class="graphe"><h2 style="color:var(--rouge)">Chambre absente du plan (${inconnues.length})</h2><ul class="liste-simple">${inconnues.map(e => `<li>${esc(maj(e[COL.nom]))} ${esc(e[COL.prenom] || '')} : « ${esc(vsco(e).Chambre)} » <button class="retirer" data-retirer="${idSur(e.id)}">✕</button></li>`).join('')}</ul></section>` : ''}
      </div>`}
  </div>`;
  $('#pl-retour').addEventListener('click', () => { S.planCourant = null; S.planEdition = null; vuePlans(); });
  if (edition) {
    const B = S.brouillonPlan, pos = s => s.split('.').map(Number);
    $('#vue').querySelectorAll('[data-pe-plan]').forEach(i => i.addEventListener('input', () => { B[i.dataset.pePlan] = i.value; if (i.dataset.pePlan === 'public') vuePlan(qui); }));
    $('#vue').querySelectorAll('[data-pe]').forEach(i => i.addEventListener('input', () => {
      const [r, n, champ] = i.dataset.pe.split('.'); B.rangees[r][n][champ] = champ === 'lits' ? Math.max(0, Math.round(nombre(i.value))) : i.value.trim();
    }));
    $('#vue').querySelectorAll('[data-pe-type]').forEach(sl => sl.addEventListener('change', () => {
      const [r, n] = pos(sl.dataset.peType), c = B.rangees[r][n];
      B.rangees[r][n] = sl.value === 'chambre' ? { t: 'chambre', nom: c.nom || `CH ${chambresPlan(B).length + 1}`, lits: c.lits || 4 } : { t: sl.value, ...(c.icone ? { icone: c.icone } : {}), ...(['perso', 'couloir'].includes(sl.value) && c.t !== 'chambre' && c.nom ? { nom: c.nom } : {}) };
      vuePlan(qui);
    }));
    $('#vue').querySelectorAll('[data-pe-op]').forEach(b => b.addEventListener('click', () => {
      const [r, n] = pos(b.dataset.pos), rg = B.rangees[r];
      if (b.dataset.peOp === 'gauche') [rg[n - 1], rg[n]] = [rg[n], rg[n - 1]];
      if (b.dataset.peOp === 'droite') [rg[n + 1], rg[n]] = [rg[n], rg[n + 1]];
      if (b.dataset.peOp === 'supprimer') rg.splice(n, 1);
      if (b.dataset.peOp === 'dupliquer') { const c = cloner(rg[n]); if (c.t === 'chambre') { const m = String(c.nom).match(/^(.*?)(\d+)\s*$/); c.nom = m ? `${m[1]}${Number(m[2]) + 1}` : `${c.nom} bis`; } rg.splice(n + 1, 0, c); }
      vuePlan(qui);
    }));
    $('#vue').querySelectorAll('[data-pe-rang]').forEach(b => b.addEventListener('click', () => {
      const r = Number(b.dataset.r), R = B.rangees;
      if (b.dataset.peRang === 'ajouter') R[r].push(ch(`CH ${chambresPlan(B).length + 1}`, 4));
      if (b.dataset.peRang === 'haut') [R[r - 1], R[r]] = [R[r], R[r - 1]];
      if (b.dataset.peRang === 'bas') [R[r + 1], R[r]] = [R[r], R[r + 1]];
      if (b.dataset.peRang === 'supprimer') R.splice(r, 1);
      vuePlan(qui);
    }));
    $('#pe-ajouter-rangee').addEventListener('click', () => { B.rangees.push([{ t: 'escalier' }, ch(`CH ${chambresPlan(B).length + 1}`, 4)]); vuePlan(qui); });
    $('#plan-annuler').addEventListener('click', () => { S.planEdition = null; S.brouillonPlan = null; S.peConfSuppr = false; S.peConfEcrase = false; erreur(''); vuePlan(qui); });
    // alpha 0.73 (lot 3) : plan changé par une autre personne depuis le début de ta modification : message, puis second clic pour remplacer sa version
    const attendu = S.planAttendu !== undefined ? S.planAttendu : S.plans[qui];
    $('#plan-valider').addEventListener('click', async ev => {
      const b = ev.currentTarget;   // à lire avant le premier await (currentTarget est remis à null ensuite)
      B.titre = String(B.titre || '').trim() || 'Plan sans titre';
      try { await enregistrerPlans(qui, B, { attendu, forcer: S.peConfEcrase }); S.planEdition = null; S.brouillonPlan = null; S.planAttendu = undefined; S.peConfEcrase = false; erreur(''); etat('Plan enregistré'); vuePlan(qui); }
      catch (err) {
        if (!err.conflit) return erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message);
        S.peConfEcrase = true; b.textContent = 'Confirmer : remplacer sa version'; b.classList.add('danger');
        erreur(`Rien n’a été enregistré : ${err.message}. Clique à nouveau sur le bouton pour enregistrer ta version à la place, ou « Annuler » pour voir la sienne.`);
      }
    });
    $('#pe-supprimer-plan').addEventListener('click', async () => {
      if (!S.peConfSuppr) { S.peConfSuppr = true; return vuePlan(qui); }
      S.peConfSuppr = false;
      try { await enregistrerPlans(qui, null, { attendu }); S.planCourant = null; S.planEdition = null; S.planAttendu = undefined; etat('Plan supprimé (les chambres des élèves sont conservées)'); vuePlans(); }
      catch (err) { erreur(err.conflit ? `Rien n’a été supprimé : ${err.message}. Clique sur « Annuler » pour voir sa version.` : 'Suppression impossible : ' + err.message); }
    });
    return;
  }
  if ($('#plan-cahier')) $('#plan-cahier').addEventListener('click', () => { S.cahier = CAHIER_PUBLIC[pub]; S.cTri = 'chambre'; aller('cahiers'); });
  $('#vue').querySelectorAll('[data-fiche-vie]').forEach(b => b.addEventListener('click', () => { ouvrirFiche(Number(b.dataset.ficheVie), 'vie'); }));
  $('#vue').querySelectorAll('[data-placer]').forEach(sl => sl.addEventListener('change', async () => { if (!sl.value) return; const ici = vueNotee(() => S.planCourant); await majVieScolaire(eleveParId(sl.value), { Chambre: sl.dataset.placer }); if (ici()) vuePlan(qui); }));
  $('#vue').querySelectorAll('[data-retirer]').forEach(b => b.addEventListener('click', async () => { const ici = vueNotee(() => S.planCourant); await majVieScolaire(eleveParId(b.dataset.retirer), { Chambre: '' }); if (ici()) vuePlan(qui); }));
  $('#plan-editer').addEventListener('click', () => { S.brouillonPlan = cloner(S.plans[qui]); S.planAttendu = cloner(S.plans[qui]); S.planEdition = qui; S.peConfSuppr = false; S.peConfEcrase = false; vuePlan(qui); });
  $('#plan-pdf').addEventListener('click', () => pdfPlan(plan, occupants, `${lits} lits · ${places} élèves placés`));
}

async function pdfPlan(plan, occupants, resume) {
  try {
    etat('Préparation du PDF…'); await chargerJsPDF();
    // P120 : fabriqué par pdfAvecPolice (une seconde fois, avec la police complète, si un texte en a besoin). Le titre (modèle relu de Grist) est
    // lu avant : la fabrication reste synchrone, aucun autre PDF ne peut se glisser pendant qu'elle compte les lettres (relecture, alpha 0.73.11)
    const titre = await titreModele('plan-internat', `${plan.titre.toUpperCase()}`, { plan: plan.titre });
    const doc = await pdfAvecPolice(() => {
      const doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const R = plan.rangees.filter(r => r.length), W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), mx = 10, top = 24, hRang = (H - top - 18) / Math.max(1, R.length);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text(pdfTexte(titre), W / 2, 13, { align: 'center' });
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(90); doc.text(pdfTexte(`${resume} · mis à jour le ${new Date().toLocaleDateString('fr-FR')}`), W / 2, 18.5, { align: 'center' });
      const couleurs = { chambre: [252, 226, 226], lavabos: [178, 214, 240], toilettes: [178, 214, 240], douches: [178, 214, 240], lecture: [214, 238, 214], aed: [252, 246, 204], escalier: [255, 255, 255], couloir: [236, 236, 236], perso: [235, 228, 245] };
      R.forEach((rang, r) => {
        const w = (W - 2 * mx) / rang.length, y = top + r * hRang;
        rang.forEach((c, i) => {
          const x = mx + i * w;
          doc.setFillColor(...(couleurs[c.t] || [255, 255, 255])); doc.setDrawColor(90); doc.setLineWidth(0.2); doc.rect(x, y, w, hRang, 'FD');
          doc.setTextColor(20);
          if (c.t !== 'chambre') { doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.text(doc.splitTextToSize(pdfTexte(libCase(c)), w - 3), x + w / 2, y + hRang / 2, { align: 'center' }); return; }
          const occ = occupants.get(cleChambre(c.nom)) || [];
          doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.text(pdfTexte(c.nom), x + w / 2, y + 5, { align: 'center' });
          let yy = y + 10;
          occ.forEach(e => {
            doc.setFont('helvetica', 'bold'); doc.setFontSize(6.8);
            const l1 = doc.splitTextToSize(pdfTexte(maj(e[COL.nom])), w - 3); doc.text(l1, x + 1.5, yy); yy += l1.length * 2.7;
            doc.setFont('helvetica', 'normal');
            const l2 = doc.splitTextToSize(pdfTexte(`${e[COL.prenom] || ''}${e[COL.prenom] ? ' - ' : ''}${courtClasse(e[COL.classe] || '')}`), w - 3); doc.text(l2, x + 1.5, yy); yy += l2.length * 2.7 + 1.6;
          });
          doc.setFont('helvetica', 'italic'); doc.setFontSize(7); doc.text(`${occ.length}/${c.lits} lits`, x + w / 2, y + hRang - 2.5, { align: 'center' });
        });
      });
      doc.setFontSize(7.5); doc.setTextColor(120); doc.setFont('helvetica', 'normal'); doc.text(pdfTexte(`${nomEtab() ? `${nomEtab()} · ` : ''}édité le ${new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}`), mx, H - 6);
      return doc;
    });
    doc.save(`${nomDeFichier(`Plan_${plan.titre}`)}.pdf`); etat('PDF téléchargé');
  } catch (err) { etat(''); erreur(`Édition du PDF impossible : ${err.message}`); }
}

function vueCahiers() {
  if (/^plan/.test(S.cahier || '')) { S.cahier = null; return aller('plans'); }
  if (S.cahier === 'weekends') return vueWeekends();
  const ins = S.eleves.filter(estInscrit);
  const C = CAHIERS.find(c => c[0] === S.cahier);
  if (!C) {
    $('#vue').innerHTML = `<div class="page"><h1>Cahiers de vie scolaire</h1><p class="intro">Choisis un cahier. Chaque liste se trie, s’imprime en PDF et s’exporte en CSV.</p>
      <div class="tuiles">${CAHIERS.map(([k, t, d, f]) => `<button class="tuile" style="--c:${COULEURS_ESPACE.viesco}" data-cahier="${k}"><strong>${esc(t)}</strong><span>${esc(d)}</span><em>${ins.filter(f).length} élèves</em></button>`).join('')}</div>
      <h2 class="menu-section">Week-ends</h2>
      <div class="tuiles"><button class="tuile" style="--c:${COULEURS_ESPACE.viesco}" data-cahier="weekends"><strong>Présences du week-end (${esc(publicWE())})</strong>
        <span>Cocher les nuits du ${esc(listeEt(nomsNuitsWE().map(n => `du ${n}`)).replace(/^du /, ''))}, puis intégrer le montant aux pensions.</span>
        <em>${(n => n ? `${n} ${motEleveWE()}${n > 1 ? 's' : ''} avec des nuitées à intégrer` : 'Tout est intégré')(etudiantsWE().filter(e => nuitsNonIntegrees(e).length).length)}</em></button></div>
      <h2 class="menu-section">Plans d’internat</h2>
      <div class="tuiles"><button class="tuile" style="--c:#6b4c9a" data-aller-plans><strong>Plans d’internat</strong><span>Placement des élèves, créateur de plans, plans temporaires : page dédiée.</span>
        <em>${Object.keys(S.plans).length} plans</em></button></div>
    </div>`;
    $('#vue').querySelectorAll('[data-cahier]').forEach(b => b.addEventListener('click', () => { S.cahier = b.dataset.cahier; S.cTri = null; vueCahiers(); }));
    $('#vue').querySelectorAll('[data-aller-plans]').forEach(b => b.addEventListener('click', () => { S.planCourant = null; S.planTemp = null; aller('plans'); }));
    return;
  }
  const [k, titre, desc, filtre] = C;
  const q = norm(S.cQ).trim();
  const duCahier = ins.filter(filtre);   // P83 : les élèves du cahier, une fois par affichage
  let L = duCahier.filter(e => (!S.cClasse || e[COL.classe] === S.cClasse) && (!q || norm(`${e[COL.nom]} ${e[COL.prenom]} ${vsco(e).Chambre || ''}`).includes(q)));
  const classes = classesPresentes(duCahier);
  const internat = k === 'garcons' || k === 'filles' || k === 'bts';
  const triDefaut = internat ? 'chambre' : 'classe', tri = S.cTri || triDefaut;
  const parNom = (a, b) => String(a[COL.nom]).localeCompare(String(b[COL.nom]), 'fr') || String(a[COL.prenom]).localeCompare(String(b[COL.prenom]), 'fr');
  L = [...L].sort(tri === 'chambre' ? (a, b) => triNaturel(cleChambre(vsco(a).Chambre), cleChambre(vsco(b).Chambre)) || parNom(a, b) : tri === 'nom' ? parNom : (a, b) => triClasses(a[COL.classe], b[COL.classe]) || parNom(a, b));
  const lienE = e => `<button class="lien-eleve" data-fiche-vie="${idSur(e.id)}"><strong>${esc(maj(e[COL.nom]))}</strong>&nbsp;${esc(e[COL.prenom] || '')}</button>`;
  const selTri = options => `<select id="c-tri">${options.map(([v, l]) => `<option value="${v}" ${tri === v ? 'selected' : ''}>Trier par ${l}</option>`).join('')}</select>`;
  let corps = '', pdf = null;
  const nomComplet = e => `${maj(e[COL.nom])} ${e[COL.prenom] || ''}`;
  const sepClasse = l => i => (l[i] || {})[COL.classe] || '';
  if (internat) {
    const occ = {}; L.forEach(e => { const c = vsco(e).Chambre; if (c) occ[cleChambre(c)] = (occ[cleChambre(c)] || 0) + 1; });
    const sansChambre = L.filter(e => !vsco(e).Chambre).length;
    const bts = k === 'bts' ? 0 : S.eleves.filter(e => estInterne(e) && sexe(e) === (k === 'filles' ? 'F' : 'G') && estBTS(e) && !chambreLycee(e)).length;
    let prec = null;
    corps = `<p class="note">${Object.keys(occ).length} chambre${Object.keys(occ).length > 1 ? 's' : ''} occupée${Object.keys(occ).length > 1 ? 's' : ''}${sansChambre ? `, <strong style="color:var(--rouge)">${sansChambre} élève${sansChambre > 1 ? 's' : ''} sans chambre</strong>` : ''}. La chambre et la remarque s’enregistrent dès que tu quittes la case.
      ${bts ? `Les ${bts} étudiant${bts > 1 ? 's' : ''} de BTS (internat pôle BTS) ne figurent pas dans ce cahier.` : ''} Les cases grisées du mercredi signalent les élèves qui ne dorment pas à l’internat le mercredi.</p>
      <div class="conteneur-table plein"><table class="travail cahier"><thead><tr><th class="t">Chambre</th><th>Élève</th><th>Classe</th><th>Âge</th><th>Part mercredi, retour jeudi</th><th>Sortie mercredi AM</th><th>Sortie sans cours</th><th>Tél. responsable 1</th><th class="t">Remarque</th></tr></thead>
      <tbody>${L.map(e => { const ch = vsco(e).Chambre || '', sep = tri === 'chambre' && prec !== null && cleChambre(ch) !== prec; prec = cleChambre(ch);
        return `<tr class="${sep ? 'nouvelle-chambre' : ''}"><td class="t"><input type="text" data-chambre="${idSur(e.id)}" value="${esc(ch)}" style="width:80px" aria-label="Chambre"></td>
          <td class="s">${lienE(e)}</td><td class="s">${esc(courtClasse(e[COL.classe] || ''))}</td><td class="s">${age(e[COL.naissance]) ?? ''}</td>
          ${celluleAut(e[colAut('departMercredi')], e, colAut('departMercredi'))}${celluleAut(e[colAut('sortieMercredi')], e, colAut('sortieMercredi'))}${celluleAut(e[colAut('sortieSansCours')], e, colAut('sortieSansCours'))}<td class="s">${esc(telResp1(e))}</td>
          <td class="t"><input type="text" data-remarque="${idSur(e.id)}" value="${esc(vsco(e).Remarque || '')}" style="width:100%;min-width:160px" aria-label="Remarque"></td></tr>`; }).join('') || '<tr><td colspan="9" class="vide">Aucun élève.</td></tr>'}</tbody></table></div>`;
    const partMercredi = e => bool(e[colAut('departMercredi')]) === true;   // ne dort pas à l'internat le mercredi
    pdf = { sousTitre: 'Appel du soir, semaine du ____ / ____ / ________', annotations: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi'],
      sections: [{ entetes: ['Chambre', 'Élève', 'Classe', 'Part mer., retour jeu.', 'Sortie mer. AM', 'Tél. responsable 1', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi'],
        lignes: L.map(e => [vsco(e).Chambre || '', nomComplet(e), courtClasse(e[COL.classe] || ''), repAut(e[colAut('departMercredi')], e, colAut('departMercredi')) || '-', repAut(e[colAut('sortieMercredi')], e, colAut('sortieMercredi')) || '-', telResp1(e), '', '', '', '']),
        largeurs: { 0: 18, 1: 52, 2: 22, 3: 22, 4: 20, 5: 30, 6: 26, 7: 26, 8: 26, 9: 26 },
        separer: tri === 'chambre' ? i => cleChambre(vsco(L[i]).Chambre) : tri === 'classe' ? sepClasse(L) : null, fort: tri === 'chambre',
        griser: (i, c) => c === 8 && partMercredi(L[i]) }],
      csv: { entetes: ['Chambre', 'Élève', 'Classe', 'Âge', 'Part mer., retour jeu.', 'Sortie mer. AM', 'Sortie sans cours', 'Tél. responsable 1', 'Remarque'],
        lignes: L.map(e => [vsco(e).Chambre || '', nomComplet(e), courtClasse(e[COL.classe] || ''), age(e[COL.naissance]) ?? '', repAut(e[colAut('departMercredi')], e, colAut('departMercredi')) || '-', repAut(e[colAut('sortieMercredi')], e, colAut('sortieMercredi')) || '-', repAut(e[colAut('sortieSansCours')], e, colAut('sortieSansCours')) || '-', telResp1(e), vsco(e).Remarque || '']) } };
  } else if (k === 'etude-soir') {
    const GR = groupesEtudeSoir(); if ((S.esOnglet || 0) >= GR.length) S.esOnglet = 0;
    const g = GR[S.esOnglet || 0], G = L.filter(e => g[1].includes(e[COL.classe]));
    const toutesClasses = [...new Set([...EFFECTIFS.map(c => c[0]), ...S.eleves.map(e => e[COL.classe]).filter(Boolean)])].sort(triClasses);
    const partMercredi = e => bool(e[colAut('departMercredi')]) === true;
    const compteG = gr => duCahier.filter(e => gr[1].includes(e[COL.classe])).length;
    corps = `<div class="statuts" role="tablist">${GR.map((gr, i) => `<button role="tab" data-esonglet="${i}" aria-selected="${(S.esOnglet || 0) === i}">Étude ${i + 1} : ${esc(gr[0])}<span class="nb">${compteG(gr)}</span></button>`).join('')}</div>
      <div class="classes-etude"><span class="note" style="margin:0">Classes de la salle ${(S.esOnglet || 0) + 1} :</span>
        ${g[1].map(c => `<span class="puce-classe" style="--c:${couleurClasse(c)}">${esc(courtClasse(c))}<button data-es-retirer="${esc(c)}" title="Retirer cette classe de la salle" aria-label="Retirer ${esc(courtClasse(c))}">✕</button></span>`).join('')}
        <select data-es-ajouter aria-label="Ajouter une classe"><option value="">+ Ajouter une classe…</option>${toutesClasses.filter(c => !g[1].includes(c)).map(c => { const ailleurs = GR.findIndex(x => x[1].includes(c));
          return `<option value="${esc(c)}">${esc(courtClasse(c))}${ailleurs >= 0 ? ` (retirée de la salle ${ailleurs + 1})` : ''}</option>`; }).join('')}</select>
        <span style="flex:1"></span>
        <button class="bouton second petit" id="es-salle-ajouter">+ Ajouter une salle</button>
        ${GR.length > 1 ? (() => { const i = S.esOnglet || 0, conf = S.esConfSuppr === i, vers = i === 0 ? 2 : 1;   // P29 : les classes d'une salle supprimée vont dans la première salle restante
          return `<button class="bouton ${conf ? 'danger' : 'second'} petit" id="es-salle-supprimer">${conf ? `Confirmer : supprimer la salle ${i + 1} (${g[1].length} classe${g[1].length > 1 ? 's' : ''} vers la salle ${vers})` : 'Supprimer la salle'}</button>`; })() : ''}</div>
      <p class="note">Internes uniquement. Les cases du mercredi sont grisées sur le PDF pour les élèves qui rentrent chez eux le mercredi soir.</p>
      <div class="conteneur-table plein"><table class="travail cahier"><thead><tr><th>Élève</th><th>Classe</th><th>Chambre</th><th>Part mercredi, retour jeudi</th><th>Tél. responsable 1</th></tr></thead>
      <tbody>${G.map(e => `<tr><td class="s">${lienE(e)}</td><td class="s">${esc(courtClasse(e[COL.classe] || ''))}</td><td class="s">${esc(vsco(e).Chambre || '')}</td>
        ${celluleAut(e[colAut('departMercredi')], e, colAut('departMercredi'))}<td class="s">${esc(telResp1(e))}</td></tr>`).join('') || '<tr><td colspan="5" class="vide">Aucun interne.</td></tr>'}</tbody></table></div>`;
    const section = (gr, liste, nouvellePage) => ({ titre: `Étude ${GR.indexOf(gr) + 1} : ${gr[0]} (${liste.length} internes)`, nouvellePage,
      entetes: ['Élève', 'Classe', 'Chambre', 'Part mer., retour jeu.', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi'],
      lignes: liste.map(e => [nomComplet(e), courtClasse(e[COL.classe] || ''), vsco(e).Chambre || '', repAut(e[colAut('departMercredi')], e, colAut('departMercredi')) || '-', '', '', '', '']),
      largeurs: { 0: 60, 1: 24, 2: 20, 3: 24, 4: 32, 5: 32, 6: 32, 7: 32 }, separer: sepClasse(liste), griser: (i, c) => c === 6 && liste[i] && partMercredi(liste[i]) });
    pdf = { sousTitre: 'Appel de l’étude du soir, semaine du ____ / ____ / ________', sections: [section(g, G, false)],
      tous: GR.map((gr, i) => section(gr, L.filter(e => gr[1].includes(e[COL.classe])), i > 0)),
      csv: { entetes: ['Élève', 'Classe', 'Chambre', 'Part mer., retour jeu.', 'Tél. responsable 1'],
        lignes: G.map(e => [nomComplet(e), courtClasse(e[COL.classe] || ''), vsco(e).Chambre || '', repAut(e[colAut('departMercredi')], e, colAut('departMercredi')) || '-', telResp1(e)]) } };
  } else if (k === 'mercredi') {
    corps = `<div class="conteneur-table plein"><table class="travail cahier"><thead><tr><th>Élève</th><th>Classe</th><th>Régime</th></tr></thead>
      <tbody>${L.map(e => `<tr><td class="s">${lienE(e)}</td><td class="s">${esc(courtClasse(e[COL.classe] || ''))}</td><td class="s">${esc(e[COL.regime] || '')}</td></tr>`).join('') || '<tr><td colspan="3" class="vide">Aucun élève.</td></tr>'}</tbody></table></div>`;
    pdf = { sousTitre: 'Mercredi ____ / ____ / ________', paysage: false,
      sections: [{ entetes: ['Élève', 'Classe', 'Régime', 'Pointage'], lignes: L.map(e => [nomComplet(e), courtClasse(e[COL.classe] || ''), e[COL.regime] || '', '']),
        largeurs: { 0: 80, 1: 32, 2: 40, 3: 30 }, separer: tri === 'classe' ? sepClasse(L) : null }],
      csv: { entetes: ['Élève', 'Classe', 'Régime'], lignes: L.map(e => [nomComplet(e), courtClasse(e[COL.classe] || ''), e[COL.regime] || '']) } };
  } else {
    // Cahier d'étude : classes encadrées (3ème), puis élèves qui ne sont pas du tout autorisés à sortir (ni sans cours, ni le mercredi après-midi)
    const troisieme = L.filter(estEncadre).sort((a, b) => String(a[COL.nom]).localeCompare(String(b[COL.nom]), 'fr'));
    const nonSortie = L.filter(sortieInterdite).sort((a, b) => triClasses(a[COL.classe], b[COL.classe]) || String(a[COL.nom]).localeCompare(String(b[COL.nom]), 'fr'));
    const cr = creneauxEtude();
    const AUTS_ETUDE = ['presentMatin', 'presentSoir', 'sortieSansCours'].map(colAut);
    const tete = avecClasse => `<tr><th>Élève</th>${avecClasse ? '<th>Classe</th>' : ''}<th>Régime</th><th>${esc(entetePresence('presentMatin', 'long'))}</th><th>${esc(entetePresence('presentSoir', 'long'))}</th><th>Sortie sans cours</th><th>Tél. responsable 1</th></tr>`;
    const ligne = (e, avecClasse) => `<tr><td class="s">${lienE(e)}</td>${avecClasse ? `<td class="s">${esc(courtClasse(e[COL.classe] || ''))}</td>` : ''}<td class="s">${esc(e[COL.regime] || '')}</td>${AUTS_ETUDE.map(c => celluleAut(e[c], e, c)).join('')}<td class="s">${esc(telResp1(e))}</td></tr>`;
    corps = `<fieldset><legend>Feuille d’appel</legend><div class="grille">
        <label class="champ"><div class="lbl">Date (laisser vide pour la remplir à la main)</div><input type="date" id="etude-date" value="${esc(S.etudeDate || '')}"></label>
        <label class="champ" style="grid-column:span 2"><div class="lbl">Créneaux d’appel (séparés par des virgules)</div><input type="text" id="etude-creneaux" value="${esc(cr.join(', '))}" style="width:100%"></label></div>
        <p class="note">Le PDF comporte une colonne de pointage par créneau.</p>
        <details class="pp-form"${classesEncadrees().length ? '' : ' open'}><summary>Classes encadrées toute la journée : ${esc(classesEncadrees().map(courtClasse).join(', ') || 'aucune')}</summary>
          <p class="note">Ces classes ont les autorisations « ${esc(minuscule(courtPresence('presentMatin')))} » et « ${esc(minuscule(courtPresence('presentSoir')))} » et figurent en tête du cahier d’étude.</p>
          <div class="grille">${ORDRE_CLASSES.map(c => `<label class="note" style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" data-encadree="${esc(c)}" ${classesEncadrees().includes(c) ? 'checked' : ''} ${peutModifier('Vie_scolaire') ? '' : 'disabled'}> ${esc(courtClasse(c))}</label>`).join('')}</div></details></fieldset>
      <h2 class="section">Classes encadrées : autorisations de présence (${troisieme.length})</h2>
      <div class="conteneur-table"><table class="travail cahier"><thead>${tete(false)}</thead><tbody>${troisieme.map(e => ligne(e, false)).join('') || '<tr><td colspan="6" class="vide">Aucun élève.</td></tr>'}</tbody></table></div>
      <h2 class="section">Élèves non autorisés à sortir de l’établissement (${nonSortie.length})</h2>
      <p class="note">Élèves dont l’autorisation « sortie quand il n’a pas cours » est à Non : même liste que dans le récapitulatif des autorisations (les élèves des classes encadrées concernés y figurent aussi).</p>
      <div class="conteneur-table"><table class="travail cahier"><thead>${tete(true)}</thead><tbody>${nonSortie.map(e => ligne(e, true)).join('') || '<tr><td colspan="7" class="vide">Aucun élève.</td></tr>'}</tbody></table></div>`;
    const auts = e => AUTS_ETUDE.map(c => repAut(e[c], e, c) || '-');
    const larg = n => Object.fromEntries(cr.map((c, i) => [n + i, Math.max(11, Math.min(18, 150 / cr.length))]));
    const dateEtude = () => S.etudeDate ? new Date(S.etudeDate + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '____ / ____ / ________';
    pdf = { sousTitre: () => `Date : ${dateEtude()}`,
      sections: [
        { titre: `Classes encadrées : ${classesEncadrees().map(courtClasse).join(', ') || 'aucune'} (${troisieme.length})`, entetes: ['Élève', 'Régime', entetePresence('presentMatin', 'court'), entetePresence('presentSoir', 'court'), 'Sortie sans cours', ...cr],
          lignes: troisieme.map(e => [nomComplet(e), e[COL.regime] || '', ...auts(e), ...cr.map(() => '')]), largeurs: { 0: 48, 1: 26, 2: 15, 3: 15, 4: 15, ...larg(5) } },
        { titre: `Élèves non autorisés à sortir de l’établissement (${nonSortie.length})`, entetes: ['Élève', 'Classe', 'Régime', entetePresence('presentMatin', 'court'), entetePresence('presentSoir', 'court'), 'Sortie sans cours', ...cr],
          lignes: nonSortie.map(e => [nomComplet(e), courtClasse(e[COL.classe] || ''), e[COL.regime] || '', ...auts(e), ...cr.map(() => '')]), largeurs: { 0: 44, 1: 18, 2: 24, 3: 14, 4: 14, 5: 14, ...larg(6) },
          separer: sepClasse(nonSortie) }],
      csv: { entetes: ['Liste', 'Élève', 'Classe', 'Régime', entetePresence('presentMatin'), entetePresence('presentSoir'), 'Sortie sans cours', 'Tél. responsable 1'],
        lignes: [...troisieme.map(e => ['Classe encadrée', e]), ...nonSortie.map(e => ['Non autorisé à sortir', e])].map(([l, e]) => [l, nomComplet(e), courtClasse(e[COL.classe] || ''), e[COL.regime] || '', ...auts(e), telResp1(e)]) } };
  }
  $('#vue').innerHTML = `<div class="page" style="max-width:1300px">
    <button class="lien-bouton" id="c-retour" style="margin:0 0 10px">← Cahiers de vie scolaire</button>
    <h1>${esc(titre)}</h1><p class="intro">${esc(desc)} · ${L.length} élève${L.length > 1 ? 's' : ''}</p>
    <div class="outils"><input type="search" id="c-q" placeholder="Rechercher${internat ? ' (élève ou chambre)' : ''}…" value="${esc(S.cQ)}" aria-label="Rechercher">
      <select id="c-classe"><option value="">Toutes les classes</option>${classes.map(c => `<option value="${esc(c)}" ${c === S.cClasse ? 'selected' : ''}>${esc(courtClasse(c))}</option>`).join('')}</select>
      ${k === 'etude' ? '' : selTri(internat ? [['chambre', 'chambre'], ['nom', 'nom'], ['classe', 'classe']] : [['classe', 'classe'], ['nom', 'nom']])}
      ${internat ? '<button class="bouton second" id="c-plan">Voir le plan</button>' : ''}
      ${k === 'etude-soir' ? `<button class="bouton second" id="c-pdf-tous">${groupesEtudeSoir().length > 1 ? `PDF des ${groupesEtudeSoir().length} études` : 'PDF de l’étude'}</button>` : ''}
      <span style="flex:1"></span><button class="bouton second" id="c-csv">CSV</button><button class="bouton second" id="c-pdf">PDF</button></div>
    ${corps}</div>`;
  $('#c-retour').addEventListener('click', () => { S.cahier = null; S.cQ = ''; S.cClasse = ''; S.esConfSuppr = null; vueCahiers(); });
  rechercheVive('#c-q', x => { S.cQ = x; }, () => vueCahiers());
  $('#c-classe').addEventListener('input', ev => { S.cClasse = ev.target.value; vueCahiers(); });
  if ($('#c-tri')) $('#c-tri').addEventListener('input', ev => { S.cTri = ev.target.value; vueCahiers(); });
  $('#vue').querySelectorAll('[data-fiche-vie]').forEach(b => b.addEventListener('click', () => { ouvrirFiche(Number(b.dataset.ficheVie), 'vie'); }));
  $('#vue').querySelectorAll('[data-chambre]').forEach(i => i.addEventListener('change', async () => { const v = i.value.trim(), ici = vueNotee(() => S.cahier); await majVieScolaire(eleveParId(i.dataset.chambre), { Chambre: /^\d+$/.test(v) ? `CH ${Number(v)}` : v }); if (tri === 'chambre' && ici()) vueCahiers(); }));
  $('#vue').querySelectorAll('[data-remarque]').forEach(i => i.addEventListener('change', () => majVieScolaire(eleveParId(i.dataset.remarque), { Remarque: i.value.trim() })));
  const sous = `${desc} · ${L.length} élèves${S.cClasse ? ` · ${courtClasse(S.cClasse)}` : ''}`;
  $('#c-csv').addEventListener('click', () => telechargerCSV(titre, (pdf.csv || pdf).entetes, (pdf.csv || pdf).lignes));
  $('#c-pdf').addEventListener('click', () => exporterPDF({ modele: `cahier-${S.cahier}`, nom: titre, titre, sousTitre: `${sous} · ${typeof pdf.sousTitre === 'function' ? pdf.sousTitre() : pdf.sousTitre}`, sections: pdf.sections, paysage: pdf.paysage !== false, bordsNets: true, annotations: pdf.annotations || null }));
  $('#vue').querySelectorAll('[data-esonglet]').forEach(b => b.addEventListener('click', () => { S.esOnglet = Number(b.dataset.esonglet); S.esConfSuppr = null; vueCahiers(); }));
  // P29 : ajouter une salle (vide, on y range ensuite des classes) ou supprimer la salle affichée ; une salle qui contient des classes
  // demande un second clic, et ses classes rejoignent la première salle restante
  if ($('#es-salle-ajouter')) $('#es-salle-ajouter').addEventListener('click', () => { S.esConfSuppr = null; majSalles(G => { G.push([]); S.esOnglet = G.length - 1; }); });
  if ($('#es-salle-supprimer')) $('#es-salle-supprimer').addEventListener('click', () => { const i = S.esOnglet || 0, G0 = groupesEtudeSoir();
    if (G0.length < 2 || !G0[i]) return;
    if (G0[i][1].length && S.esConfSuppr !== i) { S.esConfSuppr = i; etat(`Supprimer la salle ${i + 1} : ses classes iront dans la salle ${i === 0 ? 2 : 1}. Clique à nouveau pour confirmer.`); return vueCahiers(); }
    S.esConfSuppr = null;
    majSalles(G => { if (G.length < 2 || !G[i]) return; const [retiree] = G.splice(i, 1); G[0] = [...new Set([...G[0], ...retiree])]; S.esOnglet = 0; }); });
  const majSalles = async fn => { await enregistrerParamVS(() => { const G = groupesEtudeSoir().map(x => [...x[1]]); fn(G, S.esOnglet || 0); S.etudeSoir = G; }); etat('Salles d’étude enregistrées'); vueCahiers(); };
  $('#vue').querySelectorAll('[data-es-retirer]').forEach(b => b.addEventListener('click', () => majSalles((G, i) => { G[i] = G[i].filter(c => c !== b.dataset.esRetirer); })));
  const selEs = $('#vue').querySelector('[data-es-ajouter]');
  if (selEs) selEs.addEventListener('change', () => { const c = selEs.value; if (c) majSalles((G, i) => { G.forEach((x, j) => { if (j !== i) G[j] = x.filter(y => y !== c); }); G[i].push(c); }); });
  if ($('#c-pdf-tous')) $('#c-pdf-tous').addEventListener('click', () => exporterPDF({ modele: 'cahier-etude-soir', nom: 'Étude du soir', titre: 'Étude du soir', sousTitre: pdf.sousTitre, sections: pdf.tous, bordsNets: true }));
  if ($('#etude-date')) {
    $('#etude-date').addEventListener('change', ev => { S.etudeDate = ev.target.value; });
    $('#etude-creneaux').addEventListener('change', async ev => { const c = ev.target.value.split(/[,;]/).map(x => x.trim()).filter(Boolean); S.etudeCreneaux = c; await enregistrerParamVS(() => { S.etudeCreneaux = c; }); vueCahiers(); });
    $('#vue').querySelectorAll('[data-encadree]').forEach(b => b.addEventListener('change', async () => {
      // la case cliquée seulement : une classe cochée ou décochée entre-temps par une autre personne garde son état
      const c = b.dataset.encadree, coche = b.checked;
      await enregistrerParamVS(() => { const L = new Set(classesEncadrees()); if (coche) L.add(c); else L.delete(c); S.classesEncadrees = [...L]; }); etat('Classes encadrées enregistrées'); vueCahiers(); }));
  }
  if (internat) $('#c-plan').addEventListener('click', () => { S.planCourant = planDuPublic({ filles: 'F', garcons: 'G', bts: 'bts' }[k]) || null; S.planTemp = null; S.cahier = null; aller('plans'); });
}

// ----- Week-ends (étudiants post-bac internes, ou le public réglé dans Tarifs) : présences cochées par les surveillants, facturées à la nuitée -----
const T_WE = 'Weekends_BTS';
const jourFr = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC' });
let _weEnLecture = 0;   // P86 : lectures de la table en cours (voir majWeekend)
let _weLectures = 0;    // P86 : avance au début et à la fin de chaque lecture (comme _vscoLectures)
const _ordreWe = ordreLectures();
// P89 : rend la table telle que Grist vient de la donner (ou null), pour majWeekend (état d'avant, comme chargerVieScolaire).
// P86 : chaque lecture construit sa copie à part et la pose en une fois, à son arrivée (comme chargerVieScolaire) : les lignes d'un élève ne se
// fusionnent qu'entre lignes d'une même lecture. Deux lectures qui se chevauchaient se fusionnaient l'une dans l'autre, et une nuit décochée
// entre les deux restait cochée en mémoire.
async function chargerWeekends() {
  const ordre = _ordreWe.depart(), copie = new Map(); _weEnLecture++; _weLectures++; let lue = null;
  try {
    const tables = await listerTables();
    if (tables.includes(T_WE)) {
      // Plusieurs lignes pour un même élève (créées hors du widget) : elles se fusionnent, sur la plus ancienne, au lieu de se remplacer ;
      // une nuit déjà intégrée aux pensions ne redevient donc jamais « à facturer » parce qu'une ligne vide a été ajoutée.
      lue = await grist.docApi.fetchTable(T_WE);
      enLignes(lue).sort((a, b) => a.id - b.id).forEach(r => {
        let n = [], i = []; try { n = JSON.parse(r.Nuits || '[]'); } catch (e) { /* ignoré */ } try { i = JSON.parse(r.Integre || '[]'); } catch (e) { /* ignoré */ }
        if (!Array.isArray(n)) n = []; if (!Array.isArray(i)) i = [];
        const d = String(r.Dossier), w = copie.get(d);
        if (w) { n.forEach(x => w.nuits.add(x)); i.forEach(x => w.integre.add(x)); w.annee = w.annee || r.Annee === 'Oui'; w.fusion = true; }   // fusion : plusieurs lignes (P86, voir majWeekend)
        else copie.set(d, { id: r.id, nuits: new Set(n), annee: r.Annee === 'Oui', integre: new Set(i) });
      });
    }
  } catch (e) { lue = null; copie.clear(); /* facultatif */ }
  finally { _weEnLecture--; _weLectures++; }
  if (!_ordreWe.arrivee(ordre)) return chargerWeekends();   // une lecture partie après celle-ci est déjà posée : celle-ci est refaite
  S.we = copie;
  return lue;
}
async function assurerTableWeekends() {
  if (!(await structureModifiable())) return;
  const tables = await listerTables();
  if (!tables.includes(T_WE)) await creerTableSuivie(T_WE, [colSaisie('Dossier'), colSaisie('Nuits'), colSaisie('Annee'), colSaisie('Integre'), colSaisie('Eleve')], { eleve: true });
}
const weDe = e => S.we.get(String(e[COL.dossier])) || { nuits: new Set(), annee: false, integre: new Set() };
// P86 : la table est relue juste avant d'écrire (les nuits cochées entre-temps par une autre personne sont gardées), mais plus après : la copie en
// mémoire reçoit ce qui vient d'être écrit et le numéro de ligne rendu par Grist. Seulement quand l'écriture a été seule à toucher la table entre
// sa lecture et son retour (même règle que majVieScolaire). Relue comme avant si l'élève a plusieurs lignes (elles se fusionnent à la lecture :
// ce qui est écrit sur l'une ne dit pas le résultat), si Grist ne rend pas de numéro de ligne, si la table n'a pas pu être lue, ou si une autre
// lecture était en cours au départ, a commencé ou a fini pendant l'écriture (deux cases cochées coup sur coup). Une écriture refusée laisse la
// copie telle qu'elle vient d'être relue. Lecture d'avant écriture restée sans réponse alors que la table existe : rien n'est écrit (comme
// majVieScolaire).
// P141 (alpha 0.73.12) : mis en file comme majVieScolaire (deux nuits cochées coup sur coup : la seconde lecture voit la première nuit écrite)
const majWeekend = (e, fn) => enFile(T_WE, () => majWeekendSeule(e, fn));
async function majWeekendSeule(e, fn) {
  try {
    await assurerTableWeekends(); const lue = await chargerWeekends();
    if (!lue) await arreterSansLecture(T_WE, 'la table des week-ends n’a pas pu être relue');
    const d = String(e[COL.dossier]), w = weDe(e), c = { nuits: new Set(w.nuits), annee: w.annee, integre: new Set(w.integre) }, we0 = S.we, ligne0 = S.we.get(d);
    const seule = !!lue && !_weEnLecture, n0 = _weLectures;
    fn(c);
    // La colonne Integre n'est envoyée que si elle change (elle est réservée à l'intendance)
    const champs = { Nuits: JSON.stringify([...c.nuits].sort()), Annee: c.annee ? 'Oui' : '' }, integre = JSON.stringify([...c.integre].sort());
    if (integre !== JSON.stringify([...w.integre].sort())) champs.Integre = integre;
    // P89 : la table lue à l'instant sert d'état d'avant pour « ↶ Annuler » (rien n'est attendu entre cette lecture et l'écriture)
    const r = await appliquerActions([w.id ? ['UpdateRecord', T_WE, w.id, champs] : ['AddRecord', T_WE, null, { Dossier: d, ...champs }]], lue ? { avant: { [T_WE]: lue } } : {});
    const id = w.id || ((r && r.retValues) || [])[0];
    const intacte = seule && _weLectures === n0 && S.we === we0 && S.we.get(d) === ligne0;   // aucune lecture ni autre saisie n'a touché la copie
    if (w.fusion || !intacte || !(Number(id) > 0)) await chargerWeekends();
    else S.we.set(d, { id, nuits: c.nuits, annee: c.annee, integre: c.integre });
  } catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); }
}
// Vendredis de l'année scolaire (un week-end = nuit du vendredi + nuit du samedi)
function vendredisAnnee() {
  const l = [], d = new Date(dmy(DATE_RENTREE)), fin = finAnneeScolaire();
  while (d.getUTCDay() !== 5) d.setUTCDate(d.getUTCDate() + 1);
  for (; d <= fin; d.setUTCDate(d.getUTCDate() + 7)) l.push(isoJ(d));
  return l;
}
// Nuits facturées du week-end qui commence le vendredi v (P75) : vendredi et samedi, ou celles réglées dans Tarifs (vendredi, samedi, dimanche)
const nuitsDuWE = v => reglagesWE().nuits.map(j => { const d = new Date(v + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + (j + 2) % 7); return isoJ(d); });
// Nuits « à l'année » : toutes les nuits facturées (vendredis et samedis, sauf autre réglage), pendant les trimestres (pas pendant les vacances)
// P97 (alpha 0.73.13) : trimestres lus par la page des week-ends, avec une valeur de secours. Si les tarifs ne sont pas lus, ou si leur liste de
// trimestres manque ou est vide (réglage incomplet ou abîmé), ce sont les trimestres de départ de tarifsNeutres (module 11) : T1 de la rentrée au
// 18 décembre, T2 du 4 janvier au 31 mars, T3 du 1er avril au 30 juin. trimestreDe et enTrimestre les prenaient déjà quand les tarifs manquaient.
function trimestresWE() { const T = S.tarifs && S.tarifs.trimestres; return Array.isArray(T) && T.length ? T : tarifsNeutres().trimestres; }
function enTrimestre(iso) { const d = new Date(iso + 'T00:00:00Z'); return trimestresWE().some(t => d >= dmy(t.debut) && d < dmy(t.fin)); }
// P83 : les nuits « à l'année » (toutes les nuits facturées de l'année scolaire, hors vacances) ne dépendent que des réglages : elles sont gardées
// tant que la rentrée, la fin d'année, les nuits facturées et les dates des trimestres sont les mêmes (clé comparée à chaque appel), au lieu de
// reconstruire la liste des vendredis pour chaque élève
let _nuitsAnnee = { cle: null, nuits: [] };
function nuitsAnneeWE() {
  const cle = JSON.stringify([DATE_RENTREE, (S.tarifs || {}).dateProlongation ?? null, nuitsWESures((S.tarifs || {}).weekendNuits), trimestresWE().map(t => [t.debut, t.fin])]);
  if (_nuitsAnnee.cle !== cle) _nuitsAnnee = { cle, nuits: vendredisAnnee().flatMap(v => nuitsDuWE(v)).filter(enTrimestre) };
  return _nuitsAnnee.nuits;
}
function nuitsEleve(e) {
  const w = weDe(e), s = new Set(w.nuits);
  if (w.annee) nuitsAnneeWE().forEach(n => s.add(n));   // toute l'année scolaire, hors vacances
  return [...s].sort();
}
// P83 : nuits d'un élève calculées une fois pour un affichage : total, passées non intégrées (n), à venir non intégrées (f)
const bilanNuits = (e, auj = isoJ(new Date())) => { const w = weDe(e), toutes = nuitsEleve(e), reste = toutes.filter(n => !w.integre.has(n));
  return { tot: toutes.length, n: reste.filter(n => n <= auj), f: reste.filter(n => n > auj) }; };
// Nuits non intégrées : passées seulement (par défaut), ou aussi celles à venir (estimation, intégration anticipée)
const nuitsNonIntegrees = (e, avecFutur = false) => { const w = weDe(e), auj = isoJ(new Date()); return nuitsEleve(e).filter(n => (avecFutur || n <= auj) && !w.integre.has(n)); };
// (les nuits à venir non intégrées : champ f de bilanNuits, P83)
const prixNuit = () => Number((S.tarifs || tarifsNeutres()).nuiteeWE) || 0;
const etudiantsWE = () => trierEleves(S.eleves.filter(e => regimeWE(e) && concerneWE(e)));
function trimestreDe(iso) { const d = new Date(iso + 'T00:00:00Z'), T = trimestresWE(); const i = T.findIndex(t => d >= dmy(t.debut) && d <= dmy(t.fin)); return i >= 0 ? T[i].nom : (T.find(t => d < dmy(t.debut)) || T[T.length - 1]).nom; }

// Intégration à la pension d'un trimestre (montant + dates), sans toucher aux trimestres verrouillés
async function integrerWeekends(eleves, trim, avecFutur = false) {
  try {
    await assurerTablesPension(); await assurerTablesSuivi(); await assurerTableWeekends();
    await Promise.all([chargerPension(), chargerWeekends()]);
    const actions = [], bloques = [];
    for (const e of eleves) {
      const d = String(e[COL.dossier]), nuits = nuitsNonIntegrees(e, avecFutur); if (!nuits.length) continue;
      if (fige(d, trim)) { bloques.push(`${maj(e[COL.nom])} ${e[COL.prenom] || ''}`); continue; }
      const ex = S.ajust.get(d), data = ex ? cloner(ex.d) : {}, o = (data[trim] ??= {});
      o.weekendNuits = [...new Set([...(o.weekendNuits || []), ...nuits])].sort();
      o.weekend = r2(o.weekendNuits.length * prixNuit());
      actions.push(ex ? ['UpdateRecord', T_AJU, ex.id, { Donnees: JSON.stringify(data) }] : ['AddRecord', T_AJU, null, { Dossier: d, Donnees: JSON.stringify(data) }]);
      const w = weDe(e), integre = JSON.stringify([...new Set([...w.integre, ...nuits])].sort());
      actions.push(w.id ? ['UpdateRecord', T_WE, w.id, { Integre: integre }] : ['AddRecord', T_WE, null, { Dossier: d, Nuits: '[]', Annee: '', Integre: integre }]);
      actions.push(ligneJournalEleve(e, { champ: `Pension ${trim} : nuitées de week-end`,
        colonne: '_weekend', avant: '', apres: `${nuits.length} nuit${nuits.length > 1 ? 's' : ''}, ${eur(nuits.length * prixNuit())} (${nuits.map(jourFr).join(', ')})`,
        origine: 'Vie scolaire : intégration des week-ends' }, d));
    }
    for (let i = 0; i < actions.length; i += 300) await appliquerActions(actions.slice(i, i + 300));
    await Promise.all([chargerPension(), chargerWeekends(), chargerSuivi(tablesSuiviDe(actions))]);   // P89 : du suivi, le journal n'est relu que s'il a changé (pas sans nuit à intégrer)
    etat(`Nuitées intégrées à la pension ${trim}${bloques.length ? ` (non intégrées, ${trim} verrouillé : ${bloques.join(', ')})` : ''}`);
    if (bloques.length) erreur(`Le lot ${trim} est verrouillé pour : ${bloques.join(', ')}. Choisis un autre trimestre.`);
  } catch (err) { erreur('Intégration impossible (droits insuffisants ?) : ' + err.message); }
}
async function annulerIntegrationWE(e, trim) {
  try {
    const d = String(e[COL.dossier]), ex = S.ajust.get(d); if (!ex || !ex.d[trim]) return;
    const data = cloner(ex.d), nuits = data[trim].weekendNuits || []; delete data[trim].weekend; delete data[trim].weekendNuits;
    const w = weDe(e), integre = [...w.integre].filter(n => !nuits.includes(n));
    await appliquerActions([['UpdateRecord', T_AJU, ex.id, { Donnees: JSON.stringify(data) }], ...(w.id ? [['UpdateRecord', T_WE, w.id, { Integre: JSON.stringify(integre) }]] : []),
      ligneJournalEleve(e, { champ: `Pension ${trim} : nuitées de week-end`, colonne: '_weekend',
        avant: `${nuits.length} nuits intégrées`, apres: 'Intégration annulée', origine: 'Pension : annulation' }, d)]);
    await Promise.all([chargerPension(), chargerWeekends(), chargerSuivi()]); etat('Intégration annulée'); vuePension();   // le journal est touché : les quatre tables de suivi sont relues, comme avant P89
  } catch (err) { erreur('Annulation impossible : ' + err.message); }
}

function vueWeekends() {
  const V = vendredisAnnee(), auj = isoJ(new Date());
  if (!S.weSemaine || !V.includes(S.weSemaine)) S.weSemaine = [...V].reverse().find(v => v <= auj) || V[0];
  const iv = V.indexOf(S.weSemaine), ven = S.weSemaine, NU = nuitsDuWE(ven), noms = nomsNuitsWE(), prix = prixNuit();
  const Maj = t => t.charAt(0).toUpperCase() + t.slice(1), etu = motEleveWE(), duNoms = noms.map(n => `du ${n}`);
  // P83 : la liste des élèves concernés et les nuits de chacun sont calculées une fois pour cet affichage
  const E = etudiantsWE(), NE = new Map(E.map(e => [e, bilanNuits(e, auj)]));
  const L = E.filter(e => !S.weClasse || e[COL.classe] === S.weClasse);
  const futur = !!S.weFutur;
  const aIntegrer = E.map(e => ({ e, n: NE.get(e).n, f: NE.get(e).f })).filter(x => x.n.length || x.f.length);
  const estimAnnee = E.reduce((s, e) => s + NE.get(e).tot, 0) * prixNuit();
  const classes = [...new Set(E.map(e => e[COL.classe]))].sort(triClasses);
  const tri = trimestresWE(), trimDefaut = S.weTrim || trimestreDe(auj);
  const coche = (e, n) => { const w = weDe(e); return w.nuits.has(n) || (w.annee && enTrimestre(n)); };
  const vac = !enTrimestre(NU[0]);
  $('#vue').innerHTML = `<div class="page" style="max-width:1200px">
    <button class="lien-bouton" id="c-retour" style="margin:0 0 10px">← Cahiers de vie scolaire</button>
    <h1>Présences du week-end (${esc(publicWE())})</h1>
    <p class="intro">Coche les nuits où chaque ${etu} reste à l’internat. ${NU.length > 1 ? `Seules les nuits ${esc(listeEt(duNoms))} sont facturées` : `Seule la nuit ${esc(duNoms[0])} est facturée`}, ${eur(prix)} la nuit${NU.length > 1 ? ` (${eur(NU.length * prix)} le week-end complet)` : ''}. Cocher ne modifie pas la pension : le montant s’intègre ensuite avec le bouton prévu.</p>
    <div class="chiffres"><div class="chiffre"><b>${eur(estimAnnee)}</b><span>estimation des week-ends sur l’année (nuits passées et prévues)</span></div>
      <div class="chiffre"><b>${eur(aIntegrer.reduce((t, x) => t + x.n.length, 0) * prix)}</b><span>nuits passées non intégrées</span></div>
      <div class="chiffre"><b>${eur(aIntegrer.reduce((t, x) => t + x.f.length, 0) * prix)}</b><span>nuits à venir (prévues)</span></div></div>
    ${aIntegrer.length && !peutModifier('Intendance') ? `<section class="graphe" style="margin-bottom:16px"><h2>Nuitées en attente d’intégration par l’intendance (${aIntegrer.length} ${etu}${aIntegrer.length > 1 ? 's' : ''})</h2>
      <p class="note" style="margin-top:0">Tu saisis les présences ; l’intégration aux pensions est faite par l’intendance.</p>
      <div class="conteneur-table" style="max-height:260px"><table class="travail"><thead><tr><th>${Maj(etu)}</th><th>Classe</th><th class="montant">Passées</th><th class="montant">À venir</th></tr></thead>
      <tbody>${aIntegrer.map(x => `<tr><td class="s">${esc(maj(x.e[COL.nom]))} ${esc(x.e[COL.prenom] || '')}</td><td class="s">${esc(courtClasse(x.e[COL.classe] || ''))}</td><td class="montant">${x.n.length}</td><td class="montant">${x.f.length}</td></tr>`).join('')}</tbody></table></div></section>` : ''}
    ${aIntegrer.length && peutModifier('Intendance') ? `<section class="graphe" style="margin-bottom:16px;border-color:var(--ocre)">
      <div class="actions" style="margin-bottom:8px"><h2 style="margin:0">À intégrer aux pensions</h2><span style="flex:1"></span>
        <label class="note" style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" id="we-futur" ${futur ? 'checked' : ''}>Inclure les nuits à venir</label>
        <label class="note" style="margin:0;display:flex;gap:6px;align-items:center">Pension du <select id="we-trim">${tri.map(t => `<option ${t.nom === trimDefaut ? 'selected' : ''}>${esc(t.nom)}</option>`).join('')}</select></label>
        <button class="bouton" id="we-tout">Tout intégrer</button></div>
      <div class="conteneur-table" style="max-height:300px"><table class="travail"><thead><tr><th>${Maj(etu)}</th><th>Classe</th><th class="montant">Passées</th><th class="montant">À venir</th><th class="montant">${futur ? 'Montant à intégrer' : 'Montant (passées)'}</th><th>Dates</th><th></th></tr></thead>
      <tbody>${aIntegrer.map(x => { const nb = x.n.length + (futur ? x.f.length : 0);
        return `<tr><td class="s">${esc(maj(x.e[COL.nom]))} ${esc(x.e[COL.prenom] || '')}${weDe(x.e).annee ? ' <span class="mini">à l’année</span>' : ''}</td><td class="s">${esc(courtClasse(x.e[COL.classe] || ''))}</td>
        <td class="montant">${x.n.length}</td><td class="montant">${x.f.length}</td><td class="montant fort">${nb ? eur(nb * prix) : '–'}</td>
        <td class="s" style="white-space:normal;font-size:12px">${esc(x.n.map(jourFr).join(', '))}${x.f.length ? `<span class="note" style="font-style:italic">${x.n.length ? ' · ' : ''}à venir : ${esc(x.f.length > 8 ? `${x.f.slice(0, 8).map(jourFr).join(', ')}… (+${x.f.length - 8})` : x.f.map(jourFr).join(', '))}</span>` : ''}</td>
        <td>${nb ? `<button class="bouton second petit" data-we-integrer="${idSur(x.e.id)}">Intégrer</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>
      <p class="note">Les nuits à venir sont comptées dans l’estimation annuelle des pensions. Elles ne sont intégrées à un trimestre que si tu coches « Inclure les nuits à venir ».</p></section>`
      : aIntegrer.length ? '' : '<p class="note">Toutes les nuitées cochées sont intégrées aux pensions.</p>'}
    <div class="actions" style="margin:6px 0 10px">
      <button class="bouton second" id="we-prec" ${iv > 0 ? '' : 'disabled'}>← Week-end précédent</button>
      <select id="we-semaine">${V.map(v => `<option value="${v}" ${v === ven ? 'selected' : ''}>Week-end du ${(n => `${jourFr(n[0])}${n.length > 1 ? ` au ${jourFr(n[n.length - 1])}` : ''}${enTrimestre(n[0]) ? '' : ' (vacances)'}`)(nuitsDuWE(v))}</option>`).join('')}</select>
      <button class="bouton second" id="we-suiv" ${iv < V.length - 1 ? '' : 'disabled'}>Week-end suivant →</button>
      <select id="we-classe"><option value="">Toutes les classes</option>${classes.map(c => `<option value="${esc(c)}" ${c === S.weClasse ? 'selected' : ''}>${esc(courtClasse(c))}</option>`).join('')}</select>
      <span style="flex:1"></span><span class="note" style="margin:0">Ce week-end : ${NU.map((n, i) => `${L.filter(e => coche(e, n)).length} le ${noms[i]}`).join(', ')}</span></div>
    ${vac ? `<p class="motifs-cas">Ce week-end tombe pendant les vacances : les ${etu}s « à l’année » n’y sont pas comptés automatiquement.</p>` : ''}
    <div class="conteneur-table plein"><table class="travail cahier"><thead><tr><th>${Maj(etu)}</th><th>Classe</th><th>Chambre</th><th>Reste à l’année</th>
      ${NU.map((n, i) => `<th class="t">${Maj(noms[i])} ${esc(jourFr(n).slice(4))}</th>`).join('')}<th class="montant">Nuits de l’année</th><th class="montant">Non intégré (dont à venir)</th></tr></thead>
    <tbody>${L.map(e => { const w = weDe(e), b = NE.get(e), tot = b.tot, ni = b.n.length + b.f.length;
      const caseN = n => { const auto = w.annee && enTrimestre(n) && !w.nuits.has(n), integ = w.integre.has(n);
        return `<td class="t" style="text-align:center"><input type="checkbox" data-we-nuit="${idSur(e.id)}" data-nuit="${n}" ${coche(e, n) ? 'checked' : ''} ${auto || integ ? 'disabled' : ''} title="${integ ? 'Déjà intégré à la pension' : auto ? 'Compté automatiquement (reste à l’année)' : ''}">${integ ? ' <span class="note">intégré</span>' : ''}</td>`; };
      return `<tr><td class="s"><button class="lien-eleve" data-fiche-vie="${idSur(e.id)}"><strong>${esc(maj(e[COL.nom]))}</strong>&nbsp;${esc(e[COL.prenom] || '')}</button></td>
        <td class="s">${esc(courtClasse(e[COL.classe] || ''))}</td><td class="s">${esc(vsco(e).Chambre || '')}</td>
        <td class="t" style="text-align:center"><input type="checkbox" data-we-annee="${idSur(e.id)}" ${w.annee ? 'checked' : ''}></td>${NU.map(caseN).join('')}
        <td class="montant">${tot}</td><td class="montant ${ni ? 'fort' : ''}">${ni ? eur(ni * prix) : '–'}${b.f.length ? `<div class="note" style="margin:0">dont ${eur(b.f.length * prix)} à venir</div>` : ''}</td></tr>`; }).join('') || `<tr><td colspan="${6 + NU.length}" class="vide">${tagWE() === 'BTS' ? 'Aucun étudiant de BTS interne.' : tagWE() ? 'Aucun étudiant post-bac interne.' : 'Aucun élève concerné (public réglé dans Tarifs).'}</td></tr>`}</tbody></table></div>
    <div class="actions" style="margin-top:10px"><span style="flex:1"></span><button class="bouton second" id="we-pdf">PDF de la feuille du week-end</button></div>
  </div>`;
  $('#c-retour').addEventListener('click', () => { S.cahier = null; S.esConfSuppr = null; vueCahiers(); });
  $('#we-semaine').addEventListener('input', ev => { S.weSemaine = ev.target.value; vueWeekends(); });
  $('#we-prec').addEventListener('click', () => { S.weSemaine = V[iv - 1]; vueWeekends(); });
  $('#we-suiv').addEventListener('click', () => { S.weSemaine = V[iv + 1]; vueWeekends(); });
  $('#we-classe').addEventListener('input', ev => { S.weClasse = ev.target.value; vueWeekends(); });
  $('#vue').querySelectorAll('[data-fiche-vie]').forEach(b => b.addEventListener('click', () => { ouvrirFiche(Number(b.dataset.ficheVie), 'vie'); }));
  $('#vue').querySelectorAll('[data-we-nuit]').forEach(cb => cb.addEventListener('change', async () => {
    const n = cb.dataset.nuit, ici = vueNotee(() => S.cahier); await majWeekend(eleveParId(cb.dataset.weNuit), c => { if (cb.checked) c.nuits.add(n); else c.nuits.delete(n); }); if (ici()) vueWeekends();
  }));
  $('#vue').querySelectorAll('[data-we-annee]').forEach(cb => cb.addEventListener('change', async () => { const ici = vueNotee(() => S.cahier); await majWeekend(eleveParId(cb.dataset.weAnnee), c => { c.annee = cb.checked; }); if (ici()) vueWeekends(); }));
  if ($('#we-trim')) {
    $('#we-trim').addEventListener('input', ev => { S.weTrim = ev.target.value; });
    $('#we-futur').addEventListener('change', ev => { S.weFutur = ev.target.checked; vueWeekends(); });
    $('#we-tout').addEventListener('click', async () => { await integrerWeekends(aIntegrer.map(x => x.e), $('#we-trim').value, futur); vueWeekends(); });
    $('#vue').querySelectorAll('[data-we-integrer]').forEach(b => b.addEventListener('click', async () => { await integrerWeekends([eleveParId(b.dataset.weIntegrer)], $('#we-trim').value, futur); vueWeekends(); }));
  }
  $('#we-pdf').addEventListener('click', () => exporterPDF({ modele: 'weekend', nom: `Week-end ${ven}`, titre: `Présences du week-end du ${jourFr(NU[0])}${NU.length > 1 ? ` au ${jourFr(NU[NU.length - 1])}` : ''}`, paysage: false, bordsNets: true,
    sousTitre: `${tagWE() ? `${Maj(publicWE())} internes` : 'Élèves concernés'} · ${eur(prix)} la nuit · cases pré-cochées : présences déjà enregistrées`,
    sections: [{ entetes: [Maj(etu), 'Classe', 'Chambre', 'À l’année', ...noms.map(Maj)], lignes: L.map(e => [`${maj(e[COL.nom])} ${e[COL.prenom] || ''}`, courtClasse(e[COL.classe] || ''), vsco(e).Chambre || '', weDe(e).annee ? 'Oui' : '', ...NU.map(n => (coche(e, n) ? 'X' : ''))]),
      largeurs: NU.length === 2 ? { 0: 62, 1: 26, 2: 24, 3: 20, 4: 25, 5: 25 } : { 0: 62, 1: 26, 2: 24, 3: 20 }, separer: i => (L[i] || {})[COL.classe] || '' }] }));
}

// ----- Plans d'internat temporaires (locations, accueil d'invités) : copies indépendantes du plan original -----
const T_PTMP = 'Plans_temporaires';
async function chargerPlansTemp() {
  S.plansTemp = [];
  try {
    const tables = await listerTables();
    if (tables.includes(T_PTMP)) S.plansTemp = enLignes(await grist.docApi.fetchTable(T_PTMP)).map(r => { let d = {}; try { d = JSON.parse(r.Donnees || '{}'); } catch (e) { /* ignoré */ } return planTempSur(d, r.id); })
      .sort((a, b) => String(b.dateIso || '').localeCompare(String(a.dateIso || '')));
  } catch (e) { /* facultatif */ }
}
// Plan temporaire relu de Grist : l'identifiant est celui de la ligne (une clé « id » du JSON ne le remplace pas),
// le nombre d'invités est borné, le plan et les placements sont ramenés à la forme attendue
function planTempSur(d, id) {
  const p = { ...(estDicoJSON(d) ? d : {}), id };
  p.invites = Math.min(300, Math.max(0, Number(p.invites) || 0));
  p.plan = normaliserPlan(estDicoJSON(p.plan) ? p.plan : {}, p.base);
  p.placements = Object.fromEntries(Object.entries(estDicoJSON(p.placements) ? p.placements : {}).map(([k, l]) =>
    [k, (Array.isArray(l) ? l : []).filter(estDicoJSON).map(it => (it.t === 'i' ? { t: 'i', n: Number(it.n) || 0 } : { t: 'e', d: String(it.d ?? '') }))]));
  return p;
}
async function enregistrerPlanTemp(p) {
  const tables = await listerTables();
  if (!tables.includes(T_PTMP) && await structureModifiable()) await appliquerActions([['AddTable', T_PTMP, [colSaisie('Titre'), colSaisie('Date'), colSaisie('Base'), colSaisie('Donnees')]]]);
  const { id, ...donnees } = p, champs = { Titre: p.titre, Date: p.dateIso, Base: p.base, Donnees: JSON.stringify(donnees) };
  const r = await appliquerActions([id ? ['UpdateRecord', T_PTMP, id, champs] : ['AddRecord', T_PTMP, null, champs]]);
  await chargerPlansTemp();
  return id || r.retValues[0];
}
const nomInvite = i => `Invité ${i}`;
function nouveauPlanTemp(base, avecEleves) {
  const plan = normaliserPlan(cloner(S.plans[base]), base), placements = {};
  if (avecEleves) elevesPlan(base).forEach(e => { const k = cleCh(e); if (k) (placements[k] ??= []).push({ t: 'e', d: String(e[COL.dossier]) }); });
  return { titre: `${plan.titre} (copie)`, dateIso: isoJ(new Date()), base, organisme: '', invites: 0, plan, placements };
}
function vuePlanTemp() {
  const p = S.planTemp; if (!p) return vuePlans();   // P97 (alpha 0.73.13) : sans plan temporaire ouvert, la liste des plans (et non plus les cahiers)
  normaliserPlan(p.plan, p.base);
  const chambres = chambresPlan(p.plan);
  const cleEl = it => it.t === 'e' ? `e:${it.d}` : `i:${it.n}`;
  const places = new Set(Object.values(p.placements).flat().map(cleEl));
  const libelle = it => { if (it.t === 'i') return { nom: nomInvite(it.n), sous: p.organisme || 'invité' }; const e = eleveDossier(it.d); return e ? { nom: `${maj(e[COL.nom])} ${e[COL.prenom] || ''}`, sous: courtClasse(e[COL.classe] || '') } : { nom: 'Élève inconnu', sous: '' }; };
  const disponibles = [...elevesPlan(p.base).filter(e => !places.has(`e:${e[COL.dossier]}`)).map(e => ({ t: 'e', d: String(e[COL.dossier]) })),
    ...Array.from({ length: Math.min(300, Number(p.invites) || 0) }, (_, i) => ({ t: 'i', n: i + 1 })).filter(it => !places.has(cleEl(it)))];
  const lits = chambres.reduce((s, c) => s + (Number(c.lits) || 0), 0), occ = Object.values(p.placements).reduce((s, l) => s + l.length, 0);
  const nbInv = Object.values(p.placements).flat().filter(it => it.t === 'i').length;
  const cellule = c => {
    if (c.t !== 'chambre') return `<div class="case-plan ${esc(c.t)}"><span class="icone">${esc(iconeCase(c))}</span><span>${esc(libCase(c))}</span></div>`;
    const k = cleChambre(c.nom), l = p.placements[k] || [], plein = l.length >= c.lits;
    return `<div class="case-plan chambre ${l.length > c.lits ? 'trop' : plein ? 'pleine' : ''}"><div class="tete-ch"><strong>${esc(c.nom)}</strong><span>${l.length}/${litsSurs(c.lits)} lits</span></div>
      <ul>${l.map((it, j) => { const L2 = libelle(it); return `<li class="${it.t === 'i' ? 'invite' : ''}"><span style="font-weight:600;font-size:12px">${esc(L2.nom)}</span><span class="cl">${esc(L2.sous)}</span>
        <button class="retirer" data-pt-retirer="${esc(k)}.${j}" aria-label="Retirer">✕</button></li>`; }).join('')}</ul>
      ${!plein && disponibles.length ? `<select data-pt-placer="${esc(k)}"><option value="">+ Ajouter…</option>
        ${disponibles.some(it => it.t === 'i') ? `<optgroup label="Invités">${disponibles.filter(it => it.t === 'i').map(it => `<option value="${esc(cleEl(it))}">${esc(nomInvite(it.n))}</option>`).join('')}</optgroup>` : ''}
        <optgroup label="Élèves">${disponibles.filter(it => it.t === 'e').map(it => { const L2 = libelle(it); return `<option value="${esc(cleEl(it))}">${esc(L2.nom)} (${esc(L2.sous)})</option>`; }).join('')}</optgroup></select>` : ''}</div>`;
  };
  $('#vue').innerHTML = `<div class="page" style="max-width:none">
    <button class="lien-bouton" id="c-retour" style="margin:0 0 10px">← Plans d’internat</button>
    <div class="actions" style="margin-bottom:6px"><h1 style="margin:0">Plan temporaire : ${esc(p.titre)}</h1>
      <span class="note" style="margin:0">${lits} lits · ${occ} occupés (dont ${nbInv} invité${nbInv > 1 ? 's' : ''}) · ${lits - occ} libres</span><span style="flex:1"></span>
      <button class="bouton second" id="pt-pdf">PDF du plan</button>
      <button class="bouton danger" id="pt-supprimer">${S.ptConfSuppr ? 'Confirmer la suppression' : 'Supprimer ce plan'}</button></div>
    <p class="aide">Copie indépendante du plan « ${esc(S.plans[p.base]?.titre || p.base)} » : les changements ici ne modifient ni le plan original, ni les cahiers d’internat. Chaque modification est enregistrée aussitôt.</p>
    <fieldset><legend>Informations</legend><div class="grille">
      <label class="champ"><div class="lbl">Titre</div><input type="text" data-pt="titre" value="${esc(p.titre)}" style="width:100%"></label>
      <label class="champ"><div class="lbl">Date</div><input type="date" data-pt="dateIso" value="${esc(p.dateIso || '')}"></label>
      <label class="champ"><div class="lbl">Organisme / entreprise accueillie</div><input type="text" data-pt="organisme" value="${esc(p.organisme || '')}" style="width:100%"></label>
      <label class="champ"><div class="lbl">Nombre d’invités</div><input type="number" min="0" max="300" data-pt="invites" value="${Number(p.invites) || 0}" style="width:90px"></label>
    </div><div class="actions" style="margin-top:10px"><button class="bouton second petit" id="pt-vider-eleves">Retirer tous les élèves du plan</button>
      <button class="bouton second petit" id="pt-placer-invites">Placer automatiquement les invités dans les lits libres</button></div></fieldset>
    ${p.plan.rangees.map(rg => `<div class="plan" style="--n:${Math.max(1, rg.length)}">${rg.map(cellule).join('')}</div>`).join('')}
    ${disponibles.filter(it => it.t === 'i').length ? `<p class="motifs-cas" style="margin-top:10px">${disponibles.filter(it => it.t === 'i').length} invité(s) à placer.</p>` : ''}
  </div>`;
  const sauver = async (msg) => { try { const id = await enregistrerPlanTemp(p); p.id = id; S.planTemp = S.plansTemp.find(x => x.id === id) || p; etat(msg || 'Plan temporaire enregistré'); vuePlanTemp(); } catch (err) { erreur('Enregistrement impossible : ' + err.message); } };
  $('#c-retour').addEventListener('click', () => { S.planTemp = null; vuePlans(); });
  $('#vue').querySelectorAll('[data-pt]').forEach(i => i.addEventListener('change', () => {
    const k = i.dataset.pt; p[k] = k === 'invites' ? Math.min(300, Math.max(0, Math.round(nombre(i.value)) || 0)) : i.value.trim();
    if (k === 'invites') Object.keys(p.placements).forEach(c => { p.placements[c] = p.placements[c].filter(it => it.t !== 'i' || it.n <= p.invites); });
    sauver();
  }));
  $('#vue').querySelectorAll('[data-pt-placer]').forEach(sl => sl.addEventListener('change', () => {
    if (!sl.value) return; const [t, v] = sl.value.split(':'); (p.placements[sl.dataset.ptPlacer] ??= []).push(t === 'e' ? { t: 'e', d: v } : { t: 'i', n: Number(v) }); sauver();
  }));
  $('#vue').querySelectorAll('[data-pt-retirer]').forEach(b => b.addEventListener('click', () => { const [k, j] = b.dataset.ptRetirer.split('.'); p.placements[k].splice(Number(j), 1); sauver(); }));
  $('#pt-vider-eleves').addEventListener('click', () => { Object.keys(p.placements).forEach(k => { p.placements[k] = p.placements[k].filter(it => it.t === 'i'); }); sauver('Élèves retirés du plan temporaire'); });
  $('#pt-placer-invites').addEventListener('click', () => {
    const libres = disponibles.filter(it => it.t === 'i');
    chambres.forEach(c => { const k = cleChambre(c.nom), l = (p.placements[k] ??= []); while (l.length < c.lits && libres.length) l.push(libres.shift()); });
    sauver(libres.length ? `${libres.length} invité(s) sans lit : plan complet` : 'Invités placés');
  });
  $('#pt-supprimer').addEventListener('click', async () => {
    if (!S.ptConfSuppr) { S.ptConfSuppr = true; return vuePlanTemp(); }
    S.ptConfSuppr = false;
    try { if (p.id) await appliquerActions([['RemoveRecord', T_PTMP, p.id]]); await chargerPlansTemp(); S.planTemp = null; etat('Plan temporaire supprimé'); vuePlans(); }
    catch (err) { erreur('Suppression impossible : ' + err.message); }
  });
  $('#pt-pdf').addEventListener('click', () => {
    const occupants = new Map(chambres.map(c => [cleChambre(c.nom), (p.placements[cleChambre(c.nom)] || []).map(it => { const L2 = libelle(it); return { [COL.nom]: L2.nom, [COL.prenom]: '', [COL.classe]: L2.sous }; })]));
    const dateFr = p.dateIso ? new Date(p.dateIso + 'T12:00:00').toLocaleDateString('fr-FR') : '';
    pdfPlan({ ...p.plan, titre: `${p.titre}${dateFr ? ` · ${dateFr}` : ''}` }, occupants, `${lits} lits · ${occ} occupés dont ${nbInv} invités${p.organisme ? ` (${p.organisme})` : ''}`);
  });
}

