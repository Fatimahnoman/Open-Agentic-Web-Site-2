import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        mist: {
          pink: "#FCE7F3",
          lavender: "#EDE9FE",
          blue: "#E0F2FE",
        },
        cosmic: {
          950: "#08061B",
          900: "#0E0926",
          800: "#171236",
        },
      },
      boxShadow: {
        glass: "0 8px 32px rgba(148, 163, 184, 0.18)",
        glowPink: "0 0 24px rgba(236, 72, 153, 0.35)",
        glowEmerald: "0 0 24px rgba(16, 185, 129, 0.35)",
        neon: "0 0 0 1px rgba(167,139,250,0.35), 0 0 24px rgba(139,92,246,0.25)",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #EC4899 0%, #8B5CF6 50%, #10B981 100%)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
        dash: {
          to: { strokeDashoffset: "-48" },
        },
      },
      animation: {
        float: "float 4s ease-in-out infinite",
        pulseSoft: "pulseSoft 2.4s ease-in-out infinite",
        dash: "dash 1.1s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
