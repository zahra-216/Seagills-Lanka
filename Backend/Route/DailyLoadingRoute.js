// Backend/Route/DailyLoadingRoute.js
const express = require("express");
const router = express.Router();
const DailyLoadingController = require("../Controller/DailyLoadingController");

// Filter-based queries
// Get Loadings by Truck ID (all dates)
// GET /api/daily-loadings/truck/64f5b2c9e4b0123456789abc
router.get("/truck/:truckId", DailyLoadingController.getLoadingsByTruckId);

// Get Loadings by Coordinator ID (all dates)
// GET /api/daily-loadings/coordinator/64f5b2c9e4b0123456789abc
router.get(
  "/coordinator/:coordinatorId",
  DailyLoadingController.getLoadingsByCoordinatorId
);

// Get Loadings by Date
// GET /api/daily-loadings/date/2023-09-01
router.get("/date/:date", DailyLoadingController.getLoadingsByDate);

// CRUD Routes
// Create daily loading record
// POST /api/daily-loadings
router.post("/", DailyLoadingController.createDailyLoading);

// Get all daily loadings
// GET /api/daily-loadings
router.get("/", DailyLoadingController.getAllDailyLoadings);

// Get daily loading by ID
// GET /api/daily-loadings/64f5b2c9e4b0123456789abc
router.get("/:id", DailyLoadingController.getDailyLoadingById);

// Get Today's Loadings
// GET /api/daily-loadings/today
router.get("/today", DailyLoadingController.getTodayLoadings);

// Update daily loading
// PUT /api/daily-loadings/64f5b2c9e4b0123456789abc
router.put("/:id", DailyLoadingController.updateDailyLoading);

// Delete daily loading
// DELETE /api/daily-loadings/64f5b2c9e4b0123456789abc
router.delete("/:id", DailyLoadingController.deleteDailyLoading);

module.exports = router;
