// =====================================================================
// 5. Menu
// =====================================================================
// ----- P87 : version des données -----
// Un numéro qui avance à chaque lecture (fetchTable) et à chaque écriture (applyUserActions) demandée à Grist : au départ de la demande, à son retour,
// puis une fois encore quand le code qui l'attendait a rangé le résultat en mémoire. recalculer (module 5 ter) l'avance aussi : dossiers reçus de Grist,
// corrections, réglage de l'année ou du formulaire. Ce qui est gardé en mémoire avec ce numéro (chiffres coûteux des tuiles, rapprochement FREGATA)
// est refait dès que le numéro a changé : rien ne survit à un chargement, un enregistrement, une annulation ni un changement de profil
// (chargerProfil relit ses tables). Si les deux fonctions de Grist ne peuvent pas être suivies, le numéro change à chaque demande : rien n'est gardé.
// Une seule lecture ne compte pas : celle des notes entre services (module 26), refaite toutes les 90 secondes. Rien de ce qui est gardé avec ce
// numéro ne lit cette table (ni S.notes, ni les abonnements, ni les préférences des visites guidées) ; sans cette exception, tout serait recalculé
// toutes les 90 secondes. Une écriture dans cette table compte comme les autres. À retirer si une mémoire venait à lire les notes.
let _versionDonnees = 0, _lectureSuivie = null, _ecritureSuivie = null;
const lectureSansEffet = args => args[0] === T_NOTES;
const donneesChangees = () => { _versionDonnees++; };
function suivreDonnees() {
  try {
    const api = grist.docApi;
    if (api.fetchTable === _lectureSuivie && api.applyUserActions === _ecritureSuivie) return true;
    const retour = () => { _versionDonnees++; setTimeout(donneesChangees, 0); };
    // la promesse rendue se conclut comme celle de Grist (même résultat, même refus) : un refus que personne ne rattrape reste signalé (module 30)
    const suivre = (f, sansEffet) => function (...args) { if (sansEffet && sansEffet(args)) return f.apply(this, args);
      _versionDonnees++; return Promise.resolve(f.apply(this, args)).then(r => { retour(); return r; }, e => { retour(); throw e; }); };
    _versionDonnees++;   // des demandes ont pu partir avant le suivi
    if (api.fetchTable !== _lectureSuivie) api.fetchTable = _lectureSuivie = suivre(api.fetchTable, lectureSansEffet);
    if (api.applyUserActions !== _ecritureSuivie) api.applyUserActions = _ecritureSuivie = suivre(api.applyUserActions);
    return api.fetchTable === _lectureSuivie && api.applyUserActions === _ecritureSuivie;
  } catch (e) { return false; }
}
const versionDonnees = () => (suivreDonnees() ? _versionDonnees : ++_versionDonnees);
if (typeof grist !== 'undefined' && grist.docApi) suivreDonnees();   // posé avant la première lecture (sinon par recalculer, à la réception des dossiers)

// Anomalies FREGATA sans décision ; au passage, les sorties et arrivées pas encore reportées (rappel de la tuile, P43) : un seul rapprochement pour les deux
// (P77 : calculerAnomalies garde son résultat tant que rien n'a changé ; il n'y a plus de compteur à remettre à zéro ici)
function aTraiter() {
  const L = calculerAnomalies().liste.filter(a => !a.decision);
  S._aTraiter = L.length; S._mvtFregata = L.filter(a => a.special && (a.champId === 'sortie' || a.champId === 'arrivee')).length;
  return S._aTraiter;
}
// P83, P87 : fiches santé des inscrits pour les tuiles de l'infirmerie, calculées une fois par affichage de l'accueil (elles l'étaient jusqu'à quatre
// fois par élève). La liste n'est tenue que pendant vueMenu, qui ne rend pas la main, et oubliée à sa sortie, même sur une erreur : rien n'est gardé
// d'un affichage à l'autre, ni d'un profil à l'autre. Hors de vueMenu, chaque appel calcule.
let _santesMenu = null;
const santesInscrits = () => { if (_santesMenu && _santesMenu.liste) return _santesMenu.liste; const L = S.eleves.filter(estInscrit).map(e => sante(e)); if (_santesMenu) _santesMenu.liste = L; return L; };
// Chaque tuile : [couleur, titre, description (texte, ou fonction quand elle suit un réglage), chiffre clé (calculé à la demande), onglet de l'infirmerie]
// P72 : la tuile Pensions cite les périodes de l'établissement (« T1, T2, T3 » au départ) ; au-delà de quatre noms, « par période »
// P87 : la liste est écrite une fois, hors de vueMenu
const TUILES = {
  eleves: [COULEURS_ESPACE.eleves, 'Élèves', 'Rechercher un élève et consulter sa fiche : identité, familles, scolarité, autorisations.', () => `${S.eleves.filter(estInscrit).length} inscrits, ${S.eleves.filter(e => cas(e).length).length} cas particuliers`],
  stats: [COULEURS_ESPACE.stats, 'Statistiques', 'Effectifs par classe, régimes, origine géographique, établissements d’origine, besoins particuliers.', () => `${S.eleves.filter(e => estInscrit(e) && estCategorie(e, 'interne')).length} internes, ${S.eleves.filter(e => e[P.statut] === DEMISSION).length} démissions`],
  tableaux: [COULEURS_ESPACE.tableaux, 'Tableaux de travail', 'Composer une liste d’élèves avec les informations utiles et ajouter ses propres colonnes à remplir.', () => S.tablesPretes ? (n => `${n} tableau${n > 1 ? 'x' : ''} disponible${n > 1 ? 's' : ''}`)(S.tableaux.filter(peutVoirTab).length) : 'Aucun tableau pour l’instant'],
  tarifs: [COULEURS_ESPACE.intendance, 'Tarifs', 'Remises de stage, tarifs de pension et de demi-pension, bilan par classe.', () => regimesTarif().slice(0, 2).map(r => `${courtRegime(r)} ${eur((S.tarifs.regimes[r] || {}).annuel || 0)}`).join(', ') || 'Régimes à régler'],
  pension: [COULEURS_ESPACE.intendance, 'Pensions', () => { const noms = (Array.isArray((S.tarifs || {}).trimestres) ? S.tarifs.trimestres : []).map(t => String((t || {}).nom || '').trim()).filter(Boolean);
    return `Calcul ${noms.length && noms.length <= 4 ? noms.join(', ') : 'par période'} et estimation annuelle par élève, tiers payeur, familles prélevées ou facturées, boursiers.`; }, () => { const n = S.eleves.filter(e => e[P.statut] !== NON_VENU && changementsSansDate(e).length).length; return `${S.eleves.filter(e => cas(e).length).length} cas particuliers${n ? `, ${n} date${n > 1 ? 's' : ''} de changement manquante${n > 1 ? 's' : ''}` : ''}`; }],
  autorisations: [COULEURS_ESPACE.viesco, 'Récapitulatif des autorisations', 'Autorisations d’entrée et de sortie, droit à l’image.', () => `${S.eleves.filter(e => estInscrit(e) && sortieInterdite(e)).length} élèves ne doivent pas sortir sans cours`],
  cahiers: [COULEURS_ESPACE.viesco, 'Cahiers de vie scolaire', 'Internats, repas du mercredi midi, études, présences du week-end.', () => `${S.eleves.filter(estInterne).length} internes`],
  plans: [COULEURS_ESPACE.viesco, 'Plans d’internat', 'Placer les élèves dans les chambres, créer ou modifier les plans, plans temporaires.', () => `${Object.keys(S.plans || {}).length} plans`],
  map: [COULEURS_ESPACE.viesco, 'Candidatures maître au pair', 'Candidatures et lettres de motivation ; recruter ou classer sans suite.', () => `${S.eleves.filter(e => e[P.statut] !== NON_VENU && bool(e[COL_MAP.candidat]) === true && !(S.cand.get(`MAP|${e[COL.dossier]}|`) || {}).Statut).length} à traiter`],
  options: [COULEURS_ESPACE.viesco, 'Options', 'Options et langues vivantes : cliquer sur une option pour voir les élèves.', () => `${S.eleves.filter(e => estInscrit(e) && OPTIONS.some(([k]) => String(e[COL.options] || '').includes(k))).length} élèves avec au moins une option`],
  dossier: [COULEURS_ESPACE.secretariat, 'Dossier scolaire', 'Toutes les pièces numérisées du dossier d’inscription, élève par élève, avec le lien vers Fichiers.', () => { const R = refDossier(), P = R.pieces.filter(p => peutVoirServiceDsc(servicePiece(R, p))), L = S.eleves.filter(estInscrit), n = L.filter(e => bilanEleve(e, P).complet).length; return `${n} dossier${n > 1 ? 's' : ''} complet${n > 1 ? 's' : ''} sur ${L.length}`; }],
  fregata: [COULEURS_ESPACE.secretariat, 'Synchronisation FREGATA', 'Importer l’export FREGATA, rapprocher les élèves et traiter les écarts avec ' + SERVICE_INSCRIPTION + '.', () => { if (!S.fregata.length) return 'Aucun export importé'; const n = aTraiter(), m = S._mvtFregata; return `${n} anomalie${n > 1 ? 's' : ''} à traiter${m ? `, dont ${m} sortie${m > 1 ? 's' : ''} ou arrivée${m > 1 ? 's' : ''} à reporter` : ''}`; }],
  modifs: [COULEURS_ESPACE.secretariat, 'Modifications', 'Historique des corrections apportées aux données : date, auteur, ancienne et nouvelle valeur.', () => `${(S.journal || []).length} entrée${(S.journal || []).length > 1 ? 's' : ''} au journal`],
  discipline: [COULEURS_ESPACE.secretariat, 'Conseil de discipline', 'Composition du conseil, séances, convocations, décisions et notifications.', () => { const n = (S.disc || { conseils: [] }).conseils.length; return `${n} conseil${n > 1 ? 's' : ''} enregistré${n > 1 ? 's' : ''}`; }],
  publipostage: [COULEURS_ESPACE.secretariat, 'Publipostage', 'Certificats de scolarité, attestations, courriers aux familles : PDF en série et courriels.', () => `${courriersPublipostage().length} courriers prêts`],
  modeles: [COULEURS_ESPACE.secretariat, 'Modèles de documents', 'Titres, textes et présentation de tous les PDF du widget, lettres comprises.', () => { const n = [...(S.modeles || new Map()).keys()].filter(k => !/^courrier:|^_/.test(k)).length; return n ? `${n} modèle${n > 1 ? 's' : ''} personnalisé${n > 1 ? 's' : ''}` : `${CATALOGUE_PDF.length} documents`; }],
  elections: [COULEURS_ESPACE.secretariat, 'Candidatures des parents', 'Conseil d’administration, conseil intérieur, conseils de classe : candidats et coordonnées.', () => { const n = candidaturesParents().length; return `${n} candidature${n > 1 ? 's' : ''}`; }],
  // Sous-espaces « examens » du secrétariat (alpha 0.68) : chacun ouvre la page des examens sur son onglet
  'exa-inscriptions': [COULEURS_ESPACE.secretariat, 'Inscription aux examens', 'Classe par classe : pièces, langue vivante, options, dispense d’EPS, aménagements et fiche signée, avec la date limite.', () => { const CL = classesExamen(); if (!CL.length) return 'Aucune classe d’examen'; const B = CL.flatMap(c => candidatsExamen(c).map(e => bilanExamen(e))), n = B.filter(b => b.complet).length; return `${n} dossier${n > 1 ? 's' : ''} complet${n > 1 ? 's' : ''} sur ${B.length}`; }, 'inscriptions'],
  'exa-amenagements': [COULEURS_ESPACE.secretariat, 'Aménagement d’épreuve', 'Tiers temps, secrétaire, ordinateur, salle à part… pour les examens : la demande, la décision et les mesures, élève par élève.', () => { const L = tousAmenagements(), n = L.filter(a => a.statut === 'accorde').length, att = L.filter(a => ['a_demander', 'demande'].includes(a.statut)).length; return L.length ? `${n} accordé${n > 1 ? 's' : ''}, ${att} en attente` : 'Aucun aménagement saisi'; }, 'amenagements'],
  // Sous-espaces de l'infirmerie (alpha 0.66) : chacun ouvre la page de l'infirmerie sur son onglet
  'inf-sante': [COULEURS_ESPACE.infirmerie, 'Santé des élèves', 'Antécédents, allergies, traitements et suivis particuliers ; un clic sur un élève ouvre sa fiche santé.', () => `${santesInscrits().filter(s => s.allergies).length} élèves allergiques, ${santesInscrits().filter(s => s.traitement).length} sous traitement`, 'antecedents'],
  'inf-listes': [COULEURS_ESPACE.infirmerie, 'Listes par classe', 'Repères santé, documents du dossier scolaire et notes rapides, classe par classe.', () => { const PI = piecesService('infirmerie'); const n = S.eleves.filter(estInscrit).filter(e => PI.some(p => { const st = etatPiece(e, p); return st.statut !== 'nc' && !pieceRecue(st); })).length; return `${n} dossier${n > 1 ? 's' : ''} de santé incomplet${n > 1 ? 's' : ''}`; }, 'listes'],
  'inf-stats': [COULEURS_ESPACE.infirmerie, 'Statistiques de santé', 'Antécédents, allergies, traitements, PAI, PPS et suivis, par classe et par régime.', () => (besoinsLus() ? `${santesInscrits().filter(s => s.pai).length} PAI, ${santesInscrits().filter(s => s.pps).length} PPS` : 'Par classe et par régime'), 'stats'],
  'inf-carnet': [COULEURS_ESPACE.infirmerie, 'Carnet de bord', 'Passages à l’infirmerie, datés et rattachés à l’élève, et suivis particuliers.', () => `${(S.carnet || []).length} note${(S.carnet || []).length > 1 ? 's' : ''} au carnet`, 'carnet'],
  infirmerie: [COULEURS_ESPACE.infirmerie, 'Infirmerie', 'Antécédents, allergies, traitements, fiches santé, statistiques et carnet de bord. Accès réservé.', () => `${santesInscrits().filter(s => s.allergies).length} élèves allergiques`],
  admin: [COULEURS_ESPACE.admin, 'Administration', 'Utilisateurs, profils et droits d’accès par profil.', () => `${S.utilisateurs.length} utilisateur${S.utilisateurs.length > 1 ? 's' : ''}, ${S.droitsProfils.length} profils`],
};
// P87 : les chiffres coûteux (bilan du dossier scolaire de chaque inscrit, bilan d'examen de chaque candidat, pièces d'infirmerie de chaque inscrit)
// et les dernières modifications importantes sont gardés d'un affichage de l'accueil au suivant. Ils sont refaits dès que la version des données a
// changé, au changement de jour (dates de validité des pièces), de compte, de profil ou de droits, et quand une des listes lues a été remplacée.
// Les autres chiffres (simples comptages) sont refaits à chaque affichage ; celui de FREGATA passe par calculerAnomalies (P77).
const CHIFFRES_GARDES = new Set(['dossier', 'exa-inscriptions', 'inf-listes']);
let _chiffres = { cle: [], par: new Map() };
const oublierChiffres = () => { _chiffres = { cle: [], par: new Map() }; };   // changement de profil (chargerProfil, module 17) : rien n'est gardé
function chiffresGardes() {
  // (intendance et export FREGATA : pièces demandées aux boursiers ou aux familles prélevées ; fiches santé et tarifs : par sûreté)
  const cle = [versionDonnees(), new Date().toDateString(), S.moi, S.profil, S.proprio, S.profilsActifs, JSON.stringify(S.droits || null),
    S.eleves, S.eleves.length, S.corrections, (S.corrections || []).length, S.journal, (S.journal || []).length, S.classes, S.dsc, (S.dsc || new Map()).size, S.dscAnnexes, S.dscRefSauve, S.exaRef,
    S.intendance, (S.intendance || new Map()).size, S.fregata, (S.fregata || []).length, S.santeMaj, S.tarifs];
  if (cle.length !== _chiffres.cle.length || cle.some((x, i) => x !== _chiffres.cle[i])) _chiffres = { cle, par: new Map() };
  return _chiffres.par;
}
// calcul : fonction sans effet de bord ; si elle échoue (donnée non lisible), rien n'est gardé
function garder(nom, calcul) { const M = chiffresGardes(); if (!M.has(nom)) M.set(nom, calcul()); return M.get(nom); }
const chiffreTuile = p => (CHIFFRES_GARDES.has(p) ? garder(p, TUILES[p][3]) : TUILES[p][3]());
function vueMenu() { _santesMenu = {}; try { return dessinerMenu(); } finally { _santesMenu = null; } }
function dessinerMenu() {
  const inscrits = S.eleves.filter(estInscrit);
  const sync = S.sync ? `, synchronisé avec ${SERVICE_INSCRIPTION} le ${new Date(S.sync).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })}` : '';
  const T = TUILES;
  const SERVICES = servicesVisibles(), ESPACES = espacesVisibles();
  const chiffreDe = p => { try { return chapitrePret(pageTuile(p)) ? chiffreTuile(p) : ''; } catch (e) { return ''; } };
  // Tuile d'un sous-espace : petit logo à la couleur de l'espace (alpha 0.66), titre, description, chiffre clé
  const tuile = p => { const [c, titre, d, , onglet] = T[p], desc = typeof d === 'function' ? d() : d; let chiffre = ''; try { chiffre = chapitrePret(pageTuile(p)) ? chiffreTuile(p) : '…'; } catch (e) { /* donnée non lisible */ }
    return `<button class="tuile" style="--c:${c}" data-aller="${pageTuile(p)}"${onglet ? ` data-${pageTuile(p) === 'examens' ? 'exa' : 'inf'}-onglet="${onglet}"` : ''}><strong>${monoIBR(20, c)}${esc(titre)}</strong><span>${esc(desc)}</span>${chiffre ? `<em>${esc(chiffre)}</em>` : ''}</button>`; };
  const service = SERVICES.find(s => s.id === S.service) || null; if (!service) S.service = null;
  const nvCl = typeof nouvellesClasses === 'function' ? nouvellesClasses() : [];
  const alerteClasses = nvCl.length && peutModifier('Administration') ? `<div class="import-zone" style="border-style:solid;background:#fff7e6;margin-bottom:16px"><span><strong>${nvCl.length === 1 ? 'Une classe nouvelle' : `${nvCl.length} classes nouvelles`} dans la démarche</strong> (${esc(nvCl.map(c => c.nom).join(', '))}) : tout fonctionne, mais vérifie ${nvCl.length === 1 ? 'son libellé, sa couleur et ses tarifs' : 'leurs libellés, couleurs et tarifs'}.</span> <a href="#" id="voir-classes">Voir les classes</a></div>` : '';
  // Mise en place (onglet « Liste de mise en place » de l'administration, P21) : rappel pour l'administration tant que le paramétrage n'est pas déclaré terminé
  const premiersPas = !ETAB.termine && (peutModifier('Administration') || !S.profilsActifs)
    ? `<div class="import-zone premiers-pas-cta" style="border-style:solid;background:var(--fond-info, #e8edff);margin-bottom:16px"><span><strong>Mise en place :</strong> paramètre le widget pour ${ETAB.nom ? esc(ETAB.nom) : 'ton établissement'} (dossiers, classes, tarifs, utilisateurs, règles), étape par étape.</span>
      <button class="bouton" id="ouvrir-premiers-pas">Paramétrer le widget</button></div>` : '';
  // Données pas encore protégées (alerte posée par la vérification des règles, ou par une table témoin lisible) : rouge, sans bouton pour la masquer
  const alerteProtection = (() => { const a = S.alerteProtection; if (!a) return '';
    if (!a.proprio) return `<div class="import-zone" style="border-style:solid;background:#fdecea;margin-bottom:16px"><span><strong>Document non protégé :</strong> ton compte peut lire la table « ${esc(a.table)} » (${esc(a.quoi || '')}) alors que ton profil n’ouvre pas « ${esc((DOMAINES.find(x => x[0] === a.domaine) || [a.domaine, a.domaine])[1])} ». Les règles d’accès de Grist ne sont pas, ou plus, en place : préviens l’administrateur du widget.</span></div>`;
    const v = a.v, bloquants = (v.speciaux || []).filter(x => x.bloquant).length, demarche = v.blocs.some(x => x.table === tableDS() && x.etat === 'absente' && !x.nonCreee);
    const quoi = [v.aucune ? 'aucune règle n’est encore posée' : `${v.ecarts} écart${v.ecarts > 1 ? 's' : ''} avec les règles attendues`, !v.structureFermee ? 'les Éditeurs peuvent modifier la structure' : '',
      bloquants && v.structureFermee ? 'une règle avancée ouvre tout le document' : '', demarche && !v.aucune ? `la table « ${tableDS()} » n’a pas de règle` : '', !v.attribut && !v.aucune ? 'la propriété d’utilisateur « Acces » manque' : ''].filter(Boolean);
    return `<div class="import-zone" style="border-style:solid;background:#fdecea;margin-bottom:16px"><span><strong>Les données des élèves ne sont pas encore protégées :</strong> ${esc(quoi.join(', '))}. Tant que la vérification des règles Grist n’est pas au vert, tout compte invité sur le document peut lire ce que le widget lui masque (santé, IBAN compris) : n’invite personne d’autre avant.</span>
      <button class="bouton" id="voir-regles">Voir les règles Grist</button></div>`; })();
  // Alertes qui empêchent de travailler (P14) : affichées juste sous l'en-tête. Les simples rappels (premiers pas, classes nouvelles,
  // synchronisation ancienne mais réussie) restent en bas de l'accueil.
  const synchro = alerteSynchro(), synchroEchec = !!synchro && !!(etatSynchro() || {}).echec;
  const alerteCorrections = S.correctionsIllisibles ? `<div class="import-zone" style="border-style:solid;background:#fdecea;margin-bottom:16px"><span><strong>Attention :</strong> ton profil ne peut pas lire la table « Corrections_DM ».
      Les chiffres affichés sont ceux de ${SERVICE_INSCRIPTION}, sans les démissions, non venus et corrections saisis depuis. Préviens l’administrateur.</span></div>` : '';
  const alerteCompte = S.profil === 'compte non déclaré' ? `<div class="import-zone" style="border-style:solid;background:#fdecea;margin-bottom:16px"><span><strong>Ton compte n’est pas déclaré dans le widget.</strong> Demande à l’administrateur de t’ajouter (Administration, onglet Utilisateurs) avec exactement cette adresse : <code>${esc(S.moiExact || 'adresse non détectée')}</code>.</span></div>`
    : S.profilsActifs && !S.eleves.length ? '<div class="import-zone" style="border-style:solid;background:#fdecea;margin-bottom:16px"><span><strong>Aucun élève n’est lisible avec ton profil.</strong> Il faut au moins le droit « Élèves » en lecture (Administration, Profils et droits). Vérifie avec « Mon accès », en bas de la page.</span></div>' : '';
  const bloquantes = `${alerteCompte}${alerteProtection}${synchroEchec ? synchro : ''}${alerteCorrections}`;
  const alertes = `${premiersPas}${alerteClasses}${synchroEchec ? '' : synchro}`;
  const anneeSco = anneeScolaire();   // P101 : « 2026-2027 », comme les autres titres
  const liens = `<p class="liens-pied"><a href="#" id="lien-acces">Mon accès : vérifier ce que mon profil me permet de voir</a>
    · <a href="#" id="lien-corbeille">Corbeille</a> · <a href="#" id="lien-filtres" title="Les filtres, onglets et tris choisis sont retenus d’une visite à l’autre sur ce navigateur">Effacer mes filtres mémorisés</a>
    ${lienVisite(service ? service.id : 'accueil')}
    <button class="bouton second petit" id="menu-annuler" hidden style="margin-left:8px"></button></p>`;
  const pied = `<footer class="pied-menu">
    <p class="infos-accueil">${nomEtab() ? `${esc(nomEtab())} · ` : ''}${inscrits.length} élèves inscrits sur ${S.eleves.length} dossiers${esc(sync)} · <span class="version-accueil" title="Nom de la mise à jour installée">${esc(VERSION_WIDGET)}</span></p>
    <p class="note connecte">${S.profilsActifs ? `Connecté${S.moi ? ` : ${esc(S.moi)}` : ''} · profil <strong>${esc(S.profil || '–')}</strong>` : 'Profils non activés : tout le monde voit tous les chapitres (voir Administration).'}</p>
    ${liens}</footer>`;
  // Les trois derniers changements importants saisis (démission, arrivée, classe, régime)
  let derniers = ''; try { if (!service && peutVoir('eleves')) { const ev = garder('_derniers', () => evenementsImportants().filter(v => v.le).slice(0, 3));
    if (ev.length) derniers = `<section class="dernieres" aria-label="Dernières modifications importantes"><div class="dernieres-tete">${monoIBR(22, COULEURS_ESPACE.eleves)}<h2>Dernières modifications</h2>
      ${peutVoir('stats') ? '<a href="#" id="voir-cas">Tous les cas particuliers</a>' : ''}</div>
      <ul>${ev.map(v => `<li><button class="lien-eleve" data-eleve-menu="${idSur(v.e.id)}"><strong>${esc(maj(v.e[COL.nom]))} ${esc(v.e[COL.prenom] || '')}</strong></button>
        <span class="classe-pastille" style="--c:${couleurClasse(v.e[COL.classe] || '')}">${esc(courtClasse(v.e[COL.classe] || ''))}</span>
        <span class="quoi">${esc(v.texte)}</span><span class="quand">le ${esc(dateSaisie(v.le))}${v.auteur ? ` par ${esc(v.auteur)}` : ''}</span></li>`).join('')}</ul></section>`; } } catch (e) { /* facultatif */ }
  if (service) {
    // Accueil d'un espace (alpha 0.66) : logo de l'espace, description, une tuile par sous-espace
    $('#vue').innerHTML = `<div class="menu espace-ibr-accueil" style="--c:${service.c}">
      <header class="tete-espace">${lockupIBR(service.id, 78, service.c)}<p class="desc-espace">${esc(service.desc)}</p></header>
      <div class="tuiles">${service.tuiles.map(tuile).join('')}</div>
      <footer class="pied-menu pied-espace">${liens}</footer>
    </div>`;
  } else {
    // Accueil (alpha 0.66) : la page de présentation de l'identité, puis les alertes bloquantes, la recherche, les trois dernières modifications et les rappels
    const infoEspace = s => { const n = s.general ? chiffreDe(s.pages[0]) : `${s.tuiles.length} espace${s.tuiles.length > 1 ? 's' : ''} : ${s.tuiles.map(k => T[k][1]).join(', ')}`; return `${s.desc}${n ? ` · ${n}` : ''}`; };
    const puces = [...ESPACES.map(s => `<button class="espace-puce" style="--c:${s.c}" data-espace="${s.id}" title="${esc(infoEspace(s))}"><i aria-hidden="true"></i>${esc(s.titre)}</button>`),
      ...(peutVoir('admin') ? [`<button class="espace-puce" style="--c:${COULEURS_ESPACE.admin}" data-espace="admin" title="${esc(`Utilisateurs, profils, droits et réglages · ${chiffreDe('admin')}`)}"><i aria-hidden="true"></i>Administration</button>`] : [])].join('');
    $('#vue').innerHTML = `<div class="menu accueil-ibr">
      <section class="hero-ibr">
        <p class="hero-etab"><span class="titre-etab">${esc(titreEtab())}</span><span class="annee-scolaire">Année scolaire ${anneeSco}</span></p>
        <div class="marque-accueil">${lockupIBR('accueil', 100)}</div>
        <p class="baseline-ibr">Facile d’utilisation · Rapide · Numérique</p>
        ${puces ? `<nav class="espaces-ibr" aria-label="Espaces">${puces}</nav>` : ''}
      </section>
      <div class="corps-accueil">
        ${bloquantes ? `<div class="alertes-accueil alertes-bloquantes" role="region" aria-label="Alertes">${bloquantes}</div>` : ''}
        ${zoneRecherche()}
        ${carteNotesAccueil()}
        ${derniers}
        ${alertes.trim() ? `<div class="alertes-accueil">${alertes}</div>` : ''}
        ${pied}
      </div>
    </div>`;
  }
  $('#vue').querySelectorAll('[data-aller]').forEach(b => b.addEventListener('click', () => { if (b.dataset.infOnglet) S.infOnglet = b.dataset.infOnglet; if (b.dataset.exaOnglet) S.exaOnglet = b.dataset.exaOnglet; ouvrir(b.dataset.aller); }));
  $('#vue').querySelectorAll('[data-espace]').forEach(b => b.addEventListener('click', () => ouvrirEspace(b.dataset.espace)));
  $('#vue').querySelectorAll('[data-eleve-menu]').forEach(b => b.addEventListener('click', () => ouvrirFiche(Number(b.dataset.eleveMenu))));
  if ($('#ouvrir-premiers-pas')) $('#ouvrir-premiers-pas').addEventListener('click', () => { S.adminOnglet = 'demarrage'; aller('admin'); });
  if ($('#voir-regles')) $('#voir-regles').addEventListener('click', () => { S.adminOnglet = 'regles'; aller('admin'); });
  if ($('#voir-classes')) $('#voir-classes').addEventListener('click', ev => { ev.preventDefault(); S.adminOnglet = 'classes'; S.classesBrouillon = null; aller('admin'); });
  if ($('#voir-cas')) $('#voir-cas').addEventListener('click', ev => { ev.preventDefault(); S.ongletStats = 'ensemble'; S.statClasse = ''; S.statListe = 'cas'; S.statTriCas = 'saisie'; aller('stats'); });
  if ($('#lien-acces')) $('#lien-acces').addEventListener('click', ev => { ev.preventDefault(); aller('acces'); });
  if ($('#lien-corbeille')) $('#lien-corbeille').addEventListener('click', ev => { ev.preventDefault(); aller('corbeille'); });
  if ($('#lien-filtres')) $('#lien-filtres').addEventListener('click', ev => { ev.preventDefault(); oublierFiltres(); etat('Filtres mémorisés effacés : ils reviendront à leur valeur par défaut à la prochaine ouverture.'); });
  if ($('#menu-annuler')) $('#menu-annuler').addEventListener('click', annulerDerniere);
  $('#vue').querySelectorAll('[data-voir-synchro]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); S.adminOnglet = 'synchro'; aller('admin'); }));
  brancherRecherche(); brancherCarteNotes();
}

// ----- Recherche depuis l'accueil (élèves ; tiers payeurs et responsables pour l'intendance ; P118 : venue du module 20) -----
const rechercheTiersPermise = () => niveau('Intendance') !== 'Aucun' && peutVoir('pension');
function fregataParDossier() { const m = new Map(); (S.fregata || []).forEach(f => { const n = String(f.Dossier || f.dossier || ''); if (n) m.set(n, f); }); return m; }
// P76 : la liste des tiers n'est refaite que si quelque chose a pu changer. Elle est gardée tant que rien n'a été lu ni écrit dans Grist et que rien
// n'a été recalculé (versionDonnees, module 05 : lectures, enregistrements, « ↶ Annuler », dossiers reçus de Grist, réglages), et tant que les
// élèves, l'export FREGATA, l'intendance, les droits et le profil sont les mêmes objets. chargerProfil l'oublie aussi (module 17) : rien ne survit
// à un changement de profil. Sans versionDonnees, ou si Grist ne se laisse pas suivre, rien n'est gardé : la liste est refaite à chaque lettre.
let _tiersMemo = null;
const oublierTiers = () => { _tiersMemo = null; };
function indexTiers() {
  const v = typeof versionDonnees === 'function' ? versionDonnees() : NaN, M = _tiersMemo;
  if (M && M.v === v && M.eleves === S.eleves && M.fregata === S.fregata && M.intendance === S.intendance && M.droits === S.droits && M.profil === S.profil) return M.liste;
  const liste = calculerTiers();
  _tiersMemo = { v, eleves: S.eleves, fregata: S.fregata, intendance: S.intendance, droits: S.droits, profil: S.profil, liste };
  return liste;
}
function calculerTiers() {
  const fP = fregataParDossier(), tiers = new Map();
  S.eleves.forEach(e => {
    const payeur = tiersNumero(e);
    [1, 2, 3].forEach(n => {
      const r = RESP(n); if (vide(e[r.nom]) && vide(e[r.prenom])) return;
      const nom = `${e[r.prenom] || ''} ${maj(e[r.nom])}`.trim(), cle = `${norm(nom)}|${norm(e[r.email] || '')}`;
      if (!tiers.has(cle)) tiers.set(cle, { nom, civilite: e[r.civilite] || '', tel: e[r.tel] || '', email: e[r.email] || '', adresse: adr(e[r.adresse]).label || '', eleves: [] });
      const t = tiers.get(cle); if (!t.tel && e[r.tel]) t.tel = e[r.tel];
      let pay = null; try { pay = infosPaiement(e, fP); } catch (err) { /* intendance non lue */ }
      t.eleves.push({ e, role: `${e[r.lien] || 'Responsable'} · responsable n°${n}`, payeur: payeur === String(n), mode: pay ? pay.mode : '', iban: payeur === String(n) && pay ? pay.tiers.iban : '' });
    });
    if (payeur === 'eleve') {
      const nom = `${e[COL.prenom] || ''} ${maj(e[COL.nom])}`.trim(), cle = `eleve|${e.id}`;
      let pay = null; try { pay = infosPaiement(e, fP); } catch (err) { /* */ }
      tiers.set(cle, { nom, civilite: '', tel: e[COL.tel] || '', email: e[COL.email] || '', adresse: adr(e[COL.adresse]).label || '', eleves: [{ e, role: 'élève payeur de sa pension', payeur: true, mode: pay ? pay.mode : '', iban: pay ? pay.tiers.iban : '' }] });
    }
  });
  return [...tiers.values()];
}
function resultatsRecherche(q, mode) {
  const n = norm(q).trim(), chiffres = q.replace(/\D/g, '');
  if (n.length < 2) return '';
  if (mode === 'tiers') {
    const res = indexTiers().filter(t => norm(`${t.nom} ${t.email}`).includes(n) || (chiffres.length >= 4 && String(t.tel).replace(/\D/g, '').includes(chiffres)) || t.eleves.some(x => norm(`${x.e[COL.nom]} ${x.e[COL.prenom]}`).includes(n)))
      .sort((a, b) => b.eleves.some(x => x.payeur) - a.eleves.some(x => x.payeur) || a.nom.localeCompare(b.nom, 'fr')).slice(0, 15);
    if (!res.length) return '<p class="vide">Aucun tiers ne correspond.</p>';
    return res.map(t => `<div class="resultat-tiers"><strong>${esc(`${t.civilite} ${t.nom}`.trim())}</strong>
      <div class="note" style="margin:2px 0">${[t.tel && lienTel(t.tel), t.email && lienMail(t.email), t.adresse && esc(t.adresse)].filter(Boolean).join(' · ')}</div>
      <ul class="liste-simple">${t.eleves.map(x => `<li><button class="lien-eleve" data-acc-pension="${idSur(x.e.id)}">${esc(maj(x.e[COL.nom]))} ${esc(x.e[COL.prenom] || '')}</button>
        <span class="note">${esc(courtClasse(x.e[COL.classe] || ''))} · ${esc(x.role)}${x.payeur ? ` · <strong>tiers payeur</strong>${x.mode ? `, ${esc(x.mode.toLowerCase())}` : ''}${x.iban ? `, ${esc(masquerIBAN(x.iban))}` : ''}` : ''}${x.e[P.statut] ? ` · ${esc(x.e[P.statut].toLowerCase())}` : ''}</span></li>`).join('')}</ul></div>`).join('');
  }
  const res = S.eleves.filter(e => norm(`${e[COL.nom]} ${e[COL.prenom]} ${e[COL.prenom]} ${e[COL.nom]}`).includes(n) || (chiffres.length >= 4 && String(e[COL.dossier]).includes(chiffres)))
    .sort((a, b) => estInscrit(b) - estInscrit(a) || String(a[COL.nom]).localeCompare(String(b[COL.nom]), 'fr')).slice(0, 15);
  if (!res.length) return '<p class="vide">Aucun élève ne correspond.</p>';
  return `<ul class="liste-simple" style="columns:1">${res.map(e => `<li><button class="lien-eleve" data-acc-eleve="${idSur(e.id)}"><strong>${esc(maj(e[COL.nom]))}</strong>&nbsp;${esc(e[COL.prenom] || '')}</button>
    <span class="note">${esc(e[COL.classe] || '')} · ${esc(e[COL.regime] || '')}${e[P.statut] ? ` · <span style="color:var(--rouge)">${esc(e[P.statut].toLowerCase())}</span>` : ''} · dossier n°${esc(e[COL.dossier])}</span></li>`).join('')}</ul>`;
}
function zoneRecherche() {
  const eleves = peutVoir('eleves'), tiers = rechercheTiersPermise();
  if (!eleves && !tiers) return '';
  const mode = S.accMode === 'tiers' && tiers ? 'tiers' : eleves ? 'eleves' : 'tiers';
  return `<div class="recherche-accueil">
    ${eleves && tiers ? `<div class="recherche-modes" role="tablist" aria-label="Que chercher ?"><button role="tab" style="--c:${COULEURS_ESPACE.eleves}" data-acc-mode="eleves" aria-selected="${mode === 'eleves'}">Élèves</button><button role="tab" style="--c:${COULEURS_ESPACE.intendance}" data-acc-mode="tiers" aria-selected="${mode === 'tiers'}">Tiers payeurs et responsables</button></div>` : ''}
    <input type="search" id="acc-q" autocomplete="off" value="${esc(S.accQ || '')}" placeholder="${mode === 'tiers' ? 'Nom d’un parent ou d’un tiers payeur, courriel, téléphone, nom de l’élève…' : 'Rechercher un élève : nom, prénom ou numéro de dossier…'}">
    <div id="acc-res" aria-live="polite">${resultatsRecherche(S.accQ || '', mode)}</div></div>`;
}
function brancherRecherche() {
  const q = $('#acc-q'); if (!q) return;
  const mode = () => S.accMode === 'tiers' && rechercheTiersPermise() ? 'tiers' : peutVoir('eleves') ? 'eleves' : 'tiers';
  const brancherRes = () => {
    $('#acc-res').querySelectorAll('[data-acc-eleve]').forEach(b => b.addEventListener('click', () => ouvrirFiche(Number(b.dataset.accEleve))));
    $('#acc-res').querySelectorAll('[data-acc-pension]').forEach(b => b.addEventListener('click', () => {
      const e = eleveParId(b.dataset.accPension); if (!e) return;
      Object.assign(S, { qPension: `${e[COL.nom] || ''}`.trim(), pClasse: '', pRegime: '', pDem: '', pCas: false, pLot: 'tous', pOuvert: e.id }); aller('pension');
    }));
  };
  const maj_ = async () => {
    S.accQ = q.value;
    if (mode() === 'tiers' && !chapitrePret('recherche')) { $('#acc-res').innerHTML = '<p class="vide">Chargement des données de l’intendance…</p>'; await chargerChapitre('recherche'); }
    if ($('#acc-res')) { $('#acc-res').innerHTML = resultatsRecherche(q.value, mode()); brancherRes(); }
  };
  q.addEventListener('input', maj_);
  q.addEventListener('keydown', ev => { if (ev.key === 'Enter') { const b = $('#acc-res [data-acc-eleve], #acc-res [data-acc-pension]'); if (b) b.click(); } });
  document.querySelectorAll('[data-acc-mode]').forEach(b => b.addEventListener('click', () => { S.accMode = b.dataset.accMode; rendre(); const z = $('#acc-q'); if (z) { z.focus(); maj_(); } }));
  brancherRes();
}
