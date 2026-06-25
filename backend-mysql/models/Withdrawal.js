const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Withdrawal = sequelize.define('Withdrawal', {
  id:             { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  restaurantId:   { type: DataTypes.INTEGER, allowNull: false, field: 'restaurant_id' },
  restaurantName: { type: DataTypes.STRING(150), allowNull: false },
  ownerId:        { type: DataTypes.INTEGER, allowNull: false, field: 'owner_id' },
  amount:         { type: DataTypes.FLOAT, allowNull: false },
  bankName:       { type: DataTypes.STRING(100), allowNull: false },
  accountNumber:  { type: DataTypes.STRING(50), allowNull: false },
  accountName:    { type: DataTypes.STRING(100), allowNull: false },
  status:         {
    type: DataTypes.ENUM('pending','completed','cancelled'),
    defaultValue: 'pending'
  }
}, {
  tableName: 'withdrawals',
  timestamps: true,
  updatedAt: false
});

Withdrawal.prototype.toJSON = function () {
  const v = Object.assign({}, this.get());
  v._id = v.id;
  // Expose nested bankDetails object the same way MongoDB did
  v.bankDetails = { bankName: v.bankName, accountNumber: v.accountNumber, accountName: v.accountName };
  return v;
};

module.exports = Withdrawal;
