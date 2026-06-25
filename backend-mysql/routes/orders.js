const express = require('express');
const router  = express.Router();
const { Order, OrderItem, Restaurant, User, Notification } = require('../models');
const { protect } = require('../middleware/auth');

// POST /api/orders
router.post('/', protect, async (req, res) => {
  const { restaurant, items, total, note } = req.body;
  try {
    const order = await Order.create({
      customerId: req.user.id, restaurantId: restaurant, total, note
    });

    // Create normalised order items
    if (items && items.length) {
      await OrderItem.bulkCreate(items.map(i => ({
        orderId: order.id, name: i.name, qty: i.qty, price: i.price
      })));
    }

    const populated = await Order.findByPk(order.id, {
      include: [
        { model: Restaurant, as: 'restaurant', attributes: ['name', 'image'] },
        { model: User, as: 'customer', attributes: ['name', 'email', 'phone'] },
        { model: OrderItem, as: 'items' }
      ]
    });

    try {
      await Notification.create({
        userId: req.user.id,
        title:  'Order Placed!',
        message: `Your order from ${populated.restaurant?.name || 'the restaurant'} has been received.`,
        type: 'order', icon: 'cart-check', color: '#27AE60',
        metadata: { orderId: order.id }
      });
    } catch (nErr) { console.error('Notification Error:', nErr); }

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/myorders
router.get('/myorders', protect, async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { customerId: req.user.id },
      include: [
        { model: Restaurant, as: 'restaurant', attributes: ['name', 'image'] },
        { model: OrderItem, as: 'items' }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/restaurant/:id
router.get('/restaurant/:id', protect, async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { restaurantId: req.params.id },
      include: [
        { model: User, as: 'customer', attributes: ['name', 'email', 'phone'] },
        { model: OrderItem, as: 'items' }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [
        { model: Restaurant, as: 'restaurant', attributes: ['name', 'image'] },
        { model: User, as: 'customer', attributes: ['name', 'email', 'phone'] },
        { model: OrderItem, as: 'items' }
      ]
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/orders/:id/status
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    order.status = req.body.status;
    await order.save();

    const populated = await Order.findByPk(order.id, {
      include: [
        { model: Restaurant, as: 'restaurant', attributes: ['name', 'image'] },
        { model: User, as: 'customer', attributes: ['name', 'email', 'phone'] },
        { model: OrderItem, as: 'items' }
      ]
    });

    const statusMessages = {
      preparing: 'Your order is now being prepared!',
      ready:     'Your order is ready for pickup/delivery.',
      'on-the-way': 'Your order is on the way!',
      delivered: 'Your order has been delivered. Enjoy!',
      completed: 'Order completed. Thank you for using Winnerson Store!',
      cancelled: 'Your order has been cancelled.'
    };
    const statusColors = { preparing:'#F39C12', ready:'#27AE60', 'on-the-way':'#2980B9', delivered:'#27AE60', completed:'#27AE60', cancelled:'#E74C3C' };
    const statusIcons  = { preparing:'silverware-clean', ready:'check-decagram', 'on-the-way':'moped', delivered:'home-heart', completed:'check-circle', cancelled:'close-circle' };

    if (statusMessages[req.body.status]) {
      try {
        await Notification.create({
          userId:  order.customerId,
          title:   `Order ${req.body.status.charAt(0).toUpperCase() + req.body.status.slice(1)}`,
          message: statusMessages[req.body.status],
          type:    'order',
          icon:    statusIcons[req.body.status]  || 'bell-outline',
          color:   statusColors[req.body.status] || '#2D3436',
          metadata: { orderId: order.id }
        });
      } catch (nErr) { console.error('Status Notification Error:', nErr); }
    }

    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
