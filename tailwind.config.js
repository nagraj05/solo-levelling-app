/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      // Keep in sync with src/constants/palette.ts.
      colors: {
        canvas: '#05070D',
        surface: '#09121D',
        raised: '#102030',
        line: '#1D3247',
        ink: '#F2F8FF',
        muted: '#8DA4BB',
        accent: '#7C5CFC',
        shadow: '#A78BFA',
        success: '#37D67A',
        danger: '#FF6262',
        system: '#4CC9FF',
        gold: '#FFB84D',
      },
      // Each weight is its own font file, so never add font-bold on top of these.
      fontFamily: {
        display: ['Rajdhani_700Bold'],
        label: ['Rajdhani_600SemiBold'],
      },
    },
  },
  plugins: [],
};
