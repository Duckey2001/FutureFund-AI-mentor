// ── Asset Catalogue ──────────────────────────────────────────

export interface MarketAsset {
  symbol: string;
  name: string;
  type: 'stock' | 'crypto';
  basePrice: number;
  sector?: string;
}

export interface MarketQuote {
  symbol: string;
  name: string;
  type: 'stock' | 'crypto';
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  volume: number;
}

// ── Seeded pseudo-random (deterministic per symbol) ──────────

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return hash;
}

/** Deterministic noise in [-1, 1] for a given symbol + seed offset */
function noise(symbol: string, offset = 0): number {
  const h = Math.abs(hashCode(symbol + offset.toString()));
  return ((h % 1000) / 500) - 1; // roughly -1..1
}

// ── Asset List ──────────────────────────────────────────────

export const ASSETS: MarketAsset[] = [
  // Stocks
  { symbol: 'AAPL',  name: 'Apple Inc.',              type: 'stock',  basePrice: 198,   sector: 'Technology' },
  { symbol: 'MSFT',  name: 'Microsoft Corporation',    type: 'stock',  basePrice: 425,   sector: 'Technology' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.',            type: 'stock',  basePrice: 175,   sector: 'Technology' },
  { symbol: 'AMZN',  name: 'Amazon.com Inc.',          type: 'stock',  basePrice: 198,   sector: 'Consumer' },
  { symbol: 'TSLA',  name: 'Tesla Inc.',               type: 'stock',  basePrice: 245,   sector: 'Automotive' },
  { symbol: 'NVDA',  name: 'NVIDIA Corporation',       type: 'stock',  basePrice: 880,   sector: 'Technology' },
  { symbol: 'JPM',   name: 'JPMorgan Chase & Co.',     type: 'stock',  basePrice: 198,   sector: 'Finance' },
  // Crypto
  { symbol: 'BTC',   name: 'Bitcoin',                  type: 'crypto', basePrice: 67_000,  sector: 'Crypto' },
  { symbol: 'ETH',   name: 'Ethereum',                 type: 'crypto', basePrice: 3_400,   sector: 'Crypto' },
  { symbol: 'SOL',   name: 'Solana',                   type: 'crypto', basePrice: 145,     sector: 'Crypto' },
];

// ── Quote Generation ───────────────────────────────────────

/**
 * Generate a simulated market quote for an asset.
 * Prices are deterministic within a session but vary per call
 * to emulate a live feed.
 */
export function getQuote(asset: MarketAsset, sessionTick = 0): MarketQuote {
  const n = noise(asset.symbol, sessionTick);
  const volatility = asset.type === 'crypto' ? 0.04 : 0.02; // 4% / 2%
  // drift slightly for "trend"
  const trend = noise(asset.symbol, 999) * 0.01;
  const factor = 1 + trend + n * volatility;
  const price = Math.round(asset.basePrice * factor * 100) / 100;

  // High/low simulated over the day
  const dayRange = price * (asset.type === 'crypto' ? 0.06 : 0.03);
  const high = Math.round((price + dayRange * Math.abs(noise(asset.symbol, 1))) * 100) / 100;
  const low = Math.round((price - dayRange * Math.abs(noise(asset.symbol, 2))) * 100) / 100;

  // Change from "open" (yesterday's close)
  const openNoise = noise(asset.symbol, 3) * volatility;
  const open = Math.round(price / (1 + openNoise) * 100) / 100;
  const change = Math.round((price - open) * 100) / 100;
  const changePercent = open > 0 ? Math.round((change / open) * 10000) / 100 : 0;
  const volume = Math.floor(Math.abs(noise(asset.symbol, sessionTick + 100)) * (asset.type === 'crypto' ? 50_000 : 10_000) + 1_000);

  return { symbol: asset.symbol, name: asset.name, type: asset.type, price, change, changePercent, high, low, volume };
}

/** Get quotes for all tracked assets */
export function getAllQuotes(sessionTick = 0): MarketQuote[] {
  return ASSETS.map((a) => getQuote(a, sessionTick));
}

/** Get a single quote by symbol */
export function getQuoteBySymbol(symbol: string, sessionTick = 0): MarketQuote | null {
  const asset = ASSETS.find((a) => a.symbol === symbol);
  if (!asset) return null;
  return getQuote(asset, sessionTick);
}

// ── Price History (for sparklines) ─────────────────────────

export function getPriceHistory(symbol: string, points = 24): { time: number; price: number }[] {
  const asset = ASSETS.find((a) => a.symbol === symbol);
  if (!asset) return [];
  const now = Date.now();
  const history: { time: number; price: number }[] = [];
  for (let i = points; i >= 0; i--) {
    const offset = i;
    const n = noise(symbol, 1000 + offset) * 0.03;
    const price = Math.round(asset.basePrice * (1 + n) * 100) / 100;
    history.push({ time: now - (points - i) * 3600_000, price });
  }
  return history;
}
