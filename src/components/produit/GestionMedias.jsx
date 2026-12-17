import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import { toast } from "react-toastify";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CloudArrowUpIcon,
  PlayIcon,
  StarIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { StarIcon as StarPleine } from "@heroicons/react/24/solid";
import {
  ACCEPT_MEDIAS,
  MAX_MEDIAS,
  TYPES_VIDEO,
  avecPrincipale,
  estVideo,
  urlMedia,
  verifierFichier,
} from "@/utils/media";

/* ===========================================================================
   Gestion des photos et vidéos d'un produit (formulaires ajout / modification)
   • plusieurs fichiers à la fois (ou glisser-déposer), barre de progression ;
   • ★ choisit l'image PRINCIPALE (affichée au catalogue, en vitrine, en caisse) ;
   • les autres médias s'affichent dans la fiche détaillée (carrousel) ;
   • ← → pour l'ordre du carrousel, × pour retirer.
   `setMedias` reçoit une fonction (prev => next) : aucune mise à jour perdue
   quand plusieurs envois se terminent l'un après l'autre.
   =========================================================================== */
export default function GestionMedias({ medias = [], setMedias, onEnvoiChange }) {
  const [envois, setEnvois] = useState([]);
  const [survol, setSurvol] = useState(false);
  const inputRef = useRef(null);
  const montes = useRef(true);

  useEffect(() => {
    montes.current = true; // (ré)activé à chaque montage — React StrictMode monte deux fois
    return () => {
      montes.current = false;
    };
  }, []);

  useEffect(() => {
    onEnvoiChange?.(envois.length > 0);
  }, [envois.length, onEnvoiChange]);

  const majEnvoi = (id, champs) =>
    montes.current && setEnvois((prev) => prev.map((e) => (e.id === id ? { ...e, ...champs } : e)));

  const ajouterFichiers = async (liste) => {
    const fichiers = Array.from(liste || []);
    if (inputRef.current) inputRef.current.value = ""; // permet de re-choisir le même fichier
    if (!fichiers.length) return;

    const place = MAX_MEDIAS - medias.length - envois.length;
    if (place <= 0) {
      toast.warning(`Maximum ${MAX_MEDIAS} photos/vidéos par produit.`);
      return;
    }
    if (fichiers.length > place) {
      toast.warning(`Seuls ${place} fichier(s) ont été ajoutés (maximum ${MAX_MEDIAS} par produit).`);
    }

    const valides = [];
    for (const f of fichiers.slice(0, place)) {
      const erreur = verifierFichier(f);
      if (erreur) toast.error(erreur);
      else valides.push(f);
    }
    if (!valides.length) return;

    const nouveaux = valides.map((f, i) => ({
      id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2)}`,
      fichier: f,
      apercu: URL.createObjectURL(f),
      video: TYPES_VIDEO.includes(f.type),
      progression: 0,
    }));
    setEnvois((prev) => [...prev, ...nouveaux]);

    // Envois l'un après l'autre : l'ordre du carrousel suit l'ordre de sélection.
    const token = localStorage.getItem("token");
    for (const envoi of nouveaux) {
      try {
        const fd = new FormData();
        fd.append("media", envoi.fichier);
        const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/v1/produit/upload-media`, fd, {
          headers: { Authorization: `Bearer ${token}` },
          onUploadProgress: (e) => {
            if (e.total) majEnvoi(envoi.id, { progression: Math.round((e.loaded / e.total) * 100) });
          },
        });
        if (!res.data?.url) throw new Error("Réponse inattendue du serveur.");
        if (montes.current) {
          setMedias((prev) =>
            avecPrincipale([...(prev || []), { url: res.data.url, type: res.data.type, principal: false }])
          );
        }
      } catch (err) {
        toast.error(err.response?.data?.erreur || `Échec de l'envoi de « ${envoi.fichier.name} ».`);
      } finally {
        URL.revokeObjectURL(envoi.apercu);
        if (montes.current) setEnvois((prev) => prev.filter((e) => e.id !== envoi.id));
      }
    }
  };

  const definirPrincipale = (index) =>
    setMedias((prev) => (prev || []).map((m, i) => ({ ...m, principal: i === index })));

  const retirer = (index) => setMedias((prev) => avecPrincipale((prev || []).filter((_, i) => i !== index)));

  const deplacer = (index, sens) =>
    setMedias((prev) => {
      const liste = [...(prev || [])];
      const cible = index + sens;
      if (cible < 0 || cible >= liste.length) return liste;
      [liste[index], liste[cible]] = [liste[cible], liste[index]];
      return liste;
    });

  const total = medias.length + envois.length;

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <label className="lg-label mb-0">Photos et vidéos du produit</label>
        <span className="text-[12px] font-medium text-ink-500 tabular">
          {total}/{MAX_MEDIAS}
        </span>
      </div>
      <p className="mt-1 mb-3 text-[12px] leading-relaxed text-ink-500">
        L'image marquée <StarPleine className="inline h-3.5 w-3.5 -translate-y-px text-amber-500" /> est
        l'image principale, visible sur le catalogue et la vitrine. Les autres photos et les vidéos
        apparaissent dans le détail du produit, en carrousel.
      </p>

      <div
        className={`lg-medias-grid grid grid-cols-3 gap-2 rounded-2xl border-2 border-dashed p-2 transition-colors sm:grid-cols-4 sm:gap-3 sm:p-3 ${
          survol ? "border-brand-400 bg-brand-50/60" : "border-ink-200 bg-ink-50/50"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setSurvol(true);
        }}
        onDragLeave={() => setSurvol(false)}
        onDrop={(e) => {
          e.preventDefault();
          setSurvol(false);
          ajouterFichiers(e.dataTransfer.files);
        }}
      >
        {medias.map((m, i) => {
          const video = estVideo(m);
          return (
            <figure
              key={m.url}
              className={`group relative aspect-square overflow-hidden rounded-xl bg-white ring-2 ${
                m.principal ? "ring-amber-400" : "ring-ink-200"
              }`}
            >
              {video ? (
                <video
                  src={`${urlMedia(m.url)}#t=0.1`}
                  muted
                  playsInline
                  preload="metadata"
                  className="h-full w-full bg-ink-900 object-cover"
                />
              ) : (
                <img src={urlMedia(m.url)} alt={`Média ${i + 1}`} className="h-full w-full object-cover" />
              )}

              {video && (
                <span className="pointer-events-none absolute inset-0 grid place-items-center">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-black/55 text-white">
                    <PlayIcon className="h-5 w-5 translate-x-px" />
                  </span>
                </span>
              )}

              {m.principal && (
                <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-amber-950 shadow-sm">
                  <StarPleine className="h-3 w-3" /> Principale
                </span>
              )}

              <button
                type="button"
                onClick={() => retirer(i)}
                aria-label="Retirer ce média"
                title="Retirer"
                className="absolute top-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-full bg-white/95 text-ink-700 shadow-sm ring-1 ring-ink-200 transition-colors hover:bg-red-50 hover:text-red-600"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>

              <figcaption className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between gap-1">
                <span className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => deplacer(i, -1)}
                    disabled={i === 0}
                    aria-label="Déplacer avant"
                    className="grid h-7 w-7 place-items-center rounded-lg bg-white/95 text-ink-700 shadow-sm ring-1 ring-ink-200 disabled:opacity-40"
                  >
                    <ArrowLeftIcon className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deplacer(i, 1)}
                    disabled={i === medias.length - 1}
                    aria-label="Déplacer après"
                    className="grid h-7 w-7 place-items-center rounded-lg bg-white/95 text-ink-700 shadow-sm ring-1 ring-ink-200 disabled:opacity-40"
                  >
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </button>
                </span>
                {!video && !m.principal && (
                  <button
                    type="button"
                    onClick={() => definirPrincipale(i)}
                    aria-label="Définir comme image principale"
                    title="Définir comme image principale"
                    className="grid h-7 w-7 place-items-center rounded-lg bg-white/95 text-amber-600 shadow-sm ring-1 ring-ink-200 hover:bg-amber-50"
                  >
                    <StarIcon className="h-4 w-4" />
                  </button>
                )}
              </figcaption>
            </figure>
          );
        })}

        {envois.map((e) => (
          <div key={e.id} className="relative aspect-square overflow-hidden rounded-xl bg-ink-900 ring-2 ring-brand-200">
            {e.video ? (
              <video src={e.apercu} muted playsInline className="h-full w-full object-cover opacity-50" />
            ) : (
              <img src={e.apercu} alt="" className="h-full w-full object-cover opacity-50" />
            )}
            <div className="absolute inset-x-2 bottom-2">
              <div className="h-1.5 overflow-hidden rounded-full bg-white/40">
                <div className="h-full rounded-full bg-white transition-all" style={{ width: `${e.progression}%` }} />
              </div>
              <p className="mt-1 text-center text-[11px] font-semibold text-white tabular">
                Envoi… {e.progression}%
              </p>
            </div>
          </div>
        ))}

        {total < MAX_MEDIAS && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border border-ink-200 bg-white px-2 text-center text-ink-500 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
          >
            <CloudArrowUpIcon className="h-7 w-7" />
            <span className="text-[12px] font-semibold leading-tight">Ajouter des photos ou vidéos</span>
            <span className="text-[10.5px] leading-tight text-ink-400">ou glissez-les ici</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPT_MEDIAS}
        className="hidden"
        onChange={(e) => ajouterFichiers(e.target.files)}
      />
      <p className="mt-2 text-[11px] text-ink-400">
        Images JPG, PNG, WEBP ou GIF (8 Mo max) · Vidéos MP4, WEBM ou MOV (30 Mo max)
      </p>
    </div>
  );
}

GestionMedias.propTypes = {
  medias: PropTypes.array,
  setMedias: PropTypes.func.isRequired,
  onEnvoiChange: PropTypes.func,
};
