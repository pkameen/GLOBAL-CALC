import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'emerald' | 'gold' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: ReactNode;
}

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  className = '',
  disabled,
  ...props
}: ButtonProps) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed select-none';

  const variants = {
    primary: 'bg-[#101827] hover:bg-[#192536] text-white focus:ring-[#101827] shadow-sm active:translate-y-px',
    emerald: 'bg-[#10B981] hover:bg-[#059669] text-white focus:ring-[#10B981] shadow-sm active:translate-y-px',
    gold: 'bg-[#D6B875] hover:bg-[#B69854] text-[#101827] font-semibold focus:ring-[#D6B875] shadow-sm active:translate-y-px',
    secondary: 'bg-[#192536] hover:bg-[#223247] text-white focus:ring-[#192536] shadow-sm active:translate-y-px',
    outline: 'border border-[#E5E9F0] bg-white hover:bg-[#F5F7FA] hover:border-[#CBD5E1] text-[#101827] focus:ring-[#101827] shadow-xs active:translate-y-px',
    ghost: 'bg-transparent hover:bg-[#E5E9F0]/60 text-[#192536] focus:ring-[#CBD5E1]',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white focus:ring-rose-500 shadow-sm active:translate-y-px',
  };

  const sizes = {
    xs: 'text-xs min-h-[34px] px-2.5 py-1 gap-1.5',
    sm: 'text-xs min-h-[40px] px-3.5 py-1.5 gap-1.5',
    md: 'text-sm min-h-[44px] px-4 py-2 gap-2',
    lg: 'text-base min-h-[48px] px-5 py-2.5 gap-2.5',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : icon ? (
        <span className="shrink-0">{icon}</span>
      ) : null}
      {children}
    </button>
  );
};
