import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { GlowText } from '../components/GlowText';
import { GlassCard } from '../components/GlassCard';
import { NeonButton } from '../components/NeonButton';
import { useDashboard } from '../hooks/useDashboard';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

import {
  projectWealth,
  formatCurrency,
  wealthTier,
} from '../lib/projections';
import type { ProjectionResult } from '../lib/projections';

import {
  Home,
  Car,
  Plane,
  TrendingUp,
  PiggyBank,
  Zap,
  Clock,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

// ── Constants ────────────────────────────────────────────
const HORIZON_AGES = [25, 35, 50];

// ── Financial Grade ──────────────────────────────────────
function computeGrade(wealth: number, healthScore: number): { grade: string; color: string; label: string } {
  let base: number;
  if (wealth < 0) base = 0;
  else if (wealth < 10000) base = 40;
  else if (wealth < 50000) base = 55;
  else if (wealth < 200000) base = 65;
  else if (wealth < 500000) base = 75;
  else if (wealth < 1000000) base = 85;
  else if (wealth < 5000000) base = 92;
  else base = 98;

  const healthBonus = (healthScore - 50) * 0.1;
  const score = Math.max(0, Math.min(100, base + healthBonus));

  if (score >= 90) return { grade: 'S', color: '#ffd700', label: 'Elite' };
  if (score >= 80) return { grade: 'A', color: '#00ff88', label: 'Excellent' };
  if (score >= 70) return { grade: 'B', color: '#00f0ff', label: 'Good' };
  if (score >= 60) return { grade: 'C', color: '#ffd700', label: 'Fair' };
  if (score >= 40) return { grade: 'D', color: '#ff8800', label: 'Needs Work' };
  return { grade: 'F', color: '#ff3355', label: 'At Risk' };
}

// ── Life Snapshot Generator ─────────────────────────────
function lifeSnapshot(age: number, wealth: number, healthScore: number): { text: string; icons: { icon: typeof Home; label: string; active: boolean }[] } {
  const icons = [
    { icon: Home, label: 'Home', active: wealth > 50000 },
    { icon: Car, label: 'Car', active: wealth > 15000 },
    { icon: Plane, label: 'Travel', active: wealth > 200000 },
    { icon: TrendingUp, label: 'Investments', active: wealth > 100000 },
  ];

  let text: string;
  if (age < 30) {
    if (wealth < 10000) text = 'Focusing on building career skills and establishing an emergency fund.';
    else if (wealth < 50000) text = 'Building a solid savings base while exploring investment options.';
    else text = 'Ahead of the curve! Starting to build serious wealth early.';
  } else if (age < 40) {
    if (wealth < 50000) text = 'Mid-career stage — balancing mortgage, family, and retirement savings.';
    else if (wealth < 500000) text = 'Growing your nest egg with a diversified portfolio and career advancement.';
    else text = 'Financially robust — maximizing contributions and exploring passive income.';
  } else {
    if (wealth < 100000) text = 'Playing catch-up — focus on aggressive savings and catching market growth.';
    else if (wealth < 1000000) text = 'On track for a comfortable retirement with a balanced strategy.';
    else text = 'Financially independent — your money is working as hard as you do.';
  }

  // Health modifier
  if (healthScore < 30) text += ' Health concerns may impact earning potential.';
  else if (healthScore > 80) text += ' Excellent health supports long-term wealth building.';
  else text += ' Maintaining good health to support your financial goals.';

  return { text, icons };
}

// ── Chart Tooltip ────────────────────────────────────────
function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card !p-3 !rounded-lg text-xs font-sans space-y-1.5 min-w-[160px]">
      <p className="text-foreground font-bold mb-1">Age {label}</p>
      {payload.map((entry: any, i: number) => (
        <div key={i} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full inline-block"
              style={{ background: entry.color }}
            />
            {entry.name}
          </span>
          <span className="text-foreground font-bold">
            {formatCurrency(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

// ── Portal Loading Sequence ──────────────────────────────
function PortalLoading({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState(0);
  const messages = [
    'Calibrating quantum sensors...',
    'Loading your financial timeline...',
    'Scanning parallel investment universes...',
    'Synchronizing temporal coordinates...',
    'Portal stabilized. Welcome to the future.',
  ];

  useEffect(() => {
    if (phase >= messages.length) {
      const t = setTimeout(onDone, 400);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setPhase((p) => p + 1), 400 + phase * 300);
    return () => clearTimeout(t);
  }, [phase, onDone, messages.length]);

  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center">
      {/* Vortex ring animation */}
      <div className="relative w-40 h-40 mb-8">
        <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-[spin_4s_linear_infinite]" />
        <div className="absolute inset-2 rounded-full border-2 border-primary/30 animate-[spin_3s_linear_infinite_reverse]" />
        <div className="absolute inset-4 rounded-full border-2 border-secondary/20 animate-[spin_2s_linear_infinite]" />
        <div className="absolute inset-6 rounded-full border-2 border-primary/40 animate-[spin_1.5s_linear_infinite_reverse]" />
        <div className="absolute inset-10 rounded-full bg-primary/5 animate-pulse" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Zap size={32} className="text-primary" />
        </div>
        <style>{`
          @keyframes spin {
            to { transform: translate(-50%, -50%) rotate(360deg); }
          }
        `}</style>
      </div>

      {/* Scanning line */}
      <div className="relative w-64 h-[2px] bg-border rounded-full overflow-hidden mb-4">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary to-transparent animate-[scan_1.5s_ease-in-out_infinite]" />
        <style>{`
          @keyframes scan {
            0% { left: -100%; }
            100% { left: 100%; }
          }
        `}</style>
      </div>

      <p className="text-primary font-heading text-sm tracking-widest animate-pulse">
        {messages[Math.min(phase, messages.length - 1)]}
      </p>

      {/* Progress dots */}
      <div className="flex gap-2 mt-6">
        {messages.map((_, i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full transition-all duration-500 ${
              i < phase ? 'bg-primary shadow-[0_0_8px_rgba(0,240,255,0.5)]' : 'bg-border'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

// ── Particle Background with Mouse Response ─────────────
function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });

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

    const handleMouse = (e: MouseEvent) => {
      const rect = canvas!.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const handleLeave = () => {
      mouseRef.current = { x: -1000, y: -1000 };
    };
    canvas.addEventListener('mousemove', handleMouse);
    canvas.addEventListener('mouseleave', handleLeave);

    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.5 + 0.5,
        alpha: Math.random() * 0.5 + 0.1,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      particles.forEach((p) => {
        // Mouse repulsion
        const dx = p.x - mx;
        const dy = p.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150 && dist > 0) {
          const force = (150 - dist) / 150 * 0.6;
          p.vx += (dx / dist) * force * 0.1;
          p.vy += (dy / dist) * force * 0.1;
        }

        // Damping
        p.vx *= 0.98;
        p.vy *= 0.98;

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) { p.x = canvas.width; }
        if (p.x > canvas.width) { p.x = 0; }
        if (p.y < 0) { p.y = canvas.height; }
        if (p.y > canvas.height) { p.y = 0; }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 240, 255, ${p.alpha})`;
        ctx.fill();
      });

      // Connection lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0, 240, 255, ${0.05 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', handleMouse);
      canvas.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
    />
  );
}

// ── Animated glow rings ──────────────────────────────────
function GlowRings() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="absolute rounded-full border border-primary/10"
          style={{
            width: `${200 + i * 120}px`,
            height: `${200 + i * 120}px`,
            top: '50%',
            left: '10%',
            transform: 'translate(-50%, -50%)',
            animation: `orbit ${12 + i * 4}s linear infinite`,
            opacity: 0.3 - i * 0.08,
          }}
        />
      ))}
      <style>{`
        @keyframes orbit {
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

// ── Slider ───────────────────────────────────────────────
function SciFiSlider({
  label,
  value,
  onChange,
  min,
  max,
  step,
  unit,
  color = 'primary',
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  unit?: string;
  color?: 'primary' | 'magenta' | 'gold';
}) {
  const barColor = color === 'primary' ? 'bg-primary' : color === 'magenta' ? 'bg-secondary' : 'bg-gold';
  const glowColor = color === 'primary' ? 'rgba(0,240,255,0.3)' : color === 'magenta' ? 'rgba(255,0,170,0.3)' : 'rgba(255,215,0,0.3)';
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-sans text-muted uppercase tracking-wider">{label}</label>
        <span className={`text-sm font-heading font-bold text-${color}`}>
          {value.toLocaleString()}{unit || ''}
        </span>
      </div>
      <div className="relative h-6 flex items-center">
        <div className="w-full h-1.5 rounded-full bg-border relative">
          <div
            className={`absolute left-0 top-0 h-full rounded-full ${barColor}`}
            style={{ width: `${pct}%`, boxShadow: `0 0 8px ${glowColor}` }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div
          className={`absolute w-4 h-4 rounded-full ${barColor} shadow-[0_0_10px_${glowColor}] pointer-events-none transition-transform duration-150`}
          style={{ left: `calc(${pct}% - 8px)` }}
        />
      </div>
    </div>
  );
}

// ── Time Horizon Card ────────────────────────────────────
function TimeHorizonCard({ age, wealth, healthScore, active }: { age: number; wealth: number; healthScore: number; active: boolean }) {
  const grade = computeGrade(wealth, healthScore);
  const snapshot = lifeSnapshot(age, wealth, healthScore);

  return (
    <div
      className={`relative flex-shrink-0 w-[260px] sm:w-[280px] rounded-xl border p-4 transition-all duration-500 ${
        active
          ? 'border-primary/40 bg-surface/80 shadow-[0_0_30px_rgba(0,240,255,0.1)] scale-[1.02]'
          : 'border-border/50 bg-surface/40 opacity-70 hover:opacity-90'
      }`}
    >
      {/* Grade badge */}
      <div
        className="absolute -top-3 -right-3 w-10 h-10 rounded-full flex items-center justify-center text-sm font-heading font-black shadow-lg"
        style={{
          background: grade.color,
          color: '#0a0a1a',
          boxShadow: `0 0 16px ${grade.color}66`,
        }}
      >
        {grade.grade}
      </div>

      {/* Age header */}
      <p className="text-[10px] font-sans text-muted uppercase tracking-wider mb-0.5">Age</p>
      <p className="text-2xl font-heading font-black text-foreground">{age}</p>

      {/* Net worth */}
      <p className="text-xs font-sans text-muted mt-2">Projected Net Worth</p>
      <p className="text-lg font-heading font-bold text-primary mt-0.5">
        {formatCurrency(wealth)}
      </p>

      {/* Grade label */}
      <p className="text-[10px] font-sans" style={{ color: grade.color }}>
        {grade.label}
      </p>

      {/* Status icons */}
      <div className="flex gap-3 mt-3 pt-3 border-t border-border/50">
        {snapshot.icons.map((item, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <item.icon
              size={16}
              className={item.active ? 'text-success' : 'text-muted/40'}
            />
            <span className={`text-[8px] font-sans uppercase tracking-wider ${item.active ? 'text-success' : 'text-muted/40'}`}>
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Snapshot text */}
      <p className="text-[10px] font-sans text-muted leading-relaxed mt-2">
        {snapshot.text}
      </p>

      {/* Active glow ring */}
      {active && (
        <div className="absolute inset-0 rounded-xl border border-primary/20 pointer-events-none animate-pulse" />
      )}
    </div>
  );
}

// ── Time Ripple Effect ───────────────────────────────────
function TimeRipple({ key: trigger }: { key: number }) {
  return (
    <div className="fixed inset-0 pointer-events-none z-50" key={trigger}>
      <div className="absolute inset-0 bg-primary/[0.02] animate-[rippleExpand_1s_ease-out]" />
      <style>{`
        @keyframes rippleExpand {
          0% { opacity: 1; transform: scale(0.8); }
          100% { opacity: 0; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
}

// ── Animated Timeline ────────────────────────────────────
function Timeline({ currentAge, simAge, targetAge }: { currentAge: number; simAge: number; targetAge: number }) {
  const milestones = [18, 25, 30, 40, 50, 60, 70, 80, 90];
  const pct = Math.min(100, ((currentAge - simAge) / (targetAge - simAge)) * 100);

  return (
    <div className="w-full overflow-x-auto py-2">
      <div className="relative h-8 min-w-[600px] flex items-center">
        {/* Track */}
        <div className="absolute left-0 right-0 h-[2px] bg-border" />
        <div
          className="absolute left-0 h-[2px] bg-gradient-to-r from-primary via-secondary to-gold transition-all duration-700"
          style={{ width: `${pct}%` }}
        />

        {/* Milestones */}
        {milestones.map((age) => {
          const pos = ((age - simAge) / (targetAge - simAge)) * 100;
          if (pos < 0 || pos > 100) return null;
          const isActive = age <= currentAge;
          const isNow = age === currentAge;
          return (
            <div
              key={age}
              className="absolute flex flex-col items-center"
              style={{ left: `${pos}%`, transform: 'translateX(-50%)' }}
            >
              <div
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  isNow
                    ? 'bg-primary shadow-[0_0_12px_rgba(0,240,255,0.8)] w-3 h-3'
                    : isActive
                    ? 'bg-primary/80'
                    : 'bg-border'
                }`}
              />
              <span className={`text-[9px] font-sans mt-1 ${isNow ? 'text-primary font-bold' : 'text-muted'}`}>
                {age}
              </span>
            </div>
          );
        })}

        {/* Current marker */}
        <div
          className="absolute -top-1 transition-all duration-700"
          style={{ left: `${pct}%`, transform: 'translateX(-50%)' }}
        >
          <Clock size={12} className="text-primary" />
        </div>
      </div>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────
export default function TimeMachinePage() {
  const navigate = useNavigate();
  const { profile, loading } = useDashboard();
  const [targetAge, setTargetAge] = useState(65);
  const [aggressiveness, setAggressiveness] = useState(50);
  const [monthlyContrib, setMonthlyContrib] = useState(500);
  const [volatility, setVolatility] = useState(1.0);
  const [agePreview, setAgePreview] = useState(65);
  const [portalReady, setPortalReady] = useState(false);
  const [rippleKey, setRippleKey] = useState(0);
  const [activeHorizon, setActiveHorizon] = useState(0);
  const horizonRef = useRef<HTMLDivElement>(null);

  const simAge = profile?.simulation_age ?? 16;
  const netWorth = profile?.net_worth ?? 1000;
  const healthScore = profile?.health_score ?? 50;

  // ── Projection ────────────────────────────────────────
  const projection: ProjectionResult = useMemo(
    () =>
      projectWealth({
        startingWealth: netWorth,
        startingAge: simAge,
        targetAge,
        healthScore,
        monthlyContribution: monthlyContrib,
        aggressiveness,
        volatility,
      }),
    [netWorth, simAge, targetAge, healthScore, monthlyContrib, aggressiveness, volatility]
  );

  // ── Horizon data ──────────────────────────────────────
  const horizonData = useMemo(() => {
    return HORIZON_AGES.map((age) => {
      if (age <= simAge) {
        return { age, wealth: netWorth, healthScore };
      }
      const p = projectWealth({
        startingWealth: netWorth,
        startingAge: simAge,
        targetAge: age,
        healthScore,
        monthlyContribution: monthlyContrib,
        aggressiveness,
        volatility: 0,
      });
      return { age, wealth: p.finalWealth.moderate, healthScore };
    });
  }, [netWorth, simAge, healthScore, monthlyContrib, aggressiveness]);

  // ── Age preview data ──────────────────────────────────
  const previewData = useMemo(() => {
    return projectWealth({
      startingWealth: netWorth,
      startingAge: simAge,
      targetAge: agePreview,
      healthScore,
      monthlyContribution: monthlyContrib,
      aggressiveness,
      volatility: 0,
    });
  }, [netWorth, simAge, agePreview, healthScore, monthlyContrib, aggressiveness]);

  // ── Ripple on age change ──────────────────────────────
  const handleAgeChange = useCallback((age: number) => {
    setAgePreview(age);
    setRippleKey((k) => k + 1);
  }, []);

  // ── Horizon scroll ────────────────────────────────────
  const scrollHorizon = useCallback((dir: number) => {
    setActiveHorizon((prev) => {
      const next = Math.max(0, Math.min(HORIZON_AGES.length - 1, prev + dir));
      horizonRef.current?.children[next]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      return next;
    });
  }, []);

  const chartData = projection.points;
  const yearsToTarget = targetAge - simAge;

  // ── Loading state ─────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
          <p className="text-muted font-sans text-sm">Calibrating time stream...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative">
      {/* Portal loading sequence */}
      {!portalReady && <PortalLoading onDone={() => setPortalReady(true)} />}

      {/* Time ripple */}
      <TimeRipple key={rippleKey} />

      {/* Background effects */}
      <div className="fixed inset-0 bg-dotgrid-glow opacity-40" />
      <ParticleField />

      <div className="relative z-10 max-w-7xl mx-auto p-4 sm:p-6 space-y-6 pb-24">
        {/* ── Hero Header ────────────────────────────────── */}
        <div className="relative overflow-hidden rounded-2xl border border-primary/20 p-6 sm:p-8">
          <GlowRings />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span className="text-[10px] font-sans text-success uppercase tracking-widest">
                System Online &bull; Quantum Projection Engine
              </span>
            </div>
            <GlowText
              as="h1"
              color="cyan"
              className="text-3xl sm:text-5xl font-heading font-black tracking-tight"
            >
              Financial Time Machine
            </GlowText>
            <p className="text-muted font-sans text-sm mt-2 max-w-xl">
              Simulate your financial future across multiple investment strategies.
              Adjust the controls below to see how different choices shape your wealth
              trajectory through time.
            </p>
          </div>
        </div>

        {/* ── Controls + Stats Row ───────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Controls */}
          <GlassCard glow="cyan" className="!p-5 space-y-5 lg:col-span-1">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <span className="text-xs font-sans text-primary uppercase tracking-wider font-bold">
                Quantum Controls
              </span>
            </div>

            <SciFiSlider
              label="Target Age"
              value={targetAge}
              onChange={(v) => { setTargetAge(v); handleAgeChange(v); }}
              min={Math.min(simAge + 5, 80)}
              max={90}
              step={1}
              unit=" yrs"
              color="primary"
            />

            <SciFiSlider
              label="Investment Style"
              value={aggressiveness}
              onChange={setAggressiveness}
              min={0}
              max={100}
              step={1}
              unit=""
              color="magenta"
            />

            <SciFiSlider
              label="Monthly Savings"
              value={monthlyContrib}
              onChange={setMonthlyContrib}
              min={0}
              max={5000}
              step={50}
              unit="/mo"
              color="gold"
            />

            <SciFiSlider
              label="Volatility"
              value={Math.round(volatility * 10)}
              onChange={(v) => setVolatility(v / 10)}
              min={0}
              max={20}
              step={1}
              unit=""
              color="primary"
            />

            {/* Quick presets */}
            <div className="pt-2">
              <p className="text-[10px] font-sans text-muted uppercase tracking-wider mb-2">Quick Paths</p>
              <div className="flex gap-2 flex-wrap">
                {[
                  { label: 'Safe', a: 10, s: 200 },
                  { label: 'Balanced', a: 50, s: 500 },
                  { label: 'Bold', a: 85, s: 1500 },
                  { label: 'Max', a: 100, s: 3000 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => {
                      setAggressiveness(preset.a);
                      setMonthlyContrib(preset.s);
                    }}
                    className="px-2.5 py-1 rounded-md text-[10px] font-sans font-bold
                               bg-primary/10 text-primary border border-primary/20
                               hover:bg-primary/20 cursor-pointer transition-all"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </GlassCard>

          {/* Stats Panel */}
          <GlassCard glow="gold" className="!p-5 lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-gold" />
              <span className="text-xs font-sans text-gold uppercase tracking-wider font-bold">
                Wealth Projection
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-background/50 rounded-lg p-3 border border-border/50">
                <p className="text-[10px] font-sans text-muted uppercase tracking-wider">Current</p>
                <p className="text-lg font-heading font-bold text-foreground mt-0.5">
                  {formatCurrency(netWorth)}
                </p>
                <p className="text-[10px] font-sans text-muted">{wealthTier(netWorth)}</p>
              </div>
              <div className="bg-background/50 rounded-lg p-3 border border-border/50">
                <p className="text-[10px] font-sans text-muted uppercase tracking-wider">At Age {targetAge}</p>
                <p className="text-lg font-heading font-bold text-primary mt-0.5">
                  {formatCurrency(projection.finalWealth.moderate)}
                </p>
                <p className="text-[10px] font-sans text-primary">{wealthTier(projection.finalWealth.moderate)}</p>
              </div>
              <div className="bg-background/50 rounded-lg p-3 border border-border/50">
                <p className="text-[10px] font-sans text-muted uppercase tracking-wider">Aggressive</p>
                <p className="text-lg font-heading font-bold text-success mt-0.5">
                  {formatCurrency(projection.finalWealth.aggressive)}
                </p>
                <p className="text-[10px] font-sans text-success">{wealthTier(projection.finalWealth.aggressive)}</p>
              </div>
              <div className="bg-background/50 rounded-lg p-3 border border-border/50">
                <p className="text-[10px] font-sans text-muted uppercase tracking-wider">Conservative</p>
                <p className="text-lg font-heading font-bold text-secondary mt-0.5">
                  {formatCurrency(projection.finalWealth.conservative)}
                </p>
                <p className="text-[10px] font-sans text-secondary">{wealthTier(projection.finalWealth.conservative)}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <div className="flex items-center gap-2 text-xs font-sans">
                <span className="text-muted">Total Contributions:</span>
                <span className="text-foreground font-bold">{formatCurrency(projection.totalContributions)}</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-sans">
                <span className="text-muted">Market Growth:</span>
                <span className="text-success font-bold">+{formatCurrency(projection.growthFromMarket)}</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-sans">
                <span className="text-muted">Time Horizon:</span>
                <span className="text-foreground font-bold">{yearsToTarget} years</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-sans">
                <span className="text-muted">Health Mod:</span>
                <span className="text-primary font-bold">x{(0.5 + (healthScore / 100) * 1.0).toFixed(2)}</span>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* ── Chart ──────────────────────────────────────── */}
        <GlassCard className="!p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-sans text-muted uppercase tracking-wider">Wealth Trajectory</span>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-sans">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#00ff88]" />
                Conservative
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#00f0ff]" />
                Moderate
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#ff00aa]" />
                Aggressive
              </span>
            </div>
          </div>

          <div className="h-[300px] sm:h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="gradConservative" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="5%" stopColor="#00ff88" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#00ff88" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gradModerate" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#00f0ff" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gradAggressive" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="5%" stopColor="#ff00aa" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#ff00aa" stopOpacity={0.02} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke="rgba(42,42,74,0.4)" vertical={false} />

                <XAxis
                  dataKey="age"
                  tick={{ fill: '#8888aa', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#2a2a4a' }}
                  tickLine={false}
                />

                <YAxis
                  tick={{ fill: '#8888aa', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => {
                    if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
                    if (v >= 1_000) return `$${(v / 1_000).toFixed(0)}K`;
                    return `$${v}`;
                  }}
                />

                <Tooltip content={<ChartTooltip />} />

                <Area
                  type="monotone"
                  dataKey="conservative"
                  name="Conservative"
                  stroke="#00ff88"
                  strokeWidth={2}
                  fill="url(#gradConservative)"
                  dot={false}
                  activeDot={{ r: 4, fill: '#00ff88', stroke: '#0a0a1a', strokeWidth: 2 }}
                />

                <Area
                  type="monotone"
                  dataKey="moderate"
                  name="Moderate"
                  stroke="#00f0ff"
                  strokeWidth={2.5}
                  fill="url(#gradModerate)"
                  dot={false}
                  activeDot={{ r: 4, fill: '#00f0ff', stroke: '#0a0a1a', strokeWidth: 2 }}
                />

                <Area
                  type="monotone"
                  dataKey="aggressive"
                  name="Aggressive"
                  stroke="#ff00aa"
                  strokeWidth={2}
                  fill="url(#gradAggressive)"
                  dot={false}
                  activeDot={{ r: 4, fill: '#ff00aa', stroke: '#0a0a1a', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* ── Time Horizon Cards ─────────────────────────── */}
        <GlassCard className="!p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-secondary" />
              <span className="text-xs font-sans text-secondary uppercase tracking-wider font-bold">
                Life Milestones
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => scrollHorizon(-1)}
                className="p-1 rounded-md hover:bg-white/5 text-muted hover:text-foreground cursor-pointer transition-all"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => scrollHorizon(1)}
                className="p-1 rounded-md hover:bg-white/5 text-muted hover:text-foreground cursor-pointer transition-all"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div
            ref={horizonRef}
            className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {horizonData.map((h, i) => (
              <div key={h.age} className="snap-center" onClick={() => setActiveHorizon(i)}>
                <TimeHorizonCard
                  age={h.age}
                  wealth={h.wealth}
                  healthScore={h.healthScore}
                  active={i === activeHorizon}
                />
              </div>
            ))}
          </div>

          {/* Timeline */}
          <div className="mt-4 pt-3 border-t border-border/50">
            <Timeline
              currentAge={agePreview}
              simAge={simAge}
              targetAge={targetAge}
            />
          </div>
        </GlassCard>

        {/* ── Age Preview Panel ──────────────────────────── */}
        <GlassCard glow="magenta" className="!p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-secondary" />
              <span className="text-xs font-sans text-secondary uppercase tracking-wider font-bold">
                Life Snapshot at Age {agePreview}
              </span>
            </div>
            <SciFiSlider
              label=""
              value={agePreview}
              onChange={handleAgeChange}
              min={simAge}
              max={90}
              step={1}
              unit=""
              color="magenta"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-background/50 rounded-lg p-3 border border-border/50">
              <p className="text-[10px] font-sans text-muted uppercase tracking-wider">Conservative</p>
              <p className="text-sm font-heading font-bold text-success mt-0.5">
                {formatCurrency(previewData.finalWealth.conservative)}
              </p>
            </div>
            <div className="bg-background/50 rounded-lg p-3 border border-border/50">
              <p className="text-[10px] font-sans text-muted uppercase tracking-wider">Moderate</p>
              <p className="text-sm font-heading font-bold text-primary mt-0.5">
                {formatCurrency(previewData.finalWealth.moderate)}
              </p>
            </div>
            <div className="bg-background/50 rounded-lg p-3 border border-border/50">
              <p className="text-[10px] font-sans text-muted uppercase tracking-wider">Aggressive</p>
              <p className="text-sm font-heading font-bold text-secondary mt-0.5">
                {formatCurrency(previewData.finalWealth.aggressive)}
              </p>
            </div>
            <div className="bg-background/50 rounded-lg p-3 border border-border/50">
              <p className="text-[10px] font-sans text-muted uppercase tracking-wider">Financial Grade</p>
              <p
                className="text-sm font-heading font-bold mt-0.5"
                style={{ color: computeGrade(previewData.finalWealth.moderate, healthScore).color }}
              >
                {computeGrade(previewData.finalWealth.moderate, healthScore).grade} &mdash; {computeGrade(previewData.finalWealth.moderate, healthScore).label}
              </p>
            </div>
          </div>

          {/* Descriptive text */}
          <div className="mt-3 text-xs font-sans text-muted leading-relaxed">
            <div className="flex items-start gap-2">
              <PiggyBank size={14} className="text-primary mt-0.5 shrink-0" />
              <span>
                {agePreview < 30
                  ? 'Early career stage — focus on earning, saving, and building good financial habits. Every dollar saved now compounds powerfully.'
                  : agePreview < 50
                  ? 'Mid-career peak — maximize retirement contributions and balance growth with stability. Your earning power is at its highest.'
                  : 'Pre-retirement & retirement — protect your nest egg with conservative allocations and ensure your lifestyle is sustainable.'}
              </span>
            </div>
          </div>
        </GlassCard>

        {/* ── CTA ────────────────────────────────────────── */}
        <div className="flex justify-center gap-4 pt-2">
          <NeonButton variant="secondary" size="sm" onClick={() => navigate('/dashboard')}>
            &larr; Back to Dashboard
          </NeonButton>
          <NeonButton size="sm" onClick={() => navigate('/invest')}>
            Start Investing &rarr;
          </NeonButton>
        </div>
      </div>
    </div>
  );
}