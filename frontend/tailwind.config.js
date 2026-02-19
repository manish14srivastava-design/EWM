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
        background: '#1a1a1a',
        card: '#2a2a2a',
        primary: {
          DEFAULT: '#d97706',
          foreground: '#ffffff',
        },
        secondary: {
          DEFAULT: '#3a3a3a',
          foreground: '#f8fafc',
        },
        accent: {
          DEFAULT: '#eab308',
          foreground: '#000000',
        },
        muted: {
          DEFAULT: '#4a4a4a',
          foreground: '#94a3b8',
        },
        border: '#3a3a3a',
        input: '#2a2a2a',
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
      backgroundImage: {
        'texture': "url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27100%27 height=%27100%27%3E%3Cfilter id=%27noise%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.9%27 numOctaves=%274%27 /%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23noise)%27 opacity=%270.05%27/%3E%3C/svg%3E')",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}