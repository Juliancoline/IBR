// Profils : installation, un utilisateur par profil, permissions avancées simulées, parcours de chaque profil
const fs = require('fs'), { creer, sleep, rejets } = require('./banc.js');
const { js, html, fregata: FREGATA, intendance: INTENDANCE, resultats: RESULTATS } = require('./fichiers.js');
const PAGES = ['eleves', 'stats', 'tableaux', 'fregata', 'modifs', 'tarifs', 'pension', 'autorisations', 'cahiers', 'options', 'plans', 'discipline', 'elections', 'infirmerie', 'map', 'admin'];
const PROFILS = { 'Administrateur': 'admin2', 'Infirmier': 'infirmier', 'CPE': 'cpe', 'Direction': 'direction', 'Intendance': 'intendance', 'Vie scolaire': 'viesco', 'Secrétariat': 'secretariat', 'Enseignant': 'prof' };
let g = 7; const alea = () => { g = (g * 1664525 + 1013904223) % 4294967296; return g / 4294967296; }; const choix = l => l[Math.floor(alea() * l.length)];
(async () => {
  const A = creer({ js, html }); await A.demarrer(); await sleep(200);
  A.ouvrir('admin'); await sleep(150); A.d.querySelector('#adm-email').value = 'proprietaire@educagri.fr'; A.d.querySelector('#adm-installer').click(); await sleep(1500);
  A.d.querySelector('#nv-lot').value = Object.entries(PROFILS).map(([p, n]) => `${n} ; ${n}@educagri.fr ; ${p}`).join('\n') + '\nInconnu ; x@y.fr ; Profil inexistant';
  A.d.querySelector('#nv-lot-ajouter').click(); await sleep(400);
  console.log('installation :', A.T('#etat'), '| utilisateurs', A.db.Utilisateurs.id.length, '| lignes refusées :', A.erreurAffichee().slice(0, 120));
  // quelques données : un démissionnaire daté, un non venu, une arrivée, un ajustement, une fiche santé…
  const ch = A.db.Demarche_143979_champs, dos = i => String(ch[A.w.__W.COL.dossier][i]);
  await A.w.grist.docApi.applyUserActions([
    ['AddRecord', 'Corrections_DM', null, { Dossier: dos(0), Colonne: '_statut', Champ: 'Statut', Valeur: 'Démissionnaire', Valeur_origine: '' }],
    ['AddRecord', 'Corrections_DM', null, { Dossier: dos(0), Colonne: '_date_sortie', Champ: 'Date de sortie', Valeur: '05/10/2026', Valeur_origine: '' }],
    ['AddRecord', 'Corrections_DM', null, { Dossier: dos(1), Colonne: '_statut', Champ: 'Statut', Valeur: 'Non venu', Valeur_origine: '' }],
    ['AddRecord', 'Corrections_DM', null, { Dossier: dos(2), Colonne: '_date_arrivee', Champ: 'Date d’arrivée', Valeur: '02/11/2026', Valeur_origine: '' }],
    ['AddRecord', 'Infirmerie_carnet', null, {}], ['AddRecord', 'Weekends_BTS', null, {}], ['AddRecord', 'Discipline_membres', null, {}], ['AddRecord', 'Candidatures', null, {}],
    ['AddRecord', 'Intendance_eleves', null, { Dossier: dos(3), IBAN: 'FR76 0000', BIC: 'XXXX' }], ['AddRecord', 'Journal_modifications', null, { Dossier: dos(0), Eleve: 'TEST', Champ: 'Statut' }],
  ]);
  A.desactiverACL();
  const SAUVE = { Utilisateurs: JSON.stringify(A.db.Utilisateurs), Droits_profils: JSON.stringify(A.db.Droits_profils) };
  const bilan = [];
  for (const [profil, n] of [['(propriétaire)', null], ...Object.entries(PROFILS), ['(compte non déclaré)', 'intrus']]) {
    const u = n ? { email: `${n}@educagri.fr`, nom: n, acces: 'editors' } : { email: 'proprietaire@educagri.fr', nom: 'proprietaire', acces: 'owners' };
    const E = creer({ js, html, db: A.db, formules: A.formules, utilisateur: u }); E.activerACL();
    await E.demarrer(); await sleep(250);
    const PD = E.w.__W.PROFILS_DEFAUT[profil], DP = E.w.__W.DOMAINE_PAGE;
    const tuiles = PD ? PAGES.filter(p => PD[DP[p]] !== 'Aucun') : profil === '(propriétaire)' ? PAGES.filter(p => p !== 'infirmerie') : [];
    const l = { profil, reconnu: E.S.profil, eleves: E.S.eleves.length, tuiles: tuiles.length, pb: [] };
    if (E.erreurAffichee()) l.pb.push('démarrage: ' + E.erreurAffichee().slice(0, 160));
    const vues = [];
    for (const p of PAGES) { const n0 = E.erreurs.length; E.ouvrir(p); await sleep(140);
      const ouverte = E.S.page === p; if (ouverte) vues.push(p + (E.d.querySelector('.bandeau-lecture') ? '(L)' : ''));
      if (ouverte !== tuiles.includes(p)) l.pb.push(`page ${p} ouverte=${ouverte} alors qu’attendu=${tuiles.includes(p)}`);
      const e = E.erreurAffichee(); if (e) l.pb.push(`${p}: ${e.slice(0, 170)}`);
      E.erreurs.slice(n0).forEach(x => l.pb.push(`${p} EXC ${x.msg.split('\n').slice(0, 2).join(' / ').slice(0, 220)}`));
      if (ouverte) for (let i = 0; i < E.d.querySelectorAll('#vue [role=tab]').length; i++) { const b = E.d.querySelectorAll('#vue [role=tab]')[i]; if (!b || b.disabled) continue; const n1 = E.erreurs.length, lib = b.textContent.trim().slice(0, 22); b.click(); await sleep(70);
        const e2 = E.erreurAffichee(); if (e2) l.pb.push(`${p}/${lib}: ${e2.slice(0, 170)}`); E.erreurs.slice(n1).forEach(x => l.pb.push(`${p}/${lib} EXC ${x.msg.split('\n').slice(0, 2).join(' / ').slice(0, 220)}`)); }
    }
    l.vues = vues.join(' ');
    // effectif affiché (doit être identique pour tous les profils qui voient les élèves)
    E.ouvrir('eleves'); await sleep(120); l.effectif = E.S.page === 'eleves' ? E.T('.eff-total b') : '–';
    // colonnes sensibles
    const e0 = E.S.eleves[0] || {}; l.bancaire = Object.keys(e0).some(k => /rib_du_garant_financier_iban/.test(k)) ? 'visible' : 'masqué'; l.medical = Object.keys(e0).some(k => /allergie_s_de_l_eleve/.test(k)) ? 'visible' : 'masqué';
    // diagnostic « Mon accès »
    E.aller('acces'); await sleep(500); l.acces = /Les droits constatés correspondent au profil/.test(E.T('#vue')) ? 'conforme' : 'ÉCARTS: ' + [...E.d.querySelectorAll('#vue .motifs-cas li')].map(x => x.textContent.slice(0, 60)).join(' ; ').slice(0, 300);
    // singe court : les refus d'écriture doivent donner un message, jamais une exception
    const n2 = E.erreurs.length, msgs = new Set();
    const modif = PD ? PAGES.filter(p => PD[DP[p]] === 'Modification') : PAGES; E.ecrits.length = 0;
    for (let i = 0; i < 520; i++) { if (i % 26 === 0) { E.ouvrir(modif.length && alea() < .8 ? choix(modif) : choix(['menu', ...PAGES])); await sleep(40); }
      const els = [...E.d.querySelectorAll('#vue button, #vue select, #vue input, #vue textarea, #vue [data-classe], #vue tr[data-id]')].filter(x => !x.disabled && x.type !== 'file'); if (!els.length) continue; const el = choix(els);
      try { if (el.tagName === 'SELECT') { const o = choix([...el.options]); if (o) { el.value = o.value; E.ev(el, 'change'); } } else if (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !['checkbox', 'radio'].includes(el.type))) { el.value = el.type === 'date' ? '2026-11-10' : el.type === 'number' ? '2' : 'Essai'; E.ev(el, 'input'); E.ev(el, 'change'); } else el.click(); } catch (e) { E.erreurs.push({ type: 'sync', msg: e.stack }); }
      await sleep(10); const e = E.erreurAffichee(); if (e) msgs.add(e.replace(/\d+/g, 'N').slice(0, 130)); }
    E.erreurs.slice(n2).forEach(x => l.pb.push(`SINGE EXC ${x.msg.split('\n').slice(0, 3).join(' / ').slice(0, 300)}`));
    await sleep(50); rejets.splice(0).forEach(x => l.pb.push(`REJET NON RATTRAPÉ ${x.split('\n').slice(0, 4).map(y => y.replace(/\(eval at creer.*<anonymous>/, '(widget')).join(' / ').slice(0, 330)}`));
    l.msgs = [...msgs]; l.refus = [...new Set(E.refus)]; const ce = {}; E.ecrits.forEach(x => { ce[x] = (ce[x] || 0) + 1; }); l.ecrits = Object.entries(ce).map(([k, v]) => `${k}×${v}`).join(' ; ');
    bilan.push(l); E.desactiverACL();
    for (const t of ['Utilisateurs', 'Droits_profils']) { const o = JSON.parse(SAUVE[t]); for (const k of Object.keys(A.db[t])) delete A.db[t][k]; Object.assign(A.db[t], o); }   // le singe d'un administrateur ne doit pas fausser les profils suivants
  }
  for (const l of bilan) { console.log(`\n■ ${l.profil} → reconnu « ${l.reconnu} » · ${l.eleves} élèves · effectif ${l.effectif} · ${l.tuiles} tuiles · bancaire ${l.bancaire} · médical ${l.medical} · Mon accès : ${l.acces}`);
    console.log('   pages :', l.vues || 'aucune'); [...new Set(l.pb)].slice(0, 12).forEach(x => console.log('   ⚠', x)); l.msgs.slice(0, 8).forEach(x => console.log('   msg:', x)); console.log('   refus Grist :', l.refus.join(' ; ') || 'aucun'); console.log('   écritures réussies :', l.ecrits || 'aucune'); }
  process.exit(0);
})().catch(e => { console.log('ÉCHEC', e.stack); process.exit(1); });
