// Backend/Model/AssignedTruckModel.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const assignedTruckSchema = new Schema(
  {
    truckID: { type: Schema.Types.ObjectId, ref: "Truck", required: true },
    driverID: { type: Schema.Types.ObjectId, ref: "Driver", required: true },
    deliveryCoordinatorID: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: { type: Date, required: true },
  },
  { timestamps: true }
);

// Ensure uniqueness
// assignedTruckSchema.index(
//   { truckID: 1, driverID: 1, deliveryCoordinatorID: 1, date: 1 },
//   { unique: true }
// );

// One truck per day
assignedTruckSchema.index({ truckID: 1, date: 1 }, { unique: true });

// One driver per day
assignedTruckSchema.index({ driverID: 1, date: 1 }, { unique: true });

// One delivery coordinator per day
assignedTruckSchema.index(
  { deliveryCoordinatorID: 1, date: 1 },
  { unique: true }
);

// Use safe model creation to prevent OverwriteModelError
const AssignedTruck =
  mongoose.models.AssignedTruck ||
  mongoose.model("AssignedTruck", assignedTruckSchema);
module.exports = AssignedTruck;
