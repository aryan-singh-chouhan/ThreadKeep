import { validationResult } from 'express-validator';
import Customer from '../models/Customer.js';
import Order from '../models/Order.js';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';

// @desc    Search Customers
// @route   GET /api/customers/search
// @access  Private
export const searchCustomers = asyncHandler(async (req, res) => {
  const q = req.query.q || '';

  const customers = await Customer.find({
    $or: [
      { name: { $regex: q, $options: 'i' } },
      { phone: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } },
    ],
  })
    .select('name email phone address createdAt')
    .lean();

  res.json({
    success: true,
    data: customers,
  });
});

// @desc    Get All Customers
// @route   GET /api/customers
// @access  Private
export const getAllCustomers = asyncHandler(async (req, res) => {
  const customers = await Customer.find()
    .select('name email phone address createdAt')
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    data: customers,
  });
});

// @desc    Create Customer
// @route   POST /api/customers
// @access  Private
export const createCustomer = asyncHandler(async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    throw new AppError(errors.array()[0].msg, 400);
  }

  const { name, phone, email, address, measurements } = req.body;

  const customerExists = await Customer.findOne({ phone }).lean();

  if (customerExists) {
    throw new AppError('Customer with this phone number already exists', 400);
  }

  const customer = new Customer({
    name,
    phone,
    email,
    address,
    measurements,
  });

  await customer.save();

  res.status(201).json({
    success: true,
    data: customer,
  });
});

// @desc    Get Customer By ID
// @route   GET /api/customers/:id
// @access  Private
export const getCustomerById = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id).lean();

  if (!customer) {
    throw new AppError('Customer not found', 404);
  }

  res.json({
    success: true,
    data: customer,
  });
});

// @desc    Get Customer Orders
// @route   GET /api/customers/:id/orders
// @access  Private
export const getCustomerOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ customerId: req.params.id })
    .populate('workerId', 'name phone speciality')
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    data: orders,
  });
});

// @desc    Update Customer
// @route   PUT /api/customers/:id
// @access  Private
export const updateCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!customer) {
    throw new AppError('Customer not found', 404);
  }

  res.json({
    success: true,
    data: customer,
  });
});

// @desc    Delete Customer
// @route   DELETE /api/customers/:id
// @access  Private
export const deleteCustomer = asyncHandler(async (req, res) => {
  const customerId = req.params.id;

  const customer = await Customer.findById(customerId).lean();

  if (!customer) {
    throw new AppError('Customer not found', 404);
  }

  const activeOrdersCount = await Order.countDocuments({
    customerId,
    status: { $nin: ['complete', 'delivered'] },
  });

  if (activeOrdersCount > 0) {
    throw new AppError('Cannot delete customer. They have active orders.', 400);
  }

  await Customer.findByIdAndDelete(customerId);

  res.json({
    success: true,
    data: 'Customer deleted successfully',
  });
});
