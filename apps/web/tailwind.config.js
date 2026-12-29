/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        plate: {
          ground: '#F5F4F6',
          warm: '#FAF6F5',
          cool: '#EEF3EF',
          ink: '#16181A',
          muted: '#555A60',
          hairline: '#C9C7C4',
          seal: '#DCDDF3',
          sealInk: '#2E3266',
          verified: '#156F52',
          vermilion: '#B4342B',
          amber: '#9A5B13',
        },
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
