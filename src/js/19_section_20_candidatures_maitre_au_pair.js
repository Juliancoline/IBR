// =====================================================================
// 20. Candidatures (maître au pair, instances) et infirmerie
// =====================================================================
const T_CAND = 'Candidatures', T_INF = 'Infirmerie_carnet', T_SANTE = 'Infirmerie_sante';
// Mises à jour de l'infirmier : rangées dans une table réservée à l'infirmerie (et non dans Corrections_DM, lisible par tous)
const santeMaj = e => (S.santeMaj && S.santeMaj.get(String(e[COL.dossier]))) || {};
const reperesSurs = l => (Array.isArray(l) ? l.filter(r => typeof r === 'string' || typeof r === 'number').map(String).filter(Boolean) : []);
const COL_SANTE = { antecedents: 'antecedents_medicaux_ou_chirurgicaux_de_l_eleve', allergies: 'allergie_s_de_l_eleve', traitementOui: 'votre_enfant_prend_t_il_un_traitement',
  traitement: 'indiquez_le_traitement_de_votre_enfant', vaccins: 'copie_du_carnet_de_vaccinations_avec_le_nom_de_l_apprenant' };
const COL_MAP = { candidat: 'souhaitez_vous_deposer_une_candidature_pour_le_poste_de_maitre_au_pair', lettre: 'lettre_de_motivation_pour_le_poste_de_maitre_au_pair' };
// Candidature aux instances : une colonne par responsable (1, 2, 3) dans le dossier Démarche Numérique
const COL_INSTANCES = n => n === 1 ? 'souhaitez_vous_portez_une_candidature_aux_differentes_instances_de_l_etablissement' : `souhaitez_vous_portez_une_candidature_aux_differentes_instances_de_l_etablissement_${n - 1}`;
// Valeurs de départ des instances : [clé, nom, motif reconnu dans la réponse des familles, sièges, description (après le nombre de représentants), mots du motif]
const INSTANCES = [['ca', 'Conseil d’administration', /administration/i, 2, 'Délibère 3 fois par an sur les affaires de l’établissement (budget, sécurité, règlement intérieur, projet d’établissement, emplois…). Instance de décision.', ['administration']],
  ['ci', 'Conseil intérieur', /int[ée]rieur/i, 3, 'Examine l’organisation pédagogique et éducative (règlement intérieur, sécurité, hygiène, discipline, projets, voyages, cadre de vie). Rôle consultatif, 2 réunions par an.', ['intérieur']],
  ['cc', 'Conseil de classe', /classe/i, 2, 'Se réunit 2 à 3 fois par an ; examine la vie de la classe et la scolarité de chaque élève.', ['classe']]];
// P68 : sièges, description et mots reconnus se règlent sur la page des candidatures (enregistrés dans Modeles_documents, clé « _elections », table
// lisible par tous et modifiable par le secrétariat). Réglage absent, vide ou mal formé : la valeur de départ de l'instance.
const CLE_ELECTIONS = '_elections';
const siegesLib = (n, parClasse) => `${n} siège${n > 1 ? 's' : ''}${parClasse ? ' par classe' : ''}`;
const descriptionInstance = (k, n, suite) => `${n} représentant${n > 1 ? 's' : ''}${k === 'cc' ? ' des parents par classe' : ` élu${n > 1 ? 's' : ''} des parents`}. ${suite}`;
function instancesElections() {
  const d = modeleBrut(CLE_ELECTIONS), R = estDicoJSON(d.instances) ? d.instances : {};
  return INSTANCES.map(([k, nom, motif, sieges, suite, motsDefaut]) => { const r = estDicoJSON(R[k]) ? R[k] : {};
    const n = Number.isInteger(r.sieges) && r.sieges >= 1 && r.sieges <= 99 ? r.sieges : sieges;
    const mots = Array.isArray(r.mots) ? [...new Set(r.mots.filter(x => typeof x === 'string' && sansAccents(x).trim()).map(x => x.trim().slice(0, 60)))].slice(0, 12) : [];
    const cles = mots.map(x => sansAccents(x));
    // mots de départ : le motif d'origine, tel quel ; mots réglés : l'un d'eux figure dans la réponse (sans tenir compte des accents ni des majuscules)
    const test = mots.length ? v => { const t = sansAccents(v); return cles.some(m => t.includes(m)); } : v => motif.test(v);
    return { k, nom, sieges: n, description: typeof r.description === 'string' && r.description.trim() ? r.description.trim().slice(0, 600) : descriptionInstance(k, n, suite), mots: mots.length ? mots : motsDefaut, test,
      propre: { sieges: n !== sieges, mots: mots.length > 0, description: typeof r.description === 'string' && !!r.description.trim() } }; });
}

// Donnees d'une ligne d'Infirmerie_sante : JSON modifiable hors du widget, ramené à la forme attendue (sinon vide)
const santeLue = r => { let d = {}; try { d = JSON.parse(r.Donnees || '{}'); } catch (e) { /* ignoré */ } if (!estDicoJSON(d)) d = {}; if ('reperes' in d) d.reperes = reperesSurs(d.reperes); return d; };
// P78 : les candidatures (table Candidatures) et l'infirmerie (carnet de bord, fiches santé) se lisent séparément. La page des maîtres au pair
// n'a besoin que des premières (chargerCandidaturesSeules) ; les pages Élèves, Statistiques, Infirmerie, Dossier scolaire et Examens citent les
// deux lectures dans PAGE_CHARGE (module 21). chargerCandidatures lit toujours les trois tables, dans le même ordre qu'avant : le widget
// ne l'appelle plus, elle est gardée pour les essais du banc.
async function chargerCandidaturesSeules() {
  S.cand = new Map();
  try {
    const tables = await listerTables();
    if (tables.includes(T_CAND)) enLignes(await grist.docApi.fetchTable(T_CAND)).forEach(r => S.cand.set(`${r.Type}|${r.Dossier}|${r.Resp || ''}`, r));
  } catch (e) { /* non autorisé */ }
}
async function chargerInfirmerie() {
  S.carnet = [];
  try {
    const tables = await listerTables();
    if (tables.includes(T_INF)) S.carnet = enLignes(await grist.docApi.fetchTable(T_INF)).sort((a, b) => (b.Le || 0) - (a.Le || 0) || b.id - a.id);
  } catch (e) { /* non autorisé */ }
  S.santeMaj = new Map(); S.santeLignes = new Map();
  try {
    const tables = await listerTables();
    if (tables.includes(T_SANTE)) enLignes(await grist.docApi.fetchTable(T_SANTE)).forEach(r => { S.santeMaj.set(String(r.Dossier), santeLue(r)); S.santeLignes.set(String(r.Dossier), r.id); });
  } catch (e) { /* non autorisé */ }
}
async function chargerCandidatures() { S.carnet = []; await chargerCandidaturesSeules(); await chargerInfirmerie(); }
async function assurerTablesCandInf() {
  if (!(await structureModifiable())) return;
  const tables = await listerTables();
  if (!tables.includes(T_CAND)) {
    await appliquerActions([['AddTable', T_CAND, [col('Type'), col('Dossier'), col('Resp'), col('Statut'), col('Commentaire'), col('Modifie_le', 'DateTime:Europe/Paris'), col('Modifie_par'), col('Eleve')]]]);
    for (const d of [['ModifyColumn', T_CAND, 'Modifie_le', { formula: 'NOW()', recalcWhen: 2 }], ['ModifyColumn', T_CAND, 'Modifie_par', { formula: FORMULE_AUTEUR, recalcWhen: 2 }]]) { try { await appliquerActions([d]); } catch (e) { /* ignoré */ } }
    await colonneEleveCalculee(T_CAND);
  }
  if (!tables.includes(T_SANTE)) {
    await appliquerActions([['AddTable', T_SANTE, [col('Dossier'), col('Donnees'), col('Modifie_le', 'DateTime:Europe/Paris'), col('Modifie_par'), col('Eleve')]]]);
    for (const d of [['ModifyColumn', T_SANTE, 'Modifie_le', { formula: 'NOW()', recalcWhen: 2 }], ['ModifyColumn', T_SANTE, 'Modifie_par', { formula: FORMULE_AUTEUR, recalcWhen: 2 }]]) { try { await appliquerActions([d]); } catch (e) { /* ignoré */ } }
    await colonneEleveCalculee(T_SANTE);
  }
  if (!tables.includes(T_INF)) {
    await appliquerActions([['AddTable', T_INF, [col('Dossier'), col('Texte'), col('Particulier'), col('Le', 'DateTime:Europe/Paris'), col('Auteur'), col('Eleve')]]]);
    for (const d of [['ModifyColumn', T_INF, 'Le', { formula: 'NOW()', recalcWhen: 0 }], ['ModifyColumn', T_INF, 'Auteur', { formula: FORMULE_AUTEUR, recalcWhen: 0 }]]) { try { await appliquerActions([d]); } catch (e) { /* ignoré */ } }
    await colonneEleveCalculee(T_INF);
  }
}
async function majCandidature(type, e, resp, champs) {
  await assurerTablesCandInf();
  const k = `${type}|${e[COL.dossier]}|${resp || ''}`, ex = S.cand.get(k);
  return [ex ? ['UpdateRecord', T_CAND, ex.id, champs] : ['AddRecord', T_CAND, null, { Type: type, Dossier: String(e[COL.dossier]), Resp: String(resp || ''), ...champs }]];
}

// ----- Candidatures maître au pair (vie scolaire) -----
// Lettre de motivation : texte saisi, ou pièce jointe (nom de fichier ou adresse de téléchargement) dont le widget ne montre que l'existence (constat 58)
const lettreMAP = e => { const t = String(e[COL_MAP.lettre] ?? '').trim();
  return /^https?:\/\//i.test(t) || (EXT_FICHIER.test(t) && !/\n/.test(t) && t.length <= 300) ? 'Pièce déposée (lettre jointe au dossier ' + SERVICE_INSCRIPTION + ')' : t; };
function vueMap() {
  const L = trierEleves(S.eleves.filter(e => e[P.statut] !== NON_VENU && bool(e[COL_MAP.candidat]) === true));
  const statut = e => (S.cand.get(`MAP|${e[COL.dossier]}|`) || {}).Statut || '';
  const filtre = S.mapFiltre || 'tous', F = L.filter(e => filtre === 'tous' || (filtre === 'attente' ? !statut(e) : statut(e) === filtre));
  const nb = s => L.filter(e => (s === 'attente' ? !statut(e) : statut(e) === s)).length;
  $('#vue').innerHTML = `<div class="page" style="max-width:1100px">
    <h1>Candidatures maître au pair</h1>
    <p class="intro">Étudiants ayant demandé le poste de maître au pair dans leur dossier d’inscription. « Recruté » passe automatiquement le régime en « Maître au pair » à la date d’effet choisie (tracé dans Modifications et compté dans les pensions).</p>
    <div class="statuts">${[['tous', `Toutes (${L.length})`], ['attente', `À traiter (${nb('attente')})`], ['Recruté', `Recrutés (${nb('Recruté')})`], ['Sans suite', `Classées sans suite (${nb('Sans suite')})`]].map(([k, l]) =>
      `<button data-mapf="${k}" aria-selected="${filtre === k}">${l}</button>`).join('')}</div>
    <div class="actions" style="margin:8px 0"><label class="note" style="margin:0;display:flex;gap:6px;align-items:center">Date d’effet du recrutement <input type="date" id="map-effet" value="${esc(S.mapEffet || isoJ(dmy(DATE_RENTREE)))}"></label>
      <span style="flex:1"></span><button class="bouton second" id="map-pdf">PDF des candidatures</button></div>
    ${F.map(e => { const st = statut(e), lettre = lettreMAP(e);
      return `<section class="carte-cand ${st === 'Recruté' ? 'ok' : st === 'Sans suite' ? 'non' : ''}">
        <header><div><strong>${esc(maj(e[COL.nom]))} ${esc(e[COL.prenom] || '')}</strong> <span class="note">${esc(courtClasse(e[COL.classe] || ''))} · ${esc(e[COL.regime] || '')} · ${age(e[COL.naissance]) ?? '?'} ans</span></div>
          <div class="actions-anomalie">${st ? `<span class="statut-pastille ${st === 'Recruté' ? 'corrige' : ''}">${esc(st)}</span><button data-map-rouvrir="${idSur(e.id)}">Rouvrir</button>`
            : `<button class="principal" data-map-recruter="${idSur(e.id)}">Recruté</button><button data-map-sans-suite="${idSur(e.id)}">Classé sans suite</button>`}
            <button data-fiche-map="${idSur(e.id)}">Fiche</button></div></header>
        <div class="lettre-motivation">${lettre ? esc(lettre).replace(/\n/g, '<br>') : '<span class="note">Pas de lettre de motivation saisie.</span>'}</div>
        <div class="note">${e[COL.tel] ? `Tél. ${esc(e[COL.tel])}` : ''}${e[COL.email] ? ` · ${esc(e[COL.email])}` : ''}</div></section>`; }).join('') || '<p class="vide">Aucune candidature.</p>'}
  </div>`;
  $('#vue').querySelectorAll('[data-mapf]').forEach(b => b.addEventListener('click', () => { S.mapFiltre = b.dataset.mapf; vueMap(); }));
  $('#map-effet').addEventListener('change', ev => { S.mapEffet = ev.target.value; });
  const eleve = id => S.eleves.find(x => x.id === Number(id));
  // P78 : une décision n'écrit que dans Candidatures et le suivi : le carnet de l'infirmerie et les fiches santé ne sont pas relus
  // P89 : du suivi, le journal n'est relu que si ces actions l'ont touché (un recrutement) ; décisions, corrections et élèves hors démarche toujours
  const appliquer = async (actions, msg) => { try { await appliquerActions(actions); await Promise.all([chargerCandidaturesSeules(), chargerSuivi(tablesSuiviDe(actions))]); recalculer(); etat(msg); vueMap(); } catch (err) { erreur('Action impossible (droits insuffisants ?) : ' + err.message); } };
  $('#vue').querySelectorAll('[data-map-recruter]').forEach(b => b.addEventListener('click', async () => {
    const e = eleve(b.dataset.mapRecruter), eff = $('#map-effet').value ? new Date($('#map-effet').value + 'T12:00:00').toLocaleDateString('fr-FR') : '';
    try {
      await assurerTablesSuivi();
      const actions = [...await majCandidature('MAP', e, '', { Statut: 'Recruté' }),
        ...(estCategorie(e, 'map') ? [] : actionsModif(e, [{ col: COL.regime, champ: 'Régime', valeur: regimeMAP(), effet: eff }], 'Vie scolaire : recrutement maître au pair'))];
      await appliquer(actions, `${e[COL.prenom] || ''} ${maj(e[COL.nom])} recruté(e) : régime passé en maître au pair`);
    } catch (err) { erreur('Action impossible (droits insuffisants ?) : ' + err.message); }
  }));
  $('#vue').querySelectorAll('[data-map-sans-suite]').forEach(b => b.addEventListener('click', async () => appliquer(await majCandidature('MAP', eleve(b.dataset.mapSansSuite), '', { Statut: 'Sans suite' }), 'Candidature classée sans suite')));
  $('#vue').querySelectorAll('[data-map-rouvrir]').forEach(b => b.addEventListener('click', async () => appliquer(await majCandidature('MAP', eleve(b.dataset.mapRouvrir), '', { Statut: '' }),
    'Candidature rouverte (le régime n’est pas modifié : corrige-le dans la fiche si besoin)')));
  $('#vue').querySelectorAll('[data-fiche-map]').forEach(b => b.addEventListener('click', () => ouvrirFiche(Number(b.dataset.ficheMap))));
  $('#map-pdf').addEventListener('click', () => exporterPDF({ modele: 'candidatures-map', nom: 'Candidatures maitre au pair', titre: 'Candidatures maître au pair', paysage: false, sousTitre: `${F.length} candidature(s)`,
    sections: [{ entetes: ['Étudiant', 'Classe', 'Régime', 'Statut', 'Lettre de motivation'], lignes: F.map(e => [`${maj(e[COL.nom])} ${e[COL.prenom] || ''}`, courtClasse(e[COL.classe] || ''), e[COL.regime] || '', statut(e) || 'À traiter', lettreMAP(e)]),
      largeurs: { 0: 34, 1: 20, 2: 22, 3: 20 } }] }));
}

// ----- Candidatures des parents aux instances (secrétariat) -----
function candidaturesParents() {
  const L = [], INST = instancesElections();
  S.eleves.filter(e => e[P.statut] !== NON_VENU).forEach(e => [1, 2, 3].forEach(n => {
    const v = String(e[COL_INSTANCES(n)] || '').trim(); if (!v) return;
    const r = RESP(n), inst = INST.filter(i => i.test(v)).map(i => i.k);
    if (!inst.length) return;
    L.push({ e, n, inst, parent: `${civResp(e[r.civilite])} ${maj(e[r.nom])} ${e[r.prenom] || ''}`.trim(), lien: e[r.lien] || `Responsable ${n}`,
      adresse: (adresseLignes(e[r.adresse]) || adresseLignes(e[COL.adresse])).replace(/\n/g, ', '), tel: e[r.tel] || '', email: e[r.email] || '' });
  }));
  return L.sort((a, b) => triClasses(a.e[COL.classe], b.e[COL.classe]) || a.parent.localeCompare(b.parent, 'fr'));
}
// Le réglage des instances (P68) change le classement des candidatures des parents : il relève du secrétariat ou de l'administration, pas du seul
// droit Discipline (qui peut pourtant écrire dans Modeles_documents, où le réglage est rangé)
const peutReglerInstances = () => peutModifier('Secretariat') || peutModifier('Administration');
function vueElections() {
  // P68 : les réglages des instances sont rangés avec les modèles de documents ; ils sont lus ici s'ils ne le sont pas encore
  if (!S.modeles && !S._elModelesDemandes) { S._elModelesDemandes = true; chargerUneFois(chargerModeles).catch(() => {}).then(() => { if (S.modeles && S.modeles.has(CLE_ELECTIONS) && S.page === 'elections') vueElections(); }); }
  const INST = instancesElections(), peutRegler = peutReglerInstances();
  const L = candidaturesParents(), onglet = S.elOnglet || 'ca', I = INST.find(i => i.k === onglet) || null;
  const F = onglet === 'tous' ? L : L.filter(c => c.inst.includes(onglet));
  const parClasse = onglet === 'cc';
  const groupes = parClasse ? [...new Set(F.map(c => c.e[COL.classe]))].sort(triClasses).map(cl => [cl, F.filter(c => c.e[COL.classe] === cl)]) : [['', F]];
  const ligne = c => `<tr><td class="s"><strong>${esc(c.parent)}</strong><div class="note" style="margin:0">${esc(c.lien)}</div></td>
    <td class="s"><button class="lien-eleve" data-fiche-el="${idSur(c.e.id)}">${esc(maj(c.e[COL.nom]))} ${esc(c.e[COL.prenom] || '')}</button><div class="note" style="margin:0">${esc(courtClasse(c.e[COL.classe] || ''))}</div></td>
    <td class="s" style="white-space:normal">${esc(c.adresse)}</td><td class="s">${esc(c.tel)}${c.email ? `<div class="note" style="margin:0">${esc(c.email)}</div>` : ''}</td>
    <td class="s" style="white-space:normal">${c.inst.map(k => esc(INST.find(i => i.k === k).nom)).join(', ')}</td></tr>`;
  $('#vue').innerHTML = `<div class="page" style="max-width:1200px">
    <h1>Candidatures des parents aux instances</h1>
    <p class="intro">Sont électeurs et éligibles les parents et les personnes qui ont la garde légale d’un ou plusieurs élèves ; ils disposent d’un suffrage par parent. Candidatures reprises des dossiers d’inscription.</p>
    <div class="lots">${INST.map(({ k, nom: l, sieges }) => { const n = L.filter(c => c.inst.includes(k)).length;
      return `<button class="lot periode" data-elo="${k}" aria-pressed="${onglet === k}"><strong>${esc(l)}</strong><b>${n}</b><span>candidat${n > 1 ? 's' : ''} · ${siegesLib(sieges, k === 'cc')}</span></button>`; }).join('')}
      <button class="lot periode" data-elo="tous" aria-pressed="${onglet === 'tous'}"><strong>Toutes les candidatures</strong><b>${L.length}</b><span>parents candidats</span></button></div>
    ${I ? `<p class="note">${esc(I.description)}</p>` : ''}
    ${peutRegler ? `<details id="el-reglages" ${S.elReglages ? 'open' : ''} style="margin:6px 0"><summary class="note" style="margin:0;cursor:pointer">Régler les instances (sièges, description, mots reconnus)</summary>
      <div class="conteneur-table" style="margin-top:8px"><table class="travail sans-tri"><thead><tr><th>Instance</th><th>Sièges</th><th>Mots reconnus dans la réponse des familles (séparés par une virgule)</th><th>Description</th></tr></thead>
      <tbody>${INST.map(i => `<tr><td class="s"><strong>${esc(i.nom)}</strong></td>
        <td><input type="text" inputmode="numeric" data-el-sieges="${i.k}" value="${i.sieges}" aria-label="Sièges, ${esc(i.nom)}" style="width:50px"></td>
        <td><input type="text" data-el-mots="${i.k}" value="${esc(i.mots.join(', '))}" aria-label="Mots reconnus, ${esc(i.nom)}" style="width:100%;min-width:180px"></td>
        <td style="min-width:320px"><textarea data-el-desc="${i.k}" rows="2" aria-label="Description, ${esc(i.nom)}" style="width:100%;font:inherit;padding:6px;border:1px solid var(--trait);border-radius:6px">${esc(i.description)}</textarea></td></tr>`).join('')}</tbody></table></div>
      <p class="note">Une candidature est rangée dans une instance quand la réponse de la famille contient l’un de ses mots (accents et majuscules sans effet). Une description laissée telle quelle suit le nombre de sièges.</p>
      <div class="actions"><button class="bouton" id="el-enregistrer">Enregistrer les instances</button>${S.modeles && S.modeles.has(CLE_ELECTIONS) ? '<button class="bouton second" id="el-origine">Revenir aux valeurs d’origine</button>' : ''}</div></details>` : ''}
    <div class="actions" style="margin:6px 0 10px"><span style="flex:1"></span><button class="bouton second" id="el-csv">CSV</button><button class="bouton second" id="el-pdf">PDF</button></div>
    ${groupes.map(([cl, l]) => `${parClasse ? `<h2 class="section">${esc(courtClasse(cl))} <span class="note" style="font-weight:400">(${l.length} candidat${l.length > 1 ? 's' : ''} pour ${siegesLib(I.sieges)})</span></h2>` : ''}
      <div class="conteneur-table"><table class="travail"><thead><tr><th>Parent</th><th>Élève</th><th>Adresse</th><th>Coordonnées</th><th>Instances</th></tr></thead><tbody>${l.map(ligne).join('') || '<tr><td colspan="5" class="vide">Aucune candidature.</td></tr>'}</tbody></table></div>`).join('')}
  </div>`;
  $('#vue').querySelectorAll('[data-elo]').forEach(b => b.addEventListener('click', () => { S.elOnglet = b.dataset.elo; vueElections(); }));
  $('#vue').querySelectorAll('[data-fiche-el]').forEach(b => b.addEventListener('click', () => { ouvrirFiche(Number(b.dataset.ficheEl), 'familles'); }));
  // P68 : enregistrement des instances ; seul ce qui diffère des valeurs de départ est gardé, pour que le reste continue de les suivre
  if ($('#el-reglages')) {
    $('#el-reglages').addEventListener('toggle', ev => { S.elReglages = ev.target.open; });
    const sauver = async (instances, msg) => { try { if (!peutReglerInstances()) return;
      if (Object.keys(instances).length) await enregistrerModele(CLE_ELECTIONS, { instances }, 'Instances (candidatures des parents)'); else await supprimerModele(CLE_ELECTIONS);
      etat(msg); vueElections(); } catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); } };
    $('#el-enregistrer').addEventListener('click', () => { const instances = {};
      for (const i of INST) { const [, , , siegesD, suite, motsD] = INSTANCES.find(x => x[0] === i.k), r = {};
        const champS = $(`[data-el-sieges="${i.k}"]`), n = Number(champS.value.trim());
        if (!/^\d{1,2}$/.test(champS.value.trim()) || n < 1) { champS.focus(); return erreur(`${i.nom} : le nombre de sièges est un nombre entier, de 1 à 99.`); }
        if (n !== siegesD) r.sieges = n;
        const mots = [...new Set($(`[data-el-mots="${i.k}"]`).value.split(/[,;\n]/).map(x => x.trim()).filter(x => sansAccents(x).trim()))];
        if (!mots.length) { $(`[data-el-mots="${i.k}"]`).focus(); return erreur(`${i.nom} : indique au moins un mot à reconnaître dans la réponse des familles.`); }
        if (JSON.stringify(mots.map(x => sansAccents(x))) !== JSON.stringify(motsD.map(x => sansAccents(x)))) r.mots = mots;
        const desc = $(`[data-el-desc="${i.k}"]`).value.trim();
        if (desc && desc !== descriptionInstance(i.k, i.sieges, suite) && desc !== descriptionInstance(i.k, n, suite)) r.description = desc;
        if (Object.keys(r).length) instances[i.k] = r; }
      erreur(''); sauver(instances, 'Instances enregistrées'); });
    if ($('#el-origine')) $('#el-origine').addEventListener('click', ev => { const b = ev.currentTarget;
      if (!b.dataset.conf) { b.dataset.conf = '1'; b.textContent = 'Confirmer : valeurs d’origine'; b.classList.add('danger'); return; }
      sauver({}, 'Instances : valeurs d’origine'); });
  }
  const titre = onglet === 'tous' ? 'Candidatures des parents aux instances' : `Candidatures : ${I.nom}`;
  const lignes = F.map(c => [c.parent, c.lien, `${maj(c.e[COL.nom])} ${c.e[COL.prenom] || ''}`, courtClasse(c.e[COL.classe] || ''), c.adresse, c.tel, c.email, c.inst.map(k => INST.find(i => i.k === k).nom).join(', ')]);
  $('#el-csv').addEventListener('click', () => telechargerCSV(titre, ['Parent', 'Lien', 'Élève', 'Classe', 'Adresse', 'Téléphone', 'Email', 'Instances'], lignes));
  $('#el-pdf').addEventListener('click', () => exporterPDF({ modele: 'candidatures-parents', nom: titre, titre, sousTitre: `${F.length} candidature(s)${I ? ` · ${I.nom} : ${siegesLib(I.sieges, onglet === 'cc')}` : ''}`,
    sections: [{ entetes: ['Parent', 'Lien', 'Élève', 'Classe', 'Adresse', 'Téléphone', 'Email', 'Instances'], lignes, separer: parClasse ? i => (F[i] || { e: {} }).e[COL.classe] || '' : null }] }));
}

// ----- Infirmerie (profil CPE) -----
// Un texte comme « non », « aucun », « RAS » n'est pas une information médicale
const vraiTexte = v => { const t = String(v ?? '').trim(); return !!t && !/^(non|no|aucun|aucune|aucuns|aucunes|n[ée]ant|rien|r\.?a\.?s\.?|-+|\/|0|na|n\/a|pas d.*|sans|nan|none)\.?$/i.test(t); };
const sante = (e, mm) => { const m = e._sansMaj ? {} : (mm || santeMaj(e)), dsT = bool(e[COL_SANTE.traitementOui]) === true || vraiTexte(e[COL_SANTE.traitement]) ? (String(e[COL_SANTE.traitement] || '').trim() || 'Oui (non précisé)') : '';
  return { antecedents: 'antecedents' in m ? m.antecedents : vraiTexte(e[COL_SANTE.antecedents]) ? String(e[COL_SANTE.antecedents]).trim() : '',
  allergies: 'allergies' in m ? m.allergies : vraiTexte(e[COL_SANTE.allergies]) ? String(e[COL_SANTE.allergies]).trim() : '',
  traitement: 'traitement' in m ? m.traitement : dsT, reperes: reperesSurs(m.reperes),
  ...Object.fromEntries(['pai', 'pps', 'pap'].map(k => [k, !voitBesoins() ? null : k in m ? !!m[k] : !infoPresente(k) ? null : bool(e[COL[k]]) === true])), vaccins: vraiTexte(e[COL_SANTE.vaccins]) }; };
// PAI, PPS, PAP : famille protégée « besoins » (alpha 0.73.3) ; null pour un profil qui ne la lit pas, affiché « non communiqué » et jamais « Non »
const ouiNonDispositif = v => (v === null ? NON_COMMUNIQUE : v ? 'Oui' : 'Non');
const santeDe = (e, mm) => sante(e, mm);   // même fonction : vueInfirmerie garde sous le nom « sante » ses fiches déjà calculées (P83)
// alpha 0.73 (lot 3) : la ligne de l'élève est relue juste avant d'écrire et fn s'applique à cette version (fn ne touche que ce qui a changé :
// fusion rubrique par rubrique, la saisie d'une autre personne sur une autre rubrique est gardée ; une ligne créée entre-temps est reprise au
// lieu d'être doublée). verifier(donnéesRelues) peut arrêter l'écriture en renvoyant un message. Renvoie vrai si l'écriture a eu lieu.
// P89 : « table » est la table telle que Grist vient de la donner ; majSante la transmet comme état d'avant (opts.avant, module 21)
async function relireSante(d) {
  if (!(await listerTables()).includes(T_SANTE)) return { id: null, data: {}, table: null };
  const table = await grist.docApi.fetchTable(T_SANTE), L = enLignes(table).filter(r => String(r.Dossier) === d), r = L[L.length - 1];   // même choix que chargerInfirmerie : la dernière lue
  return r ? { id: r.id, data: santeLue(r), table } : { id: null, data: {}, table };
}
async function majSante(e, fn, verifier) {
  try {
    await assurerTablesCandInf();
    const d = String(e[COL.dossier]), frais = await relireSante(d);
    const refus = verifier ? verifier(frais.data) : ''; if (refus) { erreur(refus); return false; }
    const data = cloner(frais.data); fn(data);
    // P89 : la table lue à l'instant par relireSante sert d'état d'avant pour « ↶ Annuler » (rien n'est attendu entre cette lecture et l'écriture)
    await appliquerActions([frais.id ? ['UpdateRecord', T_SANTE, frais.id, { Donnees: JSON.stringify(data) }] : ['AddRecord', T_SANTE, null, { Dossier: d, Donnees: JSON.stringify(data) }]], frais.table ? { avant: { [T_SANTE]: frais.table } } : {});
    await chargerInfirmerie(); erreur(''); etat('Fiche santé mise à jour'); return true;   // P78 : seules les tables de l'infirmerie sont relues
  } catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); return false; }
}
// Repères santé personnalisés (ex. asthme, épilepsie) : pastilles avec ajout et retrait
function reperesHTML(e, peut) {
  const l = reperesSurs(santeMaj(e).reperes);
  return `<div class="reperes">${l.map(r => `<span class="mini violet">${esc(r)}${peut ? `<button data-rep-suppr="${idSur(e.id)}" data-rep="${esc(r)}" title="Retirer">✕</button>` : ''}</span>`).join(' ')}
    ${peut ? `<input type="text" data-rep-ajout="${idSur(e.id)}" placeholder="+ repère" list="liste-reperes" style="width:110px;font-size:12px;padding:2px 6px">` : (l.length ? '' : '<span class="note">–</span>')}</div>`;
}
// Suggestions de repères : ceux déjà employés pour d'autres élèves (P38 : la même liste dans « Listes par classe » et dans la fiche santé,
// pour qu'un même repère ne finisse pas écrit de plusieurs façons)
const listeReperesHTML = () => `<datalist id="liste-reperes">${[...new Set([...(S.santeMaj || new Map()).values()].flatMap(d => reperesSurs((d || {}).reperes)))].sort((a, b) => a.localeCompare(b, 'fr')).map(r => `<option value="${esc(r)}">`).join('')}</datalist>`;
function brancherReperes(scope, apres) {
  const eleve = id => S.eleves.find(x => x.id === Number(id));
  $('#vue').querySelectorAll('[data-rep-ajout]').forEach(i => i.addEventListener('change', async () => { const v = i.value.trim(); if (!v) return;
    await majSante(eleve(i.dataset.repAjout), d => { d.reperes = [...new Set([...(d.reperes || []), v])]; }); apres(); }));
  $('#vue').querySelectorAll('[data-rep-suppr]').forEach(b => b.addEventListener('click', async () => {
    await majSante(eleve(b.dataset.repSuppr), d => { d.reperes = (d.reperes || []).filter(x => x !== b.dataset.rep); }); apres(); }));   // par son texte : le rang change si quelqu'un d'autre en a retiré un
}
// P83 : les notes du carnet sont rangées par élève une fois par lecture (chargerInfirmerie remplace S.carnet), au lieu de parcourir tout le
// carnet pour chaque élève ; l'ordre du carnet (la plus récente d'abord) est gardé. Le rangement est attaché au carnet lu (WeakMap) : il
// disparaît avec lui, aucune note n'est gardée après une relecture ou un changement de profil.
const SANS_NOTE = [], _carnetPar = new WeakMap();
function carnetParDossier() {
  const C = S.carnet || SANS_NOTE; let I = _carnetPar.get(C);
  if (!I || I.n !== C.length) {
    const par = new Map();
    C.forEach(n => { const d = String(n.Dossier); if (!par.has(d)) par.set(d, []); par.get(d).push(n); });
    _carnetPar.set(C, I = { n: C.length, par });
  }
  return I.par;
}
const notesDe = e => [...(carnetParDossier().get(String(e[COL.dossier])) || [])];
const suiviParticulier = e => (carnetParDossier().get(String(e[COL.dossier])) || []).some(n => n.Particulier === 'Oui');

function vueInfirmerie() {
  if (S.infFiche) return ficheSante();
  if (!S.eleves.length) { $('#vue').innerHTML = '<div class="page"><h1>Infirmerie</h1><div class="import-zone" style="border-style:solid;background:#fdecea"><span><strong>Aucun élève n’est lisible avec ton profil.</strong> L’infirmerie a besoin des droits « Élèves » (Lecture) et « Données médicales » (Lecture) en plus de « Infirmerie ». À régler dans Administration, Profils et droits.</span></div></div>'; return; }
  const onglet = ['antecedents', 'allergies', 'traitement', 'particulier', 'listes', 'stats', 'carnet'].includes(S.infOnglet) ? S.infOnglet : 'antecedents', ins = trierEleves(S.eleves.filter(estInscrit));
  const classes = [...new Set(ins.map(e => e[COL.classe]).filter(Boolean))].sort(triClasses), regimes = [...new Set(ins.map(e => e[COL.regime]).filter(Boolean))].sort();
  const base = ins.filter(e => (!S.infClasse || e[COL.classe] === S.infClasse) && (!S.infRegime || e[COL.regime] === S.infRegime));
  const aTransferer = S.eleves.filter(e => amenagementsSante(e).length);
  // P83 : la fiche santé de chaque élève est calculée une fois pour cet affichage (compteurs des onglets, lignes, marques, PDF, statistiques)
  const fiches = new Map(), sante = e => { let s = fiches.get(e); if (!s) fiches.set(e, s = santeDe(e)); return s; };
  const VUES = [['antecedents', 'Antécédents', e => sante(e).antecedents], ['allergies', 'Allergies', e => sante(e).allergies], ['traitement', 'Traitements', e => sante(e).traitement],
    ['particulier', 'Suivi particulier', e => suiviParticulier(e)], ['listes', 'Listes par classe', () => true],
    ['stats', 'Statistiques', () => true], ['carnet', 'Carnet de bord', () => true]];
  const marques = e => { const s = sante(e); return [s.antecedents && 'ATCD', s.allergies && 'ALLERGIE', s.traitement && 'TRAITEMENT', s.pai && 'PAI', s.pps && 'PPS', suiviParticulier(e) && 'SUIVI', ...s.reperes].filter(Boolean)
    .map(m => `<span class="mini ${m === 'SUIVI' || m === 'PAI' ? 'rouge' : ''}">${esc(m)}</span>`).join(' '); };   // les repères sont une saisie libre
  const lienE = e => `<button class="lien-eleve" data-sante="${idSur(e.id)}"><strong>${esc(maj(e[COL.nom]))}</strong>&nbsp;${esc(e[COL.prenom] || '')}</button>`;
  let corps = '', pdf = null;
  if (['antecedents', 'allergies', 'traitement'].includes(onglet)) {
    const champ = onglet, L = base.filter(e => sante(e)[champ]);
    corps = `<div class="conteneur-table plein"><table class="travail"><thead><tr><th>Élève</th><th>Classe</th><th>Régime</th><th>${esc(VUES.find(v => v[0] === onglet)[1])}</th><th>Repères</th></tr></thead>
      <tbody>${L.map(e => `<tr><td class="s">${lienE(e)}</td><td class="s">${esc(courtClasse(e[COL.classe] || ''))}</td><td class="s">${esc(e[COL.regime] || '')}</td>
        <td class="s" style="white-space:normal;max-width:480px">${esc(sante(e)[champ])}</td><td class="s">${marques(e)}</td></tr>`).join('') || '<tr><td colspan="5" class="vide">Aucun élève.</td></tr>'}</tbody></table></div>`;
    pdf = { entetes: ['Élève', 'Classe', 'Régime', VUES.find(v => v[0] === onglet)[1]], lignes: L.map(e => [`${maj(e[COL.nom])} ${e[COL.prenom] || ''}`, courtClasse(e[COL.classe] || ''), e[COL.regime] || '', sante(e)[champ]]), separer: i => (L[i] || {})[COL.classe] || '' };
  } else if (onglet === 'particulier') {
    const L = base.filter(suiviParticulier);
    corps = `<div class="conteneur-table plein"><table class="travail"><thead><tr><th>Élève</th><th>Classe</th><th>Dernière note marquée « particulier »</th><th>Repères</th></tr></thead>
      <tbody>${L.map(e => { const n = notesDe(e).find(x => x.Particulier === 'Oui'); return `<tr><td class="s">${lienE(e)}</td><td class="s">${esc(courtClasse(e[COL.classe] || ''))}</td>
        <td class="s" style="white-space:normal;max-width:520px">${esc(n ? n.Texte : '')}<div class="note" style="margin:0">${esc(n ? `${dateHeure(n.Le)} · ${n.Auteur || ''}` : '')}</div></td><td class="s">${marques(e)}</td></tr>`; }).join('') || '<tr><td colspan="4" class="vide">Aucun élève en suivi particulier.</td></tr>'}</tbody></table></div>`;
  } else if (onglet === 'listes') {
    // Documents de santé : pièces du dossier scolaire rangées à l'infirmerie (alpha 0.63), en raccourci
    const peut = peutModifier('Infirmerie'), PI = piecesService('infirmerie'), manques = new Map(),
      manque = e => { let m = manques.get(e); if (!m) manques.set(e, m = PI.filter(p => { const st = etatPiece(e, p); return st.statut !== 'nc' && !pieceRecue(st); })); return m; };   // P83 : une fois par élève
    const groupes = classes.filter(c => !S.infClasse || c === S.infClasse).map(c => [c, base.filter(e => e[COL.classe] === c && (!S.infManquantes || manque(e).length))]).filter(g => g[1].length);
    const nbManq = base.filter(e => manque(e).length).length;
    const auto = e => { const s = sante(e); return [s.antecedents && 'ATCD', s.allergies && 'ALLERGIE', s.traitement && 'TRAITEMENT', s.pai && 'PAI', s.pps && 'PPS', suiviParticulier(e) && 'SUIVI'].filter(Boolean)
      .map(m => `<span class="mini ${m === 'SUIVI' || m === 'PAI' ? 'rouge' : ''}">${m}</span>`).join(' '); };
    corps = `<div class="actions" style="margin-bottom:6px"><label class="note" style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" id="inf-manquantes" ${S.infManquantes ? 'checked' : ''}>
        Afficher seulement les dossiers de santé incomplets (${nbManq})</label></div>
      ${listeReperesHTML()}
      ${groupes.map(([c, l]) => `<h2 class="section">${esc(courtClasse(c))} <span class="note" style="font-weight:400">${l.length} élèves</span></h2>
      <div class="conteneur-table"><table class="travail liste-sante"><thead><tr><th>Élève</th><th>Régime</th><th>Âge</th><th>Repères santé</th><th>Documents (dossier scolaire)</th><th>Note rapide</th><th>Notes</th></tr></thead><tbody>${l.map(e => `<tr>
        <td class="s">${lienE(e)}</td><td class="s">${esc(e[COL.regime] || '')}</td><td class="s">${age(e[COL.naissance]) ?? ''}</td>
        <td class="s" style="white-space:normal;min-width:180px">${auto(e)} ${reperesHTML(e, peut)}</td>
        <td class="s">${bandeDossier(e, 'infirmerie') || '<span class="note">–</span>'}</td>
        <td class="s">${peut ? `<div class="note-rapide"><input type="text" data-note-rapide="${idSur(e.id)}" placeholder="Écrire une note…"><label title="La note signale un suivi particulier"><input type="checkbox" data-note-part="${idSur(e.id)}">Suivi particulier</label><button class="bouton second petit" data-note-ok="${idSur(e.id)}">Ajouter la note</button></div>` : ''}</td>
        <td class="s">${notesDe(e).length || ''}</td></tr>`).join('')}</tbody></table></div>`).join('') || '<p class="vide">Aucun élève.</p>'}`;
    const flat = groupes.flatMap(([, l]) => l);
    pdf = { entetes: ['Élève', 'Classe', 'Régime', 'Âge', 'Antécédents', 'Allergies', 'Traitement', 'Repères', 'Documents manquants'], lignes: flat.map(e => { const s = sante(e);
      return [`${maj(e[COL.nom])} ${e[COL.prenom] || ''}`, courtClasse(e[COL.classe] || ''), e[COL.regime] || '', age(e[COL.naissance]) ?? '', s.antecedents, s.allergies, s.traitement,
        [s.pai && 'PAI', s.pps && 'PPS', ...s.reperes].filter(Boolean).join(', '), manque(e).map(p => p.court || p.nom).join(', ') || 'complet']; }),
      separer: i => (flat[i] || {})[COL.classe] || '' };
  } else if (onglet === 'stats') {
    const ind = [['Antécédents', e => !!sante(e).antecedents, '#6b4c9a'], ['Allergies', e => !!sante(e).allergies, '#b42318'], ['Traitements', e => !!sante(e).traitement, '#1d6fa3'],
      // PAI, PPS : seulement s'ils sont connus pour au moins un élève (null : profil non autorisé ou colonne refusée, jamais compté 0)
      ...[['PAI', 'pai', '#b7791f'], ['PPS', 'pps', '#5b8c2a']].filter(([, k]) => base.some(e => sante(e)[k] !== null)).map(([l, k, c]) => [l, e => sante(e)[k], c]), ['Suivi particulier', suiviParticulier, '#c05621']];
    const n = base.length || 1;
    corps = `<div class="chiffres">${ind.map(([l, f]) => `<div class="chiffre"><b>${base.filter(f).length}</b><span>${esc(l.toLowerCase())} (${Math.round(base.filter(f).length / n * 100)} %)</span></div>`).join('')}</div>
      <div class="graphes">${ind.map(([l, f, c]) => barres(`${l} par classe`, compter(base.filter(f), e => e[COL.classe]).sort((a, b) => triClasses(a[0], b[0])).map(([k, v]) => [courtClasse(k), v]), { couleur: c, max: 30 })
        + barres(`${l} par régime`, compter(base.filter(f), e => e[COL.regime]), { couleur: c })).join('')}</div>`;
  } else {
    const parDossier = new Map(base.map(e => [String(e[COL.dossier]), e])), L = S.carnet.filter(x => parDossier.has(String(x.Dossier)));
    corps = `<div class="conteneur-table plein"><table class="travail"><thead><tr><th>Date</th><th>Élève</th><th>Note</th><th>Par</th></tr></thead><tbody>${L.map(x => { const e = parDossier.get(String(x.Dossier));
      return `<tr><td class="s">${esc(dateHeure(x.Le))}</td><td class="s">${lienE(e)}<div class="note" style="margin:0">${esc(courtClasse(e[COL.classe] || ''))}</div></td>
        <td class="s" style="white-space:normal;max-width:560px">${x.Particulier === 'Oui' ? '<span class="mini rouge">PARTICULIER</span> ' : ''}${esc(x.Texte)}</td><td class="s">${esc(x.Auteur || '')}</td></tr>`; }).join('') || '<tr><td colspan="4" class="vide">Aucune note. Ouvre la fiche santé d’un élève pour en ajouter.</td></tr>'}</tbody></table></div>`;
  }
  $('#vue').innerHTML = `<div class="page" style="max-width:none">
    <h1>${esc({ listes: 'Listes par classe', stats: 'Statistiques de santé', carnet: 'Carnet de bord' }[onglet] || 'Santé des élèves')}</h1>
    <p class="intro">Infirmerie : données de santé issues des dossiers d’inscription et carnet de bord. Accès réservé. Clique sur un élève pour ouvrir sa fiche santé.</p>
    ${aTransferer.length && peutModifier('Infirmerie') ? `<div class="import-zone" style="border-style:solid;background:#fff7e6;margin-bottom:12px"><span><strong>${aTransferer.length} élève${aTransferer.length > 1 ? 's ont' : ' a'} des aménagements d’épreuve saisis à l’infirmerie dans une ancienne version du widget.</strong> Ils sont désormais suivis par le secrétariat (Secrétariat › Aménagement d’épreuve), toujours visibles d’ici.</span>
      <button class="bouton" id="inf-transferer-am">Les transférer au secrétariat</button></div>` : ''}
    <div class="statuts" role="tablist">${VUES.map(([k, l, f]) => `<button role="tab" data-inf="${k}" aria-selected="${onglet === k}">${esc(l)}${['antecedents', 'allergies', 'traitement', 'particulier'].includes(k) ? `<span class="nb">${base.filter(e => f(e)).length}</span>` : ''}</button>`).join('')}</div>
    <div class="outils"><select id="inf-classe"><option value="">Toutes les classes</option>${classes.map(c => `<option value="${esc(c)}" ${c === S.infClasse ? 'selected' : ''}>${esc(courtClasse(c))}</option>`).join('')}</select>
      <select id="inf-regime"><option value="">Tous les régimes</option>${regimes.map(r => `<option ${r === S.infRegime ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select>
      <span style="flex:1"></span>${pdf ? '<button class="bouton second" id="inf-pdf">PDF</button>' : ''}</div>
    ${corps}</div>`;
  $('#vue').querySelectorAll('[data-inf]').forEach(b => b.addEventListener('click', () => { S.infOnglet = b.dataset.inf; vueInfirmerie(); }));
  if ($('#inf-transferer-am')) $('#inf-transferer-am').addEventListener('click', async () => {
    try { etat('Transfert des aménagements…'); const n = await transfererAmenagementsSante(); etat(`${n} aménagement${n > 1 ? 's' : ''} d’épreuve transféré${n > 1 ? 's' : ''} au secrétariat`); vueInfirmerie(); }
    catch (err) { etat(''); erreur('Transfert impossible (droits insuffisants ?) : ' + err.message); } });
  $('#inf-classe').addEventListener('input', ev => { S.infClasse = ev.target.value; vueInfirmerie(); });
  $('#inf-regime').addEventListener('input', ev => { S.infRegime = ev.target.value; vueInfirmerie(); });
  $('#vue').querySelectorAll('[data-sante]').forEach(b => b.addEventListener('click', () => { S.infFiche = Number(b.dataset.sante); S.santeEdition = false; vueInfirmerie(); }));
  if ($('#inf-manquantes')) $('#inf-manquantes').addEventListener('change', ev => { S.infManquantes = ev.target.checked; vueInfirmerie(); });
  brancherReperes(null, vueInfirmerie);
  const noteRapide = async id => { const e = S.eleves.find(x => x.id === Number(id)), t = $(`[data-note-rapide="${id}"]`).value.trim(); if (!t) return;
    try { await assurerTablesCandInf(); await appliquerActions([['AddRecord', T_INF, null, { Dossier: String(e[COL.dossier]), Texte: t, Particulier: $(`[data-note-part="${id}"]`).checked ? 'Oui' : '' }]]);
      await chargerInfirmerie(); etat(`Note ajoutée : ${e[COL.prenom] || ''} ${maj(e[COL.nom])}`); vueInfirmerie(); } catch (err) { erreur('Action impossible (droits insuffisants ?) : ' + err.message); } };
  $('#vue').querySelectorAll('[data-note-ok]').forEach(b => b.addEventListener('click', () => noteRapide(b.dataset.noteOk)));
  $('#vue').querySelectorAll('[data-note-rapide]').forEach(i => i.addEventListener('keydown', ev => { if (ev.key === 'Enter') noteRapide(i.dataset.noteRapide); }));
  if (pdf) $('#inf-pdf').addEventListener('click', () => exporterPDF({ modele: pdf.modele || 'infirmerie-liste', nom: `Infirmerie ${VUES.find(v => v[0] === onglet)[1]}`, titre: `Infirmerie · ${VUES.find(v => v[0] === onglet)[1]}`,
    sousTitre: `Document confidentiel · ${[S.infClasse && courtClasse(S.infClasse), S.infRegime].filter(Boolean).join(' · ') || 'tous les élèves'}`, sections: [{ ...pdf }] }));
}

// Dispense d'EPS (alpha 0.68) : case de la fiche santé, rangée avec les examens (dossier scolaire) pour que le secrétariat la voie à l'inscription ;
// la pastille garde le scan du certificat
function sectionEPS(e) {
  const d = dispenseEPS(e), peut = peutModifierServiceDsc('infirmerie'), dis = peut ? '' : 'disabled', p = PIECES_EXAMEN[1], st = d ? etatPiece(e, p) : null;
  return `<section class="graphe fs-eps" id="fs-eps"><h2>Éducation physique et sportive</h2>
    <label class="fs-eps-case"><input type="checkbox" id="fs-dispense" ${d ? 'checked' : ''} ${dis}> Dispensé${e[COL.civilite] === 'Mme' ? 'e' : ''} d’EPS</label>
    ${d ? `<div class="fs-eps-detail"><div class="seg" role="radiogroup" data-fs-eps-type aria-label="Type de dispense">${TYPES_DISPENSE.map(([v, l]) => `<button type="button" role="radio" data-v="${v}" aria-checked="${(d.type || 'totale') === v}" ${dis}><span>${esc(l)}</span></button>`).join('')}</div>
      <label class="note" style="margin:0">du <input type="text" id="fs-eps-du" value="${esc(d.du || '')}" placeholder="jj/mm/aaaa" style="width:104px" ${dis}></label>
      <label class="note" style="margin:0">au <input type="text" id="fs-eps-au" value="${esc(d.au || '')}" placeholder="jj/mm/aaaa" style="width:104px" ${dis}></label>
      ${peut ? '<button class="bouton second petit" id="fs-eps-ok">Enregistrer</button>' : ''}</div>
      <div class="fs-eps-scan">${gommette(e, p, st, { edition: peut })}<span>Certificat (scan) : <strong>${esc(libelleEtat(etatEffectif(st)).toLowerCase())}</strong></span>${st.lien ? ` <a href="${esc(st.lien)}" target="_blank" rel="noopener">Ouvrir ↗</a>` : ''}</div>
      <p class="note" style="margin:4px 0 0">Visible du secrétariat pour l’inscription aux examens.</p>` : '<p class="note" style="margin:4px 0 0">Coche la case si l’élève est dispensé ; le secrétariat le verra dans l’inscription aux examens.</p>'}</section>`;
}
function brancherEPS(e) {
  const cb = $('#fs-dispense'); if (!cb) return;
  const err = m => erreur('Enregistrement impossible (droits insuffisants ?) : ' + m);
  cb.addEventListener('change', async () => { try { await majDispense(e, cb.checked ? { dispense: true, type: 'totale' } : null); etat(`Dispense d’EPS ${cb.checked ? 'indiquée' : 'retirée'}`); ficheSante(); } catch (x) { cb.checked = !cb.checked; err(x.message); } });
  $('#vue').querySelectorAll('[data-fs-eps-type] [data-v]').forEach(b => b.addEventListener('click', () => { b.parentElement.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-checked', x === b)); }));
  if ($('#fs-eps-ok')) $('#fs-eps-ok').addEventListener('click', async () => {
    const du = $('#fs-eps-du').value.trim(), au = $('#fs-eps-au').value.trim(), type = ($('#vue').querySelector('[data-fs-eps-type] [aria-checked="true"]') || {}).dataset?.v || 'totale';
    if ((du && !dmy(du)) || (au && !dmy(au))) return erreur('Dates au format jj/mm/aaaa.');
    if (du && au && dmy(au) < dmy(du)) return erreur('La fin de la dispense est avant son début.');
    try { await majDispense(e, { dispense: true, type, du, au }); etat('Dispense d’EPS enregistrée'); ficheSante(); } catch (x) { err(x.message); }
  });
}
// Formulaire de mise à jour de la fiche santé (remplace l'affichage pendant la saisie)
function formulaireSante(e) {
  const s = sante(e), o = sante({ ...e, _sansMaj: true }), m = santeMaj(e);
  const texte = (k, titre, aide) => `<div class="fs-champ">
      <div class="fs-tete"><label for="fs-${k}">${esc(titre)}</label>${k in m ? '<span class="mini violet">modifié par l’infirmerie</span>' : ''}</div>
      <textarea id="fs-${k}" data-sante-ed="${k}" rows="3" placeholder="${esc(aide)}">${esc(s[k])}</textarea>
      <div class="fs-origine"><span>Dossier d’inscription : ${o[k] ? esc(o[k]) : '<em>rien de signalé</em>'}</span>${k in m ? `<button type="button" class="lien-bouton" data-sante-orig="${k}">Revenir à la réponse du dossier</button>` : ''}</div></div>`;
  const choix = (k, titre) => `<div class="fs-dispositif"><span>${esc(titre)}</span><div class="bascule">${[['Oui', true], ['Non', false]].map(([l, b]) =>
    `<button type="button" data-sante-bool="${k}" data-val="${b}" aria-pressed="${s[k] === b}">${l}</button>`).join('')}</div>
    <span class="note" style="margin:0">dossier : ${ouiNonDispositif(o[k])}</span></div>`;
  return `<form class="fs-form">
    <div class="fs-colonnes">
      ${texte('antecedents', 'Antécédents médicaux ou chirurgicaux', 'Laisser vide si rien à signaler')}
      ${texte('allergies', 'Allergies', 'Ex. arachide, pénicilline… Laisser vide si aucune')}
      ${texte('traitement', 'Traitement en cours', 'Médicament, posologie… Laisser vide si aucun')}
      ${voitBesoins() ? `<div class="fs-champ"><div class="fs-tete"><label>Dispositifs</label></div>${choix('pai', 'PAI (projet d’accueil individualisé)')}${choix('pps', 'PPS (projet personnalisé de scolarisation)')}${choix('pap', 'PAP (plan d’accompagnement personnalisé)')}</div>` : ''}
    </div>
    <div class="actions" style="margin-top:12px"><span class="note" style="margin:0">Les modifications sont réservées à l’infirmerie et ne changent pas le dossier ${SERVICE_INSCRIPTION}.</span><span style="flex:1"></span>
      <button class="bouton second" type="button" id="fs-annuler">Annuler</button><button class="bouton" type="button" id="fs-enregistrer">Enregistrer la fiche</button></div>
  </form>`;
}

function ficheSante() {
  const e = S.eleves.find(x => x.id === S.infFiche); if (!e) { S.infFiche = null; return vueInfirmerie(); }
  const s = sante(e), notes = notesDe(e), m = santeMaj(e), ed = S.santeEdition;
  const peut = peutModifier('Infirmerie');
  const champTexte = (k, titre, v, orig) => ed
    ? `<section class="graphe"><h2>${esc(titre)}</h2><textarea data-sante-ed="${k}" rows="4" style="width:100%;font:inherit;padding:6px;border:1px solid var(--trait);border-radius:6px">${esc(v)}</textarea>
        ${orig !== undefined ? `<p class="note" style="margin:4px 0 0">Dossier d’inscription : ${esc(orig || 'rien de signalé')}</p>` : ''}</section>`
    : `<section class="graphe"><h2>${esc(titre)}${k in m ? ' <span class="mini">mis à jour</span>' : ''}</h2><p style="margin:0;white-space:pre-wrap">${v ? esc(v) : '<span class="note">Rien de signalé</span>'}</p></section>`;
  $('#vue').innerHTML = `<div class="page" style="max-width:1100px">
    <button class="lien-bouton" id="fs-retour" style="margin:0 0 10px">← Infirmerie</button>
    <div class="actions"><h1 style="margin:0">Fiche santé : ${esc(maj(e[COL.nom]))} ${esc(e[COL.prenom] || '')}</h1><span style="flex:1"></span>
      ${peut && !ed ? '<button class="bouton second" id="fs-modifier">Mettre à jour la fiche</button>' : ''}
      <button class="bouton second" id="fs-pdf">PDF</button></div>
    <p class="intro">${esc(courtClasse(e[COL.classe] || ''))} · ${esc(e[COL.regime] || '')} · ${age(e[COL.naissance]) ?? '?'} ans · né(e) le ${esc(date(e[COL.naissance]))}${suiviParticulier(e) ? ' · <strong style="color:var(--rouge)">suivi particulier</strong>' : ''}</p>
    ${ed ? formulaireSante(e) : ''}
    <div class="graphes">
      ${ed ? '' : champTexte('antecedents', 'Antécédents médicaux ou chirurgicaux', s.antecedents, undefined)}
      ${ed ? '' : champTexte('allergies', 'Allergies', s.allergies, undefined)}
      ${ed ? '' : champTexte('traitement', 'Traitement', s.traitement, undefined)}
      <section class="graphe"><h2>Repères santé</h2>${reperesHTML(e, peut)}${peut ? listeReperesHTML() : ''}</section>
      ${ed ? '' : `<section class="graphe"><h2>Dispositifs${['pai', 'pps', 'pap'].some(k => k in m) ? ' <span class="mini">mis à jour</span>' : ''}</h2><p style="margin:0">PAI : <strong>${ouiNonDispositif(s.pai)}</strong> · PPS : <strong>${ouiNonDispositif(s.pps)}</strong> · PAP : <strong>${ouiNonDispositif(s.pap)}</strong><br>
        <span class="note">Carnet de vaccination déposé sur ${SERVICE_INSCRIPTION} : ${s.vaccins ? 'oui' : 'non'}</span></p></section>`}
      ${sectionEPS(e)}
      <section class="graphe"><h2>Aménagements d’épreuve</h2>${amenagementsDe(e).length ? amenagementsDe(e).map(a => `<p style="margin:0 0 6px">${pastilleStatutAm(a.statut)} <strong>${esc(a.examen || 'Examen non précisé')}</strong>${a.origine ? ` <span class="note" style="margin:0">(${esc(libOrigineAm(a.origine))})</span>` : ''}<br>
        <span>${esc([...(a.mesures || [])].join(', ') || 'mesures à préciser')}</span></p>`).join('') : '<p class="note" style="margin:0">Aucun aménagement saisi.</p>'}
        ${amenagementsSante(e).length ? `<p class="note" style="margin:4px 0 0">${amenagementsSante(e).length} aménagement${amenagementsSante(e).length > 1 ? 's' : ''} saisi${amenagementsSante(e).length > 1 ? 's' : ''} à l’infirmerie dans une ancienne version du widget, à transférer au secrétariat (page Infirmerie).</p>` : ''}
        ${peutVoir('examens') ? '<button class="lien-bouton" id="fs-amenagements" style="margin-top:4px">Ouvrir dans le secrétariat</button>' : '<p class="note" style="margin:4px 0 0">Suivis par le secrétariat (Secrétariat › Aménagement d’épreuve).</p>'}</section>
      <section class="graphe"><h2>Contacts</h2>${[1, 2, 3].map(n => { const r = RESP(n); return vide(e[r.nom]) ? '' : `<p style="margin:0 0 4px"><strong>${esc(`${e[r.prenom] || ''} ${maj(e[r.nom])}`)}</strong> <span class="note">${esc(e[r.lien] || '')}</span><br>${esc(e[r.tel] || '')}${e[r.telPro] ? ` · pro ${esc(e[r.telPro])}` : ''}</p>`; }).join('') || '<p class="note">Aucun responsable renseigné.</p>'}</section>
      ${santeFormHTML(e)}
    </div>
    <fieldset style="margin-top:14px"><legend>Documents fournis (dossier scolaire)</legend>${piecesDetaillees(e, 'infirmerie')}
      <p class="note">Les documents sont rangés dans le dossier scolaire de l’élève, avec le secrétariat : un clic sur une gommette ouvre le document, « Modifier » colle son lien de partage ou change son état.</p></fieldset>
    <h2 class="section">Carnet de bord</h2>
    ${peut ? `<fieldset><legend>Nouvelle note</legend><textarea id="fs-texte" rows="3" style="width:100%;font:inherit;padding:6px;border:1px solid var(--trait);border-radius:6px" placeholder="Observation, soin, contact avec la famille…"></textarea>
      <div class="actions" style="margin-top:6px"><label class="note" style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" id="fs-part">Particulier : nécessite un suivi particulier</label><span style="flex:1"></span><button class="bouton" id="fs-ajouter">Ajouter la note</button></div></fieldset>` : ''}
    ${notes.length ? `<div class="conteneur-table"><table class="travail"><thead><tr><th>Date</th><th>Note</th><th>Par</th><th></th></tr></thead><tbody>${notes.map(n => `<tr>
      <td class="s">${esc(dateHeure(n.Le))}</td><td class="s" style="white-space:normal">${n.Particulier === 'Oui' ? '<span class="mini rouge">PARTICULIER</span> ' : ''}${esc(n.Texte)}</td><td class="s">${esc(n.Auteur || '')}</td>
      <td style="white-space:nowrap">${peut ? `<button class="bouton second petit" data-fs-part="${n.id}">${n.Particulier === 'Oui' ? 'Retirer « particulier »' : 'Marquer « particulier »'}</button> <button class="retirer" data-fs-suppr="${n.id}" title="Supprimer">✕</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="note">Aucune note pour cet élève.</p>'}
  </div>`;
  $('#fs-retour').addEventListener('click', () => { S.infFiche = null; S.santeEdition = false; vueInfirmerie(); });
  const agir = async (actions, msg) => { try { await assurerTablesCandInf(); await appliquerActions(actions); await chargerInfirmerie(); etat(msg); ficheSante(); } catch (err) { erreur('Action impossible (droits insuffisants ?) : ' + err.message); } };
  if ($('#fs-modifier')) $('#fs-modifier').addEventListener('click', () => { S.santeEdition = true; ficheSante(); });
  if ($('#fs-annuler')) $('#fs-annuler').addEventListener('click', () => { S.santeEdition = false; ficheSante(); });
  // Formulaire : bascules Oui/Non des dispositifs, retour à la réponse du dossier, enregistrement
  const choixB = {};
  $('#vue').querySelectorAll('[data-sante-bool]').forEach(b => b.addEventListener('click', () => {
    choixB[b.dataset.santeBool] = b.dataset.val === 'true';
    $('#vue').querySelectorAll(`[data-sante-bool="${b.dataset.santeBool}"]`).forEach(x => x.setAttribute('aria-pressed', x === b));
  }));
  $('#vue').querySelectorAll('[data-sante-orig]').forEach(b => b.addEventListener('click', () => { const t = $(`#fs-${b.dataset.santeOrig}`); t.value = sante({ ...e, _sansMaj: true })[b.dataset.santeOrig] || ''; t.focus(); }));
  // alpha 0.73 (lot 3) : seules les rubriques que tu as changées (par rapport à ce que le formulaire montrait, s) sont écrites, sur la fiche relue
  // juste avant ; si une autre personne a changé la même rubrique entre-temps, l'enregistrement s'arrête et montre sa version (second clic : remplacer)
  if ($('#fs-enregistrer')) $('#fs-enregistrer').addEventListener('click', async ev => {
    const bouton = ev.currentTarget, o = sante({ ...e, _sansMaj: true });
    const v = Object.fromEntries([...$('#vue').querySelectorAll('[data-sante-ed]')].map(t => [t.dataset.santeEd, t.value.trim()]));
    const changes = Object.entries({ ...v, ...choixB }).filter(([k, x]) => x !== s[k]);
    if (!changes.length) { S.santeEdition = false; etat('Aucun changement'); return ficheSante(); }
    const lib = { antecedents: 'Antécédents', allergies: 'Allergies', traitement: 'Traitement', pai: 'PAI', pps: 'PPS', pap: 'PAP' };
    const ok = await majSante(e, d => { changes.forEach(([k, x]) => { if (x === o[k]) delete d[k]; else d[k] = x; }); }, frais => {
      const f = sante(e, frais), conflits = changes.filter(([k]) => f[k] !== s[k]), signe = JSON.stringify(conflits.map(([k]) => [k, f[k]]));
      if (!conflits.length || bouton.dataset.conf === signe) return '';
      bouton.dataset.conf = signe; bouton.textContent = 'Confirmer : remplacer sa saisie'; bouton.classList.add('danger');
      return `Une autre personne a modifié la fiche pendant ta saisie : ${conflits.map(([k]) => `${lib[k] || k} vaut maintenant « ${typeof f[k] === 'boolean' ? (f[k] ? 'Oui' : 'Non') : f[k] || 'rien'} »`).join(' ; ')}. Clique à nouveau pour la remplacer par ta saisie, ou « Annuler » pour voir sa version.`;
    });
    if (ok) { S.santeEdition = false; ficheSante(); }
  });
  brancherReperes(e, ficheSante);
  if ($('#fs-amenagements')) $('#fs-amenagements').addEventListener('click', () => { S.infFiche = null; S.santeEdition = false; S.exaOnglet = 'amenagements'; S.amEdit = peutModifier('Dossier_scolaire') ? { eid: e.id, k: amenagementsDe(e).length ? cleAm(amenagementsDe(e)[0]) : null } : null; pousserIci(); aller('examens'); });
  brancherEPS(e);
  if ($('#fs-ajouter')) $('#fs-ajouter').addEventListener('click', () => { const t = $('#fs-texte').value.trim(); if (!t) return erreur('Écris la note.'); agir([['AddRecord', T_INF, null, { Dossier: String(e[COL.dossier]), Texte: t, Particulier: $('#fs-part').checked ? 'Oui' : '' }]], 'Note ajoutée'); });
  $('#vue').querySelectorAll('[data-fs-part]').forEach(b => b.addEventListener('click', () => { const n = S.carnet.find(x => x.id === Number(b.dataset.fsPart)); agir([['UpdateRecord', T_INF, n.id, { Particulier: n.Particulier === 'Oui' ? '' : 'Oui' }]], 'Note mise à jour'); }));
  $('#vue').querySelectorAll('[data-fs-suppr]').forEach(b => b.addEventListener('click', () => { if (!b.dataset.conf) { b.dataset.conf = '1'; b.textContent = 'Confirmer ?'; return; } agir([['RemoveRecord', T_INF, Number(b.dataset.fsSuppr)]], 'Note supprimée'); }));
  $('#fs-pdf').addEventListener('click', () => exporterPDF({ modele: 'fiche-sante', nom: `Fiche sante ${maj(e[COL.nom])}`, titre: `Fiche santé : ${maj(e[COL.nom])} ${e[COL.prenom] || ''}`, paysage: false,
    sousTitre: `Document confidentiel · ${courtClasse(e[COL.classe] || '')} · ${e[COL.regime] || ''} · ${age(e[COL.naissance]) ?? '?'} ans`,
    sections: [{ entetes: ['Rubrique', 'Information'], lignes: [['Antécédents', s.antecedents || '-'], ['Allergies', s.allergies || '-'], ['Traitement', s.traitement || '-'], ['Repères santé', (m.reperes || []).join(', ') || '-'],
      ['PAI / PPS / PAP', !voitBesoins() ? NON_COMMUNIQUE : `${s.pai ? 'PAI ' : ''}${s.pps ? 'PPS ' : ''}${s.pap ? 'PAP' : ''}` || '-'],
      ['Dispense d’EPS', dispenseEPS(e) ? libDispense(dispenseEPS(e)) : 'non'],
      ...amenagementsDe(e).map(a => [`Aménagement d’épreuve (${libStatutAm(a.statut).toLowerCase()})`, `${a.examen || 'examen non précisé'} : ${(a.mesures || []).join(', ') || 'mesures à préciser'}${a.notes ? ` · ${a.notes}` : ''}`]), ...piecesService('infirmerie').map(p => { const st = etatPiece(e, p); return [p.nom, libelleEtat(etatEffectif(st))]; })], largeurs: { 0: 45 } },
      { titre: 'Carnet de bord', entetes: ['Date', 'Note', 'Par'], lignes: notes.map(n => [dateHeure(n.Le), `${n.Particulier === 'Oui' ? '[PARTICULIER] ' : ''}${n.Texte}`, n.Auteur || '']), largeurs: { 0: 28, 2: 40 } }] }));
}

// Chaque vue réapplique le filtrage du profil après affichage (y compris quand elle se redessine elle-même)
// P94 : une fois par affichage. Quand la vue est appelée par rendre() (module 04), c'est rendre() qui applique le profil juste après elle :
// l'enveloppe ne le refait plus (avant : deux fois, trois pour la liste des tableaux, déclarée en double). Une vue qui se redessine elle-même
// (clic, filtre, enregistrement) l'applique comme avant. Sécurité : l'enveloppe ne s'abstient jamais sans contrôle ; elle compte les applications
// et, si rendre() n'a pas appliqué le profil après l'affichage, elle le fait elle-même (boutons d'écriture grisés en consultation seule).
let _vueDeRendre = false, _profilsAppliques = 0;
const appliquerProfilModule04 = appliquerProfil;
appliquerProfil = function () { _profilsAppliques++; return appliquerProfilModule04(); };
const rendreModule04 = rendre;
rendre = function () { _vueDeRendre = true; try { return rendreModule04(); } finally { _vueDeRendre = false; } };
const avecProfil = f => function (...a) {
  const parRendre = _vueDeRendre; _vueDeRendre = false;   // seule la vue appelée directement par rendre() est concernée, pas celles qu'elle appelle
  const r = f.apply(this, a);
  if (!parRendre) { if (r && r.then) r.then(appliquerProfil); else appliquerProfil(); return r; }
  const controler = () => { const n = _profilsAppliques; return Promise.resolve().then(() => { if (_profilsAppliques === n) appliquerProfil(); }); };
  if (r && r.then) r.then(controler); else controler();
  return r;
};
vueEleves = avecProfil(vueEleves); afficherFiche = avecProfil(afficherFiche); vueStats = avecProfil(vueStats); vueFregata = avecProfil(vueFregata);
vueModifs = avecProfil(vueModifs); vueTarifs = avecProfil(vueTarifs); vuePension = avecProfil(vuePension); vueAutorisations = avecProfil(vueAutorisations);
vueCahiers = avecProfil(vueCahiers); vuePlans = avecProfil(vuePlans); vueDiscipline = avecProfil(vueDiscipline); vueElections = avecProfil(vueElections); vueInfirmerie = avecProfil(vueInfirmerie); vueMap = avecProfil(vueMap); ficheSante = avecProfil(ficheSante); vueOptions = avecProfil(vueOptions);
vueModeles = avecProfil(vueModeles); vuePublipostage = avecProfil(vuePublipostage); vueExamens = avecProfil(vueExamens);
vueAdmin = avecProfil(vueAdmin); vueMenu = avecProfil(vueMenu); vueTableaux = avecProfil(vueTableaux); vueTableau = avecProfil(vueTableau); vueCorbeille = avecProfil(vueCorbeille);

// Droits qui n'ont pas d'effet sans un autre (ex. infirmerie sans accès aux élèves)
function incoherences(p) {
  const l = [], a = d => (p[d] || 'Aucun') !== 'Aucun';
  const dependants = ['Intendance', 'Vie_scolaire', 'Fregata', 'Statistiques', 'Tableaux', 'Discipline', 'Secretariat', 'Infirmerie'].filter(a);
  if (dependants.length && !a('Eleves')) l.push(`« Élèves » est à Aucun : aucune donnée élève ne sera lisible, donc ${dependants.map(d => DOMAINES.find(x => x[0] === d)[1]).join(', ')} s’afficheront vides. Mets « Élèves » au moins en Lecture.`);
  if (a('Infirmerie') && !a('Donnees_medicales')) l.push('« Infirmerie » est ouverte mais « Données médicales » est à Aucun : les antécédents, allergies et traitements seront masqués. Mets « Données médicales » en Lecture.');
  return l;
}
// Double clic de confirmation (évite de se retirer soi-même par erreur)
function confirmerAuto(b) { if (b.dataset.conf) return true; b.dataset.conf = '1'; b.textContent = 'Confirmer ?'; etat('Tu vas te retirer toi-même : clique à nouveau pour confirmer.'); return false; }

