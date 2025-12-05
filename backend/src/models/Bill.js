// backend/src/models/Bill.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Bill = sequelize.define('Bill', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    billNumber: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    time: {
      type: DataTypes.TIME,
      allowNull: false
    },
    vehicleNumber: {
      type: DataTypes.STRING,
      allowNull: false
    },
    packageCategory: {
      type: DataTypes.STRING,
      allowNull: false
    },
    numberOfPackages: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    ratePerPackage: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    gstNumber: {
      type: DataTypes.STRING
    },
    customerName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    fromLocation: {
      type: DataTypes.STRING,
      allowNull: false
    },
    toLocation: {
      type: DataTypes.STRING,
      allowNull: false
    },
    totalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    gstAmount: {
      type: DataTypes.DECIMAL(10, 2)
    },
    finalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('pending', 'paid', 'cancelled'),
      defaultValue: 'pending'
    },
    paymentQR: {
      type: DataTypes.TEXT
    },
    createdBy: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    customerId: {
      type: DataTypes.INTEGER,
      references: {
        model: 'Customers',
        key: 'id'
      }
    }
  });
  return Bill;
};
