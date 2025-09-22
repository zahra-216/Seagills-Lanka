//uEAo9r3DN1CqWCJZ

//connect express and mongoose that you installed using npm i express, npm i mongoose
const express = require("express");
const mongoose = require("mongoose");

const app = express(); // create express app instance

// Body parser middleware to read JSON
app.use(express.json());


const userRoutes = require("./Route/UserRoute");
// Login route
app.use("/api/users", userRoutes);

const productRoutes = require("./Route/ProductRoute");
// Product route
app.use("/api/products", productRoutes);

const truckRouter = require("./Route/TruckRoute"); // import the truck router
const branchRouter = require("./Route/BranchRoute"); // import the branch router
const routeRouter = require("./Route/RouteRoute"); // import the route router
const truckRouteRouter = require("./Route/TruckRouteRoute");

// Import ManageProductStock routes
const manageProductStockRoutes = require('./Route/ManageProductStockRoute');
app.use("/api/manage-stock", manageProductStockRoutes); // prefix routes

// Import Supplier routes
const supplierRoutes = require('./Route/SupplierRoute');
app.use("/api/suppliers", supplierRoutes); // prefix routes



mongoose.connect("mongodb+srv://seagills_lanka_admin:uEAo9r3DN1CqWCJZ@cluster0.hviaanc.mongodb.net/SeagillsLanka")
.then(() => {
   console.log("Connected to MongoDB");
   app.listen(5000, () => {
      console.log("Server running on http://localhost:5000");
   });
})
.catch((err) => console.log(err));


//connect to cluster on mongo db (free server)
//on mongo db, make a user = seagills_lanka_admin, password = uEAo9r3DN1CqWCJZ
// mongoose.connect("mongodb+srv://seagills_lanka_admin:uEAo9r3DN1CqWCJZ@cluster0.hviaanc.mongodb.net/SeagillsLanka")
// .then(() => console.log("Connected to MongoDB"))
// .then(() => {
//    // app.listen(5000); //backend server will now be available at http://localhost:5000/
//    server.listen(5000);
// })
// .catch((err) => console.log((err)));
 