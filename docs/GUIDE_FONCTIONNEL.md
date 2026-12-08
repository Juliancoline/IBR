# Guide du widget Gestion des élèves (Interface Beau Regard)

Version décrite : alpha 0.73 (publications d’essai 0.73.1 à 0.73.12) · mise à jour du 7 décembre 2026 · à tenir à jour à chaque version

## Table des matières

- [1. Vue d’ensemble](#1-vue-densemble)
  - [Le parcours d’une inscription](#le-parcours-dune-inscription)
  - [Schéma de la chaîne](#schéma-de-la-chaîne)
  - [Qui fait quoi](#qui-fait-quoi)
- [2. Le formulaire sur Démarche Numérique](#2-le-formulaire-sur-démarche-numérique)
  - [Ce que le widget attend du formulaire](#ce-que-le-widget-attend-du-formulaire)
  - [Le formulaire de l’établissement pilote et les autres](#le-formulaire-de-létablissement-pilote-et-les-autres)
  - [Quand le formulaire change](#quand-le-formulaire-change)
  - [Ce qui relève de Démarche Numérique](#ce-qui-relève-de-démarche-numérique)
- [3. La synchronisation vers Grist (OTP)](#3-la-synchronisation-vers-grist-otp)
  - [Les tables que le widget s’attend à trouver](#les-tables-que-le-widget-sattend-à-trouver)
  - [Ce que le widget en fait](#ce-que-le-widget-en-fait)
  - [Le widget n’écrit jamais dans ces tables](#le-widget-nécrit-jamais-dans-ces-tables)
  - [Le fonctionnement d’OTP](#le-fonctionnement-dotp)
  - [Installer OTP et obtenir ses deux clés](#installer-otp-et-obtenir-ses-deux-clés)
- [4. Les pièces sur Fichiers](#4-les-pièces-sur-fichiers)
  - [Le principe](#le-principe)
  - [Où le widget range les liens](#où-le-widget-range-les-liens)
  - [Comment ranger et ouvrir un lien](#comment-ranger-et-ouvrir-un-lien)
  - [Ce que le widget ne fait pas](#ce-que-le-widget-ne-fait-pas)
  - [Détails du service Fichiers](#détails-du-service-fichiers)
- [5. Installer le widget dans Grist](#5-installer-le-widget-dans-grist)
  - [Ce qu’il faut avant de commencer](#ce-quil-faut-avant-de-commencer)
  - [Les étapes](#les-étapes)
  - [Le détail des premiers pas guidés](#le-détail-des-premiers-pas-guidés)
  - [L’écran « Aucun dossier reçu »](#lécran--aucun-dossier-reçu-)
  - [Mettre à jour le widget](#mettre-à-jour-le-widget)
  - [Qui fait quoi à l’installation](#qui-fait-quoi-à-linstallation)
- [6. Profils et droits](#6-profils-et-droits)
  - [Le principe : profil, domaine, niveau](#le-principe--profil-domaine-niveau)
  - [Deux niveaux de protection](#deux-niveaux-de-protection)
  - [Les seize domaines](#les-seize-domaines)
  - [Les profils livrés](#les-profils-livrés)
  - [Cas particuliers](#cas-particuliers)
- [7. Accueil, navigation et outils communs](#7-accueil-navigation-et-outils-communs)
  - [L’accueil](#laccueil)
  - [La barre du haut](#la-barre-du-haut)
  - [L’accueil d’un service et ses tuiles](#laccueil-dun-service-et-ses-tuiles)
  - [La recherche de l’accueil](#la-recherche-de-laccueil)
  - [Les alertes et rappels de l’accueil](#les-alertes-et-rappels-de-laccueil)
  - [Le bas de l’accueil : « Outils et aide »](#le-bas-de-laccueil---outils-et-aide-)
  - [Organiser l’accueil](#organiser-laccueil)
  - [La mise à jour de l’écran après une synchronisation](#la-mise-à-jour-de-lécran-après-une-synchronisation)
  - [La consultation seule et les messages du widget](#la-consultation-seule-et-les-messages-du-widget)
  - [Le bouton « ↶ Annuler »](#le-bouton---annuler-)
  - [La page « Corbeille »](#la-page--corbeille-)
  - [La page « Mon accès »](#la-page--mon-accès-)
  - [Le tri des tableaux et les filtres mémorisés](#le-tri-des-tableaux-et-les-filtres-mémorisés)
  - [Les documents PDF](#les-documents-pdf)
- [8. Élèves](#8-élèves)
  - [Le tableau des effectifs](#le-tableau-des-effectifs)
  - [L’effectif mensuel et l’état à une date passée](#leffectif-mensuel-et-létat-à-une-date-passée)
  - [La liste d’une classe et la saisie des boursiers](#la-liste-dune-classe-et-la-saisie-des-boursiers)
  - [La liste de tous les élèves par classe](#la-liste-de-tous-les-élèves-par-classe)
  - [L’annuaire (« Fiches élèves »)](#lannuaire--fiches-élèves-)
  - [La fiche d’un élève](#la-fiche-dun-élève)
  - [La fiche : l’onglet « Vie scolaire »](#la-fiche--longlet--vie-scolaire-)
  - [La fiche : l’onglet « Dossier scolaire »](#la-fiche--longlet--dossier-scolaire-)
  - [La fiche : « PDF de la fiche »](#la-fiche---pdf-de-la-fiche-)
  - [La fiche : modifier, marquer non venu, réintégrer, retirer](#la-fiche--modifier-marquer-non-venu-réintégrer-retirer)
  - [La fiche : le formulaire « Modifier les données »](#la-fiche--le-formulaire--modifier-les-données-)
- [9. Statistiques](#9-statistiques)
  - [L’onglet « Vue d’ensemble »](#longlet--vue-densemble-)
  - [L’onglet « Effectif pluriannuel »](#longlet--effectif-pluriannuel-)
  - [L’onglet « Effectifs d’octobre »](#longlet--effectifs-doctobre-)
- [10. Tableaux de travail](#10-tableaux-de-travail)
  - [La liste des tableaux et les dossiers](#la-liste-des-tableaux-et-les-dossiers)
  - [Créer ou modifier un tableau](#créer-ou-modifier-un-tableau)
  - [Le choix d’élèves un par un](#le-choix-délèves-un-par-un)
  - [Les informations disponibles dans un tableau de travail](#les-informations-disponibles-dans-un-tableau-de-travail)
  - [Partager un tableau](#partager-un-tableau)
  - [Remplir un tableau](#remplir-un-tableau)
  - [Totaux et colonnes calculées](#totaux-et-colonnes-calculées)
  - [Imprimer et exporter un tableau](#imprimer-et-exporter-un-tableau)
- [11. Secrétariat : FREGATA et journal des modifications](#11-secrétariat--fregata-et-journal-des-modifications)
  - [Synchronisation FREGATA : importer l’export « Apprenants »](#synchronisation-fregata--importer-lexport--apprenants-)
  - [Synchronisation FREGATA : traiter les écarts](#synchronisation-fregata--traiter-les-écarts)
  - [Synchronisation FREGATA : sorties et arrivées](#synchronisation-fregata--sorties-et-arrivées)
  - [Synchronisation FREGATA : intégrer un élève sans dossier](#synchronisation-fregata--intégrer-un-élève-sans-dossier)
  - [Synchronisation FREGATA : la liste des corrections à faire dans FREGATA](#synchronisation-fregata--la-liste-des-corrections-à-faire-dans-fregata)
  - [Modifications : consulter le journal](#modifications--consulter-le-journal)
  - [Modifications : annuler une correction](#modifications--annuler-une-correction)
  - [Modifications : signaler un changement par courriel](#modifications--signaler-un-changement-par-courriel)
  - [Modifications : archiver](#modifications--archiver)
- [12. Secrétariat : dossier scolaire, examens, discipline et courriers](#12-secrétariat--dossier-scolaire-examens-discipline-et-courriers)
  - [Dossier scolaire : dossiers des élèves](#dossier-scolaire--dossiers-des-élèves)
  - [Dossier scolaire : pièces annexes](#dossier-scolaire--pièces-annexes)
  - [Dossier scolaire : pièces et rubriques](#dossier-scolaire--pièces-et-rubriques)
  - [Dossier scolaire : raccourcis dans les autres services](#dossier-scolaire--raccourcis-dans-les-autres-services)
  - [Inscription aux examens](#inscription-aux-examens)
  - [Aménagement d’épreuve](#aménagement-dépreuve)
  - [Conseil de discipline : liste des conseils](#conseil-de-discipline--liste-des-conseils)
  - [Conseil de discipline : préparer une séance et éditer les convocations](#conseil-de-discipline--préparer-une-séance-et-éditer-les-convocations)
  - [Conseil de discipline : décision et notification](#conseil-de-discipline--décision-et-notification)
  - [Conseil de discipline : composition du conseil](#conseil-de-discipline--composition-du-conseil)
  - [Conseil de discipline : paramètres des courriers](#conseil-de-discipline--paramètres-des-courriers)
  - [Modèles de documents : documents](#modèles-de-documents--documents)
  - [Modèles de documents : réglages communs (charte)](#modèles-de-documents--réglages-communs-charte)
  - [Publipostage](#publipostage)
  - [Publipostage : courriels](#publipostage--courriels)
  - [Candidatures des parents aux instances](#candidatures-des-parents-aux-instances)
- [13. Vie scolaire](#13-vie-scolaire)
  - [Récapitulatif des autorisations](#récapitulatif-des-autorisations)
  - [Cahiers de vie scolaire : choisir un cahier](#cahiers-de-vie-scolaire--choisir-un-cahier)
  - [Cahiers d’internat (garçons, filles, pôle BTS)](#cahiers-dinternat-garçons-filles-pôle-bts)
  - [Cahier du mercredi midi](#cahier-du-mercredi-midi)
  - [Étude du soir](#étude-du-soir)
  - [Cahier d’étude](#cahier-détude)
  - [Présences du week-end (étudiants de BTS)](#présences-du-week-end-étudiants-de-bts)
  - [Plans d’internat : la liste des plans](#plans-dinternat--la-liste-des-plans)
  - [Un plan d’internat : placer les élèves](#un-plan-dinternat--placer-les-élèves)
  - [Un plan d’internat : modifier le plan](#un-plan-dinternat--modifier-le-plan)
  - [Plans temporaires (locations, invités)](#plans-temporaires-locations-invités)
  - [Options](#options)
  - [Candidatures maître au pair](#candidatures-maître-au-pair)
- [14. Intendance](#14-intendance)
  - [Tarifs : vue d’ensemble et enregistrement](#tarifs--vue-densemble-et-enregistrement)
  - [Tarifs › onglet « Remises de stage »](#tarifs--onglet--remises-de-stage-)
  - [Tarifs › onglet « Tarifs »](#tarifs--onglet--tarifs-)
  - [Tarifs › « Modules de facturation » (frais facultatifs et aides)](#tarifs---modules-de-facturation--frais-facultatifs-et-aides)
  - [Tarifs › onglet « Bilan par classe »](#tarifs--onglet--bilan-par-classe-)
  - [Pensions › onglet « Facturation »](#pensions--onglet--facturation-)
  - [Pensions › fenêtre « Détail » d’un élève](#pensions--fenêtre--détail--dun-élève)
  - [Pensions › lot « Anomalies à traiter » et dates de changement](#pensions--lot--anomalies-à-traiter--et-dates-de-changement)
  - [Pensions › verrouiller un lot (validation par l’agence comptable)](#pensions--verrouiller-un-lot-validation-par-lagence-comptable)
  - [Pensions › « Estimation annuelle » et bourse annuelle](#pensions---estimation-annuelle--et-bourse-annuelle)
  - [Pensions › « Télécharger ce lot (CSV) » et « Éditer la vue en PDF »](#pensions---télécharger-ce-lot-csv--et--éditer-la-vue-en-pdf-)
  - [Pensions › onglet « Avoirs »](#pensions--onglet--avoirs-)
  - [Pensions › onglet « Statistiques »](#pensions--onglet--statistiques-)
  - [Pensions › « Unifier les données » (documents issus d’une ancienne version)](#pensions---unifier-les-données--documents-issus-dune-ancienne-version)
- [15. Infirmerie](#15-infirmerie)
  - [Santé des élèves](#santé-des-élèves)
  - [Listes par classe](#listes-par-classe)
  - [Statistiques de santé](#statistiques-de-santé)
  - [Carnet de bord](#carnet-de-bord)
  - [Fiche santé d’un élève](#fiche-santé-dun-élève)
- [16. Notes entre services](#16-notes-entre-services)
  - [Écrire, lire et ranger les notes](#écrire-lire-et-ranger-les-notes)
- [17. Administration](#17-administration)
  - [La page « Administration » : vue d’ensemble](#la-page--administration---vue-densemble)
  - [Onglet « Liste de mise en place »](#onglet--liste-de-mise-en-place-)
  - [Onglet « Installation »](#onglet--installation-)
  - [Onglet « Utilisateurs »](#onglet--utilisateurs-)
  - [Onglet « Profils et droits »](#onglet--profils-et-droits-)
  - [Onglet « Règles Grist »](#onglet--règles-grist-)
  - [Onglet « Année scolaire »](#onglet--année-scolaire-)
  - [Onglet « Classes »](#onglet--classes-)
  - [Onglet « Régimes »](#onglet--régimes-)
  - [Onglet « Synchronisation » et alerte de l’accueil](#onglet--synchronisation--et-alerte-de-laccueil)
- [18. Administration › Formulaire](#18-administration--formulaire)
  - [Relier le formulaire en trois étapes](#relier-le-formulaire-en-trois-étapes)
  - [Choisir la question d’une information](#choisir-la-question-dune-information)
  - [Traduire les réponses (« Réponses »)](#traduire-les-réponses--réponses-)
  - [Les autorisations](#les-autorisations)
  - [Questions non utilisées et informations ajoutées](#questions-non-utilisées-et-informations-ajoutées)
  - [« Colonnes protégées »](#-colonnes-protégées-)
  - [« Sauvegarder ou partager la correspondance »](#-sauvegarder-ou-partager-la-correspondance-)
  - [Ce que deviennent les informations reliées](#ce-que-deviennent-les-informations-reliées)
- [19. Données et RGPD](#19-données-et-rgpd)
  - [Ce que le widget enregistre](#ce-que-le-widget-enregistre)
  - [Ce qui sort du document Grist](#ce-qui-sort-du-document-grist)
  - [À fixer par l’établissement](#à-fixer-par-létablissement)
  - [Sauvegarde et restauration](#sauvegarde-et-restauration)
  - [Conservation et purge](#conservation-et-purge)
  - [Le journal des consultations](#le-journal-des-consultations)
- [20. Aide et visites guidées](#20-aide-et-visites-guidées)
  - [L’aide](#laide)
  - [Les visites guidées](#les-visites-guidées)
  - [Ce qui a changé récemment (propositions P1 à P51)](#ce-qui-a-changé-récemment-propositions-p1-à-p51)
  - [Ce qui a changé récemment (propositions P52 à P75)](#ce-qui-a-changé-récemment-propositions-p52-à-p75)
  - [Ce qui a changé récemment (propositions P76 à P94)](#ce-qui-a-changé-récemment-propositions-p76-à-p94)
  - [Ce qui a changé récemment (propositions P120 à P129)](#ce-qui-a-changé-récemment-propositions-p120-à-p129)
  - [Ce qui a changé récemment (propositions P130 à P141)](#ce-qui-a-changé-récemment-propositions-p130-à-p141)
  - [Ce qui a changé récemment (décisions du 8 décembre 2026)](#ce-qui-a-changé-récemment-décisions-du-8-décembre-2026)
- [21. Glossaire](#21-glossaire)
- [22. Points à compléter par l’établissement ou l’auteur](#22-points-à-compléter-par-létablissement-ou-lauteur)

## Comment lire ce guide

Ce guide présente l’outil de bout en bout : le formulaire d’inscription en ligne, la recopie des dossiers dans Grist, puis le widget et ce qu’en fait chaque service. Il s’adresse aux chefs d’établissement, aux agents et au délégué à la protection des données.

- Les chapitres 1 à 6 expliquent la chaîne complète, l’installation et les droits.
- Les chapitres suivants décrivent le widget espace par espace. Chaque fonction suit le même plan : « À quoi ça sert », « Qui y a accès », « Pas à pas », « Où vont les données », « Bon à savoir ».
- Les textes entre guillemets sont recopiés de l’écran. Le widget tutoie ses utilisateurs ; ce guide vous vouvoie.
- À l’écran, le service des inscriptions porte un seul nom : « Démarche Numérique », abrégé « DN » dans la page FREGATA (« seulement dans DN », « Enregistrer dans DN », « Corriger DN avec FREGATA »). Dans les versions précédentes, on lisait aussi « Démarches Simplifiées », « DS » ou « DM » : c’est l’ancien nom du même service. Les lignes déjà écrites dans le journal gardent l’ancien nom.
- Les droits cités « par défaut » sont ceux des profils livrés avec le widget. Votre établissement a pu les changer.
- La rubrique « Où vont les données » cite le nom des tables du document Grist. Ces noms servent à repérer les données, par exemple pour le registre des traitements.
- La mention « À compléter » signale une information que le code du widget ne donne pas : fonctionnement d’un autre outil, organisation de l’établissement. Toutes ces mentions sont reprises dans le dernier chapitre.

# 1. Vue d’ensemble

## Le parcours d’une inscription

1. **La famille remplit le formulaire.** Le formulaire d’inscription est en ligne sur Démarche Numérique. Pour l’établissement pilote, c’est la démarche n°143979. La famille y répond aux questions et peut déposer des pièces jointes.
2. **OTP recopie les dossiers dans Grist.** OTP (« One Trick Pony ») est un autre widget Grist. Il ne fait pas partie de ce widget. Il recopie les dossiers de la démarche dans des tables du document Grist de l’établissement.
3. **Le widget lit ces tables.** Le widget « Gestion des élèves » affiche les dossiers sous forme d’effectifs, de listes et de fiches. Il ne modifie jamais les tables recopiées par OTP. Tout ce que les services saisissent est rangé dans d’autres tables, propres au widget.
4. **Les services travaillent dans le widget.** Secrétariat, vie scolaire, intendance, infirmerie, direction et enseignants ont chacun leurs pages. Chaque personne ne voit que ce que son profil lui ouvre.
5. **Les pièces numérisées restent sur Fichiers.** Le dossier papier est numérisé et rangé sur le service Fichiers. Le widget ne garde qu’un lien vers chaque pièce.
6. **Le widget produit des documents.** Listes, effectifs, courriers, convocations, lots de facturation des pensions, avoirs : le widget fabrique des fichiers PDF, CSV ou Excel, et prépare des courriels.

En parallèle, le secrétariat peut importer la liste des apprenants exportée de FREGATA. Le widget compare alors les deux sources et signale les écarts (chapitre 11).

## Schéma de la chaîne

```text
  Famille
    │  remplit le formulaire d'inscription
    ▼
  Démarche Numérique ── un dossier par élève (démarche n°…)
    │  OTP, autre widget Grist, recopie les dossiers
    ▼
  Document Grist de l'établissement
    ├── tables de la démarche : Demarche_<numéro>_champs, _dossiers,
    │   _demandeurs, _instructeurs, et Sync_metadata
    │   (le widget les lit, il n'y écrit jamais)
    └── tables du widget : corrections, journal, pensions,
        vie scolaire, infirmerie, dossier scolaire…
    │
    ▼
  Widget « Gestion des élèves » (Interface Beau Regard)
    │  secrétariat, vie scolaire, intendance, infirmerie,
    │  direction, enseignants
    ▼
  Documents produits : PDF, CSV, Excel, courriels préparés

  Fichiers (pièces numérisées) ◄── lien de partage privé ── widget
  FREGATA (export « Apprenants ») ── import ──► widget
```

## Qui fait quoi

- **La famille** remplit le formulaire et dépose son dossier.
- **L’administrateur de l’établissement** installe le widget, relie le formulaire, saisit les règles d’accès dans Grist et déclare les utilisateurs (chapitre 5).
- **Les services** consultent les dossiers, les corrigent si besoin, et saisissent ce qui leur est propre (pensions, chambres d’internat, fiches santé, pièces du dossier…).
- À compléter : qui, dans l’établissement, instruit et accepte les dossiers sur Démarche Numérique.
- À compléter : qui lance la synchronisation OTP, et à quel moment.

# 2. Le formulaire sur Démarche Numérique

## Ce que le widget attend du formulaire

Le widget lit les réponses du formulaire. Pour chaque information qu’il utilise (nom, classe, régime, responsables…), il doit savoir quelle question du formulaire la donne. C’est la « correspondance » du formulaire.

**Quatre informations sont essentielles** : le nom de l’élève, son prénom, sa classe d’inscription et le numéro de dossier. Sans elles, le widget ne reconnaît pas les élèves : il reste sur l’écran de mise en place et n’affiche pas son menu.

**Toutes les autres informations sont facultatives.** Si le formulaire ne contient pas une question, le widget s’en passe : la page ou la colonne concernée reste vide ou disparaît. Le widget sait lire les informations suivantes.

| Groupe | Informations que le widget sait lire |
|---|---|
| Élève | nom, prénom, prénoms de l’état civil, civilité, date et lieu de naissance, nationalité, adresse, courriel, téléphone, élève véhiculé, identifiant national (INE), élève émancipé, réside principalement chez |
| Scolarité | classe d’inscription, inscription ou réinscription, régime, établissement d’origine (et s’il est en France), classe fréquentée l’an dernier, diplôme obtenu, langue vivante, options, section européenne, demande de bourse, boursier l’année précédente, adhésion à l’association des élèves, étiquettes du dossier, numéro de dossier |
| Responsables 1, 2 et 3 | lien avec l’élève, civilité, nom, prénom, situation familiale, adresse, courriel, téléphone, téléphone professionnel, profession, pays (hors de France), autorité parentale, candidature aux instances |
| Besoins particuliers et santé | PAP et sa date de début, PAI, PPS et sa date de début, aménagement d’épreuve déjà accordé, antécédents médicaux, allergies, traitement en cours et son détail, carnet de vaccination, document du PPS, médecin traitant (nom, téléphone, adresse), inaptitude à l’EPS, fiche d’urgence |
| Intendance | mode de paiement (prélèvement ou facture), destinataire des factures, RIB ou mandat de prélèvement, titulaire du compte, IBAN, BIC, banque |
| Vie scolaire et autorisations | onze autorisations de départ (présence le matin et le soir, sorties, repas et sortie du mercredi, élève majeur interlocuteur, activités des associations, photos scolaires, droit à l’image, captation de la voix), règlement intérieur accepté, adhésion à l’association sportive |
| Secrétariat | candidature au poste de maître au pair et lettre de motivation, attestation d’assurance |

L’établissement peut aussi **ajouter** ses propres autorisations et ses propres informations : elles s’affichent alors sur la fiche de l’élève, et, sauf celles de santé, dans les tableaux de travail et les courriers.

**Pièces jointes du formulaire.** Pour une question de type pièce jointe (RIB, carnet de vaccination, fiche d’urgence…), le widget indique seulement « Pièce déposée ». Il n’ouvre pas le fichier.

**Données protégées.** Les informations de santé et les coordonnées bancaires sont des colonnes « protégées ». Le widget les signale à l’administrateur pour que les règles d’accès de Grist les réservent aux profils autorisés (chapitre 6).

## Le formulaire de l’établissement pilote et les autres

Le widget connaît d’office les noms de colonnes du formulaire de l’établissement pilote. Un formulaire construit sur le même modèle est reconnu sans réglage.

Un formulaire différent se relie dans **Administration › Formulaire** (chapitre 18) :

1. Le widget lit le texte de chaque question et propose une correspondance.
2. L’administrateur vérifie chaque proposition en regardant la réponse lue dans un ou plusieurs dossiers.
3. Il corrige ce qui ne va pas, puis enregistre.

Une information peut se lire de plusieurs façons : une question, la première réponse remplie parmi plusieurs, plusieurs questions mises bout à bout (rue, code postal, commune), « oui » si une question est remplie, « oui » si la réponse contient un mot, le déposant du dossier, ou la même valeur pour tous. Les réponses peuvent aussi être « traduites » (par exemple « Mère » devient « Mme »).

La correspondance est enregistrée dans la table « Parametres_generaux » du document. Elle ne contient aucune réponse d’élève. Elle peut être exportée dans un fichier et importée dans un autre document : les questions y sont retrouvées par leur texte.

Pendant la première installation, ce même écran est l’avant-dernière étape des « Premiers pas » (chapitre 5).

## Quand le formulaire change

- **Changement d’année.** Si le nom d’une colonne ne change que par l’année qu’il contient (« 2026_2027 » devient « 2027_2028 ») ou par un court suffixe de six caractères (chiffres et lettres de a à f) ajouté en fin de nom, le widget retrouve la question tout seul. À compléter : qui ajoute ce suffixe (Démarche Numérique ou OTP), et dans quels cas.
- **Question modifiée ou supprimée.** Si une question reliée n’est plus trouvée, la ligne affiche « Question introuvable dans ce formulaire » et l’onglet « Formulaire » de l’administration porte un point d’exclamation. Il faut alors choisir la nouvelle question et enregistrer.
- **Information essentielle perdue.** Si le nom, le prénom, la classe ou le numéro de dossier n’est plus relié, le widget ne reconnaît plus les élèves : à l’ouverture suivante, il revient à l’écran de mise en place.
- **Nouvelle démarche.** Si la démarche change de numéro, le nom des tables attendues change aussi (« Demarche_<numéro>_champs »). Le widget lit le numéro dans la table de synchronisation (chapitre 3), sauf si un numéro a été saisi à la main dans Administration › Année scolaire : il faut alors le mettre à jour. La vue du widget doit être branchée sur la table de la nouvelle démarche. L’aide du widget conseille de reprendre la correspondance de l’année précédente par l’export et l’import.
- **À chaque rentrée**, l’aide du widget et l’onglet « Année scolaire » rappellent de vérifier la correspondance du formulaire.

## Ce qui relève de Démarche Numérique

- À compléter : la création et la modification du formulaire sur Démarche Numérique, et qui en a la charge dans l’établissement.
- À compléter : l’instruction des dossiers (états « en construction », « en instruction », « accepté »…) et ce que voit la famille après le dépôt.
- À compléter : la manière dont la famille corrige un dossier déjà déposé.
- À compléter : l’adresse actuelle du site de Démarche Numérique (le widget ouvre encore les dossiers à l’adresse « demarches-simplifiees.fr »).

# 3. La synchronisation vers Grist (OTP)

## Les tables que le widget s’attend à trouver

OTP range chaque démarche dans des tables dont le nom porte le numéro de la démarche. Le widget lit ce numéro dans « Sync_metadata ». Il peut aussi être forcé dans Administration › Année scolaire.

| Table | Ce que le widget y lit | Quand |
|---|---|---|
| « Demarche_<numéro>_champs » | Une ligne par dossier, une colonne par question du formulaire. C’est la source du widget : tous les élèves, toutes leurs réponses. Le widget lit aussi le libellé de chaque colonne, qu’il présente comme le texte de la question dans l’écran « Formulaire ». | En permanence. La vue du widget doit être branchée sur cette table, avec l’accès complet au document. |
| « Demarche_<numéro>_dossiers » | Pour chaque dossier : le numéro, l’état, la date de dépôt et les dates de dernière modification. | Seulement dans Administration › Synchronisation, pour repérer les dossiers dont les réponses ne sont pas arrivées et ceux modifiés depuis la dernière synchronisation. Depuis l’alpha 0.73.3, les règles proposées la réservent au domaine « Administration » : elle liste aussi les dossiers non retenus. |
| « Demarche_<numéro>_demandeurs » | La civilité, le nom, le prénom et le courriel de la personne qui a déposé le dossier. | À l’ouverture de l’onglet « Formulaire » de l’administration, pour proposer cette source ; au démarrage, si une information est reliée au « déposant du dossier ». |
| « Demarche_<numéro>_instructeurs » | Rien. | Le widget ne lit pas cette table. Les règles d’accès qu’il propose la réservent, depuis l’alpha 0.73.3, au domaine « Administration ». |
| « Sync_metadata » | Le numéro de la démarche, la date, le statut et la durée de la dernière synchronisation, les états de dossier retenus et la période de dépôt retenue, et l’indication « synchronisation complète forcée » (colonnes `demarche_number`, `last_sync_at`, `last_sync_status`, `last_sync_duration`, `filters_hash`, `force_full_sync` ; une seule ligne est lue). | Au démarrage du widget. |

## Ce que le widget en fait

- **La date de la dernière synchronisation** s’affiche en bas de l’accueil.
- **Une alerte** s’affiche sur l’accueil si la dernière synchronisation a échoué, ou si elle date de plus de sept jours. Ce délai se règle dans Administration › Année scolaire.
- **Administration › Synchronisation** montre l’état de la dernière synchronisation, les dossiers retenus dont les réponses ne sont pas arrivées, et les dossiers modifiés depuis. Les dossiers dans un autre état sont comptés à part : l’écran indique qu’« ils seront synchronisés une fois acceptés ». Si la synchronisation ne dit pas quels états elle retient, le widget écrit « statuts inconnus » et compare tous les dossiers de la liste : certains peuvent être écartés exprès (en construction, refusés…).
- **L’écran se met à jour** quand de nouveaux dossiers arrivent dans la table, sans bouton à cliquer.
- **Le numéro de la démarche.** Le widget le lit dans le réglage d’Administration › Année scolaire, sinon dans « Sync_metadata », sinon dans le nom de la table source (« Demarche_<numéro>_champs »). Tant qu’il est inconnu, l’écran écrit « Demarche_<numéro>_champs » et le widget propose de le saisir : à l’étape « L’année scolaire » des premiers pas, ou dans Administration › Année scolaire. Depuis l’alpha 0.73.8, plus aucun numéro d’établissement n’est écrit dans le widget.

## Le widget n’écrit jamais dans ces tables

Le code du widget ne contient aucune écriture vers les tables de la démarche ni vers « Sync_metadata ». Toutes ses écritures visent ses propres tables :

- une correction de fiche est rangée dans la table « Corrections_DM » et tracée dans « Journal_modifications » ;
- un élève présent dans FREGATA sans dossier est rangé dans « Eleves_hors_demarche » ;
- les autres saisies vont dans les tables de chaque service (chapitre 19).

Les corrections sont donc rangées à part des réponses recopiées : une synchronisation qui ne réécrit que les tables de la démarche et « Sync_metadata » ne les touche pas. À compléter : confirmer qu’OTP n’écrit dans aucune autre table du document. Les règles d’accès proposées par le widget vont dans le même sens : lecture des tables de la démarche pour les profils qui ont le domaine « Élèves » (« _dossiers » et « _instructeurs » : domaine « Administration » seulement), écriture réservée au propriétaire du document. Dans « Demarche_<numéro>_champs », quatre groupes de colonnes sont en plus réservés à leur propre domaine : santé, banque, besoins particuliers, situation familiale et pièces (chapitre 6). La note de l’onglet « Règles Grist » précise : « Seule la synchronisation Démarche Numérique (compte propriétaire) écrit dans ces tables. »

## Le fonctionnement d’OTP

- À compléter : qui lance la synchronisation, à quelle fréquence, et si elle peut être automatique.
- À compléter : la manière dont OTP nomme les colonnes à partir des questions du formulaire.
- À compléter : ce qu’OTP recopie d’une pièce jointe (nom du fichier, lien…).
- À compléter : la description complète des tables « Sync_metadata », « _dossiers », « _demandeurs » et « _instructeurs ». Pour « Sync_metadata », le widget lit seulement les six colonnes citées plus haut : un statut « success » vaut réussite, tout autre texte un échec ; dans « filters_hash », il lit la liste des états retenus (« statuts ») et la date de début de dépôt. Restent à décrire d’après la documentation d’OTP : les autres colonnes, les valeurs possibles du statut et le sens exact de « filters_hash ».
- À compléter : la personne à prévenir quand une synchronisation échoue. L’onglet Synchronisation conseille de transmettre le message d’erreur « aux personnes qui maintiennent l’outil de synchronisation ».

## Installer OTP et obtenir ses deux clés

**À quoi ça sert**

OTP est le widget qui copie les dossiers de Démarche Numérique dans le document Grist. Le widget « Gestion des élèves » ne lit que le résultat : la table « Demarche_<numéro>_champs ». OTP s’installe donc en premier. Il demande deux clés : un jeton d’API de Démarche Numérique et une clé d’API de Grist. Cette procédure reprend `docs/INSTALLATION_OTP.md` ; depuis l’alpha 0.73.12, elle est aussi la première étape des premiers pas (« Installer OTP », chapitre 5) et figure dans l’aide (chapitre « Mise en place »).

**Les deux clés se saisissent dans OTP seulement.** Le widget « Gestion des élèves » ne les demande pas, ne les affiche pas et ne les garde pas : il n’a aucun champ pour elles. Ne les écrivez jamais dans un courriel, dans une table Grist ou dans ce widget.

**Les adresses sont à vérifier.** L’adresse d’OTP et les adresses réseau à autoriser ci-dessous sont celles des procédures reçues le 4 décembre 2026. Elles peuvent changer : vérifiez-les dans la documentation d’OTP avant de les recopier.

**Qui y a accès**

Le propriétaire du document Grist (accès complet au document à accorder à OTP) ; pour le jeton, un agent qui instruit la démarche sur Démarche Numérique.

**Pas à pas : installer OTP dans Grist**

1. OTP et ce widget vont dans le même document Grist. Pour un nouvel établissement, partez d’un document vide (« Nouveau » › « Créer un document vide »). Renommez la table créée par défaut, puis la page (« Données sources »).
2. « Nouveau » › « Ajouter une vue à la page » : choisissez la vue « Personnalisée » et, comme données source, la table renommée, puis « Ajouter à la page ».
3. « Choisir un widget personnalisé » › « URL personnalisée » : collez l’adresse d’OTP, à vérifier dans la documentation d’OTP (aujourd’hui `https://grist-otp-adn-prod.osc-secnum-fr1.scalingo.io/`).
4. Lisez l’avertissement « Attention aux vues personnalisées de source inconnue », cochez la case et confirmez.
5. Panneau de droite › « Niveau d’accès » : acceptez l’accès complet au document demandé par OTP.
6. Supprimez la vue « table » restée sur la page : OTP occupe toute la page.

**Pas à pas : créer le jeton d’API de Démarche Numérique**

1. Connectez-vous à demarche.numerique.gouv.fr avec votre compte d’agent : menu du compte › « Voir mon profil ».
2. « Jetons d’identification de l’API (token) » › « Créer un nouveau jeton ». Donnez-lui un nom clair, par exemple « OTP — lecture ».
3. Accès : « certaines de mes démarches », avec seulement la démarche de l’établissement (pas « toutes mes démarches »). Permissions : « de lire uniquement ».
4. Filtrage réseau : « Saisie manuelle des réseaux autorisés », avec les adresses de l’hébergement d’OTP, à vérifier dans la documentation d’OTP (aujourd’hui `148.253.96.190/32` et `148.253.97.14/32`).
5. Durée de vie : limitée, moins d’un an (« Infini » est déconseillé). Notez la date d’expiration : après, la synchronisation s’arrête.
6. Le jeton ne s’affiche qu’une fois : copiez-le dans un coffre de mots de passe.

**Pas à pas : créer la clé d’API de Grist**

- Sur grist.numerique.gouv.fr : page « API Grist » de votre compte, puis créez la clé (ou copiez-la si elle existe déjà).
- Sur une autre instance de Grist : menu du compte › « Account settings » › « Developer », puis créez ou copiez la clé.

**Pas à pas : relier OTP et lancer la première synchronisation**

1. Dans OTP, première partie (API de la démarche) : collez le jeton et le numéro de la démarche, puis « Tester la connexion ».
2. Dans la partie Grist d’OTP : collez la clé d’API de Grist.
3. Lancez la première synchronisation : OTP crée la table des dossiers (« Demarche_<numéro>_champs ») et la remplit.
4. Ajoutez ensuite le widget « Gestion des élèves » (chapitre 5) : l’étape « Installer OTP » de ses premiers pas se coche d’elle-même dès que la table contient des dossiers.

**Où vont les données**

Les dossiers vont dans les tables « Demarche_<numéro>_… » et l’état de la synchronisation dans « Sync_metadata » (voir plus haut). Le jeton et la clé restent dans OTP.

**Bon à savoir**

- Le jeton donne accès aux dossiers des élèves : lecture seule, une seule démarche, réseaux d’OTP seulement, durée limitée.
- Les deux clés sont personnelles à l’agent qui les a créées : prévoyez qui les renouvelle s’il quitte l’établissement.
- Quand la synchronisation s’arrête, le jeton a peut-être expiré : créez-en un nouveau, avec les mêmes réglages, et collez-le dans OTP. Administration › Synchronisation montre la date et l’état de la dernière synchronisation.
- Dans OTP, la première partie porte encore l’ancien nom du service (« API Démarches Simplifiées »).

# 4. Les pièces sur Fichiers

## Le principe

Le dossier d’inscription papier est numérisé. Chaque pièce est rangée sur le service Fichiers. Fichiers donne, pour chaque document, un lien de partage privé : seules les personnes qui ont accès au dossier sur Fichiers peuvent l’ouvrir.

Le widget ne stocke aucun fichier. Il garde seulement, pour chaque pièce, le lien de partage et quelques indications de suivi.

## Où le widget range les liens

| Endroit | Ce qui est rangé | Table |
|---|---|---|
| Secrétariat › Dossier scolaire | Pour chaque élève et chaque pièce de la liste : l’état (« À traiter », « Reçue », « À vérifier », « Non conforme », « Manquante », « Non concerné »), le lien de partage, la date de validité et une note. Aussi les pièces annexes (jugement, notification MDPH, PAP…). | « Dossier_scolaire » |
| Secrétariat › Inscription aux examens | Le scan de la fiche d’inscription signée, et le certificat de dispense d’EPS. Ils se saisissent dans la même fenêtre que les pièces du dossier scolaire. | « Dossier_scolaire » |
| Intendance › Pensions, détail d’un élève | Le « Document joint au commentaire » de l’intendance (noté « Lien annexe » dans le journal des modifications), affiché « Annexe ↗ ». | « Intendance_eleves » |

La liste des pièces est rangée par rubriques. Chaque rubrique est rattachée à un service : secrétariat, intendance, infirmerie ou vie scolaire. Les pièces d’un service s’affichent aussi en raccourci dans ce service (pensions, infirmerie, onglet « Vie scolaire » de la fiche élève). Les règles d’accès proposées par le widget lisent ce rattachement : chaque service ne voit que ses pièces, le domaine « Dossier scolaire » voit tout.

Les liens saisis avant la version alpha 0.63 dans l’intendance (engagement, mandat, RIB) et dans la fiche santé (hospitalisation, vaccins, sécurité sociale) sont encore lus et repris dans le dossier scolaire.

## Comment ranger et ouvrir un lien

1. Sur Fichiers, copiez le lien de partage du document.
2. Dans Secrétariat › Dossier scolaire, cliquez sur « Compléter le dossier », puis sur la pastille de la pièce.
3. Collez le lien dans « Lien de partage du document (Fichiers) ». Le bouton « Ouvrir ↗ » permet de le vérifier. Cliquez sur « Enregistrer ».
4. Pour consulter une pièce, laissez « Ouvrir les documents » choisi et cliquez sur sa pastille : le document s’ouvre dans un nouvel onglet, sur Fichiers.

Le détail de ces écrans est au chapitre 12.

## Ce que le widget ne fait pas

- Il ne dépose aucun fichier sur Fichiers et n’en télécharge aucun.
- Il ne donne aucun droit sur Fichiers : un lien ne s’ouvre que si la personne a accès au dossier sur Fichiers.
- Il refuse un texte qui n’est pas une adresse web (« Le lien doit commencer par https:// »).
- Retirer une pièce annexe du widget retire seulement le lien : « le fichier reste sur Fichiers ». La pièce retirée reste dans la corbeille du widget.

## Détails du service Fichiers

- À compléter : le nom exact du service Fichiers, son hébergeur et son lieu d’hébergement.
- À compléter : l’organisation des dossiers sur Fichiers (un dossier par élève, par classe, par année…).
- À compléter : qui donne les droits sur ces dossiers, et à qui.
- À compléter : la durée de conservation des pièces numérisées et leur suppression.

# 5. Installer le widget dans Grist

## Ce qu’il faut avant de commencer

- Être **propriétaire** du document Grist : la création des tables et la saisie des règles d’accès lui sont réservées.
- Avoir la table des dossiers remplie par la synchronisation : « Demarche_<numéro>_champs ». Pour un nouvel établissement, installez d’abord OTP (chapitre 3, « Installer OTP et obtenir ses deux clés ») ; les premiers pas du widget reprennent cette procédure.
- Connaître le nom et l’adresse de l’établissement.
- Connaître l’adresse du widget : **https://juliancoline.github.io/IBR/**. Il n’y a aucun fichier à copier.

## Les étapes

1. **Ajouter le widget.** Dans une page du document Grist, ajoutez un widget personnalisé. Dans son panneau de droite, choisissez l’URL personnalisée et saisissez l’adresse https://juliancoline.github.io/IBR/. Le widget se charge : la barre du haut affiche le numéro de la publication (par exemple « alpha 0.73.3 »).
2. **Brancher le widget sur les dossiers.** Dans le panneau de droite du widget, choisissez comme données source la table « Demarche_<numéro>_champs ». Réglez le niveau d’accès sur « Accès complet au document ».
3. **Suivre les premiers pas.** Le widget s’ouvre sur un écran de mise en place, une étape à la fois : OTP installé, dossiers reçus, création des tables, établissement, année scolaire, formulaire. Comptez une dizaine de minutes. Le détail est plus bas.
4. **Terminer les réglages.** Le menu apparaît. Un rappel « Mise en place » reste sur l’accueil. Administration › Liste de mise en place reprend toutes les étapes, à commencer par « Installer OTP » (déjà cochée si les dossiers sont arrivés), et liste celles qui restent : classes, régimes, calendrier et tarifs, utilisateurs, règles Grist, et une étape facultative (documents). Les réglages propres aux services (conseil de discipline, plans d’internat, messagerie) sont proposés en liens sous la liste. Voir le chapitre 17.
5. **Déclarer les utilisateurs.** Invitez chaque personne sur le document Grist avec le rôle Éditeur. Puis déclarez-la dans Administration › Utilisateurs, avec l’adresse exacte de son compte Grist et son profil.
6. **Saisir les règles d’accès.** Administration › Règles Grist donne, bloc par bloc, les règles à recopier dans les permissions avancées de Grist. Le propriétaire les saisit une seule fois. Tant qu’elles ne sont pas en place, seul le widget masque les pages : les données ne sont pas protégées dans Grist, et un bandeau rouge le rappelle sur l’accueil. Le cadre « Vérification automatique des règles installées » de cet onglet doit finir au vert.
7. **Vérifier.** Dans Grist, « Voir en tant que » (permissions avancées) montre le document avec les droits d’une personne. Chaque personne peut aussi ouvrir « Mon accès », en bas de l’accueil, pour contrôler ce que son profil lui permet de voir.

Le widget ne s’installe que par cette adresse. L’ancienne installation par copie de deux fichiers dans le « Custom Widget Builder » de Grist n’est plus proposée ni mise à jour. Le site juliancoline.github.io doit rester joignable depuis les postes : le widget y prend son code, ses outils (PDF, aperçu, Excel) et ses polices. Saisissez l’adresse exactement ainsi (https://juliancoline.github.io/IBR/, ou …/IBR/index.html) : l’adresse …/IBR/dist/index.html sert aux essais sur un poste et ne doit pas être donnée à Grist.

## Le détail des premiers pas guidés

**À quoi ça sert**

Tant que le widget ne reconnaît pas les élèves, il n’affiche pas le menu : il montre un écran « Premiers pas », une étape à la fois. En huit étapes, le widget vérifie qu’OTP est installé et qu’il reçoit les dossiers, crée ses tables, enregistre l’établissement et l’année scolaire, puis apprend à lire le formulaire. Comptez une dizaine de minutes.

Les élèves sont « reconnus » quand des dossiers sont reçus et que quatre informations sont reliées au formulaire : le nom, le prénom, la classe et le numéro de dossier.

**Qui y a accès**

- Avant la création des tables : la personne qui ouvre le widget. La création des tables demande d’être propriétaire du document Grist.
- Une fois les profils en place : seules les personnes dont le domaine « Administration » est en « Modification ».
- Les autres voient le message « Le widget n’est pas encore prêt » et le bouton « Vérifier mon accès ».

**Pas à pas**

Les huit étapes sont listées à gauche de l’écran. Une étape faite porte une coche. Vous pouvez cliquer sur une étape pour y revenir.

1. **« Bienvenue ».** Lisez ce qu’il vous faut : être propriétaire du document, avoir la table des dossiers remplie (l’étape suivante explique comment), connaître le nom et l’adresse de l’établissement. Cliquez sur « Commencer → ».
2. **« Installer OTP »** (depuis l’alpha 0.73.12). L’écran explique, en quatre parties, comment installer OTP, créer le jeton de Démarche Numérique et la clé d’API de Grist, les saisir dans OTP et lancer la première synchronisation (le détail est au chapitre 3). Il dit où en est la table des dossiers : « n’existe pas encore » ou « ne contient encore aucun dossier ». Une fois la synchronisation faite, cliquez sur « Vérifier de nouveau » : l’étape se coche quand la table existe et contient des dossiers. Faite, elle affiche le nombre de dossiers, la date de la dernière synchronisation, un rappel sur l’expiration du jeton, et « Revoir la procédure d’installation ». Cet écran n’a aucun champ pour les clés : elles se saisissent dans OTP.
3. **« Les dossiers de la démarche ».** Si tout va bien, l’écran indique le nombre de dossiers reçus, la table et le numéro de la démarche. Sinon, suivez les quatre gestes indiqués (ouvrir le panneau de droite de Grist, choisir la table, régler l’accès, lancer la synchronisation si la table est vide), puis cliquez sur « Vérifier de nouveau ».
4. **« Les tables du widget ».** Vérifiez votre adresse (celle de votre compte Grist), puis cliquez sur « Créer les tables ». Vous êtes enregistré comme administrateur.
5. **« L’établissement ».** Saisissez le « Nom de l’établissement », la « Ville » et l’« Adresse », puis cliquez sur « Enregistrer et continuer ».
6. **« L’année scolaire ».** Choisissez la « Date de rentrée ». La « Démarche suivie » est affichée pour contrôle. Cliquez sur « Enregistrer et continuer ».
7. **« Le formulaire de la démarche ».** Le widget a lu les questions du formulaire et propose une correspondance. Vérifiez au moins les quatre informations essentielles, puis enregistrez. Le détail de cet écran est décrit au chapitre 18 (« Administration › Formulaire »).
8. **« C’est prêt ».** L’écran indique le nombre d’élèves reconnus et de classes, et rappelle ce qui reste à régler. Cliquez sur « Ouvrir le widget » : le menu apparaît.

Pour passer d’une étape à l’autre : « ← Précédent » et « Continuer → ». Tant qu’une étape n’est pas faite, le bouton s’appelle « Continuer (étape à terminer) » et reste grisé.

**Où vont les données**

- Étape 2 : rien n’est écrit par le widget ; il lit seulement la table des dossiers. Le jeton et la clé restent dans OTP.
- Étape 4 : création des tables du widget dans le document Grist (profils, utilisateurs, paramètres, corrections, journal…).
- Étape 5 : table « Parametres_generaux », ligne « etablissement ».
- Étape 6 : table « Parametres_generaux », ligne « annee ».
- Étape 7 : table « Parametres_generaux », ligne « formulaire ».
- Les tables de la démarche ne sont jamais modifiées.

**Bon à savoir**

- Pendant la mise en place, la barre du haut est réduite : pas d’onglets, pas de « Notes », pas de « Annuler ». Seuls le logo, « ? Aide » et, en bas de l’écran, « Administration complète » restent disponibles.
- Si vous ouvrez l’aide ou l’administration, le bouton « ← Revenir aux premiers pas » s’affiche en haut de la page.
- Une étape peut en demander une autre : l’écran l’indique (« Cette étape demande d’abord : … »).
- Si vous rechargez la page en cours de route, l’écran revient sur « Bienvenue ». Cliquez sur « Commencer → » : le widget reprend à la première étape non faite. Rien n’est perdu.
- Après « Ouvrir le widget », il reste des réglages à faire : classes et régimes, calendrier et tarifs, utilisateurs et profils, règles de Grist. Un rappel « Mise en place » reste affiché sur l’accueil.
- La création des tables ne se défait pas depuis cet écran.

## L’écran « Aucun dossier reçu »

**À quoi ça sert**

Cet écran s’affiche quand le widget ne reçoit rien de Grist après quelques secondes. Il indique les trois réglages à vérifier dans Grist. Il concerne surtout la personne qui installe le widget.

**Qui y a accès**

Toute personne qui ouvre le widget alors qu’il n’est pas relié à sa table. Seule une personne qui peut modifier la page Grist peut corriger le réglage.

**Pas à pas**

1. Dans Grist, cliquez sur le widget, puis ouvrez le panneau de droite (« Données de la vue »).
2. Choisissez la table des dossiers : son nom est écrit en gras à l’écran, sous la forme « Demarche_numéro_champs ».
3. Réglez le niveau d’accès du widget sur « Accès complet au document ».
4. Ouvrez cette table dans Grist. Si elle est vide, la synchronisation n’a pas encore importé les dossiers.

**Où vont les données**

Rien n’est enregistré.

**Bon à savoir**

- Sans l’accès complet, Grist ne transmet aucune donnée au widget.
- Si le numéro de la démarche n’est pas encore connu, le nom de table affiché est « Demarche_<numéro>_champs » : lisez-y le numéro de votre propre démarche.

## Mettre à jour le widget

1. Une nouvelle version est mise en ligne à la même adresse quand elle est publiée sur la branche principale du dépôt (comptez quelques minutes). Il n’y a rien à copier dans Grist.
2. Rechargez la page du document Grist (touche F5). Si l’ancienne version s’affiche encore, rechargez en vidant le cache (Ctrl + F5).
3. Vérifiez le numéro de la publication dans la barre du haut et en bas de l’accueil (« alpha 0.73.3 »…) : c’est la seule façon sûre de savoir quelle version vous utilisez.
4. Si la mise à jour ajoute une table ou un droit, le propriétaire clique d’abord sur « Compléter l’installation » (Administration › Installation), puis saisit les règles correspondantes (Administration › Règles Grist). La note de version (dossier « docs » du dépôt) donne les règles à ressaisir et les contrôles à faire.

## Qui fait quoi à l’installation

- À compléter : le nom de l’administrateur du widget dans l’établissement et la façon de le joindre.
- À compléter : le nom du propriétaire du document Grist.

# 6. Profils et droits

## Le principe : profil, domaine, niveau

Chaque personne déclarée a un **profil** (Administrateur, Secrétariat, Enseignant…). Pour chaque profil, l’administrateur règle chaque **domaine** sur un **niveau** :

- **Aucun** : les pages du domaine n’apparaissent pas.
- **Lecture** : les pages s’ouvrent avec le bandeau « Consultation seule : ton profil permet de consulter ces données, pas de les modifier. ». Les boutons d’enregistrement sont grisés. Les filtres, les recherches et les exports restent utilisables.
- **Modification** : tout est modifiable.

Changer le niveau d’un profil vaut aussitôt pour toutes les personnes de ce profil. Les réglages se font dans Administration › Profils et droits (chapitre 17).

## Deux niveaux de protection

1. **Le widget** cache les pages et les boutons que le profil n’ouvre pas. C’est un confort d’affichage.
2. **Les règles d’accès de Grist**, saisies une fois par le propriétaire, protègent réellement les données. Elles lisent les droits de chaque personne dans la table « Utilisateurs ». Même en dehors du widget, une personne ne lit pas ce que ces règles lui refusent.

## Les seize domaines

| Domaine | Ce qu’il ouvre |
|---|---|
| Élèves | L’espace « Élèves » : effectifs, listes, fiches, modification des données d’inscription. Il est aussi demandé pour la recherche et les notes entre services. |
| Données bancaires | Les colonnes bancaires du formulaire (IBAN, BIC, RIB) et les coordonnées bancaires saisies par l’intendance. N’ouvre aucune page. |
| Données médicales | Les colonnes médicales du formulaire (antécédents, allergies, traitements…). N’ouvre aucune page. |
| Besoins particuliers | Les colonnes du formulaire sur les PAI, PAP et PPS, leurs dates de début et l’aménagement d’épreuve déjà obtenu (avec le document du PAP, s’il est relié). N’ouvre aucune page. Sans ce domaine, ni les pastilles PAP, PAI, PPS, ni l’onglet « Aménagement d’épreuve » du secrétariat, ni les chiffres des besoins particuliers ne s’affichent. |
| Situation familiale et pièces | Les colonnes du formulaire sur la situation familiale des responsables, l’autorité parentale, leur profession, la résidence de l’élève, l’émancipation, les jugements, le suivi par l’aide sociale à l’enfance, le livret de famille et les pièces d’identité. N’ouvre aucune page. Donne aussi l’origine sociale dans les statistiques. |
| FREGATA | La page « Synchronisation FREGATA » : import et écarts. |
| Intendance | Les pages « Tarifs » et « Pensions ». |
| Vie scolaire | « Récapitulatif des autorisations », « Cahiers de vie scolaire », « Plans d’internat », « Candidatures maître au pair », « Options ». |
| Statistiques | L’espace « Statistiques », y compris l’effectif pluriannuel. |
| Tableaux de travail | L’espace « Tableaux de travail ». |
| Journal des modifications | La page « Modifications » : consultation, signalement, archivage. |
| Conseil de discipline | La page « Conseil de discipline » : composition, séances, convocations. |
| Secrétariat | « Candidatures des parents », « Publipostage », « Modèles de documents ». |
| Dossier scolaire | « Dossier scolaire », « Inscription aux examens », « Aménagement d’épreuve ». Chaque service voit aussi ses propres pièces. |
| Infirmerie | L’espace « Infirmerie » : santé des élèves, listes, statistiques de santé, carnet de bord, fiches santé. |
| Administration | La page « Administration » : utilisateurs, profils et droits, réglages. |

## Les profils livrés

Huit profils sont créés à l’installation. Le tableau donne leurs droits de départ (« — » signifie « Aucun »).

| Domaine | Administrateur | Infirmier | CPE | Direction | Intendance | Vie scolaire | Secrétariat | Enseignant |
|---|---|---|---|---|---|---|---|---|
| Élèves | Modification | Lecture | Lecture | Lecture | Lecture | Lecture | Modification | Lecture |
| Données bancaires | Modification | — | — | — | Modification | — | — | — |
| Données médicales | Modification | Lecture | Lecture | — | — | — | — | — |
| Besoins particuliers | Lecture | Lecture | Lecture | Lecture | — | — | Lecture | — |
| Situation familiale et pièces | Lecture | — | Lecture | Lecture | — | Lecture | Lecture | — |
| FREGATA | Modification | — | — | Lecture | Lecture | — | Modification | — |
| Intendance | Modification | — | — | Lecture | Modification | — | — | — |
| Vie scolaire | Modification | — | Modification | Lecture | — | Modification | Lecture | — |
| Statistiques | Modification | Lecture | Lecture | Lecture | Lecture | Lecture | Lecture | Lecture |
| Tableaux de travail | Modification | — | Modification | Modification | Modification | Modification | Modification | Modification |
| Journal des modifications | Modification | — | — | Lecture | Lecture | — | Lecture | — |
| Conseil de discipline | Modification | — | — | Modification | — | — | Modification | — |
| Secrétariat | Modification | — | — | Modification | — | — | Modification | — |
| Dossier scolaire | Modification | — | — | Lecture | — | — | Modification | — |
| Infirmerie | — | Modification | Modification | — | — | — | — | — |
| Administration | Modification | — | — | — | — | — | — | — |

À noter :

- Le profil « Administrateur » n’a pas accès à l’infirmerie. Il garde toujours « Administration » en « Modification », pour éviter de se bloquer. Il lit les données médicales (réglage de départ) : Profils et droits le signale, à fermer si l’administration du widget n’en a pas besoin.
- Le profil « Direction » n’a ni les données bancaires, ni les données médicales, ni l’infirmerie, ni l’administration.
- Le profil « Vie scolaire » ne lit pas les données médicales (décision de l’établissement, depuis l’alpha 0.73.1) : seuls le CPE, l’infirmerie et l’administration les lisent.
- Besoins particuliers (PAI, PAP, PPS, leurs dates, aménagement d’épreuve) : Administrateur, Direction, Secrétariat, CPE et Infirmier. Fermés à Enseignant, Vie scolaire et Intendance (décision de l’établissement du 3 décembre 2026).
- Situation familiale et pièces (situation familiale, jugements, aide sociale à l’enfance, réside chez, autorité parentale, pièces d’identité) : Administrateur, Direction, Secrétariat, CPE et Vie scolaire (la vie scolaire depuis l’alpha 0.73.4). Fermés à Infirmier, Intendance et Enseignant (même décision).
- Ces deux domaines ne protègent que des réponses en lecture : « Lecture » et « Modification » y reviennent au même.
- Chaque établissement peut changer ces droits, créer d’autres profils ou supprimer un profil sans utilisateur.

## Cas particuliers

- **Avant l’installation des profils**, tout le monde voit tout. L’accueil l’indique.
- **Un compte non déclaré** n’a accès à aucune page. L’accueil lui affiche son adresse exacte, à transmettre à l’administrateur.
- **Le propriétaire du document** n’est jamais bloqué. S’il a oublié de se déclarer, le widget lui donne les droits du profil « Administrateur ». Grist lui laisse de toute façon tout lire.
- **Une réponse protégée n’arrive pas au widget.** Pour un profil qui n’a pas le domaine (données médicales, bancaires, besoins particuliers, situation familiale), Grist n’envoie pas du tout la colonne. Le widget n’affiche alors rien, ou « non communiqué » : jamais « Non » ni « aucun ».
- **L’adresse doit être exacte**, majuscules comprises. Avec une autre casse, Grist applique bien les droits du profil, mais la règle « chacun voit sa propre ligne » compare l’adresse lettre à lettre : la personne ne voit pas sa ligne dans « Utilisateurs » et le widget ne lui ouvre aucune page.

# 7. Accueil, navigation et outils communs

Ce chapitre décrit ce que tout le monde voit : l’accueil, la barre du haut, la recherche, les alertes, et les outils communs à toutes les pages (annulation, corbeille, consultation seule, tri, documents PDF).

## L’accueil

**À quoi ça sert**

L’accueil présente l’outil et donne accès à tout. On y trouve le nom de l’établissement, l’année scolaire, une entrée par espace, la recherche d’un élève, les notes entre services, les dernières modifications importantes et les alertes.

**Qui y a accès**

Tout le monde. Chaque personne ne voit que les espaces ouverts à son profil. Tant que les profils ne sont pas activés, tout le monde voit tout : le pied de page l’indique (« Profils non activés : tout le monde voit tous les chapitres (voir Administration). »).

**Pas à pas**

1. Ouvrez le widget : l’accueil s’affiche. Depuis une autre page, cliquez sur le logo ou sur « Accueil ».
2. Sous le logo, cliquez sur un espace : « Élèves », « Statistiques », « Tableaux de travail », « Intendance », « Vie scolaire », « Secrétariat », « Infirmerie » ou « Administration ». En laissant la souris dessus, vous lisez sa description et un chiffre clé.
3. Tapez un nom dans le champ de recherche pour ouvrir la fiche d’un élève (voir plus bas).
4. Dans la carte « Notes entre services », cliquez sur « Écrire une note » ou « Ouvrir les notes ».
5. Sous « Dernières modifications », cliquez sur le nom d’un élève pour ouvrir sa fiche. Le lien « Tous les cas particuliers » ouvre la liste complète dans les Statistiques.
6. En bas de page, sous le titre « Outils et aide », des cartes donnent l’aide, la visite guidée, « Mon accès », « Organiser l’accueil », la corbeille et l’effacement des filtres (voir plus bas). Dessous, lisez le nombre d’élèves inscrits, la date de la dernière synchronisation, votre adresse de connexion et votre profil.

**Où vont les données**

Rien n’est enregistré : l’accueil affiche ce qui est déjà dans le document.

**Bon à savoir**

- « Dernières modifications » montre les trois derniers changements importants saisis, avec leur date et leur auteur. Ce bloc s’affiche pour les profils qui voient les élèves ; le lien « Tous les cas particuliers » demande aussi le domaine « Statistiques ».
- Le titre en haut de l’accueil est celui réglé dans l’administration, sinon le nom de l’établissement, sinon « GESTION DES ÉLÈVES ».
- Les chiffres clés apparaissent quelques instants après l’ouverture, le temps que le widget lise les données de chaque service.
- Le nom affiché en bas (« alpha 0.xx ») est celui de la mise à jour installée.
- L’ordre des tuiles et les tuiles affichées peuvent avoir été réglés pour votre profil, ou par vous-même (« Organiser l’accueil », plus bas).

## La barre du haut

**À quoi ça sert**

La barre reste visible sur toutes les pages. Elle sert à changer d’espace, à revenir en arrière, à annuler une erreur, à lire les notes et à ouvrir l’aide. Elle affiche aussi les messages du widget (« Établissement enregistré », « Action annulée »…).

**Qui y a accès**

Tout le monde. Les onglets d’espace dépendent du profil. L’onglet « Admin » demande le domaine « Administration » (Lecture ou Modification).

**Pas à pas**

1. Cliquez sur le logo « ibr », à gauche, pour revenir à l’accueil.
2. Cliquez sur « ← Retour » pour revenir à la page précédente.
3. Cliquez sur « Accueil » pour revenir à l’accueil.
4. Cliquez sur un onglet pour ouvrir un espace : « Élèves », « Statistiques », « Tableaux », « Intendance », « Vie scolaire », « Secrétariat », « Infirmerie », « Admin ».
5. Après une modification, le bouton « ↶ Annuler » apparaît : cliquez dessus pour défaire la dernière action enregistrée. En laissant la souris dessus, vous lisez de quelle action il s’agit.
6. Cliquez sur « ✉ Notes » pour ouvrir les notes entre services. Une pastille indique le nombre de notes non lues.
7. Cliquez sur « ? Aide » pour ouvrir l’aide, directement au chapitre du service où vous êtes.

**Où vont les données**

La barre n’enregistre rien. « ↶ Annuler » remet les tables du widget dans l’état d’avant la dernière action.

**Bon à savoir**

- Le logo prend le nom de l’espace ouvert, et le point du « i » sa couleur.
- « ← Retour » ramène à la page précédente, pas à l’endroit exact où vous étiez : une fiche ouverte ou un onglet choisi ne sont pas retrouvés. Il retient les quarante dernières pages.
- « ↶ Annuler » retient les vingt dernières actions de la session. Il se vide si vous rechargez la page.
- Si la fenêtre est étroite, la barre se resserre d’elle-même.
- En tête de chaque page, un petit logo rappelle l’espace et le sous-espace. Un clic dessus ouvre l’accueil de l’espace.

## L’accueil d’un service et ses tuiles

**À quoi ça sert**

Les quatre services (Intendance, Vie scolaire, Secrétariat, Infirmerie) ont chacun leur accueil. On y trouve une tuile par sous-espace, avec sa description et un chiffre clé.

**Qui y a accès**

Chaque tuile s’affiche si le profil a le domaine correspondant, en Lecture ou en Modification :

| Service | Tuiles | Domaine |
|---|---|---|
| Intendance | « Tarifs », « Pensions » | Intendance |
| Vie scolaire | « Récapitulatif des autorisations », « Cahiers de vie scolaire », « Plans d’internat », « Candidatures maître au pair », « Options » | Vie scolaire |
| Secrétariat | « Dossier scolaire », « Inscription aux examens », « Aménagement d’épreuve » | Dossier scolaire |
| Secrétariat | « Synchronisation FREGATA » | FREGATA |
| Secrétariat | « Modifications » | Journal des modifications |
| Secrétariat | « Conseil de discipline » | Conseil de discipline |
| Secrétariat | « Publipostage », « Modèles de documents », « Candidatures des parents » | Secrétariat |
| Infirmerie | « Santé des élèves », « Listes par classe », « Statistiques de santé », « Carnet de bord » | Infirmerie |

Un service dont aucune tuile n’est visible n’apparaît pas. Depuis l’alpha 0.73.12, l’ordre des tuiles et les tuiles affichées peuvent être réglés (« Organiser l’accueil », plus bas) : cela ne change pas ce tableau des droits.

**Pas à pas**

1. Cliquez sur le service, sur l’accueil ou dans la barre.
2. Lisez le chiffre clé de chaque tuile (par exemple le nombre de dossiers complets ou d’anomalies à traiter).
3. Cliquez sur une tuile pour ouvrir le sous-espace.
4. En bas de page, sous « Outils et aide », la carte « Visite guidée » lance la visite du service, et « Organiser cet espace » range ses tuiles.

**Où vont les données**

Rien n’est enregistré.

**Bon à savoir**

- Si votre profil ne voit qu’une seule tuile d’un service, le widget ouvre directement la page.
- Un chiffre remplacé par « … » signifie que les données ne sont pas encore lues. Il s’affiche peu après.
- Les trois espaces « Élèves », « Statistiques » et « Tableaux de travail » n’ont pas d’accueil : ils ouvrent directement leur page.
- Une tuile masquée n’apparaît pas ; une note sous les tuiles le signale (« 1 tuile masquée sur ton accueil »), avec le lien « Organiser cet espace ». Si toutes les tuiles d’un service sont masquées, la note le dit et la visite guidée saute l’étape des tuiles.

## La recherche de l’accueil

**À quoi ça sert.** La zone de recherche de l’accueil retrouve un élève par son nom, son prénom ou son numéro de dossier. Pour l’intendance, elle retrouve aussi un parent ou un tiers payeur.

**Qui y a accès.** La recherche d’élèves : le domaine « Élèves ». La recherche « Tiers payeurs et responsables » : le domaine « Intendance » (au moins « Lecture »). Sans aucun des deux, la zone n’apparaît pas.

**Pas à pas.**

1. Sur l’accueil, tapez au moins deux lettres dans la zone de recherche.
2. Les résultats s’affichent dessous, 15 au plus. Les élèves inscrits passent en premier.
3. Cliquez sur un élève pour ouvrir sa fiche. La touche Entrée ouvre le premier résultat.
4. Pour chercher un parent, cliquez d’abord sur « Tiers payeurs et responsables », puis tapez un nom, un courriel, un téléphone ou le nom de l’élève.
5. Dans ce mode, cliquez sur le nom d’un élève pour ouvrir sa ligne dans la page Pensions.

**Où vont les données.** Rien n’est écrit. Le dernier mode choisi (« Élèves » ou « Tiers payeurs et responsables ») est retenu par votre navigateur.

**Bon à savoir.**

- La recherche ne tient compte ni des accents ni des majuscules.
- Un numéro de dossier ou de téléphone se cherche avec au moins quatre chiffres.
- Pour un tiers payeur, le résultat montre le téléphone, le courriel, l’adresse, le mode de paiement et l’IBAN masqué (seuls le début et la fin sont visibles).
- Le téléphone et le courriel sont des liens : un clic ouvre l’application de téléphone ou de messagerie du poste.
- Les deux onglets ne s’affichent que si le profil a les deux.
- Les élèves démissionnaires ou non venus sont trouvés aussi : leur statut est indiqué en rouge.
- En mode tiers, la première recherche peut afficher « Chargement des données de l’intendance… ».
- Une page masquée sur votre accueil (« Organiser l’accueil ») est trouvée aussi : sous les résultats, « Masquée sur ton accueil, toujours ouverte : … ». Tapez au moins deux lettres de son nom ; un clic, ou Entrée, l’ouvre. Seules les pages ouvertes à votre profil sont proposées.

## Les alertes et rappels de l’accueil

**À quoi ça sert**

L’accueil signale ce qui demande une action : une mise en place à terminer, une classe nouvelle, une synchronisation en panne, un compte non déclaré. Ces encadrés s’affichent en bas de l’accueil, au-dessus du pied de page.

**Qui y a accès**

| Encadré | Qui le voit |
|---|---|
| « Les données des élèves ne sont pas encore protégées : … » (rouge) et le bouton « Voir les règles Grist » | Le propriétaire du document, tant que la vérification des règles Grist trouve un écart (aucune règle, règle différente, case « structure » cochée, propriété « Acces » absente…) |
| « Document non protégé : ton compte peut lire la table … » (rouge) | Un compte qui lit une table que son profil n’ouvre pas : les règles de Grist ne sont pas, ou plus, en place |
| « Mise en place : paramètre le widget pour … » et le bouton « Paramétrer le widget » | Domaine « Administration » en Modification, ou tout le monde tant que les profils ne sont pas activés |
| « Une classe nouvelle dans la démarche » et le lien « Voir les classes » | Domaine « Administration » en Modification |
| « La dernière synchronisation avec Démarche Numérique a échoué » ou « Pas de synchronisation depuis N jours » | Tout profil qui voit les élèves ; le lien « Voir le détail » demande l’administration |
| « Attention : ton profil ne peut pas lire la table Corrections_DM » | Le profil concerné |
| « Ton compte n’est pas déclaré dans le widget. » | Le compte concerné |
| « Aucun élève n’est lisible avec ton profil. » | Le profil concerné |

**Pas à pas**

1. Lisez l’encadré.
2. Cliquez sur son bouton ou son lien : « Paramétrer le widget » ouvre Administration › Liste de mise en place, « Voir les classes » ouvre Administration › Classes, « Voir le détail » ouvre Administration › Synchronisation.
3. Pour un compte non déclaré : transmettez à l’administrateur l’adresse affichée dans l’encadré, exactement telle qu’elle est écrite.

**Où vont les données**

Rien n’est enregistré par les encadrés eux-mêmes.

**Bon à savoir**

- Le rappel « Mise en place » disparaît quand l’administrateur déclare la mise en place terminée (Administration › Liste de mise en place).
- Une classe nouvelle ne bloque rien : le widget lui donne un libellé et une couleur par défaut, à vérifier.
- Si la table des corrections est illisible pour votre profil, les chiffres affichés sont ceux des dossiers d’origine, sans les démissions ni les corrections saisies depuis.
- L’alerte de synchronisation ancienne se déclenche après sept jours par défaut.
- Les deux encadrés rouges de protection n’ont pas de bouton pour les masquer : ils disparaissent quand les règles de Grist sont en place et vérifiées (Administration › Règles Grist). Tant qu’ils s’affichent, n’invitez personne d’autre sur le document.

## Le bas de l’accueil : « Outils et aide »

**À quoi ça sert**

Le bas de l’accueil et de l’accueil de chaque service réunit, sous le titre « Outils et aide », des cartes utiles à tous : l’aide, la visite guidée, la vérification de ses droits, l’organisation de l’accueil, la corbeille et l’effacement des filtres. Depuis l’alpha 0.73.12, elles ont la même présentation que les tuiles du menu (avant : une ligne de liens).

**Qui y a accès**

Tout le monde. Seules les cartes utiles à votre profil s’affichent, sans laisser de trou : « Visite guidée » seulement si une visite existe pour l’espace et votre profil ; « Organiser l’accueil » seulement si vous avez des tuiles à ranger, ou pour l’administration. Sur un petit écran, les cartes passent sur une seule colonne.

**Pas à pas**

1. « Aide » : ouvre l’aide au chapitre de l’espace affiché, comme « ? Aide ».
2. « Visite guidée » : lance la visite de l’espace affiché.
3. « Mon accès » : ouvre la page qui montre ce que votre profil peut lire.
4. « Organiser l’accueil » (ou, dans un service, « Organiser cet espace ») : voir la partie suivante.
5. « Corbeille » : ouvre la liste de ce qui a été supprimé dans le widget.
6. « Effacer mes filtres mémorisés » : remet tout de suite à leur valeur par défaut les filtres, onglets et tris que le widget avait retenus pour vous. L’accueil que vous avez organisé est gardé.
7. Après une modification, le bouton « ↶ Annuler la dernière action (…) » s’affiche sous les cartes.

Les cartes s’ouvrent d’un clic ou, au clavier, avec Tab puis Entrée.

**Où vont les données**

- Les filtres, onglets et tris sont retenus dans votre navigateur, pas dans Grist.
- « Mon accès » et « Corbeille » sont décrits dans les parties du guide qui leur sont consacrées.

**Bon à savoir**

- Les filtres sont retenus par navigateur et par adresse de connexion : sur un autre poste, vous ne les retrouvez pas.
- « Effacer mes filtres mémorisés » agit tout de suite, sans confirmation : la page se redessine avec les filtres de départ, et ils restent effacés à la prochaine ouverture du widget. Le message dit : « Filtres, onglets et tris effacés : chaque page reprend ceux de départ. Ton accueil organisé est gardé. »
- Sur un poste partagé, ces préférences restent dans le navigateur après votre départ. Elles ne contiennent aucune donnée d’élève.
- « Effacer mes filtres mémorisés » garde l’accueil que vous avez organisé vous-même (depuis l’alpha 0.73.13). Pour le défaire : « Organiser l’accueil », puis « Revenir au réglage du profil ».

## Organiser l’accueil

**À quoi ça sert**

Changer l’ordre des tuiles de chaque service, et masquer celles dont on ne se sert pas (par exemple le conseil de discipline pour un secrétariat qui le traite autrement). Depuis l’alpha 0.73.12.

**Masquer n’est pas interdire.** Une tuile masquée ne retire aucun droit : la page reste ouverte, et la recherche de l’accueil la retrouve. Une tuile déplacée n’en donne aucun : chacun ne voit que les tuiles ouvertes à son profil.

**Qui y a accès**

- **Pour son propre accueil** : tout le monde, y compris en consultation seule. Le choix est gardé sur le navigateur, avec les filtres.
- **Pour tout un profil** : un profil qui a le domaine « Administration » en « Modification », une fois les profils activés. Le réglage est enregistré dans Grist et vaut pour toutes les personnes du profil.

**Pas à pas**

1. En bas de l’accueil, cliquez sur la carte « Organiser l’accueil ». Depuis un service, « Organiser cet espace » ne montre que ce service.
2. Pour l’administration : dans « Régler », choisissez « mon accueil (sur ce navigateur) » ou « l’accueil du profil « … » ».
3. Pour chaque service, la liste de ses tuiles s’affiche, avec l’origine du réglage (« Ta préférence. », « Réglage de ton profil. », « Ordre d’origine. »).
4. Pour déplacer une tuile : glissez-la par sa poignée (⠿) à l’intérieur de son service, ou utilisez ses boutons ↑ et ↓ (au clavier comme au doigt). La barre du haut annonce sa nouvelle position.
5. « Masquer » retire une tuile de l’accueil ; « Afficher » la remet.
6. Cliquez sur « Enregistrer ». « Revenir à l’ordre d’origine » remet l’ordre fourni avec le widget, toutes tuiles affichées. « Revenir au réglage du profil » efface votre préférence (ce bouton n’apparaît que si votre profil a un réglage). Ces deux boutons demandent aussi « Enregistrer ».
7. « Fermer » quitte le mode sans rien enregistrer de plus.

**Où vont les données**

- Votre propre accueil : dans votre navigateur, avec les filtres mémorisés. Rien n’est écrit dans Grist.
- L’accueil d’un profil : table « Parametres_generaux », ligne « accueil_profils ». Les règles de Grist déjà en place ne laissent écrire cette ligne qu’à l’administration.

**Bon à savoir**

- Votre préférence passe par-dessus le réglage de votre profil, service par service. Un service que vous n’avez pas réglé suit le réglage de votre profil.
- Une tuile ne change jamais de service.
- Une tuile ajoutée par une mise à jour du widget apparaît à la fin de son service, même si l’ordre a été réglé avant.
- Une tuile masquée ne fait calculer aucun chiffre.
- Quitter la page sans enregistrer laisse les changements de côté. Changer de niveau (« Régler ») avec des changements non enregistrés demande de choisir une seconde fois.
- Votre préférence est propre au navigateur : sur un autre poste, vous retrouvez l’accueil de votre profil.
- Aucune visite guidée n’est proposée pendant ce mode.

## La mise à jour de l’écran après une synchronisation

**À quoi ça sert**

Quand de nouveaux dossiers arrivent dans le document, le widget se met à jour tout seul. Il n’y a pas de bouton à cliquer.

**Qui y a accès**

Tout le monde.

**Pas à pas**

1. Laissez le widget ouvert : la page affichée se redessine à l’arrivée des nouvelles données.
2. Si vous êtes en train de taper dans un champ, le widget attend : il ne redessine pas la page pour ne pas perdre votre saisie.
3. Pour forcer la mise à jour, changez de page ou revenez à l’accueil.

**Où vont les données**

Rien n’est enregistré par le widget. Les dossiers sont écrits dans le document par la synchronisation.

**Bon à savoir**

- La date de la dernière synchronisation est indiquée en bas de l’accueil.
- Les corrections saisies dans le widget sont rangées dans ses propres tables, à part des réponses recopiées par la synchronisation (chapitre 3).
- À compléter : la manière de lancer une synchronisation et sa fréquence habituelle.

## La consultation seule et les messages du widget

**À quoi ça sert**

Le widget indique clairement quand un profil peut lire sans modifier, quand une page lui est fermée et quand une action n’a pas abouti. Ces messages évitent de croire qu’une saisie a été enregistrée alors qu’elle ne l’a pas été.

**Qui y a accès**

Tout le monde. Le bandeau de consultation seule concerne les profils dont le domaine de la page est en « Lecture ».

**Pas à pas**

1. Sur une page en lecture, un bandeau s’affiche en haut : « Consultation seule : ton profil permet de consulter ces données, pas de les modifier. »
2. Les boutons d’enregistrement, d’ajout et de suppression sont grisés. Les filtres, les onglets et les recherches restent utilisables.
3. Si vous demandez une page fermée à votre profil, le widget revient à l’accueil et affiche dans la barre : « Ce chapitre n’est pas ouvert à ton profil. »
4. Si une action échoue, un bandeau rouge s’affiche en haut de l’écran : lisez-le, il indique la cause (par exemple « droits insuffisants pour ton profil »).
5. Le bandeau rouge disparaît quand vous changez de page.

**Où vont les données**

Rien n’est enregistré.

**Bon à savoir**

- La fiche d’un élève mêle plusieurs domaines : chaque partie suit son propre droit (Élèves, Vie scolaire, Intendance).
- Les boutons grisés sont un confort d’affichage. La protection réelle est assurée par les règles d’accès de Grist, que l’administrateur saisit dans le document.
- Le message « Une table du widget manque » signifie que la mise à jour installée demande une table nouvelle : le propriétaire du document doit ouvrir Administration, onglet Installation, et cliquer sur « Compléter l’installation ».
- « Chargement… » s’affiche à la première ouverture d’un service, le temps de lire ses données.
- Les messages de la barre (« Établissement enregistré »…) restent affichés jusqu’au message suivant.
- Au survol d’un bouton grisé, le widget affiche : « Consultation seule : ton profil ne permet pas de modifier ces données ».
- Certains boutons peuvent rester cliquables par endroits. Dans ce cas, Grist refuse l’enregistrement et un message d’erreur s’affiche : rien n’est modifié.
- Pour obtenir le droit de modifier, adressez-vous à l’administrateur (onglet « Profils et droits »).

## Le bouton « ↶ Annuler »

**À quoi ça sert.** Il défait votre dernière modification : une saisie, un ajout, une suppression. Il évite de refaire à la main ce qu’un clic malheureux a changé.

**Qui y a accès.** Toute personne qui vient de modifier quelque chose. Le bouton n’apparaît qu’après une modification.

**Pas à pas.**

1. Repérez « ↶ Annuler » dans la barre du haut. Passez la souris dessus : il indique l’action concernée et son heure.
2. Cliquez. Le message « Action annulée : … » confirme.
3. Cliquez de nouveau pour annuler l’action précédente, et ainsi de suite.
4. Sur l’accueil, le même bouton s’appelle « ↶ Annuler la dernière action (…) » ; il est sous les cartes « Outils et aide ».

**Où vont les données.** Les tables Grist reprennent leurs valeurs d’avant. Pour une correction de fiche, une ligne « Annulation : … » est ajoutée au journal des modifications : le journal n’est jamais effacé.

**Bon à savoir.**

- Le widget retient vos 20 dernières actions, tant que la page reste ouverte. Recharger la page vide cette liste.
- Vous n’annulez que vos propres actions, faites dans cette session.
- Ne s’annulent pas : une purge, la restauration d’une sauvegarde, une suppression définitive dans la corbeille, la création des tables.
- Attention juste après l’installation : le bouton propose d’annuler « ajout (utilisateur) », c’est-à-dire votre inscription comme administrateur. Ne cliquez pas.
- Si quelqu’un a modifié les mêmes données entre-temps, l’annulation peut échouer : « Annulation impossible (…). Les données ont pu être modifiées entre-temps. »
- **Annuler un ajout qu’une autre personne a complété** (depuis l’alpha 0.73.12). Annuler un ajout supprime la ligne ajoutée. Le widget la relit d’abord : si une autre personne l’a complétée entre-temps (une note ajoutée à une pièce du dossier scolaire, par exemple), l’annulation est refusée et rien n’est effacé : « Annulation refusée (…). Une autre personne a complété cette ligne depuis : elle n’est pas supprimée. Corrige-la à la main si besoin. » La ligne n’est pas mise à la corbeille. Si la ligne n’a pas changé, elle est supprimée comme avant. Pour une date limite d’inscription aux examens, seule la date posée est retirée ; les dates posées depuis par d’autres restent. Si la ligne n’a pas pu être relue : « Annulation impossible (…) : la ligne créée n’a pas pu être relue, rien n’a été annulé. Réessaie. » ; l’action reste dans le bouton.
- Annuler une suppression retire aussi l’élément de la corbeille.
- Le bouton est caché pendant la mise en place guidée.

## La page « Corbeille »

**À quoi ça sert.** Ce qui est supprimé dans le widget (tableaux, conseils, membres, candidatures, ajustements…) est gardé dans la corbeille. Vous pouvez l’y reprendre.

**Qui y a accès.** Tout le monde. Chacun voit ses propres suppressions. L’administration voit celles de tout le monde, sauf les éléments de l’infirmerie et les coordonnées bancaires si son profil n’ouvre pas ces domaines (règle Grist). Restaurer demande le droit d’écrire dans la table d’origine.

**Pas à pas.**

1. Sur l’accueil, en bas de page, cliquez sur la carte « Corbeille ».
2. Repérez la ligne voulue : date, auteur, contenu. Ce qui a été supprimé ensemble est regroupé sur une ligne.
3. Cliquez sur « Restaurer ». Le message « n élément(s) restauré(s) » confirme.
4. Pour supprimer pour de bon, cliquez sur « ✕ » puis sur « Confirmer ».

**Où vont les données.** Table Grist « Corbeille » : elle garde une copie complète de chaque ligne supprimée, avec la date et l’auteur. La restauration remet les lignes dans leur table d’origine.

**Bon à savoir.**

- La page annonce que les éléments sont gardés jusqu’à la purge par l’administration, proposée après 30 jours. Rien ne se vide tout seul : c’est l’administrateur qui purge les éléments de plus de 30 jours (onglet « Données et RGPD »).
- Les corrections des fiches ne passent pas par la corbeille : elles se rattrapent avec « Annuler » ou depuis la fiche. Les lignes du journal des modifications non plus.
- La suppression définitive ne s’annule pas.
- Restaurer un utilisateur ou un droit d’accès demande une confirmation de plus : un encadré « Restaurer des droits d’accès ? » rappelle qui a fait la suppression ; vérifiez la personne et le profil, puis cliquez sur « Confirmer la restauration ». Une restauration impossible est signalée par « Restauration refusée : … ».
- Si la page affiche « La corbeille n’est pas encore installée », le propriétaire doit cliquer sur « Compléter l’installation ».
- La corbeille contient des copies de données parfois sensibles. Pour le délégué à la protection des données : sa durée de garde réelle dépend de la purge manuelle.

## La page « Mon accès »

**À quoi ça sert.** Cette page montre ce que Grist vous autorise réellement : votre adresse, votre profil, vos droits, et les tables que vous pouvez lire. Elle sert à comprendre pourquoi une page est vide ou refusée.

**Qui y a accès.** Tout le monde, quel que soit le profil.

**Pas à pas.**

1. Sur l’accueil, en bas de page, cliquez sur la carte « Mon accès ».
2. Lisez les trois cases : « adresse vue par Grist », « profil », « ligne dans « Utilisateurs » ».
3. Lisez « Droits de mon profil » : le niveau de chaque domaine.
4. Lisez « Ce que Grist me laisse lire » : pour chaque table, le résultat (« lisible », « refusée », « masquée », « absente ») et ce qui était attendu.
5. Si un cadre rouge annonce des tables qui « ne se comportent pas comme prévu », envoyez une capture de la page à l’administrateur.

**Où vont les données.** Rien n’est écrit. La page fait seulement des lectures d’essai.

**Bon à savoir.**

- « ✓ Les droits constatés correspondent au profil. » : tout va bien.
- « ✗ majuscules différentes » ou « ✗ non trouvée » : l’administrateur doit corriger votre ligne dans l’onglet « Utilisateurs ».
- « Presque tout est refusé » : votre ligne n’est sans doute pas trouvée (adresse, ou réglage de la propriété « Acces »).
- La table « Fregata_import » n’existe qu’après le premier import FREGATA : son absence est normale.
- Le propriétaire du document lit toutes les tables, même celles que son profil n’ouvre pas dans le widget.
- La capture d’écran contient votre adresse et vos droits : envoyez-la seulement à l’administrateur.

## Le tri des tableaux et les filtres mémorisés

**À quoi ça sert.** La plupart des tableaux se trient d’un clic sur un titre de colonne. Le widget retient vos tris, vos filtres et vos onglets d’une visite à l’autre.

**Qui y a accès.** Tout le monde.

**Pas à pas.**

1. Cliquez sur le titre d’une colonne : le tableau est trié dans l’ordre croissant (▲).
2. Cliquez de nouveau : l’ordre s’inverse (▼).
3. Revenez plus tard : le tri, les filtres et les onglets choisis sont retrouvés.
4. Pour tout remettre à zéro, allez sur l’accueil et cliquez en bas de page sur « Effacer mes filtres mémorisés ».

**Où vont les données.** Dans la mémoire de votre navigateur, sur votre poste, sous votre adresse. Rien n’est écrit dans Grist.

**Bon à savoir.**

- Les nombres, les montants et les dates (jj/mm/aaaa) sont triés comme tels, pas comme du texte.
- Certains tableaux ne se trient pas : ceux où l’ordre a un sens (classes, régimes, profils et droits, corbeille) et ceux qui n’ont qu’une ligne.
- Les réglages sont retenus par navigateur : sur un autre poste, vous repartez des réglages par défaut.
- Après « Effacer mes filtres mémorisés », les filtres, onglets et tris reviennent tout de suite à leur valeur par défaut, sans recharger le widget. L’accueil que vous avez organisé est gardé.
- Sont retenus les filtres, onglets et tris. Le texte tapé dans la recherche de l’accueil n’est pas retenu.

## Les documents PDF

**À quoi ça sert**

Presque toutes les pages ont un bouton « PDF » : listes, effectifs, cahiers, statistiques, pensions, examens… Le widget fabrique le document avec les données affichées et la présentation choisie dans « Modèles de documents ».

**Qui y a accès**

Toute personne qui voit la page voit son bouton « PDF ». Le document ne contient que ce que votre profil peut lire.

**Pas à pas**

1. Ouvrez la page voulue et réglez les filtres (classe, régime…).
2. Cliquez sur « PDF ». La barre du bas affiche « Préparation du PDF… ».
3. Le fichier se télécharge. La barre affiche « PDF téléchargé ».

**Où vont les données**

Dans un fichier PDF téléchargé sur votre ordinateur. Rien n’est écrit dans Grist. Un PDF fait depuis la page de l’infirmerie est noté dans le journal des consultations.

**Bon à savoir**

- Les noms à lettres étrangères (par exemple ł, ř, ş, ğ, lettres grecques ou cyrilliques : « DVOŘÁK Michał ») sont écrits en entier. Pour cela, le widget télécharge une police complète (Noto Sans), publiée avec lui et vérifiée comme les autres outils, la première fois qu’un PDF en a besoin dans la session ; un PDF sans telle lettre n’en a pas besoin. Dans une lettre, un tel nom s’écrit sans empattement, au milieu d’un texte en Times. Si la police ne peut pas être téléchargée (réseau coupé), la lettre est écrite sous sa forme simple (« Michal ») et la barre d’état le signale (« nom adapté à la police du document »). Les écritures hors de ces alphabets (chinois, arabe…) sont retirées, et signalées de la même façon.
- En cas de problème, le message « Édition du PDF impossible » s’affiche. Le bouton « CSV », quand il existe, donne les mêmes données dans un tableau.
- Une fois téléchargé, le fichier n’est plus protégé par les droits du widget : rangez-le avec soin.
- Les PDF sont fabriqués dans votre navigateur, puis téléchargés sur votre ordinateur. Pour cela, le widget charge un outil de fabrication de PDF publié avec lui (même site que le widget) et vérifie qu’il n’a pas été modifié. Si l’outil a été modifié, le navigateur le refuse et le message « Édition du PDF impossible » s’affiche.
- Dans un fichier CSV, un texte qui commence par =, + ou @, ou par - suivi d’autre chose qu’un nombre, reçoit une apostrophe devant (« '+44 20 7946 0958 »). Sans elle, un tableur pourrait prendre ce texte pour une formule et l’exécuter : une famille pourrait ainsi glisser une formule dans un champ de son dossier. Les montants négatifs (« -12,50 ») restent tels quels. Un numéro de téléphone français écrit « +33 6 12 34 56 78 » sort sous la forme « 06 12 34 56 78 », sans apostrophe ; un numéro étranger garde son « + » et l’apostrophe. Si vous recopiez la valeur ailleurs, retirez l’apostrophe.

# 8. Élèves

L’espace « Élèves » donne les effectifs, les listes par classe, l’annuaire et la fiche de chaque élève. Il dépend du domaine « Élèves ».

## Le tableau des effectifs

**À quoi ça sert**

C’est la première page de l’espace « Élèves ». Elle donne, classe par classe, le nombre d’élèves présents, répartis en demi-pensionnaires, internes et externes, filles et garçons, avec les démissionnaires, les arrivées en cours d’année et les boursiers.

**Qui y a accès**

Le domaine « Élèves », en « Lecture » ou en « Modification ». Par défaut, tous les profils l’ont : « Modification » pour Administrateur et Secrétariat, « Lecture » pour les autres. Lecture ou Modification ne change rien sur cette page : elle ne contient aucune saisie.

**Pas à pas**

1. Depuis l’accueil, ouvrez l’espace « Élèves ». Le tableau « Effectif » de l’année s’affiche, avec l’effectif total à la date du jour.
2. Lisez une ligne par classe, et la ligne « TOTAUX » en bas.
3. Sous le tableau, six chiffres résument l’établissement : filles, garçons, demi-pensionnaires, internes, externes, boursiers.
4. Cliquez sur le nom d’une classe pour ouvrir sa liste d’élèves.
5. Cliquez sur « PDF du tableau » ou sur « CSV » pour garder une copie.
6. Cliquez sur « Liste par classe » pour voir tous les élèves, ou sur « Fiches élèves » pour chercher un élève.

**Où vont les données**

Rien n’est enregistré. « PDF du tableau » et « CSV » téléchargent un fichier sur votre poste. Ces fichiers ne contiennent que des nombres, aucun nom.

**Bon à savoir**

- « Pas rentré » compte les élèves marqués non venus. « Cours d’année » compte les démissionnaires.
- Pour une classe post-bac, la colonne « Boursiers » affiche « / ».
- Les maîtres au pair sont comptés dans l’effectif, mais dans aucune des trois colonnes de régime. Une note le rappelle sous le tableau.
- Un message en rouge signale les démissionnaires sans date de sortie : tant que la date manque, ils sont retirés de l’effectif de tous les mois.
- La présentation du PDF se règle dans « Modèles de documents » (espace Secrétariat).

## L’effectif mensuel et l’état à une date passée

**À quoi ça sert**

Sous le tableau des effectifs, une rangée de tuiles donne l’effectif à la fin de chaque mois, d’août à juillet. Un clic sur un mois affiche tout le tableau tel qu’il était à cette date.

**Qui y a accès**

Le domaine « Élèves », en « Lecture » ou en « Modification ».

**Pas à pas**

1. Descendez jusqu’au titre « Effectif mensuel ».
2. Cliquez sur la tuile d’un mois passé. Un bandeau « État des effectifs au … (fin de mois) » apparaît en haut.
3. Le tableau montre alors les classes et les régimes de l’époque, les arrivées, les démissions et les non venus jusqu’à cette date.
4. Cliquez sur « Revenir à aujourd’hui » pour retrouver la situation du jour.

**Où vont les données**

Rien n’est enregistré. Les exports « PDF du tableau » et « CSV » suivent la date affichée.

**Bon à savoir**

- Les mois à venir affichent un tiret.
- L’effectif d’un mois dépend des dates saisies dans les fiches : date d’arrivée, date de sortie, date d’effet d’un changement de classe ou de régime. Une date manquante fausse le mois.
- Les non venus sont retirés de l’effectif à partir de la date de rentrée.

## La liste d’une classe et la saisie des boursiers

**À quoi ça sert**

Cette page liste les élèves inscrits d’une classe, avec leur régime et leur situation de boursier. C’est ici que l’on indique, élève par élève, qui est boursier. Les élèves sortis de la classe sont listés à part.

**Qui y a accès**

Le domaine « Élèves ». La colonne « Boursier » se modifie si votre profil a « Élèves » ou « Intendance » en « Modification ». Sinon elle est grisée.

**Pas à pas**

1. Dans le tableau des effectifs, cliquez sur le nom d’une classe.
2. Lisez la phrase de résumé : nombre d’élèves, filles et garçons, régimes, boursiers.
3. Dans la colonne « Boursier », choisissez « Oui » ou « Non » pour un ou plusieurs élèves, puis cliquez sur « Enregistrer les boursiers ». Tant que vous n’avez pas cliqué, rien n’est enregistré : un compteur indique le nombre de choix en attente.
4. Cliquez sur un nom ou un prénom pour ouvrir la fiche de l’élève.
5. Cliquez sur « Télécharger la liste (CSV) » pour obtenir la liste.
6. Cliquez sur « ← Effectifs » pour revenir au tableau.

**Où vont les données**

Le choix « Boursier » est rangé dans la table « Corrections_DM » et tracé dans la table « Journal_modifications ». Le CSV est téléchargé sur votre poste : nom, prénom, fille ou garçon, régime, boursier, cas particulier.

**Bon à savoir**

- La mention « demande déposée » signale un élève dont la famille a indiqué une demande de bourse dans le formulaire, et pour qui rien n’est encore saisi. La mention « boursier l’an dernier » fonctionne de la même façon.
- Quitter la page avec des choix « Boursier » en attente demande un second clic : le premier affiche un avertissement. Les choix en attente restent dans les cases si la page se met à jour (synchronisation, « Annuler »).
- La partie « Sortis de la classe » distingue « Pas rentré » et « Démission en cours d’année », avec la date et le motif.

## La liste de tous les élèves par classe

**À quoi ça sert**

Cette page réunit sur un seul écran tous les élèves présents aujourd’hui, classe par classe, avec leur régime. Elle sert à imprimer une liste générale qui tient sur une page.

**Qui y a accès**

Le domaine « Élèves », en « Lecture » ou en « Modification ».

**Pas à pas**

1. Dans le tableau des effectifs, cliquez sur « Liste par classe ».
2. Repérez la légende : nom en rose pour une fille, en bleu pour un garçon ; puis les régimes, par exemple « INT » interne, « DP » demi-pensionnaire, « E » externe, « MAP » maître au pair. La légende et les couleurs suivent les régimes de l’établissement : chaque régime est coloré d’après sa catégorie (Administration › Régimes).
3. Cliquez sur un nom pour ouvrir la fiche de l’élève.
4. Cliquez sur « PDF (une page) » pour télécharger la liste.
5. Cliquez sur « Tableau des effectifs » ou « Fiches élèves » pour changer de vue.

**Où vont les données**

Rien n’est enregistré. Le PDF, nommé « Liste_eleves_par_classe.pdf », est téléchargé sur votre poste. Il contient le nom et le prénom de tous les élèves présents, leur régime, et leur sexe par la couleur du nom.

**Bon à savoir**

- La liste est toujours celle du jour, même si vous regardiez les effectifs d’un mois passé.
- Le sexe n’est indiqué que par la couleur : une impression en noir et blanc ne le montre pas.
- Les codes de régime affichés sont les libellés courts réglés par l’administrateur. Les couleurs ne s’appliquent qu’aux quatre codes de la légende.
- Si l’effectif est très important, le PDF resserre les colonnes ; au-delà, il affiche « trop d’élèves pour une seule page ».

## L’annuaire (« Fiches élèves »)

**À quoi ça sert**

L’annuaire permet de chercher un élève et d’afficher sa fiche à droite. On peut filtrer par classe, par régime et par statut, puis télécharger la liste affichée.

**Qui y a accès**

Le domaine « Élèves », en « Lecture » ou en « Modification ».

**Pas à pas**

1. Dans le tableau des effectifs, cliquez sur « Fiches élèves ».
2. Tapez un nom, un prénom ou un numéro de dossier dans « Rechercher un élève… ».
3. Affinez avec « Toutes les classes », « Tous régimes », et la liste de statut : « Élèves inscrits », « Cas particuliers (pensions) », « Démissionnaires », « Non venus », « Tous les dossiers ».
4. Cliquez sur un élève dans la liste : sa fiche s’ouvre à droite.
5. Cliquez sur « CSV » pour télécharger la liste affichée.
6. Cliquez sur « ← Effectifs par classe » pour revenir au tableau.

**Où vont les données**

Rien n’est enregistré dans Grist. Le CSV est téléchargé sur votre poste : nom, prénom, classe, régime, statut, dates d’arrivée et de sortie, motif de sortie, cas particulier et ses motifs. Vos filtres de classe, de régime et de statut sont gardés en mémoire par votre navigateur, sur votre poste.

**Bon à savoir**

- Le compteur indique combien d’élèves correspondent, sur le total des dossiers.
- Les démissionnaires et les non venus sont regroupés à part, en dehors de leur classe.
- La pastille « Cas part. » signale un cas particulier pour les pensions ; « BEP » signale un PAP, un PAI ou un PPS (seulement pour un profil qui a le domaine « Besoins particuliers »).
- Si le widget est relié à une autre vue du document Grist, choisir un élève dans l’une le sélectionne dans l’autre.

## La fiche d’un élève

**À quoi ça sert**

La fiche rassemble ce que l’établissement sait d’un élève, en onglets : « Élève », « Familles », « Scolarité », « Vie scolaire », « Besoins particuliers » et, selon vos droits, « Dossier scolaire ». Elle se télécharge en PDF.

**Qui y a accès**

Le domaine « Élèves ». L’onglet « Dossier scolaire » n’apparaît que si votre profil a le domaine « Dossier scolaire » en « Lecture » ou en « Modification ». En « Lecture » sur « Élèves », les boutons « Modifier les données », « Marquer non venu » et « Réintégrer l’élève » ne sont pas affichés. Le contenu de l’onglet « Besoins particuliers » demande le domaine « Besoins particuliers » ; la situation familiale des responsables et l’étiquette « Émancipé » demandent le domaine « Situation familiale et pièces ».

**Pas à pas**

1. Ouvrez la fiche depuis l’annuaire, ou en cliquant sur un nom dans une liste du widget.
2. Lisez l’en-tête : nom, classe, âge, numéro de dossier, puis les étiquettes (régime, « Majeur », « Émancipé », « PAP », « PAI », « PPS », « Cas particulier », « Démissionnaire »…). « PAP », « PAI », « PPS » et « Aménagement d’épreuve » ne s’affichent qu’avec le domaine « Besoins particuliers », « Émancipé » qu’avec « Situation familiale et pièces ».
3. Onglet « Élève » : état civil, téléphone, courriel, adresse.
4. Onglet « Familles » : jusqu’à trois responsables, avec leurs coordonnées. L’étiquette « Tiers payeur (pensions) » désigne celui qui reçoit les factures. La situation familiale, l’autorité parentale, la profession et « Réside principalement chez » ne s’affichent qu’avec le domaine « Situation familiale et pièces ».
5. Onglet « Scolarité » : classe et régime de l’année, parcours antérieur, suivi de l’année (statut, dates d’arrivée et de sortie, motif, boursier).
6. Onglet « Besoins particuliers » : PAP, PAI, PPS (avec leur date de début), aménagement d’épreuve déjà obtenu. Sans le domaine « Besoins particuliers », l’onglet indique seulement « PAP, PAI, PPS et aménagements d’épreuve : non communiqués avec ton profil ».
7. Cliquez sur « PDF de la fiche » pour la télécharger.

**Où vont les données**

Consulter une fiche ne modifie aucune donnée de l’élève. Une exception à connaître : ouvrir l’onglet « Besoins particuliers » d’un élève dont le dossier contient des données médicales ou des besoins particuliers lisibles par votre profil, ou un onglet qui montre sa situation familiale (« Familles », l’étiquette « Émancipé »…), ajoute une ligne au journal des consultations (table « Journal_acces » : dossier, élève, nature des données, contexte), une fois par session et par élève. Le PDF de la fiche est noté de la même façon. Le PDF est téléchargé sur votre poste ; son nom contient le nom de l’élève. Un clic sur un téléphone ou un courriel ouvre le téléphone ou la messagerie de votre poste. Une adresse de courriel mal formée (par exemple avec « ?bcc= » ou un espace) s’affiche en texte, sans lien : elle pourrait ajouter des destinataires cachés au message. Corrigez-la dans le dossier.

**Bon à savoir**

- L’étiquette « Sans dossier Démarche Numérique » désigne un élève ajouté dans le widget sans dossier de la démarche : toutes ses données ont été saisies dans le widget.
- L’étiquette « n données corrigées » indique que des réponses de la famille ont été corrigées ; le détail est dans la page « Modifications ».
- L’onglet « Besoins particuliers » n’affiche pas le détail médical (antécédents, traitements, allergies).
- Une réponse que votre profil ne lit pas n’est jamais affichée « Non » : elle est absente, ou notée « non communiqué ».
- Le PDF ne reprend que les onglets et les réponses que votre profil peut voir.
- À compléter : la règle de l’établissement sur la conservation et la diffusion des fiches imprimées ou téléchargées.

## La fiche : l’onglet « Vie scolaire »

**À quoi ça sert**

Cet onglet montre et permet de corriger la langue vivante, les options et les autorisations données par la famille (sorties, droit à l’image…). Pour un interne, il rappelle la chambre attribuée.

**Qui y a accès**

Le domaine « Élèves » pour voir. Pour modifier, il faut « Élèves » ou « Vie scolaire » en « Modification ». Sinon les listes sont grisées et le bouton d’enregistrement n’apparaît pas.

**Pas à pas**

1. Ouvrez la fiche d’un élève, puis l’onglet « Vie scolaire ».
2. Choisissez la « Langue vivante » dans la liste.
3. Cochez ou décochez les options.
4. Pour chaque autorisation, choisissez « Oui », « Non » ou « — ».
5. Vérifiez le compteur à côté du bouton : « n modifications non enregistrées ».
6. Cliquez sur « Enregistrer la vie scolaire ».

**Où vont les données**

Chaque changement est rangé dans la table « Corrections_DM » et tracé dans la table « Journal_modifications », avec l’origine « Modification manuelle (vie scolaire) ». La réponse d’origine de la famille reste intacte.

**Bon à savoir**

- Une autorisation marquée « n/c » ne concerne pas cet élève (par exemple « non concerné : externe »).
- Au départ, il n’y a pas de limite au nombre d’options (depuis l’alpha 0.73.13 ; « 0 = pas de limite »), et aucune note ne s’affiche. Si l’administration règle une limite (par exemple 2), la note « Deux options au maximum. » apparaît ; au-delà, elle passe en rouge et l’enregistrement est refusé : décochez une option. Un élève qui avait déjà plus d’options que la limite les garde. L’administration règle la limite (0 = pas de limite) et la liste des langues proposées dans le bloc replié « Réglages (administration) : langues proposées, nombre d’options », sous les options ; enregistrez d’abord la vie scolaire de l’élève si une saisie est en attente.
- Si votre profil voit les pièces de la vie scolaire, elles sont listées en bas de l’onglet, sous « Pièces du dossier scolaire ».
- Tant que vous n’avez pas cliqué sur « Enregistrer la vie scolaire », rien n’est gardé : changer d’élève ou d’onglet fait perdre les choix en cours.

## La fiche : l’onglet « Dossier scolaire »

**À quoi ça sert**

Cet onglet montre, pour un élève, les pièces du dossier d’inscription reçues ou manquantes, rubrique par rubrique, et ses pièces annexes. Un clic ouvre le document numérisé rangé sur le service Fichiers.

**Qui y a accès**

Le domaine « Dossier scolaire », en « Lecture » ou en « Modification », pour voir l’onglet. Le bouton des pièces annexes demande « Modification » sur « Dossier scolaire », « Intendance », « Infirmerie » ou « Vie scolaire ».

**Pas à pas**

1. Ouvrez la fiche d’un élève, puis l’onglet « Dossier scolaire ».
2. Lisez le résumé : « Dossier complet », ou « n pièces reçues sur … » suivi des pièces qui manquent.
3. Parcourez les rubriques et leurs pièces.
4. Dans « Pièces annexes », cliquez sur le nom d’un document suivi de « ↗ » pour l’ouvrir dans un nouvel onglet.
5. Cliquez sur « Voir avec sa classe » pour passer à la page « Dossier scolaire », décrite dans son propre chapitre.
6. Cliquez sur « ＋ Ajouter une pièce annexe » ou « Gérer les pièces annexes » pour compléter.

**Où vont les données**

La consultation n’enregistre rien. Les documents eux-mêmes ne sont pas dans Grist : le widget ne garde qu’un lien vers Fichiers. La saisie des pièces est décrite dans le chapitre « Dossier scolaire ».

**Bon à savoir**

- Le lien n’ouvre le document que si vous avez accès au dossier correspondant sur Fichiers.
- Sous chaque pièce annexe, « Visible par : … » rappelle quels services la voient.
- À compléter : l’organisation des dossiers sur Fichiers et la personne qui en donne l’accès.

## La fiche : « PDF de la fiche »

**À quoi ça sert.** Ce bouton de la fiche élève produit un document PDF de la fiche. Il ne contient que ce que votre profil peut voir.

**Qui y a accès.** Toute personne qui ouvre la fiche (domaine « Élèves »). La partie « Dossier scolaire » n’est ajoutée que si votre profil voit le dossier scolaire.

**Pas à pas.**

1. Ouvrez la fiche d’un élève.
2. Cliquez sur « PDF de la fiche ».
3. Récupérez le fichier nommé « Fiche NOM Prénom ».

**Où vont les données.** Un fichier PDF sur votre poste. Si votre profil lit les colonnes médicales du formulaire (même vides pour cet élève), une ligne est ajoutée au journal des consultations (« Journal_acces »).

**Bon à savoir.**

- Le PDF reprend les rubriques Élève, Familles, Scolarité, Vie scolaire, Besoins particuliers et, selon le profil, Dossier scolaire.
- Le sous-titre rappelle la classe, le régime, le numéro de dossier et la mention « informations visibles avec le profil « … » ».
- Le fichier peut contenir des données de santé : ne le laissez pas sur un poste partagé.

## La fiche : modifier, marquer non venu, réintégrer, retirer

**À quoi ça sert**

Ces boutons, en haut de la fiche, servent à corriger les données d’un élève, à signaler qu’il n’est jamais venu, à le réintégrer, ou à retirer un élève ajouté par erreur.

**Qui y a accès**

Le domaine « Élèves » en « Modification » (par défaut : Administrateur et Secrétariat).

**Pas à pas**

1. Pour corriger : cliquez sur « Modifier les données ». Changez les champs voulus, indiquez si besoin la « Date d’effet d’un changement de classe ou de régime », puis cliquez sur « Enregistrer les modifications ». « Annuler » ferme sans rien garder.
2. Pour un élève qui n’est jamais venu : cliquez sur « Marquer non venu », puis sur « Confirmer : élève non venu ».
3. Pour faire revenir un élève marqué non venu : cliquez sur « Réintégrer l’élève ».
4. Pour un élève ajouté par erreur sans dossier de la démarche : cliquez sur « Retirer cet élève ajouté », puis sur « Confirmer le retrait ».

**Où vont les données**

Les corrections vont dans la table « Corrections_DM », et chaque changement est tracé dans la table « Journal_modifications ». Le retrait d’un élève ajouté supprime sa ligne dans la table « Eleves_hors_demarche » et ses corrections ; le journal en garde la trace.

**Bon à savoir**

- « Marquer non venu » (appelé « Supprimer (élève non venu) » avant l’alpha 0.73.2) ne supprime rien : l’élève passe au statut « Non venu », son dossier reste consultable avec le filtre « Non venus ».
- Saisir une date de sortie suffit à faire passer un élève en « Démissionnaire ». Pour un démissionnaire, la date de sortie est obligatoire.
- Les dates s’écrivent sous la forme jj/mm/aaaa.
- Chaque correction se retrouve, et peut être annulée, dans la page « Modifications ».
- Le formulaire de modification est décrit en détail dans le chapitre sur les modifications et le journal.

## La fiche : le formulaire « Modifier les données »

**À quoi ça sert**

Ce formulaire corrige l’identité, la scolarité, les coordonnées, les responsables et le statut d’un élève. Il sert aussi à noter une démission, une arrivée en cours d’année ou un changement de classe ou de régime.

**Qui y a accès**

Le domaine « Élèves » en « Modification ». Sans ce droit, le bouton « Modifier les données » n’est pas affiché.

**Pas à pas**

1. Ouvrez la fiche de l’élève.
2. Cliquez sur « Modifier les données ».
3. Corrigez les champs voulus dans « Identité », « Scolarité », « Contact élève », « Responsable 1 », « Responsable 2 » ou « Responsable 3 ».
4. Si vous changez la classe ou le régime, vérifiez la « Date d’effet d’un changement de classe ou de régime ». Elle est préremplie à la date du jour.
5. Dans « Statut dans l’établissement », réglez au besoin « Statut » (« Inscrit », « Démissionnaire », « Non venu »), « Date de sortie », « Motif de sortie », « Date d’arrivée (si après la rentrée) » et « Boursier ».
6. Cliquez sur « Enregistrer les modifications ». « Annuler » referme sans rien changer.
7. Lisez le message d’état : « Fiche mise à jour », « Élève sorti de la classe (démissionnaire) », « Élève marqué non venu » ou « Aucun changement ».

**Où vont les données**

Chaque champ modifié donne une ligne dans « Corrections_DM » et une ligne dans « Journal_modifications ». Le dossier d’origine n’est pas touché.

**Bon à savoir**

- Saisir une date de sortie suffit : l’élève devient démissionnaire.
- Pour un démissionnaire, la date de sortie est obligatoire.
- Les dates se saisissent au format jj/mm/aaaa. La date de sortie ne peut pas précéder la date d’arrivée.
- Un motif de sortie sans date de sortie est refusé.
- Une adresse se saisit en trois parties : rue, code postal, commune.
- Remettre un champ à sa valeur d’origine supprime la correction.
- Le widget ne garde qu’une correction par information. Un second changement de classe remplace le premier ; la suite complète reste lisible dans « Modifications ».

# 9. Statistiques

L’espace « Statistiques » réunit les chiffres de l’année, l’effectif sur plusieurs années et les effectifs d’octobre. Il dépend du domaine « Statistiques ».

## L’onglet « Vue d’ensemble »

**À quoi ça sert**

Cette page donne les chiffres clés de l’établissement ou d’une classe, puis une vingtaine de graphiques : classes, régimes, démissions, besoins particuliers, origine géographique, âge, langues, options… Chaque chiffre clé ouvre la liste des élèves concernés.

**Qui y a accès**

Le domaine « Statistiques », en « Lecture » ou en « Modification ». Par défaut, tous les profils l’ont en « Lecture » et l’Administrateur en « Modification ». Sur cet onglet, les deux niveaux donnent la même chose.

**Pas à pas**

1. Depuis l’accueil, ouvrez l’espace « Statistiques ». L’onglet « Vue d’ensemble » est affiché.
2. Pour une seule classe, choisissez-la dans la liste « Tout l’établissement ».
3. Cliquez sur une tuile (« élèves », « internes », « majeurs », « démissions », « cas particuliers », « non venus »…) pour afficher la liste nominative. Cliquez de nouveau, ou sur « Fermer », pour la refermer.
4. Dans une liste, cliquez sur « CSV » ou « PDF » pour la télécharger, ou sur un nom pour ouvrir la fiche.
5. Pour les cas particuliers, choisissez l’ordre : « Dernières saisies d’abord » ou « Par classe ».
6. Dans le graphique « Effectif par classe », cliquez sur une barre : l’annuaire s’ouvre sur cette classe. Dans « Régime », cliquez sur un régime de la légende : l’annuaire s’ouvre sur ce régime.
7. Choisissez « PDF portrait » ou « PDF paysage », puis cliquez sur « PDF de la page ».

**Où vont les données**

Rien n’est enregistré dans Grist. Les fichiers PDF et CSV sont téléchargés sur votre poste. Les listes sont nominatives ; celle des élèves avec PAP, PAI ou PPS indique le dispositif de chacun. La classe choisie est gardée en mémoire par votre navigateur.

**Bon à savoir**

- Les graphiques portent sur les élèves inscrits. Les démissions et les non venus sont comptés à part.
- Les tranches d’âge sont calculées d’après les âges présents. Un lycée garde en général « 14 ans et moins » à « 21 ans et plus » ; un collège ou une formation d’adultes obtient d’autres bornes.
- Avec une classe choisie, les graphiques « Effectif par classe » et « Démissions par classe » disparaissent.
- « Origine sociale » et « Professions des responsables » n’apparaissent que si le formulaire de la démarche demande la profession des responsables, pour un profil qui a le domaine « Situation familiale et pièces », pour tout l’établissement (jamais pour une classe choisie) et à partir de 10 élèves. Une profession citée moins de 5 fois est comptée dans « Autres professions ».
- La tuile « avec PAP, PAI ou PPS », sa liste et le graphique « Besoins éducatifs particuliers » ne s’affichent qu’avec le domaine « Besoins particuliers ».
- Les graphiques imprimés et leur présentation se règlent dans « Modèles de documents », modèle « Statistiques (page complète) ».
- Le graphique « Filles et garçons » (appelé « Civilité » auparavant) compte les filles et les garçons ; « Lien du responsable n°1 » (auparavant « Responsable n°1 ») compte le lien de parenté du premier responsable. Les graphiques sont regroupés par thème (effectifs et régimes, démissions et cas particuliers, besoins particuliers, origine géographique, scolarité, familles), avec un sommaire « Aller à » en tête ; les deux graphiques cliquables (classe, régime) portent la mention « Graphique cliquable ». Le PDF suit le même ordre.
- À compléter : les règles de l’établissement pour la diffusion de listes nominatives téléchargées (majeurs, besoins particuliers, démissionnaires).

## L’onglet « Effectif pluriannuel »

**À quoi ça sert**

Cet onglet compare, mois par mois, les effectifs de l’année en cours à ceux des années précédentes. L’année en cours se calcule toute seule ; les années passées se saisissent à la main, une fois.

**Qui y a accès**

Le domaine « Statistiques ». En « Lecture », on consulte et on imprime. Pour saisir, il faut « Statistiques » en « Modification » ; par défaut, seul le profil Administrateur l’a.

**Pas à pas**

1. Dans « Statistiques », cliquez sur l’onglet « Effectif pluriannuel ».
2. Choisissez l’affichage de la courbe : « Années superposées » ou « Vue linéaire (dans le temps) ».
3. Dans le tableau, tapez l’effectif de fin de mois des années passées. La courbe, la moyenne et le maximum se mettent à jour pendant la saisie.
4. Pour remonter plus loin, cliquez sur « Ajouter l’année … ».
5. Cliquez sur « Enregistrer les effectifs ». « Annuler » abandonne les saisies non enregistrées.
6. Cliquez sur « PDF » pour télécharger la courbe et le tableau.

**Où vont les données**

Les effectifs saisis sont enregistrés dans la table « Parametres_generaux », sur la ligne « effectifs_historiques ». L’année en cours n’y est pas enregistrée : elle est recalculée à chaque affichage. Le PDF est téléchargé sur votre poste. Ces données sont des nombres, sans aucun nom.

**Bon à savoir**

- Le message « Modifications non enregistrées » reste affiché tant que vous n’avez pas enregistré.
- Seuls des chiffres sont acceptés dans les cases.
- Seules les années qui ont des valeurs sont affichées. Pour saisir une année passée, écrivez-la dans la case « Année » (ou laissez la case vide : le widget prend l’année écrite en gris dans la case), puis « Ajouter une année ». ✕ retire une année ; si elle a des valeurs, un second clic confirme. Une année sans aucune valeur n’est pas gardée.
- La ligne de l’année en cours porte la mention « automatique » : elle dépend des dates d’arrivée, de démission et des non venus saisis dans les fiches.
- La valeur d’octobre saisie ici sert de total dans l’onglet « Effectifs d’octobre ».

## L’onglet « Effectifs d’octobre »

**À quoi ça sert**

Cet onglet suit les effectifs au 31 octobre, année après année : le total de l’établissement, puis le détail par classe. Il sert aux comparaisons de rentrée.

**Qui y a accès**

Le domaine « Statistiques ». En « Lecture », on consulte et on imprime. En « Modification » (par défaut : Administrateur), on saisit les années passées, on ajoute ou on retire des années et d’anciennes classes.

**Pas à pas**

1. Dans « Statistiques », cliquez sur l’onglet « Effectifs d’octobre ».
2. Regardez le graphique « Effectif total en octobre », puis « Effectif d’octobre par classe ».
3. Choisissez « Toutes les classes » ou « Une classe » ; dans ce second cas, choisissez la classe dans la liste.
4. Dans le tableau, tapez les effectifs des années passées, classe par classe. La colonne de l’année en cours, marquée « automatique », ne se saisit pas.
5. Pour ajouter une année passée : écrivez-la sous la forme 2019-2020 dans « Année », puis cliquez sur « Ajouter l’année ».
6. Pour garder la trace d’une classe disparue : écrivez son libellé court dans « Classe », puis cliquez sur « Ajouter la classe ».
7. Pour retirer une année ou une ancienne classe : cliquez sur « ✕ » à côté de son nom, puis sur « Confirmer ? » si elle contient des effectifs.
8. Cliquez sur « Enregistrer ». « Annuler » abandonne tout ce qui n’est pas enregistré.
9. Cliquez sur « PDF » (évolution du total) ou sur « PDF du graphique » (détail par classe).

**Où vont les données**

Le détail par classe est enregistré dans la table « Parametres_generaux », sur la ligne « effectifs_octobre_classes ». Les PDF sont téléchargés sur votre poste. Ces données sont des nombres, sans aucun nom.

**Bon à savoir**

- Les petits chiffres en couleur à côté d’une valeur donnent l’écart avec l’année précédente.
- Classe renommée : si le libellé court d’une classe a changé, ses effectifs des années passées restent sous l’ancien nom, parmi les classes qui n’existent plus. « Fusionner avec une classe actuelle » les réunit avec la classe actuelle (second clic pour confirmer, puis enregistrez). La fusion est refusée si les deux ont un effectif la même année. Quand le libellé court est changé dans Administration › Classes, le widget fait ce rangement de lui-même si c’est possible.
- Le total d’une année passée vient de l’onglet « Effectif pluriannuel » (mois d’octobre). S’il diffère de la somme des classes, le bas du tableau affiche « effectif total : … ».
- Retirer une année ou une ancienne classe efface ses effectifs d’octobre. Tant que vous n’avez pas cliqué sur « Enregistrer », « Annuler » les fait revenir.
- Les classes actuelles ne se retirent pas ici : elles viennent de la liste des classes réglée par l’administrateur.
- Avant le 31 octobre, l’année en cours est comptée à la date du jour.
- La saisie ne redessine pas la page : la touche Tab passe à la case suivante.
- Un seul clic sur « ↶ Annuler » (barre du haut) défait l’enregistrement des effectifs d’octobre.

# 10. Tableaux de travail

Un tableau de travail est une liste d’élèves avec des colonnes à remplir, que chaque service compose et partage. L’espace dépend du domaine « Tableaux de travail ».

## La liste des tableaux et les dossiers

**À quoi ça sert**

Un tableau de travail est une liste d’élèves à laquelle on ajoute ses propres colonnes à remplir : retour de documents, liste d’appel, répartition en groupes… Cette page montre tous les tableaux, rangés dans des dossiers.

**Qui y a accès**

Le domaine « Tableaux de travail ». Par défaut : « Modification » pour tous les profils sauf Infirmier, qui n’y a pas accès. En « Lecture », on voit les tableaux ; en « Modification », on en crée, on les range et on gère les dossiers. Un tableau au partage restreint n’apparaît qu’aux profils choisis par son créateur.

**Pas à pas**

1. Depuis l’accueil, ouvrez l’espace « Tableaux de travail ».
2. Cliquez sur un dossier pour l’ouvrir. Le chemin en haut (« Tous les tableaux › … ») permet de remonter.
3. Pour retrouver un tableau, tapez dans « Chercher un tableau… » : la recherche porte sur tous les dossiers.
4. Choisissez l’ordre : « Récents » ou « A → Z ».
5. Pour créer un dossier : tapez son nom dans « Nom du nouveau dossier », puis cliquez sur « Nouveau dossier ».
6. Pour ranger un tableau : faites glisser sa carte sur un dossier, ou sur un élément du chemin en haut.
7. Dans un dossier ouvert : changez son nom puis cliquez sur « Renommer » ; choisissez une couleur ; ou cliquez sur « Supprimer ce dossier », puis sur « Confirmer : supprimer le dossier ».
8. Cliquez sur la carte d’un tableau pour l’ouvrir.

**Où vont les données**

La liste des dossiers et leurs couleurs sont rangées dans la table « Tableaux_travail », sur une ligne réservée nommée « (dossiers des tableaux) ». Le dossier de chaque tableau est rangé sur la ligne de ce tableau.

**Bon à savoir**

- Supprimer un dossier ne supprime aucun tableau : son contenu remonte d’un niveau.
- La pastille de couleur sur une carte indique le profil du créateur du tableau.
- « Partage restreint » signale un tableau réservé à certains profils ; « lecture seule » indique que vous ne pouvez pas le remplir.
- L’ordre « Récents » suit la dernière modification de la composition du tableau, pas la dernière saisie dans ses cases.
- Une barre oblique dans un nom de dossier est remplacée par un tiret.
- Un tableau créé entre-temps par une autre personne apparaît quand vous revenez sur la page, ou après l’un de vos enregistrements (dossier créé, renommé, tableau rangé) ; la recherche et le tri ne relisent pas la liste.

## Créer ou modifier un tableau

**À quoi ça sert**

Cet écran sert à composer un tableau : choisir les élèves, les informations à afficher, et les colonnes à remplir.

**Qui y a accès**

Le domaine « Tableaux de travail » en « Modification ». Pour un tableau au partage restreint, il faut en plus en être le créateur, faire partie des profils autorisés à modifier, ou relever de l’administration.

**Pas à pas**

1. Dans la liste, cliquez sur « ＋ Créer un tableau ici » (ou « … dans « nom du dossier » »). Pour un tableau existant, ouvrez-le puis cliquez sur « Modifier colonnes, élèves et partage ».
2. « Nom du tableau » : donnez un nom.
3. « Rangement et couleur » : choisissez le dossier et la couleur de la carte.
4. « Élèves concernés » : choisissez « Par classe et régime » et cochez les classes et les régimes voulus, ou « Élèves choisis un par un ».
5. Pour des élèves choisis un par un : tapez un nom dans « Ajouter un élève : nom ou prénom… » (la touche Entrée ajoute le premier trouvé), ou ajoutez toute une classe avec « + toute une classe… », puis retirez les élèves non concernés avec « ✕ ».
6. « Informations élève (lecture seule) » : cochez ce qui doit s’afficher (nom, classe, régime, téléphone d’un responsable…).
7. « Colonnes de travail (modifiables) » : donnez un nom à chaque colonne et choisissez son type : « Texte », « Case à cocher », « Nombre », « Liste de choix » ou « Date ». Pour une liste de choix, écrivez les valeurs séparées par des virgules.
8. Cliquez sur « Ajouter une colonne » pour en ajouter, sur « Retirer » pour en enlever une.
9. Au besoin, réglez « Totaux et colonnes calculées (facultatif) » (voir « Totaux et colonnes calculées », plus bas).
10. Cliquez sur « Créer le tableau » ou sur « Enregistrer les modifications ». « Annuler » revient en arrière sans rien garder.

**Où vont les données**

La composition du tableau (nom, élèves, informations, colonnes, dossier, créateur, partage, couleur, et depuis l’alpha 0.73.12 les totaux et colonnes calculées s’il y en a) est enregistrée sur une ligne de la table « Tableaux_travail », avec la date de modification.

**Bon à savoir**

- En « Par classe et régime », ne rien cocher revient à prendre tous les élèves.
- Passer de « Par classe et régime » à « Élèves choisis un par un » reprend les élèves des classes cochées : il ne reste qu’à ajouter ou retirer.
- Seuls les élèves inscrits figurent dans un tableau : un démissionnaire ou un non venu n’y apparaît plus.
- Retirer une colonne de travail efface, à l’enregistrement, tout ce qui y avait été saisi. Aucun message ne le rappelle.
- « Supprimer ce tableau », puis « Confirmer la suppression (récupérable dans la corbeille) », retire le tableau et toutes ses valeurs. La suppression passe par la Corbeille (carte en bas de l’accueil) et peut être annulée avec « ↶ Annuler » : le message affiché après la suppression le rappelle.
- Parmi les informations élève, le groupe « Besoins particuliers » propose PAP, PAI, PPS et aménagement d’épreuve (oui ou non), aux seuls profils qui ont le domaine « Besoins particuliers ». Les réponses de santé et bancaires ne sont jamais proposées ; celles de la situation familiale ne le sont qu’avec le domaine « Situation familiale et pièces ».
- Une colonne sans nom n’est pas enregistrée.

## Le choix d’élèves un par un

**À quoi ça sert**

Plusieurs écrans permettent de désigner des élèves précis, toutes classes confondues : un module de facturation (Intendance › Tarifs) ou un tableau de travail. Le même outil de choix sert partout.

**Qui y a accès**

Les personnes qui peuvent modifier l’écran où il se trouve : domaine « Intendance » en Modification pour les modules de facturation, domaine « Tableaux de travail » en Modification pour les tableaux.

**Pas à pas**

1. Sous « Élèves choisis », cliquez dans le champ « Ajouter un élève : nom ou prénom… ».
2. Tapez au moins deux lettres : jusqu’à huit élèves sont proposés.
3. Cliquez sur un élève, ou appuyez sur Entrée pour ajouter le premier de la liste. Le champ reste prêt pour le suivant.
4. Pour ajouter une classe entière, choisissez-la dans la liste « + toute une classe… ».
5. Pour retirer un élève, cliquez sur le ✕ de sa puce. « Tout retirer » vide la liste.
6. Enregistrez avec le bouton de l’écran où vous êtes.

**Où vont les données**

La liste est enregistrée avec le module de facturation ou le tableau de travail auquel elle appartient (voir ces parties du guide).

**Bon à savoir**

- Seuls les élèves inscrits sont proposés. Un élève déjà dans la liste n’est pas proposé une seconde fois.
- Un élève de la liste qui a quitté l’établissement reste affiché avec la mention « plus inscrit ».
- « Tout retirer » agit sans confirmation.
- Échap vide le champ de recherche.

## Les informations disponibles dans un tableau de travail

**À quoi ça sert**

Un tableau de travail peut afficher, à côté des colonnes à remplir, des informations tirées des dossiers. Voici la liste de celles que le widget propose d’office, rangées comme à l’écran.

| Groupe | Informations |
|---|---|
| Identité | « Nom », « Prénom », « Civilité », « Date de naissance », « Âge », « Majeur », « Nationalité », « N° de dossier » |
| Scolarité | « Classe », « Régime », « Inscription / réinscription », « Langue vivante », « Options », « Établissement d’origine », « Classe d’origine » |
| Contacts | « Téléphone élève », « Email élève », « Code postal », « Commune », « Département », « Responsable 1 », « Lien responsable 1 », « Téléphone responsable 1 », « Email responsable 1 », « Responsable 2 », « Téléphone responsable 2 », « Email responsable 2 » |
| Besoins particuliers | « PAP », « PAI », « PPS », « Aménagement d’épreuve » |
| Vie scolaire | « Sortie sans cours autorisée », « Sortie mercredi après-midi », « Photos scolaires », « Droit à l’image », « Véhiculé », « Adhésion ALESA », « Demande de bourse papier » (ces deux derniers seulement si l’information est reliée à une question du formulaire) |
| Suivi et pensions | « Cas particulier », « Motif du cas particulier », « Date d’arrivée », « Statut », « Boursier », « Mode de paiement (saisi) », « Fille / garçon » |

**Qui y a accès**

Les personnes qui composent un tableau : domaine « Tableaux de travail » en Modification. Les personnes avec qui le tableau est partagé voient les informations choisies.

**Pas à pas**

1. Ouvrez « Tableaux de travail », puis créez ou modifiez un tableau (voir « Créer ou modifier un tableau », plus haut).
2. Cochez les informations à afficher.
3. Enregistrez le tableau.

**Où vont les données**

Seul le choix des informations est enregistré avec le tableau. Les valeurs sont relues dans les dossiers à chaque affichage.

**Bon à savoir**

- Ces informations sont en lecture seule dans le tableau : elles se corrigent sur la fiche de l’élève.
- Elles tiennent compte des corrections saisies dans le widget.
- « Sortie sans cours autorisée » indique « Non concerné » pour les classes auxquelles cette autorisation ne s’applique pas.
- D’autres informations du formulaire peuvent s’ajouter à cette liste quand l’administrateur les relie (Administration › Formulaire).
- Les informations du groupe « Besoins particuliers » (PAP, PAI, PPS, aménagement d’épreuve) ne sont proposées, affichées et exportées qu’aux profils qui ont le domaine « Besoins particuliers ». Il en va de même pour les informations reliées de la situation familiale (situation familiale, autorité parentale, profession, résidence…), avec le domaine « Situation familiale et pièces ». Un tableau qui contient une telle colonne la garde : une personne sans le domaine ne la voit simplement pas, et l’enregistrement du tableau par elle ne la retire pas.
- Si la réponse n’arrive pas alors que votre profil a le domaine (règle saisie dans Grist avant « Compléter l’installation »), la cellule affiche « non communiqué », jamais « Non ».

## Partager un tableau

**À quoi ça sert**

Le créateur d’un tableau choisit qui le voit et qui peut le remplir : tous les profils, ou seulement certains.

**Qui y a accès**

Le créateur du tableau et l’administration. Pour un tableau ancien sans créateur connu, tout profil qui a « Tableaux de travail » en « Modification ».

**Pas à pas**

1. Ouvrez le tableau, puis cliquez sur « Modifier colonnes, élèves et partage ».
2. Dans « Partage », choisissez « Tous les profils qui ont accès aux tableaux de travail » ou « Seulement les profils cochés ci-dessous ».
3. Dans le second cas, cochez pour chaque profil « Voir » ou « Modifier ». Cocher « Modifier » coche aussi « Voir ».
4. Cliquez sur « Enregistrer les modifications ».

**Où vont les données**

Le réglage du partage est enregistré avec la composition du tableau, dans la table « Tableaux_travail ».

**Bon à savoir**

- Le créateur et l’administration gardent toujours l’accès.
- Avec un partage restreint, il faut cocher au moins un profil.
- Ce partage règle ce que le widget affiche. Il ne remplace pas les règles d’accès de Grist : les valeurs de tous les tableaux restent dans la table « Tableaux_valeurs », que toute personne ayant le droit « Tableaux de travail » peut lire en ouvrant le document Grist. Ne rangez donc pas dans un tableau une information qui doit rester confidentielle entre deux personnes.
- À compléter : les consignes de l’établissement sur ce qu’il est permis de noter dans un tableau de travail.

## Remplir un tableau

**À quoi ça sert**

C’est l’écran de saisie : une ligne par élève, les informations en lecture seule à gauche, vos colonnes à remplir à droite. Chaque saisie est enregistrée toute seule.

**Qui y a accès**

Le domaine « Tableaux de travail ». En « Lecture », ou si le tableau vous est partagé pour « Voir » seulement, les cases sont grisées et la mention « Ce tableau t’est partagé en lecture seule. » s’affiche.

**Pas à pas**

1. Ouvrez un tableau depuis la liste.
2. S’il couvre plusieurs classes, choisissez une classe dans les onglets du bas, ou « Toutes ».
3. Pour retrouver un élève, tapez dans « Filtrer les lignes… ».
4. Remplissez une case : texte, nombre, date, case à cocher ou choix dans une liste. La saisie est enregistrée quand vous quittez la case ; la barre affiche « Enregistré à … ».
5. Dans une colonne de texte, de nombre ou de date, la touche Entrée valide et passe à l’élève suivant.
6. Pour un tableau d’élèves choisis un par un, cliquez sur « Élèves (n) » pour ajouter ou retirer des élèves sans quitter le tableau.
7. Cliquez sur « Actualiser » pour voir ce que vos collègues ont saisi entre-temps.

**Où vont les données**

Chaque case remplie est une ligne de la table « Tableaux_valeurs » : le tableau, le numéro de dossier de l’élève, la colonne et la valeur. Les ajouts et retraits d’élèves sont enregistrés aussitôt dans la table « Tableaux_travail ».

**Bon à savoir**

- Dans une colonne « Nombre », une saisie qui n’est pas un nombre n’est pas enregistrée : le bord de la case devient rouge et un message l’explique : « Colonne « … » : écris un nombre (la virgule est acceptée). »
- Les colonnes marquées « (lecture seule) » ne se modifient pas ici : elles viennent de la fiche de l’élève.
- Les valeurs saisies pour un élève retiré du tableau sont gardées ; elles reviennent s’il est remis.
- Les saisies de vos collègues n’apparaissent pas toutes seules : utilisez « Actualiser ».
- Les colonnes d’un tableau peuvent être reprises dans les courriers du publipostage.

## Totaux et colonnes calculées

**À quoi ça sert**

Ajouter à un tableau un peu de calcul, sans en faire un tableur : une ligne de total en bas, des sous-totaux par classe, et des colonnes calculées. Depuis l’alpha 0.73.12. **Par défaut, aucun total** : un tableau existant s’affiche et s’exporte comme avant.

**Qui y a accès**

Le réglage : comme pour modifier le tableau (domaine « Tableaux de travail » en « Modification », et le partage du tableau). Les totaux : toute personne qui voit le tableau.

**Pas à pas**

1. Ouvrez le tableau, puis « Modifier colonnes, élèves et partage ».
2. Dans « Totaux et colonnes calculées (facultatif) », choisissez pour chaque colonne utile un total : « Somme », « Moyenne », « Nombre de cases remplies » ou « Nombre de « oui » ». Somme et moyenne ne sont proposées que pour un nombre (colonne « Nombre », ou l’âge).
3. Cochez « Ajouter un sous-total par classe » si le tableau compte plusieurs classes.
4. Pour une colonne calculée, cliquez sur « Ajouter une colonne calculée » : donnez-lui un nom, choisissez deux colonnes « Nombre » du tableau et « + (somme) » ou « − (différence) », et au besoin son total. Dix au plus.
5. Enregistrez le tableau.

**Où vont les données**

Les réglages sont rangés avec la composition du tableau (table « Tableaux_travail »). Les totaux et les colonnes calculées ne sont pas enregistrés : ils sont recalculés à chaque affichage et à chaque export.

**Bon à savoir**

- **Il n’y a aucune formule à écrire** : tout se choisit dans des listes. Rien n’est envoyé à Grist comme formule, ni écrit comme formule dans un fichier.
- À l’écran, le total porte sur les lignes affichées (onglet de classe et filtre) et le dit : « Total des 12 lignes affichées (2nde B) · filtre « … » ». Il se met à jour après chaque saisie.
- Les sous-totaux s’affichent sur l’onglet « Toutes », après les élèves de chaque classe. Dans ce cas, le tableau ne se trie pas par un clic sur un en-tête (les sous-totaux seraient mêlés aux élèves) ; l’onglet d’une classe se trie comme avant.
- Une colonne calculée ne se saisit pas. Une case vide compte pour 0 ; le résultat reste vide si les deux cases sont vides ou si l’une ne contient pas un nombre. Si une de ses colonnes est retirée ou n’est plus un nombre, la colonne calculée n’est plus affichée, et l’enregistrement demande de la corriger.
- Une information protégée (santé, besoins particuliers…) n’a jamais de total. Si une valeur est « non communiqué » (colonne refusée par Grist à votre profil), le total l’est aussi.
- « Dupliquer » reprend les totaux et les colonnes calculées.

## Imprimer et exporter un tableau

**À quoi ça sert**

Un tableau se télécharge en PDF pour l’affichage ou l’émargement, en Excel avec un onglet par classe, ou en CSV.

**Qui y a accès**

Toute personne qui voit le tableau, en « Lecture » comme en « Modification ».

**Pas à pas**

1. Ouvrez le tableau.
2. Pour un PDF : cochez ou non « une classe par page », puis cliquez sur « PDF ». Si un onglet de classe est choisi en bas, seul cet onglet est imprimé.
3. Pour un classeur : cliquez sur « Excel ». Le fichier contient un onglet « Toutes les classes », puis un onglet par classe.
4. Pour un fichier simple : cliquez sur « CSV ».

**Où vont les données**

Les fichiers sont téléchargés sur votre poste, sous le nom du tableau. Ils contiennent les informations élève choisies et les valeurs saisies. Pour le fichier Excel, le widget charge d’abord un outil publié avec lui (même site que le widget, contenu vérifié), puis fabrique le fichier sur votre poste ; le contenu du tableau n’est envoyé nulle part.

**Bon à savoir**

- Dans le PDF et le fichier Excel, une case cochée est notée « X ». Dans le CSV, elle est notée « Oui ».
- Dans le CSV, une valeur qui commence par =, +, - ou @ reçoit une apostrophe devant (sauf un nombre, comme « -12,50 », et un numéro français « +33 … », écrit « 0… ») : c’est une protection contre les formules piégées (voir « Les documents PDF »). Le fichier Excel n’en met pas : il écrit toutes les valeurs comme du texte, jamais comme des formules.
- Le PDF, le fichier Excel et le CSV sortent le même contenu : la classe de l’onglet affiché, sinon toutes les classes. Aucun export ne tient compte du filtre des lignes.
- Des lignes et des colonnes vides, à remplir à la main, peuvent être ajoutées au PDF dans « Modèles de documents », modèle « Tableaux de travail ».
- Le CSV et le fichier Excel portent le même nom (depuis l’alpha 0.73.13) : les signes et les espaces du titre deviennent « _ ». « Essai: tableau » donne « Essai_tableau.csv » et « Essai_tableau.xlsx ».
- Si le fichier Excel ne peut pas être créé, un message propose d’utiliser le CSV.
- Avec des totaux (depuis l’alpha 0.73.12), les trois fichiers ont les mêmes totaux, écrits comme des valeurs, en dernière ligne, et les mêmes sous-totaux par classe. Ils portent sur toutes les lignes exportées, pas sur le filtre. Dans le PDF, les sous-totaux sont en gras et le total est en bas du dernier tableau. Dans Excel, la ligne de total reste hors du filtre automatique ; la feuille « Toutes les classes » d’un tableau à sous-totaux n’a pas de filtre automatique. Sans total, les fichiers sont les mêmes qu’avant.
- Un fichier téléchargé sort du widget : il n’est plus protégé par les droits de Grist. À compléter : la consigne de l’établissement pour le rangement et la suppression de ces fichiers.

# 11. Secrétariat : FREGATA et journal des modifications

Ce chapitre décrit deux pages de l’espace « Secrétariat » : « Synchronisation FREGATA », qui compare les dossiers à l’export de FREGATA, et « Modifications », le journal de tout ce qui a été corrigé. Elles dépendent des domaines « FREGATA » et « Journal des modifications ».

Informations à fournir par l’établissement :

- À compléter : la manière de produire l’export « Apprenants » dans FREGATA, et la personne qui s’en charge.
- À compléter : les personnes à prévenir par courriel quand une donnée change (agent comptable, autre service).
- À compléter : l’adresse de la messagerie de l’établissement, si ce n’est pas celle qui est proposée d’office.

## Synchronisation FREGATA : importer l’export « Apprenants »

**À quoi ça sert**

Cette page compare les dossiers d’inscription avec la liste des apprenants de FREGATA. L’import apporte au widget la dernière liste. Le widget montre ensuite les différences entre les deux.

**Qui y a accès**

Le domaine « FREGATA » ouvre la page. En « Lecture », l’import est désactivé : on consulte seulement. En « Modification », on peut importer.

**Pas à pas**

1. Ouvrez l’espace « Secrétariat », puis « Synchronisation FREGATA ».
2. Cliquez sur « Importer un export FREGATA (.csv) ».
3. Choisissez le fichier exporté de FREGATA sur votre ordinateur.
4. Attendez le message d’état « … apprenants importés ». Si le fichier contient moins de la moitié des apprenants de l’import en place (qui en compte au moins 20), rien n’est importé : un cadre rouge l’indique, avec « Remplacer quand même l’import en place » et « Abandonner cet import ».
5. Lisez la ligne placée à côté du bouton : « Dernier import : », suivi du nom du fichier, du nombre d’apprenants et de la date.
6. Regardez les quatre chiffres : « élèves rapprochés », « seulement dans DN », « seulement dans FREGATA », « anomalies à traiter ».

**Où vont les données**

Le contenu du fichier est rangé dans la table Grist « Fregata_import », avec la date de l’import et le nom du fichier. Le fichier lui-même reste sur votre ordinateur.

**Bon à savoir**

- Chaque import remplace entièrement le précédent. Seul un fichier beaucoup plus court que le précédent demande une confirmation. **Un import ne s’annule pas** (depuis l’alpha 0.73.13) : l’ancien contenu n’est pas copié dans la « Corbeille », et « ↶ Annuler » ne défait pas un import. En cas d’erreur, réimportez le bon fichier. La page le rappelle sous le bouton : « Avant d’importer : L’ancien import sera remplacé et cet import ne pourra pas être annulé : en cas d’erreur, réimporte le bon fichier. » Les colonnes nouvelles qu’apporte un export sont ajoutées à part, par le propriétaire du document (chapitre 17).
- Les colonnes dont le titre contient « IBAN », « BIC », « Banque » ou « Bureau » ne sont pas importées. La page le rappelle : « Les coordonnées bancaires ne sont pas importées. »
- Le fichier doit contenir les colonnes « Nom » et « Date naiss. ». Sinon le widget répond : « Import impossible : ce fichier ne ressemble pas à un export « Apprenants » de FREGATA ». Les autres colonnes attendues et absentes du fichier sont nommées dans un bandeau jaune après l’import : l’import se fait quand même, et les informations correspondantes restent vides.
- Depuis l’alpha 0.73.2, les sorties et les arrivées saisies dans FREGATA ne sont plus reportées d’office : elles attendent dans une liste, à appliquer en deux clics (voir plus bas).
- Les décisions déjà prises sur les écarts sont conservées d’un import à l’autre.

## Synchronisation FREGATA : traiter les écarts

**À quoi ça sert**

Pour chaque élève, le widget liste les informations qui diffèrent entre le dossier et FREGATA. Vous décidez, ligne par ligne, quoi faire de chaque différence. Rien n’est modifié dans FREGATA : le widget ne fait que noter ce qui reste à y corriger.

**Qui y a accès**

Le domaine « FREGATA ». En « Lecture », on voit les écarts et on peut filtrer ; les boutons de décision sont désactivés, y compris « Voir la fiche ». En « Modification », tous les boutons sont actifs. Pour qu’une correction soit acceptée, les règles Grist proposées par le widget demandent aussi le droit « Modification » sur l’un des domaines « Élèves », « Vie scolaire » ou « Intendance ».

**Pas à pas**

1. Choisissez un onglet : « À traiter », « À corriger dans FREGATA », « Laissées telles quelles », « Corrigées autrement » ou « Tout ».
2. Si besoin, filtrez avec « Toutes les classes » et « Tous les écarts ».
3. Lisez la carte d’un élève. Chaque ligne donne l’« Écart », la valeur « Démarche Numérique », la valeur « FREGATA » et la « Décision ».
4. Si FREGATA a raison, cliquez sur « Corriger DN avec FREGATA ».
5. Si aucune des deux valeurs n’est bonne, cliquez sur « Autre valeur… », saisissez la valeur, puis « Enregistrer dans DN ». « Annuler » referme la saisie.
6. Si le dossier a raison et que FREGATA doit être corrigé, cliquez sur « À corriger dans FREGATA ».
7. Si l’écart est sans importance, cliquez sur « Laisser tel quel ».
8. Pour revenir sur une décision, ouvrez l’onglet correspondant et cliquez sur « Rouvrir ».
9. Pour vérifier un élève, utilisez « Voir la fiche » ou « Modifier l’élève » en tête de sa carte.

Certaines lignes proposent un bouton particulier :

- « Ajouter dans DN (responsable 1, 2 ou 3) » : un responsable connu de FREGATA manque dans le dossier.
- « Réintégrer l’élève » : l’élève est noté « non venu » alors qu’il figure dans FREGATA.
- « Marquer non venu » : l’élève a un dossier accepté mais ne figure pas dans FREGATA.
- « Intégrer l’élève » : l’apprenant figure dans FREGATA mais n’a pas de dossier (voir plus bas).

**Où vont les données**

- Une correction va dans la table « Corrections_DM » et laisse une ligne dans « Journal_modifications ».
- « Laisser tel quel » et « À corriger dans FREGATA » vont dans la table « Anomalies_decisions », avec votre nom et la date.

**Bon à savoir**

- Sous le nom de l’élève, « rapproché sur… » indique comment le widget a reconnu l’élève : nom et date de naissance, prénom et date de naissance, nom et prénom, ou ressemblance du nom à la même date de naissance. Vérifiez ce dernier cas.
- Les informations comparées sont : nom, prénom, civilité, date et commune de naissance, classe, régime, langue vivante, téléphone, courriel, code postal, les deux responsables légaux de FREGATA, la sortie, l’arrivée et l’état d’immatriculation.
- La classe n’est comparée que si les codes de division FREGATA sont saisis dans Administration › Classes.
- Pour le code postal et l’état d’immatriculation, le widget ne propose pas de correction : seulement « Laisser tel quel » ou « À corriger dans FREGATA ».
- Une date se saisit au format jj/mm/aaaa.
- Une décision vaut pour les deux valeurs affichées. Si l’une des deux change ensuite, l’écart revient dans « À traiter ».
- « Marquer non venu » et « Marquer démissionnaire » demandent un second clic (« Confirmer : non venu », « Confirmer : démissionnaire »). L’élève n’est pas effacé : il passe au statut « Non venu », et « Réintégrer l’élève » le remet.
- Toute correction se retrouve dans la page « Modifications », où elle peut être annulée.

## Synchronisation FREGATA : sorties et arrivées

**À quoi ça sert**

Quand FREGATA indique une date de sortie, l’élève devient démissionnaire dans le widget. Quand FREGATA indique une entrée en formation après la rentrée, la date d’arrivée est enregistrée. Cela évite de saisir deux fois les mouvements d’élèves.

**Qui y a accès**

Le domaine « FREGATA » en « Modification ». Les règles Grist proposées par le widget demandent aussi « Modification » sur « Élèves », « Vie scolaire » ou « Intendance ».

**Pas à pas**

1. Importez l’export FREGATA. Un bandeau jaune annonce « … sortie(s) ou arrivée(s) saisie(s) dans FREGATA ne sont pas encore reportées » et en donne la liste : élève, classe, mouvement, valeur FREGATA, remarque.
2. Relisez la liste. Les mouvements marqués « à traiter un par un » (élève rapproché par ressemblance du nom, date de sortie mal écrite) ne seront pas appliqués d’un bloc.
3. Cliquez sur « Appliquer ces n mouvement(s) », puis de nouveau sur « Confirmer : appliquer n mouvement(s) ».
4. Lisez le message d’état : « … sortie(s) ou arrivée(s) FREGATA appliquée(s) ». « ↶ Annuler » permet de revenir en arrière.
5. Pour refuser un mouvement, cliquez sur « Laisser tel quel » sur sa ligne : il quitte la liste.
6. Pour les autres, sur la ligne, utilisez « Marquer démissionnaire » (second clic de confirmation) ou « Enregistrer l’arrivée ».

**Où vont les données**

Dans « Corrections_DM » (statut, date et motif de sortie, date d’arrivée) et dans « Journal_modifications ».

**Bon à savoir**

- Rien n’est reporté sans votre clic. Si les sorties dépassent 15 % des élèves inscrits (au moins 10), le bandeau l’annonce en rouge : vérifiez que le fichier est bien l’export de cette année. Le bouton devient « Appliquer quand même ces n mouvement(s) », toujours avec un second clic.
- Les élèves touchés se retrouvent ensuite dans la page « Modifications ».
- La date de rentrée qui sert de repère se règle dans Administration › Année scolaire.
- Une démission ou une arrivée enregistrée de cette façon figure ensuite parmi les changements importants de l’accueil et des statistiques, avec la date de saisie et son auteur.

## Synchronisation FREGATA : intégrer un élève sans dossier

**À quoi ça sert**

Un apprenant peut exister dans FREGATA sans avoir rempli de dossier d’inscription. Cette fonction crée sa fiche dans le widget à partir de FREGATA. L’élève apparaît alors dans les listes comme les autres.

**Qui y a accès**

Le domaine « FREGATA » en « Modification », avec « Modification » sur « Élèves », « Vie scolaire » ou « Intendance » d’après les règles Grist proposées. Le retrait se fait depuis la fiche de l’élève.

**Pas à pas**

1. Dans l’onglet « À traiter », repérez la ligne « Présence dans Démarche Numérique » avec le message « Apprenant présent dans FREGATA mais sans dossier Démarche Numérique ».
2. Cliquez sur « Intégrer l’élève ».
3. Choisissez la « Classe ». Elle est obligatoire.
4. Vérifiez le « Régime ».
5. Si l’élève est arrivé après la rentrée, saisissez la date dans « Arrivée » (jj/mm/aaaa).
6. Cliquez sur « Intégrer ». « Annuler » referme sans rien créer.
7. Pour revenir en arrière, ouvrez la fiche de l’élève et cliquez sur « Retirer cet élève ajouté », puis « Confirmer le retrait ».

**Où vont les données**

Une ligne dans la table « Eleves_hors_demarche », une correction par information reprise dans « Corrections_DM », et les lignes correspondantes dans « Journal_modifications ».

**Bon à savoir**

- Sont repris de FREGATA : nom, prénom, civilité, date et commune de naissance, classe, régime, téléphone, courriel, langue vivante, ainsi que le nom, le prénom et le lien du premier responsable.
- Le téléphone et le courriel du responsable, et le second responsable, ne sont pas repris à ce moment. Ils reviennent comme écarts à traiter.
- La fiche de l’élève porte la mention « sans dossier Démarche Numérique ».
- Le retrait efface la fiche et toutes ses corrections. Le journal en garde la trace. Juste après, le bouton « ↶ Annuler » de la barre peut encore le défaire.
- Le premier élève intégré après un retrait peut recevoir le numéro de l’élève retiré : dans « Modifications », vérifiez l’élève concerné par les anciennes lignes.

## Synchronisation FREGATA : la liste des corrections à faire dans FREGATA

**À quoi ça sert**

Les écarts marqués « À corriger dans FREGATA » forment une liste de travail. Vous pouvez la télécharger pour corriger FREGATA ensuite, ou la transmettre à la personne qui le fait.

**Qui y a accès**

Le domaine « FREGATA », en « Lecture » comme en « Modification ».

**Pas à pas**

1. Ouvrez l’onglet « À corriger dans FREGATA ».
2. Cliquez sur « Télécharger la liste pour FREGATA (CSV) ».
3. Ouvrez le fichier avec un tableur.
4. Une fois FREGATA corrigé, importez un nouvel export : les écarts résolus disparaissent.

**Où vont les données**

Un fichier « Corrections_a_faire_FREGATA.csv » est téléchargé sur votre ordinateur. Il contient l’élève, la classe, l’information, les deux valeurs, la date du signalement et son auteur.

**Bon à savoir**

- Le fichier contient des données personnelles d’élèves. Rangez-le et supprimez-le comme tout document nominatif.
- Le bouton n’apparaît que dans cet onglet.

## Modifications : consulter le journal

**À quoi ça sert**

La page « Modifications » montre l’historique de toutes les corrections : qui a changé quoi, quand, avec la valeur d’avant et la valeur d’après. Elle sert à contrôler, à expliquer un changement et à en rendre compte.

**Qui y a accès**

Le domaine « Journal des modifications » ouvre la page. En « Lecture », on peut chercher, cocher des lignes et télécharger. Les boutons « Signaler », « Annuler », « Archiver la sélection », « Désarchiver la sélection » et « Archiver les modifications en cours » demandent « Modification ». Dans les profils créés d’office par le widget, seul le profil « Administrateur » a ce niveau.

**Pas à pas**

1. Ouvrez l’espace « Secrétariat », puis « Modifications ».
2. Lisez les trois chiffres : « corrections actives », « élèves concernés », « modifications en cours non signalées ».
3. Choisissez l’onglet « Modifications en cours » ou « Archives ».
4. Tapez un nom, un champ ou un auteur dans « Rechercher (élève, champ, auteur…) ».
5. Lisez les colonnes : « Date et heure », « Par », « Élève », « Champ », « Avant », « Après », « Effet le », « Origine », « Signalé ».
6. Pour garder une copie, cliquez sur « Télécharger (CSV) ».

**Où vont les données**

La consultation n’enregistre rien. « Télécharger (CSV) » crée le fichier « Journal_modifications.csv » sur votre ordinateur, avec les lignes affichées à ce moment (onglet et recherche compris).

**Bon à savoir**

- La date et l’auteur sont posés par Grist, pas par la personne. La page l’indique : « La date et l’auteur sont enregistrés automatiquement par Grist. »
- La colonne « Origine » dit d’où vient le changement : fiche de l’élève, écart FREGATA, annulation…
- Depuis l’alpha 0.73.3, le journal ne recopie plus le montant de la bourse, la remise maladie, les notes de pension ni les commentaires de l’intendance : il note « modifié (détail dans Pensions) », « bourse saisie », « note saisie ». Le détail reste dans Pensions, réservé au domaine « Intendance ».
- Le fichier téléchargé contient des données personnelles.

## Modifications : annuler une correction

**À quoi ça sert**

Annuler une correction remet l’information à la valeur du dossier d’origine. C’est le moyen de rattraper une erreur de saisie.

**Qui y a accès**

Le domaine « Journal des modifications » en « Modification ». Les règles Grist proposées par le widget demandent aussi « Modification » sur « Élèves », « Vie scolaire » ou « Intendance ».

**Pas à pas**

1. Dans « Modifications en cours », retrouvez la ligne à annuler.
2. Cliquez sur « Annuler », en rouge au bout de la ligne.
3. Vérifiez qu’une nouvelle ligne apparaît, avec l’origine « Annulation : retour à la valeur Démarche Numérique ».

**Où vont les données**

La correction est retirée de « Corrections_DM ». Une ligne d’annulation est ajoutée à « Journal_modifications ».

**Bon à savoir**

- L’annulation agit dès le premier clic, sans demande de confirmation.
- Le bouton n’existe que sur la dernière modification d’une information, et seulement si la correction est encore active.
- L’annulation revient à la valeur du dossier d’origine, pas à la valeur précédente.
- La ligne d’origine reste dans le journal : rien n’est effacé de l’historique.

## Modifications : signaler un changement par courriel

**À quoi ça sert**

Certains changements doivent être portés à la connaissance d’un autre service. Le widget prépare un courriel qui résume le changement. Vous le relisez et vous l’envoyez depuis votre messagerie.

**Qui y a accès**

Le domaine « Journal des modifications » en « Modification ».

**Pas à pas**

1. Sur une ligne, cliquez sur « Signaler ». Le widget prend aussi les autres lignes du même changement (même élève, même origine, à moins de deux minutes).
2. Ou bien cochez plusieurs lignes, puis cliquez sur « Signaler la sélection ».
3. Dans la fenêtre « Signaler le changement », remplissez « À (séparer les adresses par des virgules) » et, si besoin, « Copie ».
4. Relisez « Objet » et « Message ». Vous pouvez les modifier.
5. Cochez « Mémoriser ces destinataires (pour toi seulement) et l’adresse du Bnum (pour tous) pour les prochains signalements » si ce sont toujours les mêmes.
6. Dans « 1. Ouvrir le message prérempli », cliquez sur « Ouvrir dans Mél (Bnum) » ou sur « Ouvrir avec ma messagerie ». À côté du bouton du Bnum, le widget affiche le site qui va s’ouvrir (« → mel.din.developpement-durable.gouv.fr »). Avec le réglage de départ (« Court »), le message ouvert dans le Bnum ne contient ni le nom de l’élève ni le détail du changement : si les destinataires en ont besoin, cliquez sur « Copier le message complet » et collez-le dans le courriel.
7. Dans votre messagerie, relisez puis envoyez le message.
8. Revenez au widget et cliquez sur « Marquer comme signalé ».

Si le message s’ouvre mal :

1. Changez « Affichage » : « Fenêtre de rédaction autonome » ou « Page de rédaction simple ».
2. Vérifiez « Adresse du Bnum ».
3. Sinon, utilisez « Secours : créer le mail à la main dans le Bnum » : « Ouvrir le Bnum », puis « Copier les destinataires », « Copier l’objet » et « Copier le message », et collez chaque élément à sa place.

**Où vont les données**

- Le widget n’envoie aucun courriel lui-même. Le message part de votre messagerie, sous votre nom.
- « Marquer comme signalé » écrit la date et les destinataires sur les lignes du journal (colonne « Signalé »).
- Les destinataires mémorisés, l’adresse de la messagerie, le mode d’affichage, le contenu mis dans le lien du webmail et la liste des webmails autorisés sont rangés dans la table « Parametres_generaux ».

**Bon à savoir**

- Le message affiché dans la fenêtre contient le nom de l’élève, sa classe, l’information changée, l’ancienne et la nouvelle valeur. Le message ouvert dans le webmail n’en contient que la classe (ou le nombre d’élèves et leurs classes), sauf si le réglage « Contenu mis dans le lien du webmail » est sur « Complet » ; « Ouvrir avec ma messagerie » prend toujours le message complet. Vérifiez les destinataires avant d’envoyer.
- Si vous fermez la fenêtre sans cliquer sur « Marquer comme signalé », la ligne reste « non signalée », même si le courriel est parti.
- L’adresse de la messagerie et les destinataires ne sont mémorisés qu’au clic sur « Marquer comme signalé », et seulement si la case « Mémoriser » est cochée. Le mode d’affichage, lui, est toujours retenu.
- Les destinataires mémorisés sont propres à chaque personne. Tant que vous n’avez pas mémorisé les vôtres, le widget propose les anciens destinataires communs. L’adresse du Bnum, elle, vaut pour tout le monde.
- L’adresse du Bnum doit commencer par « https:// ». Une autre adresse est ignorée : le widget garde l’adresse d’origine et écrit « adresse saisie refusée » à côté du bouton.
- **Réglages de la messagerie.** En haut de la page, le bloc replié « Réglages de la messagerie (pour tous) » est montré aux profils qui modifient le journal, même si le journal est vide. Il règle le nom du webmail affiché sur le bouton, son adresse, le nombre d’adresses par courriel groupé du publipostage, la signature ajoutée à la fin des messages, et la case « Pas de webmail : ne proposer que la messagerie de l’ordinateur ». « Enregistrer ces réglages » vaut pour tout le monde. Dans ce guide, « Mél (Bnum) » et « Bnum » sont les noms de départ : votre écran porte le nom réglé. Le choix « Affichage » de la fenêtre n’est pas enregistré par ce bloc : il l’est par « Marquer comme signalé ».
- **Contenu mis dans le lien du webmail.** Réglage du même bloc. « Court » (au départ) : le message ouvert dans le webmail dit seulement « Changement dans le dossier d’un élève de 2nde B : voir le journal des modifications du widget », sans nom ni détail ; le message complet reste affiché dans la fenêtre « Signaler le changement », avec le bouton « Copier le message complet » si vous voulez le coller dans le courriel. « Complet » : l’objet et le message entiers, comme avant. « Ouvrir avec ma messagerie » prend toujours le message complet. Les courriels du publipostage ne sont pas concernés.
- **Webmails autorisés.** Liste réglée par le **propriétaire du document** Grist (depuis l’alpha 0.73.13), en bas du même bloc (un nom de site par ligne, par exemple webmail.exemple.fr ; vingt au plus). Lui seul voit le bouton « Enregistrer la liste des webmails autorisés » ; les autres profils qui voient le bloc, Administrateur compris, la lisent sans pouvoir la changer (« Seul le propriétaire du document peut changer cette liste. »), et une règle Grist refuse leur écriture. À la première ouverture de la page, la liste peut s’afficher un instant en lecture avant de devenir modifiable pour le propriétaire. Vide au départ : toute adresse https est acceptée, et un conseil le rappelle à l’administration. L’administration règle toujours l’adresse du webmail, mais seulement parmi ceux de la liste. Remplie : seuls ces webmails s’ouvrent ; pour tout autre site, les boutons du webmail sont grisés et un message explique pourquoi, dans « Signaler le changement » comme dans les courriels du publipostage. « Ma messagerie » reste possible. Le nom doit être exactement celui de la liste : « webmail.exemple.fr.autre-site.com » n’est pas « webmail.exemple.fr ».
- Une adresse de destinataire mal formée est laissée hors du message ; la fenêtre la liste en rouge (« Adresse non reconnue, laissée hors du message »). La forme « Nom <adresse> », copiée d’une messagerie, est acceptée.
- L’objet et le message passent dans l’adresse qui ouvre le webmail : c’est le seul moyen de préremplir le message. Cette adresse est chiffrée (https) et va directement au serveur de votre messagerie, mais elle peut rester dans l’historique du navigateur et dans les journaux de ce serveur : c’est pourquoi, au départ, elle ne contient qu’un message court (réglage « Contenu mis dans le lien du webmail »).
- Il faut au moins un destinataire. Sinon le widget répond : « Indique au moins un destinataire. »
- Si « Signalement impossible » s’affiche après « Marquer comme signalé », fermez la fenêtre et regardez la colonne « Signalé » : les lignes ont pu être marquées, seul l’enregistrement de vos réglages de messagerie a échoué.
- À compléter : la liste des changements que l’établissement demande de signaler, et à qui.

## Modifications : archiver

**À quoi ça sert**

L’archivage vide la liste « Modifications en cours » pour repartir d’une liste propre, par exemple après avoir tout reporté dans FREGATA. Les lignes ne sont pas effacées : elles passent dans l’onglet « Archives ».

**Qui y a accès**

Le domaine « Journal des modifications » en « Modification ».

**Pas à pas**

1. Ouvrez l’onglet « Modifications en cours ».
2. Regardez la mention à gauche du bouton : elle indique s’il reste des « anomalies FREGATA encore à traiter ».
3. Cliquez sur « Archiver les modifications en cours » pour tout archiver. Pour n’archiver que certaines lignes, cochez-les puis cliquez sur « Archiver la sélection ». Dans l’onglet « Archives », cochez des lignes puis « Désarchiver la sélection » pour les remettre en cours. Ces actions s’annulent avec « ↶ Annuler ».
4. Le bouton devient rouge : « Confirmer l’archivage des … lignes ». Cliquez de nouveau.
5. Retrouvez les lignes dans l’onglet « Archives », avec la colonne « Archivé le ».

**Où vont les données**

La date d’archivage est écrite sur chaque ligne de « Journal_modifications ».

**Bon à savoir**

- L’archivage porte sur toutes les lignes en cours. Ni la sélection ni la recherche ne le limitent.
- Le widget ne propose pas de bouton pour désarchiver.
- Archiver n’annule aucune correction : les corrections restent appliquées.

# 12. Secrétariat : dossier scolaire, examens, discipline et courriers

Ce chapitre décrit les autres pages de l’espace « Secrétariat » : le dossier scolaire (pièces numérisées), l’inscription aux examens, les aménagements d’épreuve, le conseil de discipline, les modèles de documents, le publipostage et les candidatures des parents.

Informations à fournir par l’établissement :

- À compléter : qui prépare les conseils de discipline, qui signe, et où sont classés les courriers envoyés.
- À compléter : le dossier de Fichiers où sont rangés les scans du dossier d’inscription, et qui y a accès.
- À compléter : la durée de conservation des conseils de discipline, des pièces du dossier scolaire et des aménagements d’épreuve.
- À compléter : la messagerie utilisée pour les courriels aux familles (Mél ou autre), et ce qu’elle conserve des messages envoyés.

## Dossier scolaire : dossiers des élèves

**À quoi ça sert**

Le dossier d’inscription papier est numérisé et rangé sur Fichiers. Cette page montre, pour chaque élève, une pastille par pièce : reçue, à vérifier, non conforme, manquante… Un clic ouvre le document, ou permet de compléter la pièce.

**Qui y a accès**

Le domaine « Dossier scolaire » ouvre la page et montre tout le dossier. En Lecture, vous consultez et ouvrez les documents. Pour compléter une pièce, il faut « Dossier scolaire » en Modification, ou le domaine du service de la pièce en Modification (Intendance, Infirmerie ou Vie scolaire) : chaque service complète alors ses propres pièces.

Par défaut : Administrateur et Secrétariat en Modification ; Direction en Lecture.

**Pas à pas**

1. Ouvrez l’espace « Secrétariat », puis « Dossier scolaire ». Restez sur l’onglet « Dossiers des élèves ».
2. Choisissez une classe dans les intercalaires, ou « Toutes les classes ». Chaque intercalaire indique le nombre de dossiers complets.
3. Filtrez si besoin : « Chercher un élève… », les rubriques (un clic masque ou montre une rubrique), « Dossiers incomplets seulement ».
4. Pour ouvrir un document, laissez « Ouvrir les documents » choisi et cliquez sur la pastille.
5. Pour compléter, cliquez sur « Compléter le dossier », puis sur une pastille. Une fenêtre s’ouvre.
6. Dans la fenêtre, choisissez l’état : « À traiter », « Reçue », « À vérifier », « Non conforme », « Manquante », « Non concerné ».
7. Collez dans « Lien de partage du document (Fichiers) » le lien copié depuis Fichiers. « Ouvrir ↗ » permet de le tester.
8. Remplissez si besoin « Valable jusqu’au » et « Note ».
9. Cliquez sur « Enregistrer ». La touche Entrée enregistre et ouvre la même pièce pour l’élève suivant ; Échap ferme la fenêtre.
10. « PDF des pièces manquantes » et « CSV » donnent le bilan des élèves affichés.

**Où vont les données**

- Le lien, l’état, la date de validité et la note sont enregistrés dans la table Grist « Dossier_scolaire », avec la date et l’auteur de la modification.
- Les documents eux-mêmes restent sur Fichiers : le widget ne garde que leur lien de partage.
- Le PDF et le CSV sont des fichiers téléchargés.

**Bon à savoir**

- Le lien doit commencer par « https:// » : copiez le lien de partage depuis Fichiers.
- Coller un lien alors qu’aucun état n’est choisi passe la pièce à « Reçue ».
- Une pièce reçue dont la date de validité est passée compte comme « Non conforme ». Elle est signalée comme bientôt expirée 30 jours avant.
- Une pièce peut être « non concernée » d’office, selon ses règles (par exemple : élèves véhiculés seulement). Un état choisi à la main remplace cette règle.
- « Effacer » vide la pièce : elle revient à son état de départ (« À traiter », ou « non concernée » selon ses règles).
- Sur une pastille qui ouvre un document, le clic droit ouvre la fenêtre de saisie.
- Pendant une saisie en série, les pièces saisies au même moment par une autre personne apparaissent à chaque enregistrement, comme avant : une pièce qu’elle vient de créer est modifiée, pas créée une seconde fois (à partir de votre deuxième enregistrement depuis l’ouverture du widget ; au premier, le widget décide d’après la liste lue à l’ouverture de la page). Ses pièces annexes apparaissent au plus tard à l’enregistrement qui suit 30 secondes, ou en rouvrant la page.
- Les pièces saisies avant l’alpha 0.63 (suivi des pensions, documents de l’infirmerie) s’affichent déjà. Le bouton « Ranger ces pièces dans le dossier » les recopie dans le dossier scolaire.
- Le droit d’ouvrir le document sur Fichiers ne dépend pas du widget. À compléter : qui peut ouvrir les liens de partage du dossier de Fichiers.

## Dossier scolaire : pièces annexes

**À quoi ça sert**

Les documents qui ne sont pas dans la liste des pièces (jugement de garde, notification MDPH, PAP…) se rangent dans les pièces annexes de l’élève, avec leur lien de partage.

**Qui y a accès**

Pour voir une annexe : le domaine « Dossier scolaire », ou le service à qui l’annexe est montrée. Pour ajouter une annexe : « Dossier scolaire » en Modification, ou Intendance, Infirmerie ou Vie scolaire en Modification (vous ne choisissez alors que votre service).

**Pas à pas**

1. Dans la page « Dossier scolaire », cliquez sur le trombone au bout de la ligne de l’élève. Depuis la fiche élève, onglet « Dossier scolaire », cliquez sur « ＋ Ajouter une pièce annexe » ou « Gérer les pièces annexes ».
2. Un panneau s’ouvre à droite. Remplissez « Nom du document » (des noms sont proposés), « Lien de partage », « Qui peut la voir ? » et, si besoin, « Note ».
3. Cliquez sur « Ajouter la pièce ». Entrée fait de même.
4. Pour corriger une annexe, cliquez sur « Modifier », puis « Enregistrer les changements » ou « Annuler ».
5. Pour en retirer une, cliquez sur « Retirer », puis confirmez avec « Retirer » ou renoncez avec « Garder ».
6. Fermez avec ✕ ou Échap.

**Où vont les données**

Dans la table Grist « Dossier_scolaire », une ligne par annexe : nom, lien, service qui la voit, note, date et auteur.

**Bon à savoir**

- Un lien collé sans nom propose le nom du fichier.
- Depuis l’alpha 0.73.3, le nom du document limite « Qui peut la voir ? », selon les décisions de l’établissement : une pièce de la situation familiale ou d’identité (jugement, livret de famille, carte d’identité, passeport, titre de séjour, acte de naissance…) reste au secrétariat ou à la vie scolaire (la vie scolaire depuis l’alpha 0.73.4) ; un PAP, PAI, PPS, un aménagement ou une notification MDPH reste au secrétariat ou à l’infirmerie, jamais à la vie scolaire ni à l’intendance. Les autres choix sont grisés et l’enregistrement est refusé. Une annexe déjà rangée ailleurs porte la mention « à restreindre : modifie « Qui peut la voir ? » ».
- Retirer une annexe retire seulement le lien : le fichier reste sur Fichiers. L’annexe passe dans la Corbeille et y reste jusqu’à une purge par l’administrateur (chapitre 7, « La page « Corbeille » »).
- Le panneau ne se ferme pas d’un clic à côté tant qu’une saisie est en cours.

## Dossier scolaire : pièces et rubriques

**À quoi ça sert**

Cet onglet règle la liste des pièces demandées par l’établissement, rangées en rubriques. Chaque rubrique est rattachée à un service : ses pièces apparaissent aussi dans ce service.

**Qui y a accès**

Le domaine « Dossier scolaire » ouvre l’onglet. Pour modifier la liste, il faut « Dossier scolaire » (ou « Administration ») en Modification. Sinon, la liste s’affiche en consultation.

**Pas à pas**

1. Cliquez sur l’onglet « Pièces et rubriques ». Le badge « liste type » signale que la liste proposée au départ n’est pas encore enregistrée.
2. Section « Rubriques » : choisissez la couleur, le nom et le service de chaque rubrique (« Secrétariat seulement » ou « Raccourci : » un service). Les flèches ↑ et ↓ changent l’ordre. « Ajouter une rubrique » en crée une. Le ✕ retire une rubrique vide.
3. Pour chaque pièce : « Nom de la pièce », « Libellé court » (14 caractères au plus), « Rubrique », case « date de validité ».
4. Dans « Demandée aux », cliquez sur les conditions voulues (élèves véhiculés, internes, demi-pensionnaires, familles prélevées, élèves mineurs, élèves majeurs, nouveaux inscrits, boursiers, apprentis). Limitez si besoin à certaines classes ou à certains régimes.
5. « Ajouter une pièce » en ajoute une dans la rubrique. Le ✕ d’une pièce demande une confirmation (« Confirmer ? »).
6. Cliquez sur « Enregistrer la liste des pièces ». « Annuler les changements » abandonne. « Repartir de la liste type » remet la liste de départ dans le brouillon, sans rien enregistrer.

**Où vont les données**

Dans la table Grist « Dossier_scolaire », sur une ligne réservée à la liste. Cette ligne est lisible par tous les profils.

**Bon à savoir**

- Changer le service d’une rubrique change aussitôt qui voit les pièces déjà saisies : par exemple, des pièces passées de « Secrétariat seulement » à « Raccourci : Infirmerie » deviennent visibles de l’infirmerie.
- Chaque rubrique et chaque pièce doivent avoir un nom ; chaque pièce doit être rangée dans une rubrique.
- Retirer une pièce de la liste n’efface pas ce qui a déjà été saisi pour elle.

## Dossier scolaire : raccourcis dans les autres services

**À quoi ça sert**

Chaque service retrouve ses pièces sans ouvrir la page du dossier scolaire : l’intendance dans le détail de la pension, l’infirmerie dans ses listes et la fiche santé, la vie scolaire dans la fiche élève (onglet Vie scolaire). La fiche élève a aussi un onglet « Dossier scolaire » pour les profils qui voient tout le dossier.

**Qui y a accès**

Le domaine du service (Intendance, Infirmerie, Vie scolaire) pour voir ses pièces ; le même domaine en Modification pour les compléter (bouton « Modifier »). Le lien « Dossier › » vers la page complète n’apparaît qu’avec le domaine « Dossier scolaire ».

**Pas à pas**

1. Survolez une pastille pour lire son état, sa date de validité, sa note et l’auteur de la dernière modification.
2. Cliquez sur la pastille pour ouvrir le document ou la fenêtre de saisie.
3. Dans les listes détaillées, cliquez sur « Ouvrir ↗ » pour le document, « Modifier » pour la fenêtre de saisie.
4. Depuis la fiche élève, « Voir avec sa classe » ouvre la page du dossier scolaire sur la classe de l’élève.

**Où vont les données**

Comme dans la page « Dossier scolaire » : table Grist « Dossier_scolaire ».

**Bon à savoir**

- Chaque service ne voit que les pièces des rubriques qui lui sont rattachées.

## Inscription aux examens

**À quoi ça sert**

Pour chaque classe qui passe un examen, cette page suit le dossier d’inscription : pièce d’identité et attestation JDC (celles du dossier scolaire), langue vivante, options, dispense d’EPS, aménagements d’épreuve, fiche d’inscription signée, et la date limite.

**Qui y a accès**

Le domaine « Dossier scolaire » ouvre la page. Pour fixer une date limite ou cocher une dispense d’EPS, il faut « Dossier scolaire » en Modification. Les pastilles se complètent avec « Dossier scolaire » en Modification, ou avec « Infirmerie » en Modification pour le certificat de dispense d’EPS.

Par défaut : Administrateur et Secrétariat en Modification ; Direction en Lecture.

**Pas à pas**

1. Ouvrez l’espace « Secrétariat », puis la tuile « Inscription aux examens ».
2. L’onglet « Récapitulatif » montre les chiffres de toutes les classes d’examen et un tableau par classe.
3. Fixez la date limite de chaque classe dans la colonne « Date limite d’inscription ». Le badge indique le nombre de jours restants.
4. Cliquez sur le nom d’une classe (dans les onglets ou le tableau) pour voir ses candidats.
5. Dans la liste d’une classe, cliquez sur une pastille pour la compléter (lien du scan, état). Entrée passe à l’élève suivant.
6. Cochez « dispensé » ou « dispensée » pour signaler une dispense d’EPS.
7. Filtrez avec « Seulement les dossiers incomplets (n) » ou « Rechercher un élève ».
8. « CSV » et « PDF » donnent la classe ouverte, ou le récapitulatif avec le détail de chaque classe.

**Où vont les données**

Dans la table Grist « Dossier_scolaire » : fiche signée, dispense d’EPS, dates limites par classe. Les fichiers CSV et PDF sont téléchargés.

**Bon à savoir**

- Les classes d’examen se règlent dans Administration › Classes, colonne « Examen ». Le bouton « Classes d’examen (Administration) » y mène. Sans classe d’examen, la page le signale.
- Si la pièce d’identité ou l’attestation JDC manque dans la liste du dossier scolaire, un encadré le signale ; le bouton « Ajouter « … » au dossier scolaire » l’ajoute.
- Un dossier est complet quand la pièce d’identité, l’attestation JDC, la fiche signée (et le certificat en cas de dispense d’EPS) sont reçus, ou « non concerné ».
- La dispense d’EPS se précise (totale ou partielle, dates) dans la fiche santé. Elle est rangée dans le dossier scolaire et visible du secrétariat et de l’infirmerie.
- Les dates limites sont visibles de tous les profils.
- Le chiffre « élèves avec aménagement » et la colonne des aménagements demandent le domaine « Besoins particuliers » : sans lui, le chiffre disparaît et la colonne indique « non communiqué » (aussi dans le CSV et le PDF).

## Aménagement d’épreuve

**À quoi ça sert**

Cette page suit les aménagements d’épreuve des élèves : tiers temps, secrétaire, ordinateur, salle à part… Pour chaque élève : l’examen, le dispositif à l’origine, les mesures, la demande, la décision et le statut.

**Qui y a accès**

Le domaine « Dossier scolaire » ouvre la page, avec le domaine « Besoins particuliers » : sans lui, ni la tuile ni l’onglet « Aménagement d’épreuve » n’apparaissent. En Lecture, vous consultez la liste. En Modification, vous ajoutez, modifiez et retirez des aménagements.

Par défaut : Administrateur et Secrétariat en Modification ; Direction en Lecture.

**Pas à pas**

1. Ouvrez l’espace « Secrétariat », puis la tuile « Aménagement d’épreuve » (ou l’onglet du même nom dans la page des examens).
2. Filtrez avec « Toutes les classes » et « Classes d’examen seulement ». Un clic sur un chiffre (accordés, demandes en cours, à demander, refusés) filtre par statut.
3. Dépliez la liste « à examiner » : elle montre les élèves qui ont un PAP, un PPS, un PAI ou une demande à l’inscription, sans aménagement saisi. « Préparer » ouvre le formulaire pour l’élève.
4. Sinon, cliquez sur « + Nouvel aménagement » et choisissez l’élève.
5. Remplissez « Examen ou session », « Date de la demande » (à choisir dans le calendrier), « Dispositif à l’origine », les « Mesures », « Autre mesure (séparer par des virgules) », « Date de la décision », « Statut » et « Notes ».
6. Cliquez sur « Enregistrer l’aménagement », ou sur « Annuler ».
7. Dans le tableau, « Modifier » rouvre un aménagement ; ✕ puis « Confirmer ? » le retire.
8. « CSV » et « PDF » donnent la liste affichée.

**Où vont les données**

Dans la table Grist « Dossier_scolaire », avec le dossier de l’élève. Chaque aménagement garde la date et l’adresse de la personne qui l’a enregistré. Les fichiers CSV et PDF sont téléchargés.

**Bon à savoir**

- Les aménagements sont visibles du secrétariat et de l’infirmerie ; ils apparaissent aussi dans la fiche santé.
- Le dispositif (PAP, PPS, PAI, avis médical) est une information sensible : n’écrivez dans « Notes » que ce qui sert à l’organisation de l’épreuve.
- Indiquez au moins l’examen ou une mesure, sinon l’enregistrement est refusé.
- Les mesures déjà saisies pour d’autres élèves sont proposées dans la liste.
- Les aménagements saisis à l’infirmerie dans une ancienne version du widget se transfèrent au secrétariat par le bouton « Les transférer au secrétariat » de l’infirmerie. Le transfert les retire de la fiche santé. « Date de la demande » et « Date de la décision » se choisissent dans un calendrier.
- Depuis l’alpha 0.73.2, le widget relit les aménagements de l’élève juste avant d’enregistrer : un aménagement ajouté par une autre personne entre-temps est gardé ; un aménagement qu’elle a retiré ou modifié entre-temps n’est pas touché, et un message le signale.
- Si le widget ne reçoit pas les réponses PAP, PAI et PPS du dossier d’inscription (formulaire sans ces questions, ou droit pas encore installé dans Grist), la page l’indique : la liste « à examiner » n’est alors pas établie.

## Conseil de discipline : liste des conseils

**À quoi ça sert**

L’onglet « Conseils » liste les conseils de discipline enregistrés, du plus récent au plus ancien. Il permet d’en créer un, d’en relire le résumé ou de l’ouvrir.

**Qui y a accès**

Le domaine « Conseil de discipline » ouvre la page « Conseil de discipline » de l’espace Secrétariat. En Lecture, vous voyez la liste et les récapitulatifs ; les boutons « Nouveau conseil de discipline » et « Modifier » sont grisés. En Modification, vous créez et modifiez les conseils.

Par défaut : Administrateur, Direction et Secrétariat en Modification ; les autres profils n’ont pas accès.

**Pas à pas**

1. Ouvrez l’espace « Secrétariat », puis la tuile « Conseil de discipline ».
2. Restez sur l’onglet « Conseils (n) ».
3. Pour lire le résumé d’un conseil, cliquez sur « Récapitulatif ▾ » ; « Masquer ▴ » le replie.
4. Pour ouvrir un conseil, cliquez sur « Modifier ».
5. Pour en créer un, cliquez sur « Nouveau conseil de discipline » (voir la partie suivante).

**Où vont les données**

Rien n’est écrit tant que vous ne faites que consulter.

**Bon à savoir**

- Le récapitulatif montre la séance, la présidence, les motifs, les chapitres du règlement, les personnes convoquées et la décision.

## Conseil de discipline : préparer une séance et éditer les convocations

**À quoi ça sert**

La fiche d’un conseil réunit tout ce qu’il faut pour convoquer : date, salle, élève, motifs, chapitres du règlement intérieur, personnes à convoquer. Elle fabrique les lettres de convocation et la feuille d’émargement.

**Qui y a accès**

Le domaine « Conseil de discipline » en Modification.

**Pas à pas**

1. Cliquez sur « Nouveau conseil de discipline », ou sur « Modifier » en face d’un conseil.
2. Partie « Séance » : remplissez « Date », « Heure », « Salle » (les salles des paramètres sont proposées) et « Présidé par (signe les courriers) ».
3. Partie « Élève » : choisissez l’élève dans « Élève concerné(e) ». Vérifiez « Classe telle qu’écrite dans le courrier ».
4. Partie « Motifs et règlement intérieur » : écrivez les motifs à la 3e personne (pour les membres, la famille, le professeur principal), puis les « Motifs adressés à l’élève : à la 2e personne ». Cochez les « Chapitres du règlement intérieur enfreints ». Un autre chapitre s’ajoute avec le champ « Autre chapitre » et le bouton « Ajouter ».
5. Partie « Courrier » : vérifiez « Date du courrier » et le « Numéro ».
6. Partie « Professeur(e) principal(e) et délégué(e)s de classe » : remplissez le professeur principal ; ajoutez les délégués avec « + Ajouter un(e) délégué(e) de la classe… ». Le ✕ retire un délégué.
7. Partie « Convocations » : cochez les personnes à convoquer. Corrigez si besoin l’adresse de l’élève ou d’une famille : la correction ne vaut que pour ce conseil.
8. Cliquez sur « Enregistrer » en haut de la page.
9. Pour une seule lettre, cliquez sur « PDF » au bout de la ligne. Pour toutes, cliquez sur « PDF de toutes les convocations cochées (n) ».
10. Pour la feuille de présence, cliquez sur « Feuille d’émargement ».
11. Pour revenir à la liste, cliquez sur « ← Conseils de discipline ».

**Où vont les données**

- Le conseil (séance, élève, motifs, chapitres, personnes cochées, adresses corrigées, professeur principal, délégués, décision) est enregistré dans la table Grist « Discipline_conseils ».
- Les convocations et la feuille d’émargement sont des fichiers PDF téléchargés sur votre ordinateur.

**Bon à savoir**

- Pensez à cliquer sur « Enregistrer » : quitter la fiche par « ← Conseils de discipline » abandonne les changements sans prévenir.
- Changer d’élève efface les adresses corrigées, les délégués et les cases cochées de ce conseil.
- Si aucune présidence n’est choisie, les lettres sont signées par le « Signataire par défaut » des paramètres.
- Si l’élève est majeur, un message le signale : la lettre aux familles parle d’un « enfant mineur ».
- Chaque lettre tient sur une page : si le texte est long, le widget réduit la taille des caractères.
- Toutes les convocations portent la mention « Lettre recommandée avec A/R », y compris celles des membres du conseil.
- Retirer un délégué peut déplacer la case cochée et l’adresse du délégué suivant : vérifiez la liste avant d’éditer.
- « Supprimer » demande une confirmation (« Confirmer la suppression »). Le conseil supprimé va dans la Corbeille.

## Conseil de discipline : décision et notification

**À quoi ça sert**

Après la séance, la partie « Décision du conseil » de la fiche enregistre la sanction et fabrique la notification : au recto la décision, au verso les voies de recours.

**Qui y a accès**

Le domaine « Conseil de discipline » en Modification.

**Pas à pas**

1. Ouvrez le conseil avec « Modifier ».
2. Dans « Décision du conseil », écrivez la « Sanction prononcée ».
3. Remplissez « Date de la notification », « Remise » (« Remise en main propre » ou « Lettre recommandée avec A/R »), « Dossier suivi par » et « Numéro ».
4. Adaptez la « Mention sur le dossier administratif (à adapter selon la sanction) ».
5. Cliquez sur « Enregistrer ».
6. Cliquez sur « Notification à l’élève (PDF) », ou sur « Notification à » suivi du nom d’un responsable.

**Où vont les données**

La décision est enregistrée avec le conseil dans la table Grist « Discipline_conseils ». La notification est un fichier PDF téléchargé.

**Bon à savoir**

- Sans sanction saisie, le widget refuse d’éditer la notification.
- La notification reprend les motifs (version « vous » pour l’élève) et les chapitres cochés.
- Pour la famille, la mention d’effacement a son propre champ, « Mention pour la lettre à la famille ». Elle est proposée d’après la mention de l’élève, tournée à la troisième personne, et la suit tant que vous ne la modifiez pas. Relisez-la si vous avez adapté la mention de l’élève.

## Conseil de discipline : composition du conseil

**À quoi ça sert**

L’onglet « Composition du conseil » tient la liste des membres de l’instance. Ils apparaissent dans les personnes à convoquer de chaque conseil.

**Qui y a accès**

Le domaine « Conseil de discipline ». En Lecture, la liste est grisée. En Modification, vous ajoutez, modifiez et retirez des membres.

**Pas à pas**

1. Cliquez sur l’onglet « Composition du conseil (n) ».
2. Pour ajouter un membre, remplissez le cadre « Ajouter un membre » : civilité, « Nom », « Prénom », « Fonction », « Adresse mail », qualité. Cliquez sur « Ajouter ».
3. Pour modifier un membre, changez directement la case voulue dans le tableau : l’enregistrement est immédiat.
4. Pour retirer un membre, cliquez sur ✕.

**Où vont les données**

Dans la table Grist « Discipline_membres » (civilité, nom, prénom, fonction, adresse électronique, qualité).

**Bon à savoir**

- Plusieurs personnes peuvent avoir la qualité « Président(e) ». Celle qui préside est choisie dans chaque conseil.
- La « Fonction » s’écrit telle qu’elle doit apparaître au-dessus de la signature.
- Un membre retiré va dans la Corbeille.
- La liste est relue dans Grist à l’ouverture de la page, après un ajout et après un retrait. Une case modifiée au même moment par une autre personne n’apparaît qu’à ce moment-là.

## Conseil de discipline : paramètres des courriers

**À quoi ça sert**

L’onglet « Paramètres des courriers » règle ce qui est commun à toutes les convocations et notifications : ville, références, signataire, logos, pied de page, voies de recours, salles, chapitres du règlement intérieur.

**Qui y a accès**

Le domaine « Conseil de discipline ». En Lecture, tout est grisé. En Modification, vous modifiez les paramètres.

**Pas à pas**

1. Cliquez sur l’onglet « Paramètres des courriers ».
2. Remplissez le cadre « En-tête et signature » : ville, début des références, nom du règlement intérieur, rendez-vous auprès de (CPE), signataire par défaut, « Dossier suivi par (notifications) ».
3. Dans « Logos (PNG ou JPG, de préférence légers) », choisissez une image pour l’en-tête, le pied gauche ou le pied droit. Le lien « retirer » enlève une image.
4. Écrivez le pied de page, les voies de recours, les salles et les chapitres du règlement : une ligne par élément.
5. Cliquez sur « Enregistrer les paramètres ».

**Où vont les données**

Dans la table Grist « Parametres_secretariat », sur une ligne « discipline ». Les logos y sont rangés en tant qu’images.

**Bon à savoir**

- Une image de plus de 400 Ko est refusée. Seules les images PNG, JPEG, GIF et WebP sont acceptées (pas de SVG).
- Un logo enregistré avant l’alpha 0.73.5 qui n’est pas une vraie image (par exemple une adresse web), ou qui est très lourd, n’apparaît plus dans les PDF : un message rouge le signale sous le logo. Ré-importez-le en PNG ou JPEG. Le widget ne va jamais chercher une image sur un autre site.
- Choisir ou retirer un logo enregistre aussitôt les paramètres, y compris ce que vous avez déjà tapé dans les autres champs.
- Voies de recours. Un document qui a déjà enregistré les paramètres du conseil garde le texte d’origine, qui cite la DRAAF d’Occitanie à Toulouse : un établissement d’une autre région doit le réécrire. Un document neuf part d’un texte où l’autorité de recours est à compléter (« [autorité de recours et adresse à compléter] ») : tant que ce repère y figure, aucune notification ne s’édite.
- Signataire par défaut : celui saisi ici pour le conseil ; sinon celui de Modèles de documents › Réglages communs, s’il est rempli (une note le dit sous le champ).
- Le texte des lettres (paragraphes, formules) ne se règle pas ici mais dans « Modèles de documents ».

## Modèles de documents : documents

**À quoi ça sert**

Cette page règle la présentation de chaque PDF du widget : orientation, nombre d’éléments par page, marges, taille du texte, style des tableaux, titre et textes. L’aperçu à droite montre le résultat sur des données d’exemple.

**Qui y a accès**

Le domaine « Secrétariat » ouvre la page. Pour modifier un modèle, il faut aussi « Secrétariat », « Conseil de discipline » ou « Administration » en Modification ; si votre droit Secrétariat n’est qu’en Lecture, la page reste en consultation (« Consultation seule »).

Par défaut : Administrateur, Direction et Secrétariat en Modification.

**Pas à pas**

1. Ouvrez l’espace « Secrétariat », puis « Modèles de documents ».
2. Restez sur l’onglet « Documents (n) ».
3. Choisissez un document dans la liste de gauche. Le champ « Chercher un document… » filtre la liste. Un petit point de couleur signale un modèle personnalisé.
4. Dans le bloc « Mise en page », choisissez « Orientation », « Éléments par page », « Disposition », « Une nouvelle page à chaque classe », « Marges », « Taille du texte », « Hauteur des lignes », « Style des tableaux », « En-tête de l’établissement (logo, adresse) », « Numéros de page » et la « Couleur des en-têtes de tableau ». Les réglages proposés dépendent du document.
5. Dans le bloc « Contenu », quand il existe, choisissez ce que le document imprime (graphiques, lignes vides, colonnes vides, page d’annotations…).
6. Dans le bloc « Titre et textes » (ou « Textes de la lettre »), modifiez le titre, le sous-titre, le texte avant et après. Les boutons de « Insérer : » ajoutent un champ entre accolades à l’endroit du curseur.
7. Regardez l’aperçu à droite. « Télécharger l’exemple » donne le PDF d’exemple.
8. Cliquez sur « Enregistrer le modèle », ou sur « Annuler les changements ».

**Où vont les données**

Dans la table Grist « Modeles_documents », une ligne par document personnalisé. Seuls les réglages qui diffèrent de l’origine sont gardés. La date et l’auteur de la dernière modification s’affichent en haut.

**Bon à savoir**

- L’aperçu utilise des noms inventés : les vraies données sont celles du widget au moment d’imprimer.
- Un document sans objet dans l’établissement n’est pas listé : les cahiers d’internat sans internat, le cahier du pôle BTS et les présences du week-end sans classe post-bac. Le lien « Afficher tous les documents », en bas de la liste, les montre. Un document qui a un modèle personnalisé reste toujours listé.
- Si vous changez de document sans enregistrer, le widget vous demande de cliquer une seconde fois pour abandonner.
- « Rétablir le modèle d’origine » demande une confirmation (« Confirmer : revenir au modèle d’origine ») et efface la personnalisation.
- Pour les lettres du conseil de discipline, chaque paragraphe se modifie ici. « **deux étoiles** » met en gras, une ligne qui commence par « - » devient une puce.
- Pour les documents à mise en page particulière (élèves par classe, plan d’internat), seul le titre se modifie.
- Les courriers du publipostage apparaissent aussi dans la liste ; un clic ouvre la page « Publipostage ».

## Modèles de documents : réglages communs (charte)

**À quoi ça sert**

L’onglet « Réglages communs (charte) » règle ce qui vaut pour tous les documents : nom et adresse de l’établissement, pied de page des tableaux, couleur des en-têtes, logos et pied de page des courriers.

**Qui y a accès**

Comme pour l’onglet « Documents ».

**Pas à pas**

1. Cliquez sur l’onglet « Réglages communs (charte) ».
2. Cadre « Établissement » : « Nom affiché », « Ville (pour « Fait à … ») », « Adresse (en-tête des documents sans logo) ».
3. Cadre « Tableaux et listes » : « Pied de page », « Couleur des en-têtes de tableau », « En-tête de l’établissement » (« Oui, sur tous les tableaux » ou non).
4. Cadre « Courriers (publipostage, avoirs) » : logos de l’en-tête et du pied, « Pied de page des courriers (une ligne par ligne) ».
5. Cliquez sur « Enregistrer ».

**Où vont les données**

Dans la table Grist « Modeles_documents », sur une ligne réservée à la charte.

**Bon à savoir**

- Le nom, la ville et l’adresse viennent de la fiche établissement (Administration › Liste de mise en place) : sous chaque champ, « repris de la fiche établissement ». Tant que vous ne les modifiez pas ici, ils suivent la fiche, même après un enregistrement. Un champ modifié ici porte « propre aux documents », avec un bouton « Reprendre la fiche ».
- Rubrique « Signataire des courriers » : la fonction et le nom saisis ici sont proposés par défaut dans le publipostage, les certificats et le conseil de discipline. Un courrier qui a déjà son signataire le garde. Laissée vide, chaque courrier garde sa valeur de départ.
- Choisir ou retirer un logo enregistre aussitôt tout le formulaire.
- Sans logo choisi ici, les courriers reprennent ceux du conseil de discipline. Les convocations du conseil, elles, utilisent toujours les logos de leurs propres paramètres.
- Depuis l’alpha 0.73.5, les logos de cet onglet suivent les mêmes règles que ceux du conseil : PNG, JPEG, GIF ou WebP, 400 Ko au plus. Un logo déjà enregistré qui n’est pas une vraie image est signalé en rouge et n’apparaît plus dans les PDF : ré-importez-le.

## Publipostage

**À quoi ça sert**

Cette page produit des courriers en série : certificats de scolarité, attestations, courriers aux familles, et ceux que vous créez. Chaque destinataire reçoit une page à son nom, en PDF, ou un courriel prérempli.

**Qui y a accès**

Le domaine « Secrétariat » ouvre la page. Pour modifier les textes, il faut « Secrétariat », « Conseil de discipline » ou « Administration » en Modification. En Lecture, les listes « Élèves inscrits », classe et régime et les cases des élèves sont grisées : seuls la recherche et le choix du destinataire restent actifs, et les PDF portent sur toute la sélection.

Certaines informations à insérer dépendent d’autres domaines : Intendance (pension, modes de paiement), Vie scolaire (chambre, autorisations), Dossier scolaire (pièces, examens), Tableaux de travail. Si votre profil n’a pas accès au domaine, l’information reste vide dans le courrier.

Par défaut : Administrateur, Direction et Secrétariat en Modification.

**Pas à pas**

1. Ouvrez l’espace « Secrétariat », puis « Publipostage ».
2. Choisissez un courrier dans la liste de gauche (« Courriers d’origine » ou « Courriers créés »). « Chercher un courrier… » filtre la liste.
3. Bloc « Destinataires » : choisissez « L’élève », « Le responsable n°1 » ou « Chaque responsable (un courrier par responsable) ». Filtrez avec « Élèves inscrits », « Démissionnaires » ou « Tous (sauf non venus) », la classe, le régime, « Rechercher un élève ». Décochez les élèves à exclure.
4. Bloc « Lettre (PDF) » : vérifiez « Nom du courrier », « Destinataire par défaut », « Présentation » (« Attestation : titre centré, « Fait à… » » ou « Lettre : adresse du destinataire, objet »), le titre ou l’objet, le signataire et le « Texte de la lettre ».
5. Pour insérer une information, placez le curseur dans le texte, puis cliquez sur une puce de « Insérer une information ». Les onglets rangent les informations par service ; « Chercher : pension, classe, responsable… » les cherche toutes.
6. Lisez les remarques sous le texte : champ inconnu (bouton « Corriger »), ancien nom de champ (bouton « Les écrire en clair »), information que votre profil ne lit pas.
7. Bloc « Courriel » : cochez « Le message reprend le texte de la lettre… », ou décochez pour écrire un « Message du courriel ». Remplissez l’« Objet du courriel ».
8. Regardez l’aperçu à droite ; « ◀ » et « ▶ » passent d’un destinataire à l’autre.
9. Cliquez sur « Enregistrer le texte » pour garder vos changements, ou sur « Annuler les changements ».
10. Cliquez sur « PDF : n courriers » pour les lettres, ou sur « Courriels (n) » pour les courriels (voir la partie suivante). « Liste (PDF) » et « CSV » donnent la liste des destinataires.

**Où vont les données**

- Les textes des courriers sont enregistrés dans la table Grist « Modeles_documents ».
- Les lettres, la liste et le CSV sont des fichiers téléchargés sur votre ordinateur.
- Le choix des élèves et des destinataires n’est pas enregistré.

**Bon à savoir**

- Les PDF utilisent le texte affiché, même s’il n’est pas enregistré.
- « Dupliquer » crée tout de suite un courrier enregistré. « + Nouveau courrier » ouvre un brouillon : le courrier n’est créé qu’avec « Enregistrer le texte ».
- « Rétablir le texte d’origine » et « Supprimer ce courrier » demandent une confirmation. Un courrier supprimé va dans la Corbeille.
- Les informations s’écrivent en clair, par exemple {Prénom de l’élève}. Un nom mal écrit reste tel quel dans le courrier.
- Une information d’un groupe protégé ({Aménagements accordés}, la situation familiale ou la profession d’un responsable…) reste vide pour un profil qui n’a pas le domaine correspondant (« Besoins particuliers », « Situation familiale et pièces ») ; sa puce est grisée et la vérification sous le texte le signale.
- {e} accorde au féminin : « inscrit{e} » donne « inscrite » pour une élève.
- Chaque courrier tient sur une page : le texte se réduit s’il est long.
- Le compteur sous les destinataires signale ceux qui n’ont pas d’adresse électronique ou postale.
- Le signataire proposé pour un nouveau courrier est celui de Modèles de documents › Réglages communs (« Signataire des courriers ») ; s’il est vide, « Le Proviseur ». Adaptez-le à votre établissement.

## Publipostage : courriels

**À quoi ça sert**

La fenêtre « Courriels » prépare un message pour chaque famille, ou un message groupé, dans votre messagerie. Le widget n’envoie rien lui-même : c’est vous qui relisez et envoyez.

**Qui y a accès**

Les personnes qui ouvrent la page « Publipostage ».

**Pas à pas**

1. Cliquez sur « Courriels (n) ». Seuls les destinataires qui ont une adresse électronique valable sont comptés.
2. Choisissez « Un courriel par destinataire (texte personnalisé) » ou « Courriel groupé en copie cachée (lots de 40) » ; la taille des lots est celle réglée dans la messagerie (40 au départ).
3. Dans « Ouvrir avec », choisissez « Mél (Bnum) » (ou le nom de votre webmail) ou « Ma messagerie ». Vérifiez l’« Adresse du Bnum ».
4. Un courriel par destinataire : cliquez sur « Ouvrir » sur chaque ligne. Le message s’ouvre prérempli ; ajoutez la pièce jointe si besoin, relisez, envoyez. La mention « ouvert » marque les lignes déjà traitées.
5. Courriel groupé : vérifiez « Objet », « Message » et « À » (votre adresse, pour recevoir une copie). Pour chaque lot, cliquez sur « Ouvrir le courriel », ou sur « Copier les adresses » puis collez-les dans le champ « Cci ».
6. Fermez avec « Fermer ✕ ».

**Où vont les données**

Le message et les adresses sont transmis à votre messagerie dans le lien qui l’ouvre. Rien n’est écrit dans Grist. À compléter : ce que la messagerie de l’établissement conserve des messages envoyés.

**Bon à savoir**

- L’objet et le texte se modifient dans le bloc « Courriel » de la page, pas dans cette fenêtre.
- Dans un courriel groupé, les informations propres à chaque élève restent vides : un avertissement le signale.
- La lettre PDF n’est pas jointe automatiquement.
- L’adresse du webmail changée dans cette fenêtre est gardée jusqu’à la fin de votre session. Un profil qui modifie le journal peut l’enregistrer pour tous avec « Enregistrer cette adresse pour tous ». Elle doit commencer par « https:// » ; le site qui va s’ouvrir s’affiche à côté. Si l’administration a rempli la liste des webmails autorisés, un site hors de la liste est refusé : les boutons « Ouvrir » restent grisés. Le nom du webmail, la signature et la taille des lots se règlent dans la page Modifications (« Réglages de la messagerie »). Si l’établissement a coché « Pas de webmail », seule « Ma messagerie » est proposée.
- Une adresse de famille mal formée (par exemple avec « ?bcc= ») est marquée « adresse non valable » dans la liste. Elle n’entre dans aucun courriel, ni individuel ni groupé : corrigez-la dans le dossier.

## Candidatures des parents aux instances

**À quoi ça sert**

Cette page liste les parents qui se portent candidats au conseil d’administration, au conseil intérieur ou au conseil de classe, d’après leur réponse dans le dossier d’inscription. Elle donne leurs coordonnées pour organiser les élections.

**Qui y a accès**

Le domaine « Secrétariat ». La page ne modifie rien : « Lecture » suffit.

Par défaut : Administrateur, Direction et Secrétariat en Modification.

**Pas à pas**

1. Depuis l’accueil, ouvrez l’espace « Secrétariat », puis la tuile « Candidatures des parents ».
2. Cliquez sur une tuile : « Conseil d’administration », « Conseil intérieur », « Conseil de classe » ou « Toutes les candidatures ».
3. Lisez la description de l’instance sous les tuiles.
4. Pour le conseil de classe, les candidats sont regroupés par classe.
5. Cliquez sur le nom d’un élève pour ouvrir sa fiche, onglet Familles.
6. Cliquez sur « CSV » ou « PDF » pour garder la liste affichée.

**Où vont les données**

Nulle part : la page lit seulement les dossiers. Les fichiers CSV et PDF sont téléchargés sur votre ordinateur. Ils contiennent l’adresse, le téléphone et le courriel des parents : rangez-les en lieu sûr.

**Bon à savoir**

- Le widget reconnaît l’instance d’après les mots de la réponse (« administration », « intérieur », « classe »). Une réponse formulée autrement n’est pas comptée.
- Les élèves « Non venu » sont exclus.
- Le nombre de sièges, la description et les mots reconnus de chaque instance se règlent dans le bloc replié « Régler les instances (sièges, description, mots reconnus) », sous les tuiles (profils Secrétariat ou Administration en modification). Valeurs de départ : 2 sièges au conseil d’administration, 3 au conseil intérieur, 2 par classe. Une candidature est rangée dans une instance quand la réponse de la famille contient l’un de ses mots. « Revenir aux valeurs d’origine » efface le réglage.

# 13. Vie scolaire

L’espace « Vie scolaire » réunit le récapitulatif des autorisations, les cahiers, les plans d’internat, les options et les candidatures maître au pair. Il dépend du domaine « Vie scolaire ».

Informations à fournir par l’établissement :

- À compléter : qui, dans l’établissement, tient chaque cahier et chaque plan d’internat.
- À compléter : l’organisation de l’internat du pôle BTS (bâtiments, surveillance des week-ends).

## Récapitulatif des autorisations

**À quoi ça sert**

Cette page résume les autorisations données par les familles dans le dossier d’inscription : arrivée à 8h, présence jusqu’à 17h, sorties, repas du mercredi, droit à l’image… Elle sert surtout à repérer les élèves qui demandent une attention de la vie scolaire, par exemple ceux qui ne doivent pas sortir quand ils n’ont pas cours.

**Qui y a accès**

Le domaine « Vie scolaire » ouvre la page. La page ne fait que consulter : « Lecture » et « Modification » donnent le même écran. Les autorisations se modifient dans la fiche de l’élève, onglet Vie scolaire.

Par défaut : Administrateur, CPE et Vie scolaire en Modification ; Direction et Secrétariat en Lecture.

**Pas à pas**

1. Depuis l’accueil, ouvrez l’espace « Vie scolaire », puis la tuile « Récapitulatif des autorisations ».
2. Choisissez l’onglet « Entrées et sorties » ou « Droit à l’image ».
3. Si besoin, limitez à une classe (« Toutes les classes ») ou à un régime (« Tous les régimes »).
4. Lisez les tuiles. Chaque tuile donne le nombre d’élèves concernés par une consigne, par exemple « ne doivent pas sortir quand ils n’ont pas cours », et le nombre d’élèves sans réponse.
5. Cliquez sur une tuile pour afficher la liste des élèves, avec le téléphone du responsable 1. Cliquez à nouveau sur la tuile, ou sur « Fermer », pour la refermer.
6. Pour garder cette liste, cliquez sur « CSV » (tableur) ou « PDF ».
7. Plus bas, la partie « Tableau complet » montre toutes les autorisations, élève par élève. Utilisez « Rechercher un élève… », puis « Toutes les autorisations » pour n’en garder qu’une, et la réponse voulue (« Oui », « Non », « Sans réponse »).
8. Cliquez sur un en-tête de colonne pour trier. Un second clic inverse l’ordre.
9. Cliquez sur le nom d’un élève pour ouvrir sa fiche, onglet Vie scolaire.

**Où vont les données**

Nulle part : la page ne modifie rien. « CSV » et « PDF » téléchargent un fichier sur votre ordinateur.

**Bon à savoir**

- À l’ouverture, la liste « Sortie sans cours » est déjà dépliée.
- « n/c » veut dire « non concerné ». Le widget ne compte que les élèves à qui la question s’applique. Les règles de départ :
  - « présent dès 8h » et « présent jusqu’à 17h » : seulement les classes encadrées toute la journée (par défaut, les classes de 3e ; réglage dans le « Cahier d’étude ») ;
  - « sortie sans cours » : pas les classes post-bac ;
  - « repas du mercredi midi » : pas les externes ;
  - « élève majeur interlocuteur » : seulement les élèves majeurs ou qui le deviennent dans l’année.
- Ces règles se changent dans le bloc replié « Qui est concerné par chaque autorisation », sous l’introduction (profils qui modifient la vie scolaire). Pour chaque autorisation, choisissez « Tous les élèves », « Classes encadrées toute la journée », « Toutes les classes sauf le post-bac », « Tous les élèves sauf les externes » ou « Élèves majeurs dans l’année ». Le choix est enregistré tout de suite, pour tous les profils qui lisent la vie scolaire ; les autres profils (publipostage, tableaux de travail) gardent les règles de départ.
- Les horaires des libellés (« Présent dès 8h »…) viennent du formulaire relié, ou du nom donné à l’autorisation dans Administration › Formulaire. Sans heure reconnue, le widget écrit « Présent le matin » et « Présent le soir ».
- L’onglet « Entrées et sorties » ne montre pas l’autorisation pour les activités des associations, ni « Élève véhiculé ». Elles restent visibles dans la fiche de l’élève.
- Les autorisations affichées suivent le formulaire relié dans Administration : une autorisation renommée ou ajoutée y apparaît.

## Cahiers de vie scolaire : choisir un cahier

**À quoi ça sert**

Cette page rassemble les listes de travail de la vie scolaire : cahiers d’internat, repas du mercredi midi, étude du soir, cahier d’étude, présences du week-end. Chaque liste se trie, s’imprime en PDF et s’exporte en CSV.

**Qui y a accès**

Le domaine « Vie scolaire ». En « Lecture », vous consultez et imprimez ; vous ne pouvez pas changer une chambre, une remarque ou un réglage.

**Pas à pas**

1. Depuis l’espace « Vie scolaire », ouvrez la tuile « Cahiers de vie scolaire ».
2. Cliquez sur l’une des tuiles : « Cahier internat garçons », « Cahier internat filles », « Cahier internat pôle BTS », « Cahier du mercredi midi », « Étude du soir », « Cahier d’étude », ou, sous « Week-ends », « Présences du week-end (étudiants de BTS) ».
3. La tuile « Plans d’internat » mène à la page des plans.
4. Dans un cahier, « ← Cahiers de vie scolaire » ramène à ce choix.

**Où vont les données**

Cette page de choix n’enregistre rien.

**Bon à savoir**

- Chaque tuile indique le nombre d’élèves du cahier.
- Seuls les élèves inscrits figurent dans les cahiers.

## Cahiers d’internat (garçons, filles, pôle BTS)

**À quoi ça sert**

Ces cahiers listent les internes avec leur chambre, leurs autorisations utiles le soir (départ le mercredi, sortie le mercredi après-midi, sortie sans cours) et le téléphone du responsable 1. On y saisit aussi la chambre et une remarque. Le PDF sert de feuille d’appel du soir pour la semaine.

**Qui y a accès**

Le domaine « Vie scolaire ». En « Modification », vous pouvez saisir la chambre et la remarque. En « Lecture », ces champs sont grisés.

**Pas à pas**

1. Ouvrez « Cahiers de vie scolaire », puis « Cahier internat garçons », « Cahier internat filles » ou « Cahier internat pôle BTS ».
2. Cherchez un élève ou une chambre dans « Rechercher (élève ou chambre)… », ou choisissez une classe.
3. Choisissez l’ordre : « Trier par chambre », « Trier par nom » ou « Trier par classe ».
4. Pour placer un élève, tapez sa chambre dans la colonne « Chambre », puis quittez la case (touche Tabulation ou clic ailleurs). Un message « Enregistré : … » confirme.
5. Tapez de même une remarque dans la colonne « Remarque ».
6. Cliquez sur « Voir le plan » pour ouvrir le plan d’internat de ce public.
7. Cliquez sur « PDF » pour imprimer la feuille d’appel (colonnes Lundi, Mardi, Mercredi, Jeudi), ou sur « CSV ».

**Où vont les données**

La chambre et la remarque sont rangées dans la table Grist « Vie_scolaire_eleves », une ligne par élève. Le PDF et le CSV sont téléchargés sur votre ordinateur.

**Bon à savoir**

- Si vous tapez seulement un nombre (par exemple « 5 »), le widget écrit « CH 5 ».
- « 5 », « ch5 » et « CH 5 » désignent la même chambre. Une chambre qui contient « BTS » est une chambre du pôle BTS.
- Les étudiants de BTS placés dans une chambre du lycée apparaissent dans le cahier filles ou garçons ; les autres sont dans le cahier du pôle BTS. Le cahier le signale.
- Sur le PDF, la case du mercredi est grisée pour les élèves qui ne dorment pas à l’internat le mercredi.
- La chambre saisie ici est la même que celle des plans d’internat et de la fiche élève : la changer ici la change partout.
- La remarque est un texte libre lu par toutes les personnes qui ont le droit Vie scolaire. N’y mettez pas d’information médicale.

## Cahier du mercredi midi

**À quoi ça sert**

La liste des élèves qui prennent le repas du mercredi midi, d’après le dossier d’inscription, pour le pointage.

**Qui y a accès**

Le domaine « Vie scolaire ». La page ne modifie rien : « Lecture » suffit.

**Pas à pas**

1. Ouvrez « Cahiers de vie scolaire », puis « Cahier du mercredi midi ».
2. Filtrez par classe ou recherchez un élève si besoin.
3. Choisissez « Trier par classe » ou « Trier par nom ».
4. Cliquez sur « PDF » : la feuille comporte une colonne « Pointage » et une ligne de date à remplir. « CSV » donne la liste en tableur.

**Où vont les données**

Rien n’est enregistré. Les fichiers sont téléchargés sur votre ordinateur.

**Bon à savoir**

- Les externes ne sont jamais comptés.
- Pour corriger la réponse d’un élève, passez par sa fiche, onglet Vie scolaire.

## Étude du soir

**À quoi ça sert**

Les internes répartis par salle d’étude du soir, selon leur classe, avec une feuille d’appel par salle.

**Qui y a accès**

Le domaine « Vie scolaire ». En « Modification », vous pouvez changer la composition des salles. En « Lecture », vous consultez et imprimez.

**Pas à pas**

1. Ouvrez « Cahiers de vie scolaire », puis « Étude du soir ».
2. Choisissez l’onglet de la salle : « Étude 1 : … », « Étude 2 : … »…
3. Pour retirer une classe de la salle, cliquez sur le ✕ de sa pastille.
4. Pour ajouter une classe, choisissez-la dans « + Ajouter une classe… ». Si elle était dans une autre salle, la liste l’indique (« retirée de la salle n ») : elle quitte l’autre salle.
5. Cliquez sur « PDF » pour la salle affichée, ou sur « PDF des n études » (n = nombre de salles) pour toutes les salles (une salle par page).

**Où vont les données**

La composition des salles est enregistrée dans la table Grist « Parametres_vie_scolaire ». Les PDF et CSV sont téléchargés.

**Bon à savoir**

- Au départ, il n’y a qu’une salle avec toutes les classes.
- « + Ajouter une salle » crée une salle vide ; « Supprimer la salle » retire la salle affichée (second clic si elle contient des classes : elles rejoignent la première salle restante). Le bouton du PDF porte le nombre réel de salles (« PDF de l’étude » s’il n’y en a qu’une).
- Seuls les internes figurent dans l’étude du soir.

## Cahier d’étude

**À quoi ça sert**

La feuille d’appel des élèves des classes encadrées toute la journée (par défaut les 3e) et des élèves qui ne doivent pas sortir de l’établissement quand ils n’ont pas cours. Une colonne par créneau d’appel.

**Qui y a accès**

Le domaine « Vie scolaire ». En « Modification », vous réglez les classes encadrées et les créneaux. En « Lecture », les cases des classes encadrées sont grisées.

**Pas à pas**

1. Ouvrez « Cahiers de vie scolaire », puis « Cahier d’étude ».
2. Dans « Feuille d’appel », choisissez la date, ou laissez « Date (laisser vide pour la remplir à la main) » vide.
3. Dans « Créneaux d’appel (séparés par des virgules) », écrivez les heures voulues, par exemple « 8h, 9h, 10h ». Ils sont enregistrés quand vous quittez la case.
4. Ouvrez « Classes encadrées toute la journée : … » et cochez les classes concernées.
5. Lisez les deux tableaux : « Classes encadrées : autorisations de présence » et « Élèves non autorisés à sortir de l’établissement ».
6. Cliquez sur « PDF » pour la feuille d’appel, ou sur « CSV ».

**Où vont les données**

Les créneaux et les classes encadrées sont enregistrés dans la table Grist « Parametres_vie_scolaire ». La date n’est pas enregistrée : elle sert seulement au PDF.

**Bon à savoir**

- Les classes encadrées servent aussi au récapitulatif des autorisations : seules ces classes sont concernées par « présent dès 8h » et « présent jusqu’à 17h ».
- Créneaux par défaut : 8h, 9h, 10h, 11h, 13h, 14h, 15h, 16h.
- En « Lecture », la case des créneaux reste modifiable pour votre PDF, mais l’enregistrement échoue avec un message d’erreur. Les créneaux changés ne valent alors que pour votre session.
- Les en-têtes des deux présences prennent leurs heures dans le formulaire relié (« Présent dès 8h (10h lundi) » et « Présent jusqu’à 17h (16h vendredi) » au lycée pilote), ou reprennent le nom donné à l’autorisation dans Administration › Formulaire. Sans heure reconnue : « Présent le matin », « Présent le soir ».

## Présences du week-end (étudiants de BTS)

**À quoi ça sert**

On coche, week-end par week-end, les nuits du vendredi et du samedi passées à l’internat par chaque étudiant de BTS. Ces nuits sont facturées à la nuitée. L’intendance intègre ensuite le montant aux pensions. Les nuits facturées et les élèves concernés se règlent dans Tarifs ; ce guide décrit le réglage de départ (vendredi et samedi, internes des classes post-bac).

**Qui y a accès**

La page est dans « Cahiers de vie scolaire » : il faut le domaine « Vie scolaire ». D’après la règle Grist proposée par le widget, la table des week-ends est lisible avec « Vie scolaire » ou « Intendance », et seule l’intendance (« Intendance » en Modification) peut marquer des nuits comme intégrées.

- En « Modification » Vie scolaire : vous cochez les nuits et « Reste à l’année ».
- Avec « Intendance » en Modification : vous voyez en plus le bloc « À intégrer aux pensions ».
- Sans ce droit Intendance : vous voyez « Nuitées en attente d’intégration par l’intendance ».

**Pas à pas**

Pour cocher les présences :

1. Ouvrez « Cahiers de vie scolaire », puis « Présences du week-end (étudiants de BTS) ».
2. Choisissez le week-end avec « ← Week-end précédent », « Week-end suivant → » ou la liste « Week-end du … au … ». La page s’ouvre sur le week-end le plus récent (celui en cours, ou le dernier passé).
3. Filtrez par classe si besoin.
4. Cochez la case « Vendredi » et la case « Samedi » de chaque étudiant présent. Chaque case est enregistrée aussitôt.
5. Pour un étudiant qui reste tous les week-ends, cochez « Reste à l’année » : toutes les nuits des périodes de cours sont alors comptées automatiquement.
6. Cliquez sur « PDF de la feuille du week-end » pour imprimer la feuille, avec les présences déjà enregistrées.

Pour intégrer aux pensions (intendance) :

1. Dans le bloc « À intégrer aux pensions », choisissez le trimestre dans « Pension du ».
2. Cochez « Inclure les nuits à venir » seulement si vous voulez facturer d’avance les nuits prévues.
3. Cliquez sur « Intégrer » sur la ligne d’un étudiant, ou sur « Tout intégrer ».
4. Lisez le message d’état. Si un trimestre est verrouillé pour un étudiant, le widget le dit et n’intègre pas ses nuits.

**Où vont les données**

- Les nuits cochées et « Reste à l’année » vont dans la table Grist « Weekends_BTS ».
- L’intégration écrit le nombre de nuits et le montant dans la pension du trimestre (table « Pension_ajustements »), marque les nuits comme intégrées (« Weekends_BTS ») et ajoute une ligne au journal des modifications (« Journal_modifications »).
- Le PDF est téléchargé sur votre ordinateur.

**Bon à savoir**

- Le prix de la nuit vient des tarifs réglés par l’intendance ; les périodes de cours viennent des trimestres de ces mêmes tarifs. Si ces trimestres manquent (tarifs pas encore saisis ou abîmés), la page prend ceux de départ : T1 de la rentrée au 18 décembre, T2 du 4 janvier au 31 mars, T3 du 1er avril au 30 juin (depuis l’alpha 0.73.13 ; avant, la page ne s’ouvrait pas).
- Cocher une nuit ne change pas la pension. Il faut l’intégrer.
- Une nuit intégrée ne peut plus être décochée ici (mention « intégré »). L’intégration se défait depuis la page « Pensions » de l’intendance, dans le détail de l’élève, avec « Annuler l’intégration » (ce lien n’apparaît pas pour un trimestre verrouillé) ; l’annulation est inscrite au journal des modifications.
- Chaque case cochée est enregistrée puis la page entière est redessinée : sur une longue liste, attendez la mise à jour avant de cocher la case suivante.
- Un week-end pendant les vacances est signalé : les étudiants « à l’année » n’y sont pas comptés automatiquement.
- Figurent sur cette page les élèves concernés par les week-ends : au départ, les internes des classes post-bac (« étudiants de BTS » quand toutes ces classes sont des BTS, « étudiants post-bac » sinon). L’intendance peut choisir d’autres classes, d’autres régimes et d’autres nuits (vendredi, samedi, dimanche) dans Tarifs : le titre de la page, les colonnes et le PDF suivent.
- À compléter : qui coche les présences le week-end, et à quel moment.

## Plans d’internat : la liste des plans

**À quoi ça sert**

Cette page réunit les plans des bâtiments de l’internat. On y ouvre un plan pour placer les élèves, on crée le plan d’un nouveau bâtiment, on choisit les icônes des salles et on crée des plans temporaires.

**Qui y a accès**

Le domaine « Vie scolaire ». En « Lecture », vous ouvrez et imprimez les plans, sans rien créer ni modifier.

**Pas à pas**

Pour créer un plan :

1. Depuis l’espace « Vie scolaire », ouvrez la tuile « Plans d’internat ».
2. Dans « Créer un plan », tapez un titre (exemple proposé : « Titre (ex. Internat filles, 2e étage) »).
3. Choisissez le public : « Internes filles (lycée) », « Internes garçons (lycée) », « Étudiants de BTS » ou « Tous les internes ».
4. Choisissez le point de départ : « Plan vide (une rangée de 6 chambres) » ou « Copie de « … » ».
5. Cliquez sur « Créer et modifier ». Le plan s’ouvre en modification.

Pour changer les icônes :

1. Dans « Icônes des salles », remplacez une icône par l’emoji de votre choix (copier-coller).
2. Cliquez sur « Enregistrer les icônes ». « Icônes par défaut » remet les icônes d’origine dans les cases (il faut ensuite enregistrer).

**Où vont les données**

Les plans et les icônes sont enregistrés dans la table Grist « Parametres_vie_scolaire ».

**Bon à savoir**

- Chaque tuile de plan indique le nombre de chambres, de lits et d’internes sans chambre.
- Le public d’un plan décide quels élèves sont proposés dans ses chambres.
- Si deux plans ont le même public, donnez des noms de chambre différents (par exemple « A1 », « B1 »).
- En « Lecture », une tuile de plan dont le titre commence par un mot comme « Nouveau », « Nouvelle » ou « Modifier » peut apparaître grisée. Évitez ces mots en début de titre.

## Un plan d’internat : placer les élèves

**À quoi ça sert**

Le plan montre chaque chambre, ses lits et ses occupants. On y place et retire les élèves, et on imprime le plan.

**Qui y a accès**

Le domaine « Vie scolaire ». En « Modification », vous placez et retirez les élèves. En « Lecture », vous consultez et imprimez.

**Pas à pas**

1. Sur la page « Plans d’internat », cliquez sur la tuile du plan.
2. Pour placer un élève, choisissez son nom dans « + Ajouter… » sous la chambre. La liste propose les élèves sans chambre, ceux dont la chambre n’existe pas dans le plan, et les étudiants de BTS mineurs sans chambre.
3. Pour retirer un élève de sa chambre, cliquez sur ✕ à côté de son nom.
4. Lisez, sous le plan, les encadrés « Sans chambre », « Étudiants de BTS mineurs » et, s’il y a lieu, « Chambre absente du plan ».
5. Cliquez sur « PDF du plan » pour l’imprimer, ou sur « Voir le cahier » pour ouvrir le cahier d’internat correspondant.
6. « ← Plans d’internat » ramène à la liste.

**Où vont les données**

La chambre de l’élève est enregistrée dans la table Grist « Vie_scolaire_eleves ». C’est la même donnée que dans les cahiers d’internat. Le PDF est téléchargé.

**Bon à savoir**

- Une chambre pleine n’affiche plus « + Ajouter… ». Une chambre avec plus d’élèves que de lits est signalée en rouge : « Plus d’élèves que de lits ».
- Un plan « Tous les internes » est mixte : le sexe est indiqué à côté de chaque nom.
- Les étudiants de BTS mineurs sont à placer de préférence à l’internat lycée ; ils peuvent aussi être placés sur le plan du pôle BTS.

## Un plan d’internat : modifier le plan

**À quoi ça sert**

Le créateur de plans décrit le bâtiment : rangées de cases (chambres, sanitaires, salle de lecture, escalier, couloir, assistant d’éducation, salle personnalisée), nom et nombre de lits de chaque chambre.

**Qui y a accès**

Le domaine « Vie scolaire » en « Modification ».

**Pas à pas**

1. Ouvrez le plan, puis cliquez sur « Modifier le plan ».
2. Dans « Plan », changez le « Titre » ou les « Élèves concernés » si besoin.
3. Pour chaque case : choisissez son type dans le menu, tapez le nom (exemple « CH 12 ») et le nombre de lits d’une chambre, ou une icône pour une autre case.
4. Utilisez les petits boutons de la case : ◀ et ▶ pour la déplacer, ⧉ pour la dupliquer (une chambre dupliquée prend le numéro suivant), ✕ pour la supprimer.
5. Pour une rangée : « + Ajouter une case », ↑ et ↓ pour la déplacer, « Supprimer la rangée ».
6. « + Ajouter une rangée » ajoute une rangée en bas.
7. Cliquez sur « Enregistrer le plan ». « Annuler » abandonne toutes les modifications.
8. Pour supprimer le plan : « Supprimer ce plan », puis « Confirmer la suppression du plan ».

**Où vont les données**

Le plan est enregistré dans la table Grist « Parametres_vie_scolaire » au moment de « Enregistrer le plan ». Rien n’est enregistré avant.

**Bon à savoir**

- Le widget signale les noms de chambre en double, dans ce plan ou dans un autre plan du même public.
- Supprimer un plan ne retire pas les élèves de leur chambre : la chambre reste écrite dans leur fiche.
- Juste après un enregistrement ou une suppression, « ↶ Annuler » peut revenir en arrière.

## Plans temporaires (locations, invités)

**À quoi ça sert**

Un plan temporaire est une copie indépendante d’un plan, pour un accueil d’invités ou une location. On y place des invités et des élèves sans toucher au plan d’origine ni aux cahiers.

**Qui y a accès**

Le domaine « Vie scolaire ». En « Modification », vous créez, modifiez et supprimez. En « Lecture », vous consultez et imprimez.

**Pas à pas**

1. Sur la page « Plans d’internat », dans « Créer un plan temporaire », choisissez le plan de départ.
2. Laissez cochée « copier les élèves actuellement placés » si les élèves restent ; décochez-la sinon.
3. Cliquez sur « Créer la copie ». Le plan temporaire s’ouvre.
4. Dans « Informations », remplissez « Titre », « Date », « Organisme / entreprise accueillie » et « Nombre d’invités ».
5. Placez chaque invité ou élève avec « + Ajouter… » (groupes « Invités » et « Élèves »), ou cliquez sur « Placer automatiquement les invités dans les lits libres ».
6. « Retirer tous les élèves du plan » ne garde que les invités.
7. Cliquez sur « PDF du plan » pour l’imprimer.
8. Pour supprimer : « Supprimer ce plan », puis « Confirmer la suppression ».

**Où vont les données**

Chaque plan temporaire est une ligne de la table Grist « Plans_temporaires ». Chaque changement est enregistré aussitôt. Le PDF est téléchargé.

**Bon à savoir**

- Les invités s’appellent « Invité 1 », « Invité 2 »… Le widget ne demande pas leur nom.
- 300 invités au plus.
- Si vous baissez le nombre d’invités, les invités en trop sont retirés de leur chambre.
- Un plan temporaire supprimé est copié dans la « Corbeille » du widget.
- Les plans temporaires sont rangés du plus récent au plus ancien, selon leur date.
- Quand aucun plan temporaire n’est ouvert, la page d’un plan temporaire ramène à la liste des plans d’internat (depuis l’alpha 0.73.13 ; avant, aux cahiers).
- Un plan temporaire garde la liste des élèves qui y sont placés. Il n’est pas proposé à l’effacement des élèves partis (Administration, onglet « Données et RGPD ») : supprimez les plans temporaires dont vous n’avez plus besoin.

## Options

**À quoi ça sert**

Cette page montre qui suit quelle option et quelle langue vivante, d’après le dossier d’inscription. Un clic sur une option affiche la liste de ses élèves.

**Qui y a accès**

Le domaine « Vie scolaire ». La page ne modifie rien : « Lecture » et « Modification » donnent le même écran. Les options se corrigent dans la fiche de l’élève.

**Pas à pas**

1. Depuis l’espace « Vie scolaire », ouvrez la tuile « Options ».
2. Choisissez l’onglet « Options » ou « Langues vivantes ».
3. Filtrez si besoin par classe et par régime.
4. Cliquez sur une tuile pour voir ses élèves. La dernière tuile regroupe les élèves « Sans option » ou « Sans langue renseignée ».
5. Dans la liste, cliquez sur « CSV » ou « PDF » pour la garder, sur « Fermer » pour la refermer.
6. La partie « Tableau complet » montre toutes les options, élève par élève. Utilisez « Rechercher un élève… », puis « CSV » ou « PDF ».
7. Cliquez sur un nom pour ouvrir la fiche de l’élève, onglet Scolarité.

**Où vont les données**

Nulle part : la page ne modifie rien. Les fichiers CSV et PDF sont téléchargés.

**Bon à savoir**

- La liste des options vient du réglage de l’établissement (Administration). Tant que ce réglage est vide, le widget prend les réponses trouvées dans les dossiers.
- Une option dont le nom est contenu dans le nom d’une autre (par exemple « Équitation » et « Équitation western ») peut compter un même élève dans les deux tuiles.
- Les langues vivantes sont prises telles qu’elles sont écrites dans les dossiers : deux orthographes d’une même langue font deux tuiles.

## Candidatures maître au pair

**À quoi ça sert**

Cette page liste les étudiants qui ont demandé le poste de maître au pair dans leur dossier, avec leur lettre de motivation. On y décide : recruté ou classé sans suite. Un recrutement change le régime de l’élève en « maître au pair ».

**Qui y a accès**

Le domaine « Vie scolaire » ouvre la page. En « Modification », vous décidez. En « Lecture », vous consultez et imprimez.

Le recrutement modifie aussi le régime de l’élève : d’après la règle Grist proposée par le widget, cette écriture demande un droit de modification sur « Élèves », « Vie scolaire » ou « Intendance ».

**Pas à pas**

1. Depuis l’espace « Vie scolaire », ouvrez la tuile « Candidatures maître au pair ».
2. Choisissez le filtre : « Toutes », « À traiter », « Recrutés » ou « Classées sans suite ». La page s’ouvre sur « À traiter ».
3. Lisez la carte de chaque candidat : classe, régime, âge, lettre de motivation, téléphone et courriel. « Fiche » ouvre la fiche de l’élève.
4. Avant de recruter, réglez la « Date d’effet du recrutement » (par défaut, la date de rentrée).
5. Cliquez sur « Recruté » ou sur « Classé sans suite ».
6. Pour revenir sur une décision, cliquez sur « Rouvrir ».
7. « PDF des candidatures » imprime les candidatures affichées, lettres comprises.

**Où vont les données**

- La décision est rangée dans la table Grist « Candidatures ».
- « Recruté » change aussi le régime de l’élève à la date d’effet. Ce changement est tracé dans la page « Modifications » (tables « Corrections_DM » et « Journal_modifications ») et compté dans les pensions.
- Le PDF est téléchargé.

**Bon à savoir**

- « Rouvrir » ne remet pas l’ancien régime. Corrigez-le dans la fiche si besoin, comme le message vous le rappelle.
- Si l’élève est déjà en régime maître au pair, « Recruté » ne change que la décision.
- Le dossier d’inscription n’est jamais modifié : le changement de régime est une correction rangée à part.
- En « Lecture », le bouton « Classé sans suite » reste cliquable par erreur ; le clic se termine par un message « Action impossible (droits insuffisants ?) » et rien n’est enregistré.
- La lettre de motivation est affichée telle qu’elle figure dans le dossier quand elle est saisie en texte. Déposée en pièce jointe, elle s’affiche « Pièce déposée (lettre jointe au dossier Démarche Numérique) » : le widget n’en montre ni le nom ni l’adresse.

# 14. Intendance

L’espace « Intendance » regroupe deux pages : « Tarifs », réglée une fois par an, et « Pensions », où se calcule la pension de chaque élève, trimestre par trimestre. On y accède depuis l’accueil, tuile « Intendance » (« Tarifs et pensions »).

**Droits, pour toutes les pages de ce chapitre.** Les deux pages dépendent du domaine de droits « Intendance ».

- Avec « Modification », vous pouvez tout saisir et enregistrer.
- Avec « Lecture », un bandeau « Consultation seule » s’affiche en haut de la page. Les cases de saisie sont grisées et les boutons d’enregistrement désactivés. Vous pouvez encore changer de trimestre, de lot et de filtre, ouvrir le détail d’un élève et télécharger les fichiers CSV et PDF.
- Avec « Aucun », les pages n’apparaissent pas.
- Profils prévus par défaut : « Administrateur » et « Intendance » en Modification, « Direction » en Lecture. Les autres profils n’ont pas accès. L’administrateur de l’établissement peut changer ces réglages dans Administration.

**Annuler.** Après un enregistrement, le bouton « ↶ Annuler » de la barre du haut défait la dernière action (sauf la création de tables ou de colonnes). Une ligne supprimée est d’abord copiée dans la corbeille du widget.

**Journal.** Les changements faits dans la page Pensions sont notés dans le journal des modifications (table « Journal_modifications »), avec leur auteur et leur date.

## Tarifs : vue d’ensemble et enregistrement

**À quoi ça sert**

Cette page contient tous les montants qui servent au calcul des pensions : calendrier, vacances, tarif annuel de chaque régime, remises de stage, photocopies, prolongation, nuitées de week-end et frais facultatifs. Elle se règle en début d’année, puis se corrige au besoin.

**Qui y a accès**

Domaine « Intendance ». En Lecture, vous consultez les tarifs et pouvez télécharger le PDF, mais pas les modifier.

**Pas à pas**

1. Ouvrez l’accueil, puis « Intendance », puis « Tarifs ».
2. La page a trois onglets : « Remises de stage », « Tarifs » et « Bilan par classe ». Passez de l’un à l’autre sans perdre vos saisies.
3. Modifiez les montants voulus. Les montants calculés se mettent à jour pendant la saisie et le message « Modifications non enregistrées » apparaît en haut.
4. Cliquez sur « Enregistrer les tarifs ». Le widget vérifie les dates et les modules avant d’enregistrer.
5. Pour abandonner vos changements, cliquez sur « Annuler les changements ».
6. Pour imprimer, cliquez sur « PDF des tarifs ».

**Où vont les données**

- Les tarifs sont enregistrés dans la table Grist « Pension_parametres », avec le nom de la dernière personne qui les a modifiés et la date (« Dernière modification : … » en haut de la page).
- « PDF des tarifs » télécharge un fichier PDF sur votre ordinateur. Il ne contient aucun nom d’élève.

**Bon à savoir**

- Un nouvel enregistrement remplace le précédent. La page ne propose pas de liste des versions successives ; juste après l’enregistrement, le bouton « ↶ Annuler » permet de revenir à la version d’avant.
- Les pensions déjà verrouillées ne changent pas ; les autres sont recalculées avec les nouveaux tarifs.
- Les dates s’écrivent au format jj/mm/aaaa. Sinon, l’enregistrement est refusé avec un message.
- Un régime ou une classe marqué « à compléter » n’a pas encore de réglage enregistré : saisissez ses montants, puis enregistrez.
- Les régimes facturés et les classes affichés viennent des référentiels réglés dans Administration › Régimes et Administration › Classes. Les régimes rangés dans la catégorie externe ou maître au pair n’ont pas de pension : seuls les frais de photocopie leur sont facturés.
- Le PDF imprime ce qui est affiché, même non enregistré. Son sous-titre l’indique (« Valeurs affichées, non encore enregistrées »).

## Tarifs › onglet « Remises de stage »

**À quoi ça sert**

Pendant un stage, l’élève n’est pas au lycée. On lui retire donc une somme par semaine de stage. Cet onglet fixe cette remise par semaine et le nombre de semaines de stage de chaque classe, trimestre par trimestre.

**Qui y a accès**

Domaine « Intendance » (saisie avec Modification, consultation avec Lecture).

**Pas à pas**

1. Dans « Remise de stage par semaine », saisissez le montant pour chaque régime. Le pourcentage du tarif hebdomadaire s’affiche dessous.
2. Dans le tableau, saisissez pour chaque classe le nombre de « Semaines de stage » de chaque trimestre.
3. Les remises de chaque régime et le « Total annuel » se calculent tout seuls.
4. Cliquez sur « Enregistrer les tarifs ».

**Où vont les données**

Table Grist « Pension_parametres », avec le reste des tarifs.

**Bon à savoir**

- Les classes en apprentissage (mention « apprentissage ») n’ont pas de remise de stage. Leur pension se calcule sur les semaines passées au lycée. Leurs périodes en entreprise se règlent dans Administration › Classes.
- La mention « sans vacances » signale une classe pour laquelle les vacances scolaires ne sont pas retirées du décompte (réglage de Administration › Classes).
- Pour un élève présent seulement une partie du trimestre, la remise de stage n’est pas appliquée d’office : la page Pensions affiche alors « présence partielle, remise de stage … à vérifier ».

## Tarifs › onglet « Tarifs »

**À quoi ça sert**

Cet onglet règle le calendrier (trimestres et vacances), le tarif annuel de chaque régime, le repas au ticket, la prolongation de fin d’année et le prix des nuitées de week-end des étudiants de BTS. Les frais facultatifs et les aides sont traités dans la section suivante.

**Qui y a accès**

Domaine « Intendance » (saisie avec Modification, consultation avec Lecture).

**Pas à pas**

1. Rubrique « Trimestres » : pour chaque trimestre, saisissez le « Début », la « Fin » et les « Semaines facturées ». La colonne « Semaines de cours (calendrier) » affiche un ✓ quand le calendrier donne le même nombre de semaines, sinon l’écart. Le nom d’une période se modifie (T1, S1, Période 1…) ; « Ajouter une période » et ✕ ajoutent ou retirent une période.
2. Rubrique « Vacances scolaires » : cliquez sur « Ajouter des vacances », puis saisissez le nom, le premier et le dernier jour sans cours. Le bouton ✕ retire une période.
3. Tableau des tarifs : saisissez le montant de l’« Année scolaire » de chaque régime. Les montants par trimestre, par semaine et la prolongation se calculent tout seuls.
4. Ligne « Repas au ticket » : saisissez son prix.
5. Rubrique « Prolongation de fin d’année » : saisissez la « Date de fin », les « Semaines supplémentaires », puis cochez les classes concernées.
6. Rubrique « Week-ends des étudiants de BTS » (le titre suit le public réglé) : saisissez le « Prix d’une nuitée ». Dans « Nuits facturées et élèves concernés », cochez si besoin les nuits (vendredi, samedi, dimanche), les classes et les régimes. Sans rien cocher : vendredi et samedi, classes post-bac, régimes d’internat.
7. Cliquez sur « Enregistrer les tarifs ».

**Où vont les données**

Table Grist « Pension_parametres ».

**Bon à savoir**

- Montant d’un trimestre = montant annuel ÷ total des semaines facturées × semaines du trimestre.
- Arrivée, départ ou changement de régime en cours d’année : toute semaine de cours commencée est due. Les vacances saisies ici sont retirées du décompte. Les jours fériés isolés n’ont pas à être saisis.
- Une période qui a déjà un lot verrouillé, un avoir ou des saisies garde son nom et ne se retire plus. Les remises de stage et les modules de facturation suivent le nombre de périodes. Le publipostage ne propose que trois champs « Montant du trimestre 1 à 3 ».
- Rubrique « Paiement et avoirs » : « Jours de prélèvement dans le mois » (« 5, 10 » au départ, séparés par une virgule ; ils donnent les modes de paiement de la page Pensions) et « Écart à partir duquel un avoir est proposé » (0,50 € au départ).
- À la première ouverture, les dates des trimestres sont proposées par défaut (de la rentrée au 18 décembre, du 4 janvier au 31 mars, du 1er avril au 30 juin) et tous les montants sont à 0 : vérifiez-les.
- La prolongation s’ajoute au dernier trimestre, seulement pour les classes cochées et pas pour un élève démissionnaire.
- Les nuitées de week-end se cochent dans Vie scolaire, « Présences du week-end », puis s’intègrent à la pension d’un trimestre. Un week-end complet compte deux nuitées.

## Tarifs › « Modules de facturation » (frais facultatifs et aides)

**À quoi ça sert**

Un module ajoute une ligne à la pension de certains élèves : des frais (popinette, sortie, matériel, adhésion…) ou une aide déduite (fonds social, collectivité, association, en dehors de la bourse). Il vise des classes et des régimes, ou des élèves choisis un par un.

**Qui y a accès**

Domaine « Intendance » (saisie avec Modification, consultation avec Lecture).

**Pas à pas**

1. Dans l’onglet « Tarifs », allez à la rubrique « Modules de facturation » et cliquez sur « Ajouter un module ».
2. Saisissez le « Nom du module ».
3. Choisissez le « Type » : « Frais à payer » ou « Aide déduite ».
4. Saisissez le montant par trimestre coché. Pour un montant facturé une seule fois, cochez « une seule fois » : il sera compté au premier trimestre de présence de l’élève parmi les trimestres cochés.
5. Cochez les trimestres concernés.
6. Dans « Concerne », choisissez :
   - « Des classes et des régimes » : cochez les classes et les régimes (ne rien cocher revient à les prendre tous), et au besoin « nouveaux inscrits seulement » ;
   - ou « Des élèves choisis » : tapez au moins deux lettres du nom dans « Ajouter un élève : nom ou prénom… » (la touche Entrée ajoute le premier trouvé), ou choisissez « + toute une classe… ». Le ✕ retire un élève, « Tout retirer » vide la liste.
7. Vérifiez la phrase de résumé sous le module.
8. Cliquez sur « Enregistrer les tarifs ».
9. Pour supprimer un module, cliquez sur « Supprimer le module », puis sur « Confirmer la suppression », puis enregistrez.

**Où vont les données**

Table Grist « Pension_parametres ». Pour un module « Des élèves choisis », ce sont les numéros de dossier des élèves qui sont enregistrés.

**Bon à savoir**

- L’enregistrement est refusé si un module n’a pas de nom, n’a aucun trimestre coché, ou vise « Des élèves choisis » sans élève.
- Dans la page Pensions, les modules apparaissent dans la colonne « Autres frais et aides ». Le montant se corrige élève par élève dans le « Détail ».
- Les modules ne sont pas comptés dans le « Bilan par classe » (une note le rappelle).
- Un module d’aide qui vise des élèves choisis dit indirectement que ces élèves reçoivent une aide sociale. À garder en tête pour le choix du nom du module.

## Tarifs › onglet « Bilan par classe »

**À quoi ça sert**

Il montre, pour chaque classe et chaque régime, le coût annuel : tarif, photocopies, remise de stage, prolongation et montant net. C’est aussi là que se saisissent les frais de photocopie.

**Qui y a accès**

Domaine « Intendance » (saisie avec Modification, consultation avec Lecture).

**Pas à pas**

1. Ouvrez l’onglet « Bilan par classe ».
2. Saisissez la « Photocopie » de chaque classe.
3. Lisez les colonnes « Total », « Remise de stage », « Prolongation » et « Net ».
4. Cliquez sur « Enregistrer les tarifs ».

**Où vont les données**

Table Grist « Pension_parametres ».

**Bon à savoir**

- Total = tarif annuel du régime + photocopies. Net = total − remise de stage + prolongation.
- Les photocopies sont facturées au premier trimestre de présence de l’élève.

## Pensions › onglet « Facturation »

**À quoi ça sert**

Cette page calcule la pension de chaque élève pour chaque période réglée dans Tarifs (T1, T2, T3 au départ) et l’estimation annuelle. Elle classe les élèves en lots de facturation : non boursiers ou boursiers, prélevés ou facturés. Elle signale les anomalies et permet de préparer les fichiers pour l’agence comptable.

**Qui y a accès**

Domaine « Intendance ». En Lecture, vous voyez les montants, les filtres et le détail, et vous pouvez télécharger les fichiers. Vous ne pouvez rien modifier (mode de paiement, bourse, verrouillage).

**Pas à pas**

1. Ouvrez l’accueil, puis « Intendance », puis « Pensions ». L’onglet « Facturation » est ouvert.
2. Sous « Période », cliquez sur un trimestre ou sur « Estimation annuelle ». La tuile « Cas particuliers » limite la liste aux élèves en cas particulier ou dont le calcul a été modifié ; la tuile « Élèves » revient à tous.
3. Sous « Lot de facturation », cliquez sur un lot : « Non boursiers prélevés », « Non boursiers facturés », « Boursiers prélevés », « Boursiers facturés », puis selon les cas « Mode de paiement à définir », un lot complémentaire, « Anomalies à traiter » ou « Tous les élèves ».
4. Affinez avec la recherche « Élève ou tiers payeur… » et les listes : classe, démissionnaires, régime, mode de paiement, bourse, lot au trimestre. « Effacer les filtres » remet tout à zéro.
5. Pour changer le mode de paiement d’un élève, choisissez-le dans la colonne « Mode de paiement » : « Prélevé le 5 du mois », « Prélevé le 10 du mois », « Prélevé (date à préciser) », « Facturé » ou « À définir ». Il y a un mode « Prélevé le … du mois » par jour de prélèvement réglé dans Tarifs. C’est enregistré tout de suite.
6. Si une alerte rouge indique que FREGATA désigne un autre responsable 1, cliquez sur « En faire le tiers payeur » ou sur « Ignorer ».
7. Cliquez sur « Détail » pour ouvrir le calcul d’un élève (voir la section suivante). Un clic sur le nom ouvre sa fiche.

**Où vont les données**

- Le mode de paiement est enregistré comme une correction de la fiche de l’élève (table « Corrections_DM »). La date de prélèvement va dans la table « Intendance_eleves ».
- Le choix du tiers payeur et les alertes ignorées vont dans la table « Intendance_eleves ».
- Chaque changement est noté dans le journal des modifications.

**Bon à savoir**

- Le mode de paiement vient, dans l’ordre : de la saisie faite dans le widget, sinon de la réponse « mode de paiement » du formulaire de la démarche, sinon de FREGATA. La source est indiquée (« repris de FREGATA »).
- Le tiers payeur est un des responsables de la fiche (ou l’élève lui-même). Ses coordonnées viennent de la base élèves. Le numéro de compte bancaire s’affiche masqué : seuls les quatre premiers et les quatre derniers caractères apparaissent. Les règles prévues par le widget réservent ces informations au domaine « Données bancaires ».
- Un montant en orange souligné a été modifié à la main dans le « Détail ».
- Les élèves « Non venu » ne sont pas facturés.
- La recherche « Élève ou tiers payeur… » filtre la liste dès que vous cessez de taper, et non à chaque lettre.
- Sous le tiers payeur s’affichent les pièces du dossier scolaire rangées à l’intendance (fiche d’engagement, mandat, RIB) et leurs alertes, par exemple « Prélevé sans mandat de prélèvement ». Un clic sur une gommette ouvre le document dans Fichiers, si vous avez le droit d’ouvrir ce dossier.
- Ouvrir le « Détail » d’un élève dont le numéro de compte est enregistré à l’intendance laisse une trace de consultation des données bancaires.

## Pensions › fenêtre « Détail » d’un élève

**À quoi ça sert**

Elle montre tout le calcul d’un élève, trimestre par trimestre, et permet de corriger chaque ligne à la main : semaines, montants, remises, bourse, ajustement. Elle sert aussi au suivi comptable de la famille (tiers payeur, commentaire, document joint).

**Qui y a accès**

Domaine « Intendance ». En Lecture, la fenêtre s’ouvre mais les cases sont grisées.

**Pas à pas**

1. Dans le tableau, cliquez sur « Détail » sur la ligne de l’élève.
2. En haut, choisissez au besoin le « Tiers payeur » : un des responsables ou « L’élève lui-même ».
3. Si un changement de régime ou de classe apparaît, saisissez sa « Date d’effet ».
4. Dans « Suivi comptable », lisez les pièces du dossier scolaire. Saisissez un « Commentaire » (affiché sous le tiers payeur) et, si besoin, le lien d’un « Document joint au commentaire ».
5. Dans le tableau, une case vide reprend le calcul automatique (valeur grisée). Saisissez une valeur pour la remplacer : elle apparaît en orange. Lignes disponibles : semaines dues, pension, prolongation, photocopie, chaque module, semaines et remise de stage, remise de bourse (boursiers), remise maladie (sur justificatif), ajustement (+ ou −), commentaire.
6. Cliquez sur « Enregistrer ».
7. Pour effacer les saisies manuelles de l’élève, cliquez sur « Revenir au calcul automatique ». La fenêtre affiche ce qui sera effacé et le bouton devient « Confirmer : revenir au calcul automatique » : cliquez de nouveau pour confirmer.
8. « ← Élève précédent » et « Élève suivant → » parcourent la liste affichée. « Fermer ✕ » ou la touche Échap ferme la fenêtre.

**Où vont les données**

- Les saisies du calcul vont dans la table « Pension_ajustements » (une ligne par élève).
- Le tiers payeur, le commentaire et le lien vont dans la table « Intendance_eleves ».
- La date d’effet va dans la table « Corrections_DM ».
- Chaque changement est noté dans le journal des modifications, avec l’ancienne et la nouvelle valeur.

**Bon à savoir**

- Les trimestres verrouillés (🔒) ne sont plus modifiables : les cases y sont grisées.
- « Revenir au calcul automatique » efface d’un coup les saisies manuelles de l’élève, pour tous les trimestres non verrouillés, après confirmation. Les trimestres verrouillés restent intacts, ainsi que les nuitées de week-end intégrées et la bourse annuelle.
- Si une autre personne a modifié la pension de l’élève depuis l’ouverture de la fenêtre, rien n’est enregistré : la fenêtre montre sa version, avec vos cases modifiées reportées par-dessus. Vérifiez, puis cliquez de nouveau sur « Enregistrer » pour remplacer sa version.
- Les nuitées de week-end intégrées s’affichent avec leurs dates. Le lien « Annuler l’intégration » les retire de ce trimestre.
- La remise de bourse se saisit quand les montants sont connus ; avant, la case affiche « à venir ».
- Le lien du « Document joint au commentaire » n’est accepté que s’il commence par http ou https. Il s’ouvre par « Annexe ↗ ».

## Pensions › lot « Anomalies à traiter » et dates de changement

**À quoi ça sert**

Ce lot rassemble les élèves dont le calcul ou le paiement pose question : régime sans tarif, présence partielle à vérifier, responsable différent dans FREGATA, pièce manquante, date de prélèvement à préciser, nuitées non intégrées. Il liste aussi les changements de régime ou de classe dont la date manque.

**Qui y a accès**

Domaine « Intendance » (saisie avec Modification).

**Pas à pas**

1. Cliquez sur la tuile « Anomalies à traiter ».
2. Si le cadre « Date de changement manquante » apparaît, saisissez pour chaque ligne la « Date d’effet » (jj/mm/aaaa), puis cliquez sur « Enregistrer ».
3. S’il s’agissait seulement d’une faute de saisie corrigée, et non d’un vrai changement, cliquez sur « Erreur de saisie, pas un changement ».
4. Traitez les autres alertes affichées en rouge sous le nom de l’élève ou sous le tiers payeur.

**Où vont les données**

Table « Corrections_DM » (date d’effet ou mention « sans objet ») et journal des modifications.

**Bon à savoir**

- Sans date, le nouveau régime est facturé toute l’année.
- Avec la date, le calcul se refait selon les semaines passées dans chaque régime.

## Pensions › verrouiller un lot (validation par l’agence comptable)

**À quoi ça sert**

Quand l’agence comptable a validé un lot pour un trimestre, on le verrouille. Les montants de ses élèves sont alors figés : ils ne bougent plus, même si un tarif ou une fiche change ensuite. Un élève qui arrive dans le lot après le verrouillage va dans un lot complémentaire.

**Qui y a accès**

Domaine « Intendance » avec Modification.

**Pas à pas**

1. Choisissez un trimestre (T1, T2 ou T3) et un lot de facturation (« Non boursiers prélevés », « Non boursiers facturés », « Boursiers prélevés » ou « Boursiers facturés »).
2. Vérifiez le bandeau : nombre d’élèves, total et éventuelles anomalies.
3. Cliquez sur « Verrouiller le lot T… (validé par l’agence comptable) ».
4. Cliquez une seconde fois sur « Confirmer : verrouiller … élèves ».
5. Le bandeau devient « Lot validé et verrouillé », avec la date et l’auteur.
6. Si des élèves entrent ensuite dans ce lot, un message rouge les cite. Cliquez sur « Ouvrir le lot complémentaire … », vérifiez-le, puis verrouillez-le de la même façon. Il prend un numéro (« Lot complémentaire prélevés n°1 », …).
7. Pour défaire un verrouillage, cliquez sur « Déverrouiller », puis sur « Confirmer le déverrouillage ».

**Où vont les données**

- Les montants figés sont enregistrés dans la table « Pension_verrous », avec la liste des élèves, leur tiers payeur, leur mode de paiement et le détail des montants.
- Le verrouillage et le déverrouillage sont notés dans le journal des modifications.
- Un déverrouillage supprime la ligne de « Pension_verrous » ; une copie va dans la corbeille du widget.

**Bon à savoir**

- Un lot vide ne peut pas être verrouillé.
- On ne verrouille pas l’estimation annuelle : choisissez un trimestre.
- Dans un lot verrouillé, la mention « calcul actuel : … » signale que le calcul d’aujourd’hui diffère du montant figé. La différence se règle par un avoir (onglet « Avoirs »), pas en déverrouillant.
- Un élève en lot complémentaire retrouve son lot habituel aux trimestres suivants.

## Pensions › « Estimation annuelle » et bourse annuelle

**À quoi ça sert**

Cette vue donne, pour chaque élève, les trois trimestres et une estimation de l’année. Les bourses annuelles encore non déduites et les nuitées de week-end prévues y sont prises en compte.

**Qui y a accès**

Domaine « Intendance » (saisie de la bourse avec Modification).

**Pas à pas**

1. Cliquez sur la tuile « Estimation annuelle ».
2. Dans un lot de boursiers (ou « Tous les élèves »), saisissez la « Bourse annuelle » de chaque boursier dans la colonne prévue.
3. Quittez la case : la valeur est enregistrée tout de suite.

**Où vont les données**

Table « Pension_ajustements » (bourse annuelle) et journal des modifications.

**Bon à savoir**

- L’estimation déduit la part de bourse annuelle qui n’a pas encore été saisie trimestre par trimestre (« bourse déduite »).
- Elle ajoute les nuitées de week-end non encore intégrées, passées et prévues.
- Elle sert à préparer et à informer. Seuls les trimestres verrouillés sont des montants validés.

## Pensions › « Télécharger ce lot (CSV) » et « Éditer la vue en PDF »

**À quoi ça sert**

Ces boutons produisent les fichiers à transmettre à l’agence comptable ou à archiver, pour le lot et la période affichés.

**Qui y a accès**

Domaine « Intendance », en Lecture comme en Modification.

**Pas à pas**

1. Choisissez la période, le lot et, si besoin, les filtres.
2. Cliquez sur « Télécharger ce lot (CSV) » pour un fichier tableur, ou sur « Éditer la vue en PDF » pour un document imprimable.

**Où vont les données**

Un fichier est téléchargé sur votre ordinateur. Il contient des données personnelles :

- le fichier CSV d’un lot en préparation contient le nom, le prénom, la classe, le régime, le statut, la mention boursier ou non, le mode de paiement, le tiers payeur (nom, lien, adresse, téléphone, adresse électronique, nom de la banque), tous les montants, les cas particuliers, le suivi comptable et les commentaires ; il ne contient pas le numéro de compte ;
- le PDF contient le nom de l’élève, sa classe, le tiers payeur avec son téléphone et les montants.

**Bon à savoir**

- Rangez ces fichiers dans un espace protégé et supprimez-les quand ils ne servent plus. À compléter : lieu de rangement prévu par l’établissement.
- Pour un lot verrouillé, les fichiers reprennent les montants figés. Le fichier CSV d’un lot verrouillé ne tient pas compte des filtres ; le PDF ne tient compte que des filtres de classe et de régime.
- Dans un lot en préparation qui contient des élèves déjà figés ailleurs (par exemple « Tous les élèves »), le fichier CSV reprend le total figé mais le détail des montants du calcul actuel. Vérifiez avec le PDF en cas de doute.

## Pensions › onglet « Avoirs »

**À quoi ça sert**

Un lot verrouillé ne se modifie plus. Ce qui a été facturé en trop (démission, montant revu à la baisse, bourse recalculée) se rend donc par un avoir. Le widget propose les avoirs nécessaires, calcule les reliquats ou reversements de bourse et prépare les documents pour l’agence comptable.

**Qui y a accès**

Domaine « Intendance ». En Lecture, vous voyez les propositions et les avoirs et pouvez télécharger les PDF et le CSV. Les boutons d’action n’apparaissent pas.

**Pas à pas**

1. Dans Pensions, cliquez sur l’onglet « Avoirs ». Un chiffre rouge sur l’onglet indique le nombre de démissions à traiter.
2. Rubrique « À traiter » : choisissez « Démissions », « Toutes les baisses » ou « Ignorées ».
3. Pour chaque proposition, vérifiez le « Facturé », le « Dû aujourd’hui » et, pour un boursier, saisissez la « Bourse recalculée » transmise par le service des bourses. Le montant de l’avoir et les régularisations se recalculent.
4. Corrigez au besoin le montant et le motif, puis cliquez sur « Enregistrer ». Si rien n’est à rendre, cliquez sur « Ignorer ». « Rétablir » fait revenir une proposition ignorée.
5. Rubrique « Avoirs et régularisations émis » : passez le statut à « Transmis » quand le document est envoyé à l’agence comptable. La date du jour s’inscrit.
6. Cliquez sur « PDF » pour un avoir, « PDF des avoirs à transmettre » pour tous ceux qui ne sont pas encore transmis, « PDF de la liste » ou « CSV » pour la liste complète.
7. Pour un cas non proposé, ouvrez « Créer un avoir à la main ». Choisissez l’élève et le trimestre verrouillé, saisissez le montant et, si besoin, la bourse recalculée, le reliquat, le reversement ou le complément, puis le motif. Cliquez sur « Créer l’avoir ».
8. Pour supprimer un avoir non transmis, cliquez sur ✕, puis sur « Confirmer ».

**Où vont les données**

- Avoirs, régularisations et propositions ignorées : table « Pension_avoirs », avec l’auteur et la date de création.
- Les PDF (« Avoir_AV_<année>_<numéro>.pdf », une page par avoir) et le CSV sont téléchargés sur votre ordinateur. Ils contiennent le nom de l’élève, sa classe, le tiers payeur, les montants, les bourses et le motif (qui peut mentionner une démission et sa date).
- La présentation des PDF d’avoir (en-tête, textes avant et après) se règle dans les modèles de documents du Secrétariat (modèle « Avoir »).

**Bon à savoir**

- Numérotation : « AV-année-numéro » pour un avoir, « RG-année-numéro » pour une régularisation sans avoir. L’année du numéro est celle du début du calendrier des tarifs ; les titres de la page et de la liste PDF prennent l’année de la date de rentrée (depuis l’alpha 0.73.13). Les deux sont les mêmes quand le calendrier commence l’année de la rentrée. Une série commencée ne change pas d’année en cours d’année.
- Un avoir ne peut pas dépasser le montant facturé, moins les avoirs déjà émis. Le surplus de bourse devient un « Reliquat de bourse à verser à la famille ».
- Quand la famille doit de l’argent, le widget propose d’abord un « Reversement de bourse dû par la famille », puis un « Complément de pension à facturer ».
- Si vous réduisez à la main le montant proposé, la différence n’est reportée nulle part.
- Une proposition n’apparaît que si l’écart atteint le seuil réglé dans Tarifs, rubrique « Paiement et avoirs » (0,50 € au départ).
- Un avoir « Transmis » ne peut plus être supprimé depuis le widget.
- Un numéro n’est jamais redonné, même après une suppression : la suite peut avoir des trous (règle gardée le 8 décembre 2026). Le widget relit la liste avant d’attribuer un numéro, puis vérifie qu’il est unique ; si cette vérification échoue, un message le dit.

## Pensions › onglet « Statistiques »

**À quoi ça sert**

Il présente des bilans chiffrés, tous lots confondus, pour le secrétariat général ou la direction. Un explorateur permet aussi de construire un tableau à la carte.

**Qui y a accès**

Domaine « Intendance », en Lecture comme en Modification.

**Pas à pas**

1. Dans Pensions, cliquez sur l’onglet « Statistiques ».
2. « Bilan général » affiche le bilan financier, les bourses, l’estimation annuelle, les montants par lot et par régime, l’avancement de la facturation et les effectifs facturés. Choisissez « PDF portrait » ou « PDF paysage », puis cliquez sur « PDF du bilan ».
3. « Explorateur (tableau à la carte) » : cliquez sur un des « Modèles » (par exemple « Photocopies par classe (année) »), ou réglez vous-même :
   - « Période » (rien de coché = toute l’année) et « Lots verrouillés » ;
   - « Lots » (rien de coché = tous les lots) ;
   - « Filtres » : classe, régime, bourse, mode de paiement, « inclure les lignes à 0 € » ;
   - « Présentation » : « Regrouper par », « Puis par » et « Postes affichés ».
4. Cliquez sur « CSV » ou « PDF » pour télécharger le tableau. « Réinitialiser » revient au réglage de départ.

**Où vont les données**

Rien n’est enregistré dans Grist. « PDF du bilan », « CSV » et « PDF » téléchargent un fichier sur votre ordinateur. Le bilan général ne contient aucun nom. L’explorateur peut contenir des noms d’élèves ou de tiers payeurs si vous regroupez par « Élève (détail) » ou « Tiers payeur ».

**Bon à savoir**

- Les trimestres verrouillés comptent pour leurs montants figés.
- La ligne « Bourses annuelles déclarées, réparties par tiers » est indicative.
- Dans l’explorateur, « Élèves » compte chaque élève une seule fois par ligne, même s’il apparaît sur plusieurs trimestres.

## Pensions › « Unifier les données » (documents issus d’une ancienne version)

**À quoi ça sert**

Les anciennes versions du widget recopiaient les coordonnées du tiers payeur dans la table d’intendance. Ce bouton les rattache aux responsables de la base élèves, puis retire les anciennes colonnes, pour qu’il n’existe plus qu’une seule copie.

**Qui y a accès**

Domaine « Intendance » avec Modification pour voir le récapitulatif. Le retrait des anciennes colonnes modifie la structure du document Grist : depuis l’alpha 0.73.2, seul le **propriétaire** du document peut confirmer l’unification. Pour un autre compte, le récapitulatif s’affiche avec l’explication, sans bouton de confirmation.

**Pas à pas**

1. Le cadre « Les coordonnées des tiers payeurs sont encore copiées dans la table d’intendance (ancienne version) » s’affiche en haut de la page Pensions.
2. Cliquez sur « Unifier les données ». Rien n’est encore modifié : un cadre « Avant d’unifier » indique le nombre de lignes concernées, les tiers payeurs repris tels quels dans la base élèves, ceux qui ne le seront pas (avec la raison) et les cas particuliers, dates ou régimes saisis par l’intendance.
3. Si besoin, cliquez sur « Télécharger les anciennes colonnes (CSV) » pour les garder.
4. Cliquez sur « Confirmer : unifier les données » (compte propriétaire), ou sur « Ne pas unifier ».
5. Attendez le message « Données unifiées : les tiers payeurs pointent désormais vers les responsables de la base élèves ».

**Où vont les données**

- Les coordonnées manquantes sont ajoutées aux fiches des élèves (table « Corrections_DM », avec trace au journal).
- Le tiers payeur désigné est enregistré dans « Intendance_eleves ».
- Ce qui n’entre pas dans la base élèves (tiers payeur aux coordonnées différentes, élève introuvable, aucun emplacement libre, cas particulier, dates d’entrée et de sortie, régime) est recopié dans le commentaire de l’intendance, daté.
- Un fichier CSV des anciennes colonnes est téléchargé juste avant leur retrait ; si le téléchargement échoue, rien n’est modifié.
- Les anciennes colonnes sont ensuite retirées de « Intendance_eleves ».

**Bon à savoir**

- Le retrait des anciennes colonnes ne passe ni par la corbeille ni par « ↶ Annuler » : gardez le fichier CSV, et faites une sauvegarde avant (Administration › Données et RGPD).
- Les coordonnées différentes de celles de la fiche ne sont pas remplacées : elles vont dans le commentaire de l’intendance, à vérifier ensuite.
- Si aucun emplacement de responsable n’est libre, le tiers n’est pas rattaché ; ses coordonnées vont aussi dans le commentaire.

# 15. Infirmerie

L’espace « Infirmerie » réunit la santé des élèves, les listes par classe, les statistiques de santé, le carnet de bord et la fiche santé de chaque élève. Il dépend des domaines « Infirmerie » et « Données médicales ».

Informations à fournir par l’établissement :

- À compléter : la personne de l’infirmerie chargée de la fiche santé, et la durée de conservation des notes du carnet de bord.

## Santé des élèves

**À quoi ça sert**

Cette page donne, pour tous les élèves inscrits, les antécédents, les allergies, les traitements et les suivis particuliers. Les informations viennent du dossier d’inscription, complétées ou corrigées par l’infirmerie.

**Qui y a accès**

Le domaine « Infirmerie » ouvre la page. Il faut aussi « Élèves » et « Données médicales » au moins en « Lecture » : sinon la page reste vide ou les informations de santé sont masquées. En « Lecture », vous consultez et imprimez ; en « Modification », vous mettez à jour les fiches et le carnet de bord.

Par défaut : Infirmier et CPE en Modification. Les autres profils, Administrateur compris, n’y ont pas accès.

**Pas à pas**

1. Depuis l’accueil, ouvrez l’espace « Infirmerie », puis la tuile « Santé des élèves ».
2. Choisissez l’onglet « Antécédents », « Allergies », « Traitements » ou « Suivi particulier ». Chaque onglet indique son nombre d’élèves.
3. Filtrez par classe et par régime si besoin.
4. Lisez la colonne « Repères » : ATCD, ALLERGIE, TRAITEMENT, PAI, PPS, SUIVI et les repères ajoutés par l’infirmerie.
5. Cliquez sur « PDF » pour imprimer la liste (sauf dans « Suivi particulier »).
6. Cliquez sur le nom d’un élève pour ouvrir sa fiche santé.

**Où vont les données**

Cette page n’enregistre rien. Le PDF est téléchargé sur votre ordinateur ; il porte la mention « Document confidentiel ».

**Bon à savoir**

- Une réponse comme « non », « aucun », « néant », « RAS » ou « / » n’est pas comptée comme une information médicale.
- « Suivi particulier » liste les élèves qui ont au moins une note du carnet marquée « particulier ».
- Le widget inscrit les exports PDF de l’infirmerie dans le journal des consultations.
- Si des aménagements d’épreuve avaient été saisis à l’infirmerie dans une ancienne version, un bandeau propose « Les transférer au secrétariat ». Le transfert les range dans la page « Aménagement d’épreuve » du secrétariat et les retire de la fiche santé.

## Listes par classe

**À quoi ça sert**

Une liste par classe, avec les repères santé, l’état des documents de santé du dossier scolaire et une case pour écrire vite une note au carnet de bord. Le PDF sert aux sorties et aux stages.

**Qui y a accès**

Le domaine « Infirmerie ». En « Modification », vous ajoutez des repères et des notes rapides. En « Lecture », vous consultez et imprimez.

**Pas à pas**

1. Ouvrez l’espace « Infirmerie », puis la tuile « Listes par classe ».
2. Cochez « Afficher seulement les dossiers de santé incomplets » pour ne garder que les élèves à qui il manque un document.
3. Pour ajouter un repère (exemple : asthme), tapez-le dans « + repère », puis validez. Le ✕ d’une pastille retire le repère.
4. Pour une note rapide, écrivez dans « Écrire une note… », cochez « Suivi particulier » si elle demande un suivi particulier, puis cliquez sur « Ajouter la note » ou appuyez sur Entrée.
5. Cliquez sur « PDF » pour imprimer toutes les classes affichées.

**Où vont les données**

- Les repères sont rangés dans la fiche santé (table Grist « Infirmerie_sante »).
- Les notes rapides vont dans le carnet de bord (table Grist « Infirmerie_carnet »).
- Le PDF est téléchargé ; il contient antécédents, allergies, traitements, repères et documents manquants.

**Bon à savoir**

- La colonne « Documents (dossier scolaire) » montre les pièces de santé rangées avec le secrétariat dans le dossier scolaire.
- Les repères proposés en suggestion sont ceux déjà utilisés pour d’autres élèves.

## Statistiques de santé

**À quoi ça sert**

Des chiffres et des graphiques : nombre et part d’élèves avec antécédents, allergies, traitements, PAI, PPS, suivi particulier, par classe et par régime.

**Qui y a accès**

Le domaine « Infirmerie », en « Lecture » ou « Modification ».

**Pas à pas**

1. Ouvrez l’espace « Infirmerie », puis la tuile « Statistiques de santé ».
2. Filtrez par classe ou par régime si besoin.
3. Lisez les chiffres en haut, puis les graphiques.

**Où vont les données**

Nulle part. Cette page n’a pas de bouton d’export.

**Bon à savoir**

Les pourcentages portent sur les élèves inscrits affichés après filtre.

PAI et PPS ne sont comptés que si votre profil a le domaine « Besoins particuliers » et que le widget reçoit ces réponses ; sinon ces chiffres n’apparaissent pas (jamais 0 par défaut), et la tuile de l’accueil indique « Par classe et par régime ».

## Carnet de bord

**À quoi ça sert**

Toutes les notes de l’infirmerie, datées et rattachées à un élève : passages, soins, contacts avec la famille.

**Qui y a accès**

Le domaine « Infirmerie ». On ajoute une note depuis la fiche santé ou les listes par classe.

**Pas à pas**

1. Ouvrez l’espace « Infirmerie », puis la tuile « Carnet de bord ».
2. Filtrez par classe ou par régime si besoin.
3. Cliquez sur un élève pour ouvrir sa fiche santé et son carnet.

**Où vont les données**

Les notes sont dans la table Grist « Infirmerie_carnet », avec la date et l’auteur posés par Grist.

**Bon à savoir**

- Les notes marquées « particulier » portent la mention PARTICULIER.
- Cette page n’a pas de bouton d’export. Le carnet d’un élève s’imprime avec sa fiche santé.

## Fiche santé d’un élève

**À quoi ça sert**

La fiche réunit tout ce que l’infirmerie sait d’un élève : antécédents, allergies, traitement, repères, PAI / PPS / PAP, carnet de vaccination, dispense d’EPS, aménagements d’épreuve, contacts des responsables, documents de santé et carnet de bord.

**Qui y a accès**

Le domaine « Infirmerie ». En « Modification », les boutons « Mettre à jour la fiche » et « Nouvelle note » apparaissent. La dispense d’EPS se modifie avec le droit de l’infirmerie sur le dossier scolaire ou avec « Dossier scolaire » en Modification.

**Pas à pas**

Pour mettre à jour la fiche :

1. Ouvrez la fiche depuis une liste de l’infirmerie (clic sur le nom).
2. Cliquez sur « Mettre à jour la fiche ».
3. Corrigez les textes « Antécédents médicaux ou chirurgicaux », « Allergies », « Traitement en cours ». Sous chaque champ, la réponse du dossier d’inscription reste affichée.
4. Réglez « Oui » ou « Non » pour PAI, PPS et PAP (bloc « Dispositifs », affiché seulement avec le domaine « Besoins particuliers »).
5. « Revenir à la réponse du dossier » remet le texte d’origine dans le champ.
6. Cliquez sur « Enregistrer la fiche », ou sur « Annuler ».

Pour la dispense d’EPS :

1. Dans « Éducation physique et sportive », cochez « Dispensé(e) d’EPS ».
2. Choisissez « Totale » ou « Partielle », remplissez « du » et « au » (jj/mm/aaaa), puis « Enregistrer ».
3. Le certificat se range avec la gommette du scan ; « Ouvrir ↗ » l’ouvre.

Pour le carnet de bord :

1. Dans « Nouvelle note », écrivez l’observation.
2. Cochez « Particulier : nécessite un suivi particulier » si besoin.
3. Cliquez sur « Ajouter la note ».
4. Sur une note : « Marquer « particulier » » ou « Retirer « particulier » ». Le ✕ supprime la note après un second clic sur « Confirmer ? ».

Pour finir :

- « PDF » imprime la fiche complète avec le carnet de bord.
- « Ouvrir dans le secrétariat » mène aux aménagements d’épreuve.
- « ← Infirmerie » ramène à la liste.

**Où vont les données**

- Les corrections et les repères vont dans la table Grist « Infirmerie_sante », réservée au droit Infirmerie. Le dossier d’inscription n’est pas modifié.
- Les notes vont dans « Infirmerie_carnet ».
- La dispense d’EPS va dans le dossier scolaire de l’élève (table « Dossier_scolaire »), visible du secrétariat pour l’inscription aux examens.
- Le PDF est téléchargé sur votre ordinateur, avec la mention « Document confidentiel ».

**Bon à savoir**

- Un champ modifié porte la mention « modifié par l’infirmerie » ou « mis à jour ». Si vous remettez exactement la réponse du dossier, la fiche suit de nouveau le dossier.
- L’ouverture de la fiche santé d’un élève est inscrite dans le journal des consultations (une fois par élève tant que la page du widget n’est pas rechargée).
- Une note supprimée du carnet est copiée dans la « Corbeille » du widget. D’après la règle Grist proposée, elle n’y est visible que de la personne qui l’a supprimée et de l’administration, et seulement si elles ont aussi le droit Infirmerie.
- Les aménagements d’épreuve sont suivis par le secrétariat ; la fiche santé les affiche seulement.
- Sans le domaine « Besoins particuliers », PAI, PPS et PAP s’affichent « non communiqué », sur la fiche comme dans le PDF.
- Depuis l’alpha 0.73.2, la fiche est relue juste avant l’enregistrement : seules les rubriques que vous avez changées sont écrites. Si une autre personne a changé la même rubrique entre-temps, un message le signale et un second clic remplace sa version.
- Le PDF contient tout le carnet de bord de l’élève. Ne le laissez pas en libre accès.

# 16. Notes entre services

Les notes entre services sont de courts messages adressés à un service ou à tout le monde, ouverts depuis la barre du haut ou l’accueil.

Informations à fournir par l’établissement :

- À compléter : la règle interne sur ce qu’on peut écrire dans une note entre services (pas de détail médical, par exemple).

## Écrire, lire et ranger les notes

**À quoi ça sert**

Les notes entre services remplacent le post-it : vous écrivez un court message à un service (ou à tout le monde), éventuellement au sujet d’un élève. Les personnes de ce service voient un compteur tant qu’elles n’ont pas lu la note.

**Qui y a accès**

Le bouton « ✉ Notes » est dans la barre du haut, pour tout le monde. D’après la règle Grist proposée par le widget :

- il faut le domaine « Élèves » au moins en « Lecture » pour écrire une note, la marquer comme lue ou la mettre à la corbeille ;
- une note adressée à l’« Infirmerie » n’est lue que par les personnes qui ont le droit Infirmerie et par son auteur ;
- seuls l’auteur et l’administration peuvent supprimer une note définitivement.

**Pas à pas**

Pour écrire une note :

1. Cliquez sur « ✉ Notes » dans la barre, ou sur « Écrire une note » dans la carte « Notes entre services » de l’accueil.
2. Ouvrez « Écrire une note » si le bloc est replié.
3. Dans « Pour », choisissez le service : « Tout le monde », « Secrétariat », « Intendance », « Vie scolaire », « Infirmerie », « Direction », « Administration » ou « Enseignants ».
4. Écrivez le « Message ».
5. Si la note concerne un élève, tapez son nom dans « Élève concerné » et choisissez-le dans la liste proposée.
6. Cliquez sur « Envoyer la note », ou appuyez sur Ctrl + Entrée.

Pour lire vos notes :

1. Le compteur du bouton « ✉ Notes » indique les notes non lues pour vous.
2. Ouvrez le panneau. L’onglet « Pour moi » montre les notes adressées à vos services et à tout le monde.
3. Cliquez sur une note pour l’ouvrir : elle est marquée comme lue.
4. « Tout marquer comme lu » marque toutes vos notes d’un coup.
5. « Fiche de l’élève » ouvre la fiche de l’élève concerné.

Pour choisir vos services :

1. En haut du panneau, à côté de « Tes services », cliquez sur « changer ».
2. Cochez les services dont vous voulez recevoir les notes, puis « Enregistrer ».

Pour supprimer une note :

1. Cliquez sur « Supprimer », puis « Mettre à la corbeille » (ou « Garder »).
2. Dans l’onglet « Corbeille », « Restaurer » remet la note ; « Supprimer définitivement » l’efface.

Le ✕ en haut du panneau, ou la touche Échap, ferme le panneau.

**Où vont les données**

Toutes les notes sont dans la table Grist « Notes_services », avec la date, le nom et l’adresse de l’auteur, posés par Grist. La table garde aussi la liste des personnes qui ont lu chaque note et les services choisis par chacun.

**Bon à savoir**

- Par défaut, vos services sont ceux de votre profil (exemple : CPE et Vie scolaire reçoivent les notes « Vie scolaire »). Un profil créé par l’établissement sous un autre nom reçoit les notes du service qu’il peut modifier (vie scolaire, infirmerie, intendance, secrétariat, administration). L’administration peut choisir un autre service pour chaque profil : ligne « Service des notes », sous le tableau d’Administration › Profils et droits. Votre choix personnel, dans le panneau des notes, passe avant.
- Les notes sont relues toutes les 90 secondes : une note envoyée d’un autre poste peut mettre un peu de temps à apparaître. Une nouvelle note est annoncée en bas de l’écran.
- Les notes ne passent pas par le bouton « ↶ Annuler ».
- Une note supprimée définitivement est tout de même copiée dans la « Corbeille » générale du widget.
- Votre brouillon est gardé si le panneau se met à jour pendant que vous écrivez.
- Si le panneau indique que la table des notes n’existe pas encore, le propriétaire du document doit lancer « Compléter l’installation » (Administration › Installation), puis ajouter la règle (Administration › Règles Grist).
- Une note est lisible par beaucoup de monde. N’y écrivez pas d’information médicale ou confidentielle, sauf si elle est adressée à l’infirmerie.
- Une note qui concerne un élève garde le numéro de dossier de cet élève. Les notes ne font pas partie des données proposées à l’effacement des élèves partis (Administration, onglet « Données et RGPD ») : pensez à vider la corbeille des notes et à supprimer définitivement les notes anciennes. À compléter : durée de conservation décidée par l’établissement.

# 17. Administration

La page « Administration » sert à installer et régler le widget. Elle dépend du domaine « Administration ». L’onglet « Formulaire » est décrit au chapitre suivant, l’onglet « Données et RGPD » au chapitre « Données et RGPD ».

## La page « Administration » : vue d’ensemble

**À quoi ça sert.** C’est la page de réglage du widget. Elle réunit l’installation, la déclaration des personnes, les droits de chaque profil, les réglages de l’année, les classes, les régimes, le contrôle de la synchronisation et les outils de sauvegarde.

**Qui y a accès.** Le domaine « Administration ».

- « Aucun » : le bouton « Admin » de la barre n’apparaît pas et la page ne s’ouvre pas.
- « Lecture » : la page s’ouvre avec le bandeau « Consultation seule : ton profil permet de consulter ces données, pas de les modifier. » Les champs sont grisés.
- « Modification » : tout est modifiable, dans la limite de ce que Grist autorise (voir chaque onglet).
- Tant que les profils ne sont pas installés, tout le monde voit tout. La page l’indique : « profils pas encore actifs : tout le monde voit tout ».

**Pas à pas.**

1. Cliquez sur « Admin » dans la barre du haut.
2. Lisez la ligne « Connecté : … · profil : … » : elle rappelle l’adresse de votre compte et votre profil.
3. Choisissez un onglet : « Liste de mise en place », « Installation », « Utilisateurs », « Profils et droits », « Règles Grist », « Année scolaire », « Formulaire », « Classes », « Régimes », « Synchronisation », « Données et RGPD ».

**Où vont les données.** Rien n’est écrit en ouvrant la page.

**Bon à savoir.**

- Tant que l’installation n’est pas faite, seuls « Liste de mise en place » et « Installation » sont cliquables.
- Une pastille rouge sur un onglet signale quelque chose à vérifier : « ! » sur « Formulaire », un nombre sur « Classes » ou « Régimes » (classes ou régimes nouveaux).
- Si un bandeau « Attention : ton adresse est enregistrée « … » mais Grist te connaît sous « … » » apparaît, cliquez sur « Corriger ». Sans cela, les règles ne vous reconnaîtraient pas. Depuis l’alpha 0.73.13, le widget retrouve votre ligne en ignorant les espaces autour de l’adresse et les majuscules, partout de la même façon (droits, mention « toi », « Mon accès », champ {utilisateur} des modèles) : le bandeau apparaît donc aussi pour une adresse enregistrée avec un espace en trop, jamais pour l’adresse d’une autre personne.

## Onglet « Liste de mise en place »

**À quoi ça sert.** Cet onglet liste les étapes pour rendre le widget utilisable dans un établissement. Chaque étape se coche d’elle-même une fois réglée. Il sert aussi à saisir le nom et l’adresse de l’établissement.

**Qui y a accès.** Le domaine « Administration ». En « Lecture », les champs de l’établissement sont grisés.

**Pas à pas.**

1. Ouvrez « Administration », onglet « Liste de mise en place ».
2. Regardez la barre d’avancement et la phrase « n étapes sur 10 ».
3. Pour chaque étape non cochée, cliquez sur « Régler ». Pour revoir une étape faite, cliquez sur « Revoir ». L’étape « Installer OTP » a toujours le bouton « Voir la marche à suivre », qui ouvre l’aide au chapitre « Mise en place ».
4. Les étapes sont, dans l’ordre : « Installer OTP » (depuis l’alpha 0.73.13 ; elle se coche d’elle-même quand la table « Demarche_<numéro>_champs » existe et contient des dossiers), « Brancher le widget sur les dossiers », « Créer les tables du widget », « Renseigner l’établissement », « Régler l’année scolaire et relier le formulaire de la démarche », « Valider les classes », « Valider les régimes », « Saisir le calendrier et les tarifs », « Déclarer les utilisateurs et leurs profils », « Protéger les données dans les règles Grist ». Une étape est marquée « facultatif » : « Personnaliser les documents (logos, pied de page) ». Sous la liste, une phrase donne quatre liens vers les réglages des services (conseil de discipline, plans d’internat, messagerie de la page Modifications, aide « Notre établissement ») : ce n’est pas une étape à cocher.
5. À l’étape « Renseigner l’établissement », remplissez « Nom de l’établissement », « Ville », « Adresse (une ligne par ligne) » et, si vous le souhaitez, « Titre de l’accueil (facultatif, sinon le nom) ». Cliquez sur « Enregistrer l’établissement ».
6. Quand tout est prêt, cliquez sur « J’ai terminé : masquer le rappel sur l’accueil ».

**Où vont les données.** Le nom, la ville, l’adresse et le titre sont rangés dans la table Grist « Parametres_generaux ». Ils figurent ensuite sur l’accueil, les PDF et les courriers.

**Bon à savoir.**

- Le nom de l’établissement est obligatoire pour enregistrer.
- Le rappel masqué se réaffiche avec « Afficher de nouveau le rappel ».
- L’étape « Protéger les données dans les règles Grist » ne peut être vérifiée que par le propriétaire du document. Pour les autres, elle affiche « Vérification réservée au propriétaire du document. »
- Les boutons « J’ai terminé : masquer le rappel sur l’accueil » et « Afficher de nouveau le rappel » ne s’affichent que pour un profil qui peut modifier l’administration.
- Un autre écran sert à la mise en place : les « Premiers pas », qui s’ouvrent tout seuls à la première utilisation (chapitre 5). Les deux écrans partagent le même formulaire de l’établissement.
- D’après les règles prévues par le widget, enregistrer l’établissement demande que votre profil ait « Statistiques » ou « Journal des modifications » en « Modification ». Le profil « Administrateur » de départ les a.

## Onglet « Installation »

**À quoi ça sert.** L’installation crée toutes les tables dont le widget a besoin et vous inscrit comme administrateur. Elle se refait après une mise à jour du widget, pour créer les tables nouvelles.

**Qui y a accès.** L’onglet se voit avec le domaine « Administration ». Mais l’installation doit être faite par le propriétaire du document Grist. Pour un autre compte, elle échoue avec le message « Installation impossible (il faut être propriétaire du document) ».

**Pas à pas.**

1. Ouvrez « Administration », onglet « Installation ».
2. Regardez le tableau : chaque table est « ✓ présente », « à créer » ou « non visible avec ton profil ». Après une mise à jour qui ajoute des droits (alpha 0.73.3 : « Besoins particuliers », « Situation familiale et pièces »), « Droits_profils » et « Utilisateurs » sont « présente, colonnes de droits à ajouter » et un cadre rouge « Installation à compléter » nomme les droits sans colonne.
3. Vérifiez le champ « Ton adresse (compte Grist), qui sera administrateur ».
4. Cliquez sur « Installer les profils ». Si l’installation a déjà été faite, le bouton s’appelle « Compléter l’installation ».
5. Attendez le message « Installation terminée ». Le widget ouvre alors l’onglet « Utilisateurs ».

**Où vont les données.** Les tables sont créées dans le document Grist. Votre adresse est ajoutée à la table « Utilisateurs » avec le profil « Administrateur ». Les huit profils de départ sont écrits dans « Droits_profils ». D’anciens réglages rangés dans « Pension_parametres » sont déplacés vers « Parametres_generaux » et « Parametres_vie_scolaire ».

**Bon à savoir.**

- Vous pouvez cliquer sur « Compléter l’installation » autant de fois que nécessaire : ce qui existe déjà n’est pas recréé. Un droit nouveau reçoit une colonne dans « Droits_profils », remplie avec les valeurs de départ de chaque profil, et une colonne calculée dans « Utilisateurs ».
- Faites « Compléter l’installation » **avant** de saisir dans Grist une règle qui lit un droit nouveau : tant que sa colonne manque, la règle ferme les colonnes protégées à tous les profils, autorisés compris (seul le propriétaire les voit encore). Les onglets « Profils et droits » et « Règles Grist » affichent le même avertissement, et le bloc de règle concerné est marqué « à saisir plus tard ».
- Quand un message parle d’une table du widget qui manque, c’est ce bouton qu’il faut faire cliquer au propriétaire.
- Les profils de départ sont : Administrateur, Infirmier, CPE, Direction, Intendance, Vie scolaire, Secrétariat, Enseignant.
- L’installation ne pose pas les règles d’accès de Grist. Elles se saisissent à la main, une fois (voir « Règles Grist »).
- Juste après l’installation, le bouton « ↶ Annuler » de la barre propose d’annuler « ajout (utilisateur) » : c’est votre propre inscription comme administrateur. Ne cliquez pas dessus.
- D’anciens réglages encore rangés dans la table des tarifs (année, classes, messagerie, plans d’internat…) ne sont plus lus par le widget. Ils ne sont repris qu’une fois « Compléter l’installation » cliqué. Après une mise à jour du widget, faites-le faire par le propriétaire.

## Onglet « Utilisateurs »

**À quoi ça sert.** Vous y déclarez chaque personne avec l’adresse de son compte Grist et vous lui donnez un profil. Les droits changent aussitôt. L’onglet montre aussi les dernières connexions, pour recopier les adresses sans faute.

**Qui y a accès.** Le domaine « Administration ». En « Lecture », la liste est visible mais grisée. En « Modification », vous ajoutez, modifiez et retirez. Une personne sans droit d’administration ne voit que sa propre ligne (règle Grist).

**Pas à pas : ajouter une personne.**

1. Ouvrez « Administration », onglet « Utilisateurs ».
2. Dans le cadre « Ajouter », saisissez le nom, l’adresse et choisissez le profil.
3. Cliquez sur « Ajouter ».

**Pas à pas : ajouter une personne déjà venue.**

1. Demandez à la personne d’ouvrir le widget une fois.
2. Dans « Dernières connexions (adresses exactes connues de Grist) », repérez son adresse marquée « non déclarée ».
3. Cliquez sur « Déclarer » : l’adresse se place dans le cadre « Ajouter ».
4. Saisissez le nom, choisissez le profil, cliquez sur « Ajouter ».

**Pas à pas : ajouter plusieurs personnes d’un coup.**

1. Dans la grande zone de saisie, écrivez une personne par ligne, sous la forme « Nom ; email ; profil ».
2. Cliquez sur « Ajouter la liste ».
3. Lisez le message : les lignes refusées (adresse invalide, déjà déclarée ou profil inconnu) sont citées.

**Pas à pas : modifier ou retirer.**

1. Pour changer un nom, une adresse ou un profil, modifiez la case dans le tableau. Le changement est enregistré dès que vous quittez la case.
2. Pour retirer une personne, cliquez sur « ✕ » au bout de sa ligne.
3. Si, dans « Dernières connexions », la colonne « Situation » indique « déclarée en « … » (majuscules différentes : … ; corrige l’adresse) », cliquez sur « Corriger l’adresse ».

**Où vont les données.** Table Grist « Utilisateurs » (nom, adresse, profil). Les connexions sont dans la table « Connexions » (adresse et date de la dernière visite).

**Bon à savoir.**

- Grist retrouve le profil sans tenir compte des majuscules, mais la règle « chacun voit sa propre ligne » compare l’adresse exactement. Avec une autre casse, la personne ne voit pas sa ligne et le widget ne lui ouvre aucune page. Servez-vous du tableau « Dernières connexions ».
- Il n’y a pas de bouton « Enregistrer » : chaque changement est immédiat. Une erreur se rattrape avec « ↶ Annuler ».
- Une adresse modifiée directement dans le tableau n’est pas contrôlée, contrairement au cadre « Ajouter » (forme de l’adresse, adresse déjà déclarée). Relisez-la.
- Si vous retirez votre propre ligne, le bouton demande « Confirmer ? » : vous perdriez l’accès.
- Une personne retirée va dans la corbeille ; elle peut être restaurée.
- À chaque ouverture du widget, celui-ci reconnaît la personne grâce à une ligne ajoutée dans « Connexions » ; les lignes plus anciennes de la même adresse sont supprimées. Sur un navigateur déjà utilisé, la personne peut être reconnue sans nouvelle ligne : son adresse est retenue par le navigateur.
- Les agents doivent être informés que la date de leur dernière visite est visible de l’administration.
- Un compte non déclaré voit sur l’accueil : « Ton compte n’est pas déclaré dans le widget. » avec l’adresse exacte à transmettre à l’administrateur.

## Onglet « Profils et droits »

**À quoi ça sert.** Un tableau croise les domaines (en lignes) et les profils (en colonnes). Vous y choisissez ce que chaque profil peut voir ou modifier. Le changement vaut pour toutes les personnes du profil.

**Qui y a accès.** Le domaine « Administration ». « Lecture » : tableau visible, grisé. « Modification » : tout est réglable.

**Pas à pas.**

1. Ouvrez « Administration », onglet « Profils et droits ».
2. Dans la case d’un profil et d’un domaine, choisissez « Aucun » (invisible), « Lecture » ou « Modification ».
3. Pour créer un profil, saisissez son nom dans « Nom du nouveau profil (ex. Infirmerie) » et cliquez sur « Ajouter un profil ». Il est créé avec « Aucun » partout : réglez ensuite ses droits.
4. Pour supprimer un profil, cliquez sur « ✕ » à côté de son nom. Le bouton n’existe que si aucun utilisateur n’a ce profil.

**Où vont les données.** Table Grist « Droits_profils ».

**Bon à savoir.**

- Les seize domaines sont : Élèves, Données bancaires, Données médicales, Besoins particuliers, Situation familiale et pièces, FREGATA, Intendance, Vie scolaire, Statistiques, Tableaux de travail, Journal des modifications, Conseil de discipline, Secrétariat, Dossier scolaire, Infirmerie, Administration.
- Sous le tableau, la ligne « Service des notes » dit de quel service chaque profil reçoit les notes entre services. « Automatique » : le service du profil de départ, sinon celui du domaine que le profil peut modifier. Ce n’est pas un droit : chacun peut ensuite choisir ses services dans le panneau des notes.
- « Données bancaires », « Données médicales », « Besoins particuliers » et « Situation familiale et pièces » protègent des colonnes ; ils n’ouvrent pas de page, et « Lecture » et « Modification » y reviennent au même.
- Un cadre « Réglages incohérents » prévient si un profil a un service ouvert sans le domaine « Élèves » (ses pages s’afficheraient vides), ou « Infirmerie » sans « Données médicales ». Il signale aussi, d’après les décisions de l’établissement : « Données médicales » ouvert à un autre profil que CPE, Infirmier et Administrateur, et ouvert à l’Administrateur (réglage de départ, à fermer si l’administration du widget n’en a pas besoin) ; « Besoins particuliers » ouvert à un autre profil qu’Administrateur, Direction, Secrétariat, CPE et Infirmier ; « Situation familiale et pièces » ouvert à un autre profil qu’Administrateur, Direction, Secrétariat et CPE.
- Un droit dont la colonne manque encore (installation à compléter) s’affiche « à installer », grisé, dans chaque profil.
- Le profil « Administrateur » garde toujours « Administration » en « Modification », pour éviter de se bloquer.
- Chaque changement est immédiat. Il se rattrape avec « ↶ Annuler ».
- Un profil ne peut pas être renommé : il faut en créer un autre.
- Au départ, le profil « Administrateur » n’a pas accès à l’infirmerie, et « Direction » n’a ni les données bancaires, ni les données médicales, ni l’infirmerie. Les droits de départ sont détaillés au chapitre 6.

## Onglet « Règles Grist »

**À quoi ça sert.** Cet onglet donne, bloc par bloc, les règles d’accès à saisir une seule fois dans Grist. Ce sont elles qui protègent réellement les données. Pour le propriétaire du document, l’onglet vérifie aussi que les règles installées sont bien celles attendues.

**Qui y a accès.** Le domaine « Administration ». La saisie des règles se fait dans Grist, par le propriétaire du document. La vérification automatique n’est lisible que par lui.

**Pas à pas.** Les étapes sont celles écrites dans l’onglet.

1. Vérifiez que votre adresse figure dans l’onglet « Utilisateurs » avec le profil Administrateur. Sinon vous vous bloqueriez l’accès.
2. Dans les permissions avancées de Grist, cliquez sur « Ajouter des propriétés d’utilisateur » : Nom « Acces », Table « Utilisateurs », Attribut « user.Email », Colonne « Email ».
3. Cochez en haut de la page la case « Pour chaque ajout de règle pour une table, ajouter automatiquement une règle donnant tous les droits au groupe OWNER ».
4. Pour chaque bloc de l’onglet, dans l’ordre des lignes : dans Grist, « Ajouter des règles pour la table » (ou « Ajouter une règle de colonnes ») ; dans le widget, cliquez sur « Copier » et collez la condition dans Grist ; puis cliquez sur les lettres indiquées pour les passer en rouge. Les autres lettres restent neutres.
5. Dans Grist, cliquez sur « Enregistrer », puis testez avec « Voir en tant que ».
6. Revenez dans l’onglet et lisez le cadre « Vérification automatique des règles installées ».

**Où vont les données.** Le widget n’écrit rien : les règles se saisissent dans Grist. Le bouton « Copier » place la condition dans le presse-papiers.

**Bon à savoir.**

- Les lettres : R = lire, C = créer, U = modifier, D = supprimer.
- Devant chaque table : « ✓ » règle conforme, « ○ » règle absente, « ✗ » règle différente. Le tableau des écarts dit quoi corriger, ligne par ligne.
- Pour les règles par défaut (« Toutes »), n’ajoutez aucune ligne : gardez les deux lignes d’origine de Grist.
- Le cadre « Tables sans règle propre » liste les tables qui suivent les règles par défaut. Si l’une contient des données sensibles, donnez-lui les deux lignes d’un domaine.
- Gardez décochée dans Grist l’option qui autorise les Éditeurs à modifier la structure.
- Les colonnes à protéger (santé, banque, besoins particuliers, situation familiale et pièces) dépendent du formulaire de l’établissement : elles se règlent dans l’onglet « Formulaire ». Après un changement, enregistrez la correspondance, puis recopiez la liste à jour dans la règle de colonnes du groupe.
- Un bloc qui lit un droit pas encore installé est marqué « à saisir plus tard » : faites d’abord « Compléter l’installation ». La vérification automatique signale aussi ce cas comme bloquant.
- Tant qu’une règle manque ou diffère, un bandeau rouge reste sur l’accueil. Une fois tout au vert, il disparaît.
- Depuis l’alpha 0.73.13, le bloc « Parametres_generaux » a une ligne de plus, la dernière : « rec.Cle == "webmail_hotes" and user.Access != OWNER », C, U et D en rouge. Elle réserve la liste des webmails autorisés au propriétaire du document. Tant qu’elle n’est pas saisie, la vérification signale « ligne 5 manquante » pour cette table.
- Si vous n’êtes pas propriétaire, l’onglet ne peut pas lire les règles. Ne vous fiez alors ni aux marques devant les tables ni à la ligne sur la propriété « Acces » : demandez au propriétaire d’ouvrir l’onglet.
- À compléter : le chemin exact du menu des permissions avancées dans la version de Grist utilisée.

## Onglet « Année scolaire »

**À quoi ça sert.** Vous y réglez la date de rentrée, le numéro de la démarche suivie et le délai d’alerte de synchronisation. L’onglet signale ce qui n’est plus cohérent avec l’année, et rappelle les étapes du passage à l’année suivante.

**Qui y a accès.** Le domaine « Administration ». « Lecture » : champs grisés. D’après les règles prévues, l’enregistrement demande aussi « Statistiques » ou « Journal des modifications » en « Modification ».

**Pas à pas.**

1. Ouvrez « Administration », onglet « Année scolaire ».
2. Réglez « Date de rentrée ».
3. Laissez vide « Numéro de la démarche » : il est lu automatiquement. Ne le saisissez que pour le forcer.
4. Réglez « Alerte si pas de synchronisation depuis (jours) » (de 1 à 90 ; 7 au départ).
5. Lisez le cadre « À vérifier » s’il apparaît.
6. Cliquez sur « Enregistrer les réglages de l’année ».

**Pas à pas : passer à l’année suivante** (étapes écrites dans l’onglet).

1. Faites une sauvegarde (onglet « Données et RGPD »).
2. Mettez à jour la date de rentrée, puis vérifiez la correspondance des colonnes (onglet « Formulaire »).
3. Mettez à jour les trimestres et les tarifs (page Tarifs).
4. Reportez l’effectif d’octobre de l’année écoulée (Statistiques, onglet Effectifs d’octobre).
5. Archivez le journal des modifications (page Modifications), puis purgez les données des élèves partis (onglet « Données et RGPD »).

**Où vont les données.** Table Grist « Parametres_generaux ».

**Bon à savoir.**

- Le cadre « À vérifier » peut signaler : un trimestre ou des vacances hors de l’année, un nombre de semaines facturées différent du calendrier, des classes nouvelles, une synchronisation limitée à d’anciennes dates, un numéro de démarche introuvable ou différent.
- Le lien « recalculer la colonne « Élève » » réécrit, dans les tables du widget, la formule qui affiche le nom de l’élève. Utilisez-le après avoir relié le nom, le prénom ou le numéro de dossier à d’autres questions (onglet Formulaire). Il demande le compte propriétaire. Rien n’est écrit si le numéro de la démarche est inconnu, ou si le nom ou le prénom n’est pas relié à une question.
- La correspondance entre les informations du widget et les questions du formulaire se règle dans l’onglet « Formulaire ».

## Onglet « Classes »

**À quoi ça sert.** Les classes viennent des dossiers synchronisés. Vous réglez ici leur ordre, leur libellé court, leur couleur, leur type et l’examen préparé. Une classe inconnue est ajoutée d’elle-même et ne bloque rien ; il faut seulement la vérifier.

**Qui y a accès.** Le domaine « Administration ». Les boutons « Enregistrer les classes » et « Annuler les changements » n’apparaissent qu’en « Modification ». D’après les règles prévues, l’enregistrement demande aussi « Statistiques » ou « Journal des modifications » en « Modification ».

**Pas à pas.**

1. Ouvrez « Administration », onglet « Classes ».
2. Changez l’ordre avec « ↑ » et « ↓ ». C’est l’ordre des listes et du tableau des effectifs.
3. Vérifiez le « Libellé court » et la « Couleur » de chaque classe.
4. Cochez « Post-bac » si besoin.
5. Dans « Examen », écrivez l’examen passé cette année (vide : aucun). Le lien « Proposer les examens d’après le nom des classes » remplit les cases vides.
6. Dans « Division FREGATA », écrivez le ou les codes de l’export FREGATA, séparés par des virgules.
7. Pour une classe marquée « nouvelle » qui a seulement changé de nom, choisissez « reprend « … » » dans la dernière colonne : ses réglages sont repris.
8. Pour retirer une classe sans élève, cliquez sur « ✕ ».
9. Cliquez sur « Enregistrer les classes ».

**Pas à pas : classe en apprentissage.**

1. Cochez la case « Apprentissage » de la classe : le « Calendrier d’alternance » s’ouvre dessous.
2. Cliquez sur une semaine pour la passer en entreprise. Cliquez de nouveau pour la rendre au lycée.
3. Pour une saisie au jour près, ouvrez « Périodes en entreprise », cliquez sur « Ajouter une période » et saisissez les dates au format jj/mm/aaaa.
4. Décochez « Vacances scolaires » si la classe a cours pendant les vacances.
5. Cliquez sur « Enregistrer les classes ».

**Où vont les données.** Table Grist « Parametres_generaux ». Quand une classe en reprend une autre, ses réglages de pension sont aussi recopiés dans « Pension_parametres », si votre profil a « Intendance » en « Modification ».

**Bon à savoir.**

- Rien n’est enregistré avant le clic sur « Enregistrer les classes ». « Annuler les changements » revient à l’état enregistré. Changer d’onglet abandonne aussi la saisie en cours.
- Quand vous changez le libellé court d’une classe, ses effectifs d’octobre des années passées sont rangés sous le nouveau libellé (le message d’enregistrement le dit). Si ce n’est pas possible (les deux libellés ont un effectif la même année, ou votre profil ne modifie pas les statistiques), le message renvoie à Statistiques › Effectifs d’octobre, « Fusionner avec une classe actuelle ».
- Chaque classe a besoin d’un libellé court. Les périodes en entreprise doivent avoir des dates valides, la fin après le début.
- Changer le libellé court d’une classe déjà connue sépare ses effectifs d’octobre des années précédentes.
- Sans code de division, la classe n’est pas comparée lors du contrôle FREGATA.
- La frise de l’alternance a besoin du calendrier des trimestres : saisissez-le d’abord dans Intendance, Tarifs.
- En apprentissage, la pension se calcule sur les semaines au lycée, sans remise de stage.
- Si vous n’avez pas le droit sur les tarifs, le message précise « tarifs à reprendre par l’intendance ».
- Le lien « Régler les tarifs par classe » ouvre la page Tarifs.

## Onglet « Régimes »

**À quoi ça sert.** Les régimes (interne, demi-pensionnaire, externe…) viennent eux aussi des dossiers. Vous choisissez ici le libellé court et la catégorie de chacun. La catégorie décide de l’internat, des repas et de la facturation.

**Qui y a accès.** Le domaine « Administration ». Les boutons d’enregistrement n’apparaissent qu’en « Modification ». Même remarque que pour les classes sur « Statistiques » ou « Journal des modifications ».

**Pas à pas.**

1. Ouvrez « Administration », onglet « Régimes ».
2. Vérifiez le « Libellé court » de chaque régime.
3. Choisissez sa « Catégorie » : interne, interne-externé, demi-pension, externe, maître au pair ou autre.
4. Changez l’ordre avec « ↑ » et « ↓ ». Retirez un régime sans élève avec « ✕ ».
5. Cliquez sur « Enregistrer les régimes ».
6. Si la colonne « Tarifs » affiche « à compléter », cliquez sur « Régler les tarifs par régime ».

**Où vont les données.** Table Grist « Parametres_generaux ».

**Bon à savoir.**

- Un régime nouveau porte la marque « nouveau » ; sa catégorie est devinée. Vérifiez-la, puis enregistrez.
- Plusieurs régimes peuvent avoir la même catégorie ; chacun garde son tarif.
- « Externe » et « maître au pair » n’ont pas de pension : seulement les photocopies.
- « Annuler les changements » revient à l’état enregistré.

## Onglet « Synchronisation » et alerte de l’accueil

**À quoi ça sert.** L’onglet montre l’état de la dernière synchronisation des dossiers et repère ceux qui posent problème. Sur l’accueil, un bandeau prévient si la dernière synchronisation a échoué ou date de trop longtemps.

**Qui y a accès.** L’onglet : le domaine « Administration ». Le détail des dossiers n’apparaît que si votre profil lit la liste des dossiers (« Demarche_<numéro>_dossiers », réservée depuis l’alpha 0.73.3 au domaine « Administration »). Le bandeau de l’accueil s’affiche pour tout profil qui voit les élèves ; son lien « Voir le détail » n’apparaît qu’avec l’accès à l’administration.

**Pas à pas.**

1. Ouvrez « Administration », onglet « Synchronisation » (ou cliquez sur « Voir le détail » dans le bandeau de l’accueil).
2. Lisez le premier tableau : date de la dernière synchronisation, statut, dossiers retenus, nombre de dossiers lus par le widget.
3. Regardez « Dossiers sans leurs réponses » : ce sont des dossiers présents dans la liste, dont les réponses ne sont pas arrivées.
4. Regardez « Modifiés depuis la dernière synchronisation » : leurs changements arriveront à la prochaine synchronisation.
5. Cliquez sur un numéro de dossier pour l’ouvrir sur le site de la démarche, dans un nouvel onglet.

**Où vont les données.** Rien n’est écrit. L’onglet ne fait que lire.

**Bon à savoir.**

- Le widget ne lance pas la synchronisation. À compléter : qui la lance, et comment.
- Si aucun dossier retenu n’arrive dans le widget, le message explique que le widget n’est sans doute pas branché sur la bonne table.
- La partie « OTP, l’outil de synchronisation » (depuis l’alpha 0.73.13) rappelle ce que fait OTP et renvoie, par « Voir la marche à suivre pour OTP », à l’aide (chapitre « Mise en place ») pour l’installer ou renouveler son jeton. L’adresse d’OTP est à vérifier dans sa documentation. Le jeton et la clé se saisissent seulement dans OTP : le widget n’a aucun champ pour eux.
- Le paragraphe « En cas d’échec » décrit le cas le plus courant : un dossier dont un champ est vide ou saisi à la main.
- Le lien d’un dossier pointe vers l’adresse « demarches-simplifiees.fr ». Elle est gardée tant qu’elle renvoie vers le nouveau site du service (décision du 8 décembre 2026).
- Le délai du bandeau d’alerte se règle dans l’onglet « Année scolaire ».

# 18. Administration › Formulaire

L’onglet « Formulaire » relie le widget au formulaire d’inscription de l’établissement (voir aussi le chapitre 2).

## Relier le formulaire en trois étapes

**À quoi ça sert**

Chaque établissement peut avoir son propre formulaire d’inscription. Cet écran indique au widget quelle question du formulaire donne quelle information : nom, classe, régime, responsables, autorisations… Sans ce réglage, le widget ne reconnaît pas les élèves.

**Qui y a accès**

Le domaine « Administration » ouvre la page. En « Lecture », l’écran s’ouvre en consultation : « Enregistrer la correspondance » est désactivé à l’ouverture. L’enregistrement écrit dans la table « Parametres_generaux » : les règles Grist proposées par le widget le réservent aux profils qui ont « Modification » sur « Statistiques » ou sur « Journal des modifications ». Le même écran apparaît dans les « Premiers pas », à l’étape du formulaire.

**Pas à pas**

1. Ouvrez « Administration », puis l’onglet « Formulaire ».
2. Lisez les trois étapes en tête : « Les informations essentielles », les correspondances à vérifier, « Enregistrer ».
3. Si rien n’est encore relié, le widget fait des propositions de lui-même. Sinon, cliquez sur « Proposer automatiquement ».
4. Restez sur la vue « À vérifier ». Les lignes en orange portent la mention « proposée : à valider ».
5. Pour chaque ligne, comparez la « Question du formulaire » et la « Réponse lue ». Les flèches ◀ et ▶ changent de dossier d’exemple.
6. Si la proposition est juste, cliquez sur « ✓ Valider ». Si tout est juste, cliquez sur « Tout valider ».
7. Si elle est fausse, cliquez sur « changer », ou sur ✕ au bout de la ligne si l’information n’existe pas dans votre formulaire.
8. Vérifiez que les quatre informations marquées « essentielle » sont reliées : nom, prénom, classe, numéro de dossier.
9. Cliquez sur « Enregistrer la correspondance » (« Enregistrer et continuer » dans les premiers pas).
10. Lisez le message d’état : « Correspondance du formulaire enregistrée ».

**Où vont les données**

Dans la table « Parametres_generaux » du document (ligne « formulaire »). Seuls les réglages y sont rangés, aucune réponse d’élève.

**Bon à savoir**

- Rien n’est enregistré avant le clic sur « Enregistrer la correspondance ». « Annuler les changements » revient au dernier enregistrement.
- Sans les informations essentielles, l’enregistrement est refusé.
- « Toutes les informations » montre tout ce que le widget sait lire, y compris ce qui manque dans votre formulaire (« Pas dans ce formulaire »).
- « Tout recommencer » efface toute la correspondance et refait les propositions. Il faut cliquer deux fois : « Confirmer : tout recommencer ».
- Si le message « Les libellés des questions ne sont pas lisibles » s’affiche, les questions apparaissent sous leur nom technique.
- Au changement d’année, vérifiez cet écran : l’onglet « Formulaire » porte un point d’exclamation quand une information manque.
- La « Réponse lue » d’une information protégée (santé, banque, besoins particuliers, situation familiale) ne s’affiche qu’à un profil qui a le domaine correspondant ; sinon elle indique « non communiqué », et la liste des questions dit « réponses protégées » au lieu d’un exemple. Chaque réponse protégée affichée est notée dans le journal des consultations.

## Choisir la question d’une information

**À quoi ça sert**

Quand le widget n’a pas trouvé la bonne question, vous la désignez vous-même. Vous pouvez aussi lire une information dans plusieurs questions, chez la personne qui a déposé le dossier, ou lui donner la même valeur pour tous.

**Qui y a accès**

Le domaine « Administration » (voir la section précédente).

**Pas à pas**

1. Sur la ligne de l’information, cliquez sur « choisir la question » ou sur « changer ».
2. Dans la fenêtre, tapez un mot dans « Chercher dans les questions… ». Les questions les plus ressemblantes sont en tête.
3. Cliquez sur la bonne question. Chaque question indique sa zone, son numéro, son type et un exemple de réponse.
4. Pour retirer une question, cliquez sur le ✕ placé dans son étiquette.
5. Pour une autre façon de lire l’information, cliquez sur « autre façon… » et choisissez dans la liste :
   - « Une question » ;
   - « La première réponse donnée parmi plusieurs questions » (questions qui dépendent d’une autre réponse) ;
   - « Plusieurs questions mises bout à bout » (rue, code postal, commune) ;
   - « Oui si une de ces questions est remplie » (une pièce jointe déposée) ;
   - « Oui si la réponse contient un mot » (une case dans un choix multiple) ;
   - « Le déposant du dossier » ;
   - « La même valeur pour tous les dossiers » ;
   - « Pas dans ce formulaire ».
6. Avec plusieurs questions, ajoutez-les une à une par « + ajouter une question ».
7. Enregistrez par « Enregistrer la correspondance ».

**Où vont les données**

Dans le brouillon de l’écran, puis dans « Parametres_generaux » à l’enregistrement.

**Bon à savoir**

- La touche Échap ferme la fenêtre de choix. La touche Entrée prend la première question de la liste.
- Une information essentielle ne peut pas être mise sur « Pas dans ce formulaire ».
- La fenêtre affiche au plus 160 questions : affinez la recherche si la vôtre n’y est pas.
- Si une question enregistrée a disparu du formulaire, la ligne affiche « Question introuvable dans ce formulaire ».

## Traduire les réponses (« Réponses »)

**À quoi ça sert**

Les familles ne répondent pas toujours avec les mots que le widget attend. Ce tableau montre chaque réponse trouvée dans les dossiers, ce que le widget en comprend, et permet de corriger sa lecture.

**Qui y a accès**

Le domaine « Administration ».

**Pas à pas**

1. Sous la question d’une information, cliquez sur « Réponses ».
2. Lisez les colonnes « Réponse dans les dossiers », « Dossiers » (leur nombre), « Comprise comme ».
3. Dans « Traduire en », choisissez la bonne valeur, ou laissez « automatique ».
4. Pour revenir en arrière, cliquez sur « Effacer les traductions ».
5. Enregistrez par « Enregistrer la correspondance ».

**Où vont les données**

Dans « Parametres_generaux », avec le reste de la correspondance.

**Bon à savoir**

- Sont compris d’office : les cases cochées, oui et non, le sexe et le lien de parenté (« Mère » donne « Mme »), inscription ou réinscription, et les phrases comme « Je ne souhaite pas adhérer… ».
- Une réponse que le widget ne comprend pas est suivie d’un point d’interrogation dans « Réponse lue ».
- Le tableau montre les 14 réponses les plus fréquentes. Les autres sont « gardées telles quelles ».

## Les autorisations

**À quoi ça sert**

Les autorisations (sorties, repas, droit à l’image…) alimentent la fiche de l’élève et le récapitulatif de la vie scolaire. Vous pouvez renommer celles de départ et ajouter celles que votre formulaire demande en plus.

**Qui y a accès**

Le domaine « Administration ».

**Pas à pas**

1. Passez sur « Toutes les informations » et ouvrez le groupe « Vie scolaire et autorisations ».
2. Pour changer le nom d’une autorisation de départ, cliquez sur « renommer », tapez le nom, puis validez avec Entrée.
3. Pour retirer une autorisation absente de votre formulaire, cliquez sur ✕ au bout de sa ligne.
4. Sous « Autres autorisations du formulaire », cliquez sur « + Ajouter une autorisation » et choisissez sa question.
5. Donnez-lui un nom.
6. Réglez « à signaler quand la réponse est » sur « Non » ou « Oui ».
7. Choisissez l’onglet du récapitulatif : « Entrées et sorties » ou « Droit à l’image ».
8. Enregistrez par « Enregistrer la correspondance ».

**Où vont les données**

Dans « Parametres_generaux », avec le reste de la correspondance.

**Bon à savoir**

- Une autorisation retirée disparaît de la fiche et des récapitulatifs de la vie scolaire.
- Le nouveau nom s’applique dans tout le widget.
- Une autorisation ajoutée sans question n’est pas gardée à l’enregistrement, sans message.
- « Supprimer » retire une autorisation ajoutée. Les réponses des familles restent dans les dossiers.

## Questions non utilisées et informations ajoutées

**À quoi ça sert**

Votre formulaire peut poser des questions que le widget ne connaît pas. Vous pouvez les afficher sur la fiche de l’élève, en faire une autorisation, ou les écarter de la liste.

**Qui y a accès**

Le domaine « Administration ».

**Pas à pas**

1. Passez sur « Toutes les informations ».
2. Ouvrez « Questions que le widget n’utilise pas ».
3. Pour une question utile, cliquez sur « + sur la fiche de l’élève ».
4. Pour une question à réponse oui ou non, vous pouvez cliquer sur « + autorisation ».
5. Pour une question sans intérêt, cliquez sur « Ignorer ». « Voir les … questions ignorées » puis « Ne plus ignorer » la font revenir.
6. Ouvrez « Autres informations à afficher » : donnez un nom à l’information et choisissez son onglet (« Fiche › Élève », « Fiche › Familles », « Fiche › Scolarité », « Fiche › Vie scolaire », « Fiche › Besoins particuliers (santé) »).
7. Enregistrez par « Enregistrer la correspondance ».

**Où vont les données**

Dans « Parametres_generaux ». Les réponses elles-mêmes restent dans les dossiers.

**Bon à savoir**

- Une information ajoutée sert aussi dans les tableaux de travail et les courriers.
- Une information rangée dans « Besoins particuliers (santé) » n’est montrée qu’aux profils qui lisent les données médicales. Elle n’entre ni dans les tableaux ni dans les courriers.
- « Supprimer » retire l’information du widget, pas du dossier.

## « Colonnes protégées »

**À quoi ça sert**

Certaines réponses sont sensibles : santé, coordonnées bancaires, besoins particuliers, situation familiale et pièces. Cette liste désigne, groupe par groupe, les colonnes que seuls certains profils peuvent lire. Elle sert à écrire les règles de colonnes de Grist.

**Qui y a accès**

Le domaine « Administration ».

**Pas à pas**

1. Passez sur « Toutes les informations » et ouvrez « Colonnes protégées ».
2. Vérifiez les quatre listes : « Données médicales », « Données bancaires », « Besoins particuliers » (PAI, PAP, PPS, leurs dates, aménagement d’épreuve, document du PAP…) et « Situation familiale et pièces » (situation familiale, jugements, aide sociale à l’enfance, autorité parentale, profession des responsables, résidence, émancipation, pièces d’identité, livret de famille…).
3. Pour protéger une question de plus, choisissez-la dans « + protéger une autre question… ».
4. Pour retirer une protection, cliquez sur le ✕ de la colonne. Elle passe dans la ligne « Lisibles par tous les profils, à ta demande ».
5. Pour revenir en arrière, cliquez sur « protéger de nouveau ».
6. Enregistrez par « Enregistrer la correspondance ».
7. Ouvrez ensuite Administration › Règles Grist et mettez les règles de Grist à jour.

**Où vont les données**

Dans « Parametres_generaux ». Les règles d’accès, elles, sont dans Grist et se saisissent à part.

**Bon à savoir**

- Cet écran ne protège rien à lui seul. La protection n’existe qu’une fois les règles de Grist mises à jour.
- ✕ rend une colonne lisible par tous les profils qui voient les élèves. À n’utiliser qu’en connaissance de cause.
- Les colonnes marquées « (information reliée) » viennent des informations protégées reliées plus haut. Une information ajoutée prend le groupe de sa question.
- Une colonne ne figure que dans un groupe (Grist n’accepte qu’une règle de colonnes par colonne). Une question qui ressemble à plusieurs groupes va dans le premier de cet ordre : banque, santé, situation familiale, besoins particuliers.
- « Proposer automatiquement » ajoute à ces listes les questions dont le texte évoque la santé, la banque, les besoins particuliers (PAP, PAI, PPS, aménagement, AESH, ULIS…) ou la situation familiale (jugement, divorce, émancipation, livret de famille, autorité parentale, aide sociale à l’enfance, tutelle, profession, résidence…). Une pièce jointe d’identité ou d’état civil est protégée en entier : le widget n’affiche que « Pièce déposée ».
- Après une mise à jour qui ajoute un groupe, rouvrez cet écran et cliquez sur « Enregistrer la correspondance » : la liste calculée du nouveau groupe est alors gardée pour tous les comptes.
- Si votre formulaire n’a vraiment aucune question d’un groupe, cochez « Ce formulaire ne contient aucune question … » sous ce groupe, puis enregistrez.

## « Sauvegarder ou partager la correspondance »

**À quoi ça sert**

L’export met les réglages de l’écran dans un fichier. Ce fichier sert de sauvegarde, se transmet à un établissement qui utilise le même formulaire, ou se reprend l’année suivante quand la démarche change de numéro.

**Qui y a accès**

Le domaine « Administration ».

**Pas à pas**

1. Passez sur « Toutes les informations » et ouvrez « Sauvegarder ou partager la correspondance ».
2. Pour sauvegarder, cliquez sur « Exporter ».
3. Pour reprendre un fichier, cliquez sur « Importer un fichier » et choisissez-le.
4. Lisez le message : « Correspondance importée : vérifie-la puis enregistre. »
5. Si des questions du fichier n’existent pas dans votre formulaire, un message en donne la liste. Reliez-les à la main.
6. Vérifiez l’ensemble, puis cliquez sur « Enregistrer la correspondance ».

**Où vont les données**

« Exporter » télécharge un fichier nommé « formulaire_demarche_ » suivi du numéro de la démarche. « Importer » ne change rien dans le document tant que vous n’avez pas enregistré.

**Bon à savoir**

- Le fichier ne contient que des réglages : aucune réponse, aucune donnée d’élève.
- L’export prend l’état affiché, y compris des changements pas encore enregistrés.
- À l’import, les questions sont retrouvées par leur texte, même si leurs noms techniques diffèrent d’un document à l’autre.
- L’import remplace tout le brouillon en cours.

## Ce que deviennent les informations reliées

**À quoi ça sert**

Une information reliée dans l’onglet « Formulaire » est utilisée ailleurs dans le widget. Cette section dit où la retrouver.

**Qui y a accès**

Chaque endroit garde ses propres droits. Les informations de santé ne sont montrées qu’aux profils qui lisent les « Données médicales », les informations bancaires qu’à ceux qui lisent les « Données bancaires ». De même, les besoins particuliers demandent le domaine « Besoins particuliers », et la situation familiale, l’autorité parentale, la profession, la résidence, l’émancipation, les jugements, l’aide sociale à l’enfance et les pièces d’identité le domaine « Situation familiale et pièces ».

**Pas à pas**

1. Fiche de l’élève : ouvrez un onglet (« Élève », « Familles », « Scolarité », « Vie scolaire », « Besoins particuliers ») et lisez le bloc « Autres réponses du formulaire ».
2. Fiche de l’élève, onglet « Familles » : la résidence principale et le destinataire des factures sont en tête ; la profession, le pays et l’autorité parentale sont avec chaque responsable.
3. Infirmerie, fiche santé : lisez le bloc « Autres informations du formulaire » (médecin traitant, inaptitude à l’EPS, fiche d’urgence).
4. Statistiques : lisez les graphiques « Origine sociale » et « Professions des responsables » (domaine « Situation familiale et pièces », tout l’établissement, à partir de 10 élèves).
5. Tableaux de travail : les informations reliées sont proposées comme colonnes.
6. Courriers : les mêmes informations sont proposées comme champs à insérer.

**Où vont les données**

Nulle part de plus : ces écrans lisent les dossiers au moment de l’affichage.

**Bon à savoir**

- Une information n’est proposée que si votre formulaire la contient.
- Les informations de santé et bancaires ne deviennent ni colonne de tableau ni champ de courrier. Celles des besoins particuliers et de la situation familiale le peuvent, mais seulement pour les profils qui ont le domaine : pour les autres, la colonne n’est pas proposée et le champ reste vide.
- Les pièces jointes (jugement, livret de famille, pièce d’identité, document du PAP…) ne s’affichent que « Pièce déposée ».
- « Origine sociale » se calcule d’après la profession du premier responsable, avec quatre groupes : très favorisée, favorisée, moyenne, défavorisée.
- Le destinataire des factures du formulaire désigne le tiers payeur tant que l’intendance n’en a pas choisi un. Le RIB du formulaire sert tant que l’intendance n’a pas saisi le sien.
- Dans les courriers, le pays d’un responsable s’ajoute en dernière ligne de son adresse quand il n’habite pas en France.

# 19. Données et RGPD

Ce chapitre s’adresse d’abord au délégué à la protection des données et à l’administrateur. Il résume où sont les données, puis décrit les outils de l’onglet « Données et RGPD » de l’administration.

## Ce que le widget enregistre

Les réponses des familles restent dans les tables de la démarche, recopiées par OTP (chapitre 3). Tout ce que les services saisissent est rangé dans des tables propres au widget, dans le même document Grist.

| Famille de données | Tables | Contenu |
|---|---|---|
| Comptes et droits | « Utilisateurs », « Droits_profils », « Connexions » | Nom, adresse et profil des agents ; droits de chaque profil ; adresse et date de la dernière visite de chaque agent. |
| Réglages | « Parametres_generaux », « Parametres_vie_scolaire », « Parametres_secretariat », « Pension_parametres », « Modeles_documents » | Établissement, année, classes, régimes, correspondance du formulaire, messagerie ; plans d’internat ; réglages des courriers de discipline ; tarifs ; modèles des documents. Nom de la dernière personne qui a modifié. |
| Suivi des élèves | « Corrections_DM », « Journal_modifications », « Eleves_hors_demarche » | Corrections des réponses (la réponse d’origine est gardée), statut, dates d’arrivée et de sortie, motif de sortie, boursier, mode de paiement ; historique nominatif de chaque changement ; élèves sans dossier, ajoutés depuis FREGATA. |
| FREGATA | « Fregata_import », « Anomalies_decisions » | Dernier export « Apprenants » importé ; décisions prises sur les écarts. |
| Intendance | « Intendance_eleves », « Pension_ajustements », « Pension_verrous », « Pension_avoirs » | Tiers payeur, coordonnées bancaires, liens et commentaires ; calcul des pensions ; lots de facturation verrouillés ; avoirs. |
| Vie scolaire | « Vie_scolaire_eleves », « Weekends_BTS », « Plans_temporaires », « Candidatures » | Chambre d’internat et remarque ; présences du week-end ; plans temporaires ; décisions sur les candidatures maître au pair (les candidatures des parents aux instances ne sont pas enregistrées : la page les lit dans les dossiers). |
| Secrétariat | « Discipline_membres », « Discipline_conseils », « Dossier_scolaire » | Membres du conseil de discipline ; conseils (élève, faits, décision) ; pièces du dossier, inscriptions aux examens, aménagements d’épreuve, dispenses d’EPS. |
| Infirmerie | « Infirmerie_sante », « Infirmerie_carnet » | Fiches santé ; carnet de bord de l’infirmerie. |
| Travail commun | « Tableaux_travail », « Tableaux_valeurs », « Notes_services » | Tableaux de travail et valeurs saisies ; notes entre services, avec les personnes qui les ont lues ; visites guidées vues par chacun. |
| Traçabilité | « Corbeille », « Journal_acces » | Copie complète des lignes supprimées ; consultations de données de santé et bancaires. |

Les données de santé se trouvent dans les colonnes médicales du formulaire, dans les tables de l’infirmerie, dans les pièces de l’infirmerie, les aménagements et les dispenses du dossier scolaire, et dans les notes adressées à l’infirmerie. Les coordonnées bancaires se trouvent dans les colonnes bancaires du formulaire et dans « Intendance_eleves ». La corbeille peut contenir une copie de chacune de ces données.

## Ce qui sort du document Grist

- **Fichiers téléchargés.** PDF, CSV, Excel, sauvegardes et correspondance du formulaire sont enregistrés sur le poste de la personne. Ils ne sont plus protégés par les droits de Grist. Dans un CSV, une valeur qui commence par = + - ou @ reçoit une apostrophe devant (« '+44 20… ») pour qu’un tableur ne l’exécute pas comme une formule : c’est voulu, retire-la si tu recopies la valeur (par exemple dans FREGATA). Un numéro français « +33 6… » sort sous la forme « 06… », sans apostrophe. L’export Excel n’en met pas.
- **Courriels.** Le widget prépare les courriels et ouvre la messagerie du poste ou le webmail de l’établissement : le texte et les adresses passent dans le lien qui l’ouvre. Il n’envoie rien lui-même. Ce lien peut rester dans l’historique du navigateur et dans les journaux du serveur de messagerie : pour un signalement de changement, le lien du webmail ne contient au départ qu’un message court, sans nom d’élève ni détail (réglage « Contenu mis dans le lien du webmail », page Modifications). Les courriels du publipostage contiennent le courrier destiné à la famille. Si l’administration a rempli la liste des webmails autorisés, aucun autre site de webmail ne peut s’ouvrir.
- **Mémoire du navigateur.** Le navigateur garde l’adresse du compte de la personne, ses filtres, tris et onglets, et le dernier mode de recherche. Si la table des notes manque, il garde aussi les visites guidées déjà vues. Aucune donnée d’élève n’y est rangée.
- **Outils chargés depuis Internet.** Pour fabriquer les PDF, afficher leur aperçu et produire les fichiers Excel, le widget charge des outils publiés avec lui, sur le même site que le widget (juliancoline.github.io), et vérifie leur empreinte avant de les utiliser. Les polices de caractères viennent du même endroit, dont la police complète des PDF, téléchargée seulement quand un PDF contient un nom à lettres étrangères. La bibliothèque de liaison avec Grist vient de docs.getgrist.com, à chaque ouverture du widget ; elle n’a pas d’empreinte, et l’auteur du widget surveille ses changements. Ce site voit l’adresse IP du poste et l’heure. Ces chargements ne contiennent aucune donnée d’élève.
- **Barrière du navigateur.** La page du widget (juliancoline.github.io/IBR) demande au navigateur de refuser tout autre site : aucun script venu d’ailleurs ne peut s’exécuter et aucune donnée ne peut être envoyée vers un autre site, même en cas d’erreur dans le widget. Cette barrière s’appelle « Content-Security-Policy ». Depuis l’alpha 0.73.11, elle n’accepte du site juliancoline.github.io que les deux dossiers du widget (IBR/dist et IBR/lib), et non plus tout le site.
- **Liens sortants.** Un numéro de dossier ouvre le dossier sur le site de la démarche. Une pièce ouvre le document sur Fichiers. Un téléphone ou un courriel ouvre l’application correspondante du poste.

## À fixer par l’établissement

- À compléter : la fiche du registre des traitements qui couvre le widget.
- À compléter : les durées de conservation validées par le délégué à la protection des données (le widget ne propose que des durées indicatives).
- À compléter : l’information donnée aux familles et aux agents sur ces traitements.

## Sauvegarde et restauration

**À quoi ça sert.** La sauvegarde télécharge dans un fichier toutes les données saisies dans le widget. La restauration remet une ou plusieurs tables dans l’état d’une sauvegarde.

**Qui y a accès.** Le domaine « Administration ». Le fichier ne contient que les tables que votre profil peut lire. La restauration demande le droit d’écrire dans chaque table choisie.

**Pas à pas : sauvegarder.**

1. Ouvrez « Administration », onglet « Données et RGPD ».
2. Cliquez sur « Télécharger une sauvegarde (.json) ».
3. Attendez le message « Sauvegarde téléchargée : n tables ». Rangez le fichier en lieu sûr.

**Pas à pas : restaurer.**

1. Cliquez sur « Restaurer depuis un fichier… » et choisissez un fichier de sauvegarde.
2. Lisez l’aperçu : date de la sauvegarde, auteur, version, année, et pour chaque table le nombre de lignes sauvegardées et actuelles.
3. Cochez les tables à remettre dans l’état de la sauvegarde.
4. Cliquez sur « Restaurer les tables cochées ». Le bouton devient « Confirmer le remplacement de n table(s) » : cliquez de nouveau.
5. Une sauvegarde de l’état actuel, nommée « Avant restauration », est téléchargée d’abord. Gardez-la.
6. Pour renoncer, cliquez sur « Abandonner ».

**Où vont les données.** Un fichier est téléchargé sur votre poste : « Sauvegarde gestion des eleves » suivi de la date et de l’heure. La date et l’auteur de la dernière sauvegarde sont notés dans « Parametres_generaux ». La restauration réécrit les tables cochées du document Grist.

**Bon à savoir.**

- Le fichier contient des données personnelles en clair : utilisateurs, coordonnées bancaires, santé, discipline, selon ce que votre profil lit. Ne l’envoyez pas par courriel et ne le laissez pas sur un poste partagé.
- La sauvegarde ne contient pas les dossiers de la démarche (tables recopiées par OTP). L’écran indique que la synchronisation sait les retrouver. À compléter : la manière de recopier de nouveau tous les dossiers avec OTP après une perte.
- Depuis l’alpha 0.73.2, la sauvegarde comprend aussi la table des élèves sans dossier (« Eleves_hors_demarche »).
- La restauration remplace tout le contenu des tables cochées. Elle ne passe ni par la corbeille ni par « Annuler ». Le seul retour en arrière est le fichier « Avant restauration ».
- Une table marquée « table absente » ne peut pas être cochée.
- Un fichier qui n’est pas une sauvegarde du widget, ou dont une table est abîmée, est refusé avec le message « Fichier illisible : … ». Rien n’est modifié.
- Les tables d’un fichier qui n’appartiennent pas au widget sont laissées de côté ; l’aperçu le signale.
- Si la restauration s’interrompt, un message le dit : certaines tables peuvent être restaurées et d’autres non.
- Depuis l’alpha 0.73.13, seul le propriétaire du document restaure la liste des webmails autorisés. Pour un autre compte, la restauration de « Parametres_generaux » garde la liste en place, et le message de fin le dit : « la liste des webmails autorisés est gardée telle quelle : seul le propriétaire du document la restaure ».
- À compléter : le lieu de conservation des sauvegardes et leur durée de garde, à fixer par l’établissement.

## Conservation et purge

**À quoi ça sert.** Le tableau « Conservation et purge » compte les données qui ont dépassé leur durée de conservation et permet de les effacer. Les durées proposées sont indicatives : elles sont à valider avec le délégué à la protection des données.

**Qui y a accès.** Le tableau se voit avec le domaine « Administration ». Le bouton « Purger » n’apparaît qu’en « Modification ». Une ligne affiche « non lisible avec ton profil » si votre profil ne lit pas la table.

**Pas à pas.**

1. Téléchargez d’abord une sauvegarde.
2. Dans « Conservation et purge », lisez la colonne « À purger ».
3. Cliquez sur « Purger » sur la ligne voulue. Un encadré rappelle ce qui va partir (pour les élèves partis : la liste des élèves, nom et numéro de dossier) et le bouton devient « Confirmer (n) » : cliquez de nouveau, ou sur « Ne pas purger ».

**Où vont les données.** Les lignes sont supprimées des tables Grist concernées. Elles ne vont pas dans la corbeille. Pour les élèves partis, une sauvegarde « Avant purge » de toutes les tables du widget est téléchargée juste avant ; si elle échoue, rien n’est supprimé.

**Bon à savoir.**

- Les lignes proposées : « Consultations de données sensibles de plus de 12 mois », « Connexions de plus de 6 mois », « Corbeille : éléments de plus de 30 jours », « Journal des modifications : archives de plus de 2 ans », et, table par table, « Élèves qui ne sont plus dans Démarche Numérique ».
- Une purge ne passe ni par la corbeille du widget ni par « Annuler ». Grist garde toutefois une trace des lignes supprimées dans l’historique du document et ses versions enregistrées, que le propriétaire peut encore consulter ; pour un effacement complet, il supprime aussi ces anciennes versions.
- Rien n’est purgé automatiquement : sans clic, les données restent, y compris dans la corbeille.
- La purge des élèves partis compare les tables à la table source complète des dossiers, relue au moment du clic. Les élèves sans dossier (ajoutés depuis FREGATA) et les lignes communes de « Dossier_scolaire » ne sont jamais proposés. Si la table source ne peut pas être lue ou est vide, la purge est refusée.
- Si une table compte plus de 10 lignes d’élèves partis et plus de 30 % de ses lignes, la ligne s’affiche en rouge : vérifiez la synchronisation. Pour purger quand même, tapez le nombre de lignes dans l’encadré avant de confirmer.
- Les durées ne se règlent pas dans le widget.

## Le journal des consultations

**À quoi ça sert.** Le widget note qui a ouvert des données de santé, des coordonnées bancaires, des besoins particuliers ou la situation familiale d’un élève, pour quel élève et quand. Ce journal permet de répondre à une question sur l’accès aux données sensibles.

**Qui y a accès.** Le domaine « Administration » lit tout le journal. Une personne sans ce droit ne lit que ses propres lignes (règle Grist). La purge demande « Modification ».

**Pas à pas.**

1. Ouvrez « Administration », onglet « Données et RGPD », et descendez jusqu’à « Journal des consultations ».
2. Filtrez avec la liste « Toutes les données », « médicales », « bancaires », « besoins particuliers » ou « familiales ».
3. Lisez le tableau : date, auteur, élève, nature des données, contexte.
4. Cliquez sur « CSV » pour télécharger tout le journal (le tableau n’affiche que les 200 dernières lignes).

**Où vont les données.** Table Grist « Journal_acces ». Le bouton « CSV » télécharge un fichier « Journal des consultations ».

**Bon à savoir.**

- Sont notées : l’ouverture d’une fiche santé à l’infirmerie, l’ouverture de l’onglet des besoins particuliers d’une fiche qui contient une réponse médicale ou un besoin particulier, l’ouverture d’un onglet de la fiche qui montre la situation familiale de l’élève, le détail bancaire d’un tiers payeur dans les pensions, le PDF d’une fiche élève quand votre profil lit les colonnes médicales du formulaire (même vides pour cet élève) ou quand il contient un besoin particulier ou la situation familiale, les PDF produits depuis la page de l’infirmerie, et les réponses protégées affichées dans Administration › Formulaire.
- Chaque consultation est notée une seule fois par session et par élève.
- La note est écrite une à deux secondes après l’ouverture. Elle est faite par le widget : une lecture des tables directement dans Grist n’y figure pas.
- Si le journal affiche « Journal non installé ou non lisible », le propriétaire doit cliquer sur « Compléter l’installation ».
- Le fichier CSV contient des noms d’élèves : traitez-le comme un document confidentiel.

# 20. Aide et visites guidées

L’aide et les visites guidées sont ouvertes à tous, y compris pendant la mise en place.

## L’aide

**À quoi ça sert**

L’aide réunit les questions fréquentes, rangées par service, et la liste des visites guidées. Une recherche parcourt toute l’aide.

**Qui y a accès**

Tout le monde, y compris pendant la mise en place.

**Pas à pas**

1. Cliquez sur « ? Aide », en haut à droite. L’aide s’ouvre sur le chapitre du service où vous étiez.
2. Choisissez un chapitre : « Mise en place », « Général », « Élèves et tableaux », « Intendance », « Vie scolaire », « Secrétariat », « Infirmerie », « Administration », et « Notre établissement » quand ce chapitre est rempli. La carte « Aide », en bas de l’accueil, ouvre aussi l’aide.
3. Cliquez sur une question pour lire sa réponse. La première est déjà ouverte.
4. Pour chercher, tapez un mot dans « Rechercher dans l’aide… » : les réponses de tous les chapitres s’affichent, avec le nom de leur chapitre.
5. En haut de la page, sous « Visites guidées », cliquez sur une visite pour la lancer.

**Où vont les données**

Rien n’est enregistré, sauf ce que règle l’administration : le chapitre « Notre établissement », rangé avec la fiche de l’établissement (table « Parametres_generaux », ligne « etablissement »), et depuis l’alpha 0.73.12 les questions modifiées, masquées ou ajoutées dans les autres chapitres (même table, ligne « aide_questions »). Les règles de Grist déjà en place ne laissent écrire ces lignes qu’à l’administration.

**Bon à savoir**

- Les accents et les majuscules ne comptent pas dans la recherche.
- Pendant une recherche, le bloc « Visites guidées » est masqué : effacez le mot pour le retrouver.
- Tous les chapitres sont lisibles par tous, même ceux d’un service auquel on n’a pas accès.
- **Modifier un chapitre de l’aide** (depuis l’alpha 0.73.12). Un profil qui a le domaine « Administration » en « Modification » voit « Modifier ce chapitre » dans chaque chapitre. Pour chaque question fournie avec le widget : corrigez la question ou la réponse, « Masquer » (personne ne la voit plus, recherche comprise) ou « Afficher », « Revenir au texte d’origine ». Sous « Questions de l’établissement », « Ajouter une question » (30 au plus par chapitre) et ✕ pour en retirer une. Puis « Enregistrer », ou « Annuler ». Le nombre de questions masquées du chapitre est rappelé à l’administration.
- **Une question modifiée ne suit plus les mises à jour.** Une question laissée telle quelle reçoit les corrections des mises à jour du widget ; une question modifiée garde votre texte. Si son texte d’origine change avec une mise à jour, l’administration le voit : une note dans le chapitre et sur la question, une pastille sur l’onglet. L’écran montre le nouveau texte d’origine ; « Garder mon texte » fait disparaître le signal, « Revenir au texte d’origine » reprend le texte du widget.
- Avant l’activation des profils, toute personne voit « Modifier ce chapitre » : seules les règles de Grist protègent alors le réglage.
- Le texte saisi est affiché tel quel, sans mise en forme ; les retours à la ligne sont gardés.
- Chapitre « Notre établissement » : il est propre à votre établissement. Un profil qui modifie l’administration le remplit avec « Modifier ce chapitre » : des questions et leurs réponses (30 au plus), la personne à contacter, un lien vers la documentation (adresse http ou https). Tout le monde le lit. Tant qu’il est vide, seule l’administration voit l’onglet. Le texte saisi est affiché tel quel, sans mise en forme.
- L’aide renvoie au « cahier des charges du widget » et au document « Versions et tests ». À compléter : l’endroit où ces deux documents sont rangés dans l’établissement. Quand un lien vers la documentation est saisi dans « Notre établissement », la réponse de l’aide le cite.

## Les visites guidées

**À quoi ça sert**

Une visite guidée fait découvrir un espace en quelques étapes. Elle ouvre les pages, éclaire un élément de l’écran et l’explique dans une bulle. Il y a une visite pour l’interface en général et une par espace.

| Visite | Nombre d’étapes au plus |
|---|---|
| « Découverte de l’interface » | 9 |
| « Élèves » | 7 |
| « Statistiques » | 5 |
| « Tableaux de travail » | 8 |
| « Intendance » | 8 |
| « Vie scolaire » | 6 |
| « Secrétariat » | 9 |
| « Infirmerie » | 5 |
| « Administration » | 7 |

**Qui y a accès**

Chaque personne voit les visites des espaces ouverts à son profil. Les étapes qui portent sur une page fermée au profil sont retirées. Les étapes qui montrent la composition d’un tableau de travail demandent le domaine « Tableaux de travail » en Modification.

**Pas à pas**

1. La première fois que vous entrez dans un espace, un encart propose la visite : « Première fois … ? Une visite guidée te montre l’essentiel. »
2. Cliquez sur « Suivre la visite ». Sinon, « Plus tard » la repousse, et « Ne plus me proposer de visites » arrête toutes les propositions.
3. Lisez la bulle, puis cliquez sur « Suivant ». « Précédent » revient en arrière. Au clavier : flèche droite, flèche gauche.
4. À la dernière étape, cliquez sur « Terminer ».
5. Pour arrêter avant la fin, cliquez sur « Quitter la visite » ou appuyez sur Échap.
6. Pour relancer une visite : « ? Aide », bloc « Visites guidées », ou la carte « Visite guidée » en bas de l’accueil et de chaque service.
7. Pour recevoir de nouveau les propositions : « ? Aide », puis « les proposer à nouveau ».

**Où vont les données**

- La liste des visites que vous avez vues ou terminées est rangée dans la table « Notes_services », sur une ligne à votre adresse (service « _visites »).
- Si cette table n’existe pas ou n’est pas accessible, votre navigateur s’en souvient à la place.
- La visite elle-même ne modifie aucune donnée d’élève.

**Bon à savoir**

- « Plus tard » vaut jusqu’à la fermeture du widget : la visite sera proposée de nouveau à la prochaine ouverture.
- Une visite lancée, même quittée tout de suite, n’est plus proposée d’elle-même. Elle reste dans l’aide.
- Dans l’aide, une visite terminée porte la mention « ✓ faite ».
- La visite « Tableaux de travail » montre un tableau de démonstration : il n’est pas enregistré et disparaît à la fin. Un tableau que vous étiez en train de composer est rendu tel quel à la fin de la visite.
- La visite « Élèves » garde la fiche de l’élève déjà ouvert ; à défaut, elle ouvre la fiche du premier inscrit.
- Si un élément à montrer n’existe pas sur votre écran (droits, données absentes), la visite attend la fin de l’affichage de la page, puis passe presque aussitôt à l’étape suivante (elle n’attend plus 4 secondes à chaque fois).
- La visite de l’interface s’appelle « Découverte de l’interface ». « Premiers pas » ne désigne plus que l’écran de mise en place ; l’onglet de l’administration s’appelle « Liste de mise en place ».
- Aucune visite n’est proposée pendant la mise en place.

## Ce qui a changé récemment (propositions P1 à P51)

Cette liste résume, espace par espace, les changements visibles apportés par les propositions P1 à P51, publiés avec l’alpha 0.73.6. La même publication retire l’installation de secours (Custom Widget Builder) : le widget ne s’installe plus que par son adresse (chapitre 5). L’état de chaque proposition est noté dans `docs/PROPOSITIONS.md` ; la note `docs/NOTE_VERSION_0.73.md` dit quoi contrôler après la mise à jour. Les chapitres ci-dessus n’ont été retouchés que là où un libellé a changé.

**Partout.**
- Le service des inscriptions s’appelle « Démarche Numérique » (« DN » dans la page FREGATA) sur tous les écrans.
- Le message de la barre d’état s’efface seul après quelques secondes (plus longtemps pour un message long). Le bandeau d’erreur se ferme avec « ✕ ».
- « ← Retour » ramène à l’endroit quitté : la fiche d’un élève, la liste d’une classe, une fiche santé, un cahier, un plan, un tableau.
- En consultation seule, le bandeau reste affiché sur les pages qui se redessinent ; les filtres du publipostage et les tuiles des plans restent utilisables.
- Dans les PDF, une lettre que la police ne connaît pas est remplacée par sa forme simple (« Łukasz » devient « Lukasz ») et la barre d’état le signale. Depuis l’alpha 0.73.11, ces lettres sont écrites en entier (voir « Ce qui a changé récemment (propositions P120 à P129) ») ; la forme simple ne sert plus que si la police complète ne peut pas être téléchargée.

**Accueil.** Les alertes qui empêchent de travailler (compte non déclaré, aucun élève lisible, synchronisation en échec, corrections illisibles, données non protégées) sont affichées en haut. La tuile FREGATA rappelle les sorties et arrivées à reporter.

**Élèves.** L’espace rouvre sur le dernier mode choisi (effectifs, fiches ou liste par classe). Dans la liste d’une classe, les choix « Boursier » s’enregistrent en une fois avec « Enregistrer les boursiers » ; quitter la page avec des choix en attente demande un second clic. La liste par classe porte une lettre F ou G à côté de chaque nom et reprend la date choisie dans le tableau des effectifs.

**Statistiques.** Dans « Effectifs d’octobre », la saisie ne redessine plus la page : la touche Tab passe d’une case à l’autre. Quand le total d’octobre d’une année passée manque, la somme des classes le remplace, signalée « (somme des classes) ».

**Tableaux de travail.** Bouton « Dupliquer » ; flèches ↑ et ↓ pour déplacer une colonne ; le curseur arrive dans la colonne ajoutée ; un nombre refusé affiche un message ; PDF, Excel et CSV sortent le même contenu (la classe de l’onglet affiché, sinon toutes les classes ; une case cochée vaut « X ») ; les valeurs saisies par les collègues apparaissent d’elles-mêmes ; saisir dans un tableau le remonte dans le tri « Récents ». Deux messages distincts expliquent la lecture seule : « Ton profil consulte les tableaux sans les modifier. » ou « Ce tableau t’est partagé en lecture seule. »

**Intendance.** Un montant illisible (« 1 2OO », « abc ») n’est plus enregistré : la case passe en rouge avec « Écris un montant (la virgule est acceptée) ». Les tuiles « Élèves » et « Cas particuliers » sont dans une rangée « Élèves affichés ». Le CSV et le PDF des pensions donnent les mêmes élèves et les mêmes montants que l’écran (un lot verrouillé exporté en partie porte « _filtre » dans le nom du fichier). Un numéro d’avoir n’est jamais redonné, même après une suppression : la suite peut donc avoir des trous (règle à valider avec l’agence comptable). Un profil qui ne modifie pas l’intendance ne voit pas « Revenir au calcul automatique », « Annuler l’intégration » ni « Unifier les données ».

**Secrétariat.** Journal : « Archiver la sélection » et « Désarchiver la sélection ». Conseil de discipline : la mention « Lettre recommandée avec A/R » n’est écrite que pour l’élève et sa famille, « Dossier suivi par » est rempli ; les lettres prennent les logos et le pied des Réglages communs, sauf si le conseil a les siens (facultatifs) ; un pied vidé exprès dans les paramètres du conseil reste vide. Publipostage : « + Nouveau courrier » ouvre un brouillon, enregistré seulement avec « Enregistrer le texte ». Aménagements d’épreuve : calendriers pour les deux dates.

**Vie scolaire.** Récapitulatif des autorisations : onglet « Autres autorisations » (activités des associations, véhiculé). Étude du soir : « + Ajouter une salle », « Supprimer la salle ». Un plan créé sans titre s’appelle « Plan sans titre ».

**Infirmerie.** La fiche santé propose les repères déjà employés. La note rapide a une case « Suivi particulier » et un bouton « Ajouter la note ».

**Administration.** L’onglet « Premiers pas » s’appelle « Liste de mise en place » (dix étapes) ; la visite de l’interface s’appelle « Découverte de l’interface ». L’écran « Premiers pas » reprend à la première étape non faite, et « Vérifier de nouveau » annonce le nombre de dossiers reçus. Une adresse modifiée dans la liste des utilisateurs est contrôlée (forme, doublon). L’installation ne laisse plus rien dans « ↶ Annuler ». « Mon accès » et la sauvegarde couvrent les élèves ajoutés sans dossier.

## Ce qui a changé récemment (propositions P52 à P75)

Cette liste résume les changements visibles apportés par les propositions P52 à P75, publiés avec l’alpha 0.73.8. Leur but : rendre le widget utilisable par d’autres établissements que le lycée pilote. Ce qui était écrit dans le widget pour Beauregard devient un réglage, dont la valeur de départ reproduit ce qui se passait avant : au lycée pilote, les calculs et les textes ne changent pas. Aucune règle Grist n’est à changer. La liste des réglages, avec l’endroit où ils se règlent et leur valeur de départ, est dans `docs/NOTE_VERSION_0.73.md` ; l’état de chaque proposition est dans `docs/PROPOSITIONS.md`.

**Accueil et aide.** La tuile Statistiques compte les internes d’après la catégorie du régime. La tuile Pensions cite les périodes réglées. L’aide a un chapitre facultatif « Notre établissement », rempli par l’administration.

**Élèves.** La liste des langues et le nombre maximal d’options sont des réglages (bloc « Réglages (administration) » sous les options d’une fiche) ; la limite bloque l’enregistrement d’une option de trop. Dans la liste par classe, les couleurs et la légende suivent la catégorie de chaque régime.

**Statistiques.** Effectif pluriannuel : seules les années qui ont des valeurs sont affichées ; « Ajouter une année » et ✕. Effectifs d’octobre : « Fusionner avec une classe actuelle » pour une classe renommée. Les tranches d’âge sont calculées d’après les âges présents.

**Tableaux de travail.** Nouveau champ « Code postal ». « Adhésion ALESA » et « Demande de bourse papier » ne sont proposés que si l’information est reliée au formulaire.

**FREGATA.** Après un import, un bandeau nomme les colonnes attendues qui manquent dans le fichier.

**Secrétariat.** Page Modifications : bloc « Réglages de la messagerie (pour tous) » (nom et adresse du webmail, taille des courriels groupés, signature, « Pas de webmail »), repris par le publipostage. Réglages communs : « Signataire des courriers ». Modèles de documents : les documents sans objet dans l’établissement ne sont plus listés (« Afficher tous les documents »). Conseil de discipline : champ « Mention pour la lettre à la famille » ; voies de recours à compléter dans un document neuf. Candidatures des parents : « Régler les instances ».

**Intendance.** Tarifs : périodes renommables, « Ajouter une période » et ✕ ; rubrique « Paiement et avoirs » (jours de prélèvement, écart qui propose un avoir) ; « Nuits facturées et élèves concernés » pour les week-ends. Les libellés ne disent « BTS » que si les week-ends concernent les seules classes de BTS.

**Vie scolaire.** Récapitulatif des autorisations : bloc « Qui est concerné par chaque autorisation ». Les horaires des libellés viennent du formulaire relié. La page des week-ends suit les nuits et le public réglés dans Tarifs.

**Notes entre services.** Un profil créé par l’établissement reçoit les notes du service qu’il peut modifier ; l’administration peut choisir ce service (ligne « Service des notes »).

**Administration.** Le numéro de la démarche n’est plus écrit dans le widget : il est lu dans le réglage de l’année, dans la synchronisation ou dans le nom de la table source, sinon il se saisit. Onglet « Année scolaire » : lien « recalculer la colonne « Élève » ». Onglet « Synchronisation » : « statuts inconnus » quand la synchronisation ne les donne pas. Liste de mise en place : quatre liens vers les réglages des services.

## Ce qui a changé récemment (propositions P76 à P94)

Les propositions P76 à P94, publiées avec l’alpha 0.73.9, rendent le widget plus rapide. Elles ne changent pas ce qu’il fait : mêmes écrans, mêmes textes, mêmes calculs, mêmes écritures dans Grist, mêmes droits. Le widget calcule moins, redessine moins et lit moins de tables. Aucune règle Grist n’est à changer. Le détail, page par page, est dans `docs/NOTE_VERSION_0.73.md` ; l’état de chaque proposition est dans `docs/PROPOSITIONS.md`.

**Ce qui se voit.**
- Dans l’aide, l’annuaire des élèves, le filtre des lignes d’un tableau de travail, la page Modifications et la page Pensions, la recherche filtre dès que vous cessez de taper, et non plus à chaque lettre. Les autres recherches fonctionnaient déjà ainsi.
- Un seul clic sur « ↶ Annuler » défait l’enregistrement des effectifs d’octobre.
- Trois listes ne sont plus relues à chaque geste. Ce qu’une autre personne vient de saisir y apparaît un peu plus tard : la liste des tableaux de travail (au retour sur la page, ou après l’un de vos enregistrements), les membres du conseil de discipline (à l’ouverture de la page, après un ajout ou un retrait), les pièces annexes du dossier scolaire (au plus tard à l’enregistrement qui suit 30 secondes).
- En consultation seule, un bouton d’écriture que la page réactive est regrisé aussitôt.

**Ce qui est plus rapide.**
- **Accueil.** Les chiffres longs à calculer (dossiers scolaires complets, dossiers d’examen complets, dossiers de santé incomplets) et les dernières modifications sont gardés tant qu’aucune donnée n’a changé.
- **Élèves.** Choisir un élève dans l’annuaire ne refait plus la liste. Le tableau des effectifs se calcule plus vite, avec les mêmes totaux.
- **Statistiques.** Ouvrir ou fermer une liste de la vue d’ensemble ne refait plus les graphiques.
- **Tableaux de travail.** Chercher, trier ou ouvrir un dossier dans la liste des tableaux ne relit plus Grist.
- **FREGATA et Modifications.** Le rapprochement entre l’export et les dossiers est calculé une fois, puis gardé tant que rien n’a changé. Cocher une ligne du journal ne redessine plus le tableau.
- **Secrétariat.** Les courriers en série et les courriels du publipostage se préparent plus vite. La saisie en série du dossier scolaire lit moins souvent la table.
- **Intendance.** Dans les pensions, un filtre, la recherche, une période, un lot ou la fenêtre « Détail » ne recalculent plus la pension de chaque élève.
- **Vie scolaire.** Les pages Autorisations, Options et Candidatures maître au pair ne lisent plus de tables dont elles ne se servent pas. Une chambre, une remarque ou une nuit de week-end lit la table une fois, au lieu de deux ou trois.
- **Infirmerie.** La fiche santé de chaque élève est calculée une fois par affichage.
- **Administration.** « Mon accès » et « Données et RGPD » demandent leurs tables en même temps.

**Ce qui ne change pas.** « ↶ Annuler » et la corbeille reposent toujours sur l’état lu dans Grist juste avant l’écriture. L’ancien import FREGATA va toujours dans la corbeille (jusqu’à l’alpha 0.73.12 : voir « Ce qui a changé récemment (décisions du 8 décembre 2026) »). Ce que le widget garde pour aller plus vite est refait dès qu’une donnée change, et oublié au changement de profil ; rien de nouveau n’est gardé dans le navigateur.

## Ce qui a changé récemment (propositions P120 à P129)

Les propositions P120 à P129, publiées avec l’alpha 0.73.11, referment les points laissés ouverts après le lot de sécurité 5. Aucune règle Grist n’est à changer. Ce qu’il faut régler et contrôler est dans `docs/NOTE_VERSION_0.73.md` ; l’état de chaque proposition est dans `docs/PROPOSITIONS.md`.

**PDF.** Les noms à lettres étrangères (latin étendu, grec, cyrillique : « DVOŘÁK Michał ») sont écrits en entier, dans tous les PDF. La police complète n’est téléchargée que si un PDF en a besoin ; un PDF sans telle lettre est le même qu’avant (chapitre 7, « Les documents PDF »).

**CSV.** Un numéro de téléphone français « +33 6 12 34 56 78 » sort sous la forme « 06 12 34 56 78 », sans apostrophe. Un numéro étranger garde son apostrophe.

**Modifications.** Dans « Signaler le changement », le message ouvert dans le webmail est court, sans nom d’élève ni détail ; le message complet reste dans la fenêtre, avec « Copier le message complet ». Le bloc « Réglages de la messagerie » a deux nouveaux réglages : « Contenu mis dans le lien du webmail » (« Court » au départ, ou « Complet ») et « Webmails autorisés » (liste vide au départ, réglée par l’administration). Liste remplie, un autre site de webmail ne s’ouvre pas, ni ici ni dans les courriels du publipostage (chapitre 11).

**Ce qui ne change pas.** Les courriels du publipostage gardent leur message complet. Rien d’autre ne change à l’écran. La barrière de sécurité de la page est plus étroite (chapitre 19), sans effet visible.

## Ce qui a changé récemment (propositions P130 à P141)

Publiées avec l’alpha 0.73.12 : cinq remarques du propriétaire (P130, P132, P133, P134, P137) et la correction de quatre défauts d’enregistrement (P138 à P141). Aucune règle Grist n’est à changer, aucune table n’est ajoutée. Ce qu’il faut régler et contrôler est dans `docs/NOTE_VERSION_0.73.md` ; l’état de chaque proposition est dans `docs/PROPOSITIONS.md`. Trois remarques sont reportées : les listes d’envoi du publipostage (P131), les visites guidées (P135) et l’INE dans FREGATA (P136).

**Accueil.** Le bas de l’accueil et de chaque service est présenté comme le menu : « Outils et aide » et ses cartes (chapitre 7). « Organiser l’accueil » range et masque les tuiles, pour soi ou, par l’administration, pour tout un profil ; masquer ne retire aucun droit (chapitre 7).

**Aide.** L’administration peut corriger, masquer ou compléter les questions de chaque chapitre (ce chapitre).

**Mise en place.** Les premiers pas commencent par « Installer OTP » (chapitres 3 et 5), et l’aide reprend la procédure.

**Tableaux de travail.** Totaux, sous-totaux par classe et colonnes calculées, sans formule (chapitre 10). Sans réglage, rien ne change, exports compris.

**« ↶ Annuler ».** Annuler un ajout qu’une autre personne a complété depuis est refusé, avec un message (chapitre 7).

**Enregistrements.** Deux saisies coup sur coup pour un même élève (chambre puis remarque, deux nuits de week-end, double clic sur une pièce ou une dispense d’EPS) ne s’écrasent plus et ne créent plus de ligne en double. Si Grist ne répond pas pendant 20 secondes, la saisie suivante part quand même, avec le message « Un enregistrement précédent ne répond pas (connexion à Grist ?). Le suivant part quand même : vérifie ensuite ce qui a été enregistré. » Dans le dossier scolaire, deux personnes ne peuvent plus créer la même pièce. Dans six pages (autorisations, cahiers, options, publipostage, dossier scolaire, examens), taper dans la recherche puis changer vite de page ne redessine plus l’ancienne page.

## Ce qui a changé récemment (décisions du 8 décembre 2026)

Publiées avec l’alpha 0.73.13 : les décisions prises par le propriétaire le 8 décembre 2026 (`docs/DECISIONS.md`). Aucune table n’est ajoutée. **Une règle Grist est à ajouter par le propriétaire du document** : la ligne qui lui réserve la liste des webmails autorisés (chapitre 17, « Onglet « Règles Grist » »). Ce qu’il faut régler et contrôler est dans `docs/NOTE_VERSION_0.73.md` ; l’état de chaque proposition est dans `docs/PROPOSITIONS.md`.

**Mise en place.** La liste de mise en place de l’administration commence par « Installer OTP », qui se coche d’elle-même quand les dossiers sont arrivés ; son bouton ouvre la marche à suivre de l’aide. L’onglet Synchronisation rappelle ce que fait OTP et renvoie à la même marche à suivre (chapitre 17).

**Filtres mémorisés.** « Effacer mes filtres mémorisés » remet les filtres, onglets et tris à zéro tout de suite, et garde l’accueil que vous avez organisé (chapitre 7).

**Webmails autorisés.** Seul le propriétaire du document change la liste ; les autres la lisent. L’administration règle toujours l’adresse du webmail, parmi ceux de la liste (chapitre 11).

**Options.** Au départ, plus de limite au nombre d’options ; une limite déjà enregistrée par l’établissement reste en vigueur (chapitre 8).

**FREGATA.** Un import ne passe plus par la corbeille et ne s’annule plus : en cas d’erreur, on réimporte le bon fichier. La page le dit avant l’import (chapitre 11).

**Intendance.** Les titres des pensions, du bilan, des lots, des avoirs et des tarifs prennent l’année de la date de rentrée. Les numéros d’avoir ne changent pas (chapitre 14).

**Autres.** L’effectif pluriannuel change de mois au même instant que le tableau des effectifs. Le CSV d’un tableau de travail porte le même nom que son fichier Excel (chapitre 10). Depuis un plan temporaire, le retour mène à la liste des plans ; la page des week-ends s’ouvre même sans trimestres dans les tarifs (chapitre 13). La personne connectée est reconnue partout de la même façon, espaces et majuscules de l’adresse ignorés : aucun droit ne change (chapitre 17). Le logo de chaque espace reprend le dessin du mot « interface » de l’accueil.

**Ce qui ne change pas.** Les délégués restent cochés d’office parmi les convoqués d’un conseil de discipline. Mél reste le webmail proposé au départ. Le message court des signalements, la confirmation renforcée de la purge, la règle des numéros d’avoir (jamais redonnés) et le réglage « Qui est concerné » de la vie scolaire restent comme avant.

# 21. Glossaire

| Terme | Sens dans ce guide |
|---|---|
| Accès complet au document | Niveau d’accès à donner au widget dans Grist. Sans lui, Grist ne transmet aucune donnée au widget. |
| Administrateur | Personne qui installe et règle le widget dans l’établissement. C’est aussi le nom d’un profil livré. |
| Cas particulier | Élève signalé par le widget comme « cas particulier » pour le calcul des pensions ; les motifs sont affichés avec la mention. |
| Consultation seule | Ce que voit un profil réglé sur « Lecture » : la page s’affiche, les boutons d’enregistrement sont grisés. |
| Corbeille | Page et table du widget qui gardent une copie de ce qui est supprimé, pour pouvoir le restaurer. |
| Correction | Changement apporté dans le widget à une réponse de la famille. La réponse d’origine n’est pas modifiée : la correction est rangée à part. |
| Custom Widget Builder | Outil de Grist où l’on collait autrefois deux fichiers du widget (HTML et JavaScript). Il ne sert plus : le widget s’installe par son adresse (chapitre 5). |
| Démarche Numérique | Service en ligne où les familles remplissent le formulaire d’inscription. Abrégé « DN » dans la page FREGATA. Ancien nom : Démarches Simplifiées (« DS » ou « DM » dans les anciennes versions et dans les anciennes lignes du journal). |
| Démarche | Le formulaire d’inscription d’un établissement sur Démarche Numérique, désigné par un numéro (143979 pour l’établissement pilote). |
| Déposant | Personne qui a déposé le dossier sur Démarche Numérique. |
| Document Grist | Le classeur Grist de l’établissement, qui contient toutes les tables. |
| Domaine | Famille de droits (Élèves, Intendance, Vie scolaire, Besoins particuliers, Administration…). Il y en a seize. |
| Dossier | Les réponses d’une famille pour un élève, avec un numéro de dossier. |
| Éditeur | Rôle Grist à donner à chaque agent invité sur le document. |
| Fichiers | Service où sont rangées les pièces numérisées du dossier d’inscription. Le widget n’en garde que les liens de partage. |
| FREGATA | Application dont le secrétariat exporte la liste des apprenants (export « Apprenants »), que le widget compare aux dossiers. |
| Grist | Tableur en ligne qui héberge le document de l’établissement et le widget. |
| Journal des consultations | Table « Journal_acces » : qui a consulté des données de santé ou bancaires, de quel élève, et quand. |
| Journal des modifications | Table « Journal_modifications » et page « Modifications » : l’historique de chaque correction. |
| Lien de partage | Adresse web d’un document sur Fichiers. Elle ne l’ouvre que pour les personnes qui ont accès au dossier sur Fichiers. |
| Niveau | Réglage d’un domaine pour un profil : « Aucun », « Lecture » ou « Modification ». |
| OTP (One Trick Pony) | Autre widget Grist qui recopie les dossiers de Démarche Numérique dans les tables du document. Il ne fait pas partie de ce widget. |
| PAI, PAP, PPS | Dispositifs d’accompagnement d’un élève, déclarés dans le formulaire (« besoins particuliers »). |
| Premiers pas | L’écran de mise en place qui s’ouvre tant que les élèves ne sont pas reconnus. L’onglet de l’administration qui liste les étapes s’appelle « Liste de mise en place » ; la visite guidée de l’interface s’appelle « Découverte de l’interface ». |
| Profil | Ensemble de droits donné à une personne (Administrateur, Secrétariat, Enseignant…). |
| Propriétaire | Compte Grist qui possède le document. Lui seul crée les tables du widget et saisit les règles d’accès. |
| Règles d’accès | Permissions avancées de Grist, saisies par le propriétaire. Ce sont elles qui protègent réellement les données. |
| Synchronisation | Recopie des dossiers de Démarche Numérique dans Grist, faite par OTP. À ne pas confondre avec la page « Synchronisation FREGATA » du widget. |
| Table | Feuille du document Grist, avec des lignes et des colonnes nommées. |
| Tiers payeur | Personne qui reçoit les factures de pension. |
| Widget | Petite application affichée dans une page Grist. Ici : « Gestion des élèves », identité Interface Beau Regard (IBR). |

# 22. Points à compléter par l’établissement ou l’auteur

Cette liste reprend toutes les mentions « À compléter » du guide, chapitre par chapitre. Elle porte sur ce que le code du widget ne permet pas de savoir : le fonctionnement d’OTP, de Démarche Numérique et de Fichiers, et l’organisation de l’établissement.

**1. Vue d’ensemble**

- Qui, dans l’établissement, instruit et accepte les dossiers sur Démarche Numérique. *(section : Qui fait quoi)*
- Qui lance la synchronisation OTP, et à quel moment. *(section : Qui fait quoi)*

**2. Le formulaire sur Démarche Numérique**

- La création et la modification du formulaire sur Démarche Numérique, et qui en a la charge dans l’établissement. *(section : Ce qui relève de Démarche Numérique)*
- L’instruction des dossiers (états « en construction », « en instruction », « accepté »…) et ce que voit la famille après le dépôt. *(section : Ce qui relève de Démarche Numérique)*
- La manière dont la famille corrige un dossier déjà déposé. *(section : Ce qui relève de Démarche Numérique)*
- L’adresse actuelle du site de Démarche Numérique (le widget ouvre encore les dossiers à l’adresse « demarches-simplifiees.fr »). *(section : Ce qui relève de Démarche Numérique)*
- Qui ajoute le suffixe de six caractères en fin de nom de colonne (Démarche Numérique ou OTP), et dans quels cas. *(section : Quand le formulaire change)*

**3. La synchronisation vers Grist (OTP)**

- Confirmer qu’OTP n’écrit dans aucune autre table du document que les tables de la démarche et « Sync_metadata ». *(section : Le widget n’écrit jamais dans ces tables)*
- Qui lance la synchronisation, à quelle fréquence, et si elle peut être automatique. *(section : Le fonctionnement d’OTP)*
- La manière dont OTP nomme les colonnes à partir des questions du formulaire. *(section : Le fonctionnement d’OTP)*
- Ce qu’OTP recopie d’une pièce jointe (nom du fichier, lien…). *(section : Le fonctionnement d’OTP)*
- La description complète des tables « Sync_metadata », « _dossiers », « _demandeurs » et « _instructeurs » ; pour « Sync_metadata », les colonnes que le widget ne lit pas, les valeurs possibles du statut et le sens exact de « filters_hash ». *(section : Le fonctionnement d’OTP)*
- L’adresse d’OTP et les deux adresses réseau à autoriser dans le jeton, à vérifier dans la documentation d’OTP ; la procédure, à relire face aux écrans réels d’OTP et de Démarche Numérique. *(section : Installer OTP et obtenir ses deux clés)*
- Qui, dans l’établissement, crée et renouvelle le jeton de Démarche Numérique et la clé de Grist, et où est notée la date d’expiration du jeton. *(section : Installer OTP et obtenir ses deux clés)*
- La personne à prévenir quand une synchronisation échoue. L’onglet Synchronisation conseille de transmettre le message d’erreur « aux personnes qui maintiennent l’outil de synchronisation ». *(section : Le fonctionnement d’OTP)*

**4. Les pièces sur Fichiers**

- Le nom exact du service Fichiers, son hébergeur et son lieu d’hébergement. *(section : Détails du service Fichiers)*
- L’organisation des dossiers sur Fichiers (un dossier par élève, par classe, par année…). *(section : Détails du service Fichiers)*
- Qui donne les droits sur ces dossiers, et à qui. *(section : Détails du service Fichiers)*
- La durée de conservation des pièces numérisées et leur suppression. *(section : Détails du service Fichiers)*

**5. Installer le widget dans Grist**

- Le nom de l’administrateur du widget dans l’établissement et la façon de le joindre. *(section : Qui fait quoi à l’installation)*
- Le nom du propriétaire du document Grist. *(section : Qui fait quoi à l’installation)*

**7. Accueil, navigation et outils communs**

- La manière de lancer une synchronisation et sa fréquence habituelle. *(section : La mise à jour de l’écran après une synchronisation)*

**8. Élèves**

- La règle de l’établissement sur la conservation et la diffusion des fiches imprimées ou téléchargées. *(section : La fiche d’un élève)*
- L’organisation des dossiers sur Fichiers et la personne qui en donne l’accès. *(section : La fiche : l’onglet « Dossier scolaire »)*

**9. Statistiques**

- Les règles de l’établissement pour la diffusion de listes nominatives téléchargées (majeurs, besoins particuliers, démissionnaires). *(section : L’onglet « Vue d’ensemble »)*

**10. Tableaux de travail**

- Les consignes de l’établissement sur ce qu’il est permis de noter dans un tableau de travail. *(section : Partager un tableau)*
- La consigne de l’établissement pour le rangement et la suppression de ces fichiers. À propos de : Un fichier téléchargé sort du widget : il n’est plus protégé par les droits de Grist. *(section : Imprimer et exporter un tableau)*

**11. Secrétariat : FREGATA et journal des modifications**

- La manière de produire l’export « Apprenants » dans FREGATA, et la personne qui s’en charge.
- Les personnes à prévenir par courriel quand une donnée change (agent comptable, autre service).
- L’adresse de la messagerie de l’établissement, si ce n’est pas celle qui est proposée d’office.
- La liste des changements que l’établissement demande de signaler, et à qui. *(section : Modifications : signaler un changement par courriel)*
- Les sites de webmail à inscrire dans la liste des webmails autorisés : le propriétaire du document y met le webmail du lycée (décision du 8 décembre 2026). Les destinataires des signalements ont accès au journal des modifications du widget : le message court est gardé. *(section : Modifications : signaler un changement par courriel)*

**12. Secrétariat : dossier scolaire, examens, discipline et courriers**

- Qui prépare les conseils de discipline, qui signe, et où sont classés les courriers envoyés.
- Le dossier de Fichiers où sont rangés les scans du dossier d’inscription, et qui y a accès.
- La durée de conservation des conseils de discipline, des pièces du dossier scolaire et des aménagements d’épreuve.
- La messagerie utilisée pour les courriels aux familles (Mél ou autre), et ce qu’elle conserve des messages envoyés.
- Qui peut ouvrir les liens de partage du dossier de Fichiers. *(section : Dossier scolaire : dossiers des élèves)*
- Ce que la messagerie de l’établissement conserve des messages envoyés. *(section : Publipostage : courriels)*

**13. Vie scolaire**

- Qui, dans l’établissement, tient chaque cahier et chaque plan d’internat.
- L’organisation de l’internat du pôle BTS (bâtiments, surveillance des week-ends).
- Qui coche les présences le week-end, et à quel moment. *(section : Présences du week-end (étudiants de BTS))*

**14. Intendance**

- Lieu de rangement prévu par l’établissement. À propos de : Rangez ces fichiers dans un espace protégé et supprimez-les quand ils ne servent plus. *(section : Pensions › « Télécharger ce lot (CSV) » et « Éditer la vue en PDF »)*

**15. Infirmerie**

- La personne de l’infirmerie chargée de la fiche santé, et la durée de conservation des notes du carnet de bord.

**16. Notes entre services**

- La règle interne sur ce qu’on peut écrire dans une note entre services (pas de détail médical, par exemple).
- Durée de conservation décidée par l’établissement. À propos de : Les notes ne font pas partie des données proposées à l’effacement des élèves partis (Administration, onglet « Données et RGPD ») : pensez à vider la corbeille des notes et à supprimer définitivement les notes anciennes. *(section : Écrire, lire et ranger les notes)*

**17. Administration**

- Le chemin exact du menu des permissions avancées dans la version de Grist utilisée. *(section : Onglet « Règles Grist »)*
- Qui la lance, et comment. À propos de : Le widget ne lance pas la synchronisation. *(section : Onglet « Synchronisation » et alerte de l’accueil)*

**19. Données et RGPD**

- La fiche du registre des traitements qui couvre le widget. *(section : À fixer par l’établissement)*
- Les durées de conservation validées par le délégué à la protection des données (le widget ne propose que des durées indicatives). *(section : À fixer par l’établissement)*
- L’information donnée aux familles et aux agents sur ces traitements. *(section : À fixer par l’établissement)*
- La manière de recopier de nouveau tous les dossiers avec OTP après une perte. *(section : Sauvegarde et restauration)*
- Le lieu de conservation des sauvegardes et leur durée de garde, à fixer par l’établissement. *(section : Sauvegarde et restauration)*

**20. Aide et visites guidées**

- L’endroit où ces deux documents sont rangés dans l’établissement. À propos de : L’aide renvoie au « cahier des charges du widget » et au document « Versions et tests ». *(section : L’aide)*
