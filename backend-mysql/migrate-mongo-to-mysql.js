/**
 * migrate-mongo-to-mysql.js
 * Bridges data from MongoDB Atlas to MySQL cPanel.
 * Reads MongoDB, performs relational mapping (ObjectIds -> auto-incrementing integers),
 * and POSTs the formatted dataset to the cPanel /api/migrate endpoint.
 *
 * Run with: node migrate-mongo-to-mysql.js [CPANEL_BASE_URL]
 * Example: node migrate-mongo-to-mysql.js https://api.winnersonplexus.com
 */

const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const MONGO_URI = 'mongodb+srv://abiodun2035_db_user:lyIG9XH3WYeczzvE@winnerson.4mjo3w4.mongodb.net/winnerson_plexus?retryWrites=true&w=majority&appName=winnerson';
const DEST_BASE_URL = process.argv[2] || 'http://localhost:8084';
const SECRET = 'winnerson_migrate_2026';

const runMigration = async () => {
  console.log('🔌 Connecting to MongoDB Atlas...');
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB!');

    const db = mongoose.connection.db;

    // Fetch all documents from MongoDB collections
    console.log('📦 Fetching collections from MongoDB...');
    
    const categoriesRaw = await db.collection('categories').find({}).toArray();
    const usersRaw = await db.collection('users').find({}).toArray();
    const restaurantsRaw = await db.collection('restaurants').find({}).toArray();
    const menuItemsRaw = await db.collection('menuitems').find({}).toArray();
    const routesRaw = await db.collection('routes').find({}).toArray();
    const bookingsRaw = await db.collection('bookings').find({}).toArray();
    const notificationsRaw = await db.collection('notifications').find({}).toArray();
    const settingsRaw = await db.collection('settings').find({}).toArray();
    const ordersRaw = await db.collection('orders').find({}).toArray();
    const withdrawalsRaw = await db.collection('withdrawals').find({}).toArray();

    console.log(`📊 Retrieved document counts:
    - Categories: ${categoriesRaw.length}
    - Users: ${usersRaw.length}
    - Restaurants: ${restaurantsRaw.length}
    - Menu Items: ${menuItemsRaw.length}
    - Routes: ${routesRaw.length}
    - Bookings: ${bookingsRaw.length}
    - Notifications: ${notificationsRaw.length}
    - Settings: ${settingsRaw.length}
    - Orders: ${ordersRaw.length}
    - Withdrawals: ${withdrawalsRaw.length}
    `);

    // ── Mapping Tables (String ObjectId -> Integer ID) ─────────────────────────
    const categoryMap = {};
    const userMap = {};
    const restaurantMap = {};
    const menuItemMap = {};
    const routeMap = {};
    const orderMap = {};

    // 1. Categories
    const categories = categoriesRaw.map((doc, idx) => {
      const newId = idx + 1;
      categoryMap[doc._id.toString()] = newId;
      return {
        id: newId,
        name: doc.name,
        icon: doc.icon,
        order: doc.order || 0,
        createdAt: doc.createdAt || new Date(),
        updatedAt: doc.updatedAt || new Date()
      };
    });

    // 2. Users
    const emailCounts = {};
    const users = usersRaw.map((doc, idx) => {
      const newId = idx + 1;
      userMap[doc._id.toString()] = newId;

      let email = doc.email ? doc.email.toLowerCase().trim() : '';
      if (email) {
        if (emailCounts[email]) {
          const suffix = doc.role ? `+${doc.role}` : `+dup${emailCounts[email]}`;
          const parts = email.split('@');
          email = `${parts[0]}${suffix}@${parts[1]}`;
          console.log(`⚠️ Resolving duplicate email for user "${doc.name}": "${doc.email}" -> "${email}"`);
        }
        emailCounts[email] = (emailCounts[email] || 0) + 1;
      } else {
        email = `no_email_${newId}@test.com`;
      }

      return {
        id: newId,
        name: doc.name,
        email: email,
        password: doc.password, // Pre-hashed password
        role: doc.role || 'customer',
        phone: doc.phone || null,
        state: doc.state || null,
        address: doc.address || null,
        paymentMethods: doc.paymentMethods || [],
        avatar: doc.avatar || null,
        vehicle: doc.vehicle || {},
        favoriteDishes: doc.favoriteDishes || [],
        favoriteRestaurants: doc.favoriteRestaurants || [],
        resetPasswordCode: doc.resetPasswordCode || null,
        resetPasswordExpire: doc.resetPasswordExpire || null,
        createdAt: doc.createdAt || new Date(),
        updatedAt: doc.updatedAt || new Date()
      };
    });

    // 3. Restaurants
    const restaurants = restaurantsRaw.map((doc, idx) => {
      const newId = idx + 1;
      restaurantMap[doc._id.toString()] = newId;
      
      const ownerMongoId = doc.owner ? doc.owner.toString() : null;
      const ownerId = userMap[ownerMongoId] || null;

      return {
        id: newId,
        owner_id: ownerId,
        name: doc.name,
        address: doc.address || null,
        cuisine: doc.cuisine || null,
        rating: doc.rating || 0.0,
        reviews: doc.reviews || 0,
        time: doc.time || '20-30 min',
        fee: doc.fee || 'Free',
        image: doc.image || null,
        isOpen: doc.isOpen !== undefined ? doc.isOpen : true,
        banner: doc.banner || null,
        withdrawnAmount: doc.withdrawnAmount || 0,
        bankName: doc.bankName || '',
        accountNumber: doc.accountNumber || '',
        accountName: doc.accountName || '',
        createdAt: doc.createdAt || new Date(),
        updatedAt: doc.updatedAt || new Date()
      };
    });

    // 4. Menu Items
    const menuItems = menuItemsRaw.map((doc, idx) => {
      const newId = idx + 1;
      menuItemMap[doc._id.toString()] = newId;

      const restMongoId = doc.restaurant ? doc.restaurant.toString() : null;
      const restaurantId = restaurantMap[restMongoId] || null;

      return {
        id: newId,
        restaurant_id: restaurantId,
        name: doc.name,
        price: doc.price,
        category: doc.category,
        description: doc.description || null,
        image: doc.image || null,
        calories: doc.calories || 0,
        rating: doc.rating || 0.0,
        reviews: doc.reviews || 0,
        time: doc.time || '15-25 min',
        available: doc.available !== undefined ? doc.available : true,
        tag: doc.tag || null,
        createdAt: doc.createdAt || new Date(),
        updatedAt: doc.updatedAt || new Date()
      };
    });

    // Post-process Users' favoriteDishes & favoriteRestaurants to use Integer IDs
    users.forEach(u => {
      if (Array.isArray(u.favoriteDishes)) {
        u.favoriteDishes = u.favoriteDishes
          .map(dId => menuItemMap[dId.toString()])
          .filter(Boolean);
      }
      if (Array.isArray(u.favoriteRestaurants)) {
        u.favoriteRestaurants = u.favoriteRestaurants
          .map(rId => restaurantMap[rId.toString()])
          .filter(Boolean);
      }
    });

    // 5. Routes & RouteAmenities
    const routeAmenities = [];
    const routes = routesRaw.map((doc, idx) => {
      const newId = idx + 1;
      routeMap[doc._id.toString()] = newId;

      const driverMongoId = doc.driver ? doc.driver.toString() : null;
      const driverId = userMap[driverMongoId] || null;

      // Extract amenities
      if (Array.isArray(doc.amenities)) {
        doc.amenities.forEach(amenity => {
          routeAmenities.push({
            route_id: newId,
            amenity,
            createdAt: new Date(),
            updatedAt: new Date()
          });
        });
      }

      return {
        id: newId,
        driver_id: driverId,
        from: doc.from,
        to: doc.to,
        departureTime: doc.departureTime,
        arrivalTime: doc.arrivalTime,
        duration: doc.duration || null,
        date: doc.date,
        price: doc.price,
        seats: doc.seats,
        seatsLeft: doc.seatsLeft,
        busType: doc.busType,
        rating: doc.rating || 5.0,
        reviews: doc.reviews || 0,
        status: doc.status || 'scheduled',
        vehicleModel: doc.vehicle ? doc.vehicle.model : null,
        vehiclePlate: doc.vehicle ? doc.vehicle.plate : null,
        createdAt: doc.createdAt || new Date(),
        updatedAt: doc.updatedAt || new Date()
      };
    });

    // 6. Bookings
    const bookings = bookingsRaw.map((doc, idx) => {
      const passengerMongoId = doc.passenger ? doc.passenger.toString() : null;
      const passengerId = userMap[passengerMongoId] || null;

      const routeMongoId = doc.route ? doc.route.toString() : null;
      const routeId = routeMap[routeMongoId] || null;

      return {
        id: idx + 1,
        passenger_id: passengerId,
        route_id: routeId,
        seatNo: doc.seatNo || null,
        bookingRef: doc.bookingRef,
        price: doc.price || 0,
        fee: doc.fee || 0,
        total: doc.total || 0,
        status: doc.status || 'active',
        createdAt: doc.createdAt || new Date(),
        updatedAt: doc.updatedAt || new Date()
      };
    });

    // 7. Notifications
    const notifications = notificationsRaw.map((doc, idx) => {
      const userMongoId = doc.user ? doc.user.toString() : null;
      const userId = userMap[userMongoId] || null;

      return {
        id: idx + 1,
        user_id: userId,
        title: doc.title,
        message: doc.message,
        type: doc.type || 'system',
        icon: doc.icon || 'bell-outline',
        color: doc.color || '#2D3436',
        isRead: doc.isRead !== undefined ? doc.isRead : false,
        metadata: doc.metadata || {},
        createdAt: doc.createdAt || new Date(),
        updatedAt: doc.updatedAt || new Date()
      };
    });

    // 8. Settings
    const settings = settingsRaw.map((doc, idx) => {
      return {
        id: idx + 1,
        key: doc.key,
        value: doc.value,
        createdAt: doc.createdAt || new Date(),
        updatedAt: doc.updatedAt || new Date()
      };
    });

    // 9. Orders & OrderItems
    const orderItems = [];
    const orders = ordersRaw.map((doc, idx) => {
      const newId = idx + 1;
      orderMap[doc._id.toString()] = newId;

      const custMongoId = doc.customer ? doc.customer.toString() : null;
      const customerId = userMap[custMongoId] || null;

      const restMongoId = doc.restaurant ? doc.restaurant.toString() : null;
      const restaurantId = restaurantMap[restMongoId] || null;

      // Extract items
      if (Array.isArray(doc.items)) {
        doc.items.forEach(item => {
          orderItems.push({
            order_id: newId,
            name: item.name,
            qty: item.qty,
            price: item.price,
            createdAt: doc.createdAt || new Date(),
            updatedAt: doc.updatedAt || new Date()
          });
        });
      }

      return {
        id: newId,
        customer_id: customerId,
        restaurant_id: restaurantId,
        total: doc.total,
        status: doc.status || 'pending',
        note: doc.note || null,
        createdAt: doc.createdAt || new Date(),
        updatedAt: doc.updatedAt || new Date()
      };
    });

    // 10. Withdrawals
    const withdrawals = withdrawalsRaw.map((doc, idx) => {
      const restMongoId = doc.restaurant ? doc.restaurant.toString() : null;
      const restaurantId = restaurantMap[restMongoId] || null;

      const ownerMongoId = doc.owner ? doc.owner.toString() : null;
      const ownerId = userMap[ownerMongoId] || null;

      const bank = doc.bankDetails || {};

      return {
        id: idx + 1,
        restaurant_id: restaurantId,
        restaurantName: doc.restaurantName,
        owner_id: ownerId,
        amount: doc.amount,
        bankName: bank.bankName || '',
        accountNumber: bank.accountNumber || '',
        accountName: bank.accountName || '',
        status: doc.status || 'pending',
        createdAt: doc.createdAt || new Date(),
        updatedAt: doc.updatedAt || new Date()
      };
    });

    console.log('✅ Transformation and mapping complete.');

    // ── Build Payload ──────────────────────────────────────────────────────────
    const payload = {
      categories,
      users,
      restaurants,
      menuItems,
      routes,
      routeAmenities,
      bookings,
      notifications,
      settings,
      orders,
      orderItems,
      withdrawals
    };

    const targetUrl = `${DEST_BASE_URL.replace(/\/$/, '')}/api/migrate?secret=${SECRET}`;
    console.log(`📤 Sending payload to: ${targetUrl}...`);

    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    if (response.ok) {
      console.log('🎉 Migration successful!');
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.error('❌ Migration failed:', result);
    }

  } catch (err) {
    console.error('🚨 Error running migration:', err);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB.');
  }
};

runMigration();
