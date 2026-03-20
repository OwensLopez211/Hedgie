-- User Trading Tables Migration
-- Run this in Supabase SQL Editor

-- Ensure users table has paper_balance (may already exist)
ALTER TABLE users ADD COLUMN IF NOT EXISTS paper_balance DECIMAL(15,2) DEFAULT 100000.00;

-- User Positions Table
CREATE TABLE IF NOT EXISTS user_positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  symbol VARCHAR(10) NOT NULL,
  quantity DECIMAL(15,6) NOT NULL DEFAULT 0,
  avg_entry_price DECIMAL(15,4) NOT NULL DEFAULT 0,
  cost_basis DECIMAL(15,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, symbol)
);

-- User Orders Table
CREATE TABLE IF NOT EXISTS user_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  symbol VARCHAR(10) NOT NULL,
  side VARCHAR(4) NOT NULL CHECK (side IN ('buy', 'sell')),
  order_type VARCHAR(10) NOT NULL CHECK (order_type IN ('market', 'limit')),
  quantity DECIMAL(15,6) NOT NULL,
  limit_price DECIMAL(15,4),
  filled_quantity DECIMAL(15,6) DEFAULT 0,
  filled_avg_price DECIMAL(15,4),
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'filled', 'partially_filled', 'cancelled', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  filled_at TIMESTAMP WITH TIME ZONE,
  cancelled_at TIMESTAMP WITH TIME ZONE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_positions_user_id ON user_positions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_orders_user_id ON user_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_user_orders_status ON user_orders(status);

-- Enable RLS (Row Level Security)
ALTER TABLE user_positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_orders ENABLE ROW LEVEL SECURITY;

-- RLS Policies - Users can only see/modify their own data
CREATE POLICY "Users can view own positions" ON user_positions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own positions" ON user_positions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own positions" ON user_positions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own positions" ON user_positions
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own orders" ON user_orders
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own orders" ON user_orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own orders" ON user_orders
  FOR UPDATE USING (auth.uid() = user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for user_positions updated_at
DROP TRIGGER IF EXISTS update_user_positions_updated_at ON user_positions;
CREATE TRIGGER update_user_positions_updated_at
  BEFORE UPDATE ON user_positions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Service role policies (for backend API access with service key)
CREATE POLICY "Service role full access user_positions" ON user_positions
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role full access user_orders" ON user_orders
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Also add INSERT policy for users table (needed for profile creation)
-- Using DO block to create policy only if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can insert own profile' AND tablename = 'users'
  ) THEN
    CREATE POLICY "Users can insert own profile" ON users
      FOR INSERT
      WITH CHECK (auth.uid() = id);
  END IF;
END $$;

-- Service role full access to users
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Service role full access users' AND tablename = 'users'
  ) THEN
    CREATE POLICY "Service role full access users" ON users
      FOR ALL
      TO service_role
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;
