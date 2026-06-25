const express = require('express');
const router  = express.Router();
const jwt     = require('jsonwebtoken');
const { Op }  = require('sequelize');
const { User } = require('../models');
const { sendVerificationCode } = require('../utils/email');
const { protect } = require('../middleware/auth');

// Helper: issue JWT
const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, role, phone, state } = req.body;
  try {
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ message: 'User already exists' });

    const user  = await User.create({ name, email, password, role, phone, state });
    const token = signToken(user.id);

    res.status(201).json({ _id: user.id, name: user.name, email: user.email, role: user.role, state: user.state, token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ where: { email } });
    if (user && (await user.comparePassword(password))) {
      const token = signToken(user.id);
      res.json({ _id: user.id, name: user.name, email: user.email, role: user.role, state: user.state, token });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/profile
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.name    = req.body.name    || user.name;
    user.avatar  = req.body.avatar  || user.avatar;
    user.address = req.body.address || user.address;
    user.phone   = req.body.phone   || user.phone;
    if (req.body.paymentMethods) user.paymentMethods = req.body.paymentMethods;
    if (req.body.vehicle !== undefined) user.vehicle = req.body.vehicle;

    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/favorites/dish/:id
router.post('/favorites/dish/:id', protect, async (req, res) => {
  try {
    const user    = await User.findByPk(req.user.id);
    const dishId  = parseInt(req.params.id);
    let favs      = user.favoriteDishes || [];
    const index   = favs.indexOf(dishId);
    if (index > -1) favs.splice(index, 1);
    else favs.push(dishId);
    user.favoriteDishes = favs;
    await user.save();
    res.json(user.favoriteDishes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/favorites/restaurant/:id
router.post('/favorites/restaurant/:id', protect, async (req, res) => {
  try {
    const user   = await User.findByPk(req.user.id);
    const restId = parseInt(req.params.id);
    let favs     = user.favoriteRestaurants || [];
    const index  = favs.indexOf(restId);
    if (index > -1) favs.splice(index, 1);
    else favs.push(restId);
    user.favoriteRestaurants = favs;
    await user.save();
    res.json(user.favoriteRestaurants);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email address is required' });
  try {
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: 'User with this email does not exist' });

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordCode   = code;
    user.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendVerificationCode(user.email, code);
    res.json({ message: 'Verification code sent to your email' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to process forgot password request' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  const { email, code, password } = req.body;
  if (!email || !code || !password) {
    return res.status(400).json({ message: 'Email, verification code, and new password are required' });
  }
  try {
    const user = await User.findOne({
      where: {
        email,
        resetPasswordCode:   code,
        resetPasswordExpire: { [Op.gt]: new Date() }
      }
    });
    if (!user) return res.status(400).json({ message: 'Invalid or expired verification code' });

    user.password           = password;
    user.resetPasswordCode   = null;
    user.resetPasswordExpire = null;
    await user.save();

    res.json({ message: 'Password has been reset successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to reset password' });
  }
});

module.exports = router;
