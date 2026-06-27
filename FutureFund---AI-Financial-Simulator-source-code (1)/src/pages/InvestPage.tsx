import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { GlowText } from '../components/GlowText';
import { GlassCard } from '../components/GlassCard';
import { NeonButton } from '../components/NeonButton';
import { useNavigate } from 'react-router-dom';
import { getAllQuotes, getPriceHistory, type MarketQuote } from '../lib/market';
import { buyAsset, sellAsset, fetchPortfolioData, type PortfolioData, type HoldingRow } from '../lib/trading';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import Sparkline from '../components/Sparkline';
import MarketTicker from '../components/MarketTicker';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import { useToast } from '../hooks/useToast';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Wallet,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCcw,
  X,
  Minus,
  Plus,
  Zap,
  Clock,
  Search,
  ArrowUpDown,
  AlertCircle,
} from 'lucide-react';

// ── Color palette for chart ────────────────────────────────
const CHART_COLORS = ['#00f0ff', '#ff6ec7', '#ffd700', '#7c3aed', '#22c55e', '#f97316', '#ef4444', '#06b6d4', '#a855f7', '#14b8a6'];

// ── Format helpers ─────────────────────────────────────────
function fmtUSD(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(2)}K`;
  return `$${n.toFixed(2)}`;
}

function fmtUSDshort(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

function fmtTime(ts: string): string {
  const d = new Date(ts);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// ── Particle Field ─────────────────────────────────────────
function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const particles: { x: number; y: number; vx: number; vy: number; r: number; alpha: number; hue: number }[] = [];

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 2 + 0.5,
        alpha: Math.random() * 0.3 + 0.1,
        hue: Math.random() > 0.5 ? 186 : 320,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 90%, 60%, ${p.alpha})`;
        ctx.fill();
      });
      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
}

// ── Trade Modal (Enhanced) ─────────────────────────────────
function TradeModal({
  quote,
  cashBalance,
  currentHolding,
  onClose,
  onTradeComplete,
}: {
  quote: MarketQuote;
  cashBalance: number;
  currentHolding: { quantity: number; avgPrice: number } | null;
  onClose: () => void;
  onTradeComplete: () => void;
}) {
  const { addToast } = useToast();
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  const total = qty * quote.price;

  const maxBuyQty = Math.floor(cashBalance / quote.price);
  const maxSellQty = currentHolding?.quantity ?? 0;

  const presets = side === 'buy'
    ? [0.25, 0.5, 0.75, 1.0].map((pct) => ({
        label: `${Math.round(pct * 100)}%`,
        qty: Math.max(0, Math.floor(maxBuyQty * pct)) || 0,
      }))
    : [0.25, 0.5, 0.75, 1.0].map((pct) => ({
        label: `${Math.round(pct * 100)}%`,
        qty: Math.max(0, Math.round(maxSellQty * pct)) || 0,
      }));

  const handleTrade = async () => {
    setLoading(true);
    setResult(null);
    const res =
      side === 'buy'
        ? await buyAsset(quote.symbol, quote.type, qty)
        : await sellAsset(quote.symbol, quote.type, qty);
    setResult({ success: res.success, message: res.message });
    setLoading(false);
    if (res.success) {
      addToast(`Bought ${qty} ${quote.symbol} @ $${quote.price.toFixed(2)}`, 'success');
      setTimeout(() => {
        onTradeComplete();
        onClose();
      }, 800);
    } else {
      addToast(res.message, 'error');
    }
  };

  const isPositive = quote.change >= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="relative w-full max-w-md rounded-2xl border border-secondary/30 bg-surface/95 backdrop-blur-xl p-6 space-y-5 shadow-[0_0_40px_rgba(255,110,199,0.15)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 p-1 rounded-lg text-muted hover:text-foreground transition-colors cursor-pointer">
          <X size={20} />
        </button>

        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-heading font-bold text-foreground">{quote.symbol}</h3>
            <p className="text-xs font-sans text-muted">{quote.name}</p>
          </div>
          <div className="text-right">
            <p className="text-xl font-heading font-bold text-foreground">${quote.price.toFixed(2)}</p>
            <div className={`flex items-center gap-1 text-xs font-sans font-bold ${isPositive ? 'text-success' : 'text-danger'}`}>
              {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {isPositive ? '+' : ''}{quote.changePercent.toFixed(2)}%
            </div>
          </div>
        </div>

        <div className="flex rounded-xl bg-surface/40 border border-border/40 p-1">
          <button
            onClick={() => { setSide('buy'); setResult(null); setQty(1); }}
            className={`flex-1 py-2 rounded-lg text-sm font-sans font-bold transition-all cursor-pointer ${
              side === 'buy'
                ? 'bg-success/20 text-success border border-success/30 shadow-[0_0_10px_rgba(34,197,94,0.15)]'
                : 'text-muted hover:text-foreground'
            }`}
          >
            Buy
          </button>
          <button
            onClick={() => { setSide('sell'); setResult(null); setQty(1); }}
            className={`flex-1 py-2 rounded-lg text-sm font-sans font-bold transition-all cursor-pointer ${
              side === 'sell'
                ? 'bg-danger/20 text-danger border border-danger/30 shadow-[0_0_10px_rgba(239,68,68,0.15)]'
                : 'text-muted hover:text-foreground'
            }`}
          >
            Sell
          </button>
        </div>

        <div className="flex justify-between text-[10px] font-sans text-muted">
          <span>Cash: {fmtUSDshort(cashBalance)}</span>
          {currentHolding && (
            <span>Hold: {currentHolding.quantity} @ ${currentHolding.avgPrice.toFixed(2)}</span>
          )}
          <span>Max: {side === 'buy' ? maxBuyQty : maxSellQty}</span>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-sans text-muted uppercase tracking-wider">Quantity</label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setQty(Math.max(1, qty - 1))}
              className="w-10 h-10 rounded-lg border border-border/40 flex items-center justify-center text-foreground hover:bg-surface/60 transition-colors cursor-pointer"
            >
              <Minus size={16} />
            </button>
            <input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
              className="flex-1 h-10 rounded-lg bg-surface/30 border border-border/40 text-center text-lg font-heading font-bold text-foreground outline-none focus:border-secondary/50 transition-colors"
            />
            <button
              onClick={() => setQty(qty + 1)}
              className="w-10 h-10 rounded-lg border border-border/40 flex items-center justify-center text-foreground hover:bg-surface/60 transition-colors cursor-pointer"
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="flex gap-1.5">
            {presets.map((p) => (
              <button
                key={p.label}
                onClick={() => setQty(p.qty || 1)}
                disabled={p.qty === 0 && side === 'buy'}
                className={`flex-1 py-1.5 rounded-lg text-[10px] font-sans font-bold border transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                  qty === p.qty
                    ? side === 'buy'
                      ? 'bg-success/15 text-success border-success/30'
                      : 'bg-danger/15 text-danger border-danger/30'
                    : 'border-border/40 text-muted hover:text-foreground hover:border-secondary/30'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-surface/20 border border-border/40 p-4 space-y-1.5">
          <div className="flex justify-between text-sm font-sans">
            <span className="text-muted">Price</span>
            <span className="text-foreground font-bold">${quote.price.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm font-sans">
            <span className="text-muted">Quantity</span>
            <span className="text-foreground font-bold">{qty}</span>
          </div>
          <div className="border-t border-border/40 pt-1.5 flex justify-between text-sm font-sans">
            <span className="text-muted">Total</span>
            <span className={`font-heading font-bold text-lg ${side === 'buy' ? 'text-success' : 'text-danger'}`}>
              {fmtUSD(total)}
            </span>
          </div>
          {side === 'buy' && total > cashBalance && (
            <div className="flex items-center gap-1.5 text-[10px] font-sans text-danger bg-danger/5 rounded-lg p-2 border border-danger/20">
              <AlertCircle size={12} />
              <span>Not enough cash. Available: {fmtUSDshort(cashBalance)}</span>
            </div>
          )}
        </div>

        {result && (
          <div className={`rounded-xl p-3 text-sm font-sans text-center ${
            result.success
              ? 'bg-success/10 text-success border border-success/20'
              : 'bg-danger/10 text-danger border border-danger/20'
          }`}>
            {result.message}
          </div>
        )}

        <NeonButton
          variant={side === 'buy' ? 'primary' : 'secondary'}
          className="!w-full"
          onClick={handleTrade}
          disabled={loading || total > cashBalance}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Processing...
            </span>
          ) : (
            `${side === 'buy' ? 'Buy' : 'Sell'} ${qty} ${quote.symbol}`
          )}
        </NeonButton>
      </div>
    </div>
  );
}

// ── Sort/Filter types ──────────────────────────────────────
type SortKey = 'name' | 'price' | 'change' | 'changePercent';

// ── AnimatedStat Card ──────────────────────────────────────
function AnimatedStat({ icon, label, value, color, sub, subColor }: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
  sub?: string;
  subColor?: string;
}) {
  const animated = useAnimatedNumber(value, 500);

  return (
    <GlassCard className="!p-4 !rounded-xl">
      <div className="flex items-center gap-2 text-muted text-xs font-sans uppercase tracking-wider mb-1">
        {icon}
        <span>{label}</span>
      </div>
      <p className={`text-2xl font-heading font-bold ${color}`}>
        {fmtUSD(animated)}
      </p>
      {sub && <p className={`text-[10px] font-sans ${subColor ?? 'text-muted'}`}>{sub}</p>}
    </GlassCard>
  );
}

// ══════════════════════════════════════════════════════════
// ── MAIN PAGE ────────────────────────────────────────────
// ══════════════════════════════════════════════════════════

export default function InvestPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [quotes, setQuotes] = useState<MarketQuote[]>([]);
  const [tradeTarget, setTradeTarget] = useState<MarketQuote | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialQuoteLoad, setInitialQuoteLoad] = useState(true);

  // Price history for sparklines
  const [priceHistory, setPriceHistory] = useState<Record<string, number[]>>({});

  // Flash detection
  const prevPricesRef = useRef<Record<string, number>>({});
  const [flashMap, setFlashMap] = useState<Record<string, 'up' | 'down' | null>>({});

  // Search / Filter / Sort
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'stock' | 'crypto'>('all');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortAsc, setSortAsc] = useState(true);

  // ── Load portfolio ────────────────────────────────────────
  const loadPortfolio = useCallback(async () => {
    const data = await fetchPortfolioData();
    setPortfolio(data);
    setLoading(false);
  }, []);

  useEffect(() => { loadPortfolio(); }, [loadPortfolio]);

  // ── Load price history for sparklines ─────────────────────
  useEffect(() => {
    const symbols = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'NVDA', 'JPM', 'BTC', 'ETH', 'SOL'];
    const history: Record<string, number[]> = {};
    symbols.forEach((sym) => {
      const h = getPriceHistory(sym, 20);
      history[sym] = h.map((p) => p.price);
    });
    setPriceHistory(history);
  }, []);

  // ── Refresh quotes every 5 seconds ────────────────────────
  const quoteTickRef = useRef(0);
  useEffect(() => {
    const updateQuotes = () => {
      quoteTickRef.current += 1;
      const newQuotes = getAllQuotes(quoteTickRef.current);

      const prev = prevPricesRef.current;
      const flashes: Record<string, 'up' | 'down' | null> = {};
      newQuotes.forEach((q) => {
        const oldPrice = prev[q.symbol];
        if (oldPrice !== undefined && oldPrice !== q.price) {
          flashes[q.symbol] = q.price > oldPrice ? 'up' : 'down';
        }
        prev[q.symbol] = q.price;
      });
      setFlashMap(flashes);
      setTimeout(() => setFlashMap({}), 600);

      setQuotes(newQuotes);
      setInitialQuoteLoad(false);
    };
    updateQuotes();
    const interval = setInterval(updateQuotes, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = useCallback(() => {
    quoteTickRef.current += 1;
    setQuotes(getAllQuotes(quoteTickRef.current));
    setLoading(true);
    loadPortfolio().then(() => setLoading(false));
    addToast('Data refreshed', 'info');
  }, [loadPortfolio, addToast]);

  const handleTradeComplete = useCallback(() => {
    loadPortfolio();
    quoteTickRef.current += 1;
    setQuotes(getAllQuotes(quoteTickRef.current));
  }, [loadPortfolio]);

  // ── Derived data ─────────────────────────────────────────
  const allocationData = useMemo(() => {
    if (!portfolio) return [];
    return portfolio.holdings
      .map((h) => {
        const q = quotes.find((q) => q.symbol === h.symbol);
        const value = q ? q.price * (h.quantity ?? 0) : 0;
        return { name: h.symbol, value: Math.round(value * 100) / 100, type: h.asset_type };
      })
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [portfolio, quotes]);

  const cashValue = portfolio?.cashBalance ?? 0;
  const chartData = cashValue > 0
    ? [...allocationData, { name: 'Cash', value: Math.round(cashValue * 100) / 100, type: 'cash' as const }]
    : allocationData;

  const holdingsValue = useMemo(() => allocationData.reduce((sum, d) => sum + d.value, 0), [allocationData]);

  const costBasis = useMemo(() => {
    if (!portfolio) return 0;
    return portfolio.holdings.reduce((sum, h) => sum + (h.avg_price ?? 0) * (h.quantity ?? 0), 0);
  }, [portfolio]);

  const pnl = holdingsValue - costBasis;
  const pnlPercent = costBasis > 0 ? (pnl / costBasis) * 100 : 0;

  const holdingMap = useMemo(() => {
    const map = new Map<string, HoldingRow>();
    if (portfolio) portfolio.holdings.forEach((h) => map.set(h.symbol, h));
    return map;
  }, [portfolio]);

  const tickerItems = useMemo(() =>
    quotes.map((q) => ({
      symbol: q.symbol,
      price: q.price,
      changePercent: q.changePercent,
      positive: q.change >= 0,
    })),
  [quotes]);

  // ── Filtered + sorted quotes ──────────────────────────
  const filteredQuotes = useMemo(() => {
    let list = [...quotes];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((item) =>
        item.symbol.toLowerCase().includes(q) || item.name.toLowerCase().includes(q),
      );
    }
    if (filterType !== 'all') list = list.filter((item) => item.type === filterType);

    list.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'name': cmp = a.symbol.localeCompare(b.symbol); break;
        case 'price': cmp = a.price - b.price; break;
        case 'change': cmp = a.change - b.change; break;
        case 'changePercent': cmp = a.changePercent - b.changePercent; break;
      }
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [quotes, searchQuery, filterType, sortKey, sortAsc]);

  // Top movers
  const topMovers = useMemo(() => {
    const sorted = [...quotes].sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));
    return sorted.slice(0, 3);
  }, [quotes]);

  // ── Loading state ─────────────────────────────────────────
  if (loading && initialQuoteLoad) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-secondary/30 border-t-secondary animate-spin" />
          <p className="text-muted font-sans text-sm">Connecting to market feed...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative">
      <div className="fixed inset-0 bg-dotgrid-glow opacity-30" />
      <ParticleField />

      {/* Trade Modal */}
      {tradeTarget && (
        <TradeModal
          quote={tradeTarget}
          cashBalance={portfolio?.cashBalance ?? 0}
          currentHolding={
            tradeTarget
              ? (() => {
                  const h = holdingMap.get(tradeTarget.symbol);
                  return h ? { quantity: h.quantity, avgPrice: h.avg_price } : null;
                })()
              : null
          }
          onClose={() => setTradeTarget(null)}
          onTradeComplete={handleTradeComplete}
        />
      )}

      {/* Live Ticker Tape */}
      <div className="relative z-20">
        <MarketTicker items={tickerItems} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto p-4 sm:p-6 space-y-6 pb-24">
        {/* ── Header ─────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Zap size={14} className="text-secondary" />
              <span className="text-[10px] font-sans text-secondary uppercase tracking-widest">Live Market &bull; Virtual Trading</span>
            </div>
            <GlowText as="h1" color="magenta" className="text-3xl sm:text-4xl font-heading font-black tracking-tight">
              Invest &amp; Trade
            </GlowText>
          </div>
          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border/40 text-muted hover:text-foreground hover:border-secondary/30 transition-all text-xs font-sans font-bold cursor-pointer"
          >
            <RefreshCcw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* ── Top Movers Strip ──────────────────────────── */}
        {topMovers.length > 0 && (
          <div className="flex items-center gap-3 overflow-x-auto pb-1">
            <span className="text-[10px] font-sans text-muted uppercase tracking-wider shrink-0">Top Movers</span>
            {topMovers.map((m) => (
              <div key={m.symbol} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface/30 border border-border/30 shrink-0">
                <span className="text-xs font-heading font-bold text-foreground">{m.symbol}</span>
                <span className="text-xs font-sans text-foreground">${m.price.toFixed(2)}</span>
                <div className={`flex items-center gap-0.5 text-[10px] font-sans font-bold ${m.change >= 0 ? 'text-success' : 'text-danger'}`}>
                  {m.change >= 0 ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                  {Math.abs(m.changePercent).toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Portfolio Summary (Animated) ──────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <AnimatedStat icon={<Wallet size={14} />} label="Cash Balance" value={portfolio?.cashBalance ?? 0} color="text-primary" />
          <AnimatedStat icon={<BarChart3 size={14} />} label="Holdings Value" value={holdingsValue} color="text-secondary" />
          <AnimatedStat icon={<DollarSign size={14} />} label="Total Portfolio" value={portfolio?.totalValue ?? 0} color="text-gold" />
          <GlassCard className="!p-4 !rounded-xl">
            <div className="flex items-center gap-2 text-muted text-xs font-sans uppercase tracking-wider mb-1">
              {pnl >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              <span>P&amp;L</span>
            </div>
            <p className={`text-2xl font-heading font-bold ${pnl >= 0 ? 'text-success' : 'text-danger'}`}>
              {pnl >= 0 ? '+' : ''}{fmtUSD(pnl)}
            </p>
            <p className={`text-[10px] font-sans ${pnl >= 0 ? 'text-success' : 'text-danger'}`}>
              {pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%
            </p>
          </GlassCard>
        </div>

        {/* ── Search / Filter / Sort Bar ────────────────── */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
            <input
              type="text"
              placeholder="Search assets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-surface/40 border border-border/40 text-xs font-sans text-foreground placeholder:text-muted/50 outline-none focus:border-primary/40 transition-colors"
            />
          </div>

          <div className="flex rounded-xl bg-surface/30 border border-border/40 p-0.5">
            {(['all', 'stock', 'crypto'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-sans font-bold transition-all cursor-pointer uppercase ${
                  filterType === t ? 'bg-primary/15 text-primary border border-primary/20' : 'text-muted hover:text-foreground'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                const keys: SortKey[] = ['name', 'price', 'changePercent', 'change'];
                const idx = keys.indexOf(sortKey);
                setSortKey(keys[(idx + 1) % keys.length]);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface/30 border border-border/40 text-[10px] font-sans font-bold text-muted hover:text-foreground transition-all cursor-pointer"
            >
              <ArrowUpDown size={12} />
              {sortKey === 'name' ? 'Symbol' : sortKey === 'price' ? 'Price' : sortKey === 'changePercent' ? '% Change' : 'Change'}
            </button>
            <button
              onClick={() => setSortAsc(!sortAsc)}
              className="px-2 py-1.5 rounded-xl bg-surface/30 border border-border/40 text-[10px] font-sans font-bold text-muted hover:text-foreground transition-all cursor-pointer"
            >
              {sortAsc ? '↑' : '↓'}
            </button>
          </div>
        </div>

        {/* ── Market Prices ──────────────────────────────── */}
        <div>
          <h2 className="text-lg font-heading font-bold text-foreground mb-3 flex items-center gap-2">
            <Zap size={16} className="text-secondary" />
            Market Prices
            <span className="text-[10px] font-sans text-muted font-normal">({quotes.length} assets &bull; auto-refreshes every 5s)</span>
          </h2>

          {filteredQuotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted">
              <Search size={36} className="mb-2 opacity-30" />
              <p className="text-sm font-sans">No assets match your search</p>
              <button onClick={() => setSearchQuery('')} className="mt-2 text-[10px] font-sans text-primary hover:underline cursor-pointer">
                Clear search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {filteredQuotes.map((q) => {
                const isPositive = q.change >= 0;
                const holding = holdingMap.get(q.symbol);
                const sparkData = priceHistory[q.symbol] ?? [];
                const flash = flashMap[q.symbol];

                return (
                  <div
                    key={q.symbol}
                    className={`relative group rounded-2xl border border-border/40 bg-surface/40 p-4 transition-all duration-300 hover:border-secondary/30 hover:shadow-[0_0_20px_rgba(255,110,199,0.08)] ${
                      flash === 'up' ? 'flash-green' : flash === 'down' ? 'flash-red' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-[9px] font-sans text-muted uppercase tracking-wider">
                        {q.type === 'crypto' ? 'Crypto' : 'Stock'}
                      </span>
                      <Sparkline data={sparkData} width={48} height={18} positive={isPositive} />
                    </div>

                    <h3 className="text-lg font-heading font-bold text-foreground">{q.symbol}</h3>
                    <p className="text-[10px] font-sans text-muted truncate">{q.name}</p>

                    <p className={`text-xl font-heading font-bold text-foreground mt-2 ${flash ? 'animate-number-pulse' : ''}`}>
                      ${q.price.toFixed(2)}
                    </p>
                    <div className={`flex items-center gap-1 text-xs font-sans font-bold ${isPositive ? 'text-success' : 'text-danger'}`}>
                      {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                      {isPositive ? '+' : ''}{q.changePercent.toFixed(2)}%
                    </div>

                    {/* Volume bar */}
                    <div className="mt-2 flex items-center gap-1.5">
                      <div className="flex-1 h-1 rounded-full bg-surface-light/40 overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-primary/50 to-secondary/50 transition-all"
                          style={{ width: `${Math.min(100, (q.volume / 80000) * 100)}%` }} />
                      </div>
                      <span className="text-[8px] font-sans text-muted">{q.volume.toLocaleString()}</span>
                    </div>

                    {holding && (
                      <div className="mt-2 text-[10px] font-sans text-muted bg-surface/30 rounded-lg px-2 py-1 text-center border border-border/30">
                        {holding.quantity} shares &bull; ${(q.price * holding.quantity).toFixed(0)}
                      </div>
                    )}

                    <button
                      onClick={() => setTradeTarget(q)}
                      className="mt-3 w-full py-1.5 rounded-lg text-xs font-sans font-bold bg-secondary/10 text-secondary border border-secondary/20 hover:bg-secondary/20 transition-all cursor-pointer"
                    >
                      Trade
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Two-column: Chart + Holdings ───────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard className="!p-5 !rounded-xl">
            <h3 className="text-sm font-heading font-bold text-foreground mb-4 flex items-center gap-2">
              <BarChart3 size={16} className="text-primary" />
              Portfolio Allocation
            </h3>
            {chartData.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted">
                <Wallet size={36} className="mb-2 opacity-30" />
                <p className="text-sm font-sans">No holdings yet</p>
                <p className="text-[10px] font-sans opacity-60">Buy assets to see allocation</p>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="w-full sm:w-48 h-48 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={chartData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value">
                        {chartData.map((_, idx) => (
                          <Cell
                            key={idx}
                            fill={chartData[idx].name === 'Cash' ? '#22c55e44' : CHART_COLORS[idx % CHART_COLORS.length]}
                            stroke={chartData[idx].name === 'Cash' ? '#22c55e' : CHART_COLORS[idx % CHART_COLORS.length]}
                            strokeWidth={1}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: 'rgba(15,15,35,0.95)',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontFamily: 'ui-sans-serif,system-ui,sans-serif',
                          color: '#e0e0f0',
                        }}
                        formatter={(value: number) => [fmtUSD(value), 'Value']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex-1 space-y-1.5 w-full">
                  {chartData.map((d, idx) => {
                    const pct = portfolio?.totalValue ? ((d.value / portfolio.totalValue) * 100).toFixed(1) : '0';
                    const color = d.name === 'Cash' ? '#22c55e' : CHART_COLORS[idx % CHART_COLORS.length];
                    return (
                      <div key={d.name} className="flex items-center gap-2 text-xs font-sans">
                        <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: color }} />
                        <span className="text-muted flex-1">{d.name}</span>
                        <span className="text-foreground font-bold">{pct}%</span>
                        <span className="text-muted/60">{fmtUSD(d.value)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </GlassCard>

          <GlassCard className="!p-5 !rounded-xl">
            <h3 className="text-sm font-heading font-bold text-foreground mb-4 flex items-center gap-2">
              <Wallet size={16} className="text-secondary" />
              My Holdings
            </h3>
            {!portfolio || portfolio.holdings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted">
                <BarChart3 size={36} className="mb-2 opacity-30" />
                <p className="text-sm font-sans">No positions open</p>
                <p className="text-[10px] font-sans opacity-60">Start trading above</p>
              </div>
            ) : (
              <div className="space-y-2">
                {portfolio.holdings.map((h) => {
                  const q = quotes.find((qt) => qt.symbol === h.symbol);
                  const currentPrice = q?.price ?? 0;
                  const value = currentPrice * (h.quantity ?? 0);
                  const cost = (h.avg_price ?? 0) * (h.quantity ?? 0);
                  const gain = value - cost;
                  const gainPct = cost > 0 ? (gain / cost) * 100 : 0;

                  return (
                    <div key={h.id} className="flex items-center justify-between p-3 rounded-xl bg-surface/20 border border-border/40 hover:border-secondary/20 transition-all">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-heading font-bold text-foreground">{h.symbol}</span>
                          <span className="text-[9px] font-sans uppercase text-muted bg-surface/30 px-1.5 py-0.5 rounded">{h.asset_type}</span>
                        </div>
                        <p className="text-[10px] font-sans text-muted">{h.quantity} shares @ ${h.avg_price?.toFixed(2)} avg</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-heading font-bold text-foreground">{fmtUSD(value)}</p>
                        <p className={`text-[10px] font-sans font-bold ${gain >= 0 ? 'text-success' : 'text-danger'}`}>
                          {gain >= 0 ? '+' : ''}{fmtUSD(gain)} ({gainPct >= 0 ? '+' : ''}{gainPct.toFixed(1)}%)
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </GlassCard>
        </div>

        {/* ── Trade History ──────────────────────────────── */}
        <GlassCard className="!p-5 !rounded-xl">
          <h3 className="text-sm font-heading font-bold text-foreground mb-4 flex items-center gap-2">
            <Clock size={16} className="text-gold" />
            Trade History
          </h3>
          {!portfolio || portfolio.transactions.length === 0 ? (
            <div className="text-center py-8 text-muted font-sans text-sm">
              No transactions yet. Start trading in the Market Prices section above.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-sans">
                <thead>
                  <tr className="text-muted uppercase tracking-wider border-b border-border/40">
                    <th className="text-left pb-3 font-bold">Time</th>
                    <th className="text-left pb-3 font-bold">Symbol</th>
                    <th className="text-left pb-3 font-bold">Type</th>
                    <th className="text-right pb-3 font-bold">Side</th>
                    <th className="text-right pb-3 font-bold">Qty</th>
                    <th className="text-right pb-3 font-bold">Price</th>
                    <th className="text-right pb-3 font-bold">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolio.transactions.map((tx) => (
                    <tr key={tx.id} className="border-b border-border/20 hover:bg-surface/20 transition-colors">
                      <td className="py-2.5 text-muted">{fmtTime(tx.timestamp)}</td>
                      <td className="py-2.5 font-heading font-bold text-foreground">{tx.symbol}</td>
                      <td className="py-2.5 text-muted">{tx.asset_type === 'crypto' ? 'Crypto' : 'Stock'}</td>
                      <td className={`py-2.5 text-right font-bold ${tx.side === 'buy' ? 'text-success' : 'text-danger'}`}>
                        {tx.side.toUpperCase()}
                      </td>
                      <td className="py-2.5 text-right text-foreground">{tx.quantity}</td>
                      <td className="py-2.5 text-right text-foreground">${tx.price.toFixed(2)}</td>
                      <td className="py-2.5 text-right font-heading font-bold text-foreground">{fmtUSD(tx.quantity * tx.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>

        {/* ── CTA ────────────────────────────────────────── */}
        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <NeonButton variant="secondary" size="sm" onClick={() => navigate('/dashboard')}>
            &larr; Back to Dashboard
          </NeonButton>
          <NeonButton size="sm" onClick={() => navigate('/time-machine')}>
            Try Time Machine &rarr;
          </NeonButton>
        </div>
      </div>
    </div>
  );
}
