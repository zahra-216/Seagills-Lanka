// Backend/Controller/AssignedTruckController.js
const AssignedTruck = require("../Model/AssignedTruckModel");
const Truck = require("../Model/TruckModel");
const { DeliveryCoordinator } = require("../Model/UserModel");
const Driver = require("../Model/DriverModel");

// USER STORY 1: Admin assigns trucks to delivery coordinators - Truck Logistics

// Assign truck to delivery coordinator - create truck assignment
const assignTruck = async (req, res) => {
  try {
    const { truckID, driverID, deliveryCoordinatorID, date } = req.body;

    const assignmentDate = new Date(date);

    // Validate truck exists
    const truck = await Truck.findById(truckID);
    if (!truck) {
      return res.status(404).json({ message: "Truck not found" });
    }

    // Validate delivery coordinator exists
    const coordinator = await DeliveryCoordinator.findById(
      deliveryCoordinatorID
    );
    if (!coordinator) {
      return res
        .status(404)
        .json({ message: "Delivery coordinator not found" });
    }

    // Validate driver exists
    const driver = await Driver.findById(driverID);
    if (!driver) {
      return res.status(404).json({ message: "Driver not found" });
    }

    // Check if truck already assigned that day
    const existingTruckAssignment = await AssignedTruck.findOne({
      truckID,
      date: assignmentDate,
    });
    if (existingTruckAssignment) {
      return res
        .status(400)
        .json({ message: "This truck is already assigned for this date" });
    }

    // Check if driver already assigned that day
    const existingDriverAssignment = await AssignedTruck.findOne({
      driverID,
      date: assignmentDate,
    });
    if (existingDriverAssignment) {
      return res
        .status(400)
        .json({ message: "This driver is already assigned for this date" });
    }

    // Check if coordinator already assigned that day
    const existingCoordinatorAssignment = await AssignedTruck.findOne({
      deliveryCoordinatorID,
      date: assignmentDate,
    });
    if (existingCoordinatorAssignment) {
      return res.status(400).json({
        message: "This coordinator is already assigned for this date",
      });
    }

    // Create new assignment
    const assignment = new AssignedTruck({
      truckID,
      driverID,
      deliveryCoordinatorID,
      date: assignmentDate,
    });

    const savedAssignment = await assignment.save();

    // Return populated data for frontend display
    await savedAssignment.populate([
      { path: "truckID", select: "plateNo colour" },
      { path: "driverID", select: "driverName driverTelephone" },
      { path: "deliveryCoordinatorID", select: "firstName lastName username" },
    ]);

    res.status(201).json({
      success: true,
      message: "Truck assigned successfully",
      assignment: savedAssignment,
    });
  } catch (error) {
    // Handle duplicate assignment error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Duplicate assignment detected",
        error: error.message,
      });
    }
    res.status(500).json({
      success: false,
      message: "Error assigning truck",
      error: error.message,
    });
  }
};

// Get all truck assignments (for Admin dashboard)
const getAllAssignments = async (req, res) => {
  try {
    const assignments = await AssignedTruck.find()
      .populate("truckID", "plateNo colour")
      .populate("driverID", "driverName driverTelephone")
      .populate("deliveryCoordinatorID", "firstName lastName username")
      .sort({ date: -1 }); // Latest first

    res.status(200).json({
      success: true,
      message: "All assignments retrieved successfully",
      count: assignments.length,
      assignments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error retrieving assignments",
      error: error.message,
    });
  }
};

// Get assignments by delivery coordinator (for coordinator's view)
const getAssignmentsByCoordinator = async (req, res) => {
  try {
    const { coordinatorId } = req.params;

    const assignments = await AssignedTruck.find({
      deliveryCoordinatorID: coordinatorId,
    })
      .populate("truckID", "plateNo colour")
      .populate("driverID", "driverName driverTelephone")
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      message: "Coordinator assignments retrieved successfully",
      count: assignments.length,
      assignments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error retrieving coordinator assignments",
      error: error.message,
    });
  }
};

// Get assignments by date (for daily operations)
const getAssignmentsByDate = async (req, res) => {
  try {
    const { date } = req.params;

    // Set date range for the entire day
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const assignments = await AssignedTruck.find({
      date: { $gte: startOfDay, $lte: endOfDay },
    })
      .populate("truckID", "plateNo colour")
      .populate("driverID", "driverName driverTelephone")
      .populate("deliveryCoordinatorID", "firstName lastName username");

    res.status(200).json({
      success: true,
      message: "Daily assignments retrieved successfully",
      date: date,
      count: assignments.length,
      assignments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error retrieving daily assignments",
      error: error.message,
    });
  }
};

// Update truck assignment
const updateAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const { truckID, driverID, deliveryCoordinatorID, date } = req.body;

    const assignmentDate = new Date(date);

    // Check truck not double-booked
    const truckConflict = await AssignedTruck.findOne({
      truckID,
      date: assignmentDate,
      _id: { $ne: id },
    });

    if (truckConflict) {
      return res
        .status(400)
        .json({ message: "This truck is already assigned for this date" });
    }

    // Check driver not double-booked
    const driverConflict = await AssignedTruck.findOne({
      driverID,
      date: assignmentDate,
      _id: { $ne: id },
    });

    if (driverConflict) {
      return res
        .status(400)
        .json({ message: "This driver is already assigned for this date" });
    }

    // Check coordinator not double-booked
    const coordinatorConflict = await AssignedTruck.findOne({
      deliveryCoordinatorID,
      date: assignmentDate,
      _id: { $ne: id },
    });

    if (coordinatorConflict) {
      return res.status(400).json({
        message: "This coordinator is already assigned for this date",
      });
    }

    // Perform update
    const updatedAssignment = await AssignedTruck.findByIdAndUpdate(
      id,
      { truckID, driverID, deliveryCoordinatorID, date: assignmentDate },
      { new: true, runValidators: true }
    ).populate([
      { path: "truckID", select: "plateNo colour" },
      { path: "driverID", select: "driverName driverTelephone" },
      { path: "deliveryCoordinatorID", select: "firstName lastName username" },
    ]);

    if (!updatedAssignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    res.status(200).json({
      success: true,
      message: "Assignment updated successfully",
      assignment: updatedAssignment,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Duplicate assignment detected",
        error: error.message,
      });
    }
    res.status(500).json({
      success: false,
      message: "Error updating assignment",
      error: error.message,
    });
  }
};

// Delete truck assignment
const deleteAssignment = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedAssignment = await AssignedTruck.findByIdAndDelete(id);

    if (!deletedAssignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    res.status(200).json({
      success: true,
      message: "Assignment deleted successfully",
      assignment: deletedAssignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting assignment",
      error: error.message,
    });
  }
};

const getCoordinatorDailySchedule = async (req, res) => {
  try {
    const { coordinatorId, date } = req.params; // Expects coordinator ID and date (e.g., YYYY-MM-DD)

    // 1. Define the date range for the assignment/schedule lookup (entire day)
    const checkDate = new Date(date);
    const startOfDay = new Date(checkDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(checkDate);
    endOfDay.setHours(23, 59, 59, 999);

    // 2. Find the truck assigned to this coordinator for today
    const assignment = await AssignedTruck.findOne({
      deliveryCoordinatorID: coordinatorId,
      date: { $gte: startOfDay, $lte: endOfDay },
    })
      .select("truckID driverID")
      .populate("driverID", "driverName");

    if (!assignment) {
      return res.status(200).json({
        success: true,
        message: "No assignment found for today.",
        schedule: null,
      });
    }

    // 3. Find the truck's route schedule for today
    // We use the truckID found in the assignment
    const schedule =
      await require("./TruckRouteController").getScheduleByTruckAndDate({
        truckID: assignment.truckID,
        date: date,
      });

    if (!schedule) {
      return res.status(200).json({
        success: true,
        message: "Truck assigned but no schedule set for today.",
        schedule: {
          truckID: assignment.truckID,
          driverID: assignment.driverID,
        },
      });
    }

    // 4. Return the combined data
    res.status(200).json({
      success: true,
      message: "Daily schedule retrieved successfully.",
      schedule: {
        truck: schedule.truckID.plateNo,
        driver: assignment.driverID?.driverName || "N/A",
        route: `${schedule.routeID.start.name} to ${schedule.routeID.end.name}`,
        startTime: schedule.startTime,
        endTime: schedule.endTime, // This will be null/undefined if not completed
        truckId: assignment.truckID._id,
      },
    });
  } catch (error) {
    console.error("Error retrieving coordinator daily schedule:", error);
    res.status(500).json({
      success: false,
      message: "Error retrieving coordinator daily schedule.",
      error: error.message,
    });
  }
};

module.exports = {
  assignTruck,
  getAllAssignments,
  getAssignmentsByCoordinator,
  getAssignmentsByDate,
  updateAssignment,
  deleteAssignment,
  getCoordinatorDailySchedule,
};
