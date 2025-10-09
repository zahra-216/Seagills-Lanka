//uEAo9r3DN1CqWCJZ

// Dependencies
const express = require("express");
const mongoose = require("mongoose");
const http = require("http");
const socketio = require("socket.io");
const path = require("path");
const cors = require("cors");

// Models
const Truck = require("./Model/TruckModel");
const AssignedTruck = require("./Model/AssignedTruckModel");
const Branch = require("./Model/BranchModel");

const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create HTTP server
const server = http.createServer(app);

// Setup socket.io
const io = socketio(server, {
  cors: { origin: "http://localhost:3000", methods: ["GET", "POST"] },
});

// EJS setup
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.render("index");
});

// ------------------------
// Routers
// ------------------------
const truckRouter = require("./Route/TruckRoute");
const truckRouteRouter = require("./Route/TruckRouteRoute");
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
// Helper: update idle trucks
// ------------------------
const updateTruckLocations = async () => {
  try {
    const trucks = await Truck.find().populate("branchID");
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    for (let truck of trucks) {
      const assignment = await AssignedTruck.findOne({
        truckID: truck._id,
        date: { $gte: startOfDay, $lte: endOfDay },
      });

      if (!assignment) {
        truck.status = "idle";
        // If truck is idle, place it at branch location
        if (truck.branchID?.location?.coordinates?.length === 2) {
          truck.currentLocation.coordinates = truck.branchID.location.coordinates;
        } else {
          truck.currentLocation.coordinates = [79.8612, 6.9271]; // fallback Colombo
        }
      } else {
        truck.status = "assigned";
        // Assigned trucks: location updated via driver socket
      }

      await truck.save();
    }
    console.log("✅ Truck statuses and locations updated");
  } catch (err) {
    console.error("❌ Error updating trucks:", err.message);
  }
};

// ------------------------
// Socket.io: Truck location updates
// ------------------------
io.on("connection", (socket) => {
  console.log(`✅ User connected: ${socket.id}`);

  socket.on("send-location", async ({ truckID, lat, lon }) => {
    try {
      if (!lat || !lon || !truckID) {
        console.log("⚠️ Invalid location data received");
        return;
      }

      // Update truck location in DB
      const updatedTruck = await Truck.findByIdAndUpdate(
        truckID,
        { currentLocation: { type: "Point", coordinates: [lon, lat] }, status: "enroute" },
        { new: true }
      );

      if (updatedTruck) {
        io.emit("update-truck-location", {
          truckID,
          lat,
          lon,
          status: updatedTruck.status,
          truckNumber: updatedTruck.truckNumber,
          plateNo: updatedTruck.plateNo,
          colour: updatedTruck.colour,
        });
      }
    } catch (err) {
      console.error("❌ Error updating location:", err.message);
    }
  });

  socket.on("disconnect", () => {
    console.log(`❌ User disconnected: ${socket.id}`);
  });
});

// ------------------------
// MongoDB connection & server start
// ------------------------
mongoose
  .connect(
    "mongodb+srv://seagills_lanka_admin:uEAo9r3DN1CqWCJZ@cluster0.hviaanc.mongodb.net/SeagillsLanka"
  )
  .then(() => console.log("Connected to MongoDB"))
  .then(() => {
    // Update truck locations on server start
    updateTruckLocations();

    server.listen(5000, () =>
      console.log("Server running on http://localhost:5000")
    );
  })
  .catch((err) => console.error(err));
