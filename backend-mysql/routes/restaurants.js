const express = require('express');
const router  = express.Router();
const { Op, fn, col, literal } = require('sequelize');
const { Restaurant, MenuItem, Order, OrderItem, User, Withdrawal } = require('../models');
const { protect } = require('../middleware/auth');

// GET /api/restaurants/trending
router.get('/trending', async (req, res) => {
  try {
    // Aggregate qty ordered per item name from non-cancelled orders
    const counts = await OrderItem.findAll({
      attributes: ['name', [fn('SUM', col('qty')), 'totalQty']],
      include: [{ model: Order, as: 'order', where: { status: { [Op.ne]: 'cancelled' } }, attributes: [] }],
      group: ['name'],
      raw: true
    });

    const orderMap = {};
    counts.forEach(r => { orderMap[r.name.trim().toLowerCase()] = parseInt(r.totalQty); });

    const items = await MenuItem.findAll({
      include: [{ model: Restaurant, as: 'restaurant', attributes: ['name'] }]
    });

    const itemsWithCounts = items.map(item => {
      const plain  = item.toJSON();
      const key    = item.name.trim().toLowerCase();
      let count    = orderMap[key] || 0;
      if (count === 0) {
        const seed = (item.id % 30) + 4;
        count = seed;
      }
      plain.orders = count;
      return plain;
    });

    itemsWithCounts.sort((a, b) => b.orders - a.orders);
    res.json(itemsWithCounts.slice(0, 15));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/restaurants/menu/all
router.get('/menu/all', async (req, res) => {
  try {
    const items = await MenuItem.findAll({
      include: [{ model: Restaurant, as: 'restaurant', attributes: ['name'] }]
    });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/restaurants/my
router.get('/my', protect, async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ where: { ownerId: req.user.id } });
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    res.json(restaurant);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/restaurants/my/withdraw
router.post('/my/withdraw', protect, async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ message: 'Please provide a valid withdrawal amount' });

    const restaurant = await Restaurant.findOne({ where: { ownerId: req.user.id } });
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    if (!restaurant.bankName || !restaurant.accountNumber || !restaurant.accountName) {
      return res.status(400).json({ message: 'Please set up your bank account details first' });
    }

    const completedOrders = await Order.findAll({ where: { restaurantId: restaurant.id, status: 'completed' } });
    const totalRevenue    = completedOrders.reduce((s, o) => s + (o.total || 0), 0);
    const available       = totalRevenue - (restaurant.withdrawnAmount || 0);

    if (amount > available) {
      return res.status(400).json({ message: `Insufficient balance. Available: ₦${available.toLocaleString()}` });
    }

    restaurant.withdrawnAmount = (restaurant.withdrawnAmount || 0) + Number(amount);
    await restaurant.save();

    const withdrawal = await Withdrawal.create({
      restaurantId: restaurant.id, restaurantName: restaurant.name, ownerId: req.user.id,
      amount, bankName: restaurant.bankName, accountNumber: restaurant.accountNumber, accountName: restaurant.accountName
    });

    res.status(201).json({ message: 'Withdrawal request submitted successfully', withdrawal, availableBalance: available - amount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/restaurants/my/bank
router.post('/my/bank', protect, async (req, res) => {
  try {
    const { bankName, accountNumber, accountName } = req.body;
    if (!bankName || !accountNumber || !accountName) {
      return res.status(400).json({ message: 'Please fill in all bank details fields' });
    }
    const restaurant = await Restaurant.findOne({ where: { ownerId: req.user.id } });
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

    restaurant.bankName      = bankName;
    restaurant.accountNumber = accountNumber;
    restaurant.accountName   = accountName;
    await restaurant.save();
    res.json({ message: 'Bank details saved successfully', restaurant });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/restaurants/my/withdrawals
router.get('/my/withdrawals', protect, async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ where: { ownerId: req.user.id } });
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    const withdrawals = await Withdrawal.findAll({
      where: { restaurantId: restaurant.id },
      order: [['createdAt', 'DESC']]
    });
    res.json(withdrawals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/restaurants
router.get('/', async (req, res) => {
  try {
    const restaurants = await Restaurant.findAll({
      include: [{ model: User, as: 'owner', attributes: ['name'] }]
    });
    res.json(restaurants);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/restaurants/:id
router.get('/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findByPk(req.params.id);
    const menu       = await MenuItem.findAll({ where: { restaurantId: req.params.id } });
    res.json({ restaurant, menu });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/restaurants
router.post('/', protect, async (req, res) => {
  try {
    const restaurant = await Restaurant.create({ ...req.body, ownerId: req.user.id });
    res.status(201).json(restaurant);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/restaurants/:id
router.patch('/:id', protect, async (req, res) => {
  try {
    const restaurant = await Restaurant.findByPk(req.params.id);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    if (restaurant.ownerId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this restaurant' });
    }
    await restaurant.update(req.body);
    res.json(restaurant);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/restaurants/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const restaurant = await Restaurant.findByPk(req.params.id);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    if (restaurant.ownerId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await restaurant.update(req.body);
    res.json(restaurant);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/restaurants/:id/menu
router.post('/:id/menu', protect, async (req, res) => {
  try {
    const restaurant = await Restaurant.findByPk(req.params.id);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    if (restaurant.ownerId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to add menu to this restaurant' });
    }
    const item = await MenuItem.create({ ...req.body, restaurantId: req.params.id });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/restaurants/menu/:id/rate
router.post('/menu/:id/rate', protect, async (req, res) => {
  try {
    const { rating } = req.body;
    if (!rating || rating < 1 || rating > 5) return res.status(400).json({ message: 'Provide a rating between 1 and 5' });
    const item = await MenuItem.findByPk(req.params.id);
    if (!item) return res.status(404).json({ message: 'Menu item not found' });
    const total  = item.reviews || 0;
    const newRat = ((item.rating * total) + rating) / (total + 1);
    item.rating  = parseFloat(newRat.toFixed(1));
    item.reviews = total + 1;
    await item.save();
    res.json({ rating: item.rating, reviews: item.reviews });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/restaurants/menu/:id
router.patch('/menu/:id', protect, async (req, res) => {
  try {
    const item = await MenuItem.findByPk(req.params.id);
    if (!item) return res.status(404).json({ message: 'Menu item not found' });
    const restaurant = await Restaurant.findByPk(item.restaurantId);
    if (restaurant.ownerId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await item.update(req.body);
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/restaurants/menu/:id
router.delete('/menu/:id', protect, async (req, res) => {
  try {
    const item = await MenuItem.findByPk(req.params.id);
    if (!item) return res.status(404).json({ message: 'Menu item not found' });
    const restaurant = await Restaurant.findByPk(item.restaurantId);
    if (restaurant.ownerId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await item.destroy();
    res.json({ message: 'Menu item removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
