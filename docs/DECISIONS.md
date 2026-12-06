# Décisions prises pour le widget

Ce fichier garde la trace des choix faits par l'établissement pilote, pour que les versions suivantes les respectent. À compléter à chaque décision.

| Date | Sujet | Décision |
|---|---|---|
| 2 décembre 2026 | Données médicales et profil « Vie scolaire » | Le CPE lit les données médicales ; le profil « Vie scolaire » ne les lit pas (appliqué en alpha 0.73.1). |
| 3 décembre 2026 | Installation | Le widget est installé par l'adresse https://juliancoline.github.io/IBR/ (GitHub Pages, branche `main`, dossier racine). Le dépôt reste public : il ne contient aucune donnée d'élève. |
| 3 décembre 2026 | Publication | Chaque version est préparée et testée sur une branche de travail, puis publiée sur `main` seulement avec l'accord de l'auteur. Chaque publication d'essai a son numéro (alpha 0.73.1, 0.73.2…), affiché dans la barre et sur l'accueil. |
| 3 décembre 2026 | PAI, PAP, PPS (besoins particuliers) | Visibles par : Administrateur, Direction, Secrétariat, CPE, Infirmier. Fermés à : Enseignant, Vie scolaire, Intendance. |
| 3 décembre 2026 | Situation familiale, jugements, aide sociale à l'enfance, pièces d'identité | Visibles par : Administrateur, Direction, Secrétariat, CPE, Vie scolaire. Fermés à : Infirmier, Intendance, Enseignant. (Vie scolaire ajoutée le 3 décembre 2026, appliqué en alpha 0.73.4.) |
| 3 décembre 2026 | Profession des responsables, aide sociale à l'enfance, statistiques d'origine sociale | Rangées avec la situation familiale (même droit « Situation familiale et pièces »), donc visibles par les mêmes profils, Vie scolaire comprise. |
| 6 décembre 2026 | Police Marianne (P122) | Gardée : les fichiers de `lib/polices/` restent publiés avec le widget. Un autre établissement qui reprend le widget vérifie lui-même son droit d'usage (conditions de `lib/polices/CGU-DSFR.md`). |
