import { useCallback, useEffect, useState } from "react";
import { BellIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { getPushEtat, pushSupporte, subscribeToPush } from "@/utils/pushNotifications";

const CLE_PLUS_TARD = "lg-push-prompt-plus-tard";

export default function PushPrompt() {
  const [etat, setEtat] = useState(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const verifier = useCallback(async () => {
    if (!localStorage.getItem("token") || !pushSupporte()) {
      setEtat(null);
      return;
    }
    try {
      setEtat(await getPushEtat());
    } catch {
      setEtat(null);
    }
  }, []);

  useEffect(() => {
    if (sessionStorage.getItem(CLE_PLUS_TARD) === "1") return undefined;
    verifier();
    window.addEventListener("lg-push-updated", verifier);
    window.addEventListener("focus", verifier);
    document.addEventListener("visibilitychange", verifier);
    return () => {
      window.removeEventListener("lg-push-updated", verifier);
      window.removeEventListener("focus", verifier);
      document.removeEventListener("visibilitychange", verifier);
    };
  }, [verifier]);

  if (!etat || !etat.support) return null;
  const visible = etat.permission === "default" || (etat.permission === "granted" && !etat.abonne);
  if (!visible) return null;

  const activer = async () => {
    setBusy(true);
    setStatus("");
    try {
      const resultat = await subscribeToPush();
      if (resultat.ok) {
        setStatus("Notifications activées !");
        await verifier();
      } else {
        setStatus(resultat.message || "Permission refusée.");
        await verifier();
      }
    } catch (e) {
      setStatus(e.message || "Impossible d'activer les notifications.");
    } finally {
      setBusy(false);
    }
  };

  const plusTard = () => {
    try {
      sessionStorage.setItem(CLE_PLUS_TARD, "1");
    } catch {
      // ignoré
    }
    setEtat(null);
  };

  return (
    <div className="fixed bottom-24 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 animate-fade-in rounded-2xl border border-ink-200 bg-white px-4 py-3 shadow-lift sm:left-auto sm:right-6 sm:w-[380px] sm:translate-x-0">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
          <BellIcon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink-800">Activer les alertes de rappel</p>
          <p className="mt-0.5 text-[12px] leading-snug text-ink-500">
            Pour recevoir le son et la notification même quand l'application est fermée.
          </p>
          {status ? <p className="mt-1 text-[12px] font-medium text-brand-700">{status}</p> : null}
        </div>
        <button
          type="button"
          aria-label="Plus tard"
          onClick={plusTard}
          className="rounded-lg p-1 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700"
        >
          <XMarkIcon className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-3 flex items-center justify-end gap-2">
        <button type="button" onClick={plusTard} className="lg-btn-ghost lg-btn-sm">
          Plus tard
        </button>
        <button type="button" onClick={activer} disabled={busy} className="lg-btn-primary lg-btn-sm">
          {busy ? "Activation..." : "Activer"}
        </button>
      </div>
    </div>
  );
}
