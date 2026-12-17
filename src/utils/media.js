// ===========================================================================
// Médias produit (photos multiples + vidéos) — règles partagées côté client.
// Mêmes limites que l'API (restapi/utils/produitMedia.js).
// ===========================================================================

export const MAX_MEDIAS = 15;
export const TAILLE_MAX_IMAGE = 8 * 1024 * 1024; // 8 Mo
export const TAILLE_MAX_VIDEO = 30 * 1024 * 1024; // 30 Mo

export const TYPES_IMAGE = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const TYPES_VIDEO = ["video/mp4", "video/webm", "video/quicktime"];
export const ACCEPT_MEDIAS = [...TYPES_IMAGE, ...TYPES_VIDEO].join(",");

/** URL affichable d'un média (chemin relatif à l'API ou URL absolue). */
export function urlMedia(url, api = import.meta.env.VITE_API_URL) {
  if (!url) return "";
  return /^https?:\/\//i.test(url) ? url : `${api}/${url}`;
}

export function estVideo(media) {
  if (!media) return false;
  if (media.type) return media.type === "VIDEO";
  return /\.(mp4|webm|mov)(\?|#|$)/i.test(media.url || "");
}

/**
 * Garantit exactement une image principale (la première image sinon).
 * Ne modifie jamais l'ordre choisi par l'utilisateur.
 */
export function avecPrincipale(medias) {
  const liste = (medias || []).map((m) => ({ ...m, principal: !!m.principal && !estVideo(m) }));
  let i = liste.findIndex((m) => m.principal);
  if (i < 0) i = liste.findIndex((m) => !estVideo(m));
  return liste.map((m, j) => ({ ...m, principal: j === i }));
}

/** Image principale (URL) d'une liste de médias, ou "" s'il n'y en a pas. */
export function imagePrincipale(medias) {
  const p = avecPrincipale(medias).find((m) => m.principal);
  return p ? p.url : "";
}

/** Vérifie un fichier choisi ; renvoie un message d'erreur ou null. */
export function verifierFichier(fichier) {
  const video = TYPES_VIDEO.includes(fichier.type);
  const image = TYPES_IMAGE.includes(fichier.type);
  if (!video && !image) {
    return `« ${fichier.name} » : format non supporté (images JPG, PNG, WEBP, GIF ; vidéos MP4, WEBM, MOV).`;
  }
  if (image && fichier.size > TAILLE_MAX_IMAGE) return `« ${fichier.name} » : image trop lourde (8 Mo max).`;
  if (video && fichier.size > TAILLE_MAX_VIDEO) return `« ${fichier.name} » : vidéo trop lourde (30 Mo max).`;
  return null;
}
