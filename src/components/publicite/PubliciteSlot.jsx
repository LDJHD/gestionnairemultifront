import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MegaphoneIcon,
  PlayCircleIcon,
} from "@heroicons/react/24/outline";
import { analyserVideo, estUrlExterne, resoudreUrlMedia } from "@/utils/publicite";

const API = String(import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const DUREE_CACHE = 60_000;
const cache = new Map();
const requetesEnCours = new Map();

function cleSource(source) {
  if (!source) return null;
  if (source.type === "live" && source.token) return `live:${source.token}`;
  if (source.type === "boutique" && source.slug) return `boutique:${source.slug}`;
  return null;
}

async function chargerPublicites(cle, { force = false } = {}) {
  const maintenant = Date.now();
  const enCache = cache.get(cle);
  if (!force && enCache && maintenant - enCache.timestamp < DUREE_CACHE) return enCache.donnees;
  if (!force && requetesEnCours.has(cle)) return requetesEnCours.get(cle);

  const separateur = cle.indexOf(":");
  const type = cle.slice(0, separateur);
  const valeur = cle.slice(separateur + 1);
  const chemin =
    type === "live"
      ? `/live/${encodeURIComponent(valeur)}`
      : `/boutique/${encodeURIComponent(valeur)}`;

  const promesse = fetch(`${API}/api/v1/publicites${chemin}`, { headers: { Accept: "application/json" } })
    .then(async (reponse) => {
      const json = await reponse.json().catch(() => ({}));
      if (!reponse.ok) throw new Error(json.erreur || "Publicités indisponibles.");
      const donnees = json.publicites || { HAUT: [], MILIEU: [], BAS: [] };
      cache.set(cle, { donnees, timestamp: Date.now() });
      return donnees;
    })
    .finally(() => requetesEnCours.delete(cle));

  requetesEnCours.set(cle, promesse);
  return promesse;
}

function usePublicites(source) {
  const cle = cleSource(source);
  const [publicites, setPublicites] = useState(null);

  useEffect(() => {
    if (!cle) {
      setPublicites(null);
      return undefined;
    }
    let actif = true;
    chargerPublicites(cle)
      .then((donnees) => {
        if (actif) setPublicites(donnees);
      })
      .catch(() => {
        if (actif) setPublicites(null);
      });
    return () => {
      actif = false;
    };
  }, [cle]);

  return publicites;
}

function BoutonCta({ pub, variante = "brand" }) {
  if (!pub.cta_label || !pub.cta_url) return null;
  const externe = estUrlExterne(pub.cta_url);
  const classes =
    variante === "sombre"
      ? "bg-white text-ink-900 shadow-soft hover:-translate-y-0.5 hover:bg-brand-50"
      : variante === "clair"
        ? "bg-ink-900 text-white shadow-soft hover:-translate-y-0.5 hover:bg-ink-800"
        : "bg-brand-600 text-white shadow-soft hover:-translate-y-0.5 hover:bg-brand-700";
  const base = `inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[12.5px] font-bold whitespace-nowrap transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-300/50 ${classes}`;
  const contenu = (
    <>
      {pub.cta_label}
      <ArrowRightIcon className="h-4 w-4" />
    </>
  );

  if (!externe && pub.cta_url.startsWith("/") && !pub.cta_url.startsWith("//")) {
    return (
      <Link to={pub.cta_url} className={base}>
        {contenu}
      </Link>
    );
  }
  return (
    <a
      href={pub.cta_url}
      className={base}
      target={externe ? "_blank" : undefined}
      rel={externe ? "noopener noreferrer" : undefined}
    >
      {contenu}
    </a>
  );
}

function MediaCarte({ pub }) {
  const [erreur, setErreur] = useState(false);
  if (!pub.media_url || pub.media_type === "AUCUN" || erreur) return null;

  if (pub.media_type === "IMAGE") {
    return (
      <img
        src={resoudreUrlMedia(pub.media_url)}
        alt={pub.titre || "Illustration de l'annonce"}
        loading="lazy"
        className="h-full w-full object-cover"
        onError={() => setErreur(true)}
      />
    );
  }

  const video = analyserVideo(pub.media_url);
  if (!video) return null;
  if (video.type === "iframe") {
    return (
      <iframe
        src={video.src}
        title={pub.titre || "Vidéo de l'annonce"}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="aspect-video h-full w-full border-0"
      />
    );
  }
  return (
    <video
      src={video.src}
      controls
      muted
      playsInline
      preload="metadata"
      className="h-full w-full bg-ink-950 object-cover"
    />
  );
}

function BadgeAnnonce({ sombre = false }) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-[.14em] uppercase ring-1 ring-inset ${
        sombre
          ? "bg-white/10 text-white/90 ring-white/20"
          : "bg-brand-50 text-brand-700 ring-brand-100"
      }`}
    >
      <MegaphoneIcon className="h-3.5 w-3.5" />
      Annonce
    </span>
  );
}

function Bandeau({ pub }) {
  const image =
    pub.media_type === "IMAGE" && pub.media_url ? resoudreUrlMedia(pub.media_url) : null;
  return (
    <div className="overflow-hidden rounded-2xl border border-brand-200/80 bg-gradient-to-r from-brand-50 via-white to-accent-50/70 shadow-xs">
      <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
        {image ? (
          <img
            src={image}
            alt=""
            loading="lazy"
            className="hidden h-14 w-20 shrink-0 rounded-xl object-cover ring-1 ring-inset ring-ink-200 sm:block"
          />
        ) : (
          <span className="hidden h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-600 text-white shadow-soft sm:grid">
            {pub.media_type === "VIDEO" ? (
              <PlayCircleIcon className="h-5 w-5" />
            ) : (
              <MegaphoneIcon className="h-5 w-5" />
            )}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <BadgeAnnonce />
            {pub.media_type === "VIDEO" ? (
              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-ink-500">
                <PlayCircleIcon className="h-3.5 w-3.5" />
                Vidéo
              </span>
            ) : null}
          </div>
          <p className="mt-1 font-display text-[15px] leading-snug font-extrabold tracking-tight text-ink-900">
            {pub.titre}
          </p>
          <p className="mt-0.5 line-clamp-2 text-[13px] leading-relaxed whitespace-pre-line text-ink-600">
            {pub.message}
          </p>
        </div>

        <div className="flex shrink-0 sm:pl-2">
          <BoutonCta pub={pub} variante="brand" />
        </div>
      </div>
    </div>
  );
}

function Carte({ pub }) {
  const aMedia = pub.media_type !== "AUCUN" && Boolean(pub.media_url);
  return (
    <article
      className={`overflow-hidden rounded-3xl border border-ink-200/80 bg-white shadow-card ${
        aMedia ? "grid md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]" : ""
      }`}
    >
      {aMedia ? (
        <div className="relative min-h-[220px] bg-ink-100 md:min-h-[260px]">
          <MediaCarte pub={pub} />
        </div>
      ) : null}
      <div className="flex min-w-0 flex-col justify-center p-5 sm:p-7">
        <BadgeAnnonce />
        <h3 className="mt-3 font-display text-xl font-extrabold tracking-tight break-words text-ink-900 sm:text-2xl">
          {pub.titre}
        </h3>
        <p className="mt-2 text-[13.5px] leading-relaxed break-words whitespace-pre-line text-ink-600">
          {pub.message}
        </p>
        <div className="mt-5">
          <BoutonCta pub={pub} variante="brand" />
        </div>
      </div>
    </article>
  );
}

function Hero({ pub }) {
  const image =
    pub.media_type === "IMAGE" && pub.media_url ? resoudreUrlMedia(pub.media_url) : null;
  const video =
    pub.media_type === "VIDEO" && pub.media_url ? analyserVideo(pub.media_url) : null;

  if (video) {
    return (
      <article className="relative overflow-hidden rounded-3xl bg-ink-950 text-white shadow-lift">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_10%,rgba(45,118,120,0.5),transparent_55%),radial-gradient(ellipse_at_90%_95%,rgba(132,204,22,0.16),transparent_45%)]"
        />
        <div className="relative z-10 grid gap-6 p-6 sm:p-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center">
          <div className="min-w-0">
            <BadgeAnnonce sombre />
            <h3 className="mt-4 font-display text-2xl leading-tight font-extrabold tracking-tight break-words sm:text-3xl">
              {pub.titre}
            </h3>
            <p className="mt-3 text-[14px] leading-relaxed break-words whitespace-pre-line text-white/80">
              {pub.message}
            </p>
            <div className="mt-6">
              <BoutonCta pub={pub} variante="sombre" />
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-white/15 bg-black shadow-lift">
            {video.type === "iframe" ? (
              <iframe
                src={video.src}
                title={pub.titre || "Vidéo de l'annonce"}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="aspect-video h-full w-full border-0"
              />
            ) : (
              <video
                src={video.src}
                controls
                muted
                playsInline
                preload="metadata"
                className="aspect-video h-full w-full bg-black object-cover"
              />
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="relative overflow-hidden rounded-3xl bg-ink-950 text-white shadow-lift">
      {image ? (
        <img
          src={image}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
      ) : null}
      {!image ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_15%,rgba(45,118,120,0.55),transparent_55%),radial-gradient(ellipse_at_10%_90%,rgba(132,204,22,0.18),transparent_45%)]"
        />
      ) : null}
      {image ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-ink-950/95 via-ink-950/75 to-ink-950/25"
        />
      ) : null}
      <div className="relative z-10 max-w-2xl p-6 sm:p-9">
        <BadgeAnnonce sombre />
        <h3 className="mt-4 font-display text-2xl leading-tight font-extrabold tracking-tight break-words sm:text-3xl">
          {pub.titre}
        </h3>
        <p className="mt-3 text-[14px] leading-relaxed break-words whitespace-pre-line text-white/80">
          {pub.message}
        </p>
        <div className="mt-6">
          <BoutonCta pub={pub} variante="sombre" />
        </div>
      </div>
    </article>
  );
}

function RenduPublicite({ pub }) {
  if (pub.style === "CARTE") return <Carte pub={pub} />;
  if (pub.style === "HERO") return <Hero pub={pub} />;
  return <Bandeau pub={pub} />;
}

function CarrouselPublicites({ liste }) {
  const [index, setIndex] = useState(0);
  const [pause, setPause] = useState(false);
  const signature = liste.map((p) => p.id).join(",");

  useEffect(() => {
    setIndex(0);
  }, [signature]);

  useEffect(() => {
    if (liste.length <= 1 || pause) return undefined;
    const minuteur = setInterval(() => {
      setIndex((i) => (i + 1) % liste.length);
    }, 8000);
    return () => clearInterval(minuteur);
  }, [liste.length, pause, signature]);

  const actif = liste[Math.min(index, liste.length - 1)] || liste[0];
  if (!actif) return null;

  const precedent = () => setIndex((i) => (i - 1 + liste.length) % liste.length);
  const suivant = () => setIndex((i) => (i + 1) % liste.length);

  return (
    <div
      role="region"
      aria-roledescription="carrousel"
      aria-label="Annonces publicitaires"
      onMouseEnter={() => setPause(true)}
      onMouseLeave={() => setPause(false)}
      onFocusCapture={() => setPause(true)}
      onBlurCapture={() => setPause(false)}
    >
      <div key={actif.id}>
        <RenduPublicite pub={actif} />
      </div>

      {liste.length > 1 ? (
        <div className="mt-2 flex items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={precedent}
            aria-label="Annonce précédente"
            className="grid h-7 w-7 place-items-center rounded-full border border-ink-200 bg-white text-ink-600 transition hover:border-brand-300 hover:text-brand-700"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-0.5">
            {liste.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Afficher l'annonce ${i + 1} sur ${liste.length}`}
                aria-current={i === index ? "true" : undefined}
                className="grid h-5 w-5 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all ${
                    i === index ? "w-4 bg-brand-600" : "w-1.5 bg-ink-300"
                  }`}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={suivant}
            aria-label="Annonce suivante"
            className="grid h-7 w-7 place-items-center rounded-full border border-ink-200 bg-white text-ink-600 transition hover:border-brand-300 hover:text-brand-700"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Emplacement publicitaire d'un site public.
 * @param {{
 *   source: { type: "boutique", slug: string } | { type: "live", token: string },
 *   position: "HAUT" | "MILIEU" | "BAS",
 *   className?: string,
 *   conteneurClassName?: string
 * }} props
 */
export function PubliciteSlot({
  source,
  position,
  className = "",
  conteneurClassName = "max-w-[1400px] px-4 sm:px-8",
}) {
  const publicites = usePublicites(source);
  const liste = publicites?.[position] || [];
  if (!liste.length) return null;

  return (
    <section className={className} aria-label="Publicités">
      <div className={`mx-auto w-full py-3 ${conteneurClassName}`}>
        <CarrouselPublicites liste={liste} />
      </div>
    </section>
  );
}

/** Aperçu d'une publicité (utilisé dans le formulaire d'administration). */
export function ApercuPublicite({ pub }) {
  if (!pub) return null;
  return <RenduPublicite pub={pub} />;
}

export default PubliciteSlot;
