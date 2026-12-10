import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        "surface-2": "var(--surface-2)",
        fg: "rgb(var(--fg-rgb) / <alpha-value>)",
        muted: "var(--muted)",
        line: "var(--line)",
        accent: "rgb(var(--accent-rgb) / <alpha-value>)",
        "accent-soft": "var(--accent-soft)",
        "accent-fg": "var(--accent-fg)",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
        display: ["\"Iowan Old Style\"", "\"Palatino Linotype\"", "Palatino", "\"Book Antiqua\"", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
