// =====================================================================
// 30. Connexion à Grist
// =====================================================================
document.getElementById('vue').addEventListener('click', actionAnomalie);
// Aucun formulaire du widget ne s'envoie (fiche santé…) : la Content-Security-Policy (alpha 0.73.5) interdit les gestionnaires écrits dans le HTML
// (onsubmit="…") et tout envoi de formulaire (form-action 'none') ; l'envoi est donc arrêté ici, pour toute la page.
document.addEventListener('submit', ev => ev.preventDefault(), true);
if (document.getElementById('annuler-derniere')) document.getElementById('annuler-derniere').addEventListener('click', annulerDerniere);
// Toute partie de page redessinée sans passer par la navigation (sous-onglet, filtre…) reçoit aussi la consultation seule et le tri :
// P94, la surveillance qui s'en chargeait ici est réunie avec celle du fil d'Ariane (surveillerVue, module 04) et ne traite que ce qui a changé.
// Filet de sécurité : une action qui échoue sans message (promesse rejetée non rattrapée) est toujours signalée à l'écran
window.addEventListener('unhandledrejection', ev => {
  const m = String((ev.reason && ev.reason.message) || ev.reason || '');
  console.error('Action non aboutie', ev.reason);
  try { etat(''); erreur(`Action non aboutie${/access rules|Blocked/i.test(m) ? ' (droits insuffisants pour ton profil)' : ''} : ${m.slice(0, 200)}`); } catch (e) { /* page non prête */ }
});
// Refus de Grist sur la structure (import FREGATA qui crée sa table ou une colonne, « Unifier les données »…) : le message dit pourquoi et qui peut le faire,
// au lieu du seul texte de Grist. Le message d'installation, qui nomme déjà le propriétaire, reste tel quel.
const erreurModule2 = erreur;
erreur = msg => erreurModule2(msg && RE_REFUS_STRUCTURE.test(msg) && !/propriétaire/.test(msg) ? `${msg} — ${EXPLICATION_STRUCTURE}` : msg);

// Profil fermé par défaut : chargerProfil (module 17) laisse S.droits nul quand il ne trouve pas de profil, et niveau() ouvre alors tous les chapitres.
// Ce n'est voulu que pour un document vierge (aucune table du widget : premiers pas, installation) et pendant l'installation (Utilisateurs encore vide,
// Droits_profils lisible). Ailleurs, aucun droit. De même, le profil du seul utilisateur déclaré ne revient qu'à un compte dont l'adresse n'a pas pu être
// lue (rôle Lecteur) ; le propriétaire du document, qui lit les règles, garde l'accès complet pour se déclarer.
// P76, P77, P79, P84, P87, P88 : rien de ce que le widget garde en mémoire pour aller plus vite ne survit à un changement de profil : la liste des
// tiers de la recherche de l'accueil (coordonnées, IBAN), le rapprochement FREGATA, les chiffres des tuiles et les dernières modifications, les
// effectifs par date, les lignes du journal des consultations et les courriels préparés. Tout est oublié avant la lecture du profil et encore
// après (droits posés), et la version des données avance : ce qui serait gardé avec elle est refait.
const oublierMemoires = () => { oublierTiers(); oublierAnomalies(); oublierChiffres(); oublierEffectifs(); _journalConsult = null; _mailsPP = null; donneesChangees(); };
const chargerProfilModule18 = chargerProfil;
const chargerProfilControle = async function () {
  await chargerProfilModule18();
  if (S.installation) return;
  const fermer = profil => { S.droits = tous('Aucun'); S.profil = profil; S.profilsActifs = true; };
  const proprietaire = async () => (await lireRegles()).lisible;
  if (!S.droits) {
    let tables = null; try { tables = await listerTables(); } catch (e) { tables = null; }
    if (!tables) return fermer('tables illisibles');
    // Connexions est créée après Utilisateurs : si elle est listée et pas Utilisateurs, celle-ci est masquée à ce compte par les règles
    if (!tables.includes(T_USR) && tables.includes(T_CNX) && !(await proprietaire())) fermer('compte non déclaré');
    return;
  }
  const u = S.utilisateurs || [];
  if (S.proprio || !S.moi || u.length !== 1 || String(u[0].Email || '').trim().toLowerCase() === S.moi) return;
  if (await proprietaire()) { S.proprio = true; S.droits = { ...PROFILS_DEFAUT['Administrateur'] }; S.profil = 'propriétaire (à déclarer dans Utilisateurs)'; }
  else fermer('compte non déclaré');
};
chargerProfil = async function () { oublierMemoires(); try { return await chargerProfilControle(); } finally { oublierMemoires(); } };

// Message affiché quand le widget ne reçoit pas les dossiers (table source non choisie, vide ou mauvaise)
function aideSource(cause) {
  return `<div class="page" style="max-width:820px"><h1>Aucun dossier reçu</h1><p class="motifs-cas">${cause}</p>
    <ol class="etapes"><li>Dans le panneau de droite du widget (« Données de la vue » / « Select data »), choisis la table <strong>${esc(tableDS())}</strong>${S.syncMeta ? '' : ' (la table « _champs » remplie par la synchronisation)'}.</li>
      <li>Règle le niveau d’accès du widget sur <strong>« Accès complet au document »</strong> (Full document access).</li>
      <li>Ouvre cette table dans Grist : si elle est vide, la synchronisation n’a pas encore importé les réponses des dossiers.</li></ol></div>`;
}
// Range les dossiers reçus de Grist et recalcule : chargement habituel (onRecords) et « Vérifier de nouveau » des premiers pas (P20)
function recevoirDossiers(records) {
  S.source = records || [];
  // colonnes reçues changées en cours de session (règle de colonnes enregistrée dans Grist, question ajoutée) : la correspondance se recalcule,
  // sinon une question devenue refusée resterait « présente » (infoPresente) et serait lue « Non »
  const sigCols = Object.keys(S.source[0] || {}).join('|'); if (S.pret && sigCols !== S._sigCols) appliquerFormulaire(); S._sigCols = sigCols;
  S.brut = brutComplet();
  recalculer();
}
// Réponse de grist.fetchSelectedTable : des lignes, comme onRecords ; une version de l'API qui ne connaît pas { format: 'rows' } rend des colonnes
const lignesRecues = t => (Array.isArray(t) ? t : t && Array.isArray(t.id) ? enLignes(t) : null);
// Nom de la table source du widget, demandé à Grist ; '' si l'API ne le donne pas (ou ne répond pas en 2 secondes : le démarrage n'attend jamais plus)
async function tableSourceWidget() {
  const demander = async () => (typeof grist.getSelectedTableId === 'function' ? grist.getSelectedTableId()
    : grist.selectedTable && typeof grist.selectedTable.getTableId === 'function' ? grist.selectedTable.getTableId() : '');
  try { const t = await Promise.race([demander(), new Promise(r => setTimeout(() => r(''), 2000))]); return typeof t === 'string' ? t : ''; } catch (e) { return ''; }
}
function demarrer() {
  grist.ready({ requiredAccess: 'full', allowSelectBy: true });
  let premier = true;
  // Rien reçu de Grist après quelques secondes : la table source n'est sans doute pas choisie
  setTimeout(() => { if (premier) { const v = document.getElementById('vue'); if (v) v.innerHTML = aideSource('Grist n’a transmis aucune donnée au widget : la table source n’est sans doute pas choisie, ou l’accès au document n’est pas accordé.'); } }, 6000);
  grist.onRecords(async records => {
    recevoirDossiers(records);
    if (premier) {
      premier = false;
      let pb = '';
      try {
        // Démarrage : profil, réglages de l'année et état de la synchronisation, puis les corrections (utiles partout).
        // Les autres chapitres sont lus à leur ouverture et préchargés en arrière-plan.
        // la démarche synchronisée est connue avant de lire les réglages
        const meta = await grist.docApi.fetchTable('Sync_metadata').catch(() => null);
        if (meta) { S.syncMeta = enLignes(meta)[0] || null; S.sync = (S.syncMeta || {}).last_sync_at || null; }
        S.tableSource = await tableSourceWidget();   // P55 : son nom donne le numéro de la démarche quand Sync_metadata ne le donne pas
        await Promise.all([chargerProfil(), chargerUneFois(chargerAnnee)]);
        appliquerAnnee(); restaurerFiltres();
        if (utiliseDeposant(S.formulaire)) { await chargerDeposants(); appliquerAnnee(); }   // une information lue chez le déposant du dossier (alpha 0.71)
        await chargerUneFois(chargerSuivi).catch(e => { pb = `Les corrections n’ont pas pu être lues : ${String(e.message || e).slice(0, 120)}`; });
      } catch (e) { console.error(e); pb = 'Démarrage incomplet : ' + (e.message || e); }
      recalculer();
      S.pret = true;
      S.premiersPas = !elevesReconnus();   // alpha 0.72 : mise en place guidée, sans menu, tant que les élèves ne sont pas reconnus
      aller('menu');
      if (S.eleves.length && !(COL.nom in S.eleves[0])) pb = (S.colonnesSource || []).length > 20 && (S.colonnesSource || []).filter(c => c.etat === 'trouvée').length < 5
        ? `Le formulaire de la ${libDemarche()} n’est pas encore relié au widget : Administration › Formulaire propose les correspondances d’après le texte des questions ; vérifie-les puis enregistre.`
        : `Colonnes introuvables : la source du widget doit être la table ${tableDS()} (ou vérifie Administration › Formulaire).`;
      if (!S.source.length) pb = `Le widget ne reçoit aucun dossier : vérifie que sa table source est ${tableDS()} et que cette table est remplie (Administration › Synchronisation).`;
      if (S.premiersPas) pb = pb && /corrections/.test(pb) ? pb : '';   // l'écran des premiers pas explique ce qui manque
      if (pb) erreur(pb);
      prechargerChapitres();
      demarrerNotes();
      return;
    }
    if (!S.pret) return;   // données reçues pendant le chargement initial : le menu s'affichera avec
    // Rafraîchissement après une synchronisation, sans perturber une saisie en cours
    if (S.page === 'tableau' && document.activeElement && document.activeElement.closest('#tab-corps')) return;
    if (S.page === 'fregata' && S.saisie) return;
    const actif = document.activeElement;
    if (actif && actif.closest && actif.closest('#vue') && /^(INPUT|TEXTAREA|SELECT)$/.test(actif.tagName) && !['checkbox', 'radio', 'button'].includes(actif.type)) return;
    if (S.page !== 'editeur') rendre();
  });
  grist.onRecord(r => { if (r && r.id !== S.selection) choisir(r.id, false); });
}

// La page (index.html) charge l'API de Grist avant ce script. Si elle n'est pas arrivée (chargement interrompu), une seconde demande est faite ici,
// à la seule adresse que la Content-Security-Policy autorise.
if (window.grist) demarrer();
else {
  const s = document.createElement('script');
  s.src = 'https://docs.getgrist.com/grist-plugin-api.js';
  s.onload = demarrer;
  document.head.appendChild(s);
}
