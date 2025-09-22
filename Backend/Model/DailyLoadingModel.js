const mongoose = require("mongoose");
const { Schema } = mongoose;

const dailyLoadingSchema = new Schema(
  {
    truckID: { type: Schema.Types.ObjectId, ref: "Truck", required: true },
    coordinatorID: { type: Schema.Types.ObjectId, ref: "User", required: true },
    category: {
      type: String,
      enum: ["fish", "meat", "veg & spices", "fruits"],
      required: true,
    },
    date: { type: Date, required: true },

    loadedItems: [
      {
        productID: {
          type: Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: { type: Number, required: true },
        unit: {
          type: String,
          enum: ["kg", "g", "nos", "pcs", "bunch"],
          required: true,
        },
        notes: { type: String },
      },
    ],

    totalWeight: { type: Number },
    loadingStartTime: { type: String },
    loadingEndTime: { type: String },
    status: {
      type: String,
      enum: ["loading", "completed", "departed"],
      default: "loading",
    },
  },
  { timestamps: true }
);

// Prevent duplicate truck assignments on same date
dailyLoadingSchema.index({ truckID: 1, date: 1 }, { unique: true });

const DailyLoading = mongoose.model("DailyLoading", dailyLoadingSchema);
module.exports = DailyLoading;
