// =====================================================================
// 25. Secrétariat : examens (alpha 0.68) — inscription aux examens et aménagements d'épreuve
// =====================================================================
// Tout est rangé dans la table Dossier_scolaire (mêmes règles Grist, rien à ajouter) :
//   « examen:fiche »         scan de la fiche d'inscription signée (service secrétariat)
//   « examen:eps »           dispense d'EPS (colonne Donnees) et scan du certificat (service infirmerie : visible de l'infirmerie et du secrétariat)
//   « examen:amenagements »  aménagements d'épreuve (Donnees : liste ; service infirmerie, pour la même raison)
//   « _examens »             dates limites d'inscription par classe (lisible par tous)
// Les classes d'examen se règlent dans Administration › Classes (colonne « Examen ») ; la pièce d'identité et l'attestation JDC
// sont celles du dossier scolaire.
const ONGLETS_EXAMENS = [['inscriptions', 'Inscription aux examens'], ['amenagements', 'Aménagement d’épreuve']];
const SERVICE_EXAMEN = { 'examen:fiche': 'secretariat', 'examen:eps': 'infirmerie', 'examen:amenagements': 'infirmerie' };
const LIBELLE_EXAMEN = { 'examen:fiche': 'Fiche d’inscription à l’examen signée', 'examen:eps': 'Dispense d’EPS', 'examen:amenagements': 'Aménagements d’épreuve' };

// ----- Données -----
const ligneExamen = (e, piece) => (S.dsc || new Map()).get(`${e[COL.dossier]}|${piece}`) || null;
// La colonne Donnees peut être réécrite dans Grist : seul un objet est repris ; la liste des aménagements est une liste d'objets, leurs mesures une liste
const donneesExamen = (e, piece) => { const r = ligneExamen(e, piece); if (!r || !r.Donnees) return {}; try { const d = JSON.parse(r.Donnees); return d && typeof d === 'object' && !Array.isArray(d) ? d : {}; } catch (err) { return {}; } };
// (une entrée illisible reste à sa place, vide)
const listeAm = L => (Array.isArray(L) ? L.map(a => (a && typeof a === 'object' && !Array.isArray(a) ? (!a.mesures || Array.isArray(a.mesures) ? a : { ...a, mesures: [] }) : {})) : []);
// Action qui range data (Donnees d'une pièce d'examen) dans la ligne de l'élève, ou null s'il n'y a rien à écrire
function actionDonneesExamen(e, piece, data) {
  const r = ligneExamen(e, piece), json = Object.keys(data).length ? JSON.stringify(data) : '', libelle = LIBELLE_EXAMEN[piece], service = SERVICE_EXAMEN[piece];
  if (r) return !json && !r.Statut && !r.Lien && !r.Validite && !r.Note ? ['RemoveRecord', T_DSC, r.id] : ['UpdateRecord', T_DSC, r.id, { Donnees: json, Libelle: libelle, Service: service }];
  return json ? ['AddRecord', T_DSC, null, { Dossier: String(e[COL.dossier]), Piece: piece, Libelle: libelle, Service: service, Statut: '', Lien: '', Validite: '', Note: '', Donnees: json }] : null;
}
// alpha 0.73 (lot 3) : le dossier scolaire est relu juste avant d'écrire ; fn s'applique à la version de Grist, pas à la copie en mémoire
// P86 : il n'est plus relu une seconde fois après l'écriture ; la copie qui vient d'être lue reçoit ce qui a été écrit (ecrireDsc, section Dossier scolaire).
// Lecture sans réponse (demande perdue) : rien n'est écrit (lireDscPourEcrire), la ligne de l'élève serait créée une seconde fois d'après une copie vide.
// P141 (alpha 0.73.12) : mis en file avec les autres enregistrements du dossier scolaire (enFile, module 02) : une dispense d'EPS cochée deux fois
// de suite, ou deux aménagements ajoutés coup sur coup, se suivent au lieu de lire tous deux la table avant l'écriture de l'autre.
const majDonneesExamen = (e, piece, fn) => enFile(T_DSC, () => majDonneesExamenSeule(e, piece, fn));
async function majDonneesExamenSeule(e, piece, fn) {
  await assurerTableDossier(); const lue = await lireDscPourEcrire();
  const data = cloner(donneesExamen(e, piece)); fn(data);
  const a = actionDonneesExamen(e, piece, data);
  // P89 : la table lue à l'instant sert d'état d'avant pour « ↶ Annuler » et la corbeille (rien n'est attendu entre cette lecture et l'écriture)
  if (a) await ecrireDsc(a, { libelle: LIBELLE_EXAMEN[piece].toLowerCase(), ...(lue ? { avant: { [T_DSC]: lue } } : {}) });
}
// Aménagements d'épreuve : une liste par élève
const amenagementsDe = e => listeAm(donneesExamen(e, 'examen:amenagements').liste);
// alpha 0.73 (lot 3) : chaque aménagement porte un identifiant stable (id, donné à la création ou à la première écriture) ; Modifier et Retirer
// le désignent par cleAm (son id, sinon l'empreinte de son contenu pour un aménagement plus ancien) et non plus par son rang dans la liste
const nouvelIdAm = () => 'am' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const cleAm = a => a && a.id ? `id:${a.id}` : 'h:' + [...JSON.stringify(a || {})].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7).toString(36);
const amIntrouvable = () => Object.assign(new Error('cet aménagement a été modifié ou retiré entre-temps par une autre personne. La liste est à jour : vérifie-la.'), { conflit: true });
const majAmenagements = (e, fn) => majDonneesExamen(e, 'examen:amenagements', d => { const L = [...listeAm(d.liste)]; fn(L);
  L.forEach((a, j) => { if (!a.id) L[j] = { ...a, id: nouvelIdAm() }; }); if (L.length) d.liste = L; else delete d.liste; });
const tousAmenagements = () => [...(S.dsc || new Map()).values()].filter(r => r.Piece === 'examen:amenagements').flatMap(r => { try { return listeAm(JSON.parse(r.Donnees || '{}').liste); } catch (err) { return []; } });
// Dispense d'EPS : { dispense: true, type: 'totale' | 'partielle', du, au }
const TYPES_DISPENSE = [['totale', 'Totale'], ['partielle', 'Partielle']];
const dispenseEPS = e => { const d = donneesExamen(e, 'examen:eps'); return d.dispense ? d : null; };
const libDispense = d => !d ? '' : `${d.type === 'partielle' ? 'partielle' : 'totale'}${d.du || d.au ? ` (${[d.du && `du ${d.du}`, d.au && `au ${d.au}`].filter(Boolean).join(' ')})` : ''}`;
const majDispense = (e, v) => majDonneesExamen(e, 'examen:eps', d => { if (v && v.dispense) Object.assign(d, { dispense: true, type: v.type || 'totale', du: v.du || '', au: v.au || '' }); else ['dispense', 'type', 'du', 'au'].forEach(k => delete d[k]); });
// Dates limites par classe
const reglagesExamens = () => (S.exaRef && typeof S.exaRef === 'object' ? S.exaRef : {});
const dateLimiteExamen = c => { const v = ((reglagesExamens().classes || {})[c] || {}).dateLimite; return typeof v === 'string' ? v : ''; };
// P141 (alpha 0.73.12) : dans la même file que les autres enregistrements du dossier scolaire (enFile, module 02)
const enregistrerDateLimite = (c, fr) => enFile(T_DSC, () => enregistrerDateLimiteSeule(c, fr));
// P140 (alpha 0.73.12) : annuler la date qui a CRÉÉ la ligne des dates limites supprimait la ligne, avec les dates posées depuis par d'autres
// personnes. Si la ligne relue a changé depuis sa création, seule la date posée est retirée des dates relues (la ligne et les autres dates
// restent) ; si une autre personne a depuis changé la date de cette même classe, l'annulation est refusée (annulerDerniere, module 20).
function retirerDatePosee(c, fr) {
  return r => {
    let R = null; try { R = JSON.parse(r.Donnees || 'null'); } catch (err) { R = null; }
    if (!R || typeof R !== 'object' || Array.isArray(R) || !R.classes || typeof R.classes !== 'object' || !R.classes[c] || R.classes[c].dateLimite !== fr) return null;
    const N = cloner(R); delete N.classes[c].dateLimite;
    return ['UpdateRecord', T_DSC, r.id, { Donnees: JSON.stringify(N) }];
  };
}
async function enregistrerDateLimiteSeule(c, fr) {
  await assurerTableDossier();
  // P86 : la copie en mémoire est mise à jour par l'écriture (ecrireDsc), sans relire tout le dossier scolaire après ; la table est alors lue juste
  // avant (lireAvantDsc, section Dossier scolaire) : la date est posée sur les dates que Grist vient de donner, et la ligne des dates limites créée
  // entre-temps par une autre personne est modifiée, pas créée une seconde fois. Lecture sans réponse : rien n'est écrit (lireAvantDsc)
  // P139 (alpha 0.73.12) : la table est lue dans tous les cas (premier enregistrement de la session, compte non reconnu compris)
  const lue = await lireAvantDsc();
  const R = cloner(reglagesExamens()); R.classes = R.classes || {}; R.classes[c] = { ...(R.classes[c] || {}), dateLimite: fr }; if (!fr) delete R.classes[c].dateLimite;
  const json = JSON.stringify(R);
  await ecrireDsc(S.exaRefLigne ? ['UpdateRecord', T_DSC, S.exaRefLigne.id, { Donnees: json }]
    : ['AddRecord', T_DSC, null, { Dossier: '_examens', Piece: '_examens', Libelle: 'Examens : dates limites d’inscription par classe', Service: '', Statut: '', Lien: '', Validite: '', Note: '', Donnees: json }],
  { libelle: `date limite d’inscription (${courtClasse(c)})`, ...(lue ? { avant: { [T_DSC]: lue } } : {}), ...(S.exaRefLigne || !fr ? {} : { siLigneChangee: retirerDatePosee(c, fr) }) });
}
const joursAvant = s => { const d = dmy(s); return d ? Math.round((d - aujourdhuiUTC()) / 864e5) : null; };
const badgeLimite = s => { const j = joursAvant(s); if (j === null) return '<span class="limite vide">date limite non fixée</span>';
  return `<span class="limite ${j < 0 ? 'depassee' : j <= 7 ? 'proche' : ''}">${j < 0 ? `dépassée depuis ${-j} j` : j === 0 ? 'aujourd’hui' : `dans ${j} j`}</span>`; };
// Classes d'examen, candidats et pièces
const classesExamen = () => (S.classes || []).filter(c => examenDeClasse(c.nom) && S.eleves.some(e => estInscrit(e) && e[COL.classe] === c.nom)).map(c => c.nom);
const candidatsExamen = c => trierEleves(S.eleves.filter(e => estInscrit(e) && e[COL.classe] === c));
const trouverPiece = (R, id, re) => R.pieces.find(p => p.id === id) || R.pieces.find(p => re.test(`${p.nom} ${p.court || ''}`)) || null;
const piecesExamen = () => { const R = refDossier();
  return { identite: trouverPiece(R, 'identite', /identit|\bCNI\b|passeport|carte nationale/i), jdc: trouverPiece(R, 'jdc', /\bJDC\b|JAPD|journ[ée]e (de )?(d[ée]fense|d.appel)|d[ée]fense et citoyennet/i),
    fiche: PIECES_EXAMEN[0], eps: PIECES_EXAMEN[1] }; };
function bilanExamen(e, PX = piecesExamen()) {
  const st = p => (p ? etatPiece(e, p) : null), disp = dispenseEPS(e);
  const id = st(PX.identite), jdc = st(PX.jdc), fiche = st(PX.fiche), eps = disp ? st(PX.eps) : null;
  const requis = [[PX.identite, id], [PX.jdc, jdc], [PX.fiche, fiche], ...(disp ? [[PX.eps, eps]] : [])].filter(([p, s]) => p && s && s.statut !== 'nc');
  const manque = requis.filter(([, s]) => !pieceRecue(s)).map(([p]) => p);
  return { id, jdc, fiche, disp, eps, manque, complet: !manque.length, am: voitBesoins() ? amenagementsDe(e) : null };   // am null : « non communiqué » (alpha 0.73.3)
}
const nomCourtPiece = p => ({ identite: 'identité', jdc: 'JDC', 'examen:fiche': 'fiche signée', 'examen:eps': 'certificat EPS' })[p.id] || p.court || p.nom;
async function ajouterPieceDossier(cle) {
  const R = cloner((({ rubriques, pieces }) => ({ rubriques, pieces }))(refDossier()));
  let rub = (R.rubriques.find(r => (r.service || 'secretariat') === 'secretariat') || {}).id;
  if (!rub) { rub = 'sec'; R.rubriques.push({ id: 'sec', nom: 'Secrétariat pédagogique', couleur: '#6B3D96', service: 'secretariat' }); }
  const P = { jdc: { id: 'jdc', nom: 'Attestation de la journée défense et citoyenneté (JDC)', court: 'JDC' }, identite: { id: 'identite', nom: 'Pièce d’identité', court: 'Identité', validite: true } }[cle];
  if (!P || R.pieces.some(p => p.id === P.id)) return;
  R.pieces.push({ ...P, rubrique: rub, conditions: [], classes: [], regimes: [] });
  await enregistrerRefDossier(R);
}

// ----- Page « Examens » : deux sous-espaces du secrétariat -----
// Onglet « Aménagement d'épreuve » : seulement pour un profil qui lit les besoins particuliers (alpha 0.73.3)
const ongletsExamens = () => ONGLETS_EXAMENS.filter(([k]) => k !== 'amenagements' || voitBesoins());
function vueExamens() {
  const onglet = ongletsExamens().some(o => o[0] === S.exaOnglet) ? S.exaOnglet : 'inscriptions'; S.exaOnglet = onglet;
  return onglet === 'amenagements' ? vueAmenagementsExamens() : vueInscriptionsExamens();
}
const ongletsExamensHTML = onglet => `<div class="statuts" role="tablist" style="margin-bottom:10px">${ongletsExamens().map(([k, l]) => `<button role="tab" data-exa-onglet="${k}" aria-selected="${onglet === k}">${esc(l)}</button>`).join('')}</div>`;
function brancherOngletsExamens() { $('#vue').querySelectorAll('[data-exa-onglet]').forEach(b => b.addEventListener('click', () => { S.exaOnglet = b.dataset.exaOnglet; vueExamens(); })); }

// ----- Inscription aux examens : récapitulatif, puis la liste de chaque classe -----
function vueInscriptionsExamens() {
  const CL = classesExamen(), PX = piecesExamen(), peut = peutModifier('Dossier_scolaire'), peutPiece = s => peutModifierServiceDsc(s);
  if (S.exaClasse && !CL.includes(S.exaClasse)) S.exaClasse = null;
  const c = S.exaClasse, stats = cl => { const L = candidatsExamen(cl), B = L.map(e => [e, bilanExamen(e, PX)]);
    const recu = k => B.filter(([, b]) => b[k] && pieceRecue(b[k])).length;
    return { L, B, n: L.length, complets: B.filter(([, b]) => b.complet).length, identite: recu('id'), jdc: recu('jdc'), fiches: recu('fiche'), dispenses: B.filter(([, b]) => b.disp).length,
      amenagements: voitBesoins() ? B.filter(([, b]) => b.am.length).length : NON_COMMUNIQUE }; };
  const manquePiece = [!PX.identite && ['identite', 'Pièce d’identité'], !PX.jdc && ['jdc', 'Attestation de la journée défense et citoyenneté (JDC)']].filter(Boolean);
  const alertePieces = manquePiece.length ? `<div class="import-zone" style="border-style:solid;background:#fff7e6;display:block;margin-bottom:12px">${manquePiece.map(([k, l]) => `<p style="margin:0 0 6px"><strong>${esc(l)}</strong> : cette pièce n’est pas dans la liste du dossier scolaire, la colonne reste vide.
      ${peutReglerDossier() ? `<button class="bouton second petit" data-exa-ajout-piece="${k}">Ajouter « ${esc(l)} » au dossier scolaire</button>` : 'Demande au secrétariat de l’ajouter (Dossier scolaire › Pièces et rubriques).'}</p>`).join('')}</div>` : '';
  const tete = `<div class="actions" style="margin-bottom:4px"><h1 style="margin:0">Inscription aux examens</h1><span style="flex:1"></span>
      ${peutVoir('admin') ? '<button class="bouton second" id="exa-admin">Classes d’examen (Administration)</button>' : ''}</div>
    <p class="intro">Pour chaque classe d’examen : la pièce d’identité et l’attestation JDC du dossier scolaire, la langue vivante, les options, la dispense d’EPS, les aménagements d’épreuve et le scan de la fiche d’inscription signée. Un clic sur une pastille la complète (lien du scan, état) ; Entrée passe à l’élève suivant.</p>
    ${ongletsExamensHTML('inscriptions')}`;
  if (!CL.length) {
    $('#vue').innerHTML = `<div class="page" style="max-width:none">${tete}<p class="etat-vide">Aucune classe d’examen pour l’instant : indique l’examen de chaque classe concernée dans Administration › Classes (colonne « Examen »).${peutVoir('admin') ? '' : ' Demande-le à l’administration.'}</p></div>`;
    brancherOngletsExamens(); if ($('#exa-admin')) $('#exa-admin').addEventListener('click', () => { S.adminOnglet = 'classes'; aller('admin'); }); return;
  }
  const ST = Object.fromEntries(CL.map(cl => [cl, stats(cl)]));
  const ongletsClasses = `<div class="statuts exa-classes" role="tablist" aria-label="Classes d’examen"><button role="tab" data-exa-classe="" aria-selected="${!c}">Récapitulatif</button>${CL.map(cl => `<button role="tab" data-exa-classe="${esc(cl)}" aria-selected="${c === cl}">
      <span class="classe-pastille" style="--c:${esc(couleurClasse(cl))}">${esc(courtClasse(cl))}</span><span class="nb" title="dossiers complets">${ST[cl].complets}/${ST[cl].n}</span></button>`).join('')}</div>`;
  const champLimite = cl => `<span class="exa-limite">${peut ? `<input type="date" data-exa-limite="${esc(cl)}" value="${esc(isoDeFr(dateLimiteExamen(cl)))}" aria-label="Date limite d’inscription, ${esc(courtClasse(cl))}">` : `<strong>${esc(dateLimiteExamen(cl) || '–')}</strong>`} ${badgeLimite(dateLimiteExamen(cl))}</span>`;
  const sur = (a, n) => `<span class="${a < n ? 'exa-incomplet' : 'exa-complet'}">${a}/${n}</span>`;
  let corps = '';
  if (!c) {
    const T = CL.map(cl => ST[cl]), tot = k => T.reduce((s, x) => s + x[k], 0);
    const prochaines = CL.map(cl => [cl, joursAvant(dateLimiteExamen(cl))]).filter(([, j]) => j !== null && j >= 0).sort((a, b) => a[1] - b[1]);
    corps = `<div class="chiffres">${[[tot('n'), 'candidat', 'candidats'], [tot('complets'), 'dossier complet', 'dossiers complets'], [tot('n') - tot('complets'), 'dossier incomplet', 'dossiers incomplets'], [tot('dispenses'), 'dispense d’EPS', 'dispenses d’EPS'], ...(voitBesoins() ? [[tot('amenagements'), 'élève avec aménagement', 'élèves avec aménagement']] : [])]
        .map(([n, u, p]) => `<div class="chiffre"><b>${n}</b><span>${esc(n > 1 ? p : u)}</span></div>`).join('')}
        <div class="chiffre"><b>${prochaines.length ? esc(courtClasse(prochaines[0][0])) : '–'}</b><span>${prochaines.length ? `prochaine date limite, ${prochaines[0][1] ? `dans ${prochaines[0][1]} j` : 'aujourd’hui'}` : 'aucune date limite à venir'}</span></div></div>
      ${alertePieces}
      <div class="conteneur-table plein"><table class="travail exa-recap"><thead><tr><th>Classe</th><th>Examen</th><th>Date limite d’inscription</th><th>Candidats</th><th>Pièce d’identité</th><th>JDC</th><th>Fiche signée</th><th>Dispenses EPS</th><th>Aménagements</th><th>Dossiers complets</th></tr></thead>
      <tbody>${CL.map(cl => { const x = ST[cl]; return `<tr><td class="s"><button class="lien-bouton" data-exa-classe="${esc(cl)}"><span class="classe-pastille" style="--c:${esc(couleurClasse(cl))}">${esc(courtClasse(cl))}</span></button></td>
        <td class="s">${esc(examenDeClasse(cl))}</td><td class="s">${champLimite(cl)}</td><td class="s" style="text-align:right">${x.n}</td>
        <td class="s">${PX.identite ? sur(x.identite, x.n) : '–'}</td><td class="s">${PX.jdc ? sur(x.jdc, x.n) : '–'}</td><td class="s">${sur(x.fiches, x.n)}</td><td class="s" style="text-align:right">${x.dispenses || '–'}</td><td class="s" style="text-align:right">${x.amenagements || '–'}</td>
        <td class="s">${sur(x.complets, x.n)}</td></tr>`; }).join('')}</tbody></table></div>
      <p class="note">Les classes d’examen et leur examen se règlent dans Administration › Classes ; la date limite se saisit ici, classe par classe. Un dossier est complet quand la pièce d’identité, l’attestation JDC, la fiche signée (et le certificat en cas de dispense d’EPS) sont reçus, ou « non concerné ».</p>`;
  } else {
    const x = ST[c], q = norm(S.exaQ || '').trim();
    const L = x.B.filter(([e, b]) => (!S.exaIncomplets || !b.complet) && (!q || norm(`${e[COL.nom]} ${e[COL.prenom]}`).includes(q)));
    S.dscOrdre = L.map(([e]) => e.id);
    const g = (e, p, s) => (p && s ? gommette(e, p, s, { edition: peutPiece(servicePiece(refDossier(), p)) }) : '<span class="note" style="margin:0">–</span>');
    corps = `<div class="exa-tete-classe" style="--c:${esc(couleurClasse(c))}"><div><span class="classe-pastille" style="--c:${esc(couleurClasse(c))}">${esc(courtClasse(c))}</span> <strong>${esc(examenDeClasse(c))}</strong>
        <span class="note" style="margin:0 0 0 6px">${pl(x.n, 'candidat', 'candidats')}</span></div><label class="note" style="margin:0;display:flex;gap:8px;align-items:center">Date limite d’inscription ${champLimite(c)}</label></div>
      <div class="chiffres">${[['dossier complet', 'dossiers complets', x.complets], ['pièce d’identité reçue', 'pièces d’identité reçues', x.identite], ['attestation JDC reçue', 'attestations JDC reçues', x.jdc], ['fiche signée reçue', 'fiches signées reçues', x.fiches], ['dispense d’EPS', 'dispenses d’EPS', x.dispenses], ...(voitBesoins() ? [['élève avec aménagement', 'élèves avec aménagement', x.amenagements]] : [])]
        .map(([u, p, n]) => `<div class="chiffre"><b>${n}</b><span>${esc(n > 1 ? p : u)}</span></div>`).join('')}</div>
      ${alertePieces}
      <div class="actions" style="margin-bottom:8px"><label class="note" style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" id="exa-incomplets" ${S.exaIncomplets ? 'checked' : ''}>Seulement les dossiers incomplets (${x.n - x.complets})</label>
        <input type="search" id="exa-q" value="${esc(S.exaQ || '')}" placeholder="Rechercher un élève" style="width:220px"></div>
      <div class="conteneur-table plein"><table class="travail exa-table sans-tri"><thead><tr><th>Élève</th><th>Pièce d’identité</th><th>JDC</th><th>Langue vivante</th><th>Options</th><th>Dispense d’EPS</th><th>Aménagements</th><th>Fiche d’inscription signée</th><th>État</th></tr></thead>
      <tbody>${L.map(([e, b]) => `<tr${b.complet ? '' : ' class="exa-ligne-incomplete"'}><td class="s"><button class="lien-eleve" data-fiche-el="${idSur(e.id)}"><strong>${esc(maj(e[COL.nom]))}</strong>&nbsp;${esc(e[COL.prenom] || '')}</button><div class="note" style="margin:0">né${e[COL.civilite] === 'Mme' ? 'e' : ''} le ${esc(date(e[COL.naissance]))}</div></td>
        <td class="s exa-g">${g(e, PX.identite, b.id)}</td><td class="s exa-g">${g(e, PX.jdc, b.jdc)}</td>
        <td class="s">${esc(e[COL.lv] || '–')}</td><td class="s" style="white-space:normal">${esc(optionsEleve(e).join(', ') || '–')}</td>
        <td class="exa-eps"><div class="exa-eps-c">${b.disp ? `<span class="tag-am">${esc(libDispense(b.disp))}</span>${g(e, PX.eps, b.eps)}` : '<span class="note" style="margin:0">non</span>'}
          ${peut ? `<label class="exa-case" title="Dispense d’EPS (se précise dans la fiche santé)"><input type="checkbox" data-exa-dispense="${idSur(e.id)}" ${b.disp ? 'checked' : ''}>dispensé${e[COL.civilite] === 'Mme' ? 'e' : ''}</label>` : ''}</div></td>
        <td class="s" style="white-space:normal;min-width:160px">${!b.am ? `<span class="note" style="margin:0">${NON_COMMUNIQUE}</span>` : b.am.length ? b.am.map(a => `${pastilleStatutAm(a.statut)} <span class="note" style="margin:0">${esc((a.mesures || []).join(', ') || 'mesures à préciser')}</span>`).join('<br>') : '<span class="note" style="margin:0">–</span>'}</td>
        <td class="s exa-g">${g(e, PX.fiche, b.fiche)}</td>
        <td class="exa-etat">${b.complet ? '<span class="exa-complet">✓ complet</span>' : `<span class="exa-incomplet">manque : ${esc(b.manque.map(nomCourtPiece).join(', '))}</span>`}</td></tr>`).join('')
        || `<tr><td colspan="9" class="vide">${S.exaIncomplets ? 'Tous les dossiers de la classe sont complets.' : 'Aucun élève.'}</td></tr>`}</tbody></table></div>`;
  }
  $('#vue').innerHTML = `<div class="page" style="max-width:none">${tete}${ongletsClasses}
    <div class="outils" style="justify-content:flex-end;margin:6px 0 10px"><button class="bouton second" id="exa-csv">CSV</button><button class="bouton second" id="exa-pdf">PDF</button></div>
    ${corps}</div>`;
  brancherOngletsExamens();
  const v = $('#vue');
  if ($('#exa-admin')) $('#exa-admin').addEventListener('click', () => { S.adminOnglet = 'classes'; aller('admin'); });
  v.querySelectorAll('[data-exa-classe]').forEach(b => b.addEventListener('click', () => { S.exaClasse = b.dataset.exaClasse || null; S.exaQ = ''; vueExamens(); }));
  v.querySelectorAll('[data-exa-limite]').forEach(i => i.addEventListener('change', async () => {
    const cl = i.dataset.exaLimite, fr = frDeIso(i.value);
    const ici = vueNotee();
    try { await enregistrerDateLimite(cl, fr); etat(fr ? `Date limite d’inscription de ${courtClasse(cl)} : ${fr}` : `Date limite de ${courtClasse(cl)} retirée`); if (ici()) vueExamens(); }
    catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); } }));
  v.querySelectorAll('[data-exa-ajout-piece]').forEach(b => b.addEventListener('click', async () => {
    try { await ajouterPieceDossier(b.dataset.exaAjoutPiece); etat('Pièce ajoutée à la liste du dossier scolaire'); vueExamens(); } catch (err) { erreur('Ajout impossible (droits insuffisants ?) : ' + err.message); } }));
  v.querySelectorAll('[data-exa-dispense]').forEach(cb => cb.addEventListener('change', async () => {
    const e = eleveParId(cb.dataset.exaDispense);
    try { await majDispense(e, cb.checked ? { ...(donneesExamen(e, 'examen:eps')), dispense: true } : null); etat(`Dispense d’EPS ${cb.checked ? 'indiquée' : 'retirée'} : ${e[COL.prenom] || ''} ${maj(e[COL.nom])}`); vueExamens(); }
    catch (err) { cb.checked = !cb.checked; erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); } }));
  v.querySelectorAll('[data-fiche-el]').forEach(b => b.addEventListener('click', () => ouvrirFiche(Number(b.dataset.ficheEl), 'scolarite')));
  if ($('#exa-incomplets')) $('#exa-incomplets').addEventListener('change', ev => { S.exaIncomplets = ev.target.checked; vueExamens(); });
  if ($('#exa-q')) rechercheVive('#exa-q', t => { S.exaQ = t; }, vueExamens);
  // Sorties : PDF et CSV (la classe ouverte, ou le récapitulatif avec le détail de chaque classe)
  const etatTxt = s => (!s ? 'pièce absente' : s.statut === 'nc' ? 'non concerné' : libelleEtat(etatEffectif(s)).toLowerCase());
  const ligneE = (e, b) => [`${maj(e[COL.nom])} ${e[COL.prenom] || ''}`, date(e[COL.naissance]), etatTxt(b.id), etatTxt(b.jdc), e[COL.lv] || '', optionsEleve(e).join(', '),
    b.disp ? `${libDispense(b.disp)} · certificat : ${etatTxt(b.eps)}` : 'non', !b.am ? NON_COMMUNIQUE : b.am.map(a => `${libStatutAm(a.statut)} : ${(a.mesures || []).join(', ') || 'à préciser'}`).join(' ; '), etatTxt(b.fiche), b.complet ? 'complet' : b.manque.map(nomCourtPiece).join(', ')];
  const ENT = ['Élève', 'Né(e) le', 'Pièce d’identité', 'JDC', 'Langue vivante', 'Options', 'Dispense d’EPS', 'Aménagements', 'Fiche signée', 'Manque'];
  const classesSortie = c ? [c] : CL;
  $('#exa-csv').addEventListener('click', () => telechargerCSV(c ? nomDeFichier(`Examens_${courtClasse(c)}`) : 'Examens_inscriptions', ['Classe', 'Examen', 'Date limite', ...ENT],
    classesSortie.flatMap(cl => ST[cl].B.map(([e, b]) => [courtClasse(cl), examenDeClasse(cl), dateLimiteExamen(cl), ...ligneE(e, b)]))));
  $('#exa-pdf').addEventListener('click', () => exporterPDF({ modele: c ? 'examens-classe' : 'examens-recapitulatif', nom: c ? `Examens ${courtClasse(c)}` : 'Examens recapitulatif', paysage: true,
    titre: c ? `Inscription aux examens · ${courtClasse(c)}` : 'Inscription aux examens · récapitulatif',
    sousTitre: c ? `${examenDeClasse(c)} · date limite : ${dateLimiteExamen(c) || 'non fixée'} · ${ST[c].complets}/${ST[c].n} dossiers complets` : `${CL.length} classe${CL.length > 1 ? 's' : ''} d’examen · au ${new Date().toLocaleDateString('fr-FR')}`,
    sections: [...(c ? [] : [{ titre: 'Récapitulatif', entetes: ['Classe', 'Examen', 'Date limite', 'Candidats', 'Identité', 'JDC', 'Fiches signées', 'Dispenses EPS', 'Aménagements', 'Complets'],
      lignes: CL.map(cl => { const y = ST[cl]; return [courtClasse(cl), examenDeClasse(cl), dateLimiteExamen(cl) || '–', y.n, PX.identite ? `${y.identite}/${y.n}` : '–', PX.jdc ? `${y.jdc}/${y.n}` : '–', `${y.fiches}/${y.n}`, y.dispenses, y.amenagements, `${y.complets}/${y.n}`]; }) }]),
      ...classesSortie.map((cl, i) => ({ titre: `${courtClasse(cl)} · ${examenDeClasse(cl)} · date limite ${dateLimiteExamen(cl) || 'non fixée'}`, nouvellePage: !c || i > 0, entetes: ENT,
        lignes: ST[cl].B.map(([e, b]) => ligneE(e, b)), largeurs: { 0: 40, 1: 18, 6: 34, 7: 44 } }))] }));
}

// ----- Aménagements d'épreuve (alpha 0.67, au secrétariat depuis l'alpha 0.68) -----
// Mesures proposées : liste de départ, complétée par les mesures déjà saisies dans le document
const MESURES_AMENAGEMENT = ['Temps majoré (tiers temps)', 'Secrétaire (lecteur ou scripteur)', 'Ordinateur', 'Salle à part', 'Sujets en gros caractères', 'Sujets adaptés (police, mise en page)',
  'Pauses autorisées', 'Salle accessible', 'Assistance humaine', 'Prise de médicaments ou collation', 'Étalement des épreuves'];
const ORIGINES_AMENAGEMENT = [['PAP', 'PAP'], ['PPS', 'PPS'], ['PAI', 'PAI'], ['medical', 'Avis médical'], ['autre', 'Autre']];
const STATUTS_AMENAGEMENT = [['a_demander', 'À demander', 'gris'], ['demande', 'Demandé', 'ocre'], ['accorde', 'Accordé', 'vert'], ['refuse', 'Refusé', 'rouge']];
const EXAMENS_SUGGERES = ['Baccalauréat (épreuves terminales)', 'Épreuves anticipées', 'BTS', 'CAP agricole', 'Brevet des collèges', 'CCF (contrôle en cours de formation)'];
const libStatutAm = k => (STATUTS_AMENAGEMENT.find(x => x[0] === k) || STATUTS_AMENAGEMENT[0])[1];
const libOrigineAm = k => (ORIGINES_AMENAGEMENT.find(x => x[0] === k) || [k, k || ''])[1];
const pastilleStatutAm = k => { const [, l, c] = STATUTS_AMENAGEMENT.find(x => x[0] === k) || STATUTS_AMENAGEMENT[0]; return `<span class="statut-am ${c}">${esc(l)}</span>`; };
const mesuresConnues = () => [...new Set([...MESURES_AMENAGEMENT, ...tousAmenagements().flatMap(a => a.mesures || [])])];
// Dispositifs connus : fiche santé si le profil la lit, sinon réponses du dossier d'inscription ; question « aménagement d'épreuve » de la démarche
// alpha 0.73.3 : PAP, PAI, PPS et la demande à l'inscription appartiennent à la famille protégée « besoins » : rien pour un profil qui ne la lit pas
const dispositifsDe = e => { if (!voitBesoins()) return []; const s = sante(e); return [s.pap && 'PAP', s.pps && 'PPS', s.pai && 'PAI', bool(e[COL.amenagement]) === true && 'demande à l’inscription'].filter(Boolean); };
function vueAmenagementsExamens() {
  const peut = peutModifier('Dossier_scolaire'), filtre = S.amStatut || '', CL = classesExamen();
  const ins = trierEleves(S.eleves.filter(estInscrit)), classes = classesPresentes(ins);
  if (S.amClasse && !classes.includes(S.amClasse)) S.amClasse = '';
  const examensSeuls = S.amExamens ?? CL.length > 0;
  const base = ins.filter(e => (!S.amClasse || e[COL.classe] === S.amClasse) && (!examensSeuls || !CL.length || CL.includes(e[COL.classe])));
  const lignes = base.flatMap(e => amenagementsDe(e).map(a => ({ e, a, k: cleAm(a) }))).filter(x => !filtre || x.a.statut === filtre);
  const tous = base.flatMap(e => amenagementsDe(e).map(a => ({ e, a })));
  const nb = k => tous.filter(x => x.a.statut === k).length;
  const aExaminer = base.filter(e => dispositifsDe(e).length && !amenagementsDe(e).length);
  const nomE = e => `<strong>${esc(maj(e[COL.nom]))}</strong>&nbsp;${esc(e[COL.prenom] || '')}`;
  const ed = S.amEdit && peut ? S.amEdit : null, eEd = ed && ed.eid ? S.eleves.find(x => x.id === ed.eid) : null;
  const modif = !!(eEd && ed.k);
  const a0 = modif ? amenagementsDe(eEd).find(a => cleAm(a) === ed.k) || {} : { statut: 'a_demander', origine: eEd ? ({ PAP: 'PAP', PPS: 'PPS', PAI: 'PAI' })[dispositifsDe(eEd)[0]] || '' : '', examen: eEd && examenDeClasse(eEd[COL.classe]) ? `${examenDeClasse(eEd[COL.classe])} ${dmy(DATE_RENTREE).getUTCFullYear() + 1}` : '' };
  const an = dmy(DATE_RENTREE).getUTCFullYear() + 1;
  const choixEleves = ed && !modif ? trierEleves(S.eleves.filter(estInscrit)) : [];
  const formulaire = !ed ? '' : `<fieldset class="am-form" id="am-form"><legend>${modif ? 'Modifier l’aménagement' : 'Nouvel aménagement d’épreuve'}</legend>
    <div class="grille" style="grid-template-columns:minmax(220px,1.4fr) minmax(220px,1.4fr) minmax(160px,1fr)">
      <label class="champ"><div class="lbl">Élève</div>${modif ? `<input type="text" value="${esc(`${maj(eEd[COL.nom])} ${eEd[COL.prenom] || ''} · ${courtClasse(eEd[COL.classe] || '')}`)}" disabled>`
        : `<select id="am-eleve"><option value="">Choisir un élève…</option>${choixEleves.map(e => `<option value="${idSur(e.id)}" ${eEd === e ? 'selected' : ''}>${esc(`${maj(e[COL.nom])} ${e[COL.prenom] || ''} · ${courtClasse(e[COL.classe] || '')}`)}${dispositifsDe(e).length ? ` (${dispositifsDe(e).join(', ')})` : ''}</option>`).join('')}</select>`}</label>
      <label class="champ"><div class="lbl">Examen ou session</div><input type="text" id="am-examen" list="am-examens" value="${esc(a0.examen || '')}" placeholder="Ex. Baccalauréat, session ${an}"></label>
      <label class="champ"><div class="lbl">Date de la demande</div>${champDateAm('am-demande', a0.dateDemande)}</label></div>
    <datalist id="am-examens">${[...new Set([...CL.map(c => `${examenDeClasse(c)} ${an}`), ...EXAMENS_SUGGERES.map(x => `${x} ${an}`), ...tousAmenagements().map(a => a.examen).filter(Boolean)])].map(x => `<option value="${esc(x)}">`).join('')}</datalist>
    <div class="am-ligne"><span class="lbl">Dispositif à l’origine</span><div class="seg" role="radiogroup" data-am-seg="origine">${ORIGINES_AMENAGEMENT.map(([v, l]) => `<button type="button" role="radio" data-v="${v}" aria-checked="${a0.origine === v}"><span>${esc(l)}</span></button>`).join('')}</div></div>
    <div class="am-ligne"><span class="lbl">Mesures</span><div class="cases am-mesures">${mesuresConnues().map(m => `<label><input type="checkbox" data-am-mesure value="${esc(m)}" ${(a0.mesures || []).includes(m) ? 'checked' : ''}>${esc(m)}</label>`).join('')}</div></div>
    <div class="grille" style="grid-template-columns:minmax(220px,2fr) minmax(160px,1fr)">
      <label class="champ"><div class="lbl">Autre mesure (séparer par des virgules)</div><input type="text" id="am-autres" placeholder="Ex. éclairage adapté"></label>
      <label class="champ"><div class="lbl">Date de la décision</div>${champDateAm('am-decision', a0.dateDecision)}</label></div>
    <div class="am-ligne"><span class="lbl">Statut</span><div class="seg" role="radiogroup" data-am-seg="statut">${STATUTS_AMENAGEMENT.map(([v, l]) => `<button type="button" role="radio" data-v="${v}" aria-checked="${(a0.statut || 'a_demander') === v}"><span>${esc(l)}</span></button>`).join('')}</div></div>
    <label class="champ" style="display:block;margin-top:8px"><div class="lbl">Notes (organisation, contact avec le centre d’examen…)</div><textarea id="am-notes" rows="2" style="width:100%">${esc(a0.notes || '')}</textarea></label>
    <p class="erreur-champ" id="am-erreur" hidden></p>
    <div class="actions" style="margin-top:10px"><span class="note" style="margin:0">Rangé dans le dossier scolaire de l’élève : visible du secrétariat et de l’infirmerie.</span><span style="flex:1"></span>
      <button class="bouton second" type="button" id="am-annuler">Annuler</button><button class="bouton" type="button" id="am-enregistrer">Enregistrer l’aménagement</button></div></fieldset>`;
  const corps = `<div class="chiffres">${[['', 'aménagement saisi', 'aménagements saisis', tous.length], ['accorde', 'accordé', 'accordés', nb('accorde')], ['demande', 'demande en cours', 'demandes en cours', nb('demande')], ['a_demander', 'à demander', 'à demander', nb('a_demander')], ['refuse', 'refusé', 'refusés', nb('refuse')]]
      .map(([k, u, p, n]) => `<button class="chiffre" data-am-filtre="${k}" aria-pressed="${filtre === k}"><b>${n}</b><span>${esc(n > 1 ? p : u)}</span></button>`).join('')}</div>
    ${peut && !ed ? '<div class="actions" style="margin-bottom:10px"><button class="bouton" id="am-nouveau">+ Nouvel aménagement</button></div>' : ''}
    ${formulaire}
    ${!besoinsLus() ? '<p class="note">Le widget ne reçoit pas les réponses PAP, PAI et PPS du dossier d’inscription (formulaire sans ces questions, ou droit « Besoins particuliers » pas encore installé dans Grist) : la liste des élèves à examiner n’est pas établie.</p>' : ''}
    ${aExaminer.length ? `<details class="am-examiner" ${S.amExaminer ? 'open' : ''}><summary><strong>${aExaminer.length} élève${aExaminer.length > 1 ? 's' : ''} avec un PAP, un PPS, un PAI ou une demande à l’inscription, sans aménagement saisi</strong> <span class="note" style="margin:0">à examiner</span></summary>
      <div class="am-puces">${aExaminer.map(e => `<span class="am-puce">${nomE(e)} <span class="note" style="margin:0">${esc(courtClasse(e[COL.classe] || ''))} · ${esc(dispositifsDe(e).join(', '))}</span>${peut ? ` <button class="bouton second petit" data-am-preparer="${idSur(e.id)}">Préparer</button>` : ''}</span>`).join('')}</div></details>` : ''}
    <div class="conteneur-table plein"><table class="travail"><thead><tr><th>Élève</th><th>Classe</th><th>Dispositif</th><th>Examen</th><th>Mesures</th><th>Statut</th><th>Demande</th><th>Décision</th><th>Notes</th>${peut ? '<th></th>' : ''}</tr></thead>
      <tbody>${lignes.map(({ e, a, k }) => `<tr><td class="s">${nomE(e)}</td><td class="s">${esc(courtClasse(e[COL.classe] || ''))}</td><td class="s">${esc(libOrigineAm(a.origine))}</td>
        <td class="s" style="white-space:normal">${esc(a.examen || '')}</td><td class="s" style="white-space:normal;min-width:200px">${(a.mesures || []).map(m => `<span class="tag-am">${esc(m)}</span>`).join(' ') || '<span class="note">à préciser</span>'}</td>
        <td class="s">${pastilleStatutAm(a.statut)}</td><td class="s">${esc(a.dateDemande || '')}</td><td class="s">${esc(a.dateDecision || '')}</td><td class="s" style="white-space:normal;max-width:260px">${esc(a.notes || '')}</td>
        ${peut ? `<td style="white-space:nowrap"><button class="bouton second petit" data-am-modifier="${idSur(e.id)}|${esc(k)}">Modifier</button> <button class="retirer" data-am-suppr="${idSur(e.id)}|${esc(k)}" title="Retirer cet aménagement">✕</button></td>` : ''}</tr>`).join('')
      || `<tr><td colspan="${peut ? 10 : 9}" class="vide">${filtre ? 'Aucun aménagement avec ce statut.' : 'Aucun aménagement d’épreuve saisi.'}</td></tr>`}</tbody></table></div>`;
  const tri = [...lignes].sort((x, y) => triClasses(x.e[COL.classe], y.e[COL.classe]) || String(x.e[COL.nom]).localeCompare(String(y.e[COL.nom]), 'fr'));
  $('#vue').innerHTML = `<div class="page" style="max-width:none">
    <h1>Aménagement d’épreuve</h1>
    <p class="intro">Tiers temps, secrétaire, ordinateur, salle à part… : pour chaque élève, l’examen, le dispositif à l’origine, les mesures, la demande et la décision. Suivi par le secrétariat, visible de l’infirmerie.</p>
    ${ongletsExamensHTML('amenagements')}
    <div class="outils"><select id="am-classe" aria-label="Classe"><option value="">Toutes les classes</option>${classes.map(c => `<option value="${esc(c)}" ${c === S.amClasse ? 'selected' : ''}>${esc(courtClasse(c))}</option>`).join('')}</select>
      ${CL.length ? `<label class="note" style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" id="am-examens-seuls" ${examensSeuls ? 'checked' : ''}>Classes d’examen seulement</label>` : ''}
      <span style="flex:1"></span><button class="bouton second" id="am-csv">CSV</button><button class="bouton second" id="am-pdf">PDF</button></div>
    ${corps}</div>`;
  brancherOngletsExamens();
  const v = $('#vue'), re = () => vueExamens();
  $('#am-classe').addEventListener('change', ev => { S.amClasse = ev.target.value; re(); });
  if ($('#am-examens-seuls')) $('#am-examens-seuls').addEventListener('change', ev => { S.amExamens = ev.target.checked; re(); });
  v.querySelectorAll('[data-am-filtre]').forEach(b => b.addEventListener('click', () => { S.amStatut = S.amStatut === b.dataset.amFiltre ? '' : b.dataset.amFiltre; re(); }));
  const separer = t => { const j = t.indexOf('|'); return [Number(t.slice(0, j)), t.slice(j + 1)]; };   // « identifiant élève|clé de l'aménagement »
  if ($('#am-nouveau')) $('#am-nouveau').addEventListener('click', () => { S.amEdit = { eid: null, k: null }; re(); });
  v.querySelectorAll('[data-am-preparer]').forEach(b => b.addEventListener('click', () => { S.amEdit = { eid: Number(b.dataset.amPreparer), k: null }; re(); }));
  v.querySelectorAll('[data-am-modifier]').forEach(b => b.addEventListener('click', () => { const [id, k] = separer(b.dataset.amModifier); S.amEdit = { eid: id, k }; re(); }));
  const det = v.querySelector('details.am-examiner'); if (det) det.addEventListener('toggle', () => { S.amExaminer = det.open; });
  $('#am-csv').addEventListener('click', () => telechargerCSV('Amenagements_epreuves', ['Élève', 'Classe', 'Régime', 'Dispositif', 'Examen', 'Mesures', 'Statut', 'Demande', 'Décision', 'Notes'],
    tri.map(({ e, a }) => [`${maj(e[COL.nom])} ${e[COL.prenom] || ''}`, courtClasse(e[COL.classe] || ''), e[COL.regime] || '', libOrigineAm(a.origine), a.examen || '', (a.mesures || []).join(', '), libStatutAm(a.statut), a.dateDemande || '', a.dateDecision || '', a.notes || ''])));
  $('#am-pdf').addEventListener('click', () => exporterPDF({ modele: 'amenagements-epreuves', nom: 'Amenagements d epreuve', titre: 'Aménagements d’épreuve',
    sousTitre: `${tri.length} aménagement${tri.length > 1 ? 's' : ''}${S.amClasse ? ` · ${courtClasse(S.amClasse)}` : ''}${filtre ? ` · ${libStatutAm(filtre).toLowerCase()}` : ''}`,
    sections: [{ entetes: ['Élève', 'Classe', 'Dispositif', 'Examen', 'Mesures', 'Statut', 'Décision'], separer: i => (tri[i] || { e: {} }).e[COL.classe] || '', largeurs: { 0: 44, 1: 24, 2: 22, 4: 80 },
      lignes: tri.map(({ e, a }) => [`${maj(e[COL.nom])} ${e[COL.prenom] || ''}`, courtClasse(e[COL.classe] || ''), libOrigineAm(a.origine), a.examen || '', (a.mesures || []).join(', '), libStatutAm(a.statut), a.dateDecision || '']) }] }));
  v.querySelectorAll('[data-am-suppr]').forEach(b => b.addEventListener('click', async () => {
    if (!b.dataset.conf) { b.dataset.conf = '1'; b.textContent = 'Confirmer ?'; return; }
    const [id, k] = separer(b.dataset.amSuppr), e = eleveParId(id);
    try { await majAmenagements(e, L => { const j = L.findIndex(a => cleAm(a) === k); if (j < 0) throw amIntrouvable(); L.splice(j, 1); }); etat(`Aménagement retiré : ${e[COL.prenom] || ''} ${maj(e[COL.nom])} (« ↶ Annuler » pour le rétablir)`); re(); }
    catch (err) { erreur(err.conflit ? 'Rien n’a été retiré : ' + err.message : 'Action impossible (droits insuffisants ?) : ' + err.message); if (err.conflit) re(); }
  }));
  // Formulaire
  if (!$('#am-form')) return;
  if ($('#am-eleve')) $('#am-eleve').addEventListener('change', ev => { S.amEdit = { eid: Number(ev.target.value) || null, k: null }; re(); });
  v.querySelectorAll('[data-am-seg] [data-v]').forEach(b => b.addEventListener('click', () => { b.closest('[data-am-seg]').querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-checked', x === b)); }));
  $('#am-annuler').addEventListener('click', () => { S.amEdit = null; re(); });
  $('#am-enregistrer').addEventListener('click', async () => {
    const e = S.amEdit.eid ? eleveParId(S.amEdit.eid) : null, err = $('#am-erreur'), dire = m => { err.textContent = m; err.hidden = false; };
    if (!e) return dire('Choisis l’élève concerné.');
    const seg = k => (v.querySelector(`[data-am-seg="${k}"] [aria-checked="true"]`) || {}).dataset?.v || '';
    const autres = $('#am-autres').value.split(',').map(x => x.trim()).filter(Boolean);
    const mesures = [...new Set([...[...v.querySelectorAll('[data-am-mesure]:checked')].map(c => c.value), ...autres])];
    const dd = dateChampAm($('#am-demande')), dc = dateChampAm($('#am-decision'));
    if ((dd && !dmy(dd)) || (dc && !dmy(dc))) return dire('Dates au format jj/mm/aaaa.');
    if (!mesures.length && !$('#am-examen').value.trim()) return dire('Indique au moins l’examen ou une mesure.');
    const a = { examen: $('#am-examen').value.trim(), mesures, origine: seg('origine'), statut: seg('statut') || 'a_demander', dateDemande: dd, dateDecision: dc, notes: $('#am-notes').value.trim(),
      le: new Date().toISOString(), par: S.moi || '' };
    const k = S.amEdit.k;
    try { await majAmenagements(e, L => { if (!k) return L.push({ ...a, id: nouvelIdAm() }); const j = L.findIndex(x => cleAm(x) === k); if (j < 0) throw amIntrouvable(); L[j] = { ...L[j], ...a }; }); }
    catch (er) { if (er.conflit) { S.amEdit = null; re(); } return erreur(er.conflit ? 'Rien n’a été enregistré : ' + er.message : 'Enregistrement impossible (droits insuffisants ?) : ' + er.message); }
    S.amEdit = null; etat(`Aménagement d’épreuve enregistré : ${e[COL.prenom] || ''} ${maj(e[COL.nom])}`); re();
  });
}
// Aménagements saisis à l'infirmerie en alpha 0.67 (fiche santé) : repris au secrétariat par l'infirmerie (seule à lire la fiche santé)
const amenagementsSante = e => ((S.santeMaj && S.santeMaj.get(String(e[COL.dossier]))) || {}).amenagements || [];
// alpha 0.73 (lot 3, proposition P42) : tout part en un seul envoi (dossier scolaire et fiches santé), qui réussit ou échoue d'un bloc ; les deux
// tables sont relues juste avant. Un aménagement déjà présent au secrétariat (même contenu, après un ancien transfert interrompu) n'est pas recopié.
// Dates d'un aménagement (P37) : un calendrier, comme pour la date limite d'inscription ; la date reste enregistrée au format jj/mm/aaaa.
// Une ancienne valeur qui n'est pas une date reste dans un champ de texte, pour ne pas disparaître à l'enregistrement suivant.
const champDateAm = (id, v) => (!v || isoDeFr(v) ? `<input type="date" id="${id}" value="${esc(isoDeFr(v || ''))}">` : `<input type="text" id="${id}" value="${esc(v)}" placeholder="jj/mm/aaaa">`);
const dateChampAm = el => (el.type === 'date' ? frDeIso(el.value) : el.value.trim());
async function transfererAmenagementsSante() {
  await assurerTableDossier(); await chargerDossierScolaire(); await chargerInfirmerie();   // P78 : les fiches santé suffisent, pas les candidatures
  const L = S.eleves.filter(e => amenagementsSante(e).length); if (!L.length) return 0;
  const contenu = a => JSON.stringify(Object.keys(a).filter(k => k !== 'id').sort().map(k => [k, a[k]]));
  const actions = []; let n = 0;
  for (const e of L) {
    const data = cloner(donneesExamen(e, 'examen:amenagements')), liste = [...listeAm(data.liste)], deja = new Set(liste.map(contenu));
    const A = listeAm(amenagementsSante(e)).filter(a => Object.keys(a).length && !deja.has(contenu(a)));
    if (A.length) { data.liste = [...liste, ...A].map(a => (a.id ? a : { ...a, id: nouvelIdAm() })); const x = actionDonneesExamen(e, 'examen:amenagements', data); if (x) actions.push(x); n += A.length; }
    const d = String(e[COL.dossier]), id = S.santeLignes.get(d), fiche = cloner(santeMaj(e)); delete fiche.amenagements;
    if (id) actions.push(['UpdateRecord', T_SANTE, id, { Donnees: JSON.stringify(fiche) }]);
  }
  if (actions.length) await appliquerActions(actions, { libelle: 'transfert des aménagements d’épreuve' });
  await chargerDossierScolaire(); await chargerInfirmerie();
  return n;
}
