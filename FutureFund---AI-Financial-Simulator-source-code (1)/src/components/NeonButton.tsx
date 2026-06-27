import { type ReactNode } from 'react';

interface NeonButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit';
}

export function NeonButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
}: NeonButtonProps) {
  const base = 'inline-flex items-center justify-center font-heading font-bold rounded-lg transition-all duration-200 cursor-pointer';

  const variants = {
    primary:
      'bg-primary text-background hover:shadow-[0_0_20px_rgba(0,240,255,0.5)] hover:brightness-110 active:brightness-90',
    secondary:
      'bg-transparent text-primary border-2 border-primary hover:shadow-[0_0_15px_rgba(0,240,255,0.3)] hover:bg-primary/10',
    ghost:
      'bg-transparent text-foreground hover:text-primary hover:bg-white/5',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-8 py-3.5 text-base',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${sizes[size]} ${disabled ? 'opacity-40 cursor-not-allowed' : ''} ${className}`}
    >
      {children}
    </button>
  );
}
