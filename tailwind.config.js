/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          950: '#0B2018',
          900: '#0E2A1F',
          850: '#123527',
          800: '#17432F',
          700: '#1E5B3F',
          600: '#2A7351',
          100: '#DCE9DE',
          50: '#EFF4EE',
        },
        cream: '#F7F1E6',
        bone: '#FBF8F2',
        sand: '#EDE3D0',
        sanddark: '#DCC9A8',
        cocoa: {
          900: '#2E1D12',
          700: '#5C3A21',
          500: '#7A5133',
        },
        gold: {
          DEFAULT: '#C08A3E',
          light: '#D9A85C',
          dark: '#9C6E2C',
        },
        terracotta: '#C2622B',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 20px 50px -20px rgba(14,42,31,0.35)',
        card: '0 10px 35px -12px rgba(46,29,18,0.25)',
        lift: '0 24px 60px -18px rgba(14,42,31,0.45)',
      },
      keyframes: {
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        fadeUp: { from: { opacity: '0', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        veil: {
          '0%': { transform: 'translateY(0)' },
          '35%': { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(-100%)' },
        },
        cartBounce: {
          '0%': { transform: 'scale(1)' },
          '35%': { transform: 'scale(1.45)' },
          '65%': { transform: 'scale(0.9)' },
          '100%': { transform: 'scale(1)' },
        },
        steamRise: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '40%': { opacity: '0.55' },
          '100%': { opacity: '0', transform: 'translateY(-14px)' },
        },
        preloadLetter: {
          from: { opacity: '0', transform: 'translateY(110%)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        preloadLine: { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } },
        beanFloat: {
          '0%,100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-12px) rotate(10deg)' },
        },
        dashFlow: { to: { strokeDashoffset: -36 } },
      },
      animation: {
        floaty: 'floaty 6s ease-in-out infinite',
        fadeUp: 'fadeUp .7s ease both',
        marquee: 'marquee 42s linear infinite',
        veil: 'veil .85s cubic-bezier(.76,0,.24,1) both',
        cartBounce: 'cartBounce .45s ease both',
        steamRise: 'steamRise 3.2s ease-in-out infinite',
        preloadLetter: 'preloadLetter .7s cubic-bezier(.22,1,.36,1) both',
        preloadLine: 'preloadLine 1s cubic-bezier(.22,1,.36,1) .25s both',
        beanFloat: 'beanFloat 7s ease-in-out infinite',
        dashFlow: 'dashFlow 2.4s linear infinite',
      },
    },
  },
  plugins: [],
};
