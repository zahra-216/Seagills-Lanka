const mongoose = require("mongoose");
const { Schema } = mongoose;

const manageProductStockSchema = new Schema(
  {
    productID: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    stockLevel: { type: Number, required: true },
    lastRestockedDate: { type: Date },
  },
  { timestamps: true }
);

// Optional: unique per product
manageProductStockSchema.index({ productID: 1 }, { unique: true });

const ManageProductStock =
  mongoose.models.ManageProductStock ||
  mongoose.model("ManageProductStock", manageProductStockSchema);

module.exports = ManageProductStock;
