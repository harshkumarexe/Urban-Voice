/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        jakarta: ['"Plus Jakarta Sans"', 'sans-serif'],
        sora: ['Sora', 'sans-serif'],
      },
      colors: {
        blue: { DEFAULT: '#1A6BFF', light: '#EBF1FF', mid: '#4D8DFF' },
        green: { DEFAULT: '#00C47A', light: '#E6FAF3' },
        orange: { DEFAULT: '#FF6B35', light: '#FFF0EB' },
        red: { DEFAULT: '#FF3B5C', light: '#FFF0F3' },
        yellow: { DEFAULT: '#FFB800', light: '#FFF8E6' },
      },
      animation: {
        'fade-up': 'fadeUp 0.3s ease forwards',
        'pulse-slow': 'pulse 2.5s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: { from: { opacity: 0, transform: 'translateY(14px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
      }
    },
  },
  plugins: [],
}
