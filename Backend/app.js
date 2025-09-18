//uEAo9r3DN1CqWCJZ

//connect express and mongoose that you installed using npm i express, npm i mongoose
const express = require("express");
const mongoose = require("mongoose");

const truckRouter = require("./Route/TruckRoute"); // import the truck router
const branchRouter = require("./Route/BranchRoute"); // import the branch router
const routeRouter = require("./Route/RouteRoute"); // import the route router
const truckRouteRouter = require("./Route/TruckRouteRoute");

const app = express(); // create express app instance

// //middleware
// app.use("/",(req, res, next) => {
//     res.send("Working.....");
// })

// Middleware to parse JSON
app.use(express.json());

// Use the truck router
app.use("/trucks", truckRouter);
app.use("/branches", branchRouter);
app.use("/routes", routeRouter);
app.use("/truck-routes", truckRouteRouter);

//connect to cluster on mongo db (free server)
//on mongo db, make a user = seagills_lanka_admin, password = uEAo9r3DN1CqWCJZ
mongoose.connect("mongodb+srv://seagills_lanka_admin:uEAo9r3DN1CqWCJZ@cluster0.hviaanc.mongodb.net/SeagillsLanka")
.then(() => console.log("Connected to MongoDB"))
.then(() => {
    app.listen(5000); //backend server will now be available at http://localhost:5000/
})
.catch((err) => console.log((err)));