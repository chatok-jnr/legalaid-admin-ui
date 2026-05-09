/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',

  theme: {
    extend: {
      colors: {
        bg: {
          base: '#EDF4FA',
          surface: '#E4EEF7',
          elevated: '#DCE8F3',
          hover: '#D2E1EE',
          border: '#C1D4E4',
        },

        primary: {
          DEFAULT: '#3B82F6',
          hover: '#2563EB',
          muted: '#93C5FD',
          subtle: '#DBEAFE',
        },

        accent: {
          DEFAULT: '#0EA5E9',
          hover: '#0284C7',
          subtle: '#E0F2FE',
        },

        text: {
          primary: '#0F172A',
          secondary: '#334155',
          muted: '#64748B',
          inverse: '#FFFFFF',
        },

        status: {
          success: '#10B981',
          successBg: '#DDFBEF',

          warning: '#F59E0B',
          warningBg: '#FEF3C7',

          danger: '#EF4444',
          dangerBg: '#FEE2E2',

          info: '#3B82F6',
          infoBg: '#DBEAFE',

          purple: '#8B5CF6',
          purpleBg: '#EDE9FE',
        },
      },

      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },

      boxShadow: {
        card:
          '0 2px 6px rgba(15,23,42,0.04), 0 10px 24px rgba(59,130,246,0.05)',

        elevated:
          '0 6px 18px rgba(15,23,42,0.06), 0 14px 34px rgba(59,130,246,0.08)',

        dropdown:
          '0 18px 40px rgba(15,23,42,0.12)',
      },

      borderRadius: {
        DEFAULT: '0.9rem',
        lg: '1.1rem',
        xl: '1.4rem',
        '2xl': '1.8rem',
      },

      animation: {
        'fade-in': 'fadeIn 0.18s ease-out',
        'slide-in': 'slideIn 0.22s ease-out',
      },

      keyframes: {
        fadeIn: {
          '0%': {
            opacity: '0',
            transform: 'translateY(4px)',
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },

        slideIn: {
          '0%': {
            opacity: '0',
            transform: 'translateX(-8px)',
          },
          '100%': {
            opacity: '1',
            transform: 'translateX(0)',
          },
        },
      },
    },
  },

  plugins: [],
}