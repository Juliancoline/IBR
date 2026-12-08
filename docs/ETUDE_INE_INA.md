# Étude préalable : suivre un élève d'une année à l'autre (INE, INA)

**Widget « Gestion des élèves » (Interface Beau Regard), EPLEFPA Beauregard.**
Projet du 8 décembre 2026, corrigé après deux relectures. À compléter par les services, puis à joindre au dossier du délégué à la protection des données (`docs/DOSSIER_DPO.md`).

> **En bref.**
> - Le numéro de dossier de Démarche Numérique change chaque année : rien ne relie l'élève de l'an dernier à son nouveau dossier.
> - L'INE est déjà enregistré à cinq endroits du document (en comptant la colonne « RNIE » de FREGATA comme l'INE, ce qui reste à vérifier), sans protection propre à l'identifiant. Deux de ces endroits sont lisibles par l'Enseignant : la clé des élèves sans dossier, jamais purgée, et la colonne du formulaire si elle est reliée.
> - Quatre options sont décrites (et une variante) ; **aucune n'est choisie**.
> - Trois demandes au DPO : la base légale, la protection immédiate, l'option acceptable.
> - **Rien n'est programmé avant son avis.**

Cette étude répond à la décision du 8 décembre 2026 sur la proposition P136 : « Une étude est lancée d'abord : recenser, service par service, ce qui doit suivre l'élève d'une année à l'autre et pendant combien de temps. Elle devient la pièce principale du dossier du DPO. **Rien n'est programmé avant l'avis du DPO.** » (`docs/DECISIONS.md`).

**Comment la lire.** Chaque fait cite sa source entre parenthèses (abréviations « code NN » expliquées en annexe B ; code lu dans la version publiée alpha 0.73.12, commit `62bb5ea`). Les « pistes » de la partie 3 sont des hypothèses de travail, à confirmer ou à écarter par chaque service : elles ne sont pas des décisions. Ce que le dépôt ne permet pas de savoir est écrit « **à vérifier** » ou « **à compléter par l'établissement** ».

**Vocabulaire.**

- **INE** : identifiant national élève, attribué à chaque élève et qui le suit pendant sa scolarité. Le widget le nomme ainsi dans la liste des informations du formulaire (`code 28`, entrée `ine`).
- **RNIE** : nom d'une colonne de l'export FREGATA. Le sigle désigne d'ordinaire le répertoire national des identifiants élèves (**à vérifier**). Le widget prend la valeur de cette colonne comme première partie de la clé d'un élève sans dossier (`code 09`, `cleFreg`) ; le code ne la nomme jamais « INE ». La proposition P136 l'assimile à l'INE (« L'import FREGATA contient l'INE et l'INA », `docs/PROPOSITIONS.md`). Que la colonne contienne bien l'INE est **à vérifier sur un export réel, sans le recopier**.
- **INA** : identifiant que le dépôt rattache à la colonne « INA reçu » de l'export FREGATA. Sa nature exacte (identifiant, ou simple mention qu'un identifiant a été reçu) n'est pas décrite dans le dépôt : **à vérifier sur un export réel, sans le recopier**.
- **Rapprocher** : décider que deux fiches (par exemple une ligne de FREGATA et un dossier d'inscription) désignent le même élève.

---

## 1. Le problème

Chaque année, la famille dépose un **nouveau dossier** sur Démarche Numérique, avec un **nouveau numéro**. Or l'essentiel de ce que les services saisissent dans le widget est rangé sous ce numéro de dossier (`docs/PROPOSITIONS.md`, P136 « Constat » ; `code 20`, `TABLES_DU_WIDGET`). Quelques tables ne le sont pas : tableaux de travail (configuration), membres du conseil de discipline, plans temporaires, réglages.

Conséquences, pour un élève qui se réinscrit :

1. **Tout repart de zéro.** Rien ne relie l'élève de l'an dernier à son nouveau dossier : corrections d'état civil, fiche santé de l'infirmerie, pièces du dossier scolaire, chambre, tiers payeur… sont à ressaisir (P136).
2. **Ses anciennes données peuvent être proposées à la purge** comme celles d'un « élève parti », si l'ancien dossier ne figure plus dans la table source (`code 17 bis`, `dossiersVivants`, `calculerPurges` ; partie 2.4).
3. **Ou, au contraire, elles restent sans limite** si personne ne purge : rien n'est effacé automatiquement (`code 20`, commentaire de `JOURS_CORBEILLE`).

La piste de P136 est de se servir de l'INE et de l'INA, présents dans l'export FREGATA, pour retrouver l'élève de l'an dernier. Mais un identifiant national est une donnée à protéger, et faire suivre des données d'une année à l'autre allonge leur durée de conservation. D'où cette étude, avant tout code.

---

## 2. La situation actuelle

### 2.1 Le rapprochement actuel entre FREGATA et les dossiers

Le rapprochement se fait sur le nom, le prénom et la date de naissance, **sans l'INE**. Il peut se tromper entre homonymes nés le même jour, ou quand deux noms se ressemblent, car le meilleur score est retenu sans vérifier qu'il est le seul. Il n'est jamais écrit dans Grist, et rien n'est écrit sans validation par une personne (`code 09`, `rapprocher`, `calculerAnomalies` ; détail en annexe A).

### 2.2 Où se trouvent déjà l'INE et l'INA

| Endroit | Contenu | Qui peut le lire | Purgé ? | Source |
|---|---|---|---|---|
| Export FREGATA (`Fregata_import`) | colonnes « RNIE » et « INA reçu », pour tous les apprenants, avec toutes les autres colonnes de l'export (responsables légaux compris), sauf les en-têtes qui contiennent IBAN, BIC, Banque ou Bureau | droit FREGATA : Administrateur, Secrétariat (modification), Direction, Intendance (lecture) | remplacé à chaque import | `code 09`, `ENTETES_FREGATA`, `EXCLUS_FREG`, `importerFregata` ; `code 17`, `PROFILS_DEFAUT` |
| Clé des élèves sans dossier (`Eleves_hors_demarche.Cle_FREGATA`) | « F: » suivi de la valeur « RNIE », à défaut de l'INA, à défaut du nom, prénom et date de naissance | tout profil qui lit les élèves, **Enseignant compris** (directement dans Grist ; l'écran ne l'affiche pas) | **jamais** proposée à la purge | `code 09`, `cleFreg`, `integrerEleve` ; `code 17 bis`, `calculerPurges` |
| Décisions sur les écarts (`Anomalies_decisions`, colonnes `Dossier` et `Cle`) | même clé « F:… », pour un apprenant présent dans FREGATA sans dossier | droit FREGATA | **jamais** (seuls les numéros entièrement chiffrés sont proposés) | `code 09`, `decider` ; `code 17 bis`, `calculerPurges` |
| Colonne INE du formulaire | INE saisi par la famille, **si** l'établissement a relié une question INE | tout profil qui lit les élèves, Enseignant compris ; affichée sur la fiche élève (onglet Élève) ; proposée dans les tableaux de travail et les courriers, faute de famille protégée | non concerné (tables de la démarche jamais purgées par le widget) | `code 28`, entrée `ine`, `partageable` ; `code 08`, `majSourcesForm` ; `code 23`, `champsFormCourrier` |
| Corbeille | copies de l'import précédent, RNIE compris, déposées par l'alpha 0.73.12 | droit Administration ; l'auteur de l'import | purge proposée après 30 jours, jamais automatique. Plus de nouvelle copie à partir de l'alpha 0.73.13 (P82) ; **les copies déjà déposées restent jusqu'à la purge de la corbeille**, et dans les sauvegardes et l'historique de Grist | `code 09`, `importerFregata` ; `code 20`, `JOURS_CORBEILLE` ; `docs/DECISIONS.md`, 8 décembre 2026 |
| Sauvegardes JSON, historique Grist | copies selon les droits de la personne qui sauvegarde ; lignes supprimées gardées dans l'historique | poste de l'agent ; historique : qui peut le consulter **à vérifier** | lieu et durée **à compléter** | `code 20`, `sauvegarder` ; `docs/GUIDE_FONCTIONNEL.md`, chapitre 19 |

Le widget n'affiche les colonnes « RNIE » et « INA reçu » nulle part (`code 09`). Le formulaire réel du lycée contient-il une question INE ? **À vérifier.** Aucune question INA n'est prévue (`code 28`).

### 2.3 Ce qui est rangé par numéro de dossier

- **Dix tables** sont rattachées à un dossier et entrent dans la purge des élèves partis : corrections des fiches, décisions FREGATA, ajustements des pensions, intendance, vie scolaire, week-ends, candidatures, carnet de l'infirmerie, fiches santé, dossier scolaire (`code 20`, `TABLES_PAR_DOSSIER`).
- **Les élèves sans dossier ont un numéro négatif** (« -1 », « -2 »…). Leurs lignes dans ces dix tables, santé comprise, **ne sont jamais proposées à la purge**, même après leur départ : la purge ne retient que les numéros entièrement chiffrés. Retirer un tel élève n'efface que sa ligne et ses corrections (`code 09`, `integrerEleve`, `prochainNumeroHors`, `retirerHors` ; `code 17 bis`, `calculerPurges`).
- **D'autres tables gardent un numéro de dossier sans entrer dans cette purge** : journal des modifications, avoirs, conseils de discipline, valeurs des tableaux de travail, notes entre services, journal des consultations, corbeille ; les lots de facturation gardent la liste de leurs élèves, et les tarifs et tableaux de travail des élèves choisis un par un (`code 20`, `TABLES_DU_WIDGET` ; `code 11`, `moduleConcerne` ; `docs/DOCUMENTATION_CODE.md`, « Dictionnaire des tables »).
- **Aucune table ni colonne ne relie un ancien dossier au nouveau.**

### 2.4 Le passage à l'année suivante aujourd'hui

Le même document Grist sert d'une année à l'autre. L'onglet Administration › « Année scolaire » affiche les étapes : sauvegarde ; date de rentrée et correspondance du formulaire ; trimestres et tarifs ; effectif d'octobre ; archivage du journal, puis purge des élèves partis (`code 17 bis`, `ongletAnnee` ; `docs/GUIDE_FONCTIONNEL.md`, chapitre 17).

- **Ancien dossier.** Ce qu'il devient dépend de la synchronisation OTP : même démarche d'une année à l'autre ou non, filtres sur les états et la date de dépôt. S'il quitte la table source, ses lignes sont proposées à la purge ; s'il y reste, il compte encore parmi les élèves du widget, à côté du nouveau (`code 05 ter`, `brutComplet` ; `code 17 bis`, `dossiersVivants`). **Le réglage réel d'OTP d'une année à l'autre est à compléter par l'établissement.**
- **Nouvelle démarche.** Si la démarche change, ses réponses arrivent dans de nouvelles tables (`Demarche_<numéro>_…`) que les règles Grist posées ne couvrent pas. Tant que le propriétaire n'a pas saisi leurs règles, « leurs réponses, santé et IBAN compris, sont lisibles et modifiables par tous les Éditeurs » : l'écran l'affiche en alerte, mais cette étape ne figure pas dans la liste « Passer à l'année suivante » (`code 17 bis`, `ongletAnnee`, et message affiché quand la démarche change).

### 2.5 Ce qui permet déjà de repérer une réinscription, sans INE

Le formulaire pilote donne « inscription ou réinscription », la classe fréquentée l'an dernier et l'établissement d'origine ; le widget sait lire « boursier l'année précédente » (`code 01`, `COL` ; `code 28`, entrée `inscription` ; `docs/GUIDE_FONCTIONNEL.md`, chapitre 2). Avec le nom et la date de naissance, ces réponses pourraient servir à repérer les élèves à rapprocher avec l'an dernier. Le widget ne s'en sert pas pour cela aujourd'hui.

Les effectifs passés (effectifs d'octobre, effectif pluriannuel) sont gardés en **nombres, sans nom** (`code 07`, réglages `effectifs_historiques` et `effectifs_octobre_classes`). Ils n'ont besoin d'aucun rapprochement. Une réidentification reste possible pour de très petits effectifs : à apprécier.

---

## 3. Service par service

**Mode d'emploi pour les services.** Pour chaque service, lisez ce que le widget range et les pistes de l'étude, puis remplissez les quatre champs. « Rien ne doit suivre » est une réponse utile. **N'écrivez aucune donnée réelle d'élève dans ce fichier : le dépôt est public.**

### 3.1 Secrétariat : fiche élève et FREGATA

- *Aujourd'hui* : corrections (état civil, classe, régime, statut, dates et motif de sortie, « Boursier », mode de paiement ; la réponse d'origine est gardée) ; journal des modifications ; élèves sans dossier ; décisions sur les écarts FREGATA (`docs/GUIDE_FONCTIONNEL.md`, chapitres 8 et 11 ; `code 05 ter`, `COLS_CORRIGIBLES`).
- *Pourrait suivre (piste)* : corrections d'état civil déjà vérifiées sur FREGATA (orthographe, commune de naissance) ; lien avec un élève sans dossier.
- *Repart de zéro (piste)* : statut, dates, motif, classe, régime, « Boursier », mode de paiement ; décisions sur les écarts.
- *Questions* : Quelles corrections reviennent chaque année ? L'ancienne valeur doit-elle être seulement **proposée**, ou reprise d'office ? Combien de temps garder le journal d'un élève qui continue ?

> **Ce qui doit suivre l'élève :**
> **Durée maximale et point de départ :**
> **Besoin ou texte qui le justifie :**
> **Qui valide la reprise, élève par élève :**

### 3.2 Secrétariat : dossier scolaire et examens

- *Aujourd'hui* : état, lien vers Fichiers, validité et note de chaque pièce ; pièces annexes (jugement, notification MDPH, PAP…) ; inscription aux examens ; dispenses d'EPS et aménagements d'épreuve, rangés au service infirmerie (`code 25`, `SERVICE_EXAMEN` ; `docs/DOCUMENTATION_CODE.md`, modules 24 et 25).
- *Pourrait suivre (piste)* : pièces encore valides ; décisions de justice ou notifications MDPH en cours ; aménagements d'épreuve d'un cycle de deux ans.
- *Repart de zéro (piste)* : fiche d'examen et dates limites de l'année ; pièces annuelles (assurance…).
- *Questions* : Quelles pièces restent valables d'une année à l'autre ? Un aménagement vaut-il pour l'examen de fin de cycle ? Qui vérifie qu'une pièce reprise est toujours exacte ?

> **Ce qui doit suivre l'élève :**
> **Durée maximale et point de départ :**
> **Besoin ou texte qui le justifie :**
> **Qui valide la reprise, élève par élève :**

### 3.3 Secrétariat : conseil de discipline

- *Aujourd'hui* : séance, élève, personnes convoquées, délégués, motifs en texte libre, décision, sanction (`code 18`). La table n'entre dans aucune purge.
- *Pourrait suivre (piste)* : la sanction, **jusqu'à son effacement** : les lettres l'annoncent « à l'issue de l'année scolaire suivant celle de la sanction » (`code 18`, `EFFACEMENT_DEFAUT`).
- *Repart de zéro (piste)* : tout ce qui dépasse ce délai.
- *Questions* : Le suivi d'une année à l'autre doit-il servir d'abord à **effacer à temps** ? Qui vérifie l'effacement ?

> **Ce qui doit suivre l'élève :**
> **Durée maximale et point de départ :**
> **Besoin ou texte qui le justifie :**
> **Qui valide la reprise, élève par élève :**

### 3.4 Secrétariat : candidatures aux instances

- *Aujourd'hui* : candidatures (type instances) ; celles des parents sont lues dans le dossier de l'année (`docs/GUIDE_FONCTIONNEL.md`, chapitre 12).
- *Piste* : rien ne suit (élections annuelles). *Question* : le confirmer.

> **Ce qui doit suivre l'élève :**
> **Durée maximale et point de départ :**
> **Besoin ou texte qui le justifie :**
> **Qui valide la reprise, élève par élève :**

### 3.5 Vie scolaire et internat

- *Aujourd'hui* : chambre, remarque en texte libre ; nuits de week-end ; candidature maître au pair ; les autorisations sont relues dans le dossier de l'année (`docs/GUIDE_FONCTIONNEL.md`, chapitre 13).
- *Pourrait suivre (piste)* : éventuellement une remarque durable (à définir).
- *Repart de zéro (piste)* : chambre, week-ends, candidature, autorisations (redemandées chaque année).
- *Questions* : La remarque doit-elle suivre ? Si oui, laquelle et combien de temps ? La chambre est-elle réattribuée chaque année ?

> **Ce qui doit suivre l'élève :**
> **Durée maximale et point de départ :**
> **Besoin ou texte qui le justifie :**
> **Qui valide la reprise, élève par élève :**

### 3.6 CPE

- *Aujourd'hui* : le profil CPE modifie la vie scolaire, les tableaux de travail, les fiches santé et le carnet de l'infirmerie, et lit les données médicales, les besoins particuliers et la situation familiale (`code 17`, `PROFILS_DEFAUT`). Il n'a pas de table propre.
- *Piste* : rien de propre au CPE ne suit ; ce qui relève de la vie scolaire ou de l'infirmerie est traité dans ces parties.
- *Questions* : Le CPE a-t-il besoin de retrouver quelque chose de l'an dernier ? Quoi, et pourquoi ?

> **Ce qui doit suivre l'élève :**
> **Durée maximale et point de départ :**
> **Besoin ou texte qui le justifie :**
> **Qui valide la reprise, élève par élève :**

### 3.7 Intendance

- *Aujourd'hui* : tiers payeur, échéances, commentaire, IBAN, BIC, RIB, mandat ; ajustements des pensions (bourse annuelle, remise maladie, remises de stage, week-ends) ; lots de facturation ; avoirs (`code 13`, `COLS_INT` ; `code 12` ; `code 21`).
- *Pourrait suivre (piste)* : tiers payeur ; mandat de prélèvement encore valable ; avoirs non soldés.
- *Repart de zéro (piste)* : ajustements et remises de l'année ; bourse annuelle ; lots de facturation.
- *Questions* : Le mandat et le tiers payeur doivent-ils être repris ou redemandés ? **Question à l'agent comptable** : les avoirs et les lots de facturation relèvent-ils d'obligations comptables propres (durée, rattachement à l'exercice plutôt qu'à l'élève) ?

> **Ce qui doit suivre l'élève :**
> **Durée maximale et point de départ :**
> **Besoin ou texte qui le justifie :**
> **Qui valide la reprise, élève par élève :**

### 3.8 Infirmerie

- *Aujourd'hui* : fiche santé (antécédents, allergies, traitement, repères santé, PAI, PPS, PAP) ; carnet de bord (notes libres, « particulier ») (`code 19 bis` ; `docs/DOCUMENTATION_CODE.md`, module 19 bis).
- *Pourrait suivre (piste)* : allergies, antécédents, repères santé ; existence d'un PAI ou d'un PPS en cours.
- *Repart de zéro (piste)* : traitement de l'année ; notes du carnet (à discuter).
- *Questions* : Les données de santé doivent-elles suivre, ou être redemandées à la famille chaque année ? Un PAI se renouvelle-t-il chaque année ? Le carnet de bord doit-il suivre l'élève ? Pendant combien de temps ? **Jamais de reprise d'office** pour la santé (partie 4).

> **Ce qui doit suivre l'élève :**
> **Durée maximale et point de départ :**
> **Besoin ou texte qui le justifie :**
> **Qui valide la reprise, élève par élève :**

### 3.9 Enseignants et équipe pédagogique

- *Aujourd'hui* : le profil Enseignant lit les élèves et les statistiques, et modifie les tableaux de travail (`code 17`, `PROFILS_DEFAUT`). Il n'a pas de table propre.
- *Piste* : rien ne suit. « Rien ne doit suivre » est la réponse attendue, sauf besoin précis.
- *Question* : Un besoin pédagogique précis justifie-t-il de retrouver quelque chose de l'an dernier ?

> **Ce qui doit suivre l'élève :**
> **Durée maximale et point de départ :**
> **Besoin ou texte qui le justifie :**
> **Qui valide la reprise, élève par élève :**

### 3.10 Notes entre services et tableaux de travail

- *Aujourd'hui* : notes en texte libre, éventuellement rattachées à un élève (`code 26`) ; une valeur par élève et par colonne de tableau (`code 08`).
- *Piste* : rien ne suit (une note est un échange ponctuel ; un tableau sert à une tâche).
- *Questions* : Une note rattachée à un élève doit-elle le suivre ? Un tableau de travail sert-il d'une année à l'autre ? Si oui, lequel et pourquoi ?

> **Ce qui doit suivre l'élève :**
> **Durée maximale et point de départ :**
> **Besoin ou texte qui le justifie :**
> **Qui valide la reprise, élève par élève :**

### 3.11 Statistiques et Direction

- *Aujourd'hui* : effectifs passés en nombres, sans nom (partie 2.5) ; la Direction lit les tables des autres services (`code 17`, `PROFILS_DEFAUT`).
- *Piste* : aucun rapprochement nominatif n'est utile aux statistiques.
- *Question* : La Direction a-t-elle des besoins propres (suivi de parcours, orientation) ?

> **Ce qui doit suivre l'élève :**
> **Durée maximale et point de départ :**
> **Besoin ou texte qui le justifie :**
> **Qui valide la reprise, élève par élève :**

---

## 4. Risques et garde-fous

Les colonnes « Gravité » et « Vraisemblance » sont à apprécier par le DPO, pour préparer une éventuelle analyse d'impact.

| Risque | Pourquoi | Garde-fou possible | Gravité | Vraisemblance |
|---|---|---|---|---|
| **Mauvais rapprochement** : données d'un élève reportées sur un autre (santé, justice, sanction) | homonymes nés le même jour ; ressemblance de nom acceptée sans vérifier qu'elle est unique ; ordre des lignes (partie 2.1, annexe A) | validation par une personne, élève par élève ; motif affiché ; refus en cas d'ambiguïté ; retour arrière ; jamais de reprise d'office pour la santé | à apprécier | à apprécier |
| **Exposition d'un identifiant national** | la valeur « RNIE » est déjà lisible par l'Enseignant dans la clé des élèves sans dossier, et l'INE par la colonne du formulaire si elle est reliée (partie 2.2) | droit réservé pour l'INE et l'INA ; pas d'INE dans les exports, courriers, tableaux de travail ; pas d'INE dans la clé des élèves sans dossier | à apprécier | à apprécier |
| **Clé de repli identifiante** | à défaut d'INE, la clé est faite du nom, du prénom et de la date de naissance (`code 09`, `cleFreg`) ; l'option 2 repose aussi sur ces données | même protection que l'INE | à apprécier | à apprécier |
| **Durée de conservation allongée** | faire suivre une donnée la garde au-delà de l'année ; les clés « F:… » et les données des élèves sans dossier (numéro négatif, santé comprise) ne sont déjà jamais purgées (partie 2.3) | liste fermée de ce qui suit, avec une durée pour chaque donnée ; purge de ce qui ne suit pas, y compris les numéros négatifs ; durées validées par le DPO | à apprécier | à apprécier |
| **Données d'un mineur conservées à l'âge adulte** | un suivi sur plusieurs années conduit souvent l'élève jusqu'à sa majorité, en BTS notamment | borne générale (sortie définitive + délai) ; information de l'élève à sa majorité ; reprise de ce qui avait été recueilli auprès des responsables | à apprécier | à apprécier |
| **Détournement de finalité ou profilage pluriannuel** | un historique sur plusieurs années (sanctions, santé, remarques) pourrait servir à autre chose qu'à éviter les ressaisies | liste fermée ; interdiction de faire suivre les sanctions au-delà de leur effacement et les notes libres | à apprécier | à apprécier |
| **Données reprises devenues fausses** | une situation change (allergie, tiers payeur, jugement) | reprise proposée, jamais imposée ; date de la donnée d'origine affichée ; vérification par le service | à apprécier | à apprécier |
| **Copies hors du document** | corbeille, sauvegardes, historique de Grist gardent les identifiants (partie 2.2) | P82 (plus de nouvelle copie de l'import) ; purge des copies déjà présentes ; consignes de sauvegarde ; procédure sur l'historique | à apprécier | à apprécier |
| **Dépendance au réglage d'OTP** | selon le réglage, l'ancien dossier quitte la source ou y reste (partie 2.4) | décrire et fixer le réglage d'OTP au changement d'année avant tout développement | à apprécier | à apprécier |
| **Tables d'une nouvelle démarche non protégées** | santé et IBAN lisibles et modifiables par tous les Éditeurs tant que leurs règles ne sont pas saisies (partie 2.4) | saisir les règles avant la première synchronisation ; ajouter cette étape à la liste du changement d'année | à apprécier | à apprécier |
| **Effet sur la traçabilité** | un rapprochement relie deux années de données d'un mineur | journal du rapprochement (qui, quand, sur quel motif) | à apprécier | à apprécier |

---

## 5. Les options

Les options ne s'excluent pas toutes. **Aucune n'est choisie** : le choix suivra l'avis du DPO.

### Option 0 — Renoncer

Ne rien relier d'une année à l'autre. Chaque service ressaisit ce qui est utile à partir du nouveau dossier.

- *Avantages* : aucun identifiant national de plus, aucune donnée gardée au-delà de l'année.
- *Inconvénients* : ressaisies ; risque que les anciennes données d'un élève réinscrit restent sans limite si personne ne purge, ou soient purgées alors qu'elles servaient.
- *Reste à décider même dans ce cas* : que faire de l'INE et de l'INA déjà présents (partie 2.2) ; durées de conservation des données d'une année.

### Option 1 — INE seulement pour l'année en cours

Se servir de l'INE (ou de l'INA) comme **clé de rapprochement prioritaire entre FREGATA et le dossier de l'année**, avant le nom et la date de naissance, sans aucun lien avec les années passées.

- *Ce qui changerait* : aujourd'hui, l'INE n'est gardé que dans l'export FREGATA, jusqu'à l'import suivant, et le rapprochement ne s'en sert pas. Avec cette option, l'INE serait (ou non, à décider) copié sur le dossier de l'année, et effacé à une date à fixer.
- *Avantages* : rapprochements plus sûrs (homonymes) ; aucune donnée ne suit l'élève d'une année à l'autre.
- *Inconvénients* : ne règle pas le « tout repart de zéro » ; suppose que le dossier porte l'INE (question du formulaire) ou que la clé soit gardée à part pendant l'année.
- *Conditions* : INE protégé par un droit réservé ; effacé à la fin de l'année.

### Option 2 — Suivi d'une année à l'autre sans INE

Au changement d'année, proposer un rapprochement « élèves déjà présents l'an dernier » fondé sur les réponses du formulaire (réinscription, classe de l'an dernier), le nom et la date de naissance, validé élève par élève ; puis reprendre une **liste fermée** de données.

- *Avantages* : n'introduit pas d'identifiant national.
- *Inconvénients* : moins sûr pour les homonymes ; la clé reste identifiante (nom, prénom, date de naissance) ; même question de durée pour les données qui suivent.

### Option 2 bis — Numéro du dossier de l'an dernier

Demander, dans le formulaire de réinscription, le numéro du dossier de l'an dernier (ou utiliser une fonction équivalente de Démarche Numérique qui relierait les dossiers : **à vérifier**), avec validation par une personne.

- *Avantages* : aucun identifiant national ; plus simple que l'option 2.
- *Inconvénients* : réponse de la famille parfois absente ou erronée ; même question de durée pour les données qui suivent.

### Option 3 — Suivi d'une année à l'autre avec INE

La proposition P136 : garder l'INE dès qu'un import FREGATA le donne, rattaché au dossier ; s'en servir pour proposer le rapprochement avec l'an dernier, validé par une personne ; reprendre la liste fermée de données issue de la partie 3 (`docs/PROPOSITIONS.md`, P136 « Proposition »).

- *Avantages* : rapprochement le plus sûr ; reprise des seules données utiles.
- *Inconvénients* : identifiant national gardé d'une année à l'autre ; base légale et durée à établir.
- *Conditions minimales* : base légale confirmée par le DPO ; droit réservé ; INE exclu des exports ; validation humaine ; retour arrière ; journal ; durée maximale pour chaque donnée qui suit.

### Mesure commune à toutes les options

Quelle que soit l'option, se poser la question de la protection de l'INE et de l'INA **déjà présents** (partie 2.2), et de la purge des données des élèves sans dossier (partie 2.3). Ces mesures demanderaient elles aussi du code ou des règles Grist : elles ne sont pas programmées avant l'avis du DPO.

---

## 6. Questions au DPO

Ces questions ne sont posées qu'ici. Le dossier `docs/DOSSIER_DPO.md` y renvoie.

1. **Base légale et finalité.**
   - 1a. Le texte qui encadre l'INE (à identifier par le DPO) autorise-t-il un établissement à l'enregistrer dans son propre outil et à s'en servir comme clé de rapprochement ?
   - 1b. Si cet usage n'est pas prévu par ce texte, est-il compatible avec la finalité pour laquelle l'INE est attribué ?
   - 1c. Même question pour l'INA, une fois sa nature vérifiée (partie 7, étape 2).
2. **Suivi d'une année à l'autre.** Peut-on se servir de l'INE pour relier un élève d'une année à l'autre ? Si oui, à quelles conditions ?
3. **Données qui suivent.** Quelles données peuvent suivre l'élève (au vu des réponses des services, partie 3), et pendant combien de temps ? Les données de santé peuvent-elles suivre, ou doivent-elles être redemandées chaque année ?
4. **Bornes.** Tout ce qui suit l'élève doit-il être effacé au plus tard à sa sortie définitive de l'établissement, plus un délai à fixer ? À sa majorité, faut-il l'informer, et reprendre ce qui avait été recueilli auprès de ses responsables ? Que faire d'un élève qui revient après une interruption, ou d'un redoublant ?
5. **Formulaire.** Le formulaire d'inscription doit-il demander l'INE aux familles ? Si oui, avec quelle mention d'information ?
6. **Option.** Parmi les options de la partie 5, laquelle vous paraît acceptable, et avec quels garde-fous ?

Questions posées dans le dossier, à ne pas reposer ici :

- protection immédiate de l'INE et de l'INA déjà présents, y compris la clé des élèves sans dossier lisible par l'Enseignant : `docs/DOSSIER_DPO.md`, question **B7** ;
- dernier export FREGATA gardé jusqu'à l'import suivant : question **Q14** ;
- analyse d'impact, y compris le point de savoir si l'option retenue demande une AIPD distincte : question **B2**.

---

## 7. La suite

1. **Les services** remplissent les quatre champs de chaque sous-partie de la partie 3 ; l'agent comptable répond pour les avoirs et les lots de facturation.
2. **L'établissement** vérifie sur un export réel ce que contiennent « RNIE » et « INA reçu », et si le formulaire réel a une question INE, sans rien recopier dans le dépôt.
3. **L'établissement** décrit le réglage d'OTP au changement d'année (même démarche ou non, filtres) et la façon dont les règles des tables d'une nouvelle démarche seront saisies.
4. **Le propriétaire** relit cette étude et `docs/DOSSIER_DPO.md`, puis les envoie au DPO.
5. **Le DPO** rend son avis.
6. **Ensuite seulement**, une proposition de développement est écrite, selon l'option retenue, puis soumise au propriétaire.

**Rien n'est programmé avant l'avis du DPO** (`docs/DECISIONS.md`, 8 décembre 2026, P136).

---

## Annexe A : détail du rapprochement actuel

Pour chaque ligne de l'export FREGATA, dans l'ordre des lignes, le widget cherche le dossier correspondant (`code 09`, `rapprocher`, `similarite`) :

1. nom et date de naissance (à défaut, nom de naissance FREGATA et date) ;
2. prénom et date de naissance ;
3. nom et prénom, sans date ;
4. à défaut, parmi les dossiers de même date de naissance, le nom et le prénom les plus ressemblants, si la ressemblance atteint 60 %.

Points à connaître :

- **Ni l'INE, ni l'INA, ni le numéro de dossier n'interviennent** : FREGATA ne connaît pas le numéro de dossier, et un dossier ne porte pas d'INE (sauf si le formulaire le demande).
- Aux étapes 1 à 3, une clé ne sert que si elle désigne un seul dossier encore libre : deux homonymes nés le même jour passent à l'étape suivante.
- À l'étape 4, le meilleur score est pris **sans vérifier qu'il est le seul** au-dessus du seuil.
- Le résultat dépend de **l'ordre des lignes de l'import à toutes les étapes** : un dossier déjà pris n'est plus proposé.
- Le résultat est recalculé dès que les données changent ; il est gardé seulement en mémoire du navigateur, **jamais écrit dans Grist** (`code 09`, `calculerAnomalies`, mémoire `_anomalies`, P77).
- **Rien n'est écrit sans clic** : chaque correction ou décision est validée par une personne, le motif du rapprochement est affiché, et une sortie rapprochée seulement par ressemblance se traite un par un (`code 09`, `calculerAnomalies`, `douteMvt`, `appliquerMouvementsFregata` ; `docs/GUIDE_FONCTIONNEL.md`, chapitre 11).
- Une décision sur un écart est gardée sous une clé qui contient le numéro de dossier : elle ne vaut que pour l'année (`code 09`, `cleAnomalie`).

---

## Annexe B : sources

Code lu dans la version publiée alpha 0.73.12 (`git show 62bb5ea:<fichier>`) ; documentation du commit `75021d8`.

| Abréviation | Fichier |
|---|---|
| code 01 | `src/js/01_section_01_correspondance_avec_les_colonnes.js` (`COL`) |
| code 05 ter | `src/js/05_section_05c_corrections_et_suivi.js` (`COLS_CORRIGIBLES`, `brutComplet`) |
| code 07 | `src/js/07_section_07_statistiques.js` (`effectifs_historiques`, `effectifs_octobre_classes`) |
| code 08 | `src/js/08_section_08_tableaux_de_travail_stockage.js` (`majSourcesForm`) |
| code 09 | `src/js/09_section_09_synchronisation_fregata.js` (`ENTETES_FREGATA`, `EXCLUS_FREG`, `cleFreg`, `rapprocher`, `similarite`, `calculerAnomalies`, `cleAnomalie`, `decider`, `integrerEleve`, `prochainNumeroHors`, `retirerHors`, `importerFregata`) |
| code 11 | `src/js/11_section_11_tarifs_remises_de_stage.js` (`moduleConcerne`) |
| code 12 | `src/js/12_section_12_pensions_calcul_eleve_par.js` |
| code 13 | `src/js/13_section_13_donnees_d_intendance_par.js` (`COLS_INT`) |
| code 17 | `src/js/17_section_17_profils_droits_et_administration.js` (`PROFILS_DEFAUT`, `REGLES`) |
| code 17 bis | `src/js/17_section_17b_administration_reglages.js` (`ongletAnnee`, `dossiersVivants`, `calculerPurges`) |
| code 18 | `src/js/18_section_18_secretariat_conseil_de_discipline.js` (`EFFACEMENT_DEFAUT`) |
| code 19 bis | `src/js/19_section_19b_infirmerie.js` |
| code 20 | `src/js/20_section_20_outils_transverses_chargement_par.js` (`TABLES_DU_WIDGET`, `TABLES_PAR_DOSSIER`, `JOURS_CORBEILLE`, `sauvegarder`) |
| code 21 | `src/js/21_section_21_pensions_avoirs_sur_les.js` |
| code 23 | `src/js/23_section_23_secretariat_publipostage_libre_certificats.js` (`champsFormCourrier`) |
| code 25 | `src/js/25_section_25_examens.js` (`SERVICE_EXAMEN`) |
| code 26 | `src/js/26_section_26_notes.js` |
| code 28 | `src/js/28_section_28_formulaire.js` (entrées `ine` et `inscription`, `partageable`) |

Documents : `docs/PROPOSITIONS.md` (P77, P82, P136), `docs/DECISIONS.md` (8 décembre 2026), `docs/GUIDE_FONCTIONNEL.md` (chapitres 2, 8 à 13, 17 à 19), `docs/DOCUMENTATION_CODE.md` (« Dictionnaire des tables », module 19 bis), `docs/DOSSIER_DPO.md`.
