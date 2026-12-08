# Gestion des élèves : passer à la version alpha 0.73

Note pour l’administrateur de l’établissement pilote.

Cette version renforce la protection des données des élèves. Elle demande trois choses :

- mettre à jour le widget ;
- ressaisir une partie des règles d’accès dans Grist ;
- changer un réglage du profil « Vie scolaire ».

Comptez environ une heure, tests compris. Faites tout depuis le **compte propriétaire** du document. Seul ce compte voit et modifie les règles d’accès.

Dans cette note, les menus de Grist sont nommés comme dans Grist en français. Le widget parle parfois de « Règles spéciales » : dans Grist, c’est la rubrique « Règles avancées ».

---


## Publication alpha 0.73.13 (décisions du 8 décembre 2026)

Cette publication applique les décisions prises par le propriétaire le 8 décembre 2026 (`docs/DECISIONS.md` ; l’état de chaque proposition est noté dans `docs/PROPOSITIONS.md`). **Elle change le comportement du widget à des endroits précis**, et seulement là où une décision le demande : la liste de mise en place et l’onglet Synchronisation (OTP), « Effacer mes filtres mémorisés », la liste des webmails autorisés (au seul propriétaire du document), le nombre maximal d’options (plus de limite au départ), l’import FREGATA (plus de copie dans la corbeille, plus d’annulation), la reconnaissance de la personne connectée, l’année écrite dans les titres de l’intendance, l’effectif pluriannuel autour de minuit, le nom du CSV d’un tableau de travail, quatre petits restes de l’administration et de la vie scolaire, et le dessin du logo d’un espace. Tout le reste est identique à l’alpha 0.73.12.

Plusieurs décisions du même jour **ne changent rien au code** : l’étude sur l’INE et l’INA puis la saisine du DPO (P136), le dossier pour le DPO (préparé à part : `docs/DOSSIER_DPO.md` et `docs/ETUDE_INE_INA.md`), les visites guidées (P135, liste à établir par le propriétaire), les listes d’envoi (P131, plus tard), le message court des signalements (P127), la confirmation renforcée de la purge (P3), Mél proposé d’office (P63), le texte des options (P66), l’ancienne adresse des dossiers d’inscription (P1), la lecture des données médicales par l’Administrateur, les bourses visibles par l’Enseignant, le réglage « Qui est concerné » laissé à la vie scolaire (P64), les délégués cochés d’office au conseil de discipline, la numérotation des avoirs (P40) et les listes « déjà proposées ailleurs » du formulaire (P117).

**Une règle Grist à ajouter, par le propriétaire du document** (P126, voir « Ce qu’il faut régler »). Le widget ne pose pas ses règles lui-même : l’onglet Administration › Règles Grist donne la ligne à saisir, et la vérification automatique dit si elle manque. **Rien à installer** : pas de « Compléter l’installation », aucune table ni colonne nouvelle. Le widget ne contacte aucun site nouveau. Rechargez le document (Ctrl + F5 si besoin) et vérifiez que la barre affiche « alpha 0.73.13 ».

### Ce qui change à l’écran

- **Liste de mise en place : « Installer OTP » (P133).** Administration › Liste de mise en place commence par l’étape « Installer OTP ». Elle se coche d’elle-même quand la table « Demarche_<numéro>_champs » existe et contient des dossiers, avec le même contrôle que l’étape des premiers pas (aucune lecture de plus quand les dossiers sont déjà reçus). Sinon, elle dit « La table … n’existe pas encore » ou « … ne contient encore aucun dossier : lance la première synchronisation dans OTP ». Son bouton « Voir la marche à suivre » ouvre l’aide au chapitre « Mise en place ». Le décompte passe de « n étapes sur 9 » à « n étapes sur 10 » (onze étapes en tout, avec l’étape facultative des documents). Le rappel « Mise en place » de l’accueil cite OTP en tête : « (OTP, dossiers, classes, tarifs, utilisateurs, règles) ». La question adm01 de l’aide et la visite guidée de l’administration suivent.
- **Onglet Synchronisation : rappel d’OTP (P133).** Une partie « OTP, l’outil de synchronisation » dit ce que fait OTP, renvoie à la marche à suivre pour l’installer ou pour renouveler son jeton de Démarche Numérique, et rappelle que le jeton et la clé se saisissent seulement dans OTP. L’adresse d’OTP et ses réseaux y sont « à vérifier dans la documentation d’OTP ». Un bouton « Voir la marche à suivre pour OTP » ouvre l’aide. **Aucun champ pour une clé ou un jeton, aucun lien vers OTP.**
- **« Effacer mes filtres mémorisés » (P134).** Les filtres, onglets et tris reviennent tout de suite à leur valeur de départ, sans recharger le widget, et ils restent effacés après F5. **L’accueil organisé par la personne est gardé.** Message : « Filtres, onglets et tris effacés : chaque page reprend ceux de départ. Ton accueil organisé est gardé. » Pour défaire l’accueil organisé : « Organiser l’accueil », puis « Revenir au réglage du profil » (question gen05 de l’aide). Le défaut ancien est corrigé : avant, le bouton vidait la mémoire du navigateur, mais les filtres en cours restaient et l’écran suivant les réécrivait.
- **Webmails autorisés : au seul propriétaire du document (P126).** Dans Modifications › « Réglages de la messagerie », la liste « Webmails autorisés » ne se modifie plus que par le **propriétaire du document**. Les autres, Administrateur compris, la voient en lecture, sans bouton, avec la phrase « Seul le propriétaire du document peut changer cette liste. » Le libellé dit « réglés par le propriétaire du document », le conseil « liste vide » dit « Le propriétaire du document la remplit… », et le message de refus d’un webmail hors liste dit « … autorisés par le propriétaire du document ». Les autres réglages de la messagerie (nom et adresse du webmail, signature, taille des courriels groupés) ne changent pas : l’Administrateur les règle toujours, mais, une fois la liste remplie, l’adresse du webmail doit en faire partie. À la première ouverture de la page, la liste s’affiche un instant en lecture, puis devient modifiable pour le propriétaire, une fois ses droits lus.
- **Restauration d’une sauvegarde par un Administrateur qui n’est pas propriétaire (P126).** Quand il restaure la table `Parametres_generaux`, la liste des webmails autorisés en place est gardée telle quelle (celle de la sauvegarde n’est pas reprise), et le message de fin le dit : « la liste des webmails autorisés est gardée telle quelle : seul le propriétaire du document la restaure ». Sans cela, Grist aurait refusé toute la table. Le propriétaire, lui, restaure toute la table, liste comprise, comme avant.
- **Nombre maximal d’options (P66).** **Au départ, il n’y a plus de limite** (valeur 0), comme avant l’alpha 0.73.8. Sur la fiche (onglet Vie scolaire), la mention « Deux options au maximum. » disparaît, et une troisième option s’enregistre. Dans les statistiques, la note de « Options demandées » ne dit plus « Un élève peut en choisir deux. » Le réglage reste : **un nombre déjà enregistré par l’établissement est respecté** (voir « Ce qu’il faut régler »).
- **Import FREGATA (P82).** L’ancien import **n’est plus copié dans la corbeille**, et **un import ne s’annule plus** par « ↶ Annuler ». La page le dit avant l’import, sur une ligne à part sous le bouton : « Avant d’importer : L’ancien import sera remplacé et cet import ne pourra pas être annulé : en cas d’erreur, réimporte le bon fichier. » (avant le tout premier import : « Cet import ne pourra pas être annulé… »). La confirmation d’un fichier trop court porte la même phrase, au lieu de « (qui ira dans la corbeille) ». Le message de fin se termine par « · « ↶ Annuler » ne défait pas un import ». La question sec01 de l’aide le dit aussi. Rien d’autre ne change : même contenu importé, mêmes contrôles du fichier (en-têtes requis, fichier trop court à confirmer, colonnes absentes signalées), colonnes nouvelles toujours ajoutées d’abord, par le propriétaire. Aucune confirmation de plus n’a été ajoutée à chaque import.
- **Reconnaissance de la personne connectée (P110).** Une seule règle, partout : celle qui décide déjà des droits à l’ouverture. Les espaces et les majuscules de l’adresse sont ignorés ; une adresse vide ne correspond à personne ; si l’adresse n’a pas pu être lue (rôle Lecteur de Grist) et qu’une seule ligne est visible, c’est la sienne. Une adresse connue ne prend jamais la ligne d’une autre personne. **Aucun droit ne change.** Ce qui peut se voir : dans la page Administration, l’encadré « Attention : ton adresse est enregistrée… » avec « Corriger » apparaît aussi quand votre propre adresse est enregistrée avec des espaces autour (avant, la ligne n’était pas retrouvée) ; il n’apparaît jamais pour l’adresse d’une autre personne. La mention « toi » et la page « Mon accès » suivent la même ligne. Dans les modèles de documents et le publipostage, le champ {utilisateur} (« Ton nom ») d’un compte Lecteur donne maintenant le nom de sa ligne au lieu d’un champ vide.
- **Année des titres de l’intendance (P101).** La date de rentrée (Administration › Année scolaire) fait foi partout : titres des pensions, du bilan, des PDF de lots, des avoirs, en-tête du tableau des tarifs, comme déjà le PDF des tarifs, les modèles de documents et l’accueil. Les noms des fichiers CSV et PDF de la liste des avoirs prennent aussi l’année de rentrée. **Quand le calendrier des tarifs commence l’année de la rentrée (votre cas), rien ne change.** Les numéros d’avoir ne changent pas : voir « À savoir ».
- **Effectif pluriannuel (P100).** L’onglet prend « aujourd’hui » comme le tableau des effectifs. Autour de minuit, surtout outre-mer, un nouveau mois apparaît maintenant au même instant sur les deux pages.
- **Nom du CSV d’un tableau de travail (P98).** Il suit la règle de l’export Excel : « Essai: tableau » donne « Essai_tableau.csv » (avant : « Essai_ tableau.csv »), comme « Essai_tableau.xlsx ». Le contenu du fichier ne change pas.
- **Quatre petits restes (P97).** Depuis la page d’un plan temporaire, quand aucun plan n’est ouvert, le retour mène à la liste des plans d’internat (avant : aux cahiers). La page des week-ends s’ouvre même si les trimestres des tarifs manquent : elle prend alors les trimestres de départ (T1 de la rentrée au 18 décembre, T2 du 4 janvier au 31 mars, T3 du 1er avril au 30 juin) ; avant, elle ne s’ouvrait pas. Les deux autres ne se voient pas : l’ancien réglage « colonnes » de l’année n’est plus écrit dans un document neuf, et la table `Candidatures` d’un document neuf n’a plus les colonnes `Resp` et `Commentaire`, jamais remplies (vos documents existants les gardent, intactes).
- **Logo d’un espace (P103).** Le mot « interface » n’a plus qu’un dessin, celui du logo de l’accueil. Le logo de la barre de chaque espace change d’un rien (quelques centièmes de pixel à sa taille), invisible à l’œil.

### Ce qu’il faut régler, et par qui

**1. La règle de la liste des webmails : le propriétaire du document, dans Grist, juste après la mise à jour (P126).** Le widget ne pose pas ses règles lui-même ; il faut ajouter une ligne au bloc de règles de la table `Parametres_generaux` que vous avez déjà saisi :

1. Dans Grist, ouvrez les permissions avancées, table `Parametres_generaux`.
2. Après la dernière ligne du bloc (« `newRec.Cle != rec.Cle` », U en rouge), ajoutez une ligne avec la condition :

   ```
   rec.Cle == "webmail_hotes" and user.Access != OWNER
   ```

   L’onglet Administration › Règles Grist donne cette ligne, avec son bouton « Copier ».
3. Passez **C, U et D en rouge** (R reste neutre : la liste reste lisible par tous). Enregistrez.
4. Revenez dans Administration › Règles Grist : la vérification doit être de nouveau au vert.

Tant que la ligne manque, la vérification signale pour `Parametres_generaux` « ligne 5 manquante : rec.Cle == "webmail_hotes" and user.Access != OWNER », l’étape « Protéger les données dans les règles Grist » de la liste de mise en place est décochée et le bandeau rouge « Les données des élèves ne sont pas encore protégées » s’affiche sur votre accueil. C’est voulu : posez la ligne tout de suite, le bandeau disparaît à la vérification suivante. Toutes les lignes de ce bloc ne font que refuser : un refus de l’une d’elles suffit, et la place de la ligne ne change rien à son effet ; la vérification, elle, compare les lignes dans l’ordre et attend celle-ci en dernier.

**2. La liste des webmails : le propriétaire du document, dans le widget (P126).** Ouvrez Modifications › « Réglages de la messagerie », zone « Webmails autorisés » : écrivez le nom du site du webmail du lycée, un par ligne (par exemple webmail.exemple.fr ; une adresse complète en https:// est acceptée, seul le nom du site est gardé), puis « Enregistrer la liste des webmails autorisés ». Vérifiez qu’aucun message « Attention : le webmail réglé … n’est pas dans la liste » ne s’affiche. Tant que la liste est vide, toute adresse https est acceptée, comme avant.

**3. Le nombre maximal d’options : l’administration, seulement si un 2 a été enregistré (P66).** Le widget ne change pas un réglage déjà enregistré. Si l’établissement a enregistré « Nombre maximal d’options » = 2 (même sans le modifier, en enregistrant ce bloc), **la limite de 2 reste**. Pour appliquer la décision : ouvrez la fiche d’un élève, onglet Vie scolaire, bloc replié « Réglages (administration) : langues proposées, nombre d’options », mettez **0**, et enregistrez. Si la mention « Deux options au maximum. » a disparu de la fiche après la mise à jour, il n’y a rien à faire.

**Prévenez les services**, en quelques phrases : un import FREGATA ne s’annule plus (en cas d’erreur, on réimporte le bon fichier) ; « Effacer mes filtres mémorisés » garde l’accueil organisé ; seul le propriétaire du document change la liste des webmails ; il n’y a plus de limite au nombre d’options.

**Pour la personne qui publie :** le numéro se change à un seul endroit (`VERSION_WIDGET`, module 01), puis `node construire.js`. Un nouveau test, `banc/t40_decisions.js`, est inscrit dans `npm test` et dans le relevé ; il compare chaque décision à l’alpha 0.73.12 publiée et a besoin de l’historique git (`git show 62bb5ea`) ou de `REF_07312=<copie de dist/widget_eleves_JS.js de l’alpha 0.73.12>`. Dix tests ont été adaptés, seulement là où une décision change ce qu’ils vérifient, sans retirer ni affaiblir de vérification : `t12` et `t28` (une étape de plus dans la liste de mise en place), `t24` et `t26` (nom du CSV), `t29` (valeur de départ des options ; les contrôles de la limite se font avec un réglage de 2), `t33` (« aujourd’hui » de l’effectif pluriannuel), `t35` (candidature sans `Resp`), `t36` (import sans corbeille ni annulation), `t37` (`anneeTarifs` retirée, deux accès de plus aux filtres, onglets de la fiche comparés à réglage égal), `t38` (règle et texte de la liste des webmails).

### Ce qu’il faut contrôler dans Grist

| Où | À faire | Résultat attendu |
|---|---|---|
| Barre du haut | Recharger le document (Ctrl + F5) | « alpha 0.73.13 ». Le widget s’ouvre sur l’accueil. |
| Administration › Règles Grist, compte propriétaire | Avant d’ajouter la ligne de P126 | `Parametres_generaux` : « ligne 5 manquante » ; bandeau rouge sur l’accueil. |
| Permissions avancées de Grist | Ajouter la ligne (voir plus haut), enregistrer, revenir dans l’onglet | Vérification au vert ; plus de bandeau rouge ; étape « Protéger les données » cochée. |
| « Voir en tant que » un Administrateur qui n’est pas propriétaire | Modifier dans Grist la valeur de la clé `webmail_hotes`, puis celle de la clé `messagerie` | `webmail_hotes` : refus de Grist. `messagerie` : accepté, comme avant. |
| Modifications › Réglages de la messagerie, compte propriétaire | Ouvrir la page, déplier le bloc | La liste devient modifiable après un court instant, sans clignotement gênant. La remplir et l’enregistrer. |
| Même page, compte Administrateur non propriétaire | Déplier le bloc | Liste en lecture, sans bouton, avec « Seul le propriétaire du document peut changer cette liste. » ; les autres réglages restent modifiables. |
| Modifications › « Signaler », puis Publipostage › Courriels | Ouvrir le webmail | Il s’ouvre (son site est dans la liste). |
| Administration › Données et RGPD, compte Administrateur non propriétaire | Restaurer `Parametres_generaux` depuis une sauvegarde | Aucune erreur ; message « … la liste des webmails autorisés est gardée telle quelle … » ; liste inchangée. Puis, en propriétaire : la liste de la sauvegarde revient. |
| Administration › Liste de mise en place | Lire la première étape et le décompte | « Installer OTP » cochée, avec le nombre de dossiers de « Demarche_<numéro>_champs » ; « n étapes sur 10 ». « Voir la marche à suivre » ouvre l’aide, chapitre « Mise en place ». |
| Administration › Synchronisation | Lire le bas de l’onglet, cliquer sur « Voir la marche à suivre pour OTP » | Partie « OTP, l’outil de synchronisation », sans champ ni lien ; l’aide s’ouvre au bon chapitre. |
| Accueil, n’importe quel compte | Organiser son accueil, régler quelques filtres (classe, onglet, tri), puis « Effacer mes filtres mémorisés » | Les filtres reviennent tout de suite ; l’accueil organisé reste ; après F5, les filtres restent effacés. |
| Élèves › une fiche, onglet Vie scolaire | Lire sous les options ; cocher trois options et enregistrer | Pas de « Deux options au maximum. » (sauf si un 2 est enregistré : voir plus haut) ; les trois options s’enregistrent. |
| Secrétariat › Synchronisation FREGATA | Lire la ligne sous le bouton ; faire un import réel ; regarder la corbeille et « ↶ Annuler » | « Avant d’importer : … ne pourra pas être annulé … » ; la corbeille ne grossit pas ; « ↶ Annuler » ne propose pas l’import. Un import qui apporte une colonne nouvelle se fait depuis le compte propriétaire, comme avant. |
| Même page, fenêtre étroite (400 pixels) | Lire la ligne « Avant d’importer » | Elle passe sous le bouton, sans débordement. |
| Administration › Utilisateurs, compte Administrateur | Si votre propre adresse y est enregistrée avec un espace autour ou une majuscule, rouvrir le widget | Vos droits ne changent pas. L’encadré « Attention : ton adresse est enregistrée… » propose « Corriger » ; « toi » est sur votre ligne ; « Mon accès » indique la même ligne. |
| Permissions avancées de Grist, Règles spéciales | Lire la case « Permission de voir les règles d’accès » | Décochée (la vérification le signale sinon). Cochée, tout compte passerait pour le propriétaire dans le bloc des webmails ; Grist refuserait quand même l’écriture. |
| Secrétariat › Modèles de documents, compte qui n’a déclaré qu’une autre personne (cas rare) | Aperçu d’un modèle avec {utilisateur} ; page Administration | {utilisateur} donne votre propre adresse ; pas de « toi » sur la ligne de l’autre personne. |
| Intendance › Pensions, Avoirs, Tarifs | Lire les titres ; créer un avoir d’essai si besoin | « Pensions 2026-2027 » (votre année) ; le prochain avoir garde la série en cours (« AV-2026-… »). |
| Vie scolaire › Plans d’internat | Ouvrir un plan temporaire, puis revenir | Retour sur la liste des plans. |
| Barre d’un espace | Regarder le logo « interface beau regard » | Aspect inchangé à l’œil. |

Si la barre affiche encore « alpha 0.73.12 » après Ctrl + F5, attendez quelques minutes : GitHub Pages met un peu de temps à servir la nouvelle page.

### Ce qui a été vérifié

- **Photographie complète du comportement** (outil `banc/instantanes.js`, document d’essai inventé, aucune donnée réelle), prise sur l’alpha 0.73.12 publiée puis sur cette version, avec la même couverture : 13 profils, 2 204 étapes, 1 992 vues, 210 exports, 188 écritures dans Grist, 513 messages, 10 exceptions attendues (comme dans la référence). **2 316 écarts, tous expliqués par une décision** :
  - logo d’un espace (P103) : 2 012 (le seul tracé du mot « interface », dans 1 946 barres d’espace et 66 vues), plus un écart partagé avec P82 ;
  - nombre d’options (P66) : 140 (fiche, statistiques, réglage affiché à 0, et 16 PDF de fiches et de statistiques) ;
  - import FREGATA (P82) : 59 (ligne « Avant d’importer », aide sec01, message de fin, titre de « ↶ Annuler ») ;
  - webmails (P126) : 30 (textes, liste en lecture pour l’Administrateur non propriétaire, ligne de règle, et 8 lectures des règles d’accès : 1 060 lectures au lieu de 1 052) ;
  - filtres (P134) : 26 (aide gen05) ; OTP (P133) : 25 (liste de mise en place, onglet Synchronisation, aide adm01) ;
  - nom du CSV (P98) : 12 ; colonnes de `Candidatures` (P97) : 11, **seuls écarts d’écriture** (table créée sans `Resp` ni `Commentaire`, candidature enregistrée sans `Resp`, sauvegarde qui suit) ; champ {utilisateur} d’un lecteur Grist (P110) : 1.
  - Aucun écart pour P100 et P101 : l’année des tarifs et celle de la rentrée sont les mêmes dans le document d’essai, comme au lycée.
- **Nouveau test `t40`** : 84 vérifications, aucune en échec. Chaque décision est jouée sur l’alpha 0.73.12 publiée (le cas d’avant) et sur cette version (le cas d’après), avec les mêmes gestes. Parmi elles :
  - P126, avec les règles Grist simulées : propriétaire accepté ; Administrateur non propriétaire refusé (il était accepté en 0.73.12) ; Secrétariat refusé, avant comme après ; clé `messagerie` écrite comme avant ; propriétaire reconnu même dans un document encore sans règle ; restauration par un Administrateur non propriétaire, sans erreur ;
  - P82 : second import, 205 lignes copiées dans la corbeille avant, aucune après ; même contenu importé ; aucune annulation proposée ; mêmes refus ;
  - P134 : filtres effacés tout de suite et encore après trois affichages, accueil organisé gardé ;
  - P110 : les trois endroits reconnaissent la même ligne dans les huit cas essayés (avant, ils ne s’accordaient pas dans cinq) ; mêmes droits qu’avant pour dix comptes (propriétaire, huit profils, compte non déclaré) ;
  - P101 : avec un calendrier des tarifs de 2025 et une rentrée 2026, titres « 2026-2027 » et avoirs « AV-2025-001 », « AV-2025-002 » comme avant ; la rentrée changée en cours d’année, numéro suivant « AV-2025-003 », sans toucher aux numéros donnés ;
  - P100 : 204 instants autour de minuit, dans quatre fuseaux (Paris, Guadeloupe, La Réunion, Nouméa) : aucun écart entre les deux pages (avant : 12 à 27 instants en écart sur 51, selon le fuseau) ;
  - P97 : page des week-ends sans trimestres, qui ne s’ouvrait pas en 0.73.12 ; document installé par l’alpha 0.73.12 puis « Compléter l’installation » : colonnes de `Candidatures` intactes, recrutement d’un maître au pair qui fonctionne ;
  - P103, dans Chromium : logos de l’accueil identiques au pixel près ; logo d’espace : 17 pixels nettement différents sur 4 567.
- **Relevé complet du banc d’essai** : 39 tests (`t1` à `t40`) et l’essai dans un vrai navigateur, 2 316 vérifications comptées (2 229 en alpha 0.73.12), aucun échec, aucun test hors délai ; le contrôle des bibliothèques (`npm run verifier`) est au vert. Par rapport à l’alpha 0.73.12, neuf tests diffèrent, sans aucune régression : la page FREGATA et la page Modifications sont un peu plus longues, celle des statistiques un peu plus courte (`t1`) ; deux tests à clics au hasard (`t2`, `t3`) suivent un autre chemin, comme d’une fois à l’autre ; le message d’import a son rappel (`t4`) ; `t12`, `t29`, `t36`, `t37` et `t38` ont des libellés adaptés aux décisions ; `t40` est nouveau.
- **Essai dans un vrai navigateur (Chromium)** : 41 vérifications réussies, aucune violation de la barrière de sécurité.
- Ces essais ont tourné sur le banc, pas dans le vrai Grist : d’où les contrôles ci-dessus.

### À savoir

- **Numéros d’avoir (P101, P40).** Les titres prennent l’année de la date de rentrée, mais **les numéros d’avoir gardent l’année du début du calendrier des tarifs**, comme avant. C’est voulu : une série « AV-2026-… » commencée continue jusqu’au bout de l’année, même si la date de rentrée est corrigée en cours d’année. Les numéros déjà donnés ne sont jamais réécrits, et le suivant reste unique (jamais redonné, des trous possibles : règle P40 gardée). Au lycée, le calendrier des tarifs commence l’année de la rentrée : titres et numéros sont ceux d’avant. Si un jour les deux diffèrent, seuls les titres changent.
- **Import FREGATA.** Pour revenir sur un import erroné, réimportez le bon fichier. Les anciens imports déjà dans la corbeille y restent et se restaurent comme avant.
- **L’ancien réglage « colonnes » de l’année** n’est plus écrit dans un document neuf, mais il est encore lu, en secours, pour relier une information du formulaire qui n’a pas de lien enregistré. Ne le videz pas dans un document qui l’a : il sert peut-être encore.
- **« Effacer mes filtres mémorisés » sans accueil organisé** vide tout, comme avant.
- **Propriétaire reconnu par ses droits sur les règles.** Le widget reconnaît le propriétaire parce que Grist ne montre les règles d’accès qu’à lui. Si la lecture échoue (réseau), la liste reste en lecture et la lecture est refaite à l’ouverture suivante de la page.

### Ce qui reste

1. **P131 (listes d’envoi), plus tard.** On commencera par les listes d’envoi : une liste nommée d’élèves (tableau de travail, classe, régime ou choix à la main), réutilisable dans le publipostage, avec un bouton « Écrire à ces élèves ». L’ergonomie du publipostage viendra ensuite.
2. **P135 (visites guidées).** Le propriétaire établit la liste des points à revoir, visite par visite. Le travail reprend quand la liste est prête.
3. **P136 (INE et INA) et dossier du DPO.** L’étude est lancée (`docs/ETUDE_INE_INA.md`) : recenser, service par service, ce qui doit suivre l’élève d’une année à l’autre, et combien de temps. Elle devient la pièce principale du dossier du DPO (`docs/DOSSIER_DPO.md`, préparé à partir de la documentation existante), que le propriétaire relit puis envoie. Rien n’est programmé avant l’avis du DPO.
4. **À décider, si vous le souhaitez :**
   - une vraie confirmation (un clic de plus) avant chaque import FREGATA qui remplace un import en place : non ajoutée, l’avertissement est affiché avant chaque import ;
   - un bandeau moins alarmant quand la seule ligne manquante est celle de la liste des webmails : non changé, c’est un message de sécurité ;
   - une seule source pour l’année des numéros d’avoir (prendre l’année de rentrée pour une série nouvelle seulement, quand aucun avoir de l’année n’existe encore) ;
   - retirer la lecture de secours du réglage « colonnes » à une version suivante, si la clé « annee » de `Parametres_generaux` du lycée ne le contient pas (ou le contient vide).
5. **Restent ouverts depuis les versions précédentes** : ce qu’OTP écrit dans `Sync_metadata`, l’adresse d’OTP et ses réseaux, à vérifier dans la documentation d’OTP ; la première empreinte de la bibliothèque de Grist (P123) ; SheetJS 0.20.3 (P121) ; le réglage « recours » du conseil de discipline sans valeur par défaut (P97).

---


## Publication alpha 0.73.12 (remarques du propriétaire P130, P132 à P134, P137 ; défauts P138 à P141)

Cette publication réalise cinq des huit remarques faites par le propriétaire le 4 décembre 2026 (P130, P132, P133, P134 et P137 de `docs/PROPOSITIONS.md`) et corrige quatre défauts anciens d’enregistrement (P138 à P141). Contrairement aux deux publications précédentes, **elle change ce que l’on voit** : le bas de l’accueil, l’organisation des tuiles, l’aide, les premiers pas, les tableaux de travail et « ↶ Annuler ». Tout le reste est identique à l’alpha 0.73.11 : mêmes pages, mêmes droits, mêmes écritures dans Grist. **Les fichiers exportés (CSV, PDF, Excel) ne changent pas** tant que personne ne règle de total dans un tableau de travail : par défaut, aucun tableau n’a de total.

Trois remarques sont reportées, comme convenu : P131 (listes d’envoi et publipostage), P135 (visites guidées) et P136 (INE et INA dans FREGATA). Voir « Points laissés ouverts ».

**Aucune règle Grist à changer, rien à installer** : pas de « Compléter l’installation », aucune table, aucune colonne ni aucune règle d’accès nouvelle. Les deux nouveaux réglages (organisation de l’accueil des profils, questions de l’aide) sont rangés dans la table `Parametres_generaux`, qui existe déjà, et seulement quand quelqu’un les enregistre. La règle déjà en place de cette table les réserve à l’administration. Le navigateur garde une chose de plus : la façon dont chaque personne a organisé son propre accueil, avec ses filtres mémorisés. Le widget ne contacte aucun site nouveau : l’adresse d’OTP est seulement écrite, sans lien. Rechargez le document (Ctrl + F5 si besoin) et vérifiez que la barre affiche « alpha 0.73.12 ».

### Ce qui change à l’écran

- **Le bas de l’accueil et de chaque espace (P130).** La ligne de liens est remplacée par un titre « Outils et aide » et des cartes, présentées comme les tuiles du menu : Aide, Visite guidée, Mon accès, Organiser l’accueil (ou « Organiser cet espace »), Corbeille, Effacer mes filtres mémorisés. Seules les cartes utiles au profil sont affichées : aucun trou. La carte « Aide » est nouvelle (elle ouvre la rubrique de l’espace, comme le bouton « ? »). Sur un petit écran, les cartes passent sur une seule colonne. Le bouton « ↶ Annuler la dernière action » reste sous les cartes. Le nom de l’établissement, la version et « Connecté » ne bougent pas.
- **Organiser l’accueil (P134).** La carte « Organiser l’accueil » (ou « Organiser cet espace ») ouvre une liste des tuiles, espace par espace. Pour chaque tuile : une poignée pour la glisser, des boutons ↑ ↓ (clavier, tablette) et un bouton « Masquer » / « Afficher ». Une tuile ne change jamais d’espace. Puis « Enregistrer », « Revenir à l’ordre d’origine », « Revenir au réglage du profil » et « Fermer ».
  - **Deux niveaux.** L’administration règle l’accueil de tout un profil (choix « l’accueil du profil « … » » en haut de la liste) : ce réglage est enregistré dans Grist et vaut pour toutes les personnes de ce profil. Chaque personne peut ensuite régler son propre accueil par-dessus : ce choix est gardé sur son navigateur seulement, comme ses filtres. Elle peut revenir au réglage de son profil.
  - **Masquer n’est pas interdire.** Une tuile masquée ne retire aucun droit : la page reste ouverte, et la recherche de l’accueil la retrouve (« Masquée sur ton accueil, toujours ouverte »). Une tuile masquée ne fait calculer aucun chiffre. Une tuile ajoutée par une mise à jour du widget apparaît à la fin de son espace, même si l’ordre a été réglé avant. Un espace dont toutes les tuiles sont masquées affiche un message, et la visite guidée saute l’étape de la grille.
  - **Consultation seule** : on peut régler son propre accueil, pas celui d’un profil.
- **L’aide se règle (P132).** Dans chaque chapitre de l’aide, l’administration voit un bouton « Modifier ce chapitre ». Elle peut corriger une question fournie avec le widget, la masquer (personne ne la voit plus, recherche comprise), ajouter ses propres questions (30 au plus par chapitre), et « Revenir au texte d’origine ». Une question qui n’a pas été modifiée reçoit les corrections des mises à jour du widget. Une question modifiée garde le texte de l’établissement ; si le texte d’origine change ensuite avec une mise à jour, l’aide le signale à l’administration (une note dans le chapitre et sur la question, une pastille sur l’onglet), avec le nouveau texte et un bouton « Garder mon texte ». Tout texte saisi est affiché comme du texte simple. Le chapitre « Notre établissement » (alpha 0.73.8) ne change pas : son contenu est repris tel quel.
- **Les premiers pas commencent par « Installer OTP » (P133).** Une étape s’ajoute entre « Bienvenue » et « Les dossiers » : les premiers pas passent de sept à huit étapes. Elle explique, en quatre parties, comment installer OTP (le widget qui copie les dossiers de Démarche Numérique dans le document), créer le jeton d’API de Démarche Numérique (lecture seule, une seule démarche, réseaux d’OTP, durée de moins d’un an), créer la clé d’API de Grist, puis les saisir dans OTP et lancer la première synchronisation. **Le widget n’a aucun champ pour ces clés** : il dit seulement où les saisir, dans OTP. L’adresse d’OTP et les deux réseaux à autoriser sont écrits « à vérifier dans la documentation d’OTP ». L’étape se coche d’elle-même quand la table « Demarche_<numéro>_champs » existe et contient des dossiers ; un bouton « Vérifier de nouveau » refait le contrôle. Une fois faite, elle rappelle le nombre de dossiers, la date de la dernière synchronisation et l’expiration du jeton. L’aide (chapitre « Mise en place ») reprend la même procédure en cinq questions, dont « La synchronisation s’est arrêtée ».
- **Totaux dans les tableaux de travail (P137).** Dans « Modifier colonnes, élèves et partage », une nouvelle partie « Totaux et colonnes calculées (facultatif) » permet de choisir, colonne par colonne, un total en bas du tableau : somme, moyenne, nombre de cases remplies, ou nombre de « oui ». On peut ajouter un sous-total par classe, et jusqu’à dix colonnes calculées : la somme ou la différence de deux colonnes « Nombre », choisies dans des listes. **Il n’y a aucune formule à écrire.**
  - À l’écran, le total porte sur les lignes affichées et le dit : « Total des 12 lignes affichées (2nde B) · filtre « … » ». Il se met à jour après chaque saisie.
  - Le PDF, l’Excel et le CSV ont les mêmes totaux, écrits comme des valeurs. Ils portent sur toutes les lignes exportées : le filtre des lignes n’est pas suivi par les exports, comme avant.
  - Une information protégée n’a jamais de total ; une colonne que Grist refuse au profil donne « non communiqué ».
  - Avec des sous-totaux, l’onglet « Toutes » ne se trie plus par un clic sur un en-tête, et la feuille Excel « Toutes les classes » n’a pas de filtre automatique : un tri mélangerait les sous-totaux et les élèves. L’onglet d’une classe se trie comme avant.
- **« ↶ Annuler » un ajout que quelqu’un a complété depuis (P140).** Annuler un ajout supprime la ligne ajoutée. Désormais, le widget relit d’abord cette ligne. Si une autre personne l’a complétée entre-temps, l’annulation est refusée et rien n’est effacé : « Annulation refusée (…). Une autre personne a complété cette ligne depuis : elle n’est pas supprimée. Corrige-la à la main si besoin. » Si la ligne n’a pas changé, l’annulation se fait comme avant. Pour les dates limites d’inscription aux examens, seule la date posée est retirée : les dates posées depuis par d’autres personnes restent.
- **Deux saisies coup sur coup (P141).** Une chambre puis une remarque, deux nuits de week-end, un double clic sur une pièce du dossier scolaire ou sur une dispense d’EPS : les enregistrements d’une même table attendent maintenant le précédent. Il n’y a plus de ligne en double ni de saisie perdue. Si un enregistrement ne reçoit aucune réponse de Grist pendant 20 secondes (connexion perdue), le suivant part quand même, avec ce message : « Un enregistrement précédent ne répond pas (connexion à Grist ?). Le suivant part quand même : vérifie ensuite ce qui a été enregistré. »
- **Dossier scolaire (P139).** Le widget lit la table du dossier scolaire avant chaque enregistrement d’une pièce ou d’une date limite, même au premier enregistrement de la session et pour un compte non reconnu. Deux personnes ne peuvent plus créer la même ligne. En échange, il y a une lecture de plus dans ces deux cas.
- **Recherches (P138).** Dans six pages (autorisations, cahiers, options, publipostage, dossier scolaire, examens), taper dans la recherche puis changer de page très vite ne redessine plus l’ancienne page par-dessus la nouvelle.

### Ce qu’il faut régler, et par qui

**Dans Grist : rien d’obligatoire.** Rechargez et contrôlez le numéro de version, puis faites les contrôles ci-dessous.

**Accueil des profils** (facultatif, avec le profil Administrateur) :

1. En bas de l’accueil, carte « Organiser l’accueil ».
2. En haut, dans « Régler », choisissez « l’accueil du profil « Secrétariat » » (par exemple).
3. Rangez et masquez les tuiles, puis « Enregistrer ». Le réglage vaut pour toutes les personnes de ce profil ; chacune peut régler le sien par-dessus.

Ce choix n’apparaît que pour un profil qui a l’administration en modification, une fois les profils activés. La règle Grist déjà en place refuse l’écriture à tout autre compte.

**Aide** (facultatif, avec le profil Administrateur) : ouvrez l’aide, puis chaque chapitre utile, « Modifier ce chapitre ». Masquez ce qui ne concerne pas l’établissement, corrigez ce qui y est fait autrement, ajoutez vos consignes. Après chaque mise à jour du widget, regardez si une pastille signale qu’un texte d’origine a changé.
- Avant l’activation des profils, toute personne voit « Modifier ce chapitre », comme pour « Notre établissement » : seules les règles Grist protègent alors le réglage. Activez les profils et posez les règles avant d’inviter des utilisateurs.

**Prévenez les services**, en quelques phrases : les liens du bas de l’accueil sont devenus des cartes ; chacun peut organiser son accueil sans perdre de droit ; « ↶ Annuler » peut refuser de supprimer une ligne qu’une autre personne a complétée ; les tableaux de travail peuvent avoir des totaux.

**Pour la personne qui publie :** le numéro se change à un seul endroit (`VERSION_WIDGET`, module 01), puis `node construire.js`. Un nouveau test, `banc/t39_remarques.js`, est inscrit dans `npm test` et dans le relevé ; comme `t38`, il a besoin de l’historique git (`git show 888a698`) ou de `REF_07311=<copie de dist/widget_eleves_JS.js de l’alpha 0.73.11>`. Les tests `t23`, `t28`, `t34` et `t35` ont été adaptés là où une proposition change volontairement ce qu’ils vérifient (une étape de plus dans les premiers pas, une lecture de plus) ; aucune vérification n’a été retirée ni affaiblie.

### Ce qui a été vérifié

- **Photographie complète du comportement** (outil `banc/instantanes.js`, document d’essai inventé, aucune donnée réelle), prise sur l’alpha 0.73.11 publiée puis sur cette version, avec la même couverture : 13 profils, 27 pages et leurs onglets, 2 204 étapes, 246 fiches d’élèves, 210 exports, 188 écritures dans Grist, 513 messages. **344 écarts, tous expliqués** :
  - bas de l’accueil (P130) : 71 ; bas des espaces, avec « Organiser cet espace » (P130, P134) : 67 ;
  - aide : 117 (textes accordés aux cartes, question sur l’organisation de l’accueil, questions OTP, bouton « Modifier ce chapitre » pour les quatre comptes qui peuvent régler l’aide) ;
  - premiers pas (P133) : 8 ; éditeur de tableau, partie « Totaux et colonnes calculées » (P137) : 45 ;
  - lectures de Grist : 36 écarts dans l’ordre des lectures, pour la lecture d’avant écriture d’une pièce (P139) et la relecture d’une ligne avant d’annuler sa création (P140). Il y a 1 052 lectures au lieu de 1 047, et les écritures sont les mêmes, une à une, dans le même ordre.
  - **Aucun écart dans les exports** (contenu exact des CSV, PDF et feuilles Excel, et leur nom), dans les messages ni dans les avertissements. Sans réglage, les tuiles de chaque espace, leur ordre, leur texte et leurs chiffres sont identiques.
- **Nouveau test `t39`** : 194 vérifications, aucune en échec. Parmi elles :
  - sans réglage, l’accueil de chacun des huit profils est celui de l’alpha 0.73.11 ;
  - le réglage d’un profil est refusé par les règles Grist simulées pour un compte Secrétariat et pour un lecteur ;
  - une tuile masquée ne fait calculer aucun chiffre ; une tuile inconnue est ignorée et n’ajoute aucun droit ;
  - un texte d’aide piégé (une balise `<img src=x onerror=…>`) reste du texte ;
  - aucun champ de jeton ou de clé n’existe dans le widget ;
  - les totaux sont les mêmes à l’écran et dans les trois exports, et une cellule de total CSV est protégée contre les formules ;
  - chaque cas des défauts P138 à P141 a été rejoué, à deux sessions quand il le fallait.
- **Relevé complet du banc d’essai** : 39 tests et l’essai dans un vrai navigateur, 2 229 vérifications comptées (2 033 en alpha 0.73.11), aucun échec, aucun test hors délai ; le contrôle des bibliothèques (`npm run verifier`) est au vert. Par rapport à l’alpha 0.73.11, sept tests diffèrent, sans régression :
  - la page d’accueil est plus longue (`t1`) ;
  - deux tests à clics au hasard (`t2`, `t3`) suivent un autre chemin ;
  - `t23` et `t28` ont une vérification de plus sur « Installer OTP », et `t34` trois libellés changés (lecture de plus de P139) ;
  - `t38` compte trois vérifications de plus que dans le relevé de référence, pris avant sa version publiée en alpha 0.73.11 ;
  - `t39` est nouveau.
- **Essai dans un vrai navigateur (Chromium)** : 41 vérifications réussies, aucune violation de la barrière de sécurité. Les premiers pas ont été contrôlés à 400 pixels de large : plus aucun débordement.
- Ces essais ont tourné sur le banc, pas dans le vrai Grist : d’où les contrôles ci-dessous.

### À savoir

- **« Effacer mes filtres mémorisés » efface aussi l’accueil organisé par la personne** (il est gardé au même endroit que les filtres). Elle retrouve alors l’accueil de son profil. Voir « Points laissés ouverts ».
- **L’organisation personnelle est propre au navigateur** : sur un autre poste, la personne retrouve l’accueil de son profil.
- **Une saisie dont la demande s’est perdue** (réseau coupé) peut, si elle arrive enfin à Grist, s’écrire après la saisie suivante. Après le message « Un enregistrement précédent ne répond pas… », vérifiez la ligne concernée.
- **Annulation refusée** : la ligne reste telle que l’autre personne l’a laissée. Rien n’est mis à la corbeille ; il faut la corriger à la main si besoin.
- **Colonne ajoutée par l’établissement dans une table du widget** : si c’est une formule, elle ne bloque pas l’annulation d’un ajout, à condition que le widget puisse lire la description des tables du document. Sinon, par prudence, l’annulation est refusée.
- **Taille des réglages** : 60 000 caractères au plus pour l’accueil des profils, 100 000 pour les questions de l’aide. Au-delà, l’enregistrement est refusé avec un message.

### Points laissés ouverts

Le propriétaire a tranché ces points le 8 décembre 2026 : voir la section alpha 0.73.13 (P133 et P134 y sont réalisés ; P131, P135 et P136 suivent leur décision).

1. **P131 (listes d’envoi et publipostage), reporté.** À découper : listes d’envoi d’abord, ergonomie du publipostage ensuite, sur des cas réels.
2. **P135 (visites guidées), reporté.** La liste des points à détailler est à établir avec le propriétaire, visite par visite (étapes à ajouter, écrans changés depuis leur écriture, visite des nouveautés). Une étape qui vise une tuile masquée est déjà sautée.
3. **P136 (INE et INA dans FREGATA), reporté.** Une étude d’abord : quelles informations suivent l’élève d’une année à l’autre, service par service. Puis la saisine du DPO, car l’INE est un identifiant national.
4. **À décider : « Effacer mes filtres mémorisés » et l’accueil organisé (P134).** Soit le protéger de l’effacement, soit le dire sur la carte et dans l’aide. Un défaut ancien s’y ajoute, présent dès l’alpha 0.73.11 : ce bouton vide la mémoire du navigateur sans remettre à zéro les filtres en cours, que l’écran suivant réécrit. Il mérite une proposition à part.
5. **À décider : OTP dans la liste de mise en place de l’administration et dans l’onglet Synchronisation (P133).** Seuls les premiers pas et l’aide ont l’étape OTP. L’ajouter à la liste changerait le nombre d’étapes de cette liste et le rappel de l’accueil.
6. **À compléter : ce qu’OTP écrit dans `Sync_metadata`.** Le widget en lit une ligne : `demarche_number`, `last_sync_at`, `last_sync_status`, `last_sync_duration`, `filters_hash` et `force_full_sync`. Les autres colonnes, les valeurs possibles du statut et le sens exact de `filters_hash` restent à décrire d’après la documentation d’OTP.
7. **À vérifier : l’adresse d’OTP et les deux réseaux à autoriser**, dans la documentation d’OTP, et la procédure face aux écrans réels d’OTP et de Démarche Numérique.

### Contrôles à faire après la publication

| Où | À faire | Résultat attendu |
|---|---|---|
| Barre du haut | Recharger le document (Ctrl + F5) | « alpha 0.73.12 ». Le widget s’ouvre sur l’accueil. |
| Accueil, puis un espace | Regarder le bas de la page, sur grand écran puis sur une fenêtre étroite (moins de 560 pixels) | Titre « Outils et aide », cartes alignées sans trou, une seule colonne sur fenêtre étroite, aucun défilement horizontal. Chaque carte s’ouvre au clic et avec la touche Entrée. |
| Accueil, profil Administrateur | « Organiser l’accueil » › « l’accueil du profil « Secrétariat » » : masquer une tuile, en monter une, « Enregistrer » | Message « Accueil du profil « Secrétariat » enregistré. » |
| Accueil, compte Secrétariat | Recharger | Tuile masquée absente, ordre réglé. La recherche de l’accueil trouve la page masquée et l’ouvre. |
| Accueil, compte Secrétariat | « Organiser l’accueil » | Pas de choix de profil. Ranger son accueil, « Enregistrer », recharger : le choix est gardé ; « Revenir au réglage du profil » le défait. |
| Compte Secrétariat ou lecteur Grist | Essayer d’écrire la clé `accueil_profils` ou `aide_questions` (par exemple en modifiant la table `Parametres_generaux` dans Grist) | Refus de Grist. |
| Organiser l’accueil | Glisser une tuile dans Chrome, Firefox et Edge ; sur tablette, utiliser ↑ ↓ et « Masquer » | Le glisser marche dans un même espace, pas d’un espace à l’autre. Les boutons marchent au doigt (le glisser n’est pas attendu au tactile). |
| Organiser l’accueil, puis « ↶ Annuler » | Enregistrer le réglage d’un profil, puis annuler | L’accueil revient au réglage précédent. |
| Aide, profil Administrateur | Un chapitre › « Modifier ce chapitre » : corriger une question, en masquer une, en ajouter une, « Enregistrer » | Le chapitre montre le texte modifié et la question ajoutée ; la question masquée n’est plus trouvée par la recherche. Avec un compte Enseignant : même chapitre, sans bouton. |
| Aide | « Revenir au texte d’origine » sur la question modifiée, « Afficher » sur la question masquée, ✕ sur la question ajoutée, « Enregistrer » | Le chapitre est de nouveau celui du widget. |
| Premiers pas, dans un document d’essai neuf | Ouvrir le widget avant d’installer OTP, puis après la première synchronisation, « Vérifier de nouveau » | « n’existe pas encore », puis « ne contient encore aucun dossier », puis « ✓ OTP est installé » sans recharger. Aucun champ pour une clé. Les adresses sont du texte, sans lien. |
| Premiers pas, fenêtre étroite | Étape « Installer OTP » | Adresses longues coupées, aucun débordement. |
| Tableaux de travail › un tableau d’essai | Ajouter une colonne « Nombre », régler une somme et un sous-total par classe, ajouter une colonne calculée, saisir des valeurs | Total et sous-totaux mis à jour après chaque saisie ; « Total des N lignes affichées » ; un filtre change le total et le dit. |
| Le même tableau | Exporter en PDF, Excel et CSV | Mêmes totaux dans les trois ; sous-totaux en gras dans le PDF ; feuille Excel « Toutes les classes » sans filtre automatique, onglets de classe avec filtre, ligne de total hors du filtre. |
| Un tableau existant, sans total | Exporter en PDF, Excel et CSV | Fichiers identiques à ceux d’avant la mise à jour. |
| Deux postes, deux comptes | Poste 1 : ajouter une pièce du dossier scolaire. Poste 2 : la compléter (note, lien). Poste 1 : « ↶ Annuler » | Annulation refusée avec le message ; la pièce garde la saisie du poste 2. |
| Un poste | Ajouter une pièce, puis « ↶ Annuler » tout de suite | La pièce est supprimée, comme avant. |
| Vie scolaire › Cahier d’internat | Couper le réseau, saisir une chambre, puis une remarque ; attendre 20 secondes ; rétablir le réseau | Le message « Un enregistrement précédent ne répond pas… » s’affiche, puis la remarque est enregistrée. Vérifier ensuite la ligne de l’élève. |
| Lecteur d’écran (si possible) | Boutons ↑ ↓ et « Masquer » du mode « Organiser », champs de l’édition de l’aide | Libellés « Monter « … » », « Masquer la question N » ; état « appuyé » annoncé ; la position est annoncée après un déplacement. |

Si la barre affiche encore « alpha 0.73.11 » après Ctrl + F5, attendez quelques minutes : GitHub Pages met un peu de temps à servir la nouvelle page.

---


## Publication alpha 0.73.11 (propositions P120 à P129 : suites du lot 5)

Cette publication referme les points laissés ouverts après le lot de sécurité 5 (propositions P120 à P129 de `docs/PROPOSITIONS.md`, où l’état de chacune est noté). Elle change le comportement du widget **à cinq endroits seulement** : les noms à lettres étrangères dans les PDF, les numéros de téléphone français dans les CSV, la liste des webmails autorisés, le contenu du lien du webmail dans les signalements, et la barrière de sécurité de la page (« Content-Security-Policy »). Tout le reste est identique à l’alpha 0.73.10 : mêmes écrans, mêmes textes, mêmes écritures dans Grist dans le même ordre, mêmes fichiers exportés.

**Aucune règle Grist à changer, rien à installer** : pas de « Compléter l’installation », aucune table, aucune colonne ni aucune règle d’accès nouvelle. Les deux nouveaux réglages sont rangés dans la table `Parametres_generaux`, qui existe déjà, et seulement quand quelqu’un les enregistre. Le widget ne contacte aucun site nouveau. Rien de nouveau n’est gardé dans le navigateur. Rechargez le document (Ctrl + F5 si besoin) et vérifiez que la barre affiche « alpha 0.73.11 ».

### Ce qui change à l’écran et dans les fichiers

- **Noms à lettres étrangères dans les PDF (P120).** Un nom comme « DVOŘÁK Michał », « Ελένη ΠΑΠΑΔΟΠΟΥΛΟΥ » ou « Наталья ИВАНОВА » est désormais écrit en entier dans tous les PDF : listes, tableaux, fiches, convocations et notifications du conseil de discipline, courriers du publipostage, avoirs, plans d’internat. Avant, ces lettres étaient remplacées par leur forme simple (« Michal ») avec un avertissement dans la barre d’état. Pour cela, le widget utilise une police libre, Noto Sans (latin, grec et cyrillique), publiée avec lui dans `lib/polices/noto-sans/2.015/` et vérifiée par son empreinte comme les autres outils. Elle n’est téléchargée (738 Ko, une fois par session) **que si un PDF contient une telle lettre**. Un PDF sans lettre étrangère est exactement le même qu’avant, et rien de plus n’est téléchargé.
  - Un PDF qui utilise cette police est un peu plus lourd : environ 28 Ko de plus pour une liste ou un tableau, 75 Ko pour une convocation ou un courrier.
  - Dans les lettres (écrites en Times, avec empattements), le nom étranger s’écrit en Noto Sans, sans empattement. La lettre tient toujours sur une page.
  - Si la police ne peut pas être téléchargée (réseau coupé, fichier modifié), le PDF sort comme avant : forme simple et avertissement « nom adapté » dans la barre d’état. Le PDF suivant réessaie.
  - Les écritures hors de ces alphabets (chinois, arabe…) sont toujours retirées et signalées.
- **Téléphones dans les CSV (P129).** Dans un fichier CSV, un numéro français écrit « +33 6 12 34 56 78 » sort sous la forme « 06 12 34 56 78 », sans l’apostrophe qu’il recevait depuis l’alpha 0.73.5 : il se recopie tel quel dans FREGATA ou une liste d’appel. Un numéro étranger (« +44 … ») et tout autre texte qui commence par = + - @ gardent l’apostrophe : la protection contre les formules piégées n’est pas assouplie. L’export Excel ne change pas.
- **Signalement d’un changement : lien court par défaut (P127).** Page Modifications, fenêtre « Signaler le changement » : le message ouvert dans le webmail ne contient plus le nom de l’élève ni le détail du changement. Il dit seulement, par exemple, « Changement dans le dossier d’un élève de 2nde B : voir le journal des modifications du widget ». Raison : l’adresse qui ouvre le webmail peut rester dans l’historique du navigateur et dans les journaux du serveur de messagerie. Le message complet reste affiché dans la fenêtre, avec un bouton « Copier le message complet » pour le coller dans le courriel si besoin. « Ouvrir avec ma messagerie » (messagerie de l’ordinateur) prend toujours le message complet. **Les courriels du publipostage aux familles ne changent pas** : leur message est le courrier destiné à la famille, il ne peut pas être raccourci.
  - **Pour revenir au message complet** : page Modifications, déplier « Réglages de la messagerie (pour tous) », choisir « Complet : l’objet et le message entiers » dans « Contenu mis dans le lien du webmail », puis « Enregistrer ces réglages ». Ce choix vaut pour tout le monde.
- **Liste des webmails autorisés (P126).** Nouvelle zone « Webmails autorisés », en bas du bloc « Réglages de la messagerie (pour tous) » de la page Modifications. **Elle est vide au départ** : rien ne change, toute adresse de webmail en https est acceptée, et un conseil s’affiche en haut de la page pour l’administration (« la liste des webmails autorisés est vide… »). Une fois remplie, seuls les webmails de la liste s’ouvrent : pour tout autre site, les boutons du webmail sont grisés et un message explique pourquoi, dans « Signaler le changement » comme dans les courriels du publipostage. « Ma messagerie » reste possible.
- **Barrière de sécurité plus étroite (P125).** La page du widget (`https://juliancoline.github.io/IBR/`) n’accepte plus de code que des deux dossiers du widget (`…/IBR/dist/` et `…/IBR/lib/`) et du seul fichier de Grist. Avant, elle acceptait tout le site `juliancoline.github.io`, donc n’importe quel autre site publié un jour sur ce compte GitHub. Rien ne change à l’écran.

### Ce que vous avez à faire

**Dans Grist : rien d’obligatoire.** Rechargez et contrôlez le numéro de version, puis faites les contrôles ci-dessous.

**Vérifiez l’adresse du widget dans chaque document Grist** (« URL personnalisée » du widget) : elle doit être `https://juliancoline.github.io/IBR/` (ou `…/IBR/index.html`). Si un document utilise `…/IBR/dist/index.html`, corrigez-la : cette page-là sert aux essais sur un poste et garde l’ancienne barrière.

**Remplissez la liste des webmails autorisés** (conseillé, sans urgence) :

1. Avec le profil Administrateur, ouvrez la page Modifications et dépliez « Réglages de la messagerie (pour tous) ».
2. Dans « Webmails autorisés », écrivez le nom du site de votre webmail, un par ligne, sans « https:// » : celui que le widget affiche à côté du bouton du webmail (« → … »), au départ `mel.din.developpement-durable.gouv.fr`. Vingt au plus.
3. Cliquez sur « Enregistrer la liste des webmails autorisés ». Si le webmail réglé n’est pas dans la liste, un message vous prévient : il ne s’ouvrira plus.

**Qui peut régler quoi.** La liste ne s’enregistre qu’avec l’administration en modification ; l’adresse du webmail, avec le journal des modifications en modification. Avec les profils de départ, **seul l’Administrateur a les deux** : c’est donc la même personne qui règle le webmail et la liste, et la liste ne la protège pas contre une erreur ou une malveillance de sa part. Elle protège contre un profil à qui l’établissement donnerait le journal en modification sans l’administration (le Secrétariat, par exemple). Pour aller plus loin, il faudrait réserver la liste au seul compte propriétaire du document par une règle Grist de plus : c’est une décision à prendre (voir « Points laissés ouverts »).

**Prévenez les services**, en deux phrases : les noms étrangers sortent désormais en entier dans les PDF ; dans un signalement, le courriel ne contient plus qu’un message court (le détail est dans la fenêtre, bouton « Copier le message complet »). **Vérifiez que les destinataires habituels des signalements** (agent comptable, autres services) peuvent ouvrir le journal des modifications du widget ; sinon, demandez de coller le message complet, ou repassez le réglage en « Complet ».

**Pour la personne qui publie :** le numéro se change à un seul endroit (`VERSION_WIDGET`, module 01), puis `node construire.js`. **Le nouveau dossier `lib/polices/noto-sans/2.015/` doit être publié sur `main` avec le reste** (quatre fichiers `.ttf` et la licence `LICENCE-OFL.txt`) ; `.gitattributes` les déclare binaires, pour que leur empreinte ne change jamais. `index.html` désigne maintenant le script du widget et ses polices par leur adresse complète (`https://juliancoline.github.io/IBR/…`) : pour essayer le code sur un poste, utilisez `dist/index.html`. Un nouveau test, `banc/t38_suites_lot5.js` (115 vérifications), est inscrit dans `npm test` et dans le relevé ; il a besoin de l’historique git (`git show 45c2f41`) ou de `REF_07310=<copie du fichier de l’alpha 0.73.10>`. Avant chaque publication, lancez aussi `node banc/veille_grist.js` (voir P123 plus bas). `banc/instantanes.js` ne compte plus le numéro de version comme un écart.

### Ce qui a été vérifié

- **Photographie complète du comportement** (outil `banc/instantanes.js`, document d’essai inventé, aucune donnée réelle), prise sur l’alpha 0.73.10 publiée puis sur cette version, avec la même couverture : 13 profils, 27 pages et leurs onglets, 246 fiches d’élèves, 210 exports (contenu exact des CSV, PDF et feuilles Excel, et leur nom), 188 écritures et 1 047 lectures de Grist comparées une à une, dans l’ordre, 513 messages. Résultat : **30 écarts, tous sur la page Modifications**, tous dus aux nouveaux champs de P126 et P127 (conseil sur la liste vide, zone « Webmails autorisés » et son bouton, choix « Contenu mis dans le lien du webmail »), pour les profils qui voient le bloc « Réglages de la messagerie » (propriétaire et éditeur avant l’installation, propriétaire et Administrateur après). Exports, écritures, lectures, messages et avertissements : identiques. Le document d’essai ne contient aucune lettre étrangère : chaque PDF y est identique à l’octet près.
- **PDF (P120)**, vérifiés à part sur quatre documents (liste par classe, tableau, convocation, courrier) : sans lettre étrangère, chacun est fabriqué une seule fois, sans aucun téléchargement de plus, et il est identique à l’octet près à celui de l’alpha 0.73.10 (hors date de création et identifiant) ; avec des noms inventés en latin étendu, grec et cyrillique, la police est téléchargée une seule fois et toutes les lettres se retrouvent dans le texte du PDF ; avec une police modifiée d’un octet, elle est refusée et le PDF est celui de l’alpha 0.73.10, avec le même avertissement. Rendu contrôlé à l’œil sur les quatre.
- **Signalements, webmails et CSV (P126, P127, P129)** : liste vide et réglage « Complet », les liens du signalement et les 182 liens du publipostage d’essai sont identiques à ceux de l’alpha 0.73.10 ; en « Court », l’adresse du webmail ne contient ni nom, ni prénom, ni détail ; liste remplie, un site hors de la liste est refusé (`webmail.exemple.fr.pirate.com` n’est pas `webmail.exemple.fr`) ; une liste qui n’a pas pu être lue n’ouvre rien ; un profil qui n’a que le journal en modification ne peut pas écrire la liste.
- **Relevé complet du banc d’essai** : 38 tests, 2 033 vérifications comptées, aucun échec, aucun test hors délai ; le nouveau test `t38` (118 vérifications) et le contrôle des bibliothèques (`npm run verifier`) sont au vert. Par rapport à l’alpha 0.73.10, six tests diffèrent, sans régression : la page Modifications est plus longue (`t1`) ; deux tests à clics au hasard (`t2`, `t3`) suivent un autre chemin à cause des nouveaux champs ; deux tests ont été adaptés parce que ce qu’ils vérifiaient change volontairement, sans retirer ni affaiblir de vérification (`t24` : numéro français dans le CSV, P129 ; `t25` : quatre fichiers de police en plus et polices désignées par leur adresse complète) ; l’essai dans un vrai navigateur passe de 27 à 41 vérifications.
- **Essai dans un vrai navigateur (Chromium)** : la vraie page, à sa vraie adresse et avec sa vraie barrière : accueil, polices, fiche et son PDF, effectif en PDF et CSV, Excel, PDF avec noms étrangers (police téléchargée et vérifiée), aperçus des modèles de documents, « Télécharger l’exemple » ; aucune violation de la barrière ; un script servi par le même site hors des deux dossiers du widget est refusé ; la page ouverte à `…/ibr/` (autre casse) démarre aussi.
- Ces essais ont tourné sur le banc, pas dans le vrai Grist : d’où les contrôles ci-dessous.

### À savoir

- **Pas de nouvelle donnée envoyée ailleurs.** La police vient du même site que le widget ; elle ne contient aucune donnée d’élève. Le PDF est toujours fabriqué dans le navigateur.
- **Une page ancienne en cache** ne voit pas la police : tant que le navigateur garde l’alpha 0.73.10, les noms restent sous forme simple. Ctrl + F5 suffit.
- **Un défaut ancien, non corrigé.** Un nom saisi avec un accent tapé à part de sa lettre (forme rare, venue d’un copier-coller) peut perdre son accent dans un PDF sans lettre étrangère, sans avertissement, comme dans les versions précédentes. Le corriger aurait changé des PDF qui doivent rester identiques.
- **Le conseil « liste vide »** ne s’affiche que sur la page Modifications, pour un profil qui a le journal et l’administration en modification (l’Administrateur, au départ) ; aucun rappel n’apparaît dans la page Administration.
- **Redirection.** Si un document Grist donne l’adresse sans barre finale (`…/IBR`), GitHub Pages la redirige vers `…/IBR/`. Ce cas n’a pas pu être essayé au banc ; il ne change rien à la barrière, mais contrôlez-le si vous l’utilisez.

### Points laissés ouverts

1. **Excel : SheetJS 0.20.3 (P121), non fait.** Le seul site qui publie cette version, `cdn.sheetjs.com`, était injoignable depuis le poste de travail : rien n’est changé, le widget garde la 0.18.5. Les deux failles connues de la 0.18.5 ne touchent que la lecture d’un fichier Excel, que le widget ne fait pas. La procédure à suivre le jour où le site est joignable est dans `lib/LISEZ-MOI.txt`.
2. **Bibliothèque de Grist (P123).** Elle est toujours chargée depuis `docs.getgrist.com`, sans empreinte (choix du propriétaire : une copie figée risquerait de casser à une mise à jour de Grist). Un outil de veille, `node banc/veille_grist.js`, dit quand Grist a changé ce fichier ; il faut alors refaire les contrôles de la procédure décrite dans `docs/DOCUMENTATION_CODE.md` (« Bibliothèque de Grist : veille et contrôle »), puis noter la nouvelle empreinte. **La première empreinte reste à noter** depuis un poste qui joint `docs.getgrist.com` (il était injoignable d’ici) : lancer l’outil, faire la procédure, puis `node banc/veille_grist.js --noter "contrôlé dans Grist <version>"`, et enregistrer `banc/veille_grist.json` dans le dépôt.
3. **Si le widget quitte GitHub Pages (P124).** Rien à faire tant qu’il y reste. La marche à suivre (barrière par en-tête HTTP, affichage limité au serveur Grist) est décrite dans `docs/DOCUMENTATION_CODE.md`.
4. **Ménage dans `lib/` (P128).** Rien n’est retiré : un ancien dossier de version ne se retire qu’au moins un mois après qu’aucun code publié ne le demande plus, dans une version à part ; la procédure, et l’adaptation du contrôle `npm run verifier` qu’elle demandera, sont dans `lib/LISEZ-MOI.txt`.
Les points 5 et 6 ont été tranchés le 8 décembre 2026 (section alpha 0.73.13) : la liste est réservée au propriétaire, le message court est gardé.

5. **À décider : réserver la liste des webmails au propriétaire du document (P126)**, par une règle Grist de plus (décrite dans `docs/DOCUMENTATION_CODE.md`), pour que l’Administrateur ne puisse plus régler à la fois le webmail et la liste.
6. **À décider : le contenu des signalements (P127)** reste « court » si les destinataires ont accès au widget ; sinon, garder « court » en faisant coller le message complet, ou repasser en « Complet ».
7. **Plus tard, si besoin** : une police à empattements (Noto Serif) pour les noms étrangers dans les lettres ; un rappel de la liste vide dans la page Administration.

### Contrôles à faire après la publication

| Où | À faire | Résultat attendu |
|---|---|---|
| Barre du haut | Recharger le document (Ctrl + F5) | « alpha 0.73.11 ». Le widget s’ouvre sur l’accueil. |
| Console du navigateur (F12, onglet Console) | Parcourir l’accueil, une fiche élève et deux espaces | Aucune ligne « Content Security Policy » ni « Refused to », aucune ligne rouge. |
| F12, onglet Réseau | Recharger le widget, puis éditer un PDF | Seules adresses : `juliancoline.github.io/IBR/…` et `docs.getgrist.com/grist-plugin-api.js`. Le script du widget vient de `…/IBR/dist/`, les polices et les outils de `…/IBR/lib/`. |
| Widget dans chaque document Grist | Lire l’« URL personnalisée » | `https://juliancoline.github.io/IBR/` (ou `…/IBR/index.html`), jamais `…/IBR/dist/index.html`. |
| Élèves › une fiche, puis Liste par classe | « PDF de la fiche », puis PDF de la liste (aucun nom étranger) | Les PDF se téléchargent comme avant ; onglet Réseau : aucune requête vers `lib/polices/noto-sans/`. |
| Tableaux de travail › un tableau d’essai | Ajouter une colonne de texte, écrire « Michał Dvořák » dans une case, puis « PDF » | « Michał Dvořák » écrit en entier ; aucun avertissement « nom adapté ». Onglet Réseau : quatre fichiers `NotoSans-….ttf` (statut 200), une seule fois par session. Dans la visionneuse PDF : police NotoSans intégrée (Propriétés › Polices) ; un copier-coller du nom redonne « Michał Dvořák ». |
| Publipostage › un courrier d’essai | Mettre « Michał Dvořák » dans le texte, regarder l’aperçu, puis « PDF » | Nom complet dans l’aperçu et dans le PDF ; la lettre tient sur une page ; l’aspect (nom sans empattement dans une lettre en Times) est acceptable. |
| Élèves, conseil de discipline (si un élève réel a un nom à lettres étrangères) | Sa fiche en PDF, la liste de sa classe, une convocation | Nom complet partout. |
| Secrétariat › Modèles de documents | Ouvrir l’aperçu d’un modèle | L’aperçu s’affiche comme avant. |
| F12, onglet Réseau, « Hors ligne » | Dans une nouvelle session, refaire le PDF du tableau d’essai | Le PDF sort avec « Michal Dvorak » et l’avertissement « nom adapté » dans la barre d’état. Repasser en ligne. |
| Tableaux de travail | Exporter un tableau en Excel, puis en CSV avec une colonne de téléphones | L’Excel s’ouvre ; dans le CSV, « 06 … » sans apostrophe, un numéro étranger avec apostrophe. |
| Modifications, profil Administrateur | Regarder le haut de la page ; déplier « Réglages de la messagerie » | Conseil sur la liste vide ; choix « Contenu mis dans le lien du webmail » sur « Court » ; zone « Webmails autorisés ». |
| Modifications › « Signaler » une ligne | Ouvrir dans le webmail, puis « Ouvrir avec ma messagerie » | Webmail : message court, sans nom ni détail ; « Copier le message complet » copie le détail. Messagerie de l’ordinateur : message complet. |
| Modifications › Réglages de la messagerie | Remplir la liste avec l’hôte du webmail, enregistrer, recharger le widget, signaler | La liste est toujours là ; le bouton du webmail s’ouvre. |
| Modifications › « Signaler » | Taper une adresse de webmail d’un autre site | Boutons du webmail grisés, message « … n’est pas dans la liste des webmails autorisés… » ; « Ouvrir avec ma messagerie » marche. |
| Publipostage › Courriels | Ouvrir un courriel ; puis taper une adresse de webmail hors liste | Message complet destiné à la famille, comme avant ; hors liste, boutons « Ouvrir » grisés. |
| Navigateur | Ouvrir `https://juliancoline.github.io/IBR/lib/polices/noto-sans/2.015/NotoSans-Regular.ttf` | Le fichier se télécharge (pas d’erreur 404). |

Si la barre affiche encore « alpha 0.73.10 » après Ctrl + F5, attendez quelques minutes : GitHub Pages met un peu de temps à servir la nouvelle page.

---


## Publication alpha 0.73.10 (propositions P95 à P119 : réorganisation du code)

Cette publication range le code du widget, sans rien changer à ce qu’il fait. **Rien ne change à l’écran ni dans Grist** : mêmes pages, mêmes textes, mêmes calculs, mêmes fichiers exportés (CSV, PDF, Excel : mêmes noms, même contenu), mêmes écritures dans Grist, dans le même ordre, mêmes droits, et le widget ne lit pas Grist plus souvent qu’avant. Elle traite les propositions P95 à P119 de `docs/PROPOSITIONS.md` (l’état de chacune y est noté) : dix-sept sont réalisées entièrement, huit en partie ou avec une réserve, parce que la suite aurait changé le comportement. Ces points sont listés plus bas, avec la décision qui vous revient.

**Aucune règle Grist à changer, rien à installer** : pas de « Compléter l’installation », aucune table, aucune colonne ni aucune règle d’accès nouvelle. Rien de nouveau n’est gardé dans le navigateur. Les bibliothèques (dossier `lib/`) et la barrière « Content-Security-Policy » sont celles de l’alpha 0.73.9. Rechargez le document (Ctrl + F5 si besoin) et vérifiez que la barre affiche « alpha 0.73.10 ».

### À quoi sert ce rangement

Le widget est écrit en un seul programme, découpé en fichiers. Avec le temps, certains fichiers étaient devenus des « fourre-tout », et une même opération était écrite à plusieurs endroits. Corriger un défaut demandait alors de le corriger partout, sans en oublier. Ce rangement prépare les évolutions suivantes :

- **Chaque chose à un seul endroit.** Une page du widget se déclare maintenant à un seul endroit (avant : sept listes dans cinq fichiers ; un oubli pouvait laisser une page ouverte à tous). Chaque table du widget aussi (avant : six listes qui ne s’accordaient pas toujours ; c’est ainsi qu’une table avait échappé à la sauvegarde, en alpha 0.73.2). Le numéro de version ne s’écrit plus qu’à un endroit.
- **Des fichiers qui portent un seul sujet.** Le code passe de 31 à 40 fichiers : l’aide, l’infirmerie, les réglages de l’administration, les logos, le moteur des documents PDF, le moteur des corrections de la fiche élève ont chacun le leur. Chaque fichier porte un numéro qui suit l’ordre du programme.
- **Les petites opérations écrites une seule fois** : nom d’un fichier exporté, « NOM Prénom » d’un élève, ligne du journal des modifications, création d’une table de suivi, pied et en-tête des lettres, retrait des accents… Chaque copie a été comparée à la nouvelle version avant d’être remplacée ; celles qui ne donnaient pas exactement le même résultat sont restées à part.
- **Du code mort retiré** : des informations jamais lues, une liste vide, des paramètres inutilisés.
- **Toute l’information d’état déclarée** au même endroit, avec un commentaire par rubrique : une faute de frappe dans le code est désormais repérée par les essais.

### Ce que vous avez à faire

**Dans Grist : rien.** Rechargez et contrôlez le numéro de version, puis faites les contrôles ci-dessous.

**Les services : rien à leur dire.** Aucun écran, aucun texte, aucun geste ne change.

**Des décisions vous reviennent** (voir « Points laissés à décider »). Aucune n’est urgente : en attendant, le widget se comporte exactement comme avant.

**Pour la personne qui publie :** le numéro se change désormais à un seul endroit, la ligne `const VERSION_WIDGET = 'alpha 0.73.10';` de `src/js/01_section_01_correspondance_avec_les_colonnes.js`, puis `node construire.js`, qui l’écrit dans `dist/widget_eleves_JS.js` et `index.html` et s’arrête si quelque chose ne concorde pas (procédure dans `docs/DOCUMENTATION_CODE.md`, « Procédure de changement de version »). Un nouveau test, `banc/t37_reorganisation.js` (105 vérifications), est inscrit dans `npm test` et dans le relevé ; il a besoin de l’historique git du dépôt (ou de `REF_0739=<copie du fichier de l’alpha 0.73.9>`). Un nouvel outil, `banc/instantanes.js`, photographie le comportement complet du widget pour comparer deux versions.

### Ce qui a été vérifié

- **Photographie complète du comportement**, prise sur l’alpha 0.73.9 publiée puis sur la version rangée, avec le document d’essai inventé du banc (aucune donnée réelle) : 13 profils (avant et après l’installation, les huit profils de départ, un lecteur Grist en consultation seule, un compte non déclaré), 27 pages et tous leurs onglets, 246 fiches d’élèves, 210 exports (contenu exact des CSV, des PDF et des feuilles Excel, et leur nom), l’installation, un import FREGATA et une série fixe d’enregistrements (188 écritures et 1 047 lectures de Grist, comparées une à une, dans l’ordre), 513 messages affichés. Résultat : **aucun écart**. Les 10 avertissements relevés sont les mêmes avant et après (le lecteur Grist ne peut pas écrire le journal des consultations : c’est attendu).
- **Relevé complet du banc d’essai** : 37 tests, 1 901 vérifications comptées, aucun échec, aucun test hors délai ; l’essai dans un vrai navigateur (27 vérifications) et le contrôle des bibliothèques sont au vert. Par rapport à l’alpha 0.73.9, trois tests seulement diffèrent, sans régression : un test à clics au hasard (`t3`) suit un autre chemin, avec les mêmes refus de Grist et aucune erreur ; deux tests (`t31`, `t32`) ont seulement vu leur liste de fichiers élargie aux nouveaux fichiers, avec le même nombre de vérifications réussies (88 et 53).
- Ces essais ont tourné sur le banc, pas dans le vrai Grist : d’où les contrôles ci-dessous.

### À savoir

- **Ni plus rapide, ni plus lent.** Le widget fait les mêmes calculs et lit les mêmes tables, dans le même ordre.
- **Une ancienne migration est isolée.** Le bouton « Unifier les données » de la page Pensions (reprise des coordonnées de tiers payeurs recopiées par d’anciennes versions) est inchangé ; son code est désormais regroupé, pour pouvoir être retiré d’un bloc quand plus aucun document n’en aura besoin.
- **Si un écran vous semble différent** de l’alpha 0.73.9, c’est un défaut : signalez-le (page, profil, ce qui a changé). La photographie n’en a trouvé aucun, mais elle tourne sur un document inventé.

### Points laissés à décider

Le propriétaire a tranché ces points le 8 décembre 2026 ; ceux qui changent le comportement sont réalisés en alpha 0.73.13 (voir cette section). Les délégués restent cochés d’office ; le réglage des voies de recours n’a pas été tranché.

Chacun de ces points changerait quelque chose à l’écran, dans un fichier exporté ou dans Grist : il n’est donc pas fait. Le détail est dans `docs/PROPOSITIONS.md`, sous chaque proposition.

1. **Le « jour » des effectifs (P100).** Le tableau des effectifs et l’effectif pluriannuel ne prennent pas « aujourd’hui » de la même façon. Autour de minuit, un nouveau mois peut apparaître un peu plus tôt sur une page que sur l’autre (quelques dizaines d’instants par an en métropole, davantage outre-mer). Proposition : se caler sur le tableau des effectifs.
2. **L’année des titres de l’intendance (P101).** Les titres des pensions, du bilan, des lots, des avoirs et la numérotation des avoirs (« AV-2026-… ») prennent l’année dans les dates des tarifs ; le PDF des tarifs et les modèles de documents la prennent dans la date de rentrée. Les deux ne diffèrent que si le calendrier des tarifs commence une autre année que la rentrée. À choisir : laquelle fait foi.
3. **Le nom du CSV d’un tableau de travail (P98).** Il garde sa propre règle : « Essai: tableau » donne « Essai_ tableau.csv », alors que l’export Excel du même tableau donne « Essai_tableau ». Faut-il aligner le CSV sur l’Excel ?
4. **« Ma ligne d’utilisateur » (P110).** L’administration retrouve la personne connectée dans la liste des utilisateurs de trois façons un peu différentes (espaces autour de l’adresse, cas où il n’y a qu’un utilisateur, adresse vide). À choisir : quelle règle fait foi, pour n’en garder qu’une.
5. **Les champs du formulaire proposés aux tableaux et aux courriers (P117).** Deux listes disent quelles réponses du formulaire sont déjà couvertes ailleurs ; elles restent écrites à la main. Les calculer pourrait ajouter ou retirer des colonnes proposées. À choisir : les garder ainsi, ou écrire une table de correspondance.
6. **Le logo (P103).** Le mot « interface » est dessiné deux fois (logo de l’accueil, logo d’un espace). N’en garder qu’un changerait légèrement le dessin.
7. **Six restes de l’administration, de la vie scolaire et du secrétariat (P97).** Un ancien réglage de l’année encore enregistré ; deux colonnes de la table `Candidatures` jamais remplies ; la page d’un plan temporaire qui renvoie aux cahiers au lieu de la liste des plans ; la page des week-ends sans valeur de secours pour les trimestres ; **les délégués des élèves cochés d’office** dans la liste des convoqués d’un conseil de discipline (faut-il les cocher d’office ?) ; le réglage des voies de recours sans valeur par défaut.

Plus tard, sans urgence : retirer le bloc de migration « Unifier les données » (P107) quand plus aucun document n’en aura besoin ; achever P99 (la page des statistiques construisant elle-même la liste de ses graphiques).

### Contrôles à faire après la publication

| Où | À faire | Résultat attendu |
|---|---|---|
| Barre du haut | Recharger le document (Ctrl + F5) | « alpha 0.73.10 ». Le widget s’ouvre sur l’accueil, sans rester sur « Chargement des données… ». |
| Console du navigateur (F12, onglet Console) | Parcourir l’accueil, une fiche élève et deux espaces | Aucune ligne rouge. |
| Accueil | Regarder le logo, les espaces, les chiffres des tuiles et les « Dernières modifications » ; ouvrir un espace | Comme avant la mise à jour ; le logo de l’espace est dessiné. |
| Aide (« ? ») | Ouvrir l’aide depuis une page de l’intendance, puis chercher un mot | L’aide s’ouvre sur le chapitre du service ; la recherche trouve les questions. |
| Élèves › une fiche | Ouvrir chaque onglet ; « Modifier les données » puis « Annuler » ; « PDF de la fiche » | Mêmes informations qu’avant, réponses du formulaire comprises ; le PDF se télécharge. |
| Élèves › effectifs | Comparer le total du jour et celui d’une fin de mois | Mêmes totaux. |
| Statistiques | Vue d’ensemble, puis « PDF » ; onglet « Effectif pluriannuel » | Mêmes graphiques ; le PDF les contient tous. |
| Pensions | Lire le titre et la liste des lots ; « PDF du bilan » | « Pensions 2026-2027 » (votre année), lots dans le même ordre, mêmes montants. |
| Conseil de discipline | Éditer une convocation d’un conseil (PDF) | Une page par destinataire, logos et pied comme avant. |
| Publipostage, Modèles de documents | Ouvrir un courrier et son aperçu ; un modèle et son aperçu | L’aperçu s’affiche comme avant. |
| Infirmerie (profil qui l’ouvre) | Ouvrir une fiche santé | Comme avant, avec ses repères et les autres informations du formulaire. |
| Administration | Ouvrir chaque onglet (Liste de mise en place, Installation, Année scolaire, Classes, Régimes, Synchronisation, Données et RGPD, Règles Grist) ; « Télécharger une sauvegarde » | Chaque onglet s’affiche ; Règles Grist : conforme ; la sauvegarde se télécharge, avec les mêmes tables qu’avant. |
| « Mon accès » | Ouvrir la page | Conforme, même liste de tables qu’avant. |
| « Voir en tant que » un profil en Lecture sur un domaine | Ouvrir une page de ce domaine, changer d’onglet | Bandeau « Consultation seule » ; les boutons d’enregistrement restent grisés. |

Si la barre affiche encore « alpha 0.73.9 » après Ctrl + F5, attendez quelques minutes : GitHub Pages met un peu de temps à servir la nouvelle page.

---


## Publication alpha 0.73.9 (propositions P76 à P94 : rapidité)

Cette publication rend le widget plus rapide, sans changer ce qu’il fait. Mêmes écrans, mêmes textes, mêmes calculs, mêmes écritures dans Grist, mêmes droits : le widget calcule moins, redessine moins et lit moins de tables. Elle traite les propositions P76 à P94 de `docs/PROPOSITIONS.md` (l’état de chacune y est noté) : quatorze sont réalisées, quatre le sont avec une réserve (P79, P89, P92, P94) et une ne l’est pas (P82 : son constat était dépassé, et ce qui en reste est une décision à prendre).

**Aucune règle Grist à changer, rien à installer** : pas de « Compléter l’installation », aucune table, aucune colonne ni aucune règle d’accès nouvelle. Rien de nouveau n’est gardé dans le navigateur. Rechargez le document (Ctrl + F5 si besoin) et vérifiez que la barre affiche « alpha 0.73.9 ».

### Ce qui change pour les utilisateurs

**Ce qui se voit**

Aucun comportement ne change. Six petites différences sont visibles, toutes voulues :

- **Recherches.** Dans l’aide, l’annuaire des élèves, le filtre des lignes d’un tableau de travail, la page Modifications et la page Pensions, la liste est filtrée dès que vous cessez de taper (un dixième de seconde environ), et non plus à chaque lettre. Le curseur reste à sa place. Les autres recherches du widget fonctionnaient déjà ainsi.
- **Effectifs d’octobre.** Un seul clic sur « ↶ Annuler » défait l’enregistrement. Avant, il en fallait deux.
- **Saisies d’une autre personne.** Trois listes ne sont plus relues à chaque geste. Ce qu’une autre personne vient de saisir y apparaît donc un peu plus tard : un tableau de travail qu’elle vient de créer, quand vous revenez sur la liste des tableaux ou après l’un de vos enregistrements ; une case qu’elle vient de changer dans les membres du conseil de discipline, à la réouverture de la page, après un ajout ou un retrait ; ses pièces annexes du dossier scolaire, au plus tard à l’enregistrement qui suit 30 secondes. Les pièces ordinaires du dossier scolaire sont vues à chaque enregistrement, comme avant. Une ligne ajoutée au journal des modifications par une autre personne apparaît à votre prochain enregistrement qui écrit lui-même au journal (une correction, par exemple), et non plus après une simple décision FREGATA ; ses corrections, ses décisions et les élèves sans dossier qu’elle intègre sont relus après chacun de vos enregistrements, comme avant.
- **Consultation seule.** Un bouton d’écriture que la page réactive est regrisé aussitôt. Avant, il pouvait rester actif jusqu’au changement suivant de la page.
- **Dossier scolaire, à deux en même temps.** Si une autre personne vient de supprimer la ligne d’une pièce que vous enregistrez, la pièce est recréée (une seule ligne). Avant, le widget affichait « Enregistrement impossible ». Si elle vient de créer la ligne des dates limites d’examen, votre date s’y ajoute ; avant, une seconde ligne était créée. Ces deux cas valent à partir de votre deuxième enregistrement depuis l’ouverture du widget (voir « À savoir »).
- **Lecture qui n’aboutit pas juste avant un enregistrement** (réseau coupé un instant). Pour une pièce ou une date limite du dossier scolaire, une donnée d’examen, une chambre, une remarque ou une nuit de week-end, le widget n’écrit rien et affiche « … n’a pas pu être relu(e) avant d’écrire : rien n’a été enregistré. Réessaie. ». Avant, il écrivait d’après une liste vide et pouvait créer une seconde ligne pour le même élève. Refaites la saisie. Quand la table elle-même manque (installation à compléter), rien ne change : le message de Grist s’affiche comme avant, avec le conseil « Compléter l’installation ».

**Partout**

- Après un enregistrement, le journal des modifications, qui ne fait que grossir, n’est relu que si l’enregistrement y a écrit. Avant, une décision faisait relire quatre tables, dont tout le journal. Les trois autres tables de suivi (décisions, corrections, élèves sans dossier), petites, sont relues à chaque fois comme avant : c’est d’après elles que le widget choisit entre créer et modifier une ligne, et ce qu’une autre personne vient de saisir ne doit pas être créé une seconde fois.
- Avant un enregistrement, la table est lue une fois au lieu de deux quand la page vient déjà de la lire. « ↶ Annuler » et la corbeille reçoivent toujours l’état réel de Grist, lu juste avant d’écrire.
- La consultation seule et le tri des colonnes ne reparcourent plus toute la page à chaque petit changement : seulement ce qui vient d’être ajouté ou modifié.

**Accueil et aide**

- Trois chiffres longs à calculer sont gardés tant que rien n’a changé : dossiers scolaires complets, dossiers d’examen complets, dossiers de santé incomplets. De même pour les « Dernières modifications ». Ils sont refaits dès qu’une donnée est lue, écrite ou reçue de Grist.
- La relecture des notes entre services, toutes les 90 secondes, ne fait plus recalculer l’accueil.
- Recherche de l’accueil, mode « tiers payeurs » : la liste des tiers n’est plus refaite à chaque lettre.
- Aide : la recherche attend la fin de la frappe.

**Élèves**

- Annuaire : la recherche attend la fin de la frappe. Choisir un élève ne refait plus la liste : seule la ligne surlignée change.
- Tableau des effectifs : le calcul à une date est plus court, et l’effectif de chaque fin de mois n’est compté qu’une fois tant que rien n’a changé. Les totaux sont les mêmes.

**Statistiques**

- Vue d’ensemble : ouvrir une liste, la fermer ou changer son ordre ne refait plus les graphiques. Seule la liste est redessinée.
- Effectifs d’octobre : « Enregistrer » écrit une ligne au lieu de deux.
- Effectif pluriannuel : les mois de l’année en cours ne sont plus recomptés à chaque affichage.

**Tableaux de travail**

- Liste des tableaux : la recherche, le tri et l’ouverture d’un dossier ne relisent plus Grist. Les deux tables sont relues à l’entrée dans la page et après un enregistrement.
- Dans un tableau : le filtre des lignes attend la fin de la frappe.

**FREGATA**

- Le rapprochement avec les dossiers est calculé une fois, puis gardé tant que ni l’export, ni les décisions, ni les élèves n’ont changé. Avant, il était refait à chaque affichage de la page, de la page Modifications et de la tuile de l’accueil.
- Une décision (« Laisser tel quel »…) ne relit plus le journal des modifications.
- Intégrer un élève présent dans FREGATA sans dossier : les tables de suivi sont relues juste avant de lui donner son numéro. Deux personnes qui intègrent chacune un élève ne leur donnent plus le même numéro.
- Import : l’ancien import est lu deux fois au lieu de trois. Il va toujours dans la corbeille, et « ↶ Annuler » défait toujours l’import.

**Secrétariat**

- Modifications : la recherche attend la fin de la frappe. Cocher une ligne ne redessine plus le tableau : seuls le compteur des boutons de la sélection et la case « Tout sélectionner » changent.
- Publipostage : les champs d’un courrier sont reconnus plus vite. Dans la fenêtre « Courriels », le texte de chaque destinataire est préparé une fois, au lieu d’être refait à chaque lettre tapée dans l’objet ou le message.
- Courriers en série (publipostage, convocations et notifications du conseil de discipline) : les valeurs de chaque destinataire sont calculées une fois, et la taille du texte qui tient sur une page est trouvée en moins d’essais. La taille retenue est la même qu’avant.
- Conseil de discipline : cocher une case d’un membre ne relit plus trois tables.
- Dossier scolaire : l’état de chaque pièce est calculé une fois par affichage. Une pièce modifiée ou retirée lit la table une fois au lieu de deux.
- Examens : une donnée d’examen enregistrée (une dispense d’EPS, par exemple) lit la table une fois au lieu de deux.
- Candidatures des parents : la page s’ouvre sans lire trois tables dont elle ne se sert pas.

**Intendance**

- Pensions : un filtre, la recherche, le choix d’une période, d’un lot ou d’un onglet, une demande de confirmation et la fenêtre « Détail » (ouvrir, suivant, fermer) ne recalculent plus la pension de chaque élève. Sur le document d’essai, dix filtres demandaient 2 050 calculs de pension ; ils n’en demandent plus aucun. Tout est recalculé après un enregistrement, un tarif changé ou des dossiers reçus de Grist.
- Bilan des pensions : le lot de chaque élève est cherché une fois par période, et non pour chaque case du tableau.

**Vie scolaire**

- Récapitulatif des autorisations et Options : la page s’ouvre sans lire la table de la vie scolaire, dont elle ne se sert pas.
- Candidatures maître au pair : la page ne lit plus les deux tables de l’infirmerie.
- Cahiers et présences du week-end : les listes d’élèves et les nuits de chacun sont calculées une fois par affichage.
- Chambre, remarque, nuit de week-end : chaque saisie lit la table une fois, au lieu de deux ou trois. Deux saisies très rapprochées relisent la table comme avant.

**Infirmerie**

- La fiche santé de chaque élève est calculée une fois par affichage, et les notes du carnet sont rangées par élève à la lecture. Enregistrer une fiche santé lit la table deux fois au lieu de trois.

**Administration**

- « Mon accès » et l’onglet « Données et RGPD » demandent leurs tables en même temps, et non plus l’une après l’autre.
- Journal des consultations : changer le filtre ne refait que le tableau du journal.
- Les règles de Grist ne sont lues que dans les onglets qui s’en servent (Installation, Règles Grist, Liste de mise en place), une fois par affichage. Un clic sur ↑ ou ↓ dans les classes ne les lit plus.
- Formulaire : la correspondance entre les informations et les questions est calculée une fois par affichage.

### Ce que vous avez à faire

**Dans Grist : rien.** Rechargez et contrôlez le numéro de version.

**Prévenez les services**, en une phrase : les recherches filtrent quand on cesse de taper, et un seul « ↶ Annuler » défait l’enregistrement des effectifs d’octobre.

**Une décision reste à prendre (P82).** Chaque import FREGATA copie l’ancien import dans la corbeille : c’est ce qui permet de l’annuler, et c’est ce qui fait grossir la corbeille. La proposition P82 suggérait de ne plus faire cette copie. Elle n’est pas appliquée, parce que l’import ne s’annulerait plus : à vous de choisir. En attendant, rien ne change.

**Pour la personne qui publie :** quatre nouveaux tests (`banc/t33`, `t34`, `t35`, `t36`), inscrits dans `npm test` et dans le relevé. Aucun fichier de `lib/` ne change. La barrière « Content-Security-Policy » est celle de l’alpha 0.73.7.

### À savoir

- **Ce que le widget garde pour aller plus vite.** Quelques résultats sont gardés dans la page ouverte : chiffres de l’accueil, rapprochement FREGATA, effectifs par date, liste des tiers payeurs, liste des pensions calculées. Chacun est refait dès qu’une donnée est lue, écrite ou reçue de Grist, après « ↶ Annuler », après un réglage et au changement de jour. Tout est oublié au changement de profil, et rien ne reste après le rechargement de la page. Dans le doute, le widget recalcule.
- **« ↶ Annuler » et la corbeille.** L’état d’avant une écriture n’est jamais pris dans la mémoire du widget : il est toujours lu dans Grist juste avant d’écrire. C’est pourquoi corriger une case d’un tableau de travail lit encore toute la table des valeurs : la valeur à l’écran peut dater de la saisie d’une autre personne, et « ↶ Annuler » remettrait alors une valeur fausse.
- **Suivi des lectures et des écritures.** Pour savoir que les données ont changé, le widget compte chaque lecture et chaque écriture demandée à Grist. Si ce comptage n’est pas possible dans votre Grist, ces résultats ne sont pas gardés : le widget les recalcule à chaque fois, comme avant.
- **Dossier scolaire.** À votre premier enregistrement depuis l’ouverture du widget, il fait comme avant : il décide d’après la liste lue à l’ouverture de la page, puis relit la table après l’écriture. Ensuite, il la lit juste avant chaque pièce ou date limite : une pièce déjà créée par une autre personne est modifiée, pas créée une seconde fois. Quand le widget ne reconnaît pas votre compte (profils non installés), il relit la table après chaque écriture, comme avant. Dans ces deux cas, deux personnes peuvent encore créer chacune la même ligne, comme dans les versions précédentes (proposition P139).
- **Vie scolaire et week-ends.** La liste à l’écran est mise à jour sans relecture seulement quand votre saisie a été seule à toucher la table. Sinon la table est relue.
- **Relectures qui se croisent.** Quand deux relectures de la même table se croisent (deux saisies coup sur coup, « ↶ Annuler » pendant une saisie), chacune remplace la liste en mémoire en une seule fois, et la plus récente l’emporte. Pendant une relecture, l’écran garde la liste précédente. Dans les versions précédentes, les deux relectures remplissaient la même liste : une pièce annexe pouvait s’afficher deux fois, une nuit de week-end décochée rester cochée, jusqu’au rechargement de la page.
- **Deux saisies identiques coup sur coup** (double clic, même pièce ou même élève en moins d’un quart de seconde) peuvent encore créer deux lignes ou perdre la première saisie, comme dans les versions précédentes : la seconde part avant le retour de la première. Noté en proposition P141.
- **« ↶ Annuler » juste après une création.** Annuler la création d’une pièce ou de la première date limite d’examen supprime la ligne, avec ce qu’une autre personne y a ajouté entre-temps. Ce défaut existait déjà ; il est noté en proposition P140.
- **Ce qui n’est pas fait, et pourquoi** (détail dans `docs/PROPOSITIONS.md`). P82 : la copie de l’ancien import FREGATA dans la corbeille est gardée (voir ci-dessus). P89 : l’état d’avant n’est jamais pris en mémoire. P92 : la page Formulaire compare toujours le réglage affiché au réglage enregistré, plutôt que de tenir un simple indicateur « modifié ». P94 : la consultation seule est reposée aussitôt après chaque changement de la page, sans attendre l’image suivante. P79 : la lecture du profil au démarrage n’est pas modifiée.
- **Restent recalculés à chaque clic** : les onglets et les filtres de la page Avoirs, et la confirmation « Revenir au calcul automatique » de la fenêtre « Détail ». Ce sont des gestes rares.
- **Un défaut ancien, non corrigé ici.** Dans six pages (récapitulatif des autorisations, cahiers, options, publipostage, dossier scolaire, examens), taper dans la recherche puis changer de page en moins d’un dixième de seconde peut réafficher l’ancienne page. Un clic sur le menu la remet en ordre. Ce défaut existait déjà ; il ne donne accès à rien de plus. Il est noté en proposition P138.
- **Essais déjà faits** : `npm run verifier`, `npm test` et le relevé complet (36 tests, 1 796 vérifications, aucun échec), l’essai dans un vrai navigateur (27 vérifications). Par rapport à l’alpha 0.73.8, aucune régression : deux tests à clics au hasard (`t2`, `t3`) suivent un autre chemin, avec les mêmes profils reconnus et les mêmes refus de Grist. Les écrans du document d’essai ont été comparés avant et après. Ces essais ont tourné sur le banc, pas dans le vrai Grist : d’où les contrôles ci-dessous. L’unification de l’intendance (ancienne migration) est le seul enregistrement modifié qui n’a pas d’essai.

### Contrôles à faire après la publication

| Où | À faire | Résultat attendu |
|---|---|---|
| Barre du haut | Recharger le document (Ctrl + F5) | « alpha 0.73.9 ». Le widget s’ouvre sur l’accueil, sans rester sur « Chargement des données… ». |
| Console du navigateur (F12, onglet Console) | Parcourir l’accueil et une fiche élève | Aucune ligne rouge. |
| Accueil | Lire les chiffres des tuiles Dossier scolaire, Inscription aux examens, Listes par classe (infirmerie) et FREGATA, et les « Dernières modifications » | Les mêmes chiffres et les mêmes lignes qu’avant la mise à jour. |
| Élèves › annuaire | Taper un nom, puis cliquer sur un élève | La liste se filtre quand vous cessez de taper ; la ligne est surlignée et la fiche s’ouvre. |
| Élèves › effectifs | Comparer le total du jour et celui d’une fin de mois avec ceux d’avant | Mêmes totaux. |
| Statistiques › Effectifs d’octobre | Changer une valeur, « Enregistrer », puis un clic sur « ↶ Annuler » | La valeur d’avant revient en un seul clic. |
| Tableaux de travail | Dans la liste : chercher, trier, ouvrir un dossier. Dans un tableau : remplir une case, puis « ↶ Annuler » | La liste suit sans attente ; la case reprend sa valeur d’avant. |
| FREGATA | Comparer le nombre d’anomalies avec celui d’avant. Choisir « Laisser tel quel » sur une anomalie, puis annuler cette décision | Même nombre ; le compteur baisse puis remonte, sur la page et sur la tuile de l’accueil. |
| FREGATA | Au prochain import | L’ancien import est dans la corbeille ; « ↶ Annuler » le fait revenir. |
| Modifications | Taper dans la recherche, puis cocher deux lignes | Les lignes sont filtrées ; « Signaler la sélection (2) ». |
| Pensions | Comparer le total d’un lot avec celui d’avant. Filtrer, chercher un élève, ouvrir « Détail », changer un montant et enregistrer | Mêmes montants ; après l’enregistrement, la ligne et les totaux ont suivi. Le CSV et le PDF donnent les montants de l’écran. |
| Vie scolaire › un cahier d’internat | Saisir une chambre puis, aussitôt, une remarque pour le même élève. Recharger la page | Les deux saisies sont là. |
| Vie scolaire › Présences du week-end | Cocher deux nuits coup sur coup, puis « ↶ Annuler » | Les deux nuits sont cochées ; « ↶ Annuler » défait la dernière saisie. |
| Dossier scolaire | À deux, sans recharger : chacun enregistre d’abord une pièce quelconque. Puis l’un enregistre une pièce encore vide d’un élève, et l’autre enregistre aussitôt la même pièce du même élève. Regarder la table « Dossier_scolaire » dans Grist | Une seule ligne pour cette pièce et cet élève, avec la saisie du second. |
| « Voir en tant que » un profil en Lecture sur un domaine | Ouvrir une page de ce domaine, changer d’onglet et de filtre | Bandeau « Consultation seule » ; les boutons d’enregistrement restent grisés après chaque changement. « Mon accès » : conforme. |

Si la barre affiche encore « alpha 0.73.8 » après Ctrl + F5, attendez quelques minutes : GitHub Pages met un peu de temps à servir la nouvelle page.

---


## Publication alpha 0.73.8 (propositions P52 à P75 : réglages pour d’autres établissements)

Cette publication prépare le widget pour d’autres établissements que le lycée pilote. Ce qui était écrit dans le code pour Beauregard (numéro de démarche, horaires des autorisations, webmail, jours de prélèvement, instances des élections…) devient un réglage. Chaque réglage part de la valeur d’avant : au lycée pilote, les calculs, les listes et les textes restent les mêmes. Elle réalise les propositions P52 à P75 de `docs/PROPOSITIONS.md` (l’état de chacune y est noté).

**Aucune règle Grist à changer, rien à installer** : pas de « Compléter l’installation », aucune table, aucune colonne ni aucune règle d’accès nouvelle. Les réglages sont rangés dans les tables de paramètres qui existent déjà : ils sont donc compris dans la sauvegarde et la restauration. Rechargez le document (Ctrl + F5 si besoin) et vérifiez que la barre affiche « alpha 0.73.8 ». Deux points sont à regarder au lycée pilote : les voies de recours du conseil de discipline et la limite du nombre d’options (voir « Ce que vous avez à faire »).

### Ce qui change pour les utilisateurs

**Au lycée pilote, ce qui se voit**

- De nouveaux blocs de réglage, repliés : « Réglages de la messagerie (pour tous) » en haut de la page Modifications, « Qui est concerné par chaque autorisation » dans le récapitulatif des autorisations, « Régler les instances » dans les candidatures des parents, « Réglages (administration) » sous les options d’une fiche, et de nouvelles rubriques dans Tarifs.
- Un onglet « Notre établissement » dans l’aide, montré à l’administration tant qu’il est vide.
- Une ligne « Service des notes » sous le tableau des profils.
- Le champ « Code postal » dans les tableaux de travail.
- Effectif pluriannuel : les années sans aucune valeur ne sont plus affichées.
- Une troisième option nouvelle est refusée sur une fiche (limite de deux, réglable).

Tout le reste est identique : mêmes élèves concernés par chaque autorisation, mêmes pensions, mêmes libellés, même légende des régimes.

**Accueil et aide**

- La tuile Statistiques compte les internes d’après la catégorie du régime, et non plus d’après le nom exact « Interne ». Un régime appelé « Pensionnaire » ou « Internat », rangé dans la catégorie interne, est compté.
- La tuile Pensions cite les périodes réglées dans Tarifs (« T1, T2, T3 » au départ).
- Aide : nouveau chapitre facultatif « Notre établissement ». L’administration y écrit ses consignes (questions et réponses), la personne à contacter et un lien vers sa documentation. Tout le monde le lit. Tant qu’il est vide, seule l’administration voit l’onglet.

**Élèves**

- Fiche, onglet Vie scolaire : la liste des langues et le nombre maximal d’options sont des réglages (« Réglages (administration) : langues proposées, nombre d’options », sous les options). La limite bloque maintenant l’enregistrement d’une option de trop. Un élève qui avait déjà plus d’options que la limite les garde.
- Fiche, onglet Vie scolaire : la mention « non concerné : mineur toute l’année » ou « non concerné : externe » suit la règle réglée pour l’autorisation.
- Liste par classe : les couleurs et la légende des régimes suivent la catégorie de chaque régime. Un établissement qui a d’autres libellés courts que INT, DP, E et MAP obtient les bonnes couleurs et une légende juste, à l’écran et dans le PDF.

**Statistiques**

- Effectif pluriannuel : seules les années qui ont des valeurs sont affichées. « Ajouter une année » ajoute l’année écrite dans la case (ou l’année proposée). ✕ retire une année, avec confirmation si elle a des valeurs. Une année vide n’est plus enregistrée.
- Effectifs d’octobre : pour une classe dont le libellé court a changé, « Fusionner avec une classe actuelle » réunit ses anciens effectifs avec la classe actuelle (second clic pour confirmer). La fusion est refusée si les deux ont un effectif la même année.
- Administration › Classes : quand vous changez le libellé court d’une classe, ses effectifs d’octobre des années passées suivent d’eux-mêmes. Si ce n’est pas possible (droit Statistiques absent, ou doute), le message renvoie au bouton de fusion.
- Vue d’ensemble : les tranches d’âge sont calculées d’après les âges présents. Un lycée garde en général « 14 ans et moins » à « 21 ans et plus ».
- Graphique « Options demandées » : la note cite la limite réglée.

**Tableaux de travail**

- Nouveau champ « Code postal » (groupe Contacts).
- « Adhésion ALESA » et « Demande de bourse papier » ne sont proposés que si l’information est reliée à une question du formulaire. Au lycée pilote, ils restent proposés.

**FREGATA**

- Après un import, un bandeau jaune nomme les colonnes attendues qui manquent dans le fichier. L’import se fait quand même ; les informations correspondantes restent vides. Seules « Nom » et « Date naiss. » restent obligatoires.

**Secrétariat**

- Modifications : bloc replié « Réglages de la messagerie (pour tous) » en haut de la page, pour un profil qui modifie le journal. On y règle le nom du webmail (affiché sur le bouton), son adresse (https), le nombre d’adresses par courriel groupé, la signature, et la case « Pas de webmail ». Le bloc est là même si le journal est vide.
- Fenêtre « Signaler le changement » : le bouton porte le nom du webmail réglé. L’exemple du champ « À » reprend le domaine de votre adresse. Avec « Pas de webmail », seule « Ouvrir avec ma messagerie » est proposée.
- Publipostage : la fenêtre « Courriels » suit les mêmes réglages (nom du webmail, taille des lots, signature). Une adresse de webmail saisie dans cette fenêtre est gardée jusqu’à la fin de la session ; avec le droit sur le journal, « Enregistrer cette adresse pour tous » l’enregistre.
- Modèles de documents › Réglages communs : nouvelle rubrique « Signataire des courriers » (fonction et nom). Remplie, elle sert de signataire par défaut au publipostage, aux certificats et au conseil de discipline. Un courrier ou un conseil qui a déjà son signataire le garde. Vide, rien ne change.
- Modèles de documents : un document sans objet dans l’établissement (cahiers d’internat sans internat, pôle BTS et week-ends sans classe post-bac) n’est plus listé. « Afficher tous les documents » le montre. Au lycée pilote, tout reste listé.
- Conseil de discipline, décision : second champ « Mention pour la lettre à la famille ». Il est proposé d’après la mention de l’élève et la suit tant que vous ne le modifiez pas.
- Conseil de discipline, voies de recours : un document neuf part d’un texte où l’autorité de recours est à compléter. Aucune notification ne s’édite avant. Un document qui a déjà enregistré ses paramètres du conseil garde le texte d’origine.
- Candidatures des parents : « Régler les instances (sièges, description, mots reconnus) ». Les titres et le PDF suivent le nombre de sièges réglé.

**Intendance**

- Tarifs, rubrique « Trimestres » : le nom d’une période se modifie (T1, S1, Période 1…). « Ajouter une période » et ✕ ajoutent ou retirent une période. Les remises de stage et les modules suivent. Une période qui a déjà un lot verrouillé, un avoir ou des saisies garde son nom et ne se retire plus.
- Tarifs, nouvelle rubrique « Paiement et avoirs » : jours de prélèvement dans le mois, et écart à partir duquel un avoir est proposé.
- Tarifs, rubrique des week-ends : « Nuits facturées et élèves concernés » (nuits du vendredi, du samedi, du dimanche ; classes ; régimes).
- Pensions : les modes de paiement « Prélevé le … du mois » viennent des jours réglés. Les codes déjà saisis restent reconnus.
- Bilan général : la répartition indicative des bourses suit le nombre de périodes (« par tiers » avec trois périodes, comme avant).
- Les libellés ne disent « BTS » que si les week-ends concernent bien les seules classes de BTS. Sinon « post-bac », ou « élèves concernés » quand les classes ou les régimes sont choisis dans Tarifs.
- Un nom de classe qui contient un point (« 1re S.T.A.V. ») ne dérange plus la saisie des remises de stage, de la prolongation et des photocopies.

**Vie scolaire**

- Récapitulatif des autorisations : bloc replié « Qui est concerné par chaque autorisation ». Pour chaque autorisation, on choisit : tous les élèves, les classes encadrées, toutes les classes sauf le post-bac, tous les élèves sauf les externes, ou les élèves majeurs dans l’année. Le choix est enregistré tout de suite.
- Les horaires des libellés (« Présent dès 8h (10h le lundi) »…) ne sont plus écrits dans le code. Ils viennent du nom donné dans Administration › Formulaire, sinon de la question reliée quand elle les contient. Le cahier d’étude (écran, PDF, CSV) suit.
- Présences du week-end : la page suit les nuits et le public réglés dans Tarifs.

**Notes entre services**

- Un profil créé par l’établissement (« Surveillant », « Gestionnaire »…) reçoit les notes du service qu’il peut modifier. L’administration peut aussi choisir ce service : ligne « Service des notes », sous le tableau d’Administration › Profils et droits. Chacun garde son choix personnel dans le panneau des notes.

**Administration et mise en place**

- Le code ne contient plus le numéro de démarche ni la date de rentrée de Beauregard. Le numéro est lu dans le réglage de l’année, sinon dans la synchronisation, sinon dans le nom de la table source du widget. S’il reste inconnu, il se saisit à l’étape « L’année scolaire » des premiers pas ou dans Administration › Année scolaire.
- Administration › Année scolaire : lien « recalculer la colonne « Élève » », à utiliser après avoir relié le nom, le prénom ou le numéro de dossier à d’autres questions (compte propriétaire).
- Administration › Synchronisation : quand les filtres ne donnent pas les statuts retenus, le widget écrit « statuts inconnus » au lieu de supposer « accepté ».
- Liste de mise en place : quatre liens sous la liste au lieu de trois. Le lien de la messagerie s’appelle « Messagerie (page Modifications › « Réglages de la messagerie ») » ; le nouveau lien ouvre l’aide « Notre établissement ».
- Les exemples d’adresses (ajout d’un utilisateur, import d’une liste) reprennent le domaine de votre adresse.

### Les nouveaux réglages d’établissement

Chaque réglage absent, vide ou illisible reprend sa valeur de départ.

| Réglage | Où le régler | Valeur de départ | Droit pour le modifier |
|---|---|---|---|
| Numéro de la démarche | Administration › Année scolaire (ou premiers pas, étape « L’année scolaire ») | Lu dans la synchronisation, sinon dans le nom de la table source | Administration |
| Date de rentrée | Administration › Année scolaire | 1er septembre de l’année scolaire en cours, tant que rien n’est enregistré | Administration |
| Chapitre d’aide « Notre établissement » | Aide › onglet « Notre établissement » › « Modifier ce chapitre » | Vide | Administration |
| Langues proposées | Fiche d’un élève › Vie scolaire › « Réglages (administration) » | Anglais, Espagnol | Administration |
| Nombre maximal d’options | Même bloc | 2 (0 = pas de limite) | Administration |
| Service des notes d’un profil | Administration › Profils et droits, ligne « Service des notes » | « Automatique » : le service du profil de départ, sinon celui du domaine que le profil modifie | Administration |
| Messagerie : nom du webmail | Modifications › « Réglages de la messagerie (pour tous) » | « Mél (Bnum) » | Journal |
| Messagerie : adresse du webmail | Même bloc | Adresse de Mél | Journal |
| Messagerie : adresses par courriel groupé | Même bloc | 40 | Journal |
| Messagerie : signature | Même bloc | Vide | Journal |
| Messagerie : « Pas de webmail » | Même bloc | Décochée | Journal |
| Qui est concerné par chaque autorisation | Vie scolaire › Récapitulatif des autorisations › « Qui est concerné par chaque autorisation » | Présences du matin et du soir : classes encadrées. Sortie sans cours : sauf post-bac. Repas du mercredi : sauf externes. Élève majeur : majeurs dans l’année. Autres : tous | Vie scolaire |
| Périodes de pension (nom, ajout, retrait) | Tarifs › onglet Tarifs › « Trimestres » | T1, T2, T3 | Intendance |
| Jours de prélèvement | Tarifs › « Paiement et avoirs » | 5, 10 | Intendance |
| Écart qui propose un avoir | Tarifs › « Paiement et avoirs » | 0,50 € | Intendance |
| Week-ends : nuits facturées | Tarifs › rubrique des week-ends › « Nuits facturées et élèves concernés » | Vendredi et samedi | Intendance |
| Week-ends : classes et régimes concernés | Même bloc | Classes post-bac ; régimes d’internat | Intendance |
| Signataire des courriers (fonction, nom) | Modèles de documents › Réglages communs | Vide : chaque courrier garde son signataire d’origine | Secrétariat, Discipline ou Administration |
| Instances des élections (sièges, mots reconnus, description) | Candidatures des parents › « Régler les instances » | 2 sièges, 3 sièges, 2 sièges par classe ; mots « administration », « intérieur », « classe » | Secrétariat ou Administration |
| Voies de recours | Conseil de discipline › Paramètres des courriers | Texte d’origine pour un document qui a déjà enregistré ces paramètres ; texte à compléter pour un document neuf | Discipline |
| Mention pour la lettre à la famille | Conseil de discipline › un conseil › décision | Tirée de la mention de l’élève | Discipline |

La colonne « Droit » donne le domaine qu’il faut avoir en « Modification ».

### Ce que vous avez à faire

**Dans Grist : rien.** Rechargez et contrôlez le numéro de version.

**Au lycée pilote, deux vérifications :**

1. **Voies de recours.** Ouvrez Conseil de discipline › « Paramètres des courriers » et lisez « Voies de recours ». Vous devez y lire le texte habituel (DRAAF d’Occitanie). Si vous y lisez « [autorité de recours et adresse à compléter] », c’est que ces paramètres n’avaient jamais été enregistrés : remplacez ce repère par l’autorité et son adresse, puis enregistrez. Aucune notification ne s’édite avant.
2. **Limite d’options.** La limite de deux options bloque maintenant une troisième option nouvelle. Si des élèves du lycée peuvent en suivre trois, portez la limite à 3 (ou à 0, sans limite) dans le bloc « Réglages (administration) » d’une fiche, onglet Vie scolaire. Depuis l’alpha 0.73.13 (décision du 8 décembre 2026), la valeur de départ est 0 (pas de limite) ; un nombre déjà enregistré reste respecté.

**Prévenez les services :**

- **Vie scolaire.** Le bloc « Qui est concerné par chaque autorisation » change les listes et les compteurs pour tous. Il est à laisser tel quel au lycée pilote.
- **Secrétariat.** Les réglages de la messagerie sont en haut de la page Modifications. Le réglage des instances est réservé au secrétariat et à l’administration : un profil qui n’a que le droit Discipline ne le voit pas.
- **Intendance.** Les nouvelles rubriques de Tarifs sont à laisser telles quelles : les valeurs de départ reproduisent le calcul actuel.

**Pour un autre établissement :** suivez la liste de mise en place, puis parcourez le tableau des réglages ci-dessus. Les trois réglages à ne pas oublier : la messagerie (l’adresse de départ est celle du webmail du lycée pilote ; saisissez la vôtre ou cochez « Pas de webmail »), les voies de recours, et les règles « Qui est concerné ».

**Pour la personne qui publie :** quatre nouveaux tests (`banc/t29`, `t30`, `t31`, `t32`), inscrits dans `npm test` et dans le relevé. Aucun fichier de `lib/` ne change. La barrière « Content-Security-Policy » est celle de l’alpha 0.73.7.

### À savoir

- **Messagerie : adresse de départ.** Un réglage absent doit reproduire l’existant : l’adresse de départ reste celle de Mél, même dans un autre établissement. Le lien prérempli garde la forme attendue par Mél (webmail de type Roundcube) ; avec un autre webmail, il peut ne pas préremplir le message. Dans ce cas, cochez « Pas de webmail ».
- **Messagerie : mode d’affichage.** Le choix « Affichage » de la fenêtre « Signaler le changement » n’est pas enregistré par le bloc de réglages. Il reste mémorisé par « Marquer comme signalé ».
- **Règles « Qui est concerné ».** Elles sont rangées avec les réglages de la vie scolaire. Un profil qui ne lit pas la vie scolaire (dans un tableau de travail ou au publipostage) applique les règles de départ. Les ouvrir à tous demanderait de les ranger ailleurs : c’est une décision de droits, non prise.
- **Horaires des libellés.** Quand le nom de la question reliée contient plusieurs heures sans qu’on sache laquelle retenir, le libellé reste sans horaire. Donnez-lui son nom dans Administration › Formulaire.
- **Texte des options.** Le widget n’a pas encore d’écran pour modifier la liste des options et leur texte. Pour une option inconnue du code, le texte écrit dans le dossier est la réponse la plus fréquente des dossiers.
- **Périodes de pension.** Le publipostage ne connaît que trois champs « Montant du trimestre 1 à 3 » : un établissement à quatre périodes n’a pas de champ pour la quatrième.
- **Week-ends.** Les nuits possibles sont celles du vendredi, du samedi et du dimanche. Une nuit déjà cochée reste comptée, même si son jour n’est plus facturé.
- **Instances des élections.** Le réglage est rangé avec les modèles de documents (clé « _elections »), et non dans les réglages du secrétariat : le profil Secrétariat ne lit pas cette seconde table, et l’ouvrir aurait demandé de changer une règle d’accès.
- **Colonne « Élève ».** Le recalcul n’écrit rien si le numéro de démarche est inconnu, ou si le nom ou le prénom n’est pas relié à une question (texte fixe, information du déposant). Si plusieurs questions sont reliées au nom, la formule ne cite que la première.
- **Légende des régimes.** Tant que l’établissement n’a que les régimes de départ, la légende est celle d’avant (INT, DP, E, MAP). « INT-E interne-externé » n’y est pas ajouté.
- **Signataire au féminin.** Le certificat et l’attestation d’origine écrivent « soussignée » quand la fonction commence par « La », « Mme » ou « Madame ».
- **Numéro de démarche.** Ce que le widget de synchronisation écrit dans « Sync_metadata », et les cas où le numéro y manque, ne sont pas décrits dans le dépôt. Le widget accepte un numéro absent : il se saisit alors à la main.
- **Points restés ouverts** : les variantes de l’export FREGATA dans d’autres établissements (P70), le webmail des autres établissements (P63), l’emplacement du cahier des charges et du document « Versions et tests » (P74).
- **Essais déjà faits** : `npm run verifier`, `npm test` et le relevé complet (32 tests, aucun échec, aucune régression par rapport à l’alpha 0.73.6), l’essai dans un vrai navigateur (27 vérifications). Les pages du document d’essai du lycée pilote ont été comparées avant et après : mêmes règles d’accès, mêmes élèves concernés, mêmes pensions. Ces essais ont tourné sur le banc, pas dans le vrai Grist : d’où les contrôles ci-dessous.

### Contrôles à faire après la publication

| Où | À faire | Résultat attendu |
|---|---|---|
| Barre du haut | Recharger le document (Ctrl + F5) | « alpha 0.73.8 ». |
| Console du navigateur (F12, onglet Console) | Parcourir l’accueil et une fiche élève | Aucune ligne rouge qui parle de « Content Security Policy ». |
| Accueil | Lire les tuiles Statistiques et Pensions | Le même nombre d’internes qu’avant ; « Calcul T1, T2, T3 ». |
| Administration › Année scolaire | Lire « Numéro de la démarche » et la liste « À vérifier » | Le numéro de votre démarche est proposé ; aucune alerte nouvelle. |
| Administration › Règles Grist | Lire l’état des règles | Toutes les règles sont reconnues, sur les tables « Demarche_<votre numéro>_… ». |
| Vie scolaire › Récapitulatif des autorisations | Comparer les compteurs des tuiles avec ceux d’avant, puis ouvrir « Qui est concerné par chaque autorisation » | Mêmes compteurs ; chaque liste est sur « (réglage de départ) » ; libellés avec leurs horaires (« Présent dès 8h »…). |
| Vie scolaire › Cahiers › Cahier d’étude | Lire les en-têtes, puis le PDF | « Présent dès 8h (10h lundi) » et « Présent jusqu’à 17h (16h vendredi) », comme avant. |
| Fiche d’un élève, onglet Vie scolaire | Cocher une option de trop, puis « Enregistrer » | Message « … au maximum. Décoche une option avant d’enregistrer. » ; rien n’est enregistré. |
| Élèves › liste par classe | Lire la légende et les couleurs, puis le PDF | « INT interne, DP demi-pensionnaire, E externe, MAP maître au pair », mêmes couleurs. |
| Pensions | Comparer le total d’un lot et les modes de paiement d’une colonne | Mêmes montants ; « Prélevé le 5 du mois » et « Prélevé le 10 du mois ». |
| Tarifs › onglet Tarifs | Lire « Trimestres », la rubrique des week-ends et « Paiement et avoirs » | T1, T2, T3 ; « Week-ends des étudiants de BTS », 2 nuitées ; jours « 5, 10 » ; écart 0,50 €. |
| Modifications | Ouvrir « Réglages de la messagerie (pour tous) », puis la fenêtre « Signaler » | Nom « Mél (Bnum) », adresse de votre webmail, 40 adresses ; le bouton de la fenêtre s’appelle « Ouvrir dans Mél (Bnum) ». |
| Conseil de discipline › Paramètres des courriers | Lire « Voies de recours », puis l’aperçu d’une notification à la famille | Le texte habituel, sans repère « à compléter » ; la mention pour la famille est celle d’avant. |
| Candidatures des parents | Lire les tuiles | 2 sièges, 3 sièges, 2 sièges par classe. |
| FREGATA | Après le prochain import | Si un bandeau jaune nomme des colonnes absentes, comparez avec votre export : signalez les colonnes qui n’existent pas chez vous. |

Si la barre affiche encore « alpha 0.73.7 » après Ctrl + F5, attendez quelques minutes : GitHub Pages met un peu de temps à servir la nouvelle page.

---


## Publication alpha 0.73.7 (correction : le widget restait sur « Chargement des données… »)

Les versions 0.73.5 et 0.73.6 ne s’ouvraient pas dans le vrai Grist : elles restaient sur « Chargement des données… ». Cause : la barrière du navigateur (« Content-Security-Policy ») ajoutée en 0.73.5 interdisait la fonction `eval`, alors que la bibliothèque de liaison fournie par Grist (`grist-plugin-api.js`) en a besoin pour démarrer. Les essais ne l’avaient pas vu, parce que cette bibliothèque n’était pas téléchargeable pendant le travail et avait été remplacée par une imitation qui n’utilisait pas `eval`.

Correction : la barrière autorise maintenant `eval` (`'unsafe-eval'`). Tout le reste est inchangé : aucun script venu d’un autre site, aucun script écrit dans la page, aucun envoi de données vers un autre site. Le widget lui-même n’utilise pas `eval`. L’imitation des essais passe désormais par `eval`, comme la vraie bibliothèque, pour que cette panne ne puisse plus passer inaperçue.

**Rien à faire dans Grist.** Rechargez le document (Ctrl + F5, ou attendez une dizaine de minutes) : la barre doit afficher « alpha 0.73.7 ». Contrôle : console du navigateur (F12, onglet Console) sans ligne rouge qui parle de « Content Security Policy ».

---


## Publication alpha 0.73.6 (propositions P1 à P51, fin de l’installation de secours)

Cette publication ne touche pas à la protection des données. Elle rend le widget plus sûr à l’usage : une saisie mal tapée n’est plus enregistrée en silence, les libellés disent ce que font les boutons, et plusieurs manques sont comblés. Elle réalise les propositions P1 à P51 de `docs/PROPOSITIONS.md` (l’état de chacune y est noté). Elle retire aussi l’installation de secours : le widget ne s’installe plus que par son adresse.

**Aucune règle Grist à changer, rien à installer** : pas de « Compléter l’installation », aucune table ni colonne nouvelle. Rechargez le document (Ctrl + F5 si besoin) et vérifiez que la barre affiche « alpha 0.73.6 ». Une seule exception : un document qui utilise encore l’installation de secours (voir « Ce que vous avez à faire »).

### Ce qui change pour les utilisateurs

**Partout**

- **Un seul nom : « Démarche Numérique ».** Le service des inscriptions porte ce nom sur tous les écrans, abrégé « DN » dans la page FREGATA (« seulement dans DN », « Enregistrer dans DN », « Corriger DN avec FREGATA »). « Démarches Simplifiées », « DS » et « DM » ne s’affichent plus. Les anciennes lignes du journal gardent leur texte d’origine.
- **Messages.** Le message de la barre s’efface seul après quelques secondes (plus longtemps s’il est long). Le bandeau rouge d’erreur se ferme avec « ✕ ». Les deux sont annoncés par les lecteurs d’écran.
- **« ← Retour » ramène à l’endroit quitté** : la fiche d’un élève, la liste d’une classe, une fiche santé, un cahier, un plan, un tableau.
- **Consultation seule.** Le bandeau reste affiché quand la page se redessine. Les filtres du publipostage et les tuiles des plans restent utilisables. Plusieurs boutons qui restaient actifs à tort sont maintenant grisés ou masqués (administration, pensions, fiche d’un élève ajouté, candidatures des maîtres au pair, page FREGATA).
- **PDF et noms étrangers.** Une lettre que la police des PDF ne connaît pas n’est plus effacée : elle est écrite sous sa forme simple (« Łukasz » devient « Lukasz ») et la barre le signale. Une police complète reste à faire (proposition P120).

**Accueil et aide**

- Les alertes qui empêchent de travailler (compte non déclaré, aucun élève lisible, données non protégées, synchronisation en échec, corrections illisibles) sont en haut de l’accueil. Les simples rappels restent en bas.
- La tuile FREGATA rappelle les sorties et arrivées à reporter (« dont 2 sorties ou arrivées à reporter »).
- Le rappel de l’accueil s’appelle « Mise en place ». L’aide ne parle plus du Custom Widget Builder : elle décrit l’installation par l’adresse et la mise à jour par rechargement.

**Élèves**

- L’espace rouvre sur le dernier mode choisi (effectifs, fiches ou liste par classe).
- Liste d’une classe : les choix « Boursier » s’enregistrent en une fois, avec « Enregistrer les boursiers ». Quitter la page avec des choix en attente demande un second clic.
- Liste par classe : une lettre F ou G à côté de chaque nom (lisible en noir et blanc), et la date choisie dans le tableau des effectifs.
- « Marquer non venu » demande une confirmation aussi dans la page FREGATA. Le journal écrit « Élève marqué non venu ».
- Un élève ajouté sans dossier ne reprend plus le numéro d’un élève retiré.

**Statistiques**

- Effectifs d’octobre : la saisie ne redessine plus la page. La touche Tab passe d’une case à l’autre.
- Quand le total d’octobre d’une année manque, la somme des classes le remplace, signalée « somme des classes ».
- Vue d’ensemble : graphiques regroupés par thème, sommaire en tête, mention « Graphique cliquable ». Deux graphiques changent de nom : « Filles et garçons » (avant : « Civilité ») et « Lien du responsable n°1 ».

**Tableaux de travail**

- Bouton « Dupliquer ». Flèches ↑ et ↓ pour déplacer une colonne. Le curseur arrive dans la colonne ajoutée.
- Un nombre refusé affiche un message (« écris un nombre »).
- PDF, Excel et CSV sortent le même contenu : la classe de l’onglet affiché, sinon toutes les classes ; une case cochée vaut « X ». **Attention** : Excel et CSV sortaient toujours toutes les classes ; ils suivent maintenant l’onglet affiché. L’infobulle de chaque bouton le dit.
- Les saisies des collègues apparaissent d’elles-mêmes (relecture chaque minute et au retour sur la page). Saisir dans un tableau le remonte dans le tri « Récents ».
- Supprimer un tableau : le bouton dit « récupérable dans la corbeille ».

**Secrétariat**

- Journal des modifications : « Archiver la sélection » et « Désarchiver la sélection ». Après « Marquer comme signalé », la fenêtre se ferme même si les destinataires n’ont pas pu être mémorisés (le message le dit). Le fichier CSV du journal s’appelle « Journal_modifications ».
- Conseil de discipline : la mention « Lettre recommandée avec A/R » n’est écrite que pour l’élève et sa famille ; « Dossier suivi par » est rempli. Les lettres prennent les logos et le pied de page de Modèles de documents › Réglages communs, sauf si le conseil a les siens.
- Réglages communs : le nom, la ville et l’adresse suivent la fiche établissement tant qu’ils ne sont pas modifiés ici (« repris de la fiche établissement »).
- Publipostage : « + Nouveau courrier » ouvre un brouillon. Rien n’est créé avant « Enregistrer le texte ».
- Aménagements d’épreuve : calendriers pour la date de la demande et la date de la décision.
- Corbeille : le texte dit vrai. Les éléments sont gardés jusqu’à la purge par l’administration, proposée après 30 jours. Rien ne se vide tout seul.

**Intendance**

- Un montant illisible (« 1 2OO », « abc ») n’est plus enregistré comme 0 € : la case passe en rouge, avec « Écris un montant (la virgule est acceptée) ». Cela vaut pour les pensions, la fenêtre « Détail » et les tarifs.
- Pensions : les tuiles « Élèves » et « Cas particuliers » sont dans une rangée « Élèves affichés ».
- Le CSV et le PDF des pensions donnent les mêmes élèves et les mêmes montants que l’écran. Un lot verrouillé exporté avec un filtre porte « _filtre » dans le nom du fichier.
- Avoirs : un numéro n’est jamais donné deux fois, ni redonné après une suppression. La suite des numéros peut donc avoir des trous.

**Vie scolaire et infirmerie**

- Récapitulatif des autorisations : nouvel onglet « Autres autorisations » (activités des associations, élève véhiculé).
- Étude du soir : « + Ajouter une salle » et « Supprimer la salle ». Le bouton du PDF porte le vrai nombre de salles.
- Un plan créé sans titre s’appelle « Plan sans titre ».
- Infirmerie : la fiche santé propose les repères déjà employés. La note rapide a une case « Suivi particulier » et un bouton « Ajouter la note ». Les textes ne citent plus de numéro de version.
- Notes entre services : l’onglet « Pour moi » affiche toujours le total, et à part « n non lues ».

**Administration et mise en place**

- L’onglet « Premiers pas » de l’administration s’appelle « Liste de mise en place » (dix étapes au lieu de onze). La visite guidée de l’interface s’appelle « Découverte de l’interface ». « Premiers pas » ne désigne plus que l’écran de mise en place.
- L’écran « Premiers pas » reprend à la première étape non faite. « Vérifier de nouveau » annonce le nombre de dossiers reçus.
- Utilisateurs : une adresse modifiée dans le tableau est contrôlée (forme, doublon), comme à l’ajout.
- L’installation ne laisse plus rien dans « ↶ Annuler ».
- « Mon accès » montre aussi la table des élèves ajoutés sans dossier.
- La visite guidée n’attend plus 4 secondes sur chaque élément absent.

### Fin de l’installation de secours

Le widget ne s’installe plus que par son adresse : **https://juliancoline.github.io/IBR/**. Le fichier `dist/widget_eleves_HTML.html`, qu’on collait dans le Custom Widget Builder de Grist, n’est plus produit. Pourquoi : cette installation n’avait pas la barrière « Content-Security-Policy », et il fallait la recoller à chaque mise à jour.

Le fichier `dist/widget_eleves_JS.js`, lui, reste indispensable : c’est le code que la page `index.html` charge. Ne le supprimez pas.

### Ce que vous avez à faire

**Installation par l’adresse (cas normal)** : rien dans Grist. Rechargez et contrôlez le numéro de version.

**Si un document utilise encore l’installation de secours** (deux fichiers collés dans le Custom Widget Builder) : il continue de marcher avec son ancien code, mais ne recevra plus aucune mise à jour. Passez-le à l’adresse :

1. Ouvrez le panneau de droite du widget dans Grist.
2. Choisissez « URL personnalisée » et saisissez https://juliancoline.github.io/IBR/.
3. Laissez l’accès sur « Accès complet au document » et la source sur la table « Demarche_<numéro>_champs ».
4. Rechargez : la barre doit afficher « alpha 0.73.6 ».

Les données ne bougent pas : elles sont dans les tables Grist, pas dans le widget.

**Prévenez les services** :

- **Intendance.** Un nouvel export CSV ou PDF d’un lot déjà transmis peut différer du premier (il suit maintenant l’écran). La règle des numéros d’avoir (jamais redonnés, trous possibles) est à valider avec l’agence comptable.
- **Secrétariat.** Si le conseil de discipline n’a pas ses propres logos ou son propre pied de page, ses lettres prennent ceux des Réglages communs. Comparez une convocation avant de l’envoyer. Un conseil qui a déjà les siens ne change pas.
- **Tous.** Excel et CSV d’un tableau de travail suivent l’onglet de classe affiché. Pour tout exporter, revenez sur l’onglet « Toutes ».

**Pour la personne qui publie** : la publication comprend la suppression de `dist/widget_eleves_HTML.html` et trois nouveaux tests (`banc/t26`, `t27`, `t28`). Aucun fichier de `lib/` ne change.

### À savoir

- **Adresse du site des inscriptions.** Le lien vers un dossier (Administration › Synchronisation) ouvre toujours demarches-simplifiees.fr. La nouvelle adresse du service n’a pas pu être vérifiée. Elle tient en une ligne du code (`ADRESSE_SERVICE`, module 01) : à donner à la personne qui fait évoluer le code.
- **Purge des élèves partis.** Le garde-fou de l’alpha 0.73.2 ne change pas : purge refusée sans dossier reçu, sauvegarde avant purge, et nombre de lignes à taper au-delà de 10 lignes ou 30 % d’une table. La proposition P3 demandait de ne plus proposer la purge au-delà d’un seuil : le seuil reste à choisir.
- **Corbeille.** Aucune purge automatique n’a été ajoutée : c’est toujours l’administrateur qui purge.
- **Numéro d’un élève sans dossier.** Le calcul lit le journal des modifications. Un profil créé sur mesure, qui modifie « Élèves » et « FREGATA » sans lire le journal, peut encore redonner le numéro d’un élève retiré. Les profils livrés ne sont pas concernés.
- **Garde de sortie.** Le second clic avant de quitter ne protège que les choix « Boursier » de la liste d’une classe.
- **Filtres mémorisés.** Un filtre « Type d’écart » mémorisé sous un ancien libellé (page FREGATA) est remis à zéro.
- **Modèle « Statistiques ».** La liste des graphiques suit l’ordre de l’écran. Un modèle déjà enregistré garde ses choix : les anciens titres sont reconnus.
- **Essais déjà faits** : `npm run verifier`, `npm test` (28 tests, aucun échec) et l’essai dans un vrai navigateur (27 vérifications, aucun blocage de la barrière). L’affichage des alertes de l’accueil sur un téléphone n’a pas pu être contrôlé à l’œil.

### Contrôles à faire après la publication

| Où | À faire | Résultat attendu |
|---|---|---|
| Barre du haut | Recharger le document (Ctrl + F5) | « alpha 0.73.6 ». |
| Console du navigateur (F12, onglet Console) | Parcourir l’accueil et une fiche élève | Aucune ligne rouge qui parle de « Content Security Policy » ni de « integrity ». |
| Accueil, sur un téléphone ou une fenêtre étroite | Regarder le haut de la page avec un compte qui a une alerte (par exemple « Voir en tant que » un compte non déclaré) | L’alerte est visible sans descendre, et ne recouvre pas le titre. |
| Accueil, FREGATA, aide | Lire les libellés | « Démarche Numérique » ou « DN » partout ; plus de « Démarches Simplifiées », « DS » ni « DM ». |
| Élèves › liste d’une classe | Changer deux choix « Boursier », cliquer sur « Accueil », puis revenir et « Enregistrer les boursiers » | Le premier clic sur « Accueil » affiche un avertissement et ne quitte pas. Après l’enregistrement, les deux choix sont gardés. |
| Statistiques › Effectifs d’octobre | Saisir un nombre, touche Tab, saisir le suivant | Le curseur passe à la case suivante ; les totaux et le graphique suivent. |
| Tableaux de travail › un tableau | Choisir l’onglet d’une classe, puis « PDF », « Excel », « CSV » | Les trois fichiers contiennent la même classe et les mêmes lignes. |
| Tableaux de travail › un tableau | « Dupliquer » | L’éditeur s’ouvre avec le nom suivi de « (copie) », sans les valeurs saisies. |
| Pensions | Dans une bourse annuelle, taper « abc » | Case rouge, message « Écris un montant… », rien n’est enregistré. Puis « 1 200,50 » est accepté. |
| Pensions › un lot verrouillé | Comparer l’écran, le CSV et le PDF, avec et sans filtre de classe | Mêmes élèves, mêmes montants. Avec un filtre, le nom du fichier porte « _filtre ». |
| Pensions › Avoirs | Créer un avoir | Le numéro suit le dernier numéro déjà donné. |
| Conseil de discipline › un conseil | Aperçu de la convocation de la famille et de celle d’un membre | « Lettre recommandée avec A/R » seulement pour la famille ; « Dossier suivi par » rempli ; logos et pied attendus. |
| Vie scolaire › Cahiers › Étude du soir | « + Ajouter une salle », y placer une classe, puis « Supprimer la salle » | La salle est créée ; la suppression demande un second clic et renvoie la classe dans une autre salle. |
| Avec « Voir en tant que » un profil en lecture sur l’intendance | Ouvrir Pensions et la fenêtre « Détail » d’un élève | Ni « Revenir au calcul automatique », ni « Unifier les données ». Bandeau « Consultation seule » présent. |
| Administration | Regarder les onglets, puis « Mon accès » | Onglet « Liste de mise en place » ; « Mon accès » liste la table des élèves ajoutés sans dossier. |

Si la barre affiche encore « alpha 0.73.5 » après Ctrl + F5, attendez quelques minutes : GitHub Pages met un peu de temps à servir la nouvelle page.

---


## Publication alpha 0.73.5 (lot 5 : bibliothèques, exports et courriels)

Cette publication ferme les dernières portes de sortie des données. Le widget ne contacte plus que son propre site et Grist. Les fichiers CSV ne peuvent plus lancer de formule dans un tableur. Les liens de courriel et les logos sont contrôlés.

**Aucune règle Grist à changer, rien à installer** : pas de « Compléter l’installation ». Rechargez le document (Ctrl + F5 si besoin) et vérifiez que la barre affiche « alpha 0.73.5 ».

*Depuis l’alpha 0.73.6, l’installation de secours citée dans cette section n’existe plus : le fichier `dist/widget_eleves_HTML.html` n’est plus produit (voir la section 0.73.6 ci-dessus). Les passages qui en parlent sont gardés pour mémoire.*

### Ce qui change pour les utilisateurs

- **Plus de Cloudflare ni de jsDelivr.** Les outils du widget (fabrication des PDF, aperçu des PDF, fichiers Excel) et ses polices de caractères ne viennent plus de Cloudflare (cdnjs) ni de jsDelivr. Ils sont publiés avec le widget, sur son propre site (juliancoline.github.io). Avant d’utiliser un outil, le navigateur vérifie son empreinte : un fichier modifié, même d’une seule lettre, est refusé. Le seul autre site contacté est docs.getgrist.com, pour la bibliothèque de liaison avec Grist. Aucune donnée d’élève n’est envoyée à ces deux sites. L’onglet Administration › « Données et RGPD » le dit, au paragraphe « Sites contactés par le widget ».
- **Une barrière dans le navigateur.** Installé par son adresse, le widget demande au navigateur de refuser tout script venu d’ailleurs et tout envoi de données vers un autre site (règle « Content-Security-Policy »). Même si une faille laissait passer du code malveillant, il ne pourrait pas faire sortir les données. L’installation de secours n’a pas cette barrière (voir plus bas).
- **Outils mis à jour.** PDF : jsPDF 4.2.1 et autoTable 5.0.9. Aperçu : pdf.js 6.5.438. Les PDF ont la même présentation qu’avant. Excel reste en 0.18.5 (voir « À savoir »).
- **Apostrophe dans les CSV.** Dans un fichier CSV, un texte qui commence par =, +, - ou @ reçoit une apostrophe devant : « '=1+1 », « '+33 6 12 34 56 78 ». Pourquoi : un tableur (Excel, LibreOffice) exécute comme une formule toute cellule qui commence par ces signes. Une famille pouvait donc glisser une formule dans un champ du dossier, et elle se serait exécutée à l’ouverture du CSV. Les montants négatifs (« -12,50 ») et un tiret seul ne changent pas. Si vous recopiez une valeur ailleurs (par exemple dans FREGATA), retirez l’apostrophe. L’export Excel n’est pas concerné : il écrit déjà tout en texte.
- **Liens de courriel contrôlés.** Une adresse de famille mal formée (par exemple « a@b.fr?bcc=… », qui ajouterait un destinataire caché) n’est plus cliquable sur la fiche : elle s’affiche en texte. Au publipostage, elle est marquée « adresse non valable » et n’entre dans aucun courriel. Dans « Signaler le changement », les adresses refusées sont listées. La forme « Nom <adresse> » copiée d’une messagerie reste acceptée.
- **Adresse du Bnum contrôlée.** Elle doit commencer par https://. Une autre adresse (http://, javascript:…) est ignorée : le widget reprend l’adresse d’origine et l’écrit. Le site qui va vraiment s’ouvrir s’affiche à côté du bouton (« → mel.din.developpement-durable.gouv.fr »).
- **Destinataires propres à chacun.** Dans « Signaler le changement », la case s’appelle « Mémoriser ces destinataires (pour toi seulement) et l’adresse du Bnum (pour tous) ». Rien n’est mémorisé si elle n’est pas cochée. Les destinataires mémorisés sont rangés sous le compte de chaque personne. Les anciens destinataires communs restent proposés à chacun tant qu’il n’a pas mémorisé les siens : rien ne disparaît à la mise à jour.
- **Le texte des courriels reste dans le lien.** L’objet et le message passent toujours dans l’adresse qui ouvre le webmail : c’est le seul moyen de préremplir un message. La liaison est chiffrée (https) et va vers le serveur de messagerie qui garde déjà les messages.
- **Logos.** Un logo doit être une vraie image PNG, JPEG, GIF ou WebP de moins de 400 Ko, dans « Paramètres des courriers » (conseil de discipline) comme dans « Réglages communs (charte) » (la limite est nouvelle pour ce second onglet). Une adresse web écrite à la place d’une image est ignorée, sans aucune requête. Un logo déjà enregistré mais refusé (adresse web, image SVG, image très lourde) n’apparaît plus dans les PDF ; un message rouge le signale sous le logo : ré-importez-le.

### Ce que vous avez à faire

**Installation par l’adresse (cas normal)** : rien dans Grist. La publication sur `main` doit comprendre le nouveau dossier `lib/` (environ 3,3 Mo) : sans lui, ni PDF, ni aperçu, ni Excel.

**Installation de secours (Custom Widget Builder)** :

- Publiez d’abord sur `main`, puis recollez `dist/widget_eleves_HTML.html` et `dist/widget_eleves_JS.js` dans les deux onglets, « Preview » et enregistrer. Dans l’ordre inverse, les PDF échouent tant que `lib/` n’est pas en ligne.
- Le widget ainsi installé va chercher ses outils et ses polices sur juliancoline.github.io/IBR/lib/. Ce site doit donc rester joignable depuis les postes.
- Il n’a pas la barrière « Content-Security-Policy » : c’est Grist qui fabrique sa page. Préférez l’installation par l’adresse.
- Si vous ne recollez pas, l’ancien code continue de marcher, mais avec les anciens outils chargés chez cdnjs.

**Une décision à prendre : la police Marianne.** Ses conditions d’utilisation (`lib/polices/CGU-DSFR.md`) la réservent aux services de l’État et à leurs opérateurs. En la publiant avec le widget, on la redistribue. Vérifiez que l’établissement y a droit. Sinon, il faut retirer ses cinq fichiers : le widget prend alors les polices du poste. Les titres, en Albert Sans (licence libre), ne changent pas. *(Décidé le 6 décembre 2026 : la police Marianne est gardée.)*

**Pour la personne qui fait évoluer le code** : lancez une fois `npm install` sur votre poste (les versions des outils ont changé dans `package.json`). Ne modifiez jamais à la main un fichier de `lib/` : suivez `lib/LISEZ-MOI.txt`, puis relancez `node construire.js`.

### À savoir

- **Excel reste en version 0.18.5.** La version corrigée (0.20.3) n’est publiée que sur le site de SheetJS, qui n’était pas joignable pendant le travail. Les deux failles connues de la 0.18.5 ne touchent que la **lecture** d’un fichier Excel. Le widget ne lit jamais de fichier Excel : il en écrit seulement (les imports sont en CSV ou JSON). Un test le vérifie.
- **pdf.js 6** demande un navigateur assez récent. Sur un poste trop ancien, seul l’aperçu des PDF échoue ; le téléchargement des PDF marche.
- **Essais déjà faits** : dans un vrai navigateur (Chromium) sur un jeu de données fictif, pour `index.html`, `dist/index.html` et le mode secours : accueil, fiche, PDF, CSV, Excel, aperçus, aucune requête vers un autre site, aucun blocage à tort ; un outil modifié d’un octet est refusé. La vraie bibliothèque de Grist n’a pas pu être téléchargée pendant l’essai : elle a été remplacée par une imitation. D’où le premier contrôle ci-dessous.

### Contrôles à faire après la publication

| Où | À faire | Résultat attendu |
|---|---|---|
| Barre du haut | Recharger le document (Ctrl + F5) | « alpha 0.73.5 ». |
| Console du navigateur (F12, onglet Console), widget ouvert | Parcourir l’accueil et une fiche élève | Aucune ligne rouge qui parle de « Content Security Policy » ni de « integrity ». **C’est le contrôle le plus important** : il vérifie la barrière avec la vraie bibliothèque de Grist. |
| Élèves › une liste | « PDF », puis « CSV » | Le PDF se télécharge ; le CSV s’ouvre dans le tableur, avec une apostrophe devant les téléphones « +33… ». |
| Tableaux de travail | « Excel » | Le fichier s’ouvre, un onglet par classe. |
| Secrétariat › Modèles de documents | Ouvrir l’aperçu de deux modèles | Les deux aperçus s’affichent. |
| Conseil de discipline › Paramètres des courriers, et Modèles de documents › Réglages communs | Regarder les logos | Les logos s’affichent, sans message rouge. Sinon, ré-importer le logo en PNG ou JPEG. |
| Modifications › « Signaler » | Ouvrir la fenêtre | À côté de « Ouvrir dans Mél (Bnum) », l’hôte affiché est celui de votre webmail. Si « adresse saisie refusée » apparaît, corrigez l’adresse du Bnum (https://…), cochez « Mémoriser » et marquez comme signalé. |
| Fiche d’un élève, onglet Familles | Cliquer sur un courriel | La messagerie s’ouvre avec la bonne adresse. |
| Administration › Données et RGPD | Lire « Sites contactés par le widget » | Deux sites seulement : juliancoline.github.io et docs.getgrist.com. |
| Installation de secours (s’il y en a une) | Après l’avoir recollée : un PDF, un aperçu, un Excel | Tout fonctionne. Sinon, vérifier que `lib/` est bien publié sur `main`. |

Si un PDF, un aperçu ou un Excel échoue partout, la cause probable est un fichier de `lib/` absent de la publication ou modifié après la construction : relancez `node construire.js` et `npm run verifier`, puis republiez.

---


## Publication alpha 0.73.4 (situation familiale ouverte à la vie scolaire)

Décision de l’établissement (3 décembre 2026, docs/DECISIONS.md) : le profil **Vie scolaire** lit aussi le droit « Situation familiale et pièces » : situation familiale, jugements, suivi par l’aide sociale à l’enfance, autorité parentale, profession des responsables, résidence, émancipation, pièces d’identité, livret de famille, et les statistiques d’origine sociale. Il ne lit toujours ni les besoins particuliers (PAI, PAP, PPS) ni les données médicales.

**Aucune règle Grist à changer** : la règle de colonnes de la situation familiale lit le droit du profil dans « Droits_profils ».

**Ce que vous avez à faire :**

- Si vous installez la 0.73.3 et la 0.73.4 en même temps : suivez la section 0.73.3 ci-dessous. « Compléter l’installation » donne directement « Lecture » à la vie scolaire.
- Si vous aviez déjà fait « Compléter l’installation » en 0.73.3 : Administration › Profils et droits, ligne « Situation familiale et pièces », colonne « Vie scolaire » : passez de « Aucun » à « Lecture ».

**Ce qui change aussi :** une pièce annexe de la situation familiale ou d’identité (jugement, livret de famille, pièce d’identité) peut être rangée au secrétariat **ou à la vie scolaire** (« Qui peut la voir ? »). Elle reste refusée à l’infirmerie et à l’intendance.

**Contrôle avec « Voir en tant que » la vie scolaire :** fiche d’un élève, onglet « Familles » : la situation familiale, la profession et « Réside principalement chez » s’affichent ; onglet « Besoins particuliers » : toujours « non communiqués avec ton profil ».

---


## Publication alpha 0.73.3 (lot 4 : besoins particuliers et situation familiale)

Cette publication applique les deux décisions de l’établissement du 3 décembre 2026 (docs/DECISIONS.md) :

- **PAI, PAP, PPS, leurs dates et l’aménagement d’épreuve** (« besoins particuliers ») : visibles par Administrateur, Direction, Secrétariat, CPE et Infirmier ; fermés à Enseignant, Vie scolaire et Intendance.
- **Situation familiale, jugements, suivi par l’aide sociale à l’enfance, réside chez, autorité parentale, pièces d’identité** : visibles par Administrateur, Direction, Secrétariat et CPE ; fermés aux autres profils, infirmerie comprise.

Elle demande de compléter l’installation, puis de saisir trois changements de règles dans Grist. Comptez une demi-heure, tests compris, depuis le **compte propriétaire**. **L’ordre compte** : une règle qui lit un droit pas encore installé ferme ses colonnes à tous les profils, autorisés compris.

### Ce qui change à l’écran

- **Sans le droit « Besoins particuliers »** (Enseignant, Vie scolaire, Intendance par défaut) : ni pastille BEP dans les listes, ni étiquettes PAP, PAI, PPS ou « Aménagement d’épreuve » sur la fiche ; l’onglet « Besoins particuliers » indique seulement « non communiqués avec ton profil ». Ni tuile, ni liste, ni graphique des besoins particuliers dans les statistiques ; ni colonnes PAP, PAI, PPS dans les tableaux de travail ; ni chiffre des aménagements à l’inscription aux examens ; ni onglet « Aménagement d’épreuve ». Le widget n’affiche jamais « Non » à la place d’une réponse qu’il ne reçoit pas : rien, ou « non communiqué ».
- **Sans le droit « Situation familiale et pièces »** (Infirmier, Intendance, Enseignant par défaut ; Vie scolaire jusqu’à la 0.73.4) : ni situation familiale, autorité parentale, profession ou « Réside principalement chez » dans l’onglet Familles, ni étiquette « Émancipé ».
- **Statistiques** : l’origine sociale et les professions des responsables ne s’affichent qu’avec le droit « Situation familiale et pièces », pour tout l’établissement (jamais pour une classe) et à partir de 10 élèves ; une profession citée moins de 5 fois est comptée dans « Autres professions ».
- **Journal des modifications** : il ne recopie plus le montant de la bourse, la remise maladie, les notes de pension ni les commentaires de l’intendance. Il note « modifié (détail dans Pensions) ».
- **Pièces annexes du dossier scolaire** : le nom du document limite « Qui peut la voir ? ». Jugement, livret de famille, pièce d’identité : secrétariat seul. PAP, PAI, PPS, aménagement, notification MDPH : secrétariat ou infirmerie. Une annexe déjà rangée ailleurs porte la mention « à restreindre ».
- **Administration › Formulaire** : une réponse protégée ne s’affiche plus à un profil qui n’a pas le droit correspondant (« non communiqué ») ; celles qui s’affichent sont notées dans le journal des consultations. La rubrique « Colonnes protégées » compte quatre groupes au lieu de deux.
- **Journal des consultations** : il note aussi l’ouverture des besoins particuliers et de la situation familiale d’un élève (fiche, PDF de la fiche, écran Formulaire). Deux filtres s’ajoutent : « besoins particuliers » et « familiales ».
- **Listes des dossiers et des instructeurs** (tables « Demarche_<n>_dossiers » et « _instructeurs ») : réservées à l’administration. La table des déposants reste lisible avec les élèves (le widget peut en avoir besoin au démarrage).
- **Profils et droits** : le profil Administrateur garde les données médicales, mais c’est désormais signalé dans « Réglages incohérents ».
- **Divers** : une lettre de motivation de maître au pair déposée en pièce jointe s’affiche « Pièce déposée » ; la visite guidée « Élèves » garde l’élève déjà ouvert.

### Les deux nouveaux domaines dans Profils et droits

Après « Compléter l’installation », Administration › Profils et droits montre deux lignes de plus. Valeurs de départ :

| Domaine | Administrateur | Infirmier | CPE | Direction | Intendance | Vie scolaire | Secrétariat | Enseignant |
|---|---|---|---|---|---|---|---|---|
| Besoins particuliers | Lecture | Lecture | Lecture | Lecture | Aucun | Aucun | Lecture | Aucun |
| Situation familiale et pièces | Lecture | Aucun | Lecture | Lecture | Aucun | Lecture (depuis la 0.73.4) | Lecture | Aucun |

Ces deux domaines protègent des colonnes en lecture : « Modification » n’y ajoute rien. Un profil que vous avez créé vous-même reçoit « Aucun » : ouvrez-les-lui si besoin. L’encadré « Réglages incohérents » signale tout profil qui les ouvre en dehors des décisions de l’établissement.

### Dans Grist, dans cet ordre

1. **Rechargez** le document (Ctrl + F5 si besoin) et vérifiez que la barre affiche « alpha 0.73.3 ».
2. **Administration › Installation › « Compléter l’installation »**. Cela crée les colonnes `Besoins_particuliers` et `Donnees_familiales` dans « Droits_profils » (avec les valeurs de départ ci-dessus) et dans « Utilisateurs » (formules). Tant que ce n’est pas fait, un cadre rouge « Installation à compléter » s’affiche, et les deux nouveaux blocs de Règles Grist sont marqués « à saisir plus tard ».
3. **Permissions avancées**, trois changements (repères habituels : partie 4 de cette note ; utilisez le bouton « Copier » de l’onglet Règles Grist).

**a. Tables `Demarche_<n>_dossiers` et `Demarche_<n>_instructeurs`** (règle de table, une par table). Jusqu’ici, elles avaient les mêmes lignes que `Demarche_<n>_champs`. Dans chacune des deux :

- Ligne 1 : remplacez la condition
  `user.Acces.Eleves not in ["Lecture", "Modification"]`
  par
  `user.Acces.Administration not in ["Lecture", "Modification"]`
  → **R** en rouge (inchangé).
- Ligne 2 : inchangée, `user.Access != OWNER` → **C U D** en rouge.

`Demarche_<n>_champs`, `Demarche_<n>_demandeurs` et `Sync_metadata` ne changent pas.

**b. Nouvelle règle de colonnes sur `Demarche_<n>_champs` : besoins particuliers.** « Ajouter une règle de colonnes », colonnes :

- `votre_enfant_possede_t_il_un_plan_d_accompagnement_personnalise_pap`
- `le_pap_de_votre_enfant_a_debute_le`
- `votre_enfant_possede_t_il_un_plan_d_accompagnement_individualise_pai`
- `votre_enfant_possede_t_il_un_projet_personnalise_de_scolarisation_pps`
- `le_pps_a_debute_le`
- `votre_enfant_a_t_il_deja_beneficie_d_un_amenagement_d_epreuve`

Une seule ligne : `user.Acces.Besoins_particuliers not in ["Lecture", "Modification"]` → **R** en rouge.

**c. Nouvelle règle de colonnes sur `Demarche_<n>_champs` : situation familiale.** Colonnes :

- `quelle_est_la_situation_familiale_du_responsable_ou_referent_n_1`
- `quelle_est_la_situation_familiale_du_responsable_ou_referent_n_2`
- `quelle_est_la_situation_familiale_du_responsable_ou_referent_n_3`

Une seule ligne : `user.Acces.Donnees_familiales not in ["Lecture", "Modification"]` → **R** en rouge.

Ces listes sont celles du formulaire pilote. **La liste qui fait foi est celle de l’onglet Règles Grist**, calculée d’après le formulaire relié : si votre formulaire contient d’autres questions reconnues (profession, autorité parentale, résidence, émancipation, jugement, livret de famille, pièce d’identité, aide sociale à l’enfance, document du PAP…), elles y apparaissent et sont à ajouter. Grist n’accepte une colonne que dans une seule règle de colonnes : si une colonne figure déjà dans la règle des données médicales ou bancaires, laissez-la où l’onglet l’indique.

4. **Administration › Formulaire › « Colonnes protégées »** : vérifiez les deux nouveaux groupes, puis cliquez sur « Enregistrer la correspondance ». La liste calculée des deux nouveaux groupes est alors gardée pour les comptes qui ne voient pas toutes les colonnes. Si le bouton reste grisé (rien n’a changé), ce n’est pas bloquant pour le compte propriétaire, qui voit toute la table : notez-le dans votre retour.
5. **Enregistrez** dans Permissions avancées, puis ouvrez **Administration › Règles Grist** : le cadre « Vérification automatique des règles installées » doit être vert, et le bandeau rouge de l’accueil absent.

### Contrôles avec « Voir en tant que »

| En tant que | À faire | Résultat attendu |
|---|---|---|
| un enseignant | Ouvrir la fiche d’un élève qui a un PAP, onglet « Besoins particuliers » | « PAP, PAI, PPS et aménagements d’épreuve : non communiqués avec ton profil ». Aucune étiquette PAP, PAI ou PPS dans l’en-tête, aucune pastille BEP dans les listes. |
| un enseignant | Ouvrir la table `Demarche_<n>_champs` (Données source) | Les colonnes PAP, PAI, PPS, leurs dates, l’aménagement d’épreuve et la situation familiale n’apparaissent pas. |
| un enseignant | Statistiques › Vue d’ensemble ; créer un tableau de travail | Ni tuile « avec PAP, PAI ou PPS », ni graphique des besoins particuliers, ni origine sociale. Le groupe « Besoins particuliers » n’est pas proposé dans le tableau. |
| l’intendance (et la vie scolaire jusqu’à la 0.73.4) | Même fiche, onglets « Besoins particuliers » et « Familles » | Besoins non communiqués ; pas de situation familiale ni d’« Émancipé ». Depuis la 0.73.4, la vie scolaire voit la situation familiale. |
| l’infirmerie | Fiche santé d’un élève qui a un PAI ; fiche élève, onglet « Familles » | PAI, PPS, PAP affichés. Pas de situation familiale des responsables. |
| le CPE | Même fiche, onglets « Besoins particuliers » et « Familles » | Besoins et situation familiale affichés. |
| le secrétariat | Secrétariat › Aménagement d’épreuve ; ajouter une pièce annexe nommée « Jugement de garde » | L’onglet s’ouvre, avec la liste « à examiner ». Pour le jugement, « Qui peut la voir ? » ne propose que le secrétariat (et la vie scolaire depuis la 0.73.4). |
| la direction | Fiche d’un élève, onglets « Besoins particuliers » et « Familles » | Besoins et situation familiale affichés. |
| le secrétariat | Ouvrir la table `Demarche_<n>_dossiers` | Il ne la voit pas. |
| l’administrateur | Administration › Synchronisation | Le détail des dossiers s’affiche. |

Revenez enfin à votre propre compte. Si un profil autorisé ne voit pas les besoins particuliers ou la situation familiale (« non communiqué » partout), c’est en général que la règle a été saisie avant « Compléter l’installation » : vérifiez que les colonnes `Besoins_particuliers` et `Donnees_familiales` existent dans « Utilisateurs ».

---

## Publication alpha 0.73.2 (lot 3 : rien ne s'efface plus en silence)

Aucune règle Grist à ressaisir pour cette publication : rechargez le document et vérifiez que la barre affiche « alpha 0.73.2 ».

Ce qui change à l'écran :

- **Administration › Données et RGPD, purge des élèves partis** : la liste des élèves concernés s'affiche avant de confirmer. La purge est refusée, avec la raison, si la liste des dossiers n'est pas lue en entier ou si plus de 30 % d'une table partirait. Les élèves ajoutés sans dossier et les réglages du dossier scolaire ne sont jamais purgés. Une sauvegarde est téléchargée juste avant ; si elle échoue, rien n'est supprimé. Le texte dit maintenant que Grist garde une trace dans l'historique et les anciennes versions du document.
- **Import FREGATA** : les sorties et arrivées ne sont plus appliquées d'office. Une liste nominative s'affiche et il faut cliquer deux fois sur « Appliquer » ; un nombre de sorties anormal (plus de 15 % des inscrits) est signalé en rouge, et ne s'applique que par « Appliquer quand même », toujours en deux clics. Un fichier beaucoup plus court que le précédent demande une confirmation.
- **« Supprimer (élève non venu) »** s'appelle maintenant « Marquer non venu » (fiche et page FREGATA) et demande une confirmation.
- **Pensions** : « Unifier les données » montre d'abord ce qui sera repris, télécharge un fichier des anciennes colonnes, et ne peut être lancé que par le propriétaire. « Revenir au calcul automatique » demande une confirmation et ne touche jamais un trimestre verrouillé. Si un collègue a modifié la même pension entre-temps, l'enregistrement est refusé avec une explication, au lieu d'écraser ses saisies.
- **Travail à plusieurs** (fiche santé, plans d'internat, conseil de discipline, aménagements d'épreuve, notes lues) : le widget relit Grist avant d'écrire et garde ce que l'autre personne a saisi ; s'il y a conflit, il montre l'autre version et demande un second clic.
- **Suppressions en un clic** : retirer un membre du conseil de discipline, une colonne de tableau de travail (avec le nombre de valeurs perdues) ou quitter une fiche de conseil non enregistrée demande une confirmation. Retirer un délégué ne décale plus les cases des autres.
- **Sauvegarde** : elle comprend maintenant les élèves ajoutés sans dossier.
- **Visite guidée des tableaux** : un tableau en cours de composition n'est plus effacé par la visite.

À essayer en priorité : une purge sur le document de test, un import FREGATA, et « Revenir au calcul automatique » sur une pension.

---

## 1. Ce qui change dans la version alpha 0.73

Pour l’usage de tous les jours, presque rien ne change. Chacun garde les mêmes pages et les mêmes boutons.

Ce que vous remarquerez :

- **Un bandeau rouge sur l’accueil** tant que les règles de Grist ne sont pas en place. Pour le propriétaire, il apparaît dès que la vérification automatique trouve un écart. Pour les autres comptes, il apparaît quand ils peuvent lire une table que leur profil n’ouvre pas. Il disparaît quand tout est en ordre.
- **Une vérification plus stricte** dans Administration › Règles Grist. Elle contrôle maintenant aussi les cases des Règles avancées (structure, copie du document, lecture des règles). Une case mal réglée y est marquée « Bloquant ».
- **Le profil « Vie scolaire » ne lit plus les données médicales** dans une installation neuve. Dans votre document, c’est à vous de faire ce changement (voir la partie 5).
- **Un avertissement sur les profils** : dans Profils et droits, tout profil autre que CPE, Infirmier et Administrateur qui ouvre « Données médicales » est signalé.
- **Une confirmation avant certaines restaurations** : restaurer un utilisateur ou un profil depuis la corbeille affiche d’abord l’adresse et le profil rétablis. Le widget refuse aussi une restauration qu’il n’aurait pas pu produire lui-même.
- **Les notes entre services** affichent l’adresse de l’auteur, précédée de son nom quand il est fiable. Seule l’adresse fait foi.
- **Le bouton « Retirer »** d’un élève sans dossier n’apparaît plus pour un profil sans « Élèves » en modification.
- **L’import FREGATA** : la table « Fregata_import » est désormais créée vide à l’installation. Le premier import doit être fait par le propriétaire (voir la partie 7).
- **Des valeurs mal formées dans les tables** (couleurs, réglages, corrections…) sont désormais ignorées ou remplacées par une valeur par défaut. Elles ne bloquent plus l’affichage.

---

## 2. Avant de mettre à jour

1. **Sauvegardez les données du widget.** Administration › Données et RGPD › « Télécharger une sauvegarde (.json) ». Gardez le fichier.
2. **Téléchargez le document Grist complet.** Menu de partage du document › « Télécharger » › « Télécharger le document ».
3. **Notez la version de Grist.** Elle s’affiche en bas du panneau de gauche, sur la page d’accueil de Grist (« Version … »). Le widget a été préparé pour la version 1.7.23. Si la vôtre est plus ancienne que 1.7.10, signalez-le avant d’aller plus loin.
4. **Prévenez les utilisateurs.** Pendant la ressaisie des règles, certains accès peuvent être refusés quelques minutes.

---

## 3. Mettre à jour le widget

Le widget est installé par une adresse (« URL personnalisée ») : https://juliancoline.github.io/IBR/. Il n'y a rien à copier ni à coller.

1. La nouvelle version est mise en ligne à cette adresse quand elle est publiée sur la branche principale du dépôt. Comptez quelques minutes avant qu'elle soit servie.
2. Rechargez la page du document Grist (touche F5). Si l'ancienne version s'affiche encore, rechargez en vidant le cache (Ctrl + F5).
3. Vérifiez la barre du haut et l'accueil : ils doivent afficher le numéro de la publication, par exemple « alpha 0.73.1 ». C'est la seule façon sûre de savoir quelle version vous testez.
4. Dans le panneau de droite du widget (« Créateur de widgets » / « Custom widget »), l'accès doit rester réglé sur « Accès complet au document » : le widget lit et écrit plusieurs tables.
5. L’installation de secours (deux fichiers collés dans le Custom Widget Builder) est retirée depuis l’alpha 0.73.6 : le widget ne s’installe que par son adresse.
6. Allez dans Administration › Installation et cliquez sur **« Compléter l’installation »**. Cela crée la table « Fregata_import » si elle manque. Les autres tables existantes ne sont pas touchées.

Le bandeau rouge de l’accueil est normal à ce stade : les règles ne sont pas encore à jour.

---

## 4. Ressaisir les règles dans Grist

Tout se passe dans **Permissions avancées** (menu Outils, à gauche), avec le compte propriétaire. Gardez à côté l’onglet **Administration › Règles Grist** du widget : chaque condition y a un bouton **« Copier »**. Utilisez-le plutôt que de taper les conditions. Les conditions sont aussi recopiées ci-dessous, pour vérifier.

Quelques repères :

- R = lire, C = créer, U = modifier, D = supprimer.
- « en rouge » = refusé. Cliquez sur la lettre jusqu’à ce qu’elle soit rouge. Les lettres non citées restent neutres (grises).
- Grist ajoute lui-même une ligne du propriétaire (`user.Access in [OWNER]`) en tête de chaque bloc. **Elle ne compte pas** dans les numéros de lignes ci-dessous. Ne la supprimez pas.
- Pour insérer une ligne à une place précise, cliquez sur le « + » de la ligne qui occupe cette place : la nouvelle ligne se place **au-dessus** d’elle, et l’ancienne descend d’un rang.
- Pour une règle de colonne : bouton « Ajouter une règle de colonne » dans la table, puis choisissez les colonnes une par une.
- Cliquez sur **« Enregistrer »** en haut de la page à la fin, ou après chaque table si vous préférez.

### 4.0 D’abord, les réglages généraux

1. **Règles avancées › « Droits d’édition de la structure »** : la case qui autorise les Éditeurs à modifier la structure doit être **décochée**. Si elle est cochée, un Éditeur peut écrire une formule qui lit toutes les données, santé et IBAN compris. Toutes les autres règles deviennent alors inutiles.
2. **Règles avancées** : les cases « Permettre à tout le monde de copier le document entier… » et « Autoriser tout le monde à voir les permissions avancées » doivent être **décochées** (c’est leur état normal).
3. En haut de la page, la case « Pour chaque ajout de règle pour une table, ajouter automatiquement une règle donnant tous les droits au groupe OWNER » peut rester **cochée**.
4. **Règles par défaut** : n’y ajoutez **aucune** ligne. Gardez seulement les lignes d’origine.
5. **Menu de partage › Gérer les utilisateurs** : « Hériter des droits d’accès » = **Aucun**. Gardez une ou deux personnes nommées comme propriétaires. Pas d’accès public.

### 4.1 Les blocs à changer

**12 tables sont concernées.** Toutes les autres règles restent telles quelles.

#### 1. Connexions (règle de table)

- Ligne 1 : inchangée (R en rouge).
- **Insérez une nouvelle ligne 2** :
  `user.Access != OWNER` → **U** en rouge.
- L’ancienne ligne 2 devient la ligne 3. Sa condition ne change pas :
  `rec.Email != user.Email and user.Acces.Administration != "Modification"`
  Changez ses lettres : remettez **U neutre**, passez **C et D** en rouge.

#### 2. Corrections_DM (règle de table)

Avant, une seule ligne (C U D en rouge). Après, quatre lignes dans cet ordre :

1. **Nouvelle** : `user.Acces.Eleves not in ["Lecture", "Modification"]` → **R** en rouge.
2. L’ancienne ligne, inchangée : `user.Acces.Eleves != "Modification" and user.Acces.Vie_scolaire != "Modification" and user.Acces.Intendance != "Modification"` → **C U D** en rouge.
3. **Nouvelle** : `user.Acces.Eleves != "Modification" and rec.Colonne in ["_statut", "_date_sortie", "_motif_sortie", "_date_arrivee"]` → **C U D** en rouge.
4. **Nouvelle** : `newRec.Colonne in ["id", "dossier_number"] or newRec.Colonne != rec.Colonne` → **C et U** en rouge.

#### 3. Eleves_hors_demarche (règle de table)

Avant, la même ligne que Corrections_DM. Supprimez-la, puis saisissez :

1. `user.Acces.Eleves not in ["Lecture", "Modification"]` → **R** en rouge.
2. `user.Acces.Eleves != "Modification"` → **C U D** en rouge.

#### 4. Journal_modifications (règle de table, puis une règle de colonne)

Règle de table : seule la **ligne 3** (U en rouge) change de condition.

- Avant : `user.Acces.Journal != "Modification" and user.Acces.Administration != "Modification"`
- Après : `user.Access != OWNER`

Les lignes 1, 2 et 4 ne changent pas.

Puis **« Ajouter une règle de colonne »** sur les colonnes **Archive_le, Signale_le et Signale_a**, avec une seule ligne :
`user.Acces.Journal == "Modification" or user.Acces.Administration == "Modification"` → **U en VERT** (autorisé).

C’est la seule lettre verte de toutes les règles. Elle permet d’archiver et de signaler, alors que le reste d’une entrée du journal ne se modifie plus.

#### 5. Fregata_import (règle de table)

À faire après « Compléter l’installation » (partie 3). Si la table avait déjà sa règle, vérifiez seulement qu’elle est identique. Mêmes lignes qu’Anomalies_decisions :

1. `user.Acces.Fregata not in ["Lecture", "Modification"]` → **R** en rouge.
2. `user.Acces.Fregata != "Modification"` → **C U D** en rouge.

#### 6. Intendance_eleves (règle de colonne IBAN, BIC, Banque, Bureau)

Ajoutez à la liste des colonnes : **RIB, Lien_RIB, Mandat et Lien_mandat**. La condition et la lettre ne changent pas (R en rouge).

#### 7. Weekends_BTS (règle de table, puis règle de colonne)

Règle de table : **ajoutez une ligne 3** en bas :
`user.Acces.Intendance != "Modification" and rec.Integre and rec.Integre != "[]"` → **C et D** en rouge.

Règle de colonne de la colonne **Integre** : ajoutez la colonne **Dossier** à la liste. La condition et la lettre ne changent pas (`user.Acces.Intendance != "Modification"`, U en rouge).

#### 8. Dossier_scolaire (règle de table)

- Ligne 1 : inchangée.
- Ligne 2 : les lettres ne changent pas (C U D en rouge). **Remplacez la condition** par la longue condition copiée (bouton « Copier » de la 2e ligne du bloc). Elle commence par
  `user.Acces.Dossier_scolaire != "Modification" and not (rec.Service == "" and user.Acces.Administration == "Modification") …`
- **Nouvelle ligne 3** : la même condition avec `newRec` à la place de `rec` (bouton « Copier » de la 3e ligne) → **U** en rouge.

Texte complet de la ligne 2, pour vérifier :

```
user.Acces.Dossier_scolaire != "Modification" and not (rec.Service == "" and user.Acces.Administration == "Modification") and not (rec.Service == "intendance" and user.Acces.Intendance == "Modification") and not (rec.Service == "infirmerie" and user.Acces.Infirmerie == "Modification") and not (rec.Service == "viesco" and user.Acces.Vie_scolaire == "Modification")
```

#### 9. Parametres_generaux (règle de table)

Avant, une ligne `user.Acces.Statistiques != "Modification" and user.Acces.Journal != "Modification"` (C U D). Supprimez-la, puis saisissez :

1. `rec.Cle in ["effectifs_historiques", "effectifs_octobre_classes"] and user.Acces.Statistiques != "Modification"` → **C U D** en rouge.
2. `rec.Cle == "messagerie" and user.Acces.Journal != "Modification"` → **C U D** en rouge.
3. `rec.Cle not in ["effectifs_historiques", "effectifs_octobre_classes", "messagerie"] and user.Acces.Administration != "Modification"` → **C U D** en rouge.
4. `newRec.Cle != rec.Cle` → **U** en rouge.

#### 10. Corbeille (règle de table)

**Insérez une nouvelle ligne 2** :
`(rec.Email != user.Email or rec.Table in ["Utilisateurs", "Droits_profils"]) and user.Acces.Administration != "Modification"` → **C** en rouge.

Les autres lignes ne changent pas. La ligne R reste la 1re, la ligne U devient la 3e, la ligne D la 4e.

#### 11. Notes_services (règle de table, puis deux règles de colonne)

Règle de table :

- Ligne 1 : condition inchangée. Passez aussi **U et D** en rouge (R U D en rouge).
- Ligne 2 : inchangée.
- Ligne 3 : condition inchangée (`user.Acces.Administration != "Modification" and rec.Email != user.Email`). Passez aussi **C** en rouge (C D en rouge).

Puis deux règles de colonne :

- colonnes **Le, Auteur et Email** : `user.Access != OWNER` → **U** en rouge ;
- colonnes **Service, Texte et Dossier** : `rec.Email != user.Email` → **U** en rouge.

#### 12. Journal_acces (règle de table)

**Insérez une nouvelle ligne 2** :
`rec.Email != user.Email and user.Acces.Administration != "Modification"` → **C** en rouge.

Les autres lignes ne changent pas.

### 4.2 Ce qui ne change pas

Utilisateurs, Droits_profils, tables Demarche_… et Sync_metadata, colonnes protégées de la démarche (santé et banque), Anomalies_decisions, tables Pension_… et règle de table d’Intendance_eleves, Vie_scolaire_eleves, Plans_temporaires, Parametres_vie_scolaire, tables des tableaux de travail, Candidatures, tables Infirmerie_…, tables Discipline_…, Parametres_secretariat, Modeles_documents.

### 4.3 Vérifier

1. Cliquez sur « Enregistrer » dans Permissions avancées.
2. Dans le widget, ouvrez **Administration › Règles Grist**.
3. Le cadre « Vérification automatique des règles installées » doit être **vert** et afficher : « ✓ Toutes les règles installées correspondent aux règles attendues. »
4. S’il reste un écart, le cadre le décrit. Corrigez dans Grist, enregistrez, puis rouvrez l’onglet.
5. Une fois tout au vert, le bandeau rouge de l’accueil disparaît.

---

## 5. Changer le profil « Vie scolaire »

La nouvelle valeur par défaut ne vaut que pour une installation neuve. Dans votre document :

1. Administration › **Profils et droits**.
2. Ligne **« Données médicales »**, colonne **« Vie scolaire »** : passez de « Lecture » à **« Aucun »**.
3. Le changement s’applique tout de suite à tous les utilisateurs de ce profil.

Regardez aussi l’encadré « Réglages incohérents » sous le tableau. Tout autre profil (hors CPE, Infirmier et Administrateur) qui ouvre « Données médicales » y est signalé. Fermez-le si ce n’est pas voulu.

Enfin, une seule fois après la mise à jour :

- Administration › **Formulaire** : cliquez sur **« Enregistrer la correspondance »**. La liste des colonnes protégées (santé, banque) est alors gardée pour tous les comptes. Si le bouton reste grisé, notez-le dans votre retour (voir la partie 7).
- Si votre formulaire n’a vraiment aucune question de santé ou bancaire, cochez « Ce formulaire ne contient aucune question… » dans la partie « Colonnes protégées », puis enregistrez.

---

## 6. Tester avec « Voir en tant que »

Dans Permissions avancées, utilisez **« Voir en tant que »** et choisissez une personne de chaque profil. Ouvrez ensuite le widget, et si besoin les tables (menu « Données source »). Un contrôle par règle changée :

| Règle changée | En tant que | À faire | Résultat attendu |
|---|---|---|---|
| Connexions | un enseignant | Ouvrir le widget, puis la table Connexions | Le widget s’ouvre sans erreur. La table ne montre que ses propres connexions. |
| Corrections_DM | la vie scolaire | Essayer de marquer un élève « démission » ou de changer sa date de sortie | Refusé. |
| Corrections_DM | l’intendance | Saisir le statut boursier ou le mode de paiement d’un élève | Accepté. |
| Corrections_DM | le secrétariat | Changer le statut d’un élève, puis l’annuler | Accepté. |
| Eleves_hors_demarche | un enseignant | Ouvrir la fiche d’un élève intégré sans dossier | Il la voit, sans bouton « Retirer ». |
| Journal_modifications | l’administrateur | Archiver une entrée du journal | Accepté. |
| Journal_modifications | la direction (journal en lecture seulement) | Archiver ou signaler une entrée | Refusé. |
| Fregata_import | un enseignant | Ouvrir la table Fregata_import | Il ne la voit pas. |
| Intendance_eleves | l’intendance, puis la vie scolaire | Ouvrir la table Intendance_eleves | L’intendance voit IBAN, RIB et mandat. La vie scolaire ne voit pas la table. |
| Weekends_BTS | l’intendance | Intégrer les week-ends aux pensions | Accepté. |
| Weekends_BTS | la vie scolaire | Supprimer une ligne de week-end déjà intégrée | Refusé. Cocher des nuits reste possible. |
| Dossier_scolaire | la vie scolaire | Créer une pièce rangée au service « infirmerie », ou faire passer une de ses pièces à l’infirmerie | Refusé. Ses propres pièces restent modifiables. |
| Parametres_generaux | l’administrateur | Changer l’année scolaire | Accepté. |
| Parametres_generaux | la direction | Changer l’année scolaire | Refusé. |
| Corbeille | un enseignant | Effacer définitivement une de ses notes, puis la restaurer depuis la Corbeille | Accepté. Il ne voit pas les suppressions des autres. |
| Notes_services | un enseignant | Envoyer une note | Accepté. |
| Notes_services | un enseignant | Chercher une note adressée à l’infirmerie par quelqu’un d’autre | Il ne la voit pas et ne peut ni la modifier ni l’effacer. |
| Notes_services | un enseignant | Changer le texte d’une note écrite par une autre personne | Refusé. La marquer lue reste possible. |
| Journal_acces | l’intendance | Consulter un IBAN | Accepté (la consultation est notée). Elle ne lit pas le journal des autres. |

Revenez enfin à votre propre compte. Chaque utilisateur peut aussi vérifier ce que son profil lui ouvre avec le lien « Mon accès », en bas de l’accueil du widget.

---

## 7. Points à contrôler sur le document pilote

1. **Corrections d’élèves ignorées.** Le widget ne relit plus que les corrections des colonnes qu’il sait corriger lui-même. Dans la table Corrections_DM, filtrez la colonne « Colonne ». Regardez les lignes qui visent `id`, `dossier_number`, une colonne de santé ou de banque, ou un nom interne inconnu. Elles n’ont plus d’effet. Supprimez-les après vérification, ou signalez-les.
2. **Premier import FREGATA.** Le premier import ajoute des colonnes à la table Fregata_import. Seul le propriétaire peut le faire, puisque les Éditeurs ne modifient plus la structure. Il en va de même si un nouvel export FREGATA contient une colonne nouvelle. Si un import est refusé avec un message sur la structure, refaites-le depuis le compte propriétaire.
3. **Bouton « Enregistrer la correspondance » grisé.** Ce bouton ne s’active que si quelque chose a changé dans le formulaire. Si vous ne pouvez pas faire l’étape de la partie 5, signalez-le : un correctif est prévu.
4. **Week-ends en double.** Si un même élève a plusieurs lignes dans Weekends_BTS, le widget les réunit maintenant à l’affichage. Supprimez les doublons depuis le compte de l’intendance, après vérification.
5. **Dossier scolaire.** Le widget ignore désormais une pièce rangée à un autre service que le service prévu, ainsi qu’une liste de pièces ou une date d’examen dont la colonne Service n’est pas vide. Si une pièce semble avoir disparu, regardez sa colonne Service dans la table Dossier_scolaire.
6. **Auteur des notes.** Une note dont le nom d’auteur ne correspond pas à l’adresse n’affiche plus que l’adresse. Ce n’est pas une erreur.
7. **Adresses des utilisateurs.** Administration › Utilisateurs › « Dernières connexions » : corrigez toute adresse marquée en rouge (majuscules différentes). Sinon la personne ne voit pas sa ligne et le widget ne lui ouvre aucun chapitre.
8. **Profils personnalisés.** Les profils par défaut ne perdent rien. En revanche, un profil que vous auriez créé vous-même peut perdre ceci :
   - avec FREGATA en modification mais sans « Élèves » en modification : il ne peut plus marquer un élève non venu, démissionnaire ou arrivé, ni intégrer un élève sans dossier ;
   - avec Administration mais sans « Dossier scolaire » en modification : il règle la liste des pièces, mais un changement de service d’une rubrique n’est pas reporté sur les pièces déjà déposées ;
   - sans « Élèves » : il ne lit plus les corrections des fiches.
9. **Restauration par un administrateur non propriétaire.** Elle reste possible : l’administration peut recréer des lignes à l’adresse d’une autre personne, pour rétablir une sauvegarde.

Envoyez vos remarques avec la version de Grist relevée et une capture du cadre de vérification.
