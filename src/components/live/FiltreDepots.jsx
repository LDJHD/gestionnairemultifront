import { ArrowPathIcon, FunnelIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";

/**
 * Barre de recherche + filtres date/heure réutilisable (client et entreprise).
 * `filtres` est l'état du formulaire ; la requête est déclenchée par `onSubmit`.
 */
export default function FiltreDepots({
  filtres,
  onChange,
  onSubmit,
  onReset,
  chargement = false,
  placeholder = "Nom, email, téléphone, description, montant…",
  idPrefix = "filtre-live",
}) {
  const majChamp = (cle, valeur) => onChange({ ...filtres, [cle]: valeur });

  return (
    <form onSubmit={onSubmit} className="lg-card p-4 sm:p-5">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,190px)_minmax(0,190px)_auto] lg:items-end">
        <div className="lg-field">
          <label className="lg-label" htmlFor={`${idPrefix}-q`}>
            Rechercher
          </label>
          <div className="relative">
            <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3.5 h-[18px] w-[18px] -translate-y-1/2 text-ink-400" />
            <input
              id={`${idPrefix}-q`}
              type="search"
              className="lg-input pl-10"
              placeholder={placeholder}
              value={filtres.q}
              onChange={(e) => majChamp("q", e.target.value)}
              maxLength={191}
            />
          </div>
        </div>

        <div className="lg-field">
          <label className="lg-label" htmlFor={`${idPrefix}-debut`}>
            Du (date et heure)
          </label>
          <input
            id={`${idPrefix}-debut`}
            type="datetime-local"
            className="lg-input"
            value={filtres.date_debut}
            onChange={(e) => majChamp("date_debut", e.target.value)}
          />
        </div>

        <div className="lg-field">
          <label className="lg-label" htmlFor={`${idPrefix}-fin`}>
            Au (date et heure)
          </label>
          <input
            id={`${idPrefix}-fin`}
            type="datetime-local"
            className="lg-input"
            value={filtres.date_fin}
            onChange={(e) => majChamp("date_fin", e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2 sm:flex-row lg:flex-row">
          <button type="submit" disabled={chargement} className="lg-btn-primary w-full lg:w-auto">
            <FunnelIcon className="h-4 w-4" />
            Filtrer
          </button>
          <button
            type="button"
            onClick={onReset}
            disabled={chargement}
            className="lg-btn-neutral w-full lg:w-auto"
            title="Réinitialiser la recherche et les dates"
          >
            <ArrowPathIcon className="h-4 w-4" />
            Réinitialiser
          </button>
        </div>
      </div>
    </form>
  );
}
