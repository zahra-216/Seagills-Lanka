//uEAo9r3DN1CqWCJZ

// Dependencies
const express = require("express");
const mongoose = require("mongoose");
const http = require("http");
const socketio = require("socket.io");
const path = require("path");
const cors = require("cors"); // <-- Add this

// Models
const Truck = require("./Model/TruckModel");

const app = express();

app.use(
  cors({
    origin: "http://localhost:3000", // React frontend
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true, // only needed if you use cookies/auth
  })
);


// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create HTTP server
const server = http.createServer(app);

// Setup socket.io
const io = socketio(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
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
io.on("connection", (socket) => {
  console.log(`✅ User connected: ${socket.id}`);

  socket.on("send-location", async ({ truckID, lat, lon }) => {
    try {
      if (!lat || !lon || !truckID) {
        console.log("⚠️ Invalid location data received");
        return;
      }

      console.log(`📍 Location received - Truck: ${truckID}, Coords: [${lat}, ${lon}]`);

      // Skip if it's a regular user browsing
      if (truckID.startsWith("user_")) {
        // Still broadcast for EJS map to show user location
        io.emit("update-truck-location", { truckID, lat, lon });
        return;
      }

      // Update truck in database
      const updatedTruck = await Truck.findByIdAndUpdate(
        truckID,
        {
          currentLocation: { type: "Point", coordinates: [lon, lat] },
          status: "enroute",
        },
        { new: true }
      );

      if (updatedTruck) {
        console.log(`✅ Truck ${truckID} updated in database`);

        // Broadcast to all connected clients with full truck data
        io.emit("update-truck-location", {
          truckID,
          lat,
          lon,
          status: updatedTruck.status,
          truckNumber: updatedTruck.truckNumber,
          plateNo: updatedTruck.plateNo,
          colour: updatedTruck.colour,
        });
      } else {
        console.log(`⚠️ Truck ${truckID} not found in database`);
      }
    } catch (err) {
      console.error("❌ Error updating location:", err.message);
    }
  });

  socket.on("disconnect", () => {
    console.log(`❌ User disconnected: ${socket.id}`);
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
