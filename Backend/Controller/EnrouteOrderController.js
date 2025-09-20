const { EnrouteOrder, EnrouteOrderProduct } = require('../Model/EnrouteOrderModel');
const { User, DeliveryCoordinator } = require('../Model/UserModel'); 
const Product = require('../Model/ProductModel');

// Validation helper functions
const validatePhoneNumber = (phone) => {
  // Sri Lankan phone number validation (mobile: 07X-XXXXXXX, landline: 0XX-XXXXXXX)
  const phoneRegex = /^0[0-9]{8,9}$/;
  return phoneRegex.test(phone.replace(/[\s-]/g, ''));
};

const validateLocation = (location) => {
  // Basic location validation - should not be empty and should have reasonable length
  return location && location.trim().length >= 5 && location.trim().length <= 200;
};

const validateNote = (note) => {
  // Note validation - optional but if provided, should be reasonable length
  if (!note) return true; // Note is optional
  return note.trim().length <= 500;
};

const validateProductQuantity = (quantity) => {
  return Number.isInteger(quantity) && quantity > 0 && quantity <= 1000;
};

// Create a new on-route stop request
const createEnrouteOrder = async (req, res) => {
  try {
    const {
      customerLocation,
      contactNum,
      note = "",
      products = [] // Array of { productID, quantity }
    } = req.body;

    // Validation 1: Check required fields
    if (!customerLocation || !contactNum) {
      return res.status(400).json({
        success: false,
        message: 'Customer location and contact number are required'
      });
    }

    // Validation 2: Validate customer location
    if (!validateLocation(customerLocation)) {
      return res.status(400).json({
        success: false,
        message: 'Customer location must be between 5 and 200 characters'
      });
    }

    // Validation 3: Validate phone number
    if (!validatePhoneNumber(contactNum)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid Sri Lankan phone number (e.g., 0712345678)'
      });
    }

    // Validation 4: Validate note if provided
    if (!validateNote(note)) {
      return res.status(400).json({
        success: false,
        message: 'Delivery note must not exceed 500 characters'
      });
    }

    // Validation 5: Validate products array if provided
    if (products && products.length > 0) {
      if (!Array.isArray(products)) {
        return res.status(400).json({
          success: false,
          message: 'Products must be an array'
        });
      }

      if (products.length > 50) {
        return res.status(400).json({
          success: false,
          message: 'Cannot add more than 50 products in one request'
        });
      }

      // Validate each product
      for (let i = 0; i < products.length; i++) {
        const product = products[i];
        
        if (!product.productID) {
          return res.status(400).json({
            success: false,
            message: `Product ID is required for product at index ${i}`
          });
        }

        if (!product.quantity || !validateProductQuantity(product.quantity)) {
          return res.status(400).json({
            success: false,
            message: `Invalid quantity for product at index ${i}. Quantity must be between 1 and 1000`
          });
        }
      }
    }

    // Create the enroute order without delivery coordinator (will be assigned later)
    const enrouteOrder = new EnrouteOrder({
      customerLocation: customerLocation.trim(),
      contactNum: contactNum.trim(),
      date: new Date(),
      deliveryCoordinatorID: null, // Will be assigned later by system admin/coordinator
      note: note.trim()
    });

    const savedOrder = await enrouteOrder.save();

    // Add products if provided
    const orderProducts = [];
    if (products && products.length > 0) {
      for (const product of products) {
        // Validate product exists
        const existingProduct = await Product.findById(product.productID);
        if (!existingProduct) {
          return res.status(404).json({
            success: false,
            message: `Product with ID ${product.productID} not found`
          });
        }

        const enrouteOrderProduct = new EnrouteOrderProduct({
          enrouteOrderID: savedOrder._id,
          productID: product.productID,
          quantity: product.quantity
        });

        const savedProduct = await enrouteOrderProduct.save();
        orderProducts.push(savedProduct);
      }
    }

    res.status(201).json({
      success: true,
      message: 'On-route stop request submitted successfully. A delivery coordinator will be assigned soon.',
      data: {
        order: savedOrder,
        products: orderProducts
      }
    });

  } catch (error) {
    console.error('Error creating enroute order:', error);
    
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create on-route stop request',
      error: error.message
    });
  }
};

// Update delivery note/special instructions
const updateDeliveryNote = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { note } = req.body;

    // Validation 1: Check if orderId is provided and valid ObjectId format
    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required'
      });
    }

    // Validation 2: Check if orderId is valid MongoDB ObjectId
    if (!orderId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID format'
      });
    }

    // Validation 3: Check if note is provided
    if (!note) {
      return res.status(400).json({
        success: false,
        message: 'Delivery note is required'
      });
    }

    // Validation 4: Validate note content
    if (!validateNote(note)) {
      return res.status(400).json({
        success: false,
        message: 'Delivery note must not exceed 500 characters'
      });
    }

    // Validation 5: Check if note is not just whitespace
    if (note.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Delivery note cannot be empty'
      });
    }

    const updatedOrder = await EnrouteOrder.findByIdAndUpdate(
      orderId,
      { note: note.trim() },
      { new: true, runValidators: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({
        success: false,
        message: 'Enroute order not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Delivery instructions updated successfully',
      data: updatedOrder
    });

  } catch (error) {
    console.error('Error updating delivery note:', error);
    
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    // Handle invalid ObjectId errors
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID format'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to update delivery instructions',
      error: error.message
    });
  }
};

// Get all enroute orders (for delivery coordinator)
const getAllEnrouteOrders = async (req, res) => {
  try {
    const orders = await EnrouteOrder.find()
      .populate('deliveryCoordinatorID', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Enroute orders retrieved successfully',
      data: orders
    });

  } catch (error) {
    console.error('Error fetching enroute orders:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve enroute orders',
      error: error.message
    });
  }
};

// Get specific enroute order with products
const getEnrouteOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Validation: Check if orderId is valid MongoDB ObjectId
    if (!orderId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID format'
      });
    }

    const order = await EnrouteOrder.findById(orderId)
      .populate('deliveryCoordinatorID', 'firstName lastName email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Enroute order not found'
      });
    }

    // Get associated products
    const orderProducts = await EnrouteOrderProduct.find({ enrouteOrderID: orderId })
      .populate('productID', 'productName price productDescription');

    res.status(200).json({
      success: true,
      message: 'Enroute order retrieved successfully',
      data: {
        order,
        products: orderProducts
      }
    });

  } catch (error) {
    console.error('Error fetching enroute order:', error);
    
    // Handle invalid ObjectId errors
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID format'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve enroute order',
      error: error.message
    });
  }
};

// Add products to existing enroute order
const addProductsToOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { products } = req.body; // Array of { productID, quantity }

    // Validation 1: Check if orderId is valid MongoDB ObjectId
    if (!orderId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID format'
      });
    }

    // Validation 2: Check products array
    if (!products || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Products array is required and must contain at least one product'
      });
    }

    // Validation 3: Limit number of products
    if (products.length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Cannot add more than 50 products at once'
      });
    }

    // Validation 4: Validate each product in the array
    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      
      if (!product.productID) {
        return res.status(400).json({
          success: false,
          message: `Product ID is required for product at index ${i}`
        });
      }

      if (!product.quantity || !validateProductQuantity(product.quantity)) {
        return res.status(400).json({
          success: false,
          message: `Invalid quantity for product at index ${i}. Quantity must be between 1 and 1000`
        });
      }
    }

    // Verify order exists
    const order = await EnrouteOrder.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Enroute order not found'
      });
    }

    const addedProducts = [];
    for (const product of products) {
      // Validate product exists
      const existingProduct = await Product.findById(product.productID);
      if (!existingProduct) {
        return res.status(404).json({
          success: false,
          message: `Product with ID ${product.productID} not found`
        });
      }

      // Check if product already exists in order
      const existingOrderProduct = await EnrouteOrderProduct.findOne({
        enrouteOrderID: orderId,
        productID: product.productID
      });

      if (existingOrderProduct) {
        // Update quantity if product already exists
        existingOrderProduct.quantity += product.quantity;
        await existingOrderProduct.save();
        addedProducts.push(existingOrderProduct);
      } else {
        // Add new product
        const enrouteOrderProduct = new EnrouteOrderProduct({
          enrouteOrderID: orderId,
          productID: product.productID,
          quantity: product.quantity
        });
        const savedProduct = await enrouteOrderProduct.save();
        addedProducts.push(savedProduct);
      }
    }

    res.status(200).json({
      success: true,
      message: 'Products added to enroute order successfully',
      data: addedProducts
    });

  } catch (error) {
    console.error('Error adding products to order:', error);
    
    // Handle invalid ObjectId errors
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID or product ID format'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to add products to order',
      error: error.message
    });
  }
};
















// Additional functions for Sprint 2 - Add these to your existing EnrouteOrderController.js

// Get pending requests for a specific coordinator (User Story 1: Instant notification/view)
const getPendingRequestsForCoordinator = async (req, res) => {
  try {
    const { coordinatorId } = req.params;

    // Validation: Check if coordinatorId is valid MongoDB ObjectId
    if (!coordinatorId || !coordinatorId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Valid coordinator ID is required'
      });
    }

    // Verify coordinator exists and has correct role
    const coordinator = await DeliveryCoordinator.findById(coordinatorId);
    if (!coordinator) {
      return res.status(404).json({
        success: false,
        message: 'Delivery coordinator not found'
      });
    }

    // Get pending requests assigned to this coordinator
    const pendingRequests = await EnrouteOrder.find({
      deliveryCoordinatorID: coordinatorId,
      status: { $in: ['pending', null] } // Include both pending and unset status
    })
    .populate('deliveryCoordinatorID', 'firstName lastName email')
    .sort({ createdAt: -1 });

    // Also get unassigned requests (for coordinator to potentially take)
    const unassignedRequests = await EnrouteOrder.find({
      deliveryCoordinatorID: null,
      status: { $in: ['pending', null] }
    })
    .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Pending requests retrieved successfully',
      data: {
        assignedRequests: pendingRequests,
        unassignedRequests: unassignedRequests,
        totalCount: pendingRequests.length + unassignedRequests.length
      }
    });

  } catch (error) {
    console.error('Error fetching pending requests:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve pending requests',
      error: error.message
    });
  }
};

// Accept a stop request (User Story 2: Accept requests)
const acceptStopRequest = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { coordinatorId, estimatedArrival, notes } = req.body;

    // Validation 1: Check required fields
    if (!orderId || !coordinatorId) {
      return res.status(400).json({
        success: false,
        message: 'Order ID and coordinator ID are required'
      });
    }

    // Validation 2: Check if IDs are valid MongoDB ObjectIds
    if (!orderId.match(/^[0-9a-fA-F]{24}$/) || !coordinatorId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID or coordinator ID format'
      });
    }

    // Validation 3: Verify coordinator exists
    const coordinator = await DeliveryCoordinator.findById(coordinatorId);
    if (!coordinator) {
      return res.status(404).json({
        success: false,
        message: 'Delivery coordinator not found'
      });
    }

    // Validation 4: Verify order exists and is pending
    const order = await EnrouteOrder.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Stop request not found'
      });
    }

    if (order.status === 'accepted') {
      return res.status(400).json({
        success: false,
        message: 'This request has already been accepted'
      });
    }

    if (order.status === 'rejected') {
      return res.status(400).json({
        success: false,
        message: 'This request has already been rejected'
      });
    }

    // Update the order with acceptance details
    const updatedOrder = await EnrouteOrder.findByIdAndUpdate(
      orderId,
      {
        deliveryCoordinatorID: coordinatorId,
        status: 'accepted',
        acceptedAt: new Date(),
        estimatedArrival: estimatedArrival || null,
        coordinatorNotes: notes || ''
      },
      { new: true, runValidators: true }
    ).populate('deliveryCoordinatorID', 'firstName lastName email telephone');

    res.status(200).json({
      success: true,
      message: 'Stop request accepted successfully',
      data: {
        order: updatedOrder,
        coordinator: {
          id: coordinator._id,
          name: `${coordinator.firstName} ${coordinator.lastName}`,
          contact: coordinator.telephone
        }
      }
    });

  } catch (error) {
    console.error('Error accepting stop request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to accept stop request',
      error: error.message
    });
  }
};

// Reject a stop request (User Story 2: Reject requests)
const rejectStopRequest = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { coordinatorId, rejectionReason } = req.body;

    // Validation 1: Check required fields
    if (!orderId || !coordinatorId || !rejectionReason) {
      return res.status(400).json({
        success: false,
        message: 'Order ID, coordinator ID, and rejection reason are required'
      });
    }

    // Validation 2: Check if IDs are valid MongoDB ObjectIds
    if (!orderId.match(/^[0-9a-fA-F]{24}$/) || !coordinatorId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID or coordinator ID format'
      });
    }

    // Validation 3: Validate rejection reason length
    if (rejectionReason.trim().length < 10 || rejectionReason.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Rejection reason must be between 10 and 500 characters'
      });
    }

    // Validation 4: Verify coordinator exists
    const coordinator = await DeliveryCoordinator.findById(coordinatorId);
    if (!coordinator) {
      return res.status(404).json({
        success: false,
        message: 'Delivery coordinator not found'
      });
    }

    // Validation 5: Verify order exists and can be rejected
    const order = await EnrouteOrder.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Stop request not found'
      });
    }

    if (order.status === 'accepted') {
      return res.status(400).json({
        success: false,
        message: 'Cannot reject an already accepted request'
      });
    }

    if (order.status === 'rejected') {
      return res.status(400).json({
        success: false,
        message: 'This request has already been rejected'
      });
    }

    // Update the order with rejection details
    const updatedOrder = await EnrouteOrder.findByIdAndUpdate(
      orderId,
      {
        deliveryCoordinatorID: coordinatorId, // Assign coordinator who rejected
        status: 'rejected',
        rejectedAt: new Date(),
        rejectionReason: rejectionReason.trim(),
        coordinatorNotes: rejectionReason.trim()
      },
      { new: true, runValidators: true }
    ).populate('deliveryCoordinatorID', 'firstName lastName email');

    res.status(200).json({
      success: true,
      message: 'Stop request rejected',
      data: {
        order: updatedOrder,
        rejectionReason: rejectionReason.trim()
      }
    });

  } catch (error) {
    console.error('Error rejecting stop request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject stop request',
      error: error.message
    });
  }
};

// Get request status for customer (User Story 3: Customer status check)
const getRequestStatus = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Validation: Check if orderId is valid MongoDB ObjectId
    if (!orderId || !orderId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Valid order ID is required'
      });
    }

    const order = await EnrouteOrder.findById(orderId)
      .populate('deliveryCoordinatorID', 'firstName lastName telephone')
      .select('customerLocation contactNum status acceptedAt rejectedAt rejectionReason estimatedArrival coordinatorNotes createdAt');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Prepare response based on status
    let statusInfo = {
      orderId: order._id,
      customerLocation: order.customerLocation,
      contactNum: order.contactNum,
      requestDate: order.createdAt,
      status: order.status || 'pending'
    };

    if (order.status === 'accepted') {
      statusInfo = {
        ...statusInfo,
        acceptedAt: order.acceptedAt,
        coordinator: order.deliveryCoordinatorID ? {
          name: `${order.deliveryCoordinatorID.firstName} ${order.deliveryCoordinatorID.lastName}`,
          contact: order.deliveryCoordinatorID.telephone
        } : null,
        estimatedArrival: order.estimatedArrival,
        notes: order.coordinatorNotes
      };
    } else if (order.status === 'rejected') {
      statusInfo = {
        ...statusInfo,
        rejectedAt: order.rejectedAt,
        rejectionReason: order.rejectionReason
      };
    }

    res.status(200).json({
      success: true,
      message: 'Request status retrieved successfully',
      data: statusInfo
    });

  } catch (error) {
    console.error('Error fetching request status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve request status',
      error: error.message
    });
  }
};

// Get all requests with their status (for admin/coordinator dashboard)
const getAllRequestsWithStatus = async (req, res) => {
  try {
    const { status, coordinatorId } = req.query;

    // Build filter object
    let filter = {};
    
    if (status && ['pending', 'accepted', 'rejected'].includes(status)) {
      filter.status = status;
    }
    
    if (coordinatorId) {
      if (!coordinatorId.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid coordinator ID format'
        });
      }
      filter.deliveryCoordinatorID = coordinatorId;
    }

    const orders = await EnrouteOrder.find(filter)
      .populate('deliveryCoordinatorID', 'firstName lastName email telephone')
      .sort({ createdAt: -1 });

    // Group by status for better overview
    const groupedOrders = {
      pending: orders.filter(order => !order.status || order.status === 'pending'),
      accepted: orders.filter(order => order.status === 'accepted'),
      rejected: orders.filter(order => order.status === 'rejected'),
      total: orders.length
    };

    res.status(200).json({
      success: true,
      message: 'Requests retrieved successfully',
      data: groupedOrders
    });

  } catch (error) {
    console.error('Error fetching requests:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve requests',
      error: error.message
    });
  }
};

module.exports = {
  // ... existing functions from Sprint 1
  createEnrouteOrder,
  updateDeliveryNote,
  getAllEnrouteOrders,
  getEnrouteOrderById,
  addProductsToOrder,
  
  // Sprint 2 functions
  getPendingRequestsForCoordinator,
  acceptStopRequest,
  rejectStopRequest,
  getRequestStatus,
  getAllRequestsWithStatus
};
