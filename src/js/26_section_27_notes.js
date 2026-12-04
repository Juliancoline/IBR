// =====================================================================
// 27. Notes entre services (alpha 0.69) — panneau à droite, ouvert depuis l'accueil ou la barre
// =====================================================================
// N'importe qui écrit une note et choisit le service à qui elle est adressée. Les personnes rattachées à ce service voient un compteur
// (barre et accueil) tant qu'elles ne l'ont pas ouverte. Une note supprimée va dans la corbeille des notes, d'où elle se restaure.
// Table « Notes_services » : Le, Auteur, Email (posés par Grist à la création), Service, Texte, Dossier (élève concerné, facultatif),
// Lu_par (adresses, JSON), Supprime_le, Supprime_par. Une ligne « _abonnement » par personne range les services qu'elle suit.
const SERVICES_NOTES = [['tous', 'Tout le monde', COULEURS_ESPACE.accueil], ['secretariat', 'Secrétariat', COULEURS_ESPACE.secretariat], ['intendance', 'Intendance', COULEURS_ESPACE.intendance],
  ['viesco', 'Vie scolaire', COULEURS_ESPACE.viesco], ['infirmerie', 'Infirmerie', COULEURS_ESPACE.infirmerie], ['direction', 'Direction', '#000091'], ['administration', 'Administration', '#3a3a3a'],
  ['enseignants', 'Enseignants', COULEURS_ESPACE.tableaux]];
// Service de rattachement par défaut, d'après le profil ; chacun peut le changer dans le panneau (« Mes services »)
const SERVICES_DU_PROFIL = { 'Secrétariat': ['secretariat'], Intendance: ['intendance'], 'Vie scolaire': ['viesco'], CPE: ['viesco'], Infirmier: ['infirmerie'], Direction: ['direction'],
  Administrateur: ['administration'], Enseignant: ['enseignants'] };
const libServiceNote = k => (SERVICES_NOTES.find(s => s[0] === k) || [k, k])[1];
const couleurServiceNote = k => (SERVICES_NOTES.find(s => s[0] === k) || [0, 0, '#666'])[2];
const lireJSON = (t, defaut) => { try { const v = JSON.parse(t || ''); return v ?? defaut; } catch (e) { return defaut; } };
const auteurCourt = a => String(a || '').replace(/\s*\(.*$/, '').trim() || 'Quelqu’un';
// Auteur d'une note : la colonne Auteur peut être choisie librement à la création (une valeur envoyée remplace la formule), seule l'adresse (Email,
// vérifiée par les règles) fait foi. Elle s'affiche donc toujours, précédée du nom seulement si Auteur porte bien cette adresse.
const auteurNote = r => { const em = String(r.Email || '').trim(), a = String(r.Auteur || ''); if (!em) return 'Quelqu’un';
  const nom = a.endsWith(` (${em})`) ? auteurCourt(a) : ''; return nom && nom !== 'Quelqu’un' ? `${nom} (${em})` : em; };
// Tout profil qui voit les élèves peut réécrire une ligne de Notes_services dans Grist : une cellule abîmée (Lu_par, services suivis, préférences
// des visites) ne doit vider le panneau de personne. Liste de textes relue d'une cellule JSON ; autre chose qu'une liste : null.
const listeNotes = t => { const v = lireJSON(t, []); return Array.isArray(v) ? v.filter(x => typeof x === 'string' || typeof x === 'number').map(String) : null; };

async function assurerTableNotes() {
  if (!(await structureModifiable())) return;
  const tables = await listerTables(); if (tables.includes(T_NOTES)) return;
  await appliquerActions([['AddTable', T_NOTES, [col('Le', 'DateTime:Europe/Paris'), col('Auteur'), col('Email'), col('Service'), col('Texte'), col('Dossier'), col('Lu_par'), col('Supprime_le'), col('Supprime_par')]]],
    { sansAnnulation: true, sansCorbeille: true });
  for (const d of [['ModifyColumn', T_NOTES, 'Le', { formula: 'NOW()', recalcWhen: 0 }], ['ModifyColumn', T_NOTES, 'Auteur', { formula: FORMULE_AUTEUR, recalcWhen: 0 }], ['ModifyColumn', T_NOTES, 'Email', { formula: 'user.Email', recalcWhen: 0 }]]) {
    try { await appliquerActions([d], { sansAnnulation: true, sansCorbeille: true }); } catch (e) { /* ignoré */ }
  }
}
async function chargerNotes() {
  try {
    const tables = await listerTables(); S.notesPretes = tables.includes(T_NOTES);
    if (!S.notesPretes) { S.notes = []; S.notesAbos = new Map(); majPrefsVisites(null); return; }
    const L = enLignes(await grist.docApi.fetchTable(T_NOTES));
    S.notesAbos = new Map(L.filter(r => r.Service === '_abonnement').map(r => [String(r.Email || '').toLowerCase(), { id: r.id, services: listeNotes(r.Texte) }]));
    try { majPrefsVisites(L.filter(r => r.Service === '_visites')); } catch (e) { /* préférences des visites illisibles : les notes sont rangées quand même */ }   // visites guidées vues ou faites (alpha 0.70)
    S.notes = L.filter(r => !String(r.Service || '').startsWith('_')).map(r => ({ id: r.id, le: r.Le, auteur: auteurNote(r), email: String(r.Email || '').toLowerCase(), service: String(r.Service || 'tous'),
      texte: String(r.Texte || ''), dossier: r.Dossier ? String(r.Dossier) : '', lu: (listeNotes(r.Lu_par) || []).map(x => x.toLowerCase()), supprimeLe: r.Supprime_le || '', supprimePar: r.Supprime_par || '' }))
      .sort((a, b) => (Number(b.le) || 0) - (Number(a.le) || 0) || b.id - a.id);
  } catch (e) { S.notes = S.notes || []; S.notesAbos = S.notesAbos || new Map(); majPrefsVisites(null); }
  majBadgeNotes();
}
// Qui suis-je pour les notes : mes services (choisis, sinon ceux de mon profil), notes non lues qui me sont adressées
const moiNotes = () => S.moi || '';
const mesServicesNotes = () => { const a = (S.notesAbos || new Map()).get(moiNotes()); if (a && Array.isArray(a.services)) return a.services;
  // P67 : réglage « Service des notes » du profil, sinon service du profil de départ, sinon service déduit des droits (servicesNotesDuProfil, module 18)
  const p = servicesNotesDuProfil(S.profil, S.droits); return p.length ? p : (S.proprio || !S.profilsActifs ? ['administration'] : []); };
const pourMoi = n => n.service === 'tous' || mesServicesNotes().includes(n.service);
const nonLue = n => !n.supprimeLe && n.email !== moiNotes() && pourMoi(n) && !n.lu.includes(moiNotes());
const notesNonLues = () => (S.notes || []).filter(nonLue);
function majBadgeNotes() {
  const b = $('#barre-notes'); if (!b) return;
  const n = notesNonLues().length, badge = b.querySelector('.badge-notes');
  badge.textContent = n; badge.hidden = !n; b.classList.toggle('a-lire', n > 0);
  b.title = n ? `Notes entre services : ${n} note${n > 1 ? 's' : ''} non lue${n > 1 ? 's' : ''} pour toi` : 'Notes entre services';
  // Notification : une note arrivée depuis la dernière lecture s'annonce dans la ligne d'état
  const vues = (S.notesAnnoncees ??= new Set()), nouvelles = notesNonLues().filter(x => !vues.has(x.id));
  if (S.notesInit && nouvelles.length) etat(`Nouvelle note de ${nouvelles[0].auteur} pour ${libServiceNote(nouvelles[0].service).toLowerCase()}${nouvelles.length > 1 ? ` (+${nouvelles.length - 1})` : ''} : ouvre « Notes »`);
  notesNonLues().forEach(x => vues.add(x.id)); S.notesInit = true;
  const carte = S.page === 'menu' && !S.service ? $('#vue .notes-accueil') : null; if (carte) { carte.outerHTML = carteNotesAccueil(); brancherCarteNotes(); }
}
// Lecture régulière des notes (toutes les 90 secondes, page visible) : le compteur suit les notes des autres
function demarrerNotes() {
  chargerNotes();
  if (S._minuteurNotes) return;
  S._minuteurNotes = setInterval(async () => {
    if (document.visibilityState === 'hidden' || !S.notesPretes) return;
    await chargerNotes();
    if (S.notesPanneau && !saisieNoteEnCours()) dessinerNotes();
  }, 90000);
}
const saisieNoteEnCours = () => { const t = $('#notes-tiroir'); return !!(t && ['#note-texte', '#note-eleve'].some(s => { const x = t.querySelector(s); return x && x.value.trim(); })); };

// ----- Écritures -----
const ecrireNotes = (actions, libelle) => appliquerActions(actions, { libelle, sansAnnulation: true });
async function envoyerNote(texte, service, dossier) {
  await assurerTableNotes();
  if (!(await listerTables()).includes(T_NOTES)) throw new Error('la table des notes n’existe pas encore');
  await ecrireNotes([['AddRecord', T_NOTES, null, { Service: service, Texte: texte, Dossier: dossier || '', Lu_par: '[]', Supprime_le: '', Supprime_par: '' }]], 'note');
  await chargerNotes();
}
// alpha 0.73 (lot 3) : Lu_par est relu juste avant d'écrire, pour ne pas effacer la lecture qu'une autre personne vient d'enregistrer ;
// une note effacée entre-temps est laissée de côté. Relecture impossible : on part de la copie en mémoire, comme avant.
async function marquerNotes(L) {
  const moi = moiNotes(); if (!moi || !L.length) return;
  let frais = null; try { frais = new Map(enLignes(await grist.docApi.fetchTable(T_NOTES)).map(r => [r.id, listeNotes(r.Lu_par) || []])); } catch (e) { frais = null; }
  const M = frais ? L.filter(n => frais.has(n.id)) : L; if (!M.length) return chargerNotes();
  await ecrireNotes([['BulkUpdateRecord', T_NOTES, M.map(n => n.id), { Lu_par: M.map(n => JSON.stringify([...new Set([...(frais ? frais.get(n.id) : n.lu), moi])])) }]], 'note lue');
  await chargerNotes();
}
async function corbeilleNote(n, mettre) {
  await ecrireNotes([['UpdateRecord', T_NOTES, n.id, mettre ? { Supprime_le: new Date().toISOString(), Supprime_par: S.nomMoi || S.moi || '' } : { Supprime_le: '', Supprime_par: '' }]], mettre ? 'note mise à la corbeille' : 'note restaurée');
  await chargerNotes();
}
async function effacerNote(n) { await appliquerActions([['RemoveRecord', T_NOTES, n.id]], { libelle: 'note supprimée définitivement', sansAnnulation: true }); await chargerNotes(); }
async function enregistrerMesServices(L) {
  await assurerTableNotes();
  const a = (S.notesAbos || new Map()).get(moiNotes());
  await ecrireNotes([a ? ['UpdateRecord', T_NOTES, a.id, { Texte: JSON.stringify(L) }] : ['AddRecord', T_NOTES, null, { Service: '_abonnement', Texte: JSON.stringify(L), Dossier: '', Lu_par: '', Supprime_le: '', Supprime_par: '' }]], 'mes services (notes)');
  await chargerNotes();
}
// Une note se supprime (corbeille) par son auteur, une personne du service concerné ou l'administration ; elle s'efface définitivement par son auteur ou l'administration
const peutSupprimerNote = n => n.email === moiNotes() || pourMoi(n) || peutModifier('Administration') || !S.profilsActifs;
const peutEffacerNote = n => n.email === moiNotes() || peutModifier('Administration') || !S.profilsActifs;

// ----- Panneau -----
function basculerNotes() { if (S.notesPanneau) fermerNotes(); else ouvrirNotes(); }
function ouvrirNotes(filtre, ecrire = false) { S.notesPanneau = { filtre: filtre || (notesNonLues().length ? 'moi' : (S.notesPanneau || {}).filtre || 'moi'), ouverte: null, confirmer: null, mesServices: false, ecrire }; dessinerNotes(true); if ($('#barre-notes')) $('#barre-notes').setAttribute('aria-expanded', 'true'); }
function fermerNotes() {
  const t = $('#notes-tiroir'); S.notesPanneau = null; if ($('#barre-notes')) $('#barre-notes').setAttribute('aria-expanded', 'false');
  if (t) { t.classList.remove('ouvert'); setTimeout(() => { if (!S.notesPanneau && t.parentNode) t.remove(); }, 200); }
}
const dateNote = v => { const d = typeof v === 'number' ? new Date(v * 1000) : new Date(v); if (isNaN(d)) return '';
  const j = Math.floor((Date.now() - d) / 864e5); return j <= 0 && new Date().toDateString() === d.toDateString() ? `aujourd’hui à ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}` : j <= 1 ? 'hier' : `le ${d.toLocaleDateString('fr-FR')}`; };
function dessinerNotes(premiere = false) {
  const P = S.notesPanneau; if (!P) return;
  let t = $('#notes-tiroir');
  if (!t) { t = document.createElement('aside'); t.id = 'notes-tiroir'; t.className = 'dsc-tiroir notes-tiroir'; t.setAttribute('role', 'dialog'); t.setAttribute('aria-labelledby', 'notes-titre'); document.body.appendChild(t); }
  const N = S.notes || [], moi = moiNotes(), corb = N.filter(n => n.supprimeLe), vivantes = N.filter(n => !n.supprimeLe);
  const filtres = [['moi', 'Pour moi', vivantes.filter(pourMoi)], ['toutes', 'Toutes', vivantes], ['envoyees', 'Envoyées', vivantes.filter(n => n.email === moi)], ['corbeille', 'Corbeille', corb]];
  const L = (filtres.find(f => f[0] === P.filtre) || filtres[0])[2], nl = notesNonLues().length;
  const eleveDe = d => (d ? S.eleves.find(e => String(e[COL.dossier]) === String(d)) : null);
  const ligne = n => { const e = eleveDe(n.dossier), lue = !nonLue(n), ouverte = P.ouverte === n.id, conf = P.confirmer === n.id;
    if (conf) return `<li class="note-item confirmer"><div class="note-corps"><strong>${n.supprimeLe ? 'Supprimer définitivement cette note ?' : 'Mettre cette note à la corbeille ?'}</strong>
      <span class="annexe-meta">${n.supprimeLe ? 'Elle ne pourra plus être restaurée depuis les notes.' : 'Elle se restaure depuis l’onglet « Corbeille ».'}</span>
      <div class="annexe-actions"><button type="button" class="bouton danger petit" data-note-oui="${n.id}">${n.supprimeLe ? 'Supprimer définitivement' : 'Mettre à la corbeille'}</button><button type="button" class="bouton second petit" data-note-non>Garder</button></div></div></li>`;
    return `<li class="note-item${lue ? '' : ' non-lue'}${ouverte ? ' ouverte' : ''}" data-note="${n.id}" style="--c:${couleurServiceNote(n.service)}">
      <button type="button" class="note-ouvrir" data-note-ouvrir="${n.id}" aria-expanded="${ouverte}">
        <span class="note-tete"><span class="note-service"><i aria-hidden="true"></i>${esc(libServiceNote(n.service))}</span>${lue ? '' : '<span class="note-pastille">non lue</span>'}<span class="note-quand">${esc(dateNote(n.le))}</span></span>
        <span class="note-texte">${esc(n.texte)}</span>
        <span class="note-meta">de ${esc(n.email === moi ? 'toi' : n.auteur)}${e ? ` · concerne <strong>${esc(maj(e[COL.nom]))} ${esc(e[COL.prenom] || '')}</strong> (${esc(courtClasse(e[COL.classe] || ''))})` : ''}${n.email === moi && n.lu.length ? ` · lue par ${n.lu.length} personne${n.lu.length > 1 ? 's' : ''}` : ''}${n.supprimeLe ? ` · à la corbeille depuis le ${esc(new Date(n.supprimeLe).toLocaleDateString('fr-FR'))}${n.supprimePar ? ` (${esc(auteurCourt(n.supprimePar))})` : ''}` : ''}</span></button>
      <div class="note-boutons">${!lue ? `<button type="button" class="lien-bouton" data-note-lue="${n.id}">Marquer comme lue</button>` : ''}
        ${e && peutVoir('eleves') ? `<button type="button" class="lien-bouton" data-note-fiche="${idSur(e.id)}">Fiche de l’élève</button>` : ''}
        ${n.supprimeLe ? `<button type="button" class="lien-bouton" data-note-restaurer="${n.id}">Restaurer</button>${peutEffacerNote(n) ? `<button type="button" class="lien-bouton retirer-lien" data-note-suppr="${n.id}">Supprimer définitivement</button>` : ''}`
          : peutSupprimerNote(n) ? `<button type="button" class="lien-bouton retirer-lien" data-note-suppr="${n.id}">Supprimer</button>` : ''}</div></li>`; };
  const svcs = mesServicesNotes(), choixEleves = trierEleves(S.eleves.filter(estInscrit));
  t.innerHTML = `<div class="tiroir-tete"><div><span class="pop-rubrique" style="--c:${COULEURS_ESPACE.accueil}">Notes entre services</span><h2 id="notes-titre">${nl ? `${nl} note${nl > 1 ? 's' : ''} à lire` : 'Aucune note à lire'}</h2>
      <span class="pop-eleve">Tes services : ${svcs.length ? esc(svcs.map(libServiceNote).join(', ')) : 'aucun'} · <button type="button" class="lien-bouton" id="notes-mes-services" style="margin:0">changer</button></span></div>
      <button type="button" class="pop-fermer" id="notes-fermer" aria-label="Fermer le panneau des notes">✕</button></div>
    <div class="tiroir-corps">
      ${!S.notesPretes ? `<p class="motifs-cas" style="margin-top:10px">Les notes ont besoin de la table « ${T_NOTES} ». ${S.proprio || !S.profilsActifs ? 'Elle se crée à l’envoi de la première note.' : 'Le propriétaire du document la crée avec « Compléter l’installation » (Administration › Installation), puis ajoute sa règle (Administration › Règles Grist).'}</p>` : ''}
      ${P.mesServices ? `<div class="annexe-form" id="notes-services-form"><h3>Les services dont je reçois les notes</h3>
        <div class="cases">${SERVICES_NOTES.filter(([k]) => k !== 'tous').map(([k, l, c]) => `<label><input type="checkbox" data-note-abo="${k}" ${svcs.includes(k) ? 'checked' : ''}><span class="note-service" style="--c:${c}"><i aria-hidden="true"></i>${esc(l)}</span></label>`).join('')}</div>
        <p class="note" style="margin:0">Par défaut : le service de ton profil (${esc(S.profil || '–')}). Les notes « Tout le monde » arrivent à chacun.</p>
        <div class="actions"><button type="button" class="bouton" id="notes-abo-ok">Enregistrer</button><button type="button" class="bouton second" id="notes-abo-annuler">Annuler</button></div></div>` : ''}
      <details class="notes-ecrire" ${P.ecrire || !N.length || S.noteBrouillon ? 'open' : ''}><summary><span aria-hidden="true">✎</span> Écrire une note</summary>
      <div class="annexe-form notes-form" id="notes-form">
        <label class="champ"><div class="lbl">Pour</div><select id="note-service">${SERVICES_NOTES.map(([k, l]) => `<option value="${k}" ${k === (S.noteService || 'tous') ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
        <label class="champ"><div class="lbl">Message</div><textarea id="note-texte" rows="3" placeholder="Ex. : la famille de Léa a appelé pour le transport, merci de la rappeler.">${esc(S.noteBrouillon || '')}</textarea></label>
        <label class="champ"><div class="lbl">Élève concerné <span class="indice">facultatif</span></div><input type="text" id="note-eleve" list="note-eleves" value="${esc(S.noteEleve || '')}" placeholder="Nom ou prénom de l’élève" autocomplete="off"></label>
        <datalist id="note-eleves">${choixEleves.map(e => `<option value="${esc(`${maj(e[COL.nom])} ${e[COL.prenom] || ''} · ${courtClasse(e[COL.classe] || '')}`)}">`).join('')}</datalist>
        <p class="pop-erreur" id="note-erreur" role="alert" hidden></p>
        <div class="actions"><button type="button" class="bouton" id="note-envoyer">Envoyer la note</button></div>
        <p class="pop-astuce">Ctrl + Entrée : envoyer · Échap : fermer le panneau</p></div></details>
      <div class="statuts notes-filtres" role="tablist" aria-label="Notes">${filtres.map(([k, l, X]) => `<button role="tab" data-note-filtre="${k}" aria-selected="${P.filtre === k}">${esc(l)} <span class="nb">${X.length}</span>${k === 'moi' && X.some(nonLue) ? ` <span class="note-pastille">${X.filter(nonLue).length} non lue${X.filter(nonLue).length > 1 ? 's' : ''}</span>` : ''}</button>`).join('')}</div>
      ${P.filtre === 'moi' && nl > 1 ? '<div class="actions" style="margin:4px 0"><button type="button" class="lien-bouton" id="notes-tout-lu">Tout marquer comme lu</button></div>' : ''}
      ${L.length ? `<ul class="notes-liste">${L.map(ligne).join('')}</ul>` : `<div class="annexes-vide"><p><strong>${P.filtre === 'corbeille' ? 'La corbeille est vide' : P.filtre === 'envoyees' ? 'Tu n’as envoyé aucune note' : 'Aucune note'}</strong>${P.filtre === 'moi' ? 'Les notes adressées à tes services (ou à tout le monde) arrivent ici.' : ''}</p></div>`}
    </div>`;
  t.hidden = false; requestAnimationFrame(() => t.classList.add('ouvert'));
  const re = () => dessinerNotes(), err = m => erreur('Action impossible (droits insuffisants ?) : ' + m), note = id => (S.notes || []).find(n => n.id === Number(id));
  t.querySelector('#notes-fermer').addEventListener('click', fermerNotes);
  const det = t.querySelector('details.notes-ecrire'); det.addEventListener('toggle', () => { P.ecrire = det.open; if (det.open) setTimeout(() => { const x = t.querySelector('#note-texte'); if (x) x.focus(); }, 0); });
  t.querySelector('#notes-mes-services').addEventListener('click', () => { P.mesServices = !P.mesServices; re(); });
  t.querySelectorAll('[data-note-filtre]').forEach(b => b.addEventListener('click', () => { P.filtre = b.dataset.noteFiltre; P.ouverte = null; P.confirmer = null; re(); }));
  t.querySelectorAll('[data-note-ouvrir]').forEach(b => b.addEventListener('click', async () => { const n = note(b.dataset.noteOuvrir); P.ouverte = P.ouverte === n.id ? null : n.id; re();
    if (nonLue(n)) { try { await marquerNotes([n]); re(); } catch (x) { err(x.message); } } }));
  t.querySelectorAll('[data-note-lue]').forEach(b => b.addEventListener('click', async () => { try { await marquerNotes([note(b.dataset.noteLue)]); re(); } catch (x) { err(x.message); } }));
  if (t.querySelector('#notes-tout-lu')) t.querySelector('#notes-tout-lu').addEventListener('click', async () => { try { await marquerNotes(notesNonLues()); etat('Notes marquées comme lues'); re(); } catch (x) { err(x.message); } });
  t.querySelectorAll('[data-note-fiche]').forEach(b => b.addEventListener('click', () => { fermerNotes(); ouvrirFiche(Number(b.dataset.noteFiche)); }));
  t.querySelectorAll('[data-note-suppr]').forEach(b => b.addEventListener('click', () => { P.confirmer = Number(b.dataset.noteSuppr); re(); }));
  t.querySelectorAll('[data-note-non]').forEach(b => b.addEventListener('click', () => { P.confirmer = null; re(); }));
  t.querySelectorAll('[data-note-oui]').forEach(b => b.addEventListener('click', async () => { const n = note(b.dataset.noteOui); b.disabled = true;
    try { if (n.supprimeLe) { await effacerNote(n); etat('Note supprimée définitivement'); } else { await corbeilleNote(n, true); etat('Note mise à la corbeille'); } P.confirmer = null; re(); } catch (x) { b.disabled = false; err(x.message); } }));
  t.querySelectorAll('[data-note-restaurer]').forEach(b => b.addEventListener('click', async () => { try { await corbeilleNote(note(b.dataset.noteRestaurer), false); etat('Note restaurée'); re(); } catch (x) { err(x.message); } }));
  if (t.querySelector('#notes-abo-ok')) {
    t.querySelector('#notes-abo-annuler').addEventListener('click', () => { P.mesServices = false; re(); });
    t.querySelector('#notes-abo-ok').addEventListener('click', async () => { const L2 = [...t.querySelectorAll('[data-note-abo]:checked')].map(c => c.dataset.noteAbo);
      try { await enregistrerMesServices(L2); P.mesServices = false; etat('Tes services pour les notes sont enregistrés'); re(); } catch (x) { err(x.message); } });
  }
  // Nouvelle note : le brouillon survit aux mises à jour du panneau
  const tx = t.querySelector('#note-texte'), el = t.querySelector('#note-eleve'), sv = t.querySelector('#note-service'), er = t.querySelector('#note-erreur');
  tx.addEventListener('input', () => { S.noteBrouillon = tx.value; er.hidden = true; }); el.addEventListener('input', () => { S.noteEleve = el.value; er.hidden = true; }); sv.addEventListener('change', () => { S.noteService = sv.value; });
  const envoyer = async () => {
    const texte = tx.value.trim(), q = el.value.trim(), dire = m => { er.textContent = m; er.hidden = false; };
    if (!texte) { dire('Écris le message de la note.'); tx.focus(); return; }
    let dossier = '';
    if (q) { const e = choixEleves.find(x => `${maj(x[COL.nom])} ${x[COL.prenom] || ''} · ${courtClasse(x[COL.classe] || '')}` === q) || (L => (L.length === 1 ? L[0] : null))(choixEleves.filter(x => norm(`${x[COL.nom]} ${x[COL.prenom]}`).includes(norm(q))));
      if (!e) { dire('Élève introuvable : choisis-le dans la liste proposée, ou laisse le champ vide.'); el.focus(); return; } dossier = String(e[COL.dossier]); }
    const b = t.querySelector('#note-envoyer'); b.disabled = true;
    try { await envoyerNote(texte, sv.value, dossier); S.noteBrouillon = ''; S.noteEleve = ''; P.filtre = 'envoyees'; etat(`Note envoyée à ${libServiceNote(sv.value).toLowerCase()}`); re(); }
    catch (x) { b.disabled = false; dire(`Envoi impossible : ${x.message}`); }
  };
  t.querySelector('#note-envoyer').addEventListener('click', envoyer);
  tx.addEventListener('keydown', ev => { if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); envoyer(); } });
  if (premiere) setTimeout(() => { const x = P.ecrire || !notesNonLues().length && det.open ? tx : t.querySelector('.note-item.non-lue .note-ouvrir') || t.querySelector('#notes-fermer'); if (x) try { x.focus(); } catch (e) { /* ignoré */ } }, 0);
}
// Carte de l'accueil : le nombre de notes à lire et les deux dernières, un clic ouvre le panneau
function carteNotesAccueil() {
  const L = notesNonLues(), n = L.length;
  return `<section class="notes-accueil" aria-label="Notes entre services"><div class="dernieres-tete"><span class="notes-ico" aria-hidden="true">✉</span><h2>Notes entre services</h2>
      <span class="note" id="acc-notes-nb" style="margin:0">${n ? `${n} non lue${n > 1 ? 's' : ''}` : 'aucune note non lue'}</span><span style="flex:1"></span>
      <button class="bouton second petit" id="acc-notes-ecrire">Écrire une note</button><button class="bouton petit" id="acc-notes">Ouvrir les notes</button></div>
    ${n ? `<ul>${L.slice(0, 2).map(x => `<li><span class="note-service" style="--c:${couleurServiceNote(x.service)}"><i aria-hidden="true"></i>${esc(libServiceNote(x.service))}</span>
      <span class="quoi">${esc(x.texte.length > 110 ? `${x.texte.slice(0, 110)}…` : x.texte)}</span><span class="quand">de ${esc(x.auteur)}, ${esc(dateNote(x.le))}</span></li>`).join('')}</ul>` : ''}</section>`;
}
function brancherCarteNotes() {
  if ($('#acc-notes')) $('#acc-notes').addEventListener('click', () => ouvrirNotes());
  if ($('#acc-notes-ecrire')) $('#acc-notes-ecrire').addEventListener('click', () => ouvrirNotes(null, true));
}
if ($('#barre-notes')) $('#barre-notes').addEventListener('click', basculerNotes);
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && S.notesPanneau && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('.modale'))) fermerNotes(); });
