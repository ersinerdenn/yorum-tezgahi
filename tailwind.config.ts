import type { Config } from "tailwindcss";
const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;
const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: v("paper"),
        surface: v("surface"),
        ink: v("ink"),
        steel: v("steel"),
        steelLight: v("steelLight"),
        amber: v("amber"),
        amberSoft: v("amberSoft"),
        teal: v("teal"),
        rust: v("rust"),
        line: v("line"),
      },
      fontFamily: { display: ["Inter", "sans-serif"], body: ["Inter", "sans-serif"], mono: ["Inter", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
