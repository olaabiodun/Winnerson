const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Order = sequelize.define('Order', {
  id:           { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  customerId:   { type: DataTypes.INTEGER, allowNull: false, field: 'customer_id' },
  restaurantId: { type: DataTypes.INTEGER, allowNull: false, field: 'restaurant_id' },
  total:        { type: DataTypes.FLOAT, allowNull: false },
  status:       {
    type: DataTypes.ENUM('pending','preparing','ready','on-the-way','delivered','completed','cancelled'),
    defaultValue: 'pending'
  },
  note: { type: DataTypes.TEXT }
}, {
  tableName: 'orders',
  timestamps: true
});

Order.prototype.toJSON = function () {
  const v = Object.assign({}, this.get());
  v._id = v.id;
  return v;
};

module.exports = Order;
