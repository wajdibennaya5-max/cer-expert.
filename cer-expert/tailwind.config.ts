import type { Config } from "tailwindcss";

// Design tokens for "CER Expert" — see DESIGN.md for the rationale.
// Brand red (CER identity) + solar amber (the literal product: photovoltaic
// energy) on a near-black glass surface. Two type families: a technical
// display face for headers/data (Chakra Petch) and a neutral body face
// (Inter), plus a mono face for codes/measurements (IBM Plex Mono).
const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./emails/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cer: {
          DEFAULT: "#b31b1b",
          50: "#fdecec",
          100: "#fad1d1",
          200: "#f3a3a3",
          300: "#e96f6f",
          400: "#d94545",
          500: "#b31b1b",
          600: "#931616",
          700: "#731212",
          800: "#530d0d",
          900: "#330808",
        },
        solar: {
          DEFAULT: "#f0a202",
          50: "#fef6e6",
          100: "#fde8bf",
          200: "#fbd37e",
          300: "#f8bd3d",
          400: "#f0a202",
          500: "#cc8902",
          600: "#a36e02",
          700: "#7a5201",
          800: "#523701",
          900: "#291b00",
        },
        ink: {
          950: "#07070a",
          900: "#0c0c12",
          800: "#13131b",
          700: "#1b1b26",
          600: "#26263a",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      backdropBlur: {
        glass: "18px",
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.45)",
        "glow-cer": "0 0 40px -10px rgba(179, 27, 27, 0.55)",
        "glow-solar": "0 0 40px -10px rgba(240, 162, 2, 0.45)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      keyframes: {
        "sweep-border": {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "200% 50%" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
      animation: {
        "sweep-border": "sweep-border 3s linear infinite",
        "fade-up": "fade-up 0.4s ease-out",
        scan: "scan 1.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
