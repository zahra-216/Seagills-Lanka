// Backend/Route/AssignedTruckRoute.js
const express = require("express");
const router = express.Router();
const assignedTruckController = require("../Controller/AssignedTruckController");

// Assign truck
router.post("/", assignedTruckController.assignTruck);

// Get all assignments
router.get("/", assignedTruckController.getAllAssignments); // <-- make sure getAllAssignments exists in controller

// Get assignments by coordinator
router.get("/coordinator/:coordinatorId", assignedTruckController.getAssignmentsByCoordinator); // must exist

// Get assignments by date
router.get("/date/:date", assignedTruckController.getAssignmentsByDate); // must exist

// ✅ Get driver's assigned truck for today
router.get("/driver/:driverID", assignedTruckController.getDriverTruck);

// ✅ Get all trucks
router.get("/trucks", assignedTruckController.getAllTrucks);

// Update assignment
router.put("/:id", assignedTruckController.updateAssignment); // must exist

// Delete assignment
router.delete("/:id", assignedTruckController.deleteAssignment);

module.exports = router;
