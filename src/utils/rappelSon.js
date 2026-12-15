// Joue le son d'alarme des rappels.
// 1) On utilise d'abord le fichier /sounds/alert.mp3 (son plus audible).
// 2) Si le navigateur bloque la lecture (autoplay), on bascule sur des bips
//    synthétisés via Web Audio API.
// 3) Le son est "débloqué" au premier clic / touche de l'utilisateur.

const CHEMIN_SON = "/sounds/alert.mp3";
let audioRappel = null;
let audioCtx = null;
let dernierSon = 0;
let alarmeTimer = null;

function obtenirAudio() {
  if (typeof window === "undefined") return null;
  if (!audioRappel) {
    try {
      audioRappel = new Audio(CHEMIN_SON);
      audioRappel.preload = "auto";
      audioRappel.volume = 0.95;
    } catch {
      audioRappel = null;
    }
  }
  return audioRappel;
}

function obtenirContexteAudio() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new AudioCtx();
    } catch {
      audioCtx = null;
    }
  }
  return audioCtx;
}

function jouerBips() {
  const ctx = obtenirContexteAudio();
  if (!ctx) return;

  const lancer = () => {
    try {
      const gain = ctx.createGain();
      gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.32, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.35);

      const freqs = [880, 1174.66, 880, 1174.66];
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        osc.type = "square";
        osc.frequency.setValueAtTime(f, ctx.currentTime + i * 0.18);
        osc.connect(gain);
        osc.start(ctx.currentTime + i * 0.18);
        osc.stop(ctx.currentTime + i * 0.18 + 0.15);
      });
    } catch {
      // son non bloquant
    }
  };

  if (ctx.state === "suspended") {
    ctx.resume().then(lancer).catch(() => {});
  } else {
    lancer();
  }
}

export function debloquerAudioRappel() {
  const a = obtenirAudio();
  if (a) {
    try {
      const volume = a.volume;
      a.muted = true;
      a.volume = 0;
      const p = a.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          a.pause();
          a.currentTime = 0;
          a.muted = false;
          a.volume = volume;
        }).catch(() => {
          a.muted = false;
          a.volume = volume;
        });
      }
    } catch {
      // ignoré
    }
  }

  try {
    const ctx = obtenirContexteAudio();
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
  } catch {
    // ignoré
  }
}

export function installerDeblocageAudio() {
  if (typeof window === "undefined" || window.__lgAudioRappelInstalle) return;
  window.__lgAudioRappelInstalle = true;

  const debloquer = () => debloquerAudioRappel();
  ["pointerdown", "keydown", "touchstart"].forEach((evenement) => {
    window.addEventListener(evenement, debloquer, { once: true, passive: true });
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") debloquerAudioRappel();
  });
}

export function jouerSonRappel({ force = false } = {}) {
  const maintenant = Date.now();
  if (!force && maintenant - dernierSon < 1200) return;
  dernierSon = maintenant;

  const a = obtenirAudio();
  if (a) {
    try {
      a.pause();
      a.currentTime = 0;
      a.muted = false;
      a.volume = 0.95;
      const p = a.play();
      if (p && typeof p.catch === "function") p.catch(() => jouerBips());
      return;
    } catch {
      jouerBips();
      return;
    }
  }

  jouerBips();
}

export function demarrerAlarme() {
  arreterAlarme();
  jouerSonRappel({ force: true });
  try {
    navigator.vibrate?.([300, 150, 300, 150, 500]);
  } catch {
    // vibration non supportée
  }

  alarmeTimer = setInterval(() => {
    jouerSonRappel({ force: true });
    try {
      navigator.vibrate?.([300, 150, 300]);
    } catch {
      // ignoré
    }
  }, 3000);
}

export function arreterAlarme() {
  if (alarmeTimer) {
    clearInterval(alarmeTimer);
    alarmeTimer = null;
  }
  if (audioRappel) {
    try {
      audioRappel.pause();
      audioRappel.currentTime = 0;
    } catch {
      // ignoré
    }
  }
}

export function estNotificationRappel(notif) {
  if (!notif) return false;
  const type = String(notif.type || "").toLowerCase();
  if (type === "rappel" || type === "alarme") return true;
  const message = String(notif.message || "").trim();
  return /(^|\s)rappel\s*:/i.test(message);
}

export function extraireRappel(notif) {
  const message = String(notif?.message || "").trim();
  let texte = message.replace(/^[^\p{L}\p{N}]*\s*Rappel\s*:\s*/iu, "").trim();
  if (!texte) texte = message;

  const separateur = /\s+[—–-]\s+/;
  const position = texte.search(separateur);
  if (position >= 0) {
    return {
      titre: texte.slice(0, position).trim() || "Rappel",
      description: texte.slice(position).replace(separateur, "").trim() || texte,
      message,
    };
  }

  return {
    titre: texte.length > 90 ? `${texte.slice(0, 90)}…` : texte || "Rappel",
    description: texte,
    message,
  };
}
