// Central registry: loads all models and defines associations
const sequelize = require('../config/db');

const User         = require('./User');
const Restaurant   = require('./Restaurant');
const MenuItem     = require('./MenuItem');
const Category     = require('./Category');
const Order        = require('./Order');
const OrderItem    = require('./OrderItem');
const Route        = require('./Route');
const RouteAmenity = require('./RouteAmenity');
const Booking      = require('./Booking');
const Notification = require('./Notification');
const Settings     = require('./Settings');
const Withdrawal   = require('./Withdrawal');

// ── Associations ──────────────────────────────────────────────────────────────

// Restaurant ↔ User (owner)
Restaurant.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });
User.hasMany(Restaurant,   { foreignKey: 'owner_id', as: 'restaurants' });

// MenuItem ↔ Restaurant
MenuItem.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });
Restaurant.hasMany(MenuItem,   { foreignKey: 'restaurant_id', as: 'menuItems' });

// Order ↔ User (customer)
Order.belongsTo(User,   { foreignKey: 'customer_id', as: 'customer' });
User.hasMany(Order,     { foreignKey: 'customer_id', as: 'orders' });

// Order ↔ Restaurant
Order.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });
Restaurant.hasMany(Order,   { foreignKey: 'restaurant_id', as: 'orders' });

// OrderItem ↔ Order
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
Order.hasMany(OrderItem,   { foreignKey: 'order_id', as: 'items' });

// Route ↔ User (driver)
Route.belongsTo(User, { foreignKey: 'driver_id', as: 'driver' });
User.hasMany(Route,   { foreignKey: 'driver_id', as: 'routes' });

// RouteAmenity ↔ Route
RouteAmenity.belongsTo(Route, { foreignKey: 'route_id' });
Route.hasMany(RouteAmenity,   { foreignKey: 'route_id', as: 'amenities' });

// Booking ↔ User (passenger)
Booking.belongsTo(User, { foreignKey: 'passenger_id', as: 'passenger' });
User.hasMany(Booking,   { foreignKey: 'passenger_id', as: 'bookings' });

// Booking ↔ Route
Booking.belongsTo(Route, { foreignKey: 'route_id', as: 'route' });
Route.hasMany(Booking,   { foreignKey: 'route_id', as: 'bookings' });

// Notification ↔ User
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(Notification,   { foreignKey: 'user_id', as: 'notifications' });

// Withdrawal ↔ Restaurant
Withdrawal.belongsTo(Restaurant, { foreignKey: 'restaurant_id', as: 'restaurant' });
Restaurant.hasMany(Withdrawal,   { foreignKey: 'restaurant_id', as: 'withdrawals' });

// Withdrawal ↔ User (owner)
Withdrawal.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });
User.hasMany(Withdrawal,   { foreignKey: 'owner_id', as: 'withdrawals' });

// ── Sync helper (called from server.js / seed.js) ──────────────────────────
const syncDB = async (options = {}) => {
  await sequelize.sync(options);
};

module.exports = {
  sequelize,
  syncDB,
  User, Restaurant, MenuItem, Category,
  Order, OrderItem,
  Route, RouteAmenity,
  Booking, Notification, Settings, Withdrawal
};
