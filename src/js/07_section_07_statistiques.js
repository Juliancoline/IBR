// =====================================================================
// 7. Statistiques
// =====================================================================
function compter(liste, fn) {
  const m = new Map();
  liste.forEach(e => { const v = fn(e); (Array.isArray(v) ? v : [v]).forEach(k => { const c = vide(k) ? 'Non renseigné' : k; m.set(c, (m.get(c) || 0) + 1); }); });
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

function barres(titre, donnees, { total, max = 10, couleur, action, note } = {}) {
  let d = donnees;
  if (d.length > max) { const reste = d.slice(max - 1).reduce((s, [, n]) => s + n, 0); d = [...d.slice(0, max - 1), [`Autres (${donnees.length - max + 1})`, reste]]; }
  const plus = Math.max(1, ...d.map(x => x[1]));
  if (S._graphes) S._graphes.push({ titre, d, total, note });
  return `<section class="graphe"><h2>${esc(titre)}</h2>${action ? '<p class="note graphe-cliquable">Graphique cliquable : clique sur une barre pour voir les élèves.</p>' : ''}${d.map(([lib, n], i) => {
    const c = typeof couleur === 'function' ? couleur(lib, i) : couleur || '#000091';
    const cliquable = action && !String(lib).startsWith('Autres') && lib !== 'Non renseigné';
    const tag = cliquable ? 'button' : 'div';
    return `<${tag} class="barre-ligne" ${cliquable ? `data-action="${action}" data-valeur="${esc(lib)}" title="Voir ces élèves"` : ''}>
      <span class="lib" title="${esc(lib)}">${esc(lib)}</span>
      <span class="piste"><span class="rempli" style="display:block;width:${(n / plus * 100).toFixed(1)}%;background:${esc(c)}"></span></span>
      <span class="val">${n}${total ? ` (${Math.round(n / total * 100)} %)` : ''}</span></${tag}>`;
  }).join('')}${note ? `<p class="note">${esc(note)}</p>` : ''}</section>`;
}

function anneau(titre, donnees, { couleurs = PALETTE, action } = {}) {
  const total = donnees.reduce((s, [, n]) => s + n, 0) || 1;
  if (S._graphes) S._graphes.push({ titre, d: donnees, total });
  let cumul = 0;
  const arcs = donnees.map(([, n], i) => { const deb = cumul / total * 360; cumul += n; return `${couleurs[i % couleurs.length]} ${deb}deg ${cumul / total * 360}deg`; });
  return `<section class="graphe"><h2>${esc(titre)}</h2>${action ? '<p class="note graphe-cliquable">Graphique cliquable : clique sur un libellé pour voir les élèves.</p>' : ''}<div class="anneau-bloc">
    <div class="anneau" data-total="${total}" style="background:conic-gradient(${arcs.join(',')})"></div>
    <ul class="legende">${donnees.map(([lib, n], i) => `<li><i style="background:${couleurs[i % couleurs.length]}"></i>
      ${action ? `<a href="#" data-action="${action}" data-valeur="${esc(lib)}">${esc(lib)}</a>` : esc(lib)} : <b>${n}</b> (${Math.round(n / total * 100)} %)</li>`).join('')}</ul>
  </div></section>`;
}

function listeStat(x) {
  const triable = !!x.evenements, parSaisie = triable && S.statTriCas !== 'classe';
  const tri = triable ? `<div class="bascule" role="group" aria-label="Ordre de la liste"><button data-tri-cas="saisie" aria-pressed="${parSaisie}">Dernières saisies d’abord</button><button data-tri-cas="classe" aria-pressed="${!parSaisie}">Par classe</button></div>` : '';
  const lien = (e, t) => `<button class="lien-eleve" data-eleve="${idSur(e.id)}">${esc(t)}</button>`;
  const corps = parSaisie
    ? `<thead><tr><th>Saisi le</th><th>Nom</th><th>Prénom</th><th>Classe</th><th>Changement</th><th>Saisi par</th></tr></thead>
    <tbody>${x.evenements().map(v => `<tr><td class="s">${esc(dateSaisie(v.le))}</td><td class="s">${lien(v.e, maj(v.e[COL.nom]))}</td><td class="s">${lien(v.e, v.e[COL.prenom] || '')}</td>
      <td class="s">${esc(v.e[COL.classe] || '')}</td><td class="s" style="white-space:normal">${esc(v.texte)}</td><td class="s">${esc(v.auteur || '')}</td></tr>`).join('') || '<tr><td colspan="6" class="vide">Aucun changement.</td></tr>'}</tbody>`
    : `<thead><tr><th>Nom</th><th>Prénom</th><th>Classe</th><th>Régime</th><th>Détail</th></tr></thead>
    <tbody>${trierEleves(x.l).map(e => `<tr><td class="s">${lien(e, maj(e[COL.nom]))}</td>
      <td class="s">${lien(e, e[COL.prenom] || '')}</td><td class="s">${esc(e[COL.classe] || '')}</td>
      <td class="s">${esc(e[COL.regime] || '')}</td><td class="s" style="white-space:normal">${esc(x.detail(e))}</td></tr>`).join('') || '<tr><td colspan="5" class="vide">Aucun élève.</td></tr>'}</tbody>`;
  return `<section class="graphe" id="stat-liste" style="margin-bottom:18px"><div class="actions" style="margin-bottom:10px"><h2 style="margin:0">${esc(x.titre)} (${x.l.length})</h2>
    ${tri}<span style="flex:1"></span><button class="bouton second" id="sl-csv">CSV</button><button class="bouton second" id="sl-pdf">PDF</button><button class="bouton second" id="sl-fermer">Fermer</button></div>
    ${parSaisie ? '<p class="note" style="margin-top:0">Un élève apparaît une fois par changement (démission, arrivée, classe, régime), du plus récemment saisi au plus ancien.</p>' : ''}
    <div class="conteneur-table" style="max-height:420px"><table class="travail">${corps}</table></div></section>`;
}

// ----- Effectif pluriannuel : saisie des années passées, année en cours calculée -----
const MOIS_SCOLAIRES = ['Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet'];
function effectifsMensuelsEnCours() {
  const an = dmy(DATE_RENTREE).getUTCFullYear(), auj = new Date();
  return MOIS_SCOLAIRES.map((m, i) => {
    const annee = i < 5 ? an : an + 1, mo = (7 + i) % 12;
    const debut = new Date(Date.UTC(annee, mo, 1)), fin = new Date(Date.UTC(annee, mo + 1, 0));
    if (debut > auj) return null;
    return effectifAu(fin > auj ? new Date(Date.UTC(auj.getFullYear(), auj.getMonth(), auj.getDate())) : fin);
  });
}
// Les effectifs enregistrés sont du JSON relu de Parametres_generaux, modifiable hors du widget : seule la forme que le widget écrit
// lui-même est gardée (années « 2023-2024 », effectifs en nombres, listes de textes). Tout le reste est écarté à la lecture.
const effectifSur = v => { const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN; return Number.isFinite(n) ? n : null; };
const objetEffectifs = o => !!o && typeof o === 'object' && !Array.isArray(o);
// Historique mensuel : { année: [12 effectifs de fin de mois, ou null] }
const nettoyerHistorique = o => !objetEffectifs(o) ? {} : Object.fromEntries(Object.keys(o).filter(a => RE_ANNEE.test(a))
  .map(a => [a, Array.from({ length: 12 }, (_, i) => effectifSur(Array.isArray(o[a]) ? o[a][i] : null))]));
// Effectifs d'octobre : { année: { classe: effectif }, _annees, _classes, _masquees, _classesRetirees }
function nettoyerOctobre(o) {
  if (!objetEffectifs(o)) return {};
  const textes = l => (Array.isArray(l) ? l : []).filter(x => typeof x === 'string' || typeof x === 'number').map(String);
  const R = Object.fromEntries(Object.keys(o).filter(a => RE_ANNEE.test(a))
    .map(a => [a, Object.fromEntries(Object.entries(objetEffectifs(o[a]) ? o[a] : {}).filter(([c]) => c !== '__proto__').map(([c, n]) => [c, effectifSur(n)]))]));
  ['_annees', '_masquees'].forEach(k => { const l = textes(o[k]).filter(a => RE_ANNEE.test(a)); if (l.length) R[k] = l; });
  ['_classes', '_classesRetirees'].forEach(k => { const l = textes(o[k]); if (l.length) R[k] = l; });
  return R;
}
async function chargerHistorique() {
  S.historique = {}; S.historiqueLigne = null;
  try {
    const { ligne, valeur } = await paramLire('effectifs_historiques');
    S.historiqueLigne = ligne; if (valeur) { try { S.historique = nettoyerHistorique(JSON.parse(valeur || '{}')); } catch (e) { /* ignoré */ } }
    S.historique = (valeur ? S.historique : null) || {};
  } catch (e) { /* facultatif */ }
}
function courbesEffectifs(series) {
  const W = 760, H = 300, g = 46, d = 16, h = 20, b = 34;
  const vals = series.flatMap(s => s.v.filter(v => v !== null && v !== undefined && v !== ''));
  if (!vals.length) return '<p class="vide">Saisis des effectifs pour voir la courbe.</p>';
  let min = Math.min(...vals), max = Math.max(...vals); const marge = Math.max(5, (max - min) * 0.15); min = Math.max(0, Math.floor((min - marge) / 5) * 5); max = Math.ceil((max + marge) / 5) * 5;
  const x = i => g + i * (W - g - d) / 11, y = v => h + (H - h - b) * (1 - (v - min) / (max - min || 1));
  const pas = Math.max(5, Math.ceil((max - min) / 5 / 5) * 5), graduations = [];
  for (let v = min; v <= max; v += pas) graduations.push(v);
  const lignes = series.map((s, i) => {
    const pts = s.v.map((v, j) => v === null || v === undefined || v === '' ? null : [x(j), y(Number(v)), v]);
    const segs = []; let cur = [];
    pts.forEach(p => { if (p) cur.push(p); else if (cur.length) { segs.push(cur); cur = []; } }); if (cur.length) segs.push(cur);
    return segs.map(sg => `<polyline fill="none" stroke="${esc(s.c)}" stroke-width="${s.fort ? 3.5 : 2}" ${s.fort ? '' : 'stroke-opacity=".85"'} points="${sg.map(p => p.slice(0, 2).join(',')).join(' ')}"/>`).join('')
      + pts.filter(Boolean).map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${s.fort ? 4 : 3}" fill="${esc(s.c)}"><title>${esc(s.nom)}, ${MOIS_SCOLAIRES[pts.indexOf(p)]} : ${esc(p[2])}</title></circle>`).join('');
  }).join('');
  return `<div class="graphe-defile"><svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${Math.round(W * 1.3)}px;min-width:560px;height:auto" role="img" aria-label="Évolution mensuelle des effectifs par année">
    ${graduations.map(v => `<line x1="${g}" x2="${W - d}" y1="${y(v)}" y2="${y(v)}" stroke="#e3e8e5"/><text x="${g - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#5d6b64">${v}</text>`).join('')}
    ${MOIS_SCOLAIRES.map((m, j) => `<text x="${x(j)}" y="${H - 12}" text-anchor="middle" font-size="11" fill="#5d6b64">${m.slice(0, 4)}.</text>`).join('')}
    ${lignes}</svg></div>
    <ul class="legende" style="display:flex;flex-wrap:wrap;gap:4px 16px">${series.map(s => `<li><i style="background:${esc(s.c)}"></i>${esc(s.nom)}${s.fort ? ' (en cours)' : ''}</li>`).join('')}</ul>`;
}

// ----- Effectifs d'octobre : total pluriannuel et détail par classe -----
const I_OCT = MOIS_SCOLAIRES.indexOf('Octobre');
async function chargerOctobreClasses() {
  S.octClasses = {}; S.octLigne = null;
  try { const { ligne, valeur } = await paramLire('effectifs_octobre_classes'); S.octLigne = ligne; if (valeur) S.octClasses = nettoyerOctobre(JSON.parse(valeur || '{}'));
    S.octClasses = (valeur ? S.octClasses : null) || {}; } catch (e) { /* facultatif */ }
}
// Diagramme en barres verticales, groupées (une barre par série) : utilisé pour les années et pour les classes.
// (alpha 0.63) Dessiné à sa taille naturelle (le texte garde 11 px, il n'est plus agrandi) ; chaque libellé est coupé en lignes
// dans la largeur de son groupe, qui s'élargit pour le mot le plus long : les noms de classe ne se chevauchent plus.
function barresGroupees(groupes, series, { hauteur = 260, valeurs = true } = {}) {
  const max = Math.max(1, ...groupes.flatMap(g => series.map(s => Number(g.v[s.cle]) || 0)));
  const nb = series.length, CAR = 6.4, lb = nb > 1 ? 14 : 30, gap = nb > 1 ? 18 : 26;
  const motMax = Math.max(4, ...groupes.flatMap(g => String(g.nom).split(/\s+/).map(m => m.length)));
  const lg = Math.max(nb * lb + gap, Math.min(140, Math.ceil(motMax * CAR) + 14));
  const parLigne = Math.max(3, Math.floor((lg - 6) / CAR));
  const lignesDe = nom => { const L = []; String(nom).split(/\s+/).filter(Boolean).forEach(m => { if (L.length && `${L[L.length - 1]} ${m}`.length <= parLigne) L[L.length - 1] += ` ${m}`; else L.push(m); });
    return L.length > 3 ? [L[0], L[1], `${L.slice(2).join(' ').slice(0, parLigne - 1)}…`] : L; };
  const etiq = groupes.map(g => lignesDe(g.nom)), nl = Math.max(1, ...etiq.map(l => l.length));
  const gauche = 46, b = 22 + nl * 13, h0 = 20, H = hauteur + (nl - 1) * 13, W = Math.max(gauche + groupes.length * lg + 10, 320);
  const y = v => h0 + (H - h0 - b) * (1 - v / max);
  const pas = Math.max(5, Math.ceil(max / 5 / 5) * 5), grad = []; for (let v = 0; v <= max; v += pas) grad.push(v);
  return `<div class="graphe-defile"><svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;min-width:${Math.min(W, 560)}px;height:auto" role="img">
    ${grad.map(v => `<line x1="40" x2="${W - 6}" y1="${y(v)}" y2="${y(v)}" stroke="#e3e8e5"/><text x="34" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#5d6b64">${v}</text>`).join('')}
    ${groupes.map((g, i) => { const x0 = gauche + i * lg + (lg - nb * lb) / 2;
      return series.map((s, j) => { const v = g.v[s.cle]; if (v === null || v === undefined || v === '') return ''; const x = x0 + j * lb;
        return `<rect x="${x}" y="${y(Number(v))}" width="${lb - 2}" height="${Math.max(0, H - b - y(Number(v)))}" fill="${esc(s.c)}" rx="2"><title>${esc(g.nom)} · ${esc(s.nom)} : ${esc(v)}</title></rect>
          ${valeurs && nb <= 2 ? `<text x="${x + (lb - 2) / 2}" y="${y(Number(v)) - 4}" text-anchor="middle" font-size="${nb > 1 ? 9 : 11}" fill="#1d2521">${esc(v)}</text>` : ''}`; }).join('')
        + `<text x="${gauche + i * lg + lg / 2}" y="${H - b + 15}" text-anchor="middle" font-size="11" fill="#1d2521"><title>${esc(g.nom)}</title>${etiq[i].map((l, k) => `<tspan x="${gauche + i * lg + lg / 2}" dy="${k ? 13 : 0}">${esc(l)}</tspan>`).join('')}</text>`; }).join('')}
  </svg></div>${nb > 1 ? `<div class="legende-classes" style="margin-top:6px">${series.map(s => `<span style="--c:${esc(s.c)}">${esc(s.nom)}</span>`).join('')}</div>` : ''}`;
}
// Diagramme en barres groupées dans un PDF (jsPDF), avec légende
function dessinerBarresPDF(doc, x0, y0, W, H, groupes, seriesTout) {
  // seules les séries qui ont au moins une valeur prennent de la place
  const series = seriesTout.filter(s => groupes.some(g => g.v[s.cle] !== null && g.v[s.cle] !== undefined && g.v[s.cle] !== ''));
  const rgb = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16));
  const max = Math.max(1, ...groupes.flatMap(g => series.map(s => Number(g.v[s.cle]) || 0)));
  const pas = Math.max(5, Math.ceil(max / 5 / 5) * 5), haut = Math.ceil(max / pas) * pas;
  const gx = x0 + 10, lx = W - 12, bas = y0 + H - 22, top = y0 + 4, Y = v => bas - (bas - top) * v / haut;
  doc.setFontSize(7); doc.setTextColor(90); doc.setDrawColor(225); doc.setLineWidth(0.1);
  for (let v = 0; v <= haut; v += pas) { doc.line(gx, Y(v), gx + lx, Y(v)); doc.text(String(v), gx - 2, Y(v) + 1, { align: 'right' }); }
  const lg = lx / Math.max(1, groupes.length), lb = Math.min(9, (lg * 0.82) / Math.max(1, series.length));
  groupes.forEach((g, i) => {
    const xg = gx + i * lg + (lg - lb * series.length) / 2;
    series.forEach((s, j) => { const v = g.v[s.cle]; if (v === null || v === undefined || v === '') return;
      const xb = xg + j * lb; doc.setFillColor(...rgb(s.c)); doc.rect(xb, Y(Number(v)), lb - 0.6, bas - Y(Number(v)), 'F');
      if (lb >= 2.2) { doc.setFontSize(Math.min(6.5, Math.max(4.5, lb * 1.6))); doc.setTextColor(40); doc.text(String(v), xb + (lb - 0.6) / 2, Y(Number(v)) - 0.8, { align: 'center' }); } });
    // libellé de la classe sur une ou deux lignes, dans la largeur du groupe
    doc.setFontSize(groupes.length > 12 ? 6.5 : 7.5); doc.setTextColor(30);
    doc.text(doc.splitTextToSize(pdfTexte(g.nom), lg - 1).slice(0, 2), gx + i * lg + lg / 2, bas + 4, { align: 'center' });
  });
  let x = gx, yL = bas + 15; doc.setFontSize(8);
  series.forEach(s => { doc.setFillColor(...rgb(s.c)); doc.rect(x, yL - 2.6, 3, 3, 'F'); doc.setTextColor(40); doc.text(pdfTexte(s.nom), x + 4.5, yL); x += doc.getTextWidth(pdfTexte(s.nom)) + 12; });
}
// Années et classes ajoutées ou retirées à la main (alpha 0.60) : rangées avec le détail, sous des clés qui commencent par « _ »
const RE_ANNEE = /^(\d{4})-(\d{4})$/;
const anneeValide = a => { const m = RE_ANNEE.exec(String(a || '').trim()); return !!m && Number(m[2]) === Number(m[1]) + 1; };
const metaOct = O => { ['_annees', '_classes', '_masquees', '_classesRetirees'].forEach(k => { if (!Array.isArray(O[k])) O[k] = []; }); return O; };
const anneesDe = O => Object.keys(O || {}).filter(k => RE_ANNEE.test(k));
const aDesValeurs = v => (Array.isArray(v) ? v : Object.values(v || {})).some(x => x !== null && x !== undefined && x !== '');
// P69 : une classe dont le libellé court a changé garde ses effectifs d'octobre sous l'ancien nom. La fusion les fait passer sous le nom actuel,
// dans le détail O ({ année: { classe: effectif } }). Rend les années où les deux classes ont chacune un effectif : rien n'est alors changé
// (deux classes différentes ne sont pas mélangées). Sert au bouton « Fusionner » de l'onglet ; peut servir au renommage d'une classe.
function fusionnerClassesOctobre(O, de, vers) {
  const plein = (a, c) => { const v = (O[a] || {})[c]; return v !== undefined && v !== null && v !== ''; };
  if (!de || !vers || de === vers) return [];
  const conflits = anneesDe(O).filter(a => plein(a, de) && plein(a, vers));
  if (conflits.length) return conflits;
  anneesDe(O).forEach(a => { if (!O[a] || typeof O[a] !== 'object') return; if (plein(a, de)) O[a][vers] = O[a][de]; delete O[a][de]; });
  if (Array.isArray(O._classes)) O._classes = O._classes.filter(x => x !== de);
  return [];
}
function vueOctobre() {
  const an = dmy(DATE_RENTREE).getUTCFullYear(), courante = `${an}-${an + 1}`;
  if (!S.brouillonOct) S.brouillonOct = cloner(S.octClasses || {});
  const O = metaOct(S.brouillonOct), H = S.historique || {};
  // Années : celles qui ont des effectifs (historique mensuel ou détail par classe) et celles ajoutées à la main, sauf celles retirées, puis l'année en cours
  const annees = [...new Set([...Object.keys(H).filter(a => RE_ANNEE.test(a) && aDesValeurs(H[a])), ...anneesDe(O), ...O._annees])].filter(a => a !== courante && a < courante && !O._masquees.includes(a)).sort();
  const toutes = [...annees, courante];
  const finOct = new Date(Date.UTC(an, 9, 31)), dateC = finOct < aujourdhuiUTC() ? finOct : aujourdhuiUTC();
  const photo = photoAu(dateC).filter(x => x.present);
  const actuel = {}; photo.forEach(x => { const c = courtClasse(x.classe || ''); if (c) actuel[c] = (actuel[c] || 0) + 1; });
  const valeur = (a, c) => a === courante ? (actuel[c] ?? (EFFECTIFS.some(x => x[1] === c) ? 0 : null)) : (O[a] || {})[c];
  // P32 : le total d'une année passée est celui saisi dans « Effectif pluriannuel » (mois d'octobre) ; s'il manque, la somme du détail par classe
  // le remplace (signalée « somme des classes »). L'année en cours prend l'effectif à la même date que le détail (dateC), même avant le 1er octobre.
  const totalSaisi = a => (H[a] || [])[I_OCT] ?? null;
  const totalOct = a => a === courante ? photo.length : totalSaisi(a) ?? sommeClasses(a);
  const totalEstSomme = a => a !== courante && totalSaisi(a) === null && sommeClasses(a) !== null;
  const sommeClasses = a => { const v = Object.values(a === courante ? actuel : (O[a] || {})).filter(x => x !== null && x !== '' && x !== undefined); return v.length ? v.reduce((s, x) => s + Number(x), 0) : null; };
  // Classes : celles d'aujourd'hui dans l'ordre habituel, puis les anciennes classes
  const actuelles = EFFECTIFS.map(c => c[1]);
  const anciennes = [...new Set([...annees.flatMap(a => Object.keys(O[a] || {})), ...O._classes])].filter(c => !actuelles.includes(c) && !O._classesRetirees.includes(c)).sort();
  const classes = [...actuelles, ...anciennes];
  const couleursA = ['#a3aea8', '#6b4c9a', '#1d6fa3', '#5b8c2a', '#b7791f', '#a8436b', '#4a5568'];
  const seriesA = toutes.map((a, i) => ({ cle: a, nom: a, c: a === courante ? '#b42318' : couleursA[(toutes.length - 2 - i + couleursA.length * 3) % couleursA.length] }));
  const vue = S.octVue || 'classes', peutOct = peutModifier('Statistiques');
  const fusion = S.octFusion && anciennes.includes(S.octFusion.de) ? S.octFusion : { de: anciennes[0] || '', vers: '' };
  const choixClasse = S.octClasse || '';
  // P8 : graphiques, écarts, totaux et notes sont refaits par des fonctions, pour une mise à jour sur place à chaque saisie (le tableau n'est pas redessiné)
  const grapheClasses = () => vue === 'classes'
    ? barresGroupees(classes.filter(c => toutes.some(a => Number(valeur(a, c)) > 0)).map(c => ({ nom: c, v: Object.fromEntries(toutes.map(a => [a, valeur(a, c)])) })), seriesA, { hauteur: 300 })
    : barresGroupees(toutes.map(a => ({ nom: a, v: { n: vue === 'classe' ? valeur(a, choixClasse) : null } })), [{ cle: 'n', nom: choixClasse, c: couleurClasse(choixClasse) }]);
  const ecart = (a, c, i) => { if (i === 0) return ''; const p = valeur(toutes[i - 1], c), v = valeur(a, c); if (p === undefined || p === null || p === '' || v === undefined || v === null || v === '') return '';
    const d = Number(v) - Number(p); return d ? `<span class="${d > 0 ? 'hausse' : 'baisse'}">${d > 0 ? '+' : ''}${d}</span>` : ''; };
  const grapheTotal = () => `${barresGroupees(toutes.map(a => ({ nom: a, v: { n: totalOct(a) } })), [{ cle: 'n', nom: 'Octobre', c: '#1d6fa3' }])}
      <p class="note">${toutes.map((a, i) => { const v = totalOct(a), p = i ? totalOct(toutes[i - 1]) : null; return v === null ? '' : `${esc(a)} : <strong>${esc(v)}</strong>${totalEstSomme(a) ? ' (somme des classes)' : ''}${p !== null && p !== undefined ? ` (${v - p >= 0 ? '+' : ''}${v - p})` : ''}`; }).filter(Boolean).join(' · ')}</p>
      ${toutes.some(totalEstSomme) ? '<p class="note">« Somme des classes » : le total d’octobre de cette année n’est pas saisi dans l’onglet « Effectif pluriannuel » ; le graphique prend la somme du détail par classe saisi ci-dessous.</p>' : ''}`;
  const piedTotal = a => `${sommeClasses(a) ?? '–'}${totalOct(a) !== null && totalOct(a) !== undefined && sommeClasses(a) !== null && sommeClasses(a) !== totalOct(a) ? `<div class="note" style="margin:0">effectif total : ${esc(totalOct(a))}</div>` : ''}`;
  const sansDetail = () => annees.filter(a => !O[a] || !Object.values(O[a]).some(x => x !== null && x !== undefined && x !== ''));
  const noteDetail = () => (sansDetail().length ? `<p class="note">Détail par classe non renseigné pour : ${esc(sansDetail().join(', '))}. Tu peux le saisir dans le tableau.</p>` : '');
  $('#vue').innerHTML = `<div class="stats">
    <div class="stats-tete"><h1>Statistiques</h1><span style="flex:1"></span>${choixOrientation()}</div>
    ${ongletsStats()}
    <p class="aide">Effectifs au 31 octobre de chaque année. L’année ${courante} est calculée automatiquement (au ${dateC.toLocaleDateString('fr-FR', { timeZone: 'UTC' })}) ; les années passées viennent du tableau des effectifs et restent modifiables.</p>
    <section class="graphe" style="margin-bottom:16px"><div class="actions" style="margin-bottom:8px"><h2 style="margin:0">Effectif total en octobre</h2><span style="flex:1"></span><button class="bouton second" id="oct-pdf">PDF</button></div>
      <div id="oct-total">${grapheTotal()}</div></section>
    <section class="graphe" style="margin-bottom:16px"><div class="actions" style="margin-bottom:8px"><h2 style="margin:0">Effectif d’octobre par classe</h2><span style="flex:1"></span>
      <div class="bascule"><button data-oct-vue="classes" aria-pressed="${vue === 'classes'}">Toutes les classes</button><button data-oct-vue="classe" aria-pressed="${vue === 'classe'}">Une classe</button></div>
      <button class="bouton second" id="oct-pdf-classes">PDF du graphique</button>
      ${vue === 'classe' ? `<select id="oct-classe">${classes.map(c => `<option ${c === choixClasse ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>` : ''}</div>
      <div id="oct-graphe">${grapheClasses()}</div></section>
    <div class="actions" style="margin:4px 0 8px"><span style="flex:1"></span><span id="oct-etat" class="note" style="margin:0;color:var(--ocre)">${S.octModifie ? 'Modifications non enregistrées' : ''}</span>
      <button class="bouton second" id="oct-annuler" ${S.octModifie ? '' : 'disabled'}>Annuler</button><button class="bouton" id="oct-enregistrer" ${S.octModifie ? '' : 'disabled'}>Enregistrer</button></div>
    <div class="conteneur-table"><table class="eff"><thead><tr><th class="cl">Classe</th>${toutes.map(a => `<th>${esc(a)}${a === courante ? '<div class="note" style="margin:0;font-weight:400">automatique</div>'
        : peutOct ? ` <button class="retirer" data-oct-retirer-annee="${esc(a)}" title="Retirer l’année ${esc(a)} de ce tableau">${S.octConfirme === 'a:' + a ? 'Confirmer ?' : '✕'}</button>` : ''}</th>`).join('')}</tr></thead>
      <tbody>${classes.map(c => `<tr><td class="cl"><span class="pastille" style="background:${couleurClasse(c)}"></span>${esc(c)}${anciennes.includes(c) && peutOct ? ` <button class="retirer" data-oct-retirer-classe="${esc(c)}" title="Retirer la classe ${esc(c)} de ce tableau">${S.octConfirme === 'c:' + c ? 'Confirmer ?' : '✕'}</button>` : ''}</td>${toutes.map((a, i) => a === courante
        ? `<td class="fort">${valeur(a, c) || '–'} <span data-ecart-a="${esc(a)}" data-ecart-cl="${esc(c)}" data-ecart-i="${i}">${ecart(a, c, i)}</span></td>`
        : `<td><input type="text" inputmode="numeric" class="num" data-oct="${esc(a)}" data-cl="${esc(c)}" value="${esc(valeur(a, c) ?? '')}" style="width:48px"> <span data-ecart-a="${esc(a)}" data-ecart-cl="${esc(c)}" data-ecart-i="${i}">${ecart(a, c, i)}</span></td>`).join('')}</tr>`).join('')}</tbody>
      <tfoot><tr><td class="cl">Total des classes</td>${toutes.map(a => `<td class="fort" data-oct-somme="${esc(a)}">${piedTotal(a)}</td>`).join('')}</tr></tfoot></table></div>
    ${peutOct ? `<div class="actions oct-ajouts" style="margin-top:10px">
      <label class="note" style="margin:0">Année <input type="text" id="oct-nouvelle-annee" placeholder="ex. ${an - annees.length - 1}-${an - annees.length}" style="width:100px"></label><button class="bouton second" id="oct-ajouter-annee">Ajouter l’année</button>
      <label class="note" style="margin:0 0 0 16px">Classe <input type="text" id="oct-nouvelle-classe" placeholder="ex. BTS ACSE 1" style="width:140px"></label><button class="bouton second" id="oct-ajouter-classe">Ajouter la classe</button></div>
      <p class="note">Ajoute une année passée pour saisir ses effectifs, ou une classe qui n’existe plus pour garder la trace de ses effectifs. Retirer une année ou une ancienne classe efface ses effectifs d’octobre de ce tableau (les classes actuelles viennent du référentiel des classes). Pense à enregistrer.</p>` : ''}
    ${anciennes.length ? `<p class="note">Classes qui n’existent plus : ${esc(anciennes.join(', '))}.</p>` : ''}
    ${anciennes.length && actuelles.length && peutOct ? `<div class="actions oct-fusion" style="margin-top:6px">
      <label class="note" style="margin:0">Classe renommée ? Réunir <select id="oct-fusion-de">${anciennes.map(c => `<option ${c === fusion.de ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <label class="note" style="margin:0">avec la classe actuelle <select id="oct-fusion-vers"><option value="">— à choisir —</option>${actuelles.map(c => `<option ${c === fusion.vers ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <button class="bouton second" id="oct-fusionner">${S.octConfirme === `f:${fusion.de}>${fusion.vers}` ? `Confirmer : ${esc(fusion.de)} devient ${esc(fusion.vers)} ?` : 'Fusionner avec une classe actuelle'}</button></div>
      <p class="note">Fusionner : pour une classe dont le libellé court a changé. Ses effectifs d’octobre des années passées passent sous le nom de la classe actuelle. Ne réunis pas deux classes différentes. Pense à enregistrer.</p>` : ''}
    <div id="oct-notes">${noteDetail()}</div>
  </div>`;
  brancherOngletsStats();
  $('#vue').querySelectorAll('[data-oct-vue]').forEach(b => b.addEventListener('click', () => { S.octVue = b.dataset.octVue; if (S.octVue === 'classe' && !S.octClasse) S.octClasse = classes[0]; vueOctobre(); }));
  if ($('#oct-classe')) $('#oct-classe').addEventListener('change', ev => { S.octClasse = ev.target.value; vueOctobre(); });
  // P8 : comme dans l'onglet pluriannuel, la saisie met à jour le brouillon, les écarts, les totaux et les graphiques sur place ;
  // le tableau n'est pas redessiné, le curseur reste dans la case (Tab passe à la suivante). Seuls l'ajout et le retrait d'une année ou d'une classe redessinent.
  const majSurPlace = () => {
    $('#oct-total').innerHTML = grapheTotal(); $('#oct-graphe').innerHTML = grapheClasses(); $('#oct-notes').innerHTML = noteDetail();
    $('#vue').querySelectorAll('[data-ecart-a]').forEach(sp => { sp.innerHTML = ecart(sp.dataset.ecartA, sp.dataset.ecartCl, Number(sp.dataset.ecartI)); });
    $('#vue').querySelectorAll('[data-oct-somme]').forEach(td => { td.innerHTML = piedTotal(td.dataset.octSomme); });
    S.octModifie = true; $('#oct-etat').textContent = 'Modifications non enregistrées'; $('#oct-annuler').disabled = false; $('#oct-enregistrer').disabled = false;
  };
  const saisirOct = el => {
    const v = el.value.replace(/\D/g, ''); if (v !== el.value) el.value = v;
    const n = v === '' ? null : Number(v), L = (O[el.dataset.oct] ??= {}); if ((L[el.dataset.cl] ?? null) === n) return;
    L[el.dataset.cl] = n; majSurPlace();
  };
  $('#vue').querySelectorAll('[data-oct]').forEach(el => ['input', 'change'].forEach(t => el.addEventListener(t, () => saisirOct(el))));
  $('#oct-annuler').addEventListener('click', () => { S.brouillonOct = null; S.octModifie = false; S.octConfirme = null; vueOctobre(); });
  const modifie = () => { S.octModifie = true; S.octConfirme = null; vueOctobre(); };
  $('#vue').querySelectorAll('[data-oct-retirer-annee]').forEach(b => b.addEventListener('click', () => { const a = b.dataset.octRetirerAnnee;
    if (aDesValeurs(O[a]) && S.octConfirme !== 'a:' + a) { S.octConfirme = 'a:' + a; return vueOctobre(); }
    delete O[a]; O._annees = O._annees.filter(x => x !== a); if (!O._masquees.includes(a)) O._masquees.push(a); modifie(); }));
  $('#vue').querySelectorAll('[data-oct-retirer-classe]').forEach(b => b.addEventListener('click', () => { const c = b.dataset.octRetirerClasse;
    if (anneesDe(O).some(a => O[a][c] !== undefined && O[a][c] !== null && O[a][c] !== '') && S.octConfirme !== 'c:' + c) { S.octConfirme = 'c:' + c; return vueOctobre(); }
    anneesDe(O).forEach(a => { delete O[a][c]; }); O._classes = O._classes.filter(x => x !== c); if (!O._classesRetirees.includes(c)) O._classesRetirees.push(c); modifie(); }));
  if ($('#oct-ajouter-annee')) $('#oct-ajouter-annee').addEventListener('click', () => { const a = $('#oct-nouvelle-annee').value.trim().replace(/\s|\//g, '-').replace(/-+/g, '-');
    if (!anneeValide(a)) return erreur('Année : écris-la sous la forme 2019-2020.');
    if (a >= courante) return erreur(`L’année ${courante} se calcule toute seule : ajoute une année passée.`);
    erreur(''); O._masquees = O._masquees.filter(x => x !== a); if (!O._annees.includes(a)) O._annees.push(a); O[a] ??= {}; modifie(); });
  if ($('#oct-ajouter-classe')) $('#oct-ajouter-classe').addEventListener('click', () => { const c = $('#oct-nouvelle-classe').value.trim();
    if (!c) return erreur('Écris le nom (libellé court) de la classe à ajouter.');
    if (classes.includes(c)) return erreur(`La classe « ${c} » figure déjà dans le tableau.`);
    erreur(''); O._classesRetirees = O._classesRetirees.filter(x => x !== c); O._classes.push(c); modifie(); });
  // P69 : fusion d'une ancienne classe avec une classe actuelle, après confirmation (second clic) ; refusée si les deux ont un effectif la même année
  if ($('#oct-fusionner')) {
    const choix = () => ({ de: $('#oct-fusion-de').value, vers: $('#oct-fusion-vers').value });
    ['#oct-fusion-de', '#oct-fusion-vers'].forEach(id => $(id).addEventListener('change', () => { S.octFusion = choix(); if (String(S.octConfirme || '').startsWith('f:')) { S.octConfirme = null; vueOctobre(); } }));
    $('#oct-fusionner').addEventListener('click', () => {
      const { de, vers } = choix();
      if (!anciennes.includes(de) || !actuelles.includes(vers)) return erreur('Choisis l’ancienne classe et la classe actuelle à réunir.');
      const plein = (a, c) => { const v = (O[a] || {})[c]; return v !== undefined && v !== null && v !== ''; };
      const conflits = anneesDe(O).filter(a => plein(a, de) && plein(a, vers));
      if (conflits.length) return erreur(`Fusion impossible : en ${conflits.join(', ')}, « ${de} » et « ${vers} » ont chacune un effectif. Ce sont peut-être deux classes différentes ; sinon, efface l’un des deux effectifs avant de fusionner.`);
      erreur('');
      if (S.octConfirme !== `f:${de}>${vers}`) { S.octFusion = { de, vers }; S.octConfirme = `f:${de}>${vers}`; return vueOctobre(); }
      fusionnerClassesOctobre(O, de, vers); S.octFusion = null; modifie();
    });
  }
  $('#oct-enregistrer').addEventListener('click', async () => {
    try {
      const propre = Object.fromEntries(Object.entries(O).filter(([a]) => a !== courante && RE_ANNEE.test(a)).map(([a, c]) => [a, Object.fromEntries(Object.entries(c).filter(([, n]) => n !== null && n !== ''))]));
      ['_annees', '_classes', '_masquees', '_classesRetirees'].forEach(k => { if (O[k].length) propre[k] = O[k]; });
      await paramEcrire('effectifs_octobre_classes', JSON.stringify(propre), S.octLigne);
      // P81 : l'historique mensuel n'est plus réécrit ici. Cet onglet ne fait que le lire (totaux d'octobre, P32) : la seconde écriture le renvoyait
      // tel quel, avec une lecture « avant » et une seconde entrée dans « ↶ Annuler ». Elle ne changeait la ligne que pour en ôter l'année en cours,
      // que rien n'affiche (ni cet onglet ni « Effectif pluriannuel », qui l'ôte de lui-même à son propre enregistrement).
      await chargerHistorique(); await chargerOctobreClasses(); S.brouillonOct = null; S.octModifie = false; etat('Effectifs d’octobre enregistrés'); vueOctobre();
    } catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); }
  });
  // PDF du graphique par classe (tel qu'affiché : toutes les classes ou la classe choisie), puis le tableau de valeurs
  $('#oct-pdf-classes').addEventListener('click', () => {
    const groupes = vue === 'classes' ? classes.filter(c => toutes.some(a => Number(valeur(a, c)) > 0)).map(c => ({ nom: c, v: Object.fromEntries(toutes.map(a => [a, valeur(a, c)])) }))
      : toutes.map(a => ({ nom: a, v: { n: valeur(a, choixClasse) } }));
    const ser = vue === 'classes' ? seriesA : [{ cle: 'n', nom: choixClasse, c: '#1d6fa3' }];
    const lignesC = vue === 'classes' ? groupes.map(g => [g.nom, ...toutes.map(a => String(g.v[a] ?? '-'))]) : [[choixClasse, ...toutes.map(a => String(valeur(a, choixClasse) ?? '-'))]];
    exporterPDF({ modele: 'octobre-classes', nom: `Effectifs octobre par classe${vue === 'classe' ? ` ${choixClasse}` : ''}`, titre: `Effectifs d’octobre par classe${vue === 'classe' ? ` : ${choixClasse}` : ''}`, paysage: paysagePDF(), pageParSection: true, compact: true,
      sousTitre: `Effectifs au 31 octobre · ${toutes[0]} à ${courante} (${courante} au ${dateC.toLocaleDateString('fr-FR', { timeZone: 'UTC' })})`,
      avantTableau: { hauteur: paysagePDF() ? 150 : 210, dessin: (doc, x, y, w, h) => dessinerBarresPDF(doc, x, y, w, h, groupes, ser) },
      sections: [{ titre: 'Valeurs', entetes: ['Classe', ...toutes], lignes: lignesC, droite: toutes.map((a, i) => i + 1) }] });
  });
  $('#oct-pdf').addEventListener('click', () => exporterPDF({ modele: 'octobre', nom: 'Effectifs octobre', titre: 'Effectifs d’octobre, évolution pluriannuelle', compact: true, paysage: paysagePDF(), pageParSection: true,
    sousTitre: `Effectifs au 31 octobre · ${courante} au ${dateC.toLocaleDateString('fr-FR', { timeZone: 'UTC' })}${toutes.some(totalEstSomme) ? ' · * somme des classes (total d’octobre non saisi)' : ''}`,
    avantTableau: { hauteur: 70, dessin: (doc, x, y, w, h) => dessinerCourbePDF(doc, x, y, w, h, [{ v: toutes.map(totalOct), c: '#1d6fa3', fort: true }], toutes) },
    sections: [{ titre: 'Effectif total en octobre', entetes: toutes, lignes: [toutes.map(a => `${totalOct(a) ?? '-'}${totalEstSomme(a) ? '*' : ''}`)] },
      { titre: 'Par classe', entetes: ['Classe', ...toutes], lignes: [...classes.filter(c => toutes.some(a => valeur(a, c) !== undefined && valeur(a, c) !== null && valeur(a, c) !== '')).map(c => [c, ...toutes.map(a => String(valeur(a, c) ?? '-'))]),
        ['Total des classes', ...toutes.map(a => String(sommeClasses(a) ?? '-'))]], droite: toutes.map((a, i) => i + 1) }] }));
}

function vuePluriannuel() {
  const an = dmy(DATE_RENTREE).getUTCFullYear(), courante = `${an}-${an + 1}`;
  if (!S.brouillonHisto) S.brouillonHisto = cloner(S.historique || {});
  const H = S.brouillonHisto;
  // P71 : plus de cinq années imposées. Seules les années qui ont des valeurs sont affichées, avec celles ajoutées pendant cette saisie ;
  // une année se retire par ✕ (confirmation si elle a des valeurs), comme dans l'onglet d'octobre.
  const ajoutees = (S.pluriAjoutees ||= []), peutPluri = peutModifier('Statistiques');
  const annees = Object.keys(H).filter(a => RE_ANNEE.test(a) && a !== courante && Array.isArray(H[a]) && (aDesValeurs(H[a]) || ajoutees.includes(a))).sort();
  const proposee = (() => { let d = annees.length ? Number(annees[0].slice(0, 4)) - 1 : an - 1; if (`${d}-${d + 1}` >= courante) d = an - 1; return `${d}-${d + 1}`; })();
  const enCours = effectifsMensuelsEnCours();
  const couleurs = ['#a3aea8', '#6b4c9a', '#1d6fa3', '#5b8c2a', '#b7791f', '#a8436b', '#4a5568', '#c05621'];
  const series = () => [...annees.map((a, i) => ({ nom: a, v: H[a], c: couleurs[(annees.length - 1 - i) % couleurs.length] })), { nom: courante, v: enCours, c: '#b42318', fort: true }];
  // Vue linéaire : les mois de toutes les années à la suite (l'année en cours s'arrête au mois courant)
  const continu = () => [...annees.map(a => [a, H[a], false]), [courante, enCours, true]].flatMap(([a, v, c]) => MOIS_SCOLAIRES.map((m, i) => ({ annee: a, mois: i, v: v[i], courante: c })))
    .filter(p => !(p.courante && (p.v === null || p.v === undefined)));
  const courbe = () => (S.vuePluri || 'annees') === 'lineaire' ? courbeLineaire(continu()) : courbesEffectifs(series());
  const moy = v => { const w = v.filter(x => x !== null && x !== '' && x !== undefined).map(Number); return w.length ? Math.round(w.reduce((s, x) => s + x, 0) / w.length) : null; };
  const maxi = v => { const w = v.filter(x => x !== null && x !== '' && x !== undefined).map(Number); return w.length ? Math.max(...w) : null; };
  const resume = () => [...annees.map(a => [a, H[a]]), [courante, enCours]].map(([a, v]) => [a, moy(v)]).filter(([, m]) => m !== null);

  $('#vue').innerHTML = `<div class="stats">
    <div class="stats-tete"><h1>Statistiques</h1><span style="flex:1"></span>${choixOrientation()}</div>
    ${ongletsStats()}
    <p class="aide">Saisis les effectifs de fin de mois des années précédentes. L’année ${courante} se remplit automatiquement, mois par mois, à partir des arrivées, démissions et non venus.</p>
    <section class="graphe" style="margin-bottom:16px"><div class="actions" style="margin-bottom:8px"><h2 style="margin:0">Évolution des effectifs</h2><span style="flex:1"></span>
      <div class="bascule">${[['annees', 'Années superposées'], ['lineaire', 'Vue linéaire (dans le temps)']].map(([v, l]) => `<button data-vue-pluri="${v}" aria-pressed="${(S.vuePluri || 'annees') === v}">${l}</button>`).join('')}</div>
      <button class="bouton second" id="pluri-pdf">PDF</button></div>
      <div id="pluri-courbe">${courbe()}</div></section>
    <div class="actions" style="margin:4px 0 8px"><label class="note" style="margin:0">Année <input type="text" id="pluri-nouvelle-annee" placeholder="${esc(proposee)}" style="width:100px"></label><button class="bouton second" id="pluri-ajouter">Ajouter une année</button><span style="flex:1"></span>
      <span id="pluri-etat" class="note" style="margin:0;color:var(--ocre)">${S.histoModifie ? 'Modifications non enregistrées' : ''}</span>
      <button class="bouton second" id="pluri-annuler" ${S.histoModifie ? '' : 'disabled'}>Annuler</button>
      <button class="bouton" id="pluri-enregistrer" ${S.histoModifie ? '' : 'disabled'}>Enregistrer les effectifs</button></div>
    <div class="conteneur-table"><table class="eff"><thead><tr><th class="cl">Année scolaire</th>${MOIS_SCOLAIRES.map(m => `<th>${m}</th>`).join('')}<th>Moyenne</th><th>Maximum</th></tr></thead>
      <tbody>${annees.map(a => `<tr><td class="cl">${esc(a)}${peutPluri ? ` <button class="retirer" data-pluri-retirer="${esc(a)}" title="Retirer l’année ${esc(a)} de ce tableau">${S.pluriConfirme === a ? 'Confirmer ?' : '✕'}</button>` : ''}</td>${Array.from({ length: 12 }, (_, j) => H[a][j]).map((v, j) => `<td><input type="text" inputmode="numeric" class="num" data-histo="${esc(a)}" data-mois="${j}" value="${esc(v ?? '')}" style="width:52px"></td>`).join('')}
        <td class="fort" data-moy="${esc(a)}">${moy(H[a]) ?? '–'}</td><td data-max="${esc(a)}">${maxi(H[a]) ?? '–'}</td></tr>`).join('')}
        <tr class="annee-courante"><td class="cl"><strong>${esc(courante)}</strong><div class="note" style="margin:0">automatique</div></td>${enCours.map(v => `<td class="fort">${v ?? '–'}</td>`).join('')}
        <td class="fort">${moy(enCours) ?? '–'}</td><td>${maxi(enCours) ?? '–'}</td></tr></tbody></table></div>
    <p class="note">${annees.length ? '' : 'Aucune année passée pour l’instant. '}Pour saisir une année passée, écris-la (ou laisse la case vide : ${esc(proposee)}) puis « Ajouter une année ». ✕ retire une année et ses effectifs de fin de mois (le détail par classe de l’onglet d’octobre n’est pas touché). Une année sans aucune valeur n’est pas gardée. Pense à enregistrer.</p>
    <div class="graphes" style="margin-top:16px" id="pluri-barres">${barres('Effectif moyen par année scolaire', resume(), { couleur: '#1d6fa3', max: 20 })}</div>
  </div>`;
  brancherOngletsStats();
  const maj = () => {
    $('#pluri-courbe').innerHTML = courbe();
    $('#pluri-barres').innerHTML = barres('Effectif moyen par année scolaire', resume(), { couleur: '#1d6fa3', max: 20 });
    annees.forEach(a => { $(`[data-moy="${a}"]`).textContent = moy(H[a]) ?? '–'; $(`[data-max="${a}"]`).textContent = maxi(H[a]) ?? '–'; });
    S.histoModifie = true; $('#pluri-etat').textContent = 'Modifications non enregistrées'; $('#pluri-annuler').disabled = false; $('#pluri-enregistrer').disabled = false;
  };
  $('#vue').querySelectorAll('[data-histo]').forEach(el => el.addEventListener('input', () => {
    const v = el.value.replace(/\D/g, ''); if (v !== el.value) el.value = v;
    H[el.dataset.histo][Number(el.dataset.mois)] = v === '' ? null : Number(v); maj();
  }));
  $('#vue').querySelectorAll('[data-vue-pluri]').forEach(b => b.addEventListener('click', () => { S.vuePluri = b.dataset.vuePluri; $('#pluri-courbe').innerHTML = courbe();
    $('#vue').querySelectorAll('[data-vue-pluri]').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  $('#pluri-pdf').addEventListener('click', async () => {
    const lin = (S.vuePluri || 'annees') === 'lineaire', C = continu();
    await exporterPDF({ modele: 'pluriannuel', nom: 'Effectif pluriannuel', titre: 'Effectif pluriannuel', paysage: paysagePDF(), pageParSection: true, sousTitre: `Effectifs de fin de mois · ${lin ? 'vue linéaire dans le temps' : 'années superposées'} · ${courante} calculée automatiquement`,
      avantTableau: { hauteur: 88, dessin: (doc, x, y, w, h) => {
        if (lin) dessinerCourbePDF(doc, x, y, w, h, [{ v: C.map(p => p.v), c: '#1d6fa3', fort: true }], C.map(p => p.mois === 0 ? p.annee.slice(0, 4) : ''));
        else dessinerCourbePDF(doc, x, y, w, h, series(), MOIS_SCOLAIRES.map(m => m.slice(0, 4)));
        if (!lin) { doc.setFontSize(7.5); let lx = x + 12; series().forEach(sr => { const rgb = [1, 3, 5].map(k => parseInt(sr.c.slice(k, k + 2), 16)); doc.setFillColor(...rgb); doc.rect(lx, y + h + 2, 3, 3, 'F'); doc.setTextColor(40); doc.text(sr.nom, lx + 4.5, y + h + 4.6); lx += 30; }); }
      } },
      sections: [{ entetes: ['Année', ...MOIS_SCOLAIRES.map(m => m.slice(0, 4)), 'Moyenne', 'Max'], lignes: [...annees.map(a => [a, H[a]]), [courante, enCours]].map(([a, v]) => [a, ...v.map(x => x ?? ''), moy(v) ?? '', maxi(v) ?? '']), droite: [...Array(14).keys()].map(i => i + 1) }] });
  });
  $('#pluri-ajouter').addEventListener('click', () => { const a = $('#pluri-nouvelle-annee').value.trim().replace(/\s|\//g, '-').replace(/-+/g, '-') || proposee;
    if (!anneeValide(a)) return erreur('Année : écris-la sous la forme 2019-2020.');
    if (a >= courante) return erreur(`L’année ${courante} se calcule toute seule : ajoute une année passée.`);
    if (annees.includes(a)) return erreur(`L’année ${a} figure déjà dans le tableau.`);
    erreur(''); if (!Array.isArray(H[a])) H[a] = Array(12).fill(null); ajoutees.push(a); S.pluriConfirme = null; S.histoModifie = true; vuePluriannuel(); });
  $('#vue').querySelectorAll('[data-pluri-retirer]').forEach(b => b.addEventListener('click', () => { const a = b.dataset.pluriRetirer;
    if (aDesValeurs(H[a]) && S.pluriConfirme !== a) { S.pluriConfirme = a; return vuePluriannuel(); }
    delete H[a]; S.pluriAjoutees = ajoutees.filter(x => x !== a); S.pluriConfirme = null; S.histoModifie = true; vuePluriannuel(); }));
  $('#pluri-annuler').addEventListener('click', () => { S.brouillonHisto = null; S.histoModifie = false; S.pluriAjoutees = []; S.pluriConfirme = null; vuePluriannuel(); });
  $('#pluri-enregistrer').addEventListener('click', async () => {
    try {
      const valeur = JSON.stringify(Object.fromEntries(Object.entries(H).filter(([a, v]) => a !== courante && RE_ANNEE.test(a) && aDesValeurs(v))));   // P71 : une année vide n'est plus enregistrée
      await paramEcrire('effectifs_historiques', valeur, S.historiqueLigne);
      await chargerHistorique(); S.brouillonHisto = null; S.histoModifie = false; S.pluriAjoutees = []; S.pluriConfirme = null; etat('Effectifs enregistrés'); vuePluriannuel();
    } catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); }
  });
}
// Orientation des PDF de statistiques (commune à toutes les vues statistiques)
const paysagePDF = () => (S.pdfOrient || 'paysage') === 'paysage';
const choixOrientation = () => `<div class="bascule" title="Orientation des PDF"><button data-orient="portrait" aria-pressed="${!paysagePDF()}">PDF portrait</button><button data-orient="paysage" aria-pressed="${paysagePDF()}">PDF paysage</button></div>`;
function brancherOrientation() {
  $('#vue').querySelectorAll('[data-orient]').forEach(b => b.addEventListener('click', () => { S.pdfOrient = b.dataset.orient;
    $('#vue').querySelectorAll('[data-orient]').forEach(x => x.setAttribute('aria-pressed', x.dataset.orient === S.pdfOrient)); }));
}
const ongletsStats = () => `<div class="statuts" role="tablist">${[['ensemble', 'Vue d’ensemble'], ['pluri', 'Effectif pluriannuel'], ['octobre', 'Effectifs d’octobre']].map(([k, l]) =>
  `<button role="tab" data-ostat="${k}" aria-selected="${(S.ongletStats || 'ensemble') === k}">${l}</button>`).join('')}</div>`;
function brancherOngletsStats() {
  brancherOrientation();
  $('#vue').querySelectorAll('[data-ostat]').forEach(b => b.addEventListener('click', () => { S.ongletStats = b.dataset.ostat; vueStats(); }));
}

// ----- PDF des statistiques : chiffres clés + chaque graphique sous forme de tableau avec barres -----
// (alpha 0.63) le modèle « Statistiques » choisit les graphiques imprimés, leur présentation et le nombre d'éléments par page
// P34 : deux graphiques ont été renommés ; un modèle enregistré qui les décochait sous leur ancien titre continue de les écarter
const ANCIENS_TITRES_GRAPHES = { 'Civilité': 'Filles et garçons', 'Responsable n°1': 'Lien du responsable n°1' };
async function pdfStatistiques(chiffres, graphes, sousTitre) {
  const O = await optionsDoc('statistiques'), exclus = Array.isArray(O && O.exclus) ? O.exclus.flatMap(t => (Object.prototype.hasOwnProperty.call(ANCIENS_TITRES_GRAPHES, t) ? [t, ANCIENS_TITRES_GRAPHES[t]] : [t])) : undefined;
  const sections = sectionsStatistiques(chiffres, graphes, exclus ? { ...O, exclus } : O);
  await exporterPDF({ modele: 'statistiques', nom: 'Statistiques', titre: 'Statistiques', sousTitre, paysage: paysagePDF(), sections, compact: true, pageParSection: true });
}
// Courbe « linéaire » : tous les mois à la suite, des années passées jusqu'à aujourd'hui
function courbeLineaire(points) {
  const W = 900, H = 300, g = 46, d = 16, h = 20, b = 44;
  const vals = points.filter(p => p.v !== null && p.v !== undefined && p.v !== '');
  if (!vals.length) return '<p class="vide">Saisis des effectifs pour voir la courbe.</p>';
  let min = Math.min(...vals.map(p => Number(p.v))), max = Math.max(...vals.map(p => Number(p.v))); const marge = Math.max(5, (max - min) * 0.15);
  min = Math.max(0, Math.floor((min - marge) / 5) * 5); max = Math.ceil((max + marge) / 5) * 5;
  const n = points.length, x = i => g + i * (W - g - d) / Math.max(1, n - 1), y = v => h + (H - h - b) * (1 - (v - min) / (max - min || 1));
  const pas = Math.max(5, Math.ceil((max - min) / 5 / 5) * 5), grad = []; for (let v = min; v <= max; v += pas) grad.push(v);
  const segs = []; let cur = [];
  points.forEach((p, i) => { if (p.v === null || p.v === undefined || p.v === '') { if (cur.length) segs.push(cur); cur = []; } else cur.push([x(i), y(Number(p.v)), p]); }); if (cur.length) segs.push(cur);
  const debutsAnnee = points.map((p, i) => [p, i]).filter(([p]) => p.mois === 0);
  return `<div class="graphe-defile"><svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${Math.round(W * 1.3)}px;min-width:640px;height:auto" role="img" aria-label="Effectifs mois par mois, en continu">
    ${grad.map(v => `<line x1="${g}" x2="${W - d}" y1="${y(v)}" y2="${y(v)}" stroke="#e3e8e5"/><text x="${g - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#5d6b64">${v}</text>`).join('')}
    ${debutsAnnee.map(([p, i]) => `<line x1="${x(i)}" x2="${x(i)}" y1="${h}" y2="${H - b + 4}" stroke="#b9c2bd" stroke-dasharray="3 3"/><text x="${x(i) + 3}" y="${H - 14}" font-size="11" fill="#1d2521">${esc(p.annee)}</text>`).join('')}
    ${segs.map(sg => `<polyline fill="none" stroke="#1d6fa3" stroke-width="2.5" points="${sg.map(q => `${q[0]},${q[1]}`).join(' ')}"/>`).join('')}
    ${segs.flat().map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2].courante ? 4 : 2.6}" fill="${q[2].courante ? '#b42318' : '#1d6fa3'}"><title>${esc(MOIS_SCOLAIRES[q[2].mois])} (${esc(q[2].annee)}) : ${esc(q[2].v)}</title></circle>`).join('')}
  </svg></div><p class="note">Chaque point est l’effectif de fin de mois ; les pointillés marquent le début de chaque année scolaire (août). En rouge, l’année en cours.</p>`;
}
// Dessin d'une courbe dans le PDF (jsPDF) : séries superposées ou vue continue
function dessinerCourbePDF(doc, x0, y0, W, H, series, etiquettes) {
  const vals = series.flatMap(s => s.v).filter(v => v !== null && v !== undefined && v !== '').map(Number);
  if (!vals.length) return;
  let min = Math.min(...vals), max = Math.max(...vals); const marge = Math.max(5, (max - min) * 0.15); min = Math.max(0, Math.floor((min - marge) / 5) * 5); max = Math.ceil((max + marge) / 5) * 5;
  const n = etiquettes.length, gx = x0 + 12, lx = W - 16, X = i => gx + i * lx / Math.max(1, n - 1), Y = v => y0 + H - 10 - (H - 14) * (v - min) / (max - min || 1);
  doc.setFontSize(7); doc.setTextColor(90); doc.setDrawColor(225); doc.setLineWidth(0.1);
  const pas = Math.max(5, Math.ceil((max - min) / 5 / 5) * 5);
  for (let v = min; v <= max; v += pas) { doc.line(gx, Y(v), gx + lx, Y(v)); doc.text(String(v), gx - 2, Y(v) + 1, { align: 'right' }); }
  const tous = Math.max(1, Math.ceil(n / 24));
  etiquettes.forEach((t, i) => { if (i % tous === 0) doc.text(pdfTexte(t), X(i), y0 + H - 3, { align: 'center' }); });
  series.forEach(s => {
    const rgb = [1, 3, 5].map(k => parseInt(s.c.slice(k, k + 2), 16));
    doc.setDrawColor(...rgb); doc.setFillColor(...rgb); doc.setLineWidth(s.fort ? 0.8 : 0.45);
    let prec = null;
    s.v.forEach((v, i) => { if (v === null || v === undefined || v === '') { prec = null; return; } const p = [X(i), Y(Number(v))]; if (prec) doc.line(prec[0], prec[1], p[0], p[1]); doc.circle(p[0], p[1], s.fort ? 0.7 : 0.45, 'F'); prec = p; });
  });
}

// P71 : tranches d'âge calculées d'après les âges présents. Les bornes de départ (14 ans et moins, 21 ans et plus) conviennent à un lycée avec
// des classes post-bac ; une borne ne bouge que si plus du quart des élèves s'y trouve, sur plusieurs âges (collège, formation d'adultes) :
// elle recule alors jusqu'à l'âge qui les sépare, sans dépasser une dizaine d'âges détaillés entre les deux bornes.
function tranchesAge(ages) {
  const connus = (Array.isArray(ages) ? ages : []).filter(a => typeof a === 'number' && Number.isFinite(a)), n = connus.length || 1;
  const part = f => connus.filter(f).length / n, distincts = f => new Set(connus.filter(f)).size;
  let bas = 14, haut = 21;
  while (bas > 1 && haut - bas < 11 && part(a => a <= bas) > 0.25 && distincts(a => a <= bas) > 1) bas--;
  while (haut < 99 && haut - bas < 11 && part(a => a >= haut) > 0.25 && distincts(a => a >= haut) > 1) haut++;
  const tranche = a => typeof a !== 'number' || !Number.isFinite(a) ? 'Non renseigné' : a <= bas ? `${bas} ans et moins` : a >= haut ? `${haut} ans et plus` : `${a} ans`;
  const rang = t => t === 'Non renseigné' ? 1e9 : parseInt(t, 10) + (/moins$/.test(t) ? -0.5 : /plus$/.test(t) ? 0.5 : 0);
  return { bas, haut, tranche, rang };
}
function vueStats() {
  if (S.ongletStats === 'pluri') return vuePluriannuel();
  if (S.ongletStats === 'octobre') return vueOctobre();
  const classes = [...new Set(S.eleves.map(e => e[COL.classe]).filter(Boolean))].sort(triClasses);
  const tous = S.statClasse ? S.eleves.filter(e => e[COL.classe] === S.statClasse) : S.eleves;
  const L = tous.filter(estInscrit);
  const dem = tous.filter(e => e[P.statut] === DEMISSION);
  const mois = s => { const d = dmy(s); return d ? d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : 'Date inconnue'; };
  const cleMois = s => { const d = dmy(s); return d ? d.getTime() : 9e15; };
  // P91 : clé de tri de chaque mois calculée avant le tri (celle du premier démissionnaire du mois, comme avant), au lieu d'une recherche à chaque comparaison
  const cleDuMois = new Map(); dem.forEach(e => { const m = mois(e[P.sortie]); if (!cleDuMois.has(m)) cleDuMois.set(m, cleMois(e[P.sortie])); });
  const rangMois = m => (cleDuMois.has(m) ? cleDuMois.get(m) : 9e15);
  // P91 : l'adresse de chaque élève est analysée une seule fois pour les trois graphiques (région, département, commune)
  const adresses = new Map(), adresseDe = e => { if (!adresses.has(e)) adresses.set(e, adresseEleve(e)); return adresses.get(e); };
  const LISTES = {
    eleves: { court: 'élèves', titre: 'Élèves inscrits', l: L, detail: () => '' },
    internes: { court: 'internes', titre: 'Internes', l: L.filter(e => estCategorie(e, 'interne')), detail: () => '' },
    dp: { court: 'demi-pensionnaires', titre: 'Demi-pensionnaires', l: L.filter(e => estCategorie(e, 'demi-pension')), detail: () => '' },
    externes: { court: 'externes', titre: 'Externes', l: L.filter(e => estCategorie(e, 'externe')), detail: () => '' },
    majeurs: { court: 'majeurs', titre: 'Élèves majeurs', l: L.filter(e => (age(e[COL.naissance]) ?? 0) >= 18), detail: e => `${age(e[COL.naissance])} ans` },
    // famille protégée « besoins » (alpha 0.73.3) : ni tuile, ni liste, ni export pour un profil qui ne la lit pas
    ...(besoinsLus() ? { bep: { court: 'avec PAP, PAI ou PPS', titre: 'Élèves avec PAP, PAI ou PPS', l: L.filter(bep), detail: e => ['pap', 'pai', 'pps'].filter(k => bool(e[COL[k]])).map(k => k.toUpperCase()).join(', ') } } : {}),
    nouveaux: { court: 'nouveaux inscrits', titre: 'Nouveaux inscrits', l: L.filter(e => e[COL.inscription] === 'Inscription'), detail: e => etab(e) },
    demissions: { court: 'démissions', titre: 'Démissionnaires (en cours d’année)', l: dem, detail: e => [e[P.sortie] ? `Sorti le ${e[P.sortie]}` : '', e[P.motif]].filter(Boolean).join(', ') },
    cas: { court: 'cas particuliers', titre: 'Cas particuliers (pensions)', l: tous.filter(e => cas(e).length), detail: e => cas(e).join(' ; '),
      evenements: () => evenementsImportants().filter(v => !S.statClasse || v.e[COL.classe] === S.statClasse) },
    nonvenus: { court: 'non venus', titre: 'Non venus (pas rentrés)', l: tous.filter(e => e[P.statut] === NON_VENU), detail: () => '' },
  };
  const n = L.length || 1;
  // bornes calculées sur tous les inscrits : elles ne changent pas quand on choisit une classe
  const TA = tranchesAge(S.eleves.filter(estInscrit).map(e => age(e[COL.naissance]))), trancheAge = TA.tranche;
  const besoins = [['PAP', L.filter(e => bool(e[COL.pap])).length], ['PAI', L.filter(e => bool(e[COL.pai])).length],
    ['PPS', L.filter(e => bool(e[COL.pps])).length], ['Aménagement d’épreuve', L.filter(e => bool(e[COL.amenagement])).length]];

  S._graphes = [];
  // P50 : graphiques regroupés par thème, avec un titre et un sommaire en tête ; l'ordre des graphiques ci-dessous est aussi celui du PDF de la page.
  // Un thème sans graphique (droit absent, classe choisie) n'est pas affiché.
  const THEMES = [
    ['effectifs', 'Effectifs et régimes', [
      S.statClasse ? '' : barres('Effectif par classe', compter(L, e => e[COL.classe]).sort((a, b) => triClasses(a[0], b[0])), { max: 30, couleur: lib => couleurClasse(lib), action: 'classe' }),
      anneau('Régime', compter(L, e => e[COL.regime]), { action: 'regime' }),
      anneau('Inscription ou réinscription', compter(L, e => e[COL.inscription]), { couleurs: ['#1d6fa3', '#5b8c2a', '#a3aea8'] }),
      anneau('Filles et garçons', compter(L, e => e[COL.civilite] === 'Mme' ? 'Filles' : e[COL.civilite] === 'M' ? 'Garçons' : ''), { couleurs: ['#a8436b', '#1d6fa3', '#a3aea8'] }),
      barres('Âge', compter(L, e => trancheAge(age(e[COL.naissance]))).sort((a, b) => TA.rang(a[0]) - TA.rang(b[0])), { total: n, couleur: '#4a5568', max: 12 }),
    ]],
    ['demissions', 'Démissions et cas particuliers', [
      S.statClasse ? '' : barres('Démissions par classe', compter(dem, e => e[COL.classe]).sort((a, b) => triClasses(a[0], b[0])), { max: 30, couleur: lib => couleurClasse(lib), note: dem.length ? `Taux de démission : ${Math.round(dem.length / Math.max(1, dem.length + L.length) * 1000) / 10} %` : 'Aucune démission enregistrée.' }),
      barres('Démissions par mois', [...compter(dem, e => mois(e[P.sortie]))].sort((a, b) => rangMois(a[0]) - rangMois(b[0])), { couleur: '#b42318', max: 12, note: dem.length ? '' : 'Aucune démission enregistrée.' }),
      barres('Motifs de démission', compter(dem, e => e[P.motif] || 'Motif non précisé'), { couleur: '#b42318', max: 6, note: dem.length ? '' : 'Aucune démission enregistrée.' }),
      barres('Cas particuliers (pensions)', compter(tous.filter(e => cas(e).length), e => cas(e).map(c => c.replace(/\s*(:|le |\().*$/, '').trim())), { couleur: '#b7791f', note: 'Un élève peut cumuler plusieurs motifs.' }),
    ]],
    ['besoins', 'Besoins particuliers', [
      besoinsLus() ? barres('Besoins éducatifs particuliers', besoins, { total: n, couleur: '#b7791f', note: 'Un élève peut cumuler plusieurs dispositifs.' }) : '',
    ]],
    ['origine', 'Origine géographique', [
      barres('Région de résidence', compter(L, e => adresseDe(e).region), { total: n, couleur: '#1d6fa3' }),
      barres('Département de résidence', compter(L, e => { const a = adresseDe(e); return a.dep ? `${a.dep}${a.depCode ? ` (${a.depCode})` : ''}` : ''; }), { total: n, couleur: '#1d6fa3' }),
      barres('Commune de résidence', compter(L, e => adresseDe(e).commune), { total: n, couleur: '#5b8c2a', max: 10 }),
      barres('Nationalité', compter(L, e => e[COL.nationalite]), { total: n, couleur: '#4a5568', max: 6 }),
    ]],
    ['scolarite', 'Scolarité', [
      barres('Établissement d’origine', compter(L, etab), { total: n, couleur: '#6b4c9a', max: 12 }),
      anneau('Langue vivante', compter(L, e => e[COL.lv])),
      barres('Options demandées', compter(L, e => OPTIONS.filter(([k]) => String(e[COL.options] || '').includes(k)).map(o => o[1])).filter(([k]) => k !== 'Non renseigné'), { couleur: '#c05621', note: `${L.filter(e => vide(e[COL.options])).length} élèves sans option.${optionsMax() ? ` Un élève peut en choisir ${nombreEnLettres(optionsMax())}.` : ''}` }),
    ]],
    ['familles', 'Familles', [
      barres('Lien du responsable n°1', compter(L, e => String(e[RESP(1).lien] || '').trim()), { total: n, couleur: '#5d6b64', max: 6 }),
      statsFormHTML(L, n),
    ]],
  ].map(([id, titre, G]) => [id, titre, G.join('')]).filter(([, , h]) => h.trim());
  $('#vue').innerHTML = `<div class="stats">
    <div class="stats-tete"><h1>Statistiques</h1>${choixOrientation()}<button class="bouton second" id="stat-pdf">PDF de la page</button>
      <select id="stat-classe" aria-label="Classe"><option value="">Tout l’établissement</option>${classes.map(c => `<option ${c === S.statClasse ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
    ${ongletsStats()}
    ${THEMES.length > 1 ? `<nav class="note sommaire-stats" aria-label="Sommaire des graphiques">Aller à : ${THEMES.map(([id, titre]) => `<a href="#" data-stat-theme="${id}">${esc(titre)}</a>`).join(' · ')}</nav>` : ''}
    <div class="chiffres">${Object.entries(LISTES).map(([k, x]) =>
      `<button class="chiffre" data-liste="${k}" aria-pressed="${S.statListe === k}" title="Afficher la liste"><b>${x.l.length}</b><span>${esc(x.court)}</span></button>`).join('')}</div>
    ${S.statListe && LISTES[S.statListe] ? listeStat(LISTES[S.statListe]) : ''}
    <div class="graphes">${THEMES.map(([id, titre, h]) => `<h2 class="section" id="stat-theme-${id}">${esc(titre)}</h2>${h}`).join('')}</div></div>`;
  const graphesPDF = S._graphes; S._graphes = null;
  $('#stat-classe').addEventListener('input', ev => { S.statClasse = ev.target.value; vueStats(); });
  $('#vue').querySelectorAll('[data-stat-theme]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); const h = $(`#stat-theme-${a.dataset.statTheme}`); if (h && h.scrollIntoView) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  brancherOngletsStats();
  $('#stat-pdf').addEventListener('click', () => pdfStatistiques(Object.values(LISTES).map(x => [x.l.length, x.court]), graphesPDF,
    `${S.statClasse ? `Classe : ${S.statClasse}` : 'Tout l’établissement'} · élèves inscrits au ${new Date().toLocaleDateString('fr-FR')}`));
  // P91 : ouvrir une liste, la fermer ou changer son ordre ne refait ni les dix listes ni les graphiques. Seul ce qui se trouve entre les tuiles et
  // les graphiques (la liste, #stat-liste) est redessiné, à partir des listes de cet affichage ; les tuiles gardent leur place, seule leur marque
  // « ouverte » change. La page obtenue est la même, à la lettre, qu'après un affichage complet ; le profil est appliqué ensuite (appliquerProfil :
  // consultation seule, tri des colonnes, lieu mémorisé), comme il l'était après chaque affichage complet.
  // Si les données ont changé depuis cet affichage sans que la page ait été redessinée (dossiers reçus de Grist pendant qu'un champ a le curseur),
  // les listes de cet affichage sont périmées : la page entière est refaite, comme avant.
  const sourcesStats = () => [S.eleves, S.corrections, S.journal, S.cand, S.carnet, S.santeMaj, S.classes], vuesStats = sourcesStats();
  const dessinerListe = () => {
    if (sourcesStats().some((x, i) => x !== vuesStats[i])) return vueStats();
    const tuiles = $('#vue .stats > .chiffres'), graphes = $('#vue .stats > .graphes'); if (!tuiles || !graphes) return;   // page quittée
    while (tuiles.nextSibling && tuiles.nextSibling !== graphes) tuiles.nextSibling.remove();
    tuiles.insertAdjacentHTML('afterend', `\n    ${S.statListe && LISTES[S.statListe] ? listeStat(LISTES[S.statListe]) : ''}\n    `);
    tuiles.querySelectorAll('[data-liste]').forEach(b => b.setAttribute('aria-pressed', S.statListe === b.dataset.liste));
    brancherListe(); appliquerProfil();
  };
  $('#vue').querySelectorAll('[data-liste]').forEach(b => b.addEventListener('click', () => { S.statListe = S.statListe === b.dataset.liste ? null : b.dataset.liste; dessinerListe(); }));
  const saisies = () => { const x = LISTES[S.statListe]; return x && x.evenements && S.statTriCas !== 'classe' ? x.evenements() : null; };
  const brancherListe = () => {
    const bloc = $('#stat-liste'); if (!bloc) return;
    bloc.querySelectorAll('[data-eleve]').forEach(b => b.addEventListener('click', () => ouvrirFiche(Number(b.dataset.eleve))));
    if ($('#sl-fermer')) $('#sl-fermer').addEventListener('click', () => { S.statListe = null; dessinerListe(); });
    bloc.querySelectorAll('[data-tri-cas]').forEach(b => b.addEventListener('click', () => { S.statTriCas = b.dataset.triCas; dessinerListe(); }));
    if ($('#sl-pdf')) $('#sl-pdf').addEventListener('click', () => { const x = LISTES[S.statListe], l = trierEleves(x.l), ev = saisies();
      if (ev) return exporterPDF({ modele: 'stats-liste', nom: `${x.titre} par date de saisie`, titre: x.titre, sousTitre: `${ev.length} changements, du plus récent au plus ancien · ${S.statClasse ? `Classe : ${S.statClasse}` : 'Tout l’établissement'} · au ${new Date().toLocaleDateString('fr-FR')}`, paysage: false,
        sections: [{ entetes: ['Saisi le', 'Nom', 'Prénom', 'Classe', 'Changement', 'Saisi par'], lignes: ev.map(v => [dateSaisie(v.le), maj(v.e[COL.nom]), v.e[COL.prenom] || '', courtClasse(v.e[COL.classe] || ''), v.texte, v.auteur]),
          largeurs: { 0: 24, 1: 30, 2: 26, 3: 20, 5: 26 } }] });
      exporterPDF({ modele: 'stats-liste', nom: x.titre, titre: x.titre, sousTitre: `${l.length} élèves · ${S.statClasse ? `Classe : ${S.statClasse}` : 'Tout l’établissement'} · au ${new Date().toLocaleDateString('fr-FR')}`, paysage: false,
        sections: [{ entetes: ['Nom', 'Prénom', 'Classe', 'Régime', 'Détail'], lignes: l.map(e => [maj(e[COL.nom]), e[COL.prenom] || '', courtClasse(e[COL.classe] || ''), e[COL.regime] || '', x.detail(e)]),
          largeurs: { 0: 40, 1: 34, 2: 24, 3: 32 }, separer: i => (l[i] || {})[COL.classe] || '' }] }); });
    if ($('#sl-csv')) $('#sl-csv').addEventListener('click', () => { const x = LISTES[S.statListe], ev = saisies();
      if (ev) return telechargerCSV(`${x.titre} par date de saisie`.replace(/[^\p{L}\d]+/gu, '_'), ['Saisi le', 'Nom', 'Prénom', 'Classe', 'Changement', 'Saisi par'], ev.map(v => [dateSaisie(v.le), maj(v.e[COL.nom]), v.e[COL.prenom], v.e[COL.classe], v.texte, v.auteur]));
      telechargerCSV(x.titre.replace(/[^\p{L}\d]+/gu, '_'), ['Nom', 'Prénom', 'Classe', 'Régime', 'Détail'], trierEleves(x.l).map(e => [maj(e[COL.nom]), e[COL.prenom], e[COL.classe], e[COL.regime], x.detail(e)])); });
  };
  brancherListe();
  $('#vue').querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', ev => {
    ev.preventDefault();
    S.q = ''; S.fClasse = b.dataset.action === 'classe' ? b.dataset.valeur : S.statClasse;
    S.fRegime = b.dataset.action === 'regime' ? b.dataset.valeur : '';
    S.fStatutE = 'inscrits'; S.modeEleves = 'fiches';
    aller('eleves');
  }));
}

