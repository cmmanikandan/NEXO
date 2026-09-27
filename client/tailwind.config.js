/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#5B1B66',       // Deep Violet
          secondary: '#8B3FA3',     // Electric Violet
          accent: '#EEDCF5',        // Soft Lavender
          mint: '#20C997',          // Fresh Mint
          darkPrimary: '#A855C7',
          darkAccent: '#C084FC',
        },
        surface: {
          lightBg: '#FAF8FC',
          darkBg: '#0F0B12',
          darkCard: '#18121C',
          darkBorder: '#281E2E',
          lightCard: '#FFFFFF',
          lightBorder: '#EFE7F5',
        },
        txt: {
          primaryLight: '#17131A',
          secondaryLight: '#74707A',
          primaryDark: '#FFFFFF',
          secondaryDark: '#AAA3B0',
        },
        state: {
          success: '#22C55E',
          error: '#EF4444',
          warning: '#F59E0B',
        }
      },
      borderRadius: {
        'nexo-sm': '10px',
        'nexo-md': '16px',
        'nexo-lg': '22px',
        'nexo-btn': '18px',
        'nexo-card': '24px',
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-subtle': 'pulse 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'ripple': 'ripple 2s linear infinite',
      },
      keyframes: {
        ripple: {
          '0%': { transform: 'scale(0.8)', opacity: '1' },
          '100%': { transform: 'scale(2.2)', opacity: '0' },
        }
      }
    },
  },
  plugins: [],
}
