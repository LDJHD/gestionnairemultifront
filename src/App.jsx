import { Routes, Route, Navigate } from "react-router-dom";
import { Dashboard, Auth } from "@/layouts";
import './index.css';
import Detail from "./pages/dashboard/detail";
import Detailproduit from "./pages/dashboard/detailproduit";
import Detailvente from "./pages/dashboard/detailvente";
import Vendre from "./pages/dashboard/vendre";
import { SignUp } from "./pages/auth";
import { ResetPassword } from "./pages/auth/reset-password";
import Boutique from "./pages/boutique";
import BoutiqueInterne from "./pages/boutique/interne";
import WidgetView from "./pages/widget";import SuiviCommande from "./pages/boutique/suivi";
import PaiementRetour from "./pages/boutique/paiement-retour";
import LiveClient from "./pages/live";
import LiveResetPassword from "./pages/live/reset-password";
import ErrorBoundary from "@/components/ErrorBoundary";
import AssistantIA from "@/components/AssistantIA";
import ReminderAlarm from "@/components/ReminderAlarm";

/* Pages du back-office affichées hors du layout « Dashboard » (accès direct) :
   mêmes marges que l'espace gestion + prise en charge du mode sombre. */
const PageAutonome = ({ children }) => (
  <div className="lg-app min-h-screen">
    <main className="mx-auto max-w-8xl px-4 pb-16 sm:px-6 lg:px-8">{children}</main>
  </div>
);

function App() {
  return (
    <ErrorBoundary>
      <Routes>
      {/* Espace gestion (socle conservé) */}
      <Route path="/dashboard/*" element={<Dashboard />} />
      <Route path="/detail/*" element={<PageAutonome><Detail /></PageAutonome>} />
      <Route path="/operation" element={<PageAutonome><Vendre /></PageAutonome>} />
      <Route path="/detailproduit/*" element={<PageAutonome><Detailproduit /></PageAutonome>} />
      <Route path="/detailvente/*" element={<PageAutonome><Detailvente /></PageAutonome>} />
      <Route path="/auth/*" element={<Auth />} />
      <Route path="/auth/sign-up" element={<SignUp />} />
      <Route path="/auth/reinitialiser-mot-de-passe" element={<ResetPassword />} />

      {/* Espace client public — boutique en ligne (nouveaux modules) */}
      <Route path="/boutique/:slug" element={<Boutique />} />
      <Route path="/boutique/:slug/interne" element={<BoutiqueInterne />} />
      <Route path="/widget/:id" element={<WidgetView />} />
      <Route path="/commande/suivi" element={<SuiviCommande />} />
      <Route path="/paiement/retour" element={<PaiementRetour />} />

      {/* Application Live — lien personnalisé par entreprise (clients externes) */}
      <Route path="/live/:token/reinitialiser-mot-de-passe" element={<LiveResetPassword />} />
      <Route path="/live/:token" element={<LiveClient />} />

      <Route path="*" element={<Navigate to="/dashboard/home" replace />} />
      <Route path="/" element={<Navigate to="/auth/sign-in" replace />} />
      </Routes>
      <AssistantIA />
      <ReminderAlarm />
    </ErrorBoundary>
  );
}

export default App;
