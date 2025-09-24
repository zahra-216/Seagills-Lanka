// Initialize socket.io connection
const socket = io();

// Replace with actual truck ID from login or API
const truckID = "YOUR_TRUCK_ID_HERE"; 

if (navigator.geolocation) {
  navigator.geolocation.watchPosition(
    (position) => {
      const { latitude, longitude } = position.coords;

      // Emit truck location to backend
      socket.emit("send-location", { truckID, lat: latitude, lon: longitude });
    },
    console.error,
    { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
  );
}

// Initialize map
const map = L.map("map").setView([0, 0], 16);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "Seagills Lanka Delivery",
}).addTo(map);

// Marker objects
const markers = {};
const branchMarkers = {};
const routeLines = {};
let lastClosestBranchId = null;

// Banner for closest branch
const closestBranchBanner = document.getElementById("closest-branch-banner");

// Custom icons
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

// Fetch branches and render markers
fetch("/branches")
  .then((res) => res.json())
  .then((branches) => {
    branches.forEach((branch) => {
      const [lon, lat] = branch.location.coordinates;
      branchMarkers[branch._id] = L.marker([lat, lon], { icon: branchIcon, title: branch.branchName })
        .addTo(map)
        .bindPopup(branch.branchName);
    });
  })
  .catch(console.error);

// Calculate Euclidean distance (approx)
function getDistance(lat1, lon1, lat2, lon2) {
  return Math.sqrt(Math.pow(lat1 - lat2, 2) + Math.pow(lon1 - lon2, 2));
}

// Show closest branch banner
function showClosestBranch(branch) {
  if (!branch || branch._id === lastClosestBranchId) return;
  lastClosestBranchId = branch._id;
  closestBranchBanner.innerHTML = `Closest branch: <b>${branch.branchName}</b>`;
  closestBranchBanner.style.display = "block";
  setTimeout(() => (closestBranchBanner.style.display = "none"), 5000);
}

// Receive truck locations from backend
socket.on("update-truck-location", ({ truckID, lat, lon }) => {
  // Update or add marker
  if (markers[truckID]) {
    markers[truckID].setLatLng([lat, lon]);
  } else {
    markers[truckID] = L.marker([lat, lon], { icon: deviceIcon }).addTo(map);
    map.setView([lat, lon], 16); // center first time
  }

  // Find closest branch
  let closestBranch = null;
  let minDistance = Infinity;
  for (const branchId in branchMarkers) {
    const branchLatLng = branchMarkers[branchId].getLatLng();
    const dist = getDistance(lat, lon, branchLatLng.lat, branchLatLng.lng);
    if (dist < minDistance) {
      minDistance = dist;
      closestBranch = { _id: branchId, branchName: branchMarkers[branchId].options.title };
    }
  }

  // Show banner
  showClosestBranch(closestBranch);

  // Optional: draw route (requires directions API)
  if (closestBranch) {
    const branchLatLng = branchMarkers[closestBranch._id].getLatLng();
    // Replace with your routing API call if available
    // Example: fetch(`/api/route?start=${lon},${lat}&end=${branchLatLng.lng},${branchLatLng.lat}`)
  }
});

// Remove marker and route on disconnect
socket.on("user-disconnected", (id) => {
  if (markers[id]) {
    map.removeLayer(markers[id]);
    delete markers[id];
  }
  if (routeLines[id]) {
    map.removeLayer(routeLines[id]);
    delete routeLines[id];
  }
});
