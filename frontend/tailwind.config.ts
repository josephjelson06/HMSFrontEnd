import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        /* Surface tokens — wired to CSS vars in globals.css */
        surface: {
          primary: 'var(--bg-primary)',
          glass: 'var(--glass-bg)',
          dark: '#050505',
          'dark-subtle': '#121212',
          'dark-muted': '#1a1a1a',
        },
        /* Text tokens */
        content: {
          primary: 'var(--text-primary)',
          heading: '#0b132b',
          body: '#1e293b',
          label: '#0f172a',
        },
        /* Accent tokens */
        accent: {
          blue: '#3b82f6',
          orange: '#f97316',
          coral: '#f27e7e',
        },
        /* Login page background tokens */
        login: {
          light: '#eceff4',
          dark: '#040404',
        },
      },
      boxShadow: {
        'glass': 'var(--glass-shadow)',
        'glass-orange': '0 24px 70px rgba(249,115,22,0.18)',
        'glass-slate': '0 24px 64px rgba(15,23,42,0.12)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
    },
  },
  plugins: [],
};

export default config;
