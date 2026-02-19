/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        primary: ['Manrope', 'sans-serif'],
        secondary: ['Oswald', 'sans-serif'],
      },
      colors: {
        background: '#020617',
        card: '#0f172a',
        primary: {
          DEFAULT: '#d97706',
          foreground: '#ffffff',
        },
        secondary: {
          DEFAULT: '#1e293b',
          foreground: '#f8fafc',
        },
        accent: {
          DEFAULT: '#eab308',
          foreground: '#000000',
        },
        muted: {
          DEFAULT: '#334155',
          foreground: '#94a3b8',
        },
        border: '#1e293b',
        input: '#1e293b',
        ring: '#d97706',
        success: '#22c55e',
        pending: '#f59e0b',
        error: '#ef4444',
      },
      borderRadius: {
        lg: '1rem',
        md: '0.75rem',
        sm: '0.5rem',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}