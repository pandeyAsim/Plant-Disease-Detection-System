/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Named palette — deep cultivated-field greens with a warm soil accent.
        canopy: {
          50: "#f2f7f2",
          100: "#dfebe0",
          200: "#b9d4bc",
          300: "#8fbb94",
          400: "#5f9c68",
          500: "#3f7d49",
          600: "#2f6339",
          700: "#264f2e",
          800: "#1e3f25",
          900: "#15301a",
          950: "#0b1c0e",
        },
        sage: {
          50: "#f6f8f4",
          100: "#e9efe3",
          200: "#d2e0c6",
        },
        soil: {
          400: "#c98a4b",
          500: "#b5713a",
        },
        cream: "#fbfaf6",
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Inter'", "sans-serif"],
      },
      backgroundImage: {
        "leaf-vein": "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cpath d='M60 0 L60 120 M60 20 L30 40 M60 20 L90 40 M60 50 L25 70 M60 50 L95 70 M60 80 L30 100 M60 80 L90 100' stroke='%232f6339' stroke-width='0.5' fill='none' opacity='0.06'/%3E%3C/svg%3E\")",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: 0, transform: "translateY(12px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        "grow-in": {
          "0%": { transform: "scaleY(0)" },
          "100%": { transform: "scaleY(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
        "grow-in": "grow-in 0.4s ease-out both",
      },
    },
  },
  plugins: [],
};
