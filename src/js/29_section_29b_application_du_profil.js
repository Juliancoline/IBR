// =====================================================================
// 29 bis. Application du profil à chaque page
// P115 : sortie du module 19 ; la ligne du dossier scolaire, écrite à la fin du module 24, l'a rejointe. Placée à la fin de l'assemblage, avant
// la connexion à Grist (module 30, qui démarre le widget) : toutes les pages sont déclarées quand elles reçoivent l'enveloppe. Une page
// nouvelle se déclare au registre des pages (module 04, P119), pas ici.
// =====================================================================
// Chaque vue réapplique le filtrage du profil après affichage (y compris quand elle se redessine elle-même)
// P94 : une fois par affichage. Quand la vue est appelée par rendre() (module 04), c'est rendre() qui applique le profil juste après elle :
// l'enveloppe ne le refait plus (avant : deux fois, trois pour la liste des tableaux, déclarée en double). Une vue qui se redessine elle-même
// (clic, filtre, enregistrement) l'applique comme avant. Sécurité : l'enveloppe ne s'abstient jamais sans contrôle ; elle compte les applications
// et, si rendre() n'a pas appliqué le profil après l'affichage, elle le fait elle-même (boutons d'écriture grisés en consultation seule).
let _vueDeRendre = false, _profilsAppliques = 0;
const appliquerProfilModule04 = appliquerProfil;
appliquerProfil = function () { _profilsAppliques++; return appliquerProfilModule04(); };
const rendreModule04 = rendre;
rendre = function () { _vueDeRendre = true; try { return rendreModule04(); } finally { _vueDeRendre = false; } };
const avecProfil = f => function (...a) {
  const parRendre = _vueDeRendre; _vueDeRendre = false;   // seule la vue appelée directement par rendre() est concernée, pas celles qu'elle appelle
  const r = f.apply(this, a);
  if (!parRendre) { if (r && r.then) r.then(appliquerProfil); else appliquerProfil(); return r; }
  const controler = () => { const n = _profilsAppliques; return Promise.resolve().then(() => { if (_profilsAppliques === n) appliquerProfil(); }); };
  if (r && r.then) r.then(controler); else controler();
  return r;
};
// P119 : les pages viennent du registre des pages (module 04) ; chacune y déclare si sa vue est enveloppée (« poser »). Hors registre, deux
// affichages appelés directement par les pages : la fiche élève et la fiche santé.
PAGES_DU_WIDGET.forEach(x => { if (x.poser) x.poser(avecProfil(x.vue())); });
afficherFiche = avecProfil(afficherFiche); ficheSante = avecProfil(ficheSante);
