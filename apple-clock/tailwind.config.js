/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      borderRadius: {
        card: '28px',
        btn: '18px',
      },
      fontFamily: {
        sf: [
          '-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"',
          '"SF Pro Text"', '"Helvetica Neue"', 'Helvetica', 'Arial',
          '"PingFang SC"', '"Microsoft YaHei"', 'sans-serif',
        ],
        mono: ['"SF Mono"', '"Cascadia Code"', 'Consolas', 'monospace'],
      },
      colors: {
        glass: {
          light: 'rgba(255,255,255,0.12)',
          DEFAULT: 'rgba(255,255,255,0.08)',
          strong: 'rgba(255,255,255,0.15)',
        },
        'space-black': '#0a0a0f',
        'space-blue': '#0d1117',
        'space-navy': '#0f0d1a',
      },
      animation: {
        'breathe': 'breathe 20s ease-in-out infinite',
        'float': 'float 30s ease-in-out infinite',
        'glow-pulse': 'glow-pulse 8s ease-in-out infinite',
        'fade-in': 'fade-in 0.6s ease-out',
        'scale-in': 'scale-in 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        breathe: {
          '0%, 100%': { opacity: '0.85' },
          '50%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 40px rgba(120,120,255,0.05)' },
          '50%': { boxShadow: '0 0 60px rgba(120,120,255,0.12)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.92)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}
