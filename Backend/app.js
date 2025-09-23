//uEAo9r3DN1CqWCJZ

// Dependencies
const express = require("express");
const mongoose = require("mongoose");
const http = require("http");
const socketio = require("socket.io");
const path = require("path");

// Models
const Truck = require("./Model/TruckModel");

const app = express();

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create HTTP server
const server = http.createServer(app);

// Setup socket.io
const io = socketio(server);

// EJS setup
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.render("index");
});

// ------------------------
// Routers
// ------------------------
const truckRouter = require("./Route/TruckRoute");           // CRUD for trucks
const truckRouteRouter = require("./Route/TruckRouteRoute"); // CRUD for truck-route assignments
const branchRouter = require("./Route/BranchRoute");
const routeRouter = require("./Route/RouteRoute");
const manageProductStockRoutes = require("./Route/ManageProductStockRoute");
const supplierRoutes = require("./Route/SupplierRoute");
const productRouter = require("./Route/ProductRoute");
const userRouter = require("./Route/UserRoute");
const driverRouter = require("./Route/DriverRoute");
const dailyLoadingRouter = require("./Route/DailyLoadingRoute");
const assignedTruckRouter = require("./Route/AssignedTruckRoute");
const preorderRouter = require("./Route/PreorderRoute");
const enrouteOrderRouter = require("./Route/EnrouteOrderRoute");
const paymentRouter = require("./Route/PaymentRoute");
const orsRoute = require("./Route/ORSRoute");

// Mount routers
app.use("/trucks", truckRouter);
app.use("/truck-routes", truckRouteRouter);
app.use("/branches", branchRouter);
app.use("/routes", routeRouter);
app.use("/api/manage-stock", manageProductStockRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/products", productRouter);
app.use("/api/users", userRouter);
app.use("/api/drivers", driverRouter);
app.use("/api/daily-loadings", dailyLoadingRouter);
app.use("/api/assigned-trucks", assignedTruckRouter);
app.use("/api/preorders", preorderRouter);
app.use("/api/route", orsRoute);

// ------------------------
// Socket.io: Truck location updates
// ------------------------
let connectedUsers = 0;

io.on("connection", (socket) => {
  connectedUsers++;
  console.log(`User connected: ${socket.id} | Total users: ${connectedUsers}`);

  // Receive truck location updates
  socket.on("truck-location", async ({ truckID, lat, lon }) => {
    try {
      if (truckID) {
        await Truck.findByIdAndUpdate(
          truckID,
          {
            currentLocation: { type: "Point", coordinates: [lon, lat] },
            status: "enroute",
          },
          { new: true, upsert: true }
        );

        io.emit("update-truck-location", { truckID, lat, lon });
      }
    } catch (err) {
      console.error("Error updating truck location:", err);
    }
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    connectedUsers--;
    console.log(`User disconnected: ${socket.id} | Total users: ${connectedUsers}`);
    io.emit("user-disconnected", socket.id);
  });
});

// ------------------------
// MongoDB connection & start server
// ------------------------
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
  .catch((err) => console.error(err));
