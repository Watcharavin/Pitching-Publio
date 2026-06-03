/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  // preflight OFF so Tailwind's reset doesn't fight the deck's hand-written CSS.
  // Magic UI's Safari component only needs utility classes (fills, blend, sizing).
  corePlugins: { preflight: false },
  theme: { extend: {} },
  plugins: [],
}
