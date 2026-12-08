import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { ink: "#0B0B0D", gold: "#D6A84F", champagne: "#F2D28B", ivory: "#F8F5EF", mute: "#737373" },
    fontFamily: { display: ["Playfair Display", "Georgia", "serif"], sans: ["Inter", "system-ui", "sans-serif"] },
  } },
  plugins: [],
} satisfies Config;
