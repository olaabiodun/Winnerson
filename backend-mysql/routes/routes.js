const express = require('express');
const router  = express.Router();
const { Route, RouteAmenity, User } = require('../models');
const { protect } = require('../middleware/auth');

// GET /api/routes
router.get('/', async (req, res) => {
  try {
    const routes = await Route.findAll({
      include: [
        { model: User, as: 'driver', attributes: ['name'] },
        { model: RouteAmenity, as: 'amenities' }
      ]
    });
    // Map amenities array to plain strings for frontend compatibility
    const result = routes.map(r => {
      const plain = r.toJSON();
      plain.amenities = (plain.amenities || []).map(a => a.amenity);
      return plain;
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/routes
router.post('/', protect, async (req, res) => {
  try {
    const { amenities, seats, ...rest } = req.body;
    const route = await Route.create({
      ...rest, seats, seatsLeft: seats, driverId: req.user.id
    });

    // Create amenity rows
    if (amenities && amenities.length) {
      await RouteAmenity.bulkCreate(amenities.map(a => ({ routeId: route.id, amenity: a })));
    }

    const full = await Route.findByPk(route.id, { include: [{ model: RouteAmenity, as: 'amenities' }] });
    const plain = full.toJSON();
    plain.amenities = (plain.amenities || []).map(a => a.amenity);
    res.status(201).json(plain);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/routes/:id/status
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const route = await Route.findByPk(req.params.id);
    if (!route) return res.status(404).json({ message: 'Route not found' });
    route.status = req.body.status;
    await route.save();
    res.json(route);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
