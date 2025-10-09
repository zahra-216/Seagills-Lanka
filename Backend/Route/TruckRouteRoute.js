// Backend/Route/TruckRouteRoute.js
const express = require("express");
const router = express.Router();

const {
  createTruckRoute,
  getTruckRouteById,
  getAllTruckRoutes,
  updateTruckRoute,
  deleteTruckRoute,
  getSchedulesByTruck,
  getSchedulesByDate,
} = require("../Controller/TruckRouteController");

// CREATE a new truck-route
router.post("/", createTruckRoute);

// READ all truck-routes
router.get("/", getAllTruckRoutes);

// READ single truck-route
router.get("/:id", getTruckRouteById);

// UPDATE truck-route by ID
router.put("/:id", updateTruckRoute);

// DELETE truck-route by ID
router.delete("/:id", deleteTruckRoute);

// GET schedules by truck ID
router.get("/truck/:truckID", getSchedulesByTruck);

// GET schedules by date
router.get("/date/:date", getSchedulesByDate);

module.exports = router;
