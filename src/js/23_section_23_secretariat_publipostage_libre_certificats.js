// =====================================================================
// 23. Secrétariat : publipostage libre (certificats, attestations, courriers) et courriels aux familles
// =====================================================================
// Un courrier = un modèle (rangé dans « Modeles_documents », clé « courrier:… ») : texte avec des champs {nom}, {classe}…
// On choisit les élèves, puis on édite un PDF (une page par destinataire) ou on prépare les courriels (webmail réglé dans « Messagerie », ou messagerie de l'ordinateur).
const COURRIERS_DEFAUT = [
  { id: 'certificat-scolarite', nom: 'Certificat de scolarité', type: 'attestation', destinataire: 'eleve', titre: 'CERTIFICAT DE SCOLARITÉ',
    corps: 'Le chef d’établissement soussigné certifie que :\n\n**{Civilité de l’élève en toutes lettres} {Prénom de l’élève} {NOM de l’élève}**\n{né/née} le {Date de naissance} à {Lieu de naissance}\n\nest inscrit{e} en qualité d’élève à {Établissement} pour l’année scolaire {Année scolaire}, en classe de **{Classe}**, sous le régime : {Régime}.\n\nCe certificat est délivré pour servir et valoir ce que de droit.',
    sujetMail: '[{Établissement}] Certificat de scolarité de {Prénom de l’élève} {NOM de l’élève}', mailLettre: false,
    corpsMail: '{Civilité du destinataire},\n\nVeuillez trouver ci-joint le certificat de scolarité de {Prénom de l’élève} {NOM de l’élève} pour l’année scolaire {Année scolaire}.\n\nCordialement,\n{Signature des courriels}' },
  { id: 'attestation', nom: 'Attestation d’inscription', type: 'attestation', destinataire: 'eleve', titre: 'ATTESTATION',
    corps: 'Le chef d’établissement soussigné atteste que **{Civilité de l’élève en toutes lettres} {Prénom de l’élève} {NOM de l’élève}**, {né/née} le {Date de naissance}, est inscrit{e} à {Établissement} depuis le {Date d’entrée}, en classe de **{Classe}** (régime : {Régime}), pour l’année scolaire {Année scolaire}.\n\nCette attestation est délivrée à la demande de l’intéressé{e} pour servir et valoir ce que de droit.',
    sujetMail: '[{Établissement}] Attestation pour {Prénom de l’élève} {NOM de l’élève}', mailLettre: false,
    corpsMail: '{Civilité du destinataire},\n\nVeuillez trouver ci-joint l’attestation demandée pour {Prénom de l’élève} {NOM de l’élève}.\n\nCordialement,\n{Signature des courriels}' },
  { id: 'courrier-familles', nom: 'Courrier aux familles', type: 'lettre', destinataire: 'resps', objet: 'Information aux familles',
    corps: '{Civilité du destinataire},\n\nNous vous informons que … (votre texte ici, concernant {Prénom de l’élève}, en classe de {Classe}).\n\nNous restons à votre disposition pour tout renseignement complémentaire.\n\n{Formule de politesse}',
    sujetMail: '[{Établissement}] Information aux familles', mailLettre: true, corpsMail: '' },
];
const DEST_PUBLI = [['eleve', 'L’élève'], ['resp1', 'Le responsable n°1'], ['resps', 'Chaque responsable (un courrier par responsable)']];
// ----- Champs du publipostage : rangés par service (alpha 0.68) ; depuis l'alpha 0.69 ils s'écrivent en clair dans le texte, {Civilité du destinataire},
// et les colonnes des tableaux de travail et les modules de facturation y figurent aussi. Les anciens noms techniques ({appel}, {eleve_prenom}…) restent compris.
// Groupe : [clé, titre, couleur, domaine de droits qui ouvre ces informations (null : tous)]
const GROUPES_CHAMPS = [['eleve', 'Élève', COULEURS_ESPACE.eleves, null], ['famille', 'Famille et destinataire', '#9C6B7A', null], ['scolarite', 'Scolarité', COULEURS_ESPACE.secretariat, null],
  ['intendance', 'Intendance', COULEURS_ESPACE.intendance, 'Intendance'], ['viesco', 'Vie scolaire', COULEURS_ESPACE.viesco, 'Vie_scolaire'],
  ['examens', 'Dossier scolaire et examens', COULEURS_ESPACE.secretariat, 'Dossier_scolaire'], ['tableaux', 'Tableaux de travail', COULEURS_ESPACE.tableaux, 'Tableaux'],
  ['document', 'Établissement et document', COULEURS_ESPACE.accueil, null]];
// Contexte d'un destinataire : élève, destinataire, courrier ; la pension ne se calcule que si le texte la demande
const pensionPubli = x => x._pension ??= calculPension(x.e);
const sommePubli = (x, f) => eur(pensionPubli(x).lignes.reduce((t, l) => t + f(l), 0));
const trimPubli = k => x => { const l = pensionPubli(x).lignes[k]; return l ? eur(l.total) : ''; };
const respPubli = (x, n, quoi) => { const e = x.e, r = RESP(n); if (vide(e[r.nom]) && vide(e[r.prenom])) return '';
  return quoi === 'nom' ? `${civResp(e[r.civilite])} ${maj(e[r.nom])} ${e[r.prenom] || ''}`.trim() : quoi === 'adresse' ? String(adresseResp(e, n) || '').replace(/\n/g, ', ') : quoi === 'lien' ? e[r.lien] || '' : quoi === 'email' ? e[r.email] || '' : e[r.tel] || ''; };
const civiliteDest = x => salutation(x.dst.civ);
// [groupe, clé technique, jeton (le nom écrit dans le texte entre accolades), valeur(x), aide (au survol)] ; le groupe « document » est le même pour tous
const CHAMPS_COURRIER = [
  ['eleve', 'eleve_prenom', 'Prénom de l’élève', x => x.e[COL.prenom] || ''], ['eleve', 'eleve_nom', 'NOM de l’élève', x => maj(x.e[COL.nom])],
  ['eleve', 'eleve', 'NOM Prénom de l’élève', x => nomPrenomEleve(x.e)],
  ['eleve', 'eleve_civilite', 'Civilité de l’élève', x => civEleve(x.e), 'M. ou Mme'],
  ['eleve', 'eleve_civilite_longue', 'Civilité de l’élève en toutes lettres', x => (x.f ? 'Madame' : x.e[COL.civilite] === 'M' ? 'Monsieur' : ''), 'Monsieur ou Madame'],
  ['eleve', 'e', 'e', x => (x.f ? 'e' : ''), 'accord au féminin, collé au mot : inscrit{e} donne « inscrite » pour une élève'],
  ['eleve', 'ne_nee', 'né/née', x => (x.f ? 'née' : 'né')], ['eleve', 'il_elle', 'il/elle', x => (x.f ? 'elle' : 'il')], ['eleve', 'fils_fille', 'fils/fille', x => (x.f ? 'fille' : 'fils')],
  ['eleve', 'naissance', 'Date de naissance', x => date(x.e[COL.naissance])], ['eleve', 'lieu_naissance', 'Lieu de naissance', x => x.e[COL.lieuNaissance] || ''],
  ['eleve', 'age', 'Âge', x => String(age(x.e[COL.naissance]) ?? '')], ['eleve', 'nationalite', 'Nationalité', x => x.e[COL.nationalite] || ''],
  ['eleve', 'eleve_adresse', 'Adresse de l’élève', x => String(adresseLignes(x.e[COL.adresse]) || '').replace(/\n/g, ', ')],
  ['eleve', 'eleve_email', 'Mail de l’élève', x => x.e[COL.email] || ''], ['eleve', 'eleve_telephone', 'Téléphone de l’élève', x => x.e[COL.tel] || ''],
  ['eleve', 'dossier', 'N° de dossier', x => String(x.e[COL.dossier] || '')],
  ['famille', 'appel', 'Civilité du destinataire', civiliteDest, 'Madame, Monsieur, ou « Madame, Monsieur » si on ne sait pas : en tête de lettre, suivie d’une virgule'],
  ['famille', 'destinataire', 'Nom du destinataire', x => x.dst.nom || '', 'civilité, NOM et prénom : Mme DUPONT Marie'],
  ['famille', 'destinataire_qualite', 'Lien du destinataire', x => x.dst.qui || '', 'mère, père, élève…'],
  ['famille', 'politesse', 'Formule de politesse', x => `Je vous prie d’agréer, ${civiliteDest(x)}, l’expression de mes salutations distinguées.`, 'la phrase entière : « Je vous prie d’agréer, Madame, l’expression de mes salutations distinguées. »'],
  ...[1, 2].flatMap(n => [['nom', 'nom'], ['lien', 'lien'], ['adresse', 'adresse'], ['email', 'mail'], ['telephone', 'téléphone']].map(([q, l]) => ['famille', `resp${n}${q === 'nom' ? '' : `_${q}`}`, `Responsable ${n} : ${l}`, x => respPubli(x, n, q)])),
  ['scolarite', 'classe', 'Classe', x => x.e[COL.classe] || ''], ['scolarite', 'classe_courte', 'Classe (libellé court)', x => courtClasse(x.e[COL.classe] || '')], ['scolarite', 'regime', 'Régime', x => x.e[COL.regime] || ''],
  ['scolarite', 'statut', 'Statut', x => statutEleve(x.e), 'inscrit, démission…'], ['scolarite', 'inscription', 'Inscription ou réinscription', x => x.e[COL.inscription] || ''],
  ['scolarite', 'date_entree', 'Date d’entrée', x => x.e[P.arrivee] || DATE_RENTREE], ['scolarite', 'date_sortie', 'Date de sortie', x => x.e[P.sortie] || ''], ['scolarite', 'motif_sortie', 'Motif de sortie', x => x.e[P.motif] || ''],
  ['scolarite', 'etablissement_origine', 'Établissement d’origine', x => etab(x.e)], ['scolarite', 'classe_origine', 'Classe d’origine', x => x.e[COL.classeOrigine] || ''],
  ['scolarite', 'lv', 'Langue vivante', x => x.e[COL.lv] || ''], ['scolarite', 'options', 'Options', x => optionsEleve(x.e).join(', ')], ['scolarite', 'boursier', 'Boursier', x => (boursier(x.e) ? 'oui' : 'non'), 'oui ou non'],
  ['intendance', 'pension_annuelle', 'Estimation annuelle', x => eur(pensionPubli(x).annuel), 'pension de l’année, remises, aides et modules compris'],
  ...[0, 1, 2].map(k => ['intendance', `pension_t${k + 1}`, `Montant du trimestre ${k + 1}`, trimPubli(k)]),
  ['intendance', 'tarif_regime', 'Tarif annuel du régime', x => { const t = (S.tarifs && S.tarifs.regimes[x.e[COL.regime]]) || null; return t ? eur(t.annuel) : ''; }],
  ['intendance', 'autres_frais', 'Autres frais et aides de l’année', x => sommePubli(x, l => l.modulesTotal), 'total des modules de facturation (les aides en négatif)'],
  ['intendance', 'remises', 'Remises de l’année', x => sommePubli(x, l => l.remise + l.bourse + l.maladie), 'stage, bourse, maladie'],
  ['intendance', 'mode_paiement', 'Mode de paiement', x => infosPaiement(x.e, new Map()).mode], ['intendance', 'tiers_payeur', 'Tiers payeur', x => tiersDe(x.e).nom],
  ['viesco', 'chambre', 'Chambre', x => vsco(x.e).Chambre || '', 'chambre à l’internat'], ['viesco', 'sortie_sans_cours', 'Sortie sans cours', x => (concerne(x.e, colAut('sortieSansCours')) ? ouiNon(x.e[colAut('sortieSansCours')]).toLowerCase() : 'non concerné'), 'autorisée ou non'],
  ['viesco', 'droit_image', 'Droit à l’image', x => ouiNon(x.e[colAut('image')]).toLowerCase()],
  ['examens', 'pieces_manquantes', 'Pièces manquantes du dossier scolaire', x => { const R = refDossier(); return bilanEleve(x.e, R.pieces.filter(p => peutVoirServiceDsc(servicePiece(R, p)))).manque.map(p => p.nom).join(', '); }],
  ['examens', 'examen', 'Examen', x => examenDeClasse(x.e[COL.classe]), 'examen préparé par la classe'], ['examens', 'date_limite_examen', 'Date limite d’inscription à l’examen', x => dateLimiteExamen(x.e[COL.classe])],
  ['examens', 'pieces_examen_manquantes', 'Pièces manquantes pour l’examen', x => bilanExamen(x.e).manque.map(p => p.nom).join(', ')],
  ['examens', 'dispense_eps', 'Dispense d’EPS', x => libDispense(dispenseEPS(x.e)) || 'non'],
  ['examens', 'amenagements', 'Aménagements accordés', x => [...new Set(amenagementsDe(x.e).filter(a => a.statut === 'accorde').flatMap(a => a.mesures || []))].join(', '), 'aménagements d’épreuve accordés', 'besoins'],
  ['document', 'etablissement', 'Établissement', x => x.V0.etablissement], ['document', 'ville', 'Ville', x => x.V0.ville], ['document', 'annee_scolaire', 'Année scolaire', x => x.V0.annee_scolaire],
  ['document', 'date', 'Date du jour', x => x.V0.date], ['document', 'date_longue', 'Date en toutes lettres', x => x.V0.date_longue], ['document', 'signataire_nom', 'Nom du signataire', x => x.c.d.signataireNom || ''],
  ['document', 'signataire_fonction', 'Fonction du signataire', x => x.c.d.signataireFonction || ''], ['document', 'signature', 'Signature des courriels', x => signatureMessagerie() || x.c.d.signataireFonction || ''],
  ['document', 'utilisateur', 'Ton nom', x => x.V0.utilisateur, 'la personne connectée'],
].map(([g, k, l, v, aide, prot]) => ({ g, k, l, v, aide: aide || '', ...(prot ? { prot } : {}) }));   // prot : famille protégée (alpha 0.73.3)
// Anciens noms, toujours compris : {salutation} = {appel} = {Civilité du destinataire}
const ALIAS_CHAMPS = { salutation: 'appel' };
// Champs qui suivent le document : un par module de facturation (montant de l'année pour l'élève) et un par colonne de tableau de travail (la cellule de l'élève)
const valeurPubliTab = (t, c, e) => { const v = (S.valeurs && S.valeurs.get(cleValeurTableau(t.id, e[COL.dossier], c.id)) || {}).valeur ?? '';
  return c.type === 'case' ? (v ? 'oui' : 'non') : c.type === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v.split('-').reverse().join('/') : String(v); };
function champsDynamiques() {
  const L = [];
  ((S.tarifs && S.tarifs.modules) || []).filter(m => (m.nom || '').trim()).forEach(m => { const id = m.id || m.nom;
    L.push({ g: 'intendance', k: `module:${id}`, l: `Module : ${m.nom.trim()}`, aide: estAide(m) ? 'aide de l’année pour l’élève (montant déduit)' : 'montant de l’année pour l’élève',
      v: x => { const t = pensionPubli(x).lignes.reduce((a, l) => a + ((l.modules || {})[id] || 0), 0); return t ? eur(Math.abs(t)) : ''; } }); });
  // informations lues dans le formulaire (alpha 0.72) et informations ajoutées (alpha 0.71), sauf santé et banque ; besoins particuliers et situation
  // familiale avec leur famille (prot) : vides pour un profil qui ne la lit pas (champsFormCourrier, protLibre)
  L.push(...champsFormCourrier());
  libresForm().map(x => ({ ...x, prot: protLibre(x) })).filter(x => partageable(x) && (x.libelle || '').trim()).forEach(x => L.push({ g: ({ familles: 'famille', scolarite: 'scolarite', vie: 'viesco' })[x.groupe] || 'eleve', k: `info:${x.id}`, l: x.libelle.trim(), ...(x.prot ? { prot: x.prot } : {}),
    aide: 'réponse du formulaire de la démarche', v: z => { const v = z.e[internInfo(x.id)]; return x.type === 'bool' ? ouiNon(v).toLowerCase() : x.type === 'date' ? date(v) : x.type === 'adresse' ? (adr(v) || {}).label || '' : texteForm(v); } }));
  (S.tableaux || []).filter(t => peutVoirTab(t)).forEach(t => (t.colonnes || []).filter(c => (c.nom || '').trim()).forEach(c =>
    L.push({ g: 'tableaux', k: `tab:${t.id}:${c.id}`, l: `${t.nom.trim()} › ${c.nom.trim()}`, sous: t.nom.trim(), aide: `colonne « ${c.nom.trim()} » du tableau « ${t.nom.trim()} » : la valeur de l’élève`, v: x => valeurPubliTab(t, c, x.e) })));
  return L;
}
// Index des champs (noms en clair, sans accents ni majuscules ; clés techniques), refait quand les tableaux ou les modules changent
const normJeton = s => norm(s).replace(/[’‘`]/g, '\'').replace(/\s+/g, ' ').trim();
// P84 : l'empreinte qui dit si l'index est à jour (droits, tableaux, modules, formulaire) est longue à calculer. Elle n'est plus recalculée pour
// chaque champ : pendant un même traitement synchrone (un texte à remplir, une vérification, les puces, toute une série de courriers), elle est
// calculée une fois puis l'index est tenu (avecIndexTenu). Rien ne peut changer pendant ce traitement, qui ne rend pas la main ; à sa fin
// (même sur une erreur), l'index n'est plus tenu et l'appel suivant recalcule l'empreinte.
let _indexChamps = { sig: null }, _indexTenu = 0;
const avecIndexTenu = f => { if (_indexTenu) return f(); indexChamps(); _indexTenu++; try { return f(); } finally { _indexTenu--; } };
function indexChamps() {
  if (_indexTenu) return _indexChamps;
  const sig = `${((S.tarifs && S.tarifs.modules) || []).map(m => `${m.id}:${m.nom}:${estAide(m)}`).join('|')}§${(S.tableaux || []).map(t => `${t.id}:${t.nom}:${(t.colonnes || []).map(c => `${c.id}=${c.nom}`).join(',')}`).join('|')}§${S.droits ? JSON.stringify(S.droits) : ''}§${libresForm().map(x => `${x.id}:${x.libelle}:${x.groupe}:${protLibre(x) || ''}`).join('|')}§${sigForm()}`;
  if (_indexChamps.sig === sig) return _indexChamps;
  const tous = [...CHAMPS_COURRIER, ...champsDynamiques()], parCle = new Map(tous.map(ch => [ch.k, ch])), parNom = new Map();
  tous.forEach(ch => { const n = normJeton(ch.l); if (!parNom.has(n)) parNom.set(n, ch); });
  Object.entries(ALIAS_CHAMPS).forEach(([a, k]) => parCle.set(a, parCle.get(k)));
  return (_indexChamps = { sig, tous, parCle, parNom });
}
const champDeJeton = j => { const I = indexChamps(), t = String(j || '').trim(); return I.parCle.get(t) || I.parNom.get(normJeton(t)) || null; };
const groupeDe = ch => GROUPES_CHAMPS.find(g => g[0] === ch.g) || null;
// domaine qui manque au profil pour ce champ : celui de sa famille protégée (prot), sinon celui de son groupe
const domaineChamp = ch => (ch.prot && !voitProtege(ch.prot) ? DOMAINE_PROT[ch.prot] : (groupeDe(ch) || [])[3]);
const champLisible = ch => { const g = groupeDe(ch); return (!ch.prot || voitProtege(ch.prot)) && (!g || !g[3] || niveau(g[3]) !== 'Aucun'); };
const RE_JETON = /\{([^{}\n]{1,90})\}/g;
const jetonsDuTexte = t => [...new Set([...String(t || '').matchAll(RE_JETON)].map(m => m[1]))];
const champsDuTexte = t => avecIndexTenu(() => [...new Map(jetonsDuTexte(t).map(champDeJeton).filter(Boolean).map(ch => [ch.k, ch])).values()]);
const textesCourrier = d => [...['corps', 'objet', 'titre', 'sujetMail'].map(k => d[k] || ''), corpsMailDe(d)].join('\n');
// Remplace chaque {champ} par sa valeur ; un nom inconnu reste tel quel (signalé sous le texte)
const remplirPubli = (t, V) => avecIndexTenu(() => String(t ?? '').replace(RE_JETON, (m, j) => { const ch = champDeJeton(j); return ch && ch.k in V ? String(V[ch.k] ?? '') : j in V ? String(V[j] ?? '') : m; }));
// Écrit les anciens noms techniques en clair : {eleve_prenom} → {Prénom de l’élève}
const textesEnClair = t => avecIndexTenu(() => String(t ?? '').replace(RE_JETON, (m, j) => { const ch = champDeJeton(j); return ch && normJeton(ch.l) !== normJeton(j) ? `{${ch.l}}` : m; }));
const SIGNATAIRE_DEFAUT = { signataireFonction: 'Le Proviseur', signataireNom: '' };
// P59 : le signataire saisi dans Modèles de documents › Réglages communs remplace ces valeurs de départ, et la fonction qui ouvre le certificat
// et l'attestation d'origine (« Le chef d’établissement soussigné »). Un courrier enregistré avec son signataire ou son texte garde les siens.
const signataireDefaut = () => { const sc = signataireCommun(); return { signataireFonction: sc.fonction || SIGNATAIRE_DEFAUT.signataireFonction, signataireNom: sc.nom || SIGNATAIRE_DEFAUT.signataireNom }; };
// (une fonction au féminin, « La Proviseure », « Mme la Directrice », s'accorde : « soussignée »)
const courrierOrigine = c => { const f = signataireCommun().fonction; return f && typeof c.corps === 'string' ? { ...c, corps: c.corps.replace(/^Le chef d’établissement soussigné/, `${f} soussigné${/^(la|mme|madame)(?![a-zà-ÿ])/i.test(f.trim()) ? 'e' : ''}`) } : c; };

// Courriers disponibles : modèles d'origine (éventuellement personnalisés) puis courriers créés
function courriersPublipostage() {
  const M = S.modeles || new Map(), L = COURRIERS_DEFAUT.map(c => { const cle = `courrier:${c.id}`, d = (M.get(cle) || {}).d || {};
    // un texte personnalisé avant l'alpha 0.69 garde son propre message de courriel
    const mailLettre = Object.keys(d).length && !('mailLettre' in d) ? !(d.corpsMail || '').trim() : undefined;
    return { cle, origine: true, perso: !!Object.keys(d).length, d: { ...signataireDefaut(), ...courrierOrigine(c), ...d, ...(mailLettre === undefined ? {} : { mailLettre }) } }; });
  [...M.entries()].filter(([k]) => /^courrier:perso-/.test(k)).sort((a, b) => a[1].id - b[1].id).forEach(([cle, v]) => L.push({ cle, origine: false, perso: true, d: { ...signataireDefaut(), type: 'lettre', destinataire: 'resps', ...v.d } }));
  return L.map(c => ({ ...c, nom: c.d.nom || 'Courrier' }));
}
// Destinataires d'un élève selon le choix (élève, responsable 1, chaque responsable)
function destinatairesPubli(e, mode) {
  const L = [], adrEleve = adresseLignes(e[COL.adresse]);
  if (mode === 'eleve') L.push({ e, qui: 'Élève', nom: `${civEleve(e)} ${maj(e[COL.nom])} ${e[COL.prenom] || ''}`.trim(), civ: civEleve(e), email: String(e[COL.email] || '').trim(), adresse: adrEleve || adresseLignes(e[RESP(1).adresse]) });
  else [1, 2, 3].forEach(n => { if (mode === 'resp1' && n > 1) return; const r = RESP(n); if (vide(e[r.nom]) && vide(e[r.prenom])) return;
    L.push({ e, qui: e[r.lien] || `Responsable ${n}`, nom: `${civResp(e[r.civilite])} ${maj(e[r.nom])} ${e[r.prenom] || ''}`.trim(), civ: civResp(e[r.civilite]), email: String(e[r.email] || '').trim(), adresse: adresseResp(e, n) || adrEleve }); });
  return L;
}
function varsPubli(c, dst, champs = null) { return avecIndexTenu(() => {
  const e = dst.e, x = { e, dst, c, f: e[COL.civilite] === 'Mme', V0: varsModele() }, V = { ...x.V0 };
  (champs || champsDuTexte(textesCourrier(c.d))).forEach(ch => { try { V[ch.k] = champLisible(ch) ? String(ch.v(x) ?? '') : ''; } catch (err) { V[ch.k] = ''; } });
  // toujours fournis à la mise en page (lieu et date, signature)
  ['ville', 'date_longue', 'signataire_nom', 'signataire_fonction'].forEach(k => { if (!(k in V)) V[k] = String(champDeJeton(k).v(x) ?? ''); });
  return V;
}); }
// Une page de courrier ; renvoie l'ordonnée de fin (pour réduire le texte s'il déborde)
// (P93 : V = valeurs du destinataire, calculées une fois par docCourriers et reprises à chaque essai de taille ; sinon calculées ici)
function pageCourrier(doc, c, dst, t = 11, M = { commun: communModeles() }, V = varsPubli(c, dst)) {
  const d = c.d, W = 210, mg = 18, larg = W - 2 * mg, droite = W - mg, k = t / 11;
  let y = enteteCourrier(doc, M);
  doc.setFont('times', 'normal'); doc.setFontSize(11); doc.setTextColor(20);
  if (d.type === 'lettre') {
    doc.text(pdfTexte(`${V.ville}, le ${V.date_longue}`), droite, 38, { align: 'right' });
    if (d.objet) { doc.setFont('times', 'bold'); doc.text('Objet :', mg, 50); doc.setFont('times', 'normal'); doc.text(pdfTexte(remplirPubli(d.objet, V)), mg + 15, 50); }
    doc.setFont('times', 'bold'); doc.setFontSize(12); let yy = 64;
    [dst.nom, ...String(dst.adresse || '').split('\n').filter(Boolean)].forEach(l => { doc.text(pdfTexte(l), 112, yy); yy += 5.4; });
    y = Math.max(96, yy + 12);
  } else {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(17); doc.setTextColor(...couleurModele(M)); doc.text(pdfTexte(remplirPubli(d.titre || d.nom, V)), W / 2, Math.max(y, 40) + 22, { align: 'center' });
    doc.setTextColor(20); y = Math.max(y, 40) + 40;
  }
  y = paragraphesPDF(doc, remplirPubli(d.corps, V), mg, y, larg, { taille: t, police: 'times', interligne: 1.35 });
  y += 10 * k; doc.setFont('times', 'normal'); doc.setFontSize(t);
  if (d.type !== 'lettre') { doc.text(pdfTexte(`Fait à ${V.ville}, le ${V.date_longue}`), droite, y, { align: 'right' }); y += 10 * k; }
  doc.setFont('helvetica', 'bolditalic'); doc.setFontSize(t);
  if (V.signataire_fonction) { doc.text(pdfTexte(V.signataire_fonction), droite, y, { align: 'right' }); y += 5.5; }
  if (V.signataire_nom) { doc.text(pdfTexte(V.signataire_nom), droite, y, { align: 'right' }); y += 5.5; }
  piedCourrier(doc, M);
  return y;
}
// ----- Page « Publipostage » (alpha 0.67) : comme les modèles de documents, la liste des courriers à gauche, les réglages au centre,
// l'aperçu réel à droite (le courrier du destinataire choisi, redessiné à chaque changement) ; brouillon, enregistrement et annulation -----
// P49 : « + Nouveau courrier » ouvre un brouillon gardé en mémoire (S.ppNouveau), ajouté à la liste du publipostage avec la mention
// « non enregistré ». Le modèle n'est créé dans Grist qu'au clic sur « Enregistrer le texte » ; abandonner le brouillon ne laisse rien.
// Le brouillon survit à un changement de page : au retour, il est toujours là, toujours signalé comme non enregistré.
const courriersAvecBrouillon = () => { const C = courriersPublipostage(), n = S.ppNouveau;
  if (n && !C.some(x => x.cle === n.cle)) C.push({ cle: n.cle, origine: false, perso: true, brouillon: true, d: n.d, nom: n.d.nom || 'Courrier' });
  return C; };
const estBrouillonPP = cle => !!S.ppNouveau && S.ppNouveau.cle === cle;
function listeCourriersHTML(C, cle) {
  const q = sansAccents(S.ppListeQ || ''), ok = x => !q || sansAccents(x.nom).includes(q);
  const groupe = (titre, L) => L.length ? `<h3 style="--c:${COULEURS_ESPACE.secretariat}">${esc(titre)}</h3>${L.map(x => `<button class="mod-item" data-pp-courrier="${esc(x.cle)}" aria-current="${x.cle === cle}" title="${esc(x.nom)}">
    <span class="mod-ico" aria-hidden="true">${x.d.type === 'lettre' ? '✉' : '▤'}</span><span class="mod-nom">${esc(x.nom)}${x.brouillon ? ' <em class="note" style="margin:0">(non enregistré)</em>' : ''}</span>${x.perso ? `<i class="mod-perso" title="${x.origine ? 'Texte personnalisé' : 'Courrier créé dans le widget'}"></i>` : ''}</button>`).join('')}` : '';
  return (groupe('Courriers d’origine', C.filter(x => x.origine && ok(x))) + groupe('Courriers créés', C.filter(x => !x.origine && ok(x)))) || '<p class="note" style="padding:0 12px">Aucun courrier ne correspond.</p>';
}
// Élèves de la sélection (filtres) et destinataires retenus (cases cochées)
function selectionPubli(mode) {
  const statut = S.ppStatut || 'inscrits', q = norm(S.ppQ || '').trim();
  S.ppExclus = S.ppExclus || new Set();
  const L = trierEleves(S.eleves.filter(e => (statut === 'inscrits' ? estInscrit(e) : statut === 'demissions' ? e[P.statut] === DEMISSION : e[P.statut] !== NON_VENU)
    && (!S.ppClasse || e[COL.classe] === S.ppClasse) && (!S.ppRegime || e[COL.regime] === S.ppRegime) && (!q || norm(`${e[COL.nom]} ${e[COL.prenom]}`).includes(q))));
  const choisis = L.filter(e => !S.ppExclus.has(e.id)), dests = choisis.flatMap(e => destinatairesPubli(e, mode));
  return { L, choisis, dests, sansAdr: dests.filter(x => !x.adresse).length, sansMail: dests.filter(x => !adresseMailSure(x.email)).length };   // adresse mal formée : comptée sans adresse (alpha 0.73.5)
}
// Destinataire d'exemple quand aucun élève n'est coché
const destExemplePubli = () => { const e = { id: -9999, [COL.dossier]: '000', [COL.nom]: 'EXEMPLE', [COL.prenom]: 'Camille', [COL.classe]: classesEx()[0], [COL.civilite]: 'Mme', [COL.regime]: 'Externe', [COL.naissance]: '2010-05-14' };
  return { e, qui: 'Élève', nom: 'Mme EXEMPLE Camille', civ: 'Mme', email: '', adresse: '1 rue de l’Exemple\n00000 VILLE', exemple: true }; };
const courrierPubli = () => { const c = courriersAvecBrouillon().find(x => x.cle === S.ppCourrier); return c && S.ppBrouillon && S.ppBrouillon.cle === c.cle ? { ...c, d: S.ppBrouillon.d, nom: S.ppBrouillon.d.nom || c.nom } : c; };
// Un courrier tient sur une page : le texte se réduit s'il déborde
// P93 : les valeurs d'un destinataire (dont sa pension) sont calculées une fois, les essais de taille se font dans un seul document d'essai
// (documentEssai) et la taille se cherche en moins d'essais (tailleQuiTient, par lettreAjustee, module 14 bis) ; P84 : l'index des champs est tenu pour toute la série
function docCourriers(c, dests, M) { return avecIndexTenu(() => {
  const doc = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' }), essai = documentEssai();
  dests.forEach((dst, i) => { const V = varsPubli(c, dst);
    if (i) doc.addPage(); lettreAjustee(doc, essai, [11, 10.5, 10, 9.5, 9, 8.5], (dd, t) => pageCourrier(dd, c, dst, t, M, V)); });
  return doc;
}); }
let _ppJeton = 0, _ppMinuterie = null;
function planifierApercuPP(delai = 350) { clearTimeout(_ppMinuterie); _ppMinuterie = setTimeout(rendreApercuPP, delai); }
async function rendreApercuPP() {
  const zone = $('#pp-pages'), info = $('#pp-apercu-qui'); if (!zone) return;
  const jeton = ++_ppJeton, c = courrierPubli(); if (!c) return;
  const { dests } = selectionPubli(S.ppDest || c.d.destinataire || 'eleve'), i = Math.min(S.ppApercu || 0, Math.max(dests.length - 1, 0)), dst = dests[i] || destExemplePubli();
  if (info) info.textContent = dst.exemple ? 'données d’exemple' : `${dst.nom}${dst.qui && dst.qui !== 'Élève' ? ` (${dst.qui})` : ''}`;
  if (!apercuPossible()) { zone.innerHTML = '<p class="note">Aperçu en direct indisponible ici : « PDF » donne les courriers.</p>'; return; }
  zone.classList.add('calcul');
  try {
    await chargerJsPDF(); const M = await modelePDF(c.cle), doc = await pdfAvecPolice(() => docCourriers(c, [dst], M));   // P120
    if (jeton !== _ppJeton) return;
    await pagesPDFDans(zone, doc.output('arraybuffer'), { max: 1, encore: () => jeton === _ppJeton, legende: () => dst.exemple ? 'Exemple' : `Courrier ${i + 1} sur ${dests.length}` });
  } catch (e) { if (jeton === _ppJeton) zone.innerHTML = `<p class="note">Aperçu impossible : ${esc(e.message)}.</p>`; }
  finally { if (jeton === _ppJeton) zone.classList.remove('calcul'); }
}
async function pdfPublipostage(c, dests) {
  if (!dests.length) return erreur('Aucun destinataire sélectionné.');
  try {
    etat('Préparation des courriers…'); await chargerJsPDF(); const M = await modelePDF(c.cle);
    (await pdfAvecPolice(() => docCourriers(c, dests, M))).save(   // P120 : refait avec la police complète si un texte en a besoin
      `${nomDeFichier(`${c.nom} ${dests.length > 1 ? `${dests.length} courriers` : dests[0].nom}`)}.pdf`);
    etat(`${dests.length} courrier${dests.length > 1 ? 's' : ''} édité${dests.length > 1 ? 's' : ''}`);
  } catch (err) { etat(''); erreur(`Édition impossible : ${err.message}`); }
}
// ----- Puces des champs : un groupe par service (ou la recherche dans tous) ; un clic écrit le champ en clair, {Prénom de l’élève} ;
// au survol, l'explication et la valeur pour le destinataire de l'aperçu -----
const libelleDomaine = d => (DOMAINES.find(x => x[0] === d) || [d, d])[1];
const destApercuPP = () => { const c = courrierPubli(); if (!c) return destExemplePubli(); const { dests } = selectionPubli(S.ppDest || c.d.destinataire || 'eleve'); return dests[Math.min(S.ppApercu || 0, Math.max(dests.length - 1, 0))] || destExemplePubli(); };
function pucesChampsHTML() { return avecIndexTenu(pucesChampsTenues); }
function pucesChampsTenues() {
  const q = normJeton(S.ppChampQ || ''), g = S.ppGroupe || 'eleve', c = courrierPubli(), dst = destApercuPP(), I = indexChamps();
  const L = I.tous.filter(ch => (q ? normJeton(`${ch.l} ${ch.aide} ${(groupeDe(ch) || [])[1] || ''}`).includes(q) : ch.g === g));
  let V = {}; try { V = c ? varsPubli(c, dst, L.filter(champLisible)) : {}; } catch (e) { /* exemple indisponible */ }
  if (!L.length) return `<span class="note" style="margin:0">${q ? 'Aucune information ne correspond.' : g === 'tableaux' ? 'Aucun tableau de travail avec des colonnes à remplir (ou ton profil ne les ouvre pas).' : 'Aucune information.'}</span>`;
  let sous = '';
  return L.map(ch => { const G = groupeDe(ch), ok = champLisible(ch), val = V[ch.k];
    const t = `{${ch.l}}${ch.aide ? ` : ${ch.aide}` : ''}${ok ? `\nPour ce destinataire : ${val ? String(val).slice(0, 160) : '(vide)'}` : `\nRéservé aux profils qui ont le droit « ${libelleDomaine(domaineChamp(ch))} »`}`;
    const titre = !q && ch.sous && ch.sous !== sous ? `<span class="pp-sous-groupe">${esc((sous = ch.sous))}</span>` : '';
    return `${titre}<button type="button" class="puce-var puce-champ${ok ? '' : ' hors-droits'}" data-var="${esc(ch.l)}" style="--c:${G[2]}" ${ok ? '' : 'aria-disabled="true"'} title="${esc(t)}">${q ? '<i aria-hidden="true"></i>' : ''}${esc(ch.sous && !q ? ch.l.slice(ch.sous.length + 3) : ch.l)}</button>`; }).join('');
}
function champsPubliHTML(cible) {
  const g = S.ppGroupe || 'eleve', q = !!S.ppChampQ;
  return `<div class="pp-champs" data-pp-champs="${cible}">
    <div class="pp-champs-tete"><span class="lbl">Insérer une information</span><input type="search" class="pp-champ-q" value="${esc(S.ppChampQ || '')}" placeholder="Chercher : pension, classe, responsable…" aria-label="Chercher une information à insérer"></div>
    <div class="pp-groupes" role="tablist" aria-label="Informations par service">${GROUPES_CHAMPS.map(([k, l, c, d]) => `<button type="button" role="tab" data-pp-groupe="${k}" aria-selected="${!q && g === k}" style="--c:${c}"${d && niveau(d) === 'Aucun' ? ' class="hors-droits" title="Ton profil n’ouvre pas ces informations : elles resteraient vides"' : ''}><i aria-hidden="true"></i>${esc(l)}</button>`).join('')}</div>
    <div class="pp-puces">${pucesChampsHTML()}</div>
    <p class="note" style="margin:4px 0 0">Un clic écrit l’information à l’endroit du curseur, entre accolades : <code>{Prénom de l’élève}</code>. Dans le courrier, elle est remplacée par la valeur de chaque destinataire (au survol : l’explication et la valeur de l’aperçu). Tu peux aussi l’écrire toi-même. <code>**deux étoiles**</code> : gras ; une ligne qui commence par <code>- </code> : puce.</p></div>`;
}
// Vérification des champs d'un texte : inconnus (faute de frappe : proposition), anciens noms techniques, informations que le profil ne lit pas
const distanceTexte = (a, b) => { const m = a.length, n = b.length, D = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 1; j <= n; j++) D[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return D[m][n]; };
const procheChamp = j => { const n = normJeton(j), I = indexChamps();
  const L = I.tous.flatMap(ch => [[ch, distanceTexte(n, normJeton(ch.l))], [ch, distanceTexte(n, ch.k)]]).sort((a, b) => a[1] - b[1]);
  return L[0] && L[0][1] <= Math.max(2, Math.floor(n.length / 3)) ? L[0][0] : null; };
function verifChampsHTML(texte) { return avecIndexTenu(() => verifChampsTenue(texte)); }
function verifChampsTenue(texte) {
  const items = [], anciens = [];
  jetonsDuTexte(texte).forEach(j => { const ch = champDeJeton(j);
    if (!ch) { const pr = procheChamp(j); items.push(`<li class="pp-inconnu">Champ inconnu : <code>{${esc(j)}}</code>, il resterait tel quel dans le courrier.${pr ? ` Vouliez-vous dire <code>{${esc(pr.l)}}</code> ? <button type="button" class="lien-bouton" data-pp-remplacer="${esc(j)}" data-pp-par="${esc(pr.l)}">Corriger</button>` : ' Choisis l’information dans la liste ci-dessous.'}</li>`); return; }
    if (normJeton(ch.l) !== normJeton(j)) anciens.push(j);
    if (!champLisible(ch)) items.push(`<li>« ${esc(ch.l)} » : ton profil n’ouvre pas les informations « ${esc(libelleDomaine(domaineChamp(ch)))} », ce champ resterait vide.</li>`); });
  if (anciens.length) items.unshift(`<li>Ce texte utilise ${anciens.length > 1 ? `${anciens.length} anciens noms de champs` : 'un ancien nom de champ'} (${anciens.slice(0, 4).map(j => `<code>{${esc(j)}}</code>`).join(', ')}${anciens.length > 4 ? '…' : ''}) : ${anciens.length > 1 ? 'ils fonctionnent' : 'il fonctionne'} toujours. <button type="button" class="lien-bouton" data-pp-clair>Les écrire en clair</button></li>`);
  return items.length ? `<ul class="pp-verif-liste">${items.join('')}</ul>` : '';
}
function vuePublipostage() {
  const C = courriersAvecBrouillon(), c0 = C.find(x => x.cle === S.ppCourrier) || C[0]; S.ppCourrier = c0.cle;
  // un brouillon de nouveau courrier (P49) est toujours « à enregistrer » ; sa saisie est gardée dans S.ppNouveau
  if (!S.ppBrouillon || S.ppBrouillon.cle !== c0.cle) { S.ppBrouillon = { cle: c0.cle, d: c0.brouillon ? c0.d : cloner(c0.d) }; S.ppModifie = !!c0.brouillon; }
  if (c0.brouillon) S.ppModifie = true;
  const c = courrierPubli(), d = c.d, peut = peutModifierModeles(), dis = peut ? '' : 'disabled', mode = S.ppDest || d.destinataire || 'eleve';
  const classes = classesPresentes(S.eleves), statut = S.ppStatut || 'inscrits';
  const { L, choisis, dests, sansAdr, sansMail } = selectionPubli(mode);
  const bloc = (id, titre, sous, corps, ouvert) => `<details class="mod-bloc" data-bloc="${id}" ${(S.ppBlocs || {})[id] ?? ouvert ? 'open' : ''}><summary><strong>${esc(titre)}</strong><span class="note" id="pp-sous-${id}">${sous}</span></summary><div class="mod-bloc-corps">${corps}</div></details>`;
  const ligne = (k, l) => `<label class="champ"><div class="lbl">${esc(l)}</div><input type="text" data-pp="${k}" value="${esc(d[k] || '')}" ${dis} style="width:100%"></label>`;
  const zone = (k, l, rows) => `<label class="champ" style="display:block;margin-top:10px"><div class="lbl">${esc(l)}</div><textarea data-pp="${k}" rows="${rows}" ${dis} style="width:100%">${esc(d[k] || '')}</textarea></label>`;
  const compte = `${choisis.length} élève${choisis.length > 1 ? 's' : ''} coché${choisis.length > 1 ? 's' : ''} · <strong>${dests.length} destinataire${dests.length > 1 ? 's' : ''}</strong>${sansMail ? ` · ${sansMail} sans adresse mail` : ''}${d.type === 'lettre' && sansAdr ? ` · ${sansAdr} sans adresse postale` : ''}`;
  const blocDest = `<div class="seg" role="radiogroup" data-pp-seg="dest" style="margin-bottom:8px">${DEST_PUBLI.map(([v, l]) => `<button type="button" role="radio" data-v="${v}" aria-checked="${mode === v}"><span>${esc(l)}</span></button>`).join('')}</div>
    <div class="actions">
      <select id="pp-statut" aria-label="Élèves">${[['inscrits', 'Élèves inscrits'], ['demissions', 'Démissionnaires'], ['tous', 'Tous (sauf non venus)']].map(([v, l]) => `<option value="${v}" ${statut === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <select id="pp-classe" aria-label="Classe"><option value="">Toutes les classes</option>${classes.map(x => `<option value="${esc(x)}" ${x === S.ppClasse ? 'selected' : ''}>${esc(courtClasse(x))}</option>`).join('')}</select>
      <select id="pp-regime" aria-label="Régime"><option value="">Tous les régimes</option>${listeRegimes().map(x => `<option ${x === S.ppRegime ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
      <input type="search" id="pp-q" value="${esc(S.ppQ || '')}" placeholder="Rechercher un élève" style="flex:1;min-width:160px"></div>
    <div class="conteneur-table" style="max-height:360px;margin-top:10px"><table class="travail sans-tri"><thead><tr><th><input type="checkbox" id="pp-tout" ${choisis.length === L.length && L.length ? 'checked' : ''} aria-label="Tout cocher"></th><th>Élève</th><th>Classe</th><th>Destinataire(s)</th></tr></thead>
      <tbody>${L.map(e => { const ds = destinatairesPubli(e, mode);
        return `<tr><td><input type="checkbox" data-pp-el="${idSur(e.id)}" ${S.ppExclus.has(e.id) ? '' : 'checked'}></td><td class="s"><strong>${esc(maj(e[COL.nom]))}</strong> ${esc(e[COL.prenom] || '')}</td><td class="s">${esc(courtClasse(e[COL.classe] || ''))}</td>
          <td class="s" style="white-space:normal">${ds.map(x => `${esc(x.nom)} <span class="note" style="margin:0">${x.email ? `${esc(x.email)}${adresseMailSure(x.email) ? '' : ' <span style="color:var(--rouge)">(adresse non valable : pas de courriel)</span>'}` : '<span style="color:var(--rouge)">pas d’adresse mail</span>'}${!x.adresse && d.type === 'lettre' ? ' · <span style="color:var(--rouge)">pas d’adresse postale</span>' : ''}</span>`).join('<br>') || '<span class="note" style="margin:0">aucun responsable renseigné</span>'}</td></tr>`; }).join('')
        || '<tr><td colspan="4" class="vide">Aucun élève.</td></tr>'}</tbody></table></div>
    <p class="note" id="pp-compte">${compte}</p>`;
  const blocTexte = `<div class="grille" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)">${ligne('nom', 'Nom du courrier')}
      <label class="champ"><div class="lbl">Destinataire par défaut</div><select data-pp="destinataire" ${dis}>${DEST_PUBLI.map(([v, l]) => `<option value="${v}" ${d.destinataire === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label></div>
    <div class="mod-reglage" style="margin-top:8px"><span class="lbl">Présentation</span><div class="seg" role="radiogroup" data-pp-seg="type">${[['attestation', 'Attestation : titre centré, « Fait à… »'], ['lettre', 'Lettre : adresse du destinataire, objet']].map(([v, l]) => `<button type="button" role="radio" data-v="${v}" aria-checked="${d.type === v}" ${dis}><span>${esc(l)}</span></button>`).join('')}</div></div>
    <div class="grille" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,1fr);margin-top:6px">${d.type === 'lettre' ? ligne('objet', 'Objet') : ligne('titre', 'Titre')}${ligne('signataireFonction', 'Signataire : fonction')}${ligne('signataireNom', 'Signataire : nom')}</div>
    ${zone('corps', 'Texte de la lettre', 12)}<div class="pp-verif" data-pp-verif="corps">${verifChampsHTML(`${d.corps || ''}\n${d.objet || ''}\n${d.titre || ''}`)}</div>${peut ? champsPubliHTML('corps') : ''}`;
  const blocMail = `<p class="note pp-explique">Ce que reçoit la famille quand tu passes par « Courriels » (${webmailActif() ? `${formesWebmail().defaut ? 'Mél' : esc(formesWebmail().nom)} ou ta messagerie` : 'ta messagerie'}) : un objet et un message. La lettre, elle, est le PDF : joins-la au courriel si besoin.</p>
    <label class="pp-mail-lettre"><input type="checkbox" id="pp-mail-lettre" ${d.mailLettre ? 'checked' : ''} ${dis}> Le message reprend le texte de la lettre (sans la mise en forme), suivi de la signature des courriels</label>
    ${ligne('sujetMail', 'Objet du courriel')}${!d.sujetMail ? `<p class="note" style="margin:2px 0 0">Vide : l’objet du courriel reprend ${d.type === 'lettre' ? 'l’objet' : 'le titre'} de la lettre.</p>` : ''}
    ${d.mailLettre ? '<p class="note" style="margin:8px 0 0">Message : le texte de la lettre, tel qu’il est écrit dans le bloc « Lettre (PDF) ». Décoche la case pour écrire un message différent (par exemple « Veuillez trouver ci-joint… »).</p><div class="pp-verif" data-pp-verif="corpsMail"></div>'
      : `${zone('corpsMail', 'Message du courriel', 7)}<div class="pp-verif" data-pp-verif="corpsMail">${verifChampsHTML(`${d.corpsMail || ''}\n${d.sujetMail || ''}`)}</div>${peut ? champsPubliHTML('corpsMail') : ''}`}`;
  const n = dests.length, nm = n - sansMail, i = Math.min(S.ppApercu || 0, Math.max(n - 1, 0)); S.ppApercu = i;
  $('#vue').innerHTML = `<div class="page page-modeles" style="max-width:none">
    <div class="actions" style="margin-bottom:4px"><h1 style="margin:0">Publipostage</h1><span style="flex:1"></span>${peutVoir('modeles') ? '<button class="bouton second" id="pp-modeles">Tous les modèles de documents</button>' : ''}</div>
    <p class="intro" style="margin-top:4px">Choisis un courrier à gauche, coche les destinataires, ajuste le texte si besoin : l’aperçu, à droite, montre le vrai courrier de chaque destinataire. Puis édite les PDF (une page par destinataire) ou prépare les courriels.</p>
    ${!peut ? '<p class="note">Consultation seule pour les textes : seuls le secrétariat, la discipline et l’administration (en modification) peuvent les changer.</p>' : ''}
    <div class="mod-plan">
      <aside class="mod-liste"><input type="search" id="pp-liste-q" placeholder="Chercher un courrier…" value="${esc(S.ppListeQ || '')}" aria-label="Chercher un courrier"><nav id="pp-nav">${listeCourriersHTML(C, c.cle)}</nav>
        ${peut ? '<div style="padding:10px 12px"><button class="bouton second petit" id="pp-nouveau" style="width:100%">+ Nouveau courrier</button></div>' : ''}</aside>
      <section class="mod-edition">
        <header class="mod-tete" style="--c:${COULEURS_ESPACE.secretariat}">
          <div><p class="mod-service">Secrétariat · publipostage</p><h2>${esc(c.nom)}</h2><p class="note" style="margin:2px 0 0">${d.type === 'lettre' ? 'Lettre' : 'Attestation'} · ${c.origine ? (c.perso ? '<span class="statut-pastille corrige">texte personnalisé</span>' : 'texte d’origine') : c.brouillon ? '<strong style="color:var(--ocre)">brouillon non enregistré : « Enregistrer le texte » crée le courrier</strong>' : 'courrier créé dans le widget'}</p></div>
          ${peut && c.brouillon ? '<div class="actions"><button class="bouton second" id="pp-abandonner">Abandonner ce brouillon</button></div>' : peut ? `<div class="actions"><button class="bouton second" id="pp-dupliquer">Dupliquer</button>
            ${c.origine ? (c.perso ? `<button class="bouton second" id="pp-origine">${S.ppConf ? 'Confirmer : revenir au texte d’origine' : 'Rétablir le texte d’origine'}</button>` : '') : `<button class="bouton second danger" id="pp-supprimer">${S.ppConf ? 'Confirmer la suppression' : 'Supprimer ce courrier'}</button>`}</div>` : ''}</header>
        <div class="mod-corps">
          <div class="mod-reglages">
            ${bloc('dest', 'Destinataires', compte, blocDest, true)}
            ${bloc('texte', 'Lettre (PDF)', 'le courrier imprimé ou joint : présentation, titre ou objet, signataire, texte', blocTexte, false)}
            ${bloc('mail', 'Courriel', d.mailLettre ? 'envoyé par « Courriels » : reprend le texte de la lettre' : 'envoyé par « Courriels » : son objet et son propre message', blocMail, false)}
          </div>
          <div class="mod-apercu">
            <div class="mod-apercu-tete"><strong>Aperçu</strong><span class="note" id="pp-apercu-qui" style="margin:0"></span>
              <span class="pp-nav-apercu" style="margin-left:auto"><button class="bouton second petit" id="pp-prec" ${i > 0 ? '' : 'disabled'} aria-label="Destinataire précédent">◀</button>
              <span class="note" id="pp-rang" style="margin:0 6px">${n ? `${i + 1} / ${n}` : 'exemple'}</span><button class="bouton second petit" id="pp-suiv" ${i < n - 1 ? '' : 'disabled'} aria-label="Destinataire suivant">▶</button></span></div>
            <div id="pp-pages" class="mod-pages"><p class="note">Préparation de l’aperçu…</p></div></div>
        </div>
        <footer class="mod-pied">
          ${peut ? `<button class="bouton second" id="pp-enregistrer" ${S.ppModifie ? '' : 'disabled'}>Enregistrer le texte</button>${c.brouillon ? '' : `<button class="bouton second" id="pp-annuler" ${S.ppModifie ? '' : 'disabled'}>Annuler les changements</button>`}
            <span id="pp-etat" class="note" style="margin:0;color:var(--ocre)">${c.brouillon ? 'Brouillon non enregistré' : S.ppModifie ? 'Modifications non enregistrées' : ''}</span>` : ''}
          <span style="flex:1"></span>
          <button class="bouton" id="pp-pdf" ${n ? '' : 'disabled'}>PDF : ${n} courrier${n > 1 ? 's' : ''}</button>
          <button class="bouton" id="pp-mails" ${nm ? '' : 'disabled'}>Courriels (${nm})</button>
          <button class="bouton second" id="pp-liste">Liste (PDF)</button><button class="bouton second" id="pp-csv">CSV</button></footer>
      </section>
    </div>
    ${S.ppMail ? modaleMailsPubli(c, dests.filter(x => adresseMailSure(x.email))) : ''}</div>`;
  brancherPublipostage(c, peut);
  planifierApercuPP(60);
}
function brancherPublipostage(c, peut) {
  const v = $('#vue'), re = () => vuePublipostage(), d = () => S.ppBrouillon.d;
  const sel = () => selectionPubli(S.ppDest || d().destinataire || 'eleve');
  const modifie = () => { S.ppModifie = true; const e = $('#pp-etat'); if (e) e.textContent = 'Modifications non enregistrées'; ['#pp-enregistrer', '#pp-annuler'].forEach(id => { if ($(id)) $(id).disabled = false; }); planifierApercuPP(); };
  // Changer de courrier : une modification non enregistrée demande un second clic
  const ouvrir = cle => { if (cle === c.cle && estBrouillonPP(cle)) return;
    if (S.ppModifie && S.ppQuitter !== cle) { S.ppQuitter = cle; const e = $('#pp-etat'); if (e) e.textContent = estBrouillonPP(c.cle) ? 'Brouillon non enregistré : clique à nouveau sur le courrier pour abandonner le brouillon, ou enregistre.' : 'Modifications non enregistrées : clique à nouveau sur le courrier pour les abandonner, ou enregistre.'; return; }
    if (estBrouillonPP(c.cle)) S.ppNouveau = null;   // quitter le brouillon au second clic, c'est l'abandonner : rien n'a été créé
    S.ppQuitter = null; S.ppCourrier = cle; S.ppBrouillon = null; S.ppDest = null; S.ppConf = false; S.ppApercu = 0; re(); };
  const nav = () => v.querySelectorAll('[data-pp-courrier]').forEach(b => b.addEventListener('click', () => ouvrir(b.dataset.ppCourrier)));
  nav();
  $('#pp-liste-q').addEventListener('input', ev => { S.ppListeQ = ev.target.value; $('#pp-nav').innerHTML = listeCourriersHTML(courriersAvecBrouillon(), c.cle); nav(); });
  if ($('#pp-modeles')) $('#pp-modeles').addEventListener('click', () => { S.modOuvert = null; S.modOnglet = 'documents'; aller('modeles'); });
  v.querySelectorAll('details.mod-bloc').forEach(dt => dt.addEventListener('toggle', () => { (S.ppBlocs ??= {})[dt.dataset.bloc] = dt.open; }));
  // Destinataires : le choix et les filtres redessinent la page ; cocher un élève met seulement à jour les compteurs et l'aperçu
  v.querySelectorAll('[data-pp-seg="dest"] [data-v]').forEach(b => b.addEventListener('click', () => { S.ppDest = b.dataset.v; S.ppApercu = 0; re(); }));
  [['#pp-statut', 'ppStatut'], ['#pp-classe', 'ppClasse'], ['#pp-regime', 'ppRegime']].forEach(([id, k]) => $(id).addEventListener('change', ev => { S[k] = ev.target.value; S.ppApercu = 0; re(); }));
  rechercheVive('#pp-q', x => { S.ppQ = x; S.ppApercu = 0; }, re);
  const majSelection = () => {
    const { L, choisis, dests, sansAdr, sansMail } = sel(), n = dests.length, nm = n - sansMail;
    S.ppApercu = Math.min(S.ppApercu || 0, Math.max(n - 1, 0));
    const t = `${choisis.length} élève${choisis.length > 1 ? 's' : ''} coché${choisis.length > 1 ? 's' : ''} · <strong>${n} destinataire${n > 1 ? 's' : ''}</strong>${sansMail ? ` · ${sansMail} sans adresse mail` : ''}${d().type === 'lettre' && sansAdr ? ` · ${sansAdr} sans adresse postale` : ''}`;
    ['#pp-compte', '#pp-sous-dest'].forEach(id => { if ($(id)) $(id).innerHTML = t; });
    $('#pp-tout').checked = choisis.length === L.length && L.length > 0;
    $('#pp-pdf').disabled = !n; $('#pp-pdf').textContent = `PDF : ${n} courrier${n > 1 ? 's' : ''}`; $('#pp-mails').disabled = !nm; $('#pp-mails').textContent = `Courriels (${nm})`;
    $('#pp-rang').textContent = n ? `${S.ppApercu + 1} / ${n}` : 'exemple'; $('#pp-prec').disabled = S.ppApercu <= 0; $('#pp-suiv').disabled = S.ppApercu >= n - 1;
    planifierApercuPP(200); majPuces();
  };
  $('#pp-tout').addEventListener('change', ev => { sel().L.forEach(e => ev.target.checked ? S.ppExclus.delete(e.id) : S.ppExclus.add(e.id)); v.querySelectorAll('[data-pp-el]').forEach(cb => { cb.checked = ev.target.checked; }); majSelection(); });
  v.querySelectorAll('[data-pp-el]').forEach(cb => cb.addEventListener('change', () => { const id = Number(cb.dataset.ppEl); cb.checked ? S.ppExclus.delete(id) : S.ppExclus.add(id); majSelection(); }));
  $('#pp-prec').addEventListener('click', () => { S.ppApercu = Math.max(0, (S.ppApercu || 0) - 1); majSelection(); });
  $('#pp-suiv').addEventListener('click', () => { S.ppApercu = (S.ppApercu || 0) + 1; majSelection(); });
  // Texte : le brouillon suit la frappe, l'aperçu aussi ; les champs {…} s'insèrent à l'endroit du curseur
  v.querySelectorAll('[data-pp]').forEach(el => { el.addEventListener('input', () => { d()[el.dataset.pp] = el.value; modifie(); }); el.addEventListener('change', () => { d()[el.dataset.pp] = el.value; modifie(); }); el.addEventListener('focus', () => { S._ppChamp = el; }); });
  v.querySelectorAll('[data-pp-seg="type"] [data-v]').forEach(b => b.addEventListener('click', () => { if (!peut) return; d().type = b.dataset.v; S.ppModifie = true; (S.ppBlocs ??= {}).texte = true; re(); }));
  // Puces : groupe ou recherche (seules les puces sont redessinées), insertion à l'endroit du curseur ; vérification des champs au fil de la frappe
  const verifier = () => v.querySelectorAll('[data-pp-verif]').forEach(z => { const k = z.dataset.ppVerif;
    z.innerHTML = verifChampsHTML(k === 'corps' ? `${d().corps || ''}\n${d().objet || ''}\n${d().titre || ''}` : `${d().mailLettre ? '' : d().corpsMail || ''}\n${d().sujetMail || ''}`); });
  const majPuces = () => v.querySelectorAll('.pp-champs').forEach(z => { z.querySelector('.pp-puces').innerHTML = pucesChampsHTML();
    z.querySelectorAll('[data-pp-groupe]').forEach(b => b.setAttribute('aria-selected', !S.ppChampQ && b.dataset.ppGroupe === (S.ppGroupe || 'eleve'))); });
  v.querySelectorAll('[data-pp-groupe]').forEach(b => b.addEventListener('click', () => { S.ppGroupe = b.dataset.ppGroupe; S.ppChampQ = ''; v.querySelectorAll('.pp-champ-q').forEach(i => { i.value = ''; }); majPuces(); }));
  v.querySelectorAll('.pp-champ-q').forEach(i => i.addEventListener('input', () => { S.ppChampQ = i.value; v.querySelectorAll('.pp-champ-q').forEach(j => { if (j !== i) j.value = i.value; }); majPuces(); }));
  v.querySelectorAll('.pp-champs').forEach(z => { z.addEventListener('mousedown', ev => { if (ev.target.closest('[data-var]')) ev.preventDefault(); });
    z.addEventListener('click', ev => { const b = ev.target.closest('[data-var]'); if (!b || !peut || b.getAttribute('aria-disabled') === 'true') return;
      const bloc = b.closest('.mod-bloc'), el = S._ppChamp && document.body.contains(S._ppChamp) && bloc && bloc.contains(S._ppChamp) ? S._ppChamp : bloc && bloc.querySelector('textarea[data-pp]'); if (!el) return;
      const t = `{${b.dataset.var}}`, a = el.selectionStart ?? el.value.length, zz = el.selectionEnd ?? a;
      el.value = el.value.slice(0, a) + t + el.value.slice(zz); el.focus(); try { el.setSelectionRange(a + t.length, a + t.length); } catch (e) { /* ignoré */ } d()[el.dataset.pp] = el.value; modifie(); verifier(); }); });
  v.querySelectorAll('[data-pp]').forEach(el => el.addEventListener('input', verifier));
  const CHAMPS_TEXTE = ['corps', 'objet', 'titre', 'sujetMail', 'corpsMail'], reecrire = (f, msg) => { CHAMPS_TEXTE.forEach(k => { if (!d()[k]) return; const nv = f(d()[k]); if (nv === d()[k]) return; d()[k] = nv; const el = v.querySelector(`[data-pp="${k}"]`); if (el) el.value = nv; }); modifie(); verifier(); etat(msg); };
  v.querySelectorAll('[data-pp-verif]').forEach(z => z.addEventListener('click', ev => { if (!peut || !ev.target.closest) return;
    const b = ev.target.closest('[data-pp-remplacer]'); if (b) { const de = b.dataset.ppRemplacer, vers = b.dataset.ppPar; return reecrire(t => t.split(`{${de}}`).join(`{${vers}}`), `{${de}} remplacé par {${vers}} : enregistre le texte pour garder la correction`); }
    if (ev.target.closest('[data-pp-clair]')) reecrire(textesEnClair, 'Champs écrits en clair : enregistre le texte pour garder la correction'); }));
  if ($('#pp-mail-lettre')) $('#pp-mail-lettre').addEventListener('change', ev => { d().mailLettre = ev.target.checked; modifie(); (S.ppBlocs ??= {}).mail = true; re(); });
  // Enregistrer, annuler, dupliquer, créer, rétablir, supprimer
  const sauver = async (cle, o, msg) => { try { const x = { ...o }; delete x.id; await enregistrerModele(cle, x, x.nom); if (estBrouillonPP(cle)) S.ppNouveau = null; S.ppCourrier = cle; S.ppBrouillon = null; S.ppModifie = false; S.ppConf = false; etat(msg); re(); }
    catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); } };
  if ($('#pp-enregistrer')) $('#pp-enregistrer').addEventListener('click', () => { if (!(d().nom || '').trim()) return erreur('Donne un nom au courrier.'); sauver(c.cle, d(), `Courrier « ${d().nom} » enregistré`); });
  if ($('#pp-annuler')) $('#pp-annuler').addEventListener('click', () => { S.ppBrouillon = null; S.ppModifie = false; S.ppQuitter = null; re(); });
  if ($('#pp-dupliquer')) $('#pp-dupliquer').addEventListener('click', () => sauver(`courrier:perso-${Date.now()}`, { ...d(), nom: `${d().nom || c.nom} (copie)` }, 'Courrier dupliqué'));
  // P49 : rien n'est écrit dans Grist ici ; le courrier n'est créé qu'à « Enregistrer le texte ». Un seul brouillon à la fois.
  if ($('#pp-nouveau')) $('#pp-nouveau').addEventListener('click', () => {
    if (estBrouillonPP(c.cle)) return etat('Ce brouillon n’est pas encore enregistré : écris son texte, puis « Enregistrer le texte ».');
    if (S.ppModifie && S.ppQuitter !== '+nouveau') { S.ppQuitter = '+nouveau'; const e = $('#pp-etat'); if (e) e.textContent = 'Modifications non enregistrées : clique à nouveau sur « + Nouveau courrier » pour les abandonner, ou enregistre.'; return; }
    if (!S.ppNouveau) S.ppNouveau = { cle: `courrier:perso-${Date.now()}`, d: { ...signataireDefaut(), type: 'lettre', destinataire: 'resps', ...cloner(COURRIERS_DEFAUT[2]), nom: 'Nouveau courrier', objet: '' } };
    (S.ppBlocs ??= {}).texte = true; S.ppQuitter = null; S.ppCourrier = S.ppNouveau.cle; S.ppBrouillon = null; S.ppDest = null; S.ppConf = false; S.ppApercu = 0;
    etat('Nouveau courrier : écris son texte, puis « Enregistrer le texte » pour le créer'); re(); });
  if ($('#pp-abandonner')) $('#pp-abandonner').addEventListener('click', () => { S.ppNouveau = null; S.ppCourrier = null; S.ppBrouillon = null; S.ppModifie = false; S.ppQuitter = null; etat('Brouillon abandonné : rien n’a été créé'); re(); });
  if ($('#pp-origine')) $('#pp-origine').addEventListener('click', async () => { if (!S.ppConf) { S.ppConf = true; return re(); }
    try { await supprimerModele(c.cle); S.ppConf = false; S.ppBrouillon = null; S.ppModifie = false; etat('Texte d’origine rétabli'); re(); } catch (err) { erreur('Action impossible : ' + err.message); } });
  if ($('#pp-supprimer')) $('#pp-supprimer').addEventListener('click', async () => { if (!S.ppConf) { S.ppConf = true; return re(); }
    try { await supprimerModele(c.cle); S.ppConf = false; S.ppCourrier = null; S.ppBrouillon = null; S.ppModifie = false; etat('Courrier supprimé'); re(); } catch (err) { erreur('Action impossible : ' + err.message); } });
  // Sorties : PDF, courriels, liste et CSV des destinataires (le texte affiché, même non enregistré)
  $('#pp-pdf').addEventListener('click', () => pdfPublipostage(courrierPubli(), sel().dests));
  $('#pp-mails').addEventListener('click', () => { S.ppMail = { mode: 'individuel' }; re(); });
  $('#pp-liste').addEventListener('click', () => { const { dests, choisis } = sel(); exporterPDF({ modele: 'publipostage-liste', nom: `Destinataires ${c.nom}`, titre: `${c.nom} · destinataires`, paysage: true,
    sousTitre: `${dests.length} destinataires · ${choisis.length} élèves${S.ppClasse ? ` · ${courtClasse(S.ppClasse)}` : ''}`,
    sections: [{ entetes: ['Destinataire', 'Qualité', 'Élève', 'Classe', 'Adresse', 'Courriel'], lignes: dests.map(x => [x.nom, x.qui, `${maj(x.e[COL.nom])} ${x.e[COL.prenom] || ''}`, courtClasse(x.e[COL.classe] || ''), String(x.adresse || '').replace(/\n/g, ', '), x.email]),
      largeurs: { 0: 48, 1: 30, 2: 44, 3: 22 } }] }); });
  $('#pp-csv').addEventListener('click', () => telechargerCSV(nomDeFichier(`Publipostage_${c.nom}`), ['Destinataire', 'Qualité', 'Formule d’appel', 'Nom élève', 'Prénom élève', 'Classe', 'Régime', 'Adresse', 'Courriel'],
    sel().dests.map(x => [x.nom, x.qui, salutation(x.civ), maj(x.e[COL.nom]), x.e[COL.prenom], x.e[COL.classe], x.e[COL.regime], String(x.adresse || '').replace(/\n/g, ', '), x.email])));
  if (S.ppMail) brancherMailsPubli(c, sel().dests.filter(x => adresseMailSure(x.email)));
}

// ----- Courriels : un par destinataire (texte personnalisé) ou groupés en copie cachée -----
// P63 : le webmail (nom, adresse), la signature et le nombre d'adresses par courriel groupé viennent du réglage « Messagerie » (module 10), le même que
// pour « Signaler le changement ». TAILLE_LOT_MAILS reste la valeur de départ (40 adresses).
const TAILLE_LOT_MAILS = 40;
const lotMailsPubli = m => (typeof tailleLotMails === 'function' ? tailleLotMails(m) : TAILLE_LOT_MAILS);
const champsPersonnels = t => avecIndexTenu(() => jetonsDuTexte(t).filter(j => { const ch = champDeJeton(j); return ch && ch.g !== 'document'; }));
// Courriel d'un destinataire : son propre message, ou le texte de la lettre (sans la mise en forme) suivi de la signature des courriels
const texteBrut = t => String(t || '').replace(/\*\*/g, '');
const corpsMailDe = d => (d.mailLettre ? `${d.corps || ''}\n\n{Signature des courriels}` : d.corpsMail || '');
function mailPubli(c, dst) { return avecIndexTenu(() => { const V = varsPubli(c, dst); return { sujet: remplirPubli(c.d.sujetMail || c.d.objet || c.d.titre || c.nom, V), corps: texteBrut(remplirPubli(corpsMailDe(c.d), V)) }; }); }
// P84 : objet et texte de chaque destinataire, préparés une fois par affichage de la fenêtre (liste, puis liens). brancherMailsPubli reprend cette
// liste seulement si elle correspond exactement à ses destinataires (même courrier, mêmes élèves, mêmes adresses, même ordre) ; sinon il la refait.
let _mailsPP = null;
const mailsPrepares = (c, dests) => { const P = _mailsPP;
  if (P && P.c === c && P.dests.length === dests.length && dests.every((x, i) => x.e === P.dests[i].e && x.email === P.dests[i].email && x.nom === P.dests[i].nom)) return P.mails;
  return (_mailsPP = { c, dests, mails: avecIndexTenu(() => dests.map(x => mailPubli(c, x))) }).mails; };
function modaleMailsPubli(c, dests) { return avecIndexTenu(() => modaleMailsTenue(c, dests)); }
function modaleMailsTenue(c, dests) {
  const m = S.messagerie || MESSAGERIE_DEFAUT, mode = S.ppMail.mode, perso = champsPersonnels(`${c.d.sujetMail || ''} ${corpsMailDe(c.d)}`);
  const W = formesWebmail(m), webmail = webmailActif(m), TL = lotMailsPubli(m), outilSel = webmail ? S.ppOutil || 'bnum' : 'mailto';
  const lots = []; const adr = [...new Set(dests.map(x => adresseMailSure(x.email).toLowerCase()).filter(Boolean))]; for (let i = 0; i < adr.length; i += TL) lots.push(adr.slice(i, i + TL));
  const Vg = { ...varsModele({ signature: signatureMessagerie(m) }) }; indexChamps().tous.filter(ch => ch.g === 'document').forEach(ch => { try { Vg[ch.k] = String(ch.v({ c, V0: varsModele(), dst: {}, e: {} }) ?? ''); } catch (e) { Vg[ch.k] = ''; } });
  Vg.appel = 'Madame, Monsieur'; Vg.politesse = 'Je vous prie d’agréer, Madame, Monsieur, l’expression de mes salutations distinguées.';
  const general = { sujet: remplirPubli(c.d.sujetMail || c.d.objet || c.d.titre || c.nom, Vg), corps: texteBrut(remplirPubli(corpsMailDe(c.d), Vg)) };
  return `<div class="modale-fond" id="modale-pp"><div class="modale" role="dialog" aria-modal="true" aria-label="Courriels" style="max-width:980px;margin:12px auto">
    <div class="modale-tete"><h2 style="margin:0">Courriels : ${esc(c.nom)}</h2><span class="note" style="margin:0">${dests.length} destinataire${dests.length > 1 ? 's' : ''} avec une adresse</span><span style="flex:1"></span><button class="bouton petit" id="ppm-fermer">Fermer ✕</button></div>
    <div class="modale-corps">
      <div class="bascule" role="group" aria-label="Envoi">${[['individuel', 'Un courriel par destinataire (texte personnalisé)'], ['groupe', `Courriel groupé en copie cachée (lots de ${TL})`]].map(([k, l]) => `<button data-ppm-mode="${k}" aria-pressed="${mode === k}">${l}</button>`).join('')}</div>
      <div class="actions" style="margin-top:10px"><label class="note" style="margin:0;display:flex;gap:6px;align-items:center">Ouvrir avec
        <select id="ppm-outil">${webmail ? `<option value="bnum" ${outilSel === 'bnum' ? 'selected' : ''}>${esc(W.nom)}</option>` : ''}<option value="mailto" ${outilSel === 'mailto' ? 'selected' : ''}>Ma messagerie</option></select></label>
        <label class="note" style="margin:0;display:flex;gap:6px;align-items:center" ${webmail ? '' : 'hidden'}>Adresse ${esc(W.du)} <input type="text" id="ppm-url" value="${esc(S.ppUrl ?? m.url)}" style="width:240px"></label><span class="note" id="ppm-hote" style="margin:0"></span>
        ${webmail && peutModifier('Journal') ? '<button type="button" class="lien-bouton" id="ppm-url-garder" hidden>Enregistrer cette adresse pour tous</button>' : ''}
        <span class="note" style="margin:0">L’objet et le texte se modifient dans le bloc « Courriel » de la page.</span></div>
      ${mode === 'groupe' ? `${perso.length ? `<p class="motifs-cas">Le texte contient des champs propres à chaque élève (${perso.map(k => `{${esc(k)}}`).join(', ')}) : dans un courriel groupé ils restent vides ou génériques. Préfère « un courriel par destinataire », ou retire ces champs.</p>` : ''}
        <label class="champ" style="display:block;margin-top:10px"><div class="lbl">Objet</div><input type="text" id="ppm-sujet" value="${esc(general.sujet)}" style="width:100%"></label>
        <label class="champ" style="display:block;margin-top:8px"><div class="lbl">Message</div><textarea id="ppm-corps" rows="8" style="width:100%">${esc(general.corps.replace(RE_JETON, ''))}</textarea></label>
        <label class="champ" style="display:block;margin-top:8px"><div class="lbl">À (ton adresse, pour recevoir une copie ; les familles sont en copie cachée)</div><input type="text" id="ppm-a" value="${esc(destinatairesDefaut(m).a)}" style="width:100%"></label>
        <div class="conteneur-table" style="margin-top:10px"><table class="travail sans-tri"><thead><tr><th>Lot</th><th>Destinataires</th><th></th></tr></thead><tbody>${lots.map((l, i) => `<tr><td class="s">n°${i + 1}</td><td class="s note" style="white-space:normal;margin:0">${l.length} adresses</td>
          <td style="white-space:nowrap"><a class="bouton petit" data-ppm-lot="${i}" target="_blank" rel="noopener noreferrer" href="#">Ouvrir le courriel</a> <button class="bouton second petit" data-ppm-copier-lot="${i}">Copier les adresses</button></td></tr>`).join('')}</tbody></table></div>`
      : `<div class="conteneur-table" style="margin-top:10px;max-height:52vh"><table class="travail sans-tri"><thead><tr><th>Destinataire</th><th>Élève</th><th>Objet</th><th></th></tr></thead><tbody>${(mails => dests.map((x, i) => { const ml = mails[i];
          return `<tr><td class="s">${esc(x.nom)}<div class="note" style="margin:0">${esc(x.email)}</div></td><td class="s">${esc(maj(x.e[COL.nom]))} ${esc(x.e[COL.prenom] || '')}</td><td class="s" style="white-space:normal">${esc(ml.sujet)}</td>
            <td style="white-space:nowrap"><a class="bouton petit" data-ppm-ind="${i}" target="_blank" rel="noopener noreferrer" href="#">Ouvrir</a>${(S.ppOuverts || new Set()).has(i) ? ' <span class="statut-pastille corrige">ouvert</span>' : ''}</td></tr>`; }).join(''))(mailsPrepares(c, dests))}</tbody></table></div>
        <p class="note">Chaque bouton ouvre un courriel prérempli pour une famille : relis-le, ajoute la pièce jointe si besoin (le PDF du courrier), puis envoie-le.</p>`}
    </div></div></div>`;
}
function brancherMailsPubli(c, dests) {
  const m = S.messagerie || MESSAGERIE_DEFAUT, re = () => vuePublipostage();
  $('#ppm-fermer').addEventListener('click', () => { S.ppMail = null; S.ppOuverts = null; re(); });
  $('#vue').querySelectorAll('[data-ppm-mode]').forEach(b => b.addEventListener('click', () => { S.ppMail.mode = b.dataset.ppmMode; re(); }));
  const outil = () => $('#ppm-outil').value, url = () => urlBnum($('#ppm-url').value);
  // Adresses contrôlées par lienMailto / lienBnum (module 10) : une adresse mal formée n'entre dans aucun lien (alpha 0.73.5)
  const lien = (a, bcc, sujet, corps) => outil() === 'mailto' ? lienMailto(a, '', sujet, corps, bcc) : lienBnum({ url: url(), mode: m.mode ?? 'extwin' }, a, '', sujet, corps, bcc);
  const TL = lotMailsPubli(m), adr = [...new Set(dests.map(x => adresseMailSure(x.email).toLowerCase()).filter(Boolean))], lots = []; for (let i = 0; i < adr.length; i += TL) lots.push(adr.slice(i, i + TL));
  // P63 : l'adresse saisie ici vaut jusqu'à la fin de la session (elle ne se perd plus à la fenêtre suivante) ; avec le droit Journal en modification,
  // elle s'enregistre dans le réglage « Messagerie », pour tous et pour « Signaler le changement »
  const garder = $('#ppm-url-garder');
  // P84 : les liens d'un courriel par destinataire reprennent les textes préparés (mailsPrepares) ; l'objet, le message et l'adresse « À » du mode
  // groupé ne refont que les liens des lots (majLiensLots) ; l'outil ou l'adresse du webmail les refont tous (majLiens)
  const liensInd = $('#vue').querySelectorAll('[data-ppm-ind]'); let mails = liensInd.length ? mailsPrepares(c, dests) : [], vMails = versionDonnees();
  _mailsPP = null;   // les textes préparés ne servent qu'à cet affichage : rien n'est gardé au-delà (changement de profil, de sélection, de texte)
  // P126 (alpha 0.73.11) : avec une liste de webmails autorisés remplie (module 10), un hôte hors de la liste n'ouvre rien (boutons désactivés, message
  // au clic) et son adresse ne s'enregistre pas ; la messagerie de l'ordinateur reste possible. Liste vide : comme avant.
  const permis = () => outil() === 'mailto' || webmailAutorise($('#ppm-url').value);
  const majLiensLots = () => $('#vue').querySelectorAll('[data-ppm-lot]').forEach(a => { poserLienWebmail(a, lien(($('#ppm-a') || {}).value || '', lots[Number(a.dataset.ppmLot)].join(','), $('#ppm-sujet').value, $('#ppm-corps').value), permis()); if (outil() === 'mailto') a.removeAttribute('target'); else a.target = '_blank'; });
  const majLiens = () => {
    if ($('#ppm-hote')) $('#ppm-hote').textContent = outil() === 'mailto' ? '' : hoteBnum($('#ppm-url').value);
    if (garder) garder.hidden = outil() === 'mailto' || !urlBnumValide($('#ppm-url').value) || urlBnumValide($('#ppm-url').value) === urlBnumValide(m.url) || !webmailAutorise($('#ppm-url').value);
    // si quelque chose a été lu, écrit ou reçu de Grist depuis (version des données, module 05), les textes sont refaits, comme ils l'étaient avant à chaque fois
    if (liensInd.length && versionDonnees() !== vMails) { mails = avecIndexTenu(() => dests.map(x => mailPubli(c, x))); vMails = versionDonnees(); }
    liensInd.forEach(a => { const i = Number(a.dataset.ppmInd), x = dests[i], ml = mails[i]; poserLienWebmail(a, lien(x.email, '', ml.sujet, ml.corps), permis()); if (outil() === 'mailto') a.removeAttribute('target'); else a.target = '_blank'; });
    majLiensLots();
  };
  ['#ppm-outil', '#ppm-url', '#ppm-sujet', '#ppm-corps', '#ppm-a'].forEach(id => { if ($(id)) $(id).addEventListener('input', () => { if (id === '#ppm-outil') S.ppOutil = $(id).value; if (id === '#ppm-url') S.ppUrl = $(id).value;
    if (id === '#ppm-sujet' || id === '#ppm-corps' || id === '#ppm-a') majLiensLots(); else majLiens(); }); });
  if (garder) garder.addEventListener('click', async () => { const u = urlBnumValide($('#ppm-url').value); if (!u || !peutModifier('Journal') || !webmailAutorise(u)) return;
    try { await enregistrerMessagerie({ ...m, url: u }); S.ppUrl = null; etat(`Adresse ${formesWebmail().du} enregistrée pour tous`); re(); } catch (err) { erreur('Enregistrement impossible (droits insuffisants ?) : ' + err.message); } });
  if ($('#ppm-outil')) $('#ppm-outil').addEventListener('change', () => { S.ppOutil = $('#ppm-outil').value; majLiens(); });
  majLiens();
  // P126 : un bouton désactivé par la liste des webmails autorisés dit pourquoi, et l'envoi n'est pas noté « ouvert »
  $('#vue').querySelectorAll('[data-ppm-ind], [data-ppm-lot]').forEach(a => a.addEventListener('click', ev => { if (a.getAttribute('aria-disabled') === 'true') { ev.preventDefault(); ev.stopImmediatePropagation(); erreur(refusWebmail($('#ppm-url').value)); } }));
  $('#vue').querySelectorAll('[data-ppm-ind]').forEach(a => a.addEventListener('click', () => { S.ppOuverts = S.ppOuverts || new Set(); S.ppOuverts.add(Number(a.dataset.ppmInd)); setTimeout(() => { const s = a.parentElement; if (s && !s.querySelector('.statut-pastille')) s.insertAdjacentHTML('beforeend', ' <span class="statut-pastille corrige">ouvert</span>'); }, 0); }));
  $('#vue').querySelectorAll('[data-ppm-copier-lot]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(lots[Number(b.dataset.ppmCopierLot)].join(', ')); etat('Adresses copiées : colle-les dans le champ « Cci » du courriel'); } catch (e) { erreur('Copie impossible dans ce navigateur.'); }
  }));
}

// ----- Réponses du formulaire dans les courriers (alpha 0.72 ; P117 : venues du module 28) -----
// Courriers : les mêmes informations, écrites en clair ({Responsable 1 : profession}…)
const COUVERT_COURRIER = new Set(['nom', 'prenom', 'civilite', 'naissance', 'lieuNaissance', 'nationalite', 'adresse', 'email', 'tel', 'dossier', 'classe', 'regime', 'inscription', 'etabOrigine', 'etabOrigine2', 'classeOrigine', 'lv', 'options',
  ...[1, 2].flatMap(n => ['nom', 'prenom', 'civilite', 'lien', 'adresse', 'email', 'tel'].map(k => `r${n}_${k}`)), 'modePaiement', cleFormAut('sortieSansCours'), cleFormAut('image')]);
const GROUPE_COURRIER = { eleve: 'eleve', scolarite: 'scolarite', resp1: 'famille', resp2: 'famille', resp3: 'famille', sante: 'eleve', intendance: 'intendance', viesco: 'viesco', secretariat: 'scolarite' };
function champsFormCourrier() {
  // besoins particuliers et situation familiale : champ marqué de sa famille (prot), vide pour un profil qui ne la lit pas (champLisible)
  // pour un profil qui ne lit pas la famille, la question est refusée (absente) : le champ reste connu, et vide, si le formulaire la contient
  // (lien enregistré, ou colonne habituelle), pour qu'un modèle écrit par le secrétariat n'affiche pas « {Réside principalement chez} » tel quel
  const connu = i => { const L = ((S.formulaire || {}).liens || {})[i.cle]; return infoPresente(i.cle) || (!!i.prot && !voitProtege(i.prot) && (L ? L.mode !== 'aucune' : (COLS_DEFAUT_PROT[i.prot] || []).includes(i.interne))); };
  return infosFormulaire().filter(i => !i.ajoutee && partageable(i) && i.type !== 'fichier' && !COUVERT_COURRIER.has(i.cle) && connu(i))
    .map(i => ({ g: GROUPE_COURRIER[i.groupe] || 'eleve', k: `form:${i.cle}`, l: libInfo(i), aide: 'réponse du formulaire de la démarche', ...(i.prot ? { prot: i.prot } : {}), v: x => { const t = texteInfo(i, x.e[i.interne]); return i.type === 'bool' ? t.toLowerCase() : t; } }));
}
const sigForm = () => `${[...(S._presentes || [])].join(',')}|${JSON.stringify((S.formulaire || {}).noms || {})}`;
// Adresse d'un responsable pour un courrier : le pays sur la dernière ligne quand il n'habite pas en France
function paysResp(e, n) { return sansFrance(e[COL_F(`r${n}_pays`)]); }
const adresseResp = (e, n) => { const a = adresseLignes(e[RESP(n).adresse]), p = paysResp(e, n); return a && p ? `${a}\n${p.toUpperCase()}` : a; };
