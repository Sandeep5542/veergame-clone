/* VeerGame Clone — Button Component */

'use client';

import { forwardRef, ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, variant = 'primary', size = 'md', loading = false, fullWidth = false, className, disabled, ...props }, ref) => {
    const baseStyles = `
      inline-flex items-center justify-center font-semibold transition-all duration-fast ease-out
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-base
      disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
      select-none
    `;

    const variantStyles = {
      primary: 'bg-accent-base text-accent-on hover:bg-accent-base/90 active:bg-accent-base/80',
      secondary: 'bg-surface-base text-text-primary border border-border-default hover:bg-surface-elevated active:bg-surface-elevated',
      ghost: 'bg-transparent text-accent-base hover:bg-accent-subtle active:bg-accent-subtle',
      danger: 'bg-danger-base text-danger-on hover:bg-danger-base/90 active:bg-danger-base/80',
      success: 'bg-success-base text-success-on hover:bg-success-base/90 active:bg-success-base/80',
      outline: 'bg-transparent border-2 border-accent-base text-accent-base hover:bg-accent-subtle active:bg-accent-subtle',
    };

    const sizeStyles = {
      sm: 'h-btn-sm px-3 text-sm gap-1.5',
      md: 'h-btn-md px-4 text-base gap-2',
      lg: 'h-btn-lg px-5 text-lg gap-2',
      xl: 'h-btn-xl px-6 text-xl gap-2.5',
    };

    const widthStyle = fullWidth ? 'w-full' : '';

    return (
      <button
        ref={ref}
        className={clsx(baseStyles, variantStyles[variant], sizeStyles[size], widthStyle, 'rounded-button', className)}
        disabled={disabled || loading}
        aria-busy={loading}
        {...props}
      >
        {loading && (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';