import { useState } from "react";
import { toast } from "react-toastify";
import {
  ArrowLeftIcon,
  ArrowRightOnRectangleIcon,
  EnvelopeIcon,
  KeyIcon,
  UserPlusIcon,
} from "@heroicons/react/24/outline";
import PasswordInput from "@/components/live/PasswordInput";
import PhoneField from "@/components/live/PhoneField";
import { appelLive, messageErreur } from "@/utils/live";

const INSCRIPTION_VIDE = {
  nom: "",
  prenom: "",
  email: "",
  whatsapp_pays: "BJ",
  whatsapp_numero: "",
  password: "",
  confirmPassword: "",
};

export default function AuthPanel({ tokenLien, info, onConnecte, messageSession }) {
  const [mode, setMode] = useState("connexion"); // connexion | inscription | oubli
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState(messageSession || "");
  const [succesOubli, setSuccesOubli] = useState("");
  const [lienDev, setLienDev] = useState("");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [oubliEmail, setOubliEmail] = useState("");
  const [inscription, setInscription] = useState({
    ...INSCRIPTION_VIDE,
    whatsapp_pays: info?.pays_defaut || "BJ",
  });

  const nomEntreprise = info?.nom_entreprise || info?.entreprise?.nom || "cette entreprise";
  const paysListe = Array.isArray(info?.pays) ? info.pays : [];

  const aller = (prochainMode) => {
    setMode(prochainMode);
    setErreur("");
    setSuccesOubli("");
    setLienDev("");
  };

  const majInscription = (cle, valeur) => {
    setInscription((courant) => ({ ...courant, [cle]: valeur }));
  };

  const connecter = async (e) => {
    e.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      const data = await appelLive(tokenLien, "/connexion", {
        method: "POST",
        body: { email: loginEmail, password: loginPassword },
      });
      toast.success(data.message || "Connexion réussie.");
      onConnecte(data);
    } catch (err) {
      setErreur(messageErreur(err, "Impossible de vous connecter."));
    } finally {
      setChargement(false);
    }
  };

  const inscrire = async (e) => {
    e.preventDefault();
    setErreur("");
    if (inscription.password !== inscription.confirmPassword) {
      setErreur("Les mots de passe ne correspondent pas.");
      return;
    }
    setChargement(true);
    try {
      const data = await appelLive(tokenLien, "/inscription", {
        method: "POST",
        body: inscription,
      });
      toast.success(data.message || "Compte créé avec succès.");
      onConnecte(data);
    } catch (err) {
      setErreur(messageErreur(err, "Impossible de créer le compte."));
    } finally {
      setChargement(false);
    }
  };

  const demanderReinitialisation = async (e) => {
    e.preventDefault();
    setErreur("");
    setSuccesOubli("");
    setLienDev("");
    setChargement(true);
    try {
      const data = await appelLive(tokenLien, "/mot-de-passe-oublie", {
        method: "POST",
        body: { email: oubliEmail },
      });
      setSuccesOubli(data.message || "Si un compte existe pour cet email sur ce lien, un email a été envoyé.");
      if (import.meta.env.DEV && data.lien_dev) setLienDev(data.lien_dev);
    } catch (err) {
      setErreur(messageErreur(err, "Impossible d'envoyer la demande pour le moment."));
    } finally {
      setChargement(false);
    }
  };

  const titre =
    mode === "inscription"
      ? "Créer votre compte"
      : mode === "oubli"
        ? "Mot de passe oublié"
        : "Connexion à votre espace";
  const sousTitre =
    mode === "inscription"
      ? `Première visite sur ce lien ? Créez votre compte spécifique à ${nomEntreprise}.`
      : mode === "oubli"
        ? `Indiquez votre email : un lien de réinitialisation propre à ce lien Live vous sera envoyé.`
        : `Accédez à votre historique et envoyez une nouvelle preuve de dépôt pour ${nomEntreprise}.`;

  return (
    <div className="min-w-0">
      <p className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold tracking-wider text-brand-700 uppercase ring-1 ring-inset ring-brand-100">
        Application Live
      </p>
      <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-ink-900 sm:text-[1.75rem]">
        {titre}
      </h2>
      <p className="mt-2 text-[13.5px] leading-relaxed text-ink-500">{sousTitre}</p>

      {mode !== "oubli" ? (
        <div className="mt-6 grid grid-cols-2 gap-1 rounded-2xl bg-ink-100/80 p-1 ring-1 ring-inset ring-ink-200/80">
          <button
            type="button"
            onClick={() => aller("connexion")}
            className={`rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${
              mode === "connexion"
                ? "bg-white text-ink-900 shadow-sm ring-1 ring-inset ring-ink-200/80"
                : "text-ink-500 hover:text-ink-800"
            }`}
          >
            Connexion
          </button>
          <button
            type="button"
            onClick={() => aller("inscription")}
            className={`rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${
              mode === "inscription"
                ? "bg-white text-ink-900 shadow-sm ring-1 ring-inset ring-ink-200/80"
                : "text-ink-500 hover:text-ink-800"
            }`}
          >
            Créer un compte
          </button>
        </div>
      ) : null}

      {erreur ? (
        <div
          className="mt-5 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-[13px] leading-snug text-rose-700"
          role="alert"
        >
          {erreur}
        </div>
      ) : null}

      {mode === "connexion" ? (
        <form onSubmit={connecter} className="mt-6 space-y-4">
          <div className="lg-field">
            <label className="lg-label" htmlFor="live-login-email">
              Adresse email
            </label>
            <input
              id="live-login-email"
              type="email"
              className="lg-input"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="vous@exemple.com"
              autoComplete="email"
              required
            />
          </div>

          <PasswordInput
            id="live-login-password"
            label="Mot de passe"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => aller("oubli")}
              className="text-[13px] font-semibold text-brand-700 underline-offset-2 hover:text-brand-800 hover:underline"
            >
              Mot de passe oublié ?
            </button>
          </div>

          <button type="submit" disabled={chargement} className="lg-btn-primary w-full justify-center">
            <ArrowRightOnRectangleIcon className="h-4 w-4" />
            {chargement ? "Connexion..." : "Se connecter"}
          </button>

          <p className="text-center text-[12.5px] text-ink-500">
            Pas encore de compte sur ce lien ?{" "}
            <button
              type="button"
              onClick={() => aller("inscription")}
              className="font-semibold text-brand-700 underline-offset-2 hover:underline"
            >
              Créer un compte
            </button>
          </p>
        </form>
      ) : null}

      {mode === "inscription" ? (
        <form onSubmit={inscrire} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="lg-field">
              <label className="lg-label" htmlFor="live-reg-nom">
                Nom <span className="text-rose-500">*</span>
              </label>
              <input
                id="live-reg-nom"
                type="text"
                className="lg-input"
                value={inscription.nom}
                onChange={(e) => majInscription("nom", e.target.value)}
                placeholder="Votre nom"
                autoComplete="family-name"
                required
                maxLength={96}
              />
            </div>
            <div className="lg-field">
              <label className="lg-label" htmlFor="live-reg-prenom">
                Prénom
              </label>
              <input
                id="live-reg-prenom"
                type="text"
                className="lg-input"
                value={inscription.prenom}
                onChange={(e) => majInscription("prenom", e.target.value)}
                placeholder="Votre prénom"
                autoComplete="given-name"
                maxLength={96}
              />
            </div>
          </div>

          <PhoneField
            id="live-reg-whatsapp"
            label={<>Numéro WhatsApp <span className="text-rose-500">*</span></>}
            pays={inscription.whatsapp_pays}
            onPaysChange={(v) => majInscription("whatsapp_pays", v)}
            numero={inscription.whatsapp_numero}
            onNumeroChange={(v) => majInscription("whatsapp_numero", v)}
            paysListe={paysListe}
            required
            placeholder="Ex. 01 97 00 00 00"
            autoComplete="tel"
          />

          <div className="lg-field">
            <label className="lg-label" htmlFor="live-reg-email">
              Adresse email <span className="text-rose-500">*</span>
            </label>
            <input
              id="live-reg-email"
              type="email"
              className="lg-input"
              value={inscription.email}
              onChange={(e) => majInscription("email", e.target.value)}
              placeholder="vous@exemple.com"
              autoComplete="email"
              required
            />
          </div>

          <PasswordInput
            id="live-reg-password"
            label={<>Mot de passe <span className="text-rose-500">*</span></>}
            value={inscription.password}
            onChange={(e) => majInscription("password", e.target.value)}
            autoComplete="new-password"
            required
            aide="Au moins 6 caractères."
          />

          <PasswordInput
            id="live-reg-confirm"
            label={<>Confirmer le mot de passe <span className="text-rose-500">*</span></>}
            value={inscription.confirmPassword}
            onChange={(e) => majInscription("confirmPassword", e.target.value)}
            autoComplete="new-password"
            required
          />

          <p className="rounded-xl border border-ink-100 bg-ink-50/70 px-3.5 py-3 text-[12px] leading-relaxed text-ink-500">
            Votre compte est spécifique à ce lien Live. Il vous permet d'accéder uniquement à l'espace de{" "}
            <span className="font-semibold text-ink-700">{nomEntreprise}</span>.
          </p>

          <button type="submit" disabled={chargement} className="lg-btn-primary w-full justify-center">
            <UserPlusIcon className="h-4 w-4" />
            {chargement ? "Création du compte..." : "Créer mon compte"}
          </button>

          <p className="text-center text-[12.5px] text-ink-500">
            Déjà un compte ?{" "}
            <button
              type="button"
              onClick={() => aller("connexion")}
              className="font-semibold text-brand-700 underline-offset-2 hover:underline"
            >
              Se connecter
            </button>
          </p>
        </form>
      ) : null}

      {mode === "oubli" ? (
        <div className="mt-6">
          {succesOubli ? (
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-emerald-600 ring-1 ring-inset ring-emerald-100">
                  <EnvelopeIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-[15px] font-extrabold text-ink-900">Email envoyé</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-600">{succesOubli}</p>
                </div>
              </div>
              {lienDev ? (
                <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50 p-3">
                  <p className="text-[11px] font-bold tracking-wide text-amber-700 uppercase">
                    Lien de test (développement)
                  </p>
                  <a
                    href={lienDev}
                    className="mt-1 block break-all text-[12px] font-medium text-brand-700 underline underline-offset-2"
                  >
                    {lienDev}
                  </a>
                </div>
              ) : null}
              <button
                type="button"
                onClick={() => aller("connexion")}
                className="lg-btn-primary mt-4 w-full justify-center"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                Retour à la connexion
              </button>
            </div>
          ) : (
            <form onSubmit={demanderReinitialisation} className="space-y-4">
              <div className="lg-field">
                <label className="lg-label" htmlFor="live-forgot-email">
                  Adresse email
                </label>
                <input
                  id="live-forgot-email"
                  type="email"
                  className="lg-input"
                  value={oubliEmail}
                  onChange={(e) => setOubliEmail(e.target.value)}
                  placeholder="vous@exemple.com"
                  autoComplete="email"
                  required
                />
              </div>

              <button type="submit" disabled={chargement} className="lg-btn-primary w-full justify-center">
                <KeyIcon className="h-4 w-4" />
                {chargement ? "Envoi en cours..." : "Envoyer le lien de réinitialisation"}
              </button>

              <button
                type="button"
                onClick={() => aller("connexion")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-ink-600 transition hover:bg-ink-100 hover:text-ink-900"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                Retour à la connexion
              </button>
            </form>
          )}
        </div>
      ) : null}
    </div>
  );
}
