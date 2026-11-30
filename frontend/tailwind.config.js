/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        display: ['"Space Grotesk"', '"Inter"', 'sans-serif'],
      },
      colors: {
        obsidian: {
          bg: '#0B0E11',
          bgSub: '#101418',
          surface: '#151B20',
          surfaceSub: '#1C242B',
          border: '#242F38',
          borderSubtle: '#192229',
          borderHighlight: '#354552',
          text: '#ECEBE4',
          titanium: '#C8D0CE',
          muted: '#8E9B99',
          dim: '#5C6A68',
          sage: '#77968A',
          teal: '#48B9AD',
          cyan: '#7CE8DF',
          amber: '#D59A54',
          red: '#D75C60',
        },
      },
      boxShadow: {
        obsidianSm: '0 4px 16px -4px rgba(0, 0, 0, 0.55)',
        obsidianMd: '0 12px 32px -6px rgba(0, 0, 0, 0.70)',
        obsidianLg: '0 24px 60px -12px rgba(0, 0, 0, 0.85)',
        tealGlow: '0 0 28px -6px rgba(72, 185, 173, 0.35)',
      },
    },
  },
  plugins: [],
}
