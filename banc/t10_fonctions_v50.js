// Banc des fonctions de la v50 : règles Grist sans la ligne du propriétaire, avoirs sur lots verrouillés,
// modèles de documents, publipostage et courriels, cas particuliers triés par date de saisie et dernières modifications à l'accueil
const fs = require('fs'), path = require('path'), { execSync } = require('child_process'), { creer, sleep, rejets } = require('./banc.js');
const { js, html, intendance: INTENDANCE, resultats: RESULTATS } = require('./fichiers.js');
const OUT = path.join(RESULTATS, 'v50'); fs.mkdirSync(OUT, { recursive: true });
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 300) : ''); } };
const r2t = n => Math.round(n * 100) / 100;
const titre = t => console.log(`\n■ ${t}`);
const fichierDe = (E, inp, nom, contenu) => { const buf = Buffer.isBuffer(contenu) ? contenu : Buffer.from(contenu); Object.defineProperty(inp, 'files', { value: [{ name: nom, size: buf.length, arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), text: async () => buf.toString('utf8') }], configurable: true }); inp.dispatchEvent(new E.w.Event('change', { bubbles: true })); };
const texte = nom => { try { return execSync(`pdftotext -layout "${path.join(OUT, nom)}" -`, { encoding: 'utf8' }); } catch (e) { return ''; } };
const session = async (A, email, acces = 'editors') => { const E = creer({ js, html, db: A.db, formules: A.formules, sortie: OUT, utilisateur: email ? { email, nom: email.split('@')[0], acces } : undefined });
  E.activerACL(); await E.demarrer(); await sleep(500); return E; };
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
const attendre = async (E, n, ms = 15000) => { for (let t = 0; t < ms && E.fichiers.length <= n; t += 100) await sleep(100); return E.fichiers.slice(n)[0]; };
const clic = async (E, sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };

(async () => {
  // alpha 0.61 : plus d'import du tableau d'intendance ; le mode de paiement vient de la question « mode de paiement » de la démarche
  const db0 = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'donnees', 'db.json'), 'utf8')), ch0 = db0.Demarche_143979_champs;
  ch0.mode_de_paiement = ch0.id.map((_, i) => (i % 4 === 3 ? 'Facture (chèque ou virement)' : 'Prélèvement automatique'));
  const A = creer({ js, html, db: db0, sortie: OUT }); await A.demarrer(); await sleep(300);
  A.ouvrir('admin'); await sleep(200); A.d.querySelector('[data-adm=installation]').click(); await sleep(150);
  A.d.querySelector('#adm-email').value = 'proprietaire@educagri.fr'; await clic(A, '#adm-installer', 1600);
  A.d.querySelector('[data-adm=utilisateurs]').click(); await sleep(150);
  A.d.querySelector('#nv-lot').value = 'sec ; sec@educagri.fr ; Secrétariat\nint ; int@educagri.fr ; Intendance\nvs ; vs@educagri.fr ; Vie scolaire'; await clic(A, '#nv-lot-ajouter', 500);
  if (fs.existsSync(INTENDANCE)) { A.ouvrir('pension'); await sleep(200); if (A.d.querySelector('#p-import')) fichierDe(A, A.d.querySelector('#p-import'), 'p.xlsx', fs.readFileSync(INTENDANCE));   // import retiré en alpha 0.61 await sleep(2500);
    const b = A.d.querySelector('#ii-appliquer'); if (b) { b.click(); await sleep(3500); } }
  console.log('Préparation : tables', Object.keys(A.db).length, '· avoirs', !!A.db.Pension_avoirs, '· modèles', !!A.db.Modeles_documents);
  verifier(!!A.db.Pension_avoirs && !!A.db.Modeles_documents, 'l’installation crée les tables Pension_avoirs et Modeles_documents');

  titre('Règles Grist : plus de ligne du propriétaire à saisir');
  {
    const R = JSON.stringify(A.w.__W.REGLES);
    verifier(!/user\.Access == OWNER"\s*,\s*"R C U D/.test(R) && !/OWNER", "R C U D", "autoriser/.test(R), 'aucune règle « user.Access == OWNER » (R C U D en vert) dans les blocs à saisir');
    verifier(/Pension_avoirs/.test(R) && /Modeles_documents/.test(R), 'les nouvelles tables ont leurs règles');
    const O = await session(A, null, 'owners'); O.ouvrir('admin'); await sleep(250); await clic(O, '[data-adm=regles]', 600);
    const t = O.T('#vue');
    verifier(/Toutes les règles installées correspondent/.test(t), 'vérification automatique : conforme avec la ligne du propriétaire ajoutée par Grist (case cochée)', t.match(/\d+ écarts?[^.]*/)?.[0]);
    verifier(!/Règle du propriétaire en tête/.test(t), 'la vérification ne réclame plus la règle du propriétaire dans les règles par défaut');
    verifier(/Tu n’as donc pas à la saisir/.test(t), 'l’étape 3 explique que Grist ajoute lui-même la ligne du propriétaire');
    O.desactiverACL();
  }

  // ----- Démissions dans un lot verrouillé → avoirs -----
  titre('Avoirs sur les lots verrouillés');
  const I = await session(A, 'int@educagri.fr');
  I.S.pPeriode = 'T1'; I.S.pLot = 'np'; I.ouvrir('pension'); await sleep(400);
  const bv = I.d.querySelector('#p-verrouiller');
  if (bv) { await clic(I, bv, 200); await clic(I, '#p-verrouiller', 900); }
  const ver = A.db.Pension_verrous, lignes = ver && ver.id.length ? JSON.parse(ver.Donnees[0]) : [];
  verifier(lignes.length > 2, `lot T1 « np » verrouillé (${lignes.length} élèves)`);
  const ds = lignes.slice(0, 2).map(l => l.dossier), ch = A.db.Demarche_143979_champs;
  const nomDe = d => { const i = ch.dossier_number.findIndex(x => String(x) === String(d)); return `${ch.nom_de_famille_de_l_eleve[i]} ${ch.prenom_de_l_eleve[i]}`; };
  const t0 = Math.floor(Date.now() / 1000);
  await A.w.grist.docApi.applyUserActions([
    ...ds.flatMap(d => [['AddRecord', 'Corrections_DM', null, { Dossier: d, Colonne: '_statut', Champ: 'Statut', Valeur: 'Démissionnaire', Valeur_origine: '' }],
      ['AddRecord', 'Corrections_DM', null, { Dossier: d, Colonne: '_date_sortie', Champ: 'Date de sortie', Valeur: '02/10/2026', Valeur_origine: '' }]]),
    ['AddRecord', 'Journal_modifications', null, { Date_heure: t0 - 3600, Auteur: 'sec', Dossier: ds[0], Eleve: nomDe(ds[0]), Champ: 'Statut', Colonne: '_statut', Ancienne_valeur: '', Nouvelle_valeur: 'Démissionnaire' }],
    ['AddRecord', 'Journal_modifications', null, { Date_heure: t0 - 60, Auteur: 'sec', Dossier: ds[1], Eleve: nomDe(ds[1]), Champ: 'Statut', Colonne: '_statut', Ancienne_valeur: '', Nouvelle_valeur: 'Démissionnaire' }],
  ]);
  I.desactiverACL();
  const J = await session(A, 'int@educagri.fr'); J.S.pPeriode = 'T1'; J.ouvrir('pension'); await sleep(500);
  verifier(/démissions? dans un lot verrouillé/.test(J.T('#vue')), 'la facturation signale les démissions à rendre par un avoir');
  verifier(/Avoirs\s*2/.test(J.T('#vue [data-pvue=avoirs]')), 'l’onglet « Avoirs » affiche le nombre de propositions', J.T('#vue [data-pvue=avoirs]'));
  await clic(J, '#vue [data-pvue=avoirs]', 400);
  const props = [...J.d.querySelectorAll('[data-av-creer]')];
  verifier(props.length === 2, `2 propositions détectées automatiquement pour les démissionnaires (${props.length})`);
  const m0 = J.d.querySelector('[data-av-montant="0"]').value;
  verifier(Number(m0.replace(',', '.')) > 0, `montant proposé = facturé − dû (${m0} €)`);
  await clic(J, '[data-av-creer="0"]', 700);
  const AV = A.db.Pension_avoirs;
  verifier(AV && AV.id.length === 1 && /^AV-2026-001$/.test(AV.Numero[0]) && AV.Statut[0] === 'À transmettre', 'l’avoir est créé, numéroté AV-2026-001, « à transmettre »', AV && `${AV.Numero} ${AV.Statut}`);
  verifier(J.d.querySelectorAll('[data-av-creer]').length === 1, 'la proposition traitée disparaît');
  await clic(J, '[data-av-ignorer="0"]', 700);
  verifier(J.d.querySelectorAll('[data-av-creer]').length === 0 && AV.Statut.includes('Ignoré'), 'l’autre proposition est ignorée et ne revient plus');
  await clic(J, '[data-av-filtre=ignorees]', 300);
  verifier(J.d.querySelectorAll('[data-av-retablir]').length === 1, 'les propositions ignorées restent consultables (Rétablir)');
  let n = J.fichiers.length; await clic(J, '[data-av-pdf]', 900);
  const fav = J.fichiers.slice(n).find(f => f.type === 'pdf'), tav = fav ? texte(fav.nom) : '';
  verifier(fav && /AVOIR N° AV-2026-001/.test(tav) && /Montant de l.avoir/.test(tav), 'PDF de l’avoir (une page)', fav && fav.nom);
  const sel = J.d.querySelector('[data-av-statut]'); sel.value = 'Transmis'; sel.dispatchEvent(new J.w.Event('change', { bubbles: true })); await sleep(600);
  verifier(AV.Statut[AV.Numero.indexOf('AV-2026-001')] === 'Transmis' && /\d{2}\/\d{2}\/\d{4}/.test(AV.Transmis_le[AV.Numero.indexOf('AV-2026-001')]), 'statut « Transmis » daté');
  verifier(!J.refus.length && !exceptions(J).length, 'profil Intendance : aucune écriture refusée, aucune exception', [...J.refus, ...exceptions(J).map(x => x.msg)].join(' | '));
  J.desactiverACL();
  // Boursier démissionnaire : la bourse est recalculée par le service des bourses et saisie dans l'avoir
  {
    const d = ds[1], vd = JSON.parse(A.db.Pension_verrous.Donnees[0]), z = vd.find(l => String(l.dossier) === String(d));
    z.bourse = 120; z.total = Math.round((z.total - 120) * 100) / 100; A.db.Pension_verrous.Donnees[0] = JSON.stringify(vd);   // facture : bourse de 120 € déduite
    const iIgn = A.db.Pension_avoirs.Statut.indexOf('Ignoré');
    await A.w.grist.docApi.applyUserActions([['RemoveRecord', 'Pension_avoirs', A.db.Pension_avoirs.id[iIgn]],
      ['AddRecord', 'Corrections_DM', null, { Dossier: d, Colonne: '_boursier', Champ: 'Boursier', Valeur: 'Oui', Valeur_origine: '' }],
      ['AddRecord', 'Pension_ajustements', null, { Dossier: d, Donnees: JSON.stringify({ T1: { bourse: 120 } }) }]]);
    const B = await session(A, 'int@educagri.fr'); B.S.pVue = 'avoirs'; B.S.avFiltre = 'demissions'; B.ouvrir('pension'); await sleep(500);
    const ib = B.d.querySelector('[data-av-bourse="0"]'), im = B.d.querySelector('[data-av-montant="0"]');
    const avant = ib ? Number(im.value.replace(',', '.')) : NaN;
    verifier(ib && ib.value === '120', 'boursier : la bourse recalculée est proposée, préremplie avec la bourse facturée (120 €)', ib && ib.value);
    const montantDe = (t, lib) => { const m = new RegExp(`${lib}[^:]*: ([\\d\\s\u202f\u00a0]+,\\d\\d)`).exec(t || ''); return m ? Number(m[1].replace(/[^\d,]/g, '').replace(',', '.')) : 0; };
    const reliq0 = montantDe(B.d.querySelector('[data-av-regul="0"]').textContent, 'Reliquat');
    const fact = Number(B.d.querySelector('[data-av-bourse="0"]').closest('tr').querySelectorAll('td.montant')[0].firstChild.textContent.replace(/[^\d,]/g, '').replace(',', '.'));
    ib.value = '2000'; ib.dispatchEvent(new B.w.Event('input', { bubbles: true })); await sleep(50);
    const rq = B.d.querySelector('[data-av-regul="0"]'), plaf = Number(im.value.replace(',', '.'));
    verifier(Math.abs(plaf - fact) < 0.01 && rq && /Reliquat de bourse/.test(rq.textContent), `bourse recalculée supérieure à la pension : avoir plafonné au montant facturé (${plaf} €) et reliquat de bourse affiché`, rq && rq.textContent.trim());
    ib.value = '70'; ib.dispatchEvent(new B.w.Event('input', { bubbles: true })); await sleep(50);
    const apres = Number(im.value.replace(',', '.'));
    verifier(Math.abs(apres - (avant + reliq0 - 50)) < 0.01, `bourse ramenée de 120 € à 70 € : le droit à rembourser baisse de 50 € (${r2t(avant + reliq0)} → ${apres})`);
    verifier(/bourse recalculée 70,00/.test(B.d.querySelector('[data-av-motif="0"]').value.replace(/\u202f|\u00a0/g, ' ')), 'le motif mentionne la bourse recalculée');
    await clic(B, '[data-av-creer="0"]', 700);
    const AV2 = A.db.Pension_avoirs, j = AV2.Numero.indexOf('AV-2026-002');
    verifier(j >= 0 && AV2.Bourse_facturee[j] === '120' && AV2.Bourse_recalculee[j] === '70' && Math.abs(Number(AV2.Montant[j]) - apres) < 0.01, 'avoir enregistré avec bourse facturée, bourse recalculée et montant', j >= 0 && `${AV2.Bourse_facturee[j]} ${AV2.Bourse_recalculee[j]} ${AV2.Montant[j]}`);
    let nb = B.fichiers.length; await clic(B, `[data-av-pdf="${AV2.id[j]}"]`, 900); const fb = B.fichiers.slice(nb)[0], tb = fb ? texte(fb.nom) : '';
    verifier(/Bourse recalcul/.test(tb) && /70,00/.test(tb.replace(/\u202f|\u00a0/g, ' ')), 'PDF de l’avoir : bourse facturée et bourse recalculée', fb && fb.nom);
    // avoir saisi à la main avec un reliquat de bourse
    const sel = B.d.querySelector('#av-m-sel'); sel.value = [...sel.options].find(o => o.value && o.textContent.includes(nomDe(d).split(' ')[0].toUpperCase())).value;
    B.d.querySelector('#av-m-montant').value = '5'; B.d.querySelector('#av-m-bourse').value = '70'; B.d.querySelector('#av-m-reliquat').value = '25'; B.d.querySelector('#av-m-motif').value = 'test reliquat';
    await clic(B, '#av-m-creer', 700);
    const j3 = A.db.Pension_avoirs.Motif.indexOf('test reliquat');
    verifier(j3 >= 0 && A.db.Pension_avoirs.Reliquat_bourse[j3] === '25', 'avoir saisi à la main : reliquat de bourse enregistré', j3 >= 0 && A.db.Pension_avoirs.Reliquat_bourse[j3]);
    nb = B.fichiers.length; await clic(B, `[data-av-pdf="${A.db.Pension_avoirs.id[j3]}"]`, 900); const fr = B.fichiers.slice(nb)[0], tr = fr ? texte(fr.nom) : '';
    verifier(/Reliquat de bourse/.test(tr) && /25,00/.test(tr.replace(/\u202f|\u00a0/g, ' ')), 'PDF de l’avoir : reliquat de bourse à verser', fr && fr.nom);
    const sel2 = B.d.querySelector('#av-m-sel'); sel2.value = [...sel2.options].find(o => o.value && o.textContent.includes(nomDe(d).split(' ')[0].toUpperCase())).value;
    B.d.querySelector('#av-m-montant').value = '99999'; B.d.querySelector('#av-m-motif').value = 'trop'; await clic(B, '#av-m-creer', 400);
    verifier(!A.db.Pension_avoirs.Motif.includes('trop') && /ne peut pas dépasser/.test(B.erreurAffichee()), 'un avoir supérieur à la facture est refusé, avec renvoi vers le reliquat', B.erreurAffichee().slice(0, 120));
    verifier(!B.refus.length && !exceptions(B).length, 'profil Intendance : aucune écriture refusée', [...B.refus, ...exceptions(B).map(x => x.msg)].join(' | '));
    B.desactiverACL();
  }
  // Facture déjà négative (bourse supérieure à la pension), puis démission et bourse recalculée : reversement de bourse et complément
  {
    const d = lignes[2].dossier, vd = JSON.parse(A.db.Pension_verrous.Donnees[0]), z = vd.find(l => String(l.dossier) === String(d)), pf = z.total, bourse = Math.round((pf + 100) * 100) / 100;
    z.bourse = bourse; z.total = -100; A.db.Pension_verrous.Donnees[0] = JSON.stringify(vd);
    await A.w.grist.docApi.applyUserActions([
      ['AddRecord', 'Corrections_DM', null, { Dossier: d, Colonne: '_statut', Champ: 'Statut', Valeur: 'Démissionnaire', Valeur_origine: '' }],
      ['AddRecord', 'Corrections_DM', null, { Dossier: d, Colonne: '_date_sortie', Champ: 'Date de sortie', Valeur: '02/10/2026', Valeur_origine: '' }],
      ['AddRecord', 'Corrections_DM', null, { Dossier: d, Colonne: '_boursier', Champ: 'Boursier', Valeur: 'Oui', Valeur_origine: '' }],
      ['AddRecord', 'Pension_ajustements', null, { Dossier: d, Donnees: JSON.stringify({ T1: { bourse } }) }],
      ['AddRecord', 'Journal_modifications', null, { Date_heure: t0 - 7200, Auteur: 'sec', Dossier: d, Eleve: nomDe(d), Champ: 'Statut', Colonne: '_statut', Ancienne_valeur: '', Nouvelle_valeur: 'Démissionnaire' }]]);
    const N = await session(A, 'int@educagri.fr'); N.S.pVue = 'avoirs'; N.S.avFiltre = 'demissions'; N.ouvrir('pension'); await sleep(500);
    const ligne = [...N.d.querySelectorAll('[data-av-bourse]')].map(x => x.closest('tr')).find(tr => tr.textContent.includes(nomDe(d).split(' ')[0].toUpperCase()));
    const i = ligne && ligne.querySelector('[data-av-bourse]').dataset.avBourse;
    verifier(ligne && N.d.querySelector(`[data-av-montant="${i}"]`).value === '0' && /Reliquat de bourse/.test(N.d.querySelector(`[data-av-regul="${i}"]`).textContent),
      'facture négative : pas d’avoir possible, la baisse de pension s’ajoute au reliquat de bourse', ligne && N.d.querySelector(`[data-av-regul="${i}"]`).textContent);
    const pd = Number(ligne.querySelectorAll('td.montant')[1].firstChild.textContent.replace(/[^\d,]/g, '').replace(',', '.'));
    const ib = N.d.querySelector(`[data-av-bourse="${i}"]`); ib.value = String(r2t(pd - 20)).replace('.', ','); ib.dispatchEvent(new N.w.Event('input', { bubbles: true })); await sleep(50);
    const txt = N.d.querySelector(`[data-av-regul="${i}"]`).textContent;
    verifier(/Reversement de bourse dû par la famille : 100,00/.test(txt.replace(/\u202f|\u00a0/g, ' ')) && /Complément de pension à facturer : 20,00/.test(txt.replace(/\u202f|\u00a0/g, ' ')),
      'bourse recalculée sous la pension due : 100 € de bourse à reverser et 20 € de complément à facturer', txt);
    await clic(N, `[data-av-creer="${i}"]`, 700);
    const R = A.db.Pension_avoirs, j = R.Numero.findIndex(n => /^RG-2026-001$/.test(n));
    verifier(j >= 0 && R.Montant[j] === '0' && R.Reversement_bourse[j] === '100' && R.Complement_pension[j] === '20', 'régularisation RG-2026-001 enregistrée (sans avoir)', j >= 0 && `${R.Montant[j]} ${R.Reversement_bourse[j]} ${R.Complement_pension[j]}`);
    const nb = N.fichiers.length; await clic(N, `[data-av-pdf="${R.id[j]}"]`, 900); const fr = N.fichiers.slice(nb)[0], tr = fr ? texte(fr.nom) : '';
    verifier(/RÉGULARISATION N° RG-2026-001/.test(tr) && /Reversement de bourse/.test(tr) && /Compl.ment de pension/.test(tr) && !/Montant de l.avoir/.test(tr), 'PDF : régularisation avec reversement et complément, sans montant d’avoir', fr && fr.nom);
    verifier(!N.refus.length && !exceptions(N).length, 'profil Intendance : aucune écriture refusée', [...N.refus, ...exceptions(N).map(x => x.msg)].join(' | '));
    N.desactiverACL();
  }
  const V = await session(A, 'vs@educagri.fr'); V.ouvrir('pension'); await sleep(200);
  verifier(V.S.page !== 'pension', 'la vie scolaire n’ouvre pas les pensions (ni les avoirs)'); V.desactiverACL();

  // ----- Cas particuliers par date de saisie, dernières modifications à l'accueil -----
  titre('Cas particuliers triés par date de saisie et dernières modifications à l’accueil');
  const Sx = await session(A, 'sec@educagri.fr');
  const dern = [...Sx.d.querySelectorAll('.dernieres li')].map(li => li.textContent.replace(/\s+/g, ' ').trim());
  verifier(dern.length >= 2 && dern[0].includes(nomDe(ds[1]).split(' ')[0].toUpperCase()) , 'accueil : les dernières modifications, la plus récente en tête', dern.join(' | '));
  verifier(dern.length <= 3, `au plus 3 lignes (${dern.length})`);
  await clic(Sx, '#voir-cas', 400);
  verifier(Sx.S.page === 'stats' && Sx.S.statListe === 'cas', '« Tous les cas particuliers » ouvre la liste des statistiques');
  const l1 = [...Sx.d.querySelectorAll('#vue section.graphe table tbody tr')].map(tr => tr.textContent.replace(/\s+/g, ' ').trim());
  verifier(/Saisi le/.test(Sx.T('#vue section.graphe thead')) && l1[0].includes(nomDe(ds[1]).split(' ')[0].toUpperCase()), 'liste triée par date de saisie (plus récente d’abord)', l1.slice(0, 2).join(' | '));
  await clic(Sx, '[data-tri-cas=classe]', 300);
  verifier(!/Saisi le/.test(Sx.T('#vue section.graphe thead')), 'bascule « Par classe » : retour à l’ancien tri');
  await clic(Sx, '[data-tri-cas=saisie]', 300);
  n = Sx.fichiers.length; await clic(Sx, '#sl-pdf', 900); const fcas = Sx.fichiers.slice(n)[0];
  verifier(fcas && /Saisi le/.test(texte(fcas.nom)), 'PDF de la liste par date de saisie', fcas && fcas.nom);

  // ----- Modèles de documents -----
  titre('Modèles de documents');
  Sx.ouvrir('modeles'); await sleep(400);
  const nbDocs = Sx.d.querySelectorAll('[data-mod-ouvrir]').length;
  verifier(nbDocs >= 30, `catalogue de tous les PDF (${nbDocs} documents + courriers)`);
  await clic(Sx, '[data-mod-ouvrir="stats-liste"]', 300);
  // alpha 0.63 : modèles refondus (réglages à segments, textes saisis au clavier)
  const saisir = (el, v) => { el.value = v; el.dispatchEvent(new Sx.w.Event('input', { bubbles: true })); };
  saisir(Sx.d.querySelector('[data-mod=titre]'), 'LISTE OFFICIELLE · {titre}'); saisir(Sx.d.querySelector('[data-mod=apres]'), 'Fait à {ville}, le {date}\n**Le proviseur**');
  await clic(Sx, '[data-seg="orientation"] [data-v="paysage"]', 100);
  await clic(Sx, '#mod-enregistrer', 700);
  verifier(A.db.Modeles_documents.Cle.includes('stats-liste'), 'modèle enregistré dans Modeles_documents');
  Sx.S.statListe = 'cas'; Sx.ouvrir('stats'); await sleep(300); n = Sx.fichiers.length; await clic(Sx, '#sl-pdf', 900);
  const fm = Sx.fichiers.slice(n)[0], tm = fm ? texte(fm.nom) : '';
  verifier(/LISTE OFFICIELLE · Cas particuliers/.test(tm) && /Fait à Villefranche de Rouergue/.test(tm) && /Le proviseur/.test(tm), 'le PDF utilise le titre et la signature du modèle', tm.slice(0, 200));
  Sx.S.modOuvert = null; Sx.ouvrir('modeles'); await sleep(300); await clic(Sx, '[data-mod-ouvrir="convocation"]', 300);
  const ta = Sx.d.querySelector('[data-mod-texte=politesse]'); saisir(ta, 'Veuillez agréer, **{salutation},** mes salutations les plus respectueuses.'); await clic(Sx, '#mod-enregistrer', 700);
  verifier(Sx.evalJS("texteLettre('convocation', 'politesse', { salutation: 'Madame' })") === 'Veuillez agréer, **Madame,** mes salutations les plus respectueuses.', 'texte de la convocation modifiable (formule de politesse)');
  verifier(Sx.evalJS("texteLettre('convocation', 'vu', { etablissement: 'X', eleve_civilite: 'M. A', classe: 'C' })").startsWith('Vu le code rural'), 'les autres paragraphes gardent le texte d’origine');
  Sx.S.modOuvert = 'convocation'; Sx.ouvrir('modeles'); await sleep(300); await clic(Sx, '#mod-origine', 200); await clic(Sx, '#mod-origine', 700);
  verifier(!A.db.Modeles_documents.Cle.includes('convocation'), '« Rétablir le modèle d’origine » supprime la personnalisation');
  Sx.S.modOuvert = null; Sx.ouvrir('modeles'); await sleep(300); await clic(Sx, '[data-mod-onglet=commun]', 300);
  Sx.d.querySelector('[data-modc=etablissement]').value = 'EPLEFPA Beauregard'; Sx.d.querySelector('[data-modc=piedTableaux]').value = '{etablissement} · imprimé le {date}'; await clic(Sx, '#modc-enregistrer', 700);
  n = Sx.fichiers.length; Sx.S.modOnglet = 'documents'; Sx.ouvrir('modeles'); await sleep(300); await clic(Sx, '[data-mod-ouvrir="effectifs"]', 300); await clic(Sx, '#mod-apercu', 900);
  const fa = Sx.fichiers.slice(n)[0];
  verifier(fa && /EPLEFPA Beauregard · imprimé le/.test(texte(fa.nom)), 'aperçu PDF avec le pied de page commun personnalisé', fa && fa.nom);
  verifier(!Sx.refus.length, 'profil Secrétariat : enregistrement des modèles autorisé', Sx.refus.join(' | '));

  // ----- Publipostage -----
  titre('Publipostage et courriels aux familles');
  Sx.ouvrir('publipostage'); await sleep(400);
  const classe = A.S.eleves.find(e => !e._statut).quelle_est_la_classe_de_l_inscription;
  const sc = Sx.d.querySelector('#pp-classe'); sc.value = classe; sc.dispatchEvent(new Sx.w.Event('change', { bubbles: true })); await sleep(300);
  const nbEl = Sx.d.querySelectorAll('[data-pp-el]:checked').length;
  n = Sx.fichiers.length; await clic(Sx, '#pp-pdf', 100); const fp = await attendre(Sx, n), tp = fp ? texte(fp.nom) : ''; if (!fp) console.log('DEBUG', Sx.erreurAffichee(), Sx.T('#etat'), Sx.fichiers.slice(-2).map(f => f.nom));
  verifier(fp && fp.pages === nbEl && /CERTIFICAT DE SCOLARIT/.test(tp) && /est inscrit/.test(tp), `certificats de scolarité : 1 page par élève (${fp && fp.pages} pages pour ${nbEl} élèves)`);
  verifier(!/\{[a-z_]+\}/.test(tp), 'aucun champ {…} laissé non remplacé', (tp.match(/\{[a-z_]+\}/) || [])[0]);
  // destinataires : chaque responsable, puis lettre aux familles
  await clic(Sx, `[data-pp-courrier="courrier:courrier-familles"]`, 300);
  const nbDest = Number((Sx.T('#vue').match(/(\d+) destinataires?/) || [])[1]);
  verifier(nbDest > nbEl, `courrier aux familles : un courrier par responsable (${nbDest} destinataires pour ${nbEl} élèves)`);
  Sx.d.querySelectorAll('[data-pp-el]')[0].click(); await sleep(300);
  verifier(Sx.d.querySelectorAll('[data-pp-el]:checked').length === nbEl - 1, 'un élève décoché sort de l’envoi');
  await clic(Sx, '#pp-mails', 400);
  const liens = [...Sx.d.querySelectorAll('[data-ppm-ind]')].map(a => a.getAttribute('href'));
  verifier(liens.length > 0 && liens.every(h => /_task=mail&_action=compose/.test(h) && /_to=[^&]+%40/.test(h)), `un courriel prérempli par famille dans Mél (${liens.length})`);
  verifier(liens.every(h => !/%7B[a-z_]+%7D/i.test(h)), 'courriels personnalisés : champs remplacés');
  await clic(Sx, '[data-ppm-mode=groupe]', 300);
  const lots = [...Sx.d.querySelectorAll('[data-ppm-lot]')].map(a => a.getAttribute('href'));
  verifier(lots.length >= 1 && lots.every(h => /_bcc=/.test(h)), `courriel groupé : familles en copie cachée (${lots.length} lot(s))`);
  const so = Sx.d.querySelector('#ppm-outil'); so.value = 'mailto'; so.dispatchEvent(new Sx.w.Event('change', { bubbles: true })); await sleep(100);
  verifier([...Sx.d.querySelectorAll('[data-ppm-lot]')].every(a => /^mailto:.*&bcc=/.test(a.getAttribute('href'))), 'même chose avec la messagerie de l’ordinateur (mailto, bcc)');
  await clic(Sx, '#ppm-fermer', 300);
  // modèle personnalisé
  // alpha 0.67 : le texte se modifie dans le bloc « Texte du courrier » ; le brouillon suit la frappe
  for (const [k, val] of [['corps', '{salutation},\n\nRéunion parents-professeurs de **{classe}** le 3 décembre.\n\nCordialement.'], ['objet', 'Réunion parents-professeurs']]) {
    const el = Sx.d.querySelector(`[data-pp=${k}]`); el.value = val; el.dispatchEvent(new Sx.w.Event('input', { bubbles: true })); }
  await clic(Sx, '#pp-enregistrer', 700);
  n = Sx.fichiers.length; await clic(Sx, '#pp-pdf', 100); const fl = await attendre(Sx, n), tl = fl ? texte(fl.nom) : '';
  verifier(/Réunion parents-professeurs/.test(tl) && tl.includes(classe.slice(0, 6)) && /Objet/.test(tl), 'courrier personnalisé : objet, texte et adresse du destinataire', tl.slice(0, 160));
  await clic(Sx, '#pp-dupliquer', 700);
  verifier(A.db.Modeles_documents.Cle.some(k => /^courrier:perso-/.test(k)), '« Dupliquer » crée un nouveau courrier');
  n = Sx.fichiers.length; await clic(Sx, '#pp-csv', 300);
  verifier(Sx.fichiers.slice(n).some(f => f.type === 'csv'), 'CSV des destinataires (adresses et courriels)');
  verifier(!Sx.refus.length && !exceptions(Sx).length, 'profil Secrétariat : aucune écriture refusée, aucune exception', [...Sx.refus, ...exceptions(Sx).map(x => x.msg)].join(' | ').slice(0, 300));
  Sx.desactiverACL();
  // (une nouvelle session reprend la capture des PDF : à créer après les exports de Sx)
  const W = await session(A, 'int@educagri.fr'); W.ouvrir('modeles'); await sleep(200);
  verifier(W.S.page !== 'modeles', 'la page Modèles n’est pas ouverte à l’intendance (secrétariat)'); W.desactiverACL();

  console.log(`\n=== ${ok} vérifications réussies, ${ko} en échec · rejets non rattrapés : ${rejets.length}`);
  if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify(A.db));   // état final, pour un aperçu dans un vrai navigateur
  process.exit(ko ? 1 : 0);
})().catch(e => { console.log('ÉCHEC', e.stack); process.exit(1); });
