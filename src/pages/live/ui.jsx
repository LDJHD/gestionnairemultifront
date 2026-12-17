import { SignalIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";
import PubliciteSlot from "@/components/publicite/PubliciteSlot";

export function MarqueLive({ info, compact = false }) {
  const nom = info?.nom_entreprise || info?.entreprise?.nom || "Votre entreprise";
  return (
    <div className={`flex items-center gap-3 ${compact ? "" : ""}`}>
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-gradient text-white shadow-glow">
        <SignalIcon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-bold tracking-[.14em] text-brand-700 uppercase">
          Application Live
        </p>
        <p className={`truncate font-display font-extrabold tracking-tight text-ink-900 ${compact ? "text-[16px]" : "text-[18px]"}`}>
          {nom}
        </p>
      </div>
    </div>
  );
}

/** Mise en page auth / réinitialisation : panneau marque + carte formulaire. */
export function LiveAuthLayout({ info, tokenLien, children }) {
  const nom = info?.nom_entreprise || info?.entreprise?.nom || "Votre entreprise";
  const sourcePublicites = tokenLien ? { type: "live", token: tokenLien } : null;
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-ink-50">
      <div
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-brand-200/40 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-0 top-1/3 h-96 w-96 rounded-full bg-accent-100/50 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-brand-100/60 blur-3xl"
        aria-hidden="true"
      />

      {/* Emplacement publicitaire — HAUT */}
      {sourcePublicites ? (
        <div className="relative z-10">
          <PubliciteSlot
            source={sourcePublicites}
            position="HAUT"
            conteneurClassName="max-w-6xl px-4 sm:px-6 lg:px-8"
          />
        </div>
      ) : null}

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-8 sm:px-6 lg:px-8">
        {/* Emplacement publicitaire — MILIEU */}
        {sourcePublicites ? (
          <PubliciteSlot
            source={sourcePublicites}
            position="MILIEU"
            conteneurClassName="max-w-6xl px-0"
          />
        ) : null}

        <div className="grid w-full overflow-hidden rounded-[1.75rem] border border-ink-200/80 bg-white shadow-lift lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          {/* Panneau marque */}
          <div className="relative hidden flex-col justify-between overflow-hidden bg-brand-deep p-10 text-white lg:flex">
            <div
              className="pointer-events-none absolute -top-20 -right-16 h-72 w-72 rounded-full bg-white/10 blur-2xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-16 left-10 h-64 w-64 rounded-full bg-brand-400/20 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15 text-white ring-1 ring-inset ring-white/20 backdrop-blur-sm">
                  <SignalIcon className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-[11px] font-bold tracking-[.16em] text-white/70 uppercase">
                    Application Live
                  </p>
                  <p className="font-display text-xl font-extrabold tracking-tight text-white">
                    {nom}
                  </p>
                </div>
              </div>

              <p className="mt-10 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[12px] font-semibold text-white/90 ring-1 ring-inset ring-white/15">
                <ShieldCheckIcon className="h-4 w-4" />
                Espace client sécurisé
              </p>
              <h1 className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-tight text-white xl:text-[2.1rem]">
                Déposez vos preuves de paiement en toute simplicité.
              </h1>
              <p className="mt-4 max-w-md text-[14px] leading-relaxed text-white/75">
                Cet espace est réservé aux clients de <span className="font-semibold text-white">{nom}</span>.
                Connectez-vous pour envoyer une preuve de dépôt et suivre l'historique de vos envois.
              </p>
            </div>

            <ul className="relative mt-10 space-y-3 text-[13px] text-white/85">
              {[
                "Compte personnel lié uniquement à ce lien.",
                "Envoi d'une preuve de dépôt avec image et montant.",
                "Historique consultable à tout moment, avec recherche et filtres.",
              ].map((texte) => (
                <li key={texte} className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-400/25 text-accent-200 ring-1 ring-inset ring-accent-300/30">
                    <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3" aria-hidden="true">
                      <path
                        fillRule="evenodd"
                        d="M16.704 5.29a1 1 0 010 1.415l-7.2 7.2a1 1 0 01-1.415 0l-3.2-3.2a1 1 0 111.414-1.414l2.493 2.492 6.493-6.492a1 1 0 011.415 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                  <span>{texte}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Formulaire */}
          <div className="flex min-w-0 flex-col justify-center p-5 sm:p-8 lg:p-10">
            <div className="mb-6 lg:hidden">
              <MarqueLive info={info} />
            </div>
            {children}
          </div>
        </div>
      </div>

      {/* Emplacement publicitaire — BAS */}
      {sourcePublicites ? (
        <div className="relative z-10">
          <PubliciteSlot
            source={sourcePublicites}
            position="BAS"
            conteneurClassName="max-w-6xl px-4 sm:px-6 lg:px-8"
          />
        </div>
      ) : null}

      <p className="relative px-4 pb-6 text-center text-[12px] text-ink-400">
        Espace Live sécurisé · {nom}
      </p>
    </div>
  );
}

/** Écran d'erreur / lien invalide. */
export function LiveEtat({ titre, message, action }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-50 p-6">
      <div className="w-full max-w-md rounded-3xl border border-ink-200/80 bg-white p-8 text-center shadow-lift">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-100">
          <SignalIcon className="h-7 w-7" />
        </span>
        <h1 className="mt-5 font-display text-xl font-extrabold text-ink-900">{titre}</h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-ink-500">{message}</p>
        {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
      </div>
    </div>
  );
}

export function LiveChargement({ texte = "Chargement de l'espace Live…" }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-50 p-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-brand-100 border-t-brand-600" />
        <p className="text-[13.5px] font-medium text-ink-500">{texte}</p>
      </div>
    </div>
  );
}
