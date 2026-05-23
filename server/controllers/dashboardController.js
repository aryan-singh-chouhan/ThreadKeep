import Customer from '../models/Customer.js';
import Order from '../models/Order.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (req, res, next) => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const [
    totalCustomers,
    totalOrders,
    pendingOrders,
    deliveredOrders,
    overdueOrders,
    unassignedOrders,
    todayDeliveries,
  ] = await Promise.all([
    Customer.countDocuments(),

    Order.countDocuments(),

    Order.countDocuments({
      status: { $ne: 'delivered' },
    }),

    Order.countDocuments({
      status: 'delivered',
    }),

    Order.countDocuments({
      deliveryDate: { $lt: todayStart },
      status: { $ne: 'delivered' },
    }),

    // Count orders that have no worker assigned (broadly: any non-delivered order without a worker)
    Order.countDocuments({
      workerId: null,
      status: { $ne: 'delivered' },
    }),

    Order.countDocuments({
      deliveryDate: {
        $gte: todayStart,
        $lte: todayEnd,
      },
    }),
  ]);

  res.json({
    success: true,
    data: {
      totalCustomers,
      totalOrders,
      pendingOrders,
      deliveredOrders,
      overdueOrders,
      unassignedOrders,
      todayDeliveries,
    },
  });
});
