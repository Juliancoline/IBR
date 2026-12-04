// Banc des propositions du couloir B (docs/PROPOSITIONS.md) : intendance (P6, P10, P39, P40, P41), conseil de discipline (P7, P16, P17, P45),
// modèles et publipostage (P24, P34, P49), vie scolaire (P28, P29), examens et infirmerie (P37, P38, P42), PDF (P46), notes (P34).
// Aucune donnée réelle : les noms d'essai sont inventés ici.
const { creer, sleep } = require('./banc.js');
const { js, html } = require('./fichiers.js');
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 600) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const lireBlob = (E, b) => new Promise((res, rej) => { const r = new E.w.FileReader(); r.onload = () => res(Buffer.from(r.result).toString('utf8')); r.onerror = rej; r.readAsArrayBuffer(b); });
const D = Number(process.env.DELAI) || 600;   // attente après une écriture
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

(async () => {
  const A = creer({ js, html }); await A.demarrer(); await sleep(700);
  const I = s => A.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`));
  const clic = async (sel, t = 300) => { const b = typeof sel === 'string' ? A.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
  const saisir = (el, v, type = 'input') => { el.value = v; el.dispatchEvent(new A.w.Event(type, { bubbles: true })); };
  const ecritures = () => A.appels.applyUserActions;
  const essai = async (nom, fn) => { try { await fn(); } catch (e) { verifier(false, `${nom} : le scénario va au bout`, e && e.stack || e); } };

  // ===================================================================
  titre('P6 · Montants : une saisie illisible n’est plus un 0');
  await essai('P6', async () => {
    const M = v => I(`(() => { const x = montantSaisi(${JSON.stringify(v)}); return x === null ? 'vide' : Number.isNaN(x) ? 'illisible' : String(x); })()`);
    verifier(M('') === 'vide' && M('   ') === 'vide', 'case vide reconnue');
    verifier(M('abc') === 'illisible' && M('1 2OO') === 'illisible' && M('12abc') === 'illisible' && M('1,2,3') === 'illisible', '« abc », « 1 2OO », « 12abc », « 1,2,3 » : illisibles');
    verifier(M('1 200,50 €') === '1200.5' && M('1200.5') === '1200.5' && M('12,') === '12' && M('-3,5') === '-3.5' && M('1 200') === '1200' && M('0') === '0', 'espace, « € », virgule, point, signe : toujours acceptés');
    A.ouvrir('tarifs'); await sleep(500);
    const champ = A.d.querySelector('#vue input.num[data-k]'), avant = JSON.stringify(A.S.brouillonTarifs);
    saisir(champ, 'abc');
    verifier(champ.getAttribute('aria-invalid') === 'true' && /Écris un montant/.test(A.erreurAffichee()) && JSON.stringify(A.S.brouillonTarifs) === avant, 'Tarifs : « abc » → case en rouge, message, rien retenu', A.erreurAffichee());
    saisir(champ, '12,5');
    verifier(!champ.hasAttribute('aria-invalid') && !A.erreurAffichee() && JSON.stringify(A.S.brouillonTarifs) !== avant, 'Tarifs : « 12,5 » accepté, le rouge et le message disparaissent');
    I('S.brouillonTarifs = null; S.tarifsModifies = false');
    A.S.pVue = 'fact'; A.S.pLot = 'tous'; A.S.pPeriode = null; A.ouvrir('pension'); await sleep(900);
    await clic('#vue [data-detail]', 400);
    const aj = A.d.querySelector('#vue [data-aj$=".montant"]:not([disabled])'), n0 = ecritures();
    saisir(aj, '1 2OO'); await clic('#dp-enregistrer', D);
    verifier(ecritures() === n0 && aj.getAttribute('aria-invalid') === 'true' && /Écris un montant/.test(A.erreurAffichee()), 'Détail d’une pension : « 1 2OO » → rien n’est enregistré, case en rouge, message', A.erreurAffichee());
    // P10 : « Revenir au calcul automatique » demande un second clic
    I('erreur("")'); const n1 = ecritures(); await clic('#dp-reinit', 400);
    verifier(ecritures() === n1 && /^Confirmer : revenir au calcul automatique/.test(A.T('#dp-reinit')) && !!A.d.querySelector('#dp-reinit-non'), 'P10 : premier clic sur « Revenir au calcul automatique » = confirmation, rien n’est effacé');
    await clic('#dp-reinit-non', 300);
    // P2 : un profil qui ne modifie pas l'intendance n'a ni ce bouton, ni « Annuler l'intégration », ni « Unifier les données » (comme l'onglet Avoirs)
    I("S._droitsEssai = S.droits; S.droits = { ...(S.droits || {}), Intendance: 'Lecture' }; vuePension()"); await sleep(400);
    verifier(!!A.d.querySelector('#dp-enregistrer') && !A.d.querySelector('#dp-reinit') && !A.d.querySelector('[data-we-annuler]') && !A.d.querySelector('#p-unifier'),
      'P2 : intendance en lecture → pas de « Revenir au calcul automatique », d’« Annuler l’intégration » ni d’« Unifier les données »');
    I('S.droits = S._droitsEssai; delete S._droitsEssai; vuePension()'); await sleep(400);
    verifier(!!A.d.querySelector('#dp-reinit'), 'P2 : avec le droit de modifier l’intendance, « Revenir au calcul automatique » est là');
    await clic('#m-fermer', 300);
    // bourse annuelle (vue « estimation annuelle »)
    A.S.pPeriode = 'annuel'; I('vuePension()'); await sleep(400);
    const b = A.d.querySelector('#vue [data-bourse-an]');
    if (b) { const n2 = ecritures(); saisir(b, 'abc', 'change'); await sleep(D);
      verifier(ecritures() === n2 && b.getAttribute('aria-invalid') === 'true' && /Écris un montant/.test(A.erreurAffichee()), 'Bourse annuelle : « abc » → rien n’est enregistré (plus de bourse à 0,00 €)');
      // relecture : une saisie corrigée efface le refus précédent (la page est redessinée sans passer par aller())
      const idB = b.dataset.bourseAn, val0 = b.defaultValue; saisir(b, '12,5', 'change'); await sleep(D + 600);
      verifier(ecritures() > n2 && !A.erreurAffichee() && /Bourse annuelle enregistrée/.test(A.T('#etat')), 'Bourse annuelle : « 12,5 » enregistré, le message de refus disparaît', A.erreurAffichee());
      const b2 = A.d.querySelector(`#vue [data-bourse-an="${idB}"]`); if (b2) { saisir(b2, val0, 'change'); await sleep(D + 600); } }
    else console.log('  · pas de boursier dans le jeu d’essai : bourse annuelle non vérifiée à l’écran');
    I('erreur("")');
  });

  // ===================================================================
  titre('P39 · Pensions : « Élèves » et « Cas particuliers » hors de la rangée « Période »');
  await essai('P39', async () => {
    A.S.pPeriode = null; A.S.pLot = 'np'; A.ouvrir('pension'); await sleep(600);
    const titres = [...A.d.querySelectorAll('#vue .lots-titre')].map(t => t.textContent.trim());
    const rang = t => A.d.querySelectorAll('#vue .lots-titre')[titres.indexOf(t)].nextElementSibling;
    verifier(titres[0] === 'Période' && titres[1] === 'Élèves affichés' && !rang('Période').querySelector('[data-cas]') && rang('Élèves affichés').querySelectorAll('[data-cas]').length === 2
      && !rang('Élèves affichés').querySelector('[data-periode]'), 'une rangée « Élèves affichés » porte les deux tuiles, la rangée « Période » ne garde que les périodes', titres.join(' | '));
    await clic('#vue [data-cas="1"]', 300);
    verifier(A.S.pCas === true && A.d.querySelector('#vue [data-cas="1"]').getAttribute('aria-pressed') === 'true', 'la tuile « Cas particuliers » filtre toujours');
    await clic('#vue [data-cas="0"]', 300);
  });

  // ===================================================================
  titre('P41 · Pensions : écran, CSV et PDF sur les mêmes lignes');
  await essai('P41', async () => {
    // le jeu d'essai n'a aucun mode de paiement : quatre élèves passent « Facturé » pour former un lot
    const ids = J('trierEleves(S.eleves.filter(e => estInscrit(e) && !boursier(e))).slice(0, 4).map(e => e.id)');
    for (const id of ids) { await I(`changerMode(S.eleves.find(e => e.id === ${id}), 'F')`); await sleep(150); }
    Object.assign(A.S, { pPeriode: null, pLot: 'nf', pClasse: '', pRegime: '', pDem: '', qPension: '', pCas: false }); A.ouvrir('pension'); await sleep(600);
    verifier(/^CSV : \d+ élèves? affichés? \(filtres compris\)/.test(A.d.querySelector('#p-csv').title) && /^PDF : /.test(A.d.querySelector('#p-pdf').title), 'l’infobulle des deux boutons dit ce qui sera exporté', A.d.querySelector('#p-csv').title);
    await clic('#p-verrouiller', 300); await clic('#p-verrouiller', D + 400);
    verifier(!!A.d.querySelector('#p-deverrouiller'), 'lot « non boursiers facturés » (4 élèves) verrouillé pour l’essai', A.erreurAffichee());
    const nomLigne = tr => (tr.querySelector('td strong') || {}).textContent || '';
    const tous = [...A.d.querySelectorAll('#vue table.pension tbody tr')].map(nomLigne).filter(Boolean);
    A.S.qPension = tous[0] || ''; I('vuePension()'); await sleep(400);
    const ecran = [...A.d.querySelectorAll('#vue table.pension tbody tr')].map(nomLigne).filter(Boolean);
    verifier(ecran.length > 0 && ecran.length < tous.length, 'lot verrouillé : la recherche réduit la liste à l’écran', `${ecran.length} / ${tous.length}`);
    let n = A.fichiers.length; await clic('#p-csv', 300);
    const f = A.fichiers.slice(n).find(x => x.type === 'csv'), t = f ? await lireBlob(A, f.blob) : '', L = t.split('\r\n').slice(1).map(l => l.split(';').map(c => c.replace(/^"|"$/g, '')));
    verifier(f && /_verrouille_filtre\.csv$/.test(f.nom) && L.length === ecran.length && L.every((l, i) => l[0] === ecran[i]), 'CSV du lot verrouillé : les mêmes élèves que l’écran, et « filtre » dans le nom du fichier', f && `${f.nom} · ${L.length} ligne(s)`);
    const num = s => Number(String(s).replace(',', '.')) || 0, somme = l => Math.round((num(l[5]) + num(l[6]) + num(l[7]) + num(l[8]) + num(l[9]) - num(l[10]) - num(l[11]) - num(l[12]) + num(l[13])) * 100) / 100;
    verifier(L.length && L.every(l => Math.abs(somme(l) - num(l[14])) < 0.005), 'CSV du lot verrouillé : les colonnes s’additionnent jusqu’au total');
    verifier(/sur \d+ \(filtres appliqués\)/.test(A.d.querySelector('#p-csv').title), 'l’infobulle annonce l’export partiel', A.d.querySelector('#p-csv').title);
    n = A.fichiers.length; await clic('#p-pdf', 3500);
    const pdf = A.fichiers.slice(n).find(x => x.type === 'pdf');
    verifier(!!pdf, 'PDF du lot verrouillé filtré édité', A.erreurAffichee());
    // lot en préparation contenant des élèves déjà facturés (« Tous les élèves ») : détail et total viennent de la même source
    A.S.qPension = ''; A.S.pLot = 'tous'; I('vuePension()'); await sleep(500);
    // un élève facturé dont le calcul a changé depuis : le CSV doit donner le montant facturé, détail compris
    const fige = J(`(() => { const v = S.verrous.find(x => x.Lot === 'nf'); return v && v.lignes[0] ? { dossier: v.lignes[0].dossier, montant: v.lignes[0].montant, total: v.lignes[0].total, eleve: v.lignes[0].eleve } : null; })()`);
    I(`(() => { const d = ${JSON.stringify(String(fige.dossier))}, t = S.tarifs.trimestres[0].nom, a = S.ajust.get(d) || { d: {} }; a.d[t] = { ...(a.d[t] || {}), ajustement: 77 }; S.ajust.set(d, a); vuePension(); })()`); await sleep(400);
    n = A.fichiers.length; await clic('#p-csv', 300);
    const f2 = A.fichiers.slice(n).find(x => x.type === 'csv'), t2 = f2 ? await lireBlob(A, f2.blob) : '', L2 = t2.split('\r\n').map(l => l.split(';').map(c => c.replace(/^"|"$/g, '')));
    const E = L2[0] || [], iT = E.findIndex(c => /^Total /.test(c)), iP = E.indexOf('Pension / DP'), iA = E.indexOf('Ajustement');
    const ecran2 = A.d.querySelectorAll('#vue table.pension tbody tr').length;
    const sommeL = l => Math.round((num(l[iP]) + num(l[iP + 1]) + num(l[iP + 2]) + num(l[iP + 3]) + num(l[iP + 4]) - num(l[iP + 5]) - num(l[iP + 6]) - num(l[iP + 7]) + num(l[iP + 8])) * 100) / 100;
    const ligneFigee = L2.slice(1).find(l => `${l[0]} ${l[1]}`.trim() === fige.eleve);
    verifier(L2.length - 1 === ecran2 && iT > 0 && L2.slice(1).every(l => Math.abs(sommeL(l) - num(l[iT])) < 0.005), '« Tous les élèves » : autant de lignes qu’à l’écran, et chaque ligne s’additionne', `${L2.length - 1} / ${ecran2}`);
    verifier(ligneFigee && num(ligneFigee[iT]) === fige.total && num(ligneFigee[iA]) === 0 && num(ligneFigee[iP]) === fige.montant, 'élève déjà facturé, calcul modifié depuis : le CSV donne le détail facturé (pas l’ajustement saisi après)', ligneFigee && ligneFigee.slice(iP, iT + 1).join(' | '));
    I(`(() => { const d = ${JSON.stringify(String(fige.dossier))}, t = S.tarifs.trimestres[0].nom, a = S.ajust.get(d); if (a && a.d[t]) delete a.d[t].ajustement; })()`);
  });

  // ===================================================================
  titre('P40 · Avoirs : un numéro unique, jamais redonné');
  await essai('P40', async () => {
    const ligne = m => `{ Numero: prochainNumeroAvoir('AV'), Dossier: 'ESSAI-1', Eleve: 'ESSAI Élève', Classe: '', Periode: 'T1', Lot: 'np', Tiers: '', Mode: '', Montant_facture: '100', Montant_du: '90', Montant: '${m}', Motif: 'Banc', Statut: 'À transmettre' }`;
    const creerAv = async m => { const r = await I(`creerAvoirNumerote(${ligne(m)}, 'essai').then(async n => { await chargerAvoirs(); await chargerPension(); return n; })`); await sleep(100); return r; };
    const n1 = await creerAv(10), n2 = await creerAv(11);
    const rang = s => Number(/-(\d+)$/.exec(s)[1]);
    verifier(/^AV-\d{4}-\d{3}$/.test(n1) && rang(n2) === rang(n1) + 1, 'deux avoirs à la suite : numéros qui se suivent', `${n1} puis ${n2}`);
    const cpt = () => { const P = A.db.Pension_parametres, i = P ? P.Cle.indexOf('compteur_avoirs') : -1; return i < 0 ? null : JSON.parse(P.Valeur[i]); };
    verifier(cpt() && Object.values(cpt()).includes(rang(n2)), 'le plus grand numéro attribué est gardé dans le réglage « compteur_avoirs »', JSON.stringify(cpt()));
    // suppression du dernier avoir : son numéro ne revient pas
    const idDernier = A.db.Pension_avoirs.id[A.db.Pension_avoirs.Numero.indexOf(n2)];
    await I(`appliquerActions([['RemoveRecord', T_AVO, ${idDernier}]]).then(chargerAvoirs)`); await sleep(100);
    const n3 = await creerAv(12);
    verifier(rang(n3) === rang(n2) + 1 && J('prochainNumeroAvoir("AV")') !== n3, 'le dernier avoir supprimé ne libère pas son numéro', `${n2} supprimé, suivant : ${n3}`);
    // « ↶ Annuler » la création ne rend pas le numéro non plus (compteur écrit hors annulation)
    verifier(J('S.annulations.every(a => !a.tables.includes(T_PAR) || !/essai/.test(a.libelle))'), 'le compteur n’entre pas dans « ↶ Annuler »');
    // deux postes en même temps : un autre avoir reçoit le même numéro juste avant le nôtre
    const api = A.w.grist.docApi, orig = api.applyUserActions; let fait = false;
    api.applyUserActions = async l => { if (!fait && l[0] && l[0][0] === 'AddRecord' && l[0][1] === 'Pension_avoirs' && /^AV-/.test(l[0][3].Numero || '')) { fait = true;
      await orig([['AddRecord', 'Pension_avoirs', null, { ...l[0][3], Dossier: 'ESSAI-2', Eleve: 'ESSAI Autre poste' }]]); } return orig(l); };
    const n4 = await creerAv(13); api.applyUserActions = orig;
    const N = A.db.Pension_avoirs.Numero.filter(x => /^AV-/.test(x));
    verifier(fait && new Set(N).size === N.length && rang(n4) === rang(n3) + 2, 'même numéro pris au même moment par un autre poste : le nôtre est renuméroté, aucun doublon', `${n4} · ${N.join(', ')}`);
    verifier(Object.values(cpt()).includes(rang(n4)), 'le compteur suit le numéro final', JSON.stringify(cpt()));
    // relecture : la relecture de contrôle échoue après la création → pas de rejet (un second clic créerait un deuxième avoir)
    const lireO = api.fetchTable; let coupe = false; const nAv = A.db.Pension_avoirs.id.length;
    api.applyUserActions = async l => { const r = await orig(l); if (l[0] && l[0][0] === 'AddRecord' && l[0][1] === 'Pension_avoirs') coupe = true; return r; };
    api.fetchTable = async t => { if (coupe && t === 'Pension_avoirs') throw new Error('coupure simulée'); return lireO(t); };
    let n5 = null, rejet = ''; try { n5 = await I(`creerAvoirNumerote(${ligne(14)}, 'essai')`); } catch (e) { rejet = e.message; }
    api.applyUserActions = orig; api.fetchTable = lireO; await I('chargerAvoirs().then(chargerPension)'); await sleep(100);
    verifier(coupe && !rejet && rang(n5 || 'x-0') === rang(n4) + 1 && A.db.Pension_avoirs.id.length === nAv + 1 && A.db.Pension_avoirs.Numero.includes(n5) && J('S.avoirNonVerifie') === true,
      'relecture de contrôle en échec après la création : l’avoir existe, son numéro est rendu, aucun rejet', `${n5} · ${rejet}`);
    I('S.avoirNonVerifie = false');
    verifier(J('compteurAvoirsSur(\'{"AV-2026": 4, "x": 9, "RG-2026": "7", "AV-2027": -1}\')')['AV-2026'] === 4 && Object.keys(J('compteurAvoirsSur(\'{"AV-2026": 4, "x": 9, "RG-2026": "7", "AV-2027": -1}\')')).length === 1
      && Object.keys(J('compteurAvoirsSur("pas du json")')).length === 0, 'compteur relu de Grist : seules les entrées attendues sont gardées');
  });

  // ===================================================================
  titre('P7, P16, P17, P45 · Conseil de discipline');
  await essai('discipline', async () => {
    const c = J(`convertirDelegues({ delegues: ['11', '22', '33'], convoques: { del0: false, del1: true, eleve: true }, adresses: { del2: 'x' } })`);
    verifier(c.convoques['del:11'] === false && c.convoques['del:22'] === true && c.adresses['del:33'] === 'x' && !('del0' in c.convoques) && c.convoques.eleve === true, 'P7 : anciens repères par rang convertis en repères par numéro de dossier');
    A.ouvrir('discipline'); await sleep(600);
    A.S.discOnglet = 'conseils'; I('vueDiscipline()'); await sleep(200); await clic('#dc-nouveau', 300);
    saisir(A.d.querySelector('[data-dc="salle"]'), 'Salle d’essai');
    verifier(!A.d.querySelector('#dc-modifie').hidden, 'P16 : un champ modifié allume « Modifications non enregistrées »');
    await clic('#dc-retour', 200);
    verifier(/Quitter sans enregistrer/.test(A.T('#dc-retour')) && !!A.S.discConseil, 'P16 : le retour demande un second clic');
    await clic('#dc-retour', 300);
    verifier(!A.S.discConseil, 'P16 : le second clic quitte la fiche');
    // P17 : textes d'une convocation, relevés sur un vrai document jsPDF
    await I('chargerJsPDF()'); await I('chargerUneFois(chargerModeles)');
    const dossier = J('String(S.eleves.find(e => estInscrit(e))[COL.dossier])');
    I(`S.disc.param.suiviPar = 'Mme ESSAI Suivi'; S.disc.membres.push({ id: 999001, Civilite: 'Mme', Nom: 'Essai', Prenom: 'Membre', Fonction: '', Email: '', Qualite: QUALITES[1] });
      window.__c = { dossier: ${JSON.stringify(dossier)}, date: '2027-01-12', heure: '14:00', dateLettre: '2027-01-05', numero: '1', motifs: 'Motif d’essai', motifsEleve: 'Motif d’essai', chapitres: [], salle: 'Salle', convoques: {}, adresses: {}, delegues: [], pp: { civ: 'Mme', nom: 'Essai', prenom: 'Pp', email: '' } };
      window.__textes = type => { const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }), T = [], o = doc.text.bind(doc), img = [];
        doc.text = (t, ...a) => { T.push(...[].concat(t).map(String)); return o(t, ...a); }; doc.addImage = d => { img.push(d); return doc; };
        lettreDiscipline(doc, window.__c, destinataires(window.__c).find(d => d.type === type)); return { T, img }; };`);
    const tx = type => J(`window.__textes(${JSON.stringify(type)})`);
    const el = tx('eleve'), fa = tx('famille'), me = tx('membre'), pp = tx('pp');
    verifier(el.T.includes('Lettre recommandée avec A/R') && el.T.includes('AR :') && (!fa.T.length || fa.T.includes('Lettre recommandée avec A/R')), 'P17 : élève et famille gardent « Lettre recommandée avec A/R »');
    verifier(me.T.length > 5 && !me.T.includes('Lettre recommandée avec A/R') && !pp.T.includes('Lettre recommandée avec A/R') && me.T.includes('Convocation devant le conseil de discipline'), 'P17 : membre et professeur principal : plus de mention recommandée');
    verifier([el, me, pp].every(x => x.T.includes('Mme ESSAI Suivi')), 'P17 : « Dossier suivi par » rempli avec le réglage');
    // P45 : logos et pied
    I(`S.modeles.set('_commun', { id: 0, d: { logos: logosSurs({ entete: { data: ${JSON.stringify(PNG)}, w: 1, h: 1 } }), pied: ['Pied commun'] } }); S.disc.param.logos = {}; S.disc.piedPropre = false; S.disc.param.pied = paramDiscDefaut().pied;`);
    verifier(J('logosConseil().entete.data') === PNG && J('piedConseil()')[0] === 'Pied commun' && tx('membre').img[0] === PNG && tx('membre').T.includes('Pied commun'), 'P45 : sans réglage propre, la convocation porte le logo et le pied des Réglages communs');
    A.S.discOnglet = 'parametres'; I('vueDiscipline()'); await sleep(200);
    verifier(/Logos propres au conseil \(facultatif/.test(A.T('#vue')) && /Aucun logo propre au conseil/.test(A.T('#dp-logos-origine')) && /Repris des Réglages communs/.test(A.T('#dp-pied-origine'))
      && A.d.querySelector('[data-dp-liste="pied"]').value === 'Pied commun' && /repris des Réglages communs/.test(A.T('#vue')), 'P45 : la page des paramètres dit d’où viennent logos et pied');
    await clic('#dp-enregistrer', D);
    const enr = () => { const P = A.db.Parametres_secretariat, i = P.Cle.indexOf('discipline'); return i < 0 ? null : JSON.parse(P.Valeur[i]); };
    verifier(enr() && !('pied' in enr()) && J('S.disc.piedPropre') === false, 'P45 : enregistrer sans toucher au pied ne le copie pas (il continue de suivre les Réglages communs)', JSON.stringify(enr()).slice(0, 200));
    I(`S.modeles.set('_commun', { id: 0, d: { logos: logosSurs({ entete: { data: ${JSON.stringify(PNG)}, w: 1, h: 1 } }), pied: ['Pied commun'] } })`);
    I('vueDiscipline()'); await sleep(200);
    saisir(A.d.querySelector('[data-dp-liste="pied"]'), 'Pied du conseil'); await clic('#dp-enregistrer', D);
    I(`S.modeles.set('_commun', { id: 0, d: { logos: logosSurs({ entete: { data: ${JSON.stringify(PNG)}, w: 1, h: 1 } }), pied: ['Pied commun'] } }); S.disc.param.logos = logosSurs({ entete: { data: ${JSON.stringify(GIF)}, w: 1, h: 1 } })`);
    verifier(enr().pied[0] === 'Pied du conseil' && J('S.disc.piedPropre') === true && J('piedConseil()')[0] === 'Pied du conseil' && J('logosConseil().entete.data') === GIF, 'P45 : un pied et un logo propres au conseil l’emportent');
    I('vueDiscipline()'); await sleep(200);
    verifier(!!A.d.querySelector('#dp-pied-commun'), 'P45 : « Reprendre celui des Réglages communs » proposé pour un pied propre');
    // relecture : en consultation seule, ce bouton n'existe pas et rien ne s'écrit
    I("S._droitsEssai = S.droits; S.droits = { ...(S.droits || {}), Discipline: 'Lecture' }; vueDiscipline()"); await sleep(300);
    const nLect = ecritures(), bLect = A.d.querySelector('#dp-pied-commun'); if (bLect) { bLect.click(); await sleep(D); }
    verifier((!bLect || bLect.disabled) && ecritures() === nLect && enr().pied[0] === 'Pied du conseil', 'P45 : conseil en lecture → « Reprendre celui des Réglages communs » absent ou grisé, aucune écriture', bLect ? 'bouton présent' : '');
    I('S.droits = S._droitsEssai; delete S._droitsEssai; vueDiscipline()'); await sleep(300);
    // relecture : un pied vidé exprès reste vide (pas de pied sur les lettres), il ne retombe pas sur celui des Réglages communs
    saisir(A.d.querySelector('[data-dp-liste="pied"]'), ''); await clic('#dp-enregistrer', D);
    I(`S.modeles.set('_commun', { id: 0, d: { logos: {}, pied: ['Pied commun'] } })`);
    verifier(Array.isArray(enr().pied) && enr().pied.length === 0 && J('S.disc.piedPropre') === true && J('piedConseil()').length === 0 && tx('eleve').T.length > 5 && !tx('eleve').T.includes('Pied commun'), 'P45 : un pied vidé exprès reste vide sur les lettres du conseil', JSON.stringify(enr().pied));
    I('vueDiscipline()'); await sleep(200);
    verifier(/vide, les lettres n’ont pas de pied de page/.test(A.T('#dp-pied-origine')) && !!A.d.querySelector('#dp-pied-commun'), 'P45 : la page dit que le pied est vide et propose de reprendre celui des Réglages communs', A.T('#dp-pied-origine'));
    await clic('#dp-pied-commun', D);
    verifier(!('pied' in enr()) && J('S.disc.piedPropre') === false, 'P45 : le pied propre retiré, le conseil suit de nouveau les Réglages communs');
    verifier(J('LOGO_ENVOI_MAX') === 400000 && (js.match(/f\.size > LOGO_ENVOI_MAX/g) || []).length === 2 && !/f\.size > 400000/.test(js), 'P45 : la même limite de poids aux deux endroits');
    verifier(J(`Object.keys(logosSurs({ entete: { data: 'https://exemple.invalid/logo.png', w: 1, h: 1 } })).length`) === 0, 'protection inchangée : une adresse web n’est jamais un logo');
    I('S.modeles.delete("_commun"); S.disc.membres = S.disc.membres.filter(m => m.id !== 999001)');
  });

  // ===================================================================
  titre('P24 · Réglages communs : nom, ville et adresse suivent la fiche établissement');
  await essai('P24', async () => {
    I(`ETAB.nom = 'Lycée d’essai'; ETAB.ville = 'Essaiville'; ETAB.adresse = '1 rue de l’Essai\\n00000 ESSAIVILLE'`);
    await I('chargerModeles()'); A.S.modOnglet = 'commun'; A.ouvrir('modeles'); await sleep(700);
    const note = k => A.T(`[data-modc-origine="${k}"]`), don = () => { const M = A.db.Modeles_documents, i = M ? M.Cle.indexOf('_commun') : -1; return i < 0 ? null : JSON.parse(M.Donnees[i]); };
    verifier(['etablissement', 'ville', 'adresse'].every(k => note(k) === 'repris de la fiche établissement') && A.d.querySelector('[data-modc="etablissement"]').value === 'Lycée d’essai', 'les trois champs sont annoncés « repris de la fiche établissement »');
    await clic('#modc-enregistrer', D + 300);
    verifier(don() && !('etablissement' in don()) && !('ville' in don()) && !('adresse' in don()), 'enregistrer sans y toucher ne copie pas la fiche', JSON.stringify(don()).slice(0, 200));
    I(`ETAB.nom = 'Lycée d’essai corrigé'`); I('vueModeles()'); await sleep(400);
    verifier(A.d.querySelector('[data-modc="etablissement"]').value === 'Lycée d’essai corrigé' && J('communModeles().etablissement') === 'Lycée d’essai corrigé', 'une correction de la fiche établissement arrive sur les réglages communs');
    const champ = A.d.querySelector('[data-modc="ville"]'); saisir(champ, 'Autreville');
    verifier(/ne suivra plus la fiche/.test(note('ville')), 'la mention change dès que le champ est modifié');
    await clic('#modc-enregistrer', D + 300);
    verifier(don().ville === 'Autreville' && !('etablissement' in don()) && /propre aux documents/.test(note('ville')) && !!A.d.querySelector('[data-modc-fiche="ville"]'), 'seul le champ modifié est enregistré ; « Reprendre la fiche » est proposé');
    await clic('[data-modc-fiche="ville"]', D + 300);
    verifier(!('ville' in don()) && A.d.querySelector('[data-modc="ville"]').value === 'Essaiville', '« Reprendre la fiche » retire la copie');
    // copie ancienne, identique à la fiche : retirée au prochain enregistrement
    await I(`enregistrerModele('_commun', { ...modeleBrut('_commun'), etablissement: ETAB.nom, adresse: ETAB.adresse }, 'Réglages communs')`); I('vueModeles()'); await sleep(400);
    verifier(note('etablissement') === 'repris de la fiche établissement', 'copie enregistrée identique à la fiche : annoncée comme reprise');
    await clic('#modc-enregistrer', D + 300);
    verifier(!('etablissement' in don()) && !('adresse' in don()), 'et retirée à l’enregistrement suivant');
    A.S.modOnglet = 'documents';
  });

  // ===================================================================
  titre('P49 · Publipostage : « + Nouveau courrier » ne crée rien avant « Enregistrer le texte »');
  await essai('P49', async () => {
    A.ouvrir('publipostage'); await sleep(900);
    const nb = () => (A.db.Modeles_documents ? A.db.Modeles_documents.Cle.filter(c => /^courrier:perso-/.test(c)).length : 0);
    const n0 = ecritures(), c0 = nb(), menu0 = J('courriersPublipostage().length');
    await clic('#pp-nouveau', 400);
    verifier(ecritures() === n0 && nb() === c0, 'clic sur « + Nouveau courrier » : aucune écriture dans Grist');
    verifier(/Nouveau courrier \(non enregistré\)/.test(A.T('#pp-nav')) && /brouillon non enregistré/.test(A.T('#vue .mod-tete')) && A.T('#pp-etat') === 'Brouillon non enregistré' && !A.d.querySelector('#pp-enregistrer').disabled
      && !A.d.querySelector('#pp-dupliquer') && !A.d.querySelector('#pp-supprimer'), 'le brouillon est ouvert et signalé comme non enregistré');
    verifier(J('courriersPublipostage().length') === menu0, 'le brouillon ne compte pas parmi les courriers prêts (menu, modèles)');
    await clic('#pp-nouveau', 300);
    verifier(J('courriersAvecBrouillon().filter(c => c.brouillon).length') === 1, 'un second clic ne crée pas un second brouillon');
    A.ouvrir('menu'); await sleep(200); A.ouvrir('publipostage'); await sleep(500);
    verifier(/\(non enregistré\)/.test(A.T('#pp-nav')) && A.T('#pp-etat') === 'Brouillon non enregistré', 'après un changement de page, le brouillon est toujours là, toujours signalé');
    const autre = A.d.querySelector('#pp-nav [data-pp-courrier][aria-current="false"]');
    await clic(autre, 200);
    verifier(/abandonner le brouillon/.test(A.T('#pp-etat')) && !!A.S.ppNouveau, 'quitter le brouillon demande un second clic');
    await clic(A.d.querySelector('#pp-nav [data-pp-courrier][aria-current="false"]'), 400);
    verifier(!A.S.ppNouveau && !/\(non enregistré\)/.test(A.T('#pp-nav')) && nb() === c0 && ecritures() === n0, 'abandon : rien ne reste dans la liste, rien n’a été écrit');
    await clic('#pp-nouveau', 400); await clic('#pp-abandonner', 300);
    verifier(!A.S.ppNouveau && nb() === c0, '« Abandonner ce brouillon » : rien n’est créé');
    await clic('#pp-nouveau', 400);
    const nom = A.d.querySelector('#vue [data-pp="nom"]');
    if (nom) saisir(nom, 'Courrier d’essai');
    await clic('#pp-enregistrer', D + 400);
    verifier(nb() === c0 + 1 && !A.S.ppNouveau && !/\(non enregistré\)/.test(A.T('#pp-nav')) && /^courrier:perso-/.test(A.S.ppCourrier), '« Enregistrer le texte » crée le courrier (une seule ligne)', A.erreurAffichee());
  });

  // ===================================================================
  titre('P28 · Autorisations : onglet « Autres autorisations »');
  await essai('P28', async () => {
    A.S.aOnglet = 'es'; A.ouvrir('autorisations'); await sleep(600);
    const onglets = [...A.d.querySelectorAll('#vue [data-aonglet]')].map(b => b.textContent.trim());
    verifier(onglets.length === 3 && onglets[2] === 'Autres autorisations', 'un troisième onglet', onglets.join(' | '));
    await clic('#vue [data-aonglet="autres"]', 400);
    const tuiles = [...A.d.querySelectorAll('#vue [data-aliste] strong')].map(x => x.textContent.trim());
    verifier(tuiles.includes('Activités associations') && tuiles.includes('Véhiculé') && tuiles.length === 2, '« Activités associations » et « Véhiculé » y figurent', tuiles.join(' | '));
    verifier(/ne participent pas aux activités des associations/.test(A.T('#vue .lots')) && /viennent avec leur véhicule/.test(A.T('#vue .lots')), 'chaque tuile dit ce qu’elle compte');
    const n = A.fichiers.length; await clic('#a-csv', 300);
    const f = A.fichiers.slice(n).find(x => x.type === 'csv'), t = f ? await lireBlob(A, f.blob) : '';
    verifier(f && /autres autorisations/.test(f.nom) && /Activités et sorties des associations/.test(t.split('\r\n')[0]) && /Élève véhiculé/.test(t.split('\r\n')[0]), 'elles sont dans l’export CSV', t.split('\r\n')[0]);
    const tous = J('[...AUTS_RECAP, ...AUTS_IMAGE, ...autsAutres()].map(a => a.c).sort()'), ref = J('AUTS.map(a => a.c).sort()');
    verifier(JSON.stringify(tous) === JSON.stringify(ref), 'chaque autorisation figure dans un onglet et un seul');
    // une colonne absente (refusée par Grist) n'est jamais lue comme « Non »
    verifier(J('repAut(undefined, null, null)') === '' && J('repAut(null, null, null)') === '', 'réponse absente : « sans réponse », jamais « Non »');
    A.S.aOnglet = 'es';
  });

  // ===================================================================
  titre('P29 · Étude du soir : ajouter et supprimer une salle');
  await essai('P29', async () => {
    A.ouvrir('cahiers'); await sleep(700); A.S.cahier = 'etude-soir'; A.S.esOnglet = 0; I('vueCahiers()'); await sleep(400);
    const salles = () => A.d.querySelectorAll('#vue [data-esonglet]').length, n0 = salles();
    const lib = n => (n > 1 ? `PDF des ${n} études` : 'PDF de l’étude');
    verifier(A.T('#c-pdf-tous') === lib(n0), 'le bouton PDF porte le nombre réel de salles', A.T('#c-pdf-tous'));
    await clic('#es-salle-ajouter', D + 300);
    verifier(salles() === n0 + 1 && A.S.esOnglet === n0 && A.T('#c-pdf-tous') === lib(n0 + 1) && J('S.etudeSoir.length') === n0 + 1 && J(`S.etudeSoir[${n0}].length`) === 0, '« + Ajouter une salle » : une salle vide de plus, ouverte', `${salles()} salle(s)`);
    const sel = A.d.querySelector('#vue [data-es-ajouter]'), classe = sel.options[1].value; saisir(sel, classe, 'change'); await sleep(D + 300);
    verifier(J(`S.etudeSoir[${n0}]`).includes(classe), 'une classe rangée dans la nouvelle salle');
    const ne = ecritures(); await clic('#es-salle-supprimer', 300);
    verifier(ecritures() === ne && /^Confirmer : supprimer la salle/.test(A.T('#es-salle-supprimer')) && salles() === n0 + 1, 'salle occupée : la suppression demande un second clic');
    // relecture : quitter le cahier désarme la confirmation (un seul clic au retour ne supprime pas la salle)
    await clic('#c-retour', 300); A.S.cahier = 'etude-soir'; I('vueCahiers()'); await sleep(400);
    verifier(J('S.esConfSuppr') === null && /^Supprimer la salle/.test(A.T('#es-salle-supprimer')) && salles() === n0 + 1, 'confirmation désarmée quand on quitte le cahier', A.T('#es-salle-supprimer'));
    await clic('#es-salle-supprimer', 300); A.ouvrir('menu'); await sleep(200);
    verifier(J('S.esConfSuppr') === null, 'confirmation désarmée quand on change de page');
    A.ouvrir('cahiers'); await sleep(700); A.S.cahier = 'etude-soir'; I('vueCahiers()'); await sleep(400);
    verifier(ecritures() === ne && salles() === n0 + 1, 'aucune salle supprimée entre-temps');
    await clic('#es-salle-supprimer', 300);
    await clic('#es-salle-supprimer', D + 300);
    verifier(salles() === n0 && J('S.etudeSoir[0]').includes(classe) && J('S.etudeSoir.length') === n0 && A.T('#c-pdf-tous') === lib(n0), 'salle supprimée : sa classe rejoint la première salle');
    if (n0 === 1) verifier(!A.d.querySelector('#es-salle-supprimer'), 'la dernière salle ne se supprime pas');
    A.S.cahier = null;
  });

  // ===================================================================
  titre('P37, P38, P42, P34 · Examens, infirmerie, notes');
  await essai('examens', async () => {
    A.S.exaOnglet = 'amenagements'; A.ouvrir('examens'); await sleep(700);
    await clic('#am-nouveau', 300);
    const sel = A.d.querySelector('#am-eleve'), eid = sel.options[2].value; saisir(sel, eid, 'change'); await sleep(300);
    const dd = A.d.querySelector('#am-demande'), dc = A.d.querySelector('#am-decision');
    verifier(dd.type === 'date' && dc.type === 'date', 'P37 : un calendrier pour la date de la demande et celle de la décision');
    A.d.querySelector('#am-examen').value = 'Examen d’essai'; dd.value = '2027-01-12'; dc.value = '2027-03-02';
    await clic('#am-enregistrer', D + 500);
    const am = J(`amenagementsDe(S.eleves.find(e => e.id === ${Number(eid)}))`).find(a => a.examen === 'Examen d’essai');
    verifier(am && am.dateDemande === '12/01/2027' && am.dateDecision === '02/03/2027', 'P37 : les dates restent enregistrées au format jj/mm/aaaa', JSON.stringify(am));
    verifier(/type="text" id="am-demande" value="vers janvier"/.test(J(`champDateAm('am-demande', 'vers janvier')`)) && /type="date" id="x" value=""/.test(J(`champDateAm('x', '')`)), 'P37 : une ancienne valeur qui n’est pas une date reste visible (champ de texte)');
  });
  await essai('infirmerie', async () => {
    A.ouvrir('infirmerie'); await sleep(700);
    const e = J('(() => { const e = S.eleves.find(estInscrit); return { id: e.id, d: String(e[COL.dossier]) }; })()');
    I(`S.santeMaj.set('ESSAI-REP', { reperes: ['Repère d’essai', 'Autre repère'] })`);
    A.S.infFiche = e.id; I('vueInfirmerie()'); await sleep(400);
    const dl = A.d.querySelector('#vue datalist#liste-reperes'), champ = A.d.querySelector('#vue [data-rep-ajout]');
    verifier(dl && champ && champ.getAttribute('list') === 'liste-reperes' && [...dl.options].some(o => o.value === 'Repère d’essai'), 'P38 : la fiche santé propose les repères déjà employés');
    A.S.infFiche = null; A.S.infOnglet = 'listes'; I('vueInfirmerie()'); await sleep(400);
    verifier(A.d.querySelectorAll('#vue datalist#liste-reperes').length === 1, 'P38 : la même liste dans « Listes par classe »');
    const nr = A.d.querySelector('#vue .note-rapide');
    verifier(!nr || (/Suivi particulier/.test(nr.textContent) && /Ajouter la note/.test(nr.textContent) && !/part\./.test(nr.textContent)), 'P34 : note rapide « Suivi particulier » et « Ajouter la note »');
    I(`S.santeMaj.delete('ESSAI-REP')`);
    verifier(!/alpha 0\.67\./.test(js.replace(/\/\/.*$/gm, '')) && /saisis à l’infirmerie dans une ancienne version du widget/.test(js), 'P34 : plus de numéro de version dans les messages de l’infirmerie');
    verifier(J('transfererAmenagementsSante.toString().split("appliquerActions(").length') === 2, 'P42 : le transfert des aménagements part en un seul envoi');
  });
  await essai('catalogue et notes', async () => {
    const cat = J('CATALOGUE_PDF.filter(c => c[0] === "effectifs" || c[0] === "liste-classes").map(c => c[3])');
    verifier(/« PDF du tableau »/.test(cat[0]) && /« PDF \(une page\) »/.test(cat[1]) && /id="eff-pdf">PDF du tableau</.test(js) && /id="lg-pdf">PDF \(une page\)</.test(js), 'P34 : le catalogue des PDF cite les vrais libellés des boutons', cat.join(' | '));
    verifier(/\$\{X\.length\}<\/span>\$\{k === 'moi' && X\.some\(nonLue\)/.test(js) && !/X\.filter\(nonLue\)\.length \|\| X\.length/.test(js), 'P34 : onglet « Pour moi » : le total, et « n non lues » à côté');
  });

  // ===================================================================
  titre('P46 · PDF : lettres étrangères adaptées, et signalées');
  await essai('P46', async () => {
    const T = v => J(`pdfTexte(${JSON.stringify(v)})`);
    verifier(T('Łukasz') === 'Lukasz' && T('Yılmaz') === 'Yilmaz' && T('Şenğül İpek') === 'Sengül Ipek' && T('Dvořák Čapek Đorđe') === 'Dvorák Capek Dorde' && T('Erdős Ștefan') === 'Erdos Stefan', '« Łukasz », « Yılmaz », « Şenğül », « Dvořák », « Erdős »… écrits sous leur forme simple', [T('Łukasz'), T('Yılmaz'), T('Şenğül İpek'), T('Dvořák Čapek Đorđe'), T('Erdős Ștefan')].join(' | '));
    verifier(T('Hélène Müller, Señor Çelik, Øyvind, Straße') === 'Hélène Müller, Señor Çelik, Øyvind, Straße' && T('cœur d’été – 12 € → ok…') === "coeur d'été - 12 € > ok...", 'les lettres d’Europe de l’Ouest et les remplacements d’avant ne changent pas', T('cœur d’été – 12 € → ok…'));
    verifier(T('🔒 Total ✓') === 'Total Oui' && T('Иван Dupont') === ' Dupont', 'pictogrammes et alphabets sans forme simple : retirés comme avant');
    I('etat("PDF édité")'); T('Łukasz Essai'); T('Yılmaz Essai'); await sleep(900);
    verifier(/^PDF édité · PDF : \d+ noms adaptés à la police du document \(« .+ » écrit « .+ »/.test(A.T('#etat')), 'la barre d’état signale les noms adaptés', A.T('#etat'));
    I('etat("")'); T('🔒 12 €'); T('Dupont'); await sleep(700);
    verifier(A.T('#etat') === '', 'rien n’est signalé pour un texte ordinaire ou un pictogramme');
  });

  const erreurs = A.erreurs.filter(x => !/Lecture incomplète|Journal des consultations|Numéro d’avoir non revérifié : coupure simulée/.test(x.msg));   // la coupure est provoquée par le scénario P40
  verifier(!erreurs.length, 'aucune exception', erreurs.map(x => x.msg).join(' | '));
  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
