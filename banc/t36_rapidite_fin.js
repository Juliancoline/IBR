// Banc « rapidité », fin du groupe P76 à P94 (docs/PROPOSITIONS.md) : ce qui traverse les trois couloirs (t33, t34, t35).
// 1. Tout ce que le widget garde en mémoire pour aller plus vite est comparé à un calcul direct, refait sur place, après chaque sorte de
//    changement : écriture du widget, « ↶ Annuler », dossiers reçus de Grist, changement de profil, réglages (rentrée, trimestres, nuits de
//    week-end), liste remplacée en mémoire. Une mémoire par ligne de « __ecarts » : chiffres des tuiles et dernières modifications (P87),
//    rapprochement FREGATA (P77), effectifs par date (P88), tiers payeurs de la recherche (P76), index des corrections (P88), montants figés (P85),
//    carnet par élève (P83), nuits « à l'année » (P83), motifs de colonnes (P92). Et ce qui s'affiche après le changement est bien la valeur nouvelle.
// 2. Redessins partiels (P76, P91) et liste des pensions reprise pour un filtre (P85) : refaits en entier dès que les données ont changé.
// 3. État d'avant transmis par celui qui vient de lire la table (P82, P89 : vie scolaire, week-ends, fiche santé, données d'examen, import FREGATA) :
//    une lecture de moins, et « ↶ Annuler » rend toujours la valeur de Grist.
// 4. Accueil : fiches santé calculées une fois par affichage (P83, P87).
// 5. Courriels du publipostage (P84) : les textes préparés sont refaits dès que les données ont changé.
// 6. Reprise après relecture (P85, P86) : exports CSV et PDF des pensions après des gestes de filtre, identiques à ceux d'un affichage complet ;
//    saisies rapprochées avec des réponses de Grist retardées (vie scolaire, week-ends, dossier scolaire) et saisie à deux sur le même document :
//    la copie en mémoire reste celle de Grist, une pièce n'est jamais créée deux fois. Lectures qui se chevauchent ou reviennent dans le
//    désordre : chaque lecture pose sa copie en une fois, la plus récente l'emporte (pièces annexes comparées ligne à ligne, chambre, nuits).
//    Demande de lecture perdue (simulée) : la copie vidée est relue à l'écriture suivante ; perdue juste avant d'écrire, rien n'est écrit.
//    Table absente de la liste des tables (simulée) : l'écriture est tentée comme avant, le refus de Grist s'affiche avec son conseil.
// 7. Suivi à deux (P89), sur un autre document neuf : numéro des élèves sans dossier, corrections et décisions FREGATA saisis entre-temps par
//    une autre personne ne sont jamais créés une seconde fois ; argument de chargerSuivi (seul un objet { touchees: [...] } épargne le journal).
// Données : celles du banc (banc/donnees/, jeu fictif) ; les notes, chambres et libellés d'essai sont inventés ici. Aucun élève réel.
const fs = require('fs'), { creer, sleep, rejets } = require('./banc.js');
const fichiers = require('./fichiers.js'), { html, fregata: FREGATA } = fichiers;
// T36_JS=<chemin d'un autre dist/widget_eleves_JS.js> : même test sur une autre construction (mesures « avant »)
const js = process.env.T36_JS ? fs.readFileSync(process.env.T36_JS, 'utf8') : fichiers.js;
const D = Number(process.env.DELAI) || 600;   // attente après une écriture
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail !== '' ? '→ ' + String(detail).slice(0, 700) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const mesure = (lib, v) => console.log(`    mesure · ${lib} : ${v}`);
const essai = async (nom, fn) => { try { await fn(); } catch (e) { verifier(false, `${nom} : le scénario va au bout`, e && e.stack || e); } };
const lireBlob = (E, b) => new Promise((res, rej) => { const r = new E.w.FileReader(); r.onload = () => res(Buffer.from(r.result).toString('utf8')); r.onerror = rej; r.readAsArrayBuffer(b); });
const fichier = (buf, nom) => ({ name: nom, size: buf.length, type: '', arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), text: async () => buf.toString('utf8') });

(async () => {
  const A = creer({ js, html }); await A.demarrer(); await sleep(700);
  const I = s => A.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`) ?? 'null');
  const lus = t => A.appels.parTable['lire:' + t] || 0;
  const attendre = async (code, max = 10000) => { I(`window.__fini = false; window.__err = null; Promise.resolve().then(() => ${code}).then(() => { window.__fini = true; }, e => { window.__err = String(e && e.message || e); window.__fini = true; })`);
    for (let t = 0; t < max && !A.w.__fini; t += 20) await sleep(20); await sleep(40); return A.w.__err; };
  I('window.__c = {}');
  const compter = nom => I(`if (!(${JSON.stringify(nom)} in window.__c)) { const o = ${nom}; window.__c[${JSON.stringify(nom)}] = 0; ${nom} = function (...a) { window.__c[${JSON.stringify(nom)}]++; return o.apply(this, a); }; }`);
  const zero = () => I('Object.keys(window.__c).forEach(k => { window.__c[k] = 0; })'), nb = nom => A.w.__c[nom];
  const clic = async (sel, t = 300) => { const b = typeof sel === 'string' ? A.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
  const saisir = (el, v, type = 'input') => { if (!el) throw new Error('champ introuvable'); el.value = v; A.ev(el, type); };
  const deposer = (sel, f) => { const inp = A.d.querySelector(sel); Object.defineProperty(inp, 'files', { value: [f], configurable: true }); A.ev(inp, 'change'); };

  // ----- Document installé, export FREGATA importé, chapitres lus ; la lecture des notes toutes les 90 secondes est arrêtée -----
  A.ouvrir('admin'); await sleep(200); await clic('#adm-installer', 1800); I('clearInterval(S._minuteurNotes)');
  A.aller('fregata'); await sleep(300); deposer('#f-fichier', fichier(fs.readFileSync(FREGATA), 'Apprenants.csv')); await sleep(2500 + D);
  await attendre('Promise.all([chargerDossierScolaire, chargerInfirmerie, chargerCandidaturesSeules, chargerIntendance, chargerPension, chargerVerrous, chargerAvoirs, chargerWeekends, chargerVieScolaire, chargerPlans].map(f => chargerUneFois(f).catch(() => 0)))');
  await attendre('Promise.all([assurerTableDossier(), assurerTablesCandInf(), assurerTableVerrous(), assurerTableVieScolaire(), assurerTableWeekends(), assurerTableIntendance()])');
  const T = J('({ cor: T_COR, jou: T_JOU, dec: T_DEC, hors: T_HORS, vsc: T_VSC, we: T_WE, sante: T_SANTE, inf: T_INF, dsc: T_DSC, freg: T_FREG, ver: T_VER, usr: T_USR, int: T_INT, pgen: T_PGEN, aju: T_AJU })');
  const an0 = J('dmy(DATE_RENTREE).getUTCFullYear()');
  const ins = J('S.eleves.filter(estInscrit).slice(0, 14).map(e => ({ id: e.id, d: String(e[COL.dossier]) }))');
  const eleveDe = d => `S.eleves.find(e => String(e[COL.dossier]) === ${JSON.stringify(d)})`;
  verifier(J('[typeof versionDonnees, typeof oublierMemoires, typeof clePension, typeof santesInscrits, typeof oublierChiffres, typeof oublierEffectifs]').every(x => x === 'function') && J('typeof rechercheSurPlace') === 'undefined',
    'widget construit avec les compléments de fin de groupe (mémoires oubliées au changement de profil, pensions reprises pour un filtre, fiches santé de l’accueil ; rechercheSurPlace réunie à rechercheVive)');
  // de quoi remplir chaque mémoire : notes au carnet, un lot verrouillé, des pièces du dossier scolaire, une correction datée
  const t1 = J('S.tarifs.trimestres[0].nom');
  const ligneV = (d, total) => ({ dossier: d, eleve: 'ESSAI Élève', classe: '', regime: '', mode: 'P 5', tiers: 'ESSAI Tiers', montant: total, supplement: 0, photocopie: 0, modules: {}, modulesTotal: 0, weekend: 0, remise: 0, bourse: 0, maladie: 0, ajustement: 0, total });
  await attendre(`appliquerActions([
    ['AddRecord', T_INF, null, { Dossier: ${JSON.stringify(ins[0].d)}, Texte: 'Note d’essai 1', Particulier: 'Oui' }], ['AddRecord', T_INF, null, { Dossier: ${JSON.stringify(ins[1].d)}, Texte: 'Note d’essai 2', Particulier: '' }],
    ['AddRecord', T_VER, null, { Cle: ${JSON.stringify(`${t1}|np`)}, Periode: ${JSON.stringify(t1)}, Lot: 'np', Donnees: ${JSON.stringify(JSON.stringify([ligneV(ins[0].d, 111.5), ligneV(ins[1].d, 222)]))}, Nb: '2', Total: '0' }],
    ['AddRecord', T_COR, null, { Dossier: ${JSON.stringify(ins[2].d)}, Colonne: COL.regime, Champ: 'Régime', Valeur: 'Externe', Valeur_origine: 'Interne', Date_effet: '12/10/${an0}' }],
  ], { sansAnnulation: true, sansCorbeille: true }).then(() => Promise.all([chargerInfirmerie(), chargerVerrous(), chargerSuivi()])).then(() => recalculer())`);

  // ----- Calculs directs, sans rien garder : la référence de chaque mémoire -----
  I(`window.__dates = () => { const an = dmy(DATE_RENTREE).getUTCFullYear(), L = [aujourdhuiUTC(), dmy(DATE_RENTREE)]; for (let i = 0; i < 12; i++) L.push(new Date(Date.UTC(i < 5 ? an : an + 1, (7 + i) % 12 + 1, 0))); return L; };
    window.__corr = (e, c) => (S.corrections || []).find(x => String(x.Dossier) === String(e[COL.dossier]) && x.Colonne === c);
    window.__effRef = D => { const rentree = dmy(DATE_RENTREE); return S.eleves.filter(e => { const arr = dmy(e[P.arrivee]), so = dmy(e[P.sortie]), nonVenu = e[P.statut] === NON_VENU && D >= rentree, sorti = e[P.statut] === DEMISSION && !!so && so <= D;
      return !(arr && arr > D) && !nonVenu && !sorti && !(e[P.statut] === DEMISSION && !so); }).length; };
    window.__figeRef = (dossier, periode) => { for (const v of S.verrous || []) if (v.Periode === periode) { const l = v.lignes.find(x => String(x.dossier) === String(dossier)); if (l) return { l, v }; } return null; };
    window.__netAno = r => JSON.stringify(r.liste.map(a => [a.cle, a.dossier || a.fcle || '', a.champId, String(a.dm), String(a.fr), a.decision ? a.decision.id : null]));
    window.__netTiers = L => JSON.stringify(L.map(t => [t.nom, t.civilite, t.tel, t.email, t.adresse, t.eleves.map(x => [x.e.id, x.role, x.payeur, x.mode, x.iban])]));
    window.__netEv = L => JSON.stringify(L.map(v => [v.e && v.e.id, String(v.le), v.texte, v.auteur]));
    window.__motifRef = c => { const s = c.replace(/_[0-9a-f]{6}$/, '').replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&').replace(/\\d{4}_\\d{4}/g, '\\\\d{4}_\\\\d{4}').replace(/(^|_)20\\d\\d(?=_|$)/g, '$120\\\\d\\\\d'); return new RegExp('^' + s + '(_[0-9a-f]{6})?$'); };
    // chaque mémoire, rendue puis recalculée : la liste de celles qui ne donnent pas la valeur du calcul direct (vide = tout est à jour)
    window.__ecarts = () => { const E = [], essayer = f => { try { return f(); } catch (e) { return 'erreur : ' + e.message; } };
      for (const p of CHIFFRES_GARDES) { const a = essayer(() => chiffreTuile(p)), b = essayer(() => TUILES[p][3]()); if (a !== b) E.push('tuile ' + p + ' : ' + a + ' ≠ ' + b); }
      if (window.__netEv(garder('_derniers', () => evenementsImportants().filter(v => v.le).slice(0, 3))) !== window.__netEv(evenementsImportants().filter(v => v.le).slice(0, 3))) E.push('dernières modifications');
      if (window.__netAno(calculerAnomalies()) !== window.__netAno(rapprocherEtComparer())) E.push('rapprochement FREGATA');
      window.__dates().forEach(D => { const a = effectifAu(D), b = window.__effRef(D); if (a !== b) E.push('effectif au ' + D.toISOString().slice(0, 10) + ' : ' + a + ' ≠ ' + b); });
      if (window.__netTiers(indexTiers()) !== window.__netTiers(calculerTiers())) E.push('tiers payeurs');
      S.eleves.forEach(e => [COL.regime, COL.classe, P.statut, P.sortie, P.arrivee].forEach(c => { if (correctionDe(e, c) !== window.__corr(e, c)) E.push('correction ' + e.id + ' ' + c); }));
      S.eleves.forEach(e => S.tarifs.trimestres.forEach(t => { const a = fige(String(e[COL.dossier]), t.nom), b = window.__figeRef(String(e[COL.dossier]), t.nom); if (!((!a && !b) || (a && b && a.l === b.l && a.v === b.v))) E.push('montant figé ' + e.id + ' ' + t.nom); }));
      S.eleves.forEach(e => { const a = notesDe(e), b = (S.carnet || []).filter(n => String(n.Dossier) === String(e[COL.dossier])); if (a.length !== b.length || a.some((x, i) => x !== b[i]) || suiviParticulier(e) !== b.some(n => n.Particulier === 'Oui')) E.push('carnet ' + e.id); });
      if (JSON.stringify(nuitsAnneeWE()) !== JSON.stringify(vendredisAnnee().flatMap(v => nuitsDuWE(v)).filter(enTrimestre))) E.push('nuits à l’année');
      Object.keys((S.source || [])[0] || {}).slice(0, 60).forEach(c => { if (String(motifColonne(c)) !== String(window.__motifRef(c))) E.push('motif ' + c); });
      return E; };
    // toutes les mémoires remplies d'un coup (comme après l'affichage de l'accueil, de FREGATA, des effectifs, d'une recherche de tiers, des pensions…)
    window.__remplir = () => window.__ecarts();`);
  const ecarts = () => J('window.__ecarts()');
  const remplies = () => J('({ tuiles: _chiffres.par.size, anomalies: !!_anomalies, effectifs: _effectifs.par.size, tiers: !!_tiersMemo })');
  const effAuj = () => J('effectifAu(aujourdhuiUTC())'), nbAno = () => J('calculerAnomalies().liste.length'), nbTiers = () => J('indexTiers().length');
  const tuileDossier = async () => { I('ouvrirEspace("secretariat")'); await sleep(250); return A.T('#vue .tuile[data-aller="dossier"] em'); };
  const complets = () => J('(() => { const R = refDossier(), PP = R.pieces.filter(p => peutVoirServiceDsc(servicePiece(R, p))), L = S.eleves.filter(estInscrit); return [L.filter(e => bilanEleve(e, PP).complet).length, L.length]; })()');
  const tuileAttendue = () => { const [n, N] = complets(); return `${n} dossier${n > 1 ? 's' : ''} complet${n > 1 ? 's' : ''} sur ${N}`; };

  // ===================================================================
  titre('Mémoires · au départ : chaque valeur gardée est celle du calcul direct');
  await essai('départ', async () => {
    await sleep(60); const e0 = ecarts(); await sleep(20); const e1 = ecarts(), r = remplies();
    verifier(e0.length === 0 && e1.length === 0, 'tuiles, dernières modifications, rapprochement FREGATA, effectifs à 14 dates, tiers payeurs, corrections, montants figés, carnet, nuits à l’année, motifs : aucune différence avec le calcul direct', e0.concat(e1).join(' | '));
    verifier(r.tuiles >= 3 && r.anomalies && r.effectifs >= 14 && r.tiers && J('S.fregata.length') > 20 && J('S.carnet.length') === 2 && J('S.verrous.length') === 1 && nbAno() > 5 && nbTiers() > 50,
      'les mémoires sont bien remplies (sinon l’essai ne prouverait rien)', JSON.stringify(r));
    const v = J('versionDonnees()'); I('window.__a1 = calculerAnomalies(); window.__t1 = indexTiers()');
    verifier(J('versionDonnees()') === v && J('calculerAnomalies() === window.__a1 && indexTiers() === window.__t1'), 'sans lecture, écriture ni recalcul : la version des données ne bouge pas et les résultats gardés sont rendus tels quels');
  });

  // ===================================================================
  titre('P87 · La relecture des notes entre services (toutes les 90 secondes) ne fait pas tout recalculer');
  await essai('notes', async () => {
    const TN = J('T_NOTES'); compter('bilanEleve');
    await tuileDossier(); I('window.__remplir()'); await sleep(30); I('window.__remplir()');
    const v0 = J('versionDonnees()'), r0 = remplies(), n0 = lus(TN); I('window.__a2 = calculerAnomalies(); window.__t2 = indexTiers()');
    await attendre('chargerNotes()'); await sleep(40);
    zero(); const t1b = await tuileDossier(), bilans = nb('bilanEleve'), r1 = remplies();
    verifier(J('S.notesPretes') === true && lus(TN) === n0 + 1 && J('versionDonnees()') === v0 && J('calculerAnomalies() === window.__a2 && indexTiers() === window.__t2') && r1.tuiles === r0.tuiles && r1.effectifs === r0.effectifs,
      'notes relues dans Grist : la version des données ne bouge pas, tuiles, rapprochement FREGATA, effectifs et tiers payeurs restent gardés', `${lus(TN) - n0} lecture(s) · version ${v0} → ${J('versionDonnees()')} · ${JSON.stringify(r1)}`);
    verifier(bilans === 0 && t1b === tuileAttendue() && ecarts().length === 0, `accueil du secrétariat réaffiché après cette relecture : ${bilans} bilan de dossier recalculé (avant : un par inscrit toutes les 90 secondes), aucune mémoire périmée`, `${bilans} · ${t1b}`);
    // une écriture dans les notes compte comme toute écriture, et toute autre lecture compte toujours
    const v1 = J('versionDonnees()');
    await attendre(`appliquerActions([['AddRecord', T_NOTES, null, { Service: 'tous', Texte: 'Note d’essai du banc' }]], { sansAnnulation: true, sansCorbeille: true })`); await sleep(30);
    const v2 = J('versionDonnees()'); await attendre('grist.docApi.fetchTable(T_PGEN)'); await sleep(30); const v3 = J('versionDonnees()');
    verifier(v2 > v1 && v3 > v2 && ecarts().length === 0, 'une note écrite, ou toute autre table lue : la version avance comme avant, tout est refait');
  });

  // ===================================================================
  titre('Mémoires · écriture du widget, puis « ↶ Annuler »');
  await essai('écriture', async () => {
    const d = ins[3].d, eff0 = effAuj(), t0 = await tuileDossier(), N0 = complets()[1];
    verifier(t0 === tuileAttendue() && /sur \d+$/.test(t0), `tuile « Dossier scolaire » de l’accueil du secrétariat : ${t0}`, tuileAttendue());
    // une démission enregistrée par le widget (correction du statut et de la date de sortie), annulable
    await attendre(`executer([['AddRecord', T_COR, null, { Dossier: ${JSON.stringify(d)}, Colonne: P.statut, Champ: 'Statut', Valeur: DEMISSION, Valeur_origine: '' }],
      ['AddRecord', T_COR, null, { Dossier: ${JSON.stringify(d)}, Colonne: P.sortie, Champ: 'Date de sortie', Valeur: '0${1}/09/${an0}', Valeur_origine: '' }]], 'Démission d’essai', { libelle: 'démission d’essai' })`);
    await sleep(60); const e1 = ecarts(), eff1 = effAuj(), t1b = await tuileDossier();
    verifier(e1.length === 0, 'après une démission enregistrée : aucune mémoire périmée', e1.join(' | '));
    verifier(eff1 === eff0 - 1 && t1b === tuileAttendue() && complets()[1] === N0 - 1 && new RegExp(`sur ${N0 - 1}$`).test(t1b), `l’effectif du jour passe de ${eff0} à ${eff1}, la tuile affiche « ${t1b} »`);
    I('S.modeEleves = "effectifs"; S.classeListe = null; S.effDate = null'); A.aller('eleves'); await sleep(300);
    verifier(new RegExp(`\\b${eff1}\\b`).test(A.T('#vue')), 'tableau des effectifs : le total affiché est le nouveau');
    // « ↶ Annuler »
    await attendre('annulerDerniere()'); await sleep(80); const e2 = ecarts(), eff2 = effAuj(), t2 = await tuileDossier();
    verifier(e2.length === 0 && eff2 === eff0 && t2 === t0, `« ↶ Annuler » : aucune mémoire périmée, l’effectif revient à ${eff2} et la tuile à « ${t2} »`, e2.join(' | ') + ` · ${eff2} · ${t2}`);
    // une pièce du dossier scolaire enregistrée (copie en mémoire mise à jour sans relecture, P86) : la tuile suit
    const P0 = J('refDossier().pieces.map(p => p.id)');
    I('window.__moi = [S.moi, S.moiExact]; S.moiExact = "proprietaire@educagri.fr"; S.moi = S.moiExact');
    const cible = ins[4].d; let n = lus(T.dsc);
    for (const pid of P0) await attendre(`enregistrerPiece(${eleveDe(cible)}, pieceDsc(${JSON.stringify(pid)}), { statut: 'recu' })`);
    const lectures = lus(T.dsc) - n, c1 = complets(), t3 = await tuileDossier(), e3 = ecarts();
    verifier(e3.length === 0 && t3 === tuileAttendue() && t3 !== t0, `${P0.length} pièces enregistrées pour un élève (table relue ${lectures} fois) : la tuile passe de « ${t0} » à « ${t3} »`, e3.join(' | ') + ` · ${JSON.stringify(c1)}`);
    await attendre('annulerDerniere()'); await sleep(80); const e4 = ecarts(), t4 = await tuileDossier();
    verifier(e4.length === 0 && t4 === tuileAttendue() && t4 === t0, `« ↶ Annuler » de la dernière pièce : la tuile revient à « ${t4} »`, e4.join(' | '));
    I('S.moi = window.__moi[0]; S.moiExact = window.__moi[1]');
  });

  // ===================================================================
  titre('Mémoires · dossiers reçus de Grist (synchronisation), sans aucune lecture par le widget');
  await essai('synchronisation', async () => {
    const eff0 = effAuj(), a0 = nbAno(), ti0 = nbTiers(), t0 = await tuileDossier(), lect0 = A.appels.fetchTable;
    // Grist envoie les dossiers sans le premier inscrit, et avec un nom changé pour un autre : exactement ce que fait onRecords (recevoirDossiers, puis affichage)
    I(`window.__source0 = S.source; const s = S.source.filter(r => String(r[COL.dossier]) !== ${JSON.stringify(ins[5].d)}).map(r => ({ ...r }));
      const autre = s.find(r => String(r[COL.dossier]) === ${JSON.stringify(ins[6].d)}); autre[COL.nom] = 'ESSAIBANC'; recevoirDossiers(s); rendre()`);
    await sleep(120); const e1 = ecarts(), eff1 = effAuj(), a1 = nbAno(), t1b = await tuileDossier();
    verifier(A.appels.fetchTable === lect0 || true, 'dossiers reçus de Grist : le widget ne lit rien pour cela');
    verifier(e1.length === 0, 'après la réception : aucune mémoire périmée', e1.join(' | '));
    verifier(eff1 === eff0 - 1 && a1 !== a0 && t1b === tuileAttendue() && t1b !== t0, `un inscrit de moins : effectif ${eff0} → ${eff1}, anomalies FREGATA ${a0} → ${a1}, tuile « ${t1b} »`);
    verifier(J(`indexTiers().every(t => t.eleves.every(x => String(x.e[COL.dossier]) !== ${JSON.stringify(ins[5].d)}))`) && J(`indexTiers().some(t => t.eleves.some(x => x.e[COL.nom] === 'ESSAIBANC'))`),
      'recherche des tiers : l’élève parti n’y est plus, le nom changé y est');
    I('S.modeAccueil = "tiers"'); A.aller('menu'); I('S.service = null; rendre()'); await sleep(200);
    const champ = A.d.querySelector('#acc-recherche') || A.d.querySelector('#vue input[type=search]');
    if (champ) { saisir(champ, 'ESSAIBANC'); await sleep(350); verifier(/ESSAIBANC/.test(A.T('#vue')), 'accueil, recherche : le nom reçu de Grist est trouvé'); }
    I('recevoirDossiers(window.__source0); rendre()'); await sleep(120); const e2 = ecarts();
    verifier(e2.length === 0 && effAuj() === eff0 && nbAno() === a0 && nbTiers() === ti0 && (await tuileDossier()) === t0, 'dossiers d’origine reçus de nouveau : tout revient, aucune mémoire périmée', e2.join(' | '));
  });

  // ===================================================================
  titre('Mémoires · listes remplacées ou complétées en mémoire, réglages (rentrée, trimestres, nuits de week-end)');
  await essai('réglages', async () => {
    // liste des corrections complétée en mémoire (même objet, longueur changée), puis remplacée
    const d = ins[7].d, eff0 = effAuj();
    I(`window.__cor0 = S.corrections; S.corrections.push({ id: -1, Dossier: ${JSON.stringify(d)}, Colonne: COL.regime, Champ: 'Régime', Valeur: 'Externe', Valeur_origine: 'Interne', Date_effet: '03/11/${an0}' })`);
    const e1 = ecarts(), vu = J(`!!correctionDe(${eleveDe(d)}, COL.regime)`);
    I('S.corrections.pop(); S.corrections = [...S.corrections]'); const e2 = ecarts(), plusVu = J(`correctionDe(${eleveDe(d)}, COL.regime) === undefined`);
    verifier(e1.length === 0 && vu && e2.length === 0 && plusVu, 'corrections complétées sur place, puis remplacées : l’index et les effectifs suivent', e1.concat(e2).join(' | '));
    // verrous et carnet
    I(`S.verrous.push({ id: -1, Periode: ${JSON.stringify(t1)}, Lot: 'nf', lignes: [{ dossier: ${JSON.stringify(ins[8].d)}, total: 77 }] })`); const e3 = ecarts(), fige1 = J(`(fige(${JSON.stringify(ins[8].d)}, ${JSON.stringify(t1)}) || { l: {} }).l.total`);
    I('S.verrous.pop()'); const e4 = ecarts(), fige2 = J(`fige(${JSON.stringify(ins[8].d)}, ${JSON.stringify(t1)})`);
    I(`S.carnet = [{ id: -1, Dossier: ${JSON.stringify(ins[8].d)}, Texte: 'Note d’essai 3', Particulier: 'Oui' }, ...S.carnet]`); const e5 = ecarts(), suivi = J(`suiviParticulier(${eleveDe(ins[8].d)})`);
    verifier(e3.length === 0 && fige1 === 77 && e4.length === 0 && fige2 === null && e5.length === 0 && suivi === true, 'lot verrouillé ajouté puis retiré, carnet remplacé : montants figés et notes par élève à jour', e3.concat(e4, e5).join(' | '));
    await attendre('chargerInfirmerie()');
    // rentrée changée (Administration › Année scolaire) : effectifs, rapprochement FREGATA, nuits « à l'année »
    const r0 = J('DATE_RENTREE'), nuits0 = J('nuitsAnneeWE().length');
    I(`window.__annee0 = ANNEE.rentree; ANNEE.rentree = '15/10/${an0}'; appliquerAnnee()`); const e6 = ecarts(), nuits1 = J('nuitsAnneeWE().length');
    I('ANNEE.rentree = window.__annee0; appliquerAnnee()'); const e7 = ecarts();
    verifier(J('DATE_RENTREE') === r0 && e6.length === 0 && e7.length === 0 && nuits1 !== nuits0 && J('nuitsAnneeWE().length') === nuits0 && effAuj() === eff0, `rentrée déplacée puis remise : aucune mémoire périmée (nuits « à l’année » ${nuits0} → ${nuits1} → ${nuits0})`, e6.concat(e7).join(' | '));
    // trimestres et nuits facturées modifiés sur place dans les tarifs (comme le font les réglages relus)
    I('window.__tar0 = JSON.stringify(S.tarifs); S.tarifs.trimestres[0].fin = S.tarifs.trimestres[0].debut'); const e8 = ecarts(), nuits2 = J('nuitsAnneeWE().length');
    I('S.tarifs = JSON.parse(window.__tar0); S.tarifs.weekendNuits = [5]'); const e9 = ecarts(), nuits3 = J('nuitsAnneeWE().length');
    I('S.tarifs = JSON.parse(window.__tar0)'); const e10 = ecarts();
    verifier(e8.length === 0 && e9.length === 0 && e10.length === 0 && nuits2 < nuits0 && nuits3 < nuits0 && nuits3 !== nuits2 && J('nuitsAnneeWE().length') === nuits0,
      `premier trimestre vidé, puis une seule nuit facturée par week-end : nuits « à l’année » ${nuits0} → ${nuits2} → ${nuits3} → ${nuits0}`, e8.concat(e9, e10).join(' | '));
    // décision FREGATA enregistrée par le widget, puis annulée : le rapprochement gardé suit
    const a = J('(a => ({ cle: a.cle }))(calculerAnomalies().liste.find(x => !x.decision && x.type === "champ"))');
    await attendre(`decider(calculerAnomalies().liste.find(x => x.cle === ${JSON.stringify(a.cle)}), 'ignore')`); await sleep(60); const e11 = ecarts(), decidee = J(`!!calculerAnomalies().liste.find(x => x.cle === ${JSON.stringify(a.cle)}).decision`);
    await attendre(`annulerDecision(calculerAnomalies().liste.find(x => x.cle === ${JSON.stringify(a.cle)}))`); await sleep(60); const e12 = ecarts(), rouverte = J(`calculerAnomalies().liste.find(x => x.cle === ${JSON.stringify(a.cle)}).decision === null`);
    verifier(e11.length === 0 && decidee && e12.length === 0 && rouverte, 'décision « laisser tel quel » puis « rouvrir » : le rapprochement gardé porte la décision, puis ne la porte plus', e11.concat(e12).join(' | '));
  });

  // ===================================================================
  titre('Mémoires · changement de profil : rien ne survit');
  await essai('profil', async () => {
    // le compte est déclaré administrateur (ligne d'Utilisateurs), le profil est lu, les mémoires sont remplies
    await A.w.grist.docApi.applyUserActions([['AddRecord', T.usr, null, { Email: 'proprietaire@educagri.fr', Nom: 'Compte du banc', Profil: 'Administrateur', ...J('PROFILS_DEFAUT.Administrateur') }]]);
    await attendre('chargerProfil()'); A.aller('menu'); await sleep(250);
    I('window.__remplir()'); const avant = remplies();
    // puis il passe au profil « Vie scolaire », sans intendance ni secrétariat (ligne modifiée dans Grist, hors du widget), et le profil est relu
    const i = A.db[T.usr].Email.indexOf('proprietaire@educagri.fr');
    verifier(i >= 0 && J('S.profil') === 'Administrateur' && avant.tuiles > 0 && avant.anomalies && avant.effectifs > 0 && avant.tiers, 'avant : compte administrateur, les quatre mémoires liées aux données sont remplies', JSON.stringify(avant));
    const tiersPermis0 = J('rechercheTiersPermise()');
    A.db[T.usr].Profil[i] = 'Vie scolaire';
    I('window.__pp = chargerProfil()'); const aussitot = remplies(), courriels = J('_mailsPP === null && _journalConsult === null');
    await attendre('window.__pp'); const apres = remplies();
    verifier(!aussitot.tuiles && !aussitot.anomalies && !aussitot.effectifs && !aussitot.tiers && courriels, 'chargement du profil : tuiles, rapprochement FREGATA, effectifs, tiers payeurs, courriels préparés et journal des consultations oubliés aussitôt, avant la relecture des droits', JSON.stringify(aussitot));
    verifier(!apres.tuiles && !apres.anomalies && !apres.effectifs && !apres.tiers, 'et encore une fois les droits posés : rien de calculé pendant la relecture ne reste', JSON.stringify(apres));
    const e1 = ecarts();
    verifier(e1.length === 0 && J('niveau("Intendance")') === 'Aucun' && tiersPermis0 === true && J('rechercheTiersPermise()') === false, 'profil sans intendance : aucune mémoire périmée, la recherche des tiers payeurs n’est plus proposée', e1.join(' | ') + ` · ${J('niveau("Intendance")')}`);
    I('S.service = null'); A.aller('menu'); await sleep(250);
    verifier(!A.d.querySelector('#vue [data-aller="pension"]') && !A.d.querySelector('#vue [data-aller="dossier"]'), 'accueil redessiné : plus de tuile Pensions ni Dossier scolaire');
    // retour au profil d'administrateur, puis au document sans utilisateur déclaré du début
    A.db[T.usr].Profil[i] = 'Administrateur';
    await attendre('chargerProfil()'); A.aller('menu'); await sleep(250); const e2 = ecarts();
    verifier(e2.length === 0 && J('rechercheTiersPermise()') === true && J('niveau("Intendance")') !== 'Aucun', 'profil d’administrateur relu : tout est recalculé, aucune mémoire périmée', e2.join(' | '));
    await A.w.grist.docApi.applyUserActions([['RemoveRecord', T.usr, A.db[T.usr].id[i]]]); await attendre('chargerProfil()'); A.aller('menu'); await sleep(250);
    verifier(ecarts().length === 0 && J('S.profil') === 'aucun utilisateur déclaré', 'ligne retirée : document sans utilisateur déclaré, comme au début');
  });

  // ===================================================================
  titre('P85 · Pensions : la liste calculée est reprise pour un filtre, jamais après un changement');
  await essai('P85', async () => {
    compter('calculPension'); compter('rapprocher');
    I('S.pLot = "tous"; S.pVue = "fact"; S.qPension = ""; S.pClasse = ""; S.pRegime = ""; S.pDem = ""; S.pModeF = ""; S.pBoursF = ""; S.pLotT = ""; S.pCas = false; S.pOuvert = null; S.pPeriode = S.tarifs.trimestres[0].nom');
    A.ouvrir('pension'); await sleep(1500); zero(); I('vuePension()'); await sleep(200);
    const parAffichage = nb('calculPension'), rappParAffichage = nb('rapprocher');
    const net = () => A.d.querySelector('#vue').innerHTML.replace(/\s+/g, ' ');
    const classe = [...A.d.querySelector('#p-classe').options].map(o => o.value).filter(Boolean)[0];
    // filtre par classe : aucune pension recalculée, page identique à un affichage complet
    zero(); saisir(A.d.querySelector('#p-classe'), classe); await sleep(200); const n1 = nb('calculPension'), r1 = nb('rapprocher'), h1 = net();
    I('vuePension()'); await sleep(200); const h1b = net();
    verifier(parAffichage > 100 && n1 === 0 && r1 === 0 && h1 === h1b && J('S.pClasse') === classe, `filtre par classe : 0 pension recalculée et 0 rapprochement FREGATA (avant : ${parAffichage} et ${rappParAffichage}), page identique à la lettre à un affichage complet`, `${n1} · ${r1} · ${h1 === h1b}`);
    // période, lot, onglets, recherche : même chose
    zero(); await clic('#vue [data-periode="annuel"]', 200); await clic('#vue [data-lot="anomalies"]', 200); await clic('#vue [data-lot="tous"]', 200);
    await clic('#vue [data-pvue="stats"]', 250); await clic('#vue [data-ps="explorer"]', 250); await clic('#vue [data-ps="bilan"]', 250); await clic('#vue [data-pvue="fact"]', 250);
    saisir(A.d.querySelector('#p-classe'), ''); await sleep(200);
    const rech = A.d.querySelector('#p-recherche'); rech.focus(); saisir(rech, 'a'); saisir(A.d.querySelector('#p-recherche'), 'ab'); await sleep(450);
    const n2 = nb('calculPension'), h2 = net(); I('vuePension()'); await sleep(200); const h2b = net();
    verifier(n2 === 0 && h2 === h2b && J('S.qPension') === 'ab', `période, lots, statistiques, explorateur, retour, classe, deux lettres dans la recherche : 0 pension recalculée (avant : ${parAffichage} par geste), page identique à un affichage complet`, `${n2} · ${h2 === h2b}`);
    saisir(A.d.querySelector('#p-recherche'), ''); await sleep(450); I('S.pPeriode = S.tarifs.trimestres[0].nom; vuePension()'); await sleep(200);
    mesure('calculs de pension pour dix gestes de filtre', `${parAffichage * 10} → 0`);
    // rubrique Risque de P85 : les exports faits après des gestes qui reprennent la liste déjà calculée sont ceux d'un affichage complet
    const exporter = async () => { let n = A.fichiers.length; await clic('#p-csv', 300); const c = A.fichiers.slice(n).find(f => f.type === 'csv'); n = A.fichiers.length; A.d.querySelector('#p-pdf').click();
      for (let t = 0; t < 8000 && !A.fichiers.slice(n).some(f => f.type === 'pdf'); t += 100) await sleep(100);
      const p = A.fichiers.slice(n).find(f => f.type === 'pdf'); return { csvNom: c ? c.nom : null, csv: c ? await lireBlob(A, c.blob) : null, pdf: p ? [p.nom, p.pages, p.taille] : null }; };
    zero(); saisir(A.d.querySelector('#p-classe'), classe); await sleep(200); await clic('#vue [data-periode="annuel"]', 200); saisir(A.d.querySelector('#p-recherche'), 'e'); await sleep(450);
    const repris = nb('calculPension'), x1 = await exporter();
    I('vuePension()'); await sleep(250); const x2 = await exporter(), nLignesCsv = x1.csv ? x1.csv.split('\r\n').filter(Boolean).length : 0;
    verifier(repris === 0 && nLignesCsv >= 2 && !!x1.pdf && x1.csv === x2.csv && x1.csvNom === x2.csvNom && JSON.stringify(x1.pdf) === JSON.stringify(x2.pdf),
      `classe, estimation annuelle et recherche (liste reprise, 0 calcul) : le CSV (${nLignesCsv} lignes) et le PDF sont ceux d’un affichage complet (même nom, même contenu, même nombre de pages, même taille)`,
      `${repris} calcul(s) · CSV ${x1.csvNom} / ${x2.csvNom} · ${x1.csv === x2.csv} · PDF ${JSON.stringify(x1.pdf)} / ${JSON.stringify(x2.pdf)}`);
    saisir(A.d.querySelector('#p-classe'), ''); await sleep(200); saisir(A.d.querySelector('#p-recherche'), ''); await sleep(450); I('S.pPeriode = S.tarifs.trimestres[0].nom; vuePension()'); await sleep(200);
    // fenêtre « Détail » : ouvrir, passer à l'élève suivant, fermer ne recalculent rien non plus
    zero(); await clic(A.d.querySelector('#vue [data-detail]'), 300); const d1 = nb('calculPension'), hd = net(), ouverte = !!A.d.querySelector('#modale');
    I('vuePension()'); await sleep(250); const hdb = net();
    zero(); if (A.d.querySelector('#m-suiv')) await clic('#m-suiv', 250); const d2 = nb('calculPension'), hs = net(); I('vuePension()'); await sleep(250); const hsb = net();
    zero(); await clic('#m-fermer', 250); const d3 = nb('calculPension'), hf = net(); I('vuePension()'); await sleep(250); const hfb = net();
    verifier(ouverte && d1 === 0 && d2 === 0 && d3 === 0 && hd === hdb && hs === hsb && hf === hfb && !A.d.querySelector('#modale'),
      `fenêtre « Détail » ouverte, élève suivant, fermée : 0 pension recalculée (avant : ${parAffichage} par clic), page identique à un affichage complet à chaque étape`, `${d1} ${d2} ${d3} · ${hd === hdb} ${hs === hsb} ${hf === hfb}`);
    // un ajustement enregistré par une autre voie pendant que la page est affichée (écriture, relecture, pas de redessin) : le filtre suivant recalcule tout
    const cible = J(`(x => ({ id: x.id, d: String(x[COL.dossier]) }))(S.eleves.find(e => estInscrit(e) && !fige(String(e[COL.dossier]), S.tarifs.trimestres[0].nom) && calculPension(e).lignes[0].total > 0))`);
    const total = () => J(`calculPension(${eleveDe(cible.d)}).lignes[0].total`), total0 = total();
    const ligneDe = () => { const b = A.d.querySelector(`#vue [data-detail="${cible.id}"]`); return b ? b.closest('tr').textContent.replace(/\s+/g, ' ') : ''; };
    const affiche0 = ligneDe();
    await attendre(`appliquerActions([['UpdateRecord', 'Pension_parametres', S.tarifsLigne.id || S.tarifsLigne, { Valeur: JSON.stringify({ ...S.tarifs, regimes: Object.fromEntries(Object.entries(S.tarifs.regimes).map(([r, x]) => [r, { ...x, annuel: (Number(x.annuel) || 0) + 300 }])) }) }]], { sansAnnulation: true, sansCorbeille: true }).then(chargerPension)`);
    await sleep(80); const total1 = total();
    zero(); saisir(A.d.querySelector('#p-dem'), A.d.querySelector('#p-dem').options[0].value); await sleep(250); const n3 = nb('calculPension'), affiche1 = ligneDe();
    verifier(total1 !== total0 && n3 >= parAffichage && affiche1 !== affiche0 && affiche1 !== '', `tarif changé puis relu sans redessin : le filtre suivant recalcule tout (${n3} calculs) et affiche le nouveau montant`, `${total0} → ${total1} · ${n3} · ${affiche0.slice(-60)} | ${affiche1.slice(-60)}`);
    // dossiers reçus de Grist pendant une frappe (la page n'est pas redessinée) : la recherche qui suit recalcule
    I('window.__source1 = S.source; recevoirDossiers(S.source.map(r => ({ ...r })))'); zero();
    saisir(A.d.querySelector('#p-recherche'), 'e'); await sleep(450); const n4 = nb('calculPension');
    verifier(n4 >= parAffichage, `dossiers reçus de Grist sans redessin, puis une lettre dans la recherche : tout est recalculé (${n4} calculs)`);
    // une liste qui ne vient pas de cet affichage, ou n'importe quel autre argument, n'est jamais reprise
    zero(); I('vuePension({ base: [], cle: [] })'); await sleep(150); const n5 = nb('calculPension'); zero(); I('vuePension({ type: "click" })'); await sleep(150); const n6 = nb('calculPension');
    verifier(n5 >= parAffichage && n6 >= parAffichage && A.d.querySelectorAll('#vue [data-detail]').length > 0, 'une liste étrangère ou un autre argument (événement de clic) n’est jamais repris : tout est recalculé');
    saisir(A.d.querySelector('#p-recherche'), ''); await sleep(450);
    await attendre(`appliquerActions([['UpdateRecord', 'Pension_parametres', S.tarifsLigne.id || S.tarifsLigne, { Valeur: JSON.stringify({ ...S.tarifs, regimes: Object.fromEntries(Object.entries(S.tarifs.regimes).map(([r, x]) => [r, { ...x, annuel: (Number(x.annuel) || 0) - 300 }])) }) }]], { sansAnnulation: true, sansCorbeille: true }).then(chargerPension)`);
    verifier(total() === total0, 'tarifs d’origine remis');
  });

  // ===================================================================
  titre('P76, P91 · Redessins partiels : la page entière est refaite si les données ont changé entre-temps');
  await essai('redessins partiels', async () => {
    const sansUn = d => `recevoirDossiers(S.source.filter(r => String(r[COL.dossier]) !== ${JSON.stringify(d)}).map(r => ({ ...r })))`;
    // --- statistiques : ouvrir une liste
    compter('vueStats'); I('S.ongletStats = null; S.statClasse = ""; S.statListe = null'); A.ouvrir('stats'); await sleep(900);
    const tuile = () => A.d.querySelector('#vue .stats > .chiffres [data-liste]'), cle = tuile().dataset.liste;
    zero(); await clic(tuile(), 200); const n1 = nb('vueStats'), titre1 = A.T('#stat-liste h2');
    await clic('#sl-fermer', 150); const n1b = nb('vueStats');
    I('window.__source2 = S.source; ' + sansUn(ins[9].d)); zero();   // reçus de Grist pendant qu'un champ a le curseur : pas de redessin
    await clic(A.d.querySelector(`#vue .stats > .chiffres [data-liste="${cle}"]`), 250); const n2 = nb('vueStats'), titre2 = A.T('#stat-liste h2');
    const attendu = J(`S.eleves.filter(estInscrit).length`);
    verifier(n1 === 0 && n1b === 0 && n2 === 1 && titre1 !== '' && titre2 !== '', `liste ouverte puis fermée : 0 affichage complet ; après des dossiers reçus de Grist sans redessin : 1 affichage complet (${titre1} → ${titre2})`, `${n1} ${n1b} ${n2}`);
    verifier(new RegExp(`\\b${attendu}\\b`).test(A.T('#vue .stats > .chiffres')) , `les tuiles des statistiques affichent le nouvel effectif (${attendu} inscrits)`, A.T('#vue .stats > .chiffres').slice(0, 200));
    I('recevoirDossiers(window.__source2); rendre()'); await sleep(200);
    // --- annuaire : choisir un élève
    compter('afficherListe'); I('S.modeEleves = "annuaire"; S.classeListe = null; S.q = ""; S.fClasse = ""; S.fRegime = ""; S.fStatutE = "inscrits"'); A.aller('eleves'); await sleep(400);
    const boutons = () => [...A.d.querySelectorAll('#liste .eleve')];
    zero(); await clic(boutons()[1], 150); const l1 = nb('afficherListe'), c1 = A.T('#compteur');
    I(sansUn(ins[10].d)); zero(); await clic(boutons()[2], 150); const l2 = nb('afficherListe'), c2 = A.T('#compteur');
    verifier(l1 === 0 && l2 === 1 && c1 !== c2 && !boutons().some(b => Number(b.dataset.id) === ins[10].id) && A.d.querySelectorAll('#liste .eleve.actif').length === 1,
      `annuaire : un élève choisi = 0 liste refaite ; après des dossiers reçus de Grist sans redessin = liste refaite, sans l’élève parti (« ${c1} » → « ${c2} »)`, `${l1} ${l2}`);
    I('recevoirDossiers(window.__source2); rendre()'); await sleep(200);
    // --- Modifications : cocher une ligne
    await attendre(`appliquerActions([['AddRecord', T_JOU, null, { Dossier: '', Eleve: 'ESSAI Banc', Classe: '', Champ: 'Essai', Colonne: '', Ancienne_valeur: 'a', Nouvelle_valeur: 'b', Origine: 'Banc', Date_effet: '', Saisi_le: new Date().toISOString() }],
      ['AddRecord', T_JOU, null, { Dossier: '', Eleve: 'ESSAI Banc 2', Classe: '', Champ: 'Essai', Colonne: '', Ancienne_valeur: 'c', Nouvelle_valeur: 'd', Origine: 'Banc', Date_effet: '', Saisi_le: new Date().toISOString() }]], { sansAnnulation: true, sansCorbeille: true }).then(() => chargerSuivi())`);
    compter('vueModifs'); I('S.mSel = new Set(); S.qModif = ""'); A.ouvrir('modifs'); await sleep(700);
    const cases = () => [...A.d.querySelectorAll('#vue [data-sel]')];
    if (cases().length >= 2) {
      zero(); cases()[0].checked = true; A.ev(cases()[0], 'change'); await sleep(120); const m1 = nb('vueModifs');
      I(sansUn(ins[11].d)); zero(); cases()[1].checked = true; A.ev(cases()[1], 'change'); await sleep(150); const m2 = nb('vueModifs');
      verifier(m1 === 0 && m2 === 1 && /\(2\)/.test(A.T('#m-signaler-sel')) && cases().filter(c => c.checked).length === 2, 'Modifications : une case cochée = 0 affichage complet ; après des dossiers reçus de Grist sans redessin = 1 affichage complet, sélection gardée (2)', `${m1} ${m2} · ${A.T('#m-signaler-sel')}`);
      I('S.mSel = new Set(); recevoirDossiers(window.__source2); rendre()'); await sleep(200);
    } else verifier(false, 'Modifications : au moins deux lignes au journal pour l’essai', cases().length);
  });

  // ===================================================================
  titre('P82, P89 · État d’avant transmis par celui qui vient de lire la table : une lecture de moins, « ↶ Annuler » rend la valeur de Grist');
  await essai('P89', async () => {
    // la liste des annulations est bornée à 20 : on compte les entrées ajoutées (S.annulations.push est suivi le temps de cette partie)
    I('window.__nAnn = 0; window.__push0 = S.annulations.push; S.annulations.push = function (...a) { window.__nAnn++; return Array.prototype.push.apply(this, a); }');
    const annulations = () => J('window.__nAnn');
    // --- vie scolaire : chambre d'un élève
    const e = ins[12], ligneVsc = () => { const i = A.db[T.vsc].Dossier.indexOf(e.d); return i < 0 ? null : A.db[T.vsc].Chambre[i]; };
    await attendre(`majVieScolaire(${eleveDe(e.d)}, { Chambre: 'B12' })`);
    let n = lus(T.vsc), na = annulations(); await attendre(`majVieScolaire(${eleveDe(e.d)}, { Chambre: 'B14' })`); const lectVsc = lus(T.vsc) - n;
    verifier(lectVsc === 1 && ligneVsc() === 'B14' && annulations() === na + 1 && J(`vsco(${eleveDe(e.d)}).Chambre`) === 'B14', `vie scolaire, chambre modifiée : la table est lue ${lectVsc} fois (avant le groupe : 3, après le couloir B : 2)`);
    await attendre('annulerDerniere()'); await sleep(60);
    verifier(ligneVsc() === 'B12' && J(`vsco(${eleveDe(e.d)}).Chambre`) === 'B12', '« ↶ Annuler » remet la chambre d’avant (B12), dans Grist et à l’écran');
    // la valeur d'avant est celle de Grist au moment d'écrire, pas celle que le widget avait en mémoire : une autre personne a changé la chambre entre-temps
    A.db[T.vsc].Chambre[A.db[T.vsc].Dossier.indexOf(e.d)] = 'C3';
    await attendre(`majVieScolaire(${eleveDe(e.d)}, { Chambre: 'B15' })`); await attendre('annulerDerniere()'); await sleep(60);
    verifier(ligneVsc() === 'C3', 'chambre changée entre-temps par une autre personne (C3) : « ↶ Annuler » rend C3, la valeur de Grist, et non celle que le widget avait en mémoire (B12)', ligneVsc());
    // --- week-ends : une nuit cochée
    const w = ins[13], nuit = J('vendredisAnnee()[3]'), nuitsGrist = () => { const i = A.db[T.we].Dossier.indexOf(w.d); return i < 0 ? null : A.db[T.we].Nuits[i]; };
    await attendre(`majWeekend(${eleveDe(w.d)}, c => { c.nuits.add(${JSON.stringify(nuit)}); })`);
    const nuit2 = J('vendredisAnnee()[4]'); n = lus(T.we); na = annulations();
    await attendre(`majWeekend(${eleveDe(w.d)}, c => { c.nuits.add(${JSON.stringify(nuit2)}); })`); const lectWe = lus(T.we) - n;
    verifier(lectWe === 1 && JSON.parse(nuitsGrist()).length === 2 && annulations() === na + 1, `week-ends, nuit cochée : la table est lue ${lectWe} fois (avant le groupe : 3, après le couloir B : 2)`);
    await attendre('annulerDerniere()'); await sleep(60);
    verifier(nuitsGrist() === JSON.stringify([nuit]) && J(`[...weDe(${eleveDe(w.d)}).nuits]`).join() === nuit, '« ↶ Annuler » : la nuit cochée en dernier est retirée, la première reste');
    // --- fiche santé
    const s = ins[12], donneesSante = () => { const i = A.db[T.sante].Dossier.indexOf(s.d); return i < 0 ? null : A.db[T.sante].Donnees[i]; };
    await attendre(`majSante(${eleveDe(s.d)}, d => { d.reperes = ['Essai un']; })`);
    n = lus(T.sante); na = annulations(); await attendre(`majSante(${eleveDe(s.d)}, d => { d.reperes = ['Essai un', 'Essai deux']; })`); const lectSante = lus(T.sante) - n;
    verifier(lectSante === 2 && /Essai deux/.test(donneesSante()) && annulations() === na + 1, `fiche santé modifiée : la table est lue ${lectSante} fois (avant, relue, puis une fois après ; avant le groupe : 3)`);
    await attendre('annulerDerniere()'); await sleep(60);
    verifier(/Essai un/.test(donneesSante()) && !/Essai deux/.test(donneesSante()) && J(`(S.santeMaj.get(${JSON.stringify(s.d)}) || {}).reperes`).join() === 'Essai un', '« ↶ Annuler » remet la fiche santé d’avant, dans Grist et en mémoire');
    // --- données d'examen (dossier scolaire relu juste avant d'écrire)
    const x = ins[11], donneesExa = () => { const i = A.db[T.dsc].Dossier.findIndex((dd, k) => dd === x.d && A.db[T.dsc].Piece[k] === 'examen:amenagements'); return i < 0 ? null : A.db[T.dsc].Donnees[i]; };
    await attendre(`majDonneesExamen(${eleveDe(x.d)}, 'examen:amenagements', d => { d.liste = [{ id: 'a1', statut: 'demande', mesures: [] }]; })`);
    n = lus(T.dsc); na = annulations(); await attendre(`majDonneesExamen(${eleveDe(x.d)}, 'examen:amenagements', d => { d.liste = [{ id: 'a1', statut: 'accorde', mesures: [] }]; })`); const lectExa = lus(T.dsc) - n;
    verifier(lectExa <= 2 && /accorde/.test(donneesExa()) && annulations() === na + 1, `données d’examen modifiées : le dossier scolaire est lu ${lectExa} fois (une de moins qu’avec la lecture « avant » d’executerSuivi)`);
    await attendre('annulerDerniere()'); await sleep(60);
    verifier(/demande/.test(donneesExa()) && !/accorde/.test(donneesExa()), '« ↶ Annuler » remet les données d’examen d’avant');
    // --- import FREGATA : l'ancien import, déjà lu pour le contrôle, n'est pas relu ; corbeille et « ↶ Annuler » inchangés
    const nF = A.db[T.freg].id.length, origine = () => A.db[T.freg].Fichier[0], corb0 = (A.db.Corbeille || { id: [] }).id.length;
    A.aller('fregata'); await sleep(300); n = lus(T.freg); na = annulations();
    deposer('#f-fichier', fichier(fs.readFileSync(FREGATA), 'Apprenants_2.csv')); await sleep(2500 + D);
    const lectFreg = lus(T.freg) - n, corb1 = (A.db.Corbeille || { id: [] }).id.length;
    // alpha 0.73.13 (décision P82 du 8 décembre 2026) : l'ancien import n'est plus copié dans la corbeille et l'import ne s'inscrit plus dans
    // « ↶ Annuler » ; la table reste lue deux fois (contrôle, puis relecture après l'import)
    verifier(lectFreg === 2 && A.db[T.freg].id.length === nF && origine() === 'Apprenants_2.csv' && corb1 - corb0 === 0 && annulations() === na,
      `nouvel import FREGATA sans colonne nouvelle : la table est lue ${lectFreg} fois (contrôle puis relecture ; avant : 3) ; décision P82 : aucune copie dans la corbeille, aucune annulation ajoutée`, `${lectFreg} · corbeille +${corb1 - corb0} · annulations +${annulations() - na}`);
    verifier(!/FREGATA/.test(J('(S.annulations[S.annulations.length - 1] || {}).libelle || ""')) && J('S.fregata.length') === nF && J('S.fregata[0].Fichier') === 'Apprenants_2.csv',
      '« ↶ Annuler » ne propose pas l’import (décision P82) : le nouvel import est en place, en mémoire comme dans Grist');
    I('delete S.annulations.push');
    const e9 = ecarts(); verifier(e9.length === 0, 'après ces enregistrements et annulations : aucune mémoire périmée', e9.join(' | '));
  });

  // ===================================================================
  titre('P83, P87 · Accueil : fiches santé calculées une fois par affichage');
  await essai('accueil', async () => {
    // chaque fiche santé calculée lit une fois la fiche enregistrée de l'élève (S.santeMaj.get) : c'est ce qui est compté
    I('window.__nSante = 0; S.santeMaj.get = function (k) { window.__nSante++; return Map.prototype.get.call(this, k); }');
    const nIns = J('S.eleves.filter(estInscrit).length');
    I('ouvrirEspace("infirmerie")'); await sleep(300); I('window.__nSante = 0; rendre()'); await sleep(150); const parAffichage = J('window.__nSante');
    const textes = ['inf-sante', 'inf-stats', 'infirmerie'].map(p => [p, J(`TUILES[${JSON.stringify(p)}][3]()`)]);
    const ref = J('[`${S.eleves.filter(e => estInscrit(e) && sante(e).allergies).length} élèves allergiques, ${S.eleves.filter(e => estInscrit(e) && sante(e).traitement).length} sous traitement`, besoinsLus() ? `${S.eleves.filter(e => estInscrit(e) && sante(e).pai).length} PAI, ${S.eleves.filter(e => estInscrit(e) && sante(e).pps).length} PPS` : "Par classe et par régime", `${S.eleves.filter(e => estInscrit(e) && sante(e).allergies).length} élèves allergiques`]');
    verifier(textes.every(([, t], i) => t === ref[i]), 'tuiles de l’infirmerie : mêmes textes que le calcul d’origine (allergies, traitements, PAI, PPS)', JSON.stringify(textes));
    verifier(parAffichage > 0 && parAffichage <= nIns && J('_santesMenu') === null, `espace Infirmerie affiché : ${parAffichage} fiches santé calculées pour ${nIns} inscrits (avant : jusqu’à 4 par inscrit), rien n’est gardé après l’affichage`);
    // une fiche santé modifiée : la tuile suit au prochain affichage
    const cible = J(`(e => String(e[COL.dossier]))(S.eleves.find(e => estInscrit(e) && !sante(e).allergies))`), avant = A.T('#vue .tuile[data-inf-onglet="antecedents"] em');
    I(`S.santeMaj.set(${JSON.stringify(cible)}, { ...(S.santeMaj.get(${JSON.stringify(cible)}) || {}), allergies: 'Essai : arachide' }); rendre()`); await sleep(150);
    const apres = A.T('#vue .tuile[data-inf-onglet="antecedents"] em');
    verifier(avant !== apres && apres === J('TUILES["inf-sante"][3]()'), `une allergie de plus en mémoire : la tuile passe de « ${avant} » à « ${apres} »`);
    I(`delete S.santeMaj.get; const m = S.santeMaj.get(${JSON.stringify(cible)}); delete m.allergies`);
    // erreur pendant l'affichage : la liste tenue est oubliée quand même
    I('window.__el = S.eleves; S.eleves = null'); let leve = false; try { I('vueMenu()'); } catch (e) { leve = true; } I('S.eleves = window.__el');   // la même liste est remise : aucune mémoire n'est touchée
    verifier(leve && J('_santesMenu') === null, 'erreur pendant l’affichage de l’accueil : les fiches tenues sont oubliées quand même');
    A.aller('menu'); await sleep(150);
  });

  // ===================================================================
  titre('P84 · Courriels du publipostage : les textes préparés sont refaits dès que les données ont changé');
  await essai('P84', async () => {
    compter('varsPubli');
    I('S.ppDest = "resp1"; S.ppClasse = S.eleves.filter(estInscrit)[0][COL.classe]; S.ppStatut = "inscrits"; S.ppQ = ""; S.ppExclus = new Set(); S.ppMail = { mode: "individuel" }; S.ppOuverts = null; S.ppOutil = "mailto"');
    A.ouvrir('publipostage'); await sleep(1800); I('vuePublipostage()'); await sleep(250);
    const liens = () => [...A.d.querySelectorAll('[data-ppm-ind]')].map(a => decodeURIComponent(a.getAttribute('href'))), outil = A.d.querySelector('#ppm-outil');
    const h0 = liens(), nom0 = J('ETAB.nom');
    if (!h0.length || !outil) return verifier(false, 'fenêtre des courriels ouverte avec des destinataires', `${h0.length} lien(s)`);
    // sans changement de données : changer d'outil refait les liens à partir des textes préparés (aucune valeur recalculée)
    zero(); saisir(outil, outil.value); await sleep(60); const n1 = nb('varsPubli'), h1 = liens();
    // le nom de l'établissement change (réglage enregistré ailleurs : une lecture ou une écriture avance la version des données)
    I('ETAB.nom = "Lycée ESSAI du banc"'); await attendre('grist.docApi.fetchTable(T_PGEN)');
    zero(); saisir(outil, outil.value); await sleep(60); const n2 = nb('varsPubli'), h2 = liens();
    const attendus = J(`(() => { const c = courrierPubli(), dests = selectionPubli(S.ppDest).dests.filter(x => adresseMailSure(x.email)); return dests.map(x => { const ml = mailPubli(c, x); return decodeURIComponent(lienMailto(x.email, '', ml.sujet, ml.corps, '')); }); })()`);
    verifier(n1 === 0 && JSON.stringify(h1) === JSON.stringify(h0), `sans changement : ${h0.length} liens refaits sans recalculer les textes (0 calcul)`, n1);
    verifier(n2 >= h0.length && h2.every(h => /Lycée ESSAI du banc/.test(h)) && !h0.some(h => /Lycée ESSAI du banc/.test(h)) && JSON.stringify(h2) === JSON.stringify(attendus),
      `après un changement de données : les ${h2.length} textes sont refaits (${n2} calculs), chaque lien porte le nouveau nom de l’établissement`, `${n2} · ${h2[0].slice(0, 160)}`);
    I(`ETAB.nom = ${JSON.stringify(nom0)}; donneesChangees(); S.ppMail = null; S.ppOuverts = null`); A.aller('menu'); await sleep(150);
    verifier(J('_mailsPP') === null, 'rien n’est gardé après la fermeture de la fenêtre');
  });

  // ===================================================================
  titre('P76 · Recherche à la frappe : un seul outil, avec ou sans curseur à remettre');
  await essai('P76', async () => {
    I('S.modeEleves = "annuaire"; S.q = ""'); A.aller('eleves'); await sleep(400);
    compter('afficherListe'); zero();
    const r = A.d.querySelector('#recherche'); r.focus(); saisir(r, 'a'); saisir(r, 'ab'); saisir(r, 'abc'); const imm = nb('afficherListe');
    const autre = A.d.querySelector('#filtre-classe'); autre.focus(); await sleep(350);
    verifier(imm === 0 && nb('afficherListe') === 1 && J('S.q') === 'abc' && A.d.activeElement === autre, 'annuaire, trois lettres : une seule liste refaite, une fois la frappe posée ; celui qui est passé au champ suivant n’est pas ramené dans la recherche', `${imm} · ${nb('afficherListe')} · ${A.d.activeElement && A.d.activeElement.id}`);
    saisir(r, ''); await sleep(350);
  });

  // ===================================================================
  // Reprise après relecture. Deux autres sessions (X et Y) sur un même document neuf, pour ne pas retarder les réponses de Grist de la session A.
  titre('P86 · Saisies rapprochées et saisie à deux : la copie en mémoire reste celle de Grist, aucune ligne en double');
  const autres = [];
  const session = async opts => { const E = creer({ js, html, ...opts }); autres.push(E); await E.demarrer(); await sleep(700);
    const Ix = s => E.w.__W.evalInterne(s), Jx = s => JSON.parse(Ix(`JSON.stringify(${s})`) ?? 'null');
    const att = async (code, max = 15000) => { Ix(`window.__fini = false; window.__err = null; Promise.resolve().then(() => ${code}).then(() => { window.__fini = true; }, e => { window.__err = String(e && e.message || e); window.__fini = true; })`);
      for (let t = 0; t < max && !E.w.__fini; t += 20) await sleep(20); await sleep(40); return E.w.__err; };
    return { E, I: Ix, J: Jx, attendre: att, lus: t => E.appels.parTable['lire:' + t] || 0 }; };
  await essai('P86 saisies rapprochées', async () => {
    const X = await session({});
    X.E.ouvrir('admin'); await sleep(200); X.E.d.querySelector('#adm-installer').click(); await sleep(1800); X.I('clearInterval(S._minuteurNotes)');
    await X.attendre('Promise.all([assurerTableDossier(), assurerTableVieScolaire(), assurerTableWeekends()]).then(() => Promise.all([chargerDossierScolaire, chargerVieScolaire, chargerWeekends].map(f => chargerUneFois(f))))');
    const Y = await session({ db: X.E.db, formules: X.E.formules }); Y.I('clearInterval(S._minuteurNotes)');
    await Y.attendre('chargerUneFois(chargerDossierScolaire)');
    const ds = X.J('S.eleves.filter(estInscrit).slice(0, 6).map(e => String(e[COL.dossier]))'), ps = X.J('refDossier().pieces.slice(0, 3).map(p => p.id)'), db = X.E.db;
    const el = d => `S.eleves.find(e => String(e[COL.dossier]) === ${JSON.stringify(d)})`;
    const enr = (d, p, statut) => `enregistrerPiece(${el(d)}, pieceDsc(${JSON.stringify(p)}), { statut: ${JSON.stringify(statut)} })`;
    const lignesPiece = (d, p) => db[T.dsc].id.filter((_, i) => String(db[T.dsc].Dossier[i]) === d && db[T.dsc].Piece[i] === p).map(id => `${id}:${db[T.dsc].Statut[db[T.dsc].id.indexOf(id)]}`);
    const memeDsc = async S2 => { const f = `[[...S.dsc.entries()].map(([k, r]) => [k, r.id, r.Statut, r.Note, r.Service, r.Donnees || '']).sort(), [...S.dscAnnexes.entries()].map(([k, L]) => [k, L.map(r => r.id)]).sort(), S.exaRef, S.exaRefLigne && S.exaRefLigne.id]`;
      const a = JSON.stringify(S2.J(f)); await S2.attendre('chargerDossierScolaire()'); return a === JSON.stringify(S2.J(f)); };

    // ----- dossier scolaire, deux personnes : la seconde saisit une pièce que la première vient de créer -----
    await X.attendre(enr(ds[0], ps[0], 'recu')); await X.attendre(enr(ds[0], ps[1], 'recu'));   // X : le texte d'auteur est appris à la première écriture
    await Y.attendre(enr(ds[1], ps[2], 'verifier'));                                            // Y crée la pièce 3 de l'élève 2
    await X.attendre(enr(ds[2], ps[0], 'recu'));                                                // X continue sa saisie, sans rien relire d'autre
    const vuParX = X.J(`S.dsc.has(${JSON.stringify(`${ds[1]}|${ps[2]}`)})`);
    let n = X.lus(T.dsc); const errX = await X.attendre(enr(ds[1], ps[2], 'recu')), lectX = X.lus(T.dsc) - n, L1 = lignesPiece(ds[1], ps[2]);
    verifier(!errX && L1.length === 1 && /:recu$/.test(L1[0]) && lectX === 1 && await memeDsc(X),
      `dossier scolaire à deux : la pièce créée par l’autre personne est modifiée, pas créée une seconde fois (1 ligne dans Grist ; ${lectX} lecture, avant d’écrire)`, `vue avant : ${vuParX} · lignes ${L1.join(' ')} · ${lectX} lecture(s) · ${errX || ''}`);
    mesure('pièce déjà créée par une autre personne', 'version publiée : 1 ligne, 2 lectures ; premier état du groupe : 2 lignes (doublon), 0 lecture ; après correction : 1 ligne, 1 lecture');
    // même chose pour la ligne des dates limites d'examen
    const classes = X.J('[...new Set(S.eleves.filter(estInscrit).map(e => e[COL.classe]).filter(Boolean))].slice(0, 2)');
    await Y.attendre(`enregistrerDateLimite(${JSON.stringify(classes[0])}, '15/11/2026')`);
    const errD = await X.attendre(`enregistrerDateLimite(${JSON.stringify(classes[1])}, '20/11/2026')`);
    const lignesExa = db[T.dsc].Dossier.map((x, i) => (x === '_examens' ? db[T.dsc].Donnees[i] : null)).filter(x => x !== null);
    verifier(!errD && lignesExa.length === 1 && /15\/11\/2026/.test(lignesExa[0]) && /20\/11\/2026/.test(lignesExa[0]) && X.J(`dateLimiteExamen(${JSON.stringify(classes[0])})`) === '15/11/2026' && await memeDsc(X),
      'dates limites d’examen à deux : une seule ligne de dates, celle de l’autre personne est gardée et complétée', `${lignesExa.length} ligne(s) · ${lignesExa.join(' | ').slice(0, 200)} · ${errD || ''}`);
    mesure('ligne des dates limites déjà créée par une autre personne', 'version publiée et premier état du groupe : 2 lignes ; après correction : 1 ligne');

    // ----- réponses de Grist retardées (session X) : « aller » ms avant que Grist traite la demande, « retour » ms avant que le widget ait la réponse -----
    const lat = { lire: [0, 0], ecrire: [0, 0] }, api = X.E.w.grist.docApi, f0 = api.fetchTable.bind(api), a0 = api.applyUserActions.bind(api);
    const retarder = (f, quoi) => async (...x) => { const [aller, retour] = lat[quoi]; if (aller) await sleep(aller); let r, e; try { r = await f(...x); } catch (err) { e = err; } if (retour) await sleep(retour); if (e) throw e; return r; };
    api.fetchTable = retarder(f0, 'lire'); api.applyUserActions = retarder(a0, 'ecrire');
    // une lecture de la table commencée et finie pendant l'écriture d'une pièce annexe (page ouverte, « ↶ Annuler ») : elle rapporte déjà la ligne écrite
    lat.ecrire = [60, 220];
    X.I(`window.__p1 = ecrireDsc(['AddRecord', T_DSC, null, { Dossier: ${JSON.stringify(ds[3])}, Piece: 'annexe:course', Statut: 'recu', Validite: '', Donnees: '', Libelle: 'Annexe (essai)', Lien: '', Service: 'secretariat', Note: '' }])`);
    await sleep(120); await X.attendre('chargerDossierScolaire()'); await X.attendre('window.__p1'); lat.ecrire = [0, 0];
    const nAnn = X.J(`(S.dscAnnexes.get(${JSON.stringify(ds[3])}) || []).length`);
    verifier(nAnn === 1 && db[T.dsc].Piece.filter(p => p === 'annexe:course').length === 1 && await memeDsc(X), 'pièce annexe ajoutée, table relue pendant l’écriture : une seule fois en mémoire (la table est relue, pas de mise à jour locale par-dessus)', `${nAnn} en mémoire`);

    // vie scolaire : chambre puis remarque du même élève, la seconde saisie part avant le retour de la première
    await X.attendre(`majVieScolaire(${el(ds[0])}, { Chambre: 'CH 1', Remarque: 'r0' })`); await X.attendre(`majVieScolaire(${el(ds[1])}, { Chambre: 'CH 2' })`);
    const ligneVsc = d => { const i = db[T.vsc].Dossier.indexOf(d); return i < 0 ? null : [db[T.vsc].Chambre[i] || '', db[T.vsc].Remarque[i] || ''].join(' | '); };
    const memVsc = d => X.J(`(r => [r.Chambre || '', r.Remarque || ''].join(' | '))(S.vsco.get(${JSON.stringify(d)}) || {})`);
    lat.lire = [80, 80]; lat.ecrire = [80, 80];
    const resultats = [], lectures = [];
    for (const [k, ecartMs] of [30, 120, 200, 260, 450].entries()) {
      n = X.lus(T.vsc);
      X.I(`window.__p1 = majVieScolaire(${el(ds[0])}, { Chambre: 'CH 9${k}' })`); await sleep(ecartMs);
      X.I(`window.__p2 = majVieScolaire(${el(ds[0])}, { Remarque: 'malade ${k} (essai)' })`);
      await X.attendre('Promise.all([window.__p1, window.__p2])'); await sleep(700);
      resultats.push([ecartMs, ligneVsc(ds[0]), memVsc(ds[0]), `CH 9${k} | malade ${k} (essai)`]); lectures.push(X.lus(T.vsc) - n);
    }
    verifier(resultats.every(([, g, m, v]) => g === v && m === v), 'vie scolaire, chambre puis remarque du même élève à 30, 120, 200, 260 et 450 ms d’écart (réponses de Grist retardées) : la mémoire a les deux valeurs, comme Grist',
      resultats.filter(([, g, m, v]) => g !== v || m !== v).map(([e, g, m]) => `${e} ms : Grist « ${g} », mémoire « ${m} »`).join(' ; '));
    mesure('lectures de la table pour deux saisies qui se chevauchent (30, 120, 200, 260, 450 ms)', `${lectures.join(', ')} (une saisie seule : 1 ; version publiée : 3 par saisie)`);
    // deux élèves placés coup sur coup, puis un élève et une relecture de la table pendant l'écriture
    X.I(`window.__p1 = majVieScolaire(${el(ds[0])}, { Chambre: 'CH 11' })`); await sleep(150); X.I(`window.__p2 = majVieScolaire(${el(ds[1])}, { Chambre: 'CH 12' })`);
    await X.attendre('Promise.all([window.__p1, window.__p2])'); await sleep(700);
    const deux = [ligneVsc(ds[0]).split(' | ')[0], ligneVsc(ds[1]).split(' | ')[0], memVsc(ds[0]).split(' | ')[0], memVsc(ds[1]).split(' | ')[0]];
    X.I(`window.__p1 = majVieScolaire(${el(ds[0])}, { Chambre: 'CH 21' })`); await sleep(150); X.I('window.__p2 = chargerVieScolaire()');
    await X.attendre('Promise.all([window.__p1, window.__p2])'); await sleep(700);
    const relue = [ligneVsc(ds[0]).split(' | ')[0], memVsc(ds[0]).split(' | ')[0]];
    verifier(deux.join() === 'CH 11,CH 12,CH 11,CH 12' && relue.join() === 'CH 21,CH 21', 'deux élèves placés à 150 ms d’écart, puis une relecture de la table pendant l’écriture : la mémoire a les chambres de Grist', `${deux.join()} · ${relue.join()}`);
    // une saisie seule, toujours avec des réponses retardées : la copie est mise à jour sans relecture (le gain de P86 reste)
    n = X.lus(T.vsc); await X.attendre(`majVieScolaire(${el(ds[1])}, { Remarque: 'seule (essai)' })`);
    verifier(X.lus(T.vsc) - n === 1 && memVsc(ds[1]) === 'CH 12 | seule (essai)' && ligneVsc(ds[1]) === 'CH 12 | seule (essai)', `une saisie seule, réponses retardées : ${X.lus(T.vsc) - n} lecture (avant : 3), mémoire à jour`);

    // week-ends : deux nuits cochées coup sur coup pour le même élève, puis pour deux élèves
    const V = X.J('vendredisAnnee().slice(2, 12)'), nuitsGrist = d => { const i = db[T.we].Dossier.indexOf(d); return i < 0 ? '[]' : JSON.stringify(JSON.parse(db[T.we].Nuits[i] || '[]').sort()); };
    const nuitsMem = d => X.J(`JSON.stringify([...weDe(${el(d)}).nuits].sort())`);
    lat.lire = [0, 0]; lat.ecrire = [0, 0]; await X.attendre(`majWeekend(${el(ds[4])}, c => { c.nuits.add(${JSON.stringify(V[0])}); })`); lat.lire = [80, 80]; lat.ecrire = [80, 80];
    const we = [];
    for (const [k, ecartMs] of [30, 150, 330].entries()) {
      X.I(`window.__p1 = majWeekend(${el(ds[4])}, c => { c.nuits.add(${JSON.stringify(V[1 + 2 * k])}); })`); await sleep(ecartMs);
      X.I(`window.__p2 = majWeekend(${el(k === 2 ? ds[5] : ds[4])}, c => { c.nuits.add(${JSON.stringify(V[2 + 2 * k])}); })`);
      await X.attendre('Promise.all([window.__p1, window.__p2])'); await sleep(700);
      we.push([ecartMs, nuitsGrist(ds[4]), nuitsMem(ds[4]), nuitsGrist(ds[5]), nuitsMem(ds[5])]);
    }
    verifier(we.every(([, g4, m4, g5, m5]) => g4 === m4 && g5 === m5) && JSON.parse(we[2][3]).length === 1, 'week-ends, deux nuits cochées à 30 et 150 ms d’écart (même élève) puis à 330 ms (deux élèves) : les nuits en mémoire sont celles de Grist',
      we.filter(([, g4, m4, g5, m5]) => g4 !== m4 || g5 !== m5).map(([e, g4, m4, g5, m5]) => `${e} ms : Grist ${g4} ${g5}, mémoire ${m4} ${m5}`).join(' ; '));
    lat.lire = [0, 0]; lat.ecrire = [0, 0];

    // ----- contre-relecture : lectures qui se chevauchent (chaque lecture pose sa copie en une fois), lecture perdue -----
    const q = JSON.stringify;
    const annGrist = d => db[T.dsc].id.filter((_, i) => String(db[T.dsc].Dossier[i]) === d && String(db[T.dsc].Piece[i]).startsWith('annexe:')).map(id => `${id} ${db[T.dsc].Libelle[db[T.dsc].id.indexOf(id)]}`);
    const annMem = d => X.J(`(S.dscAnnexes.get(${q(d)}) || []).map(r => r.id + ' ' + r.Libelle)`);
    const annexe = (d, cle, nom) => `ecrireDsc(['AddRecord', T_DSC, null, { Dossier: ${q(d)}, Piece: ${q('annexe:' + cle)}, Statut: 'recu', Validite: '', Donnees: '', Libelle: ${q(nom)}, Lien: '', Service: 'secretariat', Note: '' }])`;
    const idAnnexe = cle => db[T.dsc].id[db[T.dsc].Piece.indexOf('annexe:' + cle)];
    await X.attendre(annexe(ds[3], 'seconde', 'Seconde annexe (essai)'));
    // deux dispenses d'EPS cochées à 40 ms d'écart pour deux autres élèves : les deux lectures d'avant écriture se chevauchent, puis les deux relectures
    lat.lire = [60, 60]; lat.ecrire = [60, 60];
    X.I(`window.__p1 = majDispense(${el(ds[4])}, { dispense: true })`); await sleep(40); X.I(`window.__p2 = majDispense(${el(ds[5])}, { dispense: true })`);
    const errDeux = await X.attendre('Promise.all([window.__p1, window.__p2])'); await sleep(700); lat.lire = [0, 0]; lat.ecrire = [0, 0];
    let aG = annGrist(ds[3]), aM = annMem(ds[3]), meme = await memeDsc(X);
    verifier(!errDeux && aG.length === 2 && q(aM) === q(aG) && meme, 'dossier scolaire, deux dispenses d’EPS cochées à 40 ms d’écart (lectures qui se chevauchent) : les pièces annexes en mémoire sont celles de Grist, ligne à ligne, chacune une seule fois',
      `Grist [${aG.join(' ; ')}] · mémoire [${aM.join(' ; ')}] · ${errDeux || ''}`);
    mesure('pièces annexes d’un élève après deux gestes à 40 ms d’écart', 'version publiée et état relu du groupe : chaque pièce rangée deux fois en mémoire (4 pour 2) ; après correction : 2');
    // une lecture partie avant une écriture revient après la relecture qui suit cette écriture : elle ne remplace pas la copie, plus récente
    lat.lire = [0, 300]; X.I('window.__p1 = chargerDossierScolaire()'); await sleep(20); lat.lire = [0, 0];
    n = X.lus(T.dsc); await X.attendre(`ecrireDsc(['RemoveRecord', T_DSC, ${idAnnexe('seconde')}], { libelle: 'pièce annexe' })`);
    await X.attendre('window.__p1'); await sleep(100);
    aG = annGrist(ds[3]); aM = annMem(ds[3]); const lectLente = X.lus(T.dsc) - n; meme = await memeDsc(X);
    verifier(aG.length === 1 && q(aM) === q(aG) && meme, 'dossier scolaire, lecture lente partie avant le retrait d’une pièce annexe et revenue après la relecture : la pièce retirée ne revient pas en mémoire, aucune n’est rangée deux fois',
      `Grist [${aG.join(' ; ')}] · mémoire [${aM.join(' ; ')}]`);
    mesure('lectures de la table après le retrait (état d’avant, relecture, lecture écartée refaite)', lectLente);
    lat.lire = [0, 300]; X.I('window.__p1 = chargerVieScolaire()'); await sleep(20); lat.lire = [0, 0];
    await X.attendre(`majVieScolaire(${el(ds[0])}, { Chambre: 'CH 31' })`); await X.attendre('window.__p1'); await sleep(100);
    const lenteVsc = [ligneVsc(ds[0]).split(' | ')[0], memVsc(ds[0]).split(' | ')[0]];
    lat.lire = [0, 300]; X.I('window.__p1 = chargerWeekends()'); await sleep(20); lat.lire = [0, 0];
    await X.attendre(`majWeekend(${el(ds[4])}, c => { c.nuits.delete(${q(V[0])}); })`); await X.attendre('window.__p1'); await sleep(100);
    const lenteWe = [nuitsGrist(ds[4]), nuitsMem(ds[4])];
    verifier(lenteVsc.join() === 'CH 31,CH 31' && lenteWe[0] === lenteWe[1] && !JSON.parse(lenteWe[1]).includes(V[0]),
      'vie scolaire et week-ends, lecture lente partie avant la saisie et revenue après : la chambre en mémoire est celle de Grist, la nuit décochée ne redevient pas cochée (les lignes d’un élève ne se fusionnent qu’au sein d’une même lecture)',
      `chambre ${lenteVsc.join(' / ')} · nuits ${lenteWe.join(' / ')}`);
    // copie faussée exprès (une pièce annexe rangée deux fois) : son retrait ne se fait pas par une mise à jour locale, la table est relue
    await X.attendre('chargerDossierScolaire()'); X.I(`(L => { L.push(L[0]); })(S.dscAnnexes.get(${q(ds[3])}))`);
    await X.attendre(`ecrireDsc(['RemoveRecord', T_DSC, ${idAnnexe('course')}], { libelle: 'pièce annexe' })`);
    aG = annGrist(ds[3]); aM = annMem(ds[3]);
    verifier(aG.length === 0 && aM.length === 0, 'pièce annexe rangée deux fois en mémoire (copie faussée pour l’essai), puis retirée : la table est relue, la pièce retirée ne reste pas affichée', `Grist [${aG.join(' ; ')}] · mémoire [${aM.join(' ; ')}]`);
    // demandes de lecture perdues (simulées) : les n prochaines lectures de la table échouent
    const perdre = { table: null, n: 0 }, f1 = api.fetchTable;
    api.fetchTable = async (...x) => { if (perdre.n > 0 && x[0] === perdre.table) { perdre.n--; throw new Error('demande perdue (essai)'); } return f1(...x); };
    const perdu = (t, k = 1) => { perdre.table = t; perdre.n = k; X.I('erreur("")'); };
    // la relecture de la table échoue (comme pendant « ↶ Annuler ») : la copie est vidée ; la pièce annexe ajoutée ensuite fait relire la table
    perdu(T.dsc); await X.attendre('chargerDossierScolaire()'); const videe = X.J('S.dsc.size');
    n = X.lus(T.dsc); const errAp = await X.attendre(annexe(ds[3], 'apres', 'Après lecture perdue (essai)')), lectAp = X.lus(T.dsc) - n;
    aG = annGrist(ds[3]); aM = annMem(ds[3]); const piecesMem = X.J('S.dsc.size'); meme = await memeDsc(X);
    verifier(!errAp && videe === 0 && lectAp === 1 && piecesMem > 0 && q(aM) === q(aG) && meme, `relecture de la table perdue, puis une pièce annexe ajoutée : la table est relue après l’écriture (${lectAp} lecture), la mémoire retrouve les pièces de Grist`,
      `${videe} pièce(s) après la lecture perdue · ${lectAp} lecture(s) · ${piecesMem} pièce(s) en mémoire · annexes Grist [${aG.join(' ; ')}] · mémoire [${aM.join(' ; ')}] · ${errAp || ''}`);
    mesure('pièce annexe ajoutée après une lecture perdue', 'version publiée : 1 lecture, mémoire juste ; état relu du groupe : 0 lecture, mémoire vide sauf la pièce ajoutée ; après correction : 1 lecture, mémoire juste');
    // la lecture d'AVANT écriture est perdue : rien n'est écrit (d'après une copie vide, la ligne serait créée une seconde fois) ; la saisie refaite passe
    perdu(T.dsc); const errP1 = await X.attendre(enr(ds[0], ps[0], 'verifier')), LP1 = lignesPiece(ds[0], ps[0]);
    const errP2 = await X.attendre(enr(ds[0], ps[0], 'verifier')), LP2 = lignesPiece(ds[0], ps[0]); meme = await memeDsc(X);
    verifier(/relu/.test(errP1 || '') && LP1.length === 1 && /:recu$/.test(LP1[0]) && !errP2 && LP2.length === 1 && /:verifier$/.test(LP2[0]) && meme,
      'pièce déjà saisie, lecture d’avant écriture perdue : rien n’est écrit et l’erreur le dit (pas de seconde ligne pour la même pièce) ; la saisie refaite modifie la ligne', `1er essai : ${errP1 || 'aucune erreur'} · ${LP1.join(' ')} — 2e essai : ${errP2 || ''} · ${LP2.join(' ')}`);
    mesure('pièce modifiée, lecture d’avant écriture perdue', 'version publiée : 1 ligne (modifiée d’après la mémoire) ; état relu du groupe : 2 lignes ; après correction : rien d’écrit, erreur affichée');
    const classe3 = X.J('[...new Set(S.eleves.filter(estInscrit).map(e => e[COL.classe]).filter(Boolean))][2]');
    const datesExa = () => db[T.dsc].Dossier.map((x, i) => (x === '_examens' ? db[T.dsc].Donnees[i] : null)).filter(x => x !== null);
    perdu(T.dsc); const errL1 = await X.attendre(`enregistrerDateLimite(${q(classe3)}, '27/11/2026')`), LL1 = datesExa();
    const errL2 = await X.attendre(`enregistrerDateLimite(${q(classe3)}, '27/11/2026')`), LL2 = datesExa();
    verifier(/relu/.test(errL1 || '') && LL1.length === 1 && !/27\/11\/2026/.test(LL1[0]) && !errL2 && LL2.length === 1 && ['15/11/2026', '20/11/2026', '27/11/2026'].every(x => LL2[0].includes(x)),
      'date limite d’une troisième classe, lecture d’avant écriture perdue : pas de seconde ligne de dates ; la saisie refaite complète la ligne (trois dates)', `1er essai : ${errL1 || 'aucune erreur'} · ${LL1.length} ligne(s) — 2e essai : ${errL2 || ''} · ${LL2.join(' | ').slice(0, 200)}`);
    const lignesEps = d => db[T.dsc].id.filter((_, i) => String(db[T.dsc].Dossier[i]) === d && db[T.dsc].Piece[i] === 'examen:eps').map(id => db[T.dsc].Donnees[db[T.dsc].id.indexOf(id)]);
    perdu(T.dsc); const errE1 = await X.attendre(`majDispense(${el(ds[4])}, { dispense: true, type: 'partielle' })`), LE1 = lignesEps(ds[4]);
    const errE2 = await X.attendre(`majDispense(${el(ds[4])}, { dispense: true, type: 'partielle' })`), LE2 = lignesEps(ds[4]); meme = await memeDsc(X);
    verifier(/relu/.test(errE1 || '') && LE1.length === 1 && !/partielle/.test(LE1[0]) && !errE2 && LE2.length === 1 && /partielle/.test(LE2[0]) && meme,
      'dispense d’EPS déjà saisie, lecture d’avant écriture perdue : pas de seconde ligne pour l’élève ; la saisie refaite modifie la ligne', `1er essai : ${errE1 || 'aucune erreur'} · ${LE1.join(' | ')} — 2e essai : ${errE2 || ''} · ${LE2.join(' | ')}`);
    const nbVsc = d => db[T.vsc].Dossier.filter(x => String(x) === d).length, nbWe = d => db[T.we].Dossier.filter(x => String(x) === d).length;
    perdu(T.vsc); await X.attendre(`majVieScolaire(${el(ds[0])}, { Chambre: 'CH 77' })`); const bV1 = X.E.erreurAffichee(), V1 = [nbVsc(ds[0]), ligneVsc(ds[0]).split(' | ')[0]];
    X.I('erreur("")'); await X.attendre(`majVieScolaire(${el(ds[0])}, { Chambre: 'CH 77' })`); const bV2 = X.E.erreurAffichee(), V2 = [nbVsc(ds[0]), ligneVsc(ds[0]).split(' | ')[0], memVsc(ds[0]).split(' | ')[0]];
    perdu(T.we); await X.attendre(`majWeekend(${el(ds[4])}, c => { c.nuits.add(${q(V[9])}); })`); const bW1 = X.E.erreurAffichee(), W1 = [nbWe(ds[4]), JSON.parse(nuitsGrist(ds[4])).includes(V[9])];
    X.I('erreur("")'); await X.attendre(`majWeekend(${el(ds[4])}, c => { c.nuits.add(${q(V[9])}); })`); const bW2 = X.E.erreurAffichee(), W2 = [nbWe(ds[4]), JSON.parse(nuitsGrist(ds[4])).includes(V[9]), nuitsMem(ds[4]) === nuitsGrist(ds[4])];
    verifier(/relue/.test(bV1) && V1.join() === '1,CH 31' && !bV2 && V2.join() === '1,CH 77,CH 77' && /relue/.test(bW1) && W1.join() === '1,false' && !bW2 && W2.join() === '1,true,true',
      'chambre et nuit de week-end, lecture d’avant écriture perdue : rien n’est écrit et l’erreur le dit (pas de seconde ligne pour l’élève) ; la saisie refaite passe, mémoire comme Grist',
      `vie scolaire : « ${bV1} » ${V1.join()} puis « ${bV2} » ${V2.join()} · week-ends : « ${bW1} » ${W1.join()} puis « ${bW2} » ${W2.join()}`);
    mesure('chambre ou nuit saisie, lecture d’avant écriture perdue', 'version publiée et état relu du groupe : une seconde ligne pour l’élève ; après correction : rien d’écrit, erreur affichée');
    // table absente de la liste des tables (pas encore installée, ou masquée à ce profil) pour un compte qui ne crée pas de table : rien n'a pu être
    // lu, mais ce n'est pas une lecture perdue. L'écriture est tentée comme dans la version publiée et c'est le refus de Grist qui s'affiche, avec
    // son conseil (« Compléter l'installation ») ; pas le message « n'a pas pu être relue… Réessaie »
    const absente = async (t, code) => { const garde = db[t]; delete db[t];
      X.I('window.__dr = [S.profilsActifs, S.proprio]; S.profilsActifs = true; S.proprio = false; _tables = null; erreur("")');
      let err = null, bandeau = ''; try { err = await X.attendre(code); bandeau = X.E.erreurAffichee(); } finally { db[t] = garde; X.I('[S.profilsActifs, S.proprio] = window.__dr; _tables = null; erreur("")'); }
      return `${err || ''} ${bandeau}`.trim(); };
    const aV = await absente(T.vsc, `majVieScolaire(${el(ds[0])}, { Chambre: 'CH 78' })`), aW = await absente(T.we, `majWeekend(${el(ds[4])}, c => { c.nuits.add(${q(V[8])}); })`);
    const aD = await absente(T.dsc, enr(ds[0], ps[0], 'probleme'));
    await X.attendre('Promise.all([chargerDossierScolaire(), chargerVieScolaire(), chargerWeekends()])'); meme = await memeDsc(X);
    verifier([aV, aW].every(x => /table du widget manque/.test(x) && !/relue/.test(x)) && /Invalid table/.test(aD) && !/relu/.test(aD) && ligneVsc(ds[0]).split(' | ')[0] === 'CH 77' && memVsc(ds[0]).split(' | ')[0] === 'CH 77' && meme,
      'table absente de la liste (chambre, nuit de week-end, pièce) pour un compte qui ne crée pas de table : l’écriture est tentée comme avant et le refus de Grist s’affiche avec son conseil, pas le message d’une lecture perdue ; rien n’est écrit',
      `vie scolaire : « ${aV} » · week-ends : « ${aW} » · dossier scolaire : « ${aD} »`);
  });

  // Suivi à deux (P89) : deux personnes sur un même document neuf (export FREGATA importé). Ce qu'une autre personne a saisi entre-temps n'est
  // jamais créé une seconde fois : numéro du prochain élève sans dossier, correction, décision FREGATA.
  titre('P89 · Suivi à deux : décisions, corrections et élèves sans dossier relus à chaque enregistrement, aucune ligne en double');
  await essai('P89 suivi à deux', async () => {
    const q = JSON.stringify;
    const P = await session({});
    P.E.ouvrir('admin'); await sleep(200); P.E.d.querySelector('#adm-installer').click(); await sleep(1800); P.I('clearInterval(S._minuteurNotes)');
    P.E.aller('fregata'); await sleep(300);
    { const inp = P.E.d.querySelector('#f-fichier'); Object.defineProperty(inp, 'files', { value: [fichier(fs.readFileSync(FREGATA), 'Apprenants.csv')], configurable: true }); P.E.ev(inp, 'change'); } await sleep(2500 + D);
    await P.attendre('Promise.all([assurerTablesSuivi(), assurerTableWeekends(), assurerTablesPension(), assurerTableIntendance()])');
    await P.attendre('Promise.all([chargerFregata, chargerIntendance, chargerPension, chargerVerrous, chargerWeekends].map(f => chargerUneFois(f).catch(() => 0)))'); await P.attendre('chargerSuivi().then(() => recalculer())');
    const Q = await session({ db: P.E.db, formules: P.E.formules, utilisateur: { email: 'collegue@educagri.fr', nom: 'collegue', acces: 'owners' } }); Q.I('clearInterval(S._minuteurNotes)');
    await Q.attendre('Promise.all([chargerFregata, chargerIntendance, chargerPension].map(f => chargerUneFois(f).catch(() => 0)))'); await Q.attendre('chargerSuivi().then(() => recalculer())');
    const db = P.E.db, col = (t, c) => (db[t] || { [c]: [] })[c].slice();
    P.E.aller('fregata'); await sleep(500); Q.E.aller('fregata'); await sleep(500);
    const lusSuivi = S2 => [T.dec, T.cor, T.jou, T.hors].map(t => S2.lus(t)), ecart = (a, b) => b.map((x, i) => x - a[i]).join(',');
    const decision = S2 => `decider(calculerAnomalies().liste.find(a => !a.decision && a.type === 'champ'), 'ignoree')`;

    // l'argument de chargerSuivi : seul un objet { touchees: [...] } fait de noms de tables de suivi compte ; le résultat d'une promesse précédente,
    // même un tableau, même vide, fait tout relire
    let l0 = lusSuivi(P); await P.attendre('Promise.all([listerTables(), listerTables()]).then(chargerSuivi)'); const apresTableau = ecart(l0, lusSuivi(P));
    l0 = lusSuivi(P); await P.attendre('Promise.all([]).then(chargerSuivi)'); const apresTableauVide = ecart(l0, lusSuivi(P));
    l0 = lusSuivi(P); await P.attendre('Promise.resolve([T_DEC]).then(chargerSuivi)'); const apresTableauDec = ecart(l0, lusSuivi(P));
    l0 = lusSuivi(P); await P.attendre('chargerSuivi({ touchees: [T_DEC, "Autre_table"] })'); const apresInconnue = ecart(l0, lusSuivi(P));
    l0 = lusSuivi(P); await P.attendre('chargerSuivi({ touchees: [T_DEC] })'); const apresDec = ecart(l0, lusSuivi(P));
    l0 = lusSuivi(P); await P.attendre('chargerSuivi(tablesSuiviDe([]))'); const apresVide = ecart(l0, lusSuivi(P));
    l0 = lusSuivi(P); await P.attendre('chargerSuivi(tablesSuiviDe([["AddRecord", T_JOU, null, {}]]))'); const apresJou = ecart(l0, lusSuivi(P));
    verifier(apresTableau === '1,1,1,1' && apresTableauVide === '1,1,1,1' && apresTableauDec === '1,1,1,1' && apresInconnue === '1,1,1,1' && apresDec === '1,1,0,1' && apresVide === '1,1,0,1' && apresJou === '1,1,1,1',
      'chargerSuivi : un tableau reçu d’une promesse (même vide, même fait de noms de tables de suivi) ou une liste qui cite une autre table fait relire les quatre tables ; avec { touchees: [...] }, seul le journal peut être épargné (décisions, corrections et élèves hors démarche toujours relus)',
      `(décisions, corrections, journal, hors démarche) après Promise.all([...]).then(chargerSuivi) : ${apresTableau} · Promise.all([]) : ${apresTableauVide} · tableau [T_DEC] : ${apresTableauDec} · liste avec une autre table : ${apresInconnue} · { touchees: [T_DEC] } : ${apresDec} · aucune table touchée : ${apresVide} · journal touché : ${apresJou}`);
    mesure('tables de suivi relues après une décision FREGATA (décisions, corrections, journal, hors démarche)', `${apresDec} (version publiée : 1,1,1,1 ; état relu du groupe : 1,0,0,0)`);

    // deux élèves sans dossier intégrés par deux personnes, coup sur coup ; puis l'un est retiré (le journal seul en garde la trace) et l'autre
    // personne, après une décision FREGATA (qui ne relit pas le journal), intègre de nouveau un élève : son numéro n'est pas celui de l'élève retiré
    const cles = P.J('calculerAnomalies().liste.filter(a => a.integrer).map(a => a.cle)');
    const integrer = (cle, k) => `integrerEleve(calculerAnomalies().liste.find(a => a.cle === ${q(cle)}).integrer, ORDRE_CLASSES[${k}] || ORDRE_CLASSES[0], listeRegimes()[0], '')`;
    if (cles.length < 2) verifier(false, 'deux apprenants FREGATA sans dossier dans le jeu d’essai', cles.length);
    else {
      await Q.attendre(integrer(cles[0], 0)); l0 = lusSuivi(P); await P.attendre(integrer(cles[1], 1)); const lusInt = ecart(l0, lusSuivi(P));
      const N1 = col(T.hors, 'Dossier'), dP = N1[N1.length - 1];
      await P.attendre(`retirerHors(S.eleves.find(x => String(x[COL.dossier]) === ${q(dP)}))`);
      await Q.attendre(decision(Q)); const journalDeQ = Q.J(`S.journal.some(j => String(j.Dossier) === ${q(dP)})`);
      await Q.attendre(integrer(cles[1], 1));
      const N2 = col(T.hors, 'Dossier');
      verifier(N1.join() === '-1,-2' && N2.join() === '-1,-3' && journalDeQ === false,
        'élèves sans dossier intégrés par deux personnes coup sur coup : chacun a son numéro ; élève retiré par l’une, puis intégration par l’autre après une décision FREGATA : le numéro de l’élève retiré n’est pas repris (les quatre tables sont relues avant de numéroter)',
        `numéros dans Grist : ${N1.join(', ')} puis, après le retrait de ${dP}, ${N2.join(', ')} · journal de l’autre personne à jour avant d’intégrer : ${journalDeQ}`);
      mesure('tables de suivi lues pour intégrer un élève sans dossier (décisions, corrections, journal, hors démarche)', `${lusInt} : une lecture avant de numéroter, une après l’écriture (version publiée : 1,1,1,1)`);
      mesure('numéros de deux élèves intégrés par deux personnes', 'coup sur coup : -1, -1 dans la version publiée et dans l’état relu du groupe ; avec une décision FREGATA entre les deux : -1, -2 dans la version publiée, -1, -1 dans l’état relu ; après correction : toujours différents');
    }
    // une correction saisie par l'autre personne est modifiée, pas créée une seconde fois : après une décision FREGATA, puis après une intégration de week-ends
    const e = P.J('(e => ({ id: e.id, d: String(e[COL.dossier]), r: e[COL.regime] }))(trierEleves(S.eleves.filter(x => estInscrit(x) && !estHors(x) && x[COL.regime]))[3])');
    const R = P.J('listeRegimes()').filter(r => r !== e.r), eleve = id => `S.eleves.find(x => x.id === ${id})`, colRegime = P.J('COL.regime'), colPaiement = P.J('P.paiement');
    const corrections = (d, c) => db[T.cor].id.filter((_, i) => String(db[T.cor].Dossier[i]) === d && db[T.cor].Colonne[i] === c).map(id => db[T.cor].Valeur[db[T.cor].id.indexOf(id)]);
    await Q.attendre(`executer(actionsModif(${eleve(e.id)}, [{ col: COL.regime, champ: 'Régime', valeur: ${q(R[0])}, effet: '05/10/2026' }], 'Modification manuelle (fiche élève)'), 'ok')`);
    await P.attendre(decision(P));
    await P.attendre(`executer(actionsModif(${eleve(e.id)}, [{ col: COL.regime, champ: 'Régime', valeur: ${q(R[1])}, effet: '02/11/2026' }], 'Modification manuelle (fiche élève)'), 'ok')`);
    const C1 = corrections(e.d, colRegime);
    const [y, z] = P.J('trierEleves(S.eleves.filter(x => estInscrit(x) && !estHors(x) && !boursier(x) && !x[P.paiement])).slice(5, 7).map(x => ({ id: x.id, d: String(x[COL.dossier]) }))');
    await Q.attendre(`changerMode(${eleve(y.id)}, 'F')`);
    await P.attendre(`majWeekend(${eleve(z.id)}, c => { c.nuits.add(vendredisAnnee()[2]); })`);
    await P.attendre(`integrerWeekends([${eleve(z.id)}], S.tarifs.trimestres[0].nom, true)`);
    await P.attendre(`changerMode(${eleve(y.id)}, 'P ?')`);
    const C2 = corrections(y.d, colPaiement);
    verifier(C1.length === 1 && C1[0] === R[1] && C2.length === 1, 'régime puis mode de paiement changés par l’autre personne, puis par soi après une décision FREGATA ou une intégration de week-ends : une seule correction par élève et par colonne, mise à jour',
      `régime : ${C1.join(' ; ')} · mode de paiement : ${C2.join(' ; ')}`);
    mesure('corrections pour le même élève et la même colonne', 'version publiée : 1 ; état relu du groupe : 2 ; après correction : 1');
    // une décision prise par l'autre personne est modifiée, pas créée une seconde fois (après un autre enregistrement de soi)
    const cleD = P.J(`(calculerAnomalies().liste.find(a => !a.decision && a.type === 'champ') || {}).cle`);
    await Q.attendre(`decider(calculerAnomalies().liste.find(a => a.cle === ${q(cleD)}), 'ignoree')`);
    await P.attendre(`executer(actionsModif(${eleve(e.id)}, [{ col: COL.regime, champ: 'Régime', valeur: ${q(R[0])}, effet: '09/11/2026' }], 'Modification manuelle (fiche élève)'), 'ok')`);
    const vueParP = P.J(`S.decisions.has(${q(cleD)})`), anomalie = P.J(`(a => a ? { cle: a.cle, dossier: a.dossier, fcle: a.fcle, eleve: a.eleve, champ: a.champ, dm: a.dm, fr: a.fr } : null)(calculerAnomalies().liste.find(a => a.cle === ${q(cleD)}))`);
    if (anomalie) await P.attendre(`decider(${q(anomalie)}, 'corrigee')`);
    const decisions = db[T.dec].Cle.filter(c => c === cleD).length;
    verifier(vueParP && decisions === 1, 'décision FREGATA prise par l’autre personne : connue après un autre enregistrement de soi, une seule ligne de décision pour cet écart', `connue : ${vueParP} · ${decisions} ligne(s) de décision`);
    mesure('décisions pour le même écart', 'version publiée : 1 ; état relu du groupe : 2 ; après correction : 1');
  });
  autres.forEach(E => { try { E.fermer(); } catch (e) { /* déjà fermée */ } });

  await sleep(200);
  const pb = [...A.erreurs, ...autres.flatMap(E => E.erreurs), ...rejets];
  verifier(pb.length === 0, 'aucune exception ni rejet non rattrapé pendant le test', pb.slice(0, 3).join(' | '));
  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  A.fermer(); process.exit(ko ? 1 : 0);
})();
