// =====================================================================
// 2 bis. Graphiques communs : comptes, barres et anneaux (HTML), échelle des axes (P112 : sortis du module des statistiques, dont
//        se servent aussi les élèves (06), l'administration (17 bis) et l'infirmerie (19 bis))
// =====================================================================
function compter(liste, fn) {
  const m = new Map();
  liste.forEach(e => { const v = fn(e); (Array.isArray(v) ? v : [v]).forEach(k => { const c = vide(k) ? 'Non renseigné' : k; m.set(c, (m.get(c) || 0) + 1); }); });
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

// ----- P99 : graphiques notés pour le PDF de la page des statistiques -----
// barres et anneau notent leurs données dans _graphesNotes, qui n'existe que pendant collecterGraphes(dessin) (vueStats, le temps de dessiner
// ses graphiques, y compris ceux du formulaire : statsFormHTML, module 07). La liste est refermée même si le dessin échoue : les graphiques
// d'autres pages (infirmerie, effectif pluriannuel) ne s'y ajoutent jamais. Renvoie [ce que dessin a renvoyé, graphiques notés].
let _graphesNotes = null;
function collecterGraphes(dessin) {
  const avant = _graphesNotes, notes = [];
  _graphesNotes = notes;
  try { return [dessin(), notes]; } finally { _graphesNotes = avant; }
}
function barres(titre, donnees, { total, max = 10, couleur, action, note } = {}) {
  let d = donnees;
  if (d.length > max) { const reste = d.slice(max - 1).reduce((s, [, n]) => s + n, 0); d = [...d.slice(0, max - 1), [`Autres (${donnees.length - max + 1})`, reste]]; }
  const plus = Math.max(1, ...d.map(x => x[1]));
  if (_graphesNotes) _graphesNotes.push({ titre, d, total, note });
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
  if (_graphesNotes) _graphesNotes.push({ titre, d: donnees, total });
  let cumul = 0;
  const arcs = donnees.map(([, n], i) => { const deb = cumul / total * 360; cumul += n; return `${couleurs[i % couleurs.length]} ${deb}deg ${cumul / total * 360}deg`; });
  return `<section class="graphe"><h2>${esc(titre)}</h2>${action ? '<p class="note graphe-cliquable">Graphique cliquable : clique sur un libellé pour voir les élèves.</p>' : ''}<div class="anneau-bloc">
    <div class="anneau" data-total="${total}" style="background:conic-gradient(${arcs.join(',')})"></div>
    <ul class="legende">${donnees.map(([lib, n], i) => `<li><i style="background:${couleurs[i % couleurs.length]}"></i>
      ${action ? `<a href="#" data-action="${action}" data-valeur="${esc(lib)}">${esc(lib)}</a>` : esc(lib)} : <b>${n}</b> (${Math.round(n / total * 100)} %)</li>`).join('')}</ul>
  </div></section>`;
}

// Échelle d'un axe vertical (P110 : écrite trois fois, courbesEffectifs, courbeLineaire et dessinerCourbePDF, module 07). Une marge de part et
// d'autre des valeurs (15 % de l'écart, 5 au moins), bornes arrondies à 5 (jamais sous 0) ; pasAxe : une graduation tous les « pas » (un multiple
// de 5, environ cinq graduations ; aussi pour les barres, qui partent de 0).
const pasAxe = (min, max) => Math.max(5, Math.ceil((max - min) / 5 / 5) * 5);
function echelleAxe(vals) {
  let min = Math.min(...vals), max = Math.max(...vals); const marge = Math.max(5, (max - min) * 0.15); min = Math.max(0, Math.floor((min - marge) / 5) * 5); max = Math.ceil((max + marge) / 5) * 5;
  return { min, max, pas: pasAxe(min, max) };
}
