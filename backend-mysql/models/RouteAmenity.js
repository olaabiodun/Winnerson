const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

// Normalised table for route amenities (was embedded array in MongoDB)
const RouteAmenity = sequelize.define('RouteAmenity', {
  id:      { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  routeId: { type: DataTypes.INTEGER, allowNull: false, field: 'route_id' },
  amenity: { type: DataTypes.STRING(100) }
}, {
  tableName: 'route_amenities',
  timestamps: false
});

module.exports = RouteAmenity;
