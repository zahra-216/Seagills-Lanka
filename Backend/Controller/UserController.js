const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../Model/UserModel");

// ---------------------------
// Register new user
// ---------------------------
const registerUser = async (req, res) => {
  try {
    const { username, password, firstName, lastName, email, telephone, role, branchID } = req.body;

    // Validate role
    const roles = ['Admin', 'RegisteredCustomer', 'StockManager', 'DeliveryCoordinator'];
    if (!roles.includes(role)) {
      return res.status(400).json({ error: "Invalid role selected" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) return res.status(400).json({ error: "Username already exists" });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const userData = { username, password: hashedPassword, firstName, lastName, email, telephone, role };
    if (role === "DeliveryCoordinator") userData.branchID = branchID;

    const newUser = new User(userData);
    await newUser.save();

    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Registration failed" });
  }
};

// ---------------------------
// Login existing user
// ---------------------------
const loginUser = async (req, res) => {
  try {
    const { username, password, role } = req.body;

    // Validate role
    const roles = ['Admin', 'RegisteredCustomer', 'StockManager', 'DeliveryCoordinator'];
    if (!roles.includes(role)) {
      return res.status(400).json({ error: "Invalid role selected" });
    }

    // Find user by username and role
    const user = await User.findOne({ username, role });
    if (!user) return res.status(400).json({ error: "User not found with this role" });

    // Compare password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ error: "Invalid password" });

    // Generate JWT
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || "secretKey",
      { expiresIn: "1h" }
    );

    res.json({ 
      message: "Login successful",
      token,
      user: {
        id: user._id,
        username: user.username,
        role: user.role
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Login failed" });
  }
};

module.exports = { registerUser, loginUser };
