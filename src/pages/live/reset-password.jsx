import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import { ArrowLeftIcon, CheckCircleIcon, KeyIcon } from "@heroicons/react/24/outline";
import PasswordInput from "@/components/live/PasswordInput";
import { LiveAuthLayout, LiveChargement, LiveEtat } from "./ui";
import { appelLive, messageErreur } from "@/utils/live";

export default function LiveResetPassword() {
  const { token: tokenLien = "" } = useParams();
  const [params] = useSearchParams();
  const tokenReset = params.get("token") || "";

  const [chargementInfo, setChargementInfo] = useState(true);
  const [info, setInfo] = useState(null);
  const [erreurInfo, setErreurInfo] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");
  const [reussi, setReussi] = useState(false);

  useEffect(() => {
    let actif = true;
    (async () => {
      try {
        const data = await appelLive(tokenLien, "");
        if (actif) setInfo(data);
      } catch (e) {
        if (actif) {
          setErreurInfo(
            e?.statut === 404
              ? "Ce lien Live est invalide ou a été désactivé."
              : messageErreur(e, "Impossible de charger cet espace Live.")
          );
        }
      } finally {
        if (actif) setChargementInfo(false);
      }
    })();
    return () => {
      actif = false;
    };
  }, [tokenLien]);

  const soumettre = async (e) => {
    e.preventDefault();
    setErreur("");

    if (!tokenReset) {
      setErreur("Le lien de réinitialisation est invalide ou incomplet.");
      return;
    }
    if (password.length < 6) {
      setErreur("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (password !== confirm) {
      setErreur("Les mots de passe ne correspondent pas.");
      return;
    }

    setChargement(true);
    try {
      const data = await appelLive(tokenLien, "/reinitialiser-mot-de-passe", {
        method: "POST",
        body: { token: tokenReset, password, confirmPassword: confirm },
      });
      setReussi(true);
      toast.success(data.message || "Mot de passe réinitialisé.");
    } catch (e) {
      setErreur(messageErreur(e, "Impossible de réinitialiser le mot de passe."));
    } finally {
      setChargement(false);
    }
  };

  if (chargementInfo) {
    return (
      <>
        <ToastContainer position="top-right" autoClose={3500} />
        <LiveChargement texte="Chargement..." />
      </>
    );
  }

  if (erreurInfo || !info) {
    return (
      <>
        <ToastContainer position="top-right" autoClose={3500} />
        <LiveEtat
          titre="Lien Live indisponible"
          message={erreurInfo || "Ce lien Live est introuvable."}
          action={
            <a href="/" className="lg-btn-primary">
              Retour à l'accueil
            </a>
          }
        />
      </>
    );
  }

  const nomEntreprise = info?.nom_entreprise || info?.entreprise?.nom || "cette entreprise";

  return (
    <>
      <ToastContainer position="top-right" autoClose={3500} />
      <LiveAuthLayout info={info} tokenLien={tokenLien}>
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold tracking-wider text-brand-700 uppercase ring-1 ring-inset ring-brand-100">
            Application Live
          </p>
          <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-ink-900 sm:text-[1.75rem]">
            Nouveau mot de passe
          </h2>
          <p className="mt-2 text-[13.5px] leading-relaxed text-ink-500">
            Choisissez un nouveau mot de passe pour votre compte Live chez{" "}
            <span className="font-semibold text-ink-700">{nomEntreprise}</span>.
          </p>

          {!tokenReset ? (
            <div className="mt-6 rounded-2xl border border-amber-100 bg-amber-50 p-5">
              <p className="text-[13px] leading-relaxed text-amber-800">
                Ce lien de réinitialisation est incomplet ou invalide. Demandez un nouveau lien depuis la page
                de connexion.
              </p>
              <Link to={`/live/${encodeURIComponent(tokenLien)}`} className="lg-btn-primary mt-4 w-full justify-center">
                <ArrowLeftIcon className="h-4 w-4" />
                Retour à la connexion
              </Link>
            </div>
          ) : reussi ? (
            <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-emerald-600 ring-1 ring-inset ring-emerald-100">
                  <CheckCircleIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-[15px] font-extrabold text-ink-900">
                    Mot de passe réinitialisé
                  </p>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-600">
                    Votre mot de passe a été mis à jour. Vous pouvez maintenant vous connecter à votre espace
                    Live.
                  </p>
                </div>
              </div>
              <Link
                to={`/live/${encodeURIComponent(tokenLien)}`}
                className="lg-btn-primary mt-5 w-full justify-center"
              >
                Se connecter
              </Link>
            </div>
          ) : (
            <form onSubmit={soumettre} className="mt-6 space-y-4">
              {erreur ? (
                <div
                  className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-[13px] leading-snug text-rose-700"
                  role="alert"
                >
                  {erreur}
                </div>
              ) : null}

              <PasswordInput
                id="live-reset-password"
                label="Nouveau mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
                aide="Au moins 6 caractères."
              />

              <PasswordInput
                id="live-reset-confirm"
                label="Confirmer le nouveau mot de passe"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                required
              />

              <button type="submit" disabled={chargement} className="lg-btn-primary w-full justify-center">
                <KeyIcon className="h-4 w-4" />
                {chargement ? "Enregistrement..." : "Réinitialiser le mot de passe"}
              </button>

              <Link
                to={`/live/${encodeURIComponent(tokenLien)}`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-ink-600 transition hover:bg-ink-100 hover:text-ink-900"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                Retour à la connexion
              </Link>
            </form>
          )}
        </div>
      </LiveAuthLayout>
    </>
  );
}
