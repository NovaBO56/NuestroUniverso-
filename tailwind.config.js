/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      keyframes: {
        eq: { '0%': { transform: 'scaleY(0.3)' }, '100%': { transform: 'scaleY(1)' } }
      }
    }
  },
  plugins: []
};
