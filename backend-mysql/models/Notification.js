const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Notification = sequelize.define('Notification', {
  id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId:   { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
  title:    { type: DataTypes.STRING(200), allowNull: false },
  message:  { type: DataTypes.TEXT, allowNull: false },
  type:     { type: DataTypes.ENUM('order','promo','system'), defaultValue: 'system' },
  icon:     { type: DataTypes.STRING(100), defaultValue: 'bell-outline' },
  color:    { type: DataTypes.STRING(20), defaultValue: '#2D3436' },
  isRead:   { type: DataTypes.BOOLEAN, defaultValue: false },
  metadata: { type: DataTypes.JSON, defaultValue: {} }
}, {
  tableName: 'notifications',
  timestamps: true,
  updatedAt: false
});

Notification.prototype.toJSON = function () {
  const v = Object.assign({}, this.get());
  v._id = v.id;
  return v;
};

module.exports = Notification;
