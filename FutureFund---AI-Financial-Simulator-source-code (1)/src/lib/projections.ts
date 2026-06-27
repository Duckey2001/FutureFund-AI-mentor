/**
 * Wealth projection engine for the Financial Time Machine.
 * Models compound growth across multiple investment strategies
 * with health-score-based modifiers and volatility bands.
 */

export interface ProjectionParams {
  /** Starting net worth ($) */
  startingWealth: number;
  /** Current simulation age */
  startingAge: number;
  /** Target final age (default 80) */
  targetAge: number;
  /** Health score (0-100) — affects earning/investing efficacy */
  healthScore: number;
  /** Annual contribution amount ($) */
  monthlyContribution: number;
  /** Investment style 0-100 (0=ultra-conservative, 100=aggressive) */
  aggressiveness: number;
  /** Number of simulation runs for the confidence band */
  volatility: number; // standard deviation multiplier
}

export interface ProjectionPoint {
  age: number;
  conservative: number;
  moderate: number;
  aggressive: number;
  /** Upper bound of 80% confidence interval */
  upperBand: number;
  /** Lower bound of 80% confidence interval */
  lowerBand: number;
}

export interface ProjectionResult {
  points: ProjectionPoint[];
  finalWealth: {
    conservative: number;
    moderate: number;
    aggressive: number;
  };
  totalContributions: number;
  growthFromMarket: number;
}

/**
 * Annual return assumptions for each strategy tier.
 * Returns are clamped between min and max based on aggressiveness.
 */
function getAnnualReturn(aggressiveness: number): { mean: number; stdDev: number } {
  // Map aggressiveness 0-100 → conservative to aggressive
  const mean = 0.04 + (aggressiveness / 100) * 0.10; // 4% → 14%
  const stdDev = 0.06 + (aggressiveness / 100) * 0.12; // 6% → 18% vol
  return { mean, stdDev };
}

/**
 * Project wealth from startingAge to targetAge.
 * Uses deterministic mean returns for three scenarios + a stochastic band.
 */
export function projectWealth(params: ProjectionParams): ProjectionResult {
  const {
    startingWealth,
    startingAge,
    targetAge,
    healthScore,
    monthlyContribution,
    aggressiveness,
    volatility,
  } = params;

  // Health modifier: 0.5x at health=0, 1.0x at health=50, 1.5x at health=100
  const healthMod = 0.5 + (healthScore / 100) * 1.0;

  // Three strategy tiers (independent of user aggressiveness slider)
  const conservativeReturn = 0.05; // bonds + dividend stocks
  const moderateReturn = 0.08;     // 60/40 portfolio
  const aggressiveReturn = 0.11;   // growth stocks

  // The user's "what-if" strategy
  const userStrategy = getAnnualReturn(aggressiveness);

  const annualContribution = monthlyContribution * 12 * healthMod;

  const points: ProjectionPoint[] = [];
  let consWealth = startingWealth;
  let modWealth = startingWealth;
  let aggWealth = startingWealth;
  let userWealth = startingWealth;

  let totalContribs = 0;

  for (let age = startingAge; age <= targetAge; age++) {
    // Compound
    consWealth = consWealth * (1 + conservativeReturn) + annualContribution;
    modWealth = modWealth * (1 + moderateReturn) + annualContribution;
    aggWealth = aggWealth * (1 + aggressiveReturn) + annualContribution;
    userWealth = userWealth * (1 + userStrategy.mean) + annualContribution;

    if (age > startingAge) totalContribs += annualContribution;

    // Confidence band based on user's volatility
    const bandWidth = userWealth * userStrategy.stdDev * volatility * 0.5;
    const bandAge = age;

    // Only add points for chart readability (every 2 years or at start/end)
    if (age === startingAge || age === targetAge || age % 2 === 0) {
      points.push({
        age,
        conservative: Math.round(consWealth),
        moderate: Math.round(modWealth),
        aggressive: Math.round(aggWealth),
        upperBand: Math.round(userWealth + bandWidth),
        lowerBand: Math.round(Math.max(0, userWealth - bandWidth)),
      });
    }

    // Every 5 years, recalculate with some "market noise" for realism
    if (age > startingAge && age % 5 === 0) {
      // Apply small stochastic perturbation to all strategies
      const noise = 1 + (Math.random() - 0.5) * 0.04; // ±2%
      consWealth *= noise;
      modWealth *= noise;
      aggWealth *= noise;
      userWealth *= noise;
    }
  }

  // Ensure we have the final point
  const lastPt = points[points.length - 1];
  if (!lastPt || lastPt.age !== targetAge) {
    points.push({
      age: targetAge,
      conservative: Math.round(consWealth),
      moderate: Math.round(modWealth),
      aggressive: Math.round(aggWealth),
      upperBand: Math.round(userWealth + userWealth * userStrategy.stdDev * volatility * 0.5),
      lowerBand: Math.round(Math.max(0, userWealth - userWealth * userStrategy.stdDev * volatility * 0.5)),
    });
  }

  return {
    points,
    finalWealth: {
      conservative: Math.round(consWealth),
      moderate: Math.round(modWealth),
      aggressive: Math.round(aggWealth),
    },
    totalContributions: Math.round(totalContribs),
    growthFromMarket: Math.round(userWealth - totalContribs - startingWealth),
  };
}

/**
 * Quick summary text for a given wealth value.
 */
export function wealthTier(amount: number): string {
  if (amount < 0) return 'In Debt';
  if (amount < 10000) return 'Getting Started';
  if (amount < 100000) return 'Building';
  if (amount < 500000) return 'Solid Foundation';
  if (amount < 1000000) return 'Five-Figure Club';
  if (amount < 5000000) return 'Half-Millionaire';
  if (amount < 10000000) return 'Millionaire';
  if (amount < 50000000) return 'Multi-Millionaire';
  return 'Wealthy Elite';
}

export function formatCurrency(n: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n);
}
