const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Booking = sequelize.define('Booking', {
  id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  passengerId: { type: DataTypes.INTEGER, allowNull: false, field: 'passenger_id' },
  routeId:     { type: DataTypes.INTEGER, allowNull: false, field: 'route_id' },
  seatNo:      { type: DataTypes.INTEGER },
  bookingRef:  { type: DataTypes.STRING(20), unique: true },
  price:       { type: DataTypes.FLOAT },
  fee:         { type: DataTypes.FLOAT },
  total:       { type: DataTypes.FLOAT },
  status:      {
    type: DataTypes.ENUM('active','used','cancelled'),
    defaultValue: 'active'
  }
}, {
  tableName: 'bookings',
  timestamps: true
});

Booking.prototype.toJSON = function () {
  const v = Object.assign({}, this.get());
  v._id = v.id;
  return v;
};

module.exports = Booking;
