const express = require('express');
const router = express.Router();
const {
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
} = require('../Controller/EnrouteOrderController');

// Route for customer to send on-route stop request (User Story 1)
// POST /api/enroute-orders - Create new on-route stop request
router.post('/', createEnrouteOrder);

// Route for customer to add/update delivery note (User Story 2)
// PUT /api/enroute-orders/:orderId/note - Update delivery instructions
router.put('/:orderId/note', updateDeliveryNote);

// Additional useful routes for the system

// GET /api/enroute-orders - Get all enroute orders
router.get('/', getAllEnrouteOrders);

// GET /api/enroute-orders/:orderId - Get specific enroute order with products
router.get('/:orderId', getEnrouteOrderById);

// PUT /api/enroute-orders/:orderId/products - Add products to existing order
router.put('/:orderId/products', addProductsToOrder);



// ===== SPRINT 2 ROUTES =====

// User Story 1: "As a coordinator, I want to be instantly notified of stop requests"
// GET /api/enroute-orders/coordinator/:coordinatorId/pending - Get pending requests for coordinator
router.get('/coordinator/:coordinatorId/pending', getPendingRequestsForCoordinator);

// User Story 2: "As a coordinator, I want to accept or reject stop requests"
// PUT /api/enroute-orders/:orderId/accept - Accept a stop request
router.put('/:orderId/accept', acceptStopRequest);

// PUT /api/enroute-orders/:orderId/reject - Reject a stop request
router.put('/:orderId/reject', rejectStopRequest);

// User Story 3: "As a customer, I want to know if my request is accepted or rejected"
// GET /api/enroute-orders/:orderId/status - Get request status for customer
router.get('/:orderId/status', getRequestStatus);

// Additional Sprint 2 route for dashboard/admin view
// GET /api/enroute-orders/status/all - Get all requests with status filtering
router.get('/status/all', getAllRequestsWithStatus);

module.exports = router;