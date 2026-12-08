// =====================================================================
// 6. Élèves (annuaire + fiche)
// =====================================================================
function vueEleves() {
  if (S.modeEleves === 'effectifs' || S.modeEleves === 'liste') return S.classeListe ? vueListeClasse() : vueEffectifs();
  $('#vue').innerHTML = `<div class="eleves">
    <aside id="annuaire">
      <button class="lien-bouton" id="vers-effectifs" style="margin:12px 12px 0;text-align:left">← Effectifs par classe</button>
      <input id="recherche" type="search" placeholder="Rechercher un élève…" aria-label="Rechercher un élève" autocomplete="off" value="${esc(S.q)}">
      <div class="filtres">
        <select id="filtre-classe" aria-label="Filtrer par classe"><option value="">Toutes les classes</option></select>
        <select id="filtre-regime" aria-label="Filtrer par régime"><option value="">Tous régimes</option></select>
      </div>
      <div class="filtres"><select id="filtre-statut" aria-label="Statut">
        ${[['inscrits', 'Élèves inscrits'], ['cas', 'Cas particuliers (pensions)'], ['demission', 'Démissionnaires'], ['nonvenu', 'Non venus'], ['tous', 'Tous les dossiers']]
          .map(([k, l]) => `<option value="${k}" ${S.fStatutE === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <button class="bouton second" id="export-eleves" style="padding:5px 10px;font-size:13px" title="Télécharger la liste affichée">CSV</button></div>
      <div id="compteur"></div><div id="liste" role="list"></div>
    </aside>
    <main id="fiche"></main></div>`;
  const remplir = (sel, valeurs, courant) => { valeurs.forEach(v => sel.add(new Option(v, v))); sel.value = valeurs.includes(courant) ? courant : ''; };
  remplir($('#filtre-classe'), classesPresentes(S.eleves), S.fClasse);
  remplir($('#filtre-regime'), regimesPresents(S.eleves), S.fRegime);
  $('#vers-effectifs').addEventListener('click', () => { S.modeEleves = 'effectifs'; S.classeListe = null; vueEleves(); });
  // P76 : la liste n'est refaite qu'une fois la frappe posée (rechercheVive « sur place » : le champ n'est pas redessiné) ; rien si l'annuaire a été quitté entre-temps
  rechercheVive('#recherche', v => { S.q = v; }, () => { if ($('#liste')) afficherListe(); }, 140, true);
  $('#filtre-classe').addEventListener('input', ev => { S.fClasse = ev.target.value; afficherListe(); });
  $('#filtre-regime').addEventListener('input', ev => { S.fRegime = ev.target.value; afficherListe(); });
  $('#filtre-statut').addEventListener('input', ev => { S.fStatutE = ev.target.value; afficherListe(); });
  $('#export-eleves').addEventListener('click', () => telechargerCSV(`Eleves_${S.fStatutE}`,
    ['Nom', 'Prénom', 'Classe', 'Régime', 'Statut', 'Date d’arrivée', 'Date de sortie', 'Motif de sortie', 'Cas particulier', 'Motifs'],
    elevesVisibles().map(e => [maj(e[COL.nom]), e[COL.prenom], e[COL.classe], e[COL.regime], statutEleve(e), e[P.arrivee] || '', e[P.sortie] || '', e[P.motif] || '', cas(e).length ? 'Oui' : 'Non', cas(e).join(' ; ')])));
  $('#liste').addEventListener('click', ev => { const b = ev.target.closest('.eleve'); if (b) choisir(Number(b.dataset.id), true); });
  afficherListe(); afficherFiche();
}

const FILTRES_STATUT = { inscrits: estInscrit, cas: e => cas(e).length > 0, demission: e => e[P.statut] === DEMISSION, nonvenu: e => e[P.statut] === NON_VENU, tous: () => true };
function elevesVisibles() {
  const q = norm(S.q).trim();
  return trierEleves(S.eleves.filter(e => FILTRES_STATUT[S.fStatutE](e) && (!S.fClasse || e[COL.classe] === S.fClasse) && (!S.fRegime || e[COL.regime] === S.fRegime) &&
    (!q || norm(`${e[COL.nom]} ${e[COL.prenom]} ${e[COL.prenomsCI]} ${e[COL.dossier]}`).includes(q))));
}
function afficherListe() {
  const visibles = elevesVisibles();
  const groupes = {};
  // Les démissionnaires et non venus sortent de leur classe dans la liste (ils restent consultables pour l'historique)
  visibles.forEach(e => (groupes[e[P.statut] === DEMISSION ? 'Démissionnaires' : e[P.statut] === NON_VENU ? 'Non venus' : (e[COL.classe] || 'Classe non renseignée')] ??= []).push(e));
  $('#compteur').textContent = `${visibles.length} élève${visibles.length > 1 ? 's' : ''} sur ${S.eleves.length}`;
  $('#liste')._faiteAvec = [S.eleves, S.corrections];   // P76 : listes dont cette liste est tirée (voir surlignerSelection) ; la marque disparaît avec la liste
  $('#liste').innerHTML = Object.keys(groupes).sort(triClasses).map(classe =>
    `<div class="groupe"><span class="pastille" style="background:${couleurClasse(classe)}"></span>${esc(classe)} <span class="nb">${groupes[classe].length}</span></div>` +
    groupes[classe].map(e => `<button class="eleve ${e.id === S.selection ? 'actif' : ''}" data-id="${idSur(e.id)}" role="listitem">
      <span><strong>${esc(maj(e[COL.nom]))}</strong> ${esc(e[COL.prenom])}</span>
      <span style="display:flex;gap:4px">${cas(e).length ? `<span class="mini" title="${esc(cas(e).join(' ; '))}">Cas part.</span>` : ''}${bep(e) ? '<span class="mini" title="PAP, PAI ou PPS">BEP</span>' : ''}</span></button>`).join('')
  ).join('') || '<div class="vide">Aucun élève ne correspond.</div>';
}

// P76 : choisir un élève ne refait plus la liste : seule la ligne surlignée change (la liste ne dépend de la sélection que par là).
// Si les élèves ou les corrections ont changé depuis que la liste a été faite (dossiers reçus de Grist pendant une frappe : la page n'est alors
// pas redessinée), elle est refaite en entier, comme avant.
function surlignerSelection() {
  const l = $('#liste'); if (!l) return;   // annuaire non affiché (effectifs, liste par classe)
  const avec = l._faiteAvec; if (!avec || avec[0] !== S.eleves || avec[1] !== S.corrections) return afficherListe();
  l.querySelectorAll('.eleve.actif').forEach(b => b.classList.remove('actif'));
  const b = S.selection === null || S.selection === undefined ? null : [...l.querySelectorAll('.eleve')].find(x => Number(x.dataset.id) === S.selection);
  if (b) b.classList.add('actif');
}
function choisir(id, depuisListe) {
  if (S.selection !== id) { S.edition = false; S.confSuppr = false; S.confRetrait = false; }
  S.selection = id;
  if (S.page !== 'eleves') return;
  surlignerSelection(); afficherFiche();
  if (depuisListe) { try { grist.setCursorPos({ rowId: id }); } catch (e) { /* pas de liaison */ } }
}

function afficherFiche() {
  if (!$('#fiche')) return;   // page Élèves non affichée
  const e = S.eleves.find(x => x.id === S.selection);
  if (!e) { $('#fiche').innerHTML = '<div class="vide">Sélectionne un élève dans la liste.</div>'; return; }
  const a = age(e[COL.naissance]);
  const badges = [];
  if (e[P.statut] === DEMISSION) badges.push(`<span class="badge alerte">Démissionnaire${e[P.sortie] ? ` depuis le ${esc(e[P.sortie])}` : ''}</span>`);
  if (e[P.statut] === NON_VENU) badges.push('<span class="badge alerte">Non venu (dossier archivé)</span>');
  if (cas(e).length) badges.push(`<span class="badge info" title="${esc(cas(e).join(' ; '))}">Cas particulier</span>`);
  if (e[COL.regime]) badges.push(`<span class="badge">${esc(e[COL.regime])}</span>`);
  if (e[COL.inscription]) badges.push(`<span class="badge neutre">${esc(e[COL.inscription])}</span>`);
  if (a !== null && a >= 18) badges.push('<span class="badge neutre">Majeur</span>');
  // familles protégées (alpha 0.73.3) : pastille seulement pour un profil qui lit la famille (sinon la colonne est absente : aucune pastille)
  if (voitFamille() && bool(e[COL_F('emancipe')])) badges.push('<span class="badge info" title="Réponse du formulaire de la démarche">Émancipé</span>');
  if (voitBesoins()) {
    if (bool(e[COL.pap])) badges.push('<span class="badge info">PAP</span>');
    if (bool(e[COL.pai])) badges.push('<span class="badge alerte">PAI</span>');
    if (bool(e[COL.pps])) badges.push('<span class="badge info">PPS</span>');
    if (bool(e[COL.amenagement])) badges.push('<span class="badge info">Aménagement d’épreuve</span>'); }
  if (estHors(e)) badges.push('<span class="badge alerte" title="Élève intégré depuis FREGATA : toutes ses données sont des saisies du widget">Sans dossier ' + SERVICE_INSCRIPTION + '</span>');
  if (e._corriges && e._corriges.length && !estHors(e)) badges.push(`<span class="badge info" title="Voir la page Modifications">${e._corriges.length} donnée${e._corriges.length > 1 ? 's' : ''} corrigée${e._corriges.length > 1 ? 's' : ''}</span>`);
  String(e[COL.labels] || '').split(',').map(s => s.trim()).filter(Boolean).forEach(l => badges.push(`<span class="badge neutre">${esc(l)}</span>`));
  const onglets = [['eleve', 'Élève'], ['familles', 'Familles'], ['scolarite', 'Scolarité'], ['vie', 'Vie scolaire'], ['besoins', 'Besoins particuliers'], ...(voitDossier() ? [['dossier', 'Dossier scolaire']] : [])];
  if (S.onglet === 'dossier' && !voitDossier()) S.onglet = 'eleve';
  $('#fiche').innerHTML = `
    <div class="entete" style="--couleur:${couleurClasse(e[COL.classe])}">
      <h1>${esc(maj(e[COL.nom]))} <span class="prenom">${esc(e[COL.prenom])}</span></h1>
      <p class="sous-titre">${esc(e[COL.classe] || 'Classe non renseignée')}${a !== null ? `, ${a} ans` : ''}${estHors(e) ? ', sans dossier ' + SERVICE_INSCRIPTION : `, dossier n°${esc(e[COL.dossier])}`}</p>
      <div class="badges">${badges.join('')}</div>
      ${S.edition ? '' : `<div class="actions" style="margin-bottom:14px">
        <button class="bouton second" id="fi-pdf">PDF de la fiche</button>
        <button class="bouton second" id="fi-modifier">Modifier les données</button>
        ${e[P.statut] === NON_VENU ? '<button class="bouton second" id="fi-reintegrer">Réintégrer l’élève</button>'
          : `<button class="bouton danger" id="fi-supprimer">${S.confSuppr ? 'Confirmer : non venu' : 'Marquer non venu'}</button>`}
        ${estHors(e) ? `<button class="bouton second" id="fi-retirer-hors" title="Annule l’intégration (élève ajouté par erreur)">${S.confRetrait ? 'Confirmer le retrait' : 'Retirer cet élève ajouté'}</button>` : ''}</div>`}</div>
    ${S.edition ? `<div class="panneau">${formulaireEdition(e)}</div>` : `
    <nav class="onglets" role="tablist">${onglets.map(([k, l]) => `<button role="tab" data-onglet="${k}" aria-selected="${k === S.onglet}">${l}</button>`).join('')}</nav>
    <div class="panneau">${PANNEAUX[S.onglet](e)}</div>`}`;
  $('#fiche').querySelectorAll('[data-onglet]').forEach(b => b.addEventListener('click', () => { S.onglet = b.dataset.onglet; afficherFiche(); }));
  if (S.edition) return brancherEdition(e);
  if (S.onglet === 'vie') {
    const sels = [...$('#fiche').querySelectorAll('[data-aut]')], selLv = $('#fiche').querySelector('[data-lv-fiche]'), opts = [...$('#fiche').querySelectorAll('[data-opt-fiche]')];
    // Options : texte reconstruit à partir des cases cochées (libellés compris par la page Options et les statistiques)
    const texteOptions = () => opts.filter(x => x.checked).map(x => texteOption(x.dataset.optFiche)).join(', ');
    // P66 : la limite ne bloque que les nouvelles saisies ; un élève qui avait déjà plus d'options que la limite peut les garder ou en retirer
    const nbOptionsAvant = opts.filter(x => String(e[COL.options] || '').includes(x.dataset.optFiche)).length, maxOpt = optionsMax();
    const tropOptions = () => { const nb = opts.filter(x => x.checked).length; return !!maxOpt && nb > maxOpt && nb > nbOptionsAvant; };
    const optionsModifiees = () => opts.some(x => x.checked !== String(e[COL.options] || '').includes(x.dataset.optFiche));
    const majEtat = () => {
      const n = sels.filter(x => x.value !== repAut(e[x.dataset.aut], e, x.dataset.aut)).length + (selLv.value !== (e[COL.lv] || '') ? 1 : 0) + (optionsModifiees() ? 1 : 0);
      $('#vie-enregistrer').disabled = !n; $('#vie-etat').textContent = n ? `${n} modification${n > 1 ? 's' : ''} non enregistrée${n > 1 ? 's' : ''}` : '';
      const nb = opts.filter(x => x.checked).length, trop = !!maxOpt && nb > maxOpt; $('#vie-options-note').style.color = trop ? 'var(--rouge)' : '';
      $('#vie-options-note').textContent = trop ? `${nb} options cochées : ${nombreEnLettres(maxOpt)} au maximum.${tropOptions() ? ' Décoche une option pour enregistrer.' : ''}` : noteOptionsMax();
    };
    sels.forEach(sl => sl.addEventListener('change', () => { sl.className = `sel-aut ${({ Oui: 'oui', Non: 'non' })[sl.value] || 'nr'}`; majEtat(); }));
    selLv.addEventListener('change', majEtat); opts.forEach(x => x.addEventListener('change', majEtat));
    brancherReglagesOptions(() => afficherFiche());
    $('#vie-enregistrer').addEventListener('click', () => {
      if (optionsModifiees() && tropOptions()) return erreur(`${opts.filter(x => x.checked).length} options cochées : ${nombreEnLettres(maxOpt)} au maximum. Décoche une option avant d’enregistrer.`);
      erreur('');
      const ch = sels.map(x => ({ col: x.dataset.aut, champ: AUTS.find(a => a.c === x.dataset.aut).long, valeur: x.value }));
      ch.push({ col: COL.lv, champ: 'Langue vivante', valeur: selLv.value });
      if (optionsModifiees()) ch.push({ col: COL.options, champ: 'Options', valeur: texteOptions() });
      lancer(actionsModif(e, ch, 'Modification manuelle (vie scolaire)'), 'Vie scolaire mise à jour');
    });
  }
  $('#fi-pdf').addEventListener('click', () => pdfFiche(e));
  $('#fi-modifier').addEventListener('click', () => { S.edition = true; afficherFiche(); });
  if ($('#fi-reintegrer')) $('#fi-reintegrer').addEventListener('click', () => lancer(actionsModif(e, [{ col: P.statut, champ: 'Statut', valeur: '' }, { col: P.sortie, champ: 'Date de sortie', valeur: '' }, { col: P.motif, champ: 'Motif de sortie', valeur: '' }], 'Réintégration de l’élève'), 'Élève réintégré'));
  if ($('#fi-retirer-hors')) $('#fi-retirer-hors').addEventListener('click', () => { if (!S.confRetrait) { S.confRetrait = true; return afficherFiche(); } S.confRetrait = false; retirerHors(e).catch(err => erreur('Retrait impossible : ' + err.message)); });
  if ($('#fi-supprimer')) $('#fi-supprimer').addEventListener('click', () => {
    if (!S.confSuppr) { S.confSuppr = true; return afficherFiche(); }
    S.confSuppr = false;
    lancer(actionsModif(e, [{ col: P.statut, champ: 'Statut', valeur: NON_VENU }], 'Élève marqué non venu'), 'Élève marqué non venu');
  });
}

// ----- Réponses du formulaire de la démarche dans la fiche (alpha 0.72 ; P117 : venues du module 28, appelées par les onglets de PANNEAUX) -----
const infosRespHTML = (e, n) => champsInfosHTML(e, 'resp', n);
// Informations ajoutées affichées dans un onglet de la fiche : celles de sa rubrique (santé : onglet besoins), d'une famille protégée que le profil lit
const libresOnglet = (e, onglet) => libresForm().filter(x => (x.groupe || 'eleve') === onglet || (onglet === 'besoins' && x.groupe === 'sante')).map(x => ({ ...x, prot: protLibre(x) }))
  .filter(x => !x.prot || voitProtege(x.prot)).map(x => [x, e[internInfo(x.id)]]).filter(([, v]) => !vide(v) && v !== false);
// Familles protégées qu'un onglet de la fiche montre pour cet élève (informations reliées et ajoutées) : pour le journal des consultations
const famillesOnglet = (e, onglet) => new Set([...infosAffichees(e, onglet).map(([i]) => i.prot), ...libresOnglet(e, onglet).map(([x]) => x.prot)].filter(Boolean));
function autresReponsesHTML(e, onglet) {
  const base = onglet === 'familles' ? '' : champsInfosHTML(e, onglet), lignes = libresOnglet(e, onglet);
  if (!base && !lignes.length) return '';
  return `<h3 class="fm-fiche-titre">Autres réponses du formulaire</h3><div class="grille">${base}${lignes.map(([x, v]) => `<div class="champ"><div class="lbl">${esc(x.libelle)}</div><div class="val">${apercuForm(v, x.type)}</div></div>`).join('')}</div>`;
}
// Onglet Familles : où vit l'élève et qui reçoit les factures, avant les responsables
const enteteFamillesHTML = e => { const h = champsInfosHTML(e, 'familles'); return h ? `<div class="grille fm-familles-tete">${h}</div>` : ''; };
const besoinDepuis = (e, c, d) => (bool(e[c]) ? `Oui${e[d] ? `, depuis le ${date(e[d])}` : ''}` : ouiNon(e[c]));   // « Oui, depuis le … », « Non », ou rien
const PANNEAUX = {
  eleve: e => `<div class="grille">
    ${champ('Civilité', e[COL.civilite])}${champ('Prénoms (état civil)', e[COL.prenomsCI])}
    ${champ('Date de naissance', date(e[COL.naissance]))}${champ('Lieu de naissance', e[COL.lieuNaissance])}
    ${champ('Nationalité', e[COL.nationalite])}${champ('Téléphone', lienTel(e[COL.tel]), true)}
    ${champ('Email', lienMail(e[COL.email]), true)}${champ('Adresse', adr(e[COL.adresse]).label)}</div>` + autresReponsesHTML(e, 'eleve'),
  familles: e => enteteFamillesHTML(e) + ([1, 2, 3].map(n => {
    const r = RESP(n);
    if (vide(e[r.nom]) && vide(e[r.prenom]) && vide(e[r.tel])) return '';
    return `<div class="responsable"><h3>${esc(e[r.civilite] || '')} ${esc(e[r.prenom] || '')} ${esc(maj(e[r.nom]))}
      <span class="lien">${esc(e[r.lien] || `Responsable n°${n}`)}</span>${tiersNumero(e) === String(n) ? '<span class="badge info">Tiers payeur (pensions)</span>' : ''}</h3><div class="grille">
      ${champ('Téléphone', lienTel(e[r.tel]), true)}${champ('Téléphone professionnel', lienTel(e[r.telPro]), true)}
      ${champ('Email', lienMail(e[r.email]), true)}${champ('Adresse', adr(e[r.adresse]).label)}
      ${voitFamille() ? champ('Situation familiale', e[r.situationFam]) : ''}${infosRespHTML(e, n)}</div></div>`;
  }).join('') || '<div class="vide">Aucun responsable renseigné (élève majeur en charge de sa pension ?).</div>') + autresReponsesHTML(e, 'familles'),
  scolarite: e => `<h2 class="section">Cette année</h2><div class="grille">
    ${champ('Classe', e[COL.classe])}${champ('Régime', e[COL.regime])}</div>
    <p class="note" style="margin-top:8px">La langue vivante et les options se trouvent dans l’onglet Vie scolaire.</p>
    <h2 class="section">Parcours</h2><div class="grille">
    ${champ('Établissement d’origine', etab(e))}${champ('Classe fréquentée', e[COL.classeOrigine])}${champ('Diplôme obtenu', e[COL.diplome])}</div>
    <h2 class="section">Suivi de l’année (pensions)</h2><div class="grille">
    ${champ('Statut', statutEleve(e))}${champ('Date d’arrivée', e[P.arrivee] || (estInscrit(e) ? `Rentrée (${DATE_RENTREE})` : ''))}
    ${champ('Date de sortie', e[P.sortie])}${champ('Motif de sortie', e[P.motif])}${champ('Boursier', e[P.boursier])}</div>
    ${cas(e).length ? `<p class="note" style="margin-top:12px"><b>Cas particulier :</b> ${esc(cas(e).join(' ; '))}</p>` : ''}` + autresReponsesHTML(e, 'scolarite'),
  vie: e => `<h2 class="section">Langue vivante et options</h2>
    <div class="grille" style="margin-bottom:6px"><label class="champ"><div class="lbl">Langue vivante</div>
      <select data-lv-fiche>${[...new Set(['', ...languesProposees(), ...S.eleves.map(x => x[COL.lv]).filter(Boolean), e[COL.lv] || ''])].map(v => `<option value="${esc(v)}" ${(e[COL.lv] || '') === v ? 'selected' : ''}>${esc(v || '—')}</option>`).join('')}</select></label></div>
    <div class="cases" style="margin-bottom:6px">${OPTIONS.map(([k, l]) => `<label><input type="checkbox" data-opt-fiche="${esc(k)}" ${String(e[COL.options] || '').includes(k) ? 'checked' : ''}>${esc(l)}</label>`).join('')}</div>
    <p class="note" id="vie-options-note" style="margin:0 0 4px">${esc(noteOptionsMax())}</p>
    ${peutModifier('Administration') ? reglagesOptionsHTML() : ''}
    <h2 class="section">Autorisations</h2>
    <ul class="autorisations">${AUTS.map(a => !concerne(e, a.c) ? `<li class="non-concerne"><span class="rep nr" style="width:70px;margin-right:10px">n/c</span><span>${esc(a.long)} <em class="note">(non concerné${raisonNonConcerne(a.c)})</em></span></li>` : `<li><select data-aut="${esc(a.c)}" class="sel-aut ${({ Oui: 'oui', Non: 'non' })[repAut(e[a.c], e, a.c)] || 'nr'}" aria-label="${esc(a.long)}">
      ${[['', '—'], ['Oui', 'Oui'], ['Non', 'Non']].map(([v, l]) => `<option value="${v}" ${repAut(e[a.c], e, a.c) === v ? 'selected' : ''}>${l}</option>`).join('')}</select><span>${esc(a.long)}</span></li>`).join('')}</ul>
    ${estCategorie(e, 'interne', 'interne-externe') ? `<p class="note" style="margin-top:12px">Chambre à l’internat : <strong>${esc(vsco(e).Chambre || 'non attribuée')}</strong>${vsco(e).Remarque ? ` · ${esc(vsco(e).Remarque)}` : ''}</p>` : ''}
    <div class="actions" style="margin-top:14px"><button class="bouton" id="vie-enregistrer" disabled>Enregistrer la vie scolaire</button><span class="note" id="vie-etat" style="margin:0"></span></div>
    ${peutVoirServiceDsc('viesco') && piecesService('viesco').length ? `<h2 class="section">Pièces du dossier scolaire</h2>${piecesDetaillees(e, 'viesco')}
      <p class="note">Rangées avec le secrétariat (Dossier scolaire) : un clic sur une gommette ouvre le document numérisé.</p>` : ''}` + autresReponsesHTML(e, 'vie'),
  // Dossier scolaire de l'élève (alpha 0.63) : toutes ses pièces, rubrique par rubrique, et ses pièces annexes
  dossier: e => { const R = refDossier(), A = (S.dscAnnexes && S.dscAnnexes.get(String(e[COL.dossier])) || []).filter(r => peutVoirServiceDsc(r.Service)), b = bilanEleve(e, R.pieces.filter(p => peutVoirServiceDsc(servicePiece(R, p))));
    return `<div class="actions" style="margin-bottom:6px"><span class="anneau-dsc${b.complet ? ' complet' : ''}" style="--a:${b.total ? Math.round(b.ok / b.total * 360) : 0}deg">${b.complet ? '✓' : `${b.ok}/${b.total}`}</span>
      <span>${b.complet ? 'Dossier complet' : `${b.ok} pièce${b.ok > 1 ? 's' : ''} reçue${b.ok > 1 ? 's' : ''} sur ${b.total}`}${b.manque.length ? ` · manquent : ${esc(b.manque.map(p => p.nom).join(', '))}` : ''}</span><span style="flex:1"></span>
      ${peutVoir('dossier') ? `<button class="bouton second petit" data-dsc-voir="${idSur(e.id)}">Voir avec sa classe</button>` : ''}</div>
      ${R.rubriques.filter(r => R.pieces.some(p => p.rubrique === r.id && peutVoirServiceDsc(servicePiece(R, p)))).map(r => `<h2 class="section" style="color:${esc(couleurSure(r.couleur))}">${esc(r.nom)}</h2>${piecesDetaillees(e, null, p => p.rubrique === r.id)}`).join('')}
      <h2 class="section">Pièces annexes</h2>${A.length ? `<ul class="annexes-liste">${A.map(r => `<li><span class="annexe-ico" aria-hidden="true"></span><span class="annexe-infos">${lienSur(r.Lien) ? `<a class="annexe-nom" href="${esc(lienSur(r.Lien))}" target="_blank" rel="noopener">${esc(r.Libelle || 'Document')} ↗</a>` : `<span class="annexe-nom">${esc(r.Libelle || 'Document')}</span>`}
        <span class="annexe-meta">Visible par : ${esc(visibiliteAnnexe(r.Service))}${r.Note ? ` · « ${esc(r.Note)} »` : ''}</span></span></li>`).join('')}</ul>` : '<p class="note">Aucune pièce annexe.</p>'}
      ${peutCompleterDossier() ? `<button class="bouton second petit" data-dsc-annexes="${idSur(e.id)}">${A.length ? 'Gérer les pièces annexes' : '＋ Ajouter une pièce annexe'}</button>` : ''}`; },
  // alpha 0.73.3 : famille protégée « besoins » ; une colonne absente (refusée par Grist ou question manquante) n'est jamais lue « Non »
  besoins: e => (voitBesoins() ? `<div class="grille">
    ${champ('PAP', besoinLu('pap') ? besoinDepuis(e, COL.pap, COL.papDebut) : NON_COMMUNIQUE)}
    ${champ('PAI', besoinLu('pai') ? ouiNon(e[COL.pai]) : NON_COMMUNIQUE)}
    ${champ('PPS', besoinLu('pps') ? besoinDepuis(e, COL.pps, COL.ppsDebut) : NON_COMMUNIQUE)}
    ${champ('Aménagement d’épreuve déjà obtenu', besoinLu('amenagement') ? ouiNon(e[COL.amenagement]) : NON_COMMUNIQUE)}</div>`
    : '<p class="note">PAP, PAI, PPS et aménagements d’épreuve : non communiqués avec ton profil (droit « Besoins particuliers »).</p>') + `
    <p class="note">Le détail médical (antécédents, traitements, allergies) n’est pas affiché ici : seuls les profils qui ont le droit « Données médicales » (par défaut le CPE, l’infirmerie et l’administration) le consultent, à l’infirmerie ou dans les données source.</p>` + autresReponsesHTML(e, 'besoins'),
};

// ----- Formulaire « Modifier les données » de la fiche élève (P114 : venu du module 09 ; moteur des corrections : module 5 ter) -----
function champsEdition(e) {
  const classes = [...new Set([...ORDRE_CLASSES, ...S.eleves.map(x => x[COL.classe]).filter(Boolean)])].sort(triClasses);
  const L = [
    ['Identité', COL.nom, 'Nom'], ['Identité', COL.prenom, 'Prénom'], ['Identité', COL.prenomsCI, 'Prénoms (état civil)'],
    ['Identité', COL.civilite, 'Civilité', ['M', 'Mme']], ['Identité', COL.naissance, 'Date de naissance', 'date'],
    ['Identité', COL.lieuNaissance, 'Commune de naissance'], ['Identité', COL.nationalite, 'Nationalité'],
    ['Scolarité', COL.classe, 'Classe', classes], ['Scolarité', COL.regime, 'Régime', listeRegimes()],
    ['Contact élève', COL.tel, 'Téléphone élève'], ['Contact élève', COL.email, 'Email élève'], ['Contact élève', COL.adresse, 'Adresse élève', 'adresse'],
  ];
  [1, 2, 3].forEach(n => { const r = RESP(n), g = `Responsable ${n}`;
    L.push([g, r.lien, `${g} : lien`], [g, r.civilite, `${g} : civilité`, ['M', 'Mme']], [g, r.nom, `${g} : nom`], [g, r.prenom, `${g} : prénom`],
      [g, r.tel, `${g} : téléphone`], [g, r.telPro, `${g} : téléphone pro`], [g, r.email, `${g} : email`], [g, r.adresse, `${g} : adresse`, 'adresse']); });
  return L.map(([groupe, c, label, type]) => ({ groupe, col: c, label, type, valeur: valeurAffichee(e, c) }));
}
// Valeur saisie dans le formulaire (une adresse est recomposée à partir de ses trois morceaux)
function lireSaisie(racine, c, e) {
  if (ADRESSE_COLS.has(c)) { const q = p => { const el = racine.querySelector(`[data-adr="${c}"][data-part="${p}"]`); return el ? el.value : ''; };
    return racine.querySelector(`[data-adr="${c}"]`) ? adrJSON(q('rue'), q('cp'), q('ville'), e[c]) : valeurAffichee(e, c); }
  const el = racine.querySelector(`[data-col="${c}"]`); return el ? el.value.trim() : '';
}

function formulaireEdition(e) {
  const champs = champsEdition(e), groupes = [...new Set(champs.map(c => c.groupe))];
  const saisie = c => {
    if (c.type === 'adresse') { const p = adrParts(e[c.col]);
      return `<div class="saisie-adresse"><input type="text" data-adr="${c.col}" data-part="rue" value="${esc(p.rue)}" placeholder="N° et rue, lieu-dit">
        <input type="text" data-adr="${c.col}" data-part="cp" value="${esc(p.cp)}" placeholder="Code postal" inputmode="numeric">
        <input type="text" data-adr="${c.col}" data-part="ville" value="${esc(p.ville)}" placeholder="Commune"></div>`; }
    if (Array.isArray(c.type)) { const opts = c.valeur && !c.type.includes(c.valeur) ? [c.valeur, ...c.type] : c.type;
      return `<select data-col="${c.col}"><option value=""></option>${opts.map(o => `<option ${o === c.valeur ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`; }
    return `<input type="text" data-col="${c.col}" value="${esc(c.valeur)}" ${c.type === 'date' ? 'placeholder="jj/mm/aaaa"' : ''}>`;
  };
  return `<p class="aide">Les données d’origine (${SERVICE_INSCRIPTION}) ne sont pas écrasées : chaque changement est enregistré comme une correction, visible et annulable dans « Modifications ».</p>
    ${groupes.map(g => `<fieldset><legend>${esc(g)}</legend>
      <div class="grille">${champs.filter(c => c.groupe === g).map(c => `<label class="champ${c.type === 'adresse' ? ' champ-large' : ''}"><div class="lbl">${esc(c.label.replace(/^Responsable \d : /, ''))}</div>${saisie(c)}</label>`).join('')}</div>
      ${g === 'Scolarité' ? `<label class="champ" style="display:block;margin-top:12px"><div class="lbl">Date d’effet d’un changement de classe ou de régime</div>
        <input type="text" id="ed-effet" value="${esc(aujourdhui())}" placeholder="jj/mm/aaaa" style="max-width:160px"></label>` : ''}</fieldset>`).join('')}
    <fieldset><legend>Statut dans l’établissement</legend><div class="grille">
      <label class="champ"><div class="lbl">Statut</div><select data-col="${P.statut}">
        ${[['', 'Inscrit'], [DEMISSION, 'Démissionnaire'], [NON_VENU, 'Non venu']].map(([v, l]) => `<option value="${v}" ${(e[P.statut] || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="champ"><div class="lbl">Date de sortie</div><input type="text" data-col="${P.sortie}" value="${esc(e[P.sortie] || '')}" placeholder="jj/mm/aaaa"></label>
      <label class="champ"><div class="lbl">Motif de sortie</div><input type="text" data-col="${P.motif}" value="${esc(e[P.motif] || '')}"></label>
      <label class="champ"><div class="lbl">Date d’arrivée (si après la rentrée)</div><input type="text" data-col="${P.arrivee}" value="${esc(e[P.arrivee] || '')}" placeholder="jj/mm/aaaa"></label>
      <label class="champ"><div class="lbl">Boursier${bool(e[COL.bourse]) ? ' (demande déposée)' : ''}</div><select data-col="${P.boursier}">
        ${['', 'Oui', 'Non'].map(v => `<option value="${v}" ${(e[P.boursier] || '') === v ? 'selected' : ''}>${v || 'Non renseigné'}</option>`).join('')}</select></label>
    </div></fieldset>
    <div class="actions"><button class="bouton" id="ed-valider">Enregistrer les modifications</button><button class="bouton second" id="ed-fermer">Annuler</button></div>`;
}

function brancherEdition(e) {
  $('#ed-fermer').addEventListener('click', () => { S.edition = false; afficherFiche(); });
  $('#ed-valider').addEventListener('click', () => {
    const lire = c => lireSaisie($('#fiche'), c, e);
    const effet = $('#ed-effet').value.trim();
    const sortie = lire(P.sortie), arrivee = lire(P.arrivee);
    // Saisir une date de sortie suffit : l'élève devient démissionnaire et sort de sa classe
    // (si l'élève était déjà sorti et qu'on repasse le statut à « Inscrit », c'est une réintégration : la date est alors ignorée)
    const statut = lire(P.statut) || (sortie && !e[P.statut] ? DEMISSION : '');
    const naissance = lire(COL.naissance);
    if (naissance && !dmy(naissance)) return erreur('Date de naissance : utilise le format jj/mm/aaaa.');
    if (statut === DEMISSION && !dmy(sortie)) return erreur('Pour un démissionnaire, indique la date de sortie (jj/mm/aaaa).');
    if (sortie && !dmy(sortie)) return erreur('Date de sortie : utilise le format jj/mm/aaaa.');
    if (arrivee && !dmy(arrivee)) return erreur('Date d’arrivée : utilise le format jj/mm/aaaa.');
    if (effet && !dmy(effet)) return erreur('Date d’effet : utilise le format jj/mm/aaaa.');
    erreur('');
    const changes = champsEdition(e).map(c => ({ col: c.col, champ: c.label, valeur: lire(c.col),
      effet: c.col === COL.classe || c.col === COL.regime ? effet : '' }));
    changes.push({ col: P.statut, champ: 'Statut', valeur: statut },
      { col: P.sortie, champ: 'Date de sortie', valeur: statut ? sortie : '' },
      { col: P.motif, champ: 'Motif de sortie', valeur: statut ? lire(P.motif) : '' },
      { col: P.arrivee, champ: 'Date d’arrivée', valeur: arrivee },
      { col: P.boursier, champ: 'Boursier', valeur: lire(P.boursier) });
    if (arrivee && sortie && dmy(sortie) < dmy(arrivee)) return erreur('La date de sortie est antérieure à la date d’arrivée.');
    if (!statut && !e[P.statut] && lire(P.motif)) return erreur('Un motif de sortie est saisi sans date de sortie : indique la date de sortie ou efface le motif.');
    const actions = actionsModif(e, changes, 'Modification manuelle (fiche élève)');
    lancer(actions, statut === DEMISSION && e[P.statut] !== DEMISSION ? 'Élève sorti de la classe (démissionnaire)' : statut === NON_VENU && e[P.statut] !== NON_VENU ? 'Élève marqué non venu' : actions.length ? 'Fiche mise à jour' : 'Aucun changement');
  });
}

// ----- Fiche élève en PDF (limitée à ce que le profil peut voir ; P118 : venue du module 20) -----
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
  exporterPDF({ modele: 'fiche-eleve', nom: `Fiche ${maj(e[COL.nom])} ${e[COL.prenom] || ''}`.trim(), titre: nomPrenomEleve(e), paysage: false, compact: true,
    sousTitre: `${e[COL.classe] || 'Classe non renseignée'} · ${e[COL.regime] || ''} · dossier n°${e[COL.dossier]} · ${statutEleve(e)} · informations visibles avec le profil « ${S.profil || 'tous droits'} »`, sections });
}

// ----- Vue « Effectifs » (reprend le tableau d'effectif du lycée) -----
// Effectif à une date : même calcul que le tableau (photoAu), pour que la tuile d'un mois et le tableau ouvert à cette date donnent le même total
// P88 : les effectifs déjà comptés sont gardés, date par date, tant que rien de ce que lit photoAu n'a changé : la liste des élèves (recalculer
// en pose une nouvelle à chaque correction, synchronisation ou annulation), celle des corrections (chargerSuivi en pose une nouvelle), la rentrée et
// la correspondance des colonnes. Par sûreté ils portent aussi la version des données (module 05) : toute lecture ou écriture dans Grist les fait
// recompter. Le mois en cours est compté « à ce jour » : sa date change chaque jour, donc son effectif aussi.
// (L'index « dossier et colonne → correction » de la même proposition est dans correctionDe, module 12, que photoAu appelle.)
let _effectifs = { cle: [], par: new Map() };
const oublierEffectifs = () => { _effectifs = { cle: [], par: new Map() }; };
function effectifAu(D) {
  const cle = [versionDonnees(), S.eleves, S.eleves.length, S.corrections, (S.corrections || []).length, DATE_RENTREE, COL.dossier, COL.regime, COL.classe];
  if (cle.some((x, i) => x !== _effectifs.cle[i])) _effectifs = { cle, par: new Map() };
  const t = D.getTime();
  if (!_effectifs.par.has(t)) _effectifs.par.set(t, photoAu(D).filter(x => x.present).length);
  return _effectifs.par.get(t);
}

// État de chaque élève à une date donnée (classe et régime selon les dates d'effet, arrivée, sortie, non venus)
function photoAu(D) {
  const rentree = dmy(DATE_RENTREE);
  return S.eleves.map(e => {
    const cR = correctionDe(e, COL.regime), cC = correctionDe(e, COL.classe), effR = cR && dmy(cR.Date_effet), effC = cC && dmy(cC.Date_effet);
    const regime = (effR && D < effR ? cR.Valeur_origine : e[COL.regime]) || '', classe = (effC && D < effC ? cC.Valeur_origine : e[COL.classe]) || '';
    const arr = dmy(e[P.arrivee]), so = dmy(e[P.sortie]);
    const nonVenu = e[P.statut] === NON_VENU && D >= rentree, sorti = e[P.statut] === DEMISSION && !!so && so <= D;
    return { e, regime, classe, present: !(arr && arr > D) && !nonVenu && !sorti && !(e[P.statut] === DEMISSION && !so), nonVenu, sorti: sorti || (e[P.statut] === DEMISSION && !so), arrive: !!arr && arr <= D && e[P.statut] !== NON_VENU };
  });
}
// ----- P100 : effectif de fin de mois, mois par mois, pour l'année scolaire en cours (tableau des effectifs ; effectif pluriannuel, module 07) -----
// Pour chaque mois : { m, date: null } s'il n'est pas commencé ; sinon la date retenue (sa fin, ou aujourd'hui pour le mois en cours),
// « courant » et l'effectif à cette date (effectifAu). auj : le jour local, à minuit en temps universel (aujourdhuiUTC), auquel sont comparés le
// début et la fin de chaque mois. P100 (alpha 0.73.13, décision du 8 décembre 2026) : les deux pages prennent « aujourd'hui » de cette seule
// façon. L'effectif pluriannuel comparait à l'instant présent : autour de minuit (surtout outre-mer), un nouveau mois pouvait y paraître plus tôt
// ou plus tard que dans le tableau ; les deux pages changent maintenant de mois au même instant, celui du tableau des effectifs.
function effectifsDesMois(auj = aujourdhuiUTC()) {
  const an = dmy(DATE_RENTREE).getUTCFullYear();
  return MOIS_SCOLAIRES.map((m, i) => {
    const annee = i < 5 ? an : an + 1, mo = (7 + i) % 12;
    const debut = new Date(Date.UTC(annee, mo, 1)), fin = new Date(Date.UTC(annee, mo + 1, 0));
    if (debut > auj) return { m, date: null };
    const courant = fin > auj, date = courant ? auj : fin;
    return { m, date, courant, effectif: effectifAu(date) };
  });
}
const codeRegime = r => r ? String(courtRegime(r)) : '?';   // le libellé court est relu du référentiel des régimes : toujours du texte
// P65 : la couleur d'un régime suit sa catégorie (Administration › Régimes), quel que soit le libellé court choisi par l'établissement ;
// la légende est construite d'après les régimes réglés. Les styles .rg-INT, .rg-DP, .rg-E et .rg-MAP sont ceux d'origine.
const STYLE_CAT_REGIME = { interne: ['INT', [107, 76, 154]], 'demi-pension': ['DP', [31, 90, 61]], externe: ['E', [93, 107, 100]], map: ['MAP', [183, 121, 31]] };
const classeRegime = r => (STYLE_CAT_REGIME[categorieRegime(r)] || ['X'])[0];
const couleurRegimePDF = r => (STYLE_CAT_REGIME[categorieRegime(r)] || [0, [60, 60, 60]])[1];
// Un élément par libellé court : les régimes réglés d'une catégorie colorée, et tout autre régime porté par un élève de la liste (presents).
// Tant que l'établissement n'a que les régimes de départ (REGIMES_CONNUS), la légende reste celle d'origine : les quatre régimes colorés, rien d'autre.
function legendeRegimes(presents = []) {
  const ordre = ['interne', 'demi-pension', 'externe', 'interne-externe', 'map', 'autre'], vus = new Set(presents.filter(Boolean));
  const tous = [...new Set([...listeRegimes(), ...vus])].filter(r => typeof r === 'string' && r), depart = tous.every(r => REGIMES_CONNUS.includes(r));
  const noms = tous.filter(r => STYLE_CAT_REGIME[categorieRegime(r)] || (!depart && vus.has(r)));
  const L = [];
  noms.map((r, i) => [r, i]).sort((a, b) => ordre.indexOf(categorieRegime(a[0])) - ordre.indexOf(categorieRegime(b[0])) || a[1] - b[1]).forEach(([r]) => {
    const code = codeRegime(r), lib = r.toLocaleLowerCase('fr'), deja = L.find(x => x.code === code);
    if (deja) deja.libelle += ` ou ${lib}`; else L.push({ code, classe: classeRegime(r), libelle: lib });
  });
  return L;
}
// ----- P66 : langues proposées et nombre maximal d'options, réglés par l'administration (fiche de l'établissement : « langues », « optionsMax ») -----
// Réglage absent, vide ou mal formé : les valeurs de départ (Anglais et Espagnol, pas de limite d'options). optionsMax 0 : pas de limite.
// P66 (alpha 0.73.13, décision du 8 décembre 2026) : valeur de départ 0, pas de limite, comme avant l'alpha 0.73.8 (elle était de 2). Un nombre
// déjà enregistré par l'établissement (2 compris) reste respecté : pour lever la limite, l'administration y met 0.
const LANGUES_DEFAUT = ['Anglais', 'Espagnol'], OPTIONS_MAX_DEFAUT = 0;
function languesProposees() {
  const l = ETAB && Array.isArray(ETAB.langues) ? [...new Set(ETAB.langues.filter(x => typeof x === 'string').map(x => x.trim().slice(0, 60)).filter(Boolean))].slice(0, 30) : [];
  return l.length ? l : LANGUES_DEFAUT;
}
const optionsMax = () => { const n = ETAB ? ETAB.optionsMax : undefined; return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 20 ? n : OPTIONS_MAX_DEFAUT; };
const nombreEnLettres = n => ['zéro', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six'][n] || String(n);
const noteOptionsMax = () => { const n = optionsMax(), t = nombreEnLettres(n); return n ? `${t[0].toUpperCase()}${t.slice(1)} option${n > 1 ? 's' : ''} au maximum.` : ''; };
// Texte écrit pour une option cochée : celui du référentiel des options s'il en porte un (troisième élément), sinon le texte de départ,
// sinon la réponse la plus fréquente des dossiers qui contient la clé, sinon la clé elle-même
const TEXTES_OPTIONS_DEFAUT = { 'Tir à l': 'Tir à l’arc', 'Langue des Signes': 'Langue des Signes', 'Section Européenne': 'Section Européenne' };
function texteOption(k) {
  const ref = OPTIONS.find(o => o[0] === k);
  if (ref && typeof ref[2] === 'string' && ref[2].includes(k)) return ref[2];
  if (Object.prototype.hasOwnProperty.call(TEXTES_OPTIONS_DEFAUT, k)) return TEXTES_OPTIONS_DEFAUT[k];
  const n = new Map();
  (S.eleves || []).forEach(e => { const v = e[COL.options]; if (vide(v)) return;
    (Array.isArray(v) ? v.filter(x => x !== 'L') : String(v).split(/;|\n|,\s+(?=[A-ZÀ-Ý])/)).map(x => String(x).trim()).filter(x => x.includes(k)).forEach(x => n.set(x, (n.get(x) || 0) + 1)); });
  return ([...n.entries()].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length)[0] || [k])[0];
}
// Petit réglage replié, montré à l'administration sous les options de la fiche (il peut être appelé d'une autre page : mêmes identifiants)
const reglagesOptionsHTML = () => `<details class="note" id="reg-options" style="margin:0 0 6px"><summary>Réglages (administration) : langues proposées, nombre d’options</summary>
    <div class="grille" style="margin-top:6px"><label class="champ"><div class="lbl">Langues proposées (une par ligne)</div><textarea id="reg-langues" rows="3" style="width:100%;font:inherit">${esc(languesProposees().join('\n'))}</textarea></label>
      <label class="champ"><div class="lbl">Nombre maximal d’options (0 = pas de limite)</div><input type="text" inputmode="numeric" id="reg-options-max" value="${optionsMax()}" style="width:70px"></label></div>
    <div class="actions" style="margin-top:6px"><button type="button" class="bouton second" id="reg-options-enregistrer">Enregistrer ces réglages</button>
      <span class="note" style="margin:0">Pour tout l’établissement. La limite ne bloque que les nouvelles saisies ; les langues déjà présentes dans les dossiers restent proposées.</span></div></details>`;
function brancherReglagesOptions(apres = () => {}) {
  const b = $('#reg-options-enregistrer'); if (!b) return;
  b.addEventListener('click', async () => {
    // la fiche est redessinée après l'enregistrement : une saisie de vie scolaire en attente serait perdue, on la fait enregistrer d'abord
    const ve = $('#vie-enregistrer'); if (ve && !ve.disabled) return erreur('Enregistre d’abord la vie scolaire de l’élève : ce réglage redessine la fiche, tes modifications en attente seraient perdues.');
    const brut = $('#reg-options-max').value.trim(), n = Number(brut);
    if (!/^\d{1,2}$/.test(brut) || n > 20) return erreur('Nombre maximal d’options : un nombre entier de 0 à 20 (0 = pas de limite).');
    const langues = [...new Set($('#reg-langues').value.split('\n').map(x => x.trim().slice(0, 60)).filter(Boolean))].slice(0, 30);
    erreur('');
    const avant = { langues: ETAB.langues, optionsMax: ETAB.optionsMax };
    if (await ecrireEtab({ langues, optionsMax: n })) etat('Réglages des langues et des options enregistrés');
    else Object.keys(avant).forEach(k => { if (avant[k] === undefined) delete ETAB[k]; else ETAB[k] = avant[k]; });   // écriture refusée : la mémoire revient à ce qui est enregistré
    apres();
  });
}

function vueEffectifs() {
  if (S.modeEleves === 'liste') return vueListeGenerale();
  const anneeSco = anneeScolaire(), auj = aujourdhuiUTC();   // P101 : « 2026-2027 », pour le titre et le PDF
  const D = S.effDate ? new Date(S.effDate + 'T00:00:00Z') : auj, passe = D < auj;
  const photo = photoAu(D);
  const connues = new Set(EFFECTIFS.map(c => c[0]));
  const lignesClasses = [...EFFECTIFS, ...[...new Set(photo.map(x => x.classe).filter(c => c && !connues.has(c)))].map(c => [c, c])];
  const compte = (l, f) => l.filter(f).length;
  const calc = l => {
    const ins = l.filter(x => x.present), r = { eff: ins.length };
    [['dp', 'demi-pension'], ['int', 'interne'], ['ext', 'externe']].forEach(([k, v]) => { const de = x => categorieRegime(x.regime) === v;
      r[k + 'F'] = compte(ins, x => de(x) && sexe(x.e) === 'F'); r[k + 'G'] = compte(ins, x => de(x) && sexe(x.e) === 'G');
      r[k] = compte(ins, de); });
    r.pasRentre = compte(l, x => x.nonVenu); r.coursAnnee = compte(l, x => x.sorti);
    r.demTot = r.pasRentre + r.coursAnnee; r.arrives = compte(l, x => x.arrive);
    r.boursiers = compte(ins, x => boursier(x.e)); r.F = compte(ins, x => sexe(x.e) === 'F'); r.G = compte(ins, x => sexe(x.e) === 'G');
    r.map = compte(ins, x => categorieRegime(x.regime) === 'map');
    return r;
  };
  const lignes = lignesClasses.map(([c, court]) => ({ c, court, ...calc(photo.filter(x => x.classe === c)) }));
  const T = calc(photo);
  const pct = (n, d) => d ? `${Math.round(n / d * 100)} %` : '–';
  const cellule = (n, cls = '') => `<td class="${cls}">${n}</td>`;
  const bourse = (x, c) => c && estPostBac(c) ? '/' : x.boursiers;
  const mois = effectifsDesMois(auj).map(({ m, date, courant, effectif }) => (!date ? { m, v: '' }
    : { m, v: `${effectif}`, iso: isoJ(date), courant, n: courant ? 'à ce jour' : `au ${date.toLocaleDateString('fr-FR', { timeZone: 'UTC' })}` }));
  const demandes = S.eleves.filter(e => estInscrit(e) && bool(e[COL.bourse])).length;
  const dateFr = D.toLocaleDateString('fr-FR', { timeZone: 'UTC' });

  $('#vue').innerHTML = `<div class="page" style="max-width:1250px">
    <div class="actions" style="margin-bottom:14px">
      <h1 style="margin:0">Effectif ${anneeSco}</h1>
      <span class="eff-total">Effectif total <b>${T.eff}</b> au ${dateFr}</span>
      <span style="flex:1"></span>
      <button class="bouton second" id="eff-pdf">PDF du tableau</button>
      <button class="bouton second" id="eff-csv">CSV</button>
      <button class="bouton second" id="vers-liste">Liste par classe</button>
      <button class="bouton" id="vers-fiches">Fiches élèves</button>
    </div>
    ${passe ? `<div class="import-zone" style="border-style:solid;background:#eef4fb"><span><strong>État des effectifs au ${dateFr}</strong> (fin de mois) : classes et régimes de l’époque, arrivées, démissions et non venus jusqu’à cette date.</span>
      <button class="bouton" id="eff-aujourdhui">Revenir à aujourd’hui</button></div>` : ''}
    <p class="aide">Clique sur une classe pour afficher sa liste d’élèves, ou sur un mois (en bas) pour voir les effectifs tels qu’ils étaient à la fin de ce mois. « Pas rentré » = élèves marqués non venus, « Cours d’année » = démissionnaires.</p>
    <div class="conteneur-table"><table class="eff">
      <thead><tr><th rowspan="2" class="cl">Classes</th><th rowspan="2">Effectif</th>
        <th colspan="3">Demi-pensionnaires</th><th colspan="3">Internes</th><th colspan="3">Externes</th>
        <th colspan="3" class="dem">Démissionnaires</th><th rowspan="2" class="arr">Arrivés en cours d’année</th><th rowspan="2">Boursiers</th></tr>
        <tr>${'<th>Filles</th><th>Garçons</th><th>Total</th>'.repeat(3)}<th class="dem">Pas rentré</th><th class="dem">Cours d’année</th><th class="dem">Total</th></tr></thead>
      <tbody>${lignes.map(x => `<tr>
        <td class="cl"><button class="lien-eleve" data-classe="${esc(x.c)}"><span class="pastille" style="background:${couleurClasse(x.c)}"></span>${esc(x.court)}</button></td>
        ${cellule(x.eff, 'fort')}${cellule(x.dpF)}${cellule(x.dpG)}${cellule(x.dp, 'fort')}${cellule(x.intF)}${cellule(x.intG)}${cellule(x.int, 'fort')}
        ${cellule(x.extF)}${cellule(x.extG)}${cellule(x.ext, 'fort')}${cellule(x.pasRentre, 'dem')}${cellule(x.coursAnnee, 'dem')}${cellule(x.demTot, 'dem fort')}
        ${cellule(x.arrives, 'arr')}${cellule(bourse(x, x.c))}</tr>`).join('')}</tbody>
      <tfoot><tr><td class="cl">TOTAUX</td>${cellule(T.eff, 'fort rouge')}${cellule(T.dpF)}${cellule(T.dpG)}${cellule(T.dp)}${cellule(T.intF)}${cellule(T.intG)}${cellule(T.int)}
        ${cellule(T.extF)}${cellule(T.extG)}${cellule(T.ext)}${cellule(T.pasRentre, 'dem')}${cellule(T.coursAnnee, 'dem')}${cellule(T.demTot, 'dem')}${cellule(T.arrives, 'arr')}${cellule(T.boursiers)}</tr></tfoot>
    </table></div>
    <div class="chiffres" style="margin-top:16px">
      <div class="chiffre"><b>${T.F}</b><span>filles (${pct(T.F, T.eff)})</span></div>
      <div class="chiffre"><b>${T.G}</b><span>garçons (${pct(T.G, T.eff)})</span></div>
      <div class="chiffre"><b>${pct(T.dp, T.eff)}</b><span>demi-pensionnaires</span></div>
      <div class="chiffre"><b>${pct(T.int, T.eff)}</b><span>internes</span></div>
      <div class="chiffre"><b>${pct(T.ext, T.eff)}</b><span>externes</span></div>
      <div class="chiffre"><b>${pct(T.boursiers, T.eff)}</b><span>boursiers (${T.boursiers})</span></div>
    </div>
    ${T.map ? `<p class="note">Dont ${T.map} maître${T.map > 1 ? 's' : ''} au pair (MAP), compté${T.map > 1 ? 's' : ''} dans l’effectif mais dans aucune colonne de régime.</p>` : ''}
    ${(() => { const autres = T.eff - T.dp - T.int - T.ext - T.map; if (autres <= 0) return '';
      const det = compter(photo.filter(x => x.present && !['demi-pension', 'interne', 'externe', 'map'].includes(categorieRegime(x.regime))), x => x.regime || 'régime non renseigné').map(([r, n]) => `${n} ${esc(r.toLowerCase())}`).join(', ');
      return `<p class="note">Dont ${autres} élève${autres > 1 ? 's' : ''} hors des trois colonnes de régime (${det}), compté${autres > 1 ? 's' : ''} dans l’effectif.</p>`; })()}
    ${(() => { const sansDate = S.eleves.filter(e => e[P.statut] === DEMISSION && !dmy(e[P.sortie])); return sansDate.length ? `<p class="note" style="color:var(--rouge)">⚠ ${sansDate.length} démissionnaire${sansDate.length > 1 ? 's' : ''} sans date de sortie (${sansDate.slice(0, 6).map(e => esc(nomPrenomEleve(e))).join(', ')}${sansDate.length > 6 ? '…' : ''}) : sorti${sansDate.length > 1 ? 's' : ''} de l’effectif de tous les mois. Renseigne la date dans la fiche pour un effectif mensuel exact.</p>` : ''; })()}
    ${T.boursiers ? '' : `<p class="note">Aucun boursier renseigné pour l’instant : ouvre une classe pour les cocher (${demandes} élèves inscrits ont déposé une demande de bourse sur ${SERVICE_INSCRIPTION}).</p>`}
    <h2 class="section">Effectif mensuel</h2>
    <div class="eff-mois">${mois.map(x => x.iso ? `<button class="chiffre mois-btn" data-mois="${x.courant ? '' : x.iso}" aria-pressed="${(x.courant && !passe) || (!x.courant && S.effDate === x.iso)}"><span>${x.m}</span><b>${x.v}</b><span class="note" style="margin:0">${x.n}</span></button>`
      : `<div class="chiffre"><span>${x.m}</span><b>–</b></div>`).join('')}</div>
    <p class="note">L’effectif mensuel est calculé à la fin de chaque mois à partir des dates d’arrivée, de démission et des non venus (comptés en août). Clique sur un mois pour afficher le tableau à cette date.</p>
  </div>`;
  $('#vers-fiches').addEventListener('click', () => { S.modeEleves = 'fiches'; vueEleves(); });
  $('#vers-liste').addEventListener('click', () => { S.modeEleves = 'liste'; vueEleves(); });
  if ($('#eff-aujourdhui')) $('#eff-aujourdhui').addEventListener('click', () => { S.effDate = null; vueEffectifs(); });
  $('#vue').querySelectorAll('[data-mois]').forEach(b => b.addEventListener('click', () => { S.effDate = b.dataset.mois || null; vueEffectifs(); }));
  $('#vue').querySelectorAll('[data-classe]').forEach(b => b.addEventListener('click', () => { S.classeListe = b.dataset.classe; vueEleves(); }));
  const ligneX = x => [x.court, x.eff, x.dpF, x.dpG, x.dp, x.intF, x.intG, x.int, x.extF, x.extG, x.ext, x.pasRentre, x.coursAnnee, x.demTot, x.arrives, x.c ? bourse(x, x.c) : x.boursiers];
  $('#eff-csv').addEventListener('click', () => telechargerCSV(`Effectif_${dateFr.replace(/\//g, '-')}`,
    ['Classe', 'Effectif', 'DP filles', 'DP garçons', 'DP total', 'Internes filles', 'Internes garçons', 'Internes total', 'Externes filles', 'Externes garçons', 'Externes total',
      'Pas rentré', 'Démission cours d’année', 'Démissionnaires total', 'Arrivés en cours d’année', 'Boursiers'], [...lignes, { court: 'TOTAUX', ...T }].map(ligneX)));
  $('#eff-pdf').addEventListener('click', () => exporterPDF({ modele: 'effectifs', nom: `Effectif ${dateFr}`, titre: `EFFECTIF ${anneeSco}`, sousTitre: `Effectif total ${T.eff} au ${dateFr} · « Pas rentré » = non venus, « Cours d’année » = démissionnaires`, compact: true,
    sections: [
      { entetes: ['Classes', 'Effectif', 'DP filles', 'DP garçons', 'DP total', 'INT filles', 'INT garçons', 'INT total', 'Ext. filles', 'Ext. garçons', 'Ext. total', 'Pas rentré', 'Cours d’année', 'Dém. total', 'Arrivés', 'Boursiers'],
        lignes: lignes.map(x => ligneX(x).map(String)), pied: ligneX({ court: 'TOTAUX', ...T }).map(String), droite: [...Array(15).keys()].map(i => i + 1), largeurs: { 0: 30 } },
      { titre: 'Synthèse', entetes: ['Filles', 'Garçons', 'Demi-pensionnaires', 'Internes', 'Externes', 'Boursiers'],
        lignes: [[`${T.F} (${pct(T.F, T.eff)})`, `${T.G} (${pct(T.G, T.eff)})`, pct(T.dp, T.eff), pct(T.int, T.eff), pct(T.ext, T.eff), `${pct(T.boursiers, T.eff)} (${T.boursiers})`]] },
      { titre: 'Effectif mensuel', entetes: MOIS_SCOLAIRES, lignes: [mois.map(x => x.v || '-')] }] }));
}

// ----- Liste générale : tous les élèves par classe, régime et sexe en couleur (tient sur une page en PDF) -----
// P33 : le sexe est aussi donné par une lettre (F ou G), lisible en noir et blanc ; la liste reprend la date choisie dans le tableau des effectifs
function vueListeGenerale() {
  const auj = aujourdhuiUTC(), D = S.effDate ? new Date(S.effDate + 'T00:00:00Z') : auj, passe = D < auj, dateFr = D.toLocaleDateString('fr-FR', { timeZone: 'UTC' });
  const photo = photoAu(D).filter(x => x.present);
  const lettreSexe = e => ({ F: 'F', G: 'G' })[sexe(e)] || '';
  const connues = new Set(EFFECTIFS.map(c => c[0]));
  const classes = [...EFFECTIFS.map(c => c[0]), ...[...new Set(photo.map(x => x.classe).filter(c => c && !connues.has(c)))]].map(c => ({ c, l: photo.filter(x => x.classe === c).sort((a, b) => String(a.e[COL.nom]).localeCompare(String(b.e[COL.nom]), 'fr')) })).filter(g => g.l.length);
  const F = photo.filter(x => sexe(x.e) === 'F').length, G = photo.filter(x => sexe(x.e) === 'G').length;
  $('#vue').innerHTML = `<div class="page" style="max-width:none">
    <div class="actions" style="margin-bottom:10px"><h1 style="margin:0">Liste des élèves par classe</h1><span class="eff-total">${photo.length} élèves au ${dateFr}</span>
      <span style="flex:1"></span><button class="bouton second" id="lg-pdf">PDF (une page)</button><button class="bouton second" id="vers-effectifs-lg">Tableau des effectifs</button><button class="bouton" id="vers-fiches-lg">Fiches élèves</button></div>
    ${passe ? `<div class="import-zone" style="border-style:solid;background:#eef4fb"><span><strong>Liste au ${dateFr}</strong> : c’est la date choisie dans le tableau des effectifs (classes, régimes, arrivées et départs à cette date).</span>
      <button class="bouton" id="lg-aujourdhui">Revenir à aujourd’hui</button></div>` : ''}
    <p class="legende-lg"><span class="sx-F"><b>F</b>, nom en rose : fille</span> · <span class="sx-G"><b>G</b>, nom en bleu : garçon</span> · Régime : ${legendeRegimes(photo.map(x => x.regime)).map(r => `<span class="rg rg-${r.classe}">${esc(r.code)}</span> ${esc(r.libelle)}`).join(' ')}</p>
    <div class="liste-generale">${classes.map(g => `<section class="bloc-classe" style="--c:${couleurClasse(g.c)}"><h3><span>${esc(courtClasse(g.c))}</span><span>${g.l.length}</span></h3>
      <ul>${g.l.map(x => `<li><button class="lien-eleve sx-${sexe(x.e) || 'X'}" data-fiche-lg="${idSur(x.e.id)}">${esc(maj(x.e[COL.nom]))} ${esc(x.e[COL.prenom] || '')}</button><span style="display:inline-flex;gap:6px;align-items:baseline">${lettreSexe(x.e) ? `<span class="lettre-sexe" title="${lettreSexe(x.e) === 'F' ? 'Fille' : 'Garçon'}">${lettreSexe(x.e)}</span>` : ''}<span class="rg rg-${classeRegime(x.regime)}">${esc(codeRegime(x.regime))}</span></span></li>`).join('')}</ul></section>`).join('')}</div>
    <div class="chiffres" style="margin-top:14px"><div class="chiffre"><b>${F}</b><span>filles</span></div><div class="chiffre"><b>${G}</b><span>garçons</span></div><div class="chiffre"><b>${photo.length}</b><span>élèves</span></div></div>
  </div>`;
  $('#vers-fiches-lg').addEventListener('click', () => { S.modeEleves = 'fiches'; vueEleves(); });
  $('#vers-effectifs-lg').addEventListener('click', () => { S.modeEleves = 'effectifs'; vueEleves(); });
  $('#vue').querySelectorAll('[data-fiche-lg]').forEach(b => b.addEventListener('click', () => ouvrirFiche(Number(b.dataset.ficheLg))));
  if ($('#lg-aujourdhui')) $('#lg-aujourdhui').addEventListener('click', () => { S.effDate = null; vueListeGenerale(); });
  $('#lg-pdf').addEventListener('click', () => pdfListeGenerale(classes, F, G, photo.length, passe ? dateFr : ''));
}
// dateListe : date de la liste quand elle n'est pas celle du jour (jj/mm/aaaa), rappelée dans le titre et le nom du fichier
async function pdfListeGenerale(classes, F, G, total, dateListe = '') {
  try {
    etat('Préparation du PDF…'); await chargerJsPDF();
    // P120 : fabriqué par pdfAvecPolice (une seconde fois, avec la police complète, si un texte en a besoin). Le titre (modèle relu de Grist) est
    // lu avant : la fabrication reste synchrone, aucun autre PDF ne peut se glisser pendant qu'elle compte les lettres (relecture, alpha 0.73.11)
    const titre = await titreModele('liste-classes', `${titreEtab()} · Élèves par classe ${anneeScolaire()}`);
    const doc = await pdfAvecPolice(() => {
      const doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), mx = 8, haut = 16, bas = H - 12;
      const coul = { F: [168, 67, 107], G: [29, 111, 163] }, legende = legendeRegimes(classes.flatMap(g => g.l.map(x => x.regime)));
      // Placement en colonnes : on cherche la plus grande hauteur de ligne qui fait tout tenir sur la page
      const placer = (lh, nc) => {
        const cap = Math.floor((bas - haut) / lh), cols = [[]]; let reste = cap;
        for (const g of classes) {
          let i = 0, suite = false;
          while (i < g.l.length) {
            if (reste < 3) { cols.push([]); reste = cap; }
            const n = Math.min(g.l.length - i, reste - 2.2 < 1 ? 0 : Math.floor(reste - 2.2));
            if (n <= 0) { cols.push([]); reste = cap; continue; }
            cols[cols.length - 1].push({ g, de: i, a: i + n, suite }); reste -= n + 2.2 + 0.5; i += n; suite = true;
          }
        }
        return cols.length <= nc ? cols : null;
      };
      let lh = 4.2, nc = 5, cols = null;
      for (; lh >= 2.3 && !cols; lh -= 0.1) for (nc = 5; nc <= 7 && !cols; nc++) cols = placer(lh, nc);
      lh += 0.1;
      if (!cols) { lh = 2.3; for (nc = 8; nc <= 40 && !cols; nc++) cols = placer(lh, nc); }   // très gros effectif : colonnes plus étroites plutôt qu'un échec
      if (!cols) throw new Error('trop d’élèves pour une seule page');
      nc = cols.length;
      const cw = (W - 2 * mx) / Math.max(nc, 5), taille = Math.min(8.5, lh / 0.3528 * 0.82);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(20);
      doc.text(pdfTexte(titre + (dateListe ? ` · au ${dateListe}` : '')), mx, 9);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(90);
      doc.text(pdfTexte(`Filles ${F} · Garçons ${G} · Total ${total} · F fille (nom en rose), G garçon (nom en bleu) · ${legende.map(r => `${r.code} ${r.libelle}`).join(', ')}`), mx, 13);
      cols.forEach((col, ci) => {
        let y = haut; const x = mx + ci * cw;
        col.forEach(({ g, de, a, suite }) => {
          // couleurClasse peut rendre une forme courte (#abc) : elle est développée, le PDF attend trois octets
          const c0 = couleurClasse(g.c), c = c0.length < 7 ? c0.replace(/^#(.)(.)(.).*$/, '#$1$1$2$2$3$3') : c0, rgb = rgbDe(c);
          doc.setFillColor(...rgb); doc.rect(x, y, cw - 2.5, lh * 1.25, 'F');
          doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(taille);
          doc.text(pdfTexte(`${courtClasse(g.c)}${suite ? ' (suite)' : ''}`), x + 1.2, y + lh * 0.95); doc.text(suite ? '' : String(g.l.length), x + cw - 4, y + lh * 0.95, { align: 'right' });
          y += lh * 1.25 + lh * 0.95;   // sous le bandeau de la classe : ligne de base du premier élève
          g.l.slice(de, a).forEach(xe => {
            const sx = sexe(xe.e), code = codeRegime(xe.regime);
            // lettre F ou G en gris foncé devant le nom : le sexe se lit aussi sans la couleur (impression noir et blanc, daltonisme)
            const lettre = ({ F: 'F', G: 'G' })[sx] || '', dx = taille * 0.3528 * 0.95;
            if (lettre) { doc.setFont('helvetica', 'bold'); doc.setTextColor(70, 70, 70); doc.text(lettre, x + 1, y); }
            doc.setFont('helvetica', 'normal'); doc.setTextColor(...(coul[sx] || [40, 40, 40]));
            const nom = doc.splitTextToSize(pdfTexte(`${maj(xe.e[COL.nom])} ${xe.e[COL.prenom] || ''}`), cw - 13 - dx)[0];
            doc.text(nom, x + 1 + dx, y);
            doc.setFont('helvetica', 'bold'); doc.setTextColor(...couleurRegimePDF(xe.regime)); doc.text(pdfTexte(code), x + cw - 4, y, { align: 'right' });
            y += lh;
          });
          y += lh * 0.5 - lh * 0.95 + lh;   // espace avant la classe suivante (y repart en haut de bandeau)
        });
      });
      doc.setFontSize(7); doc.setTextColor(120); doc.setFont('helvetica', 'normal');
      doc.text(pdfTexte(`${dateListe ? `Liste au ${dateListe} · ` : ''}Actualisé le ${new Date().toLocaleDateString('fr-FR')}`), W - mx, H - 5, { align: 'right' });
      return doc;
    });
    doc.save(`Liste_eleves_par_classe${dateListe ? `_${dateListe.replace(/\//g, '-')}` : ''}.pdf`); etat('PDF téléchargé');
  } catch (err) { etat(''); erreur(`Édition du PDF impossible : ${err.message}`); }
}
function vueListeClasse() {
  const c = S.classeListe, court = (EFFECTIFS.find(x => x[0] === c) || [])[1] ?? c;
  const tous = S.eleves.filter(e => e[COL.classe] === c);
  const ins = trierEleves(tous.filter(estInscrit)), sortis = trierEleves(tous.filter(e => !estInscrit(e)));
  const n = (f) => ins.filter(f).length;
  const lienE = (e, txt) => `<button class="lien-eleve" data-eleve="${idSur(e.id)}">${esc(txt)}</button>`;
  $('#vue').innerHTML = `<div class="page">
    <button class="lien-bouton" id="retour-eff" style="margin:0 0 10px">← Effectifs</button>
    <h1 style="border-left:6px solid ${couleurClasse(c)};padding-left:10px">${esc(court)} <span style="font-weight:400;color:var(--gris);font-size:16px">${esc(c)}</span></h1>
    <p class="intro">${pl(ins.length, 'élève')} : ${pl(n(e => sexe(e) === 'F'), 'fille')}, ${pl(n(e => sexe(e) === 'G'), 'garçon')} ; ${pl(n(e => estCategorie(e, 'demi-pension')), 'demi-pensionnaire')},
      ${pl(n(e => estCategorie(e, 'interne')), 'interne')}, ${pl(n(e => estCategorie(e, 'externe')), 'externe')} ; ${pl(n(boursier), 'boursier')}.</p>
    <div class="outils"><span id="lc-boursiers-etat" class="note" style="margin:0;color:var(--ocre)" aria-live="polite"></span><button class="bouton" id="lc-boursiers" disabled>Enregistrer les boursiers</button>
      <span style="flex:1"></span><button class="bouton second" id="lc-csv">Télécharger la liste (CSV)</button></div>
    <div class="conteneur-table"><table class="travail"><thead><tr><th>Nom</th><th>Prénom</th><th>Fille / garçon</th><th>Régime</th><th class="t">Boursier</th><th>Suivi</th></tr></thead>
    <tbody>${ins.map(e => `<tr><td class="s">${lienE(e, maj(e[COL.nom]))}</td><td class="s">${lienE(e, e[COL.prenom] || '')}</td>
      <td class="s">${({ F: 'Fille', G: 'Garçon' })[sexe(e)] || '?'}</td><td class="s">${esc(e[COL.regime] || '')}</td>
      <td class="t"><select data-boursier="${idSur(e.id)}" aria-label="Boursier">${['', 'Oui', 'Non'].map(v => `<option value="${v}" ${(e[P.boursier] || '') === v ? 'selected' : ''}>${v || '—'}</option>`).join('')}</select>
        ${bool(e[COL.bourse]) && !e[P.boursier] ? '<span class="note" style="margin:0 6px">demande déposée</span>' : ''}${bool(e[COL_F('boursier_avant')]) && !e[P.boursier] ? '<span class="note" style="margin:0 6px">boursier l’an dernier</span>' : ''}</td>
      <td class="s">${cas(e).length ? `<span class="mini" title="${esc(cas(e).join(' ; '))}">Cas part.</span>` : ''} ${e[P.arrivee] ? `arrivé le ${esc(e[P.arrivee])}` : ''}</td></tr>`).join('')
      || '<tr><td colspan="6" class="vide">Aucun élève inscrit dans cette classe.</td></tr>'}</tbody></table></div>
    ${sortis.length ? `<h2 class="section">Sortis de la classe (${sortis.length})</h2>
    <div class="conteneur-table"><table class="travail"><thead><tr><th>Nom</th><th>Prénom</th><th>Statut</th><th>Date de sortie</th><th>Motif</th></tr></thead>
    <tbody>${sortis.map(e => `<tr><td class="s">${lienE(e, maj(e[COL.nom]))}</td><td class="s">${lienE(e, e[COL.prenom] || '')}</td>
      <td class="s">${e[P.statut] === NON_VENU ? 'Pas rentré' : 'Démission en cours d’année'}</td><td class="s">${esc(e[P.sortie] || '')}</td><td class="s">${esc(e[P.motif] || '')}</td></tr>`).join('')}</tbody></table></div>` : ''}
  </div>`;
  // P44 : les choix « Boursier » sont comptés, puis envoyés en une seule fois (une écriture, une relecture, un affichage) ;
  // quitter la page avec des choix en attente demande un second clic
  const selB = [...$('#vue').querySelectorAll('[data-boursier]')];
  const eleveB = sel => eleveParId(sel.dataset.boursier);
  const changesB = () => selB.filter(sel => { const e = eleveB(sel); return e && sel.value !== (e[P.boursier] || ''); });
  let quitterConfirme = false;
  // les choix en attente sont gardés dans S.boursiersAttente : un nouvel affichage de la liste (synchronisation, « Annuler ») les remet dans les cases
  const oublierB = () => { S.boursiersAttente = null; };
  const majB = () => { const L = changesB(), n = L.length; if (quitterConfirme) erreur(''); quitterConfirme = false;
    S.boursiersAttente = n ? { classe: c, choix: Object.fromEntries(L.map(sel => [sel.dataset.boursier, sel.value])) } : null;
    $('#lc-boursiers').disabled = !n; $('#lc-boursiers-etat').textContent = n ? `${n} choix « Boursier » non enregistré${n > 1 ? 's' : ''}` : ''; };
  const peutQuitter = () => { const n = changesB().length; if (!n) return true; if (quitterConfirme) { erreur(''); return true; }
    quitterConfirme = true; erreur(`${n} choix « Boursier » non enregistré${n > 1 ? 's' : ''} : clique sur « Enregistrer les boursiers », ou clique à nouveau pour quitter sans enregistrer.`); return false; };
  selB.forEach(sel => sel.addEventListener('change', majB));
  const attenteB = S.boursiersAttente && S.boursiersAttente.classe === c ? S.boursiersAttente.choix || {} : {};
  selB.forEach(sel => { const v = attenteB[sel.dataset.boursier]; if (['', 'Oui', 'Non'].includes(v)) sel.value = v; });
  majB();   // rétablit le compteur et le bouton ; un choix devenu égal à la valeur enregistrée n'est plus en attente
  // même garde pour la barre du haut, « ← Retour » et le logo (peutQuitterPage, module 04) ; sans effet dès que cette liste n'est plus à l'écran
  S.gardeQuitter = () => { const ok = !selB.some(sel => sel.isConnected) || peutQuitter(); if (ok) oublierB(); return ok; };
  $('#lc-boursiers').addEventListener('click', () => { const L = changesB(); if (!L.length) return;
    lancer(L.flatMap(sel => actionsModif(eleveB(sel), [{ col: P.boursier, champ: 'Boursier', valeur: sel.value }], 'Saisie des boursiers')), `Boursiers mis à jour : ${L.length} élève${L.length > 1 ? 's' : ''} en ${court}`); });
  $('#retour-eff').addEventListener('click', () => { if (!peutQuitter()) return; S.gardeQuitter = null; oublierB(); S.classeListe = null; vueEleves(); });
  $('#vue').querySelectorAll('[data-eleve]').forEach(b => b.addEventListener('click', () => { if (!peutQuitter()) return; S.gardeQuitter = null; oublierB(); S.fClasse = c; ouvrirFiche(Number(b.dataset.eleve)); }));
  $('#lc-csv').addEventListener('click', () => telechargerCSV(`Liste_${nomDeFichier(court)}`, ['Nom', 'Prénom', 'Fille / garçon', 'Régime', 'Boursier', 'Cas particulier'],
    ins.map(e => [maj(e[COL.nom]), e[COL.prenom], ({ F: 'Fille', G: 'Garçon' })[sexe(e)] || '', e[COL.regime], e[P.boursier] || '', cas(e).join(' ; ')])));
}

