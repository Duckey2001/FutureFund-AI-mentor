import { useState, useMemo } from 'react';
import { GlowText } from '../components/GlowText';
import { GlassCard } from '../components/GlassCard';
import { NeonButton } from '../components/NeonButton';
import { useDashboard } from '../hooks/useDashboard';
import { useNavigate } from 'react-router-dom';
import { isDemoMode, demoStore } from '../lib/demoStore';
import { Clock, TrendingUp, TrendingDown, Activity, Filter } from 'lucide-react';

// ── Minimal Impact type ───────────────────────────────────
interface Decision {
  id: string;
  title: string;
  description: string;
  choice: number;
  feedback: string;
  healthDelta: number;
  wealthDelta: number;
  sequence: number;
  date: string;
}

const AGE_FILTERS = ['All', 'Teens (14-17)', 'Early Career (18-25)', 'Mid Career (26-40)', 'Peak (41-55)', 'Retirement (56+)'] as const;

function classifyAgeFilter(title: string, _description: string): string {
  const t = title.toLowerCase();
  if (t.includes('summer') || t.includes('birthday')) return AGE_FILTERS[1];
  if (t.includes('student') || t.includes('credit') || t.includes('first job')) return AGE_FILTERS[2];
  if (t.includes('home') || t.includes('startup') || t.includes('corporate')) return AGE_FILTERS[3];
  if (t.includes('windfall') || t.includes('college fund') || t.includes('crash') || t.includes('career pivot')) return AGE_FILTERS[4];
  if (t.includes('retire') || t.includes('social security')) return AGE_FILTERS[5];
  return AGE_FILTERS[1];
}

export default function HistoryPage() {
  const navigate = useNavigate();
  const { loading } = useDashboard();
  const [filter, setFilter] = useState<string>('All');

  // Gather decisions from demo store or use empty array
  const decisions: Decision[] = useMemo(() => {
    if (!isDemoMode()) return [];
    return demoStore.scenarios.map((s) => ({
      id: s.id,
      title: s.title,
      description: s.description,
      choice: s.user_choice,
      feedback: s.ai_feedback,
      healthDelta: s.impact.health_score,
      wealthDelta: s.impact.net_worth,
      sequence: s.sequence_number,
      date: s.created_at,
    }));
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'All') return decisions;
    return decisions.filter((d) => classifyAgeFilter(d.title, d.description) === filter);
  }, [decisions, filter]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => b.sequence - a.sequence);
  }, [filtered]);

  const totalWealthChange = decisions.reduce((sum, d) => sum + d.wealthDelta, 0);
  const totalHealthChange = decisions.reduce((sum, d) => sum + d.healthDelta, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-gold/30 border-t-gold animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative">
      <div className="fixed inset-0 bg-dotgrid-glow opacity-30" />

      <div className="relative z-10 max-w-6xl mx-auto p-4 sm:p-6 space-y-6 pb-24">

        {/* ── Header ────────────────────────────────── */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Clock size={14} className="text-gold" />
            <span className="text-[10px] font-sans text-gold uppercase tracking-widest">
              Decision Log &bull; Timeline View
            </span>
          </div>
          <GlowText as="h1" color="gold" className="text-3xl sm:text-4xl font-heading font-black tracking-tight">
            Scenario History
          </GlowText>
          <p className="text-muted font-sans text-sm mt-1 max-w-xl">
            Every decision you&apos;ve made shapes your financial future. Review your past choices and learn from your journey.
          </p>
        </div>

        {/* ── Summary Stats ────────────────────────── */}
        {decisions.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <GlassCard className="!p-4 !rounded-xl text-center">
              <p className="text-2xl font-heading font-bold text-foreground">{decisions.length}</p>
              <p className="text-[10px] font-sans text-muted uppercase tracking-wider mt-1">Decisions Made</p>
            </GlassCard>
            <GlassCard className="!p-4 !rounded-xl text-center">
              <p className="text-2xl font-heading font-bold text-gold">
                {totalWealthChange >= 0 ? '+' : ''}${Math.abs(totalWealthChange).toLocaleString()}
              </p>
              <p className="text-[10px] font-sans text-muted uppercase tracking-wider mt-1">Total Wealth Change</p>
            </GlassCard>
            <GlassCard className="!p-4 !rounded-xl text-center">
              <p className={`text-2xl font-heading font-bold ${totalHealthChange >= 0 ? 'text-success' : 'text-danger'}`}>
                {totalHealthChange >= 0 ? '+' : ''}{totalHealthChange}
              </p>
              <p className="text-[10px] font-sans text-muted uppercase tracking-wider mt-1">Total Health Change</p>
            </GlassCard>
            <GlassCard className="!p-4 !rounded-xl text-center">
              <p className="text-2xl font-heading font-bold text-primary">
                {totalWealthChange >= 0 ? 'Profitable' : 'Loss'}
              </p>
              <p className="text-[10px] font-sans text-muted uppercase tracking-wider mt-1">Verdict</p>
            </GlassCard>
          </div>
        )}

        {/* ── Filter chips ─────────────────────────── */}
        {decisions.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <Filter size={14} className="text-muted" />
            {AGE_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-sans font-bold transition-all cursor-pointer ${
                  filter === f
                    ? 'bg-gold/15 text-gold border border-gold/30'
                    : 'bg-surface/20 text-muted border border-border/40 hover:border-gold/20 hover:text-foreground'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        )}

        {/* ── Timeline ─────────────────────────────── */}
        {sorted.length === 0 ? (
          <GlassCard className="!p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <Activity size={40} className="text-muted/30" />
              <div>
                <GlowText as="h3" color="gold" className="text-lg font-heading font-bold mb-1">
                  No decisions recorded yet
                </GlowText>
                <p className="text-muted font-sans text-sm max-w-md mx-auto">
                  Your financial timeline will appear here as you make decisions in your simulation. Each choice creates a new entry in your history.
                </p>
              </div>
              <NeonButton variant="secondary" size="sm" onClick={() => navigate('/dashboard')}>
                Go to Dashboard
              </NeonButton>
            </div>
          </GlassCard>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-4 sm:left-6 top-0 bottom-0 w-px bg-gradient-to-b from-gold/40 via-primary/20 to-transparent" />

            <div className="space-y-4">
              {sorted.map((decision) => {
                const isPositive = decision.healthDelta >= 0;
                const dateStr = new Date(decision.date).toLocaleDateString('en-US', {
                  month: 'short', day: 'numeric', year: 'numeric',
                });

                return (
                  <div key={decision.id} className="relative pl-10 sm:pl-12">
                    {/* Timeline dot */}
                    <div
                      className={`absolute left-[10px] sm:left-[18px] top-2 w-3 h-3 rounded-full border-2 ${
                        isPositive
                          ? 'border-success bg-success/20'
                          : 'border-danger bg-danger/20'
                      }`}
                    />

                    <GlassCard
                      className={`!p-4 !rounded-xl border-l-2 ${
                        isPositive ? '!border-l-success/30' : '!border-l-danger/30'
                      }`}
                    >
                      {/* Sequence & date */}
                      <div className="flex items-center gap-2 text-[10px] font-sans text-muted mb-2">
                        <span className="bg-surface/40 px-2 py-0.5 rounded font-bold">
                          #{decision.sequence}
                        </span>
                        <span>{dateStr}</span>
                      </div>

                      {/* Title & description */}
                      <h3 className="text-sm font-heading font-bold text-foreground mb-1">
                        {decision.title}
                      </h3>
                      <p className="text-xs font-sans text-muted leading-relaxed mb-3">
                        Chose option {String.fromCharCode(65 + decision.choice)}
                      </p>

                      {/* Impacts */}
                      <div className="flex gap-3 flex-wrap">
                        <div className="flex items-center gap-1.5">
                          {decision.healthDelta >= 0
                            ? <TrendingUp size={12} className="text-success" />
                            : <TrendingDown size={12} className="text-danger" />
                          }
                          <span className={`text-xs font-sans font-bold ${isPositive ? 'text-success' : 'text-danger'}`}>
                            {decision.healthDelta >= 0 ? '+' : ''}{decision.healthDelta} HP
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {decision.wealthDelta >= 0
                            ? <TrendingUp size={12} className="text-success" />
                            : <TrendingDown size={12} className="text-danger" />
                          }
                          <span className={`text-xs font-sans font-bold ${decision.wealthDelta >= 0 ? 'text-success' : 'text-danger'}`}>
                            {decision.wealthDelta >= 0 ? '+' : ''}${Math.abs(decision.wealthDelta).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* AI Feedback */}
                      {decision.feedback && (
                        <div className="mt-2 pt-2 border-t border-border/30 text-xs font-sans text-foreground/70 italic leading-relaxed">
                          &ldquo;{decision.feedback}&rdquo;
                        </div>
                      )}
                    </GlassCard>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── CTA ───────────────────────────────────── */}
        <div className="flex justify-center gap-4 pt-2">
          <NeonButton variant="secondary" size="sm" onClick={() => navigate('/dashboard')}>
            &larr; Back to Dashboard
          </NeonButton>
          <NeonButton size="sm" onClick={() => navigate('/time-machine')}>
            Try Time Machine &rarr;
          </NeonButton>
        </div>
      </div>
    </div>
  );
}
