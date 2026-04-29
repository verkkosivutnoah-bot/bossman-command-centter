import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0a0a0b",
        panel: "#111114",
        panel2: "#16161a",
        border: "#222226",
        accent: "#7c5cff",
        accent2: "#22d3ee",
        ok: "#22c55e",
        warn: "#f59e0b",
        err: "#ef4444",
        muted: "#71717a",
        text: "#e4e4e7"
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"]
      }
    }
  },
  plugins: []
};

export default config;
