import { type ReactNode } from 'react';

interface GlowTextProps {
  children: ReactNode;
  color?: 'cyan' | 'magenta' | 'gold';
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span';
  className?: string;
}

export function GlowText({ children, color = 'cyan', as: Tag = 'span', className = '' }: GlowTextProps) {
  const glowClass = {
    cyan: 'text-glow-cyan',
    magenta: 'text-glow-magenta',
    gold: 'text-gold drop-shadow-[0_0_10px_rgba(255,215,0,0.5)]',
  }[color];

  return (
    <Tag className={`${glowClass} ${className}`}>
      {children}
    </Tag>
  );
}
