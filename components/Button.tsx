import clsx from 'clsx';
import { ButtonHTMLAttributes, forwardRef, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, children, className, disabled, ...rest }, ref) => {
    const variantCls = {
      primary:   'btn-primary',
      secondary: 'btn-secondary',
      ghost:     'btn-ghost',
      danger:    'btn-danger',
      success:   'btn-success',
    }[variant];

    const sizeCls = {
      sm: 'py-1.5 px-3 text-xs gap-1',
      md: 'py-2 px-4 text-sm gap-1.5',
      lg: 'py-2.5 px-5 text-base gap-2',
    }[size];

    return (
      <button
        ref={ref}
        className={clsx('btn', variantCls, sizeCls, className)}
        disabled={disabled || loading}
        {...rest}
      >
        {loading ? (
          <>
            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Processing…
          </>
        ) : children}
      </button>
    );
  }
);

Button.displayName = 'Button';
export default Button;
