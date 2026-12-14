/* ===========================================================================
 * « LE GESTIONNAIRE » — MODÈLE SOURCING B2B PREMIUM
 * ---------------------------------------------------------------------------
 * Nouveau modèle de boutique en ligne (template_boutique = "alibaba").
 * Univers original : indigo profond #241b4d, terracotta #c96a2b, sable
 * #f6f4ef. En-tête de sourcing, barre de catégories, hero « marché en ligne »,
 * cartes fournisseur/produit denses et pied de page marketplace.
 * Aucune couleur ni typographie d'une marque tierce.
 *
 * Ce fichier ne contient QUE de la présentation. Le panier, le stock, le
 * checkout et la confirmation restent gérés par index.jsx.
 * =========================================================================== */

import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BanknotesIcon,
  CheckBadgeIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CreditCardIcon,
  GlobeAltIcon,
  ChatBubbleLeftRightIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  PlusIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  SparklesIcon,
  TagIcon,
  TruckIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { annonces, fmt, TuileVisuel } from "./ui";

/* ---------------------------------------------------------------------------
 * Palette & typographie
 * ------------------------------------------------------------------------- */
const ORANGE = "#c96a2b";
const ORANGE_DEEP = "#a94f18";
const ORANGE_SOFT = "#fbeee4";
const DARK = "#1c1633";
const TEXT = "#241f33";
const MUTED = "#6f6a7d";
const LINE = "#e6e2da";
const BG = "#f6f4ef";
const BLUE = "#4f46e5";
const GOLD = "#e0a93b";
const SANS = "'Inter', 'Segoe UI', system-ui, -apple-system, Roboto, Arial, sans-serif";

const eyebrow = {
  fontFamily: SANS,
  fontSize: 10,
  fontWeight: 800,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
  color: ORANGE,
};

function fenetrePages(page, nbPages) {
  if (nbPages <= 7) return Array.from({ length: nbPages }, (_, i) => i + 1);
  const nums = new Set([1, nbPages, page, page - 1, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((n) => nums.add(n));
  if (page >= nbPages - 2) [nbPages - 3, nbPages - 2, nbPages - 1].forEach((n) => nums.add(n));
  const tri = [...nums].filter((n) => n >= 1 && n <= nbPages).sort((a, b) => a - b);
  const out = [];
  tri.forEach((n, i) => {
    if (i && n - tri[i - 1] > 1) out.push("…");
    out.push(n);
  });
  return out;
}

/* ---------------------------------------------------------------------------
 * 1. BANDEAU D'ANNONCE
 * ------------------------------------------------------------------------- */
export function AlibabaBandeau({ activite, vitrine, paiements }) {
  const liste = annonces({ vitrine, paiements, activite });
  return (
    <div style={{ backgroundColor: "#fff", borderBottom: `1px solid ${LINE}` }}>
      <div className="mx-auto flex max-w-[1400px] items-center gap-5 overflow-hidden px-4 py-2 sm:px-6">
        {liste.slice(0, 3).map(({ Icone, texte }, i) => (
          <span
            key={texte}
            className={`flex flex-none items-center gap-1.5 ${i > 0 ? "hidden sm:flex" : ""}`}
            style={{ fontFamily: SANS, fontSize: 11.5, color: i === 0 ? ORANGE_DEEP : MUTED, fontWeight: i === 0 ? 700 : 500 }}
          >
            <Icone style={{ width: 13, height: 13, flex: "none", color: i === 0 ? ORANGE : "#9a9a9a" }} />
            {texte}
          </span>
        ))}
        <span className="ml-auto hidden flex-none items-center gap-4 md:flex">
          <Link to="/commande/suivi" style={{ fontFamily: SANS, fontSize: 11.5, color: MUTED }} className="transition-colors hover:text-[#a94f18]">
            Suivi de commande
          </Link>
          <Link to="/auth/sign-in" style={{ fontFamily: SANS, fontSize: 11.5, color: MUTED }} className="transition-colors hover:text-[#a94f18]">
            Espace gestionnaire
          </Link>
        </span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * 2. EN-TÊTE
 * ------------------------------------------------------------------------- */
export function AlibabaHeader({
  activite,
  localisation,
  recherche,
  setRecherche,
  nombreArticles,
  onOuvrirPanier,
  categories = [],
  categorieFiltre,
  setCategorieFiltre,
}) {
  const nom = activite?.nom || "Boutique";
  const initiale = String(nom).trim().charAt(0).toUpperCase() || "B";
  const cats = (categories || []).filter((c) => c.nom !== "Tous");
  const avecRail = cats.length > 0 && typeof setCategorieFiltre === "function";
  const choisir = (nomCat) => {
    setCategorieFiltre?.(nomCat);
    document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header style={{ backgroundColor: "#fff" }}>
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="flex items-center gap-4 py-3 sm:py-4">
          {/* Logo */}
          <Link to={`/boutique/${activite?.slug || ""}`} className="group flex flex-none items-center gap-2.5">
            <span
              className="grid h-10 w-10 flex-none place-items-center rounded-lg transition-transform duration-300 group-hover:-rotate-3"
              style={{ backgroundColor: ORANGE, color: "#fff", fontFamily: SANS, fontSize: 20, fontWeight: 900 }}
            >
              {initiale}
            </span>
            <span className="min-w-0">
              <span className="block max-w-[170px] truncate" style={{ fontFamily: SANS, color: DARK, fontSize: 17, fontWeight: 900, lineHeight: 1.1, letterSpacing: "-0.02em" }}>
                {nom}
              </span>
              <span className="block" style={{ fontFamily: SANS, color: ORANGE, fontSize: 8.5, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase" }}>
                {localisation?.ville ? `Marché · ${localisation.ville}` : "Marché en ligne"}
              </span>
            </span>
          </Link>

          {/* Recherche */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="hidden flex-1 items-stretch overflow-hidden rounded-full border-2 md:flex"
            style={{ borderColor: ORANGE }}
            role="search"
          >
            {cats.length > 0 && (
              <div className="relative hidden flex-none lg:block">
                <select
                  aria-label="Catégorie de recherche"
                  value={categorieFiltre && categorieFiltre !== "Tous" ? categorieFiltre : "Tous"}
                  onChange={(e) => setCategorieFiltre?.(e.target.value)}
                  className="h-full appearance-none border-r py-2 pr-7 pl-4 outline-none"
                  style={{ fontFamily: SANS, fontSize: 11.5, color: TEXT, borderColor: LINE, backgroundColor: "#fff", maxWidth: 145 }}
                >
                  <option value="Tous">Tous les produits</option>
                  {cats.map((c) => (
                    <option key={c.nom} value={c.nom}>
                      {c.nom}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-1.5 -translate-y-1/2" style={{ width: 14, height: 14, color: MUTED }} />
              </div>
            )}
            <input
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher un produit, une catégorie…"
              aria-label="Rechercher un article"
              className="min-w-0 flex-1 px-4 py-2.5 outline-none"
              style={{ fontFamily: SANS, fontSize: 13, color: TEXT }}
            />
            <button
              type="submit"
              className="flex flex-none items-center gap-1.5 px-6 transition-colors hover:brightness-95"
              style={{ backgroundColor: ORANGE, color: "#fff", fontFamily: SANS, fontSize: 12.5, fontWeight: 800 }}
            >
              <MagnifyingGlassIcon style={{ width: 17, height: 17 }} />
              Rechercher
            </button>
          </form>

          {/* Actions */}
          <div className="ml-auto flex flex-none items-center gap-1 sm:gap-2">
            <Link
              to="/auth/sign-in"
              className="hidden items-center gap-1.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-[#f7f7f7] sm:flex"
              style={{ color: TEXT }}
            >
              <UserIcon style={{ width: 20, height: 20 }} />
              <span style={{ fontFamily: SANS, fontSize: 12, fontWeight: 600 }}>Compte</span>
            </Link>
            <button
              type="button"
              onClick={onOuvrirPanier}
              aria-label="Ouvrir le panier"
              className="relative flex items-center gap-1.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-[#f7f7f7]"
              style={{ color: TEXT }}
            >
              <span className="relative">
                <ShoppingCartIcon style={{ width: 22, height: 22 }} />
                {nombreArticles > 0 && (
                  <span
                    className="absolute -top-2 -right-2 grid h-[17px] min-w-[17px] place-items-center rounded-full px-1 tabular"
                    style={{ backgroundColor: ORANGE, color: "#fff", fontFamily: SANS, fontSize: 10, fontWeight: 800 }}
                  >
                    {nombreArticles}
                  </span>
                )}
              </span>
              <span className="hidden sm:inline" style={{ fontFamily: SANS, fontSize: 12, fontWeight: 700 }}>
                Panier
              </span>
            </button>
          </div>
        </div>

        {/* Recherche mobile */}
        <div className="pb-3 md:hidden">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="flex items-stretch overflow-hidden rounded-full border-2"
            style={{ borderColor: ORANGE }}
            role="search"
          >
            <input
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher un produit…"
              aria-label="Rechercher un article"
              className="min-w-0 flex-1 px-4 py-2.5 outline-none"
              style={{ fontFamily: SANS, fontSize: 14, color: TEXT }}
            />
            <button type="submit" aria-label="Rechercher" className="grid flex-none place-items-center px-4" style={{ backgroundColor: ORANGE, color: "#fff" }}>
              <MagnifyingGlassIcon style={{ width: 18, height: 18 }} />
            </button>
          </form>
        </div>
      </div>

      {/* Barre de catégories */}
      {avecRail && (
        <div style={{ borderTop: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}` }}>
          <div className="mx-auto flex max-w-[1400px] items-center gap-1 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-6">
            <button
              type="button"
              onClick={() => choisir("Tous")}
              className="flex flex-none items-center gap-1.5 rounded-md px-3 py-2"
              style={{ backgroundColor: ORANGE_SOFT, color: ORANGE_DEEP, fontFamily: SANS, fontSize: 12, fontWeight: 800 }}
            >
              <TagIcon style={{ width: 15, height: 15 }} />
              Toutes les catégories
            </button>
            {categories.slice(0, 9).map((cat) => {
              const actif = categorieFiltre === cat.nom;
              return (
                <button
                  key={cat.nom}
                  type="button"
                  onClick={() => choisir(cat.nom)}
                  aria-pressed={actif}
                  className="flex flex-none items-center gap-1 rounded-md px-3 py-2 whitespace-nowrap transition-colors hover:text-[#a94f18]"
                  style={{
                    fontFamily: SANS,
                    fontSize: 12,
                    fontWeight: actif ? 800 : 500,
                    color: actif ? ORANGE : TEXT,
                  }}
                >
                  {cat.nom}
                </button>
              );
            })}
            <Link
              to="/commande/suivi"
              className="ml-auto hidden flex-none items-center gap-1 rounded-md px-3 py-2 lg:flex"
              style={{ fontFamily: SANS, fontSize: 12, fontWeight: 600, color: BLUE }}
            >
              Suivi de commande
              <ArrowRightIcon style={{ width: 12, height: 12 }} />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

/* ---------------------------------------------------------------------------
 * 3. HERO / MARCHÉ
 * ------------------------------------------------------------------------- */
export function AlibabaHero({ data, api, categories = [], categorieFiltre, setCategorieFiltre, heroFond = 1 }) {
  const { activite, vitrine, localisation, produits = [] } = data;
  const seuil = Number(vitrine?.livraison_gratuite_des || 0);
  const sombre = !!heroFond;
  const avecImage = produits.filter((p) => p.image);
  const bases = [...avecImage, ...produits.filter((p) => !p.image)];
  const visuel = bases[0] || { nom: activite?.nom || "Collection", categorie: "" };
  const liste = (categories || []).filter((c) => c.nom !== "Tous");

  const choisir = (nomCat) => {
    setCategorieFiltre?.(nomCat);
    document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section style={{ backgroundColor: BG }}>
      <div className="mx-auto max-w-[1400px] px-4 pt-4 sm:px-6">
        <div className="grid gap-3 lg:grid-cols-[236px_1fr]">
          {/* Colonne catégories */}
          {liste.length > 0 && (
            <aside className="hidden overflow-hidden rounded-lg border bg-white lg:block" style={{ borderColor: LINE }}>
              <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: `1px solid ${LINE}` }}>
                <span style={{ fontFamily: SANS, fontSize: 13, fontWeight: 800, color: TEXT }}>Toutes les catégories</span>
                <TagIcon style={{ width: 16, height: 16, color: ORANGE }} />
              </div>
              <ul className="py-1.5">
                {liste.slice(0, 10).map((cat) => {
                  const actif = categorieFiltre === cat.nom;
                  return (
                    <li key={cat.nom}>
                      <button
                        type="button"
                        onClick={() => choisir(cat.nom)}
                        className="flex w-full items-center justify-between gap-2 px-4 py-2 text-left transition-colors"
                        style={{
                          fontFamily: SANS,
                          fontSize: 12,
                          fontWeight: actif ? 800 : 500,
                          color: actif ? ORANGE : TEXT,
                          backgroundColor: actif ? ORANGE_SOFT : "transparent",
                        }}
                      >
                        <span className="min-w-0 truncate">{cat.nom}</span>
                        <span style={{ fontSize: 10.5, color: MUTED }}>{cat.n}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="px-4 py-3" style={{ borderTop: `1px solid ${LINE}` }}>
                <button
                  type="button"
                  onClick={() => choisir("Tous")}
                  className="flex w-full items-center justify-center gap-1.5 rounded-md py-2 transition-colors"
                  style={{ backgroundColor: ORANGE_SOFT, color: ORANGE_DEEP, fontFamily: SANS, fontSize: 11.5, fontWeight: 800 }}
                >
                  Voir tout
                  <ArrowRightIcon style={{ width: 13, height: 13 }} />
                </button>
              </div>
            </aside>
          )}

          {/* Bannière */}
          <div
            className={`relative overflow-hidden rounded-lg ${liste.length ? "" : "lg:col-span-2"}`}
            style={{
              background: sombre
                ? "linear-gradient(112deg, #241b4d 0%, #39266f 46%, #5a3d95 100%)"
                : "linear-gradient(112deg, #f3eee5 0%, #faf7f1 48%, #eee4d5 100%)",
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{ backgroundImage: sombre
                ? "radial-gradient(circle at 84% 12%, rgba(255,255,255,0.3), transparent 42%), radial-gradient(circle at 8% 96%, rgba(255,255,255,0.14), transparent 45%)"
                : "radial-gradient(circle at 84% 12%, rgba(201,106,43,0.16), transparent 42%), radial-gradient(circle at 8% 96%, rgba(36,27,77,0.08), transparent 45%)" }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -bottom-16 h-56 w-56 rounded-full"
              style={{ border: `1px solid ${sombre ? "rgba(255,255,255,0.24)" : "rgba(36,27,77,0.14)"}` }}
            />
            <div className="relative grid gap-6 p-6 sm:p-9 lg:grid-cols-[1.12fr_0.88fr] lg:items-center">
              <div className="min-w-0 self-center">
                <p className="inline-flex items-center gap-1.5 rounded-full px-3 py-1" style={{ backgroundColor: sombre ? "rgba(255,255,255,0.18)" : "rgba(201,106,43,0.12)", fontFamily: SANS, fontSize: 10, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: sombre ? "#fff" : ORANGE_DEEP }}>
                  <GlobeAltIcon style={{ width: 13, height: 13 }} />
                  Marché en ligne{localisation?.ville ? ` · ${localisation.ville}` : ""}
                </p>
                <h1 className="mt-4" style={{ fontFamily: SANS, color: sombre ? "#fff" : DARK, fontSize: "clamp(1.8rem, 4.2vw, 3.4rem)", fontWeight: 900, lineHeight: 1.02, letterSpacing: "-0.035em", overflowWrap: "break-word" }}>
                  {activite?.nom}
                </h1>
                <p className="mt-3 max-w-lg" style={{ fontFamily: SANS, color: sombre ? "rgba(255,255,255,0.9)" : MUTED, fontSize: 13.5, lineHeight: 1.65 }}>
                  Le meilleur du sourcing local : {produits.length || "des centaines d'"} article{produits.length > 1 ? "s" : ""} vérifiés,
                  des prix de gros et une livraison maîtrisée.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  <a
                    href="#catalogue"
                    className="inline-flex items-center gap-1.5 rounded-full px-6 py-3 transition-transform duration-200 hover:-translate-y-0.5"
                    style={{ backgroundColor: sombre ? "#fff" : DARK, color: sombre ? ORANGE_DEEP : "#fff", fontFamily: SANS, fontSize: 13, fontWeight: 800 }}
                  >
                    Explorer le marché
                    <ArrowRightIcon style={{ width: 16, height: 16 }} />
                  </a>
                  <Link
                    to="/commande/suivi"
                    className="inline-flex items-center gap-1.5 rounded-full px-6 py-3 transition-colors hover:bg-black/5"
                    style={{ border: `1px solid ${sombre ? "rgba(255,255,255,0.6)" : "rgba(36,27,77,0.3)"}`, color: sombre ? "#fff" : DARK, fontFamily: SANS, fontSize: 13, fontWeight: 700 }}
                  >
                    Suivre ma commande
                  </Link>
                </div>

                <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2">
                  {[
                    { Icone: CheckBadgeIcon, texte: "Articles vérifiés" },
                    { Icone: TruckIcon, texte: vitrine?.livraison_active ? "Livraison suivie" : "Retrait en boutique" },
                    { Icone: ShieldCheckIcon, texte: "Paiement protégé" },
                  ].map(({ Icone, texte }) => (
                    <span key={texte} className="flex items-center gap-1.5" style={{ fontFamily: SANS, color: sombre ? "#fff" : TEXT, fontSize: 11, fontWeight: 600 }}>
                      <Icone style={{ width: 14, height: 14 }} />
                      {texte}
                    </span>
                  ))}
                </div>
              </div>

              {/* Collage produit */}
              <div className="relative hidden h-[280px] self-center sm:block">
                <div
                  className="absolute top-0 left-1/2 h-[205px] w-[180px] -translate-x-1/2 rotate-2 overflow-hidden rounded-xl bg-white p-1.5"
                  style={{ boxShadow: "0 34px 70px -34px rgba(120,47,0,0.7)" }}
                >
                  <TuileVisuel produit={bases[0] || visuel} api={api} className="h-full w-full rounded-lg" taille="grande" />
                </div>
                <div
                  className="absolute right-0 bottom-0 h-[135px] w-[130px] rotate-6 overflow-hidden rounded-xl bg-white p-1.5"
                  style={{ boxShadow: "0 28px 50px -28px rgba(120,47,0,0.65)" }}
                >
                  <TuileVisuel produit={bases[1] || visuel} api={api} className="h-full w-full rounded-lg" />
                </div>
                <div
                  className="absolute bottom-3 left-0 h-[120px] w-[120px] -rotate-6 overflow-hidden rounded-xl bg-white p-1.5"
                  style={{ boxShadow: "0 28px 50px -28px rgba(120,47,0,0.65)" }}
                >
                  <TuileVisuel produit={bases[2] || visuel} api={api} className="h-full w-full rounded-lg" />
                </div>
                <span
                  className="absolute top-2 right-0 rounded-lg px-3 py-2"
                  style={{ backgroundColor: "#fff", color: DARK, fontFamily: SANS, fontSize: 10.5, fontWeight: 800, boxShadow: "0 16px 32px -16px rgba(80,30,0,0.55)" }}
                >
                  {seuil > 0 ? `Livraison offerte dès ${fmt(seuil)}` : "Prix de gros garantis"}
                </span>
              </div>
            </div>

            {/* Bande de chiffres */}
            <div className="relative grid grid-cols-3 gap-2 border-t px-5 py-3 sm:px-8" style={{ borderColor: sombre ? "rgba(255,255,255,0.24)" : "rgba(36,27,77,0.14)", backgroundColor: sombre ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.5)" }}>
              {[
                { v: produits.length || "—", l: "Références" },
                { v: (vitrine?.zones || []).length || "—", l: "Zones livrées" },
                { v: vitrine?.livraison_active ? "24–72h" : "Retrait", l: "Délai" },
              ].map((s) => (
                <div key={s.l}>
                  <p style={{ fontFamily: SANS, color: sombre ? "#fff" : DARK, fontSize: 17, fontWeight: 900, lineHeight: 1 }}>{s.v}</p>
                  <p className="mt-1" style={{ fontFamily: SANS, color: sombre ? "rgba(255,255,255,0.78)" : MUTED, fontSize: 9.5, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" }}>
                    {s.l}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * 4. RÉASSURANCE
 * ------------------------------------------------------------------------- */
export function AlibabaTrust({ items }) {
  return (
    <section style={{ backgroundColor: BG }}>
      <div className="mx-auto grid max-w-[1400px] gap-3 px-4 pt-3 pb-2 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {items.map(({ Icone, titre, texte }) => (
          <div key={titre} className="flex items-start gap-3 rounded-lg border bg-white px-4 py-3.5" style={{ borderColor: LINE }}>
            <span className="grid h-9 w-9 flex-none place-items-center rounded-full" style={{ backgroundColor: ORANGE_SOFT, color: ORANGE }}>
              <Icone style={{ width: 18, height: 18 }} />
            </span>
            <span className="min-w-0">
              <span className="block" style={{ fontFamily: SANS, color: TEXT, fontSize: 12.5, fontWeight: 800 }}>
                {titre}
              </span>
              <span className="mt-0.5 block" style={{ fontFamily: SANS, color: MUTED, fontSize: 11.5, lineHeight: 1.4 }}>
                {texte}
              </span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * 5. BANDEAU FOURNISSEUR
 * ------------------------------------------------------------------------- */
export function AlibabaPromo({ vitrine, seuil }) {
  return (
    <section style={{ backgroundColor: BG }}>
      <div className="mx-auto max-w-[1400px] px-4 py-3 sm:px-6">
        <div className="flex flex-col gap-4 overflow-hidden rounded-lg bg-white p-5 sm:flex-row sm:items-center sm:justify-between" style={{ border: `1px solid ${LINE}` }}>
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 flex-none place-items-center rounded-lg" style={{ backgroundColor: ORANGE_SOFT, color: ORANGE }}>
              <SparklesIcon style={{ width: 22, height: 22 }} />
            </span>
            <div>
              <h3 style={{ fontFamily: SANS, color: TEXT, fontSize: 16, fontWeight: 900, letterSpacing: "-0.01em" }}>
                {seuil > 0 ? `Livraison offerte dès ${fmt(seuil)}` : "Une sélection de fournisseurs vérifiés"}
              </h3>
              <p className="mt-0.5" style={{ fontFamily: SANS, color: MUTED, fontSize: 12 }}>
                {vitrine?.livraison_active
                  ? "Prix de gros, stock actualisé, livraison à domicile et paiement sécurisé."
                  : "Prix de gros, stock actualisé et retrait en boutique."}
              </p>
            </div>
          </div>
          <a
            href="#catalogue"
            className="inline-flex flex-none items-center gap-1.5 rounded-full px-5 py-2.5 transition-colors hover:brightness-95"
            style={{ backgroundColor: ORANGE, color: "#fff", fontFamily: SANS, fontSize: 12.5, fontWeight: 800 }}
          >
            Voir la sélection
            <ArrowRightIcon style={{ width: 14, height: 14 }} />
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * 6. CARTE PRODUIT
 * ------------------------------------------------------------------------- */
function AlibabaCarteProduit({ produit, api, onApercu, onAjouter, ajoute, seuil }) {
  const dispo = !produit.en_rupture && Number(produit.stock_disponible) > 0;
  const prix = Number(produit.prix || 0);

  return (
    <article
      className="group flex flex-col overflow-hidden rounded-lg border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-18px_rgba(0,0,0,0.35)]"
      style={{ borderColor: LINE }}
    >
      <button
        type="button"
        onClick={() => onApercu(produit)}
        aria-label={`Aperçu de ${produit.nom}`}
        className="relative block w-full overflow-hidden"
      >
        <span className="block aspect-square w-full" style={{ backgroundColor: "#fafafa" }}>
          <TuileVisuel produit={produit} api={api} className="h-full w-full transition-transform duration-500 group-hover:scale-[1.05]" />
        </span>

        <span
          className="absolute top-2 left-2 inline-flex items-center gap-1 rounded px-2 py-1"
          style={{ backgroundColor: "rgba(255,255,255,0.94)", color: ORANGE_DEEP, fontFamily: SANS, fontSize: 9.5, fontWeight: 800 }}
        >
          <CheckBadgeIcon style={{ width: 12, height: 12 }} />
          Vérifié
        </span>

        <span
          className="absolute top-2 right-2 rounded px-2 py-1"
          style={{
            backgroundColor: dispo ? "rgba(31,31,31,0.78)" : "#c62828",
            color: "#fff",
            fontFamily: SANS,
            fontSize: 9.5,
            fontWeight: 700,
          }}
        >
          {dispo ? (Number(produit.stock_disponible) <= 5 ? `Plus que ${produit.stock_disponible}` : "En stock") : "Épuisé"}
        </span>
      </button>

      <div className="flex flex-1 flex-col p-3">
        {produit.categorie && (
          <p className="truncate" style={{ fontFamily: SANS, color: ORANGE, fontSize: 10, fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase" }}>
            {produit.categorie}
          </p>
        )}
        <button
          type="button"
          onClick={() => onApercu(produit)}
          className="mt-1 line-clamp-2 text-left transition-colors group-hover:text-[#a94f18]"
          style={{ fontFamily: SANS, color: TEXT, fontSize: 13, fontWeight: 600, lineHeight: 1.35 }}
        >
          {produit.nom || "Article sans nom"}
        </button>

        <p className="mt-2" style={{ fontFamily: SANS, color: ORANGE_DEEP, fontSize: 18, fontWeight: 900, lineHeight: 1, letterSpacing: "-0.02em" }}>
          {prix > 0 ? fmt(prix) : "—"}
        </p>
        <p className="mt-1" style={{ fontFamily: SANS, color: MUTED, fontSize: 10.5 }}>
          Commande min. 1 pièce
        </p>

        <div className="mt-1.5 flex items-center gap-1.5" style={{ fontFamily: SANS, color: MUTED, fontSize: 10.5 }}>
          <TruckIcon style={{ width: 12, height: 12, color: "#9a9a9a" }} />
          {seuil > 0 ? `Livraison offerte dès ${fmt(seuil)}` : "Livraison suivie"}
        </div>

        <div className="mt-auto pt-3">
          <button
            type="button"
            disabled={!dispo}
            onClick={() => onAjouter(produit)}
            className="flex w-full items-center justify-center gap-1.5 rounded-full py-2 transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            style={{
              backgroundColor: dispo ? ORANGE_SOFT : "#f0f0f0",
              color: dispo ? ORANGE_DEEP : MUTED,
              border: `1px solid ${dispo ? ORANGE : LINE}`,
              fontFamily: SANS,
              fontSize: 12,
              fontWeight: 800,
            }}
          >
            {ajoute ? <CheckIcon style={{ width: 15, height: 15 }} /> : <PlusIcon style={{ width: 15, height: 15 }} />}
            {ajoute ? "Ajouté" : "Ajouter au panier"}
          </button>
        </div>
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------------------
 * 7. CATALOGUE
 * ------------------------------------------------------------------------- */
export function AlibabaCatalogue({
  produitsAffiches = [],
  total = 0,
  categories = [],
  categorieFiltre,
  setCategorieFiltre,
  recherche,
  setRecherche,
  tri,
  setTri,
  tris = [],
  page,
  nbPages,
  allerPage,
  ruptures = 0,
  api,
  onApercu,
  onAjouter,
  ajouteId,
  seuil = 0,
}) {
  return (
    <section id="catalogue" style={{ backgroundColor: BG }}>
      <div className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p style={eyebrow}>Sélection pour vous</p>
            <h2 className="mt-1" style={{ fontFamily: SANS, color: TEXT, fontSize: 22, fontWeight: 900, letterSpacing: "-0.025em" }}>
              {categorieFiltre === "Tous" ? "Produits tendance" : categorieFiltre}
            </h2>
            <p className="mt-1" style={{ fontFamily: SANS, color: MUTED, fontSize: 12 }}>
              {total} produit{total > 1 ? "s" : ""}
              {recherche && ` pour « ${recherche} »`}
              {nbPages > 1 && ` · page ${page} sur ${nbPages}`}
              {ruptures > 0 && ` · ${ruptures} épuisé${ruptures > 1 ? "s" : ""}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2">
              <span style={{ fontFamily: SANS, color: MUTED, fontSize: 12 }}>Trier</span>
              <span className="relative">
                <select
                  aria-label="Trier les articles"
                  value={tri}
                  onChange={(e) => setTri(e.target.value)}
                  className="appearance-none rounded-md py-2 pr-8 pl-3 outline-none"
                  style={{ fontFamily: SANS, fontSize: 12, fontWeight: 600, color: TEXT, border: `1px solid ${LINE}`, backgroundColor: "#fff" }}
                >
                  {tris.map((o) => (
                    <option key={o.valeur} value={o.valeur}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2" style={{ width: 14, height: 14, color: MUTED }} />
              </span>
            </label>
          </div>
        </div>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((cat) => {
            const actif = categorieFiltre === cat.nom;
            return (
              <button
                key={cat.nom}
                type="button"
                onClick={() => setCategorieFiltre(cat.nom)}
                aria-pressed={actif}
                className="flex flex-none items-center gap-1.5 rounded-full px-3.5 py-1.5 transition-colors"
                style={{
                  fontFamily: SANS,
                  fontSize: 11.5,
                  fontWeight: actif ? 800 : 600,
                  color: actif ? "#fff" : TEXT,
                  backgroundColor: actif ? ORANGE : "#fff",
                  border: `1px solid ${actif ? ORANGE : LINE}`,
                }}
              >
                {cat.nom}
                <span style={{ fontSize: 10, color: actif ? "rgba(255,255,255,0.85)" : MUTED }}>{cat.n}</span>
              </button>
            );
          })}
        </div>

        {produitsAffiches.length > 0 ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {produitsAffiches.map((p) => (
              <AlibabaCarteProduit
                key={p.id}
                produit={p}
                api={api}
                onApercu={onApercu}
                onAjouter={onAjouter}
                ajoute={ajouteId === p.id}
                seuil={seuil}
              />
            ))}
          </div>
        ) : (
          <div className="mt-4 flex flex-col items-center rounded-lg border bg-white px-6 py-20 text-center" style={{ borderColor: LINE }}>
            <span className="grid h-20 w-20 place-items-center rounded-full" style={{ backgroundColor: ORANGE_SOFT, color: ORANGE }}>
              <ShoppingBagIcon style={{ width: 36, height: 36 }} />
            </span>
            <h3 className="mt-5" style={{ fontFamily: SANS, color: TEXT, fontSize: 20, fontWeight: 900 }}>
              {recherche ? "Aucun résultat" : "Cette sélection arrive bientôt"}
            </h3>
            <p className="mt-1.5 max-w-sm" style={{ fontFamily: SANS, color: MUTED, fontSize: 12.5 }}>
              {recherche ? `Rien ne correspond à « ${recherche} ».` : "Le catalogue s'étoffe, revenez très bientôt."}
            </p>
            {(recherche || categorieFiltre !== "Tous") && (
              <button
                type="button"
                onClick={() => {
                  setRecherche("");
                  setCategorieFiltre("Tous");
                }}
                className="mt-5 rounded-full px-5 py-2.5"
                style={{ backgroundColor: ORANGE, color: "#fff", fontFamily: SANS, fontSize: 12, fontWeight: 800 }}
              >
                Tout afficher
              </button>
            )}
          </div>
        )}

        {nbPages > 1 && (
          <nav className="mt-6 flex items-center justify-center gap-1.5" aria-label="Pagination du catalogue">
            <button
              type="button"
              onClick={() => allerPage(page - 1)}
              disabled={page === 1}
              aria-label="Page précédente"
              className="grid h-9 w-9 place-items-center rounded-full border bg-white transition-colors disabled:opacity-35"
              style={{ borderColor: LINE, color: TEXT }}
            >
              <ChevronLeftIcon style={{ width: 16, height: 16 }} />
            </button>

            {fenetrePages(page, nbPages).map((n, i) =>
              n === "…" ? (
                <span key={`e${i}`} className="px-1" style={{ color: MUTED, fontSize: 13 }}>
                  …
                </span>
              ) : (
                <button
                  key={n}
                  type="button"
                  onClick={() => allerPage(n)}
                  aria-current={n === page ? "page" : undefined}
                  className="grid h-9 min-w-9 place-items-center rounded-full border px-2 transition-colors"
                  style={{
                    backgroundColor: n === page ? ORANGE : "#fff",
                    borderColor: n === page ? ORANGE : LINE,
                    color: n === page ? "#fff" : TEXT,
                    fontFamily: SANS,
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {n}
                </button>
              )
            )}

            <button
              type="button"
              onClick={() => allerPage(page + 1)}
              disabled={page === nbPages}
              aria-label="Page suivante"
              className="grid h-9 w-9 place-items-center rounded-full border bg-white transition-colors disabled:opacity-35"
              style={{ borderColor: LINE, color: TEXT }}
            >
              <ChevronRightIcon style={{ width: 16, height: 16 }} />
            </button>
          </nav>
        )}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * 8. PIED DE PAGE
 * ------------------------------------------------------------------------- */
export function AlibabaFooter({ activite, vitrine, paiements, localisation }) {
  const annee = new Date().getFullYear();
  const nom = activite?.nom || "Boutique";
  const zones = vitrine?.zones || [];
  const whatsapp = String(vitrine?.whatsapp || "").replace(/\D/g, "");
  return (
    <footer style={{ backgroundColor: DARK, color: "#fff", borderTop: `3px solid ${ORANGE}` }}>
      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6">
        <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-lg" style={{ backgroundColor: ORANGE, color: "#fff", fontFamily: SANS, fontSize: 19, fontWeight: 900 }}>
                {String(nom).trim().charAt(0).toUpperCase()}
              </span>
              <span style={{ fontFamily: SANS, fontSize: 18, fontWeight: 900 }}>{nom}</span>
            </div>
            <p className="mt-3 max-w-xs" style={{ fontFamily: SANS, color: "rgba(255,255,255,0.6)", fontSize: 12, lineHeight: 1.65 }}>
              Le marché en ligne de la maison : produits vérifiés, prix de gros et commandes suivies.
            </p>
            {(localisation?.adresse || localisation?.ville) && (
              <p className="mt-2.5 flex items-start gap-1.5" style={{ fontFamily: SANS, color: "rgba(255,255,255,0.6)", fontSize: 11.5 }}>
                <MapPinIcon style={{ width: 13, height: 13, color: ORANGE, marginTop: 2, flex: "none" }} />
                {[localisation.adresse, localisation.ville].filter(Boolean).join(" · ")}
              </p>
            )}
            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 transition-colors hover:bg-white/10"
                style={{ border: "1px solid rgba(255,255,255,0.22)", fontFamily: SANS, color: "#fff", fontSize: 11, fontWeight: 700 }}
              >
                <ChatBubbleLeftRightIcon style={{ width: 13, height: 13, color: ORANGE }} />
                Contacter la boutique
              </a>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {paiements?.en_ligne && (
                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5" style={{ border: "1px solid rgba(255,255,255,0.2)", fontFamily: SANS, fontSize: 10.5 }}>
                  <ShieldCheckIcon style={{ width: 13, height: 13, color: ORANGE }} /> Paiement sécurisé
                </span>
              )}
              {paiements?.a_la_livraison && (
                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5" style={{ border: "1px solid rgba(255,255,255,0.2)", fontFamily: SANS, fontSize: 10.5 }}>
                  <BanknotesIcon style={{ width: 13, height: 13, color: ORANGE }} /> À la livraison
                </span>
              )}
            </div>
          </div>

          <div>
            <h4 style={{ ...eyebrow, color: ORANGE }}>Le marché</h4>
            <ul className="mt-3 space-y-2" style={{ fontFamily: SANS, fontSize: 12.5 }}>
              <li><a href="#catalogue" className="text-white/65 transition-colors hover:text-white">Tous les produits</a></li>
              <li><Link to="/commande/suivi" className="text-white/65 transition-colors hover:text-white">Suivi de commande</Link></li>
              <li><Link to="/auth/sign-in" className="text-white/65 transition-colors hover:text-white">Espace gestionnaire</Link></li>
              <li><a href={`/boutique/${activite?.slug || ""}`} className="text-white/65 transition-colors hover:text-white">Accueil</a></li>
            </ul>
          </div>

          <div>
            <h4 style={{ ...eyebrow, color: ORANGE }}>{vitrine?.livraison_active ? "Livraison" : "Retrait"}</h4>
            <ul className="mt-3 space-y-2" style={{ fontFamily: SANS, fontSize: 12.5 }}>
              {zones.length ? (
                zones.slice(0, 4).map((z) => (
                  <li key={z.id ?? z.nom} className="flex items-center justify-between gap-3 text-white/65">
                    <span className="flex items-center gap-1.5">
                      <MapPinIcon style={{ width: 13, height: 13, color: ORANGE }} />
                      {z.nom}
                    </span>
                    <span style={{ color: ORANGE, fontWeight: 700 }}>{fmt(z.frais)}</span>
                  </li>
                ))
              ) : (
                <li className="text-white/65">
                  {vitrine?.livraison_active ? "Livraison à domicile disponible." : "Retrait au point de vente."}
                </li>
              )}
              {vitrine?.livraison_gratuite_des > 0 && (
                <li className="flex items-center gap-1.5" style={{ color: ORANGE }}>
                  <TruckIcon style={{ width: 13, height: 13 }} />
                  Offerte dès {fmt(vitrine.livraison_gratuite_des)}
                </li>
              )}
            </ul>
          </div>

          <div>
            <h4 style={{ ...eyebrow, color: ORANGE }}>Sourcing serein</h4>
            <ul className="mt-3 space-y-2.5" style={{ fontFamily: SANS, fontSize: 12, color: "rgba(255,255,255,0.62)" }}>
              <li className="flex items-center gap-1.5"><CheckBadgeIcon style={{ width: 14, height: 14, color: ORANGE }} /> Articles vérifiés</li>
              <li className="flex items-center gap-1.5"><CreditCardIcon style={{ width: 14, height: 14, color: ORANGE }} /> Paiement protégé</li>
              <li className="flex items-center gap-1.5"><TruckIcon style={{ width: 14, height: 14, color: ORANGE }} /> Livraison suivie</li>
              <li className="flex items-center gap-1.5"><GlobeAltIcon style={{ width: 14, height: 14, color: ORANGE }} /> Boutique officielle</li>
            </ul>
          </div>
        </div>

        <div className="mt-9 flex flex-col gap-2 border-t pt-5 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "rgba(255,255,255,0.14)" }}>
          <p style={{ fontFamily: SANS, color: "rgba(255,255,255,0.45)", fontSize: 11 }}>
            © {annee} {nom}. Tous droits réservés.
          </p>
          <p style={{ fontFamily: SANS, color: "rgba(255,255,255,0.45)", fontSize: 11 }}>
            Conçu par <strong style={{ color: ORANGE }}>Le Gestionnaire · TO CONNECT</strong>
          </p>
        </div>
      </div>
    </footer>
  );
}
