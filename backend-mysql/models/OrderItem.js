const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

// Normalised table for order line-items (was embedded array in MongoDB)
const OrderItem = sequelize.define('OrderItem', {
  id:      { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  orderId: { type: DataTypes.INTEGER, allowNull: false, field: 'order_id' },
  name:    { type: DataTypes.STRING(150), allowNull: false },
  qty:     { type: DataTypes.INTEGER, allowNull: false },
  price:   { type: DataTypes.FLOAT, allowNull: false }
}, {
  tableName: 'order_items',
  timestamps: false
});

OrderItem.prototype.toJSON = function () {
  const v = Object.assign({}, this.get());
  v._id = v.id;
  return v;
};

module.exports = OrderItem;
