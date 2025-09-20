//SIMILAR TO PREORDER, HAS ENROUTEORDER + ENROUTEORDERPRODUCT TABLES CAZ THEY ARE CLOSELY TIED
const mongoose = require('mongoose');
const { Schema } = mongoose;

// EnrouteOrder
const enrouteOrderSchema = new Schema({
  customerLocation: { type: String, required: true },
  contactNum: { type: String, required: true },
  date: { type: Date, required: true },
  deliveryCoordinatorID: { type: Schema.Types.ObjectId, ref: 'User', required: false }, 
  note: { type: String, default: "" },
  
  // Sprint 2 fields
  status: { 
    type: String, 
    enum: ['pending', 'accepted', 'rejected'], 
    default: 'pending' 
  },
  acceptedAt: { type: Date },
  rejectedAt: { type: Date },
  rejectionReason: { type: String },
  estimatedArrival: { type: Date },
  coordinatorNotes: { type: String, default: "" }
}, { timestamps: true });
const EnrouteOrder = mongoose.model('EnrouteOrder', enrouteOrderSchema);

// EnrouteOrderProduct (M:N)
const enrouteOrderProductSchema = new Schema({
  enrouteOrderID: { type: Schema.Types.ObjectId, ref: 'EnrouteOrder', required: true },
  productID: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true }
}, { timestamps: true });

// Unique combo
enrouteOrderProductSchema.index({ enrouteOrderID: 1, productID: 1 }, { unique: true });

const EnrouteOrderProduct = mongoose.model('EnrouteOrderProduct', enrouteOrderProductSchema);

module.exports = { EnrouteOrder, EnrouteOrderProduct };
