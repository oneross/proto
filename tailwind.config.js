/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dark-bg': '#0a0a0f',
        'dark-surface': '#1a1a2e',
        'dark-border': '#2a2a4e',
        'accent-blue': '#4a9eff',
        'accent-purple': '#a855f7',
        'accent-green': '#22c55e',
        'ghost': 'rgba(255, 255, 255, 0.4)',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
