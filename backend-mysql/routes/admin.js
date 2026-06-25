const express = require('express');
const router  = express.Router();
const { User, Restaurant, Order, Route, Booking, Category, Withdrawal } = require('../models');
const { protect, authorize } = require('../middleware/auth');

// GET /api/admin/stats
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const [users, restaurants, orders, routes, bookings, categories] = await Promise.all([
      User.count(), Restaurant.count(), Order.count(), Route.count(), Booking.count(), Category.count()
    ]);

    const completedOrders  = await Order.findAll({ where: { status: 'completed' } });
    const orderRevenue     = completedOrders.reduce((s, o) => s + (o.total || 0), 0);

    const activeBookings   = await Booking.findAll({ where: { status: 'active' }, include: [{ model: Route, as: 'route' }] });
    const bookingRevenue   = activeBookings.reduce((s, b) => s + (b.route ? b.route.price : 0), 0);

    res.json({ users, restaurants, orders, routes, bookings, categories, orderRevenue, bookingRevenue, totalRevenue: orderRevenue + bookingRevenue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/users
router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.findAll({ attributes: { exclude: ['password'] }, order: [['createdAt', 'DESC']] });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/admin/users/:id
router.patch('/users/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await user.update(req.body);
    const updated = await User.findByPk(req.params.id, { attributes: { exclude: ['password'] } });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', protect, authorize('admin'), async (req, res) => {
  try {
    await User.destroy({ where: { id: req.params.id } });
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/restaurants
router.get('/restaurants', protect, authorize('admin'), async (req, res) => {
  try {
    const restaurants = await Restaurant.findAll({
      include: [{ model: User, as: 'owner', attributes: ['name', 'email'] }],
      order: [['createdAt', 'DESC']]
    });
    res.json(restaurants);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/admin/restaurants/:id
router.delete('/restaurants/:id', protect, authorize('admin'), async (req, res) => {
  try {
    await Restaurant.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Restaurant deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/orders
router.get('/orders', protect, authorize('admin'), async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [
        { model: User, as: 'customer', attributes: ['name', 'email'] },
        { model: Restaurant, as: 'restaurant', attributes: ['name'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/routes
router.get('/routes', protect, authorize('admin'), async (req, res) => {
  try {
    const routes = await Route.findAll({
      include: [{ model: User, as: 'driver', attributes: ['name', 'email'] }],
      order: [['createdAt', 'DESC']]
    });
    res.json(routes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/bookings
router.get('/bookings', protect, authorize('admin'), async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      include: [
        { model: User, as: 'passenger', attributes: ['name', 'email'] },
        { model: Route, as: 'route', include: [{ model: User, as: 'driver', attributes: ['name'] }] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/withdrawals
router.get('/withdrawals', protect, authorize('admin'), async (req, res) => {
  try {
    const withdrawals = await Withdrawal.findAll({
      include: [
        { model: Restaurant, as: 'restaurant', attributes: ['name', 'cuisine', 'image', 'address', 'withdrawnAmount'] },
        { model: User, as: 'owner', attributes: ['name', 'email'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(withdrawals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/admin/withdrawals/:id/status
router.patch('/withdrawals/:id/status', protect, authorize('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    if (!status || !['completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be completed or cancelled.' });
    }
    const withdrawal = await Withdrawal.findByPk(req.params.id);
    if (!withdrawal) return res.status(404).json({ message: 'Withdrawal not found' });
    if (withdrawal.status !== 'pending') {
      return res.status(400).json({ message: `Withdrawal has already been ${withdrawal.status}` });
    }
    withdrawal.status = status;
    await withdrawal.save();

    if (status === 'cancelled') {
      const restaurant = await Restaurant.findByPk(withdrawal.restaurantId);
      if (restaurant) {
        restaurant.withdrawnAmount = Math.max(0, (restaurant.withdrawnAmount || 0) - withdrawal.amount);
        await restaurant.save();
      }
    }

    res.json({ message: `Withdrawal successfully ${status}`, withdrawal });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
