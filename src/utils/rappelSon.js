// Joue un petit son de rappel (sans fichier audio) via Web Audio API.
let dernierSonA = 0;

export function jouerSonRappel() {
  try {
    const now = Date.now();
    if (now - dernierSonA < 1500) return; // anti-spam
    dernierSonA = now;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);

    const freqs = [880, 1174.66, 880];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, ctx.currentTime + i * 0.18);
      osc.connect(gain);
      osc.start(ctx.currentTime + i * 0.18);
      osc.stop(ctx.currentTime + i * 0.18 + 0.16);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1600);
  } catch {
    // son non bloquant
  }
}

export function estNotificationRappel(notif) {
  if (!notif) return false;
  const type = String(notif.type || "").toLowerCase();
  if (type === "rappel") return true;
  const msg = String(notif.message || "");
  return msg.startsWith("⏰ Rappel");
}
