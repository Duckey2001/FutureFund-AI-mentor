import { type ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glow?: 'cyan' | 'magenta' | 'gold' | 'none';
  onClick?: () => void;
}

export function GlassCard({ children, className = '', glow = 'none', onClick }: GlassCardProps) {
  const glowBorder = {
    cyan: 'border-primary/30 shadow-[0_0_15px_rgba(0,240,255,0.15)]',
    magenta: 'border-secondary/30 shadow-[0_0_15px_rgba(255,0,170,0.15)]',
    gold: 'border-gold/30 shadow-[0_0_15px_rgba(255,215,0,0.15)]',
    none: 'border-white/5',
  }[glow];

  return (
    <div
      onClick={onClick}
      className={`glass-card p-6 ${glowBorder} ${onClick ? 'cursor-pointer hover:border-primary/40 hover:shadow-[0_0_20px_rgba(0,240,255,0.25)]' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
