// controller file: D:\SLIIT Campus\Y2 S2\IT2080- IT_Project\Seagills-Lanka\Seagills-Lanka\Backend\Controller\EnrouteOrderController.js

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
  if (!note) return true;
  return note.trim().length <= 500;
};

const validateProductQuantity = (quantity) => {
  return Number.isInteger(quantity) && quantity > 0 && quantity <= 1000;
};

// ============= SPRINT 1 =============

// User Story 1: Customer sends on-route stop request
const createEnrouteStopRequest = async (req, res) => {
  try {
    const {
      customerLocation,
      contactNum,
      note = "",
      products = []
    } = req.body;

    // Validation 1: Required fields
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

    // Validation 4: Delivery note validation
    if (!validateNote(note)) {
      return res.status(400).json({
        success: false,
        message: 'Delivery note must not exceed 500 characters'
      });
    }

    // Validation 5: Validate products if provided
    if (products && products.length > 0) {
      if (!Array.isArray(products) || products.length > 50) {
        return res.status(400).json({
          success: false,
          message: 'Products must be an array with max 50 items'
        });
      }

      for (let i = 0; i < products.length; i++) {
        const product = products[i];
        if (!product.productID || !validateProductQuantity(product.quantity)) {
          return res.status(400).json({
            success: false,
            message: `Invalid product data at index ${i}. Product ID and valid quantity required.`
          });
        }
      }
    }

    // Create stop request (coordinator will be assigned when they accept the request)
    const enrouteOrder = new EnrouteOrder({
      customerLocation: customerLocation.trim(),
      contactNum: contactNum.trim(),
      date: new Date(),
      note: note.trim(),
      status: 'pending'
    });

    const savedOrder = await enrouteOrder.save();

    // Add products if provided
    const orderProducts = [];
    if (products && products.length > 0) {
      for (const product of products) {
        const existingProduct = await Product.findById(product.productID);
        if (!existingProduct) {
          // Rollback: Delete the order if product not found
          await EnrouteOrder.findByIdAndDelete(savedOrder._id);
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
      message: 'On-route stop request submitted successfully',
      data: {
        order: savedOrder,
        products: orderProducts
      }
    });

  } catch (error) {
    console.error('Error creating enroute stop request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create on-route stop request',
      error: process.env.NODE_ENV === 'production' ? 'Internal server error' : error.message
    });
  }
};

// User Story 2: Customer adds short note with request
const updateDeliveryNote = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { note } = req.body;

    // FIXED: Check for null first
    if (!orderId) {
  return res.status(400).json({
    success: false,
    message: 'Order ID is required'
  });
}  // <- MUST have this closing brace

if (!orderId.match(/^[0-9a-fA-F]{24}$/)) {
  return res.status(400).json({
    success: false,
    message: 'Invalid order ID format'
  });
}  // <- Closes this validation block

if (!note || note.trim().length === 0) {
  return res.status(400).json({
    success: false,
    message: 'Delivery note cannot be empty'
  });
}  // <- Closes this validation block

if (!validateNote(note)) {
  return res.status(400).json({
    success: false,
    message: 'Delivery note must not exceed 500 characters'
  });
}  // <- Closes this validation block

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
    console.error('Error accepting stop request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to accept stop request',
      error: error.message
    });
  }
};

// ============= SPRINT 2 =============

// User Story 3: Coordinator accepts stop requests
const acceptStopRequest = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { coordinatorId, estimatedArrival, notes } = req.body;

    // FIXED: Check for null/undefined FIRST
    if (!orderId || !coordinatorId) {
      return res.status(400).json({
        success: false,
        message: 'Order ID and coordinator ID are required'
      });
    }

    // FIXED: Now safe to call .match()
    if (!orderId.match(/^[0-9a-fA-F]{24}$/) || !coordinatorId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ID format'
      });
    }

    // Verify coordinator exists
    const coordinator = await DeliveryCoordinator.findById(coordinatorId);
    if (!coordinator) {
      return res.status(404).json({
        success: false,
        message: 'Delivery coordinator not found'
      });
    }

    // Verify order exists
    const order = await EnrouteOrder.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Stop request not found'
      });
    }

    // Check if order is still pending
    if (order.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Request has already been processed'
      });
    }

    // Update order with acceptance details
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
      data: updatedOrder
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

// User Story 3: Coordinator rejects stop requests
const rejectStopRequest = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { coordinatorId, rejectionReason } = req.body;

    // FIXED: Check for null/undefined FIRST
    if (!orderId || !coordinatorId || !rejectionReason) {
      return res.status(400).json({
        success: false,
        message: 'Order ID, coordinator ID, and rejection reason are required'
      });
    }

    // FIXED: Now safe to call .match() and .trim()
    if (!orderId.match(/^[0-9a-fA-F]{24}$/) || !coordinatorId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ID format'
      });
    }

    // Validate rejection reason length
    if (rejectionReason.trim().length < 10 || rejectionReason.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Rejection reason must be between 10 and 500 characters'
      });
    }

    // Verify coordinator exists
    const coordinator = await DeliveryCoordinator.findById(coordinatorId);
    if (!coordinator) {
      return res.status(404).json({
        success: false,
        message: 'Delivery coordinator not found'
      });
    }

    // Verify order exists
    const order = await EnrouteOrder.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Stop request not found'
      });
    }

    // Check if order is still pending
    if (order.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Request has already been processed'
      });
    }

    // Update order with rejection details
    const updatedOrder = await EnrouteOrder.findByIdAndUpdate(
      orderId,
      {
        deliveryCoordinatorID: coordinatorId,
        status: 'rejected',
        rejectedAt: new Date(),
        rejectionReason: rejectionReason.trim()
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Stop request rejected',
      data: updatedOrder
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

// User Story 4: Coordinator is instantly notified of stop requests
const getPendingRequestsForCoordinator = async (req, res) => {
  try {
    const { coordinatorId } = req.params;

    // FIXED: Proper validation order
    if (!coordinatorId) {
      return res.status(400).json({
        success: false,
        message: 'Coordinator ID is required'
      });
    }

    if (!coordinatorId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid coordinator ID format'
      });
    }

    const coordinator = await DeliveryCoordinator.findById(coordinatorId);
    if (!coordinator) {
      return res.status(404).json({
        success: false,
        message: 'Delivery coordinator not found'
      });
    }

    // Get all pending requests
    const pendingRequests = await EnrouteOrder.find({
      status: 'pending'
    }).sort({ createdAt: -1 });

    // Get requests assigned to this coordinator
    const assignedRequests = await EnrouteOrder.find({
      deliveryCoordinatorID: coordinatorId,
      status: { $in: ['accepted', 'pending'] }
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Requests retrieved successfully',
      data: {
        newPendingRequests: pendingRequests,
        myAssignedRequests: assignedRequests,
        notificationCount: pendingRequests.length
      }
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

// User Story 5: Customer knows if request is accepted or rejected
const getRequestStatus = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Validate orderId exists
    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required'
      });
    }

    // Validate orderId format
    if (!orderId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID format'
      });
    }

    // Fetch order with populated coordinator details
    const order = await EnrouteOrder.findById(orderId)
      .populate('deliveryCoordinatorID', 'firstName lastName telephone')
      .select('customerLocation contactNum status acceptedAt rejectedAt rejectionReason estimatedArrival coordinatorNotes createdAt note deliveredAt totalAmount');

    // Check if order exists
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Build base status info
    let statusInfo = {
      orderId: order._id,
      customerLocation: order.customerLocation,
      contactNum: order.contactNum,
      requestDate: order.createdAt,
      status: order.status || 'pending',
      note: order.note || ''
    };

    // Add status-specific information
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
    } else if (order.status === 'delivered') {
      statusInfo = {
        ...statusInfo,
        deliveredAt: order.deliveredAt,
        totalAmount: order.totalAmount,
        coordinator: order.deliveryCoordinatorID ? {
          name: `${order.deliveryCoordinatorID.firstName} ${order.deliveryCoordinatorID.lastName}`,
          contact: order.deliveryCoordinatorID.telephone
        } : null
      };
    }

    // Return success response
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

// ============= SPRINT 3 =============

// User Story 6: Coordinator uses existing POS system for better payment service
const generateBillAfterDelivery = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { deliveryConfirmed } = req.body;

    // FIXED: Proper validation
    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required'
      });
    }

    if (!orderId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID format'
      });
    }

    const order = await EnrouteOrder.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (order.status !== 'accepted') {
      return res.status(400).json({
        success: false,
        message: 'Order must be accepted to generate bill'
      });
    }

    if (!deliveryConfirmed) {
      return res.status(400).json({
        success: false,
        message: 'Delivery must be confirmed to generate bill'
      });
    }

    // Get products for billing
    const orderProducts = await EnrouteOrderProduct.find({ enrouteOrderID: orderId })
      .populate('productID', 'productName price');

    let totalAmount = 0;
    const billItems = orderProducts.map(item => {
      const itemTotal = item.quantity * item.productID.price;
      totalAmount += itemTotal;
      return {
        productName: item.productID.productName,
        quantity: item.quantity,
        unitPrice: item.productID.price,
        total: itemTotal
      };
    });

    // Add delivery fee
    const deliveryFee = 200;
    totalAmount += deliveryFee;

    // Update order status to delivered
    await EnrouteOrder.findByIdAndUpdate(orderId, {
      status: 'delivered',
      deliveredAt: new Date(),
      billGenerated: true,
      totalAmount: totalAmount
    });

    const bill = {
      orderId: order._id,
      customerLocation: order.customerLocation,
      contactNum: order.contactNum,
      deliveryDate: new Date(),
      items: billItems,
      deliveryFee: deliveryFee,
      totalAmount: totalAmount,
      billNumber: `BILL-${Date.now()}`,
      paymentStatus: 'pending'
    };

    res.status(200).json({
      success: true,
      message: 'Bill generated successfully',
      data: bill
    });

  } catch (error) {
    console.error('Error generating bill:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate bill',
      error: error.message
    });
  }
};

// User Story 8: Admin generates summary report of enroute orders
const generateEnrouteSummaryReport = async (req, res) => {
  try {
    const { startDate, endDate, coordinatorId } = req.query;

    let filter = {};
    
    // FIXED: Date range filter with validation
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Invalid date format'
        });
      }
      
      if (start > end) {
        return res.status(400).json({
          success: false,
          message: 'Start date must be before end date'
        });
      }
      
      filter.createdAt = {
        $gte: start,
        $lte: end
      };
    }

    // Coordinator filter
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
      .populate('deliveryCoordinatorID', 'firstName lastName')
      .sort({ createdAt: -1 });

    // Generate statistics
    const stats = {
      totalRequests: orders.length,
      pendingRequests: orders.filter(o => o.status === 'pending').length,
      acceptedRequests: orders.filter(o => o.status === 'accepted').length,
      rejectedRequests: orders.filter(o => o.status === 'rejected').length,
      deliveredRequests: orders.filter(o => o.status === 'delivered').length,
      coordinatorPerformance: {}
    };

    // Coordinator performance analysis
    const coordinatorStats = {};
    orders.forEach(order => {
      if (order.deliveryCoordinatorID) {
        const coordId = order.deliveryCoordinatorID._id.toString();
        const coordName = `${order.deliveryCoordinatorID.firstName} ${order.deliveryCoordinatorID.lastName}`;
        
        if (!coordinatorStats[coordId]) {
          coordinatorStats[coordId] = {
            name: coordName,
            total: 0,
            accepted: 0,
            rejected: 0,
            delivered: 0
          };
        }
        
        coordinatorStats[coordId].total++;
        if (order.status === 'accepted') coordinatorStats[coordId].accepted++;
        if (order.status === 'rejected') coordinatorStats[coordId].rejected++;
        if (order.status === 'delivered') coordinatorStats[coordId].delivered++;
      }
    });

    stats.coordinatorPerformance = coordinatorStats;

    res.status(200).json({
      success: true,
      message: 'Summary report generated successfully',
      data: {
        reportDate: new Date(),
        filters: { startDate, endDate, coordinatorId },
        statistics: stats,
        orders: orders
      }
    });

  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate report',
      error: error.message
    });
  }
};

// ============= UTILITY FUNCTIONS =============

// Get all enroute orders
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

// Get specific order with products
const getEnrouteOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required'
      });
    }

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
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve enroute order',
      error: error.message
    });
  }
};

// **CORRECTED module.exports**
module.exports = {
  // Core functionality
  createEnrouteStopRequest,
  acceptStopRequest,
  rejectStopRequest,
  getRequestStatus,
  generateBillAfterDelivery,

  // Should Have features
  updateDeliveryNote,
  generateEnrouteSummaryReport,

  // Must Have - Size L
  getPendingRequestsForCoordinator,

  // Utility functions
  getAllEnrouteOrders,
  getEnrouteOrderById
};