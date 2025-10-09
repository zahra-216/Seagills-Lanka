// ------------------------
// Initialize socket.io connection
// ------------------------
const socket = io();

// ------------------------
// Initialize map
// ------------------------
const map = L.map("map").setView([6.9271, 79.8612], 10);

// Tile layer
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "Seagills Lanka Delivery",
}).addTo(map);

// ------------------------
// Marker + layer storage
// ------------------------
const markers = {};        // user & branch markers
const branchMarkers = {};
const truckMarkers = {};   // separate for trucks
const routeLayers = {};
const closestBranchBanner = document.getElementById("closest-branch-banner");
let lastClosestBranchId = null;

// ------------------------
// Custom icons
// ------------------------
const deviceIcon = L.icon({
  iconUrl: "/images/marker.png",
  iconSize: [50, 50],
  iconAnchor: [25, 25],
});

const branchIcon = L.icon({
  iconUrl: "/images/branch.png",
  iconSize: [50, 50],
  iconAnchor: [25, 50],
});

const truckIcon = L.icon({
  iconUrl: "/images/truck.png",
  iconSize: [50, 50],
  iconAnchor: [25, 25],
});

// ------------------------
// Helper functions
// ------------------------
function getDistance(lat1, lon1, lat2, lon2) {
  return Math.sqrt((lat1 - lat2) ** 2 + (lon1 - lon2) ** 2);
}

function drawORSFeature(feature, style) {
  const coords = feature.geometry.coordinates.map(c => [c[1], c[0]]);
  return L.polyline(coords, style);
}

// ------------------------
// Truck popup content
// ------------------------
function getTruckPopupContent(truck) {
  let content = `
    <b>Truck Number:</b> ${truck.truckNumber || truck.id}<br>
    <b>Colour:</b> ${truck.colour || 'N/A'}<br>
    <b>Status:</b> ${truck.status || 'idle'}<br>
  `;

  // Only EN ROUTE trucks get "Request Order" button
  if (truck.status && (truck.status.toLowerCase() === "enroute" || truck.status.toLowerCase() === "assigned")) {
    content += `<button class="request-order-btn" data-truck-id="${truck.truckID || truck.id}">
                  Request Order
                </button>`;
}

  return content;
}

// ------------------------
// Fetch branches
// ------------------------
let allBranches = [];
fetch("/branches")
  .then(res => res.json())
  .then(branches => {
    allBranches = branches;

    branches.forEach(branch => {
      const [lon, lat] = branch.location.coordinates;
      const marker = L.marker([lat, lon], { icon: branchIcon, title: branch.branchName }).addTo(map);
      branchMarkers[branch._id] = { marker, data: branch, latlng: L.latLng(lat, lon) };

      marker.on("click", () => {
        fetch(`/routes?branchID=${branch._id}`)
          .then(res => res.json())
          .then(routes => showBranchRoutes(branch, routes))
          .catch(console.error);
      });
    });

    initGeolocation();
    initTrucks(); // fetch trucks after branches
  });

// ------------------------
// Geolocation
// ------------------------
function initGeolocation() {
  if (!navigator.geolocation) { alert("Geolocation not supported"); return; }

  navigator.geolocation.getCurrentPosition(
    pos => handleUserPositionUpdate(pos.coords),
    err => console.error(err),
    { enableHighAccuracy: true, timeout: 5000 }
  );

  navigator.geolocation.watchPosition(
    pos => handleUserPositionUpdate(pos.coords),
    err => console.error(err),
    { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
  );
}

function handleUserPositionUpdate(coords) {
  const { latitude, longitude } = coords;
  const userId = "user";

  if (markers[userId]) markers[userId].setLatLng([latitude, longitude]);
  else {
    markers[userId] = L.marker([latitude, longitude], { icon: deviceIcon })
      .addTo(map)
      .bindPopup("You are here")
      .openPopup();
  }

  map.setView([latitude, longitude], 13);

  // Closest branch logic
  let closest = null, minDist = Infinity;
  allBranches.forEach(branch => {
    const [lon, lat] = branch.location.coordinates;
    const dist = getDistance(latitude, longitude, lat, lon);
    if (dist < minDist) { minDist = dist; closest = { id: branch._id, data: branch, latlng: L.latLng(lat, lon) }; }
  });
  if (!closest) return;

  if (lastClosestBranchId !== closest.id) {
    lastClosestBranchId = closest.id;

    closestBranchBanner.innerHTML = `Closest branch: <b>${closest.data.branchName}</b>`;
    closestBranchBanner.style.display = "block";
    setTimeout(() => closestBranchBanner.style.display = "none", 5000);

    // Draw ORS route
    if (routeLayers.userToBranch) { map.removeLayer(routeLayers.userToBranch); delete routeLayers.userToBranch; }
    const start = `${longitude},${latitude}`;
    const end = `${closest.latlng.lng},${closest.latlng.lat}`;
    fetch(`/api/route?start=${start}&end=${end}`)
      .then(r => r.json())
      .then(data => {
        const feat = data.features?.[0]; if (!feat) return;
        routeLayers.userToBranch = drawORSFeature(feat, { color: "blue", weight: 5 }).addTo(map);
        map.fitBounds(routeLayers.userToBranch.getBounds());
      })
      .catch(console.error);
  }
}

// ------------------------
// Fetch and render trucks
// ------------------------
function initTrucks() {
  fetch("/trucks")
    .then(res => res.json())
    .then(trucks => {
      trucks.forEach(truck => {
        const [lon, lat] = truck.currentLocation?.coordinates || [0, 0];
        const marker = L.marker([lat, lon], { icon: truckIcon })
          .addTo(map)
          .bindPopup(getTruckPopupContent(truck));
        truckMarkers[truck._id] = marker;
      });
    })
    .catch(console.error);
}

// ------------------------
// Truck socket updates
// ------------------------
socket.on("update-truck-location", ({ truckID, lat, lon, status, truckNumber, colour }) => {
  const truckData = { truckID, truckNumber, colour, status };
  
  if (truckMarkers[truckID]) {
    truckMarkers[truckID].setLatLng([lat, lon]);
    const popup = truckMarkers[truckID].getPopup();
    if (popup) popup.setContent(getTruckPopupContent(truckData));
  } else {
    const marker = L.marker([lat, lon], { icon: truckIcon })
      .addTo(map)
      .bindPopup(getTruckPopupContent(truckData));
    truckMarkers[truckID] = marker;
  }
});

// ------------------------
// Handle "Request Order" button clicks
// ------------------------
document.addEventListener("click", (e) => {
  if (e.target && e.target.classList.contains("request-order-btn")) {
    const truckID = e.target.dataset.truckId;
    alert(`Request order clicked for truck: ${truckID}`);
    // TODO: replace alert with actual API call to create preorder
  }
});

// ------------------------
// Branch popup handling
// ------------------------
function showBranchRoutes(branch, routes) {
  const popupBox = document.getElementById("branch-routes-popup");
  const popupTitle = document.getElementById("branch-popup-title");
  const routesContainer = document.getElementById("branch-popup-routes");

  popupTitle.innerText = branch.branchName;
  routesContainer.innerHTML = "";

  if (!routes.length) routesContainer.innerHTML = "<p>No routes available.</p>";
  else routes.forEach(route => {
    const btn = document.createElement("button");
    btn.classList.add("route-btn");
    btn.textContent = `${route.start.name} → ${route.end.name}`;
    btn.onclick = () => {
      if (routeLayers.userToBranch) { map.removeLayer(routeLayers.userToBranch); delete routeLayers.userToBranch; }
      if (routeLayers.branchRoute) { map.removeLayer(routeLayers.branchRoute); delete routeLayers.branchRoute; }

      const start = `${route.start.location.coordinates[0]},${route.start.location.coordinates[1]}`;
      const end = `${route.end.location.coordinates[0]},${route.end.location.coordinates[1]}`;
      fetch(`/api/route?start=${start}&end=${end}`)
        .then(r => r.json())
        .then(data => {
          const feat = data.features?.[0]; if (!feat) return;
          routeLayers.branchRoute = drawORSFeature(feat, { color: "red", weight: 5 }).addTo(map);
          map.fitBounds(routeLayers.branchRoute.getBounds());
        })
        .catch(console.error);
    };
    routesContainer.appendChild(btn);
  });

  popupBox.style.display = "block";
}

document.getElementById("branch-popup-close").addEventListener("click", () => {
  const popupBox = document.getElementById("branch-routes-popup");
  popupBox.style.display = "none";
  if (routeLayers.branchRoute) { map.removeLayer(routeLayers.branchRoute); delete routeLayers.branchRoute; }
});
