import express from 'express';
import { body } from 'express-validator';

import protect from '../middleware/protect.js';
import {
  getAllWorkers,
  getWorkerById,
  createWorker,
  updateWorker,
  toggleWorkerStatus,
} from '../controllers/workerController.js';

const router = express.Router();

router.use(protect);

// Get All Workers
router.get('/', getAllWorkers);

// Get Single Worker
router.get('/:id', getWorkerById);

// Create Worker
router.post(
  '/',
  [
    body('name', 'Worker name is required')
      .not()
      .isEmpty(),
  ],
  createWorker
);

// Update Worker
router.put('/:id', updateWorker);

// Toggle Worker Active Status
router.put('/:id/toggle', toggleWorkerStatus);

export default router;