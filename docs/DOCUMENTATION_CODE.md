# Documentation du code — widget Gestion des élèves (IBR)

Version décrite : alpha 0.73.3 (lots de sécurité 1 à 4), complétée jusqu'à l'alpha 0.73.9 (propositions P1 à P94), puis par la réorganisation du code de l'alpha 0.73.10 (propositions P95 à P119, sans changement de comportement), les suites du lot 5 de l'alpha 0.73.11 (propositions P120 à P129) les remarques du propriétaire de l'alpha 0.73.12 (propositions P130, P132 à P134, P137 à P141) et les décisions du 8 décembre 2026, préparées pour l'alpha 0.73.13 · mise à jour du 8 décembre 2026 · à tenir à jour à chaque version

> Les sources portent le numéro de la dernière publication d'essai dans `VERSION_WIDGET` (module 01), seul endroit où il s'écrit depuis P95 ; `package.json` reste en `0.73.0-alpha`. Les chapitres par module décrivent les fichiers tels qu'ils étaient lors de leur lecture (2 et 3 décembre 2026), complétés des changements des lots 2, 3 et 4 (`git log` et `git diff a4228cd -- src/js`), des propositions P1 à P94, puis remis à jour module par module après la réorganisation P95 à P119 (`git diff c93f42e`) après les suites du lot 5, P120 à P129 (`git diff 864a66b`), après les remarques du propriétaire, P130 à P141 (`git diff 888a698`), et après les décisions du 8 décembre 2026 (`git diff 62bb5ea`) : 40 fichiers, noms et contenus de l'état du 8 décembre 2026. Les décisions de l'établissement pilote que le code applique sont consignées dans `docs/DECISIONS.md`.

## À qui s'adresse ce document

- À la personne qui reprend ou corrige le code du widget « Gestion des élèves » (identité « Interface Beau Regard », IBR) : où se trouve chaque fonction, quelles tables elle lit et écrit, quels formats JSON sont rangés dans les cellules, quels points sont délicats.
- À l'administrateur d'un établissement qui veut comprendre ce que le widget attend du document Grist (tables, règles d'accès avancées, profils) avant de l'installer. À compléter : qui est l'administrateur dans chaque établissement et comment il est désigné ; le code ne connaît que le « propriétaire » du document et le profil « Administrateur ».
- Au délégué à la protection des données, pour le dictionnaire des tables et le modèle de sécurité.

Ce document ne décrit pas l'utilisation écran par écran (c'est l'objet du guide d'utilisation), ni l'historique des versions, que le `README.md` du dépôt tient à jour version par version (alpha 0.67 à 0.72), puis `docs/NOTE_VERSION_0.73.md` pour chaque publication d'essai de l'alpha 0.73 (règles à ressaisir et contrôles). Il ne décrit pas non plus les outils extérieurs au dépôt :

- Démarche Numérique (anciennement Démarches Simplifiées) : le formulaire d'inscription. Les écrans emploient un seul nom, rangé dans les constantes `SERVICE_INSCRIPTION` (« Démarche Numérique ») et `SERVICE_COURT` (« DN ») du module 01 ; les noms internes du code gardent les anciennes abréviations « DS » et « DM ». À compléter : organisation de la démarche n°143979 de l'établissement pilote et des démarches des autres établissements.
- Le widget « OTP » (One Trick Pony), qui recopie les dossiers dans les tables `Demarche_<numéro>_champs`, `_dossiers`, `_demandeurs`, `_instructeurs` et `Sync_metadata`. À compléter : fonctionnement, fréquence et déclenchement de la synchronisation, description complète de ces tables. Le widget IBR ne fait que les lire.
- Le service « Fichiers », où sont rangées les pièces numérisées ; le widget ne garde que des liens de partage (module 24). À compléter : organisation du dossier sur Fichiers et attribution des droits d'accès.

## Architecture d'ensemble

### Un widget personnalisé dans une iframe Grist

Le widget est un « Custom Widget » de Grist installé par une adresse (URL personnalisée) : **https://juliancoline.github.io/IBR/** (décision du 3 décembre 2026, `docs/DECISIONS.md`). GitHub Pages publie la branche `main`, dossier racine : la page servie est `index.html`, produite par `construire.js`, qui reprend `src/widget.html` (structure de la page et styles) et charge `dist/widget_eleves_JS.js` (assemblage des 40 modules : 31 modules numérotés de 00 à 30, plus les modules « bis » et « ter » créés par la réorganisation de l'alpha 0.73.9). Le fichier `.nojekyll` empêche GitHub Pages de transformer le dépôt. C'est la seule installation : l'ancienne installation de secours (code collé dans le « Custom Widget Builder » de Grist) est retirée. Grist affiche le widget dans une iframe et lui transmet les lignes de la table choisie comme source dans le panneau de droite : `Demarche_<numéro>_champs`, une ligne par dossier d'inscription.

La page `index.html` charge `https://docs.getgrist.com/grist-plugin-api.js` avant le code du widget. Au démarrage (module 30), si l'objet `grist` n'existe pas (chargement interrompu), le widget redemande ce fichier, puis appelle `grist.ready({ requiredAccess: 'full', allowSelectBy: true })` : il demande l'accès complet au document. Sans données reçues au bout de 6 secondes, il affiche l'écran « Aucun dossier reçu » (`aideSource`).

API de Grist utilisées par le code (relevé par `grep` dans `src/js/`) :

| Appel | Usage |
|---|---|
| `grist.ready` | une fois, au démarrage (module 30) |
| `grist.onRecords` | réception des dossiers de la table source, au démarrage puis après chaque synchronisation (module 30) |
| `grist.onRecord` | ligne sélectionnée dans Grist, qui ouvre la fiche correspondante (`choisir`, module 06) |
| `grist.setCursorPos` | un appel : un élève choisi dans une liste du widget est aussi sélectionné dans Grist (`choisir`, module 06) |
| `grist.fetchSelectedTable` | un appel, dans le bouton « Vérifier de nouveau » des premiers pas guidés (module 29) ; le résultat n'est pas utilisé |
| `grist.getSelectedTableId` (à défaut `grist.selectedTable.getTableId`) | un appel au démarrage (`tableSourceWidget`, module 30) : nom de la table source, d'où le numéro de démarche est tiré quand ni le réglage de l'année ni `Sync_metadata` ne le donnent (alpha 0.73.8) ; 2 secondes d'attente au plus, API absente ou en erreur : nom vide |
| `grist.docApi.fetchTable` | toutes les lectures de tables (une soixantaine d'appels, dont les tables système `_grist_ACLResources`, `_grist_ACLRules` pour vérifier les règles d'accès, et depuis l'alpha 0.73.12 `_grist_Tables` et `_grist_Tables_column`, lues seulement quand l'annulation d'une création trouve une colonne non envoyée remplie, P140) |
| `grist.docApi.listTables` | un seul appel, dans `listerTables` (module 02), dont le résultat est gardé 10 secondes |
| `grist.docApi.applyUserActions` | quatre appels seulement : deux dans `appliquerActions` (module 02), deux dans `executerSuivi` (module 20). Toute écriture du widget passe donc par `appliquerActions`. |

Bibliothèques hébergées avec le widget dans le dossier `lib/` du dépôt (depuis l'alpha 0.73.5 ; plus aucune requête vers cdnjs ni jsDelivr) et chargées à la demande : jsPDF 4.2.1 et jspdf-autotable 5.0.9 (module 14), pdf.js 6.5.438 (module 14 bis depuis P116, aperçus PDF), SheetJS `xlsx` 0.18.5 (module 08, écriture seule). Chaque fichier est vérifié par son empreinte sha384 (`EMPREINTES_LIB`, calculée par `construire.js`) ; provenance, licences et choix des versions : `lib/LISEZ-MOI.txt`. Chaque bibliothèque est rangée dans un dossier qui porte sa version (`lib/jspdf/4.2.1/…`, `lib/pdfjs/6.5.438/…`) et un fichier publié n'est **jamais remplacé ni supprimé** : une page ou un code restés en cache (empreintes anciennes) trouvent toujours leurs fichiers. `construire.js` refuse une bibliothèque hors d'un dossier de version ; `npm run verifier` refuse qu'un fichier de `lib/` déjà publié sur `origin/main` ait disparu ou changé. Les polices Marianne (DSFR 1.12.1) et Albert Sans (@fontsource 5.1.0) sont dans `lib/polices/`. Seul hôte extérieur restant : `docs.getgrist.com` (API de Grist).

### Un seul fichier JavaScript assemblé

Le widget est livré en un seul fichier JavaScript (la page `index.html` en charge un seul). `construire.js` lit les fichiers de `src/js/` dont le nom commence par deux chiffres, les trie par nom, les met bout à bout sans séparateur, vérifie la syntaxe (`new Function`) et écrit `dist/widget_eleves_JS.js` ; il écrit enfin la page complète `index.html` à la racine du dépôt (corps repris de `src/widget.html` ; depuis l'alpha 0.73.11, le script et les polices y sont désignés par leur adresse publiée complète, `https://juliancoline.github.io/IBR/dist/widget_eleves_JS.js` et `…/IBR/lib/polices/…`, tirée de `ADRESSE_PUBLIQUE_LIB` : voir P125 dans le modèle de sécurité) et `dist/index.html` (même page avec des adresses relatives, `widget_eleves_JS.js` et `../lib/`, pour un essai local). Pour essayer sur le poste le code qu'on vient de construire, il faut donc ouvrir `dist/index.html` : `index.html` charge le widget publié. Le numéro de version est lu dans la constante `VERSION_WIDGET` du module 01, seule source depuis P95 : `construire.js` exige qu'elle soit déclarée une seule fois, en début de ligne, sous la forme « alpha 0.73.10 » (ou « v50.8 ») ; il remplace la marque `{VERSION_WIDGET}` de la première ligne de `src/js/00_en_tete.js` et de `src/widget.html` par ce numéro ; il s'arrête si une autre mention « Gestion des élèves <version> » des sources ne concorde pas, ou si la première ligne de `README.md` ou de `LISEZ-MOI.txt` annonce une autre série (« alpha 0.73 » pour « alpha 0.73.10 »). Le numéro est affiché à la fin de la construction, mis dans le titre de la page et ajouté à l'adresse du script (`?v=alpha-0.73.10`) : à chaque version, le navigateur recharge le code au lieu de garder l'ancien en cache.

Depuis l'alpha 0.73.5, `construire.js` fait aussi trois choses de sécurité : il calcule les empreintes des fichiers de `lib/` et les écrit dans `EMPREINTES_LIB` (voir la section suivante) ; il écrit une balise Content-Security-Policy en tête de `index.html` et de `dist/index.html` ; il refuse de construire si les sources contiennent ce que cette politique bloquerait (gestionnaire `onclick="…"`, `eval`, `new Function`, `setTimeout('texte')`, adresse `javascript:`, `<script>` en ligne) ou une adresse cdnjs ou jsDelivr. Depuis l'alpha 0.73.7, la politique autorise `eval` (`'unsafe-eval'`), exigé par la bibliothèque de Grist ; les sources du widget, elles, n'en contiennent toujours pas, et ce contrôle reste en place.

Il n'y a ni `import` ni `export` : toutes les constantes, variables et fonctions de premier niveau sont globales et partagées entre modules.

### Bibliothèques hébergées (`lib/`), empreintes et mise à jour (alpha 0.73.5)

**Ce qu'il y a dans `lib/`** (détail, provenance et licences : `lib/LISEZ-MOI.txt`) :

| Chemin | Contenu | Chargé par |
|---|---|---|
| `jspdf/4.2.1/jspdf.umd.min.js` | jsPDF 4.2.1 (MIT) | `chargerJsPDF` (module 14) |
| `jspdf-autotable/5.0.9/jspdf.plugin.autotable.min.js` | autoTable 5.0.9 (MIT) | `chargerJsPDF` (module 14) |
| `pdfjs/6.5.438/pdf.min.js`, `pdf.worker.min.js` | pdf.js 6.5.438 « legacy » (Apache 2.0) : copies de `legacy/build/*.min.mjs`, renommées en `.js` pour que tout serveur les envoie avec le bon type | `chargerPdfJs` (module 14 bis) : le premier par `<script type="module">`, le second par `fichierLibVerifie` puis lancé depuis un blob |
| `xlsx/0.18.5/xlsx.full.min.js` | SheetJS 0.18.5 (Apache 2.0), écriture seule | `excelTableau` (module 08) |
| `polices/` | Marianne (5 graisses, DSFR 1.12.1) et Albert Sans (500, 600, 800, OFL) | `@font-face` de `src/widget.html` |
| `polices/noto-sans/2.015/NotoSans-*.ttf` | Police complète des PDF (alpha 0.73.11, P120) : Noto Sans 2.015 (OFL) réduite aux alphabets latin (étendu), grec et cyrillique, quatre styles (normal, gras, italique, gras italique) ; sous-ensemble fait avec fontTools, commande et empreintes sha256 dans `lib/LISEZ-MOI.txt` | `chargerPolicePDF` (module 14), par `fichierLibVerifie`, seulement quand un PDF en a besoin |

Chaque dossier porte la licence de son fichier. `.gitattributes` déclare ces fichiers binaires (`lib/**/*.js -text -diff`, `*.woff2 binary`, et depuis l'alpha 0.73.11 `*.ttf binary`) : une conversion des fins de ligne sous Windows changerait l'empreinte.

**Comment le widget les charge** (module 14) :

- `chargerLib(chemin, { module })` pose une balise `<script>` avec `integrity` (empreinte sha384), `crossorigin="anonymous"` et `referrerpolicy="no-referrer"`. Le navigateur refuse un fichier dont l'empreinte diffère. Chaque chemin n'est chargé qu'une fois par session.
- `fichierLibVerifie(chemin)` fait un `fetch` avec la même vérification (option `integrity`, sans cookie ni référent) et rend un `Blob` : c'est ainsi que le worker de pdf.js est lancé.
- `ADRESSE_LIB` : `lib/` à côté du script quand le widget est servi par une adresse (`index.html`, `dist/index.html`) ; sinon `ADRESSE_PUBLIQUE_LIB` = `https://juliancoline.github.io/IBR/lib/` (adresse du script illisible : banc jsdom, qui exécute le code sans balise `<script>`). Depuis l'alpha 0.73.11 (P125), `construire.js` tire aussi de `ADRESSE_PUBLIQUE_LIB` les dossiers autorisés par la Content-Security-Policy de `index.html` et les adresses complètes du script et des polices de cette page : c'est la seule constante à changer si le widget est publié ailleurs. Comme le script de `index.html` porte l'adresse complète, `ADRESSE_LIB` y vaut toujours `https://juliancoline.github.io/IBR/lib/`, quelle que soit l'adresse à laquelle la page a été ouverte (autre casse, `…/IBR/index.html`).
- `EMPREINTES_LIB` vaut `{/* EMPREINTES_LIB : rempli par construire.js */}` dans les sources : **les empreintes ne sont jamais tapées à la main**.

**Ce que fait `construire.js`** :

- il relève chaque chemin littéral passé à `chargerLib('…')` ou `fichierLibVerifie('…')`, échoue si le fichier manque, s'il n'a pas de `LICEN[CS]E*` dans son dossier ou s'il n'est pas rangé dans un dossier de version, calcule son empreinte sha384 et remplit `EMPREINTES_LIB` ;
- il vérifie chaque `url(lib/…)` de `widget.html` et réécrit les polices selon la page : `url(lib/…)` dans `index.html`, `url(../lib/…)` dans `dist/index.html` ;
- il refuse toute mention de `cdnjs.cloudflare.com` ou `cdn.jsdelivr.net` dans `src/` ;
- il écrit la Content-Security-Policy en tête des deux pages complètes et refuse ce qu'elle bloquerait (voir « Content-Security-Policy de la page » dans le modèle de sécurité).

**Règle d'or** : un fichier de `lib/` publié sur `main` n'est jamais remplacé ni supprimé. Une page ou un code restés en cache (navigateur, GitHub Pages) gardent leurs anciennes empreintes. Si le fichier changeait à la même adresse, ces postes n'auraient plus de PDF. `npm run verifier` refuse donc qu'un fichier de `lib/` présent sur `origin/main` ait disparu ou changé (fichiers `.js`, `.woff2` et, depuis l'alpha 0.73.11, `.ttf`). Les polices de l'écran (`*.woff2`) n'ont pas d'empreinte : elles peuvent rester à la même adresse. La police complète des PDF (`lib/polices/noto-sans/<version>/`) a une empreinte (sha384 dans `EMPREINTES_LIB`) et suit la règle des bibliothèques ; `npm run verifier` contrôle en plus que chacun de ses fichiers a l'empreinte sha256 notée dans `lib/LISEZ-MOI.txt`, un dossier de version et sa licence.

**Mettre à jour une bibliothèque** (procédure complète dans `lib/LISEZ-MOI.txt`) :

1. `npm pack <paquet>@<version>`, extraire l'archive ;
2. recopier le fichier et sa licence dans un **nouveau** dossier `lib/<nom>/<nouvelle version>/` (garder l'ancien) ;
3. changer le chemin dans le code (`chargerLib('…')` ou `fichierLibVerifie('…')`) et dans `ORIGINE` de `banc/verifier_lib.js` ;
4. mettre la même version dans `devDependencies` de `package.json`, puis `npm install` (met `package-lock.json` d'accord) ;
5. `node construire.js` (nouvelles empreintes), `npm run verifier` (fichier identique au paquet npm, empreintes à jour, anciens fichiers publiés intacts) ;
6. relire les appels du widget à cette bibliothèque (options de jsPDF et d'autoTable, crochets `didParseCell` et `didDrawCell`, `lastAutoTable.finalY`), puis `npm test`, `t25` et `npm run test:navigateur` ;
7. un ancien dossier de version ne se retire que plus tard, quand plus aucun poste ne peut avoir l'ancien code en cache, et en adaptant le contrôle de `npm run verifier` : procédure du ménage futur (P128) dans `lib/LISEZ-MOI.txt`, « Ménage futur des anciens dossiers de version ». Rien n'est retiré à l'alpha 0.73.11.

SheetJS : les versions corrigées (0.19.3 et plus, conseillé 0.20.3) ne sont publiées que sur `https://cdn.sheetjs.com`, pas sur npm. Le passage à 0.20.3 (P121) n'est pas fait à l'alpha 0.73.11 : ce site était injoignable depuis le poste de travail ; la procédure, avec l'adaptation de `banc/verifier_lib.js` à un paquet qui ne vient pas du registre npm, est dans `lib/LISEZ-MOI.txt`. La 0.18.5 garde deux failles (CVE-2023-30533, CVE-2024-22363) qui ne touchent que `XLSX.read` et `readFile`. Le widget n'appelle que `book_new`, `aoa_to_sheet`, `book_append_sheet` et `writeFile` ; `t25` vérifie qu'aucun appel de lecture n'existe. **N'ajoute jamais de lecture de classeur avec cette version.**

**Modules touchés par le lot 5 (alpha 0.73.5)** :

- module 02 : `celluleCSV`, `texteCSV` (cellules CSV neutralisées), `adresseMailSure`, `listeMailsSures`, `hrefMailto`, `lienMail` (adresses de courriel contrôlées) ;
- module 08 : `exporterCSV` passe par `telechargerCSV` ; SheetJS chargé depuis `lib/` ;
- module 10 : `urlBnumValide`, `urlBnum`, `hoteBnum` (webmail en https seulement, hôte affiché), `destinatairesDefaut` (destinataires par personne, champ `parPersonne` du réglage « messagerie »), `mailsLien`, paramètre `bcc` de `lienBnum` et `lienMailto` ;
- module 13 : `csvIntendanceObsolete` passe par `texteCSV` ;
- module 14 : `chargerLib`, `fichierLibVerifie`, `ADRESSE_LIB`, `EMPREINTES_LIB` ; `chargerJsPDF` neutralise `loadFile` et `loadImageFile` de jsPDF ;
- module 18 : `DATA_IMAGE`, `LOGO_MAX`, `imageSure`, `normImage`, `logosRefuses`, `AVIS_LOGO_REFUSE`, `logoChoisi` (logos : images `data:` seulement) ;
- module 19 : la fiche santé n'a plus d'attribut `onsubmit` ;
- module 20 : paragraphe « Sites contactés par le widget » et note sur l'apostrophe des CSV (onglet Données et RGPD) ;
- module 22 (module 14 bis depuis P116) : `chargerPdfJs` (pdf.js 6, worker vérifié lancé depuis un blob, partagé), logos repassés par `logosSurs`, limite de 400 Ko ;
- module 23 : publipostage avec adresses filtrées, `bcc`, hôte du webmail affiché ;
- module 30 : écouteur `submit` sur tout le document.

### Ordre des modules et pourquoi il compte

- L'ordre est celui du **nom de fichier** (tri par nom, motif `NN_….js` de `construire.js`). Depuis l'alpha 0.73.10 (P96), le numéro de section écrit dans le commentaire de tête vaut le rang du fichier, de 01 à 30. Un module « bis » (`02_section_02b_graphiques.js`, `03_section_03b_…`, `05_section_05b_aide.js`, `13_section_13b_lettres.js`, `14_section_14b_…`, `17_section_17b_…`, `19_section_19b_…`, `29_section_29b_…`) garde le rang du module qui le précède et se range juste après lui (« _ » se trie avant « b ») ; son commentaire de tête porte « N bis. », que `decouper.js` reconnaît. Un module « ter » (`05_section_05c_corrections_et_suivi.js`, P114) se range après le « bis » (« c » après « b ») ; son commentaire de tête porte « N ter. ».
- Les déclarations `function` sont remontées en tête du script assemblé : une fonction peut être appelée depuis n'importe quel module, à condition que l'appel ait lieu au moment de l'exécution (clic, affichage).
- Une constante (`const`, `let`) n'existe qu'une fois son module exécuté : une constante **évaluée au chargement** ne peut citer qu'une constante d'un module de numéro inférieur. Plusieurs modules lisent des constantes définies plus loin, mais toujours à l'intérieur de fonctions appelées après le chargement complet.
- Le module 04 branche des écouteurs sur la barre et pose la surveillance de `#vue` (`surveillerVue`, la seule depuis P94) dès le chargement ; le module 30, en dernier, branche les écouteurs généraux et lance `demarrer()` : tout le reste doit donc être chargé avant lui.
- L'application du profil à chaque page (`avecProfil`, qui enveloppe chaque fonction `vueXxx`, `appliquerProfil` et `rendre`) est au module 29 bis (P115), après toutes les pages et juste avant la connexion à Grist (module 30, qui démarre le widget) : il enveloppe les pages du registre des pages qui le demandent (P119), puis la fiche élève et la fiche santé. Les onglets de la fiche élève (`PANNEAUX`, module 06) appellent eux-mêmes les réponses du formulaire (P117) : aucun module ne les remplace plus au chargement.
- Quelques variables globales sont modifiées à l'exécution : `NUM_DEMARCHE` (module 01, vide au départ depuis l'alpha 0.73.8), `DATE_RENTREE`, `FORMULE_ELEVE` (module 13), `ANNEE` (module 20), ainsi que les noms de tables de `REGLES` (module 17), réécrits par `appliquerAnnee` (module 20) quand le numéro de démarche change.

### L'objet d'état `S`

`S` (module 04) rassemble tout l'état de l'interface : la page affichée (`S.page`), les dossiers reçus (`S.source`), les dossiers après correspondance avec le formulaire (`S.brut`), les élèves après application des corrections (`S.eleves`), les données lues par chapitre (tableaux, pensions, vie scolaire…), les filtres, les onglets ouverts, les brouillons de saisie, le profil et les droits (`S.droits`, `S.profil`, `S.profilsActifs`, `S.moi`), la pile d'annulation (`S.annulations`) et les drapeaux de démarrage (`S.pret`, `S.premiersPas`). Depuis P108, toutes ces informations sont déclarées au départ dans `S`, regroupées par chapitre (module qui les tient) ; chaque chapitre de module liste celles qu'il pose ou lit.

### Cycle de vie : démarrage → chargement → affichage d'une page

1. **Chargement du script.** Les modules s'exécutent dans l'ordre. Le module 30 branche le clic sur `#vue` (`actionAnomalie`), le bouton « ↶ Annuler » (`annulerDerniere`) et un filet `unhandledrejection` qui affiche « Action non aboutie » (avec « droits insuffisants pour ton profil » si Grist a refusé l'action). La consultation seule et les tris d'une partie de page redessinée sont réappliqués par la surveillance du module 04 (`surveillerVue`, P94) ; le module 30 n'a plus d'observateur.
2. **`demarrer()`** (module 30) : `grist.ready`, puis `grist.onRecords`. À chaque réception : `S.source` reçoit les lignes, `S.brut = brutComplet()` puis `recalculer()` (module 5 ter depuis P114 : correspondance, corrections, classes).
3. **Première réception** : lecture de `Sync_metadata` (numéro de démarche et date de dernière synchronisation) et du nom de la table source (`tableSourceWidget`, `S.tableSource`), puis en parallèle `chargerProfil()` (module 17 : identification par la table `Connexions`, profil et droits) et `chargerAnnee()` (module 20 : réglages de l'année) ; `appliquerAnnee()`, `restaurerFiltres()` ; lecture des déposants si le formulaire en a besoin (module 28) ; lecture des corrections (`chargerSuivi`, module 05 ter). Puis `S.pret = true`, `S.premiersPas = !elevesReconnus()` (module 29) et `aller('menu')`. Les messages d'erreur éventuels (formulaire non relié, colonnes introuvables, aucun dossier) sont affichés, puis `prechargerChapitres()` (module 20) lit en arrière-plan les chapitres ouverts au profil et `demarrerNotes()` (module 26) relit les notes entre services toutes les 90 secondes.
4. **Réceptions suivantes** (après une synchronisation) : la page est redessinée par `rendre()`, sauf si une saisie est en cours (cellule d'un tableau de travail, saisie FREGATA, champ de texte actif) ou si l'éditeur de tableau est ouvert.
5. **`aller(page)`** (module 04) : pendant les premiers pas, seules les pages `premiers`, `aide`, `admin` et `acces` s'ouvrent (`PAGES_PREMIERS_PAS`, module 29) ; la page est mémorisée pour le bouton « ← Retour » ; une page que le profil ne voit pas (`peutVoir`, module 17) renvoie à l'accueil avec « Ce chapitre n’est pas ouvert à ton profil. » ; la barre est redessinée. Si les tables du chapitre ne sont pas encore lues (`chapitrePret`), la page affiche « Chargement… », lit les fonctions de chargement listées dans `PAGE_CHARGE` (module 20 ; chacune une seule fois par session, `chargerUneFois`), puis appelle `rendre()`.
6. **`rendre()`** (module 04) choisit la fonction `vueXxx` de la page (`vueMenu`, `vueEleves`, `vuePension`…), puis appelle `appliquerProfil()` : retrait des liens vers les pages non ouvertes, fil d'Ariane (`poserFil`), bandeau « Consultation seule » et `verrouillerLecture` (module 20) quand le domaine de la page est en Lecture, tris des tableaux, mémorisation des filtres, journal des consultations (`tracerAffichage`), bouton « ↶ Annuler », proposition de visite guidée (module 27), bandeau des premiers pas (module 29).
7. **Après une annulation ou une restauration**, `rechargerTables` (module 20) relance le chargeur de chaque table touchée (`CHARGEUR_TABLE` ; pour les quatre tables de suivi, `chargerSuivi` ne relit le journal que s'il a été touché, et toujours les trois autres, P89), puis `recalculer()`.

## Construire, vérifier et tester

D'après `README.md`, `construire.js`, `package.json`, `eslint.config.js`, `LISEZ-MOI.txt` et `banc/` :

| Commande | Effet |
|---|---|
| `npm install` | installe les outils de développement (eslint 9.39.5, globals, jsdom 24.1.3, jspdf 4.2.1, jspdf-autotable 5.0.9, pdfjs-dist 6.5.438, xlsx 0.18.5 : mêmes versions que `lib/`). Node.js 18 ou plus récent et Python 3 sont demandés. |
| `npm run construire` (ou `node construire.js`) | assemble `dist/`, vérifie la syntaxe et écrit `index.html` (racine) et `dist/index.html`. |
| `npm run verifier` | `eslint` sur `dist/widget_eleves_JS.js` (règles dans `eslint.config.js` : script de navigateur, `grist` en lecture seule, variables non définies et clés en double refusées), puis `banc/verifier_lib.js` : fichiers de `lib/` identiques à ceux des paquets npm de `node_modules`, empreintes de `dist/` à jour, Content-Security-Policy en tête de `index.html` et `dist/index.html` ; depuis l'alpha 0.73.11 (P125), plus de `'self'` dans la politique de `index.html` (scripts limités aux dossiers `dist/` et `lib/` du widget, réseau et polices à `lib/`) et politique de `dist/index.html` identique à `'self'` près. |
| `npm run test:navigateur` (ou `node banc/navigateur_csp.js`) | essai dans un vrai navigateur (Chromium, par Playwright, à installer à part : `npm install --no-save playwright` puis `npx playwright install chromium` ; si Playwright est installé ailleurs sur le poste, `NODE_PATH=<son dossier node_modules> node banc/navigateur_csp.js`). Sert `index.html`, `dist/` et `lib/` par un serveur local, remplace l'API de Grist par un faux grist relié au faux Grist du banc (données de `banc/donnees/`), puis parcourt accueil, fiche élève et son PDF, effectif (PDF et CSV), export Excel, aperçus pdf.js des modèles de documents, et `dist/index.html`. Exige zéro violation de la Content-Security-Policy et aucune requête hors du serveur local ; vérifie que la politique bloque un script en ligne, un gestionnaire `onerror`, un `fetch` et une image vers un autre site ; vérifie qu'un fichier de `lib/` modifié d'un octet (jsPDF, SheetJS, pdf.js, son worker) est refusé. Sans Playwright, il le signale et s'arrête. Inscrit au relevé sous le nom `nav`. Depuis l'alpha 0.73.11 (P125), `index.html` est ouverte à sa vraie adresse publiée (`https://juliancoline.github.io/IBR/`, tirée de `ADRESSE_PUBLIQUE_LIB`) : Playwright répond à la place de GitHub Pages avec les fichiers du dépôt (`index.html`, `dist/`, `lib/` sous le chemin `/IBR/`), sans réseau, et la page garde sa vraie politique ; un script servi par le même site hors de `/IBR/dist/` et `/IBR/lib/` (autre site du compte, racine, `/IBR/banc/`, dossier voisin `/IBR-copie/lib/`), un module importé et un `fetch` hors de `lib/` doivent être refusés, alors que le même script servi dans `/IBR/lib/` s'exécute (témoin) ; la page est aussi ouverte à `…/ibr/` (autre casse) et doit démarrer, avec ses polices et un PDF à police complète, sans lire aucun fichier à la mauvaise casse. Un PDF avec des noms étrangers charge les quatre fichiers de la police complète (P120) sous la politique, et une police modifiée d'un octet est refusée (PDF en formes simples). `dist/index.html` (politique `'self'`) est essayé sur le serveur local. 41 vérifications à l'alpha 0.73.11 (27 à l'alpha 0.73.10). |
| `npm test` | construit, puis lance les tests rapides `t1`, `t7`, `t6`, `t9`, `t10`, `t11`, `t12`, `t14` à `t40` (`t29` à `t32` : propositions P52 à P75, « autres établissements » ; `t33` à `t36` : propositions P76 à P94, rapidité ; `t37` : réorganisation du code, P95 à P119 ; `t38` : suites du lot 5, P120 à P129 ; `t39` : remarques du propriétaire et défauts d'enregistrement, P130 à P141 ; `t40` : décisions du 8 décembre 2026, alpha 0.73.13). |
| `npm run test:complet` | `npm test`, puis `t3` (profils sous permissions simulées), `t4` (import FREGATA réel), `t5`, `t8`, `t2` (3 000 actions au hasard) et `singe_par_page.sh`. Une vingtaine de minutes selon le README. |
| `node banc/releve_tests.js avant.json [t1 t9 …]` | lance chaque test (ou ceux nommés) contre `dist/` sans reconstruire et écrit un relevé JSON (commande, code de sortie, vérifications réussies et en échec) ; `DELAI=600` porte la limite par test à 600 secondes (420 par défaut) ; `--comparer avant.json apres.json` montre les vérifications qui ont changé de résultat. Sorties complètes dans `banc/resultats/releve/`. |
| `node banc/instantanes.js photo.json` | photographie le comportement complet du widget (environ deux minutes sur quatre cœurs) ; `--comparer a.json b.json` affiche chaque écart, puis « aucun écart » ou « N écart(s) » (code de sortie 1 s'il y en a). Outil du groupe « Réorganisation du code » : voir ci-dessous. |
| `node banc/veille_grist.js` | veille sur la bibliothèque de Grist (P123, alpha 0.73.11) : compare l'empreinte de `https://docs.getgrist.com/grist-plugin-api.js` (téléchargé, ou `--fichier <chemin>`) à la dernière notée dans `banc/veille_grist.json` ; code 0 : même fichier, 1 : changé ou rien de noté, 2 : injoignable ; `--noter` après la procédure de contrôle. Voir « Bibliothèque de Grist : veille et contrôle » dans le modèle de sécurité. Hors de `npm test` (réseau). |

Le banc d'essai (`banc/banc.js`) fait tourner le widget dans un navigateur simulé (jsdom) face à un faux Grist qui reproduit les tables, les formules d'auteur et de date (`NOW()`, `user.Email`, `user.Name`) et les permissions avancées. Les données de test viennent de `banc/donnees/` :

- soit d'un vrai document : `python3 extraire_donnees.py mon_document.grist` crée `banc/donnees/db.json`, complété d'un export FREGATA `fregata.csv` ; `reglages_beauregard.json` remet en place les réglages du document pilote pour la démarche 143979 ;
- soit d'un document inventé : `node banc/jeu_fictif.js` (205 élèves fictifs, 13 classes). Le README précise que ce jeu ne couvre pas les saisies irrégulières des familles ni le comportement réel des règles dans Grist, et demande de refaire `npm run test:complet` sur un extrait réel avant de livrer.

`banc/donnees/` et `banc/resultats/` contiennent des données personnelles : ils sont exclus par `.gitignore`, avec `*.grist`, `db.json`, `fregata*.csv` et `intendance*.xlsx`. Le README demande de ne pas les partager et de vider `banc/donnees/` après les tests.

`decouper.js` fait l'inverse de `construire.js` : il redécoupe un fichier JavaScript complet en modules, d'après les commentaires de tête `// N. Titre` (utile si une version a été modifiée directement dans Grist). Usage : `node decouper.js dist/widget_eleves_JS.js <dossier> [<dossier des noms>]`, puis comparer `<dossier>` à `src/js` avant de remplacer quoi que ce soit. Depuis l'alpha 0.73.9, il reconnaît les sections « N bis » et « N ter » (fichiers `NN_section_NNb_…` et `NN_section_NNc_…`, au rang de la section qui les précède), reprend tels quels les noms de fichiers de `src/js` (titres raccourcis à la main), refuse deux sections qui donneraient le même fichier, et remet la marque `{VERSION_WIDGET}` dans l'en-tête. Ce que `construire.js` a écrit ailleurs (empreintes de `EMPREINTES_LIB`, module 14) y reste : `construire.js` le reconnaît et le recalcule. Essai fait sur l'état final : il redonne les 40 noms de `src/js`, contenus identiques sauf `EMPREINTES_LIB`.

**Photographie du comportement (`banc/instantanes.js`, alpha 0.73.9).** Pour vérifier qu'une réorganisation du code ne change rien, cet outil fait tourner le widget sur le jeu fictif du banc (aucune donnée réelle), avec la date, l'heure et `Math.random` figés et des minuteries simulées : deux photos du même code sont identiques à l'octet près. La photo couvre chaque profil (avant installation : propriétaire et éditeur ; après : propriétaire, les huit profils de départ, un lecteur Grist en consultation seule, un compte non déclaré), chaque page et chaque onglet, chaque espace de l'accueil, la fiche de trois élèves dans tous ses onglets ; tous les exports (contenu exact des CSV, opérations de chaque page des PDF sans leur date de création, cellules des feuilles Excel, nom de chaque fichier) ; l'installation, la déclaration des utilisateurs, un import FREGATA et un scénario fixe de gestes d'écriture, avec la suite exacte des appels `listTables`, `fetchTable` et `applyUserActions` (actions complètes, refus compris) ; les messages affichés et toute exception non rattrapée. Chaque profil est un « lot » qui tourne dans son propre processus, avec son horloge : la photo ne dépend ni de l'ordre des lots ni de la vitesse de la machine. Variables : `INSTANTANES_JS=<autre construction>` (photo d'un autre fichier, sans toucher à `dist/`), `INSTANTANES_PARALLELE=<n>` (lots lancés à la fois, 4 au plus par défaut). La photo de référence du groupe a été prise sur l'alpha 0.73.9 publiée (`c93f42e`) : 14 lots, 13 profils, 2 204 étapes, 1 992 vues, 27 pages, 246 fiches, 210 exports (168 distincts), 26 gestes d'écriture, 188 appels `applyUserActions`, 1 047 `fetchTable`, 168 `listTables`, 513 messages, 10 exceptions (avertissements de la console pour le lecteur Grist, qui ne peut pas écrire le journal des consultations : attendus). La photo de l'état final, comparée à elle, donne « aucun écart ». Depuis l'alpha 0.73.11, `--comparer` ramène le numéro de version à `<version>` des deux côtés avant de comparer (fonction `sansVersion` : `?v=alpha-N.N.N`, « alpha N.N.N » ou « alpha-N.N.N », « vN.N.N ») : un changement de numéro ne donne plus d'écart, et les anciennes photos restent comparables aux nouvelles. La photo elle-même garde le texte exact. Limite : un fichier rangé par sa seule empreinte (« document complet #… » d'un PDF) ne peut pas être normalisé ; aucun PDF ne porte le numéro de version aujourd'hui. Pour les suites du lot 5 (alpha 0.73.11), la photo de référence a été prise sur l'alpha 0.73.10 (même couverture) ; la photo de l'état final donne 30 écarts, tous sur la page Modifications (conseil sur la liste vide, zone « Webmails autorisés » et son bouton, choix « Contenu mis dans le lien du webmail » : P126 et P127), et aucun dans les exports, les appels à Grist, les messages ni les exceptions. Pour les remarques du propriétaire (alpha 0.73.12), la photo de référence a été prise sur l'alpha 0.73.11 publiée (`888a698`, même couverture) ; la photo de l'état final donne 344 écarts, tous voulus : bas de l'accueil (P130, 71) et des espaces (P130 et P134, 67), aide (117 : textes accordés, question nouvelle de P134, questions OTP de P133, bouton « Modifier ce chapitre » de P132 pour les quatre comptes qui peuvent régler l'aide), premiers pas (P133, 8), éditeur de tableau (P137, 45) et ordre des lectures de Grist (36 : lecture d'avant écriture d'une pièce, P139 ; relecture d'une ligne créée avant de l'annuler, P140 ; 1 052 `fetchTable` au lieu de 1 047). Aucun écart dans les exports, les écritures (`applyUserActions`, identiques une à une), les messages ni les exceptions : aucun tableau de la photo n'a de total. Pour les décisions du 8 décembre 2026 (alpha 0.73.13), la photo de référence a été prise sur l'alpha 0.73.12 publiée (`62bb5ea`, même couverture, 10 exceptions dans les deux) ; la photo de l'état final donne 2 316 écarts, tous voulus : tracé du mot « interface » dans les logos d'espace (P103, 2 012 : 1 946 barres et 66 vues), nombre d'options (P66, 140, dont 16 PDF de fiches et de statistiques), import FREGATA (P82, 59 ; un écart de plus mêle P82 et P103), liste des webmails (P126, 30, dont 8 lectures des tables de règles : 1 060 `fetchTable` au lieu de 1 052), aide gen05 (P134, 26), liste de mise en place, onglet Synchronisation et aide adm01 (P133, 25), nom du CSV des tableaux (P98, 12), table `Candidatures` d'un document neuf et sauvegarde qui la contient (P97, 11 : les seuls écarts d'écriture), champ {utilisateur} d'un lecteur Grist (P110, 1). Aucun écart pour P100 et P101 (même année de tarifs et de rentrée, horloge figée).

Le banc simule aussi les permissions avancées (`activerACL`, option `acl` de `banc/banc.js`) : `t3`, `t5`, `t8`, `t9`, `t10`, `t17`, `t20`, `t21` et `t22` vérifient ce que des profils reçoivent et écrivent sous les règles de `REGLES`, colonnes protégées comprises. Depuis le lot 4, `t22` vérifie les deux nouvelles familles (l'enseignant ne reçoit ni besoins particuliers ni situation familiale, le secrétariat les deux, l'infirmerie les besoins sans la situation familiale ; PAP et PPS jamais lus « Non » ; installation à compléter signalée) et `t23` les colonnes et champs de courrier marqués de leur famille ; `t17` vérifie les pièces annexes réservées. Les vérifications de `t23` qui supposaient la profession et la résidence ouvertes à tous ont été adaptées. Lot 5 (alpha 0.73.5) : `t24` vérifie les sorties de données (cellules CSV neutralisées par `celluleCSV`, export Excel en texte, adresse du webmail et liens `mailto` contrôlés, destinataires par personne) ; `t25` vérifie le chargement des bibliothèques de `lib/` (le banc fournit le fichier de `lib/` quand le widget ajoute sa balise `<script>`, après avoir comparé l'empreinte qu'elle porte), le refus d'un fichier altéré et le filtrage des logos (aucune requête pour une adresse web). Propositions P52 à P75 (alpha 0.73.8) : `t29_etablissements_a.js`, `t30_etablissements_b.js`, `t31_etablissements_c.js` et `t32_etablissements_fin.js` vérifient chaque réglage d'établissement dans les deux sens : sans réglage, le document pilote se comporte comme avant ; avec un réglage, ou sur le document neutre de `banc/neutre_db.js`, le widget suit l'établissement. Depuis cette version, `activerACL` remplace le repère « Demarche_<numéro>_… » des règles simulées par le numéro tiré du nom de la table source, comme dans un document réel. Propositions P76 à P94 (alpha 0.73.9) : `t33_rapidite_a.js`, `t34_rapidite_b.js`, `t35_rapidite_c.js` et `t36_rapidite_fin.js` comparent chaque fonction accélérée à la fonction d'avant (recopiée dans le test) ou à un calcul direct, et comptent les lectures de Grist (`fetchTable`), les calculs et les redessins ; `t36` vérifie en plus que tout ce qui est gardé en mémoire est refait après chaque sorte de changement (écriture, « ↶ Annuler », dossiers reçus de Grist, réglage, changement de profil), et rejoue des saisies rapprochées et des saisies à deux sur le même document, avec des réponses de Grist retardées. `T34_JS`, `T35_JS` ou `T36_JS=<autre construction>` lance le test sur une autre version : les vérifications de mesure y échouent, c'est attendu. Réorganisation du code (P95 à P119, alpha 0.73.10) : `t37_reorganisation.js` (105 vérifications) contrôle la structure du widget assemblé (aucun nom déclaré deux fois au premier niveau, relevé avec `acorn` ; chaque outil commun déclaré une seule fois, dans son module ; anciennes copies retirées ; numéro de section de chaque module égal à son rang), compare chaque outil réuni à l'ancienne copie recopiée dans le test (« __ref… »), vérifie que toute information de `S` est déclarée (P108), que `col` et `P` ne se recouvrent plus (P102), que les listes tirées du registre des tables (P113) et du registre des pages (P119) sont celles d'avant, page par page et profil par profil, que chaque nom déplacé des modules 09, 19, 20, 22, 24 et 28 existe une seule fois dans son nouveau module (P114 à P118) et que les onglets de la fiche élève donnent le même HTML que l'alpha 0.73.9 publiée (P117). Pour cette dernière comparaison, il lit l'ancien fichier par `git show c93f42e:dist/widget_eleves_JS.js` : il a besoin de l'historique git ; dans une copie sans historique, `REF_0739=<chemin d'une copie de ce fichier>`, sinon la vérification échoue avec un message qui l'explique. Il utilise aussi `eslint-scope` (modules qui se servent des modules 02 bis et 13 bis). Suites du lot 5 (P120 à P129, alpha 0.73.11) : `t38_suites_lot5.js` (118 vérifications). Pour P120, il vérifie les fichiers de la police complète (quatre styles, licence, empreintes), puis fabrique quatre PDF (liste par classe, tableau autoTable, convocation, courrier) : sans lettre étrangère, chacun est fabriqué une seule fois, sans requête, et il est identique à l'octet près (hors date de création, identifiant et heure d'édition) à celui de l'alpha 0.73.10 publiée (lue par `git show 45c2f41:dist/widget_eleves_JS.js`, ou `REF_07310=<chemin>`) ; avec des noms inventés en latin étendu, grec et cyrillique, le texte extrait du PDF par pdf.js contient toutes leurs lettres ; police refusée (empreinte fausse) : le PDF est celui de l'alpha 0.73.10, avec le même avertissement. Le banc fournit pour cela un `fetch` des fichiers de `lib/` (jsdom n'en a pas), qui compare l'empreinte demandée et note chaque demande dans `env.bibliotheques` (`fetch: true`). `banc/navigateur_csp.js` charge aussi la police complète dans Chromium, sous la Content-Security-Policy, et vérifie qu'une police modifiée d'un octet est refusée. Pour P125, `t38` lit les politiques de `index.html` et `dist/index.html` : plus de `'self'` dans la première (scripts : `…/IBR/dist/` et `…/IBR/lib/` ; `connect-src` et `font-src` : `…/IBR/lib/`) ; il recalcule, selon la norme CSP (dossier si la source se termine par `/`, requête `?v=…` ignorée), que tout ce que la page charge est permis (widget, quatre bibliothèques par balise, cinq fichiers lus par `fetch` dont la police complète, huit polices, API de Grist) et que dix adresses du même site ou de Grist, hors de ce qui est utile, sont refusées (l'ancienne politique en permettait neuf) ; il vérifie que `dist/index.html` reste utilisable sur le poste (`'self'`, fichiers présents) et, par deux constructions d'essai faites hors du dépôt, que la politique suit `ADRESSE_PUBLIQUE_LIB` et qu'une adresse mal formée est refusée. Pour P123, il essaie `banc/veille_grist.js` sur des fichiers inventés, sans réseau (aucune empreinte notée, `--noter`, même fichier, fichier changé, fichier illisible). Pour P126, P127 et P129, il ouvre deux widgets sans installation (celui-ci et l'alpha 0.73.10 publiée) sur un journal d'essai posé en mémoire (noms inventés) : liste des webmails vide, les liens du signalement en mode « complet » et les 182 liens du publipostage sont identiques à ceux de l'alpha 0.73.10 ; en mode « court » (départ), l'adresse du webmail ne contient ni nom, ni prénom, ni champ, ni valeur, et le message complet reste affiché et copiable ; liste remplie, un hôte hors liste est refusé (boutons désactivés, message, adresse non enregistrée), un hôte de la liste accepté, la comparaison est exacte (`webmail.exemple.fr.pirate.com` refusé, majuscules, point final et port 443 ramenés) ; sous les règles simulées, une personne qui n'a que le journal en modification écrit `messagerie` mais pas `webmail_hotes`. Pour P129, il vérifie les numéros convertis et ceux qui gardent l'apostrophe, et un export réel du journal. Vérifications ajoutées après relecture : les neuf fabrications passées à `pdfAvecPolice` sont synchrones (deux PDF lancés en même temps, police ralentie : la liste par classe n'est fabriquée qu'une fois) ; une lecture des réglages échouée garde une liste de webmails remplie et, sans liste connue, n'ouvre rien ; pendant une relecture retardée, la liste et l'adresse précédentes restent en vigueur ; `index.html` reste permise ouverte à `…/ibr/`, `…/Ibr/` ou `…/IBR/index.html` (un témoin montre que des adresses relatives seraient refusées). `t24` a été adapté (P129) : son export d'essai contient maintenant un numéro français, écrit `06 …` sans apostrophe, et un numéro étranger, toujours neutralisé ; sa vérification de `celluleCSV('+33 6 …')` (apostrophe) est gardée. Remarques du propriétaire et défauts d'enregistrement (P130 à P141, alpha 0.73.12) : `t39_remarques.js` (194 vérifications), en quatre étapes plus une reprise après relecture. Accueil (P130, P134) : sans réglage, tuiles et descriptions identiques à l'alpha 0.73.11 publiée (`git show 888a698:dist/widget_eleves_JS.js`, ou `REF_07311=<chemin>`) pour le propriétaire et les huit profils ; bas de page sans trou ; réglage de profil écrit par l'administration, refusé par les règles simulées pour un secrétariat et un lecteur, refusé par le widget en consultation seule ; préférence personnelle mémorisée et restaurée ; tuile masquée absente, trouvée par la recherche, aucun chiffre calculé ; tuile inconnue ou d'un autre espace ignorée, tuile nouvelle en fin de section ; boutons ↑ ↓, focus et glisser-déposer limité à la section ; visite (P51). Aide (P132, P133) : chapitres identiques à leur gabarit d'avant sans réglage ; question modifiée, masquée, ajoutée avec un texte piégé (rien n'est interprété) ; empreinte et signal du texte d'origine changé ; « Notre établissement » repris ; règles simulées ; étape « Installer OTP » (table vide, absente, remplie, « Vérifier de nouveau ») ; aucun champ de jeton ou de clé dans les pages visitées ni dans le code. Tableaux (P137) : sans réglage, tableau et exports identiques ; chaque sorte de total ; totaux qui suivent le filtre ; mêmes totaux dans les trois exports ; cellule de total CSV par `celluleCSV` ; information protégée sans total ; aucune formule. Défauts (P138 à P141) : chaque cas du constat rejoué, à deux sessions quand il le faut, et pour P138, P139 et P140 aussi sur l'alpha 0.73.11 pour montrer que le banc voit le défaut. Reprise : file bornée (`delaiFile` réduit à 400 ms pour le banc), page quittée pendant l'attente, tableau à sous-totaux non triable et sans filtre Excel sur la feuille « Toutes les classes », date de saisie d'un tableau et colonne de formule qui ne bloquent plus l'annulation. Tests adaptés exprès : `t23` et `t28` (une étape « Installer OTP » de plus dans les premiers pas, une vérification ajoutée chacun ; « Étape 4 sur 8 » au lieu de « 3 sur 7 »), `t34` (P139 : la table du dossier scolaire est aussi lue avant d'écrire, trois nombres de lectures changés) et `t35` (P140 : annuler une création relit sa table, deux lectures au lieu d'une) ; aucune vérification retirée ni affaiblie. Décisions du 8 décembre 2026 (alpha 0.73.13) : `t40_decisions.js` (84 vérifications) joue chaque décision sur l'alpha 0.73.12 publiée (`git show 62bb5ea`, ou `REF_07312=<copie de dist/widget_eleves_JS.js de l'alpha 0.73.12>` ; sans référence lisible, la comparaison échoue, elle n'est jamais sautée) et sur cette version, avec les mêmes gestes : P133 (étape `otp`, décompte, table vide ou absente, rappel de l'onglet Synchronisation, aucun champ de clé), P134 (filtres effacés tout de suite et après trois affichages, `accueilPerso` gardé), P126 (règles simulées : propriétaire accepté, Administrateur non propriétaire refusé, Secrétariat refusé, `messagerie` inchangée ; liste en lecture pour un non-propriétaire ; document sans règle ; lecture en échec ; restauration de `Parametres_generaux` par un non-propriétaire), P66 (sans réglage, pas de limite ; réglage de 2 respecté), P82 (corbeille +0 au lieu de +205, aucune annulation, mêmes contenus et refus), P110 (huit cas de l'outil commun, mêmes droits pour dix comptes, propriétaire qui n'a déclaré qu'une autre personne), P101 (calendrier 2025 et rentrée 2026, rentrée changée en cours d'année), P100 (horloge simulée, 204 instants dans quatre fuseaux), P98, P97 (quatre restes, document installé par l'alpha 0.73.12 puis « Compléter l'installation ») et P103 (logos dans Chromium si Playwright est installé ; `CAPTURES_T40=<dossier>` garde la capture). `T40_ETAPE=reglages` ou `T40_ETAPE=coherence` ne lance qu'une moitié. Tests adaptés exprès, seulement là où une décision change ce qu'ils vérifient : `t12` et `t28` (P133 : une étape de plus en tête de la liste de mise en place), `t24` et `t26` (P98 : nom du CSV), `t29` (P66 : valeur de départ 0 ; les contrôles de la limite se font avec un réglage de 2), `t33` (P100 : référence de l'effectif pluriannuel), `t35` (P97 : candidature sans `Resp`), `t36` (P82 : aucune copie dans la corbeille, aucune annulation), `t37` (P101 : `anneeTarifs` retirée ; P134 : deux accès `S[k]` de plus, sur les noms de `FILTRES_MEMO` ; P66 : onglets de la fiche comparés à l'alpha 0.73.9 avec le même réglage de 2), `t38` (P126 : non-propriétaire simulé par `S.proprioDocument = false`, ligne de règle ajoutée, Administrateur non propriétaire refusé, texte de `refusWebmail`) ; aucune vérification retirée ni affaiblie.

Pour livrer, voir « Procédure de changement de version » ci-dessous : la publication se fait sur la branche `main`, que GitHub Pages sert à l'adresse du widget.

## Conventions du code

### Nommage

- Code, commentaires et messages en français ; l'interface tutoie l'utilisateur (« ton profil », « vérifie… »).
- Pages : une valeur de `S.page` (`menu`, `eleves`, `pension`, `admin`…) dessinée par une fonction `vueXxx` ; les onglets d'une page par `ongletXxx` et leurs écouteurs par `brancherXxx`.
- Lecture d'un chapitre : `chargerXxx` (listées dans `PAGE_CHARGE`, module 20) ; création de tables : `assurerXxx` (ne crée rien si `structureModifiable()` répond non, module 17).
- Noms de tables dans des constantes `T_XXX` (par exemple `T_COR = 'Corrections_DM'`, `T_PGEN = 'Parametres_generaux'`), définies dans le module qui crée la table ou dans le module 01.
- Colonnes de la démarche : jamais écrites en dur dans les modules métier, mais lues par des noms internes (`COL.nom`, `RESP(n).adresse`, `AUTORISATIONS`, `COL_SANTE`, `COLS_BANCAIRES`…) que le module 28 relie aux questions du formulaire de chaque établissement.
- Les ajouts sont souvent datés dans les commentaires (« alpha 0.66 », « v48 »), ce qui permet de retrouver le test correspondant du banc.

### Échappement et validation de ce qui est relu depuis Grist

Toute valeur venue des dossiers ou d'une table Grist peut avoir été saisie ou modifiée hors du widget. Le module 02 fournit trois fonctions :

- `esc(v)` : remplace `& < > " '` par leurs entités HTML. À utiliser pour tout texte inséré dans un gabarit HTML (`innerHTML`), contenu comme attribut.
- `couleurSure(c, defaut)` : ne garde une couleur que si elle a la forme `#rgb`, `#rgba`, `#rrggbb` ou `#rrggbbaa` ; sinon renvoie `defaut`. À utiliser pour toute couleur relue (référentiel des classes, tableaux de travail et leurs dossiers, pièces du dossier scolaire…) avant de la placer dans un attribut `style`.
- `idSur(v)` : ramène un identifiant à un nombre fini (sinon `0`), avant de le placer dans un attribut `data-…`.

Les réglages JSON relus sont aussi ramenés à leur type avant usage (par exemple `anneeSure` et `texteRef` au module 20, `estDicoJSON`, `texteRelu` et `textesRelus` au module 02). Les chapitres par module signalent, dans leurs « points délicats », les endroits où une valeur relue est encore utilisée sans ces précautions.

### Écrire dans Grist : `appliquerActions`, l'annulation et la corbeille

Toute écriture passe par `appliquerActions(actions, opts)` (module 02) :

- les actions de structure (`AddTable`, `RemoveTable`, `RenameTable`, et toute action dont le nom finit par `Column`) partent directement vers Grist ; une création de table vide le cache de `listerTables` ; elles ne sont ni annulables ni mises en corbeille ;
- les autres actions passent par `executerSuivi` (module 20). Avant d'écrire, il relit dans Grist l'état des tables touchées par une modification ou une suppression (P89 : seulement quand cet état sert, c'est-à-dire si l'action est annulable ou si une suppression va à la corbeille ; l'appelant qui vient lui-même de lire la table pour cet enregistrement la transmet dans `opts.avant`, jamais une copie gardée en mémoire) ; il copie chaque ligne supprimée dans la table `Corbeille` (sauf pour `Corrections_DM`, `Journal_modifications`, `Connexions`, `Journal_acces` et `Corbeille` elle-même, et seulement si la table `Corbeille` existe), dans la même transaction ; il calcule les actions inverses et les empile pour le bouton « ↶ Annuler » (20 actions au plus, en mémoire, pour la session) ;
- options : `sansAnnulation`, `sansCorbeille`, `libelle` (texte affiché dans le bouton d'annulation), `avant` (`{ table : résultat de grist.docApi.fetchTable }`, P89), `siLigneChangee` (P140 : autre façon d'annuler une création, voir ci-dessous). `Connexions`, `Journal_acces` et `Corbeille` ne sont jamais suivies ;
- annuler une création (P140, alpha 0.73.12) : chaque ligne créée par une action annulable est notée avec les valeurs envoyées (`lignesCreees`) ; avant d'annuler, `annulerDerniere` la relit (`actionsAnnulation`, une lecture par table, seulement si l'action a créé des lignes). Ligne inchangée : supprimée comme avant. Ligne complétée depuis par une autre personne : l'annulation est refusée en entier, rien n'est écrit (`MSG_LIGNE_COMPLETEE`) ;
- enregistrements d'une même table mis en file (P141, alpha 0.73.12) : `enFile(cle, fn)` (module 02) ; la lecture d'avant écriture d'un enregistrement part après le retour du précédent.

La corbeille garde les lignes jusqu'à leur purge par l'administration, proposée après 30 jours (`JOURS_CORBEILLE`) ; la purge, la restauration et la suppression définitive se font depuis la page Corbeille et l'onglet « Données et RGPD » (module 20).

### Procédure de changement de version

D'après le README (« Modifier le widget ») et les décisions du 3 décembre 2026 (`docs/DECISIONS.md`) :

1. travailler sur une branche de travail, jamais directement sur `main` ;
2. modifier le ou les modules dans `src/js/` (ou `src/widget.html`) ;
3. donner à la publication d'essai son numéro (alpha 0.73.10, 0.73.11…) à **un seul endroit** depuis P95 : la ligne `const VERSION_WIDGET = 'alpha 0.73.12';` de `src/js/01_section_01_correspondance_avec_les_colonnes.js` (nom affiché dans la barre, sur l'accueil et dans l'aide). La première ligne de `src/js/00_en_tete.js` et celle de `src/widget.html` portent la marque `{VERSION_WIDGET}` : ne pas y écrire de numéro. Pour une nouvelle série seulement (alpha 0.74…), changer aussi la première ligne de `README.md` et de `LISEZ-MOI.txt`, qui annoncent la série (« alpha 0.73 ») : la construction s'arrête tant qu'elles en annoncent une autre ;
4. `node construire.js` (assemble `dist/` et `index.html`, écrit le numéro dans l'en-tête de `dist/widget_eleves_JS.js`, le commentaire et le titre de `index.html` et l'adresse du script) et vérifier le numéro qu'il annonce ; `npm run verifier` (eslint et `lib/`) ; puis les tests : `npm test`, et avant de livrer `npm run test:complet` ou `node banc/releve_tests.js apres.json` comparé à la référence de la publication précédente (`--comparer`) ; pour une réorganisation sans changement de comportement, `node banc/instantanes.js` comparé à la photo de la publication précédente ;
5. compléter `docs/NOTE_VERSION_0.73.md` (ce qui change à l'écran, règles à ressaisir dans Grist, contrôles avec « Voir en tant que ») ;
6. publier sur `main` seulement avec l'accord de l'auteur. GitHub Pages sert alors la nouvelle `index.html` à l'adresse du widget en quelques minutes ; chaque document Grist la charge au prochain rechargement (Ctrl + F5 si le navigateur garde l'ancienne). Le numéro affiché dans la barre est la seule façon sûre de savoir quelle version tourne.

Constats : chaque version récente a ajouté un test au banc (`t14_alpha060.js` … `t24_alpha073.js`, puis `t25_bibliotheques.js` au lot 5 et `t26_propositions_a.js`, `t27_propositions_b.js`, `t28_propositions_c.js` pour les propositions P1 à P51, puis `t29_etablissements_a.js` à `t32_etablissements_fin.js` pour les propositions P52 à P75, `t33_rapidite_a.js` à `t36_rapidite_fin.js` pour les propositions P76 à P94, `t37_reorganisation.js` pour P95 à P119, `t38_suites_lot5.js` pour P120 à P129 et `t39_remarques.js` pour P130 à P141, inscrits dans le script `test` de `package.json` et dans `banc/releve_tests.js`) ; les publications d'essai de l'alpha 0.73 complètent les tests existants (`t17`, `t21`, `t22`, `t23`, `t4`) plutôt que d'en ajouter. `package.json` porte un numéro à part (`0.73.0-alpha`) que les publications d'essai ne changent pas. À compléter : où se trouve le document « Versions et tests » cité par le commentaire de `VERSION_WIDGET` ?

## Modèle de sécurité

### Principe

La sécurité repose sur les **permissions avancées de Grist**, appliquées par le serveur. Le widget ne fait que masquer et désactiver : `peutVoir(page)` retire les pages et les tuiles d'un domaine en « Aucun », `verrouillerLecture` (module 20) désactive les champs et les boutons d'écriture d'un domaine en « Lecture » (bandeau « Consultation seule »). Ces protections d'interface se contournent facilement ; seules les règles saisies dans Grist protègent réellement les données. Tant que `S.droits` vaut `null`, `niveau()` répond « Modification » pour tout domaine : tout reste ouvert. Depuis les corrections de l'alpha 0.73, le module 30 enveloppe `chargerProfil` (« profil fermé par défaut ») : `S.droits` ne reste `null` que pour un document sans les tables du widget (premiers pas, installation) ou pendant l'installation ; un compte non reconnu reçoit « Aucun » partout, sauf le propriétaire du document (reconnu parce qu'il lit les règles), qui reçoit les droits du profil Administrateur pour pouvoir se déclarer.

Le widget demande l'accès complet au document (`requiredAccess: 'full'`) : il lit et écrit avec les droits de la personne connectée, que les règles Grist limitent.

### Content-Security-Policy de la page (alpha 0.73.5)

`construire.js` écrit en tête de `index.html` et de `dist/index.html`, avant tout script, une balise `<meta http-equiv="Content-Security-Policy">`. Depuis l'alpha 0.73.11 (P125), les deux pages n'ont plus tout à fait la même politique (fonction `politique` de `construire.js`) :

- `index.html`, la page publiée par GitHub Pages et donnée à Grist (constante `CSP`) :

```
default-src 'none'; script-src https://juliancoline.github.io/IBR/dist/ https://juliancoline.github.io/IBR/lib/ 'unsafe-eval' https://docs.getgrist.com/grist-plugin-api.js;
style-src https://juliancoline.github.io/IBR/lib/ 'unsafe-inline'; font-src https://juliancoline.github.io/IBR/lib/; img-src https://juliancoline.github.io/IBR/lib/ data: blob:;
connect-src https://juliancoline.github.io/IBR/lib/; worker-src blob:; object-src 'none'; base-uri 'none'; form-action 'none'
```

- `dist/index.html`, la page des essais sur le poste (constante `CSP_LOCALE`) : la même politique, avec `'self'` à la place des deux dossiers du widget (c'est la politique de l'alpha 0.73.10). Un essai local se fait à une adresse inconnue d'avance (`http://127.0.0.1:<port>/dist/index.html`) : `'self'` y vaut ce serveur local. `npm run verifier` exige que cette politique ne diffère de celle de `index.html` que par ce remplacement.

**P125 : les dossiers du widget au lieu de `'self'` (alpha 0.73.11).** Dans la page publiée, `'self'` valait `https://juliancoline.github.io`, c'est-à-dire tous les sites GitHub Pages de ce compte et tous les fichiers du dépôt (`banc/`, `construire.js`…) : un autre site publié un jour sur ce compte, avec du JavaScript, aurait pu être chargé par la page du widget. Les scripts sont maintenant limités à `…/IBR/dist/` (le widget) et `…/IBR/lib/` (bibliothèques, pdf.js en module ES), et tout le reste (fichiers lus par `fetch` : worker de pdf.js et police complète des PDF ; polices de l'écran ; styles et images, que le widget ne charge d'ailleurs pas depuis le site) à `…/IBR/lib/`. Points à connaître :

- l'adresse vient de `ADRESSE_PUBLIQUE_LIB` (module 14), seule source : `construire.js` en retire `lib/` pour obtenir `https://juliancoline.github.io/IBR/`, et refuse de construire si elle n'est pas une adresse `https://…/lib/`. Un établissement qui publie le widget à une autre adresse (sa propre copie du dépôt sur GitHub Pages) change cette constante, et la politique suit ; sans cela, sa page refuserait le code du widget ;
- chaque source se termine par `/` : pour la norme CSP, elle vaut alors pour tout le dossier ; sans `/`, elle ne vaudrait que pour un fichier de ce nom (`…/IBR/dist` n'autoriserait pas `…/IBR/dist/widget_eleves_JS.js`). Un dossier au nom proche (`…/IBR-copie/lib/`) n'est pas autorisé ; la partie `?v=…` de l'adresse du script n'entre pas en compte ;
- après une redirection, le navigateur ne regarde plus que le site, pas le chemin (règle de la norme, pour ne pas révéler l'adresse finale) : un fichier de `lib/` redirigé ailleurs sur `juliancoline.github.io` serait accepté. GitHub Pages ne redirige pas les fichiers de `lib/`, et chaque bibliothèque et la police complète gardent leur empreinte (`integrity`), qui reste la vraie protection de leur contenu ; le code du widget lui-même (`dist/widget_eleves_JS.js`) n'a pas d'empreinte : la politique l'autorise par son chemin ;
- pdf.js : son module ES (`lib/pdfjs/…/pdf.min.js`) est un script de `lib/` ; son worker est lu par `fetch` dans `lib/` (`connect-src`) puis lancé depuis une adresse `blob:` (`worker-src blob:`) ;
- la norme compare les chemins **à la lettre, majuscules comprises** : une page ouverte à `…/ibr/` (adresse saisie dans Grist avec une autre casse, que GitHub Pages sert peut-être quand même, le nom du dépôt n'étant pas sensible à la casse) demanderait avec des adresses relatives `…/ibr/dist/…` et `…/ibr/lib/…`, refusés : le widget resterait sur « Chargement des données… ». Depuis la relecture de l'alpha 0.73.11, `index.html` désigne donc le script du widget (`https://juliancoline.github.io/IBR/dist/widget_eleves_JS.js?v=…`) et les polices de l'écran (`url(https://juliancoline.github.io/IBR/lib/polices/…)`) par leur **adresse complète** ; `ADRESSE_LIB` (module 14) suit l'adresse du script, donc les bibliothèques, le worker et la police complète viennent aussi de `…/IBR/lib/`. La page marche quelle que soit l'adresse à laquelle elle est ouverte (autre casse, `…/IBR/index.html`). `npm run verifier` l'exige, `t38` le recalcule et `banc/navigateur_csp.js` ouvre la page à `…/ibr/` (servie par la route comme `…/IBR/`). L'adresse à donner à Grist reste `https://juliancoline.github.io/IBR/` ; `dist/index.html` garde des adresses relatives (essai sur le poste) ;
- `dist/index.html` est lui aussi publié par GitHub Pages (`…/IBR/dist/index.html`), avec la politique `'self'` : il ne doit jamais être donné à Grist (l'adresse à donner reste `https://juliancoline.github.io/IBR/`).

- **Scripts** : seulement le site du widget (`dist/widget_eleves_JS.js`, les bibliothèques de `lib/`, pdf.js en module ES) et le seul fichier de l'API de Grist (`https://docs.getgrist.com/grist-plugin-api.js`, chemin exact : un autre fichier de ce site, par exemple une pièce déposée par quelqu'un, est refusé ; `npm run verifier` refuse un site entier sans chemin dans `script-src`). Pas de `'unsafe-inline'` : le widget n'a aucun gestionnaire écrit dans le HTML (le seul, `onsubmit="return false"` de la fiche santé, aujourd'hui au module 19 bis, est remplacé par un écouteur `submit` posé sur tout le document, module 30) ni aucun `eval`, `new Function` ou `setTimeout('texte')`. Les bibliothèques de `lib/` n'en utilisent pas non plus (pdf.js ne garde qu'un repli `Function("return this")` jamais atteint dans un navigateur récent). **`'unsafe-eval'` est pourtant dans la politique depuis l'alpha 0.73.7** : la vraie bibliothèque `grist-plugin-api.js` est un paquet dont chaque module passe par `eval()` ; sans lui, `window.grist` reste absent et le widget reste sur « Chargement des données… » (panne des alpha 0.73.5 et 0.73.6). `npm run verifier` exige sa présence, et le faux Grist de `banc/navigateur_csp.js` passe lui aussi par `eval`. `construire.js` refuse de construire si un gestionnaire `onclick="…"` (et semblables), un `eval`, un `new Function`, un `setTimeout('texte')`, une adresse `javascript:…` ou un `<script>` en ligne apparaît dans les sources.
- **Styles** : `'unsafe-inline'`, parce que le widget écrit beaucoup d'attributs `style="…"` et que l'API de Grist pose une balise `<style>` pour le thème.
- **Réseau** (`connect-src`, limité à `lib/` dans `index.html`) : les seuls `fetch` sont ceux du worker de pdf.js et, depuis l'alpha 0.73.11, de la police complète des PDF, vérifiés par leur empreinte (`fichierLibVerifie`, module 14). L'API de Grist ne fait aucune requête : tout passe par `postMessage` vers la page de Grist (vérifié dans les sources de grist-core, `app/plugin/grist-plugin-api.ts`). Aucune `XMLHttpRequest`, `WebSocket` ni `sendBeacon` dans le widget.
- **Worker** (`worker-src blob:`) : pdf.js lance son worker depuis l'adresse `blob:` du fichier vérifié (module 14 bis). Si la création du worker échouait, pdf.js se replierait sur un `import()` de cette adresse dans la page, que la politique bloque : seul l'aperçu échouerait.
- **Images** : `data:` (logos, icônes de la feuille de style), `blob:` (pdf.js). **Polices** : `lib/polices/` du widget.
- **Envois de formulaire** : `form-action 'none'` ; aucun formulaire du widget ne s'envoie.
- **Limites** : dans une balise meta, `frame-ancestors`, `report-uri` et `sandbox` sont ignorés ; ils demanderaient un en-tête HTTP, que GitHub Pages ne permet pas de poser (voir P124 ci-dessous). Depuis l'alpha 0.73.11 (P125), `index.html` n'autorise plus `'self'` (tout `https://juliancoline.github.io`) mais seulement les dossiers `dist/` et `lib/` du widget : un autre site publié sur ce compte, ou un autre fichier du dépôt, n'est plus chargé par la page.
- **Vérification** : `npm run verifier` contrôle que la balise est en tête des deux pages et non affaiblie, que `index.html` n'a plus `'self'` (scripts : exactement `…/IBR/dist/`, `…/IBR/lib/`, `'unsafe-eval'` et le fichier de l'API de Grist ; `connect-src` et `font-src` : `…/IBR/lib/`), et que `dist/index.html` n'en diffère que par `'self'`. `node banc/navigateur_csp.js` (Chromium, voir « Construire, vérifier et tester ») ouvre `index.html` à sa vraie adresse (`https://juliancoline.github.io/IBR/`, servie par Playwright avec les fichiers du dépôt, sans réseau), avec sa vraie politique, exige zéro violation et vérifie qu'un script du même site hors de `/IBR/dist/` et `/IBR/lib/` est refusé, puis l'ouvre à `…/ibr/` (autre casse) : accueil, polices, PDF avec la police complète, zéro violation ; `t38` recalcule la correspondance de chaque adresse avec la politique.

### Webmail : liste fermée et contenu court (P126, P127, alpha 0.73.11 ; liste au propriétaire, alpha 0.73.13)

Pour préremplir un message, le widget ouvre une adresse du webmail qui porte l'objet et le texte (`lienBnum`, module 10) : c'est le seul moyen qu'offrent le webmail (Roundcube) et la messagerie de l'ordinateur. Deux réglages limitent ce que cette adresse expose.

- **Liste des webmails autorisés (P126).** Clé `webmail_hotes` de `Parametres_generaux` (liste JSON d'hôtes), réglée dans le bloc « Réglages de la messagerie » de la page Modifications, au même endroit que le webmail (depuis l'alpha 0.73.13, par le seul propriétaire du document). **Vide au départ** : tout webmail `https` valide s'ouvre, comme avant, et un conseil (`#mail-hotes-conseil`) invite l'administration à la remplir. **Remplie** : seul un hôte de la liste s'ouvre, pour le signalement comme pour le publipostage ; un autre hôte laisse les boutons du webmail désactivés (sans adresse, `aria-disabled`, message clair au clic), son adresse n'est ni enregistrée dans les réglages, ni mémorisée par « Marquer comme signalé », ni proposée par « Enregistrer cette adresse pour tous » du publipostage. La messagerie de l'ordinateur (`mailto:`) reste possible. Comparaison exacte des hôtes, après mise en forme (minuscules, point final retiré, port 443 retiré, autre port gardé, nom accentué en `xn--`) : jamais « contient » ni « finit par » (`webmail.exemple.fr.pirate.com` n'est pas `webmail.exemple.fr`). Une liste illisible ne s'ouvre sur rien. Une lecture de `Parametres_generaux` échouée non plus (liste précédente gardée si elle était remplie, sinon aucun hôte), et pendant une relecture des réglages la liste précédente reste en vigueur (`chargerMessagerie`, relecture de l'alpha 0.73.11) : seule une liste réellement lue vide, ou une table absente, laisse tout passer.
- **Qui écrit quoi.** La règle de `Parametres_generaux` laisse écrire la clé `messagerie` avec le journal en modification, et toute autre clé avec l'administration en modification. **Depuis l'alpha 0.73.13 (décision du 8 décembre 2026), la clé `webmail_hotes` est réservée au seul propriétaire du document** par une ligne de plus de cette règle (`REGLES`, module 17), placée en dernier dans le bloc, après `newRec.Cle != rec.Cle` : `rec.Cle == "webmail_hotes" and user.Access != OWNER`, C U D refusés. Toutes les lignes du bloc ne font que refuser (le refus d'une seule suffit) : leur ordre ne change pas l'effet (la vérification, elle, compare les lignes dans l'ordre et attend celle-ci en cinquième). Le widget ne pose pas ses règles : le propriétaire ajoute la ligne à la main (onglet Règles Grist, bouton « Copier ») ; tant qu'elle manque, `verifierRegles` signale « ligne 5 manquante » (étape « Protéger les données » décochée, bandeau rouge de l'accueil du propriétaire). Ainsi l'Administrateur (journal et administration en modification) règle toujours l'adresse du webmail, mais seulement parmi les hôtes de la liste que le propriétaire a posée : la limite notée en alpha 0.73.11 (une même personne pouvait mettre un faux webmail et l'ajouter à la liste) est levée, sauf pour le propriétaire lui-même. Côté widget, le bloc n'offre la modification de la liste qu'au propriétaire (`blocWebmailsHTML`, `lireProprioDocument`, module 10) ; il est reconnu comme au module 30, parce que Grist ne lui montre les règles d'accès qu'à lui (`lireRegles().lisible`). Si la case « Permission de voir les règles d'accès » des règles spéciales était cochée, tout compte passerait pour le propriétaire dans ce bloc ; Grist refuserait quand même l'écriture, et la vérification signale déjà cette case. La restauration de `Parametres_generaux` par un autre compte garde la liste en place (`apercuRestauration`, module 20), sans quoi Grist refuserait tout le lot.
- **Contenu du lien d'un signalement (P127).** Réglage `lien` de la clé `messagerie` : `court` (départ, réglage absent) ou `complet`. En court, l'adresse ne porte qu'un objet et un message sans nom d'élève ni détail du changement (« Changement dans le dossier d'un élève de 2nde B : voir le journal des modifications du widget », ou « … de 3 élèves (2nde B, 1re STAV) ») ; le message complet reste affiché dans la fenêtre « Signaler », avec un bouton pour le copier. En complet : objet et message entiers, l'adresse de l'alpha 0.73.10 à la lettre. Ne changent pas : « Ouvrir avec ma messagerie » (`mailto:`, qui ne passe ni par l'historique du navigateur ni par un serveur web) et les courriels du publipostage (module 23), dont le message **est** le courrier destiné à la famille : le raccourcir le viderait de son sens.

**P124 : si le widget quitte un jour GitHub Pages (alpha 0.73.11 : rien dans le code).** Tant que le widget est publié par GitHub Pages, aucune politique par en-tête HTTP n'est possible ; l'installation de secours (code collé dans Grist, sans politique) n'existe plus depuis l'alpha 0.73.6. Si le widget est un jour hébergé par un serveur de l'établissement ou de l'académie, il faudra : (1) servir `index.html` avec un en-tête `Content-Security-Policy` qui reprend la politique de la balise (adresses du nouveau serveur à la place de `juliancoline.github.io/IBR/`, par `ADRESSE_PUBLIQUE_LIB`) et y ajouter `frame-ancestors <adresse du serveur Grist>` (la page ne s'affiche alors que dans Grist) et, si on le souhaite, `report-to` pour être prévenu des blocages ; (2) publier `dist/` et `lib/` au même endroit, sans jamais retirer un fichier de `lib/` déjà publié ; (3) donner la nouvelle adresse dans chaque document Grist (« URL personnalisée ») ; (4) refaire `npm run test:navigateur` en remplaçant l'adresse publiée. Garder la balise meta : elle protège encore si l'en-tête est oublié.

### Bibliothèque de Grist : veille et contrôle (P123, alpha 0.73.11)

`index.html` charge `https://docs.getgrist.com/grist-plugin-api.js` à chaque ouverture, sans empreinte (le module 30 le redemande à la même adresse s'il n'est pas arrivé). Ce fichier n'a pas de numéro de version et Grist le change à ses mises à jour : c'est le seul code d'un autre site que le widget exécute. La politique limite ce site à ce seul fichier, mais ne vérifie pas son contenu. **Choix du propriétaire : on garde ce chargement** ; une copie figée dans `lib/` (avec empreinte) risquerait de ne plus s'entendre avec une nouvelle version de Grist (messages entre la page de Grist et le widget). On surveille donc le fichier :

- **outil de veille** : `node banc/veille_grist.js` télécharge le fichier, calcule ses empreintes (sha256 et sha384) et les compare à la dernière empreinte notée dans `banc/veille_grist.json`. Code de sortie 0 : même fichier, rien à faire ; 1 : fichier changé (ou aucune empreinte encore notée) : faire la procédure ci-dessous ; 2 : fichier injoignable ou illisible, rien n'est comparé. Si le poste ne joint pas `docs.getgrist.com` (proxy) : `NODE_USE_ENV_PROXY=1 node banc/veille_grist.js`, ou ouvrir l'adresse dans un navigateur, enregistrer le fichier (Ctrl+S) et lancer `node banc/veille_grist.js --fichier <chemin>`. L'outil n'écrit dans le registre qu'avec `--noter`. À lancer avant chaque publication du widget et après chaque annonce de mise à jour de Grist (par exemple une fois par mois) ;
- **procédure de contrôle**, à faire quand l'outil signale un changement : (1) ouvrir un document Grist réel qui utilise le widget (installé par son adresse), console du navigateur ouverte (F12) ; (2) vérifier que le widget s'affiche et reçoit les dossiers, et qu'aucune ligne « Content Security Policy » ou « Refused to » n'apparaît dans la console ; (3) faire une écriture simple (une note, puis « ↶ Annuler »), un PDF, un aperçu de modèle de document et un export Excel ; (4) onglet Réseau : la page ne contacte que `juliancoline.github.io/IBR/` et `docs.getgrist.com/grist-plugin-api.js` ; (5) si tout va bien, noter l'empreinte : `node banc/veille_grist.js --noter "contrôlé dans Grist <version, date>"` (ajouter `--fichier <chemin>` si le fichier a été enregistré à la main) et enregistrer `banc/veille_grist.json` dans le dépôt ; sinon, ne rien noter et signaler le problème (une nouvelle version de l'API peut demander d'adapter le module 30 ou la politique) ;
- **limites** : l'outil dit que le fichier a changé, pas s'il est sûr ; il ne protège pas un poste pendant l'intervalle entre deux relevés. Le registre est vide au départ : depuis le poste de travail de l'alpha 0.73.11, `docs.getgrist.com` était injoignable (proxy), la première empreinte reste à noter sur un poste qui le joint.

### Domaines, profils et propriété d'utilisateur

- 16 **domaines** (`DOMAINES`, module 17), chacun avec un niveau `Aucun`, `Lecture` ou `Modification`. Chaque page est rattachée à un domaine par `DOMAINE_PAGE`. Quatre domaines n'ouvrent aucune page : ils protègent des colonnes de la table des dossiers (`Donnees_bancaires`, `Donnees_medicales`, et depuis l'alpha 0.73.3 `Besoins_particuliers` et `Donnees_familiales`) ; pour eux, `Lecture` et `Modification` reviennent au même.
- 8 **profils** de départ (`PROFILS_DEFAUT`), recopiés dans la table `Droits_profils` par l'installation et modifiables ensuite dans Administration › Profils et droits.
- La table `Utilisateurs` (Email, Nom, Profil) a une colonne calculée par domaine, `Droits_profils.lookupOne(Profil=$Profil).<domaine> or "Aucun"`. L'administrateur crée dans Grist la **propriété d'utilisateur `Acces`** (table `Utilisateurs`, attribut `user.Email`, colonne `Email`) : les règles lisent alors `user.Acces.<domaine>`. Changer un profil ou un droit prend effet sans retoucher les règles.
- La personne connectée est reconnue par la table `Connexions` : le widget y ajoute une ligne vide, Grist y inscrit l'adresse (`user.Email`) par une formule de déclenchement, le widget la relit (`identifier`, module 17).

Profils de départ (L = Lecture, M = Modification, — = Aucun), recopiés de `PROFILS_DEFAUT` :

| Domaine | Administrateur | Infirmier | CPE | Direction | Intendance | Vie scolaire | Secrétariat | Enseignant |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Élèves (`Eleves`) | M | L | L | L | L | L | M | L |
| Données bancaires (`Donnees_bancaires`) | M | — | — | — | M | — | — | — |
| Données médicales (`Donnees_medicales`) | M | L | L | — | — | — | — | — |
| Besoins particuliers (`Besoins_particuliers`) | L | L | L | L | — | — | L | — |
| Situation familiale et pièces (`Donnees_familiales`) | L | — | L | L | — | L | L | — |
| FREGATA (`Fregata`) | M | — | — | L | L | — | M | — |
| Intendance (`Intendance`) | M | — | — | L | M | — | — | — |
| Vie scolaire (`Vie_scolaire`) | M | — | M | L | — | M | L | — |
| Statistiques (`Statistiques`) | M | L | L | L | L | L | L | L |
| Tableaux de travail (`Tableaux`) | M | — | M | M | M | M | M | M |
| Journal des modifications (`Journal`) | M | — | — | L | L | — | L | — |
| Conseil de discipline (`Discipline`) | M | — | — | M | — | — | M | — |
| Secrétariat (`Secretariat`) | M | — | — | M | — | — | M | — |
| Dossier scolaire (`Dossier_scolaire`) | M | — | — | L | — | — | M | — |
| Infirmerie (`Infirmerie`) | — | M | M | — | — | — | — | — |
| Administration (`Administration`) | M | — | — | — | — | — | — | — |

### Règles d'accès à saisir dans Grist (constante `REGLES`, module 17)

État recopié de `REGLES` le 3 décembre 2026 (lots 2 et 4 compris : alpha 0.73.3), complété le 8 décembre 2026 de la ligne de l'alpha 0.73.13 (P126, `Parametres_generaux`). Les règles de l'alpha 0.73.1 ont été ressaisies et testées sur le document pilote ; celles ajoutées par le lot 4 (tables `_dossiers` et `_instructeurs`, deux règles de colonnes) sont décrites dans `docs/NOTE_VERSION_0.73.md`. En cas de doute, `REGLES` fait foi.

L'onglet Administration › Règles Grist affiche ces blocs, un bouton « Copier » par condition, et vérifie ceux déjà saisis (`verifierRegles`, module 20). Chaque ligne est une règle de **refus** : quand la condition est vraie, les lettres indiquées passent en rouge (R lire, C créer, U modifier, D supprimer). Une seule ligne est une règle d'**autorisation** (lettres en vert, troisième élément `'autoriser'` dans `REGLES`) : la règle de colonnes du journal. Notations : `R_(X)` vaut `user.Acces.X not in ["Lecture", "Modification"]` (pas de lecture sur X) ; `M_(X)` vaut `user.Acces.X != "Modification"` (pas de modification sur X) ; `EDITE_ELEVES` vaut `M_(Eleves) and M_(Vie_scolaire) and M_(Intendance)` ; `SERVICE_DSC(r)` vaut `M_(Dossier_scolaire)` et ni (`r.Service == ""` avec Administration en Modification), ni (`r.Service == "intendance"` avec Intendance en Modification), ni (`"infirmerie"` avec Infirmerie en Modification), ni (`"viesco"` avec Vie_scolaire en Modification).

| Tables (ou colonnes) | Condition | Lettres |
|---|---|---|
| `Utilisateurs` | `R_(Administration) and rec.Email != user.Email` | R |
| | `M_(Administration)` | C U D |
| `Droits_profils` | `R_(Administration)` | R |
| | `M_(Administration)` | C U D |
| `Connexions` | `rec.Email != user.Email and R_(Administration)` | R |
| | `user.Access != OWNER` | U |
| | `rec.Email != user.Email and M_(Administration)` | C D |
| `Demarche_<n>_champs`, `_demandeurs`, `Sync_metadata` | `R_(Eleves)` | R |
| | `user.Access != OWNER` | C U D |
| `Demarche_<n>_dossiers`, `_instructeurs` (alpha 0.73.3) | `R_(Administration)` | R |
| | `user.Access != OWNER` | C U D |
| `Demarche_<n>_champs`, colonnes bancaires du formulaire | `R_(Donnees_bancaires)` | R |
| `Demarche_<n>_champs`, colonnes médicales du formulaire | `R_(Donnees_medicales)` | R |
| `Demarche_<n>_champs`, colonnes des besoins particuliers (alpha 0.73.3) | `R_(Besoins_particuliers)` | R |
| `Demarche_<n>_champs`, colonnes de la situation familiale et des pièces (alpha 0.73.3) | `R_(Donnees_familiales)` | R |
| `Corrections_DM` | `R_(Eleves)` | R |
| | `EDITE_ELEVES` | C U D |
| | `M_(Eleves) and rec.Colonne in ["_statut", "_date_sortie", "_motif_sortie", "_date_arrivee"]` | C U D |
| | `newRec.Colonne in ["id", "dossier_number"] or newRec.Colonne != rec.Colonne` | C U |
| `Eleves_hors_demarche` | `R_(Eleves)` | R |
| | `M_(Eleves)` | C U D |
| `Journal_modifications` | `R_(Journal) and R_(Administration)` | R |
| | `EDITE_ELEVES` | C |
| | `user.Access != OWNER` | U |
| | `M_(Administration)` | D |
| `Journal_modifications`, colonnes `Archive_le`, `Signale_le`, `Signale_a` | `user.Acces.Journal == "Modification" or user.Acces.Administration == "Modification"` | U (**autorisé**, en vert) |
| `Anomalies_decisions`, `Fregata_import` | `R_(Fregata)` | R |
| | `M_(Fregata)` | C U D |
| `Pension_parametres`, `Pension_ajustements`, `Pension_verrous`, `Intendance_eleves`, `Pension_avoirs` | `R_(Intendance)` | R |
| | `M_(Intendance)` | C U D |
| `Intendance_eleves`, colonnes `IBAN`, `BIC`, `Banque`, `Bureau`, `RIB`, `Lien_RIB`, `Mandat`, `Lien_mandat` | `R_(Donnees_bancaires)` | R |
| `Vie_scolaire_eleves`, `Plans_temporaires`, `Parametres_vie_scolaire` | `R_(Vie_scolaire)` | R |
| | `M_(Vie_scolaire)` | C U D |
| `Weekends_BTS`, colonne `Integre` | `M_(Intendance)` | U |
| `Weekends_BTS` | `R_(Vie_scolaire) and R_(Intendance)` | R |
| | `M_(Vie_scolaire) and M_(Intendance)` | C U D |
| | `M_(Intendance) and rec.Integre and rec.Integre != "[]"` | C D |
| `Tableaux_travail`, `Tableaux_valeurs` | `R_(Tableaux)` | R |
| | `M_(Tableaux)` | C U D |
| `Candidatures` | `R_(Vie_scolaire) and R_(Secretariat)` | R |
| | `M_(Vie_scolaire) and M_(Secretariat)` | C U D |
| `Infirmerie_carnet`, `Infirmerie_sante` | `R_(Infirmerie)` | R |
| | `M_(Infirmerie)` | C U D |
| `Discipline_membres`, `Discipline_conseils`, `Parametres_secretariat` | `R_(Discipline)` | R |
| | `M_(Discipline)` | C U D |
| `Dossier_scolaire` | `R_(Dossier_scolaire) and rec.Service != ""` et ni (`rec.Service == "intendance"` avec Intendance en Lecture ou Modification), ni (`"infirmerie"` avec Infirmerie), ni (`"viesco"` avec Vie_scolaire) | R |
| | `SERVICE_DSC(rec)` | C U D |
| | `SERVICE_DSC(newRec)` | U |
| `Modeles_documents` | `M_(Secretariat) and M_(Administration) and M_(Discipline)` | C U D |
| `Parametres_generaux` | `rec.Cle in ["effectifs_historiques", "effectifs_octobre_classes"] and M_(Statistiques)` | C U D |
| | `rec.Cle == "messagerie" and M_(Journal)` | C U D |
| | `rec.Cle not in ["effectifs_historiques", "effectifs_octobre_classes", "messagerie"] and M_(Administration)` | C U D |
| | `newRec.Cle != rec.Cle` | U |
| | `rec.Cle == "webmail_hotes" and user.Access != OWNER` (alpha 0.73.13, P126 : la liste des webmails au seul propriétaire du document ; à ajouter à la main en dernière ligne du bloc) | C U D |
| `Corbeille` | `(R_(Administration) and rec.Email != user.Email) or (rec.Domaine == "Infirmerie" and R_(Infirmerie)) or (rec.Domaine == "Donnees_bancaires" and R_(Donnees_bancaires))` | R |
| | `(rec.Email != user.Email or rec.Table in ["Utilisateurs", "Droits_profils"]) and M_(Administration)` | C |
| | `user.Access != OWNER` | U |
| | `M_(Administration) and rec.Email != user.Email` | D |
| `Notes_services` | `rec.Service == "infirmerie" and R_(Infirmerie) and rec.Email != user.Email` | R U D |
| | `R_(Eleves)` | C U D |
| | `M_(Administration) and rec.Email != user.Email` | C D |
| `Notes_services`, colonnes `Le`, `Auteur`, `Email` | `user.Access != OWNER` | U |
| `Notes_services`, colonnes `Service`, `Texte`, `Dossier` | `rec.Email != user.Email` | U |
| `Journal_acces` | `R_(Administration) and rec.Email != user.Email` | R |
| | `rec.Email != user.Email and M_(Administration)` | C |
| | `user.Access != OWNER` | U |
| | `M_(Administration)` | D |

Compléments lus dans le code :

- Dans `REGLES`, les tables de la démarche sont nommées par `tableDemarche` (module 01) : « Demarche_<numéro>_… » tant que le numéro est inconnu. `appliquerAnnee` (module 20) y met le numéro retenu, dans cet ordre : réglage « annee », sinon `Sync_metadata.demarche_number`, sinon le numéro lu dans le nom de la table source du widget (`numeroTableSource`). Plus aucun numéro n'est écrit dans le code (alpha 0.73.8).
- Les colonnes protégées de `Demarche_<n>_champs` sont recalculées d'après le formulaire relié (module 28) ; un bloc sans colonne n'est pas affiché. Quatre familles (`FAMILLES_PROT`, module 17) : `medicales`, `bancaires`, `besoins`, `familiales`. Valeurs de départ pour le formulaire pilote : `COLS_MEDICALES`, `COLS_BANCAIRES`, `COLS_BESOINS` (PAP, début du PAP, PAI, PPS, début du PPS, aménagement d'épreuve déjà obtenu), `COLS_FAMILIALES` (situation familiale des responsables 1 à 3). Une colonne n'entre que dans une famille : Grist refuse une colonne citée dans deux règles de colonnes d'une même table (`ACLRuleCollection.ts`) ; l'ordre `PRIORITE_PROT` tranche (bancaires, médicales, familiales, besoins). La profession, l'autorité parentale, la résidence, l'émancipation, les jugements, le livret de famille, la pièce d'identité et le suivi par l'aide sociale à l'enfance vont dans `familiales` quand le formulaire les contient ; la demande de bourse reste lisible par tous les profils qui lisent les élèves.
- **Colonne absente, pas vide.** Une règle de colonnes avec R refusé retire la colonne des données envoyées au widget (`grist.onRecords`, `fetchTable`) : elle n'existe pas dans la ligne. Le widget ne la lit donc jamais comme « Non » ou « aucun » : il n'affiche rien, ou `NON_COMMUNIQUE` (« non communiqué », module 01). Les fonctions `voitProtege(k)`, `voitBesoins()`, `voitFamille()`, `besoinLu(k)`, `besoinsLus()` (module 28) et `questionsAbsentes` (réponse inconnue quand aucune des questions d'un lien n'est reçue) portent cette règle ; `demarrer` (module 30) recalcule la correspondance quand les colonnes reçues changent en cours de session.
- **Ordre d'installation.** Une règle qui lit `user.Acces.<domaine>` avant que la colonne du domaine existe dans `Utilisateurs` trouve une valeur vide : `not in ["Lecture", "Modification"]` est vrai, la colonne est fermée à tous, autorisés compris. `chargerProfil` relève les domaines sans colonne (`S.domainesAbsents`) ; l'administration demande alors « Compléter l'installation » (onglets Installation, Profils et droits, Règles Grist, premiers pas) et `verifierRegles` le compte comme écart bloquant.
- La règle du propriétaire (`user.Access in [OWNER]`, tout permis) n'est pas à saisir : l'écran demande de cocher dans Grist l'option qui l'ajoute en tête de chaque table.
- Règles par défaut (« Toutes ») : l'écran demande de garder les deux lignes d'origine, `user.Access in [EDITOR, OWNER]` tout permis et `user.Access in [VIEWER]` avec seulement R permis, et liste les tables du document qui n'ont pas de règle propre. L'écran et le commentaire placé au-dessus de `etatRegles` précisent qu'une table sans règle propre est donc lisible et modifiable par tout Éditeur, et qu'il ne faut pas ajouter de refus à ces règles par défaut (Grist s'y reporterait aussi pour les lettres qu'une règle de table laisse neutres).
- L'écran demande aussi de décocher, dans les règles spéciales, l'option qui autorise les Éditeurs à modifier la structure (sinon, d'après le texte de l'écran, un Éditeur pourrait contourner toutes les règles) ; une fois les profils actifs, seul le propriétaire du document crée des tables et des colonnes (`structureModifiable`, module 17). Il demande enfin de mettre « Hériter des droits d'accès » sur « Aucun » dans « Gérer les utilisateurs », car tout propriétaire du document voit toutes les données, quel que soit son profil dans le widget.
- Un commentaire du code (au-dessus de `SERVICE_DSC`) rappelle le fonctionnement des règles tel que vérifié par l'auteur dans le code de Grist 1.7.23 : chaque lettre est jugée seule (U ne demande pas R) ; pour C, `rec` et `newRec` désignent la ligne créée ; pour U, `rec` est la ligne avant et `newRec` la ligne après ; une règle de colonnes ne porte que sur R et U ; les colonnes remplies par formule à la création (`Auteur`, `Email`, `Le`…) prennent la valeur envoyée si on en fournit une, seule une règle les protège.
- Décisions de l'établissement (`docs/DECISIONS.md`) reprises dans le code (module 17) : `PROFILS_MEDICAUX` (`CPE`, `Infirmier`, `Administrateur`) pour les données médicales ; `PROFILS_BESOINS` (`Administrateur`, `Direction`, `Secrétariat`, `CPE`, `Infirmier`) pour les besoins particuliers ; `PROFILS_FAMILIAUX` (`Administrateur`, `Direction`, `Secrétariat`, `CPE`) pour la situation familiale et les pièces. L'onglet Profils et droits signale tout autre profil qui ouvre l'un de ces domaines, et l'Administrateur qui garde « Données médicales » (réglage de départ, constat 47) (`alertesMedicales`).
- Pièces annexes du dossier scolaire (module 24) : d'après leur nom, une pièce de la situation familiale ou d'identité ne peut être rangée qu'aux services secrétariat ou vie scolaire (`familialeAnnexe`, vie scolaire depuis l'alpha 0.73.4), un PAP, PAI, PPS, aménagement ou une notification MDPH qu'au secrétariat ou à l'infirmerie (`servicesAnnexe`, `annexePermise`). C'est un contrôle du widget : la règle de `Dossier_scolaire` ne lit pas le nom de la pièce.

## Dictionnaire des tables

Tables lues par le widget. Le widget crée 31 tables. Toutes les 31 forment `TABLES_WIDGET` (module 20) : la sauvegarde les lit et la restauration les réécrit (`Eleves_hors_demarche` y est entrée en alpha 0.73.2, lot 3). Le module 20 peut en outre réécrire n'importe laquelle par l'annulation et la corbeille, et purger les lignes des élèves partis dans les tables par dossier (`TABLES_PAR_DOSSIER`). Les colonnes `Modifie_le`, `Cree_le`, `Le`… sont des formules de date (`NOW()`) et `Modifie_par`, `Auteur`… des formules d'auteur, recalculées par Grist à la création ou à la modification de la ligne ; `Eleve` est une formule qui retrouve « NOM Prénom » d'après le numéro de dossier.

### Tables de la synchronisation (jamais écrites par le widget)

| Table | Rôle | Colonnes lues par le widget | Écrite par |
|---|---|---|---|
| `Demarche_<n>_champs` | Source du widget : une ligne par dossier d'inscription, une colonne par question du formulaire. | `dossier_number` et les colonnes reliées par le module 28 (noms internes `COL`, `RESP(n)`, `AUTORISATIONS`, `COL_SANTE`, `COLS_BANCAIRES`…) | OTP (règle : propriétaire seulement). À compléter : fonctionnement d'OTP. |
| `Demarche_<n>_dossiers` | Liste des dossiers (tous états, ceux non retenus compris), lue par l'onglet Synchronisation (module 17 bis) pour contrôler ce que reçoit le widget ; réservée à l'administration depuis l'alpha 0.73.3. | À compléter : colonnes non décrites dans le code. | OTP |
| `Demarche_<n>_demandeurs` | Déposant de chaque dossier, utilisé quand une information du formulaire est lue « chez le déposant » (module 28). | `dossier_number`, `civilite`, `nom`, `prenom`, `email`, `usager_email` | OTP |
| `Demarche_<n>_instructeurs` | Citée seulement dans `REGLES` (lecture réservée à l'administration depuis l'alpha 0.73.3) ; non lue. | — | OTP |
| `Sync_metadata` | État de la synchronisation, lu au démarrage (module 30, première ligne seulement → `S.syncMeta`) et par l'onglet Synchronisation (module 17 bis) et l'alerte de l'accueil (`etatSynchro`, module 20). | `demarche_number` (numéro de la démarche) ; `last_sync_at` (date ISO de la dernière synchronisation) ; `last_sync_status` (« success » ou une forme proche = réussite, tout autre texte = échec) ; `last_sync_duration` (secondes) ; `filters_hash` (texte JSON des filtres, d'où le widget tire `statuts`, la liste des états retenus, et `date_debut`) ; `force_full_sync` (affiché « oui » / « non » dans l'onglet Synchronisation). Le jeu fictif du banc a ces six colonnes. | OTP. À compléter (P133) : les autres colonnes, les valeurs possibles du statut et le sens exact de `filters_hash`, d'après la documentation d'OTP. |

### Tables du widget

| Table | Rôle | Colonnes | Créée / écrite par |
|---|---|---|---|
| `Utilisateurs` | Personnes déclarées et leur profil ; source de la propriété d'utilisateur `Acces`. | `Email`, `Nom`, `Profil`, une colonne calculée par domaine | 17 (installation, onglet Utilisateurs) |
| `Droits_profils` | Niveau de chaque profil pour chacun des 16 domaines. | `Profil` et une colonne par domaine | 17 (installation, onglet Profils et droits) |
| `Connexions` | Reconnaissance de la personne connectée. | `Email` (formule `user.Email`), `Le` | 17 (`identifier`) ; 20 (purge, 183 jours) |
| `Parametres_generaux` | Réglages rangés par clé (JSON) : `annee`, `etablissement`, `classes`, `regimes`, `options`, `sauvegarde`, `formulaire`, `messagerie`, `effectifs_historiques`, `effectifs_octobre_classes` ; et notamment `services_notes`, `webmail_hotes`, `accueil_profils` (P134) et `aide_questions` (P132), réservées à l'administration (`TABLE_PARAM`, module 17). | `Cle`, `Valeur`, `Modifie_le`, `Modifie_par` | créée par `assurerTableParam` (17) ; écrite par `paramEcrire` (17) depuis les modules 05, 05 bis, 07, 10, 17 bis, 20, 28 et 29 |
| `Parametres_vie_scolaire` | Réglages de la vie scolaire : `vie_scolaire`, `plans_internat`, `plans_icones`. | `Cle`, `Valeur`, `Modifie_le`, `Modifie_par` | 17 (création) ; 15 (`paramEcrire`) |
| `Parametres_secretariat` | Réglages du conseil de discipline : clé `discipline`. | `Cle`, `Valeur`, `Modifie_le`, `Modifie_par` | 18 (création ; écriture par `paramEcrire` du module 17) ; `assurerTableParam` (17) la crée aussi si elle manque |
| `Pension_parametres` | Tarifs de l'année : clé `tarifs` (JSON). | `Cle`, `Valeur`, `Modifie_le`, `Modifie_par` | 11 (création, `enregistrerTarifs`) ; 17 bis (classe renommée) ; 17 (suppression des anciennes clés) |
| `Pension_ajustements` | Saisies manuelles du calcul de pension, une ligne par élève. | `Dossier`, `Eleve`, `Donnees` (JSON), `Modifie_le`, `Modifie_par` | 11 (création) ; 12, 15 |
| `Pension_verrous` | Lots de facturation validés : montants figés par trimestre et par lot. | `Cle`, `Periode`, `Lot`, `Donnees` (JSON), `Nb`, `Total`, `Verrouille_le`, `Verrouille_par` | 12 |
| `Pension_avoirs` | Avoirs, régularisations et propositions ignorées sur les trimestres verrouillés. | `Numero`, `Dossier`, `Eleve`, `Classe`, `Periode`, `Lot`, `Tiers`, `Mode`, montants (en texte), `Motif`, `Statut`, `Commentaire`, `Cree_le`, `Cree_par`, `Transmis_le` | 21 |
| `Intendance_eleves` | Données d'intendance par élève : tiers payeur, échéances, commentaire, alerte FREGATA ignorée ; anciennes colonnes bancaires. | `Dossier`, `Tiers_responsable`, `Echeances`, `Commentaire`, `Lien_commentaire`, `Alerte_ignoree`, `IBAN`, `BIC`, `Banque`, `Bureau`… `Eleve` | 13 (création, migration) ; 12 |
| `Corrections_DM` | Une correction par dossier et par colonne, appliquée par-dessus les dossiers synchronisés sans les modifier. | `Dossier`, `Colonne`, `Champ`, `Valeur`, `Valeur_origine`, `Date_effet`, `Cree_le`, `Auteur` | 05 ter (création, `actionsModif` appelée par 06, 09, 12, 13, 19) ; 10 (annulation) ; 12 (`Date_effet`) ; 17 bis et 20 (purge) |
| `Journal_modifications` | Historique de toutes les corrections (avant, après, origine), archivage et signalement. | `Date_heure`, `Auteur`, `Dossier`, `Eleve`, `Classe`, `Champ`, `Colonne`, `Ancienne_valeur`, `Nouvelle_valeur`, `Origine`, `Saisi_le`, `Date_effet`, `Archive_le`, `Signale_le`, `Signale_a` | 05 ter (création) ; 05 ter, 09, 10, 12, 15, 21 (lignes ajoutées, `ligneJournal`, module 10) ; 20 (annulation) ; 17 bis et 20 (purge des archives) |
| `Anomalies_decisions` | Décision prise sur un écart entre dossier et FREGATA. | `Cle`, `Dossier`, `Eleve`, `Champ`, `Valeur_DM`, `Valeur_FREGATA`, `Decision`, `Decide_le`, `Decide_par` | 05 ter (création) ; 09 |
| `Fregata_import` | Dernier export « Apprenants » de FREGATA, remplacé en entier à chaque import (sans les en-têtes bancaires). | une colonne par en-tête, `Importe_le`, `Fichier` | 09 ; 17 (créée vide à l'installation, colonnes `Nom`, `Date_naiss`, `Importe_le`, `Fichier`, pour que sa règle puisse être posée) |
| `Eleves_hors_demarche` | Élèves présents dans FREGATA sans dossier, intégrés sous un numéro négatif. | `Dossier`, `Nom`, `Prenom`, `Origine`, `Cle_FREGATA`, `Ajoute_le`, `Auteur` | 05 ter (création) ; 09 (intégration, retrait) |
| `Vie_scolaire_eleves` | Chambre et remarque de vie scolaire de chaque élève. | `Dossier`, `Chambre`, `Remarque`, `Eleve` | 15 |
| `Plans_temporaires` | Copies d'un plan d'internat pour une location ou un accueil d'invités. | `Titre`, `Date`, `Base`, `Donnees` (JSON) | 17 et 15 (création) ; 15 |
| `Weekends_BTS` | Nuits de week-end des étudiants de BTS internes, nuits intégrées aux pensions. | `Dossier`, `Nuits` (JSON), `Annee`, `Integre` (JSON), `Eleve` | 15 |
| `Tableaux_travail` | Un tableau de travail par ligne, plus une ligne réservée « (dossiers des tableaux) ». | `Nom`, `Config` (JSON), `Modifie_le` | 08 |
| `Tableaux_valeurs` | Une ligne par cellule remplie d'un tableau de travail. | `Tableau` (référence), `Dossier`, `Colonne`, `Valeur` | 08 |
| `Discipline_membres` | Composition du conseil de discipline. | `Civilite`, `Nom`, `Prenom`, `Fonction`, `Email`, `Qualite` | 18 |
| `Discipline_conseils` | Séances du conseil de discipline. | `Date`, `Heure`, `Dossier`, `Donnees` (JSON), `Eleve` | 18 |
| `Candidatures` | Candidatures maître au pair (vie scolaire) et instances (secrétariat). | `Type`, `Dossier`, `Statut`, `Modifie_le`, `Modifie_par`, `Eleve` ; `Resp` et `Commentaire`, jamais remplies, seulement dans un document installé avant l'alpha 0.73.13 (P97) | 19 |
| `Infirmerie_carnet` | Carnet de bord de l'infirmerie. | `Dossier`, `Texte`, `Particulier`, `Le`, `Auteur`, `Eleve` | 19 (création) ; 19 bis |
| `Infirmerie_sante` | Fiche santé de chaque élève (JSON). | `Dossier`, `Donnees`, `Modifie_le`, `Modifie_par`, `Eleve` | 19 (création) ; 19 bis (`majSante`, appelée aussi par le module 25) |
| `Dossier_scolaire` | Pièces numérisées par élève et par service (liens vers Fichiers), pièces d'examen ; lignes réservées `_referentiel` et `_examens`. | `Dossier`, `Piece`, `Libelle`, `Service`, `Statut`, `Lien`, `Validite`, `Note`, `Donnees` (JSON), `Modifie_le`, `Modifie_par`, `Eleve` | 24 (création) ; 24, 25 (fonctions appelées aussi depuis la fiche santé du module 19 bis) |
| `Modeles_documents` | Modèles des documents PDF et des courriers, plus `_commun` (charte et logos). | `Cle`, `Nom`, `Donnees` (JSON), `Modifie_le`, `Modifie_par` | 14 bis (`enregistrerModele`, appelée par la page des modèles, module 22, par le publipostage, module 23, et par les candidatures des parents, module 19) |
| `Notes_services` | Notes entre services ; lignes techniques `_abonnement` et `_visites` par personne. | `Le`, `Auteur`, `Email`, `Service`, `Texte`, `Dossier`, `Lu_par`, `Supprime_le`, `Supprime_par` | 26 (création, notes) ; 27 (ligne `_visites`, par `ecrireNotes` du module 26) |
| `Journal_acces` | Consultations de données médicales, bancaires, de besoins particuliers ou de situation familiale (une ligne par élève, nature et contexte, une fois par session). | `Le`, `Auteur`, `Email`, `Dossier`, `Eleve`, `Donnees`, `Contexte` | 20 (création, `envoyerConsultations`, purge à 365 jours) |
| `Corbeille` | Copie de chaque ligne supprimée par le widget, regroupée par lot, pour restauration. | `Le`, `Auteur`, `Email`, `Table`, `Domaine`, `Libelle`, `Lot`, `Donnees` (JSON) | 20 (création, `executerSuivi`, restauration, purge à 30 jours) |

Le détail des colonnes, des clés de réglage et des formats JSON se trouve dans le chapitre du module qui crée chaque table.

## Table des matières des modules

Le chapitre « Les modules » suit l’ordre d’assemblage. Les rappels écrits en tête de chaque groupe de modules et les deux listes propres au socle (ce que le code attend de `src/widget.html`, ce que le navigateur garde hors Grist) sont regroupés dans les annexes.

| Module | Fichier | Section (commentaire de tête) | Sujet |
|---|---|:-:|---|
| 00 | `00_en_tete.js` | — | En-tête du fichier assemblé (commentaires : version, table source, niveau d’accès requis) |
| 01 | `01_section_01_correspondance_avec_les_colonnes.js` | 1 | Correspondance avec les colonnes Grist |
| 02 | `02_section_02_utilitaires.js` | 2 | Utilitaires |
| 02 bis | `02_section_02b_graphiques.js` | 2 bis | Graphiques communs : comptes, barres et anneaux (HTML), échelle des axes (P112 : sortis du module 07) |
| 03 | `03_section_03_champs_disponibles_pour_les.js` | 3 | Champs disponibles pour les tableaux de travail (lecture seule) |
| 03 bis | `03_section_03b_logos_interface_beau_regard.js` | 3 bis | Logos « Interface Beau Regard » : tracés vectorisés et fonctions qui les dessinent (P103 : sortis du module 04) |
| 04 | `04_section_04_etat_de_l_application.js` | 4 | État de l'application |
| 05 | `05_section_05_menu.js` | 5 | Menu |
| 05 bis | `05_section_05b_aide.js` | 5 bis | Aide (P109 : sortie du module « Menu ») |
| 05 ter | `05_section_05c_corrections_et_suivi.js` | 5 ter | Corrections et suivi des modifications : moteur commun à toutes les pages (tables de suivi, `chargerSuivi`, `appliquerCorrections`, `recalculer`, `actionsModif`, `executer`, `lancer`), P114 : sorti du module 09 |
| 06 | `06_section_06_eleves_annuaire_fiche.js` | 6 | Élèves (annuaire + fiche) ; depuis P114, P117 et P118 : formulaire « Modifier les données », réponses du formulaire dans les onglets, PDF de la fiche |
| 07 | `07_section_07_statistiques.js` | 7 | Statistiques |
| 08 | `08_section_08_tableaux_de_travail_stockage.js` | 8 | Tableaux de travail : stockage dans deux tables Grist |
| 09 | `09_section_09_synchronisation_fregata.js` | 9 | Synchronisation FREGATA (import, rapprochement, anomalies, page FREGATA ; P114 : le moteur des corrections est au module 5 ter) |
| 10 | `10_section_10_journal_des_modifications.js` | 10 | Journal des modifications |
| 11 | `11_section_11_tarifs_remises_de_stage.js` | 11 | Tarifs (remises de stage, tarifs, bilan par classe) |
| 12 | `12_section_12_pensions_calcul_eleve_par.js` | 12 | Pensions : calcul élève par élève |
| 13 | `13_section_13_donnees_d_intendance_par.js` | 13 | Données d'intendance par élève (tiers payeur, échéances, mandat, RIB) — l'import du tableau annexe est retiré en alpha 0.61 : le mode de paiement vient désormais de la démarche (question « mode de paiement »), de FREGATA ou d'une saisie |
| 13 bis | `13_section_13b_lettres.js` | 13 bis | Lettres : mise en forme commune (formule d'appel, civilités, dates, adresse, texte enrichi), P112 : sortie du module 18 |
| 14 | `14_section_14_export_pdf_jspdf_charge.js` | 14 | Export PDF (jsPDF chargé à la demande depuis `lib/`) |
| 14 bis | `14_section_14b_moteur_de_documents.js` | 14 bis | Moteur de documents : catalogue et réglages des PDF, lecture et écriture des modèles, champs, en-tête et pied des courriers, lettres d'une page, aperçu (P116 : sorti du module 22) |
| 15 | `15_section_15_vie_scolaire_recapitulatif_des.js` | 15 | Vie scolaire : récapitulatif des autorisations et cahiers |
| 16 | `16_section_16_options_meme_principe_que.js` | 16 | Options (même principe que le récapitulatif des autorisations) |
| 17 | `17_section_17_profils_droits_et_administration.js` | 17 | Profils, droits et administration |
| 17 bis | `17_section_17b_administration_reglages.js` | 17 bis | Administration : onglets de réglage (liste de mise en place, année, classes et alternance, régimes, synchronisation, données et RGPD), P118 : sortis du module 20 |
| 18 | `18_section_18_secretariat_conseil_de_discipline.js` | 18 | Secrétariat : conseil de discipline (composition, séances, convocations en publipostage) |
| 19 | `19_section_19_candidatures_maitre_au_pair.js` | 19 | Candidatures (maître au pair, instances) |
| 19 bis | `19_section_19b_infirmerie.js` | 19 bis | Infirmerie : fiche santé, carnet de bord, dispense d'EPS (P115 : sortie du module 19) |
| 20 | `20_section_20_outils_transverses_chargement_par.js` | 20 | Outils transverses : chargement par chapitre, année scolaire, classes et régimes (référentiels), état de la synchronisation, consultation seule, tri et filtres mémorisés, registre des tables, annulation et corbeille, vérification des règles, RGPD, sauvegarde (P118 : onglets de réglage au module 17 bis, recherche de l'accueil au module 05, PDF de la fiche au module 06) |
| 21 | `21_section_21_pensions_avoirs_sur_les.js` | 21 | Pensions : avoirs sur les lots verrouillés (démissions, montants revus à la baisse) |
| 22 | `22_section_22_modeles_de_documents_tous.js` | 22 | Modèles de documents : la page de réglage (liste, réglages, aperçu en direct ; P116 : le moteur est au module 14 bis) |
| 23 | `23_section_23_secretariat_publipostage_libre_certificats.js` | 23 | Secrétariat : publipostage libre (certificats, attestations, courriers) et courriels aux familles |
| 24 | `24_section_24_dossier_scolaire.js` | 24 | Secrétariat : dossier scolaire (alpha 0.63) |
| 25 | `25_section_25_examens.js` | 25 | Secrétariat : examens (alpha 0.68) — inscription aux examens et aménagements d'épreuve |
| 26 | `26_section_26_notes.js` | 26 | Notes entre services (alpha 0.69) — panneau à droite, ouvert depuis l'accueil ou la barre |
| 27 | `27_section_27_visite_guidee.js` | 27 | Visite guidée (alpha 0.70) : une visite par espace (accueil, Élèves, Statistiques, Tableaux, Intendance, Vie scolaire, Secrétariat, Infirmerie, Administration) |
| 28 | `28_section_28_formulaire.js` | 28 | Formulaire de la démarche : correspondance des colonnes (alpha 0.71) |
| 29 | `29_section_29_premiers_pas_guides.js` | 29 | Premiers pas guidés (alpha 0.72) |
| 29 bis | `29_section_29b_application_du_profil.js` | 29 bis | Application du profil à chaque page (`avecProfil`), en fin d'assemblage avant la connexion (P115 : sortie du module 19, avec la ligne du dossier scolaire du module 24 ; P119 : les pages viennent du registre des pages, module 04) |
| 30 | `30_section_30_connexion_a_grist.js` | 30 | Connexion à Grist |

# Les modules

## Module 00 : 00_en_tete.js

**Rôle.** Trois lignes de commentaire placées en tête du fichier assemblé : nom et version du widget, table source attendue, niveau d'accès requis (« Accès complet »). Aucun code.

**Points délicats.**

- Depuis P95 (alpha 0.73.10), la première ligne ne porte plus de numéro mais la marque `{VERSION_WIDGET}` : `construire.js` la remplace par la valeur de `VERSION_WIDGET` (module 01) dans `dist/widget_eleves_JS.js`, comme celle du commentaire de tête de `src/widget.html` dans `index.html` et `dist/index.html`. Il s'arrête si cette marque manque, ou si une autre mention « Gestion des élèves <version> » des sources ne concorde pas. Voir « Procédure de changement de version ».
- La deuxième ligne cite la table source sous la forme `Demarche_<numéro>_champs` : aucun numéro d'établissement n'y figure (alpha 0.73.8).

---

## Module 01 : 01_section_01_correspondance_avec_les_colonnes.js

**Rôle.** Dictionnaire des noms internes : à quelle colonne de la table `Demarche_<numéro>_champs` correspond chaque information lue par le widget. Il porte aussi les réglages globaux de l'établissement (date de rentrée, numéro de démarche, identité), les référentiels des régimes et des classes (vides au départ, remplis par le module 20) et les noms de plusieurs tables.

### Constantes et variables

| Nom | Contenu |
|---|---|
| `COL` | Nom interne → nom de colonne de la démarche : `nom`, `prenom`, `prenomsCI`, `civilite`, `classe`, `inscription`, `regime`, `naissance`, `lieuNaissance`, `nationalite`, `adresse`, `email`, `tel`, `enFrance`, `etabOrigine`, `etabOrigine2`, `classeOrigine`, `diplome`, `lv`, `options`, `vehicule`, `modePaiement`, `pap`, `papDebut`, `pai`, `pps`, `ppsDebut`, `amenagement`, `bourse`, `alesa`, `labels` (`A_label_names`), `dossier` (`dossier_number`). |
| `RESP(n)` | Fonction : colonnes du responsable n° 1, 2 ou 3 (`lien`, `civilite`, `nom`, `prenom`, `situationFam`, `adresse`, `email`, `tel`, `telPro`). Le prénom du responsable 3 a un nom de colonne particulier. |
| `P` | Noms des données de suivi propres au lycée, rangées comme des corrections et jamais dans les tables de la démarche : `_statut`, `_date_sortie`, `_motif_sortie`, `_date_arrivee`, `_boursier`, `_paiement`. |
| `NON_VENU`, `DEMISSION` | Les deux valeurs possibles de `_statut` (« Non venu », « Démissionnaire ») ; un statut vide signifie « Inscrit ». |
| `DATE_RENTREE` (`let`) | Au départ : 1er septembre de l'année scolaire en cours (`rentreeParDefaut()`, année comptée d'août à juillet), toujours une date valide. Remplacée par `appliquerAnnee` (module 20) d'après le paramètre « annee ». |
| `NUM_DEMARCHE` (`let`) | Vide au départ (alpha 0.73.8). Posé par `appliquerAnnee` : réglage « annee », sinon `Sync_metadata`, sinon nom de la table source. Peut rester vide : tout le code prévoit ce cas. |
| `NUMERO_INCONNU`, `tableDemarche(suffixe, num)`, `libDemarche(num)` | « <numéro> » ; nom d'une table de la démarche (« Demarche_<numéro>_champs » quand le numéro est inconnu : un nom qui n'existe dans aucun document) ; « démarche n°123 » dans une phrase, ou « démarche » tout court. |
| `ETAB` (`let`) | `{ nom, ville, adresse, titre, termine }`, lu dans `Parametres_generaux` (clé « etablissement »). `nomEtab()` et `titreEtab()` en donnent le nom et le titre de l'accueil (à défaut : « GESTION DES ÉLÈVES »). |
| `VERSION_WIDGET` | Nom de la mise à jour, affiché dans la barre, sur l'accueil et dans l'aide. **Seul endroit où s'écrit le numéro de version** (P95) : `construire.js` le lit (déclaration `const VERSION_WIDGET = '…';` en début de ligne, une seule fois) et le recopie ailleurs. |
| `COULEURS_ESPACE` | Une couleur par espace (`accueil`, `eleves`, `stats`, `tableaux`, `intendance`, `viesco`, `secretariat`, `infirmerie`, `admin`). |
| `T_HORS`, `T_AVO`, `T_MOD`, `T_NOTES`, `T_DSC`, `T_TAB`, `T_VAL` | Noms de tables : `Eleves_hors_demarche`, `Pension_avoirs`, `Modeles_documents`, `Notes_services`, `Dossier_scolaire`, `Tableaux_travail`, `Tableaux_valeurs`. Les autres noms de tables sont définis dans les modules qui les gèrent. |
| `REF_REGIMES` (`let`) | Liste des régimes de l'établissement, chacun `{ nom, categorie, court }`. Vide au départ. |
| `CATEGORIES_REGIME` | Les six catégories qui décident du comportement du widget : `interne`, `interne-externe`, `demi-pension`, `externe`, `map`, `autre`. |
| `REGIME_MAP`, `REGIMES_CONNUS` | Valeurs de secours, servies seulement tant qu'aucun régime n'est enregistré (référentiel `REF_REGIMES` vide) : « Maître au pair » (secours de `regimeMAP()`) ; « Interne », « Demi-pensionnaire », « Externe », « Interne-externé » et `REGIME_MAP`. La légende des effectifs (module 06) les reconnaît aussi pour garder ses quatre couleurs d'origine. Le commentaire du code le dit depuis P96. |
| `AUTORISATIONS` | Onze triplets [libellé, colonne de la démarche, clé] : présence le matin et le soir, sorties, repas du mercredi, élève majeur interlocuteur, associations, photos, droit à l'image, voix. La **clé** (`presentMatin`, `presentSoir`, `sortieSansCours`, `repasMercredi`, `sortieMercredi`, `departMercredi`, `majeurInterlocuteur`, `associations`, `photos`, `image`, `voix`) désigne l'autorisation partout ; le libellé de départ est sans horaire et `majLibellesAutorisations` (module 28) y pose le libellé du moment. |
| `colAut(cle)`, `cleAut(col)` | Colonne d'une autorisation par sa clé (une clé inconnue lève une erreur tout de suite) ; clé d'après la colonne (`''` pour une autorisation ajoutée ou « véhiculé »). |
| `CLES_FORM_AUT`, `cleFormAut(cle)` | Correspondance figée clé → identifiant déjà enregistré dans les documents (« aut0 » à « aut10 » : correspondance du formulaire, tableaux de travail `f_aut5`…). |
| `LIBELLES_AUT_NEUTRES`, `LIBELLES_AUT_HORAIRES`, `HORAIRES_AUT` (`let`) | Libellés de départ sans horaire ; gabarits avec horaire des deux présences et de la sortie du mercredi ; horaires du moment par clé, posés par `majLibellesAutorisations`. |
| `REGLES_CONCERNE`, `CONCERNE_DEFAUT` | Les cinq règles « qui est concerné » (`tous`, `encadrees`, `hors-postbac`, `hors-externes`, `majeurs`) et la règle de départ de chaque autorisation, celle de l'établissement pilote. |
| `BOOL_COLS` | Ensemble des colonnes Oui / Non (les autorisations et « véhiculé »), corrigées sous la forme « Oui » / « Non ». |
| `OPTIONS`, `ORDRE_CLASSES`, `EFFECTIFS` | Tableaux vides au chargement, remplis sur place par `appliquerClasses` (module 20). |
| `REF_CLASSES` (`let`) | `null` puis `Map` nom de classe → fiche de la classe (`court`, `couleur`, `postbac`, `examen`, et les autres réglages posés par le module 20). |
| `PALETTE` | Huit couleurs (couleur proposée aux classes nouvelles, `appliquerClasses`, module 20). Les graphiques pluriannuels ont leur propre palette nommée, `PALETTE_ANNEES` (module 07, P110). |
| `SANS_OBJET` | Texte « sans objet » (date d'effet d'une simple correction de saisie), utilisé par les modules 05 ter et 12. |
| `NON_COMMUNIQUE` | Texte « non communiqué » (alpha 0.73.3) : réponse d'une colonne protégée que le profil ne lit pas, ou qui n'arrive pas. Jamais « Non » ni « aucun » à sa place. Utilisé par les modules 03, 06, 19, 25 et 28. |

### Fonctions

**Régimes**

- `categorieAuto(nom)` : devine la catégorie d'un régime d'après son nom (sans accents ni ponctuation). Renvoie une clé de `CATEGORIES_REGIME`.
- `courtRegimeAuto(nom, cat)` : libellé court par défaut (INT, INT-E, DP, E, MAP, sinon les initiales).
- `categorieRegime(r)` : catégorie enregistrée du régime, sinon devinée.
- `estCategorie(e, ...cats)` : vrai si le régime de l'élève `e` est dans l'une des catégories données. C'est la fonction à utiliser pour tester « interne », « demi-pensionnaire »…
- `regimesDe(...cats)`, `regimesTarif()`, `regimeFacture(cat)` : régimes d'une catégorie ; régimes facturés (tous sauf `externe` et `map`).
- `courtRegime(r)`, `regimeMAP()`, `listeRegimes()` : libellé court ; nom du régime maître au pair ; liste des régimes enregistrés (sinon `REGIMES_CONNUS`).

**Élèves**

- `statutEleve(e)`, `estInscrit(e)` : statut affiché ; vrai si aucun statut de sortie.
- `cas(e)` : liste des motifs de « cas particulier » (`e._cas`, calculée ailleurs).
- `sexe(e)` : « F », « G » ou vide d'après la civilité (« Mme », « M »).
- `boursier(e)` : vrai si `_boursier` vaut « Oui ».

**Dates**

- `dmy(s)` : texte « JJ/MM/AAAA » → date (UTC), ou `null`.
- `rentreeParDefaut(auj)` : « 01/09/AAAA » de l'année scolaire en cours (alpha 0.73.8).
- `anneeScolaire()` : texte « 2026-2027 » tiré de `DATE_RENTREE`, rangé ici à côté de sa source (P101 : il était au module 20). Sert au titre du PDF des tarifs, au champ `{annee_scolaire}` des modèles, à l'onglet Année scolaire, au dossier scolaire, à la sauvegarde, à l'accueil, au titre et au PDF de l'effectif (module 06) et aux onglets d'octobre et pluriannuel (module 07). Depuis l'alpha 0.73.13 (P101, décision du 8 décembre 2026 : la date de rentrée fait foi partout), il sert aussi aux titres de l'intendance (pensions, bilan, PDF des lots, avoirs, tableau des tarifs) ; `anneeTarifs` est retirée. `anneeRentree()` (alpha 0.73.13) : la première des deux années (« 2026 »), pour les noms des fichiers de la liste des avoirs (module 21) ; `anneeScolaire` s'appuie dessus. La numérotation des avoirs garde l'année du calendrier des tarifs (`anneeDebutTarifs`, module 11).

**Autorisations (alpha 0.73.8)**

- `horairesQuestion(nomColonne, plage)` : horaires lus dans le nom d'une colonne (« …a_partir_de_8h00_10h_le_lundi… » → « 8h (10h le lundi) » ; plage « …de_13h00_a_18h30 » → « 13h–18h30 »). Rend `''` si rien n'est reconnu, ou si le nom contient une heure de plus que celles reconnues (on ne sait pas laquelle retenir). Fonction pure.
- `horairesAutorisation(cle, reel)`, `libelleAutorisation(cle, reel)` : horaires et libellé d'une autorisation d'après la question réellement reliée.
- `regleConcerne(cle, reglage)` : règle « qui est concerné » d'une autorisation (réglage `S.reglesConcerne`, sinon `CONCERNE_DEFAUT`, sinon `tous`) ; `reglesConcerneSures(j)` : réglage relu ramené aux clés et aux règles connues, différentes de la valeur de départ.
- `aujourdhui()` : date du jour au format français.

**Classes**

- `couleurClasse(c)` : couleur de la classe, filtrée par `couleurSure` (module 02) car elle est relue d'une table puis placée dans un attribut `style`.
- `examenDeClasse(c)`, `examenPropose(nom)` : examen enregistré pour la classe ; proposition d'après le nom (Terminale → Baccalauréat, « BTS … 2 » → BTS, « CAPa … 2 » → CAP agricole, 3e → brevet).
- `estPostBac(c)` : réglage enregistré, sinon vrai si le nom commence par « BTS ».
- `courtAuto(nom)` : libellé court proposé pour une classe nouvelle (2nde, 1ère, Term, « … 1 », « … 2 », 18 caractères au plus).
- `rangClasse(c)`, `triClasses(a, b)` : rang dans `ORDRE_CLASSES` (999 si absente) ; comparateur pour trier des classes.

### Tables Grist

Aucune table n'est lue ni écrite ici. Le module nomme les colonnes de `Demarche_<numéro>_champs` et plusieurs tables du widget.

### Points délicats

- **Le formulaire de Beauregard est la référence.** Les noms de colonnes de `COL`, `RESP` et `AUTORISATIONS` sont ceux du formulaire de l'établissement pilote. Pour un autre formulaire, le module 28 recopie chaque réponse sous ces noms internes (`aliaser`, module 20) : le reste du code continue de lire `e[COL.nom]`. Ne jamais remplacer `COL.x` par un nom de colonne écrit en dur.
- `COL.bourse` contient l'année « 2026_2027 » : `motifColonne` (module 20) retrouve la colonne quand seule l'année change.
- `OPTIONS`, `ORDRE_CLASSES` et `EFFECTIFS` sont des `const` vidées et remplies sur place (`splice`) : ne pas les réaffecter.
- `REF_CLASSES` vaut `null` tant que `appliquerClasses` n'est pas passée : toutes les fonctions de classe prévoient ce cas.
- **Autorisations : par clé, jamais par rang** (alpha 0.73.8). Plus aucun module ne lit `AUTORISATIONS[n]` : il faut passer par `colAut('clé')`. L'ordre de la liste peut donc changer ; en revanche, ne jamais renommer une clé ni changer `CLES_FORM_AUT` (les documents enregistrés citent « aut0 » à « aut10 »).

---

## Module 02 : 02_section_02_utilitaires.js

**Rôle.** Boîte à outils commune : sélection dans la page, échappement HTML, formats (dates, âge, Oui / Non), lecture et écriture des adresses au format de la démarche, accès à Grist (liste des tables, point de passage de toutes les écritures), messages d'état et d'erreur, recherche à la frappe, et le composant « choix d'élèves un par un ».

### Variables d'état

- `_tables`, `_tablesLe` : promesse de la liste des tables et heure de la demande (mémoire de 10 secondes).
- `ADRESSE_COLS` : ensemble des quatre colonnes d'adresse (élève et trois responsables), calculé au chargement à partir de `COL` et `RESP`.
- Lit `S.eleves` (dans `eleveDossier`, `choixElevesHTML`, `brancherChoixEleves`).

### Fonctions

**Page et texte**

- `$(s)` : premier élément correspondant au sélecteur.
- `esc(v)` : échappe `& < > " '` ; à utiliser pour toute valeur placée dans du HTML.
- `couleurSure(c, defaut)` : ne laisse passer qu'une couleur `#hex` (3, 4, 6 ou 8 chiffres), sinon la valeur par défaut.
- `idSur(v)` : nombre fini, sinon 0 (identifiant de ligne placé dans un attribut).
- `norm(s)` : sans accents, en minuscules (pour les recherches).
- `vide(v)`, `bool(v)`, `ouiNon(v)`, `maj(v)` : valeur absente ; booléen Grist (`true`, `1`, `false`, `0`, sinon `null`) ; « Oui » / « Non » / vide ; majuscules.

**Dates**

- `enDate(v)` : `Date`, nombre de secondes (format Grist) ou texte → `Date`, ou `null`.
- `date(v)` : date au format français (UTC) ; un texte illisible est rendu tel quel.
- `age(v)` : âge en années révolues, ou `null`.

**Adresses**

- `adr(v)` : lit l'adresse JSON de la démarche et renvoie `{ label, commune, cp, dep, depCode, region }` ; un texte non JSON devient `{ label }`.
- `adrParts(v)` : découpe une adresse en `{ rue, cp, ville }` pour la saisie.
- `adrJSON(rue, cp, ville, ancien)` : recompose le JSON au format de la démarche. Renvoie l'ancienne valeur inchangée si rien n'a changé, une chaîne vide si tout est vide. Appelle `lettres` (ci-dessous, « Outils communs »).
- `adresseEleve(e)` : adresse de l'élève, sinon celle du responsable 1.
- `etab(e)` : établissement d'origine sans son code entre parenthèses.
- `bep(e)` : vrai si PAP, PAI ou PPS, et seulement pour un profil qui lit les besoins particuliers (`voitBesoins`, module 28 ; alpha 0.73.3). Pastille « BEP » de l'annuaire et tuile des statistiques.
- `nomResp(e, n)` : « Prénom NOM » du responsable n.

**Petits morceaux de HTML**

- `champ(label, valeur, html)` : bloc « libellé / valeur », « Non renseigné » si vide.
- `lienTel(t)`, `lienMail(m)` : liens `tel:` et `mailto:`. Depuis l'alpha 0.73.5, `lienMail` ne pose un lien que pour une adresse acceptée par `adresseMailSure` ; sinon l'adresse est affichée en texte, sans lien.
- `adresseMailSure(m)` (alpha 0.73.5) : rend l'adresse nettoyée des espaces de bord si elle a la forme `x@domaine.tld` (domaine en lettres, chiffres et tirets), sans espace, retour à la ligne, caractère de contrôle, ni `? & # , ; : % < > " ( ) [ ] \`, 64 caractères au plus avant `@` et 254 en tout ; sinon `''`. L'apostrophe est admise avant `@` (o'neil@…). La forme « Nom <adresse> » est acceptée : seule l'adresse entre chevrons est contrôlée et rendue. Domaines accentués : à écrire sous leur forme `xn--…`. `listeMailsSures(s)` découpe une liste (virgules, points-virgules, retours à la ligne) en `{ ok, ko }` ; `hrefMailto(m)` écrit le `mailto:` encodé. Toute adresse venue des données (famille, élève, réglage) passe par là avant un lien `mailto:` ou webmail (`lienMail`, `lienMailto`, `lienBnum`, publipostage).
- `celluleCSV(v)`, `texteCSV(entetes, lignes)` (alpha 0.73.5) : la seule fonction de cellule CSV du widget. Cellule entre guillemets, guillemets doublés ; un texte qui commence par `=`, `+`, `-`, `@` (même après des espaces), une tabulation ou un retour chariot reçoit une apostrophe devant, pour qu'un tableur ne le lise jamais comme une formule. Restent tels quels : un nombre pur, éventuellement négatif (`-12,50`, `-3`, `-1 234,50 €`, motif `NOMBRE_CSV`), et un tiret seul. Un téléphone `+33 …` est neutralisé par `celluleCSV` (il s'afficherait avec l'apostrophe) ; depuis l'alpha 0.73.11 (P129), `texteCSV` passe d'abord chaque valeur par `telNationalCSV` (motif `TEL_FR_CSV`) : une valeur qui est **entièrement** un numéro français (`+33`, un `(0)` facultatif, puis exactement 9 chiffres dont le premier n'est pas 0, séparés au plus par une espace, une espace insécable, un point ou un tiret) est écrite sous sa forme nationale, séparateurs gardés (`+33 6 12 34 56 78` → `06 12 34 56 78`, `+33612345678` → `0612345678`, `+33 (0)6 …` → `06 …`), donc sans apostrophe. Tout le reste passe tel quel à `celluleCSV`, qui n'est pas assouplie : numéro étranger (`+44 …`), numéro d'outre-mer écrit `+262 …`, `+33 06 …`, `+33 12`, numéro suivi d'un texte, formule. La conversion ne vaut que pour les CSV (pas pour l'Excel ni les PDF, où le `+` ne pose pas de problème). `texteCSV` ajoute la marque d'ordre UTF-8, le point-virgule et les fins de ligne Windows ; il sert à `telechargerCSV` (ci-dessous, « Outils communs ») et à `csvIntendanceObsolete` (module 13).

**Accès à Grist**

- `listerTables()` : liste des tables du document (`grist.docApi.listTables`), gardée 10 secondes ; renvoie une copie.
- `arreterSansLecture(table, quoi)` (alpha 0.73.9) : à appeler quand la lecture d'avant écriture d'une table n'a rien rendu (`majVieScolaire`, `majWeekend`, module 15 ; `lireDscPourEcrire`, module 24). Si la table figure dans `listerTables()`, la lecture est restée sans réponse (demande perdue, table illisible) : lève « … n’a pas pu être relu(e) avant d’écrire : rien n’a été enregistré. Réessaie. », pour que l'appelant n'écrive pas d'après une copie vide (la ligne serait créée une seconde fois). Si elle n'y figure pas (pas encore installée, ou masquée à ce profil), ne fait rien : l'écriture est tentée comme avant, et c'est le refus de Grist qui s'affiche, avec le conseil « Compléter l'installation » (`erreur`).
- `ordreLectures()` (alpha 0.73.9, P86) : numéro d'ordre des lectures d'une même table. `depart()` rend le numéro d'une lecture qui part ; `arrivee(n)` dit si la lecture `n` peut poser sa copie (aucune lecture partie après elle n'a déjà posé la sienne). Sert à `chargerVieScolaire`, `chargerWeekends` (module 15) et `chargerDossierScolaire` (module 24) : chaque lecture construit sa copie à part, la pose en une fois, et une lecture écartée est refaite.
- `enFile(cle, fn)` (alpha 0.73.12, P141) : file des enregistrements d'une même table (`_files`, une promesse par clé). `fn` part seulement quand l'enregistrement précédent de la même file est fini, réussi ou non : un échec ne bloque pas les suivants, et chaque appelant reçoit son propre résultat. L'attente est bornée (`let delaiFile = 20000`, en millisecondes) : passé ce délai, `fn` part quand même et le bandeau affiche `MSG_FILE_BLOQUEE` (« Un enregistrement précédent ne répond pas (connexion à Grist ?). Le suivant part quand même… ») ; sans attente, aucun minuteur. Clés utilisées : `T_VSC` (`majVieScolaire`), `T_WE` (`majWeekend`), `T_DSC` (`enregistrerPiece`, `majDonneesExamen`, `enregistrerDateLimite`). Ne jamais appeler `enFile` avec la même clé depuis `fn` (elle s'attendrait elle-même).
- `appliquerActions(actions, opts)` : **point de passage de toutes les écritures du widget.** Une action de table (`AddTable`, `RemoveTable`, `RenameTable`) vide la mémoire des tables et part directement vers Grist ; une action de colonne part directement aussi ; tout le reste passe par `executerSuivi` (module 20), qui prépare l'annulation et la corbeille. Options : `sansAnnulation`, `sansCorbeille`, `libelle`, `avant` (table que l'appelant vient de lire, P89 : voir `executerSuivi`), `siLigneChangee` (P140 : voir `annulerDerniere`, module 20).

**Messages**

- `erreur(msg)` : affiche (ou efface, si vide) le bandeau `#erreur`. Si le message signale une table absente, ajoute la marche à suivre (« Compléter l'installation »).
- `etat(msg)` : écrit la ligne d'état de la barre (`#etat`) et resserre la barre si besoin (`ajusterBarre`, module 04).
- `rechercheVive(sel, fixer, rendre, delai, surPlace)` : branche un champ de recherche ; `fixer(valeur)` range la saisie, `rendre()` redessine après 140 ms sans frappe, puis le curseur est remis en place. `surPlace` (P76) : pour un champ que l'affichage ne refait pas (annuaire, filtre des lignes d'un tableau de travail) ; même attente, mais le curseur n'est pas ramené dans la recherche (celui qui est passé au champ suivant y reste). P138 (alpha 0.73.12) : la page affichée (`S.page`) est notée à la frappe ; si une autre page a été ouverte avant la fin de l'attente, rien n'est redessiné. Une page à onglets (examens) garde son nom de page : sa recherche marche. Couvre les six recherches du constat (`#a-q`, `#c-q`, `#o-q`, `#pp-q`, `#dsc-q`, `#exa-q`) et toutes les autres.
- `vueNotee(etat)` (alpha 0.73.12, P141) : note la page (et ce que rend `etat()`, par exemple `S.cahier` ou `S.planCourant`) avant un enregistrement mis en file, et rend une fonction qui dit si c'est toujours la même vue. Les appelants ne redessinent que dans ce cas (week-ends, cahier trié par chambre, plan d'internat, dates limites d'examen).

**Choix d'élèves un par un** (partagé par les modules de facturation, module 11, et les tableaux de travail, module 08)

- `eleveDossier(d)` : élève de `S.eleves` dont le numéro de dossier vaut `d`.
- `choixElevesHTML(p, k, eleves, { quoi, titre })` : HTML de la liste des élèves choisis (puces avec ✕), du champ « Ajouter un élève », de la liste « + toute une classe… » et du lien « Tout retirer ». `p` est le préfixe des attributs `data-<p>-…` (`mod`, `ed`, `tv`), `k` la clé de la liste.
- `brancherChoixEleves(racine, p, lire, ecrire)` : branche les gestes. `lire(k)` rend la liste actuelle des numéros de dossier, `ecrire(k, liste)` l'enregistre et redessine (peut être asynchrone). Entrée ajoute le premier élève trouvé, Échap vide le champ ; le champ reprend le focus après chaque ajout.

### Tables Grist

- Lecture : la liste des tables.
- Écriture : aucune table en propre ; `appliquerActions` transmet les écritures de tous les modules.

### Formats JSON

Adresse au format de la démarche, produite par `adrJSON` :

```
{ "address": { "label", "type": "housenumber", "streetAddress", "postalCode", "cityName",
               "cityCode", "departmentName", "departmentCode", "regionName", "regionCode" },
  "commune": { "name", "code", "postalCode" },
  "departement": { "name", "code" },
  "saisie": "widget" }
```

Le champ `saisie: "widget"` distingue une adresse saisie dans le widget d'une adresse venue de la démarche. Les codes de commune et de région ne sont repris de l'ancienne adresse que si la commune et le code postal n'ont pas changé ; le département est déduit du code postal (trois chiffres pour l'outre-mer).

### Points délicats

- Sous permissions avancées, Grist ne liste pas les tables masquées au profil connecté : « la table n'est pas dans `listerTables()` » ne veut pas dire « elle n'existe pas ».
- La mémoire de `listerTables` n'est vidée que par une création, un renommage ou une suppression de table faits par ce widget ; une table créée par une autre personne peut rester inconnue pendant 10 secondes.
- Un lot d'actions qui contient une action de colonne part entièrement sans suivi : ni annulation ni corbeille pour les lignes du même lot.
- `etat` appelle `ajusterBarre` seulement si elle existe (`typeof`) : le module 04 est assemblé après.
- La recherche de `brancherChoixEleves` ne propose que des élèves inscrits, à partir de deux lettres, huit résultats au plus.
- `sansAccents` (ci-dessous) s'appuie sur `norm` depuis P110 : `norm(String(t))`, même résultat que l'ancienne copie, `null` et `undefined` compris.

---

### Outils communs rangés ici (alpha 0.73.10, groupe « Réorganisation du code », P110, P112, P98, P111)

Déplacés sans changement depuis les modules de métier, ou réunis en une seule copie quand plusieurs copies donnaient exactement le même résultat (comparé par `banc/t37_reorganisation.js`, qui garde les anciennes copies comme référence). Ils ne sont déplacés que vers un module plus tôt dans l'assemblage, et chacun ne lit qu'au moment de l'appel les noms déclarés plus loin : pas de zone morte. Les copies qui ne donnaient pas le même résultat sont restées à part (`categorieAuto`, module 01, à cause de « ẞ » ; « ma ligne d'utilisateur », module 17 ; quatre recherches d'élève qui changeraient un texte d'erreur ; `nomX`, module 12, sans `trim`). `vide()` remplace aussi 21 tests écrits à la main dans les modules 06, 07, 20 et 21.

| Outil | Avant | Rôle |
|---|---|---|
| `telechargerTexte(nom, texte, type)` | module 20 | téléchargement d'un fichier ; `texte` peut être une fonction qui le fabrique dans le `try` ; rend `true` ou `false` |
| `telechargerCSV(nom, entetes, lignes)` | module 10 | CSV par `texteCSV` (cellules neutralisées), appuyé sur `telechargerTexte` (P98) ; ne rend rien |
| `nomDeFichier(s)` | quatorze copies | lettres et chiffres gardés, le reste devient `_` ; depuis l'alpha 0.73.13 (P98), le CSV des tableaux de travail suit aussi cette règle (`exporterCSV`, module 08), comme leur export Excel |
| `sansAccents(t)` | module 05 | `norm(String(t))` : comme `norm`, mais `null` donne « null » (comportement gardé) |
| `lettres(s)` | module 09 | lettres seules, majuscules, sans accents |
| `pl(n, mot, motPl)` | modules 06, 25 (`pluriel`), 28 (`plF`) | « 3 élèves » |
| `nomPrenomEleve(e)` | une vingtaine de copies | « NOM Prénom » (journal, avoirs, lettres) |
| `r2`, `eur`, `nombre`, `cloner` | module 11 | arrondi, euros, nombre relu, copie JSON |
| `rgbDe(c)` | quatre copies (06, 07) | « #rrggbb » → [r, g, b] |
| `aujourdhuiUTC(a)`, `MOIS_SCOLAIRES` | modules 06, 07 | jour d'un instant (maintenant par défaut, P100) à minuit UTC ; mois d'août à juillet, lus au chargement par les modules 07 et 22 (déclarés plus tôt : pas de zone morte) |
| `dateHeure`, `dateSaisie` | modules 10, 09 | date et heure courtes ; `dateSaisie(d)` = `d ? dateHeure(d) : 'date de saisie inconnue'` |
| `isoJ`, `isoDeFr`, `frDeIso` | modules 15, 24 | dates « aaaa-mm-jj » ↔ « jj/mm/aaaa » |
| `lireJSON`, `estDicoJSON` | modules 26, 15 | JSON relu ; objet simple (remplace `objetEffectifs`, `objetConf`, `objetPension`, `objetRef` et deux copies locales) |
| `textesDeListe(v)` | — | liste de textes et nombres rendus en texte, sinon `null` (sert à `listeNotes`, `nomsVisites`, `reperesSurs`) |
| `texteRelu`, `textesRelus` | modules 08, 24, 20 | remplacent `texteConf` / `texteDsc` et `chainesConf` / `listeRef` |
| `enLignes(t)` | module 08 | table Grist → lignes |
| `courtClasse`, `libelleDe`, `optionsEleve` | modules 11, 24, 25 | nom court d'une classe ; libellé d'une liste ; options suivies |
| `eleveParId(id)`, `classesPresentes(L)`, `regimesPresents(L)` | sept copies locales et cinq recherches écrites en ligne (05, 06, 12, 19 bis, 25) ; une douzaine de copies | élève d'après sa ligne ; classes et régimes présents, triés |
| `lienSur(u)` | module 12 | adresse http(s) seulement, sinon '' |
| `cleValeurTableau` | — | (module 08) s'appelait `cle` : renommée par P102 et P112, car une quinzaine de modules ont une variable locale `cle` |

---

## Module 02 bis : 02_section_02b_graphiques.js

**Rôle.** Graphiques communs (P112), sortis du module 07 sans changement : `compter`, `barres`, `anneau`, la liste des graphiques du PDF des statistiques (`_graphesNotes`, `collecterGraphes`, P99). S'y ajoutent `pasAxe(min, max)` et `echelleAxe(vals)` (P110) : l'échelle des axes, écrite trois fois dans le module 07 (`courbesEffectifs`, `courbeLineaire`, `dessinerCourbePDF`) et deux fois pour les barres (`pasAxe(0, max)`).

Liste des graphiques du PDF (P99) : `_graphesNotes` est une variable du module (et non plus `S._graphes`). Elle ne vaut un tableau que pendant `collecterGraphes(dessin)`, qui appelle `dessin()` et rend `[ce que dessin a rendu, graphiques notés]` ; la liste précédente est remise dans un `finally`, même si le dessin échoue. `barres` et `anneau` n'y notent leurs données que pendant cet appel : les graphiques d'autres pages (infirmerie, effectif pluriannuel) ne s'y ajoutent jamais. Seul `vueStats` (module 07) s'en sert.

Ces outils servent surtout aux statistiques (07) ; s'en servent aussi les élèves (06 : `compter`), l'administration (17 bis : `compter`) et l'infirmerie (19 bis : `compter`, `barres`).

---

## Module 03 : 03_section_03_champs_disponibles_pour_les.js

**Rôle.** Catalogue des informations en lecture seule qu'on peut afficher dans un tableau de travail. Chaque entrée dit dans quel groupe elle se range, son libellé et comment calculer sa valeur pour un élève.

### Constantes

- `SOURCES` : liste d'objets `{ groupe, id, label, get, prot?, si? }`, où `get(e)` renvoie la valeur pour l'élève `e`, `si` la clé d'une information du formulaire sans laquelle le champ n'est pas proposé (`alesa`, `bourse` ; alpha 0.73.8) et `prot` la famille protégée de l'information (`besoins` pour PAP, PAI, PPS et aménagement d'épreuve depuis l'alpha 0.73.3 ; `familiales` pour les informations du formulaire ajoutées par le module 28). Une source protégée n'est proposée, affichée et exportée qu'aux profils qui lisent sa famille (`sourceProposee`, `sourceVue`, module 08). `besoinOuiNon(e, k)` répond `NON_COMMUNIQUE` quand le profil est autorisé mais que la réponse n'arrive pas (`besoinLu`, module 28). Groupes et identifiants :
  - **Identité** : `nom`, `prenom`, `civilite`, `naissance`, `age`, `majeur`, `nationalite`, `dossier` ;
  - **Scolarité** : `classe`, `regime`, `inscription`, `lv`, `options`, `etab`, `classeOrigine` ;
  - **Contacts** : `telEleve`, `emailEleve`, `cp` (code postal, alpha 0.73.8), `commune`, `departement`, `resp1`, `resp1lien`, `resp1tel`, `resp1email`, `resp2`, `resp2tel`, `resp2email` ;
  - **Besoins particuliers** : `pap`, `pai`, `pps`, `amenagement` ;
  - **Vie scolaire** : `sortie`, `mercredi`, `photo`, `image`, `vehicule`, `alesa`, `bourse` ;
  - **Suivi et pensions** : `cas`, `casMotifs`, `arrivee`, `statut`, `boursier`, `paiement`, `sexe`.
- `SOURCE` : le même catalogue, indexé par identifiant.
- `AUT_TABLEAUX` : colonnes des quatre autorisations proposées (`sortie`, `mercredi`, `photo`, `image`), prises par clé (`colAut`). `RANG_SOURCE`, `SOURCES_SI` : rang d'origine de chaque champ et champs soumis à une information du formulaire, pour que `majSourcesForm` (module 08) les retire puis les remette à leur place.
- `TYPES` : types des colonnes à remplir d'un tableau de travail (`texte`, `case`, `nombre`, `choix`, `date`) avec leur libellé.

### Tables Grist

Aucune. Les identifiants de `SOURCES` sont enregistrés dans la configuration de chaque tableau de travail (table `Tableaux_travail`, module 08).

### Points délicats

- **Ne pas renommer un identifiant** : les tableaux déjà enregistrés le citent.
- `SOURCES` et `SOURCE` sont complétées pendant l'exécution par `majSourcesForm` (module 08, appelée par `appliquerFormulaire` du module 28), qui ajoute une entrée `f_<clé>` par information du formulaire reliée (groupe « Formulaire » ou groupe correspondant), avec sa famille protégée (`prot`) pour les besoins particuliers et la situation familiale.
- Un tableau enregistré garde une source protégée : elle disparaît seulement de l'affichage d'un profil qui ne la lit pas, et l'enregistrement par ce profil ne la retire pas.
- L'entrée `sortie` appelle `concerne` (module 15) et répond « Non concerné » pour les classes qui ne le sont pas.
- Les entrées de la vie scolaire lisent leurs colonnes par clé d'autorisation (`AUT_TABLEAUX`) ; leurs identifiants (`sortie`, `mercredi`, `photo`, `image`) n'ont pas changé. `alesa` et `bourse` ne sont proposés que si l'information est reliée à une question ; sans dossier lu, tout reste proposé.
- Le code postal est une entrée (`cp`). L'adresse complète, le responsable 3, le lien de parenté du responsable 2 et les téléphones professionnels ne sont pas dans `SOURCES` : ils viennent du formulaire relié (entrées `f_…` ajoutées par `majSourcesForm`).

---

## Module 03 bis : 03_section_03b_logos_interface_beau_regard.js

**Rôle.** Logos « Interface Beau Regard » (P103) : les tracés vectoriels et les fonctions qui les dessinent, sortis sans changement du module 04, dont ils faisaient une soixantaine des 70 Ko (lignes de plusieurs milliers de caractères, qu'on ne modifie pas à la main). Le module est placé juste avant le module 04, qui les emploie (barre, fil de l'espace), comme l'accueil (module 05) et les premiers pas (module 29). Rien n'est dessiné au chargement : les fonctions ne lisent `NOMS_ESPACE` (module 04) qu'à l'appel.

### Constantes

- `TRACE_INTERFACE`, `TRACE_BEAU_REGARD`, `TRACE_BEAU_REGARD_LIGNE` (alpha 0.73.13), `TRACES_ESPACE`, `TRAITS_IBR` : tracés SVG du logo (mots vectorisés, monogramme « ibr »).

### Fonctions

- `pastilleIBR(c)` : point du « i » du monogramme, de la couleur `c`, sinon de celle de l'espace ouvert (variable CSS `--pastille-ibr`, posée par la barre).
- `monoIBR(h, c)` : monogramme seul, de hauteur `h` ; sans couleur donnée, la pastille suit la variable CSS `--pastille-ibr`.
- `logoIBR(h, mots, espace)` : logo de la barre ; dans un espace, les mots deviennent « interface beau regard » et le nom de l'espace.
- `lockupIBR(espace, h, c)` : logo complet de la charte (accueil ou espace), avec un titre lisible par les lecteurs d'écran.

### Tables Grist

Aucune.

### Points délicats

- Le mot « interface » n'a plus qu'un tracé depuis l'alpha 0.73.13 (P103, décision du 8 décembre 2026) : `TRACE_INTERFACE` (au centième), pour le logo de l'accueil sur deux lignes et pour le logo d'un espace, dont le tracé `TRACES_ESPACE.interfaceBR` (« interface beau regard » sur une ligne) est `TRACE_INTERFACE` suivi de `TRACE_BEAU_REGARD_LIGNE` (« beau regard », mêmes positions qu'avant). L'ancienne copie arrondie au dixième est retirée : mêmes lettres et mêmes commandes, écart d'au plus 0,05 unité (0,02 pixel à la taille de la barre). Les logos de l'accueil sont identiques ; le logo d'espace change d'un rien (`t40`, dans Chromium : 17 pixels nettement différents sur 4 567).
- Les tracés ne sont lus que par les fonctions de ce module et par `lockupIBR` : le module 04 ne contient plus aucun tracé.

---

## Module 04 : 04_section_04_etat_de_l_application.js

**Rôle.** L'objet global `S`, qui porte tout l'état de l'écran, déclaré en entier ici (P108) ; le registre des pages (P119) et ce qui en est tiré : espaces, services, tuiles, fil de l'espace ; la barre de navigation ; et le moteur de navigation : `aller`, `ouvrir`, `rendre`, `appliquerProfil`, le bouton Retour. Les logos (tracés et fonctions qui les dessinent) sont au module 03 bis depuis P103.

Le fichier pèse environ 42 Ko depuis que les tracés des logos (une soixantaine de Ko) sont au module 03 bis.

### L'objet `S`

`S` est créé ici avec toutes ses informations (P108 : 360, regroupées par chapitre, un commentaire par chapitre). Une information sans valeur de départ y vaut `undefined`, comme avant sa déclaration : des pages testent cette absence (`S.proprio === undefined`, `S.px || {}`, `S[k] ?? …`). Une information nouvelle se déclare dans `S` : le banc (t37) refuse une information lue ou écrite par le widget sans y être déclarée. `S.nomMoi` n'est jamais rempli (la corbeille des notes, module 26, se rabat sur `S.moi`). Les principales :

| Champs | Usage |
|---|---|
| `page`, `service` | Page affichée (`menu` au départ) et service dont on montre l'accueil. |
| `source`, `brut`, `eleves` | Lignes reçues de Grist ; lignes recopiées sous les noms internes ; élèves après corrections. |
| `sync`, `syncMeta` | Date de dernière synchronisation et ligne de `Sync_metadata`. |
| `droits`, `profil`, `profilsActifs`, `moi`, `moiExact`, `utilisateurs`, `droitsProfils` | Identité et droits de la personne connectée (remplis par le module 17). |
| `selection`, `onglet`, `q`, `fClasse`, `fRegime`, `fStatutE`, `modeEleves`, `classeListe`, `edition` | État de la page Élèves. |
| `tablesPretes`, `tableaux`, `valeurs`, `tableauId`, `brouillon`, `qTab` | Tableaux de travail. |
| `fregata`, `decisions`, `corrections`, `journal`, `anomalies`, `saisie` | FREGATA, corrections et journal. |
| `tarifs`, `ajust`, `intendance`, `verrous`, `pOuvert`, `pLot`… | Tarifs et pensions. |
| `plans`, `plansTemp`, `we`, `vsco`, `cahier`, `aOnglet`… | Vie scolaire. |
| `infOnglet`, `infFiche`, `santeMaj`, `carnet`, `cand` | Infirmerie et candidatures. |
| `disc`, `discOnglet`, `exaOnglet`, `exaClasse` | Secrétariat. |
| `adminOnglet` | Onglet ouvert dans l'administration. |
| `annulations` | Pile des actions annulables (20 au plus, module 20). |
| `tris`, `accQ`, `accMode` | Tris de tableaux, recherche de l'accueil. |
| `accueilProfils`, `accueilProfilsLigne`, `accueilPerso`, `accOrganiser` | P134 (alpha 0.73.12) : organisation de l'accueil de chaque profil (clé `accueil_profils`) et sa ligne ; préférence de la personne (mémorisée avec les filtres) ; mode « Organiser l'accueil » en cours (module 05). |
| `aideQuestions`, `aideQuestionsLigne`, `aideQBrouillon` | P132 (alpha 0.73.12) : questions de l'aide réglées par l'établissement (clé `aide_questions`) et sa ligne ; brouillon de l'édition d'un chapitre (module 05 bis). |
| `tabAffiches` | P137 (alpha 0.73.12) : élèves des lignes affichées du tableau de travail ouvert (totaux et colonnes calculées mis à jour après une saisie). |
| `colonnesSource`, `formulaire`, `liensActifs`, `liensVides` | Correspondance avec le formulaire (module 28). `S.alias`, écrit « pour compatibilité » et lu nulle part, est retiré (P117). |

Les 360 informations sont rangées en 23 chapitres, dans l'ordre des modules qui les tiennent (navigation et démarrage, accueil et aide, connexion et droits, élèves et source, réglages du document, page Élèves, statistiques, tableaux de travail, FREGATA et suivi, tarifs, pensions et avoirs, vie scolaire, options, conseil de discipline, candidatures et infirmerie, outils transverses, modèles de documents, publipostage, dossier scolaire, examens, notes, visite guidée, formulaire). Les 168 informations déclarées avant P108 gardent leur valeur de départ à la lettre ; les 192 autres, qui apparaissaient en cours de route (pile du Retour `pilePages`, étape des premiers pas `ppEtape`, visite en cours `visite`, réglages d'octobre `octVue`, dossier des tableaux `tabDossier`, confirmation `confRetrait`…), valent `undefined`. Rien dans le widget ni dans le banc ne distingue une information `undefined` d'une information absente (aucun `in S`, `Object.keys(S)`, `for … in`, `JSON.stringify(S)`, `{ ...S }` ni `delete S.x`) : la déclaration ne change rien au comportement, pas même l'ordre des clés, que rien ne parcourt. Les informations propres à un outil qui ne concernent pas l'écran sont des variables de module, pas des champs de `S` : par exemple `_graphesNotes` (module 02 bis, P99).

### Constantes

- `PAGES_DU_WIDGET` : **registre des pages** (P119). Une ligne par page, dans l'ordre des tuiles de chaque espace : `p` (nom, valeur de `S.page` et de `data-aller`) ; `vue` (fonction qui rend la vue, relue à chaque affichage) et `poser` (remplace la vue par son enveloppe, module 29 bis ; sans `poser`, la vue n'est pas enveloppée) ; `domaine` (droit qui ouvre la page ; sans domaine, ouverte à tous) ; `lit` (chargeurs lus avant le premier affichage) ; `espace` (espace général ou service ; sans espace, la page relève de l'accueil) ; `tuiles` (tuiles de l'espace qui ouvrent la page ; par défaut une tuile à son nom, `[]` pour aucune) ; `sous` (nom du sous-espace écrit en tête de la page) ; `visite` (visite guidée proposée) ; `premiersPas` (la page s'ouvre pendant les premiers pas). En sont tirés : `PAGES_PAR_NOM`, `pageDuWidget(p)`, `tuilesDePage(x)`, `pagesSelon(ordre)` (pages dans un ordre donné, les autres à la fin), `pagesDEspace(id)`, `tuilesDEspace(id)`, `TUILE_PAGE`, `SERVICES_IDS`, et, dans d'autres modules, `DOMAINE_PAGE` (17), `PAGE_CHARGE` (20, dans l'ordre `ORDRE_LECTURES`), `rubriqueAide` (05 bis), `visiteDuContexte` (27), `PAGES_PREMIERS_PAS` (29) et l'application du profil (29 bis). Avant P119, une page se déclarait dans sept listes réparties sur cinq modules, plus une huitième pour l'application du profil.
- `SERVICES_DEF` : les quatre services, chacun `[id, titre, couleur, description, pages, tuiles]`. Les pages et les tuiles viennent du registre (`pagesDEspace`, `tuilesDEspace`) : le secrétariat et l'infirmerie ont des tuiles de sous-espace (`exa-inscriptions`, `exa-amenagements`, `inf-sante`, `inf-listes`, `inf-stats`, `inf-carnet`).
- `ESPACES_GENERAUX` : Élèves, Statistiques, Tableaux de travail ; pages tirées du registre.
- `NOMS_ESPACE` : nom affiché de chaque espace.
- `SOUS_ESPACE` (tiré du registre, champ `sous`), `SOUS_INFIRMERIE` : nom du sous-espace écrit en tête de chaque page.

### Fonctions

**Espaces et services**

- `trierEleves(l)` : copie triée par classe, nom puis prénom.
- `pageTuile(k)` : page ouverte par une tuile (`TUILE_PAGE`, tiré du registre : `inf-…` → `infirmerie`, `exa-…` → `examens`).
- `servicesVisibles()`, `espacesVisibles()` : services et espaces dont au moins une page est ouverte au profil (`peutVoir`, module 17), avec leurs pages et tuiles visibles. La tuile `exa-amenagements` demande en plus `voitBesoins()` (alpha 0.73.3).
- `serviceDePage(p)`, `espaceDePage(p)` : service ou espace d'une page ; l'aide, « Mon accès » et la corbeille relèvent de l'accueil.
- `espaceActif()` : espace à mettre en avant dans la barre.

**Fil de l'espace**

- `filEspace()` : HTML du petit logo posé en tête de page (espace et sous-espace).
- `poserFil()` : insère ce logo dans la page affichée, sauf sur l'accueil, les premiers pas, la page Élèves et les états vides ; pose aussi la variable CSS `--espace`. Appelée par `appliquerProfil` après chaque affichage, et par la surveillance de la page (`surveillerVue`, P94) quand le contenu de `#vue` est remplacé sans passer par `rendre()`.

**Barre de navigation**

- `rendreBarre()` : redessine les onglets d'espace (et « Admin » si l'administration est visible), le logo, l'état des boutons Accueil, Aide et Retour, le nom de version ; pose ou retire la classe `premiers-pas-actifs` sur `body`.
- `ajusterBarre()` : ajoute pas à pas les classes `etroite-1`, `etroite-2`, `etroite` tant que la barre déborde. Rappelée au redimensionnement de la fenêtre (120 ms d'attente).

**Navigation**

- `aller(page)` : **toute ouverture de page passe par ici.** Dans l'ordre :
  1. pendant les premiers pas, ne laisse ouvrir que les pages de `PAGES_PREMIERS_PAS` (module 29) ; si les élèves sont désormais reconnus, lève le blocage ;
  2. range la page quittée dans la pile du Retour (`memoriserPage`) ;
  3. refuse une page fermée au profil (message d'état, retour à l'accueil) ;
  4. met à jour `S.page` et `S.service`, affiche la barre, efface l'erreur ;
  5. si les données du chapitre ne sont pas encore lues (`chapitrePret`, module 20), affiche « Chargement… », appelle `chargerChapitre`, puis dessine ;
  6. sinon dessine tout de suite (`rendre`) ; une page nouvelle s'ouvre en haut.
- `ouvrir(page)` : remet à zéro le sous-état de la page (fiche santé, mode de la page Élèves, cahier, plan), ferme le mode « Organiser l'accueil » (P134), puis `aller`.
- `aller` ferme aussi le mode « Organiser l'accueil » (`S.accOrganiser = null`) quand on quitte l'accueil ou l'espace où il a été ouvert (P134).
- `ouvrirEspace(id)` : ouvre la page unique d'un espace général ou d'un service à une seule tuile, sinon l'accueil du service.
- `ouvrirFiche(id, onglet)` : ouvre la fiche d'un élève, filtres remis à zéro.
- `memoriserPage(page)`, `pousserIci()`, `retourArriere()` : pile du bouton Retour (page et service seulement).
- `rendre()` : appelle la vue de `S.page`, lue dans le registre des pages (`pageDuWidget(S.page).vue()()`, P119), puis `appliquerProfil` (après la promesse si la vue est asynchrone). Le module 29 bis enveloppe `rendre` et `appliquerProfil` (P94) : elles doivent rester des déclarations `function`, et `rendre` doit continuer d'appeler `appliquerProfil` par son nom.
- `surveillerVue(lots)` (P94) : seule surveillance de `#vue`. Pose le fil d'Ariane quand le contenu direct de la vue change ; pose le bandeau « Consultation seule » ; en niveau Lecture (sauf page Élèves), grise ce qui vient d'être ajouté (`verrouillerElement`), le bouton dont le texte a changé (`verrouillerBouton`) et la commande que le code vient de réactiver (`verrouillerCommande`, attribut `disabled` retiré) ; prépare les tris des seuls tableaux touchés (`preparerTris(v, tableaux)`). Elle passe dans la microtâche qui suit la modification, avant tout clic : pas d'attente de l'image suivante, qui laisserait un instant des boutons d'écriture actifs en consultation seule.
- `appliquerProfil()` : après chaque affichage, retire les boutons de pages fermées au profil et les sections de tuiles vides ; pose le fil d'Ariane (`poserFil`, P94) ; en niveau Lecture, pose le bandeau « Consultation seule » et désactive les commandes d'écriture (`verrouillerLecture`, module 20) ; puis appelle `preparerTris`, vide la liste d'attente de la surveillance de la page (`_surveillanceVue.takeRecords()`, P94 : la page entière vient d'être traitée), et appelle `memoriserFiltres`, `tracerAffichage`, `majBoutonAnnuler` (module 20), `proposerVisite` (module 27) et `bandeauPremiersPas` (module 29). Sur la page Élèves, qui mêle plusieurs domaines, retire ou désactive les commandes selon les droits `Eleves`, `Vie_scolaire` et `Intendance`.

**Code exécuté au chargement**

- Création de la surveillance de la page (`_surveillanceVue`, un `MutationObserver` sur `#vue`, tout son contenu et l'attribut `disabled` ; fonction `surveillerVue`, P94), écouteur de redimensionnement, clics de la barre (`[data-aller]`, Retour, logo, Aide). Le bouton Aide choisit le chapitre d'aide d'après la page ouverte.

### Tables Grist

Aucune lecture ni écriture directe. `aller` déclenche la lecture des tables du chapitre par `chargerChapitre` (module 20).

### Points délicats

- **Ajouter une page** (P119) : une ligne au registre des pages `PAGES_DU_WIDGET` (module 04) : `p` (nom), `vue` (et `poser` pour l'enveloppe du profil, module 29 bis), `domaine` (droits), `lit` (chargeurs), `espace`, `tuiles`, `sous` (fil), `visite`, `premiersPas`. En sont tirés : l'affichage de `rendre()`, `DOMAINE_PAGE` (module 17), `PAGE_CHARGE` (module 20, dans l'ordre `ORDRE_LECTURES` ; une page absente de cet ordre vient à la fin), `SERVICES_DEF` et `ESPACES_GENERAUX` (pages et tuiles), `pageTuile`, `serviceDePage`, `espaceDePage`, `SOUS_ESPACE`, la rubrique de l'aide (`rubriqueAide`, module 05 bis), la visite proposée (`visiteDuContexte`, module 27), `PAGES_PREMIERS_PAS` (module 29) et l'application du profil (module 29 bis). Restent à écrire à part, s'il y a lieu : le texte et le chiffre de sa tuile (`TUILES`, module 05), ses questions d'aide (`FAQ`) et sa visite (`VISITES`) ; le banc (t37) vérifie que chaque tuile, visite et rubrique citée existe.
- Une page sans `domaine` au registre (donc absente de `DOMAINE_PAGE`) est ouverte à tous (`menu`, `aide`, `acces`, `corbeille`, `premiers`).
- Tant que `S.droits` est `null` (profils non installés), `niveau()` répond « Modification » pour tout : tout est ouvert.
- `memoriserPage` est appelée avant le contrôle des droits : la page quittée entre dans la pile même si la page demandée est refusée.
- Le Retour passe par `ouvrir` : il ramène à la page, pas au sous-état où on l'avait laissée (fiche ouverte, onglet).
- `ouvrirFiche` depuis la page Élèves ne change pas de page : rien n'entre dans la pile du Retour.
- Le module exécute du code au chargement (`$('#vue')`, `$('#barre')`) : le HTML doit être en place avant le JavaScript.
- `filEspace` est aussi le nom d'une classe CSS (`fil-espace`) testée par `poserFil` pour ne pas poser le logo deux fois.

---

## Module 05 : 05_section_05_menu.js

**Rôle.** L'accueil du widget (`vueMenu`), qui sert aussi d'accueil de chaque service, avec ses tuiles et ses chiffres clés, la version des données (P87) et la recherche de l'accueil (P118 : venue du module 20). L'aide (`FAQ`, `vueAide`) a son propre module depuis P109 (module 05 bis).

### Constantes et état

- Lit dans `S` : `eleves`, `sync`, `service`, `tableaux`, `tablesPretes`, `tarifs`, `plans`, `cand`, `fregata`, `journal`, `disc`, `modeles`, `carnet`, `utilisateurs`, `droitsProfils`, `profil`, `profilsActifs`, `moi`, `moiExact`, `correctionsIllisibles`, `aideService`, `aideRecherche`, `accueilProfils`, `accueilPerso`.
- P134 (alpha 0.73.12) : `SECTIONS_ACCUEIL` (les quatre services de `SERVICES_DEF`), `ORGA_MAX_TUILES` (60), `ORGA_MAX_PROFILS` (100), `ORGA_MAX_TAILLE` (60 000 caractères) ; écrit `S.accueilProfils`, `S.accueilProfilsLigne`, `S.accueilPerso`, `S.accOrganiser`.
- Écrit dans `S` : `_aTraiter`, `service`, `adminOnglet`, `infOnglet`, `exaOnglet`, `ongletStats`, `statClasse`, `statListe`, `statTriCas`, `classesBrouillon`, `aideService`, `aideRecherche`.

### Fonctions

- `aTraiter()` : nombre d'anomalies FREGATA sans décision (`calculerAnomalies`, module 09, qui garde son résultat depuis P77), rangé dans `S._aTraiter` ; `S._mvtFregata` compte les sorties et arrivées à reporter.
- Version des données (P87) : `versionDonnees()` rend un numéro qui avance à chaque `fetchTable` et à chaque `applyUserActions` (au départ, au retour, puis une fois encore par minuteur) et à chaque `recalculer` (module 05 ter). `suivreDonnees()` pose pour cela une enveloppe sur ces deux fonctions de `grist.docApi` (la promesse rendue se conclut comme celle de Grist) ; si l'enveloppe ne peut pas être posée, le numéro change à chaque demande et rien n'est gardé. `donneesChangees()` l'avance à la main ; la lecture de `Notes_services` ne l'avance pas (`lectureSansEffet`). Voir « Mémoires de rapidité » dans la section des propositions P76 à P94.
- `TUILES` (P87) : la table des tuiles, sortie de `vueMenu`. `CHIFFRES_GARDES`, `chiffresGardes()`, `garder(nom, calcul)`, `chiffreTuile(p)`, `oublierChiffres()` : les trois chiffres coûteux (`dossier`, `exa-inscriptions`, `inf-listes`) et les trois dernières modifications (`_derniers`) sont gardés d'un affichage au suivant, sous une clé qui porte la version des données, le jour, le compte, le profil, les droits et les listes lues. `santesInscrits()` : fiches santé des inscrits calculées une fois par affichage de l'accueil (tenues dans `_santesMenu` le temps de `vueMenu`, oubliées à sa sortie, même sur une erreur). `vueMenu` appelle `dessinerMenu`.
- `vueMenu()` : dessine l'accueil.
  - Sans service choisi : nom de l'établissement et année scolaire, logo, devise, une entrée par espace visible, la recherche (`zoneRecherche`, ci-dessous), la carte des notes (`carteNotesAccueil`, module 26), les trois dernières modifications importantes (`evenementsImportants`, module 05 ter), les alertes, le pied de page.
  - Avec `S.service` : logo et description du service, une tuile par sous-espace visible (dans l'ordre réglé, sans les tuiles masquées : `tuilesDeSection`, P134), les cartes du bas.
  - P130 (alpha 0.73.12) : le bas de l'accueil et de chaque espace est `cartesOutils(service)` (titre « Outils et aide », grille `.cartes-outils` de liens `a.carte-outil` : Aide `#lien-aide`, Visite guidée `data-visite-lancer` si la visite est ouverte, Mon accès `#lien-acces`, Organiser `#lien-organiser` si `sectionsPerso()` n'est pas vide ou `peutReglerAccueilProfils()`, Corbeille `#lien-corbeille`, Effacer mes filtres `#lien-filtres`), puis `#menu-annuler` dans `.annuler-pied`. Une carte inutile n'est pas écrite : aucun trou. Les cartes ne sont pas des `<button>` (le parcours au hasard de `t9` ne clique que des boutons) et pas des `.tuile` (`t14`, `t17`, `t19` comptent les tuiles).
  - P134 : `vueMenu` dessine `dessinerOrganiser()` quand `S.accOrganiser` est posé. Un espace dont toutes les tuiles sont masquées n'a pas de grille `.tuiles` (la visite saute son étape, P51) et affiche la note `.tuiles-masquees` ; la description des services sur l'accueil (`infoEspace`) suit l'ordre et le masquage.
  - La constante `TUILES` (hors de `vueMenu` depuis P87) décrit chaque tuile : `[couleur, titre, description (texte ou fonction), fonction du chiffre clé, onglet]`. Le chiffre clé n'est calculé que si les données du chapitre sont lues (`chapitrePret`), sinon « … ».
  - Alertes possibles : données non protégées (`S.alerteProtection`, posée par `verifierRegles` ou `controlerProtection`, module 20 : bandeau rouge sans bouton pour le masquer, avec « Voir les règles Grist » pour le propriétaire), rappel « Premiers pas » (tant que `ETAB.termine` est faux), classes nouvelles (`nouvellesClasses`, module 20), synchronisation en échec ou ancienne (`alerteSynchro`, module 20), table des corrections illisible, compte non déclaré, aucun élève lisible.
  - Branche tous les clics : tuiles, espaces, élèves des dernières modifications, « Mon accès », « Corbeille », « Effacer mes filtres mémorisés » (`oublierFiltres`, puis `rendre()` et un message qui dit si l'accueil organisé est gardé : P134, alpha 0.73.13), « Annuler la dernière action » (`annulerDerniere`), recherche et notes.

**Recherche de l'accueil** (P118 : venue du module 20)

- `rechercheTiersPermise()` : vrai si Intendance n'est pas à `Aucun` et si la page `pension` est visible (même domaine). Décide aussi si `prechargerChapitres` lit les tables de la clé `recherche`.
- `fregataParDossier()`, `indexTiers()` : index des responsables et tiers payeurs de tous les élèves (nom, coordonnées, élèves liés, mode de paiement, IBAN du payeur). P76 : la liste est gardée (`_tiersMemo` ; le calcul est `calculerTiers()`) tant que la version des données (module 05) n'a pas avancé et que `S.eleves`, `S.fregata`, `S.intendance`, `S.droits` et `S.profil` sont les mêmes objets ; `oublierTiers()` au changement de profil.
- `resultatsRecherche(q, mode)` : HTML des 15 premiers résultats (élèves ou tiers), à partir de deux caractères ; l'IBAN est affiché masqué (`masquerIBAN`, module 13) ; les identifiants de ligne passent par `idSur` avant d'entrer dans un attribut.
- `zoneRecherche()` / `brancherRecherche()` : zone de recherche de l'accueil ; un résultat ouvre la fiche (`ouvrirFiche`) ou la page Pensions filtrée sur l'élève.
- P134 : sous les résultats, `tuilesMasqueesTrouvees(q)` ajoute les tuiles masquées de la personne dont le titre ou la description contient le texte (seulement celles que son profil ouvre, `servicesVisibles`) ; `ouvrirTuile(k)` les ouvre comme un clic sur la tuile (onglet compris) ; Entrée ouvre le premier résultat, tuile comprise. `rechercheAccueil()` : l'accueil a-t-il sa recherche (droit Élèves, ou recherche des tiers) ; sinon, les textes sur les tuiles masquées ne la citent pas.

**Organiser l'accueil** (P134, alpha 0.73.12)

- Réglage d'une section (un service) : `{ ordre: [tuiles], masquees: [tuiles] }`. Réglage des profils : clé `accueil_profils` de `Parametres_generaux`, `{ profil: { section: réglage } }`. Préférence de la personne : `S.accueilPerso`, `{ section: réglage }`, gardée dans le navigateur avec les filtres (`FILTRES_MEMO`, module 20).
- `nettoyerOrganisation(o)`, `nettoyerAccueilProfils(o)`, `nomsDeTuiles`, `reglageSection`, `nomProfilSur` : tout réglage relu est nettoyé (noms de `TUILES` seulement, sections connues, noms de profil de 80 caractères au plus et jamais `__proto__`, `constructor`, `prototype`, listes bornées) ; `aCle(o, k)` : propriété propre.
- `lireAccueilProfils(lignes)` : lit la clé dans les lignes de `Parametres_generaux` déjà lues par `chargerAnnee` (démarrage) et `chargerHistorique` (après « ↶ Annuler » ou une restauration, module 07) : aucune lecture de plus.
- `reglageEnVigueur(id)` : préférence de la personne, sinon réglage de son profil (`profilDuCompte()` : seulement quand les profils sont actifs), sinon aucun. `organiserTuiles(tuiles, r)` : range et masque **seulement les tuiles que le profil voit déjà** ; une tuile absente du réglage (ajoutée par une mise à jour) vient à la fin, affichée ; une tuile inconnue ou d'un autre espace est ignorée. `tuilesDeSection(s)`, `arrangementProfil(sec)`.
- `peutReglerAccueilProfils()` : profils actifs, `peutModifier('Administration')` et compte déclaré. `profilsOrganisables()` (profils de `S.droitsProfils`), `sectionsPerso()` (services visibles qui ont des tuiles), `sectionsToutes()` (pour un profil : tous les services et toutes leurs tuiles), `sectionsOrganiser()`.
- Mode : `ouvrirOrganiser(section)`, `preparerBrouillonOrganiser()`, `gardeOrganiser()` (changer de niveau avec un brouillon modifié demande un second choix ; quitter la page, non), `toucherOrg`, `deplacerTuileOrg(id, k, vers)` (jamais d'une section à une autre), `basculerTuileOrg`, `memeArrangement`, `reglageDuBrouillon`, `dessinerOrganiser()` (liste par section : poignée `draggable`, boutons ↑ ↓ avec `aria-label` « Monter « … » », désactivés aux extrémités, focus gardé, position annoncée par `etat` ; « Masquer » avec `aria-pressed` ; choix du niveau `#org-niveau` pour l'administration, le réglage du profil choisi étant relu dans Grist ; boutons `#org-enregistrer`, `#org-origine`, `#org-profil`, `#org-fermer`), `finOrganiser(msg)`.
- `enregistrerOrganiser()` : pour soi, une section revenue à l'arrangement du profil est effacée de la préférence (elle suit de nouveau le profil), puis `memoriserFiltres()`. Pour un profil : refusé sans `peutReglerAccueilProfils()` ; le réglage est relu juste avant l'écriture et fusionné (les autres profils et les sections non touchées sont gardés ; une section revenue à l'ordre d'origine n'a plus de réglage) ; refusé au-delà de `ORGA_MAX_TAILLE` ; `paramEcrire('accueil_profils', …)`, puis relecture.

### Tables Grist

Aucune lecture ni écriture directe : l'accueil affiche ce que les autres modules ont déjà lu.

### Points délicats

- Chaque fonction de chiffre clé appelle des fonctions d'autres modules (`changementsSansDate`, `sortieInterdite`, `estInterne`, `refDossier`, `bilanEleve`, `classesExamen`, `bilanExamen`, `tousAmenagements`, `sante`, `piecesService`, `etatPiece`, `candidaturesParents`, `courriersPublipostage`…). Un `try / catch` protège chaque calcul : une erreur donne un chiffre vide, sans message.
- **Masquer n'est pas interdire (P134).** Le réglage ne fait que ranger et masquer les tuiles déjà rendues par `servicesVisibles` : il n'ouvre aucune page et n'en ferme aucune (`peutVoir` et `aller` ne le lisent pas). Une tuile masquée n'est pas dessinée : son chiffre n'est ni calculé ni gardé (`CHIFFRES_GARDES` compris). « Effacer mes filtres mémorisés » (`oublierFiltres`) efface aussi `accueilPerso` (décision à prendre). La règle de `Parametres_generaux` réserve déjà `accueil_profils` à l'administration : aucune règle nouvelle.
- Le chiffre de la tuile Statistiques compte les élèves dont le régime s'appelle exactement « Interne », alors que le reste du widget passe par les catégories (`estCategorie`).
- Les textes de l'accueil et de l'aide prennent le nom du service des inscriptions dans `SERVICE_INSCRIPTION` (module 01), comme l'écran des premiers pas (module 29).
- `vueMenu` est rappelée après le préchargement des chapitres (`prechargerChapitres`, module 20) pour afficher les chiffres, et à chaque rafraîchissement des données.
- La tuile « Statistiques de santé » de l'infirmerie (`inf-stats`) ne compte les PAI et PPS que si `besoinsLus()` (module 28) ; sinon elle affiche « Par classe et par régime » (alpha 0.73.3).

---

## Module 05 bis : 05_section_05b_aide.js

**Rôle.** L'aide (P109), sortie sans changement du module 05 (Menu), qui garde l'accueil : questions fréquentes par service, chapitre « Notre établissement » (P74) et page d'aide (`vueAide`, appelée par `rendre`, module 04). `sansAccents`, qui était ici, est rangée au module 02 depuis P112 : elle sert aussi aux modules 19, 22 et 23.

### Constantes et état

- `FAQ` : objet `{ chapitre: [titre, couleur, [[question, réponse], …]] }`. Chapitres : `miseenplace`, `general`, `eleves`, `intendance`, `viesco`, `secretariat`, `infirmerie`, `admin`. `chapitresAide()` y ajoute le chapitre `etablissement` (« Notre établissement », alpha 0.73.8) quand il est rempli, ou pour l'administration qui peut le remplir.
- `RUBRIQUE_ESPACE`, `rubriqueAide(page, service)` (P119) : rubrique ouverte par le bouton « ? » de la barre (module 04). Sur l'accueil, celle du service affiché ; ailleurs, celle du service de la page, « Administration », ou « Élèves et tableaux » pour les trois espaces généraux (espace de la page tiré du registre des pages, module 04), sinon « Général ».
- `AIDE_ETAB_MAX` (30 questions) ; champs de `S` : `aideService`, `aideRecherche` (rubrique et recherche), `aideBrouillon` (saisie du chapitre « Notre établissement »), `aideQuestions`, `aideQuestionsLigne`, `aideQBrouillon` (P132).
- P132 (alpha 0.73.12) : chaque question de `FAQ` a un troisième élément, son **identifiant stable** (`mep01` à `mep13`, `gen01` à `gen12`, `elv01` à `elv13`, `int01` à `int11`, `vsc01` à `vsc06`, `sec01` à `sec17`, `inf01` à `inf05`, `adm01` à `adm13` : 90 questions). Ne jamais changer ni réutiliser un identifiant ; une question nouvelle prend le numéro suivant de son chapitre, même rangée ailleurs dans la liste. `AIDE_Q_MAX` (300), `AIDE_R_MAX` (4 000), `AIDE_REGLAGE_MAX` (100 000 caractères pour tout le réglage).
- P133 (alpha 0.73.12) : `OTP_ADRESSE`, `OTP_RESEAUX` (adresse d'OTP et réseaux de son hébergement, d'après `docs/INSTALLATION_OTP.md`, toujours présentés « à vérifier dans la documentation d'OTP », jamais en lien), `OTP_PROCEDURE` (quatre parties : `[titre, [étapes]]`), `OTP_CLES` (où saisir les clés : dans OTP seulement), `etapesOTP(n)`. Une seule rédaction, reprise par l'étape « Installer OTP » (module 29) et par les questions `mep09` à `mep13` ; texte simple, toujours échappé.

### Fonctions

- `vueAide()` : dessine l'aide. Sans recherche : les visites guidées (`visitesAideHTML`, module 27), les chapitres en onglets, les questions du chapitre choisi. Avec une recherche : toutes les questions et réponses qui contiennent le texte, tous chapitres confondus.
- Chapitre « Notre établissement » (alpha 0.73.8, P74) : `aideEtab()` lit le champ `aide` de la fiche établissement (`ETAB.aide` : `{ contact, lien, questions: [[question, réponse], …] }`) et le ramène à des textes bornés (30 questions au plus, `AIDE_ETAB_MAX`) ; `lienAideSur(u)` ne garde qu'une adresse http(s) sans identifiants ; `peutReglerAide()` = Administration en modification ; `editionAideEtabHTML()` et `brancherEditionAideEtab()` dessinent et branchent la saisie (brouillon `S.aideBrouillon`, enregistrement par `ecrireEtab({ aide })`, module 17 bis). `faqAdaptee(a)` adapte deux réponses de l'aide du widget : la documentation (lien saisi) et la question sur les deux autorisations de présence (heures du formulaire). Tout texte saisi est affiché échappé, retours à la ligne gardés.
- Questions réglées par l'établissement (P132, alpha 0.73.12). Clé `aide_questions` de `Parametres_generaux` : `{ modifiees: { id: { q, r, origine } }, masquees: [id…], ajoutees: { chapitre: [[question, réponse]…] } }` ; `origine` est l'empreinte du texte d'origine (`empreinteTexte`, FNV-1a sur 32 bits, 8 caractères hexadécimaux, de `question + "\n" + réponse` de `FAQ`) prise au moment de la modification.
  - `questionFournie(id)`, `empreinteQuestion(f)`, `nettoyerAideQuestions(o)` (identifiants connus seulement, chapitres de `FAQ` seulement, ni `etablissement` ni `__proto__`, textes bornés, empreinte bien formée, 30 questions ajoutées par chapitre au plus), `lireAideQuestions(lignes)` (appelée par `chargerAnnee` et `chargerHistorique` : aucune lecture de plus).
  - `faqEtablissement(F, R)` : applique le réglage par-dessus `faqAdaptee` (questions masquées retirées pour tout le monde, recherche comprise ; modifiées remplacées ; ajoutées en fin de chapitre). Sans réglage, rend `F` tel quel. `faqAdaptee` garde l'identifiant (troisième place).
  - `origineChangee(id)`, `etatAideChapitre(cle)` : questions masquées et questions modifiées dont le texte d'origine a changé depuis (mise à jour du widget) ; pour l'administration, signal `#aide-q-signal` dans le chapitre, note sur la question, pastille sur l'onglet.
  - Édition (`peutReglerAide()`, la même fonction que P74) : bouton `#aide-q-modifier` « Modifier ce chapitre » ; `brouillonAideChapitre(cle)`, `editionAideChapitreHTML`, `brancherEditionAideChapitre` (champs question et réponse, « Masquer » / « Afficher » avec `aria-pressed`, « Revenir au texte d'origine », « Garder mon texte » quand le texte d'origine a changé, questions de l'établissement, Annuler, Enregistrer ; focus replacé après chaque dessin). Une question est « modifiée » si son texte diffère du texte d'origine affiché ; revenue au texte d'origine, elle n'est plus gardée et suit de nouveau les mises à jour.
  - `enregistrerAideChapitre()` : refusé sans le droit Administration ; relit le réglage juste avant d'écrire et ne remplace que le chapitre édité ; l'empreinte n'est renouvelée que pour un texte repris (modifié, ou « Garder mon texte ») ; refusé au-delà de `AIDE_REGLAGE_MAX` ; `paramEcrire('aide_questions', …)`, puis relecture.

### Tables Grist

Aucune lecture directe au démarrage : le chapitre « Notre établissement » est rangé dans la fiche de l'établissement (`Parametres_generaux`, clé `etablissement`, champ `aide`), écrite par `ecrireEtab` (module 17 bis) ; les questions réglées (P132) dans la clé `aide_questions`, lue avec les autres réglages et relue (`paramLire`) juste avant chaque écriture (`paramEcrire`). La règle existante de la table réserve cette clé à l'administration.

### Points délicats

- La recherche de l'aide passe par `rechercheVive` (P76) : un seul affichage une fois la frappe posée, rien si l'aide a été quittée entre-temps.
- L'aide du widget est écrite dans le code ; depuis l'alpha 0.73.12 (P132), l'établissement peut la modifier, la masquer ou la compléter par-dessus (une question modifiée ne reçoit plus les corrections du code). Toute évolution d'une fonction demande de relire `FAQ` ; corriger le texte d'une question fait apparaître le signal « texte d'origine changé » chez les établissements qui l'ont modifiée : c'est voulu. L'alpha 0.73.3 y a ajouté la question « Je ne vois pas les PAP, PAI, PPS ou la situation familiale d'un élève » et mis à jour celles sur les aménagements d'épreuve, la santé, les informations reliées et les colonnes protégées.

---

## Module 05 ter : 05_section_05c_corrections_et_suivi.js

**Rôle.** Corrections et suivi des modifications (P114) : moteur commun à toutes les pages, sorti sans changement du module 09 (FREGATA). Chaque modification faite dans le widget (fiche, vie scolaire, anomalies FREGATA, pensions, intégration d’un élève…) devient une correction (`Corrections_DM`) et une ligne du journal, sans jamais écrire dans les tables synchronisées ; les corrections sont appliquées par-dessus les dossiers reçus. Le module crée les quatre tables de suivi (décisions FREGATA, corrections, journal, élèves hors démarche) et les relit.

### Constantes

| Nom | Contenu |
|---|---|
| `T_DEC`, `T_COR`, `T_JOU` | Noms des tables `Anomalies_decisions`, `Corrections_DM`, `Journal_modifications`. `T_HORS` (`Eleves_hors_demarche`) est déclarée dans le module 01. |
| `DATE_COLS` | Colonnes relues comme des dates (`COL.naissance`, `COL.papDebut`, `COL.ppsDebut`). Calculé une fois au chargement. |
| `COLS_CORRIGIBLES`, `corrigible(c)` | Liste fermée des colonnes qu’une ligne de `Corrections_DM` a le droit de remplacer : identité, classe, régime, contact, langue, options, véhicule, autorisations, les huit champs de chaque responsable, les colonnes internes de `P`. S’y ajoutent `BOOL_COLS` et tout nom `_aut_<identifiant>`. `id` et le numéro de dossier sont toujours refusés. Le commentaire du code demande de compléter cette liste si `champsEdition` ou un autre appel d’`actionsModif` reçoit une nouvelle colonne. |
| `FORMULE_AUTEUR` | Formule Grist `(user.Name or "") + (" (" + user.Email + ")" if user.Email else "")`, posée sur les colonnes d’auteur. Réutilisée par le module 17 (`assurerTableParam`). |
| `TABLES_SUIVI`, `tablesSuiviDe(actions)` | Les quatre tables de suivi ; `{ touchees }` : celles qu’un lot d’actions touche (P89, voir `chargerSuivi`). |

Colonnes internes (déclarées dans le module 01, objet `P`) : `_statut` (vide, « Démissionnaire », « Non venu »), `_date_sortie`, `_motif_sortie`, `_date_arrivee`, `_boursier`, `_paiement`.

### Champs de `S`

- Créés ou remplis ici : `S.decisions` (Map clé d’anomalie → ligne), `S.corrections`, `S.correctionsIllisibles`, `S.journal`, `S.hors`, `S.suiviOk` (tables de suivi vérifiées pour la session), `S.brut` (dossiers après correspondance du formulaire, plus les élèves sans dossier), `S.eleves` (dossiers corrigés).
- Lus : `S.source` (enregistrements reçus de Grist).

Chaque élève de `S.eleves` qui a au moins une correction porte en plus : `_corriges` (colonnes corrigées, hors colonnes internes), `_cas` (textes des cas particuliers, lus par `cas(e)` du module 01). Un élève sans dossier porte `_hors` (origine) et `_horsId` (identifiant de sa ligne).

### Fonctions

- `colSaisie(id, type)` : description d’une colonne de données (pas une formule) pour `AddTable`, de type texte par défaut. Utilisée par tous les modules qui créent une table. P102 : s’appelait `col`, nom que gardent des variables locales.
- `colonnesDecrites(tables)` : colonnes de chaque table d’après sa description (`_grist_Tables`, `_grist_Tables_column`), pour `assurerTablesSuivi` (voir « Relecture après écriture »).

**Tables de suivi**

- `assurerTablesSuivi()` : crée, si elles manquent, `Anomalies_decisions`, `Corrections_DM`, `Eleves_hors_demarche`, `Journal_modifications`, ajoute les colonnes venues après (`Date_effet`, `Archive_le`, `Signale_le`, `Signale_a`), puis pose les formules de date et d’auteur. Ne fait rien si `structureModifiable()` (module 17) répond non. Appelée avant toute écriture par les modules 09, 10, 12, 13, 15, 17 et 19.
- `chargerSuivi(opts)` : lit les quatre tables dans `S.decisions`, `S.corrections`, `S.journal`, `S.hors`, en même temps ; avec `{ touchees: [...] }` (P89 : la liste des tables de suivi qu'un enregistrement a touchées, telle que `tablesSuiviDe(actions)` la rend), le journal n'est relu que s'il y figure ; les décisions, les corrections et les élèves hors démarche sont relus à chaque fois, liste ou non, parce que `decider`, `actionsModif` et `prochainNumeroHors` choisissent d'après ces copies entre créer et modifier une ligne (non relues, la saisie d'une autre personne serait créée une seconde fois). Seul un objet `{ touchees }` dont la liste est faite de noms de tables de suivi (`TABLES_SUIVI`) compte : tout autre argument vaut « toutes », y compris un tableau, même vide, rendu par une promesse précédente (`.then(chargerSuivi)`). Oublie le rapprochement gardé (`oublierAnomalies`). Chaque lecture est indépendante (un profil peut lire les corrections sans lire le journal). Pose `S.correctionsIllisibles` si `Corrections_DM` est illisible ou masquée. Appelée au démarrage (module 30) et après chaque écriture.

**Corrections appliquées par-dessus les dossiers**

- `appliquerCorrections(brut)` : reçoit les dossiers, renvoie les élèves corrigés. Ignore toute ligne dont la colonne n’est pas `corrigible`. Convertit les dates `jj/mm/aaaa` en dates, et « Oui » / « Non » en vrai / faux pour les colonnes de `BOOL_COLS`.
- `casParticulier(e, corrections)` : textes « Démission le… », « Arrivée le… », « Changement de classe : A → B (effet le…) », « Changement de régime… ». Rien pour un élève non venu. Une correction dont `Date_effet` vaut « sans objet » n’est pas un changement.
- `evenementsImportants()` : liste datée de ces changements (date de saisie prise dans le journal, sinon dans la correction). Lue par l’accueil (module 05) et les statistiques (module 07). (`dateSaisie`, qui date ces changements, est au module 02 depuis P112.)
- `lignesHors()`, `estHors(e)` : élèves sans dossier (numéro de dossier négatif dans `Eleves_hors_demarche`).
- `brutComplet()` : `aliaser(S.source)` (correspondance du formulaire, module 20) plus les élèves sans dossier.
- `recalculer()` : refait `S.brut` et `S.eleves`, puis `appliquerClasses()`. À appeler après toute relecture des corrections.
- `valeurAffichee(e, colonne)` : valeur en texte (date `jj/mm/aaaa`, « Oui » / « Non »).

**Moteur de modification**

- `actionsModif(e, changes, origine, dateEffet)` : reçoit un élève et une liste `{ col, champ, valeur, effet }` ; renvoie les actions Grist, sans les exécuter. Pour chaque valeur réellement changée : supprime la correction si la valeur revient à celle du dossier, met à jour la correction existante, ou en crée une (une seule correction par dossier et par colonne) ; ajoute toujours une ligne de journal. Les adresses sont écrites en clair dans le journal. Appelée par les modules 06, 09, 12, 13 et 19.
- `executer(actions, message, opts)` : `assurerTablesSuivi`, écriture (`opts` passé à `appliquerActions`), `chargerSuivi(tablesSuiviDe(actions))` (P89 : le journal n'est relu que si ces actions l'ont touché), `recalculer`, message d’état, `rendre()`. Sans action : « Aucun changement ».
- `lancer(actions, message)` : même chose, quitte le mode modification et affiche « Modification impossible (droits insuffisants ?) » en cas de refus.

### Tables Grist

| Table | Accès | Colonnes |
|---|---|---|
| `Anomalies_decisions` | créée, lue, écrite | `Cle`, `Dossier`, `Eleve`, `Champ`, `Valeur_DM`, `Valeur_FREGATA`, `Decision`, `Decide_le` (formule `NOW()`), `Decide_par` (formule d’auteur) |
| `Corrections_DM` | créée, lue, écrite | `Dossier`, `Colonne`, `Champ`, `Valeur`, `Valeur_origine`, `Cree_le` (formule `NOW()`), `Auteur` (formule d’auteur), `Date_effet` |
| `Eleves_hors_demarche` | créée, lue, écrite | `Dossier` (négatif), `Nom`, `Prenom`, `Origine`, `Cle_FREGATA`, `Ajoute_le` (formule `NOW()`), `Auteur` (formule d’auteur) |
| `Journal_modifications` | créée, lue, écrite (ajouts) | `Date_heure` (formule `NOW()`), `Auteur` (formule d’auteur), `Dossier`, `Eleve`, `Classe`, `Champ`, `Colonne`, `Ancienne_valeur`, `Nouvelle_valeur`, `Origine`, `Saisi_le` (date ISO du navigateur), `Date_effet`, `Archive_le`, `Signale_le`, `Signale_a` |

Les formules de date et d’auteur sont posées avec `recalcWhen: 0` pour le journal et `recalcWhen: 2` pour les trois autres tables. D’après le commentaire du code, le journal est « horodaté une fois pour toutes ». À vérifier dans la documentation de Grist : 0 calcule à la création de la ligne, 2 recalcule aussi à chaque modification de la ligne (dans ce cas `Cree_le` d’une correction est la date de sa dernière modification).

Valeurs de `Origine` écrites dans le journal : voir le module 09 (FREGATA) et chaque module qui appelle `actionsModif`.

### Points délicats

- **Ordre des appels.** Toute écriture suit la même suite : `assurerTablesSuivi`, `appliquerActions`, `chargerSuivi` (avec la liste des tables touchées, `{ touchees }`, depuis P89 : le journal n'est relu que s'il y figure), `recalculer`, puis le rendu. Oublier `recalculer` laisse `S.eleves` sur les anciennes valeurs.
- **Une correction par dossier et par colonne.** Un second changement de classe écrase la valeur et la date d’effet du premier ; `Valeur_origine` garde la valeur du dossier. L’historique complet n’existe que dans le journal.
- **Liste fermée des colonnes corrigibles.** Une colonne passée à `actionsModif` mais absente de `COLS_CORRIGIBLES` est bien écrite, puis ignorée à la relecture : la correction ne s’applique pas, sans message.
- **`DATE_COLS` et `COLS_CORRIGIBLES` sont figées au chargement** du fichier, avec les valeurs de `COL` à ce moment.
- **`S.suiviOk` passe à vrai avant la pose des formules.** Si une formule est refusée, un simple avertissement part dans la console et la colonne reste sans formule pour la suite.
- **Relecture après écriture (P89).** Un enregistrement qui peut ne pas écrire au journal passe à `chargerSuivi` la liste des tables de suivi qu'il a touchées, dans un objet : `tablesSuiviDe(actions)` rend `{ touchees: [...] }` (`executer`, date d'effet, `appliquerEtRecharger`, intégration des week-ends, maîtres au pair, unification de l'intendance, `rechargerTables`), et `decider` et `annulerDecision` écrivent `{ touchees: [T_DEC] }`. De cette liste, une seule chose est tirée : le journal des modifications, seule table lourde, n'est relu que s'il y figure. Les enregistrements qui écrivent toujours au journal appellent `chargerSuivi()` sans argument, comme avant P89 (`annulerCorrection`, archiver, désarchiver, signaler, la bourse annuelle, le verrouillage d'un lot, l'annulation d'une intégration de week-ends). La liste voyage dans un objet pour qu'aucun autre argument ne puisse passer pour elle : un tableau, même vide, reçu d'une promesse précédente fait relire les quatre tables. Les décisions, les corrections et les élèves hors démarche sont relus après chaque enregistrement, comme avant P89. En pratique, le journal n'est donc épargné qu'après une décision FREGATA (prise ou rouverte), une candidature de maître au pair classée ou rouverte, et les enregistrements qui n'écrivent aucune ligne de journal. Ce qu'une autre personne a écrit au journal n'est alors relu qu'au prochain enregistrement qui le touche ; `integrerEleve`, qui numérote d'après le journal aussi, relit les quatre tables avant de numéroter. Premier état du groupe (non publié) : seules les tables touchées étaient relues ; une correction, une décision ou un élève sans dossier saisi entre-temps par une autre personne pouvait alors être créé une seconde fois (essai à deux sessions dans `banc/t36_rapidite_fin.js`). `assurerTablesSuivi` lit la présence des colonnes dans la description des tables (`colonnesDecrites` : `_grist_Tables`, `_grist_Tables_column`) et ajoute les colonnes manquantes en un seul appel ; si la description est illisible, masquée en partie ou ne connaît pas la table, la table est lue comme avant.
- **Noms qui se recouvrent (réglé par P102).** La fonction globale s’appelle `colSaisie` ; `col` ne désigne plus que des variables locales et la propriété `col` des changements (`{ col, champ, valeur, effet }` d’`actionsModif`).
- **Reprises d’anciennes versions.** `Date_effet` (ajoutée « en v4 » d’après le commentaire), `Archive_le`, `Signale_le`, `Signale_a` sont ajoutées aux tables existantes par `assurerTablesSuivi`.

**Ordre d’assemblage.** Le module 5 ter se range après le 5 bis et avant le module 06. `FORMULE_AUTEUR` y est déclarée avant les déclarations de tables `DECL_*` (module 13), évaluées au chargement : pas de zone morte (P105).

---

## Module 06 : 06_section_06_eleves_annuaire_fiche.js

### Rôle

Page « Élèves » (`S.page === 'eleves'`) : tableau des effectifs par classe à une date, liste d'une classe, liste générale de tous les élèves, annuaire avec recherche et fiche d'un élève en onglets.
Le module ne lit et n'écrit aucune table lui-même : il travaille sur `S.eleves` (dossiers déjà corrigés) et confie toute écriture au moteur de modification du module 05 ter (`actionsModif`, `lancer`).
Il fournit aussi le calcul d'effectif à une date (`photoAu`, `effectifAu`) et l'effectif de chaque fin de mois (`effectifsDesMois`, P100), réutilisés par le module 07. Depuis P114, P117 et P118, il porte aussi le formulaire « Modifier les données », les réponses du formulaire affichées dans les onglets et le PDF de la fiche.

### Constantes et état

| Nom | Nature | Contenu |
|---|---|---|
| `FILTRES_STATUT` | constante | Un test par valeur du filtre de statut de l'annuaire : `inscrits`, `cas`, `demission`, `nonvenu`, `tous`. |
| `PANNEAUX` | constante (objet de fonctions) | Un onglet de la fiche par clé : `eleve`, `familles`, `scolarite`, `vie`, `dossier`, `besoins`. Chaque fonction reçoit l'élève et renvoie du HTML. |
| `codeRegime` | fonction fléchée | Libellé court d'un régime (`courtRegime`, module 01), ou « ? ». |

Champs de l'objet global `S` :

| Champ | Lu / écrit | Rôle |
|---|---|---|
| `S.modeEleves` | lu, écrit | `'effectifs'` (valeur de départ, remise par `ouvrir('eleves')`, module 04), `'liste'` (liste générale) ou `'fiches'` (annuaire et fiche). |
| `S.classeListe` | lu, écrit | Nom de la classe dont on affiche la liste, sinon `null`. |
| `S.effDate` | lu, écrit | Date ISO (fin de mois) du tableau des effectifs, `null` = aujourd'hui. |
| `S.q`, `S.fClasse`, `S.fRegime`, `S.fStatutE` | lus, écrits | Recherche et filtres de l'annuaire. `fClasse`, `fRegime`, `fStatutE` sont mémorisés dans le navigateur (`FILTRES_MEMO`, module 20). |
| `S.selection` | lu, écrit | Identifiant de ligne (`id`) de l'élève affiché. |
| `S.onglet` | lu, écrit | Onglet ouvert de la fiche. Ramené à `'eleve'` si l'onglet `dossier` n'est pas permis. |
| `S.edition` | lu, écrit | Vrai : la fiche affiche le formulaire de modification (module 09). |
| `S.confSuppr`, `S.confRetrait` | lus, écrits | Premier clic fait sur « Marquer non venu » (« Supprimer (élève non venu) » avant l'alpha 0.73.2) ou « Retirer cet élève ajouté ». `S.confRetrait` n'est pas déclaré dans l'objet `S` de départ (module 04). |
| `S.eleves`, `S.corrections`, `S.dscAnnexes`, `S.page` | lus | Dossiers, corrections (via `correctionDe`, module 12), pièces annexes du dossier scolaire (module 24). |

### Fonctions principales

**Aiguillage**

- `vueEleves()` : point d'entrée de la page. Sans paramètre ni retour. Si `S.modeEleves` vaut `effectifs` ou `liste`, passe la main à `vueListeClasse()` (si `S.classeListe`) ou à `vueEffectifs()`. Sinon dessine les deux volets (annuaire, fiche), remplit les listes de classes et de régimes présents dans `S.eleves`, branche recherche, filtres et export CSV (`telechargerCSV`, module 02), puis appelle `afficherListe()` et `afficherFiche()`.

**Annuaire**

- `elevesVisibles()` : renvoie les élèves triés (`trierEleves`, module 04) qui passent le filtre de statut, de classe, de régime et la recherche (nom, prénom, prénoms d'état civil, numéro de dossier, sans accents ni majuscules).
- `afficherListe()` : redessine `#liste` et `#compteur`. Regroupe par classe ; les démissionnaires et les non venus forment deux groupes à part. Pastilles « Cas part. » (`cas`) et « BEP » (`bep`, vide sans le droit « Besoins particuliers »).
- `choisir(id, depuisListe)` : change `S.selection`, quitte le mode modification, redessine liste et fiche si la page Élèves est affichée. Si l'appel vient de la liste, déplace le curseur Grist (`grist.setCursorPos`) pour les vues liées. Appelée aussi par le module 30 (`grist.onRecord` : un clic dans une vue Grist liée sélectionne l'élève) ; aucun autre module ne l'appelle.

**Fiche**

- `afficherFiche()` : redessine `#fiche` pour `S.selection`. Construit les badges (statut, cas particulier, régime, inscription, majeur, émancipé, PAP, PAI, PPS, aménagement, « Sans dossier Démarche Numérique », données corrigées, étiquettes de la colonne `COL.labels`) ; depuis l'alpha 0.73.3, « Émancipé » demande `voitFamille()` et PAP, PAI, PPS, aménagement `voitBesoins()` (module 28), les boutons d'action et l'onglet courant (`PANNEAUX[S.onglet]`). En mode modification, affiche `formulaireEdition(e)` et appelle `brancherEdition(e)` (ci-dessous). Effets des boutons :
  - « PDF de la fiche » : `pdfFiche(e)` (ci-dessous, qui relit chaque fonction de `PANNEAUX`) ;
  - « Modifier les données » : `S.edition = true` ;
  - « Marquer non venu » (alpha 0.73.2 ; « Supprimer (élève non venu) » avant), en deux clics (« Confirmer : non venu ») : `actionsModif` avec `P.statut = NON_VENU`, origine « Élève marqué non venu » (« Suppression : élève non venu » dans les lignes écrites par les versions précédentes) ;
  - « Réintégrer l'élève » : vide `P.statut`, `P.sortie`, `P.motif` ;
  - « Retirer cet élève ajouté », en deux clics : `retirerHors(e)` (module 09) ;
  - onglet « Vie scolaire » : « Enregistrer la vie scolaire » compose une liste de changements (autorisations, langue vivante, options) et appelle `lancer(actionsModif(e, …, 'Modification manuelle (vie scolaire)'))`.
- `PANNEAUX.eleve`, `.familles`, `.scolarite`, `.besoins` : lecture seule, à partir de `COL`, `RESP(n)`, `P`. `.familles` signale le tiers payeur (`tiersNumero`, module 13) et ajoute `infosRespHTML` (ci-dessous) ; la situation familiale d'un responsable n'y figure qu'avec `voitFamille()`. `.besoins` (alpha 0.73.3) : sans `voitBesoins()`, une seule note « non communiqués avec ton profil » ; sinon PAP et PPS avec leur date de début (`besoinDepuis`), PAI, aménagement, chacun `NON_COMMUNIQUE` si la réponse n'arrive pas (`besoinLu`) : une colonne absente n'est jamais lue « Non ».
- `PANNEAUX.vie` : listes de saisie (langue vivante, options, autorisations `AUTS` du module 15, avec `concerne` et `repAut`), chambre d'internat (`vsco`, module 15), pièces du dossier scolaire du service « viesco » (`piecesDetaillees`, module 24).
- `PANNEAUX.dossier` : bilan des pièces (`bilanEleve`), pièces par rubrique, pièces annexes avec lien (`lienSur`, module 02). Les boutons `data-dsc-voir` et `data-dsc-annexes` sont pris en charge par le module 24.

**Formulaire « Modifier les données »** (P114 : venu du module 09 ; les écritures passent par le moteur du module 05 ter)

- `champsEdition(e)` : liste des champs (groupe, colonne, libellé, type, valeur) : Identité, Scolarité, Contact élève, Responsable 1 à 3.
- `formulaireEdition(e)` : renvoie le HTML du formulaire, avec la date d’effet (préremplie à la date du jour) et le bloc « Statut dans l’établissement ». Appelée par `afficherFiche`.
- `lireSaisie(racine, colonne, e)` : valeur saisie ; une adresse est recomposée en JSON par `adrJSON` à partir de la rue, du code postal et de la commune.
- `brancherEdition(e)` : contrôle les dates et la cohérence (date de sortie obligatoire pour un démissionnaire, sortie après l’arrivée, pas de motif sans date), puis `actionsModif` et `lancer` avec l’origine « Modification manuelle (fiche élève) ». Une date de sortie saisie suffit à rendre l’élève démissionnaire.

**Fiche en PDF** (P118 : venue du module 20)

- `pdfFiche(e)` : reconstruit les panneaux de la fiche (`PANNEAUX`) hors écran, en extrait des couples libellé / valeur et appelle `exporterPDF` (module 14, modèle `fiche-eleve`). Note une consultation de données médicales si une colonne médicale est présente dans la ligne, et depuis l'alpha 0.73.3 une consultation « besoins particuliers » ou « familiales » si l'élève a une réponse dans une de ces familles que le profil lit (`protegeRenseigne`).

**Réponses du formulaire dans la fiche** (P117 : venues du module 28)

- `infosRespHTML(e, n)`, `autresReponsesHTML(e, onglet)`, `enteteFamillesHTML(e)`, `libresOnglet(e, onglet)`, `famillesOnglet(e, onglet)` : informations du formulaire relié affichées dans les onglets de la fiche (responsables, autres réponses de l’onglet, en-tête de l’onglet Familles, informations ajoutées) et familles protégées qu’un onglet montre, pour le journal des consultations (`tracerAffichage`, module 20). Les onglets `eleve`, `familles`, `scolarite`, `vie` et `besoins` de `PANNEAUX` les appellent eux-mêmes : plus aucun onglet n’est remplacé au chargement par le module 28, ce qui faisait dépendre la fiche de l’ordre des fichiers. Ces fonctions s’appuient sur `infoPresente`, `infosAffichees`, `texteInfo`, `libInfo` et `champsInfosHTML`, restées au module 28 : une information protégée n’est gardée que si `voitProtege(i.prot)`, une pièce jointe s’affiche « Pièce déposée ».

**Effectifs**

- `photoAu(D)` : reçoit une date UTC, renvoie pour chaque élève `{ e, regime, classe, present, nonVenu, sorti, arrive }`. La classe et le régime sont ceux d'avant la date d'effet si une correction porte une `Date_effet` postérieure à `D` (`Valeur_origine` de la correction). Un non venu est absent à partir de la rentrée ; un démissionnaire est absent à partir de sa date de sortie, et de tous les mois s'il n'a pas de date.
- `effectifsDesMois(auj = aujourdhuiUTC())` (P100) : pour chaque mois de `MOIS_SCOLAIRES`, `{ m, date: null }` s'il n'a pas commencé, sinon `{ m, date, courant, effectif }` (date retenue : fin du mois, ou `auj` pour le mois en cours ; effectif par `effectifAu`). `auj` est le jour local à minuit en temps universel ; le début et la fin de chaque mois lui sont comparés. Le tableau des effectifs et `effectifsMensuelsEnCours` (module 07) l'appellent de la même façon depuis l'alpha 0.73.13 (décision du 8 décembre 2026) ; le paramètre `repere` (l'instant présent, pris par l'effectif pluriannuel jusqu'à l'alpha 0.73.12) est retiré.
- `effectifAu(D)` : nombre d'élèves présents à la date `D`. P88 : l'effectif est gardé date par date (`_effectifs`, `oublierEffectifs`) sous une clé qui porte la version des données, `S.eleves`, `S.corrections` (référence et longueur), `DATE_RENTREE` et les noms des colonnes dossier, régime et classe ; `photoAu` retrouve les corrections par l'index de `correctionDe` (module 12).
- `surlignerSelection()` (P76) : `choisir` ne refait plus la liste de l'annuaire, seule la classe « actif » est déplacée ; si `S.eleves` ou `S.corrections` ont été remplacés depuis que la liste a été faite (marque `_faiteAvec` posée par `afficherListe`), la liste est refaite en entier.
- `vueEffectifs()` : tableau par classe (lignes de `EFFECTIFS`, plus les classes rencontrées hors référentiel), colonnes par catégorie de régime (`categorieRegime` : demi-pension, interne, externe, map) et par sexe (`sexe`, déduit de la civilité), démissionnaires, arrivés, boursiers (« / » pour une classe post-bac, `estPostBac`). Tuiles de synthèse, notes d'alerte (démissionnaires sans date, régimes hors colonnes), effectif mensuel cliquable (`S.effDate`). Exports : `telechargerCSV` et `exporterPDF` (module 14, modèle `effectifs`).
- `vueListeGenerale()` : tous les élèves présents aujourd'hui, par classe, nom coloré selon le sexe, code de régime coloré d'après la catégorie du régime (`classeRegime`), légende construite par `legendeRegimes` (alpha 0.73.8). Bouton PDF : `pdfListeGenerale`.
- `pdfListeGenerale(classes, F, G, total)` : PDF A4 paysage d'une seule page, dessiné directement avec jsPDF (`chargerJsPDF`, module 14). Cherche la plus grande hauteur de ligne qui fait tenir toutes les classes en 5 à 7 colonnes, puis jusqu'à 40 colonnes étroites ; échoue avec « trop d'élèves pour une seule page » au-delà. Titre pris dans le modèle `liste-classes` (`titreModele`, module 14 bis). Depuis l'alpha 0.73.11 (P120), le document est fabriqué par `pdfAvecPolice` (module 14) ; le titre est lu avant, pour que la fabrication reste synchrone (même ordre des lectures de Grist, même PDF).
- Régimes de la liste par classe (alpha 0.73.8, P65) : `STYLE_CAT_REGIME` (catégorie → classe CSS `rg-INT`, `rg-DP`, `rg-E`, `rg-MAP` et couleur du PDF), `classeRegime(r)`, `couleurRegimePDF(r)`, `legendeRegimes(presents)`. Tant que tous les régimes sont ceux de départ (`REGIMES_CONNUS`), la légende est celle d'origine (quatre régimes colorés) ; un régime sans couleur n'est ajouté que si l'établissement a d'autres régimes.
- Options et langues de la fiche (alpha 0.73.8, P66) : `languesProposees()` (`ETAB.langues`, sinon `LANGUES_DEFAUT`), `optionsMax()` (`ETAB.optionsMax`, entier de 0 à 20, sinon `OPTIONS_MAX_DEFAUT` = 0 depuis l'alpha 0.73.13, décision P66 du 8 décembre 2026 (2 de l'alpha 0.73.8 à l'alpha 0.73.12) ; 0 = pas de limite ; un nombre déjà enregistré par l'établissement, 2 compris, reste respecté), `noteOptionsMax()`, `nombreEnLettres(n)`, `texteOption(k)` (texte écrit pour une option cochée : troisième élément du référentiel des options s'il existe, sinon `TEXTES_OPTIONS_DEFAUT`, sinon la réponse la plus fréquente des dossiers), `reglagesOptionsHTML()` et `brancherReglagesOptions(apres)` (bloc replié réservé à l'administration, enregistré par `ecrireEtab({ langues, optionsMax })` ; refusé tant qu'une saisie de vie scolaire attend sur la fiche).
- `vueListeClasse()` : liste d'une classe (inscrits, puis « Sortis de la classe »). Les choix « Boursier » sont comptés puis envoyés en une fois par le bouton « Enregistrer les boursiers » (`actionsModif` sur `P.boursier`, origine « Saisie des boursiers »). Les choix en attente sont gardés dans `S.boursiersAttente` (classe et choix par élève) : un nouvel affichage (`onRecords`, « Annuler ») les remet dans les cases. `S.gardeQuitter` demande un second clic avant de quitter la liste et vide ces choix. Export CSV.

### Tables Grist

Aucune table n'est lue ni écrite directement. Par le module 09, les actions de la fiche et de la liste de classe écrivent :

- `Corrections_DM` (une ligne par valeur corrigée : `Dossier`, `Colonne`, `Champ`, `Valeur`, `Valeur_origine`, `Date_effet`…) ;
- `Journal_modifications` (une ligne par changement) ;
- `Eleves_hors_demarche` (suppression de la ligne lors du retrait d'un élève ajouté).

Les colonnes de suivi propres au widget (`P` : `_statut`, `_date_sortie`, `_motif_sortie`, `_date_arrivee`, `_boursier`, `_paiement`) n'existent pas dans les tables de la démarche : ce sont des corrections dont la colonne porte ce nom.

### Formats JSON

Aucun.

### Points délicats

- Ordre d'appel : `vueEleves` → `vueEffectifs` → `vueListeGenerale` s'enchaînent par retours anticipés ; pour changer de sous-vue, on modifie `S.modeEleves` ou `S.classeListe` puis on rappelle `vueEleves()`.
- `ouvrirFiche(id, onglet)` (module 04) force `S.modeEleves = 'fiches'`, remet les filtres à zéro et passe le filtre de statut à `tous`. `ouvrir('eleves')` remet au contraire `effectifs`.
- Les droits de la fiche sont appliqués après coup par `appliquerProfil` (module 04), pas dans ce module : sans « Élèves = Modification », les boutons `#fi-modifier`, `#fi-supprimer`, `#fi-reintegrer` sont retirés ; les listes de l'onglet Vie scolaire restent actives si « Vie scolaire = Modification » ; la liste « Boursier » si « Intendance = Modification ». Le bouton `#fi-retirer-hors` est retiré avec eux.
- `tracerAffichage` (module 20), appelée après chaque affichage, ajoute une ligne à `Journal_acces` quand `S.page === 'eleves'`, `S.modeEleves === 'fiches'` et `S.onglet === 'besoins'`, pour un élève dont une colonne de `COLS_MEDICALES` est lisible et remplie. Renommer la clé d'onglet `besoins` ou la valeur `fiches` ferait disparaître cette trace sans erreur.
- Depuis P117 (alpha 0.73.10), les onglets de `PANNEAUX` appellent eux-mêmes les réponses du formulaire (`infosRespHTML`, `autresReponsesHTML`, `enteteFamillesHTML`) : le module 28 ne les remplace plus au chargement, et la fiche ne dépend plus de l'ordre des fichiers. Le banc (t37) compare le HTML de chaque onglet à celui de l'alpha 0.73.9 publiée, avec et sans formulaire relié. Toute nouvelle clé de `PANNEAUX` doit rester une fonction `e => html`.
- L'onglet Vie scolaire reconstruit le texte des options à partir des cases cochées (`texteOption`). Depuis l'alpha 0.73.8, les langues et la limite sont des réglages, et la limite **bloque** l'enregistrement d'une option de trop (seulement une nouvelle saisie : un élève qui avait déjà plus d'options que la limite les garde). Le widget n'a pas d'écran pour saisir le texte d'une option dans le référentiel (clé `options`, seulement lue).
- Les autorisations « non concerné » sont repérées par position dans `AUTORISATIONS` (index 6 et 3) : changer l'ordre de ce tableau change le libellé affiché.
- `vueEffectifs` et `effectifsMensuelsEnCours` (module 07) parcourent les douze mois par une seule fonction depuis P100 (`effectifsDesMois`), avec le même repère « aujourd'hui » depuis l'alpha 0.73.13 : le jour local à minuit en temps universel. Jusqu'à l'alpha 0.73.12, l'effectif pluriannuel comparait les mois à l'instant présent, et autour de minuit un nouveau mois pouvait paraître un peu plus tôt ou plus tard sur l'une des deux pages ; les deux changent maintenant de mois au même instant (`t40` : 204 instants dans quatre fuseaux, aucun écart). Le test `t7_effectifs.js` vérifie que la tuile d'un mois et le tableau à cette date donnent le même total.
- La liste générale utilise toujours la date du jour, même si le tableau des effectifs était affiché à une date passée.
- Les classes CSS `rg-INT`, `rg-DP`, `rg-E`, `rg-MAP` (widget.html) sont attribuées d'après la **catégorie** du régime (`STYLE_CAT_REGIME`), plus d'après son libellé court. Les catégories `interne-externe` et `autre` n'ont pas de couleur (classe `rg-X`, gris dans le PDF).

---

## Module 07 : 07_section_07_statistiques.js

### Rôle

Page « Statistiques » (`S.page === 'stats'`) en trois onglets : vue d'ensemble (chiffres clés, listes, graphiques), effectif pluriannuel (fin de mois, années passées saisies à la main), effectifs d'octobre (par classe et par année).
Fournit les graphiques propres aux statistiques (`barresGroupees`, courbes) et les graphiques des PDF ; les briques communes (`compter`, `barres`, `anneau`, échelle des axes) sont au module 02 bis depuis P112.
Lit et écrit deux réglages de `Parametres_generaux`.

### Constantes et état

| Nom | Contenu |
|---|---|
| `PALETTE_ANNEES` | Palette nommée des années passées dans les graphiques pluriannuels (P110 : elle était écrite deux fois, à une couleur près) ; l'onglet d'octobre en prend les sept premières couleurs, comme avant. `MOIS_SCOLAIRES` est au module 02. |
| `I_OCT` | Rang d'octobre dans `MOIS_SCOLAIRES` (2). |
| `RE_ANNEE` | Forme « 2023-2024 ». `anneeValide` exige en plus que la seconde année suive la première. |
| `effectifSur`, `nettoyerHistorique`, `nettoyerOctobre` (avec `estDicoJSON`, module 02, qui remplace `objetEffectifs` depuis l'alpha 0.73.9) | Remise en forme de ce qui est relu de `Parametres_generaux` (voir Points délicats). |
| `metaOct`, `anneesDe`, `aDesValeurs` | Petites aides de la vue d'octobre. |
| `paysagePDF`, `choixOrientation`, `brancherOrientation` | Orientation des PDF, partagée avec le module 12 (pensions). |
| `ongletsStats`, `brancherOngletsStats` | Barre d'onglets de la page. |

Champs de `S` :

| Champ | Rôle |
|---|---|
| `S.ongletStats` | `'ensemble'`, `'pluri'` ou `'octobre'` (mémorisé dans le navigateur). |
| `S.statClasse` | Classe choisie dans la vue d'ensemble, vide = tout l'établissement (mémorisé). |
| `S.statListe` | Clé de la tuile dont la liste est ouverte, sinon `null`. |
| `S.statTriCas` | `'classe'` ou autre (par date de saisie) pour la liste des cas particuliers. Non déclaré dans l'objet `S` de départ ; posé aussi par le module 05. |
| `_graphesNotes` (module 02 bis, variable du module et non plus de `S` depuis P99) | Tableau collecteur : pendant `collecterGraphes(dessin)`, appelé par `vueStats`, chaque appel à `barres` ou `anneau` y ajoute ses données pour le PDF ; `null` le reste du temps. |
| `S.historique`, `S.historiqueLigne` | Historique mensuel relu et sa ligne dans `Parametres_generaux`. |
| `S.brouillonHisto`, `S.histoModifie` | Copie de travail de l'onglet pluriannuel et témoin de modification. |
| `S.vuePluri` | `'annees'` (courbes superposées) ou `'lineaire'` (mémorisé). |
| `S.octClasses`, `S.octLigne` | Effectifs d'octobre relus et leur ligne. |
| `S.brouillonOct`, `S.octModifie`, `S.octConfirme` | Copie de travail, témoin de modification, retrait en attente de confirmation (`'a:<année>'` ou `'c:<classe>'`). |
| `S.octVue`, `S.octClasse` | `'classes'` ou `'classe'`, et la classe choisie. |
| `S.pdfOrient` | `'paysage'` (par défaut) ou `'portrait'`. Non mémorisé. |

### Fonctions principales

**Comptage et graphiques à l'écran**

- `compter`, `barres`, `anneau`, `pasAxe`, `echelleAxe` et `collecterGraphes` : au module 02 bis (P112, P99, P110). `compter(liste, fn)` rend des paires `[valeur, nombre]` triées par nombre décroissant (valeur vide → « Non renseigné ») ; `barres(titre, donnees, { total, max, couleur, action, note })` dessine des barres horizontales (au-delà de `max` lignes, « Autres (n) » ; avec `action`, chaque barre est un bouton `data-action`) ; `anneau(titre, donnees, { couleurs, action })` un anneau en dégradé conique. Les deux derniers notent leurs données pour le PDF pendant `collecterGraphes`.
- `listeStat(x)` : tableau des élèves d'une tuile (`x.l`, `x.detail`), ou des changements par date de saisie si `x.evenements` existe ; boutons CSV, PDF, Fermer.
- `courbesEffectifs(series)`, `courbeLineaire(points)` : courbes SVG de l'onglet pluriannuel (années superposées, ou mois à la suite) ; échelle des axes par `echelleAxe` (module 02 bis, P110).
- `barresGroupees(groupes, series, { hauteur, valeurs })` : barres verticales groupées en SVG (années ou classes), libellés coupés en trois lignes au plus.

**Graphiques dans les PDF**

- `dessinerBarresPDF(doc, x0, y0, W, H, groupes, seriesTout)` et `dessinerCourbePDF(doc, x0, y0, W, H, series, etiquettes)` : dessinent dans un document jsPDF. Utilisées ici et par le moteur de documents (module 14 bis, aperçu des modèles).
- `pdfStatistiques(chiffres, graphes, sousTitre)` : lit les options du modèle `statistiques` (`optionsDoc`), compose les sections (`sectionsStatistiques`, module 14 bis) et appelle `exporterPDF` (module 14).

**Lecture des réglages**

- `chargerHistorique()` : lit la clé `effectifs_historiques` par `paramLire` (module 17), remplit `S.historique` et `S.historiqueLigne`. Ne lève jamais d'erreur. C'est le chargeur de `Parametres_generaux` dans le registre des tables : depuis l'alpha 0.73.12, il passe aussi les lignes lues à `lireAccueilProfils` (P134) et `lireAideQuestions` (P132), pour qu'un « ↶ Annuler » ou une restauration les relise.
- `chargerOctobreClasses()` : même chose pour `effectifs_octobre_classes` → `S.octClasses`, `S.octLigne`.
- Les deux sont inscrites dans `PAGE_CHARGE.stats` (module 20) et relancées après une annulation ou une restauration qui touche `Parametres_generaux`.

**Vues**

- `vueStats()` : aiguillage vers `vuePluriannuel()` ou `vueOctobre()`, sinon vue d'ensemble. Construit `LISTES` (dix tuiles : élèves, internes, demi-pensionnaires, externes, majeurs, PAP/PAI/PPS, nouveaux inscrits, démissions, cas particuliers, non venus), puis une vingtaine de graphiques, dont `statsFormHTML` (ci-dessous : origine sociale et professions, si le formulaire les contient). Depuis l'alpha 0.73.3, la tuile PAP/PAI/PPS (`bep`, liste et exports) et le graphique « Besoins éducatifs particuliers » n'existent que si `besoinsLus()` ; `statsFormHTML` demande `voitFamille()`, tout l'établissement et au moins `SEUIL_STATS_FORM` élèves. Un clic sur une barre « Effectif par classe » ou sur un régime ouvre l'annuaire filtré (`aller('eleves')`). Exports : `pdfStatistiques`, et pour une liste `telechargerCSV` ou `exporterPDF` (modèle `stats-liste`).
- `effectifsMensuelsEnCours()` : douze valeurs de l'année en cours, `null` pour les mois à venir. Depuis P100 : `effectifsDesMois(aujourdhuiUTC())` (module 06) ; depuis l'alpha 0.73.13, « aujourd'hui » est pris comme dans le tableau des effectifs (jusque-là, les mois étaient comparés à l'instant présent) ; le banc (`t33`, référence adaptée) le compare au calcul d'origine.
- `vueStats` construit ses thèmes dans `collecterGraphes(() => [...])` (module 02 bis, P99) : les graphiques dessinés sont ceux du PDF (`graphesPDF`), dans le même ordre, ceux de `statsFormHTML` compris.
- `dessinerListe()` (dans `vueStats`, P91) : ouvrir une liste, la fermer ou changer son ordre ne refait que le bloc `#stat-liste` (entre les tuiles et les graphiques), à partir des listes déjà calculées, puis appelle `appliquerProfil`. Si `S.eleves`, `S.corrections`, `S.journal`, `S.cand`, `S.carnet`, `S.santeMaj` ou `S.classes` ont été remplacés depuis l'affichage, la page entière est refaite. L'adresse de chaque élève est analysée une fois pour région, département et commune ; « Démissions par mois » trie sur une clé calculée avant le tri.
- `vuePluriannuel()` : tableau année × mois. Depuis l'alpha 0.73.8 (P71), seules les années qui ont des valeurs sont affichées, plus celles ajoutées pendant la saisie (`S.pluriAjoutees`) ; « Ajouter une année » ajoute l'année écrite dans `#pluri-nouvelle-annee` (ou l'année proposée) ; ✕ retire une année, avec confirmation si elle a des valeurs (`S.pluriConfirme`) ; une année vide n'est pas enregistrée. La saisie met à jour courbe, moyenne et maximum sans redessiner la page. « Enregistrer les effectifs » : `paramEcrire('effectifs_historiques', …)` puis `chargerHistorique()`. PDF : modèle `pluriannuel`.
- `fusionnerClassesOctobre(O, de, vers)` (alpha 0.73.8, P69) : dans le détail d'octobre `{ année: { classe: effectif } }`, fait passer les effectifs de la classe `de` sous le nom `vers`. Rend les années où les deux ont chacune un effectif ; dans ce cas rien n'est changé. Sert au bouton « Fusionner avec une classe actuelle » de `vueOctobre` (`#oct-fusionner`, second clic de confirmation, `S.octFusion`) et à `renommerOctobre` (module 17 bis).
- `tranchesAge(ages)` (alpha 0.73.8, P71) : bornes des tranches d'âge de la vue d'ensemble, calculées sur tous les inscrits. Départ : 14 ans et moins, 21 ans et plus ; une borne ne recule que si plus du quart des élèves s'y trouve, sur plusieurs âges. Rend `{ bas, haut, tranche(a), rang(t) }`.
- `vueOctobre()` : année en cours calculée (`photoAu` au 31 octobre ou à la date du jour si elle est antérieure, comptée par libellé court de classe), années passées saisies. Ajout et retrait d'années et d'anciennes classes (retrait confirmé s'il efface des valeurs). « Enregistrer » écrit `effectifs_octobre_classes` seulement (P81 : `effectifs_historiques`, que cet onglet ne fait que lire, n'est plus réécrit ; un seul « ↶ Annuler » défait l'enregistrement). PDF : modèles `octobre` et `octobre-classes`.

**Origine sociale et professions** (d’après les réponses du formulaire)

- `groupePCS(v)`, `statsFormHTML(L, n)` (P117 : venus du module 28) : origine sociale d’après la profession du responsable 1 (codes à deux chiffres ou mots), et graphiques de la vue d’ensemble. Depuis l’alpha 0.73.3 (constat 79) : seulement avec `voitFamille()`, jamais pour une classe choisie (`S.statClasse`), à partir de `SEUIL_STATS_FORM` élèves ; une profession citée moins de `SEUIL_MODALITE` fois rejoint « Autres professions ».

### Tables Grist

| Table | Accès | Colonnes |
|---|---|---|
| `Parametres_generaux` | lue (`paramLire`) et écrite (`paramEcrire`, qui crée la table au besoin : module 17) | `Cle`, `Valeur` (JSON), `Modifie_le`, `Modifie_par`. Clés utilisées ici : `effectifs_historiques`, `effectifs_octobre_classes`. |

Règle Grist proposée par le module 17 pour cette table : lecture pour tous ; les clés `effectifs_historiques` et `effectifs_octobre_classes` s'écrivent avec « Statistiques » en « Modification » (les autres clés relèvent de l'Administration, `messagerie` du Journal).

### Formats JSON

`effectifs_historiques` :

```json
{ "2023-2024": [212, 214, 213, null, null, null, null, null, null, null, null, null] }
```

Douze valeurs par année, d'août (rang 0) à juillet (rang 11), nombre ou `null`. L'année en cours n'est jamais enregistrée.

`effectifs_octobre_classes` :

```json
{
  "2023-2024": { "2nde GT": 28, "BTS ACSE 1": 14 },
  "_annees": ["2019-2020"],
  "_classes": ["BTS ACSE 1"],
  "_masquees": ["2018-2019"],
  "_classesRetirees": ["CAPa 1"]
}
```

Par année : effectif par libellé court de classe. `_annees` et `_classes` : ajouts à la main. `_masquees` et `_classesRetirees` : retraits, pour qu'une année ou une classe retirée ne revienne pas par l'historique mensuel.

### Points délicats

- `barres` et `anneau` écrivent dans `_graphesNotes` (module 02 bis) seulement pendant `collecterGraphes(dessin)` : `vueStats` y dessine ses graphiques, et la liste est refermée dans un `finally` même si le dessin échoue (P99, alpha 0.73.10). Avant, `S._graphes` était créée puis remise à `null` à la main : une erreur entre les deux laissait les graphiques d'autres pages s'y accumuler.
- Lecture défensive (alpha 0.73) : `nettoyerHistorique` et `nettoyerOctobre` ne gardent que les années de forme « AAAA-AAAA », des nombres finis et des listes de textes ; la clé `__proto__` est écartée. `RE_ANNEE` (lecture) est moins strict que `anneeValide` (saisie).
- Les effectifs d'octobre sont rangés par libellé court de classe : renommer le libellé court d'une classe (Administration › Classes) fait apparaître l'ancien libellé parmi les « classes qui n'existent plus ». Aucune reprise n'existe dans ce module ni ailleurs.
- Le total d'octobre des années passées vient de l'historique mensuel (onglet pluriannuel), le détail par classe de `effectifs_octobre_classes` : deux saisies distinctes. Quand elles diffèrent, le pied du tableau affiche « effectif total : n ».
- Pour l'année en cours, le total d'octobre reste vide tant que le 1er octobre n'est pas atteint, alors que le détail par classe est calculé à la date du jour.
- `vueOctobre` redessine toute la page à chaque cellule modifiée (événement `change`) ; `vuePluriannuel` met à jour sur place (événement `input`).
- `vueOctobre` masque les boutons d'ajout et de retrait sans « Statistiques = Modification » (`peutOct`) ; `vuePluriannuel` ne masque que le ✕ de retrait d'une année (`peutPluri`) et compte pour le reste sur `verrouillerLecture` (module 20), qui reconnaît les boutons d'écriture à leur libellé (« Enregistrer », « Ajouter »…) ou à leur attribut (`BOUTONS_ECRITURE`, dont `data-ecriture`). Renommer un bouton sans attribut peut donc le sortir du verrouillage.
- `paramEcrire` reçoit la ligne connue (`S.historiqueLigne`, `S.octLigne`) pour mettre à jour plutôt qu'ajouter ; après enregistrement il faut relire (`chargerHistorique`, `chargerOctobreClasses`) pour connaître la ligne créée.
- Reprise d'anciennes versions : depuis l'alpha 0.73, `paramLire` ne relit plus rien dans `Pension_parametres` (la liste vide `ANCIENNES_CLES_PARAM` est supprimée en alpha 0.73.10, P97) ; des effectifs encore rangés dans cette table ne sont repris que par « Compléter l'installation », et seulement vers une table `Parametres_generaux` que cette installation crée.
- Le tri de « Démissions par mois » recherche un élève par comparaison (`dem.find` dans le comparateur) : correct, mais coûteux si la liste grandit.

---

## Module 08 : 08_section_08_tableaux_de_travail_stockage.js

### Rôle

Pages « Tableaux de travail » : liste rangée en dossiers (`tableaux`), composition d'un tableau (`editeur`), saisie dans un tableau (`tableau`).
Un tableau réunit des informations d'élève en lecture seule (`SOURCES`, module 03, complétées par le module 28) et des colonnes de travail saisies par les agents.
Le module crée et tient à jour deux tables Grist, `Tableaux_travail` et `Tableaux_valeurs`.

### Constantes et état

| Nom | Contenu |
|---|---|
| `cleValeurTableau(tid, dossier, col)` | Clé « tableau\|dossier\|colonne » d'une valeur (s'appelait `cle` jusqu'à l'alpha 0.73.9 : beaucoup de fonctions d'autres modules ont une variable locale de ce nom, P102). |
| `RE_ID_COLONNE`, `RE_ID_SOURCE` | Formes acceptées d'un identifiant de colonne de travail et d'information élève relus de `Config`. |
| `estDicoJSON`, `texteRelu`, `textesRelus` (module 02) | Aides de validation de `Config` ; remplacent `objetConf`, `texteConf` et `chainesConf` depuis l'alpha 0.73.9. |
| `COULEURS_PROFIL`, `couleurProfil` | Couleur de la pastille du créateur, par nom de profil ; teinte calculée pour un profil inconnu. |
| `COULEURS_TABLEAU` | Dix couleurs proposées pour une carte ou un dossier. |
| `T_TAB`, `T_VAL` | Noms des deux tables (définis au module 01). |
| `TYPES` | Types de colonne de travail (module 03) : `texte`, `case`, `nombre`, `choix`, `date`. |

Champs de `S` :

| Champ | Rôle |
|---|---|
| `S.tablesPretes` | Les deux tables existent et sont visibles du profil. |
| `S.tableaux` | Liste des tableaux : `{ id, nom, modifie, sources, colonnes, classes, regimes, cible, eleves, dossier, proprietaire, partage, couleur }`, triée du plus récemment modifié au plus ancien. |
| `S.valeurs` | `Map` : clé `cleValeurTableau(...)` → `{ rowId, valeur }`. |
| `S.dossiersTab` | `{ rowId, liste, couleurs }` : ligne réservée des dossiers. |
| `S.file` | `Map` : clé de cellule → promesse du dernier enregistrement en cours. |
| `S.tableauId` | Tableau ouvert. |
| `S.brouillon` | Tableau en cours de composition (`id: null` pour une création). Utilisé aussi par la visite guidée (module 27). |
| `S.confirmer` | Premier clic fait sur « Supprimer ce tableau » ; remis à faux par `aller()`. |
| `S.tabDossier`, `S.tabQ`, `S.tabTri`, `S.confDossier` | Dossier ouvert, recherche, ordre (`recent` ou `nom`), suppression de dossier en attente. |
| `S.qTab`, `S.tabFeuille`, `S.tabFeuilleDe`, `S.tabParPage`, `S.tabElevesOuvert`, `S.tabEditable` | Filtre des lignes, classe affichée, tableau auquel elle se rapporte, case « une classe par page » (mémorisée), panneau « Élèves » ouvert, droit de saisie. |
| `S.moi`, `S.profil`, `S.proprio`, `S.profilsActifs`, `S.droitsProfils` | Lus pour le partage (module 17). |

### Fonctions principales

**Lecture et création**

- `chargerTableaux()` : `listerTables()` puis `fetchTable` des deux tables. Remplit `S.tablesPretes`, `S.dossiersTab`, `S.tableaux`, `S.valeurs`. Une `Config` illisible donne un tableau vide. En cas d'échec, message par `erreurSi('Tableaux', …)`. Inscrite dans `PAGE_CHARGE` pour `tableaux`, `editeur`, `tableau` et `publipostage`.
- `normaliserConfigTableau(conf)`, `normaliserDossiersTab(conf)` : ramènent ce qui est relu à la forme écrite par le widget (types connus, identifiants sans caractère spécial, couleur `#hex` par `couleurSure`).
- `creerTablesSiBesoin()` : crée les deux tables si elles manquent et si la structure est modifiable (`structureModifiable`, module 17). Appelée avant chaque écriture et par l'installation (module 17).
- `configTableau(t)` : renvoie le JSON de `Config` pour un tableau. P137 : `totaux`, `sousTotaux` et `calculees` n'y sont écrits que s'ils servent (un tableau sans total garde exactement la `Config` d'avant). `normaliserConfigTableau` les relit par `normaliserTotauxTableau` (sortes de `TOTAUX_TAB` seulement, clés `s:`, `c:` ou `k:` suivies d'un identifiant sans caractère spécial (`RE_CLE_TOTAL`), opérations `somme` ou `difference`, `CALCULEES_MAX` = 10).

**Écriture**

- `enregistrerValeur(tid, dossier, col, valeur)` : ajoute ou met à jour une ligne de `Tableaux_valeurs` ; les enregistrements d'une même cellule passent l'un après l'autre (`S.file`). Renvoie la promesse.
- `enregistrerTableau()` : valide le brouillon (nom, au moins une information ou une colonne, au moins un élève si « élèves choisis », au moins un profil si partage restreint), écrit `Tableaux_travail`, supprime les valeurs des colonnes retirées, recharge, ouvre le tableau.
- `majElevesTableau(t, liste)` : enregistre aussitôt la liste d'élèves d'un tableau « élèves choisis » ; rétablit l'ancienne liste en mémoire si l'écriture échoue.
- `ecrireDossiers(liste, couleurs)` : écrit la ligne réservée des dossiers (créée au besoin).
- `deplacerDossier(ancien, nouveau)` : renomme un dossier (`nouveau` = nouveau chemin) ou le supprime (`nouveau` = chemin du parent : le contenu remonte d'un niveau). Réécrit la `Config` des tableaux concernés (`BulkUpdateRecord`) puis la liste des dossiers.
- `rangerTableau(id, dossier)` : change le dossier d'un tableau (glisser-déposer).

**Partage et dossiers**

- `restreint(t)`, `estCreateurTab(t)`, `adminTab()`, `peutVoirTab(t)`, `peutModifierTab(t)`, `peutPartagerTab(t)` : règles d'affichage. Le créateur (adresse comparée à `S.moi`) et l'administration (propriétaire du document, « Administration = Modification », ou profils non activés) gardent toujours l'accès. `peutVoirTab` est aussi utilisée par l'accueil (module 05) et le publipostage (module 23).
- `listeProfils()` : profils par défaut et profils de `Droits_profils`.
- `pastilleProfil(t)` : pastille « créé par ».
- `parentDe`, `nomDe`, `tousDossiers()`, `tableauxSous(d)`, `couleurDossier(d)` : chemins de dossier écrits « A/B/C ».

**Vues**

- `vueTableaux()` : recharge les deux tables, puis appelle `dessinerTableaux()` (P80), qui dessine sans rien lire fil d'Ariane, recherche (`rechercheVive`, module 02), tri, cartes de dossier et de tableau, création, renommage, couleur et suppression de dossier, glisser-déposer. La recherche, le tri, l'ouverture d'un dossier et une demande de confirmation passent par `redessinerTableaux()` (aucune lecture, puis `appliquerProfil`) ; chaque enregistrement repasse par `vueTableaux`. `tousDossiers()` est calculé une fois par affichage.
- `sourceProposee(s)`, `sourceVue(id)` (alpha 0.73.3) : une source sans `prot`, ou dont le profil lit la famille (`voitProtege`, module 28). `vueEditeur` ne propose que celles-là ; `vueTableau`, `remplirCorps`, `exporterCSV`, `pdfTableau` et `excelTableau` n'affichent et n'exportent que `sourceVue`.
- `vueEditeur()` : formulaire du brouillon (nom, dossier, couleur, partage, élèves, informations élève, colonnes de travail). Le choix d'élèves un par un utilise `choixElevesHTML` et `brancherChoixEleves` (module 02, préfixe `ed`). Passer de « Par classe et régime » à « Élèves choisis un par un » reprend les élèves des classes cochées. « Supprimer ce tableau », en deux clics, retire la ligne et toutes ses valeurs.
- `vueTableau()` : tableau ouvert. Onglets par classe (`feuillesTableau`), filtre des lignes, panneau « Élèves » (préfixe `tv`), exports. La saisie est enregistrée à l'événement `change` ; Entrée passe à la ligne suivante dans la même colonne.
- `lignesTableau(t)` : élèves inscrits du tableau (classes et régimes cochés, ou élèves choisis), triés.
- `celluleTravail(t, c, e)`, `remplirCorps(t)` : HTML d'une cellule et du corps du tableau.
- `resumeElevesTab(t)` : « n élèves choisis dans k classes ».

**Totaux et colonnes calculées** (P137, alpha 0.73.12)

- Éditeur : partie « Totaux et colonnes calculées (facultatif) » (`totauxEditeurHTML(B)`, `rafraichirTotauxEditeur`, `brancherTotauxEditeur`) : une liste par colonne affichée (`data-total`), cases « sous-total par classe » (`#ed-soustotaux`), colonnes calculées (`.col-calcul` : nom, deux colonnes « Nombre », `+` ou `−`, total). Tout se choisit dans des listes. Une information protégée (`prot`) n'est pas proposée. `enregistrerTableau` ignore une colonne calculée sans nom, refuse une colonne calculée dont une colonne a été retirée ou n'est plus un nombre, et ne garde que les totaux permis.
- `TOTAUX_TAB` (`somme`, `moyenne`, `remplies`, `oui` : libellé de l'éditeur, mot de la ligne de total) ; `totauxPermis(d)` (rien pour une information protégée ; somme, moyenne et cases remplies pour un nombre ; cases remplies et « oui » pour le reste) ; `SOURCES_NOMBRE` (`age`).
- `nombreTableau(v)` (virgule acceptée ; `null` vide, `NaN` non numérique), `nombreFr(n, dec)` (écriture française sans reste de virgule flottante), `valeurCalculee(t, e, k)` (case vide comptée 0 ; vide si les deux sont vides ou si l'une n'est pas un nombre), `calculeesTableau(t)` (colonnes calculées dont les deux colonnes existent et sont des nombres), `colonnesTotaux(t)`, `totauxTableau(t)` (sorte de chaque colonne, ou `null` sans total), `texteTotal` (« non communiqué » si une valeur l'est), `totalDe`, `sousTotalDe`, `ligneTotalTableau(t, L, libelle, sortes)`.
- Écran : `remplirCorps` garde les lignes affichées (`S.tabAffiches`) ; `totauxEcranTableau(t, lignes)` donne le total des lignes affichées (« Total des N lignes affichées (classe) · filtre « … » », `<tfoot id="tab-pied">`) et, sur l'onglet « Toutes » avec plusieurs classes, un sous-total après chaque classe (`tr.ligne-total[data-sous-total]`). `majTotauxTableau(t)` met à jour colonnes calculées, sous-totaux et total après une saisie, sans refaire le tableau. Avec des sous-totaux possibles, le tableau a la classe `sans-tri` : ni tri mémorisé ni clic sur un en-tête. Entrée saute les lignes de sous-total.
- Exports : `preparerExportTableau` rend `sortes`, `sous` et `corps(F)` (lignes des élèves, sous-total après chaque classe si demandé et s'il y en a plusieurs, puis total des lignes exportées) ; CSV par `telechargerCSV` (cellules par `celluleCSV`) ; Excel : total en dernière ligne, hors du filtre automatique, et pas de filtre sur une feuille à sous-totaux ; PDF : `sectionsTravail(…, totaux)` (module 14 bis). Les cellules de total sont des textes, jamais des formules. `contenuExportTableau` ajoute « Les totaux portent sur toutes les lignes exportées. » quand il y a des totaux.
- « Dupliquer » (`#tab-dupliquer`, dans `vueTableau`) reprend totaux, sous-totaux et colonnes calculées avec les nouveaux identifiants de colonne, sans total d'une information que le profil ne lit pas.

**Exports**

- `pdfTableau(t, parPage)` : sections par classe (`sectionsTravail`, module 14 bis), options du modèle `tableau-travail` (une classe par page, lignes et colonnes vides), `exporterPDF`. Ne sort que la classe affichée si un onglet de classe est choisi.
- `excelTableau(t)` : charge SheetJS depuis `lib/` (`chargerLib`, module 14 ; version 0.18.5, écriture seule : ne jamais y ajouter de lecture de classeur), un onglet « Toutes les classes » puis un par classe, filtre automatique.
- `exporterCSV(t)` : CSV point-virgule avec BOM, toutes les classes. Depuis l'alpha 0.73.5, passe par `telechargerCSV` (module 02) : cellules neutralisées par `celluleCSV`. Depuis l'alpha 0.73.13 (P98), nom du fichier par `nomDeFichier`, comme l'export Excel.
- `valeurTravail(t, e, c)` : valeur pour l'impression ; une case cochée devient « X ».

**Réponses du formulaire proposées comme colonnes**

- `majSourcesForm()` (P117 : venue du module 28, appelée par `appliquerFormulaire`) : retire de `SOURCES` les champs soumis à une information non reliée (`SOURCES_SI` : ALESA, bourse papier) et les remet à leur place quand elle l’est de nouveau (alpha 0.73.8) ; ajoute à `SOURCES` et `SOURCE` (colonnes disponibles pour les tableaux de travail, module 03) une colonne `f_<clé>` par information présente et `partageable`, et `libre_<id>` par information ajoutée `partageable` ; celles des besoins particuliers et de la situation familiale portent leur famille (`prot`).
- `COUVERT_TAB`, `GROUPE_TAB` (P117 : venues du module 28) : informations du formulaire déjà couvertes par une entrée de `SOURCES` (non proposées une seconde fois) et groupe de chaque information dans l’éditeur. La liste est écrite à la main : P117 proposait de la tirer des catalogues, mais les clés ne se correspondent pas une à une (décision à prendre, voir `docs/PROPOSITIONS.md`).

### Tables Grist

| Table | Créée par | Colonnes |
|---|---|---|
| `Tableaux_travail` | `creerTablesSiBesoin` | `Nom` (Text), `Config` (Text, JSON), `Modifie_le` (Text, date ISO). Une ligne par tableau, plus une ligne réservée « (dossiers des tableaux) ». |
| `Tableaux_valeurs` | `creerTablesSiBesoin` | `Tableau` (Ref:Tableaux_travail), `Dossier` (Text, numéro de dossier de l'élève), `Colonne` (Text, identifiant de la colonne de travail), `Valeur` (Text). Une ligne par cellule remplie. |

Lues en entier par `chargerTableaux`. Écrites par les fonctions de la rubrique « Écriture ». Règle Grist proposée par le module 17 : lecture si « Tableaux » vaut « Lecture » ou « Modification », écriture si « Modification ».

Toutes les écritures passent par `appliquerActions` (module 02) : chaque action est annulable (« ↶ Annuler ») et chaque suppression est copiée dans la table `Corbeille` si elle existe (`executerSuivi`, module 20).

### Formats JSON

`Config` d'un tableau :

```json
{
  "sources": ["nom", "prenom", "classe"],
  "colonnes": [{ "id": "cmb1x2y3abcd", "nom": "Rendu", "type": "choix", "choix": "Rendu, Manquant, Relancé" }],
  "classes": ["Seconde GT"], "regimes": [],
  "cible": "classes", "eleves": [],
  "dossier": "Vie scolaire/Sorties",
  "proprietaire": { "email": "prenom.nom@exemple.fr", "profil": "CPE" },
  "partage": { "mode": "profils", "lecture": ["CPE", "Vie scolaire"], "modification": ["CPE"] },
  "couleur": "#00877A",
  "totaux": { "s:age": "moyenne", "c:cmb1x2y3abcd": "remplies", "k:kmb1x2y3wxyz": "somme" },
  "sousTotaux": true,
  "calculees": [{ "id": "kmb1x2y3wxyz", "nom": "Reste à payer", "op": "difference", "a": "cmb1x2y3efgh", "b": "cmb1x2y3ijkl" }]
}
```

- `sources` : identifiants de `SOURCES` (module 03), ou `f_<clé>` et `libre_<id>` pour les informations du formulaire (module 28).
- `colonnes[].id` : produit par `nouvelId()` (« c » + horodatage + quatre caractères).
- `cible` : `classes` (classes et régimes cochés, rien de coché = tous) ou `eleves` (numéros de dossier dans `eleves`).
- `proprietaire` : `null` pour un tableau créé avant l'alpha 0.62.
- `partage.mode` : `tous` ou `profils` ; `lecture` contient toujours les profils de `modification`.
- `totaux`, `sousTotaux`, `calculees` (P137, alpha 0.73.12) : absents tant qu'ils ne servent pas. Clé de `totaux` : `s:<information>`, `c:<colonne de travail>` ou `k:<colonne calculée>` ; valeur : `somme`, `moyenne`, `remplies` ou `oui`. `calculees[].op` : `somme` ou `difference` ; `a` et `b` : identifiants de deux colonnes de type « Nombre ». Aucune formule n'est gardée.

`Config` de la ligne réservée :

```json
{ "type": "dossiers", "liste": ["Vie scolaire", "Vie scolaire/Sorties"], "couleurs": { "Vie scolaire": "#00877A" } }
```

`Valeur` : texte. Case cochée : « Oui », décochée : vide. Date : forme du champ date du navigateur (AAAA-MM-JJ). Nombre : texte saisi (la virgule est acceptée, la saisie non numérique est refusée sans être enregistrée).

### Points délicats

- Le partage par profil ne règle que l'affichage : les valeurs de tous les tableaux restent dans `Tableaux_valeurs`, lisible par tout profil qui a le droit « Tableaux » (le texte de l'écran le dit).
- `vueTableaux` relit les deux tables à l'entrée dans la page, à tout `rendre()` (synchronisation, « ↶ Annuler ») et après chaque enregistrement ; plus pour une recherche, un tri ou un changement de dossier (P80 : un tableau créé par une autre personne n'apparaît donc qu'au retour sur la page ou après un enregistrement). `vueTableau` ne relit que si le tableau demandé est inconnu, ou sur « Actualiser ». Le filtre des lignes (`#tab-recherche`) attend la fin de la frappe (`rechercheVive` « sur place », P76).
- `enregistrerValeur` : chaque case corrigée fait encore lire toute la table `Tableaux_valeurs` par `executerSuivi` (état d'avant pour « ↶ Annuler »). `S.valeurs` peut dater d'une minute : il n'est pas pris comme état d'avant (P89, voir la section des propositions P76 à P94).
- Deux personnes qui remplissent la même cellule vide en même temps créent deux lignes : `S.file` ne protège qu'à l'intérieur d'une session, et `chargerTableaux` garde la dernière ligne lue pour une même clé.
- `Modifie_le` n'est mis à jour que par `enregistrerTableau` et `majElevesTableau`, pas par la saisie des valeurs : le tri « Récents » suit les changements de structure. Le rangement d'un tableau (`rangerTableau`) et le renommage d'un dossier (`deplacerDossier`) réécrivent `Config` sans toucher `Modifie_le` : `enregistrerTableau` reprend donc le dossier de la `Config` relue quand il n'a pas été changé dans l'éditeur (`B.dossierOuvert`).
- Seuls les élèves inscrits apparaissent (`estInscrit`). Les valeurs d'un élève retiré d'un tableau, ou sorti de l'établissement, restent dans `Tableaux_valeurs`.
- Retirer une colonne de travail supprime ses valeurs à l'enregistrement. Depuis l'alpha 0.73 (lot 3), l'éditeur l'annonce avec le nombre de valeurs (`colonnesRetirees`), `enregistrerTableau` relit le tableau et ses valeurs juste avant d'écrire, s'arrête sur un message (valeurs qui partiront, ou tableau modifié par une autre personne depuis l'ouverture : `Modifie_le` comparé à `B.modifie`) et attend un second clic (`B.confirme`) ; un nom de colonne vidé pour une colonne déjà enregistrée est refusé.
- `exporterCSV` écrit la valeur brute (« Oui ») et toutes les classes ; `pdfTableau` et `excelTableau` écrivent « X » ; seul le PDF suit l'onglet de classe affiché. Aucun export ne suit le filtre des lignes.
- `exporterCSV` nettoie le nom de fichier par `nomDeFichier` (module 02), comme l'export Excel, depuis l'alpha 0.73.13 (P98, décision du 8 décembre 2026) : « Essai: tableau » donne « Essai_tableau.csv » (jusqu'à l'alpha 0.73.12, sa propre règle ne remplaçait que `\ / : * ? " < > |` et donnait « Essai_ tableau.csv »). Puis il appelle `telechargerCSV` (module 02). L'export Excel (`excelTableau`, `aoa_to_sheet`) écrit chaque texte en chaîne (type `s`), jamais en formule, même s'il commence par `=` (vérifié par le banc t24).
- `creerTablesSiBesoin` ne fait rien si la structure n'est pas modifiable par le compte : l'écriture suivante échoue alors et `erreur()` (module 02) ajoute la consigne « Compléter l'installation ».
- Reprises : tableaux d'avant l'alpha 0.62 sans `proprietaire` (partage réglable par tout profil qui modifie les tableaux), d'avant l'alpha 0.70 sans `cible` (lus comme `classes`).
- `S.brouillon` est partagé avec la visite guidée (module 27), qui crée un brouillon de démonstration puis le nettoie.
- Le test « objet simple » (`objetConf`, `objetEffectifs`, `objetPension`, `objetRef` et les fonctions locales `objet` des modules 24 et 28 : cinq copies d'une même aide) est écrit une seule fois depuis l'alpha 0.73.9 : `estDicoJSON` (module 02).
- `cleValeurTableau` (anciennement `cle`, renommée en alpha 0.73.9) est appelée huit fois, dans les modules 08 et 23 ; `enLignes` est au module 02.

---

## Module 09 : 09_section_09_synchronisation_fregata.js

### Rôle

Ce module importe l’export « Apprenants » de FREGATA, le rapproche des dossiers, en tire les anomalies et dessine la page `fregata` ; il intègre les élèves présents dans FREGATA sans dossier (table `Eleves_hors_demarche`) et les retire. Depuis P114 (alpha 0.73.10), le **moteur des corrections** de tout le widget et les quatre tables de suivi sont au module 05 ter, et le **formulaire « Modifier les données »** de la fiche au module 06.

### Constantes

| Nom | Contenu |
|---|---|
| `T_FREG` | Nom de la table `Fregata_import`. Les tables de suivi (`T_DEC`, `T_COR`, `T_JOU`) sont au module 05 ter, `T_HORS` au module 01. |
| `EXCLUS_FREG` | Expression `/IBAN|BIC|Banque|Bureau/i` : toute colonne de l’export dont l’en-tête la contient n’est pas importée. |
| `STATUTS` | Les cinq onglets de la page : `a_traiter`, `fregata`, `ignoree`, `corrige`, `tout`, avec leurs libellés. |
| `DECISIONS` | Les trois décisions reconnues à la relecture : `fregata`, `ignoree`, `corrige`. Toute autre valeur de la colonne `Decision` vaut « à traiter ». |

Colonnes internes écrites par ce module (déclarées dans le module 01, objet `P`) : `_statut` (vide, « Démissionnaire », « Non venu »), `_date_sortie`, `_motif_sortie`, `_date_arrivee`, `_boursier`, `_paiement`.

### Champs de `S` créés ou lus

- Créés ou remplis ici : `S.fregata` (lignes de `Fregata_import`), `S.decisions` (Map clé d’anomalie → ligne), `S.corrections`, `S.correctionsIllisibles`, `S.journal`, `S.hors`, `S.suiviOk` (tables de suivi vérifiées pour la session), `S.brut` (dossiers après correspondance du formulaire, plus les élèves sans dossier), `S.eleves` (dossiers corrigés), `S.anomalies` (dernière liste affichée).
- État d’écran : `S.fStatut`, `S.fClasseF`, `S.fChamp` (filtres), `S.saisie` (clé de l’anomalie en cours de saisie), `S.integrer` (clé de l’apprenant en cours d’intégration), `S.edition` (fiche en mode modification).
- Lus : `S.source` (enregistrements reçus de Grist), `S.classes` (référentiel, pour les codes division), `S.profilsActifs`, `S.page`, `S.selection`.

Chaque élève de `S.eleves` qui a au moins une correction porte en plus : `_corriges` (colonnes corrigées, hors colonnes internes), `_cas` (textes des cas particuliers, lus par `cas(e)` du module 01). Un élève sans dossier porte `_hors` (origine) et `_horsId` (identifiant de sa ligne).

### Fonctions

**Outils de texte et de comparaison**

- `idCol(h)` : transforme un en-tête FREGATA en identifiant de colonne Grist (sans accent, `_` à la place des autres caractères, préfixe `C_` si le nom ne commence pas par une lettre).
- `Fv(ligne, enTete)` : valeur d’une ligne FREGATA par son en-tête d’origine, en texte nettoyé.
- `chiffres9`, `capitaliser`, `dateDM`, `nomFreg` (avec `lettres`, module 02 depuis P112) : mises en forme pour comparer (lettres seules en majuscules, neuf derniers chiffres d’un téléphone, prénom en capitales ramené en casse normale, date de naissance du dossier, nom affiché d’un apprenant).
- `similarite(a, b)` : ressemblance entre 0 et 1 (distance d’édition). Sert au rapprochement de dernier recours.
- `egalTexte`, `egalCommune`, `egalInclus`, `egalTel`, `egalMail`, `egalStrict` : règles d’égalité par nature de champ (une commune tolère « arrondissement » et l’inclusion, un nom de responsable tolère « Martin épouse Durand », un téléphone se compare sur neuf chiffres).
- `divisionClasse(code)`, `divisionsSaisies()` : code division FREGATA → nom de classe, d’après `S.classes[].divisions` (Administration › Classes).

**Import du fichier**

- `decoder(tampon)` : reçoit le contenu binaire du fichier, renvoie le texte. Reconnaît UTF-16 (avec ou sans marque d’ordre), sinon UTF-8, sinon Windows-1252.
- `lireCSV(texte)` : renvoie un tableau de lignes. Le séparateur est celui qui revient le plus dans la première ligne parmi `;`, tabulation, `,`. Gère les guillemets doublés. Les lignes vides sont écartées.
- `importerFregata(fichier, forcer)` : refuse le fichier si les en-têtes requis (`ENTETES_FREGATA_REQUIS` : « Nom » et « Date naiss. ») manquent ; relève les autres en-têtes attendus et absents (`entetesFregataManquants`), que la page nomme dans un bandeau (`S.fregManquants = { fichier, liste, importeLe }`, affiché tant que l'import en place porte cette date) ; écarte les colonnes d’`EXCLUS_FREG` ; crée `Fregata_import` si elle manque. Sinon, un fichier qui a moins de la moitié des apprenants de l’import en place (au moins 20) n’est pas importé : `S.fregAttente` le signale dans la page et « Remplacer quand même » relance l’import avec `forcer` (alpha 0.73, lot 3). Les colonnes nouvelles sont ajoutées par un envoi à part, puis **toutes les lignes précédentes sont supprimées** et les nouvelles ajoutées dans un même lot, **sans copie dans la corbeille ni entrée dans « ↶ Annuler »** depuis l'alpha 0.73.13 (P82 : `{ sansCorbeille: true, sansAnnulation: true }`) ; la page le dit avant l'import (`#f-definitif` : `MSG_IMPORT_DEFINITIF` quand un import est en place, `MSG_PREMIER_IMPORT_DEFINITIF` avant le premier), la confirmation d'un fichier trop court reprend `MSG_IMPORT_DEFINITIF`, et le message de fin ajoute « · « ↶ Annuler » ne défait pas un import » ; `Importe_le` (date ISO du navigateur, la même pour toutes les lignes d'un import) et `Fichier` (nom du fichier). Puis `chargerFregata` et `vueFregata`. Les sorties et arrivées ne sont plus appliquées d’office.
- `chargerFregata()` : lit `Fregata_import` dans `S.fregata` (liste vide si la table manque ou est illisible). Appelée par le chargement par chapitre (module 20) pour les pages `fregata`, `pension` et la recherche de l'accueil (module 05).

**Sorties et arrivées**

- `mouvementsEnAttente()` : anomalies de type sortie ou arrivée sans décision enregistrée.
- `trierMouvements(liste)`, `douteMvt(a)`, `SEUIL_SORTIES(effectif)` (alpha 0.73, lot 3) : sépare les mouvements sûrs de ceux à traiter un par un (rapprochement par ressemblance du nom, date de sortie qui n’est pas jj/mm/aaaa) ; plus de sorties sûres que 15 % de l’effectif inscrit (au moins 10) : `anormal` (alerte en rouge, l'application groupée reste possible par « Appliquer quand même »).
- `appliquerMouvementsFregata(forcer)` : applique les mouvements sûrs (via `actionsModif` et `executer`, annulables) ; si leur nombre est anormal, seulement avec `forcer`. Appelée par le second clic sur « Appliquer ces n mouvement(s) » du bandeau, ou sur le bouton rouge « Appliquer quand même ces n mouvement(s) » (`data-force`) quand le nombre est anormal (`bandeauMouvements`, liste nominative : élève, classe, mouvement, valeur FREGATA, remarque).

**Rapprochement et anomalies**

- `rapprocher()` : associe chaque ligne FREGATA à un élève. Ordre : nom (ou nom de naissance) et date de naissance ; prénom et date de naissance ; nom et prénom ; enfin, parmi les élèves nés le même jour, le plus ressemblant si la ressemblance atteint 0,6. Un candidat n’est retenu que s’il est seul. Renvoie `{ paires, seulsF, seulsDM }`.
- `cleFreg(f)` : identifiant d’un apprenant sans dossier (`F:` suivi du RNIE, sinon de l’INA reçu, sinon nom, prénom et date de naissance).
- `cleAnomalie(qui, champ, valeurDossier, valeurFregata)` : clé d’une décision. **Les deux valeurs en font partie** : si l’une change, l’anomalie redevient « à traiter ».
- `calculerAnomalies()` : renvoie `{ liste, rapp }`. Pour chaque paire : nom, prénom, civilité, date et commune de naissance, classe (seulement si des codes division sont saisis), régime, langue vivante (LV1), téléphone, courriel, code postal (signalé sans correction possible), responsables légaux 1 et 2 de FREGATA (nom, prénom, téléphone, courriel, ou responsable à ajouter), sortie, arrivée après la rentrée, élève « non venu » mais présent, état autre que « Immatriculé ». Puis les inscrits absents de FREGATA et les apprenants absents des dossiers. Coût : un rapprochement complet à chaque appel.

Forme d’une anomalie : `{ cle, decision, dossier | fcle, eleveId, eleve, classe, comment, type ('champ' | 'resp' | 'statut' | 'info' | 'absent'), champId, champ, dm, fr, egal, correction: { col, valeur } | null, colDM, message, special: { label, origine, changes: [{ col, champ, valeur }] }, integrer }`.

**Décisions**

- `decider(a, decision)` : écrit ou met à jour la ligne d’`Anomalies_decisions` (`ignoree` ou `fregata`), relit le suivi, redessine.
- `annulerDecision(a)` : supprime la ligne (« Rouvrir »).
- `statutDe(a)` : décision reconnue, sinon `a_traiter`.

**Correction d'une anomalie**

- `corriger(a, colonne, valeur, origine)` : corrige une anomalie. Si la valeur saisie diffère encore de FREGATA, enregistre aussi une décision `corrige` pour que l’écart restant ne revienne pas dans « À traiter ».

**Page et actions**

- `vueFregata()` : dessine la page (zone d’import, bandeau des mouvements, quatre tuiles, onglets, filtres, cartes). Ne fait rien si la page ouverte n’est pas `fregata`.
- `carteAnomalies(liste)` : carte d’un élève, une ligne par écart, boutons selon le cas.
- `actionAnomalie(evenement)` : gestionnaire unique des clics `[data-act]`, branché sur `#vue` par le module 30. Actions : `fiche`, `modifier`, `prendre`, `saisir`, `appliquer`, `fermer`, `laisser`, `signaler`, `annuler`, `special`, `integrer`, `integrer-ok`.

**Élèves sans dossier**

- `regimeFregata(f)`, `civiliteFregata(c)` : régime et civilité FREGATA ramenés aux valeurs du widget.
- `integrerEleve(f, classe, regime, arrivee)` : relit d'abord les quatre tables de suivi (`chargerSuivi()` : le numéro se déduit d'elles, et un élève intégré, ou intégré puis retiré, entre-temps par une autre personne a déjà pris le sien), puis crée une ligne `Eleves_hors_demarche` (numéro de dossier négatif : un de moins que le plus petit connu, `prochainNumeroHors`), une correction par champ repris de FREGATA (identité, classe, régime, téléphone, courriel, langue, nom, prénom et lien du responsable 1, date d’arrivée) et les lignes de journal.
- `retirerHors(e)` : supprime la ligne et toutes les corrections du dossier, ajoute une ligne de journal « Élève sans dossier : Intégré → Retiré ». Appelée par la fiche (module 06).

### Tables Grist

| Table | Accès | Colonnes |
|---|---|---|
| `Fregata_import` | créée, lue, vidée et réécrite à chaque import | une colonne Texte par en-tête conservé de l’export (identifiant par `idCol`, libellé d’origine), `Importe_le`, `Fichier` |
| Tables synchronisées (`Demarche_<n>_champs`…) | jamais écrites | lues par `S.source` |

Aucun JSON n’est rangé dans une cellule par ce module, sauf les adresses : la valeur d’une correction d’adresse est le JSON produit par `adrJSON` (module 02).

Valeurs de `Origine` écrites dans le journal : « Modification manuelle (fiche élève) », « Anomalie FREGATA : valeur FREGATA reprise », « Anomalie FREGATA : valeur saisie », « FREGATA : responsable ajouté », « FREGATA : sortie saisie dans FREGATA », « FREGATA : entrée en formation après la rentrée », « Réintégration (présent dans FREGATA) », « Élève marqué non venu (absent de FREGATA) » (« Suppression : élève non venu (absent de FREGATA) » avant l’alpha 0.73), « Intégration depuis FREGATA (sans dossier Démarche Numérique) », « Retrait d’un élève intégré sans dossier Démarche Numérique ». D’autres modules ajoutent les leurs. Depuis la proposition P1, les origines qui citent le service des inscriptions l’écrivent « Démarche Numérique » ; les lignes plus anciennes gardent « Démarches Simplifiées » (le code ne relit que le préfixe « Annulation »). L’origine de « Marquer non venu » sur la fiche est « Élève marqué non venu » (« Suppression : élève non venu » auparavant).

### Points délicats

- **Clé de décision.** Elle contient les deux valeurs comparées. Une décision devient orpheline dès qu’une valeur change ; les lignes orphelines ne sont jamais purgées.
- **Import.** Il remplace tout l’import précédent (copié dans la corbeille jusqu’à l’alpha 0.73.12 ; depuis l’alpha 0.73.13, ni corbeille ni « ↶ Annuler », P82) ; seul un fichier beaucoup plus court demande une confirmation. Les sorties et arrivées attendent dans le bandeau de la page jusqu’à « Appliquer » (deux clics) ou « Laisser tel quel » ligne par ligne ; « Marquer démissionnaire » et « Marquer non venu » d’une ligne demandent aussi un second clic (alpha 0.73, lot 3).
- **Import, deux chemins d’écriture.** Depuis l’alpha 0.73 (lot 3), les `AddColumn` d’un export qui apporte une colonne nouvelle partent dans un envoi à part ; la suppression de l’ancien import passe par `executerSuivi` (module 20). Jusqu’à l’alpha 0.73.12, elle était copiée dans `Corbeille` (`Fregata_import` n’est pas dans `HORS_CORBEILLE`) et annulable ; depuis l’alpha 0.73.13 (P82), le lot part avec `sansCorbeille` et `sansAnnulation` : ni copie ni annulation.
- **Numéro d’un élève sans dossier.** `integrerEleve` relit les quatre tables de suivi, puis prend `prochainNumeroHors()` : un de plus que le plus grand numéro connu dans `S.hors`, dans les corrections et dans le journal (P4). Après `retirerHors` sur le dernier intégré, le numéro n'est donc pas repris tant que le journal en garde la trace ; sinon les lignes de journal de l’élève retiré (même `Dossier`) se rattacheraient au nouvel élève dans `evenementsImportants` et dans le calcul « annulable » de `vueModifs` (limite connue : profil qui ne lit pas le journal, voir P4 en annexe).
- **Coût des anomalies (P77).** `calculerAnomalies` garde son résultat (`_anomalies`) ; le calcul lui-même est `rapprocherEtComparer()`. Il est refait dès que la version des données (module 05), `S.fregata`, `S.eleves`, `S.decisions` (référence et taille), `S.classes` ou `DATE_RENTREE` ont changé ; `oublierAnomalies()` est en plus appelé par `chargerFregata`, `chargerSuivi`, `recalculer` et au changement de profil. Ceux qui reçoivent le résultat (`vueFregata`, `mouvementsEnAttente`, `vueModifs`, tuile de l'accueil) le lisent sans le modifier.
- **Import FREGATA (P82, P89).** `importerFregata` ajoute d'abord les colonnes nouvelles, puis remplace les lignes. Depuis l'alpha 0.73.13 (décision P82 du 8 décembre 2026), l'ancien import n'est plus copié dans la corbeille et l'import ne s'inscrit plus dans « ↶ Annuler » (`sansCorbeille`, `sansAnnulation`) : en cas d'erreur, on réimporte le bon fichier. L'état d'avant n'est donc plus transmis (`opts.avant`, P89, retiré avec la variable `lue`) ; la table lue au début (`existant`) ne sert plus qu'au contrôle d'un fichier trop court et aux colonnes nouvelles. Aucune confirmation par clic n'est ajoutée à chaque import : l'avertissement est affiché en permanence sous le bouton. Les anciens imports déjà dans la corbeille s'y restaurent comme avant (`Fregata_import` garde `corbeille: 'restaurable'` dans le registre des tables).
- **Consultation seule.** `verrouillerLecture` (module 20) désactive les boutons d’après leur attribut ou le premier mot de leur libellé (`BOUTON_ECRITURE`). « Appliquer ces n mouvement(s) » (`#f-mouvements`) et « Remplacer quand même… » commencent par un mot reconnu ; « Télécharger la liste pour FREGATA (CSV) » reste actif, ce qui est voulu.
- **Numéro des élèves sans dossier.** Il est calculé à partir de `S.hors` tel qu’il est en mémoire, sans vérification d’unicité au moment de l’écriture.
- **Intégration.** `integrerEleve` ne reprend que le nom, le prénom et le lien du responsable 1. Le reste (téléphone, courriel, responsable 2) revient ensuite comme anomalies à traiter.
- **Rafraîchissement.** Le module 30 ne redessine pas la page `fregata` pendant une saisie (`S.saisie`).
- **Colonnes de l’export : une seule table** (alpha 0.73.8, P70). Tous les en-têtes de l’export « Apprenants » sont dans `ENTETES_FREGATA` (alias `EF` : `EF.nom`, `EF.naissance`, `EF.division`, `EF.regime`, `EF.reglement`…) et `ENTETES_RESP_FREGATA` (lus par `enteteResp(k, champ)` : « Resp.Lég1 : nom »…). Plus aucun en-tête n’est écrit ailleurs, calcul des pensions (module 12) et création de la table vide (module 17) compris. `REGLEMENT_PRELEVE_FREGATA` (`/banque/i`) dit quelle valeur de « Règlement » désigne un prélèvement. Si le format de l’export change, ou pour la variante d’un autre établissement, c’est le seul endroit à corriger. À compléter : les variantes d’export rencontrées ailleurs.

---

## Module 10 : 10_section_10_journal_des_modifications.js

### Rôle

Ce module dessine la page « Modifications » (`modifs`) : le journal en cours et ses archives, la recherche, l’annulation d’une correction, l’archivage et le signalement d’un changement par courriel. Il fabrique aussi les lignes du journal pour tout le widget (`ligneJournal`, P111). Les deux outils communs qu’il portait, `telechargerCSV` et `dateHeure`, sont au module 02 depuis P112. Il ne crée aucune table.

### Constantes et état

- `MESSAGERIE_DEFAUT` : `{ url: 'https://mel.din.developpement-durable.gouv.fr/bureau/', a: '', cc: '', signature: '', mode: 'extwin' }`. Valeurs de départ, celles de l’établissement pilote ; tout se règle depuis l’alpha 0.73.8 (bloc « Réglages de la messagerie » de la page).
- Réglage « Messagerie » (alpha 0.73.8, P63) : `NOM_WEBMAIL_DEFAUT` (« Mél (Bnum) »), `LOT_MAILS_DEFAUT` (40) ; `nomWebmail(m)`, `formesWebmail(m)` (`{ nom, le, du, defaut }` pour les phrases), `tailleLotMails(m)` (entier de 1 à 500), `signatureMessagerie(m)`, `webmailActif(m)` (faux si `webmail: false` : seule la messagerie de l’ordinateur est proposée) ; `domaineExemple()`, `exempleAdresse(avant)` (exemples d’adresses au domaine de la personne connectée, sinon « exemple.fr », repris par le module 17). Réglage absent, vide ou mal formé : valeurs de départ.
- Champs de `S` : `S.messagerie`, `S.messagerieLigne` (ligne de `Parametres_generaux`), `S.webmailHotes` (P126, alpha 0.73.11 : hôtes de webmail autorisés, `[]` = tous), `S.proprioDocument` (P126, alpha 0.73.13 : la personne est-elle propriétaire du document ? `null` tant que ce n'est pas lu, voir `lireProprioDocument`), `S.qModif` (recherche), `S.ongletJournal` (`courant` ou `archives`), `S.confArchive` (premier clic d’archivage fait), `S.mSel` (identifiants cochés), `S.mMail` (identifiants à signaler, fenêtre ouverte), `S.mBrouillon` (`{ a, cc, sujet, corps }`).
- Lus : `S.journal`, `S.corrections`, `S.fregata`.

### Fonctions

**Lignes du journal (P111)**

- `ligneJournal({ dossier, eleve, classe }, { champ, colonne, avant, apres, origine, effet = '' })` : l’action `AddRecord` du journal, avec ses dix champs dans l’ordre du journal ; `Saisi_le` est l’instant de l’appel. `ligneJournalEleve(e, quoi, dossier)` tire de l’élève son numéro de dossier en texte (sauf `dossier` donné), « NOM Prénom » (`nomPrenomEleve`, module 02) et sa classe, ou `''`. Elles remplacent onze lignes écrites à la main (modules 09, 10, 12 et 15) ; le banc (t37) compare leurs actions à celles des anciennes copies.

**Annulation**

- `annulerCorrection(entree)` : reçoit une ligne du journal ; supprime la correction du même dossier et de la même colonne, ajoute une ligne de journal d’origine « Annulation : retour à la valeur Démarche Numérique », relit le suivi, recalcule, redessine.

**Messagerie**

- `chargerMessagerie()` : lit la clé `messagerie` de `Parametres_generaux` par `paramLire` et la fusionne avec les valeurs par défaut ; depuis l'alpha 0.73.11 (P126), elle prend aussi la clé `webmail_hotes` dans la table que `paramLire` vient de lire (aucune lecture de plus). Depuis la relecture de l'alpha 0.73.11, le réglage et la liste sont préparés à part et posés dans `S.messagerie` et `S.webmailHotes` d'un coup, à la fin : pendant la lecture, les valeurs précédentes restent en vigueur (plus de moment où la liste est vide et laisse passer tout hôte). Si `Parametres_generaux` existe mais n'a pas pu être lue (`echec` de `paramLire`, ou erreur), la liste précédente est gardée si elle était remplie, sinon la liste `['(liste non lue)']`, qui ne correspond à aucun hôte, est posée : le webmail ne s'ouvre plus jusqu'à la prochaine lecture réussie (la messagerie de l'ordinateur reste possible) ; le réglage `messagerie` retombe alors sur celui de départ, comme avant. Une table absente (document pas encore installé) donne une liste vide. L’adresse du webmail relue passe par `urlBnum` (contrôle décrit ci-dessous, sinon `MESSAGERIE_DEFAUT.url`). Appelée à l’ouverture des pages `modifs` et `publipostage` (`PAGE_CHARGE`, module 20), par `rechargerTables` (module 20) après une annulation ou une restauration qui touche `Parametres_generaux`, et après l’installation (module 17).
- `urlBnumValide(u)`, `urlBnum(u)` (contrôle renforcé à l'alpha 0.73.5) : l'adresse du webmail n'est gardée que si elle commence par `https://`, a un nom d'hôte valide (au moins un point, lettres, chiffres, tirets), sans identifiants (`x:y@hôte`), sans paramètres ni ancre, sans espace ni guillemet ni chevron, 300 caractères au plus. `urlBnumValide` rend l'adresse normalisée ou `''`, `urlBnum` rend sinon `MESSAGERIE_DEFAUT.url` (« javascript: », « http:// » ou « data: » ne passent donc jamais). Utilisé à la relecture du réglage, pour l'adresse saisie dans la fenêtre de signalement et par le publipostage (module 23), et par `lienBnum` lui-même.
- `hoteBnum(u)` : texte « → hôte » affiché à côté des boutons d'ouverture du webmail (`#mail-hote`, `#ppm-hote`), avec « adresse saisie refusée » si l'adresse tapée n'est pas acceptée, et (P126) « absent de la liste des webmails autorisés, ouverture refusée » si la liste remplie refuse l'hôte (liste vide : texte d'avant).
- Liste des webmails autorisés (P126, alpha 0.73.11 ; voir « Modèle de sécurité ») : `hoteWebmailNormal(h)` (forme exacte d'un hôte saisi, ou `''`), `listeHotesWebmail(v)` (liste lue de Grist ; une entrée ou un réglage illisible reste sous une forme qui ne correspond à aucun hôte), `hoteWebmailDe(u)` (hôte qui s'ouvrirait, celui de `urlBnum`), `webmailAutorise(u, L = S.webmailHotes)` (vrai si la liste est vide ou contient l'hôte, comparaison exacte), `refusWebmail(u)` (message du refus ; depuis l'alpha 0.73.13 : « … autorisés par le propriétaire du document »), `poserLienWebmail(a, href, ok)` (pose l'adresse du bouton-lien, ou la retire et pose `aria-disabled="true"` ; avec la liste vide, la même adresse qu'avant). Utilisés aussi par le publipostage (module 23).
- Liste réservée au propriétaire du document (P126, alpha 0.73.13, décision du 8 décembre 2026) : `lireProprioDocument()` rend une promesse de vrai ou faux : la personne est-elle propriétaire du document ? Reconnue comme au module 30 : les règles d'accès lui sont lisibles (`lireTablesRegles`, puis `lireRegles(…).lisible`, module 20 ; un document encore sans règle a toujours la ligne historique de Grist, le propriétaire y est donc reconnu aussi). La réponse est gardée dans `S.proprioDocument` (module 04 ; `null` tant qu'elle n'est pas lue, remise à `null` après l'installation par les modules 17 et 29 ; à part de `S.proprio`) ; une lecture en échec rend faux sans rien garder, et sera refaite ; deux appels simultanés partagent la même lecture (`_proprioDocLu`). `blocWebmailsHTML(proprio, hotes)` : la zone « Webmails autorisés » (`#mail-hotes-bloc`), modifiable avec le bouton `#mail-hotes-enregistrer` pour le propriétaire, en lecture avec « Seul le propriétaire du document peut changer cette liste. » pour les autres. `brancherWebmails()` : enregistrement de la liste (contrôles inchangés : une entrée invalide refuse tout, 20 hôtes au plus ; écriture de `webmail_hotes` par `paramEcrire`, relecture par `chargerMessagerie`).
- Contenu du lien d'un signalement (P127, alpha 0.73.11) : `lienSignalementComplet(m)` (vrai si `m.lien === 'complet'`), `redigerMailCourt(lignes)` (`{ sujet, corps }` sans nom ni détail : nombre d'élèves, classes, nom de l'établissement entre crochets, signature).
- `destinatairesDefaut(m)` (alpha 0.73.5) : destinataires proposés à l'ouverture d'un signalement ou d'un courriel groupé. Pour un compte reconnu (`S.moi`), ceux rangés sous son adresse dans `m.parPersonne` ; tant qu'il n'en a pas mémorisé (ou pour un compte non reconnu), l'ancien réglage commun `m.a` / `m.cc` sert de point de départ : rien ne disparaît à la mise à jour.
- `enregistrerMessagerie(m)` : écrit la clé par `paramEcrire`, puis relit. « Marquer comme signalé » n'enregistre l'adresse du webmail (contrôlée par `urlBnum`) et les destinataires (adresses sûres seulement, sous `parPersonne[S.moi]`) que si « Mémoriser » est coché ; le mode d'affichage seul est toujours retenu (alpha 0.73.5). Depuis l'alpha 0.73.8, le bloc « Réglages de la messagerie (pour tous) » (`#mail-reglages`, en haut de la page, droit Journal en modification, présent même avec un journal vide) enregistre tout de suite le nom du webmail (`#mail-nom`), son adresse (`#mail-reglages-url`, https obligatoire), la taille des lots (`#mail-lot`), la signature (`#mail-signature`) et « Pas de webmail » (`#mail-sans-webmail`) ; il n'enregistre pas le mode d'affichage.
- `redigerMail(lignes)` : renvoie `{ sujet, corps }`. Le sujet porte le nom de l’établissement entre crochets, l’élève (ou le nombre d’élèves) et jusqu’à trois champs. Le corps regroupe les lignes par élève : champ, ancienne valeur → nouvelle valeur, date d’effet, date, auteur et origine.
- `lienBnum(m, a, cc, sujet, corps, bcc)` : adresse d’ouverture d’un message prérempli dans le webmail (`?_task=mail&_action=compose`, `&_extwin=1` en mode fenêtre autonome, `&_bcc=` en dernier si `bcc`). L'adresse de base repasse par `urlBnum` ; les destinataires (listes séparées par des virgules) ne gardent que les adresses sûres (`listeMailsSures`, module 02). L'objet et le texte restent dans l'adresse : le webmail ne sait préremplir un message que par elle, et c'est ce même serveur qui reçoit le message.
- `lienMailto(a, cc, sujet, corps, bcc)` : lien `mailto:`, mêmes contrôles des destinataires. Ces deux fonctions servent aussi au publipostage (module 23), où une adresse de famille mal formée est comptée « sans adresse mail » et n'entre dans aucun lien.
- `groupeChangement(ligne, toutes)` : identifiants des lignes du même changement (même dossier, même origine, moins de deux minutes d’écart).

**Page**

- `vueModifs()` : trie le journal du plus récent au plus ancien, sépare les lignes archivées, filtre par la recherche, dessine les trois tuiles, les deux onglets, la barre d’outils, le tableau et, si `S.mMail` est posé, la fenêtre « Signaler le changement ». Toutes les actions sont branchées dans la fonction même (archivage en deux clics, recherche, export, annulation, cases, signalement, copie dans le presse-papiers, « Marquer comme signalé »).

Une ligne est annulable si elle est la dernière du journal pour son dossier et sa colonne, si une correction existe encore pour ce couple, et si son origine ne commence pas par « Annulation ».

### Tables Grist

| Table | Accès | Colonnes touchées |
|---|---|---|
| `Journal_modifications` | lue ; ajout d’une ligne à l’annulation ; mise à jour de `Archive_le` (archivage), `Signale_le` et `Signale_a` (signalement) | voir module 05 ter |
| `Corrections_DM` | lue ; suppression d’une ligne à l’annulation | voir module 05 ter |
| `Parametres_generaux` | lue et écrite, clés `messagerie` et (P126, alpha 0.73.11) `webmail_hotes` | `Cle`, `Valeur` (les colonnes `Modifie_le` et `Modifie_par` sont remplies par Grist) |
| `_grist_ACLResources`, `_grist_ACLRules` | lues une fois par session (alpha 0.73.13, P126 : `lireProprioDocument`, par `lireTablesRegles`), à la première ouverture de la page Modifications par un profil qui voit le bloc des réglages, ou avant une restauration de `Parametres_generaux` | contenu lisible seulement par le propriétaire du document |

### Format JSON rangé dans une cellule

Clé `webmail_hotes` de `Parametres_generaux` (P126, alpha 0.73.11) : liste JSON d'hôtes mis en forme (`["webmail.exemple.fr", "webmail.exemple.fr:8443"]`), 20 au plus ; absente ou `[]` : tout webmail https. Elle n'est écrite que par le bouton « Enregistrer la liste des webmails autorisés », offert depuis l'alpha 0.73.13 au seul propriétaire du document, que la règle de la table est seule à laisser écrire (ligne `rec.Cle == "webmail_hotes" and user.Access != OWNER`, à poser à la main ; voir « Modèle de sécurité »). Avant, il suffisait de l'administration en modification. La restauration d'une sauvegarde par un autre compte ne la touche pas (`apercuRestauration`, module 20).

Clé `messagerie` de `Parametres_generaux` (P127, alpha 0.73.11 : `"lien": "complet"` quand le lien d'un signalement porte le message entier ; absent pour « court », le départ) : `{ "url": adresse du webmail, "a": destinataires par défaut, "cc": copie par défaut, "signature": texte ajouté après « Cordialement, », "mode": "extwin" ou "", "parPersonne": { adresse : { a, cc } }, "nom"?: nom du webmail s'il diffère de « Mél (Bnum) », "lot"?: adresses par courriel groupé (1 à 500), "webmail"?: false quand l'établissement n'a pas de webmail }` (`nom`, `lot`, `webmail` : alpha 0.73.8).

### Points délicats

- **Le préfixe « Annulation » de la colonne `Origine` est lu par le code** (ligne grisée, bouton « Annuler » retiré). Ne pas changer ce texte sans reprendre `vueModifs`.
- **Date d’une ligne.** `Date_heure` (posée par Grist) si elle est numérique, sinon `Saisi_le` (heure du navigateur). Le même calcul est écrit deux fois (`vueModifs` et `groupeChangement`).
- **L’archivage porte sur toutes les lignes en cours**, pas sur la sélection ni sur le résultat de la recherche. Aucune fonction ne retire `Archive_le`.
- **Deux endroits écrivent le réglage de messagerie.** « Marquer comme signalé » : adresse du webmail et mode d’affichage si l’un a changé, destinataires si la case est cochée. Le bloc « Réglages de la messagerie (pour tous) » de la page (alpha 0.73.8) : nom et adresse du webmail, taille des lots, signature, « Pas de webmail ». L’événement `toggle` du bloc peut arriver après un nouvel affichage : il lit `ev.currentTarget`, pas un élément recherché dans la page.
- **Webmails autorisés et contenu court (P126, P127, alpha 0.73.11).** La liste se change dans le même bloc que la messagerie, mais avec son propre bouton (`#mail-hotes-enregistrer`), affiché depuis l'alpha 0.73.13 pour le seul propriétaire du document (avant : avec l'administration en modification) ; sinon la liste est en lecture seule, avec une phrase qui le dit. À la première ouverture de la page dans la session, le bloc est dessiné en lecture (`S.proprioDocument` encore `null`), puis `vueModifs` lance `lireProprioDocument()` et, si la personne est le propriétaire et la page toujours affichée, remplace la zone sur place (`blocWebmailsHTML(true, …)`, `brancherWebmails()`) : une lecture des deux tables de règles de plus, une fois par session. Le conseil « liste vide » (`#mail-hotes-conseil`) reste montré aux profils qui ont le journal et l'administration en modification, et dit que le propriétaire la remplit. « Enregistrer ces réglages » n'écrit jamais `webmail_hotes` et, réglages inchangés, écrit la même valeur qu'avant (« court » n'est pas écrit). Une nouvelle adresse du webmail hors de la liste est refusée ; une adresse déjà enregistrée hors liste ne bloque pas les autres réglages. Dans la fenêtre « Signaler », `majLiens` pose sur `#mail-bnum` l'objet et le message courts (`court`) en mode court, et les boutons du webmail passent par `poserLienWebmail`. Les boutons du webmail sont des liens `target="_blank"` : un lien sans adresse n'ouvre rien, le message vient de leur écouteur de clic.
- **Le signalement n’envoie rien.** Le widget ouvre un message prérempli ; `Signale_le` est écrit seulement quand la personne clique sur « Marquer comme signalé ».
- **Ordre dans « Marquer comme signalé ».** La fonction locale `marquer` écrit d’abord `Signale_le` et `Signale_a` dans le journal, puis seulement `enregistrerMessagerie`. Si ce second enregistrement est refusé (la règle proposée pour la clé `messagerie` de `Parametres_generaux` demande « Journal = Modification »), le message « Signalement impossible » s’affiche alors que les lignes sont déjà marquées, et la fenêtre reste ouverte.
- **Valeurs de départ.** L’adresse du webmail de départ reste celle du webmail ministériel (`MESSAGERIE_DEFAUT.url`), dans tous les établissements : un réglage absent doit reproduire l’existant, et le widget ne sait pas reconnaître le pilote. `lienBnum` garde la forme d’adresse de ce webmail (`?_task=mail&_action=compose`) : avec un autre webmail, le message peut ne pas être prérempli. À compléter : le webmail des autres établissements.
- **Consultation seule.** Les cases à cocher (`[data-sel]`, `#m-tout`) restent actives en « Lecture » (elles sont dans `FILTRES_LECTURE`), mais tous les boutons qui s’en servent (« Signaler la sélection », « Signaler ») sont désactivés.
- **Recherche et cases à cocher (P76).** La recherche (`#m-recherche`) passe par `rechercheVive` : un affichage une fois la frappe posée. Cocher une ligne ou « Tout sélectionner » ne redessine plus le tableau : `majSelection()` met à jour le compteur, l'état des trois boutons de la sélection et la case `#m-tout` (en consultation seule, ces boutons restent grisés). Si `S.journal`, `S.corrections`, `S.eleves`, `S.decisions`, `S.fregata` ou `S.hors` ont été remplacés depuis l'affichage, la page entière est refaite. Le nombre d'anomalies restantes vient de `calculerAnomalies`, qui garde son résultat (P77).
- **`annulerCorrection` appelle `assurerTablesSuivi` hors de son bloc de protection** : une erreur à cet endroit n’affiche pas de message.
- **Lignes du journal écrites à part.** Deux écritures ne passent pas par `ligneJournal`, parce qu’elles ne créent pas une ligne à partir de champs : la ligne inverse de « ↶ Annuler » (module 20, recopiée d’une ligne lue) et la retouche du nom et de la classe d’une intégration FREGATA (module 09). `effet` ne reçoit jamais `undefined` d’un appelant (la valeur par défaut `''` est celle des anciennes lignes).

---

## Module 11 : 11_section_11_tarifs_remises_de_stage.js

### Rôle

Définit les tarifs annuels de pension (calendrier des trimestres, vacances, tarif annuel et remise de stage par régime, semaines de stage et photocopies par classe, prolongation, repas au ticket, nuitée de week-end, modules de facturation).
Fournit le calcul des semaines de cours (vacances et périodes en entreprise retirées) utilisé par le calcul des pensions.
Affiche et enregistre la page « Tarifs ». Ses petits utilitaires (montants, nombres, copie, nom court de classe) sont au module 02 depuis P112.

### Constantes et état

- `T_PAR = 'Pension_parametres'`, `T_AJU = 'Pension_ajustements'` : noms des tables.
- `CACHE_SEMAINES` (Map) : cache de `semainesCours`, vidé au-delà de 200 entrées.
- Champs de `S` créés ou écrits :
  - `S.tarifs` : tarifs enregistrés, après `fusionTarifs` (jamais `null` après `chargerPension`).
  - `S.tarifsLigne` : la ligne `Pension_parametres` dont `Cle = 'tarifs'` (ou `null`), utilisée pour `UpdateRecord` et pour afficher « Dernière modification ».
  - `S.ajust` : Map numéro de dossier → `{ id, d, par, le }` (id de la ligne, objet `Donnees` nettoyé, `Modifie_par`, `Modifie_le`) lue dans `Pension_ajustements`.
  - `S.brouillonTarifs` : copie de travail modifiée par la page Tarifs ; `S.tarifsModifies` : vrai tant que le brouillon n'est pas enregistré ; `S.ongletTarifs` (`'remises'`, `'tarifs'`, `'bilan'`) ; `S.confModule` : index du module dont la suppression attend confirmation.
  - `S.ajuFormule` : vrai une fois la colonne `Eleve` de `Pension_ajustements` vérifiée pendant la session.
- Globales lues : `REF_CLASSES`, `EFFECTIFS`, `REF_REGIMES`, `DATE_RENTREE` (référentiels et année, autres modules), `regimesTarif`, `regimeFacture`, `courtRegime` (module 01), `FORMULE_AUTEUR`, `colSaisie` (module 05 ter), `dmy`, `esc`, `$` (utilitaires).

### Fonctions principales

**Chemins de saisie et année des titres**

- `r2`, `eur`, `nombre`, `cloner`, `courtClasse` : au module 02 depuis P112 (arrondi au centime ; « 1 234,56 € » ; nombre saisi, 0 si illisible ; copie par JSON ; nom court d'une classe).
- `anneeDebutTarifs(tri = S.tarifs.trimestres)` (P101) : « 2026 », tiré de l'année de début de la première période des tarifs. Depuis l'alpha 0.73.13 (décision P101 du 8 décembre 2026 : la date de rentrée fait foi partout), il ne sert plus qu'à la numérotation des avoirs (module 21 : « AV-2026-001 »), pour qu'une série commencée ne change pas en cours d'année ; les titres de la page Tarifs (en-tête « Tarif … » du tableau), des pensions, du bilan, des PDF de lots et des avoirs passent par `anneeScolaire()` (module 01), comme le PDF des tarifs et `{annee_scolaire}`. `anneeTarifs` (« 2026-2027 » tiré des tarifs) est retirée. Quand le calendrier des tarifs commence l'année de la rentrée (le cas courant), rien ne change ; sinon, seuls les titres changent.
- `segK(s)` / `deSegK(s)` : remplacent le point par le caractère « ․ » (U+2024) et inversement, pour qu'un nom de régime ou de module contenant un point ne casse pas les chemins `data-k` de la saisie.

**Régimes et modules de facturation**

- `regT(T, r)` : réglage du régime `r` dans les tarifs `T`, ou un réglage à 0.
- `completerRegimesT(T)` : ajoute à `T.regimes` les régimes facturés du référentiel qui manquent (montants à 0). Modifie `T`.
- `moduleConcerne(m, classe, regime, nouveau, dossier)` : vrai si le module s'applique à l'élève (cible « élèves choisis » par numéro de dossier, sinon classes, régimes et « nouveaux inscrits » ; liste vide = tous).
- `estAide(m)` : module d'aide (drapeau `aide` ou montant négatif). `moduleResume(T, m)` : phrase de résumé affichée sous le module. `nomModule(id)` : nom d'un module d'après son `id` (ou son nom pour les anciens). `modulesActifs(T)` : modules nommés avec au moins un trimestre coché. `choixElevesModule(m, i)` : composant de choix d'élèves (`choixElevesHTML`, module 02).

**Calendrier et semaines**

- `semainesTotal(T)` : somme des semaines facturées des trimestres (1 au minimum). `tarifSemaine(T, r)` : tarif annuel ÷ semaines totales. `tarifTrimestre(T, r, k)` : tarif annuel × semaines du trimestre ÷ semaines totales.
- `cfgCl(c)`, `estApprentissage(c)`, `periodesEntreprise(c)`, `vacancesDe(T, c)` : lisent dans le référentiel des classes (Administration › Classes) l'apprentissage, les périodes en entreprise et la case « vacances » ; une classe dont `vacances === false` ne se voit retirer aucune vacance.
- `semainesCours(T, t, classe)` : liste des semaines (lundi au vendredi) du trimestre `t` comptant au moins un jour de cours, vacances et périodes en entreprise retirées ; renvoie `[{ premier, dernier }]`. Parcourt le trimestre jour par jour, d'où le cache.
- `semainesDues(T, t, a, b, classe)` : semaines dues pour une présence du jour `a` au jour `b` ; toute semaine commencée est due. Classe en apprentissage : nombre réel de semaines au lycée. Sinon, si le calendrier ne donne pas exactement `t.semaines`, prorata arrondi au supérieur sur les semaines facturées.
- `semainesLycee(T, c)` : semaines au lycée par trimestre. `cfgClasse(T, c)` : réglage de la classe (`{ stage: [0, 0, 0], photocopie: 0 }` par défaut). `classesTarif()` : classes du référentiel (`EFFECTIFS`) ; le réglage d'une classe retirée reste enregistré mais n'est plus affiché.

**Valeurs par défaut et relecture prudente**

- `tarifsNeutres()` : tarifs de départ, trois trimestres T1, T2, T3 aux dates en dur (rentrée au 18/12, 04/01 au 31/03, 01/04 au 30/06), montants à 0, semaines calculées sur le calendrier. Depuis l'alpha 0.73.8, porte aussi `seuilAvoir` (0,5), `joursPrelevement` ([5, 10]), `weekendClasses` et `weekendRegimes` (vides), `weekendNuits` ([5, 6]). (`tarifsDefaut()`, qui n'en était qu'un alias, est supprimé en alpha 0.73.10, P106 : `fusionTarifs` et le module 15 appellent `tarifsNeutres()`.)
- Réglages rangés avec les tarifs (alpha 0.73.8) : `SEUIL_AVOIR_DEFAUT`, `JOURS_PRELEVEMENT_DEFAUT`, `NUITS_WE_POSSIBLES` (vendredi 5, samedi 6, dimanche 0), `NUITS_WE_DEFAUT` ; `seuilAvoirSur(v)`, `joursPrelevementLus(v)`, `joursPrelevementSurs(v)`, `nuitsWESures(v)` ramènent une valeur relue à une valeur sûre (sinon la valeur de départ). `periodeUtilisee(nom)` : la période a un lot verrouillé, un avoir ou des saisies ; elle ne se renomme ni ne se retire.
- `simplePension`, `textesPension`, `sansObjets`, `entreesPension` (et `estDicoJSON`, module 02, qui remplace `objetPension`) : petits filtres qui retirent ce qui n'a pas la forme attendue (objet glissé à la place d'un texte, clé `__proto__`).
- `fusionTarifs(sauve)` : part de `tarifsNeutres()` et y recopie ce qui est exploitable dans l'objet relu ; force les types (noms et dates en texte, semaines en nombre, listes en tableaux) ; reprend l'ancienne popinette (voir « Points délicats »). Renvoie un nouvel objet tarifs.
- `ajustementsSurs(d)` : nettoie l'objet `Donnees` d'une ligne `Pension_ajustements` (un objet par trimestre, valeurs simples, `weekendNuits` en liste de textes). Modifie et renvoie `d`.

**Tables**

- `assurerTablesPension()` : crée `Pension_parametres` et `Pension_ajustements` si elles manquent, pose les formules de `Modifie_le` (`NOW()`) et `Modifie_par` (`FORMULE_AUTEUR`) avec `recalcWhen: 2`, puis appelle une fois par session `colonneEleveCalculee(T_AJU)` (module 13).
- `chargerPension()` : remplit `S.tarifs`, `S.tarifsLigne` et `S.ajust`. En cas de JSON illisible : message « Paramètres de tarifs illisibles, valeurs par défaut utilisées ». En cas d'échec de lecture : message seulement si le profil voit l'Intendance (`erreurSi`).

**Page Tarifs**

- `calculsTarifs(T)` : calcule toutes les valeurs affichées (semaines, tarifs par trimestre, par semaine, prolongation, pourcentage de la remise, remises et bilan par classe). Renvoie un objet clé → texte ; les clés (`tar-<régime>-<k>`, `rem-<classe>-<k>-<régime>`, `bil-<classe>-net-<régime>`…) correspondent aux attributs `data-calc` de la page.
- `pdfTarifs(T)` : PDF « Tarifs des pensions » (calendrier, vacances, tarifs par régime, remises par classe, bilan annuel, autres montants) par `exporterPDF` (module 14), modèle `tarifs`.
- `vueTarifs()` : dessine la page (trois onglets) à partir du brouillon et branche la saisie. Chaque champ porte un chemin `data-k` (par exemple `regimes.<régime>.annuel`, `classes.<classe>.stage.<k>`, `modules.<i>.montant`) ; à la frappe, la valeur est écrite dans le brouillon et seules les zones `data-calc` sont recalculées (`maj`). Les actions structurantes (ajout ou suppression de module ou de vacances, changement de type ou de cible) redessinent toute la page. Alpha 0.73.8 : les chemins par classe passent par `segK` (un point dans un nom de classe est protégé, P53) ; rubrique « Trimestres » avec nom modifiable (`data-tri-nom`), « Ajouter une période » (`#tri-ajouter`) et ✕ (`data-tri-suppr`), les semaines de stage des classes et les périodes des modules suivant (P72) ; rubrique des week-ends avec « Nuits facturées et élèves concernés » (`data-we-nuit-j`, `data-we-liste`, P75) ; rubrique « Paiement et avoirs » (`#tar-jours`, `seuilAvoir` ; P60, P61). À l'enregistrement : chaque période a un nom unique, et une période utilisée qui aurait disparu ou changé de nom est refusée.
- `enregistrerTarifs()` : vérifie les dates (format jj/mm/aaaa), les noms et trimestres des modules, la présence d'élèves pour un module « élèves choisis », les vacances ; retire les lignes de vacances vides ; puis `assurerTablesPension`, écrit la ligne `Cle = 'tarifs'` (`UpdateRecord` ou `AddRecord`) et relit par `chargerPension`.

### Tables Grist

- `Pension_parametres` (créée, lue, écrite) : `Cle`, `Valeur`, `Modifie_le` (DateTime, formule `NOW()`), `Modifie_par` (formule `FORMULE_AUTEUR`). Ce module n'utilise que la ligne `Cle = 'tarifs'`. Le module 17 bis réécrit aussi cette ligne quand une classe est renommée dans Administration › Classes (réglages de la classe et modules recopiés sous le nouveau nom).
- `Pension_ajustements` (créée et lue ici, écrite par les modules 12 et 15) : `Dossier`, `Eleve` (formule posée par `colonneEleveCalculee`), `Donnees`, `Modifie_le`, `Modifie_par`.

### Formats JSON rangés dans les cellules

`Pension_parametres.Valeur` (clé `tarifs`) :

```
{
  "trimestres": [ { "nom": "T1", "debut": "jj/mm/aaaa", "fin": "jj/mm/aaaa", "semaines": 13 }, … ],
  "vacances":   [ { "nom": "Toussaint", "du": "jj/mm/aaaa", "au": "jj/mm/aaaa" }, … ],
  "regimes":    { "<nom du régime>": { "libelle": "…", "annuel": 0, "remise": 0 } },
  "classes":    { "<nom de la classe>": { "stage": [semaines de stage, une case par période], "photocopie": 0, "prolongation": true|false } },
  "semainesProlongation": 0, "dateProlongation": "jj/mm/aaaa", "repasTicket": 0, "nuiteeWE": 0,
  "seuilAvoir": 0.5, "joursPrelevement": [5, 10], "weekendClasses": [], "weekendRegimes": [], "weekendNuits": [5, 6],
  "modules": [ { "id": "m…", "nom": "…", "montant": 0 (négatif pour une aide), "aide": true|false,
                 "trimestres": [indices 0, 1, 2], "premier": true|false, "cible": "classes"|"eleves",
                 "classes": [noms], "regimes": [noms], "nouveaux": true|false, "eleves": ["numéro de dossier", …] } ]
}
```

Ancienne forme encore relue : `"popinette": { "montant": …, "classes": [...] }`.

`Pension_ajustements.Donnees` (une ligne par élève) :

```
{
  "<nom du trimestre>": { "semainesDues", "semainesStage", "montant", "supplement", "photocopie", "remise",
                          "bourse", "maladie", "ajustement", "note", "m:<id du module>": montant,
                          "weekend": montant, "weekendNuits": ["aaaa-mm-jj", …] },
  "_annuel": { "bourse": montant annuel }
}
```

Une clé absente ou vide signifie « calcul automatique ». `weekend` et `weekendNuits` sont écrits par le module 15 (intégration des week-ends). Ancienne clé encore relue : `popinette` (voir module 12, `ajTrimestre`).

### Points délicats

- **Reprise de la popinette (alpha 0.67)** : `fusionTarifs` transforme l'ancien réglage `popinette` en module `id: 'popinette'` (nouveaux inscrits, une seule fois, tous trimestres possibles), sauf si un module de cet `id` existe déjà.
- **Aides** : une aide garde un montant négatif dans le JSON ; la saisie affiche la valeur absolue et remet le signe (`o.montant = (o.aide ? -1 : 1) * …`).
- **Chemins de saisie** : les noms de régimes passent par `segK`, pas les noms de classes (le commentaire indique que les noms de classes ne contiennent pas de point). Une classe nommée avec un point casserait le chemin `classes.<classe>.stage.<k>`.
- **Nombre de périodes** (alpha 0.73.8, P72) : la page Tarifs permet de renommer, d'ajouter et de retirer une période. Le nom d'une période est la clé de ses lots verrouillés, de ses avoirs et des saisies manuelles : `periodeUtilisee` interdit donc de renommer ou de retirer une période qui en porte. Le publipostage (module 23) ne connaît que trois champs « Montant du trimestre 1 à 3 ».
- **Ordre d'appel** : `vueTarifs` crée le brouillon au premier affichage (`S.brouillonTarifs = cloner(S.tarifs)`) ; « Annuler les changements » le remet à `null`. Le bouton « PDF des tarifs » imprime le brouillon s'il existe (le sous-titre l'indique).
- Dans `vueTarifs`, la fonction locale `libR` lit `T`, déclaré à la ligne suivante : sans effet car elle n'est appelée qu'après, mais à ne pas déplacer.
- Le module 15 lit `S.tarifs.nuiteeWE` (`prixNuit`) et `S.tarifs.trimestres` (`trimestreDe`) ; le publipostage (module 23) appelle `calculPension`. Toute modification du format des tarifs touche ces modules.

---

## Module 12 : 12_section_12_pensions_calcul_eleve_par.js

### Rôle

Calcule la pension de chaque élève, trimestre par trimestre (semaines dues, changements de régime ou de classe datés, prolongation, photocopies, modules, week-ends, remises, bourse, saisies manuelles).
Affiche la page « Pensions » : lots de facturation, tableau par trimestre ou estimation annuelle, fenêtre de détail, verrouillage des lots validés par l'agence comptable, statistiques et explorateur.
Gère les données de paiement (tiers payeur, mode de paiement, date de prélèvement) et les exports CSV et PDF des lots.

### Constantes et état

- `JOUR` (ms dans un jour) ; `T_VER = 'Pension_verrous'`.
- `LOTS` : les lots de facturation `[code, libellé, filtre]` : `np` (non boursiers prélevés), `nf` (non boursiers facturés), `bp` (boursiers prélevés), `bf` (boursiers facturés), `ad` (mode à définir), `tous`. `LOTS_FACTURATION = ['np', 'nf', 'bp', 'bf']` : seuls lots verrouillables, avec les lots complémentaires.
- Lots complémentaires : `compP` / `compF` (en préparation, jamais enregistrés) puis `compP1`, `compF2`… une fois verrouillés. Codes d'interface supplémentaires : `anomalies`, et en estimation annuelle `compP1@T1` (lot @ trimestre).
- `modesPaiement()` (remplace `MODES`, alpha 0.73.8) : un code `P <jour>` par jour de prélèvement réglé dans Tarifs (`joursPrelevement()`, « 5, 10 » sans réglage), puis `P ?` (date à préciser), `F` (facturé), `''` (à définir). `jourDeCode(code)` lit le jour d'un code (« P 5 », « P5 ») ; `libMode(code)` donne le libellé, y compris pour un jour qui n'est plus proposé.
- `PX_MESURES`, `PX_DIMS`, `PX_DEFAUT`, `pxModeles()` : postes, regroupements, réglage par défaut et six modèles de l'explorateur (le premier porte sur la première période des tarifs, `premierePeriode()`, alpha 0.73.8).
- `CHAMPS_AJ` : libellés courts des saisies manuelles, pour le journal.
- Champs de `S` lus ou écrits : `S.tarifs`, `S.ajust`, `S.intendance`, `S.verrous` (créé par `chargerVerrous`), `S.corrections`, `S.eleves`, `S.fregata`, `S.we`, `S.avoirs` ; état de la page : `S.pVue` (`fact`, `avoirs`, `stats`), `S.psOnglet` (`bilan`, `explorer`), `S.pPeriode` (nom du trimestre ou `annuel`), `S.pLot`, `S.pCas`, `S.qPension`, `S.pClasse`, `S.pRegime`, `S.pDem`, `S.pModeF`, `S.pBoursF`, `S.pLotT`, `S.pOuvert` (id de l'élève dont le détail est ouvert), `S.pListe` (ids de la liste affichée, pour « Élève suivant »), `S.pConfVerrou`, `S.pConfDever`, `S.pEchap` (écouteur de la touche Échap), `S.px` (réglage de l'explorateur).

### Fonctions principales

**Calcul de la pension**

- `correctionDe(e, colonne)` : correction de régime ou de classe enregistrée pour l'élève (`S.corrections`, table `Corrections_DM`), avec sa `Date_effet`. P88 : lue dans un index « dossier, puis colonne → première correction » (`indexCorrections`, attaché à la liste `S.corrections` par une `WeakMap` et refait si la liste est remplacée ou change de longueur).
- `calculPension(e, T = S.tarifs)` : reçoit une ligne élève ; renvoie `{ lignes, annuel, alertes, modifie }`. Chaque ligne de trimestre contient les semaines dues et calculées, les parts par régime, `montant`, `supplement` (prolongation, dernier trimestre seulement, pas pour un démissionnaire), `photocopie` (premier trimestre de présence), `modules`, `modulesTotal`, `weekend`, `weekendNuits`, `semStage`, `remise`, `bourse`, `maladie`, `ajustement`, `note`, `total`, chaque valeur automatique sous `…Auto`, et `force` (vrai si une saisie manuelle existe). Ne lit aucune table : tout vient de `S`. Appelle `semainesDues`, `tarifTrimestre`, `tarifSemaine`, `moduleConcerne` (module 11), `boursier`, `estBTS`, `nuitsNonIntegrees`, `prixNuit` (modules 01 et 15).
- `ajTrimestre(o)` : saisies d'un trimestre, en convertissant l'ancienne saisie `popinette` en `m:popinette`.
- `changementsSansDate(e)` : corrections de régime ou de classe sans date d'effet (ni « sans objet »).
- `bourseAnnuelle(e)` : bourse annuelle saisie (`_annuel.bourse`) ou `null`.

**Paiement**

- `infosPaiement(e, fParDossier)` : renvoie `{ tiers, mode, source, alerte, suivi, echeances, commentaire }`. Mode : saisie du widget (`P.paiement`), sinon question « mode de paiement » de la démarche (`COL.modePaiement`, reconnue par mots-clés), sinon FREGATA (colonne « Règlement » lue par `EF.reglement` ou `enteteResp(1, 'reglement')`, module 09 ; `REGLEMENT_PRELEVE_FREGATA` = prélevé). Alerte si le responsable 1 de FREGATA diffère du tiers payeur (sauf alerte ignorée). Suivi : pièces de la rubrique intendance du dossier scolaire à vérifier ou non conformes, mandat absent pour un prélevé, date de prélèvement « ? ».
- `codeMode(pay)` : code `P <jour>` si le jour saisi est dans la liste réglée, sinon `P ?` ; `F` ou `''`.
- `changerMode(e, code)` : écrit le mode dans `Corrections_DM` (colonne `_paiement`, via `actionsModif` du module 05 ter) et la date de prélèvement dans `Intendance_eleves.Echeances` (via `actionsIntendance`), avec journal.
- `actionsIntendance(e, champs, libelles, origine)` : prépare la création ou la mise à jour de la ligne `Intendance_eleves` de l'élève pour les seuls champs changés, plus une ligne de journal par champ libellé. Crée la table et relit `S.intendance` avant (asynchrone). Renvoie la liste d'actions. Depuis l'alpha 0.73.3 (constat 57), le journal, lu aussi par le secrétariat et la direction, ne recopie plus le commentaire ni le lien de l'intendance (`INT_DISCRETS`) : il écrit `JOURNAL_DISCRET` (« modifié (détail dans Pensions) »).
- `resumeAjust(d, discret)` : résumé des saisies manuelles (confirmation de « Revenir au calcul automatique », journal). Avec `discret` (journal), la bourse et la remise maladie sont écrites « saisie » sans montant, la note « note saisie » sans son texte. La bourse annuelle est journalisée « montant saisi » / `JOURNAL_DISCRET` / « retirée ».
- `appliquerEtRecharger(actions, message)` : applique, relit pensions, intendance et, du suivi, le journal seulement si ces actions l'ont touché (P89 : `tablesSuiviDe` ; décisions, corrections et élèves hors démarche toujours), recalcule les élèves (`recalculer`, module 05 ter), redessine la page.
- `pastillesPieces(e)` (avec `lienSur`, module 02 : lien http ou https seulement) : gommettes des pièces d'intendance (`bandeDossier`, module 24) et lien « Annexe ↗ ».

**Verrous (lots validés)**

- `assurerTableVerrous()` : crée `Pension_verrous` et pose les formules `Verrouille_le` (`NOW()`) et `Verrouille_par` (`FORMULE_AUTEUR`) avec `recalcWhen: 0`.
- `chargerVerrous()` : remplit `S.verrous` (lignes de la table avec `lignes` = `Donnees` relu, nettoyé par `ligneFigeeSure` puis converti par `ligneVerrou`).
- `ligneVerrou(z)` : range l'ancienne colonne `popinette` d'une ligne figée dans `modules.popinette`.
- `verrouDe(periode, lot)`, `fige(dossier, periode)` (montant figé `{ l, v }` d'un élève pour un trimestre ; P85 : lu dans une table « trimestre, élève → ligne figée » attachée à `S.verrous` par une `WeakMap`, refaite à chaque `chargerVerrous` ou changement de longueur, premier verrou gagnant comme avant), `lotNaturel(x)`, `lotTrimestre(x, i)`, `compVerrous(periode)`, `numComp`, `modeComp`, `titreComp`, `estLotFact` : appartenance aux lots.
- `libelleLot(c, sinon = c)`, `rangLot(c)`, `comparerLots(a, b)` (P106) : libellé d'un lot (lot complémentaire, lot de `LOTS`, sinon `sinon` : le code lui-même, ou `''` pour l'infobulle d'un montant verrouillé) ; ordre d'affichage des lots (les quatre lots de `LOTS_FACTURATION`, puis les complémentaires, puis les autres ; à rang égal, ordre alphabétique). Une seule copie, au lieu de trois tris (bilan, explorateur, liste des lots par trimestre) et des alias `libLot`, `libLotP` et `libLotAvoir` (module 21). La branche `c === 'ad'` de `libelleLot`, qui redisait le libellé de `LOTS`, est retirée.
- Le verrouillage et le déverrouillage sont écrits dans `vuePension` (boutons `#p-verrouiller`, `#p-deverrouiller`) : `AddRecord` ou `RemoveRecord` dans `Pension_verrous`, plus une ligne de journal (`Colonne: '_verrou'`).

**Affichage**

- `vuePension(reprise)` : construit `base` (P85 : quand la page se redessine seulement pour un filtre, la recherche, une période, un lot, un onglet, une demande de confirmation ou la fenêtre « Détail » (ouvrir, fermer, élève précédent ou suivant), la liste déjà calculée est reprise par `filtrer()` si `clePension()` n'a pas bougé : version des données, jour, listes lues, profil, droits ; pour tout autre affichage elle est recalculée ; la recherche `#p-recherche` attend la fin de la frappe) (un objet par élève non « Non venu » : `e`, `calc`, `pay`, `figes`, `totalT(i)`, `weEstime`, `bA`, `bT`, `bourseReste`, `annuelAff`), puis selon `S.pVue` : `vueAvoirs` (module 21), les statistiques, ou la facturation (tuiles de période et de lot, bandeau de verrou, bloc « Date de changement manquante » dans le lot Anomalies, filtres, tableau, fenêtre de détail). Branche tous les boutons, la saisie de la bourse annuelle (écrit `Pension_ajustements._annuel` et le journal), les dates d'effet (`enregistrerDateEffet`), le verrouillage, les exports.
- `statsPension(base)` : renvoie `{ html, pdf }` du « Bilan général » (bilan financier, bourses, estimation annuelle, par lot, par régime, avancement, effectifs). Lit `avoirsEmis()` (module 21).
- `explorateurPension(base)` : renvoie `{ html, brancher }` du tableau croisé (une ligne de faits par élève et par trimestre, filtres, deux niveaux de regroupement, postes au choix, CSV et PDF).
- `detailPension(x)` : HTML de la fenêtre de détail (tiers payeur, dates d'effet, suivi comptable, tableau des saisies manuelles par trimestre, désactivées pour un trimestre verrouillé).
- `brancherDetail(x)` : « Enregistrer » relit toutes les cases `data-aj` et enregistre l'objet `Donnees` complet, en conservant `weekend`, `weekendNuits`, `_annuel` et les trimestres verrouillés en entier ; « Revenir au calcul automatique » demande un second clic (`S.pConfReinit`, résumé de ce qui sera effacé) puis enregistre un objet vide (mêmes conservations). Avant d'écrire, `sauver` relit la ligne (`relireAjust`) et compare ses saisies manuelles (`saisiesManuelles`) à celles affichées : si une autre personne les a changées, rien n'est écrit, la fenêtre est redessinée sur la version enregistrée et les cases modifiées par l'utilisateur (valeur différente de `defaultValue`) y sont reportées ; un nouveau clic sur « Enregistrer » remplace alors cette version. Ajoute les dates d'effet modifiées et les champs d'intendance (commentaire, lien, tiers payeur). Journalise sous la forme d'un résumé lisible (`resume`).
- `actionsDateEffet(e, c, valeur)`, `enregistrerDateEffet(e, c, valeur)` : écrit `Corrections_DM.Date_effet` (date, ou `SANS_OBJET` pour une erreur de saisie) et le journal, puis `chargerSuivi` (les quatre tables : le journal est touché) et `recalculer`.

### Tables Grist

- `Pension_verrous` (créée, lue, écrite, lignes supprimées) : `Cle` (`<trimestre>|<lot>`), `Periode`, `Lot`, `Donnees`, `Nb` (texte), `Total` (texte), `Verrouille_le` (DateTime, formule), `Verrouille_par` (formule).
- `Pension_ajustements` (écrite) : `Donnees` (voir module 11).
- `Intendance_eleves` (écrite par `actionsIntendance`) : `Tiers_responsable`, `Echeances`, `Commentaire`, `Lien_commentaire`, `Alerte_ignoree`.
- `Corrections_DM` (écrite) : `Date_effet` ; et par `actionsModif` (module 05 ter) la correction `_paiement` (`Dossier`, `Colonne`, `Champ`, `Valeur`, `Valeur_origine`, `Date_effet`).
- `Journal_modifications` (lignes ajoutées) : `Dossier`, `Eleve`, `Classe`, `Champ`, `Colonne` (`_pension`, `_verrou`, `_int_<champ>`, colonne corrigée), `Ancienne_valeur`, `Nouvelle_valeur`, `Origine`, `Date_effet`, `Saisi_le`.
- Lues sans écriture : la table de la démarche (élèves, via `S.eleves`), `Fregata_import` (via `S.fregata` et `rapprocher`), `Pension_avoirs` (via module 21), `Dossier_scolaire` (via les fonctions du module 24).

### Formats JSON rangés dans les cellules

`Pension_verrous.Donnees` : liste des élèves figés au moment du verrouillage.

```
[ { "dossier": "…", "eleve": "NOM Prénom", "classe": "…", "regime": "…", "mode": "P 5"|"P 10"|"P ?"|"F"|"",
    "tiers": "…", "montant", "supplement", "photocopie", "modules": { "<id>": montant }, "modulesTotal",
    "weekend", "remise", "bourse", "maladie", "ajustement", "total" }, … ]
```

Ancienne forme encore relue : `"popinette": montant` dans une ligne figée.

### Points délicats

- **Montants figés** : dès qu'un élève figure dans un lot verrouillé pour un trimestre, tous les affichages, totaux et statistiques prennent le montant figé (`x.figes[i]`), et la case « calcul actuel » signale un écart. Les saisies du détail sont désactivées pour ce trimestre.
- **Lots complémentaires** : un élève dont le lot naturel est déjà verrouillé pour le trimestre (bourse refusée, changement de mode) part dans `compP` ou `compF` ; le verrouillage lui donne le numéro suivant (`compP1`, `compP2`…). L'ancien code `comp` est remplacé par `compP` à l'affichage.
- **Statistiques boursières** : la répartition « par tiers » divise la bourse annuelle par le nombre de trimestres (`tiers = bAnnuelles / n`) ; c'est un affichage indicatif.
- **Recherche** : chaque frappe dans « Élève ou tiers payeur… » redessine toute la page (`garderFocus`), donc recalcule toutes les pensions.
- **Exports d'un lot non verrouillé** : le CSV prend les postes dans le calcul actuel (`calc.lignes[k]`) mais le total dans `x.totalT(k)` (montant figé si l'élève est figé dans un autre lot, par exemple dans « Tous les élèves »). Le PDF prend, lui, le montant figé pour tous les postes. Le CSV d'un lot verrouillé ignore les filtres ; son PDF n'applique que les filtres classe et régime.
- **Lecture seule** : le bouton « Revenir au calcul automatique » et le lien « Annuler l'intégration » ne commencent pas par un verbe de `BOUTON_ECRITURE` et restent cliquables en Lecture ; l'écriture est alors refusée par Grist et un message d'erreur s'affiche.
- **Nom local `totalFige`** : dans `statsPension`, les totaux figés par trimestre s'appelaient `fige` et masquaient la fonction `fige()` du module ; renommés `totalFige` par P106.
- **Échap** : l'écouteur clavier de la fenêtre de détail est gardé dans `S.pEchap` et retiré avant chaque nouvel ajout.
- Le bloc « Les coordonnées des tiers payeurs sont encore copiées… » et le bouton « Unifier les données » apparaissent tant qu'une ligne d'`Intendance_eleves` a une ancienne colonne `Tiers_*` remplie (module 13).

---

## Module 13 : 13_section_13_donnees_d_intendance_par.js

### Rôle

Ce module n'importe plus de tableau (import retiré en alpha 0.61, voir son en-tête) ; son fichier porte son vrai titre depuis P107.
Il gère la table `Intendance_eleves` (données propres à l'intendance par élève) et désigne le tiers payeur comme un renvoi vers un responsable de la base élèves.
Il garde la migration « Unifier les données » qui retire les coordonnées du tiers payeur recopiées par les anciennes versions. Depuis P107 (alpha 0.73.10), elle forme un bloc à part en fin de fichier, encadré par un titre et par la ligne « Fin du bloc de migration » : `COLS_INT_OBSOLETES`, `intendanceEnDouble`, `egalAdresse`, `rattacherTiers`, `supprimerColonnesObsoletes`, `unifierIntendance`… Les réponses du formulaire pour l'intendance (`payeurForm`, `ribForm`, P117) sont placées avant ce bloc : il peut être retiré d'un seul tenant, avec le bandeau et les boutons « Unifier les données » de `vuePension` (module 12), quand plus aucun document n'aura ces colonnes.

### Constantes et état

- `T_INT = 'Intendance_eleves'`.
- `COLS_INT` : `Dossier`, `Tiers_responsable`, `Echeances`, `Garant`, `Lien_engagement`, `Mandat`, `Lien_mandat`, `RIB`, `Lien_RIB`, `Commentaire`, `Lien_commentaire`, `Alerte_ignoree`, `IBAN`, `BIC`, `Banque`, `Bureau`, `Reglement`, `Importe_le`.
- `COLS_INT_OBSOLETES` : `Tiers_lien`, `Tiers_nom`, `Tiers_prenom`, `Tiers_adresse`, `Tiers_cp_ville`, `Tiers_tel`, `Tiers_mail`, `Cas_particulier`, `Date_entree`, `Date_sortie`, `Regime_intendance`.
- `FORMULE_ELEVE` (`let`) : formule Python de la colonne `Eleve` (NOM Prénom lus dans la table de la démarche). Écrite avec le repère `Demarche_<numéro>_champs` ; `appliquerAnnee` (module 20) y met la table réelle de l'établissement (`tableDS()`) dès que le numéro de démarche est connu. `IDENT_GRIST` : forme d'un identifiant de colonne Grist.
- `S.intendance` : Map numéro de dossier → ligne d'`Intendance_eleves`.

### Fonctions principales

- `creerTableSuivie(table, colonnes, { declencheurs, quand, eleve, opts, signaler })` (P105, alpha 0.73.10) : fait, dans l'ordre d'avant : `AddTable`, puis chaque formule de déclenchement dans son propre appel (`ModifyColumn` avec `recalcWhen` = `quand` ; une erreur ignorée, ou notée dans la console avec `signaler`, comme pour les lots verrouillés), puis `colonneEleveCalculee` si `eleve`. `DECL_MODIFIE` (Modifie_le, Modifie_par) et `DECL_CREE_LE_AUTEUR` (Le, Auteur). Elle sert aux réglages (17), aux connexions (17), aux candidatures, fiches santé et carnet de l'infirmerie (19), aux notes entre services (26, avec `opts`), au dossier scolaire (24), aux modèles (22), aux avoirs (21), aux lots verrouillés (12), à la vie scolaire et aux week-ends (15), aux séances du conseil (18). Les créations groupées de FREGATA (09), des tarifs (11) et de la corbeille (20) restent à part.
- `chargerIntendance()` : remplit `S.intendance`.
- `assurerTableIntendance()` : crée la table (colonnes `COLS_INT` + `Eleve`) ou ajoute une par une les colonnes manquantes (une colonne protégée peut exister sans être visible : l'erreur « already exists » est ignorée), puis `colonneEleveCalculee(T_INT)`.
- `colonneEleveCalculee(table, forcer)` : transforme la colonne `Eleve` en formule `formuleEleve()`, sauf si la table a déjà des lignes avec `Eleve` rempli (sauf `forcer`). N'écrit rien et rend `false` si le numéro de démarche est inconnu ou si `formuleElevePossible()` est faux. Utilisée aussi par les modules 11 (`Pension_ajustements`), 15 (`Vie_scolaire_eleves`, `Weekends_BTS`), 18 (`Discipline_conseils`), 19 et 24 pour leurs tables.
- `formuleEleve()` (alpha 0.73.8, P54) : `FORMULE_ELEVE` où le numéro de dossier, le nom et le prénom sont remplacés par les colonnes réellement reliées (`S.colonnesSource`), si ce sont des identifiants Grist ; sinon le nom d'origine reste. `formuleElevePossible()` : faux quand le nom ou le prénom est relié par un texte fixe ou une information du déposant (aucune colonne à citer). `recalculerColonnesEleve()` : réécrit la formule dans toutes les tables de `FORMULES_CONNUES()` qui ont une colonne `Eleve` ; rend `{ faites, echecs, refus }` ; appelée par le lien « recalculer la colonne « Élève » » d'Administration › Année scolaire (propriétaire du document). Limite : si plusieurs questions sont reliées au nom, la formule ne cite que la première.
- `masquerIBAN(v)` : « FR76 •••• •••• 1234 ».
- `tiersNumero(e)` : `'1'`, `'2'`, `'3'` ou `'eleve'` : saisie de l'intendance (`Tiers_responsable`), sinon destinataire des factures indiqué dans le formulaire (`payeurForm`, rangé dans ce module depuis P117), sinon responsable 1 (ou l'élève s'il n'y a pas de responsable 1).
- `tiersDe(e)` : `{ nom, lien, tel, email, adresse, iban, banque, numero }` du tiers payeur, lus dans la base élèves ; IBAN et banque : saisie de l'intendance, sinon RIB déposé avec le formulaire (`ribForm`, rangé dans ce module depuis P117).
- `payeurForm(e)` (P117 : venue du module 28) : destinataire des factures lu dans le formulaire (`'eleve'`, `'1'`, `'2'`, `'3'` ou `null`). Utilisé par l’intendance.
- `ribForm(e, k)` (P117 : venue du module 28) : titulaire, IBAN, BIC ou banque du formulaire. Utilisé par l’intendance.
- `egalAdresse(a, b)`, `rattacherTiers(e, t, remplacer)` : rapprochent un tiers venu de l'ancienne table d'un responsable existant (ou d'un emplacement libre) et préparent les compléments de coordonnées ; les écarts sont signalés, pas remplacés (sauf `remplacer`). Utilisées seulement par `unifierIntendance`.
- `intendanceEnDouble()` : vrai si une ancienne colonne `Tiers_*` est remplie.
- `unifierIntendance()` : pour chaque ligne dont le tiers est repris (`tiersRepris`), complète la base élèves (corrections `Corrections_DM` et journal via `actionsModif`) et écrit `Tiers_responsable` ; un tiers non repris (coordonnées différentes, élève introuvable, pas d'emplacement libre) n'est recopié que dans le commentaire ; applique par paquets de 400 actions, puis supprime les colonnes obsolètes (`supprimerColonnesObsoletes`).

### Tables Grist

- `Intendance_eleves` (créée, lue, écrite, colonnes ajoutées ou supprimées) : colonnes `COLS_INT` + `Eleve` (formule). Aucune fonction de ces quatre modules n'écrit `IBAN`, `BIC`, `Banque`, `Bureau`, `Garant`, `Mandat`, `RIB`, `Lien_engagement`, `Lien_mandat`, `Lien_RIB`, `Reglement` ni `Importe_le` ; le module 24 relit `Garant`, `Mandat`, `RIB` et leurs liens comme anciennes pièces (`ANCIENNES_PIECES`). À compléter : quelle étape ou quel outil remplit IBAN, BIC, Banque et Bureau dans un document en service.
- `Corrections_DM`, `Journal_modifications` : écrites par `unifierIntendance` (via `actionsModif`).

### Points délicats

- `supprimerColonnesObsoletes` retire définitivement les colonnes `Tiers_*` et suivantes : ce n'est pas une suppression de lignes, elle ne passe ni par la corbeille ni par « ↶ Annuler ».
- `rattacherTiers` peut écrire un responsable dans un emplacement vide (nom, prénom, lien) : la base élèves est alors complétée par des corrections.
- Le nom du fichier suit son titre depuis P107 (`13_section_13_donnees_d_intendance_par.js`, anciennement « import du tableau ») ; le numéro 13 est gardé.

---

## Module 13 bis : 13_section_13b_lettres.js

**Rôle.** Mise en forme commune des lettres (P112), sortie du module 18 sans changement et placée avant le module PDF : `salutation`, `civEleve`, `civResp`, `dateLongue`, `dateLettre`, `heureFr`, `adresseLignes`, `texteRiche`. Elle sert au conseil de discipline (18), aux candidatures (19 : `civResp`, `adresseLignes`), au moteur de documents (14 bis : `texteRiche`) et au publipostage (23). Les outils des lettres d'une page (`logoEnteteLettre`, `piedLettre`, `lettreAjustee`, `tailleQuiTient`, `documentEssai`, P104) sont au moteur de documents (module 14 bis).

---

## Module 14 : 14_section_14_export_pdf_jspdf_charge.js

### Rôle

Le moteur commun de tous les PDF « en tableaux » du widget : listes, effectifs, cahiers, statistiques, pensions, examens…
Il charge à la demande les bibliothèques jsPDF et jspdf-autotable depuis le dossier `lib/` du widget, vérifiées par empreinte, applique la mise en page du modèle du document (module 14 bis) et télécharge le fichier, ou renvoie son contenu pour l’aperçu.
Les lettres (conseil de discipline, publipostage, avoirs) n’utilisent pas `exporterPDF` : elles dessinent leurs pages elles-mêmes, mais réutilisent `chargerJsPDF` et `pdfTexte`.

### Constantes et état

| Nom | Contenu |
|---|---|
| `MEP_MARGES` | Marges en mm : `etroites` 7, `normales` 10, `larges` 16. |
| `MEP_POLICE` | Coefficient de taille du texte : `petite` 0,88, `normale` 1, `grande` 1,18. |
| `MEP_RETRAIT` | Marge intérieure des cellules (mm) selon la hauteur des lignes : `compactes`, `normales`, `standard`, `aerees`, `ecriture`. |

Champs de `S` lus : `S.page` (un export lancé depuis la page `infirmerie` est tracé par `tracerConsultation`). Aucun champ créé.

### Fonctions

**Chargement des bibliothèques**

- `ADRESSE_LIB`, `ADRESSE_PUBLIQUE_LIB`, `EMPREINTES_LIB` (alpha 0.73.5) : adresse du dossier `lib/` (à côté du script quand le widget est servi par `index.html` ; sinon, dans le banc jsdom seulement, `https://juliancoline.github.io/IBR/lib/`) et empreintes sha384 des fichiers, écrites par `construire.js` (jamais à la main).
- `chargerLib(chemin, { module = false, delai = 30000 })` (remplace `chargerScript`, supprimé à l'alpha 0.73.5) : ajoute une balise `<script>` vers `lib/<chemin>` avec `integrity`, `crossorigin="anonymous"` et `referrerpolicy="no-referrer"` ; une fois par chemin et par session ; rejetée si le fichier est inaccessible, altéré (empreinte différente) ou trop lent.
- `fichierLibVerifie(chemin)` : télécharge un fichier de `lib/` avec vérification d’empreinte (`fetch` et son option `integrity`) et le renvoie en `Blob` (worker de pdf.js).
- `chargerJsPDF()` : charge `jspdf@4.2.1` puis `jspdf-autotable@5.0.9` s’ils ne sont pas déjà présents dans `window.jspdf`, puis neutralise `loadFile` et `loadImageFile` : jsPDF ne va plus chercher d’image par une adresse web. Depuis l'alpha 0.73.11, branche aussi `brancherPoliceComplete` sur chaque document créé (événement `initialized` de jsPDF).

**Police complète des PDF (alpha 0.73.11, P120)**

Les polices de base des PDF (Helvetica, Times) ne connaissent que l'alphabet d'Europe de l'Ouest. Une police complète (Noto Sans réduite, `lib/polices/noto-sans/2.015/`, quatre styles) n'est chargée **que si un PDF en a besoin** :

- `pdfAvecPolice(fabriquer)` : `fabriquer()` rend le document, sans l'enregistrer. Le PDF est d'abord fabriqué comme avant ; si un de ses textes a demandé une lettre inconnue des polices de base (compteur `_pdfBesoinPolice`, tenu par `adapterLettresPDF`), la police complète est chargée et `fabriquer()` est appelée une seconde fois. Sans telle lettre : une seule fabrication, aucune requête, le même PDF qu'avant à l'octet près. Si le chargement échoue : le premier PDF (formes simples) et l'avertissement de P46. `fabriquer` ne doit rien écrire dans Grist : elle peut être appelée deux fois. Elle doit aussi être **synchrone** (relecture de l'alpha 0.73.11) : le compteur est commun à tous les PDF, et une fabrication qui attendrait (`await`) laisserait un autre PDF fabriqué pendant ce temps compter ses lettres étrangères, d'où une seconde fabrication et la police chargée pour rien. Les lectures de modèle (`titreModele` de `pdfListeGenerale` et `pdfPlan`, `modelePDF` ailleurs) se font avant l'appel ; `t38` vérifie qu'aucune fabrication n'est `async`. Utilisée par les neuf endroits qui fabriquent un PDF : `exporterPDF`, `pdfListeGenerale` (06), `pdfPlan` (15), `pdfConvocations`, `pdfNotifications` (18), `pdfAvoirs` (21), `rendreApercuPP`, `pdfPublipostage` (23), `lettreExemple` (14 bis).
- `chargerPolicePDF({ delai })` : lit les quatre fichiers par `fichierLibVerifie` (empreinte vérifiée), dans un délai de 30 s, lit dans chacun la table des caractères (`TTFFont` de jsPDF) et garde les lettres connues des quatre (`_policePDF.couverts`). Une fois par session ; un échec n'est pas retenu (le PDF suivant retente). `FICHIERS_POLICE_COMPLETE` écrit les quatre chemins en entier, pour que `construire.js` en calcule l'empreinte.
- `brancherPoliceComplete()` (sur chaque document jsPDF) : enveloppe `text`, `getTextWidth`, `getStringUnitWidth` et `splitTextToSize` du document. Quand la police complète est prête, un texte (chaîne, ou liste de lignes) qui contient un caractère hors des polices de base (`BESOIN_POLICE_COMPLETE`) est mesuré, coupé et écrit en Noto Sans, dans le style en cours, puis la police du document est remise ; la police n'est ajoutée au document (`addFileToVFS`, `addFont`, encodage Identity-H) qu'au premier texte qui en a besoin, et jsPDF n'y intègre que les lettres utilisées (environ 25 Ko par style). Les autres textes ne changent pas. Dans les lettres en Times, les noms concernés sont donc en Noto Sans.
- `texteRiche` (module 13 bis) : un mot qui demande la police complète forme son propre morceau (avec l'espace qui le suit), mesuré et écrit avec elle ; sans police complète chargée, les morceaux sont ceux d'avant.

**Texte**

- `pdfTexte(v)` : remplace les caractères que les polices standard du PDF ne savent pas écrire (œ → oe, guillemets courbes, tirets, flèche, ✓ → « Oui », ✗ → « Non »), retire le cadenas 🔒, écrit les lettres hors Latin-1 sous leur forme simple et le signale (P46 : `adapterLettresPDF`, `signalerAdaptationsPDF`), puis retire ce qui reste hors des polices de base. Depuis l'alpha 0.73.11 (P120), une fois la police complète chargée, il garde les lettres qu'elle connaît (texte mis en forme NFC : accents réunis à leur lettre) ; seules les autres (idéogrammes, par exemple) sont encore adaptées ou retirées, et signalées. Renvoie une chaîne.

**Mise en page**

- `miseEnPage(M, { paysage, compact, bordsNets, pageParSection })` : traduit les réglages du modèle `M` (orientation, marges, police, lignes, style, parPage, colonnes, coupure, numerotation) en valeurs utilisables ; ce que le modèle ne fixe pas reprend ce que l’appelant a prévu (paysage, compact, bords nets, une section par page).
- `decouperParGroupe(sc)` : pour « Une nouvelle page à chaque classe », découpe une section qui a une fonction `separer(i)` en une section par valeur de groupe (titre complété du groupe, `griser` et `barres` décalés). Renvoie une liste de sections.

**Export**

- `exporterPDF(options)` : fabrique le PDF (depuis l'alpha 0.73.11, la création du document passe par `pdfAvecPolice`, voir « Police complète des PDF » ; lectures du modèle, messages d'état et `tracerConsultation` restent à l'extérieur, une seule fois). Options principales :
  - `modele` (clé du catalogue, module 14 bis), `nom` (nom du fichier, nettoyé), `titre`, `sousTitre` ;
  - soit `entetes`, `lignes`, `pied`, `droite` (colonnes alignées à droite), `largeurs` (mm par colonne), soit `sections` (liste de sections, voir le format ci-dessous) ;
  - `paysage`, `compact`, `bordsNets`, `pageParSection` : présentation prévue par l’appelant, que le modèle peut remplacer ;
  - `avantTableau` : `{ hauteur, dessin(doc, x, y, largeur, hauteur) }`, un graphique dessiné avant le premier tableau ;
  - `annotations` : liste de libellés (jours) ; ajoute une page « annotations des surveillants » avec une case par libellé ;
  - `apercu` : si vrai, ne télécharge pas et renvoie `{ buffer, pages }` (ArrayBuffer du PDF et nombre de pages) ; `modeleForce` : réglages non enregistrés à utiliser à la place du modèle (aperçu de la page Modèles).

  Effets : appelle `modelePDF`, `communModeles`, `varsModele`, `remplirModele`, `couleurModele`, `logosCourrier`, `paragraphesPDF` (module 14 bis) ; `etat` (« Préparation du PDF… », « PDF téléchargé ») ; `tracerConsultation(null, 'médicales', …)` si la page ouverte est l’infirmerie. Ne lit ni n’écrit aucune table directement (le modèle est lu par `modelePDF`). En cas d’erreur hors aperçu, affiche « Édition du PDF impossible : … Tu peux utiliser l’export CSV. » ; en aperçu, l’erreur est relancée.

### Format d’une section (objet passé dans `sections`)

`{ titre, entetes, lignes, pied, droite, largeurs, hauteur, note, nouvellePage, separer(i), fort, griser(ligne, colonne), barres: { col, valeurs }, gras(ligne), piedFinal }` (`gras` et `piedFinal` : P137, alpha 0.73.12 ; `gras` met une ligne en gras, `piedFinal` garde le pied seulement sous le dernier groupe quand `decouperParGroupe` découpe la section) :
`separer(i)` renvoie le groupe de la ligne i (trait entre deux groupes, épais si `fort`) ; `griser` grise une cellule ; `barres` dessine une barre proportionnelle (valeurs de 0 à 1) dans la colonne `col` ; `hauteur` impose une hauteur minimale de ligne (feuille d’émargement) ; `note` s’écrit en italique sous le tableau.

### Tables Grist

Aucune.

### Points délicats

- Le module 14 appelle des fonctions définies juste après lui (module 14 bis). C’est sans risque, car elles ne sont appelées qu’à l’exécution, une fois tout le fichier chargé.
- Le pied de page et les numéros (« Page 2 sur 5 ») sont dessinés à la fin, quand le nombre total de pages est connu.
- En deux colonnes, les sections vont par paires consécutives et seulement si la paire tient sur une page ; un nombre d’éléments par page impair est arrondi au pair supérieur.
- Lettres hors Latin-1 (ł, ş, ğ, grec, cyrillique) : depuis l'alpha 0.73.11 (P120), écrites avec la police complète, chargée à la demande ; si elle ne peut pas être chargée, forme simple et avertissement (P46). Les lettres que la police complète ne connaît pas (autres écritures) restent adaptées ou retirées, et signalées. Un nouvel endroit qui fabrique un PDF doit passer par `pdfAvecPolice`, sinon ses noms étrangers garderont les formes simples. Sa fonction de fabrication doit être synchrone (lire titres et modèles avant) et ne rien écrire dans Grist : elle peut être appelée deux fois. Défaut ancien, gardé pour que les PDF sans lettre étrangère restent identiques : un accent saisi à part de sa lettre (forme décomposée, NFD) n'est pas compté par `adapterLettresPDF` (une marque combinante n'est pas une lettre) ; sans police complète chargée, il est retiré sans avertissement (« Désirée » écrit « Desiree ») ; avec elle, le texte est d'abord remis en forme NFC.
- Les bibliothèques viennent du dossier `lib/`, publié avec le widget : un fichier remplacé sans relancer `construire.js` est refusé par le navigateur (empreinte différente) et plus aucun PDF n’est possible.

---

## Module 14 bis : 14_section_14b_moteur_de_documents.js

### Rôle

Le moteur de documents (P116), sorti sans changement du module 22, qui ne garde que la page « Modèles de documents ». Il porte le catalogue de tous les PDF du widget et leurs réglages, range ces réglages dans `Modeles_documents` (une ligne par document, plus la ligne `_commun` de la charte et les courriers `courrier:…` du publipostage) et fournit au moteur PDF (module 14) les fonctions de lecture (`modelePDF`, `optionsDoc`, `communModeles`, `varsModele`, `remplirModele`). Il contient aussi les fonctions de lettre communes (`paragraphesPDF`, `texteLettre`, `enteteCourrier`, `piedCourrier`), les lettres d’une page (P104), les données d’exemple et l’affichage d’un PDF dans la page (`pagesPDFDans`, avec pdf.js), repris par le publipostage. Il se sert de `texteRiche` (module 13 bis). Placé juste après le module 14 : les modules qui le précèdent ne l’appellent qu’à l’exécution.

### Constantes

| Nom | Contenu |
|---|---|
| `CATALOGUE_PDF` | Liste `[clé, service, nom, où le trouver, type]` des 39 documents ; type `tableau`, `special` (titre seul), `lettre` ou `avoir`. Alpha 0.73.8 (P73) : `CONDITIONS_PDF` donne à quatre documents une condition (`cahier-garcons`, `cahier-filles` : l'établissement a un internat ; `cahier-bts` : internat et classe post-bac ; `weekend` : week-ends utilisés ou réglés) ; `documentUtile(cle)`, `documentsVisibles()` : un document sans objet n'est plus listé, sauf s'il a un modèle personnalisé, s'il est ouvert ou si `S.modTous` est posé (lien « Afficher tous les documents »). `CONDITIONS_PDF`, `documentUtile` et `documentsVisibles` servent à la liste de la page : ils sont restés au module 22. |
| `COULEUR_SERVICE_PDF` | Couleur de chaque service dans la liste. |
| `GRAPHES_STATS` | Titres des graphiques de la page Statistiques, pour l’option « Graphiques à imprimer ». |
| `OUI_NON`, `OPT_ANNOT` | Choix oui/non ; option « Page d’annotations des surveillants » des cahiers d’internat. |
| `DETAILS_PDF` | Par clé : gabarit d’exemple (`ex`), réglages proposés (`multi` : éléments par page, `colonnes`, `groupes` : nouvelle page par classe), `parPageDefaut`, `options` de contenu (`k`, `l`, `choix` ou `type` liste/nombre/texte, `defaut`, `min`, `max`, `aide`). |
| `REGLAGES_MEP` | Les dix réglages de mise en page (clé, libellé, icône, condition `si`, choix, aide). |
| `COULEURS_MODELE` | Palette des en-têtes de tableau. |
| `COMMUN_DEFAUT` | Charte vide : établissement, ville, adresse, pied « {etablissement} · édité le {date_heure} », couleur `#000091`, pas d’en-tête. |
| `TEXTES_LETTRES` | Paragraphes d’origine des lettres `convocation` et `notification` : `[clé, libellé, texte]`. |
| `CHAMPS_LETTRES`, `CHAMPS_TABLEAUX`, `CHAMPS_AVOIR` | Champs `{…}` proposés sous les textes. |
| `NOMS_EX`, `SOUS_EX`, `EXEMPLES_PDF`, `AVOIR_EXEMPLE` | Données inventées et gabarits d’exemple (`liste`, `effectifs`, `fiche`, `stats`, `barres`, `courbe`, `travail`, `cahier`, `montants`, `emargement`, `manquants`). |

### Champs de `S`

- `S.modeles` : `Map` clé → `{ id, d, le, par }` (ligne de `Modeles_documents`, `d` = JSON décodé), créé par `chargerModeles`.
- Lus : `S.disc` (lettres d’exemple, logos de secours), `S.utilisateurs`, `S.moi`, `S.moiExact` (champ `{utilisateur}`), `S.eleves` (élève fictif ajouté le temps d’une lettre d’exemple).

### Fonctions

**Lecture et écriture**

- `assurerTableModeles()` : crée `Modeles_documents` si elle manque et si la structure est modifiable ; `Modifie_le` et `Modifie_par` deviennent des formules de déclenchement.
- `chargerModeles()` : lit la table, décode `Donnees`, filtre les logos (`logosSurs`). Erreur ignorée : les PDF gardent alors leur présentation d’origine.
- `modeleBrut(cle)`, `communDefaut()`, `communModeles()` : réglages d’un document ; charte = `COMMUN_DEFAUT` + fiche établissement (`ETAB`) + ligne `_commun`.
- `modelePDF(cle)` : réglages du document plus `commun`, après un chargement unique.
- `optionsDe(cle, d)`, `optionsDoc(cle)` : options de contenu avec leurs valeurs par défaut (utilisées par les modules 07, 08, 22 et 24).
- `enregistrerModele(cle, d, nom)` : ajoute ou met à jour la ligne (colonne `Donnees`), puis relit la table. `supprimerModele(cle)` : retire la ligne (« modèle d’origine »).
- `peutModifierModeles()` : Modification sur `Secretariat`, `Administration` ou `Discipline`.

**Champs, gras, puces**

- `varsModele(extra)` : valeurs des champs des tableaux (`date`, `date_longue`, `date_heure`, `annee_scolaire`, `etablissement`, `ville`, `utilisateur`). `utilisateur` : le nom de la ligne de la personne connectée dans `Utilisateurs`, trouvée depuis l'alpha 0.73.13 par `maLigneUtilisateur()` (module 17, P110 : même règle que les droits à l'ouverture), sinon son adresse exacte (`S.moiExact`), sinon vide ; un compte Lecteur, dont l'adresse n'est pas lue, a maintenant le nom de la seule ligne qu'il voit.
- `remplirModele(t, v)` : remplace `{clé}` ; une clé inconnue reste telle quelle.
- `segmentsGras(t)` : découpe `**gras**`. `paragraphesPDF(doc, texte, x, y, largeur, options)` : une ligne = un paragraphe, ligne vide = espace, « - » = puce ; renvoie l’ordonnée suivante.
- `texteLettre(modele, cle, vars)` : paragraphe enregistré, sinon celui de `TEXTES_LETTRES`.
- `couleurModele(M)` : couleur des en-têtes en RVB (document, sinon charte, sinon `#000091`).
- `logosCourrier(C)`, `piedLignes(C)` : logos et pied des courriers (charte, sinon paramètres du conseil, sinon pied par défaut) ; les logos repassent par `logosSurs` (alpha 0.73.5).
- `enteteCourrier(doc, M)`, `piedCourrier(doc, M)` : en-tête et pied des courriers (publipostage, avoirs du module 21), par `logoEnteteLettre` et `piedLettre` (P104, ci-dessous).
- `titreModele(cle, defaut, extra)` : titre des PDF à mise en page propre (modules 06 et 15).

**Sections partagées entre impression et aperçu**

- `sectionsStatistiques(chiffres, graphes, O)` : sections du PDF des statistiques selon les options (chiffres clés, barres ou nombres, graphiques exclus). Utilisée par le module 07 et par l'aperçu.
- `sectionsTravail(nomT, entetes, feuilles, parPage, O, largeurs, totaux)` : sections d’un tableau de travail avec lignes et colonnes vides. Utilisée par le module 08. P137 (alpha 0.73.12) : `totaux` facultatif (`{ sous: une ligne par classe ou null, total }`) ; le sous-total d’une classe suit ses élèves, avant les lignes vides, en gras ; le total est le pied du dernier tableau. Sans `totaux`, les sections sont celles d’avant.

**Aperçu**

- `classesEx()`, `elevesEx(n)` : classes réelles (`EFFECTIFS`) ou inventées, élèves inventés.
- `lettreExemple(cle, d, telecharger)` : dessine une convocation ou une notification avec un élève fictif et les réglages non enregistrés. Elle lève une erreur si `S.disc` manque ; en pratique `chargerDiscipline` crée toujours `S.disc` (avant de lire les tables), si bien qu’un profil sans droit sur le conseil voit la lettre avec les paramètres par défaut. Depuis l'alpha 0.73.11 (P120), la lettre est fabriquée par `pdfAvecPolice` (module 14) ; l'élève fictif (ajouté à `S.eleves`) et les réglages affichés (posés dans `S.modeles`) ne sont posés que dans la fonction de fabrication, qui est synchrone, et retirés dans son `finally` : ils ne restent jamais en place pendant le chargement de la police complète.
- `pdfExemple(cle, d, telecharger)` : PDF d’exemple de n’importe quel document (avoir → `pdfAvoirs` du module 21, lettre → `lettreExemple`, sinon `exporterPDF` en aperçu).
- `apercuPossible()` : faux dans le banc (jsdom) ou si `window.SANS_APERCU_PDF`.
- `chargerPdfJs()` : charge pdf.js 6.5.438 (version « legacy », module ES, `lib/pdfjs/6.5.438/`) par `chargerLib`, puis télécharge son worker avec vérification d’empreinte et le lance depuis un blob, une seule fois par session (`PDFWorker` partagé, passé à `getDocument`). `pagesPDFDans` donne à pdf.js une copie des octets (il les cède au worker) et libère chaque document après l’aperçu.
- `pagesPDFDans(zone, buffer, { max, encore, legende })` : dessine les premières pages d’un PDF dans des `<canvas>` ; s’arrête si `encore()` devient faux. Partagée avec le publipostage.

**Lettres d’une page (P104)**

- `logoEnteteLettre(doc, logo)` : dessine le logo d’en-tête d’une lettre et rend vrai s’il y a un logo, même illisible (`enteteCourrier` s’en sert pour placer le texte).
- `piedLettre(doc, logos, lignes)` : logos du pied à gauche et à droite, lignes centrées, liens en bleu.
- `lettreAjustee(doc, essai, tailles, dessiner)` : cherche la plus grande taille de texte qui tient sur une page (limite à 266 mm) dans un document d’essai, puis dessine la lettre. `tailleQuiTient` et `documentEssai` (P93), venus du module 18, sont à côté.
- Elles servent aux convocations et aux notifications du conseil de discipline (module 18 : `lettreDiscipline`, `lettreNotification`, `piedDiscipline`, `pdfConvocations`, `pdfNotifications`), aux courriers du publipostage (module 23, `lettreAjustee`) et aux en-têtes et pieds de `enteteCourrier` et `piedCourrier` ; les copies du pied, du logo d’en-tête et des boucles d’ajustement d’avant P104 ont disparu.

### Tables Grist

| Table | Colonnes | Créée par | Écrite par |
|---|---|---|---|
| `Modeles_documents` | `Cle`, `Nom`, `Donnees`, `Modifie_le` (`NOW()` à chaque modification), `Modifie_par` (`FORMULE_AUTEUR`) | `assurerTableModeles` (`creerTableSuivie`, module 13) | `enregistrerModele`, `supprimerModele` (appelées par les modules 19, 22 et 23) |

### Formats JSON (`Modeles_documents.Donnees`)

- Document (clé du catalogue) : `{ orientation, parPage, colonnes, coupure, marges, police, lignes, style, entete, numerotation, couleur, titre, sousTitre, avant, apres, options: { <clé d’option>: valeur }, textes: { <clé de paragraphe>: texte } }`. Seuls les réglages différents de l’origine sont gardés ; un brouillon vide supprime la ligne.
- `_commun` : `{ etablissement, ville, adresse, piedTableaux, couleur, enteteTableaux (booléen), pied: [lignes], logos: { entete, piedGauche, piedDroit: { data, w, h } } }`.
- `courrier:<id>` : voir le module 23.

### Points délicats

- `lettreExemple` remplace un instant la ligne du modèle dans `S.modeles` et ajoute un élève fictif à `S.eleves` ; tout est rétabli dans `finally`. Il ne doit y avoir aucun `await` entre l’ajout et le retrait : depuis l’alpha 0.73.11 (P120), les deux se font à l’intérieur de la fonction synchrone donnée à `pdfAvecPolice`, appelée une ou deux fois.
- Le catalogue cite des documents propres à un établissement (cahiers « Internat garçons », « Internat filles », « Pôle BTS », « Week-ends BTS ») : ils restent listés dans un autre établissement.

---

## Module 15 : 15_section_15_vie_scolaire_recapitulatif_des.js

### Rôle

Tout l’espace Vie scolaire sauf les options et les maîtres au pair : le récapitulatif des autorisations des familles, les cahiers (internats, mercredi midi, étude du soir, cahier d’étude), les présences du week-end des étudiants de BTS et leur intégration aux pensions, les plans d’internat (créateur de plans, placement des élèves, PDF) et les plans temporaires (invités, locations).
Il range la chambre et la remarque de chaque élève dans `Vie_scolaire_eleves`, les nuits de week-end dans `Weekends_BTS`, les réglages et les plans dans `Parametres_vie_scolaire`, les plans temporaires dans `Plans_temporaires`.
C’est le plus gros module de cette part ; il fournit aussi des fonctions utilisées ailleurs (`concerne`, `repAut`, `celluleAut`, `vsco`, `estInterne`, `sortieInterdite`, `nuitsNonIntegrees`, `prixNuit`) ; `estDicoJSON` et `isoJ`, qu'il portait, sont au module 02 depuis P112.

### Constantes

| Nom | Contenu |
|---|---|
| `T_VSC` | `'Vie_scolaire_eleves'`. |
| `AUT_COURTS` | Objet clé d’autorisation → libellé court de départ (alpha 0.73.8 : par clé, plus par rang) : « Présent le matin », « Présent le soir », « Sortie sans cours », « Repas mercredi midi », « Sortie mercredi AM », « Part mercredi, retour jeudi », « Majeur interlocuteur », « Activités associations », « Photos scolaires », « Droit à l’image », « Voix ». Les deux présences sont sans heure ici : `majAutorisationsForm` (module 28) leur donne l’heure de la question reliée (« Présent dès 8h » à l’établissement pilote). |
| `AUTS` | Liste d’objets `{ c, long, court, cle }` (colonne, libellé long, libellé court, clé) : les onze autorisations, plus `COL.vehicule` (« Élève véhiculé » / « Véhiculé », sans clé). |
| `AUTS_RECAP` | Autorisations dont la clé est dans `AUTS_ENTREES_SORTIES` (les sept de l’onglet « Entrées et sorties »). « associations » et « Véhiculé » n’y sont pas. |
| `AUTS_IMAGE` | Autorisations dont la clé est dans `AUTS_DROIT_IMAGE` : `photos`, `image`, `voix` (onglet « Droit à l’image »). |
| `CIBLE_AUT` | Pour chaque colonne d’autorisation : la réponse qui demande une action de la vie scolaire (`'Oui'` ou `'Non'`) et la phrase de la tuile (« doivent être présents dès 8h », « ne doivent pas sortir quand ils n’ont pas cours »…). `cibleAut(a)` renvoie `['Non', 'réponse « Non »']` pour une colonne absente. |
| `CRENEAUX_DEFAUT` | `['8h', '9h', '10h', '11h', '13h', '14h', '15h', '16h']` : colonnes de pointage du cahier d’étude. |
| `CAHIERS` | Liste `[clé, titre, description, filtre]` : `garcons`, `filles`, `bts`, `mercredi`, `etude-soir`, `etude`. Le filtre décide quels élèves inscrits entrent dans le cahier. |
| `TYPES_CASE`, `LIB_CASE`, `ICONES_DEFAUT` | Les neuf types de case d’un plan : `chambre`, `lavabos`, `toilettes`, `douches`, `lecture`, `escalier`, `aed`, `couloir`, `perso`, avec libellé et emoji par défaut. |
| `PUBLICS` | `F` (Internes filles, lycée), `G` (Internes garçons, lycée), `bts` (Étudiants de BTS), `tous` (Tous les internes). |
| `CAHIER_PUBLIC` | Lien public → cahier : `{ F: 'filles', G: 'garcons', bts: 'bts' }`. |
| `T_WE` | `'Weekends_BTS'`. |
| `T_PTMP` | `'Plans_temporaires'`. |

### État `S` créé ou lu

- Récapitulatif : `S.aOnglet` (`'es'` ou `'image'`), `S.aQ` (recherche), `S.aClasse`, `S.aRegime`, `S.aAut` (index de l’autorisation filtrée), `S.aVal` (`'Oui'`, `'Non'`, `'nr'`), `S.aTri` (`{ col, sens }`), `S.aListe` (index de la tuile ouverte ; vaut 2 au démarrage, donc la liste « Sortie sans cours » est ouverte d’office).
- Cahiers : `S.cahier` (clé du cahier ouvert, `'weekends'`, ou `null` pour l’écran de choix), `S.cQ`, `S.cClasse`, `S.cTri`, `S.esOnglet` (salle d’étude du soir affichée), `S.etudeDate`.
- Réglages : `S.etudeCreneaux`, `S.etudeSoir` (liste de listes de classes), `S.classesEncadrees`, `S.vsParamLigne` (ligne de `Parametres_vie_scolaire` pour la clé `vie_scolaire`).
- Données élèves : `S.vsco` (Map numéro de dossier → ligne de `Vie_scolaire_eleves`).
- Plans : `S.plans` (objet clé → plan), `S.plansLigne`, `S.plansIcones`, `S.iconesLigne`, `S.planCourant`, `S.planEdition` (clé du plan en cours de modification), `S.brouillonPlan` (copie modifiée, enregistrée seulement à la validation), `S.peConfSuppr`.
- Plans temporaires : `S.plansTemp` (liste triée par date décroissante), `S.planTemp` (plan ouvert), `S.ptConfSuppr`.
- Week-ends : `S.we` (Map dossier → `{ id, nuits: Set, annee: booléen, integre: Set }`), `S.weSemaine` (vendredi ISO affiché), `S.weClasse`, `S.weTrim`, `S.weFutur`.
- Lus : `S.eleves`, `S.tarifs` (`dateProlongation`, `trimestres`, `nuiteeWE`), `S.ajust` (ajustements de pension, module 12), `S.plans`.

### Fonctions principales

**Autorisations : qui est concerné**

- `finAnneeScolaire()` : date de prolongation des tarifs (`S.tarifs.dateProlongation`), sinon le 31 juillet qui suit la rentrée.
- `majeurDansAnnee(e)` : vrai si l’élève a ou aura 18 ans avant la fin de l’année scolaire ; vrai aussi si la date de naissance est illisible.
- `classesEncadrees()`, `estEncadre(e)` : classes « encadrées toute la journée » ; réglage enregistré (`S.classesEncadrees`), sinon toutes les classes dont le nom commence par « 3 e / 3ème ».
- `concerne(e, c)` : dit si la question de la colonne `c` s’applique à l’élève, d’après la règle de l’autorisation (`regleConcerne(cleAut(c))`, module 01) : `encadrees` (classes encadrées, `estEncadre`), `hors-postbac` (`estPostBac`), `hors-externes` (régime renseigné et pas externe), `majeurs` (`majeurDansAnnee`), `tous`. Sans réglage, les règles de l’établissement pilote : présences du matin et du soir pour les classes encadrées, sortie sans cours hors post-bac, repas du mercredi hors externes, élève majeur. Autorisation ajoutée ou « véhiculé » : toujours vrai.
- Alpha 0.73.8 (P56, P64) : `autDe(cle)`, `courtPresence(cle)`, `entetePresence(cle, forme)` (en-tête d’une présence : le nom saisi dans Administration › Formulaire, sinon l’heure de la question reliée ; formes `long` pour l’écran du cahier d’étude, `court` pour le PDF) ; `raisonNonConcerne(c)` (« : mineur toute l’année », « : externe », d’après la règle et non plus le rang) ; `reglagesConcerneHTML()` et `brancherReglagesConcerne()` : bloc replié « Qui est concerné par chaque autorisation » de la page des autorisations (`#a-concerne`, une liste `data-concerne` par autorisation de départ), montré avec « Vie scolaire = Modification », enregistré tout de suite par `enregistrerParamVS` ; si l’écriture échoue, la règle d’avant est remise en mémoire.
- `repAut(v, e, c)` : renvoie `'n/c'`, `'Oui'`, `'Non'` ou `''` ; `celluleAut(v, e, c)` : cellule HTML correspondante (✓, ✗, –, n/c).

**Récapitulatif**

- `vueAutorisations()` : dessine la page. Tuiles (une par autorisation de l’onglet) : nombre d’élèves concernés ayant donné la « réponse cible », nombre de sans-réponse ; un clic ouvre une liste (élève, classe, régime, téléphone du responsable 1) exportable en CSV et PDF (modèle `autorisations-liste`). Tableau complet : recherche, filtres classe, régime, autorisation et réponse, tri par clic sur l’en-tête, export CSV et PDF (modèle `autorisations`). Aucune écriture : les autorisations se modifient dans la fiche élève (module 06).

**Données de vie scolaire par élève**

- `chargerVieScolaire()` : lit `Vie_scolaire_eleves` dans `S.vsco` ; table absente ou illisible : Map vide, sans message. Chaque lecture construit sa copie à part et la pose en une fois à son arrivée (`ordreLectures`, module 02) : jusque-là `S.vsco` garde la copie précédente, deux lectures qui se chevauchent ne remplissent jamais la même copie, et une lecture partie plus tôt ne remplace pas la copie d'une lecture partie plus tard (elle est refaite). Rend la table lue, ou `null`.
- `assurerTableVieScolaire()` : crée la table (`Dossier`, `Chambre`, `Remarque`, `Eleve`) si la structure est modifiable, puis passe `Eleve` en formule (`colonneEleveCalculee`).
- `majVieScolaire(e, champs)` : crée ou met à jour la ligne de l’élève. Relit la table avant l’écriture (`chargerVieScolaire` rend la table lue, transmise comme état d’avant à `executerSuivi`, P89) ; après l’écriture, la copie en mémoire reçoit les valeurs envoyées et le numéro de ligne rendu par Grist (P86), sans relecture, seulement si l’écriture a été seule à toucher la table entre sa lecture et son retour. La table est relue comme avant dans tous les autres cas : une lecture en cours au départ, commencée ou finie pendant l’écriture (`_vscoEnLecture`, `_vscoLectures` : deux saisies rapprochées, page ouverte, « ↶ Annuler »), ligne de l’élève remplacée dans `S.vsco` entre-temps, identifiant manquant. Si la lecture d'avant écriture est restée sans réponse alors que la table existe (demande perdue, table illisible), rien n'est écrit et l'erreur le dit (`arreterSansLecture`, module 02) : d'après une copie vide, la ligne de l'élève serait créée une seconde fois. Table absente de la liste des tables (pas installée, ou masquée à ce profil) : l'écriture est tentée comme avant, sans état d'avant transmis, et le refus de Grist s'affiche. Message d’état « Enregistré : Prénom NOM ». P141 (alpha 0.73.12) : `majVieScolaire` est mise en file (`enFile(T_VSC, …)`, module 02) devant `majVieScolaireSeule`, qui fait le travail : chambre puis remarque coup sur coup pour un élève sans ligne donnent une seule ligne, les deux saisies gardées. Le cahier trié par chambre et le plan d’internat ne redessinent après l’écriture que si la même vue est encore affichée (`vueNotee`).
- `vsco(e)` : ligne de l’élève (ou `{}`) ; `telResp1(e)` : téléphone du responsable 1, sinon celui de l’élève ; `triNaturel` : tri « chambre 2 avant 10 », sans chambre en dernier.

**Cahiers**

- `estBTS(e)` (classe post-bac), `sortieInterdite(e)` (élève concerné par « sortie sans cours » et réponse Non), `creneauxEtude()`, `groupesEtudeSoir()` (salles d’étude du soir ; par défaut une seule salle avec toutes les classes de `ORDRE_CLASSES`).
- `vueCahiers()` : sans cahier choisi, écran de tuiles (six cahiers, tuile « Présences du week-end », tuile vers la page des plans). Avec un cahier : recherche, filtre de classe, tri, export CSV et PDF (modèle `cahier-<clé>`). Contenu selon le cahier :
  - internats (`garcons`, `filles`, `bts`) : champs « Chambre » et « Remarque » modifiables dans le tableau (écriture à la sortie du champ, par `majVieScolaire`) ; une chambre saisie comme un nombre seul devient « CH n » ; PDF « appel du soir » avec colonnes Lundi à Jeudi, case du mercredi grisée pour les élèves qui partent le mercredi ;
  - `mercredi` : liste simple, PDF avec colonne « Pointage » ;
  - `etude-soir` : un onglet par salle, ajout et retrait de classes (une classe ajoutée est retirée des autres salles), boutons « + Ajouter une salle » et « Supprimer la salle » (second clic de confirmation si la salle a des classes : `S.esConfSuppr`, remis à zéro quand on quitte le cahier ou la page), bouton « PDF des n études » (n = nombre de salles) qui sort toutes les salles ;
  - `etude` : date, créneaux, choix des classes encadrées (cases désactivées sans droit de modification Vie scolaire), deux tableaux (classes encadrées, élèves non autorisés à sortir) ; PDF avec une colonne par créneau.
- `enregistrerParamVS(maj, quoi)` : relit la clé `vie_scolaire` (`relireReglageVS`), remet `S.etudeCreneaux`, `S.etudeSoir`, `S.classesEncadrees`, `S.reglesConcerne` à jour (`lireParamVS`), applique `maj()` (le seul réglage changé), puis écrit `{ creneaux, etudeSoir, classesEncadrees?, concerne? }` (table `Parametres_vie_scolaire`, via `paramEcrire`) ; `concerne` n’est écrit que s’il diffère des règles de départ. Rend `true`, ou `false` après le message « Enregistrement <quoi> impossible » (`quoi` : « des créneaux » par défaut, « de la règle » pour « qui est concerné »). Alpha 0.73, lot 3 ; complété en alpha 0.73.8.

**Plans d’internat**

- `chargerPlans()` : lit les clés `plans_internat`, `plans_icones` et `vie_scolaire` (toutes trois dans `Parametres_vie_scolaire`, d’après `TABLE_PARAM`, module 17) ; ne garde que des objets JSON ; normalise chaque plan ; remplit aussi les réglages des cahiers.
- `normaliserPlan(p, cle)` : ramène un plan à la forme attendue (rangées = listes d’objets, type de case inconnu → `perso`, lits → nombre positif ou 0) ; reprend l’ancien format à deux rangées `haut` / `bas` ; donne un public par défaut d’après la clé (`filles` → F, `garcons` → G, `bts` → bts, autre → tous).
- `litsSurs(v)` : nombre de lits positif, sinon 0 (avec `estDicoJSON`, module 02).
- `casesPlan`, `chambresPlan`, `litsPlan` : cases, chambres et total de lits d’un plan.
- `cleChambre(v)` : clé de comparaison d’une chambre : premier nombre trouvé, préfixé de `bts-` si le texte contient « bts » ; sans nombre, texte normalisé. « 5 », « ch5 » et « CH 5 » désignent donc la même chambre. `cleCh(e)` : clé de la chambre de l’élève.
- `estInterne(e)` (inscrit, régime interne ou interne-externé), `mineur(e)`, `chambreLycee(e)` (chambre connue et pas `bts-`).
- `elevesPublic(pub)` : élèves d’un public. Lycée F ou G : internes du sexe voulu, hors BTS, plus les BTS placés dans une chambre du lycée. `bts` : internes BTS sans chambre au lycée. `tous` : tous les internes.
- `elevesPlan(cle)`, `btsMineurs(sx)`, `planDuPublic(pub)` (premier plan ayant ce public).
- `enregistrerPlans(cle, nouveau, { attendu, forcer })` : relit `plans_internat`, remplace (ou retire si `nouveau` est nul) le seul plan `cle`, écrit, remet `S.plans` aux plans relus. Si le plan relu diffère d’`attendu` (version du début de la modification, `S.planAttendu`), refus (`conflit`) sauf `forcer` (second clic, `S.peConfEcrase`). Les icônes sont fusionnées type par type de la même façon. Alpha 0.73, lot 3.
- `vuePlans()` : page des plans. Renvoie vers `vuePlanTemp` ou `vuePlan` si un plan est ouvert. Tuiles des plans (chambres, lits, internes sans chambre) ; création (titre, public, modèle : plan vide d’une rangée de six chambres de 4 lits et un couloir, ou copie d’un plan) ; réglage des icônes par type (enregistré sous `plans_icones`, seules les icônes différentes du défaut sont gardées) ; création d’un plan temporaire ; liste des plans temporaires.
- `vuePlan(qui)` : un plan. En consultation : cases, occupants de chaque chambre (« + Ajouter… » pour placer, ✕ pour retirer, par `majVieScolaire` sur la colonne `Chambre`), listes « Sans chambre », « Étudiants de BTS mineurs » (plans filles ou garçons), « Chambre absente du plan ». En modification : titre, public, cases (type, nom, lits, icône, déplacement, duplication, suppression), rangées (ajout, déplacement, suppression), alerte sur les noms de chambre en double dans ce plan ou un autre plan du même public. L’enregistrement remplace `S.plans[qui]` par le brouillon ; en cas d’échec, l’ancien plan est remis en mémoire.
- `pdfPlan(plan, occupants, resume)` : dessine le plan sur une page A4 paysage avec jsPDF (une bande par rangée, une case par élément, noms des occupants, « n/lits ») ; titre tiré du modèle `plan-internat` (`titreModele`, module 14 bis), lu avant la fabrication ; depuis l'alpha 0.73.11 (P120), le document est fabriqué par `pdfAvecPolice` (module 14) ; nom du fichier `Plan_<titre>.pdf`.
- `iconeCase(c)` (icône de la case, sinon réglage, sinon défaut), `libCase(c)`, `ch(nom, lits)`.

**Week-ends des étudiants de BTS**

- `jourFr(iso)` : « ven. 05/09 » (`isoJ`, date ISO `AAAA-MM-JJ`, est au module 02).
- `chargerWeekends()`, `assurerTableWeekends()` (table `Dossier`, `Nuits`, `Annee`, `Integre`, `Eleve`), `weDe(e)`. Comme `chargerVieScolaire`, chaque lecture pose sa copie de `S.we` en une fois, à son arrivée (`ordreLectures`) : les lignes d'un même élève ne se fusionnent qu'entre lignes d'une même lecture (deux lectures qui se chevauchaient se fusionnaient l'une dans l'autre, et une nuit décochée entre les deux restait cochée en mémoire).
- `majWeekend(e, fn)` : relit la table (transmise comme état d’avant, P89), applique `fn` à une copie, écrit `Nuits` et `Annee`, puis met à jour la copie en mémoire sans relire (P86 ; relecture si l’élève a plusieurs lignes, `w.fusion`, si une autre lecture était en cours au départ, a commencé ou a fini pendant l’écriture, `_weEnLecture` et `_weLectures`, si la ligne de l’élève a été remplacée entre-temps, ou si l’identifiant manque ; lecture d'avant écriture restée sans réponse alors que la table existe : rien n'est écrit, `arreterSansLecture` ; table absente : écriture tentée comme avant) ; n’envoie `Integre` que s’il a changé (la règle de colonne réserve `Integre` à l’intendance). P141 (alpha 0.73.12) : mise en file (`enFile(T_WE, …)`) devant `majWeekendSeule` : deux nuits cochées coup sur coup sont gardées toutes les deux ; la page des week-ends n’est redessinée que si elle est encore affichée (`vueNotee`).
- `vendredisAnnee()` : tous les vendredis de la rentrée à `finAnneeScolaire()`. `nuitsDuWE(v)` (remplace `samediDe`, alpha 0.73.8) : dates des nuits facturées du week-end qui commence le vendredi `v`, d’après le réglage des tarifs. `enTrimestre(iso)` : la date tombe dans un trimestre de `S.tarifs.trimestres` (sinon : vacances).
- `nuitsEleve(e)` : nuits cochées, plus, si « à l’année », toutes les nuits facturées comprises dans un trimestre. `nuitsNonIntegrees(e, avecFutur)`, `bilanNuits(e, auj)` (P83 : total, nuits passées et à venir en un seul calcul ; remplace `nuitsAVenir`), `nuitsAnneeWE()` (P83 : nuits « à l’année », gardées sous une clé de contenu : rentrée, fin d’année, nuits facturées, dates des trimestres), `dansPublic(e, pub)` (P83 : teste un élève sans refaire la liste du public d’un cahier), `prixNuit()` (`nuiteeWE` des tarifs), `etudiantsWE()` (élèves dont le régime et la classe relèvent des week-ends : `regimeWE(e) && concerneWE(e)`), `trimestreDe(iso)`.
- Public et libellés des week-ends (alpha 0.73.8, P60 et P75) : `reglagesWE(T)` (`{ classes, regimes, nuits }` lus dans les tarifs), `classeWE(c, T)`, `concerneWE(e)` (sa classe relève des week-ends : les classes cochées, sinon les classes post-bac), `regimeWE(e)` (les régimes cochés, sinon les internes) ; `tagWE(T)` (« BTS » si toutes les classes post-bac sont des BTS, « post-bac » sinon, `''` dès que des classes ou des régimes sont choisis dans Tarifs), `publicWE(T, forme)`, `motEleveWE(T)`, `nomsNuitsWE(T)`, `listeOu(l)`, `listeEt(l)`. `estBTS(e)` reste défini (classe post-bac) mais les pensions passent par `concerneWE`.
- `integrerWeekends(eleves, trim, avecFutur)` : pour chaque étudiant, ajoute les nuits non intégrées au trimestre choisi dans `Pension_ajustements` (`weekendNuits`, `weekend` = nombre × prix), marque ces nuits dans `Weekends_BTS.Integre`, ajoute une ligne à `Journal_modifications` (`Colonne: '_weekend'`, origine « Vie scolaire : intégration des week-ends »). Saute les élèves dont le trimestre est verrouillé (`fige`, module 12) et le signale. Écrit par lots de 300 actions, puis recharge pensions, week-ends et suivi.
- `annulerIntegrationWE(e, trim)` : appelée depuis la page Pensions (module 12) ; retire `weekend` et `weekendNuits` du trimestre, retire ces nuits de `Integre`, journalise « Intégration annulée », puis redessine `vuePension`.
- `vueWeekends()` : page des présences. Chiffres (estimation annuelle, nuits passées non intégrées, nuits à venir) ; bloc « À intégrer aux pensions » (avec droit de modification Intendance) ou « Nuitées en attente d’intégration par l’intendance » (sans ce droit) ; navigation de week-end en week-end ; tableau des étudiants avec « Reste à l’année », cases du vendredi et du samedi (désactivées si comptées automatiquement ou déjà intégrées) ; PDF de la feuille du week-end (modèle `weekend`).

**Plans temporaires**

- `chargerPlansTemp()`, `planTempSur(d, id)` : relit chaque ligne ; l’identifiant est celui de la ligne Grist (une clé `id` du JSON est ignorée) ; invités bornés de 0 à 300 ; plan normalisé ; placements ramenés à `{ t: 'e', d }` ou `{ t: 'i', n }`.
- `enregistrerPlanTemp(p)` : crée la table si besoin (et si la structure est modifiable), écrit ou met à jour la ligne, recharge, renvoie l’identifiant.
- `nouveauPlanTemp(base, avecEleves)` : copie du plan de base, avec ou sans les élèves actuellement placés (par numéro de dossier).
- `nomInvite(p, i)` : « Invité i » (le paramètre `p` n’est pas utilisé).
- `vuePlanTemp()` : sans plan temporaire ouvert (`S.planTemp` vide), renvoie vers `vuePlans` (la liste des plans, ou le plan d’internat ouvert) depuis l’alpha 0.73.13 (P97 ; avant : vers les cahiers). Sinon : informations (titre, date, organisme, nombre d’invités), placement d’élèves et d’invités, « Retirer tous les élèves du plan », « Placer automatiquement les invités dans les lits libres », suppression avec confirmation, PDF (réutilise `pdfPlan` avec de faux élèves dont le nom contient déjà nom et prénom). Chaque changement est enregistré aussitôt.

### Tables Grist

| Table | Créée par | Colonnes | Lue / écrite |
|---|---|---|---|
| `Vie_scolaire_eleves` | `assurerTableVieScolaire` (et installation, module 17) | `Dossier`, `Chambre`, `Remarque`, `Eleve` (formule) | lue par `chargerVieScolaire` ; écrite par `majVieScolaire` (cahiers d’internat, plans) |
| `Weekends_BTS` | `assurerTableWeekends` (et installation) | `Dossier`, `Nuits` (JSON), `Annee` (`'Oui'` ou vide), `Integre` (JSON), `Eleve` (formule) | lue par `chargerWeekends` ; écrite par `majWeekend`, `integrerWeekends`, `annulerIntegrationWE` |
| `Plans_temporaires` | `enregistrerPlanTemp` (et installation) | `Titre`, `Date` (ISO), `Base` (clé du plan d’origine), `Donnees` (JSON) | lue par `chargerPlansTemp` ; écrite et supprimée par `vuePlanTemp` |
| `Parametres_vie_scolaire` | `assurerTableParam` (module 17) | `Cle`, `Valeur` (JSON), `Modifie_le`, `Modifie_par` | clés `plans_internat`, `plans_icones`, `vie_scolaire` |
| `Pension_ajustements` | module 11 | `Dossier`, `Donnees` (JSON) | écrite par `integrerWeekends` et `annulerIntegrationWE` |
| `Journal_modifications` | module 09 | `Dossier`, `Eleve`, `Classe`, `Champ`, `Colonne`, `Ancienne_valeur`, `Nouvelle_valeur`, `Origine`, `Date_effet`, `Saisi_le` | une ligne ajoutée à chaque intégration ou annulation de week-ends |

### Formats JSON rangés dans des cellules

- `Parametres_vie_scolaire`, clé `plans_internat` : `{ "<clé>": { "titre": "…", "public": "F" | "G" | "bts" | "tous", "rangees": [ [ case, … ], … ] }, … }`. Clé d’un nouveau plan : `p` suivi de l’heure en base 36 ; les anciens plans gardent `filles`, `garcons`, `bts`. Une case : `{ "t": "chambre", "nom": "CH 1", "lits": 4 }`, `{ "t": "couloir", "nom"?: "…" }`, `{ "t": "perso", "nom": "…" }`, `{ "t": "<type>", "icone"?: "🚿" }`. Ancien format repris : `haut` et `bas` au lieu de `rangees`.
- Clé `plans_icones` : `{ "<type de case>": "<emoji>" }`, seulement pour les icônes changées.
- Clé `vie_scolaire` : `{ "creneaux": ["8h", …] | null, "etudeSoir": [["classe", …], …] | null, "classesEncadrees"?: ["classe", …], "concerne"?: { "<clé d’autorisation>": "tous" | "encadrees" | "hors-postbac" | "hors-externes" | "majeurs" } }` (`concerne` : alpha 0.73.8, seulement les règles différentes de celles de départ).
- `Weekends_BTS.Nuits` et `.Integre` : listes triées de dates ISO (`"2026-09-04"`), vendredis et samedis (et dimanches, si le réglage des tarifs les facture).
- `Plans_temporaires.Donnees` : `{ "titre", "dateIso", "base", "organisme", "invites": n, "plan": { …même forme qu’un plan… }, "placements": { "<cleChambre>": [ { "t": "e", "d": "<numéro de dossier>" } | { "t": "i", "n": <numéro d’invité> } ] } }`. Les placements sont rangés par clé de chambre (`cleChambre`), pas par nom affiché.
- `Pension_ajustements.Donnees` (complété, pas remplacé) : `{ "<nom du trimestre>": { …, "weekendNuits": ["AAAA-MM-JJ", …], "weekend": <montant> } }`.

### Points délicats

- `AUTS`, `AUTS_RECAP`, `AUTS_IMAGE` et `CIBLE_AUT` sont réécrits en place par le module 28 (`majAutorisationsForm`) d’après le formulaire relié : autorisations absentes retirées, renommées, ajoutées (catégorie « image » ou non), véhicule facultatif. Il faut donc garder ces listes modifiables (`splice`) et ne jamais les réaffecter.
- Depuis l’alpha 0.73.8, plus rien ne suppose l’ordre des onze autorisations du module 01 : `AUT_COURTS`, `CIBLE_AUT`, `concerne` et les cahiers passent par la clé (`colAut`, `cleAut`).
- Les règles de `concerne` sont réglables à l’écran depuis l’alpha 0.73.8 (bloc « Qui est concerné »), avec celles de l’établissement pilote pour valeurs de départ. Limite : le réglage est dans `Parametres_vie_scolaire` ; un profil qui ne lit pas cette table (publipostage, tableaux de travail) applique les règles de départ. `chargerPlans` est inscrit pour les pages `autorisations`, `tableaux`, `editeur`, `tableau` et `publipostage` de `PAGE_CHARGE` pour que le réglage soit lu avant l’affichage.
- `majVieScolaire` et `majWeekend` relisent toute la table avant chaque écriture : cela limite le risque de créer une seconde ligne pour un élève dont un autre poste vient de créer la ligne, ou de perdre des nuits cochées entre-temps. Depuis P86 et P89, c'est la seule lecture d'une case modifiée (trois avant) : elle sert aussi d'état d'avant pour « ↶ Annuler », et la copie en mémoire est mise à jour sans relecture. Deux saisies qui se chevauchent (la seconde part avant le retour de la première) relisent la table après l'écriture, comme avant : une mise à jour locale faite sur une ligne que l'autre lecture a remplacée serait perdue (`banc/t36_rapidite_fin.js`, réponses de Grist retardées). Depuis l’alpha 0.73.12 (P141), deux saisies de la même session sur la même table ne se chevauchent plus (file) ; une demande sans réponse pendant 20 secondes laisse partir la suivante, avec un message : si la première arrive enfin, elle peut écrire après la seconde.
- La suppression d’un plan ne vide pas les chambres des élèves (`Vie_scolaire_eleves` garde la valeur) ; les élèves dont la chambre n’existe plus dans aucun plan du même public apparaissent dans « Chambre absente du plan ».
- Deux plans du même public partagent les mêmes élèves : un élève placé dans une chambre d’un autre plan du même public n’est pas « hors plan ». Des noms de chambre identiques (au sens de `cleChambre`) dans deux plans du même public rendent les élèves indiscernables ; l’écran de modification le signale.
- `vueCahiers` redirige vers la page des plans si `S.cahier` commence par « plan » (reprise d’anciennes versions où les plans étaient des cahiers).
- `integrerWeekends` écrit dans trois tables : `Pension_ajustements` (règle proposée : Intendance en Modification), `Weekends_BTS` dont la colonne `Integre` (règle de colonne : Intendance en Modification ; les lignes elles-mêmes acceptent Vie scolaire ou Intendance en Modification, mais une ligne déjà intégrée ne se crée ni ne se supprime qu’avec Intendance en Modification) et `Journal_modifications` (création ouverte à Élèves, Vie scolaire ou Intendance en Modification). D’après les règles du module 17, le seul droit Intendance en Modification suffit donc ; l’écran ne montre d’ailleurs le bloc d’intégration qu’avec `peutModifier('Intendance')`. Les écritures partent en un seul appel par tranche de 300 actions : un refus de Grist annule toute la tranche.
- Trimestres des week-ends (P97, alpha 0.73.13, décision du 8 décembre 2026) : `trimestresWE()` rend les trimestres des tarifs (`S.tarifs.trimestres`), ou, si les tarifs ne sont pas lus ou si leur liste manque ou est vide, ceux de départ de `tarifsNeutres()` (module 11 : T1 de la date de rentrée au 18 décembre, T2 du 4 janvier au 31 mars, T3 du 1er avril au 30 juin), le secours que `enTrimestre` et `trimestreDe` prenaient déjà sans tarifs. `vueWeekends`, `trimestreDe`, `enTrimestre` et `nuitsAnneeWE` (clé de la mémoire comprise) passent par lui. Jusqu’à l’alpha 0.73.12, `vueWeekends` lisait `S.tarifs.trimestres` sans secours et ne s’ouvrait pas quand la liste manquait. Dans le cas courant (trimestres présents), la page est identique.
- Les salles d’étude du soir (`S.etudeSoir`) ne s’écrivent que par `majSalles` dans `vueCahiers`, qui déplace des classes entre salles, ajoute une salle (« + Ajouter une salle ») ou en supprime une (« Supprimer la salle » : ses classes vont dans la première salle restante). Sans réglage enregistré, `groupesEtudeSoir()` renvoie une seule salle (toutes les classes). Le bouton d’impression s’intitule « PDF des n études », ou « PDF de l’étude » avec une seule salle.
- Les données personnelles rangées par ce module dans `Plans_temporaires` (numéros de dossier dans `Donnees.placements`) ne sont pas dans `TABLES_PAR_DOSSIER` (module 20) : la purge des « élèves qui ne sont plus dans Démarche Numérique » de l’onglet « Données et RGPD » ne les touche pas. `Vie_scolaire_eleves` et `Weekends_BTS`, elles, y sont.
- Le titre par défaut d’un plan créé sans titre est « Plan sans titre » (« Nouveau plan » auparavant). Les tuiles `[data-plan]` et `[data-plan-temp]` figurent dans `BOUTONS_NAVIGATION` (module 20) : `verrouillerLecture` ne les grise jamais, quel que soit le titre du plan.
- Code mort retiré en alpha 0.73.10 (P97) : le filtre `r => r.length || true` de `normaliserPlan`, qui gardait toujours tout, le paramètre inutile de `nomInvite` (désormais `nomInvite(i)`) et `S.plansAvant`, que rien ne lisait ni n’écrivait.
- En consultation seule, `verrouillerLecture` (module 20) laisse actifs `#etude-date` et `#etude-creneaux` (liste `FILTRES_LECTURE`) : changer les créneaux tente une écriture qui échoue (« Enregistrement des créneaux impossible »), mais les créneaux restent appliqués au PDF de la session.
- `vueWeekends`, `vuePlan` et `vuePlanTemp` ne sont pas enveloppées par `avecProfil` (module 29 bis) : quand elles se redessinent elles-mêmes, le bandeau « Consultation seule » disparaît (le verrouillage des champs, lui, est refait par la surveillance de la page, `surveillerVue`, module 04).
- À compléter : la manière dont l’établissement attribue les chambres et organise l’internat du pôle BTS n’est pas décrite dans le code.

---

## Module 16 : 16_section_16_options_meme_principe_que.js

### Rôle

Une seule page, « Options », construite comme le récapitulatif des autorisations : une tuile par option (ou par langue vivante), un clic affiche la liste des élèves, puis un tableau complet élève par élève.
Lecture seule : aucune table n’est écrite. Les données viennent du dossier d’inscription (`COL.options`, `COL.lv`), corrigées le cas échéant par le module 09.
Exports CSV et PDF.

### Constantes et état

- `OPTIONS` (module 01, rempli par le référentiel enregistré ou détecté, module 20) : liste `[clé, libellé]`.
- `S.oOnglet` (`'options'` ou `'lv'`), `S.oListe` (clé de la tuile ouverte, `'__sans'` pour « Sans option » / « Sans langue renseignée »), `S.oClasse`, `S.oRegime`, `S.oQ` (recherche).

### Fonctions

- `vueOptions()` : calcule les élèves inscrits filtrés par classe et régime ; construit les tuiles (une par option de `OPTIONS`, ou une par langue vivante trouvée dans les dossiers, plus une tuile « sans ») ; affiche la liste de la tuile ouverte (CSV, PDF modèle `option`, « Fermer ») et le tableau complet (recherche, CSV, PDF modèle `options`). Un clic sur un élève ouvre sa fiche sur l’onglet « scolarite » (`ouvrirFiche`, module 04).
- Fonctions internes : `aOption(e, k)` (l’option est trouvée dans le texte des options de l’élève), `ligneEleve`, `ligneX` (ligne d’export), `re` (rebranche un filtre).

### Tables Grist

Aucune table créée ni écrite. Lit seulement l’état déjà chargé (`S.eleves`). Le chargeur déclaré pour la page (`chargerVieScolaire`, module 20) n’est pas utilisé par ce module.

### Points délicats

- `aOption` cherche la clé de l’option comme une sous-chaîne du texte saisi (`includes`) : une clé contenue dans le libellé d’une autre option compterait l’élève dans les deux.
- L’onglet « Langues vivantes » prend les valeurs telles qu’elles sont écrites dans les dossiers : deux orthographes d’une même langue font deux tuiles.

---

## Module 17 : 17_section_17_profils_droits_et_administration.js

**Rôle.** Définit les domaines de droits, les profils de départ et la correspondance page → domaine ; reconnaît la personne connectée et calcule ses droits (`S.droits`). Crée les tables du widget (installation) et porte la liste des règles de permissions avancées à saisir dans Grist (`REGLES`). Dessine la page « Administration » (cadre, onglets Installation, Utilisateurs, Profils et droits, Règles Grist) et la page « Mon accès ».

Principe écrit en tête du module : la sécurité est assurée par les permissions avancées de Grist, côté serveur. Les règles lisent les droits dans la table `Utilisateurs` (propriété d'utilisateur « Acces »), elle-même alimentée par `Droits_profils`. Le widget se contente de masquer ce que le profil n'ouvre pas.

### Constantes et état

| Nom | Contenu |
|---|---|
| `T_USR`, `T_DRT`, `T_CNX`, `T_PGEN`, `T_PVS` | `Utilisateurs`, `Droits_profils`, `Connexions`, `Parametres_generaux`, `Parametres_vie_scolaire` |
| `T_CORB`, `T_JACC` | `Corbeille`, `Journal_acces` (créées et utilisées par le module 20) |
| `DOMAINES` | 16 triplets `[identifiant, libellé, ce qu'il ouvre]` : `Eleves`, `Donnees_bancaires`, `Donnees_medicales`, `Besoins_particuliers` (« Besoins particuliers », alpha 0.73.3), `Donnees_familiales` (« Situation familiale et pièces », alpha 0.73.3), `Fregata`, `Intendance`, `Vie_scolaire`, `Statistiques`, `Tableaux`, `Journal`, `Discipline`, `Secretariat`, `Dossier_scolaire`, `Infirmerie`, `Administration` |
| `NIVEAUX` | `['Aucun', 'Lecture', 'Modification']` |
| `tous(n)` | Objet donnant le niveau `n` à tous les domaines |
| `PROFILS_DEFAUT` | Droits de départ des 8 profils : Administrateur, Infirmier, CPE, Direction, Intendance, Vie scolaire, Secrétariat, Enseignant (tableau au chapitre « Modèle de sécurité »). `Besoins_particuliers` et `Donnees_familiales` n'y valent jamais que `Lecture` ou `Aucun` : ces domaines protègent des colonnes en lecture, `Modification` n'y ajoute rien |
| `DOMAINE_PAGE` | Page du widget → domaine qui l'ouvre (`eleves` → `Eleves`, `pension` et `tarifs` → `Intendance`, `dossier` et `examens` → `Dossier_scolaire`, `admin` → `Administration`…). Une page absente de cette liste (`menu`, `aide`, `acces`, `corbeille`, `premiers`) est ouverte à tous |
| `TABLE_PARAM` | Clé de réglage → table qui la range (voir plus bas) |
| `R_(d)`, `M_(d)` | Fabriquent les deux conditions de règle d'un domaine : « pas au moins Lecture » et « pas Modification » |
| `COLS_BANCAIRES`, `COLS_MEDICALES` | Colonnes sensibles du formulaire de l'établissement pilote (RIB, IBAN, BIC ; antécédents, allergies, traitement, vaccinations, document du PPS). Servent de valeur de départ aux règles de colonnes et de colonnes protégées par défaut au module 28 ; seule `COLS_MEDICALES` est relue ailleurs, par `pdfFiche` (module 06 depuis P118) et `tracerAffichage` (module 20) |
| `COLS_BESOINS`, `COLS_FAMILIALES` | Alpha 0.73.3, formulaire pilote : PAP, début du PAP, PAI, PPS, début du PPS, aménagement d'épreuve déjà obtenu ; situation familiale des responsables 1 à 3 |
| `FAMILLES_PROT` | Les quatre familles de colonnes protégées, `[clé, domaine, titre, « aucune question … », ce qu'elle couvre]` : `medicales` (`Donnees_medicales`), `bancaires` (`Donnees_bancaires`), `besoins` (`Besoins_particuliers`), `familiales` (`Donnees_familiales`). Dérivées : `CLES_PROT`, `DOMAINE_PROT`, `TITRE_PROT`, `COLS_DEFAUT_PROT` |
| `PRIORITE_PROT` | `['bancaires', 'medicales', 'familiales', 'besoins']` : famille retenue quand une colonne est reconnue dans plusieurs (Grist refuse une colonne dans deux règles de colonnes d'une table) |
| `PROFILS_MEDICAUX`, `PROFILS_BESOINS`, `PROFILS_FAMILIAUX` | Profils que l'établissement autorise à lire les données médicales, les besoins particuliers, la situation familiale et les pièces (décisions du 2 et du 3 décembre 2026) ; lus par `alertesMedicales` |
| `MSG_COMPLETER`, `domainesAbsentsBloc(b)`, `libellesDomaines(L)` | Alpha 0.73.3 : message « Compléter l'installation » et domaines sans colonne qu'un bloc de `REGLES` lit |
| `FORMULE_PROPRIETAIRE` | `user.Access in [OWNER]` : ligne que Grist ajoute lui-même, tolérée par la vérification |
| `EDITE_ELEVES` | Condition « ni Élèves, ni Vie scolaire, ni Intendance en Modification » |
| `REGLES` | Liste des blocs de règles attendus (voir plus bas) |

Champs de `S` créés ou tenus à jour par ce module :

| Champ | Sens |
|---|---|
| `S.moiExact`, `S.moi` | Adresse du compte telle que Grist la connaît (majuscules comprises), et la même en minuscules |
| `S.droits` | Objet domaine → niveau ; `null` tant que les profils ne sont pas installés |
| `S.profil` | Nom du profil, ou un état : « profils non installés », « aucun utilisateur déclaré », « compte non déclaré », « propriétaire (à déclarer dans Utilisateurs) », « aucun profil » |
| `S.profilsActifs` | Vrai dès que la table `Utilisateurs` est en service |
| `S.utilisateurs`, `S.droitsProfils` | Lignes lisibles de `Utilisateurs` et de `Droits_profils` |
| `S.proprio` | Vrai si le compte lit le contenu des règles (ce que Grist réserve au propriétaire) ; `undefined` tant que ce n'est pas vérifié |
| `S.domainesAbsents` | Alpha 0.73.3 : domaines de `DOMAINES` sans colonne dans `Droits_profils` ou `Utilisateurs` (calculé par `chargerProfil` d'après les colonnes relues). Non vide après une mise à jour qui ajoute un domaine, tant que « Compléter l'installation » n'est pas fait |
| `S.installation` | Vrai pendant `preparerDocument` : autorise la création de tables |
| `S.adminOnglet` | Onglet ouvert de la page Administration |

Champs de `S` lus : `S.colonnesSource`, `S.classes` (pastilles d'alerte des onglets), `S._restauration` (module 17 bis), `S.classesBrouillon` et `S.regimesBrouillon` (remis à zéro à chaque changement d'onglet).

Mémoire du navigateur : clé `gestion-eleves:moi` (adresse exacte du compte), écrite et relue par `identifier`.

### Fonctions

**Droits**

- `niveau(d)` : renvoie le niveau du domaine `d`. Si `S.droits` est `null` ou si le domaine y manque, renvoie `Modification` (tout est ouvert tant que les profils ne sont pas installés).
- `peutVoir(page)` : vrai si la page n'a pas de domaine ou si le niveau n'est pas `Aucun`. Utilisée par `aller` (module 04), l'accueil et la barre.
- `peutModifier(d)` : vrai si le niveau est `Modification`.
- `erreurSi(domaine, msg)` : affiche l'erreur seulement si le domaine est ouvert au profil (évite de signaler une table que le profil n'a pas à lire).
- `alertesMedicales(p)` : avertissements de l'onglet Profils et droits pour un profil `p` : « Données médicales » ouvert hors de `PROFILS_MEDICAUX`, et pour l'Administrateur (réglage de départ conservé mais signalé, constat 47) ; depuis l'alpha 0.73.3, « Besoins particuliers » ouvert hors de `PROFILS_BESOINS`, « Situation familiale et pièces » hors de `PROFILS_FAMILIAUX`.

**Réglages rangés par clé**

- `paramLire(cle)` : lit la table de `TABLE_PARAM[cle]` en entier et cherche la ligne `Cle = cle`. Il n'y a plus de secours dans `Pension_parametres` (la liste vide `ANCIENNES_CLES_PARAM` est supprimée en alpha 0.73.10, P97) : une clé absente de sa table renvoie `valeur: null` (d'après le commentaire du code : `Pension_parametres` s'écrit avec le seul droit Intendance, elle ne doit fournir aucun autre réglage). Renvoie `{ ligne, valeur, lignes, echec }` (`ligne` vaut `null` quand la clé est absente ; `lignes` : toutes les lignes de la table cible, que `chargerAnnee` réutilise ; `echec`, depuis l'alpha 0.73.11 : `true` si la table existe mais que sa lecture a échoué, `lignes` est alors vide sans que la table le soit : seul `chargerMessagerie` s'en sert). Table absente ou refusée → `valeur: null` ; seule une erreur de `listerTables` remonte à l'appelant.
- `assurerTableParam(t)` : crée la table `t` (`Cle`, `Valeur`, `Modifie_le`, `Modifie_par`) si `structureModifiable()` le permet et qu'elle manque, puis pose les deux formules de déclenchement (date et auteur, erreurs ignorées).
- `paramEcrire(cle, valeur, ligne)` : s'assure de la table, retrouve la ligne si elle n'est pas fournie (P89 : la table qu'il vient de lire pour cela est transmise à `executerSuivi` comme état d'avant, `opts.avant`), puis `UpdateRecord` ou `AddRecord`. `valeur` est un texte (JSON) préparé par l'appelant.

**Qui est connecté**

- `identifier()` : sans effet si `S.moiExact` est déjà connu. Sinon : si l'adresse gardée par le navigateur est la seule visible dans `Connexions` et correspond à la seule ligne visible de `Utilisateurs`, la personne est reconnue sans écriture. Sinon une ligne vide est ajoutée à `Connexions` (Grist y écrit l'adresse et la date), relue pour connaître l'adresse exacte, puis les anciennes lignes de la même adresse sont supprimées. Toute erreur est avalée (lecteur seul, table absente) : `S.moi` reste `null`.
- `chargerProfil()` : relit `Droits_profils`, appelle `identifier`, relit `Utilisateurs`, puis fixe `S.profil`, `S.profilsActifs` et `S.droits`. Cas traités dans l'ordre :
  1. pas de table `Utilisateurs` → « profils non installés », `S.droits` reste `null` ;
  2. aucune ligne visible et `Droits_profils` lisible → installation en cours, tout reste ouvert ;
  3. aucune ligne visible et `Droits_profils` illisible → « compte non déclaré », tous les domaines à `Aucun` ;
  4. ligne trouvée par l'adresse, ou seule ligne visible → droits du profil (depuis l'alpha 0.73.13, la ligne est donnée par `maLigneUtilisateur()`, voir plus bas) ;
  5. aucune ligne à son adresse mais règles lisibles (`etatRegles().complet`) → propriétaire, droits du profil Administrateur de départ ;
  6. sinon « compte non déclaré ».
  Pour chaque domaine, la valeur vient de la ligne `Utilisateurs` (colonne calculée), sinon de `Droits_profils`, sinon de `PROFILS_DEFAUT`, sinon `Aucun`. Depuis l'alpha 0.73.3, `chargerProfil` garde la liste des colonnes relues des deux tables et en déduit `S.domainesAbsents` : le widget applique alors `PROFILS_DEFAUT`, alors que la règle de Grist trouve `user.Acces.<domaine>` vide et ferme ses colonnes.
  Depuis l'alpha 0.73, le module 30 remplace `chargerProfil` par une enveloppe qui ferme les cas restés ouverts (voir le module 30) : la description ci-dessus est celle de la fonction d'origine.

**Installation**

- `preparerDocument(emailAdmin)` : appelée par le bouton d'installation (ici et dans les premiers pas guidés, module 29). Dans l'ordre :
  1. crée `Droits_profils` et la remplit avec `PROFILS_DEFAUT` ; si elle existe, ajoute les colonnes des domaines apparus depuis et leur valeur de départ ;
  2. ajoute à `Utilisateurs` les colonnes de domaines manquantes, ou crée la table avec une colonne calculée par domaine (`Droits_profils.lookupOne(Profil=$Profil).<domaine> or "Aucun"`) ;
  3. crée `Connexions` (formules `user.Email` et `NOW()`) ;
  4. crée `Parametres_generaux` et `Parametres_vie_scolaire` ;
  5. appelle les fonctions de création des autres modules : `assurerTablesSuivi`, `assurerTablesPension`, `assurerTableIntendance`, `assurerTableVerrous`, `assurerTableVieScolaire`, `assurerTableWeekends`, `creerTablesSiBesoin`, `assurerTablesDiscipline`, `assurerTablesCandInf`, `assurerTablesV48`, `assurerTableAvoirs`, `assurerTableModeles`, `assurerTableDossier`, `assurerTableNotes` ;
  6. crée `Plans_temporaires` si elle manque, et `Fregata_import` vide (colonnes `Nom`, `Date_naiss`, `Importe_le`, `Fichier`) pour que sa règle puisse être posée avant le premier import ;
  7. déplace hors de `Pension_parametres` les réglages dont `TABLE_PARAM` désigne une autre table, **seulement vers une table que cette installation vient de créer** (copie si la cible ne l'a pas déjà, puis suppression des lignes déplacées) ; d'après le commentaire du code, `Pension_parametres` s'écrit avec le seul droit Intendance et ne doit pas compléter une table de réglages existante ; les lignes non reprises restent où elles sont, et plus aucun écran ne les lit ;
  8. inscrit l'installateur dans `Utilisateurs` avec le profil Administrateur, en préférant l'adresse exacte connue de Grist à l'adresse saisie quand elles ne diffèrent que par les majuscules ; corrige la casse d'une ligne existante.

**État des règles**

- `etatRegles()` : lit `_grist_ACLResources` et `_grist_ACLRules`. Renvoie `{ tables, attribut, lisible, complet }` : tables qui ont au moins une règle citant `user.Acces.`, présence de la propriété « Acces », lecture réussie, contenu réellement lisible. D'après le commentaire du code, Grist vide le contenu des règles pour un compte qui n'est pas propriétaire : `complet` sert donc à reconnaître le propriétaire.
- `structureModifiable()` : vrai tant que les profils ne sont pas actifs ou pendant l'installation ; ensuite vrai seulement pour le propriétaire (`S.proprio`, calculé une fois). Appelée par toutes les fonctions `assurer…` des autres modules avant de créer une table ou une colonne.

**Pages**

- `vueAdmin()` : dessine la page Administration. Lit la liste des tables à chaque affichage ; depuis P79, les deux tables des règles de Grist ne sont lues que pour les onglets Installation et Règles Grist, une seule fois (`lireTablesRegles()`, dont la lecture est passée à `etatRegles(lu)` puis à `verifierRegles(lu)`). Dessine elle-même les onglets `installation`, `utilisateurs`, `profils` et `regles` ; délègue les autres à `ongletDemarrage`, `ongletAnnee`, `ongletClasses`, `ongletRegimes`, `ongletSynchro`, `ongletDonnees` (module 17 bis) et `ongletFormulaire` (module 28), puis appelle leurs fonctions `brancher…`. Onglet de départ : `demarrage` tant que `ETAB.termine` est faux, sinon `utilisateurs` (profils actifs) ou `installation`. Écritures : `Utilisateurs` (ajout, ajout en série, modification d'un champ, retrait, correction d'adresse), `Droits_profils` (niveau, ajout, suppression d'un profil sans utilisateur). Après chaque écriture : `chargerProfil()` puis nouvel affichage. Le profil Administrateur ne peut pas perdre `Administration = Modification`. L'onglet `regles` appelle `verifierRegles` et `rapportRegles` (module 20) et affiche chaque bloc de `REGLES` avec un bouton « Copier » (presse-papiers). Depuis l'alpha 0.73.3, quand `S.domainesAbsents` n'est pas vide : cadre rouge « Installation à compléter » en tête des onglets Installation, Profils et droits et Règles Grist ; `Droits_profils` et `Utilisateurs` « présente, colonnes de droits à ajouter » ; cases « à installer » grisées dans la grille des droits ; bloc de règles qui lit un domaine absent remplacé par « à saisir plus tard » (`domainesAbsentsBloc`). La note sous la grille nomme les quatre domaines qui protègent des colonnes.
- Service des notes d'un profil (alpha 0.73.8, P67) : `DOMAINES_SERVICE_NOTES` (domaine → service), `serviceNotesDeduit(droits)` (service du premier domaine en « Modification »), `serviceNotesRegle(profil, reglage)` (réglage enregistré, clé `services_notes` : `{ nom du profil : service }`), `servicesNotesAuto(profil, droits)` (service du profil de départ, sinon service déduit), `servicesNotesDuProfil(profil, droits)` (réglage, sinon automatique). L'onglet « Profils et droits » porte sous le tableau une ligne « Service des notes » (`data-svc-notes`), modifiable avec « Administration = Modification » ; « Automatique » retire le réglage. Lu par `mesServicesNotes` (module 26).
- `installerDocument` crée la table d'import FREGATA vide avec les en-têtes de `EF` (module 09) : `colSaisie(idCol(EF.nom))`, `colSaisie(idCol(EF.naissance))`, mêmes colonnes « Nom » et « Date_naiss » qu'avant. Les exemples d'adresses de la page (`#adm-email`, `#nv-email`, `#nv-lot`) viennent de `exempleAdresse` (module 10).
- `adresseComparable(v)`, `maLigneUtilisateur(utilisateurs = S.utilisateurs, moi = S.moi)` (P110, alpha 0.73.13, décision du 8 décembre 2026) : **la seule règle** qui retrouve la ligne de la personne connectée dans `Utilisateurs`. Adresses comparées sans les espaces autour ni les majuscules (`adresseComparable`) ; une adresse vide ne correspond à personne ; quand l'adresse de la personne est connue, seule la ligne de la même adresse est la sienne (jamais la seule ligne visible d'une autre adresse, ni une ligne sans adresse) ; quand elle n'a pas pu être lue (rôle Lecteur) et qu'une seule ligne est visible, c'est la sienne (les règles Grist ne montrent à un compte sans droit d'administration que sa ligne). C'est la règle qui décidait déjà des droits à l'ouverture, `chargerProfil` et son contrôle du module 30 (`chargerProfilControle`, inchangé) pris ensemble. Utilisée par `chargerProfil`, `vueAdmin` (encadré « ton adresse est enregistrée… » et « Corriger », proposé seulement pour la même adresse écrite autrement ; mention « toi » ; confirmation avant de retirer sa propre ligne), `vueAcces` et `varsModele` (champ `{utilisateur}`, module 14 bis). Jusqu'à l'alpha 0.73.12, ces endroits suivaient trois règles un peu différentes (adresse coupée ou non, utilisateur unique, adresse vide) et ne s'accordaient pas dans cinq des huit cas essayés par `t40` ; les droits sont identiques pour les dix comptes du banc.
- `vueAcces()` : page « Mon accès ». Recharge le profil, puis tente de lire, en même temps depuis P79 (`Promise.all`, ordre du tableau gardé), chaque table de la liste `aTester` (depuis l'alpha 0.73.3, `Demarche_<n>_dossiers` y est attendue avec le domaine Administration) et compare le résultat (lisible, refusée, masquée, absente) à ce que le profil devrait obtenir. Signale les écarts avec une explication. Ne modifie rien.

**Outils de l’administration** (P115 : venus du module 19)

- `incoherences(p)` : messages quand un droit est ouvert mais inutile sans un autre (Élèves à Aucun ; Infirmerie sans Données médicales). Utilisée par l’administration (module 17).
- `confirmerAuto(b)` : premier clic transforme le bouton en « Confirmer ? » (se retirer soi-même).

### La liste `REGLES`

Chaque bloc : `{ tables, colonnes?, protege?, regles, note?, vide? }`. `regles` est une liste de `[condition, lettres]` : les lettres (R lire, C créer, U modifier, D supprimer) sont à passer en rouge quand la condition est vraie. Un troisième élément `'autoriser'` met les lettres en vert ; l'affichage (`vueAdmin`) et la vérification (`droitsAttendus`, module 20) le comprennent, et un seul bloc l'emploie : la règle de colonnes `Archive_le`, `Signale_le`, `Signale_a` du journal (le constat de P97, « jamais employé », était donc inexact : ce type est gardé). `protege` (`bancaires`, `medicales`, et depuis l'alpha 0.73.3 `besoins`, `familiales`) marque les quatre blocs de colonnes que le module 28 recalcule d'après le formulaire relié (`colonnes`, et `vide` quand la liste est vide : le bloc est alors ni affiché ni vérifié). Le détail des conditions est dans le tableau du chapitre « Modèle de sécurité » ; en résumé (état du 3 décembre 2026) :

| Tables | Ce qui est refusé (ou permis, en vert) |
|---|---|
| `Utilisateurs` | R sur la ligne d'un autre sans Administration ≥ Lecture ; C U D sans Administration = Modification |
| `Droits_profils` | R sans Administration ≥ Lecture ; C U D sans Administration = Modification |
| `Connexions` | R sur la ligne d'un autre sans Administration ≥ Lecture ; U à qui n'est pas propriétaire ; C D sur la ligne d'un autre sans Administration = Modification |
| `Demarche_<n>_champs`, `_demandeurs`, `Sync_metadata` | R sans Élèves ≥ Lecture ; C U D à qui n'est pas propriétaire |
| `Demarche_<n>_dossiers`, `_instructeurs` | R sans Administration ≥ Lecture (alpha 0.73.3) ; C U D à qui n'est pas propriétaire |
| `Demarche_<n>_champs`, colonnes bancaires | R sans Données bancaires ≥ Lecture |
| `Demarche_<n>_champs`, colonnes médicales | R sans Données médicales ≥ Lecture |
| `Demarche_<n>_champs`, colonnes des besoins particuliers | R sans Besoins particuliers ≥ Lecture (alpha 0.73.3) |
| `Demarche_<n>_champs`, colonnes de la situation familiale et des pièces | R sans Situation familiale et pièces ≥ Lecture (alpha 0.73.3) |
| `Corrections_DM` | R sans Élèves ≥ Lecture ; C U D si ni Élèves, ni Vie scolaire, ni Intendance n'est en Modification ; C U D des colonnes `_statut`, `_date_sortie`, `_motif_sortie`, `_date_arrivee` sans Élèves = Modification ; C U d'une correction qui vise `id` ou `dossier_number` ou qui change de colonne |
| `Eleves_hors_demarche` | R sans Élèves ≥ Lecture ; C U D sans Élèves = Modification |
| `Journal_modifications` | R sans Journal ni Administration ≥ Lecture ; C selon `EDITE_ELEVES` ; U à qui n'est pas propriétaire ; D sans Administration = Modification |
| `Journal_modifications`, colonnes `Archive_le`, `Signale_le`, `Signale_a` | U **permis** avec Journal ou Administration en Modification |
| `Anomalies_decisions`, `Fregata_import` | R / C U D selon FREGATA |
| `Pension_parametres`, `Pension_ajustements`, `Pension_verrous`, `Intendance_eleves`, `Pension_avoirs` | R / C U D selon Intendance |
| `Intendance_eleves`, colonnes `IBAN`, `BIC`, `Banque`, `Bureau`, `RIB`, `Lien_RIB`, `Mandat`, `Lien_mandat` | R sans Données bancaires ≥ Lecture |
| `Vie_scolaire_eleves`, `Plans_temporaires`, `Parametres_vie_scolaire` | R / C U D selon Vie scolaire |
| `Weekends_BTS`, colonne `Integre` | U sans Intendance = Modification |
| `Weekends_BTS` | R sans Vie scolaire ni Intendance ≥ Lecture ; C U D sans l'un des deux en Modification ; C D d'une ligne déjà intégrée (`Integre` non vide) sans Intendance = Modification |
| `Tableaux_travail`, `Tableaux_valeurs` | R / C U D selon Tableaux |
| `Candidatures` | R sans Vie scolaire ni Secrétariat ≥ Lecture ; C U D sans l'un des deux en Modification |
| `Infirmerie_carnet`, `Infirmerie_sante` | R / C U D selon Infirmerie |
| `Discipline_membres`, `Discipline_conseils`, `Parametres_secretariat` | R / C U D selon Discipline |
| `Dossier_scolaire` | R si la ligne a un `Service`, que le profil n'a pas Dossier scolaire ≥ Lecture et que ce n'est pas une pièce de son service (`intendance`, `infirmerie`, `viesco`) ; C U D (et U vers la nouvelle valeur) sans Dossier scolaire = Modification, sauf pour une ligne du service dont le profil a la Modification (ligne à `Service` vide : Administration) |
| `Modeles_documents` | C U D si aucun de Secrétariat, Administration, Discipline n'est en Modification |
| `Parametres_generaux` | lecture pour tous ; C U D des clés d'effectifs sans Statistiques = Modification, de `messagerie` sans Journal = Modification, des autres clés sans Administration = Modification ; U qui change la clé |
| `Corbeille` | R sur la ligne d'un autre sans Administration ≥ Lecture, ou sur une ligne de domaine `Infirmerie` / `Donnees_bancaires` sans ce domaine ; C d'une ligne au nom d'un autre, ou d'une ligne de `Utilisateurs` / `Droits_profils`, sans Administration = Modification ; U à qui n'est pas propriétaire ; D sur la ligne d'un autre sans Administration = Modification |
| `Notes_services` | R U D d'une note adressée à l'infirmerie, écrite par un autre, sans Infirmerie ≥ Lecture ; C U D sans Élèves ≥ Lecture ; C D de la note d'un autre sans Administration = Modification ; colonnes `Le`, `Auteur`, `Email` : U à qui n'est pas propriétaire ; colonnes `Service`, `Texte`, `Dossier` : U par un autre que l'auteur |
| `Journal_acces` | R sur la ligne d'un autre sans Administration ≥ Lecture ; C d'une ligne au nom d'un autre sans Administration = Modification ; U à qui n'est pas propriétaire ; D sans Administration = Modification |

Une table sans bloc suit les règles par défaut de Grist ; l'onglet Règles Grist liste ces tables (« Tables sans règle propre »).

### Tables Grist

| Table | Action | Colonnes |
|---|---|---|
| `Droits_profils` | créée, remplie, lue, écrite | `Profil`, puis une colonne texte par domaine (`Aucun`, `Lecture`, `Modification`) |
| `Utilisateurs` | créée, lue, écrite | `Email`, `Nom`, `Profil`, puis une colonne calculée par domaine |
| `Connexions` | créée, lue, écrite (une ligne à l'identification, anciennes lignes supprimées) | `Email` (formule `user.Email`), `Le` (date et heure, `NOW()`) |
| `Parametres_generaux`, `Parametres_vie_scolaire` | créées, lues et écrites par `paramLire` / `paramEcrire` | `Cle`, `Valeur`, `Modifie_le`, `Modifie_par` |
| `Parametres_secretariat` | cible de `paramLire` / `paramEcrire` pour la clé `discipline` | mêmes colonnes si `assurerTableParam` la crée ; sinon créée par le module 18 |
| `Pension_parametres` | lue par l'installation ; anciens réglages déplacés puis supprimés (le secours de `paramLire` est vide depuis l'alpha 0.73) | `Cle`, `Valeur` (créée par le module 11) |
| `Plans_temporaires` | créée | `Titre`, `Date`, `Base`, `Donnees` |
| `_grist_ACLResources`, `_grist_ACLRules` | lues | `tableId`, `colIds` ; `resource`, `aclFormula`, `permissionsText`, `userAttributes`, `rulePos` |
| toutes les tables de `aTester` | lues une fois par `vueAcces` | (lecture de contrôle seulement) |

### Répartition des clés de réglage (`TABLE_PARAM`)

| Table | Clés |
|---|---|
| `Parametres_generaux` | `annee`, `formulaire`, `classes`, `regimes`, `etablissement`, `options`, `sauvegarde`, `effectifs_historiques`, `messagerie`, `webmail_hotes` (alpha 0.73.11, P126 : réservée à l'administration par la règle existante, puis, depuis l'alpha 0.73.13, au seul propriétaire du document par une ligne de plus de la règle), `effectifs_octobre_classes`, `services_notes` (alpha 0.73.8), `accueil_profils` (alpha 0.73.12, P134 : organisation de l'accueil de chaque profil, module 05) et `aide_questions` (alpha 0.73.12, P132 : questions de l'aide réglées par l'établissement, module 05 bis), réservées de même à l'administration |
| `Parametres_vie_scolaire` | `plans_internat`, `plans_icones`, `vie_scolaire` |
| `Pension_parametres` | `tarifs` |
| `Parametres_secretariat` | `discipline` |

Ce module ne range lui-même aucun JSON : il transporte le texte que lui donnent les autres modules. Les formats écrits par le module 20 sont décrits plus bas.

### Points délicats

- **Ordre des modules.** `REGLES` est évaluée au chargement. Elle utilise les constantes de tables des modules 01, 09, 11, 12, 13 et 15, et écrit en toutes lettres les noms des tables dont la constante est définie plus loin (`Candidatures`, `Infirmerie_carnet`, `Infirmerie_sante`, `Discipline_membres`, `Discipline_conseils`, `Parametres_secretariat`). Renommer une de ces tables oblige à corriger les deux endroits.
- **`REGLES` change après le chargement.** `appliquerAnnee` (module 20) remplace le numéro de démarche dans les noms `Demarche_<n>_…` ; le module 28 recalcule les colonnes des quatre blocs `protege`. Les tables y sont écrites par `tableDemarche` (module 01) : « Demarche_<numéro>_… » tant que le numéro n'est pas lu ; aucun numéro d'établissement n'est écrit ici (alpha 0.73.8).
- **Valeur par défaut de `niveau`.** Sans `S.droits`, tout vaut `Modification`. C'est voulu pour un document sans profils, mais une erreur qui laisserait `S.droits` à `null` ouvrirait tout l'affichage (Grist continue de refuser ce que les règles interdisent).
- **Adresse exacte.** Les règles comparent `rec.Email` et `user.Email` au caractère près. Le widget compare en minuscules pour retrouver la ligne, puis signale la différence de majuscules (bandeau « Attention » de l'Administration, bouton « Corriger », tableau « Dernières connexions », page « Mon accès »).
- **Identification une seule fois par session.** `identifier` ne refait rien une fois `S.moiExact` connu. La reconnaissance sans écriture suppose qu'un compte ordinaire ne voit que ses propres lignes de `Connexions` et de `Utilisateurs` ; un administrateur voit tout et écrit donc une ligne à chaque session.
- **`S.proprio` n'est pas remis à zéro par `chargerProfil`.** Il est remis à `undefined` seulement après une installation. Une fois calculé, il vaut pour toute la session. `S.proprioDocument` (alpha 0.73.13, P126, lu par `lireProprioDocument`, module 10) suit la même vie : remis à `null` après une installation (ici et dans les premiers pas, module 29), et il n'est gardé que si la lecture des règles a réussi.
- **L'installation remplit la pile d'annulation.** Les ajouts de lignes de `preparerDocument` (profils de départ, réglages déplacés, ligne de l'administrateur) passent par `appliquerActions` sans option : ils sont empilés dans `S.annulations`. Juste après l'installation, le bouton « ↶ Annuler » propose donc « ajout (utilisateur) », qui retirerait la ligne de l'administrateur qui vient d'être créée.
- **Installation en plusieurs envois.** `preparerDocument` envoie de nombreuses actions séparées ; une erreur au milieu laisse le document à moitié installé. Le bouton s'appelle alors « Compléter l'installation » et la fonction reprend ce qui manque (chaque création est précédée d'un test d'existence). Les formules de déclenchement sont posées dans un `try` qui ignore l'erreur.
- **Table masquée ou table absente.** Pour un compte qui n'est pas propriétaire, `structureModifiable` renvoie faux : aucune table n'est recréée. Si une table manque vraiment (version plus récente que l'installation), l'écriture échoue et `erreur` (module 02) invite le propriétaire à cliquer sur « Compléter l'installation ».
- **Anciennes versions.** Depuis l'alpha 0.73, `paramLire` ne relit plus rien dans `Pension_parametres`. Un document dont des réglages y sont encore rangés (année, classes, messagerie, plans…) les voit ignorés. `preparerDocument` ne les déplace que vers une table de réglages que la même installation vient de créer : si `Parametres_generaux` (ou `Parametres_vie_scolaire`, `Parametres_secretariat`) existe déjà, ils restent dans `Pension_parametres` sans être lus. Le titre de section au-dessus de `TABLE_PARAM` le dit depuis l'alpha 0.73.10 (P97). Un domaine ajouté après l'installation (colonne absente) prend la valeur de `PROFILS_DEFAUT`.
- **`vueAdmin` est enveloppée par `avecProfil` (module 29 bis)**, qui rappelle `appliquerProfil` après chaque affichage ; `rendre` (module 04) le fait aussi. Les fonctions `incoherences` (avertissements de l'onglet Profils) et `confirmerAuto` (double clic pour se retirer soi-même) sont dans ce module depuis P115 (elles étaient au module 19).
- **Onglets désactivés.** Tant que `Utilisateurs`, `Droits_profils` et `Connexions` n'existent pas toutes les trois, seuls « Liste de mise en place » et « Installation » sont cliquables.
- **Listes de tables (P113).** `attendues` (onglet Installation, `TABLES_INSTALLEES()`) et `aTester` (`vueAcces`, `TABLES_A_TESTER()`) viennent du registre des tables (`TABLES_DU_WIDGET()`, module 20, 20.7 bis). `REGLES` garde ses blocs, qui réunissent plusieurs tables par règle ; le banc (t37) vérifie que chaque table du registre y a au moins un bloc.
- **Nouveau domaine.** Ajouter un domaine demande : une entrée de `DOMAINES` et de `PROFILS_DEFAUT` ; « Compléter l'installation » sur chaque document (colonnes de `Droits_profils` et `Utilisateurs`) **avant** la saisie de sa règle ; pour une famille de colonnes protégées, une entrée de `FAMILLES_PROT` et de `PRIORITE_PROT`, un bloc `protege` dans `REGLES`, l'expression de détection `RE_PROT` et les `prot` d'`INFOS_BASE` (module 28).

---

## Module 17 bis : 17_section_17b_administration_reglages.js

**Rôle.** Les onglets de réglage de la page Administration (P118), sortis sans changement du module 20 : « Liste de mise en place », « Année scolaire », « Classes » (et le calendrier d’alternance), « Régimes », « Synchronisation », « Données et RGPD ». La page elle-même (`vueAdmin`) et ses onglets Installation, Utilisateurs, Profils et droits, Règles Grist sont au module 17 ; l’onglet Formulaire au module 28. Les référentiels lus par tout le widget (`appliquerClasses`, `appliquerRegimes`, `chargerAnnee`, `appliquerAnnee`), l’état de la synchronisation (`etatSynchro`), les durées de conservation, les tables rattachées à un dossier et la sauvegarde restent au module 20.

### Constantes et état

- `REGLAGES_SERVICES` : les quatre liens sous la liste de mise en place (voir `etapesDemarrage`).
- Champs de `S` écrits par ces onglets : `S.classesBrouillon`, `S.regimesBrouillon`, `S.altOuvert` (saisie en cours des onglets Classes et Régimes), `S._purges`, `S.consultFiltre`, `S._restauration` (onglet Données et RGPD) ; ils relisent les lignes et valeurs de `Parametres_generaux` tenues par le module 20 (`S.anneeLigne`, `S.etabLigne`, `S.etabSauve`, `S.classesLigne`, `S.refClassesSauve`, `S.regimesLigne`, `S.refRegimesSauve`).

### Fonctions

**Liste de mise en place et fiche de l’établissement**

- `etapesDemarrage()` : calcule les onze étapes de l'onglet « Liste de mise en place » de l'Administration (appelé « Premiers pas » auparavant ; dix obligatoires et une facultative, d'où « n étapes sur 10 ») et leur état (dont `verifierRegles`). Depuis l'alpha 0.73.13 (P133, décision du 8 décembre 2026), la première est « Installer OTP » (`cle: 'otp'`) : cochée quand `etatOTP()` (module 29, le contrôle de l'étape des premiers pas) trouve des dossiers ; quand ils sont déjà reçus, aucune lecture de plus ; sinon la table `Demarche_<numéro>_champs` est cherchée dans la liste des tables déjà lue (détail « n’existe pas encore » ou « ne contient encore aucun dossier »). Son bouton « Voir la marche à suivre » (champ `bouton` de l'étape, repris par `ongletDemarrage` ; les autres gardent « Régler » ou « Revoir ») mène à l'aide, chapitre « Mise en place » (`aller: ['aide', 'miseenplace']`, ouvert par `ouvrirAideChapitre` dans `brancherDemarrage`). « Régler les services utilisés » n'est plus une étape : quatre liens sous la liste (`REGLAGES_SERVICES` : conseil de discipline, plans d'internat, « Messagerie (page Modifications › « Réglages de la messagerie ») », « Aide « Notre établissement » » ; les deux derniers libellés datent de l'alpha 0.73.8). L'étape « Créer les tables du widget » reste à faire tant que `S.domainesAbsents` n'est pas vide (alpha 0.73.3).
- `ongletDemarrage()` / `brancherDemarrage()` : liste des étapes, fiche de l'établissement, boutons pour masquer ou réafficher le rappel de l'accueil.
- `enregistrerEtab(maj, msg)` : fusionne `maj` dans `ETAB`, écrit la clé `etablissement`, relit les tarifs et redessine.
- `formulaireEtabHTML()`, `lireFormulaireEtab()`, `ecrireEtab(maj)` : formulaire de la fiche de l’établissement, partagé avec les premiers pas guidés (module 29) ; `ecrireEtab` écrit la clé `etablissement` (aussi pour l’aide « Notre établissement », module 05 bis, et les langues et options de la fiche, module 06).

**Classes, alternance, régimes, année**

- `ongletRegimes()` / `brancherRegimes()` : tableau des régimes (ordre, libellé court, catégorie, retrait d'un régime sans élève). Enregistre la clé `regimes`, puis `chargerAnnee` et `recalculer`.
- `ongletClasses()` / `brancherClasses()` : tableau des classes (ordre, libellé court, couleur, post-bac, apprentissage, examen, vacances, divisions FREGATA, reprise d'une classe renommée, retrait). Enregistre la clé `classes`. Si une classe en « reprend » une autre et que le profil a `Intendance = Modification`, recopie ses réglages dans les tarifs (`Pension_parametres`, clé `tarifs`) et ajoute son nom aux modules de facturation. Alpha 0.73.8 (P69) : un libellé court changé emporte les effectifs d'octobre des années passées (`renommerOctobre(renoms)`, qui lit et écrit la clé `effectifs_octobre_classes` par `fusionnerClassesOctobre`, module 07). Rien n'est écrit si les deux libellés ont un effectif la même année, si l'ancien libellé est encore porté par une classe, ou sans « Statistiques = Modification » : la fin du message d'enregistrement renvoie alors au bouton « Fusionner avec une classe actuelle ».
- Alternance : `joursEntreprise(c)` (jours ouvrés en entreprise), `periodesDeJours(J)` (regroupe des jours en périodes), `semainesAlternance(c, T)` (état de chaque semaine : `lycee`, `entreprise`, `vacances`, `mixte`, `hors`), `editeurAlternance(c, i, T)` (frise cliquable et saisie au jour près). S'appuient sur les trimestres et vacances des tarifs.
- `ongletAnnee()` / `brancherAnnee()` : date de rentrée, numéro de démarche, délai d'alerte ; liste « À vérifier » (trimestres et vacances hors de l'année, semaines facturées, classes nouvelles, filtres de synchronisation, numéro de démarche). Enregistre la clé `annee`. Alpha 0.73.8 : `motPeriode(t)` dit « Trimestre » pour T1, T2… et « Période » pour un nom libre ; le lien « recalculer la colonne « Élève » » (`#an-recalc-eleve`, Administration en modification) appelle `recalculerColonnesEleve` (module 13) ; le message « Démarche changée » ne s'affiche que si un numéro était déjà connu.

**Synchronisation, données et RGPD**

- `ouvrirAideChapitre(cle)` (alpha 0.73.13, P133) : ouvre l'aide sur un chapitre (`S.aideService`), recherche et brouillons d'édition remis à zéro.
- `ongletSynchro()` : depuis l'alpha 0.73.13 (P133), se termine (avant « En cas d’échec ») par une partie « OTP, l’outil de synchronisation » (`#synchro-otp`) : ce que fait OTP, renvoi à la marche à suivre pour l'installer ou renouveler son jeton, adresses « à vérifier dans la documentation d’OTP », phrase `OTP_CLES` (module 05 bis) ; texte échappé, aucun champ de clé ou de jeton, aucun lien vers OTP ; un bouton `[data-aide-chapitre="miseenplace"]`, branché par `brancherSynchro()` (appelée par `vueAdmin` pour cet onglet), ouvre l'aide. Puis : lit `Demarche_<n>_dossiers` et compare aux dossiers reçus : dossiers retenus sans réponses, dossiers modifiés depuis la dernière synchronisation (50 au plus), dossiers d'un autre état. Lecture seule. Alpha 0.73.8 : quand les filtres de la synchronisation ne donnent pas les statuts retenus, ils sont dits « statuts inconnus » (plus de « accepté » supposé) et tous les dossiers de la liste sont comparés ; sans numéro de démarche, le numéro d'un dossier n'est pas un lien. Depuis l'alpha 0.73.3, la règle de cette table la réserve au domaine Administration : un profil sans lui ne voit pas ce détail.
- `ongletDonnees` : le filtre du journal des consultations propose « médicales », « bancaires », « besoins particuliers » et « familiales ».
- `ongletDonnees()` / `brancherDonnees()` : onglet Données et RGPD. Calcule `S._purges` (lignes à purger par catégorie ; P79 : `calculerPurges` lit ses tables en même temps, avec la date de la dernière sauvegarde), affiche le journal (200 lignes, filtre, export CSV par `telechargerCSV`), lance la sauvegarde et la lecture d'un fichier de restauration. P79 : changer le filtre `#jc-filtre` ne refait que le tableau du journal (`journalConsultHTML`, identifiants `jc-liste` et `jc-reste`) à partir des lignes lues à l'affichage de l'onglet, gardées dans la fermeture de `brancherDonnees` le temps de cet affichage ; une confirmation de purge en attente est refermée, comme avant.
- `dossiersVivants(tables)`, `calculerPurges()`, `confirmationPurge(p)`, `journalConsultHTML(...)` : dossiers encore présents (table source entière, vue reçue, élèves hors démarche), lignes à purger par catégorie, confirmation d’une purge, tableau du journal des consultations.

### Tables Grist

| Table | Action | Colonnes |
|---|---|---|
| `Parametres_generaux` | lue et écrite (clés `annee`, `etablissement`, `classes`, `regimes`) | `Cle`, `Valeur`, `Modifie_le`, `Modifie_par` |
| `Pension_parametres` | écrite (clé `tarifs`) quand une classe est renommée | `Cle`, `Valeur` |
| `Demarche_<n>_dossiers` | lue (`ongletSynchro`) | `state`, `dossier_number`, `date_depot`, `date_derniere_modification`, `date_derniere_modification_champs` |
| `Journal_acces`, `Connexions`, `Corbeille`, `Journal_modifications` (archives), tables rattachées à un dossier | lues pour les purges, lignes purgées sur confirmation | voir le module 20 |

Formats JSON des clés `annee`, `etablissement`, `classes`, `regimes` : voir le module 20.

### Points délicats

- **Purge des élèves partis.** Depuis l'alpha 0.73 (lot 3), `calculerPurges` relit la table source entière, la vue reçue et `Eleves_hors_demarche` (`dossiersVivants`) et ne propose que des numéros de dossier faits de chiffres. Refus sans bouton si la table source n'est pas lue ou est vide (`refus`) ; au-delà de `max(PLANCHER_PURGE_PARTIS, SEUIL_PURGE_PARTIS × lignes)` (10 lignes, 30 %), `alerte` en rouge et la confirmation exige de taper le nombre de lignes (`data-purge-nombre`). Une sauvegarde « Avant purge » est téléchargée avant toute suppression.
- **Message d'échec de synchronisation.** `ongletSynchro` cite une erreur Python (`AttributeError: 'NoneType'…`) propre à l'outil de synchronisation. À compléter : sa validité avec la version actuelle d'OTP.
- **Deux écrans de mise en place.** L'onglet d'Administration « Liste de mise en place » (`ongletDemarrage`, dix étapes à cocher) et la page guidée « Premiers pas » du module 29 (huit étapes depuis l'alpha 0.73.12, sans menu ; l'étape « Installer OTP » n'est pas dans la liste de l'administration) enregistrent tous deux l'établissement, avec le même formulaire (`formulaireEtabHTML`, `lireFormulaireEtab`, `ecrireEtab`).
- **Ordre d’assemblage.** Ces onglets ne sont appelés que par `vueAdmin` (module 17), à l’exécution : le module 17 bis peut se ranger juste après le 17 sans souci de zone morte.

---

## Module 18 : 18_section_18_secretariat_conseil_de_discipline.js

### Rôle

La page « Conseil de discipline » du secrétariat : composition de l’instance, fiche de chaque conseil (séance, élève, motifs, chapitres du règlement, personnes convoquées, décision), paramètres des courriers.
Il dessine lui-même les lettres de convocation et de notification (recto décision, verso voies de recours) et la feuille d’émargement (via `exporterPDF`).
Il fournit aussi `logosSurs` et `paramDiscDefaut`, repris par les modules 14 bis et 23. Les fonctions de mise en forme des lettres (`salutation`, `civEleve`, `civResp`, `adresseLignes`, `texteRiche`…) sont au module 13 bis depuis P112, et les outils des lettres d'une page (en-tête, pied, ajustement de la taille) au module 14 bis depuis P104.

### Constantes

| Nom | Contenu |
|---|---|
| `T_DMEM`, `T_DCON`, `T_PSEC` | `'Discipline_membres'`, `'Discipline_conseils'`, `'Parametres_secretariat'`. |
| `QUALITES` | Les six qualités possibles d’un membre ; la première (« Président(e) ») sert à proposer la présidence d’un conseil. |
| `CIVILITES` | `['Mme', 'M.']`. |
| `DATA_IMAGE`, `LOGO_MAX` | Expression qui n’accepte qu’une image `data:image/(png|jpeg|gif|webp);base64,…` (alpha 0.73.5 : ni SVG ni autre type), et longueur maximale (1 500 000 caractères : garde les logos enregistrés avant la limite d’envoi de 400 Ko ; le danger visé est l’adresse web, pas la taille). |
| `normImage(v)`, `LOGOS_CLES`, `logosRefuses(l)`, `AVIS_LOGO_REFUSE`, `logoChoisi(f, donnee)` | `normImage` ramène `image/jpg`, `image/pjpeg` et `image/x-png` au bon type. `logosRefuses` liste les logos enregistrés mais écartés (adresse web, SVG, type inconnu, trop lourd) : `chargerDiscipline` les range dans `S.disc.logosRefuses`, `chargerModeles` dans l’entrée du modèle (`logosRefuses`), et les pages Conseil de discipline › Paramètres et Modèles › Réglages communs affichent en rouge `AVIS_LOGO_REFUSE`. `logoChoisi` contrôle un fichier choisi et donne le type reçu dans le message d’erreur. |
| `RECOURS_DEFAUT`, `RECOURS_GENERIQUE`, `RECOURS_A_COMPLETER`, `MSG_RECOURS` | Voies de recours (alpha 0.73.8, P58). `RECOURS_DEFAUT` : le texte d’origine (code rural, DRAAF d’Occitanie, Toulouse), qui ne sert plus qu’aux documents ayant déjà enregistré leurs paramètres du conseil sans voies de recours (`S.disc.recoursAncien`). `RECOURS_GENERIQUE` : texte de départ d’un document neuf, avec le repère « [autorité de recours et adresse à compléter] ». |
| `EFFACEMENT_DEFAUT` | Mention d’effacement de la sanction du dossier administratif. |

### Champs de `S`

- `S.disc` : `{ membres, conseils, param, paramLigne }`, créé par `chargerDiscipline`. `membres` : lignes de `Discipline_membres` ; `conseils` : contenu JSON de chaque ligne de `Discipline_conseils` plus son `id`, triés du plus récent au plus ancien ; `param` : paramètres des courriers ; `paramLigne` : ligne Grist de la clé `discipline`.
- `S.discOnglet` (`conseils`, `composition`, `parametres`), `S.discConseil` (copie de travail du conseil ouvert, ou `null`), `S.dcOuverts` (Set des conseils dont le récapitulatif est déplié), `S.dcConf` (confirmation de suppression en attente).
- Lus : `S.eleves`, et indirectement `S.modeles` (textes des lettres, module 14 bis).

### Fonctions

**Chargement et tables**

- `paramDiscDefaut()` : paramètres de départ (ville et nom repris de `ETAB`, signataire « Le chef d’établissement », une salle « Salle du conseil », pied de page fait du nom et de l’adresse de l’établissement).
- `imageSure(v)` (alpha 0.73.5) : vrai pour une image `data:image/…` valide (`DATA_IMAGE`, `LOGO_MAX`) ; une image déjà vérifiée n’est pas relue. Vérifie aussi le fichier choisi avant d’enregistrer un logo.
- `logosSurs(l)` : ne garde des logos relus dans Grist que les images `data:` valides (`imageSure`), avec largeur et hauteur en nombres. Utilisée aussi par `chargerModeles` et `logosCourrier` (module 14 bis), et à chaque dessin de logo des convocations et notifications : aucune adresse web n’atteint jsPDF (qui irait la chercher) ni une balise `<img>`.
- `chargerDiscipline()` : lit `Discipline_membres`, `Discipline_conseils` (colonne `Donnees` en JSON) et la clé `discipline` (via `paramLire`, table `Parametres_secretariat`). Ramène chaque réglage connu à son type (texte ou liste de textes). Alpha 0.73.8 : ramène `recours` à une liste de textes, pose `S.disc.recoursAncien` (ligne de paramètres présente, sans voies de recours ni marque `recoursRegle`) et `S.disc.signatairePropre` (`{ fonction, nom }` : le signataire est enregistré pour le conseil). Toute erreur est ignorée (profil sans droit).
- `assurerTablesDiscipline()` : si la structure est modifiable, crée les deux tables manquantes et `Parametres_secretariat` (via `assurerTableParam`), puis transforme `Eleve` en colonne de formule (`colonneEleveCalculee`).

**Mise en forme**

- `ordreQualite(m)` : rang d’un membre selon sa qualité. Les autres fonctions de mise en forme sont au module 13 bis (P112).

**Destinataires et lettres**

- `destinataires(c)` : liste des personnes d’un conseil : élève (`eleve`), responsables 1 à 3 (`resp1`…), membres (`m<id>`), professeur principal (`pp`), délégués (`del:<numéro de dossier>`, `cleDelegue`). Chaque entrée : `{ cle, type, titre, nom, civ, adresse, email, fonction, coche }`. L’adresse vient de `c.adresses[cle]` si elle a été corrigée, sinon du dossier. `convertirDelegues(c)` (appelée par `chargerDiscipline`) convertit les anciens repères `del<rang>` (alpha 0.73, lot 3, proposition P7).
- `lettreDiscipline(doc, c, d, taille)` : dessine une convocation (logo, références, destinataire, visas, motifs, chapitres, date et salle, droits ou secret, signature, pied). Textes lus par `texteLettre('convocation', …)` (module 14 bis). Logo d’en-tête par `logoEnteteLettre(doc, logosConseil().entete)` et pied par `piedDiscipline` (P104). Renvoie l’ordonnée de fin.
- `pdfConvocations(c, liste, nom)` : une page par destinataire ; la taille du texte descend de 10,5 à 8 par pas de 0,5 tant que la lettre dépasse 266 mm. Depuis P104, la recherche passe par `lettreAjustee` (module 14 bis), qui s’appuie sur `tailleQuiTient` et `documentEssai` (P93 : la taille d’origine, la suivante, puis une recherche par moitiés, quatre essais au plus ; un seul document d’essai par édition). Télécharge le PDF. Depuis l'alpha 0.73.11 (P120), les convocations et les notifications (`pdfNotifications`) sont fabriquées par `pdfAvecPolice` (module 14) : seule la création du document est enveloppée, les messages d'état et l'enregistrement restent à l'extérieur.
- `signataire(c)` : membre choisi comme président du conseil, sinon `signataireParam()` (alpha 0.73.8, P59) : le signataire enregistré pour le conseil, sinon celui des Réglages communs s’il est rempli (`signataireCommun`, module 14 bis), sinon la valeur de départ.
- `lettreNotification(doc, c, d, taille)` : notification de sanction (textes `texteLettre('notification', …)`) ; pour la famille, la mention est `mentionFamille(dec)` (alpha 0.73.8, P62) : le champ `effacementFamille` de la décision s’il est saisi, sinon `mentionFamilleAuto` (la mention de l’élève tournée à la troisième personne par les remplacements d’origine).
- `piedDiscipline(doc)` : `piedLettre(doc, logosConseil(), piedConseil())` (module 14 bis, P104) : logos et lignes du pied du conseil, sinon ceux des réglages communs.
- `versoRecours(doc)` : verso « Voies de recours » (`recoursEffectif()` : paramètres, sinon `RECOURS_DEFAUT` pour un document ancien, sinon `RECOURS_GENERIQUE`). `recoursIncomplet()` : le texte porte encore un repère « à compléter » ; l’édition des notifications est alors refusée avec `MSG_RECOURS`, et l’onglet Paramètres l’explique (`#dp-recours-incomplet`).
- `pdfNotifications(c, liste, nom)` : recto et verso par destinataire, même réduction de taille (11 à 8,5, par `lettreAjustee`). Refuse si la sanction n’est pas saisie.
- `pdfEmargement(c)` : feuille d’émargement par `exporterPDF` (modèle `emargement`), personnes cochées plus trois lignes vides.
- `recapConseil(c)` : HTML du récapitulatif d’un conseil dans la liste.

**Pages**

- `vueDiscipline()` : onglets « Conseils », « Composition du conseil », « Paramètres des courriers » ; si un conseil est ouvert, passe la main à `vueConseil`. Écritures dans `Discipline_membres` (ajout, modification champ par champ, retrait) et dans la clé `discipline` (`paramEcrire`). Un logo choisi est lu en `data:` (400 Ko au plus) et enregistré aussitôt.
- `vueConseil()` : fiche d’un conseil, travail sur la copie `S.discConseil`. « Enregistrer » écrit une ligne de `Discipline_conseils` (`Date`, `Heure`, `Dossier`, `Donnees`) ; « Supprimer » demande deux clics. Changer d’élève vide les adresses corrigées, les délégués et les cases cochées.

### Tables Grist

| Table | Colonnes | Créée par | Écrite par |
|---|---|---|---|
| `Discipline_membres` | `Civilite`, `Nom`, `Prenom`, `Fonction`, `Email`, `Qualite` | `assurerTablesDiscipline` | onglet « Composition du conseil » |
| `Discipline_conseils` | `Date`, `Heure`, `Dossier`, `Donnees`, `Eleve` (formule `FORMULE_ELEVE`) | `assurerTablesDiscipline` | « Enregistrer » et « Supprimer » d’un conseil |
| `Parametres_secretariat` | `Cle`, `Valeur`, `Modifie_le`, `Modifie_par` (formules de déclenchement) | `assurerTableParam` (module 17) | clé `discipline` |

### Formats JSON

- `Discipline_conseils.Donnees` : le conseil sans son `id` : `{ date, heure, salle, dossier, classeLib, president (id du membre), motifs, motifsEleve, chapitres: [texte], dateLettre, numero, convoques: { <cle>: bool }, adresses: { <cle>: texte }, delegues: [numéro de dossier], pp: { civ, nom, prenom, email }, decision: { sanction, date, mode, suiviPar, numero, effacement } }`.
- `Parametres_secretariat`, clé `discipline` : `{ ville, references, etablissement, signataireFonction, signataireNom, cpe, salles: [], chapitres: [], pied: [], recours: [], recoursRegle?: true, suiviPar, logos: { entete, piedGauche, piedDroit: { data, w, h } } }`.

### Points délicats

- Voies de recours et signataire à l’enregistrement des paramètres (alpha 0.73.8) : les voies affichées sont enregistrées telles quelles avec la marque `recoursRegle` ; `signataireFonction` et `signataireNom` ne sont écrits que s’ils sont propres au conseil ou modifiés, pour qu’un conseil sans signataire propre continue de suivre les Réglages communs. Dans la décision d’un conseil, `effacementFamille` n’est gardé que s’il diffère de la mention proposée d’office.
- Les délégués sont repérés par leur numéro de dossier depuis l’alpha 0.73 (lot 3) ; les anciens repères par rang sont convertis à la lecture et réécrits au prochain enregistrement du conseil. Retirer un délégué retire aussi sa case et son adresse.
- Fiche d’un conseil (alpha 0.73, lot 3) : « Modifications non enregistrées » s’affiche dès qu’un champ change (`S.dcModifie`) et « ← Conseils de discipline » demande alors un second clic ; « Enregistrer » relit la ligne et compare son `Donnees` au texte lu à l’ouverture (`S.disc.bruts`, `S.dcBrut`) : modifiée ou supprimée entre-temps, un message et un second clic (`S.dcConfEcrase`). Retirer un membre de la composition demande un second clic et nomme les conseils enregistrés qu’il préside.
- `destinataires` coche tout le monde par défaut, délégués compris (`(c.convoques || {})[d.cle] ?? true`) : décision du 8 décembre 2026, on décoche à la main au besoin. Jusqu’à l’alpha 0.73.12, la condition toujours vraie `(d.type !== 'delegue' || true)` laissait croire le contraire ; elle est retirée en alpha 0.73.13 (P97), avec le même résultat.
- Le pied de page n’est plus écrit qu’une fois (P104) : `piedLettre` (module 14 bis), appelé par `piedDiscipline` (convocations et notifications) et par `piedCourrier` (publipostage, avoirs). Avant, il était recopié en ligne dans `lettreDiscipline`, dans `piedDiscipline` et, presque identique, dans `piedCourrier`.
- Les convocations lisent seulement les logos et le pied des paramètres du conseil ; les courriers du publipostage lisent ceux des réglages communs, et reprennent ceux du conseil seulement s’ils n’en ont pas (`logosCourrier`, module 14 bis).
- La mention « Lettre recommandée avec A/R » figure sur toutes les convocations, y compris celles des membres ; la ligne « AR : » seulement pour l’élève et la famille.
- Les PDF sont faits à partir de la copie de travail : un conseil non enregistré s’édite quand même.

---

## Module 19 : 19_section_19_candidatures_maitre_au_pair.js

### Rôle

Deux pages : candidatures au poste de maître au pair (vie scolaire) et candidatures des parents aux instances (secrétariat). Le module crée et lit `Candidatures` ; il crée aussi, dans la même fonction et le même ordre qu’avant, les deux tables de l’infirmerie (`assurerTablesCandInf`).
Depuis P115 (alpha 0.73.10), l’infirmerie (santé des élèves, listes par classe, statistiques, carnet de bord, fiche santé, dispense d’EPS) est au module 19 bis ; l’enveloppe `avecProfil` au module 29 bis ; `incoherences` et `confirmerAuto`, outils de l’administration, au module 17.

### Constantes

| Nom | Contenu |
|---|---|
| `T_CAND` | `'Candidatures'` (`T_INF`, `T_SANTE` : module 19 bis). |
| `COL_MAP` | `candidat` (souhaite le poste de maître au pair) et `lettre` (lettre de motivation). |
| `COL_INSTANCES(n)` | Colonne « candidature aux instances » du responsable n (1, 2, 3). |
| `INSTANCES` | Valeurs de départ : `[clé, nom, expression reconnue dans la réponse, sièges, description (après le nombre de représentants), mots du motif]` : `ca` (Conseil d’administration, 2 sièges), `ci` (Conseil intérieur, 3), `cc` (Conseil de classe, 2 par classe). Réglables depuis l’alpha 0.73.8 (P68) : `CLE_ELECTIONS` (`_elections`, clé du réglage dans `Modeles_documents`), `instancesElections()` (pour chaque instance : `{ k, nom, sieges, description, mots, test, propre }` ; réglage absent, vide ou mal formé : valeur de départ), `siegesLib(n, parClasse)`, `descriptionInstance(k, n, suite)`. |

### État `S` créé ou lu

- `S.cand` : Map `"Type|Dossier|Resp"` → ligne de `Candidatures` (`Resp` lu avec une valeur vide par défaut : la colonne n’existe plus dans un document neuf depuis l’alpha 0.73.13).
- Pages : `S.mapFiltre` (`'attente'` au départ), `S.mapEffet` (date d’effet), `S.elOnglet` (`'ca'` au départ).

### Fonctions principales

**Chargement et tables**

- `chargerCandidatures()` : appelle `chargerCandidaturesSeules()` (table `Candidatures`) puis `chargerInfirmerie()` (carnet et fiches santé, module 19 bis), séparées par P78 ; les pages citent ces deux lectures dans `PAGE_CHARGE` (module 20). Lit les trois tables (chaque lecture dans son propre bloc : une table illisible pour le profil donne un résultat vide sans erreur). La fiche santé n’est gardée que si c’est un objet JSON ; `reperes` est ramené à une liste de textes (`reperesSurs`). Appelle `listerTables()` trois fois.
- `assurerTablesCandInf()` : crée les trois tables si besoin (depuis l’alpha 0.73.13, P97 : `Candidatures` sans `Resp` ni `Commentaire`, jamais remplies ; une table existante n’est pas touchée) ; pose `NOW()` et `FORMULE_AUTEUR` sur `Modifie_le` / `Modifie_par` (recalcul à chaque modification de la ligne) ou sur `Le` / `Auteur` (posés à la création) ; passe `Eleve` en formule.
- `majCandidature(type, e, resp, champs)` : renvoie l’action à appliquer (création ou mise à jour), sans l’appliquer. Depuis l’alpha 0.73.13 (P97), une création n’écrit `Resp` que s’il est rempli (il ne l’est jamais aujourd’hui), car la colonne n’existe plus dans un document neuf.

**Maître au pair**

- `vueMap()` : élèves non « Non venu » ayant répondu Oui à la candidature ; filtres « Toutes », « À traiter », « Recrutés », « Classées sans suite » ; date d’effet (par défaut la rentrée) ; une carte par candidat avec la lettre de motivation (`lettreMAP`, alpha 0.73.3, constat 58 : une adresse ou un nom de fichier s'affiche « Pièce déposée (lettre jointe au dossier Démarche Numérique) », aussi dans le PDF). « Recruté » : statut `Recruté` dans `Candidatures` et, si l’élève n’est pas déjà en régime maître au pair, correction du régime vers `regimeMAP()` à la date d’effet (`actionsModif`, module 05 ter : `Corrections_DM` et `Journal_modifications`, origine « Vie scolaire : recrutement maître au pair »). « Classé sans suite » : statut `Sans suite`. « Rouvrir » : statut vide, sans toucher au régime. PDF modèle `candidatures-map`.

**Candidatures des parents aux instances**

- `candidaturesParents()` : pour chaque élève non « Non venu » et chaque responsable, lit la réponse texte, garde les instances reconnues (`instancesElections()[i].test` : l’expression d’origine, ou l’un des mots réglés, sans accents ni majuscules), renvoie `{ e, n, inst, parent, lien, adresse, tel, email }` triés par classe puis parent.
- `vueElections()` : tuiles par instance (nombre de candidats, sièges) et « Toutes les candidatures » ; tableau (regroupé par classe pour les conseils de classe) ; CSV et PDF (modèle `candidatures-parents`). La table `Candidatures` n’est pas utilisée pour ce type. Alpha 0.73.8 : bloc replié « Régler les instances (sièges, description, mots reconnus) » (`#el-reglages`), montré si `peutReglerInstances()` (Secrétariat ou Administration en modification ; le seul droit Discipline ne suffit pas, bien qu’il puisse écrire dans `Modeles_documents`) ; « Enregistrer les instances » écrit le modèle `_elections` (`enregistrerModele`), en ne gardant que ce qui diffère des valeurs de départ ; « Revenir aux valeurs d’origine » le supprime. La page charge les modèles avant son premier affichage (`chargerModeles` dans `PAGE_CHARGE.elections`).

### Tables Grist

| Table | Colonnes | Écrite par |
|---|---|---|
| `Candidatures` | `Type` (`MAP`), `Dossier`, `Statut` (`Recruté`, `Sans suite` ou vide), `Modifie_le`, `Modifie_par` (formules recalculées), `Eleve` (formule) ; dans un document installé avant l'alpha 0.73.13 seulement : `Resp` (toujours vide) et `Commentaire` (jamais écrit) (P97 : plus créées dans un document neuf, gardées intactes ailleurs) | `vueMap` |
| `Corrections_DM`, `Journal_modifications` | voir module 05 ter | recrutement d’un maître au pair |

Lues aussi : les colonnes du dossier (`COL_MAP`, `COL_INSTANCES`, coordonnées des responsables).

### Points délicats

- Le recrutement passe par `actionsModif` : il est tracé dans « Modifications » et compté dans les pensions ; « Rouvrir » ne revient pas sur le régime (le message le dit).
- La reconnaissance des instances se fait sur le texte de la réponse (`/administration/i`, `/int[ée]rieur/i`, `/classe/i`) : une réponse formulée autrement n’est pas comptée.
- En consultation seule (Vie scolaire en Lecture), `verrouillerLecture` (module 20) désactive « Recruté », « Classé sans suite » et « Rouvrir » grâce à leurs attributs (`data-map-recruter`, `data-map-sans-suite`, `data-map-rouvrir` dans `BOUTONS_ECRITURE`).
- Depuis P78, la page `map` ne charge que `chargerCandidaturesSeules` et `elections` que `chargerModeles` (`PAGE_CHARGE`, module 20, tiré du registre des pages, module 04).

---

## Module 19 bis : 19_section_19b_infirmerie.js

### Rôle

L’infirmerie (P115, sortie sans changement du module 19) : santé des élèves, listes par classe, statistiques, carnet de bord, fiche santé et dispense d’EPS. Elle lit et écrit `Infirmerie_sante` (mises à jour de la fiche santé, réservées à l’infirmerie) et `Infirmerie_carnet` (carnet de bord). Les deux tables sont créées avec celle des candidatures (`assurerTablesCandInf`, module 19), dans le même ordre qu’avant ; leur lecture est `chargerInfirmerie` (`PAGE_CHARGE`, module 20). Le bloc « Autres informations du formulaire » de la fiche santé (`santeFormHTML`) y est venu du module 28 (P117).

### Constantes

| Nom | Contenu |
|---|---|
| `T_INF`, `T_SANTE` | `'Infirmerie_carnet'`, `'Infirmerie_sante'`. |
| `COL_SANTE` | Noms internes des colonnes de santé du dossier : `antecedents`, `allergies`, `traitementOui`, `traitement`, `vaccins`. La correspondance du formulaire (module 28) les relie aux questions d’un autre formulaire. |
| `SANS_NOTE` | Repère d’une fiche sans note de carnet. |

### État `S` créé ou lu

- `S.carnet` : lignes de `Infirmerie_carnet`, de la plus récente à la plus ancienne.
- `S.santeMaj` : Map dossier → objet JSON de la fiche santé ; `S.santeLignes` : Map dossier → identifiant de ligne. `S.santeMaj` est aussi lu par les modules 24 (anciens liens `docs`) et 25 (anciens `amenagements`).
- Pages : `S.infOnglet`, `S.infClasse`, `S.infRegime`, `S.infManquantes`, `S.infFiche` (identifiant de l’élève dont la fiche santé est ouverte), `S.santeEdition`.
- Écrit en partant vers les examens : `S.exaOnglet`, `S.amEdit`.

### Fonctions principales

- `chargerInfirmerie()` : lit le carnet et les fiches santé (chaque lecture dans son propre bloc : une table illisible pour le profil donne un résultat vide sans erreur). La fiche santé n’est gardée que si c’est un objet JSON (`santeLue`) ; `reperes` est ramené à une liste de textes (`reperesSurs`).

**Santé : données et mises à jour**

- `vraiTexte(v)` : faux pour une réponse vide ou du type « non », « aucun », « néant », « RAS », « -», « / », « 0 », « sans »…
- `sante(e)` : fiche fusionnée `{ antecedents, allergies, traitement, reperes, pai, pps, pap, vaccins }` : une clé présente dans `santeMaj(e)` l’emporte sur le dossier ; `e._sansMaj` force la réponse du dossier seul. Depuis l’alpha 0.73.3, `pai`, `pps` et `pap` valent `null` (inconnu) sans `voitBesoins()` ou quand la question n’arrive pas (`infoPresente`) ; `ouiNonDispositif(v)` l’affiche `NON_COMMUNIQUE`. Les statistiques de l’infirmerie ne montrent PAI et PPS que s’ils sont connus pour au moins un élève, et `formulaireSante` ne montre le bloc « Dispositifs » qu’avec `voitBesoins()` ; le PDF de la fiche écrit « non communiqué ».
- `majSante(e, fn, verifier)` : relit la ligne de l’élève (`relireSante`), applique `fn` à cette version (fusion : `fn` ne touche que ce qui change), crée ou met à jour la ligne de `Infirmerie_sante`, recharge ; `verifier(données relues)` peut arrêter l’écriture par un message. Renvoie vrai si l’écriture a eu lieu (alpha 0.73, lot 3). Le formulaire de la fiche n’écrit que les rubriques changées et s’arrête (second clic pour remplacer) si une autre personne a changé la même rubrique entre-temps ; un repère se retire par son texte.
- `reperesHTML(e, peut)`, `brancherReperes(apres)` : pastilles de repères santé (texte libre), ajout et retrait.
- `notesDe(e)` : notes du carnet de l’élève ; `suiviParticulier(e)` : au moins une note marquée « particulier ».

**Pages de l’infirmerie**

- `vueInfirmerie()` : si aucun élève n’est lisible, message demandant les droits Élèves et Données médicales. Sinon onglets `antecedents`, `allergies`, `traitement`, `particulier` (avec compteurs), `listes`, `stats`, `carnet` ; filtres classe et régime ; bouton PDF (modèle `infirmerie-liste`) pour les onglets antécédents, allergies, traitements et listes seulement (ni suivi particulier, ni statistiques, ni carnet). L’onglet `listes` montre, par classe : repères automatiques et libres, bande des documents du dossier scolaire (`bandeDossier`, module 24), « Note rapide » avec case « part. », nombre de notes ; case « Afficher seulement les dossiers de santé incomplets ». Bandeau « … aménagements d’épreuve saisis ici en alpha 0.67 » avec bouton de transfert (`transfererAmenagementsSante`, module 25).
- `sectionEPS(e)`, `brancherEPS(e)` : case « Dispensé(e) d’EPS », type (Totale, Partielle), dates jj/mm/aaaa vérifiées, scan du certificat (gommette du dossier scolaire). Écrit par `majDispense` (module 25) dans le dossier scolaire, pas dans `Infirmerie_sante`. Droit : `peutModifierServiceDsc('infirmerie')`.
- `formulaireSante(e)` : formulaire de mise à jour (trois textes, trois bascules Oui/Non), avec la réponse du dossier sous chaque champ et « Revenir à la réponse du dossier ».
- `ficheSante()` : fiche d’un élève : textes, repères, dispositifs, carnet de vaccination déposé ou non, EPS, aménagements d’épreuve (lus du module 25), contacts des responsables, autres informations de santé du formulaire (`santeFormHTML`, ci-dessous), documents du dossier scolaire (`piecesDetaillees`), carnet de bord (ajout, marquer / retirer « particulier », suppression en deux clics). PDF modèle `fiche-sante`. À l’enregistrement du formulaire, une valeur égale à celle du dossier supprime la clé (la fiche suit de nouveau le dossier).
- `santeFormHTML(e)` (P117 : venue du module 28) : bloc « Autres informations du formulaire » de la fiche santé, réservé aux profils qui lisent les données médicales.

### Tables Grist

| Table | Colonnes | Écrite par |
|---|---|---|
| `Infirmerie_sante` | `Dossier`, `Donnees` (JSON), `Modifie_le`, `Modifie_par`, `Eleve` | `majSante` (formulaire, repères), `transfererAmenagementsSante` (module 25) |
| `Infirmerie_carnet` | `Dossier`, `Texte`, `Particulier` (`Oui` ou vide), `Le`, `Auteur` (posés à la création), `Eleve` | `vueInfirmerie` (note rapide), `ficheSante` (ajout, « particulier », suppression) |

Lues aussi : les colonnes du dossier (`COL_SANTE`, `COL.pai`, `COL.pps`, `COL.pap`, coordonnées des responsables), le dossier scolaire (module 24) et les données d’examen (module 25).

### Format JSON

`Infirmerie_sante.Donnees` : `{ "antecedents"?: "texte", "allergies"?: "texte", "traitement"?: "texte", "pai"?: bool, "pps"?: bool, "pap"?: bool, "reperes"?: ["asthme", …], "amenagements"?: […] (saisie de l’alpha 0.67, à transférer), "docs"?: { … } (anciens liens de pièces, lus par le module 24) }`. Une clé absente veut dire : prendre la réponse du dossier.

### Points délicats

- `brancherReperes(apres)` n’a plus de premier paramètre `scope`, qui n’était pas utilisé (P97).
- La dispense d’EPS et les aménagements ne sont pas dans `Infirmerie_sante` mais dans le dossier scolaire (module 25), visibles du secrétariat.
- La datalist `liste-reperes` (suggestions de repères) n’est dessinée que dans l’onglet « Listes par classe » ; dans la fiche santé, le champ « + repère » n’a donc pas de suggestions.
- `exporterPDF` (module 14) inscrit les exports PDF faits depuis la page Infirmerie dans `Journal_acces`, et `tracerAffichage` (module 20) y inscrit l’ouverture d’une fiche santé ; `tracerConsultation` n’écrit qu’une fois par élève, type de données et contexte tant que la page du widget n’est pas rechargée (ensemble `_consultations` en mémoire).
- `transfererAmenagementsSante` (module 25) n’appelle plus `majSante` depuis l’alpha 0.73 (lot 3) : un seul envoi pour tous les élèves.
- `notesDe` et `suiviParticulier` lisent les notes rangées par élève (`carnetParDossier`, attaché au carnet lu par une `WeakMap`, refait si le carnet est remplacé ou change de longueur, P83) ; `vueInfirmerie` calcule la fiche santé et les pièces manquantes une fois par élève et par affichage. `relireSante` rend aussi la table lue, que `majSante` transmet comme état d'avant (P89).

---

## Module 20 : 20_section_20_outils_transverses_chargement_par.js

**Rôle.** Rassemble les outils communs à toutes les pages : lecture des tables à l'ouverture de chaque chapitre, réglages de l'année, référentiels des classes et des régimes, état de la synchronisation, consultation seule, tri et filtres mémorisés. Porte aussi le registre des tables (P113), le mécanisme d'annulation et la corbeille (par lequel passe toute écriture), la vérification automatique des règles Grist, le journal des consultations, les durées de conservation et la sauvegarde. Depuis P118 (alpha 0.73.10), les six onglets de réglage de l'administration (liste de mise en place, année scolaire, classes, régimes, synchronisation, données et RGPD) sont au module 17 bis, la recherche de l'accueil au module 05, le PDF de la fiche au module 06, et `anneeScolaire` au module 01 (P101).

Le module est découpé en sous-sections numérotées 20.1 à 20.12 dans ses commentaires (elles portaient les numéros 21.x avant P96) ; elles sont reprises ci-dessous. Les numéros 20.4 (recherche) et 20.5 (fiche en PDF) n'existent plus : ces parties ont quitté le module.

### Constantes et état

| Nom | Contenu |
|---|---|
| `ORDRE_LECTURES`, `PAGE_CHARGE` | Page → liste des fonctions de lecture à exécuter avant de l'afficher (`chargerPension`, `chargerVieScolaire`…). Depuis P119, tirée du registre des pages (module 04, champ `lit`) ; `ORDRE_LECTURES` ne décide que de l'ordre des pages, donc des lectures au préchargement, qui reste celui d'avant (une page absente de cet ordre vient à la fin). La clé `recherche` sert à la recherche de tiers de l'accueil. Alpha 0.73.8 : `chargerPlans` s'ajoute aux pages `autorisations`, `tableaux`, `editeur`, `tableau` et `publipostage` (règles « qui est concerné »), `chargerModeles` à la page `elections` (réglage des instances). P78 : `autorisations` ne charge plus que `chargerPlans`, `options` plus rien, `map` seulement `chargerCandidaturesSeules`, `elections` seulement `chargerModeles` ; les autres pages citent `chargerCandidaturesSeules` et `chargerInfirmerie` à la place de `chargerCandidatures` (`LECTURES_COMPOSEES` : `chargerCandidatures` faite une fois marque aussi les deux comme faites) |
| `_faits`, `_enCours` | Fonctions de lecture déjà exécutées ; promesses en cours |
| `COL_DEFAUT` | Copie de `COL` prise au chargement (noms de colonnes d'origine) |
| `ANNEE` | `{ rentree, demarche, alerteJours }`, réglages de l'année en mémoire ; `colonnes` (ancien réglage) seulement s'il était déjà enregistré (P97, alpha 0.73.13), `attendus` de même |
| `FILTRES_LECTURE`, `BOUTON_ECRITURE` | Sélecteur des filtres laissés actifs en consultation seule ; expression qui reconnaît un bouton d'écriture à son libellé |
| `FILTRES_MEMO` | Noms des champs de `S` gardés dans le navigateur d'une visite à l'autre |
| `TABLES_DU_WIDGET()` | P113 : registre des 31 tables du widget, une ligne par table, dans l'ordre de « Mon accès » : `t` (nom), `lue` (droits qui ouvrent la lecture), `lib` (nom d'une ligne), `charger` (chargeur), `corbeille` (`restaurable`, `deposee` ou `non`), `domaine` (droit de lecture dans la corbeille), `annulable` (`false` : hors de « ↶ Annuler »), `dossier` (purge des élèves partis). Toutes les listes ci-dessous en sont tirées |
| `ORDRE_SAUVEGARDE`, `ORDRE_INSTALLATION`, `tablesSelon(ordre)`, `tablesDuRegistre(f)` | Ordre des tables dans le fichier de sauvegarde et dans l'onglet Installation (une table absente d'un ordre vient à la fin, jamais oubliée) ; tables du registre dans un ordre, ou qui remplissent une condition |
| `TABLES_INSTALLEES()`, `TABLES_A_TESTER()` | Tables attendues après l'installation (lues par le module 17, onglet Installation) ; tables testées par « Mon accès », après les deux tables de la démarche |
| `HORS_SUIVI` | Tables dont les écritures ne sont ni annulables ni mises en corbeille : `Connexions`, `Journal_acces`, `Corbeille` |
| `HORS_CORBEILLE` | Tables dont les suppressions ne vont pas en corbeille : les trois précédentes, `Corrections_DM`, `Journal_modifications` |
| `OPS_LIGNES` | Les six actions de lignes suivies (ajout, modification, suppression, simples ou groupées) |
| `FORMULES_CONNUES()` | Colonnes calculées à ne pas réécrire : domaines de `Utilisateurs`, `Eleve` de `Pension_ajustements` et de `Intendance_eleves` |
| `LIB_TABLE` | Table → nom lisible, pour les libellés d'annulation, de corbeille et de purge ; celui de `Weekends_BTS` est calculé (« week-ends BTS » seulement si `tagWE()` vaut « BTS », sinon « week-ends ») |
| `CHARGEUR_TABLE()` | Table → fonction de lecture à relancer après une annulation ou une restauration |
| `JOURS_CORBEILLE`, `DUREES` | 30 jours ; `{ consultations: 365, connexions: 183, corbeille: 30, archives: 730 }` |
| `TABLES_PAR_DOSSIER` | Tables examinées par la purge des élèves partis : `Corrections_DM`, `Anomalies_decisions`, `Pension_ajustements`, `Intendance_eleves`, `Vie_scolaire_eleves`, `Weekends_BTS`, `Candidatures`, `Infirmerie_carnet`, `Infirmerie_sante`, `Dossier_scolaire` |
| `TABLES_WIDGET()` | Tables comprises dans la sauvegarde : les 31 du registre, dans l'ordre `ORDRE_SAUVEGARDE` |
| `_consultations`, `_fileConsult`, `_minuterie` | Consultations déjà notées dans la session ; file d'attente ; minuterie d'envoi |

Champs de `S` créés par ce module : `S.anneeLigne`, `S.etabLigne`, `S.etabSauve`, `S.optionsLigne`, `S.optionsSauve`, `S.formLigne`, `S.formulaire`, `S.classesLigne`, `S.refClassesSauve`, `S.regimesLigne`, `S.refRegimesSauve` (lignes et valeurs lues dans `Parametres_generaux`) ; `S.classes`, `S.regimes` (référentiels calculés) ; `S.tris` (tris mémorisés) ; `S.annulations` (pile des actions annulables) ; `S.corbConf` (lot de la corbeille en attente de confirmation) et `S.alerteProtection` (alerte de l'accueil), ajoutés en alpha 0.73. Les brouillons des onglets Classes et Régimes (`S.classesBrouillon`, `S.regimesBrouillon`, `S.altOuvert`) et l'état de l'onglet Données et RGPD (`S._purges`, `S.consultFiltre`, `S._restauration`) sont tenus par le module 17 bis ; la recherche de l'accueil (`S.accQ`, `S.accMode`) par le module 05.

Champs de `S` lus : `S.source`, `S.eleves`, `S.syncMeta`, `S.tarifs`, `S.tarifsLigne`, `S.fregata`, `S.intendance`, `S.modeles`, `S.utilisateurs`, `S.colonnesSource`, `S.liensActifs`, `S.liensVides`, `S.page`, `S.profil`, `S.moi`, `S.moiExact`, et les champs de navigation (`S.infFiche`, `S.modeEleves`, `S.onglet`, `S.selection`, `S.pOuvert`).

Variables globales d'autres modules modifiées ici : `DATE_RENTREE`, `NUM_DEMARCHE`, `ETAB`, `OPTIONS`, `REF_CLASSES`, `ORDRE_CLASSES`, `EFFECTIFS`, `REF_REGIMES`, `REGLES`, `FORMULE_ELEVE`.

Mémoire du navigateur : clé `gestion-eleves:filtres:<adresse ou « anonyme »>`.

### Fonctions

**20.1 Chargement par chapitre**

- `chargerUneFois(f)` : exécute la fonction de lecture `f` une seule fois ; les appels simultanés partagent la même promesse. Une lecture en échec est tout de même marquée faite (elle n'est pas retentée).
- `chapitrePret(p)` : vrai si toutes les lectures de la page `p` sont faites. Utilisée par `aller` (module 04) et par les tuiles de l'accueil.
- `chargerChapitre(p)` : lance les lectures de la page et renvoie la liste des échecs (aussi écrits dans la console).
- `prechargerChapitres()` : après l'accueil, lit en arrière-plan les chapitres ouverts au profil et, en même temps, lance `controlerProtection` (20.9 bis), puis redessine l'accueil si la recherche n'a pas le curseur. Sans effet si `window.SANS_PRECHARGEMENT` est posé.

**20.2 Année scolaire, établissement, correspondance des colonnes ; 20.2 bis et ter : référentiels des classes et des régimes**

- `motifColonne(c)` : expression qui retrouve une colonne d'une année sur l'autre (année « 2026_2027 » ou suffixe de six caractères). Utilisée par le module 28. P92 : chaque expression préparée est gardée (`_motifsColonne`, fonction pure du nom, vidée au-delà de 4 000 noms).
- `aliaser(l)` : recopie, pour chaque dossier, les informations reliées à une autre question sous leur nom interne (`S.liensActifs`, `S.liensVides`). Renvoie la liste telle quelle s'il n'y a rien à recopier.
- `tableDS(suffixe)` : nom d'une table de la démarche (`tableDemarche`, module 01) : `Demarche_<NUM_DEMARCHE>_<suffixe>` (`champs` par défaut), ou « Demarche_<numéro>_… » quand le numéro est inconnu. `numeroTableSource(t)` (alpha 0.73.8) : numéro lu dans le nom de la table source du widget (`S.tableSource`) quand il a la forme `Demarche_<chiffres>_champs`, sinon `''`.
- `texteRef(v, defaut)` : petit contrôle de forme des réglages relus (texte non vide, sinon la valeur par défaut) ; l'objet simple et la liste réduite à ses textes et nombres sont vérifiés par `estDicoJSON` et `textesRelus` (module 02), qui remplacent `objetRef` et `listeRef` depuis l'alpha 0.73.9. D'après le commentaire du code, `Parametres_generaux` peut être modifiée hors du widget : un réglage qui n'a pas la forme attendue est écarté ou ramené à sa valeur par défaut.
- `appliquerEtab()` : reconstruit `ETAB` à partir de `S.etabSauve` (ignoré s'il n'est pas un objet ; `nom`, `ville`, `adresse`, `titre` ramenés à un texte vide s'ils ne sont pas du texte).
- `appliquerAnnee()` : applique `ANNEE` : date de rentrée, numéro de démarche (réglage « annee », sinon `Sync_metadata`, sinon nom de la table source par `numeroTableSource`, sinon le numéro déjà connu ; aucun numéro dans le code). Dès qu'un numéro est connu, il remplace l'ancien, ou le repère « <numéro> », dans les tables de `REGLES` et dans `FORMULE_ELEVE`. Appelle `appliquerFormulaire` (module 28), recalcule `S.brut`, puis `appliquerEtab`.
- `chargerAnnee()` : une seule lecture de `Parametres_generaux` pour les clés `annee`, `etablissement`, `options`, `formulaire`, `classes`, `regimes` et `services_notes` (`S.servicesProfils`, `S.servNotesLigne` ; alpha 0.73.8) ; une valeur `annee` illisible ou qui n'est pas un objet est ignorée sans empêcher la lecture des autres clés. Passe la correspondance du formulaire par `nettoyerCorrespondance` (module 28 ; en cas d'échec, `S.formulaire = null`, lecture automatique). Puis `appliquerEtab` et `appliquerClasses`. Toute autre erreur laisse les réglages par défaut. Depuis l'alpha 0.73.12, les mêmes lignes servent à `lireAccueilProfils` (P134, module 05) et `lireAideQuestions` (P132, module 05 bis) : aucune lecture de plus.
- `appliquerClasses()` : construit `S.classes` à partir du référentiel enregistré (entrées sans `nom` texte écartées ; couleur gardée seulement si c'est une couleur `#hex`, par `couleurSure` du module 02, sinon `#5d6b64` ; `divisions`, `entreprise` et `examen` contrôlés), complété des classes trouvées chez les élèves (marquées `nouvelle`, avec libellé court, couleur de `PALETTE` et type devinés). Met à jour `OPTIONS` (liste enregistrée, réduite aux couples dont la réponse est un texte non vide, sinon `optionsDetectees`), `REF_CLASSES`, `ORDRE_CLASSES`, `EFFECTIFS`, puis appelle `appliquerRegimes`. Appelée par `recalculer` (module 05 ter) à chaque recalcul.
- `appliquerRegimes()` : même principe pour `S.regimes` et `REF_REGIMES` (mêmes contrôles de forme ; catégorie devinée par `categorieAuto`, libellé court par `courtRegimeAuto`, marque `nouveau`).
- `nouvellesClasses()`, `nouveauxRegimes()` : éléments à valider ; servent aux pastilles d'alerte et à l'accueil.
- `optionsDetectees()` : découpe les réponses de la question « options » et les classe par fréquence.

**20.3 Synchronisation** (état et alerte de l'accueil ; l'onglet de l'administration est au module 17 bis)

- `etatSynchro()` : résume `S.syncMeta` : date, ancienneté en jours, statut, échec, trop ancienne (au-delà de `ANNEE.alerteJours`, 7 par défaut), durée, filtres. Renvoie `null` sans `Sync_metadata`.
- `alerteSynchro()` : bandeau de l'accueil en cas d'échec ou de synchronisation trop ancienne, pour les profils qui voient les élèves.

**20.6 Consultation seule**

- `verrouillerLecture(v)` : désactive, dans l'élément `v`, les boutons d'écriture et tous les champs sauf les filtres. Un bouton d'écriture est reconnu au premier mot de son texte (`BOUTON_ECRITURE`), à la classe `retirer` ou à son attribut (`BOUTONS_ECRITURE` : `data-ecriture`, `data-act`, `#f-mouvements`, `#dp-reinit`…). Un bouton de `BOUTONS_NAVIGATION` (onglets, liens, tuiles `data-plan`…) ou de `FILTRES_LECTURE` n'est jamais grisé, quel que soit son texte. Appelée par `appliquerProfil` (module 04) quand le domaine de la page est en `Lecture` (sauf la page Élèves). P94 : ses règles sont découpées en `verrouillerBouton(b)` et `verrouillerChamp(el)`, réutilisées par `verrouillerCommande(el)` et `verrouillerElement(n)` (un élément ajouté et son contenu), que la surveillance de la page (`surveillerVue`, module 04) appelle pour ce qui vient de changer. `preparerTris(v, seulement)` limite la préparation des tris aux tableaux donnés.

**20.7 Tri et filtres mémorisés**

- `tableTriable(tab)`, `colonneEntete(tab, th)`, `trierTable(tab, col, sens)` : tri d'un tableau HTML sur place (nombres, dates jj/mm/aaaa, sinon texte).
- `preparerTris(v, seulement)` : rend triables les tableaux de `v` qui s'y prêtent et réapplique le tri mémorisé. Appelée après chaque affichage (`appliquerProfil`) et par la surveillance de la page (`surveillerVue`, module 04, P94), qui passe dans `seulement` les seuls tableaux ajoutés ou modifiés ; le rang de chaque tableau, qui sert à retrouver son tri mémorisé, reste compté sur tous les tableaux de la page.
- `memoriserFiltres()`, `restaurerFiltres()`, `oublierFiltres()` : écriture, relecture au démarrage et effacement des champs de `FILTRES_MEMO` dans le navigateur. Depuis l'alpha 0.73.12, `FILTRES_MEMO` contient aussi `accueilPerso` (organisation de l'accueil choisie par la personne, P134 ; nettoyée à chaque lecture par le module 05) : Depuis l'alpha 0.73.13 (P134, décision du 8 décembre 2026), « Effacer mes filtres mémorisés » la garde : `oublierFiltres()` remet tout de suite chaque autre champ de `FILTRES_MEMO` à sa valeur de départ (`FILTRES_DEPART`, copie profonde de `S` prise au chargement du module, par `copieFiltre`), retire la clé du navigateur puis n'y réécrit que `{ accueilPerso }` s'il existe, et pose `_filtresMemo = filtresEnJSON()` (même forme que celle qu'écrit `memoriserFiltres`, qui l'utilise aussi) : le rendu suivant ne réécrit donc rien tant qu'aucun filtre ne change. Elle rend `true` si un accueil organisé a été gardé ; le clic (module 05) redessine la page. Le défaut de l'alpha 0.73.12 et d'avant est corrigé : `oublierFiltres` vidait le navigateur sans remettre `S` à zéro, et le rendu suivant réécrivait les valeurs en cours. (L'alpha 0.73.12 effaçait aussi `accueilPerso`.)

**20.8 Annulation et corbeille**

- `libelleLigne(t, l)`, `libelleActions(acts)` : textes lisibles pour la corbeille et le bouton Annuler.
- `domaineTable(t)` : `Infirmerie` pour les deux tables de l'infirmerie, `Donnees_bancaires` pour `Intendance_eleves`, vide sinon. Rangé dans `Corbeille.Domaine`.
- `colonnesRestituables(t, l)` : retire d'une ligne `id`, `manualSort`, les colonnes `gristHelper…` et celles de `FORMULES_CONNUES`.
- `inverser(actions, retours, avant)` : construit les actions inverses. Ajout → suppression ; modification → anciennes valeurs ; suppression → rajout avec le même identifiant ; ajout au journal → nouvelle ligne inversée (« Annulation : … »), car le journal n'est jamais effacé.
- `executerSuivi(actions, opts)` : cœur des écritures. Lit dans Grist l'état d'avant de chaque table modifiée ou vidée, prépare les lignes de corbeille (si la table `Corbeille` existe), envoie le tout en un seul appel à Grist, puis empile l'annulation dans `S.annulations` (20 au plus). P89 : une table n'est lue que si son état d'avant sert (action annulable, ou suppression qui va à la corbeille : une modification `sansAnnulation` ne lit plus rien) ; l'appelant qui vient de lire la table pour cet enregistrement la transmet dans `opts.avant` (`{ table : résultat de fetchTable }`, forme contrôlée par `tableLue`, sinon la table est lue) ; les lignes sont retrouvées par un index par table. Options : `sansAnnulation`, `sansCorbeille`, `libelle`, `avant`. Renvoie le résultat de Grist, sans le retour de l'écriture en corbeille.
- `rechargerTables(tables)` : relance les lectures concernées (`CHARGEUR_TABLE`), puis `recalculer`. P89 : `chargerSuivi` reçoit la liste des tables de suivi touchées (`{ touchees }` : le journal n'est relu que s'il y figure) ; `Candidatures` relance `chargerCandidaturesSeules`, le carnet et les fiches santé `chargerInfirmerie`.
- `majBoutonAnnuler()` : affiche ou cache le bouton « ↶ Annuler » de la barre et celui de l'accueil.
- `annulerDerniere()` : dépile et applique la dernière annulation, sans corbeille ni nouvelle annulation. P140 (alpha 0.73.12) : les actions viennent de `actionsAnnulation(d)` ; si la relecture échoue, l'annulation est remise dans la pile avec un message (« la ligne créée n’a pas pu être relue, rien n’a été annulé ») ; si elle est refusée, rien n'est écrit, les tables sont relues et le bandeau dit « Annulation refusée (…). » suivi de `MSG_LIGNE_COMPLETEE`.
- P140 (alpha 0.73.12), annuler une création. `executerSuivi` note dans l'annulation (`creations`) chaque ligne créée avec les valeurs envoyées (`lignesCreees(actions, retours, siLigneChangee)`, hors tables non suivies et journal). `noterSurCreations(actions)` : une écriture sans annulation faite ensuite par la même personne sur une ligne créée (date de saisie d'un tableau de travail, renumérotation d'un avoir) met à jour les valeurs notées ; elle est appelée par `executerSuivi`, y compris par son chemin direct (`sansAnnulation` et `sansCorbeille`). `actionsAnnulation(d)` relit chaque table qui a des lignes créées (une lecture par table) et rend les actions, ou `null` (refus). `ligneChangee(t, r, champs)` rend `true` si une colonne envoyée n'a plus la même valeur (`memeValeur`, `valeurComparee`, `VIDES` : vide, `0`, `false`, `[]`, `["L"]` se valent) ou si `Modifie_par` désigne une autre adresse que `S.moi` ; sinon la liste des colonnes non envoyées qui ne sont plus vides (hors `colonneDeTrace` : `…_le`, `…_par`, `Le`, `Auteur`, `Email`, `Date_heure` ; hors `FORMULES_CONNUES`). Si cette liste n'est pas vide, `colonnesFormules(t, memo)` lit une fois `_grist_Tables` et `_grist_Tables_column` et ignore les colonnes que Grist calcule ; description illisible : la colonne compte comme une saisie (refus). Une ligne absente de la lecture : la suppression est tentée comme avant. Option `siLigneChangee(ligneRelue)` d'un appelant : une action à la place de la suppression (dates limites d'examen, module 25), ou `null` pour refuser. `Modifie_le` n'est pas comparé (sa valeur à la création n'est pas connue sans une lecture de plus).
- `TABLES_CORBEILLE()`, `tableRestaurable(t)` (alpha 0.73) : liste fermée des tables où la corbeille peut restaurer (`Eleves_hors_demarche`, `Anomalies_decisions`, `Fregata_import`, `Pension_parametres`, `Pension_verrous`, `Pension_avoirs`, `Tableaux_travail`, `Tableaux_valeurs`, `Dossier_scolaire`, `Discipline_conseils`, `Discipline_membres`, `Infirmerie_carnet`, `Modeles_documents`, `Plans_temporaires`, `Notes_services`, `Utilisateurs`, `Droits_profils`), jamais une table `_grist…` ni `Demarche_…`. D'après le commentaire du code, une ligne de `Corbeille` peut être écrite hors du widget puis « restaurée » avec les droits de qui clique : d'où ce contrôle.
- `examinerLot(o)` : refuse un lot qui mêle les suppressions de plusieurs personnes, qui vise une table hors de la liste, qui rétablirait plusieurs adresses dans `Utilisateurs` ou une adresse déjà déclarée ; renvoie `{ groupes, refus, illisibles, sensible }` (`sensible` : le lot touche `Utilisateurs` ou `Droits_profils`). `resumeLot(x)` : ce que la restauration écrira (table, nombre de lignes, adresse et profil rétablis).
- `vueCorbeille()` : page Corbeille. Regroupe les lignes par `Lot` et affiche, pour chacune, « Sera restauré dans » ou le motif du refus. « Restaurer » rajoute les lignes (avec leur identifiant, sinon sans ; jamais l'identifiant d'origine pour `Utilisateurs` et `Droits_profils`), les retire de la corbeille et relit les tables ; un lot `sensible` demande d'abord une confirmation dans la page, qui montre l'adresse et le profil rétablis (`S.corbConf`). « ✕ » puis « Confirmer » supprime le lot pour de bon.

**20.9 Vérification des règles Grist**

- `droitsTexte(t)`, `formuleNorm(f)`, `estRegleProprietaire(r)`, `droitsAttendus(regle)`, `decrireDroits(o)` : lecture et comparaison des règles (les guillemets simples et les espaces ne comptent pas ; la ligne du propriétaire est ignorée).
- `lireRegles(lu)` (alpha 0.73 ; P79 : `lu` est une lecture déjà lancée par `lireTablesRegles`, module 17, pour ne pas lire deux fois) : lit `_grist_ACLResources` et `_grist_ACLRules` ; `lisible` est vrai dès qu'une règle ou une ressource a un contenu. D'après le commentaire du code, Grist n'envoie ce contenu qu'au propriétaire (ou à tous si « Permission de voir les règles d'accès » est cochée), et un document neuf a toujours une première ligne de règle : le propriétaire d'un document sans règle est donc reconnu. Utilisée aussi par le module 30.
- `verifierRegles(lu)` (même paramètre que `lireRegles`) : compare les règles installées à `REGLES`, ligne par ligne et dans l'ordre, après avoir recalculé les colonnes protégées d'après la structure de la table source (`chargerStructureSource`, `majProtectionsForm`, module 28). Contrôle aussi, hors des blocs (`speciaux`) : la structure ouverte aux Éditeurs, les cases « Permission d'accéder à l'entièreté du document pour tous » (bloquante) et « Permission de voir les règles d'accès », les lignes ajoutées aux règles par défaut, les règles de colonnes non prévues (écart seulement si elles autorisent des lettres). Un bloc de colonnes protégées vide reste un écart, sauf si l'administration a confirmé dans Administration › Formulaire que le formulaire n'a aucune question de ce type (`LIB_PROT` nomme les quatre familles). Depuis l'alpha 0.73.3, un domaine sans colonne dans `Droits_profils` ou `Utilisateurs` (`S.domainesAbsents`) est un écart bloquant : sa règle fermerait les colonnes à tous. Renvoie `{ lisible: false }` si le contenu n'est pas lisible, sinon `{ lisible, blocs, attribut, attributOk, speciaux, structureFermee, fregataAbsente, aucune, ecarts }`, et pose `S.alerteProtection` (`{ proprio: true, v }` s'il reste des écarts, sinon `null`) ; chaque bloc : `{ bloc, table, colonnes, etat, ecarts, remarques }` avec `etat` = `conforme`, `absente` ou `différente`. Une règle de colonnes dont la liste diffère est retrouvée par ses colonnes communes : colonne oubliée = écart, colonne en plus = simple remarque.
- `rapportRegles(v)` : HTML du compte rendu.
- `RE_REFUS_STRUCTURE`, `EXPLICATION_STRUCTURE` (alpha 0.73) : reconnaissance d'un refus de Grist sur la structure et explication ajoutée au message d'erreur par le module 30.

**20.9 bis Alerte « données pas encore protégées » (alpha 0.73)**

- `TEMOINS_PROTECTION()` : tables témoins `Infirmerie_sante` et `Infirmerie_carnet`, domaine `Infirmerie`.
- `controlerProtection()` : si les règles sont lisibles (propriétaire), reprend le résultat de `verifierRegles`. Sinon, pour un compte dont le profil n'ouvre pas l'infirmerie, tente de lire une table témoin : si elle renvoie des lignes, les règles ne sont pas (ou plus) posées et `S.alerteProtection` vaut `{ table, domaine }` ; seul le nombre de lignes est utilisé. Rien n'est fait sans profils installés ni pour le propriétaire. Le bandeau rouge est dessiné par l'accueil (module 05).

**20.10 Journal des consultations, conservation** (l'onglet Données et RGPD est au module 17 bis)

- `tracerConsultation(e, donnees, contexte)` : met en file une consultation, une fois par session pour le même élève, la même nature de données et le même contexte ; envoi groupé 1,5 seconde plus tard.
- `envoyerConsultations()` : ajoute les lignes à `Journal_acces`, sans annulation ni corbeille. Sans la table, les lignes sont abandonnées ; une erreur est écrite dans la console.
- `tracerAffichage()` : après chaque affichage, note l'ouverture d'une fiche santé, de l'onglet « besoins » d'une fiche qui contient une réponse médicale, ou du détail d'une pension dont l'IBAN est renseigné. Depuis l'alpha 0.73.3 : aussi l'onglet « besoins » d'un élève qui a un besoin particulier, l'onglet « familles » d'un élève qui a une réponse de situation familiale (profil qui la lit), et tout onglet qui affiche une information protégée reliée ou ajoutée (`famillesOnglet`, module 06). `protegeRenseigne(e, k)` : vrai si le profil lit la famille `k` et que l'élève y a une réponse.

**20.11 Sauvegarde et restauration**

- `sauvegarder(prefixe)` : lit les tables de `TABLES_WIDGET` présentes et lisibles, télécharge le fichier, note la date dans la clé `sauvegarde`. Renvoie l'objet sauvegardé.
- `verifierSauvegarde(j)` : fonction pure appelée par `brancherDonnees` dès la lecture du fichier. Garde seulement les tables de `TABLES_WIDGET` (les autres sont rangées dans `ignorees`) et refuse tout le fichier si une table gardée n'a pas la forme rendue par Grist (une liste `id` d'entiers, des colonnes en listes de même longueur). Renvoie une copie de `j` avec `tables` filtrées et `ignorees`.
- `apercuRestauration()` : affiche le contenu du fichier choisi (et le nombre de tables laissées de côté ; P79 : les tables actuelles sont comptées en même temps) ; après double clic, télécharge d'abord une sauvegarde « Avant restauration », puis, pour chaque table cochée, supprime toutes les lignes et rajoute celles du fichier avec leurs identifiants, sans corbeille ni annulation. Les colonnes calculées sont écartées (lues dans `_grist_Tables` et `_grist_Tables_column`, sinon `FORMULES_CONNUES`), ainsi que les colonnes absentes de la table actuelle. Depuis l'alpha 0.73.13 (P126) : quand `Parametres_generaux` est cochée et que la personne n'est pas propriétaire du document (`lireProprioDocument`, module 10), les lignes `webmail_hotes` en place sont gardées et celles de la sauvegarde ne sont pas reprises (la règle de Grist refuserait tout le lot, et la restauration s'arrêtait en route) ; une ligne de la sauvegarde qui a l'identifiant d'une ligne gardée reçoit un identifiant nouveau (`null` dans `BulkAddRecord`) ; le message de fin ajoute « la liste des webmails autorisés est gardée telle quelle : seul le propriétaire du document la restaure ». Pour le propriétaire, et pour toute autre table, le lot est le même qu'avant.

**20.12 Tables de la version**

- `assurerTablesV48()` : crée `Corbeille` et `Journal_acces` et pose leurs formules de déclenchement.

### Tables Grist

| Table | Action | Colonnes |
|---|---|---|
| `Corbeille` | créée ; une ligne par ligne supprimée ; lignes retirées à la restauration, à la suppression définitive, à l'annulation et à la purge | `Le` (date et heure, `NOW()`), `Auteur` (nom et adresse), `Email` (`user.Email`), `Table`, `Domaine`, `Libelle`, `Lot`, `Donnees` |
| `Journal_acces` | créée ; lignes ajoutées ; lue, exportée et purgée | `Le`, `Auteur`, `Email` (mêmes formules), `Dossier`, `Eleve`, `Donnees` (« médicales » ou « bancaires »), `Contexte` |
| `Parametres_generaux` | lue (clés `annee`, `etablissement`, `classes`, `regimes`, `options`, `formulaire`, `services_notes`) ; écrite ici pour la clé `sauvegarde` (les clés `annee`, `etablissement`, `classes`, `regimes` sont écrites par les onglets du module 17 bis) | `Cle`, `Valeur`, `Modifie_le`, `Modifie_par` |
| `Journal_modifications` | une ligne inversée ajoutée à chaque annulation d'une correction ; archives purgées (onglet Données et RGPD, module 17 bis) | colonnes relues ici : `Champ`, `Eleve`, `Ancienne_valeur`, `Nouvelle_valeur`, `Origine`, `Saisi_le`, `Archive_le` |
| `Connexions` | lignes de plus de 6 mois purgées (onglet Données et RGPD, module 17 bis) | `Email`, `Le` |
| tables de `TABLES_PAR_DOSSIER` (registre des tables, champ `dossier`) | lues ; lignes des élèves absents de la source purgées (onglet Données et RGPD, module 17 bis) | colonne `Dossier` |
| tables de `TABLES_WIDGET` | lues par la sauvegarde ; vidées et réécrites par la restauration | toutes |
| toute table du widget | lue avant chaque modification ou suppression ; réécrite par l'annulation et la restauration | toutes |
| `Sync_metadata` | lue par le module 30, exploitée ici | `last_sync_at`, `last_sync_status`, `last_sync_duration`, `filters_hash`, `force_full_sync`, `demarche_number` |
| `_grist_ACLResources`, `_grist_ACLRules`, `_grist_Tables`, `_grist_Tables_column` | lues | voir `verifierRegles` et `apercuRestauration` |

À compléter : la liste complète des colonnes de `Sync_metadata` et de `Demarche_<n>_dossiers`, et le sens exact de `filters_hash`, relèvent de l'outil OTP. Le code y lit seulement `statuts`, `date_debut` et `date_fin`.

### Formats JSON

| Où | Format |
|---|---|
| `Parametres_generaux`, clé `annee` | `{ "rentree": "jj/mm/aaaa", "demarche": "numéro ou vide", "alerteJours": 7 }` ; `colonnes` (ancien réglage d'avant le module Formulaire, alpha 0.71) n'est plus écrit dans un document neuf depuis l'alpha 0.73.13 (P97) ; un document qui l'a le garde tel quel (`anneeSure` le reprend, il est réécrit avec le reste), et il est encore lu en secours par `calculerCorrespondance` (module 28) |
| clé `etablissement` | `{ "nom", "ville", "adresse", "titre", "termine": bool, "aide"?: { "contact", "lien", "questions": [[question, réponse], …] }, "langues"?: ["Anglais", …], "optionsMax"?: entier de 0 à 20 }` (l'ancien champ `modele` est retiré à l'enregistrement ; `aide`, `langues`, `optionsMax` : alpha 0.73.8, écrits par `ecrireEtab`, valeurs de départ quand ils manquent ou sont mal formés) |
| clé `classes` | liste de `{ "nom", "court", "couleur", "postbac", "divisions": [], "apprentissage", "vacances", "entreprise": [{ "du", "au" }], "examen" }` |
| clé `regimes` | liste de `{ "nom", "court", "categorie" }` |
| clé `options` (lue) | liste de couples `[réponse, libellé]` ; un troisième élément facultatif, le texte écrit dans le dossier quand l'option est cochée, est lu par `texteOption` (module 06) |
| clé `services_notes` | `{ "<nom du profil>": "<service>" }` (alpha 0.73.8) ; seuls les profils existants et les services connus sont gardés |
| clé `sauvegarde` | `{ "le": date ISO, "par": adresse, "tables": nombre }` |
| `Corbeille.Donnees` | la ligne supprimée entière, toutes colonnes comprises (dont `id`) |
| fichier de sauvegarde | `{ "format": "gestion-eleves-sauvegarde", "version", "le", "par", "annee", "tables": { table: colonnes en listes, comme les rend `fetchTable` }, "illisibles": [] }` ; une fois lu, `S._restauration` y ajoute `ignorees` (tables du fichier qui ne sont pas des tables du widget) |
| navigateur, filtres | objet des champs de `FILTRES_MEMO` ; `tris` : `{ "<page>:<rang du tableau>": { "col", "sens", "nb" } }` |
| `S.annulations` (mémoire seulement) | `{ libelle, le, actions, tables }` |

### Points délicats

- **Toute écriture passe par `executerSuivi`.** Avant une modification ou une suppression, la table entière est relue pour garder l'état d'avant : c'est le prix de l'annulation. Un appel avec `sansAnnulation` et `sansCorbeille` évite cette lecture.
- **Annulation partielle possible.** Si l'état d'avant d'une ligne n'a pas pu être lu, `inverser` saute cette action sans prévenir. L'annulation ne vérifie pas non plus que les données n'ont pas changé entre-temps (le message d'erreur le rappelle si Grist refuse).
- **La pile d'annulation vit en mémoire.** Elle est perdue au rechargement de la page. Les purges, la restauration d'une sauvegarde, la suppression définitive et les écritures dans `Connexions`, `Journal_acces` et `Corbeille` ne sont pas annulables.
- **Corbeille et écriture dans le même envoi.** Les lignes de corbeille sont ajoutées dans le même appel que la suppression ; `executerSuivi` retire leur retour pour que l'appelant retrouve ses propres identifiants. Si la table `Corbeille` n'est pas listée pour le compte, la suppression se fait sans corbeille.
- **Durée de la corbeille.** Aucune purge automatique n'existe : les lignes restent jusqu'au clic sur « Purger » de l'onglet Données et RGPD. Les textes le disent (« jusqu'à la purge par l'administration, proposée après 30 jours »).
- **Colonnes calculées et restauration depuis la corbeille.** `colonnesRestituables` ne connaît que `FORMULES_CONNUES` (trois tables). Or la colonne `Eleve` est aussi transformée en formule par `colonneEleveCalculee` (module 13) dans `Vie_scolaire_eleves`, `Weekends_BTS`, `Discipline_conseils`, `Candidatures`, `Infirmerie_sante`, `Infirmerie_carnet` et `Dossier_scolaire`. La restauration d'une sauvegarde, elle, lit les vraies colonnes calculées dans les tables système. À compléter : ce que fait Grist quand on lui envoie une valeur pour une colonne calculée (le banc d'essai recalcule sans refuser).
- **Formules de déclenchement.** `Le`, `Auteur`, `Email`, `Modifie_le`, `Modifie_par` ne sont pas des colonnes calculées : la restauration renvoie leurs anciennes valeurs. À compléter : Grist les conserve-t-il ou les recalcule-t-il ? La réponse décide de qui « possède » une ligne de corbeille restaurée.
- **Sauvegarde.** `TABLES_WIDGET` contient `Eleves_hors_demarche` depuis l'alpha 0.73.2 (lot 3). Seules les tables lisibles par le compte sont sauvegardées (`illisibles` les nomme). À la lecture d'un fichier, `brancherDonnees` contrôle `format` et la présence de `tables`, puis `verifierSauvegarde` la forme de chaque table ; les champs `le`, `par`, `version`, `annee` ne sont pas contrôlés (ils sont seulement affichés, échappés).
- **Trace des consultations différée.** L'envoi part 1,5 seconde après la consultation ; fermer la page avant perd la trace. La trace est faite par le widget lui-même, une fois par session.
- **Consultation seule par le libellé.** `BOUTON_ECRITURE` reconnaît un bouton à son premier mot. Un nouveau bouton d'écriture dont le libellé commence autrement reste cliquable en lecture (Grist refusera l'écriture) ; il faut alors compléter l'expression ou lui donner la classe `retirer` ou un des attributs prévus.
- **Tris mémorisés par rang.** La clé est « page : rang du tableau dans la page ». Deux onglets d'une même page partagent donc la clé ; seul le nombre de colonnes (`nb`) évite d'appliquer un tri au mauvais tableau.
- **Lecture ratée non retentée.** `chargerUneFois` marque faite une lecture en échec ; il faut recharger la page (ou passer par `rechargerTables`) pour la refaire.
- **Ordre au démarrage (module 30).** `chargerProfil` et `chargerAnnee` d'abord, puis `appliquerAnnee`, `restaurerFiltres`, les corrections, `recalculer`. `appliquerAnnee` ne recalcule pas les élèves : l'appelant doit enchaîner avec `recalculer`.
- **Registre des tables (P113, alpha 0.73.10).** Une table nouvelle du widget s'ajoute à `TABLES_DU_WIDGET`, une seule fois : l'installation (`TABLES_INSTALLEES`, onglet Installation du module 17), « Mon accès » (`TABLES_A_TESTER`), la sauvegarde et sa restauration (`TABLES_WIDGET`), la corbeille (`TABLES_CORBEILLE`, `HORS_CORBEILLE`), l'annulation (`HORS_SUIVI`), les libellés (`LIB_TABLE`, `domaineTable`), la purge des élèves partis (`TABLES_PAR_DOSSIER`) et le rechargement (`CHARGEUR_TABLE`) en tirent leurs listes. `ORDRE_SAUVEGARDE` et `ORDRE_INSTALLATION` ne décident que de l'ordre (celui du fichier de sauvegarde et de l'écran ne change pas) : une table absente de l'un vient à la fin, elle n'est jamais oubliée (c'est ainsi que `Eleves_hors_demarche` avait échappé à la sauvegarde, P5). Les règles d'accès (`REGLES`, module 17) ne sont pas tirées du registre : leurs blocs réunissent plusieurs tables par règle, et `REGLES` est évaluée au chargement avant la déclaration de `T_CAND` et `T_DMEM` ; le banc (t37) vérifie que chaque table du registre y a au moins un bloc. Les créations groupées de tables (FREGATA et suivi, tarifs, corbeille et consultations) ne passent pas par le registre.
- **Constantes écrites comme des fonctions.** `FORMULES_CONNUES`, `CHARGEUR_TABLE`, `TABLES_WIDGET` et le registre `TABLES_DU_WIDGET` sont des fonctions évaluées à l'usage : `chargerProfil` est remplacé à la fin du module 30, et le rechargement doit appeler le chargeur du moment.
- **Nom de la plateforme.** Le nom affiché vient de `SERVICE_INSCRIPTION` et `SERVICE_COURT` (module 01) ; le lien de l'onglet Synchronisation est construit avec `ADRESSE_SERVICE`, qui vaut toujours `https://www.demarches-simplifiees.fr`. À compléter : l'adresse à utiliser depuis le changement de nom en Démarche Numérique (une seule constante à changer).

---

## Module 21 : 21_section_21_pensions_avoirs_sur_les.js

### Rôle

Propose et enregistre les avoirs et régularisations sur les trimestres déjà verrouillés (démission, montant revu à la baisse, bourse recalculée).
Affiche l'onglet « Avoirs » de la page Pensions : propositions à traiter, liste des avoirs émis, création à la main.
Édite les avoirs en PDF (une page par avoir), avec le modèle de document « avoir » (moteur de documents, module 14 bis).

### Constantes et état

- `STATUTS_AVOIR = ['À transmettre', 'Transmis']` ; une ligne de statut `Ignoré` marque une proposition écartée.
- `seuilAvoir()` (remplace la constante `SEUIL_AVOIR`, alpha 0.73.8) : écart minimal, en euros, pour proposer un avoir ; réglé dans Tarifs (`S.tarifs.seuilAvoir`), 0,50 € sans réglage (`seuilAvoirSur`, module 11).
- `COLS_BOURSE_AVOIR` : `Bourse_facturee`, `Bourse_recalculee`, `Reliquat_bourse`, `Reversement_bourse`, `Complement_pension` (ajoutées après la création de la table).
- `LIB_REGUL` : libellés « Avoir », « Reliquat de bourse à verser à la famille », « Reversement de bourse dû par la famille », « Complément de pension à facturer ».
- `T_AVO = 'Pension_avoirs'` est défini au module 01.
- Champs de `S` : `S.avoirs` (lignes de la table), `S.avoirsCols` (colonnes présentes), `S.avFiltre` (`demissions`, `baisses`, `ignorees`).

### Fonctions principales

**Calcul**

- `dejaRegul(dossier, periode)` : totaux déjà émis (avoir, reliquat, reversement, complément). `regle(facture, d)` : ce que la famille a déjà réglé, vu de son côté.
- `repartirRegul(facture, d, duNet)` : répartit l'écart entre dû et réglé. Le lycée doit : d'abord un avoir, plafonné à ce qui reste de la facture, le surplus en reliquat de bourse. La famille doit : d'abord un reversement de bourse (dans la limite de la bourse reçue en trop), le reste en complément de pension. Renvoie `{ avoir, reliquat, reversement, complement, delta }`.
- `propositionsAvoirs(base)` : pour chaque élève et chaque trimestre figé, compare le facturé (figé) et le dû actuel (bourse recalculée la plus récente si une régularisation en contient une) ; propose si l'écart atteint `seuilAvoir()`. Renvoie des objets avec `motif` prérempli (« Démission le … » ou « Montant … revu à la baisse »). Appelée par `vuePension` (compteur de l'onglet) et `vueAvoirs`.
- `avoirsEmis()` (hors `Ignoré`), `avoirsDe(dossier, periode)`, `ignoreAvoir(dossier, periode)`, `anneeDebutTarifs()` (module 11 : année du début du premier trimestre ; remplace `anneeAvoir` depuis P101), `prochainNumeroAvoir(prefixe)` : `AV-<année>-NNN` pour un avoir, `RG-<année>-NNN` pour une régularisation sans avoir, numéro suivant le plus grand déjà émis.
- `libelleLot(lot)` (module 12, qui remplace `libLotAvoir` depuis P106), `lignesRegul(z)` : libellés.

**Tables**

- `assurerTableAvoirs()` : crée `Pension_avoirs` avec formules `Cree_le` (`NOW()`) et `Cree_par` (`FORMULE_AUTEUR`), `recalcWhen: 0` ; ou ajoute les colonnes de bourse manquantes.
- `chargerAvoirs()` : remplit `S.avoirs` et `S.avoirsCols`.

**Affichage et actions**

- `vueAvoirs(base, ongletsP)` : dessine l'onglet et branche : « Enregistrer » (crée un avoir ou une régularisation après contrôles : bourse et montant non négatifs, avoir plafonné), « Ignorer » (ligne `Statut: 'Ignoré'`, sans numéro), « Rétablir » (supprime la ligne ignorée), changement de statut (`Transmis_le` = date du jour au format français, effacée si on revient à « À transmettre »), suppression avec confirmation (seulement si non transmis), CSV, PDF de la liste, PDF des avoirs à transmettre, création à la main. Toute action passe par `agir` (crée la table au besoin, applique, relit, redessine).
- `ligneAvoir(x, k, montant, motif, statut, bourseRecalc, z)` (locale) : construit la ligne à enregistrer. Si les colonnes de bourse manquent (installation à compléter), bourse et régularisations sont écrites dans le `Motif`.
- `pdfAvoirs(liste, { apercu, modeleForce })` : un avoir par page (en-tête et pied du modèle, tableau d'informations, montant de l'avoir, encadrés reliquat, reversement ou complément, motif, textes avant et après du modèle). Titre « AVOIR N° {numero} » ou « RÉGULARISATION N° … ». Avec `apercu`, renvoie le PDF au lieu de le télécharger (utilisé par l'aperçu des modèles, `pdfExemple`, module 14 bis). Appelle `chargerJsPDF`, `modelePDF`, `varsModele`, `remplirModele`, `enteteCourrier`, `piedCourrier`, `paragraphesPDF`, `pdfTexte` (modules 14 et 22). Depuis l'alpha 0.73.11 (P120), le document est fabriqué par `pdfAvecPolice` (module 14).

### Tables Grist

- `Pension_avoirs` (créée, colonnes ajoutées, lue, écrite, lignes supprimées) : `Numero`, `Dossier`, `Eleve`, `Classe`, `Periode`, `Lot`, `Tiers`, `Mode`, `Montant_facture`, `Montant_du`, `Bourse_facturee`, `Bourse_recalculee`, `Reliquat_bourse`, `Reversement_bourse`, `Complement_pension`, `Montant`, `Motif`, `Statut`, `Commentaire`, `Cree_le` (DateTime, formule), `Cree_par` (formule), `Transmis_le`. Tous les montants sont enregistrés en texte. `Commentaire` est créée mais jamais écrite par ce module.

### Points délicats

- La numérotation est calculée dans le navigateur à partir des avoirs déjà chargés : deux personnes qui créent un avoir en même temps peuvent obtenir le même numéro, et supprimer le dernier avoir libère son numéro.
- Une proposition ignorée est une vraie ligne de `Pension_avoirs` (statut `Ignoré`) ; « Rétablir » la supprime (elle passe par la corbeille).
- Le plafond d'un avoir saisi à la main (`#av-m-creer`) ne tient compte que des avoirs déjà émis, pas des reliquats ou reversements ; le contrôle des propositions passe par `p.deja` (avoirs seulement) de la même façon.
- Si l'agent réduit à la main le montant d'un avoir proposé, la différence n'est reportée nulle part (commentaire du code).
- L'année des numéros vient du premier trimestre des tarifs (`anneeDebutTarifs`, module 11) : changer les dates de T1 change le préfixe des numéros suivants. Depuis l'alpha 0.73.13 (P101), les titres de la page et de la liste PDF prennent l'année de la date de rentrée (`anneeScolaire`), et les noms des fichiers CSV et PDF de la liste celle de `anneeRentree()` (module 01), mais pas les numéros : une série « AV-2026-… » commencée continue jusqu'au bout, même si la date de rentrée est modifiée en cours d'année. Les numéros déjà donnés ne sont jamais réécrits, et le suivant reste unique (maximum de la liste et du compteur `compteur_avoirs`, plus un : P40). Choix fait pendant la réalisation, à faire valider par le propriétaire ; autre piste : prendre l'année de rentrée pour une série nouvelle seulement, quand aucun avoir de l'année n'existe encore.

---

## Module 22 : 22_section_22_modeles_de_documents_tous.js

### Rôle

La page « Modèles de documents » : la liste de tous les PDF du widget, et pour chacun sa mise en page, ses options de contenu et ses textes, avec un aperçu en direct sur des données d’exemple ; l’onglet « Réglages communs (charte) ».
Depuis P116 (alpha 0.73.10), le moteur de documents (catalogue, lecture et écriture des modèles dans `Modeles_documents`, champs, en-tête et pied des courriers, lettres d’une page, exemples, aperçu par pdf.js) est au module 14 bis ; ce module ne garde que la page de réglage.

### Constantes

`CONDITIONS_PDF` (P73) : condition d’affichage de quatre documents dans la liste (voir `CATALOGUE_PDF`, module 14 bis). Variables du module : `_apercuJeton`, `_apercuMinuterie` (un seul aperçu à la fois, le plus récent gagne).

### Champs de `S`

- `S.modOnglet` (`documents` ou `commun`), `S.modOuvert` (clé du document affiché), `S.modBrouillon` (`{ cle, d }`, réglages en cours), `S.modModifie`, `S.modQuitter` (changement de document en attente de confirmation), `S.modConfOrigine`, `S.modQ` (recherche), `S.modBlocs` (blocs repliés), `S._modChamp` (dernier champ de texte qui a eu le focus).

### Fonctions

**Aperçu**

- `planifierApercu(delai)`, `rendreApercuModele()` : aperçu différé de 450 ms après chaque réglage ; seul le dernier demandé s’affiche.

**Page**

- `iconeMEP`, `choixSegmente`, `iconeDoc`, `persoModele`, `listeModelesHTML`, `champsAide`, `reglagesMiseEnPage`, `reglagesContenu`, `reglagesTextes` : morceaux de HTML de la page.
- `lireTextesModele()` : recopie dans le brouillon les textes et options saisis (sans redessiner pendant la frappe). `majOption(o, v)` : une option égale à sa valeur par défaut n’est pas enregistrée. `marquerModifie()` : active « Enregistrer » et relance l’aperçu.
- `vueModeles()`, `brancherModeles(cle, nom, type, peut)` : onglet Documents (liste, réglages, aperçu, enregistrement, retour au modèle d’origine en deux clics, changement de document en deux clics si le brouillon n’est pas enregistré).
- `formulaireCommun(peut)`, `brancherCommun(peut)` : onglet « Réglages communs (charte) » ; un logo choisi est enregistré aussitôt avec les autres champs du formulaire. Alpha 0.73.8 (P59) : rubrique « Signataire des courriers » (`signataireFonction`, `signataireNom` du modèle `_commun`), lue par `signataireCommun()` ; un signataire vide n'est pas enregistré.

### Tables Grist

`Modeles_documents`, lue et écrite par les fonctions du module 14 bis (`chargerModeles`, `enregistrerModele`, `supprimerModele`).

### Points délicats

- `brancherCommun` enregistre tous les champs du formulaire, y compris le nom, la ville et l’adresse de l’établissement : une fois enregistrés, ils ne suivent plus la fiche établissement (`ETAB`).
- Pas de limite de poids pour les logos de la charte, alors que le conseil de discipline refuse plus de 400 Ko. L’image est rangée en base64 dans une cellule.
- `iconeDoc` ne connaît que les types du catalogue (`lettre`, `avoir`, `special`, les autres : ▤) ; l’entrée `courrier`, qui ne servait à aucun document, est retirée en alpha 0.73.10 (P97). Les courriers de publipostage ont leur icône ✉ écrite à part, dans `listeModelesHTML`.

---

## Module 23 : 23_section_23_secretariat_publipostage_libre_certificats.js

### Rôle

La page « Publipostage » : certificats de scolarité, attestations, courriers aux familles, en PDF (une page par destinataire) ou en courriels préremplis.
Un courrier est un texte avec des champs écrits en clair entre accolades (`{Prénom de l’élève}`) ; ses réglages sont rangés dans `Modeles_documents` sous la clé `courrier:…`.
Le module calcule la valeur de chaque champ pour chaque destinataire, en respectant les droits du profil (un champ d’un domaine fermé reste vide).

### Constantes

| Nom | Contenu |
|---|---|
| `COURRIERS_DEFAUT` | Trois courriers d’origine : `certificat-scolarite`, `attestation` (type attestation, à l’élève), `courrier-familles` (type lettre, à chaque responsable). |
| `DEST_PUBLI` | `eleve`, `resp1`, `resps`. |
| `GROUPES_CHAMPS` | `[clé, titre, couleur, domaine]` : Élève, Famille et destinataire, Scolarité (tous) ; Intendance, Vie scolaire, Dossier scolaire et examens, Tableaux de travail (domaine requis) ; Établissement et document. |
| `CHAMPS_COURRIER` | Les champs fixes : `{ g, k, l, v(x), aide }` (groupe, clé technique, libellé en clair, fonction de valeur, aide). |
| `ALIAS_CHAMPS` | `{ salutation: 'appel' }`. |
| `RE_JETON` | `/\{([^{}\n]{1,90})\}/g`. |
| `SIGNATAIRE_DEFAUT` | `{ signataireFonction: 'Le Proviseur', signataireNom: '' }` : valeur de départ. `signataireDefaut()` (alpha 0.73.8, P59) la remplace par le signataire des Réglages communs quand il est saisi ; `courrierOrigine(c)` ouvre alors le certificat et l’attestation d’origine par cette fonction (« soussignée » si elle commence par « La », « Mme » ou « Madame »). Un courrier enregistré avec son signataire ou son texte garde les siens. |
| `TAILLE_LOT_MAILS` | 40 adresses par courriel groupé : valeur de départ. La taille utilisée est `lotMailsPubli(m)`, c’est-à-dire `tailleLotMails` du réglage « Messagerie » (module 10, alpha 0.73.8). |

Variables du module : `_indexChamps` (index des champs et sa signature), `_ppJeton`, `_ppMinuterie` (aperçu).

### Champs de `S`

- Créés : `S.ppCourrier` (clé du courrier affiché), `S.ppBrouillon` (`{ cle, d }`), `S.ppModifie`, `S.ppQuitter`, `S.ppConf`, `S.ppDest`, `S.ppStatut`, `S.ppClasse`, `S.ppRegime`, `S.ppQ`, `S.ppExclus` (Set des élèves décochés), `S.ppApercu` (rang du destinataire affiché), `S.ppListeQ`, `S.ppBlocs`, `S.ppGroupe`, `S.ppChampQ`, `S._ppChamp`, `S.ppMail` (`{ mode }`, fenêtre des courriels ouverte), `S.ppOutil` (`bnum` ou `mailto`), `S.ppOuverts` (Set des courriels ouverts).
- Lus : `S.eleves`, `S.modeles`, `S.tarifs` (modules de facturation, tarif du régime), `S.tableaux` et `S.valeurs` (tableaux de travail), `S.droits`, `S.messagerie`, `S.dsc` (pièces), `S.santeMaj` (indirectement).

### Fonctions

**Valeurs des champs**

- `pensionPubli(x)`, `sommePubli`, `trimPubli`, `respPubli`, `civiliteDest` : valeurs calculées pour un contexte `x = { e, dst, c, f, V0 }` (élève, destinataire, courrier, féminin, valeurs du document) ; la pension (`calculPension`, module 12) est gardée dans `x._pension`.
- `valeurPubliTab(t, c, e)` : cellule d’un tableau de travail pour l’élève.
- `champsDynamiques()` : un champ par module de facturation (`module:<id>`), par information du formulaire (`champsFormCourrier`, module 23, et `libresForm`, module 28 ; ni santé ni banque ; besoins particuliers et situation familiale avec leur famille `prot`, d'après `protLibre` pour une information ajoutée) et par colonne de tableau de travail visible (`tab:<tableau>:<colonne>`). Dans `CHAMPS_COURRIER`, `{Aménagements accordés}` porte `prot: 'besoins'` (alpha 0.73.3).
- `indexChamps()` : index par clé et par libellé normalisé ; refait quand la signature change (modules, tableaux, droits, formulaire).
- `champDeJeton(j)`, `groupeDe`, `champLisible(ch)` (faux si le domaine du groupe est à Aucun, ou depuis l'alpha 0.73.3 si le profil ne lit pas la famille `prot` du champ), `domaineChamp(ch)` (domaine qui manque, nommé dans la bulle de la puce et sous le texte), `jetonsDuTexte`, `champsDuTexte`, `textesCourrier(d)`. Un champ non lisible reste vide dans le courrier.
- `remplirPubli(t, V)` : remplace les champs ; un nom inconnu reste tel quel. `textesEnClair(t)` : remplace les anciens noms techniques par les libellés.
- `varsPubli(c, dst, champs)` : valeurs des seuls champs présents dans les textes, plus `ville`, `date_longue`, `signataire_nom`, `signataire_fonction`.

**Courriers et destinataires**

- `courriersPublipostage()` : courriers d’origine (personnalisés ou non) puis courriers créés (`courrier:perso-…`, triés par identifiant de ligne). Reprise : un courrier d’origine personnalisé avant l’alpha 0.69 sans `mailLettre` garde son propre message.
- `destinatairesPubli(e, mode)` : `{ e, qui, nom, civ, email, adresse }` pour l’élève, le responsable 1 ou chaque responsable renseigné.
- `selectionPubli(mode)` : élèves filtrés (statut, classe, régime, recherche), élèves cochés, destinataires, nombres sans adresse postale ou sans adresse électronique.
- `destExemplePubli()`, `courrierPubli()` (courrier affiché, avec le brouillon), `destApercuPP()`.
- `pageCourrier(doc, c, dst, taille, M)` : une page (en-tête et pied de la charte, lettre ou attestation, texte, signature) ; renvoie l’ordonnée de fin.
- `docCourriers(c, dests, M)` : un document, une page par destinataire, texte réduit de 11 à 8,5 s’il déborde.
- `planifierApercuPP`, `rendreApercuPP()` : aperçu réel d’un destinataire (via `pagesPDFDans`, module 14 bis).
- `pdfPublipostage(c, dests)` : télécharge le PDF.
- Depuis l'alpha 0.73.11 (P120), l'aperçu et le PDF appellent `docCourriers` par `pdfAvecPolice` (module 14) : refait avec la police complète si un texte en a besoin.

**Champs à insérer et vérification**

- `libelleDomaine`, `pucesChampsHTML()`, `champsPubliHTML(cible)` : puces des champs par groupe ou par recherche, avec la valeur pour le destinataire de l’aperçu au survol.
- `distanceTexte(a, b)` (distance d’édition), `procheChamp(j)`, `verifChampsHTML(texte)` : champs inconnus (avec proposition « Corriger »), anciens noms (« Les écrire en clair »), champs hors droits.

**Page**

- `listeCourriersHTML`, `vuePublipostage()`, `brancherPublipostage(c, peut)` : liste, blocs « Destinataires », « Lettre (PDF) », « Courriel », aperçu, pied (« Enregistrer le texte », « PDF », « Courriels », « Liste (PDF) », « CSV »). « Dupliquer » et « + Nouveau courrier » enregistrent aussitôt une nouvelle ligne `courrier:perso-<horodatage>`.

**Courriels**

- `champsPersonnels(t)`, `texteBrut(t)` (retire `**`), `corpsMailDe(d)` (texte de la lettre suivi de `{Signature des courriels}` si `mailLettre`, sinon `corpsMail`), `mailPubli(c, dst)`.
- `modaleMailsPubli(c, dests)`, `brancherMailsPubli(c, dests)` : fenêtre « Courriels » : un lien par destinataire, ou des lots en copie cachée (40 adresses, ou la taille réglée) ; liens `mailto:` ou webmail (`lienBnum`, module 10). Alpha 0.73.8 : nom du webmail, signature et taille des lots viennent du réglage « Messagerie » ; avec « Pas de webmail », seule « Ma messagerie » est proposée ; l’adresse saisie dans `#ppm-url` vaut jusqu’à la fin de la session (`S.ppUrl`) et, avec « Journal = Modification », `#ppm-url-garder` l’enregistre pour tous. Alpha 0.73.11 (P126) : avec une liste de webmails autorisés remplie (module 10), un hôte hors de la liste laisse les boutons « Ouvrir » et « Ouvrir le courriel » sans adresse (`poserLienWebmail`, message au clic, courriel non noté « ouvert ») et `#ppm-url-garder` caché ; « Ma messagerie » reste possible. P127 ne change rien ici : le message du publipostage est le courrier destiné à la famille, il reste entier dans le lien. Le publipostage ne propose que trois champs « Montant du trimestre 1 à 3 » (`pension_t1` à `pension_t3`). Le widget n’envoie rien lui-même.

**Réponses du formulaire dans les courriers**

- `champsFormCourrier()`, `sigForm()` (P117 : venues du module 28) : champs de courrier `form:<clé>` (sauf pièces jointes, santé et banque ; besoins et situation familiale marqués `prot`) et signature de cache pour le publipostage. Pour un profil qui ne lit pas la famille, la question est absente des dossiers : le champ reste connu (et vide) si le formulaire la contient, pour qu’un modèle écrit par le secrétariat n’affiche pas le jeton tel quel.
- `paysResp(e, n)`, `adresseResp(e, n)` (P117 : venues du module 28) : adresse d’un responsable avec le pays en dernière ligne (`sansFrance`, module 28).
- `COUVERT_COURRIER`, `GROUPE_COURRIER` (P117 : venues du module 28) : informations du formulaire déjà couvertes par un champ de `CHAMPS_COURRIER` et groupe des autres. Liste écrite à la main, comme `COUVERT_TAB` (module 08).

### Tables Grist

| Table | Colonnes | Écrite par |
|---|---|---|
| `Modeles_documents` | voir module 14 bis ; lignes `courrier:certificat-scolarite`, `courrier:attestation`, `courrier:courrier-familles`, `courrier:perso-<horodatage>` | « Enregistrer le texte », « Dupliquer », « + Nouveau courrier », « Rétablir le texte d’origine », « Supprimer ce courrier » |

Lectures indirectes (par les valeurs des champs) : pensions, intendance, vie scolaire, dossier scolaire, tableaux de travail, formulaire.

### Format JSON d’un courrier

`{ nom, type: 'attestation' | 'lettre', destinataire: 'eleve' | 'resp1' | 'resps', titre, objet, corps, signataireFonction, signataireNom, sujetMail, corpsMail, mailLettre }`. Pour un courrier d’origine, tout le brouillon est enregistré, pas seulement les différences.

### Points délicats

- P93 : `docCourriers` calcule `varsPubli` une fois par destinataire et le passe à `pageCourrier(doc, c, dst, t, M, V)` ; la taille est cherchée par `tailleQuiTient` dans un seul document d’essai (`documentEssai`, par `lettreAjustee`, module 14 bis, P104).
- P84 : `indexChamps` recalcule sa signature (avec `JSON.stringify(S.droits)`, les tableaux, le formulaire) une fois par traitement synchrone : `avecIndexTenu(f)` tient l’index le temps de `f` et le relâche (`try / finally`), pour `remplirPubli`, `textesEnClair`, `champsDuTexte`, `champsPersonnels`, `varsPubli`, `verifChampsHTML`, `pucesChampsHTML`, `mailPubli`, `modaleMailsPubli` et `docCourriers`. Un tableau ajouté ou des droits changés sont vus dès l’appel suivant. Dans la fenêtre des courriels, `mailsPrepares(c, dests)` prépare objets et textes une fois ; `brancherMailsPubli` les reprend pour ses liens puis les oublie (`_mailsPP`), et les refait si la version des données (module 05) a avancé ; l’objet, le message et « À » du mode groupé ne refont que les liens des lots (`majLiensLots`).
- La fenêtre des courriels calcule `mailPubli` deux fois par destinataire (tableau, puis liens).
- En Lecture sur `Secretariat`, les listes `#pp-statut`, `#pp-classe`, `#pp-regime`, la case `#pp-tout` et les cases des élèves (`data-pp-el`) restent actives : elles figurent dans `FILTRES_LECTURE` depuis l'alpha 0.73.6 (proposition P13). On peut donc choisir les élèves avant de faire le PDF.
- L’adresse du Mél saisie dans la fenêtre des courriels sert pour la session et n’est pas enregistrée.
- `optionsEleve` (utilisée par le champ « Options ») est au module 02 depuis P112.

---

## Module 24 : 24_section_24_dossier_scolaire.js

### Rôle

La page « Dossier scolaire » du secrétariat : pour chaque élève et chaque pièce du dossier d’inscription, le lien de partage du scan rangé sur Fichiers, son état, sa date de validité et une note ; plus les pièces annexes hors liste.
Chaque rubrique de pièces est rattachée à un service (secrétariat, intendance, infirmerie, vie scolaire) ; la colonne `Service` permet aux règles Grist de ne montrer à chaque service que ses pièces, et le module fournit les raccourcis affichés dans ces services (`bandeDossier`, `piecesDetaillees`).
Il fournit aussi à la page Examens (module 25) les fonctions de pièce et la fenêtre de saisie (gommettes « virtuelles » `examen:fiche` et `examen:eps`).

### Constantes

| Nom | Contenu |
|---|---|
| `SERVICES_DOSSIER` | `secretariat`, `intendance`, `infirmerie`, `viesco` avec leur libellé. |
| `DOMAINE_SERVICE_DSC` | Domaine de droits de chaque service (`Intendance`, `Infirmerie`, `Vie_scolaire`). |
| `ETATS_PIECE`, `SYMBOLE_ETAT`, `ETATS_CONNUS` | États `''` (à traiter), `recu`, `verifier`, `probleme`, `manquant`, `nc`, leur libellé, leur aide et leur symbole. |
| `CONDITIONS_PIECE` | Conditions de demande d’une pièce : véhiculés, internes, demi-pensionnaires, familles prélevées, mineurs, majeurs, nouveaux, boursiers, apprentis. |
| `COULEURS_RUBRIQUE` | Palette des rubriques. |
| `LISTE_TYPE_DOSSIER()` | Liste de départ : 5 rubriques, 14 pièces. |
| `ANCIENNES_PIECES`, `STATUT_ANCIEN` | Où lire les pièces saisies avant l’alpha 0.63 (colonnes de l’intendance, documents de la fiche santé) et traduction des anciens statuts. |
| `COLS_DSC` | Colonnes de données de la table. |
| `PIECES_EXAMEN`, `RUBRIQUES_EXAMEN` | Pièces `examen:fiche` et `examen:eps` et leurs rubriques (secrétariat, infirmerie). |
| `SUGGESTIONS_ANNEXES` | Noms proposés pour une pièce annexe. |
| `servicesAnnexe(nom)`, `annexePermise(nom, svc)`, `MSG_ANNEXE(nom)` | Alpha 0.73.3 (décisions du 3 décembre 2026) : d'après le nom normalisé (`normF`, `ressembleProt`, `RE_BESOINS`, module 28), une pièce de la situation familiale ou d'identité n'est permise qu'au secrétariat ou à la vie scolaire (`familialeAnnexe`, alpha 0.73.4), un PAP, PAI, PPS, aménagement ou une notification MDPH qu'au secrétariat ou à l'infirmerie ; `null` : tous les services. |

### Champs de `S`

- Créés par `chargerDossierScolaire` : `S.dsc` (`Map` « dossier|pièce » → ligne), `S.dscAnnexes` (`Map` dossier → lignes `annexe:…`), `S.dscRefLigne` et `S.dscRefSauve` (ligne `_referentiel` et liste nettoyée), `S.exaRefLigne` et `S.exaRef` (ligne `_examens` et son JSON).
- État de la page : `S.dscVue` (`dossiers` ou `reglages`), `S.dscClasse`, `S.dscFocus`, `S.dscQ`, `S.dscIncomplets`, `S.dscRubriques` (filtre), `S.dscMode` (`ouvrir` ou `completer`), `S.dscOrdre` (ordre des élèves pour « élève suivant », aussi posé par le module 25), `S.dscPop` (`{ eid, pid, statut }`), `S.dscAncre`, `S.dscAnn` (`{ eid, edition, confirmer }`), `S.dscBrouillon`, `S.dscConfSuppr`.
- Lus : `S.eleves`, `S.santeMaj` et `S.intendance` (anciennes pièces), `S.classes`, `S.regimes`.
- `window.__dscEcoute` : garde pour poser une seule fois les écouteurs du document.

### Fonctions

**Lecture, écriture, liste des pièces**

- `chargerDossierScolaire()` : lit toute la table et range les lignes selon leur nature (liste, examens, annexes, pièces) dans une copie construite à part (`copieDsc(lignes)`), posée en une fois à l'arrivée de la lecture : `S.dsc`, `S.dscAnnexes`, `S.dscRefLigne`, `S.dscRefSauve`, `S.exaRefLigne`, `S.exaRef` et `S.dscDoublons` sont remplacés ensemble. Jusque-là la copie précédente reste en place (la toute première lecture pose une copie vide à son départ). Deux lectures qui se chevauchent ne remplissent donc jamais la même copie (chaque pièce annexe y était rangée deux fois), et un numéro d'ordre pris au départ (`ordreLectures`, module 02) empêche une lecture partie plus tôt de remplacer la copie d'une lecture partie plus tard : elle est refaite. Erreur ignorée : copie vide, non datée (`S.dscLuLe = 0`) ; la marque « copie douteuse » (`_dscDouteuse`) est retirée en alpha 0.73.12, la table étant toujours lue avant d’écrire (P139) ; table absente : copie vide, non datée. Rend la table lue, ou `null`.
- `assurerTableDossier()` : crée la table (colonnes de `COLS_DSC`, `Modifie_le`, `Modifie_par`, `Eleve`) si la structure est modifiable.
- `listeDsc` (appuyée sur `texteRelu`, module 02, qui remplace `texteDsc` depuis l'alpha 0.73.9), `nettoyerRefDossier(R)` : reconstruit la liste relue champ par champ (couleur `#hex`, service connu, textes) ; renvoie `null` si elle est inutilisable.
- `refDossier()` : liste enregistrée, sinon liste type (`type: true`) ; `refDossierDe(sauve)` : la même pour une liste donnée (celle de la lecture en cours, dans `copieDsc`).
- `rubriqueDe`, `servicePiece`, `piecesService(svc)`, `pieceDsc(pid)`.
- Droits : `voitDossier()`, `peutVoirServiceDsc(s)`, `peutModifierServiceDsc(s)`, `peutReglerDossier()` (Dossier scolaire ou Administration en Modification), `peutCompleterDossier()`.
- `enregistrerRefDossier(R)` : écrit la ligne `_referentiel` et met à jour la colonne `Service` des pièces déjà saisies dont la rubrique a changé de service (`BulkUpdateRecord`).

**État d’une pièce**

- `modePreleve(e)`, `pieceConcerne(p, e)` : pièce demandée à l’élève selon ses classes, régimes et conditions ; `examen:fiche` si la classe a un examen, `examen:eps` si l’élève a une dispense.
- `pieceAncienne(e, id)` : saisie d’avant l’alpha 0.63 (intendance, fiche santé), lue en secours.
- `etatPiece(e, p)` : `{ statut, lien, validite, note, par, le, ligne, ancienne, auto, expire, bientot }` ; `auto` = « non concerné » par la règle de la pièce ; `bientot` = moins de 30 jours.
- `etatEffectif`, `pieceRecue`, `pieceManquante`, `pieceAVerifier` : une pièce reçue mais expirée compte comme non conforme.
- `bilanEleve(e, pieces)` : `{ total, ok, complet, manque, verif }`.
- `enregistrerPiece(e, p, champs)` : ajoute, met à jour ou retire (si tout est vide) la ligne de la pièce ; une ligne d’examen qui a des `Donnees` n’est jamais retirée. P141 (alpha 0.73.12) : mise en file (`enFile(T_DSC, …)`, même file que `majDonneesExamen` et `enregistrerDateLimite`) devant `enregistrerPieceSeule` ; un double clic crée la pièce une fois, puis la modifie. P139 : la table lue avant d’écrire est transmise comme état d’avant pour une création aussi.
- `piecesAnciennesAReprendre()`, `reprendreAnciennes()` : copie les anciennes saisies dans la table par lots de 300.

**Gommettes, bulle, fenêtre de saisie**

- `isoDeFr`, `frDeIso` (dates jj/mm/aaaa ↔ aaaa-mm-jj) et `libelleDe` : au module 02 depuis P112.
- `gommette(e, p, s, { edition, petite })` : pastille d’une pièce ; lien vers le document si un lien existe et qu’on n’est pas en mode saisie.
- `bandeDossier(e, service)` : raccourci compact d’un service (utilisé par les modules 12 et 19). `piecesDetaillees(e, service, filtre)` : liste détaillée (modules 06, 12, 19).
- `bulleDossier(g)`, `cacherBulle()` : bulle au survol.
- `placerPop`, `fermerPop`, `ouvrirPop(eid, pid, ancre)`, `enregistrerPop(suivant, effacer)` : fenêtre de saisie ; Entrée enregistre et ouvre la même pièce de l’élève suivant (`S.dscOrdre`). Un lien collé sans état choisi passe l’état à « Reçue ».

**Pièces annexes**

- `visibiliteAnnexe`, `annexesEleve`, `ouvrirAnnexes`, `fermerAnnexes`, `annexesFermables`, `dessinerAnnexes`, `focusAnnexe`, `enregistrerAnnexe`, `apresAnnexe` : panneau à droite ; une annexe est une ligne `annexe:<base36>` avec `Statut` « recu ». Le nom du fichier du lien collé sert de proposition de nom. Depuis l'alpha 0.73.3, `dessinerAnnexes` grise les services non permis pour le nom saisi (`restreindre`, note `#ann-reserve`) et marque « à restreindre » une annexe déjà rangée ailleurs ; `enregistrerAnnexe` refuse un service non permis.

**Navigation et écouteurs**

- `voirDossierEleve(id)` : ouvre la page sur la classe de l’élève.
- Écouteurs globaux (clic, clic droit, survol, focus, Échap, défilement de `#vue`) posés une seule fois.

**Page**

- `pdfManquants(eleves)` : PDF « pièces manquantes » (modèle `dossier-manquants`, options « Une classe par page » et « à vérifier »).
- `vueDossier()`, `brancherDossierCommun()` : onglet « Dossiers des élèves » (intercalaires de classes, feuille élèves × pièces, jauge, filtres, CSV).
- `reglagesDossier()`, `brancherReglagesDossier()` : onglet « Pièces et rubriques », sur un brouillon `S.dscBrouillon`.

### Tables Grist

| Table | Colonnes | Créée par | Écrite par |
|---|---|---|---|
| `Dossier_scolaire` | `Dossier`, `Piece`, `Libelle`, `Service`, `Statut`, `Lien`, `Validite`, `Note`, `Donnees`, `Modifie_le` (`NOW()`), `Modifie_par` (`FORMULE_AUTEUR`), `Eleve` (formule) | `assurerTableDossier` | modules 24 et 25 |

Natures de lignes : pièce (`Dossier` = numéro, `Piece` = identifiant de la pièce) ; annexe (`Piece` = `annexe:…`) ; liste des pièces (`Dossier` = `Piece` = `_referentiel`, `Service` vide) ; dates limites d’examen (`_examens`) ; données d’examen (`examen:fiche`, `examen:eps`, `examen:amenagements`).

### Formats JSON

- Ligne `_referentiel`, colonne `Donnees` : `{ rubriques: [{ id, nom, couleur, service }], pieces: [{ id, nom, court, rubrique, validite, conditions: [], classes: [], regimes: [] }] }`.
- `Statut` : `''`, `recu`, `verifier`, `probleme`, `manquant`, `nc`. `Validite` : jj/mm/aaaa.

### Points délicats

- Un service modifié dans une rubrique change la colonne `Service` des lignes existantes : c’est ce qui change leur visibilité sous les règles Grist.
- La restriction des pièces annexes par leur nom est un contrôle du widget : une ligne écrite hors du widget, ou dont le nom ne ressemble à rien de connu, suit seulement la règle de `Dossier_scolaire` (colonne `Service`).
- La ligne `_referentiel` est lisible par tous et peut être réécrite dans Grist : d’où `nettoyerRefDossier` à chaque lecture.
- P86 : après une ligne écrite, la table n’est plus relue : `ecrireDsc`, `apresEcritureDsc` et `majLocaleDsc` mettent à jour `S.dsc`, `S.dscAnnexes` et `S.exaRef` avec les valeurs envoyées et le numéro de ligne rendu par Grist (l’auteur affiché vient d’une relecture faite à la première écriture de la session). Relecture complète quand le compte n’est pas reconnu (`S.moiExact` vide), qu’une pièce à deux lignes est effacée (`S.dscDoublons`), que la ligne est introuvable, qu’une lecture est en cours au retour de l’écriture ou a commencé ou fini pendant l’écriture (`_dscEnLecture`, `_dscLectures`), que l’écriture est refusée, que la dernière lecture a plus de 30 secondes (`FRAICHEUR_DSC`, `S.dscLuLe`), que la copie n'est pas datée (dernière lecture échouée ou table absente : `S.dscLuLe = 0`), ou que la ligne figure plus d'une fois parmi les pièces annexes en mémoire (une copie fausse ne se répare pas par une mise à jour locale).
- La relecture d’après écriture servait aussi de contrôle à l’enregistrement suivant : `enregistrerPiece` et `enregistrerDateLimite` choisissent entre créer, modifier et retirer d’après la copie en mémoire. Depuis l’alpha 0.73.12 (P139), ils lisent la table **avant** d’écrire dans tous les cas (`lireAvantDsc`, qui appelle toujours `lireDscPourEcrire` ; `majLocalePossibleDsc`, `_dscMajLocale` et `_dscDouteuse` sont retirés). Avant, cette lecture n’avait lieu que si la relecture d’après écriture n’avait plus lieu (auteur appris pour ce compte, ou copie déjà mise à jour sans relecture) : au premier enregistrement de la session et pour un compte non reconnu, le choix se faisait d’après la copie lue plus tôt. Ils la transmettent comme état d’avant (`opts.avant`) : une pièce ou la ligne des dates limites créée entre-temps par une autre personne est modifiée, jamais créée une seconde fois. Une pièce créée coûte une lecture avec un compte reconnu (avant l’écriture au lieu d’après), deux au premier enregistrement de la session et avec un compte non reconnu (avant et après, P139) ; une pièce modifiée ou retirée une au lieu de deux ; une pièce annexe (ajoutée sans ligne à retrouver, modifiée ou retirée par son numéro de ligne) aucune de plus que celle de « ↶ Annuler ». Les saisies d’une autre personne sur les pièces sont vues à chaque enregistrement, comme avant ; ses pièces annexes au plus tard à l’enregistrement qui suit 30 secondes. Quand cette lecture reste sans réponse alors que la table existe (demande perdue, table illisible), l'enregistrement s'arrête avec une erreur (`lireDscPourEcrire`, qui lit puis appelle `arreterSansLecture`, module 02 : « le dossier scolaire n’a pas pu être relu avant d’écrire : rien n’a été enregistré. Réessaie. ») : écrire d'après une copie vide créerait une seconde ligne pour la même pièce, ou une seconde ligne de dates limites. Table absente de la liste des tables (pas installée, ou masquée à ce profil) : l'écriture est tentée comme avant, et le refus de Grist remonte à l'appelant.
- P90 : `vueDossier` calcule l’état de chaque pièce une fois par élève et par affichage (`etatDe`) ; `bilanEleve(e, pieces, etatDe)` accepte ces états déjà calculés. Rien n’est gardé d’un affichage à l’autre ; l’export CSV et le PDF recalculent.
- `vueDossier` appelle `etatPiece` plusieurs fois par élève et par pièce (bilan de la classe, compteur de chaque intercalaire sur tous les élèves, en-têtes de colonnes, cases).
- `vueDossier = avecProfil(vueDossier)` est à la fin du module 24, alors que les autres pages sont enveloppées dans le module 19.
- La fenêtre de saisie et le panneau des annexes sont créés dans `document.body`, hors de `#vue` : ils survivent à un nouveau dessin de la page.
- Le libellé d’erreur demande un lien en `https://` mais `lienSur` (module 02) accepte aussi `http://`.

---

## Module 25 : 25_section_25_examens.js

### Rôle

La page « Examens » du secrétariat, en deux onglets : « Inscription aux examens » (récapitulatif des classes d’examen, puis liste de chaque classe) et « Aménagement d’épreuve ».
Toutes les données sont rangées dans `Dossier_scolaire`, sans nouvelle table ni nouvelle règle : fiche d’inscription signée, dispense d’EPS, aménagements, dates limites par classe.
Il fournit `dispenseEPS`, `libDispense`, `amenagementsDe`, `libStatutAm`, `tousAmenagements`, `classesExamen`, `candidatsExamen`, `bilanExamen` aux modules 05, 19 bis et 23 (`optionsEleve` est au module 02 depuis P112).

### Constantes

| Nom | Contenu |
|---|---|
| `ONGLETS_EXAMENS` | `inscriptions`, `amenagements`. |
| `SERVICE_EXAMEN`, `LIBELLE_EXAMEN` | Service et libellé des lignes `examen:fiche` (secrétariat), `examen:eps` et `examen:amenagements` (infirmerie). |
| `TYPES_DISPENSE` | `totale`, `partielle` (utilisée par le module 19). |
| `MESURES_AMENAGEMENT` | Onze mesures proposées (tiers temps, secrétaire, ordinateur…). |
| `ORIGINES_AMENAGEMENT` | PAP, PPS, PAI, Avis médical, Autre. |
| `STATUTS_AMENAGEMENT` | À demander, Demandé, Accordé, Refusé (avec couleur). |
| `EXAMENS_SUGGERES` | Examens proposés dans la liste. |

### Champs de `S`

- Créés : `S.exaOnglet`, `S.exaClasse` (classe ouverte, `null` = récapitulatif), `S.exaQ`, `S.exaIncomplets`, `S.amStatut` (filtre), `S.amClasse`, `S.amExamens` (classes d’examen seulement), `S.amEdit` (`{ eid, k }` : élève et clé `cleAm` de l’aménagement en cours de saisie), `S.amExaminer` (liste « à examiner » dépliée). Écrit `S.dscOrdre`.
- Lus : `S.dsc`, `S.exaRef`, `S.exaRefLigne`, `S.classes`, `S.eleves`, `S.santeMaj`, `S.adminOnglet` (posé pour ouvrir Administration › Classes).

### Fonctions

**Données**

- `ligneExamen(e, piece)`, `donneesExamen(e, piece)` (JSON de `Donnees`, objet seulement), `listeAm(L)` (liste d’aménagements nettoyée, une entrée illisible reste en place, vide).
- `majDonneesExamen(e, piece, fn)` : relit le dossier scolaire (alpha 0.73, lot 3), modifie le JSON par `fn`, puis ajoute, met à jour ou retire la ligne (retirée si plus rien n’y reste ; action préparée par `actionDonneesExamen`). Depuis P86 et P89 : la table lue avant l’écriture est transmise comme état d’avant (`opts.avant`) et la copie en mémoire est mise à jour par `ecrireDsc` (module 24), sans relecture après. Lecture d'avant écriture restée sans réponse alors que la table existe : rien n'est écrit, l'erreur remonte à l'appelant (`lireDscPourEcrire`, module 24). P141 (alpha 0.73.12) : mise en file avec les autres enregistrements du dossier scolaire (`enFile(T_DSC, …)`, devant `majDonneesExamenSeule`) : une dispense d’EPS cochée deux fois de suite ou deux aménagements ajoutés coup sur coup se suivent.
- `amenagementsDe(e)`, `majAmenagements(e, fn)`, `tousAmenagements()`. Depuis l’alpha 0.73 (lot 3), `majAmenagements` donne un identifiant (`id`, `nouvelIdAm`) à chaque aménagement qui n’en a pas ; `cleAm(a)` désigne un aménagement par cet identifiant, ou par l’empreinte de son contenu s’il n’en a pas encore ; un aménagement introuvable à l’écriture (retiré ou modifié par une autre personne) arrête l’écriture (`amIntrouvable`).
- `dispenseEPS(e)` (objet ou `null`), `libDispense(d)`, `majDispense(e, v)`.
- `reglagesExamens()`, `dateLimiteExamen(c)`, `enregistrerDateLimite(c, fr)` : ligne `_examens`. Alpha 0.73.12 : `enregistrerDateLimite` est mise en file (`enFile(T_DSC, …)`, devant `enregistrerDateLimiteSeule`, qui lit la table dans tous les cas, P139). P140 : quand la date crée la ligne `_examens`, l’option `siLigneChangee: retirerDatePosee(c, fr)` est passée : si la ligne a changé depuis, « ↶ Annuler » retire seulement la date posée du JSON relu (les dates posées depuis par d’autres restent) ; si la date de cette classe a elle-même changé, l’annulation est refusée. La page n’est redessinée que si elle est encore affichée (`vueNotee`).
- `joursAvant(s)`, `badgeLimite(s)` : « dépassée depuis n j », « aujourd’hui », « dans n j » (classe « proche » à 7 jours ou moins).
- `classesExamen()` (classes avec un examen et au moins un inscrit), `candidatsExamen(c)`, `trouverPiece`, `piecesExamen()` (pièce d’identité et JDC retrouvées par identifiant, sinon par mots du nom), `bilanExamen(e, PX)` (`am` vaut `null` sans `voitBesoins()` depuis l'alpha 0.73.3 : colonne et CSV « non communiqué », chiffre des aménagements retiré), `nomCourtPiece`, `optionsEleve(e)` (module 02 depuis l'alpha 0.73.9, comme `pl`, qui remplace `pluriel`).
- `ongletsExamens()` (alpha 0.73.3) : l'onglet « Aménagement d'épreuve » seulement avec `voitBesoins()` ; `vueExamens` retombe sur « Inscription aux examens » sinon.
- `ajouterPieceDossier(cle)` : ajoute la pièce d’identité ou la JDC à la liste du dossier scolaire (rubrique du secrétariat, créée si besoin).

**Pages**

- `vueExamens()` : choisit l’onglet. `ongletsExamensHTML`, `brancherOngletsExamens`.
- `vueInscriptionsExamens()` : récapitulatif (chiffres, tableau par classe, date limite saisissable) ou classe (gommettes identité, JDC, certificat EPS, fiche signée ; case « dispensé(e) ») ; CSV et PDF (`examens-recapitulatif` ou `examens-classe`).
- `vueAmenagementsExamens()` : chiffres cliquables (filtre par statut), formulaire, liste « à examiner » (élèves avec PAP, PPS, PAI ou demande à l’inscription et sans aménagement), tableau, CSV, PDF (`amenagements-epreuves`).
- Libellés : `libStatutAm`, `libOrigineAm`, `pastilleStatutAm`, `mesuresConnues()` (mesures proposées plus celles déjà saisies), `dispositifsDe(e)` (fiche santé via `sante`, module 19 bis, et réponse « aménagement » du dossier d’inscription ; liste vide sans `voitBesoins()` depuis l’alpha 0.73.3). Sans `besoinsLus()`, la page dit que la liste « à examiner » n’est pas établie.

**Reprise**

- `amenagementsSante(e)`, `transfererAmenagementsSante()` : recopie les aménagements saisis dans la fiche santé par une ancienne version (alpha 0.67) vers `examen:amenagements`, puis les efface de la fiche santé, en un seul envoi qui réussit ou échoue d’un bloc (alpha 0.73, lot 3, proposition P42) ; un aménagement déjà présent au secrétariat (même contenu) n’est pas recopié. Appelée par le bouton « Les transférer » de l’infirmerie (module 19).

### Tables Grist

| Table | Colonnes | Écrite par |
|---|---|---|
| `Dossier_scolaire` | voir module 24 | lignes `examen:eps`, `examen:amenagements`, `_examens` ; `examen:fiche` par la fenêtre de saisie du module 24 |
| `Infirmerie_sante` | (module 19) | `transfererAmenagementsSante`, par `majSante` |

### Formats JSON (colonne `Donnees`)

- `examen:eps` : `{ dispense: true, type: 'totale' | 'partielle', du, au }`.
- `examen:amenagements` : `{ liste: [{ examen, mesures: [], origine, statut, dateDemande, dateDecision, notes, le, par }] }` ; `le` en ISO, `par` = adresse de la personne connectée.
- `_examens` : `{ classes: { <nom de classe>: { dateLimite: 'jj/mm/aaaa' } } }`.

### Points délicats

- Un aménagement est désigné par son identifiant (`cleAm`) depuis l’alpha 0.73 (lot 3) ; une liste modifiée entre-temps n’est plus touchée au mauvais endroit.
- La case « dispensé(e) » de la page Inscription écrit une ligne `examen:eps` dont le service est l’infirmerie.
- `transfererAmenagementsSante` relit `Dossier_scolaire` et les tables de l’infirmerie avant et après l’envoi unique.
- Les dates de demande et de décision sont des champs texte « jj/mm/aaaa », contrôlés par `dmy`, alors que la date limite utilise un sélecteur de date.
- Le bouton « ✕ » d’un aménagement passe à « Confirmer ? » et reste armé jusqu’au prochain affichage.

---

## Module 26 : 26_section_26_notes.js

### Rôle

Les « Notes entre services » : un panneau à droite, ouvert par le bouton « Notes » de la barre ou la carte de l’accueil. Chacun écrit une note adressée à un service ou à tout le monde, éventuellement rattachée à un élève ; les destinataires voient un compteur tant qu’ils ne l’ont pas ouverte.
Tout est rangé dans `Notes_services`, y compris deux sortes de lignes techniques : `_abonnement` (services suivis par une personne) et `_visites` (préférences des visites guidées, écrites par le module 27).
Les notes sont relues toutes les 90 secondes quand la page est visible.

### Constantes

| Nom | Contenu |
|---|---|
| `SERVICES_NOTES` | `[clé, libellé, couleur]` : `tous` (Tout le monde), `secretariat`, `intendance`, `viesco`, `infirmerie`, `direction`, `administration`, `enseignants`. |
| `SERVICES_DU_PROFIL` | Service par défaut selon le nom du profil : Secrétariat, Intendance, Vie scolaire, CPE (→ vie scolaire), Infirmier, Direction, Administrateur (→ administration), Enseignant. Depuis l’alpha 0.73.8, ce n’est plus que le second choix : `servicesNotesDuProfil` (module 17) lit d’abord le réglage « Service des notes » du profil, et déduit le service d’un profil créé par l’établissement du domaine qu’il peut modifier. |
| `libServiceNote`, `couleurServiceNote` | Libellé et couleur d’un service (clé inconnue : la clé elle-même, gris). |
| `listeNotes(t)` | `lireJSON` (module 02) puis `textesDeListe` (module 02, P110) : ne garde qu’une liste de textes, et renvoie `null` pour autre chose. |
| `auteurCourt(a)` | Nom de l’auteur sans la partie « (adresse) » ; « Quelqu’un » si vide. |

### État `S` créé ou lu

`S.notesPretes` (la table existe), `S.notes` (notes vivantes et à la corbeille, sans les lignes techniques, triées de la plus récente à la plus ancienne), `S.notesAbos` (Map adresse → `{ id, services }`), `S.notesAnnoncees` (identifiants déjà annoncés dans la ligne d’état), `S.notesInit`, `S._minuteurNotes`, `S.notesPanneau` (`{ filtre, ouverte, confirmer, mesServices, ecrire }` ou `null`), `S.noteBrouillon`, `S.noteEleve`, `S.noteService` (brouillon gardé entre deux redessins). Lit `S.moi` (adresse en minuscules), `S.nomMoi`, `S.profil`, `S.proprio`, `S.profilsActifs`, `S.eleves`, `S.page`, `S.service`.

### Fonctions principales

**Table et lecture**

- `assurerTableNotes()` : crée la table si la structure est modifiable, sans pile d’annulation ni corbeille ; pose `NOW()` sur `Le`, `FORMULE_AUTEUR` sur `Auteur`, `user.Email` sur `Email` (formules calculées à la création seulement).
- `chargerNotes()` : lit toute la table ; range les abonnements ; passe les lignes `_visites` à `majPrefsVisites` (module 27) ; construit `S.notes` (`id`, `le`, `auteur`, `email`, `service`, `texte`, `dossier`, `lu`, `supprimeLe`, `supprimePar`) ; met à jour le compteur. En cas d’erreur, garde l’état précédent.
- `demarrerNotes()` : appelée au démarrage (module 30) ; lance la lecture toutes les 90 secondes (sauf page cachée ou table absente) ; redessine le panneau ouvert sauf si une saisie est en cours (`saisieNoteEnCours`).

**Qui reçoit quoi**

- `moiNotes()`, `mesServicesNotes()` (services choisis par la personne, sinon `servicesNotesDuProfil(S.profil, S.droits)` : réglage du profil, service du profil de départ ou service déduit des droits ; sans profil reconnu : `administration` pour le propriétaire ou si les profils ne sont pas actifs, sinon aucun), `pourMoi(n)` (note pour tout le monde ou pour un de mes services), `nonLue(n)` (pas à la corbeille, pas de moi, pour moi, mon adresse absente de `lu`), `notesNonLues()`.
- `majBadgeNotes()` : met à jour le compteur du bouton « Notes », annonce une nouvelle note dans la ligne d’état (« Nouvelle note de … : ouvre « Notes » »), redessine la carte de l’accueil si elle est affichée.

**Écritures** (toutes sans pile d’annulation)

- `envoyerNote(texte, service, dossier)` : crée la table si besoin, ajoute la ligne (`Lu_par: '[]'`), recharge.
- `marquerNotes(L)` : relit `Lu_par` juste avant d’écrire (alpha 0.73, lot 3), puis y ajoute mon adresse pour chaque note (une seule action groupée) ; une note effacée entre-temps est laissée de côté.
- `corbeilleNote(n, mettre)` : remplit ou vide `Supprime_le` (date ISO) et `Supprime_par`.
- `effacerNote(n)` : supprime la ligne. Sans l’option `sansCorbeille`, le moteur d’écriture en garde une copie dans la table `Corbeille` du widget.
- `enregistrerMesServices(L)` : crée ou met à jour la ligne `_abonnement` de la personne (`Texte` = liste JSON des services).
- `peutSupprimerNote(n)` (auteur, destinataire, administration, ou profils inactifs), `peutEffacerNote(n)` (auteur, administration, ou profils inactifs) : affichage des boutons seulement ; la règle Grist décide en dernier.

**Panneau et accueil**

- `basculerNotes()`, `ouvrirNotes(filtre, ecrire)` (filtre « Pour moi » s’il y a des notes non lues), `fermerNotes()` (animation de 200 ms puis retrait).
- `dateNote(v)` : « aujourd’hui à hh:mm », « hier », « le jj/mm/aaaa ».
- `dessinerNotes(premiere)` : construit tout le panneau : en-tête (« n notes à lire », « Tes services : … · changer »), message si la table manque, formulaire « Les services dont je reçois les notes », bloc repliable « Écrire une note » (Pour, Message, Élève concerné avec liste de suggestions), onglets « Pour moi », « Toutes », « Envoyées », « Corbeille », « Tout marquer comme lu », liste des notes. Ouvrir une note non lue la marque comme lue. Envoi : Ctrl + Entrée ; un élève saisi doit correspondre à une proposition de la liste ou à un seul élève par nom.
- `carteNotesAccueil()`, `brancherCarteNotes()` : carte de l’accueil (module 05) avec les deux dernières notes non lues, « Écrire une note », « Ouvrir les notes ».
- Écouteurs posés au chargement : clic sur `#barre-notes` (dans `widget.html`), touche Échap (sauf si une fenêtre modale a le focus).

### Table Grist

`Notes_services` : `Le` (DateTime, `NOW()` à la création), `Auteur` (`FORMULE_AUTEUR` à la création), `Email` (`user.Email` à la création), `Service` (clé de `SERVICES_NOTES`, ou `_abonnement`, ou `_visites`), `Texte`, `Dossier` (numéro de dossier de l’élève, ou vide), `Lu_par` (JSON), `Supprime_le`, `Supprime_par`. Créée par `assurerTableNotes`, à l’envoi de la première note, ou par « Compléter l’installation » (module 17).

### Formats JSON

- `Lu_par` : liste d’adresses en minuscules (`["a@x.fr", …]`).
- Ligne `_abonnement` : `Texte` = liste des clés de services suivis (`["viesco", "infirmerie"]`) ; `Email` = adresse de la personne.
- Ligne `_visites` : format défini par le module 27 (`lirePrefsVisites`). À compléter si besoin dans la documentation du module 27.

### Points délicats

- Toutes les lignes dont `Service` commence par `_` sont techniques et exclues des notes.
- Une cellule `Lu_par` ou `Texte` abîmée (JSON invalide ou d’une autre forme) ne vide pas le panneau : `listeNotes` renvoie `null` et la valeur est ignorée.
- Depuis l’alpha 0.73.8 (P67), un profil créé par l’établissement reçoit les notes du service correspondant au premier domaine qu’il peut modifier (administration, vie scolaire, infirmerie, intendance, secrétariat), ou du service choisi par l’administration (ligne « Service des notes » d’Administration › Profils et droits). Un profil qui ne modifie aucun de ces domaines ne reçoit que les notes « Tout le monde » tant que rien n’est réglé.
- Le compteur dépend de la relecture toutes les 90 secondes : une note envoyée d’un autre poste peut mettre jusqu’à une minute et demie à apparaître.
- `demarrerNotes` est dans le module 26 (le README la plaçait au module 27 ; corrigé en alpha 0.73.10, P97).
- `Notes_services` a une colonne `Dossier`, mais n’est pas dans `TABLES_PAR_DOSSIER` (module 20) : les notes qui concernent un élève parti ne sont pas proposées à la purge de l’onglet « Données et RGPD ».
- L’onglet « Pour moi » affiche le nombre de notes non lues s’il y en a, sinon le nombre total de notes : le même compteur change de sens selon le cas.
- Ouvrir une note non lue redessine le panneau deux fois (avant et après `marquerNotes`, qui relit toute la table).
- `peutSupprimerNote` accepte toute personne pour qui la note est destinée (`pourMoi`) : le bouton « Supprimer » d’une note « Tout le monde » s’affiche donc pour tout le monde.
- À compléter : la façon dont l’établissement souhaite que les services se répartissent les notes (qui lit « Direction », « Enseignants ») n’est pas décrite dans le code.

---

## Module 27 : 27_section_27_visite_guidee.js

**Rôle.** Les visites guidées : une par espace. Chaque étape ouvre la bonne page, éclaire un élément réel de l'écran et l'explique dans une bulle. La visite est proposée au premier passage dans un espace et se relance depuis l'aide ou le pied de page. Le module mémorise ce que chaque personne a vu.

### Constantes et état

- `VISITES` : liste de visites `{ id, titre, dans, page | service, etapes }`. Identifiants : `accueil`, `eleves`, `stats`, `tableaux`, `intendance`, `viesco`, `secretariat`, `infirmerie`, `admin`.
- Une étape : `p` (page à ouvrir), `svc` (service dont on montre l'accueil), `prep` (fonction qui prépare l'état avant d'ouvrir), `sel` (sélecteur CSS de l'élément à éclairer ; absent : bulle au centre), `union` (éclaire ensemble tous les éléments trouvés), `secours` (élément introuvable : bulle au centre au lieu de passer), `t` (titre), `x` (texte), `si` (condition), `fin` (nettoyage si l'on quitte à cette étape).
- `VISITE` : les visites indexées par identifiant.
- État dans `S` : `visite` (`{ id, etapes, i, focus, sens, jeton, cible, sel, union }` pendant une visite, sinon `null`), `visitesPrefs` (`{ faites, vues, ignorer }`), `visitesLigne` (identifiant de la ligne dans `Notes_services`), `visitesChargees`, `visitesEcriture`, `visitesPlusTard` (pour la session), `_visiteEcoute`, `_visiteRaf`.

### Fonctions

**Droits**

- `visiteOuverte(v)`, `visitesPourMoi()` : visites dont l'espace est visible pour le profil.
- `etapesDe(v)` : étapes dont la page est visible et la condition `si` remplie.
- `couleurVisite(v)` : couleur de l'espace.

**Mémoire de ce qui a été vu**

- `cleVisitesLS()` : clé du navigateur, `ibr-visites:<adresse>`.
- `lirePrefsVisites(texte)` : lit le JSON et ne garde que les trois préférences connues, avec leur type.
- `majPrefsVisites(lignes)` : appelée par `chargerNotes` (module 26) avec les lignes « _visites » de `Notes_services` (ou `null`). Retient la ligne de la personne connectée, sinon ce que le navigateur a gardé. Au premier appel, propose la visite.
- `enregistrerPrefsVisites(P)` : écrit dans le navigateur, puis dans `Notes_services` (mise à jour de la ligne, ou création) par `ecrireNotes` (module 26, sans annulation). Un refus de Grist est ignoré : le navigateur garde la trace.
- `marquerVisite(id, champ)` : ajoute la visite à `vues` ou `faites`.

**Proposition**

- `visiteDuContexte()` : visite qui correspond à la page affichée.
- `proposerVisite()` : appelée après chaque affichage (`appliquerProfil`). Insère l'encart « Première fois… » si la visite n'a été ni vue, ni faite, ni remise à plus tard, et si les propositions ne sont pas coupées. Rien pendant une visite, pendant les premiers pas, ni sur la page Élèves hors de la vue des effectifs.

**Déroulé**

- `lancerVisite(id, depart)` : ferme le panneau des notes, marque la visite « vue », dessine le cadre, montre la première étape.
- `montrerEtape(i)` : prépare et ouvre la page, attend l'élément (`attendreElement` : tant qu'un affichage est en cours, puis 600 ms de calme, 4 secondes au plus), remplit la bulle, la place (`placerVisite`), annonce l'étape aux lecteurs d'écran. Un élément introuvable fait passer à l'étape suivante dans le sens de la marche.
- `actionVisite(a)` : « quitter », « prec », « suiv ».
- `dessinerCadreVisite()` : crée la boîte de dialogue `#visite` et, une seule fois, les écouteurs clavier (Échap, flèches, Tab gardé dans la bulle), de redimensionnement et de défilement.
- `placerVisite()` : éclaire la cible et place la bulle dessous, sinon dessus, sinon au mieux.
- `fermerVisite(terminee)` : retire le cadre, marque « faite » si la visite est allée au bout, nettoie le brouillon de démonstration, rend le focus.
- `brouillonVisite()` : pose dans `S.brouillon` un tableau de travail de démonstration (marqué `visite: true`), pour montrer l'écran de composition sans rien enregistrer.
- `premierInscrit()` : identifiant du premier élève inscrit, pour ouvrir une fiche d'exemple. Depuis l'alpha 0.73.3 (constat 119), l'étape « Chercher et filtrer » de la visite Élèves garde l'élève déjà sélectionné (`S.selection`) et ne prend le premier inscrit qu'à défaut.

**Accès**

- `visitesAideHTML()` : bloc « Visites guidées » de l'aide (une carte par visite, « ✓ faite », lien pour proposer à nouveau).
- `lienVisite(id)` : retirée en alpha 0.73.12 (P130) : la visite se lance par la carte « Visite guidée » du bas de l’accueil et des espaces (`cartesOutils`, module 05, même attribut `data-visite-lancer`). `proposerVisite` ne propose rien pendant « Organiser l’accueil » (P134).
- Écouteur global de clic sur `[data-visite-lancer]` et `[data-visites-reproposer]`.

### Tables Grist

- **`Notes_services`** (créée par le module 26) : une ligne par personne, `Service` = « _visites », `Texte` = JSON des préférences. Colonnes écrites à la création : `Service`, `Texte`, `Dossier`, `Lu_par`, `Supprime_le`, `Supprime_par` (vides) ; `Le`, `Auteur` et `Email` sont posées par Grist. Relue une fois après la création pour retrouver l'identifiant de la ligne.

### Formats JSON

Colonne `Texte` de la ligne « _visites », et valeur de la clé `ibr-visites:<adresse>` du navigateur :

```
{ "faites": ["accueil", "eleves"], "vues": ["accueil", "eleves", "stats"], "ignorer": false }
```

### Points délicats

- Les sélecteurs de `VISITES` désignent des éléments dessinés par d'autres modules (`#fi-modifier`, `#p-verrouiller`, `#dsc-q`…). Renommer un identifiant ailleurs casse silencieusement l'étape : elle est sautée. Le test `t21_alpha070.js` vérifie que chaque élément est trouvé.
- Les lignes dont le service commence par « _ » ne sont jamais des notes (`_visites`, `_abonnement`).
- Lancer une visite la marque aussitôt « vue » : elle ne sera plus proposée, même quittée à la première étape. « Les proposer à nouveau » remet `vues` égal à `faites`.
- Le `jeton` de `S.visite` évite qu'une étape lente s'affiche après qu'on est passé à une autre.
- Dans le banc d'essai (pas de moteur de mise en page), `elementVisible` ne mesure pas les rectangles.
- `majPrefsVisites` ne remplace pas les préférences pendant une écriture en cours (`visitesEcriture`).

---

## Module 28 : 28_section_28_formulaire.js

### Rôle

Ce module relie chaque information lue par le widget à une ou plusieurs questions du formulaire de la démarche, quel que soit le formulaire. Il calcule la correspondance à chaque lecture des dossiers, dessine l’écran Administration › Formulaire (repris par l’étape « formulaire » des premiers pas, module 29) et enregistre le tout dans `Parametres_generaux`, clé `formulaire`. Depuis l’alpha 0.72, il distribue aussi les informations reliées vers la fiche, l’infirmerie, les statistiques, les tableaux de travail, les courriers et l’intendance. Depuis l’alpha 0.73.3, il porte les quatre familles de colonnes protégées (santé, banque, besoins particuliers, situation familiale et pièces) et les fonctions qui disent si le profil les lit.

### Constantes

| Nom | Contenu |
|---|---|
| `COL_F(k)` | Nom interne `_f_<k>` des informations sans colonne d’origine. |
| `GROUPES_FORM` | Les dix groupes de l’écran (identifiant, titre, couleur) : Élève, Scolarité, Responsable 1 à 3, Besoins particuliers et santé, Intendance, Vie scolaire et autorisations, Secrétariat, Autres informations à afficher. |
| `TYPES_FORM` | Types d’information : `texte`, `date`, `bool`, `civilite`, `inscription`, `adresse`, `fichier`. |
| `ESSENTIELLES` | `nom`, `prenom`, `classe`, `dossier` : sans elles, l’enregistrement est refusé. |
| `F(...)`, `RESP_FORM`, `INFOS_BASE` | Catalogue des informations. Chaque entrée : `cle`, `groupe`, `libelle`, `interne` (nom lu par le reste du widget), `type`, `m` (règle de mots), et des options : `z` (zone : `eleve`, `resp`), `n` (numéro du responsable), `b` (bonus `mot:poids`), `mult`, `repli`, `compl`, `apres`, `val`, `parLien`, `dep`, `prot` (`medicales`, `bancaires`, et depuis l’alpha 0.73.3 `besoins` ou `familiales`), `aff` (onglet d’affichage), `court`, `siOui`, `fichier`. Alpha 0.73.3 : PAP, début du PAP, PAI, PPS, début du PPS, aménagement d’épreuve, et les nouvelles pièces « Document du PAP » (`_f_pap_doc`), « Document de l’aménagement d’épreuve » (`_f_amenagement_doc`) portent `besoins` ; situation familiale, profession et autorité parentale des responsables (`RESP_FORM`), émancipé, réside chez, et les nouvelles informations jugement (`_f_jugement`), livret de famille, pièce d’identité, aide sociale à l’enfance (`_f_ase`) portent `familiales` (reliées pour être protégées : aucun écran ne les affiche, sauf « Pièce déposée »). |
| `RE_MEDICALE`, `RE_BANCAIRE`, `RE_BESOINS`, `RE_FAMILIALE`, `RE_PIECE_FAMILIALE`, `RE_PROT` | Mots qui font reconnaître une question sensible à son libellé normalisé. `RE_PIECE_FAMILIALE` (identité, CNI, passeport, titre de séjour, livret, état civil, acte de naissance) ne vaut que pour une question de nature `fichier` : « prénoms tels qu’indiqués sur la carte d’identité » reste lisible. |
| `PROT_PARTAGEABLES`, `partageable(i)` | `besoins` et `familiales` : familles protégées qui peuvent devenir colonne de tableau ou champ de courrier, marquées de leur famille ; la santé et la banque jamais. |
| `LIB_TRACE_PROT`, `NON_COMMUNIQUE_HTML` | Nature notée au journal des consultations pour chaque famille ; « non communiqué » de l’écran Formulaire. |
| `FACULTATIVES_FORM` | `modePaiement` : son absence n’est jamais une alerte. |
| `internAut(id)`, `internInfo(id)` | Noms internes `_aut_<id>` (autorisation ajoutée) et `_info_<id>` (information ajoutée). |
| `RE_ID_FORM`, `RE_COL_FORM`, `LONG_FORM`, `MODES_LIEN`, `MODES_A_COLS`, `CHAMPS_DEPOSANT`, `ONGLETS_LIBRES` | Limites appliquées par `nettoyerCorrespondance`. |
| `TECHNIQUES`, `EXT_FICHIER` | Colonnes techniques écartées de la liste des questions ; extensions qui font reconnaître une pièce jointe. |
| `RE_ANCRE`, `RE_NUM_RESP` | Repérage des zones : question « lien de parenté… » et numéro de responsable écrit dans la question. |
| `RE_AUTORISATION`, `RE_MEDICALE`, `RE_BANCAIRE` | Mots qui font proposer une autorisation ou une colonne à protéger. |
| `MODES_FORM`, `MODES_AVANCES`, `ETATS_FORM` | Libellés des façons de lire une information et des états. |
| `ETATS_ABSENTS` | États d’une information qui la font compter comme absente. (`COUVERT_TAB`, `GROUPE_TAB` sont au module 08, `COUVERT_COURRIER`, `GROUPE_COURRIER` au module 23, `PCS_GROUPES` au module 07 depuis P117.) |

Règle de mots (`m`) : « a|b + c - x|y » veut dire (a ou b) et c, sans x ni y. Un mot terminé par `=` doit être entier. La comparaison se fait sur le libellé de la question passé par `normF` (sans accent, en minuscules, mots séparés par une espace).

### Champs de `S` créés ou lus

- Réglage : `S.formulaire` (correspondance enregistrée, ou `null`), `S._formNettoye` (dernier objet nettoyé), `S.formLigne` (ligne de `Parametres_generaux`, lue par `chargerAnnee`, module 20).
- Résultat de `appliquerFormulaire` : `S.colonnesSource` (une entrée par information : clé, libellé, nom interne, colonne réelle, état, groupe), `S.colDossierReel`, `S.liensActifs` (couples nom interne → fonction de lecture, lus par `aliaser`), `S.liensVides` (noms internes mis à vide), `S._presentes` (clés des informations présentes dans le formulaire).
- Questions : `S.formCols` (liste : `id`, `label`, `type`, `pos`, `rang`, `nature`, `exemple`, `n` réponses, `norm`, `occ`, `repete`, `zone`, `n` du responsable), `S.formColsSource`, `S.formMeta` (libellés lisibles ou non).
- Déposant : `S.deposants` (Map numéro de dossier → `{ civilite, nom, prenom, email }`), `S.deposantsDispo`, `S.deposantsEssai`.
- Écran : `S.formBrouillon` (copie de travail), `S.formAuto` (nombre de propositions faites, −1 si aucune), `S.formFiltre` (`pb` ou `tout`), `S.formApercu` (rang du dossier d’exemple), `S.formPicker`, `S.formPickerQ` (fenêtre de choix d’une question), `S.formRep` (bloc « Réponses » ouvert), `S.formRenomme`, `S.formMontrer`, `S.formAvance`, `S.formOuverts`, `S.formVoirIgn`, `S.formConfReset`.
- Lus : `S.source`, `S.profilsActifs`, `S.page`.

### Fonctions

**Catalogue et nettoyage**

- `infosFormulaire(corresp)` : catalogue complet pour une correspondance : `INFOS_BASE` (avec les noms changés), plus les autorisations ajoutées (clé `autre_<id>`) et les informations ajoutées (clé `libre_<id>`).
- `renommable(cle)` : vrai pour les autorisations de départ (`aut0`…) et `vehicule`.
- `profilVide()` : correspondance vide, avec toutes ses rubriques ; `protegees` et `sansProtection` ont une liste par famille (`parFamille()`, quatre depuis l’alpha 0.73.3).
- `protLibre(x, corresp)` (alpha 0.73.3) : famille protégée d’une information ajoutée : celle de sa question dans les colonnes protégées (`S._famCols`), à défaut `medicales` pour le groupe santé.
- `nettoyerCorrespondance(f)` : fonction pure. Ramène un objet relu (cellule Grist ou fichier importé) à ce que l’écran enregistre : identifiants conformes et uniques, liens limités aux informations connues et aux modes connus, noms de colonnes valides, textes limités à 2 000 caractères. Renvoie `null` si l’entrée n’est pas un objet.

**Questions du formulaire**

- `chargerColonnesForm(forcer)` : construit `S.formCols` à partir du premier enregistrement de `S.source`, complété par `_grist_Tables` et `_grist_Tables_column` (libellé, type, position). Sans accès à ces tables, les noms de colonnes servent de libellés. Mis en cache tant que `S.source` ne change pas.
- `chargerStructureSource()`, `structureSource()`, `colonnesConnues()` (alpha 0.73) : structure de la table source lue dans `_grist_Tables` et `_grist_Tables_column` (`S.structureSource` : `{ table, cols, fermees }`), y compris les colonnes que le widget ne reçoit pas. D'après le commentaire du code, Grist vide le nom des colonnes que le compte ne peut pas lire : elles sont seulement comptées (`fermees`). `colonnesConnues` réunit les colonnes reçues et celles de la structure.
- `natureColonne(type, valeurs)` : `bool`, `date`, `fichier`, `adresse` ou `texte`, d’après le type Grist et les 400 premières réponses.
- `zonesForm(liste)`, `numeroResp(texte)`, `zoneLib(c)` : rangent chaque question dans la zone de l’élève, d’un responsable (1 à 3) ou « autre ». Une zone de responsable commence à une question « lien de parenté… » ; s’il n’y a qu’un responsable, elle couvre 22 positions.

**Propositions**

- `regleMots(m)`, `contientMot(n, a)`, `scoreQuestion(info, c)` : note d’une question pour une information (mots, bonus, nature des réponses, zone). Zéro écarte la question.
- `proposerInfo(info, cols, pris)` : renvoie le lien proposé, ou `null`. Gère la pièce jointe (`rempli`), les variantes conditionnelles (`premiere`), la question de secours, les compléments, la question voisine, le oui / non lu dans un choix multiple (`contient`), la civilité déduite du lien, le déposant en dernier recours.
- `valeursProposees(info, lien, cols)` : traduction proposée pour « inscription ou réinscription » lue dans une case.
- `proposerFormulaire(corresp, cols)` : complète `corresp` pour tout ce qui n’est pas relié (liens marqués `propose: true`), ajoute les autorisations repérées et les colonnes à protéger. Renvoie le nombre de propositions. Modifie `corresp` sur place.
- `libelleCourtAut(l)` : nom court d’une autorisation tiré du texte de la question.
- `ressembleProt(k, n, nature)` (alpha 0.73.3) : la question (libellé normalisé, nature) ressemble-t-elle à la famille `k` ?
- `detecterProtegees(corresp, cols)` (alpha 0.73, quatre familles en 0.73.3) : ajoute à `corresp.protegees` les questions reconnues à leur texte (`ressembleProt`), dans l’ordre `PRIORITE_PROT`, sans mettre une colonne dans deux familles, sauf celles de `sansProtection` ; appelée en fin de `proposerFormulaire` (dont elle augmente le nombre renvoyé) et après un import.
- `colonnesSensiblesOubliees(k, corresp)` (alpha 0.73) : questions de la table source (structure comprise) qui ressemblent à la famille `k` et ne sont protégées dans aucune famille ni laissées lisibles à dessein ; une question qui ressemble à une famille passée avant n’est signalée que là. La nature vient de l’onglet Formulaire, sinon de la structure (pièces jointes) et des 400 premiers dossiers. Lue par la vérification des règles (module 20).

**Lecture d’une valeur**

- `resoudreFormulaire(corresp, dispo)` : pour chaque information, renvoie son lien effectif et son état : `trouvée` (colonne au nom attendu), `détectée` (colonne renommée d’une année sur l’autre, par `motifColonne`), `choisie`, `proposée`, `introuvable` (question enregistrée disparue), `manquante`, `ambiguë`, `absente`, `absente-choisie`. Lit aussi les anciens réglages `ANNEE.colonnes` et `ANNEE.attendus`.
- `questionsAbsentes(r, L)` (alpha 0.73.3) : vrai quand aucune des questions d’un lien n’est dans la ligne reçue (colonnes refusées par une règle de Grist).
- `brutForm(r, L)` : réponse brute d’un dossier selon le mode du lien (`col`, `premiere`, `assembler`, `rempli`, `contient`, `deposant`, `fixe`) ; `null` si `questionsAbsentes`.
- `valeurForm(r, x, corresp)` : réponse brute, puis traduction (`valeurs`), puis `normaliserForm` ; `null` sans traduction si `questionsAbsentes` (une traduction « (vide) » → Non ne s’applique jamais à une question refusée).
- `normaliserForm(type, v)` : comprend les cases, oui / non, les réponses rédigées (« Je ne souhaite pas… », « J’adhère… »), le sexe et le lien de parenté (→ M / Mme), inscription ou réinscription.
- `texteForm(v)`, `cleValeur(v)` : mise en texte d’une réponse et clé de traduction.
- `appliquerFormulaire()` : appelée par `appliquerAnnee` (module 20) à chaque lecture. Nettoie `S.formulaire` une fois par objet, calcule `S.colonnesSource`, `S.liensActifs`, `S.liensVides`, `S._presentes`, puis appelle `majAutorisationsForm`, `majProtectionsForm`, `majSourcesForm`. Les informations lues telles quelles dans leur colonne d’origine ne sont pas recopiées.

**Effets sur les autres modules**

- `majAutorisationsForm()` : réécrit sur place `AUTS`, `AUTS_RECAP`, `AUTS_IMAGE`, `CIBLE_AUT` (module 15) et ajoute à `BOOL_COLS` les autorisations ajoutées. Garde l’original de `CIBLE_AUT` dans `CIBLE_ORIGINE`. Alpha 0.73.8 : tout passe par la clé d’autorisation (`cleFormAut`, `AUTS_ENTREES_SORTIES`, `AUTS_DROIT_IMAGE`) ; `majLibellesAutorisations()`, appelée par `appliquerFormulaire`, pose dans `AUTORISATIONS`, dans `INFOS_BASE` et dans `S.colonnesSource` le libellé du moment (avec l’horaire de la question reliée, sinon sans horaire) et remplit `HORAIRES_AUT` ; `courtAutDepart(cle)`, `COURTS_AUT_HORAIRES`, `CIBLES_AUT_HORAIRES` donnent le libellé court et la phrase du récapitulatif des deux présences. Un nom saisi dans Administration › Formulaire passe toujours avant.
- `colonnesProtegeesToutes(corresp, dispo)` (alpha 0.73.3) : colonnes à protéger de chaque famille, calculées dans l’ordre `PRIORITE_PROT` (informations `prot` reliées, plus les colonnes ajoutées, plus la liste gardée `protegeesCalc` quand la structure n’est pas entière pour ce compte, moins `sansProtection` et moins les colonnes déjà prises par une famille précédente). Sans dossier lu : `COLS_DEFAUT_PROT`. `colonnesProtegees(k, corresp, dispo)` en rend une famille.
- `majProtectionsForm(dispo)` : met à jour `colonnes` et `vide` des entrées de `REGLES` marquées `protege` (module 17), et `S._famCols` (colonne → famille, lu par `protLibre`).
- `chargerDeposants()`, `utiliseDeposant(corresp)` : lecture de `Demarche_<n>_demandeurs`.
- `voitSante()`, `voitBanque()`, `voitProtege(k)` : droits de lecture des informations protégées (vrai pour tout tant que les profils ne sont pas actifs). Alpha 0.73.3 : `voitBesoins()`, `voitFamille()` ; `besoinLu(k)` (profil autorisé **et** question reçue : `infoPresente`) et `besoinsLus()` (au moins un de PAP, PAI, PPS) pour les comptes, qui ne valent jamais 0 ni « Non » quand la réponse n’arrive pas (règle saisie avant « Compléter l’installation »).

- `infoPresente(cle)`, `infosAffichees(e, aff, n)`, `texteInfo(i, v)`, `libInfo(i)`, `champsInfosHTML` : lecture des informations du formulaire relié pour l’affichage. `infosAffichees` ne garde une information protégée que si `voitProtege(i.prot)` ; `texteInfo` affiche une pièce jointe « Pièce déposée ».
- `sansFrance(v)` : adresse sans « France » en dernière ligne (pour `adresseResp`, module 23).
- **Usages déplacés par P117 (alpha 0.73.10)** : la fin de ce module mêlait des compléments pour d’autres pages ; chacun est rangé dans le module de son chapitre et appelé directement par lui. Fiche élève (module 06) : `infosRespHTML`, `autresReponsesHTML`, `enteteFamillesHTML`, `libresOnglet`, `famillesOnglet`. Statistiques (module 07) : `groupePCS`, `statsFormHTML`, `PCS_GROUPES`, `SEUIL_STATS_FORM`, `SEUIL_MODALITE`. Tableaux de travail (module 08) : `majSourcesForm`, `COUVERT_TAB`, `GROUPE_TAB`. Intendance (module 13) : `payeurForm`, `ribForm`. Infirmerie (module 19 bis) : `santeFormHTML`. Publipostage (module 23) : `champsFormCourrier`, `sigForm`, `paysResp`, `adresseResp`, `COUVERT_COURRIER`, `GROUPE_COURRIER`. L’information `S.alias`, écrite « pour compatibilité » et lue nulle part, est retirée.

**Écran**

- `ongletFormulaire()` : prépare les déposants et les questions ; au premier passage sur un formulaire non relié, fait les propositions d’office ; renvoie le HTML dans `#form-zone`.
- `brouillonForm()` : copie de travail de la correspondance, créée à la demande.
- `formulaireHTML()` : tout l’écran (trois étapes, filtres, groupes, questions non utilisées, colonnes protégées, export et import, pied). Depuis l’alpha 0.73.3 (constat 80) : la famille protégée d’une information (la sienne ou celle d’une de ses questions : `famillesColForm`, `familleInfoForm`) cache sa réponse lue, ses réponses et leur liste à un profil qui ne la lit pas (`NON_COMMUNIQUE_HTML`) ; chaque famille dont une réponse s’affiche est notée au journal des consultations (`tracerConsultation`, contexte « Administration › Formulaire : réponses »), pour l’élève lu avec la correspondance affichée. `pickerListeHTML` remplace l’exemple d’une question protégée par « réponses protégées ». `protegeesHTML` dessine un bloc par famille de `FAMILLES_PROT` ; la liste « + protéger une autre question… » n’offre que des colonnes protégées nulle part.
- `reponsesFormHTML`, `autresAutHTML`, `libresHTML`, `protegeesHTML`, `pickerFormHTML`, `pickerListeHTML`, `exempleForm`, `apercuForm`, `libelleColForm`, `pbForm`, `okForm` : morceaux de l’écran (`plF` est remplacée par `pl`, module 02, depuis l'alpha 0.73.9).
- `dessinerFormulaire(focus)` : redessine `#form-zone` en gardant la position de défilement.
- `brancherFormulaire()` : pose une fois les gestionnaires `change`, `input`, `keydown`, `toggle` et `click` sur `#form-zone` ; chaque action modifie le brouillon puis redessine.
- `majPiedForm()` : réactive « Enregistrer » et « Annuler » pendant une frappe.
- `enregistrerFormulaire()` : retire les marques `propose`, supprime les autorisations et informations ajoutées sans question, complète les libellés vides, refuse s’il manque une information essentielle, écrit par `paramEcrire('formulaire', …)`, puis `appliquerAnnee()` et `recalculer()`. Garde `protegeesCalc` pour les quatre familles ; une colonne qui passe d’une famille à une autre reste protégée, seule une colonne qui ne figure plus dans aucune famille demande la confirmation (`S.formProtRetirees`). Dans les premiers pas, passe la main à `apresFormulairePremiersPas` (module 29).
- `exporterFormulaire()` : fait télécharger `formulaire_demarche_<n>.json` par `telechargerTexte`.
- `importerFormulaire(texte)` : relit un tel fichier, retrouve chaque question par son identifiant, sinon par son libellé et son rang, nettoie, place le tout dans le brouillon. Rien n’est écrit avant « Enregistrer ».

### Tables Grist

| Table | Accès | Colonnes |
|---|---|---|
| `Parametres_generaux` | lue et écrite, clé `formulaire` | `Cle`, `Valeur` (JSON) |
| `Demarche_<n>_demandeurs` | lue | `dossier_number`, `civilite`, `nom`, `prenom`, `email`, `usager_email` |
| `_grist_Tables`, `_grist_Tables_column` | lues | `tableId`, `id` ; `parentId`, `colId`, `label`, `type`, `parentPos` |
| `Demarche_<n>_champs` | lue par `S.source` | toutes les colonnes sauf `id`, `manualSort`, `champ_id`, `dossier_id` et celles qui commencent par `gristHelper` |

Le module ne crée aucune table. `Parametres_generaux` est créée au besoin par `paramEcrire` (module 17).

### Formats JSON

**Clé `formulaire` de `Parametres_generaux`**

```
{
  "version": 1,
  "liens": { "<clé d’information>": { "mode": "col" | "premiere" | "assembler" | "rempli" | "contient" | "deposant" | "fixe" | "aucune",
                                      "cols": ["<colonne>", …], "champ": "civilite" | "nom" | "prenom" | "email",
                                      "valeur": texte ou booléen, "sep": séparateur, "texte": mot cherché } },
  "valeurs": { "<clé d’information>": { "<réponse lue>": true | false | "texte de remplacement" } },
  "autres": [ { "id", "libelle", "risque": "Oui" | "Non", "categorie": "sorties" | "image", "court" } ],
  "libres": [ { "id", "libelle", "groupe": "eleve" | "familles" | "scolarite" | "vie" | "sante", "type" } ],
  "protegees": { "medicales": ["<colonne>", …], "bancaires": […] },
  "sansProtection": { "medicales": […], "bancaires": […] },
  "noms": { "aut0": "nouveau nom", "vehicule": "…" },
  "ignorees": ["<colonne>", …],
  "modifie": date ISO, "demarche": "numéro"
}
```

Une information sans entrée dans `liens` est lue « automatiquement » dans la colonne à son nom interne. La marque `propose: true` n’existe que dans le brouillon.

**Fichier exporté** : `{ "format": "ibr-formulaire", "version": 1, "demarche", "exporte", "widget", … }` suivi des mêmes rubriques. Chaque lien porte en plus `questions: [{ id, label, occ }]` ; `protegees`, `sansProtection` et `ignorees` sont décrites de la même façon. Le fichier ne contient aucune réponse de dossier.

### Points délicats

- **Ordre d’appel.** `appliquerFormulaire` doit passer avant `brutComplet` : c’est elle qui prépare `S.liensActifs`, lu par `aliaser`. `appliquerAnnee` (module 20) respecte cet ordre. Après un enregistrement : `appliquerAnnee`, puis `recalculer`.
- **Formulaire d’origine.** Tant que chaque information se lit dans sa colonne d’origine sans traduction, `S.liensActifs` est vide et rien n’est recopié.
- **Reprise des anciennes versions.** Les réglages `colonnes` et `attendus` de la clé `annee` (avant l’alpha 0.71) restent lus par `resoudreFormulaire`. Une information « historique » (présente dans `COL_DEFAUT` ou autorisation de départ) est signalée « manquante » seulement si le formulaire ressemble au formulaire habituel (`formeHabituelle` : au moins la moitié des informations trouvées par leur nom) ; sinon elle est « absente ».
- **Tableaux partagés modifiés sur place.** `AUTS`, `AUTS_RECAP`, `AUTS_IMAGE`, `CIBLE_AUT`, `BOOL_COLS`, `REGLES`, `SOURCES` et `SOURCE` appartiennent à d’autres modules (`PANNEAUX` n’est plus remplacé depuis P117). `BOOL_COLS` ne fait que grossir : une autorisation supprimée y reste jusqu’au rechargement.
- **Détection des modifications.** `formulaireHTML` compare deux `JSON.stringify` : le résultat dépend de l’ordre des rubriques, qui doit rester celui de `profilVide`.
- **Limites d’écran.** Le bloc « Réponses » ne montre que les 14 réponses les plus fréquentes ; la fenêtre de choix, 160 questions ; la nature d’une question se déduit des 400 premiers dossiers.
- **Identifiants ajoutés.** Ils viennent de l’heure (`a` ou `i` suivi de `Date.now()` en base 36) ; `nettoyerCorrespondance` écarte un doublon.
- **Coût (P92).** `resoudreFormulaire` est une enveloppe de `calculerCorrespondance` ; `formulaireHTML` est une enveloppe de `formulaireCorpsHTML`, qui ouvre `_resolusAffichage` le temps de l'affichage (synchrone, refermé dans un `finally`) : pendant cet affichage, la correspondance d'un même réglage avec la même liste de colonnes est calculée une fois et partagée (`formulaireHTML`, `famillesColForm`, `protegeesHTML`, choix d'une question). Hors affichage rien n'est gardé. Les motifs de colonnes sont préparés une fois (`motifColonne`, module 20). La détection des changements non enregistrés reste une comparaison exacte (pas d'indicateur « modifié »).
- **Correspondance enregistrée avant l’alpha 0.73.3.** Elle n’a pas de `protegeesCalc` pour `besoins` et `familiales` : `nettoyerCorrespondance` ne garde que les familles présentes, et la liste s’écrit au prochain enregistrement. Pour le compte propriétaire (structure entière), les listes se recalculent d’après la structure à chaque ouverture ; la liste gardée ne sert qu’aux comptes qui ne voient pas toutes les colonnes. Le bouton « Enregistrer la correspondance » ne s’active que si le brouillon diffère de la correspondance enregistrée (comparaison de `JSON.stringify`) : ouvrir l’écran après la mise à jour ne suffit pas toujours à l’activer.
- **Colonnes refusées en cours de session.** `infoPresente` dépend des colonnes reçues au dernier `appliquerFormulaire` ; le module 30 le rappelle quand la liste des colonnes reçues change.
- **Consultation seule.** Le verrou posé par `appliquerProfil` (module 04) à l’ouverture de la page n’est pas reposé par `dessinerFormulaire`.
- **Enregistrement silencieux.** `enregistrerFormulaire` retire sans message les autorisations et informations ajoutées qui n’ont pas de question.
- **Protections.** Changer la liste des colonnes protégées ne modifie que la liste proposée par le widget (`REGLES`) ; les règles de Grist restent à mettre à jour à la main (texte de l’écran : « Administration › Règles Grist, à mettre à jour après un changement »).
- **Nom de la correspondance (P102).** Dans ce module, la correspondance du formulaire s’appelle `corresp` (paramètre de `infosFormulaire`, `resoudreFormulaire`, `valeurForm`, `proposerFormulaire`, `colonnesProtegees`, des fonctions d’écran, et fonction locale `corresp()` de `brancherFormulaire`). Elle s’appelait `P`, comme la constante globale des colonnes internes de suivi (`_statut`, `_date_sortie`…, module 01), qu’elle masquait ; le module 28 ne cite plus aucun `P`.
- **Proposition « oui / non dans un choix multiple ».** Pour une information portant `val` (PAP, PAI, PPS), `proposerInfo` parcourt chaque question de type texte et, pour chacune, tous les dossiers de `S.source` jusqu’à trouver le mot : sur un gros document, « Proposer automatiquement » peut être lent.
- **Moment de la lecture des déposants.** `chargerDeposants` n’est appelée qu’à la première ouverture de l’onglet (`S.deposantsEssai`), à l’enregistrement si un lien `deposant` existe, et au démarrage par le module 30 si la correspondance enregistrée en contient un.
- **Chargement de la correspondance.** `S.formulaire` et `S.formLigne` sont remplis par `chargerAnnee` (module 20), qui passe déjà la valeur relue par `nettoyerCorrespondance` ; `appliquerFormulaire` la nettoie de nouveau pour tout autre objet posé ailleurs.

---

## Module 29 : 29_section_29_premiers_pas_guides.js

**Rôle.** L'écran de mise en place affiché à la place du menu tant que les élèves ne sont pas reconnus : huit étapes depuis l'alpha 0.73.12 (« Installer OTP » ajoutée, P133), une à la fois. Il s'appuie sur l'installation (module 17), les paramètres (modules 17 et 20) et l'onglet Formulaire (module 28).

### Constantes et état

- `PAGES_PREMIERS_PAS` : pages qui restent ouvertes pendant la mise en place (`premiers`, `aide`, `admin`, `acces`).
- `ETAPES_PP` : `bienvenue`, `otp` (alpha 0.73.12, P133 : « Installer OTP »), `source`, `tables`, `etablissement`, `annee`, `formulaire`, `fin` (huit étapes). `numeroEtapePP(cle)` : numéro d’une étape (textes de l’étape « C’est prêt »).
- `PREALABLES_PP` : ce qu'une étape demande d'abord (établissement et année : les tables ; formulaire : les dossiers et les tables ; fin : le formulaire).
- État dans `S` : `premiersPas` (posé par le module 30), `ppEtape` (étape affichée), `ppCommence` (« Commencer » a été cliqué, pour la session), `installation` (vrai pendant la création des tables).

### Fonctions

- `sourceDemarche()` : vrai si la première ligne reçue porte une colonne de numéro de dossier.
- `elevesReconnus()` : vrai si des lignes sont reçues, si les quatre informations essentielles (`ESSENTIELLES`, module 28 : nom, prénom, classe, dossier) sont à l'état « trouvée », « détectée » ou « choisie » dans `S.colonnesSource`, et si au moins un élève a un nom.
- `etatOTP()` (P133) : OTP est installé si les dossiers reçus ressemblent à une démarche (`sourceDemarche`), sinon si la table `tableDS()` (numéro connu ; sinon les tables `Demarche_<chiffres>_champs`, trois au plus) existe dans `listerTables()` et contient au moins une ligne (`fetchTable`). Rend `{ table, n, existe }`. Depuis l'alpha 0.73.13 (P133), il sert aussi à l'étape « Installer OTP » de la liste de mise en place (`etapesDemarrage`, module 17 bis).
- `etatPremiersPas()` : calcule ce qui est fait. `otp` : `etatOTP().n > 0` (détail gardé dans `ok.otpEtat`, propriété non énumérable). `tables` : les quatre tables `Utilisateurs`, `Droits_profils`, `Connexions`, `Parametres_generaux` existent ; `etablissement` : `ETAB.nom` rempli ; `annee` : une ligne « annee » existe ; `formulaire` et `fin` : `elevesReconnus()`.
- `vuePremiersPas()` : dessine l'écran (page `premiers`). Un profil sans le droit Administration en Modification, quand les profils sont actifs, voit seulement « Le widget n'est pas encore prêt ».
- `corpsEtapePP(cle, ok)` : contenu de l'étape. L'étape `formulaire` insère l'écran complet de `ongletFormulaire` (module 28). Alpha 0.73.8 : à l'étape `annee`, quand la synchronisation ne donne pas le numéro de la démarche, un champ « Numéro de la démarche » (`#pp-demarche`) permet de le saisir ; `brancherPremiersPas` l'enregistre dans la clé `annee` (chiffres seulement). Alpha 0.73.12 (P133) : l’étape `otp` montre la procédure de `OTP_PROCEDURE` (module 05 bis) en texte échappé, l’état de la table (« n’existe pas encore » ou « ne contient encore aucun dossier ») et le bouton `#pp-otp-verifier` (oublie la liste des tables gardée, `_tables = null`, puis redessine) ; faite, elle donne le nombre de dossiers, la date de la dernière synchronisation (`etatSynchro`), un rappel sur l’expiration du jeton et la procédure repliée. **Aucun champ pour le jeton ou la clé** : le widget ne les demande ni ne les garde. « Continuer » attend que l’étape soit faite, comme pour les autres.
- `brancherPremiersPas(cle, ok)` : branche les boutons.
  - « Créer les tables » : `preparerDocument(email)` (module 17), puis `chargerProfil`, `chargerAnnee`, `appliquerAnnee`, `recalculer`.
  - « Enregistrer » de l'établissement : `paramEcrire('etablissement', …)`, puis relecture de la ligne.
  - « Enregistrer » de l'année : `paramEcrire('annee', …)`, puis `appliquerAnnee` et `recalculer`.
  - « Ouvrir le widget » : `S.premiersPas = false`, ouverture de l'accueil.
- `apresFormulairePremiersPas()` : appelée par le module 28 après l'enregistrement du formulaire ; passe à l'étape `fin` si les élèves sont reconnus.
- `bandeauPremiersPas()` : pendant les premiers pas, pose « ← Revenir aux premiers pas » en tête des pages ouvertes à côté.

### Tables Grist

- **`Parametres_generaux`** (colonnes `Cle`, `Valeur`, `Modifie_le`, `Modifie_par`), écrite par `paramEcrire` : lignes « etablissement » et « annee ». La table est créée au besoin par `assurerTableParam` (module 17).
- Toutes les tables du widget sont créées par `preparerDocument` (module 17), appelée d'ici.
- Lecture : liste des tables ; `Parametres_generaux` (relecture après écriture).

### Formats JSON

- Clé « etablissement » : `{ "nom", "ville", "adresse", "titre", "termine" }`. Cet écran saisit `nom`, `ville` et `adresse` ; `titre` et `termine` se règlent dans Administration › Liste de mise en place (module 20).
- Clé « annee » : `{ "rentree": "JJ/MM/AAAA", "demarche", "alerteJours" }` (plus `"colonnes"` dans un document qui avait cet ancien réglage : P97, alpha 0.73.13). Cet écran ne modifie que `rentree`.

### Points délicats

- `S.premiersPas` est calculé une seule fois au démarrage, puis `aller` (module 04) le lève dès que `elevesReconnus()` devient vrai. Il n'est jamais reposé à vrai en cours de session.
- `S.ppCommence` n'est pas enregistré : à chaque rechargement du widget pendant la mise en place, l'écran revient à « Bienvenue », même si des étapes sont faites.
- Le bouton « Vérifier de nouveau » appelle `grist.fetchSelectedTable()` mais n'utilise pas le résultat : l'écran se redessine avec ce que Grist a déjà transmis.
- Toute erreur de `preparerDocument` est présentée comme un défaut de propriété du document, suivie du message d'origine.
- L'étape « année » affiche `NUM_DEMARCHE` : sans `Sync_metadata` lisible ni réglage, c'est la valeur par défaut du module 01.
- La classe CSS `premiers-pas-actifs` (posée par `rendreBarre`) cache les onglets d'espace, « Accueil », « Retour », « Notes » et « Annuler ».

---

## Module 29 bis : 29_section_29b_application_du_profil.js

**Rôle.** Application du profil à chaque page (P115) : sortie du module 19, avec la ligne qui enveloppait `vueDossier` à la fin du module 24. Le module est placé à la fin de l’assemblage, juste avant la connexion à Grist (module 30, qui démarre le widget) : toutes les vues sont déclarées quand elles reçoivent l’enveloppe. Une page nouvelle se déclare au registre des pages (module 04, P119), pas ici.

### Fonctions

- `avecProfil(f)` : enveloppe une vue pour appeler `appliquerProfil` (module 04) après chaque affichage. P94 : quand la vue est appelée directement par `rendre()`, qui applique le profil juste après elle, l'enveloppe ne le refait pas ; elle contrôle au micro-tour suivant que le profil a bien été appliqué (compteur `_profilsAppliques`, jeton `_vueDeRendre`) et l'applique elle-même sinon. Une vue qui se redessine elle-même l'applique comme avant. Pour cela le module enveloppe `rendre` et `appliquerProfil` (`rendreModule04`, `appliquerProfilModule04` gardent les originales). Depuis P119, les vues enveloppées sont celles du registre des pages qui ont une fonction `poser` (module 04), `vueDossier` comprise (elle l’était à la fin du module 24) ; hors registre, la fiche élève (`afficherFiche`) et la fiche santé (`ficheSante`).

### Points délicats

- `avecProfil` réaffecte des fonctions déclarées dans d’autres modules ; cela marche parce que ce sont des déclarations `function` (hissées dans le fichier assemblé). Le registre des pages relit la vue à chaque affichage (`vue: () => vueXxx`) et la remplace par son enveloppe (`poser`) : une vue écrite en `const` ne pourrait pas être remplacée ainsi.
- `rendre` (module 04) doit continuer d’appeler `appliquerProfil` par son nom : c’est l’enveloppe posée ici qui compte les applications.

**Ordre.** Placé à la fin de l'assemblage, juste avant la connexion à Grist (module 30, qui démarre le widget) : toutes les pages sont déclarées quand elles reçoivent l'enveloppe, et aucun module ne garde au chargement une référence à une vue avant elle. Le même ensemble de 25 fonctions est enveloppé qu'avant la réorganisation (vérifié par `banc/t37_reorganisation.js`).

---

## Module 30 : 30_section_30_connexion_a_grist.js

**Rôle.** Le démarrage. Ce module porte le numéro 30 pour être assemblé en dernier (son titre dit « section 11 », son ancien rang) : il appelle `demarrer()` au chargement, quand toutes les fonctions des autres modules existent.

### Code exécuté au chargement

- Clic sur `#vue` → `actionAnomalie` (module 09) ; clic sur « Annuler » → `annulerDerniere` (module 20).
- P94 : le `MutationObserver` qui réappliquait ici la consultation seule et les tris est réuni avec celui du fil d'Ariane dans le module 04 (`surveillerVue`) ; ce module n'en pose plus.
- Écouteur `submit` sur tout le document (phase de capture, alpha 0.73.5) : aucun formulaire du widget ne s'envoie. Il remplace l'attribut `onsubmit="return false"` de la fiche santé (module 19), que la Content-Security-Policy bloquerait.
- Écouteur `unhandledrejection` : toute action qui échoue sans message est affichée dans le bandeau d'erreur (« Action non aboutie… », avec la mention des droits insuffisants si Grist a bloqué l'écriture).
- Ajouts de l'alpha 0.73 (relus le 3 décembre 2026, corrections en cours) : deux fonctions d'autres modules sont **remplacées** par une enveloppe, ce que permet leur déclaration `function` :
  - `erreur` (module 02) : si le message est un refus de Grist sur la structure (`RE_REFUS_STRUCTURE`, module 20) et ne nomme pas déjà le propriétaire, `EXPLICATION_STRUCTURE` y est ajoutée (seul le propriétaire du document crée tables et colonnes) ;
  - `chargerProfil` (module 17) : avant et après la lecture du profil, `oublierMemoires()` vide tout ce que le widget garde pour aller plus vite (tiers payeurs, rapprochement FREGATA, chiffres des tuiles, effectifs par date, journal des consultations, courriels préparés) et avance la version des données : rien ne survit à un changement de profil (P76 à P94). Puis « profil fermé par défaut ». Après l'appel d'origine, et hors installation (`S.installation`) : si `S.droits` est resté `null`, tables illisibles → « tables illisibles », tous les domaines à `Aucun` ; `Connexions` listée sans `Utilisateurs` (table masquée par les règles) et compte qui n'est pas propriétaire → « compte non déclaré ». Si un seul utilisateur est visible et que son adresse n'est pas celle du compte connu : le propriétaire (`lireRegles().lisible`, module 20) reçoit les droits du profil Administrateur, les autres « compte non déclaré ».
- Si `window.grist` est absent (la page `index.html` le charge d'ordinaire avant ce script), redemande `https://docs.getgrist.com/grist-plugin-api.js` puis démarre.

### Fonctions

- `aideSource(cause)` : HTML de l'écran « Aucun dossier reçu » (trois gestes à faire dans Grist).
- `tableSourceWidget()` (alpha 0.73.8, P55) : nom de la table source du widget, par `grist.getSelectedTableId()`, sinon `grist.selectedTable.getTableId()` ; `''` si l'API ne le donne pas ou ne répond pas en 2 secondes (le démarrage n'attend jamais plus). Son nom donne le numéro de la démarche quand ni le réglage « annee » ni `Sync_metadata` ne le donnent (`numeroTableSource`, module 20).
- `demarrer()` :
  1. `grist.ready({ requiredAccess: 'full', allowSelectBy: true })` ;
  2. si rien n'est reçu après 6 secondes, affiche `aideSource` ;
  3. `grist.onRecords` : à chaque envoi de Grist, range les lignes dans `S.source`, recalcule (`brutComplet`, `recalculer`, module 05 ter) ; depuis l'alpha 0.73.3, si la liste des colonnes reçues a changé en cours de session (`S._sigCols` : règle de colonnes enregistrée dans Grist, question ajoutée), `appliquerFormulaire` est rappelée d'abord, pour qu'une question devenue refusée ne reste pas « présente » et lue « Non » ;
  4. **au premier envoi** : lit `Sync_metadata` (première ligne → `S.syncMeta`, `last_sync_at` → `S.sync`) ; demande à Grist le nom de la table source (`tableSourceWidget()` → `S.tableSource`, alpha 0.73.8) ; puis en parallèle `chargerProfil` (module 17) et `chargerAnnee` (module 20) ; `appliquerAnnee`, `restaurerFiltres` ; `chargerDeposants` si le formulaire lit une information chez le déposant (module 28) ; `chargerSuivi` (corrections, module 05 ter) ; `recalculer` ; `S.pret = true` ; `S.premiersPas = !elevesReconnus()` ; `aller('menu')` ; message d'erreur éventuel ; `prechargerChapitres` (module 20) et `demarrerNotes` (module 26) ;
  5. **aux envois suivants** (après une synchronisation) : redessine la page, sauf si une saisie est en cours (focus dans un champ de `#vue`, tableau de travail en cours de saisie, saisie FREGATA) ou si la page est l'éditeur de tableau ;
  6. `grist.onRecord` : quand le curseur de Grist change de ligne, sélectionne l'élève (`choisir`, module 06).

### Tables Grist

- Lecture : la table source choisie dans Grist (attendue : `Demarche_<numéro>_champs`), reçue par `onRecords` et jamais modifiée ; `Sync_metadata` (colonnes lues : `last_sync_at`, `demarche_number`, et par le module 20 `last_sync_status`, `last_sync_duration`, `filters_hash`).
- Écriture : aucune.

### Points délicats

- L'ordre du premier envoi compte : la démarche synchronisée doit être connue (`Sync_metadata`) avant la lecture des réglages, et les réglages avant `recalculer`.
- Des lignes reçues pendant le chargement initial (`S.pret` encore faux) ne redessinent rien : l'accueil s'affichera avec.
- Pendant les premiers pas, le message d'erreur de démarrage est effacé (l'écran explique lui-même ce qui manque), sauf s'il concerne les corrections.
- Un seul observateur surveille `#vue` depuis P94 : `surveillerVue`, module 04 (fil d'Ariane, consultation seule, tris).
- Le widget demande l'accès complet au document : sans lui, Grist ne transmet rien et l'écran « Aucun dossier reçu » s'affiche au bout de 6 secondes.
- Le contenu et les colonnes des tables de la synchronisation dépendent du widget de synchronisation, absent de ce dépôt. À compléter : description des tables `Sync_metadata`, `Demarche_<numéro>_dossiers`, `_demandeurs` et `_instructeurs` d'après sa documentation.

## Propositions P1 à P51 : ce qui a changé dans le code

Cette section résume, module par module, les fonctions et réglages ajoutés en réalisant les propositions P1 à P51 de `docs/PROPOSITIONS.md` (publication alpha 0.73.6 ; l'état de chaque proposition et les écarts sont notés dans ce fichier). Aucune table ni colonne Grist n'est ajoutée, et `REGLES` ne change pas : la mise à jour ne demande ni « Compléter l'installation » ni règle à ressaisir. La même publication retire l'installation de secours : `construire.js` n'écrit plus `dist/widget_eleves_HTML.html` (voir « Construction »). Les tests correspondants sont `banc/t26_propositions_a.js`, `banc/t27_propositions_b.js` et `banc/t28_propositions_c.js` (inscrits dans `npm test`).

| Module | Ajouts | Proposition |
|---|---|---|
| 01 | `SERVICE_INSCRIPTION`, `SERVICE_COURT`, `ADRESSE_SERVICE` : nom affiché du service des inscriptions et adresse de son site. | P1 |
| 02 | `dureeEtat(msg)` : le message d'état s'efface seul (8 à 30 s ; jamais un message qui finit par « … ») ; `erreur()` écrit dans `#erreur-texte`, bouton `#erreur-fermer`. | P18 |
| 04 | `CONTEXTE_PAGE`, `REPERE_PAGE`, `lieuIci`, `lieuQuitte`, `suivreLieu`, `remettreLieu` (« ← Retour » ramène à l'endroit quitté) ; `bandeauLecture(v)` ; `MODES_ELEVES`, `noterModeEleves` (dernier mode de l'espace Élèves) ; `affichageEnCours` ; `peutQuitterPage()` et `S.gardeQuitter` (saisie en attente : second clic avant de quitter la page, par la barre, « ← Retour », le logo ou un lien). Les nouvelles informations d'état sont déclarées dans `S`. | P13, P27, P44, P47, P51 |
| 05 | Alertes bloquantes en tête de l'accueil (`.alertes-bloquantes`) ; rappel « dont M sortie(s) ou arrivée(s) à reporter » sur la tuile FREGATA (`S._mvtFregata`) ; rappel « Mise en place » ; question de l'aide sur la duplication d'un tableau. | P14, P21, P43, P48 |
| 06 | `vueListeClasse` : boursiers enregistrés en une fois (`#lc-boursiers`), garde de sortie ; `vueListeGenerale`, `pdfListeGenerale` : lettre F ou G (`.lettre-sexe`), date reprise de `S.effDate` ; origine « Élève marqué non venu ». | P9, P33, P44 |
| 07 | `vueOctobre` : `majSurPlace`, `totalSaisi`, `totalEstSomme` ; `vueStats` : `THEMES`, sommaire, mention « Graphique cliquable » ; `ANCIENS_TITRES_GRAPHES`. | P8, P32, P34, P50 |
| 08 | `preparerExportTableau`, `contenuExportTableau` (mêmes lignes pour PDF, Excel, CSV ; case cochée « X ») ; `daterSaisieTableau`, `relireValeursTableau`, `signatureTableau` ; bouton « Dupliquer » ; flèches `data-monter` / `data-descendre` ; message du nombre refusé (`S.tabMsgNombre`) ; deux messages de lecture seule (profil ou partage). | P2, P11, P12, P26, P30, P35, P36, P48 |
| 09 | `prochainNumeroHors()` : numéro négatif suivant d'après les élèves présents, les corrections et le journal (relus par `integrerEleve` juste avant de numéroter, depuis l'alpha 0.73.9). Limite connue : un profil personnalisé qui modifie « Élèves » et « FREGATA » sans lire le journal reçoit un journal vide ; après le retrait du dernier élève intégré, le suivant peut reprendre son numéro (les profils de départ lisent le journal et ne sont pas concernés). | P4 |
| 10 | `marquer` en deux écritures ; `archiverSelection` (« Archiver la sélection », « Désarchiver la sélection »). | P22, P31 |
| 11, 12 | `montantSaisi`, `marquerMontant`, `MSG_MONTANT` ; `lignesVerrou`, `ligneExport` (CSV, PDF et écran identiques) ; rangée « Élèves affichés » ; `#dp-reinit`, `[data-we-annuler]` et `#p-unifier` émis seulement si `peutModifier('Intendance')`. | P2, P6, P39, P41 |
| 14 | `LETTRES_SIMPLES`, `adapterLettresPDF`, `signalerAdaptationsPDF`. | P46 |
| 15 | `autsAutres()` et onglet « Autres autorisations » ; salles d'étude (`#es-salle-ajouter`, `S.esConfSuppr`) ; titre par défaut « Plan sans titre ». | P13, P28, P29 |
| 17 | `installerDocument` (enveloppé par `preparerDocument`, qui retire les annulations de l'installation) ; `refusAdresseUtilisateur`, `ADRESSE_UTILISATEUR` ; `T_HORS` dans « Mon accès » ; onglet « Liste de mise en place ». | P2, P5, P15, P21, P23 |
| 18 | `logosConseil`, `piedConseil`, `piedHerite`, `LOGO_ENVOI_MAX`, `MSG_LOGO_LOURD` ; mention recommandée réservée à l'élève et à sa famille, « Dossier suivi par ». `S.disc.piedPropre` est vrai dès que le réglage enregistré porte la clé `pied`, même vide (pied vidé exprès : pas de pied sur les lettres). `#dp-pied-commun` n'est émis qu'avec « Discipline = Modification » et porte `data-ecriture`. | P17, P45 |
| 19 | `listeReperesHTML()` ; libellés de l'infirmerie. | P34, P38 |
| 20 | `BOUTONS_NAVIGATION`, `BOUTONS_ECRITURE` (étiquette `data-ecriture`) ; `FILTRES_LECTURE` complété ; `formulaireEtabHTML`, `lireFormulaireEtab`, `ecrireEtab` ; `REGLAGES_SERVICES` ; `modeElevesMemo` dans `FILTRES_MEMO`. | P2, P13, P21, P25, P27 |
| 21 | `creerAvoirNumerote`, `numeroAvoirMax`, `compteurAvoirsSur`, `numeroAvoir` ; réglage `compteur_avoirs` de `Pension_parametres`. Une fois l'avoir écrit, `creerAvoirNumerote` ne rejette plus : si la relecture de contrôle échoue, le numéro écrit est rendu et `S.avoirNonVerifie` le signale ; « creer » relit toujours la liste. | P40 |
| 22 | `GRAPHES_STATS` dans l'ordre de l'écran, `titreGrapheActuel` ; champs de l'établissement « repris de la fiche établissement ». | P24, P34, P50 |
| 23 | Brouillon de courrier non enregistré (`S.ppNouveau`, `courriersAvecBrouillon`, `estBrouillonPP`). | P49 |
| 25 | `champDateAm`, `dateChampAm` (calendriers des dates de demande et de décision). | P37 |
| 26 | Onglet « Pour moi » : total, et pastille « n non lues ». | P34 |
| 27 | Visite « Découverte de l'interface » ; `pageEnAffichage`, `DELAI_ELEMENT_VISITE`. | P21, P51 |
| 29, 30 | `etatPremiersPas` (« Bienvenue » sautée) ; `recevoirDossiers`, `lignesRecues` (« Vérifier de nouveau »). | P19, P20 |

## Propositions P52 à P75 : ce qui a changé dans le code

Cette section résume, module par module, les fonctions et réglages ajoutés en réalisant les propositions P52 à P75 de `docs/PROPOSITIONS.md` (« souplesse pour d'autres établissements », publication alpha 0.73.8 ; l'état de chaque proposition et les écarts sont notés dans ce fichier). Principe : ce qui était écrit en dur pour l'établissement pilote devient un réglage dont la **valeur de départ reproduit le comportement d'avant** ; un réglage absent, vide ou mal formé y revient sans erreur. Aucune table, colonne ni règle d'accès Grist n'est ajoutée, et `REGLES` ne change pas de contenu (seuls les noms des tables de la démarche sont maintenant calculés) : la mise à jour ne demande ni « Compléter l'installation » ni règle à ressaisir. Les tests correspondants sont `banc/t29_etablissements_a.js`, `banc/t30_etablissements_b.js`, `banc/t31_etablissements_c.js` et `banc/t32_etablissements_fin.js` (inscrits dans `npm test` et dans `banc/releve_tests.js`).

**Où sont rangés les nouveaux réglages** (tables déjà sauvegardées et restaurées) :

| Table, clé | Champs ajoutés | Qui écrit (règle existante) | Proposition |
|---|---|---|---|
| `Parametres_generaux`, `annee` | aucun (le numéro de démarche peut maintenant y être saisi dès les premiers pas) | Administration | P55 |
| `Parametres_generaux`, `etablissement` | `aide` (`{ contact, lien, questions }`), `langues`, `optionsMax` | Administration | P66, P74 |
| `Parametres_generaux`, `messagerie` | `nom`, `lot`, `webmail` | Journal | P63 |
| `Parametres_generaux`, `services_notes` (clé nouvelle) | `{ profil : service }` | Administration | P67 |
| `Parametres_vie_scolaire`, `vie_scolaire` | `concerne` (`{ clé d'autorisation : règle }`) | Vie scolaire | P64 |
| `Pension_parametres`, `tarifs` | `seuilAvoir`, `joursPrelevement`, `weekendClasses`, `weekendRegimes`, `weekendNuits` ; `trimestres` de longueur et de noms libres | Intendance | P60, P61, P72, P75 |
| `Parametres_secretariat`, `discipline` | `recoursRegle` ; `signataireFonction` et `signataireNom` écrits seulement s'ils sont propres au conseil | Discipline | P58, P59 |
| `Discipline_conseils.Donnees` | `decision.effacementFamille` | Discipline | P62 |
| `Modeles_documents`, `_commun` | `signataireFonction`, `signataireNom` | Secrétariat, Discipline, Administration | P59 |
| `Modeles_documents`, `_elections` (clé nouvelle) | `{ instances: { ca, ci, cc : { sieges?, mots?, description? } } }` | réservé par le code au Secrétariat et à l'Administration (`peutReglerInstances`) | P68 |

**Ce qui change, module par module :**

| Module | Ajouts | Proposition |
|---|---|---|
| 00, 01 | Plus de numéro de démarche ni de date de rentrée d'un établissement : `rentreeParDefaut`, `NUM_DEMARCHE` vide, `NUMERO_INCONNU`, `tableDemarche`, `libDemarche`. Autorisations désignées par une clé : `colAut`, `cleAut`, `CLES_FORM_AUT`, `cleFormAut`. Libellés et horaires : `LIBELLES_AUT_NEUTRES`, `LIBELLES_AUT_HORAIRES`, `horairesQuestion`, `horairesAutorisation`, `libelleAutorisation`, `HORAIRES_AUT`. Règles « qui est concerné » : `REGLES_CONCERNE`, `CONCERNE_DEFAUT`, `regleConcerne`, `reglesConcerneSures`. | P55, P56, P64 |
| 03 | `AUT_TABLEAUX` ; champ `cp` (« Code postal ») ; champs soumis à une information du formulaire (`si`, `SOURCES_SI`, `RANG_SOURCE`). | P56, P57, P64 |
| 04 | `S.tableSource`. | P55 |
| 05 | Chiffre « internes » par catégorie de régime ; tuile Pensions qui cite les périodes ; chapitre d'aide « Notre établissement » : `aideEtab`, `aideEtabVide`, `lienAideSur`, `peutReglerAide`, `faqAdaptee`, `chapitresAide`, `editionAideEtabHTML`, `brancherEditionAideEtab`, `AIDE_ETAB_MAX`, `S.aideBrouillon`. | P52, P72, P74 |
| 06 | `STYLE_CAT_REGIME`, `classeRegime`, `couleurRegimePDF`, `legendeRegimes` ; `LANGUES_DEFAUT`, `OPTIONS_MAX_DEFAUT`, `languesProposees`, `optionsMax`, `noteOptionsMax`, `nombreEnLettres`, `TEXTES_OPTIONS_DEFAUT`, `texteOption`, `reglagesOptionsHTML`, `brancherReglagesOptions` ; mention « non concerné » par `raisonNonConcerne`. | P56, P65, P66 |
| 07 | `fusionnerClassesOctobre` et bouton « Fusionner avec une classe actuelle » ; effectif pluriannuel sans années imposées (`S.pluriAjoutees`, `S.pluriConfirme`) ; `tranchesAge`. | P69, P71 |
| 09 | `ENTETES_FREGATA` (`EF`), `ENTETES_RESP_FREGATA`, `enteteResp`, `ENTETES_FREGATA_REQUIS`, `entetesFregataManquants`, `REGLEMENT_PRELEVE_FREGATA` ; bandeau des colonnes absentes (`S.fregManquants`, `#f-manquants`). | P70 |
| 10 | Réglage « Messagerie » : `NOM_WEBMAIL_DEFAUT`, `LOT_MAILS_DEFAUT`, `nomWebmail`, `formesWebmail`, `tailleLotMails`, `signatureMessagerie`, `webmailActif`, `domaineExemple`, `exempleAdresse` ; bloc `#mail-reglages` en haut de la page Modifications. | P63 |
| 11 | `SEUIL_AVOIR_DEFAUT`, `JOURS_PRELEVEMENT_DEFAUT`, `NUITS_WE_POSSIBLES`, `NUITS_WE_DEFAUT`, `seuilAvoirSur`, `joursPrelevementLus`, `joursPrelevementSurs`, `nuitsWESures`, `periodeUtilisee` ; chemins par classe protégés par `segK` ; périodes renommables, ajoutées, retirées ; rubriques « Paiement et avoirs » et « Nuits facturées et élèves concernés ». | P53, P60, P61, P72, P75 |
| 12 | `joursPrelevement`, `jourDeCode`, `modesPaiement` (remplace `MODES`), `premierePeriode`, `pxModeles` (remplace `PX_MODELES`) ; `infosPaiement` lit FREGATA par `EF` ; bilan et libellés d'après le nombre de périodes et `tagWE`. | P60, P61, P70, P72, P75 |
| 13 | `IDENT_GRIST`, `formuleEleve`, `formuleElevePossible`, `recalculerColonnesEleve` ; `colonneEleveCalculee(table, forcer)` ; repère « <numéro> » dans `FORMULE_ELEVE`. | P54, P55 |
| 15 | `AUT_COURTS` par clé, `AUTS_ENTREES_SORTIES`, `AUTS_DROIT_IMAGE` ; `concerne` d'après `regleConcerne` ; `autDe`, `courtPresence`, `entetePresence`, `raisonNonConcerne`, `reglagesConcerneHTML`, `brancherReglagesConcerne` ; `enregistrerParamVS(maj, quoi)` rend un booléen ; week-ends : `reglagesWE`, `classeWE`, `concerneWE`, `regimeWE`, `tagWE`, `publicWE`, `motEleveWE`, `nomsNuitsWE`, `nuitsDuWE` (remplace `samediDe`), `listeOu`, `listeEt`. | P56, P60, P64, P75 |
| 17 | `services_notes` dans `TABLE_PARAM` ; `DOMAINES_SERVICE_NOTES`, `serviceNotesDeduit`, `serviceNotesRegle`, `servicesNotesAuto`, `servicesNotesDuProfil` ; ligne « Service des notes » ; `REGLES` nommées par `tableDemarche` ; exemples d'adresses par `exempleAdresse` ; table FREGATA vide créée avec `EF`. | P55, P63, P67, P70 |
| 18 | `RECOURS_GENERIQUE`, `RECOURS_A_COMPLETER`, `MSG_RECOURS`, `recoursEffectif`, `recoursIncomplet`, `S.disc.recoursAncien` ; `signataireParam`, `S.disc.signatairePropre` ; `mentionFamilleAuto`, `mentionFamille`, champ `effacementFamille`. | P58, P59, P62 |
| 19 | `CLE_ELECTIONS`, `instancesElections`, `siegesLib`, `descriptionInstance`, `peutReglerInstances` ; bloc `#el-reglages`. | P68 |
| 20 | `numeroTableSource` ; `PAGE_CHARGE` complété (`chargerPlans`, `chargerModeles`) ; `renommerOctobre` ; `motPeriode` ; lien `#an-recalc-eleve` ; « statuts inconnus » dans `ongletSynchro` ; `REGLAGES_SERVICES` à quatre liens ; `LIB_TABLE[T_WE]` calculé ; lecture de `services_notes` dans `chargerAnnee`. | P54, P55, P60, P63, P64, P67, P68, P69, P72, P74 |
| 21 | `seuilAvoir()` (remplace `SEUIL_AVOIR`). | P60 |
| 22 | `signataireCommun` et rubrique « Signataire des courriers » ; `CONDITIONS_PDF`, `aInternatDoc`, `aPostBacDoc`, `documentUtile`, `documentsVisibles`, `S.modTous`. | P59, P73 |
| 23 | Autorisations par clé dans `CHAMPS_COURRIER` ; `signataireDefaut`, `courrierOrigine` ; `lotMailsPubli`, `S.ppUrl`, `#ppm-url-garder`. | P56, P59, P63 |
| 26 | `mesServicesNotes` passe par `servicesNotesDuProfil`. | P67 |
| 28 | Catalogue des autorisations par clé (`cleFormAut`) ; `majLibellesAutorisations`, `heureSeule`, `COURTS_AUT_HORAIRES`, `CIBLES_AUT_HORAIRES`, `courtAutDepart` ; `majSourcesForm` retire et remet les champs de `SOURCES_SI`. | P56, P64 |
| 29, 30 | Champ `#pp-demarche` à l'étape « L'année scolaire » ; `tableSourceWidget`. | P55 |
| `src/widget.html` | Style de la ligne « Service des notes » (`table.droits tfoot td`). | P67 |
| `banc/` | `t29` à `t32` ; `activerACL` (`banc/banc.js`) nomme les règles simulées d'après la table source. | toutes |

**Points à connaître avant de modifier ce code :**

- **Le document pilote ne doit rien voir changer.** Avant de toucher à une valeur de départ (`CONCERNE_DEFAUT`, `MESSAGERIE_DEFAUT`, `JOURS_PRELEVEMENT_DEFAUT`, `INSTANCES`, `RECOURS_DEFAUT`…), relancer `t29` à `t32`, puis `t9` et `t10` (reprise de Beauregard) et `t12` (widget neutre).
- **Numéro de démarche inconnu.** `NUM_DEMARCHE` peut rester vide : écrire `tableDS()` ou `libDemarche()` dans un texte, jamais `Demarche_${NUM_DEMARCHE}_…` à la main.
- **Règles « qui est concerné ».** Elles sont lues dans une table que tous les profils ne lisent pas : un profil sans la vie scolaire applique les règles de départ. Les ranger dans `Parametres_generaux` les rendrait lisibles par tous mais modifiables par la seule Administration : décision de droits non prise.
- **Instances des élections.** Le réglage est dans `Modeles_documents` parce que le droit Secrétariat ne lit pas `Parametres_secretariat`. La règle Grist de `Modeles_documents` laisse aussi écrire la Discipline : c'est le code (`peutReglerInstances`) qui réserve ce réglage.
- **Périodes de pension.** Le nom d'une période est une clé (lots verrouillés, avoirs, saisies) : ne jamais renommer une période en dehors de la page Tarifs, qui le refuse quand elle est utilisée.
- **Webmail.** `lienBnum` garde le format d'adresse du webmail du pilote. À compléter : le webmail des autres établissements.

## Propositions P76 à P94 : ce qui a changé dans le code

Cette section résume les fonctions ajoutées en réalisant les propositions P76 à P94 de `docs/PROPOSITIONS.md` (« rapidité », publication alpha 0.73.9 ; l'état de chaque proposition et les écarts sont notés dans ce fichier ; ce qui change pour les utilisateurs et les contrôles à faire sont dans `docs/NOTE_VERSION_0.73.md`). Principe : **aucun changement visible**. Même affichage, mêmes textes, mêmes écritures dans Grist, mêmes droits ; seulement moins de calculs, de redessins et de lectures. Aucune table, colonne ni règle d'accès Grist n'est ajoutée, et `REGLES` ne change pas : la mise à jour ne demande ni « Compléter l'installation » ni règle à ressaisir. Les tests correspondants sont `banc/t33_rapidite_a.js`, `banc/t34_rapidite_b.js`, `banc/t35_rapidite_c.js` et `banc/t36_rapidite_fin.js` (inscrits dans `npm test` et dans `banc/releve_tests.js`) : chaque fonction accélérée y est comparée à la fonction d'avant ou à un calcul direct, et les lectures, calculs et redessins y sont comptés.

Six écarts connus avec le comportement d'avant, tous voulus par les propositions ou par leurs garde-fous :

- **Octobre (P81)** : « Enregistrer » n'écrit plus qu'une ligne ; un seul « ↶ Annuler » défait l'enregistrement, et la ligne `effectifs_historiques` n'est plus créée vide si elle manque.
- **Recherches (P76, P85)** : l'aide, l'annuaire, le filtre des lignes d'un tableau de travail, « Modifications » et la recherche des pensions filtrent une fois la frappe posée (140 ms), et non plus à chaque lettre.
- **Saisies d'une autre personne (P80, P86, P89)** : elles apparaissent un peu plus tard. Liste des tableaux : au retour sur la page ou après un enregistrement. Dossier scolaire : à chaque pièce enregistrée, comme avant (la table est lue avant d'écrire) ; pour les pièces annexes, au plus tard à l'enregistrement qui suit 30 secondes. Conseil de discipline (membres) : à l'ouverture, après un ajout ou un retrait. Tables de suivi : le journal des modifications n'est relu que par un enregistrement qui l'a touché (pas après une décision FREGATA, ni après une candidature de maître au pair classée ou rouverte) ; les décisions, les corrections et les élèves hors démarche sont relus après chaque enregistrement, comme avant.
- **Consultation seule (P94)** : une commande d'écriture que le code réactive est regrisée aussitôt (avant : à la modification suivante de la page).
- **Dossier scolaire à deux (P86)** : quand la table est lue avant d'écrire (`lireAvantDsc`), une ligne supprimée entre-temps par une autre personne est recréée (avant : « Enregistrement impossible », puis relecture), et la ligne des dates limites d'examen créée entre-temps est complétée (avant : une seconde ligne). Au premier enregistrement de la session et quand le compte n'est pas reconnu, rien n'est lu avant d'écrire : le comportement est celui d'avant, doublon possible compris (proposition P139). Quand la lecture d'avant écriture échoue (demande perdue), rien n'est écrit et une erreur le dit ; avant, la ligne était modifiée d'après la mémoire.
- **Lectures qui se chevauchent (P86)** : pendant une relecture du dossier scolaire, de la vie scolaire ou des week-ends, la copie précédente reste affichée jusqu'à l'arrivée de la nouvelle (avant : une copie vide le temps de la lecture, puis des lignes parfois rangées deux fois quand deux lectures se chevauchaient).

### Mémoires de rapidité : ce qui est gardé, et ce qui le fait oublier

Règle commune : une donnée périmée affichée est un défaut bien plus grave qu'une lenteur. Rien n'est gardé sans une clé qui change à coup sûr quand les données changent, et **rien ne survit à un changement de profil** (`oublierMemoires`, module 30, appelé avant et après `chargerProfil`).

**La version des données** (`versionDonnees()`, module 05) est la clé commune. Le numéro avance à chaque `grist.docApi.fetchTable` et à chaque `applyUserActions` (au départ de la demande, à son retour, puis une fois encore par minuteur, quand le code qui l'attendait a rangé le résultat), à chaque `recalculer()` (dossiers reçus de Grist par `onRecords`, corrections, réglage de l'année ou du formulaire) et à chaque changement de profil. Toute lecture, tout enregistrement, tout « ↶ Annuler », toute restauration l'avance donc. Si les deux fonctions de Grist ne peuvent pas être suivies (`suivreDonnees` rend faux), le numéro change à chaque demande : rien n'est gardé. Une seule lecture ne l'avance pas : celle de `Notes_services` (`lectureSansEffet`), refaite toutes les 90 secondes par le module 26 ; aucune mémoire ne lit les notes, et sans cette exception tout serait recalculé toutes les 90 secondes. À retirer si une mémoire venait à lire `S.notes`, les abonnements ou les préférences des visites guidées.

| Mémoire | Module | Gardée tant que | Oubliée aussi par |
|---|---|---|---|
| Chiffres coûteux des tuiles (`dossier`, `exa-inscriptions`, `inf-listes`) et trois dernières modifications (`_chiffres`, `garder`) | 05 | version des données, jour, compte, profil, droits, et références de `S.eleves`, `S.corrections`, `S.journal`, `S.classes`, `S.dsc`, `S.dscAnnexes`, `S.dscRefSauve`, `S.exaRef`, `S.intendance`, `S.fregata`, `S.santeMaj`, `S.tarifs` inchangés | `oublierChiffres` (changement de profil) |
| Fiches santé des inscrits pour les tuiles (`_santesMenu`, `santesInscrits`) | 05 | le temps d'un appel à `vueMenu` (synchrone) | sortie de `vueMenu`, même sur une erreur |
| Rapprochement FREGATA (`_anomalies`, `calculerAnomalies`) | 09 | version des données, `S.fregata`, `S.eleves`, `S.decisions` (référence et taille), `S.classes`, `DATE_RENTREE` inchangés | `oublierAnomalies` : `chargerFregata`, `chargerSuivi`, `recalculer`, changement de profil |
| Effectif à une date (`_effectifs`, `effectifAu`) | 06 | version des données, `S.eleves`, `S.corrections` (référence et longueur), `DATE_RENTREE`, noms des colonnes dossier, régime et classe inchangés | `oublierEffectifs` (changement de profil) |
| Tiers payeurs de la recherche de l'accueil (`_tiersMemo`, `indexTiers`) | 20 | version des données, et `S.eleves`, `S.fregata`, `S.intendance`, `S.droits`, `S.profil` restés les mêmes objets | `oublierTiers` (changement de profil) |
| Index des corrections (`indexCorrections`, pour `correctionDe`) | 12 | attaché à la liste `S.corrections` (`WeakMap`) : même liste, même longueur | relecture (`chargerSuivi` pose une liste neuve) |
| Montants figés par trimestre et par élève (table de `fige`) | 12 | attachée à `S.verrous` (`WeakMap`) : même liste, même longueur | `chargerVerrous` |
| Notes du carnet par élève (`carnetParDossier`) | 19 | attaché au carnet lu (`WeakMap`) : même liste, même longueur | `chargerInfirmerie` |
| Nuits « à l'année » des week-ends (`nuitsAnneeWE`) | 15 | clé de contenu : rentrée, fin d'année, nuits facturées, dates des trimestres | tout réglage modifié, même sur place |
| Liste des pensions calculées (`base` de `vuePension`) | 12 | passée par le geste lui-même (`filtrer`) ; reprise seulement si `clePension()` est inchangée : version des données, jour, listes lues, profil, droits | tout autre affichage (navigation, enregistrement, synchronisation) la recalcule |
| Courriels préparés du publipostage (`_mailsPP`, `mailsPrepares`) | 23 | le temps d'un affichage de la fenêtre : mêmes courrier, élèves, adresses, ordre ; refaits si la version des données a avancé | `brancherMailsPubli` (aussitôt repris), changement de profil |
| Index des champs du publipostage tenu (`avecIndexTenu`) | 23 | le temps d'un traitement synchrone | fin du traitement (`finally`) |
| Correspondance du formulaire (`_resolusAffichage`) | 28 | le temps d'un appel à `formulaireHTML` (synchrone), pour le même réglage et la même liste de colonnes | fin de l'affichage (`finally`) |
| Lignes du journal des consultations (`_journalConsult`, puis fermeture de `brancherDonnees`) | 20 | le temps d'un affichage de l'onglet « Données et RGPD » (le filtre s'en sert) | nouvel affichage de l'onglet, changement de profil |
| État des pièces du dossier scolaire (`etatDe` dans `vueDossier`), fiches santé de `vueInfirmerie`, élèves et nuits de `vueCahiers` et `vueWeekends` | 24, 19, 15 | variables locales d'un affichage | affichage suivant |
| Motifs de colonnes (`_motifsColonne`) | 20 | fonction pure du nom de colonne | vidée au-delà de 4 000 noms |
| Texte d'auteur du compte pour le dossier scolaire (`_auteurDsc`, `apprendreAuteurDsc`) : ce que Grist écrit dans `Modifie_par` pour la personne connectée, et l'écart entre l'horloge de Grist et celle du poste | 24 | appris à la première écriture de la session, contrôlé (finit par l'adresse du compte, écriture datée de l'instant) ; ne sert que pour le même compte (`S.moiExact`) | autre compte : jamais repris, appris de nouveau. Ne contient aucune donnée d'élève |

Copies en mémoire mises à jour sans relecture après une écriture (P86) : `S.vsco` et `S.we` (module 15), `S.dsc`, `S.dscAnnexes`, `S.exaRef` (modules 24 et 25), `S.disc.membres` (module 18). Elles reçoivent la valeur envoyée et le numéro de ligne rendu par Grist ; la table est relue en entier après une erreur, quand le numéro de ligne manque, quand une autre lecture de la table est en cours, a commencé ou a fini pendant l'écriture (deux saisies rapprochées), et pour le dossier scolaire quand la dernière lecture a plus de 30 secondes. Une copie mise à jour sans relecture ne sert jamais à choisir entre créer et modifier une ligne : la vie scolaire, les week-ends, les données d'examen, les pièces du dossier scolaire et les dates limites d'examen lisent la table juste avant d'écrire.

**Ce qui n'est jamais pris en mémoire : l'état d'avant d'une écriture.** « ↶ Annuler » et la corbeille reposent sur l'état réel de Grist juste avant l'écriture. `executerSuivi` (module 20) le lit toujours dans Grist, ou le reçoit de l'appelant qui vient lui-même de lire la table pour cet enregistrement (`opts.avant` : `paramEcrire`, `majVieScolaire`, `majWeekend`, `majSante`, `majDonneesExamen`, `importerFregata`). Une liste gardée dans `S` n'y est jamais passée : elle peut dater de la saisie d'une autre personne. C'est pourquoi corriger une case d'un tableau de travail (`enregistrerValeur`, module 08) lit encore toute la table des valeurs.

### Ce qui change, module par module

| Module | Ajouts | Proposition |
|---|---|---|
| 02 | `rechercheVive(sel, fixer, rendre, delai, surPlace)` : option « sur place » pour un champ que l'affichage ne refait pas ; `ordreLectures()` : numéro d'ordre des lectures d'une table (`depart`, `arrivee`), pour poser chaque lecture en une fois et écarter une lecture dépassée ; `arreterSansLecture(table, quoi)` : pas d'écriture après une lecture restée sans réponse. | P76, P86 |
| 04 | `surveillerVue`, `_surveillanceVue` : une seule surveillance de `#vue`, qui ne traite que ce qui a changé et observe aussi l'attribut `disabled` ; `appliquerProfil` pose le fil d'Ariane et vide la liste d'attente de la surveillance. | P94 |
| 05 | `versionDonnees`, `suivreDonnees`, `donneesChangees` ; `TUILES` hors de `vueMenu`, `CHIFFRES_GARDES`, `chiffresGardes`, `garder`, `chiffreTuile`, `oublierChiffres` ; `santesInscrits` ; `vueMenu` appelle `dessinerMenu` ; recherche de l'aide par `rechercheVive`. | P76, P83, P87 |
| 06 | `surlignerSelection` (annuaire : la liste n'est plus refaite au choix d'un élève) ; recherche de l'annuaire « sur place » ; mémoire d'`effectifAu` (`_effectifs`, `oublierEffectifs`). | P76, P88 |
| 07 | `dessinerListe` (bloc `#stat-liste` seul) ; adresse analysée une fois par élève ; clé de tri des mois calculée avant le tri ; l'onglet d'octobre n'écrit plus `effectifs_historiques`. | P81, P91 |
| 08 | `dessinerTableaux`, `redessinerTableaux` (recherche, tri, dossier : aucune lecture) ; `tousDossiers` une fois par affichage ; filtre des lignes « sur place ». | P76, P80 |
| 09 | `rapprocherEtComparer`, mémoire de `calculerAnomalies`, `oublierAnomalies` ; `chargerSuivi({ touchees })` (le journal seul peut être épargné), `tablesSuiviDe`, `colonnesDecrites` ; `integrerEleve` relit le suivi avant de numéroter ; `importerFregata` transmet l'ancien import déjà lu (`opts.avant`). | P77, P82, P89 |
| 10 | `majSelection` (cocher une ligne ne redessine plus) ; recherche par `rechercheVive`. | P76 |
| 12 | `indexCorrections` (pour `correctionDe`) ; table de `fige` ; `clePension`, `vuePension(reprise)` et `filtrer` ; `statsPension` calcule une fois le lot de chaque élève par trimestre ; recherche par `rechercheVive`. | P85, P88 |
| 15 | `dansPublic`, `nuitsAnneeWE`, `bilanNuits` (remplace `nuitsAVenir`) ; `majVieScolaire` et `majWeekend` mettent à jour la copie en mémoire (`w.fusion` : relecture) ; `chargerVieScolaire` et `chargerWeekends` rendent la table lue et posent leur copie en une fois (`_ordreVsco`, `_ordreWe`) ; pas d'écriture après une lecture restée sans réponse (`arreterSansLecture`, module 02). | P83, P86, P89 |
| 17 | `lireTablesRegles`, `etatRegles(lu)` ; `vueAdmin` ne lit les règles que pour Installation et Règles Grist ; `vueAcces` lit ses tables en même temps ; `paramEcrire` transmet la table lue. | P79, P89 |
| 18 | `tailleQuiTient`, `documentEssai` ; une case d'un membre du conseil met à jour `S.disc.membres` sans relire trois tables. | P86, P93 |
| 19 | `chargerCandidaturesSeules`, `chargerInfirmerie` ; `carnetParDossier` ; fiche santé calculée une fois par élève dans `vueInfirmerie` ; `relireSante` rend la table lue ; `avecProfil` n'applique plus le profil derrière `rendre()` (enveloppes de `rendre` et `appliquerProfil`, `_vueDeRendre`, `_profilsAppliques`) ; `vueTableaux` enveloppée une seule fois. | P78, P83, P89, P94 |
| 20 | `PAGE_CHARGE` allégée, `LECTURES_COMPOSEES` ; `executerSuivi` : lecture seulement si l'état d'avant sert, `opts.avant` (`tableLue`), index par table ; `CHARGEUR_TABLE` et `rechargerTables` : seules les tables touchées ; `calculerTiers`, mémoire d'`indexTiers`, `oublierTiers` ; `lireRegles(lu)`, `verifierRegles(lu)` ; `calculerPurges` et `apercuRestauration` lisent en même temps ; `journalConsultHTML` (le filtre ne refait que le tableau du journal) ; `verrouillerBouton`, `verrouillerChamp`, `verrouillerCommande`, `verrouillerElement`, `preparerTris(v, seulement)` ; mémoire de `motifColonne`. | P76, P78, P79, P82, P89, P92, P94 |
| 23 | `avecIndexTenu` ; `mailsPrepares`, `majLiensLots` ; `pageCourrier(doc, c, dst, t, M, V)`, valeurs calculées une fois par destinataire. | P84, P93 |
| 24 | `ecrireDsc`, `apresEcritureDsc`, `majLocaleDsc`, `lireAvantDsc`, `majLocalePossibleDsc`, `FRAICHEUR_DSC`, `S.dscDoublons`, `S.dscLuLe` ; `etatDe` dans `vueDossier`, `bilanEleve(e, pieces, etatDe)` ; `apresAnnexe(msg, aJour)` ; `chargerDossierScolaire` rend la table lue et pose sa copie en une fois (`copieDsc`, `refDossierDe`, `_ordreDsc`, `_dscDouteuse`) ; `lireDscPourEcrire`. | P86, P89, P90 |
| 25 | `majDonneesExamen` et `enregistrerDateLimite` passent par `ecrireDsc` (la date limite lit la table avant d'écrire, `lireAvantDsc`) ; `transfererAmenagementsSante` ne relit que l'infirmerie. | P78, P86, P89 |
| 28 | `calculerCorrespondance` (enveloppée par `resoudreFormulaire`), `formulaireCorpsHTML` (enveloppée par `formulaireHTML`), `_resolusAffichage`. | P92 |
| 30 | `oublierMemoires`, `chargerProfilControle` ; plus d'observateur dans ce module. | P76 à P94 |
| `banc/` | `t33` à `t36`. | toutes |

**Points à connaître avant de modifier ce code :**

- **Garder un résultat en mémoire.** Lui donner une clé qui contient `versionDonnees()` et la référence de chaque liste de `S` qu'il lit, ou l'attacher à sa liste par une `WeakMap` ; l'ajouter à `oublierMemoires` (module 30) et à la fonction `__ecarts` de `banc/t36_rapidite_fin.js`, qui compare chaque mémoire à un calcul direct après chaque sorte de changement. Dans le doute, recalculer.
- **Modifier une liste de `S` sur place** (sans la remplacer, sans lecture ni écriture dans Grist) ne fait oublier que les mémoires attachées à sa longueur. Après une telle modification, appeler `donneesChangees()` ou remplacer la liste.
- **Redessin partiel.** Une vue enveloppée par `avecProfil` (module 29 bis) reçoit `appliquerProfil` après chaque affichage complet. Un redessin partiel écrit à la main (`dessinerListe`, `redessinerTableaux`, `majSelection`…) doit appeler `appliquerProfil()` lui-même, sinon la consultation seule, les tris et la proposition de visite guidée ne sont pas reposés. Il doit aussi refaire la page entière quand les listes dont elle est tirée ont été remplacées depuis l'affichage (dossiers reçus de Grist pendant qu'un champ a le curseur : la page n'est alors pas redessinée).
- **Mise à jour d'une copie sans relecture (P86).** Cinq conditions, vérifiées par `banc/t36_rapidite_fin.js` avec des réponses de Grist retardées, des lectures perdues et deux sessions sur le même document : ne l'appliquer que si aucune lecture de la table n'a commencé ni fini pendant l'écriture (compteurs `_vscoLectures`, `_weLectures`, `_dscLectures`) ; reprendre la ligne dans la copie au retour de l'écriture, jamais dans une variable prise avant ; lire la table avant d'écrire dès qu'il faut choisir entre créer et modifier une ligne, et ne rien écrire si cette lecture est restée sans réponse alors que la table existe (`arreterSansLecture`) ; ne jamais remplir la copie commune pendant une lecture : la construire à part et la poser en une fois, avec `ordreLectures` (module 02) pour écarter une lecture dépassée ; ne pas dater une copie vide venue d'une lecture échouée. Dans le doute, relire.
- **Tables de suivi (P89).** Avant d'épargner la relecture d'une table après un enregistrement, chercher tout ce qui choisit entre créer et modifier une ligne d'après sa copie en mémoire (`decider` pour les décisions, `actionsModif` pour les corrections, `prochainNumeroHors` pour les élèves hors démarche, les corrections et le journal). Seul le journal est épargné aujourd'hui, et `integrerEleve` le relit avant de numéroter.
- **État d'avant.** Ne jamais passer à `opts.avant` autre chose que le résultat d'un `fetchTable` fait pour cet enregistrement, sans attente entre la lecture et l'écriture.
- **Ajouter une lecture à une page.** `PAGE_CHARGE` ne charge plus la vie scolaire pour Autorisations et Options, ni l'infirmerie pour les maîtres au pair, ni les candidatures pour les élections : une fonction ajoutée à ces pages qui lirait `S.vsco`, `S.carnet`, `S.santeMaj` ou `S.cand` doit y remettre son chargeur.
- **Surveillance de la page.** `surveillerVue` passe dans la microtâche qui suit la modification, avant tout clic. Ne pas la reporter à l'image suivante (`requestAnimationFrame`) : des boutons d'écriture resteraient actifs un instant en consultation seule. Après toute retouche, repasser `t3_profils`, `t5_ecritures_profils` et `t35`.
- **Non réalisé, et pourquoi.** P82 : remplacer l'import FREGATA sans copie dans la corbeille rendrait l'import non annulable (décision du propriétaire ; il suffirait de passer `{ sansCorbeille: true, sansAnnulation: true }` dans `importerFregata`). Décidé le 8 décembre 2026 et fait ainsi en alpha 0.73.13 (voir « Décisions du 8 décembre 2026 » plus bas). P89 : prendre l'état d'avant dans la mémoire du widget, ou ne lire que quelques lignes (l'API du widget ne lit que des tables entières). P92 : un indicateur « modifié » resterait vrai après une modification défaite à la main ; la comparaison exacte est gardée. P94 : pas de regroupement par image affichée (voir ci-dessus).

## Propositions P95 à P119 : ce qui a changé dans le code

Cette section résume la réorganisation du code faite en réalisant les propositions P95 à P119 de `docs/PROPOSITIONS.md` (« réorganisation du code », préparée pour la publication alpha 0.73.10 ; l'état de chaque proposition, ce qui n'est pas fait et les décisions restées ouvertes sont notés dans ce fichier ; la note pour l'administrateur est dans `docs/NOTE_VERSION_0.73.md`). Principe : **aucun changement de comportement**. Mêmes écrans à la lettre, mêmes textes, mêmes écritures Grist dans le même ordre, mêmes noms et contenus de fichiers exportés (CSV, PDF, Excel), mêmes droits, même nombre de lectures. Le code a seulement été déplacé, regroupé, renommé, et le code mort retiré. Quand une proposition demandait un changement de comportement, le comportement actuel est gardé et la décision est laissée au propriétaire.

Contrôle : la photographie complète du comportement (`banc/instantanes.js`, voir « Construire, vérifier et tester ») prise sur l'alpha 0.73.9 publiée et sur l'état final donne « aucun écart », sur une couverture identique ; `banc/t37_reorganisation.js` (105 vérifications) compare chaque outil réuni à l'ancienne copie et vérifie la structure.

**Nouveaux fichiers et noms de fichiers.** `src/js` passe de 31 à 40 fichiers : 31 modules numérotés de 00 à 30, plus neuf modules « bis » ou « ter » (02 bis graphiques, 03 bis logos, 05 bis aide, 05 ter corrections et suivi, 13 bis lettres, 14 bis moteur de documents, 17 bis réglages de l'administration, 19 bis infirmerie, 29 bis application du profil). Les fichiers 11 à 30 sont renommés pour que le numéro de section égale le rang (P96 : `11_section_12_…` devient `11_section_11_…`, et ainsi de suite ; `30_section_11_connexion_a_grist.js` devient `30_section_30_connexion_a_grist.js`), et le module 13 porte son vrai titre (P107 : `13_section_13_donnees_d_intendance_par.js`). Chaque nom suit le motif `^\d{2}_.*\.js$` et se trie à sa place : `construire.js` n'a pas eu à changer d'ordre ; il a seulement reçu le contrôle du numéro de version (P95). `decouper.js` reconnaît les sections « bis » et « ter ».

| Proposition | Où regarder |
|---|---|
| P95 numéro de version | `VERSION_WIDGET` (module 01), seule source ; marque `{VERSION_WIDGET}` dans `00_en_tete.js` et `src/widget.html` ; contrôles de `construire.js` (voir « Procédure de changement de version ») |
| P96 module 01, noms de fichiers | commentaires orphelins de `REGIMES_CONNUS` retirés, rôle de secours dit en commentaire ; fichiers 11 à 30 renommés, sous-sections du module 20 renumérotées 20.x ; renvois « module N » des commentaires alignés sur le rang |
| P97 code mort | retirés : `S.identifieSansEcriture`, `ANCIENNES_CLES_PARAM` (et le titre de section faux de `paramLire`), `S.etapesDemarrage`, `S.plansAvant`, le filtre toujours vrai de `normaliserPlan`, les paramètres inutilisés de `nomInvite` et de `brancherReperes`, l'entrée `courrier` de `iconeDoc` ; ligne du README sur `demarrerNotes` corrigée. Gardés (décisions) : voir `docs/PROPOSITIONS.md` |
| P98 CSV | `telechargerCSV` appuyée sur `telechargerTexte` (module 02) ; `nomDeFichier` pour tous les noms de fichiers sauf le CSV des tableaux de travail (aligné en alpha 0.73.13) |
| P99 PDF des statistiques | `_graphesNotes`, `collecterGraphes` (module 02 bis) |
| P100 effectif de fin de mois | `effectifsDesMois` (module 06), `aujourdhuiUTC(a)` |
| P101 année des titres | `anneeDebutTarifs`, `anneeTarifs` (module 11) ; `anneeScolaire` (module 01) pour les titres fondés sur la date de rentrée (depuis l'alpha 0.73.13 : tous les titres ; `anneeTarifs` retirée) |
| P102 `P` et `col` | `colSaisie` (module 05 ter) ; `corresp` dans le module 28 |
| P103 logos | module 03 bis |
| P104 lettres d'une page | `logoEnteteLettre`, `piedLettre`, `lettreAjustee` (module 14 bis) |
| P105 tables suivies | `creerTableSuivie`, `DECL_MODIFIE`, `DECL_CREE_LE_AUTEUR` (module 13), quinze créations |
| P106 lots | `libelleLot(c, sinon)`, `rangLot`, `comparerLots` (module 12) ; `tarifsDefaut`, `libLotAvoir`, `libLot`, `libLotP` retirés ; `totalFige` |
| P107 module 13 | nom du fichier ; bloc de migration « Unifier les données » regroupé et fermé |
| P108 état `S` | 360 informations déclarées au module 04, en 23 chapitres |
| P109 aide | module 05 bis |
| P110 petites copies | `sansAccents`, `pl`, `estDicoJSON`, `texteRelu`, `textesRelus`, `textesDeListe`, `rgbDe`, `pasAxe`, `echelleAxe`, `vide()`, `classesPresentes`, `regimesPresents`, `eleveParId`, `PALETTE_ANNEES`, `ADRESSE_UTILISATEUR` dans le module 29 |
| P111 journal | `ligneJournal`, `ligneJournalEleve` (module 10), `nomPrenomEleve` (module 02) |
| P112 outils communs | module 02 (tableau « Outils communs »), 02 bis, 13 bis ; `cle` renommée `cleValeurTableau` |
| P113 registre des tables | `TABLES_DU_WIDGET` (module 20, 20.7 bis) |
| P114 moteur des corrections | module 05 ter ; formulaire « Modifier les données » au module 06 |
| P115 module 19 | infirmerie au module 19 bis ; `avecProfil` au module 29 bis ; `incoherences`, `confirmerAuto` au module 17 |
| P116 module 22 | moteur de documents au module 14 bis |
| P117 fin du module 28 | compléments rangés dans les modules 06, 07, 08, 13, 19 bis et 23 ; `PANNEAUX` n'est plus remplacé au chargement ; `S.alias` retiré |
| P118 module 20 | onglets de réglage au module 17 bis ; recherche de l'accueil au module 05 ; PDF de la fiche au module 06 |
| P119 registre des pages | `PAGES_DU_WIDGET` (module 04) |

**Pièges de cet assemblage à portée unique, vérifiés à chaque déplacement.** Un `const` ou un `let` de premier niveau lu au chargement avant sa déclaration lève une erreur (zone morte) : chaque outil n'a été déplacé que vers un module plus tôt dans l'assemblage (par exemple `MOIS_SCOLAIRES`, lu au chargement par les modules 07 et 22, est déclaré au module 02), ou vers un module dont il n'est lu qu'à l'exécution. Un nom déclaré deux fois casse tout le widget : `construire.js` s'arrête sur un `const` ou un `let` en double, et `t37` cherche aussi les fonctions déclarées deux fois. Deux copies « presque identiques » ne l'étaient souvent pas : chacune a été comparée sur des cas réels avant d'être réunie, et celles qui différaient sont restées à part. Les noms appelés depuis une chaîne (`evalInterne` du banc) ont été cherchés dans tout le dépôt avant d'être renommés : seuls `t24` (`cle` devenue `cleValeurTableau`), `t29` et `t35` (`col` devenue `colSaisie`) ont été adaptés, en changeant le nom seulement ; `t31` et `t32` ont vu leurs listes de modules élargies aux modules qui ont reçu du code, sans retirer de vérification.

## Propositions P120 à P129 : ce qui a changé dans le code

Cette section résume les changements faits en réalisant les propositions P120 à P129 de `docs/PROPOSITIONS.md` (« suites du lot 5 », préparées pour la publication alpha 0.73.11 ; l'état de chaque proposition, ce qui n'est pas fait et les décisions restées ouvertes sont notés dans ce fichier et dans `docs/NOTE_VERSION_0.73.md`). Le comportement ne change qu'aux endroits voulus par ces propositions. Aucune table, aucune colonne ni aucune règle d'accès Grist n'est ajoutée (une clé de plus, `webmail_hotes`, dans la table existante `Parametres_generaux`, et un champ `lien` dans la clé `messagerie`), et le widget ne contacte aucun site nouveau.

Contrôle : la photographie complète du comportement (`banc/instantanes.js`) prise sur l'alpha 0.73.10 publiée et sur l'état final donne 30 écarts, tous sur la page Modifications (champs de P126 et P127), sur une couverture identique ; `banc/t38_suites_lot5.js` (118 vérifications) vérifie chaque changement voulu, et `banc/navigateur_csp.js` (41 vérifications) la politique et la police complète dans Chromium. P121 n'est pas faite (`cdn.sheetjs.com` injoignable) ; P122 était déjà décidée (Marianne gardée) ; P124 et P128 sont seulement documentées.

| Proposition | Où regarder |
|---|---|
| P120 police complète des PDF | `lib/polices/noto-sans/2.015/` (quatre `.ttf`, `LICENCE-OFL.txt`, provenance et commande dans `lib/LISEZ-MOI.txt`) ; module 14 : `POLICE_COMPLETE`, `FICHIERS_POLICE_COMPLETE`, `_policePDF`, `_pdfBesoinPolice`, `BESOIN_POLICE_COMPLETE`, `policeCompleteCouvre`, `chargerPolicePDF`, `brancherPoliceComplete` (branchée par `chargerJsPDF`), `pdfAvecPolice`, `adapterLettresPDF` et `pdfTexte` ; module 13 bis : `texteRiche` ; neuf appels de `pdfAvecPolice` : `exporterPDF` (14), `pdfListeGenerale` (06), `pdfPlan` (15), `pdfConvocations` et `pdfNotifications` (18), `pdfAvoirs` (21), `rendreApercuPP` et `pdfPublipostage` (23), `lettreExemple` (14 bis) ; `construire.js` (`EMPREINTES_LIB` : 9 fichiers) ; `.gitattributes` (`*.ttf binary`) ; `banc/verifier_lib.js`, `banc/banc.js` (`fetch` simulé des fichiers de `lib/`) |
| P121 SheetJS 0.20.3 | non fait ; procédure dans `lib/LISEZ-MOI.txt` |
| P123 bibliothèque de Grist | `banc/veille_grist.js`, `banc/veille_grist.json` (registre vide) ; procédure dans « Bibliothèque de Grist : veille et contrôle » (modèle de sécurité) |
| P124 hébergement hors de GitHub Pages | documenté seulement (modèle de sécurité) |
| P125 Content-Security-Policy | `construire.js` : `politique`, `CSP`, `CSP_LOCALE`, adresses complètes du script et des polices de `index.html` ; `ADRESSE_PUBLIQUE_LIB` (module 14), seule source ; `banc/verifier_lib.js`, `banc/navigateur_csp.js` |
| P126 webmails autorisés | module 10 : `hoteWebmailNormal`, `listeHotesWebmail`, `hoteWebmailDe`, `webmailAutorise`, `refusWebmail`, `poserLienWebmail`, `hoteBnum`, `chargerMessagerie`, bloc « Réglages de la messagerie » de `vueModifs` ; module 04 : `S.webmailHotes` ; module 17 : `TABLE_PARAM.webmail_hotes`, champ `echec` de `paramLire` ; module 23 : `brancherMailsPubli` ; `src/widget.html` : `a.bouton[aria-disabled="true"]` |
| P127 lien court des signalements | module 10 : `lienSignalementComplet`, `redigerMailCourt`, réglage `#mail-lien`, zone `#mail-court` de la fenêtre « Signaler » |
| P128 ménage de `lib/` | documenté seulement (`lib/LISEZ-MOI.txt`) |
| P129 téléphones dans les CSV | module 02 : `TEL_FR_CSV`, `telNationalCSV`, `texteCSV` (`celluleCSV` inchangée) ; `banc/t24_alpha073.js` adapté |

## Propositions P130 à P141 : ce qui a changé dans le code

Cette section résume les changements faits en réalisant les remarques du propriétaire (P130, P132, P133, P134, P137) et en corrigeant les défauts P138 à P141 de `docs/PROPOSITIONS.md`, pour la publication alpha 0.73.12 (l'état de chaque proposition, ce qui n'est pas fait et les décisions restées ouvertes sont notés dans ce fichier et dans `docs/NOTE_VERSION_0.73.md`). P131, P135 et P136 sont reportées. Le comportement ne change qu'aux endroits voulus par ces propositions. **Aucune table, colonne ni règle d'accès Grist n'est ajoutée** : les deux nouveaux réglages sont des clés de `Parametres_generaux` (`accueil_profils`, `aide_questions`), que la règle existante de cette table réserve à l'administration (toute clé autre que `messagerie` et les effectifs) ; le navigateur garde en plus `accueilPerso` avec les filtres. Aucun site nouveau n'est contacté (l'adresse d'OTP est un texte).

Contrôle : la photographie complète du comportement (`banc/instantanes.js`) prise sur l'alpha 0.73.11 publiée et sur l'état final donne 344 écarts, tous voulus (voir « Construire, vérifier et tester »), aucun dans les exports ni les écritures ; `banc/t39_remarques.js` (194 vérifications) vérifie chaque changement ; le relevé complet compte 2 229 vérifications, sans échec.

| Proposition | Où regarder |
|---|---|
| P130 bas de l'accueil | module 05 : `cartesOutils`, pied de `dessinerMenu` (`.annuler-pied`), carte `#lien-aide` ; module 27 : `lienVisite` retirée ; `src/widget.html` : `.outils-accueil`, `.cartes-outils`, `.carte-outil`, `.annuler-pied`, règle `@media (max-width: 560px)` |
| P132 aide réglable | module 05 bis : identifiants de `FAQ`, `empreinteTexte`, `questionFournie`, `empreinteQuestion`, `nettoyerAideQuestions`, `lireAideQuestions`, `origineChangee`, `faqEtablissement`, `etatAideChapitre`, `brouillonAideChapitre`, `editionAideChapitreHTML`, `brancherEditionAideChapitre`, `enregistrerAideChapitre`, `AIDE_REGLAGE_MAX` ; module 04 : `S.aideQuestions`, `S.aideQuestionsLigne`, `S.aideQBrouillon` ; module 17 : `TABLE_PARAM.aide_questions` ; modules 07 et 20 : `chargerHistorique`, `chargerAnnee` |
| P133 étape « Installer OTP » | module 05 bis : `OTP_ADRESSE`, `OTP_RESEAUX`, `OTP_PROCEDURE`, `OTP_CLES`, `etapesOTP`, questions `mep09` à `mep13`, `mep01`, `adm01`, `adm12` ; module 29 : étape `otp`, `etatOTP`, `numeroEtapePP`, `#pp-otp-verifier` ; `src/widget.html` : `.pp-otp`, règle `@media (max-width: 860px)` des premiers pas (`minmax(0, 1fr)`, `.pp-etapes` en `position: relative`) |
| P134 organiser l'accueil | module 05 : rubrique « Organiser l'accueil », `tuilesMasqueesTrouvees`, `ouvrirTuile`, `rechercheAccueil`, `vueMenu` ; module 04 : `S.accueilProfils`, `S.accueilProfilsLigne`, `S.accueilPerso`, `S.accOrganiser`, `aller`, `ouvrir` ; module 17 : `TABLE_PARAM.accueil_profils` ; module 20 : `FILTRES_MEMO` (`accueilPerso`), `chargerAnnee` ; module 07 : `chargerHistorique` ; module 27 : `proposerVisite` ; question `gen12` ; `src/widget.html` : `.organiser-accueil`, `.org-…`, `.tuiles-masquees`, `.tuiles-trouvees` |
| P137 totaux des tableaux | module 08 : rubrique « Totaux et colonnes calculées », `normaliserTotauxTableau`, `configTableau`, `preparerExportTableau` (`corps`), `excelTableau`, `pdfTableau`, `exporterCSV`, `remplirCorps`, « Dupliquer » (`#tab-dupliquer`) ; module 14 bis : `sectionsTravail(…, totaux)` ; module 14 : `gras` et `piedFinal` (`decouperParGroupe`, `didParseCell`) ; module 04 : `S.tabAffiches` ; question `elv13` ; `src/widget.html` : `tr.ligne-total`, `td.calc`, `.totaux-liste`, `.col-calcul` |
| P138 recherches | module 02 : `rechercheVive` |
| P139 dossier scolaire lu avant d'écrire | module 24 : `lireAvantDsc`, `enregistrerPieceSeule` (état d'avant transmis aussi pour une création) ; module 25 : `enregistrerDateLimiteSeule` ; `banc/t34_rapidite_b.js` adapté |
| P140 annuler une création | module 20 : `MSG_LIGNE_COMPLETEE`, `lignesCreees`, `ligneChangee`, `colonnesFormules`, `noterSurCreations`, `actionsAnnulation`, `annulerDerniere`, `executerSuivi` ; module 25 : `retirerDatePosee` ; module 02 : option `siLigneChangee` ; `banc/t35_rapidite_c.js` adapté |
| P141 enregistrements en file | module 02 : `enFile`, `delaiFile`, `MSG_FILE_BLOQUEE`, `vueNotee` ; module 15 : `majVieScolaire` / `majVieScolaireSeule`, `majWeekend` / `majWeekendSeule` ; module 24 : `enregistrerPiece` ; module 25 : `majDonneesExamen`, `enregistrerDateLimite` |

## Décisions du 8 décembre 2026 : ce qui a changé dans le code

Cette section résume les changements faits en appliquant les décisions du propriétaire du 8 décembre 2026 (`docs/DECISIONS.md`), pour la publication alpha 0.73.13 (l'état de chaque proposition est noté dans `docs/PROPOSITIONS.md` ; ce qu'il faut régler et contrôler dans `docs/NOTE_VERSION_0.73.md`). Le comportement ne change qu'aux endroits voulus par une décision. **Aucune table ni colonne n'est ajoutée** (deux colonnes de `Candidatures` ne sont plus créées dans un document neuf) ; **une ligne de règle d'accès est ajoutée** à `REGLES` (P126), à poser à la main par le propriétaire, car le widget ne pose pas ses règles ; aucun site nouveau n'est contacté. Les décisions qui ne changent rien au code (P1, P3, P40, P63, P64, P117, P127, P135, P136, délégués cochés d'office, données médicales de l'Administrateur, bourses visibles par l'Enseignant, texte des options de P66) ne sont pas reprises ici.

Contrôle : la photographie complète du comportement prise sur l'alpha 0.73.12 publiée et sur l'état final donne 2 316 écarts, tous voulus (voir « Construire, vérifier et tester ») ; `banc/t40_decisions.js` (84 vérifications) joue chaque décision avant et après ; le relevé complet compte 2 316 vérifications sur 39 tests (`t1` à `t40`) et l'essai dans Chromium, sans échec.

| Décision | Où regarder |
|---|---|
| P133 étape OTP et rappel dans Synchronisation | module 17 bis : étape `otp` de `etapesDemarrage` (champ `bouton`), `ongletDemarrage`, `brancherDemarrage`, `ouvrirAideChapitre`, `ongletSynchro` (`#synchro-otp`), `brancherSynchro` ; module 17 : `vueAdmin` appelle `brancherSynchro` ; module 29 : `etatOTP` (réutilisé) ; module 05 : rappel « Mise en place » ; module 05 bis : adm01 ; module 27 : visite de l'administration |
| P134 effacer les filtres | module 20 : `filtresEnJSON`, `copieFiltre`, `FILTRES_DEPART`, `oublierFiltres` (rend `true` si l'accueil organisé est gardé), `memoriserFiltres` ; module 05 : clic `#lien-filtres` (`rendre()`, message) ; module 05 bis : gen05 |
| P126 liste des webmails au propriétaire | module 17 : ligne `rec.Cle == "webmail_hotes" and user.Access != OWNER` (C U D) en dernier dans le bloc `Parametres_generaux` de `REGLES`, et sa note ; `S.proprioDocument` remis à `null` après l'installation (modules 17 et 29) ; module 10 : `lireProprioDocument`, `_proprioDocLu`, `blocWebmailsHTML`, `brancherWebmails`, `refusWebmail`, conseil `#mail-hotes-conseil` ; module 04 : `S.proprioDocument` ; module 20 : `apercuRestauration` (lignes `webmail_hotes` gardées pour un non-propriétaire) |
| P66 options sans limite au départ | module 06 : `OPTIONS_MAX_DEFAUT` = 0 |
| P82 import FREGATA | module 09 : `importerFregata` (`sansCorbeille`, `sansAnnulation` ; variable `lue` retirée), `MSG_IMPORT_DEFINITIF`, `MSG_PREMIER_IMPORT_DEFINITIF`, `#f-definitif` et cadre de `S.fregAttente` dans `vueFregata`, message de fin ; module 05 bis : sec01 |
| P110 ligne de la personne connectée | module 17 : `adresseComparable`, `maLigneUtilisateur`, utilisés par `chargerProfil`, `vueAdmin` (trois endroits), `vueAcces` ; module 14 bis : `varsModele` ; module 30 : `chargerProfilControle` inchangé |
| P101 année des titres | module 01 : `anneeRentree`, `anneeScolaire` ; module 11 : `anneeTarifs` retirée, en-tête du tableau de `vueTarifs` ; module 12 : titres de `vuePension`, `statsPension` (PDF du bilan), PDF des lots ; module 21 : titre de `vueAvoirs`, noms et titre de la liste (CSV et PDF) ; numérotation inchangée (`anneeDebutTarifs`, `prochainNumeroAvoir`) |
| P100 « aujourd'hui » de l'effectif pluriannuel | module 06 : `effectifsDesMois(auj)` (paramètre `repere` retiré) ; module 07 : `effectifsMensuelsEnCours` |
| P98 nom du CSV des tableaux | module 08 : `exporterCSV` (`nomDeFichier`) ; module 02 : commentaire de `nomDeFichier` |
| P97 quatre restes | module 20 : `ANNEE` sans `colonnes`, `anneeSure` ; module 28 : commentaire de `calculerCorrespondance` (lecture de secours gardée) ; module 19 : `assurerTablesCandInf`, `majCandidature` ; module 15 : `vuePlanTemp`, `trimestresWE`, `enTrimestre`, `trimestreDe`, `nuitsAnneeWE`, `vueWeekends` ; module 18 : `destinataires` (condition morte retirée, même résultat) |
| P103 un seul tracé de « interface » | module 03 bis : `TRACE_BEAU_REGARD_LIGNE`, `TRACES_ESPACE.interfaceBR` |
| Banc | `banc/t40_decisions.js` (nouveau, dans `npm test` et `banc/releve_tests.js`) ; `t12`, `t24`, `t26`, `t28`, `t29`, `t33`, `t35`, `t36`, `t37`, `t38` adaptés (voir « Construire, vérifier et tester ») |

**Choix faits pendant la réalisation** (notés aussi dans `docs/DECISIONS.md`) : la ligne de règle de P126 est placée en dernier dans son bloc ; le propriétaire est reconnu comme au module 30, par la lecture des règles ; une restauration par un autre compte garde la liste des webmails ; les numéros d'avoir gardent l'année du calendrier des tarifs (P101) ; l'ancien réglage `colonnes` reste lu en secours (P97) ; la page des week-ends prend les trimestres de départ de `tarifsNeutres` en secours (P97) ; l'import FREGATA n'a pas de confirmation par clic de plus, l'avertissement est affiché avant chaque import (P82) ; une adresse connue ne prend jamais la seule ligne visible d'une autre adresse (P110).

# Annexes

## Rappels des lecteurs, par groupe de modules

Chaque groupe de modules a été lu et documenté séparément ; chaque lecteur a écrit en tête de sa partie les rappels ci-dessous. « Ci-dessous » y désigne les modules du groupe, rangés plus haut dans le chapitre « Les modules ». Ces rappels se recoupent en partie avec l’introduction ; ils sont gardés pour les listes de variables partagées et de droits propres à chaque groupe. Les groupes datent d’avant la réorganisation de l’alpha 0.73.10 (P95 à P119) : les numéros de modules cités ont été mis à jour, et chaque groupe compte désormais aussi les modules « bis » et « ter » sortis de ses modules (02 bis, 03 bis, 05 bis, 05 ter, 13 bis, 14 bis, 17 bis, 19 bis, 29 bis : voir la table des matières des modules).

### Le socle (modules 00 à 05, 27, 29, 30)

Cette partie décrit les modules qui forment le socle du widget : l'en-tête, la correspondance avec les colonnes de la démarche, les utilitaires (et les graphiques communs, 02 bis), les champs des tableaux de travail, les logos (03 bis), l'état et la navigation, l'accueil, l'aide (05 bis), le moteur des corrections (05 ter), la visite guidée, les premiers pas guidés, l'application du profil (29 bis) et le démarrage.

Rappel de fonctionnement : `construire.js` met les fichiers de `src/js/` bout à bout, dans l'ordre de leur numéro, en un seul fichier. Il n'y a ni `import` ni `export` : toutes les constantes et fonctions sont globales et partagées. Une constante évaluée au chargement doit donc être définie dans un module de numéro inférieur ; une fonction appelée plus tard (au clic, à l'affichage) peut être définie dans n'importe quel module.

Vocabulaire utilisé ci-dessous :

- « page » : une valeur de `S.page` (`menu`, `eleves`, `pension`, `admin`…), dessinée par une fonction `vueXxx` ;
- « espace » : un regroupement de pages affiché dans la barre et sur l'accueil (Élèves, Statistiques, Tableaux de travail, Intendance, Vie scolaire, Secrétariat, Infirmerie, Administration) ;
- « domaine » : une colonne de droits (`Eleves`, `Intendance`, `Administration`…) dont le niveau vaut `Aucun`, `Lecture` ou `Modification` (définis au module 17).

### Modules 06, 07 et 08 (Élèves, Statistiques, Tableaux de travail)

État décrit : sources lues le 2 décembre 2026 (alpha 0.72 et lot 1 de l'alpha 0.73 : validation de ce qui est relu depuis Grist), complétées des changements des lots 3 et 4 (alpha 0.73.2 et 0.73.3). Les fonctions sont nommées, jamais les numéros de ligne.

Rappel commun aux trois modules : tous les modules sont mis bout à bout par `construire.js` et partagent les mêmes variables globales. Une fonction déclarée par `function` peut être appelée avant le module qui la contient ; une constante (`const`) ne peut être lue qu'après le chargement de son module. Les trois modules ci-dessous lisent des constantes définies plus loin (modules 07, 09, 11, 12, 15…) : cela fonctionne parce que ces lectures ont lieu dans des fonctions appelées après le chargement complet, jamais au chargement.

Chaque page est dessinée par une fonction `vue…` appelée par `rendre()` (module 04), qui appelle ensuite `appliquerProfil()` (module 04) : bandeau « Consultation seule », verrouillage des commandes d'écriture (`verrouillerLecture`, module 20), fil de l'espace, proposition de visite guidée. Avant le premier affichage d'une page, `aller()` (module 04) fait lire les tables du chapitre (`PAGE_CHARGE`, module 20).

### Modules 09, 10 et 28

Lecture faite sur l’alpha 0.72 en cours de correction (branche de travail, modules lus en entier). Les trois modules partagent les variables globales des autres modules : `S` (état, module 04), `COL`, `RESP(n)`, `P`, `AUTORISATIONS`, `BOOL_COLS` (module 01), `ADRESSE_COLS`, `listerTables`, `appliquerActions`, `enLignes` (module 02), `paramLire`, `paramEcrire`, `REGLES`, `niveau`, `COLS_MEDICALES`, `COLS_BANCAIRES` (module 17), `COL_SANTE` (module 19 bis), `COL_MAP`, `COL_INSTANCES` (module 19), `ANNEE`, `COL_DEFAUT`, `motifColonne`, `aliaser`, `tableDS`, `appliquerAnnee` (module 20), `telechargerTexte` (module 02).

Vocabulaire du code : « DS » et « Démarches Simplifiées » désignent, dans les commentaires anciens et les noms internes, les dossiers synchronisés (aujourd’hui Démarche Numérique) ; « DM » reste dans les noms (`Corrections_DM`, `colDM`, `Valeur_DM`) pour désigner la valeur du dossier telle que le widget l’affiche. À l'écran, seuls « Démarche Numérique » et « DN » apparaissent (`SERVICE_INSCRIPTION`, `SERVICE_COURT`). À compléter : l’origine exacte de l’abréviation « DM » n’est écrite nulle part dans le code.

### Profils, droits, administration et outils transverses (modules 17, 17 bis et 20)

Cette partie décrit le module 17 (profils, droits, installation, règles Grist attendues, pages « Administration » et « Mon accès »), le module 17 bis (onglets de réglage de l'administration, sortis du module 20 par P118) et le module 20 (outils utilisés par toutes les pages : chargement par chapitre, année scolaire, classes, régimes, état de la synchronisation, tri, registre des tables, annulation, corbeille, vérification des règles, journal des consultations, sauvegarde).

Rappels utiles pour ces deux modules :

- Les modules sont mis bout à bout dans l'ordre de leur numéro. Une constante évaluée au chargement ne peut citer que des constantes définies plus haut ; une fonction peut être appelée depuis n'importe quel module.
- Toute écriture dans Grist passe par `appliquerActions(actions, opts)` (module 02). Cette fonction envoie directement à Grist les actions de structure (`AddTable`, `RemoveTable`, `RenameTable`, toute action finissant par `Column`) et confie le reste à `executerSuivi` (module 20), qui gère l'annulation et la corbeille.
- `listerTables()` (module 02) garde la liste des tables dix secondes. Sous permissions avancées, Grist ne liste pas une table masquée au compte connecté : une table « absente » peut donc être une table cachée.
- « Domaine » : une colonne de droits, dont le niveau vaut `Aucun`, `Lecture` ou `Modification`.

À compléter : ce que font exactement Grist (colonnes calculées, formules de déclenchement, tables système des règles), l'outil de synchronisation OTP et Démarche Numérique. Le code ne permet de décrire que ce que le widget leur demande et ce qu'il y lit.

### Intendance : tarifs, pensions, données d'intendance, avoirs (modules 11, 12, 13, 21)

Ces quatre modules forment l'espace « Intendance » du widget (sous-espaces « Tarifs » et « Pensions »). Ils sont mis bout à bout avec les autres par `construire.js` et partagent leurs variables globales : l'ordre d'assemblage compte pour les constantes (`const`) lues au chargement, mais pas pour les fonctions appelées plus tard.

Rappels communs aux quatre modules :

- **Droits** : les pages `tarifs` et `pension` dépendent du domaine `Intendance` (`DOMAINE_PAGE`, module 17). En « Lecture », le module 04 (`appliquerProfil`) ajoute le bandeau « Consultation seule » et le module 20 (`verrouillerLecture`) désactive les champs de saisie et les boutons dont le texte commence par un verbe d'écriture (`BOUTON_ECRITURE` : Enregistrer, Ajouter, Supprimer, Verrouiller, Déverrouiller, Créer, Ignorer, En faire…) ou qui portent un attribut de `BOUTONS_ECRITURE`. « Revenir au calcul automatique », « Annuler l'intégration » et « Unifier les données » ne sont émis qu'avec `peutModifier('Intendance')`. Les filtres de la page Pensions et de l'explorateur restent actifs (`FILTRES_LECTURE`). La page Avoirs teste elle-même `peutModifier('Intendance')`.
- **Profils par défaut** (module 17, `PROFILS_DEFAUT`) : Intendance en Modification pour « Administrateur » et « Intendance », en Lecture pour « Direction », Aucun pour les autres. Les colonnes IBAN, BIC, Banque, Bureau, RIB, Lien_RIB, Mandat et Lien_mandat d'`Intendance_eleves` relèvent du domaine `Donnees_bancaires` (règle de colonnes, module 17).
- **Écritures** : toutes passent par `appliquerActions` (module 02). Les ajouts, modifications et suppressions de lignes passent par `executerSuivi` (module 20) : une suppression est copiée dans la table `Corbeille` (sauf `Corrections_DM` et `Journal_modifications`) et l'action peut être annulée par le bouton « ↶ Annuler » de la barre. Les créations de tables et de colonnes ne sont ni annulables ni mises en corbeille.
- **Création des tables** : chaque fonction `assurer…` ne crée rien si `structureModifiable()` (module 17) répond non, c'est-à-dire, une fois les profils actifs, pour tout compte qui n'est pas propriétaire du document. Une table « absente » de `listerTables()` peut en réalité être masquée par les règles d'accès.
- **Chargement** : le module 20 (`PAGE_CHARGE`) lit, avant d'afficher la page `tarifs`, `chargerPension` ; avant la page `pension` : `chargerPension`, `chargerIntendance`, `chargerVerrous`, `chargerWeekends`, `chargerFregata`, `chargerAvoirs`, `chargerDossierScolaire`. Après une annulation, `CHARGEUR_TABLE` (module 20) relance le bon chargeur selon la table touchée.

### Modules 15, 16, 19, 19 bis et 26

Lecture faite sur l’alpha 0.72 en cours de correction (préparation de l’alpha 0.73), modules lus en entier. Les quatre modules partagent les variables globales des autres modules, en particulier :

- `S` (état de l’application, valeurs initiales dans le module 04) ;
- `COL`, `RESP(n)`, `P`, `AUTORISATIONS`, `BOOL_COLS`, `OPTIONS`, `ORDRE_CLASSES`, `DATE_RENTREE`, `NON_VENU`, `estInscrit`, `sexe`, `estPostBac`, `estCategorie`, `regimeMAP`, `T_NOTES` (module 01) ;
- `listerTables`, `appliquerActions`, `enLignes` (module 02), `colSaisie` (module 05 ter ; s’appelait `col`), `executerSuivi` (module 20, moteur d’écriture) ;
- `paramLire`, `paramEcrire`, `structureModifiable`, `peutVoir`, `peutModifier`, `niveau`, `DOMAINES` (module 17) ;
- `colonneEleveCalculee` (module 13), `actionsModif`, `assurerTablesSuivi`, `chargerSuivi`, `FORMULE_AUTEUR` (module 05 ter) ;
- `exporterPDF`, `chargerJsPDF`, `pdfTexte`, `titreModele` (modules 14 et 14 bis), `telechargerCSV` (module 02).

Rappels utiles sur le moteur d’écriture (module 20, `executerSuivi`) : sauf option contraire, chaque écriture passée à `appliquerActions` s’ajoute à la pile du bouton « ↶ Annuler » (20 dernières actions, en mémoire, pour la session en cours) et toute suppression de ligne est recopiée dans la table `Corbeille`. Les options `sansAnnulation` et `sansCorbeille` coupent l’un ou l’autre.

Chaque page de ces modules est rattachée à un domaine de droits par `DOMAINE_PAGE` (module 17) : `autorisations`, `cahiers`, `plans`, `map`, `options` → `Vie_scolaire` ; `elections` → `Secretariat` ; `infirmerie` → `Infirmerie`. Les tables lues à l’ouverture de chaque page sont déclarées au registre des pages (module 04, champ `lit`, P119), d’où le module 20 tire `PAGE_CHARGE` (`cahiers: [chargerVieScolaire, chargerPlans, chargerWeekends, chargerPlansTemp, chargerPension]`, `plans: [chargerPlans, chargerVieScolaire, chargerPlansTemp]` ; depuis P78 : `autorisations: [chargerPlans]`, `options: []`, `map: [chargerCandidaturesSeules]`, `elections: [chargerModeles]`, et `infirmerie` cite `chargerCandidaturesSeules` et `chargerInfirmerie` à la place de `chargerCandidatures`).

### Modules 13 bis, 14, 14 bis, 18, 22, 23, 24 et 25

Lecture faite sur l’alpha 0.72 en cours de correction (préparation de l’alpha 0.73), modules lus en entier. Ces six modules forment la chaîne « documents » du widget (moteur PDF, modèles, courriers, conseil de discipline) et le « dossier scolaire » (pièces numérisées, examens). Ils partagent les variables globales des autres modules, en particulier :

- `S` (état de l’application, valeurs initiales dans le module 04) ;
- `COL`, `RESP(n)`, `P`, `AUTORISATIONS`, `OPTIONS`, `DATE_RENTREE`, `NON_VENU`, `DEMISSION`, `estInscrit`, `examenDeClasse`, `COULEURS_ESPACE`, `T_MOD` (`'Modeles_documents'`) et `T_DSC` (`'Dossier_scolaire'`) (module 01) ;
- `appliquerActions`, `rechercheVive`, `etat`, `erreur`, `couleurSure`, `idSur` (module 02) ; `listerTables`, `enLignes`, `esc`, `maj`, `norm`, `dmy`, `isoJ`, `date`, `dateHeure` (utilitaires, module 02), `colSaisie` (module 05 ter, anciennement `col`) ;
- `peutVoir`, `peutModifier`, `niveau`, `DOMAINES`, `DOMAINE_PAGE`, `paramLire`, `paramEcrire`, `assurerTableParam`, `structureModifiable` (module 17) ;
- `chargerUneFois`, `tracerConsultation`, `executerSuivi` (module 20), `colonneEleveCalculee` et `FORMULE_ELEVE` (module 13), `FORMULE_AUTEUR` (module 05 ter), `telechargerCSV` (module 02), `MESSAGERIE_DEFAUT`, `lienBnum`, `lienMailto`, `urlBnum` (module 10), `avecProfil` (module 29 bis).

Rappels communs :

- **Écritures.** Toute écriture passe par `appliquerActions` (module 02) : une création de table ou de colonne part directement vers Grist ; les autres actions passent par `executerSuivi` (module 20), qui les ajoute à la pile du bouton « ↶ Annuler » et copie les lignes supprimées dans la table `Corbeille` (gardées jusqu'à la purge par l'administration, proposée après 30 jours : `JOURS_CORBEILLE`). L’option `libelle` donne le texte affiché dans l’historique d’annulation.
- **Chargement.** `PAGE_CHARGE` (module 20) dit quelles fonctions de chargement tournent à l’ouverture d’une page : `discipline` → `chargerDiscipline` ; `modeles` → `chargerModeles`, `chargerDiscipline` ; `publipostage` → `chargerModeles`, `chargerDiscipline`, `chargerMessagerie`, `chargerDossierScolaire`, `chargerVieScolaire`, `chargerPension`, `chargerIntendance`, `chargerTableaux`, `chargerPlans` ; `dossier` → `chargerDossierScolaire`, `chargerIntendance`, et `examens` → `chargerDossierScolaire`, avec dans les deux cas `chargerCandidaturesSeules` et `chargerInfirmerie` (les deux lectures qui composent `chargerCandidatures`, séparées par P78). `chargerDossierScolaire` tourne aussi pour `eleves`, `pension` et `infirmerie` (raccourcis des services).
- **Droits.** `DOMAINE_PAGE` (module 17) : `discipline` → `Discipline` ; `modeles`, `publipostage` → `Secretariat` ; `dossier`, `examens` → `Dossier_scolaire`. Quand le domaine de la page est en Lecture, `appliquerProfil` (module 04) pose le bandeau « Consultation seule » et `verrouillerLecture` (module 20) désactive les champs (sauf les filtres listés dans `FILTRES_LECTURE`) et les boutons dont le texte commence par un verbe d’écriture (`BOUTON_ECRITURE` : « Enregistrer », « Ajouter », « Modifier », « Nouveau », « Supprimer », « Retirer », « ✕ »…) ou qui portent un attribut de `BOUTONS_ECRITURE` (`data-ecriture`…). Les vraies protections sont les règles Grist décrites dans `REGLES` (module 17) : `Discipline_membres`, `Discipline_conseils`, `Parametres_secretariat` suivent le domaine `Discipline` ; `Dossier_scolaire` suit `Dossier_scolaire` et, ligne par ligne, la colonne `Service` ; `Modeles_documents` est lisible par tous.
- **Profil appliqué après affichage.** `vueDiscipline`, `vueModeles`, `vuePublipostage`, `vueExamens` sont enveloppées par `avecProfil` dans le module 29 bis (registre des pages, P119), `vueDossier` comprise.

## Ce que le socle attend de `src/widget.html`

- `#erreur` : bandeau d'erreur, au-dessus de la barre.
- `#barre` : `#barre-logo`, `#barre-retour` (« ← Retour »), le bouton `[data-aller="menu"]` (« Accueil »), `#barre-services` (rempli par `rendreBarre`), `#annuler-derniere` (« ↶ Annuler », caché au départ), `#etat`, `#barre-version`, `#barre-notes` (« ✉ Notes »), `#barre-aide` (« ? Aide »).
- `#vue` : conteneur de la page, qui défile ; contient « Chargement des données… » au départ.
- Les titres utilisent la police Albert Sans, hébergée dans `lib/polices/` (trois graisses) ; les logos sont dessinés en SVG et ne chargent rien.

## Ce que le navigateur garde (hors Grist)

| Clé | Contenu | Module |
|---|---|---|
| `ibr-visites:<adresse>` | Visites vues, faites, propositions coupées | 27 |
| `gestion-eleves:filtres:<adresse>` | Filtres, onglets et tris retenus ; depuis l'alpha 0.73.12, aussi l'organisation de l'accueil choisie par la personne (`accueilPerso`, P134), que « Effacer mes filtres mémorisés » garde depuis l'alpha 0.73.13 (seule clé laissée) | 20 (restaurés au démarrage par le module 30) |
| `gestion-eleves:moi` | Repère d'identification | 17 |
