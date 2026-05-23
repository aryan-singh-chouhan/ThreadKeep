import Order from '../models/Order.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';

// @desc    Get All Orders
// @route   GET /api/orders
// @access  Private
export const getAllOrders = asyncHandler(async (req, res) => {
  const {
    status,
    worker,
    delivered,
    unassigned,
    overdue,
    deliveryDate,
    createdDate,
    submitPending,
  } = req.query;

  const filter = {};

  // Filter by specific status
  if (status) {
    filter.status = status;
  }

  // Filter unassigned orders (worker=unassigned OR unassigned=true)
  if (worker === 'unassigned' || unassigned === 'true') {
    filter.workerId = null;
    // Only show cutting/received orders that haven't been assigned yet
    if (!filter.status) {
      filter.status = { $in: ['received', 'cutting'] };
    }
  }

  // Filter non-delivered orders
  if (delivered === 'false') {
    if (filter.status === 'delivered') {
      return res.json({ success: true, data: [] });
    }
    filter.status = { $ne: 'delivered' };
  }

  // Filter overdue orders (delivery date passed, not yet delivered)
  if (overdue === 'true') {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    filter.deliveryDate = { $lt: now };
    filter.status = { $ne: 'delivered' };
  }

  // Filter by specific delivery date
  if (deliveryDate) {
    const date = new Date(deliveryDate);
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    filter.deliveryDate = { $gte: start, $lte: end };
  }

  // Filter by specific creation date
  if (createdDate) {
    const date = new Date(createdDate);
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    filter.createdAt = { $gte: start, $lte: end };
  }

  // Filter orders where worker was expected to submit but hasn't yet
  if (submitPending === 'true') {
    const now = new Date();
    now.setHours(23, 59, 59, 999);
    filter.workerSubmitDate = { $lte: now };
    filter.workerSubmittedAt = null;
  }

  const orders = await Order.find(filter)
    .populate('customerId', 'name phone email')
    .populate('workerId', 'name phone speciality')
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    data: orders,
  });
});

// @desc    Get Single Order
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('customerId')
    .populate('workerId')
    .lean();

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  res.json({
    success: true,
    data: order,
  });
});

// @desc    Create Order
// @route   POST /api/orders
// @access  Private
export const createOrder = asyncHandler(async (req, res) => {
  const {
    customerId,
    items,
    deliveryDate,
    advancePaid,
    totalAmount,
    remarks,
  } = req.body;

  if (!customerId) {
    throw new AppError('Customer ID is required', 400);
  }

  const order = new Order({
    customerId,
    items,
    deliveryDate,
    advancePaid,
    totalAmount,
    remarks,
  });

  await order.save();

  res.status(201).json({
    success: true,
    data: order,
  });
});

// @desc    Update Order Status
// @route   PUT /api/orders/:id/status
// @access  Private
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status: newStatus } = req.body;

  const STATUS_FLOW = [
    'received',
    'cutting',
    'assigned',
    'stitching',
    'complete',
    'delivered',
  ];

  if (!STATUS_FLOW.includes(newStatus)) {
    throw new AppError('Invalid status provided.', 400);
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  const currentIdx = STATUS_FLOW.indexOf(order.status);
  const newIdx = STATUS_FLOW.indexOf(newStatus);

  if (newIdx !== currentIdx && newIdx !== currentIdx + 1) {
    throw new AppError(
      `Invalid status flow. Cannot move from '${order.status}' to '${newStatus}'.`,
      400
    );
  }

  if (
    order.status === 'stitching' &&
    newStatus === 'complete' &&
    !order.workerSubmittedAt
  ) {
    throw new AppError(
      'Worker submission is required before moving stitching orders to complete.',
      400
    );
  }

  order.status = newStatus;
  await order.save();

  res.json({
    success: true,
    data: order,
  });
});

// @desc    Assign Worker to Order
// @route   PUT /api/orders/:id/assign
// @access  Private
export const assignWorker = asyncHandler(async (req, res) => {
  const { workerId, deliveryDate, workerSubmitDate } = req.body;

  if (!workerId || !deliveryDate) {
    throw new AppError('Both workerId and deliveryDate are required', 400);
  }

  const updatePayload = {
    workerId,
    deliveryDate,
    status: 'assigned',
  };

  if (workerSubmitDate) {
    updatePayload.workerSubmitDate = new Date(workerSubmitDate);
    updatePayload.workerSubmittedAt = null;
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    updatePayload,
    { new: true, runValidators: true }
  );

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  res.json({
    success: true,
    data: order,
  });
});

// @desc    Mark Worker Submission as Done
// @route   PUT /api/orders/:id/markSubmitted
// @access  Private
export const markSubmitted = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (!['assigned', 'stitching'].includes(order.status)) {
    throw new AppError(
      `Cannot mark submission for an order with status '${order.status}'.`,
      400
    );
  }

  if (!order.workerSubmitDate) {
    throw new AppError('This order has no worker submit date set.', 400);
  }

  order.workerSubmittedAt = new Date();
  await order.save();

  res.json({
    success: true,
    data: order,
  });
});

// @desc    Update Order Details
// @route   PUT /api/orders/:id
// @access  Private
export const updateOrder = asyncHandler(async (req, res) => {
  const updates = { ...req.body };

  // Protect these fields — use dedicated routes for them
  delete updates.status;
  delete updates.workerId;
  delete updates.billNo;
  delete updates.customerId;

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  res.json({
    success: true,
    data: order,
  });
});
