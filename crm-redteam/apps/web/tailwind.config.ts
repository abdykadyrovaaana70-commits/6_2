import type { Config } from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: 'hsl(var(--card))',
        border: 'hsl(var(--border))',
        primary: 'hsl(var(--primary))',
        muted: 'hsl(var(--muted))',
      },
      boxShadow: { glow: '0 24px 80px rgba(37, 99, 235, .22)' },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;
