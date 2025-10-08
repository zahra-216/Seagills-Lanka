// Backend/Controller/UserController.js
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User, DeliveryCoordinator } = require("../Model/UserModel");
const Branch = require("../Model/BranchModel");
const mongoose = require("mongoose");

// Register new user
const registerUser = async (req, res, next) => {
  try {
    const {
      username,
      password,
      firstName,
      lastName,
      email,
      telephone,
      role,
      branchID,
    } = req.body;

    // Validate required fields
    if (!username || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Username, password, and role are required.",
      });
    }

    // Validate role
    const validRoles = [
      "Admin",
      "RegisteredCustomer",
      "StockManager",
      "DeliveryCoordinator",
    ];
    if (!validRoles.includes(role)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid role selected." });
    }

    // Prevent branchID for non-DeliveryCoordinators
    if (role !== "DeliveryCoordinator" && branchID) {
      return res.status(400).json({
        success: false,
        message: "Branch ID should not be provided for this user role.",
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res
        .status(400)
        .json({ success: false, message: "Username already exists." });
    }

    // Hash the password manually before creating the user document
    const hashedPassword = await bcrypt.hash(password, 12); // Prepare user data for saving

    const userData = {
      username,
      password: hashedPassword,
      firstName,
      lastName,
      email,
      telephone,
      role,
    };

    let newUser;
    if (role === "DeliveryCoordinator") {
      if (!branchID) {
        return res.status(400).json({
          success: false,
          message: "Branch ID is required for delivery coordinators.",
        });
      }

      // Check if branchID is a valid ObjectId format
      if (!mongoose.Types.ObjectId.isValid(branchID)) {
        return res.status(400).json({
          success: false,
          message: "Invalid Branch ID format.",
        });
      }

      // Check if the branch exists
      const branchExists = await Branch.findById(branchID);
      if (!branchExists) {
        return res.status(400).json({
          message: "No branch found with this ID.",
        });
      }

      newUser = new DeliveryCoordinator({ ...userData, branchID });
    } else {
      newUser = new User(userData);
    }

    // Save the user using .save() to trigger timestamps
    const savedUser = await newUser.save(); // Prepare response data (exclude password for security)

    const userResponse = {
      id: savedUser._id,
      username: savedUser.username,
      firstName: savedUser.firstName,
      lastName: savedUser.lastName,
      email: savedUser.email,
      telephone: savedUser.telephone,
      role: savedUser.role,
      createdAt: savedUser.createdAt,
      updatedAt: savedUser.updatedAt,
    };

    // Add branch info for DeliveryCoordinator
    if (role === "DeliveryCoordinator") {
      const branchInfo = await Branch.findById(savedUser.branchID).select(
        "branchName branchAddress"
      );
      userResponse.branchID = savedUser.branchID;
      userResponse.branchInfo = branchInfo;
    }

    res.status(201).json({
      success: true,
      message: "User registered successfully.",
      user: userResponse,
    });
  } catch (err) {
    // Check for MongoDB duplicate key error (code 11000)
    if (err.code === 11000) {
      // Determine which field caused the duplicate error
      // This creates a dynamic message like "Email already exists."
      const field = Object.keys(err.keyPattern)[0];
      return res.status(409).json({
        success: false,
        message: `${
          field.charAt(0).toUpperCase() + field.slice(1)
        } already exists.`,
      });
    }
    next(err); // Pass any other error to global error handler
  }
};

// Login existing user
const loginUser = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // Find user by username
    const user = await User.findOne({ username });
    if (!user) {
      // Use a generic message for security
      return res
        .status(400)
        .json({ success: false, message: "Invalid username or password." });
    }

    // Compare password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid username or password." });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || "secretKey",
      { expiresIn: "1h" }
    );

    res.json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
      },
    });
  } catch (err) {
    next(err); // Pass error to global error handler
  }
};

// Helper functions for truck logistics system

// Get all delivery coordinators (for assignment dropdown)
const getAllDeliveryCoordinators = async (req, res) => {
  try {
    const coordinators = await DeliveryCoordinator.find()
      .select("firstName lastName username email telephone branchID")
      .populate("branchID", "branchName");

    res.status(200).json({
      message: "Delivery coordinators retrieved successfully",
      count: coordinators.length,
      coordinators,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving delivery coordinators",
      error: error.message,
    });
  }
};

// Get delivery coordinator by ID (for specific coordinator details)
const getDeliveryCoordinatorById = async (req, res) => {
  try {
    const { id } = req.params;

    const coordinator = await DeliveryCoordinator.findById(id)
      .select("firstName lastName username email telephone branchID")
      .populate("branchID", "branchName");

    if (!coordinator) {
      return res.status(404).json({
        message: "Delivery coordinator not found",
      });
    }

    res.status(200).json({
      message: "Delivery coordinator retrieved successfully",
      coordinator,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving delivery coordinator",
      error: error.message,
    });
  }
};

// Get all users by role (generic function)
const getUsersByRole = async (req, res) => {
  try {
    const { role } = req.params;

    // Validate role
    const validRoles = [
      "Admin",
      "RegisteredCustomer",
      "StockManager",
      "DeliveryCoordinator",
    ];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        message: "Invalid role. Valid roles: " + validRoles.join(", "),
      });
    }

    const users = await User.find({ role }).select(
      "firstName lastName username email telephone role"
    );

    res.status(200).json({
      message: `${role}s retrieved successfully`,
      role,
      count: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving users by role",
      error: error.message,
    });
  }
};

// Get user by ID (generic function)
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select(
      "firstName lastName username email telephone role"
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "User retrieved successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error retrieving user",
      error: error.message,
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUsersByRole,
  getUserById,
  getAllDeliveryCoordinators,
  getDeliveryCoordinatorById,
};
