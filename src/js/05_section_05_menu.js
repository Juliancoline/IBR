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
function vueMenu() { _santesMenu = {}; try { return S.accOrganiser ? dessinerOrganiser() : dessinerMenu(); } finally { _santesMenu = null; } }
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
    ? `<div class="import-zone premiers-pas-cta" style="border-style:solid;background:var(--fond-info, #e8edff);margin-bottom:16px"><span><strong>Mise en place :</strong> paramètre le widget pour ${ETAB.nom ? esc(ETAB.nom) : 'ton établissement'} (OTP, dossiers, classes, tarifs, utilisateurs, règles), étape par étape.</span>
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
  // P130 (alpha 0.73.12) : le bas de l'accueil et de chaque espace reprend la présentation du menu (un titre de section, des cartes) ;
  // seules les cartes utiles au profil sont écrites, dans une grille : rien ne laisse de trou. « ↶ Annuler la dernière action » reste sous les cartes.
  const annuler = '<div class="annuler-pied"><button class="bouton second petit" id="menu-annuler" hidden></button></div>';
  const pied = `<footer class="pied-menu">${cartesOutils(service)}
    <p class="infos-accueil">${nomEtab() ? `${esc(nomEtab())} · ` : ''}${inscrits.length} élèves inscrits sur ${S.eleves.length} dossiers${esc(sync)} · <span class="version-accueil" title="Nom de la mise à jour installée">${esc(VERSION_WIDGET)}</span></p>
    <p class="note connecte">${S.profilsActifs ? `Connecté${S.moi ? ` : ${esc(S.moi)}` : ''} · profil <strong>${esc(S.profil || '–')}</strong>` : 'Profils non activés : tout le monde voit tous les chapitres (voir Administration).'}</p>
    ${annuler}</footer>`;
  // Les trois derniers changements importants saisis (démission, arrivée, classe, régime)
  let derniers = ''; try { if (!service && peutVoir('eleves')) { const ev = garder('_derniers', () => evenementsImportants().filter(v => v.le).slice(0, 3));
    if (ev.length) derniers = `<section class="dernieres" aria-label="Dernières modifications importantes"><div class="dernieres-tete">${monoIBR(22, COULEURS_ESPACE.eleves)}<h2>Dernières modifications</h2>
      ${peutVoir('stats') ? '<a href="#" id="voir-cas">Tous les cas particuliers</a>' : ''}</div>
      <ul>${ev.map(v => `<li><button class="lien-eleve" data-eleve-menu="${idSur(v.e.id)}"><strong>${esc(maj(v.e[COL.nom]))} ${esc(v.e[COL.prenom] || '')}</strong></button>
        <span class="classe-pastille" style="--c:${couleurClasse(v.e[COL.classe] || '')}">${esc(courtClasse(v.e[COL.classe] || ''))}</span>
        <span class="quoi">${esc(v.texte)}</span><span class="quand">le ${esc(dateSaisie(v.le))}${v.auteur ? ` par ${esc(v.auteur)}` : ''}</span></li>`).join('')}</ul></section>`; } } catch (e) { /* facultatif */ }
  if (service) {
    // Accueil d'un espace (alpha 0.66) : logo de l'espace, description, une tuile par sous-espace
    // P134 : dans l'ordre réglé, sans les tuiles masquées (aucun chiffre n'est calculé pour elles) ; toutes masquées : pas de grille (la visite saute son étape)
    const org = tuilesDeSection(service), nM = org.masquees.length;
    const masquees = nM ? `<p class="note tuiles-masquees">${org.affichees.length ? `${nM} tuile${nM > 1 ? 's' : ''} masquée${nM > 1 ? 's' : ''} sur ton accueil.` : 'Toutes les tuiles de cet espace sont masquées sur ton accueil.'}
      ${nM > 1 ? 'Elles restent ouvertes' : 'Elle reste ouverte'}${rechercheAccueil() ? ` : la recherche de l’accueil ${nM > 1 ? 'les' : 'la'} trouve` : ''}. <button type="button" class="lien-bouton" data-org-ouvrir>Organiser cet espace</button></p>` : '';
    $('#vue').innerHTML = `<div class="menu espace-ibr-accueil" style="--c:${service.c}">
      <header class="tete-espace">${lockupIBR(service.id, 78, service.c)}<p class="desc-espace">${esc(service.desc)}</p></header>
      ${org.affichees.length ? `<div class="tuiles">${org.affichees.map(tuile).join('')}</div>` : ''}${masquees}
      <footer class="pied-menu pied-espace">${cartesOutils(service)}${annuler}</footer>
    </div>`;
  } else {
    // Accueil (alpha 0.66) : la page de présentation de l'identité, puis les alertes bloquantes, la recherche, les trois dernières modifications et les rappels
    // P134 : la description d'un service cite ses tuiles dans l'ordre réglé, sans les tuiles masquées
    const infoEspace = s => { const A = s.general ? null : tuilesDeSection(s).affichees;
      const n = s.general ? chiffreDe(s.pages[0]) : A.length ? `${A.length} espace${A.length > 1 ? 's' : ''} : ${A.map(k => T[k][1]).join(', ')}` : 'tuiles masquées sur ton accueil'; return `${s.desc}${n ? ` · ${n}` : ''}`; };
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
  if ($('#lien-aide')) $('#lien-aide').addEventListener('click', ev => { ev.preventDefault(); S.aideRecherche = ''; S.aideService = rubriqueAide('menu', S.service); ouvrir('aide'); });
  $('#vue').querySelectorAll('[data-org-ouvrir]').forEach(b => b.addEventListener('click', ev => { ev.preventDefault(); ouvrirOrganiser(); }));
  if ($('#lien-corbeille')) $('#lien-corbeille').addEventListener('click', ev => { ev.preventDefault(); aller('corbeille'); });
  // P134 (alpha 0.73.13) : les filtres, onglets et tris reviennent à leur valeur de départ tout de suite (oublierFiltres, module 20) ; l'accueil
  // organisé par la personne est gardé. La page est redessinée avec les valeurs de départ (mode de recherche de l'accueil compris).
  if ($('#lien-filtres')) $('#lien-filtres').addEventListener('click', ev => { ev.preventDefault(); const perso = oublierFiltres(); rendre();
    etat(`Filtres, onglets et tris effacés : chaque page reprend ceux de départ.${perso ? ' Ton accueil organisé est gardé.' : ''}`); });
  if ($('#menu-annuler')) $('#menu-annuler').addEventListener('click', annulerDerniere);
  $('#vue').querySelectorAll('[data-voir-synchro]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); S.adminOnglet = 'synchro'; aller('admin'); }));
  brancherRecherche(); brancherCarteNotes();
}

// ----- P130 (alpha 0.73.12) : bas de l'accueil et de chaque espace, présenté comme le menu -----
// Un titre de section et une grille de cartes, présentées comme les tuiles (classe à part : « .tuile » reste réservée aux sous-espaces). Une carte
// n'est écrite que si elle sert au profil (visite ouverte, espace à organiser) : la grille se referme d'elle-même, sans trou, sur petit écran comme
// sur grand. Les identifiants des anciens liens sont gardés (lien-acces, lien-corbeille, lien-filtres, data-visite-lancer).
function cartesOutils(service) {
  const id = service ? service.id : 'accueil', c = service ? service.c : COULEURS_ESPACE.accueil;
  // des liens, comme les anciens liens du pied (Entrée les ouvre au clavier) ; le code qui les branche empêche d'aller à « # »
  const carte = (attrs, titre, texte) => `<a href="#" class="carte-outil" style="--c:${c}" ${attrs}><strong>${esc(titre)}</strong><span>${esc(texte)}</span></a>`;
  const visite = Object.prototype.hasOwnProperty.call(VISITE, id) && visiteOuverte(VISITE[id]);
  const organiser = service ? service.tuiles.length > 0 : sectionsPerso().length > 0 || peutReglerAccueilProfils();
  const L = [
    carte('id="lien-aide"', 'Aide', 'Les réponses aux questions courantes, rangées par service.'),
    visite ? carte(`data-visite-lancer="${esc(id)}"`, 'Visite guidée', service ? 'Découvrir cet espace pas à pas.' : 'Découvrir l’interface pas à pas, en deux minutes.') : '',
    carte('id="lien-acces"', 'Mon accès', 'Vérifier ce que ton profil te permet de voir.'),
    organiser ? carte('id="lien-organiser" data-org-ouvrir', service ? 'Organiser cet espace' : 'Organiser l’accueil', 'Changer l’ordre des tuiles, masquer celles dont tu ne te sers pas.') : '',
    carte('id="lien-corbeille"', 'Corbeille', 'Retrouver et restaurer ce que tu as supprimé.'),
    carte('id="lien-filtres"', 'Effacer mes filtres mémorisés', 'Les filtres, onglets et tris choisis sont retenus sur ce navigateur : reviens à ceux de départ.'),
  ].filter(Boolean);
  return `<section class="outils-accueil" aria-labelledby="outils-titre"><h2 class="menu-section" id="outils-titre">Outils et aide</h2><div class="cartes-outils">${L.join('')}</div></section>`;
}

// ----- P134 (alpha 0.73.12) : organiser l'accueil -----
// Une section par service (SERVICES_DEF, module 04) ; le réglage d'une section est { ordre: [tuiles], masquees: [tuiles] }. Deux niveaux :
//   - le réglage d'un profil, posé par l'administration pour toutes les personnes de ce profil : Parametres_generaux, clé « accueil_profils »
//     ({ profil : { section : réglage } }) ; la règle existante de la table réserve à l'administration toute clé autre que « messagerie » et
//     les effectifs : aucune règle nouvelle ;
//   - la préférence de la personne (S.accueilPerso, { section : réglage }), gardée avec les filtres mémorisés (FILTRES_MEMO, module 20) ;
//     elle l'emporte, section par section, sur le réglage du profil.
// Masquer n'est pas interdire : le réglage ne range et ne masque que les tuiles que le profil voit déjà (servicesVisibles, module 04). Une tuile
// inconnue, d'un autre espace ou non ouverte au profil est ignorée (aucun droit ajouté) ; une tuile absente du réglage (ajoutée par une mise à
// jour) vient à la fin de sa section, affichée. Une tuile masquée n'est pas dessinée, donc son chiffre n'est pas calculé ; sa page reste ouverte,
// et la recherche de l'accueil la trouve (tuilesMasqueesTrouvees). Les réglages relus sont nettoyés (table et navigateur modifiables hors du widget).
const aCle = (o, k) => !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);
const SECTIONS_ACCUEIL = SERVICES_DEF.map(s => s[0]);
const ORGA_MAX_TUILES = 60, ORGA_MAX_PROFILS = 100, ORGA_MAX_TAILLE = 60000;
const nomsDeTuiles = v => (Array.isArray(v) ? [...new Set(v.filter(k => typeof k === 'string' && aCle(TUILES, k)))].slice(0, ORGA_MAX_TUILES) : []);
const reglageSection = r => (estDicoJSON(r) ? { ordre: nomsDeTuiles(r.ordre), masquees: nomsDeTuiles(r.masquees) } : null);
function nettoyerOrganisation(o) {
  if (!estDicoJSON(o)) return null;
  const L = SECTIONS_ACCUEIL.filter(id => aCle(o, id)).map(id => [id, reglageSection(o[id])]).filter(([, r]) => r);
  return L.length ? Object.fromEntries(L) : null;
}
const nomProfilSur = p => typeof p === 'string' && p.length > 0 && p.length <= 80 && !['__proto__', 'constructor', 'prototype'].includes(p);
function nettoyerAccueilProfils(o) {
  if (!estDicoJSON(o)) return null;
  const L = Object.keys(o).filter(nomProfilSur).slice(0, ORGA_MAX_PROFILS).map(p => [p, nettoyerOrganisation(o[p])]).filter(([, r]) => r);
  return L.length ? Object.fromEntries(L) : null;
}
// Lignes de Parametres_generaux déjà lues (chargerAnnee au démarrage, chargerHistorique après « ↶ Annuler » ou une restauration) : aucune lecture de plus
function lireAccueilProfils(lignes) {
  const l = (lignes || []).find(r => r.Cle === 'accueil_profils') || null; let v = null;
  try { v = l && l.Valeur ? JSON.parse(l.Valeur) : null; } catch (e) { v = null; }
  S.accueilProfilsLigne = l; S.accueilProfils = nettoyerAccueilProfils(v);
}
const reglageProfil = (profil, id, R = S.accueilProfils) => (nomProfilSur(profil) && aCle(R, profil) && aCle(R[profil], id) ? R[profil][id] : null);
const profilDuCompte = () => (S.profilsActifs && nomProfilSur(S.profil) ? S.profil : null);
// Réglage en vigueur d'une section : la préférence de la personne, sinon le réglage de son profil, sinon aucun (ordre d'origine)
function reglageEnVigueur(id) {
  const perso = nettoyerOrganisation(S.accueilPerso);
  if (aCle(perso, id)) return { r: perso[id], source: 'perso' };
  const r = reglageProfil(profilDuCompte(), id);
  return r ? { r, source: 'profil' } : { r: null, source: '' };
}
// tuiles : celles que le profil voit, dans l'ordre du registre ; le réglage ne fait que les ranger et en masquer
function organiserTuiles(tuiles, r) {
  if (!r) return { ordre: [...tuiles], affichees: [...tuiles], masquees: [] };
  const rang = k => (r.ordre.includes(k) ? r.ordre.indexOf(k) : r.ordre.length + tuiles.indexOf(k)), M = new Set(r.masquees);
  const ordre = [...tuiles].sort((a, b) => rang(a) - rang(b));
  return { ordre, affichees: ordre.filter(k => !M.has(k)), masquees: ordre.filter(k => M.has(k)) };
}
const tuilesDeSection = s => organiserTuiles(s.tuiles, reglageEnVigueur(s.id).r);
// Ce que la personne voit sans préférence : le réglage de son profil, sinon l'ordre d'origine
const arrangementProfil = sec => organiserTuiles(sec.tuiles, reglageProfil(profilDuCompte(), sec.id));
const peutReglerAccueilProfils = () => !!S.profilsActifs && peutModifier('Administration') && S.profil !== 'compte non déclaré';
const profilsOrganisables = () => [...new Set((S.droitsProfils || []).map(p => p && p.Profil).filter(nomProfilSur))];
// Sections réglables : pour soi, les services que le profil voit ; pour un profil (administration), tous les services et toutes leurs tuiles
const sectionsPerso = () => servicesVisibles().filter(s => s.tuiles.length).map(({ id, titre, c, tuiles }) => ({ id, titre, c, tuiles }));
const sectionsToutes = () => SERVICES_DEF.map(([id, titre, c, , , tuiles]) => ({ id, titre, c, tuiles: [...tuiles] }));
function sectionsOrganiser() { const O = S.accOrganiser, L = O.profil ? sectionsToutes() : sectionsPerso(), U = O.section ? L.filter(s => s.id === O.section) : []; return U.length ? U : L; }

// Mode « Organiser l'accueil » (S.accOrganiser) : { service : espace où il a été ouvert (aller et ouvrir le ferment ailleurs, module 04), section : espace réglé
// (null : tous), profil : null pour son propre accueil, sinon le profil réglé, brouillon : { section : { ordre, masquees } }, touchees, modifie }
let _orgGlisse = null, _orgAverti = false;
function ouvrirOrganiser(section = S.service) {
  S.accOrganiser = { service: S.service, section: section || null, profil: null, brouillon: null, touchees: [], modifie: false };
  preparerBrouillonOrganiser(); aller('menu'); if ($('#vue')) $('#vue').scrollTop = 0;
  const h = $('#vue h1'); if (h) h.focus();
}
function preparerBrouillonOrganiser() {
  const O = S.accOrganiser;
  O.brouillon = Object.fromEntries(sectionsOrganiser().map(sec => { const a = O.profil ? organiserTuiles(sec.tuiles, reglageProfil(O.profil, sec.id)) : tuilesDeSection(sec); return [sec.id, { ordre: a.ordre, masquees: a.masquees }]; }));
  O.touchees = []; O.modifie = false; _orgAverti = false;
}
// Changer de niveau (son accueil, un profil) avec une organisation non enregistrée demande un second choix. Quitter la page, elle, ne la retient
// pas (pas de garde P44 : la navigation reste celle d'avant P134) ; le brouillon est alors laissé de côté, rien n'est enregistré.
function gardeOrganiser() {
  if (!S.accOrganiser || !S.accOrganiser.modifie || _orgAverti) { _orgAverti = false; return true; }
  _orgAverti = true; erreur('L’organisation affichée n’est pas enregistrée : « Enregistrer », ou choisis de nouveau pour la laisser de côté.'); return false;
}
function toucherOrg(id) { const O = S.accOrganiser; if (!O.touchees.includes(id)) O.touchees.push(id); O.modifie = true; _orgAverti = false; }
// Déplace une tuile à l'intérieur de sa section (jamais d'une section à une autre) ; faux si rien n'a bougé
function deplacerTuileOrg(id, k, vers) {
  const B = (S.accOrganiser.brouillon || {})[id]; if (!B) return false;
  const i = B.ordre.indexOf(k); if (i < 0 || vers < 0 || vers >= B.ordre.length || vers === i) return false;
  B.ordre.splice(i, 1); B.ordre.splice(vers, 0, k); toucherOrg(id); return true;
}
function basculerTuileOrg(id, k) {
  const B = (S.accOrganiser.brouillon || {})[id]; if (!B || !B.ordre.includes(k)) return;
  B.masquees = B.masquees.includes(k) ? B.masquees.filter(x => x !== k) : [...B.masquees, k]; toucherOrg(id);
}
const memeArrangement = (B, a) => B.ordre.join('|') === a.ordre.join('|') && [...B.masquees].sort().join('|') === [...a.masquees].sort().join('|');
const reglageDuBrouillon = B => ({ ordre: [...B.ordre], masquees: B.ordre.filter(k => B.masquees.includes(k)) });
// Enregistre les sections modifiées. Pour soi : une section revenue à ce que donne le profil n'a plus de préférence (elle suivra le profil) ;
// pour un profil : une section revenue à l'ordre d'origine n'a plus de réglage (une tuile nouvelle y prendra sa place d'origine)
async function enregistrerOrganiser() {
  const O = S.accOrganiser; if (!O || !O.modifie) return;
  const secs = sectionsOrganiser().filter(sec => O.touchees.includes(sec.id) && O.brouillon[sec.id]);
  if (!O.profil) {
    const P = { ...(nettoyerOrganisation(S.accueilPerso) || {}) };
    secs.forEach(sec => { const B = O.brouillon[sec.id]; if (memeArrangement(B, arrangementProfil(sec))) delete P[sec.id]; else P[sec.id] = reglageDuBrouillon(B); });
    S.accueilPerso = Object.keys(P).length ? P : null; memoriserFiltres();
    return finOrganiser('Ton accueil est enregistré sur ce navigateur.');
  }
  if (!peutReglerAccueilProfils()) return erreur('Seule l’administration peut régler l’accueil d’un profil.');
  const profil = O.profil;
  try {
    // relu juste avant d'écrire : un réglage posé entre-temps pour un autre profil est gardé
    const lu = await paramLire('accueil_profils'); if (lu.echec) throw new Error('les réglages généraux n’ont pas pu être lus');
    let R = null; try { R = nettoyerAccueilProfils(lu.valeur ? JSON.parse(lu.valeur) : null); } catch (e) { R = null; }
    const P = { ...(aCle(R, profil) ? R[profil] : {}) };
    secs.forEach(sec => { const B = O.brouillon[sec.id]; if (memeArrangement(B, organiserTuiles(sec.tuiles, null))) delete P[sec.id]; else P[sec.id] = reglageDuBrouillon(B); });
    const N = Object.fromEntries([...Object.entries(R || {}).filter(([p]) => p !== profil), ...(Object.keys(P).length ? [[profil, P]] : [])]);
    const valeur = JSON.stringify(N); if (valeur.length > ORGA_MAX_TAILLE) return erreur('Ce réglage est trop long pour être enregistré : retire le réglage de profils qui n’existent plus.');
    await paramEcrire('accueil_profils', valeur, lu.ligne);
    const relu = await paramLire('accueil_profils').catch(() => ({ echec: true }));
    if (relu.echec) { S.accueilProfils = nettoyerAccueilProfils(N); } else lireAccueilProfils(relu.lignes);
    finOrganiser(`Accueil du profil « ${profil} » enregistré.`);
  } catch (e) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + String(e.message || e).slice(0, 160)); }
}
function finOrganiser(msg) { etat(msg); if (!S.accOrganiser) return; preparerBrouillonOrganiser(); if (S.page === 'menu') rendre(); }
function dessinerOrganiser() {
  const O = S.accOrganiser, admin = peutReglerAccueilProfils(), profils = admin ? profilsOrganisables() : [];
  if (O.profil && !profils.includes(O.profil)) { O.profil = null; preparerBrouillonOrganiser(); }
  if (!O.brouillon) preparerBrouillonOrganiser();
  const secs = sectionsOrganiser(), perso = !O.profil, persoActuel = nettoyerOrganisation(S.accueilPerso);
  const titreSec = O.section && secs.length === 1 ? secs[0].titre : '';
  const source = sec => { if (!perso) return reglageProfil(O.profil, sec.id) ? 'Réglé pour ce profil.' : 'Ordre d’origine.';
    const v = reglageEnVigueur(sec.id).source; return v === 'perso' ? 'Ta préférence.' : v === 'profil' ? 'Réglage de ton profil.' : 'Ordre d’origine.'; };
  const ligne = (sec, k, i, n, B) => { const m = B.masquees.includes(k), t = TUILES[k][1];
    return `<li class="org-tuile${m ? ' masquee' : ''}" draggable="true" data-org-s="${esc(sec.id)}" data-org-k="${esc(k)}" style="--c:${sec.c}">
      <span class="org-poignee" aria-hidden="true" title="Glisser pour déplacer">⠿</span><span class="org-nom">${monoIBR(18, sec.c)}<strong>${esc(t)}</strong>${m ? '<em>masquée</em>' : ''}</span>
      <span class="org-actions"><button type="button" class="bouton second petit" data-org-haut aria-label="Monter « ${esc(t)} »"${i === 0 ? ' disabled' : ''}>↑</button><button type="button" class="bouton second petit" data-org-bas aria-label="Descendre « ${esc(t)} »"${i === n - 1 ? ' disabled' : ''}>↓</button><button type="button" class="bouton second petit" data-org-masquer aria-pressed="${m}" aria-label="${m ? 'Afficher' : 'Masquer'} « ${esc(t)} »">${m ? 'Afficher' : 'Masquer'}</button></span></li>`; };
  const niveau = admin && profils.length ? `<p class="org-niveau"><label for="org-niveau">Régler</label> <select id="org-niveau"><option value="">mon accueil (sur ce navigateur)</option>${profils.map(p => `<option value="${esc(p)}"${O.profil === p ? ' selected' : ''}>l’accueil du profil « ${esc(p)} »</option>`).join('')}</select></p>`
    : `<p class="note">${S.profilsActifs ? 'Tu règles ton accueil, sur ce navigateur. Seule l’administration peut régler l’accueil de tout un profil.' : 'Tu règles ton accueil, sur ce navigateur.'}</p>`;
  $('#vue').innerHTML = `<div class="menu organiser-accueil">
    <h1 tabindex="-1">${titreSec ? `Organiser l’espace ${esc(titreSec)}` : 'Organiser l’accueil'}</h1>
    <p class="intro">Change l’ordre des tuiles ${titreSec ? 'de cet espace' : 'de chaque espace'} (glisse une tuile, ou boutons ↑ ↓), ou masque celles dont tu ne te sers pas. Masquer ne retire aucun droit : la page reste ouverte${rechercheAccueil() ? ', et la recherche de l’accueil la trouve toujours' : ', et tu peux la réafficher ici'}.</p>
    ${niveau}${perso ? '' : `<p class="note">Ce réglage vaut pour toutes les personnes du profil « ${esc(O.profil)} » ; chacune ne voit que les tuiles ouvertes à son profil, et peut régler son propre accueil par-dessus.</p>`}
    ${secs.length ? secs.map(sec => { const B = O.brouillon[sec.id] || { ordre: [], masquees: [] };
      return `<section class="org-section" aria-labelledby="org-t-${esc(sec.id)}"><h2 class="menu-section" id="org-t-${esc(sec.id)}">${esc(sec.titre)}</h2><p class="note">${source(sec)}</p>
      <ol class="org-liste">${B.ordre.map((k, i) => ligne(sec, k, i, B.ordre.length, B)).join('')}</ol></section>`; }).join('') : '<p class="vide">Aucun espace à organiser pour ton profil.</p>'}
    <div class="org-boutons"><button type="button" class="bouton" id="org-enregistrer"${O.modifie ? '' : ' disabled'}>Enregistrer</button><button type="button" class="bouton second" id="org-origine">Revenir à l’ordre d’origine</button>${perso && (persoActuel || O.modifie) && secs.some(sec => reglageProfil(profilDuCompte(), sec.id)) ? '<button type="button" class="bouton second" id="org-profil">Revenir au réglage du profil</button>' : ''}<button type="button" class="bouton second" id="org-fermer">Fermer</button></div>
  </div>`;
  const v = $('#vue');
  const refaire = (id, k, quoi) => { rendre(); const li = $(`#vue .org-tuile[data-org-s="${id}"][data-org-k="${k}"]`); const b = li && (li.querySelector(`${quoi}:not([disabled])`) || li.querySelector('[data-org-masquer]')); if (b) b.focus(); };
  v.querySelectorAll('.org-tuile').forEach(li => {
    const id = li.dataset.orgS, k = li.dataset.orgK, B = () => O.brouillon[id], t = (TUILES[k] || [])[1];
    const bouger = (d, quoi) => { const i = B().ordre.indexOf(k); if (deplacerTuileOrg(id, k, i + d)) { etat(`« ${t} » en position ${i + d + 1} sur ${B().ordre.length}.`); refaire(id, k, quoi); } };
    li.querySelector('[data-org-haut]').addEventListener('click', () => bouger(-1, '[data-org-haut]'));
    li.querySelector('[data-org-bas]').addEventListener('click', () => bouger(1, '[data-org-bas]'));
    li.querySelector('[data-org-masquer]').addEventListener('click', () => { basculerTuileOrg(id, k); etat(`« ${t} » ${B().masquees.includes(k) ? 'masquée' : 'affichée'} (à enregistrer).`); refaire(id, k, '[data-org-masquer]'); });
    // glisser-déposer : seulement à l'intérieur de la même section
    li.addEventListener('dragstart', ev => { _orgGlisse = { id, k }; li.classList.add('org-glisse'); try { ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', k); } catch (e) { /* navigateur sans dataTransfer */ } });
    li.addEventListener('dragend', () => { _orgGlisse = null; v.querySelectorAll('.org-glisse, .org-cible').forEach(x => x.classList.remove('org-glisse', 'org-cible')); });
    li.addEventListener('dragover', ev => { if (_orgGlisse && _orgGlisse.id === id && _orgGlisse.k !== k) { ev.preventDefault(); li.classList.add('org-cible'); } });
    li.addEventListener('dragleave', () => li.classList.remove('org-cible'));
    li.addEventListener('drop', ev => { const g = _orgGlisse; _orgGlisse = null; if (!g || g.id !== id) return; ev.preventDefault();
      const vers = B().ordre.indexOf(k); if (deplacerTuileOrg(id, g.k, vers)) { etat(`« ${(TUILES[g.k] || [])[1]} » en position ${vers + 1} sur ${B().ordre.length}.`); rendre(); } });
  });
  const sel = $('#org-niveau');
  // un profil choisi : son réglage est relu dans Grist avant de préparer le brouillon (une autre personne a pu le changer depuis le démarrage)
  if (sel) sel.addEventListener('change', async () => { if (!gardeOrganiser()) { sel.value = O.profil || ''; return; } O.profil = sel.value || null; sel.disabled = true;
    if (O.profil) { try { const lu = await paramLire('accueil_profils'); if (!lu.echec) lireAccueilProfils(lu.lignes); } catch (e) { /* le réglage déjà lu sert */ } }
    if (S.accOrganiser !== O) return; preparerBrouillonOrganiser(); if (S.page === 'menu') rendre(); });
  $('#org-enregistrer').addEventListener('click', enregistrerOrganiser);
  $('#org-origine').addEventListener('click', () => { sectionsOrganiser().forEach(sec => { O.brouillon[sec.id] = { ordre: [...sec.tuiles], masquees: [] }; toucherOrg(sec.id); }); etat('Ordre d’origine rétabli (à enregistrer).'); rendre(); });
  if ($('#org-profil')) $('#org-profil').addEventListener('click', () => { sectionsOrganiser().forEach(sec => { const a = arrangementProfil(sec); O.brouillon[sec.id] = { ordre: a.ordre, masquees: a.masquees }; toucherOrg(sec.id); }); etat('Réglage du profil rétabli (à enregistrer).'); rendre(); });
  $('#org-fermer').addEventListener('click', () => { S.accOrganiser = null; rendre(); });
}
// Page ouverte par une tuile (recherche de l'accueil) : comme un clic sur la tuile, onglet compris (infirmerie, examens)
function ouvrirTuile(k) { if (!aCle(TUILES, k)) return; const p = pageTuile(k), o = TUILES[k][4]; if (o) { if (p === 'examens') S.exaOnglet = o; else S.infOnglet = o; } ouvrir(p); }
const descTuile = k => { const d = TUILES[k][2]; try { return typeof d === 'function' ? d() : d; } catch (e) { return ''; } };
// Tuiles masquées sur l'accueil de la personne dont le titre ou la description contient le texte cherché (seulement celles que son profil ouvre)
function tuilesMasqueesTrouvees(q) {
  const n = norm(q).trim(); if (n.length < 2) return '';
  const L = servicesVisibles().flatMap(s => tuilesDeSection(s).masquees.map(k => [s, k])).filter(([, k]) => norm(`${TUILES[k][1]} ${descTuile(k)}`).includes(n));
  if (!L.length) return '';
  return `<div class="tuiles-trouvees"><p class="note">Masquée${L.length > 1 ? 's' : ''} sur ton accueil, toujours ouverte${L.length > 1 ? 's' : ''} :</p><ul class="liste-simple">${L.map(([s, k]) => `<li><button type="button" class="lien-eleve" data-acc-tuile="${esc(k)}"><strong>${esc(TUILES[k][1])}</strong></button> <span class="note">${esc(s.titre)}</span></li>`).join('')}</ul></div>`;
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
// P134 : l'accueil a-t-il sa recherche (droit Élèves, ou recherche des tiers) ? Sinon, les textes sur les tuiles masquées ne la citent pas.
const rechercheAccueil = () => peutVoir('eleves') || rechercheTiersPermise();
function zoneRecherche() {
  const eleves = peutVoir('eleves'), tiers = rechercheTiersPermise();
  if (!eleves && !tiers) return '';
  const mode = S.accMode === 'tiers' && tiers ? 'tiers' : eleves ? 'eleves' : 'tiers';
  return `<div class="recherche-accueil">
    ${eleves && tiers ? `<div class="recherche-modes" role="tablist" aria-label="Que chercher ?"><button role="tab" style="--c:${COULEURS_ESPACE.eleves}" data-acc-mode="eleves" aria-selected="${mode === 'eleves'}">Élèves</button><button role="tab" style="--c:${COULEURS_ESPACE.intendance}" data-acc-mode="tiers" aria-selected="${mode === 'tiers'}">Tiers payeurs et responsables</button></div>` : ''}
    <input type="search" id="acc-q" autocomplete="off" value="${esc(S.accQ || '')}" placeholder="${mode === 'tiers' ? 'Nom d’un parent ou d’un tiers payeur, courriel, téléphone, nom de l’élève…' : 'Rechercher un élève : nom, prénom ou numéro de dossier…'}">
    <div id="acc-res" aria-live="polite">${resultatsRecherche(S.accQ || '', mode)}${tuilesMasqueesTrouvees(S.accQ || '')}</div></div>`;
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
    $('#acc-res').querySelectorAll('[data-acc-tuile]').forEach(b => b.addEventListener('click', () => ouvrirTuile(b.dataset.accTuile)));
  };
  const maj_ = async () => {
    S.accQ = q.value;
    if (mode() === 'tiers' && !chapitrePret('recherche')) { $('#acc-res').innerHTML = '<p class="vide">Chargement des données de l’intendance…</p>'; await chargerChapitre('recherche'); }
    if ($('#acc-res')) { $('#acc-res').innerHTML = resultatsRecherche(q.value, mode()) + tuilesMasqueesTrouvees(q.value); brancherRes(); }
  };
  q.addEventListener('input', maj_);
  q.addEventListener('keydown', ev => { if (ev.key === 'Enter') { const b = $('#acc-res [data-acc-eleve], #acc-res [data-acc-pension], #acc-res [data-acc-tuile]'); if (b) b.click(); } });
  document.querySelectorAll('[data-acc-mode]').forEach(b => b.addEventListener('click', () => { S.accMode = b.dataset.accMode; rendre(); const z = $('#acc-q'); if (z) { z.focus(); maj_(); } }));
  brancherRes();
}
