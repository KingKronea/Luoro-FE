import React from 'react';
import { clsx } from '@/utils/format';

const variants = {
  primary: 'bg-primary hover:bg-primary-dark text-white font-bold shadow-lg shadow-primary/30',
  secondary: 'border-[1.5px] border-primary text-primary bg-transparent hover:bg-primary/5',
  ghost: 'border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 bg-transparent hover:border-primary hover:text-primary',
  danger: 'bg-red-600 hover:bg-red-700 text-white font-bold',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  icon,
  disabled,
  loading = false,
  ...props
}) {
  return (
    <button
      disabled={disabled || loading}
      className={clsx(
        'inline-flex items-center justify-center gap-1.5 rounded-lg transition-all duration-150 font-medium',
        variants[variant],
        sizes[size],
        (disabled || loading) && 'opacity-50 cursor-not-allowed',
        className
      )}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
      ) : (
        icon && <span className="material-symbols-outlined" style={{ fontSize: 16 }}>{icon}</span>
      )}
      {children}
    </button>
  );
}
