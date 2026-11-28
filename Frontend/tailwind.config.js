/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: ["class"],
  theme: {
  	extend: {
  		fontFamily: {
  			sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
  			'body-sm': ['Inter', 'sans-serif'],
  			'body-md': ['Inter', 'sans-serif'],
  			'body-lg': ['Inter', 'sans-serif'],
  			'title-md': ['Inter', 'sans-serif'],
  			'label-mono-sm': ['"JetBrains Mono"', 'monospace'],
  			'label-mono-md': ['"JetBrains Mono"', 'monospace'],
  			'headline-sm': ['"Plus Jakarta Sans"', 'sans-serif'],
  			'headline-md': ['"Plus Jakarta Sans"', 'sans-serif'],
  			'headline-xl': ['"Plus Jakarta Sans"', 'sans-serif'],
  			'display-lg': ['"Plus Jakarta Sans"', 'sans-serif'],
  		},
  		fontSize: {
  			'body-sm': ['12px', { lineHeight: '18px', letterSpacing: '0.01em', fontWeight: '400' }],
  			'body-md': ['13px', { lineHeight: '20px', letterSpacing: '0em', fontWeight: '400' }],
  			'body-lg': ['15px', { lineHeight: '24px', letterSpacing: '0em', fontWeight: '400' }],
  			'label-mono-sm': ['10px', { lineHeight: '14px', letterSpacing: '0.04em', fontWeight: '500' }],
  			'label-mono-md': ['12px', { lineHeight: '16px', letterSpacing: '0.02em', fontWeight: '500' }],
  			'title-md': ['16px', { lineHeight: '22px', letterSpacing: '-0.005em', fontWeight: '600' }],
  			'headline-sm': ['18px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '600' }],
  			'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '-0.015em', fontWeight: '600' }],
  			'headline-xl': ['32px', { lineHeight: '40px', letterSpacing: '-0.025em', fontWeight: '600' }],
  		},
  		spacing: {
  			'space-xs': '0.25rem',
  			'space-sm': '0.5rem',
  			'space-md': '1rem',
  			'space-lg': '1.5rem',
  			'space-xl': '2.5rem',
  			'gutter-mobile': '0.75rem',
  			'gutter': '1.25rem',
  			'margin-mobile': '1rem',
  			'margin': '2rem',
  		},
  		colors: {
  			brand: {
  				'50': '#eef2ff',
  				'100': '#e0e7ff',
  				'400': '#818cf8',
  				'500': '#6366f1',
  				'600': '#4f46e5',
  				'700': '#4338ca',
  			},
  			surface: {
  				DEFAULT: '#0f131d',
  				card: 'rgba(17, 24, 39, 0.75)',
  				border: 'rgba(255, 255, 255, 0.08)',
  				hover: 'rgba(255, 255, 255, 0.04)',
  			},
  			'surface-container': '#1c1f2a',
  			'surface-container-low': '#171b26',
  			'surface-container-lowest': '#0a0e18',
  			'surface-container-high': '#262a35',
  			'surface-container-highest': '#313540',
  			'surface-bright': '#353944',
  			'on-surface': '#dfe2f1',
  			'on-surface-variant': '#c7c4d7',
  			'outline': '#908fa0',
  			'outline-variant': '#464554',
  			'primary-container': '#8083ff',
  			'on-primary-container': '#0d0096',
  			'tertiary': '#bdc2ff',
  			'tertiary-container': '#7c87f3',
  			obsidian: {
  				'950': '#060709',
  				'900': '#0B0D13',
  				'850': '#0F121C',
  				'800': '#151926',
  				'750': '#1C2234',
  				'700': '#242C43',
  				'600': '#364163',
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			neutral: {
  				'100': '#f5f5f5',
  				'200': '#e5e5e5',
  				'300': '#d4d4d4',
  				'400': '#a3a3a3',
  				'500': '#737373',
  				'600': '#525252',
  				'700': '#404040',
  				'800': '#262626',
  				'900': '#171717'
  			},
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
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		boxShadow: {
  			'glow-violet': '0 0 50px -10px rgba(139, 92, 246, 0.25)',
  			'glow-cyan': '0 0 50px -10px rgba(6, 182, 212, 0.25)',
  			'glow-amber': '0 0 50px -10px rgba(245, 158, 11, 0.25)',
  			'obsidian': '0 20px 40px -15px rgba(0, 0, 0, 0.7), inset 0 1px 0 0 rgba(255, 255, 255, 0.08)'
  		},
  		animation: {
  			'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
  			'shimmer': 'shimmer 2.5s linear infinite',
  		},
  		keyframes: {
  			shimmer: {
  				'0%': { backgroundPosition: '-200% 0' },
  				'100%': { backgroundPosition: '200% 0' }
  			}
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
}

module.exports = config
