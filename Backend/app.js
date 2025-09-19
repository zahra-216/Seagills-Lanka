//uEAo9r3DN1CqWCJZ

//connect express and mongoose that you installed using npm i express, npm i mongoose
const express = require("express");
const mongoose = require("mongoose");


const truckRouter = require("./Route/TruckRoute"); // import the truck router
const branchRouter = require("./Route/BranchRoute"); // import the branch router
const routeRouter = require("./Route/RouteRoute"); // import the route router
const truckRouteRouter = require("./Route/TruckRouteRoute");

const app = express(); // create express app instance

//Add socket.io + http server for map
const socketio = require("socket.io"); 
const http = require("http");
const path = require("path");

//create server to run map
const server = http.createServer(app);
const io = socketio(server);


//set up ejs
app.set("view engine", "ejs");
//set up a public directory for static files -> map images
//ejs allows for server side rendering
app.use(express.static(path.join(__dirname, "public")));



// //middleware
// app.use("/",(req, res, next) => {
//     res.send("Working.....");
// })

//render to page
app.get("/", function (req, res){
    res.render("index");
});

// Middleware to parse JSON
app.use(express.json());

// Use the truck router
app.use("/trucks", truckRouter);
app.use("/branches", branchRouter);
app.use("/routes", routeRouter);
app.use("/truck-routes", truckRouteRouter);

//make io function available
io.on("connection", function(socket){
    //accept location coordinates sent from send-location
    socket.on("send-location", function (data){
        io.emit("receive-location", { id: socket.id, ...data });
    });

    //disconnect socket so that their marker is removed when they leave the site
    socket.on("disconnect", function(){
        //release coordinates +marker
        io.emit("user-disconnected", socket.id);
    })
});

//connect to cluster on mongo db (free server)
//on mongo db, make a user = seagills_lanka_admin, password = uEAo9r3DN1CqWCJZ
mongoose.connect("mongodb+srv://seagills_lanka_admin:uEAo9r3DN1CqWCJZ@cluster0.hviaanc.mongodb.net/SeagillsLanka")
.then(() => console.log("Connected to MongoDB"))
.then(() => {
   // app.listen(5000); //backend server will now be available at http://localhost:5000/
   server.listen(5000);
})
.catch((err) => console.log((err)));