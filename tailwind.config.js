/** Color values mirror src/constants/theme.ts */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        background: '#0A0A0F',
        surface: '#14141F',
        surface2: '#1E1E2E',
        border: '#2A2A3A',
        primary: '#6C5CE7',
        secondary: '#00CEC9',
        success: '#00B894',
        warning: '#FDCB6E',
        danger: '#FF6B6B',
        content: '#FFFFFF',
        dim: '#8B8BA3',
        muted: '#5A5A72',
      },
      borderRadius: { card: '12px', btn: '10px', img: '8px' },
    },
  },
  plugins: [],
};
