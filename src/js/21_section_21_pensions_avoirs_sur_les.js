// =====================================================================
// 21. Pensions : avoirs sur les lots verrouillés (démissions, montants revus à la baisse)
// =====================================================================
// Un lot verrouillé a été validé par l'agence comptable : ses montants ne bougent plus. Si un élève de ce lot
// démissionne (ou si son montant baisse), la différence se rend par un AVOIR, rangé à part dans l'onglet « Avoirs ».
// Chaque proposition peut être transformée en avoir (montant modifiable) ou ignorée (elle ne revient plus).
const STATUTS_AVOIR = ['À transmettre', 'Transmis'];
// Écart minimal (en euros) pour proposer un avoir : réglé dans Tarifs (P60), 0,50 € sans réglage
const seuilAvoir = () => seuilAvoirSur((S.tarifs || {}).seuilAvoir);
const COLS_BOURSE_AVOIR = ['Bourse_facturee', 'Bourse_recalculee', 'Reliquat_bourse', 'Reversement_bourse', 'Complement_pension'];   // ajoutées en v50.3 à v50.5
// Régularisation d'un trimestre verrouillé. Position de la famille : facturé (négatif si la bourse dépassait la pension) ;
// position correcte : pension due − bourse recalculée. L'écart se répartit ainsi :
//  - le lycée doit de l'argent : d'abord un AVOIR (jamais plus que ce qui reste de la facture), le surplus en RELIQUAT DE BOURSE à verser ;
//  - la famille doit de l'argent : d'abord un REVERSEMENT DE BOURSE (dans la limite de la bourse qui lui a été versée en trop), le reste en COMPLÉMENT DE PENSION à facturer.
function dejaRegul(dossier, periode) {
  const l = avoirsDe(dossier, periode), som = c => r2(l.reduce((s, a) => s + nombre(a[c]), 0));
  return { avoir: som('Montant'), reliquat: som('Reliquat_bourse'), reversement: som('Reversement_bourse'), complement: som('Complement_pension') };
}
// Ce qui a déjà été réglé pour ce trimestre (facture + régularisations déjà émises), vu du côté de la famille
const regle = (facture, d) => r2(facture - d.avoir - d.reliquat + d.reversement + d.complement);
function repartirRegul(facture, d, duNet) {
  const delta = r2(duNet - regle(facture, d)), z = { avoir: 0, reliquat: 0, reversement: 0, complement: 0, delta };
  if (delta < 0) { z.avoir = Math.max(0, Math.min(-delta, r2(Math.max(0, facture) - d.avoir))); z.reliquat = r2(-delta - z.avoir); }
  else if (delta > 0) { const recu = Math.max(0, r2(Math.max(0, -facture) + d.reliquat - d.reversement)); z.reversement = Math.min(delta, recu); z.complement = r2(delta - z.reversement); }
  return z;
}
const LIB_REGUL = { avoir: 'Avoir', reliquat: 'Reliquat de bourse à verser à la famille', reversement: 'Reversement de bourse dû par la famille', complement: 'Complément de pension à facturer' };
async function assurerTableAvoirs() {
  if (!(await structureModifiable())) return;
  const tables = await listerTables();
  if (tables.includes(T_AVO)) {
    // table créée en v50 : on ajoute les colonnes de bourse qui manquent
    let cols = []; try { cols = Object.keys(await grist.docApi.fetchTable(T_AVO)); } catch (e) { return; }
    for (const c of COLS_BOURSE_AVOIR.filter(c => !cols.includes(c))) { try { await appliquerActions([['AddColumn', T_AVO, c, { type: 'Text', isFormula: false }]]); } catch (e) { if (!/already exists/i.test(e.message)) throw e; } }
    return;
  }
  await creerTableSuivie(T_AVO, [colSaisie('Numero'), colSaisie('Dossier'), colSaisie('Eleve'), colSaisie('Classe'), colSaisie('Periode'), colSaisie('Lot'), colSaisie('Tiers'), colSaisie('Mode'),
    colSaisie('Montant_facture'), colSaisie('Montant_du'), colSaisie('Bourse_facturee'), colSaisie('Bourse_recalculee'), colSaisie('Reliquat_bourse'), colSaisie('Reversement_bourse'), colSaisie('Complement_pension'), colSaisie('Montant'), colSaisie('Motif'), colSaisie('Statut'), colSaisie('Commentaire'), colSaisie('Cree_le', 'DateTime:Europe/Paris'), colSaisie('Cree_par'), colSaisie('Transmis_le')],
    { declencheurs: [['Cree_le', 'NOW()'], ['Cree_par', FORMULE_AUTEUR]], quand: 0 });
}
async function chargerAvoirs() {
  S.avoirs = [];
  try { if ((await listerTables()).includes(T_AVO)) { const t = await grist.docApi.fetchTable(T_AVO); S.avoirsCols = Object.keys(t); S.avoirs = enLignes(t); } }
  catch (e) { erreurSi('Intendance', 'Lecture des avoirs impossible : ' + e.message); }
}
const avoirsEmis = () => (S.avoirs || []).filter(a => a.Statut !== 'Ignoré');
const avoirsDe = (dossier, periode) => avoirsEmis().filter(a => String(a.Dossier) === String(dossier) && (!periode || a.Periode === periode));
const ignoreAvoir = (dossier, periode) => (S.avoirs || []).find(a => a.Statut === 'Ignoré' && String(a.Dossier) === String(dossier) && a.Periode === periode);
// AV- pour un avoir, RG- pour une régularisation sans avoir (reliquat, reversement ou complément seuls)
// Un numéro est une pièce comptable (P40) : unique, et jamais redonné. Le plus grand numéro attribué est gardé dans un compteur (réglage
// « compteur_avoirs » de Pension_parametres, par préfixe et par année : { "AV-2026": 12 }) : supprimer le dernier avoir ne libère pas son numéro.
// L'année des numéros est celle du début de la première période des tarifs (anneeDebutTarifs, module 11). P101 (alpha 0.73.13) : les titres et les
// noms de fichiers des avoirs prennent l'année de la date de rentrée, mais pas les numéros : une série « AV-2026-… » commencée continue jusqu'au
// bout, sans changer d'année en cours d'année. Les numéros déjà donnés ne sont jamais réécrits, et le suivant reste unique (P40 : jamais redonné).
const CLE_COMPTEUR_AVOIRS = 'compteur_avoirs';
const numeroAvoirMax = (liste, prefixe, an) => Math.max(0, ...liste.map(a => (new RegExp(`^${prefixe}-${an}-(\\d+)$`).exec(a.Numero || '') || [])[1]).filter(Boolean).map(Number));
const compteurAvoirsSur = v => { let c = v; if (typeof v === 'string') { try { c = JSON.parse(v || '{}'); } catch (e) { c = {}; } }
  return Object.fromEntries(Object.entries(c && typeof c === 'object' && !Array.isArray(c) ? c : {}).filter(([k, n]) => /^(AV|RG)-\d{4}$/.test(k) && Number.isInteger(n) && n >= 0)); };
const numeroAvoir = (prefixe, an, n) => `${prefixe}-${an}-${String(n).padStart(3, '0')}`;
// Numéro proposé d'après ce que le widget a chargé : provisoire, le vrai numéro est fixé par creerAvoirNumerote au moment d'écrire
function prochainNumeroAvoir(prefixe = 'AV') {
  const an = anneeDebutTarifs(), n = Math.max(numeroAvoirMax(S.avoirs || [], prefixe, an), compteurAvoirsSur(S.compteurAvoirs)[`${prefixe}-${an}`] || 0);
  return numeroAvoir(prefixe, an, n + 1);
}
// Création d'un avoir numéroté (P40) : la liste et le compteur sont relus juste avant d'écrire, le numéro est calculé puis écrit, et l'on vérifie
// qu'il n'existe qu'une fois. Deux agents en même temps : le plus ancien des deux avoirs garde le numéro, l'autre poste renumérote le sien.
// Le compteur est écrit hors « Annuler » : annuler la création ne rend pas le numéro. Renvoie le numéro définitif.
async function creerAvoirNumerote(l, libelle) {
  const prefixe = /^RG-/.test(l.Numero || '') ? 'RG' : 'AV', an = anneeDebutTarifs(), cle = `${prefixe}-${an}`;
  await assurerTableAvoirs(); await assurerTablesPension();
  const lire = async () => { const tables = await listerTables();
    const avoirs = tables.includes(T_AVO) ? enLignes(await grist.docApi.fetchTable(T_AVO)) : [];
    let par = null; if (tables.includes(T_PAR)) { try { par = enLignes(await grist.docApi.fetchTable(T_PAR)).find(r => r.Cle === CLE_COMPTEUR_AVOIRS) || null; } catch (e) { par = null; } }
    return { avoirs, par, c: compteurAvoirsSur(par ? par.Valeur : {}), tablePar: tables.includes(T_PAR) }; };
  const suivant = ({ avoirs, c }) => Math.max(numeroAvoirMax(avoirs, prefixe, an), c[cle] || 0) + 1;
  // compteur : jamais abaissé ; un échec (table de réglages refusée) n'empêche pas l'avoir, le numéro reste alors protégé par la liste seule
  const noter = async ({ par, c, tablePar }, n) => { if (!tablePar || (c[cle] || 0) >= n) return; const Valeur = JSON.stringify({ ...c, [cle]: n });
    try { await appliquerActions([par ? ['UpdateRecord', T_PAR, par.id, { Valeur }] : ['AddRecord', T_PAR, null, { Cle: CLE_COMPTEUR_AVOIRS, Valeur }]], { sansAnnulation: true, sansCorbeille: true }); S.compteurAvoirs = { ...c, [cle]: n }; }
    catch (e) { console.warn('Compteur des avoirs non enregistré :', e.message); } };
  let vu = await lire(), n = suivant(vu);
  const r = await appliquerActions([['AddRecord', T_AVO, null, { ...l, Numero: numeroAvoir(prefixe, an, n) }]], { libelle });
  const id = (r && r.retValues || [])[0];
  await noter(vu, n);
  // l'avoir est écrit : à partir d'ici, plus de rejet (un second clic créerait un deuxième avoir). Une relecture qui échoue laisse le numéro écrit
  try { for (let essai = 0; essai < 3; essai++) {
    vu = await lire();
    const memes = vu.avoirs.filter(a => a.Numero === numeroAvoir(prefixe, an, n)).sort((a, b) => a.id - b.id);
    if (memes.length <= 1 || !id || memes[0].id === id) break;   // seul, ou le plus ancien : ce numéro est le mien
    const n2 = suivant(vu);
    await appliquerActions([['UpdateRecord', T_AVO, id, { Numero: numeroAvoir(prefixe, an, n2) }]], { sansAnnulation: true, sansCorbeille: true });
    n = n2;   // retenu seulement une fois écrit
    await noter(vu, n);
  } } catch (e) { console.warn('Numéro d’avoir non revérifié :', e.message); S.avoirNonVerifie = true; }
  return numeroAvoir(prefixe, an, n);
}
// Propositions : pour chaque trimestre verrouillé, montant facturé (figé) − montant dû aujourd'hui − avoirs déjà émis
function propositionsAvoirs(base) {
  const tri = S.tarifs.trimestres, L = [];
  base.forEach(x => tri.forEach((t, k) => {
    const f = x.figes[k]; if (!f) return;
    const dossier = String(x.e[COL.dossier]), facture = r2(nombre(f.l.total)), du = r2(nombre(x.calc.lignes[k].total));
    // Boursier : la bourse est recalculée par le service des bourses. Avoir = facturé − (pension due hors bourse − bourse recalculée) − avoirs déjà émis
    const bourseCalc = r2(nombre(x.calc.lignes[k].bourse)), duHB = r2(du + bourseCalc), bourseFact = r2(nombre(f.l.bourse));
    // bourse à retenir : la dernière bourse recalculée déjà saisie dans une régularisation, sinon celle du calcul de pension
    const derniere = avoirsDe(dossier, t.nom).filter(a => !vide(a.Bourse_recalculee)).pop();
    const bourseDue = derniere ? r2(nombre(derniere.Bourse_recalculee)) : bourseCalc, duNet = r2(duHB - bourseDue);
    const dj = dejaRegul(dossier, t.nom), deja = dj.avoir, z0 = repartirRegul(facture, dj, duNet), ecart = r2(-z0.delta);
    if (ecart < seuilAvoir()) return;
    const dem = x.e[P.statut] === DEMISSION;
    L.push({ x, k, periode: t.nom, lot: f.v.Lot, facture, du: duNet, duHB, bourseFact, bourseDue, boursier: boursier(x.e) || bourseFact > 0, deja, dj, z0, ecart, demission: dem, ignore: ignoreAvoir(dossier, t.nom),
      motif: (() => { const dû = boursier(x.e) || bourseFact > 0 ? `pension due ${eur(duHB)} hors bourse` : `dû ${eur(du)}`;
        return dem ? `Démission${x.e[P.sortie] ? ` le ${x.e[P.sortie]}` : ''} : ${t.nom} facturé ${eur(facture)}, ${dû}` : `Montant ${t.nom} revu à la baisse : facturé ${eur(facture)}, ${dû}`; })() });
  }));
  return L;
}

// Détail d'une régularisation (sous le montant de l'avoir)
const lignesRegul = z => ['reliquat', 'reversement', 'complement'].filter(k => z[k]).map(k => `${LIB_REGUL[k]} : ${eur(z[k])}`);
function vueAvoirs(base, ongletsP) {
  const tri = S.tarifs.trimestres, peut = peutModifier('Intendance');
  const toutes = propositionsAvoirs(base), filtre = S.avFiltre || 'demissions';
  const visibles = toutes.filter(p => (filtre === 'ignorees' ? p.ignore : !p.ignore) && (filtre !== 'demissions' || p.demission));
  const nb = { demissions: toutes.filter(p => !p.ignore && p.demission).length, baisses: toutes.filter(p => !p.ignore).length, ignorees: toutes.filter(p => p.ignore).length };
  const emis = [...avoirsEmis()].sort((a, b) => String(b.Numero || '').localeCompare(String(a.Numero || '')));
  const total = r2(emis.reduce((s, a) => s + nombre(a.Montant), 0)), aTrans = emis.filter(a => a.Statut !== 'Transmis');
  const nomX = x => nomPrenomEleve(x.e);
  // Élèves figés dans un lot verrouillé, pour un avoir saisi à la main
  const figes = base.flatMap(x => tri.map((t, k) => x.figes[k] ? { x, k, t } : null).filter(Boolean));
  $('#vue').innerHTML = `<div class="page" style="max-width:1300px">
    <div class="actions" style="margin-bottom:12px"><h1 style="margin:0">Pensions ${esc(anneeScolaire())}</h1></div>
    ${ongletsP}
    <p class="intro">Un lot verrouillé ne se modifie plus : ce qui a été facturé en trop se rend par un <strong>avoir</strong>. Le widget compare, pour chaque trimestre verrouillé,
      le montant facturé et le montant dû aujourd’hui (après une démission, par exemple). Crée l’avoir, ou ignore la proposition si rien n’est à rendre.</p>
    <section class="graphe" style="margin-bottom:18px"><div class="actions" style="margin-bottom:8px"><h2 style="margin:0">À traiter</h2>
      <div class="bascule" role="group" aria-label="Propositions">${[['demissions', `Démissions (${nb.demissions})`], ['baisses', `Toutes les baisses (${nb.baisses})`], ['ignorees', `Ignorées (${nb.ignorees})`]].map(([k, l]) =>
        `<button data-av-filtre="${k}" aria-pressed="${filtre === k}">${l}</button>`).join('')}</div></div>
      <div class="conteneur-table"><table class="travail"><thead><tr><th>Élève</th><th>Trimestre et lot</th><th class="montant">Facturé</th><th class="montant">Dû aujourd’hui</th><th>Bourse recalculée</th><th class="montant">Avoirs émis</th><th>Avoir et régularisation</th><th>Motif et décision</th></tr></thead>
      <tbody>${visibles.map((p, i) => `<tr>
        <td class="s"><button class="lien-eleve" data-fiche-av="${idSur(p.x.e.id)}"><strong>${esc(maj(p.x.e[COL.nom]))}</strong>&nbsp;${esc(p.x.e[COL.prenom] || '')}</button>
          <div class="note" style="margin:0">${esc(courtClasse(p.x.e[COL.classe] || ''))}${p.demission ? ' · démissionnaire' : ''}</div></td>
        <td class="s">${esc(p.periode)}<div class="note" style="margin:0">🔒 ${esc(libelleLot(p.lot))}</div></td>
        <td class="montant">${eur(p.facture)}${p.bourseFact ? `<div class="note" style="margin:0">dont bourse − ${eur(p.bourseFact)}</div>` : ''}</td>
        <td class="montant">${p.boursier ? `${eur(p.duHB)}<div class="note" style="margin:0">hors bourse</div>` : eur(p.du)}</td>
        <td class="s">${!p.boursier ? '<span class="note" style="margin:0">non boursier</span>' : p.ignore ? '–' : `<input type="text" inputmode="decimal" data-av-bourse="${i}" value="${esc(String(p.bourseDue).replace('.', ','))}" style="width:80px;text-align:right" aria-label="Bourse recalculée pour le trimestre"> €
          <div class="note" style="margin:0">service des bourses</div>`}</td>
        <td class="montant">${p.deja ? eur(p.deja) : '–'}${['reliquat', 'reversement', 'complement'].filter(c => p.dj[c]).map(c => `<div class="note" style="margin:0">${c === 'reliquat' ? 'reliquat versé' : c === 'reversement' ? 'reversement' : 'complément'} ${eur(p.dj[c])}</div>`).join('')}</td>
        <td class="s" style="white-space:normal;min-width:120px;max-width:150px">${p.ignore ? `<span class="note" style="margin:0">ignorée${p.ignore.Cree_par ? ` par ${esc(String(p.ignore.Cree_par).replace(/\s*\(.*$/, ''))}` : ''}</span>` : `<input type="text" data-av-montant="${i}" value="${esc(String(p.z0.avoir).replace('.', ','))}" style="width:80px;text-align:right" aria-label="Montant de l’avoir"> €
          <div class="motifs-cas" data-av-regul="${i}" style="margin:4px 0 0">${lignesRegul(p.z0).map(esc).join('<br>')}</div>`}</td>
        <td class="s" style="white-space:normal;min-width:200px">${p.ignore ? esc(p.ignore.Motif || '') : `<textarea data-av-motif="${i}" rows="3" style="width:100%;min-width:190px">${esc(p.motif)}</textarea>`}
          <div class="actions" style="margin-top:6px;gap:6px">${!peut ? '' : p.ignore ? `<button class="bouton second petit" data-av-retablir="${idSur(p.ignore.id)}">Rétablir</button>`
          : `<button class="bouton petit" data-av-creer="${i}">Enregistrer</button><button class="bouton second petit" data-av-ignorer="${i}">Ignorer</button>`}</div></td></tr>`).join('')
        || `<tr><td colspan="8" class="vide">${filtre === 'ignorees' ? 'Aucune proposition ignorée.' : filtre === 'demissions' ? 'Aucune démission dans un lot verrouillé qui appelle un avoir.' : 'Aucun montant verrouillé à rendre.'}</td></tr>`}</tbody></table></div>
      ${filtre === 'demissions' && nb.baisses > nb.demissions ? `<p class="note">${nb.baisses - nb.demissions} autre${nb.baisses - nb.demissions > 1 ? 's' : ''} baisse${nb.baisses - nb.demissions > 1 ? 's' : ''} (changement de régime, bourse, remise…) dans « Toutes les baisses ».</p>` : ''}
    </section>
    <section class="graphe"><div class="actions" style="margin-bottom:8px"><h2 style="margin:0">Avoirs et régularisations émis (${emis.length})</h2>
      <span class="note" style="margin:0">${eur(total)} au total${[['Reliquat_bourse', 'reliquats de bourse à verser'], ['Reversement_bourse', 'reversements de bourse dus'], ['Complement_pension', 'compléments à facturer']].map(([c, l]) => { const t = r2(emis.reduce((s, a) => s + nombre(a[c]), 0)); return t ? `, ${eur(t)} de ${l}` : ''; }).join('')} · ${aTrans.length} à transmettre à l’agence comptable</span><span style="flex:1"></span>
      <button class="bouton second" id="av-csv">CSV</button><button class="bouton second" id="av-pdf-liste">PDF de la liste</button>
      ${aTrans.length ? `<button class="bouton second" id="av-pdf-trans">PDF des avoirs à transmettre (${aTrans.length})</button>` : ''}</div>
      <div class="conteneur-table"><table class="travail"><thead><tr><th>N°</th><th>Élève</th><th>Trimestre et lot</th><th>Tiers payeur</th><th class="montant">Montant</th><th>Motif</th><th>Statut</th><th></th></tr></thead>
      <tbody>${emis.map(a => `<tr><td class="s"><strong>${esc(a.Numero || '')}</strong><div class="note" style="margin:0">${esc(dateHeure(a.Cree_le))} · ${esc(String(a.Cree_par || '').replace(/\s*\(.*$/, ''))}</div></td>
        <td class="s">${esc(a.Eleve || '')}<div class="note" style="margin:0">${esc(courtClasse(a.Classe || ''))}</div></td><td class="s">${esc(a.Periode || '')}<div class="note" style="margin:0">${esc(libelleLot(a.Lot || ''))}</div></td>
        <td class="s">${esc(a.Tiers || '')}<div class="note" style="margin:0">${esc(libMode(a.Mode || ''))}</div></td><td class="montant"><strong>${nombre(a.Montant) ? eur(nombre(a.Montant)) : '–'}</strong></td>
        <td class="s" style="white-space:normal;min-width:180px;max-width:280px">${esc(a.Motif || '')}${!vide(a.Bourse_recalculee) ? `<div class="note" style="margin:0">bourse : ${eur(nombre(a.Bourse_facturee))} facturée → ${eur(nombre(a.Bourse_recalculee))} recalculée</div>` : ''}${lignesRegul({ reliquat: nombre(a.Reliquat_bourse), reversement: nombre(a.Reversement_bourse), complement: nombre(a.Complement_pension) }).map(t => `<div class="motifs-cas" style="margin:2px 0 0">${esc(t)}</div>`).join('')}</td>
        <td class="s">${peut ? `<select data-av-statut="${idSur(a.id)}">${STATUTS_AVOIR.map(s => `<option ${(a.Statut || 'À transmettre') === s ? 'selected' : ''}>${s}</option>`).join('')}</select>` : esc(a.Statut || 'À transmettre')}
          ${a.Transmis_le ? `<div class="note" style="margin:0">le ${esc(a.Transmis_le)}</div>` : ''}</td>
        <td style="white-space:nowrap"><button class="bouton second petit" data-av-pdf="${idSur(a.id)}">PDF</button>${peut && a.Statut !== 'Transmis' ? ` <button class="retirer" data-av-suppr="${idSur(a.id)}" title="Supprimer cet avoir">✕</button>` : ''}</td></tr>`).join('')
        || '<tr><td colspan="8" class="vide">Aucun avoir émis.</td></tr>'}</tbody></table></div>
      ${peut ? `<details style="margin-top:12px"><summary>Créer un avoir à la main</summary>
        <div class="actions" style="margin-top:8px;align-items:flex-end">
          <label class="champ"><div class="lbl">Élève et trimestre verrouillé</div><select id="av-m-sel" style="min-width:320px"><option value="">Choisir…</option>${figes.map(({ x, k, t }) =>
            `<option value="${idSur(x.e.id)}|${k}">${esc(nomX(x))} · ${esc(t.nom)} (${esc(libelleLot(x.figes[k].v.Lot))}, ${eur(x.figes[k].l.total)})</option>`).join('')}</select></label>
          <label class="champ"><div class="lbl">Montant (€)</div><input type="text" id="av-m-montant" style="width:100px"></label>
          <label class="champ"><div class="lbl">Bourse recalculée (€, boursiers)</div><input type="text" id="av-m-bourse" style="width:110px" placeholder="facultatif"></label>
          <label class="champ"><div class="lbl">Reliquat de bourse à verser (€)</div><input type="text" id="av-m-reliquat" style="width:110px" placeholder="facultatif"></label>
          <label class="champ"><div class="lbl">Reversement de bourse dû (€)</div><input type="text" id="av-m-reversement" style="width:110px" placeholder="facultatif"></label>
          <label class="champ"><div class="lbl">Complément à facturer (€)</div><input type="text" id="av-m-complement" style="width:110px" placeholder="facultatif"></label>
          <label class="champ" style="flex:1"><div class="lbl">Motif</div><input type="text" id="av-m-motif" style="width:100%" placeholder="ex. erreur de remise de stage"></label>
          <button class="bouton" id="av-m-creer">Créer l’avoir</button></div></details>` : ''}
    </section></div>`;

  $('#vue').querySelectorAll('[data-pvue]').forEach(b => b.addEventListener('click', () => { S.pVue = b.dataset.pvue; vuePension(); }));
  $('#vue').querySelectorAll('[data-av-filtre]').forEach(b => b.addEventListener('click', () => { S.avFiltre = b.dataset.avFiltre; vuePension(); }));
  $('#vue').querySelectorAll('[data-fiche-av]').forEach(b => b.addEventListener('click', () => ouvrirFiche(Number(b.dataset.ficheAv))));
  const agir = async (actions, msg) => { try { await assurerTableAvoirs(); await appliquerActions(actions, { libelle: msg }); await chargerAvoirs(); etat(msg); vuePension(); }
    catch (err) { erreur('Action impossible (droits insuffisants ?) : ' + err.message); } };
  // Avoir ou régularisation : le numéro définitif est attribué à l'écriture (P40), le message le reprend
  // la liste est relue et la page redessinée dans tous les cas : un avoir créé apparaît toujours, même si la suite a échoué (pas de second clic à tort)
  const creer = async (l, message) => { let fait = ''; S.avoirNonVerifie = false;
    try { const numero = await creerAvoirNumerote(l, message(l.Numero)); fait = message(numero) + (S.avoirNonVerifie ? ' (numéro non revérifié : contrôle la liste des avoirs)' : ''); }
    catch (err) { erreur('Action impossible (droits insuffisants ?) : ' + err.message); }
    finally { S.avoirNonVerifie = false; try { await chargerAvoirs(); } catch (e) { /* liste non relue : la page garde ce qu'elle avait */ } if (fait) etat(fait); vuePension(); } };
  const colsBourse = COLS_BOURSE_AVOIR.every(c => (S.avoirsCols || []).includes(c));
  const ligneAvoir = (x, k, montant, motif, statut = 'À transmettre', bourseRecalc = null, z = {}) => {
    const t = tri[k], f = x.figes[k], bF = r2(nombre(f.l.bourse)), lc = x.calc.lignes[k];
    const du = bourseRecalc === null ? r2(nombre(lc.total)) : r2(nombre(lc.total) + nombre(lc.bourse) - bourseRecalc);
    const l = { Numero: statut === 'Ignoré' ? '' : prochainNumeroAvoir(montant > 0 ? 'AV' : 'RG'), Dossier: String(x.e[COL.dossier]), Eleve: nomX(x), Classe: x.e[COL.classe] || '', Periode: t.nom, Lot: f.v.Lot,
      Tiers: x.pay.tiers.nom || '', Mode: codeMode(x.pay) || '', Montant_facture: String(r2(nombre(f.l.total))), Montant_du: String(du),
      Montant: String(montant), Motif: motif, Statut: statut };
    const autres = [['Reliquat_bourse', z.reliquat], ['Reversement_bourse', z.reversement], ['Complement_pension', z.complement]];
    if (bourseRecalc !== null || autres.some(([, v]) => v)) {
      // sans les colonnes de bourse (installation à compléter), l'information est gardée dans le motif
      if (colsBourse) { l.Bourse_facturee = String(bF); l.Bourse_recalculee = bourseRecalc === null ? '' : String(bourseRecalc); autres.forEach(([c, v]) => { l[c] = v ? String(v) : ''; }); }
      else l.Motif = [motif, bourseRecalc !== null ? `bourse ${eur(bF)} → ${eur(bourseRecalc)}` : '', ...lignesRegul(z)].filter(Boolean).join(' ; ');
    }
    return l;
  };
  // Saisie de la bourse recalculée : le montant de l'avoir proposé se met à jour
  const regulDe = (p, i) => { const ib = $(`[data-av-bourse="${i}"]`), bR = p.boursier && ib ? r2(nombre(ib.value)) : null;
    return { bR, z: repartirRegul(p.facture, p.dj, bR === null ? p.du : r2(p.duHB - bR)) }; };
  $('#vue').querySelectorAll('[data-av-bourse]').forEach(inp => inp.addEventListener('input', () => {
    const i = Number(inp.dataset.avBourse), p = visibles[i], { bR: b, z } = regulDe(p, i);
    const champ = $(`[data-av-montant="${i}"]`); if (champ) champ.value = String(z.avoir).replace('.', ',');
    const rq = $(`[data-av-regul="${i}"]`); if (rq) rq.innerHTML = lignesRegul(z).map(esc).join('<br>');
    const motif = $(`[data-av-motif="${i}"]`);
    if (motif && !motif.dataset.touche) motif.value = `${p.motif}${b !== p.bourseFact ? ` ; bourse recalculée ${eur(b)} au lieu de ${eur(p.bourseFact)}` : ''}`;
  }));
  $('#vue').querySelectorAll('[data-av-motif]').forEach(inp => inp.addEventListener('input', () => { inp.dataset.touche = '1'; }));
  $('#vue').querySelectorAll('[data-av-creer]').forEach(b => b.addEventListener('click', () => {
    const i = Number(b.dataset.avCreer), p = visibles[i], m = r2(nombre($(`[data-av-montant="${i}"]`).value)), { bR, z } = regulDe(p, i);
    if (bR !== null && bR < 0) return erreur('La bourse recalculée ne peut pas être négative.');
    const plafond = Math.max(0, r2(Math.max(0, p.facture) - p.deja));
    if (m < 0) return erreur('Le montant de l’avoir ne peut pas être négatif.');
    if (m > plafond) return erreur(`L’avoir ne peut pas dépasser le montant facturé${p.deja ? ', moins les avoirs déjà émis' : ''} (${eur(plafond)}). Le surplus éventuel de bourse est un reliquat à verser à la famille.`);
    // si le montant de l'avoir a été réduit à la main, la différence n'est pas reportée ailleurs
    const zz = { ...z, avoir: m };
    if (!(m > 0) && !zz.reliquat && !zz.reversement && !zz.complement) return erreur('Rien à régulariser : avoir à 0 et aucun reliquat, reversement ou complément.');
    const l = ligneAvoir(p.x, p.k, m, $(`[data-av-motif="${i}"]`).value.trim() || p.motif, 'À transmettre', bR, zz);
    creer(l, numero => `${m > 0 ? `Avoir ${numero} créé : ${eur(m)}` : `Régularisation ${numero} créée`}${lignesRegul(zz).length ? ` (${lignesRegul(zz).join(', ')})` : ''}`);
  }));
  $('#vue').querySelectorAll('[data-av-ignorer]').forEach(b => b.addEventListener('click', () => {
    const i = Number(b.dataset.avIgnorer), p = visibles[i];
    agir([['AddRecord', T_AVO, null, ligneAvoir(p.x, p.k, 0, `Ignorée : ${p.motif}`, 'Ignoré')]], 'Proposition d’avoir ignorée');
  }));
  $('#vue').querySelectorAll('[data-av-retablir]').forEach(b => b.addEventListener('click', () => agir([['RemoveRecord', T_AVO, Number(b.dataset.avRetablir)]], 'Proposition rétablie')));
  $('#vue').querySelectorAll('[data-av-statut]').forEach(s => s.addEventListener('change', () => agir([['UpdateRecord', T_AVO, Number(s.dataset.avStatut),
    { Statut: s.value, Transmis_le: s.value === 'Transmis' ? new Date().toLocaleDateString('fr-FR') : '' }]], `Avoir marqué « ${s.value} »`)));
  $('#vue').querySelectorAll('[data-av-suppr]').forEach(b => b.addEventListener('click', () => {
    if (!b.dataset.conf) { b.dataset.conf = '1'; b.textContent = 'Confirmer'; b.classList.add('danger'); return; }
    agir([['RemoveRecord', T_AVO, Number(b.dataset.avSuppr)]], 'Avoir supprimé');
  }));
  $('#vue').querySelectorAll('[data-av-pdf]').forEach(b => b.addEventListener('click', () => pdfAvoirs([emis.find(a => a.id === Number(b.dataset.avPdf))])));
  if ($('#av-pdf-trans')) $('#av-pdf-trans').addEventListener('click', () => pdfAvoirs(aTrans));
  $('#av-csv').addEventListener('click', () => telechargerCSV(`Avoirs_pensions_${anneeRentree()}`, ['Numéro', 'Créé le', 'Créé par', 'Élève', 'Classe', 'Trimestre', 'Lot', 'Tiers payeur', 'Mode', 'Facturé', 'Dû', 'Bourse facturée', 'Bourse recalculée', 'Avoir', 'Reliquat de bourse à verser', 'Reversement de bourse dû', 'Complément à facturer', 'Motif', 'Statut', 'Transmis le'],
    emis.map(a => [a.Numero, dateHeure(a.Cree_le), a.Cree_par, a.Eleve, a.Classe, a.Periode, libelleLot(a.Lot || ''), a.Tiers, libMode(a.Mode || ''), a.Montant_facture, a.Montant_du, a.Bourse_facturee || '', a.Bourse_recalculee || '', a.Montant, a.Reliquat_bourse || '', a.Reversement_bourse || '', a.Complement_pension || '', a.Motif, a.Statut, a.Transmis_le || ''])));
  $('#av-pdf-liste').addEventListener('click', () => exporterPDF({ modele: 'avoirs-liste', nom: `Avoirs pensions ${anneeRentree()}`, titre: `Avoirs sur pensions ${anneeScolaire()}`,
    sousTitre: `${emis.length} avoirs · ${eur(total)} · au ${new Date().toLocaleDateString('fr-FR')}`, paysage: true,
    sections: [{ entetes: ['N°', 'Élève', 'Classe', 'Trimestre', 'Lot', 'Tiers payeur', 'Montant', 'Motif', 'Statut'], droite: [6],
      lignes: emis.map(a => [a.Numero, a.Eleve, courtClasse(a.Classe || ''), a.Periode, libelleLot(a.Lot || ''), a.Tiers, eur(nombre(a.Montant)), a.Motif, a.Statut]),
      pied: ['Total', '', '', '', '', '', eur(total), '', ''], largeurs: { 0: 24, 6: 22, 8: 24 } }] }));
  if ($('#av-m-creer')) $('#av-m-creer').addEventListener('click', () => {
    const [id, k] = ($('#av-m-sel').value || '').split('|').map(Number), x = base.find(y => y.e.id === id), m = r2(nombre($('#av-m-montant').value));
    if (!x) return erreur('Choisis l’élève et le trimestre.');
    const zz = { avoir: m, reliquat: r2(nombre($('#av-m-reliquat').value)), reversement: r2(nombre($('#av-m-reversement').value)), complement: r2(nombre($('#av-m-complement').value)) };
    if ([m, zz.reliquat, zz.reversement, zz.complement].some(v => v < 0)) return erreur('Les montants ne peuvent pas être négatifs.');
    if (!(m > 0) && !zz.reliquat && !zz.reversement && !zz.complement) return erreur('Indique un montant d’avoir, de reliquat, de reversement ou de complément.');
    const plafond = Math.max(0, r2(Math.max(0, nombre(x.figes[k].l.total)) - avoirsDe(x.e[COL.dossier], tri[k].nom).reduce((s, a) => s + nombre(a.Montant), 0)));
    if (m > plafond) return erreur(`L’avoir ne peut pas dépasser le montant facturé, moins les avoirs déjà émis (${eur(plafond)}). Mets le surplus de bourse dans « Reliquat de bourse à verser ».`);
    const bm = $('#av-m-bourse').value.trim();
    const l = ligneAvoir(x, k, m, $('#av-m-motif').value.trim() || 'Régularisation de pension', 'À transmettre', bm ? r2(nombre(bm)) : null, zz);
    creer(l, numero => `${m > 0 ? `Avoir ${numero} créé : ${eur(m)}` : `Régularisation ${numero} créée`}`);
  });
}

// ----- PDF : un avoir par page (document à joindre à la comptabilité) -----
async function pdfAvoirs(liste, { apercu = false, modeleForce = null } = {}) {
  liste = liste.filter(Boolean); if (!liste.length) return;
  try {
    if (!apercu) etat('Préparation des avoirs…'); await chargerJsPDF(); const M = modeleForce ? { ...modeleForce, commun: communModeles() } : await modelePDF('avoir');
    // P120 : fabriqué par pdfAvecPolice (une seconde fois, avec la police complète, si un texte en a besoin)
    const doc = await pdfAvecPolice(() => {
      const doc = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' }), W = 210, mg = 18;
      liste.forEach((a, i) => {
        if (i) doc.addPage();
        const vars = { ...varsModele(), numero: a.Numero || '', eleve: a.Eleve || '', classe: a.Classe || '', trimestre: a.Periode || '', lot: libelleLot(a.Lot || ''), tiers: a.Tiers || '',
          montant: eur(nombre(a.Montant)), reliquat_bourse: nombre(a.Reliquat_bourse) ? eur(nombre(a.Reliquat_bourse)) : '',
          reversement_bourse: nombre(a.Reversement_bourse) ? eur(nombre(a.Reversement_bourse)) : '', complement_pension: nombre(a.Complement_pension) ? eur(nombre(a.Complement_pension)) : '', facture: eur(nombre(a.Montant_facture)), du: eur(nombre(a.Montant_du)), motif: a.Motif || '',
          bourse_facturee: a.Bourse_facturee ? eur(nombre(a.Bourse_facturee)) : '', bourse_recalculee: a.Bourse_recalculee ? eur(nombre(a.Bourse_recalculee)) : '' };
        let y = enteteCourrier(doc, M);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.setTextColor(...couleurModele(M)); doc.text(pdfTexte(nombre(a.Montant) ? remplirModele(M.titre || 'AVOIR N° {numero}', vars) : `RÉGULARISATION N° ${vars.numero}`), mg, y + 6); y += 14;
        doc.setTextColor(20); doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
        const infos = [['Élève', `${vars.eleve}${vars.classe ? ` (${vars.classe})` : ''}`], ['Tiers payeur', vars.tiers], ['Trimestre', vars.trimestre], ['Facture d’origine', vars.lot],
          ['Montant facturé', vars.facture],
          ...(!vide(a.Bourse_recalculee) ? [['Bourse déduite sur la facture', eur(nombre(a.Bourse_facturee))], ['Bourse recalculée', eur(nombre(a.Bourse_recalculee))]] : []),
          ['Montant dû', vars.du], ['Date', a.Cree_le ? dateHeure(a.Cree_le).slice(0, 10) : vars.date]];
        doc.autoTable({ startY: y, margin: { left: mg, right: mg }, theme: 'plain', body: infos.map(([l, v]) => [pdfTexte(l), pdfTexte(v)]),
          styles: { fontSize: 10, cellPadding: 1.6 }, columnStyles: { 0: { cellWidth: 45, fontStyle: 'bold', textColor: 80 } } });
        y = doc.lastAutoTable.finalY + 6;
        if (M.avant) { y = paragraphesPDF(doc, remplirModele(M.avant, vars), mg, y + 2, W - 2 * mg, { taille: 10 }); y += 4; }
        if (nombre(a.Montant)) {
          doc.setFillColor(238, 238, 248); doc.rect(mg, y, W - 2 * mg, 16, 'F');
          doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(20); doc.text(pdfTexte('Montant de l’avoir'), mg + 4, y + 10);
          doc.text(pdfTexte(vars.montant), W - mg - 4, y + 10, { align: 'right' }); y += 20;
        }
        const EXPL = { Reliquat_bourse: ['reliquat', 'La bourse dépasse la pension due : le surplus de bourse est versé à la famille.'],
          Reversement_bourse: ['reversement', 'Après le recalcul de la bourse, la famille a reçu trop de bourse : elle doit reverser cette somme.'],
          Complement_pension: ['complement', 'Après le recalcul de la bourse, la pension due n’est plus couverte : ce complément est à facturer à la famille.'] };
        Object.entries(EXPL).forEach(([c, [k, texte]]) => {
          if (!nombre(a[c])) return;
          doc.setFillColor(255, 244, 229); doc.rect(mg, y, W - 2 * mg, 14, 'F'); doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(20);
          doc.text(pdfTexte(LIB_REGUL[k]), mg + 4, y + 9); doc.text(pdfTexte(eur(nombre(a[c]))), W - mg - 4, y + 9, { align: 'right' }); y += 18;
          doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(90);
          y = paragraphesPDF(doc, texte, mg, y, W - 2 * mg, { taille: 8.5 }) + 2; doc.setTextColor(20);
        });
        y += 4;
        doc.setFont('helvetica', 'normal'); doc.setFontSize(10); y = paragraphesPDF(doc, `Motif : ${vars.motif}`, mg, y, W - 2 * mg, { taille: 10 }) + 6;
        if (M.apres) y = paragraphesPDF(doc, remplirModele(M.apres, vars), mg, y + 4, W - 2 * mg, { taille: 10 });
        piedCourrier(doc, M);
      });
      return doc;
    });
    if (apercu) return { buffer: doc.output('arraybuffer'), pages: doc.internal.getNumberOfPages() };
    doc.save(`${nomDeFichier(liste.length === 1 ? `Avoir ${liste[0].Numero}` : `Avoirs ${liste.length}`)}.pdf`); etat(`${liste.length} avoir${liste.length > 1 ? 's' : ''} édité${liste.length > 1 ? 's' : ''}`);
  } catch (err) { if (apercu) throw err; etat(''); erreur(`Édition impossible : ${err.message}`); }
}
