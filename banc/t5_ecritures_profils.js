const fs = require('fs'), { creer, sleep, rejets } = require('./banc.js');
const { js, html, fregata: FREGATA, intendance: INTENDANCE, resultats: RESULTATS } = require('./fichiers.js');
(async () => {
  const A = creer({ js, html }); await A.demarrer(); await sleep(200);
  A.ouvrir('admin'); await sleep(150); A.d.querySelector('#adm-email').value = 'proprietaire@educagri.fr'; A.d.querySelector('#adm-installer').click(); await sleep(1500);
  A.d.querySelector('#nv-lot').value = 'prof ; prof@educagri.fr ; Enseignant\nviesco ; viesco@educagri.fr ; Vie scolaire'; A.d.querySelector('#nv-lot-ajouter').click(); await sleep(400);
  for (const [n, pages] of [['prof', ['tableaux']], ['viesco', ['eleves']]]) {
    const E = creer({ js, html, db: A.db, formules: A.formules, utilisateur: { email: `${n}@educagri.fr`, nom: n, acces: 'editors' } }); E.activerACL(); await E.demarrer(); await sleep(250);
    console.log(`\n■ ${n} : profil ${E.S.profil}`);
    if (n === 'prof') {
      E.ouvrir('tableaux'); await sleep(120);
      const nv = [...E.d.querySelectorAll('#vue button')].find(b => /nouveau|créer/i.test(b.textContent)); console.log('  bouton :', nv && nv.textContent.trim()); nv.click(); await sleep(150);
      console.log('  page', E.S.page, '· champs texte :', [...E.d.querySelectorAll('#vue input[type=text], #vue input:not([type])')].map(i => i.id || i.placeholder).slice(0, 6).join(' | '));
      const nom = E.d.querySelector('#ed-nom') || E.d.querySelector('#vue input[type=text]'); nom.value = 'Sortie pédagogique'; E.ev(nom, 'input'); E.ev(nom, 'change');
      E.d.querySelector('#ed-enregistrer').click(); await sleep(500);
      console.log('  après création : page', E.S.page, '· état «', E.T('#etat'), '» · erreur :', E.erreurAffichee() || 'aucune', '· Tableaux_travail', A.db.Tableaux_travail.id.length);
      // saisie dans une colonne libre si présente
      const cell = E.d.querySelector('#tab-corps input, #tab-corps textarea'); if (cell) { cell.value = 'ok'; E.ev(cell, 'change'); E.ev(cell, 'blur'); await sleep(500); }
      console.log('  valeurs', A.db.Tableaux_valeurs.id.length, '· écritures :', [...new Set(E.ecrits)].join(' ; '), '· refus :', E.refus.join(' ; ') || 'aucun');
    } else {
      // vie scolaire : cocher une autorisation dans une fiche et enregistrer
      E.ouvrir('eleves'); await sleep(120); E.d.querySelector('#vers-fiches').click(); await sleep(150);
      const l = E.d.querySelector('#liste [data-id], #liste tr, #liste button'); l.click(); await sleep(150);
      const og = [...E.d.querySelectorAll('#vue [data-onglet]')].find(b => /vie/i.test(b.dataset.onglet)); og.click(); await sleep(150);
      const aut = E.d.querySelector('#vue [data-aut]'); console.log('  contrôle autorisation :', aut && aut.tagName, aut && aut.disabled ? 'désactivé' : 'actif');
      if (aut.tagName === 'SELECT') { aut.value = [...aut.options].find(o => o.value !== aut.value).value; E.ev(aut, 'change'); } else aut.click();
      await sleep(80); const b = E.d.querySelector('#vie-enregistrer'); console.log('  bouton enregistrer :', b ? (b.disabled ? 'désactivé' : 'actif') : 'absent'); if (b) b.click(); await sleep(600);
      console.log('  état «', E.T('#etat'), '» · erreur :', E.erreurAffichee() || 'aucune', '· écritures :', [...new Set(E.ecrits)].join(' ; '), '· refus :', E.refus.join(' ; ') || 'aucun');
    }
    console.log('  exceptions', E.erreurs.length, E.erreurs.slice(0, 2).map(x => x.msg.slice(0, 200)).join(' | '), '· rejets', rejets.length); E.desactiverACL();
  }
  process.exit(0);
})().catch(e => { console.log('ÉCHEC', e.stack); process.exit(1); });
