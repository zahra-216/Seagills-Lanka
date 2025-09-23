// controllers/TruckController.js
const Truck = require("../Model/TruckModel");
const Branch = require("../Model/BranchModel");

// CREATE a new truck
const createTruck = async (req, res, next) => {
  try {
    const { truckNumber, driver, branchID } = req.body;

    if (!truckNumber) {
      return res.status(400).json({ message: "Truck number is required" });
    }

    // Check if truck already exists
    const existingTruck = await Truck.findOne({ truckNumber });
    if (existingTruck) {
      return res.status(400).json({ message: "Truck with this number already exists" });
    }

    // Set default location to branch if provided, else [0,0]
    let currentLocation = { type: "Point", coordinates: [0, 0] };
    if (branchID) {
      const branch = await Branch.findById(branchID);
      if (branch?.location) {
        currentLocation = branch.location;
      }
    }

    const truck = new Truck({ truckNumber, driver, currentLocation });
    await truck.save();

    res.status(201).json({ message: "Truck created successfully", truck });
  } catch (err) {
    next(err);
  }
};

// READ all trucks
const getAllTrucks = async (req, res, next) => {
  try {
    const trucks = await Truck.find().populate("driver", "name");
    res.status(200).json(trucks);
  } catch (err) {
    next(err);
  }
};

// READ single truck by ID
const getTruckById = async (req, res, next) => {
  try {
    const truck = await Truck.findById(req.params.id).populate("driver", "name");
    if (!truck) return res.status(404).json({ message: "Truck not found" });
    res.status(200).json(truck);
  } catch (err) {
    next(err);
  }
};

// UPDATE truck by ID
const updateTruck = async (req, res, next) => {
  try {
    const { truckNumber, driver, branchID } = req.body;
    const updateData = {};
    if (truckNumber) updateData.truckNumber = truckNumber;
    if (driver) updateData.driver = driver;

    if (branchID) {
      const branch = await Branch.findById(branchID);
      if (branch?.location) {
        updateData.currentLocation = branch.location;
      }
    }

    const truck = await Truck.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!truck) return res.status(404).json({ message: "Truck not found" });

    res.status(200).json({ message: "Truck updated successfully", truck });
  } catch (err) {
    next(err);
  }
};

// DELETE truck by ID
const deleteTruck = async (req, res, next) => {
  try {
    const truck = await Truck.findByIdAndDelete(req.params.id);
    if (!truck) return res.status(404).json({ message: "Truck not found" });
    res.status(200).json({ message: "Truck deleted successfully", truck });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createTruck,
  getAllTrucks,
  getTruckById,
  updateTruck,
  deleteTruck,
};
