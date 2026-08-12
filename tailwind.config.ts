import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#F8F7F4",
        surface: "#FFFFFF",
        primary: {
          DEFAULT: "#F3A4D0",
          dark: "#D85C9D",
          light: "#FAD4EA",
        },
        lavender: {
          DEFAULT: "#B9A7F8",
          light: "#E3DBFD",
        },
        softBlue: {
          DEFAULT: "#9FC7FF",
          light: "#DBECFF",
        },
        softYellow: {
          DEFAULT: "#FFD36A",
          light: "#FFF0C4",
        },
        mint: {
          DEFAULT: "#A8E3C1",
          light: "#DCF5E8",
        },
        peach: {
          DEFAULT: "#FFC29D",
          light: "#FFE7D9",
        },
        text: {
          primary: "#202124",
          secondary: "#77757A",
          muted: "#A19EA6",
        },
        borderColor: {
          DEFAULT: "#EAE7E3",
          subtle: "#F2EFEA",
        },
        status: {
          success: "#7BCB9B",
          warning: "#F5BE62",
          danger: "#ED7D8D",
        },
      },
      borderRadius: {
        '2xl': '18px',
        '3xl': '24px',
        '4xl': '28px',
      },
      boxShadow: {
        'soft-sm': '0 2px 8px rgba(32, 33, 36, 0.03)',
        'soft-md': '0 6px 20px rgba(32, 33, 36, 0.05)',
        'soft-lg': '0 12px 32px rgba(32, 33, 36, 0.08)',
        'pink-glow': '0 4px 20px rgba(243, 164, 208, 0.35)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
