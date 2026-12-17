import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  ArrowPathIcon,
  ArrowRightOnRectangleIcon,
  BanknotesIcon,
  ClockIcon,
  CloudArrowUpIcon,
  ExclamationTriangleIcon,
  PaperAirplaneIcon,
  PhotoIcon,
  SignalIcon,
  TrashIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import FiltreDepots from "@/components/live/FiltreDepots";
import PhoneField from "@/components/live/PhoneField";
import PreuveModal from "@/components/live/PreuveModal";
import PubliciteSlot from "@/components/publicite/PubliciteSlot";
import {
  appelLive,
  construireQueryFiltres,
  estSessionExpiree,
  formaterDateHeure,
  formaterMontant,
  formaterTaille,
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

function construireFormulaire(compte, paysDefaut) {
  return {
    nom: compte?.nom || "",
    prenom: compte?.prenom || "",
    whatsapp_pays: compte?.whatsapp_pays || paysDefaut || "BJ",
    whatsapp_numero: compte?.whatsapp_numero || "",
    appel_pays: paysDefaut || "BJ",
    appel_numero: "",
    description: "",
    montant: "",
  };
}

function CarteDepotClient({ depot, devise, onVoirPreuve }) {
  return (
    <article className="rounded-2xl border border-ink-200/80 bg-white p-4 shadow-xs transition hover:border-brand-100">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[12px] font-bold text-brand-700">
              {depot.reference || `LD-${depot.id}`}
            </p>
            <span className="text-[11px] text-ink-300" aria-hidden="true">
              •
            </span>
            <p className="text-[12px] text-ink-500">{formaterDateHeure(depot.created_at)}</p>
          </div>
          <p className="mt-2 whitespace-pre-line text-[13px] leading-relaxed text-ink-700">
            {depot.description}
          </p>
          <p className="mt-2 text-[12px] text-ink-500">
            WhatsApp :{" "}
            <span className="font-medium text-ink-700">
              {depot.whatsapp_drapeau ? `${depot.whatsapp_drapeau} ` : ""}
              {depot.whatsapp_affichage || "—"}
            </span>
            {" · "}
            Numéro d'appel :{" "}
            <span className="font-medium text-ink-700">
              {depot.appel_drapeau ? `${depot.appel_drapeau} ` : ""}
              {depot.appel_affichage || "—"}
            </span>
          </p>
        </div>
        <div className="flex shrink-0 items-start justify-between gap-3 sm:flex-col sm:items-end">
          <div className="sm:text-right">
            <p className="font-display text-[17px] font-extrabold tracking-tight text-ink-900">
              {formaterMontant(depot.montant, devise)}
            </p>
            <span className="lg-badge-accent mt-1.5">Preuve reçue</span>
          </div>
          <button
            type="button"
            onClick={() => onVoirPreuve(depot)}
            className="lg-btn-soft lg-btn-sm whitespace-nowrap"
          >
            <PhotoIcon className="h-4 w-4" />
            Voir la preuve
          </button>
        </div>
      </div>
    </article>
  );
}

export default function EspaceClient({
  tokenLien,
  info,
  compte,
  authToken,
  onDeconnexion,
  onSessionExpiree,
}) {
  const paysDefaut = info?.pays_defaut || "BJ";
  const paysListe = Array.isArray(info?.pays) ? info.pays : [];
  const devise = info?.devise || "XOF";
  const nomEntreprise = info?.nom_entreprise || info?.entreprise?.nom || "l'entreprise";

  const [form, setForm] = useState(() => construireFormulaire(compte, paysDefaut));
  const [fichier, setFichier] = useState(null);
  const [apercu, setApercu] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [erreurFormulaire, setErreurFormulaire] = useState("");
  const [depots, setDepots] = useState([]);
  const [stats, setStats] = useState(STATS_VIDES);
  const [chargementListe, setChargementListe] = useState(true);
  const [erreurListe, setErreurListe] = useState("");
  const [filtreForm, setFiltreForm] = useState(FILTRES_VIDES);
  const [filtresAppliques, setFiltresAppliques] = useState(FILTRES_VIDES);
  const [depotSelectionne, setDepotSelectionne] = useState(null);
  const [derniereMaj, setDerniereMaj] = useState(null);
  const inputFichierRef = useRef(null);

  const majForm = (cle, valeur) => setForm((courant) => ({ ...courant, [cle]: valeur }));

  // Aperçu local de l'image sélectionnée.
  useEffect(() => {
    if (!fichier) {
      setApercu("");
      return undefined;
    }
    const url = URL.createObjectURL(fichier);
    setApercu(url);
    return () => URL.revokeObjectURL(url);
  }, [fichier]);

  const chargerDepots = useCallback(
    async ({ silencieux = false } = {}) => {
      if (!silencieux) {
        setChargementListe(true);
        setErreurListe("");
      }
      try {
        const data = await appelLive(
          tokenLien,
          `/depots${construireQueryFiltres(filtresAppliques)}`,
          { authToken }
        );
        setDepots(data.depots || []);
        setStats(data.stats || STATS_VIDES);
        setDerniereMaj(new Date());
        setErreurListe("");
      } catch (e) {
        if (estSessionExpiree(e)) {
          onSessionExpiree(messageErreur(e, "Votre session a expiré. Veuillez vous reconnecter."));
          return;
        }
        if (!silencieux) setErreurListe(messageErreur(e, "Impossible de charger votre historique."));
      } finally {
        if (!silencieux) setChargementListe(false);
      }
    },
    [tokenLien, authToken, filtresAppliques, onSessionExpiree]
  );

  useEffect(() => {
    chargerDepots();
  }, [chargerDepots]);

  useEffect(() => {
    const minuteur = setInterval(() => {
      if (document.visibilityState === "visible") chargerDepots({ silencieux: true });
    }, 30_000);
    return () => clearInterval(minuteur);
  }, [chargerDepots]);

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

  const choisirFichier = (e) => {
    const prochain = e.target.files?.[0];
    if (!prochain) return;
    const typesAutorises = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!typesAutorises.includes(prochain.type)) {
      toast.error("Format non supporté. Choisissez une image JPG, PNG, WEBP ou GIF.");
      e.target.value = "";
      return;
    }
    if (prochain.size > 8 * 1024 * 1024) {
      toast.error("L'image est trop volumineuse (8 Mo maximum).");
      e.target.value = "";
      return;
    }
    setErreurFormulaire("");
    setFichier(prochain);
  };

  const retirerFichier = () => {
    setFichier(null);
    if (inputFichierRef.current) inputFichierRef.current.value = "";
  };

  const soumettre = async (e) => {
    e.preventDefault();
    setErreurFormulaire("");

    if (!form.nom.trim()) return setErreurFormulaire("Le nom est obligatoire.");
    if (!form.prenom.trim()) return setErreurFormulaire("Le prénom est obligatoire.");
    if (!form.whatsapp_numero.trim()) return setErreurFormulaire("Le numéro WhatsApp est obligatoire.");
    if (!form.appel_numero.trim()) return setErreurFormulaire("Le numéro d'appel est obligatoire.");
    if (!form.description.trim())
      return setErreurFormulaire("Indiquez le produit ou la raison du dépôt.");
    if (!form.montant || Number(form.montant) <= 0)
      return setErreurFormulaire("Le montant envoyé doit être supérieur à 0.");
    if (!fichier) return setErreurFormulaire("Ajoutez l'image de preuve du dépôt.");

    setEnvoi(true);
    try {
      const corps = new FormData();
      corps.append("nom", form.nom);
      corps.append("prenom", form.prenom);
      corps.append("whatsapp_pays", form.whatsapp_pays);
      corps.append("whatsapp_numero", form.whatsapp_numero);
      corps.append("appel_pays", form.appel_pays);
      corps.append("appel_numero", form.appel_numero);
      corps.append("description", form.description);
      corps.append("montant", form.montant);
      corps.append("image", fichier);

      const data = await appelLive(tokenLien, "/depots", {
        method: "POST",
        body: corps,
        authToken,
        formData: true,
      });

      toast.success(data.message || "Preuve de dépôt envoyée avec succès.");
      setForm((courant) => ({
        ...courant,
        description: "",
        montant: "",
      }));
      retirerFichier();
      await chargerDepots({ silencieux: true });
      document.getElementById("live-historique")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      if (estSessionExpiree(err)) {
        onSessionExpiree(messageErreur(err, "Votre session a expiré. Veuillez vous reconnecter."));
        return;
      }
      const msg = messageErreur(err, "Impossible d'envoyer la preuve de dépôt.");
      setErreurFormulaire(msg);
      toast.error(msg);
    } finally {
      setEnvoi(false);
    }
  };

  const nomAffiche = [compte?.prenom, compte?.nom].filter(Boolean).join(" ") || compte?.email || "Client";
  const aDesFiltres =
    Boolean(filtresAppliques.q) || Boolean(filtresAppliques.date_debut) || Boolean(filtresAppliques.date_fin);

  const sourcePublicites = { type: "live", token: tokenLien };

  return (
    <div className="min-h-screen bg-ink-50">
      {/* Emplacement publicitaire — HAUT */}
      <PubliciteSlot
        source={sourcePublicites}
        position="HAUT"
        conteneurClassName="max-w-7xl px-4 sm:px-6 lg:px-8"
      />

      {/* En-tête */}
      <header className="sticky top-0 z-30 border-b border-ink-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-brand-gradient text-white shadow-glow">
              <SignalIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-[.14em] text-brand-700 uppercase">
                Application Live
              </p>
              <p className="truncate font-display text-[15px] font-extrabold tracking-tight text-ink-900 sm:text-[17px]">
                {nomEntreprise}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 rounded-xl border border-ink-200/80 bg-ink-50 px-3 py-2 sm:flex">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-50 text-[10px] font-extrabold text-brand-700 ring-1 ring-inset ring-brand-100">
                {compte?.initiales || <UserCircleIcon className="h-4 w-4" />}
              </span>
              <div className="min-w-0">
                <p className="max-w-[180px] truncate text-[12px] font-semibold text-ink-800">{nomAffiche}</p>
                <p className="max-w-[180px] truncate text-[10.5px] text-ink-500">{compte?.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDeconnexion}
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-semibold text-ink-600 transition hover:bg-ink-100 hover:text-ink-900"
              title="Se déconnecter"
            >
              <ArrowRightOnRectangleIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      {/* Emplacement publicitaire — MILIEU */}
      <PubliciteSlot
        source={sourcePublicites}
        position="MILIEU"
        conteneurClassName="max-w-7xl px-4 sm:px-6 lg:px-8"
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Accueil */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[13px] font-semibold text-brand-600">Votre espace client</p>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink-900 sm:text-[28px]">
              Bonjour, {compte?.prenom || compte?.nom || "cher client"}
            </h1>
            <p className="mt-1 text-[13.5px] leading-relaxed text-ink-500">
              Envoyez votre preuve de dépôt en toute sécurité et suivez vos envois en temps réel.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="lg-badge-brand">{stats.total_depots} dépôt{stats.total_depots > 1 ? "s" : ""}</span>
            <span className="lg-badge-neutral">{formaterMontant(stats.montant_total, devise)}</span>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,430px)_minmax(0,1fr)] xl:items-start">
          {/* Formulaire de dépôt */}
          <section className="lg-card p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="lg-icon-chip h-10 w-10 shrink-0 bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
                <PaperAirplaneIcon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-[17px] font-extrabold text-ink-900">
                  Envoyer une preuve de dépôt
                </h2>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink-500">
                  Renseignez les informations du dépôt et ajoutez la capture de votre preuve de paiement.
                </p>
              </div>
            </div>

            {erreurFormulaire ? (
              <div className="mt-5 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-[13px] text-rose-700" role="alert">
                {erreurFormulaire}
              </div>
            ) : null}

            <form onSubmit={soumettre} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
                <div className="lg-field">
                  <label className="lg-label" htmlFor="depot-nom">
                    Nom <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="depot-nom"
                    type="text"
                    className="lg-input"
                    value={form.nom}
                    onChange={(e) => majForm("nom", e.target.value)}
                    placeholder="Votre nom"
                    required
                    maxLength={96}
                  />
                </div>
                <div className="lg-field">
                  <label className="lg-label" htmlFor="depot-prenom">
                    Prénom <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="depot-prenom"
                    type="text"
                    className="lg-input"
                    value={form.prenom}
                    onChange={(e) => majForm("prenom", e.target.value)}
                    placeholder="Votre prénom"
                    required
                    maxLength={96}
                  />
                </div>
              </div>

              <PhoneField
                id="depot-whatsapp"
                label={<>Numéro WhatsApp <span className="text-rose-500">*</span></>}
                pays={form.whatsapp_pays}
                onPaysChange={(v) => majForm("whatsapp_pays", v)}
                numero={form.whatsapp_numero}
                onNumeroChange={(v) => majForm("whatsapp_numero", v)}
                paysListe={paysListe}
                required
                placeholder="Ex. 01 97 00 00 00"
              />

              <PhoneField
                id="depot-appel"
                label={<>Numéro d'appel <span className="text-rose-500">*</span></>}
                pays={form.appel_pays}
                onPaysChange={(v) => majForm("appel_pays", v)}
                numero={form.appel_numero}
                onNumeroChange={(v) => majForm("appel_numero", v)}
                paysListe={paysListe}
                required
                placeholder="Ex. 01 97 00 00 00"
                aide="Indiquez le numéro d'appel avec son indicatif pays."
              />

              <div className="lg-field">
                <label className="lg-label" htmlFor="depot-description">
                  Nom du produit / raison du dépôt <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="depot-description"
                  className="lg-input min-h-[110px] resize-y"
                  value={form.description}
                  onChange={(e) => majForm("description", e.target.value)}
                  placeholder="Ex. Paiement commande chaussures, dépôt pour réservation…"
                  required
                  maxLength={2000}
                />
              </div>

              <div className="lg-field">
                <label className="lg-label" htmlFor="depot-montant">
                  Montant envoyé <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="depot-montant"
                    type="number"
                    inputMode="decimal"
                    min="0.01"
                    step="0.01"
                    className="lg-input pr-16"
                    value={form.montant}
                    onChange={(e) => majForm("montant", e.target.value)}
                    placeholder="0"
                    required
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[12px] font-bold text-ink-400">
                    {devise === "XOF" || devise === "XAF" ? "FCFA" : devise}
                  </span>
                </div>
              </div>

              <div className="lg-field">
                <label className="lg-label" htmlFor="depot-image">
                  Image preuve du dépôt <span className="text-rose-500">*</span>
                </label>
                <div className="rounded-2xl border border-dashed border-ink-300 bg-ink-50/60 p-4">
                  {fichier && apercu ? (
                    <div className="flex items-start gap-3">
                      <img
                        src={apercu}
                        alt="Aperçu de la preuve sélectionnée"
                        className="h-20 w-20 shrink-0 rounded-xl border border-ink-200 bg-white object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-ink-800">{fichier.name}</p>
                        <p className="mt-0.5 text-[12px] text-ink-500">{formaterTaille(fichier.size)}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <label
                            htmlFor="depot-image"
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-semibold text-brand-700 transition hover:bg-brand-50"
                          >
                            Changer
                          </label>
                          <button
                            type="button"
                            onClick={retirerFichier}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-semibold text-rose-600 transition hover:bg-rose-50"
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                            Retirer
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <label htmlFor="depot-image" className="flex cursor-pointer flex-col items-center gap-2 py-4 text-center">
                      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-brand-600 shadow-xs ring-1 ring-inset ring-ink-200">
                        <CloudArrowUpIcon className="h-5 w-5" />
                      </span>
                      <span className="text-[13px] font-semibold text-ink-800">
                        Cliquez pour ajouter la preuve du dépôt
                      </span>
                      <span className="text-[12px] text-ink-500">JPG, PNG, WEBP ou GIF — 8 Mo maximum</span>
                    </label>
                  )}
                  <input
                    ref={inputFichierRef}
                    id="depot-image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="sr-only"
                    onChange={choisirFichier}
                  />
                </div>
              </div>

              <button type="submit" disabled={envoi} className="lg-btn-primary w-full justify-center">
                <PaperAirplaneIcon className="h-4 w-4" />
                {envoi ? "Envoi en cours..." : "Envoyer la preuve de dépôt"}
              </button>

              <p className="text-center text-[11.5px] leading-relaxed text-ink-400">
                Vos informations sont partagées uniquement avec {nomEntreprise}.
              </p>
            </form>
          </section>

          {/* Historique */}
          <div id="live-historique" className="min-w-0 space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-[20px] font-extrabold tracking-tight text-ink-900">
                  Mon historique
                </h2>
                <p className="mt-1 text-[13px] text-ink-500">
                  Retrouvez toutes les preuves de dépôt que vous avez envoyées sur ce lien.
                </p>
              </div>
              <button
                type="button"
                onClick={() => chargerDepots()}
                disabled={chargementListe}
                className="lg-btn-neutral lg-btn-sm self-start sm:self-auto"
              >
                <ArrowPathIcon className={`h-4 w-4 ${chargementListe ? "animate-spin" : ""}`} />
                Actualiser
              </button>
            </div>

            <FiltreDepots
              filtres={filtreForm}
              onChange={setFiltreForm}
              onSubmit={appliquerFiltres}
              onReset={reinitialiserFiltres}
              chargement={chargementListe}
              placeholder="Rechercher par description, montant, numéro, date…"
              idPrefix="filtre-live-client"
            />

            <section className="lg-card overflow-hidden">
              <div className="flex flex-col gap-2 border-b border-ink-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-display text-[15px] font-extrabold text-ink-900">
                    {depots.length} dépôt{depots.length > 1 ? "s" : ""}
                    {aDesFiltres ? " trouvé(s)" : ""}
                  </p>
                  <p className="mt-0.5 text-[12px] text-ink-500">
                    Montant total : {formaterMontant(stats.montant_total, devise)}
                    {derniereMaj ? (
                      <span className="text-ink-400">
                        {" "}
                        · Mis à jour à{" "}
                        {derniereMaj.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    ) : null}
                  </p>
                </div>
                {chargementListe && depots.length > 0 ? (
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-brand-600">
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
                    Mise à jour…
                  </span>
                ) : null}
              </div>

              {chargementListe && depots.length === 0 ? (
                <div className="space-y-3 p-5">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="rounded-2xl border border-ink-100 p-4">
                      <div className="lg-skeleton h-3.5 w-1/4" />
                      <div className="lg-skeleton mt-3 h-3 w-full" />
                      <div className="lg-skeleton mt-2 h-3 w-2/3" />
                    </div>
                  ))}
                </div>
              ) : erreurListe ? (
                <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-100">
                    <ExclamationTriangleIcon className="h-6 w-6" />
                  </span>
                  <p className="font-display text-[15px] font-extrabold text-ink-900">
                    Impossible de charger l'historique
                  </p>
                  <p className="text-[13px] text-ink-500">{erreurListe}</p>
                  <button type="button" onClick={() => chargerDepots()} className="lg-btn-primary lg-btn-sm">
                    <ArrowPathIcon className="h-4 w-4" />
                    Réessayer
                  </button>
                </div>
              ) : depots.length === 0 ? (
                <div className="flex flex-col items-center px-6 py-14 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
                    <BanknotesIcon className="h-7 w-7" />
                  </span>
                  <h3 className="mt-4 font-display text-[16px] font-extrabold text-ink-900">
                    {aDesFiltres ? "Aucun dépôt ne correspond à vos critères" : "Aucun dépôt envoyé pour le moment"}
                  </h3>
                  <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-ink-500">
                    {aDesFiltres
                      ? "Essayez une autre recherche ou une autre période."
                      : "Votre historique apparaîtra ici après l'envoi de votre première preuve de dépôt."}
                  </p>
                  {aDesFiltres ? (
                    <button type="button" onClick={reinitialiserFiltres} className="lg-btn-neutral lg-btn-sm mt-4">
                      <ArrowPathIcon className="h-4 w-4" />
                      Réinitialiser les filtres
                    </button>
                  ) : null}
                </div>
              ) : (
                <div className="space-y-3 p-4 sm:p-5">
                  {depots.map((depot) => (
                    <CarteDepotClient
                      key={depot.id}
                      depot={depot}
                      devise={devise}
                      onVoirPreuve={setDepotSelectionne}
                    />
                  ))}
                </div>
              )}
            </section>

            <p className="flex items-center gap-2 px-1 text-[11.5px] text-ink-400">
              <ClockIcon className="h-3.5 w-3.5 shrink-0" />
              L'historique affiche les dépôts envoyés depuis ce lien Live.
            </p>
          </div>
        </div>
      </main>

      {/* Emplacement publicitaire — BAS */}
      <PubliciteSlot
        source={sourcePublicites}
        position="BAS"
        className="pb-6"
        conteneurClassName="max-w-7xl px-4 sm:px-6 lg:px-8"
      />

      {depotSelectionne ? (
        <PreuveModal
          depot={depotSelectionne}
          url={`${API}/api/v1/live/${encodeURIComponent(tokenLien)}/depots/${depotSelectionne.id}/preuve`}
          authToken={authToken}
          onClose={() => setDepotSelectionne(null)}
          devise={devise}
          contexte="client"
        />
      ) : null}
    </div>
  );
}




