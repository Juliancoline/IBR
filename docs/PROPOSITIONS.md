# Interface Beau Regard : améliorations proposées

Version examinée : alpha 0.73 · 2 décembre 2026 · état mis à jour pour l'alpha 0.73.13 (8 décembre 2026)

## Comment lire ce document

Ce document rassemble des **propositions** issues d'une relecture du code du widget « Gestion des élèves ». C'est un menu dans lequel l'auteur choisit. Pour retenir une proposition, il suffit de cocher sa case « À faire » (remplacer `[ ]` par `[x]`).

**État au 8 décembre 2026 (alpha 0.73.13).** Les propositions P1 à P51 (première partie) sont réalisées : 45 en alpha 0.73.6, et 6 l'étaient déjà depuis l'alpha 0.73.2 (lot 3 : P3, P7, P10, P16, P42, et l'essentiel de P43). Leur case est cochée, et une ligne sous chaque titre dit ce qui a été fait et l'écart éventuel avec la proposition. Le 8 décembre 2026, le propriétaire a gardé la confirmation renforcée de la purge (P3), l'ancienne adresse du site des inscriptions (P1) et la règle des numéros d'avoir (P40) ; restent à vérifier hors du code l'affichage sur téléphone (P14) et l'information de l'intendance (P41). La police complète des PDF, second temps de P46, est réalisée en alpha 0.73.11 (P120). Les propositions P52 à P75 (deuxième partie : souplesse pour d'autres établissements) sont réalisées en alpha 0.73.8, P57 en partie seulement (le reste de son constat était dépassé). Chaque réglage ajouté part de la valeur qui était écrite dans le code : l'établissement pilote garde les mêmes calculs et les mêmes textes, et aucune table, colonne ni règle d'accès Grist n'est ajoutée. Plusieurs propositions sont réalisées avec un écart ou une limite, noté sous leur titre : P54, P58, P63, P64, P66, P68, P72. Trois points « à compléter » restent ouverts, faute d'information dans le dépôt : la façon dont la synchronisation donne le numéro de démarche (P55), les variantes de l'export FREGATA (P70), l'emplacement du cahier des charges et du document « Versions et tests » (P74) ; le webmail des autres établissements (P63) est réglé par la décision du 8 décembre 2026 (Mél reste proposé d'office, chacun saisit le sien). Les voies de recours du pilote restent à vérifier (P58) ; la limite d'options (P66 : plus de limite au départ depuis l'alpha 0.73.13) et le rangement des règles « qui est concerné » (P64 : gardé avec la vie scolaire) sont décidés. La liste des nouveaux réglages, avec l'endroit où ils se règlent et leur valeur de départ, est dans `docs/NOTE_VERSION_0.73.md` (section 0.73.8). Les propositions P76 à P94 (troisième partie : rapidité) sont traitées en alpha 0.73.9, sans changement de comportement : même affichage, mêmes textes, mêmes écritures dans Grist, mêmes droits, et aucune table, colonne ni règle d'accès Grist ajoutée. Quatorze sont réalisées (P76, P77, P78, P80, P81, P83 à P88, P90, P91, P93). Quatre le sont avec une réserve, notée sous leur titre : P79 (la lecture du profil au démarrage n'est pas modifiée), P89 (l'état d'avant d'une écriture n'est jamais pris dans la mémoire du widget : « ↶ Annuler » repose toujours sur ce que Grist vient de donner ; des quatre tables de suivi, seul le journal n'est plus relu après chaque enregistrement), P92 (pas d'indicateur « modifié »), P94 (pas de regroupement par image affichée, qui aurait laissé un instant des boutons actifs en consultation seule). P82 n'était pas réalisée (son constat était dépassé depuis l'alpha 0.73.2) ; sur décision du propriétaire, elle l'est en alpha 0.73.13 : l'ancien import FREGATA n'est plus copié dans la corbeille, et un import ne s'annule plus. Les quelques écarts visibles (recherches qui filtrent une fois la frappe posée, un seul « ↶ Annuler » pour les effectifs d'octobre, saisies d'une autre personne vues un peu plus tard dans trois listes) sont décrits dans `docs/NOTE_VERSION_0.73.md` (section 0.73.9). Un point est à relire par le propriétaire : la relecture des notes entre services ne fait plus recalculer les chiffres gardés (P87). Quatre constats faits pendant ce travail sont notés en septième partie (P138 à P141) ; ils sont corrigés en alpha 0.73.12. Les propositions P95 à P119 (quatrième partie : réorganisation du code) sont traitées pour l'alpha 0.73.10, elles aussi sans changement de comportement : mêmes écrans à la lettre, mêmes textes, mêmes écritures dans Grist dans le même ordre, mêmes fichiers exportés (noms et contenus), mêmes droits, même nombre de lectures ; une photographie complète du comportement, prise avant et après, ne montre aucun écart. Le code passe de 31 à 40 fichiers (modules « bis » et « ter » : graphiques, logos, aide, corrections et suivi, lettres, moteur de documents, réglages de l'administration, infirmerie, application du profil), avec un registre des pages, un registre des tables et un objet d'état déclaré en entier. Dix-sept sont réalisées entièrement ; P99 l'est au minimum qu'elle prévoyait ; P97, P101, P110 et P117 le sont en partie, et P98, P100 et P103 avec une réserve, chaque fois parce que la suite changerait le comportement. Les décisions laissées au propriétaire (`docs/NOTE_VERSION_0.73.md`, section 0.73.10) ont été prises le 8 décembre 2026 : sont réalisés en alpha 0.73.13 le repère « aujourd'hui » des effectifs (P100), la date de rentrée comme source de l'année des titres (P101, numéros d'avoir inchangés), le nom du CSV des tableaux de travail (P98), une seule règle de « ma ligne d'utilisateur » (P110), un seul tracé du mot « interface » (P103) et quatre points de P97 (ancien réglage `colonnes` de l'année, deux colonnes de `Candidatures`, renvoi du plan temporaire, secours des trimestres des week-ends) ; restent tels quels, par décision, les listes `COUVERT_TAB` et `COUVERT_COURRIER` (P117) et les délégués cochés d'office ; le réglage « recours » par défaut (P97) n'a pas été tranché. La cinquième partie (P120 à P129 : suites du lot 5) est traitée en alpha 0.73.11, selon les choix du propriétaire, sans aucune table, colonne ni règle d'accès Grist nouvelle, et sans aucun site nouveau contacté par le widget. P122 était déjà décidée (la police Marianne est gardée). Cinq propositions sont réalisées : P120 (police complète des PDF, chargée seulement quand un PDF en a besoin), P125 (politique de sécurité de la page limitée aux dossiers du widget), P126 (liste des webmails autorisés, vide au départ), P127 (lien du webmail court par défaut pour les signalements ; le publipostage ne change pas), P129 (téléphones français sans apostrophe dans les CSV). P123 l'est par sa piste (2) : une veille de la bibliothèque de Grist, dont la première empreinte reste à noter depuis un poste qui joint docs.getgrist.com. P124 et P128, déjà en partie sans objet depuis le retrait de l'installation de secours (alpha 0.73.6), sont seulement documentées. P121 n'est pas réalisée : cdn.sheetjs.com était injoignable depuis le poste de travail. Hors de ce que voit la photographie du comportement, les seuls écarts avec l'alpha 0.73.10 sont ceux de P126 et P127 sur la page Modifications ; un PDF sans lettre étrangère est identique à l'octet près. Ce qui reste à régler et à contrôler par l'établissement est dans `docs/NOTE_VERSION_0.73.md` (section 0.73.11). Les sixième et septième parties (remarques du propriétaire, défauts relevés pendant la rapidité) sont traitées en alpha 0.73.12, selon les choix du propriétaire, sans aucune table, colonne ni règle d'accès Grist nouvelle, et sans aucun site nouveau contacté par le widget : les deux nouveaux réglages (`accueil_profils` et `aide_questions`) sont des clés de `Parametres_generaux`, déjà réservées à l'administration par la règle existante de cette table. Cinq remarques sont réalisées : P130 et P134 ensemble (bas de l'accueil présenté comme le menu ; mode « Organiser l'accueil », avec un réglage par profil posé par l'administration et une préférence par personne par-dessus ; masquer n'est pas interdire), P132 (questions de l'aide modifiées, masquées ou ajoutées par l'administration ; une question modifiée ne suit plus les mises à jour, et l'aide le signale quand son texte d'origine change), P133 (étape « Installer OTP » des premiers pas et de l'aide ; la liste de mise en place de l'administration et l'onglet Synchronisation suivent en alpha 0.73.13) et P137 (totaux, sous-totaux et colonnes calculées dans les tableaux de travail, sans formule libre ; par défaut aucun total, et aucun export existant ne change). Trois sont reportées : P131, P135 (liste des points à établir avec le propriétaire) et P136 (étude et saisine du DPO d'abord). Les quatre défauts P138 à P141 sont corrigés ; P140 refuse l'annulation d'une création quand une autre personne a complété la ligne, et P141 borne l'attente d'un enregistrement à 20 secondes. Hors de ces propositions, la photographie du comportement ne montre aucun écart : mêmes exports, mêmes écritures dans Grist dans le même ordre ; cinq lectures de plus (P139, P140). Ce qui reste à régler, à décider et à contrôler est dans `docs/NOTE_VERSION_0.73.md` (section 0.73.12). Le 8 décembre 2026, le propriétaire a répondu aux questions restées ouvertes (26 réponses, `docs/DECISIONS.md`) ; celles qui changent le comportement sont réalisées en alpha 0.73.13, sans table ni colonne nouvelle, sans site nouveau, avec une seule règle d'accès de plus, à poser à la main par le propriétaire : la clé `webmail_hotes` de `Parametres_generaux` réservée au propriétaire du document (P126). Changent aussi : l'étape « Installer OTP » de la liste de mise en place et le rappel de l'onglet Synchronisation (P133), « Effacer mes filtres mémorisés » qui garde l'accueil organisé et efface vraiment les filtres (P134), plus de limite d'options au départ (P66), l'import FREGATA sans corbeille ni annulation (P82), et P97, P98, P100, P101, P103, P110 (voir plus haut). Ne changent rien au code : P1, P3, P40, P63, P64, P117, P127, P135 (liste à établir par le propriétaire). Restent à faire : P131 (listes d'envoi d'abord) et P136 (étude, puis saisine du DPO ; projets dans `docs/ETUDE_INE_INA.md` et `docs/DOSSIER_DPO.md`). Ce qu'il faut régler et contrôler est dans `docs/NOTE_VERSION_0.73.md` (section 0.73.13). La colonne « État » du tableau récapitulatif résume tout cela.

Les propositions sont rangées en quatre parties : ce qui change la vie des utilisateurs, ce qui rend le widget utilisable par d'autres établissements que Beauregard, ce qui le rend plus rapide, et ce qui rend le code plus facile à faire évoluer. Dans chaque partie, les plus rentables (beaucoup de bénéfice pour peu de travail) viennent en premier. Chaque proposition est numérotée (P1, P2…) pour qu'on puisse en parler, et donne :

- **Constat** : ce qui se passe aujourd'hui ;
- **Proposition** : ce qu'on pourrait faire ;
- **Effort** : petit (quelques lignes, une séance), moyen (plusieurs fonctions ou plusieurs modules), grand (changement d'organisation) ;
- **Risque** : ce qui pourrait casser, donc ce qu'il faudra tester ;
- l'endroit du code concerné, en petit à la fin, pour la personne qui fera le travail.

Les défauts de sécurité ne figurent pas ici : ils sont traités à part. Les relevés portent sur tous les chapitres du widget : accueil, aide, visite guidée, premiers pas, élèves, statistiques, tableaux de travail, FREGATA, journal des modifications, formulaire, administration, intendance (tarifs, pensions, avoirs), vie scolaire (autorisations, options, cahiers, plans, week-ends), infirmerie, candidatures et élections, notes entre services, PDF, secrétariat (conseil de discipline, modèles de documents, publipostage), dossier scolaire et examens. Quand plusieurs relevés décrivaient le même défaut, ils ont été réunis en une seule proposition.

Le document compte 141 propositions : 51 pour les utilisateurs, 24 pour la souplesse, 19 pour la rapidité, 25 pour la réorganisation du code, et 10 points restés ouverts après le lot de sécurité 5 (alpha 0.73.5), ajoutés en cinquième partie, 8 remarques du propriétaire (4 décembre 2026), en sixième partie, et 4 constats faits en réalisant les propositions de rapidité (alpha 0.73.9), en septième partie.

## Tableau récapitulatif

| N° | Titre | Type | Effort | État |
|---|---|---|---|---|
| P1 | Un seul nom pour le service des inscriptions | Utilisateurs | petit | Réalisée (0.73.6), ancienne adresse gardée (décidé) |
| P2 | Boutons d'enregistrement laissés actifs en consultation seule | Utilisateurs | petit | Réalisée (0.73.6) |
| P3 | Garde-fou avant la purge des « élèves partis » | Utilisateurs | petit | Réalisée (0.73.2), confirmation renforcée gardée (décidé) |
| P4 | Numéro d'un élève sans dossier réutilisé après un retrait | Utilisateurs | petit | Réalisée (0.73.6), une limite |
| P5 | La sauvegarde oublie les élèves ajoutés sans dossier | Utilisateurs | petit | Réalisée (0.73.6) |
| P6 | Pensions : un montant mal tapé est enregistré comme 0 € | Utilisateurs | petit | Réalisée (0.73.6) |
| P7 | Conseil de discipline : retirer un délégué décale les convocations | Utilisateurs | petit | Réalisée (0.73.2) |
| P8 | Effectifs d'octobre : la saisie au clavier se perd à chaque case | Utilisateurs | petit | Réalisée (0.73.6) |
| P9 | « Supprimer (élève non venu) » ne supprime rien | Utilisateurs | petit | Réalisée (0.73.6) |
| P10 | « Revenir au calcul automatique » efface tout en un clic | Utilisateurs | petit | Réalisée (0.73.2) |
| P11 | « Suppression définitive » d'un tableau pourtant récupérable | Utilisateurs | petit | Réalisée (0.73.6) |
| P12 | Nombre refusé dans un tableau : bord rouge sans explication | Utilisateurs | petit | Réalisée (0.73.6) |
| P13 | Consultation seule : éléments de navigation grisés à tort, bandeau qui disparaît | Utilisateurs | petit | Réalisée (0.73.6) |
| P14 | Alertes bloquantes en haut de l'accueil | Utilisateurs | petit | Réalisée (0.73.6), à voir sur téléphone |
| P15 | L'installation ne devrait pas remplir « ↶ Annuler » | Utilisateurs | petit | Réalisée (0.73.6) |
| P16 | Conseil de discipline : quitter une fiche sans enregistrer perd les changements | Utilisateurs | petit | Réalisée (0.73.2) |
| P17 | Convocations : « Lettre recommandée » pour tous, « Dossier suivi par » vide | Utilisateurs | petit | Réalisée (0.73.6) |
| P18 | Messages d'état et d'erreur : durée, fermeture, lecteurs d'écran | Utilisateurs | petit | Réalisée (0.73.6) |
| P19 | Premiers pas : reprendre là où on s'était arrêté | Utilisateurs | petit | Réalisée (0.73.6) |
| P20 | Rendre utile le bouton « Vérifier de nouveau » | Utilisateurs | petit | Réalisée (0.73.6) |
| P21 | Trois choses s'appellent « Premiers pas » | Utilisateurs | petit | Réalisée (0.73.6) |
| P22 | Signalement d'un changement : message d'échec après un succès partiel | Utilisateurs | petit | Réalisée (0.73.6) |
| P23 | Adresse modifiée dans la liste des utilisateurs non contrôlée | Utilisateurs | petit | Réalisée (0.73.6) |
| P24 | Réglages communs des courriers : nom et adresse de l'établissement figés | Utilisateurs | petit | Réalisée (0.73.6) |
| P25 | Corbeille annoncée « 30 jours » mais jamais vidée seule | Utilisateurs | petit | Réalisée (0.73.6), texte seul |
| P26 | Les trois exports d'un tableau ne donnent pas le même contenu | Utilisateurs | petit | Réalisée (0.73.6) |
| P27 | L'espace Élèves s'ouvre toujours sur les effectifs | Utilisateurs | petit | Réalisée (0.73.6) |
| P28 | Récapitulatif des autorisations : deux réponses n'apparaissent nulle part | Utilisateurs | petit | Réalisée (0.73.6) |
| P29 | Étude du soir : impossible d'ajouter ou de supprimer une salle | Utilisateurs | petit | Réalisée (0.73.6) |
| P30 | Retirer une colonne efface ses saisies sans prévenir ; ordre des colonnes figé | Utilisateurs | moyen | Réalisée (0.73.6) |
| P31 | Archivage du journal : tout ou rien, sans retour | Utilisateurs | petit | Réalisée (0.73.6) |
| P32 | Total d'octobre des années passées saisi dans un autre onglet | Utilisateurs | petit | Réalisée (0.73.6) |
| P33 | Liste par classe : sexe donné par la seule couleur, date toujours celle du jour | Utilisateurs | petit | Réalisée (0.73.6) |
| P34 | Libellés à préciser : statistiques, catalogue des PDF, infirmerie, notes | Utilisateurs | petit | Réalisée (0.73.6) |
| P35 | Éditeur de tableau : le curseur n'arrive pas dans la colonne ajoutée | Utilisateurs | petit | Réalisée (0.73.6) |
| P36 | Tableaux : le tri « Récents » ignore la saisie, rien ne se met à jour seul | Utilisateurs | petit | Réalisée (0.73.6) |
| P37 | Aménagements d'examen : dates de demande et de décision à taper à la main | Utilisateurs | petit | Réalisée (0.73.6) |
| P38 | Fiche santé : pas de suggestions pour les repères | Utilisateurs | petit | Réalisée (0.73.6) |
| P39 | Pensions : deux tuiles de filtre rangées sous « Période » | Utilisateurs | petit | Réalisée (0.73.6) |
| P40 | Deux avoirs peuvent recevoir le même numéro | Utilisateurs | moyen | Réalisée (0.73.6), règle gardée (décidé) |
| P41 | Pensions : le CSV, le PDF et l'écran ne donnent pas les mêmes montants | Utilisateurs | moyen | Réalisée (0.73.6), intendance à prévenir |
| P42 | Transfert des aménagements d'épreuve : un échec peut créer des doublons | Utilisateurs | moyen | Réalisée (0.73.2) |
| P43 | Récapitulatif des sorties et arrivées appliquées à l'import FREGATA | Utilisateurs | moyen | Réalisée (0.73.2 et 0.73.6) |
| P44 | Saisie des boursiers : une relecture complète par élève | Utilisateurs | moyen | Réalisée (0.73.6) |
| P45 | Logos et pied des courriers réglés à deux endroits | Utilisateurs | moyen | Réalisée (0.73.6) |
| P46 | PDF : lettres étrangères effacées des noms sans prévenir | Utilisateurs | moyen | Réalisée (0.73.6, police complète en 0.73.11 : P120) |
| P47 | « ← Retour » ne ramène pas à l'endroit quitté | Utilisateurs | moyen | Réalisée (0.73.6) |
| P48 | Dupliquer un tableau de travail | Utilisateurs | petit | Réalisée (0.73.6) |
| P49 | Publipostage : « + Nouveau courrier » laisse une ligne même si l'on abandonne | Utilisateurs | moyen | Réalisée (0.73.6) |
| P50 | Vue d'ensemble des statistiques : regrouper les graphiques | Utilisateurs | moyen | Réalisée (0.73.6) |
| P51 | Visite guidée : attente de 4 secondes sur chaque élément absent | Utilisateurs | moyen | Réalisée (0.73.6) |
| P52 | Chiffre « internes » de l'accueil calculé sur le nom exact du régime | Établissements | petit | Réalisée (0.73.8) |
| P53 | Tarifs : une classe dont le nom contient un point | Établissements | petit | Réalisée (0.73.8) |
| P54 | Colonne « Élève » des tables de suivi calculée avec les colonnes de Beauregard | Établissements | petit | Réalisée (0.73.8), limites |
| P55 | Retirer du code le numéro de démarche et la date de rentrée de Beauregard | Établissements | moyen | Réalisée (0.73.8), un point à compléter |
| P56 | Désigner les autorisations par une clé, pas par leur rang | Établissements | petit | Réalisée (0.73.8) |
| P57 | Champs manquants dans les tableaux de travail | Établissements | petit | Réalisée en partie (0.73.8), le reste sans objet |
| P58 | Voies de recours par défaut : celles de l'Occitanie | Établissements | petit | Réalisée (0.73.8), à vérifier au pilote |
| P59 | Signataire par défaut différent selon le courrier | Établissements | petit | Réalisée (0.73.8) |
| P60 | Pensions : seuil d'avoir et mentions « BTS » fixes | Établissements | petit | Réalisée (0.73.8) |
| P61 | Prélèvement : seulement « le 5 » ou « le 10 » | Établissements | petit | Réalisée (0.73.8) |
| P62 | Notification à la famille : mention d'effacement réécrite par remplacements de texte | Établissements | petit | Réalisée (0.73.8) |
| P63 | Messagerie et exemples d'adresses propres à l'établissement pilote | Établissements | moyen | Réalisée (0.73.8), Mél gardé d'office (décidé) |
| P64 | Autorisations, cahiers et champs : horaires et règles de Beauregard | Établissements | moyen | Réalisée (0.73.8), limites ; réglage laissé à la vie scolaire (décidé) |
| P65 | Codes de régime INT, DP, E, MAP figés dans la légende et les couleurs | Établissements | moyen | Réalisée (0.73.8) |
| P66 | Fiche, onglet Vie scolaire : langues, options et limite écrites en dur | Établissements | moyen | Réalisée (0.73.8 et 0.73.13), pas de limite au départ ; texte des options laissé tel quel (décidé) |
| P67 | Notes entre services : service déduit du nom du profil | Établissements | moyen | Réalisée (0.73.8) |
| P68 | Élections : sièges et descriptions des instances écrits dans le code | Établissements | moyen | Réalisée (0.73.8), rangement différent |
| P69 | Renommer une classe coupe la série des effectifs d'octobre | Établissements | moyen | Réalisée (0.73.8) |
| P70 | En-têtes de l'export FREGATA dispersés dans le code | Établissements | moyen | Réalisée (0.73.8), variantes à compléter |
| P71 | Effectif pluriannuel : cinq années imposées ; tranches d'âge fixes | Établissements | petit | Réalisée (0.73.8) |
| P72 | Pensions : trois trimestres aux dates de Beauregard | Établissements | moyen | Réalisée (0.73.8), publipostage à trois montants |
| P73 | Catalogue des modèles : documents de Beauregard toujours listés | Établissements | moyen | Réalisée (0.73.8) |
| P74 | Une aide propre à l'établissement | Établissements | moyen | Réalisée (0.73.8), un point à compléter |
| P75 | Week-ends : réservés aux internes post-bac, nuits du vendredi et du samedi | Établissements | grand | Réalisée (0.73.8) |
| P76 | Recherches qui redessinent toute la page à chaque frappe | Rapidité | petit | Réalisée (0.73.9) |
| P77 | Rapprochement FREGATA recalculé à chaque affichage | Rapidité | petit | Réalisée (0.73.9) |
| P78 | Données chargées pour rien à l'ouverture de certaines pages | Rapidité | petit | Réalisée (0.73.9) |
| P79 | Administration et « Mon accès » : tables lues une à une et relues | Rapidité | petit | Réalisée (0.73.9), lecture du profil inchangée |
| P80 | La liste des tableaux relit Grist à chaque frappe, tri ou dossier | Rapidité | petit | Réalisée (0.73.9) |
| P81 | Enregistrer les effectifs d'octobre réécrit aussi l'historique mensuel | Rapidité | petit | Réalisée (0.73.9), un seul « Annuler » |
| P82 | Ancien import FREGATA copié dans la corbeille, mais pas toujours | Rapidité | petit | Réalisée (0.73.13) : plus de corbeille ni d'annulation (décidé) |
| P83 | Cahiers, week-ends, infirmerie : mêmes calculs refaits pour chaque élève | Rapidité | petit | Réalisée (0.73.9) |
| P84 | Publipostage : mêmes calculs refaits à chaque champ et à chaque lien | Rapidité | petit | Réalisée (0.73.9) |
| P85 | Pensions : tous les calculs refaits à chaque frappe ou clic | Rapidité | moyen | Réalisée (0.73.9), page Avoirs inchangée |
| P86 | Saisie en série : toute la table relue après chaque case | Rapidité | moyen | Réalisée (0.73.9), lecture avant écriture gardée |
| P87 | Chiffres des tuiles recalculés à chaque affichage de l'accueil | Rapidité | moyen | Réalisée (0.73.9), un point à relire |
| P88 | Effectif à une date : corrections recherchées une à une | Rapidité | moyen | Réalisée (0.73.9) |
| P89 | Chaque enregistrement relit des tables entières | Rapidité | moyen | Réalisée (0.73.9), état d'avant toujours lu dans Grist, journal seul épargné |
| P90 | Dossier scolaire : état de chaque pièce calculé plusieurs fois | Rapidité | moyen | Réalisée (0.73.9) |
| P91 | Vue d'ensemble des statistiques : tout est recalculé pour ouvrir une liste | Rapidité | moyen | Réalisée (0.73.9) |
| P92 | Formulaire : correspondance recalculée plusieurs fois par affichage | Rapidité | moyen | Réalisée (0.73.9), sans indicateur « modifié » |
| P93 | Courriers : la taille du texte cherchée par essais coûteux | Rapidité | moyen | Réalisée (0.73.9) |
| P94 | Surveillance de la page relancée à chaque petite modification | Rapidité | moyen | Réalisée (0.73.9), sans regroupement par image |
| P95 | Numéro de version écrit à cinq endroits | Code | petit | Réalisée (0.73.10) |
| P96 | Petits restes à nettoyer dans le module 01 | Code | petit | Réalisée (0.73.10) |
| P97 | Code mort et petites incohérences dans l'administration, la vie scolaire et le secrétariat | Code | petit | Réalisée (0.73.10 et 0.73.13), réglage « recours » non tranché |
| P98 | Fabrication des fichiers CSV écrite deux fois | Code | petit | Réalisée (0.73.10 et 0.73.13) |
| P99 | Le PDF des statistiques repose sur un collecteur global | Code | petit | Réalisée au minimum (0.73.10) |
| P100 | L'effectif de fin de mois est calculé à deux endroits | Code | petit | Réalisée (0.73.10 et 0.73.13) |
| P101 | Année scolaire des titres recalculée à la main, à partir de deux sources | Code | petit | Réalisée (0.73.10 et 0.73.13), numéros d'avoir inchangés |
| P102 | Noms qui se recouvrent : P et col | Code | petit | Réalisée (0.73.10) |
| P103 | Sortir les dessins des logos du module d'état | Code | petit | Réalisée (0.73.10 et 0.73.13), un seul tracé |
| P104 | Lettres PDF : en-tête, pied et ajustement de taille recopiés | Code | petit | Réalisée (0.73.10) |
| P105 | Création des tables de suivi recopiée cinq fois | Code | petit | Réalisée (0.73.10) |
| P106 | Pensions : ordre des lots et petits doublons de noms | Code | petit | Réalisée (0.73.10) |
| P107 | Module 13 : nom trompeur et ancienne migration à isoler | Code | petit | Réalisée (0.73.10) |
| P108 | Déclarer toutes les informations d'état au même endroit | Code | moyen | Réalisée (0.73.10) |
| P109 | Séparer l'accueil et l'aide | Code | petit | Réalisée (0.73.10) |
| P110 | Réunir les petites copies d'une même opération | Code | moyen | Réalisée en partie (0.73.10), « ma ligne » réunie (0.73.13) |
| P111 | Lignes du journal écrites à la main une dizaine de fois | Code | moyen | Réalisée (0.73.10) |
| P112 | Ranger les outils communs dans le module des utilitaires | Code | moyen | Réalisée (0.73.10) |
| P113 | Un registre unique des tables du widget | Code | moyen | Réalisée (0.73.10) |
| P114 | Module 09 fourre-tout : FREGATA, moteur de correction et formulaire de fiche | Code | moyen | Réalisée (0.73.10) |
| P115 | Scinder le module 19 (maîtres au pair, candidatures, infirmerie) | Code | moyen | Réalisée (0.73.10) |
| P116 | Scinder le module 22 (modèles de documents) | Code | moyen | Réalisée (0.73.10) |
| P117 | Fin du module 28 : usages dispersés | Code | moyen | Réalisée en partie (0.73.10), deux listes gardées (décidé) |
| P118 | Module 20 fourre-tout ; page Administration répartie sur trois modules | Code | grand | Réalisée (0.73.10) |
| P119 | Déclarer une page à un seul endroit | Code | grand | Réalisée (0.73.10) |
| P120 | PDF : une police complète, hébergée dans lib/, pour les noms étrangers | Suites du lot 5 | moyen | Réalisée (0.73.11) |
| P121 | Excel : passer SheetJS à la version 0.20.3 | Suites du lot 5 | petit | Non réalisée (0.73.11) : cdn.sheetjs.com injoignable |
| P122 | Police Marianne : vérifier le droit de l'utiliser | Suites du lot 5 | petit | Décidé : police gardée (6 décembre 2026) |
| P123 | Bibliothèque de Grist chargée sans empreinte | Suites du lot 5 | moyen | Réalisée (0.73.11), piste 2 (veille) ; première empreinte à noter |
| P124 | Protéger aussi l'installation de secours, et interdire d'afficher le widget ailleurs | Suites du lot 5 | grand | Sans objet en partie (0.73.6) ; le reste documenté (0.73.11) |
| P125 | Content-Security-Policy : limiter « 'self' » aux dossiers du widget | Suites du lot 5 | petit | Réalisée (0.73.11) |
| P126 | Webmail : liste fermée des adresses autorisées | Suites du lot 5 | petit | Réalisée (0.73.11 et 0.73.13), règle et liste à poser par le propriétaire |
| P127 | Courriels : moins de données d'élèves dans l'adresse du webmail | Suites du lot 5 | moyen | Réalisée (0.73.11), signalements seulement ; message court gardé (décidé) |
| P128 | Inventaire des installations de secours et ménage dans lib/ | Suites du lot 5 | petit | Sans objet en partie (0.73.6) ; ménage documenté (0.73.11) |
| P129 | CSV : écrire les téléphones sans « + » pour éviter l'apostrophe | Suites du lot 5 | petit | Réalisée (0.73.11) |
| P130 | Accueil : accorder la partie du bas au reste du menu | Remarques du propriétaire | petit | Réalisée (0.73.12) |
| P131 | Publipostage et tableaux de travail : listes d'envoi préparées, ergonomie du publipostage | Remarques du propriétaire | grand | Décidé : listes d'envoi d'abord (à faire) |
| P132 | Aide : questions écrites ou modifiées par l'administrateur | Remarques du propriétaire | moyen | Réalisée (0.73.12) |
| P133 | Mise en place : une étape sur OTP, et OTP dans la documentation | Remarques du propriétaire | moyen | Réalisée (0.73.12 et 0.73.13) |
| P134 | Accueil : déplacer ou masquer des modules, par service | Remarques du propriétaire | grand | Réalisée (0.73.12 et 0.73.13), deux niveaux ; l'effacement des filtres garde l'accueil |
| P135 | Visites guidées : les retravailler et détailler certains points | Remarques du propriétaire | moyen | Reportée : liste à établir par le propriétaire (décidé) |
| P136 | FREGATA : se servir de l'INE et de l'INA pour rattacher les élèves, d'une année à l'autre | Remarques du propriétaire | grand | Décidé : étude, puis saisine du DPO ; rien de programmé |
| P137 | Tableaux de travail : un peu plus de tableur (totaux…) | Remarques du propriétaire | moyen | Réalisée (0.73.12) |
| P138 | Six recherches redessinent leur page sans vérifier qu'elle est encore affichée | Suites de la rapidité | petit | Réalisée (0.73.12) |
| P139 | Dossier scolaire : deux personnes peuvent encore créer la même ligne | Suites de la rapidité | petit | Réalisée (0.73.12) |
| P140 | « ↶ Annuler » une création supprime la ligne avec ce qu'une autre personne y a saisi | Suites de la rapidité | moyen | Réalisée (0.73.12), annulation refusée |
| P141 | Deux saisies coup sur coup pour le même élève s'écrasent ou se doublent | Suites de la rapidité | petit | Réalisée (0.73.12), attente bornée |
| P142 | Le CPE lit et modifie les fiches santé et le carnet de l'infirmerie | Constats du dossier DPO | moyen | À faire, après l'avis du DPO (question B5) |
| P143 | L'INE et l'INA n'ont pas de protection qui leur soit propre | Constats du dossier DPO | moyen | À faire, après l'avis du DPO (question B7) |
| P144 | Import FREGATA : écarter aussi les colonnes « RIB » et « Titulaire » | Constats du dossier DPO | petit | À faire |
| P145 | Tables d'une nouvelle démarche sans protection avant la saisie de leurs règles | Constats du dossier DPO | moyen | À faire |
| P146 | Note adressée à l'infirmerie, supprimée, lisible dans la corbeille | Constats du dossier DPO | petit | À vérifier par un essai |
| P147 | Confirmation avant de remplacer un import FREGATA | Suites des décisions du 8 décembre | petit | À décider |
| P148 | Bandeau d'alerte plus mesuré quand seule une règle de refus manque | Suites des décisions du 8 décembre | petit | À décider |
| P149 | Année des numéros d'avoir : une seule source | Suites des décisions du 8 décembre | petit | À décider |

---

## 1. Améliorations pour les utilisateurs

### P1. Un seul nom pour le service des inscriptions

- [x] À faire

**Réalisé en alpha 0.73.6.** Le nom affiché tient dans deux constantes du module 01 (`SERVICE_INSCRIPTION` : « Démarche Numérique » ; `SERVICE_COURT` : « DN ») et l'adresse du site dans `ADRESSE_SERVICE`. Tous les libellés les emploient ; les noms internes (`Corrections_DM`…) et les anciennes lignes du journal ne changent pas. Écart : l'adresse reste demarches-simplifiees.fr, la nouvelle n'ayant pas pu être vérifiée (une ligne à changer) ; pas de réglage dans Administration.

**Décidé le 8 décembre 2026 :** le lien d'un dossier garde l'ancienne adresse demarches-simplifiees.fr, tant qu'elle renvoie vers le nouveau site. Rien ne change dans le code ; le jour où elle ne renverra plus, seule `ADRESSE_SERVICE` (module 01) est à changer.

**Constat.** Le service en ligne des inscriptions a changé de nom : il s'appelle aujourd'hui Démarche Numérique. Le widget emploie tour à tour « Démarches Simplifiées » (pied de l'accueil, alerte de synchronisation, une dizaine de réponses de l'aide, badge « Sans dossier Démarches Simplifiées », mention « Donnée Démarches Simplifiées, non modifiable » dans les tableaux), « DS » (« seulement dans DS », « demande de bourse sur DS ») et « DM » (« Corriger DM avec FREGATA », « Enregistrer dans DM », « Corrigée dans DM »). Seul l'écran des premiers pas dit « Démarche Numérique ». Un nouvel utilisateur lit trois noms pour la même chose ; « DM » n'est expliqué nulle part. Enfin, l'onglet Synchronisation fabrique le lien vers un dossier avec l'adresse du site demarches-simplifiees.fr écrite dans le code.

**Proposition.** Ranger le nom affiché dans une constante unique (forme longue et forme courte), par exemple « Démarche Numérique » ou « dossier d'inscription », et l'utiliser dans tous les libellés ; ranger au même endroit l'adresse du site utilisée pour le lien vers un dossier ; plus tard, éventuellement, un réglage dans Administration › Année scolaire.

**Effort.** Petit (beaucoup de lignes, mais de simples remplacements de texte, répartis sur une quinzaine de modules).

**Risque.** Les origines déjà écrites dans le journal des modifications (par exemple « Annulation : retour à la valeur Démarches Simplifiées ») ne doivent pas être réécrites ; le code ne relit que leur préfixe « Annulation », qui ne change pas. Les tests du banc qui cherchent un libellé exact devront suivre.

<sub>Emplacement : modules 00, 01, 02, 05 (vueMenu, FAQ), 06 (afficherFiche, vueEffectifs), 08 (vueTableaux, vueTableau), 09 (vueFregata, carteAnomalies, calculerAnomalies), 10, 12, 13, 15, 17, 18, 19, 20 (alerteSynchro, ongletSynchro et son lien vers le dossier, libellés de la purge dans ongletDonnees) ; 29 (corpsEtapePP, étape bienvenue).</sub>

### P2. Boutons d'enregistrement laissés actifs en consultation seule

- [x] À faire

**Réalisé en alpha 0.73.6.** Les boutons de l'administration et les trois boutons des pensions ne s'affichent qu'avec le droit de modifier ; « Retirer cet élève ajouté » est retiré de la fiche en consultation ; « Classé sans suite » et « Appliquer ces n mouvement(s) » sont reconnus par leur attribut ; un bouton peut porter l'étiquette `data-ecriture` ; les tableaux ont deux messages distincts. Écart : le bouton de la page FREGATA s'appelait déjà « Appliquer ces n mouvement(s) », il n'a pas été renommé.

**Constat.** Quand un profil ne fait que consulter une page, le widget grise les boutons qui modifient des données. Il les reconnaît au premier mot de leur texte (« Enregistrer », « Ajouter », « Supprimer »…). Plusieurs boutons échappent à cette règle et restent cliquables : l'utilisateur croit pouvoir agir, et l'enregistrement est tenté quand même (selon les règles d'accès du document, il est refusé avec un message d'erreur) :
- page FREGATA : « Les appliquer maintenant » (sorties et arrivées en attente) ;
- administration : « J'ai terminé : masquer le rappel sur l'accueil », « Afficher de nouveau le rappel », « Installer les profils », « Compléter l'installation » ;
- fiche élève consultée sans droit de modification : trois boutons sont retirés, mais pas « Retirer cet élève ajouté » ;
- pensions : « Revenir au calcul automatique », le lien « Annuler l'intégration » (week-ends) et « Unifier les données » ;
- candidatures des maîtres au pair : « Classé sans suite » (la liste des exceptions cite un autre nom que celui que porte réellement le bouton).

Par ailleurs, dans un tableau de travail, le message « Ce tableau t'est partagé en lecture seule. » s'affiche aussi quand la cause est le niveau « Lecture » du profil, et non le partage du tableau.

**Proposition.** Renommer « Les appliquer maintenant » en « Appliquer les mouvements » ; n'afficher les boutons de l'administration que pour un profil qui peut modifier l'administration (comme « Enregistrer les classes ») ; ajouter « Retirer cet élève ajouté » à la liste des boutons retirés de la fiche ; corriger le nom cité pour « Classé sans suite » ; masquer les trois boutons des pensions pour un profil qui ne peut pas modifier l'intendance, comme le fait déjà l'onglet Avoirs. À terme, marquer chaque bouton qui écrit par une étiquette explicite, plutôt que de le reconnaître au premier mot de son texte. Dans les tableaux, deux messages distincts : « Ton profil consulte les tableaux sans les modifier » et « Ce tableau t'est partagé en lecture seule ».

**Effort.** Petit.

**Risque.** Faible. Vérifier avec le banc des profils (test des profils sous permissions avancées) que le propriétaire et l'administrateur gardent ces boutons.

<sub>Emplacement : 09 vueFregata (#f-mouvements) ; 20 ongletDemarrage, verrouillerLecture, BOUTON_ECRITURE ; 17 vueAdmin (#adm-installer) ; 04 appliquerProfil ; 06 afficherFiche (#fi-retirer-hors) ; 08 vueTableau ; 12 detailPension (#dp-reinit, data-we-annuler), vuePension (#p-unifier) ; 19 vueMap (data-map-sans-suite, cité data-map-classer dans verrouillerLecture).</sub>

### P3. Garde-fou avant la purge des « élèves partis »

- [x] À faire

**Déjà réalisé en alpha 0.73.2 (lot 3).** Purge refusée si aucun dossier n'est reçu, élèves sans dossier exclus, sauvegarde téléchargée avant la purge. Écart : au-delà du seuil (10 lignes ou 30 % d'une table), la purge reste possible avec une confirmation renforcée (taper le nombre de lignes) au lieu de ne plus être proposée. Le seuil reste à choisir avec l'auteur.

**Décidé le 8 décembre 2026 :** pas de blocage au-delà d'un seuil : la confirmation renforcée est gardée (taper le nombre de lignes, au-delà de 30 % d'une table et de 10 lignes : `SEUIL_PURGE_PARTIS`, `PLANCHER_PURGE_PARTIS`). Rien ne change dans le code ; le seuil n'est plus à choisir.

**Constat.** Dans Administration › Données et RGPD, le widget propose de purger les données des élèves « qui ne sont plus dans la démarche ». Il les repère en comparant chaque table aux seuls dossiers que Grist lui a transmis. Si le widget ne reçoit aucun dossier (mauvaise table source, synchronisation interrompue), **tous** les élèves paraissent partis. Les élèves ajoutés sans dossier (depuis FREGATA) sont aussi comptés comme partis. Cette purge ne passe pas par la corbeille : elle ne se rattrape pas.

**Proposition.** Ne pas proposer la purge « partis » si aucun dossier n'est reçu, ni si la part de dossiers « partis » dépasse un seuil (par exemple la moitié) ; exclure les élèves ajoutés sans dossier ; proposer de télécharger une sauvegarde juste avant la confirmation.

**Effort.** Petit.

**Risque.** Faible : la purge est seulement proposée moins souvent. Choisir le seuil avec l'auteur.

<sub>Emplacement : 20 ongletDonnees (calcul de S._purges, TABLES_PAR_DOSSIER), brancherDonnees.</sub>

### P4. Numéro d'un élève sans dossier réutilisé après un retrait

- [x] À faire

**Réalisé en alpha 0.73.6.** `prochainNumeroHors` (module 09) calcule le numéro d'après les élèves présents, les corrections et le journal des modifications. Limite restante, notée dans la documentation du code plutôt que corrigée par un compteur : un profil personnalisé qui modifie « Élèves » et « FREGATA » sans lire le journal peut encore redonner le numéro d'un élève retiré. Les profils de départ ne sont pas concernés.

**Constat.** Un élève intégré depuis FREGATA sans dossier d'inscription reçoit un numéro négatif (−1, −2…), calculé d'après les seuls élèves de ce type encore présents. Si l'on retire le dernier élève intégré, le suivant reçoit le même numéro : les lignes du journal de l'élève retiré se rattachent alors au nouvel élève (changements importants de l'accueil, statistiques, bouton « Annuler » de « Modifications »).

**Proposition.** Calculer le numéro suivant d'après tous les numéros négatifs déjà connus, y compris ceux présents dans le journal des modifications.

**Effort.** Petit.

**Risque.** Très faible : seuls les nouveaux numéros changent.

<sub>Emplacement : 09 integrerEleve, retirerHors ; lus par evenementsImportants et vueModifs.</sub>

### P5. La sauvegarde oublie les élèves ajoutés sans dossier

- [x] À faire

**Réalisé en alpha 0.73.6.** La table des élèves sans dossier figure dans « Mon accès ». Elle était déjà dans la liste des tables sauvegardées en alpha 0.73.5.

**Constat.** La sauvegarde complète (Administration › Données et RGPD) copie les tables du widget d'après une liste. La table des élèves intégrés depuis FREGATA sans dossier d'inscription n'y figure pas : après une restauration, ces élèves auraient disparu, et les lignes du journal qui les concernent ne se rattacheraient plus à personne. Cette table manque aussi à la page « Mon accès », qui montre ce que le profil peut lire.

**Proposition.** Ajouter cette table à la liste des tables sauvegardées et à celle de « Mon accès ». Pour éviter que l'oubli se reproduise avec une future table, voir P113.

**Effort.** Petit.

**Risque.** Faible. Vérifier qu'une restauration à partir d'une sauvegarde plus ancienne, qui ne contient pas cette table, la laisse telle quelle.

<sub>Emplacement : 20 TABLES_WIDGET ; 17 vueAcces (liste aTester) ; table Eleves_hors_demarche (T_HORS).</sub>

### P6. Pensions : un montant mal tapé est enregistré comme 0 €

- [x] À faire

**Réalisé en alpha 0.73.6.** `montantSaisi` distingue la case vide de la saisie illisible, dans les pensions, la fenêtre « Détail » et les tarifs : rien n'est enregistré, la case passe en rouge avec « Écris un montant (la virgule est acceptée) ».

**Constat.** Dans Pensions, une bourse annuelle saisie avec une faute de frappe (« 1 2OO », « abc ») est enregistrée comme une bourse de 0,00 €, sans aucun message : le contrôle prévu ne se déclenche jamais, car la lecture des montants transforme tout texte illisible en 0. Il en va de même dans la fenêtre « Détail » d'un élève (la valeur devient un 0 imposé, affiché en orange) et dans les montants de la page Tarifs.

**Proposition.** Distinguer « case vide » et « saisie illisible ». Pour une saisie illisible : ne rien enregistrer, entourer la case en rouge et afficher « Écris un montant (la virgule est acceptée) ».

**Effort.** Petit.

**Risque.** Faible. Vérifier que les montants écrits avec une espace, le signe « € » ou une virgule restent acceptés.

<sub>Emplacement : 12 vuePension (écouteur data-bourse-an), brancherDetail (#dp-enregistrer) ; 11 vueTarifs (écouteur data-k), nombre.</sub>

### P7. Conseil de discipline : retirer un délégué décale les convocations

- [x] À faire

**Déjà réalisé en alpha 0.73.2 (lot 3).** Chaque délégué est repéré par son numéro de dossier ; les anciens repères sont convertis à l'ouverture. Une vérification a été ajoutée au banc en alpha 0.73.6.

**Constat.** Dans la fiche d'un conseil, chaque délégué de classe est repéré par son rang dans la liste (premier, deuxième…). Quand on retire un délégué, les suivants remontent d'un rang : la case « convoqué » et l'adresse saisies pour l'un passent au délégué suivant, sans que rien ne le montre.

**Proposition.** Repérer chaque délégué par son numéro de dossier plutôt que par son rang ; à l'ouverture d'un conseil déjà enregistré, convertir une fois les anciens repères.

**Effort.** Petit.

**Risque.** Faible ; tester l'ouverture d'un conseil enregistré avant la correction.

<sub>Emplacement : 18 destinataires (clé del + rang), vueConseil (data-del-suppr).</sub>

### P8. Effectifs d'octobre : la saisie au clavier se perd à chaque case

- [x] À faire

**Réalisé en alpha 0.73.6.** La saisie met à jour sur place le brouillon, les écarts, les totaux et le graphique : la touche Tab garde le curseur.

**Constat.** Dans l'onglet « Effectifs d'octobre », chaque case modifiée redessine toute la page. En passant à la case suivante avec la touche Tab, la case qui vient de recevoir le curseur est détruite : il faut recliquer dans chaque case. L'onglet « Effectif pluriannuel », lui, met à jour sur place et garde le curseur.

**Proposition.** Reprendre le fonctionnement de l'onglet pluriannuel : mettre à jour le brouillon, les écarts, les totaux et le graphique sans redessiner le tableau ; ne redessiner que pour ajouter ou retirer une année ou une classe.

**Effort.** Petit.

**Risque.** Les totaux et le graphique doivent rester justes après chaque saisie ; vérifier aussi l'indication « modifications non enregistrées ».

<sub>Emplacement : 07 vueOctobre (cases data-oct) ; modèle : fonction maj de vuePluriannuel.</sub>

### P9. « Supprimer (élève non venu) » ne supprime rien

- [x] À faire

**Réalisé en alpha 0.73.6.** Le bouton s'appelait déjà « Marquer non venu » depuis l'alpha 0.73.2. S'ajoutent la confirmation « Confirmer : non venu » dans la page FREGATA et l'origine « Élève marqué non venu » au journal.

**Constat.** Le bouton rouge « Supprimer (élève non venu) », sur la fiche et dans la page FREGATA, ne fait que passer le statut à « Non venu » : le dossier est archivé et peut être réintégré. Le mot « Supprimer », et l'origine « Suppression : élève non venu » écrite au journal, font croire à un effacement. Dans la page FREGATA, le changement est fait dès le premier clic, sans confirmation.

**Proposition.** Renommer en « Marquer non venu » (confirmation : « Confirmer : non venu »), sur le modèle de « Marquer démissionnaire », et écrire au journal « Élève marqué non venu ». Ajouter la même confirmation dans la page FREGATA.

**Effort.** Petit.

**Risque.** Faible : « Marquer » fait déjà partie des mots reconnus pour griser les boutons en consultation seule. L'aide (« ou "Supprimer (élève non venu)" ») et les tests qui cherchent ce libellé sont à mettre à jour.

<sub>Emplacement : 06 afficherFiche (#fi-supprimer) ; 09 calculerAnomalies (anomalie absentF, special.label) ; 05 FAQ ; 20 BOUTON_ECRITURE.</sub>

### P10. « Revenir au calcul automatique » efface tout en un clic

- [x] À faire

**Déjà réalisé en alpha 0.73.2 (lot 3).** Second clic « Confirmer : revenir au calcul automatique ». Une vérification a été ajoutée au banc en alpha 0.73.6.

**Constat.** Dans la fenêtre « Détail » d'une pension, ce bouton efface d'un seul clic toutes les saisies manuelles de l'élève, pour tous les trimestres (sauf les week-ends et la bourse annuelle). Les autres actions lourdes de la page (verrouiller, déverrouiller, supprimer un avoir) demandent un second clic de confirmation.

**Proposition.** Même confirmation en deux temps (« Confirmer : revenir au calcul automatique »), ou remise à zéro limitée au trimestre choisi.

**Effort.** Petit.

**Risque.** Aucun sur les données.

<sub>Emplacement : 12 detailPension (#dp-reinit), brancherDetail.</sub>

### P11. « Suppression définitive » d'un tableau pourtant récupérable

- [x] À faire

**Réalisé en alpha 0.73.6.** Le bouton dit « Confirmer la suppression (récupérable dans la corbeille) » et un message rappelle « ↶ Annuler » après la suppression.

**Constat.** Pour supprimer un tableau de travail, le bouton affiche « Confirmer la suppression définitive ». En réalité le tableau est copié dans la corbeille et la suppression peut être annulée par « ↶ Annuler ». Le libellé contredit l'aide du widget et fait peur pour rien.

**Proposition.** Écrire « Confirmer la suppression (récupérable dans la corbeille) », puis afficher un message qui rappelle « ↶ Annuler ».

**Effort.** Petit.

**Risque.** Aucun sur les données.

<sub>Emplacement : 08 vueEditeur (#ed-supprimer) ; 20 executerSuivi.</sub>

### P12. Nombre refusé dans un tableau : bord rouge sans explication

- [x] À faire

**Réalisé en alpha 0.73.6.** Message « Colonne X : écris un nombre (la virgule est acceptée) », effacé à la saisie valide suivante.

**Constat.** Dans une colonne « Nombre » d'un tableau de travail, une saisie qui n'est pas un nombre n'est pas enregistrée ; seul le bord de la case devient rouge. Aucun message : l'agent peut croire sa saisie gardée.

**Proposition.** Afficher « Colonne X : écris un nombre (la virgule est acceptée) » et l'effacer à la saisie valide suivante.

**Effort.** Petit.

**Risque.** Aucun.

<sub>Emplacement : 08 vueTableau (fonction sauver).</sub>

### P13. Consultation seule : éléments de navigation grisés à tort, bandeau qui disparaît

- [x] À faire

**Réalisé en alpha 0.73.6.** Les filtres du publipostage et les tuiles des plans ne sont plus grisés ; un plan sans titre s'appelle « Plan sans titre » ; le bandeau reste affiché. Écart : le profil n'est pas appliqué une seconde fois aux pages des week-ends et des plans ; c'est l'observateur du module 30 qui remet le bandeau et le verrouillage quand elles se redessinent.

**Constat.** Le dispositif qui grise les boutons d'écriture pour un profil en consultation seule (voir P2) grise aussi des éléments qui ne modifient rien :
- un plan de classe créé sans titre s'appelle « Nouveau plan » ; sa tuile commence par « Nouveau », elle est donc grisée et le plan ne s'ouvre plus ;
- dans le publipostage, les filtres (statut, classe, régime), « tout cocher » et les cases des élèves sont grisés : on ne peut faire le PDF que de toute la sélection.

Par ailleurs, les pages des week-ends, d'un plan de classe et d'un plan temporaire perdent le bandeau « Consultation seule » quand elles se redessinent d'elles-mêmes.

**Proposition.** Ajouter ces filtres et ces tuiles à la liste des éléments jamais grisés ; donner aux plans sans titre le nom « Plan sans titre » (déjà employé ailleurs) ; appliquer le profil à ces trois pages comme aux autres, pour que le bandeau reste.

**Effort.** Petit.

**Risque.** Faible. Repasser le test des profils.

<sub>Emplacement : 20 verrouillerLecture, FILTRES_LECTURE ; 15 vuePlans (#np-creer, tuiles data-plan et data-plan-temp) ; 23 vuePublipostage (#pp-statut, #pp-classe, #pp-regime, #pp-tout, data-pp-el) ; 19 lignes avecProfil (vueWeekends, vuePlan, vuePlanTemp absentes) ; 30 MutationObserver.</sub>

### P14. Alertes bloquantes en haut de l'accueil

- [x] À faire

**Réalisé en alpha 0.73.6.** Les alertes bloquantes sont affichées juste sous l'en-tête de l'accueil, les rappels restent en bas. Reste à faire : contrôler l'affichage sur un téléphone (le banc n'a pas de rendu visuel).

**Constat.** Les encadrés « Ton compte n'est pas déclaré », « Aucun élève n'est lisible avec ton profil », « La dernière synchronisation a échoué » et « ton profil ne peut pas lire la table Corrections_DM » sont placés après la recherche, la carte des notes et les dernières modifications : sur un petit écran, il faut descendre pour les voir.

**Proposition.** Afficher juste sous l'en-tête les alertes qui empêchent de travailler (compte, lecture, synchronisation en échec) et laisser en bas les simples rappels (premiers pas, classes nouvelles).

**Effort.** Petit.

**Risque.** Faible ; contrôler l'affichage sur téléphone.

<sub>Emplacement : 05 vueMenu (variable alertes, bloc corps-accueil).</sub>

### P15. L'installation ne devrait pas remplir « ↶ Annuler »

- [x] À faire

**Réalisé en alpha 0.73.6.** `preparerDocument` retire de « ↶ Annuler » ce que l'installation vient d'ajouter.

**Constat.** À l'installation, le widget ajoute des lignes (profils de départ, réglages, ligne de l'administrateur). Ces ajouts passent par le circuit ordinaire des modifications : juste après l'installation, « ↶ Annuler » propose « ajout (utilisateur) » et retirerait l'administrateur qui vient d'être inscrit.

**Proposition.** Faire ces ajouts sans les inscrire dans « ↶ Annuler » ni dans la corbeille (le code prévoit déjà cette option), ou vider la liste des annulations à la fin de l'installation.

**Effort.** Petit.

**Risque.** Faible. Vérifier avec le banc que l'installation sur un document vide se passe comme avant.

<sub>Emplacement : 17 preparerDocument et bouton #adm-installer ; 29 appel à preparerDocument ; option { sansAnnulation, sansCorbeille } de appliquerActions (02).</sub>

### P16. Conseil de discipline : quitter une fiche sans enregistrer perd les changements

- [x] À faire

**Déjà réalisé en alpha 0.73.2 (lot 3).** Indication « Modifications non enregistrées » et second clic sur le retour. Une vérification a été ajoutée au banc en alpha 0.73.6.

**Constat.** Dans la fiche d'un conseil, le bouton « ← Conseils de discipline » ferme la fiche sans vérifier s'il reste des changements non enregistrés : ils sont perdus sans avertissement. Les pages des modèles et du publipostage, elles, demandent un second clic dans ce cas.

**Proposition.** Afficher « Modifications non enregistrées » près de « Enregistrer » dès qu'un champ change, et demander un second clic sur le retour, comme dans les modèles et le publipostage.

**Effort.** Petit.

**Risque.** Faible ; remettre l'indication à zéro après chaque enregistrement.

<sub>Emplacement : 18 vueConseil (#dc-retour, écouteurs data-dc, data-dec, data-pp) ; modèles : 22 ouvrirDoc, 23 ouvrir.</sub>

### P17. Convocations : « Lettre recommandée » pour tous, « Dossier suivi par » vide

- [x] À faire

**Réalisé en alpha 0.73.6.** La mention recommandée n'est écrite que pour l'élève et sa famille ; « Dossier suivi par » reprend le réglage existant. Pas de choix « Remise » par convocation.

**Constat.** Toutes les convocations au conseil de discipline portent « Lettre recommandée avec A/R », y compris celles des membres, du professeur principal et des délégués, qui sont en général remises en main propre. La ligne « Dossier suivi par : » reste vide, alors que ce réglage existe et remplit déjà les notifications de décision.

**Proposition.** N'écrire la mention recommandée que pour l'élève et sa famille, ou proposer un choix « Remise » pour les convocations comme pour la décision ; remplir « Dossier suivi par » avec le réglage existant.

**Effort.** Petit.

**Risque.** Aucun sur les données ; relire une convocation de chaque sorte.

<sub>Emplacement : 18 lettreDiscipline (tableau refs), paramètre suiviPar.</sub>

### P18. Messages d'état et d'erreur : durée, fermeture, lecteurs d'écran

- [x] À faire

**Réalisé en alpha 0.73.6.** Le message d'état s'efface seul (8 à 30 secondes selon sa longueur ; jamais un message en cours qui finit par « … ») ; le bandeau d'erreur a un ✕ ; les deux zones sont déclarées aux lecteurs d'écran.

**Constat.** Le message d'état de la barre reste affiché jusqu'au message suivant (« Établissement enregistré » peut rester des heures). Le bandeau d'erreur ne disparaît qu'en changeant de page : après un sous-onglet ou un filtre, une erreur périmée reste à l'écran. Aucun des deux n'est annoncé par un lecteur d'écran.

**Proposition.** Effacer le message d'état après quelques secondes (ou l'horodater) ; ajouter un ✕ au bandeau d'erreur ; déclarer ces deux zones pour les lecteurs d'écran (aria-live="polite" pour l'état, role="alert" pour l'erreur).

**Effort.** Petit.

**Risque.** Un message utile pourrait disparaître trop vite : garder une durée confortable, plus longue pour les messages longs.

<sub>Emplacement : 02 etat, erreur ; src/widget.html : #erreur, #etat.</sub>

### P19. Premiers pas : reprendre là où on s'était arrêté

- [x] À faire

**Réalisé en alpha 0.73.6.** « Bienvenue » est sautée dès qu'une étape réelle est faite ; l'écran s'ouvre sur la première étape non faite.

**Constat.** Pendant la mise en place, à chaque rechargement du widget, l'écran des premiers pas revient à l'étape « Bienvenue », même quand les dossiers sont reçus et les tables créées. L'administrateur doit recliquer « Commencer → » à chaque fois.

**Proposition.** Sauter « Bienvenue » dès qu'une étape réelle est faite (dossiers reçus, tables créées ou établissement saisi) et ouvrir directement la première étape non faite.

**Effort.** Petit.

**Risque.** Très faible.

<sub>Emplacement : 29 vuePremiersPas (calcul de cle), etatPremiersPas (ok.bienvenue, S.ppCommence).</sub>

### P20. Rendre utile le bouton « Vérifier de nouveau »

- [x] À faire

**Réalisé en alpha 0.73.6.** La réponse devient la nouvelle liste de dossiers (`recevoirDossiers`, même conversion qu'au chargement) et le message annonce « N dossiers reçus » ou « Toujours aucun dossier reçu ».

**Constat.** À l'étape « Les dossiers de la démarche », le bouton « Vérifier de nouveau » redemande les dossiers à Grist, mais n'utilise pas la réponse : l'écran est redessiné avec ce que le widget avait déjà. Si rien n'est arrivé entre-temps, le clic ne change rien et rien ne le dit.

**Proposition.** Ranger la réponse comme nouvelle liste de dossiers, recalculer, puis redessiner, et afficher « Toujours aucun dossier reçu » ou « N dossiers reçus ».

**Effort.** Petit.

**Risque.** Faible ; la conversion de la réponse doit être la même que celle du chargement habituel.

<sub>Emplacement : 29 brancherPremiersPas (#pp-verifier).</sub>

### P21. Trois choses s'appellent « Premiers pas »

- [x] À faire

**Réalisé en alpha 0.73.6.** La visite s'appelle « Découverte de l'interface », l'onglet de l'administration « Liste de mise en place » (dix étapes), le rappel de l'accueil « Mise en place ». Les deux écrans partagent le formulaire de l'établissement ; les réglages des services sont de simples liens sous la liste.

**Constat.** La visite guidée de l'interface s'intitule « Premiers pas », comme l'écran de mise en place et comme l'onglet de l'administration. Dans l'aide, la carte « Premiers pas » lance la visite, pas la mise en place. L'onglet de l'administration (onze étapes à cocher) et l'écran de mise en place (sept étapes) enregistrent tous deux l'établissement et l'année, chacun avec son propre formulaire ; l'onglet présente « Régler les services utilisés » comme une étape facultative qui n'est jamais cochée.

**Proposition.** Renommer la visite « Découverte de l'interface » et garder « Premiers pas » pour la mise en place ; renommer l'onglet de l'administration (par exemple « Liste de mise en place ») ; faire partager aux deux écrans le même formulaire de l'établissement ; ne plus présenter « Régler les services utilisés » comme une étape à cocher.

**Effort.** Petit pour les renommages ; moyen si les deux écrans partagent le formulaire de l'établissement.

**Risque.** Les préférences de visite déjà enregistrées sont rangées par identifiant (« accueil ») et non par titre : changer le titre seul ne les touche pas.

<sub>Emplacement : 27 VISITES (première entrée, titre) ; 20 etapesDemarrage, ongletDemarrage, enregistrerEtab ; 17 libellés des onglets de vueAdmin ; 29 vuePremiersPas.</sub>

### P22. Signalement d'un changement : message d'échec après un succès partiel

- [x] À faire

**Réalisé en alpha 0.73.6.** Deux écritures séparées : la fenêtre se ferme et annonce « N lignes signalées » ; si la mémorisation échoue, le message ajoute « destinataires non mémorisés ».

**Constat.** Dans « Modifications », « Marquer comme signalé » marque d'abord les lignes du journal, puis mémorise les réglages de messagerie. Si ce second enregistrement est refusé, l'écran affiche « Signalement impossible » et la fenêtre reste ouverte, alors que les lignes sont déjà marquées.

**Proposition.** Séparer les deux écritures : après le marquage, fermer la fenêtre et annoncer « N lignes signalées » ; si la mémorisation échoue, afficher un avertissement distinct (« destinataires non mémorisés »).

**Effort.** Petit.

**Risque.** Faible.

<sub>Emplacement : 10 vueModifs, fonction locale marquer.</sub>

### P23. Adresse modifiée dans la liste des utilisateurs non contrôlée

- [x] À faire

**Réalisé en alpha 0.73.6.** `refusAdresseUtilisateur` applique à une adresse modifiée les contrôles de l'ajout (forme, doublon sans tenir compte des majuscules).

**Constat.** Dans Administration, « Ajouter » et « Ajouter la liste » vérifient la forme de l'adresse électronique et refusent les doublons. Modifier une adresse directement dans le tableau des utilisateurs l'enregistre sans aucun de ces contrôles : une faute de frappe ou un doublon passe.

**Proposition.** Appliquer les mêmes contrôles (forme de l'adresse, doublon sans tenir compte des majuscules) avant d'enregistrer une adresse modifiée.

**Effort.** Petit.

**Risque.** Faible.

<sub>Emplacement : 17 vueAdmin, gestionnaires [data-usr], #nv-ajouter, #nv-lot-ajouter.</sub>

### P24. Réglages communs des courriers : nom et adresse de l'établissement figés

- [x] À faire

**Réalisé en alpha 0.73.6.** Les trois champs ne sont enregistrés que s'ils diffèrent de la fiche établissement ; la mention « repris de la fiche établissement » s'affiche sous chacun, et « Reprendre la fiche » retire une copie déjà enregistrée.

**Constat.** Dans Modèles de documents › Réglages communs, le nom, la ville et l'adresse de l'établissement sont d'abord repris de la fiche établissement. Mais le premier enregistrement de ces réglages les copie, même si on ne les a pas touchés : ensuite, une correction de la fiche établissement n'arrive plus sur les courriers.

**Proposition.** N'enregistrer ces trois champs que s'ils diffèrent de la fiche établissement, et écrire sous chacun « repris de la fiche établissement » tant qu'il n'est pas modifié.

**Effort.** Petit.

**Risque.** Faible. Les réglages déjà enregistrés gardent leur copie : proposer de la vider si elle est identique à la fiche.

<sub>Emplacement : 22 brancherCommun (lecture du formulaire), communDefaut ; ETAB.</sub>

### P25. Corbeille annoncée « 30 jours » mais jamais vidée seule

- [x] À faire

**Réalisé en alpha 0.73.6.** Voie sans risque : le texte est corrigé (corbeille, aide, visite, dossier scolaire) : « jusqu'à la purge par l'administration, proposée après 30 jours ». Aucune purge automatique.

**Constat.** La page Corbeille annonce que les suppressions sont « gardées ici 30 jours ». Aucune purge automatique n'existe : seul le bouton « Purger » de Données et RGPD retire les éléments anciens.

**Proposition.** Soit purger au démarrage, pour un profil qui peut modifier l'administration, les éléments de plus de 30 jours ; soit corriger le texte (« jusqu'à la purge par l'administration, proposée après 30 jours »).

**Effort.** Petit.

**Risque.** Une purge automatique supprime sans action humaine : la correction du texte est la voie sans risque.

<sub>Emplacement : 20 vueCorbeille, JOURS_CORBEILLE, DUREES.</sub>

### P26. Les trois exports d'un tableau ne donnent pas le même contenu

- [x] À faire

**Réalisé en alpha 0.73.6.** Les trois exports passent par `preparerExportTableau` : la classe de l'onglet affiché, sinon toutes ; une case cochée vaut « X » ; l'infobulle de chaque bouton dit ce qui sort. Le filtre des lignes n'est toujours suivi par aucun export (l'infobulle le dit).

**Constat.** Le PDF d'un tableau de travail suit l'onglet de classe affiché ; Excel et CSV sortent toujours toutes les classes. Une case cochée vaut « X » en PDF et Excel, « Oui » en CSV. Aucun export ne suit le filtre des lignes.

**Proposition.** Faire passer les trois exports par la même préparation des lignes, avec la même règle (la classe affichée si un onglet est choisi, sinon tout), et dire dans l'infobulle de chaque bouton ce qui sera exporté.

**Effort.** Petit.

**Risque.** Des utilisateurs habitués à obtenir toutes les classes en Excel verront un fichier plus court : l'infobulle doit le dire.

<sub>Emplacement : 08 exporterCSV, excelTableau, pdfTableau, valeurTravail, feuillesTableau.</sub>

### P27. L'espace Élèves s'ouvre toujours sur les effectifs

- [x] À faire

**Réalisé en alpha 0.73.6.** Le dernier mode choisi (effectifs, fiches, liste par classe) est mémorisé par personne.

**Constat.** À chaque entrée dans l'espace Élèves, la page revient au tableau des effectifs : pour chercher un élève, il faut cliquer chaque fois sur « Fiches élèves ». Ce choix n'est pas mémorisé, contrairement aux filtres.

**Proposition.** Mémoriser le dernier mode choisi par personne, ou placer le champ de recherche d'élève directement en tête du tableau des effectifs.

**Effort.** Petit.

**Risque.** Faible.

<sub>Emplacement : 04 ouvrir ; 20 FILTRES_MEMO ; 06 vueEffectifs.</sub>

### P28. Récapitulatif des autorisations : deux réponses n'apparaissent nulle part

- [x] À faire

**Réalisé en alpha 0.73.6.** Troisième onglet « Autres autorisations », calculé par colonne : il suit le découpage du formulaire (module 28).

**Constat.** Le récapitulatif des autorisations (vie scolaire) montre les sept premières autorisations dans « Entrées et sorties » et les trois dernières dans l'onglet du droit à l'image. L'autorisation « Activités et sorties des associations du lycée » et la réponse « Véhiculé » ne figurent dans aucun onglet, ni dans les exports.

**Proposition.** Les ajouter à « Entrées et sorties », ou ouvrir un troisième onglet « Autres autorisations ».

**Effort.** Petit.

**Risque.** Faible. Le même découpage est repris par la partie « formulaire » (module 28) : modifier les deux ensemble. Se combine bien avec P56.

<sub>Emplacement : 15 AUTS_RECAP, AUTS_IMAGE, vueAutorisations ; 28 majAutorisationsForm ; 01 AUTORISATIONS, COL.vehicule.</sub>

### P29. Étude du soir : impossible d'ajouter ou de supprimer une salle

- [x] À faire

**Réalisé en alpha 0.73.6.** « + Ajouter une salle », « Supprimer la salle » (second clic si elle contient des classes, renvoyées dans une autre salle) et « PDF des n études ».

**Constat.** Dans les cahiers de la vie scolaire, l'onglet « Étude du soir » permet seulement de déplacer des classes entre les salles qui existent. Sans réglage déjà enregistré, il n'y a qu'une seule salle, et aucun écran ne permet d'en créer une deuxième. Le bouton s'appelle « PDF des 3 études » quel que soit le nombre de salles.

**Proposition.** Ajouter « + Ajouter une salle » et « Supprimer la salle » ; écrire le libellé du bouton d'après le nombre réel de salles (« PDF des n études »).

**Effort.** Petit.

**Risque.** Supprimer une salle qui contient des classes : les renvoyer dans la première salle, après confirmation.

<sub>Emplacement : 15 vueCahiers (branche etude-soir, majSalles, #c-pdf-tous), groupesEtudeSoir ; enregistrerParamVS.</sub>

### P30. Retirer une colonne efface ses saisies sans prévenir ; ordre des colonnes figé

- [x] À faire

**Réalisé en alpha 0.73.6.** Flèches ↑ et ↓ pour déplacer une colonne. La confirmation « n valeurs seront supprimées » existait depuis l'alpha 0.73.2 (lot 3).

**Constat.** Dans l'éditeur d'un tableau de travail, « Retirer » enlève une colonne ; à l'enregistrement, toutes les valeurs saisies dans cette colonne sont supprimées, sans message. Par ailleurs les colonnes restent dans l'ordre de création : on ne peut pas les déplacer.

**Proposition.** Avant d'enregistrer, afficher « n valeurs saisies dans la colonne X seront supprimées » avec confirmation. Ajouter deux flèches « monter » et « descendre » par colonne.

**Effort.** Moyen.

**Risque.** Le déplacement de colonnes doit garder le lien entre chaque colonne et ses valeurs (chaque colonne a son identifiant).

<sub>Emplacement : 08 vueEditeur (ed-colonnes), enregistrerTableau (calcul de « retirees »).</sub>

### P31. Archivage du journal : tout ou rien, sans retour

- [x] À faire

**Réalisé en alpha 0.73.6.** « Archiver la sélection » dans le journal et « Désarchiver la sélection » dans l'onglet Archives.

**Constat.** « Archiver les modifications en cours » archive toutes les lignes en cours, quels que soient la recherche et les cases cochées, et aucun bouton ne permet de désarchiver une ligne. Le mot « Désarchiver » est pourtant déjà prévu dans la liste des boutons d'écriture.

**Proposition.** Ajouter « Archiver la sélection » à côté de « Signaler la sélection », et un bouton « Désarchiver » dans l'onglet « Archives ».

**Effort.** Petit.

**Risque.** Faible.

<sub>Emplacement : 10 vueModifs (#m-archiver, onglet Archives).</sub>

### P32. Total d'octobre des années passées saisi dans un autre onglet

- [x] À faire

**Réalisé en alpha 0.73.6.** Quand le total d'octobre manque, la somme des classes le remplace, signalée ; l'année en cours prend la même date que le détail.

**Constat.** Le graphique « Effectif total en octobre » lit le mois d'octobre de l'onglet « Effectif pluriannuel », alors que le détail par classe se saisit dans « Effectifs d'octobre ». Une année dont on n'a saisi que le détail n'a pas de barre de total, et rien ne l'explique. Pour l'année en cours, le total reste vide avant le 1er octobre alors que le détail est déjà calculé à la date du jour.

**Proposition.** Quand le total d'octobre manque, prendre la somme des classes (signalée comme telle) ; pour l'année en cours, utiliser la même date que le détail.

**Effort.** Petit.

**Risque.** Faible.

<sub>Emplacement : 07 vueOctobre (totalOct, sommeClasses, effectifsMensuelsEnCours).</sub>

### P33. Liste par classe : sexe donné par la seule couleur, date toujours celle du jour

- [x] À faire

**Réalisé en alpha 0.73.6.** Lettre F ou G à côté de chaque nom, à l'écran et dans le PDF ; la date du tableau des effectifs est reprise et rappelée dans le titre.

**Constat.** À l'écran et dans le PDF d'une page, fille ou garçon n'apparaît que par la couleur du nom : illisible en impression noir et blanc ou pour une personne daltonienne. La liste est toujours calculée à la date du jour, même si l'on vient du tableau des effectifs affiché à un mois passé.

**Proposition.** Ajouter un repère non coloré (par exemple « F » ou « G » en petit) ; reprendre la date choisie dans le tableau des effectifs quand elle existe, et la rappeler dans le titre.

**Effort.** Petit.

**Risque.** Faible.

<sub>Emplacement : 06 vueListeGenerale, pdfListeGenerale ; S.effDate.</sub>

### P34. Libellés à préciser : statistiques, catalogue des PDF, infirmerie, notes

- [x] À faire

**Réalisé en alpha 0.73.6.** Graphiques « Filles et garçons » et « Lien du responsable n°1 » (les anciens titres d'un modèle enregistré sont reconnus) ; catalogue aligné sur les boutons ; « ancienne version du widget » ; « Suivi particulier » et « Ajouter la note » ; onglet « Pour moi » : le total, et à part « n non lues ».

**Constat.** Le graphique « Civilité » affiche « Filles » et « Garçons » ; le graphique « Responsable n°1 » affiche en réalité le lien de parenté. Le catalogue des modèles PDF renvoie à des boutons « PDF de l'effectif » et « PDF par classe » qui s'appellent à l'écran « PDF du tableau » et « PDF (une page) ». À l'infirmerie, le bandeau de transfert et la fiche santé parlent d'aménagements « saisis ici en alpha 0.67 » : un numéro de version ne dit rien à un agent. Dans « Listes par classe », la note rapide a une case « part. » et un bouton « + » ; dans le panneau des notes entre services, le chiffre de l'onglet « Pour moi » donne tantôt les non lues, tantôt le total.

**Proposition.** Renommer les deux graphiques (« Filles et garçons », « Lien du responsable n°1 ») et aligner le catalogue sur les libellés réels des boutons ; écrire « saisis à l'infirmerie dans une ancienne version du widget » ; « Suivi particulier » et « Ajouter la note » pour la note rapide ; dans « Pour moi », afficher « n non lues » ou le total, sans passer de l'un à l'autre.

**Effort.** Petit.

**Risque.** Aucun.

<sub>Emplacement : 07 vueStats ; 22 CATALOGUE_PDF ; 06 vueEffectifs, vueListeGenerale ; 19 vueInfirmerie (bandeau #inf-transferer-am, onglet listes), ficheSante ; 26 dessinerNotes (filtres).</sub>

### P35. Éditeur de tableau : le curseur n'arrive pas dans la colonne ajoutée

- [x] À faire

**Réalisé en alpha 0.73.6.** Après l'ajout, le curseur est dans le nom de la nouvelle colonne.

**Constat.** « Ajouter une colonne » redessine tout l'éditeur ; il faut ensuite cliquer dans le nouveau champ « Nom de la colonne ».

**Proposition.** Après l'ajout, placer le curseur dans le nom de la nouvelle colonne.

**Effort.** Petit.

**Risque.** Aucun.

<sub>Emplacement : 08 vueEditeur (ed-ajouter).</sub>

### P36. Tableaux : le tri « Récents » ignore la saisie, rien ne se met à jour seul

- [x] À faire

**Réalisé en alpha 0.73.6.** La première saisie d'une session met à jour la date du tableau ; les valeurs du tableau ouvert sont relues chaque minute et au retour sur la page, sans toucher la case en cours de saisie.

**Constat.** La date de modification d'un tableau n'est mise à jour que lorsqu'on change sa composition, pas quand on y saisit des valeurs : un tableau rempli tous les jours peut rester en bas du tri « Récents ». Dans un tableau ouvert, les saisies des collègues n'apparaissent qu'après « Actualiser ».

**Proposition.** Mettre à jour la date à la première saisie d'une session ; relire les valeurs au retour sur le tableau, ou à intervalle régulier comme pour les notes entre services.

**Effort.** Petit.

**Risque.** Une relecture automatique ne doit pas écraser une case en cours de saisie.

<sub>Emplacement : 08 enregistrerValeur, vueTableau (tab-actualiser), chargerTableaux.</sub>

### P37. Aménagements d'examen : dates de demande et de décision à taper à la main

- [x] À faire

**Réalisé en alpha 0.73.6.** Les deux dates ont un calendrier.

**Constat.** Dans la page des aménagements d'examen, « Date de la demande » et « Date de la décision » sont des champs de texte à remplir sous la forme jj/mm/aaaa, contrôlés seulement à l'enregistrement. La date limite d'inscription, sur la même page, propose déjà un calendrier.

**Proposition.** Proposer le même calendrier pour ces deux dates.

**Effort.** Petit.

**Risque.** Faible : la conversion entre les deux formats de date existe déjà pour la date limite.

<sub>Emplacement : 25 vueAmenagementsExamens (#am-demande, #am-decision, #am-enregistrer) ; 24 isoDeFr, frDeIso.</sub>

### P38. Fiche santé : pas de suggestions pour les repères

- [x] À faire

**Réalisé en alpha 0.73.6.** La fiche santé propose la même liste de repères que « Listes par classe ».

**Constat.** À l'infirmerie, l'onglet « Listes par classe » propose, quand on tape un repère santé, les repères déjà employés. Le même champ dans la fiche santé d'un élève n'en propose aucun : un même repère finit écrit de plusieurs façons, et les listes par repère se dispersent.

**Proposition.** Proposer la même liste de suggestions dans la fiche santé.

**Effort.** Petit.

**Risque.** Aucun.

<sub>Emplacement : 19 vueInfirmerie (liste liste-reperes), ficheSante, reperesHTML.</sub>

### P39. Pensions : deux tuiles de filtre rangées sous « Période »

- [x] À faire

**Réalisé en alpha 0.73.6.** Les deux tuiles sont dans une rangée à part, « Élèves affichés ».

**Constat.** Dans Pensions, les tuiles « Élèves » et « Cas particuliers », qui choisissent les élèves affichés, sont placées dans la rangée intitulée « Période », à côté de T1, T2, T3 et de l'estimation annuelle. On s'attend à ce qu'elles choisissent une période.

**Proposition.** Les placer dans une rangée à part (« Élèves affichés »), ou en faire une case à cocher « Cas particuliers seulement » dans la barre des filtres.

**Effort.** Petit.

**Risque.** Aucun.

<sub>Emplacement : 12 vuePension (bloc « lots-titre Période », tuiles data-cas).</sub>

### P40. Deux avoirs peuvent recevoir le même numéro

- [x] À faire

**Réalisé en alpha 0.73.6.** `creerAvoirNumerote` relit les avoirs avant l'ajout, écrit le numéro puis vérifie qu'il est unique ; un compteur (réglage `compteur_avoirs` de `Pension_parametres`) empêche de redonner un numéro supprimé. Si la relecture de contrôle échoue, le message le dit. Reste hors du code : valider la règle avec l'agence comptable.

**Décidé le 8 décembre 2026 :** règle gardée : un numéro n'est jamais redonné, des trous sont possibles. Rien ne change dans le code. Depuis l'alpha 0.73.13 (P101), les titres des avoirs prennent l'année de la date de rentrée, mais les numéros gardent l'année du début du calendrier des tarifs, pour qu'une série ne change pas en cours d'année.

**Constat.** Le numéro d'un nouvel avoir est calculé sur le poste de l'agent, d'après les avoirs que son widget a chargés. Deux agents qui créent un avoir en même temps obtiennent le même numéro. Et supprimer le dernier avoir libère son numéro, qui sera redonné au suivant. Or un numéro d'avoir est une pièce comptable : il devrait être unique et ne jamais resservir.

**Proposition.** Relire la liste des avoirs juste avant l'ajout, calculer le numéro, l'écrire, puis vérifier qu'il n'existe qu'une fois. Garder le plus grand numéro attribué dans un compteur (un réglage), pour ne jamais redonner un numéro supprimé.

**Effort.** Moyen.

**Risque.** Les numéros déjà émis ne changent pas. Valider la règle de numérotation avec l'agence comptable.

<sub>Emplacement : 21 prochainNumeroAvoir, ligneAvoir, agir.</sub>

### P41. Pensions : le CSV, le PDF et l'écran ne donnent pas les mêmes montants

- [x] À faire

**Réalisé en alpha 0.73.6.** Le CSV et le PDF partagent la préparation des lignes de l'écran (montant facturé s'il existe, sinon le calcul ; même liste filtrée). Un lot verrouillé exporté en partie porte « _filtre » dans le nom du fichier. Reste hors du code : prévenir l'intendance qu'un nouvel export d'un lot déjà transmis peut différer.

**Constat.** Quand un lot en préparation contient des élèves déjà facturés dans un autre lot (vues « Tous les élèves » et « Anomalies »), le CSV prend le détail recalculé mais le total déjà facturé : les colonnes ne s'additionnent plus. La colonne annuelle « Remise de bourse » ignore aussi les montants facturés. Pour un lot verrouillé, le CSV ignore tous les filtres et le PDF n'applique que la classe et le régime, alors que l'écran applique aussi le filtre des démissionnaires et la recherche.

**Proposition.** Préparer une seule fois les lignes exportées : pour chaque élève, le montant facturé s'il existe, sinon le calcul ; et la même liste filtrée qu'à l'écran. Le CSV et le PDF partagent cette préparation ; l'infobulle de chaque bouton dit ce qui sera exporté.

**Effort.** Moyen.

**Risque.** Un nouvel export d'un lot déjà transmis peut différer du premier : prévenir l'intendance. Comparer écran, CSV et PDF sur un lot verrouillé du banc.

<sub>Emplacement : 12 vuePension (#p-csv, #p-pdf), tableauVerrouille (filtre des lignes).</sub>

### P42. Transfert des aménagements d'épreuve : un échec peut créer des doublons

- [x] À faire

**Déjà réalisé en alpha 0.73.2 (lot 3).** Le transfert part en un seul envoi qui réussit ou échoue d'un bloc. Une vérification a été ajoutée au banc en alpha 0.73.6.

**Constat.** Le transfert des aménagements d'épreuve saisis à l'infirmerie vers le dossier d'examen traite les élèves un par un : pour chacun, une écriture dans le dossier scolaire et sa relecture complète, puis une écriture dans la fiche santé et la relecture des tables de l'infirmerie. Si cette seconde écriture échoue, l'erreur n'est pas signalée : l'aménagement reste dans la fiche santé alors qu'il est déjà copié, et un nouveau transfert le copierait une seconde fois. Pour une grande classe, le transfert est aussi lent.

**Proposition.** Préparer toutes les lignes, puis tout envoyer en un seul envoi (une écriture groupée par table), pour que l'ensemble réussisse ou échoue d'un bloc ; relire une seule fois à la fin et annoncer « n aménagements transférés ».

**Effort.** Moyen.

**Risque.** Faible ; tester un transfert réussi et un transfert refusé (profil sans droit sur l'infirmerie).

<sub>Emplacement : 25 transfererAmenagementsSante ; 19 majSante, chargerCandidatures.</sub>

### P43. Récapitulatif des sorties et arrivées appliquées à l'import FREGATA

- [x] À faire

**Réalisé en alpha 0.73.2 (lot 3), complété en alpha 0.73.6.** La liste nominative avec « Appliquer » et « Laisser tel quel » existe depuis le lot 3 ; l'alpha 0.73.6 ajoute le rappel sur la tuile FREGATA de l'accueil. Non fait : le lien vers « Modifications » filtré sur ces lignes (c'était le minimum demandé à défaut de liste nominative).

**Constat.** Après l'import d'un export FREGATA, les sorties et arrivées qu'il contient sont appliquées d'un coup, sans liste préalable. Le seul retour est « N sortie(s) ou arrivée(s) FREGATA appliquée(s) », qui remplace en plus le message « N apprenants importés ».

**Proposition.** Afficher la liste nominative des mouvements (élève, classe, date, type) avec « Appliquer » et « Laisser tel quel » ; au minimum, garder les deux messages et un lien vers « Modifications » filtré sur ces lignes.

**Effort.** Moyen.

**Risque.** Si l'application devient manuelle, un oubli laisse des effectifs faux : garder un rappel tant que des mouvements attendent.

<sub>Emplacement : 09 importerFregata, appliquerMouvementsFregata.</sub>

### P44. Saisie des boursiers : une relecture complète par élève

- [x] À faire

**Réalisé en alpha 0.73.6.** Les choix sont comptés, puis envoyés en une fois par « Enregistrer les boursiers ». Une garde commune (`peutQuitterPage`, module 04) demande un second clic avant de quitter la page avec des choix en attente. Cette garde ne sert qu'à cette liste.

**Constat.** Dans la liste d'une classe, chaque choix « Boursier » enregistre, relit les tables de suivi, recalcule et redessine toute la page. Pour une classe de trente élèves, trente cycles, et le curseur est perdu à chaque fois.

**Proposition.** Comme dans l'onglet Vie scolaire de la fiche : compter les changements, puis un seul bouton « Enregistrer les boursiers » qui envoie tout en une fois.

**Effort.** Moyen.

**Risque.** Des choix non enregistrés peuvent être perdus si l'on quitte la page : prévenir.

<sub>Emplacement : 06 vueListeClasse (listes data-boursier) ; 09 lancer, executer.</sub>

### P45. Logos et pied des courriers réglés à deux endroits

- [x] À faire

**Réalisé en alpha 0.73.6.** Les lettres du conseil lisent les logos et le pied des Réglages communs, sauf si le conseil a les siens (« propres au conseil », facultatifs) : un conseil déjà réglé ne change pas d'aspect. Même limite de 400 Ko aux deux endroits. Non fait : le chargement des Réglages communs avec la page du conseil (ils sont lus à la demande).

**Constat.** Les logos et le pied de page des lettres se règlent à deux endroits : Conseil de discipline › Paramètres des courriers, et Modèles de documents › Réglages communs. Les convocations et notifications du conseil ne lisent que les premiers ; les courriers du publipostage lisent les seconds. Un logo changé dans les Réglages communs n'apparaît donc pas sur les convocations. Par ailleurs, le conseil refuse un logo de plus de 400 Ko, alors que les Réglages communs n'ont aucune limite, bien que l'image soit rangée dans une cellule de Grist et relue par chaque PDF.

**Proposition.** Faire lire aux lettres du conseil les Réglages communs, et ne garder dans le conseil qu'un réglage facultatif clairement nommé (« logos propres au conseil »). Appliquer partout la même limite de poids, ou réduire l'image automatiquement.

**Effort.** Moyen.

**Risque.** À Beauregard, les convocations changeront d'aspect si les deux réglages diffèrent aujourd'hui : les comparer avant la mise à jour.

<sub>Emplacement : 18 lettreDiscipline, lettreNotification, piedDiscipline, vueDiscipline (onglet Paramètres, data-logo) ; 22 logosCourrier, piedLignes, formulaireCommun, brancherCommun (data-mod-logo).</sub>

### P46. PDF : lettres étrangères effacées des noms sans prévenir

- [x] À faire

**Réalisé en alpha 0.73.6.** Premier temps seulement : une lettre inconnue de la police est écrite sous sa forme simple et la barre d'état le signale. La police complète est réalisée en alpha 0.73.11 : voir P120 (la forme simple et l'avertissement restent le secours quand elle ne peut pas être chargée).

**Constat.** Les PDF utilisent une police qui ne connaît que les lettres d'Europe de l'Ouest. Le widget retire donc, sans rien dire, toute autre lettre : « Łukasz » devient « ukasz », « Yılmaz » devient « Ylmaz ». Les noms d'élèves ou de familles concernés sortent amputés de tous les PDF, lettres officielles comprises.

**Proposition.** Dans un premier temps, remplacer les lettres courantes par leur forme simple (ł → l, ı → i, ş → s, ğ → g…) et signaler dans la barre d'état qu'un nom a été adapté. À terme, intégrer aux PDF une police complète, livrée avec le widget.

**Effort.** Moyen (petit pour le remplacement des lettres seul).

**Risque.** Une police intégrée alourdit chaque PDF et le chargement du widget.

<sub>Emplacement : 14 pdfTexte, chargerJsPDF.</sub>

### P47. « ← Retour » ne ramène pas à l'endroit quitté

- [x] À faire

**Réalisé en alpha 0.73.6.** Chaque page mémorise ce qui y était ouvert (`CONTEXTE_PAGE`, module 04) ; « ← Retour » le remet, et retombe sur la liste si l'élément a disparu.

**Constat.** Le bouton « ← Retour » ne se souvient que de la page, pas de ce qui y était ouvert : après avoir quitté une fiche élève, une fiche santé, un cahier ou un plan, il ramène à la vue par défaut de la page. Et ouvrir une fiche depuis la page Élèves n'est pas mémorisé : « Retour » saute la liste.

**Proposition.** Mémoriser avec chaque page les quelques réglages qui disent ce qui était ouvert (élève choisi, mode, onglet, fiche santé, cahier, plan, tableau) et les remettre au retour.

**Effort.** Moyen.

**Risque.** Revenir sur un élément supprimé entre-temps (élève, tableau) doit retomber proprement sur la liste.

<sub>Emplacement : 04 memoriserPage, pousserIci, retourArriere, ouvrir, ouvrirFiche.</sub>

### P48. Dupliquer un tableau de travail

- [x] À faire

**Réalisé en alpha 0.73.6.** Bouton « Dupliquer » : l'éditeur s'ouvre avec le nom suivi de « (copie) », de nouveaux identifiants de colonnes et sans les valeurs.

**Constat.** Pour refaire le même tableau pour une autre classe ou une autre période, il faut tout recomposer : aucune copie n'est proposée.

**Proposition.** Un bouton « Dupliquer » dans le tableau ouvert : il ouvre l'éditeur avec les mêmes informations et colonnes, le nom suivi de « (copie) », sans les valeurs saisies.

**Effort.** Petit.

**Risque.** Les colonnes copiées doivent recevoir de nouveaux identifiants, sinon les deux tableaux partageraient leurs valeurs.

<sub>Emplacement : 08 vueTableau (à côté de tab-modifier), vueEditeur, S.brouillon.</sub>

### P49. Publipostage : « + Nouveau courrier » laisse une ligne même si l'on abandonne

- [x] À faire

**Réalisé en alpha 0.73.6.** « + Nouveau courrier » ouvre un brouillon gardé en mémoire, marqué « non enregistré » ; le modèle n'est créé qu'avec « Enregistrer le texte ».

**Constat.** Dans le publipostage, « + Nouveau courrier » enregistre aussitôt un modèle « Nouveau courrier ». Chaque clic, même suivi d'un abandon, laisse un « Nouveau courrier » de plus dans la liste.

**Proposition.** Ouvrir un brouillon non enregistré, et ne créer le modèle qu'au clic sur « Enregistrer le texte ».

**Effort.** Moyen.

**Risque.** Le brouillon doit être signalé comme non enregistré si l'on quitte la page.

<sub>Emplacement : 23 brancherPublipostage (#pp-nouveau, sauver).</sub>

### P50. Vue d'ensemble des statistiques : regrouper les graphiques

- [x] À faire

**Réalisé en alpha 0.73.6.** Graphiques regroupés par thème, sommaire en tête, mention « Graphique cliquable ». La liste des graphiques du modèle « Statistiques » suit le même ordre.

**Constat.** La page enchaîne dix tuiles puis une vingtaine de graphiques sans regroupement ; les deux seuls graphiques cliquables (classe, régime) ne se distinguent des autres que par une infobulle.

**Proposition.** Regrouper par thème avec un titre (effectifs et régimes, démissions, besoins particuliers, origine géographique, scolarité, familles), ajouter un court sommaire en tête et marquer visiblement les graphiques cliquables.

**Effort.** Moyen.

**Risque.** Le PDF des statistiques suit l'ordre des graphiques : le vérifier.

<sub>Emplacement : 07 vueStats, barres, anneau.</sub>

### P51. Visite guidée : attente de 4 secondes sur chaque élément absent

- [x] À faire

**Réalisé en alpha 0.73.6.** La visite attend la fin de l'affichage de la page, puis 600 ms de calme (4 secondes au plus), avant de passer à l'étape suivante.

**Constat.** Quand la visite guidée montre un élément qui n'existe pas pour le profil ou le document (aucun plan, consultation seule…), elle l'attend 4 secondes avant de passer à l'étape suivante. La bulle reste vide pendant ce temps, sans explication, et cela se répète pour chaque élément manquant.

**Proposition.** Attendre la fin de l'affichage de la page puis un court délai (une demi-seconde), ou afficher « Cet élément n'apparaît pas avec ton profil » et continuer.

**Effort.** Moyen.

**Risque.** Sur un poste lent, un délai trop court ferait sauter des étapes qui allaient apparaître.

<sub>Emplacement : 27 attendreElement, montrerEtape.</sub>

---

## 2. Souplesse pour d'autres établissements

### P52. Chiffre « internes » de l'accueil calculé sur le nom exact du régime

- [x] À faire

**Réalisé en alpha 0.73.8.** La tuile Statistiques compte les inscrits dont le régime est de catégorie « interne » (`estCategorie(e, 'interne')`, module 05), comme la tuile Cahiers. Même chiffre qu'avant à Beauregard : les internes-externés ne sont pas comptés, un régime « Pensionnaire » rangé en catégorie interne l'est.

**Constat.** La tuile Statistiques de l'accueil compte les élèves dont le régime s'appelle exactement « Interne ». Un établissement dont le régime s'appelle « Internat » ou « Pensionnaire » verra « 0 internes », alors que le reste du widget passe par les catégories de régimes réglées dans l'administration.

**Proposition.** Compter d'après la catégorie « interne » du régime, comme le fait déjà la tuile Cahiers.

**Effort.** Petit.

**Risque.** Très faible.

<sub>Emplacement : 05 vueMenu, table T, entrée stats ; estInterne, estCategorie.</sub>

### P53. Tarifs : une classe dont le nom contient un point

- [x] À faire

**Réalisé en alpha 0.73.8.** Les trois chemins de saisie par classe de la page Tarifs (remises de stage, prolongation, photocopies) passent par `segK`, comme les régimes et les modules ; la relecture retire la protection.

**Constat.** Dans la page Tarifs, chaque case est repérée par un chemin (classe, puis rubrique) dont les parties sont séparées par des points. Les noms de régimes et de modules sont protégés contre un point dans leur nom, pas les noms de classes : pour une classe nommée par exemple « 1re S.T.A.V. », les remises de stage, la prolongation et les photocopies seraient enregistrées au mauvais endroit.

**Proposition.** Protéger aussi les noms de classes, comme les régimes (la relecture sait déjà retirer cette protection).

**Effort.** Petit.

**Risque.** Très faible.

<sub>Emplacement : 11 vueTarifs (champNum des classes, cases de prolongation et de photocopie), segK, deSegK.</sub>

### P54. Colonne « Élève » des tables de suivi calculée avec les colonnes de Beauregard

- [x] À faire

**Réalisé en alpha 0.73.8.** `formuleEleve()` (module 13) écrit la formule avec les colonnes réellement reliées au nom, au prénom et au numéro de dossier. Pour les tables déjà créées, Administration › Année scolaire propose « recalculer la colonne « Élève » » (`recalculerColonnesEleve`, compte propriétaire). Limites : rien n'est écrit si le numéro de démarche est inconnu, ni si le nom ou le prénom n'est pas relié à une question (texte fixe, information du déposant : `formuleElevePossible`) ; quand plusieurs questions sont reliées au nom, la formule ne cite que la première.

**Constat.** Les tables créées par le widget ont une colonne « Élève » que Grist calcule à partir de la table des dossiers. Sa formule cite les noms de colonnes du formulaire de Beauregard (nom de famille et prénom de l'élève) ; seul le nom de la table est adapté. Dans une démarche dont ces colonnes s'appellent autrement, la colonne « Élève » reste en erreur, alors que la correspondance des colonnes est réglable ailleurs.

**Proposition.** Écrire la formule à partir de la correspondance des colonnes réglée dans l'administration, au moment où la colonne est créée.

**Effort.** Petit.

**Risque.** Faible ; les tables déjà créées gardent leur formule (proposer de la recalculer depuis l'administration).

<sub>Emplacement : 13 FORMULE_ELEVE, colonneEleveCalculee ; 20 remplacement du nom de table.</sub>

### P55. Retirer du code le numéro de démarche et la date de rentrée de Beauregard

- [x] À faire

**Réalisé en alpha 0.73.8.** Plus aucun « 143979 » ni « 01/09/2026 » dans `src/`. `NUM_DEMARCHE` part vide ; la date de rentrée par défaut est le 1er septembre de l'année scolaire en cours (`rentreeParDefaut`) ; un numéro inconnu s'écrit « Demarche_<numéro>_champs » (`tableDemarche`, `libDemarche`) ; le numéro se saisit à l'étape « L'année scolaire » quand la synchronisation ne le donne pas ; l'onglet Synchronisation écrit « statuts inconnus ». Ajout par rapport à la proposition : quand ni le réglage de l'année ni Sync_metadata ne le donnent, le numéro est lu dans le nom de la table source du widget (`numeroTableSource`, `tableSourceWidget`). Le « widget neutre » (t12) et la « reprise de Beauregard » (t9, t10) passent tous les deux. Reste ouvert (« À compléter ») : la façon dont OTP remplit Sync_metadata et les cas où le numéro y manque.

**Constat.** Le numéro de démarche vaut « 143979 » et la date de rentrée « 01/09/2026 » tant que rien d'autre n'est lu. Dans un autre établissement, tant que la table de synchronisation n'est pas lue, l'écran « Aucun dossier reçu » et les étapes « Les dossiers » et « L'année scolaire » (« Démarche suivie n°143979 ») affichent la table et le numéro de Beauregard. Le commentaire voisin affirme pourtant qu'aucun réglage d'établissement n'est écrit dans le code, et l'en-tête du module 00 cite aussi la table de Beauregard. De même, quand les filtres de la synchronisation ne donnent pas les statuts retenus, l'onglet Synchronisation suppose « accepté ».

**Proposition.** Valeurs de départ vides ; écrire « Demarche_<numéro>_champs » quand le numéro est inconnu ; date de rentrée par défaut calculée (1er septembre de l'année scolaire en cours) ; à l'étape « L'année scolaire », permettre de saisir le numéro quand la synchronisation ne le donne pas ; afficher « statuts inconnus » plutôt que supposer « accepté ». À compléter : la façon dont OTP remplit la table Sync_metadata, et dans quel cas le numéro peut manquer.

**Effort.** Moyen.

**Risque.** Le banc reproduit le document de Beauregard avec ces valeurs : les tests du « widget neutre » et de la « reprise de Beauregard » devront passer tous les deux.

<sub>Emplacement : 01 NUM_DEMARCHE, DATE_RENTREE ; 00 en-tête ; 30 aideSource ; 29 corpsEtapePP (source, annee) ; 20 tableDS, ongletSynchro (statuts supposés).</sub>

### P56. Désigner les autorisations par une clé, pas par leur rang

- [x] À faire

**Réalisé en alpha 0.73.8.** Chaque autorisation de départ a une clé (`presentMatin`, `sortieSansCours`… : troisième élément de `AUTORISATIONS`), lue par `colAut` et `cleAut` ; plus aucun rang dans le code (modules 03, 06, 15, 23, 28). Une clé inconnue arrête le chargement au lieu de montrer une autre autorisation. Les identifiants déjà enregistrés sont gardés par une correspondance fixe : « aut0 » à « aut10 » pour le formulaire (`CLES_FORM_AUT`), « sortie », « mercredi », « photo », « image » pour les tableaux de travail (`AUT_TABLEAUX`). Sur la fiche, « mineur toute l'année » et « externe » viennent de la règle de l'autorisation (`raisonNonConcerne`).

**Constat.** Plusieurs endroits désignent une autorisation (sortie, présence…) par sa place dans la liste : les champs proposés aux tableaux de travail utilisent les rangs 2, 4, 8 et 9, et l'onglet Vie scolaire de la fiche décide des mentions « non concerné » d'après les rangs 6 et 3. Si la liste change d'ordre ou s'allonge, ces endroits montrent la mauvaise autorisation, sans erreur visible.

**Proposition.** Donner à chaque autorisation une clé stable et l'utiliser partout à la place du rang.

**Effort.** Petit.

**Risque.** Les tableaux de travail déjà enregistrés mentionnent peut-être ces champs : garder une correspondance pour les relire.

<sub>Emplacement : 01 AUTORISATIONS ; 03 SOURCES (groupe Vie scolaire) ; 06 afficherFiche (majEtat), PANNEAUX.vie.</sub>

### P57. Champs manquants dans les tableaux de travail

- [x] À faire

**Réalisé en partie en alpha 0.73.8.** Le champ « Code postal » est ajouté (groupe Contacts). Le reste du constat était dépassé : l'adresse, le lien du responsable 2, le responsable 3 et le téléphone professionnel sont déjà proposés aux tableaux de travail par le formulaire relié (champs `f_…`, depuis l'alpha 0.72). Les ajouter en dur aurait créé des doublons : non fait.

**Constat.** Le catalogue des informations proposées aux tableaux de travail donne la commune et le département, mais ni l'adresse complète ni le code postal ; le responsable 1 a son lien de parenté, pas le responsable 2 ; le responsable 3 et le téléphone professionnel sont absents, alors que le widget sait les lire.

**Proposition.** Ajouter « Adresse », « Code postal », « Lien responsable 2 », « Responsable 3 » (nom, téléphone, courriel) et « Téléphone professionnel ».

**Effort.** Petit.

**Risque.** Très faible : de nouvelles entrées ne changent pas les tableaux existants.

<sub>Emplacement : 03 SOURCES (groupe Contacts) ; 01 RESP(n).</sub>

### P58. Voies de recours par défaut : celles de l'Occitanie

- [x] À faire

**Réalisé en alpha 0.73.8.** Un document neuf part d'un texte neutre où l'autorité de recours est à compléter (`RECOURS_GENERIQUE`) ; tant que le repère y figure, aucune notification ne s'édite (`recoursIncomplet`). Écart : rien n'est à saisir à Beauregard avant la mise à jour. Un document qui a déjà enregistré ses paramètres du conseil garde d'office le texte d'origine (`S.disc.recoursAncien`). Limite : un document pilote qui n'aurait jamais enregistré ces paramètres verrait le texte à compléter (à vérifier après la publication).

**Constat.** Le texte des voies de recours imprimé au verso de chaque notification de décision cite, tant que l'établissement n'a rien saisi, la DRAAF d'Occitanie et son adresse à Toulouse.

**Proposition.** Un texte générique avec l'autorité de recours à saisir dans les paramètres, ou un champ vide qui bloque la notification tant qu'il n'est pas rempli.

**Effort.** Petit.

**Risque.** À Beauregard, saisir le texte actuel dans les paramètres avant la mise à jour.

<sub>Emplacement : 18 RECOURS_DEFAUT, versoRecours, paramDiscDefaut.</sub>

### P59. Signataire par défaut différent selon le courrier

- [x] À faire

**Réalisé en alpha 0.73.8.** La fonction et le nom du signataire se saisissent une fois dans Modèles de documents › Réglages communs (`signataireCommun`, module 22) et servent de valeur par défaut au publipostage, aux certificats et au conseil de discipline (`signataireDefaut`, `signataireParam`). Vide au départ : chaque courrier garde sa valeur d'origine ; un courrier ou un conseil déjà réglé garde son signataire. Le certificat et l'attestation d'origine s'ouvrent par la fonction saisie, accordée (« soussignée » pour « La… », « Mme… »).

**Constat.** Le signataire par défaut est « Le Proviseur » pour le publipostage, « Le chef d'établissement » pour le conseil de discipline, et le certificat de scolarité commence par « Le chef d'établissement soussigné ».

**Proposition.** Lire la fonction du signataire à un seul endroit (fiche établissement ou Réglages communs) et s'en servir partout comme valeur par défaut.

**Effort.** Petit.

**Risque.** Faible ; les courriers déjà réglés gardent leur signataire.

<sub>Emplacement : 23 SIGNATAIRE_DEFAUT, COURRIERS_DEFAUT ; 18 paramDiscDefaut.</sub>

### P60. Pensions : seuil d'avoir et mentions « BTS » fixes

- [x] À faire

**Réalisé en alpha 0.73.8.** Le seuil d'avoir se règle dans Tarifs (rubrique « Paiement et avoirs », 0,50 € par défaut : `seuilAvoir`). Les libellés des week-ends disent « BTS » seulement si toutes les classes post-bac sont des BTS, « post-bac » sinon, et « élèves concernés » quand les classes ou les régimes sont choisis dans Tarifs (`tagWE`, `publicWE`, module 15). Le bilan dit en combien de parts la bourse est répartie. Textes identiques à Beauregard.

**Constat.** Le seuil à partir duquel un avoir est proposé (0,50 €) est fixé dans le code. Les libellés des week-ends parlent toujours des « étudiants de BTS », alors que le calcul porte sur toutes les classes post-bac. Le bilan suppose aussi que la bourse est versée en autant de parts que de trimestres.

**Proposition.** Mettre le seuil d'avoir dans les tarifs ; écrire « post-bac » (ou le nom réglé dans Administration › Classes) au lieu de « BTS » ; dire dans le bilan comment la bourse est répartie.

**Effort.** Petit.

**Risque.** Aucun sur les montants déjà calculés.

<sub>Emplacement : 21 SEUIL_AVOIR ; 12 statsPension ; 11 vueTarifs, pdfTarifs.</sub>

### P61. Prélèvement : seulement « le 5 » ou « le 10 »

- [x] À faire

**Réalisé en alpha 0.73.8.** Les jours de prélèvement se règlent dans Tarifs (« 5, 10 » par défaut) ; les modes de paiement et le message de suivi en découlent (`joursPrelevement`, `modesPaiement`). « P 5 », « P5 » et « P 10 » restent reconnus ; un code déjà écrit dans un lot verrouillé ou un avoir garde son libellé, même si son jour n'est plus proposé.

**Constat.** Les modes de paiement ne connaissent que « Prélevé le 5 du mois », « Prélevé le 10 du mois » et « Prélevé (date à préciser) », et le suivi des paiements signale « Date de prélèvement (le 5 ou le 10) à préciser ». Un établissement qui prélève à d'autres dates ne peut pas les indiquer.

**Proposition.** Ranger la liste des jours de prélèvement dans les tarifs, et en tirer les modes de paiement et le message de suivi.

**Effort.** Petit.

**Risque.** Les codes déjà saisis (« P5 », « P10 ») doivent rester reconnus.

<sub>Emplacement : 12 MODES, codeMode, libMode, infosPaiement.</sub>

### P62. Notification à la famille : mention d'effacement réécrite par remplacements de texte

- [x] À faire

**Réalisé en alpha 0.73.8.** La décision a un second champ « Mention pour la lettre à la famille » (`effacementFamille`). Sans saisie, il suit la mention de l'élève avec les remplacements d'origine (`mentionFamilleAuto`) : la lettre du pilote ne change pas.

**Constat.** Pour la lettre à la famille, la mention d'effacement de la sanction est obtenue en remplaçant des morceaux de la mention écrite pour l'élève (« votre dossier administratif »…). Si l'établissement a adapté cette mention, les remplacements ne trouvent plus leur texte, ou le transforment mal.

**Proposition.** Prévoir un second champ « Mention (lettre à la famille) » dans la décision, ou un paragraphe à part dans le modèle de notification.

**Effort.** Petit.

**Risque.** Faible ; relire une notification à la famille avant et après.

<sub>Emplacement : 18 lettreNotification, vueConseil (data-dec effacement) ; 22 TEXTES_LETTRES.</sub>

### P63. Messagerie et exemples d'adresses propres à l'établissement pilote

- [x] À faire

**Réalisé en alpha 0.73.8.** Réglage « Messagerie » (clé `messagerie` de Parametres_generaux, complétée de `nom`, `lot`, `webmail`) : nom du webmail, adresse, signature, adresses par courriel groupé (40 par défaut), « Pas de webmail ». Il se règle dans un bloc replié en haut de la page Modifications (droit Journal en modification), même avec un journal vide, et sert aussi au publipostage, dont l'adresse saisie ne se perd plus. Les exemples d'adresses reprennent le domaine de la personne connectée (`exempleAdresse`). Écarts : l'adresse de départ reste celle de Mél dans tous les établissements (un réglage absent doit reproduire l'existant, et le widget ne sait pas reconnaître le pilote) ; le lien prérempli garde le format de Mél. Reste ouvert (« À compléter ») : le webmail des autres établissements.

**Décidé le 8 décembre 2026 :** Mél reste proposé d'office partout ; un autre établissement saisit son webmail ou coche « Pas de webmail ». Rien ne change dans le code, et le point « à compléter » (webmail des autres établissements) est clos par ce choix.

**Constat.** Le bouton de la fenêtre « Signaler le changement » ouvre par défaut le webmail ministériel (adresse mel.din.developpement-durable.gouv.fr) et s'appelle « Ouvrir dans Mél (Bnum) ». Le champ « À » propose en exemple une adresse de fonction d'un service précis. La signature n'a aucun champ de saisie : elle ne se règle qu'en modifiant directement une cellule de la table des réglages. Dans l'administration, les champs d'adresse proposent en exemple « prenom.nom@educagri.fr ». Dans le publipostage, la fenêtre des courriels a son propre champ « Adresse du Bnum » : ce qu'on y saisit n'est pas enregistré et se perd à la fenêtre suivante. La taille des courriels groupés (40 adresses par envoi) est fixe, alors que la limite dépend de la messagerie.

**Proposition.** Un réglage « Messagerie » (adresse du webmail, nom affiché du bouton, signature, nombre d'adresses par courriel groupé, 40 par défaut), utilisé aussi par le publipostage ; adresse vide par défaut hors de l'établissement pilote ; exemples d'adresses neutres, ou tirés du domaine de l'adresse de l'installateur. À compléter : quel webmail utilisent les autres établissements visés.

**Effort.** Moyen.

**Risque.** Les réglages déjà enregistrés à Beauregard doivent continuer d'être lus.

<sub>Emplacement : 10 MESSAGERIE_DEFAUT, vueModifs (fenêtre « Signaler le changement »), redigerMail ; 17 vueAdmin (#adm-email, #nv-email, #nv-lot) ; 23 modaleMailsPubli, brancherMailsPubli (#ppm-url), TAILLE_LOT_MAILS.</sub>

### P64. Autorisations, cahiers et champs : horaires et règles de Beauregard

- [x] À faire

**Réalisé en alpha 0.73.8.** Les libellés de départ sont sans horaire ; les heures viennent du renommage (Administration › Formulaire), sinon du nom de la question reliée (`horairesQuestion`, `majLibellesAutorisations`) : textes identiques à Beauregard, sans rien saisir. Les règles « qui est concerné » sont un réglage de la vie scolaire (champ `concerne` de la clé `vie_scolaire`, `regleConcerne`), avec un petit écran sur la page des autorisations. Les en-têtes du cahier d'étude suivent (`entetePresence`). « Adhésion ALESA » et « Demande de bourse papier » ne sont proposés que si l'information est reliée. Écarts et limites : ces deux libellés et les créneaux de départ sont gardés (les créneaux se règlent déjà dans le cahier d'étude) ; le réglage s'ouvre avec le droit Vie scolaire en modification ; un profil qui ne lit pas la vie scolaire applique les règles de départ (ranger le réglage dans Parametres_generaux le rendrait lisible par tous, mais modifiable par la seule Administration : à décider) ; un nom de question qui contient plusieurs heures donne un libellé sans horaire.

**Décidé le 8 décembre 2026 :** le réglage « Qui est concerné » reste avec la vie scolaire, qui le règle elle-même (pas de rangement dans Parametres_generaux). Rien ne change dans le code.

**Constat.** Les libellés de départ des autorisations portent les horaires de l'établissement pilote (« Présent dès 8h (10h le lundi) », « jusqu'à 17h (16h le vendredi) », « 13h–18h30 »). Les champs proposés aux tableaux de travail comprennent « Adhésion ALESA » et « Demande de bourse papier », propres à Beauregard. Les cahiers de la vie scolaire suivent aussi des règles de Beauregard écrites dans le code : les classes post-bac ne sont pas concernées par la « sortie sans cours », les externes par le repas du mercredi, et les présences de 8h et de 17h sont réservées aux classes encadrées ; les en-têtes de colonnes (« Présent dès 8h (10h lundi) »), les créneaux et les abréviations des autorisations sont fixes eux aussi.

**Proposition.** Libellés de départ neutres (« Présent le matin même sans cours »…), les horaires venant du renommage déjà possible dans Administration › Formulaire ; n'afficher « ALESA » et « bourse papier » que si l'information est reliée au formulaire ; ranger les règles « qui est concerné » dans les réglages de la vie scolaire (comme la liste des classes encadrées, déjà réglable), avec un petit écran, et tirer les heures des en-têtes des libellés d'autorisation.

**Effort.** Moyen.

**Risque.** À Beauregard, les libellés affichés changeraient si le renommage n'a pas été saisi : le saisir avant la mise à jour.

<sub>Emplacement : 01 AUTORISATIONS ; 03 SOURCES (groupe Vie scolaire) ; 15 concerne, CIBLE_AUT, AUT_COURTS, CRENEAUX_DEFAUT, vueCahiers (branche etude).</sub>

### P65. Codes de régime INT, DP, E, MAP figés dans la légende et les couleurs

- [x] À faire

**Réalisé en alpha 0.73.8.** Les couleurs suivent la catégorie du régime (`classeRegime`, `couleurRegimePDF`, module 06) et la légende est construite d'après les régimes réglés (`legendeRegimes`), à l'écran et dans le PDF. Choix : tant que l'établissement n'a que les régimes de départ, la légende reste celle d'origine, sans « INT-E interne-externé » (rendu identique à Beauregard).

**Constat.** La liste par classe affiche le libellé court du régime choisi par l'établissement, mais la légende et les couleurs (écran et PDF) ne connaissent que quatre codes : INT, DP, E, MAP. Un établissement qui choisit d'autres libellés courts obtient des codes sans couleur et une légende fausse.

**Proposition.** Colorer d'après la catégorie du régime (interne, demi-pension, externe, maître au pair…) et construire la légende à partir des régimes réglés.

**Effort.** Moyen.

**Risque.** Le rendu à Beauregard doit rester identique : comparer un PDF avant et après.

<sub>Emplacement : 06 vueListeGenerale, pdfListeGenerale (coulR) ; src/widget.html, styles .rg-* ; categorieRegime.</sub>

### P66. Fiche, onglet Vie scolaire : langues, options et limite écrites en dur

- [x] À faire

**Réalisé en alpha 0.73.8.** Les langues proposées et le nombre maximal d'options sont des réglages de la fiche établissement (champs `langues` et `optionsMax` de la clé `etablissement` ; 0 = pas de limite), saisis par l'administration sous les options d'une fiche. La limite bloque l'enregistrement d'une option de trop, sauf pour un élève qui en avait déjà plus. Écarts : à Beauregard aussi, une troisième option nouvelle est désormais refusée (valeur de départ : 2) ; le texte de chaque option n'est pas saisi dans le référentiel, faute d'écran pour le modifier (`texteOption` lit un troisième élément du référentiel s'il existe, sinon le texte d'origine, sinon la réponse la plus fréquente des dossiers).

**Décidé le 8 décembre 2026 :** pas de limite (valeur 0) : aucune option n'est refusée, comme avant l'alpha 0.73.8 ; pour le texte des options, aucun écran pour l'instant (le lycée garde ses textes ; ailleurs, le widget reprend la réponse la plus fréquente des dossiers).

**Réalisé en alpha 0.73.13.** `OPTIONS_MAX_DEFAUT` passe de 2 à 0 (module 06). Sur un document sans réglage, `optionsMax()` vaut 0 : la mention « Deux options au maximum. » de la fiche et la phrase « Un élève peut en choisir deux. » de la note « Options demandées » disparaissent d'elles-mêmes, et une troisième option s'enregistre. Un nombre déjà enregistré par l'établissement (champ `optionsMax` de la clé `etablissement`, 2 compris) reste respecté : s'il vaut 2, l'administration met 0 elle-même (fiche, onglet Vie scolaire, « Réglages (administration) »). Vérifié par `t40` ; `t29` et `t37` adaptés (les contrôles de la limite se font avec un réglage de 2).

**Constat.** La liste des langues commence par « Anglais », « Espagnol ». Le texte des options est reconstruit avec une table écrite dans le code (« Tir à l'arc », « Langue des Signes », « Section Européenne »). La limite « Deux options au maximum » est un simple texte, qui n'empêche pas d'en enregistrer trois ; la même limite figure dans la note du graphique « Options demandées ».

**Proposition.** Prendre le texte de chaque option dans le référentiel des options déjà réglable ; les langues dans les réponses présentes ou dans un réglage ; faire de la limite un réglage d'administration (0 = pas de limite) qui bloque réellement l'enregistrement.

**Effort.** Moyen.

**Risque.** Une limite qui bloque pourrait gêner des élèves déjà inscrits à trois options : n'appliquer la limite qu'aux nouvelles saisies.

<sub>Emplacement : 06 afficherFiche (texteOptions, majEtat), PANNEAUX.vie ; 07 vueStats (note de « Options demandées »).</sub>

### P67. Notes entre services : service déduit du nom du profil

- [x] À faire

**Réalisé en alpha 0.73.8.** Réglage « Service des notes » par profil, sous le tableau d'Administration › Profils et droits (clé `services_notes` de Parametres_generaux). Sans réglage : le service des huit profils de départ, sinon celui du premier domaine que le profil peut modifier (`servicesNotesDuProfil`, module 17). Le choix personnel de chacun reste prioritaire. Écart : le réglage est une clé de réglage, pas une colonne de Droits_profils (aucune colonne ajoutée).

**Constat.** Le service auquel une personne appartient pour les notes entre services est déduit du nom de son profil, d'après huit noms fixes. Un profil créé par l'établissement (« Surveillant », « Gestionnaire »…) ne reçoit que les notes adressées à « Tout le monde » tant que chaque personne n'a pas choisi ses services.

**Proposition.** Ajouter aux droits des profils un réglage « Service des notes » ; à défaut, déduire le service du domaine que le profil peut modifier (vie scolaire, infirmerie, intendance…).

**Effort.** Moyen.

**Risque.** Vérifier que chaque profil actuel de Beauregard garde le même service.

<sub>Emplacement : 26 SERVICES_DU_PROFIL, mesServicesNotes ; 17 Droits_profils.</sub>

### P68. Élections : sièges et descriptions des instances écrits dans le code

- [x] À faire

**Réalisé en alpha 0.73.8.** Sièges, description et mots reconnus de chaque instance se règlent sur la page des candidatures des parents (`instancesElections`, module 19) ; les titres et le PDF suivent le nombre réglé. Écarts : le réglage est rangé dans Modeles_documents (clé `_elections`) et non dans Parametres_secretariat, que le droit Secrétariat ne lit pas (le déplacer aurait demandé de changer une règle d'accès) ; il est réservé au Secrétariat et à l'Administration en modification (`peutReglerInstances`), pas au seul droit Discipline.

**Constat.** Pour les élections, le nombre de sièges de chaque instance (2, 3, 2) et leurs descriptions sont fixés dans le code ; la page écrit en plus « pour 2 sièges » et « 2 sièges par classe » en toutes lettres, sans même lire ce nombre. Les instances sont reconnues dans les réponses des familles par trois motifs de texte.

**Proposition.** Ranger sièges, descriptions et mots reconnus dans les réglages du secrétariat, avec les valeurs actuelles par défaut ; utiliser le nombre réglé dans le titre et le PDF.

**Effort.** Moyen.

**Risque.** Faible ; les valeurs par défaut reproduisent l'affichage actuel.

<sub>Emplacement : 19 INSTANCES, candidaturesParents, vueElections ; table Parametres_secretariat.</sub>

### P69. Renommer une classe coupe la série des effectifs d'octobre

- [x] À faire

**Réalisé en alpha 0.73.8.** Les deux solutions sont en place. À l'enregistrement d'Administration › Classes, un libellé court changé emporte les effectifs d'octobre des années passées (`renommerOctobre`, module 20). L'onglet d'octobre a un bouton « Fusionner avec une classe actuelle », avec confirmation (`fusionnerClassesOctobre`, module 07). Rien n'est réuni si les deux libellés ont un effectif la même année ; sans le droit Statistiques en modification, le message renvoie au bouton.

**Constat.** Les effectifs d'octobre sont rangés par libellé court de classe. Si l'administrateur change ce libellé, les années passées restent sous l'ancien nom (rangé parmi les « classes qui n'existent plus ») et l'année en cours repart sous le nouveau. Rien ne permet de les réunir.

**Proposition.** Au renommage d'une classe dans l'administration, renommer aussi ses effectifs d'octobre ; ou proposer dans l'onglet un bouton « Fusionner avec une classe actuelle » pour une ancienne classe.

**Effort.** Moyen.

**Risque.** Une fusion mal choisie mélange deux classes : prévoir une confirmation.

<sub>Emplacement : 07 vueOctobre (valeur, anciennes) ; clé effectifs_octobre_classes ; module 17 (référentiel des classes).</sub>

### P70. En-têtes de l'export FREGATA dispersés dans le code

- [x] À faire

**Réalisé en alpha 0.73.8.** Les en-têtes sont réunis dans `ENTETES_FREGATA` et `ENTETES_RESP_FREGATA` (module 09) ; tout le code, calcul des pensions compris, les lit par cette table (`EF`, `enteteResp`, `REGLEMENT_PRELEVE_FREGATA`). À l'import, un bandeau nomme les colonnes attendues et absentes (`entetesFregataManquants`) ; seules « Nom » et « Date naiss. » bloquent l'import. Reste ouvert (« À compléter ») : les variantes d'export des autres établissements, à ajouter dans cette seule table.

**Constat.** Une trentaine d'en-têtes de l'export FREGATA (« Nom », « Date naiss. », « Code division », « Régime courant », « Resp.Lég1 : tél1 », « Date sortie formation », « RNIE », « INA reçu »…) sont écrits en toutes lettres dans plusieurs parties du code. Si le format de l'export change, il faut les chercher un par un, et un en-tête absent donne simplement des cases vides. Le calcul des pensions lit lui aussi plusieurs colonnes par leur intitulé exact (« Resp.Lég1 : lien resp. », « Règlement », « Resp.Lég1 : Règlement »…) et déduit le prélèvement du seul mot « banque ».

**Proposition.** Regrouper ces en-têtes dans une seule table de correspondance et vérifier à l'import qu'ils sont tous présents, avec un message qui nomme ceux qui manquent. À compléter : les variantes d'export FREGATA rencontrées dans d'autres établissements.

**Effort.** Moyen.

**Risque.** Faible si le banc d'import (test des imports réels) passe avant et après.

<sub>Emplacement : 09 importerFregata, rapprocher, cleFreg, calculerAnomalies, regimeFregata, integrerEleve, carteAnomalies, Fv ; 12 infosPaiement.</sub>

### P71. Effectif pluriannuel : cinq années imposées ; tranches d'âge fixes

- [x] À faire

**Réalisé en alpha 0.73.8.** L'onglet n'affiche que les années qui ont des valeurs ; « Ajouter une année » et ✕ (avec confirmation) ; une année vide n'est plus enregistrée. Les tranches d'âge sont calculées d'après les âges présents (`tranchesAge`). À Beauregard, les années vides déjà affichées disparaissent : c'est l'objet de la proposition.

**Constat.** L'onglet « Effectif pluriannuel » recrée toujours les cinq années précédentes, même vides, et les enregistre ; on peut en ajouter de plus anciennes mais pas en retirer, contrairement à l'onglet d'octobre. Les tranches d'âge de la vue d'ensemble (14 ans et moins à 21 ans et plus) sont aussi fixes.

**Proposition.** N'afficher que les années qui ont des valeurs, plus une ligne « Ajouter une année », avec le même retrait par ✕ que dans l'onglet d'octobre ; calculer les tranches d'âge d'après les âges présents.

**Effort.** Petit.

**Risque.** Faible.

<sub>Emplacement : 07 vuePluriannuel (boucle des cinq années), vueStats (trancheAge, ordreAge).</sub>

### P72. Pensions : trois trimestres aux dates de Beauregard

- [x] À faire

**Réalisé en alpha 0.73.8.** Dans Tarifs, le nom d'une période se modifie, « Ajouter une période » et ✕ ajoutent ou retirent une période ; les remises de stage et les modules suivent. Écarts : une période qui a déjà un lot verrouillé, un avoir ou des saisies ne se renomme ni ne se retire (`periodeUtilisee`), pour ne pas la détacher de ses lots ; le publipostage garde trois champs « Montant du trimestre 1 à 3 » (en ajouter aurait montré des champs vides au pilote).

**Constat.** Les tarifs de départ imposent trois trimestres, de la rentrée au 18 décembre, du 4 janvier au 31 mars et du 1er avril au 30 juin. La page Tarifs ne permet ni d'ajouter une période, ni d'en retirer, ni de la renommer (le nom n'est pas modifiable), et les remises de stage supposent trois trimestres. Le calcul des pensions, lui, sait déjà traiter un nombre quelconque de périodes.

**Proposition.** Rendre le nom modifiable, ajouter « Ajouter une période » et « Retirer », et adapter les remises de stage au nombre de périodes.

**Effort.** Moyen.

**Risque.** Les lots verrouillés et les avoirs portent le nom de la période (« T1 ») : un renommage ne doit pas les détacher de leur période.

<sub>Emplacement : 11 tarifsNeutres, cfgClasse, vueTarifs (rubrique « Trimestres »), enregistrerTarifs.</sub>

### P73. Catalogue des modèles : documents de Beauregard toujours listés

- [x] À faire

**Réalisé en alpha 0.73.8.** Un document sans objet dans l'établissement (cahiers d'internat sans internat, pôle BTS et week-ends sans classe post-bac) n'est plus listé (`CONDITIONS_PDF`, `documentUtile`, module 22). Il reste listé s'il a un modèle personnalisé, et « Afficher tous les documents » montre tout. Tout reste listé à Beauregard.

**Constat.** La page Modèles de documents liste toujours « Cahier internat garçons », « Cahier internat filles », « Cahier internat pôle BTS » et « Présences du week-end », même dans un établissement qui n'a ni ces cahiers ni ces week-ends.

**Proposition.** Donner à chaque document une condition (page visible, cahier configuré) et masquer ceux qui sont sans objet.

**Effort.** Moyen.

**Risque.** Faible ; un document masqué à tort ne pourrait plus être réglé : prévoir « afficher tous les documents ».

<sub>Emplacement : 22 CATALOGUE_PDF, listeModelesHTML.</sub>

### P74. Une aide propre à l'établissement

- [x] À faire

**Réalisé en alpha 0.73.8.** Chapitre « Notre établissement » de l'aide : questions-réponses, contact, lien vers la documentation, saisis dans l'aide elle-même par l'administration (`aideEtab`, `chapitresAide`, module 05). Tout est affiché comme du texte simple ; le lien n'est gardé que s'il est en http(s). Écart : le chapitre est rangé dans la fiche établissement (champ `aide` de la clé `etablissement`), pas dans une clé « aide ». Reste ouvert (« À compléter ») : l'emplacement du cahier des charges et du document « Versions et tests » ; la réponse de l'aide cite le lien de l'établissement quand il est saisi.

**Constat.** Les questions fréquentes sont écrites dans le code. Un établissement ne peut pas y ajouter ses propres consignes (qui prévenir, où sont rangées les pièces numérisées, qui administre le widget). L'aide renvoie à un « cahier des charges » et à un document « Versions et tests » sans dire où ils se trouvent.

**Proposition.** Un chapitre facultatif « Notre établissement », saisi dans l'administration et rangé dans la table des réglages : quelques questions-réponses, le contact de l'administrateur, un lien vers la documentation. À compléter : où se trouvent le cahier des charges et le document « Versions et tests ».

**Effort.** Moyen.

**Risque.** Faible ; le texte saisi doit être affiché comme du texte simple.

<sub>Emplacement : 05 FAQ, vueAide ; table Parametres_generaux (clé « aide »).</sub>

### P75. Week-ends : réservés aux internes post-bac, nuits du vendredi et du samedi

- [x] À faire

**Réalisé en alpha 0.73.8.** Les nuits facturées (vendredi, samedi, dimanche), les classes et les régimes concernés se règlent dans Tarifs (`weekendNuits`, `weekendClasses`, `weekendRegimes` ; `reglagesWE`, `nuitsDuWE`, module 15). Sans réglage : internes des classes post-bac, nuits du vendredi et du samedi ; les pensions de Beauregard sont identiques avant et après sur le banc. Limite : les nuits possibles sont ces trois jours.

**Constat.** La page des présences du week-end ne retient que les internes des classes post-bac, et ne connaît que les nuits du vendredi et du samedi. Un établissement qui facture d'autres nuitées ou d'autres publics ne peut pas s'en servir.

**Proposition.** Régler dans les tarifs le public concerné (classes ou régimes) et les nuits facturées, à côté du prix de la nuitée.

**Effort.** Grand (touche le calcul des pensions et la page des week-ends).

**Risque.** Montants facturés : comparer les pensions de Beauregard avant et après sur le banc.

<sub>Emplacement : 15 etudiantsWE, vendredisAnnee, samediDe, vueWeekends ; 11 tarifs (nuiteeWE).</sub>

---

## 3. Optimisations (rapidité)

### P76. Recherches qui redessinent toute la page à chaque frappe

- [x] À faire

**Réalisé en alpha 0.73.9.** L'aide, l'annuaire, le filtre des lignes d'un tableau de travail et « Modifications » passent par `rechercheVive` (module 02, avec une option « sur place » pour un champ que l'affichage ne refait pas) : la liste est refaite une fois la frappe posée (140 ms), le curseur reste en place. Dans « Modifications », cocher une ligne ne change que le compteur des trois boutons de la sélection et la case « Tout sélectionner » (`majSelection`) ; dans l'annuaire, choisir un élève ne déplace que le surlignage (`surlignerSelection`). La liste des tiers payeurs de la recherche de l'accueil est gardée tant qu'aucune donnée n'a changé (`indexTiers`, module 20) et oubliée au changement de profil. Si des dossiers ont été reçus de Grist depuis l'affichage, l'annuaire et « Modifications » refont la page entière. Écart visible : ces recherches ne filtrent plus à chaque lettre.

**Constat.** Plusieurs champs de recherche redessinent toute la page à chaque caractère tapé : l'aide, l'annuaire des élèves, le filtre des lignes d'un tableau de travail, et « Modifications » (où chaque case cochée redessine aussi tout le tableau). Sur une grande liste, la frappe devient saccadée. Le widget a pourtant déjà un outil qui attend la fin de la frappe et garde le curseur, utilisé par sept autres pages. Dans l'annuaire, choisir un élève redessine aussi toute la liste pour changer la ligne surlignée. La recherche de l'accueil, en mode « tiers payeurs », reparcourt tous les élèves et leurs informations de paiement à chaque lettre.

**Proposition.** Brancher ces champs sur l'outil existant ; dans « Modifications », mettre à jour seulement le compteur et le bouton « Signaler la sélection » quand on coche ; dans l'annuaire, déplacer seulement le surlignage ; pour la recherche des tiers, garder la liste en mémoire jusqu'au prochain rechargement.

**Effort.** Petit.

**Risque.** Faible ; l'outil est déjà éprouvé ailleurs.

<sub>Emplacement : 05 vueAide (#aide-recherche) ; 06 vueEleves, afficherListe, choisir ; 08 vueTableau (tab-recherche), remplirCorps ; 10 vueModifs (#m-recherche, [data-sel], #m-tout) ; 20 brancherRecherche, resultatsRecherche, indexTiers ; 02 rechercheVive.</sub>

### P77. Rapprochement FREGATA recalculé à chaque affichage

- [x] À faire

**Réalisé en alpha 0.73.9.** `calculerAnomalies` (module 09) garde son résultat. Il est refait dès que l'export, les décisions, les élèves, les classes, la date de rentrée ou la version des données (`versionDonnees`, module 05) ont changé, et oublié par `chargerFregata`, `chargerSuivi`, `recalculer` et au changement de profil. La page FREGATA, « Modifications » et la tuile de l'accueil lisent le même résultat ; le compteur `S._aTraiter` n'a plus de remise à zéro à part. Le risque cité est couvert par `banc/t33` et `banc/t36` : le résultat gardé est comparé à un calcul direct après une décision, un import, une écriture, « ↶ Annuler », des dossiers reçus de Grist et un réglage.

**Constat.** Le rapprochement entre l'export FREGATA et les dossiers (comparaison de tous les champs, des responsables, recherche des noms proches) est refait entièrement trois fois à chaque affichage de la page FREGATA, et à chaque redessin de « Modifications » (donc à chaque frappe et à chaque case cochée) pour afficher le nombre d'anomalies restantes.

**Proposition.** Garder le résultat en mémoire tant que l'export, les décisions et les élèves n'ont pas changé, comme le fait déjà le compteur de l'accueil, et l'oublier au rechargement de ces données.

**Effort.** Petit.

**Risque.** Un oubli de remise à zéro afficherait des anomalies périmées : tester après chaque décision et chaque import.

<sub>Emplacement : 09 vueFregata, mouvementsEnAttente, calculerAnomalies, chargerFregata, chargerSuivi, recalculer ; 10 vueModifs (restant) ; modèle : S._aTraiter (05).</sub>

### P78. Données chargées pour rien à l'ouverture de certaines pages

- [x] À faire

**Réalisé en alpha 0.73.9.** `PAGE_CHARGE` (module 20) ne charge plus la vie scolaire pour « Autorisations » et « Options », ni l'infirmerie pour les maîtres au pair, ni aucune des trois tables pour les candidatures des parents. Le chargement est séparé en `chargerCandidaturesSeules` et `chargerInfirmerie` (module 19). Écart : `chargerCandidatures` est gardée, mais le widget ne l'appelle plus ; elle ne sert qu'aux essais du banc (comme `LECTURES_COMPOSEES` et `noterFait`).

**Constat.** À l'ouverture des pages « Autorisations » et « Options », le widget charge la table de la vie scolaire, qu'elles n'utilisent pas. Pour la page des maîtres au pair, il charge aussi les deux tables de l'infirmerie ; pour les élections, trois tables dont aucune ne sert.

**Proposition.** Retirer ces chargements, et séparer le chargement des candidatures de celui de l'infirmerie.

**Effort.** Petit.

**Risque.** Vérifier qu'aucune fonction appelée par ces pages ne lit ces tables (sinon la page s'afficherait vide).

<sub>Emplacement : 20 PAGE_CHARGE (autorisations, options, map, elections) ; 19 chargerCandidatures.</sub>

### P79. Administration et « Mon accès » : tables lues une à une et relues

- [x] À faire

**Réalisé en alpha 0.73.9, avec une réserve.** « Mon accès », l'onglet « Données et RGPD » et l'aperçu d'une restauration demandent leurs tables en même temps. Les deux tables des règles de Grist sont lues une fois par affichage (`lireTablesRegles`, module 17), et seulement par les onglets qui s'en servent (Installation, Règles Grist, Liste de mise en place). Changer le filtre du journal des consultations ne refait que son tableau (`journalConsultHTML`, module 20) ; les lignes gardées pour cela sont oubliées au changement de profil. Réserve : `chargerProfil` n'est pas modifié (ses lectures dépendent les unes des autres, aucune n'est faite deux fois), et `etapesDemarrage` garde ses trois attentes à la suite ; elle ne lit plus les règles qu'une fois.

**Constat.** La page « Mon accès » lit une trentaine de tables l'une après l'autre, seulement pour savoir si elles sont lisibles et compter leurs lignes. L'onglet « Données et RGPD » en lit quatorze de la même façon à chaque affichage, même quand on change seulement le filtre du journal ; l'aperçu d'une restauration fait de même. L'administration relit aussi les deux tables où Grist range ses règles d'accès à chaque affichage, même pour un clic sur ↑ ou ↓ dans la liste des classes, puis l'onglet « Règles Grist » les relit encore.

**Proposition.** Lancer ces lectures en même temps plutôt qu'une à une ; garder le résultat le temps de l'onglet et ne refiltrer que le journal quand le filtre change ; ne lire les règles qu'une fois par affichage, et seulement dans les onglets qui en ont besoin. (Le contenu des règles d'accès n'est pas en cause ici : il est traité à part.)

**Effort.** Petit.

**Risque.** Faible : aucune donnée n'est modifiée.

<sub>Emplacement : 17 vueAcces, vueAdmin, etatRegles, chargerProfil ; 20 ongletDonnees, brancherDonnees (#jc-filtre), apercuRestauration, verifierRegles, etapesDemarrage.</sub>

### P80. La liste des tableaux relit Grist à chaque frappe, tri ou dossier

- [x] À faire

**Réalisé en alpha 0.73.9.** Les deux tables ne sont relues qu'à l'entrée dans la page (et à tout affichage demandé par le widget : synchronisation, « ↶ Annuler ») et après un enregistrement (dossier créé, renommé, coloré ou supprimé, tableau rangé). La recherche, le tri, l'ouverture d'un dossier et la demande de confirmation redessinent la page à partir de la mémoire (`redessinerTableaux`, module 08) ; la liste des dossiers est calculée une fois par affichage. Conséquence annoncée par la proposition, notée dans le guide : un tableau créé entre-temps par une autre personne apparaît au retour sur la page.

**Constat.** La page des tableaux de travail relit entièrement deux tables à chaque affichage, y compris quand on tape dans la recherche, change le tri ou ouvre un dossier. Pendant l'affichage, la liste des dossiers est aussi recalculée pour chaque carte.

**Proposition.** Ne relire qu'à l'entrée dans la page et après un enregistrement ; pour la recherche, le tri et les dossiers, redessiner à partir de ce qui est déjà en mémoire ; calculer la liste des dossiers une fois par affichage.

**Effort.** Petit.

**Risque.** Les tableaux partagés par un collègue entre-temps n'apparaissent qu'en revenant sur la page.

<sub>Emplacement : 08 vueTableaux (chargerTableaux, carteDossier, nbSous), tousDossiers, tableauxSous.</sub>

### P81. Enregistrer les effectifs d'octobre réécrit aussi l'historique mensuel

- [x] À faire

**Réalisé en alpha 0.73.9.** La seconde écriture est supprimée (module 07). Vérifié d'abord, comme le demandait la rubrique Risque : elle renvoyait l'historique tel quel et ne changeait la ligne que pour en ôter l'année en cours, que rien n'affiche. Écarts visibles : un seul « ↶ Annuler » défait l'enregistrement (il en fallait deux) ; la ligne `effectifs_historiques` n'est plus créée vide quand elle manque.

**Constat.** Après avoir enregistré les effectifs d'octobre, le widget réécrit aussi l'historique mensuel, que cet onglet ne modifie jamais : une seconde écriture inutile, avec ses vérifications.

**Proposition.** Supprimer cette seconde écriture, ou ne la faire que si l'historique n'existe pas encore.

**Effort.** Petit.

**Risque.** Vérifier d'abord pourquoi elle a été ajoutée (par exemple pour retirer l'année en cours de l'historique : la ligne écrite exclut cette année).

<sub>Emplacement : 07 vueOctobre (bouton oct-enregistrer, paramEcrire('effectifs_historiques')).</sub>

### P82. Ancien import FREGATA copié dans la corbeille, mais pas toujours

- [x] À faire

**Jusqu'à l'alpha 0.73.12 : non réalisé, constat dépassé, décision à prendre.** Depuis l'alpha 0.73.2 (lot 3), les colonnes nouvelles sont ajoutées d'abord, à part : l'ancien import va toujours à la corbeille et l'import s'annule toujours. Le comportement ne dépend donc plus du fichier. Seul gain réalisé en alpha 0.73.9 : `importerFregata` transmet l'ancien import, qu'il vient de lire, comme état d'avant (`opts.avant`) : la table est lue 2 fois au lieu de 3, corbeille et « ↶ Annuler » inchangés. Remplacer les lignes sans copie dans la corbeille n'est pas fait : l'import ne serait plus annulable ni restaurable, et le texte « qui ira dans la corbeille » deviendrait faux. C'est un changement visible, donc une décision du propriétaire ; il suffirait de passer `{ sansCorbeille: true, sansAnnulation: true }` dans `importerFregata`.

**Décidé le 8 décembre 2026 :** l'ancien import n'est plus copié dans la corbeille ; en contrepartie, un import FREGATA ne s'annule plus par « ↶ Annuler » : en cas d'erreur, on réimporte le bon fichier.

**Réalisé en alpha 0.73.13.** `importerFregata` (module 09) remplace les lignes par `appliquerActions(actions, { sansCorbeille: true, sansAnnulation: true })` ; l'état d'avant (`lue`, passé à `opts.avant` depuis P89) n'est plus transmis. Les colonnes nouvelles sont toujours ajoutées d'abord, à part, et les contrôles du fichier ne changent pas (en-têtes requis, fichier trop court à confirmer, colonnes absentes signalées). La page le dit avant l'import, sur sa propre ligne sous le bouton (`#f-definitif`, « Avant d'importer : » suivi de `MSG_IMPORT_DEFINITIF`, ou de `MSG_PREMIER_IMPORT_DEFINITIF` avant le premier import) ; la confirmation d'un fichier trop court porte `MSG_IMPORT_DEFINITIF` au lieu de « (qui ira dans la corbeille) » ; le message de fin ajoute « · « ↶ Annuler » ne défait pas un import » ; la question sec01 de l'aide le dit. Aucune confirmation par clic n'est ajoutée à chaque import (à décider si on la veut : le mécanisme `S.fregAttente` pourrait la porter quand un import est en place). Vérifié par `t40` (second import : corbeille +0 au lieu de +205, aucune annulation proposée, même contenu et mêmes refus) ; `t36` adapté.

**Constat.** À chaque nouvel import FREGATA, l'ancien est remplacé. Quand l'export n'apporte pas de colonne nouvelle, toutes les lignes de l'ancien import sont copiées une à une dans la corbeille et l'import peut être annulé par « ↶ Annuler ». Quand une colonne nouvelle apparaît, rien n'est copié et l'import ne s'annule pas. Le comportement dépend donc du fichier, et la corbeille grossit d'un export entier à chaque import.

**Proposition.** Choisir un seul comportement, par exemple : ajouter d'abord les colonnes nouvelles, puis remplacer les lignes sans copie dans la corbeille (l'export d'origine reste disponible dans FREGATA).

**Effort.** Petit.

**Risque.** Sans copie, un import erroné ne s'annule plus : il faut alors réimporter le bon fichier.

<sub>Emplacement : 09 importerFregata ; 02 appliquerActions ; 20 executerSuivi, HORS_CORBEILLE.</sub>

### P83. Cahiers, week-ends, infirmerie : mêmes calculs refaits pour chaque élève

- [x] À faire

**Réalisé en alpha 0.73.9.** Cahiers : chaque élève est testé directement (`dansPublic`, module 15). Week-ends : les nuits « à l'année » sont gardées tant que les réglages sont les mêmes (`nuitsAnneeWE`), et les nuits de chaque étudiant sont calculées une fois par affichage (`bilanNuits`, qui remplace `nuitsAVenir`). Infirmerie : les notes du carnet sont rangées par élève à la lecture (`carnetParDossier`, module 19), et la fiche santé est calculée une fois par élève et par affichage. En plus de la proposition : les tuiles de l'accueil calculent les fiches santé une fois par affichage (`santesInscrits`, module 05), au lieu de jusqu'à quatre fois par inscrit.

**Constat.** Plusieurs pages refont pour chaque élève un calcul qui ne dépend que de la page :
- cahiers d'internat : la liste des internes garçons, filles ou post-bac est recalculée pour chaque élève testé ;
- week-ends : la liste des vendredis de l'année est reconstruite environ six fois par étudiant et par affichage ;
- infirmerie : les notes du carnet sont recherchées dans tout le carnet pour chaque élève, et la fiche santé de chaque élève est recalculée plusieurs fois par affichage.

**Proposition.** Calculer une fois par affichage les listes d'internes, la liste des vendredis, les nuits de chaque étudiant, la fiche santé de chaque élève, et ranger les notes du carnet par élève au chargement.

**Effort.** Petit.

**Risque.** Faible ; comparer les nombres affichés (tuiles, compteurs) avant et après.

<sub>Emplacement : 15 CAHIERS, elevesPublic, vueCahiers, vendredisAnnee, nuitsEleve, nuitsNonIntegrees, nuitsAVenir, vueWeekends ; 19 notesDe, suiviParticulier, sante, vueInfirmerie, chargerCandidatures.</sub>

### P84. Publipostage : mêmes calculs refaits à chaque champ et à chaque lien

- [x] À faire

**Réalisé en alpha 0.73.9.** L'empreinte de l'index des champs est calculée une fois par traitement (`avecIndexTenu`, module 23), et non plus pour chaque champ. Dans la fenêtre des courriels, l'objet et le texte de chaque destinataire sont préparés une fois (`mailsPrepares`) ; les champs du mode groupé ne refont que les liens des lots (`majLiensLots`). Les textes préparés sont refaits si les données ont changé pendant que la fenêtre est ouverte, et oubliés au changement de profil.

**Constat.** Dans le publipostage, la liste des champs disponibles vérifie si elle est à jour en recalculant une longue empreinte (droits, tableaux, colonnes, formulaire) pour chaque champ remplacé, chaque vérification pendant la frappe et chaque puce. Dans la fenêtre des courriels, le texte de chaque destinataire est calculé deux fois, puis tous les liens sont refaits à chaque lettre tapée dans l'objet ou le message groupé.

**Proposition.** Calculer l'empreinte une fois par affichage (ou seulement quand ces données sont rechargées) ; dans la fenêtre des courriels, préparer une fois la liste des destinataires, objets et textes, et ne refaire que les liens du mode groupé quand ses champs changent.

**Effort.** Petit.

**Risque.** Faible.

<sub>Emplacement : 23 indexChamps, champDeJeton, remplirPubli, verifChampsHTML, modaleMailsPubli, brancherMailsPubli (majLiens).</sub>

### P85. Pensions : tous les calculs refaits à chaque frappe ou clic

- [x] À faire

**Réalisé en alpha 0.73.9.** Table « trimestre et élève → montant figé » attachée à la liste des verrous (`fige`, module 12) ; la recherche attend la fin de la frappe (`rechercheVive`) ; le bilan calcule une fois le lot de chaque élève par trimestre (`statsPension`). Écart avec la proposition : rien n'est gardé « jusqu'au prochain chargement ». La liste des pensions calculées est passée par le geste lui-même (`vuePension(reprise)`, `filtrer`) quand la page se redessine pour un filtre, la recherche, une période, un lot, un onglet, une demande de confirmation ou la fenêtre « Détail » ; elle n'est reprise que si rien n'a changé (`clePension` : version des données, jour, listes lues, profil, droits). Tout autre affichage recalcule. La rubrique Risque est couverte par `banc/t36` : page identique à la lettre à un affichage complet, exports CSV et PDF comparés après des gestes de filtre, tout recalculé après un tarif changé ou des dossiers reçus. Restent recalculés à chaque clic, parce qu'ils n'ont pas accès à cette liste : les onglets et filtres de la page Avoirs (module 21) et la confirmation « Revenir au calcul automatique » de la fenêtre « Détail ».

**Constat.** À chaque affichage de la page Pensions, le widget recalcule la pension de chaque élève, le rapprochement avec FREGATA et les propositions d'avoirs. Or la recherche « Élève ou tiers payeur… » redessine toute la page à chaque lettre tapée, et chaque filtre aussi. Pour savoir si un montant est déjà facturé, le widget parcourt tous les lots verrouillés, pour chaque élève et chaque trimestre. Le bilan statistique refait les mêmes calculs pour chaque case de son tableau.

**Proposition.** Garder les calculs en mémoire jusqu'au prochain chargement ou enregistrement ; faire attendre la fin de la frappe à la recherche (voir P76) ; construire une fois, au chargement des lots, une table « trimestre et élève → montant facturé » ; dans le bilan, calculer une fois le lot de chaque élève pour chaque trimestre.

**Effort.** Moyen.

**Risque.** Montants facturés : comparer écran, PDF et CSV avant et après sur le banc. Un oubli de remise à zéro afficherait un montant périmé.

<sub>Emplacement : 12 vuePension (construction de base, garderFocus('#p-recherche')), chargerVerrous, fige, tableauVerrouille, statsPension.</sub>

### P86. Saisie en série : toute la table relue après chaque case

- [x] À faire

**Réalisé en alpha 0.73.9, la lecture d'avant écriture étant gardée.** Après l'écriture, la copie en mémoire reçoit la valeur envoyée et le numéro de ligne rendu par Grist, sans relecture : vie scolaire et week-ends (module 15), dossier scolaire et examens (modules 24 et 25, `ecrireDsc`), membres du conseil de discipline (module 18). Une case de vie scolaire ou de week-end lit la table 1 fois au lieu de 2 ou 3 (la lecture d'avant écriture sert aussi d'état d'avant pour « ↶ Annuler », voir P89). Garde-fous, ajoutés après relecture : vie scolaire et week-ends, la copie n'est mise à jour sans relecture que si l'écriture a été seule à toucher la table ; deux saisies qui se chevauchent relisent comme avant. Dossier scolaire : la table est lue avant d'écrire une pièce ou une date limite (`lireAvantDsc`), pour ne pas créer une ligne qu'une autre personne vient de créer ; une pièce créée coûte donc 1 lecture comme avant, une pièce modifiée ou retirée 1 au lieu de 2 ; la copie est relue dès qu'elle a plus de 30 secondes. Au premier enregistrement de la session et quand le compte n'est pas reconnu, la table est relue après chaque écriture, comme avant (voir P139). Écart assumé : une ligne supprimée entre-temps par une autre personne est recréée, au lieu du message « Enregistrement impossible ». Conseil de discipline : la liste des membres est relue à l'ouverture de la page, après un ajout et après un retrait. Garde-fous ajoutés après une seconde relecture : chaque lecture du dossier scolaire, de la vie scolaire et des week-ends construit sa copie à part et la pose en une fois à son arrivée, la plus récente l'emportant (`ordreLectures`, module 02) ; deux lectures qui se chevauchaient remplissaient la même copie (pièce annexe rangée deux fois, nuit décochée restée cochée), défaut plus ancien que le groupe, mais qu'une mise à jour sans relecture ne corrigeait plus. Une copie vide venue d'une lecture échouée n'est pas datée : l'écriture suivante relit la table. Quand la lecture d'avant écriture reste sans réponse alors que la table existe (demande perdue), rien n'est écrit et une erreur le dit, au lieu d'écrire d'après une copie vide (seconde ligne pour la même pièce, le même élève ou les dates limites) ; quand la table est absente de la liste des tables (pas installée, ou masquée à ce profil), l'écriture est tentée comme avant et Grist répond (`arreterSansLecture`, module 02). Restent ouverts : P139, P140, P141.

**Constat.** Plusieurs pages relisent entièrement leur table après chaque petite écriture, puis redessinent toute la page :
- vie scolaire et week-ends : chaque chambre, remarque ou nuit cochée entraîne deux lectures complètes de la table ; cocher 40 étudiants en fait 80 ;
- dossier scolaire et examens : chaque pièce enregistrée, y compris dans la saisie en série (« Entrée : élève suivant »), relit tout le dossier scolaire ;
- conseil de discipline : chaque case d'un membre relit trois tables.

**Proposition.** Après l'écriture, mettre à jour la copie en mémoire avec la valeur envoyée et le numéro de ligne renvoyé par Grist ; ne relire qu'à l'ouverture de la page, après une erreur, ou quand Grist signale un changement. Même démarche que P89.

**Effort.** Moyen.

**Risque.** Une mise à jour locale fausse afficherait une valeur non enregistrée : relire en cas d'échec. Les saisies d'un collègue n'apparaissent qu'à la relecture suivante.

<sub>Emplacement : 15 majVieScolaire, majWeekend, chargerVieScolaire, chargerWeekends ; 24 enregistrerPiece, enregistrerPop, apresAnnexe ; 25 majDonneesExamen, enregistrerDateLimite ; 18 vueDiscipline (agir, data-mem).</sub>

### P87. Chiffres des tuiles recalculés à chaque affichage de l'accueil

- [x] À faire

**Réalisé en alpha 0.73.9.** La liste des tuiles est une constante hors de `vueMenu` (`TUILES`, module 05). Les trois chiffres coûteux (dossiers scolaires complets, dossiers d'examen complets, dossiers de santé incomplets) et les trois dernières modifications sont gardés (`garder`, `chiffresGardes`) tant que la version des données (`versionDonnees`), le jour, le compte, le profil, les droits et les listes lues sont les mêmes ; ils sont oubliés au changement de profil. Les autres chiffres, simples comptages, sont refaits à chaque affichage ; celui de FREGATA passe par P77. Un point à relire par le propriétaire : la relecture des notes entre services, toutes les 90 secondes, n'avance plus la version des données (`lectureSansEffet`). C'est sûr tant qu'aucun résultat gardé ne lit les notes ; la condition est écrite dans le code et dans `docs/DOCUMENTATION_CODE.md`.

**Constat.** À chaque affichage de l'accueil, le widget reconstruit les 24 tuiles et recalcule leurs chiffres : bilan du dossier scolaire de chaque inscrit, bilan d'examen de chaque candidat, pièces d'infirmerie, anomalies FREGATA, changements importants. Or l'accueil est redessiné après le préchargement, à chaque envoi de données par Grist et, pour la carte des notes, toutes les 90 secondes.

**Proposition.** Garder les chiffres en mémoire et ne les recalculer que lorsque les données changent ; sortir la liste des tuiles de la fonction d'affichage.

**Effort.** Moyen.

**Risque.** Un chiffre pourrait rester périmé si un chargement oublie de vider la mémoire.

<sub>Emplacement : 05 vueMenu (table T, chiffreDe, tuile, derniers), aTraiter ; recalculer et chargeurs de chapitre.</sub>

### P88. Effectif à une date : corrections recherchées une à une

- [x] À faire

**Réalisé en alpha 0.73.9.** Index « dossier et colonne → correction » attaché à la liste des corrections (`indexCorrections`, pour `correctionDe`, module 12). Les effectifs sont gardés date par date (`effectifAu`, module 06) tant que les élèves, les corrections, la date de rentrée, les colonnes et la version des données sont les mêmes ; le tableau des effectifs et l'onglet « Effectif pluriannuel » (`effectifsMensuelsEnCours`) s'en servent. L'onglet d'octobre compte l'effectif à une seule date (`photoAu`) : il profite de l'index, sans rien garder. Le risque cité est couvert par `banc/t33` et `banc/t36` : effectifs comparés au calcul direct, à 14 dates, après chaque sorte de changement.

**Constat.** Pour calculer l'effectif à une date, le widget cherche deux fois par élève, dans toute la liste des corrections, celle qui le concerne. Le tableau des effectifs fait ce calcul une fois pour la date choisie puis une fois par mois écoulé ; les onglets d'octobre et pluriannuel refont les douze mois à chaque redessin.

**Proposition.** Construire une seule fois, à la lecture des corrections, un index « dossier et colonne → correction », et garder les effectifs de fin de mois tant que les corrections n'ont pas changé.

**Effort.** Moyen.

**Risque.** Les effectifs sont un chiffre officiel : comparer les résultats avant et après sur le banc (test des effectifs).

<sub>Emplacement : 06 photoAu, effectifAu, vueEffectifs ; 07 effectifsMensuelsEnCours ; 12 correctionDe.</sub>

### P89. Chaque enregistrement relit des tables entières

- [x] À faire

**Réalisé en alpha 0.73.9, avec deux réserves.** Après un enregistrement, chaque chargeur ne relit que les tables touchées (`rechargerTables`) ; pour les quatre tables de suivi, `chargerSuivi({ touchees })` reçoit la liste des tables touchées (`tablesSuiviDe`) et n'en tire qu'une chose : le journal des modifications, seule table lourde, n'est relu que s'il a été touché (il ne l'est plus après une décision FREGATA, ni après une candidature de maître au pair classée ou rouverte). Première réserve : les décisions, les corrections et les élèves hors démarche sont relus après chaque enregistrement, comme avant. Le widget choisit d'après ces copies entre créer et modifier une ligne ; quand seules les tables touchées étaient relues (premier état du groupe, non publié), une correction, une décision ou un élève sans dossier saisi entre-temps par une autre personne était créé une seconde fois. Pour la même raison, `integrerEleve` relit les quatre tables avant de numéroter un élève sans dossier. Les colonnes des tables de suivi sont vérifiées dans la description des tables (`colonnesDecrites`, module 09) et ajoutées en un seul appel. `executerSuivi` (module 20) ne lit une table que si son état d'avant sert, et accepte la table que l'appelant vient de lire pour cet enregistrement (`opts.avant` : réglages, vie scolaire, week-ends, fiche santé, données d'examen, dossier scolaire, import FREGATA). Seconde réserve : l'état d'avant n'est jamais pris dans les données déjà chargées. La mémoire du widget peut dater de la saisie d'une autre personne, et « ↶ Annuler » remettrait alors une valeur fausse. Ne lire que les lignes concernées est impossible : le widget ne lit que des tables entières. Corriger une case d'un tableau de travail (`enregistrerValeur`) lit donc toujours toute la table des valeurs avant d'écrire ; de même une case d'un membre du conseil de discipline lit encore sa table. L'unification de l'intendance (module 13) est modifiée de la même façon, mais n'a pas d'essai au banc.

**Constat.** Pour pouvoir annuler, chaque modification relit d'abord en entier la table concernée : corriger une case d'un tableau de travail télécharge toutes les cases de tous les tableaux. Après chaque correction ou décision (par exemple « Laisser tel quel »), le widget relit aussi en entier quatre tables de suivi, dont le journal, qui ne fait que grossir. La vérification des tables de suivi lit tout le journal pour contrôler la présence de quatre colonnes, puis ajoute chaque colonne manquante par un appel séparé.

**Proposition.** Prendre l'état d'avant dans les données déjà chargées quand la table a un chargeur connu, sinon ne lire que les lignes concernées, et ne relire toute la table qu'en dernier recours ; ne relire que les tables touchées par l'enregistrement ; vérifier les colonnes dans la description des tables plutôt qu'en lisant leurs lignes, et les ajouter en un seul appel.

**Effort.** Moyen.

**Risque.** « ↶ Annuler » et la corbeille reposent sur l'état d'avant : un état d'avant incomplet rendrait une annulation fausse. À tester sur le banc des écritures.

<sub>Emplacement : 20 executerSuivi (lecture « avant »), inverser, CHARGEUR_TABLE ; 08 enregistrerValeur ; 09 executer, decider, annulerDecision, chargerSuivi, assurerTablesSuivi ; 10 annulerCorrection ; 28 chargerColonnesForm (modèle).</sub>

### P90. Dossier scolaire : état de chaque pièce calculé plusieurs fois

- [x] À faire

**Réalisé en alpha 0.73.9.** L'état de chaque pièce est calculé une fois par élève et par affichage (`etatDe` dans `vueDossier`, repris par `bilanEleve(e, pieces, etatDe)`, module 24) ; le bilan de la classe, les compteurs des intercalaires, les en-têtes et les cases le relisent. Écart : l'export CSV et le PDF, faits plus tard au clic, recalculent.

**Constat.** Dans la page du dossier scolaire, l'état d'une même pièce pour un même élève est recalculé pour le bilan de la classe, pour le compteur de chaque intercalaire (le compteur « Toutes les classes » refait le bilan de tous les inscrits, puis encore une fois classe par classe), pour les en-têtes de colonnes, les cases et l'export.

**Proposition.** Calculer l'état de chaque pièce une fois par affichage, et en tirer les bilans et les compteurs.

**Effort.** Moyen.

**Risque.** Faible ; comparer les compteurs avant et après.

<sub>Emplacement : 24 vueDossier, bilanEleve, etatPiece, nbComplet.</sub>

### P91. Vue d'ensemble des statistiques : tout est recalculé pour ouvrir une liste

- [x] À faire

**Réalisé en alpha 0.73.9.** Ouvrir une liste, la fermer ou changer son ordre ne redessine que le bloc de la liste (`dessinerListe`, `#stat-liste`, module 07) ; l'adresse est analysée une fois par élève ; les mois sont triés d'après une clé calculée avant le tri. La page entière est refaite si les données ont été remplacées depuis l'affichage.

**Constat.** Chaque clic sur une tuile, sur « Fermer » ou sur l'ordre de tri refait les dix listes et la vingtaine de graphiques. L'adresse de chaque élève est analysée trois fois (région, département, commune). Le tri « Démissions par mois » recherche un élève à chaque comparaison.

**Proposition.** Ne redessiner que le bloc de la liste ; analyser l'adresse une fois par élève ; trier les mois d'après une clé calculée avant le tri.

**Effort.** Moyen.

**Risque.** Faible.

<sub>Emplacement : 07 vueStats (LISTES, branchement data-liste), listeStat.</sub>

### P92. Formulaire : correspondance recalculée plusieurs fois par affichage

- [x] À faire

**Réalisé en alpha 0.73.9, sans l'indicateur « modifié ».** La correspondance est calculée une fois par affichage (`calculerCorrespondance`, `_resolusAffichage`, module 28) et chaque motif de colonne est préparé une seule fois (`motifColonne`, module 20). L'indicateur « modifié » n'est pas fait : il resterait vrai après une modification défaite à la main (bouton « Enregistrer » actif à tort), pour un gain nul (la comparaison exacte coûte 0,004 ms). L'écran est toujours redessiné en entier à chaque clic ; seul son calcul est allégé.

**Constat.** Dans Administration › Formulaire, chaque clic redessine tout l'écran ; la correspondance entre les informations et les colonnes de la démarche y est recalculée cinq fois, et chaque recherche de colonne reconstruit son motif. La détection des changements non enregistrés compare deux copies complètes du réglage.

**Proposition.** Calculer la correspondance une fois par affichage, préparer chaque motif une seule fois, et tenir un simple indicateur « modifié ».

**Effort.** Moyen.

**Risque.** L'indicateur « modifié » doit être remis à zéro à chaque enregistrement et à chaque abandon.

<sub>Emplacement : 28 formulaireHTML, protegeesHTML, colonnesProtegees, resoudreFormulaire, motifColonne, dessinerFormulaire.</sub>

### P93. Courriers : la taille du texte cherchée par essais coûteux

- [x] À faire

**Réalisé en alpha 0.73.9.** Les valeurs sont calculées une fois par destinataire, les essais se font dans un seul document (`documentEssai`, module 18) et la taille se trouve en quatre essais au plus (`tailleQuiTient`). Écart : la recherche ne part pas du milieu de l'intervalle mais de la taille d'origine, puis de la suivante (les deux cas courants, autant d'essais qu'avant), puis du milieu de ce qui reste. La taille trouvée est la même qu'avant dans tous les cas (vérifié dans `banc/t34`).

**Constat.** Pour qu'une convocation, une notification ou un courrier du publipostage tienne sur une page, le widget le fabrique jusqu'à six fois en réduisant la taille du texte, avec un nouveau document à chaque essai. Dans le publipostage, chaque essai recalcule aussi toutes les valeurs du destinataire, dont sa pension : jusqu'à sept calculs de pension par destinataire.

**Proposition.** Calculer les valeurs une fois par destinataire, réutiliser un seul document d'essai, et chercher la bonne taille en moins d'essais (en partant du milieu de l'intervalle).

**Effort.** Moyen.

**Risque.** Le rendu doit rester identique : comparer quelques courriers avant et après. Se combine avec P104.

<sub>Emplacement : 23 docCourriers, pageCourrier, varsPubli ; 18 pdfConvocations, pdfNotifications.</sub>

### P94. Surveillance de la page relancée à chaque petite modification

- [x] À faire

**Réalisé en alpha 0.73.9, sans regroupement par image.** Une seule surveillance de la page (`surveillerVue`, module 04), qui ne traite que ce qui vient d'être ajouté ou modifié ; le profil est appliqué une fois par affichage (`avecProfil`, module 19) ; `vueTableaux` est déclarée une fois. « Au plus un passage par image affichée » n'est pas fait : un délai laisserait un instant des boutons d'écriture actifs en consultation seule. Le passage reste dans la microtâche qui suit la modification. Écart visible : une commande d'écriture que le code réactive est regrisée aussitôt (avant : à la modification suivante de la page). Le test des profils (`t3_profils`) donne les mêmes profils, les mêmes pages et les mêmes refus de Grist que la version précédente.

**Constat.** Le widget surveille la zone de la page : à chaque modification, même minime (résultats d'une recherche, bulle, ligne ajoutée), il reparcourt tous les boutons de la page pour griser ceux d'écriture et prépare de nouveau les tris de tous les tableaux. Un second dispositif surveille la même zone pour le fil d'Ariane. Pour l'administration, la corbeille et la liste des tableaux, le profil est en plus appliqué deux fois à chaque affichage (une fois par la page elle-même, une fois par l'affichage commun ; la liste des tableaux est même déclarée deux fois).

**Proposition.** Regrouper ces passages (au plus un par image affichée), ne traiter que ce qui vient d'être ajouté, et réunir les deux surveillances en une ; n'appliquer le profil qu'une fois par affichage.

**Effort.** Moyen.

**Risque.** Cette surveillance grise les boutons des parties redessinées sans changer de page : une erreur laisserait des boutons actifs en consultation seule. Repasser le test des profils.

<sub>Emplacement : 30 MutationObserver en tête de module (verrouillerLecture, preparerTris) ; 04 poserFil et son observateur, rendre ; 19 lignes avecProfil (vueTableaux en double, vueAdmin, vueCorbeille).</sub>

---

## 4. Réorganisation du code

### P95. Numéro de version écrit à cinq endroits

- [x] À faire

**Réalisé en alpha 0.73.10.** Le numéro ne s'écrit plus qu'à un endroit, la constante `VERSION_WIDGET` du module 01. La première ligne de `00_en_tete.js` et le commentaire de tête de `src/widget.html` portent la marque `{VERSION_WIDGET}`, que `construire.js` remplace par le numéro dans `dist/` et `index.html`. La construction s'arrête si la constante manque ou est déclarée deux fois, si une autre mention « Gestion des élèves <version> » des sources ne concorde pas, ou si la première ligne de `README.md` ou de `LISEZ-MOI.txt` annonce une autre série (« alpha 0.73 »). Écart avec la proposition : ces deux fichiers gardent leur titre écrit à la main, mais seulement pour la série (à changer à l'alpha 0.74, pas à chaque publication d'essai). `banc/fichiers.js` signale la marque ; aucun test ne lisait la version ailleurs.

**Constat.** La version figure dans la première ligne du module 00, dans la constante de version du module 01, dans le commentaire de `src/widget.html`, dans le titre de `README.md` et dans `LISEZ-MOI.txt`. Le script d'assemblage la lit dans le module 00 pour son message, sans vérifier que les autres concordent. Aujourd'hui, ces cinq endroits disent encore « alpha 0.72 ».

**Proposition.** Une seule source (la constante du module 01 ou `package.json`) ; le script d'assemblage écrit l'en-tête et le commentaire HTML dans `dist/`, et s'arrête si les sources ne concordent pas.

**Effort.** Petit.

**Risque.** Faible ; vérifier que le banc ne lit pas la version à un endroit supprimé.

<sub>Emplacement : 00_en_tete.js ; 01 VERSION_WIDGET ; src/widget.html (ligne 1) ; construire.js ; README.md ; LISEZ-MOI.txt.</sub>

### P96. Petits restes à nettoyer dans le module 01

- [x] À faire

**Réalisé en alpha 0.73.10.** Les deux commentaires orphelins de la liste des régimes connus sont retirés, et un commentaire dit que cette liste et `REGIME_MAP` ne servent que de secours tant qu'aucun régime n'est enregistré. Les fichiers 11 à 30 sont renommés pour que leur numéro de section égale leur rang (`11_section_11_…` à `30_section_30_connexion_a_grist.js`), les sous-sections du module 20 passent de « 21.x » à « 20.x », et les renvois « module N » des commentaires suivent le rang. `construire.js` n'a pas changé (même ordre de tri) ; `decouper.js` redonne les noms de `src/js`.

**Constat.** La ligne de la liste des régimes connus porte deux commentaires orphelins (« date d'effet d'une simple correction de saisie », « une entrée en formation après cette date ») qui décrivaient des constantes disparues. Cette liste et le régime « Maître au pair » ne servent plus que de secours quand aucun régime n'est enregistré, sans que ce soit dit. Les fichiers 27, 29 et 30 portent des numéros de section (28, 30, 11) qui ne concordent plus avec leur rang.

**Proposition.** Supprimer les deux commentaires ; dire en commentaire que la liste est une valeur de secours ; aligner les noms de fichiers sur leur rang lors d'un prochain redécoupage.

**Effort.** Petit.

**Risque.** Renommer des fichiers : vérifier que le script d'assemblage et le script de redécoupage les retrouvent.

<sub>Emplacement : 01 REGIMES_CONNUS, REGIME_MAP ; fichiers 27_section_28, 29_section_30, 30_section_11 ; decouper.js, construire.js.</sub>

### P97. Code mort et petites incohérences dans l'administration, la vie scolaire et le secrétariat

- [x] À faire

**Réalisé en partie en alpha 0.73.10.** Le code mort est retiré : les informations `S.identifieSansEcriture`, `S.etapesDemarrage` et `S.plansAvant`, la liste vide `ANCIENNES_CLES_PARAM` (et le titre de section devenu faux), le filtre toujours vrai de `normaliserPlan`, le paramètre inutilisé de `nomInvite` et celui de `brancherReperes`, l'entrée « courrier » de `iconeDoc` ; la ligne du README sur `demarrerNotes` est corrigée (module 26). Le type de règle « autoriser » est gardé : le constat était inexact, il sert à la règle des colonnes d'archivage et de signalement du journal. Le reste changerait le comportement et attend une décision du propriétaire : l'ancien réglage `colonnes` de l'année, encore enregistré ; les deux colonnes de `Candidatures` jamais écrites ; le renvoi de la page d'un plan temporaire vers les cahiers ; la valeur de secours des trimestres dans la page des week-ends ; la condition toujours vraie qui coche les délégués d'office (`destinataires`) ; la valeur par défaut du réglage « recours ».

**Décidé le 8 décembre 2026 :** les quatre restes sont corrigés dans une petite version (ancien réglage de l'année, deux colonnes de `Candidatures` jamais remplies, retour depuis un plan temporaire, valeur de secours des week-ends) ; les délégués restent cochés d'office parmi les convoqués d'un conseil de discipline, comme aujourd'hui. Le réglage « recours » sans valeur par défaut n'a pas été tranché.

**Réalisé en alpha 0.73.13.** (1) `ANNEE` n'a plus `colonnes` par défaut et `anneeSure` ne le garde que s'il est déjà enregistré (module 20) : un document neuf ne l'écrit plus, un document qui l'a le garde tel quel. Réserve : il est encore lu, en secours, par `calculerCorrespondance` (module 28) pour une information du formulaire sans lien enregistré ; cette lecture est gardée, pour ne pas casser la correspondance d'un document venu d'avant l'alpha 0.71 (à retirer plus tard si la clé `annee` du lycée n'a pas de `colonnes` rempli). (2) `assurerTablesCandInf` (module 19) ne crée plus `Resp` ni `Commentaire` dans un document neuf ; `majCandidature` n'écrit `Resp` que s'il est rempli ; aucun code ne lit `Commentaire`, `Resp` n'est lu qu'avec une valeur vide par défaut (clé de `S.cand`) ; les documents existants gardent leurs colonnes, et « Compléter l'installation » ne crée cette table que si elle manque. (3) `vuePlanTemp` sans plan temporaire ouvert renvoie vers `vuePlans` (la liste des plans). (4) `trimestresWE()` (module 15), utilisé par `vueWeekends`, `trimestreDe`, `enTrimestre` et `nuitsAnneeWE` : les trimestres des tarifs, ou à défaut (tarifs non lus, liste absente ou vide) ceux de départ de `tarifsNeutres` (T1 de la rentrée au 18 décembre, T2 du 4 janvier au 31 mars, T3 du 1er avril au 30 juin), le secours que `trimestreDe` et `enTrimestre` prenaient déjà sans tarifs. Délégués : la condition toujours vraie de `destinataires` (module 18) devient `?? true`, même résultat. Vérifié par `t40` ; `t35` adapté (candidature sans `Resp`).

**Constat.** Plusieurs restes ne servent plus ou se trompent discrètement :
- administration : deux informations d'état écrites mais jamais lues ; un troisième type de règle (« autoriser ») traité mais jamais employé ; une lecture de secours d'anciens réglages devenue inutile depuis l'alpha 0.73, sous un titre de section désormais faux ; un ancien réglage de l'année encore enregistré ;
- vie scolaire : un filtre qui garde toujours tout ; deux paramètres inutilisés ; une information d'état jamais lue ni écrite ; deux colonnes de la table des candidatures jamais écrites ; la page d'un plan temporaire renvoie aux cahiers au lieu de la liste des plans quand aucun plan n'est ouvert ; la page des week-ends lit les trimestres sans valeur de secours ;
- conseil de discipline et modèles : une condition toujours vraie dans la liste des destinataires ; un type de document « courrier » prévu pour une icône mais absent du catalogue ; le réglage « recours » absent des valeurs par défaut, donc pas remis en forme comme les autres ;
- le README place la mise en route des notes dans le mauvais module.

**Proposition.** Supprimer ces restes (ou les documenter comme réserve volontaire), corriger le renvoi de la page du plan temporaire, ajouter la valeur de secours des trimestres et celle du réglage « recours », corriger le titre de section et la ligne du README.

**Effort.** Petit.

**Risque.** Faible ; pour la condition toujours vraie, décider d'abord si les délégués doivent être cochés d'office.

<sub>Emplacement : 17 identifier (S.identifieSansEcriture), TABLE_PARAM, ANCIENNES_CLES_PARAM, paramLire, vueAdmin (onglet regles) ; 20 ongletDemarrage (S.etapesDemarrage), droitsAttendus, verifierRegles, ANNEE.colonnes ; 15 normaliserPlan, nomInvite, vuePlanTemp, vueWeekends ; 19 brancherReperes, assurerTablesCandInf ; 04 S.plansAvant ; 18 destinataires, paramDiscDefaut ; 22 iconeDoc ; README.md (demarrerNotes).</sub>

### P98. Fabrication des fichiers CSV écrite deux fois

- [x] À faire

**Réalisé en alpha 0.73.10, avec une réserve.** `telechargerCSV` est appuyée sur `telechargerTexte` (les deux au module 02 : même nom, même type, même message si le navigateur bloque), et `telechargerTexte` accepte une fonction qui fabrique le texte, appelée dans son `try`. Tous les CSV passent par `celluleCSV` et `texteCSV`. Un seul outil nettoie les noms de fichiers, `nomDeFichier` (quinze copies réunies), pour tous les exports sauf le CSV des tableaux de travail : sa règle (seuls `\ / : * ? " < > |` remplacés) est gardée, car l'aligner changerait le nom du fichier (« Essai: tableau » donne « Essai_ tableau.csv », il donnerait « Essai_tableau.csv » comme l'export Excel). Décision à prendre : aligner ce CSV sur l'Excel (il faudrait adapter la référence de `t24`). (Premier temps en alpha 0.73.5 : le CSV des tableaux de travail passait déjà par `telechargerCSV`, pour que ses cellules soient neutralisées.)

**Décidé le 8 décembre 2026 :** le CSV d'un tableau de travail est aligné sur le nom de l'export Excel.

**Réalisé en alpha 0.73.13.** `exporterCSV` (module 08) nomme le fichier par `nomDeFichier` (module 02), comme `excelTableau` : « Essai: tableau » donne « Essai_tableau.csv » (avant : « Essai_ tableau.csv »). Le contenu ne change pas. Vérifié par `t40` (quatre titres) ; `t24` et `t26` adaptés.

**Constat.** Le module des tableaux de travail fabrique ses fichiers CSV lui-même (même séparateur, même marque d'encodage, même téléchargement) au lieu d'utiliser l'outil commun du module 10, avec une autre règle pour nettoyer le nom du fichier. L'outil commun répète lui-même la mécanique de téléchargement d'un autre outil du module 20.

**Proposition.** Faire passer tous les CSV par l'outil commun, lui-même appuyé sur l'outil de téléchargement, avec une seule règle de nom de fichier.

**Effort.** Petit.

**Risque.** Les noms des fichiers exportés depuis les tableaux peuvent changer légèrement.

<sub>Emplacement : 08 exporterCSV ; 10 telechargerCSV ; 20 telechargerTexte.</sub>

### P99. Le PDF des statistiques repose sur un collecteur global

- [x] À faire

**Réalisé en alpha 0.73.10, au minimum prévu.** Le collecteur global `S._graphes` est remplacé par une variable du module des graphiques, `_graphesNotes` (module 02 bis), ouverte seulement pendant `collecterGraphes(dessin)` et refermée dans un `finally`, même si le dessin échoue : les graphiques d'autres pages ne peuvent plus s'y ajouter. La page des statistiques dessine ses thèmes dans `collecterGraphes` : mêmes graphiques, dans le même ordre, PDF identique. La version complète (la page construit elle-même la liste de ses graphiques) n'est pas faite : elle demanderait que `statsFormHTML` rende des données au lieu de HTML.

**Constat.** Pour préparer le PDF des statistiques, les fonctions de graphique ajoutent leurs données à une liste globale que la page des statistiques ouvre puis referme. Si une erreur survient entre les deux, les graphiques d'autres pages (infirmerie, formulaire) s'y ajoutent sans bruit.

**Proposition.** Faire construire par la page la liste de ses graphiques, puis en tirer à la fois l'affichage et le PDF ; au minimum, refermer la liste même en cas d'erreur.

**Effort.** Petit.

**Risque.** Faible ; comparer le PDF avant et après.

<sub>Emplacement : 07 barres, anneau, vueStats (S._graphes), pdfStatistiques.</sub>

### P100. L'effectif de fin de mois est calculé à deux endroits

- [x] À faire

**Réalisé en alpha 0.73.10, avec une réserve.** Une seule fonction parcourt les douze mois, `effectifsDesMois(auj, repere)` (module 06) ; le tableau des effectifs et l'effectif pluriannuel l'utilisent (`effectifsMensuelsEnCours`, module 07), avec le même nombre de calculs dans le même ordre ; l'ancien et le nouveau calcul ont été comparés à 33 120 instants dans cinq fuseaux horaires. Chaque page garde son repère « aujourd'hui » : le tableau compare les mois à minuit en temps universel du jour local, l'effectif pluriannuel à l'instant présent. Les réunir changerait l'affichage autour de minuit (68 instants sur l'année à Paris, 368 en Guadeloupe, 484 à Nouméa) : décision à prendre (se caler sur le tableau des effectifs ; il faudrait alors adapter la référence de `t33`).

**Décidé le 8 décembre 2026 :** l'onglet « Effectif pluriannuel » se cale sur le tableau des effectifs.

**Réalisé en alpha 0.73.13.** `effectifsDesMois(auj = aujourdhuiUTC())` (module 06) n'a plus de paramètre `repere` : les mois sont comparés au jour local, à minuit en temps universel, et `effectifsMensuelsEnCours` (module 07) l'appelle comme le tableau des effectifs. Vérifié par `t40` avec une horloge simulée (204 instants autour de minuit, quatre fuseaux : aucun écart entre les deux pages ; avant, 12 à 27 instants en écart sur 51 selon le fuseau) ; `t33` adapté.

**Constat.** Le tableau des effectifs et l'onglet d'octobre parcourent chacun les douze mois scolaires, avec deux façons de prendre « aujourd'hui » (minuit en temps universel d'un côté, heure locale de l'autre). Un écart reste possible autour de minuit et en fin de mois.

**Proposition.** Une seule fonction qui donne, pour chaque mois, la date retenue et l'effectif ; les deux pages l'utilisent.

**Effort.** Petit.

**Risque.** Faible ; s'accorde bien avec P88.

<sub>Emplacement : 06 vueEffectifs (tableau « mois ») ; 07 effectifsMensuelsEnCours.</sub>

### P101. Année scolaire des titres recalculée à la main, à partir de deux sources

- [x] À faire

**Réalisé en partie en alpha 0.73.10.** Les six recalculs à la main de l'année des titres de l'intendance passent par deux outils, `anneeDebutTarifs()` (« 2026 ») et `anneeTarifs()` (« 2026-2027 ») (module 11), y compris la numérotation des avoirs (`anneeAvoir` supprimée ; les numéros « AV-2026-… » ne changent pas). Les titres fondés sur la date de rentrée (PDF des tarifs, champ `{annee_scolaire}`, accueil, effectif et son PDF, onglets d'octobre et pluriannuel) passent par `anneeScolaire()`, rangée au module 01 à côté de `DATE_RENTREE`. Les deux sources (début de la première période des tarifs, date de rentrée) sont gardées : n'en garder qu'une changerait un titre quand le calendrier des tarifs ne commence pas l'année de la rentrée. Décision à prendre : laquelle fait foi.

**Décidé le 8 décembre 2026 :** la date de rentrée fait foi partout ; le changement ne doit pas toucher la numérotation des avoirs en cours d'année.

**Réalisé en alpha 0.73.13.** Les titres des pensions, du bilan, des PDF de lots, des avoirs et l'en-tête du tableau des tarifs passent par `anneeScolaire()` (module 01), comme le PDF des tarifs, `{annee_scolaire}` et l'accueil ; les noms des fichiers CSV et PDF de la liste des avoirs par `anneeRentree()` (module 01, nouvelle). `anneeTarifs` est retirée. **Numéros d'avoir** : ils gardent l'année du début de la première période des tarifs (`anneeDebutTarifs`, module 11, sans changement de code), si bien qu'une série « AV-2026-… » commencée continue jusqu'au bout, même si la date de rentrée est modifiée en cours d'année ; les numéros donnés ne sont jamais réécrits et le suivant reste unique (maximum de la liste et du compteur, plus un : P40). Quand le calendrier des tarifs et la rentrée tombent la même année (cas du lycée et du banc), titres et numéros sont identiques à l'alpha 0.73.12 ; sinon, seuls les titres changent. Choix à faire valider par le propriétaire ; autre piste : prendre l'année de rentrée pour une série nouvelle seulement, quand aucun avoir de l'année n'existe encore. Vérifié par `t40` (calendrier 2025, rentrée 2026 : titres « 2026-2027 », avoirs AV-2025-001 et 002 ; rentrée passée à 2027 en cours d'année : numéro suivant AV-2025-003) ; `t37` adapté.

**Constat.** Le texte « 2026-2027 » des titres de l'intendance est recomposé à la main à partir de la date de début du premier trimestre, dans six endroits (pensions, bilan, PDF des lots, avoirs, tarifs, numérotation des avoirs), alors que le PDF des tarifs se fonde sur la date de rentrée. Les deux sources peuvent donner deux années différentes.

**Proposition.** Un seul outil « année scolaire », fondé sur une seule source, utilisé par tous les titres et par la numérotation des avoirs.

**Effort.** Petit.

**Risque.** La numérotation des avoirs contient l'année : vérifier qu'elle ne change pas en cours d'année.

<sub>Emplacement : 12 vuePension, statsPension, #p-pdf ; 21 vueAvoirs, anneeAvoir ; 11 pdfTarifs, vueTarifs ; 01 DATE_RENTREE.</sub>

### P102. Noms qui se recouvrent : P et col

- [x] À faire

**Réalisé en alpha 0.73.10.** La fonction commune `col` s'appelle `colSaisie` (et non « colTexte » : elle peut aussi décrire une colonne d'un autre type), dans tous ses appels ; les variables locales `col` et la propriété `col` des changements ne bougent pas. Dans le module formulaire, la correspondance s'appelle `corresp` (renommage fait jeton par jeton, sans toucher aux textes ni aux commentaires). Les autres `P` locaux, hors du module formulaire, restent.

**Constat.** Le nom « P » désigne à la fois une constante commune (colonnes internes de suivi : statut, date de sortie…) et, dans presque toutes les fonctions du module formulaire, la correspondance du formulaire. De même, « col » est à la fois une fonction commune et plusieurs variables locales du même module. Un ajout futur peut lire la mauvaise variable sans erreur visible.

**Proposition.** Renommer le paramètre du module formulaire (par exemple « corresp ») et la fonction commune (par exemple « colTexte »).

**Effort.** Petit.

**Risque.** Faible ; l'assemblage vérifie la syntaxe et les tests couvrent ces pages.

<sub>Emplacement : 01 P ; 28 infosFormulaire, resoudreFormulaire, valeurForm, proposerFormulaire, colonnesProtegees, formulaireHTML, brancherFormulaire ; 09 col, evenementsImportants, actionsModif, integrerEleve ; 17.</sub>

### P103. Sortir les dessins des logos du module d'état

- [x] À faire

**Réalisé en alpha 0.73.10.** Les tracés et les fonctions des logos sont dans un module à part, placé juste avant le module d'état (module 03 bis, `03_section_03b_logos_interface_beau_regard.js`) ; le module 04 passe d'environ 71 à 42 Ko. Le mot « interface » reste dessiné deux fois (logo de l'accueil, logo d'un espace) : les réunir changerait le dessin. Décision à prendre, si l'on veut un seul tracé.

**Décidé le 8 décembre 2026 :** un seul dessin du mot « interface » pour les deux logos (accueil et espace).

**Réalisé en alpha 0.73.13.** `TRACE_INTERFACE` (au centième, le plus net) sert aux deux logos ; le logo d'un espace (`TRACES_ESPACE.interfaceBR`) le reprend, suivi de `TRACE_BEAU_REGARD_LIGNE` (« beau regard » sur une ligne, mêmes positions) ; l'ancienne copie arrondie au dixième est retirée (écart d'au plus 0,05 unité, 0,02 pixel à la taille de la barre). Logos de l'accueil identiques ; dans Chromium (`t40`), logo d'espace : 17 pixels nettement différents sur 4 567 pixels d'encre.

**Constat.** Le module qui porte l'état et toute la navigation pèse 71 Ko, dont une soixantaine pour les tracés des logos (onze lignes de 2 600 à 7 300 caractères). Elles gênent la lecture, les recherches et les comparaisons de versions. Le mot « interface » y est dessiné deux fois.

**Proposition.** Un module à part, placé juste avant, pour les tracés et les fonctions qui dessinent les logos.

**Effort.** Petit.

**Risque.** Vérifier que le script d'assemblage et le script de redécoupage acceptent le nouveau nom de fichier et le gardent à sa place.

<sub>Emplacement : 04 TRACE_INTERFACE, TRACE_BEAU_REGARD, TRACES_ESPACE, TRAITS_IBR, monoIBR, logoIBR, lockupIBR.</sub>

### P104. Lettres PDF : en-tête, pied et ajustement de taille recopiés

- [x] À faire

**Réalisé en alpha 0.73.10.** Trois fonctions, rangées dans le moteur de documents (module 14 bis) : `logoEnteteLettre` (logo d'en-tête), `piedLettre` (logos du pied, lignes centrées, liens en bleu) et `lettreAjustee` (plus grande taille de texte qui tient sur une page, avec `tailleQuiTient` et `documentEssai` venus du conseil de discipline). Elles servent aux convocations, aux notifications, au publipostage et à l'en-tête et au pied des courriers. Les lettres sont identiques.

**Constat.** Le dessin du pied des lettres (logos à gauche et à droite, lignes centrées, liens en bleu) est écrit trois fois, dont une copie dans le corps même de la convocation ; le logo d'en-tête aussi. La boucle qui réduit la taille du texte pour tenir sur une page (taille de départ, pas d'un demi-point, essai, limite de hauteur) est recopiée trois fois.

**Proposition.** Une fonction pour le pied, une pour le logo d'en-tête, une pour l'ajustement de taille, utilisées par les convocations, les notifications et le publipostage.

**Effort.** Petit.

**Risque.** Faible ; comparer quelques lettres avant et après.

<sub>Emplacement : 18 lettreDiscipline, lettreNotification, piedDiscipline, pdfConvocations, pdfNotifications ; 22 enteteCourrier, piedCourrier ; 23 docCourriers.</sub>

### P105. Création des tables de suivi recopiée cinq fois

- [x] À faire

**Réalisé en alpha 0.73.10.** Une seule fonction, `creerTableSuivie` (module 13, avec `DECL_MODIFIE` et `DECL_CREE_LE_AUTEUR`), fait les mêmes actions dans le même ordre (création, chaque formule de date et d'auteur dans son propre appel, colonne « Élève »). Elle remplace quinze créations, au-delà des cinq citées : réglages, connexions, candidatures, fiche santé, carnet de l'infirmerie, notes entre services, dossier scolaire, modèles, avoirs, lots verrouillés, vie scolaire, week-ends, séances du conseil. Les créations groupées (FREGATA et suivi, tarifs, corbeille et consultations) restent à part : elles créent plusieurs tables en un appel, et l'ordre des actions changerait.

**Constat.** Le même enchaînement (créer la table, ajouter les colonnes de date et d'auteur calculées par Grist, puis la colonne « Élève ») est recopié trois fois pour les candidatures et l'infirmerie, une fois pour les notes entre services et une fois pour les réglages.

**Proposition.** Une seule fonction de création d'une table suivie, avec ses options (date de création ou de modification, colonne « Élève »).

**Effort.** Petit.

**Risque.** Faible ; tester la création sur un document vide avec le banc.

<sub>Emplacement : 19 assurerTablesCandInf ; 26 assurerTableNotes ; 17 assurerTableParam.</sub>

### P106. Pensions : ordre des lots et petits doublons de noms

- [x] À faire

**Réalisé en alpha 0.73.10.** Une seule fonction d'ordre des lots, `comparerLots` (avec `rangLot`), à côté de `libelleLot` (module 12), remplace les trois copies. `libelleLot(c, sinon)` sert aussi à l'infobulle d'un montant verrouillé et aux avoirs (`libLotAvoir` supprimée) ; les doublons `libLot`, `libLotP` et `tarifsDefaut` sont supprimés ; dans le bilan, la valeur locale s'appelle `totalFige`. `lotAuT` est gardée : c'est la mémoire de P85, pas un doublon.

**Constat.** L'ordre d'affichage des lots de facturation est écrit trois fois (bilan, explorateur, liste des lots de la page) ; le libellé d'un lot est recalculé par une copie dans le module des avoirs et une troisième fois pour une infobulle. Plusieurs noms ne font que renvoyer à une autre fonction, et dans le bilan une valeur locale porte le même nom qu'une fonction du module, qu'elle masque.

**Proposition.** Une seule fonction d'ordre des lots à côté de celle du libellé ; appeler directement les fonctions plutôt que leurs doublons ; renommer la valeur locale (par exemple « totalFige »).

**Effort.** Petit.

**Risque.** Faible.

<sub>Emplacement : 12 statsPension (cles, fige local), explorateurPension (ordreLot), vuePension (optionsLotT, ligneA, libLotP, lotAuT) ; 21 libLotAvoir ; 11 tarifsDefaut.</sub>

### P107. Module 13 : nom trompeur et ancienne migration à isoler

- [x] À faire

**Réalisé en alpha 0.73.10.** Le fichier s'appelle `13_section_13_donnees_d_intendance_par.js` (numéro 13 gardé). La migration « Unifier les données » forme un bloc à part en fin de fichier, encadré par un titre et une ligne de fin ; les réponses du formulaire pour l'intendance sont placées avant lui. Il pourra être retiré d'un seul tenant, avec le bandeau et le bouton de la page Pensions, quand plus aucun document n'aura les anciennes colonnes : ce retrait reste à décider plus tard.

**Constat.** Le fichier du module 13 s'appelle « import du tableau de… », alors que cet import a été retiré à l'alpha 0.61. Il contient surtout une migration d'anciennes versions (réunion des données d'intendance en double), mêlée au reste.

**Proposition.** Renommer le fichier (par exemple « intendance des élèves »), regrouper la migration dans un bloc daté et prévoir son retrait quand plus aucun document n'en a besoin.

**Effort.** Petit.

**Risque.** Le script d'assemblage range les fichiers par numéro : garder le numéro 13.

<sub>Emplacement : 13 intendanceEnDouble, unifierIntendance, rattacherTiers, egalAdresse, supprimerColonnesObsoletes ; construire.js.</sub>

### P108. Déclarer toutes les informations d'état au même endroit

- [x] À faire

**Réalisé en alpha 0.73.10.** L'objet d'état est déclaré en entier au module 04 : 360 informations, en 23 chapitres (un par module qui les tient), avec un commentaire d'une ligne chacun. Les 168 déjà déclarées gardent leur valeur ; les 192 qui apparaissaient en cours de route valent « non définie » (`undefined`), comme avant leur déclaration, pour que les pages qui testent cette absence se comportent de même. Le banc (`t37`) refuse toute information lue ou écrite par le widget sans être déclarée, sur le code et après un tour des pages.

**Constat.** L'objet qui garde l'état du widget est créé avec environ 150 informations, mais des dizaines d'autres apparaissent en cours de route sans y figurer (étape des premiers pas, pile du Retour, visite en cours, réglages d'octobre, tri et dossier des tableaux, etc.). Une faute de frappe sur un nom ne produit aucune erreur, et la liste de départ ne dit pas à quoi sert chaque information.

**Proposition.** Les déclarer toutes au départ, regroupées par chapitre avec un commentaire d'une ligne ; en test, interdire l'ajout d'informations non déclarées pour repérer les oublis.

**Effort.** Moyen.

**Risque.** Certaines pages testent l'absence d'une information (« pas encore définie ») ; une valeur de départ mal choisie changerait leur comportement.

<sub>Emplacement : 04 const S ; informations ajoutées par les modules 04, 05, 06, 07, 08, 17, 20, 26, 27, 29, 30 (par exemple ppCommence, pilePages, octVue, tabDossier, confRetrait).</sub>

### P109. Séparer l'accueil et l'aide

- [x] À faire

**Réalisé en alpha 0.73.10.** L'aide a son propre module, `05_section_05b_aide.js` (module 05 bis, « Aide »), placé juste après le menu : questions fréquentes, chapitre « Notre établissement » et page d'aide, sans changement.

**Constat.** Le module « Menu » contient deux choses sans rapport : l'accueil et l'aide (questions fréquentes et page d'aide).

**Proposition.** Un module « Aide » distinct.

**Effort.** Petit.

**Risque.** Faible (ordre d'assemblage à respecter).

<sub>Emplacement : 05 FAQ, vueAide.</sub>

### P110. Réunir les petites copies d'une même opération

- [x] À faire

**Réalisé en partie en alpha 0.73.10.** Chaque copie a été comparée à la nouvelle fonction avant d'être remplacée (`t37` garde les anciennes comme référence). Sont réunis : retrait des accents (`sansAccents` s'appuie sur `norm` ; le caractère invisible de `lettreSimple` est réécrit), pluriel (`pl`), objet simple (`estDicoJSON`), textes relus (`texteRelu`, `textesRelus`, `textesDeListe`), couleur en trois nombres (`rgbDe`), échelle des axes (`pasAxe`, `echelleAxe`), test « valeur vide » (`vide()`, 21 endroits), classes et régimes présents, élève d'après son numéro (`eleveParId`, `eleveDossier`), palette des années (`PALETTE_ANNEES`), expression de contrôle d'adresse (`ADRESSE_UTILISATEUR`). Ne sont pas réunis : `categorieAuto`, qui ne donne pas le même résultat (« ẞ » donne « SS » d'un côté, rien de l'autre) ; les trois recherches de « ma ligne d'utilisateur », qui suivent trois règles différentes (adresse coupée ou non, garde sur la personne connectée, cas de l'utilisateur unique) : décision à prendre sur la règle qui fait foi ; la confirmation en deux clics et la liste ordonnée en brouillon, motifs d'écran plus longs dont l'égalité à la lettre n'a pas pu être prouvée sans un travail dédié.

**Décidé le 8 décembre 2026 :** partout, la règle qui décide déjà des droits à l'ouverture : espaces et majuscules ignorés, une adresse vide ne correspond à personne, et si une seule ligne est visible, c'est celle de la personne.

**Réalisé en alpha 0.73.13.** Un seul outil, `maLigneUtilisateur(utilisateurs, moi)` avec `adresseComparable` (module 17), utilisé par `chargerProfil` (droits à l'ouverture), `vueAdmin` (avertissement « ton adresse est enregistrée… » et « Corriger », mention « toi », confirmation avant de retirer sa propre ligne), `vueAcces` et, pour que la règle vaille partout, `varsModele` (champ `{utilisateur}`, module 14 bis). Précision faite à la relecture, conforme au contrôle du module 30 (`chargerProfilControle`, inchangé) : la seule ligne visible n'est la sienne que si l'adresse n'a pas pu être lue (rôle Lecteur) ; une adresse connue ne prend jamais la ligne d'une autre adresse ni une ligne sans adresse. « Corriger » n'est proposé que pour la même adresse écrite autrement. Droits identiques à l'alpha 0.73.12 pour les dix comptes du banc (`t40`). Restent à part, comme en alpha 0.73.10 : `categorieAuto`, la confirmation en deux clics et la liste ordonnée en brouillon.

**Constat.** Plusieurs petites opérations sont écrites plusieurs fois : retrait des accents (quatre versions, dont une contient des caractères invisibles fragiles au copier-coller), test « objet simple » (trois fois), conversion d'une couleur en trois nombres (quatre fois), calcul de l'échelle d'un axe de graphique (trois fois), test « valeur vide » (une quinzaine de fois), liste des classes présentes (quatre modules), deux palettes de couleurs presque identiques. Dans l'administration s'ajoutent des motifs plus longs : la confirmation en deux clics (quatre fois), la gestion d'une liste ordonnée en brouillon (classes et régimes : monter, descendre, retirer, annuler, enregistrer), la recherche de la ligne de la personne connectée dans la liste des utilisateurs (quatre fois), l'expression qui contrôle une adresse électronique (deux fois).

**Proposition.** Une fonction par besoin dans le module des utilitaires et une palette nommée pour les statistiques ; pour l'administration, un outil de confirmation en deux clics, un outil de liste ordonnée en brouillon, un outil « ma ligne d'utilisateur » et une seule expression de contrôle d'adresse.

**Effort.** Moyen.

**Risque.** Les versions ne sont pas toujours strictement identiques : comparer leurs résultats avant de les remplacer.

<sub>Emplacement : 02 norm ; 05 sansAccents (utilisée aussi par 22 et 23) ; 01 categorieAuto ; 09 lettres ; 06 pdfListeGenerale, vueEleves ; 07 objetEffectifs, courbesEffectifs, courbeLineaire, dessinerCourbePDF, dessinerBarresPDF, vueOctobre, vuePluriannuel ; 08 objetConf, vueEditeur ; 28 objet ; 20 vueCorbeille, brancherDonnees, apercuRestauration, brancherClasses, brancherRegimes ; 17 chargerProfil, vueAdmin, vueAcces ; 19 confirmerAuto.</sub>

### P111. Lignes du journal écrites à la main une dizaine de fois

- [x] À faire

**Réalisé en alpha 0.73.10.** `ligneJournal` et `ligneJournalEleve` (module 10) écrivent les dix champs dans l'ordre du journal ; elles remplacent onze lignes écrites à la main (FREGATA, annulation d'une correction, pensions, week-ends). « NOM Prénom » passe par `nomPrenomEleve` (module 02). Deux écritures restent à part, parce qu'elles ne créent pas une ligne à partir de champs : la ligne inverse de « ↶ Annuler » et la retouche d'une intégration FREGATA ; la copie sans `trim` du module des pensions (`nomX`) aussi, sinon le texte changerait.

**Constat.** L'ajout d'une ligne au journal des modifications (élève, classe, champ, ancienne et nouvelle valeur, origine, date) est écrit en entier une dizaine de fois dans les pensions, les week-ends et les avoirs. Le nom « NOM Prénom » de l'élève est lui aussi recomposé dans chaque module. Un oubli de champ dans une copie donne une ligne de journal incomplète, sans erreur.

**Proposition.** Un outil commun « ligne de journal » et un outil « nom de l'élève », utilisés partout.

**Effort.** Moyen.

**Risque.** Faible ; le banc des écritures compare les lignes du journal.

<sub>Emplacement : 12 vuePension (bourse annuelle, verrouillage, déverrouillage), actionsDateEffet, actionsIntendance, brancherDetail ; 15 integrerWeekends, annulerIntegrationWE ; 21 ligneAvoir, nomX ; 02 ou 09 pour l'outil commun.</sub>

### P112. Ranger les outils communs dans le module des utilitaires

- [x] À faire

**Réalisé en alpha 0.73.10.** Les outils communs sont rangés au module des utilitaires (tableau « Outils communs » du module 02 dans `docs/DOCUMENTATION_CODE.md`), les graphiques dans un module « Graphiques communs » (02 bis), la mise en forme des lettres dans un module « Lettres » placé avant celui des PDF (13 bis). Nouveaux outils : `nomDeFichier`, `eleveParId`, `nomPrenomEleve`, `classesPresentes`, `regimesPresents` ; `dateSaisie` s'appuie sur `dateHeure` ; `cle` s'appelle `cleValeurTableau`. Restent hors du module 02 : `correctionDe` (elle lit l'index des corrections des pensions), `groupeChangement` (un seul module), les outils des lettres d'une page (avec le moteur de documents, P104) ; quatre recherches d'élève ne passent pas par l'outil commun, car le texte d'erreur changerait si l'élève manquait.

**Constat.** Des outils utilisés partout sont logés dans des modules de métier : la conversion des tables en lignes (module des tableaux, utilisée par dix-sept modules), les graphiques et les mois scolaires (statistiques, utilisés par sept autres), le téléchargement CSV et la mise en forme des dates (journal, utilisés par une douzaine de modules dont certains placés avant lui). Deux fonctions de date courte font presque le même travail. Un outil s'appelle « cle », nom aussi employé pour des variables locales dans une quinzaine de modules. De même, les petits outils de calcul (arrondi, montant en euros, lecture d'un nombre, copie, nom court de classe) sont dans le module des tarifs ; la lecture des valeurs JSON et des dates, dans ceux de la vie scolaire, des notes et du dossier scolaire ; la mise en forme des lettres (salutation, civilités, adresse), dans celui du conseil de discipline, alors que trois autres modules s'en servent. Le nettoyage d'un nom de fichier est recopié quatorze fois ; la recherche d'un élève par son numéro est redéfinie dans cinq pages ; trois outils relisent de la même façon une liste de textes rangée en JSON.

**Proposition.** Regrouper ces outils dans le module des utilitaires (ou un module « graphiques », un module « lettres » placé avant celui des PDF) et leur donner des noms moins courts ; ajouter un outil « nom de fichier » et un outil « élève d'après son numéro ».

**Effort.** Moyen.

**Risque.** Faible tant que l'ordre d'assemblage est respecté ; l'assemblage signale les noms en double.

<sub>Emplacement : 06 aujourdhuiUTC, pl ; 07 compter, barres, anneau, MOIS_SCOLAIRES ; 08 enLignes, cle ; 09 dateSaisie ; 10 telechargerCSV, dateHeure, groupeChangement ; 11 cloner, courtClasse ; 12 correctionDe, lienSur ; 11 r2, eur, nombre ; 15 isoJ, estDicoJSON, eleve (vuePlan, vueCahiers, vueWeekends) ; 19 reperesSurs, vueMap ; 26 lireJSON, listeNotes, eleveDe ; 27 nomsVisites ; 24 isoDeFr, frDeIso, libelleDe ; 25 pluriel, optionsEleve ; 28 plF ; 18 salutation, civEleve, civResp, adresseLignes, texteRiche ; appels à doc.save et telechargerCSV (nom de fichier).</sub>

### P113. Un registre unique des tables du widget

- [x] À faire

**Réalisé en alpha 0.73.10.** `TABLES_DU_WIDGET` (module 20, sous-section 20.7 bis) décrit chacune des 31 tables une fois (nom, droit de lecture, libellé, chargeur, corbeille, domaine, annulable, rattachée à un dossier). En sont tirées les listes de l'installation, de « Mon accès », de la sauvegarde et de sa restauration, de la corbeille, de l'annulation, des libellés, de la purge et du rechargement ; deux ordres explicites (sauvegarde, installation) gardent l'ordre du fichier et de l'écran, sans pouvoir oublier une table. Le registre est relu à chaque appel, pour suivre le chargeur du profil remplacé au démarrage. Les règles d'accès (`REGLES`) gardent leurs blocs, qui réunissent plusieurs tables par règle : `t37` vérifie que chaque table du registre y a un bloc. Les créations groupées de tables n'y passent pas encore (voir P105).

**Constat.** Au moins six listes de tables se recouvrent sans être d'accord : tables attendues à l'installation, tables testées par « Mon accès », règles d'accès, tables sauvegardées, libellés des tables, chargeurs, tables rattachées à un dossier. C'est ainsi que la table des élèves sans dossier a échappé à la sauvegarde (voir P5).

**Proposition.** Décrire chaque table une seule fois (nom, libellé, domaine de lecture, chargeur, sauvegardée ou non, rattachée à un dossier ou non) et en tirer ces listes.

**Effort.** Moyen.

**Risque.** Ces listes commandent l'installation, la sauvegarde et la purge : repasser tout le banc.

<sub>Emplacement : 17 vueAdmin (attendues), vueAcces (aTester), REGLES ; 20 TABLES_WIDGET, LIB_TABLE, CHARGEUR_TABLE, TABLES_PAR_DOSSIER, TABLES_CORBEILLE.</sub>

### P114. Module 09 fourre-tout : FREGATA, moteur de correction et formulaire de fiche

- [x] À faire

**Réalisé en alpha 0.73.10.** Le moteur des corrections et les quatre tables de suivi forment un module « Corrections et suivi » placé avant les pages (`05_section_05c_corrections_et_suivi.js`, module 05 ter) ; le formulaire « Modifier les données » est au module des élèves (06), sans sa ligne vide ; le module 09 ne garde que l'import, le rapprochement, les anomalies et la page FREGATA.

**Constat.** Sous le titre « Synchronisation FREGATA », le module 09 porte aussi le moteur qui enregistre toutes les corrections du widget (utilisé par six autres modules) et le formulaire « Modifier les données » de la fiche élève. Ce formulaire garde une ligne vide, reste d'un champ retiré.

**Proposition.** Sortir le moteur de correction dans un module « corrections et suivi » placé avant les pages ; rapprocher le formulaire d'édition de la fiche ; ne laisser au module 09 que l'import, le rapprochement et la page FREGATA.

**Effort.** Moyen.

**Risque.** Déplacement de code au cœur des écritures : repasser tout le banc, y compris le test complet.

<sub>Emplacement : 09 assurerTablesSuivi, chargerSuivi, appliquerCorrections, recalculer, actionsModif, executer, lancer, champsEdition, formulaireEdition, brancherEdition ; 06 afficherFiche.</sub>

### P115. Scinder le module 19 (maîtres au pair, candidatures, infirmerie)

- [x] À faire

**Réalisé en alpha 0.73.10.** L'infirmerie (fiche santé, carnet, EPS) forme le module 19 bis ; le module 19 garde les maîtres au pair et les candidatures des parents, et crée encore les trois tables dans la même fonction (`assurerTablesCandInf`), dans le même ordre. L'application du profil est à la fin de l'assemblage (module 29 bis), et `incoherences` et `confirmerAuto` au module 17. Le test des profils et la photographie du comportement ne montrent aucun écart.

**Constat.** Le module 19 mêle les maîtres au pair (vie scolaire), les candidatures des parents aux élections (secrétariat), toute l'infirmerie et la dispense d'EPS. Il porte aussi des outils transverses : l'application du profil à toutes les pages, et deux outils utilisés par l'administration.

**Proposition.** Un module « infirmerie » (fiche santé, carnet, EPS) et un module « candidatures » ; déplacer l'application du profil à la fin de l'assemblage, et les outils de l'administration dans le module 17.

**Effort.** Moyen.

**Risque.** Ordre d'assemblage à respecter ; repasser le test des profils.

<sub>Emplacement : 19 (tout le fichier), dont avecProfil, incoherences, confirmerAuto ; construire.js.</sub>

### P116. Scinder le module 22 (modèles de documents)

- [x] À faire

**Réalisé en alpha 0.73.10.** Le moteur de documents (catalogue, lecture et écriture des modèles, champs, lettres, exemples, aperçu) forme le module 14 bis, juste après le module des PDF ; le module 22 ne garde que la page « Modèles de documents ». Les PDF sont identiques.

**Constat.** Le module 22 mêle six sujets : lecture et écriture des modèles, champs des lettres, en-tête et pied des courriers, parties partagées avec les statistiques et les tableaux de travail, données d'exemple et aperçu des PDF (repris par le publipostage), page de réglage.

**Proposition.** Séparer un module « moteur de documents » (modèles, champs, lettres, aperçu), placé juste après le module des PDF, et la page « Modèles de documents ».

**Effort.** Moyen.

**Risque.** Ordre d'assemblage à respecter ; comparer quelques PDF avant et après.

<sub>Emplacement : 22 (tout le fichier), dont paragraphesPDF, texteLettre, pagesPDFDans.</sub>

### P117. Fin du module 28 : usages dispersés

- [x] À faire

**Réalisé en partie en alpha 0.73.10.** Chaque complément est rangé dans le module de son chapitre et appelé directement : fiche élève (06), statistiques (07), tableaux de travail (08), intendance (13), infirmerie (19 bis), publipostage (23). Les onglets de la fiche appellent eux-mêmes les réponses du formulaire : plus aucun onglet n'est remplacé au chargement, et leur HTML est le même qu'avant, avec et sans formulaire relié. L'information « pour compatibilité » (`S.alias`) est supprimée. Les deux listes `COUVERT_TAB` et `COUVERT_COURRIER` restent écrites à la main : les clés du formulaire ne correspondent pas une à une aux catalogues, et les calculer risquerait d'ajouter ou de retirer des colonnes ou des champs proposés. Décision à prendre : les garder ainsi, ou écrire une table de correspondance explicite.

**Décidé le 8 décembre 2026 :** les deux listes `COUVERT_TAB` et `COUVERT_COURRIER` restent écrites à la main ; à tenir à jour quand un champ s'ajoute. Rien ne change dans le code.

**Constat.** La dernière partie du module formulaire mêle statistiques, intendance, courriers, infirmerie et fiche élève. Elle remplace au chargement cinq onglets de la fiche définis dans le module des élèves, ce qui dépend de l'ordre des fichiers. Deux listes y recopient à la main les champs déjà proposés ailleurs. Une information est écrite « pour compatibilité » mais n'est lue nulle part.

**Proposition.** Faire appeler ces compléments directement par les onglets de la fiche ; ranger chaque partie dans le module de son chapitre ; calculer les deux listes à partir des catalogues existants ; supprimer l'information inutilisée.

**Effort.** Moyen.

**Risque.** Les onglets de la fiche changent de source : vérifier chacun avec et sans formulaire relié.

<sub>Emplacement : 28 partie finale (infoPresente à statsFormHTML, groupePCS, payeurForm, ribForm, adresseResp, santeFormHTML), COUVERT_TAB, COUVERT_COURRIER, appliquerFormulaire (S.alias) ; 06 PANNEAUX ; 07, 13, 23.</sub>

### P118. Module 20 fourre-tout ; page Administration répartie sur trois modules

- [x] À faire

**Réalisé en alpha 0.73.10.** Les onglets de réglage (liste de mise en place, année, classes et alternance, régimes, synchronisation, données et RGPD) forment le module « Administration : réglages » (17 bis) ; la recherche de l'accueil est au module 05, le PDF de la fiche au module 06 ; le module 20 ne garde que les outils communs. La page Administration se répartit désormais entre les modules 17 (page et quatre onglets), 17 bis (six onglets de réglage) et 28 (onglet Formulaire).

**Constat.** Le module 20 mêle des outils transverses (chargement, annulation, corbeille, tri, sauvegarde), six onglets de l'administration (premiers pas, année, classes, régimes, synchronisation, données et RGPD), la recherche de l'accueil, le PDF de la fiche élève et l'éditeur d'alternance. La page Administration est elle-même répartie entre les modules 17, 20 et 28.

**Proposition.** Sortir les onglets de réglage (année, classes, régimes, alternance, premiers pas) dans un module « Administration : réglages » ; rapprocher la recherche de l'accueil du module 05 et le PDF de la fiche du module 06 ; ne garder dans le module 20 que les outils communs.

**Effort.** Grand.

**Risque.** Déplacement de beaucoup de code : à faire en une fois, puis repasser tout le banc.

<sub>Emplacement : 20 sections 21.2 à 21.5, brancherRecherche, pdfFiche ; 17 vueAdmin ; 28.</sub>

### P119. Déclarer une page à un seul endroit

- [x] À faire

**Réalisé en alpha 0.73.10.** Un registre unique des pages, `PAGES_DU_WIDGET` (module 04) : vue, application du profil, domaine de droits, lectures, espace, tuiles, sous-espace, visite guidée, premiers pas. En sont tirés l'affichage, les espaces et services, les tuiles, le fil de l'espace, `DOMAINE_PAGE`, `PAGE_CHARGE` (même ordre de lecture qu'avant), la rubrique de l'aide, la visite proposée, les pages des premiers pas et l'application du profil (le dossier scolaire compris). Restent écrits à part, s'il y a lieu, le texte de la tuile, les questions d'aide et la visite d'une page nouvelle : `t37` vérifie que chaque tuile, visite et rubrique citée existe, et compare chaque table tirée du registre, page par page et profil par profil, à l'ancienne.

**Constat.** Ajouter une page demande de la déclarer dans sept listes réparties sur cinq modules (affichage, espace, sous-titre, droits d'accès, chargement des données, tuile de l'accueil, plus l'aide et la visite guidée). Un oubli donne une page ouverte à tous (absente de la liste des droits) ou une erreur à l'affichage. L'application du profil à chaque page est une huitième liste : toutes les pages y sont déclarées dans le module 19, sauf le dossier scolaire, déclaré à la fin de son propre module.

**Proposition.** Un registre unique des pages dont les autres listes sont déduites ; à défaut, un contrôle dans le banc qui vérifie que chaque page figure dans toutes les listes.

**Effort.** Grand (le contrôle dans le banc seul est petit).

**Risque.** Touche la navigation et les droits de toutes les pages : à faire en une fois, avec le test des profils.

<sub>Emplacement : 04 rendre, SERVICES_DEF, ESPACES_GENERAUX, SOUS_ESPACE ; 05 table T ; 17 DOMAINE_PAGE ; 20 PAGE_CHARGE ; 05 FAQ ; 27 VISITES ; 19 lignes avecProfil ; 24 dernière ligne (vueDossier).</sub>

## 5. Suites du lot 5 (alpha 0.73.5 : bibliothèques, exports et courriels)

Ces points sont restés ouverts après le lot 5 de sécurité. Ils ne sont pas des failles ouvertes : le lot a fermé ce qui était urgent, et chaque point ci-dessous dit ce qui reste. Les numéros de constat renvoient au rapport d'audit.

### P120. PDF : une police complète, hébergée dans lib/, pour les noms étrangers

- [x] À faire

**Premier temps réalisé en alpha 0.73.6 (voir P46). Réalisé en alpha 0.73.11.** Une Noto Sans 2.015 (licence libre OFL, fichier de licence à côté) réduite aux alphabets latin (étendu), grec et cyrillique, en quatre styles (normal, gras, italique, gras italique), est rangée dans `lib/polices/noto-sans/2.015/` et vérifiée par son empreinte comme les autres fichiers de `lib/`. Elle n'est chargée (738 Ko, une fois par session) que si un PDF contient une lettre que les polices de base de jsPDF ne savent pas écrire : le PDF est alors refait avec elle (`pdfAvecPolice`, module 14, aux neuf endroits qui fabriquent un PDF). Un PDF sans telle lettre est fabriqué une seule fois, sans aucune requête de plus, identique à l'octet près à celui de l'alpha 0.73.10 (hors date de création et identifiant). Si la police ne peut pas être chargée (empreinte fausse, réseau, délai de 30 s), le PDF sort comme avant : formes simples et avertissement de P46 ; le PDF suivant réessaie. Écarts avec la proposition : une seule famille (Noto Sans) sert aussi dans les lettres écrites en Times, où un nom étranger paraît donc sans empattement ; le poids ajouté est bien moindre que prévu, environ 25 à 28 Ko par style utilisé (+28 Ko pour une liste ou un tableau, +75 Ko pour une convocation ou un courrier) ; une lettre hors de ces alphabets (idéogramme) est toujours retirée et signalée. Reste un défaut ancien, non corrigé pour ne pas changer les PDF sans lettre étrangère : un nom saisi en forme décomposée (accent tapé à part de sa lettre, rare) perd son accent sans avertissement quand la police complète n'est pas chargée, comme en 0.73.10.

**Constat.** Le constat 107 de l'audit de sécurité reprend P46 : les PDF effacent toujours, sans prévenir, les lettres hors de l'alphabet d'Europe de l'Ouest (« DVOŘÁK Michał » devient « DVOÁK Micha »), y compris dans les convocations et notifications officielles du conseil de discipline. Le lot 5 ne l'a pas corrigé. Ce qui change : depuis l'alpha 0.73.5, le widget sait héberger un fichier dans `lib/` et le faire vérifier par son empreinte. Une police complète peut donc être livrée sans site tiers.

**Proposition.** D'abord le premier temps de P46 : remplacer les lettres courantes par leur forme simple (ł → l, đ → d, ø → o, puis retrait des accents pour les autres) et avertir dans la barre d'état quand un nom a été adapté. Ensuite, ajouter dans `lib/polices/` une police libre complète (par exemple une Noto Sans réduite aux alphabets latin, grec et cyrillique), la charger dans jsPDF seulement quand un texte en a besoin, avec vérification d'empreinte.

**Effort.** Moyen.

**Risque.** Une police intégrée alourdit les PDF concernés (plusieurs centaines de Ko) et change légèrement leur aspect ; comparer quelques convocations avant et après. Vérifier la licence de la police.

<sub>Emplacement : 14 pdfTexte, chargerJsPDF, chargerLib ; 18 texteRiche ; lib/polices ; construire.js (empreintes) ; constat 107.</sub>

### P121. Excel : passer SheetJS à la version 0.20.3

- [ ] À faire

**Non réalisé en alpha 0.73.11.** `cdn.sheetjs.com`, seul site qui publie la version 0.20.3, était encore injoignable depuis le poste de travail (refusé par le proxy). Comme le propriétaire l'a demandé, rien n'est changé : `lib/xlsx/0.18.5/` reste en place, `package.json` et le module 08 aussi (vérifié par `banc/t38_suites_lot5.js`). La procédure à suivre le jour où le site est joignable est notée dans `lib/LISEZ-MOI.txt`, avec l'adaptation nécessaire de `banc/verifier_lib.js`, qui compare aujourd'hui la version de `package.json` à celle de `node_modules` et refuserait un paquet donné par son adresse.

**Constat.** SheetJS est resté en 0.18.5, la dernière version publiée sur npm. Les versions corrigées ne sont publiées que sur `cdn.sheetjs.com`, qui était injoignable pendant le lot 5. Les deux failles connues (CVE-2023-30533, CVE-2024-22363) ne touchent que la lecture d'un classeur, que le widget ne fait pas ; mais une future fonction d'import Excel les rendrait atteignables.

**Proposition.** Dès que `cdn.sheetjs.com` est joignable : télécharger `xlsx-0.20.3.tgz`, ranger `xlsx.full.min.js` et sa licence dans `lib/xlsx/0.20.3/`, changer le chemin dans le module 08 et `ORIGINE` de `banc/verifier_lib.js`, mettre `package.json` d'accord (adresse du paquet sur cdn.sheetjs.com), reconstruire.

**Effort.** Petit.

**Risque.** Les fonctions utilisées (`book_new`, `aoa_to_sheet`, `book_append_sheet`, `writeFile`) n'ont pas changé, mais ouvrir un export de chaque tableau de travail dans Excel et LibreOffice. `verifier_lib.js` compare `lib/` à `node_modules` : vérifier qu'il accepte un paquet qui ne vient pas du registre npm.

<sub>Emplacement : 08 excelTableau ; lib/xlsx ; banc/verifier_lib.js ; package.json ; t25.</sub>

### P122. Police Marianne : vérifier le droit de l'utiliser

- [x] Décidé le 6 décembre 2026

**Décision du propriétaire (6 décembre 2026) : la police Marianne est gardée.** Les cinq fichiers de `lib/polices/` et leurs `@font-face` restent en place ; rien n'est changé dans le code. Un autre établissement qui reprendrait le widget devra vérifier lui-même qu'il a le droit d'utiliser Marianne (conditions de `lib/polices/CGU-DSFR.md`) ; sinon, il retire les cinq fichiers et leurs `@font-face`, et le texte courant prend les polices du poste.

**Constat.** La police Marianne est maintenant publiée avec le widget dans `lib/polices/`, donc redistribuée par juliancoline.github.io. Ses conditions d'utilisation (`lib/polices/CGU-DSFR.md`) réservent la typographie de la marque de l'État aux « Entités Autorisées » (services de l'État, opérateurs…). Un lycée agricole public y a sans doute droit ; un autre établissement qui réutiliserait le widget, peut-être pas.

**Proposition.** Faire confirmer le droit d'usage par l'établissement. Sinon, ou pour la version destinée à d'autres établissements : retirer les cinq fichiers Marianne et leurs `@font-face`, et laisser la feuille de style retomber sur Arial, ou choisir une police libre proche.

**Effort.** Petit.

**Risque.** Petit changement d'aspect du texte courant ; les titres (Albert Sans) ne changent pas.

<sub>Emplacement : src/widget.html (@font-face, body) ; lib/polices ; construire.js (réécriture des url(lib/…)).</sub>

### P123. Bibliothèque de Grist chargée sans empreinte

- [x] À faire

**Réalisé en alpha 0.73.11, par la piste (2) (choix du propriétaire).** Le chargement de `https://docs.getgrist.com/grist-plugin-api.js` par `index.html` est gardé tel quel (le module 30 ne fait toujours qu'une seconde tentative à la même adresse) : une copie figée risquerait de casser à une mise à jour de Grist. Un outil de veille, `node banc/veille_grist.js`, télécharge le fichier (ou lit un fichier enregistré depuis un navigateur, `--fichier`), calcule son empreinte et la compare à la dernière empreinte notée dans `banc/veille_grist.json` : il dit quand Grist a changé le fichier. La procédure de contrôle à faire alors dans Grist réel (console F12 sans ligne « Content Security Policy », onglet Réseau, PDF, aperçu, Excel, puis `--noter`) est dans `docs/DOCUMENTATION_CODE.md` (« Bibliothèque de Grist : veille et contrôle »). Limite : `docs.getgrist.com` était injoignable depuis le poste de travail, le registre est donc livré vide ; la première empreinte est à noter sur un poste qui joint ce site. Le paquet npm `grist-plugin-api` (0.0.1) n'est pas le fichier que sert Grist : la piste (1) n'aurait pas pu s'appuyer sur lui.

**Constat.** `index.html` charge `https://docs.getgrist.com/grist-plugin-api.js` à chaque ouverture, sans empreinte : ce fichier n'a pas de numéro de version et change avec les mises à jour de Grist. C'est le seul code tiers que le widget exécute. La Content-Security-Policy limite ce site à ce seul fichier, mais ne vérifie pas son contenu.

**Proposition.** Deux pistes. (1) Héberger dans `lib/` une copie vérifiée de la bibliothèque (paquet npm `grist-plugin-api`, s'il suit l'API du serveur) avec son empreinte, comme les autres outils. (2) Garder le fichier de Grist mais vérifier une fois dans Grist réel, à chaque montée de version de Grist, qu'aucune ligne « Content Security Policy » n'apparaît dans la console.

**Effort.** Moyen.

**Risque.** Une copie figée peut devenir incompatible avec une nouvelle version de Grist (messages entre la page et le widget) : il faudrait la mettre à jour à chaque changement de Grist.

<sub>Emplacement : construire.js (CSP, page index.html) ; 30 demarrer ; lib/.</sub>

### P124. Protéger aussi l'installation de secours, et interdire d'afficher le widget ailleurs

- [ ] À faire

**Sans objet en partie depuis l'alpha 0.73.6.** L'installation de secours est retirée : il n'y a plus rien à protéger ni à signaler de ce côté, et l'installation par l'adresse est la seule. Reste valable : une politique par en-tête HTTP (`frame-ancestors`) si le widget est un jour hébergé ailleurs que sur GitHub Pages. Dans le module 14, `ADRESSE_PUBLIQUE_LIB` sert au banc d'essai et, depuis l'alpha 0.73.11 (P125), à `construire.js`, qui en tire la politique et les adresses complètes de `index.html`.

**Alpha 0.73.11 : documenté seulement, rien dans le code (choix du propriétaire), tant que le widget reste sur GitHub Pages.** Ce qu'il faudrait faire en quittant GitHub Pages est décrit dans `docs/DOCUMENTATION_CODE.md` (modèle de sécurité) : un en-tête `Content-Security-Policy` repris de la balise, avec `frame-ancestors` limité au serveur Grist et, si on le souhaite, `report-to` ; `dist/` et `lib/` publiés au même endroit ; la nouvelle adresse dans chaque document Grist et dans `ADRESSE_PUBLIQUE_LIB` ; `npm run test:navigateur` refait ; la balise meta gardée.

**Constat.** La Content-Security-Policy n'existe que dans l'installation par l'adresse. Dans le Custom Widget Builder, la page est fabriquée par Grist et le code est collé en ligne : aucune barrière. Par ailleurs, une balise `<meta>` ne peut pas porter `frame-ancestors` (qui interdirait d'afficher la page dans un autre site que Grist) ni `report-uri` (qui signalerait les blocages) : il faudrait un en-tête HTTP, et GitHub Pages ne permet pas d'en poser.

**Proposition.** À court terme : faire de l'installation par l'adresse la seule recommandée, et signaler sur l'accueil (pour l'administrateur) qu'une installation de secours est en cours d'usage. À plus long terme, si le widget est hébergé ailleurs que sur GitHub Pages (serveur de l'établissement ou de l'académie), poser une vraie politique par en-tête HTTP, avec `frame-ancestors` limité au serveur Grist.

**Effort.** Grand.

**Risque.** Changement d'hébergement : nouvelle adresse à saisir dans chaque document Grist, et le dossier `lib/` à publier au même endroit.

<sub>Emplacement : construire.js (CSP) ; index.html ; 14 ADRESSE_PUBLIQUE_LIB ; docs/NOTE_VERSION_0.73.md.</sub>

### P125. Content-Security-Policy : limiter « 'self' » aux dossiers du widget

- [x] À faire

**Réalisé en alpha 0.73.11.** Dans la politique de `index.html` (la page publiée par GitHub Pages et donnée à Grist), `'self'` est remplacé par les dossiers du widget : scripts limités à `https://juliancoline.github.io/IBR/dist/` et `…/IBR/lib/` (plus `'unsafe-eval'` et le fichier de l'API de Grist) ; réseau, polices, styles et images limités à `…/IBR/lib/`. L'adresse est tirée de `ADRESSE_PUBLIQUE_LIB` (module 14), seule source ; `construire.js` refuse de construire si elle est mal formée. `dist/index.html`, réservé aux essais sur le poste, garde la politique de l'alpha 0.73.10, avec `'self'`. Écarts avec la proposition : `style-src` et `img-src` perdent aussi `'self'` (le widget n'y charge rien du site) ; `index.html` désigne désormais le script du widget et ses polices par leur adresse complète, parce que la norme compare les chemins à la lettre : sans cela, une page ouverte à une adresse écrite avec une autre casse (`…/ibr/`) ne démarrerait pas. `npm run verifier` et `banc/t38_suites_lot5.js` contrôlent la politique ; `npm run test:navigateur` ouvre la vraie page à `https://juliancoline.github.io/IBR/` (servie sans réseau avec les fichiers du dépôt) : accueil, polices, fiche et PDF, CSV, Excel, PDF avec la police complète, aperçus pdf.js (module et worker), zéro violation, et un script servi hors des deux dossiers (autre site du compte, racine, `/IBR/banc/`, `/IBR-copie/lib/`) est refusé. Limite connue : après une redirection, le navigateur ne vérifie plus le chemin (les bibliothèques gardent leur empreinte). Le cas d'une adresse saisie sans barre finale (« …/IBR », redirigée par GitHub vers « …/IBR/ ») n'a pas pu être essayé au banc.

**Constat.** Dans la politique, `'self'` vaut `https://juliancoline.github.io` : tous les sites GitHub Pages de ce compte. Un autre site publié un jour sur ce compte, avec du JavaScript, pourrait donc être chargé par la page du widget.

**Proposition.** Remplacer `'self'` dans `script-src` par les deux dossiers utiles (`https://juliancoline.github.io/IBR/dist/` et `…/IBR/lib/`), et faire de même pour `connect-src` et `font-src` avec `…/IBR/lib/`. En attendant, ne publier aucun autre site contenant du JavaScript sur ce compte.

**Effort.** Petit.

**Risque.** `dist/index.html` sert aux essais sur le poste (autre adresse) : il lui faut sa propre politique. Repasser `npm run test:navigateur` et vérifier l'aperçu pdf.js (module ES et worker).

<sub>Emplacement : construire.js (constante CSP) ; banc/verifier_lib.js ; banc/navigateur_csp.js.</sub>

### P126. Webmail : liste fermée des adresses autorisées

- [x] À faire

**Réalisé en alpha 0.73.11.** Une liste des hôtes de webmail autorisés (clé `webmail_hotes` de `Parametres_generaux`) se règle dans le bloc « Réglages de la messagerie » de la page Modifications, au même endroit que le webmail, par un profil qui a le journal et l'administration en modification. Écart avec la proposition (choix du propriétaire) : **la liste est vide au départ**, pour ne rien casser : tout webmail https s'ouvre comme avant, et un conseil invite l'administration à la remplir. Remplie, seul un hôte de la liste, comparé à l'identique (`webmail.exemple.fr.pirate.com` n'est pas `webmail.exemple.fr`), s'ouvre : pour tout autre, les boutons du webmail sont désactivés avec un message clair, dans la fenêtre « Signaler » comme dans les courriels du publipostage, et l'adresse n'est pas enregistrée ; « Ma messagerie » reste possible. Une liste qui n'a pas pu être lue n'ouvre rien. Aucune règle Grist n'est ajoutée : la règle existante de `Parametres_generaux` laisse écrire `messagerie` avec le journal, mais la nouvelle clé seulement avec l'administration. **Limite** : un profil qui a les deux en modification (l'Administrateur de départ) peut changer l'adresse du webmail et la liste ; pour l'empêcher, il faudrait réserver `webmail_hotes` au seul propriétaire du document par une règle Grist (décrite dans `docs/DOCUMENTATION_CODE.md`, non ajoutée sans décision).

**Décidé le 8 décembre 2026 :** le propriétaire remplit la liste (webmail du lycée) et ajoute dans Grist la règle qui réserve la clé `webmail_hotes` au seul propriétaire du document ; l'Administrateur règle encore l'adresse du webmail, mais seulement parmi ceux de la liste.

**Réalisé en alpha 0.73.13.** Le widget ne pose pas ses règles lui-même : `REGLES` (module 17) reçoit une ligne de plus, en **dernière** position du bloc `Parametres_generaux` (après `newRec.Cle != rec.Cle`) : `rec.Cle == "webmail_hotes" and user.Access != OWNER`, C U D refusés. Toutes les lignes du bloc ne font que refuser (le refus d'une seule suffit) : la place ne change pas l'effet ; la dernière est la plus simple à ajouter à un bloc déjà saisi. Tant qu'elle manque, la vérification signale « ligne 5 manquante » (installation à compléter : étape « Protéger les données » décochée, bandeau de l'accueil du propriétaire). Côté widget (module 10) : `blocWebmailsHTML` n'offre la modification de la liste qu'au propriétaire, reconnu par `lireProprioDocument` (règles d'accès lisibles, `lireRegles().lisible`, comme au module 30 ; gardé dans `S.proprioDocument`, une lecture par session, remis à `null` après l'installation ; une lecture en échec n'est pas gardée) ; les autres voient la liste en lecture, avec « Seul le propriétaire du document peut changer cette liste. » ; libellé, conseil et `refusWebmail` disent « propriétaire du document ». La restauration de `Parametres_generaux` par un autre compte (`apercuRestauration`, module 20) garde les lignes `webmail_hotes` en place, sans reprendre celles de la sauvegarde, et le dit ; sinon Grist refusait toute la table. Vérifié par `t40` avec les règles simulées (propriétaire accepté, Administrateur non propriétaire refusé, Secrétariat refusé ; `messagerie` inchangée) ; `t38` adapté. À faire par le propriétaire : poser la ligne dans Grist et remplir la liste (`docs/NOTE_VERSION_0.73.md`, section 0.73.13).

**Constat.** Depuis l'alpha 0.73.5, l'adresse du webmail doit être en https, avoir un nom d'hôte valide, et l'hôte qui s'ouvrira s'affiche à côté du bouton. Mais n'importe quel site en https reste accepté : une personne qui a le droit d'écrire le réglage « messagerie » peut y mettre un faux webmail, qui recevrait l'objet et le texte des signalements (noms d'élèves, changements). L'audit proposait une liste fermée ; elle n'a pas été faite, pour que d'autres établissements puissent utiliser leur propre webmail.

**Proposition.** Une liste des hôtes autorisés, réglée par l'administration (par défaut : celui de l'établissement pilote), avec un avertissement bloquant pour tout autre hôte. Décider d'abord quels hôtes y mettre.

**Effort.** Petit.

**Risque.** Un établissement qui change de webmail doit d'abord mettre la liste à jour.

<sub>Emplacement : 10 urlBnumValide, urlBnum, hoteBnum ; 23 (publipostage) ; réglage « messagerie » de Parametres_generaux ; constat 94.</sub>

### P127. Courriels : moins de données d'élèves dans l'adresse du webmail

- [x] À faire

**Réalisé en alpha 0.73.11, par la seconde piste (message court).** Pour les signalements (fenêtre « Signaler » de la page Modifications), un réglage « Contenu mis dans le lien du webmail », dans le bloc « Réglages de la messagerie ». « Court », **par défaut** : l'adresse qui ouvre le webmail ne contient qu'un objet et un message sans nom d'élève ni détail du changement (« Changement dans le dossier d'un élève de 2nde B : voir le journal des modifications du widget ») ; le message complet reste affiché dans la fenêtre, avec un bouton « Copier le message complet ». « Complet » : le comportement de l'alpha 0.73.10, à la lettre. « Ouvrir avec ma messagerie » prend toujours le message complet : il ne passe ni par l'historique du navigateur ni par un serveur web. Écart avec la proposition : le publipostage (courriels aux familles, module 23) ne change pas, car son message **est** le courrier destiné à la famille ; le raccourcir le viderait de son sens.

**Décidé le 8 décembre 2026 :** les destinataires des signalements ont accès au journal des modifications du widget : le message court reste le réglage du lycée. Rien ne change dans le code.

**Constat.** Pour préremplir un message, le widget met l'objet et le texte dans l'adresse qui ouvre le webmail. Cette adresse peut rester dans l'historique du navigateur et dans les journaux du serveur de messagerie. C'est un choix assumé au lot 5 (seul moyen de préremplir, liaison chiffrée, même serveur que celui qui garde le message), mais le texte d'un signalement contient le nom de l'élève et le détail du changement.

**Proposition.** Proposer, pour les messages qui contiennent des données sensibles, le mode « Secours : créer le mail à la main » par défaut (copier-coller, rien dans l'adresse) ; ou ne mettre dans l'adresse qu'un message court (« Changement pour un élève de 2nde B, voir le widget »), le détail restant dans Grist.

**Effort.** Moyen.

**Risque.** Un message moins complet demande aux destinataires d'ouvrir le widget ; le copier-coller demande plus de gestes.

<sub>Emplacement : 10 lienBnum, fenêtre Signaler ; 23 courriels du publipostage ; constat 94.</sub>

### P128. Inventaire des installations de secours et ménage dans lib/

- [ ] À faire

**Alpha 0.73.11 : documenté seulement, rien n'est retiré de `lib/` (choix du propriétaire).** La procédure du ménage futur est dans `lib/LISEZ-MOI.txt` (« Ménage futur des anciens dossiers de version ») : un dossier ne se retire que s'il n'est plus demandé par le code de `main` (`EMPREINTES_LIB`) ni par `index.html`, au moins un mois après (caches de GitHub Pages, onglets de Grist restés ouverts sur l'ancien code), dans une version à part, notée dans la note de version. Ce jour-là, il faudra donner à `banc/verifier_lib.js`, dont le contrôle « fichiers déjà publiés » refuse tout fichier de `lib/` présent sur `origin/main` et absent du dépôt, une liste des fichiers retirés volontairement (liste `RETIRES` ou `lib/RETIRES.txt`), en lui faisant vérifier qu'ils ne sont plus demandés ; le contrôle resterait le même pour tous les autres fichiers.

**Sans objet en partie depuis l'alpha 0.73.6.** Il n'y a plus d'installation de secours à inventorier. Reste seulement le ménage des anciens dossiers de `lib/`, désormais limité par la durée des caches (navigateur, GitHub Pages) ; la règle « un fichier publié n'est jamais retiré » est gardée en attendant, et il faudra adapter le contrôle « fichiers publiés » de `banc/verifier_lib.js` le jour où l'on fait ce ménage.

**Constat.** Un fichier de `lib/` publié n'est jamais retiré, car une installation de secours peut encore le demander avec son ancienne empreinte. Personne ne sait aujourd'hui quels documents Grist utilisent une installation de secours, ni avec quelle version : les anciens dossiers de `lib/` s'accumuleront à chaque mise à jour d'une bibliothèque (environ 3,3 Mo aujourd'hui).

**Proposition.** Afficher dans Administration › Installation le mode d'installation (adresse ou secours) et la version ; tenir dans `lib/LISEZ-MOI.txt` la liste des installations de secours connues. Retirer un ancien dossier de version seulement quand toutes ont été recollées.

**Effort.** Petit.

**Risque.** Retirer un dossier trop tôt casse les PDF, l'aperçu et l'Excel des installations de secours restées en arrière.

<sub>Emplacement : 14 ADRESSE_LIB ; 17 (onglet Installation) ; lib/LISEZ-MOI.txt ; banc/verifier_lib.js.</sub>

### P129. CSV : écrire les téléphones sans « + » pour éviter l'apostrophe

- [x] À faire

**Réalisé en alpha 0.73.11.** Dans les fichiers CSV (tous fabriqués par `texteCSV`, module 02), une valeur qui est entièrement un numéro français écrit « +33 … » (un « (0) » facultatif, puis 9 chiffres dont le premier n'est pas 0, séparés au plus par une espace, un point ou un tiret) sort sous sa forme nationale, séparateurs gardés : « +33 6 12 34 56 78 » devient « 06 12 34 56 78 », sans apostrophe. Tout le reste (numéro étranger comme « +44 … », numéro incomplet, formule) garde l'apostrophe : la conversion se fait avant `celluleCSV`, qui n'est pas assouplie. L'export Excel ne change pas. `t24` couvre maintenant les deux cas (numéro français et numéro étranger), et `t38` les numéros convertis et ceux qui ne le sont pas.

**Constat.** Depuis l'alpha 0.73.5, toute cellule CSV qui commence par = + - ou @ reçoit une apostrophe, pour qu'un tableur ne l'exécute pas comme une formule. Les numéros écrits « +33 6… » sortent donc « '+33 6… », ce qui surprend et doit être retiré à la main avant une ressaisie (FREGATA, listes d'appel).

**Proposition.** Dans les exports, écrire les numéros français « +33 6 12… » sous la forme « 06 12… » avant de fabriquer la cellule ; garder l'apostrophe pour tout le reste. La protection elle-même ne doit pas être assouplie.

**Effort.** Petit.

**Risque.** Un numéro étranger garde le « + » et donc l'apostrophe ; vérifier que t24 couvre les deux cas.

<sub>Emplacement : 02 celluleCSV, texteCSV ; 10 telechargerCSV ; exports de listes avec téléphones ; constat 55.</sub>

---

## 6. Remarques du propriétaire (4 décembre 2026)

Huit remarques faites par le propriétaire après avoir utilisé l'alpha 0.73.8. Cinq sont réalisées en alpha 0.73.12, selon les choix du propriétaire : P130 et P134 ensemble (bas de l'accueil, organisation de l'accueil), P132 (aide réglable), P133 (étape « Installer OTP ») et P137 (totaux des tableaux de travail). Trois sont reportées : P131, P135 (liste des points à établir avec le propriétaire) et P136 (étude et DPO d'abord). Le 8 décembre 2026, le propriétaire a décidé de la suite : P133 et P134 sont complétées en alpha 0.73.13 (étape OTP de la liste de mise en place et rappel de l'onglet Synchronisation ; effacement des filtres qui garde l'accueil organisé) ; P131 commencera par les listes d'envoi ; P135 attend la liste des points établie par le propriétaire ; P136 commence par une étude, puis la saisine du DPO. Les pièces jointes à ces remarques (installation d'OTP, clé d'API de Grist, jeton d'API de Démarche Numérique) sont résumées dans `docs/INSTALLATION_OTP.md`.

### P130. Accueil : accorder la partie du bas au reste du menu

- [x] À faire

**Réalisé en alpha 0.73.12**, avec P134 (même page). Le bas de l'accueil et le bas de chaque espace reprennent la présentation du menu : un titre de section « Outils et aide » (`h2.menu-section`) et une grille de cartes (`.cartes-outils`, une seule colonne à 560 pixels et moins) : Aide (carte nouvelle, qui ouvre la rubrique de l'espace comme le bouton « ? »), Visite guidée (si la visite est ouverte au profil), Mon accès, Organiser l'accueil ou « Organiser cet espace » (si le profil a un espace à organiser, ou s'il est de l'administration), Corbeille, Effacer mes filtres mémorisés. Seules les cartes utiles sont écrites : aucun trou, pour aucun des huit profils ni aucun espace (vérifié par `banc/t39_remarques.js`). Les cartes sont des liens (`a.carte-outil`), comme les anciens liens, et gardent leurs identifiants ; la classe `.tuile` reste réservée aux sous-espaces. « ↶ Annuler la dernière action » reste sous les cartes ; les informations de l'établissement, la version et « Connecté » restent dans le pied. Écart avec la proposition : les cartes ne sont pas des boutons, pour ne pas changer le parcours des tests à clics au hasard ; elles s'ouvrent au clavier avec Entrée. `lienVisite` (module 27) est retirée.

**Constat.** Le bas de la page d'accueil (sous les tuiles des services) n'a pas la même présentation que le reste du menu.

**Proposition.** Réarranger cette partie pour qu'elle reprenne la présentation des tuiles et des sections du menu (mêmes titres de section, mêmes cartes, mêmes espacements).

**Effort.** Petit.

**Risque.** Affichage sur petit écran ; consultation seule et profils qui ne voient qu'une partie des liens (les éléments masqués ne doivent pas laisser de trou).

<sub>Emplacement : 05 vueMenu (bloc du bas, « derniers », liens d'aide et de mise en place) ; src/widget.html (styles du menu). À faire de préférence avec P134, qui touche la même page.</sub>

### P131. Publipostage et tableaux de travail : listes d'envoi préparées, ergonomie du publipostage

- [ ] À faire

**Reporté (alpha 0.73.12).** Choix du propriétaire : pas dans ce groupe. À découper (listes d'envoi d'abord, ergonomie du publipostage ensuite), à faire avec le propriétaire sur des cas réels.

**Décidé le 8 décembre 2026 :** on commence par les listes d'envoi : une liste nommée d'élèves, faite à partir d'un tableau de travail, d'une classe, d'un régime ou à la main, réutilisable dans le publipostage, avec un bouton « Écrire à ces élèves ». L'ergonomie du publipostage vient ensuite. Pas encore commencé.

**Lien avec la rapidité (alpha 0.73.9).** P84 et P93 sont réalisées : les textes des courriels sont préparés une fois par affichage de la fenêtre (`mailsPrepares`), l'index des champs est tenu le temps d'un traitement (`avecIndexTenu`) et les valeurs sont calculées une fois par destinataire. Une liste d'envoi devra passer par ces mêmes fonctions, et tout ce qu'elle garderait en mémoire devra être oublié au changement de profil (`oublierMemoires`, module 30).

**Constat.** Les tableaux de travail et le publipostage permettent déjà beaucoup, mais ils ne se parlent pas : on ne peut pas choisir comme destinataires d'un courrier les élèves d'un tableau de travail, ni garder une liste d'envoi pour la réutiliser. Le publipostage reste par ailleurs imparfait à l'usage (choix des destinataires, enchaînement des étapes).

**Proposition.** Un concept à pousser, en plusieurs temps :

1. des **listes d'envoi préparées** : une liste nommée d'élèves, créée à partir d'un tableau de travail (ses lignes, ou ses lignes filtrées), d'une classe, d'un régime ou d'une sélection à la main, enregistrée et réutilisable ;
2. dans le publipostage, un choix « Destinataires : une liste d'envoi » à côté des filtres actuels, et dans un tableau de travail un bouton « Écrire à ces élèves » qui ouvre le publipostage sur cette liste ;
3. une relecture complète de l'ergonomie du publipostage (ordre des étapes, aperçu, messages), à faire avec le propriétaire sur des cas réels.

**Effort.** Grand (à découper : listes d'envoi d'abord, ergonomie ensuite).

**Risque.** Droits : une liste d'envoi ne doit jamais donner accès à des élèves ou à des informations que le profil ne lit pas ; une liste gardée doit suivre les départs d'élèves. Adresses contrôlées par `adresseMailSure`, lots de courriels (réglage de la messagerie, P63). Voir aussi P49 et P84 (déjà réalisée ou prévue) pour ne pas refaire deux fois le même travail.

<sub>Emplacement : 08 (tableaux de travail : vueTableau, stockage) ; 23 (publipostage : vuePublipostage, brancherPublipostage, modaleMailsPubli) ; table de stockage des tableaux ou Parametres_secretariat pour les listes.</sub>

### P132. Aide : questions écrites ou modifiées par l'administrateur

- [x] À faire

**Réalisé en alpha 0.73.12.** Nouvelle clé `aide_questions` de `Parametres_generaux` (`{ modifiees: { id: { q, r, origine } }, masquees: [id…], ajoutees: { chapitre: [[q, r]…] } }`), réservée à l'administration par la règle existante de la table : aucune table, colonne ni règle nouvelle. Chaque question fournie a un identifiant stable (« mep01 »… « adm13 », 90 questions), à ne jamais changer ni réutiliser. Dans chaque chapitre du widget, un profil qui a l'administration en modification voit « Modifier ce chapitre » : corriger une question, la masquer (pour tout le monde, recherche comprise), ajouter des questions (30 au plus par chapitre), « Revenir au texte d'origine ». Une question non modifiée suit les corrections des mises à jour ; une question modifiée garde son texte, avec l'empreinte (FNV-1a) du texte d'origine prise au moment de la modification : quand ce texte change, l'aide le signale à l'administration (note dans le chapitre et sur la question, pastille sur l'onglet, bouton « Garder mon texte »). Textes échappés, retours à la ligne gardés ; réglage relu nettoyé (identifiants et chapitres connus, 300 et 4 000 caractères au plus), relu juste avant l'écriture (seul le chapitre édité est remplacé), refusé au-delà de 100 000 caractères. Il est lu sans lecture de plus au démarrage (`chargerAnnee`) et après « ↶ Annuler » (`chargerHistorique`). Le chapitre « Notre établissement » (P74) est inchangé : ses données sont reprises telles quelles. Sans réglage, chaque chapitre s'écrit exactement comme avant pour un profil sans l'administration.

**Constat.** Depuis l'alpha 0.73.8 (P74), l'administrateur peut ajouter un chapitre « Notre établissement » à l'aide. Les autres questions de l'aide restent écrites dans le code : il ne peut ni les corriger, ni les compléter, ni en retirer une qui ne concerne pas son établissement.

**Proposition.** Laisser l'administrateur écrire ses propres questions dans n'importe quel chapitre, et modifier ou masquer une question fournie avec le widget. Garder le texte d'origine en réserve (bouton « Revenir au texte d'origine »), pour qu'une mise à jour du widget puisse encore corriger une réponse non modifiée.

**Effort.** Moyen.

**Risque.** Texte saisi affiché comme du texte simple, échappé (comme P74) ; une réponse modifiée ne reçoit plus les corrections des mises à jour : le signaler à l'écran. Taille du réglage dans Parametres_generaux.

<sub>Emplacement : 05 FAQ, vueAide, aideEtab, chapitresAide, editionAideEtabHTML ; clé « etablissement » de Parametres_generaux (champ « aide »).</sub>

### P133. Mise en place : une étape sur OTP, et OTP dans la documentation

- [x] À faire

**Réalisé en alpha 0.73.12**, points 1 et 2 ; point 3 en partie. Une étape « Installer OTP » vient après « Bienvenue », avant « Les dossiers » (huit étapes au lieu de sept). Elle reprend `docs/INSTALLATION_OTP.md` en quatre parties (installer OTP ; jeton de Démarche Numérique : une démarche, lecture seule, réseaux d'OTP, durée de moins d'un an ; clé d'API de Grist ; saisie dans OTP, « Tester la connexion », première synchronisation), en texte simple échappé, rédigé une seule fois (`OTP_PROCEDURE`, module 05 bis). Le widget n'a aucun champ pour les clés (vérifié par `t39`). L'adresse d'OTP et les réseaux sont écrits en texte, sans lien, « à vérifier dans la documentation d'OTP ». L'étape se valide d'elle-même quand la table `Demarche_<numéro>_champs` existe et contient des dossiers (`etatOTP`), avec un « Vérifier de nouveau ». L'aide (chapitre « Mise en place ») reprend la même procédure en cinq questions (mep09 à mep13) ; mep01, adm01 et adm12 citent OTP. `docs/GUIDE_FONCTIONNEL.md` a la procédure (chapitre 3). Écarts : la liste de mise en place de l'administration (`etapesDemarrage`) et l'onglet Synchronisation ne sont pas modifiés (décision à prendre : cela changerait le compte des étapes de cette liste et le rappel de l'accueil) ; de `Sync_metadata`, seules les colonnes que le widget lit sont décrites, le reste est « à compléter ».

**Décidé le 8 décembre 2026 :** les deux : une étape dans la liste de mise en place de l'administration, et un rappel dans l'onglet Synchronisation.

**Réalisé en alpha 0.73.13.** `etapesDemarrage` (module 17 bis) commence par l'étape `otp`, « Installer OTP », cochée quand `etatOTP` (module 29, même contrôle que les premiers pas) trouve des dossiers ; aucune lecture de plus quand les dossiers sont déjà reçus. Le détail dit « table absente » ou « table vide ». Son bouton « Voir la marche à suivre » ouvre l'aide, chapitre « Mise en place » (mep09 à mep13), par `ouvrirAideChapitre`. Le décompte passe à dix étapes obligatoires (onze avec l'étape facultative) ; le rappel de l'accueil et la question adm01 citent OTP, et la visite de l'administration dit que le bouton de chaque étape ouvre « le bon écran ou la marche à suivre ». L'onglet Synchronisation (`ongletSynchro`) a une partie « OTP, l'outil de synchronisation » (texte échappé, adresses « à vérifier dans la documentation d'OTP », `OTP_CLES`), sans champ ni lien, avec un bouton branché par `brancherSynchro`. Vérifié par `t40` ; `t12` et `t28` adaptés. Reste « à compléter » : ce qu'OTP écrit dans `Sync_metadata`.

**Constat.** La mise en place guidée (premiers pas) suppose que la table des dossiers existe déjà. Elle n'explique pas comment installer OTP, le widget qui synchronise Démarche Numérique vers Grist, ni comment obtenir les deux clés qu'il demande. La documentation ne décrit pas non plus cette étape, alors que tout le fonctionnement en dépend.

**Proposition.**

1. Ajouter aux premiers pas une étape « Installer OTP » avant la reconnaissance des élèves : créer le document, ajouter la vue personnalisée d'OTP, lui accorder l'accès complet, créer le jeton d'API de Démarche Numérique (lecture seule, limité à la démarche, réseaux autorisés d'OTP, durée limitée) et la clé d'API de Grist, tester la connexion, lancer la première synchronisation. L'étape se valide d'elle-même quand la table `Demarche_<numéro>_champs` existe et contient des dossiers.
2. Reprendre la même procédure dans `docs/GUIDE_FONCTIONNEL.md` (chapitre Démarche Numérique → Fichiers → widget) et dans l'aide, à partir de `docs/INSTALLATION_OTP.md`.
3. En profiter pour documenter ce qu'OTP écrit dans `Sync_metadata` (point resté « à compléter » de P55).

**Effort.** Moyen.

**Risque.** Le widget ne doit jamais demander, afficher ni stocker le jeton de Démarche Numérique ou la clé de Grist : il explique seulement où les saisir dans OTP. L'adresse d'OTP et les adresses réseau à autoriser peuvent changer : les donner comme « à vérifier dans la documentation d'OTP ».

<sub>Emplacement : 29 vuePremiersPas, corpsEtapePP, etatPremiersPas ; 20 etapesDemarrage, ongletSynchro ; 05 FAQ ; docs/GUIDE_FONCTIONNEL.md ; docs/INSTALLATION_OTP.md.</sub>

### P134. Accueil : déplacer ou masquer des modules, par service

- [x] À faire

**Réalisé en alpha 0.73.12**, avec P130. Mode « Organiser l'accueil » (`S.accOrganiser`, dans la page d'accueil, sans page nouvelle) : poignée de glisser-déposer limitée à l'espace, boutons ↑ ↓ (clavier, tactile ; focus gardé, position annoncée), « Masquer » / « Afficher », « Enregistrer », « Revenir à l'ordre d'origine », « Revenir au réglage du profil », « Fermer ». Deux niveaux : le réglage d'un profil (clé `accueil_profils` de `Parametres_generaux`, `{ profil: { espace: { ordre, masquees } } }`, réservée à l'administration par la règle existante ; proposé seulement avec l'administration en modification et les profils activés ; relu juste avant l'écriture et fusionné ; 60 000 caractères au plus) ; la préférence de la personne par-dessus, espace par espace (`accueilPerso`, ajouté aux filtres mémorisés `FILTRES_MEMO`). Masquer n'est pas interdire : seules les tuiles que le profil voit déjà sont rangées ou masquées ; une tuile inconnue, d'un autre espace ou non ouverte est ignorée ; une tuile nouvelle vient à la fin de son espace ; une tuile masquée n'est pas dessinée, donc aucun chiffre n'est calculé pour elle ; la recherche de l'accueil trouve les tuiles masquées et les ouvre ; un espace dont toutes les tuiles sont masquées affiche un message, et la visite saute l'étape de la grille (P51). En consultation seule, seule la préférence personnelle se règle. Écarts : pas de garde « non enregistré » en quittant le mode (le brouillon est laissé de côté ; seul le changement de niveau avertit) ; « Effacer mes filtres mémorisés » efface aussi la préférence personnelle (décision à prendre).

**Décidé le 8 décembre 2026 :** « Effacer mes filtres mémorisés » n'efface que les filtres, onglets et tris : l'accueil organisé par la personne est protégé (pour le défaire : « Organiser l'accueil », puis « Revenir au réglage du profil ») ; le défaut ancien est corrigé.

**Réalisé en alpha 0.73.13.** `oublierFiltres` (module 20) remet tout de suite chaque champ de `FILTRES_MEMO` sauf `accueilPerso` à sa valeur de départ (`FILTRES_DEPART`, copiée de `S` au chargement), ne laisse dans le navigateur que `{ accueilPerso }` s'il existe, et aligne `_filtresMemo` sur `filtresEnJSON()` (forme commune avec `memoriserFiltres`) : l'affichage suivant ne réécrit plus les anciens filtres. Elle rend `true` si un accueil organisé est gardé ; le clic (module 05) redessine la page et l'annonce. Question gen05 de l'aide mise à jour. Vérifié par `t40` (filtres effacés tout de suite et après trois affichages, accueil gardé, relecture du navigateur) ; `t37` adapté (deux accès `S[k]` de plus, sur les noms de `FILTRES_MEMO`).

**Lien avec la rapidité (alpha 0.73.9).** Depuis P87, la liste des tuiles est une constante hors de `vueMenu` (`TUILES`, module 05) : c'est elle qu'un réglage d'ordre ou de masquage lira. Trois chiffres sont gardés d'un affichage à l'autre (`CHIFFRES_GARDES`) ; ils ne dépendent ni de l'ordre ni des tuiles masquées. Une tuile masquée ne doit pas pour autant faire calculer son chiffre.

**Lien avec la réorganisation (alpha 0.73.10).** Depuis P119, l'ordre des tuiles de chaque espace et la page qu'ouvre chaque tuile viennent du registre des pages (`PAGES_DU_WIDGET`, module 04) : un réglage d'ordre ou de masquage n'aura qu'une liste à suivre.

**Constat.** L'ordre et la liste des tuiles de l'accueil sont les mêmes pour tous les profils d'un service. Un secrétariat qui ne se sert pas du conseil de discipline (il le traite autrement) le voit quand même, et ne peut pas mettre le publipostage en premier.

**Proposition.** Un mode « Organiser l'accueil » : déplacer les tuiles par glisser-déposer (avec des boutons ↑ ↓ pour le clavier et le tactile) et masquer celles dont on ne se sert pas. Réglage par service (posé par l'administrateur pour tout un profil), avec si possible une préférence par personne par-dessus. Bouton « Revenir à l'ordre d'origine ».

**Effort.** Grand.

**Risque.** Masquer n'est pas interdire : c'est un confort d'affichage, les droits restent ceux des profils (une tuile masquée ne retire aucun droit, une tuile déplacée n'en donne aucun). Un module ajouté par une mise à jour doit apparaître même si l'ordre a été réglé avant. Recherche de l'accueil, visite guidée et aide citent les tuiles : à garder cohérents. À coordonner avec P119 (déclarer une page à un seul endroit) et P130.

<sub>Emplacement : 05 vueMenu (table T, tuile) ; 04 SERVICES_DEF, ESPACES_GENERAUX ; 17 profils et droits ; 20 FILTRES_MEMO (préférences par personne) ; 27 VISITES.</sub>

### P135. Visites guidées : les retravailler et détailler certains points

- [ ] À faire

**Reporté (alpha 0.73.12).** La liste des points à détailler reste à établir avec le propriétaire, visite par visite. Depuis P134, une étape qui vise une grille de tuiles toutes masquées est sautée (P51) ; la carte « Visite guidée » remplace le lien du bas de l'accueil (P130).

**Décidé le 8 décembre 2026 :** le propriétaire établit lui-même la liste des points à revoir, visite par visite ; le travail reprend quand la liste est prête. Rien ne change dans le code.

**Constat.** Les visites guidées passent trop vite sur certains points qui demandent un peu plus d'explication, et plusieurs écrans ont changé depuis leur écriture (propositions P1 à P75).

**Proposition.** Relire chaque visite avec le propriétaire : lister les points à détailler, ajouter les étapes manquantes, mettre à jour celles qui décrivent un écran modifié, et vérifier que chaque étape pointe encore un élément qui existe. Ajouter une visite pour les nouveautés importantes (réglages d'établissement, listes d'envoi si P131 est faite).

**Effort.** Moyen (surtout de la rédaction).

**Risque.** Une étape qui vise un élément absent pour le profil doit être sautée sans attente (P51) ; textes à garder courts.

<sub>Emplacement : 27 VISITES, montrerEtape, attendreElement, proposerVisite. La liste des points à détailler est à établir avec le propriétaire.</sub>

### P136. FREGATA : se servir de l'INE et de l'INA pour rattacher les élèves, d'une année à l'autre

- [ ] À faire

**Reporté (alpha 0.73.12).** Une étude d'abord (quelles informations suivent l'élève d'une année à l'autre, service par service), puis la saisine du DPO, avant tout code.

**Décidé le 8 décembre 2026 :** une étude d'abord : recenser, service par service, ce qui doit suivre l'élève d'une année à l'autre et pendant combien de temps ; elle devient la pièce principale d'un dossier unique pour le DPO, préparé à partir de la documentation existante, que le propriétaire relit puis envoie. Rien n'est programmé avant l'avis du DPO. Les deux projets sont dans `docs/ETUDE_INE_INA.md` et `docs/DOSSIER_DPO.md`, à relire et à compléter par l'établissement.

**Constat.** L'import FREGATA contient l'INE et l'INA de chaque élève, mais le rapprochement avec les dossiers se fait sur le nom et la date de naissance. D'une année scolaire à l'autre, le numéro de dossier de Démarche Numérique change : rien ne relie aujourd'hui l'élève de l'an dernier à son nouveau dossier, et tout ce qui est rangé par numéro de dossier (suivi, corrections, notes, santé, dossier scolaire…) repart de zéro.

**Proposition.** À étudier avant de coder :

1. garder l'INE (et l'INA) de chaque élève dès qu'un import FREGATA le donne, rattaché à son dossier ;
2. s'en servir comme clé de rapprochement prioritaire, avant le nom et la date de naissance ;
3. au changement d'année, proposer un rapprochement « élèves déjà présents l'an dernier » fondé sur l'INE, avec validation par une personne, puis reprendre pour ces élèves les informations qui doivent suivre (à lister avec le propriétaire, service par service).

**Effort.** Grand (une étude d'abord : quelles données suivent l'élève, lesquelles repartent de zéro).

**Risque.** L'INE est un identifiant national : à traiter comme une donnée protégée (droits par domaine, jamais dans un export sans nécessité) et à citer dans la saisine du DPO. Un mauvais rapprochement reporterait les données d'un élève sur un autre : validation humaine obligatoire, et retour arrière possible. Durées de conservation : ce qui suit l'élève d'une année à l'autre doit rester justifié.

<sub>Emplacement : 09 importerFregata, rapprocher, cleFreg, ENTETES_FREGATA, calculerAnomalies ; 20 TABLES_PAR_DOSSIER, purge des élèves partis ; changement d'année (17, 20) ; docs/DECISIONS.md pour les choix de conservation.</sub>

### P137. Tableaux de travail : un peu plus de tableur (totaux…)

- [x] À faire

**Réalisé en alpha 0.73.12.** Dans l'éditeur, une partie « Totaux et colonnes calculées (facultatif) » : un total par colonne choisi dans une liste (aucun, somme, moyenne, nombre de cases remplies, nombre de « oui » ; somme et moyenne pour les nombres seulement), un sous-total par classe, et jusqu'à dix colonnes calculées (somme ou différence de deux colonnes « Nombre » choisies dans des listes ; case vide comptée 0 ; résultat vide si l'une n'est pas un nombre). Aucune formule : ni `eval`, ni formule envoyée à Grist ou écrite dans un fichier ; chaque total est un texte. Réglages gardés dans la Config JSON du tableau (`totaux`, `sousTotaux`, `calculees`), écrits seulement s'ils servent : un tableau sans total garde exactement sa Config d'avant, son affichage et ses exports (vérifié par `t39` et la photographie du comportement). À l'écran, le total porte sur les lignes affichées et le dit (« Total des N lignes affichées (classe) · filtre « … » ») et suit chaque saisie. PDF (sous-totaux en gras, total au pied du dernier tableau), Excel (total hors du filtre automatique) et CSV (cellules passées par `celluleCSV`) ont les mêmes totaux. Une information protégée n'a pas de total ; une valeur « non communiqué » donne « non communiqué ». « Dupliquer » reprend les totaux. Écarts : dans les exports, le total porte sur toutes les lignes exportées (les exports ne suivent pas le filtre des lignes, comme avant), ce que l'éditeur et la note d'export disent ; avec des sous-totaux, l'onglet « Toutes » ne se trie pas et la feuille Excel « Toutes les classes » n'a pas de filtre automatique (un tri mêlerait sous-totaux et élèves).

**Constat.** Un tableau de travail affiche et laisse saisir des valeurs, mais n'offre presque aucun calcul : pas de total, pas de comptage.

**Proposition.** Ajouter un petit nombre de fonctions de tableur, sans en faire un tableur complet : ligne de total en pied (somme, moyenne, nombre de cases remplies, nombre de « oui ») par colonne, sous-totaux par classe, et éventuellement une colonne calculée simple (somme ou différence de deux colonnes). Les totaux figurent aussi dans les exports PDF, Excel et CSV, à l'identique (P26).

**Effort.** Moyen.

**Risque.** Aucune formule libre saisie par l'utilisateur (ni `eval`, ni formule envoyée à Grist ou écrite dans un CSV : voir `celluleCSV`). Les totaux doivent suivre le filtre affiché et le dire. Colonnes protégées : un total ne doit pas révéler une donnée que le profil ne lit pas.

<sub>Emplacement : 08 vueTableau, vueEditeur, valeurTravail, exporterCSV, excelTableau, pdfTableau, feuillesTableau.</sub>

---

## 7. Suites des propositions de rapidité (alpha 0.73.9)

Quatre constats faits en réalisant les propositions P76 à P94. Ils n'étaient pas corrigés en alpha 0.73.9 : le premier est un défaut ancien, hors du sujet de la rapidité ; le deuxième demande une lecture de plus, donc un choix ; les deux derniers, relevés en relisant P86, sont aussi des défauts anciens (ils sont dans l'alpha 0.73.8), dont la correction touche « ↶ Annuler » ou l'ordre des enregistrements. Les quatre sont corrigés en alpha 0.73.12 : P140 par un refus de l'annulation quand la ligne a été complétée, P141 avec une attente bornée à 20 secondes.

### P138. Six recherches redessinent leur page sans vérifier qu'elle est encore affichée

- [x] À faire

**Réalisé en alpha 0.73.12.** Une seule vérification, dans `rechercheVive` (module 02) : la page affichée au moment de la frappe est notée, et rien n'est redessiné si une autre page a été ouverte avant la fin de l'attente. Les six recherches passent par `rechercheVive` ; la page des examens garde son nom quand on change d'onglet, sa recherche marche toujours. Chaque cas rejoué dans `t39`, aussi sur l'alpha 0.73.11 pour montrer le défaut.

**Constat.** Six champs de recherche rappellent l'affichage de leur page 140 ms après la dernière frappe, sans vérifier que cette page est encore à l'écran : récapitulatif des autorisations, cahiers, options, publipostage, dossier scolaire, examens. Une frappe suivie d'un changement de page en moins de 140 ms redessine l'ancienne page par-dessus la nouvelle ; un clic sur le menu remet tout en ordre. Le défaut est ancien (il est dans l'alpha 0.73.8) et ne donne accès à rien de plus : la page redessinée est celle que le profil venait d'ouvrir. Les recherches reprises en alpha 0.73.9 (aide, annuaire, tableau de travail, « Modifications », pensions) ont cette vérification. Le même défaut, sur la recherche de la liste des tableaux, a disparu avec P80 : c'est ce qui change le chemin du test à clics au hasard (`t2`).

**Proposition.** Une vérification de `S.page` dans chaque appel, ou une seule dans `rechercheVive` : noter la page au moment de la frappe, et ne rien redessiner si elle a changé.

**Effort.** Petit.

**Risque.** Faible. Vérifier que la recherche fonctionne toujours dans une page ouverte sur un onglet (examens).

<sub>Emplacement : 02 rechercheVive ; 15 vueAutorisations (#a-q), vueCahiers (#c-q) ; 16 vueOptions (#o-q) ; 23 publipostage (#pp-q) ; 24 vueDossier (#dsc-q) ; 25 vueExamens (#exa-q).</sub>

### P139. Dossier scolaire : deux personnes peuvent encore créer la même ligne

- [x] À faire

**Réalisé en alpha 0.73.12.** `lireAvantDsc` lit la table du dossier scolaire avant chaque écriture, premier enregistrement de la session et compte non reconnu compris (les marques `_dscMajLocale` et `_dscDouteuse` sont retirées). La lecture est transmise comme état d'avant pour « ↶ Annuler », création d'une pièce comprise. Une lecture de plus dans ces deux cas ; trois libellés de `banc/t34` sont adaptés exprès (nombre de lectures). `t34`, `t35` et `t36` passent en entier.

**Constat.** Depuis l'alpha 0.73.9 (P86), le widget lit la table du dossier scolaire juste avant d'écrire une pièce ou une date limite d'examen : une ligne qu'une autre personne vient de créer est modifiée, pas créée une seconde fois. Dans deux cas, il décide encore d'après la copie lue plus tôt, comme dans les versions précédentes : au premier enregistrement de la session (il n'a pas encore appris le texte que Grist écrit comme auteur pour ce compte), et quand le compte n'est pas reconnu (profils non installés, texte d'auteur non reconnu). Deux personnes peuvent alors créer chacune la ligne « _examens » des dates limites, ou la ligne d'une même pièce. Ce n'est pas une régression : la version précédente créait ces deux lignes dans les mêmes conditions.

**Proposition.** Lire la table avant d'écrire dans tous les cas, et la transmettre comme état d'avant pour « ↶ Annuler ».

**Effort.** Petit.

**Risque.** Une lecture de plus par enregistrement dans ces deux cas (saisie en série plus lente quand le compte n'est pas reconnu). Repasser `banc/t34` et `banc/t36` (saisie à deux sur le même document).

<sub>Emplacement : 24 lireAvantDsc, majLocalePossibleDsc, enregistrerPiece, ecrireDsc ; 25 enregistrerDateLimite.</sub>

### P140. « ↶ Annuler » une création supprime la ligne avec ce qu'une autre personne y a saisi

- [x] À faire

**Réalisé en alpha 0.73.12**, par la première branche de la proposition (refus, pas de corbeille). Chaque ligne créée par une action annulable est notée avec les valeurs envoyées (`lignesCreees`, module 20) ; avant d'annuler, la ligne est relue (`actionsAnnulation`, une lecture par table, seulement quand l'action a créé des lignes). Inchangée : supprimée comme avant. Changée (une valeur envoyée différente, une colonne non envoyée remplie, ou `Modifie_par` d'une autre personne) : l'annulation est refusée en entier, rien n'est écrit, avec le message « Une autre personne a complété cette ligne depuis : elle n'est pas supprimée. Corrige-la à la main si besoin. » Ligne illisible : l'annulation est remise dans la pile, avec un message. Dates limites d'examen : seule la date posée est retirée du JSON relu (`retirerDatePosee`), refus si une autre personne l'a changée. Après relecture : une écriture sans annulation de la même personne (date de saisie d'un tableau, renumérotation d'un avoir) met à jour la ligne notée (`noterSurCreations`), et une colonne de formule ajoutée par l'établissement ne bloque pas l'annulation si la description des tables (`_grist_Tables`, `_grist_Tables_column`) est lisible. Écart : `Modifie_le` n'est pas comparé (sa valeur à la création demanderait une lecture de plus à chaque création) ; une modification par une autre personne change de toute façon le contenu ou `Modifie_par`. `banc/t35` est adapté exprès (une lecture de plus en annulant une création).

**Constat.** Annuler une création, c'est supprimer la ligne créée, sans la relire et sans corbeille (`inverser`, `annulerDerniere`, module 20). Si une autre personne a complété cette ligne entre-temps, sa saisie disparaît avec elle. Deux cas démontrés à deux sessions : X crée une pièce du dossier scolaire, Y y ajoute un lien, une date de validité et une note, X clique « ↶ Annuler » : la ligne disparaît de Grist, rien ne va à la corbeille. X pose la première date limite d'examen (création de la ligne « _examens »), Y ajoute deux dates, X annule : les trois dates disparaissent. Le défaut est ancien (il est dans l'alpha 0.73.8). Il est devenu le cas ordinaire depuis P86 : la seconde personne lit la table avant d'écrire et complète toujours la ligne de la première, là où la version précédente créait parfois une seconde ligne, qui survivait à l'annulation.

**Proposition.** Avant d'annuler une création, relire la ligne. Si elle ne porte plus ce qui a été créé (contenu, `Modifie_le` ou `Modifie_par` différents), refuser avec un message, ou au moins l'envoyer à la corbeille. Pour les dates limites d'examen, retirer la date posée du JSON relu plutôt que supprimer la ligne.

**Effort.** Moyen.

**Risque.** Moyen : « ↶ Annuler » sert à toutes les tables. Garder l'annulation simple quand la ligne n'a pas changé. Repasser `banc/t35` et `banc/t36`.

<sub>Emplacement : 20 inverser, annulerDerniere ; 24 enregistrerPiece ; 25 enregistrerDateLimite.</sub>

### P141. Deux saisies coup sur coup pour le même élève s'écrasent ou se doublent

- [x] À faire

**Réalisé en alpha 0.73.12.** Nouvelle file `enFile(cle, fn)` (module 02) : `majVieScolaire`, `majWeekend`, `enregistrerPiece`, `majDonneesExamen` (dispense d'EPS, aménagements) et `enregistrerDateLimite` s'enchaînent, par table, sur la promesse du précédent ; un échec ne bloque pas les suivants. Écart, après relecture : l'attente est bornée à 20 secondes ; passé ce délai, l'enregistrement suivant part quand même, avec le message « Un enregistrement précédent ne répond pas (connexion à Grist ?). Le suivant part quand même : vérifie ensuite ce qui a été enregistré. » Une page quittée pendant l'attente n'est pas redessinée par-dessus la nouvelle (`vueNotee`). Chaque cas du constat rejoué dans `t39` avec des réponses de Grist retardées ; `t34`, `t35` et `t36` passent en entier.

**Constat.** Deux saisies de la même session pour le même élève, à moins d'un quart de seconde d'écart, se gênent : la lecture d'avant écriture de la seconde part avant le retour de l'écriture de la première. Chambre puis remarque d'un élève qui n'a pas encore de ligne de vie scolaire : deux lignes dans Grist, et l'affichage ne garde que la dernière (la chambre saisie disparaît). Deux nuits de week-end cochées coup sur coup : la première est perdue dans Grist. La même pièce du dossier scolaire ou la même dispense d'EPS enregistrée deux fois de suite (double clic) : deux lignes. Dans tous ces cas la copie en mémoire reste égale à Grist : c'est la saisie qui est perdue ou doublée. Le défaut est ancien ; P86 a réduit la fenêtre sans la fermer (nuits de week-end : 120 ms au lieu de 240 ms avec des réponses de Grist en 120 ms). Le cahier d'internat et la page des week-ends appellent `majVieScolaire` et `majWeekend` sans attendre la fin de la saisie précédente.

**Proposition.** Mettre en file les enregistrements d'une même table, ou au moins d'un même élève : chaque `majVieScolaire`, `majWeekend`, `enregistrerPiece` ou `majDonneesExamen` s'enchaîne sur la promesse du précédent, pour que sa lecture d'avant écriture parte après le retour de l'écriture précédente.

**Effort.** Petit.

**Risque.** Faible. Une saisie en attente ne doit pas bloquer les suivantes quand la précédente échoue. Repasser `banc/t34` et `banc/t36` (saisies rapprochées avec des réponses de Grist retardées).

<sub>Emplacement : 15 majVieScolaire, majWeekend, cahier d'internat, page des week-ends ; 24 enregistrerPiece ; 25 majDonneesExamen.</sub>

## 8. Constats du dossier DPO et suites des décisions du 8 décembre 2026

Ces propositions viennent de l'inventaire fait pour le dossier du DPO (`docs/DOSSIER_DPO.md`, 8 décembre 2026, code lu à l'alpha 0.73.12) et des relectures de l'alpha 0.73.13. Ce ne sont pas des défauts nouveaux : ce sont des écarts entre ce que le widget permet et ce qu'un établissement attend sans doute. P142 et P143 attendent l'avis du DPO ; P147 à P149 attendent une décision du propriétaire.

### P142. Le CPE lit et modifie les fiches santé et le carnet de l'infirmerie

- [ ] À faire

**Constat.** Avec les profils de départ, le CPE a les données médicales en modification : il lit les colonnes médicales du formulaire, mais aussi les fiches santé et le carnet de bord tenus par l'infirmier, et peut les modifier. La décision du 2 décembre 2026 ne portait que sur la lecture des données médicales par le CPE.

**Proposition.** Distinguer trois niveaux : colonnes médicales du formulaire (lecture), fiche santé (lecture seule ou fermée), carnet de bord de l'infirmerie (fermé), selon l'avis du DPO sur le secret professionnel de l'infirmier (question B5 du dossier).

**Effort.** Moyen (droits, règles Grist, écrans de l'infirmerie).

**Risque.** Moyen : ne rien retirer au profil Infirmier ; prévenir le CPE avant la mise à jour.

### P143. L'INE et l'INA n'ont pas de protection qui leur soit propre

- [ ] À faire

**Constat.** L'INE peut apparaître à plusieurs endroits : colonne du formulaire si elle est reliée, fiche de l'élève, champs proposés dans les tableaux de travail et les courriers, export FREGATA (fermé par le droit FREGATA). Il est donc lisible par tout profil qui lit les élèves, Enseignant compris.

**Proposition.** Selon l'avis du DPO (question B7) : ranger l'INE et l'INA dans une famille protégée, les retirer des tableaux de travail et des courriers, et les garder seulement pour le secrétariat.

**Effort.** Moyen.

**Risque.** Faible, si l'étude INE/INA (P136) est menée en même temps.

### P144. Import FREGATA : écarter aussi les colonnes « RIB » et « Titulaire »

- [ ] À faire

**Constat.** L'import FREGATA écarte les colonnes dont l'en-tête contient IBAN, BIC, Banque ou Bureau. Une colonne « RIB » ou « Titulaire du compte » serait importée et lisible par les profils qui ont le droit FREGATA.

**Proposition.** Ajouter « RIB » et « Titulaire » (et toute variante relevée dans les exports réels) à la liste des colonnes écartées, et le vérifier dans le banc.

**Effort.** Petit.

**Risque.** Faible : vérifier qu'aucune colonne utile ne contient ces mots.

### P145. Tables d'une nouvelle démarche sans protection avant la saisie de leurs règles

- [ ] À faire

**Constat.** Au changement d'année ou de démarche, OTP crée de nouvelles tables. Elles ne sont protégées qu'une fois leurs règles saisies à la main dans Grist ; entre la première synchronisation et cette saisie, tout compte invité peut les lire. L'écran Année scolaire le dit, mais l'étape n'est pas dans la liste « Passer à l'année suivante ».

**Proposition.** Ajouter l'étape « Saisir les règles de la nouvelle démarche, avant la première synchronisation » à la liste « Passer à l'année suivante », et l'alerte de l'accueil tant que la vérification des règles signale ces tables.

**Effort.** Moyen.

**Risque.** Faible.

### P146. Note adressée à l'infirmerie, supprimée, lisible dans la corbeille

- [ ] À vérifier

**Constat.** D'après le code, une note adressée à l'infirmerie, supprimée par son auteur, va dans la corbeille, que l'administration lit. Elle sortirait ainsi du cercle des lecteurs de l'infirmerie. À confirmer par un essai sur un document sans donnée réelle.

**Proposition.** Si l'essai le confirme : ne pas copier dans la corbeille le contenu d'une note réservée à un service, ou réserver ces lignes de la corbeille aux lecteurs de ce service.

**Effort.** Petit.

**Risque.** Faible.

### P147. Confirmation avant de remplacer un import FREGATA

- [ ] À décider

**Constat.** Depuis l'alpha 0.73.13 (décision P82), un import FREGATA ne s'annule plus. Une ligne « Avant d'importer » le dit à côté du bouton, mais choisir un fichier remplace aussitôt l'import en place.

**Proposition.** Quand un import est en place, demander une confirmation (« Remplacer l'import en place ? Cet import ne pourra pas être annulé. »). Un clic de plus à chaque import.

**Effort.** Petit.

**Risque.** Faible.

### P148. Bandeau d'alerte plus mesuré quand seule une règle de refus manque

- [ ] À décider

**Constat.** Tant que la nouvelle ligne de règle de P126 (réserver `webmail_hotes` au propriétaire) n'est pas saisie, l'accueil du propriétaire affiche le bandeau rouge « Les données des élèves ne sont pas encore protégées… (santé, IBAN compris) ». Ce message est exact en général, mais alarmant quand il ne manque qu'une ligne qui refuse l'écriture d'un réglage.

**Proposition.** Quand les seuls écarts portent sur des lignes qui ne font que refuser l'écriture d'une table lisible par tous, afficher une alerte plus douce, qui nomme la ligne à ajouter.

**Effort.** Petit.

**Risque.** Moyen : c'est un message de sécurité ; ne jamais l'adoucir quand une protection de lecture manque.

### P149. Année des numéros d'avoir : une seule source

- [ ] À décider

**Constat.** Depuis l'alpha 0.73.13 (décision P101), la date de rentrée fait foi pour l'année des titres de l'intendance. Les numéros d'avoir (« AV-2026-… ») gardent l'année du calendrier des tarifs, pour ne jamais changer une série en cours. Au lycée, les deux années sont les mêmes : rien ne se voit.

**Proposition.** Prendre l'année de rentrée pour une nouvelle série seulement quand aucun avoir de l'année scolaire n'existe encore. Règle P40 gardée (aucun numéro redonné).

**Effort.** Petit.

**Risque.** Faible, à vérifier avec l'agence comptable.

