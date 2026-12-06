// =====================================================================
// 10. Journal des modifications
// =====================================================================
// Ligne du journal des modifications (P111) : l'action d'ajout, avec tous ses champs, toujours dans le même ordre ; une copie à la main pouvait en
// oublier un sans erreur. qui : { dossier, eleve, classe } tels quels ; quoi : { champ, colonne, avant, apres, origine, effet ('' par défaut) } ;
// Saisi_le : l'instant de l'appel. ligneJournalEleve les tire d'un élève : numéro de dossier en texte (sauf dossier donné), « NOM Prénom », classe ou ''.
const ligneJournal = ({ dossier, eleve, classe }, { champ, colonne, avant, apres, origine, effet = '' }) => ['AddRecord', T_JOU, null, { Dossier: dossier, Eleve: eleve, Classe: classe,
  Champ: champ, Colonne: colonne, Ancienne_valeur: avant, Nouvelle_valeur: apres, Origine: origine, Date_effet: effet, Saisi_le: new Date().toISOString() }];
const ligneJournalEleve = (e, quoi, dossier = String(e[COL.dossier])) => ligneJournal({ dossier, eleve: nomPrenomEleve(e), classe: e[COL.classe] || '' }, quoi);

async function annulerCorrection(entree) {
  await assurerTablesSuivi();
  const c = S.corrections.find(x => String(x.Dossier) === String(entree.Dossier) && x.Colonne === entree.Colonne);
  if (!c) return;
  try {
    await appliquerActions([
      ['RemoveRecord', T_COR, c.id],
      ligneJournal({ dossier: entree.Dossier, eleve: entree.Eleve, classe: entree.Classe }, { champ: entree.Champ, colonne: entree.Colonne,
        avant: ADRESSE_COLS.has(c.Colonne) ? adr(c.Valeur).label : c.Valeur, apres: ADRESSE_COLS.has(c.Colonne) ? adr(c.Valeur_origine).label : c.Valeur_origine, origine: 'Annulation : retour à la valeur ' + SERVICE_INSCRIPTION }),
    ]);
    await chargerSuivi(); recalculer(); vueModifs();   // le journal est touché : les quatre tables de suivi sont relues, comme avant P89
  } catch (e) { erreur('Annulation impossible : ' + e.message); }
}

// ----- Signalement d'un changement par mail (messagerie Mél / Bnum) -----
// Adresse du Bnum (Mél) : à ajuster si celle affichée dans ton navigateur est différente
const MESSAGERIE_DEFAUT = { url: 'https://mel.din.developpement-durable.gouv.fr/bureau/', a: '', cc: '', signature: '', mode: 'extwin' };
// Adresse du webmail relue de Parametres_generaux ou saisie (alpha 0.73.5) : https obligatoire, nom d'hôte valide, sans identifiants (« x@hôte »),
// sans paramètres ni ancre ; sinon l'adresse d'origine. Tous les liens vers le webmail passent par ici (lienBnum la rappelle), jamais « javascript: ».
const urlBnumValide = u => { const t = typeof u === 'string' ? u.trim() : ''; let x = null; try { x = /^https:\/\/[^\s"'<>`\\]+$/i.test(t) ? new URL(t) : null; } catch (e) { x = null; }
  return x && x.protocol === 'https:' && !x.username && !x.password && !x.search && !x.hash && t.length <= 300
    && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(x.hostname) ? x.href : ''; };
const urlBnum = u => urlBnumValide(u) || MESSAGERIE_DEFAUT.url;
// ----- P63 : réglage « Messagerie » (Parametres_generaux, clé « messagerie »), commun au signalement et au publipostage -----
// nom : nom du webmail affiché sur les boutons ; signature : ajoutée à la fin des messages ; lot : adresses par courriel groupé ;
// webmail false : l'établissement n'a pas de webmail, seule la messagerie de l'ordinateur est proposée.
// Réglage absent, vide ou mal formé : les valeurs de départ, celles de l'établissement pilote (Mél / Bnum, 40 adresses, pas de signature).
const NOM_WEBMAIL_DEFAUT = 'Mél (Bnum)', LOT_MAILS_DEFAUT = 40;
const nomWebmail = (m = S.messagerie) => { const t = m && typeof m.nom === 'string' ? m.nom.trim().slice(0, 40) : ''; return t || NOM_WEBMAIL_DEFAUT; };
// Formes du nom dans les phrases : « le Bnum », « du Bnum » pour le nom de départ ; le nom tel quel pour un autre webmail
const formesWebmail = (m = S.messagerie) => { const nom = nomWebmail(m), d = nom === NOM_WEBMAIL_DEFAUT; return { nom, le: d ? 'le Bnum' : nom, du: d ? 'du Bnum' : `de ${nom}`, defaut: d }; };
const tailleLotMails = (m = S.messagerie) => { const n = m ? m.lot : undefined; return typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 500 ? n : LOT_MAILS_DEFAUT; };
const signatureMessagerie = (m = S.messagerie) => (m && typeof m.signature === 'string' ? m.signature.trim().slice(0, 1000) : '');
const webmailActif = (m = S.messagerie) => !(m && m.webmail === false);
// Exemple d'adresse pour les champs de saisie : le domaine est celui de la personne connectée, sinon un domaine neutre
const domaineExemple = () => { const x = /^[^@\s]+@([a-z0-9-]+(?:\.[a-z0-9-]+)+)$/i.exec(String(S.moi || '').trim()); return x ? x[1].toLowerCase() : 'exemple.fr'; };
const exempleAdresse = (avant = 'prenom.nom') => `${avant}@${domaineExemple()}`;
// Hôte réellement ouvert, affiché à côté des boutons ; une adresse saisie refusée est signalée
const hoteBnum = u => `→ ${new URL(urlBnum(u)).host}${String(u ?? '').trim() && !urlBnumValide(u) ? ' (adresse saisie refusée : il faut une adresse https://…)' : ''}`;
// Destinataires par défaut : propres à chaque personne (rangés sous son adresse de compte), plus communs à tous (alpha 0.73.5). Les anciens
// destinataires communs ne servent plus que de point de départ, tant que la personne n'a pas mémorisé les siens (ou si son compte n'est pas
// reconnu) : rien ne disparaît à la mise à jour ; chacun voit et corrige les destinataires avant d'ouvrir le message.
const destinatairesDefaut = m => { const p = S.moi && m.parPersonne && typeof m.parPersonne === 'object' ? m.parPersonne[S.moi] : null;
  return p && typeof p === 'object' ? { a: String(p.a || ''), cc: String(p.cc || '') } : { a: String(m.a || ''), cc: String(m.cc || '') }; };
async function chargerMessagerie() {
  S.messagerie = { ...MESSAGERIE_DEFAUT };
  try {
    const { ligne, valeur } = await paramLire('messagerie');
    S.messagerieLigne = ligne; if (valeur) { try { const j = JSON.parse(valeur || '{}'); if (j && typeof j === 'object' && !Array.isArray(j)) Object.assign(S.messagerie, j); } catch (e) { /* ignoré */ } }
    S.messagerie.url = urlBnum(S.messagerie.url);
  } catch (e) { /* facultatif */ }
}
async function enregistrerMessagerie(m) {
  await paramEcrire('messagerie', JSON.stringify(m), S.messagerieLigne);
  await chargerMessagerie();
}
function redigerMail(lignes) {
  const eleves = [...new Set(lignes.map(r => r.Eleve).filter(Boolean))];
  const sujet = `${nomEtab() ? `[${nomEtab()}] ` : ''}Changement ${eleves.length === 1 ? `: ${eleves[0]}` : `: ${eleves.length} élèves`} (${[...new Set(lignes.map(r => r.Champ))].slice(0, 3).join(', ')}${new Set(lignes.map(r => r.Champ)).size > 3 ? '…' : ''})`;
  const parEleve = new Map();
  lignes.forEach(r => { const k = `${r.Eleve || ''}|${r.Classe || ''}`; (parEleve.get(k) || parEleve.set(k, []).get(k)).push(r); });
  const blocs = [...parEleve.entries()].map(([k, rs]) => { const [el, cl] = k.split('|');
    return [`Élève : ${el}${cl ? ` (${cl})` : ''}`, ...rs.map(r => `- ${r.Champ} : ${r.Ancienne_valeur || '(vide)'} → ${r.Nouvelle_valeur || '(vide)'}${r.Date_effet ? `, à compter du ${r.Date_effet}` : ''}`),
      `  Enregistré le ${dateHeure(rs[0].Date_heure) || dateHeure(rs[0].Saisi_le)}${rs[0].Auteur ? ` par ${rs[0].Auteur}` : ''} (${rs[0].Origine || 'modification'})`].join('\n'); });
  const corps = `Bonjour,\n\nPour information, la modification suivante a été enregistrée dans la base élèves :\n\n${blocs.join('\n\n')}\n\nCordialement,${signatureMessagerie() ? `\n${signatureMessagerie()}` : ''}`;
  return { sujet, corps };
}
// « _extwin=1 » : fenêtre de rédaction autonome du webmail (avec sa propre barre d'outils et le bouton Envoyer)
// Destinataires (à, copie, copie cachée) : seules les adresses sûres (adresseMailSure, module 2) entrent dans le lien, séparées par des virgules.
// L'objet et le texte restent dans l'adresse : le webmail (Roundcube) et la messagerie de l'ordinateur ne savent préremplir un message que par elle.
const mailsLien = s => listeMailsSures(s).ok.join(',');
const lienBnum = (m, a, cc, sujet, corps, bcc = '') => { const [to, c2, b2] = [a, cc, bcc].map(mailsLien);
  return `${urlBnum(m.url).replace(/\/?$/, '/')}?_task=mail&_action=compose${m.mode === 'extwin' ? '&_extwin=1' : ''}&_to=${encodeURIComponent(to)}${c2 ? `&_cc=${encodeURIComponent(c2)}` : ''}&_subject=${encodeURIComponent(sujet)}&_body=${encodeURIComponent(corps)}${b2 ? `&_bcc=${encodeURIComponent(b2)}` : ''}`; };
const lienMailto = (a, cc, sujet, corps, bcc = '') => { const [to, c2, b2] = [a, cc, bcc].map(s => listeMailsSures(s).ok);
  return `mailto:${to.map(x => encodeURIComponent(x).replace(/%40/g, '@')).join(',')}?${c2.length ? `cc=${encodeURIComponent(c2.join(','))}&` : ''}subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}${b2.length ? `&bcc=${encodeURIComponent(b2.join(','))}` : ''}`; };

// Lignes d'un même changement : même élève, même origine, enregistrées à moins de 2 minutes d'écart
function groupeChangement(r, toutes) {
  const t = x => typeof x.Date_heure === 'number' ? x.Date_heure * 1000 : Date.parse(x.Saisi_le) || 0;
  return toutes.filter(x => x.Dossier === r.Dossier && x.Dossier && x.Origine === r.Origine && Math.abs(t(x) - t(r)) < 120000).map(x => x.id).concat(r.Dossier ? [] : [r.id]);
}

function vueModifs() {
  const q = norm(S.qModif).trim();
  const quand = r => typeof r.Date_heure === 'number' ? r.Date_heure * 1000 : Date.parse(r.Saisi_le) || 0;
  const toutes = [...(S.journal || [])].sort((a, b) => quand(b) - quand(a) || b.id - a.id);
  const derniere = new Map();
  toutes.forEach(r => { const k = `${r.Dossier}|${r.Colonne}`; if (!derniere.has(k)) derniere.set(k, r.id); });
  const actives = new Set((S.corrections || []).map(c => `${c.Dossier}|${c.Colonne}`));
  const archivees = toutes.filter(r => r.Archive_le), courantes = toutes.filter(r => !r.Archive_le);
  const base = S.ongletJournal === 'archives' ? archivees : courantes;
  const restant = S.fregata.length ? calculerAnomalies().liste.filter(a => !a.decision).length : 0;
  const lignes = base.filter(r => !q || norm([r.Eleve, r.Classe, r.Champ, r.Ancienne_valeur, r.Nouvelle_valeur, r.Auteur, r.Origine].join(' ')).includes(q));
  S.mSel = new Set([...(S.mSel || [])].filter(id => toutes.some(r => r.id === id)));
  const aSignaler = S.mMail ? toutes.filter(r => S.mMail.includes(r.id)) : [];
  const m = S.messagerie || MESSAGERIE_DEFAUT, W = formesWebmail(m), webmail = webmailActif(m);
  const brouillon = S.mMail ? (S.mBrouillon ||= { ...destinatairesDefaut(m), ...redigerMail(aSignaler) }) : null;

  $('#vue').innerHTML = `<div class="page" style="max-width:1300px">
    <h1>Modifications</h1>
    <p class="intro">Historique de toutes les corrections apportées aux données. La date et l’auteur sont enregistrés automatiquement par Grist. Coche des lignes ou utilise « Signaler » pour prévenir par mail.</p>
    <div class="chiffres">
      <div class="chiffre"><b>${(S.corrections || []).length}</b><span>corrections actives</span></div>
      <div class="chiffre"><b>${new Set((S.corrections || []).map(c => c.Dossier)).size}</b><span>élèves concernés</span></div>
      <div class="chiffre"><b>${courantes.filter(r => !r.Signale_le).length}</b><span>modifications en cours non signalées</span></div>
    </div>
    ${peutModifier('Journal') ? `<details id="mail-reglages" ${S.mReglages ? 'open' : ''} style="margin:0 0 12px"><summary class="note" style="margin:0;cursor:pointer">Réglages de la messagerie (pour tous)</summary>
      <div class="grille" style="grid-template-columns:1fr 1fr;margin-top:8px">
        <label class="champ"><div class="lbl">Nom du webmail (affiché sur le bouton)</div><input type="text" id="mail-nom" value="${esc(W.nom)}" maxlength="40" style="width:100%"></label>
        <label class="champ"><div class="lbl">Adresse du webmail (https://…)</div><input type="text" id="mail-reglages-url" value="${esc(m.url)}" style="width:100%"></label>
        <label class="champ"><div class="lbl">Adresses par courriel groupé (publipostage)</div><input type="text" inputmode="numeric" id="mail-lot" value="${tailleLotMails(m)}" style="width:80px"></label></div>
      <label class="champ" style="display:block;margin-top:8px"><div class="lbl">Signature (ajoutée à la fin de chaque message)</div>
        <textarea id="mail-signature" rows="3" maxlength="1000" style="width:100%;font:inherit;padding:6px 10px;border:1px solid var(--trait);border-radius:6px">${esc(signatureMessagerie(m))}</textarea></label>
      <label class="note" style="display:flex;gap:6px;align-items:center;margin:8px 0 0"><input type="checkbox" id="mail-sans-webmail" ${webmail ? '' : 'checked'}>Pas de webmail : ne proposer que la messagerie de l’ordinateur</label>
      <div class="actions" style="margin-top:8px"><button type="button" class="bouton second" id="mail-reglages-enregistrer">Enregistrer ces réglages</button>
        <span class="note" style="margin:0">${webmail ? 'Servent au signalement d’un changement et aux courriels du publipostage.' : 'Décoche la case pour retrouver le bouton et l’adresse du webmail.'}</span></div></details>` : ''}
    <div class="statuts" role="tablist">
      <button role="tab" data-journal="courant" aria-selected="${S.ongletJournal !== 'archives'}">Modifications en cours<span class="nb">${courantes.length}</span></button>
      <button role="tab" data-journal="archives" aria-selected="${S.ongletJournal === 'archives'}">Archives<span class="nb">${archivees.length}</span></button></div>
    <div class="outils">
      <input type="search" id="m-recherche" placeholder="Rechercher (élève, champ, auteur…)" value="${esc(S.qModif)}" aria-label="Rechercher">
      <button class="bouton" id="m-signaler-sel" ${S.mSel.size ? '' : 'disabled'}>Signaler la sélection${S.mSel.size ? ` (${S.mSel.size})` : ''}</button>
      ${S.ongletJournal === 'archives' ? `<button class="bouton second" id="m-desarchiver-sel" ${S.mSel.size ? '' : 'disabled'} title="Remet les lignes cochées dans « Modifications en cours »">Désarchiver la sélection${S.mSel.size ? ` (${S.mSel.size})` : ''}</button>`
        : `<button class="bouton second" id="m-archiver-sel" ${S.mSel.size ? '' : 'disabled'} title="Range les lignes cochées dans l’onglet « Archives » ; « Désarchiver » les en ressort">Archiver la sélection${S.mSel.size ? ` (${S.mSel.size})` : ''}</button>`}
      <span style="flex:1"></span>
      ${S.ongletJournal !== 'archives' && courantes.length ? `${restant ? `<span class="note" style="margin:0">${restant} anomalie${restant > 1 ? 's' : ''} FREGATA encore à traiter</span>` : ''}
        <button class="bouton ${S.confArchive ? 'danger' : 'second'}" id="m-archiver" title="Archive toutes les lignes en cours, quelles que soient la recherche et les cases cochées">${S.confArchive ? `Confirmer l’archivage des ${courantes.length} lignes` : 'Archiver les modifications en cours'}</button>` : ''}
      <button class="bouton second" id="m-csv">Télécharger (CSV)</button>
    </div>
    <div class="conteneur-table plein"><table class="journal"><thead><tr>
      <th><input type="checkbox" id="m-tout" aria-label="Tout sélectionner" ${lignes.length && lignes.every(r => S.mSel.has(r.id)) ? 'checked' : ''}></th>
      <th>Date et heure</th><th>Par</th><th>Élève</th><th>Champ</th><th>Avant</th><th>Après</th><th>Effet le</th><th>Origine</th>${S.ongletJournal === 'archives' ? '<th>Archivé le</th>' : ''}<th>Signalé</th><th></th></tr></thead>
    <tbody>${lignes.map(r => {
      const k = `${r.Dossier}|${r.Colonne}`, annulable = derniere.get(k) === r.id && actives.has(k) && !String(r.Origine || '').startsWith('Annulation');
      return `<tr class="${String(r.Origine || '').startsWith('Annulation') ? 'annulation' : ''}">
        <td><input type="checkbox" data-sel="${r.id}" ${S.mSel.has(r.id) ? 'checked' : ''} aria-label="Sélectionner"></td>
        <td>${esc(dateHeure(r.Date_heure) || dateHeure(r.Saisi_le))}</td><td>${esc(r.Auteur || '')}</td>
        <td>${esc(r.Eleve)}<div class="note" style="margin:0">${esc(r.Classe || '')}</div></td><td>${esc(r.Champ)}</td>
        <td class="avant">${esc(r.Ancienne_valeur)}</td><td class="apres">${esc(r.Nouvelle_valeur)}</td>
        <td>${esc(r.Date_effet || '')}</td><td>${esc(r.Origine)}</td>${S.ongletJournal === 'archives' ? `<td>${esc(dateHeure(r.Archive_le))}</td>` : ''}
        <td>${r.Signale_le ? `<span class="statut-pastille corrige" title="${esc(r.Signale_a || '')}">${esc(dateHeure(r.Signale_le))}</span>` : ''}</td>
        <td><div class="actions-anomalie"><button data-signaler="${r.id}">Signaler</button>
          ${annulable ? `<button data-annuler="${r.id}" style="color:var(--rouge)">Annuler</button>` : ''}</div></td></tr>`;
    }).join('') || `<tr><td colspan="12" class="vide">${S.ongletJournal === 'archives' ? 'Aucune modification archivée.' : 'Aucune modification en cours.'}</td></tr>`}</tbody></table></div></div>
  ${brouillon ? `<div class="modale-fond" id="modale-mail"><div class="modale" role="dialog" aria-modal="true" aria-label="Signaler le changement" style="max-width:900px;margin:12px auto">
    <div class="modale-tete"><h2 style="margin:0">Signaler le changement</h2><span class="note" style="margin:0">${aSignaler.length} ligne${aSignaler.length > 1 ? 's' : ''} du journal</span>
      <span style="flex:1"></span><button class="bouton petit" id="mail-fermer">Fermer ✕</button></div>
    <div class="modale-corps">
      <div class="grille" style="grid-template-columns:1fr 1fr">
        <label class="champ"><div class="lbl">À (séparer les adresses par des virgules)</div><input type="text" data-mail="a" value="${esc(brouillon.a)}" placeholder="${esc(exempleAdresse('agent.comptable'))}" style="width:100%"></label>
        <label class="champ"><div class="lbl">Copie</div><input type="text" data-mail="cc" value="${esc(brouillon.cc)}" style="width:100%"></label></div>
      <label class="champ" style="display:block;margin-top:10px"><div class="lbl">Objet</div><input type="text" data-mail="sujet" value="${esc(brouillon.sujet)}" style="width:100%"></label>
      <label class="champ" style="display:block;margin-top:10px"><div class="lbl">Message</div>
        <textarea data-mail="corps" rows="14" style="width:100%;font:inherit;padding:8px 10px;border:1px solid var(--trait);border-radius:6px">${esc(brouillon.corps)}</textarea></label>
      <p class="motifs-cas" id="mail-refus" hidden></p>
      <label class="note" style="display:flex;gap:6px;align-items:center;margin:8px 0 0"><input type="checkbox" id="mail-defaut">Mémoriser ces destinataires (pour toi seulement)${webmail ? ` et l’adresse ${esc(W.du)} (pour tous)` : ''} pour les prochains signalements</label>
      <fieldset style="margin-top:14px"><legend>1. Ouvrir le message prérempli</legend>
        <div class="actions">
          <a class="bouton" id="mail-bnum" target="_blank" rel="noopener noreferrer" href="#" ${webmail ? '' : 'hidden'}>Ouvrir dans ${esc(W.nom)}</a><span class="note" id="mail-hote" style="margin:0" ${webmail ? '' : 'hidden'}></span>
          <a class="bouton${webmail ? ' second' : ''}" id="mail-mailto" href="#">Ouvrir avec ma messagerie</a>
          <span style="flex:1"></span>
          <label class="note" style="margin:0;display:flex;gap:6px;align-items:center" ${webmail ? '' : 'hidden'}>Affichage
            <select id="mail-mode"><option value="extwin" ${(m.mode || 'extwin') === 'extwin' ? 'selected' : ''}>Fenêtre de rédaction autonome</option>
              <option value="" ${(m.mode || 'extwin') === 'extwin' ? '' : 'selected'}>Page de rédaction simple</option></select></label>
          <label class="note" style="margin:0;display:flex;gap:6px;align-items:center" ${webmail ? '' : 'hidden'}>Adresse ${esc(W.du)} <input type="text" id="mail-url" value="${esc(m.url)}" style="width:220px"></label></div>
        <p class="note" ${webmail ? '' : 'hidden'}>Si la page de rédaction s’affiche mal ou sans bouton « Envoyer », essaie l’autre affichage, ou utilise l’étape de secours ci-dessous.</p>
        ${peutModifier('Journal') ? '<p class="note">Nom du webmail, signature, taille des courriels groupés, « Pas de webmail » : bloc « Réglages de la messagerie », en haut de la page (ferme d’abord cette fenêtre).</p>' : ''}</fieldset>
      <fieldset><legend>Secours : créer le mail à la main${webmail ? ` dans ${esc(W.le)}` : ''}</legend>
        <p class="aide" style="margin:0 0 8px">${!webmail ? 'Crée un nouveau message dans ta messagerie, et colle chaque élément à sa place.' : W.defaut ? 'Dans le Bnum, clique sur « Créer » puis « Courriel », et colle chaque élément à sa place.' : `Dans ${esc(W.nom)}, crée un nouveau message, et colle chaque élément à sa place.`}</p>
        <div class="actions">
          <a class="bouton second" id="mail-bnum-accueil" target="_blank" rel="noopener noreferrer" href="#" ${webmail ? '' : 'hidden'}>Ouvrir ${esc(W.le)}</a>
          <button class="bouton second" data-copier="a">Copier les destinataires</button>
          <button class="bouton second" data-copier="sujet">Copier l’objet</button>
          <button class="bouton second" data-copier="corps">Copier le message</button></div></fieldset>
      <div class="actions" style="margin-top:6px">
        <span class="note" style="margin:0">Une fois le mail envoyé :</span>
        <button class="bouton" id="mail-marquer">Marquer comme signalé</button></div>
    </div></div></div>` : ''}`;

  $('#vue').querySelectorAll('[data-journal]').forEach(b => b.addEventListener('click', () => { S.ongletJournal = b.dataset.journal; S.confArchive = false; S.mSel = new Set(); vueModifs(); }));
  if ($('#m-archiver')) $('#m-archiver').addEventListener('click', async () => {
    if (!S.confArchive) { S.confArchive = true; return vueModifs(); }
    S.confArchive = false;
    try {
      await assurerTablesSuivi();
      const ids = courantes.map(r => r.id), q2 = new Date().toISOString();
      await appliquerActions([['BulkUpdateRecord', T_JOU, ids, { Archive_le: ids.map(() => q2) }]]);
      await chargerSuivi(); etat(`${ids.length} lignes archivées`); vueModifs();   // le journal est touché : les quatre tables de suivi sont relues
    } catch (err) { erreur('Archivage impossible : ' + err.message); }
  });
  // P31 : archiver ou désarchiver les seules lignes cochées (de l'onglet affiché)
  const archiverSelection = async archiver => {
    const ids = (archiver ? courantes : archivees).filter(r => S.mSel.has(r.id)).map(r => r.id); if (!ids.length) return;
    try {
      await assurerTablesSuivi();
      const q2 = archiver ? new Date().toISOString() : '';
      await appliquerActions([['BulkUpdateRecord', T_JOU, ids, { Archive_le: ids.map(() => q2) }]], { libelle: `${ids.length} ligne${ids.length > 1 ? 's' : ''} du journal ${archiver ? 'archivée' : 'désarchivée'}${ids.length > 1 ? 's' : ''}` });
      await chargerSuivi(); S.mSel = new Set(); S.confArchive = false;
      etat(`${ids.length} ligne${ids.length > 1 ? 's' : ''} ${archiver ? 'archivée' : 'désarchivée'}${ids.length > 1 ? 's' : ''}${archiver ? ' (onglet « Archives », « Désarchiver » pour revenir en arrière)' : ' : de retour dans « Modifications en cours »'}`); vueModifs();
    } catch (err) { erreur(`${archiver ? 'Archivage' : 'Désarchivage'} impossible : ${err.message}`); }
  };
  if ($('#m-archiver-sel')) $('#m-archiver-sel').addEventListener('click', () => archiverSelection(true));
  if ($('#m-desarchiver-sel')) $('#m-desarchiver-sel').addEventListener('click', () => archiverSelection(false));
  // P76 : la page n'est redessinée qu'une fois la frappe posée (rechercheVive, module 02) ; rien si elle a été quittée entre-temps
  rechercheVive('#m-recherche', v => { S.qModif = v; }, () => { if (S.page === 'modifs' && $('#m-recherche')) vueModifs(); });
  $('#m-csv').addEventListener('click', () => telechargerCSV('Journal_modifications', ['Date et heure', 'Par', 'Élève', 'Classe', 'Champ', 'Avant', 'Après', 'Effet le', 'Origine', 'Signalé le', 'Signalé à'],
    lignes.map(r => [dateHeure(r.Date_heure) || dateHeure(r.Saisi_le), r.Auteur, r.Eleve, r.Classe, r.Champ, r.Ancienne_valeur, r.Nouvelle_valeur, r.Date_effet || '', r.Origine, dateHeure(r.Signale_le), r.Signale_a || ''])));
  $('#vue').querySelectorAll('[data-annuler]').forEach(b => b.addEventListener('click', () => annulerCorrection(toutes.find(r => r.id === Number(b.dataset.annuler)))));
  // P76 : cocher une ligne ne redessine plus le tableau : seuls le compteur des trois boutons de la sélection et la case « Tout sélectionner » changent.
  // En consultation seule, ces boutons restent grisés (comme les laisse verrouillerLecture, module 20) ; le profil est appliqué ensuite
  // (appliquerProfil), comme il l'était après chaque affichage complet.
  // Si les données ont changé depuis cet affichage sans que la page ait été redessinée (dossiers reçus de Grist pendant une frappe), la page
  // entière est refaite, comme avant : lignes du journal et nombre d'anomalies restantes à jour.
  const sourcesModifs = () => [S.journal, S.corrections, S.eleves, S.decisions, S.fregata, S.hors], vuesModifs = sourcesModifs();
  const majSelection = () => {
    if (sourcesModifs().some((x, i) => x !== vuesModifs[i])) return vueModifs();
    const n = S.mSel.size, d = DOMAINE_PAGE[S.page], lecture = !!d && niveau(d) === 'Lecture';
    [['#m-signaler-sel', 'Signaler la sélection'], ['#m-archiver-sel', 'Archiver la sélection'], ['#m-desarchiver-sel', 'Désarchiver la sélection']].forEach(([id, texte]) => {
      const b = $(id); if (!b) return; b.disabled = !n || lecture; b.textContent = `${texte}${n ? ` (${n})` : ''}`; });
    $('#m-tout').checked = !!lignes.length && lignes.every(r => S.mSel.has(r.id));
    appliquerProfil();
  };
  $('#vue').querySelectorAll('[data-sel]').forEach(cb => cb.addEventListener('change', () => { cb.checked ? S.mSel.add(Number(cb.dataset.sel)) : S.mSel.delete(Number(cb.dataset.sel)); majSelection(); }));
  $('#m-tout').addEventListener('change', ev => { lignes.forEach(r => ev.target.checked ? S.mSel.add(r.id) : S.mSel.delete(r.id));
    $('#vue').querySelectorAll('[data-sel]').forEach(cb => { cb.checked = S.mSel.has(Number(cb.dataset.sel)); }); majSelection(); });
  const ouvrirMail = ids => { S.mMail = ids; S.mBrouillon = null; vueModifs(); };
  $('#m-signaler-sel').addEventListener('click', () => ouvrirMail([...S.mSel]));
  $('#vue').querySelectorAll('[data-signaler]').forEach(b => b.addEventListener('click', () => ouvrirMail(groupeChangement(toutes.find(r => r.id === Number(b.dataset.signaler)), toutes))));

  // P63 : réglages communs de la messagerie (nom et adresse du webmail, signature, taille des courriels groupés, absence de webmail), enregistrés tout de suite.
  // Le bloc est sur la page, pas dans la fenêtre « Signaler le changement » : un établissement dont le journal est encore vide peut les régler.
  if ($('#mail-reglages')) {
    $('#mail-reglages').addEventListener('toggle', ev => { S.mReglages = ev.currentTarget.open; });   // l'événement peut arriver après un nouvel affichage : on lit le bloc lui-même
    $('#mail-reglages-enregistrer').addEventListener('click', async () => {
      const brutLot = $('#mail-lot').value.trim(), lot = Number(brutLot), saisie = $('#mail-reglages-url').value.trim(), nom = $('#mail-nom').value.trim().slice(0, 40);
      if (!/^\d{1,3}$/.test(brutLot) || lot < 1 || lot > 500) return erreur('Adresses par courriel groupé : un nombre entier de 1 à 500.');
      if (saisie && !urlBnumValide(saisie)) return erreur('Adresse du webmail : il faut une adresse complète, qui commence par https://.');
      erreur('');
      const avant = brouillon ? redigerMail(aSignaler).corps : '', r = { ...m, url: urlBnum(saisie || m.url), signature: $('#mail-signature').value.trim().slice(0, 1000), lot };
      if (nom && nom !== NOM_WEBMAIL_DEFAUT) r.nom = nom; else delete r.nom;
      if ($('#mail-sans-webmail').checked) r.webmail = false; else delete r.webmail;
      try { await enregistrerMessagerie(r); } catch (err) { return erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); }
      // le message pas encore retouché reprend la nouvelle signature ; un message déjà corrigé à la main est laissé tel quel
      if (brouillon && brouillon.corps === avant) brouillon.corps = redigerMail(aSignaler).corps;
      S.mReglages = true; vueModifs(); etat('Réglages de la messagerie enregistrés');
    });
  }

  if (brouillon) {
    const fermer = () => { S.mMail = null; S.mBrouillon = null; vueModifs(); };
    $('#mail-fermer').addEventListener('click', fermer);
    const majLiens = () => {
      const url = urlBnum($('#mail-url').value), refus = [...listeMailsSures(brouillon.a).ko, ...listeMailsSures(brouillon.cc).ko];
      $('#mail-bnum').href = lienBnum({ url, mode: $('#mail-mode').value }, brouillon.a, brouillon.cc, brouillon.sujet, brouillon.corps);
      $('#mail-bnum-accueil').href = url;
      $('#mail-mailto').href = lienMailto(brouillon.a, brouillon.cc, brouillon.sujet, brouillon.corps);
      // Une adresse refusée (http, javascript:…) est remplacée par celle d'origine : l'hôte ouvert est affiché
      $('#mail-hote').textContent = hoteBnum($('#mail-url').value);
      $('#mail-refus').hidden = !refus.length; $('#mail-refus').textContent = refus.length ? `Adresse${refus.length > 1 ? 's' : ''} non reconnue${refus.length > 1 ? 's' : ''}, laissée${refus.length > 1 ? 's' : ''} hors du message : ${refus.join(', ')}` : '';
    };
    $('#vue').querySelectorAll('[data-mail]').forEach(el => el.addEventListener('input', () => { brouillon[el.dataset.mail] = el.value; majLiens(); }));
    $('#mail-url').addEventListener('input', majLiens);
    $('#mail-mode').addEventListener('change', majLiens);
    majLiens();
    // P22 : deux écritures séparées. Le marquage des lignes d'abord : s'il réussit, la fenêtre se ferme et le message l'annonce, quoi qu'il arrive ensuite.
    // La mémorisation des réglages de messagerie vient après : si elle est refusée, un avertissement à part le dit, sans parler d'échec du signalement.
    const marquer = async () => {
      if (!listeMailsSures(brouillon.a).ok.length) { erreur('Indique au moins un destinataire, avec une adresse valide.'); return false; }
      const ids = S.mMail, qd = new Date().toISOString();
      // Réglage commun : l'affichage seul se mémorise d'office ; l'adresse du Bnum (contrôlée) et les destinataires seulement si « Mémoriser » est coché
      // (alpha 0.73.5) ; les destinataires sont rangés sous l'adresse de la personne (destinatairesDefaut), un compte non reconnu garde l'ancien réglage commun
      const garder = $('#mail-defaut').checked, url = garder ? urlBnum($('#mail-url').value) : m.url, mode = $('#mail-mode').value;
      const dest = { a: listeMailsSures(brouillon.a).ok.join(', '), cc: listeMailsSures(brouillon.cc).ok.join(', ') };
      const perso = garder && S.moi ? { parPersonne: { ...(m.parPersonne && typeof m.parPersonne === 'object' ? m.parPersonne : {}), [S.moi]: dest } } : garder ? dest : {};
      try {
        await assurerTablesSuivi();
        await appliquerActions([['BulkUpdateRecord', T_JOU, ids, { Signale_le: ids.map(() => qd), Signale_a: ids.map(() => [brouillon.a, brouillon.cc].filter(Boolean).join(' ; ')) }]]);
      } catch (err) { erreur('Signalement impossible : ' + err.message); return false; }
      let avertissement = '';
      if (garder || mode !== (m.mode ?? 'extwin')) {
        try { await enregistrerMessagerie({ ...m, url, mode, ...perso }); }
        catch (err) { avertissement = `Les lignes sont bien marquées comme signalées, mais ${garder ? `les destinataires et l’adresse ${W.du}` : 'le choix d’affichage'} n’ont pas pu être mémorisés (${err.message}) : il faudra les saisir à nouveau la prochaine fois.`; }
      }
      try { await chargerSuivi(); } catch (err) { /* le marquage est fait : la liste se relira au prochain affichage */ }
      S.mSel = new Set(); S.mMail = null; S.mBrouillon = null;
      vueModifs();
      etat(`${ids.length} ligne${ids.length > 1 ? 's' : ''} signalée${ids.length > 1 ? 's' : ''}${avertissement ? ' · destinataires non mémorisés' : ''}`);
      erreur(avertissement);
      return true;
    };
    ['#mail-bnum', '#mail-mailto'].forEach(id => $(id).addEventListener('click', ev => {
      if (!listeMailsSures(brouillon.a).ok.length) { ev.preventDefault(); erreur('Indique au moins un destinataire, avec une adresse valide.'); return; }
      erreur(''); etat('Message ouvert : relis-le, envoie-le, puis clique sur « Marquer comme signalé ».');
    }));
    $('#mail-marquer').addEventListener('click', marquer);
    const LIB = { a: 'Destinataires', sujet: 'Objet', corps: 'Message' };
    $('#vue').querySelectorAll('[data-copier]').forEach(b => b.addEventListener('click', async () => {
      const k = b.dataset.copier, texte = k === 'a' ? [brouillon.a, brouillon.cc].filter(Boolean).join(', ') : brouillon[k];
      try { await navigator.clipboard.writeText(texte); etat(`${LIB[k]} copié${k === 'a' ? 's' : ''} : colle dans ${webmail ? W.le : 'ton message'} (Ctrl+V)`); b.textContent = '✓ Copié'; }
      catch (e) { const t = $(`[data-mail=${k}]`); t.focus(); t.select(); etat('Sélectionné : fais Ctrl+C pour copier'); }
    }));
  }
}

