// Banc « autres établissements », couloir C (docs/PROPOSITIONS.md) : numéro de démarche et date de rentrée sans valeur de Beauregard (P55),
// autorisations désignées par une clé (P56), champs des tableaux de travail (P57), libellés et règles des autorisations (P64), service des notes
// par profil (P67), exemples d'adresses de l'administration (P63, module 17), recalcul de la colonne « Élève » depuis l'administration (P54, module 20).
// Le document de Beauregard (banc/donnees) doit se comporter comme avant ; un document sans numéro de démarche ne montre rien de Beauregard.
const fs = require('fs'), path = require('path');
const { creer, sleep } = require('./banc.js');
const { js, html, resultats: RESULTATS } = require('./fichiers.js');
const { dbNeutre } = require('./neutre_db.js');
const OUT = path.join(RESULTATS, 'etab_c'); fs.mkdirSync(OUT, { recursive: true });
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 600) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const essai = async (nom, f) => { try { await f(); } catch (e) { verifier(false, `${nom} : l’essai va au bout`, e && e.stack || e); } };
const SRC = path.join(__dirname, '..', 'src', 'js'), module_ = n => fs.readdirSync(SRC).filter(f => f.startsWith(`${n}_`)).sort().map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('');
// P114 à P118 : un module et ses modules « bis » ou « ter » (17 et 17 bis, 19 et 19 bis…) sont lus ensemble ; les listes de modules ci-dessous
// citent aussi ceux qui ont reçu du code des modules contrôlés (01, 02, 05, 06, 07, 08, 13, 19 bis, 23), pour que chaque contrôle porte au moins sur le même code qu'avant.
const exceptions = E => E.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
const clic = async (E, sel, t = 300) => { const b = typeof sel === 'string' ? E.d.querySelector(sel) : sel; if (!b) throw new Error(`introuvable : ${sel}`); b.click(); await sleep(t); };
const param = (E, table, cle) => { const T = E.db[table]; if (!T) return undefined; const i = T.Cle.indexOf(cle); return i < 0 ? undefined : T.Valeur[i]; };

(async () => {
  // ----- le document de Beauregard, tel que le banc le reproduit -----
  const A = creer({ js, html, sortie: OUT }); await A.demarrer(); await sleep(700);
  const I = s => A.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`));
  // ----- un autre établissement, dont la synchronisation ne donne ni le numéro de la démarche ni les statuts retenus -----
  const dbN = dbNeutre(); dbN.Sync_metadata.demarche_number = [''];
  dbN.Sync_metadata.filters_hash = ['{}'];
  const N = creer({ js, html, db: dbN, source: 'Demarche_150389_champs', utilisateur: { email: 'direction@autre-lycee.fr', nom: 'direction', acces: 'owners' }, sortie: OUT }); await N.demarrer(); await sleep(700);
  const IN = s => N.w.__W.evalInterne(s), JN = s => JSON.parse(IN(`JSON.stringify(${s})`));

  // ===================================================================
  titre('P55 · Numéro de démarche et date de rentrée : plus de valeur de Beauregard dans le code');
  await essai('P55', async () => {
    const mes = ['00', '01', '02', '03', '04', '05', '06', '07', '08', '13', '17', '19', '20', '23', '27', '28', '29', '30'].filter(n => /143979/.test(module_(n)));
    verifier(!mes.length, 'aucun « 143979 » dans les modules 00 à 04, 17, 20 et 27 à 30 (et 05, 06, 07, 08, 13, 19 bis, 23, qui ont reçu du code des modules 20 et 28)', mes.join(', '));
    verifier(/^let NUM_DEMARCHE = '';/m.test(module_('01')) && /^let DATE_RENTREE = rentreeParDefaut\(\);/m.test(module_('01')), 'valeurs de départ : numéro vide, rentrée calculée');
    verifier(J('rentreeParDefaut(new Date(2026, 5, 15))') === '01/09/2025' && J('rentreeParDefaut(new Date(2026, 7, 1))') === '01/09/2026' && J('rentreeParDefaut(new Date(2027, 0, 10))') === '01/09/2026' && J('!!dmy(rentreeParDefaut())'),
      'rentrée par défaut : 1er septembre de l’année scolaire en cours (juin 2026 → 2025, août 2026 et janvier 2027 → 2026)');
    verifier(J('tableDemarche("champs", "")') === 'Demarche_<numéro>_champs' && J('tableDemarche("dossiers", "150389")') === 'Demarche_150389_dossiers' && J('tableDemarche("champs", "x; DROP")') === 'Demarche_<numéro>_champs'
      && J('libDemarche("")') === 'démarche' && J('libDemarche("12")') === 'démarche n°12', 'nom de table et libellé : « Demarche_<numéro>_champs » et « démarche » quand le numéro est inconnu');
    // reprise de Beauregard : rien ne change
    verifier(J('NUM_DEMARCHE') === '143979' && J('DATE_RENTREE') === '01/09/2026' && J('tableDS()') === 'Demarche_143979_champs' && J('tableDS("dossiers")') === 'Demarche_143979_dossiers', 'Beauregard : démarche n°143979 lue dans la synchronisation, rentrée du réglage enregistré');
    const tablesA = J('REGLES.flatMap(b => b.tables).filter(t => /^Demarche_/.test(t))');
    verifier(tablesA.length === 8 && tablesA.every(t => /^Demarche_143979_(champs|demandeurs|dossiers|instructeurs)$/.test(t)), 'Beauregard : les règles Grist visent toujours les tables Demarche_143979_…', tablesA.join(', '));
    verifier(/Demarche_143979_champs/.test(J('FORMULE_ELEVE')), 'Beauregard : la formule de la colonne « Élève » cite toujours Demarche_143979_champs');
    A.S.adminOnglet = 'synchro'; A.ouvrir('admin'); await sleep(500);
    verifier(/démarche n°143979/.test(A.T('#vue')) && /Dossiers retenus\s*statut accepte/.test(A.T('#vue')) && !/statuts inconnus/.test(A.T('#vue')), 'Beauregard · Synchronisation : « statut accepte » lu dans les filtres, comme avant', A.T('#vue').slice(0, 300));
    const pa = I('(async () => corpsEtapePP("annee", {}))()'); const hA = await pa;
    verifier(/n°143979 \(lue dans la synchronisation\)/.test(hA) && !/pp-demarche/.test(hA), 'Beauregard · premiers pas, « L’année scolaire » : démarche lue, pas de champ à saisir');

    // autre établissement, numéro inconnu
    verifier(JN('NUM_DEMARCHE') === '' && JN('tableDS()') === 'Demarche_<numéro>_champs' && JN('S.eleves.length') > 0 && JN('!!dmy(DATE_RENTREE)'), 'numéro inconnu : les dossiers sont lus quand même, la table s’écrit « Demarche_<numéro>_champs »');
    const tablesN = JN('REGLES.flatMap(b => b.tables).filter(t => /^Demarche_/.test(t))');
    verifier(tablesN.length === 8 && tablesN.every(t => /^Demarche_<numéro>_/.test(t)), 'numéro inconnu : les règles ne visent la table d’aucun autre établissement', tablesN.join(', '));
    const aide = IN('aideSource("essai")');
    verifier(/Demarche_&lt;numéro&gt;_champs/.test(aide) && !/143979/.test(aide), 'écran « Aucun dossier reçu » : « Demarche_<numéro>_champs », échappé');
    for (const p of ['menu', 'eleves', 'stats', 'aide']) { N.ouvrir(p); await sleep(250); if (/143979/.test(N.d.querySelector('#vue').innerHTML)) verifier(false, `page ${p} sans numéro de Beauregard`); }
    N.S.adminOnglet = 'synchro'; N.ouvrir('admin'); await sleep(500);
    const tS = N.T('#vue');
    verifier(/statuts inconnus/.test(tS) && !/statut accepte/.test(tS) && !/143979/.test(tS) && !/n°\s*(et|\.)/.test(tS) && /dossiers de la démarche et dossiers/.test(tS), 'Synchronisation : « statuts inconnus », plus de « accepté » supposé ni de « n° » vide', tS.slice(0, 400));
    verifier(!N.d.querySelector('#vue a[href*="/procedures//"]'), 'Synchronisation : aucun lien vers un dossier sans numéro de démarche');
    N.S.adminOnglet = 'annee'; N.ouvrir('admin'); await sleep(500);
    verifier(N.d.querySelector('#an-demarche') && N.d.querySelector('#an-demarche').placeholder === 'ex. 123456' && /Numéro de démarche introuvable/.test(N.T('#vue')) && !/143979/.test(N.d.querySelector('#vue').innerHTML),
      'Administration › Année scolaire : numéro à saisir, sans exemple de Beauregard');
    const hN = await IN('(async () => corpsEtapePP("annee", {}))()');
    verifier(/id="pp-demarche"/.test(hN) && /ne donne pas le numéro/.test(hN) && !/143979/.test(hN) && !/n°</.test(hN), 'premiers pas, « L’année scolaire » : champ « Numéro de la démarche » quand la synchronisation ne le donne pas');
    // saisie du numéro à l'étape des premiers pas (les tables du widget d'abord)
    N.S.adminOnglet = 'installation'; N.ouvrir('admin'); await sleep(400);
    N.d.querySelector('#adm-email').value = 'direction@autre-lycee.fr'; await clic(N, '#adm-installer', 1800);
    N.S.premiersPas = true; N.S.ppEtape = 'annee'; N.aller('premiers'); await sleep(600);
    const champ = N.d.querySelector('#pp-demarche');
    verifier(!!champ && !!N.d.querySelector('#pp-rentree') && !!dmyJS(N.d.querySelector('#pp-rentree').value), 'étape affichée avec la date de rentrée par défaut et le champ du numéro');
    if (champ) {
      champ.value = '15 03'; await clic(N, '#pp-annee-ok', 500);
      verifier(/que des chiffres/.test(N.erreurAffichee()) && JN('NUM_DEMARCHE') === '', 'numéro mal formé refusé, rien n’est enregistré', N.erreurAffichee());
      N.d.querySelector('#pp-demarche').value = '150389'; await clic(N, '#pp-annee-ok', 1500);
      const an = JSON.parse(param(N, 'Parametres_generaux', 'annee') || '{}');
      verifier(an.demarche === '150389' && JN('NUM_DEMARCHE') === '150389' && JN('tableDS()') === 'Demarche_150389_champs', 'numéro saisi : enregistré dans Parametres_generaux (« annee ») et appliqué', JSON.stringify(an));
      const t2 = JN('REGLES.flatMap(b => b.tables).filter(t => /^Demarche_/.test(t))');
      verifier(t2.length === 8 && t2.every(t => /^Demarche_150389_/.test(t)), 'les règles Grist visent alors les tables Demarche_150389_…', t2.join(', '));
    }
    N.S.premiersPas = false; N.S.ppEtape = null; N.ouvrir('menu'); await sleep(300);
    // réglage « annee » mal formé : valeurs par défaut, sans planter
    verifier(J('(() => { const a = anneeSure({ rentree: 12, demarche: { x: 1 }, alerteJours: "abc", colonnes: [] }, { rentree: "01/09/2026" }); return a.rentree === "01/09/2026" && a.demarche === "" && a.alerteJours === 7; })()'), 'réglage « annee » mal formé : rentrée et numéro par défaut');
  });

  // ===================================================================
  titre('P55 (relecture) · Numéro de démarche : repli sur le nom de la table source quand la synchronisation ne le donne pas');
  await essai('P55 repli', async () => {
    verifier(J('numeroTableSource("Demarche_150389_champs")') === '150389' && J('numeroTableSource("Demarche_150389_dossiers")') === '' && J('numeroTableSource("Demarche_x_champs")') === ''
      && J('numeroTableSource("Eleves")') === '' && J('numeroTableSource(null)') === '' && J('numeroTableSource({})') === '' && J('numeroTableSource("xDemarche_12_champs")') === '',
      'numéro lu dans « Demarche_<chiffres>_champs » seulement ; tout autre nom : rien');
    verifier(['20', '30', '01', '02', '05', '06', '17'].every(n => !/143979/.test(module_(n))), 'toujours aucun numéro d’établissement dans les modules 20 et 30 (et 01, 02, 05, 06, 17 bis, qui ont reçu du code du module 20)');
    // Sync_metadata illisible (table retirée), aucun numéro dans le réglage « annee » : Grist donne le nom de la table source
    const demarrerSans = async (db, prep, opt = {}) => { delete db.Sync_metadata; const E = creer({ js, html, db, sortie: OUT, ...opt }); prep(E.w.grist); await E.demarrer(); await sleep(700);
      return { E, J: s => JSON.parse(E.w.__W.evalInterne(`JSON.stringify(${s})`)) }; };
    const autre = { source: 'Demarche_150389_champs', utilisateur: { email: 'direction@autre-lycee.fr', nom: 'direction', acces: 'owners' } };
    const R1 = await demarrerSans(dbNeutre(), g => { g.getSelectedTableId = async () => 'Demarche_150389_champs'; }, autre);
    const t1 = R1.J('REGLES.flatMap(b => b.tables).filter(t => /^Demarche_/.test(t))');
    verifier(R1.J('S.syncMeta') === null && R1.J('NUM_DEMARCHE') === '150389' && R1.J('tableDS()') === 'Demarche_150389_champs' && t1.length === 8 && t1.every(t => /^Demarche_150389_/.test(t))
      && /Demarche_150389_champs\.lookupOne/.test(R1.J('FORMULE_ELEVE')) && R1.J('S.eleves.length') > 0, 'synchronisation illisible : numéro repris du nom de la table source (règles, formule « Élève », tables de la démarche)', R1.J('NUM_DEMARCHE'));
    // autre forme de l'API (selectedTable.getTableId), table qui ne porte pas de numéro, API muette ou en erreur : jamais de blocage
    const R2 = await demarrerSans(dbNeutre(), g => { g.selectedTable = { getTableId: async () => 'Demarche_150389_champs' }; }, autre);
    const R3 = await demarrerSans(dbNeutre(), g => { g.getSelectedTableId = async () => 'Inscriptions'; }, autre);
    const R4 = await demarrerSans(dbNeutre(), g => { g.getSelectedTableId = async () => { throw new Error('API absente'); }; }, autre);
    const R5 = await demarrerSans(dbNeutre(), () => {}, autre);
    verifier(R2.J('NUM_DEMARCHE') === '150389' && R3.J('NUM_DEMARCHE') === '' && R3.J('tableDS()') === 'Demarche_<numéro>_champs' && R4.J('NUM_DEMARCHE') === '' && R5.J('NUM_DEMARCHE') === ''
      && [R3, R4, R5].every(R => R.J('S.eleves.length') > 0 && R.J('S.pret') === true), 'selectedTable.getTableId accepté ; table sans numéro, API en erreur ou absente : numéro inconnu, les dossiers sont lus quand même');
    // le réglage « annee » puis Sync_metadata gardent la priorité sur le nom de la table
    verifier(JN('S.tableSource') === '' && J('S.tableSource') === '', 'banc d’origine (API sans nom de table) : rien ne change');
    const dbP = dbNeutre(); dbP.Sync_metadata.demarche_number = ['150389'];
    const E6 = creer({ js, html, db: dbP, sortie: OUT, ...autre }); E6.w.grist.getSelectedTableId = async () => 'Demarche_999_champs'; await E6.demarrer(); await sleep(700);
    verifier(JSON.parse(E6.w.__W.evalInterne('JSON.stringify(NUM_DEMARCHE)')) === '150389', 'Sync_metadata donne le numéro : il passe avant le nom de la table source');
    // le document pilote sans Sync_metadata retrouve son numéro, comme dans la version publiée
    const FIX = path.join(__dirname, 'donnees', 'reglages_beauregard.json'), DBP = path.join(__dirname, 'donnees', 'db.json');
    if (fs.existsSync(FIX) && fs.existsSync(DBP)) {
      const R7 = await demarrerSans(JSON.parse(fs.readFileSync(DBP, 'utf8')), g => { g.getSelectedTableId = async () => 'Demarche_143979_champs'; }, { reglages: JSON.parse(fs.readFileSync(FIX, 'utf8')) });
      const t7 = R7.J('REGLES.flatMap(b => b.tables).filter(t => /^Demarche_/.test(t))');
      verifier(R7.J('NUM_DEMARCHE') === '143979' && t7.every(t => /^Demarche_143979_/.test(t)) && /Demarche_143979_champs\.lookupOne/.test(R7.J('FORMULE_ELEVE')) && R7.J('S.premiersPas') === false,
        'document pilote, Sync_metadata illisible : numéro, règles et formule retrouvés (comme la version publiée)', R7.J('NUM_DEMARCHE'));
      verifier(!exceptions(R7.E).length, '… sans erreur', exceptions(R7.E).map(x => x.msg).join(' | '));
    }
    verifier(![R1, R2, R3, R4, R5].some(R => exceptions(R.E).length), 'aucune erreur sur ces démarrages', [R1, R2, R3, R4, R5].flatMap(R => exceptions(R.E)).map(x => x.msg).join(' | ').slice(0, 400));
  });

  // ===================================================================
  titre('P56 · Autorisations désignées par une clé');
  await essai('P56', async () => {
    const cles = J('AUTORISATIONS.map(a => a[2])');
    verifier(cles.length === 11 && new Set(cles).size === 11 && cles.every(c => /^[A-Za-z]+$/.test(c)), 'onze autorisations de départ, chacune avec sa clé', cles.join(', '));
    verifier(J('AUTORISATIONS.every(a => colAut(a[2]) === a[1] && cleAut(a[1]) === a[2])') && J('cleAut("colonne_inconnue")') === '' && J('cleAut(COL.vehicule)') === '', 'colAut et cleAut : clé ↔ colonne');
    verifier(J('(() => { try { colAut("sortie"); return false; } catch (e) { return /inconnue/.test(e.message); } })()') && J('(() => { try { cleFormAut("toString"); return false; } catch (e) { return true; } })()'), 'clé inconnue : erreur immédiate, jamais une autre autorisation');
    verifier(J('AUTORISATIONS.map(a => cleFormAut(a[2])).join()') === 'aut0,aut1,aut2,aut3,aut4,aut5,aut6,aut7,aut8,aut9,aut10', 'correspondance gardée avec les identifiants enregistrés « aut0 » … « aut10 »');
    verifier(J('AUTORISATIONS.every(a => { const i = INFOS_BASE.find(x => x.cle === cleFormAut(a[2])); return i && i.interne === a[1] && i.type === "bool"; })'), 'catalogue du formulaire : même identifiant, même colonne');
    verifier(!/AUTORISATIONS\[\d/.test(module_('03')) && ['28', '06', '07', '08', '13', '19', '23'].every(n => !/AUTORISATIONS\[\d/.test(module_(n)) && !/a\.i (<=|>=)/.test(module_(n)) && !/'aut\d+'/.test(module_(n))),
      'modules 03 et 29 : plus aucune autorisation citée par son rang (et 06, 07, 08, 13, 19 bis, 23, qui ont reçu du code du module 28)');
    const e0 = 'S.eleves.find(e => estInscrit(e) && !estPostBac(e[COL.classe]))';
    verifier(J(`SOURCE.sortie.get(${e0})`) === J(`ouiNon(${e0}[colAut("sortieSansCours")])`) && J(`SOURCE.mercredi.get(${e0})`) === J(`ouiNon(${e0}[colAut("sortieMercredi")])`)
      && J(`SOURCE.photo.get(${e0})`) === J(`ouiNon(${e0}[colAut("photos")])`) && J(`SOURCE.image.get(${e0})`) === J(`ouiNon(${e0}[colAut("image")])`), 'tableaux de travail : « sortie », « mercredi », « photo », « image » lisent la bonne autorisation (identifiants inchangés)');
    verifier(J('AUTS_RECAP.map(a => cleAut(a.c)).join()') === 'presentMatin,presentSoir,sortieSansCours,repasMercredi,sortieMercredi,departMercredi,majeurInterlocuteur'
      && J('AUTS_IMAGE.map(a => cleAut(a.c)).join()') === 'photos,image,voix' && J('AUTS.length') === 12 && J('autsAutres().map(a => a.c)').includes(J('colAut("associations")')), 'récapitulatif : entrées et sorties, droit à l’image et « autres » rangés par clé, comme avant');
    verifier(J('["aut2", "aut4", "aut8", "aut9"].every(k => COUVERT_TAB.has(k)) && COUVERT_COURRIER.has("aut2") && COUVERT_COURRIER.has("aut9") && !COUVERT_TAB.has("aut0")'), 'champs déjà proposés : pas de doublon « f_aut2 », « f_aut4 », « f_aut8 », « f_aut9 »');
    verifier(J('!SOURCE.f_aut2 && !!SOURCE.f_aut5 && SOURCE.f_aut5.get && true'), 'les champs « f_aut… » des tableaux enregistrés gardent leur identifiant');
  });

  // ===================================================================
  titre('P57 · Champs des tableaux de travail');
  await essai('P57', async () => {
    const e1 = 'S.eleves.find(e => adresseEleve(e).cp)';
    verifier(J('!!SOURCE.cp && SOURCE.cp.groupe') === 'Contacts' && J('SOURCE.cp.label') === 'Code postal' && /^\d{5}$/.test(J(`SOURCE.cp.get(${e1})`)) && J(`SOURCE.cp.get(${e1})`) === J(`adresseEleve(${e1}).cp`), '« Code postal » proposé dans Contacts', J(`SOURCE.cp.get(${e1})`));
    verifier(J('SOURCE.cp.get({})') === '', 'élève sans adresse : code postal vide, sans erreur');
    verifier(J('SOURCES.findIndex(s => s.id === "cp") + 1 === SOURCES.findIndex(s => s.id === "commune")'), 'rangé juste avant la commune');
    const ids = J('SOURCES.map(s => s.id)');
    verifier(['f_adresse', 'f_r2_lien', 'f_r3_nom', 'f_r3_tel', 'f_r3_email', 'f_r1_telPro', 'f_r2_telPro'].every(k => ids.includes(k)), 'adresse, lien du responsable 2, responsable 3 et téléphones professionnels : déjà proposés par le formulaire relié',
      ['f_adresse', 'f_r2_lien', 'f_r3_nom', 'f_r3_tel', 'f_r3_email', 'f_r1_telPro', 'f_r2_telPro'].filter(k => !ids.includes(k)).join(', '));
    verifier(new Set(ids).size === ids.length, 'aucun identifiant de champ en double');
  });

  // ===================================================================
  titre('P64 · Libellés des autorisations sans horaire de Beauregard dans le code, champs propres à un formulaire');
  await essai('P64', async () => {
    const m01 = module_('01'), listeAut = m01.slice(m01.indexOf('const AUTORISATIONS = ['), m01.indexOf('// Nom interne de la colonne d\'une autorisation'));
    const libs = [...listeAut.matchAll(/^\s*\['([^']*)',/gm)].map(x => x[1]);
    verifier(libs.length === 11 && !libs.some(l => /\d+h/.test(l)), 'libellés de départ sans horaire', libs.filter(l => /\d+h/.test(l)).join(' | '));
    const H = (c, p) => J(`horairesQuestion(${JSON.stringify(c)}, ${!!p})`);
    verifier(H('present_tous_les_matins_a_partir_de_8h00_10h_le_lundi_meme') === '8h (10h le lundi)' && H('jusqu_a_17h00_16h_le_vendredi_x') === '17h (16h le vendredi)' && H('apres_midi_de_13h00_a_18h30', true) === '13h–18h30'
      && H('present_des_7h45') === '7h45' && H('present_le_matin') === '' && H('de_13h00', true) === '' && H('a_99h00') === '' && J('horairesQuestion(null)') === '' && J('horairesQuestion({})') === '', 'horaires lus dans le nom de la question, rien quand il n’en donne pas');
    // (relecture) plusieurs heures sans jour associé : laquelle retenir ? aucune, le libellé reste sans horaire
    verifier(H('present_de_8h00_a_17h00') === '' && H('present_jusqu_a_17h00_ou_18h') === '' && H('present_jusqu_a_17h00_16h_le_vendredi_et_15h') === '' && H('present_jusqu_a_17h00_16h_le_vendredi') === '17h (16h le vendredi)' && H('present_jusqu_a_17h30') === '17h30'
      && J('libelleAutorisation("presentSoir", "present_de_8h00_a_17h00")') === J('LIBELLES_AUT_NEUTRES.presentSoir') && H('de_13h00_a_18h30', true) === '13h–18h30',
      'une question qui donne une plage (« de 8h00 à 17h00 ») ne produit plus « Présent jusqu’à 8h » : libellé sans horaire', H('present_de_8h00_a_17h00'));
    verifier(['tableaux', 'editeur', 'tableau', 'publipostage', 'autorisations', 'eleves'].every(p => J(`PAGE_CHARGE.${p}.includes(chargerPlans)`)), 'Tableaux de travail et Publipostage lisent les règles « qui est concerné » avant d’afficher (chargerPlans)');
    verifier(J('libelleAutorisation("presentMatin", "present_le_matin")') === 'Présent le matin, même sans cours' && J('libelleAutorisation("presentMatin", "present_des_7h45")') === 'Présent dès 7h45, même sans cours'
      && J('libelleAutorisation("presentSoir", "")') === 'Présent jusqu’au soir, même sans cours' && J('libelleAutorisation("sortieMercredi", "x")') === 'Sortie le mercredi après-midi' && J('libelleAutorisation("photos", "a_8h00")') === 'Photos scolaires',
    'libellé : avec l’heure de la question, sinon sans heure');
    // Beauregard : les questions donnent les horaires, tout s'affiche comme avant
    const longs = J('AUTS.map(a => a.long)'), courts = J('AUTS.map(a => a.court)');
    verifier(longs[0] === 'Présent dès 8h (10h le lundi), même sans cours' && longs[1] === 'Présent jusqu’à 17h (16h le vendredi), même sans cours' && longs[4] === 'Sortie le mercredi après-midi (13h–18h30)' && longs[2] === 'Sortie autorisée quand il n’a pas cours',
      'Beauregard : libellés inchangés (« Présent dès 8h (10h le lundi)… », « …17h (16h le vendredi)… », « …(13h–18h30) »)', longs.slice(0, 5).join(' | '));
    verifier(courts[0] === 'Présent dès 8h' && courts[1] === 'Présent jusqu’à 17h' && courts[4] === 'Sortie mercredi AM' && J('CIBLE_AUT[colAut("presentMatin")][1]') === 'doivent être présents dès 8h' && J('CIBLE_AUT[colAut("presentSoir")][1]') === 'doivent rester jusqu’à 17h',
      'Beauregard : libellés courts et phrases du récapitulatif inchangés', courts.slice(0, 5).join(' | '));
    verifier(J('S.colonnesSource.find(c => c.cle === "aut0").libelle') === 'Présent dès 8h (10h le lundi), même sans cours' && J('INFOS_BASE.find(c => c.cle === "aut4").libelle') === 'Sortie le mercredi après-midi (13h–18h30)' && J('SOURCE.f_aut0.label') === 'Présent dès 8h (10h le lundi), même sans cours',
      'Beauregard : mêmes libellés dans Administration › Formulaire et dans les tableaux de travail');
    A.ouvrir('autorisations'); await sleep(400);
    verifier(/Présent dès 8h/.test(A.T('#vue')) && !exceptions(A).length, 'Beauregard : le récapitulatif des autorisations s’ouvre avec ses libellés', exceptions(A).map(x => x.msg).join(' | '));
    // une question reliée qui ne donne pas d'heure : libellés sans heure ; un nom saisi dans Administration › Formulaire passe avant
    I(`window.__src = S.source; window.__form = S.formulaire;
      S.source = S.source.map(r => ({ ...r, presence_du_matin: r[colAut('presentMatin')] }));
      S.formulaire = { ...(S.formulaire || profilVide()), liens: { ...((S.formulaire || {}).liens || {}), aut0: { mode: 'col', cols: ['presence_du_matin'] } } }; appliquerFormulaire();`);
    verifier(J('AUTS[0].long') === 'Présent le matin, même sans cours' && J('AUTS[0].court') === 'Présent le matin' && J('CIBLE_AUT[colAut("presentMatin")][1]') === 'doivent être présents le matin' && J('HORAIRES_AUT.presentMatin') === ''
      && J('AUTS[1].long') === 'Présent jusqu’à 17h (16h le vendredi), même sans cours' && J('S.colonnesSource.find(c => c.cle === "aut0").libelle') === 'Présent le matin, même sans cours',
    'question sans heure reliée : « Présent le matin, même sans cours », les autres autorisations inchangées', J('AUTS[0]') && JSON.stringify(J('[AUTS[0].long, AUTS[0].court, AUTS[1].long]')));
    I(`S.formulaire = { ...S.formulaire, noms: { ...((S.formulaire || {}).noms || {}), aut0: 'Présent dès 7h30 le matin' } }; appliquerFormulaire();`);
    verifier(J('AUTS[0].long') === 'Présent dès 7h30 le matin' && J('AUTS[0].renomme') === true, 'nom saisi dans Administration › Formulaire : il passe avant tout');
    I('S.source = window.__src; S.formulaire = window.__form; S._formNettoye = null; appliquerFormulaire();');
    verifier(J('AUTS[0].long') === 'Présent dès 8h (10h le lundi), même sans cours' && J('AUTS[0].court') === 'Présent dès 8h', 'retour à la question d’origine : libellé avec ses horaires');

    // « Adhésion ALESA » et « Demande de bourse papier » : seulement si l'information est reliée
    const ordre0 = J('SOURCES.filter(s => !s.form && !s.libre).map(s => s.id)');
    verifier(ordre0.includes('alesa') && ordre0.includes('bourse') && ordre0.indexOf('alesa') === ordre0.indexOf('vehicule') + 1 && ordre0.indexOf('bourse') === ordre0.indexOf('alesa') + 1, 'Beauregard : « Adhésion ALESA » et « Demande de bourse papier » proposés, à leur place');
    I(`window.__src = S.source; S.source = S.source.map(r => { const o = { ...r }; delete o[COL.alesa]; return o; }); appliquerFormulaire();`);
    const sansAlesa = J('SOURCES.filter(s => !s.form && !s.libre).map(s => s.id)');
    verifier(J('infoPresente("alesa")') === false ? (!sansAlesa.includes('alesa') && J('!SOURCE.alesa') && sansAlesa.includes('bourse') && sansAlesa.indexOf('bourse') === sansAlesa.indexOf('vehicule') + 1) : false,
      'question de l’association des élèves absente du formulaire : « Adhésion ALESA » n’est plus proposé, « bourse » reste', sansAlesa.slice(-12).join(','));
    I('S.source = window.__src; appliquerFormulaire();');
    verifier(J('SOURCES.filter(s => !s.form && !s.libre).map(s => s.id).join()') === ordre0.join() && J('!!SOURCE.alesa'), 'question de nouveau reliée : le champ revient à sa place');

    // règles « qui est concerné » : valeurs de départ = règles de l'établissement pilote ; réglage mal formé ignoré
    verifier(J('regleConcerne("presentMatin", null)') === 'encadrees' && J('regleConcerne("presentSoir", null)') === 'encadrees' && J('regleConcerne("sortieSansCours", undefined)') === 'hors-postbac' && J('regleConcerne("repasMercredi", {})') === 'hors-externes'
      && J('regleConcerne("majeurInterlocuteur", null)') === 'majeurs' && J('regleConcerne("photos", null)') === 'tous', 'règles de départ : classes encadrées, hors post-bac, hors externes, majeurs');
    verifier(J('regleConcerne("sortieSansCours", { sortieSansCours: "tous" })') === 'tous' && J('regleConcerne("sortieSansCours", { sortieSansCours: "n-importe-quoi" })') === 'hors-postbac' && J('regleConcerne("sortieSansCours", ["tous"])') === 'hors-postbac'
      && J('regleConcerne("sortieSansCours", "tous")') === 'hors-postbac' && J('regleConcerne("sortieSansCours", { sortieSansCours: { a: 1 } })') === 'hors-postbac', 'réglage choisi appliqué ; valeur inconnue ou mal formée : valeur de départ');
    verifier(JSON.stringify(J('reglesConcerneSures({ sortieSansCours: "tous", repasMercredi: "hors-externes", photos: "bidon", inconnue: "tous", presentMatin: "majeurs" })')) === '{"presentMatin":"majeurs","sortieSansCours":"tous"}'
      && JSON.stringify(J('reglesConcerneSures(null)')) === '{}', 'réglage nettoyé : clés connues, règles connues, écarts à la valeur de départ seulement');
  });

  // ===================================================================
  titre('P67 · Notes entre services : service réglable par profil, sinon déduit des droits');
  await essai('P67', async () => {
    verifier(J('Object.keys(PROFILS_DEFAUT).every(p => JSON.stringify(servicesNotesDuProfil(p, PROFILS_DEFAUT[p])) === JSON.stringify(SERVICES_DU_PROFIL[p]))') && J('Object.keys(PROFILS_DEFAUT).length') === 8,
      'les huit profils de départ gardent leur service (Direction : direction, CPE : vie scolaire, Enseignant : enseignants…)');
    const D = d => `servicesNotesDuProfil("Profil maison", ${JSON.stringify(d)})`;
    verifier(J(D({ Vie_scolaire: 'Modification', Eleves: 'Lecture' })).join() === 'viesco' && J(D({ Intendance: 'Modification' })).join() === 'intendance' && J(D({ Infirmerie: 'Modification' })).join() === 'infirmerie'
      && J(D({ Secretariat: 'Modification' })).join() === 'secretariat' && J(D({ Dossier_scolaire: 'Modification' })).join() === 'secretariat' && J(D({ Administration: 'Modification', Vie_scolaire: 'Modification' })).join() === 'administration'
      && J(D({ Vie_scolaire: 'Lecture', Tableaux: 'Modification' })).length === 0 && J(D(null)).length === 0, 'profil créé par l’établissement : service déduit du domaine qu’il modifie (aucun si rien ne le dit)');
    I('window.__sp = S.servicesProfils; S.servicesProfils = { "Profil maison": "direction", Enseignant: "viesco", Intendance: "tous", CPE: "inconnu", Direction: ["viesco"] }');
    verifier(J(D({ Vie_scolaire: 'Modification' })).join() === 'direction' && J('servicesNotesDuProfil("Enseignant", {})').join() === 'viesco' && J('servicesNotesDuProfil("Intendance", {})').join() === 'intendance'
      && J('servicesNotesDuProfil("CPE", {})').join() === 'viesco' && J('servicesNotesDuProfil("Direction", {})').join() === 'direction', 'réglage du profil : il passe avant ; « tous », service inconnu ou valeur mal formée : ignorés');
    I('S.servicesProfils = "n’importe quoi"'); verifier(J('servicesNotesDuProfil("CPE", {})').join() === 'viesco', 'réglage entier mal formé : sans effet');
    I('S.servicesProfils = window.__sp');
    // écran : une ligne « Service des notes » dans Administration › Profils et droits, enregistrée dans Parametres_generaux
    // les tables du widget d'abord (profils de départ), puis un profil créé par l'établissement
    A.S.adminOnglet = 'installation'; A.ouvrir('admin'); await sleep(400);
    A.d.querySelector('#adm-email').value = 'proprietaire@educagri.fr'; await clic(A, '#adm-installer', 1800);
    await I(`(async () => { await appliquerActions([['AddRecord', T_DRT, null, { Profil: 'Surveillant', ...tous('Aucun'), Eleves: 'Lecture', Vie_scolaire: 'Modification' }]]); await chargerProfil(); })()`); await sleep(400);
    A.S.adminOnglet = 'profils'; A.ouvrir('admin'); await sleep(600);
    const sels = () => [...A.d.querySelectorAll('select[data-svc-notes]')], selDe = p => sels().find(s => s.dataset.svcNotes === p);
    verifier(sels().length === J('S.droitsProfils.length') && sels().length >= 9 && /Service des notes/.test(A.T('#vue')), 'une liste « Service des notes » par profil', String(sels().length));
    verifier(selDe('Surveillant') && selDe('Surveillant').value === '' && /Automatique \(Vie scolaire\)/.test(selDe('Surveillant').options[0].textContent) && /Automatique \(Direction\)/.test(selDe('Direction').options[0].textContent)
      && ![...selDe('Surveillant').options].some(o => o.value === 'tous'), 'par défaut « Automatique », avec le service qui en découle ; « Tout le monde » n’est pas un service de profil');
    const s1 = selDe('Surveillant'); s1.value = 'infirmerie'; A.ev(s1, 'change'); await sleep(1200);
    const enr = JSON.parse(param(A, 'Parametres_generaux', 'services_notes') || 'null');
    verifier(enr && enr.Surveillant === 'infirmerie' && Object.keys(enr).length === 1 && J('servicesNotesDuProfil("Surveillant", {})').join() === 'infirmerie' && selDe('Surveillant').value === 'infirmerie',
      'choix enregistré dans Parametres_generaux (clé « services_notes ») et appliqué', JSON.stringify(enr));
    I('S.servicesProfils = null; S.servNotesLigne = null'); await I('chargerAnnee()'); await sleep(300);
    verifier(J('S.servicesProfils && S.servicesProfils.Surveillant') === 'infirmerie', 'relu au démarrage avec les autres réglages généraux (une seule lecture de la table)');
    const s2 = selDe('Surveillant'); s2.value = ''; A.ev(s2, 'change'); await sleep(1200);
    verifier(param(A, 'Parametres_generaux', 'services_notes') === '{}' && J('servicesNotesDuProfil("Surveillant", { Vie_scolaire: "Modification" })').join() === 'viesco', '« Automatique » retire le réglage');
    verifier(J('TABLE_PARAM.services_notes') === 'Parametres_generaux' && !('Service_notes' in A.db.Droits_profils) && Object.keys(A.db.Droits_profils).length === J('DOMAINES.length') + 2, 'aucune table ni colonne ajoutée : le réglage est une clé de Parametres_generaux');
    verifier(!exceptions(A).length, 'aucune erreur pendant ces essais', exceptions(A).map(x => x.msg).join(' | '));
  });

  // ===================================================================
  titre('P63 · Administration : exemples d’adresses neutres ou du domaine de la personne connectée');
  await essai('P63', async () => {
    verifier(['17', '29', '20', '01', '02', '05', '06'].every(n => !/educagri/.test(module_(n))), 'plus d’adresse « educagri.fr » écrite dans les modules 17, 20 et 30 (et 01, 02, 05, 06, 17 bis, qui ont reçu du code du module 20)');
    A.S.adminOnglet = 'utilisateurs'; A.ouvrir('admin'); await sleep(500);
    const dom = J('domaineExemple()');
    verifier(A.d.querySelector('#nv-email').placeholder === `adresse@${dom}` && A.d.querySelector('#nv-lot').placeholder === `Dupont Marie ; marie.dupont@${dom} ; Vie scolaire`, 'Beauregard · Utilisateurs : exemples au domaine de la personne connectée, profil « Vie scolaire »',
      A.d.querySelector('#nv-lot').placeholder);
    A.S.adminOnglet = 'installation'; A.ouvrir('admin'); await sleep(500);
    verifier(A.d.querySelector('#adm-email').placeholder === `prenom.nom@${dom}`, 'Beauregard · Installation : même exemple qu’avant pour une adresse educagri', A.d.querySelector('#adm-email').placeholder);
    N.S.adminOnglet = 'utilisateurs'; N.ouvrir('admin'); await sleep(500);
    const pN = N.d.querySelector('#nv-email').placeholder + ' ' + N.d.querySelector('#nv-lot').placeholder;
    verifier(!/educagri/.test(pN) && /@(autre-lycee\.fr|exemple\.fr)/.test(pN), 'autre établissement : aucun exemple « educagri.fr »', pN);
    I('window.__moi = S.moi; S.moi = ""'); verifier(J('exempleAdresse()') === 'prenom.nom@exemple.fr', 'personne non reconnue : domaine neutre « exemple.fr »'); I('S.moi = window.__moi');
  });

  // ===================================================================
  titre('P54 · Colonne « Élève » : numéro de démarche appliqué à la formule, recalcul proposé dans l’administration');
  await essai('P54', async () => {
    verifier(/Demarche_150389_champs/.test(JN('FORMULE_ELEVE')) && !/143979/.test(JN('FORMULE_ELEVE')), 'autre établissement : la formule cite sa table dès que le numéro est connu', JN('FORMULE_ELEVE').slice(0, 80));
    A.S.adminOnglet = 'annee'; A.ouvrir('admin'); await sleep(500);
    const b = A.d.querySelector('#an-recalc-eleve');
    verifier(!!b && /colonne « Élève »/.test(A.T('#vue')), 'Administration › Année scolaire : « recalculer la colonne « Élève » »');
    if (b) {
      const avant = A.appels.actions; b.click(); await sleep(1500);
      const tablesEleve = J('Object.entries(FORMULES_CONNUES()).filter(([, c]) => c.includes("Eleve")).map(([t]) => t)');
      const refaites = tablesEleve.filter(t => A.formules[t] && A.formules[t].Eleve && A.formules[t].Eleve.isFormula && /Demarche_143979_champs\.lookupOne/.test(A.formules[t].Eleve.formula));
      verifier(A.appels.actions > avant && refaites.length > 0 && !/impossible/.test(A.erreurAffichee()), 'clic : la formule est réécrite dans les tables du widget qui ont une colonne « Élève »', `${refaites.length} table(s) · ${A.erreurAffichee()}`);
    }
    // (relecture) nom ou prénom relié autrement que par une question : aucune colonne à citer, la formule n'est pas écrite
    verifier(J('formuleElevePossible()') === true, 'document pilote : nom et prénom reliés à des questions, formule possible');
    I('window.__f = S.formulaire; S.formulaire = { ...(S.formulaire || {}), liens: { ...((S.formulaire || {}).liens || {}), prenom: { mode: "deposant", champ: "prenom" } } }; S._formNettoye = S.formulaire');
    const av2 = A.appels.actions, r2 = await I('colonneEleveCalculee(T_INT, true)');
    verifier(J('formuleElevePossible()') === false && r2 === false && A.appels.actions === av2, 'prénom lu chez le déposant : la formule n’est écrite dans aucune table');
    if (A.d.querySelector('#an-recalc-eleve')) { A.d.querySelector('#an-recalc-eleve').click(); await sleep(500);
      verifier(/n’est pas relié à une question du formulaire/.test(A.erreurAffichee()) && A.appels.actions === av2, '« recalculer la colonne « Élève » » le dit, sans rien écrire', A.erreurAffichee()); I('erreur("")'); }
    I('S.formulaire = { ...(window.__f || {}), liens: { ...((window.__f || {}).liens || {}), nom: { mode: "fixe", valeur: "X" } } }; S._formNettoye = S.formulaire');
    verifier(J('formuleElevePossible()') === false, 'nom en texte fixe : pareil');
    I('S.formulaire = window.__f; S._formNettoye = S.formulaire');
    verifier(J('formuleElevePossible()') === true, 'correspondance remise : formule de nouveau possible');
    verifier(!exceptions(A).length && !exceptions(N).length, 'aucune erreur sur les deux documents', [...exceptions(A), ...exceptions(N)].map(x => x.msg).join(' | '));
  });

  console.log(`\n=== ${ok} vérifications réussies, ${ko} en échec ===`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

function dmyJS(v) { return /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? v : null; }
