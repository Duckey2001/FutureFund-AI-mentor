export interface ScenarioOption {
  label: string;
  description: string;
  impact: {
    health_score: number; // -20 to +20
    net_worth: number;    // dollar change
  };
  feedback: string;
}

export interface Scenario {
  id: string;
  min_age: number;
  max_age: number;
  title: string;
  description: string;
  options: ScenarioOption[];
}

/**
 * A curated library of financial life scenarios grouped by simulation age.
 * Each scenario offers 2–3 choices with deterministic impacts.
 */
const SCENARIOS: Scenario[] = [
  // ─── Age 16 — High School ──────────────────────────────────────
  {
    id: 's16_01',
    min_age: 14,
    max_age: 17,
    title: 'Summer Job Offer',
    description: 'Your neighbour offers you a summer job paying $12/hour, 20 hours a week for 8 weeks. Your friend wants you to hang out every day instead.',
    options: [
      {
        label: 'Take the job',
        description: 'Work all summer and save every penny',
        impact: { health_score: 3, net_worth: 1920 },
        feedback: 'Great start! You earned $1,920 and built a savings habit early. This discipline will pay dividends — literally — later in life.',
      },
      {
        label: 'Decline and relax',
        description: 'Enjoy a carefree summer with friends',
        impact: { health_score: -1, net_worth: 0 },
        feedback: 'Enjoying youth is important, but missed early earning opportunities can compound. Even a small side hustle builds the savings muscle.',
      },
    ],
  },
  {
    id: 's16_02',
    min_age: 14,
    max_age: 17,
    title: 'Birthday Money Decision',
    description: 'You received $500 for your birthday. Your parents suggest investing it, but there\'s a new gaming console you really want.',
    options: [
      {
        label: 'Invest in index fund',
        description: 'Put it in a low-cost S&P 500 index fund',
        impact: { health_score: 5, net_worth: 500 },
        feedback: 'Excellent! At 8% average return, that $500 could grow to over $7,500 by retirement. The power of compounding is on your side.',
      },
      {
        label: 'Buy the console',
        description: 'Enjoy the latest gaming console now',
        impact: { health_score: -2, net_worth: -500 },
        feedback: 'Instant gratification is tempting! But learning to delay gratification is one of the most powerful financial skills you can develop.',
      },
      {
        label: 'Split the difference',
        description: 'Save $250, spend $250',
        impact: { health_score: 2, net_worth: 250 },
        feedback: 'Smart compromise! You enjoyed part of the money while building the habit of saving first. Balance is key to sustainable finances.',
      },
    ],
  },

  // ─── Age 18 — College / First Job ──────────────────────────────
  {
    id: 's18_01',
    min_age: 17,
    max_age: 20,
    title: 'Student Loan Decision',
    description: 'You\'ve been accepted to your dream university, but tuition is $40k/year. A state school offers a full scholarship. What do you do?',
    options: [
      {
        label: 'Dream university with loans',
        description: 'Take $160k in student loans for the prestige degree',
        impact: { health_score: -5, net_worth: -160000 },
        feedback: 'Be careful with prestigious degrees carrying heavy debt. Student loan payments can delay home buying, investing, and retirement by years.',
      },
      {
        label: 'State school scholarship',
        description: 'Graduate debt-free from the state school',
        impact: { health_score: 8, net_worth: 0 },
        feedback: 'Graduating debt-free is one of the best financial decisions you can make. You\'ll have a huge head start on building wealth!',
      },
      {
        label: 'Community college then transfer',
        description: 'Two years at community college, then transfer',
        impact: { health_score: 6, net_worth: -40000 },
        feedback: 'Smart path! You saved ~$80k by doing generals at community college. A bachelor\'s from the same university costs half as much.',
      },
    ],
  },
  {
    id: 's18_02',
    min_age: 17,
    max_age: 20,
    title: 'First Credit Card',
    description: 'You\'re offered your first credit card with a $1,000 limit. The interest rate is 22% APR. Your friend says to max it out for "building credit."',
    options: [
      {
        label: 'Use it responsibly',
        description: 'Small monthly charges, pay in full each month',
        impact: { health_score: 5, net_worth: 0 },
        feedback: 'Perfect! Using <30% of your limit and paying in full every month builds excellent credit without paying a cent in interest.',
      },
      {
        label: 'Max it out and pay minimum',
        description: 'Spend $1,000 and only pay the minimum each month',
        impact: { health_score: -10, net_worth: -1000 },
        feedback: 'At 22% APR, that $1,000 balance will cost you over $220/year in interest alone. Credit card debt is one of the fastest ways to destroy wealth.',
      },
    ],
  },

  // ─── Age 22 — Early Career ─────────────────────────────────────
  {
    id: 's22_01',
    min_age: 20,
    max_age: 25,
    title: 'First Job Offer Showdown',
    description: 'You have two offers: a high-paying fintech job ($85k) with 60-hour weeks, or a non-profit role ($45k) with great work-life balance and a 401k match.',
    options: [
      {
        label: 'High-paying fintech job',
        description: 'Maximize income early, but high stress',
        impact: { health_score: -3, net_worth: 85000 },
        feedback: 'High early income accelerates savings, but burnout is real. Make sure to invest the extra income rather than inflating your lifestyle.',
      },
      {
        label: 'Non-profit with 401k match',
        description: 'Lower pay but better balance and retirement match',
        impact: { health_score: 5, net_worth: 45000 },
        feedback: 'Smart move! The 401k match is free money — typically 100% return on day one. Work-life balance also preserves energy for side hustles.',
      },
    ],
  },
  {
    id: 's22_02',
    min_age: 20,
    max_age: 25,
    title: 'Car or Commute?',
    description: 'Your commute is 45 minutes by public transit. You could buy a reliable used car for $15,000, or keep taking the bus and invest the difference.',
    options: [
      {
        label: 'Buy the used car',
        description: 'Finance a $15k used car at 6% APR',
        impact: { health_score: 2, net_worth: -18000 },
        feedback: 'A car gives freedom, but remember: insurance, gas, maintenance, and depreciation add up. That $15k car costs more like $22k over 5 years.',
      },
      {
        label: 'Keep commuting',
        description: 'Invest the car payment into index funds instead',
        impact: { health_score: 0, net_worth: 18000 },
        feedback: 'By investing $300/month instead of a car payment, you could have $50k+ in 10 years. Public transit is a wealth-building hack!',
      },
    ],
  },

  // ─── Age 30 — Career / Family ──────────────────────────────────
  {
    id: 's30_01',
    min_age: 26,
    max_age: 35,
    title: 'Home Buying Dilemma',
    description: 'You have $60k saved. A fixer-upper in a good area costs $350k. The same money could be invested in the stock market while you rent.',
    options: [
      {
        label: 'Buy the fixer-upper',
        description: 'Use savings as 5% down payment on a $350k home',
        impact: { health_score: 3, net_worth: -350000 },
        feedback: 'Homeownership builds equity, and the mortgage interest deduction helps. But factor in repairs (1-2% of value/year) and property taxes.',
      },
      {
        label: 'Rent and invest',
        description: 'Keep money in index funds and rent affordably',
        impact: { health_score: 4, net_worth: 60000 },
        feedback: 'The stock market historically returns 7-10% annually vs. real estate appreciation of 3-5%. Renting + investing can outperform in many markets.',
      },
    ],
  },
  {
    id: 's30_02',
    min_age: 26,
    max_age: 35,
    title: 'Corporate Ladder vs. Startup',
    description: 'A stable corporation offers a promotion to $120k. A friend\'s startup offers $80k + 2% equity that could be worth $1M if they exit.',
    options: [
      {
        label: 'Take the corporate promotion',
        description: 'Stable income and benefits',
        impact: { health_score: 2, net_worth: 120000 },
        feedback: 'Stability is underrated. With a solid salary you can invest aggressively and build wealth reliably. No lottery ticket needed.',
      },
      {
        label: 'Join the startup',
        description: 'Higher risk, potential huge upside',
        impact: { health_score: -2, net_worth: 80000 },
        feedback: 'Startup equity is a lottery ticket — 90% of startups never exit. But if you believe in the team, the experience alone is invaluable.',
      },
    ],
  },

  // ─── Age 40 — Peak Earnings ────────────────────────────────────
  {
    id: 's40_01',
    min_age: 36,
    max_age: 45,
    title: 'Investment Windfall',
    description: 'You receive an unexpected $50,000 inheritance. A friend recommends crypto, your advisor suggests index funds, and you\'ve been eyeing that dream car.',
    options: [
      {
        label: 'Index funds (VTSAX)',
        description: 'Dollar-cost average into total market index',
        impact: { health_score: 8, net_worth: 50000 },
        feedback: 'Boring is beautiful. A total market index fund has returned ~10% annually over the long term. That $50k could be $335k in 20 years.',
      },
      {
        label: 'All-in on crypto',
        description: 'Buy a volatile cryptocurrency',
        impact: { health_score: -5, net_worth: 50000 },
        feedback: 'Crypto can 10x or crash 80%. As part of a diversified portfolio (5-10%), it\'s speculation, not investing. All-in is gambling.',
      },
      {
        label: 'Buy the dream car',
        description: 'New luxury vehicle that depreciates immediately',
        impact: { health_score: 0, net_worth: -50000 },
        feedback: 'Cars lose 20-30% of value the moment you drive off the lot. That $50k car is worth $35k in a year. Your future self wants that money invested.',
      },
    ],
  },
  {
    id: 's40_02',
    min_age: 36,
    max_age: 45,
    title: 'College Fund vs. Retirement',
    description: 'Your teenager is applying to colleges. Your retirement savings are at $200k (goal: $1.5M). You can pay for their tuition or prioritize your 401k.',
    options: [
      {
        label: 'Prioritize retirement',
        description: 'Tell child to take loans, you focus on 401k',
        impact: { health_score: 7, net_worth: 200000 },
        feedback: 'Tough but wise. Your child can borrow for college; you can\'t borrow for retirement. Being financially independent later lets YOU help them more.',
      },
      {
        label: 'Pay for their tuition',
        description: 'Cover all costs, pause retirement contributions',
        impact: { health_score: -3, net_worth: -200000 },
        feedback: 'Generous, but dangerous. Every year you delay retirement savings costs you years of compound growth. Find a middle ground if possible.',
      },
      {
        label: 'Split the cost',
        description: 'Pay half, have them take loans for the rest',
        impact: { health_score: 3, net_worth: -100000 },
        feedback: 'Balance! You help meaningfully while protecting your retirement. Teaching them about student loans is a financial lesson in itself.',
      },
    ],
  },

  // ─── Age 50 — Pre-Retirement ───────────────────────────────────
  {
    id: 's50_01',
    min_age: 46,
    max_age: 55,
    title: 'Market Crash Reaction',
    description: 'The stock market just crashed 30%. Your $500k portfolio is now worth $350k. What do you do?',
    options: [
      {
        label: 'Stay the course',
        description: 'Keep investing monthly, don\'t touch the portfolio',
        impact: { health_score: 10, net_worth: 350000 },
        feedback: 'Legendary! Market timing is impossible. Those who stayed invested through every crash recovered and then some. The market always recovers.',
      },
      {
        label: 'Sell everything to cash',
        description: 'Liquidate holdings to "protect" against further losses',
        impact: { health_score: -15, net_worth: 350000 },
        feedback: 'Selling in a panic locks in losses. If you sell now and the market rebounds, you miss the recovery. Time in the market beats timing the market.',
      },
      {
        label: 'Buy more aggressively',
        description: 'Increase contributions while stocks are "on sale"',
        impact: { health_score: 12, net_worth: 400000 },
        feedback: 'Warren Buffett would approve! Buying during crashes is how fortunes are made. You bought shares at a 30% discount.',
      },
    ],
  },
  {
    id: 's50_02',
    min_age: 46,
    max_age: 55,
    title: 'Career Pivot Opportunity',
    description: 'Your company offers a generous severance package. You\'ve always dreamed of starting your own business. Your savings are $800k.',
    options: [
      {
        label: 'Take the severance and start business',
        description: 'Use the payout as startup capital',
        impact: { health_score: 5, net_worth: 750000 },
        feedback: 'Entrepreneurship at this stage can be fulfilling. Just keep 2 years of living expenses safe — most businesses take 18-24 months to become profitable.',
      },
      {
        label: 'Stay and coast to retirement',
        description: 'Keep the steady paycheck for a few more years',
        impact: { health_score: 0, net_worth: 800000 },
        feedback: 'Security is valuable. With $800k growing at 7%, in 10 years that\'s $1.57M — a very comfortable retirement. No shame in the safe path.',
      },
    ],
  },

  // ─── Age 65 — Retirement ───────────────────────────────────────
  {
    id: 's65_01',
    min_age: 60,
    max_age: 70,
    title: 'Retirement Lifestyle Choice',
    description: 'You\'ve retired! You have $1.2M saved. Do you withdraw 4% ($48k/year) for a modest lifestyle, or 6% ($72k/year) for more travel and luxury?',
    options: [
      {
        label: 'Conservative 4% withdrawal',
        description: 'Enjoy a modest but secure retirement',
        impact: { health_score: 8, net_worth: 1200000 },
        feedback: 'The 4% rule has survived every market cycle in history. You\'ll likely never run out of money, and may even leave an inheritance.',
      },
      {
        label: 'Aggressive 6% withdrawal',
        description: 'Travel the world, live it up',
        impact: { health_score: 2, net_worth: 1200000 },
        feedback: 'At 6%, there\'s a 40% chance you\'ll run out of money within 30 years. Consider a variable strategy: 4% + discretionary spending from gains.',
      },
    ],
  },
  {
    id: 's65_02',
    min_age: 60,
    max_age: 70,
    title: 'Social Security Timing',
    description: 'You can claim Social Security at 62 (reduced benefits), at 67 (full), or at 70 (increased 124%). Your health is good.',
    options: [
      {
        label: 'Claim at 70',
        description: 'Delay for maximum monthly benefit',
        impact: { health_score: 5, net_worth: 0 },
        feedback: 'Delaying to 20 gives you 124% of your full benefit — a guaranteed 8% increase per year. With good health, this maximizes lifetime income.',
      },
      {
        label: 'Claim at 62',
        description: 'Start benefits early, but permanently reduced',
        impact: { health_score: -2, net_worth: 0 },
        feedback: 'Taking 25% less per month for life adds up. Over a 20-year retirement, you could miss out on $100k+ in total benefits.',
      },
    ],
  },
];

export function getScenariosForAge(age: number): Scenario[] {
  return SCENARIOS.filter((s) => age >= s.min_age && age <= s.max_age);
}

export function getNextScenario(age: number, completedIds: string[]): Scenario | null {
  const available = getScenariosForAge(age).filter((s) => !completedIds.includes(s.id));
  if (available.length === 0) return null;
  return available[Math.floor(Math.random() * available.length)];
}
