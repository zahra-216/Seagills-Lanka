const Product = require("../Model/ProductModel");
const Truck = require("../Model/TruckModel");
const { DeliveryCoordinator } = require("../Model/UserModel");
const mongoose = require("mongoose"); // import mongoose for ObjectId validation

// CRUD methods for Product management
// CREATE - Add new product
const createProduct = async (req, res) => {
  try {
    const { productName, productDescription, category, price } = req.body;

    // Validation: Check required fields
    if (!productName || !price) {
      return res.status(400).json({
        success: false,
        message: "Product name and price are required",
      });
    }

    // Validation: Check if price is a positive number
    if (isNaN(price) || price <= 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a positive number",
      });
    }

    // Validation: Check if product name already exists (case-insensitive)
    const existingProduct = await Product.findOne({
      productName: { $regex: new RegExp("^" + productName.trim() + "$", "i") },
    });

    if (existingProduct) {
      return res.status(400).json({
        success: false,
        message: "Product with this name already exists",
      });
    }

    // Create new product
    const newProduct = new Product({
      productName: productName.trim(),
      productDescription: productDescription ? productDescription.trim() : "",
      category: category ? category.trim() : "",
      price: parseFloat(price),
    });

    const savedProduct = await newProduct.save();

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product: savedProduct,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error creating product",
      error: error.message,
    });
  }
};

// READ - Get single product by ID
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validation: Check if ID is valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID format",
      });
    }

    // Find product by ID
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product retrieved successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error retrieving product",
      error: error.message,
    });
  }
};

// UPDATE - Update product by ID
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { productName, productDescription, category, price } = req.body;

    // Validation: Check if ID is valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID format",
      });
    }

    // Validation: Check if price is valid (if provided)
    if (price !== undefined && (isNaN(price) || price <= 0)) {
      return res.status(400).json({
        success: false,
        message: "Price must be a positive number",
      });
    }

    // Validation: Check if product name already exists (excluding current product)
    if (productName) {
      const existingProduct = await Product.findOne({
        productName: {
          $regex: new RegExp("^" + productName.trim() + "$", "i"),
        },
        _id: { $ne: id }, // Exclude current product from check
      });

      if (existingProduct) {
        return res.status(400).json({
          success: false,
          message: "Another product with this name already exists",
        });
      }
    }

    // Prepare update data (only include fields that were provided)
    const updateData = {};
    if (productName) updateData.productName = productName.trim();
    if (productDescription !== undefined)
      updateData.productDescription = productDescription.trim();
    if (category !== undefined) updateData.category = category.trim();
    if (price !== undefined) updateData.price = parseFloat(price);

    // Update the product
    const updatedProduct = await Product.findByIdAndUpdate(id, updateData, {
      new: true, // Return the updated document
      runValidators: true, // Run mongoose validations
    });

    if (!updatedProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating product",
      error: error.message,
    });
  }
};

// DELETE - Delete product by ID
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Validation: Check if ID is valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID format",
      });
    }

    // Delete the product
    const deletedProduct = await Product.findByIdAndDelete(id);

    if (!deletedProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
      product: deletedProduct,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting product",
      error: error.message,
    });
  }
};

// Get all products (for loading selection dropdown)
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().select(
      "productName productDescription category price"
    );

    res.status(200).json({
      success: true,
      message: "Products retrieved successfully",
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error retrieving products",
      error: error.message,
    });
  }
};

// Get products by category (for organizing loading)
const getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    const products = await Product.find({ category }).select(
      "productName productDescription category price"
    );

    res.status(200).json({
      success: true,
      message: `Products in ${category} category retrieved successfully`,
      category,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error retrieving products by category",
      error: error.message,
    });
  }
};

// Additional Utility Methods
// SEARCH - Search products by name or category
const searchProducts = async (req, res) => {
  try {
    const { query } = req.query; // Get search query from URL parameters (?query=apple)

    // Validation: Check if search query is provided
    if (!query || query.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    // Create case-insensitive regex pattern for search
    const searchRegex = new RegExp(query.trim(), "i");

    // Search ONLY in productName and category
    const products = await Product.find({
      $or: [{ productName: searchRegex }, { category: searchRegex }],
    }).select("productName productDescription category price");

    res.status(200).json({
      success: true,
      message: `Search results for "${query.trim()}" in product names and categories`,
      searchQuery: query.trim(),
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error searching products",
      error: error.message,
    });
  }
};

// GET CATEGORIES - Get list of all unique categories
const getProductCategories = async (req, res) => {
  try {
    // Get distinct categories from products
    const categories = await Product.distinct("category");

    // Remove empty categories and sort
    const validCategories = categories
      .filter((cat) => cat && cat.trim() !== "")
      .sort();

    res.status(200).json({
      success: true,
      message: "Product categories retrieved successfully",
      count: validCategories.length,
      categories: validCategories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error retrieving product categories",
      error: error.message,
    });
  }
};

// STATISTICS - Get product statistics and analytics
const getProductStatistics = async (req, res) => {
  try {
    // Get total count of products
    const totalProducts = await Product.countDocuments();

    // Get statistics by category using aggregation
    const categoryStats = await Product.aggregate([
      {
        // Group by category and calculate stats
        $group: {
          _id: "$category", // Group by category field
          count: { $sum: 1 }, // Count products in each category
          avgPrice: { $avg: "$price" }, // Average price per category
          minPrice: { $min: "$price" }, // Minimum price per category
          maxPrice: { $max: "$price" }, // Maximum price per category
          totalValue: { $sum: "$price" }, // Total value per category
        },
      },
      {
        // Sort by count (highest first)
        $sort: { count: -1 },
      },
    ]);

    // Get overall price statistics
    const overallPriceStats = await Product.aggregate([
      {
        $group: {
          _id: null, // Group all products together
          avgPrice: { $avg: "$price" }, // Overall average price
          minPrice: { $min: "$price" }, // Overall minimum price
          maxPrice: { $max: "$price" }, // Overall maximum price
          totalValue: { $sum: "$price" }, // Total value of all products
        },
      },
    ]);

    // Get products with highest and lowest prices
    const highestPricedProduct = await Product.findOne()
      .sort({ price: -1 })
      .select("productName price");
    const lowestPricedProduct = await Product.findOne()
      .sort({ price: 1 })
      .select("productName price");

    // Format response
    const statistics = {
      summary: {
        totalProducts,
        totalCategories: categoryStats.length,
        overallStats: overallPriceStats[0] || {
          avgPrice: 0,
          minPrice: 0,
          maxPrice: 0,
          totalValue: 0,
        },
      },
      categoryBreakdown: categoryStats,
      priceExtremes: {
        highestPriced: highestPricedProduct,
        lowestPriced: lowestPricedProduct,
      },
    };

    res.status(200).json({
      success: true,
      message: "Product statistics retrieved successfully",
      statistics,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error retrieving product statistics",
      error: error.message,
    });
  }
};

module.exports = {
  createProduct,
  getProductById,
  updateProduct,
  deleteProduct,
  getAllProducts,
  getProductsByCategory,
  searchProducts,
  getProductCategories,
  getProductStatistics,
};