const express = require('express');
const cors    = require('cors');
const dotenv  = require('dotenv');
const path    = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const { sequelize, syncDB,
  User, Restaurant, MenuItem, Category,
  Order, OrderItem, Route, RouteAmenity,
  Booking, Notification, Settings
} = require('./models');

let dbConnected = false;
let dbError = null;

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/admin',   express.static(path.join(__dirname, 'public/admin')));

// Middleware to block requests if database is not connected
app.use((req, res, next) => {
  // Allow health check and static assets
  if (req.path === '/health' || req.path.startsWith('/uploads') || req.path.startsWith('/admin')) {
    return next();
  }
  if (!dbConnected) {
    return res.status(500).json({
      status: 'error',
      message: 'Database is not connected. Check /health for details.',
      error: dbError
    });
  }
  next();
});

// Routes
app.use('/api/auth',          require('./routes/auth'));
app.use('/api/restaurants',   require('./routes/restaurants'));
app.use('/api/orders',        require('./routes/orders'));
app.use('/api/routes',        require('./routes/routes'));
app.use('/api/bookings',      require('./routes/bookings'));
app.use('/api/admin',         require('./routes/admin'));
app.use('/api/categories',    require('./routes/categories'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/settings',      require('./routes/settings'));
app.use('/api/upload',        require('./routes/upload'));

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  if (!dbConnected) {
    return res.status(500).json({
      status: 'error',
      database: 'MySQL connection failed',
      error: dbError,
      env: {
        DB_HOST: process.env.DB_HOST,
        DB_PORT: process.env.DB_PORT,
        DB_NAME: process.env.DB_NAME,
        DB_USER: process.env.DB_USER,
        PORT: process.env.PORT,
        NODE_ENV: process.env.NODE_ENV
      },
      timestamp: new Date()
    });
  }
  res.status(200).json({ status: 'ok', db: 'mysql', timestamp: new Date() });
});

// ── Browser-accessible seed endpoint (since cPanel has no terminal) ──────────
// Visit https://yourdomain.com/api/seed?secret=winnerson_seed_2026 to seed
app.get('/api/seed', async (req, res) => {
  // Simple secret key to prevent accidental/public triggering
  if (req.query.secret !== 'winnerson_seed_2026') {
    return res.status(403).json({ message: 'Forbidden. Provide ?secret=winnerson_seed_2026' });
  }

  try {
    // Force recreate all tables (drops existing data!)
    await syncDB({ force: true });

    // ── Categories
    await Category.bulkCreate([
      { name: 'Burgers', icon: 'hamburger',  order: 1 },
      { name: 'Pizza',   icon: 'pizza',      order: 2 },
      { name: 'Rice',    icon: 'rice',       order: 3 },
      { name: 'Soups',   icon: 'bowl-mix',   order: 4 },
      { name: 'Snacks',  icon: 'baguette',   order: 5 },
      { name: 'Drinks',  icon: 'cup-water',  order: 6 }
    ]);

    // ── Users
    const admin   = await User.create({ name: 'Admin User',    email: 'admin@winnerson.com',    password: 'password123', role: 'admin',    state: 'Lagos',  phone: '+234 800 000 0001' });
    const owner1  = await User.create({ name: 'Owner Chidi',   email: 'owner@winnerson.com',    password: 'password123', role: 'owner',    state: 'Lagos',  phone: '+234 800 111 2222' });
    const owner2  = await User.create({ name: 'Owner Amara',   email: 'owner2@winnerson.com',   password: 'password123', role: 'owner',    state: 'Abuja',  phone: '+234 800 333 4444' });
    const driver1 = await User.create({ name: 'Driver Emeka',  email: 'driver@winnerson.com',   password: 'password123', role: 'driver',   state: 'Lagos',  phone: '+234 801 555 6666', vehicle: { model: 'Toyota Hiace', plate: 'LND-214-XA' } });
    const cust1   = await User.create({ name: 'Test Customer', email: 'customer@winnerson.com', password: 'password123', role: 'customer', state: 'Lagos',  phone: '+234 802 777 8888' });

    // ── Restaurants
    const rest1 = await Restaurant.create({
      name: "Chidi's Kitchen", ownerId: owner1.id, address: '12 Broad Street, Lagos',
      cuisine: 'Nigerian', rating: 4.7, reviews: 120, time: '20-30 min', fee: 'Free',
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80',
      banner: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&q=80',
      isOpen: true, bankName: 'GTBank', accountNumber: '0123456789', accountName: 'Chidi Okonkwo'
    });
    const rest2 = await Restaurant.create({
      name: "Amara's Bites", ownerId: owner2.id, address: '5 Wuse Zone, Abuja',
      cuisine: 'Continental', rating: 4.5, reviews: 80, time: '25-35 min', fee: '₦200',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
      banner: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&q=80',
      isOpen: true
    });

    // ── Menu Items
    await MenuItem.bulkCreate([
      { restaurantId: rest1.id, name: 'Jollof Rice',    price: 1500, category: 'Rice',    image: 'https://images.unsplash.com/photo-1512058560366-cd242d458690?w=800&q=80', calories: 420, rating: 4.8, reviews: 50, tag: 'Bestseller' },
      { restaurantId: rest1.id, name: 'Egusi Soup',     price: 1800, category: 'Soups',   image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800&q=80',  calories: 350, rating: 4.6, reviews: 30 },
      { restaurantId: rest1.id, name: 'Suya Skewer',    price: 1200, category: 'Snacks',  image: 'https://images.unsplash.com/photo-1546241072-48010ad28c2c?w=800&q=80',  calories: 280, rating: 4.9, reviews: 70, tag: 'Popular' },
      { restaurantId: rest1.id, name: 'Chapman',        price:  600, category: 'Drinks',  image: 'https://images.unsplash.com/photo-1541167760496-162955ed8a9f?w=800&q=80', calories: 90, rating: 4.4, reviews: 20 },
      { restaurantId: rest2.id, name: 'Chicken Burger', price: 2500, category: 'Burgers', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80', calories: 560, rating: 4.7, reviews: 45, tag: 'Bestseller' },
      { restaurantId: rest2.id, name: 'Margherita Pizza',price:3000, category: 'Pizza',   image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80', calories: 700, rating: 4.5, reviews: 35 },
      { restaurantId: rest2.id, name: 'Pasta Alfredo',  price: 2200, category: 'Snacks',  image: 'https://images.unsplash.com/photo-1473093226795-af9932fe5856?w=800&q=80', calories: 480, rating: 4.6, reviews: 28 }
    ]);

    // ── Bus Routes
    const route1 = await Route.create({
      driverId: driver1.id, from: 'Lagos - CMS', to: 'Ikeja - Allen',
      departureTime: '07:00 AM', arrivalTime: '08:30 AM', duration: '1h 30m',
      date: '2026-07-01', price: 1500, seats: 14, seatsLeft: 10, busType: 'AC Luxury',
      vehicleModel: 'Toyota Hiace', vehiclePlate: 'LND-214-XA', rating: 4.8, reviews: 25
    });
    await RouteAmenity.bulkCreate([
      { routeId: route1.id, amenity: 'AC' },
      { routeId: route1.id, amenity: 'WiFi' },
      { routeId: route1.id, amenity: 'USB Charging' }
    ]);

    const route2 = await Route.create({
      driverId: driver1.id, from: 'Abuja - Berger', to: 'Gwagwalada',
      departureTime: '09:00 AM', arrivalTime: '10:00 AM', duration: '1h',
      date: '2026-07-01', price: 800, seats: 18, seatsLeft: 15, busType: 'Standard'
    });
    await RouteAmenity.bulkCreate([{ routeId: route2.id, amenity: 'AC' }]);

    // ── Sample Order
    const order1 = await Order.create({ customerId: cust1.id, restaurantId: rest1.id, total: 4500, status: 'completed', note: 'No pepper please' });
    await OrderItem.bulkCreate([
      { orderId: order1.id, name: 'Jollof Rice', qty: 2, price: 1500 },
      { orderId: order1.id, name: 'Chapman',     qty: 1, price:  600 },
      { orderId: order1.id, name: 'Egusi Soup',  qty: 1, price: 1800 }
    ]);

    // ── Sample Booking
    await Booking.create({ passengerId: cust1.id, routeId: route1.id, seatNo: 3, bookingRef: 'WP-7412', price: 1500, fee: 150, total: 1650 });

    // ── Settings
    await Settings.bulkCreate([
      { key: 'googleLoginActive', value: true },
      { key: 'appleLoginActive',  value: true },
      { key: 'resendFromEmail',   value: 'onboarding@resend.dev' }
    ]);

    res.json({
      status: 'success',
      message: '🎉 Database seeded successfully!',
      logins: {
        admin:    { email: 'admin@winnerson.com',    password: 'password123' },
        owner:    { email: 'owner@winnerson.com',    password: 'password123' },
        driver:   { email: 'driver@winnerson.com',   password: 'password123' },
        customer: { email: 'customer@winnerson.com', password: 'password123' }
      }
    });
  } catch (err) {
    console.error('Seed error:', err);
    res.status(500).json({ status: 'error', message: err.message, stack: err.stack });
  }
});

// ── Browser-accessible migration endpoint ─────────────────────────────────────
// Visit POST https://yourdomain.com/api/migrate?secret=winnerson_migrate_2026 to migrate data
app.post('/api/migrate', async (req, res) => {
  if (req.query.secret !== 'winnerson_migrate_2026') {
    return res.status(403).json({ message: 'Forbidden. Provide ?secret=winnerson_migrate_2026' });
  }

  try {
    // 1. Force recreate all tables (drops and creates)
    await syncDB({ force: true });
    console.log('🔄 Database wiped and schema recreated for migration');

    const {
      categories = [],
      users = [],
      restaurants = [],
      menuItems = [],
      routes = [],
      routeAmenities = [],
      bookings = [],
      notifications = [],
      settings = [],
      orders = [],
      orderItems = [],
      withdrawals = []
    } = req.body;

    // 2. Perform bulk insertions
    if (categories.length) await Category.bulkCreate(categories);
    if (users.length) await User.bulkCreate(users);
    if (restaurants.length) await Restaurant.bulkCreate(restaurants);
    if (menuItems.length) await MenuItem.bulkCreate(menuItems);
    if (routes.length) await Route.bulkCreate(routes);
    if (routeAmenities.length) await RouteAmenity.bulkCreate(routeAmenities);
    if (bookings.length) await Booking.bulkCreate(bookings);
    if (notifications.length) await Notification.bulkCreate(notifications);
    if (settings.length) await Settings.bulkCreate(settings);
    if (orders.length) await Order.bulkCreate(orders);
    if (orderItems.length) await OrderItem.bulkCreate(orderItems);
    if (withdrawals.length) await Withdrawal.bulkCreate(withdrawals);

    res.json({
      status: 'success',
      message: '🎉 Data migrated successfully!',
      counts: {
        categories: categories.length,
        users: users.length,
        restaurants: restaurants.length,
        menuItems: menuItems.length,
        routes: routes.length,
        routeAmenities: routeAmenities.length,
        bookings: bookings.length,
        notifications: notifications.length,
        settings: settings.length,
        orders: orders.length,
        orderItems: orderItems.length,
        withdrawals: withdrawals.length
      }
    });
  } catch (err) {
    console.error('Migration error:', err);
    res.status(500).json({ status: 'error', message: err.message, stack: err.stack });
  }
});

// 404
app.use((req, res) => res.status(404).json({ message: `Route ${req.originalUrl} not found` }));

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({ message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 8084;

const start = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL connected successfully');
    
    // Auto-create tables on first run (alter: true adds missing columns without dropping data)
    await syncDB({ alter: true });
    console.log('✅ Database tables synced');
    dbConnected = true;
  } catch (err) {
    console.error('❌ Database connection/sync failed:', err);
    dbError = {
      message: err.message,
      code: err.code,
      errno: err.errno,
      sqlState: err.sqlState
    };
  }

  // cPanel Passenger/LiteSpeed passes a socket path in PORT – detect and bind accordingly
  // We keep the server listening even if DB connection failed so we can return errors
  if (isNaN(PORT)) {
    app.listen(PORT, () => console.log(`🚀 Server running on Passenger socket: ${PORT}`));
  } else {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🔗 Health: http://localhost:${PORT}/health`);
    });
  }
};

start();
