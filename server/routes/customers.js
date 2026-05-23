import express from 'express';
import { body } from 'express-validator';

import protect from '../middleware/protect.js';
import {
  searchCustomers,
  getAllCustomers,
  createCustomer,
  getCustomerById,
  getCustomerOrders,
  updateCustomer,
  deleteCustomer,
} from '../controllers/customerController.js';

const router = express.Router();

router.use(protect);

// Search Customers
// GET /api/customers/search?q=text
router.get('/search', searchCustomers);

// Get All Customers
// GET /api/customers
router.get('/', getAllCustomers);

// Create Customer
// POST /api/customers
router.post(
  '/',
  [
    body('name', 'Name is required').not().isEmpty(),
    body('phone', 'Phone is required').not().isEmpty(),
    body('email').optional().isEmail().withMessage('Invalid email format'),
  ],
  createCustomer
);

// Get Customer By ID
// GET /api/customers/:id
router.get('/:id', getCustomerById);

// Get Customer Orders
// GET /api/customers/:id/orders
router.get('/:id/orders', getCustomerOrders);

// Update Customer
// PUT /api/customers/:id
router.put('/:id', updateCustomer);

// Delete Customer
// DELETE /api/customers/:id
router.delete('/:id', deleteCustomer);

export default router;