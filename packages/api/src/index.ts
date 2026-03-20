import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables from root
dotenv.config({ path: '../../.env' });

import portfoliosRouter from './routes/portfolios';
import tradingRouter from './routes/trading';
import marketRouter from './routes/market';
import userTradingRouter from './routes/userTrading';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/portfolios', portfoliosRouter);
app.use('/api/trading', tradingRouter);
app.use('/api/market', marketRouter);
app.use('/api/user-trading', userTradingRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Not found' });
});

// Error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Hedgie API running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
