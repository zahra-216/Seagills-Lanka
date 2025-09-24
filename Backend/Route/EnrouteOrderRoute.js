const express = require("express");
const router = express.Router();
const enrouteOrderController = require("../Controller/EnrouteOrderController");

// Route to create a new en-route order
// POST /api/enroute-orders
router.post("/", enrouteOrderController.createEnrouteOrder);

// Route to get all en-route orders (with optional filters)
// GET /api/enroute-orders
// Example: /api/enroute-orders?date=2025-09-24&coordinatorId=...
router.get("/", enrouteOrderController.getAllEnrouteOrders);

// Route to get en-route orders by coordinator ID
// GET /api/enroute-orders/coordinator/:coordinatorId
router.get(
  "/coordinator/:coordinatorId",
  enrouteOrderController.getEnrouteOrdersByCoordinator
);

// Route to get en-route orders by truck ID
// GET /api/enroute-orders/truck/:truckId
router.get("/truck/:truckId", enrouteOrderController.getEnrouteOrdersByTruck);

// Route to get a single en-route order by its ID
// GET /api/enroute-orders/:id
router.get("/:id", enrouteOrderController.getEnrouteOrderById);

// Route to update an en-route order (customer info, not products)
// PATCH /api/enroute-orders/:id
router.patch("/:id", enrouteOrderController.updateEnrouteOrder);

module.exports = router;
