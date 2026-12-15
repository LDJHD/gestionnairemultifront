// utils/pushNotifications.js
// Gestion des abonnements Web Push (notifications même application fermée).
const API_URL = import.meta.env.VITE_API_URL;

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}

export function pushSupporte() {
  return (
    typeof window !== "undefined" &&
    "Notification" in window &&
    "serviceWorker" in navigator &&
    "PushManager" in window
  );
}

async function obtenirEnregistrement({ attendre = false } = {}) {
  if (!("serviceWorker" in navigator)) return null;

  const existant = await navigator.serviceWorker.getRegistration();
  if (existant) return existant;
  if (!attendre) return null;

  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Le service worker n'est pas encore prêt. Rechargez la page.")), 8000)
    ),
  ]);
}

export async function getPushEtat() {
  if (!pushSupporte()) {
    return { support: false, permission: "unsupported", abonne: false };
  }

  let abonne = false;
  if (Notification.permission === "granted") {
    try {
      const registration = await obtenirEnregistrement({ attendre: false });
      if (registration) {
        const subscription = await registration.pushManager.getSubscription();
        abonne = Boolean(subscription);
      }
    } catch {
      abonne = false;
    }
  }

  return { support: true, permission: Notification.permission, abonne };
}

export async function getVapidPublicKey() {
  const reponse = await fetch(`${API_URL}/api/v1/push/vapid-public-key`);
  if (!reponse.ok) throw new Error("Clé VAPID indisponible sur le serveur.");
  const data = await reponse.json();
  if (!data.publicKey) throw new Error("Les notifications push ne sont pas configurées sur le serveur.");
  return data.publicKey;
}

export async function subscribeToPush() {
  if (!pushSupporte()) {
    throw new Error("Les notifications push ne sont pas supportées par ce navigateur.");
  }

  if (Notification.permission === "denied") {
    return {
      ok: false,
      permission: "denied",
      message:
        "Les notifications sont bloquées. Autorisez-les dans les réglages du navigateur, puis réessayez.",
    };
  }

  const permission =
    Notification.permission === "granted" ? "granted" : await Notification.requestPermission();

  if (permission !== "granted") {
    return { ok: false, permission, message: "Permission refusée." };
  }

  const registration = await obtenirEnregistrement({ attendre: true });
  if (!registration) throw new Error("Service worker indisponible.");

  const publicKey = await getVapidPublicKey();
  let subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
  }

  const token = localStorage.getItem("token");
  if (!token) throw new Error("Vous devez être connecté pour activer les notifications.");

  const reponse = await fetch(`${API_URL}/api/v1/push/subscribe`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ subscription }),
  });

  if (!reponse.ok) {
    throw new Error("Impossible d'enregistrer l'abonnement push sur le serveur.");
  }

  window.dispatchEvent(new CustomEvent("lg-push-updated"));
  return { ok: true, permission, subscription };
}

export async function unsubscribeFromPush() {
  const registration = await obtenirEnregistrement({ attendre: false });
  if (!registration) return { ok: true };

  const subscription = await registration.pushManager.getSubscription();
  if (!subscription) return { ok: true };

  const token = localStorage.getItem("token");
  if (token) {
    await fetch(`${API_URL}/api/v1/push/unsubscribe`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ endpoint: subscription.endpoint }),
    });
  }

  await subscription.unsubscribe();
  window.dispatchEvent(new CustomEvent("lg-push-updated"));
  return { ok: true };
}
