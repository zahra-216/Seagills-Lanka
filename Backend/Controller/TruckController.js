// controllers/TruckController.js
const Truck = require("../Model/TruckModel");

// CREATE: Insert a new truck
const createTruck = async (req, res, next) => {
  try {
    const { plateNo, colour } = req.body;

    if (!plateNo) {
      return res.status(400).json({
        success: false,
        message: "Plate number is required",
      });
    }

    // Check if truck with this plate number already exists
    const existingTruck = await Truck.findOne({ plateNo });
    if (existingTruck) {
      return res.status(400).json({
        success: false,
        message: "Truck with this plate number already exists",
      });
    }

    const truck = new Truck({ plateNo, colour });
    await truck.save();

    // Return the inserted truck
    return res
      .status(201)
      .json({ message: "Truck created successfully", truck });
  } catch (err) {
    next(err);
  }
};

// READ: Get a single truck by ID
const getTruckById = async (req, res, next) => {
  try {
    const truck = await Truck.findById(req.params.id);
    if (!truck) return res.status(404).json({ message: "Truck not found" });
    // Return the found truck
    return res.status(200).json(truck);
  } catch (err) {
    next(err);
  }
};

// READ: Get all trucks
const getAllTrucks = async (req, res, next) => {
  try {
    const trucks = await Truck.find();
    // Return the list of trucks
    return res.status(200).json(trucks);
  } catch (err) {
    next(err);
  }
};

// UPDATE: Update truck by ID
const updateTruck = async (req, res, next) => {
  try {
    const { plateNo, colour } = req.body;
    const truck = await Truck.findByIdAndUpdate(
      req.params.id,
      { plateNo, colour },
      { new: true, runValidators: true }
    );
    if (!truck) return res.status(404).json({ message: "Truck not found" });
    // Return the updated truck
    return res
      .status(200)
      .json({ message: "Truck updated successfully", truck });
  } catch (err) {
    next(err);
  }
};

// DELETE: Delete truck by ID
const deleteTruck = async (req, res, next) => {
  try {
    const truck = await Truck.findByIdAndDelete(req.params.id);
    if (!truck) return res.status(404).json({ message: "Truck not found" });
    // Return the deleted truck
    return res
      .status(200)
      .json({ message: "Truck deleted successfully", truck });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createTruck,
  getTruckById,
  getAllTrucks,
  updateTruck,
  deleteTruck,
};
