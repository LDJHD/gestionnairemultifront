import {
  HomeIcon,
  UserCircleIcon,
  InformationCircleIcon,
  ServerStackIcon,
  RectangleStackIcon,
  ShoppingCartIcon,
  TruckIcon,
  ArchiveBoxIcon,
  ChartBarIcon, // Statistique/Comptabilité
  CubeIcon, // Produit
  FolderIcon, // Catégorie
  ReceiptPercentIcon,
  Squares2X2Icon, // Vente
  InboxStackIcon, // Commandes en ligne
  ClipboardDocumentListIcon,
  BanknotesIcon, // Paiements
  Cog6ToothIcon, // Paramètres boutique
  MegaphoneIcon, // Diffusions WhatsApp
  QrCodeIcon,
  BellAlertIcon, // Rappels
  SignalIcon, // Live
} from "@heroicons/react/24/solid";

import { Home, Profile, Tables, Client } from "@/pages/dashboard";
import { SignIn, SignUp } from "@/pages/auth";
import Clients from "./pages/dashboard/client";
import Produit from "./pages/dashboard/produit";
import Stock from "./pages/dashboard/stock";
import Categorie from "./pages/dashboard/categorie";
import Fournisseur from "./pages/dashboard/fournisseur";
import Vente from "./pages/dashboard/vente";
import Vendre from "./pages/dashboard/vendre";
import Statistique from "./pages/dashboard/statistique";
import AuthGuard from "./pages/dashboard/authguard";
import Unit from "./pages/dashboard/unit";
import Notifications from "./pages/dashboard/notifications";
import User from "./pages/dashboard/user";
import CommandesEnLigne from "./pages/dashboard/commandes";
import CommandesInternes from "./pages/dashboard/commandesInternes";
import Livraisons from "./pages/dashboard/livraisons";
import Paiements from "./pages/dashboard/paiements";
import Portefeuille from "./pages/dashboard/portefeuille";
import Widgets from "./pages/dashboard/widgets";
import ParametresBoutique from "./pages/dashboard/parametres";
import Diffusions from "./pages/dashboard/diffusions";
import Rappels from "./pages/dashboard/rappels";
import Avoirs from "./pages/dashboard/avoirs";
import SuperAdmin from "./pages/dashboard/superadmin";
import Live from "./pages/dashboard/live";
import Publicites from "./pages/dashboard/publicites";

const icon = {
  className: "w-5 h-5 text-inherit",
};
const notificationsCount = parseInt(localStorage.getItem("notificationsCount"), 10) || 0;

export const routes = [
  {
    layout: "dashboard",
    pages: [
      {
        icon: <HomeIcon {...icon} />,
        name: "Dashboard",
        path: "/home",
        element: <Home />,
      },
      {
        icon: <ShoppingCartIcon {...icon} />,
        name: "Opération de Vente",
        path: "/operation",
        element: <Vendre />,
      },
      // ─── Boutique en ligne (nouveaux modules — socle conservé) ───
      {
        icon: <InboxStackIcon {...icon} />,
        name: "Commandes en ligne",
        path: "/commandes",
        element: <CommandesEnLigne />,
      },
      {
        icon: <ClipboardDocumentListIcon {...icon} />,
        name: "Commandes internes",
        path: "/commandes-internes",
        element: <CommandesInternes />,
      },
      {
        icon: <TruckIcon {...icon} />,
        name: "Livraisons",
        path: "/livraisons",
        element: <Livraisons />,
      },
      {
        icon: <BanknotesIcon {...icon} />,
        name: "Paiements",
        path: "/paiements",
        element: <Paiements />,
      },
      {
        icon: <BanknotesIcon {...icon} />,
        name: "Portefeuille",
        path: "/portefeuille",
        element: <Portefeuille />,
      },
      {
        icon: <MegaphoneIcon {...icon} />,
        name: "Diffusions",
        path: "/diffusions",
        element: <Diffusions />,
      },
      {
        icon: <SignalIcon {...icon} />,
        name: "Live",
        path: "/live",
        element: <Live />,
      },
      {
        icon: <MegaphoneIcon {...icon} />,
        name: "Publicités",
        path: "/publicites",
        element: <Publicites />,
      },
      {
        icon: <QrCodeIcon {...icon} />,
        name: "Widgets",
        path: "/widgets",
        element: <Widgets />,
      },
      {
        icon: <Cog6ToothIcon {...icon} />,
        name: "Paramètres boutique",
        path: "/parametres",
        element: <ParametresBoutique />,
      },
      // ─── Gestion (socle conservé) ───
      {
        icon: <UserCircleIcon {...icon} />,
        name: "Client",
        path: "/client",
        element: <Clients />,
      },
      {
        icon: <CubeIcon {...icon} />,
        name: "Produit",
        path: "/produit",
        element: <Produit />,
      },
      {
        icon: <FolderIcon {...icon} />,
        name: "Catégorie",
        path: "/categorie",
        element: <Categorie />,
      },
      {
        icon: <Squares2X2Icon {...icon} />,
        name: "Unité",
        path: "/unite",
        element: <Unit />,
      },
      {
        icon: <ArchiveBoxIcon {...icon} />,
        name: "Stock",
        path: "/stock",
        element: <Stock />,
      },
      {
        icon: <ChartBarIcon {...icon} />,
        name: "Statistique/Comptabilité",
        path: "/statistique",
        element: <Statistique />,
      },
      {
        icon: <ReceiptPercentIcon {...icon} />,
        name: "Ventes",
        path: "/vente",
        element: <Vente />,
      },
      {
        icon: <ReceiptPercentIcon {...icon} />,
        name: "Avoirs",
        path: "/avoirs",
        element: <Avoirs />,
      },
      {
        icon: <TruckIcon {...icon} />,
        name: "Fournisseur",
        path: "/fournisseur",
        element: <Fournisseur />,
      },
      {
        icon: <BellAlertIcon {...icon} />,
        name: "Rappels",
        path: "/rappels",
        element: <Rappels />,
      },
      {
        icon: <InformationCircleIcon {...icon} />,
        name: `Notifications (${notificationsCount})`,
        path: "/notifications",
        element: <Notifications />,
      },
      {
        icon: <UserCircleIcon {...icon} />,
        name: "Utilisateurs",
        path: "/Utilisateurs",
        element: <User />,
      },
      // ─── Super Admin (visible uniquement aux super admins) ───
      {
        icon: <ServerStackIcon {...icon} />,
        name: "Gérer les entreprises",
        path: "/superadmin",
        element: <SuperAdmin />,
        superAdminOnly: true,
      },
      {
        icon: <UserCircleIcon {...icon} />,
        name: "Mon profil",
        path: "/profile",
        element: <Profile />,
      },
    ],
  },
  {
    title: "auth pages",
    layout: "auth",
    pages: [
      {
        icon: <ServerStackIcon {...icon} />,
        name: "Option-Utilisateurs",
        path: "/sign-in",
        element: (
          <AuthGuard>
            <SignIn />
          </AuthGuard>
        ),
      },
      {
        icon: <RectangleStackIcon {...icon} />,
        name: "Inscription utilisateur",
        path: "/sign-up",
        element: (
          <AuthGuard>
            <SignUp />
          </AuthGuard>
        ),
      },
    ],
  },
];

export default routes;
