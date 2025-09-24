const mongoose = require("mongoose");

const truckSchema = new mongoose.Schema({
  truckNumber: { type: String, required: true, unique: true }, // truck identifier
  colour: { type: String }, // optional color
  branchID: { type: mongoose.Schema.Types.ObjectId, ref: "Branch" }, // optional default branch
  currentLocation: {
    type: { type: String, enum: ["Point"], default: "Point" },
    coordinates: { type: [Number], default: [0, 0] }, // [lon, lat]
  },
  status: { type: String, enum: ["idle", "enroute", "delivered"], default: "idle" },
}, { timestamps: true });

// Geospatial index for location queries
truckSchema.index({ currentLocation: "2dsphere" });

// Safe model creation
const Truck = mongoose.models.Truck || mongoose.model("Truck", truckSchema);
module.exports = Truck;
