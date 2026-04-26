const fs = require('fs');
const path = require('path');
const Pizza = require('../models/Pizza');

//  Get all pizzas (with filters) 
exports.getAllPizzas = async (req, res) => {
  try {
    const { category, available, featured, search } = req.query;
    const filter = {};

    if (category)  filter.category    = category;
    if (available) filter.$or = [{ isAvailable: available === 'true' }, { available: available === 'true' }];
    if (featured)  filter.isFeatured  = featured  === 'true';
    if (search)    filter.name        = { $regex: search, $options: 'i' };

    const pizzas = await Pizza.find(filter).sort({ isFeatured: -1, createdAt: -1 });
    res.json({ success: true, count: pizzas.length, pizzas });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

//  Get single pizza 
exports.getPizza = async (req, res) => {
  try {
    const pizza = await Pizza.findById(req.params.id);
    if (!pizza) return res.status(404).json({ success: false, message: 'Pizza not found.' });
    res.json({ success: true, pizza });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

//  Create pizza (Admin) 
exports.createPizza = async (req, res) => {
  try {
    const pizza = await Pizza.create(req.body);
    res.status(201).json({ success: true, message: 'Pizza added to menu!', pizza });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

//  Update pizza (Admin) 
exports.updatePizza = async (req, res) => {
  try {
    const pizza = await Pizza.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!pizza) return res.status(404).json({ success: false, message: 'Pizza not found.' });
    res.json({ success: true, message: 'Pizza updated!', pizza });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

//  Delete pizza (Admin) 
exports.deletePizza = async (req, res) => {
  try {
    const pizza = await Pizza.findByIdAndDelete(req.params.id);
    if (!pizza) return res.status(404).json({ success: false, message: 'Pizza not found.' });
    res.json({ success: true, message: 'Pizza removed from menu.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

//  Seed sample pizzas (for development) 
// exports.seedPizzas = async (req, res) => {
//   try {
//     await Pizza.deleteMany({});
//     const samplePizzas = [
//       {
//         name: 'Margherita Classic',
//         description: 'Fresh tomato sauce, mozzarella, basil leaves. The original Italian classic.',
//         category: 'Veg', basePrice: 9.99, isFeatured: true,
//         availableToppings: [
//           { name: 'Extra Cheese', price: 1.0 },
//           { name: 'Olives', price: 0.5 },
//           { name: 'Jalapeños', price: 0.5 },
//         ],
//         crustOptions: [
//           { name: 'Thin Crust', price: 0 },
//           { name: 'Thick Crust', price: 1.0 },
//           { name: 'Stuffed Crust', price: 2.0 },
//         ],
//         image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
//       },
//       {
//         name: 'BBQ Chicken Fiesta',
//         description: 'Smoky BBQ sauce, grilled chicken, red onions, bell peppers, cheddar.',
//         category: 'Non-Veg', basePrice: 13.99, isFeatured: true,
//         availableToppings: [
//           { name: 'Extra Chicken', price: 2.0 },
//           { name: 'Bacon Bits', price: 1.5 },
//           { name: 'Mushrooms', price: 0.5 },
//         ],
//         crustOptions: [
//           { name: 'Regular', price: 0 },
//           { name: 'Thin Crust', price: 0 },
//           { name: 'Stuffed Crust', price: 2.0 },
//         ],
//         image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400',
//       },
//       {
//         name: 'Veggie Supreme',
//         description: 'Loaded with mushrooms, capsicum, corn, onions, olives and tomatoes.',
//         category: 'Veg', basePrice: 11.99,
//         availableToppings: [
//           { name: 'Paneer', price: 1.5 },
//           { name: 'Extra Veggies', price: 1.0 },
//           { name: 'Pesto Drizzle', price: 0.5 },
//         ],
//         crustOptions: [
//           { name: 'Regular', price: 0 },
//           { name: 'Whole Wheat', price: 1.0 },
//         ],
//         image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400',
//       },
//       {
//         name: 'Pepperoni Blast',
//         description: 'Double pepperoni, mozzarella, tangy tomato base. A crowd favourite.',
//         category: 'Non-Veg', basePrice: 12.99, isFeatured: true,
//         availableToppings: [
//           { name: 'Triple Pepperoni', price: 2.0 },
//           { name: 'Extra Cheese', price: 1.0 },
//           { name: 'Hot Sauce', price: 0.3 },
//         ],
//         crustOptions: [
//           { name: 'Regular', price: 0 },
//           { name: 'Stuffed Crust', price: 2.0 },
//         ],
//         image: 'https://images.unsplash.com/photo-1528137871618-79d2761e3fd5?w=400',
//       },
//       {
//         name: 'Vegan Garden',
//         description: 'Cashew cream base, roasted vegetables, spinach, sun-dried tomatoes.',
//         category: 'Vegan', basePrice: 14.99,
//         availableToppings: [
//           { name: 'Avocado', price: 1.5 },
//           { name: 'Tofu Crumbles', price: 1.0 },
//         ],
//         crustOptions: [
//           { name: 'Gluten-Free', price: 2.0 },
//           { name: 'Whole Wheat', price: 1.0 },
//         ],
//         image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400',
//       },
//       {
//         name: 'Truffle Mushroom Special',
//         description: 'White truffle oil, wild mushrooms, gruyère, thyme. Chef\'s signature.',
//         category: 'Special', basePrice: 17.99,
//         availableToppings: [
//           { name: 'Extra Truffle Oil', price: 2.0 },
//           { name: 'Prosciutto', price: 2.5 },
//         ],
//         crustOptions: [
//           { name: 'Thin Crust', price: 0 },
//           { name: 'Regular', price: 0 },
//         ],
//         image: 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=400',
//       },
//     ];
//     const pizzas = await Pizza.insertMany(samplePizzas);
//     res.json({ success: true, message: `${pizzas.length} pizzas seeded!`, pizzas });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };
exports.seedPizzas = async (req, res) => {
  try {
    const filePath = '/Users/bhargavmodugula/Desktop/Web&Mobile/pizzas-50 (1).json';
    const pizzas = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

    await Pizza.deleteMany({});
    await Pizza.insertMany(pizzas);

    res.json({
      success: true,
      message: 'All pizzas seeded successfully',
      count: pizzas.length,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};