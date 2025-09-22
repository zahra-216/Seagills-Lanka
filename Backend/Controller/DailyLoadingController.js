const DailyLoading = require("../Model/DailyLoadingModel");
const Truck = require("../Model/TruckModel");
const { DeliveryCoordinator } = require("../Model/UserModel");
const Product = require("../Model/ProductModel");

// Allowed status values
const STATUS_ENUM = ["loading", "completed", "departed"];

// CREATE Daily Loading
exports.createDailyLoading = async (req, res) => {
  try {
    const {
      truckID,
      coordinatorID,
      category,
      date,
      loadedItems,
      totalWeight,
      loadingStartTime,
      loadingEndTime,
    } = req.body;

    // Validate required fields
    if (
      !truckID ||
      !coordinatorID ||
      !category ||
      !date ||
      !loadedItems?.length
    ) {
      return res.status(400).json({
        message:
          "truckID, coordinatorID, category, date, and loadedItems are required.",
      });
    }

    // Validate Truck
    const truck = await Truck.findById(truckID);
    if (!truck) return res.status(404).json({ message: "Truck not found" });

    // Validate Coordinator
    const coordinator = await DeliveryCoordinator.findById(coordinatorID);
    if (!coordinator)
      return res.status(404).json({ message: "Coordinator not found" });

    // Validate loadedItems using Promise.all
    try {
      await Promise.all(
        loadedItems.map(async (item) => {
          const product = await Product.findById(item.productID);
          if (!product)
            throw new Error(`Product not found for ID: ${item.productID}`);
          if (item.quantity <= 0)
            throw new Error("Quantity must be greater than 0");
        })
      );
    } catch (err) {
      return res.status(400).json({ message: err.message });
    }

    // Normalize date (set hours to start of day)
    const loadingDate = new Date(date);
    loadingDate.setHours(0, 0, 0, 0);

    // Prevent duplicate truck assignment on same date
    const existingLoading = await DailyLoading.findOne({
      truckID,
      date: {
        $gte: loadingDate,
        $lt: new Date(loadingDate.getTime() + 24 * 60 * 60 * 1000),
      },
    });
    if (existingLoading) {
      return res.status(400).json({
        message: "This truck already has a loading assigned for this date.",
      });
    }

    const newLoading = new DailyLoading({
      truckID,
      coordinatorID,
      category,
      date: loadingDate,
      loadedItems,
      totalWeight,
      loadingStartTime,
      loadingEndTime,
    });

    await newLoading.save();
    res.status(201).json(newLoading);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET All Daily Loadings (for all dates)
exports.getAllDailyLoadings = async (req, res) => {
  try {
    const loadings = await DailyLoading.find()
      .populate("truckID")
      .populate("coordinatorID")
      .populate("loadedItems.productID");
    res.json(loadings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET Daily Loading by ID
exports.getDailyLoadingById = async (req, res) => {
  try {
    const loading = await DailyLoading.findById(req.params.id)
      .populate("truckID")
      .populate("coordinatorID")
      .populate("loadedItems.productID");
    if (!loading)
      return res.status(404).json({ message: "Daily loading not found" });
    res.json(loading);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Today's Daily Loadings
exports.getTodayLoadings = async (req, res) => {
  try {
    const today = new Date();
    const start = new Date(today);
    start.setHours(0, 0, 0, 0);
    const end = new Date(today);
    end.setHours(23, 59, 59, 999);

    const loadings = await DailyLoading.find({
      date: { $gte: start, $lte: end },
    })
      .populate("truckID", "plateNo colour")
      .populate("coordinatorID", "firstName lastName username")
      .populate("loadedItems.productID", "productName category price unit")
      .select(
        "date status loadedItems totalWeight loadingStartTime loadingEndTime"
      );

    if (!loadings.length) {
      return res.status(404).json({ message: "No loadings found for today" });
    }

    res.json({
      success: true,
      date: today.toISOString().split("T")[0],
      count: loadings.length,
      loadings,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE Daily Loading
exports.updateDailyLoading = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      loadedItems,
      status,
      totalWeight,
      loadingStartTime,
      loadingEndTime,
    } = req.body;

    const updateData = {};

    // Validate and set loadedItems if provided
    if (loadedItems) {
      await Promise.all(
        loadedItems.map(async (item) => {
          const product = await Product.findById(item.productID);
          if (!product)
            throw new Error(`Product not found for ID: ${item.productID}`);
          if (item.quantity <= 0)
            throw new Error("Quantity must be greater than 0");
        })
      );
      updateData.loadedItems = loadedItems;
    }

    // Validate and set status
    if (status) {
      if (!STATUS_ENUM.includes(status)) {
        return res.status(400).json({ message: "Invalid status value" });
      }
      updateData.status = status;
    } else if (loadingEndTime) {
      // If loadingEndTime provided but no status, auto-set to completed
      updateData.status = "completed";
    }

    if (totalWeight !== undefined) updateData.totalWeight = totalWeight;
    if (loadingStartTime) updateData.loadingStartTime = loadingStartTime;
    if (loadingEndTime) updateData.loadingEndTime = loadingEndTime;

    const updatedRecord = await DailyLoading.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).populate([
      { path: "truckID", select: "plateNo colour" },
      { path: "coordinatorID", select: "firstName lastName username" },
      { path: "loadedItems.productID", select: "productName category price" },
    ]);

    if (!updatedRecord) {
      return res.status(404).json({ message: "Daily loading not found" });
    }

    res.status(200).json({
      success: true,
      message: "Daily loading updated successfully",
      loadingRecord: updatedRecord,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE Daily Loading
exports.deleteDailyLoading = async (req, res) => {
  try {
    const loading = await DailyLoading.findByIdAndDelete(req.params.id);
    if (!loading)
      return res.status(404).json({ message: "Daily loading not found" });
    res.json({ message: "Daily loading deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET Loadings by Truck ID (all dates)
exports.getLoadingsByTruckId = async (req, res) => {
  try {
    const { truckId } = req.params;
    const truck = await Truck.findById(truckId);
    if (!truck) return res.status(404).json({ message: "Truck not found" });

    const loadings = await DailyLoading.find({ truckID: truckId })
      .populate("truckID", "plateNo colour")
      .populate("coordinatorID", "firstName lastName username")
      .populate("loadedItems.productID", "productName category price unit")
      .select(
        "date status loadedItems totalWeight loadingStartTime loadingEndTime"
      );

    if (!loadings.length)
      return res
        .status(404)
        .json({ message: "No loadings found for this truck" });

    res.json({ success: true, count: loadings.length, loadings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET Loadings by Coordinator ID (all dates)
exports.getLoadingsByCoordinatorId = async (req, res) => {
  try {
    const { coordinatorId } = req.params;
    const coordinator = await DeliveryCoordinator.findById(coordinatorId);
    if (!coordinator)
      return res.status(404).json({ message: "Coordinator not found" });

    const loadings = await DailyLoading.find({ coordinatorID: coordinatorId })
      .populate("truckID", "plateNo colour")
      .populate("coordinatorID", "firstName lastName username")
      .populate("loadedItems.productID", "productName category price unit")
      .select(
        "date status loadedItems totalWeight loadingStartTime loadingEndTime"
      );

    if (!loadings.length)
      return res
        .status(404)
        .json({ message: "No loadings found for this coordinator" });

    res.json({ success: true, count: loadings.length, loadings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET Loadings by Date
exports.getLoadingsByDate = async (req, res) => {
  try {
    const { date } = req.params;
    if (!date) return res.status(400).json({ message: "Date is required" });

    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const loadings = await DailyLoading.find({
      date: { $gte: start, $lte: end },
    })
      .populate("truckID", "plateNo colour")
      .populate("coordinatorID", "firstName lastName username")
      .populate("loadedItems.productID", "productName category price unit")
      .select(
        "date status loadedItems totalWeight loadingStartTime loadingEndTime"
      );

    if (!loadings.length)
      return res
        .status(404)
        .json({ message: "No loadings found for this date" });

    res.json({ success: true, date, count: loadings.length, loadings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
