/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#07080A",
        surface: "#0E1015",
        card: "#13161E",
        line: "rgba(255, 255, 255, 0.08)",
      },
    },
  },
  plugins: [],
};
