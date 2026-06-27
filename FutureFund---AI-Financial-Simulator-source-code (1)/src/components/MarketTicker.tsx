import { useMemo } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface TickerItem {
  symbol: string;
  price: number;
  changePercent: number;
  positive: boolean;
}

interface MarketTickerProps {
  items: TickerItem[];
}

export default function MarketTicker({ items }: MarketTickerProps) {
  const tickerContent = useMemo(() => {
    // Duplicate items for seamless loop
    return [...items, ...items, ...items];
  }, [items]);

  if (items.length === 0) return null;

  return (
    <div className="relative w-full overflow-hidden bg-surface/60 border-y border-border/30 backdrop-blur-md">
      {/* Gradient fade edges */}
      <div className="absolute left-0 top-0 bottom-0 w-12 z-10 bg-gradient-to-r from-background to-transparent pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-12 z-10 bg-gradient-to-l from-background to-transparent pointer-events-none" />

      <div className="flex ticker-scroll">
        {tickerContent.map((item, i) => (
          <div
            key={`${item.symbol}-${i}`}
            className="flex items-center gap-2 px-4 py-2 whitespace-nowrap border-r border-border/20"
          >
            <span className="text-xs font-heading font-bold text-foreground">{item.symbol}</span>
            <span className="text-xs font-sans text-foreground">${item.price.toFixed(2)}</span>
            <div className={`flex items-center gap-0.5 text-[10px] font-sans font-bold ${item.positive ? 'text-success' : 'text-danger'}`}>
              {item.positive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
              {item.positive ? '+' : ''}{item.changePercent.toFixed(2)}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
