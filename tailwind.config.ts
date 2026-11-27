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
        brand: {
          50: "#f0fdf4",
          100: "#dcfce7",
          200: "#bbf7d0",
          300: "#86efac",
          400: "#4ade80",
          500: "#16a34a", // Ethiopian emerald/green accent
          600: "#15803d",
          700: "#166534",
          800: "#14532d",
          900: "#144225",
        },
        warm: {
          50: "#fffbeb",
          100: "#fef3c7",
          500: "#f59e0b", // Gold / warm yellow accent
          600: "#d97706",
        },
        ethiopia: {
          green: "#078930",
          yellow: "#FCDD09",
          red: "#DA121A",
          blue: "#0F47AF",
        }
      },
    },
  },
  plugins: [],
};
export default config;
