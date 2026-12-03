# Interface Beau Regard : améliorations proposées

Version examinée : alpha 0.73 · 2 décembre 2026

## Comment lire ce document

Ce document rassemble des **propositions** issues d'une relecture du code du widget « Gestion des élèves ». **Rien de cette liste n'a été réalisé** : c'est un menu dans lequel l'auteur choisit. Pour retenir une proposition, il suffit de cocher sa case « À faire » (remplacer `[ ]` par `[x]`).

Les propositions sont rangées en quatre parties : ce qui change la vie des utilisateurs, ce qui rend le widget utilisable par d'autres établissements que Beauregard, ce qui le rend plus rapide, et ce qui rend le code plus facile à faire évoluer. Dans chaque partie, les plus rentables (beaucoup de bénéfice pour peu de travail) viennent en premier. Chaque proposition est numérotée (P1, P2…) pour qu'on puisse en parler, et donne :

- **Constat** : ce qui se passe aujourd'hui ;
- **Proposition** : ce qu'on pourrait faire ;
- **Effort** : petit (quelques lignes, une séance), moyen (plusieurs fonctions ou plusieurs modules), grand (changement d'organisation) ;
- **Risque** : ce qui pourrait casser, donc ce qu'il faudra tester ;
- l'endroit du code concerné, en petit à la fin, pour la personne qui fera le travail.

Les défauts de sécurité ne figurent pas ici : ils sont traités à part. Les relevés portent sur l'accueil, l'aide, la visite guidée, les premiers pas, les élèves, les statistiques, les tableaux de travail, FREGATA, le journal des modifications, le formulaire et l'administration. À compléter : relevés pour les autres chapitres (intendance, pensions, vie scolaire, secrétariat, infirmerie, dossier scolaire, examens, notes entre services), qui ne figurent pas dans cette liste.

## Tableau récapitulatif

| N° | Titre | Type | Effort |
|---|---|---|---|
| P1 | Un seul nom pour le service des inscriptions | Utilisateurs | petit |
| P2 | Boutons d'enregistrement laissés actifs en consultation seule | Utilisateurs | petit |
| P3 | Garde-fou avant la purge des « élèves partis » | Utilisateurs | petit |
| P4 | Numéro d'un élève sans dossier réutilisé après un retrait | Utilisateurs | petit |
| P5 | Effectifs d'octobre : la saisie au clavier se perd à chaque case | Utilisateurs | petit |
| P6 | « Supprimer (élève non venu) » ne supprime rien | Utilisateurs | petit |
| P7 | « Suppression définitive » d'un tableau pourtant récupérable | Utilisateurs | petit |
| P8 | Nombre refusé dans un tableau : bord rouge sans explication | Utilisateurs | petit |
| P9 | Alertes bloquantes en haut de l'accueil | Utilisateurs | petit |
| P10 | L'installation ne devrait pas remplir « ↶ Annuler » | Utilisateurs | petit |
| P11 | Messages d'état et d'erreur : durée, fermeture, lecteurs d'écran | Utilisateurs | petit |
| P12 | Premiers pas : reprendre là où on s'était arrêté | Utilisateurs | petit |
| P13 | Rendre utile le bouton « Vérifier de nouveau » | Utilisateurs | petit |
| P14 | Trois choses s'appellent « Premiers pas » | Utilisateurs | petit |
| P15 | Signalement d'un changement : message d'échec après un succès partiel | Utilisateurs | petit |
| P16 | Adresse modifiée dans la liste des utilisateurs non contrôlée | Utilisateurs | petit |
| P17 | Corbeille annoncée « 30 jours » mais jamais vidée seule | Utilisateurs | petit |
| P18 | Les trois exports d'un tableau ne donnent pas le même contenu | Utilisateurs | petit |
| P19 | L'espace Élèves s'ouvre toujours sur les effectifs | Utilisateurs | petit |
| P20 | Retirer une colonne efface ses saisies sans prévenir ; ordre des colonnes figé | Utilisateurs | moyen |
| P21 | Archivage du journal : tout ou rien, sans retour | Utilisateurs | petit |
| P22 | Total d'octobre des années passées saisi dans un autre onglet | Utilisateurs | petit |
| P23 | Liste par classe : sexe donné par la seule couleur, date toujours celle du jour | Utilisateurs | petit |
| P24 | Libellés à préciser dans les statistiques et le catalogue des PDF | Utilisateurs | petit |
| P25 | Éditeur de tableau : le curseur n'arrive pas dans la colonne ajoutée | Utilisateurs | petit |
| P26 | Tableaux : le tri « Récents » ignore la saisie, rien ne se met à jour seul | Utilisateurs | petit |
| P27 | Récapitulatif des sorties et arrivées appliquées à l'import FREGATA | Utilisateurs | moyen |
| P28 | Saisie des boursiers : une relecture complète par élève | Utilisateurs | moyen |
| P29 | « ← Retour » ne ramène pas à l'endroit quitté | Utilisateurs | moyen |
| P30 | Dupliquer un tableau de travail | Utilisateurs | petit |
| P31 | Vue d'ensemble des statistiques : regrouper les graphiques | Utilisateurs | moyen |
| P32 | Visite guidée : attente de 4 secondes sur chaque élément absent | Utilisateurs | moyen |
| P33 | Chiffre « internes » de l'accueil calculé sur le nom exact du régime | Établissements | petit |
| P34 | Retirer du code le numéro de démarche et la date de rentrée de Beauregard | Établissements | moyen |
| P35 | Désigner les autorisations par une clé, pas par leur rang | Établissements | petit |
| P36 | Champs manquants dans les tableaux de travail | Établissements | petit |
| P37 | Messagerie : webmail et exemple de destinataire en dur, signature sans écran | Établissements | moyen |
| P38 | Libellés des autorisations et champs propres à Beauregard | Établissements | moyen |
| P39 | Codes de régime INT, DP, E, MAP figés dans la légende et les couleurs | Établissements | moyen |
| P40 | Fiche, onglet Vie scolaire : langues, options et limite écrites en dur | Établissements | moyen |
| P41 | Renommer une classe coupe la série des effectifs d'octobre | Établissements | moyen |
| P42 | En-têtes de l'export FREGATA dispersés dans le code | Établissements | moyen |
| P43 | Effectif pluriannuel : cinq années imposées ; tranches d'âge fixes | Établissements | petit |
| P44 | Une aide propre à l'établissement | Établissements | moyen |
| P45 | Recherches qui redessinent toute la page à chaque frappe | Rapidité | petit |
| P46 | Rapprochement FREGATA recalculé à chaque affichage | Rapidité | petit |
| P47 | La liste des tableaux relit Grist à chaque frappe, tri ou dossier | Rapidité | petit |
| P48 | Enregistrer les effectifs d'octobre réécrit aussi l'historique mensuel | Rapidité | petit |
| P49 | Ancien import FREGATA copié dans la corbeille, mais pas toujours | Rapidité | petit |
| P50 | Chiffres des tuiles recalculés à chaque affichage de l'accueil | Rapidité | moyen |
| P51 | Effectif à une date : corrections recherchées une à une | Rapidité | moyen |
| P52 | Chaque enregistrement relit des tables entières | Rapidité | moyen |
| P53 | Vue d'ensemble des statistiques : tout est recalculé pour ouvrir une liste | Rapidité | moyen |
| P54 | Formulaire : correspondance recalculée plusieurs fois par affichage | Rapidité | moyen |
| P55 | Surveillance de la page relancée à chaque petite modification | Rapidité | moyen |
| P56 | Numéro de version écrit à cinq endroits | Code | petit |
| P57 | Petits restes à nettoyer dans le module 01 | Code | petit |
| P58 | Fabrication des fichiers CSV écrite deux fois | Code | petit |
| P59 | Le PDF des statistiques repose sur un collecteur global | Code | petit |
| P60 | L'effectif de fin de mois est calculé à deux endroits | Code | petit |
| P61 | Noms qui se recouvrent : P et col | Code | petit |
| P62 | Sortir les dessins des logos du module d'état | Code | petit |
| P63 | Déclarer toutes les informations d'état au même endroit | Code | moyen |
| P64 | Séparer l'accueil et l'aide | Code | petit |
| P65 | Réunir les petites copies d'une même opération | Code | moyen |
| P66 | Ranger les outils communs dans le module des utilitaires | Code | moyen |
| P67 | Module 09 fourre-tout : FREGATA, moteur de correction et formulaire de fiche | Code | moyen |
| P68 | Fin du module 28 : usages dispersés | Code | moyen |
| P69 | Déclarer une page à un seul endroit | Code | grand |

---

## 1. Améliorations pour les utilisateurs

### P1. Un seul nom pour le service des inscriptions

- [ ] À faire

**Constat.** Le service en ligne des inscriptions a changé de nom : il s'appelle aujourd'hui Démarche Numérique. Le widget emploie tour à tour « Démarches Simplifiées » (pied de l'accueil, alerte de synchronisation, une dizaine de réponses de l'aide, badge « Sans dossier Démarches Simplifiées », mention « Donnée Démarches Simplifiées, non modifiable » dans les tableaux), « DS » (« seulement dans DS », « demande de bourse sur DS ») et « DM » (« Corriger DM avec FREGATA », « Enregistrer dans DM », « Corrigée dans DM »). Seul l'écran des premiers pas dit « Démarche Numérique ». Un nouvel utilisateur lit trois noms pour la même chose ; « DM » n'est expliqué nulle part.

**Proposition.** Ranger le nom affiché dans une constante unique (forme longue et forme courte), par exemple « Démarche Numérique » ou « dossier d'inscription », et l'utiliser dans tous les libellés ; plus tard, éventuellement, un réglage dans Administration › Année scolaire.

**Effort.** Petit (beaucoup de lignes, mais de simples remplacements de texte, répartis sur une quinzaine de modules).

**Risque.** Les origines déjà écrites dans le journal des modifications (par exemple « Annulation : retour à la valeur Démarches Simplifiées ») ne doivent pas être réécrites ; le code ne relit que leur préfixe « Annulation », qui ne change pas. Les tests du banc qui cherchent un libellé exact devront suivre.

<sub>Emplacement : modules 00, 01, 02, 05 (vueMenu, FAQ), 06 (afficherFiche, vueEffectifs), 08 (vueTableaux, vueTableau), 09 (vueFregata, carteAnomalies, calculerAnomalies), 10, 12, 13, 15, 17, 18, 19, 20 (alerteSynchro) ; 29 (corpsEtapePP, étape bienvenue).</sub>

### P2. Boutons d'enregistrement laissés actifs en consultation seule

- [ ] À faire

**Constat.** Quand un profil ne fait que consulter une page, le widget grise les boutons qui modifient des données. Il les reconnaît au premier mot de leur texte (« Enregistrer », « Ajouter », « Supprimer »…). Plusieurs boutons échappent à cette règle et restent cliquables : l'utilisateur croit pouvoir agir, et l'enregistrement est tenté quand même (selon les règles d'accès du document, il est refusé avec un message d'erreur) :
- page FREGATA : « Les appliquer maintenant » (sorties et arrivées en attente) ;
- administration : « J'ai terminé : masquer le rappel sur l'accueil », « Afficher de nouveau le rappel », « Installer les profils », « Compléter l'installation » ;
- fiche élève consultée sans droit de modification : trois boutons sont retirés, mais pas « Retirer cet élève ajouté ».

Par ailleurs, dans un tableau de travail, le message « Ce tableau t'est partagé en lecture seule. » s'affiche aussi quand la cause est le niveau « Lecture » du profil, et non le partage du tableau.

**Proposition.** Renommer « Les appliquer maintenant » en « Appliquer les mouvements » ; n'afficher les boutons de l'administration que pour un profil qui peut modifier l'administration (comme « Enregistrer les classes ») ; ajouter « Retirer cet élève ajouté » à la liste des boutons retirés de la fiche. Dans les tableaux, deux messages distincts : « Ton profil consulte les tableaux sans les modifier » et « Ce tableau t'est partagé en lecture seule ».

**Effort.** Petit.

**Risque.** Faible. Vérifier avec le banc des profils (test des profils sous permissions avancées) que le propriétaire et l'administrateur gardent ces boutons.

<sub>Emplacement : 09 vueFregata (#f-mouvements) ; 20 ongletDemarrage, verrouillerLecture, BOUTON_ECRITURE ; 17 vueAdmin (#adm-installer) ; 04 appliquerProfil ; 06 afficherFiche (#fi-retirer-hors) ; 08 vueTableau.</sub>

### P3. Garde-fou avant la purge des « élèves partis »

- [ ] À faire

**Constat.** Dans Administration › Données et RGPD, le widget propose de purger les données des élèves « qui ne sont plus dans la démarche ». Il les repère en comparant chaque table aux seuls dossiers que Grist lui a transmis. Si le widget ne reçoit aucun dossier (mauvaise table source, synchronisation interrompue), **tous** les élèves paraissent partis. Les élèves ajoutés sans dossier (depuis FREGATA) sont aussi comptés comme partis. Cette purge ne passe pas par la corbeille : elle ne se rattrape pas.

**Proposition.** Ne pas proposer la purge « partis » si aucun dossier n'est reçu, ni si la part de dossiers « partis » dépasse un seuil (par exemple la moitié) ; exclure les élèves ajoutés sans dossier ; proposer de télécharger une sauvegarde juste avant la confirmation.

**Effort.** Petit.

**Risque.** Faible : la purge est seulement proposée moins souvent. Choisir le seuil avec l'auteur.

<sub>Emplacement : 20 ongletDonnees (calcul de S._purges, TABLES_PAR_DOSSIER), brancherDonnees.</sub>

### P4. Numéro d'un élève sans dossier réutilisé après un retrait

- [ ] À faire

**Constat.** Un élève intégré depuis FREGATA sans dossier d'inscription reçoit un numéro négatif (−1, −2…), calculé d'après les seuls élèves de ce type encore présents. Si l'on retire le dernier élève intégré, le suivant reçoit le même numéro : les lignes du journal de l'élève retiré se rattachent alors au nouvel élève (changements importants de l'accueil, statistiques, bouton « Annuler » de « Modifications »).

**Proposition.** Calculer le numéro suivant d'après tous les numéros négatifs déjà connus, y compris ceux présents dans le journal des modifications.

**Effort.** Petit.

**Risque.** Très faible : seuls les nouveaux numéros changent.

<sub>Emplacement : 09 integrerEleve, retirerHors ; lus par evenementsImportants et vueModifs.</sub>

### P5. Effectifs d'octobre : la saisie au clavier se perd à chaque case

- [ ] À faire

**Constat.** Dans l'onglet « Effectifs d'octobre », chaque case modifiée redessine toute la page. En passant à la case suivante avec la touche Tab, la case qui vient de recevoir le curseur est détruite : il faut recliquer dans chaque case. L'onglet « Effectif pluriannuel », lui, met à jour sur place et garde le curseur.

**Proposition.** Reprendre le fonctionnement de l'onglet pluriannuel : mettre à jour le brouillon, les écarts, les totaux et le graphique sans redessiner le tableau ; ne redessiner que pour ajouter ou retirer une année ou une classe.

**Effort.** Petit.

**Risque.** Les totaux et le graphique doivent rester justes après chaque saisie ; vérifier aussi l'indication « modifications non enregistrées ».

<sub>Emplacement : 07 vueOctobre (cases data-oct) ; modèle : fonction maj de vuePluriannuel.</sub>

### P6. « Supprimer (élève non venu) » ne supprime rien

- [ ] À faire

**Constat.** Le bouton rouge « Supprimer (élève non venu) », sur la fiche et dans la page FREGATA, ne fait que passer le statut à « Non venu » : le dossier est archivé et peut être réintégré. Le mot « Supprimer », et l'origine « Suppression : élève non venu » écrite au journal, font croire à un effacement. Dans la page FREGATA, le changement est fait dès le premier clic, sans confirmation.

**Proposition.** Renommer en « Marquer non venu » (confirmation : « Confirmer : non venu »), sur le modèle de « Marquer démissionnaire », et écrire au journal « Élève marqué non venu ». Ajouter la même confirmation dans la page FREGATA.

**Effort.** Petit.

**Risque.** Faible : « Marquer » fait déjà partie des mots reconnus pour griser les boutons en consultation seule. L'aide (« ou "Supprimer (élève non venu)" ») et les tests qui cherchent ce libellé sont à mettre à jour.

<sub>Emplacement : 06 afficherFiche (#fi-supprimer) ; 09 calculerAnomalies (anomalie absentF, special.label) ; 05 FAQ ; 20 BOUTON_ECRITURE.</sub>

### P7. « Suppression définitive » d'un tableau pourtant récupérable

- [ ] À faire

**Constat.** Pour supprimer un tableau de travail, le bouton affiche « Confirmer la suppression définitive ». En réalité le tableau est copié dans la corbeille et la suppression peut être annulée par « ↶ Annuler ». Le libellé contredit l'aide du widget et fait peur pour rien.

**Proposition.** Écrire « Confirmer la suppression (récupérable dans la corbeille) », puis afficher un message qui rappelle « ↶ Annuler ».

**Effort.** Petit.

**Risque.** Aucun sur les données.

<sub>Emplacement : 08 vueEditeur (#ed-supprimer) ; 20 executerSuivi.</sub>

### P8. Nombre refusé dans un tableau : bord rouge sans explication

- [ ] À faire

**Constat.** Dans une colonne « Nombre » d'un tableau de travail, une saisie qui n'est pas un nombre n'est pas enregistrée ; seul le bord de la case devient rouge. Aucun message : l'agent peut croire sa saisie gardée.

**Proposition.** Afficher « Colonne X : écris un nombre (la virgule est acceptée) » et l'effacer à la saisie valide suivante.

**Effort.** Petit.

**Risque.** Aucun.

<sub>Emplacement : 08 vueTableau (fonction sauver).</sub>

### P9. Alertes bloquantes en haut de l'accueil

- [ ] À faire

**Constat.** Les encadrés « Ton compte n'est pas déclaré », « Aucun élève n'est lisible avec ton profil », « La dernière synchronisation a échoué » et « ton profil ne peut pas lire la table Corrections_DM » sont placés après la recherche, la carte des notes et les dernières modifications : sur un petit écran, il faut descendre pour les voir.

**Proposition.** Afficher juste sous l'en-tête les alertes qui empêchent de travailler (compte, lecture, synchronisation en échec) et laisser en bas les simples rappels (premiers pas, classes nouvelles).

**Effort.** Petit.

**Risque.** Faible ; contrôler l'affichage sur téléphone.

<sub>Emplacement : 05 vueMenu (variable alertes, bloc corps-accueil).</sub>

### P10. L'installation ne devrait pas remplir « ↶ Annuler »

- [ ] À faire

**Constat.** À l'installation, le widget ajoute des lignes (profils de départ, réglages, ligne de l'administrateur). Ces ajouts passent par le circuit ordinaire des modifications : juste après l'installation, « ↶ Annuler » propose « ajout (utilisateur) » et retirerait l'administrateur qui vient d'être inscrit.

**Proposition.** Faire ces ajouts sans les inscrire dans « ↶ Annuler » ni dans la corbeille (le code prévoit déjà cette option), ou vider la liste des annulations à la fin de l'installation.

**Effort.** Petit.

**Risque.** Faible. Vérifier avec le banc que l'installation sur un document vide se passe comme avant.

<sub>Emplacement : 17 preparerDocument et bouton #adm-installer ; 29 appel à preparerDocument ; option { sansAnnulation, sansCorbeille } de appliquerActions (02).</sub>

### P11. Messages d'état et d'erreur : durée, fermeture, lecteurs d'écran

- [ ] À faire

**Constat.** Le message d'état de la barre reste affiché jusqu'au message suivant (« Établissement enregistré » peut rester des heures). Le bandeau d'erreur ne disparaît qu'en changeant de page : après un sous-onglet ou un filtre, une erreur périmée reste à l'écran. Aucun des deux n'est annoncé par un lecteur d'écran.

**Proposition.** Effacer le message d'état après quelques secondes (ou l'horodater) ; ajouter un ✕ au bandeau d'erreur ; déclarer ces deux zones pour les lecteurs d'écran (aria-live="polite" pour l'état, role="alert" pour l'erreur).

**Effort.** Petit.

**Risque.** Un message utile pourrait disparaître trop vite : garder une durée confortable, plus longue pour les messages longs.

<sub>Emplacement : 02 etat, erreur ; src/widget.html : #erreur, #etat.</sub>

### P12. Premiers pas : reprendre là où on s'était arrêté

- [ ] À faire

**Constat.** Pendant la mise en place, à chaque rechargement du widget, l'écran des premiers pas revient à l'étape « Bienvenue », même quand les dossiers sont reçus et les tables créées. L'administrateur doit recliquer « Commencer → » à chaque fois.

**Proposition.** Sauter « Bienvenue » dès qu'une étape réelle est faite (dossiers reçus, tables créées ou établissement saisi) et ouvrir directement la première étape non faite.

**Effort.** Petit.

**Risque.** Très faible.

<sub>Emplacement : 29 vuePremiersPas (calcul de cle), etatPremiersPas (ok.bienvenue, S.ppCommence).</sub>

### P13. Rendre utile le bouton « Vérifier de nouveau »

- [ ] À faire

**Constat.** À l'étape « Les dossiers de la démarche », le bouton « Vérifier de nouveau » redemande les dossiers à Grist, mais n'utilise pas la réponse : l'écran est redessiné avec ce que le widget avait déjà. Si rien n'est arrivé entre-temps, le clic ne change rien et rien ne le dit.

**Proposition.** Ranger la réponse comme nouvelle liste de dossiers, recalculer, puis redessiner, et afficher « Toujours aucun dossier reçu » ou « N dossiers reçus ».

**Effort.** Petit.

**Risque.** Faible ; la conversion de la réponse doit être la même que celle du chargement habituel.

<sub>Emplacement : 29 brancherPremiersPas (#pp-verifier).</sub>

### P14. Trois choses s'appellent « Premiers pas »

- [ ] À faire

**Constat.** La visite guidée de l'interface s'intitule « Premiers pas », comme l'écran de mise en place et comme l'onglet de l'administration. Dans l'aide, la carte « Premiers pas » lance la visite, pas la mise en place.

**Proposition.** Renommer la visite « Découverte de l'interface » et garder « Premiers pas » pour la mise en place.

**Effort.** Petit.

**Risque.** Les préférences de visite déjà enregistrées sont rangées par identifiant (« accueil ») et non par titre : changer le titre seul ne les touche pas.

<sub>Emplacement : 27 VISITES (première entrée, titre).</sub>

### P15. Signalement d'un changement : message d'échec après un succès partiel

- [ ] À faire

**Constat.** Dans « Modifications », « Marquer comme signalé » marque d'abord les lignes du journal, puis mémorise les réglages de messagerie. Si ce second enregistrement est refusé, l'écran affiche « Signalement impossible » et la fenêtre reste ouverte, alors que les lignes sont déjà marquées.

**Proposition.** Séparer les deux écritures : après le marquage, fermer la fenêtre et annoncer « N lignes signalées » ; si la mémorisation échoue, afficher un avertissement distinct (« destinataires non mémorisés »).

**Effort.** Petit.

**Risque.** Faible.

<sub>Emplacement : 10 vueModifs, fonction locale marquer.</sub>

### P16. Adresse modifiée dans la liste des utilisateurs non contrôlée

- [ ] À faire

**Constat.** Dans Administration, « Ajouter » et « Ajouter la liste » vérifient la forme de l'adresse électronique et refusent les doublons. Modifier une adresse directement dans le tableau des utilisateurs l'enregistre sans aucun de ces contrôles : une faute de frappe ou un doublon passe.

**Proposition.** Appliquer les mêmes contrôles (forme de l'adresse, doublon sans tenir compte des majuscules) avant d'enregistrer une adresse modifiée.

**Effort.** Petit.

**Risque.** Faible.

<sub>Emplacement : 17 vueAdmin, gestionnaires [data-usr], #nv-ajouter, #nv-lot-ajouter.</sub>

### P17. Corbeille annoncée « 30 jours » mais jamais vidée seule

- [ ] À faire

**Constat.** La page Corbeille annonce que les suppressions sont « gardées ici 30 jours ». Aucune purge automatique n'existe : seul le bouton « Purger » de Données et RGPD retire les éléments anciens.

**Proposition.** Soit purger au démarrage, pour un profil qui peut modifier l'administration, les éléments de plus de 30 jours ; soit corriger le texte (« jusqu'à la purge par l'administration, proposée après 30 jours »).

**Effort.** Petit.

**Risque.** Une purge automatique supprime sans action humaine : la correction du texte est la voie sans risque.

<sub>Emplacement : 20 vueCorbeille, JOURS_CORBEILLE, DUREES.</sub>

### P18. Les trois exports d'un tableau ne donnent pas le même contenu

- [ ] À faire

**Constat.** Le PDF d'un tableau de travail suit l'onglet de classe affiché ; Excel et CSV sortent toujours toutes les classes. Une case cochée vaut « X » en PDF et Excel, « Oui » en CSV. Aucun export ne suit le filtre des lignes.

**Proposition.** Faire passer les trois exports par la même préparation des lignes, avec la même règle (la classe affichée si un onglet est choisi, sinon tout), et dire dans l'infobulle de chaque bouton ce qui sera exporté.

**Effort.** Petit.

**Risque.** Des utilisateurs habitués à obtenir toutes les classes en Excel verront un fichier plus court : l'infobulle doit le dire.

<sub>Emplacement : 08 exporterCSV, excelTableau, pdfTableau, valeurTravail, feuillesTableau.</sub>

### P19. L'espace Élèves s'ouvre toujours sur les effectifs

- [ ] À faire

**Constat.** À chaque entrée dans l'espace Élèves, la page revient au tableau des effectifs : pour chercher un élève, il faut cliquer chaque fois sur « Fiches élèves ». Ce choix n'est pas mémorisé, contrairement aux filtres.

**Proposition.** Mémoriser le dernier mode choisi par personne, ou placer le champ de recherche d'élève directement en tête du tableau des effectifs.

**Effort.** Petit.

**Risque.** Faible.

<sub>Emplacement : 04 ouvrir ; 20 FILTRES_MEMO ; 06 vueEffectifs.</sub>

### P20. Retirer une colonne efface ses saisies sans prévenir ; ordre des colonnes figé

- [ ] À faire

**Constat.** Dans l'éditeur d'un tableau de travail, « Retirer » enlève une colonne ; à l'enregistrement, toutes les valeurs saisies dans cette colonne sont supprimées, sans message. Par ailleurs les colonnes restent dans l'ordre de création : on ne peut pas les déplacer.

**Proposition.** Avant d'enregistrer, afficher « n valeurs saisies dans la colonne X seront supprimées » avec confirmation. Ajouter deux flèches « monter » et « descendre » par colonne.

**Effort.** Moyen.

**Risque.** Le déplacement de colonnes doit garder le lien entre chaque colonne et ses valeurs (chaque colonne a son identifiant).

<sub>Emplacement : 08 vueEditeur (ed-colonnes), enregistrerTableau (calcul de « retirees »).</sub>

### P21. Archivage du journal : tout ou rien, sans retour

- [ ] À faire

**Constat.** « Archiver les modifications en cours » archive toutes les lignes en cours, quels que soient la recherche et les cases cochées, et aucun bouton ne permet de désarchiver une ligne. Le mot « Désarchiver » est pourtant déjà prévu dans la liste des boutons d'écriture.

**Proposition.** Ajouter « Archiver la sélection » à côté de « Signaler la sélection », et un bouton « Désarchiver » dans l'onglet « Archives ».

**Effort.** Petit.

**Risque.** Faible.

<sub>Emplacement : 10 vueModifs (#m-archiver, onglet Archives).</sub>

### P22. Total d'octobre des années passées saisi dans un autre onglet

- [ ] À faire

**Constat.** Le graphique « Effectif total en octobre » lit le mois d'octobre de l'onglet « Effectif pluriannuel », alors que le détail par classe se saisit dans « Effectifs d'octobre ». Une année dont on n'a saisi que le détail n'a pas de barre de total, et rien ne l'explique. Pour l'année en cours, le total reste vide avant le 1er octobre alors que le détail est déjà calculé à la date du jour.

**Proposition.** Quand le total d'octobre manque, prendre la somme des classes (signalée comme telle) ; pour l'année en cours, utiliser la même date que le détail.

**Effort.** Petit.

**Risque.** Faible.

<sub>Emplacement : 07 vueOctobre (totalOct, sommeClasses, effectifsMensuelsEnCours).</sub>

### P23. Liste par classe : sexe donné par la seule couleur, date toujours celle du jour

- [ ] À faire

**Constat.** À l'écran et dans le PDF d'une page, fille ou garçon n'apparaît que par la couleur du nom : illisible en impression noir et blanc ou pour une personne daltonienne. La liste est toujours calculée à la date du jour, même si l'on vient du tableau des effectifs affiché à un mois passé.

**Proposition.** Ajouter un repère non coloré (par exemple « F » ou « G » en petit) ; reprendre la date choisie dans le tableau des effectifs quand elle existe, et la rappeler dans le titre.

**Effort.** Petit.

**Risque.** Faible.

<sub>Emplacement : 06 vueListeGenerale, pdfListeGenerale ; S.effDate.</sub>

### P24. Libellés à préciser dans les statistiques et le catalogue des PDF

- [ ] À faire

**Constat.** Le graphique « Civilité » affiche « Filles » et « Garçons » ; le graphique « Responsable n°1 » affiche en réalité le lien de parenté. Le catalogue des modèles PDF renvoie à des boutons « PDF de l'effectif » et « PDF par classe » qui s'appellent à l'écran « PDF du tableau » et « PDF (une page) ».

**Proposition.** Renommer les deux graphiques (« Filles et garçons », « Lien du responsable n°1 ») et aligner le catalogue sur les libellés réels des boutons.

**Effort.** Petit.

**Risque.** Aucun.

<sub>Emplacement : 07 vueStats ; 22 CATALOGUE_PDF ; 06 vueEffectifs, vueListeGenerale.</sub>

### P25. Éditeur de tableau : le curseur n'arrive pas dans la colonne ajoutée

- [ ] À faire

**Constat.** « Ajouter une colonne » redessine tout l'éditeur ; il faut ensuite cliquer dans le nouveau champ « Nom de la colonne ».

**Proposition.** Après l'ajout, placer le curseur dans le nom de la nouvelle colonne.

**Effort.** Petit.

**Risque.** Aucun.

<sub>Emplacement : 08 vueEditeur (ed-ajouter).</sub>

### P26. Tableaux : le tri « Récents » ignore la saisie, rien ne se met à jour seul

- [ ] À faire

**Constat.** La date de modification d'un tableau n'est mise à jour que lorsqu'on change sa composition, pas quand on y saisit des valeurs : un tableau rempli tous les jours peut rester en bas du tri « Récents ». Dans un tableau ouvert, les saisies des collègues n'apparaissent qu'après « Actualiser ».

**Proposition.** Mettre à jour la date à la première saisie d'une session ; relire les valeurs au retour sur le tableau, ou à intervalle régulier comme pour les notes entre services.

**Effort.** Petit.

**Risque.** Une relecture automatique ne doit pas écraser une case en cours de saisie.

<sub>Emplacement : 08 enregistrerValeur, vueTableau (tab-actualiser), chargerTableaux.</sub>

### P27. Récapitulatif des sorties et arrivées appliquées à l'import FREGATA

- [ ] À faire

**Constat.** Après l'import d'un export FREGATA, les sorties et arrivées qu'il contient sont appliquées d'un coup, sans liste préalable. Le seul retour est « N sortie(s) ou arrivée(s) FREGATA appliquée(s) », qui remplace en plus le message « N apprenants importés ».

**Proposition.** Afficher la liste nominative des mouvements (élève, classe, date, type) avec « Appliquer » et « Laisser tel quel » ; au minimum, garder les deux messages et un lien vers « Modifications » filtré sur ces lignes.

**Effort.** Moyen.

**Risque.** Si l'application devient manuelle, un oubli laisse des effectifs faux : garder un rappel tant que des mouvements attendent.

<sub>Emplacement : 09 importerFregata, appliquerMouvementsFregata.</sub>

### P28. Saisie des boursiers : une relecture complète par élève

- [ ] À faire

**Constat.** Dans la liste d'une classe, chaque choix « Boursier » enregistre, relit les tables de suivi, recalcule et redessine toute la page. Pour une classe de trente élèves, trente cycles, et le curseur est perdu à chaque fois.

**Proposition.** Comme dans l'onglet Vie scolaire de la fiche : compter les changements, puis un seul bouton « Enregistrer les boursiers » qui envoie tout en une fois.

**Effort.** Moyen.

**Risque.** Des choix non enregistrés peuvent être perdus si l'on quitte la page : prévenir.

<sub>Emplacement : 06 vueListeClasse (listes data-boursier) ; 09 lancer, executer.</sub>

### P29. « ← Retour » ne ramène pas à l'endroit quitté

- [ ] À faire

**Constat.** Le bouton « ← Retour » ne se souvient que de la page, pas de ce qui y était ouvert : après avoir quitté une fiche élève, une fiche santé, un cahier ou un plan, il ramène à la vue par défaut de la page. Et ouvrir une fiche depuis la page Élèves n'est pas mémorisé : « Retour » saute la liste.

**Proposition.** Mémoriser avec chaque page les quelques réglages qui disent ce qui était ouvert (élève choisi, mode, onglet, fiche santé, cahier, plan, tableau) et les remettre au retour.

**Effort.** Moyen.

**Risque.** Revenir sur un élément supprimé entre-temps (élève, tableau) doit retomber proprement sur la liste.

<sub>Emplacement : 04 memoriserPage, pousserIci, retourArriere, ouvrir, ouvrirFiche.</sub>

### P30. Dupliquer un tableau de travail

- [ ] À faire

**Constat.** Pour refaire le même tableau pour une autre classe ou une autre période, il faut tout recomposer : aucune copie n'est proposée.

**Proposition.** Un bouton « Dupliquer » dans le tableau ouvert : il ouvre l'éditeur avec les mêmes informations et colonnes, le nom suivi de « (copie) », sans les valeurs saisies.

**Effort.** Petit.

**Risque.** Les colonnes copiées doivent recevoir de nouveaux identifiants, sinon les deux tableaux partageraient leurs valeurs.

<sub>Emplacement : 08 vueTableau (à côté de tab-modifier), vueEditeur, S.brouillon.</sub>

### P31. Vue d'ensemble des statistiques : regrouper les graphiques

- [ ] À faire

**Constat.** La page enchaîne dix tuiles puis une vingtaine de graphiques sans regroupement ; les deux seuls graphiques cliquables (classe, régime) ne se distinguent des autres que par une infobulle.

**Proposition.** Regrouper par thème avec un titre (effectifs et régimes, démissions, besoins particuliers, origine géographique, scolarité, familles), ajouter un court sommaire en tête et marquer visiblement les graphiques cliquables.

**Effort.** Moyen.

**Risque.** Le PDF des statistiques suit l'ordre des graphiques : le vérifier.

<sub>Emplacement : 07 vueStats, barres, anneau.</sub>

### P32. Visite guidée : attente de 4 secondes sur chaque élément absent

- [ ] À faire

**Constat.** Quand la visite guidée montre un élément qui n'existe pas pour le profil ou le document (aucun plan, consultation seule…), elle l'attend 4 secondes avant de passer à l'étape suivante. La bulle reste vide pendant ce temps, sans explication, et cela se répète pour chaque élément manquant.

**Proposition.** Attendre la fin de l'affichage de la page puis un court délai (une demi-seconde), ou afficher « Cet élément n'apparaît pas avec ton profil » et continuer.

**Effort.** Moyen.

**Risque.** Sur un poste lent, un délai trop court ferait sauter des étapes qui allaient apparaître.

<sub>Emplacement : 27 attendreElement, montrerEtape.</sub>

---

## 2. Souplesse pour d'autres établissements

### P33. Chiffre « internes » de l'accueil calculé sur le nom exact du régime

- [ ] À faire

**Constat.** La tuile Statistiques de l'accueil compte les élèves dont le régime s'appelle exactement « Interne ». Un établissement dont le régime s'appelle « Internat » ou « Pensionnaire » verra « 0 internes », alors que le reste du widget passe par les catégories de régimes réglées dans l'administration.

**Proposition.** Compter d'après la catégorie « interne » du régime, comme le fait déjà la tuile Cahiers.

**Effort.** Petit.

**Risque.** Très faible.

<sub>Emplacement : 05 vueMenu, table T, entrée stats ; estInterne, estCategorie.</sub>

### P34. Retirer du code le numéro de démarche et la date de rentrée de Beauregard

- [ ] À faire

**Constat.** Le numéro de démarche vaut « 143979 » et la date de rentrée « 01/09/2026 » tant que rien d'autre n'est lu. Dans un autre établissement, tant que la table de synchronisation n'est pas lue, l'écran « Aucun dossier reçu » et les étapes « Les dossiers » et « L'année scolaire » (« Démarche suivie n°143979 ») affichent la table et le numéro de Beauregard. Le commentaire voisin affirme pourtant qu'aucun réglage d'établissement n'est écrit dans le code, et l'en-tête du module 00 cite aussi la table de Beauregard.

**Proposition.** Valeurs de départ vides ; écrire « Demarche_<numéro>_champs » quand le numéro est inconnu ; date de rentrée par défaut calculée (1er septembre de l'année scolaire en cours) ; à l'étape « L'année scolaire », permettre de saisir le numéro quand la synchronisation ne le donne pas. À compléter : la façon dont OTP remplit la table Sync_metadata, et dans quel cas le numéro peut manquer.

**Effort.** Moyen.

**Risque.** Le banc reproduit le document de Beauregard avec ces valeurs : les tests du « widget neutre » et de la « reprise de Beauregard » devront passer tous les deux.

<sub>Emplacement : 01 NUM_DEMARCHE, DATE_RENTREE ; 00 en-tête ; 30 aideSource ; 29 corpsEtapePP (source, annee) ; 20 tableDS.</sub>

### P35. Désigner les autorisations par une clé, pas par leur rang

- [ ] À faire

**Constat.** Plusieurs endroits désignent une autorisation (sortie, présence…) par sa place dans la liste : les champs proposés aux tableaux de travail utilisent les rangs 2, 4, 8 et 9, et l'onglet Vie scolaire de la fiche décide des mentions « non concerné » d'après les rangs 6 et 3. Si la liste change d'ordre ou s'allonge, ces endroits montrent la mauvaise autorisation, sans erreur visible.

**Proposition.** Donner à chaque autorisation une clé stable et l'utiliser partout à la place du rang.

**Effort.** Petit.

**Risque.** Les tableaux de travail déjà enregistrés mentionnent peut-être ces champs : garder une correspondance pour les relire.

<sub>Emplacement : 01 AUTORISATIONS ; 03 SOURCES (groupe Vie scolaire) ; 06 afficherFiche (majEtat), PANNEAUX.vie.</sub>

### P36. Champs manquants dans les tableaux de travail

- [ ] À faire

**Constat.** Le catalogue des informations proposées aux tableaux de travail donne la commune et le département, mais ni l'adresse complète ni le code postal ; le responsable 1 a son lien de parenté, pas le responsable 2 ; le responsable 3 et le téléphone professionnel sont absents, alors que le widget sait les lire.

**Proposition.** Ajouter « Adresse », « Code postal », « Lien responsable 2 », « Responsable 3 » (nom, téléphone, courriel) et « Téléphone professionnel ».

**Effort.** Petit.

**Risque.** Très faible : de nouvelles entrées ne changent pas les tableaux existants.

<sub>Emplacement : 03 SOURCES (groupe Contacts) ; 01 RESP(n).</sub>

### P37. Messagerie : webmail et exemple de destinataire en dur, signature sans écran

- [ ] À faire

**Constat.** Le bouton de la fenêtre « Signaler le changement » ouvre par défaut le webmail ministériel (adresse mel.din.developpement-durable.gouv.fr) et s'appelle « Ouvrir dans Mél (Bnum) ». Le champ « À » propose en exemple une adresse de fonction d'un service précis. La signature n'a aucun champ de saisie : elle ne se règle qu'en modifiant directement une cellule de la table des réglages.

**Proposition.** Un réglage « Messagerie » (adresse du webmail, nom affiché du bouton, signature) ; adresse vide par défaut hors de l'établissement pilote ; exemple de destinataire neutre. À compléter : quel webmail utilisent les autres établissements visés.

**Effort.** Moyen.

**Risque.** Les réglages déjà enregistrés à Beauregard doivent continuer d'être lus.

<sub>Emplacement : 10 MESSAGERIE_DEFAUT, vueModifs (fenêtre « Signaler le changement »), redigerMail.</sub>

### P38. Libellés des autorisations et champs propres à Beauregard

- [ ] À faire

**Constat.** Les libellés de départ des autorisations portent les horaires de l'établissement pilote (« Présent dès 8h (10h le lundi) », « jusqu'à 17h (16h le vendredi) », « 13h–18h30 »). Les champs proposés aux tableaux de travail comprennent « Adhésion ALESA » et « Demande de bourse papier », propres à Beauregard.

**Proposition.** Libellés de départ neutres (« Présent le matin même sans cours »…), les horaires venant du renommage déjà possible dans Administration › Formulaire ; n'afficher « ALESA » et « bourse papier » que si l'information est reliée au formulaire.

**Effort.** Moyen.

**Risque.** À Beauregard, les libellés affichés changeraient si le renommage n'a pas été saisi : le saisir avant la mise à jour.

<sub>Emplacement : 01 AUTORISATIONS ; 03 SOURCES (groupe Vie scolaire).</sub>

### P39. Codes de régime INT, DP, E, MAP figés dans la légende et les couleurs

- [ ] À faire

**Constat.** La liste par classe affiche le libellé court du régime choisi par l'établissement, mais la légende et les couleurs (écran et PDF) ne connaissent que quatre codes : INT, DP, E, MAP. Un établissement qui choisit d'autres libellés courts obtient des codes sans couleur et une légende fausse.

**Proposition.** Colorer d'après la catégorie du régime (interne, demi-pension, externe, maître au pair…) et construire la légende à partir des régimes réglés.

**Effort.** Moyen.

**Risque.** Le rendu à Beauregard doit rester identique : comparer un PDF avant et après.

<sub>Emplacement : 06 vueListeGenerale, pdfListeGenerale (coulR) ; src/widget.html, styles .rg-* ; categorieRegime.</sub>

### P40. Fiche, onglet Vie scolaire : langues, options et limite écrites en dur

- [ ] À faire

**Constat.** La liste des langues commence par « Anglais », « Espagnol ». Le texte des options est reconstruit avec une table écrite dans le code (« Tir à l'arc », « Langue des Signes », « Section Européenne »). La limite « Deux options au maximum » est un simple texte, qui n'empêche pas d'en enregistrer trois ; la même limite figure dans la note du graphique « Options demandées ».

**Proposition.** Prendre le texte de chaque option dans le référentiel des options déjà réglable ; les langues dans les réponses présentes ou dans un réglage ; faire de la limite un réglage d'administration (0 = pas de limite) qui bloque réellement l'enregistrement.

**Effort.** Moyen.

**Risque.** Une limite qui bloque pourrait gêner des élèves déjà inscrits à trois options : n'appliquer la limite qu'aux nouvelles saisies.

<sub>Emplacement : 06 afficherFiche (texteOptions, majEtat), PANNEAUX.vie ; 07 vueStats (note de « Options demandées »).</sub>

### P41. Renommer une classe coupe la série des effectifs d'octobre

- [ ] À faire

**Constat.** Les effectifs d'octobre sont rangés par libellé court de classe. Si l'administrateur change ce libellé, les années passées restent sous l'ancien nom (rangé parmi les « classes qui n'existent plus ») et l'année en cours repart sous le nouveau. Rien ne permet de les réunir.

**Proposition.** Au renommage d'une classe dans l'administration, renommer aussi ses effectifs d'octobre ; ou proposer dans l'onglet un bouton « Fusionner avec une classe actuelle » pour une ancienne classe.

**Effort.** Moyen.

**Risque.** Une fusion mal choisie mélange deux classes : prévoir une confirmation.

<sub>Emplacement : 07 vueOctobre (valeur, anciennes) ; clé effectifs_octobre_classes ; module 17 (référentiel des classes).</sub>

### P42. En-têtes de l'export FREGATA dispersés dans le code

- [ ] À faire

**Constat.** Une trentaine d'en-têtes de l'export FREGATA (« Nom », « Date naiss. », « Code division », « Régime courant », « Resp.Lég1 : tél1 », « Date sortie formation », « RNIE », « INA reçu »…) sont écrits en toutes lettres dans plusieurs parties du code. Si le format de l'export change, il faut les chercher un par un, et un en-tête absent donne simplement des cases vides.

**Proposition.** Regrouper ces en-têtes dans une seule table de correspondance et vérifier à l'import qu'ils sont tous présents, avec un message qui nomme ceux qui manquent. À compléter : les variantes d'export FREGATA rencontrées dans d'autres établissements.

**Effort.** Moyen.

**Risque.** Faible si le banc d'import (test des imports réels) passe avant et après.

<sub>Emplacement : 09 importerFregata, rapprocher, cleFreg, calculerAnomalies, regimeFregata, integrerEleve, carteAnomalies, Fv ; 12 (lecture de « Règlement »).</sub>

### P43. Effectif pluriannuel : cinq années imposées ; tranches d'âge fixes

- [ ] À faire

**Constat.** L'onglet « Effectif pluriannuel » recrée toujours les cinq années précédentes, même vides, et les enregistre ; on peut en ajouter de plus anciennes mais pas en retirer, contrairement à l'onglet d'octobre. Les tranches d'âge de la vue d'ensemble (14 ans et moins à 21 ans et plus) sont aussi fixes.

**Proposition.** N'afficher que les années qui ont des valeurs, plus une ligne « Ajouter une année », avec le même retrait par ✕ que dans l'onglet d'octobre ; calculer les tranches d'âge d'après les âges présents.

**Effort.** Petit.

**Risque.** Faible.

<sub>Emplacement : 07 vuePluriannuel (boucle des cinq années), vueStats (trancheAge, ordreAge).</sub>

### P44. Une aide propre à l'établissement

- [ ] À faire

**Constat.** Les questions fréquentes sont écrites dans le code. Un établissement ne peut pas y ajouter ses propres consignes (qui prévenir, où sont rangées les pièces numérisées, qui administre le widget). L'aide renvoie à un « cahier des charges » et à un document « Versions et tests » sans dire où ils se trouvent.

**Proposition.** Un chapitre facultatif « Notre établissement », saisi dans l'administration et rangé dans la table des réglages : quelques questions-réponses, le contact de l'administrateur, un lien vers la documentation. À compléter : où se trouvent le cahier des charges et le document « Versions et tests ».

**Effort.** Moyen.

**Risque.** Faible ; le texte saisi doit être affiché comme du texte simple.

<sub>Emplacement : 05 FAQ, vueAide ; table Parametres_generaux (clé « aide »).</sub>

---

## 3. Optimisations (rapidité)

### P45. Recherches qui redessinent toute la page à chaque frappe

- [ ] À faire

**Constat.** Plusieurs champs de recherche redessinent toute la page à chaque caractère tapé : l'aide, l'annuaire des élèves, le filtre des lignes d'un tableau de travail, et « Modifications » (où chaque case cochée redessine aussi tout le tableau). Sur une grande liste, la frappe devient saccadée. Le widget a pourtant déjà un outil qui attend la fin de la frappe et garde le curseur, utilisé par sept autres pages. Dans l'annuaire, choisir un élève redessine aussi toute la liste pour changer la ligne surlignée.

**Proposition.** Brancher ces champs sur l'outil existant ; dans « Modifications », mettre à jour seulement le compteur et le bouton « Signaler la sélection » quand on coche ; dans l'annuaire, déplacer seulement le surlignage.

**Effort.** Petit.

**Risque.** Faible ; l'outil est déjà éprouvé ailleurs.

<sub>Emplacement : 05 vueAide (#aide-recherche) ; 06 vueEleves, afficherListe, choisir ; 08 vueTableau (tab-recherche), remplirCorps ; 10 vueModifs (#m-recherche, [data-sel], #m-tout) ; 02 rechercheVive.</sub>

### P46. Rapprochement FREGATA recalculé à chaque affichage

- [ ] À faire

**Constat.** Le rapprochement entre l'export FREGATA et les dossiers (comparaison de tous les champs, des responsables, recherche des noms proches) est refait entièrement trois fois à chaque affichage de la page FREGATA, et à chaque redessin de « Modifications » (donc à chaque frappe et à chaque case cochée) pour afficher le nombre d'anomalies restantes.

**Proposition.** Garder le résultat en mémoire tant que l'export, les décisions et les élèves n'ont pas changé, comme le fait déjà le compteur de l'accueil, et l'oublier au rechargement de ces données.

**Effort.** Petit.

**Risque.** Un oubli de remise à zéro afficherait des anomalies périmées : tester après chaque décision et chaque import.

<sub>Emplacement : 09 vueFregata, mouvementsEnAttente, calculerAnomalies, chargerFregata, chargerSuivi, recalculer ; 10 vueModifs (restant) ; modèle : S._aTraiter (05).</sub>

### P47. La liste des tableaux relit Grist à chaque frappe, tri ou dossier

- [ ] À faire

**Constat.** La page des tableaux de travail relit entièrement deux tables à chaque affichage, y compris quand on tape dans la recherche, change le tri ou ouvre un dossier. Pendant l'affichage, la liste des dossiers est aussi recalculée pour chaque carte.

**Proposition.** Ne relire qu'à l'entrée dans la page et après un enregistrement ; pour la recherche, le tri et les dossiers, redessiner à partir de ce qui est déjà en mémoire ; calculer la liste des dossiers une fois par affichage.

**Effort.** Petit.

**Risque.** Les tableaux partagés par un collègue entre-temps n'apparaissent qu'en revenant sur la page.

<sub>Emplacement : 08 vueTableaux (chargerTableaux, carteDossier, nbSous), tousDossiers, tableauxSous.</sub>

### P48. Enregistrer les effectifs d'octobre réécrit aussi l'historique mensuel

- [ ] À faire

**Constat.** Après avoir enregistré les effectifs d'octobre, le widget réécrit aussi l'historique mensuel, que cet onglet ne modifie jamais : une seconde écriture inutile, avec ses vérifications.

**Proposition.** Supprimer cette seconde écriture, ou ne la faire que si l'historique n'existe pas encore.

**Effort.** Petit.

**Risque.** Vérifier d'abord pourquoi elle a été ajoutée (par exemple pour retirer l'année en cours de l'historique : la ligne écrite exclut cette année).

<sub>Emplacement : 07 vueOctobre (bouton oct-enregistrer, paramEcrire('effectifs_historiques')).</sub>

### P49. Ancien import FREGATA copié dans la corbeille, mais pas toujours

- [ ] À faire

**Constat.** À chaque nouvel import FREGATA, l'ancien est remplacé. Quand l'export n'apporte pas de colonne nouvelle, toutes les lignes de l'ancien import sont copiées une à une dans la corbeille et l'import peut être annulé par « ↶ Annuler ». Quand une colonne nouvelle apparaît, rien n'est copié et l'import ne s'annule pas. Le comportement dépend donc du fichier, et la corbeille grossit d'un export entier à chaque import.

**Proposition.** Choisir un seul comportement, par exemple : ajouter d'abord les colonnes nouvelles, puis remplacer les lignes sans copie dans la corbeille (l'export d'origine reste disponible dans FREGATA).

**Effort.** Petit.

**Risque.** Sans copie, un import erroné ne s'annule plus : il faut alors réimporter le bon fichier.

<sub>Emplacement : 09 importerFregata ; 02 appliquerActions ; 20 executerSuivi, HORS_CORBEILLE.</sub>

### P50. Chiffres des tuiles recalculés à chaque affichage de l'accueil

- [ ] À faire

**Constat.** À chaque affichage de l'accueil, le widget reconstruit les 24 tuiles et recalcule leurs chiffres : bilan du dossier scolaire de chaque inscrit, bilan d'examen de chaque candidat, pièces d'infirmerie, anomalies FREGATA, changements importants. Or l'accueil est redessiné après le préchargement, à chaque envoi de données par Grist et, pour la carte des notes, toutes les 90 secondes.

**Proposition.** Garder les chiffres en mémoire et ne les recalculer que lorsque les données changent ; sortir la liste des tuiles de la fonction d'affichage.

**Effort.** Moyen.

**Risque.** Un chiffre pourrait rester périmé si un chargement oublie de vider la mémoire.

<sub>Emplacement : 05 vueMenu (table T, chiffreDe, tuile, derniers), aTraiter ; recalculer et chargeurs de chapitre.</sub>

### P51. Effectif à une date : corrections recherchées une à une

- [ ] À faire

**Constat.** Pour calculer l'effectif à une date, le widget cherche deux fois par élève, dans toute la liste des corrections, celle qui le concerne. Le tableau des effectifs fait ce calcul une fois pour la date choisie puis une fois par mois écoulé ; les onglets d'octobre et pluriannuel refont les douze mois à chaque redessin.

**Proposition.** Construire une seule fois, à la lecture des corrections, un index « dossier et colonne → correction », et garder les effectifs de fin de mois tant que les corrections n'ont pas changé.

**Effort.** Moyen.

**Risque.** Les effectifs sont un chiffre officiel : comparer les résultats avant et après sur le banc (test des effectifs).

<sub>Emplacement : 06 photoAu, effectifAu, vueEffectifs ; 07 effectifsMensuelsEnCours ; 12 correctionDe.</sub>

### P52. Chaque enregistrement relit des tables entières

- [ ] À faire

**Constat.** Pour pouvoir annuler, chaque modification relit d'abord en entier la table concernée : corriger une case d'un tableau de travail télécharge toutes les cases de tous les tableaux. Après chaque correction ou décision (par exemple « Laisser tel quel »), le widget relit aussi en entier quatre tables de suivi, dont le journal, qui ne fait que grossir. La vérification des tables de suivi lit tout le journal pour contrôler la présence de quatre colonnes, puis ajoute chaque colonne manquante par un appel séparé.

**Proposition.** Permettre de fournir l'état d'avant quand il est déjà connu, ou ne lire que les lignes concernées ; ne relire que les tables touchées par l'enregistrement ; vérifier les colonnes dans la description des tables plutôt qu'en lisant leurs lignes, et les ajouter en un seul appel.

**Effort.** Moyen.

**Risque.** « ↶ Annuler » et la corbeille reposent sur l'état d'avant : un état d'avant incomplet rendrait une annulation fausse. À tester sur le banc des écritures.

<sub>Emplacement : 20 executerSuivi (lecture « avant »), CHARGEUR_TABLE ; 08 enregistrerValeur ; 09 executer, decider, annulerDecision, chargerSuivi, assurerTablesSuivi ; 10 annulerCorrection ; 28 chargerColonnesForm (modèle).</sub>

### P53. Vue d'ensemble des statistiques : tout est recalculé pour ouvrir une liste

- [ ] À faire

**Constat.** Chaque clic sur une tuile, sur « Fermer » ou sur l'ordre de tri refait les dix listes et la vingtaine de graphiques. L'adresse de chaque élève est analysée trois fois (région, département, commune). Le tri « Démissions par mois » recherche un élève à chaque comparaison.

**Proposition.** Ne redessiner que le bloc de la liste ; analyser l'adresse une fois par élève ; trier les mois d'après une clé calculée avant le tri.

**Effort.** Moyen.

**Risque.** Faible.

<sub>Emplacement : 07 vueStats (LISTES, branchement data-liste), listeStat.</sub>

### P54. Formulaire : correspondance recalculée plusieurs fois par affichage

- [ ] À faire

**Constat.** Dans Administration › Formulaire, chaque clic redessine tout l'écran ; la correspondance entre les informations et les colonnes de la démarche y est recalculée cinq fois, et chaque recherche de colonne reconstruit son motif. La détection des changements non enregistrés compare deux copies complètes du réglage.

**Proposition.** Calculer la correspondance une fois par affichage, préparer chaque motif une seule fois, et tenir un simple indicateur « modifié ».

**Effort.** Moyen.

**Risque.** L'indicateur « modifié » doit être remis à zéro à chaque enregistrement et à chaque abandon.

<sub>Emplacement : 28 formulaireHTML, protegeesHTML, colonnesProtegees, resoudreFormulaire, motifColonne, dessinerFormulaire.</sub>

### P55. Surveillance de la page relancée à chaque petite modification

- [ ] À faire

**Constat.** Le widget surveille la zone de la page : à chaque modification, même minime (résultats d'une recherche, bulle, ligne ajoutée), il reparcourt tous les boutons de la page pour griser ceux d'écriture et prépare de nouveau les tris de tous les tableaux. Un second dispositif surveille la même zone pour le fil d'Ariane.

**Proposition.** Regrouper ces passages (au plus un par image affichée), ne traiter que ce qui vient d'être ajouté, et réunir les deux surveillances en une.

**Effort.** Moyen.

**Risque.** Cette surveillance grise les boutons des parties redessinées sans changer de page : une erreur laisserait des boutons actifs en consultation seule. Repasser le test des profils.

<sub>Emplacement : 30 MutationObserver en tête de module (verrouillerLecture, preparerTris) ; 04 poserFil et son observateur.</sub>

---

## 4. Réorganisation du code

### P56. Numéro de version écrit à cinq endroits

- [ ] À faire

**Constat.** La version figure dans la première ligne du module 00, dans la constante de version du module 01, dans le commentaire de `src/widget.html`, dans le titre de `README.md` et dans `LISEZ-MOI.txt`. Le script d'assemblage la lit dans le module 00 pour son message, sans vérifier que les autres concordent. Aujourd'hui, ces cinq endroits disent encore « alpha 0.72 ».

**Proposition.** Une seule source (la constante du module 01 ou `package.json`) ; le script d'assemblage écrit l'en-tête et le commentaire HTML dans `dist/`, et s'arrête si les sources ne concordent pas.

**Effort.** Petit.

**Risque.** Faible ; vérifier que le banc ne lit pas la version à un endroit supprimé.

<sub>Emplacement : 00_en_tete.js ; 01 VERSION_WIDGET ; src/widget.html (ligne 1) ; construire.js ; README.md ; LISEZ-MOI.txt.</sub>

### P57. Petits restes à nettoyer dans le module 01

- [ ] À faire

**Constat.** La ligne de la liste des régimes connus porte deux commentaires orphelins (« date d'effet d'une simple correction de saisie », « une entrée en formation après cette date ») qui décrivaient des constantes disparues. Cette liste et le régime « Maître au pair » ne servent plus que de secours quand aucun régime n'est enregistré, sans que ce soit dit. Les fichiers 27, 29 et 30 portent des numéros de section (28, 30, 11) qui ne concordent plus avec leur rang.

**Proposition.** Supprimer les deux commentaires ; dire en commentaire que la liste est une valeur de secours ; aligner les noms de fichiers sur leur rang lors d'un prochain redécoupage.

**Effort.** Petit.

**Risque.** Renommer des fichiers : vérifier que le script d'assemblage et le script de redécoupage les retrouvent.

<sub>Emplacement : 01 REGIMES_CONNUS, REGIME_MAP ; fichiers 27_section_28, 29_section_30, 30_section_11 ; decouper.js, construire.js.</sub>

### P58. Fabrication des fichiers CSV écrite deux fois

- [ ] À faire

**Constat.** Le module des tableaux de travail fabrique ses fichiers CSV lui-même (même séparateur, même marque d'encodage, même téléchargement) au lieu d'utiliser l'outil commun du module 10, avec une autre règle pour nettoyer le nom du fichier. L'outil commun répète lui-même la mécanique de téléchargement d'un autre outil du module 20.

**Proposition.** Faire passer tous les CSV par l'outil commun, lui-même appuyé sur l'outil de téléchargement, avec une seule règle de nom de fichier.

**Effort.** Petit.

**Risque.** Les noms des fichiers exportés depuis les tableaux peuvent changer légèrement.

<sub>Emplacement : 08 exporterCSV ; 10 telechargerCSV ; 20 telechargerTexte.</sub>

### P59. Le PDF des statistiques repose sur un collecteur global

- [ ] À faire

**Constat.** Pour préparer le PDF des statistiques, les fonctions de graphique ajoutent leurs données à une liste globale que la page des statistiques ouvre puis referme. Si une erreur survient entre les deux, les graphiques d'autres pages (infirmerie, formulaire) s'y ajoutent sans bruit.

**Proposition.** Faire construire par la page la liste de ses graphiques, puis en tirer à la fois l'affichage et le PDF ; au minimum, refermer la liste même en cas d'erreur.

**Effort.** Petit.

**Risque.** Faible ; comparer le PDF avant et après.

<sub>Emplacement : 07 barres, anneau, vueStats (S._graphes), pdfStatistiques.</sub>

### P60. L'effectif de fin de mois est calculé à deux endroits

- [ ] À faire

**Constat.** Le tableau des effectifs et l'onglet d'octobre parcourent chacun les douze mois scolaires, avec deux façons de prendre « aujourd'hui » (minuit en temps universel d'un côté, heure locale de l'autre). Un écart reste possible autour de minuit et en fin de mois.

**Proposition.** Une seule fonction qui donne, pour chaque mois, la date retenue et l'effectif ; les deux pages l'utilisent.

**Effort.** Petit.

**Risque.** Faible ; s'accorde bien avec P51.

<sub>Emplacement : 06 vueEffectifs (tableau « mois ») ; 07 effectifsMensuelsEnCours.</sub>

### P61. Noms qui se recouvrent : P et col

- [ ] À faire

**Constat.** Le nom « P » désigne à la fois une constante commune (colonnes internes de suivi : statut, date de sortie…) et, dans presque toutes les fonctions du module formulaire, la correspondance du formulaire. De même, « col » est à la fois une fonction commune et plusieurs variables locales du même module. Un ajout futur peut lire la mauvaise variable sans erreur visible.

**Proposition.** Renommer le paramètre du module formulaire (par exemple « corresp ») et la fonction commune (par exemple « colTexte »).

**Effort.** Petit.

**Risque.** Faible ; l'assemblage vérifie la syntaxe et les tests couvrent ces pages.

<sub>Emplacement : 01 P ; 28 infosFormulaire, resoudreFormulaire, valeurForm, proposerFormulaire, colonnesProtegees, formulaireHTML, brancherFormulaire ; 09 col, evenementsImportants, actionsModif, integrerEleve ; 17.</sub>

### P62. Sortir les dessins des logos du module d'état

- [ ] À faire

**Constat.** Le module qui porte l'état et toute la navigation pèse 71 Ko, dont une soixantaine pour les tracés des logos (onze lignes de 2 600 à 7 300 caractères). Elles gênent la lecture, les recherches et les comparaisons de versions. Le mot « interface » y est dessiné deux fois.

**Proposition.** Un module à part, placé juste avant, pour les tracés et les fonctions qui dessinent les logos.

**Effort.** Petit.

**Risque.** Vérifier que le script d'assemblage et le script de redécoupage acceptent le nouveau nom de fichier et le gardent à sa place.

<sub>Emplacement : 04 TRACE_INTERFACE, TRACE_BEAU_REGARD, TRACES_ESPACE, TRAITS_IBR, monoIBR, logoIBR, lockupIBR.</sub>

### P63. Déclarer toutes les informations d'état au même endroit

- [ ] À faire

**Constat.** L'objet qui garde l'état du widget est créé avec environ 150 informations, mais des dizaines d'autres apparaissent en cours de route sans y figurer (étape des premiers pas, pile du Retour, visite en cours, réglages d'octobre, tri et dossier des tableaux, etc.). Une faute de frappe sur un nom ne produit aucune erreur, et la liste de départ ne dit pas à quoi sert chaque information.

**Proposition.** Les déclarer toutes au départ, regroupées par chapitre avec un commentaire d'une ligne ; en test, interdire l'ajout d'informations non déclarées pour repérer les oublis.

**Effort.** Moyen.

**Risque.** Certaines pages testent l'absence d'une information (« pas encore définie ») ; une valeur de départ mal choisie changerait leur comportement.

<sub>Emplacement : 04 const S ; informations ajoutées par les modules 04, 05, 06, 07, 08, 17, 20, 26, 27, 29, 30 (par exemple ppCommence, pilePages, octVue, tabDossier, confRetrait).</sub>

### P64. Séparer l'accueil et l'aide

- [ ] À faire

**Constat.** Le module « Menu » contient deux choses sans rapport : l'accueil et l'aide (questions fréquentes et page d'aide).

**Proposition.** Un module « Aide » distinct.

**Effort.** Petit.

**Risque.** Faible (ordre d'assemblage à respecter).

<sub>Emplacement : 05 FAQ, vueAide.</sub>

### P65. Réunir les petites copies d'une même opération

- [ ] À faire

**Constat.** Plusieurs petites opérations sont écrites plusieurs fois : retrait des accents (quatre versions, dont une contient des caractères invisibles fragiles au copier-coller), test « objet simple » (trois fois), conversion d'une couleur en trois nombres (quatre fois), calcul de l'échelle d'un axe de graphique (trois fois), test « valeur vide » (une quinzaine de fois), liste des classes présentes (quatre modules), deux palettes de couleurs presque identiques.

**Proposition.** Une fonction par besoin dans le module des utilitaires et une palette nommée pour les statistiques.

**Effort.** Moyen.

**Risque.** Les versions ne sont pas toujours strictement identiques : comparer leurs résultats avant de les remplacer.

<sub>Emplacement : 02 norm ; 05 sansAccents (utilisée aussi par 22 et 23) ; 01 categorieAuto ; 09 lettres ; 06 pdfListeGenerale, vueEleves ; 07 objetEffectifs, courbesEffectifs, courbeLineaire, dessinerCourbePDF, dessinerBarresPDF, vueOctobre, vuePluriannuel ; 08 objetConf, vueEditeur ; 28 objet.</sub>

### P66. Ranger les outils communs dans le module des utilitaires

- [ ] À faire

**Constat.** Des outils utilisés partout sont logés dans des modules de métier : la conversion des tables en lignes (module des tableaux, utilisée par dix-sept modules), les graphiques et les mois scolaires (statistiques, utilisés par sept autres), le téléchargement CSV et la mise en forme des dates (journal, utilisés par une douzaine de modules dont certains placés avant lui). Deux fonctions de date courte font presque le même travail. Un outil s'appelle « cle », nom aussi employé pour des variables locales dans une quinzaine de modules.

**Proposition.** Regrouper ces outils dans le module des utilitaires (ou un module « graphiques ») et leur donner des noms moins courts.

**Effort.** Moyen.

**Risque.** Faible tant que l'ordre d'assemblage est respecté ; l'assemblage signale les noms en double.

<sub>Emplacement : 06 aujourdhuiUTC, pl ; 07 compter, barres, anneau, MOIS_SCOLAIRES ; 08 enLignes, cle ; 09 dateSaisie ; 10 telechargerCSV, dateHeure, groupeChangement ; 11 cloner, courtClasse ; 12 correctionDe, lienSur ; 15 isoJ.</sub>

### P67. Module 09 fourre-tout : FREGATA, moteur de correction et formulaire de fiche

- [ ] À faire

**Constat.** Sous le titre « Synchronisation FREGATA », le module 09 porte aussi le moteur qui enregistre toutes les corrections du widget (utilisé par six autres modules) et le formulaire « Modifier les données » de la fiche élève. Ce formulaire garde une ligne vide, reste d'un champ retiré.

**Proposition.** Sortir le moteur de correction dans un module « corrections et suivi » placé avant les pages ; rapprocher le formulaire d'édition de la fiche ; ne laisser au module 09 que l'import, le rapprochement et la page FREGATA.

**Effort.** Moyen.

**Risque.** Déplacement de code au cœur des écritures : repasser tout le banc, y compris le test complet.

<sub>Emplacement : 09 assurerTablesSuivi, chargerSuivi, appliquerCorrections, recalculer, actionsModif, executer, lancer, champsEdition, formulaireEdition, brancherEdition ; 06 afficherFiche.</sub>

### P68. Fin du module 28 : usages dispersés

- [ ] À faire

**Constat.** La dernière partie du module formulaire mêle statistiques, intendance, courriers, infirmerie et fiche élève. Elle remplace au chargement cinq onglets de la fiche définis dans le module des élèves, ce qui dépend de l'ordre des fichiers. Deux listes y recopient à la main les champs déjà proposés ailleurs. Une information est écrite « pour compatibilité » mais n'est lue nulle part.

**Proposition.** Faire appeler ces compléments directement par les onglets de la fiche ; ranger chaque partie dans le module de son chapitre ; calculer les deux listes à partir des catalogues existants ; supprimer l'information inutilisée.

**Effort.** Moyen.

**Risque.** Les onglets de la fiche changent de source : vérifier chacun avec et sans formulaire relié.

<sub>Emplacement : 28 partie finale (infoPresente à statsFormHTML, groupePCS, payeurForm, ribForm, adresseResp, santeFormHTML), COUVERT_TAB, COUVERT_COURRIER, appliquerFormulaire (S.alias) ; 06 PANNEAUX ; 07, 13, 23.</sub>

### P69. Déclarer une page à un seul endroit

- [ ] À faire

**Constat.** Ajouter une page demande de la déclarer dans sept listes réparties sur cinq modules (affichage, espace, sous-titre, droits d'accès, chargement des données, tuile de l'accueil, plus l'aide et la visite guidée). Un oubli donne une page ouverte à tous (absente de la liste des droits) ou une erreur à l'affichage.

**Proposition.** Un registre unique des pages dont les autres listes sont déduites ; à défaut, un contrôle dans le banc qui vérifie que chaque page figure dans toutes les listes.

**Effort.** Grand (le contrôle dans le banc seul est petit).

**Risque.** Touche la navigation et les droits de toutes les pages : à faire en une fois, avec le test des profils.

<sub>Emplacement : 04 rendre, SERVICES_DEF, ESPACES_GENERAUX, SOUS_ESPACE ; 05 table T ; 17 DOMAINE_PAGE ; 20 PAGE_CHARGE ; 05 FAQ ; 27 VISITES.</sub>
