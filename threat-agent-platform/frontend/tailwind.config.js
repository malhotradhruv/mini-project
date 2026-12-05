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
        sans: ['var(--font-body)'],
        mono: ['var(--font-outlier)'],
        display: ['var(--font-display)'],
      },
      colors: {
        paper: {
          DEFAULT: 'var(--color-paper)',
          2: 'var(--color-paper-2)',
          3: 'var(--color-paper-3)',
        },
        ink: {
          DEFAULT: 'var(--color-ink)',
          2: 'var(--color-ink-2)',
          muted: 'var(--color-muted)',
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          ink: 'var(--color-accent-ink)',
          focus: 'var(--color-focus)',
        },
        rule: 'var(--color-rule)',
        obsidian: {
          bg: 'var(--color-paper)',
          bgSub: 'var(--color-paper-2)',
          surface: 'var(--color-paper-2)',
          surfaceSub: 'var(--color-paper-3)',
          border: 'var(--color-rule)',
          borderSubtle: 'var(--color-rule)',
          borderHighlight: 'var(--color-rule)',
          text: 'var(--color-ink)',
          titanium: 'var(--color-ink-2)',
          muted: 'var(--color-muted)',
          dim: 'var(--color-muted)',
          sage: 'var(--color-green)',
          teal: 'var(--color-accent-text)',
          cyan: 'var(--color-accent-text)',
          amber: 'var(--heat-4)',
          red: 'var(--color-error)',
        },
      },
      borderRadius: {
        card: 'var(--radius-card)',
        well: 'var(--radius-well)',
        pill: 'var(--radius-pill)',
      },
      boxShadow: {
        obsidianSm: 'var(--shadow-card)',
        obsidianMd: 'var(--shadow-card)',
        obsidianLg: 'var(--shadow-card)',
      },
    },
  },
  plugins: [],
}
