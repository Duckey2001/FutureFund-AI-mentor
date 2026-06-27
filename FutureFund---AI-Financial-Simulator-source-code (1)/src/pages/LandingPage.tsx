import { GlassCard } from '../components/GlassCard';
import { NeonButton } from '../components/NeonButton';
import { GlowText } from '../components/GlowText';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { enableDemoMode } from '../lib/demoStore';

export default function LandingPage() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate('/dashboard', { replace: true });
      }
      setChecking(false);
    });
  }, [navigate]);

  const handleDemo = () => {
    enableDemoMode();
    navigate('/dashboard');
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dotgrid-glow flex flex-col items-center justify-center px-4 overflow-hidden">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto space-y-8">
        {/* Logo / Brand */}
        <div className="space-y-2">
          <GlowText as="h1" color="cyan" className="text-5xl md:text-7xl font-heading font-black tracking-tight">
            FutureFund
          </GlowText>
          <p className="text-foreground/60 text-sm md:text-base font-sans tracking-widest uppercase">
            AI Financial Simulator
          </p>
        </div>

        {/* Tagline */}
        <p className="text-foreground/80 text-lg md:text-xl font-sans max-w-xl mx-auto leading-relaxed">
          Experience your financial future — without risking a cent.
          <br />
          <span className="text-primary">AI-powered decisions. Real consequences. Zero risk.</span>
        </p>

        {/* Animated financial chart preview */}
        <div className="glass-card p-6 mx-auto max-w-md">
          <div className="flex items-end gap-1 h-24">
            {[40, 55, 45, 70, 60, 80, 75, 90, 85, 95, 88, 100].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-sm transition-all duration-500"
                style={{
                  height: `${h}%`,
                  background: `linear-gradient(to top, rgba(0,240,255,0.3), rgba(0,240,255,${0.3 + i * 0.05}))`,
                  animation: `pulse 2s ease-in-out ${i * 0.1}s infinite`,
                }}
              />
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-muted">
            <span>Week 1</span>
            <span>Week 12</span>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <NeonButton size="lg" onClick={() => navigate('/auth')}>
            Sign Up Free
          </NeonButton>
          <NeonButton variant="secondary" size="lg" onClick={() => navigate('/auth')}>
            Sign In
          </NeonButton>
          <NeonButton
            variant="ghost"
            size="lg"
            onClick={handleDemo}
            className="!border-gold/50 !text-gold hover:!bg-gold/10 hover:!border-gold"
          >
            &#9733; Demo Mode
          </NeonButton>
        </div>

        {/* Value Props */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-8 max-w-2xl mx-auto">
          {[
            { icon: '\uD83C\uDFAF', title: 'Personalized Scenarios' },
            { icon: '\uD83E\uDD16', title: 'AI Financial Mentor' },
            { icon: '\uD83D\uDCC8', title: 'Real Market Data' },
          ].map((item) => (
            <GlassCard key={item.title} className="text-center !p-4">
              <p className="text-2xl mb-1">{item.icon}</p>
              <p className="text-foreground/70 text-xs font-sans">{item.title}</p>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
}
