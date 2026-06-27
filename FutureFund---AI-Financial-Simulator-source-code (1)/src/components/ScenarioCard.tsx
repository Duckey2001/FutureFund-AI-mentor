import { type Scenario, type ScenarioOption } from '../lib/scenarios';
import { GlassCard } from './GlassCard';
import { NeonButton } from './NeonButton';
import { GlowText } from './GlowText';
import { useState } from 'react';

interface ScenarioCardProps {
  scenario: Scenario;
  onChoose: (optionIndex: number) => void;
  disabled?: boolean;
}

export function ScenarioCard({ scenario, onChoose, disabled = false }: ScenarioCardProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const handleChoose = (index: number) => {
    if (disabled || selectedIndex !== null) return;
    setSelectedIndex(index);
    onChoose(index);
  };

  return (
    <GlassCard glow="cyan" className="!p-6 !border-primary/20">
      {/* Timeline marker */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_6px_rgba(0,240,255,0.6)]" />
        <span className="text-xs font-sans text-muted tracking-widest uppercase">
          Financial Scenario
        </span>
      </div>

      <GlowText as="h2" color="cyan" className="text-xl font-heading font-bold mb-3">
        {scenario.title}
      </GlowText>

      <p className="text-foreground/80 font-sans text-sm leading-relaxed mb-6">
        {scenario.description}
      </p>

      <div className="space-y-3">
        {scenario.options.map((opt, i) => {
          const isSelected = selectedIndex === i;
          const isFirst = selectedIndex === 0 && i === 0;
          const isSecond = selectedIndex === 1 && i === 1;
          const isThird = selectedIndex === 2 && i === 2;
          const showResult = selectedIndex !== null;

          return (
            <button
              key={i}
              onClick={() => handleChoose(i)}
              disabled={disabled || selectedIndex !== null}
              className={`
                w-full text-left p-4 rounded-lg border transition-all duration-300 cursor-pointer
                ${isSelected
                  ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(0,240,255,0.2)]'
                  : selectedIndex === null
                    ? 'border-border bg-white/[0.02] hover:border-primary/40 hover:bg-primary/5 hover:shadow-[0_0_10px_rgba(0,240,255,0.1)]'
                    : 'border-border/30 bg-white/[0.01] opacity-50'
                }
                ${disabled && selectedIndex === null ? 'opacity-60 cursor-not-allowed' : ''}
                ${!disabled && selectedIndex === null ? 'cursor-pointer' : ''}
              `}
            >
              <div className="flex items-start gap-3">
                <span className={`
                  flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-heading font-bold border
                  ${isSelected
                    ? 'bg-primary text-background border-primary'
                    : 'border-border text-muted'
                  }
                `}>
                  {String.fromCharCode(65 + i)}
                </span>
                <div className="flex-1 min-w-0">
                  <p className={`font-sans font-bold text-sm ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                    {opt.label}
                  </p>
                  <p className="font-sans text-xs text-muted mt-0.5">
                    {opt.description}
                  </p>
                </div>

                {/* Show impact after selection */}
                {showResult && isSelected && (
                  <div className="flex-shrink-0 space-y-1 text-right">
                    <span className={`block text-xs font-sans font-bold ${opt.impact.health_score >= 0 ? 'text-success' : 'text-danger'}`}>
                      {opt.impact.health_score >= 0 ? '+' : ''}{opt.impact.health_score} HP
                    </span>
                    <span className={`block text-xs font-sans font-bold ${opt.impact.net_worth >= 0 ? 'text-success' : 'text-danger'}`}>
                      {opt.impact.net_worth >= 0 ? '+' : ''}${Math.abs(opt.impact.net_worth).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              {/* Feedback after selection */}
              {showResult && isSelected && (
                <div className="mt-3 pt-3 border-t border-primary/20">
                  <p className="font-sans text-xs text-foreground/70 italic leading-relaxed">
                    "{opt.feedback}"
                  </p>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </GlassCard>
  );
}
