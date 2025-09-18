// Routes/TruckRoute.js
const express = require("express");
const router = express.Router();

const {
  createTruck,
  getTruckById,
  getAllTrucks,
  updateTruck,
  deleteTruck,
} = require("../Controller/TruckController");

// CREATE a new truck
router.post("/", createTruck);

// READ all trucks
router.get("/", getAllTrucks);

// READ a single truck by ID
router.get("/:id", getTruckById);

// UPDATE a truck by ID
router.put("/:id", updateTruck);

// DELETE a truck by ID
router.delete("/:id", deleteTruck);

module.exports = router;
