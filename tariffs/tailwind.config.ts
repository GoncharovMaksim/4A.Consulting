import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#4F46E5',
          accent: '#22D3EE'
        }
      },
      keyframes: {
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' }
        },
        pulseRed: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(239,68,68,0.7)' },
          '50%': { boxShadow: '0 0 0 6px rgba(239,68,68,0.2)' }
        }
      },
      animation: {
        blink: 'blink 1s step-start infinite',
        pulseRed: 'pulseRed 1s ease-in-out infinite'
      }
    }
  },
  plugins: []
};

export default config;


