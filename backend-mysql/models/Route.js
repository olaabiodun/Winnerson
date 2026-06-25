const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Route = sequelize.define('Route', {
  id:            { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  driverId:      { type: DataTypes.INTEGER, allowNull: false, field: 'driver_id' },
  // 'from' / 'to' are SQL reserved words - map via field option so Sequelize quotes them
  from:          { type: DataTypes.STRING(150), allowNull: false, field: 'from_location' },
  to:            { type: DataTypes.STRING(150), allowNull: false, field: 'to_location' },
  departureTime: { type: DataTypes.STRING(50), allowNull: false },
  arrivalTime:   { type: DataTypes.STRING(50), allowNull: false },
  duration:      { type: DataTypes.STRING(50) },
  date:          { type: DataTypes.STRING(30), allowNull: false },
  price:         { type: DataTypes.FLOAT, allowNull: false },
  seats:         { type: DataTypes.INTEGER, allowNull: false },
  seatsLeft:     { type: DataTypes.INTEGER, allowNull: false },
  busType:       { type: DataTypes.STRING(100), allowNull: false },
  vehicleModel:  { type: DataTypes.STRING(100) },
  vehiclePlate:  { type: DataTypes.STRING(30) },
  rating:        { type: DataTypes.FLOAT, defaultValue: 5.0 },
  reviews:       { type: DataTypes.INTEGER, defaultValue: 0 },
  status:        {
    type: DataTypes.ENUM('scheduled','active','completed','cancelled'),
    defaultValue: 'scheduled'
  }
}, {
  tableName: 'routes',
  timestamps: true
});

Route.prototype.toJSON = function () {
  const v = Object.assign({}, this.get());
  v._id = v.id;
  // Expose nested vehicle object the same way MongoDB did
  v.vehicle = { model: v.vehicleModel, plate: v.vehiclePlate };
  return v;
};

module.exports = Route;
