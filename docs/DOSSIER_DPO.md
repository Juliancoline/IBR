# Dossier pour le délégué à la protection des données

**Widget « Gestion des élèves » (Interface Beau Regard), EPLEFPA Beauregard.**
Projet du 8 décembre 2026, corrigé après deux relectures (vérification des faits, regard de DPO). À relire et à compléter par le propriétaire du widget avant l'envoi au délégué à la protection des données (DPO).

Ce dossier a été préparé à partir de la documentation et du code du widget, comme décidé le 8 décembre 2026 [S1]. Il décrit des faits vérifiés et pose des questions. Il ne tranche aucune question juridique : les conclusions appartiennent au DPO.

**Comment le lire.**

- Chaque fait porte une référence courte entre crochets, par exemple [S21]. L'annexe A donne, pour chacune, le fichier et la section ou la fonction. Le code est lu dans la version publiée alpha 0.73.12 (commit `62bb5ea`).
- Le widget **propose** des règles d'accès. Elles ne protègent les données que si le propriétaire du document Grist les a réellement saisies [S5].
- Ce que le dépôt ne permet pas de savoir est écrit « **à compléter par l'établissement** » ou « **à vérifier** ». Rien n'y est deviné.
- Ce dossier ne contient aucune donnée réelle d'élève ni d'agent.
- Une étude jointe porte sur le suivi des élèves d'une année à l'autre avec l'INE et l'INA : `docs/ETUDE_INE_INA.md`.

## Sommaire

1. Synthèse pour le DPO : dix faits clés et huit questions bloquantes
2. Le traitement : fiche d'identité, finalités, personnes, acteurs
3. Les données, par catégorie
4. Qui voit quoi, et les décisions déjà prises
5. Durées de conservation (tableau à remplir)
6. Destinataires et flux sortants
7. Mesures de sécurité
8. Droits des personnes, mineurs et majeurs, information
9. Le projet INE / INA
10. Questions de second temps
11. Ce que l'établissement doit compléter avant l'envoi
12. Annexes : sources, correspondance avec les tables, journal des consultations, sécurité du code, écarts relevés

---

## 1. Synthèse pour le DPO

### Dix faits clés

1. **L'outil.** Un widget installé dans un document Grist (`grist.numerique.gouv.fr`). Il lit les dossiers d'inscription de Démarche Numérique, recopiés dans le document par un autre widget, OTP. Les services y saisissent leur suivi des élèves [S7, S6].
2. **Les personnes.** Des élèves en majorité mineurs, leurs responsables légaux, des tiers (médecin traitant, autres élèves nommés dans un conseil de discipline…) et les agents (partie 2.3).
3. **Les données sensibles.** Santé (formulaire, fiches et carnet de l'infirmerie, dispenses d'EPS, aménagements d'épreuve), coordonnées bancaires, situation familiale (justice, aide sociale à l'enfance, profession des responsables), faits disciplinaires de mineurs (partie 3).
4. **La protection réelle vient des règles de Grist**, saisies à la main par le propriétaire du document. Masquer une page ou un bouton n'est que de l'affichage. La saisie réelle des règles dans le document pilote est **à vérifier** (partie 4.1).
5. **Trois accès soumis à votre avis.** L'Administrateur lit les données médicales du formulaire. Le CPE lit **et modifie** les fiches santé et le carnet de l'infirmerie. L'Enseignant voit les bourses et le mode de paiement (partie 4.3).
6. **Les comptes qui voient tout.** Les propriétaires du document Grist, et la clé de Grist confiée à OTP (celle d'un compte propriétaire), lisent toutes les tables. Un profil qui a « Administration » en modification peut s'ouvrir tous les droits (partie 4.4).
7. **Les durées ne sont pas fixées.** Rien n'est purgé automatiquement. Plusieurs données ne sont jamais proposées à la purge : conseils de discipline, élèves sans dossier (santé comprise), notes, réponses complètes des familles (partie 5).
8. **Des copies sortent du document** : exports CSV, Excel et PDF, sauvegarde JSON en clair sur le poste, courriers passés dans le lien du webmail (partie 6).
9. **La traçabilité est partielle.** Le journal des consultations ne note que certains écrans. Il ne voit ni les lectures faites directement dans Grist, ni les exports, ni les sauvegardes (partie 7).
10. **INE et INA.** Ces identifiants sont déjà enregistrés à plusieurs endroits du document, sans protection propre à l'identifiant. Un suivi d'une année à l'autre est à l'étude ; **rien n'est programmé avant votre avis** [S1] (partie 9 et étude jointe).

### Huit questions bloquantes, avant une mise en service plus large

**B1. Base légale.** Pour chaque finalité du tableau 2.2, quelle base légale (article 6 du RGPD) retenez-vous ? Pour les données de santé, quelle exception de l'article 9.2 ? Les autorisations (droit à l'image, captation de la voix) relèvent-elles du consentement ? Si oui, comment un retrait doit-il être pris en compte dans le widget ? *(partie 2.2)*

**B2. Analyse d'impact.** Au vu des critères du tableau 2.6, une analyse d'impact (AIPD) est-elle requise avant la mise en service plus large ? Si oui, qui la conduit, et ce dossier peut-il servir de description du traitement ? L'option INE qui sera retenue demande-t-elle une AIPD distincte, ou celle du traitement principal suffit-elle ? *(partie 2.6)*

**B3. Acteurs.** Pour chaque acteur du tableau 2.5 (instance Grist, OTP, Démarche Numérique, Fichiers, messagerie, hébergeurs du code et de la bibliothèque de Grist, développeur), quelle qualification retenez-vous (responsable, sous-traitant, destinataire), et quelle pièce faut-il avant d'y mettre des données de santé d'élèves mineurs ? *(partie 2.5)*

**B4. Administrateur et données médicales.** Au vu du motif donné par l'établissement (partie 4.3, à compléter), cet accès est-il proportionné ? Sinon, que préférez-vous : fermeture ; accès ouvert ponctuellement, à la demande, puis refermé, avec trace ; autre ? *(partie 4.3)*

**B5. CPE et infirmerie.** Le carnet de bord et les fiches santé tenus par l'infirmier peuvent-ils être lus, voire modifiés, par le CPE, au regard du secret professionnel de l'infirmier ? Faut-il distinguer : colonnes médicales du formulaire (lecture), fiche santé (lecture seule ?), carnet de bord (aucun accès) ? *(partie 4.3)*

**B6. Durées.** Validez-vous les durées que l'établissement proposera dans le tableau 5.3 (une ligne par donnée : durée, point de départ, qui purge et comment) ? *(partie 5.3)*

**B7. Protection immédiate de l'INE.** Faut-il protéger dès maintenant les identifiants déjà présents (export FREGATA, clé des élèves sans dossier lisible par l'Enseignant et jamais purgée, décisions FREGATA, colonne INE du formulaire si elle est reliée) par un droit réservé, et les exclure des exports, tableaux de travail et courriers ? *(partie 9)*

**B8. Développeur et données réelles.** Le développeur peut-il travailler sur un extrait réel du document ? Si oui, à quelles conditions : pseudonymisation, poste, durée, suppression vérifiée, engagement écrit ? Sinon, le jeu de données fictif fourni avec le code suffit-il ? *(partie 7.2)*

Les autres questions sont en partie 10. Celles qui portent sur l'INE et l'INA sont dans l'étude jointe, partie 6.

---

## 2. Le traitement

### 2.1 Fiche d'identité du traitement

| Élément | Valeur |
|---|---|
| Responsable du traitement (fonction, sans nom) | **à compléter par l'établissement** |
| DPO saisi | **à compléter par l'établissement** |
| Propriétaire du document Grist et du widget (fonction) | **à compléter par l'établissement** |
| Développeur du widget : statut (agent de l'établissement ou autre) | **à compléter par l'établissement** |
| Démarche d'inscription du pilote | démarche n°143979 sur Démarche Numérique [S15] |
| État actuel | document pilote [S5] ; données réelles traitées depuis quand, sur quelles classes : **à compléter par l'établissement** |
| Volume | nombre de dossiers, d'élèves, part de mineurs et de majeurs, nombre de comptes par profil : **à compléter par l'établissement** |
| Version | alpha 0.73.12 publiée ; alpha 0.73.13 en préparation |
| Mise en service plus large envisagée | date : **à compléter par l'établissement** |

### 2.2 Finalités

D'après la documentation [S7, S12]. La base légale de chaque finalité est la question B1.

| Finalité | Données (partie 3) | Profils (état livré, partie 4.2) | Base légale envisagée | Texte de référence |
|---|---|---|---|---|
| Liste des élèves, effectifs, statistiques | identité, scolarité | tous | à compléter ; à confirmer par le DPO | à compléter |
| Statistiques d'origine sociale (profession du responsable 1) | situation familiale | profils qui ont « Situation familiale », pour tout l'établissement, à partir de 10 élèves [S46] | idem | idem |
| Correction des données d'inscription, arrivées et sorties | identité, suivi | Secrétariat, Administrateur ; certains champs : Vie scolaire, CPE, Intendance | idem | idem |
| Comparaison avec FREGATA | export FREGATA, INE | Administrateur, Secrétariat, Direction, Intendance | idem | idem |
| Pensions, bourses, avoirs, prélèvements | intendance, banque | Intendance, Administrateur ; Direction sans la banque | idem | idem |
| Vie scolaire et internat (chambres, autorisations, week-ends, maître au pair) | vie scolaire, autorisations | Vie scolaire, CPE, Administrateur ; lecture : Direction, Secrétariat | idem | idem |
| Dossier scolaire, examens, aménagements d'épreuve | pièces, dispenses, aménagements | Secrétariat, Direction, Administrateur ; chaque service pour ses pièces | idem | idem |
| Conseils de discipline et courriers aux familles | discipline, coordonnées | Secrétariat, Direction, Administrateur | idem | idem |
| Infirmerie : fiches santé et carnet de bord | santé | Infirmier, CPE | idem | idem |
| Notes entre services et tableaux de travail | textes libres | tous les comptes (notes) ; profils qui ont « Tableaux » | idem | idem |
| Gestion des comptes et traçabilité | données des agents | Administrateur | idem | idem |

### 2.3 Personnes concernées

- **Élèves et étudiants**, mineurs et majeurs (BTS notamment) : proportions **à compléter par l'établissement**.
- **Responsables légaux** (jusqu'à trois par élève) et **déposant** du dossier [S45, S6] ; responsables légaux 1 et 2 tels que FREGATA les donne (nom, prénom, lien, trois téléphones, courriel, mode de règlement) [S33].
- **Tiers payeur** : c'est un responsable ou l'élève lui-même ; ses nom, lien, adresse, téléphone, courriel et banque sortent dans le CSV des pensions [S40, S39].
- **Titulaire du compte bancaire** (réponse du formulaire, protégée) [S22].
- **Médecin traitant** : nom, téléphone, adresse (réponses protégées « Données médicales ») [S45]. Personnes à prévenir en cas d'urgence : si le formulaire les demande, **à vérifier**.
- **Autres élèves** : délégués de classe choisis pour un conseil de discipline (par leur numéro de dossier) [S41].
- **Membres du conseil de discipline** : civilité, nom, prénom, fonction, courriel, qualité [S6, S41]. **Personnes convoquées** : élève, responsables, délégués, avec leurs adresses corrigées à la main [S41].
- **Tiers cités dans les textes libres** : motifs de discipline, remarques de vie scolaire, notes entre services, carnet de l'infirmerie, valeurs des tableaux de travail.
- **Agents de l'établissement** : adresse, nom et profil ; dernière connexion [S24] ; nom et adresse de l'auteur de chaque saisie [S36] ; lecteurs de chaque note ; visites guidées vues par chacun [S12] ; consultations notées dans le journal [S30].
- **Destinataires des signalements** : adresses rangées dans le journal des modifications, et listes de destinataires que chaque agent garde dans le réglage « messagerie ». Ce réglage est lisible par tout compte du document [S37, S21].
- **Agents instructeurs** de Démarche Numérique (table recopiée par OTP ; colonnes non décrites : **à vérifier**) [S6].

### 2.4 D'où viennent les données

1. Les familles remplissent le formulaire d'inscription sur **Démarche Numérique** [S7].
2. **OTP** recopie les dossiers dans des tables du document Grist (réponses, dossiers, déposants, instructeurs, état de la synchronisation) [S6].
3. Le widget **lit** ces tables sans jamais y écrire [S21].
4. Ce que saisissent les agents est rangé dans **31 tables propres au widget**, dans le même document [S28].
5. Le secrétariat charge l'export « Apprenants » de **FREGATA** dans le widget [S33].
6. Les pièces numérisées restent sur le service **Fichiers** : le widget n'en garde que le lien [S7].

### 2.5 Les acteurs

| Acteur | Ce qu'il reçoit ou stocke | Rôle envisagé (à qualifier par le DPO, B3) | Pièce existante | Localisation |
|---|---|---|---|---|
| Instance Grist `grist.numerique.gouv.fr` (« instance Grist de la DINUM » [S14]) | tout le document : réponses des familles, tables du widget, historique et versions | à qualifier | conditions d'utilisation acceptées, éligibilité d'un EPLEFPA, données de santé admises : **à compléter** | **à vérifier** |
| OTP (adresse `grist-otp-adn-prod.osc-secnum-fr1.scalingo.io`, « à revérifier » [S14]) | accès complet au document ; jeton de Démarche Numérique et clé de Grist d'un agent (partie 4.4) ; ce qui transite ou reste chez OTP : **à vérifier** | à qualifier | exploitant, contrat : **à compléter** | le nom d'hôte évoque un hébergeur et une région : **à vérifier auprès de l'exploitant** |
| Démarche Numérique | dossiers déposés par les familles | à qualifier | convention, durée de conservation : **à compléter** | **à vérifier** |
| Service Fichiers | pièces numérisées | à qualifier | nom exact, droits, durée : **à compléter** | **à vérifier** |
| Messagerie (Mél, webmail proposé d'office [S1]) | courriers aux familles, adresses, signalements | à qualifier | conservation des messages envoyés : **à compléter** | **à vérifier** |
| Hébergeur du site GitHub Pages | adresse IP et heure de chaque ouverture ; sert le code | à qualifier | **à compléter** | **à vérifier** |
| `docs.getgrist.com` | adresse IP et heure de chaque ouverture ; sert la bibliothèque de liaison | à qualifier | **à compléter** | **à vérifier** |
| Développeur du widget | peut extraire des données réelles sur son poste pour les tests (partie 7.2) | à qualifier | statut, engagement de confidentialité : **à compléter** | poste du développeur |
| FREGATA | ne reçoit rien du widget ; le secrétariat y reporte les corrections à la main [S33] | — | — | — |

### 2.6 Critères pour l'analyse d'impact (question B2)

| Critère | Fait constaté | Partie |
|---|---|---|
| Données sensibles | santé, situation familiale, justice, aide sociale à l'enfance, banque, discipline | 3 |
| Personnes vulnérables | élèves en majorité mineurs | 2.3 |
| Croisement de sources | Démarche Numérique, FREGATA, saisies des services | 2.4 |
| Volume | **à compléter par l'établissement** | 2.1 |
| Outil nouveau | version alpha ; code public servi par un tiers ; protection par règles saisies à la main | 4.1, 7 |

Ce tableau ne conclut pas : la décision appartient au DPO.

---

## 3. Les données, par catégorie

Les catégories marquées **[sensible]** sont des données de santé, des données bancaires, ou des éléments de vie privée particulièrement protégés (justice, aide sociale à l'enfance, faits disciplinaires). Leur qualification juridique reste à votre appréciation. La correspondance avec les tables Grist est en annexe B.

### 3.1 Réponses des familles (écrites par OTP)

Une ligne par dossier, une colonne par question du formulaire. Le widget sait lire les informations suivantes [S45, S52, S7]. La liste réelle des questions du formulaire pilote n'est pas dans le dépôt : **à vérifier dans le document**.

| Catégorie | Contenu | Protection propre dans Grist |
|---|---|---|
| Identité de l'élève | nom, prénoms d'état civil, civilité, date et lieu de naissance, nationalité | non (lisible avec « Élèves ») |
| Coordonnées de l'élève | adresse, courriel, téléphone | non |
| Identifiant national élève (INE) | si le formulaire le demande | non [S45] |
| Scolarité | classe, régime, établissement et classe d'origine, diplôme, langue, options, section européenne | non |
| Bourse et paiement | demande de bourse, boursier l'an dernier, mode de paiement, destinataire des factures | non |
| Responsables 1 à 3 | lien, civilité, nom, prénom, adresse, courriel, téléphones personnel et professionnel, pays, candidature aux instances | non, sauf ce qui suit |
| **[sensible]** Situation familiale et pièces | situation familiale, autorité parentale, émancipation, résidence, jugements, livret de famille, pièce d'identité, suivi par l'aide sociale à l'enfance, **profession des responsables** ; les statistiques d'origine sociale s'ouvrent avec ce même droit [S45, S22, S2, S46] | oui : droit « Situation familiale et pièces » |
| **[sensible]** Besoins particuliers | PAP, PAI, PPS, leurs dates, aménagement d'épreuve et documents | oui : droit « Besoins particuliers » |
| **[sensible]** Santé | antécédents, allergies, traitement, carnet de vaccination, document du PPS, médecin traitant (nom, téléphone, adresse), inaptitude à l'EPS, fiche d'urgence | oui : droit « Données médicales » |
| **[sensible]** Banque | RIB ou mandat, titulaire, IBAN, BIC, banque | oui : droit « Données bancaires » |
| Autorisations | onze autorisations, dont photos scolaires, droit à l'image, captation de la voix [S11] | non |
| Divers | règlement intérieur, association sportive, candidature au poste de maître au pair avec lettre de motivation, attestation d'assurance, étiquettes du dossier | non |
| Pièces jointes | ce que la colonne contient (nom du fichier, lien de téléchargement), durée de validité et accès du lien : **à vérifier** [S13, S51] | selon la famille de la question |

**Limites de cette protection.**

- Elle ne vaut que pour les questions que la correspondance du formulaire (Administration › Formulaire) range dans l'une des quatre familles protégées. Une question de santé, de banque ou de situation familiale non reconnue, ou ajoutée plus tard au formulaire, n'est protégée par aucune règle. Le widget ne fait qu'alerter [S22, S32].
- **Toute autre question du formulaire est lisible dans Grist par les huit profils livrés**, Enseignant compris, même si le widget ne l'affiche pas : informations et autorisations ajoutées par l'établissement, questions non reliées [S21]. À relire avec la liste réelle des questions (partie 11).
- Les pièces jointes sans famille protégée (lettre de motivation, attestation d'assurance) sont lisibles par tout profil qui a « Élèves ». Si la colonne contient un lien de téléchargement, ce profil pourrait ouvrir le fichier : **à vérifier**.

**Autres tables recopiées par OTP.** Les déposants (civilité, nom, prénom, courriel) sont lisibles avec « Élèves », donc par les huit profils livrés. La liste de tous les dossiers (ceux non retenus compris) et celle des agents instructeurs ne sont lisibles qu'avec « Administration » ; leurs colonnes ne sont pas décrites dans le dépôt : **à vérifier** [S6, S21].

### 3.2 Données saisies par les services

| Catégorie | Contenu | Sensible |
|---|---|---|
| Suivi de l'élève | corrections (la réponse d'origine est gardée), statut, dates et motif de sortie, « Boursier », mode de paiement ; historique des corrections faites dans le widget ; élèves intégrés depuis FREGATA sans dossier, sous un numéro négatif [S36, S35] | nominatif |
| FREGATA | dernier export « Apprenants » : **toutes ses colonnes, sauf celles dont l'en-tête contient IBAN, BIC, Banque ou Bureau**, dont au moins l'identité, la division, le régime, les téléphones et courriels, les dates et motif de sortie, « RNIE », « INA reçu », les responsables légaux 1 et 2, et le nom du fichier importé. Une colonne bancaire nommée autrement (« RIB », « Titulaire »…) serait importée. Liste réelle des colonnes : **à vérifier sur un export réel, sans le recopier** [S33] ; écarts entre dossier et FREGATA, et décisions [S34] | identifiants nationaux ; coordonnées de tiers |
| Intendance | tiers payeur, échéances, commentaires ; IBAN, BIC, RIB, mandat ; calcul des pensions dont bourse annuelle, « remise maladie accordée sur justificatif », remises de stage ; lots de facturation figés ; avoirs ; tarifs, et listes d'élèves désignés un par un pour une aide déduite de la pension ou un module de facturation [S40, S39, S38] | **[sensible]** banque ; situation financière ; mention indirecte de maladie |
| Vie scolaire | chambre et remarque en texte libre ; nuits de week-end ; plans d'internat ; candidatures maître au pair et aux instances | texte libre |
| **[sensible]** Infirmerie | fiche santé (antécédents, allergies, traitement, repères santé, PAI, PPS, PAP) ; notes libres du carnet, marquées ou non « particulier » [S42] | santé |
| Dossier scolaire et examens | état et lien des pièces, validité, note ; pièces annexes (jugement, notification MDPH, PAP…) ; **[sensible]** dispenses d'EPS et aménagements d'épreuve [S43] | santé indirecte, justice |
| **[sensible]** Discipline | séance, élève, personnes convoquées, délégués de classe (autres élèves), adresses corrigées, décision et sanction ; deux motifs en texte libre, l'un pour la famille, l'autre pour l'élève, qui peuvent nommer des tiers ; membres du conseil [S41] | faits disciplinaires de mineurs |
| Travail commun | tableaux de travail et valeurs saisies en texte libre ; notes entre services, avec auteur et lecteurs ; visites guidées vues par chacun [S12] | texte libre, peut contenir n'importe quoi |
| Traçabilité | consultations notées ; copie des lignes supprimées par le widget | reprend les autres catégories |
| Comptes des agents | adresse, nom et profil de chaque agent ; droits ; dernière visite | données des agents |
| Réglages et modèles | établissement, classes, correspondance du formulaire, listes de destinataires de chaque agent, date et auteur de la dernière sauvegarde ; effectifs passés (des nombres, sans nom ; réidentification possible pour de très petits effectifs : à apprécier) [S46, S37, S31] ; textes des courriers | lisibles par tout compte (partie 4.4) |

**Où se trouvent les données de santé.** Colonnes médicales du formulaire ; fiches santé et carnet de l'infirmerie ; pièces de l'infirmerie, dispenses et aménagements du dossier scolaire ; notes adressées à l'infirmerie ; copies possibles dans la corbeille et les sauvegardes [S12]. Une mention indirecte figure dans le calcul des pensions (« remise maladie ») [S39].

---

## 4. Qui voit quoi, et les décisions déjà prises

### 4.1 Deux niveaux de protection, très différents

- **La protection réelle est faite par Grist.** Le propriétaire du document saisit à la main des règles d'accès. Chaque règle lit les droits de la personne connectée dans la liste des utilisateurs. Une donnée refusée par Grist n'arrive jamais dans le navigateur de l'agent [S4, S5, S21].
- **Le reste n'est que de l'affichage.** Masquer une page, griser un bouton, masquer une tuile, partager un tableau de travail « par profil » : tout cela se contourne en ouvrant les tables directement dans Grist [S5, S47, S3].

**À vérifier dans le document réel.** Le dépôt indique que les règles de l'alpha 0.73.1 ont été saisies et testées sur le document pilote. Il ne dit pas si celles des lots suivants (besoins particuliers, situation familiale, liste des dossiers et des instructeurs) l'ont été aussi. Le widget a un contrôle intégré (Administration › « Règles Grist ») [S32].

### 4.2 Les huit profils livrés

Droits de départ, modifiables par l'administration [S20, S21]. **M** : lecture et modification ; **L** : lecture seule ; **—** : aucun accès.

| Catégorie | Admin. | Infirmier | CPE | Direction | Intendance | Vie scolaire | Secrétariat | Enseignant |
|---|---|---|---|---|---|---|---|---|
| Identité, coordonnées de l'élève et des responsables, INE du formulaire, bourse, « Boursier », mode de paiement, autorisations | M | L | L | L | L | L | M | L |
| Corrections des fiches, dont motif de sortie ¹ | M | L | L ¹ | L | L ¹ | L ¹ | M | L |
| **Données médicales** du formulaire | L | L | L | — | — | — | — | — |
| **Besoins particuliers** | L | L | L | L | — | — | L | — |
| **Situation familiale et pièces** (dont profession des responsables) | L | — | L | L | — | L | L | — |
| **Données bancaires** | M | — | — | — | M | — | — | — |
| **Infirmerie** : fiches santé, carnet, notes adressées à l'infirmerie | — ² | M | M | — | — | — | — | — |
| Dossier scolaire, dont **dispenses d'EPS et aménagements** ³ | M | ses pièces | ses pièces | L | ses pièces | ses pièces | M | liste des pièces |
| Intendance : pensions, remise maladie, avoirs, aides | M | — | — | L | M | — | — | — |
| FREGATA : export complet, écarts | M | — | — | L | L | — | M | — |
| Vie scolaire : chambres, remarques, plans, week-ends | M | — | M | L | week-ends | M | L | — |
| Candidatures (maître au pair, instances) | M | — | M | M | — | M | M | — |
| Conseil de discipline | M | — | — | M | — | — | M | — |
| Journal des modifications | M | — | — | L | L | — | L | — |
| Journal des consultations | tout | ses lignes | ses lignes | ses lignes | ses lignes | ses lignes | ses lignes | ses lignes |
| Comptes : sa propre ligne d'utilisateur et de connexion ; rien dans les droits des profils | tout | sa ligne | sa ligne | sa ligne | sa ligne | sa ligne | sa ligne | sa ligne |
| Tableaux de travail (toutes les valeurs) ⁴ | M | — | M | M | M | M | M | M |
| Élèves sans dossier, dont la clé qui peut contenir la valeur « RNIE » | M | L | L | L | L | L | M | L |
| Notes entre services non adressées à l'infirmerie | tous | tous | tous | tous | tous | tous | tous | tous |
| Réglages et modèles de documents | tous | tous | tous | tous | tous | tous | tous | tous |

¹ Vie scolaire, CPE et Intendance peuvent écrire une correction sur toute colonne corrigible, sauf statut, arrivée et sortie ; le widget ne leur propose que certains champs [S21, S36]. ² L'Administrateur peut s'ouvrir ce droit lui-même (4.4). ³ Le droit « Dossier scolaire » ouvre toutes les lignes ; sans lui, chaque service voit ses pièces. Les dispenses et aménagements sont rangés au service « infirmerie » : Direction et Secrétariat les lisent sans le droit « Données médicales » [S21, S43]. ⁴ Le partage d'un tableau « par profil » n'est que de l'affichage [S47].

### 4.3 Décisions déjà prises par l'établissement

Seules les décisions qui touchent aux données personnelles sont reprises.

| Date | Décision | Source |
|---|---|---|
| 2 décembre 2026 | Le CPE lit les données médicales ; le profil Vie scolaire ne les lit pas. | [S2] |
| 3 décembre 2026 | PAI, PAP, PPS : visibles par Administrateur, Direction, Secrétariat, CPE, Infirmier. | [S2] |
| 3 décembre 2026 | Situation familiale, jugements, aide sociale à l'enfance, pièces d'identité, et aussi profession des responsables et statistiques d'origine sociale : visibles par Administrateur, Direction, Secrétariat, CPE, Vie scolaire. | [S2] |
| 3 décembre 2026 | Le dépôt du code reste public et ne contient aucune donnée d'élève. | [S2] |
| 6 et 8 décembre 2026 | Lien du webmail « court » pour les signalements (ni nom ni détail) ; gardé, les destinataires ayant accès au journal (P127). | [S3, S1] |
| 8 décembre 2026 | Liste des webmails autorisés remplie par le propriétaire ; règle Grist réservant ce réglage au propriétaire (P126). Mise en œuvre : **à vérifier**. | [S1] |
| 8 décembre 2026 | Purge des élèves partis : confirmation renforcée gardée, sans blocage (P3). | [S1] |
| 8 décembre 2026 | L'ancien import FREGATA n'est plus copié dans la corbeille, à partir de l'alpha 0.73.13 (P82). | [S1] |
| 8 décembre 2026 | INE et INA : étude d'abord, puis avis du DPO ; rien n'est programmé avant (P136). | [S1] |
| — | **Accès du CPE aux fiches santé et au carnet de l'infirmerie, en lecture et en modification : réglage livré.** Aucune ligne des décisions ne le prévoit expressément ; celle du 2 décembre parle des « données médicales ». | [S20, S2] |

**Trois accès vous sont soumis expressément.**

1. **Données médicales et profil Administrateur** (question B4). Décision : « L'Administrateur garde la lecture des données médicales ; l'avertissement reste affiché » [S1]. Texte exact de l'avertissement : « « Données médicales » est ouvert (réglage de départ) : l'administrateur lit les antécédents, allergies et traitements de tous les élèves. Mets-le à Aucun si l'administration du widget n'en a pas besoin. » [S23].
   - Motif retenu par l'établissement : **à compléter**.
   - Fonction et nombre des titulaires du profil Administrateur : **à compléter**.
   - Ce profil lit aussi la banque, la discipline, tout le journal des consultations, la corbeille (sauf les lignes de l'infirmerie) et tous les comptes ; ni la fiche santé ni le carnet, sauf à s'ouvrir ce droit (4.4).
   - Noté au journal des consultations : la fiche élève et son PDF. Non noté : la lecture directe dans Grist, les exports, la sauvegarde JSON (7.2).
2. **CPE et infirmerie** (question B5). Le CPE lit et modifie les fiches santé et le carnet de bord tenus par l'infirmier [S20]. Motif retenu : **à compléter**.
3. **Enseignant : bourses et mode de paiement** (question Q3). Décision : « tout profil qui lit les élèves, Enseignant compris, voit "Boursier", la demande de bourse et le mode de paiement saisi » [S1]. Ces informations n'ont pas de famille protégée [S45]. Motif retenu : **à compléter**.

### 4.4 Points d'attention relevés dans le code

- **Le droit « Administration » ouvre tout.** En modification, il permet de changer le profil de n'importe qui, le sien compris, et de s'ouvrir tous les domaines [S21].
- **Le propriétaire du document Grist voit tout**, quel que soit son profil : santé, carnet de l'infirmerie, historique et versions du document. Qui sont les propriétaires du document pilote : **à compléter** [S5, S8].
- **La clé de Grist confiée à OTP est celle d'un compte propriétaire** : seul un tel compte écrit dans les tables de la démarche [S21], et OTP y écrit. Avec elle, on lit tout le document, infirmerie comprise. Elle est créée sur la page « API Grist » du compte [S14] ; vaut-elle pour ce seul document ou pour tous ceux du compte ? **À vérifier.**
- **Les tables d'une nouvelle démarche ne sont pas protégées d'office.** Si la démarche change (par exemple chaque année), ses réponses arrivent dans de nouvelles tables. Tant que le propriétaire n'a pas saisi leurs règles, « leurs réponses, santé et IBAN compris, sont lisibles et modifiables par tous les Éditeurs » (texte affiché par l'écran Année scolaire) [S25]. Cette étape ne figure pas dans la liste « Passer à l'année suivante » de l'écran. De même, avant l'installation des profils, « tout le monde voit tout » [S8].
- **Tables sans règle de lecture.** Notes entre services (sauf celles adressées à l'infirmerie), réglages généraux (dont les listes de destinataires de chaque agent et l'adresse de l'auteur de la dernière sauvegarde) et modèles de documents sont lisibles par tout compte du document [S21, S37, S31]. Une table sans règle propre est lisible et modifiable par tout Éditeur [S5].
- **Corbeille et note de l'infirmerie.** La corbeille cache aux autres profils les lignes marquées « Infirmerie » ou « Données bancaires ». Une note adressée à l'infirmerie, supprimée définitivement par son auteur, y arriverait sans cette marque : l'Administrateur pourrait la lire. Ce résultat se déduit du code [S29, S44] ; **il reste à confirmer par un essai** (partie 11).

---

## 5. Durées de conservation

### 5.1 Ce qui est fixé par le fonctionnement du widget

- **Le widget ne supprime rien de lui-même.** Toute purge demande un clic d'un profil qui a « Administration » en modification, puis une confirmation, renforcée quand le volume est inhabituel ; une sauvegarde « Avant purge » est téléchargée d'abord [S26, S27, S1].
- **Connexions** : seule la dernière visite de chaque agent est gardée [S24].
- **Import FREGATA** : remplacé en entier à chaque import [S33].
- **« Annuler »** : au plus 20 actions, en mémoire du navigateur pendant la session seulement [S29].
- **Une restauration peut annuler une purge** : restaurer une sauvegarde plus ancienne remet les lignes purgées [S31].

### 5.2 Effet du changement d'année

Le numéro de dossier change chaque année. La purge des élèves partis compare avec les dossiers présents dans la table source [S27]. Les données d'un élève réinscrit sous un nouveau numéro **peuvent** donc apparaître « parties » et être proposées à la purge **si l'ancien dossier ne figure plus dans la table source**. Cela dépend du réglage d'OTP au changement d'année : **à compléter par l'établissement**. Voir l'étude jointe.

### 5.3 Tableau des durées, à remplir (question B6)

L'établissement propose une durée pour chaque ligne ; le DPO la valide. Les durées « proposées par le widget » sont présentées à l'écran comme « indicatives : à valider avec le délégué à la protection des données » [S29, S12].

| Donnée | Situation actuelle | Durée proposée | Point de départ | Qui purge, comment | Avis du DPO |
|---|---|---|---|---|---|
| Journal des consultations | purge proposée après 365 jours [S29] | à compléter | à compléter | Administration, clic | |
| Connexions | purge proposée après 183 jours [S29] | à compléter | à compléter | Administration, clic | |
| Corbeille | purge proposée après 30 jours [S29] ; les copies d'anciens imports FREGATA (RNIE compris) déjà déposées par l'alpha 0.73.12 y restent jusqu'à cette purge [S1, S29] | à compléter | à compléter | Administration, clic | |
| Journal des modifications archivé | purge proposée 730 jours après l'archivage [S29] | à compléter | à compléter | Administration, clic | |
| Journal des modifications non archivé | aucune durée, jamais proposé [S27] | à compléter | à compléter | à compléter | |
| Données par élève : santé, carnet, intendance, pensions, vie scolaire, week-ends, candidatures, dossier scolaire, corrections, décisions FREGATA | purge proposée quand le dossier n'est plus dans la table source [S27, S28] | à compléter | sortie ? fin d'année ? | Administration, clic | |
| **Données des élèves sans dossier** (numéro négatif) dans ces mêmes tables, santé comprise | **jamais proposées**, même après le départ de l'élève ; retirer l'élève n'efface que sa ligne et ses corrections [S27, S35] | à compléter | à compléter | à compléter | |
| Élèves sans dossier et décisions FREGATA rangées sous une clé « F:… » (RNIE, à défaut INA, à défaut nom et date de naissance) | jamais proposés [S27, S34] | à compléter | à compléter | à compléter | |
| Conseils de discipline | aucune purge, aucune alerte ; les lettres annoncent l'effacement de la sanction « à l'issue de l'année scolaire suivant celle de la sanction » (article R. 811-83-4 du code rural cité) [S41, S28] | à compléter | à compléter | à compléter | |
| Notes entre services ; valeurs des tableaux de travail | hors purge [S28] | à compléter | à compléter | à compléter | |
| Avoirs, lots de facturation ; élèves désignés pour une aide ou un module dans les tarifs | hors purge [S28, S38] ; obligations comptables : **à compléter** (agent comptable) | à compléter | à compléter | à compléter | |
| Réponses complètes des familles dans Grist, santé et banque comprises | jamais purgées par le widget ; sort des tables des années passées inconnu [S6] | à compléter | à compléter | propriétaire ? | |
| Dossiers dans Démarche Numérique | **à compléter** | à compléter | à compléter | à compléter | |
| Historique et versions du document Grist | les lignes purgées y restent ; l'écran demande au propriétaire de supprimer les anciennes versions [S26] ; qui peut les consulter ou les supprimer, et durée de garde sur l'instance : **à vérifier** | à compléter | à compléter | propriétaire ? | |
| Pièces sur Fichiers | retirer une pièce retire le lien, pas le fichier [S7] | à compléter | à compléter | à compléter | |
| Messages envoyés par la messagerie | **à compléter** | à compléter | à compléter | à compléter | |

Les sauvegardes, les fichiers exportés et le dernier export FREGATA font l'objet des questions Q12 à Q14 ; le lien avec les archives publiques, de la question Q15.

---

## 6. Destinataires et flux sortants

### 6.1 Destinataires externes

| Destinataire | Données | Moyen | Source |
|---|---|---|---|
| Familles | courriers (publipostage), convocations, lettres | messagerie de l'agent, PDF imprimé | [S10, S41] |
| Membres du conseil de discipline | convocations | PDF | [S41] |
| Service chargé des examens | inscriptions, aménagements d'épreuve | destinataire et moyen : **à compléter** | [S43] |
| Agent comptable ou trésorerie | lots de facturation, avoirs | **à compléter** | [S39] |
| FREGATA | corrections, reportées à la main par le secrétariat | saisie manuelle | [S33] |
| Agents destinataires des signalements | par défaut : la classe seulement, sans nom ni détail | messagerie | [S37, S1] |

Aucun autre destinataire n'est connu du dépôt ; la liste reste **à compléter par l'établissement**.

### 6.2 Ce qui sort du document Grist

| Flux | Contenu | Où | Source |
|---|---|---|---|
| CSV, Excel, PDF | listes d'élèves, statistiques, tableaux de travail, corrections FREGATA, journaux, pensions et avoirs, vie scolaire, publipostage, dossier scolaire, examens et aménagements… | poste de l'agent ; les droits de Grist ne s'y appliquent plus | [S49, S12] |
| CSV des pensions | par élève : identité, classe, régime, statut, boursier, mode de paiement ; tiers payeur : nom, lien, adresse, téléphone, courriel, nom de la banque (vide pour un profil sans « Données bancaires ») ; « Remise maladie », « Cas particulier », « Suivi comptable », commentaires. Pas d'IBAN. | poste de l'agent | [S39, S40, S21] |
| Sauvegarde JSON | toutes les tables du widget que le profil lit, en clair (santé, banque, discipline selon le profil) | poste de l'agent | [S31] |
| Publipostage | texte complet du courrier et adresse de la famille, dans le lien qui ouvre le webmail ; un message par destinataire, ou en copie cachée par lots de 40 ; le texte peut reprendre des colonnes de tableaux de travail | familles, via le webmail | [S10] |

**Webmail.** Le widget n'envoie aucun courriel lui-même : il ouvre la messagerie, et l'agent relit et envoie. Le lien peut rester dans l'historique du navigateur et dans les journaux du serveur de messagerie [S12, S37].

### 6.3 Sites contactés automatiquement

Depuis chaque poste, le widget ne contacte que deux sites : celui qui le publie (GitHub Pages), et `docs.getgrist.com` pour la bibliothèque de liaison avec Grist [S26]. Ils reçoivent l'adresse IP du poste et l'heure. **Aucune donnée d'élève n'est envoyée par le widget** [S26] ; ce que le navigateur transmet de lui-même (par exemple l'adresse de la page Grist d'origine) reste **à vérifier**. Localisation de ces hébergeurs : **à vérifier** (question Q2).

Un numéro de dossier ouvre le dossier sur le site de Démarche Numérique, à l'ancienne adresse `demarches-simplifiees.fr` tant qu'elle renvoie au nouveau site [S1].

---

## 7. Mesures de sécurité

### 7.1 En place

| Mesure | Ce qu'elle fait | Source |
|---|---|---|
| Règles d'accès Grist | une donnée refusée n'arrive pas dans le navigateur ; seize domaines, trois niveaux | [S21] |
| Colonnes protégées | médicales, bancaires, besoins particuliers, situation familiale ; affichées « non communiqué » (limites en 3.1) | [S22, S52] |
| Contrôle des règles saisies | le widget alerte si une table protégée est lisible | [S32] |
| Compte non reconnu | aucune page du widget ; dans Grist, il lit encore les tables sans règle de lecture (notes non adressées à l'infirmerie, réglages généraux, modèles de documents) | [S8, S21] |
| Journal des consultations | certains écrans seulement (liste en 7.2) | [S30] |
| Journal des modifications | historique des corrections faites dans le widget ; une entrée ne se modifie pas (limites en 7.2) | [S21, S36] |
| Corbeille | copie des lignes supprimées **par le widget** (pas les corrections, les journaux ni les connexions), restauration possible | [S28, S29] |
| Politique de sécurité de la page | elle empêche le widget de charger des scripts d'autres sites que ceux du widget et de Grist, et d'envoyer lui-même des données vers un autre site. Elle n'empêche pas les liens que l'agent ouvre (webmail, Fichiers, Démarche Numérique). Elle ne protège pas contre une modification du dépôt lui-même. | [S50, S4] |
| Aucune donnée dans le code public | aucune donnée d'élève dans le dépôt ; aucun numéro de démarche ni d'établissement dans le code du widget (`src/`) depuis l'alpha 0.73.8 (le numéro du pilote reste dans le README et les fichiers d'essai) | [S2, S5, S15] |
| Clés d'OTP | jamais demandées, affichées ni gardées par le widget | [S14] |
| Sécurité du code | empreintes des bibliothèques, protection des CSV contre les formules ; détail pour le RSSI en annexe D | [S4, S49] |

### 7.2 Limites connues

- **Affichage.** Les protections de l'écran ne sont que de l'affichage (4.1).
- **Comptes à pouvoir étendu.** « Administration », propriétaires et clé d'OTP donnent accès à tout (4.4).
- **Nouvelle démarche.** À chaque nouvelle démarche, ses tables ne sont pas protégées tant que le propriétaire n'a pas saisi leurs règles : santé, banque et situation familiale y sont lisibles par tous les Éditeurs [S25].
- **Journal des consultations.** Il est écrit par le widget et ne couvre que certains écrans : fiche santé, onglets protégés et PDF de la fiche élève, PDF de l'infirmerie, détail bancaire d'un tiers payeur qui a un IBAN, réponses de l'onglet Formulaire. Il ne note ni les lectures directes dans Grist, ni les listes et statistiques de santé, ni les dispenses et aménagements, ni les tableaux de travail et le publipostage, ni les exports, ni la discipline, ni la corbeille, ni la sauvegarde JSON. Un profil « Administration » en modification peut en supprimer des lignes ; le propriétaire peut les modifier. Détail en annexe C [S30, S54, S21].
- **Journal des modifications.** Il est écrit par le widget : une modification faite directement dans Grist n'y laisse rien. Il couvre les corrections de la fiche élève, certaines saisies d'intendance et de vie scolaire (pensions, week-ends) et les élèves sans dossier ; pas l'infirmerie, le dossier scolaire ni la discipline. Une entrée ne se modifie pas, mais l'administration peut en supprimer. L'auteur noté est rempli par formule avec la valeur envoyée par celui qui écrit, et aucune règle Grist ne le protège [S21, S36].
- **Corbeille.** Une ligne supprimée directement dans Grist n'y laisse aucune copie [S29]. Une note supprimée de l'infirmerie pourrait être lisible par l'Administrateur (4.4, à confirmer).
- **Chaîne de publication.** Le widget a l'accès complet au document, avec les droits de l'agent [S4, S50]. Tout ce qui est publié sur la branche `main` s'applique à tous les postes dès la prochaine ouverture [S2]. La bibliothèque de Grist est chargée sans empreinte, et la page autorise `unsafe-eval` (annexe D). Qui peut publier sur le dépôt, la sécurité du compte qui sert GitHub Pages et le contrôle des publications : **à compléter par l'établissement**.
- **Essais sur données réelles.** La procédure de test fait télécharger le document Grist complet (`.grist`) sur le poste du développeur : toutes les tables, santé, banque et infirmerie comprises (historique compris : **à vérifier**). L'outil `extraire_donnees.py` en copie les tables de la démarche, ou toutes avec `--toutes`. Le README demande un essai « sur un extrait réel » avant chaque livraison, puis de vider le dossier de données ; il propose aussi un jeu entièrement fictif [S15]. Extractions déjà faites, date et suppression : **à compléter** (B8).

### 7.3 À compléter par l'établissement

- Mode de connexion à l'instance Grist, double authentification.
- Rôle Grist donné aux agents (le guide prévoit « Éditeur » [S8]) : **à vérifier sur le document réel**.
- Retrait des comptes au départ d'un agent (Grist et liste des utilisateurs du widget).
- Postes personnels ou partagés.
- Revue périodique des comptes et du contrôle « Règles Grist ».
- Procédure de violation de données (question Q20).
- Procédure et délai pour saisir les règles des tables d'une nouvelle démarche avant la première synchronisation (question Q19).

---

## 8. Droits des personnes, mineurs et majeurs, information

| Droit | Ce que permet le widget aujourd'hui | Source |
|---|---|---|
| Accès | Aucune fonction ne rassemble toutes les données d'un élève, réparties entre la table de la démarche et une trentaine de tables. Il existe la fiche élève, son PDF, et les écrans et exports de chaque service. Un agent voit ses droits dans « Mon accès » ; ses propres consultations ne sont lisibles que dans Grist, le journal n'étant affiché qu'à l'administration. | [S54, S9, S26, S21] |
| Rectification | Une rectification devient une correction : la réponse d'origine est gardée, la correction est tracée avec son auteur. Le widget n'écrit jamais dans les tables de la démarche. Comment une famille corrige un dossier déjà déposé : **à compléter**. | [S36, S7] |
| Effacement | Pas d'action « effacer un élève ». Seulement la purge des élèves partis (toutes les tables ne sont pas couvertes), la suppression ligne à ligne et la purge de la corbeille. Les données restent dans l'historique de Grist, les sauvegardes et les fichiers exportés. | [S27, S28] |
| Opposition | Selon la base légale retenue (B1) ; aucune fonction dans le widget. | — |
| Limitation | Selon la base légale retenue (B1) ; aucune fonction dans le widget. | — |
| Information des familles | Mentions du formulaire de Démarche Numérique : **à compléter**. | [S12] |
| Information des agents | Journal des connexions, journal des consultations, nom de l'auteur dans le journal des modifications et dans les tables : information **à compléter**. | [S12] |

### 8.1 Élèves mineurs et majeurs

- Le widget calcule une étiquette « Majeur » [S9].
- L'autorisation « élève majeur interlocuteur » ne concerne que les élèves majeurs ou qui le deviennent dans l'année [S11].
- Rien d'autre ne change à 18 ans : les coordonnées et la situation des responsables restent traitées et affichées.
- Questions : Q22.

---

## 9. Le projet INE / INA

L'étude complète est dans `docs/ETUDE_INE_INA.md`. En résumé :

- **Le besoin.** Le numéro de dossier change chaque année. L'essentiel de ce que les services rangent par numéro de dossier repart donc de zéro pour un élève réinscrit [S16].
- **La piste étudiée.** Se servir de l'INE et de l'INA, présents dans l'export FREGATA, pour relier l'élève de l'an dernier à son nouveau dossier, avec validation par une personne [S16].
- **La situation actuelle.** Ces identifiants sont **déjà** enregistrés, sans protection propre à l'identifiant :
  - dans l'export FREGATA (colonnes « RNIE » et « INA reçu »), lisible avec le droit FREGATA [S33] ;
  - dans la clé des élèves sans dossier, lisible par tout profil qui lit les élèves, Enseignant compris, et jamais purgée [S34, S27] ;
  - dans les décisions sur les écarts FREGATA, pour un apprenant sans dossier [S34] ;
  - dans la colonne INE du formulaire, si l'établissement l'a reliée ; elle s'affiche alors sur la fiche élève et elle est proposée dans les tableaux de travail et les courriers [S45, S47, S48] ;
  - dans les copies d'anciens imports déposées dans la corbeille par l'alpha 0.73.12, qui y restent jusqu'à la purge de la corbeille, et dans les sauvegardes et l'historique de Grist [S1, S29].
- Que la colonne « RNIE » contienne bien l'INE, et ce que contient « INA reçu », est **à vérifier sur un export réel, sans le recopier**.
- **Les options** : renoncer ; INE pour l'année en cours seulement ; suivi sans INE (deux variantes) ; suivi avec INE, limité à une liste fermée de données et à une durée.
- **Rien n'est programmé avant votre avis** [S1].

Questions : B7 ici ; les autres dans l'étude, partie 6.

---

## 10. Questions de second temps

Chaque question renvoie à la partie qui l'explique.

#### A. Cadre

- **Q1. Registre.** Quelle fiche du registre des traitements couvre le widget, OTP et le service Fichiers ? Un seul traitement, ou plusieurs (vie scolaire, infirmerie, intendance, discipline) ? *(2.2)*
- **Q2. Transferts.** L'adresse IP et l'heure de connexion des agents sont reçues par l'hébergeur du site GitHub Pages et par celui de `docs.getgrist.com`, dont la localisation est à vérifier. Y a-t-il un transfert hors de l'Union européenne ? Si oui, quel encadrement faut-il, et faut-il en informer les agents ? Même question pour l'instance Grist, OTP et la messagerie. *(2.5, 6.3)*

#### B. Qui accède à quoi

- **Q3. Enseignant : situation financière.** L'Enseignant voit « Boursier », la demande de bourse et le mode de paiement. Au vu du motif de l'établissement (4.3), cet accès est-il nécessaire à sa mission ? Sinon, faut-il une famille protégée « Situation financière » qui lui soit fermée ? *(4.3)*
- **Q4. Enseignant : autres accès.** Il lit aussi : l'identité complète et les coordonnées des responsables (téléphone professionnel compris) ; les corrections des fiches, dont le motif de sortie ; les autorisations (droit à l'image, voix) ; les pièces jointes sans famille protégée (lettre de motivation de maître au pair, attestation d'assurance) ; toutes les valeurs de tous les tableaux de travail ; les notes entre services non adressées à l'infirmerie ; la clé des élèves sans dossier ; toute question du formulaire hors des familles protégées [S20, S21]. Lesquels faut-il fermer ? *(3.1, 4.2)*
- **Q5. Dispenses d'EPS et aménagements.** Ils révèlent un état de santé ou un handicap. Faut-il les réserver aux profils qui ont « Données médicales » ou « Besoins particuliers », plutôt qu'à tout profil qui a le droit « Dossier scolaire » (aujourd'hui Direction et Secrétariat, en plus de l'Administrateur) ? *(4.2)*
- **Q6. Situation familiale.** Décisions de justice, aide sociale à l'enfance, pièces d'identité et profession des responsables sont lisibles par cinq profils : Administrateur, Direction, Secrétariat, CPE, Vie scolaire. Ce cercle est-il proportionné ? *(4.2, 4.3)*
- **Q7. Textes libres.** Les notes entre services (sauf celles adressées à l'infirmerie) sont lisibles par tout compte du document, et les valeurs des tableaux de travail par tous les profils qui ont « Tableaux ». Faut-il une consigne écrite aux agents, ou une règle d'accès plus fermée ? *(4.2, 4.4)*
- **Q8. Comptes à pouvoir étendu.** Les propriétaires du document (nombre et fonctions : à compléter) et les titulaires du droit Administration (idem) voient tout. Ce cercle vous paraît-il acceptable, et à quel rythme faut-il revoir la liste des comptes et le contrôle des règles ? *(4.4, 7.3)*
- **Q9. Traçabilité.** Quelles opérations doivent être tracées (consultation, export, sauvegarde), et combien de temps ? Un journal tenu dans le document lui-même, que l'Administration peut purger et que le propriétaire peut modifier, suffit-il ? Ou faut-il s'appuyer aussi sur les journaux de l'instance Grist, dont l'existence et la durée sont à vérifier ? *(7.2)*
- **Q10. Colonnes protégées.** Faut-il revoir les colonnes protégées à chaque changement du formulaire, et qui en est responsable ? *(3.1)*
- **Q11. Pièces jointes.** Si les colonnes de pièces jointes contiennent un lien de téléchargement, un profil qui n'a que « Élèves » peut-il ouvrir le fichier ? Faut-il alors protéger ces colonnes ? *(3.1)*

#### C. Durées, hors du tableau 5.3

- **Q12. Sauvegardes.** Les sauvegardes JSON sont en clair sur le poste de l'agent, dont les sauvegardes automatiques « Avant purge », qui contiennent les données purgées. Où les ranger, qui peut les faire, faut-il les chiffrer, combien de temps les garder ? *(6.2)*
- **Q13. Fichiers exportés.** Quelle consigne pour les CSV, Excel et PDF (listes nominatives, pensions avec coordonnées des tiers payeurs, journal des consultations, aménagements d'épreuve) : rangement, diffusion, suppression ? *(6.2)*
- **Q14. Dernier export FREGATA.** L'ancien export ne sera plus copié dans la corbeille ; les copies déjà présentes y restent jusqu'à sa purge, à faire par l'administration. Est-il acceptable que le dernier export complet, avec « RNIE », « INA reçu » et les responsables légaux, reste dans le document jusqu'au prochain import ? *(3.2, 9)*
- **Q15. Archives.** L'effacement en fin de durée d'utilité doit-il suivre un tableau de gestion des archives ou recevoir le visa du service d'archives compétent ? *(5.3)*

#### D. Flux et sécurité

- **Q16. Publipostage.** Le texte complet de chaque courrier et l'adresse de la famille passent dans le lien qui ouvre le webmail. Ce texte peut contenir des valeurs de tableaux de travail saisies librement. Quels courriers peuvent partir par ce moyen ? Faut-il exclure ceux qui touchent à la santé, à la discipline ou à la situation familiale ? La conservation des messages envoyés par la messagerie doit-elle figurer au registre ? *(6.2)*
- **Q17. Clés d'OTP.** Le jeton de Démarche Numérique et la clé de Grist sont personnels à l'agent qui les crée, et la clé de Grist est celle d'un compte propriétaire, qui lit tout le document (portée exacte à vérifier). Qui les détient, quelle durée de validité, qui les renouvelle au départ de cet agent, où noter la date d'expiration ? *(4.4)*
- **Q18. Publication du widget.** Tout code publié sur la branche `main` s'exécute sur tous les postes avec l'accès complet au document. Quelles garanties attendez-vous sur le compte qui publie et sur le contrôle des publications (personnes autorisées, double authentification, relecture) ? *(7.2)*
- **Q19. Nouvelle démarche.** Quelle procédure, et quel délai, pour saisir les règles des tables d'une nouvelle démarche avant la première synchronisation ? *(4.4)*
- **Q20. Violation de données.** Quelle procédure retenez-vous en cas de violation (poste perdu avec une sauvegarde JSON, courriel envoyé au mauvais destinataire, compte compromis), et qui vous prévient ? *(7.3)*

#### E. Droits des personnes et information

- **Q21. Demandes des familles.** Quel délai et quelle forme de réponse retenez-vous pour une demande d'accès, sachant qu'il faut aujourd'hui rassembler la réponse à la main, depuis le dossier et une trentaine de tables ? Après une rectification, la réponse d'origine que garde la table des corrections doit-elle être conservée, et combien de temps ? Les droits d'opposition et de limitation s'appliquent-ils ? *(8)*
- **Q22. Mineurs et majeurs.** (a) Pour un élève majeur, faut-il continuer à traiter et à montrer les coordonnées et la situation de ses responsables ? (b) Qui exerce les droits d'un élève mineur, et faut-il une information rédigée pour les élèves eux-mêmes ? (c) Comment traiter une demande d'accès des parents qui porterait sur des notes de l'infirmerie que l'élève a demandé de garder confidentielles ? *(8.1)*
- **Q23a. Information des familles.** Les mentions actuelles du formulaire (à joindre) couvrent-elles le widget, OTP, les durées et les destinataires du tableau 6.1 ? Que faut-il ajouter ? *(8)*
- **Q23b. Information des agents.** Le journal des consultations sert-il seulement au contrôle des accès, à l'exclusion de toute évaluation des agents ? Qui peut le lire, et pour quel motif ? Faut-il une charte, et faut-il informer les instances représentatives du personnel ? *(8)*

#### F. INE et INA

Les questions sont dans l'étude jointe, partie 6 : base légale et compatibilité de finalité pour l'INE, puis pour l'INA ; suivi d'une année à l'autre ; données qui suivent et durées ; bornes (sortie, majorité, retour après interruption) ; formulaire ; choix de l'option. La protection immédiate est la question B7 ; le dernier export FREGATA, la question Q14 ; l'AIPD, la question B2.

---

## 11. Ce que l'établissement doit compléter avant l'envoi

À faire par le propriétaire, avant d'envoyer le dossier. Ne recopiez dans ce fichier aucune donnée réelle d'élève, ni d'adresse personnelle : le dépôt est public. Rangez les pièces réelles à part et joignez-les à l'envoi.

**Identité et cadre**

- [ ] Fonction du responsable du traitement ; DPO saisi.
- [ ] Fonction et statut du propriétaire et du développeur du widget ; engagement de confidentialité du développeur.
- [ ] Date de début de l'essai sur données réelles, classes concernées ; date envisagée de mise en service plus large.
- [ ] Volume : dossiers, élèves, part de mineurs et de majeurs, comptes par profil.
- [ ] Base légale envisagée et texte de référence pour chaque finalité (tableau 2.2).
- [ ] Cadre juridique déclaré dans les réglages de la démarche n°143979 sur Démarche Numérique, si cette rubrique existe (**à vérifier**).
- [ ] Fiche du registre des traitements qui couvre le widget, OTP et Fichiers (ou indiquer qu'elle n'existe pas encore).
- [ ] Instance Grist : conditions d'utilisation acceptées, éligibilité de l'établissement, données de santé admises, localisation, durée de garde de l'historique et des sauvegardes.
- [ ] OTP : exploitant, contrat, localisation (nom d'hôte à confirmer), données qui transitent ou restent chez OTP ; adresse revérifiée.
- [ ] Démarche Numérique : convention, durée de conservation des dossiers ; même démarche ou non d'une année à l'autre ; sort des tables des années passées dans Grist.
- [ ] Service Fichiers : nom exact, hébergeur, droits, durée de conservation des pièces.
- [ ] Messagerie : conservation des messages envoyés.
- [ ] Destinataires externes : service des examens, agent comptable, autres (tableau 6.1).
- [ ] Référentiel de conservation et service d'archives compétent ; durées proposées dans le tableau 5.3.

**Comptes, règles et sécurité**

- [ ] Liste des comptes et de leurs profils (nombre de personnes par profil ; noms en pièce séparée si le DPO les demande).
- [ ] Liste des propriétaires du document Grist ; titulaires du droit « Administration » (fonctions, nombre).
- [ ] Motif de chaque accès soumis : Administrateur et santé, CPE et infirmerie, Enseignant et bourses.
- [ ] Profils modifiés par rapport aux profils livrés (le tableau 4.2 décrit l'état livré).
- [ ] Résultat du contrôle des règles Grist sur le document réel, y compris besoins particuliers, situation familiale, liste des dossiers et des instructeurs.
- [ ] Réglage « Hériter des droits d'accès » sur « Aucun » : vérifié.
- [ ] Portée de la clé de Grist confiée à OTP (ce document seul ou tout le compte).
- [ ] Mode d'authentification à l'instance Grist et rôle Grist des agents ; retrait des comptes au départ ; postes personnels ou partagés ; revue des accès.
- [ ] Sécurité du compte qui publie le widget (personnes qui peuvent publier sur `main`, double authentification, relecture).
- [ ] Procédure de violation de données.
- [ ] Liste des webmails autorisés remplie et règle Grist du propriétaire saisie (P126).
- [ ] Essai de la corbeille avec une note adressée à l'infirmerie, sur un document sans donnée réelle, puis correction avant la mise en service ; le DPO sera informé du résultat.
- [ ] Extractions de données réelles déjà faites par le développeur : date, suppression faite ou non.

**Formulaire et données**

- [ ] Liste des questions du formulaire réel (intitulés, sans réponses) ; y a-t-il une question INE ?
- [ ] Comparaison de cette liste avec les colonnes protégées (Administration › Règles Grist) ; relever toute question qui pourrait révéler une donnée sensible (régime alimentaire, religion, handicap, personnes à prévenir…).
- [ ] Ce qu'OTP recopie d'une pièce jointe : nom, lien de téléchargement, durée de validité et accès du lien.
- [ ] Colonnes réelles de l'export FREGATA, dont « RNIE » et « INA reçu », vérifiées sur un export réel sans le recopier.
- [ ] Mentions d'information actuelles du formulaire pour les familles ; information donnée aux agents.

**Organisation**

- [ ] Qui lance la synchronisation OTP, et à quel rythme ; réglage d'OTP au changement d'année.
- [ ] Qui détient et renouvelle le jeton de Démarche Numérique et la clé de Grist ; date d'expiration notée.
- [ ] Lieu et durée de garde des sauvegardes JSON ; consigne pour les fichiers exportés et imprimés.
- [ ] Interlocuteur pour une demande d'accès, de rectification ou d'effacement.
- [ ] Réponses des services dans l'étude `docs/ETUDE_INE_INA.md`, partie 3 ; relecture de ce dossier et de l'étude.

---

## 12. Annexes

### A. Sources

Code lu dans la version publiée alpha 0.73.12 (`git show 62bb5ea:<fichier>`) ; documentation du commit `75021d8` (décisions du 8 décembre 2026). Les fichiers de l'alpha 0.73.13 en préparation n'ont pas été lus. « Code NN » désigne le fichier `src/js/NN_…` de la table en fin d'annexe.

| Réf. | Source |
|---|---|
| S1 | `docs/DECISIONS.md`, décisions du 8 décembre 2026 (P136, « Dossier pour le DPO », P126, P127, P3, P82, P63, P1, « Données médicales et profil Administrateur », « Bourses et mode de paiement pour l'Enseignant ») |
| S2 | `docs/DECISIONS.md`, 2 et 3 décembre 2026 (CPE et données médicales, Installation, Publication, besoins particuliers, situation familiale, profession et origine sociale) |
| S3 | `docs/DECISIONS.md`, 6 et 7 décembre 2026 (P123, P126, P127 ; P134 « masquer n'est pas interdire ») |
| S4 | `docs/DOCUMENTATION_CODE.md`, « Modèle de sécurité » : « Principe » (accès complet demandé), « Content-Security-Policy de la page » ; « Bibliothèques hébergées » ; « Bibliothèque de Grist : veille et contrôle » |
| S5 | `docs/DOCUMENTATION_CODE.md`, « Règles d'accès à saisir dans Grist », dont « Compléments lus dans le code » (propriétaire, règles par défaut, numéro de démarche retiré du code en alpha 0.73.8, règles testées sur le document pilote) |
| S6 | `docs/DOCUMENTATION_CODE.md`, « Dictionnaire des tables » |
| S7 | `docs/GUIDE_FONCTIONNEL.md`, chapitres 1 à 4 |
| S8 | `docs/GUIDE_FONCTIONNEL.md`, chapitre 5 (invitation des agents avec le rôle Éditeur) et chapitre 6 (« Les profils livrés », « Cas particuliers ») |
| S9 | `docs/GUIDE_FONCTIONNEL.md`, chapitre 7 (« La page Mon accès ») et chapitre 8 (étiquette « Majeur ») |
| S10 | `docs/GUIDE_FONCTIONNEL.md`, chapitre 10 (colonnes reprises dans les courriers) et chapitre 12 (« Publipostage : courriels ») |
| S11 | `docs/GUIDE_FONCTIONNEL.md`, chapitres 2 et 13 (autorisations, « élève majeur interlocuteur ») |
| S12 | `docs/GUIDE_FONCTIONNEL.md`, chapitre 19 (« Ce que le widget enregistre », « Ce qui sort du document Grist », « Conservation et purge », « Le journal des consultations », « À fixer par l'établissement ») |
| S13 | `docs/GUIDE_FONCTIONNEL.md`, chapitre 22 (points à compléter, dont « Ce qu'OTP recopie d'une pièce jointe ») |
| S14 | `docs/INSTALLATION_OTP.md`, sections 1 à 3 et « Points d'attention » |
| S15 | `README.md`, « Préparer l'environnement » et « Modifier le widget » ; texte d'en-tête de `extraire_donnees.py` |
| S16 | `docs/PROPOSITIONS.md`, P136 |
| S20 | code 17, `PROFILS_DEFAUT` |
| S21 | code 17, `REGLES` (règle de chaque table) et commentaire au-dessus de `SERVICE_DSC` (colonnes remplies par formule) |
| S22 | code 17, `FAMILLES_PROT`, `COLS_MEDICALES`, `COLS_BANCAIRES`, `COLS_BESOINS`, `COLS_FAMILIALES` |
| S23 | code 17, `alertesMedicales` |
| S24 | code 17, `identifier` |
| S25 | code 17 bis, `ongletAnnee`, et message affiché quand la démarche change |
| S26 | code 17 bis, `ongletDonnees` (purge, versions de Grist, sites contactés, journal des consultations) ; code 04, page `admin` (domaine Administration) |
| S27 | code 17 bis, `dossiersVivants`, `calculerPurges`, `confirmationPurge` |
| S28 | code 20, registre des tables (`TABLES_DU_WIDGET`, `TABLES_PAR_DOSSIER`, mode de corbeille de chaque table) |
| S29 | code 20, `executerSuivi`, `DOMAINE_TABLE`, `JOURS_CORBEILLE`, `DUREES` |
| S30 | code 20, `tracerConsultation`, `tracerAffichage`, `envoyerConsultations` ; appels dans les codes 06, 14 et 28 |
| S31 | code 20, `sauvegarder`, `verifierSauvegarde`, `apercuRestauration` |
| S32 | code 20, `verifierRegles`, `controlerProtection` ; code 28, `colonnesSensiblesOubliees` |
| S33 | code 09, `ENTETES_FREGATA`, `ENTETES_RESP_FREGATA`, `EXCLUS_FREG`, `importerFregata` |
| S34 | code 09, `rapprocher`, `calculerAnomalies`, `cleFreg`, `decider` |
| S35 | code 09, `integrerEleve`, `prochainNumeroHors`, `retirerHors` |
| S36 | code 05 ter, `actionsModif`, `COLS_CORRIGIBLES`, `FORMULE_AUTEUR` |
| S37 | code 10, `lienBnum`, `MESSAGERIE_DEFAUT`, listes de destinataires par agent (`parPersonne`, réglage « messagerie ») |
| S38 | code 11, `moduleConcerne` |
| S39 | code 12, écouteur `#p-csv` (CSV des pensions), calcul de la remise maladie |
| S40 | code 13, `COLS_INT`, `tiersDe` |
| S41 | code 18 (délégués, adresses, `motifs`, `motifsEleve`, `EFFACEMENT_DEFAUT`) |
| S42 | code 19 bis, `vueInfirmerie`, `ficheSante` |
| S43 | code 25, `SERVICE_EXAMEN` |
| S44 | code 26, `effacerNote` |
| S45 | code 28, `INFOS_BASE`, `RESP_FORM` (entrée `csp`), entrées `ine`, `medecin`, `medecinTel`, `medecinAdresse`, `map_lettre`, `assurance` ; `partageable`, `PROT_PARTAGEABLES` |
| S46 | code 07, `statsFormHTML`, `SEUIL_STATS_FORM` ; réglages `effectifs_historiques`, `effectifs_octobre_classes` |
| S47 | code 08, `majSourcesForm`, `peutVoirTab` |
| S48 | code 23, `champsFormCourrier`, `COUVERT_COURRIER` |
| S49 | code 02, `telechargerCSV`, `celluleCSV` |
| S50 | `src/widget.html` (balise Content-Security-Policy) ; code 30, `grist.ready` |
| S51 | code 19, commentaire de la lettre de motivation (« nom de fichier ou adresse de téléchargement ») |
| S52 | code 01, `COL`, `RESP`, `AUTORISATIONS`, `NON_COMMUNIQUE` ; code 28, `voitProtege` |
| S53 | code 20, `memoriserFiltres` |
| S54 | recherche dans `src/js/` à `62bb5ea` (appels de `tracerConsultation` ; aucune fonction qui rassemble les données d'un élève) |

| Code | Fichier |
|---|---|
| 01 | `src/js/01_section_01_correspondance_avec_les_colonnes.js` |
| 02 | `src/js/02_section_02_utilitaires.js` |
| 04 | `src/js/04_section_04_etat_de_l_application.js` |
| 05 ter | `src/js/05_section_05c_corrections_et_suivi.js` |
| 06 | `src/js/06_section_06_eleves_annuaire_fiche.js` |
| 07 | `src/js/07_section_07_statistiques.js` |
| 08 | `src/js/08_section_08_tableaux_de_travail_stockage.js` |
| 09 | `src/js/09_section_09_synchronisation_fregata.js` |
| 10 | `src/js/10_section_10_journal_des_modifications.js` |
| 11 | `src/js/11_section_11_tarifs_remises_de_stage.js` |
| 12 | `src/js/12_section_12_pensions_calcul_eleve_par.js` |
| 13 | `src/js/13_section_13_donnees_d_intendance_par.js` |
| 14 | `src/js/14_section_14_export_pdf_jspdf_charge.js` |
| 17 | `src/js/17_section_17_profils_droits_et_administration.js` |
| 17 bis | `src/js/17_section_17b_administration_reglages.js` |
| 18 | `src/js/18_section_18_secretariat_conseil_de_discipline.js` |
| 19 | `src/js/19_section_19_candidatures_maitre_au_pair.js` |
| 19 bis | `src/js/19_section_19b_infirmerie.js` |
| 20 | `src/js/20_section_20_outils_transverses_chargement_par.js` |
| 23 | `src/js/23_section_23_secretariat_publipostage_libre_certificats.js` |
| 25 | `src/js/25_section_25_examens.js` |
| 26 | `src/js/26_section_26_notes.js` |
| 28 | `src/js/28_section_28_formulaire.js` |
| 30 | `src/js/30_section_30_connexion_a_grist.js` |

### B. Correspondance entre catégories et tables (pour le registre)

| Catégorie (parties 3 et 4) | Tables Grist |
|---|---|
| Réponses des familles | `Demarche_<n>_champs`, `_demandeurs`, `_dossiers`, `_instructeurs`, `Sync_metadata` (écrites par OTP) |
| Suivi de l'élève | `Corrections_DM`, `Journal_modifications`, `Eleves_hors_demarche` |
| FREGATA | `Fregata_import`, `Anomalies_decisions` |
| Intendance | `Intendance_eleves`, `Pension_ajustements`, `Pension_verrous`, `Pension_avoirs`, `Pension_parametres` |
| Vie scolaire | `Vie_scolaire_eleves`, `Weekends_BTS`, `Plans_temporaires`, `Candidatures`, `Parametres_vie_scolaire` |
| Infirmerie | `Infirmerie_sante`, `Infirmerie_carnet` |
| Dossier scolaire et examens | `Dossier_scolaire` |
| Discipline | `Discipline_conseils`, `Discipline_membres`, `Parametres_secretariat` |
| Travail commun | `Tableaux_travail`, `Tableaux_valeurs`, `Notes_services` |
| Traçabilité | `Journal_acces`, `Corbeille` |
| Comptes des agents | `Utilisateurs`, `Droits_profils`, `Connexions` |
| Réglages et modèles | `Parametres_generaux`, `Modeles_documents` |
| Tables rattachées à un dossier et purgées avec les élèves partis | `Corrections_DM`, `Anomalies_decisions`, `Pension_ajustements`, `Intendance_eleves`, `Vie_scolaire_eleves`, `Weekends_BTS`, `Candidatures`, `Infirmerie_carnet`, `Infirmerie_sante`, `Dossier_scolaire` [S28] |

(Sources : [S6, S28].)

### C. Journal des consultations : ce qui est noté et ce qui ne l'est pas

Sources : appels de `tracerConsultation` dans `src/js/` à `62bb5ea` (codes 06, 14, 20, 28) [S30, S54] ; guide, chapitre 19 [S12].

**Noté** (une fois par session et par élève) :

- la fiche santé ouverte à l'infirmerie, qui montre aussi les notes du carnet de cet élève [S42] ;
- les onglets de la fiche élève qui montrent une réponse médicale, un besoin particulier ou la situation familiale ;
- le PDF de la fiche élève ;
- les PDF produits depuis la page Infirmerie (sans nom d'élève dans la trace) ;
- le détail du tiers payeur dans les pensions, **seulement s'il a un IBAN** saisi par l'intendance ;
- les réponses protégées affichées dans Administration › Formulaire.

**Non noté** :

- toute lecture faite directement dans Grist ;
- la page « Santé des élèves » (antécédents, allergies, traitements de tous les élèves), les listes par classe, les statistiques de santé et l'onglet « Carnet de bord » ;
- la page « Aménagement d'épreuve » et les dispenses d'EPS ;
- les tableaux de travail et le publipostage, qui peuvent montrer les besoins particuliers et la situation familiale [S45] ;
- les exports CSV et Excel ;
- la discipline et la corbeille ;
- la sauvegarde JSON : seule la dernière est notée, dans les réglages généraux, et chaque nouvelle efface la précédente [S31].

Une écriture du journal qui échoue n'est signalée que dans la console du navigateur. Le journal n'est affiché que dans Administration › Données et RGPD ; un agent sans ce droit ne lit ses propres lignes que dans Grist [S26, S21].

### D. Sécurité du code (détail pour le RSSI)

- **Politique de sécurité de la page** [S50, S4] : scripts autorisés depuis le dossier du widget sur GitHub Pages et depuis `https://docs.getgrist.com/grist-plugin-api.js` ; `'unsafe-eval'` autorisé ; requêtes réseau limitées au dossier des bibliothèques du widget ; pas de formulaire ni de base d'adresse. Elle ne limite ni les liens ni l'ouverture de fenêtres.
- **Empreintes** : chaque bibliothèque publiée avec le widget est vérifiée avant usage ; la bibliothèque de Grist, chargée sans empreinte, est surveillée par un outil de veille ; sa première empreinte reste à noter [S4, S3].
- **SheetJS 0.18.5** : deux failles connues qui ne touchent que la lecture d'un classeur ; le widget n'utilise que l'écriture, ce qu'un test vérifie ; la mise à jour n'est pas faite [S4].
- **CSV** : une valeur qui commence par = + - ou @ reçoit une apostrophe, pour qu'un tableur ne l'exécute pas [S49].
- **Mémoire du navigateur** : adresse du compte, filtres, tris, onglets, organisation de l'accueil ; aucune donnée d'élève d'après le guide [S53, S12].

### E. Écarts relevés dans la documentation

- `docs/DOCUMENTATION_CODE.md` (« Compléments lus dans le code ») donne la liste des profils qui lisent la situation familiale sans « Vie scolaire ». Le code de l'alpha 0.73.12 l'inclut (code 17, `PROFILS_FAMILIAUX`), conformément à la décision du 3 décembre 2026. La note de la règle « familiales » dans `REGLES` dit encore « fermés à tous sauf administration, direction, secrétariat et CPE ». **Ce dossier suit le code et `docs/DECISIONS.md`.**
- Le guide (chapitre 19, « Conservation et purge ») dit que les élèves sans dossier ne sont jamais proposés à la purge, mais pas que leurs données dans les tables rattachées à un dossier (santé comprise) ne le sont jamais non plus [S27].
- L'écran « Données et RGPD » dit que la page interdit au navigateur « d'envoyer des données ailleurs » [S26] : la politique de la page ne limite pas les liens ouverts (annexe D).

### F. Ce que ce dossier ne couvre pas

- Le fonctionnement interne d'OTP, de Démarche Numérique, de Fichiers, de la messagerie et de l'instance Grist, que le dépôt ne décrit pas.
- Les modifications de l'alpha 0.73.13 en préparation, sauf les décisions du 8 décembre 2026 écrites dans `docs/DECISIONS.md`.
