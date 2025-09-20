//uEAo9r3DN1CqWCJZ

//connect express and mongoose that you installed using npm i express, npm i mongoose
const express = require("express");
const mongoose = require("mongoose");

const app = express(); // create express app instance

//middleware
// app.use("/",(req, res, next) => {
//     res.send("Working.....");
// })

//Middleware to parse JSON requests
app.use(express.json());
//middleware to parse URL-encoded data
app.use(express.urlencoded({ extended: false }));

app.use('/api/enroute-orders', require('./Route/EnrouteOrderRoute'));

//connect to cluster on mongo db (free server)
//on mongo db, make a user = seagills_lanka_admin, password = uEAo9r3DN1CqWCJZ
mongoose.connect("mongodb+srv://seagills_lanka_admin:uEAo9r3DN1CqWCJZ@cluster0.hviaanc.mongodb.net/SeagillsLanka")
.then(() => console.log("Connected to MongoDB"))
.then(() => {
    app.listen(5000); //backend server will now be available at http://localhost:5000/
})
.catch((err) => console.log((err)));