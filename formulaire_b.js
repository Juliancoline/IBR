// Document Grist d'un autre établissement, avec un formulaire d'inscription construit autrement (démarche n°163568) :
// questions de même libellé répétées (responsables 1 et 2, filières, langues, régimes), cases à cocher, sexe au lieu de civilité,
// aucune civilité des responsables, PAP et PPS dans une question à choix multiples, pièces jointes, adresses au format de la démarche.
// Les libellés sont ceux du vrai formulaire ; les réponses sont inventées (aucune donnée personnelle).
const { LIBELLES_B } = require('./formulaire_b_libelles.js');
const NUM_B = '163568', SOURCE_B = `Demarche_${NUM_B}_champs`;
const slug = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
// Identifiants de colonnes comme la synchronisation : le libellé en minuscules, et un suffixe _1, _2… pour les libellés répétés
function colIds(labels) { const vus = new Map(); return labels.map(l => { const b = slug(l) || 'colonne'; const n = vus.get(b) || 0; vus.set(b, n + 1); return n ? `${b}_${n}` : b; }); }
const IDS = colIds(LIBELLES_B);
const occ = (label, k = 0) => { let n = -1; const i = LIBELLES_B.findIndex(l => l === label && ++n === k); if (i < 0) throw new Error(`libellé absent : ${label} (${k})`); return IDS[i]; };
const PRENOMS_F = ['Camille', 'Léa', 'Chloé', 'Manon', 'Inès', 'Jade', 'Lina', 'Zoé', 'Clara', 'Emma'], PRENOMS_G = ['Lucas', 'Hugo', 'Nathan', 'Léo', 'Tom', 'Enzo', 'Noah', 'Théo', 'Louis', 'Jules'];
const NOMS = ['ARNAUD', 'BLANC', 'CARON', 'DUPRÉ', 'ÉTIENNE', 'FABRE', 'GAUTIER', 'HUET', 'JOLY', 'LEROUX', 'MARCHAND', 'NOËL'];
const adresse = (n, ville = 'Testville', cp = '34999') => JSON.stringify({ address: { label: `${n} rue des Essais ${cp} ${ville}`, type: 'housenumber', streetAddress: `${n} rue des Essais`, streetNumber: String(n), streetName: 'rue des Essais', postalCode: cp, cityName: ville, cityCode: '34999', departmentName: 'Hérault', departmentCode: '34', regionName: 'Occitanie', regionCode: '76' }, commune: { name: ville, code: '34999', postalCode: cp }, departement: { name: 'Hérault', code: '34' } });
const date = (a, m, j) => Date.UTC(a, m - 1, j) / 1000;
const NIVEAUX = [['Seconde', 0, 'Seconde générale et technologique'], ['Première', 1, '1ère STAV - Sciences et Technologies de l\'Agronomie et du Vivant'], ['Terminale', 2, 'Terminale STAV - Sciences et Technologies de l\'Agronomie et du Vivant'],
  ['BTSA', 3, 'BTSA ACSE 1ère année'], ['4ème', -1, ''], ['3ème', -1, '']];
const REGIMES = ['Interne', 'Demi-pensionnaire', 'Externe'];

function dbFormulaireB(n = 36) {
  const L = LIBELLES_B, champs = { id: [], manualSort: [], dossier_number: [] }; IDS.forEach(c => { champs[c] = []; });
  const types = Object.fromEntries(IDS.map(c => [c, 'Text']));
  const bools = ["L'élève était-il déjà inscrit dans notre lycée pour l'année 2025-2026 ?", "L'élève est-il émancipé ?", "L'élève était-il boursier pour l'année scolaire 2025-2026 ?", 'Souhaitez-vous faire une demande de bourse pour l\'année scolaire 2026-27 ?',
    "Je m'engage à régler les factures", "L'élève suit-il l'enseignement agricole en 4EA ?", "L'élève suit-il l'enseignement agricole en 3EA ?", "L'élève suit l'anglais en langue vivante A.", 'Votre enfant suivra-t-il la section européenne ?',
    "J'atteste avoir pris connaissance du règlement de l'option équitation", "Souhaitez-vous souscrire une licence FFE pour l'élève par le biais du lycée ?", "J'atteste avoir pris connaissance du règlement du club apiculture",
    'Je reconnais avoir pris connaissance et accepte le règlement intérieur et la charte informatique du lycée.', "Je l'autorise à participer aux activités extérieures à l'établissement organisées dans le cadre des cours ou par ELYCS",
    "Autorisez-vous l'utilisation de l'image de l'élève par l'établissement ?", 'Autorisez-vous la diffusion de vos coordonnées aux parents délégués ?', 'Souhaitez vous mettre en place un PAI pour votre enfant ?',
    "En cas d'urgence, j'autorise le médecin régulateur du SAMU à orienter mon enfant vers l'hôpital le mieux adapté et à le faire transporter par les services de secours d'urgence", "Votre enfant présente-t-il une inaptitude à la pratique de l'EPS ?", "Je souhaite adhérer à l'APE"];
  L.forEach((l, i) => { if (bools.includes(l)) types[IDS[i]] = 'Bool'; });
  types[occ('Date de naissance')] = 'Date';
  const dem = { id: [], dossier_number: [], type: [], civilite: [], nom: [], prenom: [], email: [], usager_email: [] };
  const dos = { id: [], dossier_id: [], dossier_number: [], state: [], date_depot: [] };
  for (let i = 0; i < n; i++) {
    const fille = i % 2 === 0, prenom = (fille ? PRENOMS_F : PRENOMS_G)[i % 10], nom = NOMS[i % NOMS.length], num = 900000 + i;
    const [niveau, fil, filiere] = NIVEAUX[i % NIVEAUX.length], deja = i % 3 !== 0, seul = i % 5 === 4;   // un responsable seulement pour un élève sur cinq
    const v = {};
    const set = (label, val, k = 0) => { v[occ(label, k)] = val; };
    set("L'élève était-il déjà inscrit dans notre lycée pour l'année 2025-2026 ?", deja);
    if (deja) set('Dans quelle classe était-il inscrit ?', '- 2nde GT'); else { set('Dans quel établissement était-il scolarisé ?', 'Collège des Essais'); set('Dans quelle classe ?', '3ème'); }
    set('Sexe', fille ? 'Féminin' : 'Masculin'); set('Nom de naissance', nom); set("Nom d'usage", i % 4 === 1 ? '' : nom); set('Prénoms', `${prenom} Marie`);
    set('Date de naissance', date(2008 + (i % 5), 1 + (i % 12), 1 + (i % 27)));
    set("Lieu de naissance de l'élève", 'Testville (34999), Hérault'); set("Lieu de naissance de l'élève - nom", 'Testville'); set("Lieu de naissance de l'élève - code_postal", '34999');
    set("L'élève est-il émancipé ?", false); set("L'élève était-il boursier pour l'année scolaire 2025-2026 ?", i % 4 === 0); set('Souhaitez-vous faire une demande de bourse pour l\'année scolaire 2026-27 ?', i % 3 === 0);
    set("L'élève réside principalement chez :", seul ? 'La mère' : 'Les deux parents');
    if (i % 6 === 0) set("Adresse où habite l'élève", adresse(10 + i));
    set("Téléphone de l'élève", `06 00 00 01 ${String(i).padStart(2, '0')}`); set("Mail de l'élève", `eleve${i}@exemple.fr`);
    set("Photocopie de la Carte Nationale d'Identité (CNI), recto/verso", `cni_${i}.pdf`);
    // Responsable 1 (la personne qui dépose le dossier) et responsable 2
    const r = [{ lien: 'Mère', prenom: PRENOMS_F[(i + 3) % 10], tel: `06 00 00 02 ${String(i).padStart(2, '0')}`, mail: `parent1.${i}@exemple.fr` },
      { lien: 'Père', prenom: PRENOMS_G[(i + 5) % 10], tel: `06 00 00 03 ${String(i).padStart(2, '0')}`, mail: `parent2.${i}@exemple.fr` }];
    if (i % 7 === 3) { r[0].lien = 'Père'; r[0].prenom = PRENOMS_G[(i + 1) % 10]; r[1].lien = 'Mère'; r[1].prenom = PRENOMS_F[(i + 2) % 10]; }
    r.forEach((x, k) => { if (k === 1 && seul) return;
      set('Quel est votre lien de parenté avec l\'élève ?', x.lien, k); set("Quelle est votre situation familiale vis à vis de l'autre parent ?", seul ? 'Séparé(e)' : 'Marié(e)', k);
      set("Nom d'usage", nom, k + 1); set('Prénom', x.prenom, k); set('Adresse', adresse(10 + i), k); set('Pays, si différent de la France', 'France (FR)', k);
      set('Numéro de téléphone personnel', x.tel, k); if (i % 4 === 2) set('Numéro de téléphone professionnel', `04 00 00 00 ${String(i).padStart(2, '0')}`, k);
      set('Adresse électronique', x.mail, k); set('Catégorie socio-professionnelle', '48 – contremaître, agent de maîtrise', k);
      set('Souhaitez vous être représentant des parents d\'élèves à une ou des instances ?', i % 6 === 1 ? 'Conseil de classe, Conseil intérieur' : '', k); });
    if (k1Livret(i)) set('Livret de famille complet', `livret_${i}.pdf`);
    set('Qui sera destinataire des factures pour le paiement ?', 'Responsable légal 1'); set("Je m'engage à régler les factures", true);
    if (i % 5 < 3) { set('Autorisation de prélèvement', `mandat_${i}.pdf`); set('IBAN', 'FR7600000000000000000000000'); set('BIC', 'TESTFRPP'); set('Domiciliation bancaire', 'Banque des Essais'); }
    set('Attestation d’assurance', `assurance_${i}.pdf`);
    set("Dans quelle classe souhaitez-vous inscrire l'élève ?", niveau);
    if (fil >= 0) set('Filière', filiere, fil);
    if (niveau === '4ème') set("L'élève suit-il l'enseignement agricole en 4EA ?", true);
    if (niveau === '3ème') set("L'élève suit-il l'enseignement agricole en 3EA ?", true);
    set("L'élève suit l'anglais en langue vivante A.", true);
    if (fil >= 0 && fil < 3) set('Langue vivante B', i % 2 ? 'Espagnol' : 'Allemand'); else set('Langue vivante', 'Anglais', i % 6);
    set('Votre enfant suivra-t-il la section européenne ?', i % 8 === 0);
    set("Quel régime souhaitez-vous pour l'élève ?", REGIMES[i % 3], niveau === 'BTSA' ? 1 : 0);
    set("Quelles options souhaitez-vous pour l'élève ?", i % 3 === 0 ? 'Équitation, Rugby' : i % 3 === 1 ? 'Rugby' : '');
    set('Je reconnais avoir pris connaissance et accepte le règlement intérieur et la charte informatique du lycée.', true);
    set("Je l'autorise à participer aux activités extérieures à l'établissement organisées dans le cadre des cours ou par ELYCS", i % 9 !== 0);
    set("Autorisez-vous l'utilisation de l'image de l'élève par l'établissement ?", i % 4 !== 0);
    set('Autorisez-vous la diffusion de vos coordonnées aux parents délégués ?', i % 3 !== 0);
    const pap = i % 6 === 1, pps = i % 9 === 2;
    set("Votre enfant a-t-il déjà bénéficié d'un aménagement de scolarité ?", pap || pps ? 'Oui' : 'Non');
    if (pap || pps) set('Aménagements', [pap && "PAP (plan d'accompagnement personnalisé)", pps && 'PPS (projet personnalisé de scolarisation)'].filter(Boolean).join(', '));
    if (pap) set('PAP', `pap_${i}.pdf`); if (pps) { set('PPS', `pps_${i}.pdf`); set("Aménagements d'épreuve", `amenagement_${i}.pdf`); }
    set('Souhaitez vous mettre en place un PAI pour votre enfant ?', i % 10 === 5);
    set('Nom du médecin traitant', 'Dr ESSAI'); set('Numéro de téléphone du médecin traitant', '04 00 00 00 99');
    set("En cas d'urgence, j'autorise le médecin régulateur du SAMU à orienter mon enfant vers l'hôpital le mieux adapté et à le faire transporter par les services de secours d'urgence", true);
    set("Votre enfant présente-t-il une inaptitude à la pratique de l'EPS ?", i % 11 === 4);
    set("Souhaitez-vous adhérer à l'association sportive ?", i % 2 ? "J'adhère à l'association sportive" : "Je ne souhaite pas adhérer à l'association et ne profiterai pas des activités de cette dernière");
    champs.id.push(i + 1); champs.manualSort.push(i + 1); champs.dossier_number.push(num);
    IDS.forEach(c => { champs[c].push(c in v ? v[c] : (types[c] === 'Bool' ? false : null)); });
    dem.id.push(i + 1); dem.dossier_number.push(num); dem.type.push('PersonnePhysique'); dem.civilite.push(r[0].lien === 'Mère' ? 'Mme' : 'M.');
    dem.nom.push(nom); dem.prenom.push(r[0].prenom); dem.email.push(r[0].mail); dem.usager_email.push(r[0].mail);
    dos.id.push(i + 1); dos.dossier_id.push(`RG9zc2llci0${num}`); dos.dossier_number.push(num); dos.state.push('accepte'); dos.date_depot.push(date(2026, 6, 1 + (i % 28)));
  }
  const tables = [SOURCE_B, `Demarche_${NUM_B}_demandeurs`, `Demarche_${NUM_B}_dossiers`, 'Sync_metadata'];
  const meta = { id: [], parentId: [], colId: [], label: [], type: [], parentPos: [] };
  const ajouterCol = (t, c, l, ty, p) => { meta.id.push(meta.id.length + 1); meta.parentId.push(t); meta.colId.push(c); meta.label.push(l); meta.type.push(ty); meta.parentPos.push(p); };
  ajouterCol(1, 'manualSort', 'manualSort', 'ManualSortPos', 0); ajouterCol(1, 'dossier_number', 'dossier_number', 'Int', 1);
  IDS.forEach((c, i) => ajouterCol(1, c, L[i], types[c], i + 2));
  Object.keys(dem).filter(c => c !== 'id').forEach((c, i) => ajouterCol(2, c, c, 'Text', i + 1));
  return {
    [SOURCE_B]: champs, [`Demarche_${NUM_B}_demandeurs`]: dem, [`Demarche_${NUM_B}_dossiers`]: dos,
    Sync_metadata: { id: [1], demarche_number: [NUM_B], last_sync_at: [new Date().toISOString()], last_sync_status: ['success'], filters_hash: ['{"statuts": ["accepte"]}'] },
    _grist_Tables: { id: [1, 2, 3, 4], tableId: tables }, _grist_Tables_column: meta,
  };
}
function k1Livret(i) { return i % 2 === 0; }
module.exports = { dbFormulaireB, SOURCE_B, NUM_B, IDS_B: IDS, LIBELLES_B, occB: occ };
