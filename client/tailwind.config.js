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
          primary: '#FF5A36',
          hover: '#E94727',
          light: '#FFF0EB',
          soft: '#FFE3DB',
          dark: '#C93A20',
          // keep legacy aliases so existing references resolve cleanly
          secondary: '#E94727',
          accent: '#FFF0EB',
          mint: '#22C55E',
          darkPrimary: '#FF5A36',
          darkAccent: '#FFE3DB',
        },
        surface: {
          lightBg: '#FFFAF8',
          lightCard: '#FFFFFF',
          lightBorder: '#EDE7E3',
          darkBg: '#0F0F10',
          darkSurface: '#19191B',
          darkCard: '#19191B',
          darkElevated: '#222225',
          darkBorder: '#2A2A2D',
        },
        txt: {
          primaryLight: '#171717',
          secondaryLight: '#737373',
          mutedLight: '#A1A1AA',
          primaryDark: '#F5F5F5',
          secondaryDark: '#A1A1AA',
          mutedDark: '#71717A',
        },
        state: {
          online: '#22C55E',
          success: '#22C55E',
          error: '#EF4444',
          warning: '#F59E0B',
        }
      },
      borderRadius: {
        'r-sm': '10px',
        'r-input': '14px',
        'r-btn': '14px',
        'r-card': '16px',
        'r-bubble': '20px',
        // Backward-compat aliases
        'nexo-sm': '10px',
        'nexo-md': '14px',
        'nexo-lg': '18px',
        'nexo-btn': '14px',
        'nexo-card': '16px',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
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
