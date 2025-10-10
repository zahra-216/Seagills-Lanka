// Backend/Controller/EnrouteOrderController.js
const EnrouteOrder = require("../Model/EnrouteOrderModel");
const AssignedTruck = require("../Model/AssignedTruckModel");
const { User, DeliveryCoordinator } = require("../Model/UserModel");
const Product = require("../Model/ProductModel");
const mongoose = require("mongoose");

// Create en-route order with a specified payment method and a 'pending' status
const createEnrouteOrder = async (req, res) => {
  try {
    const {
      customerLocation,
      contactNum,
      deliveryCoordinatorID,
      products,
      paymentMethod,
    } = req.body;

    // 1. Validation: Check for required fields and user existence
    if (
      !customerLocation ||
      !contactNum ||
      !deliveryCoordinatorID ||
      !products ||
      !products.length ||
      !paymentMethod
    ) {
      return res.status(400).json({
        message:
          "Customer location, contact number, coordinator ID, products, and payment method are required",
      });
    }

    // Validate Sri Lankan mobile number (10 digits starting with 0)
    const phoneRegex = /^0\d{9}$/;
    if (!phoneRegex.test(contactNum.trim())) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid contact number. Must be a 10-digit Sri Lankan mobile number starting with 0 (e.g., 0771234567)",
      });
    }

    const coordinator = await DeliveryCoordinator.findById(
      deliveryCoordinatorID
    );
    if (!coordinator) {
      return res.status(404).json({
        success: false,
        message: "Delivery coordinator not found",
      });
    }

    // 2. Product and Total Calculation with Unit Conversion
    const validatedProducts = [];
    let totalAmount = 0;
    let productCategory = null;

    for (const item of products) {
      const product = await Product.findById(item.productID).lean();
      if (!product) {
        return res
          .status(404)
          .json({ message: `Product not found: ${item.productID}` });
      }
      if (item.quantity <= 0) {
        return res
          .status(400)
          .json({ message: "Product quantities must be greater than 0" });
      }

      // Check if all products belong to the same category
      if (productCategory === null) {
        productCategory = product.category;
      } else if (productCategory !== product.category) {
        return res.status(400).json({
          message:
            "All products in an en-route order must belong to the same category.",
        });
      }

      // Perform unit conversion before calculation
      let convertedQuantity = item.quantity;
      if (product.unit === "kg" && item.unit === "g") {
        convertedQuantity = item.quantity / 1000;
      } else if (product.unit === "g" && item.unit === "kg") {
        convertedQuantity = item.quantity * 1000;
      }
      // Add more unit conversion logic here if needed (e.g., pcs to nos)

      totalAmount += product.price * convertedQuantity;
      validatedProducts.push({
        productID: product._id,
        quantity: item.quantity,
        unit: item.unit,
        unitPrice: product.price,
        // The saved `unit` and `quantity` will be what the user provided
      });
    }

    // 3. Create the En-route Order with 'pending' status
    const newEnrouteOrder = new EnrouteOrder({
      customerLocation: customerLocation.trim(),
      contactNum: contactNum.trim(),
      deliveryCoordinatorID,
      products: validatedProducts,
      totalAmount,
      paymentMethod,
      status: "pending", // Initial status is pending
      date: new Date(),
    });

    const savedOrder = await newEnrouteOrder.save();

    // 4. Respond with the created order
    const populatedOrder = await EnrouteOrder.findById(savedOrder._id)
      .populate("deliveryCoordinatorID", "firstName lastName username")
      .populate("products.productID", "productName category price");

    res.status(201).json({
      message: "En-route order created successfully with pending payment",
      order: populatedOrder,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error creating en-route order",
      error: error.message,
    });
  }
};

// Get all en-route orders
const getAllEnrouteOrders = async (req, res) => {
  try {
    const { date, coordinatorId, status } = req.query;

    const filter = {};
    if (coordinatorId) filter.deliveryCoordinatorID = coordinatorId;
    if (status) filter.status = status;
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      filter.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const orders = await EnrouteOrder.find(filter)
      .populate("deliveryCoordinatorID", "firstName lastName username")
      .populate("products.productID", "productName category price unit")
      .sort({ date: -1 });

    res.status(200).json({
      message: "En-route orders retrieved successfully",
      count: orders.length,
      filters: { date, coordinatorId, status },
      orders,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving en-route orders",
      error: error.message,
    });
  }
};

// Get en-route orders by coordinator
const getEnrouteOrdersByCoordinator = async (req, res) => {
  try {
    const { coordinatorId } = req.params;
    const { date } = req.query;

    if (!mongoose.Types.ObjectId.isValid(coordinatorId)) {
      return res.status(400).json({ message: "Invalid coordinator ID format" });
    }

    const filter = { deliveryCoordinatorID: coordinatorId };
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      filter.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const orders = await EnrouteOrder.find(filter)
      .populate("deliveryCoordinatorID", "firstName lastName username")
      .populate("products.productID", "productName category price unit")
      .sort({ date: -1 });

    if (!orders.length) {
      return res
        .status(404)
        .json({ message: "No en-route orders found for this coordinator" });
    }

    res.status(200).json({
      message: "Coordinator en-route orders retrieved successfully",
      count: orders.length,
      orders,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error retrieving orders", error: error.message });
  }
};

// Get en-route orders by truck (for trip log)
const getEnrouteOrdersByTruck = async (req, res) => {
  try {
    const { truckId } = req.params;
    const { date } = req.query;

    // 1. Validate truck ID and date
    if (!mongoose.Types.ObjectId.isValid(truckId)) {
      return res.status(400).json({ message: "Invalid truck ID format" });
    }
    if (!date) {
      return res.status(400).json({
        message: "Date is required to get orders for a specific truck run.",
      });
    }

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // 2. Find the coordinator assigned to this truck on this specific date
    const assignment = await AssignedTruck.findOne({
      truckID: truckId,
      date: { $gte: startOfDay, $lte: endOfDay },
    }).select("deliveryCoordinatorID");

    if (!assignment) {
      return res.status(404).json({
        message:
          "No delivery coordinator found for this truck on the specified date.",
      });
    }

    const coordinatorId = assignment.deliveryCoordinatorID;

    // 3. Find all en-route orders made by this coordinator on this date
    const orders = await EnrouteOrder.find({
      deliveryCoordinatorID: coordinatorId,
      date: { $gte: startOfDay, $lte: endOfDay },
    })
      .populate("deliveryCoordinatorID", "firstName lastName username")
      .populate("products.productID", "productName category price unit")
      .sort({ date: -1 });

    if (!orders.length) {
      return res.status(404).json({
        message:
          "No en-route orders found for this truck on the specified date.",
      });
    }

    res.status(200).json({
      message: "En-route orders for truck retrieved successfully",
      truckId,
      date,
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving en-route orders",
      error: error.message,
    });
  }
};

// Get single en-route order by ID
const getEnrouteOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid order ID format" });
    }

    const order = await EnrouteOrder.findById(id)
      .populate(
        "deliveryCoordinatorID",
        "firstName lastName username email telephone"
      )
      .populate(
        "products.productID",
        "productName category price productDescription"
      );

    if (!order) {
      return res.status(404).json({ message: "En-route order not found" });
    }

    res.status(200).json({
      message: "En-route order retrieved successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving en-route order",
      error: error.message,
    });
  }
};

// This function is for updating simple fields, not products
const updateEnrouteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { customerLocation, contactNum } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid order ID format" });
    }

    const updateData = {};
    if (customerLocation) updateData.customerLocation = customerLocation.trim();
    if (contactNum) updateData.contactNum = contactNum.trim();

    const updatedOrder = await EnrouteOrder.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).populate("deliveryCoordinatorID", "firstName lastName username");

    if (!updatedOrder) {
      return res.status(404).json({ message: "En-route order not found" });
    }

    res.status(200).json({
      message: "En-route order updated successfully",
      order: updatedOrder,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating en-route order", error: error.message });
  }
};

// Module exports
module.exports = {
  createEnrouteOrder,
  getEnrouteOrdersByCoordinator,
  getEnrouteOrdersByTruck,
  getEnrouteOrderById,
  updateEnrouteOrder,
  getAllEnrouteOrders,
};
