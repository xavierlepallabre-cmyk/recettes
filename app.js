/* =========================================================
   Nos recettes — application (aucune installation requise)
   Données : data/recettes.json, data/planning.json, photos/
   Écriture : API GitHub avec un jeton (mode « gestion »)
   ========================================================= */
'use strict';

// La semaine commence le samedi midi (jour des courses) et finit le vendredi soir
const JOURS = ['Samedi', 'Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
const DEBUT_SEMAINE = 'samedi';

/* Produits qu'on rachète sans recette : on les touche pour les mettre sur la liste */
const HABITUELS_DEFAUT = [
  { id: 'quotidien', titre: 'Produits du quotidien', icone: '🧴', groupes: [
    { titre: 'Maison', items: ['Papier toilette', 'Sopalin', 'Produit lave-vaisselle', 'Produit de rinçage', 'Sel régénérant', 'Lessive', 'Adoucissant', 'Produit vaisselle', 'Papier aluminium', 'Papier cuisson', 'Sacs poubelle', 'Produit sol', 'Produit vitres', 'Antikal'] },
    { titre: 'Salle de bain', items: ['Gel douche papa', 'Gel douche maman', 'Gel douche Naël', 'Dentifrice papa', 'Dentifrice maman', 'Dentifrice Naël', 'Shampoing maman'] }
  ] },
  { id: 'habituels', titre: 'Courses habituelles', icone: '🥛', groupes: [
    { titre: '', items: ['Café', "Packs d'eau", 'Plats Picard', 'Gâteaux goûter Naël (Savane, BN…)', 'Kinder Joy', 'Kinder Chocobon', 'Glace Naël', 'Yaourts papa', 'Yaourts maman', 'Yaourts Naël', 'Beurre', 'Sel', 'Poivre'] }
  ] }
];
const catalogue = () => etat.planning.habituels || HABITUELS_DEFAUT;
const achats = () => etat.planning.achats || (etat.planning.achats = []);
const pris = () => etat.planning.pris || (etat.planning.pris = {});
/* quantité des produits ajoutés (quotidien, habituels, à la main) : 1 par défaut */
const qtes = () => etat.planning.qtes || (etat.planning.qtes = {});
const qteAjout = cle => qtes()[cle] || 1;
const avecQte = (cle, nom) => (qteAjout(cle) > 1 ? qteAjout(cle) + ' × ' : '') + nom;
const ajoutsListe = () => etat.planning.ajouts || (etat.planning.ajouts = []);
const REPAS = ['Midi', 'Soir'];
const CATEGORIES = ['Entrée', 'Plat', 'Dessert', 'Soupe', 'Apéritif', 'Accompagnement', 'Petit-déjeuner', 'Boisson', 'Autre'];
const EMOJI = { 'Entrée': '🥗', 'Plat': '🍲', 'Dessert': '🍰', 'Soupe': '🥣', 'Apéritif': '🧀', 'Accompagnement': '🥔', 'Petit-déjeuner': '🥐', 'Boisson': '🍹', 'Autre': '🍽️' };
/* Classement des recettes (aide à trouver, et chapitres du futur livre) */
const VIANDES = ['Bœuf', 'Porc / charcuterie', 'Volaille', 'Agneau / mouton', 'Poisson / fruits de mer', 'Viandes mélangées', 'Sans viande'];
const TYPES = {
  'Plat': ['Plat en sauce', 'Plat mijoté', 'Plat au four', 'Quiche / tarte salée', 'Riz / semoule / pâtes', 'Plat convivial', 'Plat rapide', 'Plat tout prêt'],
  'Dessert': ['Crème individuelle', 'Mousse', 'Gâteau', 'Tarte', 'Dessert aux fruits', 'Crêpes / gaufres'],
  'Entrée': ['Salade', 'Tarte / feuilleté', 'Entrée chaude', 'Entrée froide'],
  'Soupe': ['Soupe de légumes', 'Velouté', 'Soupe complète']
};
const AVEC_VIANDE = ['Plat', 'Entrée', 'Soupe'];
const PLURIEL_CAT = { 'Entrée': 'Entrées', 'Plat': 'Plats', 'Dessert': 'Desserts', 'Soupe': 'Soupes', 'Apéritif': 'Apéritifs', 'Accompagnement': 'Accompagnements', 'Petit-déjeuner': 'Petits-déjeuners', 'Boisson': 'Boissons', 'Autre': 'Autres' };
const RESTES_DES = 4;   // recette pour 4 personnes ou plus : il y aura des restes (on est 3)
const RAYONS = ['Fruits et légumes', 'Boucherie – Poissonnerie', 'Crèmerie – Œufs', 'Épicerie', 'Boulangerie', 'Surgelés', 'Boissons', 'Autre'];
const UNITES = ['', 'g', 'kg', 'ml', 'cl', 'l', 'c. à soupe', 'c. à café', 'pincée', 'sachet', 'boîte', 'brique', 'paquet', 'cube', 'tablette', 'barquette', 'pot', 'tranche', 'gousse', 'botte', 'verre'];
const ALIAS_UNITES = {
  'g': 'g', 'gr': 'g', 'gramme': 'g', 'grammes': 'g', 'kg': 'kg', 'kilo': 'kg', 'kilos': 'kg',
  'ml': 'ml', 'cl': 'cl', 'dl': 'dl', 'l': 'l', 'litre': 'l', 'litres': 'l',
  'c. à soupe': 'c. à soupe', 'c.à.s': 'c. à soupe', 'càs': 'c. à soupe', 'cs': 'c. à soupe', 'cuillère à soupe': 'c. à soupe', 'cuillères à soupe': 'c. à soupe', 'cuil. à soupe': 'c. à soupe',
  'c. à café': 'c. à café', 'c.à.c': 'c. à café', 'càc': 'c. à café', 'cc': 'c. à café', 'cuillère à café': 'c. à café', 'cuillères à café': 'c. à café', 'cuil. à café': 'c. à café',
  'pincée': 'pincée', 'pincées': 'pincée', 'sachet': 'sachet', 'sachets': 'sachet', 'boîte': 'boîte', 'boîtes': 'boîte',
  'pot': 'pot', 'pots': 'pot', 'tranche': 'tranche', 'tranches': 'tranche', 'gousse': 'gousse', 'gousses': 'gousse',
  'botte': 'botte', 'bottes': 'botte', 'verre': 'verre', 'verres': 'verre',
  'brique': 'brique', 'briques': 'brique', 'paquet': 'paquet', 'paquets': 'paquet', 'cube': 'cube', 'cubes': 'cube', 'tablette': 'tablette', 'tablettes': 'tablette', 'barquette': 'barquette', 'barquettes': 'barquette'
};
const MOTS_RAYONS = {
  'Fruits et légumes': ['pomme', 'poire', 'citron', 'orange', 'banane', 'fraise', 'tomate', 'carotte', 'oignon', 'échalote', 'ail', 'poireau', 'courgette', 'aubergine', 'poivron', 'salade', 'laitue', 'épinard', 'champignon', 'potiron', 'courge', 'butternut', 'pomme de terre', 'patate', 'chou', 'brocoli', 'concombre', 'radis', 'navet', 'céleri', 'persil', 'ciboulette', 'basilic', 'coriandre', 'menthe', 'thym', 'laurier', 'avocat', 'haricot vert', 'petits pois', 'fruits rouges', 'framboise', 'myrtille', 'abricot', 'pêche', 'raisin', 'gingembre', 'endive', 'fenouil', 'betterave'],
  'Boucherie – Poissonnerie': ['poulet', 'boeuf', 'bœuf', 'veau', 'porc', 'agneau', 'dinde', 'canard', 'lardon', 'jambon', 'saucisse', 'steak', 'viande', 'haché', 'rôti', 'escalope', 'filet', 'poisson', 'saumon', 'cabillaud', 'thon frais', 'crevette', 'moule', 'lard', 'chorizo', 'merguez', 'bacon'],
  'Crèmerie – Œufs': ['oeuf', 'œuf', 'lait', 'beurre', 'crème', 'yaourt', 'yogourt', 'fromage', 'gruyère', 'emmental', 'comté', 'parmesan', 'mozzarella', 'chèvre', 'feta', 'mascarpone', 'ricotta', 'fromage blanc', 'camembert', 'reblochon', 'raclette', 'pâte feuilletée', 'pâte brisée', 'pâte sablée', 'pâte à pizza'],
  'Boulangerie': ['pain', 'baguette', 'brioche', 'pain de mie', 'chapelure'],
  'Surgelés': ['surgelé', 'glace', 'sorbet'],
  'Boissons': ['vin', 'bière', 'cidre', 'jus', 'eau gazeuse', 'sirop', 'rhum', 'calvados'],
  'Épicerie': ['farine', 'sucre', 'sel', 'poivre', 'huile', 'vinaigre', 'riz', 'pâtes', 'semoule', 'lentille', 'pois chiche', 'levure', 'chocolat', 'cacao', 'miel', 'confiture', 'moutarde', 'ketchup', 'mayonnaise', 'bouillon', 'cube', 'épice', 'curry', 'paprika', 'cumin', 'muscade', 'cannelle', 'vanille', 'conserve', 'concentré', 'coulis', 'sauce', 'noix', 'amande', 'noisette', 'raisins secs', 'café', 'thé', 'maïzena', 'fécule', 'quinoa', 'boulgour', 'olive', 'cornichon', 'câpre']
};

const etat = {
  recettes: [],
  planning: { majLe: 0, repas: {} },   // repas["0-Midi"] = [{ id, portions }, …] (plusieurs plats par repas)
  // articles déjà pris (drive, magasin) : dans etat.planning.pris, partagés entre appareils
  filtre: { texte: '', categorie: '', viande: '', type: '', restes: false },
  photosTemp: {},                       // photos fraîchement envoyées (avant mise en ligne)
  brouillon: null                       // recette en cours d'édition
};

/* ---------------- Petits outils ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const echap = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lireLocal = (cle, def) => { try { const v = localStorage.getItem(cle); return v ? JSON.parse(v) : def; } catch { return def; } };
const ecrireLocal = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* stockage indisponible */ } };
const normaliser = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

function toast(msg, duree = 3000) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('visible');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('visible'), duree);
}
function attente(oui, texte = 'Enregistrement…') { $('#attente-texte').textContent = texte; $('#attente').hidden = !oui; }

function nouvelId(titre) {
  const base = normaliser(titre).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'recette';
  return base + '-' + Math.random().toString(36).slice(2, 6);
}

function lireNombre(s) {
  if (s == null) return null;
  s = String(s).trim().replace('½', '.5').replace('¼', '.25').replace('¾', '.75').replace(',', '.');
  if (!s) return null;
  const m = s.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (m) return Number(m[1]) / Number(m[2]);
  const n = parseFloat(s);
  return isNaN(n) ? null : n;
}
function afficherNombre(n) {
  if (n == null) return '';
  let r = n >= 10 ? Math.round(n) : Math.round(n * 10) / 10;
  if (Math.abs(r - Math.round(r * 4) / 4) < 0.05 && r < 10) r = Math.round(r * 4) / 4;
  const ent = Math.floor(r), frac = Math.round((r - ent) * 100) / 100;
  const fr = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[frac];
  if (fr && r < 10) return (ent ? ent : '') + fr;
  return String(Math.round(r * 10) / 10).replace('.', ',');
}
const PLURIEL = { 'pincée': 'pincées', 'sachet': 'sachets', 'boîte': 'boîtes', 'pot': 'pots', 'tranche': 'tranches', 'gousse': 'gousses', 'botte': 'bottes', 'verre': 'verres', 'brique': 'briques', 'paquet': 'paquets', 'cube': 'cubes', 'tablette': 'tablettes', 'barquette': 'barquettes' };
function qteTexte(q, u) {
  const n = q != null ? afficherNombre(q) : '';
  const unite = q != null && q > 1 && PLURIEL[u] ? PLURIEL[u] : u;
  return [n, unite].filter(Boolean).join(' ');
}

/* ---- Accords : « 2 poivrons rouges », « 1 pomme de terre », « 4 gousses d'ail » ---- */
const COUPURE = /( de | d'| d’| à | au | aux | en |\s*\()/;
function accorderTete(nom, fn) {
  const m = nom.split(COUPURE);
  const tete = m.shift();
  // les noms propres (Picard, Morteau…) restent invariables
  return tete.split(' ').map((w, n) => n > 0 && /^[A-ZÀ-Ý]/.test(w) ? w : fn(w)).join(' ') + m.join('');
}
const motPluriel = w => !w || /[sxz]$/i.test(w) || w.length < 2 ? w : /eau$/i.test(w) ? w + 'x' : w + 's';
const motSingulier = w => /eaux$/i.test(w) ? w.slice(0, -1) : w.length > 3 && /[^s]s$/i.test(w) ? w.slice(0, -1) : w;
const pluriel = nom => accorderTete(nom, motPluriel);
const singulier = nom => accorderTete(nom, motSingulier);
/* « de » ou « d' » devant le nom quand il y a une unité */
const H_ASPIRE = /^(haricot|hachis|hareng|homard|houmous|hamburger|hot)/i;   // « de haricots », pas « d'haricots »
const avecDe = nom => (/^[aeiouyhâàéèêëîïôœû]/i.test(nom) && !H_ASPIRE.test(nom) ? "d'" : 'de ') + nom;
/* Texte complet d'un ingrédient pour une quantité donnée */
function libelleIngredient(q, u, nom, detail) {
  let txt;
  if (u && q != null) txt = qteTexte(q, u) + ' ' + avecDe(nom);
  else if (q != null) txt = qteTexte(q, '') + ' ' + (q > 1 ? pluriel(nom) : singulier(nom));
  else txt = nom;
  return detail ? txt + ' ' + detail : txt;
}
/* Clé de regroupement dans la liste de courses : « Oignons » = « oignon » */
const cleIngredient = nom => normaliser(nom).split(/\s+/).map(w => w.replace(/(?<=..)[sx]$/, '')).join(' ');
function devinerRayon(nom) {
  const n = normaliser(nom);
  let meilleur = 'Autre', long = 0;
  for (const [rayon, mots] of Object.entries(MOTS_RAYONS)) {
    for (const m of mots) {
      const mm = normaliser(m);
      if (n.includes(mm) && mm.length > long) { meilleur = rayon; long = mm.length; }
    }
  }
  return meilleur;
}
function analyserLigne(ligne) {
  ligne = ligne.replace(/^[-•*]\s*/, '').trim();
  if (!ligne) return null;
  let q = null, reste = ligne;
  const m = ligne.match(/^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?|½|¼|¾)\s*(.*)$/);
  if (m) { q = lireNombre(m[1]); reste = m[2]; }
  let u = '';
  const bas = reste.toLowerCase();
  const alias = Object.keys(ALIAS_UNITES).sort((a, b) => b.length - a.length);
  for (const a of alias) {
    if (bas.startsWith(a) && (bas.length === a.length || /[\s.]/.test(bas[a.length]))) {
      u = ALIAS_UNITES[a]; reste = reste.slice(a.length).replace(/^\.?\s*/, ''); break;
    }
  }
  if (u === 'dl') { u = 'cl'; if (q != null) q *= 10; }
  reste = reste.replace(/^(de |d'|d’|des |du )/i, '').trim();
  if (!reste) return null;
  // ce qui est entre parenthèses ou après une virgule devient la précision
  let detail = '';
  const p = reste.match(/^(.*?)\s*(\(.*\).*|,\s*.*)$/);
  if (p && p[1]) { reste = p[1].trim(); detail = p[2].replace(/^,\s*/, '').trim(); }
  return { q, u, nom: reste, detail, rayon: devinerRayon(reste) };
}

/* ---------------- Connexion GitHub (mode gestion) ---------------- */
function depotDetecte() {
  const h = location.hostname;
  if (h.endsWith('.github.io')) {
    const proprio = h.split('.')[0];
    const seg = location.pathname.split('/').filter(Boolean)[0];
    return { proprio, depot: seg && !seg.includes('.') ? seg : h };
  }
  return { proprio: '', depot: '' };
}
function config() { return lireLocal('recettes-github', null); }
function estGestion() { const c = config(); return !!(c && c.jeton && c.proprio && c.depot); }

async function gh(chemin, opts = {}) {
  const c = config();
  const url = `https://api.github.com/repos/${c.proprio}/${c.depot}/contents/${chemin}` +
    (opts.methode ? '' : `?ref=${encodeURIComponent(c.branche || 'main')}`);
  const r = await fetch(url, {
    method: opts.methode || 'GET', cache: 'no-store',
    headers: { Authorization: `Bearer ${c.jeton}`, Accept: 'application/vnd.github+json' },
    body: opts.corps ? JSON.stringify(opts.corps) : undefined
  });
  if (r.status === 404 && !opts.methode) return null;
  if (!r.ok) {
    let detail = ''; try { detail = (await r.json()).message; } catch { }
    throw new Error(`GitHub a refusé (${r.status}) ${detail}`);
  }
  return r.json();
}
function versBase64(texte) {
  const octets = new TextEncoder().encode(texte);
  let bin = ''; for (let i = 0; i < octets.length; i += 0x8000) bin += String.fromCharCode.apply(null, octets.subarray(i, i + 0x8000));
  return btoa(bin);
}
function depuisBase64(b64) {
  const bin = atob(b64.replace(/\s/g, ''));
  return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
}
async function lireFichierGh(chemin) {
  const f = await gh(chemin);
  if (!f) return { contenu: null, sha: null };
  if (!f.content && f.download_url) { // fichier > 1 Mo
    const r = await fetch(f.download_url, { cache: 'no-store' });
    return { contenu: await r.text(), sha: f.sha };
  }
  return { contenu: depuisBase64(f.content), sha: f.sha };
}
async function ecrireFichierGh(chemin, base64, message) {
  const ex = await gh(chemin);
  const c = config();
  return gh(chemin, { methode: 'PUT', corps: { message, content: base64, sha: ex ? ex.sha : undefined, branch: c.branche || 'main' } });
}
async function supprimerFichierGh(chemin, message) {
  const ex = await gh(chemin); if (!ex) return;
  const c = config();
  return gh(chemin, { methode: 'DELETE', corps: { message, sha: ex.sha, branch: c.branche || 'main' } });
}
/* Modifie data/recettes.json de façon sûre : relit la dernière version, applique, réécrit */
async function modifierRecettesGh(modif, message) {
  const { contenu } = await lireFichierGh('data/recettes.json');
  let liste = contenu ? JSON.parse(contenu) : [];
  liste = modif(liste);
  await ecrireFichierGh('data/recettes.json', versBase64(JSON.stringify(liste, null, 2) + '\n'), message);
  etat.recettes = liste;
}

/* ---------------- Chargement des données ---------------- */
async function chargerPublic(chemin, def) {
  try {
    const r = await fetch(chemin + '?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return def;
    return await r.json();
  } catch { return def; }
}
async function charger() {
  let recettes = null, planning = null;
  if (estGestion()) {
    try {
      const a = await lireFichierGh('data/recettes.json'); recettes = a.contenu ? JSON.parse(a.contenu) : [];
      const b = await lireFichierGh('data/planning.json'); planning = b.contenu ? JSON.parse(b.contenu) : null;
    } catch (e) { console.warn(e); toast('Connexion GitHub impossible : lecture du site publié.'); }
  }
  if (!recettes) recettes = await chargerPublic('data/recettes.json', []);
  if (!planning) planning = await chargerPublic('data/planning.json', null);
  etat.recettes = Array.isArray(recettes) ? recettes : [];
  const local = lireLocal('recettes-planning', null);
  const distant = planning && planning.repas ? planning : { majLe: 0, repas: {} };
  etat.planning = migrerPlanning(local && local.majLe > (distant.majLe || 0) ? local : distant);
  ecrireLocal('recettes-coches', {});   // ancien système (cases cochées par appareil)
  // anciens articles ajoutés à la main (gardés sur l'appareil) → liste partagée
  const anciens = lireLocal('recettes-ajouts', []);
  if (anciens.length) { etat.planning.ajouts = [...ajoutsListe(), ...anciens]; ecrireLocal('recettes-ajouts', []); }
}

/* Mise à jour des anciens menus :
   - semaine commençant le lundi → samedi (chaque plat garde son jour)
   - un seul plat par repas → liste de plats */
function migrerPlanning(p) {
  let repas = p.repas || {};
  if (p.debut !== DEBUT_SEMAINE) {
    const decale = {};
    for (const [cle, v] of Object.entries(repas)) {
      const [i, rp] = cle.split('-');
      decale[`${(Number(i) + 2) % 7}-${rp}`] = v;   // lundi (0) → position 2, samedi (5) → 0…
    }
    repas = decale;
  }
  const listes = {};
  for (const [cle, v] of Object.entries(repas)) {
    const plats = (Array.isArray(v) ? v : [v]).filter(x => x && x.id)
      // un plat dont la recette a été supprimée disparaît du menu
      .filter(x => !etat.recettes.length || etat.recettes.some(r => r.id === x.id));
    if (plats.length) listes[cle] = plats;
  }
  return { ...p, repas: listes, debut: DEBUT_SEMAINE };
}

/* Plats d'un repas, rangés dans l'ordre du service (entrée, plat, dessert…) */
const ORDRE_SERVICE = ['Apéritif', 'Entrée', 'Soupe', 'Plat', 'Accompagnement', 'Dessert', 'Boisson', 'Petit-déjeuner', 'Autre'];
function platsDe(cle) { return etat.planning.repas[cle] || []; }
function rangerPlats(plats) {
  const rang = p => { const i = ORDRE_SERVICE.indexOf(recette(p.id)?.categorie); return i < 0 ? 99 : i; };
  return plats.map((p, n) => [p, n]).sort((a, b) => rang(a[0]) - rang(b[0]) || a[1] - b[1]).map(x => x[0]);
}
/* Nombre de personnes à table : 2 les lundis, mardis, jeudis et vendredis midi
   (hors vacances scolaires), 3 sinon */
const FOYER = 3, MIDIS_ECOLE = [2, 3, 5, 6];   // positions dans JOURS (samedi = 0)
const estMidiEcole = cle => { const [ij, rp] = cle.split('-'); return rp === 'Midi' && MIDIS_ECOLE.includes(Number(ij)); };
const convives = cle => estMidiEcole(cle) && !etat.planning.vacances ? 2 : FOYER;
function ajouterPlat(cle, r, portions) {
  const plats = platsDe(cle);
  if (plats.some(p => p.id === r.id)) return false;
  const pour = portions || plats[0]?.portions || convives(cle);   // même nombre de convives que les autres plats
  etat.planning.repas[cle] = rangerPlats([...plats, { id: r.id, portions: pour, accomps: accompsDefaut(r) }]);
  // recette prévue pour plus de monde que la tablée : on proposera de placer les restes
  // recette « pour 2 à 3 » (portionsMin) : même quantité dans cette fourchette, pas de restes à placer
  const reste = r.portionsMin && pour >= r.portionsMin ? 0 : (r.portions || 0) - pour;
  etat.restesEnAttente = reste > 0 ? { id: r.id, de: cle, reste } : null;
  return true;
}
/* Restes : on demande où les manger. Ils comptent dans les quantités achetées. */
function proposerRestes() {
  const a = etat.restesEnAttente; if (!a) return;
  const r = recette(a.id); if (!r) { etat.restesEnAttente = null; return; }
  let g = `<div></div><strong style="text-align:center">☀️ Midi</strong><strong style="text-align:center">🌙 Soir</strong>`;
  JOURS.forEach((j, ij) => {
    g += `<strong>${j}</strong>`;
    REPAS.forEach(rp => {
      const cle = `${ij}-${rp}`, noms = platsDe(cle).map(p => (p.restes ? '♻️ ' : '') + (recette(p.id)?.titre || '')).filter(Boolean);
      const bloque = cle === a.de;
      g += `<button class="btn ${noms.length ? 'occupe' : ''}" data-action="placer-restes" data-cle="${cle}" ${bloque ? 'disabled' : ''} title="${echap(noms.join(' + '))}">${bloque ? 'Ce repas' : noms.length ? '＋ ' + echap(noms.join(' + ')) : 'Libre'}</button>`;
    });
  });
  ouvrirModale(`<h2>♻️ Il reste ${a.reste} part${a.reste > 1 ? 's' : ''} de « ${echap(r.titre)} »</h2>
    <p class="aide">La recette est prévue pour ${r.portions} personnes et vous serez ${r.portions - a.reste} à table ${nomRepas(a.de).toLowerCase()}. Où voulez-vous manger les restes ?</p>
    <div class="grille-creneaux">${g}</div>
    <div class="rangee-btn"><button class="btn grand discret large" data-action="pas-de-restes">Pas de restes (cuisiner moins)</button></div>`);
}
/* ---- Accompagnements ----
   Fiches de la catégorie « Accompagnement » (quantités pour 1 personne), choisies repas par repas.
   Un plat peut aussi avoir un accompagnement prévu dans sa recette (ingrédients marqués « accomp »),
   proposé par défaut : ex. les pommes de terre cuites avec le poulet. */
const PREVU = 'prevu';
const accompagnements = () => etat.recettes.filter(r => r.categorie === 'Accompagnement').sort((a, b) => a.titre.localeCompare(b.titre, 'fr'));
const aUnPrevu = r => (r?.ingredients || []).some(i => i.accomp);
const nomPrevu = r => (r.ingredients || []).filter(i => i.accomp).map(i => i.nom.charAt(0).toUpperCase() + i.nom.slice(1)).join(', ');
// accompagnement proposé d'office : celui prévu dans la recette, ou celui indiqué par la recette (ex. poisson → riz)
const accompsDefaut = r => aUnPrevu(r) ? [PREVU] : (r?.accompsDefaut || []).filter(a => recette(a));
function nomsAccomps(p) {
  const r = recette(p.id);
  return (p.accomps || []).map(a => a === PREVU ? (r ? nomPrevu(r) : '') : recette(a)?.titre).filter(Boolean);
}
function nomRepas(cle) { const [ij, rp] = cle.split('-'); return `${JOURS[ij]} ${rp.toLowerCase()}`; }

function recette(id) { return etat.recettes.find(r => r.id === id); }

function urlPhoto(chemin) {
  if (!chemin) return '';
  return etat.photosTemp[chemin] || chemin;
}
/* Si la photo n'est pas encore publiée sur le site, on la prend directement dans le dépôt */
function secoursPhoto(img) {
  if (img.dataset.secours) { img.replaceWith(Object.assign(document.createElement('div'), { className: img.className + ' vignette-vide', textContent: img.dataset.emoji || '🍽️' })); return; }
  img.dataset.secours = '1';
  const c = config() || depotDetecte();
  if (c.proprio && c.depot) img.src = `https://raw.githubusercontent.com/${c.proprio}/${c.depot}/${(config() && config().branche) || 'main'}/${img.dataset.chemin}`;
  else secoursPhoto(img);
}
function imgRecette(r, classe) {
  const emoji = EMOJI[r.categorie] || '🍽️';
  if (!r.photo) return `<div class="${classe} vignette-vide" aria-hidden="true">${emoji}</div>`;
  return `<img class="${classe}" src="${echap(urlPhoto(r.photo))}" data-chemin="${echap(r.photo)}" data-emoji="${emoji}" alt="" loading="lazy" onerror="secoursPhoto(this)">`;
}
function tempsTexte(r) {
  const t = [];
  if (r.tempsPrep) t.push(`⏱️ Préparation ${r.tempsPrep} min`);
  if (r.tempsCuisson) t.push(`🔥 Cuisson ${r.tempsCuisson} min`);
  return t;
}

/* ---------------- Sauvegarde du planning ---------------- */
function sauverPlanning() {
  etat.planning.majLe = Date.now();
  ecrireLocal('recettes-planning', etat.planning);
  if (!estGestion()) return;
  clearTimeout(sauverPlanning._t);
  sauverPlanning._t = setTimeout(async () => {
    try {
      await ecrireFichierGh('data/planning.json', versBase64(JSON.stringify(etat.planning, null, 2) + '\n'), 'Menu de la semaine mis à jour');
    } catch (e) { console.warn(e); toast('Le menu est gardé sur cet ordinateur, mais pas encore envoyé en ligne.'); }
    sauverPlanning._t = null;
  }, 2000);
}
/* Va chercher le menu et la liste à jour (ex. : ce qui a été pris au drive sur un autre appareil) */
async function rechargerPlanning() {
  if (sauverPlanning._t || rechargerPlanning._encours) return;
  rechargerPlanning._encours = true;
  try {
    let distant = null;
    if (estGestion()) { const f = await lireFichierGh('data/planning.json'); distant = f.contenu ? JSON.parse(f.contenu) : null; }
    else distant = await chargerPublic('data/planning.json', null);
    if (distant && distant.repas && (distant.majLe || 0) > (etat.planning.majLe || 0) && !sauverPlanning._t) {
      etat.planning = migrerPlanning(distant);
      ecrireLocal('recettes-planning', etat.planning);
      const page = (location.hash || '').split('/')[1];
      if ((page === 'courses' || page === 'semaine') && $('#modale').hidden) redessinerEnGardantPosition();
    }
  } catch (e) { console.warn(e); }
  rechargerPlanning._encours = false;
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') rechargerPlanning(); });

/* ---------------- Modale ---------------- */
function ouvrirModale(html) {
  const m = $('#modale'); $('.modale-boite', m).innerHTML = `<button class="fermer" data-action="fermer-modale" aria-label="Fermer">✕</button>` + html;
  m.hidden = false; document.body.style.overflow = 'hidden';
  const champ = $('.modale-boite input', m); if (champ && window.innerWidth > 760) champ.focus();
}
function fermerModale() { $('#modale').hidden = true; document.body.style.overflow = ''; }
function confirmer(titre, texte, libelleOui, fn, danger = false) {
  confirmer._fn = fn;
  ouvrirModale(`<h2>${echap(titre)}</h2><p>${texte}</p>
    <div class="rangee-btn"><button class="btn grand ${danger ? 'danger plein' : 'principal'}" data-action="confirmer-oui">${echap(libelleOui)}</button>
    <button class="btn grand discret" data-action="fermer-modale">Annuler</button></div>`);
}

/* =========================================================
   VUES
   ========================================================= */
function vueRecettes(seulementResultats = false) {
  const f = etat.filtre;
  const cats = CATEGORIES.filter(c => etat.recettes.some(r => r.categorie === c));
  const liste = etat.recettes
    .filter(r => !f.categorie || r.categorie === f.categorie)
    .filter(r => !f.viande || r.viande === f.viande)
    .filter(r => !f.type || r.type === f.type)
    .filter(r => !f.restes || (r.portions || 0) >= RESTES_DES)
    .filter(r => !f.texte || normaliser([r.titre, r.viande, r.type, ...(r.ingredients || []).map(i => i.nom)].join(' ')).includes(normaliser(f.texte)))
    .sort((a, b) => a.titre.localeCompare(b.titre, 'fr'));

  const carte = r => `
    <a class="carte" href="#/recette/${encodeURIComponent(r.id)}">
      ${imgRecette(r, 'carte-photo')}
      <div class="carte-corps">
        <p class="carte-titre">${echap(r.titre)}</p>
        <div class="carte-info">${echap(r.type || r.categorie || '')}${(r.portions || 0) >= RESTES_DES ? ' · ♻️ ' + r.portions + ' pers.' : ''}</div>
      </div>
    </a>`;
  // Rangement par rubriques : catégorie, puis viande (plats) ou type (desserts)
  const rubrique = r => !f.categorie ? `${EMOJI[r.categorie] || ''} ${PLURIEL_CAT[r.categorie] || r.categorie || 'Autres'}`
    : AVEC_VIANDE.includes(f.categorie) && !f.viande ? (r.viande || 'Autres')
    : !f.type && TYPES[f.categorie] ? (r.type || 'Autres') : '';
  const ordre = r => !f.categorie ? CATEGORIES.indexOf(r.categorie)
    : AVEC_VIANDE.includes(f.categorie) && !f.viande ? (VIANDES.indexOf(r.viande) + 1 || 99)
    : TYPES[f.categorie] ? ((TYPES[f.categorie] || []).indexOf(r.type) + 1 || 99) : 0;
  let grille = '';
  if (f.texte) grille = `<div class="grille">${liste.map(carte).join('')}</div>`;
  else {
    const groupes = {};
    for (const r of liste) (groupes[rubrique(r)] = groupes[rubrique(r)] || []).push(r);
    grille = Object.entries(groupes).sort((a, b) => ordre(a[1][0]) - ordre(b[1][0])).map(([titre, rs]) =>
      `${titre ? `<h2 class="rubrique">${echap(titre)} <span>${rs.length}</span></h2>` : ''}<div class="grille">${rs.map(carte).join('')}</div>`).join('');
  }
  const resultats = liste.length ? grille : `
      <div class="vide"><div class="gros">🍽️</div>
      <p>${etat.recettes.length ? 'Aucune recette ne correspond à cette recherche.' : 'Aucune recette pour le moment.'}</p>
      ${etat.recettes.length ? `<button class="btn" data-action="effacer-recherche">Voir toutes les recettes</button>` : ''}</div>`;
  if (seulementResultats) return resultats;

  const presents = (champ, valeurs) => valeurs.filter(v => etat.recettes.some(r => r.categorie === f.categorie && r[champ] === v));
  const rangee = (titre, champ, valeurs) => valeurs.length > 1 ? `<div class="puces"><span class="puces-titre">${titre}</span>
      <button class="puce ${!f[champ] ? 'actif' : ''}" data-action="filtre" data-champ="${champ}" data-val="">Tous</button>
      ${valeurs.map(v => `<button class="puce ${f[champ] === v ? 'actif' : ''}" data-action="filtre" data-champ="${champ}" data-val="${echap(v)}">${echap(v)}</button>`).join('')}</div>` : '';
  return `
    <div class="barre-titre">
      <h1>Mes recettes</h1>
      ${estGestion() ? `<a class="btn principal grand" href="#/ajouter">➕ Ajouter une recette</a>` : ''}
    </div>
    <input type="search" class="recherche" id="recherche" placeholder="Chercher une recette…" value="${echap(f.texte)}" aria-label="Chercher une recette">
    ${cats.length > 1 ? `<div class="puces">
      <button class="puce ${!f.categorie ? 'actif' : ''}" data-action="filtre-cat" data-cat="">Toutes</button>
      ${cats.map(c => `<button class="puce ${f.categorie === c ? 'actif' : ''}" data-action="filtre-cat" data-cat="${echap(c)}">${EMOJI[c]} ${echap(c)}</button>`).join('')}
      <button class="puce ${f.restes ? 'actif' : ''}" data-action="filtre-restes">♻️ Pour plus de 3</button>
    </div>` : ''}
    ${f.categorie && AVEC_VIANDE.includes(f.categorie) ? rangee('Viande', 'viande', presents('viande', VIANDES)) : ''}
    ${f.categorie && TYPES[f.categorie] ? rangee('Type', 'type', presents('type', TYPES[f.categorie])) : ''}
    <div id="resultats">${resultats}</div>`;
}

function vueRecette(id) {
  const r = recette(id);
  if (!r) return `<a class="btn retour" href="#/recettes">← Retour aux recettes</a><div class="vide"><p>Cette recette n'existe plus.</p></div>`;
  const pour = etat.portionsVues?.[id] || r.portions || 4;
  const ratio = r.portions ? pour / r.portions : 1;
  const ligneIngr = i => {
    const q = i.q != null ? i.q * ratio : null;
    const txt = libelleIngredient(q, i.u, i.nom, i.detail);
    const qt = q != null ? qteTexte(q, i.u) : '';
    return `<li>${qt ? `<span class="qte">${echap(qt)}</span>${echap(txt.slice(qt.length))}` : echap(txt)}</li>`;
  };
  const prevus = (r.ingredients || []).filter(i => i.accomp);
  const ingr = (r.ingredients || []).filter(i => !i.accomp).map(ligneIngr).join('') +
    (prevus.length ? `<li class="titre-accomp">Accompagnement (si vous le faites avec le plat)</li>${prevus.map(ligneIngr).join('')}` : '');
  const etapes = (r.etapes || []).map(e => `<li>${echap(e)}</li>`).join('');
  return `
    <a class="btn retour discret" href="#/recettes">← Retour aux recettes</a>
    <div class="fiche-tete">
      ${imgRecette(r, 'fiche-photo')}
      <div>
        <div class="etiquettes">${r.categorie ? `<span class="categorie">${EMOJI[r.categorie] || ''} ${echap(r.categorie)}</span>` : ''}
          ${r.viande ? `<span class="categorie">${echap(r.viande)}</span>` : ''}${r.type ? `<span class="categorie">${echap(r.type)}</span>` : ''}</div>
        <h1>${echap(r.titre)}</h1>
        <div class="temps">${tempsTexte(r).map(t => `<span>${t}</span>`).join('')}</div>
        <div class="portions" aria-label="Nombre de personnes">
          <button data-action="portions" data-id="${echap(id)}" data-delta="-1" aria-label="Une personne de moins">−</button>
          <span class="pour-imp">Pour</span><span class="nb">${pour}</span>
          <button data-action="portions" data-id="${echap(id)}" data-delta="1" aria-label="Une personne de plus">+</button>
          <span class="lib">personne${pour > 1 ? 's' : ''}</span>
        </div>
        <div class="rangee-btn">
          <button class="btn principal grand" data-action="imprimer">🖨️ Imprimer</button>
          <button class="btn grand" data-action="ajouter-semaine" data-id="${echap(id)}">📅 Mettre au menu</button>
        </div>
        ${estGestion() ? `<div class="rangee-btn">
          <a class="btn discret" href="#/modifier/${encodeURIComponent(id)}">✏️ Modifier</a>
          <button class="btn danger" data-action="supprimer-recette" data-id="${echap(id)}">🗑️ Supprimer</button>
        </div>` : ''}
      </div>
    </div>
    <div class="fiche-corps">
      <section class="bloc"><h2>Ingrédients</h2><ul class="ingredients">${ingr || '<li>—</li>'}</ul></section>
      <section class="bloc"><h2>Préparation</h2><ol class="etapes">${etapes || '<li>—</li>'}</ol>
        ${r.notes ? `<div class="notes"><strong>💡 Astuce :</strong> ${echap(r.notes)}</div>` : ''}
        ${r.categorie === 'Accompagnement' ? '<p class="aide">Quantités pour 1 personne : elles sont multipliées dans la liste de courses.</p>' : ''}
      </section>
    </div>`;
}

function vueSemaine() {
  const nb = Object.keys(etat.planning.repas).length;
  let grille = `<div></div><div class="entete-col">☀️ Midi</div><div class="entete-col">🌙 Soir</div>`;
  JOURS.forEach((j, ij) => {
    grille += `<div class="jour">${j}</div>`;
    REPAS.forEach(rp => {
      const cle = `${ij}-${rp}`, plats = platsDe(cle);
      const cases = plats.map((p, n) => {
        const r = recette(p.id);
        if (!r) return '';
        return `<button class="case pleine" data-action="plat" data-cle="${cle}" data-n="${n}">${r.photo ? imgRecette(r, '') : `<div class="mini-vide">${EMOJI[r.categorie] || '🍽️'}</div>`}
            <span><span class="case-titre">${p.restes ? '♻️ Restes : ' : ''}${echap(r.titre)}</span><span class="case-pour">pour ${p.portions} personne${p.portions > 1 ? 's' : ''}</span>${p.congel ? '<span class="case-congel">🧊 du congélateur</span>' : ''}${nomsAccomps(p).length ? `<span class="case-accomp">avec ${echap(nomsAccomps(p).join(', ').toLowerCase())}</span>` : ''}</span></button>`;
      }).join('');
      grille += `<div class="creneau"><div class="semaine-mobile-repas">${rp === 'Midi' ? '☀️ Midi' : '🌙 Soir'}</div>${cases}` +
        (plats.length
          ? `<button class="case ajout-case" data-action="ajouter-plat" data-cle="${cle}"><span>＋ Ajouter un plat</span></button>`
          : `<button class="case vide-case" data-action="ajouter-plat" data-cle="${cle}"><span>＋ Choisir un plat</span></button>`) + `</div>`;
    });
  });
  return `
    <h1>Menu de la semaine</h1>
    <button class="interrupteur no-print ${etat.planning.vacances ? 'actif' : ''}" data-action="vacances" aria-pressed="${!!etat.planning.vacances}">
      <span class="int-bouton" aria-hidden="true"></span>
      <span><strong>🏖️ Vacances scolaires : ${etat.planning.vacances ? 'oui' : 'non'}</strong>
      <span class="aide">${etat.planning.vacances ? 'On est 3 à tous les repas.' : 'On est 2 les lundis, mardis, jeudis et vendredis midi, 3 aux autres repas.'}</span></span>
    </button>
    <p class="no-print aide">Touchez une case pour choisir un plat. On peut mettre plusieurs plats sur un même repas (par exemple un plat et un dessert). La liste de courses se fait toute seule.</p>
    <div class="semaine">${grille}</div>
    <div class="rangee-btn">
      <a class="btn principal grand" href="#/courses">🛒 Voir la liste de courses</a>
      <button class="btn grand" data-action="imprimer">🖨️ Imprimer le menu</button>
      ${nb ? `<button class="btn grand danger" data-action="vider-semaine">Effacer le menu</button>` : ''}
    </div>`;
}

/* Calcule la liste de courses à partir du menu */
function calculerCourses() {
  const articles = {};
  // chaque plat du menu, plus ses accompagnements choisis
  const aCompter = [];
  for (const p of Object.values(etat.planning.repas).flat()) {
    const r = recette(p.id); if (!r) continue;
    const accomps = p.accomps || accompsDefaut(r);
    // plat sorti du congélateur : rien à acheter pour lui (ses accompagnements choisis restent comptés)
    if (!p.congel) aCompter.push({ r, portions: p.portions, sans: !accomps.includes(PREVU), titre: r.titre });
    for (const a of accomps) if (a !== PREVU && recette(a)) aCompter.push({ r: recette(a), portions: p.portions, titre: recette(a).titre });
  }
  for (const { r, portions, sans } of aCompter) {
    const dansFourchette = r.portionsMin && portions >= r.portionsMin && portions <= r.portions;
    const ratio = dansFourchette ? 1 : r.portions ? portions / r.portions : 1;
    for (const i of r.ingredients || []) {
      if (i.accomp && sans) continue;   // accompagnement prévu non retenu
      let q = i.q != null ? i.q * ratio : null, u = i.u || '';
      if (u === 'kg') { q = q != null ? q * 1000 : q; u = 'g'; }
      if (u === 'l') { q = q != null ? q * 1000 : q; u = 'ml'; }
      if (u === 'cl') { q = q != null ? q * 10 : q; u = 'ml'; }
      const cle = cleIngredient(i.nom);
      const a = articles[cle] || (articles[cle] = { cle, nom: i.nom, rayon: i.rayon || devinerRayon(i.nom), parts: {}, sansQte: false, sources: new Set(), details: [] });
      if (q != null) a.parts[u] = (a.parts[u] || 0) + q; else a.sansQte = true;
      a.sources.add(r.titre);
      a.details.push(i.detail || '');
    }
  }
  // produits habituels choisis : rejoignent la ligne de la recette s'il y en a une (ex. beurre)
  for (const nom of achats()) {
    const cle = cleIngredient(nom);
    if (articles[cle]) { articles[cle].habituel = true; continue; }
    const panneau = catalogue().find(c => c.groupes.some(g => g.items.includes(nom)));
    articles['hab|' + cle] = { cle: 'hab|' + cle, nom, rayon: panneau ? panneau.titre : 'Courses habituelles', parts: {}, sansQte: true, sources: new Set(), details: [] };
  }
  const ordreU = u => ['g', 'ml', ''].indexOf(u) >= 0 ? ['g', 'ml', ''].indexOf(u) : 3;
  return Object.values(articles).map(a => {
    const morceaux = Object.entries(a.parts).sort((x, y) => ordreU(x[0]) - ordreU(y[0])).map(([u, q]) => {
      // Arrondi « magasin » : on arrondit toujours au-dessus
      if (u === 'g' || u === 'ml') q = q > 100 ? Math.ceil(q / 10 - 1e-9) * 10 : q > 20 ? Math.ceil(q / 5 - 1e-9) * 5 : Math.ceil(q - 1e-9);
      else if (u === 'c. à soupe' || u === 'c. à café') q = Math.ceil(q * 2 - 1e-9) / 2;
      else q = Math.ceil(q - 0.05);
      if (u === 'g' && q >= 1000) { q /= 1000; u = 'kg'; }
      else if (u === 'ml' && q >= 1000) { q /= 1000; u = 'l'; }
      else if (u === 'ml' && q >= 50 && Math.abs(q / 10 - Math.round(q / 10)) < .01) { q /= 10; u = 'cl'; }
      return { q, u };
    });
    let texteQ = '', nom = a.nom;
    if (morceaux.length) {
      const avecUnite = morceaux.filter(m => m.u), compte = morceaux.find(m => !m.u);
      if (avecUnite.length && compte) {
        // ex. « 1 kg de pommes de terre + 1 pomme de terre »
        texteQ = avecUnite.map(m => qteTexte(m.q, m.u)).join(' + ');
        nom = avecDe(pluriel(a.nom)) + ' + ' + afficherNombre(compte.q) + ' ' + (compte.q > 1 ? pluriel(a.nom) : singulier(a.nom));
      } else {
        texteQ = morceaux.map(m => qteTexte(m.q, m.u)).join(' + ');
        nom = compte ? (compte.q > 1 ? pluriel(a.nom) : singulier(a.nom)) : avecDe(a.nom);
      }
      if (a.sansQte) nom += ' (+ un peu)';
    } else nom = a.nom;
    return { cle: a.cle, rayon: a.rayon, texteQ, nom: nom.trim(), tri: normaliser(a.nom), sources: [...a.sources] };
  });
}

const RAYONS_LISTE = () => [...RAYONS.filter(r => r !== 'Autre'), ...catalogue().map(c => c.titre), 'Autre'];
function vuePanneaux() {
  const choisis = new Set(achats());
  return catalogue().map(c => `
    <section class="panneau no-print">
      <h2>${c.icone || ''} ${echap(c.titre)}</h2>
      ${c.groupes.map(g => `${g.titre ? `<h3>${echap(g.titre)}</h3>` : ''}
        <div class="puces-hab">${g.items.map(nom => `<button class="puce-hab ${choisis.has(nom) ? 'choisi' : ''}" data-action="hab" data-nom="${echap(nom)}" aria-pressed="${choisis.has(nom)}">${choisis.has(nom) ? '✓ ' : ''}${echap(nom)}</button>`).join('')}</div>`).join('')}
    </section>`).join('') + `
    <div class="rangee-btn no-print"><button class="btn discret" data-action="modifier-habituels">✏️ Modifier ces listes de produits</button></div>`;
}
function vueCourses() {
  const articles = calculerCourses();
  const tous = [...articles.map(a => ({ ...a, perso: false, ajoute: a.cle.startsWith('hab|') })), ...ajoutsListe().map(a => ({ cle: a.cle, nom: a.nom, rayon: 'Ajouté à la main', perso: true, ajoute: true }))];
  const restants = tous.filter(a => !pris()[a.cle]), dejaPris = tous.filter(a => pris()[a.cle]);
  const ligne = a => {
    const c = !!pris()[a.cle];
    return `<label class="article ${c ? 'coche' : ''}">
      <input type="checkbox" data-action="cocher" data-cle="${echap(a.cle)}" ${c ? 'checked' : ''} aria-label="${c ? 'Remettre dans la liste' : 'Pris'}">
      <span class="art-texte"><span class="art-nom">${a.ajoute && qteAjout(a.cle) > 1 ? `<strong class="q-impr">${qteAjout(a.cle)} ×</strong> ` : ''}${a.texteQ ? `<strong>${echap(a.texteQ)}</strong> ` : ''}${echap(a.nom)}</span>
      ${!c && a.sources && a.sources.length ? `<span class="art-src">pour : ${echap(a.sources.join(', '))}</span>` : ''}</span>
      ${a.ajoute && !c ? `<span class="qte-mini no-print">
        <button data-action="qte-ajout" data-cle="${echap(a.cle)}" data-delta="-1" aria-label="Un de moins">−</button>
        <b>${qteAjout(a.cle)}</b>
        <button data-action="qte-ajout" data-cle="${echap(a.cle)}" data-delta="1" aria-label="Un de plus">+</button></span>` : ''}
      ${a.perso && !c ? `<button class="suppr" data-action="suppr-ajout" data-cle="${echap(a.cle)}" aria-label="Retirer">✕</button>` : ''}
    </label>`;
  };
  const parRayon = {};
  for (const a of restants) (parRayon[a.rayon] = parRayon[a.rayon] || []).push(a);
  const html = [...RAYONS_LISTE(), 'Ajouté à la main'].filter(r => parRayon[r]).map(r => `
    <div class="rayon"><h3>${echap(r)}</h3>
      ${parRayon[r].sort((a, b) => (a.tri || a.nom).localeCompare(b.tri || b.nom, 'fr')).map(ligne).join('')}
    </div>`).join('');

  return `
    <h1>Liste des courses du ${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</h1>
    <p class="aide no-print">Touchez un article quand il est pris (au drive ou au magasin) : il sort de la liste.</p>
    ${!tous.length ? `<div class="vide"><div class="gros">🛒</div><p>La liste est vide : choisissez des plats dans le menu de la semaine, ou touchez plus bas les produits à racheter.</p>
      <a class="btn principal grand" href="#/semaine">📅 Aller au menu de la semaine</a></div>`
      : `${!restants.length ? '<div class="compteur">🎉 Tout est pris !</div>' : ''}
        ${restants.length ? `<div class="bloc liste-courses">${html}</div>` : ''}
        ${dejaPris.length ? `<details class="deja-pris no-print"><summary>✓ Déjà pris (${dejaPris.length}) — touchez pour voir ou remettre dans la liste</summary>
          <div class="bloc">${dejaPris.map(ligne).join('')}
          <div class="rangee-btn"><button class="btn discret" data-action="decocher">Tout remettre dans la liste</button></div></div></details>` : ''}`}
    <form class="ajout-article no-print" data-action="ajout-article">
      <input type="text" id="nouvel-article" placeholder="Ajouter autre chose (ex. : piles)" aria-label="Ajouter un article">
      <button class="btn principal" type="submit">Ajouter</button>
    </form>
    <div class="rangee-btn">
      <button class="btn principal grand" data-action="imprimer">🖨️ Imprimer ${dejaPris.length ? 'ce qui reste' : 'la liste'}</button>
      <button class="btn grand" data-action="partager-courses">📤 Envoyer sur un téléphone</button>
      <button class="btn grand discret" data-action="actualiser">🔄 Actualiser</button>
      ${achats().length || ajoutsListe().length ? `<button class="btn grand danger" data-action="vider-liste">Retirer les produits ajoutés</button>` : ''}
    </div>
    ${vuePanneaux()}`;
}

/* ----- Formulaire d'ajout / modification ----- */
function vueEdition(id) {
  if (!estGestion()) return `<div class="vide"><p>L'ajout de recettes se fait depuis l'ordinateur où les réglages ont été faits.</p><a class="btn" href="#/reglages">⚙ Réglages</a></div>`;
  if (!etat.brouillon || etat.brouillon._pour !== (id || 'nouvelle')) {
    const r = id ? recette(id) : null;
    if (id && !r) return `<div class="vide"><p>Recette introuvable.</p></div>`;
    etat.brouillon = r ? JSON.parse(JSON.stringify(r)) : { id: '', titre: '', categorie: 'Plat', portions: 4, tempsPrep: '', tempsCuisson: '', photo: '', ingredients: [{ q: null, u: '', nom: '', rayon: 'Autre' }], etapes: [], notes: '' };
    etat.brouillon._pour = id || 'nouvelle';
    etat.brouillon._photoNouvelle = null;
  }
  const b = etat.brouillon;
  const apercu = b._photoNouvelle
    ? `<img src="${b._photoNouvelle}" alt="Aperçu">`
    : (b.photo ? imgRecette(b, '') : `<div class="vignette-vide">📷</div>`);
  return `
    <a class="btn retour discret" href="${id ? '#/recette/' + encodeURIComponent(id) : '#/recettes'}">← Annuler</a>
    <h1>${id ? 'Modifier la recette' : 'Nouvelle recette'}</h1>
    <form class="formulaire" id="form-recette" data-action="enregistrer" autocomplete="off">
      <div class="champ"><label for="f-titre">Nom de la recette</label>
        <input type="text" id="f-titre" required value="${echap(b.titre)}" placeholder="ex. : Quiche lorraine"></div>
      <div class="ligne-3">
        <div class="champ"><label for="f-cat">Catégorie</label>
          <select id="f-cat">${CATEGORIES.map(c => `<option ${b.categorie === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
        <div class="champ"><label for="f-port">${b.categorie === 'Accompagnement' ? 'Pour combien de personnes (1 conseillé)' : 'Pour combien de personnes'}</label>
          <input type="number" id="f-port" min="1" max="50" value="${echap(b.portions || 4)}"></div>
        <div class="champ"><label>Temps (minutes)</label>
          <div style="display:flex;gap:.5rem"><input type="number" id="f-prep" min="0" placeholder="Prépa" value="${echap(b.tempsPrep)}" aria-label="Préparation en minutes">
          <input type="number" id="f-cuis" min="0" placeholder="Cuisson" value="${echap(b.tempsCuisson)}" aria-label="Cuisson en minutes"></div></div>
      </div>

      <div class="ligne-3">
        ${AVEC_VIANDE.includes(b.categorie) ? `<div class="champ"><label for="f-viande">Viande</label>
          <select id="f-viande"><option value="">—</option>${VIANDES.map(v => `<option ${b.viande === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div>` : ''}
        ${TYPES[b.categorie] ? `<div class="champ"><label for="f-type">Type de ${b.categorie.toLowerCase()}</label>
          <select id="f-type"><option value="">—</option>${TYPES[b.categorie].map(v => `<option ${b.type === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div>` : ''}
      </div>

      <div class="champ"><span class="etiquette">Photo</span>
        <div class="zone-photo">${apercu}
          <div><label class="btn" for="f-photo">📷 ${b.photo || b._photoNouvelle ? 'Changer la photo' : 'Choisir une photo'}</label>
          <input type="file" id="f-photo" accept="image/*" hidden>
          ${b.photo || b._photoNouvelle ? `<button type="button" class="btn discret" data-action="retirer-photo">Retirer</button>` : ''}
          <p class="aide">Deux copies sont enregistrées : une petite pour l'application, une grande pour le futur livre.</p></div>
        </div></div>

      <div class="champ"><span class="etiquette">Ingrédients</span>
        <p class="aide">Pour aller vite : <button type="button" class="btn discret" style="min-height:40px;padding:.2rem .8rem" data-action="coller-ingr">📋 Coller une liste d'ingrédients</button></p>
        <div class="entete-ingr"><span>Quantité</span><span>Unité</span><span>Ingrédient (ce qu'on achète)</span><span>Précision</span><span>Rayon (courses)</span><span></span></div>
        <div id="lignes-ingr">${b.ingredients.map((i, n) => ligneIngredient(i, n)).join('')}</div>
        <button type="button" class="btn discret" data-action="ajout-ingr">＋ Ajouter un ingrédient</button>
      </div>

      <div class="champ"><label for="f-etapes">Préparation</label>
        <p class="aide">Une étape par ligne.</p>
        <textarea id="f-etapes" rows="8" placeholder="Préchauffer le four à 180 °C.&#10;Mélanger la farine et le sucre.&#10;…">${echap((b.etapes || []).join('\n'))}</textarea></div>

      <div class="champ"><label for="f-notes">Astuce (facultatif)</label>
        <textarea id="f-notes" rows="3" style="min-height:4rem">${echap(b.notes || '')}</textarea></div>

      <div class="champ"><label for="f-histoire">📖 Histoire de la recette (pour le livre)</label>
        <p class="aide">Facultatif. D'où vient cette recette, qui la faisait, pour quelles occasions… N'apparaît que dans le livre.</p>
        <textarea id="f-histoire" rows="4" style="min-height:5rem" placeholder="ex. : La recette de Mamie, qu'elle faisait pour chaque Noël…">${echap(b.histoire || '')}</textarea></div>

      <div class="rangee-btn">
        <button type="submit" class="btn principal grand">💾 Enregistrer la recette</button>
        <a class="btn grand discret" href="${id ? '#/recette/' + encodeURIComponent(id) : '#/recettes'}">Annuler</a>
      </div>
    </form>`;
}
function ligneIngredient(i, n) {
  return `<div class="ligne-ingr" data-n="${n}">
    <input type="text" inputmode="decimal" class="q-ingr" value="${i.q != null ? echap(String(i.q).replace('.', ',')) : ''}" placeholder="Qté" aria-label="Quantité">
    <input type="text" class="u-ingr" list="liste-unites" value="${echap(i.u || '')}" placeholder="unité" aria-label="Unité">
    <input type="text" class="nom-ingr" value="${echap(i.nom)}" placeholder="ex. : oignon" aria-label="Ingrédient">
    <input type="text" class="detail-ingr" value="${echap(i.detail || '')}" placeholder="ex. : émincés" aria-label="Précision">
    <select class="rayon-ingr" aria-label="Rayon">${RAYONS.map(r => `<option ${i.rayon === r ? 'selected' : ''}>${r}</option>`).join('')}</select>
    <button type="button" data-action="suppr-ingr" data-n="${n}" aria-label="Retirer cet ingrédient">✕</button>
    <label class="accomp-ingr" title="Accompagnement prévu avec le plat, qu'on peut remplacer au menu"><input type="checkbox" class="acc-ingr" ${i.accomp ? 'checked' : ''}> accompagnement (facultatif)</label>
  </div>`;
}
/* Relit le formulaire dans le brouillon (avant de redessiner) */
function lireFormulaire() {
  const b = etat.brouillon; if (!b || !$('#form-recette')) return;
  b.titre = $('#f-titre').value.trim();
  b.categorie = $('#f-cat').value;
  b.portions = Math.max(1, parseInt($('#f-port').value) || 4);
  b.tempsPrep = parseInt($('#f-prep').value) || '';
  b.tempsCuisson = parseInt($('#f-cuis').value) || '';
  b.ingredients = [...document.querySelectorAll('.ligne-ingr')].map(l => ({
    q: lireNombre($('.q-ingr', l).value), u: $('.u-ingr', l).value.trim(),
    nom: $('.nom-ingr', l).value.trim(), detail: $('.detail-ingr', l).value.trim(), rayon: $('.rayon-ingr', l).value,
    ...($('.acc-ingr', l).checked ? { accomp: true } : {})
  }));
  b.etapes = $('#f-etapes').value.split('\n').map(s => s.replace(/^\s*\d+[.)-]\s*/, '').trim()).filter(Boolean);
  b.notes = $('#f-notes').value.trim();
  b.histoire = $('#f-histoire').value.trim();
  b.viande = $('#f-viande') ? $('#f-viande').value : '';
  b.type = $('#f-type') ? $('#f-type').value : '';
}

/* Recadre la photo à une taille maximale. Le passage par le canevas efface aussi
   les informations cachées de l'appareil (dont la position GPS). */
async function reduirePhoto(fichier, max = 1200, qualite = 0.82) {
  const url = URL.createObjectURL(fichier);
  const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = url; });
  const ech = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * ech); c.height = Math.round(img.height * ech);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  return c.toDataURL('image/jpeg', qualite);
}

async function enregistrerRecette() {
  lireFormulaire();
  const b = etat.brouillon;
  if (!b.titre) { toast('Il manque le nom de la recette.'); $('#f-titre').focus(); return; }
  b.ingredients = b.ingredients.filter(i => i.nom);
  attente(true, 'Enregistrement de la recette…');
  try {
    const nouvelle = !b.id;
    if (nouvelle) b.id = nouvelId(b.titre);
    const anciennePhoto = recette(b.id)?.photo, ancienneLivre = recette(b.id)?.photoLivre;
    if (b._photoNouvelle) {
      attente(true, 'Envoi de la photo…');
      const nom = `${b.id}-${Date.now().toString(36)}.jpg`;
      await ecrireFichierGh('photos/' + nom, b._photoNouvelle.split(',')[1], `Photo : ${b.titre}`);
      etat.photosTemp['photos/' + nom] = b._photoNouvelle;
      b.photo = 'photos/' + nom;
      // grande copie pour le livre (3000 pixels au plus)
      b.photoLivre = '';
      if (b._fichier) {
        attente(true, 'Envoi de la grande photo pour le livre…');
        try {
          const grande = await reduirePhoto(b._fichier, 3000, 0.9);
          await ecrireFichierGh('photos/livre/' + nom, grande.split(',')[1], `Photo pour le livre : ${b.titre}`);
          b.photoLivre = 'photos/livre/' + nom;
        } catch (e) { console.warn(e); toast('La grande photo pour le livre n\'a pas pu être enregistrée.', 4000); }
      }
    }
    if (!b.photo) b.photoLivre = '';
    const propre = { id: b.id, titre: b.titre, categorie: b.categorie, portions: b.portions, tempsPrep: b.tempsPrep || null, tempsCuisson: b.tempsCuisson || null, photo: b.photo || '', photoLivre: b.photoLivre || '', viande: b.viande || '', type: b.type || '', ingredients: b.ingredients, etapes: b.etapes, notes: b.notes, histoire: b.histoire || '' };
    attente(true, 'Enregistrement de la recette…');
    await modifierRecettesGh(liste => {
      const i = liste.findIndex(r => r.id === propre.id);
      if (i >= 0) liste[i] = propre; else liste.push(propre);
      return liste;
    }, `${nouvelle ? 'Ajout' : 'Modification'} : ${b.titre}`);
    if (anciennePhoto && anciennePhoto !== propre.photo) supprimerFichierGh(anciennePhoto, `Ancienne photo : ${b.titre}`).catch(() => { });
    if (ancienneLivre && ancienneLivre !== propre.photoLivre) supprimerFichierGh(ancienneLivre, `Ancienne photo livre : ${b.titre}`).catch(() => { });
    etat.brouillon = null;
    attente(false);
    toast('✅ Recette enregistrée. Visible sur les téléphones d\'ici 1 à 2 minutes.', 4500);
    location.hash = '#/recette/' + encodeURIComponent(propre.id);
  } catch (e) {
    attente(false);
    console.error(e);
    ouvrirModale(`<h2>L'enregistrement n'a pas marché</h2><div class="encart alerte">${echap(e.message)}</div>
      <p>Vérifiez la connexion Internet, puis réessayez. Si le problème continue, vérifiez le jeton dans les réglages.</p>
      <div class="rangee-btn"><button class="btn principal grand" data-action="fermer-modale">J'ai compris</button></div>`);
  }
}

/* ----- Réglages ----- */
function vueReglages() {
  const c = config() || {};
  const d = depotDetecte();
  return `
    <a class="btn retour discret" href="#/recettes">← Retour aux recettes</a>
    <h1>Réglages</h1>
    <div class="encart">Ces réglages servent <strong>uniquement sur l'ordinateur où l'on ajoute les recettes</strong>.
    Pour simplement consulter, imprimer et faire les courses, il n'y a rien à régler.</div>
    <form class="formulaire" data-action="sauver-reglages">
      <div class="ligne-3">
        <div class="champ"><label for="r-proprio">Compte GitHub</label><input type="text" id="r-proprio" value="${echap(c.proprio || d.proprio)}"></div>
        <div class="champ"><label for="r-depot">Nom du dépôt</label><input type="text" id="r-depot" value="${echap(c.depot || d.depot)}"></div>
        <div class="champ"><label for="r-branche">Branche</label><input type="text" id="r-branche" value="${echap(c.branche || 'main')}"></div>
      </div>
      <div class="champ"><label for="r-jeton">Jeton d'accès GitHub</label>
        <p class="aide">Un jeton « fine-grained » limité à ce dépôt, avec la permission <em>Contents : Read and write</em>. Il reste sur cet ordinateur.</p>
        <input type="password" id="r-jeton" value="${echap(c.jeton || '')}" placeholder="github_pat_…"></div>
      <div class="rangee-btn">
        <button class="btn principal grand" type="submit">Enregistrer et tester</button>
        ${c.jeton ? `<button class="btn grand danger" type="button" data-action="oublier-jeton">Oublier le jeton</button>` : ''}
      </div>
      <p class="aide">État : ${estGestion() ? '✅ mode gestion actif (ajout et modification possibles)' : 'consultation seule'}</p>
    </form>
    <h2 style="margin-top:2rem">Sauvegarde</h2>
    <div class="rangee-btn"><button class="btn" data-action="exporter">💾 Télécharger une copie de toutes les recettes</button></div>`;
}

/* =========================================================
   ROUTAGE ET AFFICHAGE
   ========================================================= */
function afficher() {
  const [, page, param] = (location.hash || '#/recettes').split('/');
  const id = param ? decodeURIComponent(param) : '';
  const app = $('#app');
  let html, onglet = page;
  switch (page) {
    case 'recette': html = vueRecette(id); onglet = 'recettes'; break;
    case 'semaine': html = vueSemaine(); break;
    case 'courses': html = vueCourses(); break;
    case 'ajouter': html = vueEdition(''); onglet = 'recettes'; break;
    case 'modifier': html = vueEdition(id); onglet = 'recettes'; break;
    case 'reglages': html = vueReglages(); break;
    default: html = vueRecettes(); onglet = 'recettes';
  }
  if (page !== 'ajouter' && page !== 'modifier') etat.brouillon = null;
  app.innerHTML = html;
  document.querySelectorAll('[data-onglet]').forEach(a => a.classList.toggle('actif', a.dataset.onglet === onglet));
  const titres = { recette: recette(id)?.titre, semaine: 'Menu de la semaine', courses: 'Liste de courses', reglages: 'Réglages' };
  document.title = (titres[page] ? titres[page] + ' — ' : '') + 'Nos recettes';
  if (!document.getElementById('liste-unites')) {
    const dl = document.createElement('datalist'); dl.id = 'liste-unites';
    dl.innerHTML = UNITES.filter(Boolean).map(u => `<option value="${u}">`).join('');
    document.body.appendChild(dl);
  }
}
function redessinerEnGardantPosition() { const y = window.scrollY; afficher(); window.scrollTo(0, y); }

window.addEventListener('hashchange', () => {
  fermerModale(); afficher(); window.scrollTo(0, 0);
  if (/^#\/(courses|semaine)/.test(location.hash)) rechargerPlanning();
});

/* ----- Choisir un plat pour une case du menu ----- */
function ouvrirChoixPlat(cle, texte = '', n = '') {
  const liste = etat.recettes
    .filter(r => !texte || normaliser(r.titre).includes(normaliser(texte)))
    .sort((a, b) => a.titre.localeCompare(b.titre, 'fr'));
  const grille = liste.map(r => `<button class="choix" data-action="choisir-plat" data-cle="${cle}" data-n="${n}" data-id="${echap(r.id)}">${imgRecette(r, 'carte-photo')}<span>${echap(r.titre)}</span></button>`).join('');
  if (!$('#modale').hidden && $('#choix-resultats')) { $('#choix-resultats').innerHTML = grille || '<p>Aucune recette trouvée.</p>'; return; }
  const deja = platsDe(cle).map(p => recette(p.id)?.titre).filter(Boolean);
  ouvrirModale(`<h2>${nomRepas(cle)} : ${n !== '' ? 'par quoi remplacer ?' : deja.length ? 'ajouter un plat' : 'quel plat ?'}</h2>
    ${n === '' && deja.length ? `<p class="aide">Déjà prévu : ${echap(deja.join(', '))}</p>` : ''}
    <input type="search" class="recherche" id="choix-recherche" data-cle="${cle}" data-n="${n}" placeholder="Chercher…" aria-label="Chercher une recette">
    <div class="choix-liste" id="choix-resultats">${grille || '<p>Aucune recette pour le moment.</p>'}</div>`);
}
function ouvrirPlat(cle, n) {
  const p = platsDe(cle)[n];
  if (!p) return ouvrirChoixPlat(cle);
  const r = recette(p.id);
  ouvrirModale(`<h2>${nomRepas(cle)}</h2>
    <p style="font-size:1.3rem;font-weight:600">${p.restes ? '♻️ Restes : ' : ''}${echap(r ? r.titre : 'Recette supprimée')}</p>
    ${p.restes ? '<p class="aide">Ce sont des restes : le plat est déjà compté dans les quantités achetées. L\'accompagnement, lui, se choisit ici.</p>' : ''}
    <div class="portions" style="margin-bottom:1rem">
      <button data-action="portions-case" data-cle="${cle}" data-n="${n}" data-delta="-1" aria-label="Une personne de moins">−</button>
      <span class="nb">${p.portions}</span>
      <button data-action="portions-case" data-cle="${cle}" data-n="${n}" data-delta="1" aria-label="Une personne de plus">+</button>
      <span class="lib">personne${p.portions > 1 ? 's' : ''}</span>
    </div>
    ${r && r.categorie !== 'Accompagnement' ? (() => {
      const choix = p.accomps || accompsDefaut(r);
      const options = [...(aUnPrevu(r) ? [[PREVU, nomPrevu(r) + ' (avec le plat)']] : []), ...accompagnements().map(a => [a.id, a.titre])];
      return `<h3 class="sous-titre">Accompagnement</h3>
      <div class="puces-hab" style="margin-bottom:1rem">
        <button class="puce-hab ${!choix.length ? 'choisi' : ''}" data-action="accomp" data-cle="${cle}" data-n="${n}" data-acc="">${!choix.length ? '✓ ' : ''}Aucun</button>
        ${options.map(([id, nom]) => `<button class="puce-hab ${choix.includes(id) ? 'choisi' : ''}" data-action="accomp" data-cle="${cle}" data-n="${n}" data-acc="${echap(id)}">${choix.includes(id) ? '✓ ' : ''}${echap(nom)}</button>`).join('')}
      </div>
      ${!accompagnements().length ? '' : '<p class="aide">On peut en choisir plusieurs. Pour en créer un nouveau : ➕ Ajouter une recette, catégorie « Accompagnement ».</p>'}`;
    })() : ''}
    <div class="rangee-btn" style="flex-direction:column">
      ${r ? `<a class="btn principal grand large" href="#/recette/${encodeURIComponent(r.id)}">📖 Voir la recette</a>` : ''}
      ${r && !p.restes ? `<button class="btn grand large ${p.congel ? 'vert' : ''}" data-action="congel" data-cle="${cle}" data-n="${n}" aria-pressed="${!!p.congel}">🧊 ${p.congel ? 'Vient du congélateur : oui (rien à acheter)' : 'Ce plat vient du congélateur'}</button>` : ''}
      <button class="btn grand large" data-action="ajouter-plat" data-cle="${cle}">＋ Ajouter un autre plat à ce repas</button>
      <button class="btn grand large" data-action="changer-plat" data-cle="${cle}" data-n="${n}">🔄 Remplacer par un autre plat</button>
      <button class="btn grand large danger" data-action="retirer-plat" data-cle="${cle}" data-n="${n}">Enlever ce plat du menu</button>
    </div>`);
}
function ouvrirChoixCreneau(id) {
  const r = recette(id);
  let g = `<div></div><strong style="text-align:center">☀️ Midi</strong><strong style="text-align:center">🌙 Soir</strong>`;
  JOURS.forEach((j, ij) => {
    g += `<strong>${j}</strong>`;
    REPAS.forEach(rp => {
      const cle = `${ij}-${rp}`, noms = platsDe(cle).map(p => recette(p.id)?.titre).filter(Boolean);
      const dejaLa = platsDe(cle).some(p => p.id === id);
      g += `<button class="btn ${noms.length ? 'occupe' : ''}" data-action="mettre-creneau" data-cle="${cle}" data-id="${echap(id)}" ${dejaLa ? 'disabled' : ''} title="${echap(noms.join(' + '))}">${dejaLa ? '✓ Déjà prévu' : noms.length ? '＋ ' + echap(noms.join(' + ')) : 'Libre'}</button>`;
    });
  });
  ouvrirModale(`<h2>Quand voulez-vous faire « ${echap(r.titre)} » ?</h2>
    <p class="aide">Un repas déjà rempli garde ses plats : celui-ci s'y ajoute.</p><div class="grille-creneaux">${g}</div>`);
}

/* ----- Gestion de tous les clics ----- */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-action]'); if (!el) return;
  const a = el.dataset.action;
  if (el.tagName === 'FORM' || el.tagName === 'INPUT' && el.type === 'checkbox') return;
  switch (a) {
    case 'fermer-modale': etat.restesEnAttente = null; fermerModale(); break;
    case 'confirmer-oui': fermerModale(); confirmer._fn && confirmer._fn(); break;
    case 'imprimer': window.print(); break;
    case 'filtre-cat': Object.assign(etat.filtre, { categorie: el.dataset.cat, viande: '', type: '' }); afficher(); break;
    case 'filtre': etat.filtre[el.dataset.champ] = el.dataset.val; afficher(); break;
    case 'filtre-restes': etat.filtre.restes = !etat.filtre.restes; afficher(); break;
    case 'effacer-recherche': etat.filtre = { texte: '', categorie: '', viande: '', type: '', restes: false }; afficher(); break;
    case 'portions': {
      const r = recette(el.dataset.id); etat.portionsVues = etat.portionsVues || {};
      const v = (etat.portionsVues[r.id] || r.portions || 4) + Number(el.dataset.delta);
      etat.portionsVues[r.id] = Math.max(1, Math.min(50, v)); redessinerEnGardantPosition(); break;
    }
    case 'ajouter-semaine': ouvrirChoixCreneau(el.dataset.id); break;
    case 'mettre-creneau': {
      const r = recette(el.dataset.id);
      ajouterPlat(el.dataset.cle, r, etat.portionsVues?.[r.id]);
      sauverPlanning(); fermerModale();
      toast(`📅 Ajouté au menu : ${nomRepas(el.dataset.cle)}`); proposerRestes(); break;
    }
    case 'plat': ouvrirPlat(el.dataset.cle, Number(el.dataset.n)); break;
    case 'ajouter-plat': fermerModale(); ouvrirChoixPlat(el.dataset.cle); break;
    case 'changer-plat': fermerModale(); ouvrirChoixPlat(el.dataset.cle, '', el.dataset.n); break;
    case 'choisir-plat': {
      const r = recette(el.dataset.id), cle = el.dataset.cle;
      if (el.dataset.n !== '') {   // remplacement
        const plats = [...platsDe(cle)], n = Number(el.dataset.n), ancien = plats[n];
        if (plats.some((p, i) => p.id === r.id && i !== n)) { toast('Ce plat est déjà prévu à ce repas.'); break; }
        plats[n] = { id: r.id, portions: ancien?.portions || convives(cle) };
        etat.planning.repas[cle] = rangerPlats(plats);
      } else if (!ajouterPlat(cle, r)) { toast('Ce plat est déjà prévu à ce repas.'); break; }
      sauverPlanning(); fermerModale(); redessinerEnGardantPosition(); proposerRestes(); break;
    }
    case 'placer-restes': {
      const a = etat.restesEnAttente; if (!a) { fermerModale(); break; }
      const cle = el.dataset.cle, part = Math.min(a.reste, convives(cle));
      const plats = [...platsDe(cle)], ex = plats.find(p => p.id === a.id && p.restes);
      // les restes reprennent l'accompagnement du plat d'origine ; on peut le changer ensuite
      const origine = platsDe(a.de).find(p => p.id === a.id && !p.restes);
      if (ex) ex.portions += part; else plats.push({ id: a.id, portions: part, restes: true, restesDe: a.de, accomps: [...(origine?.accomps || [])] });
      etat.planning.repas[cle] = rangerPlats(plats);
      a.reste -= part; sauverPlanning(); redessinerEnGardantPosition();
      if (a.reste > 0) proposerRestes();
      else { etat.restesEnAttente = null; fermerModale(); toast(`♻️ Restes prévus : ${nomRepas(cle)}`); }
      break;
    }
    case 'accomp': {
      const p = platsDe(el.dataset.cle)[Number(el.dataset.n)], r = recette(p.id), acc = el.dataset.acc;
      let choix = [...(p.accomps || accompsDefaut(r))];
      if (!acc) choix = [];
      else if (choix.includes(acc)) choix = choix.filter(x => x !== acc); else choix.push(acc);
      p.accomps = choix; sauverPlanning(); ouvrirPlat(el.dataset.cle, Number(el.dataset.n)); redessinerEnGardantPosition(); break;
    }
    case 'pas-de-restes': etat.restesEnAttente = null; fermerModale(); break;
    case 'congel': {
      const cle = el.dataset.cle, n = Number(el.dataset.n), p = platsDe(cle)[n];
      p.congel = !p.congel;
      if (p.congel) {
        // rien n'est cuisiné : on retire les restes qui avaient été prévus à partir de ce plat
        let retires = 0;
        for (const [k, ps] of Object.entries(etat.planning.repas)) {
          const garde = ps.filter(x => !(x.restes && x.id === p.id && x.restesDe === cle));
          retires += ps.length - garde.length;
          if (garde.length) etat.planning.repas[k] = garde; else delete etat.planning.repas[k];
        }
        toast(retires ? '🧊 Du congélateur : rien à acheter. Les restes prévus ont été retirés.' : '🧊 Du congélateur : rien à acheter pour ce plat.', 3500);
      }
      sauverPlanning(); ouvrirPlat(cle, platsDe(cle).indexOf(p)); redessinerEnGardantPosition(); break;
    }
    case 'retirer-plat': {
      const cle = el.dataset.cle, retire = platsDe(cle)[Number(el.dataset.n)];
      const plats = platsDe(cle).filter((_, i) => i !== Number(el.dataset.n));
      if (plats.length) etat.planning.repas[cle] = plats; else delete etat.planning.repas[cle];
      // enlever le plat enlève aussi ses restes
      if (retire && !retire.restes) for (const [k, ps] of Object.entries(etat.planning.repas)) {
        const garde = ps.filter(p => !(p.restes && p.id === retire.id && p.restesDe === cle));
        if (garde.length) etat.planning.repas[k] = garde; else delete etat.planning.repas[k];
      }
      sauverPlanning(); fermerModale(); redessinerEnGardantPosition(); break;
    }
    case 'portions-case': {
      const n = Number(el.dataset.n), p = platsDe(el.dataset.cle)[n];
      p.portions = Math.max(1, Math.min(50, p.portions + Number(el.dataset.delta)));
      sauverPlanning(); ouvrirPlat(el.dataset.cle, n); redessinerEnGardantPosition(); break;
    }
    case 'vacances': {
      const avant = { ...etat.planning };
      etat.planning.vacances = !etat.planning.vacances;
      // les midis d'école déjà remplis suivent le changement s'ils avaient le nombre habituel
      for (const [cle, plats] of Object.entries(etat.planning.repas)) {
        if (!estMidiEcole(cle)) continue;
        const ancien = avant.vacances ? FOYER : 2;
        plats.forEach(p => { if (p.portions === ancien) p.portions = convives(cle); });
      }
      sauverPlanning(); redessinerEnGardantPosition(); break;
    }
    case 'vider-semaine':
      confirmer('Effacer le menu ?', 'Tous les plats de la semaine seront enlevés, ainsi que les produits ajoutés à la liste de courses. Les recettes, elles, ne sont pas supprimées.', 'Oui, effacer le menu', () => {
        etat.planning.repas = {}; etat.planning.achats = []; etat.planning.ajouts = []; etat.planning.qtes = {};
        etat.planning.pris = {}; sauverPlanning(); afficher();
      }, true); break;
    case 'vider-liste':
      confirmer('Retirer les produits ajoutés ?', 'Les produits du quotidien, les courses habituelles et les articles ajoutés à la main seront retirés de la liste. Le menu de la semaine ne change pas.', 'Oui, les retirer', () => {
        etat.planning.achats = []; etat.planning.ajouts = []; etat.planning.pris = {}; etat.planning.qtes = {}; sauverPlanning(); redessinerEnGardantPosition();
      }, true); break;
    case 'hab': {
      const nom = el.dataset.nom, liste = achats(), i = liste.indexOf(nom);
      if (i >= 0) liste.splice(i, 1); else liste.push(nom);
      sauverPlanning(); redessinerEnGardantPosition();
      toast(i >= 0 ? `Retiré de la liste : ${nom}` : `🛒 Ajouté à la liste : ${nom}`, 1800); break;
    }
    case 'modifier-habituels':
      ouvrirModale(`<h2>Modifier les listes de produits</h2><p class="aide">Un produit par ligne. Ces listes sont partagées entre vos appareils.</p>
        ${catalogue().map((c, ic) => c.groupes.map((g, ig) => `<div class="champ"><label for="hab-${ic}-${ig}">${echap(c.titre)}${g.titre ? ' — ' + echap(g.titre) : ''}</label>
          <textarea id="hab-${ic}-${ig}" rows="8">${echap(g.items.join('\n'))}</textarea></div>`).join('')).join('')}
        <div class="rangee-btn"><button class="btn principal grand" data-action="sauver-habituels">Enregistrer</button>
        <button class="btn grand discret" data-action="fermer-modale">Annuler</button></div>`);
      break;
    case 'sauver-habituels': {
      const nouveau = JSON.parse(JSON.stringify(catalogue()));
      nouveau.forEach((c, ic) => c.groupes.forEach((g, ig) => {
        g.items = [...new Set($('#hab-' + ic + '-' + ig).value.split('\n').map(x => x.trim()).filter(Boolean))];
      }));
      etat.planning.habituels = nouveau;
      const tous = new Set(nouveau.flatMap(c => c.groupes.flatMap(g => g.items)));
      etat.planning.achats = achats().filter(n => tous.has(n));
      sauverPlanning(); fermerModale(); redessinerEnGardantPosition(); toast('Listes enregistrées.'); break;
    }
    case 'decocher': etat.planning.pris = {}; sauverPlanning(); redessinerEnGardantPosition(); break;
    case 'qte-ajout': {
      e.preventDefault();   // ne pas cocher l'article en touchant − ou +
      const cle = el.dataset.cle, n = Math.max(1, Math.min(99, qteAjout(cle) + Number(el.dataset.delta)));
      if (n === 1) delete qtes()[cle]; else qtes()[cle] = n;
      sauverPlanning(); redessinerEnGardantPosition(); break;
    }
    case 'actualiser': attente(true, 'Mise à jour…'); await rechargerPlanning(); attente(false); afficher(); toast('Liste à jour.'); break;
    case 'suppr-ajout': e.preventDefault(); etat.planning.ajouts = ajoutsListe().filter(x => x.cle !== el.dataset.cle); sauverPlanning(); redessinerEnGardantPosition(); break;
    case 'partager-courses': partagerCourses(); break;
    case 'supprimer-recette': {
      const r = recette(el.dataset.id);
      confirmer('Supprimer cette recette ?', `« ${echap(r.titre)} » sera définitivement supprimée.`, 'Oui, supprimer', async () => {
        attente(true, 'Suppression…');
        try {
          await modifierRecettesGh(l => l.filter(x => x.id !== r.id), `Suppression : ${r.titre}`);
          if (r.photo) supprimerFichierGh(r.photo, `Photo supprimée : ${r.titre}`).catch(() => { });
          for (const [k, plats] of Object.entries(etat.planning.repas)) {
            const reste = plats.filter(p => p.id !== r.id);
            if (reste.length) etat.planning.repas[k] = reste; else delete etat.planning.repas[k];
          }
          sauverPlanning(); attente(false); toast('Recette supprimée.'); location.hash = '#/recettes';
        } catch (err) { attente(false); toast('La suppression a échoué : ' + err.message, 6000); }
      }, true); break;
    }
    case 'ajout-ingr': lireFormulaire(); etat.brouillon.ingredients.push({ q: null, u: '', nom: '', rayon: 'Autre' }); redessinerEnGardantPosition();
      document.querySelectorAll('.q-ingr')[etat.brouillon.ingredients.length - 1]?.focus(); break;
    case 'suppr-ingr': lireFormulaire(); etat.brouillon.ingredients.splice(Number(el.dataset.n), 1); redessinerEnGardantPosition(); break;
    case 'coller-ingr':
      ouvrirModale(`<h2>Coller une liste d'ingrédients</h2>
        <p class="aide">Un ingrédient par ligne, par exemple : <em>200 g de farine</em>, <em>3 œufs</em>, <em>20 cl de crème</em>. Le rayon est deviné automatiquement.</p>
        <textarea id="texte-ingr" rows="10"></textarea>
        <div class="rangee-btn"><button class="btn principal grand" data-action="valider-coller">Ajouter ces ingrédients</button></div>`);
      break;
    case 'valider-coller': {
      lireFormulaire();
      const nouv = $('#texte-ingr').value.split('\n').map(analyserLigne).filter(Boolean);
      etat.brouillon.ingredients = etat.brouillon.ingredients.filter(i => i.nom).concat(nouv);
      fermerModale(); redessinerEnGardantPosition(); toast(`${nouv.length} ingrédient(s) ajouté(s). Vérifiez-les.`); break;
    }
    case 'retirer-photo': lireFormulaire(); etat.brouillon.photo = ''; etat.brouillon.photoLivre = ''; etat.brouillon._photoNouvelle = null; etat.brouillon._fichier = null; redessinerEnGardantPosition(); break;
    case 'oublier-jeton': localStorage.removeItem('recettes-github'); toast('Jeton oublié sur cet ordinateur.'); afficher(); break;
    case 'exporter': {
      const blob = new Blob([JSON.stringify(etat.recettes, null, 2)], { type: 'application/json' });
      const lien = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `recettes-${new Date().toISOString().slice(0, 10)}.json` });
      lien.click(); break;
    }
  }
});

document.addEventListener('change', async e => {
  const el = e.target;
  if (el.dataset.action === 'cocher') {
    if (el.checked) pris()[el.dataset.cle] = 1; else delete pris()[el.dataset.cle];
    sauverPlanning();
    el.closest('.article').classList.toggle('coche', el.checked);
    // l'article sort de la liste (ou y revient) après un court instant, pour voir ce qu'on a touché
    clearTimeout(etat._tCoche); etat._tCoche = setTimeout(redessinerEnGardantPosition, 450);
  }
  if (el.id === 'f-cat') {
    lireFormulaire();
    if (el.value === 'Accompagnement' && !etat.brouillon.id) etat.brouillon.portions = 1;   // quantités pour 1 personne
    redessinerEnGardantPosition();
  }
  if (el.classList.contains('nom-ingr')) { // devine le rayon quand on tape le nom
    const sel = $('.rayon-ingr', el.closest('.ligne-ingr'));
    if (sel.value === 'Autre') sel.value = devinerRayon(el.value);
  }
  if (el.id === 'f-photo' && el.files[0]) {
    lireFormulaire(); attente(true, 'Préparation de la photo…');
    try { etat.brouillon._photoNouvelle = await reduirePhoto(el.files[0]); etat.brouillon._fichier = el.files[0]; }
    catch { toast('Cette image n\'a pas pu être lue.'); }
    attente(false); redessinerEnGardantPosition();
  }
});

document.addEventListener('input', e => {
  if (e.target.id === 'recherche') {
    etat.filtre.texte = e.target.value;
    $('#resultats').innerHTML = vueRecettes(true);
  }
  if (e.target.id === 'choix-recherche') ouvrirChoixPlat(e.target.dataset.cle, e.target.value, e.target.dataset.n);
});

document.addEventListener('submit', async e => {
  e.preventDefault();
  const a = e.target.dataset.action;
  if (a === 'enregistrer') enregistrerRecette();
  if (a === 'ajout-article') {
    const v = $('#nouvel-article').value.trim(); if (!v) return;
    ajoutsListe().push({ cle: 'perso-' + Date.now(), nom: v }); sauverPlanning();
    redessinerEnGardantPosition(); $('#nouvel-article').focus();
  }
  if (a === 'sauver-reglages') {
    const c = { proprio: $('#r-proprio').value.trim(), depot: $('#r-depot').value.trim(), branche: $('#r-branche').value.trim() || 'main', jeton: $('#r-jeton').value.trim() };
    ecrireLocal('recettes-github', c);
    attente(true, 'Test de la connexion…');
    try {
      await lireFichierGh('data/recettes.json');
      attente(false); toast('✅ Connexion réussie : vous pouvez ajouter des recettes.', 4000);
      await charger(); location.hash = '#/recettes';
    } catch (err) {
      attente(false);
      ouvrirModale(`<h2>La connexion a échoué</h2><div class="encart alerte">${echap(err.message)}</div><p>Vérifiez le nom du compte, du dépôt et le jeton.</p>
        <div class="rangee-btn"><button class="btn principal grand" data-action="fermer-modale">J'ai compris</button></div>`);
    }
  }
});

document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modale').hidden) { etat.restesEnAttente = null; fermerModale(); } });

async function partagerCourses() {
  const articles = calculerCourses();
  const parRayon = {};
  for (const a of articles) if (!pris()[a.cle]) (parRayon[a.rayon] = parRayon[a.rayon] || []).push(a);
  let texte = '🛒 Liste de courses\n';
  for (const r of RAYONS_LISTE()) if (parRayon[r]) texte += `\n${r.toUpperCase()}\n` + parRayon[r].map(a => `- ${a.cle.startsWith('hab|') ? avecQte(a.cle, a.nom) : (a.texteQ ? a.texteQ + ' ' : '') + a.nom}`).join('\n') + '\n';
  const perso = ajoutsListe().filter(a => !pris()[a.cle]);
  if (perso.length) texte += '\nAUTRES\n' + perso.map(a => '- ' + avecQte(a.cle, a.nom)).join('\n') + '\n';
  if (navigator.share) { try { await navigator.share({ title: 'Liste de courses', text: texte }); } catch { } return; }
  try { await navigator.clipboard.writeText(texte); toast('📋 Liste copiée : collez-la dans un SMS ou un e-mail.', 4500); }
  catch { ouvrirModale(`<h2>Liste de courses</h2><textarea rows="15">${echap(texte)}</textarea>`); }
}

/* ---------------- Démarrage ---------------- */
(async function demarrer() {
  await charger();
  afficher();
})();
