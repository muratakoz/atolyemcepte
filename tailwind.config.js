/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
  	extend: {
  		fontFamily: {
  			sans: ['Inter', 'system-ui', 'sans-serif'],
  			mono: ['Inter', 'system-ui', 'sans-serif'],
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		colors: {
  			slate: {'50': 'rgb(var(--slate-50) / <alpha-value>)','100': 'rgb(var(--slate-100) / <alpha-value>)','200': 'rgb(var(--slate-200) / <alpha-value>)','300': 'rgb(var(--slate-300) / <alpha-value>)','400': 'rgb(var(--slate-400) / <alpha-value>)','500': 'rgb(var(--slate-500) / <alpha-value>)','600': 'rgb(var(--slate-600) / <alpha-value>)','700': 'rgb(var(--slate-700) / <alpha-value>)','800': 'rgb(var(--slate-800) / <alpha-value>)','900': 'rgb(var(--slate-900) / <alpha-value>)','950': 'rgb(var(--slate-950) / <alpha-value>)'},
  			sky: {'50': '#EEF3FF','100': '#DCE7FF','200': '#BFD3FF','300': '#93B4FF','400': '#5B8CFF','500': '#2F6BFF','600': '#1C3FD6','700': '#1733A8','800': '#132A85','900': '#0F2266','950': '#0A1640'},
  			orange: {'50': '#EEF3FF','100': '#DCE7FF','200': '#BFD3FF','300': '#93B4FF','400': '#5B8CFF','500': '#2F6BFF','600': '#1C3FD6','700': '#1733A8','800': '#132A85','900': '#0F2266','950': '#0A1640'},
  			accent2: {'300':'#FFB27A','400':'#FF8A47','500':'#FF7A2F','600':'#FF5A1F'},
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			}
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
};