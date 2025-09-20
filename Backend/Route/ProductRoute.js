const express = require('express');
const router = express.Router();
const productController = require('../Controller/ProductController');

// Basic product routes for CRUD operations
// CREATE - Add new product
// POST /api/products
router.post('/', productController.createProduct);

// READ - Get single product by ID
// GET /api/products/66f5b2c9e4b0123456789abc
router.get('/:id', productController.getProductById);

// UPDATE - Update product by ID  
// PUT /api/products/66f5b2c9e4b0123456789abc
router.put('/:id', productController.updateProduct);

// DELETE - Delete product by ID
// DELETE /api/products/66f5b2c9e4b0123456789abc
router.delete('/:id', productController.deleteProduct);

// Get all products
// GET /api/products
router.get('/', productController.getAllProducts);

// Get products by category
// GET /api/products/category/perishable 
router.get('/category/:category', productController.getProductsByCategory);


// Product routes for additional functionalities
// SEARCH - Search products by query
// GET /api/products/search?query=apple
router.get('/search', productController.searchProducts);

// STATISTICS - Get product statistics
// GET /api/products/statistics
router.get('/statistics', productController.getProductStatistics);

// CATEGORIES - Get all unique categories
// GET /api/products/categories
router.get('/categories', productController.getProductCategories);

module.exports = router;