/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // NEW M3 Colors (For the About page)
        'primary': '#93000B',
        'primary-container': '#B91C1C',
        'on-primary': '#FFFFFF',
        'surface': '#FFFFFF',
        'surface-container-lowest': '#FFFFFF',
        'surface-container-low': '#FFF8F7',
        'surface-container': '#FFEDEA',
        'on-surface': '#111C2D',
        'on-surface-variant': '#475569',
        'outline-variant': '#E2E8F0',
        
        // OLD Brand colors (To prevent Home & Navbar from breaking right now)
        brand: {
          red: '#A30000',
          darkRed: '#7A0000',
          white: '#FFFFFF',
          offWhite: '#F9FAFB',
          gray: '#6B7280',
          dark: '#111827'
        }
      },
      fontFamily: {
        display: ['"Source Serif 4"', 'serif'],
        serif: ['"Source Serif 4"', 'serif'],
        sans: ['"Source Sans 3"', 'sans-serif'],
      },
      borderRadius: {
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
      }
    },
  },
  plugins: [],
}