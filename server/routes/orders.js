import express from 'express';

import protect from '../middleware/protect.js';
import {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  assignWorker,
  markSubmitted,
  updateOrder,
} from '../controllers/orderController.js';

const router = express.Router();

router.use(protect);

// Get All Orders
// GET /api/orders
router.get('/', getAllOrders);

// Get Single Order
// GET /api/orders/:id
router.get('/:id', getOrderById);

// Create Order
// POST /api/orders
router.post('/', createOrder);

// Update Order Status
// PUT /api/orders/:id/status
router.put('/:id/status', updateOrderStatus);

// Assign Worker to Order
// PUT /api/orders/:id/assign
router.put('/:id/assign', assignWorker);

// Mark Worker Submission as Done
// PUT /api/orders/:id/markSubmitted
router.put('/:id/markSubmitted', markSubmitted);

// Update Order Details
// PUT /api/orders/:id
router.put('/:id', updateOrder);

export default router;