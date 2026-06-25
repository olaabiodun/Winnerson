const express = require('express');
const router  = express.Router();
const { Op }  = require('sequelize');
const { Booking, Route, RouteAmenity, User } = require('../models');
const { protect } = require('../middleware/auth');

// POST /api/bookings
router.post('/', protect, async (req, res) => {
  const { routeId, seatNo } = req.body;
  try {
    const route = await Route.findByPk(routeId);
    if (!route) return res.status(404).json({ message: 'Route not found' });
    if (route.seatsLeft <= 0) return res.status(400).json({ message: 'No seats available' });

    const bookingRef = `WP-${Math.floor(1000 + Math.random() * 9000)}`;
    const price = route.price;
    const fee   = Math.round(price * 0.10);
    const total = price + fee;

    const booking = await Booking.create({
      passengerId: req.user.id, routeId, seatNo, bookingRef, price, fee, total
    });

    route.seatsLeft -= 1;
    await route.save();

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/bookings/mytickets
router.get('/mytickets', protect, async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      where: { passengerId: req.user.id },
      include: [{
        model: Route, as: 'route',
        include: [{ model: User, as: 'driver', attributes: ['name'] }, { model: RouteAmenity, as: 'amenities' }]
      }],
      order: [['createdAt', 'DESC']]
    });
    const result = bookings.map(b => {
      const plain = b.toJSON();
      if (plain.route && plain.route.amenities) {
        plain.route.amenities = plain.route.amenities.map(a => a.amenity);
      }
      return plain;
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/bookings/passengers
router.get('/passengers', protect, async (req, res) => {
  try {
    const routes   = await Route.findAll({ where: { driverId: req.user.id } });
    const routeIds = routes.map(r => r.id);

    const bookings = await Booking.findAll({
      where: { routeId: { [Op.in]: routeIds } },
      include: [
        { model: User, as: 'passenger', attributes: ['name', 'email', 'phone'] },
        { model: Route, as: 'route', attributes: ['from', 'to', 'departureTime'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/bookings/:id/status
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    booking.status = req.body.status;
    await booking.save();
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
