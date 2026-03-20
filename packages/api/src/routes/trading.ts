import { Router, Request, Response } from 'express';
import * as alpaca from '../services/alpaca/client';
import { CreateOrderRequest } from '../services/alpaca/types';
import { ApiResponse } from '../types';

const router = Router();

// GET /api/trading/account - Get account info
router.get('/account', async (req: Request, res: Response) => {
  try {
    const account = await alpaca.getAccount();
    res.json({
      success: true,
      data: {
        id: account.id,
        account_number: account.account_number,
        status: account.status,
        currency: account.currency,
        buying_power: parseFloat(account.buying_power),
        cash: parseFloat(account.cash),
        portfolio_value: parseFloat(account.portfolio_value),
        equity: parseFloat(account.equity),
        trading_blocked: account.trading_blocked
      }
    });
  } catch (error) {
    console.error('Error fetching account:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch account info'
    });
  }
});

// GET /api/trading/positions - Get all positions
router.get('/positions', async (req: Request, res: Response) => {
  try {
    const positions = await alpaca.getPositions();
    const formatted = positions.map(p => ({
      symbol: p.symbol,
      qty: parseFloat(p.qty),
      avg_entry_price: parseFloat(p.avg_entry_price),
      market_value: parseFloat(p.market_value),
      cost_basis: parseFloat(p.cost_basis),
      unrealized_pl: parseFloat(p.unrealized_pl),
      unrealized_plpc: parseFloat(p.unrealized_plpc),
      current_price: parseFloat(p.current_price),
      change_today: parseFloat(p.change_today)
    }));

    res.json({
      success: true,
      data: formatted
    });
  } catch (error) {
    console.error('Error fetching positions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch positions'
    });
  }
});

// GET /api/trading/orders - Get orders
router.get('/orders', async (req: Request, res: Response) => {
  try {
    const status = (req.query.status as 'open' | 'closed' | 'all') || 'all';
    const orders = await alpaca.getOrders(status);

    const formatted = orders.map(o => ({
      id: o.id,
      symbol: o.symbol,
      qty: parseFloat(o.qty),
      filled_qty: parseFloat(o.filled_qty),
      type: o.type,
      side: o.side,
      status: o.status,
      created_at: o.created_at,
      filled_at: o.filled_at,
      filled_avg_price: o.filled_avg_price ? parseFloat(o.filled_avg_price) : null
    }));

    res.json({
      success: true,
      data: formatted
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch orders'
    });
  }
});

// POST /api/trading/orders - Create order
router.post('/orders', async (req: Request, res: Response) => {
  try {
    const { symbol, qty, side, type, time_in_force, limit_price } = req.body;

    if (!symbol || !qty || !side || !type) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: symbol, qty, side, type'
      });
    }

    const orderRequest: CreateOrderRequest = {
      symbol: symbol.toUpperCase(),
      qty: Number(qty),
      side,
      type,
      time_in_force: time_in_force || 'day',
      limit_price: limit_price ? Number(limit_price) : undefined
    };

    const order = await alpaca.createOrder(orderRequest);

    res.json({
      success: true,
      data: {
        id: order.id,
        symbol: order.symbol,
        qty: parseFloat(order.qty),
        side: order.side,
        type: order.type,
        status: order.status,
        created_at: order.created_at
      }
    });
  } catch (error: any) {
    console.error('Error creating order:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create order'
    });
  }
});

// DELETE /api/trading/orders/:id - Cancel order
router.delete('/orders/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await alpaca.cancelOrder(id);

    res.json({
      success: true,
      data: { message: 'Order cancelled' }
    });
  } catch (error: any) {
    console.error('Error cancelling order:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to cancel order'
    });
  }
});

// GET /api/trading/market-status - Check if market is open
router.get('/market-status', async (req: Request, res: Response) => {
  try {
    const isOpen = await alpaca.isMarketOpen();
    res.json({
      success: true,
      data: { is_open: isOpen }
    });
  } catch (error) {
    console.error('Error checking market status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check market status'
    });
  }
});

export default router;
