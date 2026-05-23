/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Modern Tailoring Brand light-palette structure
        brand: {
          50: '#f4f7f6',
          100: '#e3eae8',
          500: '#2c4a3e', // Primary deep tailoring green accent color
          600: '#223930',
          700: '#192a23',
        }
      }
    },
  },
  plugins: [],
}