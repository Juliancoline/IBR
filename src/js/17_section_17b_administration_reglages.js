// =====================================================================
// 17 bis. Administration : onglets de réglage (liste de mise en place, année, classes et alternance, régimes, synchronisation, données et RGPD)
// P118 : sortis du module 20. La page Administration (vueAdmin) et ses onglets Installation, Utilisateurs, Profils et droits, Règles Grist sont
// au module 17 ; l'onglet Formulaire au module 28. Les référentiels lus par tout le widget (appliquerClasses, appliquerRegimes, chargerAnnee),
// l'état de la synchronisation, les durées de conservation et la sauvegarde restent au module 20.
// =====================================================================
// P133 (alpha 0.73.13) : ouvre un chapitre de l'aide (marche à suivre pour OTP : chapitre « Mise en place », questions mep09 à mep13)
function ouvrirAideChapitre(cle) { S.aideService = cle; S.aideRecherche = ''; S.aideBrouillon = null; S.aideQBrouillon = null; aller('aide'); }
// ----- Liste de mise en place (onglet de l'administration, appelé « Premiers pas » avant P21) : paramétrer le widget pour un établissement -----
// Liste des étapes, chacune avec son état constaté (fait / à faire) et le lien vers l'endroit où la régler.
async function etapesDemarrage() {
  const tables = await listerTables().catch(() => []);
  await chargerUneFois(chargerPension).catch(() => {});
  const v = await verifierRegles().catch(() => ({ lisible: false }));
  const cols = S.colonnesSource || [], manquantes = cols.filter(c => ['manquante', 'ambiguë'].includes(c.etat));
  const recu = (S.source || []).length, bonnesCols = recu && sourceDemarche();
  // P133 (alpha 0.73.13) : même contrôle que l'étape « Installer OTP » des premiers pas (etatOTP, module 29) : dossiers déjà reçus, sans autre
  // lecture ; sinon la table des dossiers de la démarche (liste des tables déjà lue ci-dessus, gardée 10 secondes)
  const otp = await etatOTP().catch(() => ({ table: tableDS(), n: 0, existe: false }));
  return [
    { cle: 'otp', titre: 'Installer OTP', ok: otp.n > 0,
      detail: otp.n > 0 ? `${pl(otp.n, 'dossier')} dans la table ${otp.table} : OTP copie les dossiers de la démarche dans le document.`
        : otp.existe ? `La table ${otp.table} existe, mais elle ne contient encore aucun dossier : lance la première synchronisation dans OTP.`
          : `La table ${otp.table} n’existe pas encore : OTP, qui copie les dossiers de la démarche dans le document, n’est pas installé ou n’a pas encore synchronisé.`,
      aller: ['aide', 'miseenplace'], bouton: 'Voir la marche à suivre' },
    { cle: 'source', titre: 'Brancher le widget sur les dossiers', ok: !!bonnesCols,
      detail: bonnesCols ? `${recu} dossiers reçus de la table ${tableDS()}.` : recu ? `Le widget reçoit ${recu} lignes qui ne ressemblent pas aux réponses d’une démarche : sa table source n’est pas la bonne.`
        : 'Le widget ne reçoit aucun dossier.',
      aide: `Clique sur le widget, ouvre le panneau de droite, onglet « Données source » (ou « Données de la vue ») : choisis la table <strong>${esc(tableDS())}</strong>. Règle aussi « Niveau d’accès » sur « Accès complet au document ».` },
    { cle: 'installation', titre: 'Créer les tables du widget', ok: tables.includes(T_USR) && tables.includes(T_DRT) && tables.includes(T_CNX) && !(S.domainesAbsents || []).length,
      detail: (S.domainesAbsents || []).length ? `Droits nouveaux sans colonne (${libellesDomaines(S.domainesAbsents)}) : « Compléter l’installation » avant de saisir les règles.` : 'Tables des utilisateurs, profils, paramètres, corrections… (compte propriétaire du document).', aller: ['admin', 'installation'] },
    { cle: 'etablissement', titre: 'Renseigner l’établissement', ok: !!ETAB.nom,
      detail: ETAB.nom ? `${ETAB.nom}${ETAB.ville ? `, ${ETAB.ville}` : ''}.` : 'Nom, ville et adresse : ils figurent sur l’accueil, les PDF et les courriers.', formulaire: true },
    { cle: 'annee', titre: 'Régler l’année scolaire et relier le formulaire de la démarche', ok: !!S.anneeLigne && !manquantes.length,
      detail: manquantes.length ? `${manquantes.length} information${manquantes.length > 1 ? 's' : ''} du widget sans question du formulaire (${manquantes.slice(0, 4).map(c => c.libelle).join(', ')}${manquantes.length > 4 ? '…' : ''}) : onglet Formulaire, « Proposer automatiquement ».` : `Rentrée le ${DATE_RENTREE}, démarche n°${NUM_DEMARCHE}, formulaire relié.`, aller: ['admin', manquantes.length ? 'formulaire' : 'annee'] },
    { cle: 'classes', titre: 'Valider les classes', ok: !!S.classesLigne && !nouvellesClasses().length,
      detail: `${(S.classes || []).length} classe${(S.classes || []).length > 1 ? 's' : ''} trouvée${(S.classes || []).length > 1 ? 's' : ''}${nouvellesClasses().length ? `, ${nouvellesClasses().length} à valider` : ''} : libellé court, couleur, post-bac, ordre.`, aller: ['admin', 'classes'] },
    { cle: 'regimes', titre: 'Valider les régimes', ok: !!S.regimesLigne && !nouveauxRegimes().length,
      detail: `${(S.regimes || []).length} régime${(S.regimes || []).length > 1 ? 's' : ''} trouvé${(S.regimes || []).length > 1 ? 's' : ''}${nouveauxRegimes().length ? `, ${nouveauxRegimes().length} à valider` : ''} : libellé court et catégorie (internat, repas, facturation).`, aller: ['admin', 'regimes'] },
    { cle: 'tarifs', titre: 'Saisir le calendrier et les tarifs', ok: !!S.tarifsLigne,
      detail: 'Trimestres, vacances scolaires, tarifs par régime, semaines de stage et photocopies par classe (à faire même sans pension, pour le calendrier).', aller: ['tarifs'] },
    { cle: 'utilisateurs', titre: 'Déclarer les utilisateurs et leurs profils', ok: (S.utilisateurs || []).length > 1,
      detail: `${(S.utilisateurs || []).length} utilisateur${(S.utilisateurs || []).length > 1 ? 's' : ''} déclaré${(S.utilisateurs || []).length > 1 ? 's' : ''}. Chacun voit les chapitres de son profil. N’invite tes collègues sur le document qu’une fois l’étape suivante au vert : avant, Grist leur ouvre toutes les données.`, aller: ['admin', 'utilisateurs'] },
    { cle: 'regles', titre: 'Protéger les données dans les règles Grist', ok: !!(v.lisible && v.ecarts === 0),
      detail: v.lisible ? (v.ecarts ? `${v.ecarts} écart${v.ecarts > 1 ? 's' : ''} avec les règles attendues${v.aucune ? ' : aucune règle n’est encore posée' : ''}${(v.speciaux || []).some(x => x.bloquant) ? ', dont un bloquant (règles avancées)' : ''}.` : 'Toutes les règles installées correspondent.') : 'Vérification réservée au propriétaire du document.', aller: ['admin', 'regles'] },
    { cle: 'modeles', titre: 'Personnaliser les documents (logos, pied de page)', ok: !!(S.modeles && S.modeles.has('_commun')), facultatif: true,
      detail: 'Logos et pied de page des PDF et des courriers ; textes des lettres du conseil de discipline.', aller: ['modeles'] },
  ];
}
// Réglages propres à chaque service : rien ne permet de constater qu'ils sont faits, ce ne sont donc pas des étapes à cocher (P21)
// (P63 : la messagerie se règle en haut de la page Modifications, même avec un journal vide ; P74 : le chapitre d'aide de l'établissement, dans la page d'aide)
const REGLAGES_SERVICES = [['discipline', 'Conseil de discipline'], ['plans', 'Plans d’internat'], ['modifs', 'Messagerie (page Modifications › « Réglages de la messagerie »)'], ['aide', 'Aide « Notre établissement »']];
// Formulaire de l'établissement, partagé par la liste de mise en place (Administration) et par l'écran des premiers pas (P21) :
// mêmes champs, même lecture, même enregistrement. « titre » : avec le titre de l'accueil (liste de mise en place seulement).
function formulaireEtabHTML({ titre = false } = {}) {
  return `<div class="grille" style="grid-template-columns:2fr 1fr">
      <label class="champ"><div class="lbl">Nom de l’établissement</div><input type="text" id="pp-nom" value="${esc(ETAB.nom || '')}" placeholder="ex. Lycée agricole de …" style="width:100%"></label>
      <label class="champ"><div class="lbl">Ville</div><input type="text" id="pp-ville" value="${esc(ETAB.ville || '')}" style="width:100%"></label></div>
    <label class="champ" style="display:block;margin-top:8px"><div class="lbl">Adresse (une ligne par ligne)</div><textarea id="pp-adresse" rows="3" style="width:100%">${esc(ETAB.adresse || '')}</textarea></label>
    ${titre ? `<label class="champ" style="display:block;margin-top:8px"><div class="lbl">Titre de l’accueil (facultatif, sinon le nom)</div><input type="text" id="pp-titre" value="${esc(ETAB.titre || '')}" placeholder="ex. EPLEFPA de …" style="width:100%"></label>` : ''}`;
}
// Rend ce qui est saisi, ou null (avec le message) si le nom manque
function lireFormulaireEtab() {
  const nom = $('#pp-nom').value.trim(); if (!nom) { erreur('Indique le nom de l’établissement.'); return null; }
  const maj = { nom, ville: $('#pp-ville').value.trim(), adresse: $('#pp-adresse').value.trim() };
  const t = $('input#pp-titre'); if (t) maj.titre = t.value.trim();   // l'écran des premiers pas a un titre de section du même nom : seul le champ compte
  return maj;
}
// Enregistre la fiche établissement ; rend false (avec le message) si Grist refuse
async function ecrireEtab(maj) {
  ETAB = { ...ETAB, ...maj }; delete ETAB.modele;   // « modele » : réglage de la v50.8, abandonné
  try { await paramEcrire('etablissement', JSON.stringify(ETAB), S.etabLigne); const l = await paramLire('etablissement'); S.etabLigne = l.ligne; S.etabSauve = { ...ETAB }; }
  catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); return false; }
  return true;
}
async function ongletDemarrage() {
  await chargerUneFois(chargerModeles).catch(() => {});
  const E = await etapesDemarrage(), obligatoires = E.filter(e => !e.facultatif), faits = obligatoires.filter(e => e.ok).length;
  return `<p class="intro">Ces étapes rendent le widget utilisable par n’importe quel établissement qui synchronise une démarche d’inscription. Chaque étape se coche d’elle-même une fois réglée.</p>
    <div class="progression" aria-label="Avancement"><div style="width:${Math.round(100 * faits / obligatoires.length)}%"></div></div>
    <p class="note" style="margin-top:4px"><strong>${faits} étape${faits > 1 ? 's' : ''} sur ${obligatoires.length}</strong>${faits === obligatoires.length ? ' : le widget est prêt.' : '.'}</p>
    <ol class="premiers-pas">${E.map((e, i) => `<li class="${e.ok ? 'fait' : ''}"><div class="pp-tete"><span class="pp-etat" aria-label="${e.ok ? 'fait' : 'à faire'}">${e.ok ? '✓' : i + 1}</span>
        <strong>${esc(e.titre)}</strong>${e.facultatif ? ' <span class="mini">facultatif</span>' : ''}<span style="flex:1"></span>
        ${e.aller ? `<button class="bouton ${e.ok ? 'second' : ''} petit" data-pp-aller="${esc(e.aller.join('|'))}">${esc(e.bouton || (e.ok ? 'Revoir' : 'Régler'))}</button>` : ''}</div>
      <p class="note" style="margin:4px 0 0 38px">${esc(e.detail)}</p>
      ${e.aide && !e.ok ? `<p class="motifs-cas" style="margin:6px 0 0 38px">${e.aide}</p>` : ''}
      ${e.liens ? `<p style="margin:6px 0 0 38px">${e.liens.filter(([p]) => peutVoir(p)).map(([p, l]) => `<a href="#" data-pp-page="${p}">${esc(l)}</a>`).join(' · ')}</p>` : ''}
      ${e.formulaire ? `<div class="pp-form">${formulaireEtabHTML({ titre: true })}
        <div class="actions" style="margin-top:8px"><button class="bouton" id="pp-etab">Enregistrer l’établissement</button></div></div>` : ''}</li>`).join('')}</ol>
    ${(() => { const L = REGLAGES_SERVICES.filter(([pg]) => peutVoir(pg));
      return L.length ? `<p class="note" style="margin-top:12px">Ensuite, selon tes besoins, les réglages propres à chaque service (courriers du conseil de discipline, plans d’internat, messagerie pour les courriels, consignes propres à l’établissement dans l’aide) : ${L.map(([pg, l]) => `<a href="#" data-pp-page="${pg}">${esc(l)}</a>`).join(' · ')}.</p>` : ''; })()}
    <div class="actions" style="margin-top:14px">${ETAB.termine ? '<span class="note" style="margin:0">Le rappel de mise en place est masqué sur l’accueil.</span>' : ''}
      ${!peutModifier('Administration') ? '' : ETAB.termine ? '<button class="bouton second" id="pp-rappel">Afficher de nouveau le rappel</button>'
      : '<button class="bouton second" id="pp-terminer">J’ai terminé : masquer le rappel sur l’accueil</button>'}</div>`;   // P2 : ces deux boutons enregistrent, ils ne s'affichent que pour qui peut modifier l'administration
}
async function enregistrerEtab(maj, msg) {
  if (!(await ecrireEtab(maj))) return;
  recalculer(); await chargerPension().catch(() => {}); etat(msg); vueAdmin();
}
function brancherDemarrage() {
  $('#vue').querySelectorAll('[data-pp-aller]').forEach(b => b.addEventListener('click', () => {
    const [page, onglet] = b.dataset.ppAller.split('|'); if (page === 'admin') { S.adminOnglet = onglet; S.classesBrouillon = null; vueAdmin(); } else if (page === 'aide') ouvrirAideChapitre(onglet); else aller(page); }));
  $('#vue').querySelectorAll('[data-pp-page]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); if (a.dataset.ppPage === 'aide') { S.aideService = 'etablissement'; S.aideRecherche = ''; } aller(a.dataset.ppPage); }));
  if ($('#pp-etab')) $('#pp-etab').addEventListener('click', () => { const maj = lireFormulaireEtab(); if (maj) enregistrerEtab(maj, 'Établissement enregistré'); });
  if ($('#pp-terminer')) $('#pp-terminer').addEventListener('click', () => enregistrerEtab({ termine: true }, 'Rappel masqué : la liste de mise en place reste dans Administration'));
  if ($('#pp-rappel')) $('#pp-rappel').addEventListener('click', () => enregistrerEtab({ termine: false }, 'Rappel affiché sur l’accueil'));
}

// ----- Apprentissage (alpha 0.63) : calendrier d'alternance d'une classe, semaine par semaine -----
const frJ = d => `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`;
function joursEntreprise(c) {
  const J = new Set();
  (c.entreprise || []).forEach(p => { const a = dmy(p.du), b = dmy(p.au); if (!a || !b || b < a) return;
    for (let d = new Date(a); d <= b; d = new Date(d.getTime() + 864e5)) { const j = d.getUTCDay(); if (j && j < 6) J.add(isoJ(d)); } });
  return J;
}
// Jours ouvrés regroupés en périodes (un week-end ne coupe pas une période)
function periodesDeJours(J) {
  const out = []; let cur = null;
  [...J].sort().forEach(iso => { const d = new Date(`${iso}T00:00:00Z`);
    if (cur) { let n = new Date(cur.fin.getTime() + 864e5); while (n.getUTCDay() === 0 || n.getUTCDay() === 6) n = new Date(n.getTime() + 864e5); if (isoJ(n) === iso) { cur.fin = d; return; } }
    cur = { debut: d, fin: d }; out.push(cur); });
  return out.map(p => ({ du: frJ(p.debut), au: frJ(p.fin) }));
}
// Semaines de l'année (du premier au dernier trimestre) : au lycée, en entreprise, en vacances, en partie en entreprise, hors trimestre
function semainesAlternance(c, T) {
  const tri = (T && T.trimestres || []).map(t => [dmy(t.debut), dmy(t.fin)]).filter(([a, b]) => a && b), dans = d => tri.some(([a, b]) => d >= a && d <= b);
  if (!tri.length) return [];
  const vac = c.vacances === false ? [] : (T.vacances || []).map(v => [dmy(v.du), dmy(v.au)]).filter(([a, b]) => a && b), J = joursEntreprise(c);
  const debut = tri[0][0], fin = tri[tri.length - 1][1], L = [];
  for (let l = new Date(debut.getTime() - ((debut.getUTCDay() + 6) % 7) * 864e5); l <= fin; l = new Date(l.getTime() + 7 * 864e5)) {
    const jours = [0, 1, 2, 3, 4].map(k => new Date(l.getTime() + k * 864e5)).filter(dans);
    const et = jours.map(d => J.has(isoJ(d)) ? 'E' : vac.some(([a, b]) => d >= a && d <= b) ? 'V' : 'L');
    const etat = !jours.length ? 'hors' : et.every(x => x === 'E') ? 'entreprise' : et.every(x => x === 'V') ? 'vacances' : et.includes('E') ? 'mixte' : et.includes('L') ? 'lycee' : 'vacances';
    L.push({ lundi: l, jours, etat });
  }
  return L;
}
function editeurAlternance(c, i, T) {
  const W = semainesAlternance(c, T), tri = (T && T.trimestres) || [];
  if (!W.length) return '<p class="note">Saisis d’abord le calendrier des trimestres dans Intendance › Tarifs : la frise de l’alternance s’appuie dessus.</p>';
  const LIB = { lycee: 'au lycée', entreprise: 'en entreprise', vacances: 'vacances scolaires', mixte: 'en partie en entreprise', hors: 'hors trimestre' };
  const mois = []; W.forEach((w, k) => { const m = w.lundi.toLocaleDateString('fr-FR', { month: 'short', timeZone: 'UTC' }); if (!mois.length || mois[mois.length - 1][0] !== m) mois.push([m, 1]); else mois[mois.length - 1][1]++; });
  const parTri = tri.map(t => { const a = dmy(t.debut), b = dmy(t.fin), sem = W.filter(w => w.jours.some(d => d >= a && d <= b));
    return `${esc(t.nom)} : <strong>${sem.filter(w => ['lycee', 'mixte'].includes(w.etat)).length}</strong> sem. au lycée, ${sem.filter(w => w.etat === 'entreprise').length} en entreprise`; }).join(' · ');
  return `<div class="alternance" style="--c:${esc(c.couleur || '#5d6b64')}">
    <div class="alternance-tete"><strong>Calendrier d’alternance · ${esc(c.court || c.nom)}</strong><span class="note" style="margin:0">${parTri}</span></div>
    <p class="note" style="margin:4px 0 8px">Clique sur une semaine pour la passer en entreprise (ou la rendre au lycée). La pension de la classe se calcule sur les semaines au lycée.</p>
    <div class="frise" role="group" aria-label="Semaines de l’année">
      <div class="frise-mois" style="grid-template-columns:${mois.map(([, n]) => `${n}fr`).join(' ')}">${mois.map(([m]) => `<span>${esc(m)}</span>`).join('')}</div>
      <div class="frise-semaines" style="grid-template-columns:repeat(${W.length}, 1fr)">${W.map(w => `<button type="button" class="sem sem-${w.etat}" data-alt="${i}|${isoJ(w.lundi)}" ${w.etat === 'hors' ? 'disabled' : ''}
        title="Semaine du ${frJ(w.lundi)} : ${LIB[w.etat]}" aria-label="Semaine du ${frJ(w.lundi)} : ${LIB[w.etat]}">${w.lundi.getUTCDate()}</button>`).join('')}</div>
      <div class="frise-legende">${[['lycee', 'Au lycée'], ['entreprise', 'En entreprise'], ['mixte', 'En partie en entreprise'], ['vacances', c.vacances === false ? 'Vacances (non retirées)' : 'Vacances scolaires']].map(([k, l]) => `<span><i class="sem-${k}"></i>${esc(l)}</span>`).join('')}</div></div>
    <details class="alternance-periodes" ${S.altOuvert === i ? 'open' : ''} data-alt-details="${i}"><summary>Périodes en entreprise (${(c.entreprise || []).length}) : saisie au jour près</summary>
      <table class="travail sans-tri"><thead><tr><th>Du</th><th>Au</th><th></th></tr></thead><tbody>${(c.entreprise || []).map((p, k) => `<tr>
        <td><input type="text" data-ent="${i}|${k}|du" value="${esc(p.du || '')}" placeholder="jj/mm/aaaa" style="width:120px"></td><td><input type="text" data-ent="${i}|${k}|au" value="${esc(p.au || '')}" placeholder="jj/mm/aaaa" style="width:120px"></td>
        <td><button class="retirer" data-ent-suppr="${i}|${k}" title="Retirer cette période">✕</button></td></tr>`).join('') || '<tr><td colspan="3" class="vide">Aucune période en entreprise.</td></tr>'}</tbody></table>
      <button class="bouton second petit" data-ent-ajouter="${i}" style="margin-top:6px">Ajouter une période</button></details></div>`;
}
async function ongletClasses() {
  await chargerUneFois(chargerPension).catch(() => {});
  const L = S.classes || [], absentes = L.filter(c => !c.eleves && !c.nouvelle), T = S.tarifs || { classes: {} };
  const brouillon = S.classesBrouillon || (S.classesBrouillon = L.map(c => ({ ...c, entreprise: (c.entreprise || []).map(p => ({ ...p })) })));
  const ligne = (c, i) => `<tr class="${c.nouvelle ? 'ligne-nouvelle' : ''}${c.apprentissage ? ' ligne-app' : ''}">
    <td style="white-space:nowrap"><button class="lien-bouton" data-cl-monter="${i}" ${i ? '' : 'disabled'} title="Monter">↑</button><button class="lien-bouton" data-cl-descendre="${i}" ${i < brouillon.length - 1 ? '' : 'disabled'} title="Descendre">↓</button></td>
    <td class="s cl-nom"><strong>${esc(c.nom)}</strong>${c.nouvelle ? ' <span class="badge-nouveau">nouvelle</span>' : ''}</td>
    <td><input type="text" data-cl-court="${i}" value="${esc(c.court || '')}" style="width:132px"></td>
    <td><span class="couleur-classe"><input type="color" data-cl-couleur="${i}" value="${esc(c.couleur || '#5d6b64')}" aria-label="Couleur"><span class="classe-pastille" style="--c:${esc(c.couleur || '#5d6b64')}">${esc(c.court || c.nom)}</span></span></td>
    <td style="text-align:center"><input type="checkbox" data-cl-postbac="${i}" ${c.postbac ? 'checked' : ''} aria-label="Post-bac"></td>
    <td style="text-align:center"><input type="checkbox" data-cl-app="${i}" ${c.apprentissage ? 'checked' : ''} aria-label="Classe en apprentissage"></td>
    <td><input type="text" data-cl-examen="${i}" value="${esc(c.examen || '')}" list="cl-examens" placeholder="aucun" style="width:150px" aria-label="Examen préparé par la classe" title="Examen préparé cette année (vide : pas d’examen). Les classes d’examen apparaissent dans Secrétariat › Inscription aux examens."></td>
    <td style="text-align:center"><input type="checkbox" data-cl-vac="${i}" ${c.vacances !== false ? 'checked' : ''} aria-label="Vacances scolaires prises en compte"></td>
    <td><input type="text" data-cl-divisions="${i}" value="${esc((c.divisions || []).join(', '))}" placeholder="ex. 2NDE A" style="width:104px" title="Codes « division » de l’export FREGATA pour cette classe, séparés par des virgules"></td>
    <td class="s" style="text-align:right">${c.eleves || '–'}</td>
    <td class="s">${T.classes[c.nom] ? '✓' : '<span style="color:var(--rouge)">à compléter</span>'}</td>
    <td class="s">${c.nouvelle && absentes.length ? `<select data-cl-reprise="${i}"><option value="">Classe nouvelle</option>${absentes.map(a => `<option value="${esc(a.nom)}" ${c.reprise === a.nom ? 'selected' : ''}>reprend « ${esc(a.court || a.nom)} »</option>`).join('')}</select>`
      : !c.eleves ? `<button class="retirer" data-cl-retirer="${i}" title="Retirer cette classe du référentiel">✕</button>` : ''}</td></tr>
    ${c.apprentissage ? `<tr class="ligne-alternance"><td colspan="12">${editeurAlternance(c, i, T)}</td></tr>` : ''}`;
  return `<p class="intro">Les classes viennent de la démarche synchronisée. Une classe que le widget ne connaît pas est ajoutée d’elle-même et ne bloque rien ;
      vérifie son libellé court, sa couleur et son type, puis ses réglages de pension dans Tarifs. L’ordre ci-dessous est celui des listes et du tableau des effectifs.</p>
    ${nouvellesClasses().length ? `<div class="import-zone" style="border-style:solid;background:#fff7e6;display:block;margin-bottom:12px"><strong>${nouvellesClasses().length} classe${nouvellesClasses().length > 1 ? 's' : ''} nouvelle${nouvellesClasses().length > 1 ? 's' : ''} dans la démarche :</strong> ${nouvellesClasses().map(c => esc(c.nom)).join(', ')}.
      ${absentes.length ? 'Si une classe a seulement été renommée, choisis « reprend … » : ses réglages (libellé, couleur, tarifs) seront repris.' : ''} Enregistre pour les ajouter au référentiel.</div>` : ''}
    <div class="conteneur-table plein"><table class="travail sans-tri table-classes"><thead><tr><th>Ordre</th><th class="cl-nom">Classe (démarche)</th><th>Libellé court</th><th>Couleur</th><th class="case">Post-bac</th>
      <th class="case" title="Classe en apprentissage : ses périodes en entreprise se saisissent dessous et la pension suit sa présence au lycée">Appren&shy;tissage</th><th title="Examen préparé par la classe cette année">Examen</th><th class="case" title="Décoché : les vacances scolaires ne sont pas retirées du calendrier de la classe (alternance propre)">Vacances scolaires</th>
      <th class="case">Division FREGATA</th><th class="case">Élèves</th><th>Tarifs</th><th></th></tr></thead>
    <tbody>${brouillon.map(ligne).join('')}</tbody></table></div>
    <datalist id="cl-examens">${[...new Set(['Baccalauréat', 'Baccalauréat professionnel', 'Baccalauréat technologique', 'BTS', 'BTSA', 'CAP agricole', 'BEPA', 'Diplôme national du brevet', ...brouillon.map(c => c.examen).filter(Boolean)])].map(x => `<option value="${esc(x)}">`).join('')}</datalist>
    <p class="note"><strong>Examen</strong> : l’examen que la classe passe cette année (vide : aucun). Les classes d’examen apparaissent dans Secrétariat › Inscription aux examens, avec leur date limite.
      ${peutModifier('Administration') && brouillon.some(c => !c.examen && examenPropose(c.nom)) ? '<button class="lien-bouton" id="cl-proposer-examens">Proposer les examens d’après le nom des classes</button>' : ''}</p>
    <p class="note">Post-bac : étudiants rangés au pôle BTS de l’internat, sans autorisation de sortie sans cours ni bourse du second degré. Le libellé court sert aux tableaux, PDF et pastilles :
      le changer pour une classe déjà connue sépare ses effectifs d’octobre des années précédentes. Division FREGATA : le ou les codes « division » de l’export FREGATA
      qui correspondent à la classe (séparés par des virgules) ; sans code, la classe n’est pas comparée lors du contrôle FREGATA.</p>
    <p class="note"><strong>Apprentissage</strong> : coche la case pour saisir les semaines où la classe est en entreprise ; la pension de ses élèves se calcule alors sur leurs semaines au lycée (tarif hebdomadaire × semaines), sans remise de stage.
      <strong>Vacances scolaires</strong> : décoche-la si la classe suit son propre calendrier (cours pendant les vacances) ; les vacances saisies dans Tarifs ne sont alors pas retirées de sa présence.</p>
    <div class="actions" style="margin-top:12px">${peutModifier('Administration') ? '<button class="bouton" id="cl-enregistrer">Enregistrer les classes</button><button class="bouton second" id="cl-annuler">Annuler les changements</button>' : ''}
      ${peutVoir('tarifs') ? '<a href="#" id="cl-tarifs">Régler les tarifs par classe</a>' : ''}</div>`;
}
function brancherClasses() {
  const B = S.classesBrouillon; if (!B) return;
  const re = () => vueAdmin();
  $('#vue').querySelectorAll('[data-cl-monter],[data-cl-descendre]').forEach(b => b.addEventListener('click', () => {
    const i = Number(b.dataset.clMonter ?? b.dataset.clDescendre), j = b.dataset.clMonter !== undefined ? i - 1 : i + 1; [B[i], B[j]] = [B[j], B[i]]; re(); }));
  $('#vue').querySelectorAll('[data-cl-court]').forEach(el => el.addEventListener('input', () => { B[Number(el.dataset.clCourt)].court = el.value.trim(); }));
  $('#vue').querySelectorAll('[data-cl-couleur]').forEach(el => el.addEventListener('input', () => { B[Number(el.dataset.clCouleur)].couleur = el.value; const p = el.parentElement.querySelector('.classe-pastille'); if (p) p.style.setProperty('--c', el.value); }));
  $('#vue').querySelectorAll('[data-cl-postbac]').forEach(el => el.addEventListener('change', () => { B[Number(el.dataset.clPostbac)].postbac = el.checked; }));
  $('#vue').querySelectorAll('[data-cl-examen]').forEach(el => el.addEventListener('input', () => { B[Number(el.dataset.clExamen)].examen = el.value.trim(); }));
  if ($('#cl-proposer-examens')) $('#cl-proposer-examens').addEventListener('click', () => { let n = 0; B.forEach(c => { if (!c.examen && examenPropose(c.nom)) { c.examen = examenPropose(c.nom); n++; } }); etat(`${n} examen${n > 1 ? 's' : ''} proposé${n > 1 ? 's' : ''} : vérifie, puis enregistre`); re(); });
  // Apprentissage : la case ouvre le calendrier d'alternance ; vacances scolaires prises en compte ou non
  const reV = () => { const y = $('#vue').scrollTop; re(); $('#vue').scrollTop = y; };
  $('#vue').querySelectorAll('[data-cl-app]').forEach(el => el.addEventListener('change', () => { B[Number(el.dataset.clApp)].apprentissage = el.checked; reV(); }));
  $('#vue').querySelectorAll('[data-cl-vac]').forEach(el => el.addEventListener('change', () => { B[Number(el.dataset.clVac)].vacances = el.checked; reV(); }));
  $('#vue').querySelectorAll('[data-alt]').forEach(b => b.addEventListener('click', () => {
    const [i, iso] = b.dataset.alt.split('|'), c = B[Number(i)], w = semainesAlternance(c, S.tarifs || {}).find(x => isoJ(x.lundi) === iso); if (!w) return;
    const J = joursEntreprise(c), tous = w.jours.length && w.jours.every(d => J.has(isoJ(d)));
    w.jours.forEach(d => { if (tous) J.delete(isoJ(d)); else J.add(isoJ(d)); });
    c.entreprise = periodesDeJours(J); reV(); }));
  $('#vue').querySelectorAll('[data-alt-details]').forEach(dt => dt.addEventListener('toggle', () => { if (dt.open) S.altOuvert = Number(dt.dataset.altDetails); else if (S.altOuvert === Number(dt.dataset.altDetails)) S.altOuvert = null; }));
  $('#vue').querySelectorAll('[data-ent]').forEach(el => el.addEventListener('change', () => { const [i, k, champ] = el.dataset.ent.split('|'); B[Number(i)].entreprise[Number(k)][champ] = el.value.trim(); reV(); }));
  $('#vue').querySelectorAll('[data-ent-suppr]').forEach(b => b.addEventListener('click', () => { const [i, k] = b.dataset.entSuppr.split('|'); B[Number(i)].entreprise.splice(Number(k), 1); reV(); }));
  $('#vue').querySelectorAll('[data-ent-ajouter]').forEach(b => b.addEventListener('click', () => { const c = B[Number(b.dataset.entAjouter)]; (c.entreprise ||= []).push({ du: '', au: '' }); S.altOuvert = Number(b.dataset.entAjouter); reV(); }));
  $('#vue').querySelectorAll('[data-cl-divisions]').forEach(el => el.addEventListener('input', () => { B[Number(el.dataset.clDivisions)].divisions = el.value.split(/[,;]/).map(x => x.trim().toUpperCase()).filter(Boolean); }));
  $('#vue').querySelectorAll('[data-cl-reprise]').forEach(el => el.addEventListener('change', () => {
    const c = B[Number(el.dataset.clReprise)], a = B.find(x => x.nom === el.value); c.reprise = el.value || null;
    if (a) { c.court = a.court; c.couleur = a.couleur; c.postbac = a.postbac; c.examen = a.examen || ''; c.divisions = [...(a.divisions || [])]; c.apprentissage = a.apprentissage; c.vacances = a.vacances; c.entreprise = (a.entreprise || []).map(p => ({ ...p })); } re(); }));
  $('#vue').querySelectorAll('[data-cl-retirer]').forEach(b => b.addEventListener('click', () => { B.splice(Number(b.dataset.clRetirer), 1); re(); }));
  if ($('#cl-annuler')) $('#cl-annuler').addEventListener('click', () => { S.classesBrouillon = null; re(); });
  if ($('#cl-tarifs')) $('#cl-tarifs').addEventListener('click', ev => { ev.preventDefault(); S.ongletTarifs = 'remises'; aller('tarifs'); });
  if ($('#cl-enregistrer')) $('#cl-enregistrer').addEventListener('click', async () => {
    if (B.some(c => !c.court)) return erreur('Chaque classe a besoin d’un libellé court.');
    const malDatees = B.filter(c => c.apprentissage && (c.entreprise || []).some(p => !dmy(p.du) || !dmy(p.au) || dmy(p.au) < dmy(p.du))).map(c => c.court || c.nom);
    if (malDatees.length) return erreur(`Périodes en entreprise aux dates invalides (${malDatees.join(', ')}) : format jj/mm/aaaa, et la fin après le début.`);
    const reprises = B.filter(c => c.reprise);
    const liste = B.filter(c => !reprises.some(r => r.reprise === c.nom)).map(({ nom, court, couleur, postbac, divisions, apprentissage, vacances, entreprise, examen }) => ({ nom, court, couleur, postbac, divisions: divisions || [],
      apprentissage: !!apprentissage, vacances: vacances !== false, entreprise: (entreprise || []).filter(p => p.du || p.au), examen: String(examen || '').trim() }));
    // P69 : libellés courts changés (ancien → nouveau), relevés avant l'écriture ; un ancien libellé encore porté par une classe n'est pas déplacé
    const courtAvant = c => { const src = B.find(x => x.nom === c.nom) || c, r = REF_CLASSES && REF_CLASSES.get(src.reprise || c.nom); return r && !r.nouvelle ? String(r.court || '') : ''; };
    const renoms = liste.map(c => [courtAvant(c), c.court]).filter(([avant, apres]) => avant && avant !== apres && !liste.some(c => c.court === avant));
    try {
      await paramEcrire('classes', JSON.stringify(liste), S.classesLigne);
      const noteOct = await renommerOctobre(renoms);
      // Classe renommée : ses réglages de pension (stage, photocopies, prolongation) et ses modules de facturation suivent son nouveau nom
      if (reprises.length && S.tarifs && peutModifier('Intendance')) {
        const T = JSON.parse(JSON.stringify(S.tarifs));
        reprises.forEach(c => { if (T.classes[c.reprise] && !T.classes[c.nom]) T.classes[c.nom] = T.classes[c.reprise];
          (T.modules || []).forEach(m => { if ((m.classes || []).includes(c.reprise)) m.classes = [...new Set([...m.classes, c.nom])]; }); });
        await assurerTablesPension(); const valeur = JSON.stringify(T);
        await appliquerActions([S.tarifsLigne ? ['UpdateRecord', T_PAR, S.tarifsLigne.id, { Valeur: valeur }] : ['AddRecord', T_PAR, null, { Cle: 'tarifs', Valeur: valeur }]]);
        S.brouillonTarifs = null; await chargerPension();
      }
      S.classesBrouillon = null; await chargerAnnee(); recalculer();
      etat(`Référentiel des classes enregistré${reprises.length && !peutModifier('Intendance') ? ' (tarifs à reprendre par l’intendance)' : ''}${noteOct}`); re();
    } catch (err) { erreur('Enregistrement impossible : ' + err.message); }
  });
}
// P69 : une classe dont le libellé court change emporte ses effectifs d'octobre des années passées (rangés par libellé court). Rien n'est mélangé :
// si l'ancien et le nouveau libellé ont chacun un effectif la même année, rien n'est déplacé. La clé « effectifs_octobre_classes » s'écrit avec le
// droit Statistiques en modification : sans lui, ou en cas de doute, le message renvoie au bouton « Fusionner avec une classe actuelle » de l'onglet.
// Rend la fin du message d'enregistrement ('' quand aucun effectif d'octobre n'est rangé sous un ancien libellé).
async function renommerOctobre(renoms) {
  if (!renoms.length) return '';
  const manuel = ' (effectifs d’octobre à réunir : Statistiques › Effectifs d’octobre, « Fusionner avec une classe actuelle »)';
  try {
    const { ligne, valeur } = await paramLire('effectifs_octobre_classes'); if (!valeur) return '';
    const O = nettoyerOctobre(JSON.parse(valeur)), plein = (a, c) => { const v = (O[a] || {})[c]; return !vide(v); };
    const utiles = renoms.filter(([avant]) => anneesDe(O).some(a => plein(a, avant)));
    if (!utiles.length) return '';
    if (!peutModifier('Statistiques')) return manuel;
    const faits = utiles.filter(([avant, apres]) => !fusionnerClassesOctobre(O, avant, apres).length);
    if (faits.length) { await paramEcrire('effectifs_octobre_classes', JSON.stringify(O), ligne); S.brouillonOct = null; await chargerOctobreClasses(); }
    return faits.length === utiles.length ? ' (effectifs d’octobre des années passées rangés sous le nouveau libellé)' : manuel;
  } catch (e) { return manuel; }
}
// P72 : les périodes de pension ont un nom libre ; « Trimestre » reste dit pour T1, T2, T3…
const motPeriode = t => (/^T\d+$/i.test(String((t || {}).nom || '')) ? 'Trimestre' : 'Période');

async function ongletAnnee() {
  await chargerUneFois(chargerPension).catch(() => {});
  const cols = S.colonnesSource || [], pb = cols.filter(c => ['manquante', 'ambiguë'].includes(c.etat)), auto = cols.filter(c => c.etat === 'détectée');
  const rentree = dmy(DATE_RENTREE), finAn = new Date(Date.UTC(rentree.getUTCFullYear() + 1, 7, 31));
  const verifs = [];
  ((S.tarifs || {}).trimestres || []).forEach(t => { const d = dmy(t.debut), f = dmy(t.fin);
    if (!d || !f || d < new Date(rentree - 864e5 * 31) || f > finAn) verifs.push(`${motPeriode(t)} ${t.nom} (${t.debut} – ${t.fin}) hors de l’année ${anneeScolaire()} : à mettre à jour dans Tarifs.`); });
  ((S.tarifs || {}).vacances || []).forEach(v => { const d = dmy(v.du), f = dmy(v.au);
    if (!d || !f || d < rentree || f > finAn) verifs.push(`Vacances ${v.nom || ''} (${v.du} – ${v.au}) hors de l’année ${anneeScolaire()} : à mettre à jour dans Tarifs, sinon les semaines dues des arrivées et démissions seront fausses.`); });
  ((S.tarifs || {}).trimestres || []).forEach(t => { const n = semainesCours(S.tarifs, t).length;
    if (n && n !== Number(t.semaines)) verifs.push(`${motPeriode(t)} ${t.nom} : le calendrier donne ${n} semaines de cours, ${t.semaines} sont facturées (Tarifs › Vacances scolaires).`); });
  if (nouvellesClasses().length) verifs.push(`${nouvellesClasses().length} classe(s) nouvelle(s) dans la démarche (${nouvellesClasses().map(c => c.nom).join(', ')}) : vérifie-les dans l’onglet Classes.`);
  const sy = etatSynchro();
  if (sy && sy.filtres.date_fin && new Date(sy.filtres.date_fin) < rentree) verifs.push(`La synchronisation ne retient que les dossiers déposés jusqu’au ${new Date(sy.filtres.date_fin).toLocaleDateString('fr-FR')} : à élargir dans l’outil de synchronisation.`);
  if (sy && !/^\d+$/.test(String((S.syncMeta || {}).demarche_number || ''))) verifs.push('Numéro de démarche introuvable dans « Sync_metadata » : saisis-le ci-dessous.');
  else if (sy && String(S.syncMeta.demarche_number) !== NUM_DEMARCHE) verifs.push(`La synchronisation porte sur la démarche n°${S.syncMeta.demarche_number}, le widget sur la n°${NUM_DEMARCHE}.`);
  // une démarche nouvelle a des tables nouvelles, que les règles Grist posées ne couvrent pas (alerte vue par le propriétaire, seul à lire les règles)
  const vr = S.alerteProtection && S.alerteProtection.v;
  if (vr && vr.blocs.some(x => /^Demarche_/.test(x.table) && x.etat === 'absente' && !x.nonCreee)) verifs.push(`Les tables de la ${libDemarche()} (${tableDS()}…) n’ont pas encore de règles Grist : leurs réponses, santé et IBAN compris, sont lisibles et modifiables par tous les Éditeurs. Saisis-les (onglet Règles Grist).`);
  return `<p class="intro">Ces réglages permettent de passer d’une année scolaire à la suivante sans modifier le code : date de rentrée et démarche suivie (la correspondance des colonnes est dans l’onglet Formulaire).</p>
    <fieldset><legend>Année scolaire ${esc(anneeScolaire())}</legend><div class="actions" style="flex-wrap:wrap;gap:14px">
      <label class="champ"><div class="lbl">Date de rentrée</div><input type="date" id="an-rentree" value="${rentree.toISOString().slice(0, 10)}"></label>
      <label class="champ"><div class="lbl">Numéro de la démarche</div><input type="text" id="an-demarche" value="${esc(ANNEE.demarche || '')}" placeholder="${esc(NUM_DEMARCHE ? `${NUM_DEMARCHE} (détecté)` : 'ex. 123456')}" style="width:140px"></label>
      <label class="champ"><div class="lbl">Alerte si pas de synchronisation depuis (jours)</div><input type="number" min="1" max="90" id="an-alerte" value="${esc(ANNEE.alerteJours || 7)}" style="width:80px"></label></div>
      <p class="note">Le numéro de démarche est lu automatiquement dans « Sync_metadata » ; ne le saisis que pour le forcer. Une nouvelle démarche arrive dans de nouvelles tables (<code>Demarche_&lt;numéro&gt;_…</code>) : elles ne sont protégées qu’une fois leurs règles saisies dans Grist (onglet Règles Grist).</p></fieldset>
    ${verifs.length ? `<div class="import-zone" style="border-style:solid;background:#fff7e6;display:block;margin-top:12px"><strong>À vérifier :</strong><ul style="margin:6px 0 0 18px;padding:0">${verifs.map(v => `<li>${esc(v)}</li>`).join('')}</ul></div>` : '<p class="note" style="margin-top:12px">✓ Trimestres et filtres de synchronisation cohérents avec l’année.</p>'}
    <h2 class="section">Formulaire de la démarche</h2>
    ${!cols.length ? '<p class="vide">Aucun dossier dans la source : rien à vérifier.</p>' : pb.length ? `<p class="motifs-cas">${pb.length} information${pb.length > 1 ? 's' : ''} sans colonne : ${esc(pb.map(c => c.libelle).join(', '))}.</p>`
      : `<p class="note">✓ Les informations essentielles sont reliées${auto.length ? ` ; retrouvées sous un nouveau nom : ${auto.map(c => `${esc(c.libelle)} (<code>${esc(c.reel)}</code>)`).join(', ')}` : ''}.</p>`}
    <p class="note">La correspondance entre les informations du widget et les questions du formulaire se règle dans l’onglet <button class="lien-bouton" data-adm-aller="formulaire">Formulaire</button>.</p>
    ${typeof recalculerColonnesEleve === 'function' && peutModifier('Administration') ? `<p class="note">La colonne « Élève » des tables du widget (suivi, intendance, vie scolaire…) est calculée par Grist avec les colonnes du nom, du prénom et du numéro de dossier reliées le jour de leur création. Si tu as relié ces informations à d’autres questions depuis : <button class="lien-bouton" id="an-recalc-eleve">recalculer la colonne « Élève »</button> (compte propriétaire du document).</p>` : ''}
    <div class="actions" style="margin-top:14px"><button class="bouton" id="an-enregistrer">Enregistrer les réglages de l’année</button></div>
    <h2 class="section">Passer à l’année suivante</h2>
    <ol class="etapes"><li>Fais une sauvegarde (onglet Données et RGPD).</li><li>Mets à jour la date de rentrée ci-dessus, puis vérifie la correspondance des colonnes (onglet Formulaire).</li>
      <li>Mets à jour les trimestres et les tarifs (page Tarifs).</li><li>Reporte l’effectif d’octobre de l’année écoulée (Statistiques, onglet Effectifs d’octobre).</li>
      <li>Archive le journal des modifications (page Modifications), puis purge les données des élèves partis (onglet Données et RGPD).</li></ol>`;
}
function brancherAnnee() {
  const b = $('#an-enregistrer'); if (!b) return;
  $('#vue').querySelectorAll('[data-adm-aller]').forEach(x => x.addEventListener('click', () => { S.adminOnglet = x.dataset.admAller; vueAdmin(); }));
  // P54 : les tables déjà créées gardent la formule du jour de leur création ; elle est réécrite ici, à la demande, d'après la correspondance actuelle
  if ($('#an-recalc-eleve')) $('#an-recalc-eleve').addEventListener('click', async ev => {
    if (!NUM_DEMARCHE) return erreur('Numéro de démarche inconnu : saisis-le ci-dessus avant de recalculer la colonne « Élève ».');
    if (!formuleElevePossible()) return erreur('Colonne « Élève » non recalculée : le nom ou le prénom de l’élève n’est pas relié à une question du formulaire (onglet Formulaire). Grist n’a aucune colonne où les lire.');
    const bt = ev.currentTarget; bt.disabled = true; etat('Recalcul de la colonne « Élève »…');
    let res = null; try { res = await recalculerColonnesEleve(); } catch (err) { res = null; }
    bt.disabled = false;
    if (!res || res.refus) { etat(''); return erreur('Recalcul impossible : il faut être propriétaire du document Grist.'); }
    if (res.echecs.length) erreur(`Colonne « Élève » non recalculée dans : ${res.echecs.join(', ')}.`);
    etat(res.faites.length ? `Colonne « Élève » recalculée dans ${pl(res.faites.length, 'table')}` : 'Aucune table à recalculer');
  });
  b.addEventListener('click', async () => {
    const r = $('#an-rentree').value, n = $('#an-demarche').value.trim(), j = Math.round(nombre($('#an-alerte').value)) || 7;
    if (!r) return erreur('Indique la date de rentrée.');
    if (n && !/^\d+$/.test(n)) return erreur('Le numéro de démarche ne contient que des chiffres.');
    const [a, m, d] = r.split('-'), avant = NUM_DEMARCHE;
    ANNEE = { ...ANNEE, rentree: `${d}/${m}/${a}`, demarche: n, alerteJours: Math.min(90, Math.max(1, j)) };
    try { await paramEcrire('annee', JSON.stringify(ANNEE), S.anneeLigne); S.anneeLigne = (await paramLire('annee')).ligne; }
    catch (err) { return erreur('Enregistrement impossible : ' + err.message); }
    appliquerAnnee(); recalculer(); etat('Réglages de l’année enregistrés');
    // nouvelle démarche : ses tables n'ont aucune règle Grist tant qu'on ne les a pas saisies ; on ouvre l'onglet qui les donne
    if (avant && NUM_DEMARCHE !== avant) { S.adminOnglet = 'regles'; await vueAdmin(); return erreur(`Démarche changée (n°${avant} → n°${NUM_DEMARCHE}) : les règles Grist posées visent encore les tables « Demarche_${avant}_… ». Tant que les règles de « ${tableDS()} » et des autres tables de la démarche ne sont pas saisies (blocs ci-dessous), leurs réponses, santé et IBAN compris, sont lisibles et modifiables par tous les Éditeurs.${S.alerteProtection && S.alerteProtection.proprio ? '' : ' Seul le propriétaire du document peut les saisir : préviens-le.'}`); }
    vueAdmin();
  });
}
// ----- Onglet « Régimes » (référentiel : appliquerRegimes, module 20) -----
async function ongletRegimes() {
  await chargerUneFois(chargerPension).catch(() => {});
  const T = S.tarifs || { regimes: {} }, B = S.regimesBrouillon || (S.regimesBrouillon = (S.regimes || []).map(r => ({ ...r })));
  const ligne = (r, i) => `<tr class="${r.nouveau ? 'ligne-nouvelle' : ''}">
    <td style="white-space:nowrap"><button class="lien-bouton" data-rg-monter="${i}" ${i ? '' : 'disabled'} title="Monter">↑</button><button class="lien-bouton" data-rg-descendre="${i}" ${i < B.length - 1 ? '' : 'disabled'} title="Descendre">↓</button></td>
    <td class="s"><strong>${esc(r.nom)}</strong>${r.nouveau ? ' <span class="badge-nouveau">nouveau</span>' : ''}</td>
    <td><input type="text" data-rg-court="${i}" value="${esc(r.court || '')}" style="width:80px"></td>
    <td><select data-rg-cat="${i}">${CATEGORIES_REGIME.map(([k, l]) => `<option value="${k}" ${r.categorie === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></td>
    <td class="s" style="text-align:right">${r.eleves || '–'}</td>
    <td class="s">${!regimeFacture(r.categorie) ? '<span class="note">pas de pension</span>' : T.regimes[r.nom] ? '✓' : '<span style="color:var(--rouge)">à compléter</span>'}</td>
    <td class="s">${!r.eleves ? `<button class="retirer" data-rg-retirer="${i}" title="Retirer ce régime du référentiel">✕</button>` : ''}</td></tr>`;
  return `<p class="intro">Les régimes viennent de la démarche synchronisée. Un régime que le widget ne connaît pas est ajouté de lui-même et ne bloque rien ;
      choisis sa catégorie (elle décide de l’internat, des repas et de la facturation), puis son tarif et sa remise de stage dans Tarifs.</p>
    ${nouveauxRegimes().length ? `<div class="import-zone" style="border-style:solid;background:#fff7e6;display:block;margin-bottom:12px"><strong>${nouveauxRegimes().length} régime${nouveauxRegimes().length > 1 ? 's' : ''} nouveau${nouveauxRegimes().length > 1 ? 'x' : ''}</strong> dans la démarche : vérifie la catégorie devinée puis enregistre.</div>` : ''}
    <div class="conteneur-table plein"><table class="travail sans-tri"><thead><tr><th>Ordre</th><th>Régime (démarche)</th><th>Libellé court</th><th>Catégorie</th><th>Élèves</th><th>Tarifs</th><th></th></tr></thead>
    <tbody>${B.map(ligne).join('')}</tbody></table></div>
    <p class="note">Catégories : <strong>interne</strong> (chambre, plans d’internat, étude du soir, week-ends), <strong>interne-externé</strong> (repas sans nuit, compté avec les internes dans les cahiers),
      <strong>demi-pension</strong>, <strong>externe</strong> et <strong>maître au pair</strong> (pas de pension : seulement les photocopies), <strong>autre</strong> (facturé selon son tarif).
      Plusieurs régimes peuvent partager une catégorie (par exemple « Demi-pensionnaire 4 jours » et « Demi-pensionnaire 5 jours ») : chacun a son tarif.</p>
    <div class="actions" style="margin-top:12px">${peutModifier('Administration') ? '<button class="bouton" id="rg-enregistrer">Enregistrer les régimes</button><button class="bouton second" id="rg-annuler">Annuler les changements</button>' : ''}
      ${peutVoir('tarifs') ? '<a href="#" id="rg-tarifs">Régler les tarifs par régime</a>' : ''}</div>`;
}
function brancherRegimes() {
  const B = S.regimesBrouillon; if (!B) return;
  const re = () => vueAdmin();
  $('#vue').querySelectorAll('[data-rg-monter],[data-rg-descendre]').forEach(b => b.addEventListener('click', () => {
    const i = Number(b.dataset.rgMonter ?? b.dataset.rgDescendre), j = b.dataset.rgMonter !== undefined ? i - 1 : i + 1; [B[i], B[j]] = [B[j], B[i]]; re(); }));
  $('#vue').querySelectorAll('[data-rg-court]').forEach(el => el.addEventListener('input', () => { B[Number(el.dataset.rgCourt)].court = el.value.trim(); }));
  $('#vue').querySelectorAll('[data-rg-cat]').forEach(el => el.addEventListener('change', () => { B[Number(el.dataset.rgCat)].categorie = el.value; }));
  $('#vue').querySelectorAll('[data-rg-retirer]').forEach(b => b.addEventListener('click', () => { B.splice(Number(b.dataset.rgRetirer), 1); re(); }));
  if ($('#rg-annuler')) $('#rg-annuler').addEventListener('click', () => { S.regimesBrouillon = null; re(); });
  if ($('#rg-tarifs')) $('#rg-tarifs').addEventListener('click', ev => { ev.preventDefault(); S.ongletTarifs = 'tarifs'; aller('tarifs'); });
  if ($('#rg-enregistrer')) $('#rg-enregistrer').addEventListener('click', async () => {
    if (B.some(r => !r.court)) return erreur('Chaque régime a besoin d’un libellé court.');
    try {
      await paramEcrire('regimes', JSON.stringify(B.map(({ nom, court, categorie }) => ({ nom, court, categorie }))), S.regimesLigne);
      S.regimesBrouillon = null; await chargerAnnee(); recalculer(); etat('Référentiel des régimes enregistré'); re();
    } catch (err) { erreur('Enregistrement impossible : ' + err.message); }
  });
}

// ----- Onglet « Synchronisation » (état : etatSynchro, module 20) -----
// P133 (alpha 0.73.13) : le rappel d'OTP mène à la marche à suivre (aide, chapitre « Mise en place »)
function brancherSynchro() { $('#vue').querySelectorAll('[data-aide-chapitre]').forEach(b => b.addEventListener('click', () => ouvrirAideChapitre(b.dataset.aideChapitre))); }
async function ongletSynchro() {
  const sy = etatSynchro(), m = S.syncMeta || {};
  let dossiers = null; try { dossiers = enLignes(await grist.docApi.fetchTable(tableDS('dossiers'))); } catch (e) { /* table absente ou non lisible */ }
  const dansChamps = new Set((S.source || []).map(r => String(r[COL_DEFAUT.dossier] ?? r[COL.dossier])));
  // P55 : quand les filtres de la synchronisation ne donnent pas les statuts retenus, ils sont dits « inconnus » (plus de « accepté » supposé) :
  // tous les dossiers de la liste sont alors comparés aux réponses reçues, et le texte prévient que certains sont peut-être écartés exprès
  const statutsConnus = !!(sy && Array.isArray(sy.filtres.statuts) && sy.filtres.statuts.length), statuts = statutsConnus ? sy.filtres.statuts.map(String) : [];
  const retenus = (dossiers || []).filter(d => !statutsConnus || statuts.includes(d.state));
  const nonImportes = retenus.filter(d => !dansChamps.has(String(d.dossier_number)));
  const modifies = sy && sy.le ? retenus.filter(d => { const x = new Date(d.date_derniere_modification_champs || d.date_derniere_modification || 0); return !isNaN(x) && x > sy.le; }) : [];
  const autres = compter((dossiers || []).filter(d => statutsConnus && !statuts.includes(d.state)), d => d.state || 'sans état');
  const lienDS = n => Number(n) < 0 ? '<span class="note">sans dossier</span>' : !NUM_DEMARCHE ? `n°${esc(n)}` : `<a href="${esc(ADRESSE_SERVICE)}/procedures/${esc(NUM_DEMARCHE)}/dossiers/${esc(n)}" target="_blank" rel="noopener">n°${esc(n)}</a>`;
  const dt = v => { const x = new Date(v); return v && !isNaN(x) ? x.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : ''; };
  return `<p class="intro">État de la dernière synchronisation des dossiers de la ${esc(libDemarche())} et dossiers qui méritent un coup d’œil.</p>
    ${!sy ? '<p class="motifs-cas">La table « Sync_metadata » n’est pas lisible : état inconnu.</p>' : `<div class="conteneur-table"><table class="travail"><tbody>
      <tr><td class="s">Dernière synchronisation</td><td class="s"><strong>${esc(sy.le ? sy.le.toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }) : 'inconnue')}</strong>${sy.jours !== null ? ` (il y a ${sy.jours < 1 ? 'moins d’un jour' : `${Math.floor(sy.jours)} jour${sy.jours >= 2 ? 's' : ''}`})` : ''}</td></tr>
      <tr><td class="s">Statut</td><td class="s" style="color:${sy.echec ? 'var(--rouge)' : 'var(--vert)'}"><strong>${esc(sy.statut || 'non renseigné')}</strong>${sy.duree ? ` · durée ${esc(Math.round(Number(sy.duree)))} s` : ''}</td></tr>
      <tr><td class="s">Dossiers retenus</td><td class="s">${statutsConnus ? `statut${statuts.length > 1 ? 's' : ''} ${esc(statuts.join(', '))}` : 'statuts inconnus (les filtres de la synchronisation ne les donnent pas)'}${sy.filtres.date_debut ? `, déposés du ${esc(new Date(sy.filtres.date_debut).toLocaleDateString('fr-FR'))}` : ''}${sy.filtres.date_fin ? ` au ${esc(new Date(sy.filtres.date_fin).toLocaleDateString('fr-FR'))}` : ''}</td></tr>
      <tr><td class="s">Synchronisation complète forcée</td><td class="s">${bool(m.force_full_sync) ? 'oui' : 'non'}</td></tr>
      <tr><td class="s">Dossiers lus par le widget</td><td class="s">${(S.source || []).length}${dossiers ? (statutsConnus ? ` sur ${retenus.length} dossiers retenus` : ` sur ${retenus.length} dossiers dans la liste (tous statuts)`) : ''}</td></tr></tbody></table></div>`}
    ${dossiers === null ? `<p class="note">La liste des dossiers (« ${esc(tableDS('dossiers'))} ») n’est pas lisible avec ton profil : contrôle détaillé impossible.</p>` : `
      <h2 class="section">Dossiers sans leurs réponses (${nonImportes.length})</h2>
      ${sy && !statutsConnus && nonImportes.length ? '<p class="note">Les statuts retenus par la synchronisation ne sont pas connus : cette liste peut contenir des dossiers qu’elle écarte exprès (en construction, refusés…). Regarde leur état avant de t’inquiéter.</p>' : ''}
      ${nonImportes.length && nonImportes.length === retenus.length && retenus.length > 1 ? `<p class="motifs-cas"><strong>Aucun des dossiers retenus n’arrive dans le widget : ce n’est pas un dossier qui bloque.</strong>
        ${!(S.source || []).length ? `Le widget ne reçoit aucune ligne. Vérifie que sa table source (panneau de droite du widget, « Données de la vue ») est <strong>${esc(tableDS())}</strong>, que son accès est « Accès complet au document », et que cette table est remplie dans Grist.`
          : `Le widget reçoit ${(S.source || []).length} lignes, mais aucune ne porte le numéro de ces dossiers : sa table source n’est sans doute pas ${esc(tableDS())} (autre démarche ou autre table).`}</p>` : ''}
      ${nonImportes.length ? `${nonImportes.length === retenus.length && retenus.length > 1 ? '' : `<p class="motifs-cas">Ces dossiers figurent dans la liste mais leurs réponses n’ont pas été importées. C’est le signe typique d’un dossier qui bloque la synchronisation (champ vide inattendu, adresse saisie à la main…). Ouvre-le dans ${SERVICE_INSCRIPTION} et fais corriger la famille si besoin.</p>`}
        <table class="travail"><thead><tr><th>Dossier</th><th>État</th><th>Déposé le</th><th>Modifié le</th></tr></thead><tbody>${nonImportes.map(d => `<tr><td class="s">${lienDS(d.dossier_number)}</td><td class="s">${esc(d.state)}</td><td class="s">${esc(dt(d.date_depot))}</td><td class="s">${esc(dt(d.date_derniere_modification))}</td></tr>`).join('')}</tbody></table>` : '<p class="note">✓ Tous les dossiers retenus ont leurs réponses.</p>'}
      <h2 class="section">Modifiés depuis la dernière synchronisation (${modifies.length})</h2>
      ${modifies.length ? `<p class="note">Ces dossiers ont changé dans ${SERVICE_INSCRIPTION} : les changements arriveront à la prochaine synchronisation.</p>
        <table class="travail"><thead><tr><th>Dossier</th><th>Modifié le</th></tr></thead><tbody>${modifies.slice(0, 50).map(d => `<tr><td class="s">${lienDS(d.dossier_number)}</td><td class="s">${esc(dt(d.date_derniere_modification_champs || d.date_derniere_modification))}</td></tr>`).join('')}</tbody></table>` : '<p class="note">✓ Aucun.</p>'}
      ${autres.length ? `<h2 class="section">Dossiers non retenus</h2><p class="note">${autres.map(([s, n]) => `${n} « ${esc(s)} »`).join(', ')} : ils seront synchronisés une fois acceptés.</p>` : ''}`}
    <h2 class="section">OTP, l’outil de synchronisation</h2>
    <p class="note" id="synchro-otp">OTP copie les dossiers de ${esc(SERVICE_INSCRIPTION)} dans ce document. Pour l’installer, ou pour renouveler son jeton de ${esc(SERVICE_INSCRIPTION)} quand il expire, suis la marche à suivre de l’aide. L’adresse d’OTP et ses réseaux sont à vérifier dans la documentation d’OTP. ${esc(OTP_CLES)}</p>
    <p><button type="button" class="bouton second petit" data-aide-chapitre="miseenplace">Voir la marche à suivre pour OTP</button></p>
    <h2 class="section">En cas d’échec</h2>
    <p class="note">Un message du type <code>AttributeError: 'NoneType' object has no attribute 'get'</code> signale presque toujours un dossier dont un champ structuré est vide (adresse ou commune saisie à la main, responsable incomplet, nouveau type de champ). Repère le dossier le plus récent ou listé ci-dessus, fais corriger la saisie, puis relance la synchronisation. Si l’erreur persiste, transmets le message aux personnes qui maintiennent l’outil de synchronisation.</p>`;
}

// ----- Onglet « Données et RGPD » : purges, journal des consultations, sauvegarde (durées et tables rattachées à un dossier : 20.10, module 20) -----
// Dossiers encore vivants (lot 3) : la table source ENTIÈRE (la vue reçue par onRecords peut être filtrée ou liée à une sélection), la vue reçue,
// et les élèves sans dossier (Eleves_hors_demarche). « lue » : la table source complète a bien été lue et n'est pas vide.
async function dossiersVivants(tables) {
  const vus = new Set(), cols = [...new Set([S.colDossierReel, COL.dossier, COL_DEFAUT.dossier].filter(Boolean))];
  const prendre = L => (L || []).forEach(r => cols.forEach(c => { const v = String(r[c] ?? '').trim(); if (v) vus.add(v); }));
  prendre(S.source);
  const sources = new Set([tableDS()]); let lue = false;
  try { if (typeof grist.getSelectedTableId === 'function') { const t = await grist.getSelectedTableId(); if (t) sources.add(t); } } catch (e) { /* API absente */ }
  for (const t of sources) { if (!tables.includes(t)) continue; try { const L = enLignes(await grist.docApi.fetchTable(t)); if (L.length) lue = true; prendre(L); } catch (e) { /* illisible */ } }
  let hors = S.hors || []; if (tables.includes(T_HORS)) { try { hors = enLignes(await grist.docApi.fetchTable(T_HORS)); } catch (e) { /* on garde S.hors */ } }
  hors.forEach(h => { const v = String(h.Dossier ?? '').trim(); if (v) vus.add(v); });
  return { vus, lue };
}
// Tout ce que l'onglet Données propose de purger, relu à chaque appel (affichage, puis de nouveau au clic de confirmation).
// Une ligne « partie » a un numéro de dossier Démarche Numérique (chiffres seuls : jamais « _referentiel », « _examens » ni un élève sans dossier « -n »)
// absent de tous les dossiers vivants. Refus (sans bouton) si la source complète n'est pas lue ; volume anormal : alerte en rouge et confirmation renforcée.
async function calculerPurges() {
  const tables = await listerTables().catch(() => []);
  const lire = async t => { if (!tables.includes(t)) return null; try { return enLignes(await grist.docApi.fetchTable(t)); } catch (e) { return null; } };
  const vieux = (l, champ, jours) => (l || []).filter(r => { const d = enDate(r[champ]); return d && (Date.now() - d) / 864e5 > jours; });
  // P79 : toutes les lectures partent en même temps (elles se suivaient une à une) ; chacune garde son propre résultat, lisible ou non
  const [consult, cnx, corb, jou, { vus, lue }, ...parDossier] = await Promise.all([lire(T_JACC), lire(T_CNX), lire(T_CORB), lire(T_JOU), dossiersVivants(tables), ...TABLES_PAR_DOSSIER.map(lire)]);
  const lus = Object.fromEntries(TABLES_PAR_DOSSIER.map((t, i) => [t, parDossier[i]]));
  // nom affiché de chaque dossier parti : colonne Eleve, corrections du nom et du prénom, puis journal
  const noms = new Map(), np = new Map(), cNom = [COL.nom, COL_DEFAUT.nom], cPre = [COL.prenom, COL_DEFAUT.prenom];
  (lus[T_COR] || []).forEach(r => { const d = String(r.Dossier || ''), o = np.get(d) || {}; if (cNom.includes(r.Colonne) && r.Valeur) o.n = maj(r.Valeur); if (cPre.includes(r.Colonne) && r.Valeur) o.p = r.Valeur; np.set(d, o); });
  np.forEach((o, d) => { const x = [o.n, o.p].filter(Boolean).join(' '); if (x) noms.set(d, x); });
  TABLES_PAR_DOSSIER.forEach(t => (lus[t] || []).forEach(r => { const d = String(r.Dossier || ''); if (r.Eleve && !noms.has(d)) noms.set(d, String(r.Eleve)); }));
  (jou || []).forEach(r => { const d = String(r.Dossier || ''); if (r.Eleve && !noms.has(d)) noms.set(d, String(r.Eleve)); });
  const partis = TABLES_PAR_DOSSIER.map(t => { const l = lus[t]; if (l === null) return { t, l: null };
    const p = l.filter(r => /^\d+$/.test(String(r.Dossier ?? '').trim()) && !vus.has(String(r.Dossier).trim()));
    const refus = !p.length ? '' : !lue ? `la table source des dossiers (${tableDS()}) n’a pas pu être lue en entier ou est vide : sans elle, tous les élèves paraîtraient partis` : '';
    const alerte = refus || p.length <= Math.max(PLANCHER_PURGE_PARTIS, SEUIL_PURGE_PARTIS * l.length) ? ''
      : `${p.length} lignes sur ${l.length} (plus de ${Math.round(SEUIL_PURGE_PARTIS * 100)} %) : volume inhabituel, vérifie la synchronisation avant de purger`;
    const dossiers = [...new Set(p.map(r => String(r.Dossier).trim()))];
    return { t, l: p, refus, alerte, eleves: dossiers.map(d => `${noms.get(d) || 'nom inconnu'} (dossier ${d})`) }; });
  return {
    consultations: { t: T_JACC, ids: vieux(consult, 'Le', DUREES.consultations).map(r => r.id), lib: 'Consultations de données sensibles de plus de 12 mois', lisible: consult !== null },
    connexions: { t: T_CNX, ids: vieux(cnx, 'Le', DUREES.connexions).map(r => r.id), lib: 'Connexions de plus de 6 mois', lisible: cnx !== null },
    corbeille: { t: T_CORB, ids: vieux(corb, 'Le', DUREES.corbeille).map(r => r.id), lib: `Corbeille : éléments de plus de ${DUREES.corbeille} jours`, lisible: corb !== null },
    archives: { t: T_JOU, ids: (jou || []).filter(r => r.Archive_le && (Date.now() - (enDate(r.Archive_le) || Date.now())) / 864e5 > DUREES.archives).map(r => r.id), lib: 'Journal des modifications : archives de plus de 2 ans', lisible: jou !== null },
    ...Object.fromEntries(partis.map(({ t, l, refus, alerte, eleves }) => [`partis-${t}`, { t, ids: (l || []).map(r => r.id), lib: `Élèves qui ne sont plus dans ${SERVICE_INSCRIPTION} : ${LIB_TABLE[t] || t}`, lisible: l !== null, partis: true, refus, alerte, eleves: eleves || [] }])),
    _consult: consult,
  };
}
// Encadré de confirmation d'une purge, dans la page : ce qui part, combien, et ce que Grist en garde
function confirmationPurge(p) {
  const L = p.eleves || [];
  return `<div class="import-zone" style="border-style:solid;background:#fdecea;display:block"><strong>Purger ${p.ids.length} ligne${p.ids.length > 1 ? 's' : ''} : ${esc(p.lib)}</strong>
    ${p.partis ? `<p class="note" style="margin:6px 0">${L.length} élève${L.length > 1 ? 's' : ''} concerné${L.length > 1 ? 's' : ''} : ${L.slice(0, 40).map(esc).join(' · ')}${L.length > 40 ? ` … et ${L.length - 40} autre(s)` : ''}.
      Vérifie qu’aucun n’est encore inscrit. Une sauvegarde de toutes les tables du widget est téléchargée juste avant la purge ; si elle échoue, rien n’est supprimé.</p>` : ''}
    ${p.alerte ? `<p class="note" style="margin:6px 0;color:var(--rouge)"><strong>Attention : ${esc(p.alerte)}.</strong> Pour purger quand même, tape le nombre de lignes (${p.ids.length}) :
      <input type="text" inputmode="numeric" data-purge-nombre style="width:70px" aria-label="Nombre de lignes à purger"></p>` : ''}
    <p class="note" style="margin:6px 0">Les lignes sont retirées des tables : ni corbeille du widget, ni « Annuler ». Grist en garde une trace dans l’historique du document et ses versions enregistrées, que le propriétaire peut encore consulter.</p>
    <div class="actions"><button class="bouton second petit" data-purge-renoncer>Ne pas purger</button></div></div>`;
}
// P79 : tableau du journal des consultations. Quand le filtre change, lui seul est refait, à partir des lignes lues à l'affichage de l'onglet
// (brancherDonnees) : les quatorze tables de l'onglet ne sont plus relues pour cela.
function journalConsultHTML(recents, fC) {
  const vus = recents.filter(r => !fC || r.Donnees === fC);
  return `<div class="conteneur-table plein" id="jc-liste"><table class="travail"><thead><tr><th>Date</th><th class="t">Par</th><th class="t">Élève</th><th>Données</th><th class="t">Contexte</th></tr></thead><tbody>${vus.slice(0, 200).map(r => `<tr><td class="s">${esc(dateHeure(r.Le))}</td><td class="s">${esc(r.Auteur || '')}</td><td class="s">${esc(r.Eleve || '')}</td><td class="s">${esc(r.Donnees || '')}</td><td class="s">${esc(r.Contexte || '')}</td></tr>`).join('') || '<tr><td colspan="5" class="vide">Aucune consultation notée.</td></tr>'}</tbody></table></div>
      ${vus.length > 200 ? `<p class="note" id="jc-reste">200 dernières lignes affichées sur ${vus.length} ; le CSV contient tout.</p>` : ''}`;
}
// Lignes du journal lues pour l'affichage en cours de l'onglet : brancherDonnees les prend aussitôt (elles ne vivent ensuite que le temps de cet
// affichage, avec le filtre qui s'en sert) ; rien n'est gardé ici d'un affichage à l'autre, ni après un changement de profil.
let _journalConsult = null;
async function ongletDonnees() {
  // P79 : la date de la dernière sauvegarde est lue en même temps que le reste
  const [purges, sauvLue] = await Promise.all([calculerPurges(), paramLire('sauvegarde').catch(() => null)]);
  S._purges = purges; const consult = S._purges._consult; delete S._purges._consult;
  const recents = (consult || []).sort((a, b) => (b.Le || 0) - (a.Le || 0));
  const fC = S.consultFiltre || '';
  _journalConsult = consult === null ? null : recents;
  let sauv = null; try { sauv = JSON.parse((sauvLue || {}).valeur || 'null'); } catch (e) { /* */ }
  return `<p class="intro">Sauvegarde des données du widget, traçabilité des consultations de données sensibles et durées de conservation (RGPD). Les durées proposées sont indicatives : à valider avec le délégué à la protection des données.</p>
    <h2 class="section">Sauvegarde</h2>
    <p class="note">${sauv && sauv.le ? `Dernière sauvegarde le ${esc(new Date(sauv.le).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }))}${sauv.par ? ` par ${esc(sauv.par)}` : ''}.` : 'Aucune sauvegarde enregistrée.'} La sauvegarde contient toutes les tables du widget (pas les dossiers de ${SERVICE_INSCRIPTION}, que la synchronisation sait retrouver) ; seules les tables lisibles avec ton profil y figurent.</p>
    <div class="actions"><button class="bouton" id="sv-telecharger">Télécharger une sauvegarde (.json)</button>
      <label class="bouton second" style="cursor:pointer">Restaurer depuis un fichier…<input type="file" id="sv-fichier" accept=".json,application/json" hidden></label></div>
    <div id="sv-apercu"></div>
    <h2 class="section">Conservation et purge</h2>
    <div class="conteneur-table"><table class="travail sans-tri"><thead><tr><th class="t">Données</th><th>À purger</th><th></th></tr></thead><tbody>${Object.entries(S._purges).filter(([k, p]) => p.lisible || !k.startsWith('partis')).map(([k, p]) => `<tr>
      <td class="t" style="white-space:normal">${esc(p.lib)}${p.refus ? `<br><span class="note" style="margin:0;color:var(--rouge)">Purge refusée : ${esc(p.refus)}.</span>` : p.alerte && p.ids.length ? `<br><span class="note" style="margin:0;color:var(--rouge)">Attention : ${esc(p.alerte)}.</span>` : ''}</td><td class="s">${p.lisible ? p.ids.length : '<span class="note">non lisible avec ton profil</span>'}</td>
      <td class="s">${p.lisible && p.ids.length && !p.refus && peutModifier('Administration') ? `<button class="bouton danger petit" data-purger="${esc(k)}">Purger</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
    <p class="note">Une purge retire les lignes des tables du widget, sans corbeille ni « Annuler ». Elle n’efface pas tout : Grist garde une trace des données supprimées dans l’historique du document et dans ses versions enregistrées (instantanés), que le propriétaire peut encore consulter. Pour un effacement complet (données de santé notamment), le propriétaire supprime aussi les anciennes versions du document dans Grist ; les durées sont à valider avec le délégué à la protection des données. Pour les élèves qui ne sont plus dans ${SERVICE_INSCRIPTION}, la liste des élèves s’affiche avant la confirmation et une sauvegarde est téléchargée juste avant la purge.</p>
    <h2 class="section">Sites contactés par le widget</h2>
    <p class="note">Depuis le poste de chaque utilisateur, le widget ne contacte que deux sites : celui qui le publie, juliancoline.github.io (son code, les outils de PDF, d’aperçu et d’Excel, les polices ; chaque outil est vérifié par son empreinte avant usage), et docs.getgrist.com (bibliothèque de liaison avec Grist, chargée à chaque ouverture du widget). Aucune donnée d’élève ne leur est envoyée ; ils voient l’adresse IP du poste et l’heure. Ne sont pas comptés les liens que tu ouvres toi-même (pièces, webmail, messagerie). La page du widget interdit en plus au navigateur de charger un script ou d’envoyer des données ailleurs (règle de sécurité « Content-Security-Policy »).</p>
    <p class="note">Fichiers CSV : une valeur qui commence par = + - ou @ reçoit une apostrophe devant (par exemple « '+33 6… »), pour qu’un tableur ne la prenne pas pour une formule. C’est voulu : retire l’apostrophe si tu recopies la valeur ailleurs. L’export Excel n’en a pas besoin et n’en met pas.</p>
    <h2 class="section">Journal des consultations (${(consult || []).length})</h2>
    ${consult === null ? '<p class="note">Journal non installé ou non lisible : le propriétaire doit cliquer sur « Compléter l’installation ».</p>' : `
      <p class="note">Chaque ouverture d’une fiche santé, d’une fiche avec antécédents médicaux, besoins particuliers ou situation familiale, du détail bancaire d’un tiers payeur, d’un export de l’infirmerie ou des réponses protégées dans Administration › Formulaire est notée une fois par session.</p>
      <div class="actions"><select id="jc-filtre"><option value="">Toutes les données</option>${['médicales', 'bancaires', 'besoins particuliers', 'familiales'].map(x => `<option ${fC === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
        <button class="bouton second petit" id="jc-csv">CSV</button></div>
      ${journalConsultHTML(recents, fC)}`}`;
}
function brancherDonnees() {
  const v = $('#vue'), recents = _journalConsult; _journalConsult = null;
  const fermerConfirmations = () => { v.querySelectorAll('.purge-conf').forEach(x => x.remove()); v.querySelectorAll('[data-purger][data-conf]').forEach(x => { delete x.dataset.conf; x.textContent = 'Purger'; }); };
  v.querySelectorAll('[data-purger]').forEach(b => b.addEventListener('click', async () => {
    const k = b.dataset.purger, p = (S._purges || {})[k]; if (!p || p.refus) return;
    // premier clic : ce qui va partir s'affiche sous la ligne (élèves concernés pour les « partis »), le bouton devient « Confirmer (n) »
    if (!b.dataset.conf) { fermerConfirmations();
      b.dataset.conf = '1'; b.textContent = `Confirmer (${p.ids.length})`; const tr = b.closest('tr');
      if (tr) { tr.insertAdjacentHTML('afterend', `<tr class="purge-conf"><td colspan="3">${confirmationPurge(p)}</td></tr>`);
        tr.nextElementSibling.querySelector('[data-purge-renoncer]').addEventListener('click', () => { tr.nextElementSibling.remove(); delete b.dataset.conf; b.textContent = 'Purger'; b.focus(); }); }
      return; }
    // volume inhabituel : le nombre de lignes doit avoir été tapé dans l'encadré
    if (p.alerte) { const n = b.closest('tr')?.nextElementSibling?.querySelector('[data-purge-nombre]');
      if (!n || n.value.trim() !== String(p.ids.length)) { if (n) n.focus(); return erreur(`Tape ${p.ids.length} dans l’encadré pour confirmer cette purge inhabituelle.`); } }
    b.disabled = true;
    try {
      // identifiants recalculés au moment du clic : seules les lignes encore « à purger » et déjà montrées partent
      const frais = (await calculerPurges())[k]; if (!frais) throw new Error('données introuvables');
      if (frais.refus) throw new Error(frais.refus); if (frais.alerte && !p.alerte) throw new Error(`${frais.alerte} ; recharge l’onglet pour confirmer`);
      const encore = new Set(frais.ids), ids = p.ids.filter(id => encore.has(id));
      if (!ids.length) { etat('Plus rien à purger'); return vueAdmin(); }
      if (p.partis) { const sv = await sauvegarder('Avant purge');
        if (!sv || !sv.telecharge || (sv.illisibles || []).includes(p.t)) throw new Error('la sauvegarde d’avant purge n’a pas pu être téléchargée en entier : rien n’a été supprimé'); }
      await appliquerActions([['BulkRemoveRecord', p.t, ids]], { sansCorbeille: true, sansAnnulation: true }); await rechargerTables([p.t]); etat(`${ids.length} ligne(s) purgée(s)`); vueAdmin();
    } catch (err) { b.disabled = false; erreur('Purge impossible : ' + err.message); }
  }));
  // P79 : changer le filtre du journal ne refait que son tableau (les tris de colonnes sont reposés par la surveillance de la page). Comme l'affichage
  // complet d'avant, une confirmation de purge en attente est refermée et l'aperçu d'une restauration en cours est refait. Sans lignes en mémoire
  // ou sans le tableau à l'écran : affichage complet, comme avant.
  if ($('#jc-filtre')) $('#jc-filtre').addEventListener('change', () => { S.consultFiltre = $('#jc-filtre').value;
    const liste = $('#jc-liste'); if (!recents || !liste || S.page !== 'admin') return vueAdmin();
    fermerConfirmations(); const reste = $('#jc-reste'); if (reste) reste.remove();
    liste.outerHTML = journalConsultHTML(recents, S.consultFiltre || '');
    if (S._restauration) apercuRestauration();
  });
  if ($('#jc-csv')) $('#jc-csv').addEventListener('click', async () => {
    const l = enLignes(await grist.docApi.fetchTable(T_JACC)).filter(r => !S.consultFiltre || r.Donnees === S.consultFiltre).sort((a, b) => (b.Le || 0) - (a.Le || 0));
    telechargerCSV('Journal des consultations', ['Date', 'Par', 'Dossier', 'Élève', 'Données', 'Contexte'], l.map(r => [dateHeure(r.Le), r.Auteur, r.Dossier, r.Eleve, r.Donnees, r.Contexte]));
  });
  if ($('#sv-telecharger')) $('#sv-telecharger').addEventListener('click', () => sauvegarder());
  if ($('#sv-fichier')) $('#sv-fichier').addEventListener('change', async ev => {
    const f = ev.target.files && ev.target.files[0]; if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!j || j.format !== 'gestion-eleves-sauvegarde' || !j.tables) throw new Error('ce fichier n’est pas une sauvegarde du widget'); S._restauration = verifierSauvegarde(j); apercuRestauration(); }
    catch (err) { erreur('Fichier illisible : ' + err.message); }
  });
}
