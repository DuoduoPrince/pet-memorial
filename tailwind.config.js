/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: 'var(--paper)',
        terracotta: 'var(--terracotta)',
        sage: 'var(--sage)',
        ink: 'var(--ink)',
        sand: 'var(--sand)',
      },
      fontFamily: {
        display: ['Fraunces', 'Noto Serif SC', 'serif'],
        body: ['Noto Sans SC', 'sans-serif'],
      },
      maxWidth: {
        page: '1180px',
      },
    },
  },
  plugins: [],
}
