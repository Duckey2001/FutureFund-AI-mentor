import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { NeonButton } from '../components/NeonButton';
import { GlassCard } from '../components/GlassCard';
import { GlowText } from '../components/GlowText';

const AGE_OPTIONS = ['13-15', '16-18', '19-22', '23-26', '27+'];
const KNOWLEDGE_OPTIONS = [
  { value: 'beginner', label: 'Beginner — "What is a stock?"' },
  { value: 'intermediate', label: 'Intermediate — "I know the basics"' },
  { value: 'advanced', label: 'Advanced — "I could teach this"' },
];
const GOAL_OPTIONS = [
  { id: 'car', label: '🚗 Buy a car' },
  { id: 'travel', label: '✈️ Travel the world' },
  { id: 'business', label: '💼 Start a business' },
  { id: 'retire', label: '🏖️ Retire early' },
  { id: 'invest', label: '📈 Become an investor' },
  { id: 'college', label: '🎓 Pay for college' },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState('');
  const [ageGroup, setAgeGroup] = useState('');
  const [knowledge, setKnowledge] = useState('');
  const [goals, setGoals] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const toggleGoal = (id: string) => {
    setGoals((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Map age group to a numeric age for simulation
      const ageMap: Record<string, number> = {
        '13-15': 14, '16-18': 17, '19-22': 20, '23-26': 24, '27+': 28,
      };

      const { error } = await supabase.from('profiles').insert({
        id: user.id,
        display_name: displayName,
        age: ageMap[ageGroup] || 16,
        interests: goals,
        financial_knowledge: knowledge as 'beginner' | 'intermediate' | 'advanced',
        goals: goals,
        health_score: 50,
        simulation_age: ageMap[ageGroup] || 16,
        net_worth: 1000,
      });

      if (error) throw error;

      // Create initial portfolio
      await supabase.from('portfolio').insert({
        user_id: user.id,
        cash_balance: 1000,
        total_value: 1000,
      });

      navigate('/dashboard');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    // Step 0: Welcome + Name
    {
      content: (
        <div className="space-y-6">
          <GlowText as="h2" color="cyan" className="text-3xl font-heading font-bold text-center">
            Welcome to Your Future
          </GlowText>
          <p className="text-foreground/70 text-center font-sans">
            Let's set up your financial simulation. This takes less than a minute.
          </p>
          <div>
            <label className="block text-sm text-muted font-sans mb-1">What should we call you?</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground font-sans focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Your name"
            />
          </div>
        </div>
      ),
    },
    // Step 1: Age
    {
      content: (
        <div className="space-y-6">
          <GlowText as="h2" color="cyan" className="text-3xl font-heading font-bold text-center">
            Your Age Group
          </GlowText>
          <p className="text-foreground/70 text-center font-sans">
            This helps us build age-appropriate scenarios
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {AGE_OPTIONS.map((age) => (
              <button
                key={age}
                onClick={() => setAgeGroup(age)}
                className={`p-4 rounded-lg border font-sans cursor-pointer transition-all ${
                  ageGroup === age
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-transparent text-foreground/70 hover:border-primary/50'
                }`}
              >
                {age}
              </button>
            ))}
          </div>
        </div>
      ),
    },
    // Step 2: Knowledge
    {
      content: (
        <div className="space-y-6">
          <GlowText as="h2" color="cyan" className="text-3xl font-heading font-bold text-center">
            Financial Know-How
          </GlowText>
          <p className="text-foreground/70 text-center font-sans">
            How much do you know about money?
          </p>
          <div className="space-y-3">
            {KNOWLEDGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setKnowledge(opt.value)}
                className={`w-full p-4 rounded-lg border text-left font-sans cursor-pointer transition-all ${
                  knowledge === opt.value
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-transparent text-foreground/70 hover:border-primary/50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      ),
    },
    // Step 3: Goals
    {
      content: (
        <div className="space-y-6">
          <GlowText as="h2" color="cyan" className="text-3xl font-heading font-bold text-center">
            Life Goals
          </GlowText>
          <p className="text-foreground/70 text-center font-sans">
            What do you want to achieve? (select all that apply)
          </p>
          <div className="grid grid-cols-2 gap-3">
            {GOAL_OPTIONS.map((goal) => (
              <button
                key={goal.id}
                onClick={() => toggleGoal(goal.id)}
                className={`p-4 rounded-lg border font-sans cursor-pointer transition-all ${
                  goals.includes(goal.id)
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-transparent text-foreground/70 hover:border-primary/50'
                }`}
              >
                {goal.label}
              </button>
            ))}
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-dotgrid-glow flex items-center justify-center px-4">
      <GlassCard className="w-full max-w-lg !p-8" glow="cyan">
        {/* Step indicator */}
        <div className="flex justify-center gap-2 mb-8">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-all ${
                i === step ? 'bg-primary w-6' : i < step ? 'bg-primary/50' : 'bg-border'
              }`}
            />
          ))}
        </div>

        {steps[step].content}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          {step > 0 ? (
            <NeonButton variant="ghost" onClick={() => setStep(step - 1)}>
              Back
            </NeonButton>
          ) : (
            <div />
          )}
          {step < steps.length - 1 ? (
            <NeonButton onClick={() => setStep(step + 1)} disabled={step === 0 && !displayName}>
              Next
            </NeonButton>
          ) : (
            <NeonButton onClick={handleComplete} disabled={goals.length === 0 || loading}>
              {loading ? 'Starting...' : 'Begin Your Future'}
            </NeonButton>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
