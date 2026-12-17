/** @type {import('tailwindcss').Config} */
const withMT = require("@material-tailwind/react/utils/withMT");

module.exports = withMT({
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}", "./public/**/*.{html,js}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Plus Jakarta Sans", "Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        display: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },

      /* ── Palette principale : indigo « premium » (brand) ────────────── */
      colors: {
        brand: {
          50: "#f0f9f8",
          100: "#d9f0ee",
          200: "#b7e1de",
          300: "#86cbc7",
          400: "#56aeaa",
          500: "#3a9391",
          600: "#2d7678",
          700: "#286162",
          800: "#244f51",
          900: "#224344",
          950: "#0f2729",
        },
        /* ── Accent : émeraude (boutique en ligne / validation) ─────────── */
        accent: {
          50: "#f3f8f5",
          100: "#e3efe7",
          200: "#c8dfd0",
          300: "#9fc6ae",
          400: "#6ea785",
          500: "#4d8a67",
          600: "#3a6f52",
          700: "#305943",
          800: "#294838",
          900: "#223c2f",
        },
        /* ── Neutres doux (fonds, bordures, texte) ────────────────────── */
        ink: {
          50: "#f7f8f7",
          100: "#f1f3f2",
          200: "#e4e8e6",
          300: "#ced6d3",
          400: "#9aa8a3",
          500: "#6b7c76",
          600: "#556461",
          700: "#3f4d4a",
          800: "#273331",
          900: "#162120",
          950: "#0b1413",
        },

        /* ─────────────────────────────────────────────────────────────────
         * ATTENTION — `withMT` REMPLACE `theme.colors` par la seule palette
         * Material (blue-gray, gray, brown, deep-orange, orange, amber,
         * yellow, lime, light-green, green, teal, cyan, light-blue, blue,
         * indigo, deep-purple, purple, pink, red). Les teintes Tailwind
         * standard (sky, violet, rose, emerald, slate…) n'existaient donc
         * PAS, et toutes les classes `bg-sky-50` / `text-violet-600` /
         * `bg-rose-50` / `from-emerald-500` étaient silencieusement ignorées
         * (aucune règle CSS générée → aucun style).
         * On les réintroduit ici pour que tout le design system v2
         * s'applique réellement.
         * ─────────────────────────────────────────────────────────────── */
        sky: {
          50: "#f0f9ff",
          100: "#e0f2fe",
          200: "#bae6fd",
          300: "#7dd3fc",
          400: "#38bdf8",
          500: "#0ea5e9",
          600: "#0284c7",
          700: "#0369a1",
          800: "#075985",
          900: "#0c4a6e",
        },
        violet: {
          50: "#f5f3ff",
          100: "#ede9fe",
          200: "#ddd6fe",
          300: "#c4b5fd",
          400: "#a78bfa",
          500: "#8b5cf6",
          600: "#7c3aed",
          700: "#6d28d9",
          800: "#5b21b6",
          900: "#4c1d95",
        },
        rose: {
          50: "#fff1f2",
          100: "#ffe4e6",
          200: "#fecdd3",
          300: "#fda4af",
          400: "#fb7185",
          500: "#f43f5e",
          600: "#e11d48",
          700: "#be123c",
          800: "#9f1239",
          900: "#881337",
        },
        emerald: {
          50: "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          300: "#6ee7b7",
          400: "#34d399",
          500: "#10b981",
          600: "#059669",
          700: "#047857",
          800: "#065f46",
          900: "#064e3b",
        },
        neutral: {
          50: "#fafafa",
          100: "#f5f5f5",
          200: "#e5e5e5",
          300: "#d4d4d4",
          400: "#a3a3a3",
          500: "#737373",
          600: "#525252",
          700: "#404040",
          800: "#262626",
          900: "#171717",
        },

        /* ─────────────────────────────────────────────────────────────────
         * VITRINE (boutique en ligne) — palette « premium » CHAUDE.
         * Volontairement distincte du back-office : la vitrine est une
         * marque grand public (crème + espresso + vert profond), pas un
         * outil de gestion (indigo froid).
         * ─────────────────────────────────────────────────────────────── */
        boutique: {
          50: "#f3ede0",
          100: "#ece0cc",
          200: "#ddc7a3",
          300: "#c6a97a",
          400: "#a88756",
          500: "#8a6c3c",
          600: "#72532c",
          700: "#5a4224",
          800: "#45331d",
          900: "#332617",
          950: "#1e160d",
        },
        forest: {
          50: "#f0f6f3",
          100: "#dcebe4",
          200: "#bbd7cb",
          300: "#8fbcae",
          400: "#5e9c8c",
          500: "#3f7f70",
          600: "#2f6659",
          700: "#275248",
          800: "#20423b",
          900: "#1b3631",
          950: "#0d1f1c",
        },
      },

      /* ── Ombres douces, multi-couches (aspect « verre / elevated ») ──── */
      boxShadow: {
        xs: "0 1px 2px 0 rgb(15 23 42 / 0.05)",
        soft: "0 1px 2px 0 rgb(15 23 42 / 0.04), 0 8px 24px -8px rgb(15 23 42 / 0.10)",
        card: "0 1px 3px 0 rgb(15 23 42 / 0.05), 0 10px 30px -12px rgb(15 23 42 / 0.12)",
        lift: "0 2px 4px -1px rgb(15 23 42 / 0.06), 0 18px 40px -16px rgb(15 23 42 / 0.20)",
        glow: "0 0 0 1px rgb(45 118 120 / 0.18), 0 14px 36px -10px rgb(40 97 98 / 0.38)",
        "glow-accent": "0 0 0 1px rgb(77 138 103 / 0.18), 0 14px 36px -10px rgb(58 111 82 / 0.34)",
        inner: "inset 0 1px 0 0 rgb(255 255 255 / 0.06)",
      },

      /* ── Rayons ──────────────────────────────────────────────────────── */
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.125rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },

      /* ── Dégradés signés (utilisables via bg-gradient-to-br) ──────────── */
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #244f51 0%, #2d7678 45%, #56aeaa 100%)",
        "brand-deep": "linear-gradient(135deg, #0f2729 0%, #224344 50%, #2d7678 100%)",
        "accent-gradient": "linear-gradient(135deg, #3a6f52 0%, #4d8a67 50%, #6ea785 100%)",
        "sunset-gradient": "linear-gradient(135deg, #e07a5f 0%, #f2a65a 100%)",
        /* Dégradés de la vitrine */
        "boutique-deep": "linear-gradient(150deg, #241f19 0%, #3c342a 42%, #514637 100%)",
        "forest-gradient": "linear-gradient(135deg, #275248 0%, #3f7f70 55%, #5e9c8c 100%)",
        "mesh": "radial-gradient(at 0% 0%, rgb(45 118 120/.14) 0px, transparent 55%), radial-gradient(at 100% 0%, rgb(77 138 103/.10) 0px, transparent 50%), radial-gradient(at 50% 100%, rgb(86 174 170/.12) 0px, transparent 60%)",
      },

      /* ── Transitions / animations ────────────────────────────────────── */
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
        spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
      /* ── Transitions / animations ──────────────────────────────────────
       * REMplissage « backwards » (et non « both ») : l'état initial
       * ne s'applique que pendant le délai, et AUCUNE propriété
       * (opacity / transform) ne persiste après la fin de l'animation.
       * Avec « both », opacity:0 / transform:scale() restaient appliqués
       * en permanence → le conteneur créait un contexte d'empilement
       * qui piégeait les modales « fixed » sous le menu latéral (z-50)
       * et la barre supérieure (z-40).
       * ───────────────────────────────────────────────────────────────── */
      animation: {
        "fade-in": "fadeIn .4s cubic-bezier(.22,1,.36,1) backwards",
        "slide-up": "slideUp .5s cubic-bezier(.22,1,.36,1) backwards",
        "slide-down": "slideDown .35s cubic-bezier(.22,1,.36,1) backwards",
        "pop-in": "popIn .35s cubic-bezier(.34,1.56,.64,1) backwards",
        "scale-in": "scaleIn .3s cubic-bezier(.22,1,.36,1) backwards",
        shimmer: "shimmer 2s linear infinite",
        float: "float 7s ease-in-out infinite",
        "pulse-ring": "pulseRing 2.4s cubic-bezier(.4,0,.6,1) infinite",
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: {
          from: { opacity: 0, transform: "translateY(18px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
        slideDown: {
          from: { opacity: 0, transform: "translateY(-12px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
        popIn: {
          from: { opacity: 0, transform: "scale(.94)" },
          to: { opacity: 1, transform: "scale(1)" },
        },
        scaleIn: {
          from: { opacity: 0, transform: "scale(.97)" },
          to: { opacity: 1, transform: "scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-800px 0" },
          "100%": { backgroundPosition: "800px 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        pulseRing: {
          "0%": { boxShadow: "0 0 0 0 rgb(45 118 120 / .45)" },
          "70%": { boxShadow: "0 0 0 12px rgb(45 118 120 / 0)" },
          "100%": { boxShadow: "0 0 0 0 rgb(45 118 120 / 0)" },
        },
      },

      /* ── Mise en page ────────────────────────────────────────────────── */
      maxWidth: { "8xl": "88rem" },
      spacing: { 4.5: "1.125rem", 18: "4.5rem", 22: "5.5rem" },
    },
  },
  plugins: [],
});