import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg0: "#05070C",
        bg1: "#0A0F19",
        bg2: "#10161F",
        bg3: "#161D29",
        border: "#1E2937",
        borderLight: "#2A3644",
        textPrimary: "#F5F7FA",
        textSecondary: "#8B96A5",
        textMuted: "#5B6572",
        accent: "#4CC9F0",
        accentSecondary: "#8B5CF6",
        accentPink: "#F472B6",
        success: "#22C55E",
        warning: "#F59E0B",
        critical: "#EF4444",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        panel: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 8px 24px -12px rgba(0,0,0,0.6)",
        "glow-accent": "0 0 0 1px rgba(76,201,240,0.25), 0 0 24px -4px rgba(76,201,240,0.35)",
        "glow-violet": "0 0 0 1px rgba(139,92,246,0.25), 0 0 24px -4px rgba(139,92,246,0.35)",
        "glow-critical": "0 0 0 1px rgba(239,68,68,0.25), 0 0 24px -4px rgba(239,68,68,0.35)",
        "glow-success": "0 0 0 1px rgba(34,197,94,0.25), 0 0 24px -4px rgba(34,197,94,0.35)",
        elevated: "0 20px 50px -12px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04)",
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
        "radial-fade": "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(76,201,240,0.15), transparent)",
        "accent-gradient": "linear-gradient(135deg, #4CC9F0 0%, #8B5CF6 100%)",
        "accent-gradient-soft": "linear-gradient(135deg, rgba(76,201,240,0.15) 0%, rgba(139,92,246,0.15) 100%)",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "fade-in-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out both",
        "fade-in-up": "fade-in-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
        "scale-in": "scale-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) both",
        shimmer: "shimmer 2s infinite linear",
        "pulse-glow": "pulse-glow 2.4s ease-in-out infinite",
        float: "float 5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
