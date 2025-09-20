//uEAo9r3DN1CqWCJZ

//connect express and mongoose that you installed using npm i express, npm i mongoose
const express = require("express");
const mongoose = require("mongoose");

const app = express(); // create express app instance


// Body parser middleware to read JSON
app.use(express.json());


// //middleware
// app.use("/", (req, res, next) => {
//     console.log("Middleware working...");
//     next();
// });

// Import ManageProductStock routes
const manageProductStockRoutes = require('./Route/ManageProductStockRoute');
app.use("/api/manage-stock", manageProductStockRoutes); // prefix routes


// Import Supplier routes
const supplierRoutes = require('./Route/SupplierRoute');
app.use("/api/suppliers", supplierRoutes); // prefix routes

//connect to cluster on mongo db (free server)
//on mongo db, make a user = seagills_lanka_admin, password = uEAo9r3DN1CqWCJZ
mongoose.connect("mongodb+srv://seagills_lanka_admin:uEAo9r3DN1CqWCJZ@cluster0.hviaanc.mongodb.net/SeagillsLanka")
.then(() => console.log("Connected to MongoDB"))
.then(() => {
    app.listen(5000); //backend server will now be available at http://localhost:5000/
})
.catch((err) => console.log((err)));
 