// Database types
export interface Manager {
  id: string;
  name: string;
  fund_name: string | null;
  photo_url: string | null;
  bio: string | null;
  type: 'hedge_fund' | 'politician';
  created_at: string;
}

export interface Holding {
  id: string;
  manager_id: string;
  ticker: string;
  company_name: string | null;
  shares: number;
  value_usd: number;
  weight_percent: number;
  filing_date: string;
  created_at: string;
}

export interface User {
  id: string;
  email: string | null;
  name: string | null;
  paper_balance: number;
  created_at: string;
}

export interface UserPortfolio {
  id: string;
  user_id: string;
  manager_id: string;
  invested_amount: number;
  auto_rebalance: boolean;
  created_at: string;
}

export interface UserPosition {
  id: string;
  user_id: string;
  symbol: string;
  quantity: number;
  avg_entry_price: number;
  cost_basis: number;
  created_at: string;
  updated_at: string;
}

export interface UserOrder {
  id: string;
  user_id: string;
  symbol: string;
  side: 'buy' | 'sell';
  order_type: 'market' | 'limit';
  quantity: number;
  limit_price: number | null;
  filled_quantity: number;
  filled_avg_price: number | null;
  status: 'pending' | 'filled' | 'partially_filled' | 'cancelled' | 'rejected';
  created_at: string;
  filled_at: string | null;
  cancelled_at: string | null;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
