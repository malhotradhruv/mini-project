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
        // Sentinel-AI Obsidian Intelligence Palette
        obsidian: {
          bg: '#101316',          // Main Deep Graphite Background
          bgSub: '#151B1F',       // Secondary Atmosphere Background
          surface: '#1B2428',     // Elevated Technical Surface
          surfaceSub: '#222B30',  // Secondary Interactive Surface
          border: '#28353D',      // Subtle Architectural Border
          borderSubtle: '#1E282E',// Hairline Sub-divider
          borderHighlight: '#34454F', // Hover/Active Border
          text: '#E7E5DE',        // Warm Off-White Primary Text
          muted: '#9BA6A3',       // Muted Mist Slate Secondary Text
          dim: '#657370',         // Subdued Tertiary Annotations
          sage: '#77968A',        // Muted Sage Architectural Accent
          teal: '#48B9AD',        // Primary Intelligence Accent / Telemetry
          amber: '#D59A54',       // Signal Amber Warning
          red: '#D75C60',         // Understated Critical Threat Red
        },
      },
      boxShadow: {
        obsidianSm: '0 2px 8px -2px rgba(0, 0, 0, 0.45)',
        obsidianMd: '0 8px 24px -4px rgba(0, 0, 0, 0.55)',
        obsidianLg: '0 16px 40px -8px rgba(0, 0, 0, 0.70)',
        tealGlow: '0 0 20px -4px rgba(72, 185, 173, 0.25)',
      },
    },
  },
  plugins: [],
}
