// =====================================================================
// 13 bis. Lettres : mise en forme commune (formule d'appel, civilités, dates, adresse, texte enrichi) — P112 : sortie du module du conseil
//         de discipline, dont se servent aussi les candidatures (19), le moteur de documents (14 bis) et le publipostage (23) ; placée avant le PDF
// =====================================================================
// Formule d'appel d'après la civilité ; civilité d'un élève, d'un responsable ; date longue (« Lundi 5 octobre 2026 »), date d'une lettre
// (« 5 octobre 2026 »), heure « 14h30 »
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
// Texte enrichi d'un PDF (segments { t, b: gras, i: italique }) coupé dans la largeur w à partir de (x, y) ; rend le y sous la dernière ligne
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
  // Les mots consécutifs de même style sont écrits d'un seul tenant (espacement natif, plus régulier) ; P120 (alpha 0.73.11) : un mot écrit avec
  // la police complète (lettre inconnue des polices de base, police complète chargée) forme son propre morceau (avec l'espace qui le suit),
  // mesuré et écrit avec elle
  const complete = o => _policePDF.prete && BESOIN_POLICE_COMPLETE.test(pdfTexte(o.m));
  lignes.forEach(l => {
    const runs = []; l.forEach(o => { const r = runs[runs.length - 1]; if (r && style(r) === style(o) && (o.m === ' ' || complete(r) === complete(o))) r.m += o.m; else runs.push({ ...o }); });
    // jsPDF ignore les espaces en début de texte : on les convertit en décalage
    let cx = x; runs.forEach((o, ri) => { doc.setFont(police, style(o)); doc.setFontSize(taille); const m = pdfTexte(o.m), lead = m.match(/^\s*/)[0];
      cx += doc.getTextWidth(lead) * (ri && runs[ri - 1].b && !o.b ? 1.6 : 1);   // après du gras, l'espace paraît plus étroit à l'écran : on l'élargit un peu
      doc.text(m.slice(lead.length), cx, y); cx += doc.getTextWidth(m.slice(lead.length)) * (runs.length > 1 ? (o.b ? 1.018 : 1.004) : 1); }); y += h;   // correction : les visionneuses PDF rendent un peu plus large que les métriques de jsPDF (surtout en gras)
  });
  return y;
}
