import { type LucideIcon } from 'lucide-react';
import {
  DollarSign,
  Trophy,
  Gem,
  Coins,
  Target,
  BookOpen,
  Brain,
  Star,
  Heart,
  Shield,
  Activity,
  Zap,
  Clock,
  Rocket,
  Sparkles,
} from 'lucide-react';

// ── Types ────────────────────────────────────────────────────

export interface ProfileSummary {
  net_worth: number;
  health_score: number;
  simulation_age: number;
}

export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export type BadgeCategory = 'wealth' | 'scenario' | 'health' | 'special';

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  tier: BadgeTier;
  category: BadgeCategory;
  icon: LucideIcon;
  /** Returns true if the badge is unlocked */
  check: (data: ProfileSummary, completedCount: number) => boolean;
  /** Optional progress info (current, target) */
  progress?: (data: ProfileSummary, completedCount: number) => { current: number; target: number };
}

// ── Tier metadata ────────────────────────────────────────────

export const TIER_META: Record<BadgeTier, { label: string; color: string; glow: string; order: number }> = {
  bronze:  { label: 'Bronze',  color: '#cd7f32', glow: 'rgba(205,127,50,0.45)',  order: 0 },
  silver:  { label: 'Silver',  color: '#c0c0c0', glow: 'rgba(192,192,192,0.45)', order: 1 },
  gold:    { label: 'Gold',    color: '#ffd700', glow: 'rgba(255,215,0,0.45)',   order: 2 },
  platinum:{ label: 'Platinum',color: '#e5e4e2', glow: 'rgba(229,228,226,0.45)', order: 3 },
  diamond: { label: 'Diamond', color: '#00f0ff', glow: 'rgba(0,240,255,0.45)',   order: 4 },
};

export const CATEGORY_LABELS: Record<BadgeCategory, string> = {
  wealth:   'Wealth',
  scenario: 'Scenarios',
  health:   'Health',
  special:  'Special',
};

// ── Badge Catalog ────────────────────────────────────────────

const BADGES: BadgeDefinition[] = [
  // ── Wealth ────────────────────────────────────────────────
  {
    id: 'wealth_01',
    name: 'First Grand',
    description: 'Reach $1,000 in net worth',
    tier: 'bronze',
    category: 'wealth',
    icon: DollarSign,
    check: (d) => d.net_worth >= 1_000,
    progress: (d) => ({ current: Math.min(d.net_worth, 1_000), target: 1_000 }),
  },
  {
    id: 'wealth_02',
    name: 'Savvy Saver',
    description: 'Reach $10,000 in net worth',
    tier: 'silver',
    category: 'wealth',
    icon: Coins,
    check: (d) => d.net_worth >= 10_000,
    progress: (d) => ({ current: Math.min(d.net_worth, 10_000), target: 10_000 }),
  },
  {
    id: 'wealth_03',
    name: 'Five Figures',
    description: 'Reach $50,000 in net worth',
    tier: 'gold',
    category: 'wealth',
    icon: Target,
    check: (d) => d.net_worth >= 50_000,
    progress: (d) => ({ current: Math.min(d.net_worth, 50_000), target: 50_000 }),
  },
  {
    id: 'wealth_04',
    name: 'Century Club',
    description: 'Reach $100,000 in net worth',
    tier: 'gold',
    category: 'wealth',
    icon: Gem,
    check: (d) => d.net_worth >= 100_000,
    progress: (d) => ({ current: Math.min(d.net_worth, 100_000), target: 100_000 }),
  },
  {
    id: 'wealth_05',
    name: 'Path to Millions',
    description: 'Reach $500,000 in net worth',
    tier: 'platinum',
    category: 'wealth',
    icon: Trophy,
    check: (d) => d.net_worth >= 500_000,
    progress: (d) => ({ current: Math.min(d.net_worth, 500_000), target: 500_000 }),
  },
  {
    id: 'wealth_06',
    name: 'Millionaire',
    description: 'Reach $1,000,000 in net worth',
    tier: 'diamond',
    category: 'wealth',
    icon: Gem,
    check: (d) => d.net_worth >= 1_000_000,
    progress: (d) => ({ current: Math.min(d.net_worth, 1_000_000), target: 1_000_000 }),
  },

  // ── Scenario ──────────────────────────────────────────────
  {
    id: 'scenario_01',
    name: 'First Step',
    description: 'Complete your first financial life scenario',
    tier: 'bronze',
    category: 'scenario',
    icon: BookOpen,
    check: (_, count) => count >= 1,
    progress: (_, count) => ({ current: Math.min(count, 1), target: 1 }),
  },
  {
    id: 'scenario_02',
    name: 'Rising Scholar',
    description: 'Complete 5 financial life scenarios',
    tier: 'silver',
    category: 'scenario',
    icon: Star,
    check: (_, count) => count >= 5,
    progress: (_, count) => ({ current: Math.min(count, 5), target: 5 }),
  },
  {
    id: 'scenario_03',
    name: 'Financial Scholar',
    description: 'Complete 10 financial life scenarios',
    tier: 'gold',
    category: 'scenario',
    icon: Brain,
    check: (_, count) => count >= 10,
    progress: (_, count) => ({ current: Math.min(count, 10), target: 10 }),
  },
  {
    id: 'scenario_04',
    name: 'Lifetime of Wisdom',
    description: 'Complete 20 financial life scenarios',
    tier: 'diamond',
    category: 'scenario',
    icon: Sparkles,
    check: (_, count) => count >= 20,
    progress: (_, count) => ({ current: Math.min(count, 20), target: 20 }),
  },

  // ── Health ────────────────────────────────────────────────
  {
    id: 'health_01',
    name: 'Survivor',
    description: 'Maintain a health score of at least 20',
    tier: 'bronze',
    category: 'health',
    icon: Shield,
    check: (d) => d.health_score >= 20,
    progress: (d) => ({ current: Math.min(d.health_score, 20), target: 20 }),
  },
  {
    id: 'health_02',
    name: 'Thriving',
    description: 'Reach a health score of 50',
    tier: 'silver',
    category: 'health',
    icon: Activity,
    check: (d) => d.health_score >= 50,
    progress: (d) => ({ current: Math.min(d.health_score, 50), target: 50 }),
  },
  {
    id: 'health_03',
    name: 'Peak Condition',
    description: 'Reach a health score of 80',
    tier: 'gold',
    category: 'health',
    icon: Heart,
    check: (d) => d.health_score >= 80,
    progress: (d) => ({ current: Math.min(d.health_score, 80), target: 80 }),
  },
  {
    id: 'health_04',
    name: 'Immortal',
    description: 'Achieve a perfect health score of 100',
    tier: 'diamond',
    category: 'health',
    icon: Zap,
    check: (d) => d.health_score >= 100,
    progress: (d) => ({ current: Math.min(d.health_score, 100), target: 100 }),
  },

  // ── Special ───────────────────────────────────────────────
  {
    id: 'special_01',
    name: 'Time Traveler',
    description: 'Simulate through life until at least age 50',
    tier: 'silver',
    category: 'special',
    icon: Clock,
    check: (d) => d.simulation_age >= 50,
    progress: (d) => ({ current: Math.min(d.simulation_age, 50), target: 50 }),
  },
  {
    id: 'special_02',
    name: 'Futurist',
    description: 'Live until at least age 70 in simulation',
    tier: 'gold',
    category: 'special',
    icon: Rocket,
    check: (d) => d.simulation_age >= 70,
    progress: (d) => ({ current: Math.min(d.simulation_age, 70), target: 70 }),
  },
];

export default BADGES;

// ── Helpers ──────────────────────────────────────────────────

export function getBadgesByCategory(category: BadgeCategory | 'all'): BadgeDefinition[] {
  if (category === 'all') return BADGES;
  return BADGES.filter((b) => b.category === category);
}

export function getUnlockedBadges(
  badges: BadgeDefinition[],
  profile: ProfileSummary,
  completedCount: number,
): string[] {
  return badges.filter((b) => b.check(profile, completedCount)).map((b) => b.id);
}

export function countUnlocked(
  profile: ProfileSummary,
  completedCount: number,
): { unlocked: number; total: number } {
  const unlocked = BADGES.filter((b) => b.check(profile, completedCount)).length;
  return { unlocked, total: BADGES.length };
}
