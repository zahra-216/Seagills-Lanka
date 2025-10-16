<<<<<<< Updated upstream
//uEAo9r3DN1CqWCJZ

=======
// Backend/app.js
>>>>>>> Stashed changes
// Dependencies
const express = require("express");
const mongoose = require("mongoose");
const http = require("http");
const socketio = require("socket.io");
const path = require("path");
const cors = require("cors");

const app = express(); // create express app instance

<<<<<<< Updated upstream
=======
// Middleware setup
app.use(cors());

>>>>>>> Stashed changes
// Body parser middleware
app.use(express.json());

// Middleware to parse URL-encoded data
app.use(express.urlencoded({ extended: true }));

// *** Add the simple middleware from the 1st version ***
app.use((req, res, next) => {
  console.log("Middleware working...");
  next();
});

// EJS setup
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));

// Create HTTP server and wrap app for socket.io
const server = http.createServer(app);
const io = socketio(server);

<<<<<<< Updated upstream
// Routers
=======
// Routes (import routers)
const userRoutes = require("./Route/UserRoute");
const productRoutes = require("./Route/ProductRoute");
>>>>>>> Stashed changes
const truckRouter = require("./Route/TruckRoute");
const branchRouter = require("./Route/BranchRoute");
const routeRouter = require("./Route/RouteRoute");
const truckRouteRouter = require("./Route/TruckRouteRoute");
const manageProductStockRoutes = require("./Route/ManageProductStockRoute");
const supplierRoutes = require("./Route/SupplierRoute");
<<<<<<< Updated upstream
const productRouter = require("./Route/ProductRoute");
const userRouter = require("./Route/UserRoute");
=======
>>>>>>> Stashed changes
const driverRouter = require("./Route/DriverRoute");
const dailyLoadingRouter = require("./Route/DailyLoadingRoute");
const assignedTruckRouter = require("./Route/AssignedTruckRoute");
const preorderRouter = require("./Route/PreorderRoute");
const enrouteOrderRouter = require("./Route/EnrouteOrderRoute");
const paymentRouter = require("./Route/PaymentRoute");
const orsRoute = require("./Route/ORSRoute");
const inventoryRoutes = require('./Route/inventory'); // Import inventory routes

<<<<<<< Updated upstream
app.use("/trucks", truckRouter);
=======
// Mount routes with prefixes
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/trucks", truckRouter);
>>>>>>> Stashed changes
app.use("/branches", branchRouter);
app.use("/routes", routeRouter);
app.use("/truck-routes", truckRouteRouter);

// *** Add the simple routes from 1st version explicitly as well ***
app.use("/api/manage-stock", manageProductStockRoutes);
app.use("/api/suppliers", supplierRoutes);
<<<<<<< Updated upstream
app.use("/api/products", productRouter);
app.use("/api/users", userRouter);
=======
app.use('/api/inventory', inventoryRoutes); // Use inventory routes);

>>>>>>> Stashed changes
app.use("/api/drivers", driverRouter);
app.use("/api/daily-loadings", dailyLoadingRouter);
app.use("/api/assigned-trucks", assignedTruckRouter);
app.use("/api/preorders", preorderRouter);
<<<<<<< Updated upstream
app.use("/api/route", orsRoute); // ORS route
=======
app.use("/api/enroute-orders", enrouteOrderRouter);
app.use("/api/payments", paymentRouter);
app.use("/api/route", orsRoute);
>>>>>>> Stashed changes

// Serve the main page
app.get("/", (req, res) => {
  res.render("index");
});

// Socket.io connection handling
let connectedUsers = 0;

io.on("connection", (socket) => {
  connectedUsers++;
  console.log(`User connected: ${socket.id}`);
  console.log(`Total users being tracked: ${connectedUsers}`);

  // Receive device location and broadcast to all
  socket.on("send-location", (data) => {
    io.emit("receive-location", { id: socket.id, ...data });
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    connectedUsers--;
    console.log(`User disconnected: ${socket.id}`);
    console.log(`Total users being tracked: ${connectedUsers}`);
    io.emit("user-disconnected", socket.id);
  });
});

// Connect to MongoDB and start the server
mongoose
  .connect(
    "mongodb+srv://seagills_lanka_admin:uEAo9r3DN1CqWCJZ@cluster0.hviaanc.mongodb.net/SeagillsLanka"
  )
  .then(() => console.log("Connected to MongoDB"))
  .then(() => {
    server.listen(5000, () => {
      console.log("Server running on http://localhost:5000");
    });
  })
  .catch((err) => console.log(err));
