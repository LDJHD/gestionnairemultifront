/**
 * Champ téléphone avec choix du pays (drapeau + nom + indicatif).
 * Le pays détermine l'indicatif international utilisé côté serveur.
 */
export default function PhoneField({
  id,
  label,
  pays,
  onPaysChange,
  numero,
  onNumeroChange,
  paysListe = [],
  required = true,
  disabled = false,
  placeholder = "Saisissez le numéro",
  autoComplete = "tel-national",
  aide,
}) {
  const paysSelectionne = paysListe.find((p) => p.code === pays) || paysListe.find((p) => p.code === "BJ");
  const idNumero = `${id}-numero`;
  const idPays = `${id}-pays`;

  return (
    <div className="lg-field">
      {label ? (
        <label className="lg-label" htmlFor={idNumero}>
          {label}
        </label>
      ) : null}
      <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
        <select
          id={idPays}
          aria-label={`Pays pour ${label || "le numéro"}`}
          className="lg-select sm:w-[185px] sm:shrink-0"
          value={pays}
          onChange={(e) => onPaysChange(e.target.value)}
          disabled={disabled || paysListe.length === 0}
          required={required}
        >
          {paysListe.map((p) => (
            <option key={p.code} value={p.code}>
              {p.drapeau} {p.nom} ({p.indicatif})
            </option>
          ))}
        </select>
        <input
          id={idNumero}
          type="tel"
          inputMode="tel"
          autoComplete={autoComplete}
          className="lg-input min-w-0 flex-1"
          value={numero}
          onChange={(e) => onNumeroChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          maxLength={24}
        />
      </div>
      <p className="mt-1.5 text-[12px] leading-snug text-ink-500">
        {aide ||
          (paysSelectionne
            ? `Indicatif ${paysSelectionne.indicatif} (${paysSelectionne.nom}) — saisissez le numéro sans l'indicatif.`
            : "Sélectionnez votre pays puis saisissez votre numéro.")}
      </p>
    </div>
  );
}
