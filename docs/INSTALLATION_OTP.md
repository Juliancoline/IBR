# Installer OTP et obtenir ses deux clés

Résumé des trois procédures transmises par le propriétaire le 4 décembre 2026 (« Installation du widget OTP », « Clé API Grist », « Clé API Démarche Numérique »). Ce document sert de source à la proposition P133 (étape OTP de la mise en place, guide fonctionnel, aide). Les captures d'écran d'origine ne sont pas reprises.

OTP est le widget qui copie les dossiers de Démarche Numérique dans le document Grist. Le widget « Gestion des élèves » ne lit que le résultat : la table `Demarche_<numéro>_champs`. Il ne demande, n'affiche et ne garde jamais les deux clés ci-dessous : elles se saisissent dans OTP seulement.

Les adresses citées ici (adresse d'OTP, adresses réseau à autoriser) sont celles des procédures reçues : à revérifier dans la documentation d'OTP avant de les recopier, car elles peuvent changer.

## 1. Installer le widget OTP dans Grist

1. Dans Grist, créer un document vide (« Nouveau » › « Créer un document vide »).
2. Renommer la table créée par défaut.
3. Dans le panneau de gauche, renommer la page « Données sources ».
4. Cliquer sur « Nouveau » › « Ajouter une vue à la page ».
5. Choisir la vue « Personnalisée » et, comme données source, la table renommée, puis « Ajouter à la page ».
6. Dans « Choisir un widget personnalisé », case « URL personnalisée », coller l'adresse d'OTP : `https://grist-otp-adn-prod.osc-secnum-fr1.scalingo.io/`.
7. Lire l'avertissement « Attention aux vues personnalisées de source inconnue », cocher la case et confirmer.
8. Ouvrir le panneau de configuration de Grist, à droite : sous « Niveau d'accès », accepter l'accès complet au document (« full access ») demandé par le widget.
9. Supprimer la vue « table » restée sur la page, pour que le widget OTP occupe toute la page.

OTP affiche alors son formulaire : « 1. API Démarches Simplifiées » (jeton d'API et numéro de la démarche, puis « Tester la connexion »), puis la partie Grist.

## 2. Créer la clé d'API de Grist

- Instance Grist de la DINUM (grist.numerique.gouv.fr) : ouvrir la page « API Grist » de son compte, puis créer la clé, ou la copier si elle existe déjà.
- Autres instances : menu du compte en haut à droite › « Account settings » › section « Developer » dans le volet de gauche › créer la clé ou la copier.

## 3. Créer le jeton d'API de Démarche Numérique

1. Se connecter à demarche.numerique.gouv.fr avec son compte d'agent ; menu du compte en haut à droite › « Voir mon profil ».
2. Sur la page Profil, descendre jusqu'à « Jetons d'identification de l'API (token) » › « Créer un nouveau jeton ». La liste des jetons existants et leur validité s'y trouve aussi.
3. Donner au jeton un nom clair (par exemple « OTP — lecture »), puis « Continuer ».
4. Portée et droits :
   - accès aux démarches : « certaines de mes démarches », en choisissant seulement le numéro de la démarche de l'établissement (éviter « toutes mes démarches ») ;
   - permissions : « de lire uniquement ».
5. Sécurité :
   - filtrage réseau : « Saisie manuelle des réseaux autorisés », avec les deux adresses de l'hébergement d'OTP : `148.253.96.190/32 148.253.97.14/32` ;
   - durée de vie : une durée limitée (moins d'un an). « Infini » est possible mais déconseillé.
   - « Créer le jeton ».
6. La page « Votre jeton est prêt » n'affiche le jeton qu'une seule fois : le copier et le ranger dans un coffre de mots de passe. Elle résume aussi le nom, la portée, la démarche, les réseaux autorisés et la date d'expiration.

## Points d'attention pour l'établissement

- Le jeton donne accès aux dossiers des élèves : lecture seule, une seule démarche, réseaux d'OTP seulement, durée limitée. Noter sa date d'expiration : passé cette date, la synchronisation s'arrête et il faut créer un nouveau jeton.
- Les deux clés sont personnelles à l'agent qui les crée : prévoir qui les renouvelle en cas de départ.
- Ne jamais écrire ces clés dans un courriel, dans une table Grist ou dans le widget « Gestion des élèves ».
