import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7F2',
        beige: '#F2ECE1',
        cream: '#FFFDF9',
        sand: '#E5DCCE',
        'sand-dark': '#D5C7B2',
        gold: {
          DEFAULT: '#C5A059',
          hover: '#A9833D',
          soft: '#F4ECDC',
          deep: '#8C6B2E',
        },
        rose: {
          muted: '#C88D88',
          soft: '#F6EAE8',
        },
        charcoal: {
          DEFAULT: '#1F1D1A',
          soft: '#322E29',
        },
        stone: {
          muted: '#6B6359',
          light: '#8F8578',
        },
        sage: {
          DEFAULT: '#5F7A61',
          soft: '#EBF0EB',
        },
        crimson: {
          DEFAULT: '#9E3E3E',
          soft: '#F8EBEB',
        },
      },
      fontFamily: {
        display: ['var(--font-cormorant)', 'var(--font-playfair)', 'Georgia', 'serif'],
        serif: ['var(--font-playfair)', 'var(--font-cormorant)', 'Georgia', 'serif'],
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
        bengali: ['var(--font-noto-bengali)', 'var(--font-hind-siliguri)', 'sans-serif'],
        'bengali-serif': ['var(--font-noto-serif-bengali)', 'var(--font-noto-bengali)', 'serif'],
        hind: ['var(--font-hind-siliguri)', 'var(--font-noto-bengali)', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 20px 50px -24px rgba(31, 29, 26, 0.14)',
        card: '0 10px 30px -18px rgba(31, 29, 26, 0.12)',
        subtle: '0 2px 10px -4px rgba(31, 29, 26, 0.08)',
        gold: '0 12px 28px -12px rgba(197, 160, 89, 0.45)',
      },
      borderRadius: {
        editorial: '1.25rem',
      },
      keyframes: {
        'eq-bar': {
          '0%, 100%': { transform: 'scaleY(0.35)' },
          '50%': { transform: 'scaleY(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'eq-1': 'eq-bar 0.9s ease-in-out infinite',
        'eq-2': 'eq-bar 0.7s ease-in-out infinite 0.15s',
        'eq-3': 'eq-bar 1.1s ease-in-out infinite 0.3s',
        'eq-4': 'eq-bar 0.8s ease-in-out infinite 0.45s',
        shimmer: 'shimmer 2s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
