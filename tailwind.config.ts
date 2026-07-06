import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0a0a0a",
          soft: "#111111",
          panel: "#15151c",
        },
        neon: {
          cyan: "#00d4ff",
          purple: "#7c3aed",
          coral: "#ff6b6b",
          lime: "#7CFC00",
          gold: "#ffd166",
        },
        ink: {
          DEFAULT: "#ffffff",
          soft: "#a0a0a0",
          muted: "#666666",
        },
      },
      fontFamily: {
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-mono)", "monospace"],
      },
      boxShadow: {
        neon: "0 0 20px rgba(0, 212, 255, 0.35)",
        "neon-purple": "0 0 20px rgba(124, 58, 237, 0.35)",
        panel: "0 20px 60px rgba(0, 0, 0, 0.55)",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
        flicker: {
          "0%, 19%, 21%, 23%, 25%, 54%, 56%, 100%": { opacity: "1" },
          "20%, 24%, 55%": { opacity: "0.4" },
        },
        "scanline": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.5s ease forwards",
        "pulse-glow": "pulse-glow 2.4s ease-in-out infinite",
        flicker: "flicker 3s linear infinite",
        scanline: "scanline 6s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
