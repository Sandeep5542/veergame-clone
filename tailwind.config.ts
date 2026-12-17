/* VeerGame Clone — Tailwind Config mapped from design tokens */
/* Uses tokens.css custom properties — replica-brand only changes accent values */

import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Background
        bg: {
          base: 'var(--color-bg-base)',
          elevated: 'var(--color-bg-elevated)',
          overlay: 'var(--color-bg-overlay)',
          card: 'var(--color-bg-card)',
        },
        // Surface
        surface: {
          base: 'var(--color-surface-base)',
          elevated: 'var(--color-surface-elevated)',
          sheet: 'var(--color-surface-sheet)',
        },
        // Border
        border: {
          DEFAULT: 'var(--color-border-default)',
          input: 'var(--color-border-input)',
          focus: 'var(--color-border-focus)',
          hairline: 'var(--color-border-hairline)',
        },
        // Text
        text: {
          primary: 'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
          tertiary: 'var(--color-text-tertiary)',
          inverse: 'var(--color-text-inverse)',
          disabled: 'var(--color-text-disabled)',
        },
        // Accent (replica-brand replaces these values in tokens.css)
        accent: {
          base: 'var(--color-accent-base)',
          gradient: 'var(--color-accent-gradient)',
          'gradient-alt': 'var(--color-accent-gradient-alt)',
          on: 'var(--color-accent-on-accent)',
          subtle: 'var(--color-accent-subtle)',
          'subtle-alt': 'var(--color-accent-subtle-alt)',
        },
        // Danger
        danger: {
          base: 'var(--color-danger-base)',
          subtle: 'var(--color-danger-subtle)',
          on: 'var(--color-danger-on-danger)',
          secondary: 'var(--color-danger-secondary)',
          'secondary-subtle': 'var(--color-danger-secondary-subtle)',
        },
        // Success
        success: {
          base: 'var(--color-success-base)',
          subtle: 'var(--color-success-subtle)',
          on: 'var(--color-success-on-success)',
          secondary: 'var(--color-success-secondary)',
        },
        // Warning
        warning: {
          base: 'var(--color-warning-base)',
          subtle: 'var(--color-warning-subtle)',
          on: 'var(--color-warning-on-warning)',
        },
        // Info
        info: {
          base: 'var(--color-info-base)',
          subtle: 'var(--color-info-subtle)',
          on: 'var(--color-info-on-info)',
        },
        // VIP
        vip: {
          gold: 'var(--color-vip-gold)',
          'gold-subtle': 'var(--color-vip-gold-subtle)',
          purple: 'var(--color-vip-purple)',
          'purple-subtle': 'var(--color-vip-purple-subtle)',
          teal: 'var(--color-vip-teal)',
          'teal-subtle': 'var(--color-vip-teal-subtle)',
          green: 'var(--color-vip-green)',
          'green-subtle': 'var(--color-vip-green-subtle)',
        },
        // Overlay
        overlay: {
          backdrop: 'var(--color-overlay-backdrop)',
          modal: 'var(--color-overlay-modal)',
          sheet: 'var(--color-overlay-sheet)',
        },
      },

      fontFamily: {
        base: ['var(--font-base)'],
        mono: ['var(--font-mono)'],
        display: ['var(--font-display)'],
        price: ['var(--font-price)'],
      },

      fontSize: {
        xs: ['var(--font-size-xs)', { lineHeight: 'var(--font-line-height-xs)' }],
        sm: ['var(--font-size-sm)', { lineHeight: 'var(--font-line-height-sm)' }],
        base: ['var(--font-size-base)', { lineHeight: 'var(--font-line-height-base)' }],
        lg: ['var(--font-size-lg)', { lineHeight: 'var(--font-line-height-lg)' }],
        xl: ['var(--font-size-xl)', { lineHeight: 'var(--font-line-height-xl)' }],
        '2xl': ['var(--font-size-2xl)', { lineHeight: 'var(--font-line-height-2xl)' }],
        '3xl': ['var(--font-size-3xl)', { lineHeight: 'var(--font-line-height-3xl)' }],
        '4xl': ['var(--font-size-4xl)', { lineHeight: 'var(--font-line-height-4xl)' }],
      },

      fontWeight: {
        normal: 'var(--font-weight-normal)',
        medium: 'var(--font-weight-medium)',
        semibold: 'var(--font-weight-semibold)',
        bold: 'var(--font-weight-bold)',
      },

      spacing: {
        '0': 'var(--space-0)',
        '1': 'var(--space-1)',
        '2': 'var(--space-2)',
        '3': 'var(--space-3)',
        '4': 'var(--space-4)',
        '5': 'var(--space-5)',
        '6': 'var(--space-6)',
        '8': 'var(--space-8)',
        '10': 'var(--space-10)',
        '12': 'var(--space-12)',
        '16': 'var(--space-16)',
        '20': 'var(--space-20)',
        // Component-specific
        'comp-xs': 'var(--space-component-xs)',
        'comp-sm': 'var(--space-component-sm)',
        'comp-md': 'var(--space-component-md)',
        'comp-lg': 'var(--space-component-lg)',
        'comp-xl': 'var(--space-component-xl)',
      },

      borderRadius: {
        none: 'var(--radius-none)',
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
        '2xl': 'var(--radius-2xl)',
        full: 'var(--radius-full)',
        card: 'var(--radius-card)',
        button: 'var(--radius-button)',
        modal: 'var(--radius-modal)',
      },

      boxShadow: {
        none: 'var(--shadow-none)',
        xs: 'var(--shadow-xs)',
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
        xl: 'var(--shadow-xl)',
        '2xl': 'var(--shadow-2xl)',
        inner: 'var(--shadow-inner)',
        focus: 'var(--shadow-focus)',
        'focus-inset': 'var(--shadow-focus-inset)',
        elevated: 'var(--shadow-elevated)',
        card: 'var(--shadow-card)',
        modal: 'var(--shadow-modal)',
      },

      transitionDuration: {
        instant: 'var(--duration-instant)',
        fast: 'var(--duration-fast)',
        base: 'var(--duration-base)',
        slow: 'var(--duration-slow)',
        slower: 'var(--duration-slower)',
      },

      transitionTimingFunction: {
        linear: 'var(--easing-linear)',
        'ease-out': 'var(--easing-ease-out)',
        'ease-in': 'var(--easing-ease-in)',
        'ease-in-out': 'var(--easing-ease-in-out)',
        spring: 'var(--easing-spring)',
        bounce: 'var(--easing-bounce)',
      },

      zIndex: {
        base: 'var(--z-base)',
        dropdown: 'var(--z-dropdown)',
        sticky: 'var(--z-sticky)',
        modal: 'var(--z-modal)',
        popover: 'var(--z-popover)',
        toast: 'var(--z-toast)',
        tooltip: 'var(--z-tooltip)',
      },

      maxWidth: {
        app: 'var(--max-width)',
        content: 'var(--content-max-width)',
      },

      height: {
        header: 'var(--header-height)',
        'action-bar': 'var(--action-bar-height)',
        'submit-bar': 'var(--submit-bar-height)',
        'btn-sm': 'var(--btn-height-sm)',
        'btn-md': 'var(--btn-height-md)',
        'btn-lg': 'var(--btn-height-lg)',
        'btn-xl': 'var(--btn-height-xl)',
        'input-sm': 'var(--input-height-sm)',
        'input-md': 'var(--input-height-md)',
        'input-lg': 'var(--input-height-lg)',
      },

      width: {
        'modal-max': 'var(--modal-max-width)',
        'toast-max': 'var(--toast-max-width)',
      },

      padding: {
        modal: 'var(--modal-padding)',
        toast: 'var(--toast-padding)',
        card: 'var(--card-padding)',
      },

      gap: {
        card: 'var(--card-gap)',
      },

      screens: {
        xs: 'var(--breakpoint-xs)',
        sm: 'var(--breakpoint-sm)',
        md: 'var(--breakpoint-md)',
        lg: 'var(--breakpoint-lg)',
        xl: 'var(--breakpoint-xl)',
        '2xl': 'var(--breakpoint-2xl)',
      },
    },
  },
  plugins: [],
};

export default config;