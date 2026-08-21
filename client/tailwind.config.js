/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef1f7',
          100: '#d3dae9',
          200: '#a7b5d3',
          300: '#7b90bd',
          400: '#4f6ba7',
          500: '#2c4680',
          600: '#1a2f5e',
          700: '#13224a',
          800: '#0d1a3a',
          900: '#0a1530', // primary navy (headers, hero overlays)
          950: '#060d1f',
        },
        accent: {
          50: '#fff8ed',
          100: '#ffefd1',
          200: '#ffdba3',
          300: '#ffc26b',
          400: '#ffa53a',
          500: '#f7941d', // primary orange (BuildRight orange)
          600: '#e07c0a',
          700: '#b8620a',
          800: '#934f10',
          900: '#784211',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        display: ['"Poppins"', '"Inter"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 24px -4px rgba(10, 21, 48, 0.12)',
        'card-hover': '0 12px 32px -6px rgba(10, 21, 48, 0.22)',
        glow: '0 0 0 1px rgba(247,148,29,0.25), 0 8px 30px -6px rgba(247,148,29,0.35)',
      },
      backgroundImage: {
        'navy-gradient': 'linear-gradient(120deg, rgba(6,13,31,0.92) 0%, rgba(10,21,48,0.85) 45%, rgba(10,21,48,0.55) 100%)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};
