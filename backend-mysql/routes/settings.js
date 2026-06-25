const express = require('express');
const router  = express.Router();
const jwt     = require('jsonwebtoken');
const { Settings, User } = require('../models');
const { protect, authorize } = require('../middleware/auth');

// GET /api/settings
router.get('/', async (req, res) => {
  try {
    const rows   = await Settings.findAll();
    const config = {};

    config.paystackPublicKey = process.env.PAYSTACK_PUBLIC_KEY || '';
    config.paystackSecretKey = process.env.PAYSTACK_SECRET_KEY || '';
    config.googleLoginActive = process.env.GOOGLE_LOGIN_ACTIVE || 'true';
    config.appleLoginActive  = process.env.APPLE_LOGIN_ACTIVE  || 'true';
    config.resendFromEmail   = process.env.RESEND_FROM_EMAIL   || 'onboarding@resend.dev';

    rows.forEach(s => { config[s.key] = s.value; });

    let isAdmin = false;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      try {
        const token   = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user    = await User.findByPk(decoded.id);
        if (user && user.role === 'admin') isAdmin = true;
      } catch (_) {}
    }

    if (!isAdmin) delete config.resendApiKey;
    res.json(config);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/settings  (admin only)
router.post('/', protect, authorize('admin'), async (req, res) => {
  const { key, value } = req.body;
  try {
    let setting = await Settings.findOne({ where: { key } });
    if (setting) {
      setting.value = value;
      await setting.save();
    } else {
      setting = await Settings.create({ key, value });
    }
    res.json(setting);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
