// =====================================================================
// 5 bis. Aide (P109 : sortie du module « Menu »)
// =====================================================================
// Questions fréquentes par service, chapitre « Notre établissement » et page d'aide (vueAide, appelée par rendre, module 04).
// ----- P133 (alpha 0.73.12) : installer OTP, le widget qui copie les dossiers de Démarche Numérique dans le document (d'après docs/INSTALLATION_OTP.md) -----
// Une seule rédaction, reprise par l'étape « Installer OTP » des premiers pas (module 29) et par les questions de l'aide (chapitre « Mise en place »).
// Texte simple, toujours affiché échappé. Le widget ne demande, n'affiche ni ne garde aucune des deux clés : il dit seulement où les saisir, dans OTP.
// Les adresses d'OTP peuvent changer : elles sont données « à vérifier dans la documentation d'OTP ». Ce sont des textes : aucun lien, rien n'est contacté.
const OTP_ADRESSE = 'https://grist-otp-adn-prod.osc-secnum-fr1.scalingo.io/', OTP_RESEAUX = '148.253.96.190/32 et 148.253.97.14/32';
const OTP_PROCEDURE = [
  ['Ajouter OTP au document Grist', [
    'OTP et ce widget vont dans le même document Grist : celui-ci. Pour un nouvel établissement, pars d’un document vide (« Nouveau » › « Créer un document vide ») : renomme la table créée par défaut, puis la page (« Données sources »).',
    '« Nouveau » › « Ajouter une vue à la page » : choisis la vue « Personnalisée » et, comme données source, la table renommée, puis « Ajouter à la page ».',
    `« Choisir un widget personnalisé » › « URL personnalisée » : colle l’adresse d’OTP, à vérifier dans la documentation d’OTP (aujourd’hui ${OTP_ADRESSE}).`,
    'Lis l’avertissement « Attention aux vues personnalisées de source inconnue », coche la case et confirme.',
    'Panneau de droite › « Niveau d’accès » : accepte l’accès complet au document demandé par OTP.',
    'Supprime la vue « table » restée sur la page : OTP occupe toute la page.']],
  [`Créer le jeton d’API de ${SERVICE_INSCRIPTION}`, [
    `Connecte-toi à ${SERVICE_INSCRIPTION} (demarche.numerique.gouv.fr) avec ton compte d’agent : menu du compte › « Voir mon profil ».`,
    '« Jetons d’identification de l’API (token) » › « Créer un nouveau jeton ». Donne-lui un nom clair, par exemple « OTP — lecture ».',
    'Accès : « certaines de mes démarches », avec seulement la démarche de l’établissement. Permissions : « de lire uniquement ».',
    `Filtrage réseau : « Saisie manuelle des réseaux autorisés », avec les adresses de l’hébergement d’OTP, à vérifier dans la documentation d’OTP (aujourd’hui ${OTP_RESEAUX}).`,
    'Durée de vie : limitée, moins d’un an. Note la date d’expiration : après, la synchronisation s’arrête.',
    'Le jeton ne s’affiche qu’une fois : copie-le dans un coffre de mots de passe.']],
  ['Créer la clé d’API de Grist', [
    'Sur grist.numerique.gouv.fr : page « API Grist » de ton compte, puis crée la clé (ou copie-la si elle existe déjà).',
    'Sur une autre instance de Grist : menu du compte › « Account settings » › « Developer », puis crée ou copie la clé.']],
  ['Relier OTP et lancer la première synchronisation', [
    'Dans OTP, première partie (API de la démarche) : colle le jeton et le numéro de la démarche, puis « Tester la connexion ».',
    'Dans la partie Grist d’OTP : colle la clé d’API de Grist.',
    'Lance la première synchronisation : OTP crée la table des dossiers (« Demarche_<numéro>_champs ») et la remplit.']]];
const OTP_CLES = 'Le jeton et la clé se saisissent seulement dans OTP. Ne les écris jamais dans un courriel, dans une table Grist ou dans ce widget : il ne les demande pas et ne les garde pas.';
const etapesOTP = n => OTP_PROCEDURE[n][1].map((e, i) => `${i + 1}. ${e}`).join(' ');
// ----- Aide : questions fréquentes par service, mise en place et recherche (alpha 0.62) -----
// P132 (alpha 0.73.12) : chaque question a un identifiant stable, en troisième place (« mep01 »…) : l'administration s'en sert pour modifier ou
// masquer une question (réglage « aide_questions », plus bas). Ne jamais changer ni réutiliser un identifiant ; une question nouvelle prend le
// numéro suivant de son chapitre, même si elle est rangée ailleurs dans la liste.
const FAQ = {
  miseenplace: ['Mise en place', '#000091', [
    ['Quelles sont les étapes pour installer le widget ?', 'D’abord installer OTP, qui copie les dossiers de la démarche dans le document (questions suivantes). Puis ajouter un widget personnalisé, choisir « URL personnalisée » et saisir l’adresse https://juliancoline.github.io/IBR/, accorder l’accès complet et brancher la source sur la table « Demarche_<numéro>_champs » (Données source). Le widget s’ouvre alors sur les Premiers pas, une étape à la fois : OTP installé, dossiers reçus, tables du widget, établissement, année scolaire, formulaire de la démarche. Le menu apparaît dès que les élèves sont reconnus ; la suite (classes, régimes, tarifs, utilisateurs, règles Grist) est rappelée sur l’accueil.', 'mep01'],
    // P133 (alpha 0.73.12) : installer OTP (même rédaction que l'étape « Installer OTP » des premiers pas, OTP_PROCEDURE)
    ['Comment installer OTP, qui copie les dossiers de ' + SERVICE_INSCRIPTION + ' dans Grist ?', 'OTP est le widget qui synchronise la démarche dans le document ; ce widget-ci ne lit que le résultat, la table « Demarche_<numéro>_champs ». ' + etapesOTP(0) + ' Ensuite : le jeton d’API de ' + SERVICE_INSCRIPTION + ', la clé d’API de Grist, puis la première synchronisation (questions suivantes).', 'mep09'],
    ['Comment créer le jeton d’API de ' + SERVICE_INSCRIPTION + ' pour OTP ?', etapesOTP(1) + ' ' + OTP_CLES, 'mep10'],
    ['Comment créer la clé d’API de Grist pour OTP ?', etapesOTP(2) + ' ' + OTP_CLES, 'mep11'],
    ['Où saisir le jeton et la clé ? Comment lancer la première synchronisation ?', etapesOTP(3) + ' L’étape « Installer OTP » des premiers pas se coche alors d’elle-même. ' + OTP_CLES, 'mep12'],
    ['La synchronisation s’est arrêtée.', 'Le jeton de ' + SERVICE_INSCRIPTION + ' a peut-être expiré : crée un nouveau jeton, avec les mêmes réglages, et colle-le dans OTP. Le jeton et la clé sont personnels à l’agent qui les a créés : prévois qui les renouvelle s’il quitte l’établissement. Administration › Synchronisation montre la date et l’état de la dernière synchronisation.', 'mep13'],
    ['Pourquoi le menu n’apparaît-il pas ?', 'Tant que les élèves ne sont pas reconnus (aucun dossier reçu, ou formulaire de la démarche pas encore relié), le widget n’affiche que les Premiers pas, pour ne pas montrer des pages vides. Termine l’étape en cours : le menu apparaît avec « Ouvrir le widget ». « Administration complète », en bas de l’écran, reste ouvert pour un réglage particulier (restaurer une sauvegarde…).', 'mep02'],
    ['Comment mettre à jour le widget ?', 'Il n’y a rien à copier : une nouvelle version est mise en ligne à la même adresse. Recharge la page du document (F5, ou Ctrl + F5 si l’ancienne version s’affiche encore). Le nom de la mise à jour s’affiche dans la barre. Si elle ajoute une table, le propriétaire clique sur « Compléter l’installation » et ajoute ses règles (onglet Règles Grist).', 'mep03'],
    ['Comment donner accès à une nouvelle personne ?', 'D’abord, vérifier que les règles Grist sont au vert (Administration › Règles Grist) : avant, toute personne invitée lit toutes les données, quel que soit son profil. Ensuite, l’inviter sur le document avec le rôle Éditeur, puis la déclarer dans Administration › Utilisateurs avec son profil. Elle vérifie ce qu’elle voit avec « Mon accès ».', 'mep04'],
    ['Que faire au changement d’année scolaire ?', 'Sauvegarder (Administration › Données et RGPD), régler la nouvelle date de rentrée et la démarche (Année scolaire), vérifier la correspondance avec le formulaire (Administration › Formulaire), mettre à jour calendrier, vacances et tarifs, valider les classes et régimes nouveaux.', 'mep05'],
    ['Notre démarche n’est pas celle de Beauregard : comment brancher le widget ?', 'Administration › Formulaire : le widget lit le texte de chaque question et propose d’office la correspondance (en orange). Vérifie-la groupe par groupe en regardant la « Réponse lue » d’un ou plusieurs dossiers (flèches ◀ ▶), corrige ce qui ne va pas, puis « Enregistrer la correspondance ». Seuls le nom, le prénom, la classe et le numéro de dossier sont indispensables ; le reste est facultatif.', 'mep06'],
    ['Un autre établissement utilise le même formulaire que nous.', 'Administration › Formulaire › « Sauvegarder ou partager la correspondance » › « Exporter » donne un fichier qui ne contient que les réglages (aucune réponse, aucune donnée d’élève) ; l’autre établissement l’ouvre avec « Importer ». Les questions sont retrouvées par leur texte, même si la synchronisation a nommé les colonnes autrement ; il ne reste qu’à vérifier et enregistrer. Le même fichier sert à reprendre la correspondance l’année suivante, quand la démarche change de numéro.', 'mep07'],
    ['Où se trouve la documentation complète ?', 'Dans le cahier des charges du widget (présentation, mise en place, fonctions par service, données, limites), tenu à jour avec l’historique des versions.', 'mep08'],
  ]],
  general: ['Général', COULEURS_ESPACE.accueil, [
    ['Comment me déplacer dans le widget ?', 'L’accueil présente tous les espaces : Élèves, Statistiques, Tableaux de travail, Intendance, Vie scolaire, Secrétariat, Infirmerie et Administration. La barre du haut donne les mêmes espaces, toujours à portée. Un service ouvre son accueil, avec une tuile par sous-espace ; le petit logo en tête de chaque page ramène à l’accueil de son espace, et « ← Retour » revient à la page précédente.', 'gen01'],
    ['Comment suivre une visite guidée ?', 'Chaque espace a sa visite : elle ouvre les pages et éclaire, étape par étape, ce qu’il faut connaître. Elle est proposée la première fois que tu entres dans un espace ; ensuite, Aide › « Visites guidées », ou la carte « Visite guidée » en bas de l’accueil et de chaque service. Flèches du clavier pour avancer ou reculer, Échap pour quitter. « Ne plus me proposer de visites » arrête les propositions ; l’aide permet de les proposer à nouveau.', 'gen02'],
    ['Je ne vois pas un chapitre dont j’ai besoin.', 'Ton profil ne l’ouvre pas. « Mon accès », en bas de l’accueil, montre ce que ton profil permet ; l’administrateur règle les droits dans Administration › Profils et droits. S’il est seulement masqué sur ton accueil, la recherche de l’accueil le trouve, et « Organiser l’accueil » le réaffiche.', 'gen03'],
    ['J’ai fait une erreur : comment revenir en arrière ?', 'Le bouton « ↶ Annuler » de la barre annule la dernière action enregistrée (jusqu’à 20). Une suppression passe par la Corbeille (carte en bas de l’accueil), d’où l’on peut restaurer jusqu’à la purge par l’administration (proposée après 30 jours). Si tu annules un ajout qu’une autre personne a complété depuis, l’annulation est refusée : la ligne garde sa saisie, corrige-la à la main si besoin.', 'gen04'],
    ['Mes filtres reviennent à chaque visite.', 'Les filtres, onglets et tris sont retenus sur ce navigateur. « Effacer mes filtres mémorisés », en bas de l’accueil, les remet à zéro tout de suite. Ton accueil organisé est gardé : pour le défaire, « Organiser l’accueil », puis « Revenir au réglage du profil ».', 'gen05'],
    // P134 (alpha 0.73.12)
    ['Comment changer l’ordre des tuiles, ou en masquer ?', 'En bas de l’accueil ou d’un espace, « Organiser l’accueil » : glisse une tuile, ou utilise ses boutons ↑ ↓, à l’intérieur de son espace ; « Masquer » retire une tuile dont tu ne te sers pas, « Afficher » la remet. « Enregistrer » garde ton choix sur ce navigateur ; « Revenir à l’ordre d’origine » ou « Revenir au réglage du profil » défait. L’administration peut régler l’accueil de tout un profil ; ton choix passe par-dessus. Masquer ne retire aucun droit : la page reste ouverte, et la recherche de l’accueil la trouve toujours (tape le nom de la page).', 'gen12'],
    ['Comment retrouver vite un élève ?', 'Le champ de recherche de l’accueil, sous le logo, cherche par nom, prénom ou numéro de dossier ; Entrée ouvre la fiche du premier élève trouvé.', 'gen06'],
    ['Comment laisser un message à un autre service ?', 'Bouton « ✉ Notes » de la barre, ou carte « Notes entre services » de l’accueil › « Écrire une note » : choisis le service (ou « Tout le monde »), écris le message, ajoute si besoin l’élève concerné, puis « Envoyer » (Ctrl + Entrée). Les personnes de ce service voient un compteur rouge sur « Notes » tant qu’elles n’ont pas ouvert la note.', 'gen07'],
    ['Quelles notes vais-je recevoir ?', 'Celles adressées à « Tout le monde » et aux services de ton profil. Dans le panneau des notes, « Tes services … changer » te permet de t’abonner à d’autres services. Les notes pour l’infirmerie ne sont lues que par les profils qui ont le droit Infirmerie.', 'gen08'],
    ['Comment supprimer une note ?', 'Dans le panneau des notes, « Supprimer » sur la note (son auteur, ou une personne du service à qui elle est adressée) : elle passe dans l’onglet « Corbeille », d’où on peut la restaurer. Son auteur ou l’administration peut l’y effacer définitivement.', 'gen09'],
    ['Que représente le logo en haut à gauche ?', '« ibr », pour Interface Beau Regard. Dans un espace, le logo prend le nom de l’espace et le point du i sa couleur : vieux rose pour les élèves, gris pour les statistiques, beige marron pour les tableaux de travail, ocre pour l’intendance, turquoise pour la vie scolaire, encre violette pour le secrétariat, bordeaux rosé pour l’infirmerie, bleu clair pour l’accueil et l’administration. Un clic sur le logo ramène à l’accueil.', 'gen10'],
    ['Que signifie le nom affiché à droite de la barre ?', 'C’est le nom de la mise à jour installée (alpha 0.xx). L’historique des mises à jour et des tests est tenu dans le document « Versions et tests ».', 'gen11'],
  ]],
  eleves: ['Élèves et tableaux', COULEURS_ESPACE.eleves, [
    ['Comment corriger une information d’un élève ?', 'Fiche de l’élève › « Modifier les données ». Les données ' + SERVICE_INSCRIPTION + ' ne sont jamais écrasées : chaque changement devient une correction, visible et annulable dans « Modifications ».', 'elv01'],
    ['Comment modifier l’adresse d’un responsable ?', 'Fiche › « Modifier les données » : chaque responsable et l’élève ont trois champs d’adresse (numéro et rue, code postal, commune).', 'elv02'],
    ['Un élève change de classe ou de régime.', 'Fiche › « Modifier les données » : nouvelle classe ou nouveau régime avec sa date d’effet. Effectifs mensuels et pensions en tiennent compte à cette date.', 'elv03'],
    ['Un élève démissionne ou n’est jamais venu.', 'Fiche › « Modifier les données » › Statut, avec la date de sortie ; ou « Marquer non venu ».', 'elv04'],
    ['Un élève n’a pas de dossier d’inscription.', 'S’il figure dans FREGATA : Secrétariat › FREGATA, écart « Présence dans ' + SERVICE_INSCRIPTION + ' », bouton « Intégrer l’élève ». Sa fiche porte la mention « Sans dossier ' + SERVICE_INSCRIPTION + ' ».', 'elv05'],
    ['Mon tableau ne concerne que quelques élèves de classes différentes.', 'Dans le tableau, « Modifier colonnes, élèves et partage » › Élèves concernés › « Élèves choisis un par un » : cherche chaque élève par son nom (Entrée ajoute le premier trouvé) ou ajoute toute une classe d’un coup, puis retire ceux qui ne sont pas concernés avec ✕. Si des classes étaient cochées, leurs élèves sont repris. Ensuite, le bouton « Élèves » du tableau ajoute ou retire un élève sans quitter la page ; les valeurs saisies pour un élève retiré sont gardées s’il revient.', 'elv06'],
    ['Comment refaire le même tableau pour une autre classe ou une autre période ?', 'Dans le tableau, « Dupliquer » ouvre un nouveau tableau avec les mêmes élèves, informations et colonnes, sans les valeurs saisies ; son nom est suivi de « (copie) ». Change les classes ou les élèves, puis « Créer le tableau ». Dans l’éditeur, les flèches ↑ et ↓ changent l’ordre des colonnes.', 'elv07'],
    ['Comment ranger les tableaux de travail ?', 'Tableaux de travail : les dossiers s’affichent sous « Créer un tableau ici », au-dessus des tableaux. « Nouveau dossier » crée un dossier dans le dossier ouvert (sous-dossiers possibles) ; on y range un tableau en glissant sa carte sur le dossier, ou par « Modifier colonnes, élèves et partage › Dossier ». Supprimer un dossier fait remonter son contenu d’un niveau.', 'elv08'],
    ['Comment donner une couleur à un dossier ou à un tableau ?', 'Dossier : ouvre-le, puis choisis une pastille de couleur dans sa barre (à côté de « Renommer »). Tableau : « Modifier colonnes, élèves et partage › Rangement et couleur ». La recherche, en haut à droite, retrouve un tableau dans tous les dossiers.', 'elv09'],
    ['Comment choisir qui voit mon tableau de travail ?', 'Dans le tableau, « Modifier colonnes, élèves et partage » › Partage : « Seulement les profils cochés », puis « Voir » ou « Modifier » par profil. Le créateur et l’administration gardent toujours l’accès ; la pastille de couleur indique le profil du créateur.', 'elv10'],
    ['Je ne vois pas les PAP, PAI, PPS ou la situation familiale d’un élève.', 'Ces réponses sont protégées par des droits à part : « Besoins particuliers » (PAI, PAP, PPS, leurs dates, aménagements d’épreuve : administration, direction, secrétariat, CPE et infirmerie) et « Situation familiale et pièces » (situation familiale, autorité parentale, profession des responsables, résidence, émancipation, jugements, aide sociale à l’enfance, pièces d’identité : administration, direction, secrétariat et CPE). Sans ce droit, Grist n’envoie pas la réponse : le widget n’affiche rien, ou « non communiqué », jamais « Non ».', 'elv11'],
    ['Comment ajouter une année ou une ancienne classe aux effectifs d’octobre ?', 'Statistiques › Effectifs d’octobre : « Ajouter l’année » ou « Ajouter la classe » sous le tableau, puis Enregistrer. Le ✕ retire une année ou une ancienne classe.', 'elv12'],
    ['Comment ajouter un total ou une colonne calculée à un tableau de travail ?', 'Dans le tableau, « Modifier colonnes, élèves et partage » › « Totaux et colonnes calculées » : choisis un total par colonne (somme, moyenne, nombre de cases remplies, nombre de « oui »), et au besoin un sous-total par classe. Une colonne calculée fait la somme ou la différence de deux colonnes « Nombre », choisies dans des listes : il n’y a aucune formule à écrire. À l’écran, le total porte sur les lignes affichées (classe et filtre) et le dit ; les exports PDF, Excel et CSV ont les mêmes totaux, calculés sur les lignes exportées. Une information protégée n’a pas de total.', 'elv13'],
  ]],
  intendance: ['Intendance', COULEURS_ESPACE.intendance, [
    ['Où régler les tarifs ?', 'Intendance › Tarifs : calendrier et vacances, tarif annuel et remise de stage par régime, semaines de stage par classe, photocopies, prolongation, modules de facturation facultatifs (popinette, sorties, matériel…). Pense à « Enregistrer les tarifs ».', 'int01'],
    ['Comment ajouter des frais particuliers (popinette, sortie, matériel, adhésion) ?', 'Tarifs › « Modules de facturation » › « Ajouter un module » : nom, type « Frais à payer », montant, trimestres, classes et régimes concernés (aucun coché = tous), éventuellement « nouveaux inscrits seulement » et « une seule fois » (facturé au premier trimestre de présence). Le module apparaît dans la pension des élèves concernés (colonne « Autres frais et aides ») ; son montant se corrige élève par élève dans le détail de la pension. Un module qui n’a plus lieu d’être se supprime : la popinette, par exemple, est un module comme les autres.', 'int02'],
    ['Comment déduire une aide (fonds social, collectivité, association) de la pension ?', 'Tarifs › « Modules de facturation » › « Ajouter un module », type « Aide déduite » : le montant par trimestre coché est retiré de la pension. La bourse garde son propre calcul ; ce module sert aux autres aides.', 'int03'],
    ['Un module ne concerne que quelques élèves de classes différentes.', 'Dans le module, « Concerne » › « Des élèves choisis » : cherche chaque élève par son nom (Entrée ajoute le premier trouvé) ou ajoute toute une classe d’un coup, puis retire au besoin un élève avec ✕. Enregistre les tarifs.', 'int04'],
    ['Un régime ou une classe apparaît « à compléter ».', 'Il vient d’arriver dans la démarche et n’a pas encore de tarif enregistré : saisis ses montants puis enregistre. Les catégories de régimes se règlent dans Administration › Régimes.', 'int05'],
    ['Comment est calculée une pension en cas d’arrivée ou de départ ?', 'Toute semaine de cours commencée est due ; les vacances saisies dans Tarifs sont retirées du décompte (sauf pour une classe dont la case « Vacances scolaires » est décochée dans Administration › Classes).', 'int06'],
    ['Une classe est en apprentissage.', 'Administration › Classes : coche « Apprentissage », puis clique dans le calendrier d’alternance sur les semaines où la classe est en entreprise (ou saisis les périodes au jour près). La pension de ses élèves se calcule sur leurs semaines au lycée (tarif hebdomadaire × semaines), sans remise de stage ; Tarifs l’indique par la mention « apprentissage ».', 'int07'],
    ['Où sont la fiche d’engagement, le mandat et le RIB ?', 'Dans le dossier scolaire de l’élève, rubrique Intendance : leurs gommettes s’affichent dans Pensions, sous le tiers payeur, et dans le détail de l’élève. Un clic ouvre le document ; « Modifier » change son état ou son lien.', 'int08'],
    ['D’où vient le mode de paiement (prélevé ou facturé) ?', 'Dans l’ordre : la saisie faite dans le widget, sinon la question « mode de paiement » de la démarche, sinon FREGATA. Il n’y a plus de tableau annexe à importer.', 'int09'],
    ['Comment figer les montants transmis à l’agence comptable ?', 'Pensions : choisir le lot et le trimestre, puis « Verrouiller ». Les élèves arrivés ensuite forment un lot complémentaire.', 'int10'],
    ['Un trop-perçu ou une bourse à régulariser ?', 'Pensions › onglet Avoirs : l’avoir est plafonné à la facture, le reste devient un reliquat ou un reversement.', 'int11'],
  ]],
  viesco: ['Vie scolaire', COULEURS_ESPACE.viesco, [
    ['Comment imprimer une feuille d’appel ?', 'Cahiers › choisir le cahier (internat, étude, étude du soir, mercredi midi, week-end), puis PDF.', 'vsc01'],
    ['Quelles classes ont les autorisations « présent dès 8h / jusqu’à 17h » ?', 'Les classes encadrées toute la journée, réglables dans Cahiers › Cahier d’étude.', 'vsc02'],
    ['Comment attribuer une chambre ?', 'Plans : choisir le plan d’internat puis placer les élèves internes dans les chambres ; un plan temporaire accueille des invités.', 'vsc03'],
    ['Qui figure à l’étude du soir et à l’internat ?', 'Les élèves dont le régime est rangé dans la catégorie « interne » (ou « interne-externé » pour les cahiers d’internat), selon le référentiel des régimes.', 'vsc04'],
    ['Comment recruter un maître au pair ?', 'Maîtres au pair : décision « Recruter » ; le régime de l’élève passe en maître au pair à la date choisie.', 'vsc05'],
    ['Où voir l’assurance scolaire ou la carte grise d’un élève ?', 'Fiche de l’élève › onglet Vie scolaire › Pièces du dossier scolaire : un clic sur la gommette ouvre le document numérisé. Les pièces de la rubrique Vie scolaire du dossier scolaire s’y affichent.', 'vsc06'],
  ]],
  secretariat: ['Secrétariat', COULEURS_ESPACE.secretariat, [
    ['Comment comparer avec FREGATA ?', 'Secrétariat › FREGATA : importe l’export FREGATA (seul fichier importé par le widget), puis traite chaque écart (corriger, laisser tel quel, ou signaler à corriger dans FREGATA). Chaque import remplace le précédent, sans copie dans la corbeille, et ne s’annule pas par « ↶ Annuler » : en cas d’erreur, réimporte le bon fichier.', 'sec01'],
    ['Un apprenant est dans FREGATA mais pas dans ' + SERVICE_INSCRIPTION + '.', 'Bouton « Intégrer l’élève » sur l’écart : choisis sa classe et son régime ; sa fiche est créée à partir de FREGATA, sans dossier d’inscription.', 'sec02'],
    ['Où retrouver qui a modifié quoi ?', 'Secrétariat › Modifications : le journal de tous les changements, avec l’auteur et la date.', 'sec03'],
    ['Comment produire des certificats de scolarité ?', 'Secrétariat › Publipostage : choisir le courrier, filtrer les élèves, puis PDF (une page par élève) ou courriels.', 'sec04'],
    ['Quelle différence entre « Lettre (PDF) » et « Courriel » ?', 'La lettre est le courrier imprimé : en-tête, adresse du destinataire, signature, une page par destinataire (bouton PDF). Le courriel est le message envoyé par le bouton « Courriels » : objet et texte simple, sans mise en page. Par défaut, le courriel reprend le texte de la lettre ; décoche « Le message reprend le texte de la lettre » pour écrire un message différent (par exemple « vous trouverez ci-joint… »).', 'sec05'],
    ['Pourquoi {Civilité du destinataire} et plus {appel} ?', 'Depuis l’alpha 0.69, les informations s’écrivent en clair entre accolades, avec leur vrai nom. Les anciens noms ({appel}, {eleve_prenom}…) fonctionnent toujours ; ils sont signalés sous le texte avec « Les écrire en clair », qui les remplace d’un clic. Accents et majuscules ne comptent pas.', 'sec06'],
    ['Comment mettre une colonne d’un tableau de travail dans un courrier ?', 'Publipostage › « Insérer une information » › « Tableaux de travail » : chaque colonne de chaque tableau a sa puce, sous le nom du tableau (par exemple {Sortie ski › Acompte versé}). Chaque courrier reçoit la valeur de son élève ; une case cochée donne « oui ». Les modules de facturation sont dans « Intendance ».', 'sec07'],
    ['Comment mettre l’estimation annuelle (ou une autre information) dans un courrier ?', 'Publipostage › Lettre (PDF) › « Insérer une information » : choisis le service (Élève, Famille, Scolarité, Intendance, Vie scolaire, Dossier scolaire et examens, Établissement), ou cherche (« pension », « responsable »…), puis clique sur l’information : elle s’insère à l’endroit du curseur. Au survol, sa valeur pour le destinataire de l’aperçu. Un champ mal écrit est signalé sous le texte, avec « Corriger ».', 'sec08'],
    ['Comment inscrire les élèves aux examens ?', 'Indique d’abord l’examen de chaque classe concernée (Administration › Classes, colonne « Examen »). Puis Secrétariat › Inscription aux examens : la date limite par classe, et pour chaque élève la pièce d’identité et l’attestation JDC du dossier scolaire, la langue vivante, les options, la dispense d’EPS, les aménagements et le scan de la fiche d’inscription signée (un clic sur la pastille). Récapitulatif, PDF et CSV.', 'sec09'],
    ['Comment suivre les aménagements d’épreuve ?', 'Secrétariat › Aménagement d’épreuve : « + Nouvel aménagement », choisis l’élève (l’examen de sa classe est proposé), le dispositif (PAP, PPS, PAI, avis médical), les mesures et le statut. Les élèves avec un dispositif sans aménagement sont signalés « à examiner ». L’infirmerie les voit dans la fiche santé. Réservé aux profils qui ont le droit « Besoins particuliers ».', 'sec10'],
    ['Comment personnaliser les courriers et PDF ?', 'Secrétariat › Modèles de documents : choisis le document dans la liste de gauche, puis règle sa mise en page (orientation, éléments par page, deux colonnes, marges, taille du texte, hauteur des lignes, style des tableaux), son contenu et ses textes. L’aperçu, à droite, se met à jour à chaque réglage ; « Enregistrer le modèle » l’applique à toutes les impressions. Logos, adresse et pied de page : onglet « Réglages communs ».', 'sec11'],
    ['Comment mettre plusieurs graphiques par page dans le PDF des statistiques ?', 'Modèles de documents › Statistiques (page complète) : « Éléments par page » (1, 2, 3, 4 ou à la suite) et « Disposition » (deux colonnes, côte à côte). Dans « Contenu », décoche les graphiques à ne pas imprimer. Enregistre le modèle.', 'sec12'],
    ['Comment fonctionne le dossier scolaire ?', 'Secrétariat › Dossier scolaire : une gommette par pièce et par élève, classe par classe. Le dossier papier est numérisé sur Fichiers ; on ne garde ici que le lien de partage. Un clic sur une gommette ouvre le document. En mode « Compléter le dossier », un clic ouvre la saisie : colle le lien, choisis l’état (reçue, à vérifier, non conforme, manquante, non concerné) ; Entrée enregistre et passe à l’élève suivant.', 'sec13'],
    ['Comment ajouter une pièce au dossier scolaire ?', 'Dossier scolaire › Pièces et rubriques : « Ajouter une pièce » dans une rubrique, son nom, son libellé court, une date de validité si besoin, et les élèves concernés (véhiculés, internes, familles prélevées…, ou certaines classes). Un document propre à un seul élève se range avec le trombone de sa ligne (pièces annexes).', 'sec14'],
    ['Qui voit les pièces du dossier scolaire ?', 'Le droit « Dossier scolaire » (secrétariat) voit tout le dossier. Chaque rubrique est rattachée à un service : l’intendance voit ses pièces dans Pensions, l’infirmerie dans ses listes et fiches santé, la vie scolaire dans la fiche élève. Les règles Grist appliquent la même séparation.', 'sec15'],
    ['Comment relancer les familles pour les pièces manquantes ?', 'Dossier scolaire › « PDF des pièces manquantes » : une liste par classe des pièces à réclamer (et, au choix, des pièces à vérifier ou non conformes). Le filtre « Dossiers incomplets seulement » montre les élèves à relancer.', 'sec16'],
    ['Comment préparer un conseil de discipline ?', 'Conseil de discipline : composition, puis nouveau conseil (élève, motifs), convocations, décision et notification.', 'sec17'],
  ]],
  infirmerie: ['Infirmerie', COULEURS_ESPACE.infirmerie, [
    ['Qui voit les informations de santé ?', 'La page Infirmerie et ses fiches santé : les profils qui ont le droit « Infirmerie » (par défaut le CPE et l’infirmerie). Les réponses de santé du formulaire (antécédents, allergies, traitements) : le droit « Données médicales ». PAI, PAP, PPS et aménagements d’épreuve : le droit « Besoins particuliers » (administration, direction, secrétariat, CPE et infirmerie). Chaque consultation de ces données est tracée.', 'inf01'],
    ['Comment indiquer qu’un élève est dispensé d’EPS ?', 'Fiche santé › Éducation physique et sportive : coche « Dispensé d’EPS », précise totale ou partielle et la période, puis colle le lien du certificat dans la pastille. Le secrétariat le voit dans l’inscription aux examens.', 'inf02'],
    ['Où sont passés les aménagements d’épreuve ?', 'Depuis l’alpha 0.68, ils sont suivis par le secrétariat (Secrétariat › Aménagement d’épreuve) et restent visibles dans la fiche santé. Ceux saisis à l’infirmerie dans une ancienne version du widget se transfèrent d’un clic depuis la page de l’infirmerie.', 'inf03'],
    ['Comment tenir le carnet de bord ?', 'Infirmerie › Carnet de bord : chaque passage est daté et rattaché à l’élève.', 'inf04'],
    ['Comment repérer les autorisations manquantes ?', 'Infirmerie › Listes par classe : « dossiers de santé incomplets ». Les documents (autorisation d’hospitalisation, carnet de vaccination, sécurité sociale…) viennent du dossier scolaire, rubrique Infirmerie : un clic sur une gommette ouvre le document, « Modifier » dans la fiche santé change son lien ou son état.', 'inf05'],
  ]],
  admin: ['Administration', COULEURS_ESPACE.admin, [
    ['Par où commencer dans un nouvel établissement ?', 'À la première ouverture, le widget guide la mise en place pas à pas (OTP, dossiers, tables, établissement, année, formulaire). Ensuite, Administration › Liste de mise en place reprend toutes les étapes, qui se cochent d’elles-mêmes (OTP, classes, régimes, tarifs, utilisateurs, règles…).', 'adm01'],
    ['Une classe ou un régime nouveau arrive dans la démarche.', 'Il est ajouté de lui-même et ne bloque rien. Vérifie-le dans Administration › Classes ou › Régimes, puis enregistre.', 'adm02'],
    ['Une classe a un calendrier différent (apprentissage, cours pendant les vacances).', 'Administration › Classes : la colonne « Apprentissage » ouvre le calendrier d’alternance de la classe (semaines en entreprise) ; décocher « Vacances scolaires » garde ses élèves présents pendant les vacances saisies dans Tarifs. Les pensions suivent la présence au lycée.', 'adm03'],
    ['Une question de la démarche a changé de nom.', 'Le widget la retrouve seul quand seule l’année ou un suffixe a changé. Sinon, Administration › Formulaire signale l’information « à relier » : « choisir la question », tape quelques mots de la question, Entrée, puis « Enregistrer la correspondance ».', 'adm04'],
    ['Une information est répartie sur plusieurs questions du formulaire.', 'Administration › Formulaire, « autre façon… » sous la question : « La première réponse donnée parmi plusieurs questions » pour des questions conditionnelles (une filière par niveau, un régime pour les BTS…), « Plusieurs questions mises bout à bout » (rue, code postal, commune), « Oui si une de ces questions est remplie » (une pièce jointe déposée), « Oui si la réponse contient un mot » (une case dans une question à choix multiples), « Le déposant du dossier », ou « La même valeur pour tous les dossiers ».', 'adm05'],
    ['Les réponses du formulaire ne sont pas écrites comme le widget les attend.', 'Administration › Formulaire › « Réponses » sous l’information : chaque réponse trouvée dans les dossiers, ce que le widget en comprend, et la traduction à choisir (par exemple « déjà inscrit : oui » → Réinscription, « Masculin » → M). Les cases à cocher, oui/non, sexe et liens de parenté (Mère → Mme) sont compris d’office.', 'adm06'],
    ['Une question utile du formulaire n’apparaît nulle part.', 'Administration › Formulaire › « Toutes les informations » › « Questions que le widget n’utilise pas » : « + sur la fiche de l’élève » l’ajoute à la fiche (onglet au choix), aux tableaux de travail et aux courriers ; « + autorisation » en fait une autorisation suivie par la vie scolaire ; « Ignorer » la retire de la liste. Une information de santé n’est montrée qu’aux profils qui lisent les données médicales.', 'adm07'],
    ['À quoi sert chaque information reliée ?', 'Toute information reliée se lit sur la fiche de l’élève et peut devenir une colonne d’un tableau de travail ou un champ de courrier. Les groupes protégés ne s’affichent qu’aux profils qui ont le droit du même nom : la santé et la banque restent sur la fiche (et à l’infirmerie, à l’intendance) ; les besoins particuliers et la situation familiale et pièces peuvent aussi devenir une colonne ou un champ de courrier, vides ou « non communiqué » pour les autres profils. Certaines servent aussi ailleurs : la profession des responsables donne l’origine sociale dans les Statistiques (profils qui ont le droit « Situation familiale et pièces », tout l’établissement, à partir de 10 élèves), le destinataire des factures choisit le tiers payeur tant que l’intendance n’en a pas désigné, le RIB du formulaire s’affiche pour le prélèvement, le pays du responsable s’ajoute à l’adresse des courriers, le médecin traitant et la fiche d’urgence s’affichent à l’infirmerie.', 'adm08'],
    ['Comment retirer ou renommer quelque chose dans Formulaire ?', '✕ au bout d’une ligne : l’information n’est plus lue (« pas dans ce formulaire ») ; une autorisation ou une information ajoutée est supprimée. ✕ sur une question la retire de l’information. « renommer » change le nom d’une autorisation de départ dans tout le widget. « Effacer les traductions » remet les réponses telles quelles. ✕ dans « Colonnes protégées » rend une colonne lisible par tous. « Tout recommencer » efface la correspondance et refait les propositions ; rien n’est enregistré avant « Enregistrer ».', 'adm09'],
    ['Quelles colonnes sont protégées par les règles de Grist ?', 'Celles des quatre groupes protégés : santé, banque, besoins particuliers (PAI, PAP, PPS, aménagement d’épreuve) et situation familiale et pièces (situation familiale, jugements, aide sociale à l’enfance, autorité parentale, profession, pièces d’identité). Ce sont les questions reliées à ces informations, plus celles ajoutées dans Administration › Formulaire › « Colonnes protégées » (médecin, urgence, IBAN du second responsable…) ; une information ajoutée prend le groupe de sa question. L’onglet Règles Grist donne la liste à jour : après un changement, recopie-la dans la règle de colonnes du groupe.', 'adm10'],
    ['Comment vérifier les règles d’accès de Grist ?', 'Administration › Règles Grist : la vérification compare les règles installées aux règles attendues et explique chaque écart.', 'adm11'],
    ['Le widget n’affiche aucun élève.', 'Vérifie que la vue du widget est branchée sur la table « Demarche_<numéro>_champs » (panneau de droite › Données source), puis Administration › Synchronisation. Si cette table n’existe pas ou est vide, OTP n’est pas installé ou n’a pas encore synchronisé : voir le chapitre « Mise en place », question sur l’installation d’OTP.', 'adm12'],
    ['Comment sauvegarder les données ?', 'Administration › Données et RGPD › Sauvegarde : un fichier .json de toutes les tables du widget, restaurable table par table.', 'adm13'],
  ]],
};
// Rubrique de l'aide ouverte depuis une page (« ? » de la barre, module 04) : sur l'accueil, celle du service affiché ; ailleurs, celle du service
// de la page, « Administration », « Élèves et tableaux » pour les trois espaces généraux (espace de la page : registre des pages, module 04),
// sinon « Général »
const RUBRIQUE_ESPACE = { eleves: 'eleves', stats: 'eleves', tableaux: 'eleves', admin: 'admin' };
const rubriqueAide = (page, service) => (page === 'menu' ? service : serviceDePage(page)) || RUBRIQUE_ESPACE[espaceDePage(page)] || 'general';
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
// ----- P132 (alpha 0.73.12) : questions de l'aide écrites, modifiées ou masquées par l'administration, dans n'importe quel chapitre du widget -----
// Réglage de Parametres_generaux, clé « aide_questions » : la règle existante de cette table la réserve à l'administration (toute clé autre que
// « messagerie » et les effectifs) ; lisible par tous ; lu sans lecture de plus avec les autres réglages (chargerAnnee au démarrage,
// chargerHistorique après « ↶ Annuler » ou une restauration) :
//   { modifiees: { identifiant: { q, r, origine } }, masquees: [identifiant…], ajoutees: { chapitre: [[question, réponse]…] } }
// « origine » : empreinte du texte d'origine (FAQ) au moment de la modification. Une question non modifiée suit les corrections des mises à jour ;
// une question modifiée garde le texte de l'établissement, et l'aide signale à l'administration quand le texte d'origine a changé depuis.
// Le chapitre « Notre établissement » (P74, clé « etablissement », champ « aide ») reste à part, inchangé. Tout texte saisi est affiché échappé.
const AIDE_Q_MAX = 300, AIDE_R_MAX = 4000, AIDE_REGLAGE_MAX = 100000;
// Empreinte courte d'un texte (FNV-1a sur 32 bits, en hexadécimal) : sert seulement à voir qu'un texte d'origine a changé
const empreinteTexte = s => { let h = 0x811c9dc5; const t = String(s); for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
// Question fournie avec le widget, par son identifiant : son chapitre et son texte d'origine (FAQ, avant toute adaptation à l'établissement)
function questionFournie(id) {
  for (const [cle, [, , L]] of Object.entries(FAQ)) { const x = L.find(y => y[2] === id); if (x) return { cle, q: x[0], r: x[1] }; }
  return null;
}
const empreinteQuestion = f => empreinteTexte(`${f.q}\n${f.r}`);
const texteAide = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const lireJSONAide = v => { try { return v ? JSON.parse(v) : null; } catch (e) { return null; } };
// Réglage relu (Grist, ou modifié hors du widget) : identifiants connus, chapitres du widget, textes bornés ; le reste est écarté sans erreur.
// null : aucun réglage (l'aide est celle du widget)
function nettoyerAideQuestions(o) {
  if (!estDicoJSON(o)) return null;
  const ids = new Set(Object.values(FAQ).flatMap(([, , L]) => L.map(x => x[2])));
  const modifiees = {}, M = estDicoJSON(o.modifiees) ? o.modifiees : {};
  Object.keys(M).filter(id => ids.has(id) && estDicoJSON(M[id])).forEach(id => { const q = texteAide(M[id].q, AIDE_Q_MAX), r = texteAide(M[id].r, AIDE_R_MAX);
    if (q && r) modifiees[id] = { q, r, origine: typeof M[id].origine === 'string' && /^[0-9a-f]{8}$/.test(M[id].origine) ? M[id].origine : '' }; });
  const masquees = Array.isArray(o.masquees) ? [...new Set(o.masquees.filter(id => typeof id === 'string' && ids.has(id)))] : [];
  const ajoutees = {}, A = estDicoJSON(o.ajoutees) ? o.ajoutees : {};
  Object.keys(FAQ).filter(k => aCle(A, k) && Array.isArray(A[k])).forEach(k => {
    const L = A[k].filter(Array.isArray).map(x => [texteAide(x[0], AIDE_Q_MAX), texteAide(x[1], AIDE_R_MAX)]).filter(([q, r]) => q && r).slice(0, AIDE_ETAB_MAX);
    if (L.length) ajoutees[k] = L; });
  return Object.keys(modifiees).length || masquees.length || Object.keys(ajoutees).length ? { modifiees, masquees, ajoutees } : null;
}
// Lignes de Parametres_generaux déjà lues : aucune lecture de plus
function lireAideQuestions(lignes) {
  const l = (lignes || []).find(r => r.Cle === 'aide_questions') || null;
  S.aideQuestionsLigne = l; S.aideQuestions = nettoyerAideQuestions(lireJSONAide(l && l.Valeur));
}
// Question modifiée dont le texte d'origine a changé depuis sa modification (mise à jour du widget)
const origineChangee = (id, R = S.aideQuestions) => { const m = R && aCle(R.modifiees, id) ? R.modifiees[id] : null, f = m && questionFournie(id); return !!f && m.origine !== empreinteQuestion(f); };
// Chapitres du widget avec le réglage de l'établissement : questions masquées retirées, modifiées remplacées, ajoutées à la fin du chapitre. Chaque
// question : [question, réponse, identifiant (vide pour une question ajoutée), « modifiee » ou « ajoutee » (rien : texte d'origine)]. Sans réglage : F tel quel.
function faqEtablissement(F, R = S.aideQuestions) {
  if (!R) return F;
  const M = new Set(R.masquees), mod = id => (aCle(R.modifiees, id) ? R.modifiees[id] : null);
  return Object.fromEntries(Object.entries(F).map(([k, [t, c, L]]) => [k, [t, c, [
    ...L.filter(x => !M.has(x[2])).map(x => { const m = mod(x[2]); return m ? [m.q, m.r, x[2], 'modifiee'] : x; }),
    ...(aCle(R.ajoutees, k) ? R.ajoutees[k] : []).map(([q, r]) => [q, r, '', 'ajoutee'])]]]));
}
// Questions d'un chapitre (identifiants) masquées, et modifiées dont le texte d'origine a changé : ce que l'administration doit savoir
function etatAideChapitre(cle, R = S.aideQuestions) {
  const ids = ((FAQ[cle] || [])[2] || []).map(x => x[2]);
  return { masquees: R ? ids.filter(id => R.masquees.includes(id)).length : 0, changees: R ? ids.filter(id => !R.masquees.includes(id) && origineChangee(id, R)).length : 0 };
}
// Brouillon de l'édition d'un chapitre (S.aideQBrouillon) : { cle, fournies: [{ id, oq, or, q, r, masquee, touchee, relue }], ajoutees: [[q, r]…] }.
// oq, or : le texte d'origine tel que l'aide l'affiche (adapté à l'établissement, faqAdaptee) ; une question est modifiée si son texte en diffère.
function brouillonAideChapitre(cle) {
  const R = S.aideQuestions, F = faqAdaptee(aideEtab())[cle], M = new Set(R ? R.masquees : []);
  return { cle, fournies: F[2].map(([oq, or, id]) => { const m = R && aCle(R.modifiees, id) ? R.modifiees[id] : null;
    return { id, oq, or, q: m ? m.q : oq, r: m ? m.r : or, masquee: M.has(id), touchee: false, relue: false }; }),
  ajoutees: (R && aCle(R.ajoutees, cle) ? R.ajoutees[cle] : []).map(x => [...x]) };
}
const aideModifiee = f => f.q.trim() !== f.oq.trim() || f.r.trim() !== f.or.trim();
function editionAideChapitreHTML(titre, c) {
  const B = S.aideQBrouillon;
  const carte = (f, i) => { const mod = aideModifiee(f), change = mod && !f.touchee && !f.relue && origineChangee(f.id);
    const etat = f.masquee ? 'Masquée : personne ne la voit dans l’aide.' : mod ? 'Modifiée par l’établissement : elle ne reçoit plus les corrections des mises à jour.' : 'Texte d’origine : il suit les corrections des mises à jour.';
    return `<div class="champ aide-q-carte${f.masquee ? ' masquee' : ''}" style="margin-bottom:12px${f.masquee ? ';opacity:.7' : ''}">
      <p class="note" style="margin:0 0 4px">${etat}${f.relue ? ' Ton texte sera gardé.' : ''}</p>
      ${change ? `<div class="motifs-cas aide-origine-changee" style="margin:0 0 6px"><strong>Le texte d’origine de cette question a changé depuis ta modification</strong> (mise à jour du widget). Texte d’origine actuel : « ${esc(f.oq)} » ${esc(f.or)}
        <div class="actions" style="margin-top:6px;gap:6px"><button type="button" class="bouton second petit" data-aide-relue="${i}">Garder mon texte</button></div></div>` : ''}
      <input type="text" data-aide-fq="${i}" value="${esc(f.q)}" maxlength="${AIDE_Q_MAX}" aria-label="Question ${i + 1}" style="width:100%">
      <textarea data-aide-fr="${i}" rows="3" maxlength="${AIDE_R_MAX}" aria-label="Réponse à la question ${i + 1}" style="width:100%;margin-top:4px;font:inherit">${esc(f.r)}</textarea>
      <div class="actions" style="gap:6px;margin-top:4px"><button type="button" class="bouton second petit" data-aide-masquer="${i}" aria-pressed="${f.masquee}" aria-label="${f.masquee ? 'Afficher' : 'Masquer'} la question ${i + 1}">${f.masquee ? 'Afficher' : 'Masquer'}</button>
        <button type="button" class="bouton second petit" data-aide-origine="${i}" aria-label="Revenir au texte d’origine de la question ${i + 1}"${mod ? '' : ' disabled'}>Revenir au texte d’origine</button></div></div>`; };
  return `<h2 class="section texte-espace" style="--c:${c}">${esc(titre)} : modifier le chapitre</h2>
    <p class="note">Corrige une question fournie avec le widget, masque-la, ou ajoute tes propres questions. Tout le monde lit ce chapitre tel que tu l’enregistres. Une question que tu ne modifies pas reçoit les corrections des mises à jour du widget ; une question modifiée garde ton texte.</p>
    <h2 class="section">Questions fournies avec le widget</h2>
    ${B.fournies.map(carte).join('')}
    <h2 class="section">Questions de l’établissement</h2>
    ${B.ajoutees.map(([q, r], i) => `<div class="champ" style="margin-bottom:10px"><div class="actions" style="gap:6px"><input type="text" data-aide-aq="${i}" value="${esc(q)}" maxlength="${AIDE_Q_MAX}" placeholder="Question" aria-label="Question de l’établissement ${i + 1}" style="flex:1">
      <button type="button" class="retirer" data-aide-aretirer="${i}" title="Retirer cette question" aria-label="Retirer la question de l’établissement ${i + 1}">✕</button></div>
      <textarea data-aide-ar="${i}" rows="3" maxlength="${AIDE_R_MAX}" placeholder="Réponse" aria-label="Réponse à la question de l’établissement ${i + 1}" style="width:100%;margin-top:4px;font:inherit">${esc(r)}</textarea></div>`).join('') || '<p class="note">Aucune question de l’établissement dans ce chapitre.</p>'}
    <div class="actions" style="margin-top:8px">${B.ajoutees.length < AIDE_ETAB_MAX ? '<button type="button" class="bouton second" id="aide-q-ajouter">Ajouter une question</button>' : ''}<span style="flex:1"></span>
      <button type="button" class="bouton second" id="aide-q-annuler">Annuler</button><button type="button" class="bouton" id="aide-q-enregistrer">Enregistrer</button></div>`;
}
function brancherEditionAideChapitre() {
  const B = S.aideQBrouillon, v = $('#vue');
  // après un nouveau dessin, le focus revient sur l'élément équivalent (clavier)
  const redessiner = sel => { vueAide(); const el = $('#vue').querySelector(sel); if (el) el.focus(); };
  const texte = (attr, champ) => v.querySelectorAll(`[data-aide-${attr}]`).forEach(el => el.addEventListener('input', () => {
    const i = Number(el.getAttribute(`data-aide-${attr}`)), f = B.fournies[i]; f[champ] = el.value; f.touchee = true;
    const b = v.querySelector(`[data-aide-origine="${i}"]`); if (b) b.disabled = !aideModifiee(f); }));
  texte('fq', 'q'); texte('fr', 'r');
  v.querySelectorAll('[data-aide-masquer]').forEach(b => b.addEventListener('click', () => { const i = b.dataset.aideMasquer, f = B.fournies[Number(i)]; f.masquee = !f.masquee; redessiner(`[data-aide-masquer="${i}"]`); }));
  v.querySelectorAll('[data-aide-origine]').forEach(b => b.addEventListener('click', () => { const i = b.dataset.aideOrigine, f = B.fournies[Number(i)]; f.q = f.oq; f.r = f.or; f.touchee = true; redessiner(`[data-aide-fq="${i}"]`); }));
  v.querySelectorAll('[data-aide-relue]').forEach(b => b.addEventListener('click', () => { const i = b.dataset.aideRelue; B.fournies[Number(i)].relue = true; redessiner(`[data-aide-fq="${i}"]`); }));
  v.querySelectorAll('[data-aide-aq]').forEach(el => el.addEventListener('input', () => { B.ajoutees[Number(el.dataset.aideAq)][0] = el.value; }));
  v.querySelectorAll('[data-aide-ar]').forEach(el => el.addEventListener('input', () => { B.ajoutees[Number(el.dataset.aideAr)][1] = el.value; }));
  v.querySelectorAll('[data-aide-aretirer]').forEach(b => b.addEventListener('click', () => { B.ajoutees.splice(Number(b.dataset.aideAretirer), 1); redessiner('#aide-q-ajouter'); }));
  if ($('#aide-q-ajouter')) $('#aide-q-ajouter').addEventListener('click', () => { B.ajoutees.push(['', '']); vueAide(); const n = $('#vue').querySelectorAll('[data-aide-aq]'); if (n.length) n[n.length - 1].focus(); });
  $('#aide-q-annuler').addEventListener('click', () => { S.aideQBrouillon = null; erreur(''); vueAide(); });
  $('#aide-q-enregistrer').addEventListener('click', () => enregistrerAideChapitre());
}
async function enregistrerAideChapitre() {
  const B = S.aideQBrouillon; if (!B) return;
  if (!peutReglerAide()) return erreur('L’aide se règle avec le droit Administration.');
  if (B.fournies.some(f => !f.q.trim() || !f.r.trim())) return erreur('Une question fournie a besoin de sa question et de sa réponse : complète-la, ou « Revenir au texte d’origine ».');
  if (B.ajoutees.some(([q, r]) => !!q.trim() !== !!r.trim())) return erreur('Chaque question a besoin de sa réponse (et l’inverse) : complète-la ou retire-la avec ✕.');
  erreur('');
  const titre = FAQ[B.cle] ? FAQ[B.cle][0] : '';
  try {
    // relu juste avant d'écrire : les autres chapitres gardent ce qui est enregistré dans Grist (une autre personne a pu les régler entre-temps)
    const lu = await paramLire('aide_questions'); if (lu.echec) throw new Error('les réglages généraux n’ont pas pu être lus');
    const R = nettoyerAideQuestions(lireJSONAide(lu.valeur)) || { modifiees: {}, masquees: [], ajoutees: {} };
    const ici = new Set(B.fournies.map(f => f.id));
    const modifiees = Object.fromEntries(Object.entries(R.modifiees).filter(([id]) => !ici.has(id)));
    B.fournies.filter(aideModifiee).forEach(f => { const avant = aCle(R.modifiees, f.id) ? R.modifiees[f.id] : null;
      // l'empreinte du texte d'origine n'est renouvelée que pour un texte repris (modifié, ou « Garder mon texte ») : sinon, le signal reste
      const origine = avant && !f.touchee && !f.relue ? avant.origine : empreinteQuestion(questionFournie(f.id));
      modifiees[f.id] = { q: f.q.trim().slice(0, AIDE_Q_MAX), r: f.r.trim().slice(0, AIDE_R_MAX), origine }; });
    const masquees = [...R.masquees.filter(id => !ici.has(id)), ...B.fournies.filter(f => f.masquee).map(f => f.id)];
    const ajoutees = Object.fromEntries(Object.entries(R.ajoutees).filter(([k]) => k !== B.cle));
    const L = B.ajoutees.map(([q, r]) => [q.trim().slice(0, AIDE_Q_MAX), r.trim().slice(0, AIDE_R_MAX)]).filter(([q]) => q); if (L.length) ajoutees[B.cle] = L;
    const valeur = JSON.stringify({ modifiees, masquees, ajoutees });
    if (valeur.length > AIDE_REGLAGE_MAX) return erreur(`Les questions de l’aide dépassent ${AIDE_REGLAGE_MAX.toLocaleString('fr-FR')} caractères : raccourcis des réponses ou retire des questions.`);
    await paramEcrire('aide_questions', valeur, lu.ligne);
    const relu = await paramLire('aide_questions').catch(() => ({ echec: true }));
    if (relu.echec) S.aideQuestions = nettoyerAideQuestions(JSON.parse(valeur)); else lireAideQuestions(relu.lignes);
    S.aideQBrouillon = null; etat(`Chapitre « ${titre} » de l’aide enregistré`);
  } catch (e) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + String(e.message || e).slice(0, 160)); }
  if (S.page === 'aide') vueAide();
}
// Les chapitres de l'aide : ceux du widget, puis « Notre établissement » s'il est rempli (ou pour l'administration, qui peut le remplir)
// Deux réponses de l'aide du widget suivent l'établissement : la documentation (le lien saisi, s'il existe) et la question sur les deux
// autorisations de présence, dont les heures viennent du formulaire (P64). À l'établissement pilote, sans lien saisi, le texte est inchangé.
function faqAdaptee(a) {
  const m = courtPresence('presentMatin'), so = courtPresence('presentSoir'), pilote = m === 'Présent dès 8h' && so === 'Présent jusqu’à 17h';
  if (!a.lien && pilote) return FAQ;
  // P132 : l'identifiant de la question (troisième place) est gardé
  const adapter = ([q, r, ...x]) => (a.lien && q === 'Où se trouve la documentation complète ?' ? [q, `${r} La documentation de ton établissement : ${a.lien} (chapitre « Notre établissement »).`, ...x]
    : !pilote && /^Quelles classes ont les autorisations « présent dès 8h/.test(q) ? [`Quelles classes ont les autorisations « ${minuscule(m)} » et « ${minuscule(so)} » ?`, r, ...x] : [q, r, ...x]);
  return Object.fromEntries(Object.entries(FAQ).map(([k, [t, c, L]]) => [k, [t, c, L.map(adapter)]]));
}
function chapitresAide() {
  const a = aideEtab(), F = faqEtablissement(faqAdaptee(a));   // P132 : questions modifiées, masquées ou ajoutées par l'établissement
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
  // P132 : édition d'un chapitre du widget, pour l'administration seule ; le brouillon d'un autre chapitre est laissé de côté
  const admin = peutReglerAide();
  if (!admin || cle === 'etablissement' || !S.aideQBrouillon || S.aideQBrouillon.cle !== cle) S.aideQBrouillon = null;
  const edition = !q && cle === 'etablissement' && !!S.aideBrouillon, editionQ = !q && !!S.aideQBrouillon;
  const trouves = q ? Object.entries(F).flatMap(([k, [t, c, L]]) => L.filter(([a, b]) => sansAccents(a + ' ' + b).includes(sansAccents(q))).map(x => [t, c, ...x])) : null;
  const [titre, c, questions] = F[cle];
  // P132 : un texte saisi par l'établissement garde ses retours à la ligne ; le texte d'origine s'affiche comme avant
  const reponse = (b, m) => `<p${m ? ' style="white-space:pre-line"' : ''}>${esc(b)}</p>`;
  const E = admin && cle !== 'etablissement' ? etatAideChapitre(cle) : null;
  // sans réglage ni droit Administration, le chapitre s'écrit exactement comme avant P132
  const chapitreWidget = () => `<h2 class="section texte-espace" style="--c:${c}">${esc(titre)}</h2>${E && E.changees ? `<p class="motifs-cas" id="aide-q-signal">${pl(E.changees, 'question modifiée', 'questions modifiées')} par l’établissement : le texte d’origine a changé depuis (mise à jour du widget). « Modifier ce chapitre » pour ${E.changees > 1 ? 'les' : 'la'} relire.</p>` : ''}`
    + `${E && E.masquees ? `<p class="note">${pl(E.masquees, 'question')} de ce chapitre ${E.masquees > 1 ? 'sont masquées' : 'est masquée'} pour tout l’établissement.</p>` : ''}`
    + questions.map(([a, b, id, m], i) => `<details ${i === 0 ? 'open' : ''}><summary>${esc(a)}</summary>${reponse(b, m)}${E && m === 'modifiee' && origineChangee(id) ? '<p class="note aide-origine-changee">Le texte d’origine de cette question a changé depuis sa modification.</p>' : ''}</details>`).join('')
    + (questions.length ? '' : '<p class="note">Aucune question dans ce chapitre.</p>')
    + (E ? '<div class="actions" style="margin-top:10px"><button type="button" class="bouton second" id="aide-q-modifier">Modifier ce chapitre</button></div>' : '');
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
    <div class="faq-services" role="tablist">${Object.entries(F).map(([k, [t, col]]) => { const n = admin && k !== 'etablissement' ? etatAideChapitre(k).changees : 0;
      return `<button role="tab" style="--c:${col}" data-faq="${k}" aria-pressed="${!q && k === cle}">${esc(t)}${n ? ` <span class="compteur-alerte" title="Texte d’origine changé depuis la modification">${n}</span>` : ''}</button>`; }).join('')}</div>
    ${trouves ? `<h2 class="section">${trouves.length} réponse${trouves.length > 1 ? 's' : ''} pour « ${esc(q)} »</h2>${trouves.map(([t, col, a, b, , m]) => `<details open><summary>${esc(a)} <span class="pastille-profil" style="--c:${col}">${esc(t)}</span></summary>${reponse(b, m)}</details>`).join('') || '<p class="note">Aucune réponse : essaie un autre mot.</p>'}`
      : edition ? editionAideEtabHTML() : editionQ ? editionAideChapitreHTML(titre, c) : cle === 'etablissement' ? chapitreEtab() : chapitreWidget()}</div>`;
  $('#vue').querySelectorAll('[data-faq]').forEach(b => b.addEventListener('click', () => { S.aideService = b.dataset.faq; S.aideRecherche = ''; S.aideBrouillon = null; S.aideQBrouillon = null; vueAide(); }));
  // P76 : la page n'est redessinée qu'une fois la frappe posée (rechercheVive garde le curseur) ; rien si l'aide a été quittée entre-temps
  rechercheVive('#aide-recherche', v => { S.aideRecherche = v; }, () => { if ($('#aide-recherche')) vueAide(); });
  if (edition) brancherEditionAideEtab();
  else if (editionQ) brancherEditionAideChapitre();
  else if ($('#aide-q-modifier')) $('#aide-q-modifier').addEventListener('click', () => { S.aideQBrouillon = brouillonAideChapitre(cle); vueAide(); const h = $('#vue [data-aide-fq]'); if (h) h.focus(); });
  else if ($('#aide-etab-modifier')) $('#aide-etab-modifier').addEventListener('click', () => { S.aideBrouillon = { contact: a.contact, lien: a.lien, questions: a.questions.map(x => [...x]) }; vueAide(); });
}
