/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f4f8',
          100: '#d9e2f0',
          200: '#b3c5e0',
          300: '#8ca7d0',
          400: '#668ac0',
          500: '#1e3a5f', // Navy principal
          600: '#1a3352',
          700: '#162b45',
          800: '#122338',
          900: '#0e1b2b'
        },
        alerta: {
          rojo: '#dc2626',
          amarillo: '#f59e0b',
          verde: '#10b981'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
      }
    }
  },
  plugins: []
};
