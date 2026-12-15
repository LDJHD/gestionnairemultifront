import { precacheAndRoute } from "workbox-precaching";

// Precaching des assets générés par Vite
precacheAndRoute(self.__WB_MANIFEST || []);

const ICONE = "/image/logo.png";

// Installation / activation
self.addEventListener("install", () => {
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

async function afficherNotification(titre, options) {
  try {
    await self.registration.showNotification(titre, options);
  } catch {
    // Certains navigateurs refusent les options avancées (actions, son…).
    const simplifie = {
      body: options.body,
      icon: options.icon,
      badge: options.badge,
      data: options.data,
      tag: options.tag,
      renotify: true,
      requireInteraction: options.requireInteraction,
      silent: false,
    };
    await self.registration.showNotification(titre, simplifie).catch(() => {});
  }
}

async function notifierClients(message) {
  const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  clients.forEach((client) => {
    try {
      client.postMessage(message);
    } catch {
      // client fermé entre-temps
    }
  });
  return clients.length;
}

// Réception des notifications push (même application fermée)
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }

  const estRappel = data && (data.type === "rappel" || data.sound === true);
  const titre = data.title || (estRappel ? "Rappel" : "Le Gestionnaire");
  const corps = data.body || (estRappel ? "Vous avez un rappel." : "Nouvelle notification");
  const url =
    data.url || (estRappel ? "/dashboard/rappels" : "/dashboard/notifications");

  const options = {
    body: corps,
    icon: data.icon || ICONE,
    badge: data.badge || ICONE,
    data: {
      url,
      type: data.type || null,
      rappelId: data.rappelId || null,
      receivedAt: Date.now(),
    },
    vibrate: data.vibrate || (estRappel ? [300, 150, 300, 150, 500] : [100, 50, 100]),
    tag: data.tag || (estRappel ? `lg-rappel-${data.rappelId || Date.now()}` : "lg-notification"),
    renotify: true,
    requireInteraction: estRappel || data.requireInteraction === true,
    silent: false,
    timestamp: data.timestamp || Date.now(),
    actions: estRappel
      ? [
          { action: "open", title: "Ouvrir" },
          { action: "close", title: "Fermer" },
        ]
      : [],
    dir: "ltr",
    lang: "fr",
    // Propriété non standard, ignorée proprement par les navigateurs.
    sound: estRappel ? "/sounds/alert.mp3" : undefined,
  };

  event.waitUntil(
    Promise.all([
      afficherNotification(titre, options),
      notifierClients({
        type: "LG_PUSH",
        payload: {
          ...data,
          title: titre,
          body: corps,
          url,
          type: data.type || null,
          rappelId: data.rappelId || null,
        },
      }),
    ])
  );
});

// Clic sur la notification → ouvre l'application et l'alarme in-app
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  if (event.action === "close") return;

  const data = event.notification.data || {};
  const url = data.url || "/dashboard/notifications";

  event.waitUntil(
    (async () => {
      const allClients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of allClients) {
        if (!client.url.includes(self.location.origin)) continue;
        if ("focus" in client) await client.focus();
        if ("navigate" in client) {
          try {
            await client.navigate(url);
          } catch {
            // navigation refusée : on garde la page actuelle
          }
        }
        try {
          client.postMessage({ type: "LG_OPEN_RAPPEL", payload: data });
        } catch {
          // client fermé
        }
        return;
      }

      if (self.clients.openWindow) return self.clients.openWindow(url);
      return undefined;
    })()
  );
});

// Si l'abonnement push change, on prévient l'application ouverte.
self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    notifierClients({
      type: "LG_PUSH_SUBSCRIPTION_CHANGE",
      payload: { ancienEndpoint: event.oldSubscription?.endpoint || null },
    })
  );
});
