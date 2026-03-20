-- Hedgie Initial Schema
-- Run this in Supabase SQL Editor

-- Gestores de fondos
CREATE TABLE IF NOT EXISTS managers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  fund_name TEXT,
  photo_url TEXT,
  bio TEXT,
  type TEXT CHECK (type IN ('hedge_fund', 'politician')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Holdings de cada gestor
CREATE TABLE IF NOT EXISTS holdings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  manager_id UUID REFERENCES managers(id) ON DELETE CASCADE,
  ticker TEXT NOT NULL,
  company_name TEXT,
  shares BIGINT,
  value_usd DECIMAL(15,2),
  weight_percent DECIMAL(5,2),
  filing_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Usuarios (linked to Supabase Auth)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  name TEXT,
  paper_balance DECIMAL(15,2) DEFAULT 10000.00,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Portafolios replicados por usuarios
CREATE TABLE IF NOT EXISTS user_portfolios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  manager_id UUID REFERENCES managers(id) ON DELETE CASCADE,
  invested_amount DECIMAL(15,2),
  auto_rebalance BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trades executed by users
CREATE TABLE IF NOT EXISTS user_trades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  portfolio_id UUID REFERENCES user_portfolios(id) ON DELETE SET NULL,
  ticker TEXT NOT NULL,
  side TEXT CHECK (side IN ('buy', 'sell')),
  qty INTEGER NOT NULL,
  price DECIMAL(15,2),
  alpaca_order_id TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_holdings_manager ON holdings(manager_id);
CREATE INDEX IF NOT EXISTS idx_holdings_ticker ON holdings(ticker);
CREATE INDEX IF NOT EXISTS idx_user_portfolios_user ON user_portfolios(user_id);
CREATE INDEX IF NOT EXISTS idx_user_trades_user ON user_trades(user_id);

-- Row Level Security (RLS) Policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_trades ENABLE ROW LEVEL SECURITY;

-- Users can only see their own data
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id);

-- User portfolios policies
CREATE POLICY "Users can view own portfolios"
  ON user_portfolios FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own portfolios"
  ON user_portfolios FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own portfolios"
  ON user_portfolios FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own portfolios"
  ON user_portfolios FOR DELETE
  USING (auth.uid() = user_id);

-- User trades policies
CREATE POLICY "Users can view own trades"
  ON user_trades FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own trades"
  ON user_trades FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Managers and holdings are public (read-only for everyone)
ALTER TABLE managers ENABLE ROW LEVEL SECURITY;
ALTER TABLE holdings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Managers are public"
  ON managers FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Holdings are public"
  ON holdings FOR SELECT
  TO authenticated, anon
  USING (true);

-- Service role can do everything (for backend)
-- These policies allow the service key to bypass RLS
CREATE POLICY "Service role full access managers"
  ON managers FOR ALL
  TO service_role
  USING (true);

CREATE POLICY "Service role full access holdings"
  ON holdings FOR ALL
  TO service_role
  USING (true);
