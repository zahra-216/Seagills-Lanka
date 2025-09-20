const express = require('express');
const router = express.Router();
const userController = require('../Controller/UserController');

// Helper routes for truck logistics system

// Get all delivery coordinators (for assignment dropdown)
// GET /api/users/delivery-coordinators
router.get('/delivery-coordinators', userController.getAllDeliveryCoordinators);

// Get delivery coordinator by ID
// GET /api/users/delivery-coordinators/64f5b2c9e4b0123456789abc
router.get('/delivery-coordinators/:id', userController.getDeliveryCoordinatorById);

// Get users by role (generic)
// GET /api/users/role/DeliveryCoordinator
router.get('/role/:role', userController.getUsersByRole);

// Get user by ID (generic)
// GET /api/users/64f5b2c9e4b0123456789abc
router.get('/:id', userController.getUserById);

// Create new user
// POST /api/users
router.post('/', userController.createUser);

module.exports = router;