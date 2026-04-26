const express = require('express');
const router  = express.Router();
const {
  getAllPizzas, getPizza, createPizza, updatePizza, deletePizza, seedPizzas,
} = require('../controllers/pizzaController');
const { protect, adminOnly } = require('../middleware/auth');

// Static routes BEFORE /:id
router.get('/seed', protect, adminOnly, seedPizzas);

router.get('/',       getAllPizzas);
router.get('/:id',    getPizza);
router.post('/',      protect, adminOnly, createPizza);
router.put('/:id',    protect, adminOnly, updatePizza);
router.delete('/:id', protect, adminOnly, deletePizza);

module.exports = router;
