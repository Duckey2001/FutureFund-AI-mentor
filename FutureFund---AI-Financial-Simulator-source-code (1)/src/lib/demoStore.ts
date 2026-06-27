// ── Demo Store ────────────────────────────────────────────
// Provides fully seeded in-memory data so the app works
// without needing a Supabase sign-up. Great for hackathon demos.

import type { Scenario } from './scenarios';

export interface DemoProfile {
  id: string;
  display_name: string;
  age: number;
  financial_knowledge: 'beginner' | 'intermediate' | 'advanced';
  health_score: number;
  simulation_age: number;
  net_worth: number;
  interests: string[];
  goals: string[];
}

export interface DemoPortfolio {
  cash_balance: number;
  total_value: number;
  holdings: { symbol: string; asset_type: 'stock' | 'crypto'; quantity: number; avg_price: number }[];
}

export interface DemoScenarioRecord {
  id: string;
  scenario_ref: string;
  title: string;
  description: string;
  user_choice: number;
  ai_feedback: string;
  impact: { health_score: number; net_worth: number };
  sequence_number: number;
  created_at: string;
}

export interface DemoAchievement {
  badge_id: string;
  badge_name: string;
  unlocked_at: string;
}

export interface DemoMentorMessage {
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

// ── Seed data ─────────────────────────────────────────────
const SEED_PROFILE: DemoProfile = {
  id: 'demo-user-001',
  display_name: 'Future Investor',
  age: 20,
  financial_knowledge: 'intermediate',
  health_score: 72,
  simulation_age: 22,
  net_worth: 27450,
  interests: ['invest', 'travel', 'business'],
  goals: ['invest', 'travel', 'business'],
};

const SEED_PORTFOLIO: DemoPortfolio = {
  cash_balance: 12450,
  total_value: 27450,
  holdings: [
    { symbol: 'AAPL', asset_type: 'stock', quantity: 15, avg_price: 180 },
    { symbol: 'BTC', asset_type: 'crypto', quantity: 0.25, avg_price: 42000 },
    { symbol: 'ETH', asset_type: 'crypto', quantity: 2.0, avg_price: 2800 },
    { symbol: 'TSLA', asset_type: 'stock', quantity: 8, avg_price: 245 },
  ],
};

const SEED_SCENARIOS: DemoScenarioRecord[] = [
  {
    id: 'demo-sc-1',
    scenario_ref: 'sc_budget_101',
    title: 'First Paycheck: Budget or Blow It?',
    description: 'You just got your first real paycheck. Your friends want to celebrate at an expensive restaurant.',
    user_choice: 0,
    ai_feedback: 'Great choice! Building the habit of saving early sets you up for exponential growth through compound interest.',
    impact: { health_score: 5, net_worth: 500 },
    sequence_number: 1,
    created_at: new Date(Date.now() - 86400000 * 6).toISOString(),
  },
  {
    id: 'demo-sc-2',
    scenario_ref: 'sc_invest_101',
    title: 'First Investment: Safe or Bold?',
    description: 'You have $1,000 to invest. Your friend recommends a volatile growth stock, while a family member suggests a bond ETF.',
    user_choice: 1,
    ai_feedback: 'A balanced approach is wise for a first investment. You are learning risk management early.',
    impact: { health_score: 3, net_worth: 800 },
    sequence_number: 2,
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: 'demo-sc-3',
    scenario_ref: 'sc_side_hustle',
    title: 'Side Hustle or Upskill?',
    description: 'You have extra evenings free. You could start a freelance side hustle for immediate cash, or take an online course to boost your career.',
    user_choice: 0,
    ai_feedback: 'Side hustles build entrepreneurial skills AND generate income. Smart move for your age.',
    impact: { health_score: 4, net_worth: 1500 },
    sequence_number: 3,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'demo-sc-4',
    scenario_ref: 'sc_health_debt',
    title: 'Health vs. Wealth',
    description: 'You need an expensive dental procedure. Your insurance covers half. Do you pay out of pocket or delay?',
    user_choice: 0,
    ai_feedback: 'Investing in health is always a wise financial decision. Medical issues compound negatively if ignored.',
    impact: { health_score: 8, net_worth: -1200 },
    sequence_number: 4,
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
];

const SEED_ACHIEVEMENTS: DemoAchievement[] = [
  { badge_id: 'investor', badge_name: 'First Investment', unlocked_at: new Date(Date.now() - 86400000 * 4).toISOString() },
  { badge_id: 'saver', badge_name: 'Smart Saver', unlocked_at: new Date(Date.now() - 86400000 * 6).toISOString() },
  { badge_id: 'learner', badge_name: 'Dedicated Learner', unlocked_at: new Date(Date.now() - 86400000 * 5).toISOString() },
];

const SEED_MENTOR_MESSAGES: DemoMentorMessage[] = [
  {
    role: 'assistant',
    content: "Welcome to FutureFund! I'm your AI Financial Mentor. I'm here to help you navigate your financial journey. What would you like to know?",
    created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
  {
    role: 'user',
    content: 'How can I grow my savings faster?',
    created_at: new Date(Date.now() - 86400000 * 6).toISOString(),
  },
  {
    role: 'assistant',
    content: "Great question! At your age, the single most powerful tool is **compound interest**. Even small amounts saved regularly grow exponentially over time. Consider:\n\n1. **Invest early** — Time in the market beats timing the market\n2. **Diversify** — Don't put all your eggs in one basket\n3. **Automate savings** — Pay yourself first before spending\n\nYour current allocation looks solid, but consider adding index fund exposure for stable long-term growth.",
    created_at: new Date(Date.now() - 86400000 * 6).toISOString(),
  },
  {
    role: 'user',
    content: 'Is it worth investing in crypto?',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    role: 'assistant',
    content: "Cryptocurrency can be a **high-risk, high-reward** component of a portfolio. A general rule is to allocate no more than 5-10% of your portfolio to crypto. It's volatile but offers uncorrelated returns. \n\nYour current 0.25 BTC position is reasonable. Focus on established coins (BTC, ETH) rather than chasing meme coins.",
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
];

// ── In-memory store ──────────────────────────────────────
class DemoStore {
  profile: DemoProfile = { ...SEED_PROFILE };
  portfolio: DemoPortfolio = JSON.parse(JSON.stringify(SEED_PORTFOLIO));
  scenarios: DemoScenarioRecord[] = JSON.parse(JSON.stringify(SEED_SCENARIOS));
  achievements: DemoAchievement[] = JSON.parse(JSON.stringify(SEED_ACHIEVEMENTS));
  mentorMessages: DemoMentorMessage[] = JSON.parse(JSON.stringify(SEED_MENTOR_MESSAGES));

  private listeners: Set<() => void> = new Set();

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  get completedIds(): string[] {
    return this.scenarios.map((s) => s.scenario_ref);
  }

  get latestImpact() {
    if (this.scenarios.length === 0) return null;
    const last = this.scenarios[this.scenarios.length - 1];
    return {
      choiceIndex: last.user_choice,
      healthScoreDelta: last.impact.health_score,
      netWorthDelta: last.impact.net_worth,
      feedback: last.ai_feedback,
    };
  }

  applyDecision(
    scenarioRef: string,
    title: string,
    description: string,
    optionIndex: number,
    feedback: string,
    impact: { health_score: number; net_worth: number },
    _allOptions: any[],
  ) {
    // Update profile
    this.profile.health_score = Math.max(0, Math.min(100, this.profile.health_score + impact.health_score));
    this.profile.net_worth += impact.net_worth;
    this.profile.simulation_age += 1;

    // Update portfolio
    this.portfolio.cash_balance += impact.net_worth;
    this.portfolio.total_value += impact.net_worth;

    // Record scenario
    this.scenarios.push({
      id: `demo-sc-${Date.now()}`,
      scenario_ref: scenarioRef,
      title,
      description,
      user_choice: optionIndex,
      ai_feedback: feedback,
      impact,
      sequence_number: this.scenarios.length + 1,
      created_at: new Date().toISOString(),
    });

    this.notify();
  }

  addMentorMessage(role: 'user' | 'assistant', content: string) {
    this.mentorMessages.push({
      role,
      content,
      created_at: new Date().toISOString(),
    });
    this.notify();
  }

  reset(profileOverrides?: Partial<DemoProfile>) {
    this.profile = { ...SEED_PROFILE, ...profileOverrides };
    this.portfolio = JSON.parse(JSON.stringify(SEED_PORTFOLIO));
    this.scenarios = JSON.parse(JSON.stringify(SEED_SCENARIOS));
    this.achievements = JSON.parse(JSON.stringify(SEED_ACHIEVEMENTS));
    this.mentorMessages = JSON.parse(JSON.stringify(SEED_MENTOR_MESSAGES));
    this.notify();
  }
}

// Singleton
export const demoStore = new DemoStore();

// ── Demo mode key ─────────────────────────────────────────
const DEMO_KEY = 'futurefund_demo_mode';

export function isDemoMode(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(DEMO_KEY) === 'true';
}

export function enableDemoMode() {
  localStorage.setItem(DEMO_KEY, 'true');
  demoStore.reset();
}

export function disableDemoMode() {
  localStorage.removeItem(DEMO_KEY);
}
