//uEAo9r3DN1CqWCJZ

// Dependencies
const express = require("express");
const mongoose = require("mongoose");
const http = require("http");        // <-- require http BEFORE using it
const socketio = require("socket.io");
const path = require("path");

const app = express(); // create express app instance

// Body parser middleware
app.use(express.json());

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
const truckRouter = require("./Route/TruckRoute");
const branchRouter = require("./Route/BranchRoute");
const routeRouter = require("./Route/RouteRoute");
const truckRouteRouter = require("./Route/TruckRouteRoute");
const manageProductStockRoutes = require("./Route/ManageProductStockRoute");
const supplierRoutes = require("./Route/SupplierRoute");

app.use("/trucks", truckRouter);
app.use("/branches", branchRouter);
app.use("/routes", routeRouter);
app.use("/truck-routes", truckRouteRouter);
app.use("/api/manage-stock", manageProductStockRoutes);
app.use("/api/suppliers", supplierRoutes);

// Socket.io logic
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("send-location", (data) => {
    io.emit("receive-location", { id: socket.id, ...data });
  });

  socket.on("disconnect", () => {
    io.emit("user-disconnected", socket.id);
  });
});

// MongoDB connect + start server
mongoose
  .connect("mongodb+srv://seagills_lanka_admin:uEAo9r3DN1CqWCJZ@cluster0.hviaanc.mongodb.net/SeagillsLanka")
  .then(() => console.log("Connected to MongoDB"))
  .then(() => {
    server.listen(5000, () => console.log("Server running on http://localhost:5000"));
  })
  .catch((err) => console.log(err));
