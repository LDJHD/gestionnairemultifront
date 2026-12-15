import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { BellAlertIcon, CheckIcon, ClockIcon, XMarkIcon } from "@heroicons/react/24/outline";
import {
  arreterAlarme,
  demarrerAlarme,
  estNotificationRappel,
  extraireRappel,
  installerDeblocageAudio,
} from "@/utils/rappelSon";

const API = import.meta.env.VITE_API_URL;
const CLE_ACQUITTES = "lg-rappels-acquittes";
const INTERVALLE_MS = 10_000;

function lireAcquittes() {
  try {
    const brut = JSON.parse(localStorage.getItem(CLE_ACQUITTES) || "[]");
    return new Set(Array.isArray(brut) ? brut.map(String) : []);
  } catch {
    return new Set();
  }
}

function sauverAcquittes(ensemble) {
  try {
    localStorage.setItem(CLE_ACQUITTES, JSON.stringify([...ensemble].slice(-300)));
  } catch {
    // stockage indisponible : le son reste fonctionnel
  }
}

function estRecent(notif, heures = 24) {
  const valeur = notif?.created_at || notif?.date_creation;
  if (!valeur) return true;
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return true;
  return Date.now() - date.getTime() <= heures * 60 * 60 * 1000;
}

function formaterDate(valeur) {
  if (!valeur) return "";
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" });
}

export default function ReminderAlarm() {
  const [alarmes, setAlarmes] = useState([]);
  const [active, setActive] = useState(null);
  const acquittesRef = useRef(null);
  const premierChargementRef = useRef(true);
  const navigate = useNavigate();

  if (acquittesRef.current === null) acquittesRef.current = lireAcquittes();

  const ajouterAlarmes = useCallback((notifications) => {
    if (!notifications.length) return;
    setAlarmes((precedentes) => {
      const ids = new Set(precedentes.map((n) => String(n.id)));
      const nouvelles = notifications.filter((n) => {
        const id = String(n.id);
        return !ids.has(id) && !acquittesRef.current.has(id);
      });
      if (!nouvelles.length) return precedentes;
      return [...precedentes, ...nouvelles];
    });
  }, []);

  const charger = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const reponse = await fetch(`${API}/api/v1/notification/listall`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!reponse.ok) return;
      const data = await reponse.json();
      const rappelsNonLus = (data.notifications || []).filter(
        (n) => Number(n.lu) === 0 && estNotificationRappel(n)
      );

      // Au premier chargement, on ne réveille pas l'utilisateur pour de vieux
      // rappels. On affiche seulement ceux des dernières 24 h.
      const aAfficher = premierChargementRef.current
        ? rappelsNonLus.filter((n) => estRecent(n, 24))
        : rappelsNonLus;

      premierChargementRef.current = false;
      ajouterAlarmes(aAfficher);
    } catch {
      // réseau indisponible : on retentera au prochain passage
    }
  }, [ajouterAlarmes]);

  useEffect(() => {
    installerDeblocageAudio();
    charger();

    const intervalle = setInterval(charger, INTERVALLE_MS);

    const surVisibilite = () => {
      if (document.visibilityState === "visible") charger();
    };
    document.addEventListener("visibilitychange", surVisibilite);

    const surMessageServiceWorker = (event) => {
      const data = event?.data;
      if (data?.type === "LG_PUSH" || data?.type === "LG_OPEN_RAPPEL") {
        charger();
      }
    };
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("message", surMessageServiceWorker);
    }

    const surRafraichissement = () => charger();
    window.addEventListener("lg-notification-updated", surRafraichissement);

    return () => {
      clearInterval(intervalle);
      document.removeEventListener("visibilitychange", surVisibilite);
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.removeEventListener("message", surMessageServiceWorker);
      }
      window.removeEventListener("lg-notification-updated", surRafraichissement);
    };
  }, [charger]);

  useEffect(() => {
    if (!active && alarmes.length) setActive(alarmes[0]);
  }, [alarmes, active]);

  useEffect(() => {
    if (!active) {
      arreterAlarme();
      return undefined;
    }

    demarrerAlarme();
    const ancienOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      arreterAlarme();
      document.body.style.overflow = ancienOverflow;
    };
    // On redémarre le son uniquement quand on passe à une autre alarme.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.id]);

  const acquitter = useCallback(async () => {
    const notif = active;
    if (!notif) return;

    arreterAlarme();
    acquittesRef.current.add(String(notif.id));
    sauverAcquittes(acquittesRef.current);

    setAlarmes((precedentes) => precedentes.filter((n) => String(n.id) !== String(notif.id)));
    setActive(null);

    try {
      const token = localStorage.getItem("token");
      if (token) {
        await fetch(`${API}/api/v1/notification/update`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ id: notif.id }),
        });
      }
    } catch {
      // la notification sera marquée lue au prochain rechargement
    }

    window.dispatchEvent(new CustomEvent("lg-notification-updated"));
  }, [active]);

  useEffect(() => {
    if (!active) return undefined;
    const surTouche = (event) => {
      if (event.key === "Escape") acquitter();
    };
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [active, acquitter]);

  if (!active) return null;

  const infos = extraireRappel(active);
  const date = formaterDate(active.created_at);
  const restantes = Math.max(0, alarmes.length - 1);

  return createPortal(
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="lg-rappel-titre"
      className="fixed inset-0 z-[130] flex items-center justify-center bg-ink-900/75 p-4 backdrop-blur-md"
    >
      <div className="relative w-full max-w-lg animate-pop-in overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/10">
        <button
          type="button"
          aria-label="Fermer l'alarme"
          onClick={acquitter}
          className="absolute top-3 right-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white/90 transition hover:bg-white/25"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>

        <div className="relative overflow-hidden bg-gradient-to-br from-red-600 via-rose-600 to-amber-500 px-6 py-7 text-white">
          <div className="absolute -top-16 -right-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex items-start gap-4">
            <span className="grid h-14 w-14 shrink-0 animate-pulse place-items-center rounded-2xl bg-white/20 ring-1 ring-inset ring-white/30">
              <BellAlertIcon className="h-7 w-7" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-[0.18em] text-white/80 uppercase">
                Alarme de rappel
              </p>
              <h2 id="lg-rappel-titre" className="mt-1 font-display text-2xl leading-tight font-extrabold">
                {infos.titre}
              </h2>
              {date ? (
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-white/85">
                  <ClockIcon className="h-4 w-4" />
                  {date}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="px-6 py-6">
          <p className="max-h-52 overflow-y-auto text-[15px] leading-relaxed whitespace-pre-wrap text-ink-700">
            {infos.description}
          </p>

          {restantes > 0 ? (
            <p className="mt-3 text-[12px] font-semibold text-amber-700">
              {restantes} autre{restantes > 1 ? "s" : ""} alarme{restantes > 1 ? "s" : ""} en attente
            </p>
          ) : null}

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => {
                acquitter();
                navigate("/dashboard/rappels");
              }}
              className="lg-btn-neutral"
            >
              Voir les rappels
            </button>
            <button type="button" onClick={acquitter} className="lg-btn-primary">
              <CheckIcon className="h-[18px] w-[18px]" />
              J'ai pris connaissance
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-ink-400">
            <span>Le son et les vibrations s'arrêtent après confirmation.</span>
            <button
              type="button"
              onClick={() => demarrerAlarme()}
              className="font-semibold text-brand-700 underline-offset-2 hover:underline"
            >
              Faire sonner à nouveau
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
