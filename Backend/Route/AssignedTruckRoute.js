// Backend/Route/AssignedTruckRoute.js
const express = require("express");
const router = express.Router();
const assignedTruckController = require("../Controller/AssignedTruckController");

// USER STORY 1: Admin assigns trucks to delivery coordinators

// Create new truck assignment
// POST /api/assigned-trucks
router.post("/", assignedTruckController.assignTruck);

// Get all truck assignments
// GET /api/assigned-trucks
router.get("/", assignedTruckController.getAllAssignments);

// Get assignments by delivery coordinator ID
// GET /api/assigned-trucks/coordinator/64f5b2c9e4b0123456789abc
router.get(
  "/coordinator/:coordinatorId",
  assignedTruckController.getAssignmentsByCoordinator
);

// Get assignments by date
// GET /api/assigned-trucks/date/2024-09-19
router.get("/date/:date", assignedTruckController.getAssignmentsByDate);

// Update truck assignment by ID
// PUT /api/assigned-trucks/64f5b2c9e4b0123456789abc
router.put("/:id", assignedTruckController.updateAssignment);

// Get today's full schedule (assignment + route details) for a coordinator
// GET /api/assigned-trucks/schedule/64f5b2c9e4b0123456789abc/2024-09-19
router.get(
  "/schedule/:coordinatorId/:date",
  assignedTruckController.getCoordinatorDailySchedule
);

// Delete truck assignment by ID
// DELETE /api/assigned-trucks/64f5b2c9e4b0123456789abc
router.delete("/:id", assignedTruckController.deleteAssignment);

module.exports = router;
