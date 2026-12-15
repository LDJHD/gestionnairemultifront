import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowDownTrayIcon,
  BanknotesIcon,
  CalendarDaysIcon,
  ChatBubbleLeftRightIcon,
  DocumentTextIcon,
  EnvelopeIcon,
  ExclamationTriangleIcon,
  PhoneIcon,
  PhotoIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { formaterDateHeure, formaterMontant, lienWhatsApp } from "@/utils/live";

function extensionDepuisMime(mime) {
  const valeur = String(mime || "").toLowerCase();
  if (valeur.includes("png")) return ".png";
  if (valeur.includes("webp")) return ".webp";
  if (valeur.includes("gif")) return ".gif";
  return ".jpg";
}

function LigneInfo({ icone: Icone, libelle, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-ink-50 text-ink-500 ring-1 ring-inset ring-ink-100">
        <Icone className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-wide text-ink-400 uppercase">{libelle}</p>
        <div className="mt-0.5 text-[13.5px] leading-snug break-words text-ink-800">{children}</div>
      </div>
    </div>
  );
}

/**
 * Modale d'aperçu d'une preuve de dépôt.
 * L'image est téléchargée avec le jeton Authorization puis affichée via un
 * blob local : le fichier privé n'est jamais exposé par une URL publique.
 */
export default function PreuveModal({
  depot,
  url,
  authToken,
  onClose,
  devise = "XOF",
  contexte = "admin",
}) {
  const [imageUrl, setImageUrl] = useState("");
  const [extension, setExtension] = useState(".jpg");
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");

  const fermer = useCallback(() => {
    if (typeof onClose === "function") onClose();
  }, [onClose]);

  useEffect(() => {
    if (!depot) return undefined;

    const surTouche = (e) => {
      if (e.key === "Escape") fermer();
    };
    document.addEventListener("keydown", surTouche);
    const precedent = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", surTouche);
      document.body.style.overflow = precedent;
    };
  }, [depot, fermer]);

  useEffect(() => {
    if (!depot || !url || !authToken) {
      setImageUrl("");
      setErreur("");
      setChargement(false);
      return undefined;
    }

    const controleur = new AbortController();
    let blobUrl = "";
    setImageUrl("");
    setErreur("");
    setChargement(true);

    fetch(url, {
      headers: { Authorization: `Bearer ${authToken}` },
      signal: controleur.signal,
    })
      .then(async (reponse) => {
        if (!reponse.ok) {
          const data = await reponse.json().catch(() => ({}));
          throw new Error(data.erreur || "Impossible de charger la preuve de dépôt.");
        }
        setExtension(extensionDepuisMime(reponse.headers.get("content-type")));
        return reponse.blob();
      })
      .then((blob) => {
        if (controleur.signal.aborted) return;
        blobUrl = URL.createObjectURL(blob);
        setImageUrl(blobUrl);
      })
      .catch((e) => {
        if (e.name === "AbortError") return;
        setErreur(e.message || "Impossible de charger la preuve de dépôt.");
      })
      .finally(() => {
        if (!controleur.signal.aborted) setChargement(false);
      });

    return () => {
      controleur.abort();
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [depot, url, authToken]);

  if (!depot) return null;

  const telecharger = () => {
    if (!imageUrl) return;
    const lien = document.createElement("a");
    lien.href = imageUrl;
    lien.download = `preuve-${depot.reference || depot.id}${extension}`;
    document.body.appendChild(lien);
    lien.click();
    lien.remove();
  };

  const whatsapp = contexte === "admin" ? lienWhatsApp(depot.whatsapp_complet) : null;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-ink-900/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preuve-live-titre"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) fermer();
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        {/* En-tête */}
        <div className="flex items-start justify-between gap-3 border-b border-ink-100 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
              <PhotoIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-wider text-brand-600 uppercase">
                Preuve de dépôt · {depot.reference || `LD-${depot.id}`}
              </p>
              <h2
                id="preuve-live-titre"
                className="truncate font-display text-[17px] font-extrabold text-ink-900"
              >
                {depot.client_nom || [depot.prenom, depot.nom].filter(Boolean).join(" ") || "Client"}
              </h2>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-ink-500">
                <span>{formaterDateHeure(depot.created_at)}</span>
                {depot.entreprise_nom ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{depot.entreprise_nom}</span>
                  </>
                ) : null}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={fermer}
            aria-label="Fermer l'aperçu"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-ink-400 transition hover:bg-ink-100 hover:text-ink-700"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Corps */}
        <div className="grid flex-1 overflow-y-auto md:grid-cols-[minmax(0,1.12fr)_minmax(290px,0.88fr)]">
          {/* Image */}
          <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 bg-ink-100/70 p-4 sm:p-6">
            {chargement ? (
              <div className="flex flex-col items-center gap-3 text-ink-500">
                <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
                <p className="text-[13px] font-medium">Chargement de la preuve…</p>
              </div>
            ) : erreur ? (
              <div className="flex max-w-sm flex-col items-center gap-2 rounded-2xl border border-rose-100 bg-rose-50 p-5 text-center">
                <ExclamationTriangleIcon className="h-7 w-7 text-rose-500" />
                <p className="text-[13px] font-semibold text-rose-700">{erreur}</p>
              </div>
            ) : imageUrl ? (
              <img
                src={imageUrl}
                alt={`Preuve de dépôt ${depot.reference || depot.id}`}
                className="max-h-[64vh] w-auto max-w-full rounded-xl border border-ink-200 bg-white object-contain shadow-sm"
              />
            ) : (
              <p className="text-[13px] text-ink-500">Aucune image disponible.</p>
            )}
          </div>

          {/* Détails */}
          <div className="flex flex-col gap-5 bg-white p-5 sm:p-6">
            <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
              <p className="text-[11px] font-semibold tracking-wide text-brand-700 uppercase">
                Montant envoyé
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold tracking-tight text-ink-900">
                {formaterMontant(depot.montant, devise)}
              </p>
              <p className="mt-1 text-[12px] text-ink-500">Statut : Preuve reçue</p>
            </div>

            <div className="grid gap-4">
              <LigneInfo icone={EnvelopeIcon} libelle="Email">
                <span className="break-all">{depot.email || "—"}</span>
              </LigneInfo>
              <LigneInfo icone={PhoneIcon} libelle="Numéro WhatsApp">
                <span className="inline-flex flex-wrap items-center gap-1.5">
                  {depot.whatsapp_drapeau ? <span aria-hidden="true">{depot.whatsapp_drapeau}</span> : null}
                  <span>{depot.whatsapp_affichage || depot.whatsapp_complet || "—"}</span>
                  {depot.whatsapp_pays_nom ? (
                    <span className="text-[12px] text-ink-400">· {depot.whatsapp_pays_nom}</span>
                  ) : null}
                </span>
              </LigneInfo>
              <LigneInfo icone={PhoneIcon} libelle="Numéro d'appel">
                <span className="inline-flex flex-wrap items-center gap-1.5">
                  {depot.appel_drapeau ? <span aria-hidden="true">{depot.appel_drapeau}</span> : null}
                  <span>{depot.appel_affichage || depot.appel_complet || "—"}</span>
                  {depot.appel_pays_nom ? (
                    <span className="text-[12px] text-ink-400">· {depot.appel_pays_nom}</span>
                  ) : null}
                </span>
              </LigneInfo>
              <LigneInfo icone={CalendarDaysIcon} libelle="Date du dépôt">
                {formaterDateHeure(depot.created_at)}
              </LigneInfo>
              <LigneInfo icone={DocumentTextIcon} libelle="Produit / raison / description">
                <p className="whitespace-pre-line rounded-xl border border-ink-100 bg-ink-50/70 p-3 text-[13px] leading-relaxed text-ink-700">
                  {depot.description || "—"}
                </p>
              </LigneInfo>
            </div>

            <div className="mt-auto flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                onClick={telecharger}
                disabled={!imageUrl || chargement}
                className="lg-btn-primary w-full"
              >
                <ArrowDownTrayIcon className="h-4 w-4" />
                Télécharger l'image
              </button>
              {whatsapp ? (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lg-btn-accent w-full"
                >
                  <ChatBubbleLeftRightIcon className="h-4 w-4" />
                  Contacter sur WhatsApp
                </a>
              ) : null}
              <p className="flex items-center justify-center gap-1.5 text-center text-[11.5px] text-ink-400">
                <BanknotesIcon className="h-3.5 w-3.5" />
                Vérifiez la preuve avant de valider le paiement.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

