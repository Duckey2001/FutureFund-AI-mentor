import { useState, useRef, useEffect } from 'react';
import { GlowText } from './GlowText';
import { NeonButton } from './NeonButton';
import { MentorMessage, generateMentorResponse, generateWelcomeMessage } from '../lib/mentorEngine';

interface AiMentorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  username?: string;
  currentScenarioTitle?: string;
  healthScore?: number;
  netWorth?: number;
}

export function AiMentorDrawer({
  isOpen,
  onClose,
  username,
  currentScenarioTitle,
  healthScore,
  netWorth,
}: AiMentorDrawerProps) {
  const [messages, setMessages] = useState<MentorMessage[]>([generateWelcomeMessage(username)]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg: MentorMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response delay
    setTimeout(() => {
      const response = generateMentorResponse(trimmed, {
        currentScenarioTitle,
        healthScore,
        netWorth,
      });
      setMessages((prev) => [...prev, response]);
      setIsTyping(false);
    }, 800 + Math.random() * 600);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Drawer panel */}
      <div
        className={`
          fixed top-0 right-0 h-full w-full sm:w-[400px] z-50
          bg-background border-l border-border/50
          transform transition-transform duration-300 ease-in-out
          shadow-[-10px_0_40px_rgba(0,0,0,0.5)]
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
          flex flex-col
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <span className="text-primary text-sm font-heading font-bold">AI</span>
            </div>
            <div>
              <GlowText color="cyan" className="text-sm font-heading font-bold">
                AI Mentor
              </GlowText>
              <p className="text-[10px] font-sans text-muted">Financial Advisor</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-muted hover:text-foreground hover:border-primary/40 transition-all cursor-pointer bg-transparent"
            aria-label="Close"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`
                  max-w-[85%] p-3 rounded-xl font-sans text-sm leading-relaxed
                  ${msg.role === 'user'
                    ? 'bg-primary/10 border border-primary/20 text-foreground rounded-br-sm'
                    : 'bg-surface border border-border/30 text-foreground/90 rounded-bl-sm'
                  }
                `}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-surface border border-border/30 rounded-xl rounded-bl-sm p-3">
                <div className="flex gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-primary/80 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick suggestions */}
        {messages.length <= 1 && (
          <div className="px-4 pb-2 flex flex-wrap gap-2">
            {['How should I budget?', 'Explain compound interest', 'Pay off debt or invest?', 'Stock market tips'].map((q) => (
              <button
                key={q}
                onClick={() => {
                  setInput(q);
                }}
                className="text-[11px] font-sans px-2.5 py-1.5 rounded-full border border-border/50 text-muted hover:text-foreground hover:border-primary/30 bg-transparent cursor-pointer transition-all"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t border-border/50">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask your AI mentor..."
              className="flex-1 bg-surface border border-border rounded-lg px-3 py-2.5 text-sm font-sans text-foreground placeholder:text-muted/50 outline-none focus:border-primary/50 focus:shadow-[0_0_10px_rgba(0,240,255,0.1)] transition-all"
            />
            <NeonButton
              onClick={handleSend}
              size="sm"
              className="!px-3 !py-2.5"
              disabled={!input.trim() || isTyping}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </NeonButton>
          </div>
        </div>
      </div>
    </>
  );
}