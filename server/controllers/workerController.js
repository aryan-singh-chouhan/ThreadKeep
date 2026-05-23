import { validationResult } from 'express-validator';
import Worker from '../models/Worker.js';
import Order from '../models/Order.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';

// @desc    Get All Workers
// @route   GET /api/workers
// @access  Private
export const getAllWorkers = asyncHandler(async (req, res) => {
  const workers = await Worker.find({ isActive: true })
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, data: workers });
});

// @desc    Get Worker By ID
// @route   GET /api/workers/:id
// @access  Private
export const getWorkerById = asyncHandler(async (req, res) => {
  const worker = await Worker.findById(req.params.id).lean();

  if (!worker) {
    throw new AppError('Worker not found', 404);
  }

  const assignedOrders = await Order.find({ workerId: worker._id })
    .populate('customerId', 'name phone')
    .populate('workerId', 'name phone speciality')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, data: { worker, assignedOrders } });
});

// @desc    Create Worker
// @route   POST /api/workers
// @access  Private
export const createWorker = asyncHandler(async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    throw new AppError(errors.array()[0].msg, 400);
  }

  const { name, phone, speciality } = req.body;

  const worker = new Worker({ name, phone, speciality });
  await worker.save();

  res.status(201).json({ success: true, data: worker });
});

// @desc    Update Worker
// @route   PUT /api/workers/:id
// @access  Private
export const updateWorker = asyncHandler(async (req, res) => {
  const worker = await Worker.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!worker) {
    throw new AppError('Worker not found', 404);
  }

  res.json({ success: true, data: worker });
});

// @desc    Toggle Worker Status
// @route   PUT /api/workers/:id/toggle
// @access  Private
export const toggleWorkerStatus = asyncHandler(async (req, res) => {
  const worker = await Worker.findById(req.params.id);

  if (!worker) {
    throw new AppError('Worker not found', 404);
  }

  worker.isActive = !worker.isActive;
  await worker.save();

  res.json({ success: true, data: worker });
});
