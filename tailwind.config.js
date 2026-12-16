/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/renderer/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          950: "#081426",
          900: "#0b1f3a",
          800: "#123057",
          700: "#1a4478",
          600: "#225a9a",
          500: "#2f73bf",
          100: "#e8f1fb"
        },
        accent: {
          500: "#3b82f6",
          600: "#2563eb"
        }
      },
      fontFamily: {
        sans: ["Segoe UI", "Inter", "system-ui", "-apple-system", "sans-serif"]
      },
      boxShadow: {
        panel: "0 1px 2px rgba(8,20,38,0.04), 0 8px 24px rgba(8,20,38,0.06)"
      }
    }
  },
  plugins: []
};
