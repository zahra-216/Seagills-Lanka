const mongoose = require("mongoose");

const assignedTruckSchema = new mongoose.Schema({
  truckID: { type: mongoose.Schema.Types.ObjectId, ref: "Truck", required: true },
  driverID: { type: mongoose.Schema.Types.ObjectId, ref: "TruckDriver", required: true },
  deliveryCoordinatorID: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  date: { type: Date, required: true }
}, { timestamps: true });

const AssignedTruck = mongoose.models.AssignedTruck || mongoose.model("AssignedTruck", assignedTruckSchema);
module.exports = AssignedTruck;
