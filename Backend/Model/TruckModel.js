// backend/Model/Truck.js
const mongoose = require("mongoose");

const truckSchema = new mongoose.Schema({
  truckNumber: { type: String, required: true, unique: true }, // truck identifier
  colour: { type: String }, // optional, if you want to store color
  driver: { type: mongoose.Schema.Types.ObjectId, ref: "Driver" }, // optional driver
  branchID: { type: mongoose.Schema.Types.ObjectId, ref: "Branch" }, // optional default branch
  currentLocation: {
    type: { type: String, enum: ["Point"], default: "Point" },
    coordinates: { type: [Number], default: [0, 0] }, // [lon, lat]
  },
  status: { type: String, enum: ["idle", "enroute", "delivered"], default: "idle" },
}, { timestamps: true });

// Geospatial index for location queries
truckSchema.index({ currentLocation: "2dsphere" });

module.exports = mongoose.model("Truck", truckSchema);
