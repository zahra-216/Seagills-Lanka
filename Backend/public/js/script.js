//NOW WE ARE GOING TO START BUILDING THE MAP MARKER FUNCTIONALITY

//initialise socket.io by requesting a connection from it to backend
const socket = io();

//check if the broswer supports geolocation
if(navigator.geolocation){
    navigator.geolocation.watchPosition(
        (position)=>{
            const { latitude, longitude } = position.coords;
            socket.emit("send-location", { latitude, longitude });
    }, 
    (error)=>{
        console.error(error);
    },
    {
        //setting to watchPosition of coordinate retreiveal
        enableHighAccuracy: true, 
        timeout: 5000, //every 5 sec render again
        maximumAge: 0, //NO CACHING

    }
  );
}

//get the location from the user's browser
//set initial to center of the map wt 10x zoom
const map = L.map("map").setView([0,0],16);

//get the dynamic value of the tile and show
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "Seagills Lanka Delivery"
}).addTo(map);

//create empty object markers 
const markers = {};

// receive coordinates from backend TO SHOW ON MAP
socket.on("receive-location", (data)=>{
    const {id, latitude, longitude} = data;

    //LOG
    console.log(`Received loc from ${id}: ${latitude}, ${longitude}`);

    //set the map view to the cooridnates and ZOOM 16pts
    map.setView([latitude, longitude]);
    //ADD MARKER TO COORDINATES
    //if marker already exists, update it, else make a new marker
    if(markers[id]){
        //update
        markers[id].setLatLng([latitude, longitude]);   

        //LOG
        console.log(`Updated Marker for ${id}`);
    }
    else{
        // if marker doesnt exist, create one and put on map
        markers[id] = L.marker([latitude, longitude]).addTo(map);
        //LOG
        console.log(`New Marker for ${id}`);
    }

    //LOG
        console.log("Current Markers on map:", Object.keys(markers));
});

//when they disconnect/ leave the broswer, remove them from the map
socket.on("user-disconnected", (id) => {
    //if marker exists
    if(markers[id]){
        //remove marker from map
        map.removeLayer(markers[id]);
        //delete the marker object
        delete markers[id];
        //LOG
        console.log(`Removed marker for ${id}`);
        console.log("Markers remaing: ", Object.keys(markers));
    }
});