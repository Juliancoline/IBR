// Propriétaire non déclaré, administrateur non propriétaire, table manquante après mise à jour
const fs = require('fs'), { creer, sleep, rejets } = require('./banc.js');
const { js, html, fregata: FREGATA, intendance: INTENDANCE, resultats: RESULTATS } = require('./fichiers.js');
(async () => {
  const A = creer({ js, html }); await A.demarrer(); await sleep(200);
  A.ouvrir('admin'); await sleep(150); A.d.querySelector('#adm-email').value = 'proprietaire@educagri.fr'; A.d.querySelector('#adm-installer').click(); await sleep(1500);
  A.d.querySelector('#nv-lot').value = 'admin2 ; admin2@educagri.fr ; Administrateur\nviesco ; viesco@educagri.fr ; Vie scolaire'; A.d.querySelector('#nv-lot-ajouter').click(); await sleep(400);
  // 1. le propriétaire se retire de la liste des utilisateurs
  const U = A.db.Utilisateurs, i = U.Email.indexOf('proprietaire@educagri.fr'); for (const k of Object.keys(U)) U[k].splice(i, 1);
  const P = creer({ js, html, db: A.db, formules: A.formules }); P.activerACL(); await P.demarrer(); await sleep(300);
  P.ouvrir('pension'); await sleep(150);
  console.log('1. propriétaire non déclaré → profil «', P.S.profil, '» · page pension ouverte :', P.S.page === 'pension', '· infirmerie :', (P.ouvrir('infirmerie'), P.S.page === 'infirmerie'), '· erreur :', P.erreurAffichee() || 'aucune'); P.desactiverACL();
  // 2. une table manque (mise à jour du widget) : l'administrateur non propriétaire ne peut pas la créer, le propriétaire oui
  delete A.db.Weekends_BTS; delete A.formules.Weekends_BTS;
  const N = creer({ js, html, db: A.db, formules: A.formules, utilisateur: { email: 'admin2@educagri.fr', nom: 'admin2', acces: 'editors' } }); N.activerACL(); await N.demarrer(); await sleep(300);
  N.ouvrir('admin'); await sleep(200); N.d.querySelector('[data-adm=installation]').click(); await sleep(200);
  const etatTables = [...N.d.querySelectorAll('#vue table.travail tbody tr')].map(tr => tr.textContent.replace(/\s+/g, ' ').trim()).filter(t => !/présente/.test(t));
  console.log('2. administrateur non propriétaire, onglet Installation → lignes non « présentes » :', etatTables.join(' | '));
  N.d.querySelector('#adm-installer').click(); await sleep(1200);
  console.log('   « Compléter l’installation » →', N.erreurAffichee().slice(0, 150) || N.T('#etat'), '· table recréée :', !!A.db.Weekends_BTS, '· tentatives de structure :', N.refus.filter(x => /STRUCTURE/.test(x)).length); N.desactiverACL();
  const O = creer({ js, html, db: A.db, formules: A.formules }); O.activerACL(); await O.demarrer(); await sleep(300);
  O.ouvrir('admin'); await sleep(200); O.d.querySelector('[data-adm=installation]').click(); await sleep(200); O.d.querySelector('#adm-installer').click(); await sleep(1500);
  console.log('   propriétaire, « Compléter l’installation » →', O.erreurAffichee().slice(0, 150) || O.T('#etat'), '· table recréée :', !!A.db.Weekends_BTS, '· utilisateurs', A.db.Utilisateurs.id.length, '· profil', O.S.profil);
  console.log('exceptions', P.erreurs.length + N.erreurs.length + O.erreurs.length, [...P.erreurs, ...N.erreurs, ...O.erreurs].slice(0, 3).map(x => x.msg.slice(0, 200)).join(' | '), '· rejets', rejets.length, rejets.slice(0, 2).join(' | ').slice(0, 300));
  process.exit(0);
})().catch(e => { console.log('ÉCHEC', e.stack); process.exit(1); });
