// Backend/Route/UserRoute.js
const express = require("express");
const {
  registerUser,
  loginUser,
  getAllDeliveryCoordinators,
  getDeliveryCoordinatorById,
  getUserById,
  getUsersByRole,
} = require("../Controller/UserController");

const router = express.Router();

// Register route
router.post("/register", registerUser);

// Login route
router.post("/login", loginUser);

// Helper routes for truck logistics system

// Get all delivery coordinators (for assignment dropdown)
// GET /api/users/delivery-coordinators
router.get("/delivery-coordinators", getAllDeliveryCoordinators);

// Get delivery coordinator by ID
// GET /api/users/delivery-coordinators/64f5b2c9e4b0123456789abc
router.get("/delivery-coordinators/:id", getDeliveryCoordinatorById);

// Get users by role (generic)
// GET /api/users/role/DeliveryCoordinator
router.get("/role/:role", getUsersByRole);

// Get user by ID (generic)
// GET /api/users/64f5b2c9e4b0123456789abc
router.get("/:id", getUserById);

module.exports = router;
