/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#07080c',
        charcoal: '#111218',
        'cinema-card': '#161821',
        crimson: {
          DEFAULT: '#dc2626',
          hover: '#b91c1c',
          glow: '#ef4444',
        },
        'amber-gold': {
          DEFAULT: '#f59e0b',
          soft: '#fbbf24',
          muted: '#d97706',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        cinema: '0 24px 60px -15px rgba(0, 0, 0, 0.85)',
        'crimson-glow': '0 0 28px -4px rgba(220, 38, 38, 0.5)',
        'gold-glow': '0 0 22px -4px rgba(245, 158, 11, 0.4)',
      },
    },
  },
  plugins: [],
};
