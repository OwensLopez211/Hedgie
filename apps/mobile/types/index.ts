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

export interface Position {
  symbol: string;
  qty: number;
  avg_entry_price: number;
  market_value: number;
  cost_basis: number;
  unrealized_pl: number;
  unrealized_plpc: number;
  current_price: number;
  change_today: number;
}

export interface AccountInfo {
  id: string;
  account_number: string;
  status: string;
  currency: string;
  buying_power: number;
  cash: number;
  portfolio_value: number;
  equity: number;
  trading_blocked: boolean;
}

export interface Order {
  id: string;
  symbol: string;
  qty: number;
  filled_qty: number;
  type: string;
  side: 'buy' | 'sell';
  status: string;
  created_at: string;
  filled_at: string | null;
  filled_avg_price: number | null;
}

// Market Data Types
export interface MarketAsset {
  symbol: string;
  name: string;
  exchange: string;
  tradable: boolean;
  shortable?: boolean;
  price: number;
  change: number;
  changePercent: number;
}

export interface AssetDetails {
  symbol: string;
  name: string;
  exchange: string;
  class: string;
  status: string;
  tradable: boolean;
  marginable: boolean;
  shortable: boolean;
  fractionable: boolean;
}

export interface Quote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  previousClose: number;
}

export interface Bar {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  trade_count: number;
  vwap: number;
}
