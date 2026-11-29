import { useState } from "react";
import PropTypes from "prop-types";
import { createPortal } from "react-dom";
import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";
import { PlusIcon, XMarkIcon } from "@heroicons/react/24/outline";

/* ===========================================================================
   « LE GESTIONNAIRE » — MODALE PARTAGÉE
   Gabarit unique pour les 14 modales d'ajout / d'édition.
   Remplace le « + » de 24 px (qui ressemblait à un caractère parasite) et le
   crayon bleu de 16 px, par un vrai bouton d'action cohérent.

   La modale est PORTALISÉE vers document.body : elle ne peut plus être
   piégée sous le menu latéral (z-50) ni la barre supérieure (z-40),
   même si un ancêtre crée un contexte d'empilement.
   =========================================================================== */

export function AppModal({
  libelle,
  Icone = PlusIcon,
  Forme,
  taille = "md",
  declencheur = true,
  iconeSeul = false,
  propsForme = {},
  open: openContrôlé,
  onOpenChange,
}) {
  const [openInterne, setOpenInterne] = useState(false);
  // Mode contrôlé (parent) ou mode interne (défaut) — les pages « détail »
  // utilisent le mode interne via la valeur par défaut.
  const open = openContrôlé ?? openInterne;
  const setOpen = (v) => {
    setOpenInterne(v);
    if (typeof onOpenChange === "function") onOpenChange(v);
  };

  const fermer = () => {
    setOpen(false);
    // Rafraîchissement en temps réel si la page a enregistré une fonction
    // de rechargement (évite le reload complet de la page).
    if (typeof window.__lgRefresh === "function") {
      try { window.__lgRefresh(); } catch (e) { /* ignore */ }
      return;
    }
    // Comportement historique : recharge complète.
    window.location.reload();
  };

  const largeur =
    taille === "xl" ? "sm:max-w-5xl" : taille === "lg" ? "sm:max-w-3xl" : "sm:max-w-lg";

  return (
    <>
      {declencheur &&
        (iconeSeul ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={libelle}
            title={libelle}
            className="grid h-8 w-8 place-items-center rounded-lg text-ink-400 transition-colors hover:bg-brand-50 hover:text-brand-700"
          >
            <Icone className="h-[18px] w-[18px]" />
          </button>
        ) : (
          <button type="button" onClick={() => setOpen(true)} className="lg-btn-primary">
            <Icone className="h-4 w-4" />
            {libelle}
          </button>
        ))}

      {createPortal(
        <Dialog open={open} onClose={() => setOpen(false)} className="relative z-[90]">
          <DialogBackdrop
            transition
            className="fixed inset-0 bg-ink-900/50 backdrop-blur-sm transition-opacity duration-300 data-[closed]:opacity-0"
          />
          <div className="fixed inset-0 z-10 overflow-y-auto overscroll-contain">
            <div className="flex min-h-full items-end justify-center sm:items-center sm:p-4 md:p-5">
              <DialogPanel
                transition
                className={`relative w-full max-w-full transform overflow-hidden rounded-t-3xl bg-white text-left shadow-lift transition-all duration-300 data-[closed]:translate-y-8 data-[closed]:opacity-0 sm:my-8 sm:rounded-3xl sm:max-w-full ${largeur}`}
              >
                {/* Croix de fermeture */}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fermer la fenêtre"
                  className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-xl bg-white text-ink-500 shadow-xs ring-1 ring-inset ring-ink-200 transition-colors hover:bg-ink-100 hover:text-ink-900"
                >
                  <XMarkIcon strokeWidth={2.5} className="h-5 w-5" />
                </button>
                <div className="max-h-[94dvh] overflow-y-auto overscroll-contain p-4 pb-8 sm:p-6">
                  <Forme handleformclick={fermer} {...propsForme} />
                </div>
              </DialogPanel>
            </div>
          </div>
        </Dialog>,
        document.body
      )}
    </>
  );
}

AppModal.propTypes = {
  libelle: PropTypes.string,
  Icone: PropTypes.elementType,
  Forme: PropTypes.elementType.isRequired,
  taille: PropTypes.oneOf(["md", "lg", "xl"]),
  declencheur: PropTypes.bool,
  iconeSeul: PropTypes.bool,
  propsForme: PropTypes.object,
  open: PropTypes.bool,
  onOpenChange: PropTypes.func,
};

export default AppModal;
