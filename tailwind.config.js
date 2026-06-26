/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        pumaPrimary: "#002B5C", // Azul institucional
        pumaSecondary: "#D59F0F", // Dorado institucional
        pumaTertiary: "#0055A6", // Azul claro de acento
        pumaBackground: "#F4F6F8", // Fondo gris claro
        pumaNeutral: "#4A5568", // Textos grises
      },
      fontFamily: {
        heading: ["Montserrat", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
