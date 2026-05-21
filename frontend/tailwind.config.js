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
          navy: '#0f172a', // slate-900 (primary corporate dark)
          accent: '#1e293b', // slate-800
          slate: '#475569', // slate-600 (subtle text/borders)
          light: '#f8fafc', // slate-50 (corporate light background)
          card: '#ffffff'
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
