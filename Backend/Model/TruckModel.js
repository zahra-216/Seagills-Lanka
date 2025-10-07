const mongoose = require("mongoose");

const truckSchema = new mongoose.Schema({
  truckNumber: { type: String, required: true, unique: true },
  plateNo: { type: String }, // ✅ Add this if missing
  colour: { type: String },
  branchID: { type: mongoose.Schema.Types.ObjectId, ref: "Branch" },
  currentLocation: {
    type: { type: String, enum: ["Point"], default: "Point" },
    coordinates: { type: [Number], default: [0, 0] },
  },
  status: {
    type: String,
    enum: ["idle", "assigned", "enroute", "delivered"],
    default: "idle",
  },
}, { timestamps: true });

truckSchema.index({ currentLocation: "2dsphere" });

const Truck = mongoose.models.Truck || mongoose.model("Truck", truckSchema);
module.exports = Truck;