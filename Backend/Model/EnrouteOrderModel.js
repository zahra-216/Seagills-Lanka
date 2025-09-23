//SIMILAR TO PREORDER, HAS ENROUTEORDER + ENROUTEORDERPRODUCT TABLES CAZ THEY ARE CLOSELY TIED
const mongoose = require("mongoose");
const { Schema } = mongoose;

// EnrouteOrder
const enrouteOrderSchema = new Schema(
  {
    customerLocation: { type: String, required: true },
    contactNum: { type: String, required: true },
    date: { type: Date, required: true },
    // validate the role in your CONTROLLER when adding a new reocrd:
    //const user = await User.findById(stockManagerID);
    //if (user.role !== 'DeliveryCoordinator') throw new Error('Invalid DeliveryCoordinator');
    deliveryCoordinatorID: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    }, // must be DeliveryCoordinator
  },
  { timestamps: true }
);

const EnrouteOrder = mongoose.model("EnrouteOrder", enrouteOrderSchema);

// EnrouteOrderProduct (M:N)
const enrouteOrderProductSchema = new Schema(
  {
    enrouteOrderID: {
      type: Schema.Types.ObjectId,
      ref: "EnrouteOrder",
      required: true,
    },
    productID: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, required: true },
    unit: {
      type: String,
      enum: ["kg", "g", "nos", "pcs", "bunch"],
      required: true,
    },
  },
  { timestamps: true }
);

// Unique combo
enrouteOrderProductSchema.index(
  { enrouteOrderID: 1, productID: 1 },
  { unique: true }
);

const EnrouteOrderProduct = mongoose.model(
  "EnrouteOrderProduct",
  enrouteOrderProductSchema
);

module.exports = { EnrouteOrder, EnrouteOrderProduct };
