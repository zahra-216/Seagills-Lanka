const express = require("express");
const { getProducts, getProductById } = require("../Controller/ProductController");

const router = express.Router();

// Browse all products
router.get("/", getProducts);

// Select one product
router.get("/:id", getProductById);

module.exports = router;
