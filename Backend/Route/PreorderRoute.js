// Backend/Route/PreorderRoute.js
const express = require("express");
const router = express.Router();
const preorderController = require("../Controller/PreorderController");

// ============ SPECIFIC ROUTES ============

// Get pre-orders assigned to specific truck for loading manifest view
router.get("/truck/:truckId", preorderController.getPreordersByTruck);

// Get all pre-orders for a specific customer
router.get("/customer/:customerId", preorderController.getPreordersByCustomer);

// Verify pre-order during loading (mark as verified/loaded)
router.put("/:id/verify", preorderController.verifyPreorder);

// Update delivery status for pre-orders
router.put("/:id/status", preorderController.updateDeliveryStatus);

// Auto assign all unassigned preorders based on category after truck assignment
router.post(
  "/assign-trucks/batch",
  preorderController.assignAllPreordersToTrucks
);

// ============ BASIC CRUD ROUTES ============

// Create new pre-order
router.post("/", preorderController.createPreorder);

// Get all pre-orders with optional filters
router.get("/", preorderController.getAllPreorders);

// Get single pre-order by ID
router.get("/:id", preorderController.getPreorderById);

// Edit the preorder
router.put("/:id", preorderController.editPreorder);

// Delete the preorder
router.delete("/:id", preorderController.deletePreorder);

module.exports = router;
