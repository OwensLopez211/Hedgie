import Constants from 'expo-constants';
import type { Manager, Holding, Position, AccountInfo, Order, MarketAsset, AssetDetails, Quote, Bar } from '@/types';

// API base URL - defaults to localhost for development
const API_URL = Constants.expoConfig?.extra?.apiUrl || 'http://localhost:3000';

// User ID for authenticated requests
let currentUserId: string | null = null;

export function setCurrentUserId(userId: string | null) {
  currentUserId = userId;
}

export function getCurrentUserId(): string | null {
  return currentUserId;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string>),
  };

  // Add user ID header if available
  if (currentUserId) {
    headers['X-User-Id'] = currentUserId;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const json: ApiResponse<T> = await response.json();

  if (!json.success) {
    throw new Error(json.error || 'API request failed');
  }

  return json.data as T;
}

// Portfolio API
async function getManagers(): Promise<Manager[]> {
  return fetchApi<Manager[]>('/api/portfolios');
}

async function getManagerWithHoldings(id: string): Promise<{ manager: Manager; holdings: Holding[] }> {
  return fetchApi<{ manager: Manager; holdings: Holding[] }>(`/api/portfolios/${id}`);
}

async function getHoldings(managerId: string): Promise<Holding[]> {
  return fetchApi<Holding[]>(`/api/portfolios/${managerId}/holdings`);
}

// User Trading API (per-user paper trading)
async function getAccount(): Promise<AccountInfo> {
  if (!currentUserId) {
    // Return demo account if not logged in
    return {
      id: 'demo',
      account_number: 'DEMO',
      status: 'ACTIVE',
      currency: 'USD',
      buying_power: 100000,
      cash: 100000,
      portfolio_value: 100000,
      equity: 100000,
      trading_blocked: false,
    };
  }
  return fetchApi<AccountInfo>('/api/user-trading/account');
}

async function getPositions(): Promise<Position[]> {
  if (!currentUserId) {
    return []; // No positions for demo/guest
  }
  return fetchApi<Position[]>('/api/user-trading/positions');
}

async function getOrders(status?: 'open' | 'closed' | 'all'): Promise<Order[]> {
  if (!currentUserId) {
    return []; // No orders for demo/guest
  }
  const query = status ? `?status=${status}` : '';
  return fetchApi<Order[]>(`/api/user-trading/orders${query}`);
}

async function createOrder(order: {
  symbol: string;
  qty: number;
  side: 'buy' | 'sell';
  type: 'market' | 'limit';
  time_in_force?: 'day' | 'gtc';
  limit_price?: number;
}): Promise<Order> {
  if (!currentUserId) {
    throw new Error('Please log in to trade');
  }
  return fetchApi<Order>('/api/user-trading/orders', {
    method: 'POST',
    body: JSON.stringify(order),
  });
}

async function cancelOrder(orderId: string): Promise<void> {
  if (!currentUserId) {
    throw new Error('Please log in to manage orders');
  }
  await fetchApi(`/api/user-trading/orders/${orderId}`, {
    method: 'DELETE',
  });
}

async function isMarketOpen(): Promise<boolean> {
  const result = await fetchApi<{ is_open: boolean }>('/api/user-trading/market-status');
  return result.is_open;
}

async function resetAccount(): Promise<void> {
  if (!currentUserId) {
    throw new Error('Please log in to reset account');
  }
  await fetchApi('/api/user-trading/reset', {
    method: 'POST',
  });
}

// Market API
async function getMarketAssets(): Promise<MarketAsset[]> {
  return fetchApi<MarketAsset[]>('/api/market/assets');
}

async function getAssetDetails(symbol: string): Promise<AssetDetails> {
  return fetchApi<AssetDetails>(`/api/market/assets/${symbol}`);
}

async function getQuote(symbol: string): Promise<Quote> {
  return fetchApi<Quote>(`/api/market/assets/${symbol}/quote`);
}

async function getBars(symbol: string, timeframe: '1D' | '1W' | '1M' | '3M' | '1Y' = '1D'): Promise<Bar[]> {
  return fetchApi<Bar[]>(`/api/market/assets/${symbol}/bars?timeframe=${timeframe}`);
}

async function searchAssets(query: string): Promise<MarketAsset[]> {
  return fetchApi<MarketAsset[]>(`/api/market/search?q=${encodeURIComponent(query)}`);
}

export const api = {
  // Auth helpers
  setCurrentUserId,
  getCurrentUserId,
  // Portfolio API
  getManagers,
  getManagerWithHoldings,
  getHoldings,
  // User Trading API
  getAccount,
  getPositions,
  getOrders,
  createOrder,
  cancelOrder,
  isMarketOpen,
  resetAccount,
  // Market API
  getMarketAssets,
  getAssetDetails,
  getQuote,
  getBars,
  searchAssets,
};

export type { Manager, Holding, Position, AccountInfo, Order, MarketAsset, AssetDetails, Quote, Bar };
