// controllers/TruckRouteController.js
const TruckRoute = require("../Model/TruckRouteModel");
const Truck = require("../Model/TruckModel");
const Route = require("../Model/RouteModel");

// CREATE a new truck-route assignment
const createTruckRoute = async (req, res, next) => {
  try {
    const { truckID, routeID, date, startTime, endTime } = req.body;

    const truck = await Truck.findById(truckID);
    if (!truck) return res.status(404).json({ message: "Truck not found" });

    const route = await Route.findById(routeID);
    if (!route) return res.status(404).json({ message: "Route not found" });

    const existingSchedule = await TruckRoute.findOne({
      truckID,
      date: new Date(date),
    });
    if (existingSchedule)
      return res.status(400).json({ message: "Truck already has a schedule for this date" });

    const truckRoute = new TruckRoute({
      truckID,
      routeID,
      date: new Date(date),
      startTime,
      endTime,
    });
    await truckRoute.save();

    // Update truck location to the route start by default
    if (route.start?.location) {
      await Truck.findByIdAndUpdate(truckID, {
        currentLocation: route.start.location,
        status: "idle",
      });
    }

    return res.status(201).json({ message: "TruckRoute created successfully", truckRoute });
  } catch (err) {
    next(err);
  }
};

// READ all truck-routes
const getAllTruckRoutes = async (req, res, next) => {
  try {
    const truckRoutes = await TruckRoute.find()
      .populate("truckID")
      .populate({
        path: "routeID",
        populate: { path: "branchID" },
      })
      .sort({ date: -1 });
    res.status(200).json(truckRoutes);
  } catch (err) {
    next(err);
  }
};

// READ a single truck-route by ID
const getTruckRouteById = async (req, res, next) => {
  try {
    const truckRoute = await TruckRoute.findById(req.params.id)
      .populate("truckID")
      .populate({
        path: "routeID",
        populate: { path: "branchID" },
      });
    if (!truckRoute) return res.status(404).json({ message: "TruckRoute not found" });
    res.status(200).json(truckRoute);
  } catch (err) {
    next(err);
  }
};

// UPDATE truck-route by ID
const updateTruckRoute = async (req, res, next) => {
  try {
    const { truckID, routeID, date, startTime, endTime } = req.body;
    const updateData = {};
    if (truckID) updateData.truckID = truckID;
    if (routeID) updateData.routeID = routeID;
    if (date) updateData.date = new Date(date);
    if (startTime) updateData.startTime = startTime;
    if (endTime) updateData.endTime = endTime;

    const truckRoute = await TruckRoute.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!truckRoute) return res.status(404).json({ message: "TruckRoute not found" });
    res.status(200).json({ message: "TruckRoute updated successfully", truckRoute });
  } catch (err) {
    next(err);
  }
};

// DELETE truck-route by ID
const deleteTruckRoute = async (req, res, next) => {
  try {
    const truckRoute = await TruckRoute.findByIdAndDelete(req.params.id);
    if (!truckRoute) return res.status(404).json({ message: "TruckRoute not found" });
    res.status(200).json({ message: "TruckRoute deleted successfully", truckRoute });
  } catch (err) {
    next(err);
  }
};

// GET schedules by truck ID
const getSchedulesByTruck = async (req, res, next) => {
  try {
    const { truckID } = req.params;
    const schedules = await TruckRoute.find({ truckID })
      .populate("routeID", "start end branchID")
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      message: "Truck schedules retrieved successfully",
      truckID,
      count: schedules.length,
      schedules,
    });
  } catch (err) {
    next(err);
  }
};

// GET schedules by date
const getSchedulesByDate = async (req, res, next) => {
  try {
    const { date } = req.params;
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const schedules = await TruckRoute.find({
      date: { $gte: startOfDay, $lte: endOfDay },
    })
      .populate("truckID", "truckNumber")
      .populate("routeID", "start end branchID");

    res.status(200).json({
      success: true,
      message: "Daily schedules retrieved successfully",
      date,
      count: schedules.length,
      schedules,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createTruckRoute,
  getTruckRouteById,
  getAllTruckRoutes,
  updateTruckRoute,
  deleteTruckRoute,
  getSchedulesByTruck,
  getSchedulesByDate,
};
