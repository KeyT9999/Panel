/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Photoshop-like dark theme palette
        ps: {
          bg: {
            primary: '#1e1e1e',
            secondary: '#2d2d2d',
            tertiary: '#383838',
            hover: '#404040',
          },
          text: {
            primary: '#e0e0e0',
            secondary: '#a0a0a0',
            muted: '#6b6b6b',
          },
          border: {
            DEFAULT: '#3d3d3d',
            active: '#505050',
          },
          accent: {
            purple: '#7c5cfc',
            'purple-hover': '#6a4de6',
            blue: '#3b82f6',
            'blue-hover': '#2563eb',
          },
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],

  // ============================================
  // UXP Compatibility Notes
  // ============================================
  // Adobe UXP supports a SUBSET of CSS. Only use these
  // TailwindCSS utility categories in this plugin:
  //
  // ✅ SAFE to use:
  //   - Layout: flex, grid, block, hidden, overflow
  //   - Spacing: p-*, m-*, gap-*
  //   - Sizing: w-*, h-*, min-w-*, max-w-*
  //   - Typography: text-*, font-*, leading-*, tracking-*
  //   - Borders: border-*, rounded-*
  //   - Backgrounds: bg-*
  //   - Colors: text-*, bg-*, border-*
  //   - Flexbox/Grid: flex-*, justify-*, items-*, grid-cols-*
  //   - Opacity: opacity-*
  //   - Cursor: cursor-*
  //
  // ⚠️ AVOID (may not work in UXP):
  //   - animation-*, transition-*, transform-*
  //   - backdrop-*, filter-*, blur-*
  //   - ring-*, shadow-* (limited support)
  //   - scroll-*, snap-*
  //   - @apply with complex selectors
  //
  // If any CSS doesn't work in UXP, fallback to plain CSS
  // in index.css or component-level CSS.
  // ============================================
};
