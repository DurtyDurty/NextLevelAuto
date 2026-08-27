import type { Config } from "tailwindcss";

/**
 * Design tokens lifted from the `:root` block of nla/reference-prototype.html.
 * Change a value here and it changes everywhere — this is the file to edit when
 * Otis gives us the real brand colors.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B0B0C",
        panel: "#141416",
        line: "#26262A",
        paper: "#F3F1EC",
        muted: "#9A9A9F",
        body: "#C9C9CE",
        brand: {
          DEFAULT: "#F3F1EC",
          dark: "#D6D3CC",
        },
        ok: "#3FB37F",
      },
      fontFamily: {
        display: ["'Barlow Condensed'", "Impact", "sans-serif"],
        sans: ["Barlow", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      maxWidth: {
        wrap: "1120px",
      },
      transitionDuration: {
        drawer: "250ms",
      },
    },
  },
  plugins: [],
};

export default config;
