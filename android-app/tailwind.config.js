
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#8b5cf6",
          dark: "#6d28d9",
        },
        background: "#09090f",
        surface: "#14141f",
      },
    },
  },
  plugins: [],
};
