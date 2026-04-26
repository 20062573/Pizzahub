const Order = require('../models/Order');
const Pizza = require('../models/Pizza');
const { sendOrderConfirmationEmail, sendOrderDeliveredEmail } = require('./emailController');

//Place new order 
exports.createOrder = async (req, res) => {
  try {
    const { items, deliveryAddress, orderType, payment, notes } = req.body;

    // Validate items & compute subtotal
    let subtotal = 0;
    const enrichedItems = [];

    for (const item of items) {
      const pizza = await Pizza.findById(item.pizza);
      if (!pizza) return res.status(404).json({ success: false, message: `Pizza not found: ${item.pizza}` });
      if (!pizza.isAvailable) return res.status(400).json({ success: false, message: `${pizza.name} is currently unavailable.` });

      const sizeExtra   = pizza.sizes[item.size] || 0;
      const crustExtra  = (pizza.crustOptions.find(c => c.name === item.crust)?.price) || 0;
      const toppingExtra = (item.toppings || []).reduce((acc, t) => {
        const found = pizza.availableToppings.find(top => top.name === t);
        return acc + (found ? found.price : 0);
      }, 0);

      const unitPrice = parseFloat((pizza.basePrice + sizeExtra + crustExtra + toppingExtra).toFixed(2));
      subtotal += unitPrice * item.quantity;

      enrichedItems.push({
        pizza:    pizza._id,
        pizzaName: pizza.name,
        size:     item.size,
        crust:    item.crust,
        toppings: item.toppings,
        quantity: item.quantity,
        unitPrice,
        specialInstructions: item.specialInstructions,
      });
    }

    subtotal = parseFloat(subtotal.toFixed(2));
    const deliveryFee = orderType === 'pickup' ? 0 : 2.99;
    const paymentMethod = payment?.method || 'cod';

    // FIX: COD orders are immediately "paid" (cash will be collected on delivery).
    // Card orders start as 'pending' until Stripe confirms.
    const paymentStatus = paymentMethod === 'cod' ? 'paid' : 'pending';
    const initialStatus = paymentMethod === 'cod' ? 'confirmed' : 'pending';

    const order = await Order.create({
      customer: req.user._id,
      items: enrichedItems,
      deliveryAddress,
      orderType,
      payment: {
        method: paymentMethod,
        status: paymentStatus,
        paidAt: paymentMethod === 'cod' ? new Date() : undefined,
      },
      pricing: { subtotal, deliveryFee, total: subtotal }, // tax + total auto-calc in model pre-save
      status: initialStatus,
      notes,
      estimatedDelivery: new Date(Date.now() + 45 * 60 * 1000),
    });

    // Send confirmation email (non-blocking)
    sendOrderConfirmationEmail(req.user.email, req.user.name, order).catch(console.error);

    res.status(201).json({ success: true, message: 'Order placed successfully!', order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get my orders
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate('items.pizza', 'name image')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

//  Get single order 
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('customer', 'name email');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    // Allow only owner or admin
    if (order.customer._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

//  Cancel order (customer) 
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    if (order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ success: false, message: 'Cannot cancel order at this stage.' });
    }
    order.status = 'cancelled';
    await order.save();
    res.json({ success: true, message: 'Order cancelled.', order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

//  Admin: Get all orders 
exports.getAllOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const orders = await Order.find(filter)
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Order.countDocuments(filter);
    res.json({ success: true, total, page: Number(page), orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

//  Admin: Update order status 
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status, ...(status === 'delivered' ? { deliveredAt: new Date() } : {}) },
      { new: true }
    ).populate('customer', 'name email');

    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    if (status === 'delivered') {
      sendOrderDeliveredEmail(order.customer.email, order.customer.name, order).catch(console.error);
    }

    res.json({ success: true, message: 'Order status updated!', order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

//  Admin: Dashboard stats 
exports.getDashboardStats = async (req, res) => {
  try {
    const [totalOrders, revenueResult, pendingOrders, todayOrders] = await Promise.all([
      Order.countDocuments({ status: { $ne: 'cancelled' } }),

      // FIX: Count revenue from all paid orders (covers both Stripe card payments and COD)
      Order.aggregate([
        { $match: { 'payment.status': 'paid', status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$pricing.total' } } },
      ]),

      Order.countDocuments({ status: { $in: ['pending', 'confirmed', 'preparing'] } }),

      Order.countDocuments({
        createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        status: { $ne: 'cancelled' },
      }),
    ]);

    res.json({
      success: true,
      stats: {
        totalOrders,
        totalRevenue: revenueResult[0]?.total || 0,
        pendingOrders,
        todayOrders,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
