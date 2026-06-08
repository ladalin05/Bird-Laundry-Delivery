/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: 'class',
    content: [
        './app/components/**/*.{vue,js,ts}',
        './app/layouts/**/*.vue',
        './app/pages/**/*.vue',
        './app/composables/**/*.{js,ts}',
        './app/plugins/**/*.{js,ts}',
        './app/app.{js,ts,vue}',
        './app/error.{js,ts,vue}',
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'Noto Sans Khmer', 'ui-sans-serif', 'system-ui', 'sans-serif'],
            },
            colors: {
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                primary: {
                    DEFAULT: "var(--primary)",
                    foreground: "hsl(var(--primary-foreground))",
                    hover: "var(--primary-hover)",
                    ring: "var(--primary-ring)",
                },
                secondary: {
                    DEFAULT: "var(--secondary)",
                    foreground: "hsl(var(--secondary-foreground))",
                    hover: "var(--secondary-hover)",
                    ring: "var(--secondary-ring)",
                },
                destructive: {
                    DEFAULT: "var(--destructive)",
                    foreground: "hsl(var(--destructive-foreground))",
                    hover: "var(--destructive-hover)",
                    ring: "var(--destructive-ring)",
                },
                success: {
                    DEFAULT: "var(--success)",
                    foreground: "hsl(var(--success-foreground))",
                },
                warning: {
                    DEFAULT: "var(--warning)",
                    foreground: "hsl(var(--warning-foreground))",
                },
                info: {
                    DEFAULT: "var(--info)",
                    foreground: "hsl(var(--info-foreground))",
                },
                muted: {
                    DEFAULT: "hsl(var(--muted))",
                    foreground: "hsl(var(--muted-foreground))",
                },
                accent: {
                    DEFAULT: "hsl(var(--accent))",
                    foreground: "hsl(var(--accent-foreground))",
                },
                popover: {
                    DEFAULT: "hsl(var(--popover))",
                    foreground: "hsl(var(--popover-foreground))",
                },
                card: {
                    DEFAULT: "hsl(var(--card))",
                    foreground: "hsl(var(--card-foreground))",
                },
                page: "hsl(var(--page-bg))",
                misti: {
                    cyan: {
                        DEFAULT: "var(--misti-cyan)",
                        hover: "var(--misti-cyan-hover)",
                        ring: "var(--misti-cyan-ring)",
                    },
                    orange: {
                        DEFAULT: "var(--misti-orange)",
                        hover: "var(--misti-orange-hover)",
                        ring: "var(--misti-orange-ring)",
                    },
                    green: {
                        DEFAULT: "var(--misti-green)",
                        hover: "var(--misti-green-hover)",
                        ring: "var(--misti-green-ring)",
                    },
                    gold: {
                        DEFAULT: "var(--misti-gold)",
                        hover: "var(--misti-gold-hover)",
                        ring: "var(--misti-gold-ring)",
                    },
                    purple: {
                        DEFAULT: "var(--misti-purple)",
                        hover: "var(--misti-purple-hover)",
                        ring: "var(--misti-purple-ring)",
                    },
                    yellow: {
                        DEFAULT: "var(--misti-yellow)",
                        hover: "var(--misti-yellow-hover)",
                        ring: "var(--misti-yellow-ring)",
                    },
                    red: {
                        DEFAULT: "var(--misti-red)",
                        hover: "var(--misti-red-hover)",
                        ring: "var(--misti-red-ring)",
                    },
                    neutral: {
                        900: "hsl(var(--misti-neutral-900))",
                        800: "hsl(var(--misti-neutral-800))",
                        700: "hsl(var(--misti-neutral-700))",
                        600: "hsl(var(--misti-neutral-600))",
                        500: "hsl(var(--misti-neutral-500))",
                        400: "hsl(var(--misti-neutral-400))",
                        300: "hsl(var(--misti-neutral-300))",
                        200: "hsl(var(--misti-neutral-200))",
                        100: "hsl(var(--misti-neutral-100))",
                    },
                    tel: {
                        DEFAULT: "var(--misti-tel)",
                        hover: "var(--misti-tel-hover)",
                        ring: "var(--misti-tel-ring)",
                    }
                },
            },
            borderRadius: {
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
            },
        },
    },
    plugins: [require("tailwindcss-animate")],
}
