const ManageProductStock = require("../Model/ManageProductStockModel");

// Get all stocks
exports.viewStocks = async (req, res) => {
  try {
    const stocks = await ManageProductStock.find().populate(
      "productID",
      "productName"
    );
    res.json(stocks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching stocks" });
  }
};

// Add stock
exports.addStock = async (req, res) => {
  try {
    const { productID, stockLevel, lastRestockedDate } = req.body;

    const existingStock = await ManageProductStock.findOne({ productID });
    if (existingStock) {
      return res
        .status(400)
        .json({ message: "Stock for this product already exists" });
    }

    const stock = new ManageProductStock({
      productID,
      stockLevel,
      lastRestockedDate,
    });

    await stock.save();
    res.status(201).json(stock);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error adding stock" });
  }
};

// Update stock
exports.updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { productID, stockLevel, lastRestockedDate } = req.body;

    const stock = await ManageProductStock.findByIdAndUpdate(
      id,
      { productID, stockLevel, lastRestockedDate },
      { new: true }
    );

    if (!stock)
      return res.status(404).json({ message: "Stock record not found" });

    res.json(stock);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating stock" });
  }
};

// Delete stock
exports.deleteStock = async (req, res) => {
  try {
    const { id } = req.params;
    const stock = await ManageProductStock.findByIdAndDelete(id);

    if (!stock)
      return res.status(404).json({ message: "Stock record not found" });

    res.json({ message: "Stock deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting stock" });
  }
};
