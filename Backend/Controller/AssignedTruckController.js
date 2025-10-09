const mongoose = require("mongoose");
const AssignedTruck = require("../Model/AssignedTruckModel");
const Truck = require("../Model/TruckModel");
const { TruckDriver } = require("../Model/UserModel");

// ----------------------
// Assign a truck to a driver
// ----------------------
const assignTruck = async (req, res) => {
  try {
    const { truckID, driverID, deliveryCoordinatorID, date } = req.body;

    const truck = await Truck.findById(truckID);
    if (!truck) return res.status(404).json({ message: "Truck not found" });

    const driver = await TruckDriver.findById(driverID);
    if (!driver) return res.status(404).json({ message: "Driver not found" });

    const assignment = new AssignedTruck({ truckID, driverID, deliveryCoordinatorID, date });
    await assignment.save();

    // Update truck status
    truck.status = "assigned";
    // When assigning truck to driver
truck.currentLocation = branch.location; // or the driver’s starting point
await truck.save();

    // Update driver assignment
    driver.assignedTruck = truckID;
    await driver.save();

    res.status(201).json({ success: true, message: "Truck assigned successfully", assignment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------
// Delete assignment
// ----------------------
const deleteAssignment = async (req, res) => {
  try {
    const { id } = req.params;

    const assignment = await AssignedTruck.findByIdAndDelete(id);
    if (!assignment) return res.status(404).json({ message: "Assignment not found" });

    // Reset truck status
    const truck = await Truck.findById(assignment.truckID);
    if (truck) {
      truck.status = "idle";
      await truck.save();
    }

    // Reset driver assignment
    const driver = await TruckDriver.findById(assignment.driverID);
    if (driver) {
      driver.assignedTruck = null;
      await driver.save();
    }

    res.status(200).json({ success: true, message: "Assignment deleted, truck and driver reset" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------
// Get assigned truck for driver (today)
// ----------------------
const getDriverTruck = async (req, res) => {
  try {
    const driverID = req.params.driverID;

    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    const assignment = await AssignedTruck.findOne({
      driverID,
      date: { $gte: startOfDay, $lte: endOfDay }
    }).populate({
      path: "truckID",
      select: "plateNo colour status currentLocation"
    });

    if (!assignment) {
      return res.status(404).json({ success: false, message: "No assigned truck today" });
    }

    // Optional: update driver.assignedTruck
    const driver = await TruckDriver.findById(driverID);
    if (driver) {
      driver.assignedTruck = assignment.truckID._id;
      await driver.save();
    }

    res.status(200).json({ success: true, truck: assignment.truckID });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------
// Get all trucks
// ----------------------
const getAllTrucks = async (req, res) => {
  try {
    const trucks = await Truck.find();
    res.status(200).json({ success: true, trucks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------
// Get all assignments
// ----------------------
const getAllAssignments = async (req, res) => {
  try {
    const assignments = await AssignedTruck.find()
      .populate("truckID driverID deliveryCoordinatorID");
    res.status(200).json({ success: true, assignments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------
// Get assignments by coordinator
// ----------------------
const getAssignmentsByCoordinator = async (req, res) => {
  try {
    const { coordinatorId } = req.params;
    const assignments = await AssignedTruck.find({ deliveryCoordinatorID: coordinatorId })
      .populate("truckID driverID");
    res.status(200).json({ success: true, assignments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------
// Get assignments by date
// ----------------------
const getAssignmentsByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const d = new Date(date);
    const start = new Date(d.setHours(0, 0, 0, 0));
    const end = new Date(d.setHours(23, 59, 59, 999));

    const assignments = await AssignedTruck.find({ date: { $gte: start, $lte: end } })
      .populate("truckID driverID deliveryCoordinatorID");
    res.status(200).json({ success: true, assignments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------
// Update assignment
// ----------------------
const updateAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const assignment = await AssignedTruck.findByIdAndUpdate(id, updateData, { new: true })
      .populate("truckID driverID deliveryCoordinatorID");

    if (!assignment) {
      return res.status(404).json({ success: false, message: "Assignment not found" });
    }

    res.status(200).json({ success: true, assignment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------
// Export all functions
// ----------------------
module.exports = {
  assignTruck,
  deleteAssignment,
  getDriverTruck,
  getAllTrucks,
  getAllAssignments,
  getAssignmentsByCoordinator,
  getAssignmentsByDate,
  updateAssignment,
};
