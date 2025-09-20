const express = require("express");
const router = express.Router();

const {
  createTruckRoute,
  getTruckRouteById,
  getAllTruckRoutes,
  updateTruckRoute,
  deleteTruckRoute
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

module.exports = router;
