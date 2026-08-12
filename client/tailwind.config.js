/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'system-ui', 'sans-serif'],
      },
      colors: {
        bg: {
          DEFAULT: 'var(--bg)',
          deep: 'var(--bg-deep)'
        },
        surface: {
          1: 'var(--surface-1)',
          2: 'var(--surface-2)',
          3: 'var(--surface-3)',
        },
        primary: {
          DEFAULT: 'var(--primary)',
          dim: 'var(--primary-dim)',
          glow: 'var(--primary-glow)'
        },
        accent: {
          DEFAULT: 'var(--accent)',
          dim: 'var(--accent-dim)'
        },
        danger: {
          DEFAULT: 'var(--danger)',
          dim: 'var(--danger-dim)'
        },
        success: {
          DEFAULT: 'var(--success)',
          dim: 'var(--success-dim)'
        },
        warning: {
          DEFAULT: 'var(--warning)',
          dim: 'var(--warning-dim)'
        },
        purple: {
          DEFAULT: 'var(--purple)',
          dim: 'var(--purple-dim)'
        },
        text: {
          1: 'var(--text-1)',
          2: 'var(--text-2)',
          3: 'var(--text-3)',
          inv: 'var(--text-inv)',
        }
      },
      animation: {
        'fade-slide-up': 'fadeSlideUp 0.4s ease both',
        'fade-in': 'fadeIn 0.3s ease both',
        'tab-slide': 'tabSlide 0.25s ease both',
        'shimmer': 'shimmer 2s infinite linear',
        'spin-slow': 'spin360 3s infinite linear',
        'pulse-glow': 'pulseGlow 2s infinite',
        'float-orb': 'floatOrb 8s infinite',
        'scan-line': 'scanLine 3s infinite linear',
        'breathe': 'breathe 2s infinite ease-in-out'
      }
    },
  },
  plugins: [],
}
