// backend/Model/Truck.js
const mongoose = require("mongoose");

const truckSchema = new mongoose.Schema({
  truckNumber: { type: String, required: true, unique: true },
  driver: { type: mongoose.Schema.Types.ObjectId, ref: "Driver" },
  currentLocation: {
    type: { type: String, enum: ["Point"], default: "Point" },
    coordinates: { type: [Number], default: [0, 0] } // [lon, lat]
  },
  status: { type: String, enum: ["idle", "enroute", "delivered"], default: "idle" },
}, { timestamps: true });

truckSchema.index({ currentLocation: "2dsphere" });

module.exports = mongoose.model("Truck", truckSchema);
