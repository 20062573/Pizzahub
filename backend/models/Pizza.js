const mongoose = require('mongoose');

const pizzaSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Pizza name is required'],
    trim: true,
    unique: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [300, 'Description cannot exceed 300 characters'],
  },
  category: {
    type: String,
    enum: ['Veg', 'Non-Veg', 'Vegan', 'Special'],
    required: true,
  },
  basePrice: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
  },
  // Price modifiers by size
  sizes: {
    small:  { type: Number, default: 0 },   // added to basePrice
    medium: { type: Number, default: 2 },
    large:  { type: Number, default: 4 },
    xlarge: { type: Number, default: 6 },
  },
  // Available toppings for customization
  availableToppings: [{
    name:  { type: String, required: true },
    price: { type: Number, default: 0.5 },
  }],
  // Available crust options
  crustOptions: [{
    name:  { type: String },
    price: { type: Number, default: 0 },
  }],
  image: {
    type: String,
    default: 'https://via.placeholder.com/400x300?text=Pizza',
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  ratings: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count:   { type: Number, default: 0 },
  },
}, { timestamps: true });

module.exports = mongoose.model('Pizza', pizzaSchema);
