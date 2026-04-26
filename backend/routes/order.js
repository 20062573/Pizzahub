const express = require('express');
const router  = express.Router();
const {
  createOrder, getMyOrders, getOrder, cancelOrder,
  getAllOrders, updateOrderStatus, getDashboardStats,
} = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/auth');

// Static routes MUST come before /:id 

// Admin routes (must be before /:id or 'admin' gets matched as an id)
router.get('/admin/stats',    protect, adminOnly, getDashboardStats);
router.get('/',               protect, adminOnly, getAllOrders);
router.put('/:id/status',     protect, adminOnly, updateOrderStatus);

// Customer routes
router.post('/',              protect, createOrder);
router.get('/my-orders',      protect, getMyOrders);
router.get('/:id',            protect, getOrder);
router.put('/:id/cancel',     protect, cancelOrder);

module.exports = router;
