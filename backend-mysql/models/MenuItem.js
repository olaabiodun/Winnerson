const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const MenuItem = sequelize.define('MenuItem', {
  id:           { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  restaurantId: { type: DataTypes.INTEGER, allowNull: false, field: 'restaurant_id' },
  name:         { type: DataTypes.STRING(150), allowNull: false },
  price:        { type: DataTypes.FLOAT, allowNull: false },
  category:     { type: DataTypes.STRING(100), allowNull: false },
  description:  { type: DataTypes.TEXT },
  image:        { type: DataTypes.STRING(500) },
  calories:     { type: DataTypes.INTEGER, defaultValue: 0 },
  rating:       { type: DataTypes.FLOAT, defaultValue: 0 },
  reviews:      { type: DataTypes.INTEGER, defaultValue: 0 },
  time:         { type: DataTypes.STRING(50), defaultValue: '15-25' },
  available:    { type: DataTypes.BOOLEAN, defaultValue: true },
  tag:          { type: DataTypes.STRING(50) }
}, {
  tableName: 'menu_items',
  timestamps: true
});

MenuItem.prototype.toJSON = function () {
  const v = Object.assign({}, this.get());
  v._id = v.id;
  return v;
};

module.exports = MenuItem;
