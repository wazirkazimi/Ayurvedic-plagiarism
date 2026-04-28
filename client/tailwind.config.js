/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ayur: {
          green: '#1b3b2e',
          cream: '#e4e2d7',
          input: '#cfcdbf',
          gold: '#c9a84c',
          forest: '#2b4a3c',
          lightGreen: '#456a50'
        }
      },
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        sans: ['Source Serif Pro', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
