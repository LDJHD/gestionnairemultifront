import { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import {
  BellAlertIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  PencilSquareIcon,
  PlusIcon,
  SpeakerWaveIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { BellAlertIcon as BellSolid } from "@heroicons/react/24/solid";
import {
  getPushEtat,
  pushSupporte,
  subscribeToPush,
  unsubscribeFromPush,
} from "@/utils/pushNotifications";
import { jouerSonRappel } from "@/utils/rappelSon";

const API = import.meta.env.VITE_API_URL;

async function appelApi(chemin, options = {}) {
  const token = localStorage.getItem("token");
  const entetes = { Authorization: `Bearer ${token}` };
  if (options.body) entetes["Content-Type"] = "application/json";
  const reponse = await fetch(`${API}/api/v1${chemin}`, {
    ...options,
    headers: { ...entetes, ...(options.headers || {}) },
  });
  const json = await reponse.json().catch(() => ({}));
  if (!reponse.ok) throw new Error(json.erreur || "Une erreur est survenue.");
  return json;
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function toLocalInputValue(date = new Date()) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function formatDateFr(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });
}

function estPasse(rappel) {
  if (!rappel?.date_rappel) return false;
  return new Date(rappel.date_rappel).getTime() <= Date.now();
}

const STATUTS = {
  EN_ATTENTE: { label: "En attente", classe: "bg-amber-50 text-amber-700 ring-amber-200" },
  ENVOYE: { label: "Envoyé", classe: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  ANNULE: { label: "Annulé", classe: "bg-ink-100 text-ink-600 ring-ink-200" },
};

function BadgeStatut({ statut }) {
  const cfg = STATUTS[statut] || STATUTS.EN_ATTENTE;
  return <span className={`lg-badge ring-1 ring-inset ${cfg.classe}`}>{cfg.label}</span>;
}

const VIDE = () => {
  const dansUneHeure = new Date(Date.now() + 60 * 60 * 1000);
  dansUneHeure.setSeconds(0, 0);
  return { titre: "", description: "", date_rappel: toLocalInputValue(dansUneHeure), email_cible: "" };
};

export default function Rappels() {
  const [rappels, setRappels] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [enregistrement, setEnregistrement] = useState(false);
  const [form, setForm] = useState(VIDE);
  const [editionId, setEditionId] = useState(null);
  const [push, setPush] = useState({
    chargement: true,
    support: true,
    permission: "default",
    abonne: false,
  });
  const [pushBusy, setPushBusy] = useState(false);

  const charger = useCallback(async () => {
    try {
      const json = await appelApi("/rappels");
      setRappels(json.rappels || []);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    charger();
    const t = setInterval(charger, 30000); // rafraîchit l'état (envoyé/en attente)
    return () => clearInterval(t);
  }, [charger]);

  const rafraichirPush = useCallback(async () => {
    if (!pushSupporte()) {
      setPush({ chargement: false, support: false, permission: "unsupported", abonne: false });
      return;
    }
    try {
      const etat = await getPushEtat();
      setPush({ chargement: false, ...etat });
    } catch {
      setPush((p) => ({ ...p, chargement: false }));
    }
  }, []);

  useEffect(() => {
    rafraichirPush();
    window.addEventListener("lg-push-updated", rafraichirPush);
    return () => window.removeEventListener("lg-push-updated", rafraichirPush);
  }, [rafraichirPush]);

  const activerPush = async () => {
    setPushBusy(true);
    try {
      const resultat = await subscribeToPush();
      if (resultat.ok) {
        toast.success("Notifications push activées : l'alarme sonnera même hors application.");
      } else {
        toast.error(resultat.message || "Permission refusée.");
      }
      await rafraichirPush();
    } catch (e) {
      toast.error(e.message || "Impossible d'activer les notifications push.");
    } finally {
      setPushBusy(false);
    }
  };

  const desactiverPush = async () => {
    setPushBusy(true);
    try {
      await unsubscribeFromPush();
      toast.success("Notifications push désactivées sur cet appareil.");
      await rafraichirPush();
    } catch (e) {
      toast.error(e.message || "Impossible de désactiver les notifications push.");
    } finally {
      setPushBusy(false);
    }
  };

  const testerSon = () => {
    jouerSonRappel({ force: true });
    toast.info("Son de rappel joué.");
  };

  const aVenir = useMemo(() => rappels.filter((r) => r.statut === "EN_ATTENTE"), [rappels]);
  const passes = useMemo(() => rappels.filter((r) => r.statut !== "EN_ATTENTE"), [rappels]);

  const reinitialiser = () => {
    setForm(VIDE());
    setEditionId(null);
  };

  const soumettre = async (e) => {
    e.preventDefault();
    const titre = form.titre.trim();
    const description = form.description.trim();
    if (!titre) return toast.error("Le titre du rappel est obligatoire.");
    if (!description) return toast.error("La description du rappel est obligatoire.");
    if (!form.date_rappel) return toast.error("La date et l'heure du rappel sont obligatoires.");

    const date = new Date(form.date_rappel);
    if (Number.isNaN(date.getTime())) return toast.error("Date/heure invalide.");
    if (!editionId && date.getTime() < Date.now() - 60_000) {
      return toast.error("Choisissez une date/heure à venir.");
    }

    setEnregistrement(true);
    try {
      const payload = {
        titre,
        description,
        date_rappel: date.toISOString(),
        email_cible: form.email_cible.trim() || undefined,
      };

      if (editionId) {
        await appelApi(`/rappels/${editionId}`, { method: "PATCH", body: JSON.stringify(payload) });
        toast.success("Rappel modifié.");
      } else {
        await appelApi("/rappels", { method: "POST", body: JSON.stringify(payload) });
        toast.success("Rappel enregistré. Vous serez notifié à l'heure prévue.");
      }
      reinitialiser();
      await charger();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setEnregistrement(false);
    }
  };

  const modifier = (rappel) => {
    setEditionId(rappel.id);
    setForm({
      titre: rappel.titre || "",
      description: rappel.description || "",
      date_rappel: toLocalInputValue(rappel.date_rappel),
      email_cible: rappel.email_cible || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const annulerRappel = async (rappel) => {
    const ok = await Swal.fire({
      title: "Annuler ce rappel ?",
      text: `« ${rappel.titre} » ne sera plus déclenché.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Annuler le rappel",
      cancelButtonText: "Retour",
      confirmButtonColor: "#dc2626",
    });
    if (!ok.isConfirmed) return;
    try {
      await appelApi(`/rappels/${rappel.id}`, { method: "PATCH", body: JSON.stringify({ statut: "ANNULE" }) });
      toast.success("Rappel annulé.");
      if (editionId === rappel.id) reinitialiser();
      await charger();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const supprimerRappel = async (rappel) => {
    const ok = await Swal.fire({
      title: "Supprimer ce rappel ?",
      text: "Cette action est définitive.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Supprimer",
      cancelButtonText: "Retour",
      confirmButtonColor: "#dc2626",
    });
    if (!ok.isConfirmed) return;
    try {
      await appelApi(`/rappels/${rappel.id}`, { method: "DELETE" });
      toast.success("Rappel supprimé.");
      if (editionId === rappel.id) reinitialiser();
      await charger();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div className="mt-6 mb-10 animate-fade-in space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-semibold text-brand-600">Organisation</p>
          <h1 className="lg-page-title">Rappels</h1>
          <p className="lg-page-sub">
            Programmez un rappel : une alarme sonore s'affichera dans l'application, avec notification push et e-mail à l'heure choisie.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="lg-badge-brand">{aVenir.length} à venir</span>
        </div>
      </header>

      <section className="lg-card border-brand-100 bg-brand-50/40 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span
              className={`lg-icon-chip h-10 w-10 ring-1 ring-inset ${
                push.abonne
                  ? "bg-emerald-50 text-emerald-600 ring-emerald-100"
                  : push.permission === "denied" || !push.support
                    ? "bg-amber-50 text-amber-600 ring-amber-100"
                    : "bg-brand-50 text-brand-600 ring-brand-100"
              }`}
            >
              {push.abonne ? (
                <CheckCircleIcon className="h-5 w-5" />
              ) : push.permission === "denied" || !push.support ? (
                <ExclamationTriangleIcon className="h-5 w-5" />
              ) : (
                <BellAlertIcon className="h-5 w-5" />
              )}
            </span>
            <div>
              <p className="font-display text-[14px] font-extrabold text-ink-900">
                {push.abonne ? "Alarme hors application activée" : "Alarme hors application"}
              </p>
              <p className="mt-0.5 text-[12.5px] leading-snug text-ink-600">
                {!push.support
                  ? "Ce navigateur ne gère pas les notifications push. L'e-mail reste envoyé à l'heure du rappel."
                  : push.permission === "denied"
                    ? "Les notifications sont bloquées. Autorisez-les dans les réglages du navigateur (icône cadenas), puis rechargez la page."
                    : push.abonne
                      ? "Le son et la notification système seront envoyés même si l'application est fermée."
                      : "Activez les notifications pour recevoir le son et l'alerte système même application fermée."}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button type="button" onClick={testerSon} className="lg-btn-ghost lg-btn-sm">
              <SpeakerWaveIcon className="h-4 w-4" />
              Tester le son
            </button>
            {push.abonne ? (
              <button
                type="button"
                onClick={desactiverPush}
                disabled={pushBusy}
                className="lg-btn-neutral lg-btn-sm"
              >
                Désactiver
              </button>
            ) : push.support && push.permission !== "denied" ? (
              <button
                type="button"
                onClick={activerPush}
                disabled={pushBusy || push.chargement}
                className="lg-btn-primary lg-btn-sm"
              >
                {pushBusy ? "Activation..." : "Activer les notifications"}
              </button>
            ) : null}
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <section className="lg-card p-5">
          <div className="mb-4 flex items-start gap-3">
            <span className="lg-icon-chip h-10 w-10 bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
              <BellAlertIcon className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-extrabold text-ink-900">
                {editionId ? "Modifier le rappel" : "Nouveau rappel"}
              </h2>
              <p className="mt-0.5 text-[12.5px] text-ink-500">
                Titre et description obligatoires. Le rappel est envoyé même si vous n'êtes pas sur l'application (notification push + e-mail).
              </p>
            </div>
          </div>

          <form onSubmit={soumettre} className="space-y-4">
            <div>
              <label className="lg-label" htmlFor="rappel-titre">Titre du rappel *</label>
              <input
                id="rappel-titre"
                className="lg-input"
                placeholder="Ex. Relancer le fournisseur"
                value={form.titre}
                onChange={(e) => setForm((p) => ({ ...p, titre: e.target.value }))}
                maxLength={191}
                required
              />
            </div>

            <div>
              <label className="lg-label" htmlFor="rappel-description">Description *</label>
              <textarea
                id="rappel-description"
                className="lg-input min-h-[110px] resize-y"
                placeholder="Ex. Appeler le fournisseur pour confirmer la livraison des produits."
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                maxLength={5000}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="lg-label" htmlFor="rappel-date">Date et heure *</label>
                <input
                  id="rappel-date"
                  type="datetime-local"
                  className="lg-input"
                  value={form.date_rappel}
                  onChange={(e) => setForm((p) => ({ ...p, date_rappel: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="lg-label" htmlFor="rappel-email">E-mail de notification</label>
                <input
                  id="rappel-email"
                  type="email"
                  className="lg-input"
                  placeholder="vous@exemple.com (optionnel)"
                  value={form.email_cible}
                  onChange={(e) => setForm((p) => ({ ...p, email_cible: e.target.value }))}
                />
                <p className="mt-1 text-[11px] text-ink-400">Par défaut, l'e-mail de votre compte est utilisé.</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button type="submit" disabled={enregistrement} className="lg-btn-primary">
                {editionId ? <PencilSquareIcon className="h-[18px] w-[18px]" /> : <PlusIcon className="h-[18px] w-[18px]" />}
                {enregistrement ? "Enregistrement..." : editionId ? "Enregistrer les modifications" : "Créer le rappel"}
              </button>
              {editionId && (
                <button type="button" onClick={reinitialiser} className="lg-btn-ghost">
                  <XMarkIcon className="h-[18px] w-[18px]" />
                  Annuler
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="lg-card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-ink-100 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span className="lg-icon-chip h-9 w-9 bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-100">
                <BellSolid className="h-[18px] w-[18px]" />
              </span>
              <div>
                <p className="font-display text-base font-extrabold text-ink-900">Vos rappels</p>
                <p className="text-[12.5px] text-ink-500">Les rappels à venir sont déclenchés automatiquement.</p>
              </div>
            </div>
            <button type="button" onClick={charger} className="lg-btn-ghost lg-btn-sm">Actualiser</button>
          </div>

          {chargement ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2].map((i) => <div key={i} className="lg-skeleton h-[84px] w-full" />)}
            </div>
          ) : rappels.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-ink-100 text-ink-400">
                <BellSolid className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-semibold text-ink-700">Aucun rappel</p>
              <p className="mt-1 text-[13px] text-ink-500">Créez votre premier rappel pour être notifié au bon moment.</p>
            </div>
          ) : (
            <div className="divide-y divide-ink-100">
              {[...aVenir, ...passes].map((rappel) => (
                <div key={rappel.id} className="px-5 py-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display text-[14px] font-extrabold text-ink-900">{rappel.titre}</p>
                        <BadgeStatut statut={rappel.statut} />
                      </div>
                      <p className="mt-1 text-[13px] leading-relaxed text-ink-600 whitespace-pre-wrap">{rappel.description}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-ink-500">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDaysIcon className="h-4 w-4" />
                          {formatDateFr(rappel.date_rappel)}
                        </span>
                        {rappel.email_cible ? <span>📧 {rappel.email_cible}</span> : <span>📧 E-mail du compte</span>}
                        {rappel.statut === "EN_ATTENTE" && estPasse(rappel) && (
                          <span className="inline-flex items-center gap-1 text-amber-600">
                            <ClockIcon className="h-4 w-4" /> déclenchement imminent
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {rappel.statut === "EN_ATTENTE" && (
                        <>
                          <button type="button" onClick={() => modifier(rappel)} className="lg-btn-ghost lg-btn-sm">
                            <PencilSquareIcon className="h-4 w-4" /> Modifier
                          </button>
                          <button type="button" onClick={() => annulerRappel(rappel)} className="lg-btn-neutral lg-btn-sm">
                            Annuler
                          </button>
                        </>
                      )}
                      <button type="button" onClick={() => supprimerRappel(rappel)} className="lg-btn-danger lg-btn-sm">
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="lg-card border-brand-100 bg-brand-50/40 p-4">
        <p className="text-[13px] font-semibold text-ink-800">Comment ça marche</p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-ink-600">
          À la date et l'heure choisies, le rappel affiche une alarme en modal avec un son dans l'application, envoie une notification push (si activée) et un e-mail. Pour recevoir le son et l'alerte système même application fermée, activez les notifications push sur cet appareil.
        </p>
      </div>
    </div>
  );
}
