import express from 'express';
import protect from '../middleware/protect.js';
import { getDashboardStats } from '../controllers/dashboardController.js';

const router = express.Router();

router.use(protect);

// Dashboard Stats
router.get('/', getDashboardStats);

export default router;