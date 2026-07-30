/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],

  theme: {
    extend: {
      /* Premium Font Family */
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          '"Helvetica Neue"',
          "sans-serif",
        ],
      },

      /* Typography Scale */
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1.2" }],
        sm: ["0.875rem", { lineHeight: "1.5" }],
        base: ["1rem", { lineHeight: "1.5" }],
        lg: ["1.125rem", { lineHeight: "1.5" }],
        xl: ["1.25rem", { lineHeight: "1.5" }],
        "2xl": ["1.5rem", { lineHeight: "1.5" }],
        "3xl": ["1.875rem", { lineHeight: "1.2" }],
        "4xl": ["2.25rem", { lineHeight: "1.2" }],
        "5xl": ["3rem", { lineHeight: "1.2" }],
      },

      /* Premium Color Palette */
      colors: {
        primary: {
          50: "#faf8f3",
          100: "#f5f1eb",
          200: "#ede7dd",
          300: "#e5ddd0",
          400: "#d7ccc8",
          500: "#bcaaa4",
          600: "#a0826d",
          700: "#8d6e63",
          800: "#6d4c41",
          900: "#5d4037",
          DEFAULT: "var(--color-primary)",
          light: "var(--color-primary-light)",
          lighter: "var(--color-primary-lighter)",
          hover: "var(--color-primary-hover)",
          active: "var(--color-primary-active)",
        },
        secondary: {
          DEFAULT: "var(--color-bg-secondary)",
        },
        success: {
          50: "#f1f8f4",
          100: "#dbeee8",
          200: "#c5e4dc",
          300: "#a8d5c9",
          400: "#6fa89f",
          500: "#558b84",
          600: "#4a7a73",
          700: "#3d6560",
          800: "#2f524e",
          900: "#1f3a36",
          DEFAULT: "var(--color-success)",
          light: "var(--color-success-light)",
        },
        warning: {
          50: "#fef6f0",
          100: "#fce8d8",
          200: "#f9dac5",
          300: "#f5c9a8",
          400: "#f0b68a",
          500: "#d4945a",
          600: "#b87d4e",
          700: "#9a6542",
          800: "#7c4d35",
          900: "#5e3528",
          DEFAULT: "var(--color-warning)",
          light: "var(--color-warning-light)",
        },
        danger: {
          50: "#fef5f5",
          100: "#fae5e5",
          200: "#f5d1d1",
          300: "#f0b3b3",
          400: "#e89999",
          500: "#d4696f",
          600: "#b85a60",
          700: "#9c4b50",
          800: "#803c40",
          900: "#642d31",
          DEFAULT: "var(--color-danger)",
          light: "var(--color-danger-light)",
        },
        info: {
          50: "#f0f6f8",
          100: "#dce9f0",
          200: "#c8dce8",
          300: "#aecce0",
          400: "#8eb5d8",
          500: "#7a9ec9",
          600: "#6887b8",
          700: "#5670a7",
          800: "#445996",
          900: "#324285",
          DEFAULT: "var(--color-info)",
          light: "var(--color-info-light)",
        },
      },

      /* Premium Border Radius */
      borderRadius: {
        none: "0",
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        full: "var(--radius-full)",
      },

      /* Border Colors with CSS Variables */
      borderColor: {
        DEFAULT: "var(--color-border)",
        border: "var(--color-border)",
        light: "var(--color-border-light)",
      },

      /* Background Colors */
      backgroundColor: {
        primary: "var(--color-bg-primary)",
        secondary: "var(--color-bg-secondary)",
        tertiary: "var(--color-bg-tertiary)",
        quaternary: "var(--color-bg-quaternary)",
        glass: "var(--glass-bg)",
      },

      /* Text Colors */
      textColor: {
        primary: "var(--color-text-primary)",
        secondary: "var(--color-text-secondary)",
        tertiary: "var(--color-text-tertiary)",
        quaternary: "var(--color-text-quaternary)",
        text: {
          primary: "var(--color-text-primary)",
          secondary: "var(--color-text-secondary)",
          tertiary: "var(--color-text-tertiary)",
          quaternary: "var(--color-text-quaternary)",
        },
      },

      /* Premium Shadows */
      boxShadow: {
        none: "var(--shadow-none)",
        xs: "var(--shadow-xs)",
        sm: "var(--shadow-sm)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        xl: "var(--shadow-xl)",
        "2xl": "var(--shadow-2xl)",
      },

      /* Spacing System */
      spacing: {
        0: "var(--space-0)",
        1: "var(--space-1)",
        2: "var(--space-2)",
        3: "var(--space-3)",
        4: "var(--space-4)",
        6: "var(--space-6)",
        8: "var(--space-8)",
        10: "var(--space-10)",
        12: "var(--space-12)",
        16: "var(--space-16)",
        20: "var(--space-20)",
        24: "var(--space-24)",
      },

      /* Transitions */
      transitionDuration: {
        fast: "var(--transition-fast)",
        base: "var(--transition-base)",
        slow: "var(--transition-slow)",
      },

      /* Glassmorphism */
      backdropBlur: {
        glass: "var(--glass-backdrop)",
      },

      /* Gradient Presets - token-driven */
      backgroundImage: {
        "gradient-primary": "linear-gradient(135deg, var(--gradient-primary-from) 0%, var(--gradient-primary-to) 100%)",
        "gradient-success": "linear-gradient(135deg, var(--gradient-success-from) 0%, var(--gradient-success-to) 100%)",
        "gradient-premium": "linear-gradient(135deg, var(--gradient-premium-from) 0%, var(--gradient-premium-mid) 50%, var(--gradient-premium-to) 100%)",
      },

      /* Animations */
      animation: {
        pulse: "pulse 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-in": "fadeIn 0.3s ease-in",
        "slide-up": "slideUp 0.3s ease-out",
        "scale-in": "scaleIn 0.2s ease-out",
      },

      keyframes: {
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        scaleIn: {
          "0%": { transform: "scale(0.95)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
    },
  },

  plugins: [],

  darkMode: false,

  corePlugins: {
    preflight: true,
  },
};

module.exports = config;
