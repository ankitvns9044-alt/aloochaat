/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        jcb: {
          yellow: '#FFC928',
          gold: '#FFB300',
          amber: '#FF8A00',
          orange: '#FF6D00',
          deepbrown: '#50301F',
          wood: '#754326',
          woodlight: '#945834',
          cream: '#FFF0C5',
          outline: '#241A16',
          soil: '#754326',
          grass: '#64B947',
          sky: '#39A9F5',
          dark: '#241A16',
          charcoal: '#3E2B23',
          steel: '#5A4136',
          concrete: '#D6C4A8',
        },
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', '"Silkscreen"', 'ui-monospace', 'monospace'],
        arcade: ['"Silkscreen"', '"Chakra Petch"', 'ui-monospace', 'monospace'],
        readable: ['"Chakra Petch"', '"Silkscreen"', 'system-ui', 'sans-serif'],
        mono: ['"VT323"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        sans: ['"Silkscreen"', '"Chakra Petch"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        pixel: '4px 4px 0px #241A16',
        'pixel-sm': '2px 2px 0px #241A16',
        'pixel-lg': '6px 6px 0px #241A16',
        'pixel-yellow': '0 4px 0 #b86500, 4px 6px 0 #241A16',
        'arcade-card': '0 5px 0 #241A16, inset 0 2px 0 rgba(255,240,197,0.28)',
      },
    },
  },
  plugins: [],
};
