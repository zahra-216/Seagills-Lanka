// Backend/Model/TruckModel.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const truckSchema = new Schema(
  {
    plateNo: { type: String, required: true, unique: true },
    colour: { type: String },
  },
  { timestamps: true }
);

const Truck = mongoose.models.Truck || mongoose.model("Truck", truckSchema);
module.exports = Truck;
