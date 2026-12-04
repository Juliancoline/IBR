// =====================================================================
// 19. Secrétariat : conseil de discipline (composition, séances, convocations en publipostage)
// =====================================================================
const T_DMEM = 'Discipline_membres', T_DCON = 'Discipline_conseils', T_PSEC = 'Parametres_secretariat';
const QUALITES = ['Président(e)', 'Membre de droit', 'Représentant(e) élu(e) du personnel enseignant et de surveillance', 'Représentant(e) élu(e) du personnel non enseignant',
  'Représentant(e) élu(e) des parents d’élèves', 'Représentant(e) élu(e) des élèves'];
const CIVILITES = ['Mme', 'M.'];
// Paramètres de départ : vides, repris de l'établissement (Administration › Premiers pas) quand c'est possible
const paramDiscDefaut = () => ({ ville: ETAB.ville || '', references: '', etablissement: ETAB.nom ? `l’établissement ${ETAB.nom}` : '',
  signataireFonction: 'Le chef d’établissement', signataireNom: '', cpe: '', salles: ['Salle du conseil'], chapitres: [],
  pied: [ETAB.nom, ...String(ETAB.adresse || '').split('\n')].map(x => String(x || '').trim()).filter(Boolean), logos: {}, suiviPar: '' });
// Logos relus de Grist (paramètres de discipline, réglages communs des modèles) : seule une image « data:…;base64,… », celle que produit
// le choix d'un fichier, est gardée (ni adresse web, ni guillemet) ; largeur et hauteur forcées en nombres.
// alpha 0.73.5 (constat 68) : PNG, JPEG, GIF ou WebP seulement (ni SVG ni autre type), 600 000 caractères au plus ; une adresse http(s)
// ne doit jamais atteindre jsPDF (qui irait la chercher) ni une balise <img>. Une image déjà vérifiée n'est pas relue (publipostage).
// LOGO_MAX vaut 1 500 000 caractères (fichier d'environ 1,1 Mo) pour garder les logos enregistrés avant la limite d'envoi de 400 Ko ; le danger visé
// est l'adresse web, pas la taille. Les types mal déclarés par le système (image/jpg, image/pjpeg, image/x-png) sont ramenés au bon (normImage).
const DATA_IMAGE = /^data:image\/(?:png|jpeg|gif|webp);base64,[A-Za-z0-9+/]+={0,2}$/, LOGO_MAX = 1500000, _imagesVerifiees = new Set();
const normImage = v => typeof v === 'string' ? v.replace(/^data:image\/(?:jpg|pjpeg)(?=;base64,)/i, 'data:image/jpeg').replace(/^data:image\/x-png(?=;base64,)/i, 'data:image/png') : v;
const imageSure = v => typeof v === 'string' && v.length <= LOGO_MAX && (_imagesVerifiees.has(v) || (DATA_IMAGE.test(v) && !!_imagesVerifiees.add(v)));
const LOGOS_CLES = ['entete', 'piedGauche', 'piedDroit'];
function logosSurs(l) {
  const out = {}, dim = v => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0; };
  if (estDicoJSON(l)) LOGOS_CLES.forEach(k => { const x = l[k], d = estDicoJSON(x) ? normImage(x.data) : null; if (imageSure(d)) out[k] = { data: d, w: dim(x.w), h: dim(x.h) }; });
  return out;
}
// Logos enregistrés mais écartés par logosSurs (adresse web, SVG, type inconnu, trop lourd) : signalés sur la page des réglages, jamais en silence
const logosRefuses = l => estDicoJSON(l) ? LOGOS_CLES.filter(k => estDicoJSON(l[k]) && !vide(l[k].data) && !imageSure(normImage(l[k].data))) : [];
const AVIS_LOGO_REFUSE = '<p class="note" style="margin:4px 0;color:var(--rouge)">Logo enregistré trop lourd ou d’un format non pris en charge (ou adresse web) : il n’apparaît plus dans les PDF. Ré-importe-le en PNG ou JPEG de moins de 400 Ko.</p>';
// Fichier de logo choisi : rend l'image prête à enregistrer, ou affiche pourquoi elle est refusée
// Poids maximal d'un logo importé : le même pour le conseil de discipline et pour les réglages communs (P45)
const LOGO_ENVOI_MAX = 400000, MSG_LOGO_LOURD = 'Image trop lourde (plus de 400 Ko) : réduis-la avant de l’importer.';
const logoChoisi = (f, donnee) => { const d = normImage(donnee); if (imageSure(d)) return d;
  erreur(`Image non reconnue (type reçu : ${String((f && f.type) || 'inconnu').slice(0, 40)}) : choisis un fichier PNG, JPEG, GIF ou WebP.`); return ''; };
async function chargerDiscipline() {
  S.disc = { membres: [], conseils: [], param: paramDiscDefaut(), paramLigne: null, bruts: new Map() };
  try {
    const tables = await listerTables();
    if (tables.includes(T_DMEM)) S.disc.membres = enLignes(await grist.docApi.fetchTable(T_DMEM));
    // l'identifiant de la ligne Grist l'emporte sur une clé « id » du JSON ; bruts garde le texte lu, comparé à Grist avant d'enregistrer (alpha 0.73, lot 3)
    if (tables.includes(T_DCON)) S.disc.conseils = enLignes(await grist.docApi.fetchTable(T_DCON)).map(r => { let d = {}; try { d = JSON.parse(r.Donnees || '{}'); } catch (e) { /* ignoré */ }
      S.disc.bruts.set(r.id, String(r.Donnees ?? '')); return convertirDelegues({ ...(estDicoJSON(d) ? d : {}), id: r.id }); })
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    const p = await paramLire('discipline');
    let sauve = null; S.disc.paramLigne = p.ligne; if (p.valeur) { try { sauve = JSON.parse(p.valeur); } catch (e) { /* ignoré */ } }
    const D0 = S.disc.param; S.disc.param = { ...D0, ...(estDicoJSON(sauve) ? sauve : {}) };
    // chaque réglage connu ramené à son type : texte, ou liste de textes (un objet à la place ferait lever esc() à l'affichage)
    Object.keys(D0).forEach(k => { const v = S.disc.param[k]; if (k !== 'logos' && (Array.isArray(D0[k]) ? !Array.isArray(v) : typeof v !== 'string')) S.disc.param[k] = D0[k]; else if (Array.isArray(v)) S.disc.param[k] = v.filter(x => typeof x === 'string'); });
    S.disc.logosRefuses = logosRefuses(S.disc.param.logos); S.disc.param.logos = logosSurs(S.disc.param.logos);
    // P58 : voies de recours enregistrées = une liste de textes. Un document qui avait enregistré ses paramètres avant qu'elles y soient rangées
    // (ligne présente, sans voies de recours ni marque « recoursRegle ») garde le texte d'origine ; une installation neuve part du texte à compléter.
    const rec = Array.isArray(S.disc.param.recours) ? S.disc.param.recours.filter(x => typeof x === 'string' && x.trim()) : [];
    if (rec.length) S.disc.param.recours = rec; else delete S.disc.param.recours;
    S.disc.recoursAncien = !!p.ligne && estDicoJSON(sauve) && !rec.length && sauve.recoursRegle !== true;
    // P59 : un signataire enregistré ici est « propre au conseil » ; sinon celui des Réglages communs, s'il est rempli, sert de valeur par défaut
    const propre = k => estDicoJSON(sauve) && typeof sauve[k] === 'string' && !!sauve[k].trim();
    S.disc.signatairePropre = { fonction: propre('signataireFonction'), nom: propre('signataireNom') };
    // P45 : un pied enregistré ici est « propre au conseil » ; sans lui, les lettres du conseil prennent celui des réglages communs
    // (même vide : un pied vidé exprès reste vide, les lettres du conseil n'ont alors pas de pied de page)
    S.disc.piedPropre = estDicoJSON(sauve) && Array.isArray(sauve.pied);
  } catch (e) { /* non autorisé */ }
}
async function assurerTablesDiscipline() {
  if (!(await structureModifiable())) return;
  const tables = await listerTables();
  if (!tables.includes(T_DMEM)) await appliquerActions([['AddTable', T_DMEM, ['Civilite', 'Nom', 'Prenom', 'Fonction', 'Email', 'Qualite'].map(c => col(c))]]);
  if (!tables.includes(T_DCON)) { await appliquerActions([['AddTable', T_DCON, [col('Date'), col('Heure'), col('Dossier'), col('Donnees'), col('Eleve')]]]); await colonneEleveCalculee(T_DCON); }
  await assurerTableParam(T_PSEC);
}
// Logos et pied des lettres du conseil (P45) : ceux enregistrés ici s'il y en a (« propres au conseil »), sinon ceux de
// Modèles de documents › Réglages communs. Un conseil qui a déjà ses logos ou son pied ne change donc pas d'aspect.
const logosConseilPropres = () => Object.keys(logosSurs(((S.disc || {}).param || {}).logos)).length > 0;
const logosConseil = () => (logosConseilPropres() ? logosSurs(S.disc.param.logos) : logosSurs(communModeles().logos));
const piedHerite = () => { const p = communModeles().pied; return Array.isArray(p) && p.length ? p.filter(x => typeof x === 'string') : paramDiscDefaut().pied; };
const piedConseil = () => (S.disc.piedPropre ? S.disc.param.pied || [] : piedHerite());
const ordreQualite = m => { const i = QUALITES.indexOf(m.Qualite); return i < 0 ? 99 : i; };
const salutation = civ => /^m(me|lle)/i.test(civ || '') ? 'Madame' : /^m/i.test(civ || '') ? 'Monsieur' : 'Madame, Monsieur';
const civEleve = e => e[COL.civilite] === 'Mme' ? 'Mme' : e[COL.civilite] === 'M' ? 'M.' : '';
const civResp = c => c === 'Mme' ? 'Mme' : c === 'M' || c === 'M.' ? 'M.' : (c || '');
const dateLongue = iso => { if (!iso) return ''; const s = new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); return s.charAt(0).toUpperCase() + s.slice(1); };
const dateLettre = iso => iso ? new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
const heureFr = h => String(h || '').replace(':', 'h');
// Adresse sur deux lignes, en majuscules, à partir de l'adresse Démarche Numérique
function adresseLignes(v) {
  if (vide(v)) return '';
  let j = null; try { j = typeof v === 'string' ? JSON.parse(v) : v; } catch (e) { return String(v).toUpperCase(); }
  const a = (j && j.address) || {}, com = (j && j.commune) || {};
  const cp = a.postalCode || com.postalCode || '', ville = a.cityName || com.name || '';
  const cpMotif = String(cp || '@@').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');   // code postal saisi librement : pris au pied de la lettre dans l'expression (comme adrParts)
  const rue = a.streetAddress || String(a.label || (j && j.label) || '').replace(new RegExp(`\\s*,?\\s*${cpMotif}.*$`), '');
  return [rue, [cp, ville].filter(Boolean).join(' ')].filter(Boolean).join('\n').toUpperCase();
}

// ----- Destinataires d'un conseil -----
// alpha 0.73 (lot 3, proposition P7) : un délégué est repéré par son numéro de dossier (« del:<dossier> ») et non plus par son rang (« del0 »,
// « del1 »…), qui décalait cases cochées et adresses quand on en retirait un. Les anciens repères sont convertis à la lecture (réécrits au prochain enregistrement).
const cleDelegue = d => `del:${d}`;
function convertirDelegues(c) {
  if (!Array.isArray(c.delegues)) return c;
  ['convoques', 'adresses'].forEach(k => { const o = c[k]; if (!estDicoJSON(o)) return;
    c.delegues.forEach((d, i) => { const ancien = `del${i}`; if (ancien in o) { if (!(cleDelegue(d) in o)) o[cleDelegue(d)] = o[ancien]; delete o[ancien]; } }); });
  return c;
}
function destinataires(c) {
  const e = S.eleves.find(x => String(x[COL.dossier]) === String(c.dossier)); if (!e) return [];
  const L = [];
  L.push({ cle: 'eleve', type: 'eleve', titre: 'Élève', nom: `${civEleve(e)} ${maj(e[COL.nom])} ${e[COL.prenom] || ''}`.trim(), civ: civEleve(e), adresse: (c.adresses || {}).eleve ?? (adresseLignes(e[COL.adresse]) || adresseLignes(e[RESP(1).adresse])) });
  [1, 2, 3].forEach(n => { const r = RESP(n); if (vide(e[r.nom]) && vide(e[r.prenom])) return;
    L.push({ cle: `resp${n}`, type: 'famille', titre: `Famille : ${e[r.lien] || `responsable ${n}`}`, nom: `${civResp(e[r.civilite])} ${maj(e[r.nom])} ${e[r.prenom] || ''}`.trim(), civ: civResp(e[r.civilite]),
      adresse: (c.adresses || {})[`resp${n}`] ?? (adresseLignes(e[r.adresse]) || adresseLignes(e[COL.adresse])) }); });
  [...S.disc.membres].sort((a, b) => ordreQualite(a) - ordreQualite(b)).forEach(m => L.push({ cle: `m${m.id}`, type: 'membre', titre: m.Qualite || 'Membre', nom: `${m.Civilite || ''} ${maj(m.Nom)} ${m.Prenom || ''}`.trim(), civ: m.Civilite, email: m.Email, fonction: m.Fonction }));
  if (c.pp && (c.pp.nom || c.pp.prenom)) L.push({ cle: 'pp', type: 'pp', titre: 'Professeur(e) principal(e)', nom: `${c.pp.civ || ''} ${maj(c.pp.nom)} ${c.pp.prenom || ''}`.trim(), civ: c.pp.civ, email: c.pp.email });
  (c.delegues || []).forEach(d => { const de = S.eleves.find(x => String(x[COL.dossier]) === String(d)); if (de) L.push({ cle: cleDelegue(d), type: 'delegue', titre: 'Délégué(e) de classe', nom: `${civEleve(de)} ${maj(de[COL.nom])} ${de[COL.prenom] || ''}`.trim(), civ: civEleve(de) }); });
  return L.map(d => ({ ...d, coche: (c.convoques || {})[d.cle] ?? (d.type !== 'delegue' || true) }));
}

// ----- Publipostage PDF : reprend la mise en page des modèles -----
function texteRiche(doc, segs, x, y, w, { taille = 10.5, interligne = 1.38, police = 'helvetica' } = {}) {
  const mots = []; segs.forEach(s => String(s.t).split(/(\s+)/).forEach(m => { if (m) mots.push({ m, b: !!s.b, i: !!s.i }); }));
  const style = o => (o.b && o.i ? 'bolditalic' : o.b ? 'bold' : o.i ? 'italic' : 'normal');
  const larg = o => { doc.setFont(police, style(o)); doc.setFontSize(taille); return doc.getTextWidth(pdfTexte(o.m)); };
  const lignes = [[]]; let lw = 0;
  mots.forEach(o => {
    if (/^\s+$/.test(o.m)) { if (lignes[lignes.length - 1].length) { lignes[lignes.length - 1].push({ ...o, m: ' ' }); lw += larg({ ...o, m: ' ' }); } return; }
    const wm = larg(o);
    if (lw + wm > w && lignes[lignes.length - 1].length) { const l = lignes[lignes.length - 1]; while (l.length && l[l.length - 1].m === ' ') l.pop(); lignes.push([]); lw = 0; }
    lignes[lignes.length - 1].push(o); lw += wm;
  });
  const h = taille * 0.3528 * interligne;
  // Les mots consécutifs de même style sont écrits d'un seul tenant (espacement natif, plus régulier)
  lignes.forEach(l => {
    const runs = []; l.forEach(o => { const r = runs[runs.length - 1]; if (r && style(r) === style(o)) r.m += o.m; else runs.push({ ...o }); });
    // jsPDF ignore les espaces en début de texte : on les convertit en décalage
    let cx = x; runs.forEach((o, ri) => { doc.setFont(police, style(o)); doc.setFontSize(taille); const m = pdfTexte(o.m), lead = m.match(/^\s*/)[0];
      cx += doc.getTextWidth(lead) * (ri && runs[ri - 1].b && !o.b ? 1.6 : 1);   // après du gras, l'espace paraît plus étroit à l'écran : on l'élargit un peu
      doc.text(m.slice(lead.length), cx, y); cx += doc.getTextWidth(m.slice(lead.length)) * (runs.length > 1 ? (o.b ? 1.018 : 1.004) : 1); }); y += h;   // correction : les visionneuses PDF rendent un peu plus large que les métriques de jsPDF (surtout en gras)
  });
  return y;
}
// P93 : plus grande taille de texte qui tient sur une page. « tailles » va de la plus grande à la plus petite ; la dernière sert sans essai
// quand aucune autre ne tient (comme avant). La hauteur d'une lettre ne grandit jamais quand le texte rapetisse (mêmes mots, lignes plus
// longues, interligne plus petit) : la taille trouvée est donc la même qu'en essayant toutes les tailles dans l'ordre. On essaie la taille
// d'origine puis la suivante (les deux cas courants : autant d'essais qu'avant), puis le milieu de l'intervalle restant : 4 essais au plus
// pour six tailles, au lieu de 5.
function tailleQuiTient(tailles, tient) {
  const n = tailles.length - 1, direct = Math.min(2, n);
  for (let i = 0; i < direct; i++) if (tient(tailles[i])) return tailles[i];
  let a = direct, b = n;   // la réponse est entre tailles[a] et tailles[b] ; tailles[n], la dernière, n'est jamais essayée
  while (a < b) { const m = (a + b) >> 1; if (tient(tailles[m])) b = m; else a = m + 1; }
  return tailles[a];
}
// P93 : un seul document d'essai pour toute une édition (logos lus une fois) ; chaque essai se fait sur une page neuve, la précédente est retirée
function documentEssai() {
  const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }); let servi = false;
  return () => { if (servi) { doc.addPage(); doc.deletePage(1); } servi = true; return doc; };
}
function lettreDiscipline(doc, c, d, t = 10.5) {
  const k = t / 10.5;   // facteur d'échelle des espacements (la lettre se resserre si le texte est long)
  const P = S.disc.param, e = S.eleves.find(x => String(x[COL.dossier]) === String(c.dossier));
  const nomEleve = `${maj(e[COL.nom])} ${e[COL.prenom] || ''}`.trim(), classe = c.classeLib || e[COL.classe] || '';
  const W = 210, mg = 15, larg = W - 2 * mg, droite = W - mg;
  // En-tête : logo, références, date, objet
  const logo = logosConseil().entete;
  if (logo && logo.data) { const h = 22, w = Math.min(45, h * (logo.w / logo.h || 1.5)); try { doc.addImage(logo.data, 18, 8, w, h); } catch (err) { /* image illisible */ } }
  doc.setFont('times', 'normal'); doc.setFontSize(11); doc.setTextColor(20);
  doc.text(pdfTexte(`${P.ville}, le ${dateLettre(c.dateLettre)}`), droite, 36, { align: 'right' });
  // P17 : « Dossier suivi par » repris du réglage (comme les notifications) ; la mention recommandée seulement pour l'élève et sa famille
  // (membres, professeur principal et délégués reçoivent leur convocation en main propre)
  const parPoste = d.type === 'eleve' || d.type === 'famille';
  const refs = [['Nos références :', `${P.references}${c.numero || ''}`], ['Vos références :', ''], ['Dossier suivi par :', P.suiviPar || ''], ...(parPoste ? [['AR :', '']] : []),
    ['Objet :', 'Convocation devant le conseil de discipline'], ...(parPoste ? [['', 'Lettre recommandée avec A/R']] : [])];
  let y = 37; refs.forEach(([l, v]) => { doc.text(pdfTexte(l), 50, y, { align: 'right' }); if (v) doc.text(pdfTexte(v), 52, y); y += 4.6 * k; });
  // Bloc de droite : destinataire ou qualité
  doc.setFont('times', 'bold'); doc.setFontSize(12.5);
  if (d.type === 'eleve' || d.type === 'famille') { let yy = 70; [d.nom, ...String(d.adresse || '').split('\n').filter(Boolean)].forEach(l => { doc.text(pdfTexte(l), 116, yy); yy += 5.6 * k; }); }
  else doc.text(pdfTexte(d.type === 'membre' ? d.nom : { pp: 'Professeur(e) Principal(e)', delegue: 'Délégué(e) de classe' }[d.type]), 116, 74);
  // Corps
  y = 94; const T = segs => { y = texteRiche(doc, segs, mg, y, larg, { taille: t }); };
  const sal = d.type === 'eleve' || d.type === 'famille' || d.civ ? salutation(d.civ) : 'Madame, Monsieur';
  // Textes : page « Modèles de documents » (convocation), sinon texte d'origine
  const V = { eleve: nomEleve, eleve_civilite: `${civEleve(e)} ${nomEleve}`.trim(), classe, salutation: sal, date_conseil: dateLongue(c.date).toLowerCase(), etablissement: P.etablissement, cpe: P.cpe };
  const X = cle => { y = paragraphesPDF(doc, texteLettre('convocation', cle, V), mg, y, larg, { taille: t }); };
  X('vu'); y += 4 * k;
  T([{ t: `${sal},`, b: true }]); y += 3 * k;
  X(d.type === 'eleve' ? 'decision_eleve' : d.type === 'famille' ? 'decision_famille' : 'decision_autres');
  y += 2 * k; const motif = d.type === 'eleve' ? (c.motifsEleve || c.motifs || '') : (c.motifs || '');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(t); doc.text('•', mg + 6, y); y = texteRiche(doc, [{ t: motif, b: true }], mg + 11, y, larg - 11, { taille: t }); y += 3 * k;
  X('reglement');
  (c.chapitres || []).forEach(ch => { doc.setFont('helvetica', 'normal'); doc.text('-', mg + 6, y); y = texteRiche(doc, [{ t: ch }], mg + 11, y, larg - 11, { taille: t }); });
  y += 4 * k;
  X(`reunion_${d.type}`); y += 6 * k;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(t + 3.5); doc.text(pdfTexte(`${dateLongue(c.date)} à ${heureFr(c.heure)}`), W / 2, y, { align: 'center' }); y += 8 * k;
  doc.setFontSize(t + 2.5); doc.text(pdfTexte(c.salle || ''), W / 2, y, { align: 'center' }); y += 10 * k;
  X(d.type === 'eleve' ? 'droits_eleve' : d.type === 'famille' ? 'droits_famille' : 'secret');
  y += 3 * k; X('politesse');
  y += 10 * k; doc.setFont('helvetica', 'bolditalic'); doc.setFontSize(t + 0.5);
  const sig = signataire(c); doc.text(pdfTexte(sig.fonction), droite, y, { align: 'right' }); doc.text(pdfTexte(sig.nom), droite, y + 5.5, { align: 'right' });
  const fin = y + 7;
  piedDiscipline(doc);   // pied de page : logos et coordonnées (le même que la notification)
  return fin;
}
async function pdfConvocations(c, liste, nom) {
  try {
    if (!c.dossier) return erreur('Choisis d’abord l’élève.');
    if (!c.date || !c.heure) return erreur('Indique la date et l’heure du conseil.');
    etat('Préparation des convocations…'); await chargerJsPDF(); await chargerUneFois(chargerModeles);
    const doc = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const essai = documentEssai();
    liste.forEach((d, i) => {
      const t = tailleQuiTient([10.5, 10, 9.5, 9, 8.5, 8], x => lettreDiscipline(essai(), c, d, x) <= 266);   // P93
      if (i) doc.addPage(); lettreDiscipline(doc, c, d, t);
    });
    doc.save(`${nom.replace(/[^\p{L}\d]+/gu, '_')}.pdf`); etat(`${liste.length} convocation${liste.length > 1 ? 's' : ''} éditée${liste.length > 1 ? 's' : ''}`);
  } catch (err) { etat(''); erreur(`Édition impossible : ${err.message}`); }
}

// Signataire des paramètres (P59) : celui enregistré pour le conseil ; sinon celui de Modèles de documents › Réglages communs s'il est rempli ;
// sinon la valeur de départ. Un conseil déjà réglé garde donc son signataire.
function signataireParam() {
  const P = S.disc.param, pr = S.disc.signatairePropre || {}, sc = signataireCommun();
  return { fonction: pr.fonction ? P.signataireFonction : sc.fonction || P.signataireFonction, nom: pr.nom ? P.signataireNom : sc.nom || P.signataireNom };
}
// Signataire : la personne qui préside ce conseil (sinon le signataire des paramètres)
function signataire(c) {
  const p = S.disc.membres.find(m => m.id === Number(c.president));
  return p ? { fonction: p.Fonction || 'Le Président du conseil de discipline', nom: `${p.Prenom || ''} ${maj(p.Nom)}`.trim() } : signataireParam();
}
// Voies de recours (P58). RECOURS_DEFAUT est le texte d'origine (DRAAF d'Occitanie) : il ne sert plus qu'aux documents qui avaient déjà enregistré
// leurs paramètres du conseil sans voies de recours (S.disc.recoursAncien). Ailleurs, le texte de départ laisse l'autorité de recours à compléter,
// et aucune notification ne s'édite tant qu'elle ne l'est pas.
const RECOURS_A_COMPLETER = '[autorité de recours et adresse à compléter]';
const RECOURS_GENERIQUE = [
  `En application de l’article R. 811-83-21 du code rural et de la pêche maritime, toute décision du conseil de discipline peut être déférée par le représentant légal de l’élève ou par ce dernier s’il est majeur au directeur régional de l’alimentation, de l’agriculture et de la forêt (DRAAF) ${RECOURS_A_COMPLETER} dans un délai de huit jours à compter de sa notification écrite.`,
  `En application de l’article R. 811-83-23 du code rural et de la pêche maritime, la juridiction administrative ne peut être régulièrement saisie qu’après mise en œuvre des dispositions précédentes. En conséquence, si vous entendez contester cette décision, vous pouvez faire appel de cette décision auprès de : ${RECOURS_A_COMPLETER}, dans le délai indiqué ci-dessus, à compter de la date de réception de la notification de la présente décision.`];
const recoursEffectif = () => { const P = (S.disc || {}).param || {}; return P.recours && P.recours.length ? P.recours : (S.disc || {}).recoursAncien ? RECOURS_DEFAUT : RECOURS_GENERIQUE; };
const recoursIncomplet = () => recoursEffectif().some(p => /\[[^\]]*à compléter\]/i.test(p));
const MSG_RECOURS = 'Complète d’abord les voies de recours (Conseil de discipline › Paramètres) : l’autorité de recours et son adresse sont à saisir.';
const RECOURS_DEFAUT = [
  'En application de l’article R. 811-83-21 du code rural et de la pêche maritime, toute décision du conseil de discipline peut être déférée par le représentant légal de l’élève ou par ce dernier s’il est majeur au Directeur Régional de l’Alimentation, de l’Agriculture et de la Forêt (DRAAF) d’Occitanie dans un délai de huit jours à compter de sa notification écrite.',
  'En application de l’article R. 811-83-23 du code rural et de la pêche maritime, la juridiction administrative ne peut être régulièrement saisie qu’après mise en œuvre des dispositions précédentes. En conséquence, si vous entendez contester cette décision, vous pouvez faire appel de cette décision auprès du DRAAF Occitanie rue de la Cité Administrative 31000 TOULOUSE dans le délai indiqué ci-dessus, à compter de la date de réception de la notification de la présente décision.'];
const EFFACEMENT_DEFAUT = 'Cette sanction est versée à votre dossier administratif. En application de l’article R. 811-83-4 du code rural et de la pêche maritime, cette sanction sera effacée de votre dossier administratif à l’issue de l’année scolaire suivant celle de la sanction.';
// Mention de la lettre à la famille (P62) : celle saisie dans la décision (« Mention pour la lettre à la famille ») ; sans saisie, la mention de l'élève
// tournée d'office (« votre dossier » devient « le dossier de votre enfant »), comme avant.
const mentionFamilleAuto = eff => String(eff || '').replace(/votre dossier administratif/g, 'son dossier administratif').replace('versée à son dossier', 'versée au dossier administratif de votre enfant').replace('administratif de votre enfant administratif', 'administratif de votre enfant');
const mentionFamille = dec => String((dec || {}).effacementFamille || '').trim() || mentionFamilleAuto((dec || {}).effacement || EFFACEMENT_DEFAUT);

// ----- Notification d'une sanction disciplinaire (recto : décision ; verso : voies de recours) -----
function lettreNotification(doc, c, d, t = 11) {
  const P = S.disc.param, e = S.eleves.find(x => String(x[COL.dossier]) === String(c.dossier)), dec = c.decision || {}, k = t / 11;
  const nomEleve = `${maj(e[COL.nom])} ${e[COL.prenom] || ''}`.trim(), classe = c.classeLib || e[COL.classe] || '';
  const W = 210, mg = 15, larg = W - 2 * mg, droite = W - mg, F = 'times';
  const logo = logosConseil().entete;
  if (logo && logo.data) { const h = 22, w = Math.min(45, h * (logo.w / logo.h || 1.5)); try { doc.addImage(logo.data, 18, 8, w, h); } catch (err) { /* ignoré */ } }
  doc.setFont(F, 'normal'); doc.setFontSize(11); doc.setTextColor(20);
  doc.text(pdfTexte(`${P.ville}, le ${dateLettre(dec.date || c.date)}`), droite, 40, { align: 'right' });
  let y = 44;
  [['Nos références :', `${P.references}${dec.numero || c.numero || ''}`], ['Vos références :', ''], ['Dossier suivi par :', dec.suiviPar || P.suiviPar || ''],
    ['Objet :', 'Notification d’une sanction disciplinaire'], ['', dec.mode || 'Remise en main propre']].forEach(([l, v]) => { doc.text(pdfTexte(l), 50, y, { align: 'right' }); if (v) doc.text(pdfTexte(v), 52, y); y += 4.6; });
  doc.setFont(F, 'bold'); doc.setFontSize(12.5);
  let yy = 74; [d.nom, ...String(d.adresse || '').split('\n').filter(Boolean)].forEach(l => { doc.text(pdfTexte(l), 116, yy); yy += 5.6; });
  y = 104; const T = segs => { y = texteRiche(doc, segs, mg, y, larg, { taille: t, police: F, interligne: 1.3 }); };
  const dateConseil = dateLongue(c.date).toLowerCase(), sal = salutation(d.civ);
  const V = { eleve: nomEleve, eleve_civilite: `${civEleve(e)} ${nomEleve}`.trim(), classe, salutation: sal, date_conseil: dateConseil, etablissement: P.etablissement, cpe: P.cpe };
  const X = cle => { y = paragraphesPDF(doc, texteLettre('notification', cle, V), mg, y, larg, { taille: t, police: F, interligne: 1.3 }); };
  X('vu');
  y += 5 * k; T([{ t: `${sal},`, b: true }]); y += 3 * k;
  X(d.type === 'famille' ? 'prononce_famille' : 'prononce_eleve');
  const puce = (txt, gras) => { doc.setFont(F, gras ? 'bold' : 'normal'); doc.setFontSize(t); doc.text('•', mg + 6, y); y = texteRiche(doc, [{ t: txt, b: gras }], mg + 11, y, larg - 11, { taille: t, police: F, interligne: 1.3 }); };
  puce(dec.sanction || '', true); y += 5 * k;
  X('motifs'); puce(d.type === 'famille' ? (c.motifs || '') : (c.motifsEleve || c.motifs || ''), true); y += 3 * k;
  X('reglement');
  (c.chapitres || []).forEach(ch => { doc.setFont(F, 'normal'); doc.text('-', mg + 6, y); y = texteRiche(doc, [{ t: ch }], mg + 11, y, larg - 11, { taille: t, police: F, interligne: 1.3 }); });
  y += 4 * k;
  const eff = dec.effacement || EFFACEMENT_DEFAUT;
  T([{ t: d.type === 'famille' ? mentionFamille(dec) : eff }]);
  y += 3 * k;
  if (d.type === 'eleve') { X('info_eleve'); y += 3 * k; }
  X('politesse');
  const sig = signataire(c); y += 10 * k; doc.setFont('helvetica', 'bolditalic'); doc.setFontSize(11.5);
  doc.text(pdfTexte(sig.fonction), droite, y, { align: 'right' }); doc.text(pdfTexte(sig.nom), droite, y + 5.5, { align: 'right' });
  const fin = y + 7;
  piedDiscipline(doc);
  return fin;
}
function piedDiscipline(doc) {
  const W = 210, LP = logosConseil(), pg = LP.piedGauche, pdr = LP.piedDroit;
  if (pg && pg.data) { const h = 20, w = Math.min(40, h * (pg.w / pg.h || 1.8)); try { doc.addImage(pg.data, 14, 271, w, h); } catch (err) { /* ignoré */ } }
  if (pdr && pdr.data) { const h = 20, w = Math.min(28, h * (pdr.w / pdr.h || 1)); try { doc.addImage(pdr.data, W - 14 - w, 271, w, h); } catch (err) { /* ignoré */ } }
  doc.setFont('times', 'normal'); let yp = 276;
  piedConseil().forEach((l, i) => { doc.setFontSize(i === 0 ? 10.5 : 9); doc.setTextColor(...(/^https?:/.test(l) ? [40, 70, 160] : [20, 20, 20])); doc.text(pdfTexte(l), W / 2, yp, { align: 'center' }); yp += i === 0 ? 5 : 4.2; });
  doc.setTextColor(20);
}
function versoRecours(doc) {
  doc.setFont('times', 'normal'); doc.setFontSize(11); doc.setTextColor(20); doc.text('.../...', 195, 22, { align: 'right' });
  doc.setFont('times', 'bolditalic'); doc.text('Voies de recours :', 15, 32);
  let y = 42; recoursEffectif().forEach(p => { y = texteRiche(doc, [{ t: p }], 15, y, 180, { taille: 11, police: 'times', interligne: 1.3 }); y += 5; });
}
async function pdfNotifications(c, liste, nom) {
  try {
    if (!(c.decision || {}).sanction) return erreur('Indique d’abord la sanction prononcée (partie « Décision du conseil »).');
    if (recoursIncomplet()) return erreur(MSG_RECOURS);
    etat('Préparation des notifications…'); await chargerJsPDF(); await chargerUneFois(chargerModeles);
    const doc = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const essai = documentEssai();
    liste.forEach((d, i) => {
      const t = tailleQuiTient([11, 10.5, 10, 9.5, 9, 8.5], x => lettreNotification(essai(), c, d, x) <= 266);   // P93
      if (i) doc.addPage(); lettreNotification(doc, c, d, t); doc.addPage(); versoRecours(doc);
    });
    doc.save(`${nom.replace(/[^\p{L}\d]+/gu, '_')}.pdf`); etat('Notification éditée (recto : décision, verso : voies de recours)');
  } catch (err) { etat(''); erreur(`Édition impossible : ${err.message}`); }
}
// ----- Feuille d'émargement : toutes les personnes convoquées -----
function pdfEmargement(c) {
  const e = S.eleves.find(x => String(x[COL.dossier]) === String(c.dossier)); if (!e) return erreur('Choisis d’abord l’élève.');
  const l = destinataires(c).filter(d => d.coche), sig = signataire(c);
  const lignes = [...l.map(d => [d.nom, d.type === 'membre' ? d.titre : d.type === 'famille' ? d.titre.replace('Famille : ', 'Représentant légal : ') : d.titre, '']),
    ...Array.from({ length: 3 }, () => ['', '', ''])];
  exporterPDF({ modele: 'emargement', nom: `Emargement conseil de discipline ${maj(e[COL.nom])}`, titre: 'Conseil de discipline · feuille d’émargement', paysage: false, bordsNets: true,
    sousTitre: `Élève : ${civEleve(e)} ${maj(e[COL.nom])} ${e[COL.prenom] || ''}, ${c.classeLib || e[COL.classe] || ''} · ${dateLongue(c.date)}${c.heure ? ` à ${heureFr(c.heure)}` : ''} · ${c.salle || ''} · présidé par ${sig.nom}`,
    sections: [{ entetes: ['Nom et prénom', 'Convoqué(e) en qualité de', 'Signature'], lignes, largeurs: { 0: 62, 1: 68, 2: 60 }, hauteur: 14 }] });
}

function recapConseil(c) {
  const dest = destinataires(c).filter(d => d.coche), sig = signataire(c), dec = c.decision || {};
  const ligne = (l, v) => v ? `<div class="recap-ligne"><span>${esc(l)}</span><div>${v}</div></div>` : '';
  return `<div class="recap-conseil">
    ${ligne('Séance', esc(`${dateLongue(c.date)}${c.heure ? ` à ${heureFr(c.heure)}` : ''} · ${c.salle || ''}`))}
    ${ligne('Présidence', esc(c.president ? `${sig.nom} (${sig.fonction})` : 'non choisie'))}
    ${ligne('Motifs', esc(c.motifs || '–'))}
    ${ligne('Règlement intérieur', (c.chapitres || []).map(x => esc(x)).join('<br>') || '–')}
    ${ligne(`Convoqués (${dest.length})`, dest.map(d => `${esc(d.nom)} <span class="note">· ${esc(d.titre)}</span>`).join('<br>') || '–')}
    ${ligne('Décision', dec.sanction ? `<strong>${esc(dec.sanction)}</strong>${dec.date ? ` <span class="note">· notifiée le ${esc(dateLettre(dec.date))}, ${esc((dec.mode || '').toLowerCase())}</span>` : ''}` : '<span class="note">pas encore saisie</span>')}
  </div>`;
}
// ----- Page « Conseil de discipline » -----
function vueDiscipline() {
  const onglet = S.discOnglet || 'conseils', D = S.disc;
  if (onglet === 'conseils' && S.discConseil) return vueConseil();
  const tab = `<div class="statuts" role="tablist">${[['conseils', `Conseils (${D.conseils.length})`], ['composition', `Composition du conseil (${D.membres.length})`], ['parametres', 'Paramètres des courriers']].map(([k, l]) =>
    `<button role="tab" data-donglet="${k}" aria-selected="${onglet === k}">${l}</button>`).join('')}</div>`;
  let corps = '';
  if (onglet === 'conseils') {
    corps = `<div class="actions" style="margin:6px 0 12px"><button class="bouton" id="dc-nouveau">Nouveau conseil de discipline</button></div>
      ${D.conseils.length ? `<div class="conteneur-table"><table class="travail"><thead><tr><th>Date</th><th>Élève</th><th>Classe</th><th>Salle</th><th>Convocations</th><th></th></tr></thead><tbody>${D.conseils.map(c => {
        const e = S.eleves.find(x => String(x[COL.dossier]) === String(c.dossier)), nb = destinataires(c).filter(x => x.coche).length;
        return `<tr><td class="s">${esc(dateLongue(c.date))}${c.heure ? ` à ${esc(heureFr(c.heure))}` : ''}</td><td class="s">${e ? `<strong>${esc(maj(e[COL.nom]))}</strong> ${esc(e[COL.prenom] || '')}` : '?'}</td>
          <td class="s">${esc(c.classeLib || (e ? e[COL.classe] : ''))}</td><td class="s">${esc(c.salle || '')}</td><td class="s">${nb}</td>
          <td style="white-space:nowrap"><button class="bouton second petit" data-dc-detail="${idSur(c.id)}">${(S.dcOuverts || new Set()).has(c.id) ? 'Masquer ▴' : 'Récapitulatif ▾'}</button> <button class="bouton second petit" data-dc-ouvrir="${idSur(c.id)}">Modifier</button></td></tr>
          ${(S.dcOuverts || new Set()).has(c.id) ? `<tr class="recap-cd"><td colspan="6">${recapConseil(c)}</td></tr>` : ''}`; }).join('')}</tbody></table></div>` : '<p class="vide">Aucun conseil de discipline enregistré.</p>'}`;
  } else if (onglet === 'composition') {
    corps = `<p class="intro">Les membres de l’instance. Plusieurs personnes peuvent avoir la même qualité.</p>
      <p class="note">Plusieurs personnes peuvent avoir la qualité « Président(e) » : celle qui préside est choisie dans chaque conseil, et signe ses courriers.
        Indique sa fonction telle qu’elle doit apparaître au-dessus de la signature (ex. « Le Directeur adjoint de l’EPLEFPA »).</p>
      <div class="conteneur-table plein"><table class="travail"><thead><tr><th class="t">Civilité</th><th class="t">Nom</th><th class="t">Prénom</th><th class="t">Fonction</th><th class="t">Email</th><th class="t">Convoqué(e) en qualité de</th><th></th></tr></thead>
      <tbody>${[...D.membres].sort((a, b) => ordreQualite(a) - ordreQualite(b) || String(a.Nom).localeCompare(String(b.Nom))).map(m => `<tr>
        <td class="t"><select data-mem="${m.id}" data-champ="Civilite">${CIVILITES.map(c => `<option ${m.Civilite === c ? 'selected' : ''}>${c}</option>`).join('')}</select></td>
        ${['Nom', 'Prenom', 'Fonction', 'Email'].map(k => `<td class="t"><input type="text" data-mem="${m.id}" data-champ="${k}" value="${esc(m[k] || '')}" style="width:100%"></td>`).join('')}
        <td class="t"><select data-mem="${m.id}" data-champ="Qualite" style="max-width:300px">${QUALITES.map(q => `<option ${m.Qualite === q ? 'selected' : ''}>${esc(q)}</option>`).join('')}</select></td>
        <td><button class="retirer" data-mem-suppr="${m.id}" title="Retirer">✕</button></td></tr>`).join('') || '<tr><td colspan="7" class="vide">Aucun membre.</td></tr>'}</tbody></table></div>
      <fieldset style="margin-top:14px"><legend>Ajouter un membre</legend><div class="actions">
        <select id="nm-civ">${CIVILITES.map(c => `<option>${c}</option>`).join('')}</select><input type="text" id="nm-nom" placeholder="Nom"><input type="text" id="nm-prenom" placeholder="Prénom">
        <input type="text" id="nm-fonction" placeholder="Fonction"><input type="text" id="nm-email" placeholder="Adresse mail" style="width:220px">
        <select id="nm-qualite" style="max-width:300px">${QUALITES.map(q => `<option>${esc(q)}</option>`).join('')}</select>
        <button class="bouton" id="nm-ajouter">Ajouter</button></div></fieldset>`;
  } else {
    const P = D.param;
    // P45 : les réglages communs (Modèles de documents) servent de repli ; ils sont chargés ici s'ils ne le sont pas encore
    if (!S.modeles) chargerUneFois(chargerModeles).catch(() => {}).then(() => { if (S.modeles && S.page === 'discipline' && (S.discOnglet || 'conseils') === 'parametres' && !S.discConseil) vueDiscipline(); });
    const LC = logosSurs(communModeles().logos), propres = logosConseilPropres(), SP = signataireParam(), SC = signataireCommun(), SPr = D.signatairePropre || {};
    const champ = (k, l, w = '100%') => `<label class="champ"><div class="lbl">${esc(l)}</div><input type="text" data-dp="${k}" value="${esc(P[k] || '')}" style="width:${w}"></label>`;
    // P59 : signataire affiché = celui qui signera ; la note dit d'où il vient
    const champSig = (k, cle, l) => `<label class="champ"><div class="lbl">${esc(l)}</div><input type="text" data-dp="${k}" value="${esc(SP[cle] || '')}" style="width:100%">${!SPr[cle] && SC[cle] ? '<div class="note" style="margin:3px 0 0">repris des Réglages communs (Modèles de documents) tant que tu ne le modifies pas ici</div>' : ''}</label>`;
    const logo = (k, l) => `<div class="champ"><div class="lbl">${esc(l)}</div>${logosSurs(P.logos)[k] ? `<img src="${esc(logosSurs(P.logos)[k].data)}" alt="" style="max-height:60px;max-width:160px;display:block;margin:4px 0">`
      : !propres && LC[k] ? `<img src="${esc(LC[k].data)}" alt="" style="max-height:60px;max-width:160px;display:block;margin:4px 0;opacity:.6"><p class="note" style="margin:4px 0">repris des Réglages communs</p>` : '<p class="note" style="margin:4px 0">aucune image</p>'}${(D.logosRefuses || []).includes(k) ? AVIS_LOGO_REFUSE : ''}
      <input type="file" accept="image/png,image/jpeg" data-logo="${k}">${(P.logos || {})[k] ? ` <button class="lien-bouton" data-logo-suppr="${k}">retirer</button>` : ''}</div>`;
    corps = `<p class="intro">Ces éléments sont communs à toutes les convocations. Ils rendent le module utilisable par n’importe quel établissement.</p>
      <p class="note">Le <strong>texte</strong> des convocations et des notifications (paragraphes, formules) se modifie dans ${peutVoir('modeles') ? '<a href="#" id="dp-vers-modeles">Modèles de documents</a>' : 'Modèles de documents (Secrétariat)'}.</p>
      <fieldset><legend>En-tête et signature</legend><div class="grille">${champ('ville', 'Ville (« …, le date »)')}${champ('references', 'Début des références (ex. CB/JG N° 26-)')}
        ${champ('etablissement', 'Règlement intérieur de… (ex. le lycée agricole de …)')}${champ('cpe', 'Rendez-vous auprès de (ex. Mme Martin, CPE)')}
        ${champSig('signataireFonction', 'fonction', 'Signataire par défaut : fonction')}${champSig('signataireNom', 'nom', 'Signataire par défaut : nom')}${champ('suiviPar', 'Dossier suivi par (convocations et notifications)')}</div></fieldset>
      <fieldset><legend>Logos propres au conseil (facultatif ; PNG ou JPG de moins de 400 Ko)</legend>
        <p class="note" style="margin-top:0" id="dp-logos-origine">${propres ? 'Les lettres du conseil portent les logos ci-dessous. Retire-les tous pour reprendre ceux de Modèles de documents › Réglages communs.'
          : 'Aucun logo propre au conseil : les convocations et les notifications portent les logos de Modèles de documents › Réglages communs. Importe une image ici seulement si le conseil doit en avoir d’autres.'}</p>
        <div class="grille">${logo('entete', 'En-tête, en haut à gauche')}${logo('piedGauche', 'Pied de page, à gauche')}${logo('piedDroit', 'Pied de page, à droite')}</div></fieldset>
      <fieldset><legend>Pied de page propre au conseil (facultatif ; une ligne par ligne)</legend><textarea data-dp-liste="pied" rows="4" style="width:100%;font:inherit;padding:6px;border:1px solid var(--trait);border-radius:6px">${esc(piedConseil().join('\n'))}</textarea>
        <p class="note" style="margin:4px 0 0" id="dp-pied-origine">${D.piedPropre ? `Pied propre au conseil${(P.pied || []).length ? '' : ' : vide, les lettres n’ont pas de pied de page'}.${peutModifier('Discipline') ? ' <button class="lien-bouton" id="dp-pied-commun" data-ecriture>Reprendre celui des Réglages communs</button>' : ''}`
          : 'Repris des Réglages communs (Modèles de documents) tant que tu ne le modifies pas ici.'}</p></fieldset>
      <fieldset><legend>Voies de recours (verso de la notification ; un paragraphe par ligne)</legend><textarea data-dp-liste="recours" rows="6" style="width:100%;font:inherit;padding:6px;border:1px solid var(--trait);border-radius:6px">${esc(recoursEffectif().join('\n'))}</textarea>
        ${recoursIncomplet() ? `<p class="motifs-cas" style="margin:6px 0 0" id="dp-recours-incomplet">Remplace « ${esc(RECOURS_A_COMPLETER)} » par l’autorité de recours de ta région et son adresse (la DRAAF, pour l’enseignement agricole), puis enregistre : aucune notification ne s’édite avant.</p>` : ''}</fieldset>
      <fieldset><legend>Salles proposées (une par ligne)</legend><textarea data-dp-liste="salles" rows="3" style="width:100%;font:inherit;padding:6px;border:1px solid var(--trait);border-radius:6px">${esc((P.salles || []).join('\n'))}</textarea></fieldset>
      <fieldset><legend>Chapitres du règlement intérieur (un par ligne)</legend><textarea data-dp-liste="chapitres" rows="6" style="width:100%;font:inherit;padding:6px;border:1px solid var(--trait);border-radius:6px">${esc((P.chapitres || []).join('\n'))}</textarea></fieldset>
      <div class="actions"><button class="bouton" id="dp-enregistrer">Enregistrer les paramètres</button></div>`;
  }
  $('#vue').innerHTML = `<div class="page" style="max-width:1300px"><h1>Conseil de discipline</h1>${tab}${corps}</div>`;
  $('#vue').querySelectorAll('[data-donglet]').forEach(b => b.addEventListener('click', () => { S.discOnglet = b.dataset.donglet; S.discConseil = null; S.dcModifie = false; vueDiscipline(); }));
  if ($('#dp-vers-modeles')) $('#dp-vers-modeles').addEventListener('click', ev => { ev.preventDefault(); S.modOuvert = 'convocation'; aller('modeles'); });
  const agir = async (actions, msg) => { try { await assurerTablesDiscipline(); await appliquerActions(actions); await chargerDiscipline(); etat(msg); vueDiscipline(); } catch (err) { erreur('Action impossible (droits insuffisants ?) : ' + err.message); } };
  if (onglet === 'conseils') {
    $('#dc-nouveau').addEventListener('click', () => { S.dcModifie = false; S.dcBrut = null; S.dcConfEcrase = null; S.discConseil = { date: '', heure: '', salle: (D.param.salles || [])[0] || '', dossier: '', motifs: '', motifsEleve: '', chapitres: [...(D.param.chapitres || [])], dateLettre: isoJ(new Date()), numero: '', convoques: {}, adresses: {}, delegues: [], pp: { civ: 'Mme', nom: '', prenom: '', email: '' } }; vueDiscipline(); });
    $('#vue').querySelectorAll('[data-dc-detail]').forEach(b => b.addEventListener('click', () => { S.dcOuverts = S.dcOuverts || new Set(); const id = Number(b.dataset.dcDetail); if (S.dcOuverts.has(id)) S.dcOuverts.delete(id); else S.dcOuverts.add(id); vueDiscipline(); }));
    $('#vue').querySelectorAll('[data-dc-ouvrir]').forEach(b => b.addEventListener('click', () => { const id = Number(b.dataset.dcOuvrir);
      S.dcModifie = false; S.dcConfEcrase = null; S.dcBrut = D.bruts.get(id) ?? null; S.discConseil = cloner(D.conseils.find(c => c.id === id)); vueDiscipline(); }));
  } else if (onglet === 'composition') {
    // P86 : une case d'un membre n'écrit qu'une valeur dans sa ligne (table sans colonne calculée) : la copie en mémoire la reçoit, au lieu de
    // relire trois tables après chaque case. Membre introuvable en mémoire ou écriture refusée : tout est relu, comme avant.
    $('#vue').querySelectorAll('[data-mem]').forEach(el => el.addEventListener('change', async () => {
      const id = Number(el.dataset.mem), champ = el.dataset.champ, valeur = el.value.trim(), m = S.disc.membres.find(x => x.id === id);
      if (!m) return agir([['UpdateRecord', T_DMEM, id, { [champ]: valeur }]], 'Membre mis à jour');
      try { await assurerTablesDiscipline(); await appliquerActions([['UpdateRecord', T_DMEM, id, { [champ]: valeur }]]); }
      catch (err) { await chargerDiscipline(); return erreur('Action impossible (droits insuffisants ?) : ' + err.message); }
      const m2 = S.disc.membres.find(x => x.id === id); if (m2) m2[champ] = valeur; else await chargerDiscipline();   // S.disc relu entre-temps : la ligne à jour est celle de la nouvelle copie
      etat('Membre mis à jour'); vueDiscipline();
    }));
    // alpha 0.73 (lot 3) : retrait en deux clics ; le premier dit qui part et les conseils enregistrés qu'il préside (leurs courriers seraient
    // alors signés par le signataire des paramètres). Le retrait passe par la corbeille et « ↶ Annuler ».
    $('#vue').querySelectorAll('[data-mem-suppr]').forEach(b => b.addEventListener('click', () => {
      const id = Number(b.dataset.memSuppr), m = D.membres.find(x => x.id === id) || {}, nom = `${m.Civilite || ''} ${maj(m.Nom)} ${m.Prenom || ''}`.replace(/\s+/g, ' ').trim();
      if (!b.dataset.conf) {
        const pres = D.conseils.filter(c => String(c.president) === String(id));
        b.dataset.conf = '1'; b.textContent = 'Confirmer ?'; b.classList.add('danger');
        etat(`Retirer ${nom || 'ce membre'} de la composition${pres.length ? ` : il ou elle préside ${pres.length} conseil${pres.length > 1 ? 's' : ''} enregistré${pres.length > 1 ? 's' : ''} (${pres.map(c => `${dateLettre(c.date) || 'sans date'}`).join(', ')}), dont les courriers seraient signés par le signataire des paramètres` : ''}. Clique à nouveau pour confirmer.`);
        return;
      }
      agir([['RemoveRecord', T_DMEM, id]], `Membre retiré : ${nom} (« ↶ Annuler » pour revenir en arrière)`);
    }));
    $('#nm-ajouter').addEventListener('click', () => {
      const q = $('#nm-qualite').value, nom = $('#nm-nom').value.trim();
      if (!nom) return erreur('Indique au moins le nom.');
      agir([['AddRecord', T_DMEM, null, { Civilite: $('#nm-civ').value, Nom: nom, Prenom: $('#nm-prenom').value.trim(), Fonction: $('#nm-fonction').value.trim(), Email: $('#nm-email').value.trim(), Qualite: q }]], 'Membre ajouté');
    });
  } else {
    const P = cloner(D.param); P.pied = [...piedConseil()];
    // P58 : les voies de recours affichées sont enregistrées telles quelles (avec la marque « recoursRegle ») ; P59 : le signataire affiché aussi, sauf s'il
    // vient des valeurs par défaut et n'a pas été modifié (il continue alors de suivre les Réglages communs)
    P.recours = [...recoursEffectif()]; P.recoursRegle = true;
    const SP0 = signataireParam(), SPr0 = D.signatairePropre || {}; P.signataireFonction = SP0.fonction; P.signataireNom = SP0.nom;
    $('#vue').querySelectorAll('[data-dp]').forEach(i => i.addEventListener('input', () => { P[i.dataset.dp] = i.value; }));
    $('#vue').querySelectorAll('[data-dp-liste]').forEach(t => t.addEventListener('input', () => { P[t.dataset.dpListe] = t.value.split('\n').map(x => x.trim()).filter(Boolean); }));
    // P45 : un pied identique à celui des réglages communs n'est pas copié ici (il continuera de suivre les réglages communs), ni après
    // « Reprendre celui des Réglages communs ». Un pied vidé à la main est gardé vide : pas de pied sur les lettres du conseil
    let reprendreCommun = false;
    const aEcrire = () => { const z = { ...P }; if (reprendreCommun || JSON.stringify(z.pied || []) === JSON.stringify(piedHerite())) delete z.pied;
      if (!SPr0.fonction && z.signataireFonction === SP0.fonction) delete z.signataireFonction; if (!SPr0.nom && z.signataireNom === SP0.nom) delete z.signataireNom; return z; };
    if ($('#dp-pied-commun')) $('#dp-pied-commun').addEventListener('click', () => { if (!peutModifier('Discipline')) return; reprendreCommun = true; sauver('Pied de page : celui des Réglages communs'); });
    const sauver = async (msg) => { try { await assurerTablesDiscipline(); await paramEcrire('discipline', JSON.stringify(aEcrire()), D.paramLigne); await chargerDiscipline(); etat(msg); vueDiscipline(); } catch (err) { erreur('Enregistrement impossible : ' + err.message); } };
    $('#dp-enregistrer').addEventListener('click', () => sauver('Paramètres enregistrés'));
    $('#vue').querySelectorAll('[data-logo]').forEach(inp => inp.addEventListener('change', () => {
      const f = inp.files[0]; if (!f) return;
      if (f.size > LOGO_ENVOI_MAX) return erreur(MSG_LOGO_LOURD);
      const r = new FileReader(); r.onload = () => { const data = logoChoisi(f, r.result); if (!data) return;
        const img = new Image(); img.onerror = () => erreur('Image illisible : choisis un autre fichier PNG ou JPEG.');
        img.onload = () => { P.logos = { ...(P.logos || {}), [inp.dataset.logo]: { data, w: img.width, h: img.height } }; sauver('Logo enregistré'); }; img.src = data; };
      r.readAsDataURL(f);
    }));
    $('#vue').querySelectorAll('[data-logo-suppr]').forEach(b => b.addEventListener('click', () => { const l = { ...(P.logos || {}) }; delete l[b.dataset.logoSuppr]; P.logos = l; sauver('Logo retiré'); }));
  }
}

function vueConseil() {
  const c = S.discConseil, D = S.disc, PR = D.param;
  const e = S.eleves.find(x => String(x[COL.dossier]) === String(c.dossier));
  const eleves = trierEleves(S.eleves.filter(x => x[P.statut] !== NON_VENU));
  const classes = [...new Set(eleves.map(x => x[COL.classe]).filter(Boolean))].sort(triClasses);
  const dest = c.dossier ? destinataires(c) : [];
  const groupes = [['Élève', d => d.type === 'eleve'], ['Familles', d => d.type === 'famille'], ['Membres du conseil', d => d.type === 'membre'], ['Professeur(e) principal(e) et délégué(e)s', d => d.type === 'pp' || d.type === 'delegue']];
  const camarades = e ? trierEleves(S.eleves.filter(x => estInscrit(x) && x[COL.classe] === e[COL.classe] && x.id !== e.id)) : [];
  $('#vue').innerHTML = `<div class="page" style="max-width:1200px">
    <button class="lien-bouton" id="dc-retour" style="margin:0 0 10px">← Conseils de discipline</button>
    <div class="actions" style="margin-bottom:10px"><h1 style="margin:0">${c.id ? 'Conseil de discipline' : 'Nouveau conseil de discipline'}</h1><span style="flex:1"></span>
      <span class="note" id="dc-modifie" style="margin:0;color:var(--rouge)" ${S.dcModifie ? '' : 'hidden'}>Modifications non enregistrées</span>
      ${c.id ? `<button class="bouton danger" id="dc-supprimer">${S.dcConf ? 'Confirmer la suppression' : 'Supprimer'}</button>` : ''}<button class="bouton" id="dc-enregistrer">Enregistrer</button></div>
    <fieldset><legend>Séance</legend><div class="grille">
      <label class="champ"><div class="lbl">Date</div><input type="date" data-dc="date" value="${esc(c.date || '')}"></label>
      <label class="champ"><div class="lbl">Heure</div><input type="time" data-dc="heure" value="${esc(c.heure || '')}"></label>
      <label class="champ"><div class="lbl">Salle</div><input type="text" data-dc="salle" list="dc-salles" value="${esc(c.salle || '')}" style="width:100%"><datalist id="dc-salles">${(PR.salles || []).map(s => `<option value="${esc(s)}">`).join('')}</datalist></label>
      <label class="champ"><div class="lbl">Présidé par (signe les courriers)</div><select data-dc="president"><option value="">Choisir…</option>${D.membres.filter(m => m.Qualite === QUALITES[0]).map(m => `<option value="${m.id}" ${String(c.president) === String(m.id) ? 'selected' : ''}>${esc(`${m.Civilite || ''} ${maj(m.Nom)} ${m.Prenom || ''}`)}${m.Fonction ? ` · ${esc(m.Fonction)}` : ''}</option>`).join('')}</select></label>
    </div></fieldset>
    <fieldset><legend>Élève</legend><div class="grille">
      <label class="champ" style="grid-column:span 2"><div class="lbl">Élève concerné(e)</div><select data-dc="dossier" style="width:100%"><option value="">Choisir un élève…</option>
        ${classes.map(cl => `<optgroup label="${esc(courtClasse(cl))}">${eleves.filter(x => x[COL.classe] === cl).map(x => `<option value="${esc(x[COL.dossier])}" ${String(c.dossier) === String(x[COL.dossier]) ? 'selected' : ''}>${esc(maj(x[COL.nom]))} ${esc(x[COL.prenom] || '')}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <label class="champ"><div class="lbl">Classe telle qu’écrite dans le courrier</div><input type="text" data-dc="classeLib" value="${esc(c.classeLib || (e ? e[COL.classe] : ''))}" placeholder="ex. 2nde générale" style="width:100%"></label></div>
      ${e && age(e[COL.naissance]) >= 18 ? '<p class="motifs-cas">Élève majeur(e) : le courrier aux familles mentionne « votre enfant mineur ». Vérifie s’il faut convoquer la famille.</p>' : ''}</fieldset>
    <fieldset><legend>Motifs et règlement intérieur</legend>
      <label class="champ" style="display:block"><div class="lbl">Motifs (membres, famille, professeur principal) : à la 3e personne</div>
        <textarea data-dc="motifs" rows="3" style="width:100%;font:inherit;padding:6px;border:1px solid var(--trait);border-radius:6px" placeholder="Margo s’est battue à l’arrêt de bus…">${esc(c.motifs || '')}</textarea></label>
      <label class="champ" style="display:block;margin-top:8px"><div class="lbl">Motifs adressés à l’élève : à la 2e personne</div>
        <textarea data-dc="motifsEleve" rows="3" style="width:100%;font:inherit;padding:6px;border:1px solid var(--trait);border-radius:6px" placeholder="Vous vous êtes battue à l’arrêt de bus…">${esc(c.motifsEleve || '')}</textarea></label>
      <div class="lbl" style="margin-top:10px">Chapitres du règlement intérieur enfreints</div>
      <div class="cases" style="grid-template-columns:1fr">${[...new Set([...(PR.chapitres || []), ...(c.chapitres || [])])].map(ch => `<label><input type="checkbox" data-dc-chap="${esc(ch)}" ${(c.chapitres || []).includes(ch) ? 'checked' : ''}>${esc(ch)}</label>`).join('')}</div>
      <div class="actions" style="margin-top:6px"><input type="text" id="dc-chap-nv" placeholder="Autre chapitre (ex. Chapitre 3.1 « … »)" style="flex:1"><button class="bouton second petit" id="dc-chap-ajouter">Ajouter</button></div></fieldset>
    <fieldset><legend>Courrier</legend><div class="grille">
      <label class="champ"><div class="lbl">Date du courrier</div><input type="date" data-dc="dateLettre" value="${esc(c.dateLettre || '')}"></label>
      <label class="champ"><div class="lbl">Numéro (après « ${esc(PR.references)} »)</div><input type="text" data-dc="numero" value="${esc(c.numero || '')}" style="width:100px"></label></div></fieldset>
    ${e ? `<fieldset><legend>Professeur(e) principal(e) et délégué(e)s de classe</legend><div class="grille">
      <label class="champ"><div class="lbl">Civilité</div><select data-pp="civ">${CIVILITES.map(x => `<option ${(c.pp || {}).civ === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
      <label class="champ"><div class="lbl">Nom</div><input type="text" data-pp="nom" value="${esc((c.pp || {}).nom || '')}"></label>
      <label class="champ"><div class="lbl">Prénom</div><input type="text" data-pp="prenom" value="${esc((c.pp || {}).prenom || '')}"></label>
      <label class="champ"><div class="lbl">Email</div><input type="text" data-pp="email" value="${esc((c.pp || {}).email || '')}"></label></div>
      <div class="actions" style="margin-top:8px"><span class="note" style="margin:0">Délégué(e)s :</span>
        ${(c.delegues || []).map((d, i) => { const de = S.eleves.find(x => String(x[COL.dossier]) === String(d)); return de ? `<span class="puce-classe" style="--c:#6b4c9a">${esc(maj(de[COL.nom]))} ${esc(de[COL.prenom] || '')}<button data-del-suppr="${i}">✕</button></span>` : ''; }).join('')}
        <select id="dc-delegue"><option value="">+ Ajouter un(e) délégué(e) de la classe…</option>${camarades.map(x => `<option value="${esc(x[COL.dossier])}">${esc(maj(x[COL.nom]))} ${esc(x[COL.prenom] || '')}</option>`).join('')}</select></div></fieldset>` : ''}
    ${e ? `<fieldset><legend>Convocations</legend>
      <p class="aide" style="margin-top:0">Coche les personnes à convoquer. Les adresses des familles et de l’élève sont reprises du dossier et peuvent être corrigées ici, pour ce conseil seulement. Pense à enregistrer avant d’éditer.</p>
      ${groupes.map(([t, f]) => { const l = dest.filter(f); return !l.length ? '' : `<h3 class="sous-titre-conv">${esc(t)}</h3><div class="conteneur-table"><table class="travail"><tbody>${l.map(d => `<tr>
        <td style="width:30px"><input type="checkbox" data-conv="${esc(d.cle)}" ${d.coche ? 'checked' : ''} aria-label="Convoquer"></td>
        <td class="s"><strong>${esc(d.nom)}</strong><div class="note" style="margin:0">${esc(d.titre)}${d.fonction ? ` · ${esc(d.fonction)}` : ''}${d.email ? ` · ${esc(d.email)}` : ''}</div></td>
        <td class="t" style="width:38%">${d.type === 'eleve' || d.type === 'famille' ? `<textarea data-adr="${esc(d.cle)}" rows="2" style="width:100%;font:inherit;font-size:12.5px">${esc(d.adresse || '')}</textarea>` : ''}</td>
        <td style="width:120px"><button class="bouton second petit" data-conv-pdf="${esc(d.cle)}">PDF</button></td></tr>`).join('')}</tbody></table></div>`; }).join('')}
      ${c.president ? '' : '<p class="motifs-cas">Aucune présidence choisie (partie Séance) : les courriers seront signés par le signataire des paramètres.</p>'}
      <div class="actions" style="margin-top:10px"><button class="bouton" id="dc-pdf-tous">PDF de toutes les convocations cochées (${dest.filter(d => d.coche).length})</button>
        <button class="bouton second" id="dc-emargement">Feuille d’émargement</button></div></fieldset>
    <fieldset><legend>Décision du conseil</legend><div class="grille">
      <label class="champ" style="grid-column:1 / -1"><div class="lbl">Sanction prononcée</div><textarea data-dec="sanction" rows="2" style="width:100%;font:inherit;padding:6px;border:1px solid var(--trait);border-radius:6px" placeholder="ex. Trois jours d’exclusion de l’établissement à effet immédiat.">${esc((c.decision || {}).sanction || '')}</textarea></label>
      <label class="champ"><div class="lbl">Date de la notification</div><input type="date" data-dec="date" value="${esc((c.decision || {}).date || c.date || '')}"></label>
      <label class="champ"><div class="lbl">Remise</div><select data-dec="mode">${['Remise en main propre', 'Lettre recommandée avec A/R'].map(m => `<option ${((c.decision || {}).mode || 'Remise en main propre') === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
      <label class="champ"><div class="lbl">Dossier suivi par</div><input type="text" data-dec="suiviPar" value="${esc((c.decision || {}).suiviPar ?? (PR.suiviPar || ''))}" placeholder="ex. Mme BRIGITTE Directrice"></label>
      <label class="champ"><div class="lbl">Numéro (après « ${esc(PR.references)} »)</div><input type="text" data-dec="numero" value="${esc((c.decision || {}).numero ?? (c.numero || ''))}" style="width:100px"></label>
      <label class="champ" style="grid-column:1 / -1"><div class="lbl">Mention sur le dossier administratif (lettre à l’élève ; à adapter selon la sanction)</div><textarea data-dec="effacement" rows="2" style="width:100%;font:inherit;padding:6px;border:1px solid var(--trait);border-radius:6px">${esc((c.decision || {}).effacement || EFFACEMENT_DEFAUT)}</textarea></label>
      <label class="champ" style="grid-column:1 / -1"><div class="lbl">Mention pour la lettre à la famille</div><textarea data-dec="effacementFamille" rows="2" style="width:100%;font:inherit;padding:6px;border:1px solid var(--trait);border-radius:6px">${esc(mentionFamille(c.decision))}</textarea>
        <div class="note" style="margin:3px 0 0">Proposée d’après la mention de l’élève, qu’elle suit tant que tu ne la modifies pas. Relis-la si tu as adapté la mention ci-dessus.</div></label></div>
      <p class="note">La notification reprend les motifs (version « vous » pour l’élève) et les chapitres ci-dessus. Le verso porte les voies de recours. Pense à enregistrer avant d’éditer.</p>
      <div class="actions"><button class="bouton" id="dec-eleve">Notification à l’élève (PDF)</button>
        ${dest.filter(d => d.type === 'famille').map(d => `<button class="bouton second" data-dec-famille="${esc(d.cle)}">Notification à ${esc(d.nom)}</button>`).join('')}</div></fieldset>` : ''}
  </div>`;
  // alpha 0.73 (lot 3, proposition P16) : tout changement allume « Modifications non enregistrées » ; quitter la fiche demande alors un second clic
  const maj2 = () => { S.discConseil = c; S.dcModifie = true; const x = $('#dc-modifie'); if (x) x.hidden = false; };
  $('#dc-retour').addEventListener('click', ev => { const b = ev.currentTarget;
    if (S.dcModifie && !b.dataset.conf) { b.dataset.conf = '1'; b.textContent = '← Quitter sans enregistrer ?'; etat('Des modifications ne sont pas enregistrées : clique à nouveau pour quitter sans les garder, ou sur « Enregistrer ».'); return; }
    S.discConseil = null; S.dcModifie = false; S.dcConfEcrase = null; etat(''); vueDiscipline(); });
  $('#vue').querySelectorAll('[data-dc]').forEach(i => i.addEventListener(i.tagName === 'SELECT' ? 'change' : 'input', () => {
    c[i.dataset.dc] = i.value; maj2();
    if (i.dataset.dc === 'dossier') { const ne = S.eleves.find(x => String(x[COL.dossier]) === i.value); c.classeLib = ne ? ne[COL.classe] : ''; c.adresses = {}; c.delegues = []; c.convoques = {}; vueConseil(); }
  }));
  $('#vue').querySelectorAll('[data-dc-chap]').forEach(cb => cb.addEventListener('change', () => { const l = new Set(c.chapitres || []); if (cb.checked) l.add(cb.dataset.dcChap); else l.delete(cb.dataset.dcChap); c.chapitres = [...l]; maj2(); }));
  $('#dc-chap-ajouter').addEventListener('click', () => { const v = $('#dc-chap-nv').value.trim(); if (!v) return; c.chapitres = [...new Set([...(c.chapitres || []), v])]; maj2(); vueConseil(); });
  $('#vue').querySelectorAll('[data-pp]').forEach(i => i.addEventListener(i.tagName === 'SELECT' ? 'change' : 'input', () => { c.pp = { ...(c.pp || {}), [i.dataset.pp]: i.value.trim() }; maj2(); }));
  if ($('#dc-delegue')) $('#dc-delegue').addEventListener('change', ev => { if (!ev.target.value) return; c.delegues = [...new Set([...(c.delegues || []), ev.target.value])]; maj2(); vueConseil(); });
  // retrait d'un délégué : ses propres réglages partent avec lui, ceux des autres restent attachés à leur numéro de dossier
  $('#vue').querySelectorAll('[data-del-suppr]').forEach(b => b.addEventListener('click', () => { const [d] = c.delegues.splice(Number(b.dataset.delSuppr), 1);
    if (d !== undefined) ['convoques', 'adresses'].forEach(k => { if (estDicoJSON(c[k])) delete c[k][cleDelegue(d)]; }); maj2(); vueConseil(); }));
  $('#vue').querySelectorAll('[data-dec]').forEach(i => i.addEventListener(i.tagName === 'SELECT' ? 'change' : 'input', () => { c.decision = { ...(c.decision || {}), [i.dataset.dec]: i.value };
    // P62 : la mention pour la famille n'est gardée que si elle diffère de celle proposée d'office ; sinon elle suit la mention de l'élève
    const fam = $('#vue').querySelector('[data-dec="effacementFamille"]'), auto = mentionFamilleAuto(c.decision.effacement || EFFACEMENT_DEFAUT);
    if (!String(c.decision.effacementFamille || '').trim() || String(c.decision.effacementFamille).trim() === auto.trim()) delete c.decision.effacementFamille;
    if (i.dataset.dec === 'effacement' && fam && !c.decision.effacementFamille) fam.value = auto;
    maj2(); }));
  if ($('#dc-emargement')) $('#dc-emargement').addEventListener('click', () => pdfEmargement(c));
  if ($('#dec-eleve')) $('#dec-eleve').addEventListener('click', () => { const d = destinataires(c).find(x => x.type === 'eleve'); pdfNotifications(c, [d], `Notification sanction ${d.nom}`); });
  $('#vue').querySelectorAll('[data-dec-famille]').forEach(b => b.addEventListener('click', () => { const d = destinataires(c).find(x => x.cle === b.dataset.decFamille); pdfNotifications(c, [d], `Notification sanction ${d.nom}`); }));
  $('#vue').querySelectorAll('[data-conv]').forEach(cb => cb.addEventListener('change', () => { c.convoques = { ...(c.convoques || {}), [cb.dataset.conv]: cb.checked }; maj2(); }));
  $('#vue').querySelectorAll('[data-adr]').forEach(t => t.addEventListener('input', () => { c.adresses = { ...(c.adresses || {}), [t.dataset.adr]: t.value }; maj2(); }));
  const nomE = () => { const x = S.eleves.find(y => String(y[COL.dossier]) === String(c.dossier)); return x ? `${maj(x[COL.nom])} ${x[COL.prenom] || ''}` : ''; };
  $('#vue').querySelectorAll('[data-conv-pdf]').forEach(b => b.addEventListener('click', () => { const d = destinataires(c).find(x => x.cle === b.dataset.convPdf); if (d) pdfConvocations(c, [d], `Convocation ${d.titre} ${d.nom} ${nomE()}`); }));
  if ($('#dc-pdf-tous')) $('#dc-pdf-tous').addEventListener('click', () => { const l = destinataires(c).filter(d => d.coche); if (!l.length) return erreur('Aucune convocation cochée.'); pdfConvocations(c, l, `Convocations conseil de discipline ${nomE()} ${c.date || ''}`); });
  // alpha 0.73 (lot 3) : la ligne est relue juste avant d'écrire. Modifiée par une autre personne depuis l'ouverture (texte différent de S.dcBrut)
  // ou supprimée entre-temps : message, et l'enregistrement attend un second clic (remplacer sa version, ou recréer le conseil)
  $('#dc-enregistrer').addEventListener('click', async ev => {
    if (!c.dossier) return erreur('Choisis l’élève concerné.');
    const bouton = ev.currentTarget;
    try {
      await assurerTablesDiscipline();
      let { id, ...donnees } = c;
      if (id) {
        const r = enLignes(await grist.docApi.fetchTable(T_DCON)).find(x => x.id === id), brut = r ? String(r.Donnees ?? '') : null;
        if (brut !== S.dcBrut && S.dcConfEcrase !== `${id}|${brut}`) {
          S.dcConfEcrase = `${id}|${brut}`; bouton.textContent = r ? 'Confirmer : remplacer sa version' : 'Confirmer : recréer le conseil'; bouton.classList.add('danger');
          return erreur(r ? 'Ce conseil a été modifié par une autre personne depuis que tu l’as ouvert : en enregistrant, ta fiche remplacera la sienne. Clique à nouveau pour confirmer, ou quitte la fiche pour voir sa version.'
            : 'Ce conseil a été supprimé par une autre personne depuis que tu l’as ouvert (il est peut-être dans la corbeille). Clique à nouveau pour l’enregistrer comme un nouveau conseil.');
        }
        if (!r) id = null;
      }
      const champs = { Date: c.date || '', Heure: c.heure || '', Dossier: String(c.dossier), Donnees: JSON.stringify(donnees) };
      const r = await appliquerActions([id ? ['UpdateRecord', T_DCON, id, champs] : ['AddRecord', T_DCON, null, champs]]);
      if (!id) c.id = r.retValues[0];
      await chargerDiscipline(); S.discConseil = cloner(S.disc.conseils.find(x => x.id === c.id) || c);
      S.dcBrut = S.disc.bruts.get(c.id) ?? champs.Donnees; S.dcModifie = false; S.dcConfEcrase = null; erreur(''); etat('Conseil enregistré'); vueConseil();
    } catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); }
  });
  if ($('#dc-supprimer')) $('#dc-supprimer').addEventListener('click', async () => {
    if (!S.dcConf) { S.dcConf = true; return vueConseil(); }
    S.dcConf = false;
    try { await appliquerActions([['RemoveRecord', T_DCON, c.id]]); await chargerDiscipline(); S.discConseil = null; S.dcModifie = false; etat('Conseil supprimé (« ↶ Annuler » pour le rétablir)'); vueDiscipline(); }
    catch (err) { erreur('Suppression impossible : ' + err.message); }
  });
}

