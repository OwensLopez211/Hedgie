import { supabase } from './supabase';
import { User, UserPosition, UserOrder } from '../types';

const DEFAULT_PAPER_BALANCE = 100000;

// User functions
export async function getOrCreateUser(userId: string, email?: string, name?: string): Promise<User> {
  // Try to get existing user
  const { data: existingUser } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (existingUser) {
    return existingUser as User;
  }

  // Create new user with default paper balance
  const { data: newUser, error } = await supabase
    .from('users')
    .insert({
      id: userId,
      email,
      name,
      paper_balance: DEFAULT_PAPER_BALANCE,
    })
    .select()
    .single();

  if (error) throw error;
  return newUser as User;
}

export async function getUserBalance(userId: string): Promise<number> {
  const { data, error } = await supabase
    .from('users')
    .select('paper_balance')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return data?.paper_balance || 0;
}

export async function updateUserBalance(userId: string, newBalance: number): Promise<void> {
  const { error } = await supabase
    .from('users')
    .update({ paper_balance: newBalance })
    .eq('id', userId);

  if (error) throw error;
}

// Position functions
export async function getUserPositions(userId: string): Promise<UserPosition[]> {
  const { data, error } = await supabase
    .from('user_positions')
    .select('*')
    .eq('user_id', userId)
    .gt('quantity', 0)
    .order('symbol');

  if (error) throw error;
  return (data || []) as UserPosition[];
}

export async function getUserPosition(userId: string, symbol: string): Promise<UserPosition | null> {
  const { data, error } = await supabase
    .from('user_positions')
    .select('*')
    .eq('user_id', userId)
    .eq('symbol', symbol.toUpperCase())
    .single();

  if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows
  return data as UserPosition | null;
}

export async function upsertPosition(
  userId: string,
  symbol: string,
  quantity: number,
  avgEntryPrice: number,
  costBasis: number
): Promise<UserPosition> {
  const { data, error } = await supabase
    .from('user_positions')
    .upsert({
      user_id: userId,
      symbol: symbol.toUpperCase(),
      quantity,
      avg_entry_price: avgEntryPrice,
      cost_basis: costBasis,
    }, {
      onConflict: 'user_id,symbol',
    })
    .select()
    .single();

  if (error) throw error;
  return data as UserPosition;
}

export async function deletePosition(userId: string, symbol: string): Promise<void> {
  const { error } = await supabase
    .from('user_positions')
    .delete()
    .eq('user_id', userId)
    .eq('symbol', symbol.toUpperCase());

  if (error) throw error;
}

// Order functions
export async function createOrder(
  userId: string,
  symbol: string,
  side: 'buy' | 'sell',
  orderType: 'market' | 'limit',
  quantity: number,
  limitPrice?: number
): Promise<UserOrder> {
  const { data, error } = await supabase
    .from('user_orders')
    .insert({
      user_id: userId,
      symbol: symbol.toUpperCase(),
      side,
      order_type: orderType,
      quantity,
      limit_price: limitPrice || null,
      status: 'pending',
    })
    .select()
    .single();

  if (error) throw error;
  return data as UserOrder;
}

export async function updateOrderStatus(
  orderId: string,
  status: UserOrder['status'],
  filledQuantity?: number,
  filledAvgPrice?: number
): Promise<UserOrder> {
  const updates: any = { status };

  if (filledQuantity !== undefined) {
    updates.filled_quantity = filledQuantity;
  }
  if (filledAvgPrice !== undefined) {
    updates.filled_avg_price = filledAvgPrice;
  }
  if (status === 'filled' || status === 'partially_filled') {
    updates.filled_at = new Date().toISOString();
  }
  if (status === 'cancelled') {
    updates.cancelled_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from('user_orders')
    .update(updates)
    .eq('id', orderId)
    .select()
    .single();

  if (error) throw error;
  return data as UserOrder;
}

export async function getUserOrders(
  userId: string,
  status?: 'open' | 'closed' | 'all'
): Promise<UserOrder[]> {
  let query = supabase
    .from('user_orders')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(100);

  if (status === 'open') {
    query = query.in('status', ['pending', 'partially_filled']);
  } else if (status === 'closed') {
    query = query.in('status', ['filled', 'cancelled', 'rejected']);
  }

  const { data, error } = await query;

  if (error) throw error;
  return (data || []) as UserOrder[];
}

export async function getOrder(orderId: string): Promise<UserOrder | null> {
  const { data, error } = await supabase
    .from('user_orders')
    .select('*')
    .eq('id', orderId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data as UserOrder | null;
}

// Trading execution
export async function executeBuyOrder(
  userId: string,
  symbol: string,
  quantity: number,
  pricePerShare: number
): Promise<{ position: UserPosition; order: UserOrder }> {
  const totalCost = quantity * pricePerShare;
  const currentBalance = await getUserBalance(userId);

  if (currentBalance < totalCost) {
    throw new Error('Insufficient funds');
  }

  // Create the order
  const order = await createOrder(userId, symbol, 'buy', 'market', quantity);

  // Get existing position
  const existingPosition = await getUserPosition(userId, symbol);

  let newQuantity: number;
  let newAvgPrice: number;
  let newCostBasis: number;

  if (existingPosition && existingPosition.quantity > 0) {
    // Average down/up
    const totalShares = existingPosition.quantity + quantity;
    const totalCostBasis = existingPosition.cost_basis + totalCost;
    newQuantity = totalShares;
    newAvgPrice = totalCostBasis / totalShares;
    newCostBasis = totalCostBasis;
  } else {
    newQuantity = quantity;
    newAvgPrice = pricePerShare;
    newCostBasis = totalCost;
  }

  // Update position
  const position = await upsertPosition(userId, symbol, newQuantity, newAvgPrice, newCostBasis);

  // Update balance
  await updateUserBalance(userId, currentBalance - totalCost);

  // Mark order as filled
  await updateOrderStatus(order.id, 'filled', quantity, pricePerShare);

  return { position, order };
}

export async function executeSellOrder(
  userId: string,
  symbol: string,
  quantity: number,
  pricePerShare: number
): Promise<{ position: UserPosition | null; order: UserOrder; profit: number }> {
  const existingPosition = await getUserPosition(userId, symbol);

  if (!existingPosition || existingPosition.quantity < quantity) {
    throw new Error('Insufficient shares');
  }

  // Create the order
  const order = await createOrder(userId, symbol, 'sell', 'market', quantity);

  const totalProceeds = quantity * pricePerShare;
  const costBasisSold = (existingPosition.cost_basis / existingPosition.quantity) * quantity;
  const profit = totalProceeds - costBasisSold;

  const newQuantity = existingPosition.quantity - quantity;
  const currentBalance = await getUserBalance(userId);

  let position: UserPosition | null = null;

  if (newQuantity > 0) {
    const newCostBasis = existingPosition.cost_basis - costBasisSold;
    position = await upsertPosition(
      userId,
      symbol,
      newQuantity,
      existingPosition.avg_entry_price,
      newCostBasis
    );
  } else {
    // Position closed
    await deletePosition(userId, symbol);
  }

  // Update balance
  await updateUserBalance(userId, currentBalance + totalProceeds);

  // Mark order as filled
  await updateOrderStatus(order.id, 'filled', quantity, pricePerShare);

  return { position, order, profit };
}

// Account summary
export async function getUserAccountSummary(userId: string): Promise<{
  cash: number;
  positions: UserPosition[];
  totalEquity: number;
  totalCostBasis: number;
}> {
  const [cash, positions] = await Promise.all([
    getUserBalance(userId),
    getUserPositions(userId),
  ]);

  const totalCostBasis = positions.reduce((sum, p) => sum + p.cost_basis, 0);

  return {
    cash,
    positions,
    totalEquity: cash + totalCostBasis, // Note: This uses cost basis, not current market value
    totalCostBasis,
  };
}
