/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Google Sans', 'Noto Sans Thai', 'Google Sans Display', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
