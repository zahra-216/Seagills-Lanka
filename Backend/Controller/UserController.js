const { User, Admin, DeliveryCoordinator } = require('../Model/UserModel');
const Branch = require('../Model/BranchModel'); //import Branch model

// Helper functions for truck logistics system

// Get all delivery coordinators (for assignment dropdown)
const getAllDeliveryCoordinators = async (req, res) => {
  try {
    const coordinators = await DeliveryCoordinator.find()
      .select('firstName lastName username email telephone branchID')
      .populate('branchID', 'branchName');
    
    res.status(200).json({
      success: true,
      message: 'Delivery coordinators retrieved successfully',
      count: coordinators.length,
      coordinators
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error retrieving delivery coordinators', 
      error: error.message 
    });
  }
};

// Get delivery coordinator by ID (for specific coordinator details)
const getDeliveryCoordinatorById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const coordinator = await DeliveryCoordinator.findById(id)
      .select('firstName lastName username email telephone branchID')
      .populate('branchID', 'branchName');
    
    if (!coordinator) {
      return res.status(404).json({ 
        success: false,
        message: 'Delivery coordinator not found' 
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Delivery coordinator retrieved successfully',
      coordinator
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error retrieving delivery coordinator', 
      error: error.message 
    });
  }
};

// Get all users by role (generic function)
const getUsersByRole = async (req, res) => {
  try {
    const { role } = req.params;
    
    // Validate role
    const validRoles = ['Admin', 'RegisteredCustomer', 'StockManager', 'DeliveryCoordinator'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid role. Valid roles: ' + validRoles.join(', ')
      });
    }
    
    const users = await User.find({ role })
      .select('firstName lastName username email telephone role');
    
    res.status(200).json({
      success: true,
      message: `${role}s retrieved successfully`,
      role,
      count: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error retrieving users by role', 
      error: error.message 
    });
  }
};

// Get user by ID (generic function)
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(id)
      .select('firstName lastName username email telephone role');
    
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'User retrieved successfully',
      user
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Error retrieving user', 
      error: error.message 
    });
  }
};

// Create new user (basic function)
const createUser = async (req, res) => {
  try {
    const { username, password, firstName, lastName, email, telephone, role, branchID } = req.body;
    
    // Validate required fields
    if (!username || !password || !role) {
      return res.status(400).json({ 
        success: false,
        message: 'Username, password, and role are required' 
      });
    }
    
    // Check if username already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        message: 'Username already exists' 
      });
    }
    
    // Create user based on role
    let newUser;
    if (role === 'DeliveryCoordinator') {
      if (!branchID) {
        return res.status(400).json({ 
          success: false,
          message: 'Branch ID is required for delivery coordinators' 
        });
      }

      // Check if the branch exists
      const branchExists = await Branch.findById(branchID);
      if (!branchExists) {
        return res.status(400).json({
          success: false,
          message: 'Invalid Branch ID. No branch found with this ID'
        });
      }
      
      newUser = new DeliveryCoordinator({
        username, password, firstName, lastName, email, telephone, branchID
      });
    } else {
      newUser = new User({
        username, password, firstName, lastName, email, telephone, role
      });
    }
    
    const savedUser = await newUser.save();
    
    // Remove password from response
    const userResponse = savedUser.toObject();
    delete userResponse.password;
    
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: userResponse
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false,
        message: 'Username or email already exists' 
      });
    }
    res.status(500).json({ 
      success: false,
      message: 'Error creating user', 
      error: error.message 
    });
  }
};

module.exports = {
  getAllDeliveryCoordinators,
  getDeliveryCoordinatorById,
  getUsersByRole,
  getUserById,
  createUser
};