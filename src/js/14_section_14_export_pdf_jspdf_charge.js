// =====================================================================
// 14. Export PDF (jsPDF chargé à la demande depuis le dossier lib/ du widget)
// =====================================================================
// Bibliothèques (alpha 0.73.5) : copies des paquets npm rangées dans le dossier lib/ du dépôt et publiées avec le widget ; plus aucune
// requête vers cdnjs ni jsDelivr. Chaque fichier est vérifié par le navigateur avec son empreinte sha384 (EMPREINTES_LIB), calculée par
// construire.js sur les fichiers de lib/ et écrite dans dist/widget_eleves_JS.js : un fichier modifié sur le serveur ou en chemin est refusé.
// Adresse : servi par une adresse (index.html), le widget prend lib/ à côté de son propre script (dist/widget_eleves_JS.js → ../lib/) ;
// si cette adresse ne peut pas être lue (banc d'essai jsdom, qui exécute le code sans balise <script>), il prend la copie publiée sur
// GitHub Pages : même fichier, même empreinte.
// Chaque bibliothèque est rangée dans un dossier qui porte sa version (lib/jspdf/4.2.1/…) et un fichier publié n'est jamais remplacé ni
// supprimé : une page ou un code restés en cache avec d'anciennes empreintes trouve toujours ses fichiers (npm run verifier le contrôle).
// P125 (alpha 0.73.11) : construire.js tire aussi de cette adresse la Content-Security-Policy de index.html (dossiers dist/ et lib/ du widget) :
// un établissement qui publie le widget à une autre adresse la change ici, et seulement ici.
const ADRESSE_PUBLIQUE_LIB = 'https://juliancoline.github.io/IBR/lib/';
const EMPREINTES_LIB = {/* EMPREINTES_LIB : rempli par construire.js */};
const ADRESSE_LIB = (() => { try { const s = document.currentScript && document.currentScript.src; if (s && /^https?:/i.test(s)) return new URL('../lib/', s).href; } catch (e) { /* adresse illisible */ } return ADRESSE_PUBLIQUE_LIB; })();
const urlLib = chemin => new URL(chemin, ADRESSE_LIB).href;
const empreinteLib = chemin => { const e = EMPREINTES_LIB[chemin]; if (!e) throw new Error(`empreinte de ${chemin} absente (widget mal construit : relance construire.js)`); return e; };
// Charge une bibliothèque de lib/ par une balise <script> (module ES si module) ; une seule fois par chemin et par session
const _libChargees = new Map();
function chargerLib(chemin, { module = false, delai = 30000 } = {}) {
  if (_libChargees.has(chemin)) return _libChargees.get(chemin);
  const p = new Promise((ok, ko) => {
    const s = document.createElement('script'); if (module) s.type = 'module';
    s.integrity = empreinteLib(chemin); s.crossOrigin = 'anonymous'; s.referrerPolicy = 'no-referrer'; s.src = urlLib(chemin);
    const minuterie = setTimeout(() => ko(new Error('bibliothèque inaccessible (délai dépassé)')), delai);
    s.onload = () => { clearTimeout(minuterie); ok(); };
    s.onerror = () => { clearTimeout(minuterie); s.remove(); ko(new Error(`bibliothèque ${chemin} inaccessible ou refusée (empreinte différente)`)); };
    document.head.appendChild(s);
  });
  _libChargees.set(chemin, p); p.catch(() => _libChargees.delete(chemin));   // un échec (réseau coupé) pourra être retenté
  return p;
}
// Contenu d'un fichier de lib/ vérifié par son empreinte (worker de pdf.js : l'attribut integrity ne s'applique pas à un worker)
async function fichierLibVerifie(chemin) {
  const r = await fetch(urlLib(chemin), { integrity: empreinteLib(chemin), credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!r.ok) throw new Error(`bibliothèque ${chemin} inaccessible (${r.status})`);
  return r.blob();
}
async function chargerJsPDF() {
  if (!(window.jspdf && window.jspdf.jsPDF)) await chargerLib('jspdf/4.2.1/jspdf.umd.min.js');
  if (!window.jspdf.jsPDF.API.autoTable) await chargerLib('jspdf-autotable/5.0.9/jspdf.plugin.autotable.min.js');
  // jsPDF va chercher par une requête toute « image » qui n'est pas une donnée encodée (adresse web) : neutralisé (constat 68)
  const A = window.jspdf.jsPDF.API; A.loadFile = A.loadImageFile = () => undefined;
  // P120 : chaque document créé passe ses textes par brancherPoliceComplete (sans effet tant que la police complète n'est pas chargée)
  if (!A.events.some(e => e[1] === brancherPoliceComplete)) A.events.push(['initialized', brancherPoliceComplete]);
}
// ----- P120 (alpha 0.73.11) : police complète des PDF, pour les lettres que les polices de base de jsPDF ne savent pas écrire -----
// Les polices de base (Helvetica, Times) ne connaissent que l'alphabet d'Europe de l'Ouest : « DVOŘÁK Michał », « Ελένη », « Наталья » y
// perdaient des lettres (P46 : forme simple et avertissement). La police complète est une Noto Sans réduite aux alphabets latin (étendu), grec
// et cyrillique, en quatre styles (normal, gras, italique, gras italique : ceux que les PDF utilisent), rangée dans lib/polices/noto-sans/2.015/
// et vérifiée par son empreinte comme les bibliothèques (fichierLibVerifie, EMPREINTES_LIB).
// Elle n'est chargée que si un PDF en a besoin : chaque PDF est d'abord fabriqué comme avant (pdfAvecPolice) ; si un de ses textes contenait
// une lettre inconnue des polices de base, la police complète est chargée (une fois par session) et le PDF est fabriqué une seconde fois avec
// elle. Un PDF sans telle lettre est donc fabriqué une seule fois, identique à celui d'avant, sans aucune requête de plus. Si la police ne peut
// pas être chargée (réseau, empreinte différente), on garde le premier PDF : formes simples et avertissement dans la barre d'état, comme avant.
// Une fois la police chargée, pdfTexte garde les lettres qu'elle connaît, et chaque texte (ligne, cellule, mot du texte enrichi) qui en contient
// est écrit avec elle, dans le style en cours ; les autres textes restent dans la police du document (Helvetica ou Times), sans changement.
const POLICE_COMPLETE = 'NotoSans';
const FICHIERS_POLICE_COMPLETE = {   // chemins écrits en entier : construire.js en calcule l'empreinte
  normal: () => fichierLibVerifie('polices/noto-sans/2.015/NotoSans-Regular.ttf'),
  bold: () => fichierLibVerifie('polices/noto-sans/2.015/NotoSans-Bold.ttf'),
  italic: () => fichierLibVerifie('polices/noto-sans/2.015/NotoSans-Italic.ttf'),
  bolditalic: () => fichierLibVerifie('polices/noto-sans/2.015/NotoSans-BoldItalic.ttf'),
};
const _policePDF = { prete: false, fichiers: null, couverts: null, enCours: null };
let _pdfBesoinPolice = 0;   // nombre de textes qui ont demandé une lettre inconnue des polices de base (police complète pas encore chargée)
// texte qui demande la police complète : un caractère hors des polices de base (les signes typographiques qu'elles ont restent dans la police du document)
const BESOIN_POLICE_COMPLETE = /[^\x00-\xFF€•’‘“”…—–]/;
const policeCompleteCouvre = ch => !!_policePDF.couverts && _policePDF.couverts.has(ch.codePointAt(0));
// Charge les quatre styles (une seule fois par session ; un échec pourra être retenté au PDF suivant) ; rend true si la police est prête
function chargerPolicePDF({ delai = 30000 } = {}) {
  if (_policePDF.prete) return Promise.resolve(true);
  if (_policePDF.enCours) return _policePDF.enCours;
  const binaire = b => { const o = new Uint8Array(b); let t = ''; for (let i = 0; i < o.length; i += 8192) t += String.fromCharCode.apply(null, o.subarray(i, i + 8192)); return t; };
  const p = (async () => {
    let minuterie = null;
    try {
      const styles = Object.keys(FICHIERS_POLICE_COMPLETE);
      const lus = await Promise.race([Promise.all(styles.map(async s => binaire(await (await FICHIERS_POLICE_COMPLETE[s]()).arrayBuffer()))),
        new Promise((_, ko) => { minuterie = setTimeout(() => ko(new Error('police complète inaccessible (délai dépassé)')), delai); })]);
      // lettres connues des quatre styles : lues dans la table des caractères de chaque fichier (un fichier illisible fait échouer le chargement)
      let couverts = null;
      lus.forEach(t => { const o = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) o[i] = t.charCodeAt(i);
        const c = new Set(Object.keys(window.jspdf.jsPDF.API.TTFFont.open(o).cmap.unicode.codeMap).map(Number)); couverts = couverts ? new Set([...couverts].filter(x => c.has(x))) : c; });
      if (!couverts || couverts.size < 1000) throw new Error('police complète illisible');
      Object.assign(_policePDF, { fichiers: Object.fromEntries(styles.map((s, i) => [s, lus[i]])), couverts, prete: true });
      return true;
    } catch (e) { return false; } finally { clearTimeout(minuterie); _policePDF.enCours = null; }
  })();
  _policePDF.enCours = p; return p;
}
// Branché sur chaque document jsPDF (événement « initialized ») : un texte qui contient une lettre de la police complète est mesuré, coupé et
// écrit avec elle (même style que la police en cours), puis la police du document est remise. Sans police complète chargée : aucun effet.
function brancherPoliceComplete() {
  const doc = this, orig = {}, enregistres = new Set();
  const besoin = t => Array.isArray(t) ? t.some(x => typeof x === 'string' && BESOIN_POLICE_COMPLETE.test(x)) : typeof t === 'string' && BESOIN_POLICE_COMPLETE.test(t);
  const avec = (t, f) => {
    if (!_policePDF.prete || !besoin(t)) return f();
    const p = doc.getFont(); if (p.fontName === POLICE_COMPLETE) return f();
    const st = _policePDF.fichiers[p.fontStyle] ? p.fontStyle : 'normal';
    if (!enregistres.has(st)) { doc.addFileToVFS(`${POLICE_COMPLETE}-${st}.ttf`, _policePDF.fichiers[st]); doc.addFont(`${POLICE_COMPLETE}-${st}.ttf`, POLICE_COMPLETE, st, 'Identity-H'); enregistres.add(st); }
    doc.setFont(POLICE_COMPLETE, st);
    try { return f(); } finally { doc.setFont(p.fontName, p.fontStyle); }
  };
  ['text', 'getTextWidth', 'splitTextToSize'].forEach(n => { orig[n] = doc[n]; doc[n] = function (t, ...a) { return avec(t, () => orig[n].call(this, t, ...a)); }; });
  // largeur demandée pour une police précise (options.font, appel interne de jsPDF) : laissée telle quelle
  orig.getStringUnitWidth = doc.getStringUnitWidth;
  doc.getStringUnitWidth = function (t, o) { return o && o.font ? orig.getStringUnitWidth.call(this, t, o) : avec(t, () => orig.getStringUnitWidth.call(this, t, o)); };
}
// Fabrique un PDF (fabriquer() rend le document, sans l'enregistrer) ; refait avec la police complète si un de ses textes en a besoin (voir plus haut).
// fabriquer ne doit rien écrire dans Grist ni rien changer d'autre que le document : il peut être appelé deux fois.
async function pdfAvecPolice(fabriquer) {
  const n = _pdfBesoinPolice, doc = await fabriquer();
  if (_pdfBesoinPolice === n || _policePDF.prete) return doc;
  clearTimeout(_pdfAdaptesMinuteur);   // l'avertissement « nom adapté » attend : la police complète va peut-être écrire ces lettres
  if (!await chargerPolicePDF()) { _pdfAdaptesMinuteur = setTimeout(signalerAdaptationsPDF, 500); return doc; }   // secours : le premier PDF, et l'avertissement
  _pdfAdaptes.clear();
  return fabriquer();
}
// Les polices standard du PDF ne connaissent que l'alphabet latin : on remplace les caractères spéciaux
// P46 : une lettre que la police ne connaît pas (ł, ı, ş, ğ, č, ő…) n'est plus effacée en silence : elle est écrite sous sa forme simple
// (« Łukasz » → « Lukasz », « Yılmaz » → « Yilmaz ») et la barre d'état le signale une fois le PDF prêt. Les lettres d'Europe de l'Ouest
// (é, ç, ñ, ø, ß…) ne changent pas. Une lettre sans forme simple (autre alphabet) est toujours retirée, mais signalée elle aussi.
const LETTRES_SIMPLES = { 'ł': 'l', 'Ł': 'L', 'ı': 'i', 'İ': 'I', 'đ': 'd', 'Đ': 'D', 'ħ': 'h', 'Ħ': 'H', 'ŧ': 't', 'Ŧ': 'T', 'ŋ': 'n', 'Ŋ': 'N', 'ĸ': 'k', 'ə': 'e', 'Ə': 'E',
  'ĳ': 'ij', 'Ĳ': 'IJ', 'ŀ': 'l', 'Ŀ': 'L', 'ſ': 's', 'ẞ': 'SS', 'ƒ': 'f' };
const lettreSimple = ch => { if (LETTRES_SIMPLES[ch] !== undefined) return LETTRES_SIMPLES[ch];
  const d = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return d !== ch && /^[\x20-\x7E\xA0-\xFF]+$/.test(d) ? d : ''; };
const _pdfAdaptes = new Map(); let _pdfAdaptesMinuteur = null;
function signalerAdaptationsPDF() {
  if (!_pdfAdaptes.size || !$('#etat')) return;
  const [[mot, ecrit]] = _pdfAdaptes, n = _pdfAdaptes.size, base = $('#etat').textContent || ''; _pdfAdaptes.clear();
  etat(`${base ? `${base} · ` : ''}PDF : ${n > 1 ? `${n} noms adaptés` : 'un nom adapté'} à la police du document (« ${mot} » écrit « ${ecrit || '…'} »${n > 1 ? ', entre autres' : ''})`);
}
function adapterLettresPDF(t) {
  if (!/[^\x00-\xFF€•]/.test(t)) return t;
  const complete = _policePDF.prete;   // P120 : police complète chargée : ses lettres sont gardées (lettres et accents réunis : forme NFC)
  if (complete) t = t.normalize('NFC');
  return t.replace(/[^\s]*[^\x00-\xFF€•\s][^\s]*/gu, mot => {
    const adapte = mot.replace(/[^\x00-\xFF€•]/gu, ch => complete && policeCompleteCouvre(ch) ? ch : lettreSimple(ch));
    // seul un mot qui contient une lettre inconnue de la police est signalé (pas un pictogramme retiré)
    if (/\p{L}/u.test(mot.replace(/[\x00-\xFF]/g, '').replace(/./gu, ch => complete && policeCompleteCouvre(ch) ? '' : ch))) {
      if (!complete) _pdfBesoinPolice++;   // P120 : la police complète saurait peut-être l'écrire (pdfAvecPolice)
      _pdfAdaptes.set(mot, adapte); clearTimeout(_pdfAdaptesMinuteur); _pdfAdaptesMinuteur = setTimeout(signalerAdaptationsPDF, 500); }
    return adapte; });
}
const pdfTexte = v => { const t = adapterLettresPDF(pdfTexteBrut(v)); return _policePDF.prete ? t.replace(PDF_HORS_POLICE, ch => (policeCompleteCouvre(ch) ? ch : '')) : t.replace(PDF_HORS_POLICE, ''); };
const pdfTexteBrut = v => String(v ?? '').replace(/œ/g, 'oe').replace(/Œ/g, 'OE').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/—/g, '-').replace(/[   ]/g, ' ').replace(/[−–]/g, '-').replace(/→/g, '>').replace(/[✓]/g, 'Oui').replace(/[✗]/g, 'Non')
  .replace(/🔒\s?/g, '');
const PDF_HORS_POLICE = /[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF€’‘“”…—•]/g;   // ce qui reste hors de la police est retiré

// ----- Mise en page (alpha 0.63) : réglages du modèle (page « Modèles de documents »), sinon ceux prévus par le document -----
const MEP_MARGES = { etroites: 7, normales: 10, larges: 16 }, MEP_POLICE = { petite: 0.88, normale: 1, grande: 1.18 };
const MEP_RETRAIT = { compactes: 0.9, normales: 1.4, standard: 2.2, aerees: 2.8, ecriture: 2 };
function miseEnPage(M, { paysage, compact, bordsNets, pageParSection }) {
  return {
    paysage: M.orientation ? M.orientation === 'paysage' : paysage,
    marge: MEP_MARGES[M.marges] ?? 10, fz: MEP_POLICE[M.police] ?? 1,
    lignes: M.lignes || (bordsNets ? 'standard' : compact ? 'compactes' : 'normales'),
    style: M.style || (bordsNets ? 'grille' : 'zebre'),
    parPage: M.parPage || (pageParSection ? '1' : 'suite'),
    colonnes: M.colonnes === '2' ? 2 : 1, coupure: M.coupure === 'groupe', numerotation: M.numerotation || 'simple',
  };
}
// « Une nouvelle page à chaque groupe » : un tableau séparé par classe (ou par chambre) devient un tableau par groupe
function decouperParGroupe(sc) {
  if (!sc.separer || !sc.lignes.length) return [sc];
  const out = []; let cur = null;
  sc.lignes.forEach((l, i) => { let g = ''; try { g = sc.separer(i); } catch (e) { g = ''; }
    if (!cur || g !== cur.g) { const debut = i;
      cur = { ...sc, g, lignes: [], separer: null, nouvellePage: out.length > 0, titre: [sc.titre, g].filter(Boolean).join(' · '),
        griser: sc.griser ? (r, c) => sc.griser(debut + r, c) : null, barres: sc.barres ? { ...sc.barres, valeurs: sc.barres.valeurs.slice(debut) } : null,
        ...(sc.gras ? { gras: r => sc.gras(debut + r) } : {}) };
      out.push(cur); }
    cur.lignes.push(l); });
  // P137 (alpha 0.73.12) : un pied « final » (total d'un tableau de travail) ne se répète pas sous chaque groupe : seulement sous le dernier
  if (sc.piedFinal) out.forEach((x, i) => { if (i < out.length - 1) x.pied = null; });
  return out;
}

async function exporterPDF({ modele = '', nom, titre, sousTitre = '', entetes, lignes, pied = null, paysage = true, droite = [], largeurs = {}, bordsNets = false, annotations = null, sections = null, avantTableau = null, compact = false, pageParSection = false, apercu = false, modeleForce = null }) {
  try {
    if (!apercu) { etat('Préparation du PDF…'); if (S.page === 'infirmerie') tracerConsultation(null, 'médicales', `Export PDF : ${titre}`); }
    await chargerJsPDF();
    // Modèle du document : titre, textes, mise en page, en-tête (l'aperçu de la page Modèles passe les réglages affichés, non enregistrés)
    const M = modeleForce ? { ...modeleForce, commun: communModeles() } : modele ? await modelePDF(modele) : { commun: communModeles() }, C = M.commun;
    const vars = varsModele({ titre, sous_titre: sousTitre });
    if (M.titre) titre = remplirModele(M.titre, vars);
    if (M.sousTitre) sousTitre = remplirModele(M.sousTitre, vars);
    if ((M.options || {}).annotations === 'non') annotations = null;
    const R = miseEnPage(M, { paysage, compact, bordsNets, pageParSection });
    const coul = couleurModele(M), avecEntete = M.entete ? M.entete === 'oui' : !!C.enteteTableaux;
    // P120 : le document est fabriqué par pdfAvecPolice (une seconde fois, avec la police complète, si un texte en a besoin)
    const doc = await pdfAvecPolice(() => {
      const doc = new window.jspdf.jsPDF({ orientation: R.paysage ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });
      const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), m = R.marge, fz = R.fz, haut0 = m + 6, bas = Math.max(14, m + 4);
      const edite = remplirModele(C.piedTableaux || COMMUN_DEFAUT.piedTableaux, vars).replace(/^\s*·\s*/, '');
      const piedDePage = (n, total) => { doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(120); doc.text(pdfTexte(edite), m, H - 6);
        if (R.numerotation !== 'aucune') doc.text(R.numerotation === 'total' ? `Page ${n} sur ${total}` : `Page ${n}`, W - m, H - 6, { align: 'right' }); };
      let haut = 0;
      if (avecEntete) {
        // En-tête de l'établissement à droite : logo, sinon nom et adresse
        const lg = logosCourrier(C).entete;
        if (lg && lg.data) { const h = 14, w = Math.min(36, h * (lg.w / lg.h || 1.5)); try { doc.addImage(lg.data, W - m - w, 5, w, h); haut = 8; } catch (e) { /* image illisible */ } }
        else { doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(40); doc.text(pdfTexte(C.etablissement), W - m, 9, { align: 'right' });
          doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(110); String(C.adresse || '').split('\n').slice(0, 3).forEach((l, i) => doc.text(pdfTexte(l), W - m, 12.5 + i * 3, { align: 'right' })); haut = 6; }
      }
      doc.setFont('helvetica', 'bold'); doc.setFontSize(14 * fz); doc.setTextColor(20);
      const lt = doc.splitTextToSize(pdfTexte(titre), W - 2 * m - 4 - (avecEntete ? 50 : 0)); doc.text(lt, m + 2, m + 4 + haut / 2); haut += (lt.length - 1) * 5.5 * fz;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5 * fz); doc.setTextColor(90);
      const sous = doc.splitTextToSize(pdfTexte(sousTitre), W - 2 * m - 4); doc.text(sous, m + 2, m + 10 + haut);
      let y = m + 12 + haut + sous.length * 3.6 * fz;
      if (M.avant) { doc.setTextColor(30); y = paragraphesPDF(doc, remplirModele(M.avant, vars), m + 2, y + 3, W - 2 * m - 4, { taille: 9.5 * fz }); y += 1; }
      if (avantTableau) { avantTableau.dessin(doc, m, y, W - 2 * m, avantTableau.hauteur); y += avantTableau.hauteur + 10; }
      let secs = sections || [{ entetes, lignes, pied, droite, largeurs }];
      if (R.coupure) secs = secs.flatMap(decouperParGroupe);
      // Dimensions des lignes (taille du texte, hauteur des lignes, style des tableaux)
      const fs = (compact ? 7.6 : 7.2) * fz, pad = MEP_RETRAIT[R.lignes] ?? 1.4, minH = R.lignes === 'ecriture' ? 9 : 0;
      const STY = { zebre: { lineColor: [217, 224, 220], lineWidth: 0.1, alterne: true }, grille: { lineColor: [120, 120, 120], lineWidth: 0.2 }, lignes: { lineColor: [255, 255, 255], lineWidth: 0, traits: true } }[R.style] || { lineColor: [217, 224, 220], lineWidth: 0.1, alterne: true };
      const hLigne = (f, p) => f * 0.3528 * 1.2 + 2 * p;
      const estimer = sc => (sc.titre ? 7 : 0) + hLigne(fs, pad) + sc.lignes.length * Math.max(minH, sc.hauteur || 0, hLigne(fs, pad)) + (sc.pied ? hLigne(fs, pad) : 0) + 4;
      const nouvellePage = () => { doc.addPage(); y = haut0; };
      const titreSection = (sc, x) => { doc.setFont('helvetica', 'bold'); doc.setFontSize((compact ? 9.5 : 10.5) * fz); doc.setTextColor(...coul); doc.text(pdfTexte(sc.titre), x + 2, y + 4); };
      // Un tableau, dans toute la largeur ou dans une colonne (x, largeur) ; renvoie le bas du tableau
      const tableau = (sc, x, larg, y0, uneLigne = false) => {
        const dr = sc.droite || [], lg0 = sc.largeurs || {}, tot = Object.values(lg0).reduce((a, b) => a + b, 0);
        // largeurs fixées par le document : réduites si elles dépassent la colonne
        const k = tot > larg ? larg / tot : 1, lg = Object.fromEntries(Object.entries(lg0).map(([i, w]) => [i, w * k]));
        const fixe = sc.entetes.length && sc.entetes.every((_, i) => lg[i] > 0) ? sc.entetes.reduce((t, _, i) => t + lg[i], 0) : 0;
        doc.autoTable({
          ...(fixe && fixe <= larg ? { tableWidth: fixe } : {}),
          head: [sc.entetes.map(pdfTexte)], body: sc.lignes.map(l => l.map(pdfTexte)), foot: sc.pied ? [sc.pied.map(pdfTexte)] : undefined,
          startY: y0, margin: { left: x, right: W - x - larg, bottom: bas, top: haut0 }, showFoot: 'lastPage', rowPageBreak: uneLigne ? 'avoid' : 'auto',
          styles: { fontSize: fs, cellPadding: pad, overflow: uneLigne ? 'ellipsize' : 'linebreak', lineColor: STY.lineColor, lineWidth: STY.lineWidth, textColor: 30 },
          headStyles: { fillColor: coul, textColor: 255, fontStyle: 'bold' }, footStyles: { fillColor: [238, 238, 238], textColor: 20, fontStyle: 'bold' },
          alternateRowStyles: STY.alterne ? { fillColor: [246, 246, 246] } : {},
          bodyStyles: sc.hauteur || minH ? { minCellHeight: Math.max(sc.hauteur || 0, minH), valign: 'middle' } : {},
          columnStyles: Object.fromEntries([...dr.map(i => [i, { halign: 'right' }]), ...Object.entries(lg).map(([i, w]) => [i, { cellWidth: w, ...(dr.includes(Number(i)) ? { halign: 'right' } : {}) }])]),
          // Case grisée (ex. mercredi soir pour les élèves qui rentrent chez eux)
          didParseCell: d => { try { if (d.section === 'body' && sc.griser && sc.griser(d.row.index, d.column.index)) d.cell.styles.fillColor = [190, 190, 190];
            if (d.section === 'body' && sc.gras && sc.gras(d.row.index)) d.cell.styles.fontStyle = 'bold'; } catch (e) { /* ignoré */ } },   // P137 : sous-totaux en gras
          didDrawCell: d => {
            // Barre proportionnelle (PDF des statistiques)
            if (d.section === 'body' && sc.barres && d.column.index === sc.barres.col) {
              const v = sc.barres.valeurs[d.row.index] || 0; doc.setFillColor(...coul); doc.rect(d.cell.x + 1, d.cell.y + 1.2, Math.max(0.3, (d.cell.width - 2) * v), d.cell.height - 2.4, 'F');
            }
            // Style « traits horizontaux » : un trait sous chaque ligne
            if (STY.traits && d.section === 'body') { doc.setDrawColor(190, 190, 190); doc.setLineWidth(0.15); doc.line(d.cell.x, d.cell.y + d.cell.height, d.cell.x + d.cell.width, d.cell.y + d.cell.height); }
            // Séparateur entre chambres (épais) ou entre classes (léger)
            if (d.section !== 'body' || !sc.separer || d.row.index === 0) return;
            try { if (sc.separer(d.row.index) === sc.separer(d.row.index - 1)) return; } catch (e) { return; }
            doc.setDrawColor(...(sc.fort ? [20, 20, 20] : [110, 130, 120])); doc.setLineWidth(sc.fort ? 0.8 : 0.5); doc.line(d.cell.x, d.cell.y, d.cell.x + d.cell.width, d.cell.y);
          },
        });
        return doc.lastAutoTable.finalY;
      };
      const espace = compact ? 7 : 9;
      const N = R.parPage === 'suite' ? 0 : Math.max(1, Number(R.parPage) || 1) + (R.colonnes === 2 && Number(R.parPage) % 2 ? 1 : 0);
      const coupe = i => N && i > 0 && i % N === 0;
      let i = 0;
      while (i < secs.length) {
        const sc = secs[i], sc2 = secs[i + 1];
        const premierApresDessin = i === 0 && avantTableau && N === 1;
        // Deux colonnes : les éléments vont par paires, côte à côte, si la paire tient sur une page
        if (R.colonnes === 2 && sc2 && !sc.nouvellePage && !sc2.nouvellePage) {
          const larg = (W - 2 * m - 8) / 2, h = Math.max(estimer(sc), estimer(sc2));
          if (h <= H - haut0 - bas - 2) {
            if (coupe(i) || premierApresDessin || y + h > H - bas) nouvellePage();
            const p0 = doc.internal.getCurrentPageInfo().pageNumber, y0 = y;
            const colonne = (s, x) => { doc.setPage(p0); y = y0; if (s.titre) titreSection(s, x); let f = tableau(s, x, larg, y0 + (s.titre ? 6 : 0), true);
              if (s.note) { doc.setFont('helvetica', 'italic'); doc.setFontSize(7 * fz); doc.setTextColor(100); const l = doc.splitTextToSize(pdfTexte(s.note), larg - 4); doc.text(l, x + 2, f + 4); f += 2 + l.length * 3.2; }
              return f; };
            const f1 = colonne(sc, m), f2 = colonne(sc2, m + larg + 8);
            y = Math.max(f1, f2) + espace;
            i += 2; continue;
          }
        }
        if (sc.nouvellePage ? y > haut0 + 24 : coupe(i) || premierApresDessin) nouvellePage();
        if (sc.titre) {
          if (y > H - (compact ? 30 : 40)) nouvellePage();
          titreSection(sc, m); y += compact ? 6 : 7;
        }
        y = tableau(sc, m, W - 2 * m, y) + (compact ? 4 : 9);
        if (sc.note) { doc.setFont('helvetica', 'italic'); doc.setFontSize(7.5 * fz); doc.setTextColor(100); doc.text(pdfTexte(sc.note), m + 2, y + 1); y += 5; }
        if (compact) y += 3;
        i += 1;
      }
      if (M.apres) {
        const txt = remplirModele(M.apres, vars), n = txt.split('\n').length;
        if (y + n * 5 * fz > H - bas - 2) nouvellePage();
        doc.setTextColor(30); paragraphesPDF(doc, txt, m + 2, y + 3, W - 2 * m - 4, { taille: 9.5 * fz });
      }
      if (annotations) {
        // Feuille d'annotations des surveillants : une grande case par soir, avec la date à compléter
        doc.addPage();
        const mx = m, top = 24, gap = 6;
        doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.setTextColor(20); doc.text(pdfTexte(`${titre} · annotations des surveillants`), mx + 2, 14);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(90); doc.text(pdfTexte('Surveillant(s) : ______________________________________________'), mx + 2, 20);
        const cw = (W - 2 * mx - gap) / 2, chh = (H - top - 16 - gap) / 2;
        annotations.forEach((j, k) => {
          const x = mx + (k % 2) * (cw + gap), yy0 = top + Math.floor(k / 2) * (chh + gap);
          doc.setDrawColor(60); doc.setLineWidth(0.4); doc.rect(x, yy0, cw, chh);
          doc.setFillColor(...coul); doc.rect(x, yy0, cw, 9, 'F');
          doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text(pdfTexte(j), x + 3, yy0 + 6.2);
          const lj = doc.getTextWidth(pdfTexte(j));
          doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.text('le ____ / ____ / ________', x + 6 + lj, yy0 + 6.2);
          doc.setDrawColor(215); doc.setLineWidth(0.1);
          for (let yy = yy0 + 17; yy < yy0 + chh - 3; yy += 7) doc.line(x + 3, yy, x + cw - 3, yy);
        });
      }
      // Pied de page et numéros, une fois toutes les pages connues (« Page 2 sur 5 »)
      const total = doc.internal.getNumberOfPages();
      for (let p = 1; p <= total; p++) { doc.setPage(p); piedDePage(p, total); }
      return doc;
    });
    const total = doc.internal.getNumberOfPages();
    if (apercu) return { buffer: doc.output('arraybuffer'), pages: total };
    doc.save(`${nomDeFichier(nom)}.pdf`);
    etat('PDF téléchargé');
  } catch (err) { if (apercu) throw err; etat(''); erreur(`Édition du PDF impossible : ${err.message}. Tu peux utiliser l’export CSV.`); }
}
