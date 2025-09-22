// Initialize socket.io connection
const socket = io();

// Check if the browser supports geolocation
if (navigator.geolocation) {
  navigator.geolocation.watchPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      socket.emit("send-location", { latitude, longitude });
    },
    (error) => {
      console.error(error);
    },
    {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0,
    }
  );
}

// Initialize map
const map = L.map("map").setView([0, 0], 16);

// Add tile layer
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "Seagills Lanka Delivery",
}).addTo(map);

// Empty objects to store markers and routes
const markers = {};
const branchMarkers = {};
const routeLines = {};
let lastClosestBranchId = null;

// Banner element for closest branch
const closestBranchBanner = document.createElement("div");
closestBranchBanner.id = "closest-branch-banner";
closestBranchBanner.style.position = "absolute";
closestBranchBanner.style.top = "10px";
closestBranchBanner.style.left = "50%";
closestBranchBanner.style.transform = "translateX(-50%)";
closestBranchBanner.style.background = "white";
closestBranchBanner.style.color = "#000";
closestBranchBanner.style.fontFamily = "sans-serif";
closestBranchBanner.style.fontSize = "16px";
closestBranchBanner.style.padding = "10px 20px";
closestBranchBanner.style.borderRadius = "5px";
closestBranchBanner.style.boxShadow = "0 2px 6px rgba(0,0,0,0.3)";
closestBranchBanner.style.zIndex = 1000;
closestBranchBanner.style.display = "none";
document.body.appendChild(closestBranchBanner);

// Custom icons
const deviceIcon = L.icon({
  iconUrl: '/images/marker.png',
  iconSize: [50, 50],
  iconAnchor: [25, 25],
});

const branchIcon = L.icon({
  iconUrl: '/images/branch.png',
  iconSize: [50, 50],
  iconAnchor: [25, 50],
});

// Fetch branch data and render fixed markers
fetch("/branches")
  .then((res) => res.json())
  .then((branches) => {
    branches.forEach((branch) => {
      const [lon, lat] = branch.location.coordinates;
      branchMarkers[branch._id] = L.marker([lat, lon], {
        title: branch.branchName,
        icon: branchIcon,
      }).addTo(map)
        .bindPopup(`<b>${branch.branchName}</b>`);
    });
  })
  .catch((err) => console.error("Error fetching branches:", err));

// Function to calculate Euclidean distance (approx for nearest branch)
function getDistance(lat1, lon1, lat2, lon2) {
  return Math.sqrt(Math.pow(lat1 - lat2, 2) + Math.pow(lon1 - lon2, 2));
}

// Function to show closest branch banner
function showClosestBranchMessage(branch) {
  if (!branch || branch._id === lastClosestBranchId) return;
  lastClosestBranchId = branch._id;

  closestBranchBanner.innerHTML = `Closest branch to your location is <b>${branch.branchName}</b>`;
  closestBranchBanner.style.display = "block";

  setTimeout(() => {
    closestBranchBanner.style.display = "none";
  }, 5000);
}

// Socket.io: receive device locations
socket.on("receive-location", (data) => {
  const { id, latitude, longitude } = data;

  // Add/update device marker
  if (markers[id]) {
    markers[id].setLatLng([latitude, longitude]);
  } else {
    markers[id] = L.marker([latitude, longitude], { icon: deviceIcon }).addTo(map);
  }

  // Center map
  map.setView([latitude, longitude], 16);

  // Find closest branch
  let closestBranch = null;
  let minDistance = Infinity;
  for (const branchId in branchMarkers) {
    const branchLatLng = branchMarkers[branchId].getLatLng();
    const dist = getDistance(latitude, longitude, branchLatLng.lat, branchLatLng.lng);
    if (dist < minDistance) {
      minDistance = dist;
      closestBranch = { _id: branchId, branchName: branchMarkers[branchId].options.title };
    }
  }

  // Show banner for closest branch
  showClosestBranchMessage(closestBranch);

  // Draw route to closest branch
  if (closestBranch) {
    const branchLatLng = branchMarkers[closestBranch._id].getLatLng();
    fetch(`/api/route?start=${longitude},${latitude}&end=${branchLatLng.lng},${branchLatLng.lat}`)
      .then((res) => res.json())
      .then((routeData) => {
        if (routeData.features && routeData.features.length > 0) {
          const coords = routeData.features[0].geometry.coordinates.map(c => [c[1], c[0]]);
          if (routeLines[id]) map.removeLayer(routeLines[id]);
          routeLines[id] = L.polyline(coords, { color: "blue", weight: 4 }).addTo(map);
        }
      })
      .catch((err) => console.error("Error fetching route:", err));
  }
});

// Remove marker and route when device disconnects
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
