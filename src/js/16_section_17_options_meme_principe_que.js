// =====================================================================
// 17. Options (même principe que le récapitulatif des autorisations)
// =====================================================================
function vueOptions() {
  const onglet = S.oOnglet || 'options', ins = trierEleves(S.eleves.filter(estInscrit));
  const base = ins.filter(e => (!S.oClasse || e[COL.classe] === S.oClasse) && (!S.oRegime || e[COL.regime] === S.oRegime));
  const classes = [...new Set(ins.map(e => e[COL.classe]).filter(Boolean))].sort(triClasses), regimes = [...new Set(ins.map(e => e[COL.regime]).filter(Boolean))].sort();
  const aOption = (e, k) => String(e[COL.options] || '').includes(k);
  const groupes = onglet === 'lv'
    ? [...new Set(ins.map(e => e[COL.lv]).filter(Boolean))].sort().map(l => ({ cle: l, titre: l, sous: 'langue vivante', f: e => e[COL.lv] === l }))
    : OPTIONS.map(([k, l]) => ({ cle: k, titre: l, sous: 'élèves inscrits', f: e => aOption(e, k) }));
  const sans = onglet === 'lv' ? { titre: 'Sans langue renseignée', f: e => !e[COL.lv] } : { titre: 'Sans option', f: e => !OPTIONS.some(([k]) => aOption(e, k)) };
  const tuiles = [...groupes, { cle: '__sans', titre: sans.titre, sous: 'élèves', f: sans.f }].map(g => ({ ...g, l: base.filter(g.f) }));
  const ouverte = tuiles.find(t => t.cle === S.oListe) || null;
  const q = norm(S.oQ).trim(), L = base.filter(e => !q || norm(`${e[COL.nom]} ${e[COL.prenom]}`).includes(q));
  const ligneEleve = e => `<tr><td class="s"><button class="lien-eleve" data-fiche-opt="${idSur(e.id)}"><strong>${esc(maj(e[COL.nom]))}</strong>&nbsp;${esc(e[COL.prenom] || '')}</button></td>
    <td class="s">${esc(courtClasse(e[COL.classe] || ''))}</td><td class="s">${esc(e[COL.regime] || '')}</td><td class="s">${esc(e[COL.lv] || '')}</td>
    <td class="s" style="white-space:normal">${esc(OPTIONS.filter(([k]) => aOption(e, k)).map(o => o[1]).join(', ') || '–')}</td></tr>`;
  $('#vue').innerHTML = `<div class="page" style="max-width:none">
    <h1>Options</h1>
    <div class="statuts" role="tablist">${[['options', 'Options'], ['lv', 'Langues vivantes']].map(([k, l]) => `<button role="tab" data-oonglet="${k}" aria-selected="${onglet === k}">${l}</button>`).join('')}</div>
    <p class="intro">Clique sur une option pour afficher la liste des élèves qui l’ont choisie. Données issues du dossier d’inscription (modifiables dans la fiche élève).</p>
    <div class="outils">
      <select id="o-classe"><option value="">Toutes les classes</option>${classes.map(c => `<option value="${esc(c)}" ${c === S.oClasse ? 'selected' : ''}>${esc(courtClasse(c))}</option>`).join('')}</select>
      <select id="o-regime"><option value="">Tous les régimes</option>${regimes.map(r => `<option ${r === S.oRegime ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></div>
    <div class="lots">${tuiles.map(t => `<button class="lot periode" data-oliste="${esc(t.cle)}" aria-pressed="${ouverte === t}"><strong>${esc(t.titre)}</strong><b>${t.l.length}</b><span>${esc(t.sous)}</span></button>`).join('')}</div>
    ${ouverte ? `<section class="graphe" style="margin-bottom:16px"><div class="actions" style="margin-bottom:8px"><h2 style="margin:0">${esc(ouverte.titre)} : ${ouverte.l.length} élève${ouverte.l.length > 1 ? 's' : ''}</h2><span style="flex:1"></span>
      <button class="bouton second" id="ol-csv">CSV</button><button class="bouton second" id="ol-pdf">PDF</button><button class="bouton second" id="ol-fermer">Fermer</button></div>
      <div class="conteneur-table" style="max-height:420px"><table class="travail"><thead><tr><th>Élève</th><th>Classe</th><th>Régime</th><th>Langue vivante</th><th>Options</th></tr></thead>
      <tbody>${ouverte.l.map(ligneEleve).join('') || '<tr><td colspan="5" class="vide">Aucun élève.</td></tr>'}</tbody></table></div></section>` : ''}
    <h2 class="section">Tableau complet</h2>
    <div class="outils"><input type="search" id="o-q" placeholder="Rechercher un élève…" value="${esc(S.oQ)}" aria-label="Rechercher"><span class="note" style="margin:0">${L.length} élèves</span>
      <span style="flex:1"></span><button class="bouton second" id="o-csv">CSV</button><button class="bouton second" id="o-pdf">PDF</button></div>
    <div class="conteneur-table plein"><table class="travail recap-aut"><thead><tr><th>Élève</th><th>Classe</th><th>Régime</th><th>Langue vivante</th>${OPTIONS.map(o => `<th class="aut-tete">${esc(o[1])}</th>`).join('')}</tr></thead>
    <tbody>${L.map(e => `<tr><td class="s"><button class="lien-eleve" data-fiche-opt="${idSur(e.id)}"><strong>${esc(maj(e[COL.nom]))}</strong>&nbsp;${esc(e[COL.prenom] || '')}</button></td>
      <td class="s">${esc(courtClasse(e[COL.classe] || ''))}</td><td class="s">${esc(e[COL.regime] || '')}</td><td class="s">${esc(e[COL.lv] || '')}</td>
      ${OPTIONS.map(([k]) => aOption(e, k) ? '<td class="aut oui">✓</td>' : '<td class="aut nr">–</td>').join('')}</tr>`).join('')}</tbody></table></div></div>`;
  const re = fn => ev => { fn(ev.target.value); vueOptions(); };
  $('#vue').querySelectorAll('[data-oonglet]').forEach(b => b.addEventListener('click', () => { S.oOnglet = b.dataset.oonglet; S.oListe = null; vueOptions(); }));
  $('#vue').querySelectorAll('[data-oliste]').forEach(b => b.addEventListener('click', () => { S.oListe = S.oListe === b.dataset.oliste ? null : b.dataset.oliste; vueOptions(); }));
  $('#o-classe').addEventListener('input', re(v => { S.oClasse = v; }));
  $('#o-regime').addEventListener('input', re(v => { S.oRegime = v; }));
  rechercheVive('#o-q', x => { S.oQ = x; }, () => vueOptions());
  $('#vue').querySelectorAll('[data-fiche-opt]').forEach(b => b.addEventListener('click', () => { ouvrirFiche(Number(b.dataset.ficheOpt), 'scolarite'); }));
  const ligneX = e => [`${maj(e[COL.nom])} ${e[COL.prenom] || ''}`, courtClasse(e[COL.classe] || ''), e[COL.regime] || '', e[COL.lv] || '', OPTIONS.filter(([k]) => aOption(e, k)).map(o => o[1]).join(', ')];
  const filtres = [S.oClasse && `Classe : ${courtClasse(S.oClasse)}`, S.oRegime && `Régime : ${S.oRegime}`].filter(Boolean).join(' · ');
  if (ouverte) {
    $('#ol-fermer').addEventListener('click', () => { S.oListe = null; vueOptions(); });
    $('#ol-csv').addEventListener('click', () => telechargerCSV(`Option ${ouverte.titre}`, ['Élève', 'Classe', 'Régime', 'Langue vivante', 'Options'], ouverte.l.map(ligneX)));
    $('#ol-pdf').addEventListener('click', () => exporterPDF({ modele: 'option', nom: `Option ${ouverte.titre}`, titre: `${onglet === 'lv' ? 'Langue vivante' : 'Option'} : ${ouverte.titre}`, sousTitre: `${ouverte.l.length} élèves${filtres ? ` · ${filtres}` : ''}`, paysage: false,
      sections: [{ entetes: ['Élève', 'Classe', 'Régime', 'Langue vivante', 'Options'], lignes: ouverte.l.map(ligneX), largeurs: { 0: 55, 1: 24, 2: 34, 3: 24 }, separer: i => (ouverte.l[i] || {})[COL.classe] || '' }] }));
  }
  $('#o-csv').addEventListener('click', () => telechargerCSV('Options', ['Élève', 'Classe', 'Régime', 'Langue vivante', ...OPTIONS.map(o => o[1])], L.map(e => [...ligneX(e).slice(0, 4), ...OPTIONS.map(([k]) => aOption(e, k) ? 'Oui' : '')])));
  $('#o-pdf').addEventListener('click', () => exporterPDF({ modele: 'options', nom: 'Options', titre: 'Options et langues vivantes', sousTitre: `${L.length} élèves${filtres ? ` · ${filtres}` : ''}`,
    sections: [{ entetes: ['Élève', 'Classe', 'Régime', 'Langue vivante', ...OPTIONS.map(o => o[1])], lignes: L.map(e => [...ligneX(e).slice(0, 4), ...OPTIONS.map(([k]) => aOption(e, k) ? 'Oui' : '-')]), separer: i => (L[i] || {})[COL.classe] || '' }] }));
}

