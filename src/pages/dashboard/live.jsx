import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import {
  ArrowPathIcon,
  ArrowTopRightOnSquareIcon,
  BanknotesIcon,
  ChatBubbleLeftRightIcon,
  CheckIcon,
  ClockIcon,
  ClipboardDocumentIcon,
  ExclamationTriangleIcon,
  LinkIcon,
  PhotoIcon,
  ShieldCheckIcon,
  SignalIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import FiltreDepots from "@/components/live/FiltreDepots";
import PreuveModal from "@/components/live/PreuveModal";
import { estSuperAdmin } from "@/utils/auth";
import {
  appelAdmin,
  construireQueryFiltres,
  formaterDateHeure,
  formaterMontant,
  lienWhatsApp,
  messageErreur,
} from "@/utils/live";

const API = import.meta.env.VITE_API_URL;
const FILTRES_VIDES = { q: "", date_debut: "", date_fin: "" };
const STATS_VIDES = {
  total_depots: 0,
  montant_total: 0,
  nb_clients: 0,
  dernier_depot_at: null,
};

const TONS_STAT = {
  brand: "bg-brand-50 text-brand-600 ring-brand-100",
  accent: "bg-accent-50 text-accent-600 ring-accent-100",
  sky: "bg-sky-50 text-sky-600 ring-sky-100",
  amber: "bg-amber-50 text-amber-600 ring-amber-100",
};

function CarteStat({ icone: Icone, libelle, valeur, sous, ton = "brand" }) {
  return (
    <div className="lg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11.5px] font-semibold tracking-wide text-ink-400 uppercase">{libelle}</p>
          <p className="mt-1.5 font-display text-lg leading-tight font-extrabold tracking-tight break-words text-ink-900 sm:text-xl">
            {valeur}
          </p>
          {sous ? <p className="mt-1 text-[12px] leading-snug text-ink-500">{sous}</p> : null}
        </div>
        <span className={`lg-icon-chip h-10 w-10 shrink-0 ring-1 ring-inset ${TONS_STAT[ton] || TONS_STAT.brand}`}>
          <Icone className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}

function AvatarClient({ depot }) {
  return (
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-[12px] font-extrabold text-brand-700 ring-1 ring-inset ring-brand-100">
      {depot.initiales || "?"}
    </span>
  );
}

function CarteDepotMobile({ depot, devise, onVoirPreuve }) {
  const whatsapp = lienWhatsApp(depot.whatsapp_complet);
  const nom = depot.client_nom || [depot.prenom, depot.nom].filter(Boolean).join(" ") || "Client";
  return (
    <article className="rounded-2xl border border-ink-200/80 bg-white p-4 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <AvatarClient depot={depot} />
          <div className="min-w-0">
            <p className="truncate font-display text-[15px] font-extrabold text-ink-900">{nom}</p>
            <p className="truncate text-[12px] text-ink-500">{depot.email}</p>
            <p className="mt-0.5 text-[11.5px] font-semibold text-brand-600">
              {depot.reference || `LD-${depot.id}`} · {formaterDateHeure(depot.created_at)}
            </p>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-display text-[15px] font-extrabold text-ink-900">
            {formaterMontant(depot.montant, devise)}
          </p>
          <span className="lg-badge-accent mt-1.5">Preuve reçue</span>
        </div>
      </div>

      <p className="mt-3 line-clamp-3 whitespace-pre-line rounded-xl border border-ink-100 bg-ink-50/70 p-3 text-[13px] leading-relaxed text-ink-700">
        {depot.description || "—"}
      </p>

      <dl className="mt-3 grid gap-2 text-[12.5px]">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <dt className="font-semibold text-ink-500">WhatsApp :</dt>
          <dd className="inline-flex flex-wrap items-center gap-1.5 text-ink-800">
            {depot.whatsapp_drapeau ? <span aria-hidden="true">{depot.whatsapp_drapeau}</span> : null}
            <span>{depot.whatsapp_affichage || "—"}</span>
          </dd>
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <dt className="font-semibold text-ink-500">Numéro d'appel :</dt>
          <dd className="inline-flex flex-wrap items-center gap-1.5 text-ink-800">
            {depot.appel_drapeau ? <span aria-hidden="true">{depot.appel_drapeau}</span> : null}
            <span>{depot.appel_affichage || "—"}</span>
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button type="button" onClick={() => onVoirPreuve(depot)} className="lg-btn-primary w-full sm:flex-1">
          <PhotoIcon className="h-4 w-4" />
          Voir la preuve
        </button>
        {whatsapp ? (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="lg-btn-accent w-full sm:w-auto"
            title={`Contacter ${nom} sur WhatsApp`}
          >
            <ChatBubbleLeftRightIcon className="h-4 w-4" />
            Contacter WhatsApp
          </a>
        ) : null}
      </div>
    </article>
  );
}

export default function Live() {
  const superAdmin = useMemo(() => estSuperAdmin(), []);
  const [entreprises, setEntreprises] = useState([]);
  const [entrepriseId, setEntrepriseId] = useState("");
  const [espace, setEspace] = useState(null);
  const [chargementEspace, setChargementEspace] = useState(true);
  const [erreurEspace, setErreurEspace] = useState("");
  const [depots, setDepots] = useState([]);
  const [stats, setStats] = useState(STATS_VIDES);
  const [chargementListe, setChargementListe] = useState(false);
  const [erreurListe, setErreurListe] = useState("");
  const [filtreForm, setFiltreForm] = useState(FILTRES_VIDES);
  const [filtresAppliques, setFiltresAppliques] = useState(FILTRES_VIDES);
  const [derniereMaj, setDerniereMaj] = useState(null);
  const [copie, setCopie] = useState(false);
  const [depotSelectionne, setDepotSelectionne] = useState(null);

  const devise = espace?.devise || "XOF";

  // SuperAdmin : liste des entreprises à sélectionner pour gérer leur Live.
  useEffect(() => {
    if (!superAdmin) return undefined;
    let actif = true;
    (async () => {
      try {
        const data = await appelAdmin("/superadmin/entreprises");
        if (!actif) return;
        const liste = Array.isArray(data) ? data : data.entreprises || [];
        setEntreprises(liste);
        if (liste.length) {
          setEntrepriseId(String(liste[0].id));
        } else {
          setChargementEspace(false);
          setErreurEspace("Aucune entreprise disponible.");
        }
      } catch (e) {
        if (actif) {
          setChargementEspace(false);
          setErreurEspace(messageErreur(e, "Impossible de charger les entreprises."));
        }
      }
    })();
    return () => {
      actif = false;
    };
  }, [superAdmin]);

  // Lien personnalisé de l'entreprise (créé automatiquement si absent).
  useEffect(() => {
    if (superAdmin && !entrepriseId) return undefined;
    let actif = true;
    setChargementEspace(true);
    setErreurEspace("");
    const query = superAdmin ? `?entreprise_id=${encodeURIComponent(entrepriseId)}` : "";
    appelAdmin(`/live/admin/espace${query}`)
      .then((data) => {
        if (!actif) return;
        setEspace(data);
      })
      .catch((e) => {
        if (!actif) return;
        setEspace(null);
        setErreurEspace(messageErreur(e, "Impossible de préparer le lien Live."));
      })
      .finally(() => {
        if (actif) setChargementEspace(false);
      });
    return () => {
      actif = false;
    };
  }, [superAdmin, entrepriseId]);

  const chargerDepots = useCallback(
    async ({ silencieux = false } = {}) => {
      if (superAdmin && !entrepriseId) return;
      if (!silencieux) {
        setChargementListe(true);
        setErreurListe("");
      }
      try {
        const query = construireQueryFiltres(
          filtresAppliques,
          superAdmin ? { entreprise_id: entrepriseId } : {}
        );
        const data = await appelAdmin(`/live/admin/depots${query}`);
        setDepots(data.depots || []);
        setStats(data.stats || STATS_VIDES);
        setDerniereMaj(new Date());
        setErreurListe("");
      } catch (e) {
        if (!silencieux) {
          setErreurListe(messageErreur(e, "Impossible de charger les preuves de dépôt."));
        }
      } finally {
        if (!silencieux) setChargementListe(false);
      }
    },
    [superAdmin, entrepriseId, filtresAppliques]
  );

  useEffect(() => {
    chargerDepots();
  }, [chargerDepots]);

  // Actualisation automatique discrète toutes les 30 s quand l'onglet est visible.
  useEffect(() => {
    const minuteur = setInterval(() => {
      if (document.visibilityState === "visible") chargerDepots({ silencieux: true });
    }, 30_000);
    return () => clearInterval(minuteur);
  }, [chargerDepots]);

  const changerEntreprise = (valeur) => {
    setEntrepriseId(valeur);
    setFiltreForm(FILTRES_VIDES);
    setFiltresAppliques(FILTRES_VIDES);
    setEspace(null);
    setDepots([]);
    setStats(STATS_VIDES);
    setDepotSelectionne(null);
  };

  const appliquerFiltres = (e) => {
    e.preventDefault();
    if (
      filtreForm.date_debut &&
      filtreForm.date_fin &&
      new Date(filtreForm.date_debut).getTime() > new Date(filtreForm.date_fin).getTime()
    ) {
      toast.error("La date de début doit être antérieure à la date de fin.");
      return;
    }
    setFiltresAppliques({ ...filtreForm });
  };

  const reinitialiserFiltres = () => {
    setFiltreForm(FILTRES_VIDES);
    setFiltresAppliques(FILTRES_VIDES);
  };

  const lien = espace?.token ? `${window.location.origin}/live/${espace.token}` : "";
  const partageWhatsApp = lien
    ? `https://wa.me/?text=${encodeURIComponent(
        `Bonjour, voici notre espace Live ${espace?.entreprise?.nom ? `de ${espace.entreprise.nom}` : ""} pour envoyer vos preuves de dépôt : ${lien}`
      )}`
    : "";

  const copierLien = async () => {
    if (!lien) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(lien);
      } else {
        const zone = document.createElement("textarea");
        zone.value = lien;
        zone.setAttribute("readonly", "");
        zone.style.position = "fixed";
        zone.style.opacity = "0";
        document.body.appendChild(zone);
        zone.select();
        document.execCommand("copy");
        zone.remove();
      }
      setCopie(true);
      toast.success("Lien Live copié !");
      window.setTimeout(() => setCopie(false), 2200);
    } catch {
      toast.error("Impossible de copier automatiquement le lien. Sélectionnez-le et copiez-le manuellement.");
    }
  };

  const aDesFiltres =
    Boolean(filtresAppliques.q) || Boolean(filtresAppliques.date_debut) || Boolean(filtresAppliques.date_fin);
  const chargementInitial = chargementEspace || (chargementListe && depots.length === 0);

  return (
    <div className="mt-6 mb-10 animate-fade-in space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-semibold text-brand-600">Boutique en ligne</p>
          <h1 className="lg-page-title">Live — Preuves de dépôt</h1>
          <p className="lg-page-sub">
            Partagez votre lien personnalisé : vos clients créent leur compte, envoient leurs preuves de
            paiement et vous suivez tout en direct.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {derniereMaj ? (
            <span className="hidden items-center gap-1.5 text-[12px] text-ink-400 sm:inline-flex">
              <ClockIcon className="h-4 w-4" />
              Mis à jour à{" "}
              {derniereMaj.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
            </span>
          ) : null}
          <button
            type="button"
            onClick={() => chargerDepots()}
            disabled={chargementListe || (superAdmin && !entrepriseId)}
            className="lg-btn-neutral lg-btn-sm"
          >
            <ArrowPathIcon className={`h-4 w-4 ${chargementListe ? "animate-spin" : ""}`} />
            Actualiser
          </button>
        </div>
      </header>

      {superAdmin ? (
        <section className="lg-card p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="lg-field w-full sm:max-w-md">
              <label className="lg-label" htmlFor="live-entreprise">
                Entreprise à gérer
              </label>
              <select
                id="live-entreprise"
                className="lg-select"
                value={entrepriseId}
                onChange={(e) => changerEntreprise(e.target.value)}
                disabled={chargementEspace && entreprises.length === 0}
              >
                {entreprises.length === 0 ? (
                  <option value="">Aucune entreprise</option>
                ) : (
                  entreprises.map((e) => (
                    <option key={e.id} value={String(e.id)}>
                      {e.nom}
                      {e.actif === 0 || e.actif === false ? " (inactive)" : ""}
                    </option>
                  ))
                )}
              </select>
            </div>
            <p className="max-w-xl text-[12.5px] leading-relaxed text-ink-500">
              En tant que SuperAdmin, sélectionnez l'entreprise dont vous souhaitez consulter ou partager
              l'espace Live.
            </p>
          </div>
        </section>
      ) : null}

      {/* Lien personnalisé */}
      <section className="lg-header-gradient relative overflow-hidden p-5 sm:p-6">
        <div
          className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-white/10 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-accent-300/20 blur-3xl"
          aria-hidden="true"
        />

        {chargementEspace ? (
          <div className="relative space-y-3">
            <div className="h-5 w-40 rounded-full bg-white/15" />
            <div className="h-8 w-72 max-w-full rounded-lg bg-white/15" />
            <div className="h-11 w-full rounded-xl bg-white/10" />
          </div>
        ) : erreurEspace ? (
          <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/15 text-white ring-1 ring-inset ring-white/20">
                <ExclamationTriangleIcon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-lg font-extrabold text-white">
                  Lien Live indisponible
                </h2>
                <p className="mt-1 text-[13px] text-white/80">{erreurEspace}</p>
              </div>
            </div>
            {!superAdmin || entrepriseId ? (
              <button
                type="button"
                onClick={() => {
                  setEntrepriseId((v) => v);
                  setErreurEspace("");
                  setChargementEspace(true);
                  const query = superAdmin ? `?entreprise_id=${encodeURIComponent(entrepriseId)}` : "";
                  appelAdmin(`/live/admin/espace${query}`)
                    .then((data) => setEspace(data))
                    .catch((e) => setErreurEspace(messageErreur(e)))
                    .finally(() => setChargementEspace(false));
                }}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-brand-700 transition hover:bg-brand-50"
              >
                <ArrowPathIcon className="h-4 w-4" />
                Réessayer
              </button>
            ) : null}
          </div>
        ) : espace ? (
          <div className="relative grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(210px,auto)] lg:items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold tracking-wider text-white uppercase ring-1 ring-inset ring-white/20">
                  <SignalIcon className="h-3.5 w-3.5" />
                  Lien personnalisé
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11.5px] font-semibold text-white/90 ring-1 ring-inset ring-white/15">
                  <ShieldCheckIcon className="h-3.5 w-3.5" />
                  {espace.entreprise?.nom || espace.entreprise_nom}
                </span>
              </div>
              <h2 className="mt-3 font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                Application Live {espace.entreprise?.nom || espace.entreprise_nom}
              </h2>
              <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-white/80">
                Partagez ce lien à vos clients. Chaque client crée son compte spécifique à votre entreprise,
                dépose sa preuve de dépôt et retrouve son historique. Vous recevez chaque preuve ici, avec
                recherche et filtres par date et heure.
              </p>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-white/10 px-3 py-1.5 ring-1 ring-inset ring-white/15">
                  <LinkIcon className="h-4 w-4 shrink-0 text-white/70" />
                  <input
                    readOnly
                    value={lien}
                    aria-label="Lien Live personnalisé"
                    onFocus={(e) => e.target.select()}
                    className="min-w-0 flex-1 bg-transparent py-1.5 text-[13px] font-medium text-white outline-none selection:bg-white/30"
                  />
                </div>
                <button
                  type="button"
                  onClick={copierLien}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-brand-700 shadow-sm transition hover:bg-brand-50 active:scale-[.97]"
                >
                  {copie ? <CheckIcon className="h-4 w-4" /> : <ClipboardDocumentIcon className="h-4 w-4" />}
                  {copie ? "Lien copié" : "Copier le lien"}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-stretch">
              <a
                href={lien}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-ink-900/25 px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white ring-1 ring-inset ring-white/20 transition hover:bg-ink-900/35 lg:flex-none"
              >
                <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                Ouvrir le lien
              </a>
              <a
                href={partageWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-ink-900/25 px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white ring-1 ring-inset ring-white/20 transition hover:bg-ink-900/35 lg:flex-none"
              >
                <ChatBubbleLeftRightIcon className="h-4 w-4" />
                Partager sur WhatsApp
              </a>
            </div>
          </div>
        ) : (
          <p className="relative text-[13px] text-white/80">
            Sélectionnez une entreprise pour afficher son lien Live personnalisé.
          </p>
        )}
      </section>

      {/* Indicateurs */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CarteStat
          icone={PhotoIcon}
          libelle="Preuves reçues"
          valeur={chargementListe && depots.length === 0 ? "…" : stats.total_depots}
          sous={aDesFiltres ? "Selon les filtres actifs" : "Total des dépôts Live"}
          ton="brand"
        />
        <CarteStat
          icone={BanknotesIcon}
          libelle="Montant total"
          valeur={
            chargementListe && depots.length === 0
              ? "…"
              : formaterMontant(stats.montant_total, devise)
          }
          sous={aDesFiltres ? "Selon les filtres actifs" : "Montant déclaré par les clients"}
          ton="accent"
        />
        <CarteStat
          icone={UserGroupIcon}
          libelle="Clients"
          valeur={chargementListe && depots.length === 0 ? "…" : stats.nb_clients}
          sous="Clients ayant déposé une preuve"
          ton="sky"
        />
        <CarteStat
          icone={ClockIcon}
          libelle="Dernier dépôt"
          valeur={stats.dernier_depot_at ? formaterDateHeure(stats.dernier_depot_at) : "—"}
          sous="Dernière preuve enregistrée"
          ton="amber"
        />
      </section>

      <FiltreDepots
        filtres={filtreForm}
        onChange={setFiltreForm}
        onSubmit={appliquerFiltres}
        onReset={reinitialiserFiltres}
        chargement={chargementListe}
        placeholder="Nom, email, WhatsApp, numéro d'appel, description, montant, référence…"
        idPrefix="filtre-live-admin"
      />

      {/* Liste des preuves */}
      <section className="lg-card overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-ink-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-[16px] font-extrabold text-ink-900">Preuves reçues</h2>
            <p className="mt-0.5 text-[12.5px] text-ink-500">
              {depots.length} résultat{depots.length > 1 ? "s" : ""}
              {aDesFiltres ? " avec les filtres actifs" : ""} · Montant :{" "}
              {formaterMontant(stats.montant_total, devise)}
            </p>
          </div>
          {chargementListe && depots.length > 0 ? (
            <span className="inline-flex items-center gap-1.5 self-start text-[12px] font-medium text-brand-600 sm:self-auto">
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
              Mise à jour…
            </span>
          ) : null}
        </div>

        {chargementInitial && depots.length === 0 ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="lg-skeleton h-10 w-10 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="lg-skeleton h-3.5 w-1/3" />
                  <div className="lg-skeleton h-3 w-1/2" />
                </div>
                <div className="lg-skeleton h-8 w-24 rounded-xl" />
              </div>
            ))}
          </div>
        ) : erreurListe ? (
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-100">
              <ExclamationTriangleIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="font-display text-[15px] font-extrabold text-ink-900">
                Impossible de charger les preuves
              </p>
              <p className="mt-1 text-[13px] text-ink-500">{erreurListe}</p>
            </div>
            <button type="button" onClick={() => chargerDepots()} className="lg-btn-primary lg-btn-sm">
              <ArrowPathIcon className="h-4 w-4" />
              Réessayer
            </button>
          </div>
        ) : depots.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
              <PhotoIcon className="h-7 w-7" />
            </span>
            <h3 className="mt-4 font-display text-[16px] font-extrabold text-ink-900">
              {aDesFiltres ? "Aucune preuve ne correspond à vos critères" : "Aucune preuve de dépôt pour le moment"}
            </h3>
            <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-ink-500">
              {aDesFiltres
                ? "Modifiez votre recherche ou réinitialisez les dates pour élargir les résultats."
                : "Partagez votre lien Live personnalisé à vos clients : leurs preuves de paiement apparaîtront automatiquement ici."}
            </p>
            {aDesFiltres ? (
              <button type="button" onClick={reinitialiserFiltres} className="lg-btn-neutral lg-btn-sm mt-4">
                <ArrowPathIcon className="h-4 w-4" />
                Réinitialiser les filtres
              </button>
            ) : lien ? (
              <button type="button" onClick={copierLien} className="lg-btn-primary lg-btn-sm mt-4">
                <ClipboardDocumentIcon className="h-4 w-4" />
                Copier le lien Live
              </button>
            ) : null}
          </div>
        ) : (
          <>
            {/* Tableau desktop */}
            <div className="lg-table-wrap hidden lg:block">
              <table className="lg-table w-full min-w-[980px] text-left text-[13px]">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Numéros</th>
                    <th>Produit / description</th>
                    <th>Montant</th>
                    <th>Reçu le</th>
                    <th className="text-right">Preuve</th>
                  </tr>
                </thead>
                <tbody>
                  {depots.map((depot) => {
                    const whatsapp = lienWhatsApp(depot.whatsapp_complet);
                    const nom =
                      depot.client_nom || [depot.prenom, depot.nom].filter(Boolean).join(" ") || "Client";
                    return (
                      <tr key={depot.id}>
                        <td className="lg-td">
                          <div className="flex items-center gap-3">
                            <AvatarClient depot={depot} />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-ink-900">{nom}</p>
                              <p className="max-w-[190px] truncate text-[12px] text-ink-500">{depot.email}</p>
                              <p className="mt-0.5 text-[11px] font-semibold text-brand-600">
                                {depot.reference || `LD-${depot.id}`}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="lg-td">
                          <div className="space-y-1">
                            <p className="flex items-center gap-1.5 whitespace-nowrap text-ink-800">
                              {depot.whatsapp_drapeau ? (
                                <span aria-hidden="true">{depot.whatsapp_drapeau}</span>
                              ) : null}
                              <span>{depot.whatsapp_affichage || "—"}</span>
                            </p>
                            {whatsapp ? (
                              <a
                                href={whatsapp}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-accent-700 hover:underline"
                              >
                                <ChatBubbleLeftRightIcon className="h-3.5 w-3.5" />
                                Écrire sur WhatsApp
                              </a>
                            ) : null}
                            <p className="flex items-center gap-1.5 whitespace-nowrap pt-1 text-[12px] text-ink-500">
                              {depot.appel_drapeau ? (
                                <span aria-hidden="true">{depot.appel_drapeau}</span>
                              ) : null}
                              <span className="font-medium text-ink-600">N° d'appel :</span>
                              <span>{depot.appel_affichage || "—"}</span>
                            </p>
                          </div>
                        </td>
                        <td className="lg-td">
                          <p
                            className="line-clamp-2 max-w-[260px] text-[13px] leading-relaxed text-ink-700"
                            title={depot.description}
                          >
                            {depot.description || "—"}
                          </p>
                        </td>
                        <td className="lg-td whitespace-nowrap">
                          <span className="font-display text-[14px] font-extrabold text-ink-900">
                            {formaterMontant(depot.montant, devise)}
                          </span>
                        </td>
                        <td className="lg-td whitespace-nowrap">
                          <span className="text-[12.5px] text-ink-600">
                            {formaterDateHeure(depot.created_at)}
                          </span>
                          <div className="mt-1">
                            <span className="lg-badge-accent">Reçu</span>
                          </div>
                        </td>
                        <td className="lg-td">
                          <div className="flex flex-col items-end gap-2">
                            <button
                              type="button"
                              onClick={() => setDepotSelectionne(depot)}
                              className="lg-btn-soft lg-btn-sm w-full justify-center whitespace-nowrap"
                            >
                              <PhotoIcon className="h-4 w-4" />
                              Voir la preuve
                            </button>
                            {whatsapp ? (
                              <a
                                href={whatsapp}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap text-emerald-700 ring-1 ring-inset ring-emerald-200 transition hover:bg-emerald-100"
                                title={`Contacter ${nom} sur WhatsApp`}
                              >
                                <ChatBubbleLeftRightIcon className="h-3.5 w-3.5" />
                                Contacter WhatsApp
                              </a>
                            ) : (
                              <span className="text-[11px] text-ink-400">WhatsApp indisponible</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Cartes mobile */}
            <div className="space-y-3 p-4 lg:hidden">
              {depots.map((depot) => (
                <CarteDepotMobile
                  key={depot.id}
                  depot={depot}
                  devise={devise}
                  onVoirPreuve={setDepotSelectionne}
                />
              ))}
            </div>
          </>
        )}
      </section>

      {depotSelectionne ? (
        <PreuveModal
          depot={depotSelectionne}
          url={`${API}/api/v1/live/admin/depots/${depotSelectionne.id}/preuve`}
          authToken={localStorage.getItem("token")}
          onClose={() => setDepotSelectionne(null)}
          devise={devise}
          contexte="admin"
        />
      ) : null}
    </div>
  );
}



