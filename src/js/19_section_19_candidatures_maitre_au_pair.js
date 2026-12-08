// =====================================================================
// 19. Candidatures (maître au pair, instances)
// P115 : l'infirmerie (fiche santé, carnet de bord, dispense d'EPS) est au module 19 bis ; ses deux tables sont créées ici avec celle des
// candidatures (assurerTablesCandInf), dans le même ordre qu'avant. L'application du profil à chaque page est au module 29 bis.
// =====================================================================
const T_CAND = 'Candidatures';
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

// P78 : les candidatures (table Candidatures) et l'infirmerie (carnet de bord, fiches santé) se lisent séparément. La page des maîtres au pair
// n'a besoin que des premières (chargerCandidaturesSeules) ; les pages Élèves, Statistiques, Infirmerie, Dossier scolaire et Examens citent les
// deux lectures dans PAGE_CHARGE (module 20). chargerCandidatures lit toujours les trois tables, dans le même ordre qu'avant : le widget
// ne l'appelle plus, elle est gardée pour les essais du banc.
async function chargerCandidaturesSeules() {
  S.cand = new Map();
  try {
    const tables = await listerTables();
    if (tables.includes(T_CAND)) enLignes(await grist.docApi.fetchTable(T_CAND)).forEach(r => S.cand.set(`${r.Type}|${r.Dossier}|${r.Resp || ''}`, r));
  } catch (e) { /* non autorisé */ }
}
async function chargerCandidatures() { S.carnet = []; await chargerCandidaturesSeules(); await chargerInfirmerie(); }
async function assurerTablesCandInf() {
  if (!(await structureModifiable())) return;
  const tables = await listerTables();
  // P97 (alpha 0.73.13) : « Resp » (toujours vide : seules les candidatures maître au pair sont enregistrées, sans responsable) et « Commentaire »
  // (jamais écrit) ne sont plus créées dans un document neuf. Un document existant les garde, intactes ; aucun code ne les lit ni ne les attend
  // (S.cand lit « Resp » avec une valeur vide par défaut), et « Compléter l'installation » ne crée cette table que si elle manque.
  if (!tables.includes(T_CAND)) {
    await creerTableSuivie(T_CAND, [colSaisie('Type'), colSaisie('Dossier'), colSaisie('Statut'), colSaisie('Modifie_le', 'DateTime:Europe/Paris'), colSaisie('Modifie_par'), colSaisie('Eleve')], { declencheurs: DECL_MODIFIE, eleve: true });
  }
  if (!tables.includes(T_SANTE)) {
    await creerTableSuivie(T_SANTE, [colSaisie('Dossier'), colSaisie('Donnees'), colSaisie('Modifie_le', 'DateTime:Europe/Paris'), colSaisie('Modifie_par'), colSaisie('Eleve')], { declencheurs: DECL_MODIFIE, eleve: true });
  }
  if (!tables.includes(T_INF)) {
    await creerTableSuivie(T_INF, [colSaisie('Dossier'), colSaisie('Texte'), colSaisie('Particulier'), colSaisie('Le', 'DateTime:Europe/Paris'), colSaisie('Auteur'), colSaisie('Eleve')], { declencheurs: DECL_CREE_LE_AUTEUR, quand: 0, eleve: true });
  }
}
async function majCandidature(type, e, resp, champs) {
  await assurerTablesCandInf();
  const k = `${type}|${e[COL.dossier]}|${resp || ''}`, ex = S.cand.get(k);
  // « Resp » n'est écrit que s'il est rempli (P97 : colonne absente d'un document neuf ; dans un document existant, elle reste vide comme avant)
  return [ex ? ['UpdateRecord', T_CAND, ex.id, champs] : ['AddRecord', T_CAND, null, { Type: type, Dossier: String(e[COL.dossier]), ...(resp ? { Resp: String(resp) } : {}), ...champs }]];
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
  // P78 : une décision n'écrit que dans Candidatures et le suivi : le carnet de l'infirmerie et les fiches santé ne sont pas relus
  // P89 : du suivi, le journal n'est relu que si ces actions l'ont touché (un recrutement) ; décisions, corrections et élèves hors démarche toujours
  const appliquer = async (actions, msg) => { try { await appliquerActions(actions); await Promise.all([chargerCandidaturesSeules(), chargerSuivi(tablesSuiviDe(actions))]); recalculer(); etat(msg); vueMap(); } catch (err) { erreur('Action impossible (droits insuffisants ?) : ' + err.message); } };
  $('#vue').querySelectorAll('[data-map-recruter]').forEach(b => b.addEventListener('click', async () => {
    const e = eleveParId(b.dataset.mapRecruter), eff = $('#map-effet').value ? new Date($('#map-effet').value + 'T12:00:00').toLocaleDateString('fr-FR') : '';
    try {
      await assurerTablesSuivi();
      const actions = [...await majCandidature('MAP', e, '', { Statut: 'Recruté' }),
        ...(estCategorie(e, 'map') ? [] : actionsModif(e, [{ col: COL.regime, champ: 'Régime', valeur: regimeMAP(), effet: eff }], 'Vie scolaire : recrutement maître au pair'))];
      await appliquer(actions, `${e[COL.prenom] || ''} ${maj(e[COL.nom])} recruté(e) : régime passé en maître au pair`);
    } catch (err) { erreur('Action impossible (droits insuffisants ?) : ' + err.message); }
  }));
  $('#vue').querySelectorAll('[data-map-sans-suite]').forEach(b => b.addEventListener('click', async () => appliquer(await majCandidature('MAP', eleveParId(b.dataset.mapSansSuite), '', { Statut: 'Sans suite' }), 'Candidature classée sans suite')));
  $('#vue').querySelectorAll('[data-map-rouvrir]').forEach(b => b.addEventListener('click', async () => appliquer(await majCandidature('MAP', eleveParId(b.dataset.mapRouvrir), '', { Statut: '' }),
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


