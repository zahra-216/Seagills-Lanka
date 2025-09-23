const mongoose = require('mongoose');
const { Schema } = mongoose;

const routeSchema = new Schema({
  start: { type: String, required: true },
  end: { type: String, required: true },
  branchID: { type: Schema.Types.ObjectId, ref: 'Branch', required: true } // 1:M -> each route belongs to one branch
}, { timestamps: true });

const Route = mongoose.models.Route ||  mongoose.model('Route', routeSchema);
module.exports = Route;
