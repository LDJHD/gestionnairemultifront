import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { ChevronLeftIcon, ChevronRightIcon, PhotoIcon, PlayIcon } from "@heroicons/react/24/outline";
import { estVideo, urlMedia } from "@/utils/media";

/* ===========================================================================
   Carrousel des photos et vidéos d'un produit (fiche détaillée).
   • flèches, miniatures, compteur, balayage tactile, flèches du clavier ;
   • une vidéo se met en pause quand on change de diapositive ;
   • l'image principale est toujours la première (ordre fourni par l'API).
   =========================================================================== */
export default function CarrouselMedias({
  medias = [],
  api = import.meta.env.VITE_API_URL,
  classeScene = "aspect-square",
  fondScene = "bg-white",
  miniatures = true,
  vide = null,
  className = "",
}) {
  const [index, setIndex] = useState(0);
  const [cassees, setCassees] = useState({});
  const videos = useRef({});
  const toucher = useRef(null);
  const n = medias.length;

  // Liste changée (autre produit, média retiré) : revenir à une position valide.
  useEffect(() => {
    setIndex((i) => (i >= n ? 0 : i));
  }, [n]);

  // Pause des vidéos qui ne sont plus à l'écran.
  useEffect(() => {
    Object.entries(videos.current).forEach(([i, v]) => {
      if (v && Number(i) !== index && !v.paused) v.pause();
    });
  }, [index]);

  if (n === 0) return vide;

  const aller = (i) => setIndex(((i % n) + n) % n);
  const precedent = () => aller(index - 1);
  const suivant = () => aller(index + 1);

  return (
    <div className={`min-w-0 ${className}`}>
      <div
        className={`group relative overflow-hidden ${fondScene} ${classeScene} outline-none`}
        tabIndex={0}
        role="region"
        aria-roledescription="carrousel"
        aria-label="Photos et vidéos du produit"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") precedent();
          if (e.key === "ArrowRight") suivant();
        }}
        onTouchStart={(e) => {
          toucher.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (toucher.current === null) return;
          const dx = e.changedTouches[0].clientX - toucher.current;
          toucher.current = null;
          if (Math.abs(dx) > 40) (dx < 0 ? suivant : precedent)();
        }}
      >
        <div
          className="flex h-full w-full transition-transform duration-500 ease-smooth"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {medias.map((m, i) => (
            <div
              key={`${m.url}-${i}`}
              className="relative h-full w-full shrink-0"
              aria-hidden={i !== index}
              aria-label={`${i + 1} sur ${n}`}
            >
              {estVideo(m) ? (
                <video
                  ref={(el) => {
                    videos.current[i] = el;
                  }}
                  src={urlMedia(m.url, api)}
                  controls
                  playsInline
                  preload="metadata"
                  className="h-full w-full bg-black object-contain"
                />
              ) : cassees[m.url] ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-current opacity-50">
                  <PhotoIcon className="h-10 w-10" />
                  <span className="text-xs font-semibold">Image indisponible</span>
                </div>
              ) : (
                <img
                  src={urlMedia(m.url, api)}
                  alt={`Photo ${i + 1} sur ${n}`}
                  loading={i === 0 ? "eager" : "lazy"}
                  draggable={false}
                  onError={() => setCassees((c) => ({ ...c, [m.url]: true }))}
                  className="h-full w-full select-none object-contain"
                />
              )}
            </div>
          ))}
        </div>

        {n > 1 && (
          <>
            <button
              type="button"
              onClick={precedent}
              aria-label="Média précédent"
              className="absolute top-1/2 left-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-neutral-900 shadow-md ring-1 ring-black/10 backdrop-blur transition hover:bg-white sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
            >
              <ChevronLeftIcon className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={suivant}
              aria-label="Média suivant"
              className="absolute top-1/2 right-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-neutral-900 shadow-md ring-1 ring-black/10 backdrop-blur transition hover:bg-white sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
            >
              <ChevronRightIcon className="h-5 w-5" />
            </button>
            <span className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white tabular-nums">
              {index + 1} / {n}
            </span>
          </>
        )}
      </div>

      {miniatures && n > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {medias.map((m, i) => (
            <button
              key={`mini-${m.url}-${i}`}
              type="button"
              onClick={() => aller(i)}
              aria-label={`Afficher le média ${i + 1}`}
              aria-current={i === index}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg ring-2 transition ${
                i === index ? "ring-current opacity-100" : "ring-transparent opacity-60 hover:opacity-100"
              }`}
            >
              {estVideo(m) ? (
                <>
                  <video src={`${urlMedia(m.url, api)}#t=0.1`} muted playsInline preload="metadata" className="h-full w-full bg-black object-cover" />
                  <span className="absolute inset-0 grid place-items-center">
                    <PlayIcon className="h-5 w-5 text-white drop-shadow" />
                  </span>
                </>
              ) : (
                <img src={urlMedia(m.url, api)} alt="" loading="lazy" className="h-full w-full object-cover" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

CarrouselMedias.propTypes = {
  medias: PropTypes.array,
  api: PropTypes.string,
  classeScene: PropTypes.string,
  fondScene: PropTypes.string,
  miniatures: PropTypes.bool,
  vide: PropTypes.node,
  className: PropTypes.string,
};
