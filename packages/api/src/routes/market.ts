import { Router } from 'express';
import * as alpaca from '../services/alpaca/client';

const router = Router();

// Popular stocks to show on the main market screen
const POPULAR_SYMBOLS = [
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'META', 'TSLA', 'BRK.B',
  'JPM', 'V', 'JNJ', 'WMT', 'PG', 'MA', 'HD', 'DIS', 'NFLX', 'AMD'
];

// GET /api/market/assets - List popular assets with quotes
router.get('/assets', async (req, res) => {
  try {
    const quotes = await alpaca.getMultipleQuotes(POPULAR_SYMBOLS);

    const assets = await Promise.all(
      POPULAR_SYMBOLS.map(async (symbol) => {
        try {
          const asset = await alpaca.getAssetDetails(symbol);
          const quote = quotes.get(symbol);

          return {
            symbol: asset.symbol,
            name: asset.name,
            exchange: asset.exchange,
            tradable: asset.tradable,
            shortable: asset.shortable,
            price: quote?.price || 0,
            change: quote?.change || 0,
            changePercent: quote?.changePercent || 0
          };
        } catch {
          return null;
        }
      })
    );

    res.json({
      success: true,
      data: assets.filter(a => a !== null)
    });
  } catch (error: any) {
    console.error('Error fetching market assets:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/market/assets/:symbol - Asset details
router.get('/assets/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const asset = await alpaca.getAssetDetails(symbol.toUpperCase());

    res.json({
      success: true,
      data: {
        symbol: asset.symbol,
        name: asset.name,
        exchange: asset.exchange,
        class: asset.class,
        status: asset.status,
        tradable: asset.tradable,
        marginable: asset.marginable,
        shortable: asset.shortable,
        fractionable: asset.fractionable
      }
    });
  } catch (error: any) {
    console.error('Error fetching asset:', error);
    res.status(404).json({ success: false, error: 'Asset not found' });
  }
});

// GET /api/market/assets/:symbol/quote - Current quote
router.get('/assets/:symbol/quote', async (req, res) => {
  try {
    const { symbol } = req.params;
    const quote = await alpaca.getQuote(symbol.toUpperCase());

    if (!quote) {
      // Market data not available - return empty quote
      res.json({
        success: true,
        data: {
          symbol: symbol.toUpperCase(),
          price: 0,
          change: 0,
          changePercent: 0,
          open: 0,
          high: 0,
          low: 0,
          volume: 0,
          previousClose: 0
        }
      });
      return;
    }

    res.json({
      success: true,
      data: quote
    });
  } catch (error: any) {
    console.error('Error fetching quote:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/market/assets/:symbol/bars - Historical bars for charts
router.get('/assets/:symbol/bars', async (req, res) => {
  try {
    const { symbol } = req.params;
    const timeframe = (req.query.timeframe as '1D' | '1W' | '1M' | '3M' | '1Y') || '1D';

    const bars = await alpaca.getBars(symbol.toUpperCase(), timeframe);

    res.json({
      success: true,
      data: bars
    });
  } catch (error: any) {
    console.error('Error fetching bars:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/market/search - Search assets
router.get('/search', async (req, res) => {
  try {
    const query = (req.query.q as string) || '';

    if (query.length < 1) {
      return res.json({ success: true, data: [] });
    }

    const assets = await alpaca.searchAssets(query);

    // Get quotes for search results
    const symbols = assets.map(a => a.symbol);
    const quotes = symbols.length > 0 ? await alpaca.getMultipleQuotes(symbols) : new Map();

    const results = assets.map(asset => {
      const quote = quotes.get(asset.symbol);
      return {
        symbol: asset.symbol,
        name: asset.name,
        exchange: asset.exchange,
        tradable: asset.tradable,
        price: quote?.price || 0,
        change: quote?.change || 0,
        changePercent: quote?.changePercent || 0
      };
    });

    res.json({
      success: true,
      data: results
    });
  } catch (error: any) {
    console.error('Error searching assets:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
