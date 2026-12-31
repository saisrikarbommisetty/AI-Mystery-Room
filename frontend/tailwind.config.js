/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        noir: {
          bg: '#0B0F14',
          secondary: '#141B24',
          card: '#1B2430',
          border: '#303B48',
          red: '#E63946',
          gold: '#D4AF37',
          text: '#F5F5F5',
          muted: '#A0AAB5',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        dossier: '0 12px 32px -12px rgba(0, 0, 0, 0.7)',
        crimson: '0 0 24px -6px rgba(230, 57, 70, 0.45)',
      },
    },
  },
  plugins: [],
};
