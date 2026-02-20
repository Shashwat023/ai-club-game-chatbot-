/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'neon-cyan':    '#00f5ff',
        'neon-blue':    '#0066ff',
        'neon-purple':  '#9b00ff',
        'neon-teal':    '#00ffc8',
        'danger-red':   '#ff1a1a',
        'warn-orange':  '#ff6a00',
        'warn-yellow':  '#ffd700',
        'dark-900':     '#05080f',
        'dark-800':     '#080d18',
        'dark-700':     '#0d1626',
        'dark-600':     '#111d35',
        'panel-bg':     'rgba(8,13,24,0.9)',
      },
      fontFamily: {
        orbitron:  ['Orbitron', 'monospace'],
        mono:      ['"Share Tech Mono"', 'monospace'],
      },
      boxShadow: {
        'glow-cyan':   '0 0 8px #00f5ff, 0 0 24px #00f5ff55',
        'glow-blue':   '0 0 8px #0066ff, 0 0 24px #0066ff55',
        'glow-red':    '0 0 8px #ff1a1a, 0 0 24px #ff1a1a55',
        'glow-orange': '0 0 8px #ff6a00, 0 0 24px #ff6a0055',
        'glow-purple': '0 0 8px #9b00ff, 0 0 24px #9b00ff55',
        'glow-gold':   '0 0 8px #ffd700, 0 0 24px #ffd70055',
        'inner-cyan':  'inset 0 0 20px #00f5ff22',
      },
      animation: {
        'pulse-slow':     'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'glow-pulse':     'glowPulse 2s ease-in-out infinite',
        'flicker':        'flicker 0.15s infinite',
        'scan':           'scanLine 4s linear infinite',
        'spin-slow':      'spin 8s linear infinite',
        'float':          'float 6s ease-in-out infinite',
        'ticker':         'ticker 20s linear infinite',
        'danger-pulse':   'dangerPulse 0.8s ease-in-out infinite',
      },
      keyframes: {
        glowPulse: {
          '0%, 100%': { filter: 'brightness(1) blur(0px)' },
          '50%':       { filter: 'brightness(1.4) blur(1px)' },
        },
        flicker: {
          '0%, 100%': { opacity: '1' },
          '50%':       { opacity: '0.6' },
        },
        scanLine: {
          '0%':   { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':       { transform: 'translateY(-10px)' },
        },
        ticker: {
          '0%':   { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(-100%)' },
        },
        dangerPulse: {
          '0%, 100%': { boxShadow: '0 0 8px #ff1a1a, 0 0 24px #ff1a1a55' },
          '50%':       { boxShadow: '0 0 20px #ff1a1a, 0 0 60px #ff1a1aaa' },
        },
      },
    },
  },
  plugins: [],
}
