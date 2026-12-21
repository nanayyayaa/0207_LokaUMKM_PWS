const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('Order', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  customer_name: { type: DataTypes.STRING(100), allowNull: false },
  order_date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  total_price: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  status: { type: DataTypes.ENUM('process', 'finish', 'cancelled'), defaultValue: 'process' },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
}, { tableName: 'orders', timestamps: true });

module.exports = Order;