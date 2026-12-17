// ===========================================================================
// « LE GESTIONNAIRE » — HELPERS FRONT DU MODULE PUBLICITÉ
// ===========================================================================

const API = String(import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export const POSITIONS = [
  {
    valeur: "HAUT",
    label: "En haut du site",
    description: "Au-dessus de l'en-tête, visible dès l'arrivée du visiteur.",
  },
  {
    valeur: "MILIEU",
    label: "Dans le site (bannière)",
    description: "Entre l'en-tête et le contenu principal, comme une bannière.",
  },
  {
    valeur: "BAS",
    label: "En bas, avant le pied de page",
    description: "Juste avant le footer du site.",
  },
];

export const STYLES = [
  {
    valeur: "BANDEAU",
    label: "Bandeau compact",
    description: "Format discret : texte, bouton et éventuelle vignette.",
  },
  {
    valeur: "CARTE",
    label: "Carte illustrée",
    description: "Média et texte côte à côte dans une carte professionnelle.",
  },
  {
    valeur: "HERO",
    label: "Bannière pleine largeur",
    description: "Grand visuel avec le texte mis en avant.",
  },
];

export const TYPES_MEDIA = [
  { valeur: "AUCUN", label: "Texte seul" },
  { valeur: "IMAGE", label: "Texte + image" },
  { valeur: "VIDEO", label: "Texte + vidéo" },
];

export const PORTEES = [
  {
    valeur: "GLOBALE",
    label: "Toutes les entreprises",
    description: "La publicité s'affiche sur tous les sites publics de la plateforme.",
  },
  {
    valeur: "CIBLEE",
    label: "Entreprises sélectionnées",
    description: "Choisissez une ou plusieurs entreprises qui verront cette publicité.",
  },
];

export function libellePosition(valeur) {
  return POSITIONS.find((p) => p.valeur === valeur)?.label || valeur || "—";
}

export function libelleStyle(valeur) {
  return STYLES.find((s) => s.valeur === valeur)?.label || valeur || "—";
}

export function libelleTypeMedia(valeur) {
  return TYPES_MEDIA.find((t) => t.valeur === valeur)?.label || valeur || "—";
}

export function estUrlExterne(url) {
  return /^https?:\/\//i.test(String(url || "").trim());
}

/** Transforme un chemin téléversé (/uploads/...) en URL complète de l'API. */
export function resoudreUrlMedia(url) {
  const valeur = String(url || "").trim();
  if (!valeur) return null;
  if (estUrlExterne(valeur)) return valeur;
  if (valeur.startsWith("/")) return `${API}${valeur}`;
  return valeur;
}

/**
 * Analyse une URL vidéo : YouTube / Vimeo → iframe, sinon lecteur vidéo direct.
 * @returns {{ type: "iframe"|"video", src: string } | null}
 */
export function analyserVideo(url) {
  const source = resoudreUrlMedia(url);
  if (!source) return null;

  let youtubeId = null;
  let vimeoId = null;

  try {
    const u = new URL(source);
    const host = u.hostname.replace(/^www\./i, "").toLowerCase();

    if (host === "youtu.be") {
      youtubeId = u.pathname.split("/").filter(Boolean)[0] || null;
    } else if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
      if (u.pathname === "/watch") youtubeId = u.searchParams.get("v");
      else if (u.pathname.startsWith("/embed/")) youtubeId = u.pathname.split("/")[2];
      else if (u.pathname.startsWith("/shorts/")) youtubeId = u.pathname.split("/")[2];
      else if (u.pathname.startsWith("/live/")) youtubeId = u.pathname.split("/")[2];
    } else if (host === "vimeo.com" || host === "player.vimeo.com") {
      const segments = u.pathname.split("/").filter(Boolean);
      if (host === "player.vimeo.com" && segments[0] === "video") vimeoId = segments[1] || null;
      else vimeoId = segments.find((s) => /^\d+$/.test(s)) || null;
    }
  } catch {
    // URL relative ou invalide : lecteur vidéo direct
  }

  if (youtubeId && /^[A-Za-z0-9_-]{6,}$/.test(youtubeId)) {
    return { type: "iframe", src: `https://www.youtube.com/embed/${youtubeId}` };
  }
  if (vimeoId && /^\d+$/.test(vimeoId)) {
    return { type: "iframe", src: `https://player.vimeo.com/video/${vimeoId}` };
  }
  return { type: "video", src: source };
}

/** Appel API administration (JWT dashboard), JSON ou FormData. */
export async function appelAdminPublicite(chemin, { method = "GET", body, formData } = {}) {
  const token = localStorage.getItem("token");
  const headers = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (formData) {
    payload = body;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const reponse = await fetch(`${API}/api/v1${chemin}`, {
    method,
    headers,
    body: payload,
  });
  const data = await reponse.json().catch(() => ({}));
  if (!reponse.ok) {
    const err = new Error(data.erreur || data.message || "Une erreur est survenue.");
    err.statut = reponse.status;
    err.data = data;
    throw err;
  }
  return data;
}

export function formaterDateFr(valeur) {
  if (!valeur) return "—";
  const d = new Date(valeur);
  if (Number.isNaN(d.getTime())) return String(valeur);
  return d.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function versDatetimeLocal(valeur) {
  if (!valeur) return "";
  const d = new Date(valeur);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formaterTaille(octets) {
  const n = Number(octets || 0);
  if (!Number.isFinite(n) || n <= 0) return "0 Ko";
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} Ko`;
  return `${(n / (1024 * 1024)).toFixed(1).replace(".", ",")} Mo`;
}
