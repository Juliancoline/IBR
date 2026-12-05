// =====================================================================
// 5. Menu
// =====================================================================
// ----- P87 : version des données -----
// Un numéro qui avance à chaque lecture (fetchTable) et à chaque écriture (applyUserActions) demandée à Grist : au départ de la demande, à son retour,
// puis une fois encore quand le code qui l'attendait a rangé le résultat en mémoire. recalculer (module 09) l'avance aussi : dossiers reçus de Grist,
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
const oublierChiffres = () => { _chiffres = { cle: [], par: new Map() }; };   // changement de profil (chargerProfil, module 11) : rien n'est gardé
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
  const an = dmy(DATE_RENTREE).getUTCFullYear();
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
        <p class="hero-etab"><span class="titre-etab">${esc(titreEtab())}</span><span class="annee-scolaire">Année scolaire ${an}-${an + 1}</span></p>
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


// ----- Aide : questions fréquentes par service, mise en place et recherche (alpha 0.62) -----
const FAQ = {
  miseenplace: ['Mise en place', '#000091', [
    ['Quelles sont les étapes pour installer le widget ?', 'Ajouter un widget personnalisé, choisir « URL personnalisée » et saisir l’adresse https://juliancoline.github.io/IBR/, accorder l’accès complet et brancher la source sur la table « Demarche_<numéro>_champs » (Données source). Le widget s’ouvre alors sur les Premiers pas, une étape à la fois : dossiers reçus, tables du widget, établissement, année scolaire, formulaire de la démarche. Le menu apparaît dès que les élèves sont reconnus ; la suite (classes, régimes, tarifs, utilisateurs, règles Grist) est rappelée sur l’accueil.'],
    ['Pourquoi le menu n’apparaît-il pas ?', 'Tant que les élèves ne sont pas reconnus (aucun dossier reçu, ou formulaire de la démarche pas encore relié), le widget n’affiche que les Premiers pas, pour ne pas montrer des pages vides. Termine l’étape en cours : le menu apparaît avec « Ouvrir le widget ». « Administration complète », en bas de l’écran, reste ouvert pour un réglage particulier (restaurer une sauvegarde…).'],
    ['Comment mettre à jour le widget ?', 'Il n’y a rien à copier : une nouvelle version est mise en ligne à la même adresse. Recharge la page du document (F5, ou Ctrl + F5 si l’ancienne version s’affiche encore). Le nom de la mise à jour s’affiche dans la barre. Si elle ajoute une table, le propriétaire clique sur « Compléter l’installation » et ajoute ses règles (onglet Règles Grist).'],
    ['Comment donner accès à une nouvelle personne ?', 'D’abord, vérifier que les règles Grist sont au vert (Administration › Règles Grist) : avant, toute personne invitée lit toutes les données, quel que soit son profil. Ensuite, l’inviter sur le document avec le rôle Éditeur, puis la déclarer dans Administration › Utilisateurs avec son profil. Elle vérifie ce qu’elle voit avec « Mon accès ».'],
    ['Que faire au changement d’année scolaire ?', 'Sauvegarder (Administration › Données et RGPD), régler la nouvelle date de rentrée et la démarche (Année scolaire), vérifier la correspondance avec le formulaire (Administration › Formulaire), mettre à jour calendrier, vacances et tarifs, valider les classes et régimes nouveaux.'],
    ['Notre démarche n’est pas celle de Beauregard : comment brancher le widget ?', 'Administration › Formulaire : le widget lit le texte de chaque question et propose d’office la correspondance (en orange). Vérifie-la groupe par groupe en regardant la « Réponse lue » d’un ou plusieurs dossiers (flèches ◀ ▶), corrige ce qui ne va pas, puis « Enregistrer la correspondance ». Seuls le nom, le prénom, la classe et le numéro de dossier sont indispensables ; le reste est facultatif.'],
    ['Un autre établissement utilise le même formulaire que nous.', 'Administration › Formulaire › « Sauvegarder ou partager la correspondance » › « Exporter » donne un fichier qui ne contient que les réglages (aucune réponse, aucune donnée d’élève) ; l’autre établissement l’ouvre avec « Importer ». Les questions sont retrouvées par leur texte, même si la synchronisation a nommé les colonnes autrement ; il ne reste qu’à vérifier et enregistrer. Le même fichier sert à reprendre la correspondance l’année suivante, quand la démarche change de numéro.'],
    ['Où se trouve la documentation complète ?', 'Dans le cahier des charges du widget (présentation, mise en place, fonctions par service, données, limites), tenu à jour avec l’historique des versions.'],
  ]],
  general: ['Général', COULEURS_ESPACE.accueil, [
    ['Comment me déplacer dans le widget ?', 'L’accueil présente tous les espaces : Élèves, Statistiques, Tableaux de travail, Intendance, Vie scolaire, Secrétariat, Infirmerie et Administration. La barre du haut donne les mêmes espaces, toujours à portée. Un service ouvre son accueil, avec une tuile par sous-espace ; le petit logo en tête de chaque page ramène à l’accueil de son espace, et « ← Retour » revient à la page précédente.'],
    ['Comment suivre une visite guidée ?', 'Chaque espace a sa visite : elle ouvre les pages et éclaire, étape par étape, ce qu’il faut connaître. Elle est proposée la première fois que tu entres dans un espace ; ensuite, Aide › « Visites guidées », ou le lien « Visite guidée » en bas de l’accueil et de chaque service. Flèches du clavier pour avancer ou reculer, Échap pour quitter. « Ne plus me proposer de visites » arrête les propositions ; l’aide permet de les proposer à nouveau.'],
    ['Je ne vois pas un chapitre dont j’ai besoin.', 'Ton profil ne l’ouvre pas. « Mon accès », en bas de l’accueil, montre ce que ton profil permet ; l’administrateur règle les droits dans Administration › Profils et droits.'],
    ['J’ai fait une erreur : comment revenir en arrière ?', 'Le bouton « ↶ Annuler » de la barre annule la dernière action enregistrée (jusqu’à 20). Une suppression passe par la Corbeille (lien en bas de l’accueil), d’où l’on peut restaurer jusqu’à la purge par l’administration (proposée après 30 jours).'],
    ['Mes filtres reviennent à chaque visite.', 'Les filtres, onglets et tris sont retenus sur ce navigateur. « Effacer mes filtres mémorisés », en bas de l’accueil, les remet à zéro.'],
    ['Comment retrouver vite un élève ?', 'Le champ de recherche de l’accueil, sous le logo, cherche par nom, prénom ou numéro de dossier ; Entrée ouvre la fiche du premier élève trouvé.'],
    ['Comment laisser un message à un autre service ?', 'Bouton « ✉ Notes » de la barre, ou carte « Notes entre services » de l’accueil › « Écrire une note » : choisis le service (ou « Tout le monde »), écris le message, ajoute si besoin l’élève concerné, puis « Envoyer » (Ctrl + Entrée). Les personnes de ce service voient un compteur rouge sur « Notes » tant qu’elles n’ont pas ouvert la note.'],
    ['Quelles notes vais-je recevoir ?', 'Celles adressées à « Tout le monde » et aux services de ton profil. Dans le panneau des notes, « Tes services … changer » te permet de t’abonner à d’autres services. Les notes pour l’infirmerie ne sont lues que par les profils qui ont le droit Infirmerie.'],
    ['Comment supprimer une note ?', 'Dans le panneau des notes, « Supprimer » sur la note (son auteur, ou une personne du service à qui elle est adressée) : elle passe dans l’onglet « Corbeille », d’où on peut la restaurer. Son auteur ou l’administration peut l’y effacer définitivement.'],
    ['Que représente le logo en haut à gauche ?', '« ibr », pour Interface Beau Regard. Dans un espace, le logo prend le nom de l’espace et le point du i sa couleur : vieux rose pour les élèves, gris pour les statistiques, beige marron pour les tableaux de travail, ocre pour l’intendance, turquoise pour la vie scolaire, encre violette pour le secrétariat, bordeaux rosé pour l’infirmerie, bleu clair pour l’accueil et l’administration. Un clic sur le logo ramène à l’accueil.'],
    ['Que signifie le nom affiché à droite de la barre ?', 'C’est le nom de la mise à jour installée (alpha 0.xx). L’historique des mises à jour et des tests est tenu dans le document « Versions et tests ».'],
  ]],
  eleves: ['Élèves et tableaux', COULEURS_ESPACE.eleves, [
    ['Comment corriger une information d’un élève ?', 'Fiche de l’élève › « Modifier les données ». Les données ' + SERVICE_INSCRIPTION + ' ne sont jamais écrasées : chaque changement devient une correction, visible et annulable dans « Modifications ».'],
    ['Comment modifier l’adresse d’un responsable ?', 'Fiche › « Modifier les données » : chaque responsable et l’élève ont trois champs d’adresse (numéro et rue, code postal, commune).'],
    ['Un élève change de classe ou de régime.', 'Fiche › « Modifier les données » : nouvelle classe ou nouveau régime avec sa date d’effet. Effectifs mensuels et pensions en tiennent compte à cette date.'],
    ['Un élève démissionne ou n’est jamais venu.', 'Fiche › « Modifier les données » › Statut, avec la date de sortie ; ou « Marquer non venu ».'],
    ['Un élève n’a pas de dossier d’inscription.', 'S’il figure dans FREGATA : Secrétariat › FREGATA, écart « Présence dans ' + SERVICE_INSCRIPTION + ' », bouton « Intégrer l’élève ». Sa fiche porte la mention « Sans dossier ' + SERVICE_INSCRIPTION + ' ».'],
    ['Mon tableau ne concerne que quelques élèves de classes différentes.', 'Dans le tableau, « Modifier colonnes, élèves et partage » › Élèves concernés › « Élèves choisis un par un » : cherche chaque élève par son nom (Entrée ajoute le premier trouvé) ou ajoute toute une classe d’un coup, puis retire ceux qui ne sont pas concernés avec ✕. Si des classes étaient cochées, leurs élèves sont repris. Ensuite, le bouton « Élèves » du tableau ajoute ou retire un élève sans quitter la page ; les valeurs saisies pour un élève retiré sont gardées s’il revient.'],
    ['Comment refaire le même tableau pour une autre classe ou une autre période ?', 'Dans le tableau, « Dupliquer » ouvre un nouveau tableau avec les mêmes élèves, informations et colonnes, sans les valeurs saisies ; son nom est suivi de « (copie) ». Change les classes ou les élèves, puis « Créer le tableau ». Dans l’éditeur, les flèches ↑ et ↓ changent l’ordre des colonnes.'],
    ['Comment ranger les tableaux de travail ?', 'Tableaux de travail : les dossiers s’affichent sous « Créer un tableau ici », au-dessus des tableaux. « Nouveau dossier » crée un dossier dans le dossier ouvert (sous-dossiers possibles) ; on y range un tableau en glissant sa carte sur le dossier, ou par « Modifier colonnes, élèves et partage › Dossier ». Supprimer un dossier fait remonter son contenu d’un niveau.'],
    ['Comment donner une couleur à un dossier ou à un tableau ?', 'Dossier : ouvre-le, puis choisis une pastille de couleur dans sa barre (à côté de « Renommer »). Tableau : « Modifier colonnes, élèves et partage › Rangement et couleur ». La recherche, en haut à droite, retrouve un tableau dans tous les dossiers.'],
    ['Comment choisir qui voit mon tableau de travail ?', 'Dans le tableau, « Modifier colonnes, élèves et partage » › Partage : « Seulement les profils cochés », puis « Voir » ou « Modifier » par profil. Le créateur et l’administration gardent toujours l’accès ; la pastille de couleur indique le profil du créateur.'],
    ['Je ne vois pas les PAP, PAI, PPS ou la situation familiale d’un élève.', 'Ces réponses sont protégées par des droits à part : « Besoins particuliers » (PAI, PAP, PPS, leurs dates, aménagements d’épreuve : administration, direction, secrétariat, CPE et infirmerie) et « Situation familiale et pièces » (situation familiale, autorité parentale, profession des responsables, résidence, émancipation, jugements, aide sociale à l’enfance, pièces d’identité : administration, direction, secrétariat et CPE). Sans ce droit, Grist n’envoie pas la réponse : le widget n’affiche rien, ou « non communiqué », jamais « Non ».'],
    ['Comment ajouter une année ou une ancienne classe aux effectifs d’octobre ?', 'Statistiques › Effectifs d’octobre : « Ajouter l’année » ou « Ajouter la classe » sous le tableau, puis Enregistrer. Le ✕ retire une année ou une ancienne classe.'],
  ]],
  intendance: ['Intendance', COULEURS_ESPACE.intendance, [
    ['Où régler les tarifs ?', 'Intendance › Tarifs : calendrier et vacances, tarif annuel et remise de stage par régime, semaines de stage par classe, photocopies, prolongation, modules de facturation facultatifs (popinette, sorties, matériel…). Pense à « Enregistrer les tarifs ».'],
    ['Comment ajouter des frais particuliers (popinette, sortie, matériel, adhésion) ?', 'Tarifs › « Modules de facturation » › « Ajouter un module » : nom, type « Frais à payer », montant, trimestres, classes et régimes concernés (aucun coché = tous), éventuellement « nouveaux inscrits seulement » et « une seule fois » (facturé au premier trimestre de présence). Le module apparaît dans la pension des élèves concernés (colonne « Autres frais et aides ») ; son montant se corrige élève par élève dans le détail de la pension. Un module qui n’a plus lieu d’être se supprime : la popinette, par exemple, est un module comme les autres.'],
    ['Comment déduire une aide (fonds social, collectivité, association) de la pension ?', 'Tarifs › « Modules de facturation » › « Ajouter un module », type « Aide déduite » : le montant par trimestre coché est retiré de la pension. La bourse garde son propre calcul ; ce module sert aux autres aides.'],
    ['Un module ne concerne que quelques élèves de classes différentes.', 'Dans le module, « Concerne » › « Des élèves choisis » : cherche chaque élève par son nom (Entrée ajoute le premier trouvé) ou ajoute toute une classe d’un coup, puis retire au besoin un élève avec ✕. Enregistre les tarifs.'],
    ['Un régime ou une classe apparaît « à compléter ».', 'Il vient d’arriver dans la démarche et n’a pas encore de tarif enregistré : saisis ses montants puis enregistre. Les catégories de régimes se règlent dans Administration › Régimes.'],
    ['Comment est calculée une pension en cas d’arrivée ou de départ ?', 'Toute semaine de cours commencée est due ; les vacances saisies dans Tarifs sont retirées du décompte (sauf pour une classe dont la case « Vacances scolaires » est décochée dans Administration › Classes).'],
    ['Une classe est en apprentissage.', 'Administration › Classes : coche « Apprentissage », puis clique dans le calendrier d’alternance sur les semaines où la classe est en entreprise (ou saisis les périodes au jour près). La pension de ses élèves se calcule sur leurs semaines au lycée (tarif hebdomadaire × semaines), sans remise de stage ; Tarifs l’indique par la mention « apprentissage ».'],
    ['Où sont la fiche d’engagement, le mandat et le RIB ?', 'Dans le dossier scolaire de l’élève, rubrique Intendance : leurs gommettes s’affichent dans Pensions, sous le tiers payeur, et dans le détail de l’élève. Un clic ouvre le document ; « Modifier » change son état ou son lien.'],
    ['D’où vient le mode de paiement (prélevé ou facturé) ?', 'Dans l’ordre : la saisie faite dans le widget, sinon la question « mode de paiement » de la démarche, sinon FREGATA. Il n’y a plus de tableau annexe à importer.'],
    ['Comment figer les montants transmis à l’agence comptable ?', 'Pensions : choisir le lot et le trimestre, puis « Verrouiller ». Les élèves arrivés ensuite forment un lot complémentaire.'],
    ['Un trop-perçu ou une bourse à régulariser ?', 'Pensions › onglet Avoirs : l’avoir est plafonné à la facture, le reste devient un reliquat ou un reversement.'],
  ]],
  viesco: ['Vie scolaire', COULEURS_ESPACE.viesco, [
    ['Comment imprimer une feuille d’appel ?', 'Cahiers › choisir le cahier (internat, étude, étude du soir, mercredi midi, week-end), puis PDF.'],
    ['Quelles classes ont les autorisations « présent dès 8h / jusqu’à 17h » ?', 'Les classes encadrées toute la journée, réglables dans Cahiers › Cahier d’étude.'],
    ['Comment attribuer une chambre ?', 'Plans : choisir le plan d’internat puis placer les élèves internes dans les chambres ; un plan temporaire accueille des invités.'],
    ['Qui figure à l’étude du soir et à l’internat ?', 'Les élèves dont le régime est rangé dans la catégorie « interne » (ou « interne-externé » pour les cahiers d’internat), selon le référentiel des régimes.'],
    ['Comment recruter un maître au pair ?', 'Maîtres au pair : décision « Recruter » ; le régime de l’élève passe en maître au pair à la date choisie.'],
    ['Où voir l’assurance scolaire ou la carte grise d’un élève ?', 'Fiche de l’élève › onglet Vie scolaire › Pièces du dossier scolaire : un clic sur la gommette ouvre le document numérisé. Les pièces de la rubrique Vie scolaire du dossier scolaire s’y affichent.'],
  ]],
  secretariat: ['Secrétariat', COULEURS_ESPACE.secretariat, [
    ['Comment comparer avec FREGATA ?', 'Secrétariat › FREGATA : importe l’export FREGATA (seul fichier importé par le widget), puis traite chaque écart (corriger, laisser tel quel, ou signaler à corriger dans FREGATA).'],
    ['Un apprenant est dans FREGATA mais pas dans ' + SERVICE_INSCRIPTION + '.', 'Bouton « Intégrer l’élève » sur l’écart : choisis sa classe et son régime ; sa fiche est créée à partir de FREGATA, sans dossier d’inscription.'],
    ['Où retrouver qui a modifié quoi ?', 'Secrétariat › Modifications : le journal de tous les changements, avec l’auteur et la date.'],
    ['Comment produire des certificats de scolarité ?', 'Secrétariat › Publipostage : choisir le courrier, filtrer les élèves, puis PDF (une page par élève) ou courriels.'],
    ['Quelle différence entre « Lettre (PDF) » et « Courriel » ?', 'La lettre est le courrier imprimé : en-tête, adresse du destinataire, signature, une page par destinataire (bouton PDF). Le courriel est le message envoyé par le bouton « Courriels » : objet et texte simple, sans mise en page. Par défaut, le courriel reprend le texte de la lettre ; décoche « Le message reprend le texte de la lettre » pour écrire un message différent (par exemple « vous trouverez ci-joint… »).'],
    ['Pourquoi {Civilité du destinataire} et plus {appel} ?', 'Depuis l’alpha 0.69, les informations s’écrivent en clair entre accolades, avec leur vrai nom. Les anciens noms ({appel}, {eleve_prenom}…) fonctionnent toujours ; ils sont signalés sous le texte avec « Les écrire en clair », qui les remplace d’un clic. Accents et majuscules ne comptent pas.'],
    ['Comment mettre une colonne d’un tableau de travail dans un courrier ?', 'Publipostage › « Insérer une information » › « Tableaux de travail » : chaque colonne de chaque tableau a sa puce, sous le nom du tableau (par exemple {Sortie ski › Acompte versé}). Chaque courrier reçoit la valeur de son élève ; une case cochée donne « oui ». Les modules de facturation sont dans « Intendance ».'],
    ['Comment mettre l’estimation annuelle (ou une autre information) dans un courrier ?', 'Publipostage › Lettre (PDF) › « Insérer une information » : choisis le service (Élève, Famille, Scolarité, Intendance, Vie scolaire, Dossier scolaire et examens, Établissement), ou cherche (« pension », « responsable »…), puis clique sur l’information : elle s’insère à l’endroit du curseur. Au survol, sa valeur pour le destinataire de l’aperçu. Un champ mal écrit est signalé sous le texte, avec « Corriger ».'],
    ['Comment inscrire les élèves aux examens ?', 'Indique d’abord l’examen de chaque classe concernée (Administration › Classes, colonne « Examen »). Puis Secrétariat › Inscription aux examens : la date limite par classe, et pour chaque élève la pièce d’identité et l’attestation JDC du dossier scolaire, la langue vivante, les options, la dispense d’EPS, les aménagements et le scan de la fiche d’inscription signée (un clic sur la pastille). Récapitulatif, PDF et CSV.'],
    ['Comment suivre les aménagements d’épreuve ?', 'Secrétariat › Aménagement d’épreuve : « + Nouvel aménagement », choisis l’élève (l’examen de sa classe est proposé), le dispositif (PAP, PPS, PAI, avis médical), les mesures et le statut. Les élèves avec un dispositif sans aménagement sont signalés « à examiner ». L’infirmerie les voit dans la fiche santé. Réservé aux profils qui ont le droit « Besoins particuliers ».'],
    ['Comment personnaliser les courriers et PDF ?', 'Secrétariat › Modèles de documents : choisis le document dans la liste de gauche, puis règle sa mise en page (orientation, éléments par page, deux colonnes, marges, taille du texte, hauteur des lignes, style des tableaux), son contenu et ses textes. L’aperçu, à droite, se met à jour à chaque réglage ; « Enregistrer le modèle » l’applique à toutes les impressions. Logos, adresse et pied de page : onglet « Réglages communs ».'],
    ['Comment mettre plusieurs graphiques par page dans le PDF des statistiques ?', 'Modèles de documents › Statistiques (page complète) : « Éléments par page » (1, 2, 3, 4 ou à la suite) et « Disposition » (deux colonnes, côte à côte). Dans « Contenu », décoche les graphiques à ne pas imprimer. Enregistre le modèle.'],
    ['Comment fonctionne le dossier scolaire ?', 'Secrétariat › Dossier scolaire : une gommette par pièce et par élève, classe par classe. Le dossier papier est numérisé sur Fichiers ; on ne garde ici que le lien de partage. Un clic sur une gommette ouvre le document. En mode « Compléter le dossier », un clic ouvre la saisie : colle le lien, choisis l’état (reçue, à vérifier, non conforme, manquante, non concerné) ; Entrée enregistre et passe à l’élève suivant.'],
    ['Comment ajouter une pièce au dossier scolaire ?', 'Dossier scolaire › Pièces et rubriques : « Ajouter une pièce » dans une rubrique, son nom, son libellé court, une date de validité si besoin, et les élèves concernés (véhiculés, internes, familles prélevées…, ou certaines classes). Un document propre à un seul élève se range avec le trombone de sa ligne (pièces annexes).'],
    ['Qui voit les pièces du dossier scolaire ?', 'Le droit « Dossier scolaire » (secrétariat) voit tout le dossier. Chaque rubrique est rattachée à un service : l’intendance voit ses pièces dans Pensions, l’infirmerie dans ses listes et fiches santé, la vie scolaire dans la fiche élève. Les règles Grist appliquent la même séparation.'],
    ['Comment relancer les familles pour les pièces manquantes ?', 'Dossier scolaire › « PDF des pièces manquantes » : une liste par classe des pièces à réclamer (et, au choix, des pièces à vérifier ou non conformes). Le filtre « Dossiers incomplets seulement » montre les élèves à relancer.'],
    ['Comment préparer un conseil de discipline ?', 'Conseil de discipline : composition, puis nouveau conseil (élève, motifs), convocations, décision et notification.'],
  ]],
  infirmerie: ['Infirmerie', COULEURS_ESPACE.infirmerie, [
    ['Qui voit les informations de santé ?', 'La page Infirmerie et ses fiches santé : les profils qui ont le droit « Infirmerie » (par défaut le CPE et l’infirmerie). Les réponses de santé du formulaire (antécédents, allergies, traitements) : le droit « Données médicales ». PAI, PAP, PPS et aménagements d’épreuve : le droit « Besoins particuliers » (administration, direction, secrétariat, CPE et infirmerie). Chaque consultation de ces données est tracée.'],
    ['Comment indiquer qu’un élève est dispensé d’EPS ?', 'Fiche santé › Éducation physique et sportive : coche « Dispensé d’EPS », précise totale ou partielle et la période, puis colle le lien du certificat dans la pastille. Le secrétariat le voit dans l’inscription aux examens.'],
    ['Où sont passés les aménagements d’épreuve ?', 'Depuis l’alpha 0.68, ils sont suivis par le secrétariat (Secrétariat › Aménagement d’épreuve) et restent visibles dans la fiche santé. Ceux saisis à l’infirmerie dans une ancienne version du widget se transfèrent d’un clic depuis la page de l’infirmerie.'],
    ['Comment tenir le carnet de bord ?', 'Infirmerie › Carnet de bord : chaque passage est daté et rattaché à l’élève.'],
    ['Comment repérer les autorisations manquantes ?', 'Infirmerie › Listes par classe : « dossiers de santé incomplets ». Les documents (autorisation d’hospitalisation, carnet de vaccination, sécurité sociale…) viennent du dossier scolaire, rubrique Infirmerie : un clic sur une gommette ouvre le document, « Modifier » dans la fiche santé change son lien ou son état.'],
  ]],
  admin: ['Administration', COULEURS_ESPACE.admin, [
    ['Par où commencer dans un nouvel établissement ?', 'À la première ouverture, le widget guide la mise en place pas à pas (dossiers, tables, établissement, année, formulaire). Ensuite, Administration › Liste de mise en place reprend toutes les étapes, qui se cochent d’elles-mêmes (classes, régimes, tarifs, utilisateurs, règles…).'],
    ['Une classe ou un régime nouveau arrive dans la démarche.', 'Il est ajouté de lui-même et ne bloque rien. Vérifie-le dans Administration › Classes ou › Régimes, puis enregistre.'],
    ['Une classe a un calendrier différent (apprentissage, cours pendant les vacances).', 'Administration › Classes : la colonne « Apprentissage » ouvre le calendrier d’alternance de la classe (semaines en entreprise) ; décocher « Vacances scolaires » garde ses élèves présents pendant les vacances saisies dans Tarifs. Les pensions suivent la présence au lycée.'],
    ['Une question de la démarche a changé de nom.', 'Le widget la retrouve seul quand seule l’année ou un suffixe a changé. Sinon, Administration › Formulaire signale l’information « à relier » : « choisir la question », tape quelques mots de la question, Entrée, puis « Enregistrer la correspondance ».'],
    ['Une information est répartie sur plusieurs questions du formulaire.', 'Administration › Formulaire, « autre façon… » sous la question : « La première réponse donnée parmi plusieurs questions » pour des questions conditionnelles (une filière par niveau, un régime pour les BTS…), « Plusieurs questions mises bout à bout » (rue, code postal, commune), « Oui si une de ces questions est remplie » (une pièce jointe déposée), « Oui si la réponse contient un mot » (une case dans une question à choix multiples), « Le déposant du dossier », ou « La même valeur pour tous les dossiers ».'],
    ['Les réponses du formulaire ne sont pas écrites comme le widget les attend.', 'Administration › Formulaire › « Réponses » sous l’information : chaque réponse trouvée dans les dossiers, ce que le widget en comprend, et la traduction à choisir (par exemple « déjà inscrit : oui » → Réinscription, « Masculin » → M). Les cases à cocher, oui/non, sexe et liens de parenté (Mère → Mme) sont compris d’office.'],
    ['Une question utile du formulaire n’apparaît nulle part.', 'Administration › Formulaire › « Toutes les informations » › « Questions que le widget n’utilise pas » : « + sur la fiche de l’élève » l’ajoute à la fiche (onglet au choix), aux tableaux de travail et aux courriers ; « + autorisation » en fait une autorisation suivie par la vie scolaire ; « Ignorer » la retire de la liste. Une information de santé n’est montrée qu’aux profils qui lisent les données médicales.'],
    ['À quoi sert chaque information reliée ?', 'Toute information reliée se lit sur la fiche de l’élève et peut devenir une colonne d’un tableau de travail ou un champ de courrier. Les groupes protégés ne s’affichent qu’aux profils qui ont le droit du même nom : la santé et la banque restent sur la fiche (et à l’infirmerie, à l’intendance) ; les besoins particuliers et la situation familiale et pièces peuvent aussi devenir une colonne ou un champ de courrier, vides ou « non communiqué » pour les autres profils. Certaines servent aussi ailleurs : la profession des responsables donne l’origine sociale dans les Statistiques (profils qui ont le droit « Situation familiale et pièces », tout l’établissement, à partir de 10 élèves), le destinataire des factures choisit le tiers payeur tant que l’intendance n’en a pas désigné, le RIB du formulaire s’affiche pour le prélèvement, le pays du responsable s’ajoute à l’adresse des courriers, le médecin traitant et la fiche d’urgence s’affichent à l’infirmerie.'],
    ['Comment retirer ou renommer quelque chose dans Formulaire ?', '✕ au bout d’une ligne : l’information n’est plus lue (« pas dans ce formulaire ») ; une autorisation ou une information ajoutée est supprimée. ✕ sur une question la retire de l’information. « renommer » change le nom d’une autorisation de départ dans tout le widget. « Effacer les traductions » remet les réponses telles quelles. ✕ dans « Colonnes protégées » rend une colonne lisible par tous. « Tout recommencer » efface la correspondance et refait les propositions ; rien n’est enregistré avant « Enregistrer ».'],
    ['Quelles colonnes sont protégées par les règles de Grist ?', 'Celles des quatre groupes protégés : santé, banque, besoins particuliers (PAI, PAP, PPS, aménagement d’épreuve) et situation familiale et pièces (situation familiale, jugements, aide sociale à l’enfance, autorité parentale, profession, pièces d’identité). Ce sont les questions reliées à ces informations, plus celles ajoutées dans Administration › Formulaire › « Colonnes protégées » (médecin, urgence, IBAN du second responsable…) ; une information ajoutée prend le groupe de sa question. L’onglet Règles Grist donne la liste à jour : après un changement, recopie-la dans la règle de colonnes du groupe.'],
    ['Comment vérifier les règles d’accès de Grist ?', 'Administration › Règles Grist : la vérification compare les règles installées aux règles attendues et explique chaque écart.'],
    ['Le widget n’affiche aucun élève.', 'Vérifie que la vue du widget est branchée sur la table « Demarche_<numéro>_champs » (panneau de droite › Données source), puis Administration › Synchronisation.'],
    ['Comment sauvegarder les données ?', 'Administration › Données et RGPD › Sauvegarde : un fichier .json de toutes les tables du widget, restaurable table par table.'],
  ]],
};
const sansAccents = t => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// ----- P74 : chapitre facultatif « Notre établissement » (questions-réponses, contact, lien vers la documentation) -----
// Saisi par l'administration dans l'aide elle-même, rangé avec la fiche de l'établissement (Parametres_generaux, clé « etablissement », champ « aide ») :
// lisible par tous, modifiable avec le droit Administration. Tout est affiché comme du texte simple ; le lien n'est gardé que s'il est en http(s).
const AIDE_ETAB_MAX = 30;
const lienAideSur = u => { const t = typeof u === 'string' ? u.trim() : ''; if (!t || t.length > 500 || !/^https?:\/\/[^\s"'<>`\\]+$/i.test(t)) return '';
  try { const x = new URL(t); return /^https?:$/.test(x.protocol) && !x.username && !x.password ? x.href : ''; } catch (e) { return ''; } };
// Réglage absent, vide ou mal formé : chapitre vide, sans erreur
function aideEtab() {
  const a = ETAB && ETAB.aide && typeof ETAB.aide === 'object' && !Array.isArray(ETAB.aide) ? ETAB.aide : {};
  const txt = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
  return { contact: txt(a.contact, 500), lien: lienAideSur(a.lien),
    questions: (Array.isArray(a.questions) ? a.questions : []).filter(x => Array.isArray(x)).map(x => [txt(x[0], 300), txt(x[1], 4000)]).filter(([q, r]) => q && r).slice(0, AIDE_ETAB_MAX) };
}
const aideEtabVide = a => !a.contact && !a.lien && !a.questions.length;
const peutReglerAide = () => peutModifier('Administration');
// Les chapitres de l'aide : ceux du widget, puis « Notre établissement » s'il est rempli (ou pour l'administration, qui peut le remplir)
// Deux réponses de l'aide du widget suivent l'établissement : la documentation (le lien saisi, s'il existe) et la question sur les deux
// autorisations de présence, dont les heures viennent du formulaire (P64). À l'établissement pilote, sans lien saisi, le texte est inchangé.
function faqAdaptee(a) {
  const m = courtPresence('presentMatin'), so = courtPresence('presentSoir'), pilote = m === 'Présent dès 8h' && so === 'Présent jusqu’à 17h';
  if (!a.lien && pilote) return FAQ;
  const adapter = ([q, r]) => (a.lien && q === 'Où se trouve la documentation complète ?' ? [q, `${r} La documentation de ton établissement : ${a.lien} (chapitre « Notre établissement »).`]
    : !pilote && /^Quelles classes ont les autorisations « présent dès 8h/.test(q) ? [`Quelles classes ont les autorisations « ${minuscule(m)} » et « ${minuscule(so)} » ?`, r] : [q, r]);
  return Object.fromEntries(Object.entries(FAQ).map(([k, [t, c, L]]) => [k, [t, c, L.map(adapter)]]));
}
function chapitresAide() {
  const a = aideEtab(), F = faqAdaptee(a);
  if (aideEtabVide(a) && !peutReglerAide()) return F;
  return { ...F, etablissement: ['Notre établissement', '#5d6b64', [...a.questions, ...(a.contact ? [['Qui contacter dans l’établissement ?', a.contact]] : []), ...(a.lien ? [['Où trouver la documentation de l’établissement ?', a.lien]] : [])]] };
}
function editionAideEtabHTML() {
  const B = S.aideBrouillon;
  return `<h2 class="section texte-espace" style="--c:#5d6b64">Notre établissement</h2>
    <p class="note">Ce chapitre est propre à ton établissement : tes consignes (qui prévenir, où sont rangées les pièces numérisées…), la personne qui administre le widget, un lien vers ta documentation. Tout le monde le lit dans l’aide.</p>
    <label class="champ" style="display:block;margin-top:8px"><div class="lbl">Qui contacter (administrateur du widget)</div><input type="text" id="aide-etab-contact" value="${esc(B.contact)}" maxlength="500" placeholder="ex. le secrétariat, poste 12" style="width:100%"></label>
    <label class="champ" style="display:block;margin-top:8px"><div class="lbl">Lien vers la documentation (adresse http ou https, facultatif)</div><input type="text" id="aide-etab-lien" value="${esc(B.lien)}" maxlength="500" placeholder="https://…" style="width:100%"></label>
    <h2 class="section">Questions et réponses</h2>
    ${B.questions.map(([q, r], i) => `<div class="champ" style="margin-bottom:10px"><div class="actions" style="gap:6px"><input type="text" data-aide-q="${i}" value="${esc(q)}" maxlength="300" placeholder="Question" aria-label="Question ${i + 1}" style="flex:1">
      <button type="button" class="retirer" data-aide-retirer="${i}" title="Retirer cette question">✕</button></div>
      <textarea data-aide-r="${i}" rows="3" maxlength="4000" placeholder="Réponse" aria-label="Réponse ${i + 1}" style="width:100%;margin-top:4px;font:inherit">${esc(r)}</textarea></div>`).join('') || '<p class="note">Aucune question pour l’instant.</p>'}
    <div class="actions" style="margin-top:8px">${B.questions.length < AIDE_ETAB_MAX ? '<button type="button" class="bouton second" id="aide-etab-ajouter">Ajouter une question</button>' : ''}<span style="flex:1"></span>
      <button type="button" class="bouton second" id="aide-etab-annuler">Annuler</button><button type="button" class="bouton" id="aide-etab-enregistrer">Enregistrer</button></div>`;
}
function brancherEditionAideEtab() {
  const B = S.aideBrouillon;
  $('#aide-etab-contact').addEventListener('input', ev => { B.contact = ev.target.value; });
  $('#aide-etab-lien').addEventListener('input', ev => { B.lien = ev.target.value; });
  $('#vue').querySelectorAll('[data-aide-q]').forEach(el => el.addEventListener('input', () => { B.questions[Number(el.dataset.aideQ)][0] = el.value; }));
  $('#vue').querySelectorAll('[data-aide-r]').forEach(el => el.addEventListener('input', () => { B.questions[Number(el.dataset.aideR)][1] = el.value; }));
  $('#vue').querySelectorAll('[data-aide-retirer]').forEach(b => b.addEventListener('click', () => { B.questions.splice(Number(b.dataset.aideRetirer), 1); vueAide(); }));
  if ($('#aide-etab-ajouter')) $('#aide-etab-ajouter').addEventListener('click', () => { B.questions.push(['', '']); vueAide(); const n = $('#vue').querySelectorAll('[data-aide-q]'); if (n.length) n[n.length - 1].focus(); });
  $('#aide-etab-annuler').addEventListener('click', () => { S.aideBrouillon = null; erreur(''); vueAide(); });
  $('#aide-etab-enregistrer').addEventListener('click', async () => {
    if (!peutReglerAide()) return erreur('Ce chapitre se règle avec le droit Administration.');
    const lien = B.lien.trim();
    if (lien && !lienAideSur(lien)) return erreur('Lien vers la documentation : il faut une adresse complète, qui commence par http:// ou https://.');
    if (B.questions.some(([q, r]) => !!q.trim() !== !!r.trim())) return erreur('Chaque question a besoin de sa réponse (et l’inverse) : complète-la ou retire-la avec ✕.');
    erreur('');
    const avant = ETAB.aide, aide = { contact: B.contact.trim().slice(0, 500), lien: lienAideSur(lien), questions: B.questions.map(([q, r]) => [q.trim(), r.trim()]).filter(([q]) => q) };
    if (await ecrireEtab({ aide })) { S.aideBrouillon = null; etat('Chapitre « Notre établissement » enregistré'); }
    else if (avant === undefined) delete ETAB.aide; else ETAB.aide = avant;   // écriture refusée : la mémoire revient à ce qui est enregistré
    if (S.page === 'aide' || $('#aide-recherche') || $('#aide-etab-contact')) vueAide();
  });
}
function vueAide() {
  const F = chapitresAide(), a = aideEtab();
  const cle = F[S.aideService] ? S.aideService : 'general', q = (S.aideRecherche || '').trim();
  if (cle !== 'etablissement' || !peutReglerAide()) S.aideBrouillon = null;
  const edition = !q && cle === 'etablissement' && !!S.aideBrouillon;
  const trouves = q ? Object.entries(F).flatMap(([k, [t, c, L]]) => L.filter(([a, b]) => sansAccents(a + ' ' + b).includes(sansAccents(q))).map(x => [t, c, ...x])) : null;
  const [titre, c, questions] = F[cle];
  // « Notre établissement » : les questions saisies, puis le contact et le lien ; chaque texte est échappé, les retours à la ligne sont gardés
  const chapitreEtab = () => `<h2 class="section texte-espace" style="--c:${c}">${esc(titre)}</h2>
    ${a.questions.map(([x, y], i) => `<details ${i === 0 ? 'open' : ''}><summary>${esc(x)}</summary><p style="white-space:pre-line">${esc(y)}</p></details>`).join('')}
    ${a.contact ? `<p id="aide-etab-qui"><strong>Qui contacter :</strong> ${esc(a.contact)}</p>` : ''}
    ${a.lien ? `<p><strong>Documentation :</strong> <a id="aide-etab-doc" href="${esc(a.lien)}" target="_blank" rel="noopener noreferrer">${esc(a.lien)}</a></p>` : ''}
    ${aideEtabVide(a) ? '<p class="note">Ce chapitre est vide. Tu peux y écrire les consignes de ton établissement : qui prévenir, où sont rangées les pièces numérisées, qui administre le widget.</p>' : ''}
    ${peutReglerAide() ? '<div class="actions" style="margin-top:10px"><button type="button" class="bouton second" id="aide-etab-modifier">Modifier ce chapitre</button></div>' : ''}`;
  $('#vue').innerHTML = `<div class="page faq" style="max-width:900px"><h1>Aide</h1>
    <p class="intro">Questions fréquentes, par service. Tape un mot pour chercher dans toute l’aide (${esc(VERSION_WIDGET)}).</p>
    ${q ? '' : visitesAideHTML()}
    <input type="search" id="aide-recherche" placeholder="Rechercher dans l’aide…" value="${esc(q)}" style="width:100%;max-width:420px">
    <div class="faq-services" role="tablist">${Object.entries(F).map(([k, [t, col]]) => `<button role="tab" style="--c:${col}" data-faq="${k}" aria-pressed="${!q && k === cle}">${esc(t)}</button>`).join('')}</div>
    ${trouves ? `<h2 class="section">${trouves.length} réponse${trouves.length > 1 ? 's' : ''} pour « ${esc(q)} »</h2>${trouves.map(([t, col, a, b]) => `<details open><summary>${esc(a)} <span class="pastille-profil" style="--c:${col}">${esc(t)}</span></summary><p>${esc(b)}</p></details>`).join('') || '<p class="note">Aucune réponse : essaie un autre mot.</p>'}`
      : edition ? editionAideEtabHTML() : cle === 'etablissement' ? chapitreEtab()
      : `<h2 class="section texte-espace" style="--c:${c}">${esc(titre)}</h2>${questions.map(([a, b], i) => `<details ${i === 0 ? 'open' : ''}><summary>${esc(a)}</summary><p>${esc(b)}</p></details>`).join('')}`}</div>`;
  $('#vue').querySelectorAll('[data-faq]').forEach(b => b.addEventListener('click', () => { S.aideService = b.dataset.faq; S.aideRecherche = ''; S.aideBrouillon = null; vueAide(); }));
  // P76 : la page n'est redessinée qu'une fois la frappe posée (rechercheVive garde le curseur) ; rien si l'aide a été quittée entre-temps
  rechercheVive('#aide-recherche', v => { S.aideRecherche = v; }, () => { if ($('#aide-recherche')) vueAide(); });
  if (edition) brancherEditionAideEtab();
  else if ($('#aide-etab-modifier')) $('#aide-etab-modifier').addEventListener('click', () => { S.aideBrouillon = { contact: a.contact, lien: a.lien, questions: a.questions.map(x => [...x]) }; vueAide(); });
}
