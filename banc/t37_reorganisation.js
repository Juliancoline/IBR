// Banc alpha 0.73.10, groupe « Réorganisation du code » (propositions P95 à P119 de docs/PROPOSITIONS.md) : aucun changement de comportement.
// 1. Structure : aucun nom déclaré deux fois au premier niveau du widget assemblé ; chaque outil commun déclaré une seule fois, dans le module
//    attendu ; les anciennes copies ont disparu ; numéros de section des modules égaux à leur rang (P96).
// 2. Outils réunis (P110, P111, P112, P98, P105, et ce que les couloirs précédents ont réuni : P99, P101, P106) : chaque résultat est comparé
//    à celui de l'ancienne copie, recopiée ici telle qu'elle était dans l'alpha 0.73.9 publiée (c93f42e) et nommée « __ref… ».
// 3. Déclarations (P108, P102, P113) : toute information de S déclarée au départ ; « col » et « P » ne se recouvrent plus ; registre des tables
//    dont les listes (installation, « Mon accès », sauvegarde, corbeille, annulation, purge, rechargement) sont comparées aux anciennes.
// 4. Modules scindés (P114 à P118) : chaque nom déplacé des modules 09, 19, 20, 22, 24 et 28 existe toujours, une seule fois, dans son
//    nouveau module ; les onglets de la fiche élève (P117) donnent le même HTML que l'alpha 0.73.9 publiée, avec et sans formulaire relié.
// 5. Pages (P119) : registre des pages ; chaque table qui en est tirée (affichage, domaine, lectures, espace, service, tuile, sous-espace, visite,
//    rubrique de l'aide, premiers pas, application du profil) est comparée, page par page, à l'ancienne, recopiée ici.
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const acorn = require('acorn');
const eslintScope = require('eslint-scope');
const { creer, sleep } = require('./banc.js');
const { js, html, resultats: RESULTATS } = require('./fichiers.js');
const OUT = path.join(RESULTATS, 'reorganisation'); fs.mkdirSync(OUT, { recursive: true });
const SRC = path.join(__dirname, '..', 'src', 'js');
let ok = 0, ko = 0; const verifier = (cond, lib, detail = '') => { if (cond) { ok++; console.log('  ✓', lib); } else { ko++; console.log('  ✗', lib, detail ? '→ ' + String(detail).slice(0, 600) : ''); } };
const titre = t => console.log(`\n■ ${t}`);
const egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const lireBlob = (E, b) => new Promise((res, rej) => { const r = new E.w.FileReader(); r.onload = () => res(Buffer.from(r.result).toString('utf8')); r.onerror = rej; r.readAsArrayBuffer(b); });

// ===================================================================
titre('Structure du widget assemblé et des modules');
const arbre = acorn.parse(js, { ecmaVersion: 'latest', sourceType: 'script' });
const noms = [];
arbre.body.forEach(n => {
  if (n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') noms.push(n.id.name);
  if (n.type === 'VariableDeclaration') n.declarations.forEach(d => { if (d.id.type === 'Identifier') noms.push(d.id.name); });
});
const doubles = noms.filter((x, i) => noms.indexOf(x) !== i);
verifier(noms.length > 1500 && !doubles.length, `aucun nom déclaré deux fois au premier niveau (${noms.length} noms ; une fonction déclarée deux fois ne serait pas une erreur de syntaxe)`, doubles.join(', '));
const modules = fs.readdirSync(SRC).filter(f => /^\d{2}_.*\.js$/.test(f)).sort();
const textes = Object.fromEntries(modules.map(f => [f, fs.readFileSync(path.join(SRC, f), 'utf8')]));
const declarePar = nom => modules.filter(f => new RegExp(`^(?:const|let|function|async function) ${nom.replace(/\$/g, '\\$')}\\b|^(?:const|let) (?:[^=;\\n]*=[^;\\n]*?, )?${nom}\\s*=(?![=>])`, 'm').test(textes[f]));
// outils communs : nom → début du fichier du module qui le déclare
const OUTILS = {
  '02_section_02_': ['sansAccents', 'lettres', 'pl', 'nomPrenomEleve', 'nomDeFichier', 'r2', 'eur', 'nombre', 'cloner', 'rgbDe', 'aujourdhuiUTC', 'MOIS_SCOLAIRES', 'dateHeure', 'dateSaisie',
    'isoJ', 'isoDeFr', 'frDeIso', 'lireJSON', 'estDicoJSON', 'textesDeListe', 'texteRelu', 'textesRelus', 'enLignes', 'courtClasse', 'libelleDe', 'optionsEleve', 'eleveParId',
    'eleveDossier', 'classesPresentes', 'regimesPresents', 'lienSur', 'telechargerTexte', 'telechargerCSV', 'celluleCSV', 'texteCSV'],
  '02_section_02b_': ['compter', 'collecterGraphes', 'barres', 'anneau', 'pasAxe', 'echelleAxe'],
  '13_section_13b_': ['salutation', 'civEleve', 'civResp', 'dateLongue', 'dateLettre', 'heureFr', 'adresseLignes', 'texteRiche'],
  '10_': ['ligneJournal', 'ligneJournalEleve'],
  '13_section_13_': ['creerTableSuivie', 'colonneEleveCalculee'],
  '01_': ['anneeScolaire'],
  '11_': ['anneeDebutTarifs'],   // P101 (alpha 0.73.13) : anneeTarifs retirée, les titres de l'intendance passent par anneeScolaire (module 01)
  '12_': ['libelleLot', 'rangLot', 'comparerLots'],
};
const malRanges = [];
Object.entries(OUTILS).forEach(([m, L]) => L.forEach(n => { const d = declarePar(n); if (d.length !== 1 || !d[0].startsWith(m)) malRanges.push(`${n} : ${d.join(', ') || 'introuvable'}`); }));
verifier(!malRanges.length, `${Object.values(OUTILS).flat().length} outils communs déclarés une seule fois, chacun dans son module (02, 02 bis, 13 bis, 10, 13, 01, 11, 12)`, malRanges.join(' ; '));
const anciens = ['objetEffectifs', 'objetConf', 'objetPension', 'objetRef', 'plF', 'pluriel', 'texteConf', 'texteDsc', 'chainesConf', 'listeRef', 'cle', 'libLotAvoir', 'anneeAvoir', 'tarifsDefaut', 'libLot', 'libLotP', 'anneeTarifs'];
const restes = anciens.filter(n => noms.includes(n));   // au premier niveau du widget assemblé (des variables locales peuvent s'appeler « cle »)
verifier(!restes.length, 'anciennes copies retirées (objetEffectifs, objetConf, objetPension, objetRef, plF, pluriel, texteConf, texteDsc, chainesConf, listeRef, cle, libLotAvoir, anneeAvoir, tarifsDefaut…)', restes.join(', '));
const compte = re => (js.match(re) || []).length;
verifier(compte(/replace\(\/\[\^\\p\{L\}\\d\]\+\/gu, '_'\)/g) === 1, 'nettoyage du nom de fichier écrit une seule fois (nomDeFichier)', compte(/replace\(\/\[\^\\p\{L\}\\d\]\+\/gu, '_'\)/g));
verifier(compte(/parseInt\(c\.slice\(k, k \+ 2\), 16\)|parseInt\([\w.]+\.slice\(k, k \+ 2\), 16\)/g) === 1, 'couleur en trois nombres écrite une seule fois (rgbDe)');
verifier(compte(/Math\.max\(5, Math\.ceil\(\(max - min\) \/ 5 \/ 5\) \* 5\)/g) === 1 && compte(/Math\.ceil\(max \/ 5 \/ 5\)/g) === 0, 'pas des axes écrit une seule fois (pasAxe)');
verifier(compte(/Saisi_le: new Date\(\)\.toISOString\(\)/g) === 2, 'lignes du journal : une seule fabrique (ligneJournal), plus la ligne inverse de « ↶ Annuler » (module 20)', compte(/Saisi_le: new Date\(\)\.toISOString\(\)/g));
verifier(compte(/=== null \|\| [\w.]+ === undefined \|\| [\w.]+ === ''/g) === 1 && compte(/!== null && [\w.[\]]+ !== undefined && [\w.[\]]+ !== ''/g) === 0, 'test « valeur vide » écrit une seule fois (vide)');
verifier(compte(/\[\.\.\.new Set\([\w.]+\.map\(e => e\[COL\.classe\]\)\.filter\(Boolean\)\)\]\.sort\(triClasses\)/g) === 1, 'liste des classes présentes écrite une seule fois (classesPresentes)');
const avecNow = modules.filter(f => /formula: 'NOW\(\)'/.test(textes[f]));
verifier(avecNow.join() === '05_section_05c_corrections_et_suivi.js,11_section_11_tarifs_remises_de_stage.js,20_section_20_outils_transverses_chargement_par.js' && /DECL_MODIFIE = \[\['Modifie_le', 'NOW\(\)'\]/.test(js),
  'création d’une table suivie écrite une seule fois (creerTableSuivie) ; restent seulement les créations groupées (FREGATA et suivi, tarifs, corbeille et consultations)', avecNow.join(', '));
verifier(!/[\u0300-\u036f]/.test(js), 'aucun caractère invisible d’accent dans le code (expressions écrites \\u0300-\\u036f)');
verifier(!/[\u0300-\u036f]/.test(fs.readFileSync(path.join(__dirname, '..', 'decouper.js'), 'utf8')) && /\.replace\(\/\[\\u0300-\\u036f\]\/g, ''\)/.test(fs.readFileSync(path.join(__dirname, '..', 'decouper.js'), 'utf8')),
  'decouper.js non plus : même expression, écrite \\u0300-\\u036f (reprise après relecture)');
// « b » dans le nom du fichier : « bis » dans le titre ; « c » : « ter » (P114, module 5 ter)
const sections = modules.filter(f => !f.startsWith('00_')).map(f => { const m = /^(\d{2})_section_(\d{2})([bc]?)_/.exec(f); const t = /^\/\/ (\d+)( bis| ter)?\. /m.exec(textes[f].split('\n')[1] || ''); return [f, m, t]; });
const fautes = sections.filter(([f, m, t]) => !m || m[1] !== m[2] || !t || Number(t[1]) !== Number(m[1]) || (t[2] || '') !== ({ b: ' bis', c: ' ter' }[m[3]] || '')).map(([f]) => f);
verifier(!fautes.length && modules.length === 40, `numéro de section de chaque module égal à son rang, « bis » et « ter » compris (P96 ; ${modules.length} modules)`, fautes.join(', '));

// P102 : noms qui se recouvraient
verifier(!noms.includes('col') && declarePar('colSaisie').join() === '05_section_05c_corrections_et_suivi.js', 'P102 : la fonction commune « col » s’appelle colSaisie (module 5 ter depuis P114) ; « col » ne désigne plus que des variables locales');
const jetonsP = [...acorn.tokenizer(textes['28_section_28_formulaire.js'], { ecmaVersion: 'latest' })].filter(t => t.type.label === 'name' && t.value === 'P').length;
verifier(jetonsP === 0 && /\bcorresp\b/.test(textes['28_section_28_formulaire.js']), 'P102 : dans le module 28, la correspondance du formulaire s’appelle « corresp » ; aucun « P » n’y masque plus la constante des colonnes de suivi', jetonsP);

// ----- Reprise après relecture -----
// Qui se sert de quoi : références globales de chaque module (eslint-scope, module par module ; une variable locale du même nom ne compte pas)
const libModule = f => f.replace(/^(\d{2})_section_\d+([bc]?)_.*$/, (x, n, b) => n + ({ b: ' bis', c: ' ter' }[b] || '')).replace(/_en_tete\.js$/, '');
const luesPar = Object.fromEntries(modules.map(f => [f, new Set(eslintScope.analyze(acorn.parse(textes[f], { ecmaVersion: 'latest', ranges: true }), { ecmaVersion: 2022, sourceType: 'script' }).globalScope.through.map(r => r.identifier.name))]));
// En-têtes des modules 02 bis et 13 bis : les modules cités entre parenthèses sont exactement ceux qui s'en servent (hors module d'origine)
[['02_section_02b_', '07'], ['13_section_13b_', '18']].forEach(([m, origine]) => {
  const f = modules.find(x => x.startsWith(m)), siens = OUTILS[m];
  const servent = modules.filter(x => x !== f && libModule(x) !== origine && siens.some(n => luesPar[x].has(n))).map(libModule).sort();
  const cites = [...textes[f].split('\n').slice(0, 4).join('\n').matchAll(/\((\d{2}(?: bis| ter)?)\)/g)].map(x => x[1]).sort();
  verifier(servent.length > 1 && egal(servent, cites), `en-tête du module ${libModule(f)} : cite les modules qui s’en servent (${servent.join(', ')}), et eux seuls`, `cités : ${cites.join(', ')} ; réels : ${servent.join(', ')}`);
});
// P112 : plus aucune copie locale de « élève d'après son id » (modules 05, 06, 12, 19 bis, 25) : eleveParId (module 02) partout
verifier(compte(/S\.eleves\.find\(\w+ => \w+\.id === Number\(/g) === 1 && compte(/id => S\.eleves\.find\(/g) === 1 && declarePar('eleveParId').length === 1,
  'P112 : « élève d’après son id » écrit une seule fois (eleveParId) ; les copies des pensions et des examens, et les recherches écrites en ligne, s’en servent', compte(/S\.eleves\.find\(\w+ => \w+\.id === Number\(/g));
// P101 : plus aucun titre qui recompose « an-an+1 » à la main (accueil, effectif à l'écran et en PDF) : anneeScolaire (module 01)
verifier(!/\$\{an\}-\$\{an \+ 1\}/.test(js) && compte(/const anneeSco = anneeScolaire\(\)/g) === 2 && compte(/\$\{anneeSco\}/g) === 3,
  'P101 : « an-an+1 » n’est plus recomposé à la main dans les titres (accueil, effectif à l’écran et en PDF : anneeScolaire)', compte(/\$\{anneeSco\}/g));
// P107 : le bloc de migration est fermé, et ne contient que la migration (les réponses du formulaire pour l'intendance sont avant lui)
{
  const t13 = textes[modules.find(f => f.startsWith('13_section_13_'))], deb = t13.indexOf('// Migration « Unifier les données »'), fin = t13.indexOf('// ===== Fin du bloc de migration « Unifier les données »');
  const declsDe = t => [...t.matchAll(/^(?:async function|function|const|let) ([\w$]+)/gm)].map(x => x[1]);
  const dedans = declsDe(t13.slice(deb, fin)), apres = declsDe(t13.slice(fin));
  verifier(deb > 0 && fin > deb && !apres.length && !dedans.includes('payeurForm') && !dedans.includes('ribForm') && dedans[0] === 'COLS_INT_OBSOLETES' && dedans[dedans.length - 1] === 'unifierIntendance'
    && declsDe(t13.slice(0, deb)).includes('payeurForm') && declsDe(t13.slice(0, deb)).includes('ribForm'),
    `P107 : module 13, bloc de migration fermé par une ligne de fin ; il va de COLS_INT_OBSOLETES à unifierIntendance (${dedans.length} déclarations) et rien ne le suit ; payeurForm et ribForm sont avant lui`, `${deb} ${fin} ${dedans.join(',')} | après : ${apres.join(',')}`);
}
// P97 : iconeDoc sans l'entrée « courrier » (aucun document du catalogue n'a ce type ; les courriers de publipostage ont leur icône à part)
verifier(/^const iconeDoc = type => \(\{ lettre: '✉', avoir: '€', special: '▦' \}\)\[type\] \|\| '▤';/m.test(js), 'P97 : iconeDoc sans l’entrée « courrier », qui ne servait à aucun document');
// P102 : aucun test du banc n'appelle encore « col » (ni « cle ») dans le code du widget : ceux qui l'écrivent ont leur propre fonction locale
{
  const BANC = __dirname, fautifs = [];
  fs.readdirSync(BANC).filter(f => /\.js$/.test(f) && f !== path.basename(__filename)).forEach(f => { const t = fs.readFileSync(path.join(BANC, f), 'utf8');
    ['col', 'cle'].forEach(n => { if (new RegExp(`(?<![\\w.$'"])${n}\\(`).test(t) && !new RegExp(`(?:const|let|,) ${n} = `).test(t)) fautifs.push(`${f} : ${n}(`); }); });
  verifier(!fautifs.length, 'P102 : dans le banc, plus aucun appel à « col( » ni à « cle( » sans fonction locale de ce nom (t35 : colSaisie)', fautifs.join(' ; '));
}

// P108 : toutes les informations de S sont déclarées au départ (module 04)
const litteralS = (() => { for (const n of arbre.body) if (n.type === 'VariableDeclaration') for (const d of n.declarations) if (d.id.name === 'S') return d.init; })();
const clesS = litteralS.properties.map(p => p.key.name || p.key.value), declS = new Set(clesS);
const utilS = new Map(), dynS = [];
const noter = (k, n) => { if (!utilS.has(k)) utilS.set(k, n.start); };
const parcourir = n => {
  if (!n || typeof n.type !== 'string') return;
  if (n.type === 'MemberExpression' && n.object.type === 'Identifier' && n.object.name === 'S') {
    if (!n.computed) noter(n.property.name, n); else if (n.property.type === 'Literal') noter(String(n.property.value), n); else dynS.push(n.start);
  }
  if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.property.name === 'assign' && n.arguments[0] && n.arguments[0].type === 'Identifier' && n.arguments[0].name === 'S') {
    if (n.arguments[1] && n.arguments[1].type === 'ObjectExpression') n.arguments[1].properties.forEach(p => noter(p.key.name || p.key.value, n)); else dynS.push(n.start);
  }
  for (const k in n) { if (k === 'loc') continue; const v = n[k]; if (Array.isArray(v)) v.forEach(parcourir); else if (v && typeof v.type === 'string') parcourir(v); }
};
parcourir(arbre);
const nonDeclarees = [...utilS.keys()].filter(k => !declS.has(k));
// 360 informations déclarées par P108, moins « alias » (P117 : écrite pour compatibilité, lue nulle part, supprimée)
verifier(clesS.length === declS.size && clesS.length >= 359 && !declS.has('alias') && !utilS.has('alias'), `P108 : objet S déclaré sans clé en double (${clesS.length} informations ; P117 : plus d’« alias »)`, clesS.filter((k, i) => clesS.indexOf(k) !== i).join(', '));
verifier(!nonDeclarees.length, `P108 : chaque information de S lue ou écrite par le widget (${utilS.size}, S.x, S['x'] et Object.assign(S, { … })) est déclarée dans S (module 04)`, nonDeclarees.join(', '));
// accès par nom calculé (S[k]) : les noms viennent de listes écrites dans le code ; chacune est vérifiée
const listesS = js.match(/const (?:FILTRES_MEMO|CONTEXTE_PAGE|REPERE_PAGE) = [\s\S]*?;\n/g) || [];
const nomsListes = listesS.flatMap(t => t.match(/'[A-Za-z_]\w*'/g) || []).map(x => x.slice(1, -1));
const copieDsc = (/function copieDsc[\s\S]*?const C = \{([\s\S]*?)\};/.exec(js) || [])[1] || '';
const nomsCopie = (copieDsc.match(/\b(\w+):/g) || []).map(x => x.slice(0, -1));
const autres = [...js.matchAll(/\[\['#[\w-]+', '(\w+)'\], \['#[\w-]+', '(\w+)'\], \['#[\w-]+', '(\w+)'\]\]\.forEach\(\(\[id, k\]\)/g)].flatMap(m => m.slice(1));
const horsS = [...nomsListes, ...nomsCopie, ...autres].filter(k => !declS.has(k));
// alpha 0.73.13 (décision P134 du 8 décembre 2026) : deux accès de plus, tous deux sur les noms de FILTRES_MEMO (vérifiés ici) : valeurs de départ
// des filtres (FILTRES_DEPART) et leur remise à zéro (oublierFiltres)
verifier(listesS.length === 3 && nomsCopie.length === 7 && autres.length === 6 && dynS.length === 12 && !horsS.length,
  `P108 : les noms lus par S[k] (FILTRES_MEMO, CONTEXTE_PAGE, REPERE_PAGE, copieDsc, filtres des pensions et du publipostage) sont tous déclarés ; ${dynS.length} accès calculés connus`, `${listesS.length} ${nomsCopie.length} ${autres.length} ${dynS.length} ${horsS.join(', ')}`);
const nouvelles = clesS.filter(k => litteralS.properties.find(p => (p.key.name || p.key.value) === k).value.type === 'Identifier' && litteralS.properties.find(p => (p.key.name || p.key.value) === k).value.name === 'undefined');
verifier(nouvelles.length === 192, `P108 : les ${nouvelles.length} informations ajoutées à la déclaration valent undefined au départ (« pas encore définie », comme avant)`, nouvelles.length);

// P113 : registre des tables ; plus aucune longue liste de tables écrite à la main hors du registre et de ses deux ordres
const longues = [];
const chercher = n => { if (!n || typeof n.type !== 'string') return; if (n.type === 'ArrayExpression' && n.elements.filter(e => e && ((e.type === 'Identifier' && /^T_[A-Z]+$/.test(e.name)) || (e.type === 'Literal' && /^(Pension_parametres|Fregata_import)$/.test(e.value)))).length >= 10) longues.push(js.slice(n.start, n.start + 60));
  for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(chercher); else if (v && typeof v.type === 'string') chercher(v); } };
chercher(arbre);
verifier(longues.length === 2 && longues.every(x => /^\[T_HORS, T_USR|^\[T_USR, T_DRT, T_CNX, T_PGEN, T_PVS, T_CAND/.test(x)) && declarePar('TABLES_DU_WIDGET').join() === '20_section_20_outils_transverses_chargement_par.js',
  'P113 : un seul registre des tables (module 20) ; seules listes de dix tables ou plus : l’ordre de la sauvegarde et celui de l’installation', longues.join(' | '));

// P114 à P118 : modules scindés. Ancienne liste : chaque nom de premier niveau déplacé (module d'origine dans l'alpha 0.73.9 publiée → début du
// fichier qui le déclare maintenant). Chacun doit exister une seule fois, dans son nouveau module.
titre('Modules scindés : chaque nom déplacé existe une seule fois, dans son nouveau module (P114 à P118)');
const DEPLACES = {
  // P114 : module 09 → moteur des corrections et suivi (5 ter), formulaire de la fiche (06)
  '05_section_05c_': ['T_DEC', 'T_COR', 'T_JOU', 'DATE_COLS', 'COLS_CORRIGIBLES', 'corrigible', 'FORMULE_AUTEUR', 'colSaisie', 'colonnesDecrites', 'assurerTablesSuivi', 'TABLES_SUIVI',
    'tablesSuiviDe', 'chargerSuivi', 'casParticulier', 'evenementsImportants', 'appliquerCorrections', 'lignesHors', 'estHors', 'brutComplet', 'recalculer', 'valeurAffichee',
    'actionsModif', 'executer', 'lancer'],
  // P114 (09), P118 (20), P117 (28) : fiche élève
  '06_section_06_': ['champsEdition', 'lireSaisie', 'formulaireEdition', 'brancherEdition', 'pdfFiche', 'infosRespHTML', 'libresOnglet', 'famillesOnglet', 'autresReponsesHTML', 'enteteFamillesHTML'],
  // P115 : module 19 → infirmerie (19 bis), application du profil (29 bis), outils de l'administration (17) ; P117 : santeFormHTML (28)
  '19_section_19b_': ['T_INF', 'T_SANTE', 'santeMaj', 'reperesSurs', 'COL_SANTE', 'santeLue', 'chargerInfirmerie', 'vraiTexte', 'sante', 'ouiNonDispositif', 'santeDe', 'relireSante',
    'majSante', 'reperesHTML', 'listeReperesHTML', 'brancherReperes', 'SANS_NOTE', '_carnetPar', 'carnetParDossier', 'notesDe', 'suiviParticulier', 'vueInfirmerie', 'sectionEPS',
    'brancherEPS', 'formulaireSante', 'ficheSante', 'santeFormHTML'],
  '29_section_29b_': ['_vueDeRendre', '_profilsAppliques', 'appliquerProfilModule04', 'rendreModule04', 'avecProfil'],
  '17_section_17_': ['incoherences', 'confirmerAuto'],
  // P118 : module 20 → onglets de réglage de l'administration (17 bis), recherche de l'accueil (05)
  '17_section_17b_': ['ongletRegimes', 'brancherRegimes', 'frJ', 'joursEntreprise', 'periodesDeJours', 'semainesAlternance', 'editeurAlternance', 'ongletClasses', 'brancherClasses',
    'renommerOctobre', 'motPeriode', 'ongletAnnee', 'brancherAnnee', 'etapesDemarrage', 'REGLAGES_SERVICES', 'formulaireEtabHTML', 'lireFormulaireEtab', 'ecrireEtab', 'ongletDemarrage',
    'enregistrerEtab', 'brancherDemarrage', 'ongletSynchro', 'dossiersVivants', 'calculerPurges', 'confirmationPurge', 'journalConsultHTML', '_journalConsult', 'ongletDonnees', 'brancherDonnees'],
  '05_section_05_': ['rechercheTiersPermise', 'fregataParDossier', '_tiersMemo', 'oublierTiers', 'indexTiers', 'calculerTiers', 'resultatsRecherche', 'zoneRecherche', 'brancherRecherche'],
  // P116 : module 22 → moteur de documents (14 bis)
  '14_section_14b_': ['CATALOGUE_PDF', 'COULEUR_SERVICE_PDF', 'GRAPHES_STATS', 'titreGrapheActuel', 'OUI_NON', 'OPT_ANNOT', 'DETAILS_PDF', 'REGLAGES_MEP', 'COULEURS_MODELE', 'COMMUN_DEFAUT',
    'TEXTES_LETTRES', 'CHAMPS_LETTRES', 'CHAMPS_TABLEAUX', 'CHAMPS_AVOIR', 'assurerTableModeles', 'chargerModeles', 'modeleBrut', 'communDefaut', 'communModeles', 'signataireCommun',
    'modelePDF', 'optionsDe', 'optionsDoc', 'enregistrerModele', 'supprimerModele', 'peutModifierModeles', 'varsModele', 'remplirModele', 'segmentsGras', 'paragraphesPDF', 'texteLettre',
    'couleurModele', 'logosCourrier', 'piedLignes', 'enteteCourrier', 'piedCourrier', 'logoEnteteLettre', 'piedLettre', 'tailleQuiTient', 'documentEssai', 'lettreAjustee', 'titreModele',
    'sectionsStatistiques', 'sectionsTravail', 'NOMS_EX', 'classesEx', 'elevesEx', 'SOUS_EX', 'EXEMPLES_PDF', 'AVOIR_EXEMPLE', 'lettreExemple', 'pdfExemple', 'apercuPossible',
    '_workerPdfJs', 'chargerPdfJs', 'pagesPDFDans'],
  // P117 : fin du module 28 → statistiques (07), tableaux de travail (08), intendance (13), courriers (23)
  '07_section_07_': ['PCS_GROUPES', 'groupePCS', 'SEUIL_STATS_FORM', 'SEUIL_MODALITE', 'statsFormHTML'],
  '08_section_08_': ['COUVERT_TAB', 'GROUPE_TAB', 'majSourcesForm'],
  '13_section_13_': ['payeurForm', 'ribForm'],
  '23_section_23_': ['COUVERT_COURRIER', 'GROUPE_COURRIER', 'champsFormCourrier', 'sigForm', 'paysResp', 'adresseResp'],
};
// Noms cités par les propositions qui restent où ils étaient
const RESTES = { '06_section_06_': ['afficherFiche', 'PANNEAUX'], '17_section_17_': ['vueAdmin'], '28_section_28_': ['infoPresente', 'appliquerFormulaire', 'voitProtege', 'texteInfo', 'champsInfosHTML'],
  '22_section_22_': ['vueModeles', 'brancherModeles', 'rendreApercuModele', 'planifierApercu'], '19_section_19_': ['assurerTablesCandInf', 'vueMap', 'vueElections', 'chargerCandidatures'],
  '20_section_20_': ['chargerUneFois', 'appliquerClasses', 'appliquerRegimes', 'etatSynchro', 'alerteSynchro', 'tracerConsultation', 'sauvegarder', 'TABLES_PAR_DOSSIER', 'TABLES_DU_WIDGET'],
  '09_section_09_': ['T_FREG', 'importerFregata', 'rapprocher', 'decider', 'corriger', 'vueFregata', 'integrerEleve', 'retirerHors'], '24_section_24_': ['vueDossier'] };
const malPlaces = [];
[DEPLACES, RESTES].forEach(L => Object.entries(L).forEach(([m, l]) => l.forEach(n => { const d = declarePar(n); if (d.length !== 1 || !d[0].startsWith(m) || noms.filter(x => x === n).length !== 1) malPlaces.push(`${n} : ${d.join(', ') || 'introuvable'}`); })));
verifier(!malPlaces.length && Object.values(DEPLACES).flat().length === 178, `${Object.values(DEPLACES).flat().length} noms déplacés et ${Object.values(RESTES).flat().length} noms restés en place : chacun déclaré une seule fois, dans le module attendu`, malPlaces.join(' ; '));
verifier(!modules.filter(f => f.startsWith('20_')).some(f => /^(?:async )?function onglet\w*\(/m.test(textes[f])), 'P118 : plus aucun onglet de l’administration dans le module 20 (outils communs seulement)');
verifier(!/^\s*PANNEAUX\s*\[/m.test(js) && !/PANNEAUX\[k\] =/.test(js) && (js.match(/autresReponsesHTML\(e, '(eleve|familles|scolarite|vie|besoins)'\)/g) || []).length === 5,
  'P117 : les onglets de la fiche appellent eux-mêmes les réponses du formulaire (PANNEAUX n’est plus remplacé au chargement)');
// P115, adapté par P119 : les 23 vues de page enveloppées le sont par une seule ligne du module 29 bis, qui parcourt le registre des pages ; restent
// écrites à la main la fiche élève et la fiche santé (affichages appelés par les pages). Le décompte des 25 enveloppes est vérifié dans le widget
// lui-même (section « Registre des pages »), page par page.
const t29b = textes[modules.find(f => f.startsWith('29_section_29b_'))];
verifier(/^PAGES_DU_WIDGET\.forEach\(x => \{ if \(x\.poser\) x\.poser\(avecProfil\(x\.vue\(\)\)\); \}\);$/m.test(t29b) && /^afficherFiche = avecProfil\(afficherFiche\); ficheSante = avecProfil\(ficheSante\);$/m.test(t29b)
  && compte(/= avecProfil\(/g) === 2 && compte(/avecProfil\(/g) === 3 && modules.filter(f => /avecProfil\(/.test(textes[f])).length === 1,
  'P115 et P119 : l’application du profil à chaque page est écrite à un seul endroit, le module 29 bis (pages du registre, fiche élève, fiche santé)');
// P119 : les listes de pages ne sont plus écrites à la main ; elles sont tirées du registre des pages (module 04)
const initDe = nom => { for (const n of arbre.body) if (n.type === 'VariableDeclaration') for (const d of n.declarations) if (d.id.name === nom) return d.init; return null; };
const ecritesMain = ['DOMAINE_PAGE', 'SOUS_ESPACE', 'PAGE_CHARGE', 'PAGES_PREMIERS_PAS', 'SERVICES_DEF', 'ESPACES_GENERAUX'].filter(n => { const i = initDe(n); return !i || i.type === 'ObjectExpression' || (i.type === 'NewExpression' && i.arguments[0] && i.arguments[0].type === 'ArrayExpression') || (i.type === 'ArrayExpression'); });
verifier(declarePar('PAGES_DU_WIDGET').join() === '04_section_04_etat_de_l_application.js' && !ecritesMain.length && !/\baide: vueAide\b|\{ eleves: 'eleves', stats: 'stats', tableaux: 'tableaux'|\/\^inf-\/\.test\(k\)|\['eleves', 'stats', 'tableaux', 'tableau', 'editeur'\]/.test(js),
  'P119 : un seul registre des pages (module 04) ; rendre, DOMAINE_PAGE, SOUS_ESPACE, PAGE_CHARGE, PAGES_PREMIERS_PAS, SERVICES_DEF, ESPACES_GENERAUX, pageTuile, espaceDePage, la rubrique de l’aide et la visite en sont tirés', ecritesMain.join(', '));
// l'ordre des clés de DOMAINE_PAGE et de SOUS_ESPACE a changé (ordre du registre) : sans effet, car aucune des deux tables n'est parcourue
verifier(!/(?:Object\.(?:keys|values|entries)\(|\bin |\.\.\.)(?:DOMAINE_PAGE|SOUS_ESPACE)\b/.test(js) && !/for \(const \w+ (?:in|of) (?:DOMAINE_PAGE|SOUS_ESPACE)\b/.test(js),
  'P119 : DOMAINE_PAGE et SOUS_ESPACE ne sont jamais parcourues (seulement lues page par page) : l’ordre de leurs clés est sans effet');
const pagesCitees = [...new Set([...js.matchAll(/\b(?:aller|ouvrir)\('([a-z]+)'\)|data-aller="([a-z]+)"|\bS\.page === '([a-z]+)'|\bpeutVoir\('([a-z]+)'\)/g)].map(m => m[1] || m[2] || m[3] || m[4]))];

(async () => {
  const A = creer({ js, html, sortie: OUT }); await A.demarrer(); await sleep(700);
  const I = s => A.w.__W.evalInterne(s), J = s => JSON.parse(I(`JSON.stringify(${s})`) ?? 'null');

  // ===================================================================
  titre('Textes, nombres, couleurs (P110, P112)');
  const TEXTES = `['', 'Élève', 'ÉLÈVE à l’internat', 'Œuvre', 'garçon', 'ẞ', 'e\\u0301', '  Zoé  ', null, undefined, 0, 12, false]`;
  I(`window.__refSansAccents = t => String(t).normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();`);
  verifier(J(`${TEXTES}.map(t => sansAccents(t) === __refSansAccents(t)).every(Boolean)`), 'sansAccents = norm(String(t)) : mêmes résultats que l’ancienne copie (null et undefined compris)', J(`${TEXTES}.map(t => [sansAccents(t), __refSansAccents(t)])`));
  I(`window.__refPl = (n, mot) => \`\${n} \${mot}\${n > 1 ? 's' : ''}\`; window.__refPluriel = (n, un, plusieurs) => \`\${n} \${n > 1 ? plusieurs : un}\`;
     window.__refPlF = (n, mot, motPl = \`\${mot}s\`) => \`\${n} \${n > 1 ? motPl : mot}\`;`);
  verifier(J(`[0, 1, 2, 1.5, -1, '3', null].flatMap(n => ['élève', 'dossier', ''].map(m => pl(n, m) === __refPl(n, m) && pl(n, m) === __refPlF(n, m) && pl(n, m, m + 'x') === __refPluriel(n, m, m + 'x')))`).every(Boolean),
    'pl : mêmes textes que pl (06), plF (28) et pluriel (25)');
  I(`window.__refNomFichier = s => s.replace(/[^\\p{L}\\d]+/gu, '_');`);
  verifier(J(`['Pensions T1 2026-2027', 'Élèves par classe', 'a/b\\\\c:d*e?f"g<h>i|j', '  ', 'Plan_Filles 2e étage', 'Avoir AV-2026-001'].every(s => nomDeFichier(s) === __refNomFichier(s))`), 'nomDeFichier : même nom que la règle recopiée dans chaque export');
  I(`window.__refNomPrenom = e => \`\${maj(e[COL.nom])} \${e[COL.prenom] || ''}\`.trim();`);
  verifier(J(`[...S.eleves, { [COL.nom]: 'sans prénom' }, { [COL.prenom]: 'Seul' }, {}].every(e => nomPrenomEleve(e) === __refNomPrenom(e))`) && J('S.eleves.length') > 10, 'nomPrenomEleve : « NOM Prénom » identique pour tous les élèves du jeu fictif et trois cas limites (P111)');
  I(`window.__refRgb = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16));`);
  verifier(J(`['#000091', '#b42318', '#A3876A', '#fff', '', 'zz'].every(c => JSON.stringify(rgbDe(c)) === JSON.stringify(__refRgb(c)))`), 'rgbDe : mêmes trois nombres que les quatre copies (couleurs courtes et illisibles comprises)');
  I(`window.__refObjet = o => !!o && typeof o === 'object' && !Array.isArray(o);`);
  verifier(J(`[null, undefined, 0, '', 'x', [], [1], {}, { a: 1 }, new Date(0), true].every(v => estDicoJSON(v) === __refObjet(v))`), 'estDicoJSON : même test « objet simple » que objetEffectifs, objetConf, objetPension, objetRef et les copies des modules 24 et 28');
  const VALEURS = `[null, undefined, 'x', 3, NaN, Infinity, -0, [], ['a', 1, null, '', 2.5, NaN, {}, [], true], {}, 'texte', ['', '']]`;
  I(`window.__refTexteConf = v => (typeof v === 'string' ? v : typeof v === 'number' && Number.isFinite(v) ? String(v) : '');
     window.__refListeRef = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string' || (typeof x === 'number' && Number.isFinite(x))).map(String) : []);
     window.__refReperes = l => (Array.isArray(l) ? l.filter(r => typeof r === 'string' || typeof r === 'number').map(String).filter(Boolean) : []);
     window.__refNomsVisites = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string' || typeof x === 'number').map(String) : []);
     window.__refListeNotes = t => { const v = lireJSON(t, []); return Array.isArray(v) ? v.filter(x => typeof x === 'string' || typeof x === 'number').map(String) : null; };`);
  verifier(J(`${VALEURS}.every(v => texteRelu(v) === __refTexteConf(v) && JSON.stringify(textesRelus(v)) === JSON.stringify(__refListeRef(v)))`), 'texteRelu et textesRelus : comme texteConf / texteDsc et chainesConf / listeRef');
  verifier(J(`${VALEURS}.every(v => JSON.stringify(reperesSurs(v)) === JSON.stringify(__refReperes(v)) && JSON.stringify(nomsVisites(v)) === JSON.stringify(__refNomsVisites(v)))`), 'reperesSurs et nomsVisites (appuyés sur textesDeListe) : comme avant');
  verifier(J(`['', 'x', '[]', '["a", 1, null, {}]', '{"a": 1}', '3', 'null', '[1.5, "", true]'].every(t => JSON.stringify(listeNotes(t)) === JSON.stringify(__refListeNotes(t)))`), 'listeNotes (appuyée sur textesDeListe) : comme avant, null pour autre chose qu’une liste');

  // ===================================================================
  titre('Dates (P112 : dateSaisie et dateHeure)');
  I(`window.__refDateSaisie = d => d ? d.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : 'date de saisie inconnue';`);
  verifier(J(`[new Date(2026, 11, 5, 14, 7), new Date('2026-09-01T00:00:00Z'), new Date('x'), null, undefined].every(d => dateSaisie(d) === __refDateSaisie(d))`), 'dateSaisie (sur dateHeure) : même texte pour une date, une date illisible, rien');
  verifier(J(`[dateHeure(1790000000), dateHeure('2026-12-05T10:00:00Z'), dateHeure(''), dateHeure(null), dateHeure('abc')]`)[4] === 'abc' && J(`dateHeure('')`) === '', 'dateHeure : inchangée (texte illisible rendu tel quel, vide : rien)');

  // ===================================================================
  titre('Élèves et classes (P110, P112)');
  I(`window.__refEleveId = id => S.eleves.find(e => e.id === Number(id));
     window.__refClasses = L => [...new Set(L.map(e => e[COL.classe]).filter(Boolean))].sort(triClasses);
     window.__refRegimes = L => [...new Set(L.map(e => e[COL.regime]).filter(Boolean))].sort();`);
  verifier(J(`[...S.eleves.map(e => e.id), String(S.eleves[0].id), -1, 999999, null].every(id => eleveParId(id) === __refEleveId(id))`), 'eleveParId : même élève (ou aucun) que les cinq copies locales des vies scolaire et de l’infirmerie');
  verifier(J(`[S.eleves, S.eleves.filter(estInscrit), [], S.eleves.slice(0, 3)].every(L => JSON.stringify(classesPresentes(L)) === JSON.stringify(__refClasses(L)) && JSON.stringify(regimesPresents(L)) === JSON.stringify(__refRegimes(L)))`)
    && J('classesPresentes(S.eleves).length') > 1, 'classesPresentes et regimesPresents : mêmes listes, dans le même ordre');

  // ===================================================================
  titre('Graphiques : échelle des axes et liste des graphiques du PDF (P110, P99)');
  I(`window.__refEchelle = vals => { let min = Math.min(...vals), max = Math.max(...vals); const marge = Math.max(5, (max - min) * 0.15); min = Math.max(0, Math.floor((min - marge) / 5) * 5); max = Math.ceil((max + marge) / 5) * 5;
       return { min, max, pas: Math.max(5, Math.ceil((max - min) / 5 / 5) * 5) }; };
     window.__refPasBarres = max => Math.max(5, Math.ceil(max / 5 / 5) * 5);`);
  const series = [[0], [12], [300, 310, 295], ['120', '98', 130], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [0, 1000], [57.3, 61.9], ['x', 3], [7, 7, 7]];
  verifier(J(`${JSON.stringify(series)}.every(v => JSON.stringify(echelleAxe(v)) === JSON.stringify(__refEchelle(v)))`), `echelleAxe : mêmes bornes et même pas que les trois copies (${series.length} séries, textes et valeurs illisibles compris)`);
  verifier(J(`[1, 4, 5, 24, 25, 26, 99, 125, 126, 1000].every(m => pasAxe(0, m) === __refPasBarres(m))`), 'pasAxe(0, max) : même pas que les deux diagrammes en barres');
  verifier(J(`(() => { try { collecterGraphes(() => { barres('x', [['a', 1]]); throw new Error('essai'); }); } catch (e) { /* attendu */ } return _graphesNotes === null; })()`), 'collecterGraphes : la liste est refermée même si le dessin échoue (P99)');
  verifier(J(`collecterGraphes(() => barres('t', [['a', 1]]))[1].length`) === 1 && J(`(barres('hors', [['a', 1]]), _graphesNotes === null)`), 'collecterGraphes : un graphique noté pendant le dessin ; hors de collecterGraphes, rien n’est noté');
  verifier(J('PALETTE_ANNEES.length') === 8 && J('PALETTE_ANNEES.slice(0, 7)').join() === '#a3aea8,#6b4c9a,#1d6fa3,#5b8c2a,#b7791f,#a8436b,#4a5568', 'palette des années nommée : huit couleurs, les sept premières pour l’onglet d’octobre, comme avant');

  // ===================================================================
  titre('Journal des modifications : une seule fabrique de ligne (P111)');
  I(`window.__refLigne = (e, d) => ['AddRecord', T_JOU, null, { Dossier: d, Eleve: \`\${maj(e[COL.nom])} \${e[COL.prenom] || ''}\`.trim(), Classe: e[COL.classe] || '', Champ: 'Pension : bourse annuelle', Colonne: '_pension',
       Ancienne_valeur: 'montant saisi', Nouvelle_valeur: JOURNAL_DISCRET, Origine: 'Pension : estimation annuelle', Date_effet: '', Saisi_le: new Date().toISOString() }];`);
  const sansHeure = a => { const c = JSON.parse(JSON.stringify(a)); if (c[3]) delete c[3].Saisi_le; return c; };
  const lignes = J(`S.eleves.slice(0, 5).map(e => [ligneJournalEleve(e, { champ: 'Pension : bourse annuelle', colonne: '_pension', avant: 'montant saisi', apres: JOURNAL_DISCRET, origine: 'Pension : estimation annuelle' }, String(e[COL.dossier])), __refLigne(e, String(e[COL.dossier]))])`);
  verifier(lignes.length === 5 && lignes.every(([a, b]) => egal(sansHeure(a), sansHeure(b)) && Object.keys(a[3]).join() === Object.keys(b[3]).join() && /^\d{4}-\d\d-\d\dT/.test(a[3].Saisi_le)),
    'ligneJournalEleve : même action, mêmes champs dans le même ordre qu’une ligne écrite à la main (heure de saisie au format ISO)', JSON.stringify(lignes[0]));
  const lot = J(`ligneJournal({ dossier: '', eleve: 'Lot « T1 »', classe: '' }, { champ: 'Verrouillage T1', colonne: '_verrou', avant: 'En préparation', apres: 'Verrouillé', origine: 'Pension : validation', effet: '' })`);
  verifier(Object.keys(lot[3]).join() === 'Dossier,Eleve,Classe,Champ,Colonne,Ancienne_valeur,Nouvelle_valeur,Origine,Date_effet,Saisi_le' && lot[0] === 'AddRecord' && lot[1] === 'Journal_modifications' && lot[3].Date_effet === '',
    'ligneJournal : les dix champs du journal, dans l’ordre du journal ; date d’effet vide par défaut');
  verifier(J(`ligneJournalEleve(S.eleves[0], { champ: 'c', colonne: 'x', avant: 'a', apres: 'b', origine: 'o', effet: '01/09/2026' })[3].Date_effet`) === '01/09/2026' && J(`ligneJournalEleve(S.eleves[0], { champ: 'c', colonne: 'x', avant: 'a', apres: 'b', origine: 'o' })[3].Dossier`) === J('String(S.eleves[0][COL.dossier])'),
    'ligneJournalEleve : date d’effet donnée gardée ; numéro de dossier de l’élève en texte quand il n’est pas donné');

  // ===================================================================
  titre('Création des tables suivies : mêmes actions, dans le même ordre (P105)');
  // appliquerActions et colonneEleveCalculee sont remplacées le temps de l'essai : les appels sont notés au lieu d'aller à Grist
  I(`window.__appels = []; window.__vraiAppliquer = appliquerActions; window.__vraiEleve = colonneEleveCalculee;
     appliquerActions = (a, o) => { window.__appels.push(['appliquer', a, o === undefined ? 'sans options' : o]); return a[0][2] === 'Echoue' ? Promise.reject(new Error('refus')) : Promise.resolve(); };
     colonneEleveCalculee = t => { window.__appels.push(['eleve', t]); return Promise.resolve(true); };`);
  const attendre = async code => { I(`window.__fini = false; Promise.resolve().then(() => ${code}).then(() => { window.__fini = true; }, e => { window.__fini = 'erreur ' + e.message; })`); for (let t = 0; t < 5000 && !A.w.__fini; t += 10) await sleep(10); return A.w.__fini; };
  // ancienne écriture (module 19, candidatures) recopiée ; « col » (P102 : colSaisie) recopiée en __refCol
  I(`window.__refCol = (id, type = 'Text') => ({ id, type, isFormula: false });`);
  I(`window.__refCand = async () => { await appliquerActions([['AddTable', T_CAND, [__refCol('Type'), __refCol('Dossier'), __refCol('Resp'), __refCol('Statut'), __refCol('Commentaire'), __refCol('Modifie_le', 'DateTime:Europe/Paris'), __refCol('Modifie_par'), __refCol('Eleve')]]]);
       for (const d of [['ModifyColumn', T_CAND, 'Modifie_le', { formula: 'NOW()', recalcWhen: 2 }], ['ModifyColumn', T_CAND, 'Modifie_par', { formula: FORMULE_AUTEUR, recalcWhen: 2 }]]) { try { await appliquerActions([d]); } catch (e) { /* ignoré */ } }
       await colonneEleveCalculee(T_CAND); };
     window.__refNotes = async () => { await appliquerActions([['AddTable', T_NOTES, [__refCol('Le', 'DateTime:Europe/Paris'), __refCol('Auteur'), __refCol('Email'), __refCol('Service'), __refCol('Texte'), __refCol('Dossier'), __refCol('Lu_par'), __refCol('Supprime_le'), __refCol('Supprime_par')]]], { sansAnnulation: true, sansCorbeille: true });
       for (const d of [['ModifyColumn', T_NOTES, 'Le', { formula: 'NOW()', recalcWhen: 0 }], ['ModifyColumn', T_NOTES, 'Auteur', { formula: FORMULE_AUTEUR, recalcWhen: 0 }], ['ModifyColumn', T_NOTES, 'Email', { formula: 'user.Email', recalcWhen: 0 }]]) {
         try { await appliquerActions([d], { sansAnnulation: true, sansCorbeille: true }); } catch (e) { /* ignoré */ } } };
     window.__refVsc = async () => { await appliquerActions([['AddTable', T_VSC, [__refCol('Dossier'), __refCol('Chambre'), __refCol('Remarque'), __refCol('Eleve')]]]); await colonneEleveCalculee(T_VSC); };`);
  const essai = async (nouveau, ancien) => { I('window.__appels = []'); const r1 = await attendre(nouveau); const a1 = J('window.__appels'); I('window.__appels = []'); const r2 = await attendre(ancien); const a2 = J('window.__appels'); return [r1 === true && r2 === true && egal(a1, a2) && a1.length > 0, a1, a2]; };
  let [b1, n1, a1] = await essai(`creerTableSuivie(T_CAND, [colSaisie('Type'), colSaisie('Dossier'), colSaisie('Resp'), colSaisie('Statut'), colSaisie('Commentaire'), colSaisie('Modifie_le', 'DateTime:Europe/Paris'), colSaisie('Modifie_par'), colSaisie('Eleve')], { declencheurs: DECL_MODIFIE, eleve: true })`, '__refCand()');
  verifier(b1 && n1.length === 4, 'candidatures : table, date et auteur de modification (un appel chacun), puis « Eleve » : mêmes appels qu’avant', JSON.stringify([n1, a1]).slice(0, 400));
  [b1, n1, a1] = await essai(`creerTableSuivie(T_NOTES, [colSaisie('Le', 'DateTime:Europe/Paris'), colSaisie('Auteur'), colSaisie('Email'), colSaisie('Service'), colSaisie('Texte'), colSaisie('Dossier'), colSaisie('Lu_par'), colSaisie('Supprime_le'), colSaisie('Supprime_par')], { declencheurs: [...DECL_CREE_LE_AUTEUR, ['Email', 'user.Email']], quand: 0, opts: { sansAnnulation: true, sansCorbeille: true } })`, '__refNotes()');
  verifier(b1 && n1.length === 4, 'notes entre services : trois déclencheurs « à la création », options (ni annulation ni corbeille) à chaque appel, pas de colonne « Eleve »', JSON.stringify([n1, a1]).slice(0, 400));
  [b1, n1, a1] = await essai(`creerTableSuivie(T_VSC, [colSaisie('Dossier'), colSaisie('Chambre'), colSaisie('Remarque'), colSaisie('Eleve')], { eleve: true })`, '__refVsc()');
  verifier(b1 && n1.length === 2, 'vie scolaire : la table puis « Eleve », sans déclencheur', JSON.stringify([n1, a1]).slice(0, 400));
  I('window.__appels = []');
  const r = await attendre(`creerTableSuivie('Essai', [colSaisie('A')], { declencheurs: [['Echoue', 'NOW()'], ['Suivante', 'NOW()']] })`);
  verifier(r === true && J('window.__appels.length') === 3, 'un déclencheur refusé est ignoré : la suite continue, comme avant', JSON.stringify(J('window.__appels')));
  I('appliquerActions = window.__vraiAppliquer; colonneEleveCalculee = window.__vraiEleve;');
  verifier(J('appliquerActions === window.__vraiAppliquer && colonneEleveCalculee === window.__vraiEleve'), 'appliquerActions et colonneEleveCalculee remises en place après l’essai');

  // ===================================================================
  titre('Fichiers CSV : un seul outil, appuyé sur le téléchargement commun (P98)');
  let n = A.fichiers.length; I('telechargerCSV("Essai P98", ["Nom", "Montant"], [["=1+1", "-12,50"], ["Zoé", 3]])'); await sleep(100);
  const f1 = A.fichiers.slice(n).find(f => f.type === 'csv'), t1 = f1 ? await lireBlob(A, f1.blob) : '';
  verifier(f1 && f1.nom === 'Essai P98.csv' && t1 === '﻿"Nom";"Montant"\r\n"\'=1+1";"-12,50"\r\n"Zoé";"3"', 'telechargerCSV : même nom (« .csv » ajouté), même contenu, cellules neutralisées', JSON.stringify([f1 && f1.nom, t1]));
  verifier(J('telechargerCSV("Essai", ["a"], [["b"]]) === undefined') && J('telechargerTexte("e.json", "{}") === true'), 'telechargerCSV ne rend toujours rien ; telechargerTexte rend true quand le fichier part');
  I('erreur("")');
  verifier(J(`(() => { try { telechargerCSV('Essai', ['a'], [[{ toString() { throw new Error('cellule illisible'); } }]]); return true; } catch (e) { return false; } })()`) && /bloqué par le navigateur.*cellule illisible/.test(A.d.querySelector('#erreur').textContent),
    'une erreur pendant la fabrication du CSV est rattrapée et signalée comme avant (le texte est fabriqué dans le try)', A.d.querySelector('#erreur').textContent);
  I('erreur("")');

  // ===================================================================
  titre('Pensions : libellés et ordre des lots, année des titres (P106, P101)');
  I(`window.__refLibelleLot = c => /^comp/.test(c) ? titreComp(c) : c === 'ad' ? 'Mode de paiement à définir' : (LOTS.find(l => l[0] === c) || [])[1] ?? c;
     window.__refLibLotAvoir = lot => /^comp/.test(lot) ? titreComp(lot) : (LOTS.find(z => z[0] === lot) || [])[1] || lot;
     window.__refInfobulle = lot => /^comp/.test(lot) ? titreComp(lot) : LOTS.find(z => z[0] === lot)?.[1] || '';
     window.__refOrdre = (a, b) => { const o = c => ['np', 'nf', 'bp', 'bf'].indexOf(c) >= 0 ? ['np', 'nf', 'bp', 'bf'].indexOf(c) : /^comp/.test(c) ? 5 : 9; return o(a) - o(b) || a.localeCompare(b); };
     window.__codes = ['np', 'nf', 'bp', 'bf', 'ad', 'tous', 'compP', 'compF', 'compP1', 'compF12', 'comp3', '', 'zz', 'anomalies', 'np@T1', 'compPx', 'COMPP'];`);
  verifier(J(`__codes.every(c => libelleLot(c) === __refLibelleLot(c) && libelleLot(c) === __refLibLotAvoir(c) && libelleLot(c, '') === __refInfobulle(c))`), 'libelleLot, libelleLot(c, \'\') : comme l’ancien libelleLot, l’ancien libLotAvoir et l’ancienne infobulle (17 codes, inconnus compris)',
    JSON.stringify(J(`__codes.map(c => [libelleLot(c), __refLibelleLot(c), __refLibLotAvoir(c), libelleLot(c, ''), __refInfobulle(c)])`)));
  verifier(J(`[[...__codes].sort(comparerLots), [...__codes].reverse().sort(comparerLots)]`).every((x, i) => egal(x, J(`${i ? '[...__codes].reverse()' : '[...__codes]'}.sort(__refOrdre)`))), 'comparerLots : même ordre que les trois tris recopiés');
  const debuts = ['01/09/2026', '31/08/2025', '2026-09-01', '1/9/26', '', 'abc', '01/09/2026 '];
  // P101 (alpha 0.73.13) : anneeTarifs est retirée (titres pris de la date de rentrée, vérifié par t40) ; anneeDebutTarifs reste pour la numérotation des avoirs
  verifier(J(`${JSON.stringify(debuts)}.every(d => { const tri = [{ debut: d }]; const a = String(tri[0].debut).slice(-4); return anneeDebutTarifs(tri) === a; })`) && J('typeof anneeTarifs') === 'undefined', 'anneeDebutTarifs : même calcul que la numérotation des avoirs (débuts mal formés compris) ; anneeTarifs retirée (P101)');
  verifier(J('anneeScolaire()') === J('`${dmy(DATE_RENTREE).getUTCFullYear()}-${dmy(DATE_RENTREE).getUTCFullYear() + 1}`'), 'anneeScolaire (module 01) : même année que le calcul fait à la main dans les titres (06, 07)');

  // ===================================================================
  titre('Reprise après relecture : titres de l’année, icônes des documents, élève d’après son id (P101, P97, P112)');
  // titres qui recomposaient l'année à la main (accueil, effectif à l'écran et en PDF) : même texte que l'ancien calcul « an-an+1 »
  const anRef = J('(() => { const an = dmy(DATE_RENTREE).getUTCFullYear(); return `${an}-${an + 1}`; })()');
  A.ouvrir('menu'); await sleep(300);
  const accueil = (A.d.querySelector('#vue .annee-scolaire') || {}).textContent;
  const avantEff = J('[S.modeEleves, S.classeListe, S.effDate]');
  I('S.modeEleves = "effectifs"; S.classeListe = null; S.effDate = null;'); A.ouvrir('eleves'); await sleep(400);
  const h1Eff = [...A.d.querySelectorAll('#vue h1')].map(h => h.textContent).find(t => /^Effectif /.test(t));
  I('window.__vraiExporterPDF = exporterPDF; exporterPDF = o => { window.__pdfEff = o.titre; };');
  try { const b = A.d.querySelector('#eff-pdf'); if (b) b.click(); await sleep(100); } finally { I('exporterPDF = window.__vraiExporterPDF;'); }
  verifier(accueil === `Année scolaire ${anRef}` && h1Eff === `Effectif ${anRef}` && J('window.__pdfEff') === `EFFECTIF ${anRef}`,
    `P101 : accueil, effectif à l’écran et titre du PDF de l’effectif donnent la même année que l’ancien calcul (${anRef})`, JSON.stringify([accueil, h1Eff, J('window.__pdfEff')]));
  I(`[S.modeEleves, S.classeListe, S.effDate] = ${JSON.stringify(avantEff)};`); A.ouvrir('menu'); await sleep(300);
  // P97 : iconeDoc donne la même icône que l'ancienne pour chaque type du catalogue (« courrier » n'en est pas un)
  I(`window.__refIconeDoc = type => ({ lettre: '✉', avoir: '€', special: '▦', courrier: '✉' })[type] || '▤';`);
  verifier(J(`CATALOGUE_PDF.length > 10 && !CATALOGUE_PDF.some(c => c[4] === 'courrier') && [...CATALOGUE_PDF.map(c => c[4]), undefined, ''].every(t => iconeDoc(t) === __refIconeDoc(t))`),
    'P97 : iconeDoc, même icône qu’avant pour chaque document du catalogue (aucun n’est de type « courrier »)', JSON.stringify(J('[...new Set(CATALOGUE_PDF.map(c => c[4]))]')));
  // P112 : les copies retirées (pensions, examens, accueil, boursiers, infirmerie) cherchaient par Number(id), comme eleveParId : mêmes élèves
  verifier(J(`[...S.eleves.map(e => e.id), ...S.eleves.slice(0, 5).map(e => String(e.id)), '', 'x', null, undefined, 0].every(id => eleveParId(id) === S.eleves.find(x => x.id === Number(id)))`),
    'P112 : eleveParId donne le même élève que les copies retirées (identifiants en nombre ou en texte, valeurs vides ou illisibles)');

  // ===================================================================
  titre('Registre des tables : mêmes listes qu’avant (P113)');
  // anciennes listes, recopiées telles qu'elles étaient écrites dans l'alpha 0.73.9 publiée (modules 17 et 20)
  I(`window.__refWidget = [T_HORS, T_USR, T_DRT, T_CNX, T_PGEN, T_PVS, T_PSEC, 'Pension_parametres', T_AJU, T_VER, T_AVO, T_INT, T_COR, T_JOU, T_DEC, T_FREG, T_VSC, T_PTMP, T_WE, T_TAB, T_VAL,
       T_DMEM, T_DCON, T_CAND, T_INF, T_SANTE, T_JACC, T_CORB, T_MOD, T_DSC, T_NOTES];
     window.__refAttendues = [T_USR, T_DRT, T_CNX, T_PGEN, T_PVS, T_CAND, T_INF, T_SANTE, T_DMEM, T_DCON, T_PSEC, T_COR, T_HORS, T_JOU, T_DEC, T_FREG, 'Pension_parametres', T_AJU, T_VER, T_AVO, T_INT, T_VSC, T_PTMP, T_WE, T_TAB, T_VAL, T_CORB, T_JACC, T_MOD, T_DSC, T_NOTES];
     window.__refATester = () => [[tableDS(), 'Eleves'], [tableDS('dossiers'), 'Administration'], [T_COR, 'Eleves'], [T_HORS, 'Eleves'], [T_JOU, 'Journal|Administration'], ['Fregata_import', 'Fregata'], [T_DEC, 'Fregata'], ['Pension_parametres', 'Intendance'], [T_AJU, 'Intendance'],
       [T_INT, 'Intendance'], [T_VER, 'Intendance'], [T_AVO, 'Intendance'], [T_VSC, 'Vie_scolaire'], [T_PVS, 'Vie_scolaire'], [T_PTMP, 'Vie_scolaire'], [T_WE, 'Vie_scolaire|Intendance'], [T_CAND, 'Vie_scolaire|Secretariat'], [T_TAB, 'Tableaux'], [T_VAL, 'Tableaux'],
       [T_DMEM, 'Discipline'], [T_DCON, 'Discipline'], [T_PSEC, 'Discipline'], [T_INF, 'Infirmerie'], [T_SANTE, 'Infirmerie'], [T_PGEN, ''], [T_MOD, ''], [T_DSC, ''], [T_USR, 'soi'], [T_DRT, 'Administration'], [T_CNX, 'soi'], [T_CORB, 'soi'], [T_JACC, 'soi'], [T_NOTES, '']];
     window.__refLib = { [T_HORS]: 'élève sans dossier', [T_COR]: 'fiche élève', [T_JOU]: 'journal', [T_TAB]: 'tableau de travail', [T_VAL]: 'tableau de travail', [T_AJU]: 'pension', [T_VER]: 'lot de facturation', [T_AVO]: 'avoir', [T_MOD]: 'modèle de document', [T_INT]: 'intendance',
       [T_VSC]: 'vie scolaire', get [T_WE]() { return tagWE() === 'BTS' ? 'week-ends BTS' : 'week-ends'; },
       [T_PTMP]: 'plan temporaire', [T_PVS]: 'réglages de la vie scolaire', [T_PGEN]: 'réglages généraux', [T_PSEC]: 'réglages du secrétariat',
       [T_DMEM]: 'membre du conseil de discipline', [T_DCON]: 'conseil de discipline', [T_CAND]: 'candidature', [T_INF]: 'carnet de l’infirmerie', [T_SANTE]: 'fiche santé',
       [T_USR]: 'utilisateur', [T_DRT]: 'profil', [T_DEC]: 'décision FREGATA', Pension_parametres: 'tarifs', Fregata_import: 'export FREGATA', [T_DSC]: 'dossier scolaire', [T_NOTES]: 'note' };
     window.__refCharg = () => ({ [T_HORS]: chargerSuivi, [T_COR]: chargerSuivi, [T_JOU]: chargerSuivi, [T_DEC]: chargerSuivi, [T_TAB]: chargerTableaux, [T_VAL]: chargerTableaux, [T_AJU]: chargerPension, Pension_parametres: chargerPension,
       [T_VER]: chargerVerrous, [T_AVO]: chargerAvoirs, [T_MOD]: chargerModeles, [T_INT]: chargerIntendance, [T_VSC]: chargerVieScolaire, [T_WE]: chargerWeekends, [T_PTMP]: chargerPlansTemp, [T_PVS]: chargerPlans, [T_PGEN]: chargerHistorique,
       [T_PSEC]: chargerDiscipline, [T_DMEM]: chargerDiscipline, [T_DCON]: chargerDiscipline, [T_CAND]: chargerCandidaturesSeules, [T_INF]: chargerInfirmerie, [T_SANTE]: chargerInfirmerie,
       [T_USR]: chargerProfil, [T_DRT]: chargerProfil, Fregata_import: chargerFregata, [T_NOTES]: chargerNotes, [T_DSC]: chargerDossierScolaire });
     window.__refCorb = [T_HORS, T_DEC, T_FREG, 'Pension_parametres', T_VER, T_AVO, T_TAB, T_VAL, T_DSC, T_DCON, T_DMEM, T_INF, T_MOD, T_PTMP, T_NOTES, T_USR, T_DRT];
     window.__refParDossier = [T_COR, T_DEC, T_AJU, T_INT, T_VSC, T_WE, T_CAND, T_INF, T_SANTE, T_DSC];
     window.__refHorsSuivi = [T_CNX, T_JACC, T_CORB]; window.__refHorsCorbeille = [T_COR, T_JOU, T_CNX, T_JACC, T_CORB];
     window.__refDomaine = t => [T_INF, T_SANTE].includes(t) ? 'Infirmerie' : t === T_INT ? 'Donnees_bancaires' : '';
     window.__noms = [...__refWidget, tableDS(), tableDS('dossiers'), 'Sync_metadata', '_grist_Tables', 'Demarche_1_champs', 'Inconnue', '', 'Fregata_import', 'Pension_parametres'];`);
  verifier(J('TABLES_WIDGET()').length === 31 && egal(J('TABLES_WIDGET()'), J('__refWidget')), 'sauvegarde et restauration : les 31 mêmes tables, dans le même ordre (TABLES_WIDGET)', JSON.stringify(J('TABLES_WIDGET()')));
  verifier(egal(J('TABLES_INSTALLEES()'), J('__refAttendues')), 'installation : mêmes tables attendues, dans le même ordre d’affichage', JSON.stringify(J('TABLES_INSTALLEES()')));
  verifier(egal(J('TABLES_A_TESTER()'), J('__refATester()')), '« Mon accès » : mêmes tables testées, avec les mêmes droits, dans le même ordre (tables de la démarche en tête)');
  verifier(J('__noms.every(t => LIB_TABLE[t] === __refLib[t])') && egal(J('Object.keys(LIB_TABLE).sort()'), J('Object.keys(__refLib).sort()')) && J('typeof Object.getOwnPropertyDescriptor(LIB_TABLE, T_WE).get') === 'function',
    'libellés des tables : mêmes noms, mêmes tables sans nom ; celui des week-ends relu à chaque fois (P60)', JSON.stringify(J('__noms.map(t => [t, LIB_TABLE[t], __refLib[t]])')));
  verifier(J('(() => { const a = CHARGEUR_TABLE(), b = __refCharg(); return Object.keys(a).length === Object.keys(b).length && Object.keys(b).every(t => a[t] === b[t]); })()') && J('CHARGEUR_TABLE()[T_USR] === chargerProfil && chargerProfil !== chargerProfilControle'),
    'rechargement après une annulation ou une restauration : même chargeur pour chaque table, aucune table de plus ; pour les utilisateurs, le chargeur du moment (chargerProfil remplacé au module 30)');
  verifier(egal(J('[...TABLES_CORBEILLE()].sort()'), J('[...__refCorb].sort()')) && J('__noms.every(t => tableRestaurable(t) === (typeof t === "string" && new Set(__refCorb).has(t) && !/^(_grist|Demarche_)/i.test(t)))'),
    'corbeille : mêmes tables restaurables (liste fermée)');
  verifier(egal(J('[...HORS_SUIVI].sort()'), J('[...__refHorsSuivi].sort()')) && egal(J('[...HORS_CORBEILLE].sort()'), J('[...__refHorsCorbeille].sort()')) && J('__noms.every(t => domaineTable(t) === __refDomaine(t))'),
    'annulation et mise à la corbeille : mêmes tables hors suivi, mêmes tables jamais mises à la corbeille, même droit de lecture des lignes déposées');
  verifier(egal(J('TABLES_PAR_DOSSIER'), J('__refParDossier')), 'purge des élèves partis : mêmes tables rattachées à un dossier, lues dans le même ordre', JSON.stringify(J('TABLES_PAR_DOSSIER')));
  verifier(J('[ORDRE_SAUVEGARDE, ORDRE_INSTALLATION].every(o => o.length === TABLES_DU_WIDGET().length && new Set(o).size === o.length && TABLES_DU_WIDGET().every(x => o.includes(x.t)))') && J('new Set(TABLES_DU_WIDGET().map(x => x.t)).size') === 31,
    'les deux ordres (sauvegarde, installation) rangent chacun les 31 tables du registre, sans doublon ni table étrangère');
  verifier(J('(() => { const o = tablesSelon([T_NOTES]); return o[0] === T_NOTES && o.length === 31; })()'), 'une table absente d’un ordre n’est pas oubliée : elle vient après, dans l’ordre du registre');
  verifier(J('TABLES_DU_WIDGET().every(x => REGLES.some(b => b.tables.includes(x.t)))'), 'chaque table du registre a au moins un bloc de règles d’accès (REGLES)', JSON.stringify(J('TABLES_DU_WIDGET().filter(x => !REGLES.some(b => b.tables.includes(x.t))).map(x => x.t)')));
  verifier(J(`Object.entries(FORMULES_CONNUES()).filter(([, c]) => c.includes('Eleve')).every(([t]) => TABLES_DU_WIDGET().some(x => x.t === t))`), 'tables à colonne « Eleve » calculée : toutes au registre');

  // ===================================================================
  titre('Registre des pages : mêmes tables qu’avant, page par page (P119)');
  // anciennes tables, recopiées telles qu'elles étaient écrites dans l'alpha 0.73.9 publiée (modules 04, 17, 20, 27, 29, 19 et 24) ; chargeurs et
  // vues désignés par leur nom, comparés par identité dans le widget
  const REF_VUES = { aide: 'vueAide', menu: 'vueMenu', eleves: 'vueEleves', stats: 'vueStats', tableaux: 'vueTableaux', editeur: 'vueEditeur', tableau: 'vueTableau', fregata: 'vueFregata', modifs: 'vueModifs', tarifs: 'vueTarifs', pension: 'vuePension', autorisations: 'vueAutorisations', cahiers: 'vueCahiers', options: 'vueOptions', plans: 'vuePlans', discipline: 'vueDiscipline', elections: 'vueElections', infirmerie: 'vueInfirmerie', map: 'vueMap', admin: 'vueAdmin', acces: 'vueAcces', premiers: 'vuePremiersPas', corbeille: 'vueCorbeille', modeles: 'vueModeles', publipostage: 'vuePublipostage', dossier: 'vueDossier', examens: 'vueExamens' };
  const REF_ENVELOPPEES = ['vueEleves', 'afficherFiche', 'vueStats', 'vueFregata', 'vueModifs', 'vueTarifs', 'vuePension', 'vueAutorisations', 'vueCahiers', 'vuePlans', 'vueDiscipline', 'vueElections', 'vueInfirmerie', 'vueMap', 'ficheSante', 'vueOptions',
    'vueModeles', 'vuePublipostage', 'vueExamens', 'vueAdmin', 'vueMenu', 'vueTableaux', 'vueTableau', 'vueCorbeille', 'vueDossier'];
  const REF_CHARGE = {
    eleves: ['chargerVieScolaire', 'chargerCandidaturesSeules', 'chargerInfirmerie', 'chargerIntendance', 'chargerPlans', 'chargerDossierScolaire'],
    stats: ['chargerHistorique', 'chargerOctobreClasses', 'chargerCandidaturesSeules', 'chargerInfirmerie'],
    tableaux: ['chargerTableaux', 'chargerVieScolaire', 'chargerIntendance', 'chargerPlans'],
    editeur: ['chargerTableaux', 'chargerVieScolaire', 'chargerIntendance', 'chargerPlans'],
    tableau: ['chargerTableaux', 'chargerVieScolaire', 'chargerIntendance', 'chargerPlans'],
    fregata: ['chargerFregata', 'chargerIntendance'],
    modifs: ['chargerMessagerie'],
    tarifs: ['chargerPension'],
    pension: ['chargerPension', 'chargerIntendance', 'chargerVerrous', 'chargerWeekends', 'chargerFregata', 'chargerAvoirs', 'chargerDossierScolaire'],
    modeles: ['chargerModeles', 'chargerDiscipline'],
    publipostage: ['chargerModeles', 'chargerDiscipline', 'chargerMessagerie', 'chargerDossierScolaire', 'chargerVieScolaire', 'chargerPension', 'chargerIntendance', 'chargerTableaux', 'chargerPlans'],
    autorisations: ['chargerPlans'],
    cahiers: ['chargerVieScolaire', 'chargerPlans', 'chargerWeekends', 'chargerPlansTemp', 'chargerPension'],
    plans: ['chargerPlans', 'chargerVieScolaire', 'chargerPlansTemp'],
    options: [],
    map: ['chargerCandidaturesSeules'],
    discipline: ['chargerDiscipline'],
    elections: ['chargerModeles'],
    infirmerie: ['chargerCandidaturesSeules', 'chargerInfirmerie', 'chargerVieScolaire', 'chargerDossierScolaire'],
    dossier: ['chargerDossierScolaire', 'chargerIntendance', 'chargerCandidaturesSeules', 'chargerInfirmerie'],
    examens: ['chargerDossierScolaire', 'chargerCandidaturesSeules', 'chargerInfirmerie'],
    recherche: ['chargerIntendance', 'chargerFregata'],
  };
  I(`window.__refDomainePage = { eleves: 'Eleves', stats: 'Statistiques', tableaux: 'Tableaux', editeur: 'Tableaux', tableau: 'Tableaux', fregata: 'Fregata', modifs: 'Journal',
       tarifs: 'Intendance', pension: 'Intendance', discipline: 'Discipline', elections: 'Secretariat', modeles: 'Secretariat', publipostage: 'Secretariat', dossier: 'Dossier_scolaire', examens: 'Dossier_scolaire', infirmerie: 'Infirmerie', map: 'Vie_scolaire', autorisations: 'Vie_scolaire', cahiers: 'Vie_scolaire', options: 'Vie_scolaire', plans: 'Vie_scolaire', admin: 'Administration' };
     window.__refServicesDef = [
       ['intendance', 'Intendance', COULEURS_ESPACE.intendance, 'Tarifs et pensions', ['tarifs', 'pension']],
       ['viesco', 'Vie scolaire', COULEURS_ESPACE.viesco, 'Autorisations, cahiers, plans d’internat, maîtres au pair, options', ['autorisations', 'cahiers', 'plans', 'map', 'options']],
       ['secretariat', 'Secrétariat', COULEURS_ESPACE.secretariat, 'Dossier scolaire, inscription aux examens, aménagements d’épreuve, FREGATA, modifications, conseil de discipline, publipostage, modèles de documents', ['dossier', 'examens', 'fregata', 'modifs', 'discipline', 'publipostage', 'modeles', 'elections'],
         ['dossier', 'exa-inscriptions', 'exa-amenagements', 'fregata', 'modifs', 'discipline', 'publipostage', 'modeles', 'elections']],
       ['infirmerie', 'Infirmerie', COULEURS_ESPACE.infirmerie, 'Santé des élèves, listes par classe, statistiques de santé et carnet de bord', ['infirmerie'], ['inf-sante', 'inf-listes', 'inf-stats', 'inf-carnet']],
     ];
     window.__refEspacesGeneraux = [
       ['eleves', 'Élèves', COULEURS_ESPACE.eleves, 'Rechercher un élève, fiches, effectifs et listes par classe', ['eleves']],
       ['stats', 'Statistiques', COULEURS_ESPACE.stats, 'Effectifs, régimes, origines et besoins particuliers', ['stats']],
       ['tableaux', 'Tableaux de travail', COULEURS_ESPACE.tableaux, 'Listes d’élèves composées, colonnes à remplir et partage', ['tableaux']],
     ];
     window.__refPeutVoir = page => !__refDomainePage[page] || niveau(__refDomainePage[page]) !== 'Aucun';
     window.__refPageTuile = k => /^inf-/.test(k) ? 'infirmerie' : /^exa-/.test(k) ? 'examens' : k;
     window.__refServicesVisibles = () => __refServicesDef.map(([id, titre, c, desc, pages, tuiles]) => ({ id, titre, c, desc, pages: pages.filter(__refPeutVoir), tuiles: (tuiles || pages).filter(k => __refPeutVoir(__refPageTuile(k)) && (k !== 'exa-amenagements' || voitBesoins())) })).filter(s => s.pages.length);
     window.__refEspacesVisibles = () => [...__refEspacesGeneraux.map(([id, titre, c, desc, pages]) => ({ id, titre, c, desc, pages: pages.filter(__refPeutVoir), tuiles: pages.filter(__refPeutVoir), general: true })).filter(s => s.pages.length), ...__refServicesVisibles()];
     window.__refServiceDePage = p => (__refServicesDef.find(s => s[4].includes(p === 'editeur' || p === 'tableau' ? 'tableaux' : p)) || [null])[0];
     window.__refEspaceDePage = p => ({ eleves: 'eleves', stats: 'stats', tableaux: 'tableaux', tableau: 'tableaux', editeur: 'tableaux', admin: 'admin' })[p] || __refServiceDePage(p) || 'accueil';
     window.__refSousEspace = { tarifs: 'tarifs', pension: 'pensions', autorisations: 'récapitulatif des autorisations', cahiers: 'cahiers de vie scolaire', plans: 'plans d’internat', map: 'maîtres au pair', options: 'options',
       dossier: 'dossier scolaire', fregata: 'synchronisation FREGATA', modifs: 'modifications', discipline: 'conseil de discipline', publipostage: 'publipostage', modeles: 'modèles de documents', elections: 'candidatures des parents', examens: 'inscription aux examens',
       tableau: 'tableau', editeur: 'composition d’un tableau', aide: 'aide', acces: 'mon accès', corbeille: 'corbeille' };
     window.__refVisite = () => { if (S.page === 'menu') return S.service || 'accueil'; return { eleves: 'eleves', stats: 'stats', tableaux: 'tableaux', admin: 'admin' }[S.page] || null; };
     window.__refAide = () => (S.page === 'menu' ? S.service : __refServiceDePage(S.page)) || (S.page === 'admin' ? 'admin' : ['eleves', 'stats', 'tableaux', 'tableau', 'editeur'].includes(S.page) ? 'eleves' : 'general');
     window.__refPremiersPas = new Set(['premiers', 'aide', 'admin', 'acces']);
     window.__refVues = { ${Object.entries(REF_VUES).map(([p, v]) => `${p}: () => ${v}`).join(', ')} };
     window.__refCharge = { ${Object.entries(REF_CHARGE).map(([p, l]) => `${p}: [${l.join(', ')}]`).join(', ')} };`);
  const PAGES_REF = Object.keys(REF_VUES), AUTRES = ['recherche', 'inconnue', 'exa-inscriptions', 'exa-amenagements', 'inf-sante', 'inf-carnet', 'hors', ''];
  verifier(egal(J('PAGES_DU_WIDGET.map(x => x.p).sort()'), [...PAGES_REF].sort()), `le registre déclare les ${PAGES_REF.length} pages de l’ancien rendre, ni plus ni moins`, JSON.stringify(J('PAGES_DU_WIDGET.map(x => x.p)')));
  // une ligne par page : toutes les valeurs dérivées, nouvelles puis anciennes
  const ligne = (p, ref) => J(`(() => { const p = ${JSON.stringify(p)}, sv = [S.page, S.service], out = [];
      for (const svc of [null, 'intendance', 'secretariat']) { S.page = p; S.service = svc; out.push(${ref ? '__refVisite()' : 'visiteDuContexte()'}, ${ref ? '__refAide()' : 'rubriqueAide(S.page, S.service)'}); }
      [S.page, S.service] = sv;
      const ch = ${ref ? '__refCharge' : 'PAGE_CHARGE'}[p];
      return { domaine: ${ref ? '__refDomainePage' : 'DOMAINE_PAGE'}[p] ?? null, chargeurs: ch ? ch.map(f => f.name) : null,
        espace: ${ref ? '__refEspaceDePage' : 'espaceDePage'}(p), service: ${ref ? '__refServiceDePage' : 'serviceDePage'}(p), sous: ${ref ? '__refSousEspace' : 'SOUS_ESPACE'}[p] ?? null,
        tuile: ${ref ? '__refPageTuile' : 'pageTuile'}(p), visiteEtAide: out, premiersPas: ${ref ? '__refPremiersPas' : 'PAGES_PREMIERS_PAS'}.has(p) }; })()`);
  const ecartsPages = [];
  [...PAGES_REF, ...AUTRES].forEach(p => { const a = ligne(p, false), b = ligne(p, true); Object.keys(b).forEach(k => { if (!egal(a[k], b[k])) ecartsPages.push(`${p}.${k} : ${JSON.stringify(a[k])} ≠ ${JSON.stringify(b[k])}`); }); });
  verifier(!ecartsPages.length, `page par page (${PAGES_REF.length} pages et ${AUTRES.length} noms qui n’en sont pas) : même domaine, mêmes chargeurs, même espace, même service, même sous-espace, même page de tuile, même visite proposée et même rubrique d’aide (accueil, intendance, secrétariat), mêmes pages des premiers pas`, ecartsPages.slice(0, 8).join(' ; '));
  verifier(J('PAGES_DU_WIDGET.every(x => !x.lit || x.lit.every((f, i) => f === __refCharge[x.p][i]) && x.lit.length === __refCharge[x.p].length)') && J('Object.keys(__refCharge).every(p => PAGE_CHARGE[p].length === __refCharge[p].length && PAGE_CHARGE[p].every((f, i) => f === __refCharge[p][i]))'),
    'lectures : chaque page cite les mêmes chargeurs (mêmes fonctions), dans le même ordre ; recherche de l’accueil comprise');
  verifier(egal(J('Object.keys(PAGE_CHARGE)'), Object.keys(REF_CHARGE)), 'lectures : pages dans le même ordre qu’avant (ordre des lectures au préchargement)', JSON.stringify(J('Object.keys(PAGE_CHARGE)')));
  verifier(egal(J('Object.entries(DOMAINE_PAGE).sort()'), J('Object.entries(__refDomainePage).sort()')) && egal(J('Object.entries(SOUS_ESPACE).sort()'), J('Object.entries(__refSousEspace).sort()')) && J('[...PAGES_PREMIERS_PAS].sort().join() === [...__refPremiersPas].sort().join()'),
    'DOMAINE_PAGE, SOUS_ESPACE et PAGES_PREMIERS_PAS : mêmes entrées (DOMAINE_PAGE et SOUS_ESPACE dans l’ordre du registre, jamais parcourues)');
  verifier(egal(J('SERVICES_DEF.map(([id, t, c, d, pages, tuiles]) => [id, t, c, d, pages, tuiles])'), J('__refServicesDef.map(([id, t, c, d, pages, tuiles]) => [id, t, c, d, pages, tuiles || pages])')) && egal(J('ESPACES_GENERAUX'), J('__refEspacesGeneraux')),
    'SERVICES_DEF et ESPACES_GENERAUX : mêmes espaces, mêmes pages et mêmes tuiles, dans le même ordre (tuiles de l’intendance et de la vie scolaire : une par page, comme avant)');
  verifier(J('Object.entries(__refVues).every(([p, v]) => pageDuWidget(p).vue() === v())'), 'affichage (rendre) : chaque page appelle la même vue qu’avant (l’enveloppe du moment)');
  // les vues enveloppées (enveloppe avecProfil, module 29 bis) : mêmes 25 qu'avant ; les quatre autres (aide, éditeur, « Mon accès », premiers pas) ne le sont pas
  const env = J(`[${[...new Set([...REF_ENVELOPPEES, ...Object.values(REF_VUES)])].map(n => `[${JSON.stringify(n)}, /\\bparRendre\\b/.test(String(${n}))]`).join(', ')}]`);
  verifier(env.every(([n, e]) => e === REF_ENVELOPPEES.includes(n)) && env.filter(x => x[1]).length === 25, '25 vues enveloppées par l’application du profil, les mêmes qu’avant (fiche élève et fiche santé comprises), une seule fois chacune',
    JSON.stringify(env.filter(([n, e]) => e !== REF_ENVELOPPEES.includes(n))));
  // chaque « poser » remplace la vue de sa propre page (essai avec une fonction témoin, puis remise en place) ; vues toutes distinctes : aucune n'a pu
  // être enveloppée deux fois par la ligne du module 29 bis
  verifier(J(`(() => { const L = PAGES_DU_WIDGET.filter(x => x.poser); return L.length === 23 && L.every(x => { const v = x.vue(), t = () => {}; x.poser(t); const ok = x.vue() === t && PAGES_DU_WIDGET.every(y => y === x || y.vue() !== t); x.poser(v); return ok && x.vue() === v; }); })()`)
    && J('new Set(PAGES_DU_WIDGET.map(x => x.vue())).size === PAGES_DU_WIDGET.length'), 'chaque page enveloppée remplace sa propre vue, et elle seule ; les 27 vues sont distinctes (aucune enveloppée deux fois)');
  // mêmes espaces visibles, profil par profil (droits des huit profils de départ, droits non activés, tout fermé)
  const ecartsProfils = J(`(() => { const sv = S.droits, E = []; try {
      for (const [nom, d] of [...Object.entries(PROFILS_DEFAUT), ['(profils non activés)', null], ['(aucun droit)', Object.fromEntries(DOMAINES.map(x => [x[0], 'Aucun']))]]) {
        S.droits = d; const a = JSON.stringify([espacesVisibles(), Object.keys(__refVues).map(peutVoir)]), b = JSON.stringify([__refEspacesVisibles(), Object.keys(__refVues).map(__refPeutVoir)]);
        if (a !== b) E.push(nom); }
    } finally { S.droits = sv; } return E; })()`);
  verifier(!ecartsProfils.length, 'pour chaque profil de départ, sans profils et sans aucun droit : mêmes pages ouvertes, mêmes espaces et services visibles, mêmes tuiles', ecartsProfils.join(', '));
  // chaque déclaration du registre trouve ce qu'elle cite
  verifier(J('PAGES_DU_WIDGET.filter(x => x.espace && x.espace !== "admin").flatMap(tuilesDePage).every(k => Array.isArray(TUILES[k]))'), 'chaque tuile d’un espace a son texte et son chiffre (TUILES, module 05)');
  verifier(J('PAGES_DU_WIDGET.filter(x => x.visite).every(x => VISITE[x.visite] && VISITE[x.visite].page === x.p)') && J('SERVICES_DEF.every(s => VISITE[s[0]] && VISITE[s[0]].service === s[0])')
    && J('VISITES.every(v => v.etapes.every(e => pageDuWidget(e.p)))'), 'visites : chaque visite citée par une page existe et désigne cette page ; chaque service a la sienne ; chaque étape ouvre une page du registre');
  verifier(J('[...PAGES_DU_WIDGET.map(x => x.p), "menu"].flatMap(p => [null, ...SERVICES_DEF.map(s => s[0])].map(svc => rubriqueAide(p, svc))).every(r => FAQ[r])'), 'aide : chaque page (et l’accueil de chaque service) ouvre une rubrique qui existe (FAQ, module 05 bis)');
  verifier(J('PAGES_DU_WIDGET.every(x => typeof x.vue() === "function" && (!x.lit || x.lit.every(f => typeof f === "function")) && (!x.domaine || DOMAINES.some(d => d[0] === x.domaine)))'),
    'chaque page du registre a sa vue, des chargeurs qui existent et un domaine de droits connu (DOMAINES)');
  const inconnues = pagesCitees.filter(p => !J(`!!pageDuWidget(${JSON.stringify(p)})`));
  verifier(pagesCitees.length > 20 && !inconnues.length, `les ${pagesCitees.length} pages citées dans le code (aller, ouvrir, data-aller, S.page ===, peutVoir) sont toutes au registre`, inconnues.join(', '));
  verifier(J('(() => { const o = pagesSelon(["options"]); return o[0].p === "options" && o.length === PAGES_DU_WIDGET.length; })()'), 'une page absente de l’ordre des lectures n’est pas oubliée : elle vient après, dans l’ordre du registre');

  // ===================================================================
  titre('Fiche élève : mêmes onglets que l’alpha 0.73.9 publiée, avec et sans formulaire relié (P117)');
  // Avant P117, le module 28 remplaçait au chargement cinq onglets de PANNEAUX (module 06) ; ils appellent maintenant eux-mêmes les réponses du
  // formulaire. Référence : le widget publié (c93f42e), lancé sur le même jeu fictif ; chaque onglet de chaque élève doit donner le même HTML.
  // Ce contrôle a besoin de l'historique git (git show c93f42e). Dans une copie sans historique (archive, clone superficiel), REF_0739 peut
  // donner le chemin d'une copie de ce fichier ; sans référence lisible, la vérification échoue (elle n'est jamais sautée).
  let ancienJs = null;
  if (process.env.REF_0739) { try { ancienJs = fs.readFileSync(process.env.REF_0739, 'utf8'); } catch (e) { /* chemin illisible */ } }
  else { try { ancienJs = execFileSync('git', ['show', 'c93f42e:dist/widget_eleves_JS.js'], { cwd: path.join(__dirname, '..'), maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }).toString('utf8'); } catch (e) { /* dépôt sans historique */ } }
  verifier(!!ancienJs && /alpha 0\.73\.9/.test(ancienJs), `référence lisible : dist/widget_eleves_JS.js de l’alpha 0.73.9 publiée (${process.env.REF_0739 ? `REF_0739 = ${process.env.REF_0739}` : 'git show c93f42e'})`,
    process.env.REF_0739 ? 'fichier illisible, ou qui n’est pas l’alpha 0.73.9' : 'ce test a besoin de l’historique git du dépôt (commit c93f42e) ; dans une copie sans historique, donner une copie de ce fichier par REF_0739=<chemin>');
  if (ancienJs) {
    // deux widgets neufs (le code de cette version et celui publié), pour que les essais ne touchent pas au widget du reste du test
    const C = creer({ js, html, sortie: path.join(OUT, 'fiche') }), B = creer({ js: ancienJs, html, sortie: path.join(OUT, 'publiee') });
    await C.demarrer(); await B.demarrer(); await sleep(700);
    const IC = s => C.w.__W.evalInterne(s), IB = s => B.w.__W.evalInterne(s);
    const ONGLETS = ['eleve', 'familles', 'scolarite', 'vie', 'besoins', 'dossier'];
    const panneaux = Ix => JSON.parse(Ix(`JSON.stringify(S.eleves.map(e => ${JSON.stringify(ONGLETS)}.map(k => { try { return PANNEAUX[k](e); } catch (err) { return 'ERREUR ' + err.message; } })))`));
    // réponses ajoutées dans chaque rubrique de la fiche (santé : onglet Besoins particuliers), données fictives
    const AJOUTS = `S.formulaire = { ...(S.formulaire || profilVide()), libres: ['eleve', 'familles', 'scolarite', 'vie', 'sante'].map(g => ({ id: 'essai_' + g, libelle: 'Question ' + g, groupe: g, type: 'texte' })) };
      S.eleves.forEach((e, i) => ['eleve', 'familles', 'scolarite', 'vie', 'sante'].forEach((g, j) => { if ((i + j) % 3) e[internInfo('essai_' + g)] = 'Réponse ' + g + ' ' + i; }));`;
    // sans formulaire relié (aucune correspondance enregistrée, aucun dossier lu par elle) : les informations habituelles restent montrées (infoPresente)
    const ETATS = [['formulaire du jeu fictif', ''], ['réponses ajoutées dans chaque onglet', AJOUTS], ['sans formulaire relié', 'S.formulaire = null; S._presentes = null;']];
    // alpha 0.73.13 (décision P66 du 8 décembre 2026) : la valeur de départ du nombre maximal d'options passe de 2 à 0 ; le réglage de 2, que
    // l'alpha 0.73.9 lit aussi (ETAB.optionsMax), est posé dans les deux widgets pour comparer les onglets à réglage égal
    IC('ETAB.optionsMax = 2'); IB('ETAB.optionsMax = 2');
    for (const [nom, prep] of ETATS) {
      if (prep) { IC(prep); IB(prep); }
      const a = panneaux(IC), b = panneaux(IB), n = a.flat().length;
      const ecarts = a.flatMap((l, i) => l.map((h, k) => (h === (b[i] || [])[k] ? null : `élève ${i}, onglet ${ONGLETS[k]}`)).filter(Boolean));
      const avecReponses = a.flat().filter(h => /Autres réponses du formulaire|fm-familles-tete/.test(h)).length;
      verifier(n > 100 && a.length === b.length && !ecarts.length && (nom !== 'réponses ajoutées dans chaque onglet' || avecReponses > 50),
        `${nom} : ${a.length} élèves × ${ONGLETS.length} onglets, même HTML que la version publiée (${avecReponses} onglets avec des réponses du formulaire)`, ecarts.slice(0, 5).join(' ; '));
    }
    const erreursBC = [...B.erreurs, ...C.erreurs].filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
    verifier(!erreursBC.length, 'aucune exception dans les deux widgets pendant la comparaison', erreursBC.map(x => x.msg).join(' | '));
  }

  // ===================================================================
  titre('Informations de S après un tour des pages (P108)');
  I(`window.__colSaisieRef = [colSaisie('A'), colSaisie('B', 'DateTime:Europe/Paris')]`);
  verifier(egal(J('__colSaisieRef'), J(`[__refCol('A'), __refCol('B', 'DateTime:Europe/Paris')]`)), 'colSaisie (P102) : même colonne que l’ancienne « col »');
  const declarees = J('Object.keys(S)');
  for (const p of ['menu', 'eleves', 'stats', 'tableaux', 'fregata', 'modifs', 'tarifs', 'pension', 'autorisations', 'cahiers', 'plans', 'map', 'options', 'dossier', 'examens', 'discipline', 'publipostage', 'modeles', 'elections', 'infirmerie', 'admin', 'aide', 'acces', 'corbeille']) {
    try { A.ouvrir(p); } catch (e) { /* page fermée à ce profil */ } await sleep(250);
  }
  const apres = J('Object.keys(S)'), ajoutees = apres.filter(k => !declarees.includes(k));
  verifier(declarees.length === clesS.length && !ajoutees.length, `aucune information ajoutée à S en cours de route (${apres.length} informations, toutes déclarées)`, ajoutees.join(', '));

  const erreurs = A.erreurs.filter(x => !/Lecture incomplète|Journal des consultations/.test(x.msg));
  verifier(!erreurs.length, 'aucune exception', erreurs.map(x => x.msg).join(' | '));
  console.log(`\n${ok} vérifications réussies, ${ko} en échec`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
