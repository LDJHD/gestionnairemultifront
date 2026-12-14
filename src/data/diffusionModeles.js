/* ===========================================================================
   Modèles de messages prêts à l'emploi pour les diffusions WhatsApp.
   Les variables entre doubles accolades sont remplacées pour chaque client :
     {{nom}}       → prénom + nom du client
     {{reference}} → référence de sa dernière commande
     {{boutique}}  → nom de la boutique
     {{ville}}     → ville de la boutique
     {{lien}}      → lien public de la boutique
   =========================================================================== */

export const MODELES_DIFFUSION = [
  {
    id: "nouveaute",
    titre: "Nouveauté",
    description: "Annoncer un nouvel arrivage",
    icone: "sparkles",
    ton: "brand",
    message: `Bonjour {{nom}} 👋

Bonne nouvelle : {{boutique}} accueille une nouveauté que nous avons hâte de vous faire découvrir.

Venez la voir en boutique ou commandez directement ici :
{{lien}}

À très bientôt !`,
  },
  {
    id: "promotion",
    titre: "Promotion",
    description: "Partager une offre limitée",
    icone: "tag",
    ton: "accent",
    message: `Bonjour {{nom}} 🎉

Nous avons une offre spéciale pour vous chez {{boutique}} : profitez de -10 % sur votre prochaine commande jusqu'à dimanche.

Utilisez le code MERCI10 ou commandez ici :
{{lien}}

L'offre est valable dans la limite des stocks disponibles.`,
  },
  {
    id: "reassort",
    titre: "Réassort",
    description: "Un produit est de retour",
    icone: "arrowPath",
    ton: "emerald",
    message: `Bonjour {{nom}} 👋

Le produit que vous attendiez est de retour en stock chez {{boutique}}.

Pensez à passer commande rapidement, les quantités sont limitées :
{{lien}}

À bientôt !`,
  },
  {
    id: "commande-prete",
    titre: "Commande prête",
    description: "Prévenir qu'une commande est prête",
    icone: "shoppingBag",
    ton: "sky",
    message: `Bonjour {{nom}} 👋

Votre commande {{reference}} est prête ! Vous pouvez venir la retirer chez {{boutique}} aux horaires d'ouverture.

Adresse : {{ville}}
{{lien}}

Merci pour votre confiance.`,
  },
  {
    id: "livraison",
    titre: "Livraison",
    description: "Informer qu'une commande arrive",
    icone: "truck",
    ton: "violet",
    message: `Bonjour {{nom}} 🚚

Votre commande {{reference}} vient de partir pour livraison. Notre livreur vous contactera avant de passer.

Merci de garder votre téléphone à portée de main.

Merci pour votre confiance,
{{boutique}}`,
  },
  {
    id: "avis",
    titre: "Demande d'avis",
    description: "Remercier et recueillir un avis",
    icone: "chat",
    ton: "amber",
    message: `Bonjour {{nom}} 🙏

Merci d'avoir commandé chez {{boutique}} ! Votre avis compte énormément pour nous.

Prenez une minute pour nous dire ce que vous avez pensé de votre commande :
{{lien}}

À très bientôt !`,
  },
  {
    id: "info-boutique",
    titre: "Info boutique",
    description: "Horaires, adresse ou information",
    icone: "information",
    ton: "sky",
    message: `Bonjour {{nom}} 👋

Petite information de {{boutique}} : nous sommes ouverts du lundi au samedi, de 8 h à 19 h.

Vous pouvez nous retrouver ici :
{{lien}}

À bientôt !`,
  },
  {
    id: "reactivation",
    titre: "Client fidèle",
    description: "Relancer un client qui n'est pas revenu",
    icone: "heart",
    ton: "rose",
    message: `Bonjour {{nom}} 👋

Cela fait un moment que nous ne vous avons pas vu chez {{boutique}} ! Pour vous accueillir comme il faut, nous vous réservons une attention spéciale sur votre prochaine commande.

Passez nous voir ou commandez ici :
{{lien}}

À très bientôt !`,
  },
  {
    id: "libre",
    titre: "Message libre",
    description: "Écrire un message personnalisé",
    icone: "pencil",
    ton: "ink",
    message: `Bonjour {{nom}},

Écrivez ici votre message…

{{boutique}}`,
  },
];

export const VARIABLES_DIFFUSION = [
  { cle: "{{nom}}", label: "Nom du client", exemple: "Awa" },
  { cle: "{{reference}}", label: "Dernière commande", exemple: "CMD-2026-0042" },
  { cle: "{{boutique}}", label: "Nom de la boutique", exemple: "Ma boutique" },
  { cle: "{{ville}}", label: "Ville", exemple: "Cotonou" },
  { cle: "{{lien}}", label: "Lien de la boutique", exemple: "https://…/boutique/ma-boutique" },
];

export function personnaliserModele(texte, { nom, reference, boutique, ville, lien } = {}) {
  return String(texte || "")
    .replace(/\{\{\s*nom\s*\}\}/gi, nom || "cher client")
    .replace(/\{\{\s*reference\s*\}\}/gi, reference || "votre commande")
    .replace(/\{\{\s*boutique\s*\}\}/gi, boutique || "notre boutique")
    .replace(/\{\{\s*ville\s*\}\}/gi, ville || "notre boutique")
    .replace(/\{\{\s*lien\s*\}\}/gi, lien || "");
}
