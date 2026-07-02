import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#F4F5FC',
        surface: '#FFFFFF',
        primary: {
          DEFAULT: '#4F46E5',
          dark: '#4338CA',
          light: '#EEF0FD',
        },
        border: '#E7E8F3',
        muted: '#8A8AA3',
        danger: { light: '#FDEAEA', DEFAULT: '#DC2626' },
        warning: { light: '#FEF3E2', DEFAULT: '#D97706' },
        success: { light: '#E9F9EF', DEFAULT: '#16A34A' },
      },
      borderRadius: {
        card: '16px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,0.04), 0 1px 6px rgba(16,24,40,0.05)',
      },
    },
  },
  plugins: [],
};
export default config;
