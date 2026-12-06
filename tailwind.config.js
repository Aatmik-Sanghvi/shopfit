/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#F3F7F4',
          100: '#E3EDE6',
          200: '#C5DACB',
          300: '#98BBA3',
          400: '#6A9A7C',
          500: '#47795C',
          600: '#36604A',
          700: '#2A4B3B',
          800: '#1F3A2E',
          900: '#14271F',
        },
      },
      fontFamily: {
        display: ['Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.97)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 200ms ease-out',
        'slide-up': 'slide-up 350ms cubic-bezier(0.2, 0.7, 0.2, 1)',
        'slide-in-right': 'slide-in-right 300ms cubic-bezier(0.2, 0.7, 0.2, 1)',
        'scale-in': 'scale-in 220ms ease-out',
      },
    },
  },
  plugins: [],
};
