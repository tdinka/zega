import type { Config } from "tailwindcss";

// Zega look: navy ink on warm cream paper, bright marigold for progress and achievement,
// green (good) / red (wrong) only for right and wrong answers. Soft white cards,
// big rounded buttons (redesign Dec 2, 2026).
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: "#FAF6EE", 50: "#FFFCF7", 200: "#EFE7D8" },
        ink: { DEFAULT: "#13213A", soft: "#46536A", faint: "#7B869A" },
        line: "#E4DCCD",
        navy: { DEFAULT: "#1D3A6B", dark: "#152B51", 50: "#E8EEF8" },
        marigold: { DEFAULT: "#F2A71B", dark: "#9A6708", 50: "#FFF0CC" },
        good: { DEFAULT: "#1E7B4F", 50: "#E4F3EB" }, // right answers (not "right": that name clashes with text-right alignment)
        wrong: { DEFAULT: "#B3261E", 50: "#FCEBEA" },
      },
      boxShadow: {
        card: "0 1px 2px rgba(19,33,58,0.05), 0 10px 28px -16px rgba(19,33,58,0.22)",
        lift: "0 2px 4px rgba(19,33,58,0.06), 0 18px 40px -18px rgba(19,33,58,0.35)",
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans Variable"', '"Noto Sans Ethiopic"', "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ['"Public Sans Variable"', '"Noto Sans Ethiopic"', "ui-sans-serif", "system-ui", "sans-serif"],
        ethi: ['"Noto Sans Ethiopic"', '"Public Sans Variable"', "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
