/* ===========================================================================
   Correction automatique + suggestions de mots (100 % local, sans API)
   ---------------------------------------------------------------------------
   • Dictionnaire de fréquence courante + vocabulaire boutique / WhatsApp.
   • Corrections de fautes fréquentes et d'accents au moment de la frappe.
   • Suggestions par préfixe, par proximité (Levenshtein) et par enchaînement.
   =========================================================================== */

const MOTS_FR = `
bonjour bonsoir salut coucou merci beaucoup bienvenue plaisir enchanté
madame monsieur mademoiselle cher chère chers chères client cliente clients clientes
équipe boutique magasin commerce entreprise société service accueil
produit produits article articles commande commandes commander commandez
achat achats acheter achetez panier livraison livraisons livrer livré livrée
domicile retrait retirer récupérer récupération adresse ville pays quartier
téléphone numéro numéros contact contacter appelez appel message messages
whatsapp sms e-mail email lien site internet page profil compte
disponible disponibles disponibilité stock rupture réassort arrivage nouveauté
nouveautés nouveau nouvelle nouveaux nouvelles collection modèle modèles
prix tarif tarifs promotion promotions offre offres réduction réductions remise
remises solde soldes gratuit gratuite gratuits gratuites cadeau cadeaux
qualité quantité choix meilleur meilleure meilleurs meilleures exclusivité
exceptionnel exceptionnelle limité limitée limités limitées valable valables
jusqu'à aujourd'hui demain hier maintenant bientôt rapidement vite
ouverture fermeture horaire horaires jour jours semaine semaines mois année
lundi mardi mercredi jeudi vendredi samedi dimanche matin après-midi soir
information informations info infos annonce annonces actualité actualités
besoin envie question demande réponse renseignement renseignements
commande prête préparée préparé expédiée expédié livrée livré
colis paquet article achat paiement payer payé facture reçu ticket
merci remercie remercions confiance fidélité fidèle retour revenir
avis commentaire étoiles satisfaction recommander recommande
profiter profitez bénéficier bénéficiez découvrir découvrez découverte
cliquez cliquer lien ci-dessous ici dessus
rendez-vous rendezvous visite visiter passer passez venir venez
ouvrir ouvert fermé fermée
petit petite petits petites grand grande grands grandes
beau belle beaux belles bon bonne bons bonnes
nouveau nouvelle récent récente
possible impossible simple rapidement directement
avec sans pour par dans sur sous entre chez vers
votre vos notre nos mon ma mes ton ta tes leur leurs
vous nous je tu il elle on ils elles
est sont était étaient sera seront a avons avez ont
être avoir faire aller venir pouvoir vouloir devoir savoir
peux pouvez peut pouvons veux voulez veut voulons
dois devez doit devons vais allez va allons
suis êtes sommes
ce cette ces cet celui celle ceux celles
qui que quoi dont où quand comment pourquoi parce
et ou mais donc car si alors aussi encore déjà très trop
plus moins bien mal mieux meilleur pire tout tous toute toutes
chaque plusieurs quelques aucun aucune autre autres même
dans dehors avant après pendant depuis jusqu'à
je vous remercie cordialement salutations amicalement
exemple exemple ci-joint ci-dessus
professionnel professionnelle particulier particulière
gros détail demi-gros grossiste fournisseur partenaire
magasin boutique vitrine catalogue référence références
code promo coupon avantage avantages
stock disponible réapprovisionnement réassort
rapide sécurisé sécurisée fiable confiance
livraison gratuite offerte offert
à bientôt prochainement cordialement
`.split(/\s+/).filter(Boolean);

const CORRECTIONS_AUTO = {
  // Formules et abréviations fréquentes.
  bjr: "bonjour",
  bsr: "bonsoir",
  slt: "salut",
  cc: "coucou",
  svp: "s'il vous plaît",
  stp: "s'il te plaît",
  rdv: "rendez-vous",
  rendezvous: "rendez-vous",
  bcp: "beaucoup",
  pcq: "parce que",
  pq: "pourquoi",
  kel: "quel",
  kelle: "quelle",
  kand: "quand",
  koi: "quoi",
  jai: "j'ai",
  jadore: "j'adore",
  jattends: "j'attends",
  jattend: "j'attends",
  jsuis: "je suis",
  jvais: "je vais",
  jveux: "je veux",
  jpeux: "je peux",
  jdois: "je dois",
  cest: "c'est",
  aujourdhui: "aujourd'hui",

  // Accents et fautes très courantes.
  tres: "très",
  deja: "déjà",
  apres: "après",
  etre: "être",
  meme: "même",
  probleme: "problème",
  problemme: "problème",
  repondre: "répondre",
  reponds: "réponds",
  repond: "répond",
  repondu: "répondu",
  reponse: "réponse",
  reponses: "réponses",
  systeme: "système",
  numero: "numéro",
  numeros: "numéros",
  telephone: "téléphone",
  qualite: "qualité",
  quantite: "quantité",
  categorie: "catégorie",
  categories: "catégories",
  reduction: "réduction",
  reductions: "réductions",
  interesse: "intéressé",
  interessee: "intéressée",
  interessant: "intéressant",
  interessante: "intéressante",
  nouveaute: "nouveauté",
  nouveautes: "nouveautés",
  equipe: "équipe",
  egalement: "également",
  reception: "réception",
  receptionne: "réceptionné",
  reglement: "règlement",
  regler: "régler",
  fidelite: "fidélité",
  fidele: "fidèle",
  decouvrez: "découvrez",
  decouvrir: "découvrir",
  decouverte: "découverte",
  prevoir: "prévoir",
  prefere: "préféré",
  preferee: "préférée",
  desole: "désolé",
  desolee: "désolée",
  felicitations: "félicitations",
  chere: "chère",
  cheres: "chères",
  experience: "expérience",
  securise: "sécurisé",
  securisee: "sécurisée",
  bientot: "bientôt",
  prochainement: "prochainement",
  exclusivite: "exclusivité",
  exceptionnel: "exceptionnel",
  infiniment: "infiniment",
  sincerement: "sincèrement",

  // Fautes de frappe boutique / commande.
  commade: "commande",
  comande: "commande",
  commnde: "commande",
  commende: "commande",
  commades: "commandes",
  livraiso: "livraison",
  livrison: "livraison",
  livrason: "livraison",
  livraion: "livraison",
  livraisson: "livraison",
  disponnible: "disponible",
  disponnibles: "disponibles",
  dispo: "disponible",
  gratui: "gratuit",
  gratuiite: "gratuité",
  produit: "produit",
  produt: "produit",
  produts: "produits",
  bouique: "boutique",
  message: "message",
  messge: "message",
  mesage: "message",
  watsapp: "WhatsApp",
  wasap: "WhatsApp",
  whatssap: "WhatsApp",
  informatique: "informatique",
  information: "information",
  renseignement: "renseignement",
  renseignements: "renseignements",
  commandez: "commandez",
  profitez: "profitez",
  cliquez: "cliquez",
};

const SUIVIS = {
  bonjour: ["et", "à", "cher", "comment"],
  bonsoir: ["et", "à", "cher"],
  merci: ["pour", "de", "beaucoup", "à"],
  "s'il": ["vous", "te"],
  nous: ["vous", "avons", "sommes", "proposons", "remercions"],
  vous: ["pouvez", "êtes", "remercie", "invitons", "proposons"],
  votre: ["commande", "prochaine", "boutique", "avis", "satisfaction"],
  vos: ["commandes", "produits", "avis", "besoins"],
  notre: ["boutique", "équipe", "nouveauté", "sélection"],
  nos: ["produits", "nouveautés", "offres", "services"],
  livraison: ["gratuite", "rapide", "offerte", "disponible", "à domicile"],
  commande: ["est", "prête", "confirmée", "expédiée", "livrée", "disponible"],
  produit: ["disponible", "en stock", "nouveau", "populaire", "de qualité"],
  promotion: ["sur", "exceptionnelle", "de", "valable"],
  offre: ["spéciale", "valable", "limitée", "exceptionnelle"],
  profitez: ["de", "d'une", "maintenant", "vite"],
  cliquez: ["sur", "ici", "pour", "sur le lien"],
  contactez: ["nous", "le", "notre", "directement"],
  passez: ["commande", "nous", "voir", "en boutique"],
  venez: ["découvrir", "voir", "nous", "en profiter"],
  découvrir: ["nos", "la", "les", "notre"],
  à: ["bientôt", "domicile", "partir", "toute", "votre"],
  en: ["stock", "ligne", "boutique", "promotion"],
  sur: ["notre", "votre", "notre site", "tous"],
  pour: ["vous", "votre", "toute", "la"],
  avec: ["vous", "votre", "plaisir", "soin"],
  très: ["bientôt", "rapidement", "important", "prochainement"],
  nouveau: ["produit", "modèle", "stock", "service"],
  nouvelle: ["collection", "offre", "commande", "arrivage"],
  disponibles: ["en", "dans", "pour", "dès"],
  "à bientôt": ["!", "et", "merci"],
};

const MOTS = [...new Set(MOTS_FR)];
const MOTS_NORMS = new Set(MOTS.map((m) => normaliserComparaison(m)));

function normaliserComparaison(mot) {
  return String(mot || "")
    .toLocaleLowerCase("fr-FR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .trim();
}

function appliquerCasse(original, correction) {
  const source = String(original || "");
  if (source.length > 1 && source === source.toLocaleUpperCase("fr-FR")) {
    return correction.toLocaleUpperCase("fr-FR");
  }
  if (/^[A-ZÀ-Ý]/.test(source)) {
    return correction.charAt(0).toLocaleUpperCase("fr-FR") + correction.slice(1);
  }
  return correction;
}

export function correctionAutomatique(mot) {
  if (!mot) return null;
  const correction = CORRECTIONS_AUTO[normaliserComparaison(mot)];
  if (!correction || correction === mot) return null;
  return appliquerCasse(mot, correction);
}

function distanceLevenshtein(a, b, maximum = 2) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > maximum) return maximum + 1;
  const precedent = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const courant = [i];
    let minimumLigne = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cout = a[i - 1] === b[j - 1] ? 0 : 1;
      const valeur = Math.min(
        courant[j - 1] + 1,
        precedent[j] + 1,
        precedent[j - 1] + cout
      );
      courant[j] = valeur;
      if (valeur < minimumLigne) minimumLigne = valeur;
    }
    if (minimumLigne > maximum) return maximum + 1;
    precedent.splice(0, precedent.length, ...courant);
  }
  return precedent[b.length];
}

function motCourant(texte, caret) {
  const avant = String(texte || "").slice(0, Math.max(0, caret));
  const match = avant.match(/[\wÀ-ÿ'’-]+$/);
  if (!match) return { mot: "", debut: caret, fin: caret, avant };
  return {
    mot: match[0],
    debut: caret - match[0].length,
    fin: caret,
    avant,
  };
}

function motPrecedent(texte) {
  const nettoye = String(texte || "").replace(/[\s,.;:!?…]+$/g, "");
  const match = nettoye.match(/[\wÀ-ÿ'’-]+$/);
  return match ? match[0] : "";
}

/**
 * Suggestions affichées sous le champ de rédaction.
 * @returns {Array<{type:string, valeur:string, debut:number, fin:number, label:string}>}
 */
export function suggestionsMot(texte, caret) {
  const { mot, debut, fin, avant } = motCourant(texte, caret);
  const prefixe = normaliserComparaison(mot);
  const suggestions = [];
  const dejaVu = new Set();

  const ajouter = (type, valeur, label = null, positionDebut = debut, positionFin = fin) => {
    const cle = normaliserComparaison(valeur);
    if (!valeur || dejaVu.has(cle)) return;
    dejaVu.add(cle);
    suggestions.push({
      type,
      valeur,
      debut: positionDebut,
      fin: positionFin,
      label: label || valeur,
    });
  };

  // 1) Faute connue.
  const correction = correctionAutomatique(mot);
  if (correction) ajouter("correction", correction, `Remplacer par « ${correction} »`);

  // 2) Complétion par préfixe (le dictionnaire est ordonné par fréquence).
  if (prefixe.length >= 2) {
    for (const valeur of MOTS) {
      if (normaliserComparaison(valeur).startsWith(prefixe) && normaliserComparaison(valeur) !== prefixe) {
        ajouter("mot", valeur);
        if (suggestions.filter((s) => s.type === "mot").length >= 4) break;
      }
    }
  }

  // 3) Proximité orthographique si aucun préfixe ne correspond.
  if (
    prefixe.length >= 3 &&
    !suggestions.some((s) => s.type === "mot") &&
    !MOTS_NORMS.has(prefixe)
  ) {
    const proches = [];
    for (const valeur of MOTS) {
      const normalise = normaliserComparaison(valeur);
      if (Math.abs(normalise.length - prefixe.length) > 2) continue;
      const distance = distanceLevenshtein(prefixe, normalise, 2);
      if (distance <= 2) proches.push({ valeur, distance, longueur: normalise.length });
    }
    proches.sort((a, b) => a.distance - b.distance || a.longueur - b.longueur);
    for (const { valeur } of proches.slice(0, 3)) ajouter("proximite", valeur, `Peut-être « ${valeur} »`);
  }

  // 4) Enchaînements probables (uniquement quand le mot courant est vide ou complet).
  const basePrecedente = mot ? avant.slice(0, debut) : avant;
  const precedent = motPrecedent(basePrecedente);
  if (precedent && (!mot || MOTS_NORMS.has(prefixe))) {
    const suite = SUIVIS[normaliserComparaison(precedent)] || [];
    for (const valeur of suite) {
      ajouter("suite", valeur, `Ensuite : ${valeur}`, caret, caret);
      if (suggestions.filter((s) => s.type === "suite").length >= 4) break;
    }
  }

  // 5) Démarrage quand le champ est vide.
  if (!suggestions.length && !texte.trim()) {
    for (const valeur of ["Bonjour", "Bonne nouvelle", "Offre spéciale", "Merci"]) {
      ajouter("suite", valeur, null, caret, caret);
    }
  }

  return suggestions.slice(0, 8);
}

/** Correction complète à la demande (bouton « Corriger le texte »). */
export function corrigerTexte(texte) {
  let resultat = String(texte || "")
    .replace(/\r\n/g, "\n")
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"');

  // Protège les liens et adresses e-mail : la correction ne doit jamais
  // transformer « https://… » en « https: //… » ni casser une adresse.
  const proteges = [];
  resultat = resultat.replace(/(https?:\/\/\S+|www\.\S+|\S+@\S+\.\S+)/gi, (valeur) => {
    const jeton = `\u0001${proteges.length}\u0001`;
    proteges.push(valeur);
    return jeton;
  });

  resultat = resultat
    .replace(/[ \t]+/g, " ")
    .replace(/[ \t]+([,.;:!?])/g, "$1")
    .replace(/([,.;:!?])(?=[^\s\n])/g, "$1 ")
    .replace(/([!?.,;:])\1+/g, "$1");

  resultat = resultat.replace(/[\wÀ-ÿ'’-]+/g, (mot) => {
    const correction = CORRECTIONS_AUTO[normaliserComparaison(mot)];
    return correction ? appliquerCasse(mot, correction) : mot;
  });

  resultat = resultat
    .replace(/(^|[.!?]\s+|\n)([a-zà-ÿ])/g, (tout, prefixe, lettre) => prefixe + lettre.toLocaleUpperCase("fr-FR"))
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n");

  resultat = resultat.replace(/\u0001(\d+)\u0001/g, (tout, index) => proteges[Number(index)] ?? tout);
  return resultat.trim();
}

export { MOTS, CORRECTIONS_AUTO, SUIVIS };
