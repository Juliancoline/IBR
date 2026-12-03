# Gestion des élèves : passer à la version alpha 0.73

Note pour l’administrateur de l’établissement pilote.

Cette version renforce la protection des données des élèves. Elle demande trois choses :

- mettre à jour le widget ;
- ressaisir une partie des règles d’accès dans Grist ;
- changer un réglage du profil « Vie scolaire ».

Comptez environ une heure, tests compris. Faites tout depuis le **compte propriétaire** du document. Seul ce compte voit et modifie les règles d’accès.

Dans cette note, les menus de Grist sont nommés comme dans Grist en français. Le widget parle parfois de « Règles spéciales » : dans Grist, c’est la rubrique « Règles avancées ».

---


## Publication alpha 0.73.2 (lot 3 : rien ne s'efface plus en silence)

Aucune règle Grist à ressaisir pour cette publication : rechargez le document et vérifiez que la barre affiche « alpha 0.73.2 ».

Ce qui change à l'écran :

- **Administration › Données et RGPD, purge des élèves partis** : la liste des élèves concernés s'affiche avant de confirmer. La purge est refusée, avec la raison, si la liste des dossiers n'est pas lue en entier ou si plus de 30 % d'une table partirait. Les élèves ajoutés sans dossier et les réglages du dossier scolaire ne sont jamais purgés. Une sauvegarde est téléchargée juste avant ; si elle échoue, rien n'est supprimé. Le texte dit maintenant que Grist garde une trace dans l'historique et les anciennes versions du document.
- **Import FREGATA** : les sorties et arrivées ne sont plus appliquées d'office. Une liste nominative s'affiche et il faut cliquer deux fois sur « Appliquer » ; un nombre de sorties anormal bloque l'application. Un fichier beaucoup plus court que le précédent demande une confirmation.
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
5. Installation de secours, sans adresse : le Custom Widget Builder accepte encore les deux fichiers `dist/widget_eleves_HTML.html` (onglet HTML) et `dist/widget_eleves_JS.js` (onglet JavaScript).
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
