import { Router } from 'express';
import * as userTradingDb from '../db/userTrading';
import * as alpaca from '../services/alpaca/client';

const router = Router();

// Middleware to extract user ID from header (in production, use proper auth)
const getUserId = (req: any): string => {
  const userId = req.headers['x-user-id'] as string;
  if (!userId) {
    throw new Error('User ID required');
  }
  return userId;
};

// GET /api/user-trading/account - Get user account summary
router.get('/account', async (req, res) => {
  try {
    const userId = getUserId(req);
    const summary = await userTradingDb.getUserAccountSummary(userId);

    // Calculate portfolio value with current prices if available
    let portfolioValue = summary.cash;
    const positionsWithPrices = await Promise.all(
      summary.positions.map(async (position) => {
        let currentPrice = position.avg_entry_price; // Default to avg price
        let marketValue = position.quantity * currentPrice;
        let unrealizedPl = 0;
        let unrealizedPlpc = 0;

        try {
          // Try to get current price from Alpaca
          const quote = await alpaca.getQuote(position.symbol);
          if (quote && quote.price > 0) {
            currentPrice = quote.price;
            marketValue = position.quantity * currentPrice;
            unrealizedPl = marketValue - position.cost_basis;
            unrealizedPlpc = position.cost_basis > 0 ? unrealizedPl / position.cost_basis : 0;
          }
        } catch {
          // Use cost basis if market data unavailable
          marketValue = position.cost_basis;
        }

        portfolioValue += marketValue;

        return {
          symbol: position.symbol,
          qty: position.quantity,
          avg_entry_price: position.avg_entry_price,
          cost_basis: position.cost_basis,
          current_price: currentPrice,
          market_value: marketValue,
          unrealized_pl: unrealizedPl,
          unrealized_plpc: unrealizedPlpc,
          change_today: 0, // Would need to track this separately
        };
      })
    );

    res.json({
      success: true,
      data: {
        id: userId,
        cash: summary.cash,
        buying_power: summary.cash, // For paper trading, buying power = cash
        portfolio_value: portfolioValue,
        equity: portfolioValue,
        positions: positionsWithPrices,
      },
    });
  } catch (error: any) {
    console.error('Error fetching user account:', error);
    res.status(error.message === 'User ID required' ? 401 : 500).json({
      success: false,
      error: error.message,
    });
  }
});

// GET /api/user-trading/positions - Get user positions
router.get('/positions', async (req, res) => {
  try {
    const userId = getUserId(req);
    const positions = await userTradingDb.getUserPositions(userId);

    // Enrich with current prices
    const enrichedPositions = await Promise.all(
      positions.map(async (position) => {
        let currentPrice = position.avg_entry_price;
        let changeToday = 0;

        try {
          const quote = await alpaca.getQuote(position.symbol);
          if (quote && quote.price > 0) {
            currentPrice = quote.price;
            changeToday = quote.changePercent / 100;
          }
        } catch {
          // Use avg price if market data unavailable
        }

        const marketValue = position.quantity * currentPrice;
        const unrealizedPl = marketValue - position.cost_basis;
        const unrealizedPlpc = position.cost_basis > 0 ? unrealizedPl / position.cost_basis : 0;

        return {
          symbol: position.symbol,
          qty: position.quantity,
          avg_entry_price: position.avg_entry_price,
          cost_basis: position.cost_basis,
          current_price: currentPrice,
          market_value: marketValue,
          unrealized_pl: unrealizedPl,
          unrealized_plpc: unrealizedPlpc,
          change_today: changeToday,
        };
      })
    );

    res.json({
      success: true,
      data: enrichedPositions,
    });
  } catch (error: any) {
    console.error('Error fetching positions:', error);
    res.status(error.message === 'User ID required' ? 401 : 500).json({
      success: false,
      error: error.message,
    });
  }
});

// GET /api/user-trading/orders - Get user orders
router.get('/orders', async (req, res) => {
  try {
    const userId = getUserId(req);
    const status = req.query.status as 'open' | 'closed' | 'all' | undefined;
    const orders = await userTradingDb.getUserOrders(userId, status || 'all');

    const formattedOrders = orders.map((order) => ({
      id: order.id,
      symbol: order.symbol,
      qty: order.quantity,
      filled_qty: order.filled_quantity,
      type: order.order_type,
      side: order.side,
      status: order.status,
      limit_price: order.limit_price,
      filled_avg_price: order.filled_avg_price,
      created_at: order.created_at,
      filled_at: order.filled_at,
    }));

    res.json({
      success: true,
      data: formattedOrders,
    });
  } catch (error: any) {
    console.error('Error fetching orders:', error);
    res.status(error.message === 'User ID required' ? 401 : 500).json({
      success: false,
      error: error.message,
    });
  }
});

// POST /api/user-trading/orders - Create and execute order
router.post('/orders', async (req, res) => {
  try {
    const userId = getUserId(req);
    const { symbol, qty, side, type, limit_price } = req.body;

    if (!symbol || !qty || !side || !type) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: symbol, qty, side, type',
      });
    }

    const quantity = parseFloat(qty);
    if (quantity <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Quantity must be positive',
      });
    }

    // Get current price for market orders
    let executionPrice: number;

    if (type === 'market') {
      try {
        const quote = await alpaca.getQuote(symbol);
        if (quote && quote.price > 0) {
          // Use ask for buy, bid for sell (approximate with price +/- 0.1%)
          executionPrice = side === 'buy'
            ? quote.price * 1.001
            : quote.price * 0.999;
        } else {
          return res.status(400).json({
            success: false,
            error: 'Unable to get current price for this symbol',
          });
        }
      } catch {
        return res.status(400).json({
          success: false,
          error: 'Market data unavailable. Cannot execute market order.',
        });
      }
    } else {
      // Limit order
      executionPrice = parseFloat(limit_price);
      if (!executionPrice || executionPrice <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Limit price required for limit orders',
        });
      }
    }

    // Ensure user exists
    await userTradingDb.getOrCreateUser(userId);

    let result;
    if (side === 'buy') {
      result = await userTradingDb.executeBuyOrder(userId, symbol, quantity, executionPrice);
    } else {
      result = await userTradingDb.executeSellOrder(userId, symbol, quantity, executionPrice);
    }

    res.json({
      success: true,
      data: {
        id: result.order.id,
        symbol: result.order.symbol,
        qty: result.order.quantity,
        filled_qty: result.order.filled_quantity,
        type: result.order.order_type,
        side: result.order.side,
        status: result.order.status,
        filled_avg_price: result.order.filled_avg_price,
        created_at: result.order.created_at,
        filled_at: result.order.filled_at,
      },
    });
  } catch (error: any) {
    console.error('Error creating order:', error);

    const statusCode =
      error.message === 'User ID required' ? 401 :
      error.message === 'Insufficient funds' ? 400 :
      error.message === 'Insufficient shares' ? 400 :
      500;

    res.status(statusCode).json({
      success: false,
      error: error.message,
    });
  }
});

// DELETE /api/user-trading/orders/:id - Cancel order (only pending orders)
router.delete('/orders/:id', async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    const order = await userTradingDb.getOrder(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
      });
    }

    if (order.user_id !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to cancel this order',
      });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({
        success: false,
        error: 'Only pending orders can be cancelled',
      });
    }

    await userTradingDb.updateOrderStatus(id, 'cancelled');

    res.json({
      success: true,
      data: { message: 'Order cancelled' },
    });
  } catch (error: any) {
    console.error('Error cancelling order:', error);
    res.status(error.message === 'User ID required' ? 401 : 500).json({
      success: false,
      error: error.message,
    });
  }
});

// GET /api/user-trading/market-status - Get market status
router.get('/market-status', async (req, res) => {
  try {
    const isOpen = await alpaca.isMarketOpen();
    res.json({
      success: true,
      data: { is_open: isOpen },
    });
  } catch (error: any) {
    console.error('Error fetching market status:', error);
    // Default to closed if we can't check
    res.json({
      success: true,
      data: { is_open: false },
    });
  }
});

// POST /api/user-trading/reset - Reset user account to default balance
router.post('/reset', async (req, res) => {
  try {
    const userId = getUserId(req);

    // Delete all positions
    const positions = await userTradingDb.getUserPositions(userId);
    for (const position of positions) {
      await userTradingDb.deletePosition(userId, position.symbol);
    }

    // Reset balance to default
    await userTradingDb.updateUserBalance(userId, 100000);

    res.json({
      success: true,
      data: { message: 'Account reset to $100,000' },
    });
  } catch (error: any) {
    console.error('Error resetting account:', error);
    res.status(error.message === 'User ID required' ? 401 : 500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
