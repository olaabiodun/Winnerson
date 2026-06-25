const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Restaurant = sequelize.define('Restaurant', {
  id:              { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name:            { type: DataTypes.STRING(150), allowNull: false },
  ownerId:         { type: DataTypes.INTEGER, allowNull: false, field: 'owner_id' },
  address:         { type: DataTypes.STRING(255) },
  cuisine:         { type: DataTypes.STRING(100) },
  rating:          { type: DataTypes.FLOAT, defaultValue: 0 },
  reviews:         { type: DataTypes.INTEGER, defaultValue: 0 },
  time:            { type: DataTypes.STRING(50), defaultValue: '20-30 min' },
  fee:             { type: DataTypes.STRING(50), defaultValue: 'Free' },
  image:           { type: DataTypes.STRING(500) },
  isOpen:          { type: DataTypes.BOOLEAN, defaultValue: true },
  banner:          { type: DataTypes.STRING(500) },
  withdrawnAmount: { type: DataTypes.FLOAT, defaultValue: 0 },
  bankName:        { type: DataTypes.STRING(100), defaultValue: '' },
  accountNumber:   { type: DataTypes.STRING(50), defaultValue: '' },
  accountName:     { type: DataTypes.STRING(100), defaultValue: '' }
}, {
  tableName: 'restaurants',
  timestamps: true,
  underscored: false
});

Restaurant.prototype.toJSON = function () {
  const v = Object.assign({}, this.get());
  v._id = v.id;
  return v;
};

module.exports = Restaurant;
