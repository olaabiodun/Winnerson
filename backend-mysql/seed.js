/**
 * seed.js – Creates all MySQL tables and inserts starter data.
 * Run: node seed.js
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const {
  sequelize, syncDB,
  User, Restaurant, MenuItem, Category,
  Order, OrderItem, Route, RouteAmenity, Booking, Notification, Settings
} = require('./models');

const seed = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to MySQL');

    // Drop and recreate all tables (DESTRUCTIVE – clears all data)
    await syncDB({ force: true });
    console.log('✅ All tables created fresh');

    // ── Categories ────────────────────────────────────────────────────────────
    const cats = await Category.bulkCreate([
      { name: 'Burgers', icon: 'hamburger',  order: 1 },
      { name: 'Pizza',   icon: 'pizza',      order: 2 },
      { name: 'Rice',    icon: 'rice',       order: 3 },
      { name: 'Soups',   icon: 'bowl-mix',   order: 4 },
      { name: 'Snacks',  icon: 'baguette',   order: 5 },
      { name: 'Drinks',  icon: 'cup-water',  order: 6 }
    ]);
    console.log('✅ Categories seeded');

    // ── Users ────────────────────────────────────────────────────────────────
    const admin   = await User.create({ name: 'Admin User',   email: 'admin@winnerson.com',  password: 'password123', role: 'admin',     state: 'Lagos',  phone: '+234 800 000 0001' });
    const owner1  = await User.create({ name: 'Owner Chidi',  email: 'owner@winnerson.com',  password: 'password123', role: 'owner',     state: 'Lagos',  phone: '+234 800 111 2222' });
    const owner2  = await User.create({ name: 'Owner Amara',  email: 'owner2@winnerson.com', password: 'password123', role: 'owner',     state: 'Abuja',  phone: '+234 800 333 4444' });
    const driver1 = await User.create({ name: 'Driver Emeka', email: 'driver@winnerson.com', password: 'password123', role: 'driver',    state: 'Lagos',  phone: '+234 801 555 6666', vehicle: { model: 'Toyota Hiace', plate: 'LND-214-XA' } });
    const cust1   = await User.create({ name: 'Test Customer',email: 'customer@winnerson.com',password: 'password123',role: 'customer',  state: 'Lagos',  phone: '+234 802 777 8888' });
    console.log('✅ Users seeded');
    console.log('   Admin login   → admin@winnerson.com    / password123');
    console.log('   Owner login   → owner@winnerson.com    / password123');
    console.log('   Driver login  → driver@winnerson.com   / password123');
    console.log('   Customer login→ customer@winnerson.com / password123');

    // ── Restaurants ───────────────────────────────────────────────────────────
    const rest1 = await Restaurant.create({
      name: 'Chidi\'s Kitchen', ownerId: owner1.id, address: '12 Broad Street, Lagos',
      cuisine: 'Nigerian', rating: 4.7, reviews: 120, time: '20-30 min', fee: 'Free',
      image:  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80',
      banner: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&q=80',
      isOpen: true, bankName: 'GTBank', accountNumber: '0123456789', accountName: 'Chidi Okonkwo'
    });
    const rest2 = await Restaurant.create({
      name: 'Amara\'s Bites', ownerId: owner2.id, address: '5 Wuse Zone, Abuja',
      cuisine: 'Continental', rating: 4.5, reviews: 80, time: '25-35 min', fee: '₦200',
      image:  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
      banner: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&q=80',
      isOpen: true
    });
    console.log('✅ Restaurants seeded');

    // ── Menu Items ────────────────────────────────────────────────────────────
    await MenuItem.bulkCreate([
      { restaurantId: rest1.id, name: 'Jollof Rice',    price: 1500, category: 'Rice',    image: 'https://images.unsplash.com/photo-1512058560366-cd242d458690?w=800&q=80', calories: 420, rating: 4.8, reviews: 50, tag: 'Bestseller' },
      { restaurantId: rest1.id, name: 'Egusi Soup',     price: 1800, category: 'Soups',   image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800&q=80',  calories: 350, rating: 4.6, reviews: 30 },
      { restaurantId: rest1.id, name: 'Suya Skewer',    price: 1200, category: 'Snacks',  image: 'https://images.unsplash.com/photo-1546241072-48010ad28c2c?w=800&q=80',  calories: 280, rating: 4.9, reviews: 70, tag: 'Popular' },
      { restaurantId: rest1.id, name: 'Chapman',        price:  600, category: 'Drinks',  image: 'https://images.unsplash.com/photo-1541167760496-162955ed8a9f?w=800&q=80', calories: 90, rating: 4.4, reviews: 20 },
      { restaurantId: rest2.id, name: 'Chicken Burger', price: 2500, category: 'Burgers', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80', calories: 560, rating: 4.7, reviews: 45, tag: 'Bestseller' },
      { restaurantId: rest2.id, name: 'Margherita Pizza',price:3000, category: 'Pizza',   image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80', calories: 700, rating: 4.5, reviews: 35 },
      { restaurantId: rest2.id, name: 'Pasta Alfredo',  price: 2200, category: 'Snacks',  image: 'https://images.unsplash.com/photo-1473093226795-af9932fe5856?w=800&q=80', calories: 480, rating: 4.6, reviews: 28 }
    ]);
    console.log('✅ Menu items seeded');

    // ── Routes (Bus) ──────────────────────────────────────────────────────────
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
    await RouteAmenity.bulkCreate([
      { routeId: route2.id, amenity: 'AC' }
    ]);
    console.log('✅ Bus routes seeded');

    // ── Sample Orders ─────────────────────────────────────────────────────────
    const order1 = await Order.create({
      customerId: cust1.id, restaurantId: rest1.id, total: 4500, status: 'completed', note: 'No pepper please'
    });
    await OrderItem.bulkCreate([
      { orderId: order1.id, name: 'Jollof Rice', qty: 2, price: 1500 },
      { orderId: order1.id, name: 'Chapman',     qty: 1, price:  600 },
      { orderId: order1.id, name: 'Egusi Soup',  qty: 1, price: 1800 }
    ]);
    console.log('✅ Sample order seeded');

    // ── Sample Booking ────────────────────────────────────────────────────────
    await Booking.create({
      passengerId: cust1.id, routeId: route1.id, seatNo: 3,
      bookingRef: 'WP-7412', price: 1500, fee: 150, total: 1650
    });
    console.log('✅ Sample booking seeded');

    // ── Settings ──────────────────────────────────────────────────────────────
    await Settings.bulkCreate([
      { key: 'googleLoginActive', value: true },
      { key: 'appleLoginActive',  value: true },
      { key: 'resendFromEmail',   value: 'onboarding@resend.dev' }
    ]);
    console.log('✅ Settings seeded');

    console.log('\n🎉 Database seeded successfully! You can now start the server with: node server.js');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    console.error(err);
    process.exit(1);
  }
};

seed();
