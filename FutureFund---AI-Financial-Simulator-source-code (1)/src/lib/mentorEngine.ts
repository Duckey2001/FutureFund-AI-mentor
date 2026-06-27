export interface MentorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

/**
 * AI Mentor Engine — generates context-aware financial advice responses
 * based on the user's current scenario and financial situation.
 *
 * In production, this would call an LLM API via Edge Function.
 * For the hackathon demo, we use rich templated responses.
 */
const ADVICE_LIBRARY: Record<string, string[]> = {
  budgeting: [
    "Try the 50/30/20 rule: 50% of income for needs, 30% for wants, 20% for savings and debt repayment. It's a simple framework that works.",
    "Every dollar should have a job. Give your money purpose with zero-based budgeting — assign every dollar before the month begins.",
    "Track your spending for 30 days. You might be surprised where your money actually goes. Most people find 2-3 subscriptions they forgot about!",
    "Your largest wealth-building tool is your income minus your lifestyle inflation. Keep lifestyle creep in check.",
  ],
  investing: [
    "Time in the market beats timing the market. Start investing early and stay consistent, even in downturns.",
    "Diversification is your best friend. Spread investments across stocks, bonds, and real estate to manage risk.",
    "Low-cost index funds (expense ratio < 0.10%) outperform most actively managed funds over time. Fees matter enormously.",
    "Compound interest is the 8th wonder of the world. At 10% annual return, money doubles every 7.2 years.",
  ],
  debt: [
    "Tackle high-interest debt first (credit cards > 10% APR). Every dollar paid off is a guaranteed return equal to that interest rate.",
    "Consider the debt snowball: pay minimums on everything, then attack the smallest balance first. It's psychologically motivating.",
    "Good debt (mortgage, student loans at low rates) leverages your future. Bad debt (credit cards, payday loans) destroys it. Know the difference.",
    "If you're struggling with debt, call your creditors. Many offer hardship programs with reduced rates.",
  ],
  career: [
    "Your income is your greatest wealth-building tool. Invest in skills that boost your earning potential — it has no cap like the stock market.",
    "Negotiate your salary! 60% of people never negotiate their first offer, leaving $5-15k/year on the table on average.",
    "A side hustle isn't just extra income — it's a diversification of your income stream. The gig economy offers flexibility but no benefits.",
    "Every 3-5 years, evaluate your market worth. Job-hopping historically yields 10-20% more than staying, especially early in your career.",
  ],
  retirement: [
    "Max out your 401k match first — it's a guaranteed 100% return on day one. Free money doesn't get better than that.",
    "Roth vs Traditional: If you expect higher taxes in retirement, go Roth. If lower, go Traditional. For most young people, Roth wins.",
    "The 4% rule means you can withdraw 4% of your portfolio annually in retirement with low risk of running out of money.",
    "Health Savings Accounts (HSAs) are the most tax-advantaged accounts available. Triple tax-free: contributions, growth, and withdrawals for medical expenses.",
  ],
  mindset: [
    "Financial success is 80% behavior and 20% math. Building good habits matters more than finding the perfect investment.",
    "Scarcity mindset says 'I can't afford it.' Abundance mindset says 'How can I afford it?' Shift your question to shift your results.",
    "Comparison is the thief of joy. Focus on your own financial journey, not the curated highlights of others on social media.",
    "Financial literacy isn't about being perfect — it's about making better decisions than you did yesterday. Progress, not perfection.",
  ],
};

function matchTopic(query: string): string[] {
  const q = query.toLowerCase();
  if (q.includes('budget') || q.includes('spend') || q.includes('save') || q.includes('track')) return ADVICE_LIBRARY.budgeting;
  if (q.includes('invest') || q.includes('stock') || q.includes('index') || q.includes('compound') || q.includes('portfolio')) return ADVICE_LIBRARY.investing;
  if (q.includes('debt') || q.includes('loan') || q.includes('credit') || q.includes('interest')) return ADVICE_LIBRARY.debt;
  if (q.includes('career') || q.includes('job') || q.includes('salary') || q.includes('income') || q.includes('side hustle')) return ADVICE_LIBRARY.career;
  if (q.includes('retire') || q.includes('401k') || q.includes('ira') || q.includes('roth') || q.includes('pension')) return ADVICE_LIBRARY.retirement;
  if (q.includes('mindset') || q.includes('habit') || q.includes('anxiety') || q.includes('stress') || q.includes('fear')) return ADVICE_LIBRARY.mindset;
  return [...ADVICE_LIBRARY.budgeting, ...ADVICE_LIBRARY.investing, ...ADVICE_LIBRARY.mindset];
}

function randomItem(arr: string[]): string {
  return arr[Math.floor(Math.random() * arr.length)];
}

let messageCounter = 0;

export function generateMentorResponse(
  userMessage: string,
  context?: { currentScenarioTitle?: string; healthScore?: number; netWorth?: number }
): MentorMessage {
  messageCounter++;
  const matchedAdvice = matchTopic(userMessage);

  let content = '';

  // Add scenario context if relevant
  if (context?.currentScenarioTitle && userMessage.toLowerCase().includes('scenario')) {
    content = `Great question about the "${context.currentScenarioTitle}" scenario! `;
    content += randomItem(matchedAdvice);
  } else if (context && userMessage.toLowerCase().includes('score') || userMessage.toLowerCase().includes('health')) {
    const score = context.healthScore ?? 50;
    const advice = score < 40
      ? "Your health score needs attention. Focus on building an emergency fund and paying down high-interest debt first."
      : score < 70
        ? "You're on a solid path! Increasing your savings rate by 5% could significantly boost your long-term trajectory."
        : "Impressive score! You're demonstrating excellent financial discipline. Consider optimizing for tax efficiency next.";
    content = `Your Financial Health Score is ${score}/100. ${advice}`;
  } else {
    content = randomItem(matchedAdvice);
  }

  return {
    id: `mentor_${messageCounter}`,
    role: 'assistant',
    content,
    timestamp: new Date(),
  };
}

export function generateWelcomeMessage(username?: string): MentorMessage {
  messageCounter++;
  const name = username ? `, ${username}` : '';
  return {
    id: 'mentor_welcome',
    role: 'assistant',
    content: `Welcome to FutureFund${name}! 🚀 I'm your AI financial mentor. I can help you with budgeting, investing, career decisions, and anything else on your financial journey. Try asking me about a scenario or any money question!`,
    timestamp: new Date(),
  };
}