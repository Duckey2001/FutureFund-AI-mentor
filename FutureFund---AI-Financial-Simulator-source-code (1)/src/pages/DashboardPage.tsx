import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GlowText } from '../components/GlowText';
import { GlassCard } from '../components/GlassCard';
import { NeonButton } from '../components/NeonButton';
import { HealthGauge } from '../components/HealthGauge';
import { ScenarioCard } from '../components/ScenarioCard';
import { AiMentorDrawer } from '../components/AiMentorDrawer';
import { useDashboard } from '../hooks/useDashboard';

export default function DashboardPage() {
  const navigate = useNavigate();
  const {
    profile,
    portfolio,
    currentScenario,
    completedIds,
    latestImpact,
    loading,
    error,
    chooseOption,
    refresh,
  } = useDashboard();

  const [mentorOpen, setMentorOpen] = useState(false);

  // ── Redirect new users to onboarding ───────────────────
  useEffect(() => {
    if (!loading && !profile && !error) {
      navigate('/onboarding', { replace: true });
    }
  }, [loading, profile, error, navigate]);

  // ── Loading State ────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin mb-4" />
        <p className="text-muted font-sans text-sm">Loading your financial future...</p>
      </div>
    );
  }

  // ── Error State ──────────────────────────────────────────
  if (error) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <GlassCard glow="magenta" className="!p-8 text-center max-w-md">
          <GlowText color="magenta" className="text-xl font-heading font-bold mb-3">
            Connection Error
          </GlowText>
          <p className="text-muted font-sans text-sm mb-6">{error}</p>
          <NeonButton onClick={refresh} variant="secondary">
            Retry
          </NeonButton>
        </GlassCard>
      </div>
    );
  }

  const healthScore = profile?.health_score ?? 50;
  const netWorth = profile?.net_worth ?? 1000;
  const simAge = profile?.simulation_age ?? 16;
  const totalValue = portfolio?.total_value ?? netWorth;
  const displayName = profile?.display_name ?? 'Investor';
  const scenarioCount = completedIds.length;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">

        {/* ── Header Row ──────────────────────────────────── */}
        <div className="flex items-center justify-between">
          <div>
            <GlowText as="h1" color="cyan" className="text-2xl sm:text-3xl font-heading font-bold">
              Welcome back, {displayName}
            </GlowText>
            <p className="text-muted font-sans text-xs mt-1">
              Simulation Age: {simAge} &middot; Scenarios Completed: {scenarioCount}
            </p>
          </div>
          <NeonButton
            variant="secondary"
            size="sm"
            onClick={() => setMentorOpen(true)}
            className="hidden sm:flex"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1.5">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            AI Mentor
          </NeonButton>
        </div>

        {/* ── Stats Grid ──────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Health Score */}
          <GlassCard glow="cyan" className="!p-4 flex flex-col items-center">
            <HealthGauge score={healthScore} size={140} />
          </GlassCard>

          {/* Net Worth */}
          <GlassCard glow="gold" className="!p-5 flex flex-col justify-center">
            <p className="text-muted text-xs font-sans uppercase tracking-wider mb-1">Net Worth</p>
            <GlowText as="p" color="gold" className="text-2xl font-heading font-bold">
              ${Math.abs(netWorth).toLocaleString()}
            </GlowText>
            <p className="text-muted text-[10px] font-sans mt-1">Total assets minus debts</p>
          </GlassCard>

          {/* Portfolio Value */}
          <GlassCard className="!p-5 flex flex-col justify-center">
            <p className="text-muted text-xs font-sans uppercase tracking-wider mb-1">Portfolio</p>
            <p className="text-2xl font-heading font-bold text-foreground">
              ${Math.abs(totalValue).toLocaleString()}
            </p>
            <p className="text-muted text-[10px] font-sans mt-1">Cash &amp; investments</p>
          </GlassCard>

          {/* Knowledge Level */}
          <GlassCard glow="magenta" className="!p-5 flex flex-col justify-center">
            <p className="text-muted text-xs font-sans uppercase tracking-wider mb-1">Knowledge</p>
            <GlowText as="p" color="magenta" className="text-lg font-heading font-bold capitalize">
              {profile?.financial_knowledge ?? 'Beginner'}
            </GlowText>
            <p className="text-muted text-[10px] font-sans mt-1">Financial literacy level</p>
          </GlassCard>
        </div>

        {/* ── Impact Flash ────────────────────────────────── */}
        {latestImpact && (
          <GlassCard
            glow={latestImpact.healthScoreDelta >= 0 ? 'cyan' : 'magenta'}
            className="!p-4 animate-pulse"
          >
            <div className="flex items-start gap-4">
              <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-lg font-heading font-bold ${
                latestImpact.healthScoreDelta >= 0
                  ? 'bg-success/20 text-success'
                  : 'bg-danger/20 text-danger'
              }`}>
                {latestImpact.healthScoreDelta >= 0 ? '+' : ''}{latestImpact.healthScoreDelta}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-sans text-sm font-bold ${
                  latestImpact.healthScoreDelta >= 0 ? 'text-success' : 'text-danger'
                }`}>
                  Decision Recorded
                </p>
                <p className="font-sans text-xs text-foreground/70 italic mt-1">
                  {latestImpact.feedback}
                </p>
                <div className="flex gap-4 mt-2">
                  <span className={`text-xs font-sans font-bold ${
                    latestImpact.healthScoreDelta >= 0 ? 'text-success' : 'text-danger'
                  }`}>
                    Health: {latestImpact.healthScoreDelta >= 0 ? '+' : ''}{latestImpact.healthScoreDelta}
                  </span>
                  <span className={`text-xs font-sans font-bold ${
                    latestImpact.netWorthDelta >= 0 ? 'text-success' : 'text-danger'
                  }`}>
                    Wealth: {latestImpact.netWorthDelta >= 0 ? '+' : ''}${latestImpact.netWorthDelta.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </GlassCard>
        )}

        {/* ── Scenario Section ────────────────────────────── */}
        {currentScenario ? (
          <ScenarioCard
            key={currentScenario.id}
            scenario={currentScenario}
            onChoose={chooseOption}
            disabled={latestImpact !== null}
          />
        ) : (
          <GlassCard glow="gold" className="!p-8 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffd700" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
              </div>
              <GlowText as="h3" color="gold" className="text-xl font-heading font-bold">
                All Scenarios Complete!
              </GlowText>
              <p className="text-muted font-sans text-sm max-w-md">
                You've completed every scenario available for your current age group.
                Check back after advancing in your simulation, or visit the AI Mentor for personalized financial advice.
              </p>
              <NeonButton variant="secondary" size="sm" onClick={() => setMentorOpen(true)}>
                Talk to AI Mentor
              </NeonButton>
            </div>
          </GlassCard>
        )}

        {/* ── Recent Activity ─────────────────────────────── */}
        {scenarioCount > 0 && (
          <div className="pt-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1.5 h-1.5 rounded-full bg-primary/60" />
              <span className="text-xs font-sans text-muted uppercase tracking-wider">Recent Decisions</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              <NeonButton variant="ghost" size="sm" onClick={() => navigate('/history')}>
                View Full History &rarr;
              </NeonButton>
              <NeonButton variant="ghost" size="sm" onClick={refresh}>
                Refresh
              </NeonButton>
            </div>
          </div>
        )}
      </div>

      {/* ── Floating mentor FAB (mobile) ──────────────────── */}
      <button
        onClick={() => setMentorOpen(true)}
        className="fixed bottom-20 right-4 md:hidden w-12 h-12 rounded-full bg-primary text-background shadow-[0_0_15px_rgba(0,240,255,0.4)] flex items-center justify-center cursor-pointer z-30 hover:shadow-[0_0_25px_rgba(0,240,255,0.6)] transition-all"
        aria-label="Open AI Mentor"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </button>

      {/* ── AI Mentor Drawer ──────────────────────────────── */}
      <AiMentorDrawer
        isOpen={mentorOpen}
        onClose={() => setMentorOpen(false)}
        username={displayName}
        currentScenarioTitle={currentScenario?.title}
        healthScore={healthScore}
        netWorth={netWorth}
      />
    </div>
  );
}
