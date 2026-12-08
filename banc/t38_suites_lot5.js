// Banc alpha 0.73.11, groupe « Suites du lot 5 » (propositions P120 à P129 de docs/PROPOSITIONS.md, cinquième partie).
// P120 · Police complète des PDF (lib/polices/noto-sans/2.015/) :
//   1. fichiers : quatre styles, licence OFL à côté, empreintes écrites par construire.js, mêmes octets que ceux décrits dans lib/LISEZ-MOI.txt ;
//   2. un PDF sans lettre étrangère est fabriqué une seule fois, sans aucune requête de plus, et il est identique (octet pour octet, hors date de
//      création, identifiant et heure d'édition) à celui de l'alpha 0.73.10 publiée (45c2f41) : liste par classe, tableau (autoTable),
//      convocation du conseil de discipline, courrier du publipostage ;
//   3. avec des noms inventés (« DVOŘÁK Michał », « Ελένη ΠΑΠΑΔΟΠΟΥΛΟΥ », « Наталья ИВАНОВА », « Đorđe ŁUKASZ ») : la police complète est
//      chargée une fois (empreinte vérifiée), et le texte extrait de chacun des quatre PDF (pdf.js) contient toutes leurs lettres ; aucun
//      avertissement « nom adapté » ; poids ajouté au PDF mesuré ;
//   4. police refusée (empreinte fausse) : le PDF est celui de l'alpha 0.73.10 (formes simples), avec le même avertissement.
// P125 · Content-Security-Policy de index.html limitée aux dossiers du widget : plus de 'self' ; chaque ressource de la page (script du widget,
//   bibliothèques, worker et police complète lus par fetch, polices de l'écran) est autorisée par sa directive, et un script du même site hors de
//   /IBR/dist/ et /IBR/lib/ ne l'est pas (correspondance des sources recalculée ici selon la norme CSP) ; dist/index.html garde 'self' pour
//   l'essai sur le poste ; l'adresse vient de ADRESSE_PUBLIQUE_LIB (module 14), refusée par construire.js si elle est mal formée.
//   L'essai dans un vrai navigateur, sous le chemin /IBR/, est fait par banc/navigateur_csp.js.
// P123 · Veille sur la bibliothèque de Grist : banc/veille_grist.js et son registre banc/veille_grist.json (essais sur des fichiers inventés,
//   sans réseau) ; index.html charge toujours le fichier de Grist à son adresse.
// P126 · Liste fermée des webmails autorisés (clé « webmail_hotes » de Parametres_generaux, réservée à l'administration par la règle existante,
//   puis au seul propriétaire du document depuis l'alpha 0.73.13) :
//   liste vide (départ) : tout comme avant (liens du signalement et du publipostage identiques à l'alpha 0.73.10, conseil à l'administration) ;
//   liste remplie : hôte hors liste refusé (boutons désactivés, message clair, adresse non enregistrée), hôte de la liste accepté, comparaison
//   exacte (« webmail.exemple.fr.pirate.com » refusé ; majuscules, point final, port 443 ramenés) ; qui peut écrire quoi (règles simulées).
// P127 · Signalement : « court » par défaut (adresse du webmail sans nom, prénom ni détail ; message complet affiché et copiable) ; « complet » :
//   adresse identique à celle de l'alpha 0.73.10 ; mailto et publipostage inchangés.
// P129 · CSV : « +33 … » français écrit « 0… » sans apostrophe ; numéro étranger, numéro incomplet et formules gardent l'apostrophe.
// P121, P124, P128 : rien dans le code (cdn.sheetjs.com injoignable ; GitHub Pages ; ménage de lib/ documenté seulement) : vérifié ici.
// Relecture (alpha 0.73.11) : P120, chaque fabrication passée à pdfAvecPolice est synchrone (deux PDF en même temps : pas de seconde fabrication
//   inutile) ; P125, index.html désigne le widget et les polices par leur adresse complète (page ouverte à …/ibr/ : tout reste permis) ;
//   P126, lecture des réglages échouée ou en cours : la liste remplie reste en vigueur, et sans liste connue rien ne s'ouvre.
// Ce contrôle a besoin de l'historique git (git show 45c2f41) ; dans une copie sans historique, REF_07310 peut donner le chemin d'une copie de
// dist/widget_eleves_JS.js de l'alpha 0.73.10 ; sans référence lisible, les comparaisons échouent (elles ne sont jamais sautées).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const { creer, sleep } = require('./banc.js');
const { js, html, resultats: RESULTATS } = require('./fichiers.js');
const OUT = path.join(RESULTATS, 'suites_lot5'); fs.mkdirSync(OUT, { recursive: true });
const RACINE = path.join(__dirname, '..'), LIB = path.join(RACINE, 'lib');
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 600) : ''); } };
const titre = t => console.log(`\n■ ${t}`);

// Police complète : fichiers attendus (sous-ensemble fait par fontTools, voir lib/LISEZ-MOI.txt) et leur empreinte sha256
const DOSSIER_POLICE = 'polices/noto-sans/2.015';
const POLICE = { 'NotoSans-Regular.ttf': 'b244a634902c1cd4d7a4d783436c6c2c764e6aa2aa1017b58a6e654c1edd3739', 'NotoSans-Bold.ttf': 'b732423ce6e06a2420e60b064deb2e6410b4309e716a9bd6cb4c5ba66cc205f6',
  'NotoSans-Italic.ttf': '98e49c5079135ee515608578df15ae9f1ed41a9692d859757ba6469fa9dfe81c', 'NotoSans-BoldItalic.ttf': '5410a4b9ac6e51041eee6ed5320bf0ed3a639ed60ab15658276cbf76b781870f' };
// Noms inventés : latin étendu, grec, cyrillique
const NOMS = [['DVOŘÁK', 'Michał'], ['ΠΑΠΑΔΟΠΟΥΛΟΥ', 'Ελένη'], ['ИВАНОВА', 'Наталья'], ['ŁUKASZ', 'Đorđe']];
const ATTENDUS = ['DVOŘÁK Michał', 'ΠΑΠΑΔΟΠΟΥΛΟΥ Ελένη', 'ИВАНОВА Наталья', 'ŁUKASZ Đorđe'];

// PDF ramené à ce qui ne dépend pas de l'instant : date de création, identifiant, heure d'édition écrite dans la page
const sansInstant = b => Buffer.from(b).toString('latin1').replace(/\/CreationDate \([^)]*\)/g, '/CreationDate ()').replace(/\/ModDate \([^)]*\)/g, '/ModDate ()')
  .replace(/\/ID \[[^\]]*\]/g, '/ID []').replace(/\b\d{2}:\d{2}\b/g, 'HH:MM');
let pdfjs = null;
const texteDuPDF = async b => { pdfjs = pdfjs || await import(path.join(RACINE, 'node_modules', 'pdfjs-dist', 'legacy', 'build', 'pdf.mjs'));
  const d = await pdfjs.getDocument({ data: new Uint8Array(Buffer.from(b)), verbosity: 0 }).promise; let t = '';
  for (let i = 1; i <= d.numPages; i++) { const c = await (await d.getPage(i)).getTextContent(); t += c.items.map(x => x.str).join(' ') + '\n'; }
  return t.replace(/\s+/g, ' '); };

// Un widget, et les quatre PDF de l'essai : liste par classe (module 06), tableau autoTable (exporterPDF, module 14), convocation (module 18),
// courrier du publipostage (module 23). Les noms (étrangers ou non) sont posés dans S.eleves, le temps de l'essai, et dans les destinataires.
async function widget(code, prep = '') {
  const E = creer({ js: code, html }); await E.demarrer(); await sleep(600);
  const I = s => E.w.__W.evalInterne(s);
  await I(`(async () => { await chargerJsPDF(); await chargerUneFois(chargerModeles); await chargerUneFois(chargerDiscipline).catch(() => {});
    const o = window.jspdf.jsPDF.API.save; window.__pdfs = []; window.jspdf.jsPDF.API.save = function (n) { window.__pdfs.push(this.output('arraybuffer')); return o.apply(this, arguments); }; })()`);
  if (prep) I(prep);
  return { E, I };
}
async function quatrePDF({ E, I }, etrangers) {
  const noms = etrangers ? NOMS : [['MARTIN', 'Louise'], ['BERNARD', 'Hugo'], ['PETIT', 'Chloé'], ['DUBOIS', 'Léo']];
  I(`window.__noms = ${JSON.stringify(noms)}; window.__garde = S.eleves.slice(0, 4).map(e => [e[COL.nom], e[COL.prenom]]);
    S.eleves.slice(0, 4).forEach((e, i) => { e[COL.nom] = __noms[i][0]; e[COL.prenom] = __noms[i][1]; });`);
  const n0 = E.bibliotheques.length;
  try {
    // 1. liste des élèves par classe (une page), avec les quatre élèves renommés en tête de la première classe
    await I(`(async () => { const photo = photoAu(aujourdhuiUTC()).filter(x => x.present), quatre = S.eleves.slice(0, 4);
      const l = [...quatre.map(e => photo.find(x => x.e === e) || { e, classe: e[COL.classe], regime: e[COL.regime], present: true }), ...photo.filter(x => !quatre.includes(x.e)).slice(0, 20)];
      await pdfListeGenerale([{ c: '2nde B', l }], 2, 2, l.length); })()`);
    // 2. tableau (autoTable), avec un titre de section
    await I(`exporterPDF({ nom: 'Essai P120', titre: 'Essai P120', sousTitre: 'Liste d’essai', sections: [{ titre: 'Élèves', entetes: ['Nom', 'Prénom', 'Classe'],
      lignes: S.eleves.slice(0, 6).map(e => [e[COL.nom], e[COL.prenom], '2nde B']) }] })`);
    // 3. convocation au conseil de discipline (lettre : Times et Helvetica, gras, gras italique)
    await I(`(() => { const e = S.eleves[0], famille = 'M. et Mme ' + __noms[1][0], sig = S.disc && S.disc.param; window.__sig = sig && sig.signataireNom; if (sig) sig.signataireNom = __noms[2][1] + ' ' + __noms[2][0];
      return pdfConvocations({ dossier: String(e[COL.dossier]), date: '2026-12-15', heure: '14:00', salle: 'Salle d’essai', motifs: 'Motif d’essai concernant ' + __noms[3][1] + ' ' + __noms[3][0] + '.', motifsEleve: '',
        chapitres: ['Chapitre d’essai'], dateLettre: '2026-12-04', numero: '1' }, [{ type: 'famille', nom: famille, adresse: '1 rue de l’Essai\\n00000 VILLE', civ: 'M', titre: 'Famille' }], 'Convocation essai')
        .finally(() => { if (sig) sig.signataireNom = window.__sig; }); })()`);
    // 4. courrier du publipostage (destinataire : le premier élève)
    await I(`(() => { const d = destExemplePubli(), e = S.eleves[0]; const dst = { ...d, e, nom: (e[COL.civilite] === 'Mme' ? 'Mme ' : 'M. ') + e[COL.nom] + ' ' + e[COL.prenom], exemple: false };
      return pdfPublipostage({ cle: 'courrier:essai', nom: 'Essai P120', d: { type: 'lettre', nom: 'Essai P120', objet: 'Essai {Classe}', corps: 'Bonjour {Prénom de l’élève} {Nom de l’élève},\\nCeci est un courrier d’essai pour ' + __noms[1][1] + ' ' + __noms[1][0] + '.',
        signataireFonction: 'Le Proviseur', signataireNom: __noms[3][1] + ' ' + __noms[3][0] } }, [dst]); })()`);
    await sleep(900);   // l'avertissement « nom adapté » de la barre d'état part 500 ms après le dernier texte
  } finally { I(`S.eleves.slice(0, 4).forEach((e, i) => { e[COL.nom] = __garde[i][0]; e[COL.prenom] = __garde[i][1]; }); window.__pdfs.length`); }
  const pdfs = I('window.__pdfs.splice(0)').map(b => Buffer.from(b));
  return { pdfs, requetes: E.bibliotheques.slice(n0), etat: E.T('#etat'), erreur: E.erreurAffichee() };
}
const LIB_PDF = ['liste par classe', 'tableau (autoTable)', 'convocation', 'courrier'];

(async () => {
  // ===================================================================
  titre('P120 · Fichiers de la police complète (lib/polices/noto-sans/2.015/)');
  const dossier = path.join(LIB, DOSSIER_POLICE);
  const presents = fs.existsSync(dossier) ? fs.readdirSync(dossier).sort() : [];
  verifier(Object.keys(POLICE).every(f => presents.includes(f)) && presents.some(f => /^LICEN[CS]E/.test(f)) && presents.length === 5, `quatre styles (normal, gras, italique, gras italique) et la licence à côté (${presents.join(', ')})`);
  const sha = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(dossier, f))).digest('hex');
  const differents = Object.entries(POLICE).filter(([f, h]) => !fs.existsSync(path.join(dossier, f)) || sha(f) !== h).map(([f]) => f);
  verifier(!differents.length, 'mêmes octets que les fichiers décrits dans lib/LISEZ-MOI.txt (empreintes sha256)', differents.join(', '));
  const lisezmoi = fs.readFileSync(path.join(LIB, 'LISEZ-MOI.txt'), 'utf8');
  verifier(Object.values(POLICE).every(h => lisezmoi.includes(h)) && /SIL Open Font License|SIL OFL 1\.1/.test(lisezmoi) && /fontTools/.test(lisezmoi), 'lib/LISEZ-MOI.txt donne la provenance, la licence, les empreintes et la commande du sous-ensemble');
  const licence = fs.readFileSync(path.join(dossier, presents.find(f => /^LICEN[CS]E/.test(f)) || 'x'), 'utf8');
  verifier(/SIL OPEN FONT LICENSE Version 1\.1/.test(licence) && /Copyright 2022 The Noto Project Authors/.test(licence) && !/Reserved Font Name/i.test(licence.split('\n').slice(0, 3).join('\n')), 'licence SIL OFL 1.1 du projet Noto, sans nom de police réservé');
  const empreintesDist = Object.keys(POLICE).map(f => new RegExp(`^ {2}'${DOSSIER_POLICE}/${f}': 'sha384-[A-Za-z0-9+/=]+',$`, 'm').test(js));
  verifier(empreintesDist.every(Boolean), 'les quatre fichiers ont leur empreinte (sha384) dans EMPREINTES_LIB, calculée par construire.js');
  verifier(/FICHIERS_POLICE_COMPLETE = \{/.test(js) && !/fonts\.googleapis|fonts\.gstatic|raw\.githubusercontent/.test(js), 'la police vient de lib/ : aucun autre site contacté');

  // ===================================================================
  titre('P120 · PDF sans lettre étrangère : une seule fabrication, aucune requête de plus, identique à l’alpha 0.73.10');
  let ancienJs = null;
  if (process.env.REF_07310) { try { ancienJs = fs.readFileSync(process.env.REF_07310, 'utf8'); } catch (e) { /* chemin illisible */ } }
  else { try { ancienJs = execFileSync('git', ['show', '45c2f41:dist/widget_eleves_JS.js'], { cwd: RACINE, maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }).toString('utf8'); } catch (e) { /* dépôt sans historique */ } }
  verifier(!!ancienJs && /alpha 0\.73\.10\b/.test(ancienJs), `référence lisible : dist/widget_eleves_JS.js de l’alpha 0.73.10 publiée (${process.env.REF_07310 ? `REF_07310 = ${process.env.REF_07310}` : 'git show 45c2f41'})`,
    'ce test a besoin de l’historique git du dépôt (commit 45c2f41) ; dans une copie sans historique, donner une copie de ce fichier par REF_07310=<chemin>');
  const N = await widget(js), A = ancienJs ? await widget(ancienJs) : null;
  N.I('window.__fabriques = 0; { const O = window.__jsPDF0 = window.jspdf.jsPDF, F = function (...a) { window.__fabriques++; return new O(...a); }; F.API = O.API; window.jspdf.jsPDF = F; }');
  const nSans = await quatrePDF(N, false), aSans = A ? await quatrePDF(A, false) : null;
  verifier(nSans.pdfs.length === 4 && !nSans.erreur, 'les quatre PDF sont édités (liste, tableau, convocation, courrier)', JSON.stringify([nSans.pdfs.length, nSans.erreur, nSans.etat]));
  verifier(!nSans.requetes.length && N.I('_policePDF.prete') === false, 'aucune requête de plus : la police complète n’est pas demandée', JSON.stringify(nSans.requetes));
  // documents jsPDF créés : liste 1, tableau 1, convocation 2 (lettre et document d'essai), courrier 2 : chacun une seule fois
  verifier(N.I('window.__fabriques') === 6, `chaque PDF fabriqué une seule fois (${N.I('window.__fabriques')} documents jsPDF créés, comme avant : 1 + 1 + 2 + 2)`);
  N.I('window.jspdf.jsPDF = window.__jsPDF0');
  if (aSans) LIB_PDF.forEach((l, i) => verifier(nSans.pdfs[i] && aSans.pdfs[i] && sansInstant(nSans.pdfs[i]) === sansInstant(aSans.pdfs[i]),
    `${l} : identique, octet pour octet, à celui de l’alpha 0.73.10 (${nSans.pdfs[i] ? nSans.pdfs[i].length : '?'} octets)`, `${nSans.pdfs[i] && nSans.pdfs[i].length} / ${aSans.pdfs[i] && aSans.pdfs[i].length}`));
  else verifier(false, 'comparaison avec l’alpha 0.73.10 impossible sans référence');

  // ===================================================================
  titre('P120 · Noms étrangers : police complète chargée, toutes les lettres gardées');
  const nAvec = await quatrePDF(N, true);
  fs.writeFileSync(path.join(OUT, 'p120_liste.pdf'), nAvec.pdfs[0] || ''); fs.writeFileSync(path.join(OUT, 'p120_tableau.pdf'), nAvec.pdfs[1] || '');
  fs.writeFileSync(path.join(OUT, 'p120_convocation.pdf'), nAvec.pdfs[2] || ''); fs.writeFileSync(path.join(OUT, 'p120_courrier.pdf'), nAvec.pdfs[3] || '');
  const polices = nAvec.requetes.filter(r => r.chemin && r.chemin.startsWith(DOSSIER_POLICE));
  const empreinte = f => 'sha384-' + crypto.createHash('sha384').update(fs.readFileSync(path.join(dossier, f))).digest('base64');
  verifier(polices.length === 4 && polices.every(r => r.ok && r.fetch && r.integrite === empreinte(path.basename(r.chemin))) && nAvec.requetes.length === 4,
    'police complète chargée une seule fois : quatre fichiers de lib/, chacun vérifié par son empreinte, aucune autre requête', JSON.stringify(nAvec.requetes.map(r => [r.chemin, r.ok, r.erreur])));
  verifier(nAvec.pdfs.length === 4 && !nAvec.erreur, 'les quatre PDF sont édités', JSON.stringify([nAvec.pdfs.length, nAvec.erreur]));
  const textes = await Promise.all(nAvec.pdfs.map(texteDuPDF));
  // ce que chaque PDF doit contenir : élèves (liste, tableau), destinataire, élève, motif et signataire (convocation), élève, texte et signataire (courrier)
  const ATTENDUS_PDF = [ATTENDUS, ATTENDUS, ['M. et Mme ΠΑΠΑΔΟΠΟΥΛΟΥ', 'DVOŘÁK', 'Michał', 'Đorđe ŁUKASZ', ...(N.I('!!S.disc') ? ['Наталья ИВАНОВА'] : [])],
    ['DVOŘÁK Michał', 'Michał DVOŘÁK', 'Ελένη ΠΑΠΑΔΟΠΟΥΛΟΥ', 'Đorđe ŁUKASZ']];
  LIB_PDF.forEach((l, i) => { const manque = ATTENDUS_PDF[i].filter(n => !(textes[i] || '').includes(n));
    verifier(!manque.length && textes[i].length > 30, `${l} : le texte extrait du PDF contient ${ATTENDUS_PDF[i].map(n => `« ${n} »`).join(', ')}, lettre pour lettre`, `manque : ${manque.join(' ; ')} · texte : ${(textes[i] || '').slice(0, 400)}`); });
  verifier(!/adapt/.test(nAvec.etat), 'aucun avertissement « nom adapté » dans la barre d’état', nAvec.etat);
  // les quatre styles servent : normal (liste), gras (en-tête du tableau, destinataire), gras italique (signataire) ; italique (texte enrichi d'essai)
  const stylesUtilises = nAvec.pdfs.map(b => [...new Set([...Buffer.from(b).toString('latin1').matchAll(/\/FontName \/(NotoSans[\w-]*)/g)].map(m => m[1]))]);
  verifier(stylesUtilises.every(s => s.length >= 1), 'chaque PDF intègre la police complète (sous-ensemble des lettres utilisées)', JSON.stringify(stylesUtilises));
  // second passage dans la même session : aucune requête de plus
  const nAvec2 = await quatrePDF(N, true);
  verifier(!nAvec2.requetes.length && nAvec2.pdfs.length === 4, 'PDF suivants : la police déjà chargée resservit, aucune requête de plus', JSON.stringify(nAvec2.requetes));
  // un texte sans lettre étrangère, après le chargement : toujours le même PDF qu'avant
  const nSans2 = await quatrePDF(N, false);
  verifier(aSans && nSans2.pdfs.every((b, i) => sansInstant(b) === sansInstant(aSans.pdfs[i])), 'police chargée, PDF sans lettre étrangère : toujours identique à celui de l’alpha 0.73.10');
  // lettre que la police complète ne connaît pas (idéogramme) : retirée et signalée, comme avant
  N.I('etat("PDF édité")'); const t = N.I('pdfTexte("Michał 李 Ελένη")'); await sleep(900);
  verifier(t === 'Michał  Ελένη' && /un nom adapté/.test(N.E.T('#etat')), 'une lettre inconnue de la police complète (idéogramme) est retirée et signalée, comme avant', JSON.stringify([t, N.E.T('#etat')]));
  verifier(N.I('pdfTexte("Désirée")') === 'Désirée', 'accents séparés (forme décomposée) réunis à leur lettre', N.I('pdfTexte("Désirée")'));
  // poids ajouté : même tableau, avec la police complète et avec les formes simples (police refusée, ci-dessous)
  const poids = nAvec.pdfs.map(b => b.length);

  // ===================================================================
  titre('P120 · Police refusée (empreinte fausse) : formes simples et avertissement, comme avant');
  const R = await widget(js, `Object.keys(EMPREINTES_LIB).filter(c => c.startsWith('${DOSSIER_POLICE}')).forEach(c => { EMPREINTES_LIB[c] = 'sha384-' + 'A'.repeat(64); })`);
  const rAvec = await quatrePDF(R, true), aAvec = A ? await quatrePDF(A, true) : null;
  verifier(rAvec.requetes.some(r => r.fetch && r.erreur === 'empreinte différente') && R.I('_policePDF.prete') === false, 'la police est refusée (empreinte différente)', JSON.stringify(rAvec.requetes.map(r => [r.chemin, r.erreur])));
  verifier(rAvec.pdfs.length === 4 && !rAvec.erreur, 'les quatre PDF sont tout de même édités', JSON.stringify([rAvec.pdfs.length, rAvec.erreur]));
  if (aAvec) LIB_PDF.forEach((l, i) => verifier(rAvec.pdfs[i] && sansInstant(rAvec.pdfs[i]) === sansInstant(aAvec.pdfs[i]), `${l} : le même PDF que l’alpha 0.73.10 (formes simples)`));
  else verifier(false, 'comparaison avec l’alpha 0.73.10 impossible sans référence');
  verifier(/noms adaptés à la police du document/.test(rAvec.etat) && aAvec && rAvec.etat === aAvec.etat, 'le même avertissement dans la barre d’état', JSON.stringify([rAvec.etat, aAvec && aAvec.etat]));
  const rTextes = await Promise.all(rAvec.pdfs.map(texteDuPDF));
  verifier(/DVORÁK Micha[l ]/.test(rTextes[1]) && /Dorde LUKASZ|LUKASZ Dorde/.test(rTextes[1]), 'formes simples dans le PDF (« DVORÁK Michal », « Dorde LUKASZ »)', rTextes[1].slice(0, 300));
  const ajout = poids.map((p, i) => p - (rAvec.pdfs[i] || { length: p }).length);
  verifier(ajout.every(a => a > 0 && a < 120 * 1024), `poids ajouté par la police complète : ${ajout.map((a, i) => `${LIB_PDF[i]} +${Math.round(a / 1024)} Ko`).join(', ')} (lettres utilisées seulement)`, JSON.stringify([poids, rAvec.pdfs.map(b => b.length)]));
  // l'échec n'est pas retenu : le PDF suivant retente (réseau revenu, page rechargée)
  R.I(`Object.keys(EMPREINTES_LIB).filter(c => c.startsWith('${DOSSIER_POLICE}')).forEach(c => { EMPREINTES_LIB[c] = ${JSON.stringify(Object.fromEntries(Object.keys(POLICE).map(f => [`${DOSSIER_POLICE}/${f}`, empreinte(f)])))}[c]; })`);
  const rApres = await quatrePDF(R, true), rApresTextes = await Promise.all(rApres.pdfs.map(texteDuPDF));
  verifier(R.I('_policePDF.prete') === true && rApresTextes[1].includes('DVOŘÁK Michał'), 'après un échec, le PDF suivant retente le chargement et garde les lettres');
  // relecture (alpha 0.73.11) : pdfAvecPolice lit un compteur commun avant et après fabriquer() ; une fabrication qui attendrait (await) laisserait
  // un autre PDF compter ses lettres pendant ce temps, et ferait charger la police pour rien. Chaque fabrication est donc synchrone : les lectures
  // de modèle (titreModele, modules 06 et 15) sont faites avant.
  const appelsPolice = [...js.matchAll(/pdfAvecPolice\(\s*(async\b)?\s*(\([^)]*\)|\w+)\s*=>/g)], appelsTous = (js.match(/pdfAvecPolice\(/g) || []).length - 1;   // - 1 : la déclaration
  verifier(appelsPolice.length === 9 && appelsPolice.length === appelsTous && appelsPolice.every(m => !m[1]) && !/pdfAvecPolice\(\s*async/.test(js),
    `les ${appelsPolice.length} fabrications passées à pdfAvecPolice sont synchrones (aucune « async ») : pas de seconde fabrication ni de police chargée à cause d’un autre PDF`, `${appelsPolice.length} / ${appelsTous}`);
  { // deux PDF en même temps : la liste par classe (sans lettre étrangère) pendant qu'un tableau en a ; la liste ne doit être fabriquée qu'une fois
    const C = await widget(js);
    // titreModele de la liste attend que le tableau ait compté sa lettre étrangère (police ralentie : pas encore chargée) ; les fabrications de la liste sont
    // comptées par legendeRegimes, appelée une fois par fabrication. Avec une fabrication qui attendait titreModele (avant la relecture) : 2
    const r = await C.I(`(async () => { let n = 0; const leg = legendeRegimes; legendeRegimes = (...a) => { n++; return leg(...a); };
      const lente = titreModele; let lacher = null, lache = false; titreModele = async (...a) => { if (!lache) await new Promise(ok => { lacher = () => { lache = true; ok(); }; }); return lente(...a); };
      const cp = chargerPolicePDF; chargerPolicePDF = async (...a) => { await new Promise(ok => setTimeout(ok, 1000)); return cp(...a); };   // police lente
      const n0 = _pdfBesoinPolice, liste = pdfListeGenerale([{ c: '2nde A', l: [] }], 0, 0, 0);
      const tableau = exporterPDF({ nom: 'Essai concurrent', titre: 'Essai', entetes: ['Nom'], lignes: [['DVOŘÁK Michał']] });
      for (let i = 0; i < 2000 && (_pdfBesoinPolice === n0 || !lacher); i++) await new Promise(ok => setTimeout(ok, 1));
      const avantLacher = _policePDF.prete; lacher();
      await liste; await tableau; await new Promise(ok => setTimeout(ok, 100)); titreModele = lente; legendeRegimes = leg; chargerPolicePDF = cp; return n + ' / police ' + _policePDF.prete + (avantLacher ? ' (déjà prête)' : ''); })()`);
    verifier(r === '1 / police true', 'liste par classe fabriquée pendant qu’un autre PDF a besoin de la police complète (chargée pour lui) : la liste n’est fabriquée qu’une fois', r);
  }

  // ===================================================================
  titre('P125 · Content-Security-Policy : index.html limitée aux dossiers du widget, dist/index.html utilisable sur le poste');
  const pageIndex = fs.readFileSync(path.join(RACINE, 'index.html'), 'utf8'), pageDist = fs.readFileSync(path.join(RACINE, 'dist', 'index.html'), 'utf8');
  const politiqueDe = t => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/.exec(t) || [])[1] || '';
  const directives = c => Object.fromEntries(c.split(/\s*;\s*/).filter(Boolean).map(d => { const [n, ...v] = d.split(/\s+/); return [n, v]; }));
  const pIndex = directives(politiqueDe(pageIndex)), pDist = directives(politiqueDe(pageDist));
  const PUBLIE = (/^const ADRESSE_PUBLIQUE_LIB = '(https:\/\/[^']+\/)lib\/';$/m.exec(js) || [])[1] || '', ORIGINE = PUBLIE ? new URL(PUBLIE).origin : '';
  const CODE = PUBLIE + 'dist/', BIBLI = PUBLIE + 'lib/';
  const CHEMIN_MIN = PUBLIE ? new URL(PUBLIE).pathname.toLowerCase() : '/';   // « /ibr/ » : même chemin, autre casse
  verifier(PUBLIE === 'https://juliancoline.github.io/IBR/', `adresse publiée tirée de ADRESSE_PUBLIQUE_LIB (module 14) : ${PUBLIE}`);
  verifier(['script-src', 'connect-src', 'font-src'].every(n => pIndex[n] && !pIndex[n].includes("'self'")) && !/'self'/.test(politiqueDe(pageIndex)), 'index.html : plus aucun « \'self\' » (script-src, connect-src, font-src, ni ailleurs)', politiqueDe(pageIndex));
  verifier(JSON.stringify((pIndex['script-src'] || []).slice().sort()) === JSON.stringify([CODE, BIBLI, "'unsafe-eval'", 'https://docs.getgrist.com/grist-plugin-api.js'].sort()), `index.html : script-src = ${CODE} ${BIBLI} 'unsafe-eval' et le seul fichier de l'API de Grist`, (pIndex['script-src'] || []).join(' '));
  verifier(['connect-src', 'font-src'].every(n => JSON.stringify(pIndex[n]) === JSON.stringify([BIBLI])) && JSON.stringify(pIndex['style-src']) === JSON.stringify([BIBLI, "'unsafe-inline'"]) && JSON.stringify(pIndex['img-src']) === JSON.stringify([BIBLI, 'data:', 'blob:']),
    `index.html : connect-src et font-src = ${BIBLI} ; styles et images : ${BIBLI} (avec 'unsafe-inline', data: et blob: comme avant)`, JSON.stringify(pIndex));
  verifier(pIndex['default-src'] + '' === "'none'" && pIndex['worker-src'] + '' === 'blob:' && pIndex['object-src'] + '' === "'none'" && pIndex['base-uri'] + '' === "'none'" && pIndex['form-action'] + '' === "'none'", 'index.html : le reste de la politique est inchangé (default-src, worker-src, object-src, base-uri, form-action)');
  // Correspondance d'une adresse avec une source de la politique (norme CSP 3, « Does url match expression in origin with redirect count ? »),
  // réduite à ce que les politiques du widget utilisent : 'self', schéma seul (data:, blob:), adresse avec chemin ; la requête (?v=…) est ignorée ;
  // un chemin terminé par « / » vaut pour tout le dossier, sinon pour ce seul fichier
  const permis = (url, sources, page) => { const u = new URL(url, page);
    return sources.some(src => {
      if (src === "'self'") return u.origin === new URL(page).origin;
      if (/^[a-z][a-z0-9+.-]*:$/.test(src)) return u.protocol === src;
      if (!/^https?:\/\//.test(src)) return false;
      const s = new URL(src); if (s.origin !== u.origin) return false;
      const chemin = decodeURIComponent(u.pathname); return s.pathname.endsWith('/') ? chemin.startsWith(s.pathname) : chemin === s.pathname; }); };
  // ce que la page publiée charge : le widget, les bibliothèques (balise <script>), le worker et la police complète (fetch), les polices de l'écran
  // relecture (alpha 0.73.11) : le script du widget et les polices de l'écran sont désignés par leur adresse complète dans …/IBR/dist/ et …/IBR/lib/
  const scriptPage = (/<script src="([^"]*dist\/widget_eleves_JS\.js\?v=[^"]+)"><\/script>/.exec(pageIndex) || [])[1];
  const parBalise = [...new Set([...js.matchAll(/\bchargerLib\(\s*'([^']+)'/g)].map(m => m[1]))], parFetch = [...new Set([...js.matchAll(/\bfichierLibVerifie\(\s*'([^']+)'/g)].map(m => m[1]))];
  const policesPage = [...new Set([...pageIndex.matchAll(/url\(\s*["']?((?:https?:[^"')\s]*\/)?lib\/[^"')\s]+)/g)].map(m => m[1]))];
  const refuses = [...(scriptPage && permis(scriptPage, pIndex['script-src'], PUBLIE) ? [] : [`script ${scriptPage}`]),
    ...parBalise.filter(c => !permis(BIBLI + c, pIndex['script-src'], PUBLIE)).map(c => `script ${c}`),
    ...parFetch.filter(c => !permis(BIBLI + c, pIndex['connect-src'], PUBLIE)).map(c => `fetch ${c}`),
    ...policesPage.filter(c => !permis(c, pIndex['font-src'], PUBLIE)).map(c => `police ${c}`),
    ...(permis('https://docs.getgrist.com/grist-plugin-api.js', pIndex['script-src'], PUBLIE) ? [] : ['API de Grist'])];
  verifier(scriptPage && parBalise.length === 4 && parFetch.length === 5 && policesPage.length === 8 && !refuses.length,
    `page publiée : tout ce qu'elle charge est permis (widget, ${parBalise.length} bibliothèques par balise, ${parFetch.length} fichiers par fetch dont la police complète, ${policesPage.length} polices, API de Grist)`, refuses.join(', '));
  // relecture (alpha 0.73.11) : la norme CSP compare les chemins à la lettre. Page ouverte à une adresse d'une autre casse (…/ibr/, …/Ibr/,
  // index.html nommé) : ce qu'elle charge, résolu depuis cette adresse, reste dans les dossiers exacts autorisés (adresses complètes dans index.html,
  // bibliothèques et police complète à côté du script du widget, comme ADRESSE_LIB). Témoin : avec les adresses relatives d'avant, tout serait refusé.
  const ADRESSE_LIB_DE = (script, page) => new URL('../lib/', new URL(script, page)).href;
  const autresCasses = [`${ORIGINE}${CHEMIN_MIN}`, `${ORIGINE}${CHEMIN_MIN.replace(/^\/(.)/, (_, c) => '/' + c.toUpperCase())}`, `${PUBLIE}index.html`];
  const refusesCasse = autresCasses.flatMap(pg => { const l = ADRESSE_LIB_DE(scriptPage || '', pg);
    return [...(scriptPage && permis(scriptPage, pIndex['script-src'], pg) ? [] : [`${pg} : script`]), ...parBalise.filter(c => !permis(l + c, pIndex['script-src'], pg)).map(c => `${pg} : ${c}`),
      ...parFetch.filter(c => !permis(l + c, pIndex['connect-src'], pg)).map(c => `${pg} : fetch ${c}`), ...policesPage.filter(c => !permis(c, pIndex['font-src'], pg)).map(c => `${pg} : police ${c}`)]; });
  verifier(scriptPage && scriptPage.startsWith(CODE) && policesPage.length === 8 && policesPage.every(c => c.startsWith(BIBLI + 'polices/')) && !refusesCasse.length,
    `page ouverte à une adresse d'une autre casse (${autresCasses.map(u => u.replace(ORIGINE, '')).join(', ')}) : script du widget, bibliothèques, police complète et polices de l'écran restent permis (adresses complètes)`, refusesCasse.join(', '));
  const relatifAvant = 'dist/widget_eleves_JS.js?v=x', pg0 = `${ORIGINE}${CHEMIN_MIN}`;
  verifier(!permis(relatifAvant, pIndex['script-src'], pg0) && !permis(ADRESSE_LIB_DE(relatifAvant, pg0) + parBalise[0], pIndex['script-src'], pg0) && !permis('lib/polices/Marianne-Regular.woff2', pIndex['font-src'], pg0),
    `témoin : avec les adresses relatives (alpha 0.73.10), la page ouverte à ${CHEMIN_MIN} verrait le widget, les bibliothèques et les polices refusés`);
  const INTERDITS = [[`${ORIGINE}/autre-site/piege.js`, 'script-src'], [`${ORIGINE}/piege.js`, 'script-src'], [`${PUBLIE}banc/banc.js`, 'script-src'], [`${PUBLIE}construire.js`, 'script-src'],
    [`${PUBLIE.replace(/\/$/, '')}-copie/lib/piege.js`, 'script-src'], [`${ORIGINE}/IBR/dist`, 'script-src'], [`${PUBLIE}dist/widget_eleves_JS.js`, 'connect-src'], [`${ORIGINE}/autre-site/donnees.json`, 'connect-src'],
    [`${PUBLIE}polices/x.woff2`, 'font-src'], ['https://docs.getgrist.com/autre.js', 'script-src']];
  const passent = INTERDITS.filter(([u, d]) => permis(u, pIndex[d], PUBLIE));
  verifier(!passent.length, `page publiée : refusés, ${INTERDITS.map(([u, d]) => `${u.replace(ORIGINE, '')} (${d})`).join(', ')}`, passent.map(x => x.join(' ')).join(', '));
  // la même vérification sur l'ancienne politique (alpha 0.73.10) montre ce que P125 ferme
  const ancienne = directives("default-src 'none'; script-src 'self' 'unsafe-eval' https://docs.getgrist.com/grist-plugin-api.js; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'");
  verifier(INTERDITS.filter(([u, d]) => permis(u, ancienne[d], PUBLIE)).length === 9, 'témoin : avec l’ancienne politique (\'self\'), 9 de ces 10 adresses étaient permises (toutes celles du même site)');
  // dist/index.html : essai sur le poste (serveur local, port quelconque), avec 'self'
  const LOCAL = 'http://127.0.0.1:8080/dist/index.html', scriptDist = (/<script src="(widget_eleves_JS\.js\?v=[^"]+)"><\/script>/.exec(pageDist) || [])[1];
  const policesDist = [...new Set([...pageDist.matchAll(/url\(\s*["']?(\.\.\/lib\/[^"')\s]+)/g)].map(m => m[1]))];
  verifier(['script-src', 'connect-src', 'font-src', 'style-src', 'img-src'].every(n => (pDist[n] || []).includes("'self'")) && !politiqueDe(pageDist).includes(PUBLIE), "dist/index.html : politique avec 'self' (aucune adresse publiée), utilisable à n'importe quelle adresse locale");
  const attendueDist = Object.fromEntries(Object.entries(pIndex).map(([n, v]) => [n, [...new Set(v.map(x => x === CODE || x === BIBLI ? "'self'" : x))]]));
  verifier(JSON.stringify(pDist) === JSON.stringify(attendueDist), "dist/index.html : même politique que index.html, 'self' à la place des dossiers du widget, rien de plus");
  const manquentDist = [scriptDist, ...policesDist].filter(c => !c || !fs.existsSync(path.join(RACINE, 'dist', c.replace(/\?.*/, ''))) || !permis(c, pDist[/\.js/.test(c) ? 'script-src' : 'font-src'], LOCAL));
  verifier(scriptDist && policesDist.length === 8 && !manquentDist.length && [...parBalise, ...parFetch].every(c => permis(`../lib/${c}`, pDist[parBalise.includes(c) ? 'script-src' : 'connect-src'], LOCAL)),
    `dist/index.html sur le poste (${LOCAL}) : le widget, ${policesDist.length} polices et les ${parBalise.length + parFetch.length} fichiers de lib/ existent et sont permis`, manquentDist.join(', '));
  // l'adresse vient de ADRESSE_PUBLIQUE_LIB seulement : construction d'essai (copie des sources hors du dépôt) avec une autre adresse, puis une adresse mal formée
  const essaiConstruction = adresse => { const d = fs.mkdtempSync(path.join(require('os').tmpdir(), 'ibr-p125-'));
    try {
      fs.cpSync(path.join(RACINE, 'src'), path.join(d, 'src'), { recursive: true }); ['construire.js', 'README.md', 'LISEZ-MOI.txt'].forEach(f => fs.copyFileSync(path.join(RACINE, f), path.join(d, f)));
      fs.symlinkSync(LIB, path.join(d, 'lib'), 'dir');
      const m14 = path.join(d, 'src', 'js', '14_section_14_export_pdf_jspdf_charge.js');
      fs.writeFileSync(m14, fs.readFileSync(m14, 'utf8').replace("const ADRESSE_PUBLIQUE_LIB = 'https://juliancoline.github.io/IBR/lib/';", `const ADRESSE_PUBLIQUE_LIB = '${adresse}';`));
      let code = 0, sortie = ''; try { sortie = execFileSync(process.execPath, [path.join(d, 'construire.js')], { stdio: ['ignore', 'pipe', 'pipe'] }).toString(); } catch (e) { code = e.status; sortie = String(e.stderr) + String(e.stdout); }
      const csp = fs.existsSync(path.join(d, 'index.html')) ? politiqueDe(fs.readFileSync(path.join(d, 'index.html'), 'utf8')) : '';
      return { code, sortie, csp };
    } finally { fs.rmSync(d, { recursive: true, force: true }); } };
  const autre = essaiConstruction('https://exemple-etablissement.github.io/widget-eleves/lib/');
  verifier(autre.code === 0 && /script-src https:\/\/exemple-etablissement\.github\.io\/widget-eleves\/dist\/ https:\/\/exemple-etablissement\.github\.io\/widget-eleves\/lib\/ /.test(autre.csp) && !/juliancoline/.test(autre.csp),
    'publié à une autre adresse (ADRESSE_PUBLIQUE_LIB changée) : la politique de index.html suit, sans autre réglage', autre.sortie.slice(0, 300) + ' · ' + autre.csp);
  const malFormee = essaiConstruction('http://juliancoline.github.io/');
  verifier(malFormee.code === 1 && /ADRESSE_PUBLIQUE_LIB/.test(malFormee.sortie) && !malFormee.csp, 'ADRESSE_PUBLIQUE_LIB mal formée (http, sans « /lib/ ») : construction refusée', malFormee.sortie.slice(0, 300));

  // ===================================================================
  titre('P123 · Bibliothèque de Grist : veille de son empreinte (banc/veille_grist.js)');
  verifier((pageIndex.match(/<script src="https:\/\/docs\.getgrist\.com\/grist-plugin-api\.js"><\/script>/g) || []).length === 1 && /s\.src = 'https:\/\/docs\.getgrist\.com\/grist-plugin-api\.js'/.test(js),
    'index.html charge toujours la bibliothèque à son adresse chez Grist (choix du propriétaire : pas de copie figée), et le module 30 la redemande à la même adresse');
  let registre = null; try { registre = JSON.parse(fs.readFileSync(path.join(__dirname, 'veille_grist.json'), 'utf8')); } catch (e) { /* illisible */ }
  verifier(registre && registre.adresse === 'https://docs.getgrist.com/grist-plugin-api.js' && Array.isArray(registre.releves) && registre.releves.every(r => /^\d{4}-\d{2}-\d{2}$/.test(r.date) && /^[0-9a-f]{64}$/.test(r.sha256) && /^sha384-[A-Za-z0-9+/=]{64}$/.test(r.sha384)),
    `registre banc/veille_grist.json lisible (${registre ? registre.releves.length : '?'} empreinte(s) notée(s))`);
  { const d = fs.mkdtempSync(path.join(require('os').tmpdir(), 'ibr-p123-')), reg = path.join(d, 'registre.json'), v1 = path.join(d, 'v1.js'), v2 = path.join(d, 'v2.js');
    try {
      fs.copyFileSync(path.join(__dirname, 'veille_grist.json'), reg); fs.writeFileSync(reg, JSON.stringify({ ...JSON.parse(fs.readFileSync(reg, 'utf8')), releves: [] }));
      fs.writeFileSync(v1, '/* bibliothèque de Grist inventée pour l’essai */ window.grist = { ready() {} };\n'); fs.writeFileSync(v2, '/* bibliothèque de Grist inventée pour l’essai, changée */ window.grist = { ready() {} };\n');
      const veille = (...a) => { try { return { code: 0, sortie: execFileSync(process.execPath, [path.join(__dirname, 'veille_grist.js'), '--registre', reg, ...a], { stdio: ['ignore', 'pipe', 'pipe'] }).toString() }; } catch (e) { return { code: e.status, sortie: String(e.stdout) }; } };
      const h1 = crypto.createHash('sha256').update(fs.readFileSync(v1)).digest('hex');
      const a = veille('--fichier', v1), b = veille('--fichier', v1, '--noter', 'essai du banc'), c = veille('--fichier', v1), e = veille('--fichier', v2), f = veille('--fichier', path.join(d, 'absent.js'));
      const notes = JSON.parse(fs.readFileSync(reg, 'utf8')).releves;
      verifier(a.code === 1 && /aucune empreinte encore notée/.test(a.sortie) && a.sortie.includes(h1), 'aucune empreinte notée : empreinte affichée, code 1 (procédure de contrôle à faire)', a.sortie);
      verifier(b.code === 0 && notes.length === 1 && notes[0].sha256 === h1 && notes[0].remarque === 'essai du banc' && /^sha384-/.test(notes[0].sha384), '--noter : empreinte ajoutée au registre (sha256, sha384, taille, date, remarque)', JSON.stringify(notes));
      verifier(c.code === 0 && /même fichier/.test(c.sortie), 'même fichier : code 0, rien à faire', c.sortie);
      verifier(e.code === 1 && /FICHIER CHANGÉ/.test(e.sortie) && JSON.parse(fs.readFileSync(reg, 'utf8')).releves.length === 1, 'fichier changé : signalé (code 1), registre inchangé sans --noter', e.sortie);
      verifier(f.code === 2 && /illisible/.test(f.sortie), 'fichier illisible : rien n’est comparé (code 2)', f.sortie);
    } finally { fs.rmSync(d, { recursive: true, force: true }); } }

  // ===================================================================
  // P126, P127, P129 : deux widgets sans installation (propriétaire, tous les droits) : celui-ci (M) et l'alpha 0.73.10 publiée (MA), pour
  // vérifier que ce qui ne doit pas changer reste identique à la lettre. Journal d'essai posé en mémoire (noms inventés).
  const widgetSimple = async code => { const E = creer({ js: code, html }); await E.demarrer(); await sleep(700); const I = s => E.w.__W.evalInterne(s);
    I(`Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async t => { window.__copie = t; } } })`); return { E, I }; };
  const M = await widgetSimple(js), MA = ancienJs ? await widgetSimple(ancienJs) : null;
  const JOURNAL_ESSAI = [
    { id: 9001, Dossier: '900001', Eleve: 'ESSAINOM Prénomessai', Classe: '2nde B', Champ: 'Régime', Colonne: 'regime', Ancienne_valeur: 'Externe', Nouvelle_valeur: 'Interne', Origine: 'Fiche élève', Date_effet: '', Saisi_le: '2026-12-01T10:00:00.000Z', Date_heure: 1764583200, Auteur: 'secretariat@exemple.fr' },
    { id: 9002, Dossier: '900002', Eleve: 'AUTRENOM Secondprénom', Classe: '1re STAV', Champ: 'Adresse du responsable 1', Colonne: 'adresse', Ancienne_valeur: '3 rue Imaginaire', Nouvelle_valeur: '5 allée Inventée', Origine: 'Fiche élève', Date_effet: '', Saisi_le: '2026-12-01T10:05:00.000Z', Date_heure: 1764583500, Auteur: 'secretariat@exemple.fr' }];
  const SENSIBLES = ['ESSAINOM', 'Prénomessai', 'AUTRENOM', 'Secondprénom', 'Régime', 'Externe', 'Interne', 'Adresse du responsable', 'Imaginaire', 'Inventée'];
  const saisirChamp = (W, sel, v, type = 'input') => { const el = W.E.d.querySelector(sel); if (!el) return false; el.value = v; el.dispatchEvent(new W.E.w.Event(type, { bubbles: true })); return true; };
  // fenêtre « Signaler le changement » ouverte sur les lignes ids ; destinataire saisi ; adresse du webmail saisie si url est donnée
  const signalement = async (W, ids, url) => {
    if (W.E.S.page !== 'modifs') { W.E.ouvrir('modifs'); await sleep(900); }
    W.I(`S.journal = ${JSON.stringify(JOURNAL_ESSAI)}; S.mSel = new Set(); S.mMail = ${JSON.stringify(ids)}; S.mBrouillon = null; vueModifs()`); await sleep(150);
    saisirChamp(W, '[data-mail="a"]', 'agent@exemple.fr'); if (url !== undefined) saisirChamp(W, '#mail-url', url); await sleep(50);
    const d = W.E.d, a = s => d.querySelector(s);
    return { bnum: a('#mail-bnum') && a('#mail-bnum').getAttribute('href'), bnumOff: a('#mail-bnum') && a('#mail-bnum').getAttribute('aria-disabled') === 'true', accueil: a('#mail-bnum-accueil') && a('#mail-bnum-accueil').getAttribute('href'),
      mailto: a('#mail-mailto') && a('#mail-mailto').getAttribute('href'), hote: W.E.T('#mail-hote'), court: W.E.T('#mail-court'), corps: a('[data-mail="corps"]') && a('[data-mail="corps"]').value, sujet: a('[data-mail="sujet"]') && a('[data-mail="sujet"]').value };
  };
  const decode = h => { try { return decodeURIComponent(h || ''); } catch (e) { return h || ''; } };
  const valeurParam = (W, cle) => { const t = W.E.db.Parametres_generaux; const i = t ? t.Cle.indexOf(cle) : -1; return i < 0 ? null : t.Valeur[i]; };
  const fermerSignalement = async W => { if (W.E.d.querySelector('#mail-fermer')) { W.E.d.querySelector('#mail-fermer').click(); await sleep(100); } };

  // ===================================================================
  titre('P127 · Signalement : contenu court dans le lien du webmail (réglage de départ)');
  const s1 = await signalement(M, [9001]), s1a = MA ? await signalement(MA, [9001]) : null;
  const h1 = decode(s1.bnum);
  verifier(!!s1.bnum && SENSIBLES.every(x => !h1.includes(x) && !(s1.bnum || '').includes(encodeURIComponent(x))), 'mode court : l’adresse ouverte dans le webmail ne contient ni le nom, ni le prénom, ni le champ, ni les valeurs du changement', h1.slice(0, 400));
  verifier(/&_subject=(?:\[[^\]]*\] )?Changement dans le dossier d’un élève de 2nde B&/.test(h1) && h1.includes('Changement dans le dossier d’un élève de 2nde B : voir le journal des modifications du widget') && h1.includes('&_to=agent@exemple.fr'),
    'mode court : objet et message courts (« Changement dans le dossier d’un élève de 2nde B : voir le journal des modifications du widget »), destinataire gardé', h1.slice(0, 400));
  verifier(s1a && s1.corps === s1a.corps && s1.sujet === s1a.sujet && /ESSAINOM Prénomessai/.test(s1.corps) && /Régime : Externe → Interne/.test(s1.corps), 'le message complet (objet et texte) reste affiché dans la fenêtre, le même qu’avant', s1.corps);
  verifier(/ne contient qu’un message court/.test(s1.court) && /Copier le message complet/.test(s1.court), 'la fenêtre dit ce que contient le lien, avec un bouton « Copier le message complet »', s1.court);
  M.I('window.__copie = null'); M.E.d.querySelector('#mail-court [data-copier="corps"]').click(); await sleep(100);
  verifier(M.I('window.__copie') === s1.corps, 'le bouton copie le message complet', String(M.I('window.__copie')).slice(0, 200));
  verifier(s1a && s1.mailto === s1a.mailto && s1.hote === s1a.hote, '« Ouvrir avec ma messagerie » (mailto) et l’hôte affiché : identiques à avant (la messagerie de l’ordinateur garde le message complet)');
  const s2 = await signalement(M, [9001, 9002]), h2 = decode(s2.bnum);
  verifier(/&_subject=(?:\[[^\]]*\] )?Changement dans le dossier de 2 élèves \((?:2nde B, 1re STAV|1re STAV, 2nde B)\)&/.test(h2) && SENSIBLES.every(x => !h2.includes(x)), 'deux élèves : « Changement dans le dossier de 2 élèves (1re STAV, 2nde B) », toujours sans nom ni détail', h2.slice(0, 300));
  // mode complet : l'adresse d'avant, à la lettre
  await fermerSignalement(M); M.E.d.querySelector('#mail-reglages').open = true;
  verifier(!!M.E.d.querySelector('#mail-lien') && M.E.d.querySelector('#mail-lien').value === 'court', 'réglage « Contenu mis dans le lien du webmail » dans le bloc « Réglages de la messagerie », « court » au départ');
  // enregistrer les réglages sans rien changer : la même écriture qu'avant (« court » n'est pas écrit)
  if (MA) { await fermerSignalement(MA); }
  const enregistrerReglages = async W => { W.E.d.querySelector('#mail-reglages-enregistrer').click(); await sleep(900); return valeurParam(W, 'messagerie'); };
  const v0 = await enregistrerReglages(M), v0a = MA ? await enregistrerReglages(MA) : null;
  verifier(v0 && v0 === v0a && !/"lien"/.test(v0), 'réglages enregistrés sans changement : même valeur écrite qu’avant (« court », le départ, n’est pas écrit)', `${v0} / ${v0a}`);
  saisirChamp(M, '#mail-lien', 'complet', 'change'); const v1 = await enregistrerReglages(M);
  verifier(JSON.parse(v1 || '{}').lien === 'complet' && M.I('lienSignalementComplet()') === true, 'mode « complet » enregistré dans le réglage « messagerie » (clé existante, aucune table ni colonne ajoutée)', v1);
  const s3 = await signalement(M, [9001]), s3a = MA ? await signalement(MA, [9001]) : null;
  verifier(s3a && s3.bnum === s3a.bnum && s3.accueil === s3a.accueil && s3.mailto === s3a.mailto && !s3.court, 'mode complet : adresse du webmail identique à celle de l’alpha 0.73.10, à la lettre (objet et message entiers)', `${decode(s3.bnum).slice(0, 200)} / ${decode(s3a && s3a.bnum).slice(0, 200)}`);
  const s4 = await signalement(M, [9001, 9002]), s4a = MA ? await signalement(MA, [9001, 9002]) : null;
  verifier(s4a && s4.bnum === s4a.bnum, 'mode complet, deux élèves : identique à avant');
  await fermerSignalement(M); M.E.d.querySelector('#mail-reglages').open = true; saisirChamp(M, '#mail-lien', 'court', 'change'); const v2 = await enregistrerReglages(M);
  verifier(!/"lien"/.test(v2 || '') && M.I('lienSignalementComplet()') === false, 'retour à « court » : la clé « lien » est retirée du réglage', v2);
  M.I('S.messagerie.webmail = false; vueModifs()'); const s5 = await signalement(M, [9001]); M.I('delete S.messagerie.webmail');
  verifier(!s5.court && /ESSAINOM/.test(decode(s5.mailto)), 'sans webmail (« Pas de webmail ») : seule la messagerie de l’ordinateur, message complet, comme avant');

  // ===================================================================
  titre('P126 · Webmails autorisés : liste vide (départ) = comportement d’avant');
  await fermerSignalement(M); if (MA) await fermerSignalement(MA);
  verifier(JSON.stringify(M.I('JSON.stringify(S.webmailHotes)')) === JSON.stringify('[]') && valeurParam(M, 'webmail_hotes') === null, 'au départ : aucune liste (aucune ligne « webmail_hotes » écrite)');
  verifier(['https://autre.exemple.fr/bureau/', 'https://webmail.exemple.fr.pirate.com/', 'javascript:alert(1)', ''].every(u => M.I(`webmailAutorise(${JSON.stringify(u)})`) === true && (!MA || M.I(`hoteBnum(${JSON.stringify(u)})`) === MA.I(`hoteBnum(${JSON.stringify(u)})`))),
    'liste vide : toute adresse https valide s’ouvre, et l’hôte affiché est le même qu’avant (adresse refusée comprise)');
  M.E.ouvrir('modifs'); await sleep(300);
  verifier(/la liste des webmails autorisés est vide/.test(M.E.T('#mail-hotes-conseil')) && M.E.T('#mail-hotes-conseil').includes(new URL(M.I('MESSAGERIE_DEFAUT.url')).host), 'liste vide : conseil visible pour l’administration, avec l’hôte du webmail réglé', M.E.T('#mail-hotes-conseil'));
  const s6 = await signalement(M, [9001], 'https://autre.exemple.fr/bureau/'), s6a = MA ? await signalement(MA, [9001], 'https://autre.exemple.fr/bureau/') : null;
  verifier(s6.bnum && s6.bnum.startsWith('https://autre.exemple.fr/bureau/?_task=mail') && !s6.bnumOff && s6a && s6.accueil === s6a.accueil && s6.hote === s6a.hote, 'liste vide, autre webmail saisi : il s’ouvre, comme avant', s6.hote);
  // publipostage, liste vide : liens identiques à ceux de l'alpha 0.73.10
  const courriels = async W => { W.E.ouvrir('publipostage'); await sleep(1500); const b = W.E.d.querySelector('#pp-mails'); if (b) { b.click(); await sleep(1500); }
    return { ind: [...W.E.d.querySelectorAll('[data-ppm-ind]')].map(a => [a.getAttribute('href'), a.getAttribute('aria-disabled')]), hote: W.E.T('#ppm-hote') }; };
  const p1 = await courriels(M), p1a = MA ? await courriels(MA) : null;
  verifier(p1.ind.length > 10 && p1a && JSON.stringify(p1) === JSON.stringify(p1a), `publipostage (courriels aux familles), liste vide : ${p1.ind.length} liens et hôte affiché identiques à l’alpha 0.73.10 (message du publipostage inchangé : c’est le courrier destiné à la famille)`);

  // ===================================================================
  titre('P126 · Webmails autorisés : liste remplie, comparaison exacte des hôtes');
  const N_ = h => M.I(`hoteWebmailNormal(${JSON.stringify(h)})`);
  verifier(N_('Webmail.Exemple.FR.') === 'webmail.exemple.fr' && N_(' https://webmail.exemple.fr/bureau/ ') === 'webmail.exemple.fr' && N_('webmail.exemple.fr:443') === 'webmail.exemple.fr' && N_('webmail.exemple.fr:8443') === 'webmail.exemple.fr:8443',
    'mise en forme d’un hôte : minuscules, point final retiré, adresse collée ramenée à son hôte, port 443 retiré, autre port gardé');
  verifier(['pas un hôte', 'x@webmail.exemple.fr', 'webmail', '*.exemple.fr', 'http://webmail.exemple.fr/', 'https://moi:secret@webmail.exemple.fr/', 'webmail.exemple.fr/bureau', ''].every(h => N_(h) === ''), 'refusés : espace, identifiant, nom sans domaine, joker, http, mot de passe, chemin, vide');
  // la liste est écrite par l'administration (bloc « Réglages de la messagerie ») : une entrée invalide refuse tout l'enregistrement
  const enregistrerHotes = async (W, texte) => { W.E.ouvrir('modifs'); await sleep(300); W.E.d.querySelector('#mail-reglages').open = true; saisirChamp(W, '#mail-hotes', texte); W.E.d.querySelector('#mail-hotes-enregistrer').click(); await sleep(900); };
  await enregistrerHotes(M, 'webmail.exemple.fr\npas un hôte');
  verifier(valeurParam(M, 'webmail_hotes') === null && /n’est pas un nom d’hôte/.test(M.E.erreurAffichee()), 'entrée invalide (« pas un hôte ») : rien n’est écrit, message clair', M.E.erreurAffichee());
  await enregistrerHotes(M, 'Webmail.Exemple.FR.\nhttps://autre.exemple.fr/bureau/');
  verifier(valeurParam(M, 'webmail_hotes') === '["webmail.exemple.fr","autre.exemple.fr"]' && M.I('S.webmailHotes.join(",")') === 'webmail.exemple.fr,autre.exemple.fr' && M.I('TABLE_PARAM.webmail_hotes') === 'Parametres_generaux',
    'liste enregistrée sous la clé « webmail_hotes » de Parametres_generaux (aucune table ni colonne ajoutée), hôtes mis en forme', valeurParam(M, 'webmail_hotes'));
  verifier(/n’est pas dans la liste : il ne s’ouvrira plus/.test(M.E.erreurAffichee()) && !M.E.d.querySelector('#mail-hotes-conseil'), 'le webmail réglé (adresse de départ) n’est pas dans la liste : l’administration est prévenue ; plus de conseil « liste vide »', M.E.erreurAffichee());
  const A_ = u => M.I(`webmailAutorise(${JSON.stringify(u)})`);
  verifier(A_('https://webmail.exemple.fr/bureau/') && A_('https://WEBMAIL.Exemple.fr/') && A_('https://webmail.exemple.fr:443/x/') && A_('https://autre.exemple.fr/'), 'hôte de la liste accepté (majuscules et port 443 compris)');
  verifier(!A_('https://webmail.exemple.fr.pirate.com/') && !A_('https://pirate.com/webmail.exemple.fr/') && !A_('https://xwebmail.exemple.fr/') && !A_('https://mail.webmail.exemple.fr/') && !A_('https://webmail.exemple.fr:8443/') && !A_('https://webmail.exemple/') && !A_(M.I('MESSAGERIE_DEFAUT.url')),
    'refusés (aucun « contient ») : « webmail.exemple.fr.pirate.com », hôte dans le chemin, préfixe, sous-domaine, autre port, autre domaine, adresse de départ hors liste');
  verifier(!A_('javascript:alert(1)') && !A_('https://webmail.exemple.fr./'), 'adresse refusée par le contrôle https (remplacée par celle de départ) : refusée aussi par la liste');
  // fenêtre « Signaler »
  const s7 = await signalement(M, [9001]);
  verifier(s7.bnumOff && s7.bnum === null && M.E.d.querySelector('#mail-bnum-accueil').getAttribute('href') === null && /absent de la liste des webmails autorisés, ouverture refusée/.test(s7.hote) && /^mailto:/.test(s7.mailto || ''),
    'Signaler, webmail hors liste : boutons du webmail désactivés (sans adresse), refus affiché, messagerie de l’ordinateur toujours possible', s7.hote);
  const clicSouris = (W, el) => el.dispatchEvent(new W.E.w.MouseEvent('click', { bubbles: true, cancelable: true }));   // le banc simule a.click() des liens target=_blank
  M.I("erreur('')"); clicSouris(M, M.E.d.querySelector('#mail-bnum')); await sleep(50);
  verifier(/n’est pas dans la liste des webmails autorisés par le propriétaire du document \(webmail\.exemple\.fr, autre\.exemple\.fr\)/.test(M.E.erreurAffichee()), 'clic sur le bouton désactivé : message clair (hôte refusé, liste autorisée)', M.E.erreurAffichee());
  saisirChamp(M, '#mail-url', 'https://WebMail.exemple.fr/bureau/'); await sleep(50);
  const b8 = M.E.d.querySelector('#mail-bnum');
  verifier(b8.getAttribute('aria-disabled') === null && (b8.getAttribute('href') || '').startsWith('https://webmail.exemple.fr/bureau/?_task=mail') && !/refusée/.test(M.E.T('#mail-hote')), 'Signaler, adresse d’un hôte de la liste : le bouton s’ouvre de nouveau', b8.getAttribute('href'));
  saisirChamp(M, '#mail-url', 'https://webmail.exemple.fr.pirate.com/bureau/'); await sleep(50);
  verifier(M.E.d.querySelector('#mail-bnum').getAttribute('aria-disabled') === 'true' && M.E.d.querySelector('#mail-bnum').getAttribute('href') === null, 'Signaler, « webmail.exemple.fr.pirate.com » : refusé');
  // « Mémoriser » avec une adresse hors liste : elle n'est pas enregistrée
  const avantMsg = valeurParam(M, 'messagerie'); M.E.d.querySelector('#mail-defaut').checked = true; M.E.d.querySelector('#mail-marquer').click(); await sleep(900);
  verifier(JSON.parse(valeurParam(M, 'messagerie') || '{}').url === JSON.parse(avantMsg || '{}').url, '« Mémoriser » une adresse hors liste : l’adresse enregistrée ne change pas');
  // réglages : une nouvelle adresse hors liste est refusée, une adresse de la liste acceptée
  M.E.ouvrir('modifs'); await sleep(300); M.E.d.querySelector('#mail-reglages').open = true; const avantReg = valeurParam(M, 'messagerie');
  saisirChamp(M, '#mail-reglages-url', 'https://pirate.exemple.org/'); M.E.d.querySelector('#mail-reglages-enregistrer').click(); await sleep(400);
  verifier(valeurParam(M, 'messagerie') === avantReg && /Adresse du webmail : Le webmail pirate\.exemple\.org n’est pas dans la liste/.test(M.E.erreurAffichee()), 'réglages : nouvelle adresse hors liste refusée, rien n’est écrit', M.E.erreurAffichee());
  saisirChamp(M, '#mail-reglages-url', 'https://webmail.exemple.fr/bureau/'); await enregistrerReglages(M);
  verifier(JSON.parse(valeurParam(M, 'messagerie') || '{}').url === 'https://webmail.exemple.fr/bureau/', 'réglages : adresse d’un hôte de la liste enregistrée');
  // publipostage
  M.I("S.ppUrl = 'https://autre-webmail.exemple.org/'"); const p2 = await courriels(M);
  verifier(p2.ind.length === p1.ind.length && p2.ind.every(([h, off]) => h === null && off === 'true') && /ouverture refusée/.test(p2.hote), `publipostage, webmail hors liste : les ${p2.ind.length} boutons « Ouvrir » désactivés, refus affiché`, p2.hote);
  const lien0 = M.E.d.querySelector('[data-ppm-ind]'); M.I("erreur('')"); clicSouris(M, lien0); await sleep(50);
  verifier(/n’est pas dans la liste des webmails autorisés/.test(M.E.erreurAffichee()) && !lien0.parentElement.querySelector('.statut-pastille'), 'publipostage : clic sur un bouton désactivé : message clair, courriel non noté « ouvert »', M.E.erreurAffichee());
  saisirChamp(M, '#ppm-url', 'https://webmail.exemple.fr/bureau/'); await sleep(100);
  const p3 = [...M.E.d.querySelectorAll('[data-ppm-ind]')].map(a => a.getAttribute('href'));
  verifier(p3.every(h => (h || '').startsWith('https://webmail.exemple.fr/bureau/?_task=mail')), 'publipostage, hôte de la liste : liens rétablis');
  saisirChamp(M, '#ppm-url', 'https://webmail.exemple.fr.pirate.com/'); await sleep(50); saisirChamp(M, '#ppm-outil', 'mailto', 'change'); await sleep(100);
  verifier([...M.E.d.querySelectorAll('[data-ppm-ind]')].every(a => /^mailto:/.test(a.getAttribute('href') || '') && a.getAttribute('aria-disabled') === null), 'publipostage, « Ma messagerie » : toujours possible quelle que soit la liste');
  M.I("S.ppMail = null; S.ppUrl = null; S.ppOutil = null");
  // réglage illisible : rien ne s'ouvre (jamais « tout est permis » par erreur)
  verifier(M.I(`webmailAutorise('https://webmail.exemple.fr/', listeHotesWebmail('{pas du JSON'))`) === false && M.I(`webmailAutorise('https://webmail.exemple.fr/', listeHotesWebmail('["webmail.exemple.fr", "pas un hôte"]'))`) === true
    && M.I(`webmailAutorise('https://webmail.exemple.fr/', listeHotesWebmail('[]'))`) === true, 'liste illisible : aucun webmail ne s’ouvre ; entrée illisible : gardée telle quelle, sans ouvrir d’autre hôte ; liste vide : tout est permis');

  // relecture (alpha 0.73.11) : lecture des réglages échouée ou en cours : la liste remplie reste en vigueur ; sans liste connue, rien ne s'ouvre
  const listeAvant = M.I('S.webmailHotes.join(",")'), urlAvant = M.I('S.messagerie.url');
  M.I("window.__ft = grist.docApi.fetchTable; grist.docApi.fetchTable = async t => { if (t === 'Parametres_generaux') throw new Error('Lecture impossible (essai)'); return window.__ft(t); }");
  await M.I('chargerMessagerie()');
  verifier(M.I('S.webmailHotes.join(",")') === listeAvant && listeAvant.includes('webmail.exemple.fr') && !A_('https://pirate.exemple.org/') && A_('https://webmail.exemple.fr/'),
    'lecture de Parametres_generaux échouée, liste remplie avant : la liste précédente reste en vigueur (un hôte hors liste reste refusé)', M.I('S.webmailHotes.join(",")'));
  M.I("S.webmailHotes = []"); await M.I('chargerMessagerie()');
  verifier(M.I('S.webmailHotes.join(",")') === '(liste non lue)' && !A_('https://pirate.exemple.org/') && !A_('https://webmail.exemple.fr/') && !A_(M.I('MESSAGERIE_DEFAUT.url')),
    'lecture échouée sans liste connue : aucun webmail ne s’ouvre (jamais « tout est permis » par erreur de lecture)', M.I('S.webmailHotes.join(",")'));
  M.I("grist.docApi.fetchTable = async t => { if (t === 'Parametres_generaux') await new Promise(ok => setTimeout(ok, 60)); return window.__ft(t); }");
  await M.I('chargerMessagerie()');
  verifier(M.I('S.webmailHotes.join(",")') === listeAvant, 'lecture réussie de nouveau : la liste enregistrée revient', M.I('S.webmailHotes.join(",")'));
  M.I('window.__relecture = chargerMessagerie()'); await sleep(20);
  const pendant = { liste: M.I('S.webmailHotes.join(",")'), pirate: A_('https://pirate.exemple.org/'), url: M.I('S.messagerie.url') };
  await M.I('window.__relecture'); M.I('grist.docApi.fetchTable = window.__ft');
  verifier(pendant.liste === listeAvant && !pendant.pirate && pendant.url === urlAvant && M.I('S.webmailHotes.join(",")') === listeAvant && M.I('S.messagerie.url') === urlAvant,
    'pendant une relecture des réglages : la liste et le webmail précédents restent en vigueur (plus de moment où tout hôte passe)', JSON.stringify(pendant));

  // journal en modification sans l'administration : la liste se voit, ne se change pas
  // alpha 0.73.13 (décision P126 du 8 décembre 2026) : seul le propriétaire du document change la liste ; le compte qui n'a pas l'administration
  // est donc ici un compte non propriétaire (S.proprioDocument = false), et la phrase dit « propriétaire » (même vérification, autre condition)
  M.E.ouvrir('modifs'); await sleep(300); M.I("window.__droits = S.droits; window.__proprioDoc = S.proprioDocument; S.proprioDocument = false; S.droits = { ...(S.droits || {}), Administration: 'Lecture' }; vueModifs()"); await sleep(100);
  verifier(M.E.d.querySelector('#mail-hotes').readOnly && !M.E.d.querySelector('#mail-hotes-enregistrer') && /Seul le propriétaire du document peut changer cette liste/.test(M.E.T('#mail-reglages')) && !!M.E.d.querySelector('#mail-reglages-enregistrer'),
    'journal sans administration (non propriétaire) : liste affichée en lecture seule, sans bouton ; les autres réglages de la messagerie restent modifiables');
  M.I('S.droits = window.__droits; S.proprioDocument = window.__proprioDoc; vueModifs()');

  // ===================================================================
  titre('P126 · Qui écrit la liste ? (règles Grist existantes, simulées)');
  const r126 = M.I('JSON.stringify(REGLES.filter(b => b.tables.includes(T_PGEN)))');
  // alpha 0.73.13 (décision P126 du 8 décembre 2026) : une ligne de plus réserve « webmail_hotes » au propriétaire ; les lignes d'avant sont gardées
  verifier(/rec\.Cle == \\"messagerie\\" and user\.Acces\.Journal != \\"Modification\\"/.test(r126) && /rec\.Cle not in \[\\"effectifs_historiques\\", \\"effectifs_octobre_classes\\", \\"messagerie\\"\] and user\.Acces\.Administration != \\"Modification\\"/.test(r126)
    && /rec\.Cle == \\"webmail_hotes\\" and user\.Access != OWNER/.test(r126),
    'règles de Parametres_generaux : « messagerie » avec le journal, toute autre clé avec l’administration (inchangées), et « webmail_hotes » au seul propriétaire (ligne ajoutée en alpha 0.73.13)');
  M.E.db.Utilisateurs = { id: [1, 2], Email: ['journal@educagri.fr', 'admin@educagri.fr'], Journal: ['Modification', 'Modification'], Administration: ['Lecture', 'Modification'] };
  const ecrire = async (cle, v) => M.I(`paramEcrire(${JSON.stringify(cle)}, ${JSON.stringify(v)}, null).then(() => 'écrit', e => 'refusé : ' + e.message)`);
  M.E.changerUtilisateur({ email: 'journal@educagri.fr', nom: 'journal', acces: 'editors' }); M.E.activerACL();
  const hotesAvant = valeurParam(M, 'webmail_hotes');
  const jHotes = await ecrire('webmail_hotes', '["pirate.exemple.org"]'), jMsg = await ecrire('messagerie', valeurParam(M, 'messagerie'));
  M.E.changerUtilisateur({ email: 'admin@educagri.fr', nom: 'admin', acces: 'editors' });
  const aHotes = await ecrire('webmail_hotes', '["webmail.exemple.fr"]'), aMsg = await ecrire('messagerie', valeurParam(M, 'messagerie')), hotesApresAdmin = valeurParam(M, 'webmail_hotes');
  M.E.changerUtilisateur({ email: 'proprietaire@educagri.fr', nom: 'proprietaire', acces: 'owners' });
  const pHotes = await ecrire('webmail_hotes', '["webmail.exemple.fr"]');
  M.E.desactiverACL(); delete M.E.db.Utilisateurs;
  verifier(/^refusé/.test(jHotes) && jMsg === 'écrit' && hotesApresAdmin === hotesAvant, 'journal seul en modification : peut écrire le réglage « messagerie », mais pas la liste des webmails autorisés (refus de Grist)', `${jHotes} · ${jMsg}`);
  // alpha 0.73.13 (décision P126 du 8 décembre 2026) : la limite notée en alpha 0.73.11 est levée : l'Administrateur non propriétaire est refusé
  verifier(/^refusé/.test(aHotes) && aMsg === 'écrit' && pHotes === 'écrit' && valeurParam(M, 'webmail_hotes') === '["webmail.exemple.fr"]',
    'journal et administration en modification, non propriétaire (profil Administrateur) : écrit « messagerie », la liste est refusée ; le propriétaire l’écrit', `${aHotes} · ${aMsg} · ${pHotes}`);

  // ===================================================================
  titre('P129 · CSV : téléphones français écrits sans « + »');
  const csv = l => M.I(`texteCSV(['Tél.'], ${JSON.stringify(l.map(v => [v]))})`).split('\r\n').slice(1);
  const nationaux = csv(['+33 6 12 34 56 78', '+33612345678', '+33 (0)6 12 34 56 78', '+33 1 23 45 67 89', '+33.6.12.34.56.78', ' +33 7 00 11 22 33 ', '+33 6 12 34 56 78']);
  verifier(JSON.stringify(nationaux) === JSON.stringify(['"06 12 34 56 78"', '"0612345678"', '"06 12 34 56 78"', '"01 23 45 67 89"', '"06.12.34.56.78"', '"07 00 11 22 33"', '"06 12 34 56 78"']),
    'numéro français « +33 6 12 34 56 78 », « +33612345678 », « +33 (0)6 12 34 56 78 »… : forme nationale, même découpage, sans apostrophe', JSON.stringify(nationaux));
  const gardes = csv(['+44 20 7946 0958', '+33 12', '+33 6 12 34 56 7', '+33 6 12 34 56 789', '+33 06 12 34 56 78', '+33 6 12 34 56 78 poste 2', '=1+2', '-5', '@x', '+262 692 12 34 56']);
  verifier(JSON.stringify(gardes) === JSON.stringify([`"'+44 20 7946 0958"`, `"'+33 12"`, `"'+33 6 12 34 56 7"`, `"'+33 6 12 34 56 789"`, `"'+33 06 12 34 56 78"`, `"'+33 6 12 34 56 78 poste 2"`, `"'=1+2"`, '"-5"', `"'@x"`, `"'+262 692 12 34 56"`]),
    'gardent l’apostrophe : numéro étranger « +44 … », « +33 12 » et autres numéros incomplets ou trop longs, texte après le numéro, « =1+2 », « @x », « +262 … » ; « -5 » reste un nombre (règle d’avant)', JSON.stringify(gardes));
  verifier(M.I(`celluleCSV('+33 6 12 34 56 78')`) === `"'+33 6 12 34 56 78"` && M.I(`celluleCSV('=1+2')`) === `"'=1+2"`, 'celluleCSV n’est pas assouplie : la conversion est faite avant elle, dans texteCSV, sur une valeur qui est entièrement un numéro français');
  verifier(JSON.stringify(csv(['06 12 34 56 78', 'Dupont', 12, null])) === JSON.stringify(['"06 12 34 56 78"', '"Dupont"', '"12"', '""']) && (!MA || ['06 12 34 56 78', 'Dupont', '=1+2', '-12,50', '+44 20 7946 0958'].every(v => M.I(`texteCSV(['A'], [[${JSON.stringify(v)}]])`) === MA.I(`texteCSV(['A'], [[${JSON.stringify(v)}]])`))),
    'toute autre valeur : même cellule qu’avant (alpha 0.73.10)');
  // un vrai export : journal des modifications avec un téléphone français et un étranger
  M.E.ouvrir('modifs'); await sleep(300);
  M.I(`S.journal = ${JSON.stringify([{ ...JOURNAL_ESSAI[0], Champ: 'Téléphone', Ancienne_valeur: '+33 6 12 34 56 78', Nouvelle_valeur: '+44 20 7946 0958' }])}; vueModifs()`); await sleep(100);
  const nF = M.E.fichiers.length; M.E.d.querySelector('#m-csv').click(); await sleep(200);
  const fCsv = M.E.fichiers.slice(nF).find(f => f.type === 'csv'), tCsv = fCsv ? await new Promise(res => { const r = new M.E.w.FileReader(); r.onload = () => res(Buffer.from(r.result).toString('utf8')); r.readAsArrayBuffer(fCsv.blob); }) : '';
  verifier(/;"06 12 34 56 78";"'\+44 20 7946 0958";/.test(tCsv), 'export CSV du journal : « 06 12 34 56 78 » sans apostrophe, « \'+44 20 7946 0958 » avec', tCsv.split('\r\n')[1]);

  // ===================================================================
  titre('P120 · Lettre d’exemple des modèles : élève fictif et réglages affichés jamais en place pendant le chargement de la police (alpha 0.73.11)');
  const X = await widget(js);
  const rX = await X.I(`(async () => {
    const param = S.disc && S.disc.param, garde = param && param.signataireNom, avant = S.modeles.get('convocation'), n = S.eleves.length;
    if (param) param.signataireNom = 'Наталья ИВАНОВА';
    const d = { ...((avant && avant.d) || {}), __essai: 1 }, promesse = lettreExemple('convocation', d, false), pendant = [];
    for (let i = 0; i < 40 && !_policePDF.prete; i++) { await new Promise(ok => setTimeout(ok, 5));
      pendant.push(S.eleves.some(e => e.id === -9999) || !!((S.modeles.get('convocation') || {}).d || {}).__essai); }
    const r = await promesse; if (param) param.signataireNom = garde;
    return { param: !!param, pendant, prete: _policePDF.prete, n: S.eleves.length === n, modele: S.modeles.get('convocation') === avant, pages: r && r.pages,
      b64: r ? btoa(Array.from(new Uint8Array(r.buffer), c => String.fromCharCode(c)).join('')) : '' }; })()`);
  verifier(rX.param && rX.pendant.length > 0 && !rX.pendant.some(Boolean), 'pendant le chargement de la police complète, ni l’élève fictif « EXEMPLE Camille » ni les réglages non enregistrés ne sont en place', JSON.stringify({ param: rX.param, pendant: rX.pendant }));
  verifier(rX.prete && rX.n && rX.modele && rX.pages >= 1, 'après : police chargée, S.eleves et S.modeles rétablis, lettre d’exemple produite', JSON.stringify({ prete: rX.prete, n: rX.n, modele: rX.modele, pages: rX.pages }));
  const tX = rX.b64 ? await texteDuPDF(Buffer.from(rX.b64, 'base64')) : '';
  verifier(/EXEMPLE/.test(tX) && /Наталья ИВАНОВА/.test(tX), 'la lettre d’exemple contient l’élève fictif et le signataire écrit en entier (police complète)', tX.slice(0, 300));

  // ===================================================================
  titre('P121, P124, P128 : rien dans le code');
  verifier(/chargerLib\('xlsx\/0\.18\.5\/xlsx\.full\.min\.js'\)/.test(js) && !fs.existsSync(path.join(LIB, 'xlsx', '0.20.3')), 'P121 : SheetJS reste en 0.18.5 (cdn.sheetjs.com injoignable depuis le poste de travail), aucun dossier 0.20.3 ajouté');
  const docCode = fs.readFileSync(path.join(RACINE, 'docs', 'DOCUMENTATION_CODE.md'), 'utf8');
  verifier(/frame-ancestors/.test(docCode) && /P124/.test(docCode) && /P128/.test(lisezmoi) && /verifier_lib\.js/.test(lisezmoi.slice(lisezmoi.indexOf('P128'))), 'P124 (en-tête HTTP si le widget quitte GitHub Pages) et P128 (ménage futur de lib/, adaptation de banc/verifier_lib.js) documentés');

  const erreurs = [N, R, A, M, MA, X].filter(Boolean).flatMap(x => x.E.erreurs).filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
  verifier(!erreurs.length, 'aucune exception', erreurs.map(x => x.msg).join(' | '));
  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
