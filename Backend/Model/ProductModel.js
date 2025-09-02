const mongoose = require('mongoose');
const { Schema } = mongoose;

const productSchema = new Schema({
  productName: { type: String, required: true },
  productDescription: { type: String },
  category: { type: String },
  price: { type: Number, required: true }
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);
module.exports = Product;
