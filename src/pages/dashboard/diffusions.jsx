import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import {
  ArrowPathIcon,
  ArrowTopRightOnSquareIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  ClipboardDocumentIcon,
  DevicePhoneMobileIcon,
  ExclamationTriangleIcon,
  HeartIcon,
  InformationCircleIcon,
  LinkIcon,
  MagnifyingGlassIcon,
  MegaphoneIcon,
  PaperAirplaneIcon,
  PencilSquareIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  SparklesIcon,
  TagIcon,
  TruckIcon,
  UserGroupIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import {
  MODELES_DIFFUSION,
  VARIABLES_DIFFUSION,
  personnaliserModele,
} from "@/data/diffusionModeles";
import {
  correctionAutomatique,
  corrigerTexte,
  suggestionsMot,
} from "@/utils/correctionFr";

const API = import.meta.env.VITE_API_URL;

const ICONES_MODELES = {
  sparkles: SparklesIcon,
  tag: TagIcon,
  arrowPath: ArrowPathIcon,
  shoppingBag: ShoppingBagIcon,
  truck: TruckIcon,
  chat: ChatBubbleLeftRightIcon,
  information: InformationCircleIcon,
  heart: HeartIcon,
  pencil: PencilSquareIcon,
};

const TONS_MODELES = {
  brand: "bg-brand-50 text-brand-600 ring-brand-100",
  accent: "bg-accent-50 text-accent-600 ring-accent-100",
  emerald: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  sky: "bg-sky-50 text-sky-600 ring-sky-100",
  violet: "bg-violet-50 text-violet-600 ring-violet-100",
  amber: "bg-amber-50 text-amber-600 ring-amber-100",
  rose: "bg-rose-50 text-rose-600 ring-rose-100",
  ink: "bg-ink-100 text-ink-600 ring-ink-200",
};

const STATUTS_DESTINATAIRE = {
  A_ENVOYER: {
    label: "À contacter",
    classe: "bg-amber-50 text-amber-700 ring-amber-200",
    point: "bg-amber-500",
  },
  OUVERT: {
    label: "Chat ouvert",
    classe: "bg-sky-50 text-sky-700 ring-sky-200",
    point: "bg-sky-500",
  },
  ENVOYE: {
    label: "Envoyé",
    classe: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    point: "bg-emerald-500",
  },
  IGNORE: {
    label: "Ignoré",
    classe: "bg-ink-100 text-ink-600 ring-ink-200",
    point: "bg-ink-400",
  },
};

const STATUTS_CAMPAGNE = {
  EN_COURS: {
    label: "En cours",
    classe: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  TERMINEE: {
    label: "Terminée",
    classe: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
};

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

function lienBoutiqueDe(boutique) {
  if (!boutique) return "";
  if (boutique.slug) return `${window.location.origin}/boutique/${boutique.slug}`;
  return boutique.lien || "";
}

function personnaliserPour({ nom, reference }, texte, boutique) {
  return personnaliserModele(texte, {
    nom,
    reference,
    boutique: boutique?.nom,
    ville: boutique?.ville,
    lien: lienBoutiqueDe(boutique),
  });
}

function afficherTelephone(normalise) {
  if (!normalise) return "";
  const chiffres = String(normalise);
  if (chiffres.startsWith("229")) {
    const national = chiffres.slice(3);
    const groupes = national.match(/.{1,2}/g) || [];
    return `+229 ${groupes.join(" ")}`.trim();
  }
  return `+${chiffres.replace(/(\d{2})(?=\d)/g, "$1 ")}`;
}

function initiales(nom) {
  return String(nom || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((mot) => mot.charAt(0).toLocaleUpperCase("fr-FR"))
    .join("") || "?";
}

function dateHeure(valeur) {
  if (!valeur) return "—";
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function dateCourte(valeur) {
  if (!valeur) return "—";
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}

function extrait(texte, longueur = 110) {
  const propre = String(texte || "").replace(/\s+/g, " ").trim();
  return propre.length > longueur ? `${propre.slice(0, longueur)}…` : propre;
}

function BadgeDestinataire({ statut }) {
  const config = STATUTS_DESTINATAIRE[statut] || STATUTS_DESTINATAIRE.A_ENVOYER;
  return (
    <span className={`lg-badge ring-1 ring-inset ${config.classe}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${config.point}`} />
      {config.label}
    </span>
  );
}

function BadgeCampagne({ statut }) {
  const config = STATUTS_CAMPAGNE[statut] || STATUTS_CAMPAGNE.EN_COURS;
  return (
    <span className={`lg-badge ring-1 ring-inset ${config.classe}`}>
      {config.label}
    </span>
  );
}

function CarteModele({ modele, actif, onChoisir }) {
  const Icone = ICONES_MODELES[modele.icone] || SparklesIcon;
  const ton = TONS_MODELES[modele.ton] || TONS_MODELES.brand;
  return (
    <button
      type="button"
      onClick={() => onChoisir(modele)}
      aria-pressed={actif}
      className={`group relative flex min-h-[86px] flex-col items-start gap-2 rounded-2xl border p-3 text-left transition-all duration-200 ${
        actif
          ? "border-brand-300 bg-brand-50/70 shadow-glow"
          : "border-ink-200 bg-white hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card"
      }`}
    >
      <span className={`lg-icon-chip h-9 w-9 ring-1 ring-inset ${ton}`}>
        <Icone className="h-[18px] w-[18px]" />
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] font-bold text-ink-900">{modele.titre}</span>
        <span className="mt-0.5 block text-[11px] leading-snug text-ink-500">{modele.description}</span>
      </span>
      {actif && (
        <span className="absolute top-2.5 right-2.5 grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-white">
          <CheckCircleIcon className="h-3.5 w-3.5" />
        </span>
      )}
    </button>
  );
}

function ApercuChat({ texte, boutique }) {
  return (
    <div className="mx-auto w-full max-w-[310px]">
      <div className="rounded-[2rem] border-[7px] border-ink-900 bg-ink-900 p-1.5 shadow-lift">
        <div className="flex min-h-[390px] flex-col overflow-hidden rounded-[1.45rem] bg-[#f4efe8]">
          <div className="flex items-center gap-2 bg-brand-800 px-3 py-3 text-white">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15 text-[11px] font-bold">
              {initiales(boutique?.nom || "Boutique")}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-bold">{boutique?.nom || "Votre boutique"}</p>
              <p className="flex items-center gap-1 text-[9px] text-white/70">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                compte commercial
              </p>
            </div>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            <div className="ml-auto max-w-[92%] rounded-2xl rounded-tr-md bg-white px-3 py-2 text-[11.5px] leading-relaxed text-ink-800 shadow-xs">
              <p className="whitespace-pre-wrap break-words">{texte || "Votre message apparaîtra ici…"}</p>
              <p className="mt-1 text-right text-[9px] text-ink-400">
                {new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                <span className="ml-1 text-sky-500">✓✓</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 border-t border-ink-200/60 bg-white/60 px-3 py-2">
            <span className="flex-1 rounded-full bg-white px-3 py-1.5 text-[10px] text-ink-400">
              Écrire un message…
            </span>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-700 text-white">
              <PaperAirplaneIcon className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
      <p className="mt-2 text-center text-[10.5px] text-ink-400">
        Aperçu personnalisé · le vrai message reste modifiable dans WhatsApp
      </p>
    </div>
  );
}

function ModaleContacts({ onClose }) {
  const [contacts, setContacts] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState("tous");

  useEffect(() => {
    let annule = false;
    (async () => {
      try {
        const json = await appelApi("/diffusions/contacts?limite=2000");
        if (!annule) setContacts(json.contacts || []);
      } catch (e) {
        if (!annule) toast.error(e.message);
      } finally {
        if (!annule) setChargement(false);
      }
    })();
    return () => {
      annule = true;
    };
  }, []);

  const liste = useMemo(() => {
    const tous = contacts || [];
    const q = recherche.trim().toLocaleLowerCase("fr-FR");
    return tous.filter((contact) => {
      if (filtre === "valides" && !contact.valide) return false;
      if (filtre === "invalides" && contact.valide) return false;
      if (!q) return true;
      return [contact.client_nom, contact.telephone_original, contact.telephone_normalise, contact.reference]
        .filter(Boolean)
        .some((valeur) => String(valeur).toLocaleLowerCase("fr-FR").includes(q));
    });
  }, [contacts, filtre, recherche]);

  return createPortal(
    <div
      className="fixed inset-0 z-[95] flex items-end justify-center bg-ink-900/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl animate-pop-in flex-col overflow-hidden rounded-t-3xl border border-ink-200/80 bg-white shadow-lift sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink-100 p-5">
          <div className="flex items-start gap-3">
            <span className="lg-icon-chip h-10 w-10 bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
              <UserGroupIcon className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-extrabold text-ink-900">Contacts de la boutique</h2>
              <p className="mt-0.5 text-[12.5px] text-ink-500">
                Tous les clients ayant déjà laissé un numéro lors d'une commande en ligne.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-xl text-ink-400 transition hover:bg-ink-100 hover:text-ink-700"
            aria-label="Fermer"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 border-b border-ink-100 p-4">
          <div className="relative">
            <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              className="lg-input pl-9"
              placeholder="Rechercher un nom, un numéro ou une commande…"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              ["tous", "Tous"],
              ["valides", "Joignables"],
              ["invalides", "À corriger"],
            ].map(([valeur, label]) => (
              <button
                key={valeur}
                type="button"
                onClick={() => setFiltre(valeur)}
                className={`lg-badge ring-1 ring-inset transition ${
                  filtre === valeur
                    ? "bg-brand-600 text-white ring-brand-600"
                    : "bg-white text-ink-600 ring-ink-200 hover:bg-ink-50"
                }`}
              >
                {label}
              </button>
            ))}
            <span className="ml-auto text-[11px] font-semibold text-ink-400">
              {contacts ? `${liste.length} contact${liste.length > 1 ? "s" : ""}` : "Chargement…"}
            </span>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
          {chargement ? (
            <div className="space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="lg-skeleton h-14 rounded-xl" />
              ))}
            </div>
          ) : liste.length === 0 ? (
            <div className="grid place-items-center py-12 text-center">
              <UserGroupIcon className="h-9 w-9 text-ink-300" />
              <p className="mt-3 text-sm font-semibold text-ink-700">Aucun contact trouvé</p>
              <p className="mt-1 text-[12px] text-ink-400">Essayez une autre recherche.</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {liste.map((contact, index) => (
                <div
                  key={`${contact.telephone_normalise || contact.telephone_original}-${index}`}
                  className="flex items-center gap-3 rounded-xl border border-ink-100 bg-white px-3 py-2.5"
                >
                  <span
                    className={`grid h-9 w-9 flex-none place-items-center rounded-xl text-[11px] font-extrabold ${
                      contact.valide ? "bg-brand-50 text-brand-700" : "bg-red-50 text-red-600"
                    }`}
                  >
                    {initiales(contact.client_nom)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-bold text-ink-800">{contact.client_nom}</p>
                    <p className="truncate text-[11.5px] text-ink-500">
                      {contact.valide ? contact.telephone_affichage || afficherTelephone(contact.telephone_normalise) : contact.telephone_original}
                    </p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <p className="text-[11px] font-semibold text-ink-600">
                      {contact.commandes} commande{contact.commandes > 1 ? "s" : ""}
                    </p>
                    <p className="text-[10.5px] text-ink-400">{dateCourte(contact.derniere_commande)}</p>
                  </div>
                  <span
                    className={`lg-badge ring-1 ring-inset ${
                      contact.valide
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                        : "bg-red-50 text-red-700 ring-red-200"
                    }`}
                  >
                    {contact.valide ? "Joignable" : "À corriger"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

function ModaleCampagne({ campagne, setCampagne, onClose }) {
  const [actifId, setActifId] = useState(null);
  const [filtre, setFiltre] = useState("tous");
  const [correction, setCorrection] = useState("");
  const [enCours, setEnCours] = useState(false);

  const destinataires = campagne?.destinataires || [];
  const enAttente = useMemo(
    () => destinataires.filter((d) => d.statut === "A_ENVOYER" || d.statut === "OUVERT"),
    [destinataires]
  );
  const actif = useMemo(() => {
    return destinataires.find((d) => d.id === actifId) || enAttente[0] || null;
  }, [destinataires, actifId, enAttente]);

  useEffect(() => {
    setActifId((actuel) => actuel || enAttente[0]?.id || null);
  }, [campagne?.diffusion?.id, enAttente]);

  useEffect(() => {
    setCorrection(actif?.telephone_original || "");
  }, [actif?.id, actif?.telephone_original]);

  useEffect(() => {
    const precedent = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = precedent;
    };
  }, []);

  const compteurs = useMemo(() => {
    return {
      envoyes: destinataires.filter((d) => d.statut === "ENVOYE").length,
      ignores: destinataires.filter((d) => d.statut === "IGNORE").length,
      ouverts: destinataires.filter((d) => d.statut === "OUVERT").length,
      attente: destinataires.filter((d) => d.statut === "A_ENVOYER").length,
    };
  }, [destinataires]);

  const traites = compteurs.envoyes + compteurs.ignores;
  const progression = destinataires.length
    ? Math.round((traites / destinataires.length) * 100)
    : 0;

  const listeFiltree = useMemo(() => {
    return destinataires.filter((d) => {
      if (filtre === "attente") return d.statut === "A_ENVOYER" || d.statut === "OUVERT";
      if (filtre === "envoyes") return d.statut === "ENVOYE";
      if (filtre === "ignores") return d.statut === "IGNORE";
      return true;
    });
  }, [destinataires, filtre]);

  const prochain = (liste, idActuel) => {
    const index = liste.findIndex((d) => d.id === idActuel);
    const apres = liste
      .slice(index + 1)
      .find((d) => d.statut === "A_ENVOYER" || d.statut === "OUVERT");
    return (
      apres ||
      liste.find((d) => d.id !== idActuel && (d.statut === "A_ENVOYER" || d.statut === "OUVERT")) ||
      null
    );
  };

  const executer = async (destinataire, patch, succes = null) => {
    if (!destinataire || !campagne?.diffusion || enCours) return null;
    setEnCours(true);
    try {
      const json = await appelApi(
        `/diffusions/${campagne.diffusion.id}/destinataires/${destinataire.id}`,
        { method: "PATCH", body: JSON.stringify(patch) }
      );
      const listeApres = destinataires.map((d) =>
        d.id === destinataire.id ? { ...d, ...(json.destinataire || {}) } : d
      );
      setCampagne((precedent) => ({
        ...precedent,
        diffusion: json.diffusion || precedent.diffusion,
        destinataires: precedent.destinataires.map((d) =>
          d.id === destinataire.id ? { ...d, ...(json.destinataire || {}) } : d
        ),
      }));
      if (patch.statut === "ENVOYE" || patch.statut === "IGNORE") {
        const suivant = prochain(listeApres, destinataire.id);
        setActifId(suivant?.id || null);
      }
      if (succes) toast.success(succes);
      return json;
    } catch (e) {
      toast.error(e.message);
      return null;
    } finally {
      setEnCours(false);
    }
  };

  const corrigerNumero = async () => {
    if (!actif) return;
    const json = await executer(actif, { telephone: correction }, "Numéro mis à jour.");
    if (json?.destinataire?.telephone_normalise) setActifId(actif.id);
  };

  const copierMessage = async () => {
    if (!actif) return;
    try {
      await navigator.clipboard.writeText(texteActif);
      toast.success("Message copié.");
    } catch {
      toast.info(texteActif);
    }
  };

  if (!campagne) return null;

  const boutique = campagne.boutique || {};
  const diffusion = campagne.diffusion || {};
  const texteActif = actif
    ? personnaliserPour(
        {
          nom: actif.client_nom,
          reference: actif.commande_reference || "votre commande",
        },
        diffusion.message,
        boutique
      )
    : "";
  const lienWhatsApp = actif?.telephone_normalise
    ? `https://wa.me/${actif.telephone_normalise}?text=${encodeURIComponent(texteActif)}`
    : null;
  const lienSms = actif?.telephone_normalise
    ? `sms:${actif.telephone_normalise}?body=${encodeURIComponent(texteActif)}`
    : null;
  const statutCampagne = diffusion.statut || (enAttente.length ? "EN_COURS" : "TERMINEE");

  return createPortal(
    <div
      className="fixed inset-0 z-[95] flex items-end justify-center bg-ink-900/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[94vh] w-full max-w-6xl animate-pop-in flex-col overflow-hidden rounded-t-3xl border border-ink-200/80 bg-white shadow-lift sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="sticky top-0 z-10 flex flex-col gap-3 border-b border-ink-100 bg-white/95 p-5 backdrop-blur-xl sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className="lg-icon-chip h-11 w-11 bg-brand-gradient text-white shadow-glow">
              <MegaphoneIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-extrabold text-ink-900">{diffusion.titre || "Diffusion"}</h2>
                <BadgeCampagne statut={statutCampagne} />
              </div>
              <p className="mt-0.5 text-[12.5px] text-ink-500">
                {destinataires.length} contact{destinataires.length > 1 ? "s" : ""} · {compteurs.envoyes} envoyé
                {compteurs.envoyes > 1 ? "s" : ""} · {compteurs.ignores} ignoré
                {compteurs.ignores > 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 flex-none place-items-center rounded-xl text-ink-400 transition hover:bg-ink-100 hover:text-ink-700"
            aria-label="Fermer la diffusion"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </header>

        <div className="border-b border-ink-100 px-5 py-3">
          <div className="flex items-center justify-between gap-3 text-[11px] font-semibold text-ink-500">
            <span>Progression</span>
            <span className="tabular">{progression}%</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink-100">
            <div
              className="h-full rounded-full bg-brand-gradient transition-all duration-500"
              style={{ width: `${progression}%` }}
            />
          </div>
        </div>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_370px]">
          <div className="min-h-0 overflow-y-auto p-5">
            {actif ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <span className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-brand-50 text-sm font-extrabold text-brand-700 ring-1 ring-inset ring-brand-100">
                    {initiales(actif.client_nom)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-extrabold text-ink-900">{actif.client_nom}</h3>
                      <BadgeDestinataire statut={actif.statut} />
                    </div>
                    <p className="mt-0.5 text-[13px] font-semibold text-ink-600">
                      {actif.telephone_normalise
                        ? afficherTelephone(actif.telephone_normalise)
                        : actif.telephone_original}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-ink-400">
                      {actif.commandes} commande{actif.commandes > 1 ? "s" : ""}
                      {actif.commande_reference ? ` · ${actif.commande_reference}` : ""} · dernière le{" "}
                      {dateCourte(actif.derniere_commande)}
                    </p>
                  </div>
                </div>

                {actif.telephone_normalise ? (
                  <>
                    <div className="rounded-2xl border border-ink-100 bg-ink-50/60 p-4">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold tracking-wide text-ink-500 uppercase">
                          Message personnalisé
                        </p>
                        <button
                          type="button"
                          onClick={copierMessage}
                          className="lg-btn-ghost lg-btn-sm"
                        >
                          <ClipboardDocumentIcon className="h-4 w-4" />
                          Copier
                        </button>
                      </div>
                      <div className="max-h-56 overflow-y-auto rounded-xl bg-white p-3 text-[12.5px] leading-relaxed whitespace-pre-wrap text-ink-800 shadow-xs">
                        {texteActif}
                      </div>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-2">
                      <a
                        href={lienWhatsApp}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => executer(actif, { statut: "OUVERT" })}
                        className="lg-btn-primary"
                      >
                        <ChatBubbleLeftRightIcon className="h-[18px] w-[18px]" />
                        Ouvrir WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => executer(actif, { statut: "ENVOYE" }, "Envoi enregistré.")}
                        disabled={enCours}
                        className="lg-btn-accent"
                      >
                        <CheckCircleIcon className="h-[18px] w-[18px]" />
                        Marquer comme envoyé
                      </button>
                      <a href={lienSms} className="lg-btn-neutral">
                        <DevicePhoneMobileIcon className="h-[18px] w-[18px]" />
                        Envoyer par SMS
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          executer(actif, { statut: "IGNORE", motif: "NON_WHATSAPP" }, "Numéro marqué non WhatsApp.")
                        }
                        disabled={enCours}
                        className="lg-btn-danger"
                      >
                        <XMarkIcon className="h-[18px] w-[18px]" />
                        Pas sur WhatsApp
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-ink-100 pt-3">
                      <button
                        type="button"
                        onClick={() =>
                          executer(actif, { statut: "IGNORE", motif: "IGNORE_MANUEL" }, "Contact ignoré.")
                        }
                        disabled={enCours}
                        className="lg-btn-ghost lg-btn-sm"
                      >
                        Passer ce contact
                      </button>
                      <span className="text-[11px] text-ink-400">
                        Si WhatsApp affiche « numéro invalide », utilisez « Pas sur WhatsApp » : la diffusion
                        continue avec les autres.
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/70 p-4">
                      <ExclamationTriangleIcon className="mt-0.5 h-5 w-5 flex-none text-red-600" />
                      <div>
                        <p className="text-[13px] font-bold text-red-800">Ce numéro est à corriger</p>
                        <p className="mt-0.5 text-[12px] leading-snug text-red-700">
                          {actif.motif || "Format non reconnu"}. Il est ignoré automatiquement : les autres contacts
                          restent joignables.
                        </p>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-ink-200 p-4">
                      <label className="lg-label">Numéro saisi dans la commande</label>
                      <p className="mb-3 rounded-xl bg-ink-50 px-3 py-2 font-mono text-[12.5px] text-ink-700">
                        {actif.telephone_original || "—"}
                      </p>
                      <label className="lg-label" htmlFor="correction-tel">
                        Corriger le numéro
                      </label>
                      <div className="lg-input-bouton">
                        <input
                          id="correction-tel"
                          value={correction}
                          onChange={(e) => setCorrection(e.target.value)}
                          className="lg-input"
                          placeholder="Ex. +229 01 97 00 00 00"
                          inputMode="tel"
                        />
                        <button
                          type="button"
                          onClick={corrigerNumero}
                          disabled={enCours || !correction.trim()}
                          className="lg-btn-primary"
                        >
                          Corriger
                        </button>
                      </div>
                      <p className="mt-2 text-[11px] leading-snug text-ink-400">
                        Le numéro sera normalisé (ancien format 8 chiffres accepté) puis ajouté à la file d'envoi.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid place-items-center py-10 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-3xl bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-100">
                  <CheckCircleIcon className="h-8 w-8" />
                </span>
                <h3 className="mt-4 font-display text-lg font-extrabold text-ink-900">
                  {enAttente.length ? "Choisissez un contact" : "Tous les contacts joignables sont traités"}
                </h3>
                <p className="mt-1 max-w-md text-[12.5px] leading-relaxed text-ink-500">
                  {enAttente.length
                    ? "Sélectionnez une personne dans la liste de droite pour ouvrir son WhatsApp."
                    : "Vous pouvez corriger les numéros invalides depuis la liste, ou fermer cette fenêtre. La diffusion reste disponible dans l'historique."}
                </p>
                <button type="button" onClick={onClose} className="lg-btn-neutral mt-4">
                  Fermer
                </button>
              </div>
            )}
          </div>

          <aside className="flex min-h-0 flex-col border-t border-ink-100 bg-ink-50/35 lg:border-t-0 lg:border-l">
            <div className="border-b border-ink-100 p-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  ["tous", `Tous (${destinataires.length})`],
                  ["attente", `À contacter (${compteurs.attente + compteurs.ouverts})`],
                  ["envoyes", `Envoyés (${compteurs.envoyes})`],
                  ["ignores", `Ignorés (${compteurs.ignores})`],
                ].map(([valeur, label]) => (
                  <button
                    key={valeur}
                    type="button"
                    onClick={() => setFiltre(valeur)}
                    className={`lg-badge ring-1 ring-inset transition ${
                      filtre === valeur
                        ? "bg-brand-600 text-white ring-brand-600"
                        : "bg-white text-ink-600 ring-ink-200 hover:bg-white"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-2">
              {listeFiltree.length === 0 ? (
                <p className="px-3 py-8 text-center text-[12px] text-ink-400">Aucun contact dans ce filtre.</p>
              ) : (
                <div className="space-y-1">
                  {listeFiltree.map((destinataire) => (
                    <button
                      key={destinataire.id}
                      type="button"
                      onClick={() => setActifId(destinataire.id)}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition ${
                        actif?.id === destinataire.id
                          ? "bg-white shadow-xs ring-1 ring-brand-200"
                          : "hover:bg-white/80"
                      }`}
                    >
                      <span
                        className={`grid h-8 w-8 flex-none place-items-center rounded-lg text-[10px] font-extrabold ${
                          destinataire.telephone_normalise
                            ? "bg-brand-50 text-brand-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {initiales(destinataire.client_nom)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12px] font-bold text-ink-800">
                          {destinataire.client_nom}
                        </span>
                        <span className="block truncate text-[10.5px] text-ink-400">
                          {destinataire.telephone_normalise
                            ? afficherTelephone(destinataire.telephone_normalise)
                            : destinataire.telephone_original || "Numéro manquant"}
                        </span>
                      </span>
                      <span className={`h-2 w-2 flex-none rounded-full ${STATUTS_DESTINATAIRE[destinataire.statut]?.point || "bg-ink-300"}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function Diffusions() {
  const [apercu, setApercu] = useState(null);
  const [historique, setHistorique] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreurChargement, setErreurChargement] = useState("");
  const [modeleActif, setModeleActif] = useState(MODELES_DIFFUSION[0]);
  const [titre, setTitre] = useState(MODELES_DIFFUSION[0].titre);
  const [message, setMessage] = useState(MODELES_DIFFUSION[0].message);
  const [correctionAuto, setCorrectionAuto] = useState(true);
  const [caret, setCaret] = useState(MODELES_DIFFUSION[0].message.length);
  const [envoi, setEnvoi] = useState(false);
  const [campagne, setCampagne] = useState(null);
  const [modaleContacts, setModaleContacts] = useState(false);
  const zoneTexte = useRef(null);

  const chargerApercu = useCallback(async () => {
    try {
      const json = await appelApi("/diffusions/apercu");
      setApercu(json);
      setErreurChargement("");
    } catch (e) {
      setErreurChargement(e.message);
    } finally {
      setChargement(false);
    }
  }, []);

  const chargerHistorique = useCallback(async () => {
    try {
      const json = await appelApi("/diffusions?limite=20");
      setHistorique(json.diffusions || []);
    } catch {
      /* silencieux : le composeur reste utilisable */
    }
  }, []);

  const rafraichir = useCallback(async () => {
    await Promise.all([chargerApercu(), chargerHistorique()]);
  }, [chargerApercu, chargerHistorique]);

  useEffect(() => {
    rafraichir();
  }, [rafraichir]);

  const boutique = apercu?.boutique || {};
  const resume = apercu?.resume || { commandes: 0, contacts: 0, joignables: 0, invalides: 0 };
  const suggestions = useMemo(() => suggestionsMot(message, caret), [message, caret]);

  const texteApercu = useMemo(
    () =>
      personnaliserPour(
        { nom: "Awa", reference: "CMD-2026-0042" },
        message,
        boutique
      ),
    [message, boutique]
  );

  const choisirModele = (modele) => {
    setModeleActif(modele);
    setTitre(modele.titre);
    setMessage(modele.message);
    setCaret(modele.message.length);
    requestAnimationFrame(() => {
      zoneTexte.current?.focus();
      zoneTexte.current?.setSelectionRange(modele.message.length, modele.message.length);
    });
  };

  const mettreAJourCaret = (element) => {
    setCaret(element?.selectionStart ?? message.length);
  };

  const insererVariable = (variable) => {
    const position = zoneTexte.current?.selectionStart ?? message.length;
    const fin = zoneTexte.current?.selectionEnd ?? position;
    const nouveau = `${message.slice(0, position)}${variable.cle}${message.slice(fin)}`;
    setMessage(nouveau);
    const nouvellePosition = position + variable.cle.length;
    setCaret(nouvellePosition);
    requestAnimationFrame(() => {
      zoneTexte.current?.focus();
      zoneTexte.current?.setSelectionRange(nouvellePosition, nouvellePosition);
    });
  };

  const appliquerSuggestion = (suggestion) => {
    const avant = message.slice(0, suggestion.debut);
    const apres = message.slice(suggestion.fin);
    const suffixe = suggestion.valeur.endsWith(" ") ? "" : " ";
    const nouveau = `${avant}${suggestion.valeur}${suffixe}${apres}`;
    setMessage(nouveau);
    const position = avant.length + suggestion.valeur.length + suffixe.length;
    setCaret(position);
    requestAnimationFrame(() => {
      zoneTexte.current?.focus();
      zoneTexte.current?.setSelectionRange(position, position);
    });
  };

  const gererTouche = (e) => {
    if (!correctionAuto) return;
    if (e.key !== " " && e.key !== "Enter") return;
    const element = e.currentTarget;
    if (element.selectionStart !== element.selectionEnd) return;
    const position = element.selectionStart;
    const avant = message.slice(0, position);
    const match = avant.match(/[\wÀ-ÿ'’-]+$/);
    if (!match) return;
    const correction = correctionAutomatique(match[0]);
    if (!correction) return;
    e.preventDefault();
    const debut = position - match[0].length;
    const separateur = e.key === "Enter" ? "\n" : " ";
    const nouveau = `${message.slice(0, debut)}${correction}${separateur}${message.slice(position)}`;
    setMessage(nouveau);
    const nouvellePosition = debut + correction.length + separateur.length;
    setCaret(nouvellePosition);
    requestAnimationFrame(() => {
      element.setSelectionRange(nouvellePosition, nouvellePosition);
    });
  };

  const corriger = () => {
    const corrige = corrigerTexte(message);
    if (corrige === message) {
      toast.info("Aucune correction nécessaire.");
      return;
    }
    setMessage(corrige);
    setCaret(corrige.length);
    toast.success("Texte corrigé.");
    requestAnimationFrame(() => {
      zoneTexte.current?.focus();
      zoneTexte.current?.setSelectionRange(corrige.length, corrige.length);
    });
  };

  const lancerDiffusion = async () => {
    if (!message.trim()) {
      toast.error("Écrivez d'abord un message.");
      return;
    }
    if (resume.contacts === 0) {
      toast.error("Aucun client avec un numéro de commande pour le moment.");
      return;
    }

    const confirmation = await Swal.fire({
      title: resume.joignables > 0 ? "Lancer la diffusion ?" : "Aucun numéro joignable",
      html:
        resume.joignables > 0
          ? `<div style="text-align:left;line-height:1.6">
              <p><b>${resume.joignables}</b> numéro${resume.joignables > 1 ? "s" : ""} joignable${resume.joignables > 1 ? "s" : ""} recevront un lien WhatsApp prérempli.</p>
              <p style="margin-top:8px;color:#6b7280">Les ${resume.invalides} numéro${resume.invalides > 1 ? "s" : ""} invalide${resume.invalides > 1 ? "s" : ""} seront ignorés automatiquement.</p>
              <p style="margin-top:8px;color:#6b7280">Sans API WhatsApp, vous ouvrirez chaque chat puis confirmerez l'envoi. Aucun contact ne bloque les suivants.</p>
            </div>`
          : `<div style="text-align:left;line-height:1.6">
              <p>Tous les numéros enregistrés sont à corriger.</p>
              <p style="margin-top:8px;color:#6b7280">La diffusion sera quand même créée : vous pourrez corriger les numéros un par un sans perdre la campagne.</p>
            </div>`,
      icon: resume.joignables > 0 ? "question" : "warning",
      showCancelButton: true,
      confirmButtonText: resume.joignables > 0 ? "Préparer la diffusion" : "Créer malgré tout",
      cancelButtonText: "Annuler",
      confirmButtonColor: "#0f766e",
    });
    if (!confirmation.isConfirmed) return;

    setEnvoi(true);
    try {
      const json = await appelApi("/diffusions", {
        method: "POST",
        body: JSON.stringify({
          titre: titre.trim() || "Diffusion WhatsApp",
          message,
          modele: modeleActif.id,
        }),
      });
      setCampagne(json);
      toast.success("Diffusion prête. Ouvrez les chats un par un.");
      rafraichir();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setEnvoi(false);
    }
  };

  const ouvrirCampagne = async (id) => {
    try {
      const json = await appelApi(`/diffusions/${id}`);
      setCampagne(json);
    } catch (e) {
      toast.error(e.message);
    }
  };

  const supprimerDiffusion = async (diffusion) => {
    const confirmation = await Swal.fire({
      title: "Supprimer cette diffusion ?",
      text: "Le journal des destinataires sera supprimé. Cette action est définitive.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Supprimer",
      cancelButtonText: "Annuler",
      confirmButtonColor: "#dc2626",
    });
    if (!confirmation.isConfirmed) return;
    try {
      await appelApi(`/diffusions/${diffusion.id}`, { method: "DELETE" });
      toast.success("Diffusion supprimée.");
      rafraichir();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div className="mt-6 mb-10 animate-fade-in space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-semibold text-brand-600">Boutique en ligne</p>
          <h1 className="lg-page-title">Diffusions</h1>
          <p className="lg-page-sub">
            Touchez vos clients qui ont déjà commandé, avec un message préparé et personnalisé.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={rafraichir} className="lg-btn-neutral">
            <ArrowPathIcon className="h-[18px] w-[18px]" />
            Actualiser
          </button>
          <button
            type="button"
            onClick={lancerDiffusion}
            disabled={envoi || !message.trim()}
            className="lg-btn-primary"
          >
            <PaperAirplaneIcon className="h-[18px] w-[18px]" />
            {envoi ? "Préparation…" : "Lancer la diffusion"}
          </button>
        </div>
      </header>

      {erreurChargement ? (
        <div className="lg-card flex flex-col items-start gap-3 border-red-200 bg-red-50/40 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <ExclamationTriangleIcon className="mt-0.5 h-5 w-5 flex-none text-red-600" />
            <div>
              <p className="text-sm font-bold text-red-800">Impossible de charger l'audience</p>
              <p className="mt-0.5 text-[12.5px] text-red-700">{erreurChargement}</p>
            </div>
          </div>
          <button type="button" onClick={rafraichir} className="lg-btn-neutral">
            Réessayer
          </button>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Contacts uniques",
            valeur: resume.contacts,
            detail: `${resume.commandes} commande${resume.commandes > 1 ? "s" : ""} en ligne`,
            Icone: UserGroupIcon,
            ton: "bg-brand-50 text-brand-600 ring-brand-100",
          },
          {
            label: "Numéros joignables",
            valeur: resume.joignables,
            detail: "Prêts pour WhatsApp",
            Icone: CheckCircleIcon,
            ton: "bg-emerald-50 text-emerald-600 ring-emerald-100",
          },
          {
            label: "À corriger",
            valeur: resume.invalides,
            detail: "Ignorés sans bloquer",
            Icone: ExclamationTriangleIcon,
            ton: "bg-amber-50 text-amber-600 ring-amber-100",
          },
          {
            label: "Dernière diffusion",
            valeur: historique[0] ? dateCourte(historique[0].created_at) : "—",
            detail: historique[0]?.titre || "Aucune campagne",
            Icone: MegaphoneIcon,
            ton: "bg-violet-50 text-violet-600 ring-violet-100",
          },
        ].map(({ label, valeur, detail, Icone, ton }) => (
          <div key={label} className="lg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold tracking-wide text-ink-500 uppercase">{label}</p>
                <p className="mt-1.5 font-display text-2xl leading-none font-extrabold text-ink-900 tabular">
                  {chargement ? "…" : valeur}
                </p>
                <p className="mt-1.5 truncate text-[11.5px] text-ink-400">{detail}</p>
              </div>
              <span className={`lg-icon-chip h-9 w-9 ring-1 ring-inset ${ton}`}>
                <Icone className="h-[18px] w-[18px]" />
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
        <InformationCircleIcon className="mt-0.5 h-5 w-5 flex-none text-amber-600" />
        <div>
          <p className="text-[13px] font-bold text-amber-900">Envoi guidé, sans API WhatsApp</p>
          <p className="mt-0.5 text-[12.5px] leading-relaxed text-amber-800/90">
            WhatsApp n'autorise pas l'envoi automatique depuis un site web. Pour chaque client, cliquez sur
            « Ouvrir WhatsApp » : le message est déjà rempli. Marquez l'envoi puis passez au suivant. Un numéro
            invalide ou absent de WhatsApp est ignoré sans interrompre la diffusion.
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="lg-card overflow-hidden">
          <div className="flex items-start justify-between gap-3 border-b border-ink-100 px-5 py-4">
            <div className="flex items-start gap-3">
              <span className="lg-icon-chip h-10 w-10 bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
                <PencilSquareIcon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-extrabold text-ink-900">Composer la diffusion</h2>
                <p className="mt-0.5 text-[12.5px] leading-snug text-ink-500">
                  Choisissez un modèle, ajustez le texte, puis lancez l'envoi guidé.
                </p>
              </div>
            </div>
            <span className="lg-badge-neutral hidden sm:inline-flex">Étape 1</span>
          </div>

          <div className="p-5">
            <p className="lg-label">Modèles de message</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {MODELES_DIFFUSION.map((modele) => (
                <CarteModele
                  key={modele.id}
                  modele={modele}
                  actif={modeleActif.id === modele.id}
                  onChoisir={choisirModele}
                />
              ))}
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
              <div className="min-w-0 space-y-3">
                <div>
                  <label className="lg-label" htmlFor="titre-diffusion">
                    Titre interne
                  </label>
                  <input
                    id="titre-diffusion"
                    value={titre}
                    onChange={(e) => setTitre(e.target.value)}
                    className="lg-input"
                    placeholder="Ex. Nouveauté de la semaine"
                    maxLength={191}
                  />
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="lg-label mb-0" htmlFor="message-diffusion">
                      Message WhatsApp
                    </label>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCorrectionAuto((valeur) => !valeur)}
                        className={`lg-badge ring-1 ring-inset transition ${
                          correctionAuto
                            ? "bg-brand-50 text-brand-700 ring-brand-200"
                            : "bg-white text-ink-500 ring-ink-200"
                        }`}
                        aria-pressed={correctionAuto}
                      >
                        <SparklesIcon className="h-3.5 w-3.5" />
                        Correction auto {correctionAuto ? "on" : "off"}
                      </button>
                      <button type="button" onClick={corriger} className="lg-btn-neutral lg-btn-sm">
                        <PencilSquareIcon className="h-4 w-4" />
                        Corriger
                      </button>
                    </div>
                  </div>
                  <textarea
                    id="message-diffusion"
                    ref={zoneTexte}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      mettreAJourCaret(e.target);
                    }}
                    onSelect={(e) => mettreAJourCaret(e.target)}
                    onClick={(e) => mettreAJourCaret(e.target)}
                    onKeyDown={gererTouche}
                    onKeyUp={(e) => mettreAJourCaret(e.target)}
                    lang="fr"
                    spellCheck
                    className="mt-2 min-h-[230px] w-full resize-y rounded-2xl border border-ink-200 bg-white px-4 py-3 text-[13px] leading-relaxed text-ink-800 shadow-xs outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-500/[0.12]"
                    placeholder="Écrivez votre message…"
                  />
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-400">
                    <span>
                      {message.length} caractère{message.length > 1 ? "s" : ""} · variables remplacées pour chaque
                      client
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheckIcon className="h-3.5 w-3.5" />
                      Correction locale, sans API
                    </span>
                  </div>
                </div>

                <div>
                  <p className="lg-label mb-1.5">Insérer une variable</p>
                  <div className="flex flex-wrap gap-1.5">
                    {VARIABLES_DIFFUSION.map((variable) => (
                      <button
                        key={variable.cle}
                        type="button"
                        onClick={() => insererVariable(variable)}
                        title={variable.label}
                        className="lg-badge bg-white text-ink-600 ring-1 ring-inset ring-ink-200 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                      >
                        <LinkIcon className="h-3 w-3" />
                        {variable.cle}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-brand-100 bg-brand-50/45 p-3">
                  <div className="flex items-center gap-2">
                    <SparklesIcon className="h-4 w-4 text-brand-600" />
                    <p className="text-[11.5px] font-bold text-brand-800">Suggestions intelligentes</p>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {suggestions.length ? (
                      suggestions.map((suggestion, index) => (
                        <button
                          key={`${suggestion.type}-${suggestion.valeur}-${index}`}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => appliquerSuggestion(suggestion)}
                          className={`rounded-lg px-2 py-1 text-[11.5px] font-semibold ring-1 ring-inset transition ${
                            suggestion.type === "correction" || suggestion.type === "proximite"
                              ? "bg-amber-50 text-amber-800 ring-amber-200 hover:bg-amber-100"
                              : "bg-white text-ink-600 ring-ink-200 hover:bg-brand-50 hover:text-brand-700"
                          }`}
                          title={suggestion.label}
                        >
                          {suggestion.label}
                        </button>
                      ))
                    ) : (
                      <p className="text-[11.5px] text-ink-400">
                        Tapez un mot pour voir des suggestions, ou cliquez dans le texte pour continuer une phrase.
                      </p>
                    )}
                  </div>
                </div>

                {message.length > 1500 && (
                  <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-[11.5px] leading-snug text-amber-800 ring-1 ring-inset ring-amber-200">
                    <ExclamationTriangleIcon className="mt-0.5 h-4 w-4 flex-none" />
                    Un message long peut être tronqué par WhatsApp. Pour un lien fiable, gardez idéalement moins
                    de 1 500 caractères.
                  </p>
                )}
              </div>

              <div className="lg:sticky lg:top-24 lg:self-start">
                <ApercuChat texte={texteApercu} boutique={boutique} />
              </div>
            </div>
          </div>
        </section>

        <aside className="space-y-5">
          <section className="lg-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="lg-icon-chip h-10 w-10 bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
                  <UserGroupIcon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-base font-extrabold text-ink-900">Audience</h2>
                  <p className="mt-0.5 text-[12px] text-ink-500">Clients des commandes en ligne</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModaleContacts(true)}
                className="lg-btn-ghost lg-btn-sm"
              >
                Voir
                <ChevronRightIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-ink-50 p-3">
                <p className="text-[10.5px] font-bold tracking-wide text-ink-500 uppercase">Joignables</p>
                <p className="mt-1 font-display text-xl font-extrabold text-emerald-700 tabular">
                  {resume.joignables}
                </p>
              </div>
              <div className="rounded-xl bg-ink-50 p-3">
                <p className="text-[10.5px] font-bold tracking-wide text-ink-500 uppercase">À corriger</p>
                <p className="mt-1 font-display text-xl font-extrabold text-amber-700 tabular">
                  {resume.invalides}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-1.5">
              {(apercu?.contacts || []).slice(0, 5).map((contact, index) => (
                <div
                  key={`${contact.telephone_normalise || contact.telephone_original}-${index}`}
                  className="flex items-center gap-2.5 rounded-xl px-1 py-1.5"
                >
                  <span
                    className={`grid h-8 w-8 flex-none place-items-center rounded-lg text-[10px] font-extrabold ${
                      contact.valide ? "bg-brand-50 text-brand-700" : "bg-red-50 text-red-600"
                    }`}
                  >
                    {initiales(contact.client_nom)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-semibold text-ink-800">{contact.client_nom}</p>
                    <p className="truncate text-[10.5px] text-ink-400">
                      {contact.valide
                        ? contact.telephone_affichage || afficherTelephone(contact.telephone_normalise)
                        : contact.telephone_original}
                    </p>
                  </div>
                  <span
                    className={`h-2 w-2 flex-none rounded-full ${
                      contact.valide ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                </div>
              ))}
              {!chargement && !(apercu?.contacts || []).length && (
                <p className="rounded-xl bg-ink-50 px-3 py-4 text-center text-[11.5px] text-ink-400">
                  Aucun contact pour le moment. Les numéros laissés lors d'une commande en ligne apparaîtront ici.
                </p>
              )}
            </div>

            {resume.invalides > 0 && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                <ExclamationTriangleIcon className="mt-0.5 h-4 w-4 flex-none text-amber-600" />
                <p className="text-[11px] leading-snug text-amber-800">
                  {resume.invalides} numéro{resume.invalides > 1 ? "s" : ""} invalide
                  {resume.invalides > 1 ? "s" : ""} : ils sont ignorés automatiquement, sans bloquer les autres.
                  Vous pourrez les corriger dans la diffusion.
                </p>
              </div>
            )}
          </section>

          <section className="lg-card p-5">
            <div className="flex items-start gap-3">
              <span className="lg-icon-chip h-10 w-10 bg-accent-50 text-accent-600 ring-1 ring-inset ring-accent-100">
                <ChatBubbleLeftRightIcon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-extrabold text-ink-900">Comment ça marche</h2>
                <p className="mt-0.5 text-[12px] text-ink-500">Trois étapes, sans API.</p>
              </div>
            </div>
            <ol className="mt-4 space-y-3">
              {[
                ["1", "Choisissez un modèle", "Le texte est personnalisé avec le nom, la commande et le lien de la boutique."],
                ["2", "Lancez la diffusion", "Chaque numéro joignable reçoit un lien wa.me prérempli. Les autres sont ignorés."],
                ["3", "Confirmez dans WhatsApp", "Ouvrez le chat, envoyez, puis marquez le contact comme envoyé dans l'application."],
              ].map(([numero, titreEtape, texte]) => (
                <li key={numero} className="flex items-start gap-2.5">
                  <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-ink-900 text-[10px] font-bold text-white">
                    {numero}
                  </span>
                  <div>
                    <p className="text-[12px] font-bold text-ink-800">{titreEtape}</p>
                    <p className="mt-0.5 text-[11.5px] leading-snug text-ink-500">{texte}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>

      <section className="lg-card overflow-hidden">
        <div className="flex items-start justify-between gap-3 border-b border-ink-100 px-5 py-4">
          <div className="flex items-start gap-3">
            <span className="lg-icon-chip h-10 w-10 bg-violet-50 text-violet-600 ring-1 ring-inset ring-violet-100">
              <MegaphoneIcon className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-extrabold text-ink-900">Historique des diffusions</h2>
              <p className="mt-0.5 text-[12.5px] text-ink-500">
                Reprenez une campagne ou consultez les contacts déjà traités.
              </p>
            </div>
          </div>
          <span className="lg-badge-neutral">{historique.length}</span>
        </div>

        {historique.length === 0 ? (
          <div className="grid place-items-center px-5 py-12 text-center">
            <MegaphoneIcon className="h-10 w-10 text-ink-300" />
            <p className="mt-3 text-sm font-semibold text-ink-700">Aucune diffusion pour le moment</p>
            <p className="mt-1 max-w-md text-[12px] text-ink-400">
              Composez votre premier message ci-dessus. Les campagnes lancées apparaîtront ici avec leur progression.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-ink-100">
            {historique.map((diffusion) => {
              const statut = STATUTS_CAMPAGNE[diffusion.statut] || STATUTS_CAMPAGNE.EN_COURS;
              return (
                <div key={diffusion.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-[13px] font-bold text-ink-900">{diffusion.titre || "Diffusion"}</p>
                      <span className={`lg-badge ring-1 ring-inset ${statut.classe}`}>{statut.label}</span>
                    </div>
                    <p className="mt-1 text-[12px] text-ink-500">{extrait(diffusion.message)}</p>
                    <p className="mt-1 text-[10.5px] text-ink-400">
                      {dateHeure(diffusion.created_at)} · {diffusion.nb_destinataires} contact
                      {Number(diffusion.nb_destinataires) > 1 ? "s" : ""} · {diffusion.nb_envoyes} envoyé
                      {Number(diffusion.nb_envoyes) > 1 ? "s" : ""} · {diffusion.nb_ignores} ignoré
                      {Number(diffusion.nb_ignores) > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex flex-none items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => ouvrirCampagne(diffusion.id)}
                      className="lg-btn-neutral lg-btn-sm"
                    >
                      Ouvrir
                      <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => supprimerDiffusion(diffusion)}
                      className="grid h-8 w-8 place-items-center rounded-lg text-ink-400 transition hover:bg-red-50 hover:text-red-600"
                      aria-label="Supprimer la diffusion"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {modaleContacts && <ModaleContacts onClose={() => setModaleContacts(false)} />}
      {campagne && (
        <ModaleCampagne
          campagne={campagne}
          setCampagne={setCampagne}
          onClose={() => {
            setCampagne(null);
            rafraichir();
          }}
        />
      )}
    </div>
  );
}
