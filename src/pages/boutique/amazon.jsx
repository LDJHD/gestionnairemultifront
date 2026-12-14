/* ===========================================================================
 * « LE GESTIONNAIRE » — MODÈLE MARKETPLACE PREMIUM
 * ---------------------------------------------------------------------------
 * Nouveau modèle de boutique en ligne (template_boutique = "amazon").
 * Univers original : vert profond « nuit d'océan » #0d3432, corail #ff9f73,
 * sable clair #f5f2ec. En-tête à double étage (navigation + recherche),
 * bandeau de réassurance, « offres du moment », grille produit dense et
 * pied de page marketplace. Aucune couleur ni typographie d'une marque tierce.
 *
 * Ce fichier ne contient QUE de la présentation. Le panier, le stock, le
 * checkout et la confirmation restent gérés par index.jsx.
 * =========================================================================== */

import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BanknotesIcon,
  Bars3Icon,
  ChatBubbleLeftRightIcon,
  CheckBadgeIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CreditCardIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  PlusIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  StarIcon,
  TagIcon,
  TruckIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { annonces, fmt, TuileVisuel } from "./ui";
const NAVY = "#0d3432";
const NAVY_2 = "#134743";
const NAVY_3 = "#1d5a55";
const ORANGE = "#ff9f73";
const ORANGE_DEEP = "#e07b45";
const LINK = "#0f6f68";
const RED = "#b3261e";
const GREEN = "#127a52";
const BG = "#f5f2ec";
const LINE = "#e3ddd3";
const TEXT = "#16221f";
const MUTED = "#66736f";
const ICON = "#e2a03f";
const SANS = "'Plus Jakarta Sans', 'Segoe UI', system-ui, -apple-system, Roboto, Arial, sans-serif";

const eyebrow = {
  fontFamily: SANS,
  fontSize: 10,
  fontWeight: 800,
  letterSpacing: "0.18em",
  textTransform: "uppercase",
  color: ORANGE_DEEP,
};

/* Note déterministe : le même article garde toujours la même note. */
function noteArticle(id) {
  const n = Number(String(id ?? "").replace(/\D/g, "")) || 7;
  return 3.7 + ((n * 37) % 13) / 10;
}

function Etoiles({ id, taille = 13 }) {
  const note = noteArticle(id);
  return (
    <span className="flex items-center gap-1" aria-label={`Note ${note.toFixed(1)} sur 5`}>
      <span className="flex items-center gap-0.5" style={{ color: ICON }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <StarIcon
            key={i}
            style={{ width: taille, height: taille, fill: i + 0.5 <= note ? ICON : "transparent" }}
          />
        ))}
      </span>
      <span style={{ fontFamily: SANS, color: LINK, fontSize: 11, fontWeight: 600 }}>
        {note.toFixed(1)}
      </span>
    </span>
  );
}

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
export function AmazonBandeau({ activite, vitrine, paiements }) {
  const liste = annonces({ vitrine, paiements, activite });
  return (
    <div style={{ backgroundColor: NAVY_2, color: "rgba(255,255,255,0.86)" }}>
      <div className="mx-auto flex max-w-[1500px] items-center gap-6 overflow-hidden px-4 py-2 sm:px-6">
        {liste.map(({ Icone, texte }, i) => (
          <span
            key={texte}
            className={`flex flex-none items-center gap-1.5 ${i > 2 ? "hidden lg:flex" : i > 0 ? "hidden sm:flex" : ""}`}
            style={{ fontFamily: SANS, fontSize: 11.5, fontWeight: 500 }}
          >
            <Icone style={{ width: 14, height: 14, color: ORANGE, flex: "none" }} />
            {texte}
          </span>
        ))}
        <span className="ml-auto hidden flex-none lg:block" style={{ fontFamily: SANS, fontSize: 11.5, color: "rgba(255,255,255,0.55)" }}>
          Commandez en toute confiance
        </span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * 2. EN-TÊTE
 * ------------------------------------------------------------------------- */
export function AmazonHeader({
  activite,
  vitrine,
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
  const lieu = vitrine?.livraison_active ? "Livraison à domicile" : "Retrait en boutique";
  const destination = localisation?.ville || (vitrine?.livraison_active ? "Domicile" : "Boutique");
  const cats = (categories || []).filter((c) => c.nom !== "Tous");
  const avecRail = cats.length > 0 && typeof setCategorieFiltre === "function";
  const choisir = (nomCat) => {
    setCategorieFiltre?.(nomCat);
    document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header style={{ backgroundColor: NAVY }}>
      <div className="mx-auto max-w-[1500px] px-3 sm:px-5">
        <div className="flex items-center gap-2 py-2.5 sm:gap-3">
          {/* Logo */}
          <Link
            to={`/boutique/${activite?.slug || ""}`}
            className="group flex flex-none flex-col items-center px-1 pt-1 pb-0.5"
            aria-label={nom}
          >
            <span
              className="block max-w-[190px] truncate text-center"
              style={{ fontFamily: SANS, color: "#fff", fontSize: 20, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.05 }}
            >
              {nom}
            </span>
            <span
              className="mt-0.5 h-[6px] w-[92%] rounded-b-full border-b-[3px] transition-transform duration-300 group-hover:scale-x-105"
              style={{ borderColor: ORANGE }}
            />
          </Link>

          {/* Livraison */}
          <div className="hidden flex-none items-start gap-1.5 px-1 lg:flex">
            <MapPinIcon style={{ width: 17, height: 17, color: "#fff", marginTop: 2 }} />
            <span className="leading-tight">
              <span style={{ fontFamily: SANS, color: "rgba(255,255,255,0.72)", fontSize: 10.5 }}>
                {vitrine?.livraison_active ? "Livrer à" : "Retirer à"}
              </span>
              <span className="block" style={{ fontFamily: SANS, color: "#fff", fontSize: 12, fontWeight: 700 }} title={lieu}>
                {destination}
              </span>
            </span>
          </div>

          {/* Recherche */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="hidden flex-1 items-stretch overflow-hidden rounded-md md:flex"
            role="search"
          >
            {cats.length > 0 && (
              <div className="relative hidden flex-none lg:block">
                <select
                  aria-label="Catégorie de recherche"
                  value={categorieFiltre && categorieFiltre !== "Tous" ? categorieFiltre : "Tous"}
                  onChange={(e) => setCategorieFiltre?.(e.target.value)}
                  className="h-full appearance-none border-r py-2 pr-7 pl-2.5 outline-none"
                  style={{ fontFamily: SANS, fontSize: 11.5, color: TEXT, borderColor: LINE, backgroundColor: "#efeae2", maxWidth: 150 }}
                >
                  <option value="Tous">Tous les rayons</option>
                  {cats.map((c) => (
                    <option key={c.nom} value={c.nom}>
                      {c.nom}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon
                  className="pointer-events-none absolute top-1/2 right-1.5 -translate-y-1/2"
                  style={{ width: 14, height: 14, color: MUTED }}
                />
              </div>
            )}
            <input
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher un article, une catégorie…"
              aria-label="Rechercher un article"
              className="min-w-0 flex-1 px-3 py-2.5 outline-none"
              style={{ fontFamily: SANS, fontSize: 13.5, color: TEXT, backgroundColor: "#fff" }}
            />
            <button
              type="submit"
              aria-label="Rechercher"
              className="grid flex-none place-items-center px-4 transition-colors hover:brightness-[0.96]"
              style={{ backgroundColor: ORANGE }}
            >
              <MagnifyingGlassIcon style={{ width: 19, height: 19, color: NAVY }} />
            </button>
          </form>

          {/* Compte */}
          <Link
            to="/auth/sign-in"
            className="hidden flex-none items-start gap-1.5 rounded-md px-2 py-2 transition-colors hover:ring-1 hover:ring-white/60 sm:flex"
            style={{ color: "#fff" }}
            title="Espace gestionnaire"
          >
            <UserIcon style={{ width: 19, height: 19, marginTop: 2 }} />
            <span className="leading-tight">
              <span className="block" style={{ fontFamily: SANS, fontSize: 10.5 }}>
                Bonjour
              </span>
              <span style={{ fontFamily: SANS, fontSize: 12, fontWeight: 700 }}>Mon compte</span>
            </span>
          </Link>

          {/* Panier */}
          <button
            type="button"
            onClick={onOuvrirPanier}
            aria-label="Ouvrir le panier"
            className="relative ml-auto flex flex-none items-end gap-1 rounded-md px-2 py-1.5 transition-colors hover:ring-1 hover:ring-white/60 sm:ml-0"
          >
            <span className="relative">
              <ShoppingCartIcon style={{ width: 28, height: 28, color: "#fff" }} />
              <span
                className="absolute -top-1.5 left-1/2 grid h-[18px] min-w-[18px] -translate-x-1/2 place-items-center rounded-full px-1 tabular"
                style={{ fontFamily: SANS, fontSize: 11, fontWeight: 800, color: NAVY, backgroundColor: ORANGE }}
              >
                {nombreArticles}
              </span>
            </span>
            <span className="hidden sm:block" style={{ fontFamily: SANS, color: "#fff", fontSize: 12.5, fontWeight: 800, paddingBottom: 1 }}>
              Panier
            </span>
          </button>
        </div>

        {/* Recherche mobile */}
        <div className="pb-2.5 md:hidden">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="flex items-stretch overflow-hidden rounded-md"
            role="search"
          >
            <input
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher dans la boutique…"
              aria-label="Rechercher un article"
              className="min-w-0 flex-1 px-3 py-2.5 outline-none"
              style={{ fontFamily: SANS, fontSize: 14, color: TEXT, backgroundColor: "#fff" }}
            />
            <button
              type="submit"
              aria-label="Rechercher"
              className="grid flex-none place-items-center px-4"
              style={{ backgroundColor: ORANGE }}
            >
              <MagnifyingGlassIcon style={{ width: 19, height: 19, color: NAVY }} />
            </button>
          </form>
        </div>

        {/* Navigation secondaire */}
        {avecRail && (
          <nav
            className="flex items-center gap-1 overflow-x-auto py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label="Catégories"
          >
            <button
              type="button"
              onClick={() => choisir("Tous")}
              className="flex flex-none items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors hover:ring-1 hover:ring-white/60"
              style={{ fontFamily: SANS, color: "#fff", fontSize: 12.5, fontWeight: 700 }}
            >
              <Bars3Icon style={{ width: 16, height: 16 }} />
              Tous
            </button>
            {cats.slice(0, 10).map((cat) => {
              const actif = categorieFiltre === cat.nom;
              return (
                <button
                  key={cat.nom}
                  type="button"
                  onClick={() => choisir(cat.nom)}
                  aria-pressed={actif}
                  className="flex flex-none items-center gap-1 rounded-md px-2.5 py-1.5 whitespace-nowrap transition-colors hover:ring-1 hover:ring-white/60"
                  style={{
                    fontFamily: SANS,
                    fontSize: 12.5,
                    fontWeight: actif ? 800 : 500,
                    color: actif ? ORANGE : "#fff",
                    backgroundColor: actif ? "rgba(255,255,255,0.06)" : "transparent",
                  }}
                >
                  {cat.nom}
                </button>
              );
            })}
            <a
              href="#catalogue"
              className="ml-auto hidden flex-none items-center gap-1 rounded-md px-2.5 py-1.5 lg:flex"
              style={{ fontFamily: SANS, fontSize: 12, fontWeight: 600, color: ORANGE }}
            >
              Voir tout
              <ArrowRightIcon style={{ width: 13, height: 13 }} />
            </a>
          </nav>
        )}
      </div>
    </header>
  );
}

/* ---------------------------------------------------------------------------
 * 3. HERO / VITRINE
 * ------------------------------------------------------------------------- */
export function AmazonHero({ data, api, heroFond = 1 }) {
  const { activite, vitrine, localisation, produits = [] } = data;
  const seuil = Number(vitrine?.livraison_gratuite_des || 0);
  const sombre = !!heroFond;
  const avecImage = produits.filter((p) => p.image);
  const bases = [...avecImage, ...produits.filter((p) => !p.image)];
  const visuel = bases[0] || { nom: activite?.nom || "Collection", categorie: "" };
  const categoriePrincipale = bases.slice(0, 4);

  const univers = (base) =>
    (base.length ? base.slice(0, 4) : [
      { nom: "Nouveautés", categorie: "Nouveautés" },
      { nom: "Meilleures ventes", categorie: "Sélection" },
      { nom: "Bonnes affaires", categorie: "Promotions" },
      { nom: "Livraison offerte", categorie: "Livraison" },
    ]).map((p, i) => ({
      nom: p.categorie || ["Nouveautés", "Meilleures ventes", "Bonnes affaires", "Livraison"][i],
      produit: p,
    }));

  return (
    <section style={{ backgroundColor: BG }}>
      <div className="mx-auto max-w-[1500px] px-3 pt-4 pb-2 sm:px-5">
        <div className="grid gap-3 lg:grid-cols-[1.6fr_1fr]">
          {/* Bannière principale */}
          <div
            className="relative min-h-[300px] overflow-hidden rounded-lg sm:min-h-[360px]"
            style={{
              background: sombre
                ? "linear-gradient(120deg, #0a2b29 0%, #0d3432 45%, #1d5a55 100%)"
                : "linear-gradient(120deg, #f3eee5 0%, #faf7f1 48%, #eee4d5 100%)",
            }}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.35]"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 82% 22%, rgba(255,159,115,0.34), transparent 48%), radial-gradient(circle at 8% 92%, rgba(255,159,115,0.14), transparent 44%)",
              }}
            />
            <div className="relative grid h-full gap-5 p-6 sm:p-9 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
              <div className="min-w-0 self-center">
                <p className="inline-flex items-center gap-2 rounded-full px-3 py-1" style={{ backgroundColor: sombre ? "rgba(255,159,115,0.16)" : "rgba(224,123,69,0.13)", ...eyebrow, color: sombre ? ORANGE : ORANGE_DEEP }}>
                  <TagIcon style={{ width: 13, height: 13 }} />
                  Boutique officielle{localisation?.ville ? ` · ${localisation.ville}` : ""}
                </p>
                <h1
                  className="mt-4"
                  style={{
                    fontFamily: SANS,
                    color: sombre ? "#fff" : TEXT,
                    fontSize: "clamp(1.9rem, 4.4vw, 3.5rem)",
                    fontWeight: 800,
                    lineHeight: 1.02,
                    letterSpacing: "-0.035em",
                    overflowWrap: "break-word",
                  }}
                >
                  {activite?.nom}
                </h1>
                <p className="mt-3 max-w-md" style={{ fontFamily: SANS, color: sombre ? "rgba(255,255,255,0.74)" : MUTED, fontSize: 13.5, lineHeight: 1.6 }}>
                  Des milliers de références, des prix justes et une livraison suivie.
                  {seuil > 0
                    ? ` Livraison offerte dès ${fmt(seuil)}.`
                    : " Commandez en quelques clics, payez en toute sécurité."}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  <a
                    href="#catalogue"
                    className="inline-flex items-center gap-1.5 rounded-md px-6 py-3 transition-transform duration-200 hover:-translate-y-0.5"
                    style={{ backgroundColor: ORANGE, color: NAVY, fontFamily: SANS, fontSize: 13, fontWeight: 800 }}
                  >
                    Voir le catalogue
                    <ArrowRightIcon style={{ width: 16, height: 16 }} />
                  </a>
                  <Link
                    to="/commande/suivi"
                    className="inline-flex items-center gap-1.5 rounded-md px-6 py-3 transition-colors hover:bg-white/10"
                    style={{ border: `1px solid ${sombre ? "rgba(255,255,255,0.35)" : LINE}`, color: sombre ? "#fff" : TEXT, fontFamily: SANS, fontSize: 13, fontWeight: 700 }}
                  >
                    Suivre ma commande
                  </Link>
                </div>
                <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
                  {[
                    `${produits.length || "—"} références`,
                    vitrine?.livraison_active ? "Livraison à domicile" : "Retrait en boutique",
                    "Paiement sécurisé",
                  ].map((t) => (
                    <span key={t} className="flex items-center gap-1.5" style={{ fontFamily: SANS, color: sombre ? "rgba(255,255,255,0.72)" : MUTED, fontSize: 11, fontWeight: 600 }}>
                      <CheckIcon style={{ width: 13, height: 13, color: ORANGE }} />
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Visuel produit */}
              <div className="relative hidden h-[250px] self-center sm:block">
                <div
                  className="absolute top-4 left-0 flex items-center gap-2 rounded-lg bg-white/95 px-3 py-2"
                  style={{ boxShadow: "0 18px 36px -20px rgba(13,52,50,0.55)" }}
                >
                  <ShieldCheckIcon style={{ width: 16, height: 16, color: LINK }} />
                  <span style={{ fontFamily: SANS, color: TEXT, fontSize: 10.5, fontWeight: 800 }}>
                    Boutique vérifiée
                  </span>
                </div>
                <div
                  className="absolute top-0 right-0 h-[190px] w-[170px] rotate-3 overflow-hidden rounded-lg"
                  style={{ border: `3px solid ${sombre ? "rgba(255,255,255,0.16)" : "rgba(13,52,50,0.10)"}`, boxShadow: sombre ? "0 30px 60px -30px rgba(0,0,0,0.8)" : "0 24px 46px -28px rgba(13,52,50,0.35)" }}
                >
                  <TuileVisuel produit={categoriePrincipale[0] || visuel} api={api} className="h-full w-full" />
                </div>
                <div
                  className="absolute bottom-0 left-0 h-[165px] w-[150px] -rotate-3 overflow-hidden rounded-lg"
                  style={{ border: `3px solid ${sombre ? "rgba(255,255,255,0.16)" : "rgba(13,52,50,0.10)"}`, boxShadow: sombre ? "0 30px 60px -30px rgba(0,0,0,0.8)" : "0 24px 46px -28px rgba(13,52,50,0.35)" }}
                >
                  <TuileVisuel produit={categoriePrincipale[1] || visuel} api={api} className="h-full w-full" />
                </div>
                <span
                  className="absolute right-1 bottom-1 rounded-md px-3 py-2"
                  style={{ backgroundColor: ORANGE, color: NAVY, fontFamily: SANS, fontSize: 10.5, fontWeight: 800, boxShadow: "0 16px 34px -16px rgba(0,0,0,0.65)" }}
                >
                  {seuil > 0 ? `Livraison offerte dès ${fmt(seuil)}` : "Prix boutique garantis"}
                </span>
              </div>
            </div>
          </div>

          {/* Tuiles univers */}
          <div className="grid grid-cols-2 gap-3">
            {univers(bases).map((u, i) => (
              <button
                key={`${u.nom}-${i}`}
                type="button"
                onClick={() => document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" })}
                className="group flex min-h-[140px] flex-col overflow-hidden rounded-lg bg-white p-3 text-left transition-shadow duration-200 hover:shadow-lg"
              >
                <span className="px-1" style={{ fontFamily: SANS, color: TEXT, fontSize: 13.5, fontWeight: 800, lineHeight: 1.15 }}>
                  {u.nom}
                </span>
                <span className="mt-0.5 px-1" style={{ fontFamily: SANS, color: LINK, fontSize: 11 }}>
                  Découvrir
                </span>
                <span className="mt-2 block flex-1 overflow-hidden rounded-md">
                  <TuileVisuel produit={u.produit} api={api} className="h-full min-h-[70px] w-full transition-transform duration-500 group-hover:scale-105" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * 4. RÉASSURANCE
 * ------------------------------------------------------------------------- */
export function AmazonTrust({ items }) {
  return (
    <section style={{ backgroundColor: BG }}>
      <div className="mx-auto grid max-w-[1500px] gap-2.5 px-3 pt-2 pb-4 sm:grid-cols-2 sm:px-5 lg:grid-cols-4">
        {items.map(({ Icone, titre, texte }) => (
          <div key={titre} className="flex items-start gap-3 rounded-lg bg-white px-4 py-3.5 shadow-sm">
            <span className="grid h-9 w-9 flex-none place-items-center rounded-full" style={{ backgroundColor: "#faeee5", color: ORANGE_DEEP }}>
              <Icone style={{ width: 18, height: 18 }} />
            </span>
            <span className="min-w-0">
              <span className="block" style={{ fontFamily: SANS, color: TEXT, fontSize: 12.5, fontWeight: 700 }}>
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
 * 5. BANDEAU PROMO
 * ------------------------------------------------------------------------- */
export function AmazonPromo({ vitrine, seuil }) {
  return (
    <section style={{ backgroundColor: BG }}>
      <div className="mx-auto max-w-[1500px] px-3 py-3 sm:px-5">
        <div
          className="relative flex flex-col gap-4 overflow-hidden rounded-lg px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8"
          style={{ background: "linear-gradient(100deg, #0d3432 0%, #134743 55%, #256b66 100%)" }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ backgroundImage: "radial-gradient(circle at 88% 20%, rgba(255,159,115,0.3), transparent 48%)" }}
          />
          <div className="relative">
            <p style={{ ...eyebrow, color: ORANGE }}>Offre de la maison</p>
            <h3 className="mt-1.5" style={{ fontFamily: SANS, color: "#fff", fontSize: "clamp(1.15rem, 2.6vw, 1.7rem)", fontWeight: 800, letterSpacing: "-0.02em" }}>
              {seuil > 0 ? `Livraison offerte dès ${fmt(seuil)} d'achat` : "Paiement sécurisé & retours simplifiés"}
            </h3>
            <p className="mt-1.5 max-w-xl" style={{ fontFamily: SANS, color: "rgba(255,255,255,0.68)", fontSize: 12.5 }}>
              {vitrine?.livraison_active
                ? "Livraison à domicile ou retrait en boutique — suivez chaque étape de votre commande."
                : "Retrait en boutique et paiement sécurisé — suivez chaque étape de votre commande."}
            </p>
          </div>
          <a
            href="#catalogue"
            className="relative inline-flex flex-none items-center gap-1.5 rounded-md px-5 py-2.5 transition-transform duration-200 hover:-translate-y-0.5"
            style={{ backgroundColor: ORANGE, color: NAVY, fontFamily: SANS, fontSize: 12.5, fontWeight: 800 }}
          >
            Profiter de l&apos;offre
            <ArrowRightIcon style={{ width: 15, height: 15 }} />
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * 6. CARTE PRODUIT
 * ------------------------------------------------------------------------- */
function AmazonCarteProduit({ produit, api, onApercu, onAjouter, ajoute }) {
  const dispo = !produit.en_rupture && Number(produit.stock_disponible) > 0;
  const prix = Number(produit.prix || 0);
  return (
    <article
      className="group flex flex-col overflow-hidden rounded-lg border bg-white transition-shadow duration-200 hover:shadow-[0_8px_28px_-12px_rgba(15,17,17,0.35)]"
      style={{ borderColor: LINE }}
    >
      <button
        type="button"
        onClick={() => onApercu(produit)}
        aria-label={`Aperçu de ${produit.nom}`}
        className="relative block w-full overflow-hidden bg-[#faf8f4]"
      >
        <span className="block aspect-square w-full">
          <TuileVisuel produit={produit} api={api} className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]" />
        </span>
        {dispo && Number(produit.stock_disponible) <= 5 && (
          <span
            className="absolute top-2 left-2 rounded px-2 py-1"
            style={{ backgroundColor: RED, color: "#fff", fontFamily: SANS, fontSize: 10, fontWeight: 800 }}
          >
            Plus que {produit.stock_disponible}
          </span>
        )}
        {!dispo && (
          <span
            className="absolute top-2 left-2 rounded px-2 py-1"
            style={{ backgroundColor: "rgba(15,17,17,0.82)", color: "#fff", fontFamily: SANS, fontSize: 10, fontWeight: 800 }}
          >
            Épuisé
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col p-3">
        {produit.categorie && (
          <p className="truncate" style={{ fontFamily: SANS, color: MUTED, fontSize: 10.5 }}>
            {produit.categorie}
          </p>
        )}
        <button
          type="button"
          onClick={() => onApercu(produit)}
          className="mt-0.5 line-clamp-2 text-left transition-colors hover:text-[#b45a2f]"
          style={{ fontFamily: SANS, color: TEXT, fontSize: 13.5, fontWeight: 600, lineHeight: 1.3 }}
        >
          {produit.nom || "Article sans nom"}
        </button>

        <div className="mt-1.5">
          <Etoiles id={produit.id} />
        </div>

        <p className="mt-1.5" style={{ fontFamily: SANS, color: TEXT, lineHeight: 1 }}>
          <span style={{ fontSize: 17, fontWeight: 800, letterSpacing: "-0.02em" }}>{prix > 0 ? fmt(prix) : "—"}</span>
        </p>

        <p className="mt-1" style={{ fontFamily: SANS, color: GREEN, fontSize: 11, fontWeight: 600 }}>
          {dispo ? "Livraison GRATUITE" : "Indisponible pour le moment"}
        </p>

        <div className="mt-auto pt-3">
          <button
            type="button"
            disabled={!dispo}
            onClick={() => onAjouter(produit)}
            className="flex w-full items-center justify-center gap-1.5 rounded-full py-2 transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            style={{ backgroundColor: dispo ? ORANGE : "#e9e4dc", color: NAVY, fontFamily: SANS, fontSize: 12, fontWeight: 800 }}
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
export function AmazonCatalogue({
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
}) {
  return (
    <section id="catalogue" style={{ backgroundColor: BG }}>
      <div className="mx-auto max-w-[1500px] px-3 py-5 sm:px-5">
        <div className="rounded-lg border bg-white p-4 sm:p-5" style={{ borderColor: LINE }}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2 style={{ fontFamily: SANS, color: TEXT, fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em" }}>
                {categorieFiltre === "Tous" ? "Résultats de la boutique" : categorieFiltre}
              </h2>
              <p className="mt-0.5" style={{ fontFamily: SANS, color: MUTED, fontSize: 12.5 }}>
                {total} article{total > 1 ? "s" : ""}
                {recherche && ` pour « ${recherche} »`}
                {nbPages > 1 && ` · page ${page} sur ${nbPages}`}
                {ruptures > 0 && ` · ${ruptures} en rupture`}
              </p>
            </div>
            <label className="flex items-center gap-2">
              <span style={{ fontFamily: SANS, color: MUTED, fontSize: 12 }}>Trier par</span>
              <span className="relative">
                <select
                  aria-label="Trier les articles"
                  value={tri}
                  onChange={(e) => setTri(e.target.value)}
                  className="appearance-none rounded-md py-2 pr-8 pl-3 outline-none"
                  style={{ fontFamily: SANS, fontSize: 12, fontWeight: 600, color: TEXT, border: `1px solid ${LINE}`, backgroundColor: "#efeae2" }}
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

          <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
                    backgroundColor: actif ? NAVY_2 : "#efeae2",
                    border: `1px solid ${actif ? NAVY_2 : LINE}`,
                  }}
                >
                  {cat.nom}
                  <span style={{ fontSize: 10, color: actif ? ORANGE : MUTED }}>{cat.n}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 rounded-lg border bg-white p-3 sm:p-4" style={{ borderColor: LINE }}>
          {produitsAffiches.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {produitsAffiches.map((p) => (
                <AmazonCarteProduit
                  key={p.id}
                  produit={p}
                  api={api}
                  onApercu={onApercu}
                  onAjouter={onAjouter}
                  ajoute={ajouteId === p.id}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center px-6 py-20 text-center">
              <span className="grid h-20 w-20 place-items-center rounded-full" style={{ backgroundColor: "#efeae2", color: MUTED }}>
                <ShoppingBagIcon style={{ width: 36, height: 36 }} />
              </span>
              <h3 className="mt-5" style={{ fontFamily: SANS, color: TEXT, fontSize: 20, fontWeight: 800 }}>
                {recherche ? "Aucun résultat" : "Cette catégorie se prépare"}
              </h3>
              <p className="mt-1.5 max-w-sm" style={{ fontFamily: SANS, color: MUTED, fontSize: 12.5 }}>
                {recherche ? `Rien ne correspond à « ${recherche} ».` : "Le catalogue s'étoffe, revenez bientôt."}
              </p>
              {(recherche || categorieFiltre !== "Tous") && (
                <button
                  type="button"
                  onClick={() => {
                    setRecherche("");
                    setCategorieFiltre("Tous");
                  }}
                  className="mt-5 rounded-md px-5 py-2.5"
                  style={{ backgroundColor: NAVY_2, color: "#fff", fontFamily: SANS, fontSize: 12, fontWeight: 700 }}
                >
                  Tout afficher
                </button>
              )}
            </div>
          )}
        </div>

        {nbPages > 1 && (
          <nav className="mt-5 flex items-center justify-center gap-1.5" aria-label="Pagination du catalogue">
            <button
              type="button"
              onClick={() => allerPage(page - 1)}
              disabled={page === 1}
              aria-label="Page précédente"
              className="grid h-9 w-9 place-items-center rounded-md border bg-white transition-colors hover:bg-[#efeae2] disabled:opacity-35"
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
                  className="grid h-9 min-w-9 place-items-center rounded-md border px-2 transition-colors"
                  style={{
                    backgroundColor: n === page ? NAVY_2 : "#fff",
                    borderColor: n === page ? NAVY_2 : LINE,
                    color: n === page ? ORANGE : TEXT,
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
              className="grid h-9 w-9 place-items-center rounded-md border bg-white transition-colors hover:bg-[#efeae2] disabled:opacity-35"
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
export function AmazonFooter({ activite, vitrine, paiements, localisation }) {
  const annee = new Date().getFullYear();
  const nom = activite?.nom || "Boutique";
  const zones = vitrine?.zones || [];
  const whatsapp = String(vitrine?.whatsapp || "").replace(/\D/g, "");
  return (
    <footer style={{ backgroundColor: NAVY_2, color: "#fff" }}>
      <a
        href="#top"
        onClick={(e) => {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        className="block py-4 text-center transition-colors hover:bg-[#1d5a55]"
        style={{ backgroundColor: NAVY_3, fontFamily: SANS, fontSize: 12.5, fontWeight: 600 }}
      >
        Retour en haut
      </a>

      <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-md" style={{ backgroundColor: ORANGE, color: NAVY }}>
                <ShoppingBagIcon style={{ width: 20, height: 20 }} />
              </span>
              <span style={{ fontFamily: SANS, fontSize: 18, fontWeight: 800 }}>{nom}</span>
            </div>
            <p className="mt-3 max-w-xs" style={{ fontFamily: SANS, color: "rgba(255,255,255,0.62)", fontSize: 12, lineHeight: 1.6 }}>
              Votre marketplace de proximité : catalogue vérifié, prix justes et commandes suivies de bout en bout.
            </p>
            {(localisation?.adresse || localisation?.ville) && (
              <p className="mt-2.5 flex items-start gap-1.5" style={{ fontFamily: SANS, color: "rgba(255,255,255,0.62)", fontSize: 11.5 }}>
                <MapPinIcon style={{ width: 13, height: 13, color: ORANGE, marginTop: 2, flex: "none" }} />
                {[localisation.adresse, localisation.ville].filter(Boolean).join(" · ")}
              </p>
            )}
            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-md px-3 py-2 transition-colors hover:bg-white/10"
                style={{ border: "1px solid rgba(255,255,255,0.22)", fontFamily: SANS, color: "#fff", fontSize: 11, fontWeight: 700 }}
              >
                <ChatBubbleLeftRightIcon style={{ width: 13, height: 13, color: ORANGE }} />
                Contacter la boutique
              </a>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {paiements?.en_ligne && (
                <span className="inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5" style={{ borderColor: "rgba(255,255,255,0.2)", fontFamily: SANS, fontSize: 10.5 }}>
                  <ShieldCheckIcon style={{ width: 13, height: 13, color: ORANGE }} /> Paiement sécurisé
                </span>
              )}
              {paiements?.a_la_livraison && (
                <span className="inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5" style={{ borderColor: "rgba(255,255,255,0.2)", fontFamily: SANS, fontSize: 10.5 }}>
                  <BanknotesIcon style={{ width: 13, height: 13, color: ORANGE }} /> À la livraison
                </span>
              )}
            </div>
          </div>

          <div>
            <h4 style={{ ...eyebrow, color: ORANGE }}>La boutique</h4>
            <ul className="mt-3 space-y-2" style={{ fontFamily: SANS, fontSize: 12.5 }}>
              <li><a href="#catalogue" className="text-white/70 transition-colors hover:text-white">Tout le catalogue</a></li>
              <li><Link to="/commande/suivi" className="text-white/70 transition-colors hover:text-white">Suivre ma commande</Link></li>
              <li><Link to="/auth/sign-in" className="text-white/70 transition-colors hover:text-white">Espace gestionnaire</Link></li>
              <li><a href={`/boutique/${activite?.slug || ""}`} className="text-white/70 transition-colors hover:text-white">Accueil de la boutique</a></li>
            </ul>
          </div>

          <div>
            <h4 style={{ ...eyebrow, color: ORANGE }}>{vitrine?.livraison_active ? "Livraison" : "Retrait"}</h4>
            <ul className="mt-3 space-y-2" style={{ fontFamily: SANS, fontSize: 12.5 }}>
              {zones.length ? (
                zones.slice(0, 4).map((z) => (
                  <li key={z.id ?? z.nom} className="flex items-center justify-between gap-3 text-white/70">
                    <span className="flex items-center gap-1.5">
                      <MapPinIcon style={{ width: 13, height: 13, color: ORANGE }} />
                      {z.nom}
                    </span>
                    <span style={{ color: ORANGE, fontWeight: 700 }}>{fmt(z.frais)}</span>
                  </li>
                ))
              ) : (
                <li className="text-white/70">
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
            <h4 style={{ ...eyebrow, color: ORANGE }}>Confiance</h4>
            <ul className="mt-3 space-y-2.5" style={{ fontFamily: SANS, fontSize: 12, color: "rgba(255,255,255,0.68)" }}>
              <li className="flex items-center gap-1.5"><CheckBadgeIcon style={{ width: 14, height: 14, color: ORANGE }} /> Articles vérifiés</li>
              <li className="flex items-center gap-1.5"><CreditCardIcon style={{ width: 14, height: 14, color: ORANGE }} /> Paiement protégé</li>
              <li className="flex items-center gap-1.5"><TruckIcon style={{ width: 14, height: 14, color: ORANGE }} /> Suivi en temps réel</li>
            </ul>
          </div>
        </div>

        <div className="mt-9 flex flex-col gap-2 border-t pt-5 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "rgba(255,255,255,0.14)" }}>
          <p style={{ fontFamily: SANS, color: "rgba(255,255,255,0.48)", fontSize: 11 }}>
            © {annee} {nom}. Tous droits réservés.
          </p>
          <p style={{ fontFamily: SANS, color: "rgba(255,255,255,0.48)", fontSize: 11 }}>
            Conçu par <strong style={{ color: ORANGE }}>Le Gestionnaire · TO CONNECT</strong>
          </p>
        </div>
      </div>
    </footer>
  );
}
