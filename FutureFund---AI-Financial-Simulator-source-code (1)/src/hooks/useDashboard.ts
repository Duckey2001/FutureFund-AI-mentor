import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { getNextScenario } from '../lib/scenarios';
import { isDemoMode, demoStore } from '../lib/demoStore';
import type { Scenario } from '../lib/scenarios';

interface Profile {
  id: string;
  display_name: string | null;
  age: number | null;
  financial_knowledge: string | null;
  health_score: number | null;
  simulation_age: number | null;
  net_worth: number | null;
  interests: string[] | null;
}

interface PortfolioTotals {
  cash_balance: number;
  total_value: number;
}

export function useDashboard() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [portfolio, setPortfolio] = useState<PortfolioTotals | null>(null);
  const [currentScenario, setCurrentScenario] = useState<Scenario | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [latestImpact, setLatestImpact] = useState<{
    choiceIndex: number;
    healthScoreDelta: number;
    netWorthDelta: number;
    feedback: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ── Load data from either Supabase or demo store ──────
  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);

    // Demo mode — read from in-memory store
    if (isDemoMode()) {
      try {
        const s = demoStore;
        setProfile({
          id: s.profile.id,
          display_name: s.profile.display_name,
          age: s.profile.age,
          financial_knowledge: s.profile.financial_knowledge,
          health_score: s.profile.health_score,
          simulation_age: s.profile.simulation_age,
          net_worth: s.profile.net_worth,
          interests: s.profile.interests,
        });
        setPortfolio({
          cash_balance: s.portfolio.cash_balance,
          total_value: s.portfolio.total_value,
        });

        const ids = s.completedIds;
        setCompletedIds(ids);

        const next = getNextScenario(s.profile.simulation_age, ids);
        setCurrentScenario(next);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Demo data error');
      } finally {
        setLoading(false);
      }
      return;
    }

    // Real mode — fetch from Supabase
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Load profile
      const { data: prof, error: profErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      if (profErr) {
        // Profile doesn't exist yet — redirect handled by caller
        if (profErr.code === 'PGRST116') {
          setProfile(null);
          setLoading(false);
          return;
        }
        throw profErr;
      }
      setProfile(prof);

      // Load portfolio
      const { data: port, error: portErr } = await supabase
        .from('portfolio')
        .select('cash_balance, total_value')
        .eq('user_id', user.id)
        .single();
      if (!portErr && port) setPortfolio(port);

      // Load completed scenario refs
      const { data: completed } = await supabase
        .from('scenarios')
        .select('scenario_ref')
        .eq('user_id', user.id);
      const ids = (completed || []).map((s) => s.scenario_ref).filter(Boolean) as string[];
      setCompletedIds(ids);

      // Pick a new scenario
      const simAge = prof.simulation_age ?? 16;
      const next = getNextScenario(simAge, ids);
      setCurrentScenario(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();

    // Subscribe to demo store changes
    if (isDemoMode()) {
      const unsub = demoStore.subscribe(() => {
        // Reload profile & portfolio from demo store without re-fetching scenario
        const s = demoStore;
        setProfile({
          id: s.profile.id,
          display_name: s.profile.display_name,
          age: s.profile.age,
          financial_knowledge: s.profile.financial_knowledge,
          health_score: s.profile.health_score,
          simulation_age: s.profile.simulation_age,
          net_worth: s.profile.net_worth,
          interests: s.profile.interests,
        });
        setPortfolio({
          cash_balance: s.portfolio.cash_balance,
          total_value: s.portfolio.total_value,
        });
        setCompletedIds(s.completedIds);
        // Pick next scenario
        const next = getNextScenario(s.profile.simulation_age, s.completedIds);
        setCurrentScenario(next);
      });
      return () => unsub();
    }
  }, [loadData]);

  // ── Handle user choosing a scenario option ────────────
  const chooseOption = useCallback(async (optionIndex: number) => {
    if (!currentScenario) return;

    const option = currentScenario.options[optionIndex];
    if (!option) return;

    // Demo mode
    if (isDemoMode()) {
      const current = demoStore.profile;
      const newHealth = Math.max(0, Math.min(100, current.health_score + option.impact.health_score));
      const newNetWorth = current.net_worth + option.impact.net_worth;

      demoStore.applyDecision(
        currentScenario.id,
        currentScenario.title,
        currentScenario.description,
        optionIndex,
        option.feedback,
        option.impact,
        currentScenario.options,
      );

      setProfile({
        id: current.id,
        display_name: current.display_name,
        age: current.age,
        financial_knowledge: current.financial_knowledge,
        health_score: newHealth,
        simulation_age: current.simulation_age + 1,
        net_worth: newNetWorth,
        interests: current.interests,
      });

      setLatestImpact({
        choiceIndex: optionIndex,
        healthScoreDelta: option.impact.health_score,
        netWorthDelta: option.impact.net_worth,
        feedback: option.feedback,
      });

      setTimeout(() => {
        setLatestImpact(null);
        loadData();
      }, 3000);
      return;
    }

    // Real mode — save to Supabase
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    try {
      // Save the scenario decision
      const { error: scenarioErr } = await supabase.from('scenarios').insert({
        user_id: user.id,
        scenario_ref: currentScenario.id,
        title: currentScenario.title,
        description: currentScenario.description,
        options: currentScenario.options as any,
        user_choice: optionIndex,
        ai_feedback: option.feedback,
        impact: option.impact as any,
        sequence_number: (completedIds.length + 1),
      });
      if (scenarioErr) throw scenarioErr;

      // Update profile health score & net worth
      const newHealth = Math.max(0, Math.min(100, (profile?.health_score ?? 50) + option.impact.health_score));
      const newNetWorth = (profile?.net_worth ?? 1000) + option.impact.net_worth;

      const { error: updateErr } = await supabase
        .from('profiles')
        .update({
          health_score: newHealth,
          net_worth: newNetWorth,
          simulation_age: (profile?.simulation_age ?? 16) + 1,
        })
        .eq('id', user.id);
      if (updateErr) throw updateErr;

      // Update portfolio
      const currentPortVal = portfolio?.total_value ?? 1000;
      const newPortVal = currentPortVal + option.impact.net_worth;
      const { error: portUpdateErr } = await supabase
        .from('portfolio')
        .upsert({
          user_id: user.id,
          cash_balance: (portfolio?.cash_balance ?? 1000) + option.impact.net_worth,
          total_value: newPortVal,
        }, { onConflict: 'user_id' })
        .eq('user_id', user.id);
      if (portUpdateErr) throw portUpdateErr;

      // Show impact flash
      setLatestImpact({
        choiceIndex: optionIndex,
        healthScoreDelta: option.impact.health_score,
        netWorthDelta: option.impact.net_worth,
        feedback: option.feedback,
      });

      // Refresh data after a brief moment so user sees the result
      setTimeout(() => {
        setCompletedIds((prev) => [...prev, currentScenario.id]);
        setLatestImpact(null);
        loadData();
      }, 3000);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save decision');
    }
  }, [currentScenario, profile, portfolio, completedIds, loadData]);

  return {
    profile,
    portfolio,
    currentScenario,
    completedIds,
    latestImpact,
    loading,
    error,
    chooseOption,
    refresh: loadData,
  };
}
