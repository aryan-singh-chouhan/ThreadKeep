import express from 'express';
import { body } from 'express-validator';
import { login } from '../controllers/authController.js';

const router = express.Router();

// @route   POST /api/auth/login
// @desc    Authenticate admin & get token
// @access  Public
router.post(
  '/login',
  [
    body('username', 'Please include a valid username').exists(),
    body('password', 'Password is required').exists(),
  ],
  login
);

export default router;