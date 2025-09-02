const mongoose = require('mongoose');
const { Schema } = mongoose;

// Base User Schema
const userSchema = new Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  firstName: { type: String },
  lastName: { type: String },
  email: { type: String, unique: true },
  telephone: { type: String },
  role: { 
    type: String, 
    required: true, 
    enum: ['Admin', 'RegisteredCustomer', 'StockManager', 'DeliveryCoordinator'] 
  }
}, { discriminatorKey: 'role', timestamps: true });

const User = mongoose.model('User', userSchema);

// Admin - no extra fields, just a discriminator
const Admin = User.discriminator('Admin', new Schema({}));

// RegisteredCustomer - no extra fields
const RegisteredCustomer = User.discriminator('RegisteredCustomer', new Schema({}));

// StockManager - no extra fields
const StockManager = User.discriminator('StockManager', new Schema({}));

// DeliveryCoordinator - has branchID
const DeliveryCoordinator = User.discriminator('DeliveryCoordinator', new Schema({
  branchID: { type: Schema.Types.ObjectId, ref: 'Branch', required: true }
}));

module.exports = {
  User,
  Admin,
  RegisteredCustomer,
  StockManager,
  DeliveryCoordinator
};
