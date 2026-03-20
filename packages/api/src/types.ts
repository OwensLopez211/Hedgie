// API Response type
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Manager and Portfolio types
export interface Manager {
  id: string;
  name: string;
  fund_name?: string;
  photo_url?: string;
  bio?: string;
  type?: 'hedge_fund' | 'politician';
  created_at?: string;
}

export interface Holding {
  id: string;
  manager_id: string;
  ticker: string;
  company_name?: string;
  shares?: number;
  value_usd?: number;
  weight_percent?: number;
  filing_date?: string;
  created_at?: string;
}

// User types for paper trading

export interface User {
  id: string;
  email?: string;
  name?: string;
  paper_balance: number;
  created_at?: string;
  updated_at?: string;
}

export interface UserPosition {
  id: string;
  user_id: string;
  symbol: string;
  quantity: number;
  avg_entry_price: number;
  cost_basis: number;
  created_at?: string;
  updated_at?: string;
}

export interface UserOrder {
  id: string;
  user_id: string;
  symbol: string;
  side: 'buy' | 'sell';
  order_type: 'market' | 'limit';
  quantity: number;
  limit_price?: number;
  filled_quantity: number;
  filled_avg_price?: number;
  status: 'pending' | 'filled' | 'partially_filled' | 'cancelled' | 'rejected';
  created_at: string;
  filled_at?: string;
  cancelled_at?: string;
}
