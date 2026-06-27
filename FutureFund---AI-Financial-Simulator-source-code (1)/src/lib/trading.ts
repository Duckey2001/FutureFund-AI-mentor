import { supabase } from './supabase';
import { getQuoteBySymbol } from './market';
import { isDemoMode, demoStore } from './demoStore';

// ── Types ──────────────────────────────────────────────────

export interface TradeResult {
  success: boolean;
  message: string;
  newCash: number;
  newTotalValue: number;
}

// ── Buy Asset ──────────────────────────────────────────────

export async function buyAsset(
  symbol: string,
  assetType: 'stock' | 'crypto',
  quantity: number,
): Promise<TradeResult> {
  if (quantity <= 0) {
    return { success: false, message: 'Quantity must be positive.', newCash: 0, newTotalValue: 0 };
  }

  const quote = getQuoteBySymbol(symbol);
  if (!quote) {
    return { success: false, message: `Unknown asset: ${symbol}`, newCash: 0, newTotalValue: 0 };
  }

  const cost = Math.round(quote.price * quantity * 100) / 100;

  // Demo mode
  if (isDemoMode()) {
    const port = demoStore.portfolio;

    if (port.cash_balance < cost) {
      return { success: false, message: `Insufficient funds. Need $${cost.toFixed(2)}, have $${port.cash_balance.toFixed(2)}`, newCash: 0, newTotalValue: 0 };
    }

    const existingIdx = port.holdings.findIndex((h) => h.symbol === symbol);
    if (existingIdx >= 0) {
      const h = port.holdings[existingIdx];
      const newQty = h.quantity + quantity;
      const newAvgPrice = ((h.avg_price * h.quantity) + cost) / newQty;
      port.holdings[existingIdx] = { ...h, quantity: newQty, avg_price: Math.round(newAvgPrice * 100) / 100 };
    } else {
      port.holdings.push({ symbol, asset_type: assetType, quantity, avg_price: quote.price });
    }

    port.cash_balance = Math.round((port.cash_balance - cost) * 100) / 100;
    const holdingsValue = port.holdings.reduce((sum, h) => {
      const q = getQuoteBySymbol(h.symbol);
      return sum + (q ? q.price * h.quantity : 0);
    }, 0);
    port.total_value = Math.round((port.cash_balance + holdingsValue) * 100) / 100;

    return { success: true, message: `Bought ${quantity} ${symbol} @ $${quote.price.toFixed(2)}`, newCash: port.cash_balance, newTotalValue: port.total_value };
  }

  // Real mode — use Supabase
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, message: 'Not authenticated.', newCash: 0, newTotalValue: 0 };

    const { data: port, error: portErr } = await supabase
      .from('portfolio')
      .select('id, cash_balance')
      .eq('user_id', user.id)
      .single();
    if (portErr || !port) {
      return { success: false, message: 'Portfolio not found.', newCash: 0, newTotalValue: 0 };
    }

    if (port.cash_balance < cost) {
      return { success: false, message: `Insufficient funds. Need $${cost.toFixed(2)}, have $${(port.cash_balance ?? 0).toFixed(2)}`, newCash: 0, newTotalValue: 0 };
    }

    const { data: existing, error: holdErr } = await supabase
      .from('holdings')
      .select('id, quantity, avg_price')
      .eq('portfolio_id', port.id)
      .eq('symbol', symbol)
      .single();

    if (existing && !holdErr) {
      const newQty = (existing.quantity ?? 0) + quantity;
      const newAvgPrice = ((existing.avg_price ?? 0) * (existing.quantity ?? 0) + cost) / newQty;
      await supabase.from('holdings').update({ quantity: newQty, avg_price: Math.round(newAvgPrice * 100) / 100 }).eq('id', existing.id);
    } else {
      await supabase.from('holdings').insert({ portfolio_id: port.id, symbol, asset_type: assetType, quantity, avg_price: quote.price });
    }

    await supabase.from('transactions').insert({ portfolio_id: port.id, symbol, asset_type: assetType, side: 'buy', quantity, price: quote.price });

    const newCash = Math.round(((port.cash_balance ?? 0) - cost) * 100) / 100;
    await supabase.from('portfolio').update({ cash_balance: newCash }).eq('id', port.id);

    const newTotalValue = await recalcTotalValue(port.id, user.id);

    return { success: true, message: `Bought ${quantity} ${symbol} @ $${quote.price.toFixed(2)}`, newCash, newTotalValue };
  } catch (err) {
    return { success: false, message: err instanceof Error ? err.message : 'Transaction failed', newCash: 0, newTotalValue: 0 };
  }
}

// ── Sell Asset ─────────────────────────────────────────────

export async function sellAsset(
  symbol: string,
  assetType: 'stock' | 'crypto',
  quantity: number,
): Promise<TradeResult> {
  if (quantity <= 0) {
    return { success: false, message: 'Quantity must be positive.', newCash: 0, newTotalValue: 0 };
  }

  const quote = getQuoteBySymbol(symbol);
  if (!quote) {
    return { success: false, message: `Unknown asset: ${symbol}`, newCash: 0, newTotalValue: 0 };
  }

  // Demo mode
  if (isDemoMode()) {
    const port = demoStore.portfolio;
    const existingIdx = port.holdings.findIndex((h) => h.symbol === symbol);

    if (existingIdx < 0) {
      return { success: false, message: `No holdings for ${symbol}`, newCash: 0, newTotalValue: 0 };
    }

    const holding = port.holdings[existingIdx];
    if (quantity > holding.quantity) {
      return { success: false, message: `Not enough shares. Have ${holding.quantity}, trying to sell ${quantity}`, newCash: 0, newTotalValue: 0 };
    }

    const proceeds = Math.round(quote.price * quantity * 100) / 100;
    const newQty = holding.quantity - quantity;

    if (newQty <= 0) {
      port.holdings.splice(existingIdx, 1);
    } else {
      port.holdings[existingIdx] = { ...holding, quantity: newQty };
    }

    port.cash_balance = Math.round((port.cash_balance + proceeds) * 100) / 100;
    const holdingsValue = port.holdings.reduce((sum, h) => {
      const q = getQuoteBySymbol(h.symbol);
      return sum + (q ? q.price * h.quantity : 0);
    }, 0);
    port.total_value = Math.round((port.cash_balance + holdingsValue) * 100) / 100;

    return { success: true, message: `Sold ${quantity} ${symbol} @ $${quote.price.toFixed(2)}`, newCash: port.cash_balance, newTotalValue: port.total_value };
  }

  // Real mode — use Supabase
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, message: 'Not authenticated.', newCash: 0, newTotalValue: 0 };

    const { data: port, error: portErr } = await supabase
      .from('portfolio')
      .select('id, cash_balance')
      .eq('user_id', user.id)
      .single();
    if (portErr || !port) {
      return { success: false, message: 'Portfolio not found.', newCash: 0, newTotalValue: 0 };
    }

    const { data: holding, error: holdErr } = await supabase
      .from('holdings')
      .select('id, quantity, avg_price')
      .eq('portfolio_id', port.id)
      .eq('symbol', symbol)
      .single();
    if (holdErr || !holding) {
      return { success: false, message: `No holdings for ${symbol}`, newCash: 0, newTotalValue: 0 };
    }

    const currentQty = holding.quantity ?? 0;
    if (quantity > currentQty) {
      return { success: false, message: `Not enough shares. Have ${currentQty}, trying to sell ${quantity}`, newCash: 0, newTotalValue: 0 };
    }

    const proceeds = Math.round(quote.price * quantity * 100) / 100;
    const newQty = currentQty - quantity;

    if (newQty <= 0) {
      await supabase.from('holdings').delete().eq('id', holding.id);
    } else {
      await supabase.from('holdings').update({ quantity: newQty }).eq('id', holding.id);
    }

    await supabase.from('transactions').insert({ portfolio_id: port.id, symbol, asset_type: assetType, side: 'sell', quantity, price: quote.price });

    const newCash = Math.round(((port.cash_balance ?? 0) + proceeds) * 100) / 100;
    await supabase.from('portfolio').update({ cash_balance: newCash }).eq('id', port.id);

    const newTotalValue = await recalcTotalValue(port.id, user.id);

    return { success: true, message: `Sold ${quantity} ${symbol} @ $${quote.price.toFixed(2)}`, newCash, newTotalValue };
  } catch (err) {
    return { success: false, message: err instanceof Error ? err.message : 'Transaction failed', newCash: 0, newTotalValue: 0 };
  }
}

// ── Recalculate Total Value ───────────────────────────────

async function recalcTotalValue(portfolioId: string, userId: string): Promise<number> {
  const { data: holdings, error } = await supabase
    .from('holdings')
    .select('symbol, asset_type, quantity')
    .eq('portfolio_id', portfolioId);
  if (error) return 0;

  let holdingsValue = 0;
  for (const h of holdings) {
    const quote = getQuoteBySymbol(h.symbol);
    if (quote) {
      holdingsValue += quote.price * (h.quantity ?? 0);
    }
  }

  const { data: port } = await supabase
    .from('portfolio')
    .select('cash_balance')
    .eq('id', portfolioId)
    .single();
  const cash = port?.cash_balance ?? 0;
  const total = Math.round((cash + holdingsValue) * 100) / 100;

  await supabase.from('portfolio').update({ total_value: total }).eq('id', portfolioId);
  return total;
}

// ── Fetch Portfolio Data ──────────────────────────────────

export interface HoldingRow {
  id: string;
  symbol: string;
  asset_type: 'stock' | 'crypto';
  quantity: number;
  avg_price: number;
}

export interface TransactionRow {
  id: string;
  symbol: string;
  asset_type: 'stock' | 'crypto';
  side: 'buy' | 'sell';
  quantity: number;
  price: number;
  timestamp: string;
}

export interface PortfolioData {
  portfolioId: string;
  cashBalance: number;
  totalValue: number;
  holdings: HoldingRow[];
  transactions: TransactionRow[];
}

export async function fetchPortfolioData(): Promise<PortfolioData | null> {
  // Demo mode
  if (isDemoMode()) {
    const port = demoStore.portfolio;
    return {
      portfolioId: 'demo-portfolio',
      cashBalance: port.cash_balance,
      totalValue: port.total_value,
      holdings: port.holdings.map((h, i) => ({
        id: `demo-h-${i}`,
        symbol: h.symbol,
        asset_type: h.asset_type,
        quantity: h.quantity,
        avg_price: h.avg_price,
      })),
      transactions: [],
    };
  }

  // Real mode — use Supabase
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: port, error: portErr } = await supabase
    .from('portfolio')
    .select('id, cash_balance, total_value')
    .eq('user_id', user.id)
    .single();
  if (portErr || !port) return null;

  const { data: holdings } = await supabase
    .from('holdings')
    .select('*')
    .eq('portfolio_id', port.id);

  const { data: txs } = await supabase
    .from('transactions')
    .select('*')
    .eq('portfolio_id', port.id)
    .order('timestamp', { ascending: false })
    .limit(20);

  return {
    portfolioId: port.id,
    cashBalance: port.cash_balance ?? 0,
    totalValue: port.total_value ?? 0,
    holdings: (holdings || []) as HoldingRow[],
    transactions: (txs || []) as TransactionRow[],
  };
}
