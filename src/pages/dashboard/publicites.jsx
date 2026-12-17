import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import {
  ArrowPathIcon,
  ArrowTopRightOnSquareIcon,
  BuildingStorefrontIcon,
  CheckCircleIcon,
  ClockIcon,
  CloudArrowUpIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  GlobeAltIcon,
  LinkIcon,
  MegaphoneIcon,
  PencilSquareIcon,
  PhotoIcon,
  PlusIcon,
  SparklesIcon,
  TrashIcon,
  UsersIcon,
  VideoCameraIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { ApercuPublicite } from "@/components/publicite/PubliciteSlot";
import { estSuperAdmin } from "@/utils/auth";
import {
  POSITIONS,
  STYLES,
  TYPES_MEDIA,
  PORTEES,
  analyserVideo,
  appelAdminPublicite,
  formaterDateFr,
  formaterTaille,
  libellePosition,
  libelleStyle,
  resoudreUrlMedia,
  versDatetimeLocal,
} from "@/utils/publicite";

const TAILLE_MAX_MEDIA = 30 * 1024 * 1024;
const EXT_IMAGE = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
const EXT_VIDEO = [".mp4", ".webm"];

const FORMULAIRE_VIDE = {
  titre: "",
  message: "",
  position: "HAUT",
  style: "BANDEAU",
  media_type: "AUCUN",
  media_url: "",
  cta_label: "",
  cta_url: "",
  date_debut: "",
  date_fin: "",
  actif: true,
  portee: "GLOBALE",
  cibles: [],
};

const TONS_STAT = {
  brand: "bg-brand-50 text-brand-600 ring-brand-100",
  emerald: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  sky: "bg-sky-50 text-sky-600 ring-sky-100",
  violet: "bg-violet-50 text-violet-600 ring-violet-100",
  amber: "bg-amber-50 text-amber-600 ring-amber-100",
};

function formulaireDepuis(publicite, superAdmin) {
  if (!publicite) {
    return {
      ...FORMULAIRE_VIDE,
      portee: superAdmin ? "GLOBALE" : "ENTREPRISE",
      cibles: [],
    };
  }
  const mediaEstTeleverse =
    typeof publicite.media_url === "string" && publicite.media_url.startsWith("/uploads/publicites/");
  return {
    titre: publicite.titre || "",
    message: publicite.message || "",
    position: POSITIONS.some((p) => p.valeur === publicite.position) ? publicite.position : "HAUT",
    style: STYLES.some((s) => s.valeur === publicite.style) ? publicite.style : "BANDEAU",
    media_type: TYPES_MEDIA.some((t) => t.valeur === publicite.media_type) ? publicite.media_type : "AUCUN",
    media_url: publicite.media_url && !mediaEstTeleverse ? publicite.media_url : "",
    cta_label: publicite.cta_label || "",
    cta_url: publicite.cta_url || "",
    date_debut: versDatetimeLocal(publicite.date_debut),
    date_fin: versDatetimeLocal(publicite.date_fin),
    actif: publicite.actif !== false,
    portee: publicite.portee === "CIBLEE" ? "CIBLEE" : "GLOBALE",
    cibles: (publicite.cibles || [])
      .map((c) => Number(c.id))
      .filter((n) => Number.isInteger(n) && n > 0),
  };
}

const ETATS = {
  EN_DIFFUSION: {
    code: "EN_DIFFUSION",
    label: "En diffusion",
    classe: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    point: "bg-emerald-500",
  },
  PROGRAMMEE: {
    code: "PROGRAMMEE",
    label: "Programmée",
    classe: "bg-sky-50 text-sky-700 ring-sky-200",
    point: "bg-sky-500",
  },
  TERMINEE: {
    code: "TERMINEE",
    label: "Terminée",
    classe: "bg-amber-50 text-amber-700 ring-amber-200",
    point: "bg-amber-500",
  },
  DESACTIVEE: {
    code: "DESACTIVEE",
    label: "Désactivée",
    classe: "bg-ink-100 text-ink-600 ring-ink-200",
    point: "bg-ink-400",
  },
};

function etatPlanning(pub) {
  if (!pub.actif) return ETATS.DESACTIVEE;
  const maintenant = Date.now();
  const debut = pub.date_debut ? new Date(pub.date_debut).getTime() : NaN;
  const fin = pub.date_fin ? new Date(pub.date_fin).getTime() : NaN;
  if (Number.isFinite(debut) && maintenant < debut) return ETATS.PROGRAMMEE;
  if (Number.isFinite(fin) && maintenant > fin) return ETATS.TERMINEE;
  return ETATS.EN_DIFFUSION;
}

function textePeriode(pub) {
  if (!pub.date_debut && !pub.date_fin) return "Toujours visible";
  if (pub.date_debut && pub.date_fin) {
    return `Du ${formaterDateFr(pub.date_debut)} au ${formaterDateFr(pub.date_fin)}`;
  }
  if (pub.date_debut) return `À partir du ${formaterDateFr(pub.date_debut)}`;
  return `Jusqu'au ${formaterDateFr(pub.date_fin)}`;
}

function CarteStat({ icone: Icone, libelle, valeur, ton = "brand" }) {
  return (
    <div className="lg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11.5px] font-semibold tracking-wide text-ink-400 uppercase">{libelle}</p>
          <p className="mt-1.5 font-display text-2xl leading-none font-extrabold tracking-tight text-ink-900 tabular">
            {valeur}
          </p>
        </div>
        <span className={`lg-icon-chip h-10 w-10 shrink-0 ring-1 ring-inset ${TONS_STAT[ton] || TONS_STAT.brand}`}>
          <Icone className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}

function SectionFormulaire({ titre, sousTitre, children }) {
  return (
    <section className="rounded-2xl border border-ink-200/80 bg-white p-4 shadow-xs sm:p-5">
      <div className="mb-4">
        <h3 className="font-display text-[15px] font-extrabold tracking-tight text-ink-900">{titre}</h3>
        {sousTitre ? <p className="mt-0.5 text-[12px] leading-relaxed text-ink-500">{sousTitre}</p> : null}
      </div>
      {children}
    </section>
  );
}

function MiniApercuStyle({ style }) {
  if (style === "CARTE") {
    return (
      <span className="flex h-10 gap-1.5 rounded-lg border border-ink-200 bg-ink-50 p-1.5" aria-hidden="true">
        <span className="w-1/3 rounded bg-brand-200" />
        <span className="flex flex-1 flex-col justify-center gap-1">
          <span className="block h-1.5 w-full rounded bg-ink-300" />
          <span className="block h-1.5 w-2/3 rounded bg-ink-200" />
        </span>
      </span>
    );
  }
  if (style === "HERO") {
    return (
      <span
        className="flex h-10 items-end rounded-lg bg-brand-700 p-1.5 ring-1 ring-inset ring-brand-800"
        aria-hidden="true"
      >
        <span className="h-1.5 w-2/3 rounded bg-white/75" />
      </span>
    );
  }
  return (
    <span
      className="flex h-10 items-center gap-1.5 rounded-lg border border-ink-200 bg-ink-50 px-1.5"
      aria-hidden="true"
    >
      <span className="h-2.5 w-2.5 shrink-0 rounded bg-brand-500" />
      <span className="h-1.5 flex-1 rounded bg-ink-300" />
      <span className="h-4 w-8 shrink-0 rounded-full bg-brand-500" />
    </span>
  );
}

function ApercuMediaCarte({ pub }) {
  if (!pub.media_url || pub.media_type === "AUCUN") return null;

  if (pub.media_type === "IMAGE") {
    return (
      <div className="mt-3 overflow-hidden rounded-xl border border-ink-100 bg-ink-50">
        <img
          src={resoudreUrlMedia(pub.media_url)}
          alt=""
          loading="lazy"
          className="h-36 w-full object-cover"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      </div>
    );
  }

  if (pub.media_type === "VIDEO") {
    const video = analyserVideo(pub.media_url);
    if (video?.type === "iframe") {
      return (
        <a
          href={pub.media_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-ink-200 bg-ink-50 px-3 py-2.5 text-[12px] font-semibold text-ink-700 transition hover:border-brand-200 hover:text-brand-700"
        >
          <span className="inline-flex items-center gap-2">
            <VideoCameraIcon className="h-4 w-4 shrink-0 text-brand-600" />
            Vidéo intégrée (YouTube / Vimeo)
          </span>
          <ArrowTopRightOnSquareIcon className="h-4 w-4 shrink-0" />
        </a>
      );
    }
    return (
      <div className="mt-3 overflow-hidden rounded-xl border border-ink-100 bg-ink-950">
        <video
          src={video?.src || resoudreUrlMedia(pub.media_url)}
          controls
          muted
          playsInline
          preload="metadata"
          className="h-36 w-full object-cover"
        />
      </div>
    );
  }

  return null;
}

const CLASSE_PASTILLE =
  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold tracking-wide uppercase ring-1 ring-inset";

function CartePublicite({ pub, superAdmin, onModifier, onBasculer, onSupprimer, actionEnCours }) {
  const etat = etatPlanning(pub);
  const estPlateforme = pub.portee !== "ENTREPRISE";
  const occupeToggle = actionEnCours === `toggle-${pub.id}`;
  const occupeSuppression = actionEnCours === `delete-${pub.id}`;
  const bloque = occupeToggle || occupeSuppression;
  const cibles = pub.cibles || [];
  const nomsCibles = cibles.map((c) => c.nom).filter(Boolean);
  const porteeTexte = estPlateforme
    ? pub.portee === "GLOBALE"
      ? "Toutes les entreprises"
      : `${cibles.length} entreprise${cibles.length > 1 ? "s" : ""} ciblée${cibles.length > 1 ? "s" : ""}`
    : pub.entreprise_nom
      ? `Entreprise · ${pub.entreprise_nom}`
      : "Publicité de l'entreprise";

  return (
    <article className="lg-card flex flex-col p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-1.5">
        {superAdmin ? (
          <span
            className={`${CLASSE_PASTILLE} ${
              estPlateforme
                ? "bg-violet-50 text-violet-700 ring-violet-200"
                : "bg-brand-50 text-brand-700 ring-brand-200"
            }`}
          >
            {estPlateforme ? <GlobeAltIcon className="h-3.5 w-3.5" /> : <BuildingStorefrontIcon className="h-3.5 w-3.5" />}
            {estPlateforme ? "Plateforme" : "Entreprise"}
          </span>
        ) : null}
        <span className={`${CLASSE_PASTILLE} bg-ink-100 text-ink-600 ring-ink-200`}>
          {libellePosition(pub.position)}
        </span>
        <span className={`${CLASSE_PASTILLE} bg-sky-50 text-sky-700 ring-sky-200`}>{libelleStyle(pub.style)}</span>
        <span className={`${CLASSE_PASTILLE} ${etat.classe} ml-auto`}>
          <span className={`h-1.5 w-1.5 rounded-full ${etat.point}`} aria-hidden="true" />
          {etat.label}
        </span>
      </div>

      <h3 className="mt-3 font-display text-[17px] leading-snug font-extrabold tracking-tight break-words text-ink-900">
        {pub.titre}
      </h3>
      <p className="mt-1.5 line-clamp-3 text-[13px] leading-relaxed break-words whitespace-pre-line text-ink-600">
        {pub.message}
      </p>

      <ApercuMediaCarte pub={pub} />

      <dl className="mt-4 space-y-2 text-[12px] leading-relaxed">
        <div className="flex flex-wrap gap-x-2">
          <dt className="shrink-0 font-semibold text-ink-400">Portée :</dt>
          <dd className="min-w-0 text-ink-700">
            {porteeTexte}
            {estPlateforme && pub.portee === "CIBLEE" && nomsCibles.length > 0 ? (
              <span className="mt-0.5 block text-[11.5px] text-ink-400">{nomsCibles.join(", ")}</span>
            ) : null}
          </dd>
        </div>
        <div className="flex flex-wrap gap-x-2">
          <dt className="shrink-0 font-semibold text-ink-400">Diffusion :</dt>
          <dd className="min-w-0 text-ink-700">{textePeriode(pub)}</dd>
        </div>
        {pub.cta_label && pub.cta_url ? (
          <div className="flex flex-wrap gap-x-2">
            <dt className="shrink-0 font-semibold text-ink-400">Bouton :</dt>
            <dd className="min-w-0 break-all text-ink-700">
              <span className="font-semibold text-ink-800">{pub.cta_label}</span>
              <span className="text-ink-400"> → </span>
              <span>{pub.cta_url}</span>
            </dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-auto pt-4">
        <div className="flex flex-wrap items-center gap-2 border-t border-ink-100 pt-3.5">
          <button
            type="button"
            onClick={() => onModifier(pub)}
            disabled={bloque}
            className="lg-btn-neutral lg-btn-sm"
          >
            <PencilSquareIcon className="h-4 w-4" />
            Modifier
          </button>
          <button
            type="button"
            onClick={() => onBasculer(pub)}
            disabled={bloque}
            className="lg-btn-neutral lg-btn-sm"
          >
            {occupeToggle ? (
              <ArrowPathIcon className="h-4 w-4 animate-spin" />
            ) : (
              <EyeIcon className="h-4 w-4" />
            )}
            {pub.actif ? "Désactiver" : "Activer"}
          </button>
          <button
            type="button"
            onClick={() => onSupprimer(pub)}
            disabled={bloque}
            className="ml-auto inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[12px] font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-wait disabled:opacity-50"
          >
            {occupeSuppression ? (
              <ArrowPathIcon className="h-4 w-4 animate-spin" />
            ) : (
              <TrashIcon className="h-4 w-4" />
            )}
            Supprimer
          </button>
        </div>
      </div>
    </article>
  );
}

function ModalePublicite({
  publicite,
  superAdmin,
  entreprises,
  chargementEntreprises,
  onFermer,
  onEnregistre,
}) {
  const edition = Boolean(publicite);
  const estPubliciteEntreprise = edition && publicite.portee === "ENTREPRISE";
  const peutGererPortee = superAdmin && !estPubliciteEntreprise;
  const typeInitial = publicite?.media_type || "AUCUN";
  const mediaInitial = publicite?.media_url || null;

  const [form, setForm] = useState(() => formulaireDepuis(publicite, superAdmin));
  const [fichier, setFichier] = useState(null);
  const [apercuFichier, setApercuFichier] = useState("");
  const [erreur, setErreur] = useState("");
  const [enregistrement, setEnregistrement] = useState(false);
  const [rechercheEntreprise, setRechercheEntreprise] = useState("");
  const inputFichierRef = useRef(null);

  useEffect(() => {
    const precedent = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const surTouche = (ev) => {
      if (ev.key === "Escape" && !enregistrement) onFermer();
    };
    document.addEventListener("keydown", surTouche);
    return () => {
      document.body.style.overflow = precedent;
      document.removeEventListener("keydown", surTouche);
    };
  }, [enregistrement, onFermer]);

  useEffect(() => {
    if (!fichier) {
      setApercuFichier("");
      return undefined;
    }
    const url = URL.createObjectURL(fichier);
    setApercuFichier(url);
    return () => URL.revokeObjectURL(url);
  }, [fichier]);

  const maj = (champ, valeur) => {
    setForm((courant) => ({ ...courant, [champ]: valeur }));
  };

  const retirerFichier = () => {
    setFichier(null);
    if (inputFichierRef.current) inputFichierRef.current.value = "";
  };

  const changerTypeMedia = (type) => {
    setForm((courant) => ({ ...courant, media_type: type }));
    retirerFichier();
    setErreur("");
  };

  const choisirFichier = (e) => {
    const choisi = e.target.files?.[0];
    if (!choisi) return;
    const nom = String(choisi.name || "").toLowerCase();

    if (form.media_type === "IMAGE" && !EXT_IMAGE.some((ext) => nom.endsWith(ext))) {
      toast.error("Format non supporté. Choisissez une image JPG, PNG, WEBP ou GIF.");
      e.target.value = "";
      return;
    }
    if (form.media_type === "VIDEO" && !EXT_VIDEO.some((ext) => nom.endsWith(ext))) {
      toast.error("Format non supporté. Choisissez une vidéo MP4 ou WEBM.");
      e.target.value = "";
      return;
    }
    if (choisi.size > TAILLE_MAX_MEDIA) {
      toast.error("Le média est trop volumineux (30 Mo maximum).");
      e.target.value = "";
      return;
    }
    setErreur("");
    setFichier(choisi);
  };

  const mediaUrlApercu = useMemo(() => {
    if (form.media_type === "AUCUN") return null;
    if (fichier && apercuFichier) return apercuFichier;
    const lien = form.media_url.trim();
    if (lien) return lien;
    if (form.media_type === typeInitial && mediaInitial) return mediaInitial;
    return null;
  }, [form.media_type, form.media_url, fichier, apercuFichier, typeInitial, mediaInitial]);

  const pubApercu = useMemo(
    () => ({
      id: "apercu",
      titre: form.titre.trim() || "Titre de votre annonce",
      message: form.message.trim() || "Le texte de votre publicité apparaîtra ici.",
      position: form.position,
      style: form.style,
      media_type: form.media_type,
      media_url: mediaUrlApercu,
      cta_label: form.cta_label.trim() || null,
      cta_url: form.cta_url.trim() || null,
    }),
    [form, mediaUrlApercu]
  );

  const entreprisesFiltrees = useMemo(() => {
    const q = rechercheEntreprise.trim().toLowerCase();
    if (!q) return entreprises;
    return entreprises.filter((e) => String(e.nom || "").toLowerCase().includes(q) || String(e.id) === q);
  }, [entreprises, rechercheEntreprise]);

  const basculerCible = (id) => {
    const idNum = Number(id);
    setForm((courant) => {
      const deja = courant.cibles.includes(idNum);
      return {
        ...courant,
        cibles: deja ? courant.cibles.filter((x) => x !== idNum) : [...courant.cibles, idNum],
      };
    });
  };

  const choisirToutesEntreprises = () => {
    setForm((courant) => ({
      ...courant,
      cibles: entreprises.map((e) => Number(e.id)).filter((n) => Number.isInteger(n) && n > 0),
    }));
  };

  const soumettre = async (e) => {
    e.preventDefault();
    setErreur("");

    const titre = form.titre.trim();
    const message = form.message.trim();
    if (!titre) return setErreur("Le titre de la publicité est obligatoire.");
    if (!message) return setErreur("Le texte de la publicité est obligatoire.");

    if (form.media_type !== "AUCUN") {
      const lien = form.media_url.trim();
      if (fichier) {
        if (fichier.size > TAILLE_MAX_MEDIA) return setErreur("Le média ne doit pas dépasser 30 Mo.");
      } else if (lien) {
        if (!/^https?:\/\//i.test(lien)) {
          return setErreur("Le lien du média doit être une URL commençant par http:// ou https://.");
        }
      } else {
        const mediaActuelUtilisable = edition && mediaInitial && typeInitial === form.media_type;
        if (!mediaActuelUtilisable) {
          return setErreur(
            form.media_type === "IMAGE"
              ? "Ajoutez une image (JPG, PNG, WEBP, GIF) ou indiquez un lien d'image."
              : "Ajoutez une vidéo (MP4, WEBM) ou indiquez un lien vidéo (YouTube, Vimeo ou lien direct)."
          );
        }
      }
    }

    const ctaLabel = form.cta_label.trim();
    const ctaUrl = form.cta_url.trim();
    if ((ctaLabel && !ctaUrl) || (!ctaLabel && ctaUrl)) {
      return setErreur("Renseignez le texte et le lien du bouton d'action ensemble.");
    }
    if (ctaUrl && !/^https?:\/\//i.test(ctaUrl) && !/^\/(?!\/)/.test(ctaUrl)) {
      return setErreur("Le lien du bouton doit être une URL http(s) ou un chemin interne commençant par /.");
    }

    if (form.date_debut && form.date_fin) {
      const debut = new Date(form.date_debut).getTime();
      const fin = new Date(form.date_fin).getTime();
      if (Number.isFinite(debut) && Number.isFinite(fin) && fin < debut) {
        return setErreur("La date de fin doit être postérieure à la date de début.");
      }
    }

    if (peutGererPortee && form.portee === "CIBLEE" && form.cibles.length === 0) {
      return setErreur("Sélectionnez au moins une entreprise à cibler.");
    }

    const fd = new FormData();
    fd.append("titre", titre);
    fd.append("message", message);
    fd.append("position", form.position);
    fd.append("style", form.style);
    fd.append("media_type", form.media_type);
    fd.append("media_url", form.media_url.trim());
    fd.append("cta_label", ctaLabel);
    fd.append("cta_url", ctaUrl);
    fd.append("date_debut", form.date_debut ? new Date(form.date_debut).toISOString() : "");
    fd.append("date_fin", form.date_fin ? new Date(form.date_fin).toISOString() : "");
    fd.append("actif", form.actif ? "1" : "0");
    if (peutGererPortee) {
      fd.append("portee", form.portee);
      if (form.portee === "CIBLEE") fd.append("cibles", JSON.stringify(form.cibles));
      else fd.append("cibles", "[]");
    }
    if (fichier) fd.append("media", fichier);

    setEnregistrement(true);
    try {
      const data = edition
        ? await appelAdminPublicite(`/publicites/${publicite.id}`, {
            method: "PATCH",
            body: fd,
            formData: true,
          })
        : await appelAdminPublicite("/publicites", { method: "POST", body: fd, formData: true });
      toast.success(data.message || (edition ? "Publicité mise à jour." : "Publicité créée."));
      onEnregistre(data.publicite);
    } catch (err) {
      const msg = err?.message || "Impossible d'enregistrer la publicité.";
      setErreur(msg);
      toast.error(msg);
      setEnregistrement(false);
    }
  };

  const idTitre = "titre-modale-publicite";

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-ink-950/60 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={idTitre}
    >
      <div className="relative my-auto w-full max-w-6xl rounded-3xl border border-ink-200/80 bg-white shadow-lift animate-pop-in">
        <header className="flex items-start justify-between gap-4 border-b border-ink-100 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-[.14em] text-brand-600 uppercase">
              {edition ? "Modifier une annonce" : "Nouvelle annonce"}
            </p>
            <h2 id={idTitre} className="mt-0.5 font-display text-xl font-extrabold tracking-tight text-ink-900">
              {edition ? "Modifier la publicité" : "Créer une publicité"}
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-500">
              Cette annonce s'affichera sur la boutique en ligne et l'espace Live concernés.
            </p>
          </div>
          <button
            type="button"
            onClick={onFermer}
            disabled={enregistrement}
            aria-label="Fermer la fenêtre"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-ink-500 transition hover:bg-ink-100 hover:text-ink-900 disabled:opacity-50"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </header>

        <form onSubmit={soumettre}>
          <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
            <div className="min-w-0 space-y-5">
              {erreur ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-[13px] leading-relaxed text-rose-700"
                >
                  <ExclamationTriangleIcon className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                  <span>{erreur}</span>
                </div>
              ) : null}

              <SectionFormulaire
                titre="Contenu de l'annonce"
                sousTitre="Un titre court et un message clair retiennent l'attention des visiteurs."
              >
                <div className="space-y-4">
                  <div className="lg-field">
                    <label className="lg-label" htmlFor="pub-titre">
                      Titre <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="pub-titre"
                      type="text"
                      className="lg-input"
                      value={form.titre}
                      onChange={(e) => maj("titre", e.target.value)}
                      placeholder="Ex. Offre spéciale de fin d'année"
                      maxLength={191}
                      required
                      autoFocus
                    />
                    <p className="mt-1 text-right text-[11px] text-ink-400">{form.titre.length}/191</p>
                  </div>
                  <div className="lg-field">
                    <label className="lg-label" htmlFor="pub-message">
                      Texte de la publicité <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="pub-message"
                      className="lg-input min-h-[118px] resize-y"
                      value={form.message}
                      onChange={(e) => maj("message", e.target.value)}
                      placeholder="Décrivez votre offre, votre événement ou votre nouveauté…"
                      maxLength={5000}
                      required
                    />
                    <p className="mt-1 text-right text-[11px] text-ink-400">{form.message.length}/5000</p>
                  </div>
                </div>
              </SectionFormulaire>

              <SectionFormulaire
                titre="Position et style d'affichage"
                sousTitre="Choisissez où l'annonce apparaît et comment elle est présentée."
              >
                <div className="space-y-5">
                  <div>
                    <p className="lg-label mb-2">Position sur le site</p>
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      {POSITIONS.map((p) => {
                        const actif = form.position === p.valeur;
                        return (
                          <button
                            key={p.valeur}
                            type="button"
                            aria-pressed={actif}
                            onClick={() => maj("position", p.valeur)}
                            className={`rounded-2xl border-2 p-3 text-left transition-all duration-200 ${
                              actif
                                ? "border-brand-500 bg-brand-50/70 shadow-soft"
                                : "border-ink-200 bg-white hover:border-brand-200 hover:bg-ink-50"
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <span
                                className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 ${
                                  actif ? "border-brand-600" : "border-ink-300"
                                }`}
                              >
                                {actif ? <span className="h-2 w-2 rounded-full bg-brand-600" /> : null}
                              </span>
                              <span className="text-[12.5px] leading-tight font-bold text-ink-900">{p.label}</span>
                            </span>
                            <span className="mt-1.5 block text-[11.5px] leading-relaxed text-ink-500">
                              {p.description}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="lg-label mb-2">Style d'affichage</p>
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      {STYLES.map((s) => {
                        const actif = form.style === s.valeur;
                        return (
                          <button
                            key={s.valeur}
                            type="button"
                            aria-pressed={actif}
                            onClick={() => maj("style", s.valeur)}
                            className={`rounded-2xl border-2 p-3 text-left transition-all duration-200 ${
                              actif
                                ? "border-brand-500 bg-brand-50/70 shadow-soft"
                                : "border-ink-200 bg-white hover:border-brand-200 hover:bg-ink-50"
                            }`}
                          >
                            <MiniApercuStyle style={s.valeur} />
                            <span className="mt-2 block text-[12.5px] leading-tight font-bold text-ink-900">
                              {s.label}
                            </span>
                            <span className="mt-1 block text-[11.5px] leading-relaxed text-ink-500">
                              {s.description}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </SectionFormulaire>

              <SectionFormulaire
                titre="Média (optionnel)"
                sousTitre="Ajoutez une image ou une vidéo, par téléversement ou avec un lien externe."
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-2">
                    {TYPES_MEDIA.map((t) => {
                      const actif = form.media_type === t.valeur;
                      const Icone = t.valeur === "IMAGE" ? PhotoIcon : t.valeur === "VIDEO" ? VideoCameraIcon : MegaphoneIcon;
                      return (
                        <button
                          key={t.valeur}
                          type="button"
                          aria-pressed={actif}
                          onClick={() => changerTypeMedia(t.valeur)}
                          className={`flex items-center justify-center gap-2 rounded-xl border-2 px-2.5 py-2.5 text-[12px] font-bold transition-all ${
                            actif
                              ? "border-brand-500 bg-brand-50 text-brand-800"
                              : "border-ink-200 bg-white text-ink-600 hover:border-brand-200 hover:bg-ink-50"
                          }`}
                        >
                          <Icone className="h-4 w-4 shrink-0" />
                          {t.valeur === "AUCUN" ? "Texte seul" : t.valeur === "IMAGE" ? "Image" : "Vidéo"}
                        </button>
                      );
                    })}
                  </div>

                  {form.media_type !== "AUCUN" ? (
                    <>
                      <div className="rounded-2xl border border-dashed border-ink-300 bg-ink-50/60 p-4">
                        {fichier ? (
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <div className="h-20 w-full shrink-0 overflow-hidden rounded-xl border border-ink-200 bg-white sm:w-28">
                              {form.media_type === "IMAGE" ? (
                                <img
                                  src={apercuFichier || undefined}
                                  alt="Aperçu du média sélectionné"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <video
                                  src={apercuFichier || undefined}
                                  muted
                                  playsInline
                                  className="h-full w-full bg-ink-950 object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[13px] font-semibold text-ink-800">{fichier.name}</p>
                              <p className="mt-0.5 text-[12px] text-ink-500">{formaterTaille(fichier.size)}</p>
                              <div className="mt-2.5 flex flex-wrap gap-2">
                                <label
                                  htmlFor="pub-media-fichier"
                                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-semibold text-brand-700 transition hover:bg-brand-50"
                                >
                                  Changer le fichier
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
                          <label
                            htmlFor="pub-media-fichier"
                            className="flex cursor-pointer flex-col items-center gap-2 py-3 text-center"
                          >
                            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-brand-600 shadow-xs ring-1 ring-inset ring-ink-200">
                              <CloudArrowUpIcon className="h-5 w-5" />
                            </span>
                            <span className="text-[13px] font-semibold text-ink-800">
                              Cliquez pour téléverser {form.media_type === "IMAGE" ? "une image" : "une vidéo"}
                            </span>
                            <span className="text-[12px] text-ink-500">
                              {form.media_type === "IMAGE"
                                ? "JPG, PNG, WEBP ou GIF — 30 Mo maximum"
                                : "MP4 ou WEBM — 30 Mo maximum"}
                            </span>
                          </label>
                        )}
                        <input
                          ref={inputFichierRef}
                          id="pub-media-fichier"
                          type="file"
                          accept={
                            form.media_type === "IMAGE"
                              ? "image/jpeg,image/png,image/webp,image/gif"
                              : "video/mp4,video/webm"
                          }
                          className="sr-only"
                          onChange={choisirFichier}
                        />
                      </div>

                      <div className="lg-field">
                        <label className="lg-label" htmlFor="pub-media-url">
                          Ou lien {form.media_type === "IMAGE" ? "d'image" : "vidéo"} externe
                        </label>
                        <div className="relative">
                          <LinkIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-400" />
                          <input
                            id="pub-media-url"
                            type="url"
                            className="lg-input pl-10"
                            value={form.media_url}
                            onChange={(e) => maj("media_url", e.target.value)}
                            placeholder={
                              form.media_type === "IMAGE"
                                ? "https://exemple.com/image.jpg"
                                : "https://youtube.com/watch?v=… ou https://exemple.com/video.mp4"
                            }
                          />
                        </div>
                        <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-500">
                          {form.media_type === "IMAGE"
                            ? "Lien direct vers une image en http(s)."
                            : "YouTube, Vimeo ou lien direct vers un fichier MP4/WEBM."}
                          {fichier ? " Le fichier téléversé est prioritaire sur ce lien." : ""}
                        </p>
                      </div>

                      {edition && mediaInitial && typeInitial === form.media_type && !fichier ? (
                        <p className="rounded-xl bg-sky-50 px-3 py-2.5 text-[12px] leading-relaxed text-sky-800 ring-1 ring-inset ring-sky-100">
                          Le média actuel est conservé tant que vous n'ajoutez pas de nouveau fichier ou lien.
                          Pour le retirer complètement, choisissez « Texte seul ».
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <p className="text-[12.5px] leading-relaxed text-ink-500">
                      Aucun média : l'annonce s'affichera avec le texte et le bouton d'action uniquement.
                    </p>
                  )}
                </div>
              </SectionFormulaire>

              <SectionFormulaire
                titre="Bouton d'action (optionnel)"
                sousTitre="Ajoutez un appel à l'action : texte du bouton et lien de destination."
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="lg-field">
                    <label className="lg-label" htmlFor="pub-cta-label">
                      Texte du bouton
                    </label>
                    <input
                      id="pub-cta-label"
                      type="text"
                      className="lg-input"
                      value={form.cta_label}
                      onChange={(e) => maj("cta_label", e.target.value)}
                      placeholder="Ex. Voir l'offre"
                      maxLength={96}
                    />
                  </div>
                  <div className="lg-field">
                    <label className="lg-label" htmlFor="pub-cta-url">
                      Lien du bouton
                    </label>
                    <input
                      id="pub-cta-url"
                      type="text"
                      className="lg-input"
                      value={form.cta_url}
                      onChange={(e) => maj("cta_url", e.target.value)}
                      placeholder="https://… ou /boutique/mon-site"
                      maxLength={500}
                    />
                  </div>
                </div>
                <p className="mt-2 text-[11.5px] leading-relaxed text-ink-500">
                  URL http(s) ou chemin interne commençant par « / ». Laissez les deux champs vides pour masquer
                  le bouton.
                </p>
              </SectionFormulaire>

              <SectionFormulaire
                titre="Programmation et portée"
                sousTitre="Activez l'annonce, définissez éventuellement une période de diffusion et sa portée."
              >
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="lg-field">
                      <label className="lg-label" htmlFor="pub-date-debut">
                        Date de début (optionnel)
                      </label>
                      <input
                        id="pub-date-debut"
                        type="datetime-local"
                        className="lg-input"
                        value={form.date_debut}
                        onChange={(e) => maj("date_debut", e.target.value)}
                      />
                    </div>
                    <div className="lg-field">
                      <label className="lg-label" htmlFor="pub-date-fin">
                        Date de fin (optionnel)
                      </label>
                      <input
                        id="pub-date-fin"
                        type="datetime-local"
                        className="lg-input"
                        value={form.date_fin}
                        onChange={(e) => maj("date_fin", e.target.value)}
                      />
                      <p className="mt-1 text-[11px] text-ink-400">
                        L'annonce reste affichée si les deux dates sont vides.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 rounded-2xl border border-ink-200 bg-ink-50/60 px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-ink-800">Annonce active</p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-500">
                        Désactivez-la pour la masquer sans la supprimer.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={form.actif}
                      aria-label="Activer ou désactiver la publicité"
                      onClick={() => maj("actif", !form.actif)}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${
                        form.actif ? "bg-brand-600" : "bg-ink-300"
                      }`}
                    >
                      <span
                        className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                          form.actif ? "translate-x-5" : ""
                        }`}
                      />
                    </button>
                  </div>

                  {peutGererPortee ? (
                    <div className="space-y-3 rounded-2xl border border-violet-100 bg-violet-50/40 p-4">
                      <div>
                        <p className="text-[13px] font-bold text-ink-900">Portée de l'annonce plateforme</p>
                        <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-500">
                          Les annonces plateforme sont affichées avant celles des entreprises.
                        </p>
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {PORTEES.map((p) => {
                          const actif = form.portee === p.valeur;
                          return (
                            <button
                              key={p.valeur}
                              type="button"
                              aria-pressed={actif}
                              onClick={() => maj("portee", p.valeur)}
                              className={`rounded-xl border-2 p-3 text-left transition-all ${
                                actif
                                  ? "border-violet-500 bg-white shadow-soft"
                                  : "border-ink-200 bg-white/70 hover:border-violet-200 hover:bg-white"
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                <span
                                  className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 ${
                                    actif ? "border-violet-600" : "border-ink-300"
                                  }`}
                                >
                                  {actif ? <span className="h-2 w-2 rounded-full bg-violet-600" /> : null}
                                </span>
                                <span className="text-[12.5px] font-bold text-ink-900">{p.label}</span>
                              </span>
                              <span className="mt-1.5 block text-[11.5px] leading-relaxed text-ink-500">
                                {p.description}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {form.portee === "CIBLEE" ? (
                        <div className="rounded-xl border border-ink-200 bg-white p-3">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-[12.5px] font-bold text-ink-800">
                              Entreprises ciblées
                              <span className="ml-1.5 rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-extrabold text-violet-700">
                                {form.cibles.length}
                              </span>
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={choisirToutesEntreprises}
                                disabled={!entreprises.length}
                                className="rounded-lg px-2 py-1 text-[11.5px] font-semibold text-violet-700 transition hover:bg-violet-50 disabled:opacity-40"
                              >
                                Tout sélectionner
                              </button>
                              <button
                                type="button"
                                onClick={() => maj("cibles", [])}
                                disabled={!form.cibles.length}
                                className="rounded-lg px-2 py-1 text-[11.5px] font-semibold text-ink-500 transition hover:bg-ink-100 disabled:opacity-40"
                              >
                                Tout désélectionner
                              </button>
                            </div>
                          </div>

                          <div className="relative mt-2.5">
                            <UsersIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-400" />
                            <input
                              type="text"
                              className="lg-input py-2 pl-9 text-[12.5px]"
                              value={rechercheEntreprise}
                              onChange={(e) => setRechercheEntreprise(e.target.value)}
                              placeholder="Rechercher une entreprise…"
                              aria-label="Rechercher une entreprise à cibler"
                            />
                          </div>

                          <div className="mt-2.5 max-h-48 space-y-1 overflow-y-auto pr-1">
                            {chargementEntreprises ? (
                              <p className="px-2 py-3 text-[12px] text-ink-500">Chargement des entreprises…</p>
                            ) : entreprisesFiltrees.length === 0 ? (
                              <p className="px-2 py-3 text-[12px] text-ink-500">Aucune entreprise trouvée.</p>
                            ) : (
                              entreprisesFiltrees.map((entreprise) => {
                                const id = Number(entreprise.id);
                                const coche = form.cibles.includes(id);
                                return (
                                  <label
                                    key={entreprise.id}
                                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-2.5 py-2 text-[12.5px] transition ${
                                      coche
                                        ? "border-violet-200 bg-violet-50/70 text-ink-900"
                                        : "border-transparent text-ink-700 hover:bg-ink-50"
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={coche}
                                      onChange={() => basculerCible(entreprise.id)}
                                      className="h-4 w-4 shrink-0 accent-violet-600"
                                    />
                                    <span className="min-w-0 flex-1 truncate font-semibold">
                                      {entreprise.nom || `Entreprise #${entreprise.id}`}
                                    </span>
                                    {Number(entreprise.actif) !== 1 ? (
                                      <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-inset ring-amber-200">
                                        inactive
                                      </span>
                                    ) : null}
                                  </label>
                                );
                              })
                            )}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  ) : estPubliciteEntreprise && superAdmin ? (
                    <p className="rounded-xl bg-ink-50 px-3 py-2.5 text-[12px] leading-relaxed text-ink-600 ring-1 ring-inset ring-ink-200">
                      Cette publicité appartient à{" "}
                      <span className="font-semibold text-ink-800">
                        {publicite.entreprise_nom || "une entreprise"}
                      </span>{" "}
                      et reste limitée à son site public.
                    </p>
                  ) : null}
                </div>
              </SectionFormulaire>
            </div>

            <div className="min-w-0">
              <div className="lg:sticky lg:top-6">
                <div className="rounded-2xl border border-ink-200/80 bg-ink-50/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-1.5 text-[12px] font-bold tracking-wide text-ink-500 uppercase">
                      <SparklesIcon className="h-4 w-4 text-brand-600" />
                      Aperçu en direct
                    </p>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10.5px] font-bold text-ink-500 ring-1 ring-inset ring-ink-200">
                      {libellePosition(form.position)}
                    </span>
                  </div>
                  <div className="pointer-events-none mt-3">
                    <ApercuPublicite pub={pubApercu} />
                  </div>
                  <p className="mt-3 text-[11.5px] leading-relaxed text-ink-500">
                    Aperçu indicatif du rendu sur la boutique et l'espace Live. Les visiteurs verront
                    l'annonce réelle avec son média et son bouton.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <footer className="flex flex-col-reverse gap-2 border-t border-ink-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onFermer}
              disabled={enregistrement}
              className="lg-btn-neutral justify-center"
            >
              Annuler
            </button>
            <button type="submit" disabled={enregistrement} className="lg-btn-primary justify-center">
              {enregistrement ? (
                <ArrowPathIcon className="h-4 w-4 animate-spin" />
              ) : edition ? (
                <PencilSquareIcon className="h-4 w-4" />
              ) : (
                <PlusIcon className="h-4 w-4" />
              )}
              {enregistrement ? "Enregistrement…" : edition ? "Enregistrer les modifications" : "Créer la publicité"}
            </button>
          </footer>
        </form>
      </div>
    </div>,
    document.body
  );
}

export default function Publicites() {
  const superAdmin = useMemo(() => estSuperAdmin(), []);
  const [publicites, setPublicites] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreurChargement, setErreurChargement] = useState("");
  const [migrationRequise, setMigrationRequise] = useState(false);
  const [messageMigration, setMessageMigration] = useState("");
  const [entreprises, setEntreprises] = useState([]);
  const [chargementEntreprises, setChargementEntreprises] = useState(false);
  const [filtreOrigine, setFiltreOrigine] = useState("TOUTES");
  const [modaleOuverte, setModaleOuverte] = useState(false);
  const [publiciteEnEdition, setPubliciteEnEdition] = useState(null);
  const [actionEnCours, setActionEnCours] = useState(null);

  const chargerPublicites = useCallback(async ({ silencieux = false } = {}) => {
    if (!silencieux) {
      setChargement(true);
      setErreurChargement("");
    }
    try {
      const data = await appelAdminPublicite("/publicites");
      setPublicites(Array.isArray(data.publicites) ? data.publicites : []);
      setMigrationRequise(Boolean(data.migration_requise));
      setMessageMigration(data.migration_requise ? data.message || "Le module Publicité doit être migré." : "");
      setErreurChargement("");
    } catch (err) {
      const msg = err?.message || "Impossible de charger les publicités.";
      if (silencieux) toast.error(msg);
      else setErreurChargement(msg);
    } finally {
      if (!silencieux) setChargement(false);
    }
  }, []);

  useEffect(() => {
    chargerPublicites();
  }, [chargerPublicites]);

  useEffect(() => {
    if (!superAdmin) return undefined;
    let actif = true;
    setChargementEntreprises(true);
    appelAdminPublicite("/superadmin/entreprises")
      .then((data) => {
        if (!actif) return;
        const liste = Array.isArray(data) ? data : data.entreprises || [];
        setEntreprises(liste);
      })
      .catch((e) => {
        if (actif) toast.error(e?.message || "Impossible de charger la liste des entreprises.");
      })
      .finally(() => {
        if (actif) setChargementEntreprises(false);
      });
    return () => {
      actif = false;
    };
  }, [superAdmin]);

  const fermerModale = useCallback(() => setModaleOuverte(false), []);

  const ouvrirCreation = () => {
    setPubliciteEnEdition(null);
    setModaleOuverte(true);
  };

  const ouvrirEdition = (pub) => {
    setPubliciteEnEdition(pub);
    setModaleOuverte(true);
  };

  const surEnregistre = useCallback(async () => {
    setModaleOuverte(false);
    setPubliciteEnEdition(null);
    await chargerPublicites({ silencieux: true });
  }, [chargerPublicites]);

  const basculerActif = async (pub) => {
    setActionEnCours(`toggle-${pub.id}`);
    try {
      const data = await appelAdminPublicite(`/publicites/${pub.id}`, {
        method: "PATCH",
        body: { actif: pub.actif ? 0 : 1 },
      });
      toast.success(data.message || (pub.actif ? "Publicité désactivée." : "Publicité activée."));
      await chargerPublicites({ silencieux: true });
    } catch (err) {
      toast.error(err?.message || "Impossible de modifier le statut de la publicité.");
    } finally {
      setActionEnCours(null);
    }
  };

  const supprimerPublicite = async (pub) => {
    const confirmation = await Swal.fire({
      title: "Supprimer cette publicité ?",
      text: `« ${pub.titre} » sera définitivement supprimée de vos sites publics.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Supprimer",
      cancelButtonText: "Annuler",
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#6b7c76",
      reverseButtons: true,
    });
    if (!confirmation.isConfirmed) return;

    setActionEnCours(`delete-${pub.id}`);
    try {
      const data = await appelAdminPublicite(`/publicites/${pub.id}`, { method: "DELETE" });
      toast.success(data.message || "Publicité supprimée.");
      await chargerPublicites({ silencieux: true });
    } catch (err) {
      toast.error(err?.message || "Impossible de supprimer la publicité.");
    } finally {
      setActionEnCours(null);
    }
  };

  const stats = useMemo(() => {
    let enDiffusion = 0;
    let programmees = 0;
    let terminees = 0;
    for (const pub of publicites) {
      const code = etatPlanning(pub).code;
      if (code === "EN_DIFFUSION") enDiffusion += 1;
      else if (code === "PROGRAMMEE") programmees += 1;
      else if (code === "TERMINEE") terminees += 1;
    }
    const plateforme = publicites.filter((p) => p.portee !== "ENTREPRISE").length;
    return {
      total: publicites.length,
      enDiffusion,
      programmees,
      terminees,
      plateforme,
      entreprises: publicites.length - plateforme,
    };
  }, [publicites]);

  const publicitesAffichees = useMemo(() => {
    if (!superAdmin || filtreOrigine === "TOUTES") return publicites;
    if (filtreOrigine === "PLATEFORME") return publicites.filter((p) => p.portee !== "ENTREPRISE");
    return publicites.filter((p) => p.portee === "ENTREPRISE");
  }, [publicites, superAdmin, filtreOrigine]);

  return (
    <div className="mt-6 mb-10 animate-fade-in space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-semibold text-brand-600">Boutique en ligne</p>
          <h1 className="lg-page-title">Publicités</h1>
          <p className="lg-page-sub">
            {superAdmin
              ? "Publiez des annonces pour toutes les entreprises ou ciblez une sélection. Elles s'affichent sur les boutiques et les espaces Live concernés."
              : "Mettez en avant vos offres et actualités sur votre boutique en ligne et votre espace Live."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => chargerPublicites()}
            disabled={chargement}
            className="lg-btn-neutral lg-btn-sm"
          >
            <ArrowPathIcon className={`h-4 w-4 ${chargement ? "animate-spin" : ""}`} />
            Actualiser
          </button>
          <button
            type="button"
            onClick={ouvrirCreation}
            disabled={migrationRequise}
            title={migrationRequise ? "Exécutez d'abord la migration SQL." : undefined}
            className="lg-btn-primary lg-btn-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            <PlusIcon className="h-4 w-4" />
            Nouvelle publicité
          </button>
        </div>
      </header>

      <div className="flex items-start gap-3 rounded-2xl border border-brand-100 bg-brand-50/60 p-4 text-[12.5px] leading-relaxed text-brand-900">
        <SparklesIcon className="mt-0.5 h-4.5 w-4.5 shrink-0 text-brand-600" />
        <p>
          <span className="font-bold">3 positions</span> (haut du site, milieu comme bannière, bas avant le
          pied de page) et <span className="font-bold">3 styles</span> (bandeau compact, carte illustrée,
          bannière pleine largeur). Plusieurs annonces à la même position défilent automatiquement en
          carrousel.
        </p>
      </div>

      {migrationRequise ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-800">
          <ExclamationTriangleIcon className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
          <div>
            <p className="font-display text-[15px] font-extrabold text-amber-900">Migration SQL requise</p>
            <p className="mt-1 text-[13px] leading-relaxed">
              {messageMigration ||
                "Les tables publicite et publicite_cible doivent être créées dans la base de données."}{" "}
              Exécutez le script SQL idempotent dans phpMyAdmin puis actualisez cette page.
            </p>
          </div>
        </div>
      ) : null}

      {erreurChargement ? (
        <div className="lg-card flex flex-col items-center gap-3 p-8 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-100">
            <ExclamationTriangleIcon className="h-6 w-6" />
          </span>
          <div>
            <p className="font-display text-[15px] font-extrabold text-ink-900">
              Impossible de charger les publicités
            </p>
            <p className="mt-1 text-[13px] text-ink-500">{erreurChargement}</p>
          </div>
          <button type="button" onClick={() => chargerPublicites()} className="lg-btn-primary lg-btn-sm">
            <ArrowPathIcon className="h-4 w-4" />
            Réessayer
          </button>
        </div>
      ) : chargement ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="lg-card p-5">
                <div className="lg-skeleton h-3 w-1/2" />
                <div className="lg-skeleton mt-3 h-7 w-1/3" />
              </div>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="lg-card p-5">
                <div className="flex gap-2">
                  <div className="lg-skeleton h-5 w-24 rounded-full" />
                  <div className="lg-skeleton h-5 w-24 rounded-full" />
                </div>
                <div className="lg-skeleton mt-4 h-5 w-2/3" />
                <div className="lg-skeleton mt-3 h-3 w-full" />
                <div className="lg-skeleton mt-2 h-3 w-4/5" />
                <div className="lg-skeleton mt-5 h-20 w-full rounded-xl" />
              </div>
            ))}
          </div>
        </>
      ) : !migrationRequise ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <CarteStat icone={MegaphoneIcon} libelle="Total des annonces" valeur={stats.total} ton="brand" />
            <CarteStat icone={CheckCircleIcon} libelle="En diffusion" valeur={stats.enDiffusion} ton="emerald" />
            <CarteStat icone={ClockIcon} libelle="Programmées" valeur={stats.programmees} ton="sky" />
            {superAdmin ? (
              <CarteStat icone={GlobeAltIcon} libelle="Annonces plateforme" valeur={stats.plateforme} ton="violet" />
            ) : (
              <CarteStat icone={ClockIcon} libelle="Terminées" valeur={stats.terminees} ton="amber" />
            )}
          </div>

          {superAdmin && publicites.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              {[
                { valeur: "TOUTES", label: `Toutes (${stats.total})` },
                { valeur: "PLATEFORME", label: `Plateforme (${stats.plateforme})` },
                { valeur: "ENTREPRISE", label: `Entreprises (${stats.entreprises})` },
              ].map((f) => {
                const actif = filtreOrigine === f.valeur;
                return (
                  <button
                    key={f.valeur}
                    type="button"
                    onClick={() => setFiltreOrigine(f.valeur)}
                    aria-pressed={actif}
                    className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-all ${
                      actif
                        ? "bg-brand-600 text-white shadow-soft"
                        : "bg-white text-ink-600 ring-1 ring-inset ring-ink-200 hover:bg-ink-50"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          ) : null}

          {publicitesAffichees.length === 0 ? (
            <div className="lg-card flex flex-col items-center px-6 py-14 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
                <MegaphoneIcon className="h-7 w-7" />
              </span>
              <h2 className="mt-4 font-display text-[17px] font-extrabold text-ink-900">
                {publicites.length === 0 ? "Aucune publicité pour le moment" : "Aucune publicité dans ce filtre"}
              </h2>
              <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-ink-500">
                {publicites.length === 0
                  ? "Créez votre première annonce pour la faire apparaître sur la boutique en ligne et l'espace Live."
                  : "Changez de filtre pour afficher les autres annonces."}
              </p>
              {publicites.length === 0 ? (
                <button type="button" onClick={ouvrirCreation} className="lg-btn-primary mt-5 lg-btn-sm">
                  <PlusIcon className="h-4 w-4" />
                  Créer une publicité
                </button>
              ) : null}
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {publicitesAffichees.map((pub) => (
                <CartePublicite
                  key={pub.id}
                  pub={pub}
                  superAdmin={superAdmin}
                  onModifier={ouvrirEdition}
                  onBasculer={basculerActif}
                  onSupprimer={supprimerPublicite}
                  actionEnCours={actionEnCours}
                />
              ))}
            </div>
          )}
        </>
      ) : null}

      {modaleOuverte ? (
        <ModalePublicite
          key={publiciteEnEdition?.id ?? "nouvelle-publicite"}
          publicite={publiciteEnEdition}
          superAdmin={superAdmin}
          entreprises={entreprises}
          chargementEntreprises={chargementEntreprises}
          onFermer={fermerModale}
          onEnregistre={surEnregistre}
        />
      ) : null}
    </div>
  );
}
