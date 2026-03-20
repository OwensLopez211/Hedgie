import { Router, Request, Response } from 'express';
import { getAllManagers, getManagerById, getHoldingsByManager } from '../db/portfolios';
import { ApiResponse, Manager, Holding } from '../types';

const router = Router();

// GET /api/portfolios - List all managers
router.get('/', async (req: Request, res: Response) => {
  try {
    const managers = await getAllManagers();
    const response: ApiResponse<Manager[]> = {
      success: true,
      data: managers
    };
    res.json(response);
  } catch (error) {
    console.error('Error fetching managers:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: 'Failed to fetch managers'
    };
    res.status(500).json(response);
  }
});

// GET /api/portfolios/:id - Get manager with holdings
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const manager = await getManagerById(id);

    if (!manager) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Manager not found'
      };
      return res.status(404).json(response);
    }

    const holdings = await getHoldingsByManager(id);

    const response: ApiResponse<{ manager: Manager; holdings: Holding[] }> = {
      success: true,
      data: { manager, holdings }
    };
    res.json(response);
  } catch (error) {
    console.error('Error fetching manager:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: 'Failed to fetch manager'
    };
    res.status(500).json(response);
  }
});

// GET /api/portfolios/:id/holdings - Get holdings only
router.get('/:id/holdings', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const holdings = await getHoldingsByManager(id);

    const response: ApiResponse<Holding[]> = {
      success: true,
      data: holdings
    };
    res.json(response);
  } catch (error) {
    console.error('Error fetching holdings:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: 'Failed to fetch holdings'
    };
    res.status(500).json(response);
  }
});

export default router;
