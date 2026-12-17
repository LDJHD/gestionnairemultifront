import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import AuthPanel from "./AuthPanel";
import EspaceClient from "./EspaceClient";
import { LiveAuthLayout, LiveChargement, LiveEtat } from "./ui";
import {
  appelLive,
  effacerSessionLive,
  lireSessionLive,
  messageErreur,
  sauverSessionLive,
} from "@/utils/live";

export default function LiveClient() {
  const { token: tokenLien = "" } = useParams();
  const [chargement, setChargement] = useState(true);
  const [info, setInfo] = useState(null);
  const [erreurInfo, setErreurInfo] = useState("");
  const [session, setSession] = useState(null);
  const [messageSession, setMessageSession] = useState("");

  useEffect(() => {
    let actif = true;

    async function charger() {
      setChargement(true);
      setErreurInfo("");
      try {
        const data = await appelLive(tokenLien, "");
        if (!actif) return;
        setInfo(data);

        const sessionLocale = lireSessionLive(tokenLien);
        if (!sessionLocale?.token) {
          setSession(null);
          return;
        }

        try {
          const profil = await appelLive(tokenLien, "/moi", { authToken: sessionLocale.token });
          if (!actif) return;
          const prochaine = { token: sessionLocale.token, compte: profil.compte };
          sauverSessionLive(tokenLien, prochaine);
          setSession(prochaine);
        } catch (e) {
          if (!actif) return;
          effacerSessionLive(tokenLien);
          setSession(null);
          if (e?.statut === 401) {
            setMessageSession("Votre session a expiré. Veuillez vous reconnecter.");
          }
        }
      } catch (e) {
        if (!actif) return;
        setErreurInfo(
          e?.statut === 404
            ? "Ce lien Live est invalide ou a été désactivé. Vérifiez le lien partagé par l'entreprise."
            : messageErreur(e, "Impossible de charger cet espace Live pour le moment.")
        );
      } finally {
        if (actif) setChargement(false);
      }
    }

    charger();
    return () => {
      actif = false;
    };
  }, [tokenLien]);

  const gererConnexion = useCallback(
    (data) => {
      const prochaine = { token: data.token, compte: data.compte };
      sauverSessionLive(tokenLien, prochaine);
      setSession(prochaine);
      setMessageSession("");
    },
    [tokenLien]
  );

  const deconnecter = useCallback(() => {
    effacerSessionLive(tokenLien);
    setSession(null);
    setMessageSession("");
    toast.info("Vous êtes déconnecté.");
  }, [tokenLien]);

  const gererSessionExpiree = useCallback(
    (message) => {
      effacerSessionLive(tokenLien);
      setSession(null);
      setMessageSession(message || "Votre session a expiré. Veuillez vous reconnecter.");
      toast.warn(message || "Votre session a expiré. Veuillez vous reconnecter.");
    },
    [tokenLien]
  );

  if (chargement) {
    return (
      <>
        <ToastContainer position="top-right" autoClose={3500} />
        <LiveChargement texte="Chargement de l'espace Live…" />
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

  if (!session?.token) {
    return (
      <>
        <ToastContainer position="top-right" autoClose={3500} />
        <LiveAuthLayout info={info} tokenLien={tokenLien}>
          <AuthPanel
            tokenLien={tokenLien}
            info={info}
            onConnecte={gererConnexion}
            messageSession={messageSession}
          />
        </LiveAuthLayout>
      </>
    );
  }

  return (
    <>
      <ToastContainer position="top-right" autoClose={3500} />
      <EspaceClient
        tokenLien={tokenLien}
        info={info}
        compte={session.compte}
        authToken={session.token}
        onDeconnexion={deconnecter}
        onSessionExpiree={gererSessionExpiree}
      />
    </>
  );
}
