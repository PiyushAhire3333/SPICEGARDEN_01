/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        cream: {
          50: '#FDFBF7',
          100: '#FAF6EF',
          200: '#F1E9DA',
        },
        saffron: {
          50: '#FFF8ED',
          100: '#FFEFDB',
          200: '#FEDBA8',
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
          700: '#C2410C',
        },
        spice: {
          500: '#B4451F',
          600: '#9A3412',
          700: '#7C2D12',
          800: '#6B2410',
          900: '#3F1608',
        },
        herb: {
          500: '#4F7942',
          600: '#3D6134',
          700: '#2F4D28',
        },
      },
      boxShadow: {
        warm: '0 4px 24px -4px rgba(124, 45, 18, 0.15)',
        'warm-lg': '0 12px 40px -8px rgba(124, 45, 18, 0.25)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};
