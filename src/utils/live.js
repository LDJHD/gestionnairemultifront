// ===========================================================================
// « LE GESTIONNAIRE » — HELPERS FRONT DE L'APPLICATION LIVE
// ===========================================================================

const API = import.meta.env.VITE_API_URL;

const PREFIXE_SESSION = "lg-live-session-";

export function cleSessionLive(lienToken) {
  return `${PREFIXE_SESSION}${lienToken}`;
}

/** Lit la session Live (jeton + compte) stockée pour CE lien uniquement. */
export function lireSessionLive(lienToken) {
  try {
    const brut = localStorage.getItem(cleSessionLive(lienToken));
    if (!brut) return null;
    const session = JSON.parse(brut);
    if (!session?.token || !session?.compte?.id) return null;
    return session;
  } catch {
    return null;
  }
}

export function sauverSessionLive(lienToken, session) {
  try {
    localStorage.setItem(cleSessionLive(lienToken), JSON.stringify(session));
  } catch {
    // stockage indisponible : la session reste en mémoire
  }
}

export function effacerSessionLive(lienToken) {
  try {
    localStorage.removeItem(cleSessionLive(lienToken));
  } catch {
    // ignoré
  }
}

function creerErreur(message, statut, data) {
  const err = new Error(message || "Une erreur est survenue.");
  err.statut = statut || 0;
  err.data = data || null;
  return err;
}

/**
 * Appel API public/authentifié de l'espace Live d'un lien.
 * @param {string} lienToken Token du lien (/live/:token)
 * @param {string} chemin Chemin après /api/v1/live/:token (ex. "/depots")
 */
export async function appelLive(lienToken, chemin, options = {}) {
  const { method = "GET", body, authToken, formData = false, signal } = options;
  const headers = { Accept: "application/json" };
  if (!formData && body !== undefined) headers["Content-Type"] = "application/json";
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  const reponse = await fetch(
    `${API}/api/v1/live/${encodeURIComponent(lienToken)}${chemin}`,
    {
      method,
      headers,
      body: formData ? body : body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    }
  );
  const data = await reponse.json().catch(() => ({}));
  if (!reponse.ok) {
    throw creerErreur(
      data.erreur || data.message || "Une erreur est survenue. Réessayez.",
      reponse.status,
      data
    );
  }
  return data;
}

/** Appel API de l'espace entreprise (jeton classique du dashboard). */
export async function appelAdmin(chemin, options = {}) {
  const token = localStorage.getItem("token");
  const headers = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  const reponse = await fetch(`${API}/api/v1${chemin}`, {
    method: options.method || "GET",
    headers: { ...headers, ...(options.headers || {}) },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });
  const data = await reponse.json().catch(() => ({}));
  if (!reponse.ok) {
    throw creerErreur(
      data.erreur || data.message || "Une erreur est survenue. Réessayez.",
      reponse.status,
      data
    );
  }
  return data;
}

export function libelleDevise(code) {
  const valeur = String(code || "XOF").trim().toUpperCase();
  const libelles = {
    XOF: "FCFA",
    XAF: "FCFA",
    EUR: "EUR",
    USD: "USD",
    GBP: "GBP",
    NGN: "NGN",
    GHS: "GHS",
  };
  return libelles[valeur] || valeur;
}

export function formaterMontant(valeur, codeDevise = "XOF") {
  const nombre = Number(valeur || 0);
  const texte = Number.isFinite(nombre)
    ? nombre.toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 2 })
    : "0";
  return `${texte} ${libelleDevise(codeDevise)}`;
}

export function formaterDateHeure(valeur) {
  if (!valeur) return "—";
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return String(valeur);
  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formaterDateCourte(valeur) {
  if (!valeur) return "—";
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return String(valeur);
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formaterTaille(octets) {
  const n = Number(octets || 0);
  if (!Number.isFinite(n) || n <= 0) return "0 Ko";
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} Ko`;
  return `${(n / (1024 * 1024)).toFixed(1).replace(".", ",")} Mo`;
}

/** Convertit une valeur datetime-local en ISO (fin de minute incluse pour "fin"). */
export function versIsoFiltre(valeur, fin = false) {
  if (!valeur) return "";
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return "";
  if (fin) date.setSeconds(59, 999);
  else date.setSeconds(0, 0);
  return date.toISOString();
}

/** Construit la query string de filtres pour les endpoints de dépôts. */
export function construireQueryFiltres(filtres = {}, extra = {}) {
  const params = new URLSearchParams();
  const q = String(filtres.q || "").trim();
  if (q) params.set("q", q);
  if (filtres.date_debut) {
    const debut = versIsoFiltre(filtres.date_debut, false);
    if (debut) params.set("date_debut", debut);
  }
  if (filtres.date_fin) {
    const fin = versIsoFiltre(filtres.date_fin, true);
    if (fin) params.set("date_fin", fin);
  }
  for (const [cle, valeur] of Object.entries(extra)) {
    if (valeur !== undefined && valeur !== null && valeur !== "") {
      params.set(cle, String(valeur));
    }
  }
  const texte = params.toString();
  return texte ? `?${texte}` : "";
}

/** Lien wa.me à partir d'un numéro complet (+229...). */
export function lienWhatsApp(complet, message = "") {
  const chiffres = String(complet || "").replace(/\D/g, "");
  if (chiffres.length < 6) return null;
  const texte = String(message || "");
  return `https://wa.me/${chiffres}${texte ? `?text=${encodeURIComponent(texte)}` : ""}`;
}

export function messageErreur(e, defaut = "Une erreur est survenue.") {
  return e?.message || defaut;
}

/** Vrai si l'erreur correspond à une session Live expirée / invalide. */
export function estSessionExpiree(e) {
  return Number(e?.statut) === 401;
}
