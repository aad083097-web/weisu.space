import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // === Velvet Aurora · 极光织绒 ===
        // 所有颜色值使用 CSS 变量，自动响应 prefers-color-scheme
        ink: {
          950: 'rgb(var(--c-ink-950) / <alpha-value>)',
          900: 'rgb(var(--c-ink-900) / <alpha-value>)',
          800: 'rgb(var(--c-ink-800) / <alpha-value>)',
          700: 'rgb(var(--c-ink-700) / <alpha-value>)',
          600: 'rgb(var(--c-ink-600) / <alpha-value>)',
          500: 'rgb(var(--c-ink-500) / <alpha-value>)',
        },
        cream: {
          50: 'rgb(var(--c-cream-50) / <alpha-value>)',
          100: 'rgb(var(--c-cream-100) / <alpha-value>)',
          200: 'rgb(var(--c-cream-200) / <alpha-value>)',
          300: 'rgb(var(--c-cream-300) / <alpha-value>)',
          400: 'rgb(var(--c-cream-400) / <alpha-value>)',
          500: 'rgb(var(--c-cream-500) / <alpha-value>)',
        },
        gold: {
          50: 'rgb(var(--c-gold-50) / <alpha-value>)',
          100: 'rgb(var(--c-gold-100) / <alpha-value>)',
          200: 'rgb(var(--c-gold-200) / <alpha-value>)',
          300: 'rgb(var(--c-gold-300) / <alpha-value>)',
          400: 'rgb(var(--c-gold-400) / <alpha-value>)',
          500: 'rgb(var(--c-gold-500) / <alpha-value>)',
          600: 'rgb(var(--c-gold-600) / <alpha-value>)',
        },
        rose: {
          50: 'rgb(var(--c-rose-50) / <alpha-value>)',
          100: 'rgb(var(--c-rose-100) / <alpha-value>)',
          200: 'rgb(var(--c-rose-200) / <alpha-value>)',
          300: 'rgb(var(--c-rose-300) / <alpha-value>)',
          400: 'rgb(var(--c-rose-400) / <alpha-value>)',
          500: 'rgb(var(--c-rose-500) / <alpha-value>)',
          600: 'rgb(var(--c-rose-600) / <alpha-value>)',
        },
        aurora: {
          violet: 'rgb(var(--c-aurora-violet) / <alpha-value>)',
          magenta: 'rgb(var(--c-aurora-magenta) / <alpha-value>)',
          pink: 'rgb(var(--c-aurora-pink) / <alpha-value>)',
          peach: 'rgb(var(--c-aurora-peach) / <alpha-value>)',
          mint: 'rgb(var(--c-aurora-mint) / <alpha-value>)',
          cyan: 'rgb(var(--c-aurora-cyan) / <alpha-value>)',
          dusk: 'rgb(var(--c-aurora-dusk) / <alpha-value>)',
        },
      },
      fontFamily: {
        serif: ['"Fraunces"', '"Cormorant Garamond"', '"Noto Serif SC"', 'Georgia', 'serif'],
        display: ['"Fraunces"', '"Noto Serif SC"', 'Georgia', 'serif'],
        body: ['"Inter"', '"Noto Sans SC"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      letterSpacing: {
        widest: '0.32em',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        velvet: '0 30px 80px -20px rgba(123, 92, 255, 0.25)',
        glow: '0 0 60px rgba(199, 125, 187, 0.35)',
        'glow-mint': '0 0 60px rgba(125, 211, 192, 0.3)',
        'inner-line': 'inset 0 1px 0 rgba(255, 255, 255, 0.06)',
      },
      animation: {
        'aurora-shift': 'auroraShift 18s ease-in-out infinite',
        'aurora-pulse': 'auroraPulse 8s ease-in-out infinite',
        'shimmer-text': 'shimmerText 6s linear infinite',
        'float-slow': 'floatSlow 9s ease-in-out infinite',
        'fade-up': 'fadeUp 0.9s cubic-bezier(0.2, 0.6, 0.2, 1) both',
        'fade-in': 'fadeIn 1s ease-out both',
        'rotate-slow': 'rotateSlow 40s linear infinite',
        'grain': 'grain 8s steps(10) infinite',
      },
      keyframes: {
        auroraShift: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)', filter: 'hue-rotate(0deg)' },
          '33%': { transform: 'translate3d(-8%, 6%, 0) scale(1.1)', filter: 'hue-rotate(20deg)' },
          '66%': { transform: 'translate3d(6%, -4%, 0) scale(1.05)', filter: 'hue-rotate(-15deg)' },
        },
        auroraPulse: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '0.85' },
        },
        shimmerText: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-14px) rotate(2deg)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(28px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        rotateSlow: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        grain: {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '10%': { transform: 'translate(-3%, -2%)' },
          '20%': { transform: 'translate(3%, 1%)' },
          '30%': { transform: 'translate(-2%, 3%)' },
          '40%': { transform: 'translate(2%, -3%)' },
          '50%': { transform: 'translate(-3%, 2%)' },
          '60%': { transform: 'translate(3%, -1%)' },
          '70%': { transform: 'translate(-1%, -3%)' },
          '80%': { transform: 'translate(2%, 3%)' },
          '90%': { transform: 'translate(-2%, 1%)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
