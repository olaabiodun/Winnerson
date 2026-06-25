const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/db');

const User = sequelize.define('User', {
  id:                 { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name:               { type: DataTypes.STRING(100), allowNull: false },
  email:              { type: DataTypes.STRING(150), allowNull: false, unique: true },
  password:           { type: DataTypes.STRING(255), allowNull: false },
  role:               { type: DataTypes.ENUM('customer','owner','driver','passenger','admin'), defaultValue: 'customer' },
  phone:              { type: DataTypes.STRING(30) },
  state:              { type: DataTypes.STRING(100) },
  address:            { type: DataTypes.STRING(255) },
  paymentMethods:     { type: DataTypes.JSON, defaultValue: [] },
  avatar:             { type: DataTypes.STRING(500) },
  vehicle:            { type: DataTypes.JSON, defaultValue: {} },
  favoriteDishes:     { type: DataTypes.JSON, defaultValue: [] },
  favoriteRestaurants:{ type: DataTypes.JSON, defaultValue: [] },
  resetPasswordCode:  { type: DataTypes.STRING(10) },
  resetPasswordExpire:{ type: DataTypes.DATE }
}, {
  tableName: 'users',
  timestamps: true,
  hooks: {
    beforeCreate: async (user) => {
      if (user.password) user.password = await bcrypt.hash(user.password, 10);
    },
    beforeUpdate: async (user) => {
      if (user.changed('password')) user.password = await bcrypt.hash(user.password, 10);
    }
  }
});

// Instance method: compare plain password against hash
User.prototype.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Add _id alias so frontend stays compatible with MongoDB responses
User.prototype.toJSON = function () {
  const v = Object.assign({}, this.get());
  v._id = v.id;
  return v;
};

module.exports = User;
