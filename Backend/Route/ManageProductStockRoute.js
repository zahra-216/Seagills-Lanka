const express = require("express");
const router = express.Router();
const manageStockController = require("../Controller/ManageProductStockController");

router.get("/view", manageStockController.viewStocks);
router.post("/add", manageStockController.addStock);
router.put("/update/:id", manageStockController.updateStock);
router.delete("/delete/:id", manageStockController.deleteStock);

module.exports = router;
