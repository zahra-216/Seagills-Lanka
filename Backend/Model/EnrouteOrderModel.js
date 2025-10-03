const mongoose = require('mongoose');
const { Schema } = mongoose;

// EnrouteOrder Schema with all fields for complete functionality
const enrouteOrderSchema = new Schema({
  // Basic order information
  customerLocation: { type: String, required: true },
  contactNum: { type: String, required: true },
  date: { type: Date, required: true },
  deliveryCoordinatorID: { type: Schema.Types.ObjectId, ref: 'User', required: false }, 
  note: { type: String, default: "" },
  
  
  // Status management
  status: { 
    type: String, 
    enum: ['pending', 'accepted', 'rejected', 'delivered', 'cancelled'], 
    default: 'pending' 
  },
  
  // Acceptance tracking
  acceptedAt: { type: Date },
  estimatedArrival: { type: Date },
  coordinatorNotes: { type: String, default: "" },
  
  // Rejection tracking
  rejectedAt: { type: Date },
  rejectionReason: { type: String },
  
  // Delivery tracking
  deliveredAt: { type: Date },
  
  // Billing integration (for POS system integration)
  billGenerated: { type: Boolean, default: false },
  totalAmount: { type: Number, default: 0 },
  paymentStatus: { 
    type: String, 
    enum: ['pending', 'paid', 'failed'], 
    default: 'pending' 
  },
  billNumber: { type: String },
  
  // Additional tracking
  priority: { 
    type: String, 
    enum: ['low', 'medium', 'high', 'urgent'], 
    default: 'medium' 
  },
  customerType: { 
    type: String, 
    enum: ['regular', 'vip', 'new'], 
    default: 'regular' 
  }
}, { timestamps: true });

const EnrouteOrder = mongoose.model('EnrouteOrder', enrouteOrderSchema);

// EnrouteOrderProduct (M:N relationship)
const enrouteOrderProductSchema = new Schema({
  enrouteOrderID: { type: Schema.Types.ObjectId, ref: 'EnrouteOrder', required: true },
  productID: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true },
  unitPrice: { type: Number }, // Store price at time of order
  totalPrice: { type: Number } // quantity * unitPrice
}, { timestamps: true });

// Unique combination of order and product
enrouteOrderProductSchema.index({ enrouteOrderID: 1, productID: 1 }, { unique: true });

const EnrouteOrderProduct = mongoose.model('EnrouteOrderProduct', enrouteOrderProductSchema);

module.exports = { EnrouteOrder, EnrouteOrderProduct };
