// =====================================================================
// 22. Modèles de documents : la page de réglage (liste des documents, réglages, aperçu en direct)
// P116 : le catalogue des PDF, leurs réglages, la lecture et l'écriture des modèles, les champs, les lettres et l'aperçu sont au module 14 bis.
// =====================================================================
let _apercuJeton = 0, _apercuMinuterie = null;
function planifierApercu(delai = 450) { clearTimeout(_apercuMinuterie); _apercuMinuterie = setTimeout(rendreApercuModele, delai); }
async function rendreApercuModele() {
  const zone = $('#mod-pages'), info = $('#mod-nb-pages'); if (!zone || !S.modBrouillon) return;
  const jeton = ++_apercuJeton, cle = S.modBrouillon.cle;
  if (!apercuPossible()) { zone.innerHTML = '<p class="note">Aperçu en direct indisponible ici : « Télécharger l’exemple » donne le PDF.</p>'; return; }
  zone.classList.add('calcul');
  try {
    lireTextesModele();
    const res = await pdfExemple(cle, S.modBrouillon.d);
    if (jeton !== _apercuJeton) return;
    const r = await pagesPDFDans(zone, res.buffer, { encore: () => jeton === _apercuJeton });
    if (r && info) info.textContent = `${r.total} page${r.total > 1 ? 's' : ''}${r.total > r.n ? ` · les ${r.n} premières` : ''}`;
  } catch (e) { if (jeton === _apercuJeton) { zone.innerHTML = `<p class="note">Aperçu impossible : ${esc(e.message)}. « Télécharger l’exemple » donne le PDF.</p>`; if (info) info.textContent = ''; } }
  finally { if (jeton === _apercuJeton) zone.classList.remove('calcul'); }
}

// ----- Page « Modèles de documents » : liste à gauche, réglages au centre, aperçu à droite -----
// Petites pages dessinées (orientation, éléments par page, colonnes, style des tableaux)
function iconeMEP(type, v) {
  const page = (w, h, inner) => `<svg viewBox="0 0 34 34" width="30" height="30" aria-hidden="true"><rect x="${(34 - w) / 2}" y="${(34 - h) / 2}" width="${w}" height="${h}" rx="1.5" fill="#fff" stroke="currentColor" stroke-width="1.3"/>${inner((34 - w) / 2, (34 - h) / 2, w, h)}</svg>`;
  const bloc = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".8" fill="currentColor" opacity=".55"/>`;
  if (type === 'orientation') return v === 'paysage' ? page(30, 21, () => '') : v === 'portrait' ? page(21, 30, () => '') : page(21, 30, (x, y) => `<text x="${x + 10.5}" y="${y + 19}" font-size="11" text-anchor="middle" fill="currentColor" font-weight="700">A</text>`);
  if (type === 'parpage') { if (v === 'suite') return page(21, 30, (x, y) => [0, 1, 2, 3, 4, 5].map(i => bloc(x + 3, y + 3 + i * 4.2, 15, 2.6)).join(''));
    const n = Number(v) || 1, h = (24 - (n - 1) * 1.6) / n; return page(21, 30, (x, y) => Array.from({ length: n }, (_, i) => bloc(x + 3, y + 3 + i * (h + 1.6), 15, h)).join('')); }
  if (type === 'colonnes') return page(21, 30, (x, y) => v === '2' ? [0, 1].map(c => [0, 1, 2].map(i => bloc(x + 3 + c * 8, y + 3 + i * 8, 7, 6.5)).join('')).join('') : [0, 1, 2].map(i => bloc(x + 3, y + 3 + i * 8, 15, 6.5)).join(''));
  if (type === 'style') return page(26, 22, (x, y) => { const L = [0, 1, 2, 3].map(i => y + 4 + i * 4);
    if (v === 'grille') return [...L.map(yy => `<line x1="${x + 3}" x2="${x + 23}" y1="${yy}" y2="${yy}" stroke="currentColor" stroke-width=".7"/>`), ...[9.6, 16.3].map(xx => `<line x1="${x + xx}" x2="${x + xx}" y1="${y + 4}" y2="${y + 16}" stroke="currentColor" stroke-width=".7"/>`), `<rect x="${x + 3}" y="${y + 4}" width="20" height="12" fill="none" stroke="currentColor" stroke-width=".7"/>`].join('');
    if (v === 'lignes') return L.map(yy => `<line x1="${x + 3}" x2="${x + 23}" y1="${yy + 3}" y2="${yy + 3}" stroke="currentColor" stroke-width=".7"/>`).join('');
    return L.map((yy, i) => i % 2 ? `<rect x="${x + 3}" y="${yy}" width="20" height="3.6" fill="currentColor" opacity=".25"/>` : '').join('') + `<rect x="${x + 3}" y="${y + 3.6}" width="20" height="3.2" fill="currentColor" opacity=".7"/>`; });
  return '';
}
const choixSegmente = (k, choix, val, { icone = '', dis = '', defaut = '' } = {}) => `<div class="seg${icone ? ' seg-icones' : ''}" role="radiogroup" data-seg="${k}">${choix.map(([v, l]) =>
  `<button type="button" role="radio" aria-checked="${(val ?? '') === v}" data-v="${esc(v)}" ${dis}>${icone ? iconeMEP(icone, v) : ''}<span>${esc(l)}${v === defaut && defaut !== '' ? ' <em>par défaut</em>' : ''}</span></button>`).join('')}</div>`;
const iconeDoc = type => ({ lettre: '✉', avoir: '€', special: '▦' })[type] || '▤';   // types de CATALOGUE_PDF (P97 : l'entrée « courrier », sans document, est retirée ; les courriers de publipostage ont leur propre icône ✉)
const persoModele = cle => (S.modeles || new Map()).has(cle) && Object.keys(modeleBrut(cle)).length > 0;
// P73 : un document sans objet dans l'établissement (cahiers d'internat sans internat, pôle BTS et week-ends sans classe post-bac) n'est plus listé.
// Il reste listé s'il a un modèle personnalisé ou s'il est ouvert, et « Afficher tous les documents » le montre : il peut toujours être réglé.
const aInternatDoc = () => REF_REGIMES.some(r => ['interne', 'interne-externe'].includes(r.categorie)) || (S.eleves || []).some(e => estCategorie(e, 'interne', 'interne-externe'));
const aPostBacDoc = () => (EFFECTIFS || []).some(c => estPostBac(c[0])) || (S.eleves || []).some(e => estPostBac(e[COL.classe]));
const CONDITIONS_PDF = {
  'cahier-garcons': aInternatDoc, 'cahier-filles': aInternatDoc, 'cahier-bts': () => aInternatDoc() && aPostBacDoc(),
  weekend: () => (S.we && S.we.size > 0) || Number((S.tarifs || {}).nuiteeWE) > 0 || reglagesWE().classes.length > 0 || (aInternatDoc() && aPostBacDoc()),
};
const documentUtile = cle => { const f = CONDITIONS_PDF[cle]; if (!f) return true; try { return !!f(); } catch (e) { return true; } };   // dans le doute, le document reste listé
const documentsVisibles = () => CATALOGUE_PDF.filter(c => S.modTous || documentUtile(c[0]) || persoModele(c[0]) || S.modOuvert === c[0]);
function listeModelesHTML(courriers) {
  const VIS = documentsVisibles(), masques = CATALOGUE_PDF.filter(c => !documentUtile(c[0]) && !persoModele(c[0]) && S.modOuvert !== c[0]).length;
  const q = sansAccents(S.modQ || ''), services = [...new Set(VIS.map(c => c[1]))];
  const ok = (nom, ou) => !q || sansAccents(`${nom} ${ou}`).includes(q);
  const bascule = masques ? `<p class="note" style="padding:0 12px"><button type="button" class="lien-bouton" data-mod-tous>${S.modTous ? `Masquer les ${masques} document${masques > 1 ? 's' : ''} sans objet ici` : `Afficher tous les documents (${masques} masqué${masques > 1 ? 's' : ''}, sans objet ici)`}</button></p>` : '';
  return (services.map(s => { const L = VIS.filter(c => c[1] === s && ok(c[2], c[3])), C = s === 'Secrétariat' ? courriers.filter(c => ok(c.nom, 'publipostage')) : [];
    if (!L.length && !C.length) return '';
    return `<h3 style="--c:${COULEUR_SERVICE_PDF[s] || '#3a3a3a'}">${esc(s)}</h3>${L.map(([cle, , nom, , type]) => `<button class="mod-item" data-mod-ouvrir="${cle}" aria-current="${S.modOuvert === cle}" title="${esc(nom)}">
        <span class="mod-ico" aria-hidden="true">${iconeDoc(type)}</span><span class="mod-nom">${esc(nom)}</span>${persoModele(cle) ? '<i class="mod-perso" title="Modèle personnalisé"></i>' : ''}</button>`).join('')}
      ${C.map(c => `<button class="mod-item" data-mod-courrier="${esc(c.cle)}" title="Courrier de publipostage : se modifie dans Publipostage"><span class="mod-ico" aria-hidden="true">✉</span><span class="mod-nom">${esc(c.nom)}</span>${c.perso ? '<i class="mod-perso" title="Courrier personnalisé"></i>' : ''}</button>`).join('')}`; }).join('')
    || '<p class="note" style="padding:0 12px">Aucun document ne correspond.</p>') + bascule;
}
const champsAide = (l, cible = '') => `<div class="mod-variables"><span class="note" style="margin:0">Insérer :</span>${l.map(([k, d]) => `<button type="button" class="puce-var" data-var="${esc(k)}" ${cible} title="${esc(d)}">{${esc(k)}}</button>`).join('')}</div>
  <p class="note" style="margin-top:4px">Clique sur un champ pour l’insérer à l’endroit du curseur. <code>**deux étoiles**</code> : gras ; une ligne qui commence par <code>- </code> : puce.</p>`;
function reglagesMiseEnPage(cle, d, peut) {
  const D = DETAILS_PDF[cle] || {}, dis = peut ? '' : 'disabled';
  const lignes = REGLAGES_MEP.filter(r => !r.si || r.si(D)).map(r => {
    const def = r.k === 'parPage' ? D.parPageDefaut || 'suite' : '', val = d[r.k] ?? def;
    return `<div class="mod-reglage"><div class="mod-reglage-lbl">${esc(r.l)}${r.aide ? `<span class="note">${esc(r.aide)}</span>` : ''}</div>${choixSegmente(r.k, r.choix, val, { icone: r.icone, dis, defaut: def })}</div>`; }).join('');
  const coul = d.couleur || '';
  return `${lignes}<div class="mod-reglage"><div class="mod-reglage-lbl">Couleur des en-têtes de tableau</div>
    <div class="palette" role="radiogroup" data-palette="couleur"><button type="button" role="radio" class="pal-commun" aria-checked="${!coul}" data-v="" ${dis} title="Couleur des réglages communs">commune</button>
      ${COULEURS_MODELE.map(c => `<button type="button" role="radio" style="--c:${c}" aria-checked="${coul === c}" data-v="${c}" ${dis} title="${c}"></button>`).join('')}</div></div>`;
}
function reglagesContenu(cle, d, peut) {
  const D = DETAILS_PDF[cle] || {}, O = optionsDe(cle, d), dis = peut ? '' : 'disabled';
  if (!(D.options || []).length) return '';
  return D.options.map(o => {
    let ctl = '';
    if (o.type === 'liste') ctl = `<div class="cases mod-liste-cases">${o.liste.map(x => `<label><input type="checkbox" data-opt-liste="${o.k}" value="${esc(x)}" ${(O[o.k] || []).map(titreGrapheActuel).includes(x) ? '' : 'checked'} ${dis}>${esc(x)}</label>`).join('')}</div>
      <div class="actions" style="margin-top:6px"><button type="button" class="lien-bouton" style="margin:0" data-opt-tout="${o.k}" ${dis}>Tout cocher</button><button type="button" class="lien-bouton" style="margin:0" data-opt-rien="${o.k}" ${dis}>Tout décocher</button></div>`;
    else if (o.type === 'nombre') ctl = `<div class="pas-a-pas"><button type="button" data-opt-moins="${o.k}" ${dis} aria-label="Moins">−</button><input type="text" inputmode="numeric" class="num" data-opt="${o.k}" value="${esc(String(O[o.k] ?? 0))}" ${dis} aria-label="${esc(o.l)}"><button type="button" data-opt-plus="${o.k}" ${dis} aria-label="Plus">+</button></div>`;
    else if (o.type === 'texte') ctl = `<input type="text" data-opt="${o.k}" value="${esc(O[o.k] || '')}" placeholder="${esc(o.ph || '')}" ${dis} style="width:100%;max-width:280px">`;
    else ctl = choixSegmente(`opt:${o.k}`, o.choix, O[o.k] ?? o.defaut, { dis, defaut: o.defaut });
    return `<div class="mod-reglage${o.type === 'liste' ? ' large' : ''}"><div class="mod-reglage-lbl">${esc(o.l)}${o.aide ? `<span class="note">${esc(o.aide)}</span>` : ''}</div>${ctl}</div>`; }).join('');
}
function reglagesTextes(cle, type, d, peut) {
  const dis = peut ? '' : 'disabled';
  const zone = (k, l, rows = 3, ph = '') => `<label class="champ mod-texte"><div class="lbl">${esc(l)}</div><textarea data-mod="${k}" rows="${rows}" ${dis} placeholder="${esc(ph)}">${esc(d[k] || '')}</textarea></label>`;
  const ligne = (k, l, ph = '') => `<label class="champ mod-texte"><div class="lbl">${esc(l)}</div><input type="text" data-mod="${k}" value="${esc(d[k] || '')}" ${dis} placeholder="${esc(ph)}"></label>`;
  if (type === 'lettre') return `<p class="note" style="margin-top:0">La ville, les références, le signataire, les logos, le pied de page, les chapitres du règlement${cle === 'notification' ? ', le texte d’effacement et les voies de recours (verso)' : ''} se règlent dans
      <a href="#" id="mod-vers-disc">Conseil de discipline › Paramètres des courriers</a>. La date, l’heure et la salle du conseil, les motifs et la sanction sont ceux du conseil.</p>
    ${TEXTES_LETTRES[cle].map(([k, l, def]) => `<label class="champ mod-texte"><div class="lbl">${esc(l)}${(d.textes || {})[k] !== undefined && (d.textes || {})[k] !== def ? ' <span class="mini">modifié</span>' : ''}</div>
      <textarea data-mod-texte="${k}" rows="${Math.min(9, Math.max(2, Math.ceil(def.length / 110) + (def.match(/\n/g) || []).length))}" ${dis}>${esc((d.textes || {})[k] ?? def)}</textarea></label>`).join('')}
    ${champsAide(CHAMPS_LETTRES)}`;
  if (type === 'special') return `<p class="note" style="margin-top:0">Ce document a une mise en page particulière (colonnes de couleur, plan) : seul son titre se modifie.</p>${ligne('titre', 'Titre', '{titre}')}${champsAide(CHAMPS_TABLEAUX)}`;
  if (type === 'avoir') return `${ligne('titre', 'Titre de la page', 'AVOIR N° {numero}')}
    ${zone('avant', 'Texte avant le montant', 3, 'ex. Nous vous informons qu’un avoir a été établi sur la facture de pension suivante :')}
    ${zone('apres', 'Texte après le montant (signature, mentions)', 4, 'ex. L’ordonnateur,\n**Le proviseur**')}${champsAide(CHAMPS_AVOIR)}`;
  return `${ligne('titre', 'Titre (vide : titre calculé par le widget)', '{titre}')}${ligne('sousTitre', 'Sous-titre (vide : sous-titre calculé)', '{sous_titre}')}
    ${zone('avant', 'Texte avant le premier tableau', 3, 'ex. Document à usage interne.')}${zone('apres', 'Texte à la fin (signature, mentions)', 3, 'ex. Fait à {ville}, le {date}\n**Le proviseur**')}
    ${champsAide(CHAMPS_TABLEAUX)}`;
}
// Textes saisis : relus dans la page (ils ne déclenchent pas de nouvel affichage pendant la frappe)
function lireTextesModele() {
  const B = S.modBrouillon; if (!B || !$('#vue')) return;
  const d = B.d;
  $('#vue').querySelectorAll('[data-mod]').forEach(el => { const v = el.value.replace(/\s+$/, ''); if (v.trim()) d[el.dataset.mod] = v; else delete d[el.dataset.mod]; });
  const tx = [...$('#vue').querySelectorAll('[data-mod-texte]')];
  if (tx.length) { const T = {}; tx.forEach(el => { const def = (TEXTES_LETTRES[B.cle].find(t => t[0] === el.dataset.modTexte) || [])[2]; if (el.value.trim() !== String(def).trim()) T[el.dataset.modTexte] = el.value.replace(/\s+$/, ''); });
    if (Object.keys(T).length) d.textes = T; else delete d.textes; }
  $('#vue').querySelectorAll('[data-opt]').forEach(el => { const o = ((DETAILS_PDF[B.cle] || {}).options || []).find(x => x.k === el.dataset.opt); if (!o) return;
    const v = o.type === 'nombre' ? Math.max(o.min ?? 0, Math.min(o.max ?? 99, Math.round(nombre(el.value)))) : el.value.trim(); majOption(o, v); });
}
// Une option égale à sa valeur par défaut n'est pas enregistrée (le modèle reste « d'origine » tant que rien ne change)
function majOption(o, v) {
  const d = S.modBrouillon.d, O = { ...(d.options || {}) };
  const egal = o.type === 'liste' ? !(v || []).length : String(v) === String(o.defaut);
  if (egal) delete O[o.k]; else O[o.k] = v;
  if (Object.keys(O).length) d.options = O; else delete d.options;
}
function marquerModifie() { S.modModifie = true; const e = $('#mod-etat'); if (e) e.textContent = 'Modifications non enregistrées'; ['#mod-enregistrer', '#mod-annuler'].forEach(id => { const b = $(id); if (b) b.disabled = false; }); planifierApercu(); }

async function vueModeles() {
  await chargerUneFois(chargerModeles);
  const peut = peutModifierModeles(), onglet = S.modOnglet || 'documents';
  const courriers = typeof courriersPublipostage === 'function' ? courriersPublipostage() : [];
  const onglets = `<div class="statuts" role="tablist">${[['documents', `Documents (${documentsVisibles().length + courriers.length})`], ['commun', 'Réglages communs (charte)']].map(([k, l]) =>
    `<button role="tab" data-mod-onglet="${k}" aria-selected="${onglet === k}">${l}</button>`).join('')}</div>`;
  if (onglet === 'commun') {
    $('#vue').innerHTML = `<div class="page" style="max-width:1200px"><h1>Modèles de documents</h1>${onglets}
      ${!peut ? '<p class="note">Consultation seule : seuls le secrétariat, la discipline et l’administration (en modification) peuvent changer les modèles.</p>' : ''}${formulaireCommun(peut)}</div>`;
    $('#vue').querySelectorAll('[data-mod-onglet]').forEach(b => b.addEventListener('click', () => { S.modOnglet = b.dataset.modOnglet; vueModeles(); }));
    brancherCommun(peut); return;
  }
  const cle = S.modOuvert && CATALOGUE_PDF.some(c => c[0] === S.modOuvert) ? S.modOuvert : (S.modOuvert = 'statistiques');
  if (!S.modBrouillon || S.modBrouillon.cle !== cle) { S.modBrouillon = { cle, d: cloner(modeleBrut(cle)) }; S.modModifie = false; }
  const [, service, nom, ou0, type] = CATALOGUE_PDF.find(c => c[0] === cle), d = S.modBrouillon.d, D = DETAILS_PDF[cle] || {};
  // P60/P75 : « Week-ends BTS » seulement quand le public des week-ends est bien celui des BTS (tagWE, module 15)
  const ou = cle === 'weekend' && tagWE() !== 'BTS' ? 'Cahiers › Présences du week-end' : ou0;
  const ex = S.modeles.get(cle), contenu = reglagesContenu(cle, d, peut);
  const bloc = (id, titre, sous, corps, ouvert = true) => `<details class="mod-bloc" data-bloc="${id}" ${(S.modBlocs || {})[id] === false ? '' : ouvert ? 'open' : ''}><summary><strong>${esc(titre)}</strong><span class="note">${esc(sous)}</span></summary><div class="mod-bloc-corps">${corps}</div></details>`;
  const avecMep = type === 'tableau';
  $('#vue').innerHTML = `<div class="page page-modeles" style="max-width:none">
    <div class="actions" style="margin-bottom:4px"><h1 style="margin:0">Modèles de documents</h1></div>
    <p class="intro" style="margin-top:4px">Choisis un document à gauche : règle sa mise en page (orientation, éléments par page, colonnes, taille du texte…), ce qu’il contient et ses textes. L’aperçu, à droite, se met à jour à chaque réglage avec des données d’exemple ; les vraies données sont celles du widget au moment d’imprimer.</p>
    ${onglets}
    ${!peut ? '<p class="note">Consultation seule : seuls le secrétariat, la discipline et l’administration (en modification) peuvent changer les modèles.</p>' : ''}
    <div class="mod-plan">
      <aside class="mod-liste"><input type="search" id="mod-q" placeholder="Chercher un document…" value="${esc(S.modQ || '')}" aria-label="Chercher un document"><nav id="mod-nav">${listeModelesHTML(courriers)}</nav></aside>
      <section class="mod-edition">
        <header class="mod-tete" style="--c:${COULEUR_SERVICE_PDF[service] || '#3a3a3a'}">
          <div><p class="mod-service">${esc(service)}</p><h2>${esc(nom)}</h2><p class="note" style="margin:2px 0 0">Où le trouver : ${esc(ou)} · ${persoModele(cle) ? `<span class="statut-pastille corrige">personnalisé</span>${ex && ex.le ? ` le ${esc(dateHeure(ex.le))}${ex.par ? ` par ${esc(String(ex.par).replace(/\s*\(.*$/, ''))}` : ''}` : ''}` : 'modèle d’origine'}</p></div>
          <div class="actions">${type !== 'special' ? '<button class="bouton second" id="mod-apercu">Télécharger l’exemple</button>' : ''}
            ${peut && persoModele(cle) ? `<button class="bouton second" id="mod-origine">${S.modConfOrigine ? 'Confirmer : revenir au modèle d’origine' : 'Rétablir le modèle d’origine'}</button>` : ''}</div></header>
        <div class="mod-corps">
          <div class="mod-reglages">
            ${avecMep ? bloc('mep', 'Mise en page', 'orientation, éléments par page, marges, texte, tableaux', reglagesMiseEnPage(cle, d, peut)) : ''}
            ${contenu ? bloc('contenu', 'Contenu', 'ce que le document imprime', contenu) : ''}
            ${bloc('textes', type === 'lettre' ? 'Textes de la lettre' : 'Titre et textes', type === 'lettre' ? 'paragraphe par paragraphe' : 'titre, sous-titre, texte avant et après', reglagesTextes(cle, type, d, peut), type === 'lettre' || type === 'special' || type === 'avoir' || !D.options)}
          </div>
          <div class="mod-apercu">${type === 'special' ? '<p class="note">Mise en page fixe : pas d’aperçu. Le titre choisi s’applique à l’impression.</p>' : `
            <div class="mod-apercu-tete"><strong>Aperçu</strong><span class="note" id="mod-nb-pages" style="margin:0"></span><span class="note" style="margin:0 0 0 auto">données d’exemple</span></div>
            <div id="mod-pages" class="mod-pages"><p class="note">Préparation de l’aperçu…</p></div>`}</div>
        </div>
        ${peut ? `<footer class="mod-pied"><button class="bouton" id="mod-enregistrer" ${S.modModifie ? '' : 'disabled'}>Enregistrer le modèle</button><button class="bouton second" id="mod-annuler" ${S.modModifie ? '' : 'disabled'}>Annuler les changements</button>
          <span id="mod-etat" class="note" style="margin:0;color:var(--ocre)">${S.modModifie ? 'Modifications non enregistrées' : ''}</span></footer>` : ''}
      </section>
    </div></div>`;
  brancherModeles(cle, nom, type, peut);
  if (type !== 'special') planifierApercu(60);
}
function brancherModeles(cle, nom, type, peut) {
  const v = $('#vue');
  v.querySelectorAll('[data-mod-onglet]').forEach(b => b.addEventListener('click', () => { S.modOnglet = b.dataset.modOnglet; vueModeles(); }));
  const ouvrirDoc = c => { if (S.modModifie && S.modQuitter !== c) { S.modQuitter = c; const e = $('#mod-etat'); if (e) e.textContent = 'Modifications non enregistrées : clique à nouveau sur le document pour les abandonner, ou enregistre.'; return; }
    S.modQuitter = null; S.modOuvert = c; S.modBrouillon = null; S.modConfOrigine = false; vueModeles(); };
  const nav = () => { v.querySelectorAll('[data-mod-tous]').forEach(b => b.addEventListener('click', () => { S.modTous = !S.modTous; vueModeles(); }));
    v.querySelectorAll('[data-mod-ouvrir]').forEach(b => b.addEventListener('click', () => ouvrirDoc(b.dataset.modOuvrir)));
    v.querySelectorAll('[data-mod-courrier]').forEach(b => b.addEventListener('click', () => { S.ppCourrier = b.dataset.modCourrier; S.ppBrouillon = null; (S.ppBlocs ??= {}).texte = true; aller('publipostage'); })); };
  nav();
  $('#mod-q').addEventListener('input', ev => { S.modQ = ev.target.value; $('#mod-nav').innerHTML = listeModelesHTML(typeof courriersPublipostage === 'function' ? courriersPublipostage() : []); nav(); });
  v.querySelectorAll('details.mod-bloc').forEach(dt => dt.addEventListener('toggle', () => { (S.modBlocs ??= {})[dt.dataset.bloc] = dt.open; }));
  const d = () => S.modBrouillon.d;
  // Réglages à choix (mise en page et options de contenu)
  v.querySelectorAll('.seg[data-seg] [data-v]').forEach(b => b.addEventListener('click', () => {
    if (!peut) return; const k = b.closest('[data-seg]').dataset.seg, val = b.dataset.v;
    b.closest('[data-seg]').querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-checked', x === b));
    if (k.startsWith('opt:')) { const o = ((DETAILS_PDF[cle] || {}).options || []).find(x => x.k === k.slice(4)); if (o) majOption(o, val); }
    else { const def = k === 'parPage' ? (DETAILS_PDF[cle] || {}).parPageDefaut || 'suite' : ''; if (val === def) delete d()[k]; else d()[k] = val; }
    marquerModifie();
  }));
  v.querySelectorAll('[data-palette] [data-v]').forEach(b => b.addEventListener('click', () => { if (!peut) return;
    b.parentElement.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-checked', x === b)); if (b.dataset.v) d().couleur = b.dataset.v; else delete d().couleur; marquerModifie(); }));
  // Options : graphiques à imprimer, nombres de lignes et de colonnes vides
  const optListe = k => { const o = DETAILS_PDF[cle].options.find(x => x.k === k); majOption(o, [...v.querySelectorAll(`[data-opt-liste="${k}"]`)].filter(c => !c.checked).map(c => c.value)); marquerModifie(); };
  v.querySelectorAll('[data-opt-liste]').forEach(c => c.addEventListener('change', () => optListe(c.dataset.optListe)));
  v.querySelectorAll('[data-opt-tout],[data-opt-rien]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.optTout || b.dataset.optRien;
    v.querySelectorAll(`[data-opt-liste="${k}"]`).forEach(c => { c.checked = !!b.dataset.optTout; }); optListe(k); }));
  v.querySelectorAll('[data-opt-moins],[data-opt-plus]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.optMoins || b.dataset.optPlus, i = v.querySelector(`[data-opt="${k}"]`), o = DETAILS_PDF[cle].options.find(x => x.k === k);
    i.value = String(Math.max(o.min ?? 0, Math.min(o.max ?? 99, Math.round(nombre(i.value)) + (b.dataset.optPlus ? 1 : -1)))); lireTextesModele(); marquerModifie(); }));
  v.querySelectorAll('[data-opt]').forEach(i => i.addEventListener('input', () => { lireTextesModele(); marquerModifie(); }));
  // Textes : l'aperçu suit la frappe ; les champs {…} s'insèrent à l'endroit du curseur
  v.querySelectorAll('[data-mod],[data-mod-texte]').forEach(el => { el.addEventListener('input', () => marquerModifie()); el.addEventListener('focus', () => { S._modChamp = el; }); });
  v.querySelectorAll('[data-var]').forEach(b => b.addEventListener('mousedown', ev => ev.preventDefault()));
  v.querySelectorAll('[data-var]').forEach(b => b.addEventListener('click', () => { if (!peut) return;
    const el = S._modChamp && document.body.contains(S._modChamp) ? S._modChamp : v.querySelector('[data-mod="apres"], [data-mod-texte]'); if (!el) return;
    const t = `{${b.dataset.var}}`, a = el.selectionStart ?? el.value.length, z = el.selectionEnd ?? a;
    el.value = el.value.slice(0, a) + t + el.value.slice(z); el.focus(); try { el.setSelectionRange(a + t.length, a + t.length); } catch (e) { /* ignoré */ } marquerModifie(); }));
  if ($('#mod-vers-disc')) $('#mod-vers-disc').addEventListener('click', ev => { ev.preventDefault(); S.discOnglet = 'parametres'; S.discConseil = null; aller('discipline'); });
  if ($('#mod-enregistrer')) $('#mod-enregistrer').addEventListener('click', async () => {
    try { lireTextesModele(); const x = d(); if (Object.keys(x).length) await enregistrerModele(cle, x, nom); else await supprimerModele(cle);
      S.modBrouillon = null; S.modModifie = false; S.modQuitter = null; etat(`Modèle « ${nom} » enregistré`); vueModeles(); }
    catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); }
  });
  if ($('#mod-annuler')) $('#mod-annuler').addEventListener('click', () => { S.modBrouillon = null; S.modModifie = false; S.modQuitter = null; vueModeles(); });
  if ($('#mod-origine')) $('#mod-origine').addEventListener('click', async () => {
    if (!S.modConfOrigine) { S.modConfOrigine = true; return vueModeles(); }
    S.modConfOrigine = false;
    try { await supprimerModele(cle); S.modBrouillon = null; S.modModifie = false; etat(`Modèle « ${nom} » rétabli`); vueModeles(); } catch (err) { erreur('Action impossible : ' + err.message); }
  });
  if ($('#mod-apercu')) $('#mod-apercu').addEventListener('click', async () => {
    try { lireTextesModele(); etat('Préparation de l’exemple…'); await pdfExemple(cle, S.modBrouillon.d, true); etat('Exemple téléchargé'); }
    catch (err) { etat(''); erreur(`Exemple impossible : ${err.message}`); }
  });
}
// Nom, ville et adresse (P24) : repris de la fiche établissement tant qu'ils ne sont pas modifiés ici ; ils ne sont enregistrés que s'ils en diffèrent
const CHAMPS_FICHE_ETAB = ['etablissement', 'ville', 'adresse'];
const memeTexteFiche = (a, b) => String(a ?? '').replace(/\r/g, '').trim() === String(b ?? '').replace(/\r/g, '').trim();
const TXT_REPRIS_FICHE = 'repris de la fiche établissement', TXT_PROPRE_FICHE = 'modifié ici : ne suivra plus la fiche établissement';
function formulaireCommun(peut) {
  const C = communModeles(), dis = peut ? '' : 'disabled', L = logosCourrier(C), propres = Object.keys(C.logos || {}).length;
  const brut = modeleBrut('_commun'), fiche = communDefaut();
  const origine = k => `<div class="note" style="margin:3px 0 0" data-modc-origine="${k}">${!(k in brut) || memeTexteFiche(brut[k], fiche[k]) ? TXT_REPRIS_FICHE
    : `propre aux documents (fiche établissement : « ${esc(String(fiche[k] || '').replace(/\n/g, ', ')) || 'vide'} »)${peut ? ` <button class="lien-bouton" data-modc-fiche="${k}">Reprendre la fiche</button>` : ''}`}</div>`;
  const logo = (k, l) => `<div class="champ"><div class="lbl">${esc(l)}</div>${L[k] ? `<img src="${esc(L[k].data)}" alt="" style="max-height:60px;max-width:160px;display:block;margin:4px 0">` : '<p class="note" style="margin:4px 0">aucune image</p>'}${(((S.modeles || new Map()).get('_commun') || {}).logosRefuses || []).includes(k) ? AVIS_LOGO_REFUSE : ''}
    ${peut ? `<input type="file" accept="image/png,image/jpeg" data-mod-logo="${k}">${(C.logos || {})[k] ? ` <button class="lien-bouton" data-mod-logo-suppr="${k}">retirer</button>` : ''}` : ''}</div>`;
  return `<p class="intro">La charte de tous les documents : nom et adresse de l’établissement, logos, pied de page, couleur des tableaux. Chaque document peut ensuite avoir sa propre mise en page (onglet Documents).</p>
    <fieldset><legend>Établissement</legend><div class="grille" style="grid-template-columns:1fr 1fr">
      <label class="champ"><div class="lbl">Nom affiché</div><input type="text" data-modc="etablissement" value="${esc(C.etablissement)}" ${dis} style="width:100%">${origine('etablissement')}</label>
      <label class="champ"><div class="lbl">Ville (pour « Fait à … »)</div><input type="text" data-modc="ville" value="${esc(C.ville)}" ${dis} style="width:100%">${origine('ville')}</label></div>
      <label class="champ" style="display:block;margin-top:10px"><div class="lbl">Adresse (en-tête des documents sans logo)</div><textarea data-modc="adresse" rows="3" ${dis} style="width:100%">${esc(C.adresse)}</textarea>${origine('adresse')}</label></fieldset>
    <fieldset><legend>Signataire des courriers</legend><div class="grille" style="grid-template-columns:1fr 1fr">
      <label class="champ"><div class="lbl">Fonction</div><input type="text" data-modc="signataireFonction" value="${esc(signataireCommun().fonction)}" placeholder="Ex. : Le Proviseur" ${dis} style="width:100%"></label>
      <label class="champ"><div class="lbl">Nom</div><input type="text" data-modc="signataireNom" value="${esc(signataireCommun().nom)}" ${dis} style="width:100%"></label></div>
      <p class="note" style="margin:6px 0 0">Signataire proposé par défaut dans le publipostage, les certificats et le conseil de discipline. Un courrier qui a déjà son signataire le garde. Laissé vide, chaque courrier garde sa valeur de départ.</p></fieldset>
    <fieldset><legend>Tableaux et listes</legend><div class="grille" style="grid-template-columns:2fr 1fr 1fr">
      <label class="champ"><div class="lbl">Pied de page</div><input type="text" data-modc="piedTableaux" value="${esc(C.piedTableaux)}" ${dis} style="width:100%"></label>
      <label class="champ"><div class="lbl">Couleur des en-têtes de tableau</div><input type="color" data-modc="couleur" value="${esc(C.couleur)}" ${dis}></label>
      <label class="champ"><div class="lbl">En-tête de l’établissement</div><select data-modc="enteteTableaux" ${dis}><option value="">Non, par défaut</option><option value="oui" ${C.enteteTableaux ? 'selected' : ''}>Oui, sur tous les tableaux</option></select></label></div>
      ${champsAide(CHAMPS_TABLEAUX.filter(c => !['titre', 'sous_titre'].includes(c[0])), 'data-cible="piedTableaux"')}</fieldset>
    <fieldset><legend>Courriers (publipostage, avoirs)</legend>
      <p class="note" style="margin-top:0">${propres ? 'Logos propres aux courriers.' : 'Sans logo choisi ici, les courriers reprennent ceux du conseil de discipline (s’ils sont visibles avec ton profil).'}</p>
      <div class="grille" style="grid-template-columns:1fr 1fr 1fr">${logo('entete', 'Logo de l’en-tête')}${logo('piedGauche', 'Logo du pied, à gauche')}${logo('piedDroit', 'Logo du pied, à droite')}</div>
      <label class="champ" style="display:block;margin-top:10px"><div class="lbl">Pied de page des courriers (une ligne par ligne)</div><textarea data-modc="pied" rows="4" ${dis} style="width:100%">${esc(piedLignes(C).join('\n'))}</textarea></label></fieldset>
    ${peut ? '<div class="actions" style="margin-top:12px"><button class="bouton" id="modc-enregistrer">Enregistrer</button></div>' : ''}`;
}
function brancherCommun(peut) {
  if (!peut) return;
  const lire = () => { const C = { ...modeleBrut('_commun') };
    $('#vue').querySelectorAll('[data-modc]').forEach(el => { const k = el.dataset.modc;
      C[k] = k === 'enteteTableaux' ? el.value === 'oui' : k === 'pied' ? el.value.split('\n').map(x => x.trim()).filter(Boolean) : el.value.trim(); });
    // P24 : nom, ville et adresse identiques à la fiche établissement ne sont pas copiés (une copie déjà enregistrée et identique est retirée) :
    // une correction de la fiche arrivera sur les courriers. Même règle pour le pied laissé tel qu'il était proposé.
    const fiche = communDefaut(); CHAMPS_FICHE_ETAB.forEach(k => { if (memeTexteFiche(C[k], fiche[k])) delete C[k]; });
    ['signataireFonction', 'signataireNom'].forEach(k => { if (!C[k]) delete C[k]; });   // P59 : un signataire vide n'est pas enregistré
    if (!(modeleBrut('_commun').pied || []).length && JSON.stringify(C.pied) === JSON.stringify(piedLignes({}))) delete C.pied;
    return C; };
  const sauver = async (C, msg) => { try { await enregistrerModele('_commun', C, 'Réglages communs'); etat(msg); vueModeles(); } catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); } };
  $('#modc-enregistrer').addEventListener('click', () => sauver(lire(), 'Réglages communs enregistrés'));
  // P24 : sous chaque champ repris de la fiche établissement, la mention suit la saisie ; « Reprendre la fiche » retire la copie enregistrée
  CHAMPS_FICHE_ETAB.forEach(k => { const el = $(`[data-modc="${k}"]`), note = $(`[data-modc-origine="${k}"]`); if (!el || !note) return;
    el.addEventListener('input', () => { if (!note.querySelector('button')) note.textContent = memeTexteFiche(el.value, communDefaut()[k]) ? TXT_REPRIS_FICHE : TXT_PROPRE_FICHE; }); });
  $('#vue').querySelectorAll('[data-modc-fiche]').forEach(b => b.addEventListener('click', ev => { ev.preventDefault(); const k = b.dataset.modcFiche, C = lire(); delete C[k]; sauver(C, 'Repris de la fiche établissement'); }));
  $('#vue').querySelectorAll('[data-var][data-cible]').forEach(b => b.addEventListener('click', () => { const el = $(`[data-modc="${b.dataset.cible}"]`); if (el) { el.value += ` {${b.dataset.var}}`; el.focus(); } }));
  $('#vue').querySelectorAll('[data-mod-logo]').forEach(inp => inp.addEventListener('change', () => {
    const f = inp.files[0]; if (!f) return;
    if (f.size > LOGO_ENVOI_MAX) return erreur(MSG_LOGO_LOURD);
    const r = new FileReader(); r.onload = () => { const data = logoChoisi(f, r.result); if (!data) return;
      const img = new Image(); img.onerror = () => erreur('Image illisible : choisis un autre fichier PNG ou JPEG.');
      img.onload = () => { const C = lire(); C.logos = { ...(C.logos || {}), [inp.dataset.modLogo]: { data, w: img.width, h: img.height } }; sauver(C, 'Logo enregistré'); }; img.src = data; };
    r.readAsDataURL(f);
  }));
  $('#vue').querySelectorAll('[data-mod-logo-suppr]').forEach(b => b.addEventListener('click', () => { const C = lire(); const l = { ...(C.logos || {}) }; delete l[b.dataset.modLogoSuppr]; C.logos = l; sauver(C, 'Logo retiré'); }));
}
