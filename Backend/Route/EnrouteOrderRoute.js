const express = require('express');
const router = express.Router();
const {
  // Sprint 1 functions (these should work)
  createEnrouteStopRequest,
  updateDeliveryNote,
  getAllEnrouteOrders,
  getEnrouteOrderById,
  acceptStopRequest,
  rejectStopRequest,
  getRequestStatus,
  generateBillAfterDelivery,
  
  // Should Have features
  generateEnrouteSummaryReport,
  
  // Must Have - Size L
  getPendingRequestsForCoordinator,
  
  // Utility functions
} = require('../Controller/EnrouteOrderController');

// ============= SPRINT 1 =============

// User Story 1: Customer sends on-route stop request 
// POST /api/enroute-orders
router.post('/', createEnrouteStopRequest);

// User Story 2: Customer adds short note with request
// PUT /api/enroute-orders/:orderId/note
router.put('/:orderId/note', updateDeliveryNote);

// ============= SPRINT 2 =============

// User Story 3: Coordinator accepts stop requests
// PUT /api/enroute-orders/:orderId/accept
router.put('/:orderId/accept', acceptStopRequest);

// User Story 3: Coordinator rejects stop requests  
// PUT /api/enroute-orders/:orderId/reject
router.put('/:orderId/reject', rejectStopRequest);

// User Story 4: Coordinator is instantly notified of stop requests
// GET /api/enroute-orders/coordinator/:coordinatorId/notifications
router.get('/coordinator/:coordinatorId/notifications', getPendingRequestsForCoordinator);

// User Story 5: Customer knows if request is accepted or rejected
// GET /api/enroute-orders/:orderId/status
router.get('/:orderId/status', getRequestStatus);

// ============= SPRINT 3 =============

// User Story 6: Coordinator uses existing POS system for better payment service
// User Story 7: Customer receives bill after delivery
// POST /api/enroute-orders/:orderId/generate-bill
router.post('/:orderId/generate-bill', generateBillAfterDelivery);

// User Story 8: Admin generates summary report of enroute orders
// GET /api/enroute-orders/reports/summary
router.get('/reports/summary', generateEnrouteSummaryReport);

// ============= UTILITY ROUTES =============

// Get all enroute orders (admin/coordinator view)
// GET /api/enroute-orders
router.get('/', getAllEnrouteOrders);

// Get specific order details
// GET /api/enroute-orders/:orderId
router.get('/:orderId', getEnrouteOrderById);

module.exports = router;
