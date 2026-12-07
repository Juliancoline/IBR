// =====================================================================
// 2. Utilitaires
// =====================================================================
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
// Une table Grist peut être modifiée hors du widget : ce qui en est relu puis placé dans un attribut HTML ne garde que la forme attendue
const couleurSure = (c, defaut = '') => { const t = String(c ?? '').trim(); return /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(t) ? t : defaut; };
const idSur = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const vide = v => v === null || v === undefined || v === '';
const bool = v => v === true || v === 1 ? true : v === false || v === 0 ? false : null;
const ouiNon = v => bool(v) === true ? 'Oui' : bool(v) === false ? 'Non' : '';
const maj = v => String(v ?? '').toUpperCase();
const enDate = v => { if (vide(v)) return null; const d = v instanceof Date ? v : typeof v === 'number' ? new Date(v * 1000) : new Date(v); return isNaN(d) ? null : d; };
const date = v => { const d = enDate(v); return d ? d.toLocaleDateString('fr-FR', { timeZone: 'UTC' }) : (vide(v) ? '' : String(v)); };
function age(v) {
  const d = enDate(v); if (!d) return null;
  const n = new Date(); let a = n.getFullYear() - d.getUTCFullYear();
  if (n.getMonth() < d.getUTCMonth() || (n.getMonth() === d.getUTCMonth() && n.getDate() < d.getUTCDate())) a--;
  return a;
}
// Les adresses Démarche Numérique arrivent en JSON : on en extrait les morceaux utiles
function adr(v) {
  if (vide(v)) return {};
  try {
    const j = typeof v === 'string' ? JSON.parse(v) : v;
    const a = j.address || {};
    return { label: a.label || j.label || '', commune: a.cityName || (j.commune || {}).name || '',
      cp: a.postalCode || '', dep: a.departmentName || (j.departement || {}).name || '',
      depCode: a.departmentCode || (j.departement || {}).code || '', region: a.regionName || '' };
  } catch (e) { return { label: String(v) }; }
}
// Adresse découpée pour la saisie (rue, code postal, commune), et recomposée au format Démarche Numérique
function adrParts(v) {
  if (vide(v)) return { rue: '', cp: '', ville: '' };
  let j = null; try { j = typeof v === 'string' ? JSON.parse(v) : v; } catch (e) { return { rue: String(v), cp: '', ville: '' }; }
  const a = (j && j.address) || {}, com = (j && j.commune) || {};
  const cp = a.postalCode || com.postalCode || '', ville = a.cityName || com.name || '';
  const cpMotif = String(cp || '@@').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');   // code postal saisi librement : pris au pied de la lettre dans l'expression
  const rue = a.streetAddress || String(a.label || (j && j.label) || '').replace(new RegExp(`\\s*,?\\s*${cpMotif}.*$`), '').trim();
  return { rue, cp, ville };
}
function adrJSON(rue, cp, ville, ancien) {
  rue = String(rue || '').trim(); cp = String(cp || '').trim(); ville = String(ville || '').trim();
  const p = adrParts(ancien); if (p.rue === rue && p.cp === cp && p.ville === ville) return vide(ancien) ? '' : (typeof ancien === 'string' ? ancien : JSON.stringify(ancien));
  if (!rue && !cp && !ville) return '';
  const dep = /^97\d/.test(cp) ? cp.slice(0, 3) : cp.slice(0, 2);
  let base = {}; try { base = typeof ancien === 'string' ? JSON.parse(ancien) : (ancien || {}); } catch (e) { base = {}; }
  const memeVille = p.ville && lettres(p.ville) === lettres(ville) && p.cp === cp, a0 = (base && base.address) || {};
  const label = [rue, [cp, ville].filter(Boolean).join(' ')].filter(Boolean).join(' ');
  return JSON.stringify({ address: { label, type: 'housenumber', streetAddress: rue, postalCode: cp, cityName: ville,
    cityCode: memeVille ? a0.cityCode || '' : '', departmentName: memeVille ? a0.departmentName || '' : '', departmentCode: memeVille ? a0.departmentCode || dep : dep,
    regionName: memeVille ? a0.regionName || '' : '', regionCode: memeVille ? a0.regionCode || '' : '' },
    commune: { name: ville, code: memeVille ? ((base.commune || {}).code || '') : '', postalCode: cp }, departement: { name: memeVille ? ((base.departement || {}).name || '') : '', code: dep }, saisie: 'widget' });
}
const ADRESSE_COLS = new Set([COL.adresse, RESP(1).adresse, RESP(2).adresse, RESP(3).adresse]);
const adresseEleve = e => { const a = adr(e[COL.adresse]); return a.label ? a : adr(e[RESP(1).adresse]); };
const etab = e => String(e[COL.etabOrigine] || e[COL.etabOrigine2] || '').replace(/\s*\([0-9A-Z]{7,8}\)\s*$/, '').trim();
// alpha 0.73.3 : famille protégée « besoins » (voitBesoins, module 28) : rien pour un profil qui ne la lit pas
const bep = e => voitBesoins() && (bool(e[COL.pap]) || bool(e[COL.pai]) || bool(e[COL.pps]));   // colonne refusée : absente, donc pas de mention (besoinsLus pour les comptes)
const nomResp = (e, n) => { const r = RESP(n); return [e[r.prenom], maj(e[r.nom])].filter(x => !vide(x)).join(' '); };

function champ(label, valeur, html = false) {
  const ok = !vide(valeur);
  return `<div class="champ"><div class="lbl">${esc(label)}</div><div class="val ${ok ? '' : 'manque'}">${ok ? (html ? valeur : esc(valeur)) : 'Non renseigné'}</div></div>`;
}
const lienTel = t => vide(t) ? '' : `<a href="tel:${esc(String(t).replace(/\s/g, ''))}">${esc(t)}</a>`;
// Adresse électronique venue des données (famille, responsable, réglage) : posée dans un lien mailto ou dans le webmail seulement si elle a la forme
// d'une adresse, sans espace ni retour à la ligne, sans ? & # , ; (qui ajouteraient un destinataire caché ou un objet) et de longueur raisonnable ; sinon '' (alpha 0.73.5)
// La forme « Nom <adresse> » (copiée d'une messagerie) est acceptée : seule l'adresse entre chevrons est contrôlée et gardée. L'apostrophe
// (o'neil@…) est admise avant @ : elle est encodée dans les liens et échappée par esc dans la page. Domaines accentués : à écrire en xn--…
const adresseMailSure = m => { let t = String(m ?? '').trim(); const c = /^[^<>@]{0,200}<([^<>]*)>$/.exec(t); if (c) t = c[1].trim();
  return t.length <= 254 && /^[^\s@?&#,;:%<>"()[\]\\\u0000-\u001f\u007f]{1,64}@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(t) ? t : ''; };
// Liste saisie (« a@x.fr, b@y.fr ») : { ok: adresses sûres, ko: morceaux refusés }
const listeMailsSures = s => { const L = String(s ?? '').split(/[,;\n]+/).map(x => x.trim()).filter(Boolean); return { ok: L.map(adresseMailSure).filter(Boolean), ko: L.filter(x => !adresseMailSure(x)) }; };
const hrefMailto = m => `mailto:${encodeURIComponent(m).replace(/%40/g, '@')}`;
// Lien cliquable seulement pour une adresse sûre ; sinon l'adresse est affichée en texte, sans lien
const lienMail = m => { if (vide(m)) return ''; const a = adresseMailSure(m); return a ? `<a href="${esc(hrefMailto(a))}">${esc(m)}</a>` : esc(m); };
// Cellule de CSV : entre guillemets, guillemets doublés. Un texte qui commence par = + - @ (même après des espaces), par une tabulation ou un retour chariot
// reçoit une apostrophe devant : le tableur ne le lit jamais comme une formule (alpha 0.73.5). Un nombre pur (« -12,50 », « -3 », « -1 234,50 € ») reste tel quel ;
// un tiret seul (case sans valeur) aussi ; un téléphone « +33 … » est neutralisé (il s'affiche avec l'apostrophe) : texteCSV écrit d'abord un numéro
// français sous sa forme nationale (P129, telNationalCSV ci-dessous), un numéro étranger garde son « + » et l'apostrophe.
const NOMBRE_CSV = /^-?\d[\d \u00a0\u202f]*(?:[.,]\d+)?(?:[ \u00a0\u202f]?[€%])?$/;
const celluleCSV = v => { let t = String(v ?? ''); if (/^(?:\s*[=+\-@]|[\t\r\n])/.test(t) && !NOMBRE_CSV.test(t.trim()) && t.trim() !== '-') t = `'${t}`; return `"${t.replace(/"/g, '""')}"`; };
// P129 (alpha 0.73.11) : dans un fichier CSV, un numéro français écrit « +33 … » sort sous sa forme nationale « 0… », qui ne commence plus par « + »
// et n'a donc plus besoin de l'apostrophe. Seule une valeur qui est entièrement un numéro français est convertie : « +33 », un « (0) » facultatif,
// puis exactement 9 chiffres dont le premier n'est pas 0, séparés au plus par une espace (insécable comprise), un point ou un tiret. Les séparateurs
// sont gardés (« +33 6 12 34 56 78 » → « 06 12 34 56 78 », « +33612345678 » → « 0612345678 »). Tout le reste (numéro étranger, « +33 12 »,
// formule…) passe tel quel à celluleCSV, qui n'est pas assouplie : il garde son apostrophe.
const TEL_FR_CSV = /^\+33[ \u00a0\u202f.-]?(?:\(0\)[ \u00a0\u202f.-]?)?([1-9](?:[ \u00a0\u202f.-]?\d){8})$/;
const telNationalCSV = v => { if (typeof v !== 'string') return v; const x = TEL_FR_CSV.exec(v.trim()); return x ? `0${x[1]}` : v; };
// Texte d'un fichier CSV : marque d'ordre UTF-8, point-virgule, fins de ligne Windows, chaque cellule par celluleCSV (après telNationalCSV, P129)
const texteCSV = (entetes, lignes) => '\ufeff' + [entetes, ...lignes].map(l => l.map(v => celluleCSV(telNationalCSV(v))).join(';')).join('\r\n');
// Téléchargement d'un fichier fabriqué par le widget (sauvegarde, formulaire, CSV) : true s'il est parti, false si le navigateur l'a bloqué (message
// affiché). texte : le contenu, ou une fonction qui le fabrique, appelée au moment du téléchargement (P98 : telechargerCSV, ci-dessous).
function telechargerTexte(nom, texte, type = 'application/json') {
  try {
    const url = URL.createObjectURL(new Blob([typeof texte === 'function' ? texte() : texte], { type })); const a = document.createElement('a'); a.href = url; a.download = nom;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000); return true;
  } catch (e) { erreur('Le téléchargement est bloqué par le navigateur dans ce widget. ' + e.message); return false; }
}
// Tous les CSV du widget passent par texteCSV : cellules commençant par = + - @ neutralisées (alpha 0.73.5). P98 : appuyé sur telechargerTexte (même
// fichier, même message si le navigateur bloque) ; ne rend rien, comme avant. Le nom est donné sans « .csv ».
function telechargerCSV(nom, entetes, lignes) { telechargerTexte(`${nom}.csv`, () => texteCSV(entetes, lignes), 'text/csv;charset=utf-8'); }
// Nom de fichier : lettres et chiffres gardés, tout le reste devient « _ » (P112 : la règle était recopiée à chaque export PDF, CSV ou Excel).
// Le CSV des tableaux de travail garde sa propre règle (exporterCSV, module 08 : seuls \ / : * ? " < > | sont remplacés).
const nomDeFichier = s => s.replace(/[^\p{L}\d]+/gu, '_');
// ----- Accès à Grist -----
// La liste des tables est demandée une seule fois pour une rafale d'appels (démarrage, enregistrement) : elle est gardée 10 secondes
// et oubliée dès qu'une table est créée. Sous permissions avancées, Grist ne liste PAS les tables masquées au profil connecté.
let _tables = null, _tablesLe = 0;
function listerTables() {
  if (!_tables || Date.now() - _tablesLe > 10000) { _tablesLe = Date.now(); const p = _tables = grist.docApi.listTables(); p.catch(() => { if (_tables === p) _tables = null; }); }
  return _tables.then(l => l.slice());
}
// Lecture d'avant écriture qui n'a rien rendu (vie scolaire, week-ends, dossier scolaire). Si la table figure dans la liste des tables, la lecture
// est restée sans réponse (demande perdue, table illisible) : l'enregistrement s'arrête là, car d'après une copie vide la ligne serait créée une
// seconde fois. Si elle n'y figure pas (pas encore installée, ou masquée à ce profil), l'écriture est tentée comme avant : Grist la refuse, et
// son message porte le conseil « Compléter l'installation » (erreur).
async function arreterSansLecture(table, quoi) {
  if ((await listerTables()).includes(table)) throw new Error(`${quoi} avant d’écrire : rien n’a été enregistré. Réessaie.`);
}
// Lectures d'une même table qui se chevauchent (P86) : chaque lecture construit sa copie à part et ne remplace la copie commune qu'à son arrivée,
// en une seule fois ; deux lectures ne remplissent donc jamais la même copie. Un numéro d'ordre, pris au départ, empêche une lecture partie plus
// tôt de remplacer la copie d'une lecture partie plus tard : depart() rend ce numéro, arrivee(n) dit si la lecture n peut poser sa copie (aucune
// lecture partie après elle n'a déjà posé la sienne). Une lecture écartée est refaite par son appelant (dans le doute, relire).
const ordreLectures = () => { let parti = 0, pose = 0; return { depart: () => ++parti, arrivee: n => (n > pose ? ((pose = n), true) : false) }; };
// P141 (alpha 0.73.12) : enregistrements d'une même table mis en file. Deux saisies coup sur coup (chambre puis remarque, deux nuits de week-end,
// double clic sur une pièce ou une dispense) lisaient la table avant que l'écriture de la première soit revenue : la seconde créait une seconde
// ligne, ou écrasait la première saisie. enFile(cle, fn) lance fn seulement quand l'enregistrement précédent de la même file est fini, réussi
// ou non : un échec ne bloque pas les suivants, et chaque appelant reçoit son propre résultat (ou sa propre erreur). Pas de file dans une file
// (fn ne doit pas rappeler enFile avec la même clé : elle s'attendrait elle-même).
// L'attente est bornée (delaiFile) : une demande à Grist qui ne revient jamais (connexion perdue) bloquerait sinon toutes les saisies suivantes
// de la table jusqu'au rechargement, sans message. Passé ce délai, l'enregistrement suivant part quand même et le bandeau le dit ; il relit la
// table avant d'écrire, comme toujours (lecture d'avant écriture de chaque enregistrement).
let delaiFile = 20000;
const MSG_FILE_BLOQUEE = 'Un enregistrement précédent ne répond pas (connexion à Grist ?). Le suivant part quand même : vérifie ensuite ce qui a été enregistré.';
const _files = new Map();
function enFile(cle, fn) {
  const avant = _files.get(cle);
  const depart = !avant ? Promise.resolve() : new Promise(fini => {
    const m = setTimeout(() => { erreur(MSG_FILE_BLOQUEE); fini(); }, delaiFile);
    avant.then(() => { clearTimeout(m); fini(); });
  });
  const p = depart.then(() => fn());
  const fin = p.then(() => {}, () => {});
  _files.set(cle, fin); fin.then(() => { if (_files.get(cle) === fin) _files.delete(cle); });
  return p;
}
// Toute écriture passe par ici : les suppressions vont dans la corbeille et l'action peut être annulée
// (opts : sansAnnulation, sansCorbeille, libelle, colonnesSauvegardees ; avant et siLigneChangee : voir executerSuivi et annulerDerniere, module 20)
// Retirer une colonne efface son contenu hors corbeille et hors « Annuler » : refusé tant que l'appelant n'a pas sauvegardé ce contenu (lot 3)
function appliquerActions(actions, opts = {}) {
  if (actions.some(a => a[0] === 'AddTable' || a[0] === 'RemoveTable' || a[0] === 'RenameTable')) { _tables = null; return grist.docApi.applyUserActions(actions); }
  if (actions.some(a => a[0] === 'RemoveColumn') && !opts.colonnesSauvegardees) return Promise.reject(new Error('retrait de colonne refusé : son contenu n’a pas été sauvegardé avant'));
  if (actions.some(a => /Column$/.test(a[0]))) return grist.docApi.applyUserActions(actions);
  return executerSuivi(actions, opts);
}
function erreur(msg) {
  // Table absente (version plus récente que l'installation) : on dit quoi faire
  if (msg && /Invalid table|Table not found|No such table/i.test(msg)) msg += ' — Une table du widget manque : le propriétaire du document doit ouvrir Administration, onglet Installation, et cliquer sur « Compléter l’installation ».';
  // P18 : le texte va dans #erreur-texte, à côté du bouton ✕ (dessiné par la feuille de style : le texte du bandeau reste le message seul)
  const el = $('#erreur'), t = $('#erreur-texte') || el; t.textContent = msg || ''; el.style.display = msg ? 'block' : 'none';
}
// P18 : le ✕ du bandeau d'erreur le ferme sans attendre un changement de page
if ($('#erreur-fermer')) $('#erreur-fermer').addEventListener('click', () => erreur(''));
// P141 (alpha 0.73.12) : vue notée avant un enregistrement mis en file ; la file peut faire attendre (saisies précédentes de la même table), et
// la page peut avoir changé entre-temps : ici() dit si la même page (et le même cahier, le même plan…) est encore
// affichée (etat : ce qui distingue la vue dans la page, relu avant et après). Sinon, rien n'est redessiné (l'ancienne page le serait par-dessus
// la nouvelle, comme P138 pour les recherches).
const vueNotee = (etat = () => null) => { const page = S.page, v = etat(); return () => S.page === page && etat() === v; };
// Recherche à la frappe (alpha 0.67) : la page n'est redessinée qu'une fois la frappe posée, le curseur reste en place
// P76 : « surPlace » pour un champ que l'affichage ne refait pas (annuaire, filtre des lignes d'un tableau de travail) : même attente, mais le champ
// restant en place il n'y a pas de curseur à remettre ; celui qui est déjà passé à un autre champ (touche Tab) n'est pas ramené dans la recherche.
// P138 (alpha 0.73.12) : la page affichée au moment de la frappe est notée ; si une autre page a été ouverte avant la fin de l'attente, rien n'est
// redessiné (l'ancienne page aurait été dessinée par-dessus la nouvelle). Une page à onglets (examens) garde son nom de page : sa recherche marche.
function rechercheVive(sel, fixer, rendre, delai = 140, surPlace = false) {
  const i = $(sel); if (!i) return; let m = null;
  i.addEventListener('input', ev => { fixer(ev.target.value); clearTimeout(m); const page = S.page; m = setTimeout(async () => { if (S.page !== page) return; if (surPlace) return rendre();
    const avant = $(sel), p = avant ? avant.selectionStart : null; await rendre();
    const j = $(sel); if (j && p !== null) { j.focus(); try { j.setSelectionRange(p, p); } catch (e) { /* type sans curseur */ } } }, delai); });
}
// P18 : le message d'état s'efface de lui-même après une durée confortable (8 secondes au moins, plus pour un message long, 30 au plus).
// Un message qui finit par « … » annonce un travail en cours : il reste jusqu'au message suivant.
const dureeEtat = msg => { const t = String(msg || ''); return !t || /(…|\.\.\.)\s*$/.test(t) ? 0 : Math.min(30000, Math.max(8000, 90 * t.length)); };
let _etatMinuteur = null;
function etat(msg) {
  const el = $('#etat'); el.textContent = msg || ''; el.title = msg || '';
  clearTimeout(_etatMinuteur); _etatMinuteur = null;
  const d = dureeEtat(msg); if (d) _etatMinuteur = setTimeout(() => { _etatMinuteur = null; if (el.textContent === msg) etat(''); }, d);
  if (typeof ajusterBarre === 'function') ajusterBarre();   // la barre se resserre si le message prend de la place
}


// ----- Choix d'élèves un par un, toutes classes confondues (alpha 0.69 pour les modules, partagé avec les tableaux de travail en alpha 0.70) -----
// p : préfixe des attributs (data-<p>-cherche, data-<p>-retirer, data-<p>-ajout, data-<p>-resultats, data-<p>-classe-entiere) ; k : clé de la liste (index du module, « ed »…)
const eleveDossier = d => S.eleves.find(e => String(e[COL.dossier]) === String(d)) || null;
function choixElevesHTML(p, k, eleves, { quoi = 'à la liste', titre = 'Élèves choisis' } = {}) {
  const L = (eleves || []).map(d => [String(d), eleveDossier(d)]).sort((a, b) => (a[1] && b[1] ? triClasses(a[1][COL.classe], b[1][COL.classe]) || String(a[1][COL.nom]).localeCompare(String(b[1][COL.nom]), 'fr') : a[1] ? -1 : 1));
  const classesIns = classesPresentes(S.eleves.filter(estInscrit));
  const nom = e => `${e[COL.prenom] || ''} ${maj(e[COL.nom])}`.trim();
  return `<h4>${esc(titre)} (${L.length})</h4>
    <div class="module-eleves">${L.map(([d, e]) => `<span class="puce-eleve${e && !estInscrit(e) ? ' sorti' : ''}">${e ? `<strong>${esc(maj(e[COL.nom]))}</strong>&nbsp;${esc(e[COL.prenom] || '')} <span class="note" style="margin:0">${esc(courtClasse(e[COL.classe] || ''))}${estInscrit(e) ? '' : ' · plus inscrit'}</span>` : `dossier ${esc(d)} <span class="note" style="margin:0">introuvable</span>`}<button type="button" class="retirer" data-${p}-retirer="${k}|${esc(d)}" aria-label="Retirer ${e ? esc(nom(e)) : 'cet élève'}">✕</button></span>`).join('') || '<span class="note" style="margin:0">Aucun élève pour l’instant : cherche-les ci-dessous.</span>'}</div>
    <div class="module-cherche"><div class="module-cherche-champ"><input type="search" data-${p}-cherche="${k}" placeholder="Ajouter un élève : nom ou prénom…" autocomplete="off" aria-label="Ajouter un élève ${esc(quoi)}">
      <div class="module-resultats" data-${p}-resultats="${k}" hidden></div></div>
      <select data-${p}-classe-entiere="${k}" aria-label="Ajouter toute une classe"><option value="">+ toute une classe…</option>${classesIns.map(c => `<option value="${esc(c)}">${esc(courtClasse(c))}</option>`).join('')}</select>
      ${L.length ? `<button type="button" class="lien-bouton" data-${p}-vider="${k}">Tout retirer</button>` : ''}</div>`;
}
// lire(k) rend la liste actuelle ; ecrire(k, liste) l'enregistre puis redessine. Entrée ajoute le premier élève trouvé ; le champ garde le focus après un ajout.
function brancherChoixEleves(racine, p, lire, ecrire) {
  if (!racine) return;
  const att = n => `data-${p}-${n}`, refocus = k => setTimeout(() => { const x = racine.isConnected ? racine.querySelector(`[${att('cherche')}="${k}"]`) : document.querySelector(`[${att('cherche')}="${k}"]`); if (x) x.focus(); }, 0);
  const puis = (k, r) => Promise.resolve(r).then(() => refocus(k));   // ecrire peut être asynchrone (enregistrement immédiat)
  const ajouter = (k, ds) => puis(k, ecrire(k, [...new Set([...(lire(k) || []).map(String), ...ds.map(String)])]));
  racine.querySelectorAll(`[${att('retirer')}]`).forEach(b => b.addEventListener('click', () => { const [k, d] = b.getAttribute(att('retirer')).split('|'); puis(k, ecrire(k, (lire(k) || []).map(String).filter(x => x !== d))); }));
  racine.querySelectorAll(`[${att('vider')}]`).forEach(b => b.addEventListener('click', () => { const k = b.getAttribute(att('vider')); puis(k, ecrire(k, [])); }));
  racine.querySelectorAll(`[${att('classe-entiere')}]`).forEach(sel => sel.addEventListener('change', () => { if (!sel.value) return;
    ajouter(sel.getAttribute(att('classe-entiere')), S.eleves.filter(e => estInscrit(e) && e[COL.classe] === sel.value).map(e => e[COL.dossier])); }));
  racine.querySelectorAll(`[${att('cherche')}]`).forEach(inp => { const k = inp.getAttribute(att('cherche')), res = racine.querySelector(`[${att('resultats')}="${k}"]`);
    const trouves = () => { const q = norm(inp.value).trim(), deja = new Set((lire(k) || []).map(String)); if (q.length < 2) return [];
      return trierEleves(S.eleves.filter(e => estInscrit(e) && !deja.has(String(e[COL.dossier])) && norm(`${e[COL.nom]} ${e[COL.prenom]} ${e[COL.prenom]} ${e[COL.nom]}`).includes(q))).slice(0, 8); };
    inp.addEventListener('input', () => { const L = trouves(); res.hidden = !inp.value.trim();
      res.innerHTML = L.map(e => `<button type="button" ${att('ajout')}="${esc(k)}|${esc(e[COL.dossier])}"><strong>${esc(maj(e[COL.nom]))}</strong> ${esc(e[COL.prenom] || '')} <span class="note" style="margin:0">${esc(courtClasse(e[COL.classe] || ''))}</span></button>`).join('')
        || `<p class="note" style="margin:4px 8px">${norm(inp.value).trim().length < 2 ? 'Tape au moins deux lettres.' : 'Aucun élève inscrit ne correspond.'}</p>`;
      res.querySelectorAll(`[${att('ajout')}]`).forEach(b => b.addEventListener('click', () => ajouter(k, [b.getAttribute(att('ajout')).split('|')[1]]))); });
    inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); const L = trouves(); if (L[0]) ajouter(k, [L[0][COL.dossier]]); } if (ev.key === 'Escape') { inp.value = ''; res.hidden = true; } });
  });
}

// ----- Outils communs (P112 : rangés ici depuis les modules qui s'en servaient ; P110 : une seule copie de chaque petite opération) -----
// Les noms déclarés plus loin qu'ils emploient (S, REF_CLASSES, EFFECTIFS, OPTIONS, triClasses…) ne sont lus qu'à l'appel, jamais au chargement.
// Textes
// Recherche sans accents ni majuscules (aide, maîtres au pair, modèles de documents, publipostage). P110 : c'est norm, avec une seule différence,
// gardée : une valeur absente (null, undefined) donne le texte « null » ou « undefined », et non un texte vide.
const sansAccents = t => norm(String(t));
// Lettres seules, en majuscules et sans accents : comparaison de noms (FREGATA, tiers payeurs, adresses)
const lettres = s => norm(s).toUpperCase().replace(/[^A-Z]/g, '');
// Pluriel : « 1 élève », « 3 élèves » ; motPl pour un pluriel qui ne prend pas seulement un « s » (P110 : pl, pluriel et plF réunis)
const pl = (n, mot, motPl = `${mot}s`) => `${n} ${n > 1 ? motPl : mot}`;
// « NOM Prénom » d'un élève (journal des modifications, avoirs, lettres ; P111)
const nomPrenomEleve = e => `${maj(e[COL.nom])} ${e[COL.prenom] || ''}`.trim();
// Nombres : arrondi au centime, montant en euros, nombre lu dans une valeur enregistrée (0 si illisible), copie d'un objet JSON
const r2 = n => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const eur = n => `${r2(n || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const nombre = v => { const x = parseFloat(String(v ?? '').replace(/\s|\u00a0|€/g, '').replace(',', '.')); return isNaN(x) ? 0 : x; };
const cloner = o => JSON.parse(JSON.stringify(o));
// Couleur « #rrggbb » → [rouge, vert, bleu] (PDF ; P110)
const rgbDe = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16));
// Dates
// Le jour d'un instant (maintenant par défaut), à minuit en temps universel
const aujourdhuiUTC = (a = new Date()) => new Date(Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()));
// Mois de l'année scolaire, d'août à juillet (effectifs, statistiques, modèles de documents)
const MOIS_SCOLAIRES = ['Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet'];
// Date et heure courtes : valeur de Grist (secondes, ou texte de date) ; vide : ''
const dateHeure = v => { if (vide(v)) return ''; const d = typeof v === 'number' ? new Date(v * 1000) : new Date(v); return isNaN(d) ? String(v) : d.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }); };
// Date et heure d'une saisie (une date, ou rien) : comme dateHeure, et « date de saisie inconnue » quand il n'y en a pas (P112)
const dateSaisie = d => (d ? dateHeure(d) : 'date de saisie inconnue');
// Jour « aaaa-mm-jj » d'une date ; passage de « jj/mm/aaaa » à « aaaa-mm-jj » (champ de date) et retour
const isoJ = d => d.toISOString().slice(0, 10);
const isoDeFr = s => { const d = dmy(s); return d ? isoJ(d) : ''; };
const frDeIso = s => (/^\d{4}-\d{2}-\d{2}$/.test(s || '') ? s.split('-').reverse().join('/') : '');
// Valeurs JSON relues de Grist : texte JSON (défaut si vide ou illisible), objet simple, liste de textes
const lireJSON = (t, defaut) => { try { const v = JSON.parse(t || ''); return v ?? defaut; } catch (e) { return defaut; } };
const estDicoJSON = o => !!o && typeof o === 'object' && !Array.isArray(o);   // un objet JSON (ni liste, ni texte, ni null)
// Liste de textes (et de nombres, rendus en texte) ; autre chose qu'une liste : null (P110 : listeNotes, nomsVisites et reperesSurs s'en servent)
const textesDeListe = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string' || typeof x === 'number').map(String) : null);
// Texte relu d'un JSON écrit par le widget : un texte, ou un nombre fini rendu en texte ; autre chose : ''. Liste de tels textes ; autre chose
// qu'une liste : aucune (P110 : texteConf et chainesConf du module 08, texteDsc du module 24 et listeRef du module 20 réunis)
const texteRelu = v => (typeof v === 'string' ? v : typeof v === 'number' && Number.isFinite(v) ? String(v) : '');
const textesRelus = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string' || (typeof x === 'number' && Number.isFinite(x))).map(String) : []);
// Table lue dans Grist (colonnes) → lignes { id, colonne: valeur… }
const enLignes = t => (t.id || []).map((id, i) => Object.fromEntries(Object.keys(t).map(k => [k, t[k][i]])));
// Élèves et classes : nom court d'une classe, libellé d'une liste [clé, libellé], options suivies, élève d'après sa ligne Grist,
// classes et régimes présents dans une liste d'élèves (triés)
const courtClasse = c => ((REF_CLASSES && REF_CLASSES.get(c)) || {}).court || ((EFFECTIFS.find(x => x[0] === c) || [])[1] ?? c);
const libelleDe = (liste, k) => (liste.find(x => x[0] === k) || [k, k])[1];
const optionsEleve = e => OPTIONS.filter(([k]) => String(e[COL.options] || '').includes(k)).map(([, l]) => l);
const eleveParId = id => S.eleves.find(e => e.id === Number(id));
const classesPresentes = L => [...new Set(L.map(e => e[COL.classe]).filter(Boolean))].sort(triClasses);
const regimesPresents = L => [...new Set(L.map(e => e[COL.regime]).filter(Boolean))].sort();
// Lien vers un document joint : seulement une adresse http(s), sinon ''
const lienSur = u => /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
