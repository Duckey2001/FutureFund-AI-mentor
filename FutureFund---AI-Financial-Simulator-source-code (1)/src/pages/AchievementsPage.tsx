import { useState, useMemo, useEffect, useRef } from 'react';
import { GlowText } from '../components/GlowText';
import { GlassCard } from '../components/GlassCard';
import { NeonButton } from '../components/NeonButton';
import { useDashboard } from '../hooks/useDashboard';
import { useNavigate } from 'react-router-dom';
import { Lock, Unlock, Filter } from 'lucide-react';
import BADGES, {
  type BadgeDefinition,
  type BadgeCategory,
  type ProfileSummary,
  TIER_META,
  countUnlocked,
  getBadgesByCategory,
} from '../lib/achievements';

// ── Utility: format a number compactly ───────────────────────
function fmtCompact(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n}`;
}

// ── Particle background (shared time-machine style) ──────────
function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const particles: { x: number; y: number; vx: number; vy: number; r: number; alpha: number }[] = [];

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.5 + 0.5,
        alpha: Math.random() * 0.4 + 0.1,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 215, 0, ${p.alpha})`;
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}

// ── Single Badge Card ────────────────────────────────────────
function BadgeCard({
  badge,
  unlocked,
  data,
  completedCount,
}: {
  badge: BadgeDefinition;
  unlocked: boolean;
  data: ProfileSummary;
  completedCount: number;
}) {
  const tierMeta = TIER_META[badge.tier];
  const Icon = badge.icon;
  const progress = badge.progress?.(data, completedCount);
  const pct = progress ? Math.min((progress.current / progress.target) * 100, 100) : 0;

  return (
    <div
      className={`relative group rounded-2xl border transition-all duration-300 ${
        unlocked
          ? 'border-primary/20 bg-surface/60 shadow-[0_0_20px_rgba(0,240,255,0.08)]'
          : 'border-border/40 bg-surface/30 opacity-55 grayscale-[40%]'
      }`}
    >
      {/* Tier color accent bar */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl transition-all duration-300"
        style={{ background: unlocked ? tierMeta.color : 'transparent' }}
      />

      <div className="p-4 sm:p-5 space-y-3">
        {/* Icon container */}
        <div
          className="relative w-14 h-14 rounded-xl flex items-center justify-center mx-auto transition-all duration-300"
          style={{
            background: unlocked
              ? `linear-gradient(135deg, ${tierMeta.color}22, transparent)`
              : 'rgba(42,42,74,0.3)',
            boxShadow: unlocked ? `0 0 20px ${tierMeta.glow}` : 'none',
          }}
        >
          <Icon
            size={26}
            className="transition-all duration-300"
            style={{
              color: unlocked ? tierMeta.color : 'rgba(136,136,170,0.5)',
              filter: unlocked ? `drop-shadow(0 0 6px ${tierMeta.glow})` : 'none',
            }}
          />

          {/* Unlocked sparkle ring */}
          {unlocked && (
            <div
              className="absolute inset-0 rounded-xl animate-pulse"
              style={{
                boxShadow: `inset 0 0 12px ${tierMeta.glow}`,
                opacity: 0.4,
              }}
            />
          )}
        </div>

        {/* Tier badge */}
        <div className="flex justify-center">
          <span
            className="text-[10px] font-sans font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
            style={{
              color: unlocked ? tierMeta.color : 'rgba(136,136,170,0.6)',
              background: unlocked ? `${tierMeta.color}15` : 'transparent',
              border: `1px solid ${unlocked ? tierMeta.color + '40' : 'rgba(42,42,74,0.6)'}`,
            }}
          >
            {tierMeta.label}
          </span>
        </div>

        {/* Name & description */}
        <div className="text-center space-y-1">
          <h3
            className={`text-sm font-heading font-bold transition-colors ${
              unlocked ? 'text-foreground' : 'text-muted/60'
            }`}
          >
            {badge.name}
          </h3>
          <p className="text-[11px] font-sans text-muted leading-relaxed">
            {badge.description}
          </p>
        </div>

        {/* Status indicator */}
        {unlocked ? (
          <div className="flex items-center justify-center gap-1.5">
            <Unlock size={12} className="text-success" />
            <span className="text-[10px] font-sans font-bold text-success uppercase tracking-wider">
              Unlocked
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-1.5">
            <Lock size={12} className="text-muted/40" />
            <span className="text-[10px] font-sans text-muted/40 uppercase tracking-wider">
              Locked
            </span>
          </div>
        )}

        {/* Progress bar */}
        {!unlocked && progress && (
          <div className="space-y-1">
            <div className="flex justify-between text-[9px] font-sans text-muted/60">
              <span>{badge.category === 'wealth' ? fmtCompact(progress.current) : progress.current}</span>
              <span>{badge.category === 'wealth' ? fmtCompact(progress.target) : progress.target}</span>
            </div>
            <div className="w-full h-1 rounded-full bg-border/50 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  background: `linear-gradient(90deg, ${tierMeta.color}, ${tierMeta.color}88)`,
                  boxShadow: `0 0 6px ${tierMeta.glow}`,
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Category Filter Tabs ─────────────────────────────────────
const CATS: { key: BadgeCategory | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'wealth', label: 'Wealth' },
  { key: 'scenario', label: 'Scenarios' },
  { key: 'health', label: 'Health' },
  { key: 'special', label: 'Special' },
];

// ── Main Page ────────────────────────────────────────────────
export default function AchievementsPage() {
  const navigate = useNavigate();
  const { profile, completedIds, loading } = useDashboard();
  const [filter, setFilter] = useState<BadgeCategory | 'all'>('all');

  // Derive profile summary
  const data: ProfileSummary = useMemo(
    () => ({
      net_worth: profile?.net_worth ?? 0,
      health_score: profile?.health_score ?? 0,
      simulation_age: profile?.simulation_age ?? 16,
    }),
    [profile],
  );

  const completedCount = completedIds.length;

  // Unlock status
  const unlockedSet = useMemo(() => {
    const set = new Set<string>();
    BADGES.forEach((b) => {
      if (b.check(data, completedCount)) set.add(b.id);
    });
    return set;
  }, [data, completedCount]);

  const { unlocked, total } = useMemo(
    () => countUnlocked(data, completedCount),
    [data, completedCount],
  );

  const filteredBadges = useMemo(
    () => getBadgesByCategory(filter),
    [filter],
  );

  // ── Loading state ────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-gold/30 border-t-gold animate-spin" />
          <p className="text-muted font-sans text-sm">Loading achievement databanks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative">
      {/* Background */}
      <div className="fixed inset-0 bg-dotgrid-glow opacity-30" />
      <ParticleField />

      <div className="relative z-10 max-w-7xl mx-auto p-4 sm:p-6 space-y-6 pb-24">
        {/* ── Hero Header ────────────────────────────────── */}
        <div className="relative overflow-hidden rounded-2xl border border-gold/20 p-6 sm:p-8">
          {/* Decorative rings */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="absolute rounded-full border border-gold/10"
                style={{
                  width: `${180 + i * 100}px`,
                  height: `${180 + i * 100}px`,
                  top: '50%',
                  right: '5%',
                  transform: 'translate(50%, -50%)',
                  animation: `spin ${14 + i * 5}s linear infinite`,
                  opacity: 0.25 - i * 0.07,
                }}
              />
            ))}
            <style>{`
              @keyframes spin {
                to { transform: translate(50%, -50%) rotate(360deg); }
              }
            `}</style>
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-2 h-2 rounded-full bg-gold animate-pulse" />
              <span className="text-[10px] font-sans text-gold uppercase tracking-widest">
                Trophy Room &bull; Achievement System v1.0
              </span>
            </div>
            <GlowText
              as="h1"
              color="gold"
              className="text-3xl sm:text-5xl font-heading font-black tracking-tight"
            >
              Achievements
            </GlowText>
            <p className="text-muted font-sans text-sm mt-2 max-w-xl">
              Earn badges by making smart financial decisions, building wealth,
              and progressing through life&apos;s biggest milestones.
            </p>
          </div>
        </div>

        {/* ── Overview Stats ──────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <GlassCard className="!p-4 !rounded-xl text-center">
            <p className="text-2xl font-heading font-bold text-gold">
              {unlocked}
              <span className="text-muted text-base font-sans font-normal">/{total}</span>
            </p>
            <p className="text-[10px] font-sans text-muted uppercase tracking-wider mt-1">
              Badges Unlocked
            </p>
          </GlassCard>

          <GlassCard className="!p-4 !rounded-xl text-center">
            <p className="text-2xl font-heading font-bold text-primary">
              {data.simulation_age}
            </p>
            <p className="text-[10px] font-sans text-muted uppercase tracking-wider mt-1">
              Simulation Age
            </p>
          </GlassCard>

          <GlassCard className="!p-4 !rounded-xl text-center">
            <p className="text-2xl font-heading font-bold text-success">
              {fmtCompact(data.net_worth)}
            </p>
            <p className="text-[10px] font-sans text-muted uppercase tracking-wider mt-1">
              Net Worth
            </p>
          </GlassCard>

          <GlassCard className="!p-4 !rounded-xl text-center">
            <p className="text-2xl font-heading font-bold text-secondary">
              {completedCount}
            </p>
            <p className="text-[10px] font-sans text-muted uppercase tracking-wider mt-1">
              Decisions Made
            </p>
          </GlassCard>
        </div>

        {/* ── Filter Tabs ────────────────────────────────── */}
        <div className="flex items-center gap-2 flex-wrap">
          <Filter size={14} className="text-muted" />
          {CATS.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setFilter(cat.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-sans font-bold transition-all cursor-pointer ${
                filter === cat.key
                  ? 'bg-gold/15 text-gold border border-gold/30 shadow-[0_0_10px_rgba(255,215,0,0.15)]'
                  : 'bg-surface/20 text-muted border border-border/40 hover:border-gold/20 hover:text-foreground'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* ── Badge Grid ─────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {filteredBadges.map((badge) => (
            <BadgeCard
              key={badge.id}
              badge={badge}
              unlocked={unlockedSet.has(badge.id)}
              data={data}
              completedCount={completedCount}
            />
          ))}
        </div>

        {/* ── Empty state ────────────────────────────────── */}
        {filteredBadges.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted font-sans">No badges in this category yet.</p>
          </div>
        )}

        {/* ── CTA ────────────────────────────────────────── */}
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
