import type { Config } from "tailwindcss";

/**
 * PrimeGlow Cleaning colour system (from brand logo):
 * - brand: Deep Navy Blue (#0F2B5B)
 * - accent: Warm Gold (#D4A024)
 * - base: White (#FFFFFF)
 */
const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    colors: {
      brand: "#0F2B5B",
      accent: "#D4A024",
      base: "#FFFFFF",
      transparent: "transparent",
      current: "currentColor",
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "16px",
        control: "12px",
      },
    },
  },
  plugins: [],
};

export default config;
