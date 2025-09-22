const TruckRoute = require("../Model/TruckRouteModel");

// CREATE: Insert a new truck-route assignment
const createTruckRoute = async (req, res, next) => {
  try {
    const { truckID, routeID, date, startTime, endTime } = req.body;

    const truckRoute = new TruckRoute({
      truckID,
      routeID,
      date,
      startTime,
      endTime
    });

    await truckRoute.save();
    return res.status(201).json({ message: "TruckRoute created successfully", truckRoute });
  } catch (err) {
    next(err);
  }
};

// READ: Get a single truck-route by ID
const getTruckRouteById = async (req, res, next) => {
  try {
    const truckRoute = await TruckRoute.findById(req.params.id)
      .populate("truckID")
      .populate({
        path: "routeID",
        populate: { path: "branchID" } // populate branch info in route
      });

    if (!truckRoute) return res.status(404).json({ message: "TruckRoute not found" });
    return res.status(200).json(truckRoute);
  } catch (err) {
    next(err);
  }
};

// READ: Get all truck-routes
const getAllTruckRoutes = async (req, res, next) => {
  try {
    const truckRoutes = await TruckRoute.find()
      .populate("truckID")
      .populate({
        path: "routeID",
        populate: { path: "branchID" }
      });
    return res.status(200).json(truckRoutes);
  } catch (err) {
    next(err);
  }
};

// UPDATE: Update truck-route by ID
const updateTruckRoute = async (req, res, next) => {
  try {
    const { truckID, routeID, date, startTime, endTime } = req.body;
    const updateData = {};
    if (truckID) updateData.truckID = truckID;
    if (routeID) updateData.routeID = routeID;
    if (date) updateData.date = date;
    if (startTime) updateData.startTime = startTime;
    if (endTime) updateData.endTime = endTime;

    const truckRoute = await TruckRoute.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!truckRoute) return res.status(404).json({ message: "TruckRoute not found" });
    return res.status(200).json({ message: "TruckRoute updated successfully", truckRoute });
  } catch (err) {
    next(err);
  }
};

// DELETE: Delete truck-route by ID
const deleteTruckRoute = async (req, res, next) => {
  try {
    const truckRoute = await TruckRoute.findByIdAndDelete(req.params.id);
    if (!truckRoute) return res.status(404).json({ message: "TruckRoute not found" });
    return res.status(200).json({ message: "TruckRoute deleted successfully", truckRoute });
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
};
