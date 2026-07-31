/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#14333A',
        sand: '#F3ECDD',
        sandDark: '#E8DCC4',
        ink: '#23302B',
        amber: '#C97A2B',
        amberDark: '#A8621E',
        seal: '#8C3B2E',
        gold: '#B98B34',
      },
      fontFamily: {
        display: ['Cairo', 'sans-serif'],
        body: ['Tajawal', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
