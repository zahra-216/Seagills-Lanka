// Backend/app.js
//uEAo9r3DN1CqWCJZ

// Dependencies
const express = require("express");
const mongoose = require("mongoose");
const http = require("http");
const socketio = require("socket.io");
const path = require("path");

const app = express(); // create express app instance

const cors = require("cors");
app.use(cors());

// Body parser middleware
app.use(express.json());

//middleware to parse URL-encoded data
app.use(express.urlencoded({ extended: true }));

// Create HTTP server and wrap app
const server = http.createServer(app);

// Setup socket.io
const io = socketio(server);

// EJS setup
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.render("index");
});

// Routers
const userRoutes = require("./Route/UserRoute");
const productRoutes = require("./Route/ProductRoute");
const truckRouter = require("./Route/TruckRoute");
const branchRouter = require("./Route/BranchRoute");
const routeRouter = require("./Route/RouteRoute");
const truckRouteRouter = require("./Route/TruckRouteRoute");
const manageProductStockRoutes = require("./Route/ManageProductStockRoute");
const supplierRoutes = require("./Route/SupplierRoute");
const productRouter = require("./Route/ProductRoute");
const driverRouter = require("./Route/DriverRoute");
const dailyLoadingRouter = require("./Route/DailyLoadingRoute");
const assignedTruckRouter = require("./Route/AssignedTruckRoute");
const preorderRouter = require("./Route/PreorderRoute");
const enrouteOrderRouter = require("./Route/EnrouteOrderRoute");
const paymentRouter = require("./Route/PaymentRoute");
const orsRoute = require("./Route/ORSRoute"); // Route for OpenRouteService
const incidentRouter = require("./Route/IncidentRoute");
const tripSummaryRouter = require("./Route/TripSummaryRoute");

app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/trucks", truckRouter);
app.use("/branches", branchRouter);
app.use("/routes", routeRouter);
app.use("/truck-routes", truckRouteRouter);
app.use("/api/manage-stock", manageProductStockRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/products", productRouter);
app.use("/api/drivers", driverRouter);
app.use("/api/daily-loadings", dailyLoadingRouter);
app.use("/api/assigned-trucks", assignedTruckRouter);
app.use("/api/preorders", preorderRouter);
app.use("/api/enroute-orders", enrouteOrderRouter);
app.use("/api/payments", paymentRouter);
app.use("/api/route", orsRoute); // ORS route
app.use("/api/incidents", incidentRouter);
app.use("/api/trip-summaries", tripSummaryRouter);

// Track connected users
let connectedUsers = 0;

io.on("connection", (socket) => {
  connectedUsers++;
  console.log(`User connected: ${socket.id}`);
  console.log(`Total users being tracked: ${connectedUsers}`);

  // Receive device location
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

// MongoDB connect + start server
mongoose
  .connect(
    "mongodb+srv://seagills_lanka_admin:uEAo9r3DN1CqWCJZ@cluster0.hviaanc.mongodb.net/SeagillsLanka"
  )
  .then(() => console.log("Connected to MongoDB"))
  .then(() => {
    server.listen(5000, () =>
      console.log("Server running on http://localhost:5000")
    );
  })
  .catch((err) => console.log(err));
