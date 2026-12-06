// =====================================================================
// 8. Tableaux de travail : stockage dans deux tables Grist
// =====================================================================
const cleValeurTableau = (tid, dossier, col) => `${tid}|${dossier}|${col}`;

// La cellule Config peut être réécrite à la main dans Grist (tout profil qui modifie les tableaux) : ce qui en est relu est ramené à la forme
// que le widget écrit lui-même (couleur #hex, identifiants de colonnes et de sources sans caractère spécial, listes de chaînes, types connus) ;
// une configuration illisible ou d'un autre type donne un tableau vide au lieu de bloquer la page pour tout le monde
const RE_ID_COLONNE = /^[A-Za-z0-9_-]{1,40}$/, RE_ID_SOURCE = /^[A-Za-z0-9_-]{1,80}$/;
function normaliserConfigTableau(conf) {
  if (!estDicoJSON(conf)) conf = {};
  const P = estDicoJSON(conf.partage) ? conf.partage : {}, pr = conf.proprietaire;
  return { sources: textesRelus(conf.sources).filter(s => RE_ID_SOURCE.test(s) && !(s in Object.prototype)),   // « constructor »… : jamais un nom d'information
    colonnes: (Array.isArray(conf.colonnes) ? conf.colonnes : []).filter(c => estDicoJSON(c) && typeof c.id === 'string' && RE_ID_COLONNE.test(c.id))
      .map(c => ({ id: c.id, nom: texteRelu(c.nom), type: typeof c.type === 'string' && Object.prototype.hasOwnProperty.call(TYPES, c.type) ? c.type : 'texte', choix: texteRelu(c.choix) })),
    classes: textesRelus(conf.classes), regimes: textesRelus(conf.regimes), cible: conf.cible === 'eleves' ? 'eleves' : 'classes', eleves: textesRelus(conf.eleves), dossier: typeof conf.dossier === 'string' ? conf.dossier : '',
    // propriétaire illisible : gardé « inconnu » plutôt qu'absent, pour que le partage reste réservé à l'administration
    proprietaire: !pr ? null : estDicoJSON(pr) ? { email: texteRelu(pr.email), profil: texteRelu(pr.profil) } : { email: '', profil: '' },
    partage: { mode: P.mode === 'profils' ? 'profils' : 'tous', lecture: textesRelus(P.lecture), modification: textesRelus(P.modification) }, couleur: couleurSure(conf.couleur) };
}
function normaliserDossiersTab(conf) {
  const c = estDicoJSON(conf) ? conf : {};
  return { liste: Array.isArray(c.liste) ? c.liste.filter(d => typeof d === 'string' && d) : [],
    couleurs: Object.fromEntries(Object.entries(estDicoJSON(c.couleurs) ? c.couleurs : {}).map(([d, v]) => [d, couleurSure(v)]).filter(([, v]) => v)) };
}

async function chargerTableaux() {
  try {
    const tables = await listerTables();
    S.tablesPretes = tables.includes(T_TAB) && tables.includes(T_VAL);
    if (!S.tablesPretes) { S.dossiersTab = { rowId: null, liste: [], couleurs: {} }; S.tableaux = S.tableaux || []; return; }
    const lignes = enLignes(await grist.docApi.fetchTable(T_TAB)).map(r => { let conf = {}; try { conf = JSON.parse(r.Config || '{}'); } catch (e) { /* config illisible */ } return [r, estDicoJSON(conf) ? conf : {}]; });
    // une ligne réservée range la liste des dossiers (alpha 0.62)
    const d = lignes.find(([, c]) => c.type === 'dossiers');
    S.dossiersTab = { rowId: d ? d[0].id : null, ...normaliserDossiersTab(d ? d[1] : null) };
    S.tableaux = lignes.filter(([, c]) => c.type !== 'dossiers').map(([r, conf]) => ({ id: r.id, nom: String(r.Nom || 'Sans titre'), modifie: r.Modifie_le, ...normaliserConfigTableau(conf) }))
      .sort((a, b) => String(b.modifie).localeCompare(String(a.modifie)));
    S.valeurs = new Map(enLignes(await grist.docApi.fetchTable(T_VAL)).map(r => [cleValeurTableau(r.Tableau, r.Dossier, r.Colonne), { rowId: r.id, valeur: r.Valeur }]));
    S.valeursLuesLe = Date.now();
  } catch (e) { erreurSi('Tableaux', 'Lecture des tableaux impossible : vérifie que le widget a le niveau « Accès complet au document ». ' + e.message); }
}

async function creerTablesSiBesoin() {
  if (S.tablesPretes || !(await structureModifiable())) return;
  await appliquerActions([
    ['AddTable', T_TAB, [{ id: 'Nom', type: 'Text', isFormula: false }, { id: 'Config', type: 'Text', isFormula: false }, { id: 'Modifie_le', type: 'Text', isFormula: false }]],
    ['AddTable', T_VAL, [{ id: 'Tableau', type: `Ref:${T_TAB}`, isFormula: false }, { id: 'Dossier', type: 'Text', isFormula: false },
      { id: 'Colonne', type: 'Text', isFormula: false }, { id: 'Valeur', type: 'Text', isFormula: false }]],
  ]);
  S.tablesPretes = true;
}

// P36 : la première saisie d'une session met à jour la date du tableau, pour que le tri « Récents » suive aussi la saisie. Écriture à part,
// sans « ↶ Annuler » ni corbeille : si elle est refusée, la valeur saisie reste enregistrée et rien n'est signalé
function daterSaisieTableau(tid) {
  const faits = (S.tabDates ||= new Set()); if (faits.has(tid)) return;
  faits.add(tid);
  const quand = new Date().toISOString();
  appliquerActions([['UpdateRecord', T_TAB, tid, { Modifie_le: quand }]], { sansAnnulation: true, sansCorbeille: true })
    .then(() => { const t = (S.tableaux || []).find(x => x.id === tid); if (t) t.modifie = quand; }).catch(() => { /* date non écrite (droits) : pas de nouvel essai dans la session */ });
}
// P36 : relecture des seules valeurs du tableau ouvert (saisies des collègues), toutes les minutes et au retour sur la page. Rien n'est relu pendant
// un enregistrement ; une saisie partie pendant la lecture l'annule ; la case qui a le curseur et une case refusée (nombre invalide) ne sont pas touchées
async function relireValeursTableau() {
  const id = S.tableauId, ouvert = () => S.page === 'tableau' && S.tableauId === id && !!$('#tab-corps');
  if (!ouvert() || !S.tablesPretes || S.tabEnCours || document.visibilityState === 'hidden') return false;
  const jeton = S.tabSaisies || 0;
  let lignes; try { lignes = enLignes(await grist.docApi.fetchTable(T_VAL)); } catch (e) { return false; }
  if (!ouvert() || S.tabEnCours || (S.tabSaisies || 0) !== jeton) return false;
  S.valeurs = new Map(lignes.map(r => [cleValeurTableau(r.Tableau, r.Dossier, r.Colonne), { rowId: r.id, valeur: r.Valeur }])); S.valeursLuesLe = Date.now();
  let n = 0;
  $('#tab-corps').querySelectorAll('td.t').forEach(td => {
    const el = td.querySelector('input, select'); if (!el || el === document.activeElement || el.getAttribute('aria-invalid') === 'true') return;
    const v = String((S.valeurs.get(cleValeurTableau(id, td.dataset.dossier, td.dataset.col)) || {}).valeur ?? '');
    if (el.type === 'checkbox') { if (el.checked !== !!v) { el.checked = !!v; n++; } return; }
    if (el.value === v) return;
    if (el.tagName === 'SELECT' && v && ![...el.options].some(o => o.value === v)) el.add(new Option(v, v));
    // seul un changement réel est compté : une case de date qui refuse une ancienne valeur en texte reste vide, sans message à chaque relecture
    const avant = el.value; el.value = v; if (el.value !== avant) n++;
  });
  if (n) etat(`${n} case${n > 1 ? 's' : ''} mise${n > 1 ? 's' : ''} à jour : saisie d’une autre personne`);
  return true;
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') relireValeursTableau(); });

// Les enregistrements d'une même cellule passent dans une file pour éviter les doublons
// P89 : la valeur d'avant (pour « ↶ Annuler ») reste lue dans Grist par executerSuivi (module 20), ce qui télécharge la table des valeurs à chaque
// case modifiée. S.valeurs n'est pas transmise à sa place : elle peut dater d'une minute (saisie d'une autre personne, P36), et « ↶ Annuler »
// remettrait alors la valeur vue à l'écran au lieu de celle réellement remplacée. Grist ne permet pas au widget de ne lire que quelques lignes.
function enregistrerValeur(tid, dossier, col, valeur) {
  const k = cleValeurTableau(tid, dossier, col);
  S.tabSaisies = (S.tabSaisies || 0) + 1; S.tabEnCours = (S.tabEnCours || 0) + 1;   // P36 : pas de relecture des valeurs pendant un enregistrement
  const suite = (S.file.get(k) || Promise.resolve()).then(async () => {
    etat('Enregistrement…');
    const ex = S.valeurs.get(k);
    if (ex) {
      if (ex.valeur === valeur) { etat('Enregistré'); return; }
      await appliquerActions([['UpdateRecord', T_VAL, ex.rowId, { Valeur: valeur }]]);
      ex.valeur = valeur;
    } else {
      const r = await appliquerActions([['AddRecord', T_VAL, null, { Tableau: tid, Dossier: String(dossier), Colonne: col, Valeur: valeur }]]);
      S.valeurs.set(k, { rowId: r.retValues[0], valeur });
    }
    etat(`Enregistré à ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`);
    daterSaisieTableau(tid);
  }).catch(e => { etat(''); erreur('Enregistrement impossible : ' + e.message); }).finally(() => { S.tabEnCours = Math.max(0, (S.tabEnCours || 0) - 1); });
  S.file.set(k, suite);
  return suite;
}

// ----- Partage par profil, pastille du créateur, dossiers (alpha 0.62) -----
// Le partage règle ce que le widget affiche et laisse modifier ; il ne remplace pas les règles d'accès de Grist sur les tables.
const COULEURS_PROFIL = { Administrateur: '#3a3a3a', Direction: '#000091', Intendance: COULEURS_ESPACE.intendance, 'Vie scolaire': COULEURS_ESPACE.viesco, CPE: '#006B5F', 'Secrétariat': COULEURS_ESPACE.secretariat, Infirmier: COULEURS_ESPACE.infirmerie, Enseignant: '#6e445a' };
const couleurProfil = p => (Object.prototype.hasOwnProperty.call(COULEURS_PROFIL, p) && COULEURS_PROFIL[p]) || `hsl(${[...String(p || '?')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)} 35% 38%)`;
const listeProfils = () => [...new Set([...Object.keys(PROFILS_DEFAUT), ...(S.droitsProfils || []).map(p => p.Profil).filter(Boolean)])];
const restreint = t => !!(t && t.partage && t.partage.mode === 'profils');
const estCreateurTab = t => !!(t && t.proprietaire && S.moi && String(t.proprietaire.email).toLowerCase() === S.moi);
const adminTab = () => !!S.proprio || peutModifier('Administration') || !S.profilsActifs;
const peutVoirTab = t => !restreint(t) || estCreateurTab(t) || adminTab() || [...(t.partage.lecture || []), ...(t.partage.modification || [])].includes(S.profil);
const peutModifierTab = t => peutModifier('Tableaux') && (!restreint(t) || estCreateurTab(t) || adminTab() || (t.partage.modification || []).includes(S.profil));
const peutPartagerTab = t => !t || !t.proprietaire ? peutModifier('Tableaux') : estCreateurTab(t) || adminTab();
const pastilleProfil = t => (t.proprietaire && t.proprietaire.profil ? `<span class="pastille-profil" style="--c:${couleurProfil(t.proprietaire.profil)}" title="Créé par ${esc(t.proprietaire.email || '')}">${esc(t.proprietaire.profil)}</span>` : '');
const parentDe = d => d.split('/').slice(0, -1).join('/'), nomDe = d => d.split('/').pop();
const tousDossiers = () => { const L = new Set((S.dossiersTab || {}).liste || []); (S.tableaux || []).forEach(t => { let d = t.dossier; while (d) { L.add(d); d = parentDe(d); } }); return [...L].sort((x, y) => x.localeCompare(y)); };
const tableauxSous = d => (S.tableaux || []).filter(t => peutVoirTab(t) && (t.dossier === d || t.dossier.startsWith(d + '/')));
async function ecrireDossiers(liste, couleurs = (S.dossiersTab || {}).couleurs || {}) {
  liste = [...new Set(liste)].sort((x, y) => x.localeCompare(y)); await creerTablesSiBesoin();
  couleurs = Object.fromEntries(Object.entries(couleurs).filter(([d, c]) => c && liste.includes(d)));
  const conf = JSON.stringify({ type: 'dossiers', liste, couleurs });
  if (S.dossiersTab.rowId) await appliquerActions([['UpdateRecord', T_TAB, S.dossiersTab.rowId, { Config: conf }]]);
  else { const r = await appliquerActions([['AddRecord', T_TAB, null, { Nom: '(dossiers des tableaux)', Config: conf, Modifie_le: '' }]]); S.dossiersTab.rowId = r.retValues[0]; }
  S.dossiersTab.liste = liste; S.dossiersTab.couleurs = couleurs;
}
// Composition d'un tableau (nom et configuration, hors dossier) : distingue une vraie modification par une autre personne d'une simple saisie
// de valeurs, qui ne change que la date du tableau (P36)
const signatureTableau = (nom, conf) => `${String(nom || 'Sans titre')}\n${configTableau({ ...normaliserConfigTableau(conf), dossier: '' })}`;
// alpha 0.70 : « cible » eleves = élèves choisis un par un (numéros de dossier dans « eleves »), sinon classes et régimes cochés
const configTableau = t => JSON.stringify({ sources: t.sources, colonnes: t.colonnes, classes: t.classes, regimes: t.regimes, cible: t.cible === 'eleves' ? 'eleves' : 'classes', eleves: t.cible === 'eleves' ? (t.eleves || []).map(String) : [], dossier: t.dossier || '', proprietaire: t.proprietaire || null, partage: t.partage || { mode: 'tous', lecture: [], modification: [] }, couleur: t.couleur || '' });
// renommer ou supprimer un dossier : les tableaux et sous-dossiers suivent (supprimer remonte le contenu d'un niveau), leurs couleurs aussi
async function deplacerDossier(ancien, nouveau) {
  const conv = d => (d === ancien ? nouveau : d.startsWith(ancien + '/') ? (nouveau ? nouveau + d.slice(ancien.length) : d.slice(ancien.length + 1)) : d);
  const touches = S.tableaux.filter(t => t.dossier === ancien || t.dossier.startsWith(ancien + '/'));
  touches.forEach(t => { t.dossier = conv(t.dossier); });
  if (touches.length) await appliquerActions([['BulkUpdateRecord', T_TAB, touches.map(t => t.id), { Config: touches.map(configTableau) }]]);
  const C = Object.fromEntries(Object.entries((S.dossiersTab || {}).couleurs || {}).map(([d, c]) => [d === ancien && !nouveau ? '' : conv(d), c]).filter(([d]) => d));
  await ecrireDossiers(tousDossiers().map(conv).filter(Boolean).filter(d => d !== ancien || nouveau), C);
}
// Ranger un tableau dans un dossier (glisser-déposer sur une carte de dossier ou le fil d'Ariane)
async function rangerTableau(id, dossier) {
  const t = S.tableaux.find(x => x.id === id); if (!t || t.dossier === dossier || !peutModifierTab(t)) return;
  t.dossier = dossier; await appliquerActions([['UpdateRecord', T_TAB, t.id, { Config: configTableau(t) }]], { libelle: `tableau « ${t.nom} » rangé` });
  etat(`« ${t.nom} » rangé dans ${dossier ? `« ${nomDe(dossier)} »` : 'la racine'}`);
}
const COULEURS_TABLEAU = ['#000091', '#6A6AF4', '#6B3D96', '#447049', '#00877A', '#B5830A', '#b34000', '#A3305A', '#a558a0', '#716043'];
const couleurDossier = d => couleurSure(((S.dossiersTab || {}).couleurs || {})[d]);   // validée à la lecture, et de nouveau avant d'entrer dans un attribut style
const dateCourte = v => { const d = enDate(v); return d ? d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; };

// ----- Liste des tableaux, rangés par dossiers (alpha 0.63 : dossiers sous « Créer un tableau ici », couleurs, recherche, glisser-déposer) -----
// P80 : les deux tables ne sont relues qu'à l'entrée dans la page (et à tout affichage demandé par le widget : synchronisation, « ↶ Annuler ») et après
// un enregistrement (dossier créé, renommé, coloré ou supprimé, tableau rangé). La recherche, le tri, l'ouverture d'un dossier et la demande de
// confirmation redessinent la page à partir de ce qui est en mémoire (redessinerTableaux), puis appliquent le profil comme le faisait chaque
// affichage (consultation seule, visite proposée…). Un tableau créé ou partagé entre-temps par une autre personne apparaît en revenant sur la page.
async function vueTableaux() {
  $('#vue').innerHTML = '<div class="vide">Chargement des tableaux…</div>';
  await chargerTableaux();
  if (S.page !== 'tableaux') return;
  dessinerTableaux();
}
function redessinerTableaux() { if (S.page !== 'tableaux') return; dessinerTableaux(); appliquerProfil(); }
function dessinerTableaux() {
  const dossiers = tousDossiers();   // P80 : la liste des dossiers est calculée une fois par affichage (elle l'était pour chaque carte)
  const ici = S.tabDossier && dossiers.includes(S.tabDossier) ? S.tabDossier : (S.tabDossier = '');
  const q = norm(S.tabQ || '').trim(), tri = S.tabTri || 'recent';
  const trier = l => [...l].sort((a, b) => tri === 'nom' ? a.nom.localeCompare(b.nom, 'fr') : String(b.modifie || '').localeCompare(String(a.modifie || '')));
  const sous = dossiers.filter(d => parentDe(d) === ici), tabs = trier(q ? S.tableaux.filter(t => peutVoirTab(t) && norm(`${t.nom} ${t.dossier}`).includes(q)) : S.tableaux.filter(t => t.dossier === ici && peutVoirTab(t)));
  const chemin = ici ? ici.split('/') : [], peutRanger = peutModifier('Tableaux');
  const ariane = `<nav class="ariane-dossiers" aria-label="Dossier ouvert"><button class="lien-bouton" data-dossier="" data-depot="">Tous les tableaux</button>${chemin.map((n, i) => { const d = chemin.slice(0, i + 1).join('/');
    return ` › <button class="lien-bouton" data-dossier="${esc(d)}" data-depot="${esc(d)}"${couleurDossier(d) ? ` style="--c:${couleurDossier(d)}"` : ''}>${esc(n)}</button>`; }).join('')}</nav>`;
  const nbSous = d => dossiers.filter(x => parentDe(x) === d).length;
  const carteDossier = d => { const dedans = tableauxSous(d), n = dedans.length, ns = nbSous(d), pts = dedans.slice(0, 8).map(t => `<i style="--c:${couleurSure(t.couleur, '#b8b0a0')}"></i>`).join('');
    return `<button class="carte-dossier" data-dossier="${esc(d)}" data-depot="${esc(d)}" style="--c:${couleurDossier(d) || '#c8a45a'}"><span class="cd-icone" aria-hidden="true"></span>
      <strong>${esc(nomDe(d))}</strong><span class="cd-compte">${n || ns ? `${n ? `${n} tableau${n > 1 ? 'x' : ''}` : ''}${n && ns ? ', ' : ''}${ns ? `${ns} sous-dossier${ns > 1 ? 's' : ''}` : ''}` : 'vide'}</span>${pts ? `<span class="cd-points" aria-hidden="true">${pts}</span>` : ''}</button>`; };
  const carteTableau = t => `<button class="carte-tableau" data-id="${idSur(t.id)}" style="--c:${couleurSure(t.couleur, '#716043')}" ${peutModifierTab(t) ? 'draggable="true"' : ''}>
      <span class="ct-tete"><span class="ct-ico" aria-hidden="true"></span><strong>${esc(t.nom)}</strong>${pastilleProfil(t)}</span>
      <span class="ct-meta">${t.cible === 'eleves' ? resumeElevesTab(t) : `${t.classes.length ? esc(t.classes.map(courtClasse).join(', ')) : 'Toutes les classes'}${t.regimes.length ? ` · ${esc(t.regimes.join(', '))}` : ''}`}</span>
      <span class="ct-meta">${Number(t.sources.length) || 0} information${t.sources.length > 1 ? 's' : ''} élève, ${Number(t.colonnes.length) || 0} colonne${t.colonnes.length > 1 ? 's' : ''} de travail</span>
      <span class="ct-pied">${q && t.dossier ? `<span class="ct-dossier">${esc(t.dossier.split('/').join(' › '))}</span>` : ''}${restreint(t) ? `<span class="partage-tab">Partage restreint${peutModifierTab(t) ? '' : ' · lecture seule'}</span>` : ''}
        ${t.modifie ? `<span class="note" style="margin:0 0 0 auto">${esc(dateCourte(t.modifie))}</span>` : ''}</span></button>`;
  $('#vue').innerHTML = `<div class="page page-tableaux">
    <h1>Tableaux de travail</h1>
    <p class="intro">Les informations des élèves proviennent de ${SERVICE_INSCRIPTION} et restent en lecture seule. Seules les colonnes de travail que tu ajoutes sont modifiables. Range les tableaux dans des dossiers (glisse une carte sur un dossier) ; leur créateur choisit quels profils peuvent les voir ou les modifier.</p>
    <div class="tab-barre">${ariane}<span style="flex:1"></span>
      <input type="search" id="tab-q" placeholder="Chercher un tableau…" value="${esc(S.tabQ || '')}" aria-label="Chercher un tableau dans tous les dossiers">
      <div class="bascule" role="group" aria-label="Ordre des tableaux"><button data-tab-tri="recent" aria-pressed="${tri === 'recent'}">Récents</button><button data-tab-tri="nom" aria-pressed="${tri === 'nom'}">A → Z</button></div></div>
    ${peutModifier('Tableaux') && !q ? `<button class="bouton bouton-creer" id="nouveau"><span aria-hidden="true">＋</span> Créer un tableau ${ici ? `dans « ${esc(nomDe(ici))} »` : 'ici'}</button>` : ''}
    ${ici && peutRanger && !q ? `<div class="dossier-outils" style="--c:${couleurDossier(ici) || '#c8a45a'}"><span class="cd-icone petite" aria-hidden="true"></span><strong>${esc(nomDe(ici))}</strong>
      <span class="renommer"><input type="text" id="dossier-nouveau-nom" value="${esc(nomDe(ici))}" aria-label="Nouveau nom du dossier"><button class="bouton second petit" id="dossier-renommer">Renommer</button></span>
      <span class="palette petite" role="radiogroup" aria-label="Couleur du dossier"><button type="button" role="radio" class="pal-commun" data-dossier-couleur="" aria-checked="${!couleurDossier(ici)}" title="Sans couleur">aucune</button>${COULEURS_TABLEAU.map(c => `<button type="button" role="radio" style="--c:${c}" data-dossier-couleur="${c}" aria-checked="${couleurDossier(ici) === c}" title="${c}"></button>`).join('')}</span>
      <button class="bouton danger petit" id="dossier-supprimer">${S.confDossier === ici ? 'Confirmer : supprimer le dossier' : 'Supprimer ce dossier'}</button></div>
      ${S.confDossier === ici ? '<p class="note">Les tableaux et sous-dossiers qu’il contient remontent d’un niveau ; aucun tableau n’est supprimé.</p>' : ''}` : ''}
    ${q ? '' : `<section class="tab-section"><h2>Dossiers <span class="nb-section">${sous.length}</span></h2>
      <div class="grille-dossiers">${sous.map(carteDossier).join('')}
        ${peutRanger ? `<div class="carte-dossier nouveau-dossier-carte"><span class="cd-icone" aria-hidden="true"></span><input type="text" id="dossier-nom" placeholder="Nom du nouveau dossier" aria-label="Nom du nouveau dossier"><button class="bouton second petit" id="dossier-creer">Nouveau dossier</button></div>` : ''}</div>
      ${!sous.length && !peutRanger ? '<p class="note">Aucun sous-dossier.</p>' : ''}</section>`}
    <section class="tab-section"><h2>${q ? `Résultats pour « ${esc(S.tabQ)} »` : 'Tableaux'} <span class="nb-section">${tabs.length}</span></h2>
      <div class="liste-tableaux">${tabs.map(carteTableau).join('')}</div>
      ${tabs.length ? '' : `<p class="vide">${q ? 'Aucun tableau ne correspond.' : ici ? 'Ce dossier ne contient pas encore de tableau.' : 'Aucun tableau pour l’instant. Crée le premier : liste d’appel, retour de documents, répartition en groupes…'}</p>`}</section>
  </div>`;
  if ($('#nouveau')) $('#nouveau').addEventListener('click', () => {
    S.brouillon = { id: null, nom: '', classes: [], regimes: [], cible: 'classes', eleves: [], sources: ['nom', 'prenom', 'classe'], colonnes: [{ id: nouvelId(), nom: '', type: 'texte', choix: '' }],
      dossier: ici, proprietaire: { email: S.moi || '', profil: S.profil || '' }, partage: { mode: 'tous', lecture: [], modification: [] }, couleur: '' };
    aller('editeur');
  });
  rechercheVive('#tab-q', x => { S.tabQ = x; }, () => redessinerTableaux());
  $('#vue').querySelectorAll('[data-tab-tri]').forEach(b => b.addEventListener('click', () => { S.tabTri = b.dataset.tabTri; redessinerTableaux(); }));
  $('#vue').querySelectorAll('[data-dossier]').forEach(b => b.addEventListener('click', () => { S.tabDossier = b.dataset.dossier; S.confDossier = null; redessinerTableaux(); }));
  if ($('#dossier-nom')) $('#dossier-nom').addEventListener('keydown', ev => { if (ev.key === 'Enter') $('#dossier-creer').click(); });
  if ($('#dossier-creer')) $('#dossier-creer').addEventListener('click', async () => {
    const n = $('#dossier-nom').value.trim().replace(/\//g, '-');
    if (!n) return erreur('Donne un nom au dossier.');
    const d = ici ? `${ici}/${n}` : n; if (tousDossiers().includes(d)) return erreur(`Le dossier « ${n} » existe déjà ici.`);
    try { erreur(''); await ecrireDossiers([...tousDossiers(), d]); etat('Dossier créé'); vueTableaux(); } catch (e) { erreur('Création du dossier impossible : ' + e.message); }
  });
  if ($('#dossier-renommer')) $('#dossier-renommer').addEventListener('click', async () => {
    const n = ($('#dossier-nouveau-nom').value || '').trim().replace(/\//g, '-');
    if (!n) return erreur('Écris le nouveau nom du dossier.');
    if (n === nomDe(ici)) return;
    const nv = parentDe(ici) ? `${parentDe(ici)}/${n}` : n; if (tousDossiers().includes(nv)) return erreur(`Le dossier « ${n} » existe déjà.`);
    try { erreur(''); await deplacerDossier(ici, nv); S.tabDossier = nv; etat('Dossier renommé'); vueTableaux(); } catch (e) { erreur('Renommage impossible : ' + e.message); }
  });
  $('#vue').querySelectorAll('[data-dossier-couleur]').forEach(b => b.addEventListener('click', async () => {
    try { await ecrireDossiers(tousDossiers(), { ...S.dossiersTab.couleurs, [ici]: b.dataset.dossierCouleur }); etat('Couleur du dossier enregistrée'); vueTableaux(); } catch (e) { erreur('Enregistrement impossible : ' + e.message); } }));
  if ($('#dossier-supprimer')) $('#dossier-supprimer').addEventListener('click', async () => {
    if (S.confDossier !== ici) { S.confDossier = ici; return redessinerTableaux(); }
    try { await deplacerDossier(ici, parentDe(ici)); S.confDossier = null; S.tabDossier = parentDe(ici); etat('Dossier supprimé, contenu remonté'); vueTableaux(); } catch (e) { erreur('Suppression impossible : ' + e.message); }
  });
  $('#vue').querySelectorAll('.carte-tableau[data-id]').forEach(b => b.addEventListener('click', () => { S.tableauId = Number(b.dataset.id); S.qTab = ''; aller('tableau'); }));
  // Glisser une carte de tableau sur un dossier (ou sur le fil d'Ariane) pour l'y ranger
  $('#vue').querySelectorAll('.carte-tableau[draggable="true"]').forEach(b => b.addEventListener('dragstart', ev => { ev.dataTransfer.setData('text/plain', b.dataset.id); ev.dataTransfer.effectAllowed = 'move'; b.classList.add('glisse'); }));
  $('#vue').querySelectorAll('.carte-tableau').forEach(b => b.addEventListener('dragend', () => b.classList.remove('glisse')));
  $('#vue').querySelectorAll('[data-depot]').forEach(z => {
    z.addEventListener('dragover', ev => { ev.preventDefault(); z.classList.add('depot'); });
    z.addEventListener('dragleave', () => z.classList.remove('depot'));
    z.addEventListener('drop', async ev => { ev.preventDefault(); z.classList.remove('depot'); const id = Number(ev.dataTransfer.getData('text/plain'));
      if (!id) return; try { await rangerTableau(id, z.dataset.depot); vueTableaux(); } catch (e) { erreur('Rangement impossible : ' + e.message); } });
  });
}
const nouvelId = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// ----- Création / modification d'un tableau -----
// Alpha 0.73.3 : une information d'une famille protégée (prot : besoins, familiales…) n'est ni proposée, ni affichée, ni exportée pour un profil
// qui ne la lit pas ; elle reste dans le tableau enregistré (un autre profil la voit), l'enregistrement par ce profil ne la retire pas
const sourceProposee = s => !s.prot || voitProtege(s.prot), sourceVue = id => !!SOURCE[id] && sourceProposee(SOURCE[id]);
function vueEditeur() {
  const B = S.brouillon;
  if (!B) return aller('tableaux');
  const classes = classesPresentes(S.eleves);
  const regimes = regimesPresents(S.eleves);
  const groupes = [...new Set(SOURCES.filter(sourceProposee).map(s => s.groupe))];
  // alpha 0.73 (lot 3) : colonnes enregistrées que le brouillon n'a plus, avec le nombre de valeurs saisies qui partiront à l'enregistrement
  const retirees = colonnesRetirees(B), nbVal = B.id ? [...S.valeurs.entries()].filter(([k, v]) => k.startsWith(`${B.id}|`) && !vide(v.valeur)).length : 0;
  $('#vue').innerHTML = `<div class="page">
    <h1>${B.id ? 'Modifier le tableau' : 'Nouveau tableau'}</h1>
    <p class="intro">Choisis les élèves concernés, les informations à afficher, puis les colonnes à remplir.</p>
    <fieldset><legend>Nom du tableau</legend>
      <input type="text" id="ed-nom" value="${esc(B.nom)}" placeholder="Ex. : Retour des autorisations de sortie" style="width:100%;max-width:480px"></fieldset>
    <fieldset><legend>Rangement et couleur</legend>
      <div class="actions" style="align-items:flex-end;gap:24px">
      <label class="champ"><div class="lbl">Dossier</div><select id="ed-dossier"><option value="">(racine : tous les tableaux)</option>${tousDossiers().map(d => `<option value="${esc(d)}" ${B.dossier === d ? 'selected' : ''}>${esc(d.split('/').join(' › '))}</option>`).join('')}</select></label>
      <div class="champ"><div class="lbl">Couleur de la carte</div><span class="palette" role="radiogroup" aria-label="Couleur du tableau"><button type="button" role="radio" class="pal-commun" data-ed-couleur="" aria-checked="${!B.couleur}">aucune</button>${COULEURS_TABLEAU.map(c => `<button type="button" role="radio" style="--c:${c}" data-ed-couleur="${c}" aria-checked="${B.couleur === c}" title="${c}"></button>`).join('')}</span></div></div>
      <p class="aide">Créateur : ${B.proprietaire && B.proprietaire.profil ? `${pastilleProfil(B)} <span class="note">${esc(B.proprietaire.email || '')}</span>` : 'inconnu (tableau créé avant l’alpha 0.62)'}</p></fieldset>
    <fieldset class="ed-partage"><legend>Partage</legend>${(() => { const P = B.partage, ok = peutPartagerTab(B.id ? S.tableaux.find(x => x.id === B.id) : null), dis = ok ? '' : 'disabled';
      return `<label style="display:block"><input type="radio" name="ed-partage" value="tous" ${P.mode !== 'profils' ? 'checked' : ''} ${dis}> Tous les profils qui ont accès aux tableaux de travail</label>
      <label style="display:block"><input type="radio" name="ed-partage" value="profils" ${P.mode === 'profils' ? 'checked' : ''} ${dis}> Seulement les profils cochés ci-dessous</label>
      <table class="travail sans-tri partage-profils" ${P.mode === 'profils' ? '' : 'hidden'}><thead><tr><th class="t">Profil</th><th>Voir</th><th>Modifier</th></tr></thead><tbody>
        ${listeProfils().map(p => `<tr><td class="s"><span class="pastille-profil" style="--c:${couleurProfil(p)}">${esc(p)}</span></td>
          <td style="text-align:center"><input type="checkbox" data-partage="lecture" value="${esc(p)}" ${(P.lecture || []).includes(p) || (P.modification || []).includes(p) ? 'checked' : ''} ${dis}></td>
          <td style="text-align:center"><input type="checkbox" data-partage="modification" value="${esc(p)}" ${(P.modification || []).includes(p) ? 'checked' : ''} ${dis}></td></tr>`).join('')}</tbody></table>
      <p class="aide">${ok ? '' : 'Seuls le créateur du tableau et l’administration règlent le partage. '}Le créateur et l’administration gardent toujours l’accès. Ce partage règle ce que le widget affiche et laisse modifier ; il ne remplace pas les règles d’accès de Grist (les valeurs restent dans la table Tableaux_valeurs).</p>`; })()}</fieldset>
    <fieldset class="ed-eleves"><legend>Élèves concernés</legend>
      <div class="seg" role="radiogroup" aria-label="Choix des élèves">${[['classes', 'Par classe et régime'], ['eleves', 'Élèves choisis un par un']].map(([v, l]) => `<button type="button" role="radio" data-ed-cible="${v}" aria-checked="${(B.cible === 'eleves') === (v === 'eleves')}"><span>${l}</span></button>`).join('')}</div>
      ${B.cible === 'eleves' ? `<p class="aide">Cherche chaque élève par son nom (Entrée ajoute le premier trouvé), dans n’importe quelle classe, ou ajoute toute une classe puis retire ceux qui ne sont pas concernés.</p>
      ${choixElevesHTML('ed', 'ed', B.eleves, { quoi: 'au tableau' })}` : `<p class="aide">Ne rien cocher revient à prendre tous les élèves.</p>
      <div class="cases">${classes.map(c => `<label><input type="checkbox" data-liste="classes" value="${esc(c)}" ${B.classes.includes(c) ? 'checked' : ''}>${esc(c)}</label>`).join('')}
        <h4>Régime</h4>${regimes.map(r => `<label><input type="checkbox" data-liste="regimes" value="${esc(r)}" ${B.regimes.includes(r) ? 'checked' : ''}>${esc(r)}</label>`).join('')}</div>`}</fieldset>
    <fieldset><legend>Informations élève (lecture seule)</legend>
      <div class="cases">${groupes.map(g => `<h4>${esc(g)}</h4>` + SOURCES.filter(s => s.groupe === g && sourceProposee(s)).map(s =>
        `<label><input type="checkbox" data-liste="sources" value="${esc(s.id)}" ${B.sources.includes(s.id) ? 'checked' : ''}>${esc(s.label)}</label>`).join('')).join('')}</div></fieldset>
    <fieldset><legend>Colonnes de travail (modifiables)</legend>
      <p class="aide">Pour une liste de choix, indique les valeurs séparées par des virgules, par exemple : Rendu, Manquant, Relancé. Les flèches ↑ et ↓ changent l’ordre des colonnes ; les valeurs déjà saisies suivent leur colonne.</p>
      <div id="ed-colonnes">${B.colonnes.map((c, i) => `<div class="col-travail" data-i="${i}">
        <input type="text" data-champ="nom" value="${esc(c.nom)}" placeholder="Nom de la colonne" aria-label="Nom de la colonne">
        <select data-champ="type" aria-label="Type">${Object.entries(TYPES).map(([k, l]) => `<option value="${k}" ${c.type === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <input type="text" data-champ="choix" value="${esc(c.choix || '')}" placeholder="Valeurs possibles" aria-label="Valeurs possibles" ${c.type === 'choix' ? '' : 'hidden'}>
        <span class="col-actions">
          <button type="button" class="bouton second petit" data-monter="${i}" title="Monter cette colonne" aria-label="Monter la colonne ${esc(c.nom || `n° ${i + 1}`)}" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="bouton second petit" data-descendre="${i}" title="Descendre cette colonne" aria-label="Descendre la colonne ${esc(c.nom || `n° ${i + 1}`)}" ${i === B.colonnes.length - 1 ? 'disabled' : ''}>↓</button>
          <button class="bouton danger" data-retirer="${i}">Retirer</button></span></div>`).join('')}</div>
      ${retirees.length ? `<p class="motifs-cas">${retirees.map(({ c, n }) => `Colonne « ${esc(c.nom)} » retirée${n ? ` : ses ${n} valeur${n > 1 ? 's' : ''} saisie${n > 1 ? 's' : ''} seront supprimées à l’enregistrement` : ' (aucune valeur saisie)'}`).join('<br>')}.</p>` : ''}
      <button class="bouton second" id="ed-ajouter">Ajouter une colonne</button></fieldset>
    <div class="actions">
      <button class="bouton" id="ed-enregistrer">${B.id ? 'Enregistrer les modifications' : 'Créer le tableau'}</button>
      <button class="bouton second" id="ed-annuler">Annuler</button>
      ${B.id ? `<button class="bouton danger" id="ed-supprimer" style="margin-left:auto">${S.confirmer ? `Confirmer la suppression (récupérable dans la corbeille)${nbVal ? ` : ${nbVal} valeur${nbVal > 1 ? 's' : ''} saisie${nbVal > 1 ? 's' : ''}` : ''}` : 'Supprimer ce tableau'}</button>` : ''}
    </div></div>`;

  $('#ed-nom').addEventListener('input', ev => { B.nom = ev.target.value; });
  $('#ed-dossier').addEventListener('change', ev => { B.dossier = ev.target.value; });
  $('#vue').querySelectorAll('[data-ed-couleur]').forEach(b => b.addEventListener('click', () => { B.couleur = b.dataset.edCouleur; $('#vue').querySelectorAll('[data-ed-couleur]').forEach(x => x.setAttribute('aria-checked', x === b)); }));
  $('#vue').querySelectorAll('[name=ed-partage]').forEach(r => r.addEventListener('change', () => { B.partage.mode = r.value; $('#vue').querySelector('.partage-profils').hidden = r.value !== 'profils'; }));
  $('#vue').querySelectorAll('[data-partage]').forEach(cb => cb.addEventListener('change', () => {
    const L = (B.partage[cb.dataset.partage] ||= []); if (cb.checked) { if (!L.includes(cb.value)) L.push(cb.value); } else L.splice(L.indexOf(cb.value), 1);
    if (cb.dataset.partage === 'modification' && cb.checked) { const v = [...$('#vue').querySelectorAll('[data-partage="lecture"]')].find(x => x.value === cb.value); if (v && !v.checked) { v.checked = true; v.dispatchEvent(new Event('change')); } }
    if (cb.dataset.partage === 'lecture' && !cb.checked) { const m = [...$('#vue').querySelectorAll('[data-partage="modification"]')].find(x => x.value === cb.value); if (m && m.checked) { m.checked = false; m.dispatchEvent(new Event('change')); } }
  }));
  $('#vue').querySelectorAll('[data-liste]').forEach(cb => cb.addEventListener('change', () => {
    const l = B[cb.dataset.liste];
    if (cb.checked) { if (!l.includes(cb.value)) l.push(cb.value); } else l.splice(l.indexOf(cb.value), 1);
  }));
  // alpha 0.70 : passer aux élèves choisis reprend les élèves des classes et régimes cochés, pour n'avoir plus qu'à ajouter ou retirer
  $('#vue').querySelectorAll('[data-ed-cible]').forEach(b => b.addEventListener('click', () => {
    const v = b.dataset.edCible; if (v === B.cible) return;
    if (v === 'eleves' && !(B.eleves || []).length && (B.classes.length || B.regimes.length)) B.eleves = lignesTableau({ ...B, cible: 'classes' }).map(e => String(e[COL.dossier]));
    B.cible = v; B.eleves = B.eleves || []; vueEditeur();
  }));
  brancherChoixEleves($('#vue'), 'ed', () => B.eleves || [], (k, L) => { B.eleves = L; vueEditeur(); });
  $('#ed-colonnes').addEventListener('input', ev => {
    const ligne = ev.target.closest('.col-travail'); if (!ligne) return;
    const c = B.colonnes[Number(ligne.dataset.i)]; c[ev.target.dataset.champ] = ev.target.value;
    if (ev.target.dataset.champ === 'type') ligne.querySelector('[data-champ=choix]').hidden = c.type !== 'choix';
  });
  $('#ed-colonnes').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.retirer !== undefined) { B.colonnes.splice(Number(b.dataset.retirer), 1); B.confirme = null; return vueEditeur(); }
    // P30 : monter ou descendre une colonne. Chaque colonne garde son identifiant : ses valeurs la suivent
    const sens = b.dataset.monter !== undefined ? -1 : b.dataset.descendre !== undefined ? 1 : 0; if (!sens) return;
    const i = Number(sens < 0 ? b.dataset.monter : b.dataset.descendre), j = i + sens; if (!(j >= 0 && j < B.colonnes.length)) return;
    [B.colonnes[i], B.colonnes[j]] = [B.colonnes[j], B.colonnes[i]]; vueEditeur();
    const f = [sens < 0 ? 'monter' : 'descendre', sens < 0 ? 'descendre' : 'monter'].map(a => $(`#ed-colonnes [data-${a}="${j}"]`)).find(x => x && !x.disabled); if (f) f.focus();
  });
  // P35 : le curseur arrive dans le nom de la colonne ajoutée
  $('#ed-ajouter').addEventListener('click', () => { B.colonnes.push({ id: nouvelId(), nom: '', type: 'texte', choix: '' }); vueEditeur();
    const n = $('#ed-colonnes .col-travail:last-child [data-champ=nom]'); if (n) n.focus(); });
  $('#ed-annuler').addEventListener('click', () => B.id ? (S.tableauId = B.id, aller('tableau')) : aller('tableaux'));
  $('#ed-enregistrer').addEventListener('click', enregistrerTableau);
  if (B.id) $('#ed-supprimer').addEventListener('click', async () => {
    if (!S.confirmer) { S.confirmer = true; return vueEditeur(); }
    try {
      const ids = [...S.valeurs.entries()].filter(([k]) => k.startsWith(`${B.id}|`)).map(([, v]) => v.rowId);
      const actions = [['RemoveRecord', T_TAB, B.id]];
      if (ids.length) actions.unshift(['BulkRemoveRecord', T_VAL, ids]);
      await appliquerActions(actions, { libelle: `suppression du tableau « ${B.nom} »` });
      const nom = B.nom; S.brouillon = null; aller('tableaux');
      // P11 : la suppression n'est pas définitive, le message le rappelle
      etat(`Tableau « ${nom} » supprimé : « ↶ Annuler » le rétablit, et il reste dans la corbeille.`);
    } catch (e) { erreur('Suppression impossible : ' + e.message); }
  });
}

// Colonnes de l'ancienne configuration (en mémoire) absentes du brouillon, avec le nombre de valeurs non vides saisies dans chacune
function colonnesRetirees(B) {
  const ancien = B.id ? S.tableaux.find(t => t.id === B.id) : null; if (!ancien) return [];
  const gardees = new Set(B.colonnes.map(c => c.id));
  return ancien.colonnes.filter(c => !gardees.has(c.id)).map(c => ({ c, n: [...S.valeurs.entries()].filter(([k, v]) => { const [t, , col] = k.split('|'); return Number(t) === B.id && col === c.id && !vide(v.valeur); }).length }));
}
async function enregistrerTableau() {
  const B = S.brouillon;
  B.nom = B.nom.trim();
  if (!B.nom) return erreur('Donne un nom au tableau.');
  // alpha 0.73 (lot 3) : vider le nom d'une colonne déjà enregistrée ne la retire plus en silence (ses valeurs seraient supprimées) ;
  // une colonne ajoutée et laissée sans nom est simplement ignorée
  const ancien = B.id ? S.tableaux.find(t => t.id === B.id) : null, idsAnciens = new Set((ancien ? ancien.colonnes : []).map(c => c.id));
  const sansNom = B.colonnes.map((c, i) => [c, i]).filter(([c]) => !c.nom.trim() && idsAnciens.has(c.id));
  if (sansNom.length) return erreur(`Colonne ${sansNom.map(([c, i]) => `n° ${i + 1}${(ancien.colonnes.find(x => x.id === c.id) || {}).nom ? ` (« ${(ancien.colonnes.find(x => x.id === c.id) || {}).nom} »)` : ''}`).join(', ')} sans nom : donne-lui un nom, ou clique sur « Retirer » si elle doit disparaître avec ses valeurs.`);
  B.colonnes = B.colonnes.filter(c => c.nom.trim());
  if (!B.sources.length && !B.colonnes.length) return erreur('Choisis au moins une information ou une colonne.');
  if (B.cible === 'eleves' && !(B.eleves || []).length) return erreur('Élèves choisis un par un : ajoute au moins un élève, ou reviens à « Par classe et régime ».');
  B.sources = SOURCES.map(s => s.id).filter(id => B.sources.includes(id)); // ordre logique
  if (B.partage) B.partage.lecture = [...new Set([...(B.partage.lecture || []), ...(B.partage.modification || [])])];   // modifier, c'est aussi voir
  if (B.partage && B.partage.mode === 'profils' && !(B.partage.lecture || []).length) return erreur('Partage restreint : coche au moins un profil, ou choisis « Tous les profils ».');
  const config = configTableau({ ...B, colonnes: B.colonnes.map(c => ({ id: c.id, nom: c.nom.trim(), type: c.type, choix: c.choix || '' })) });
  const maintenant = new Date().toISOString();
  const bouton = () => $('#ed-enregistrer');
  try {
    bouton().disabled = true;
    await creerTablesSiBesoin();
    if (B.id) {
      // alpha 0.73 (lot 3) : relecture juste avant d'écrire. Les valeurs à supprimer sont celles de Grist (y compris saisies par d'autres
      // depuis l'ouverture) ; colonnes retirées qui ont des valeurs, ou tableau modifié par une autre personne depuis l'ouverture de
      // l'éditeur : un message dit ce qui sera touché et l'enregistrement attend un second clic (B.confirme = ce qui a été montré)
      const frais = enLignes(await grist.docApi.fetchTable(T_TAB)).find(r => r.id === B.id);
      if (!frais) throw new Error('ce tableau a été supprimé entre-temps par une autre personne (il est peut-être dans la corbeille).');
      let conf = {}; try { conf = JSON.parse(frais.Config || '{}'); } catch (e) { /* config illisible */ }
      const colsGrist = normaliserConfigTableau(estDicoJSON(conf) ? conf : {}).colonnes, gardees = new Set(B.colonnes.map(c => c.id));
      const retirees = colsGrist.filter(c => !gardees.has(c.id));
      const valeurs = enLignes(await grist.docApi.fetchTable(T_VAL)).filter(r => Number(r.Tableau) === B.id && retirees.some(c => c.id === String(r.Colonne)));
      // P36 : la date change aussi à la première saisie de valeurs ; « modifié par une autre personne » seulement si le nom ou la composition ont changé
      const pleines = valeurs.filter(r => !vide(r.Valeur)), autre = !!(B.modifie && frais.Modifie_le !== B.modifie && (B.signature === undefined || signatureTableau(frais.Nom, estDicoJSON(conf) ? conf : {}) !== B.signature));
      const signe = `${autre ? frais.Modifie_le : ''}|${retirees.map(c => c.id).join(',')}|${pleines.length}`;
      if ((autre || pleines.length) && B.confirme !== signe) {
        B.confirme = signe;
        const par = c => pleines.filter(r => String(r.Colonne) === c.id).length;
        erreur([autre ? `Ce tableau a été modifié par une autre personne depuis que tu l’as ouvert${frais.Modifie_le ? ` (le ${dateCourte(frais.Modifie_le)})` : ''} : en enregistrant, ta version remplacera la sienne (« Annuler » pour voir la sienne).` : '',
          pleines.length ? `${retirees.filter(par).map(c => `« ${c.nom} » (${par(c)} valeur${par(c) > 1 ? 's' : ''})`).join(', ')} : ${pleines.length} valeur${pleines.length > 1 ? 's' : ''} saisie${pleines.length > 1 ? 's' : ''} seront supprimée${pleines.length > 1 ? 's' : ''} (copiées dans la corbeille, « ↶ Annuler » reste possible).` : '',
          'Clique à nouveau pour confirmer.'].filter(Boolean).join(' '));
        const b = bouton(); if (b) { b.disabled = false; b.textContent = pleines.length ? `Confirmer : enregistrer et supprimer ${pleines.length} valeur${pleines.length > 1 ? 's' : ''}` : 'Confirmer : enregistrer quand même'; b.classList.add('danger'); }
        return;
      }
      // dossier non changé dans l'éditeur : celui de Grist (le rangement et le renommage de dossier réécrivent Config sans toucher Modifie_le)
      const dossier = 'dossierOuvert' in B && B.dossier === B.dossierOuvert && typeof conf.dossier === 'string' ? conf.dossier : B.dossier;
      const actions = [['UpdateRecord', T_TAB, B.id, { Nom: B.nom, Config: dossier === B.dossier ? config : JSON.stringify({ ...JSON.parse(config), dossier }), Modifie_le: maintenant }]];
      if (valeurs.length) actions.push(['BulkRemoveRecord', T_VAL, valeurs.map(r => r.id)]);
      await appliquerActions(actions, { libelle: `tableau « ${B.nom} »` });
      S.tableauId = B.id;
    } else {
      const r = await appliquerActions([['AddRecord', T_TAB, null, { Nom: B.nom, Config: config, Modifie_le: maintenant }]]);
      S.tableauId = r.retValues[0];
    }
    S.brouillon = null; S.qTab = ''; erreur('');
    await chargerTableaux();
    aller('tableau');
  } catch (e) {
    erreur('Enregistrement impossible : vérifie le niveau « Accès complet au document » et tes droits d’édition. ' + e.message);
    const b = bouton(); if (b) b.disabled = false;
  }
}

// ----- Affichage et saisie d'un tableau -----
function lignesTableau(t) {
  if (t.cible === 'eleves') { const choisis = new Set((t.eleves || []).map(String)); return trierEleves(S.eleves.filter(e => estInscrit(e) && choisis.has(String(e[COL.dossier])))); }
  return trierEleves(S.eleves.filter(e => estInscrit(e) && (!t.classes.length || t.classes.includes(e[COL.classe])) && (!t.regimes.length || t.regimes.includes(e[COL.regime]))));
}
const resumeElevesTab = t => { const L = lignesTableau(t), n = L.length, cl = new Set(L.map(e => e[COL.classe])).size;
  return `${n} élève${n > 1 ? 's' : ''} choisi${n > 1 ? 's' : ''}${cl > 1 ? ` dans ${cl} classes` : cl === 1 ? ` en ${esc(courtClasse(L[0][COL.classe] || ''))}` : ''}`; };
// Ajout ou retrait d'élèves depuis le tableau ouvert (alpha 0.70), enregistré aussitôt dans la configuration du tableau
async function majElevesTableau(t, liste) {
  const avant = t.eleves; t.eleves = liste.map(String);
  const quand = new Date().toISOString();
  try { await appliquerActions([['UpdateRecord', T_TAB, t.id, { Config: configTableau(t), Modifie_le: quand }]]); t.modifie = quand; etat(`${liste.length} élève${liste.length > 1 ? 's' : ''} dans le tableau`); }
  catch (e) { t.eleves = avant; erreur('Enregistrement impossible : ' + e.message); }
}

// ----- Tableaux de travail : feuilles par classe (comme les onglets d'un classeur), PDF et Excel -----
const valeurTravail = (t, e, c) => { const v = (S.valeurs.get(cleValeurTableau(t.id, e[COL.dossier], c.id)) || {}).valeur ?? ''; return c.type === 'case' ? (v ? 'X' : '') : v; };
function feuillesTableau(t) {
  const L = lignesTableau(t), classes = [...new Set(L.map(e => e[COL.classe] || 'Sans classe'))].sort(triClasses);
  return classes.map(c => [c, L.filter(e => (e[COL.classe] || 'Sans classe') === c)]);
}
// P26 : PDF, Excel et CSV passent par la même préparation. Mêmes colonnes, mêmes valeurs (une case cochée vaut « X »), même règle pour les lignes :
// la classe de l'onglet affiché si un onglet est choisi, sinon toutes les classes. Le filtre de recherche des lignes n'est suivi par aucun export
// (les infobulles des boutons le disent). L'onglet ne compte que pour le tableau affiché.
function preparerExportTableau(t) {
  const feuille = S.tabFeuilleDe === t.id ? (S.tabFeuille || '') : '';
  const sources = t.sources.filter(sourceVue), entetes = [...sources.map(id => SOURCE[id].label), ...t.colonnes.map(c => c.nom)];
  const ligne = e => [...sources.map(id => SOURCE[id].get(e) ?? ''), ...t.colonnes.map(c => valeurTravail(t, e, c))];
  const feuilles = feuillesTableau(t).filter(([c]) => !feuille || c === feuille);
  return { feuille, sources, entetes, ligne, feuilles, total: feuilles.reduce((n, [, l]) => n + l.length, 0), nom: `${t.nom}${feuille ? ` ${courtClasse(feuille)}` : ''}` };
}
// Ce que les exports contiennent, pour les infobulles des boutons
function contenuExportTableau(t) {
  const X = preparerExportTableau(t), n = feuillesTableau(t).length;
  return `${X.feuille ? `la classe affichée (${courtClasse(X.feuille)}) ; pour toutes les classes, reviens sur l’onglet « Toutes »` : n > 1 ? `les ${n} classes du tableau` : 'tous les élèves du tableau'}. Le filtre des lignes n’est pas suivi. Une case cochée vaut « X ».`;
}
async function pdfTableau(t, parPage) {
  const O = await optionsDoc('tableau-travail');
  const X = preparerExportTableau(t), { sources, entetes, feuilles, total } = X, ligne = e => X.ligne(e).map(v => String(v ?? ''));
  if (parPage === undefined) parPage = O.parClasse !== 'non';
  // Les colonnes à remplir à la main gardent une largeur confortable ; lignes et colonnes vides : modèle « Tableaux de travail »
  const largeurs = Object.fromEntries(t.colonnes.map((c, i) => [sources.length + i, c.type === 'case' ? 14 : c.type === 'date' ? 22 : undefined]).filter(([, w]) => w));
  const sections = sectionsTravail(t.nom, entetes, feuilles.map(([c, l]) => [c, l.map(ligne)]), parPage, O, largeurs);
  exporterPDF({ modele: 'tableau-travail', nom: X.nom, titre: t.nom, paysage: entetes.length + (Number(O.colonnesVides) || 0) > 5, bordsNets: t.colonnes.length > 0 || Number(O.colonnesVides) > 0,
    sousTitre: `${total} élève${total > 1 ? 's' : ''}${X.feuille ? ` · ${X.feuille}` : feuilles.length > 1 ? ` · ${feuilles.length} classes${parPage ? ', une par page' : ''}` : ''}`, sections });
}
async function excelTableau(t) {
  try {
    etat('Préparation du classeur…');
    // SheetJS 0.18.5 (lib/xlsx, alpha 0.73.5) : écriture seule. Ses failles connues touchent la LECTURE d'un classeur : ne jamais ajouter
    // XLSX.read ou readFile avec cette version (passer d'abord à 0.20.3 ou plus, voir lib/LISEZ-MOI.txt)
    if (!window.XLSX) await chargerLib('xlsx/0.18.5/xlsx.full.min.js');
    const { entetes, ligne, feuilles, feuille, nom } = preparerExportTableau(t);
    const wb = window.XLSX.utils.book_new(), noms = new Set();
    const nomFeuille = n => { let b = String(n).replace(/[[\]:*?/\\]/g, ' ').slice(0, 31).trim() || 'Feuille', x = b, k = 2; while (noms.has(x)) x = `${b.slice(0, 28)} ${k++}`; noms.add(x); return x; };
    const ajouter = (nom, lignes) => { const ws = window.XLSX.utils.aoa_to_sheet([entetes, ...lignes]);
      ws['!cols'] = entetes.map((h, i) => ({ wch: Math.min(40, Math.max(String(h).length, ...lignes.map(l => String(l[i] ?? '').length)) + 2) }));
      ws['!autofilter'] = { ref: ws['!ref'] }; window.XLSX.utils.book_append_sheet(wb, ws, nomFeuille(nom)); };
    if (feuilles.length > 1) ajouter('Toutes les classes', feuilles.flatMap(([, l]) => l).map(ligne));
    feuilles.forEach(([c, l]) => ajouter(courtClasse(c), l.map(ligne)));
    window.XLSX.writeFile(wb, `${nomDeFichier(nom)}.xlsx`);
    etat(`Classeur téléchargé : ${feuille ? `la classe affichée (${courtClasse(feuille)})` : `${feuilles.length} onglet${feuilles.length > 1 ? 's' : ''} de classe`}`);
  } catch (err) { etat(''); erreur(`Création du fichier Excel impossible : ${err.message}. Tu peux utiliser le CSV.`); }
}

async function vueTableau() {
  if (!S.tableaux.some(t => t.id === S.tableauId)) { await chargerTableaux(); }
  const t = S.tableaux.find(x => x.id === S.tableauId);
  if (!t || !peutVoirTab(t)) return aller('tableaux');
  S.tabEditable = peutModifierTab(t);
  if (S.tabFeuilleDe !== t.id) { S.tabFeuille = ''; S.tabFeuilleDe = t.id; S.tabElevesOuvert = false; }
  const feuilles = feuillesTableau(t);
  if (S.tabFeuille && !feuilles.some(([c]) => c === S.tabFeuille)) S.tabFeuille = '';
  $('#vue').innerHTML = `<div class="page page-classeur" style="max-width:none">
    <h1>${esc(t.nom)} ${pastilleProfil(t)}</h1>
    ${t.cible === 'eleves' ? `<p class="note">${resumeElevesTab(t)}</p>` : ''}
    ${S.tabEditable ? '' : `<p class="note">${peutModifier('Tableaux') ? 'Ce tableau t’est partagé en lecture seule.' : 'Ton profil consulte les tableaux sans les modifier.'}</p>`}
    <div class="outils">
      <input type="search" id="tab-recherche" placeholder="Filtrer les lignes…" value="${esc(S.qTab)}" aria-label="Filtrer les lignes">
      <span id="tab-compteur" class="note" style="margin:0"></span>
      <span style="flex:1"></span>
      ${S.tabEditable && t.cible === 'eleves' ? `<button class="bouton second" id="tab-eleves" aria-expanded="${!!S.tabElevesOuvert}">Élèves (${(t.eleves || []).length})</button>` : ''}
      ${S.tabEditable ? '<button class="bouton second" id="tab-modifier">Modifier colonnes, élèves et partage</button>' : ''}
      ${peutModifier('Tableaux') ? '<button class="bouton second" id="tab-dupliquer" title="Ouvre un nouveau tableau avec les mêmes élèves, informations et colonnes, sans les valeurs saisies">Dupliquer</button>' : ''}
      ${feuilles.length > 1 ? `<label class="note" style="margin:0;display:flex;gap:6px;align-items:center" title="Chaque classe commence sur une nouvelle page (réglage par défaut : Modèles de documents › Tableaux de travail)"><input type="checkbox" id="tab-parpage" ${(S.tabParPage ?? (optionsDe('tableau-travail', modeleBrut('tableau-travail')).parClasse !== 'non')) ? 'checked' : ''}>une classe par page</label>` : ''}
      <button class="bouton second" id="tab-pdf" title="${esc(`PDF : ${contenuExportTableau(t)}`)}">PDF</button>
      <button class="bouton second" id="tab-xlsx" title="${esc(`Excel${!S.tabFeuille && feuilles.length > 1 ? ' (un onglet « Toutes les classes » et un onglet par classe)' : ''} : ${contenuExportTableau(t)}`)}">Excel</button>
      <button class="bouton second" id="tab-csv" title="${esc(`CSV : ${contenuExportTableau(t)}`)}">CSV</button>
      <button class="bouton second" id="tab-actualiser" title="Relit le tableau et ses valeurs ; les saisies des autres personnes arrivent aussi d’elles-mêmes, toutes les minutes">Actualiser</button>
    </div>
    ${S.tabEditable && t.cible === 'eleves' && S.tabElevesOuvert ? `<section class="tab-eleves-panneau" aria-label="Élèves du tableau">${choixElevesHTML('tv', 'tv', t.eleves, { quoi: 'au tableau', titre: 'Élèves du tableau' })}
      <p class="note">Chaque ajout ou retrait est enregistré aussitôt ; les valeurs déjà saisies pour un élève retiré sont gardées s’il revient.</p></section>` : ''}
    <div class="conteneur-table"><table class="travail"><thead><tr>
      ${t.sources.filter(sourceVue).map(id => `<th>${esc(SOURCE[id].label)} <span class="cadenas" title="Donnée ${SERVICE_INSCRIPTION}, non modifiable">(lecture seule)</span></th>`).join('')}
      ${t.colonnes.map(c => `<th class="t">${esc(c.nom)}</th>`).join('')}
    </tr></thead><tbody id="tab-corps"></tbody></table></div>
    ${feuilles.length > 1 ? `<nav class="onglets-feuilles" aria-label="Classes">${[['', `Toutes (${feuilles.reduce((n, [, l]) => n + l.length, 0)})`], ...feuilles.map(([c, l]) => [c, `${courtClasse(c)} (${l.length})`])].map(([c, l]) =>
      `<button data-feuille="${esc(c)}" aria-pressed="${S.tabFeuille === c}">${esc(l)}</button>`).join('')}</nav>` : ''}</div>`;
  remplirCorps(t);
  // P76 : les lignes ne sont refaites qu'une fois la frappe posée (rechercheVive « sur place », module 02) ; rien si le tableau a été quitté entre-temps
  rechercheVive('#tab-recherche', v => { S.qTab = v; }, () => { if (S.page === 'tableau' && S.tableauId === t.id && $('#tab-corps')) remplirCorps(t); }, 140, true);
  if ($('#tab-modifier')) $('#tab-modifier').addEventListener('click', () => {
    S.brouillon = { id: t.id, nom: t.nom, classes: [...t.classes], regimes: [...t.regimes], cible: t.cible, eleves: [...(t.eleves || [])], sources: [...t.sources], colonnes: t.colonnes.map(c => ({ ...c })),
      dossier: t.dossier || '', proprietaire: t.proprietaire, partage: { mode: 'tous', lecture: [], modification: [], ...cloner(t.partage || {}) }, couleur: t.couleur || '',
      modifie: t.modifie || '', dossierOuvert: t.dossier || '', signature: signatureTableau(t.nom, t) };   // alpha 0.73 (lot 3) : date de la version ouverte, comparée à celle de Grist à l'enregistrement (P36 : et sa composition)
    aller('editeur');
  });
  // P48 : copie de la composition (élèves, informations, colonnes, partage), sans les valeurs. Chaque colonne reçoit un nouvel identifiant,
  // sinon les deux tableaux partageraient leurs valeurs ; les informations que le profil ne lit pas ne sont pas copiées
  if ($('#tab-dupliquer')) $('#tab-dupliquer').addEventListener('click', () => {
    const pris = new Set(t.colonnes.map(c => c.id)), neuf = () => { let x; do { x = nouvelId(); } while (pris.has(x)); pris.add(x); return x; };
    S.brouillon = { id: null, nom: `${t.nom} (copie)`, classes: [...t.classes], regimes: [...t.regimes], cible: t.cible, eleves: [...(t.eleves || [])], sources: t.sources.filter(sourceVue),
      colonnes: t.colonnes.map(c => ({ ...c, id: neuf() })), dossier: t.dossier || '', proprietaire: { email: S.moi || '', profil: S.profil || '' },
      partage: { mode: 'tous', lecture: [], modification: [], ...cloner(t.partage || {}) }, couleur: t.couleur || '' };
    aller('editeur');
  });
  if ($('#tab-eleves')) $('#tab-eleves').addEventListener('click', () => { S.tabElevesOuvert = !S.tabElevesOuvert; vueTableau(); if (S.tabElevesOuvert) { const x = $('[data-tv-cherche]'); if (x) x.focus(); } });
  brancherChoixEleves($('#vue'), 'tv', () => t.eleves || [], async (k, L) => { await majElevesTableau(t, L); vueTableau(); });
  $('#tab-actualiser').addEventListener('click', async () => { await chargerTableaux(); vueTableau(); });
  $('#tab-csv').addEventListener('click', () => exporterCSV(t));
  $('#tab-pdf').addEventListener('click', () => pdfTableau(t, $('#tab-parpage') ? $('#tab-parpage').checked : undefined));
  $('#tab-xlsx').addEventListener('click', () => excelTableau(t));
  if ($('#tab-parpage')) $('#tab-parpage').addEventListener('change', ev => { S.tabParPage = ev.target.checked; });
  $('#vue').querySelectorAll('[data-feuille]').forEach(b => b.addEventListener('click', () => { S.tabFeuille = b.dataset.feuille; vueTableau(); }));
  // P36 : les valeurs sont relues au retour sur le tableau (lecture de plus de 30 secondes), puis toutes les minutes tant que la page reste ouverte
  if (Date.now() - (S.valeursLuesLe || 0) > 30000) relireValeursTableau();
  if (!S._minuteurTableau) S._minuteurTableau = setInterval(() => { if (S.page !== 'tableau') { clearInterval(S._minuteurTableau); S._minuteurTableau = null; return; } relireValeursTableau(); }, 60000);

  const corps = $('#tab-corps');
  const sauver = ev => {
    const el = ev.target, td = el.closest('td.t'); if (!td || !S.tabEditable) return;
    const c = t.colonnes.find(x => x.id === td.dataset.col);
    const v = el.type === 'checkbox' ? (el.checked ? 'Oui' : '') : el.value.trim();
    // P12 : un nombre refusé est expliqué (il n'est pas enregistré) ; le message part à la saisie valide suivante
    if (c && c.type === 'nombre' && v !== '' && isNaN(Number(v.replace(',', '.')))) { el.style.borderColor = 'var(--rouge)'; el.setAttribute('aria-invalid', 'true');
      S.tabMsgNombre = `Colonne « ${c.nom} » : écris un nombre (la virgule est acceptée). « ${v} » n’est pas enregistré.`; erreur(S.tabMsgNombre); return; }
    el.style.borderColor = ''; el.removeAttribute('aria-invalid');
    if (S.tabMsgNombre && $('#erreur').textContent === S.tabMsgNombre) erreur('');
    S.tabMsgNombre = null;
    enregistrerValeur(t.id, td.dataset.dossier, td.dataset.col, v);
  };
  corps.addEventListener('change', sauver);
  corps.addEventListener('keydown', ev => {
    if (ev.key !== 'Enter' || ev.target.tagName !== 'INPUT') return;
    ev.preventDefault();
    const td = ev.target.closest('td'), tr = td.parentElement, idx = [...tr.children].indexOf(td);
    const suivant = tr.nextElementSibling && tr.nextElementSibling.children[idx].querySelector('input,select');
    ev.target.blur(); if (suivant) suivant.focus();
  });
}

function celluleTravail(t, c, e) {
  const v = (S.valeurs.get(cleValeurTableau(t.id, e[COL.dossier], c.id)) || {}).valeur ?? '';
  const attrs = `data-col="${esc(c.id)}" data-dossier="${esc(e[COL.dossier])}"`;
  const lab = `aria-label="${esc(c.nom)}, ${esc(e[COL.prenom])} ${esc(maj(e[COL.nom]))}"${S.tabEditable === false ? ' disabled' : ''}`;
  if (c.type === 'case') return `<td class="t" ${attrs}><input type="checkbox" ${v ? 'checked' : ''} ${lab}></td>`;
  if (c.type === 'choix') {
    const opts = String(c.choix || '').split(',').map(s => s.trim()).filter(Boolean);
    if (v && !opts.includes(v)) opts.push(v);
    return `<td class="t" ${attrs}><select ${lab}><option value=""></option>${opts.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></td>`;
  }
  const type = c.type === 'date' ? 'date' : 'text';
  return `<td class="t" ${attrs}><input type="${type}" ${c.type === 'nombre' ? 'inputmode="decimal"' : ''} value="${esc(v)}" ${lab}></td>`;
}

function remplirCorps(t) {
  const q = norm(S.qTab).trim();
  const sources = t.sources.filter(sourceVue);
  const lignes = lignesTableau(t).filter(e => (!S.tabFeuille || (e[COL.classe] || 'Sans classe') === S.tabFeuille) && (!q || norm(sources.map(id => SOURCE[id].get(e)).join(' ') + ' ' +
    t.colonnes.map(c => (S.valeurs.get(cleValeurTableau(t.id, e[COL.dossier], c.id)) || {}).valeur || '').join(' ')).includes(q)));
  $('#tab-compteur').textContent = `${lignes.length} élève${lignes.length > 1 ? 's' : ''}`;
  $('#tab-corps').innerHTML = lignes.map(e => `<tr>${sources.map(id => `<td class="s">${esc(SOURCE[id].get(e))}</td>`).join('')}${t.colonnes.map(c => celluleTravail(t, c, e)).join('')}</tr>`).join('')
    || `<tr><td colspan="${sources.length + t.colonnes.length}" class="vide">Aucun élève.</td></tr>`;
}

// Même fichier que les autres CSV (telechargerCSV, module 02 : cellules neutralisées, alpha 0.73.5) ; nom de fichier : sa propre règle, gardée (P98) ; mêmes lignes et mêmes valeurs que le PDF et Excel (P26)
function exporterCSV(t) {
  const { entetes, ligne, feuilles, nom } = preparerExportTableau(t);
  telechargerCSV(nom.replace(/[\\/:*?"<>|]/g, '_'), entetes, feuilles.flatMap(([, l]) => l).map(ligne));
}

// ----- Réponses du formulaire proposées comme colonnes (alpha 0.72 ; P117 : venu du module 28, appelé par appliquerFormulaire) -----
// Tableaux de travail : toute information lue (sauf santé et banque) peut devenir une colonne ; celles déjà proposées par le widget ne sont pas doublées.
// Besoins particuliers et situation familiale : colonne marquée de sa famille (prot), proposée et affichée aux seuls profils qui la lisent (sourceVue)
const COUVERT_TAB = new Set(['nom', 'prenom', 'civilite', 'naissance', 'nationalite', 'dossier', 'classe', 'regime', 'inscription', 'lv', 'options', 'etabOrigine', 'etabOrigine2', 'classeOrigine', 'tel', 'email',
  'r1_nom', 'r1_prenom', 'r1_civilite', 'r1_lien', 'r1_tel', 'r1_email', 'r2_nom', 'r2_prenom', 'r2_civilite', 'r2_tel', 'r2_email', 'pap', 'pai', 'pps', 'amenagement', ...['sortieSansCours', 'sortieMercredi', 'photos', 'image'].map(cleFormAut), 'vehicule', 'alesa', 'bourse']);
const GROUPE_TAB = { eleve: 'Identité', scolarite: 'Scolarité', resp1: 'Responsable 1', resp2: 'Responsable 2', resp3: 'Responsable 3', sante: 'Besoins particuliers', intendance: 'Intendance', viesco: 'Vie scolaire', secretariat: 'Secrétariat' };
function majSourcesForm() {
  for (let i = SOURCES.length - 1; i >= 0; i--) if (SOURCES[i].libre || SOURCES[i].form) { delete SOURCE[SOURCES[i].id]; SOURCES.splice(i, 1); }
  // P64 : un champ propre à certains formulaires (adhésion à l'association des élèves, demande de bourse papier) n'est proposé que si son
  // information est reliée à une question ; retiré sinon, puis remis à sa place d'origine quand elle l'est de nouveau
  SOURCES_SI.forEach(s => { const i = SOURCES.indexOf(s), voulu = infoPresente(s.si);
    if (i >= 0 && !voulu) { SOURCES.splice(i, 1); delete SOURCE[s.id]; }
    else if (i < 0 && voulu) { let k = -1; SOURCES.forEach((x, j) => { const r = RANG_SOURCE.get(x.id); if (r !== undefined && r < RANG_SOURCE.get(s.id)) k = j; }); SOURCES.splice(k + 1, 0, s); SOURCE[s.id] = s; } });
  infosFormulaire().filter(i => !i.ajoutee && partageable(i) && !COUVERT_TAB.has(i.cle) && infoPresente(i.cle)).forEach(i => {
    const s = { groupe: GROUPE_TAB[i.groupe] || 'Formulaire', id: `f_${i.cle}`, label: libInfo(i), get: e => texteInfo(i, e[i.interne]), form: true, ...(i.prot ? { prot: i.prot } : {}) }; SOURCES.push(s); SOURCE[s.id] = s; });
  libresForm().map(x => ({ ...x, prot: protLibre(x) })).filter(partageable).forEach(x => { const s = { groupe: 'Formulaire', id: `libre_${x.id}`, label: x.libelle, get: e => texteInfo({ cle: '', type: x.type || 'texte' }, e[internInfo(x.id)]), libre: true, ...(x.prot ? { prot: x.prot } : {}) };
    SOURCES.push(s); SOURCE[s.id] = s; });
}
