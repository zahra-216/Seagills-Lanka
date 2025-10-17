const AssignedTruck = require("../Model/AssignedTruckModel");

// Daily Truck Report
const getDailyTruckReport = async (req, res) => {
  try {
    const { date } = req.params; // 'YYYY-MM-DD' from frontend

    console.log("\n========== DAILY TRUCK REPORT ==========");
    console.log("Requested date:", date);

    // Parse the date string (YYYY-MM-DD)
    const d = new Date(date);
    const start = new Date(d.setHours(0, 0, 0, 0));
    const end = new Date(d.setHours(23, 59, 59, 999));

    console.log("Query range:", start.toISOString(), "to", end.toISOString());

    // Query AssignedTruck collection (same as getAllAssignments)
    const assignments = await AssignedTruck.find({
      date: { $gte: start, $lte: end }
    })
      .populate("truckID")
      .populate("driverID", "firstName lastName email telephone licenseNumber assignedTruck")
      .populate("deliveryCoordinatorID")
      .populate("branchID", "branchName branchAddress location")
      .sort({ createdAt: -1 });

    console.log(`Found ${assignments.length} assignments for ${date}`);

    // Map to report format
    const report = assignments.map(a => ({
      _id: a._id,
      truckNumber: a.truckID?.truckNumber || "N/A",
      plateNo: a.truckID?.plateNo || "N/A",
      colour: a.truckID?.colour || "N/A",
      status: a.truckID?.status || "N/A",
      driverName: a.driverID 
        ? `${a.driverID.firstName} ${a.driverID.lastName}` 
        : "N/A",
      coordinatorName: a.deliveryCoordinatorID
        ? `${a.deliveryCoordinatorID.firstName} ${a.deliveryCoordinatorID.lastName}`
        : "N/A",
      branchName: a.branchID?.branchName || "N/A",
      category: a.category || "N/A",
      startTime: a.startTime || "-",
      endTime: a.endTime || null,
      tripStatus: a.tripStatus || "Pending",
    }));

    console.log(`Report prepared with ${report.length} records`);
    console.log("========== END REPORT ==========\n");

    res.status(200).json({
      success: true,
      date,
      totalTrucks: report.length,
      report,
    });
  } catch (error) {
    console.error("❌ Error generating daily truck report:", error);
    res.status(500).json({
      success: false,
      message: "Error generating daily truck report",
      error: error.message,
    });
  }
};

module.exports = { getDailyTruckReport };