/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        slate: {50:'#FAF7F0',100:'#F5F0E5',200:'#E5E0D3',300:'#D8D2C2',400:'#B7B3A6',500:'#6B6960',600:'#5F584C',700:'#524A3E',800:'#463D32',900:'#463D32',950:'#2E281F'},
        stone: {50:'#FAF7F0',100:'#F5F0E5',200:'#E5E0D3',300:'#D8D2C2',400:'#B7B3A6',500:'#6B6960',600:'#5F584C',700:'#524A3E',800:'#463D32',900:'#463D32',950:'#2E281F'},
        emerald: {50:'#F4F6EF',100:'#E8ECDF',200:'#D3DAC4',300:'#B7C3A0',400:'#87966A',500:'#5C6E47',600:'#485B38',700:'#6F7F55',800:'#485B38',900:'#3B4B2E',950:'#2F3C25'},
        teal: {50:'#F4F6EF',100:'#E8ECDF',200:'#D3DAC4',300:'#B7C3A0',400:'#87966A',500:'#5C6E47',600:'#485B38',700:'#6F7F55',800:'#485B38',900:'#3B4B2E',950:'#2F3C25'},
        amber: {50:'#F5F0E5',100:'#F1E7D3',200:'#E8D7B8',300:'#DFC8A2',400:'#D6B98C',500:'#BE9C69',600:'#8A6D42',700:'#6F5734',800:'#5A472B',900:'#463722',950:'#2F2517'},
        primary: '#485B38', secondary: '#87966A', sage: '#B7C3A0', sand: '#D6B98C', ivory: '#F5F0E5', earth: '#463D32',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      borderColor: { DEFAULT: '#E5E0D3' },
    },
  },
  plugins: [],
}
