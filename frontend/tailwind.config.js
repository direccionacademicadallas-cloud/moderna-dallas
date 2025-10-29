/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
        brand: {
          50: '#fef1f3',
          100: '#fde4e7',
          200: '#fbcdd3',
          300: '#f7a8b4',
          400: '#f1758a',
          500: '#e84865',
          600: '#d32f4f',
          700: '#b91c3c',
          800: '#9c0720', // Color principal MODERNA DALLAS
          900: '#7f0619',
        },
      },
    },
  },
  plugins: [],
}