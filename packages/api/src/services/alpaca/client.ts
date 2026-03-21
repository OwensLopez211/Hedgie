import Alpaca from '@alpacahq/alpaca-trade-api';
import dotenv from 'dotenv';
import { AlpacaAccount, AlpacaPosition, AlpacaOrder, CreateOrderRequest, AlpacaAsset, AlpacaBar } from './types';

dotenv.config({ path: '../../.env' });

const alpacaKey = process.env.ALPACA_API_KEY;
const alpacaSecret = process.env.ALPACA_SECRET_KEY;

if (!alpacaKey || !alpacaSecret) {
  console.warn('Warning: Alpaca credentials not configured. Trading operations will fail.');
}

const alpaca = new Alpaca({
  keyId: alpacaKey || '',
  secretKey: alpacaSecret || '',
  paper: true, // Always use paper trading
  usePolygon: false
});

// Direct API for market data (using IEX feed - free tier)
const DATA_API_URL = 'https://data.alpaca.markets/v2';

async function fetchMarketData<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${DATA_API_URL}${endpoint}`, {
    headers: {
      'APCA-API-KEY-ID': alpacaKey || '',
      'APCA-API-SECRET-KEY': alpacaSecret || '',
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: response.statusText })) as { message?: string };
    throw new Error(errorData.message || `API error: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function getAccount(): Promise<AlpacaAccount> {
  const account = await alpaca.getAccount();
  return account as unknown as AlpacaAccount;
}

export async function getPositions(): Promise<AlpacaPosition[]> {
  const positions = await alpaca.getPositions();
  return positions as unknown as AlpacaPosition[];
}

export async function getPosition(symbol: string): Promise<AlpacaPosition | null> {
  try {
    const position = await alpaca.getPosition(symbol);
    return position as unknown as AlpacaPosition;
  } catch (error: any) {
    if (error.statusCode === 404) return null;
    throw error;
  }
}

export async function getOrders(status: 'open' | 'closed' | 'all' = 'all'): Promise<AlpacaOrder[]> {
  const orders = await alpaca.getOrders({
    status,
    limit: 100,
    until: undefined,
    after: undefined,
    direction: undefined,
    nested: undefined,
    symbols: undefined
  } as any);
  return orders as unknown as AlpacaOrder[];
}

export async function createOrder(request: CreateOrderRequest): Promise<AlpacaOrder> {
  const order = await alpaca.createOrder({
    symbol: request.symbol,
    qty: request.qty,
    side: request.side,
    type: request.type,
    time_in_force: request.time_in_force,
    limit_price: request.limit_price
  });
  return order as unknown as AlpacaOrder;
}

export async function cancelOrder(orderId: string): Promise<void> {
  await alpaca.cancelOrder(orderId);
}

export async function cancelAllOrders(): Promise<void> {
  await alpaca.cancelAllOrders();
}

export async function getAsset(symbol: string): Promise<any> {
  return alpaca.getAsset(symbol);
}

export async function isMarketOpen(): Promise<boolean> {
  const clock = await alpaca.getClock();
  return clock.is_open;
}

// Market Data Functions

export async function getAssets(status: 'active' | 'inactive' = 'active'): Promise<AlpacaAsset[]> {
  const assets = await alpaca.getAssets({ status, asset_class: 'us_equity' });
  return assets as unknown as AlpacaAsset[];
}

export async function getAssetDetails(symbol: string): Promise<AlpacaAsset> {
  const asset = await alpaca.getAsset(symbol);
  return asset as unknown as AlpacaAsset;
}

export async function searchAssets(query: string): Promise<AlpacaAsset[]> {
  const allAssets = await getAssets('active');
  const q = query.toUpperCase();
  return allAssets
    .filter(a =>
      a.tradable &&
      (a.symbol.includes(q) || a.name.toUpperCase().includes(q))
    )
    .slice(0, 20);
}

interface SnapshotResponse {
  latestTrade?: { p: number; s: number; t: string };
  latestQuote?: { ap: number; as: number; bp: number; bs: number; t: string };
  dailyBar?: { o: number; h: number; l: number; c: number; v: number; t: string };
  prevDailyBar?: { o: number; h: number; l: number; c: number; v: number; t: string };
}

export async function getQuote(symbol: string): Promise<{
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  previousClose: number;
} | null> {
  try {
    const data = await fetchMarketData<{ [key: string]: SnapshotResponse }>(
      `/stocks/snapshots?symbols=${symbol}&feed=iex`
    );

    const snapshot = data[symbol] || {};

    const currentPrice = snapshot.latestTrade?.p || snapshot.dailyBar?.c || 0;
    const previousClose = snapshot.prevDailyBar?.c || currentPrice;
    const change = currentPrice - previousClose;
    const changePercent = previousClose > 0 ? (change / previousClose) * 100 : 0;

    return {
      symbol,
      price: currentPrice,
      change,
      changePercent,
      open: snapshot.dailyBar?.o || 0,
      high: snapshot.dailyBar?.h || 0,
      low: snapshot.dailyBar?.l || 0,
      volume: snapshot.dailyBar?.v || 0,
      previousClose
    };
  } catch (error) {
    console.warn(`Market data not available for ${symbol}:`, error);
    return null;
  }
}

export async function getMultipleQuotes(symbols: string[]): Promise<Map<string, {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}>> {
  const result = new Map();

  if (symbols.length === 0) return result;

  try {
    const data = await fetchMarketData<{ [key: string]: SnapshotResponse }>(
      `/stocks/snapshots?symbols=${symbols.join(',')}&feed=iex`
    );

    for (const [symbol, snapshot] of Object.entries(data)) {
      const currentPrice = snapshot.latestTrade?.p || snapshot.dailyBar?.c || 0;
      const previousClose = snapshot.prevDailyBar?.c || currentPrice;
      const change = currentPrice - previousClose;
      const changePercent = previousClose > 0 ? (change / previousClose) * 100 : 0;

      result.set(symbol, {
        symbol,
        price: currentPrice,
        change,
        changePercent
      });
    }
  } catch (error) {
    console.warn('Market data not available:', error);
    // Return empty map - prices will show as 0
  }

  return result;
}

interface BarsResponse {
  bars: Array<{
    t: string;
    o: number;
    h: number;
    l: number;
    c: number;
    v: number;
    n: number;
    vw: number;
  }>;
  next_page_token?: string;
}

export async function getBars(
  symbol: string,
  timeframe: '1D' | '1W' | '1M' | '3M' | '1Y'
): Promise<AlpacaBar[]> {
  const now = new Date();
  let start: Date;
  let alpacaTimeframe: string;

  switch (timeframe) {
    case '1D':
      start = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      alpacaTimeframe = '5Min';
      break;
    case '1W':
      start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      alpacaTimeframe = '1Hour';
      break;
    case '1M':
      start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      alpacaTimeframe = '1Day';
      break;
    case '3M':
      start = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      alpacaTimeframe = '1Day';
      break;
    case '1Y':
      start = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      alpacaTimeframe = '1Day';
      break;
    default:
      start = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      alpacaTimeframe = '5Min';
  }

  try {
    const data = await fetchMarketData<BarsResponse>(
      `/stocks/${symbol}/bars?timeframe=${alpacaTimeframe}&start=${start.toISOString()}&end=${now.toISOString()}&feed=iex&limit=1000`
    );

    return (data.bars || []).map(bar => ({
      timestamp: bar.t,
      open: bar.o,
      high: bar.h,
      low: bar.l,
      close: bar.c,
      volume: bar.v,
      trade_count: bar.n,
      vwap: bar.vw
    }));
  } catch (error) {
    console.warn(`Chart data not available for ${symbol}:`, error);
    return [];
  }
}
