// =====================================================================
// 29. Premiers pas guidés (alpha 0.72)
// Tant que les élèves ne sont pas reconnus (aucun dossier reçu, ou formulaire de la démarche pas encore relié), le menu est caché :
// un écran pas à pas accompagne la mise en place, une étape à la fois (dossiers, tables du widget, établissement, année scolaire,
// formulaire). Les élèves reconnus, « Ouvrir le widget » fait apparaître le menu ; la suite (classes, régimes, tarifs, utilisateurs,
// règles Grist) reste proposée sur l'accueil et dans Administration › Liste de mise en place.
// P21 : « Premiers pas » ne désigne plus que cet écran ; la visite guidée s'appelle « Découverte de l'interface ».
// =====================================================================
// Pages qui s'ouvrent pendant les premiers pas (registre des pages, module 04 : premiers pas, aide, administration, « Mon accès »)
const PAGES_PREMIERS_PAS = new Set(PAGES_DU_WIDGET.filter(x => x.premiersPas).map(x => x.p));
// La table reçue ressemble aux réponses d'une démarche (colonne du numéro de dossier)
const sourceDemarche = () => { const r = (S.source || [])[0]; return !!r && ('dossier_number' in r || (S.colDossierReel || COL.dossier) in r); };
// Élèves reconnus : des dossiers reçus et les quatre informations essentielles reliées (enregistrées, ou retrouvées par le nom des colonnes)
function elevesReconnus() {
  if (!(S.source || []).length) return false;
  const ess = (S.colonnesSource || []).filter(c => ESSENTIELLES.has(c.cle));
  return ess.length === ESSENTIELLES.size && ess.every(c => ['trouvée', 'détectée', 'choisie'].includes(c.etat)) && (S.eleves || []).some(e => !vide(e[COL.nom]));
}
const ETAPES_PP = [
  { cle: 'bienvenue', titre: 'Bienvenue', court: 'Bienvenue' },
  { cle: 'source', titre: 'Les dossiers de la démarche', court: 'Les dossiers' },
  { cle: 'tables', titre: 'Les tables du widget', court: 'Les tables' },
  { cle: 'etablissement', titre: 'L’établissement', court: 'L’établissement' },
  { cle: 'annee', titre: 'L’année scolaire', court: 'L’année scolaire' },
  { cle: 'formulaire', titre: 'Le formulaire de la démarche', court: 'Le formulaire' },
  { cle: 'fin', titre: 'C’est prêt', court: 'C’est prêt' }];
// Ce que demande chaque étape avant de pouvoir se faire
const PREALABLES_PP = { etablissement: ['tables'], annee: ['tables'], formulaire: ['source', 'tables'], fin: ['formulaire'] };
async function etatPremiersPas() {
  const tables = await listerTables().catch(() => []);
  const ok = {
    source: sourceDemarche(), tables: [T_USR, T_DRT, T_CNX, T_PGEN].every(t => tables.includes(t)),
    etablissement: !!ETAB.nom, annee: !!S.anneeLigne, formulaire: elevesReconnus() };
  // P19 : « Bienvenue » est passée dès qu'une étape réelle est faite (dossiers reçus, tables créées ou établissement saisi) : après un rechargement
  // du widget, l'écran s'ouvre sur la première étape non faite, sans recliquer « Commencer »
  ok.bienvenue = !!S.ppCommence || ok.source || ok.tables || ok.etablissement;
  ok.fin = ok.formulaire;
  return ok;
}
async function vuePremiersPas() {
  const v = $('#vue');
  // un profil sans droit d'administration ne peut rien régler : il est prévenu, sans plus
  if (S.profilsActifs && !peutModifier('Administration')) {
    v.innerHTML = `<div class="page pp-page"><h1>Le widget n’est pas encore prêt</h1>
      <p class="intro">Les dossiers d’inscription ne sont pas encore lisibles par le widget : la personne qui administre ce document doit terminer sa mise en place (Premiers pas).</p>
      <p><button class="bouton second" id="pp-acces">Vérifier mon accès</button></p></div>`;
    $('#pp-acces').addEventListener('click', () => aller('acces'));
    return;
  }
  const ok = await etatPremiersPas(), n = ETAPES_PP.length;
  const bloque = cle => (PREALABLES_PP[cle] || []).filter(p => !ok[p]);
  let cle = S.ppEtape && ETAPES_PP.some(e => e.cle === S.ppEtape) ? S.ppEtape : !ok.bienvenue ? 'bienvenue' : (ETAPES_PP.find(e => e.cle !== 'bienvenue' && !ok[e.cle]) || ETAPES_PP[n - 1]).cle;
  if (cle === 'fin' && !ok.fin) cle = 'formulaire';
  S.ppEtape = cle;
  const i = ETAPES_PP.findIndex(e => e.cle === cle), E = ETAPES_PP[i], manque = bloque(cle);
  const corps = manque.length ? `<p class="motifs-cas">Cette étape demande d’abord : ${manque.map(p => `<button type="button" class="lien-bouton" data-pp-etape="${p}">${esc(ETAPES_PP.find(e => e.cle === p).titre)}</button>`).join(', ')}.</p>`
    : await corpsEtapePP(cle, ok);
  const suivant = ETAPES_PP[i + 1], peutSuivre = cle === 'bienvenue' || (ok[cle] && suivant && suivant.cle !== 'fin') || (cle === 'formulaire' && ok.formulaire);
  v.innerHTML = `<div class="page pp-page">
    <div class="pp-tete">${monoIBR(40)}<div><h1>Premiers pas</h1><p class="note" style="margin:0">Mise en place du widget, une étape à la fois. Le menu apparaîtra dès que les élèves seront reconnus.</p></div></div>
    <div class="pp-cadre">
      <ol class="pp-etapes" aria-label="Étapes de la mise en place">${ETAPES_PP.map((e, k) => `<li class="${e.cle === cle ? 'actif' : ''} ${ok[e.cle] ? 'fait' : ''}"><button type="button" data-pp-etape="${e.cle}" ${e.cle === cle ? 'aria-current="step"' : ''}>
        <span class="pp-num" aria-hidden="true">${ok[e.cle] && e.cle !== cle ? '✓' : k + 1}</span><span class="pp-lib">${esc(e.court)}</span><span class="sr-texte">${ok[e.cle] ? ' (fait)' : ''}</span></button></li>`).join('')}</ol>
      <section class="pp-corps pp-${cle}" aria-labelledby="pp-titre">
        <p class="pp-compteur">Étape ${i + 1} sur ${n}</p>
        <h2 id="pp-titre">${esc(E.titre)}${ok[cle] && cle !== 'bienvenue' && cle !== 'fin' ? ' <span class="pp-ok">✓ fait</span>' : ''}</h2>
        ${corps}
        <div class="pp-nav">${i > 0 ? '<button type="button" class="bouton second" id="pp-prec">← Précédent</button>' : ''}<span style="flex:1"></span>
          ${cle === 'fin' ? '' : cle === 'bienvenue' ? '<button type="button" class="bouton" id="pp-suiv">Commencer →</button>' : `<button type="button" class="bouton ${ok[cle] ? '' : 'second'}" id="pp-suiv" ${peutSuivre ? '' : 'disabled'}>${ok[cle] ? 'Continuer →' : 'Continuer (étape à terminer)'}</button>`}</div>
      </section></div>
    <p class="note pp-pied">Une question ? « ? Aide » en haut à droite. Pour un réglage particulier (restaurer une sauvegarde…) : <button type="button" class="lien-bouton" id="pp-admin">Administration complète</button>.</p></div>`;
  brancherPremiersPas(cle, ok);
}
async function corpsEtapePP(cle, ok) {
  const nbDos = (S.source || []).length;
  if (cle === 'bienvenue') return `<p>Ce widget rassemble les dossiers d’inscription de ta démarche (${SERVICE_INSCRIPTION}, synchronisée dans ce document Grist) pour tous les services : élèves, statistiques, tableaux de travail, intendance, vie scolaire, secrétariat, infirmerie.</p>
    <p>En cinq étapes, le widget apprend à lire tes dossiers. Compte une dizaine de minutes. Il te faut :</p>
    <ul class="pp-liste"><li>être <strong>propriétaire</strong> du document Grist (pour créer les tables du widget) ;</li><li>la table des dossiers remplie par la synchronisation (<code>${esc(tableDS())}</code>) ;</li><li>le nom et l’adresse de l’établissement.</li></ul>
    <p class="note">Rien n’est écrit dans le code : tout ce que tu règles est enregistré dans les tables du document, et se modifie ensuite dans l’Administration.</p>`;
  if (cle === 'source') {
    if (ok.source) { const sy = typeof etatSynchro === 'function' ? etatSynchro() : null;
      return `<p class="pp-reussi">✓ ${pl(nbDos, 'dossier')} reçu${nbDos > 1 ? 's' : ''}${NUM_DEMARCHE ? ` de la table <code>${esc(tableDS())}</code> (démarche n°${esc(NUM_DEMARCHE)})` : ''}.</p>
        ${sy && sy.le ? `<p class="note">Dernière synchronisation : ${esc(sy.le.toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }))}.</p>` : ''}`; }
    return `${nbDos ? `<p class="motifs-cas">Le widget reçoit ${pl(nbDos, 'ligne')} qui ne ressemblent pas aux réponses d’une démarche : sa table source n’est pas la bonne.</p>` : '<p class="motifs-cas">Le widget ne reçoit encore aucun dossier.</p>'}
      <ol class="etapes"><li>Clique sur le widget, puis ouvre le panneau de droite de Grist, onglet « Données source » (ou « Données de la vue »).</li>
        <li>Choisis la table <strong>${esc(tableDS())}</strong>${S.syncMeta ? '' : ' (la table « …_champs » remplie par la synchronisation)'}.</li>
        <li>Règle le niveau d’accès du widget sur <strong>« Accès complet au document »</strong>.</li>
        <li>Si cette table est vide, la synchronisation n’a pas encore importé les dossiers : lance-la, puis reviens ici.</li></ol>
      <p><button type="button" class="bouton second" id="pp-verifier">Vérifier de nouveau</button></p>`;
  }
  if (cle === 'tables') {
    if (ok.tables) return '<p class="pp-reussi">✓ Les tables du widget sont créées : profils, utilisateurs, paramètres, corrections, journal…</p><p class="note">Tu es enregistré comme administrateur. Les autres utilisateurs se déclarent plus tard (Administration › Utilisateurs).</p>';
    return `<p>Le widget range ses réglages et ses saisies dans ses propres tables, à côté de celles de la démarche (qu’il ne modifie jamais). Seul le <strong>propriétaire</strong> du document peut les créer.</p>
      <label class="champ" style="display:block;max-width:420px"><div class="lbl">Ton adresse (celle de ton compte Grist) : tu seras administrateur</div><input type="email" id="pp-email" value="${esc(S.moiExact || S.moi || '')}" placeholder="prenom.nom@etablissement.fr" style="width:100%"></label>
      <p style="margin-top:12px"><button type="button" class="bouton" id="pp-installer">Créer les tables</button></p>`;
  }
  if (cle === 'etablissement') return `<p>Son nom et son adresse figurent sur l’accueil, les PDF et les courriers.</p>
    ${formulaireEtabHTML()}
    <p style="margin-top:12px"><button type="button" class="bouton" id="pp-etab-ok">Enregistrer${ok.etablissement ? '' : ' et continuer'}</button></p>`;
  if (cle === 'annee') { const r = dmy(DATE_RENTREE) || new Date();
    // P55 : le numéro de la démarche vient de la synchronisation (Sync_metadata) ; quand elle ne le donne pas, il se saisit ici
    const numSync = String((S.syncMeta || {}).demarche_number ?? '').trim(), syncDonne = /^\d+$/.test(numSync);
    return `<p>La date de rentrée sert aux effectifs, aux pensions et au calendrier. ${syncDonne ? 'La démarche suivie est lue dans la synchronisation.' : 'La synchronisation ne donne pas le numéro de ta démarche : saisis-le (il figure dans le nom de la table des dossiers, « Demarche_&lt;numéro&gt;_champs »).'}</p>
      <div class="actions" style="flex-wrap:wrap;gap:14px"><label class="champ"><div class="lbl">Date de rentrée</div><input type="date" id="pp-rentree" value="${r.toISOString().slice(0, 10)}"></label>
        ${syncDonne ? `<div class="champ"><div class="lbl">Démarche suivie</div><div class="val">n°${esc(NUM_DEMARCHE)} (lue dans la synchronisation)</div></div>`
    : `<label class="champ"><div class="lbl">Numéro de la démarche</div><input type="text" inputmode="numeric" id="pp-demarche" value="${esc(ANNEE.demarche || NUM_DEMARCHE || '')}" placeholder="ex. 123456" style="width:140px"></label>`}</div>
      <p style="margin-top:12px"><button type="button" class="bouton" id="pp-annee-ok">Enregistrer${ok.annee ? '' : ' et continuer'}</button></p>`; }
  if (cle === 'formulaire') {
    const html = await ongletFormulaire();
    return `${ok.formulaire ? `<p class="pp-reussi">✓ Les élèves sont reconnus : ${pl((S.eleves || []).length, 'élève')}.</p>` : ''}
      <p>Chaque établissement construit son formulaire à sa façon : le widget a lu ses questions et propose une correspondance. <strong>Vérifie au moins les quatre informations essentielles</strong>, puis enregistre ; le reste se complète plus tard (Administration › Formulaire).</p>${html}`;
  }
  if (cle === 'fin') { const classes = new Set((S.eleves || []).map(e => e[COL.classe]).filter(Boolean)).size;
    return `<p class="pp-reussi pp-grand">✓ ${pl((S.eleves || []).length, 'élève')} reconnu${(S.eleves || []).length > 1 ? 's' : ''}, dans ${pl(classes, 'classe')}.</p>
      <p>Le widget est prêt. Quelques réglages restent à faire quand tu veux : ils sont rappelés sur l’accueil et rangés dans Administration › Liste de mise en place.</p>
      <ul class="pp-liste">${ok.etablissement ? '' : '<li>renseigner l’établissement (étape 4) ;</li>'}${ok.annee ? '' : '<li>régler l’année scolaire (étape 5) ;</li>'}<li>valider les classes et les régimes (libellés courts, internat, facturation) ;</li><li>saisir le calendrier et les tarifs ;</li><li>déclarer les utilisateurs et leurs profils ;</li><li>protéger les données dans les règles de Grist.</li></ul>
      <p style="margin-top:14px"><button type="button" class="bouton" id="pp-ouvrir">Ouvrir le widget</button></p>`; }
  return '';
}
function brancherPremiersPas(cle, ok) {
  const v = $('#vue'), aller_ = k => { S.ppEtape = k; vuePremiersPas(); };
  v.querySelectorAll('[data-pp-etape]').forEach(b => b.addEventListener('click', () => aller_(b.dataset.ppEtape)));
  const i = ETAPES_PP.findIndex(e => e.cle === cle);
  if ($('#pp-prec')) $('#pp-prec').addEventListener('click', () => aller_(ETAPES_PP[i - 1].cle));
  if ($('#pp-suiv')) $('#pp-suiv').addEventListener('click', () => { if (cle === 'bienvenue') S.ppCommence = true; aller_(ETAPES_PP[i + 1].cle); });
  if ($('#pp-admin')) $('#pp-admin').addEventListener('click', () => { S.adminOnglet = 'demarrage'; aller('admin'); });
  // P20 : la réponse de Grist devient la liste des dossiers, par le même chemin que le chargement habituel (recevoirDossiers, module 30), puis l'écran
  // est redessiné et le résultat est dit. Sans réponse (table source non choisie, accès non accordé), la liste déjà reçue est gardée.
  if ($('#pp-verifier')) $('#pp-verifier').addEventListener('click', async ev => {
    const b = ev.currentTarget; b.disabled = true; let recus = null;
    if (typeof grist.fetchSelectedTable === 'function') { try { recus = lignesRecues(await grist.fetchSelectedTable({ format: 'rows' })); } catch (e) { recus = null; } }
    if (recus) recevoirDossiers(recus);
    const n = (S.source || []).length;
    etat(n ? `${pl(n, 'dossier')} reçu${n > 1 ? 's' : ''}` : 'Toujours aucun dossier reçu');
    vuePremiersPas();
  });
  if ($('#pp-installer')) $('#pp-installer').addEventListener('click', async () => {
    const email = $('#pp-email').value.trim();
    if (!ADRESSE_UTILISATEUR.test(email)) return erreur('Indique l’adresse de ton compte Grist.');
    try { etat('Création des tables…'); S.installation = true; await preparerDocument(email); S.installation = false; S.proprio = undefined;
      await chargerProfil(); await chargerAnnee(); appliquerAnnee(); recalculer(); erreur(''); etat('Tables du widget créées'); }
    catch (err) { S.installation = false; etat(''); return erreur('Création impossible : il faut être propriétaire du document Grist. ' + err.message); }
    aller_('etablissement');
  });
  if ($('#pp-etab-ok')) $('#pp-etab-ok').addEventListener('click', async () => {
    const maj = lireFormulaireEtab(); if (!maj || !(await ecrireEtab(maj))) return;   // même lecture et même enregistrement que la liste de mise en place (module 17 bis)
    erreur(''); recalculer(); etat('Établissement enregistré'); aller_('annee');
  });
  if ($('#pp-annee-ok')) $('#pp-annee-ok').addEventListener('click', async () => {
    const r = $('#pp-rentree').value; if (!r) return erreur('Indique la date de rentrée.');
    const champNum = $('#pp-demarche'), num = champNum ? champNum.value.trim() : '';
    if (num && !/^\d+$/.test(num)) return erreur('Le numéro de démarche ne contient que des chiffres.');
    const [a, m, d] = r.split('-'); ANNEE = { ...ANNEE, rentree: `${d}/${m}/${a}`, ...(champNum ? { demarche: num } : {}) };
    try { await paramEcrire('annee', JSON.stringify(ANNEE), S.anneeLigne); S.anneeLigne = (await paramLire('annee')).ligne; }
    catch (err) { return erreur('Enregistrement impossible : ' + err.message); }
    erreur(''); appliquerAnnee(); recalculer(); etat('Année scolaire enregistrée'); aller_('formulaire');
  });
  if (cle === 'formulaire' && $('#form-zone')) brancherFormulaire();
  if ($('#pp-ouvrir')) $('#pp-ouvrir').addEventListener('click', () => { S.premiersPas = false; S.ppEtape = null; etat('Bienvenue dans le widget'); aller('menu'); });
}
// Le formulaire enregistré dans les premiers pas : les élèves reconnus, on passe à la dernière étape
function apresFormulairePremiersPas() { S.ppEtape = elevesReconnus() ? 'fin' : 'formulaire'; return vuePremiersPas(); }
// Pendant les premiers pas, une page ouverte à côté (aide, administration, mon accès) garde un chemin de retour
function bandeauPremiersPas() {
  if (!S.premiersPas || S.page === 'premiers') return;
  const v = $('#vue'); if (!v || v.querySelector('.pp-retour')) return;
  v.insertAdjacentHTML('afterbegin', '<div class="pp-retour"><button type="button" class="bouton second petit" data-pp-revenir>← Revenir aux premiers pas</button></div>');
  v.querySelector('[data-pp-revenir]').addEventListener('click', () => aller('premiers'));
}
