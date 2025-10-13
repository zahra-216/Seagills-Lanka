// Backend/Controller/PreorderController.js
const { Preorder, PreorderProduct } = require("../Model/PreorderModel");
const DailyLoading = require("../Model/DailyLoadingModel");
const { RegisteredCustomer } = require("../Model/UserModel");
const Product = require("../Model/ProductModel");
const Payment = require("../Model/PaymentModel");
const findNearestBranch = require("../Utils/findNearestBranch");
const mongoose = require("mongoose");

//SHARED UTILITY FUNCTION
async function enrichPreorder(preorder) {
  const preorderProducts = await PreorderProduct.find({ preorderID: preorder._id })
    .populate("productID", "productName category price productDescription");
  const payment = await Payment.findOne({ preorderID: preorder._id });

  return {
    ...preorder.toObject(),
    products: preorderProducts,
    payment: payment || null,
    productCount: preorderProducts.length,
    totalItems: preorderProducts.reduce((sum, item) => sum + (item.quantity || 0), 0),
  };
}

// Get pre-orders assigned to a specific truck for a loading manifest view
const getPreordersByTruck = async (req, res) => {
  try {
    const { truckId } = req.params;
    const { date } = req.query; // Optional date filter

    if (!mongoose.Types.ObjectId.isValid(truckId)) {
      return res.status(400).json({
        message: "Invalid truck ID format",
      });
    }

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // 1. Find the DailyLoading record for the specified truck and date.
    const dailyLoading = await DailyLoading.findOne({
      truckID: truckId,
      date: { $gte: startOfDay, $lte: endOfDay },
    }).populate({
      path: "loadedPreorderProducts.preorderProductID",
      populate: [
        {
          path: "preorderID",
          populate: [
            {
              path: "registeredCustomerID",
              select: "firstName lastName email telephone",
            },
            { path: "branchID", select: "branchName location" },
          ],
        },
        {
          path: "productID",
          select: "productName category price unit weightInKg",
        },
      ],
    });

    if (!dailyLoading) {
      return res.status(404).json({
        message:
          "No loading manifest found for this truck on the specified date.",
      });
    }

    // 2. Group the PreorderProducts by their main Preorder ID.
    // This is necessary because a single preorder can have multiple products assigned to this truck.
    const groupedPreorders = dailyLoading.loadedPreorderProducts.reduce(
      (acc, item) => {
        const preorder = item.preorderProductID.preorderID;
        const productItem = item.preorderProductID;

        // Ensure the preorder object is unique in the accumulator
        if (!acc[preorder._id]) {
          acc[preorder._id] = {
            ...preorder.toObject(),
            products: [], // This will hold all products for the preorder
          };
        }

        // Add the product details to the corresponding preorder
        acc[preorder._id].products.push(productItem);
        return acc;
      },
      {}
    );

    const preordersWithProducts = Object.values(groupedPreorders);

    if (!preordersWithProducts.length) {
      return res.status(404).json({
        message: "No pre-orders found in this truck's loading manifest.",
      });
    }

    res.status(200).json({
      message: "Pre-orders for loading retrieved successfully",
      truckId,
      date: date || "all dates",
      count: preordersWithProducts.length,
      preorders: preordersWithProducts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error retrieving pre-orders for truck manifest",
      error: error.message,
    });
  }
};

// Verify pre-order during loading (mark as verified/loaded)
const verifyPreorder = async (req, res) => {
  try {
    const { id } = req.params;
    const { verificationStatus, coordinatorNotes, verifiedBy } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid preorder ID format",
      });
    }

    if (!verificationStatus || !verifiedBy) {
      return res.status(400).json({
        message: "Verification status and verifiedBy are required",
      });
    }

    const preorder = await Preorder.findById(id);
    if (!preorder) {
      return res.status(404).json({
        message: "Pre-order not found",
      });
    }

    const updatedPreorder = await Preorder.findByIdAndUpdate(
      id,
      {
        orderStatus: verificationStatus,
        coordinatorNotes,
        verifiedBy,
        verifiedAt: new Date(),
      },
      { new: true, runValidators: true }
    )
      .populate("registeredCustomerID", "firstName lastName")
      .populate("branchID", "branchName");

    res.status(200).json({
      success: true,
      message: "Pre-order verification updated successfully",
      preorder: updatedPreorder,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error verifying pre-order",
      error: error.message,
    });
  }
};

// Update delivery status for pre-orders
const updateDeliveryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      deliveryStatus,
      deliveredAt,
      deliveryNotes,
      customerSignature,
      coordinatorID,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid preorder ID format",
      });
    }

    if (!deliveryStatus || !coordinatorID) {
      return res.status(400).json({
        message: "Delivery status and coordinator ID are required",
      });
    }

    const validStatuses = [
      "pending",
      "out_for_delivery",
      "delivered",
      "failed",
      "returned",
    ];
    if (!validStatuses.includes(deliveryStatus)) {
      return res.status(400).json({
        message: `Invalid delivery status. Valid options: ${validStatuses.join(
          ", "
        )}`,
      });
    }

    const preorder = await Preorder.findById(id);
    if (!preorder) {
      return res.status(404).json({
        message: "Pre-order not found",
      });
    }

    const updateData = {
      orderStatus: deliveryStatus,
      deliveryNotes,
      updatedBy: coordinatorID,
      lastUpdated: new Date(),
    };

    if (deliveryStatus === "delivered") {
      updateData.deliveredAt = deliveredAt || new Date();
      if (customerSignature) {
        updateData.customerSignature = customerSignature;
      }
    }

    const updatedPreorder = await Preorder.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate("registeredCustomerID", "firstName lastName telephone")
      .populate("branchID", "branchName");

    res.status(200).json({
      message: `Delivery status updated to ${deliveryStatus}`,
      preorder: updatedPreorder,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating delivery status",
      error: error.message,
    });
  }
};

// Get single preorder by ID (UPDATED TO USE HELPER)
const getPreorderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid preorder ID format" });
    }

    const preorder = await Preorder.findById(id)
      .populate("registeredCustomerID", "firstName lastName email telephone")
      .populate("branchID", "branchName location address");

    if (!preorder) {
      return res.status(404).json({ message: "Pre-order not found" });
    }

    const enriched = await enrichPreorder(preorder);    

    res.status(200).json({
      message: "Pre-order retrieved successfully",
      preorder: enriched,                               
    });
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving pre-order",
      error: error.message,
    });
  }
};

// Get all preorders for a specific registered customer (for profile) (NEW OR UPDATED)
const getPreordersByCustomer = async (req, res) => {
  try {
    const { customerId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({ message: "Invalid customer ID format" });
    }
    const preorders = await Preorder.find({ registeredCustomerID: customerId })
      .populate("branchID", "branchName location")
      .populate("registeredCustomerID", "firstName lastName email")
      .sort({ orderDate: -1 });

    // Use enrichPreorder for each
    const enrichedList = await Promise.all(preorders.map(preorder => enrichPreorder(preorder))); // CHANGED

    res.status(200).json({ preorders: enrichedList });   
  } catch (error) {
    res.status(500).json({ message: "Error getting preorders", error: error.message });
  }
};

//Get all preorders with optional filters (ADMIN, with enrichment)
const getAllPreorders = async (req, res) => {
  try {
    const { status, date, branchId } = req.query;

    const filter = {};
    if (status) filter.orderStatus = status;
    if (branchId) filter.branchID = branchId;
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      filter.orderDate = { $gte: startOfDay, $lte: endOfDay };
    }

    const preorders = await Preorder.find(filter)
      .populate("registeredCustomerID", "firstName lastName email telephone")
      .populate("branchID", "branchName location")
      .sort({ orderDate: -1 });

    // Use enrichPreorder for each
    const enrichedList = await Promise.all(preorders.map(preorder => enrichPreorder(preorder))); // CHANGED

    res.status(200).json({
      success: true,
      message: "Pre-orders retrieved successfully",
      count: enrichedList.length,
      filters: { status, date, branchId },
      preorders: enrichedList,    
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error retrieving pre-orders",
      error: error.message,
    });
  }
};

// Create new preorder
const createPreorder = async (req, res) => {

  try {
    const { registeredCustomerID, address, products, orderDate } = req.body;
    const branchID = await findNearestBranch(address);

    if (!registeredCustomerID || !products || !products.length) {
      return res.status(400).json({
        message: "Customer ID and products are required",
      });
    }

    if (!address || address.trim() === "") {
      return res.status(400).json({
        message: "Delivery address is required",
      });
    }

    const customer = await RegisteredCustomer.findById(registeredCustomerID);
    if (!customer) {
      return res.status(404).json({
        message: "Registered customer not found",
      });
    }

    let totalAmount = 0;
    const validatedProducts = [];

    for (const item of products) {
      const product = await Product.findById(item.productID);
      if (!product) {
        return res.status(404).json({
          message: `Product not found: ${item.productID}`,
        });
      }

      if (item.quantity <= 0) {
        return res.status(400).json({
          message: "Product quantities must be greater than 0",
        });
      }

      totalAmount += product.price * item.quantity;
      validatedProducts.push({
        productID: item.productID,
        quantity: item.quantity,
        unit: product.unit,
        unitPrice: product.price,
      });
    }

    const newPreorder = new Preorder({
      registeredCustomerID,
      branchID,
      address,
      orderDate: orderDate || new Date(),
      orderStatus: "pending",
      totalAmount,
    });

    const savedPreorder = await newPreorder.save();

    const preorderProducts = validatedProducts.map((item) => ({
      preorderID: savedPreorder._id,
      productID: item.productID,
      quantity: item.quantity,
      unit: item.unit,
    }));

    await PreorderProduct.insertMany(preorderProducts);

    const populatedPreorder = await Preorder.findById(savedPreorder._id)
      .populate("registeredCustomerID", "firstName lastName email")
      .populate("branchID", "branchName");

    res.status(201).json({
      message: "Pre-order created successfully",
      preorder: populatedPreorder,
      productCount: preorderProducts.length,
      totalAmount,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Duplicate product in preorder",
      });
    }
    res.status(500).json({
      success: false,
      message: "Error creating pre-order",
      error: error.message,
    });
  }
};

// Edit the preorder and recalculate totals
const editPreorder = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderDate, products } = req.body;

    // Update preorder date if provided
    if (orderDate) {
      await Preorder.findByIdAndUpdate(id, { orderDate }, { new: true });
    }

    // Update product quantities
    if (products && products.length > 0) {
      for (const prod of products) {
        await PreorderProduct.findOneAndUpdate(
          { preorderID: id, productID: prod.productID },
          { quantity: prod.quantity },
          { new: true }
        );
      }
    }

    // After updates, recalculate totalAmount and totalItems
    const updatedProducts = await PreorderProduct
      .find({ preorderID: id })
      .populate("productID", "price"); // Populate price from Product model

    let totalAmount = 0;
    let totalItems = 0;
    for (const prod of updatedProducts) {
      const price = prod.productID.price || 0;
      const quantity = prod.quantity || 0;
      totalAmount += price * quantity;
      totalItems += quantity;
    }

    // Update Preorder with recalculated totals
    await Preorder.findByIdAndUpdate(id, { totalAmount, totalItems }, { new: true });

    res.status(200).json({
      message: "Preorder updated",
      totalAmount,
      totalItems
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating preorder", error: error.message });
  }
};


//Delete a preorder
const deletePreorder = async (req, res) => {
  try {
    const { id } = req.params;
    await Preorder.findByIdAndDelete(id);
    await PreorderProduct.deleteMany({ preorderID: id }); // Delete associated products
    res.status(200).json({ message: "Preorder deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting preorder", error: error.message });
  }
};


module.exports = {
  getPreordersByTruck,
  verifyPreorder,
  updateDeliveryStatus,
  getAllPreorders,
  getPreorderById,
  createPreorder,
  getPreordersByCustomer,
  editPreorder, 
  deletePreorder,
};
