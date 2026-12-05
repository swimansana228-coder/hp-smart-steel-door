import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      screens: {
        xs: "480px",
      },
      opacity: {
        11: "0.11",
        12: "0.12",
        88: "0.88",
        92: "0.92",
        94: "0.94",
      },
      colors: {
        carbon: {
          950: "#090A0C",
          900: "#111317",
          850: "#171A20",
          800: "#1F232B",
          700: "#2C323D",
        },
        charcoal: {
          950: "#0A0C0F",
          900: "#12151B",
          850: "#1A1E26",
          800: "#242A35",
        },
        workshop: {
          white: "#FFFFFF",
          concrete: "#F4F5F7",
          plate: "#EAECEF",
          rule: "#DDE2E8",
          "rule-subtle": "#E9EDF1",
          "rule-strong": "#B6BFC9",
        },
        ink: {
          primary: "#111318",
          secondary: "#47505C",
          muted: "#646E7C",
          "dark-primary": "#F4F6F9",
          "dark-secondary": "#C2CAD6",
          "dark-muted": "#8B94A3",
        },
        steel: {
          50: "#F8F9FB",
          100: "#EFF1F5",
          200: "#DCE0E7",
          300: "#B9C0CC",
          400: "#8E97A6",
          500: "#636C7B",
          600: "#464E5B",
        },
        forge: {
          400: "#FB7136",
          500: "#EA580C",
          600: "#C94408",
          700: "#9A3412",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      backgroundImage: {
        "metallic-gradient":
          "linear-gradient(135deg, #FFFFFF 0%, #DCE0E7 32%, #8E97A6 68%, #EFF1F5 100%)",
        "steel-surface":
          "linear-gradient(180deg, rgba(31, 35, 43, 0.7) 0%, rgba(17, 19, 23, 0.95) 100%)",
        "forge-glow":
          "radial-gradient(circle at center, rgba(234, 88, 12, 0.16) 0%, transparent 70%)",
      },
      boxShadow: {
        "industrial-card":
          "0 20px 50px -12px rgba(0, 0, 0, 0.65), inset 0 1px 0 0 rgba(255, 255, 255, 0.08)",
        "forge-accent": "0 8px 28px -4px rgba(234, 88, 12, 0.42)",
      },
      letterSpacing: {
        industrial: "0.18em",
        editorial: "-0.03em",
      },
    },
  },
  plugins: [],
};

export default config;
