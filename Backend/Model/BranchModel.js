const mongoose = require('mongoose');
const { Schema } = mongoose;

// Branch Schema
const branchSchema = new Schema({
  branchName: { type: String, required: true, unique: true },
  branchAddress: { type: String, required: true },
  branchID: { type: String, unique: true } // optional business-friendly ID
}, { timestamps: true }); //standard practice to add timestamp=true caz adds createdAt + updatedAt fields

const Branch = mongoose.model('Branch', branchSchema);

module.exports = Branch;
