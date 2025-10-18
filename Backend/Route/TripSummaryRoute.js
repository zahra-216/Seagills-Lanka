const express = require("express");
const router = express.Router();
const tripClosureController = require("../Controller/TripClosureController");
const tripReportPDFController = require("../Controller/TripReportPDFController");

// ALL SPECIFIC ROUTES FIRST (with extra path segments)
router.post("/close", tripClosureController.closeTripAndGenerateSummary);
router.get(
  "/truck/:truckId",
  tripClosureController.getTripSummaryByTruckAndDate
);
router.get(
  "/coordinator/:coordinatorId",
  tripClosureController.getTripSummariesByCoordinator
);

// THEN SPECIFIC ID ROUTES (with sub-paths)
router.get("/:id/pdf", tripReportPDFController.generateTripReportPDF);
router.get("/:id/report", tripClosureController.generateDetailedTripReport);
router.patch("/:id/approve", tripClosureController.approveTripSummary);

// FINALLY GENERIC ROUTES AT THE END
router.get("/", tripClosureController.getAllTripSummaries);
router.get("/:id", tripClosureController.getTripSummaryById);

module.exports = router;
