import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        indigo: {
          yoruba: {
            950: "#1C1814",
            900: "#2A231C",
            800: "#3A3128",
            700: "#4A4034",
            600: "#6B5F52",
            500: "#8C6B4F",
            400: "#A67C52",
            300: "#B5A898",
            200: "#D9CFC2",
            100: "#F3EEE6",
          },
        },
        gold: {
          soft: "#9A7B4F",
          bright: "#B8925C",
          muted: "#7A6240",
        },
        earth: {
          warm: "#8C6B4F",
          clay: "#A67C52",
          sand: "#E8DFD2",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Segoe UI", "sans-serif"],
      },
      backgroundImage: {
        "hero-glow":
          "radial-gradient(ellipse 80% 60% at 50% 15%, rgba(154,123,79,0.12), transparent 70%)",
        "chapter-fade":
          "linear-gradient(180deg, transparent 0%, rgba(250,247,242,0.4) 40%, rgba(250,247,242,0.95) 100%)",
      },
      keyframes: {
        "plane-drift": {
          "0%, 100%": { transform: "translateY(0) translateX(0)" },
          "50%": { transform: "translateY(-12px) translateX(8px)" },
        },
        "mask-reveal": {
          "0%": { opacity: "0", transform: "scale(0.96) translateY(20px)" },
          "100%": { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        "horizon-pulse": {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "0.7" },
        },
      },
      animation: {
        "plane-drift": "plane-drift 8s ease-in-out infinite",
        "mask-reveal": "mask-reveal 0.8s ease-out forwards",
        "horizon-pulse": "horizon-pulse 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
