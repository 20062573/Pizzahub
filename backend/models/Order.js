const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  pizza: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pizza',
    required: true,
  },
  pizzaName:    String,   // snapshot at time of order
  size:         { type: String, enum: ['small', 'medium', 'large', 'xlarge'], default: 'medium' },
  crust:        String,
  toppings:     [String],
  quantity:     { type: Number, default: 1, min: 1 },
  unitPrice:    { type: Number, required: true },  // final price per item
  specialInstructions: String,
});

const orderSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  items: [orderItemSchema],

  deliveryAddress: {
    street: { type: String, required: true },
    city:   { type: String, required: true },
    state:  String,
    zip:    { type: String, required: true },
  },

  orderType: {
    type: String,
    enum: ['delivery', 'pickup'],
    default: 'delivery',
  },

  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'pending',
  },

  payment: {
    method:        { type: String, enum: ['card', 'cod'], default: 'card' },
    status:        { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
    stripePaymentIntentId: String,
    paidAt:        Date,
  },

  pricing: {
    subtotal:      { type: Number, required: true },
    deliveryFee:   { type: Number, default: 2.99 },
    tax:           { type: Number, default: 0 },
    total:         { type: Number, required: true },
  },

  estimatedDelivery: Date,
  deliveredAt:       Date,

  notes: String,
}, { timestamps: true });

// Auto-calculate tax (8%) before save
orderSchema.pre('save', function (next) {
  this.pricing.tax = parseFloat((this.pricing.subtotal * 0.08).toFixed(2));
  this.pricing.total = parseFloat(
    (this.pricing.subtotal + this.pricing.deliveryFee + this.pricing.tax).toFixed(2)
  );
  next();
});

module.exports = mongoose.model('Order', orderSchema);
